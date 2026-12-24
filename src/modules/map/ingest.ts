/**
 * 地图 AI 内容块 ingest：`<phone_module type="map">`。
 *
 * 支持旧角色卡 map 结构、新提示词 locations/characters/events 结构，
 * 以及旧 tools 生成的嵌套数据（`{ map: {...} }` / `{ data: {...} }` 等）。
 * 幂等：同一 blockHash 只应用一次；同一楼层重新生成的新块（新 hash）作为新快照替换动态内容，
 * 用户收藏 / 已探索 / 笔记 / 我的位置始终保留。
 */
import { getModuleState, setModuleState, type CardState } from '../../core/card-state';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  applyMapSnapshot,
  createInitialMapState,
  mergeMapCharacters,
  normalizeMapState,
  parseCardMapAsset,
  toMapCharacters,
  toMapEvents,
  type MapCharacter,
  type MapEventItem,
  type MapPlaceNode,
  type MapState,
  // parsePlaces is internal; we re-use the public parser via a tiny helper below.
} from './view-model';

type UnknownRecord = Record<string, unknown>;

const HASH_LIMIT = 200;
const NESTED_KEYS = ['map', 'data', 'result', 'snapshot', 'payload', 'phone_module', 'phoneModule', 'mapData', 'map_data', 'content', 'output', 'tools'];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function pick(item: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const value = text(item[key]);
    if (value) return value;
  }
  return '';
}

function tryParseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!/^[\[{]/.test(trimmed)) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

const DIRECT_KEYS = ['mapName', 'map_name', 'locations', 'districts', 'characters', 'events', 'areas', 'regions', 'places', '标题', '地图名称'];

/** 从任意 AI 数据里找出 map 数据本体，容错嵌套与 JSON 字符串。 */
export function extractMapPayload(raw: unknown, depth = 0): UnknownRecord | null {
  if (depth > 5) return null;
  const parsed = tryParseJson(raw);
  if (!isRecord(parsed)) return null;
  if (DIRECT_KEYS.some(key => key in parsed)) return parsed;
  for (const key of NESTED_KEYS) {
    if (!(key in parsed)) continue;
    const candidate = extractMapPayload(parsed[key], depth + 1);
    if (candidate) return candidate;
  }
  // 只有 title/name/date/time 的轻量地图块（例如只更新地图名）。
  if (['title', 'name', 'date', 'time'].some(key => key in parsed)) return parsed;
  return null;
}

interface ParsedMapPayload {
  hasAny: boolean;
  mapName: string;
  date: string;
  time: string;
  hasPlaces: boolean;
  places: MapPlaceNode[];
  characters: MapCharacter[];
  hasCharacters: boolean;
  hasEvents: boolean;
  events: MapEventItem[];
}

/** 用公开 parseCardMapAsset 解析 locations / districts（两种输入都能吃）。 */
function parsePayloadPlaces(rawLocations: unknown): MapPlaceNode[] {
  if (rawLocations === null || rawLocations === undefined) return [];
  const parsed = parseCardMapAsset({ locations: rawLocations });
  return parsed.places;
}

export function parseMapPayload(payload: UnknownRecord): ParsedMapPayload {
  let locationsRaw: unknown;
  for (const key of ['locations', 'districts', 'areas', 'regions', 'places', '地点']) {
    if (payload[key] !== undefined && payload[key] !== null) {
      locationsRaw = payload[key];
      break;
    }
  }
  const places = parsePayloadPlaces(locationsRaw);
  const charactersRaw = payload.characters ?? payload.chars ?? payload.people ?? payload['人物'];
  const hasCharacters = charactersRaw !== undefined && charactersRaw !== null;
  const eventsRaw = payload.events ?? payload.event ?? payload.worldEvents ?? payload['事件'];
  const hasEvents = eventsRaw !== undefined && eventsRaw !== null;
  const characters = toMapCharacters(charactersRaw, '');
  const events = toMapEvents(eventsRaw);
  const mapName = pick(payload, ['mapName', 'map_name', '地图名称', '标题']) || text(payload.title) || text(payload.name);
  const date = text(payload.date ?? payload['日期']);
  const time = text(payload.time ?? payload['时间'] ?? payload.currentTime);
  const hasAny = Boolean(mapName || date || time || places.length || characters.length || events.length || locationsRaw !== undefined || hasCharacters || hasEvents);
  return {
    hasAny,
    mapName,
    date,
    time,
    hasPlaces: places.length > 0,
    places,
    characters,
    hasCharacters,
    hasEvents,
    events,
  };
}

/** 从 CardState 读取角色卡内置 map 素材；兼容最小测试对象。 */
function safeCardMap(cardState: unknown): unknown {
  if (!isRecord(cardState)) return undefined;
  if (isRecord(cardState.assets) && isRecord(cardState.assets.map)) {
    return cardState.assets.map;
  }
  // 兼容直接传 map 素材的调用。
  if ('districts' in cardState || 'locations' in cardState || 'mapName' in cardState) return cardState;
  return undefined;
}

function appendHash(hashes: string[], hash: string): string[] {
  if (!hash) return hashes;
  const next = hashes.filter(item => item !== hash);
  next.push(hash);
  return next.slice(-HASH_LIMIT);
}

/** 真实来源只取自捕获上下文；payload 不可信。 */
function sourceFromContext(context: PhoneAppIngestContext): AiContentSource {
  return {
    chatId: typeof context.chatId === 'string' ? context.chatId : '',
    floor: typeof context.floor === 'number' && Number.isFinite(context.floor) ? Math.trunc(context.floor) : null,
    blockHash: typeof context.blockHash === 'string' ? context.blockHash : '',
  };
}

function sourceMatchesScope(source: AiContentSource | undefined, scope: PhoneAppSourceScope): boolean {
  return !!source
    && source.chatId === scope.chatId
    && source.floor !== null
    && source.floor === scope.floor;
}

export function ingestMap(
  cardState: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
): boolean {
  if (!context || context.type !== 'map') return false;
  if (!isRecord(cardState)) return false;

  const fallbackNow = typeof Date.now === 'function' ? Date.now() : 0;
  const now = typeof context.timestamp === 'number' && Number.isFinite(context.timestamp) && context.timestamp > 0
    ? context.timestamp
    : fallbackNow;

  const current: MapState = normalizeMapState(getModuleState<unknown>(cardState, 'map', undefined), now);
  const hash = typeof context.blockHash === 'string' ? context.blockHash : '';
  const source = sourceFromContext(context);
  // 同一块重复回扫：已应用则直接返回，不重复追加/覆盖。
  if (hash && current.appliedHashes.includes(hash)) return true;

  let next: MapState = { ...current, updatedAt: Math.max(current.updatedAt, now) };
  try {
    const payload = extractMapPayload(data);
    if (payload) {
      const parsed = parseMapPayload(payload);
      if (parsed.hasAny) {
        const cardMap = parseCardMapAsset(safeCardMap(cardState));
        const existingSnapshot = current.snapshot;
        // 新 locations 视为全量快照：地点/人物/事件整体替换，避免旧快照残留；
        // 只有标题/人物等局部更新时才与旧快照合并。
        const fullSnapshot = parsed.hasPlaces;
        const basePlaces = existingSnapshot?.places.length ? existingSnapshot.places : cardMap.places;
        const places = fullSnapshot ? parsed.places : basePlaces;
        let chars: MapCharacter[];
        if (fullSnapshot) {
          chars = mergeMapCharacters(parsed.characters, cardMap.characters);
        } else if (parsed.hasCharacters) {
          chars = mergeMapCharacters(parsed.characters, existingSnapshot?.characters ?? [], cardMap.characters);
        } else {
          chars = existingSnapshot?.characters ?? [];
        }
        const events = fullSnapshot || parsed.hasEvents ? parsed.events : existingSnapshot?.events ?? [];
        next = applyMapSnapshot(
          cardState,
          current,
          {
            mapName: parsed.mapName || existingSnapshot?.mapName || '',
            date: parsed.date || existingSnapshot?.date || '',
            time: parsed.time || existingSnapshot?.time || '',
            places,
            characters: chars,
            events,
          },
          now,
        );
        // 只在真正应用了快照后写来源；展示用的 source:'ai' 保持不变。
        if (next.snapshot) {
          next = {
            ...next,
            snapshot: {
              ...next.snapshot,
              sourceMeta: { ...source },
              aiSource: { ...source },
            },
          };
        }
        // 保留用户数据（applyMapSnapshot 基于 normalized current，已保留；这里显式兜底）。
        next = {
          ...next,
          favorites: [...current.favorites],
          explored: [...current.explored],
          notes: { ...current.notes },
          myLocation: current.myLocation,
          appliedHashes: current.appliedHashes,
          createdAt: current.createdAt,
        };
      }
    }
  } catch {
    // 坏数据：保持既有状态不抛错，仅记录 hash 防止反复回扫。
    next = { ...current };
  }

  next = {
    ...next,
    schemaVersion: 1,
    appliedHashes: appendHash(current.appliedHashes, hash),
    updatedAt: Math.max(current.updatedAt, now),
  };
  setModuleState(cardState, 'map', next);
  return true;
}

/**
 * 同一聊天同一楼层重新生成/编辑时，撤销上一版本 AI 写入的地图快照。
 * - 只有 snapshot 来源（sourceMeta / aiSource）匹配 chatId+floor 才清空 snapshot；
 * - 无来源的旧快照、角色卡地图保留；
 * - favorites / explored / notes / myLocation / appliedHashes 一律不动（appliedHashes 由捕获器统一处理）。
 */
export function resetMapSource(cardState: CardState, scope: PhoneAppSourceScope): void {
  if (!isRecord(cardState)) return;
  const rawState = getModuleState<unknown>(cardState, 'map', undefined);
  if (!isRecord(rawState)) return;
  const current = normalizeMapState(rawState);
  const snapshot = current.snapshot;
  if (!snapshot) return;
  const source = snapshot.sourceMeta ?? snapshot.aiSource;
  if (!sourceMatchesScope(source, scope)) return;
  setModuleState(cardState, 'map', {
    ...current,
    snapshot: null,
    updatedAt: Math.max(current.updatedAt, Date.now()),
  });
}

/** 测试/调试用：没有持久状态时返回初始值。 */
export function emptyMapState(): MapState {
  return createInitialMapState(0);
}
