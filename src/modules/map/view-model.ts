/**
 * 地图模块视图模型（纯 TS）。
 *
 * 兼容三类数据：
 * 1. 旧角色卡内置素材 `assets.map`：{ name, districts: [{ position, name, icon, subLocations }] }
 * 2. AI `<phone_module type="map">` 新结构：{ mapName, date, time, locations, characters, events }
 * 3. 旧 tools 生成的嵌套 map 结构（在 ingest 里容错展开）
 *
 * 用户操作（收藏 / 已探索 / 笔记 / 我的位置）保存在 `state.modules.map`，
 * AI 快照只替换动态内容（地点、人物、事件、标题），不会覆盖用户数据。
 */
import type { AiContentSource } from '../types';

export type MapSource = 'card' | 'ai' | 'empty';

export interface MapEventItem {
  title: string;
  description: string;
  time: string;
  location?: string;
}

export interface MapCharacter {
  name: string;
  location: string;
  status: string;
  emotion: string;
  event: string;
  avatar: string;
  role?: 'main' | 'embedded' | 'other';
}

export interface MapPlaceNode {
  key: string;
  name: string;
  path: string;
  description: string;
  status: string;
  events: MapEventItem[];
  otherCharacters: string;
  characters: MapCharacter[];
  position: number | null;
  icon: string;
  children: MapPlaceNode[];
}

export interface MapNoteEntry {
  text: string;
  updatedAt: number;
}

export interface MapSnapshot {
  mapName: string;
  date: string;
  time: string;
  places: MapPlaceNode[];
  characters: MapCharacter[];
  events: MapEventItem[];
  source: 'ai';
  /** AI 来源凭证；`source` 仍是展示用的 'ai' 类型，不混用。 */
  sourceMeta?: AiContentSource;
  /** sourceMeta 的同步兼容别名。 */
  aiSource?: AiContentSource;
  updatedAt: number;
}

export interface MapState {
  schemaVersion: 1;
  snapshot: MapSnapshot | null;
  favorites: string[];
  explored: string[];
  notes: Record<string, MapNoteEntry>;
  myLocation: string;
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface MapSearchResult {
  key: string;
  name: string;
  path: string;
  description: string;
  status: string;
  kind: 'place' | 'subPlace';
  parentKey: string | null;
  ancestors: string[];
  hasChildren: boolean;
}

export interface MapViewModel {
  /** 最终展示标题：最新 AI mapName > 角色卡 map.name > '地图'（F8 修复）。 */
  mapName: string;
  title: string;
  date: string;
  time: string;
  places: MapPlaceNode[];
  characters: MapCharacter[];
  events: MapEventItem[];
  source: MapSource;
  sourceLabel: string;
  hasSnapshot: boolean;
  snapshotMapName: string;
  cardMapName: string;
  favorites: string[];
  explored: string[];
  notes: Record<string, MapNoteEntry>;
  myLocation: string;
  noteKeys: string[];
  totalPlaces: number;
  exploredCount: number;
  favoriteCount: number;
  isEmpty: boolean;
  emptyMessage: string;
}

type UnknownRecord = Record<string, unknown>;

const NAME_KEYS = ['name', 'title', 'label', 'place', 'location', '地图名称'] as const;
const DESC_KEYS = ['description', 'desc', 'intro', 'summary', 'note', '说明', '描述'] as const;
const STATUS_KEYS = ['status', 'state', 'statusText', '状态'] as const;
const SUB_KEYS = ['subLocations', 'subPlaces', 'children', 'locations', 'places', 'spots', 'items', 'areas', '子地点'] as const;
const CHARACTER_KEYS = ['characters', 'chars', 'people', 'residents', '人物'] as const;
const META_KEYS = new Set<string>([
  'position', 'icon', 'description', 'desc', 'intro', 'summary', 'note', 'status', 'state',
  'events', 'event', 'otherCharacters', 'others', 'characters', 'chars', 'people', 'subLocations',
  'subPlaces', 'children', 'locations', 'places', 'spots', 'items', 'areas', 'name', 'title',
  'label', 'place', 'time', 'date', 'mapName', 'characters', '地图名称', '子地点', '人物', '说明', '描述', '状态',
]);
const CHARACTER_SINGLE_KEYS = ['name', 'title', 'character', 'role', 'status', 'state', 'emotion', 'mood', 'location', 'avatar'];
const HAS_CHINESE_OR_WORD = /[\u4e00-\u9fffA-Za-z0-9]/;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 归一化持久化的 AI 来源凭证；无效/空值返回 undefined（不推断）。 */
function normalizeAiSource(raw: unknown): AiContentSource | undefined {
  if (!isRecord(raw)) return undefined;
  const chatId = typeof raw.chatId === 'string' ? raw.chatId : '';
  const blockHash = typeof raw.blockHash === 'string' ? raw.blockHash : '';
  const floor = typeof raw.floor === 'number' && Number.isFinite(raw.floor) ? Math.trunc(raw.floor) : null;
  if (chatId === '' && blockHash === '' && floor === null) return undefined;
  return { chatId, floor, blockHash };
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

function uniqueKey(used: Set<string>, base: string): string {
  let key = base || 'place';
  let index = 2;
  while (used.has(key)) {
    key = `${base} (${index})`;
    index += 1;
  }
  used.add(key);
  return key;
}

function toPosition(value: unknown): number | null {
  const num = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(num)) return null;
  const int = Math.trunc(num);
  if (int < 1 || int > 9) return null;
  return int;
}

// ---------------------------------------------------------------------------
// 事件
// ---------------------------------------------------------------------------

function eventFrom(value: unknown, fallbackTitle = ''): MapEventItem | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const title = value.trim();
    return title ? { title, description: '', time: '', location: '' } : null;
  }
  if (isRecord(value)) {
    const title = pick(value, ['title', 'name', 'event', 'content', 'text', 'summary', 'desc', 'description']) || fallbackTitle;
    const description = pick(value, ['description', 'desc', 'detail', 'details', 'content', 'note']);
    const time = pick(value, ['time', 'date', 'when']);
    const location = pick(value, ['location', 'place', 'where']);
    if (!title && !description) return null;
    return {
      title: title || description,
      description: title && description !== title ? description : '',
      time,
      location,
    };
  }
  return null;
}

export function toMapEvents(raw: unknown): MapEventItem[] {
  if (raw === null || raw === undefined || raw === '') return [];
  if (typeof raw === 'string') {
    return raw.split(/\n+/).map(line => eventFrom(line)).filter((item): item is MapEventItem => item !== null);
  }
  if (Array.isArray(raw)) {
    return raw.map(item => eventFrom(item)).filter((item): item is MapEventItem => item !== null);
  }
  if (isRecord(raw)) {
    const single = eventFrom(raw);
    const knownKeys = ['title', 'name', 'event', 'content', 'text', 'summary', 'desc', 'description'];
    if (knownKeys.some(key => key in raw)) return single ? [single] : [];
    const out: MapEventItem[] = [];
    for (const [key, value] of Object.entries(raw)) {
      const item = eventFrom(value, key);
      if (item) out.push(item);
    }
    return out;
  }
  return [];
}

// ---------------------------------------------------------------------------
// 人物
// ---------------------------------------------------------------------------

function characterFrom(name: string, raw: unknown, fallbackLocation = ''): MapCharacter | null {
  const trimmedName = name.trim();
  if (!trimmedName) return null;
  if (typeof raw === 'string') {
    return {
      name: trimmedName,
      location: fallbackLocation,
      status: raw.trim(),
      emotion: '',
      event: '',
      avatar: '',
      role: fallbackLocation ? 'embedded' : 'main',
    };
  }
  if (!isRecord(raw)) {
    return {
      name: trimmedName,
      location: fallbackLocation,
      status: '',
      emotion: '',
      event: '',
      avatar: '',
      role: fallbackLocation ? 'embedded' : 'main',
    };
  }
  return {
    name: trimmedName,
    location: pick(raw, ['location', 'place', 'position', 'loc', 'currentLocation', '位置']) || fallbackLocation,
    status: pick(raw, ['status', 'state', 'desc', 'description', '状态']),
    emotion: pick(raw, ['emotion', 'mood', 'feeling', '情绪']),
    event: pick(raw, ['event', 'events', 'currentEvent', 'activity', '事件']),
    avatar: pick(raw, ['avatar', 'avatarUrl', 'image', '头像']),
    role: fallbackLocation ? 'embedded' : 'main',
  };
}

function looksLikeSingleCharacter(raw: UnknownRecord): boolean {
  return typeof raw.name === 'string' || typeof raw.character === 'string' || typeof raw.title === 'string';
}

export function toMapCharacters(raw: unknown, fallbackLocation = ''): MapCharacter[] {
  if (raw === null || raw === undefined || raw === '') return [];
  const out: MapCharacter[] = [];
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (typeof entry === 'string') {
        const char = characterFrom(entry, '', fallbackLocation);
        if (char) out.push(char);
        continue;
      }
      if (!isRecord(entry)) continue;
      const name = pick(entry, ['name', 'title', 'character', 'role', '人物']);
      const char = characterFrom(name || '未命名人物', entry, fallbackLocation);
      if (char && name) out.push(char);
    }
  } else if (isRecord(raw)) {
    if (looksLikeSingleCharacter(raw)) {
      const name = pick(raw, ['name', 'title', 'character']);
      if (name) {
        const char = characterFrom(name, raw, fallbackLocation);
        if (char) out.push(char);
      }
    } else {
      for (const [key, value] of Object.entries(raw)) {
        if (!HAS_CHINESE_OR_WORD.test(key)) continue;
        const char = characterFrom(key, value, fallbackLocation);
        if (char) out.push(char);
      }
    }
  }
  return out;
}

/** base 优先，incoming 只补缺（缺省字段回填）。 */
function mergeCharacter(base: MapCharacter, incoming: MapCharacter): MapCharacter {
  return {
    name: base.name || incoming.name,
    location: base.location || incoming.location,
    status: base.status || incoming.status,
    emotion: base.emotion || incoming.emotion,
    event: base.event || incoming.event,
    avatar: base.avatar || incoming.avatar,
    role: base.role === 'main' ? 'main' : base.role ?? incoming.role,
  };
}

/** 按 name 合并人物；参数顺序即优先级（靠前优先）。 */
export function mergeMapCharacters(...groups: MapCharacter[][]): MapCharacter[] {
  const merged = new Map<string, MapCharacter>();
  for (const group of groups) {
    for (const char of group) {
      if (!char.name) continue;
      const existing = merged.get(char.name);
      merged.set(char.name, existing ? mergeCharacter(existing, char) : { ...char });
    }
  }
  return [...merged.values()];
}

// ---------------------------------------------------------------------------
// 地点
// ---------------------------------------------------------------------------

function looksLikeSinglePlace(raw: UnknownRecord): boolean {
  if (pick(raw, NAME_KEYS)) return true;
  return ['position', 'icon', 'description', 'desc', 'status', 'events', 'subLocations', 'subPlaces', 'children', 'characters', 'otherCharacters']
    .some(key => key in raw);
}

function firstChildrenRaw(raw: UnknownRecord): unknown {
  for (const key of SUB_KEYS) {
    const value = raw[key];
    if (Array.isArray(value) || isRecord(value)) return value;
  }
  return undefined;
}

function embeddedCharactersOf(raw: UnknownRecord): MapCharacter[] {
  for (const key of CHARACTER_KEYS) {
    if (raw[key] !== undefined) return toMapCharacters(raw[key], '');
  }
  return [];
}

function otherCharactersOf(raw: UnknownRecord): string {
  const value = raw.otherCharacters ?? raw.others ?? raw.other ?? raw['其他人物'];
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) {
    const names: string[] = [];
    for (const item of value) {
      if (typeof item === 'string' && item.trim()) names.push(item.trim());
      else if (isRecord(item)) {
        const name = pick(item, ['name', 'title', 'character']);
        if (name) names.push(name);
      }
    }
    return names.join('、');
  }
  if (isRecord(value)) {
    return Object.keys(value).filter(key => HAS_CHINESE_OR_WORD.test(key)).join('、');
  }
  return '';
}

function parsePlaceList(raw: unknown, parentPath: string, used: Set<string>, usedNames: Set<string>): MapPlaceNode[] {
  if (raw === null || raw === undefined) return [];
  const entries: Array<{ name: string; value: unknown }> = [];
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (typeof entry === 'string') {
        if (entry.trim()) entries.push({ name: entry.trim(), value: {} });
        continue;
      }
      if (!isRecord(entry)) continue;
      // 旧数据里可能嵌套 keyed map 数组。
      const name = pick(entry, NAME_KEYS);
      if (name) entries.push({ name, value: entry });
      else {
        for (const [key, value] of Object.entries(entry)) {
          if (META_KEYS.has(key)) continue;
          if (typeof value === 'string' || isRecord(value) || Array.isArray(value)) entries.push({ name: key, value });
        }
      }
    }
  } else if (isRecord(raw)) {
    if (looksLikeSinglePlace(raw) && pick(raw, NAME_KEYS)) {
      entries.push({ name: pick(raw, NAME_KEYS), value: raw });
    } else {
      for (const [key, value] of Object.entries(raw)) {
        if (META_KEYS.has(key) && !isRecord(value)) continue;
        if (typeof value === 'string' || isRecord(value) || Array.isArray(value)) {
          entries.push({ name: key, value });
        }
      }
    }
  } else {
    return [];
  }

  const places: MapPlaceNode[] = [];
  for (const entry of entries) {
    const name = entry.name.trim();
    if (!name) continue;
    const record = isRecord(entry.value) ? entry.value : {};
    const description = typeof entry.value === 'string' ? entry.value.trim() : pick(record, DESC_KEYS);
    const path = parentPath ? `${parentPath}/${name}` : name;
    const key = uniqueKey(used, path);
    const childrenRaw = firstChildrenRaw(record);
    const children = parsePlaceList(childrenRaw, path, used, usedNames);
    const rawChars = embeddedCharactersOf(record);
    const chars = rawChars.map(char => ({ ...char, location: char.location || path }));

    const node: MapPlaceNode = {
      key,
      name,
      path,
      description,
      status: pick(record, STATUS_KEYS),
      events: toMapEvents(record.events ?? record.event),
      otherCharacters: otherCharactersOf(record),
      characters: chars,
      position: toPosition(record.position ?? record.index ?? record.idx),
      icon: text(record.icon ?? record.emoji),
      children,
    };
    // 重名兄弟节点在 path 上追加序号，避免路径冲突。
    if (usedNames.has(path)) {
      let suffix = 2;
      let candidate = `${path}#${suffix}`;
      while (usedNames.has(candidate)) {
        suffix += 1;
        candidate = `${path}#${suffix}`;
      }
      node.path = candidate;
    }
    usedNames.add(node.path);
    places.push(node);
  }
  return places;
}

function parsePlaces(raw: unknown): MapPlaceNode[] {
  return parsePlaceList(raw, '', new Set<string>(), new Set<string>());
}

function parseCharactersFrom(raw: unknown): MapCharacter[] {
  return toMapCharacters(raw, '');
}

/** 解析角色卡内置 `assets.map`（旧 districts 结构，或新 locations 结构）。 */
export function parseCardMapAsset(raw: unknown): {
  mapName: string;
  date: string;
  time: string;
  places: MapPlaceNode[];
  characters: MapCharacter[];
  events: MapEventItem[];
} {
  if (!isRecord(raw)) return { mapName: '', date: '', time: '', places: [], characters: [], events: [] };
  const mapName = pick(raw, ['mapName', 'name', 'title']);
  let placesRaw: unknown;
  for (const key of ['districts', 'areas', 'regions', 'places', 'locations']) {
    if (Array.isArray(raw[key]) || isRecord(raw[key])) {
      placesRaw = raw[key];
      break;
    }
  }
  return {
    mapName,
    date: text(raw.date ?? raw['日期']),
    time: text(raw.time ?? raw['时间']),
    places: parsePlaces(placesRaw),
    characters: parseCharactersFrom(raw.characters),
    events: toMapEvents(raw.events),
  };
}

// ---------------------------------------------------------------------------
// 模块状态
// ---------------------------------------------------------------------------

export function createInitialMapState(now: number = Date.now()): MapState {
  const stamp = Number.isFinite(now) ? now : Date.now();
  return {
    schemaVersion: 1,
    snapshot: null,
    favorites: [],
    explored: [],
    notes: {},
    myLocation: '',
    appliedHashes: [],
    createdAt: stamp,
    updatedAt: stamp,
  };
}

function normalizeSnapshot(raw: unknown, fallbackNow: number): MapSnapshot | null {
  if (!isRecord(raw)) return null;
  const places = parsePlaces(raw.places ?? raw.locations ?? raw.districts);
  const characters = toMapCharacters(raw.characters, '');
  const events = toMapEvents(raw.events);
  const mapName = pick(raw, ['mapName', 'map_name', 'name', 'title']);
  const date = text(raw.date);
  const time = text(raw.time);
  const updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : fallbackNow;
  if (!mapName && places.length === 0 && characters.length === 0 && events.length === 0) return null;
  const sourceMeta = normalizeAiSource(raw.sourceMeta)
    ?? normalizeAiSource(raw.aiSource)
    ?? (isRecord(raw.source) ? normalizeAiSource(raw.source) : undefined);
  const aiSource = normalizeAiSource(raw.aiSource) ?? sourceMeta;
  return {
    mapName,
    date,
    time,
    places,
    characters,
    events,
    source: 'ai',
    ...(sourceMeta ? { sourceMeta, aiSource: aiSource ?? sourceMeta } : {}),
    updatedAt,
  };
}

function readStringList(raw: unknown, limit = 300): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const value = item.trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    out.push(value);
    if (out.length >= limit) break;
  }
  return out;
}

function normalizeNotes(raw: unknown): Record<string, MapNoteEntry> {
  const notes: Record<string, MapNoteEntry> = {};
  if (!isRecord(raw)) return notes;
  for (const [key, value] of Object.entries(raw)) {
    if (!key.trim()) continue;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) notes[key] = { text: trimmed.slice(0, 500), updatedAt: 0 };
      continue;
    }
    if (!isRecord(value)) continue;
    const body = text(value.text ?? value.note ?? value.content).slice(0, 500);
    if (!body) continue;
    const stamp = typeof value.updatedAt === 'number' && Number.isFinite(value.updatedAt) ? value.updatedAt : 0;
    notes[key] = { text: body, updatedAt: stamp };
  }
  return notes;
}

export function normalizeMapState(raw: unknown, now: number = Date.now()): MapState {
  const fallback = createInitialMapState(now);
  if (!isRecord(raw)) return fallback;
  const stamp = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : fallback.updatedAt;
  const created = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : fallback.createdAt;
  const favorites = readStringList(raw.favorites);
  const explored = readStringList(raw.explored);
  // 兼容旧/手写状态里的 noteKeys / myLocation 别名。
  const myLocation = text(raw.myLocation ?? raw.currentLocation ?? raw.location);
  return {
    schemaVersion: 1,
    snapshot: normalizeSnapshot(raw.snapshot, stamp),
    favorites,
    explored,
    notes: normalizeNotes(raw.notes),
    myLocation,
    appliedHashes: readStringList(raw.appliedHashes, 200),
    createdAt: created,
    updatedAt: stamp,
  };
}

export function cloneMapState(state: MapState): MapState {
  return {
    ...state,
    snapshot: state.snapshot
      ? {
          ...state.snapshot,
          places: clonePlaces(state.snapshot.places),
          characters: state.snapshot.characters.map(char => ({ ...char })),
          events: state.snapshot.events.map(event => ({ ...event })),
        }
      : null,
    favorites: [...state.favorites],
    explored: [...state.explored],
    notes: Object.fromEntries(Object.entries(state.notes).map(([key, value]) => [key, { ...value }])),
    appliedHashes: [...state.appliedHashes],
  };
}

function clonePlaces(places: MapPlaceNode[]): MapPlaceNode[] {
  return places.map(node => ({
    ...node,
    events: node.events.map(event => ({ ...event })),
    characters: node.characters.map(char => ({ ...char })),
    children: clonePlaces(node.children),
  }));
}

// ---------------------------------------------------------------------------
// 视图选择器
// ---------------------------------------------------------------------------

interface ResolvedInputs {
  cardMapRaw: unknown;
  moduleRaw: unknown;
}

function resolveInputs(source: unknown, moduleRaw?: unknown): ResolvedInputs {
  const empty: ResolvedInputs = { cardMapRaw: undefined, moduleRaw };
  if (!isRecord(source)) return empty;
  // 完整 CardState（含 assets / modules）。
  if ('assets' in source || 'modules' in source || 'profile' in source) {
    const assets = isRecord(source.assets) ? source.assets : {};
    const modules = isRecord(source.modules) ? source.modules : {};
    return {
      cardMapRaw: assets.map,
      moduleRaw: moduleRaw !== undefined ? moduleRaw : modules.map,
    };
  }
  // 直接传入 map 素材对象。
  return { cardMapRaw: source, moduleRaw };
}

function readModuleMapRaw(cardState: unknown): unknown {
  if (!isRecord(cardState) || !isRecord(cardState.modules)) return undefined;
  return cardState.modules.map;
}

function readCardMapRaw(cardState: unknown): unknown {
  if (!isRecord(cardState) || !isRecord(cardState.assets)) return undefined;
  return cardState.assets.map;
}

function countPlaces(places: MapPlaceNode[]): number {
  let count = 0;
  for (const place of places) {
    count += 1 + countPlaces(place.children);
  }
  return count;
}

function collectPlaceNames(places: MapPlaceNode[]): Set<string> {
  const names = new Set<string>();
  const walk = (nodes: MapPlaceNode[]): void => {
    for (const node of nodes) {
      names.add(node.key);
      walk(node.children);
    }
  };
  walk(places);
  return names;
}

function normalizeLocationText(value: string): string {
  return value
    .replace(/[／>→]/g, '/')
    .replace(/\s*\/\s*/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function locationMatches(locationRaw: string, node: MapPlaceNode): boolean {
  const location = normalizeLocationText(locationRaw);
  if (!location) return false;
  const path = normalizeLocationText(node.path);
  if (location === path || location.startsWith(`${path}/`)) return true;
  const last = location.split('/').at(-1);
  if (last && node.name === last) return true;
  return false;
}

function collectAllCharacters(globalChars: MapCharacter[], places: MapPlaceNode[]): MapCharacter[] {
  const byName = new Map<string, MapCharacter>();
  for (const char of globalChars) {
    if (!char.name) continue;
    const existing = byName.get(char.name);
    byName.set(char.name, existing ? mergeCharacter(existing, char) : { ...char, role: char.role ?? 'main' });
  }
  const walk = (nodes: MapPlaceNode[]): void => {
    for (const node of nodes) {
      for (const char of node.characters) {
        if (!char.name) continue;
        const located = { ...char, location: char.location || node.path };
        const existing = byName.get(char.name);
        if (existing) byName.set(char.name, mergeCharacter(existing, located));
        else byName.set(char.name, located);
      }
      for (const rawName of node.otherCharacters.split(/[、,，]/)) {
        const name = rawName.trim();
        if (!name) continue;
        const existing = byName.get(name);
        if (existing) {
          if (!existing.location) existing.location = node.path;
        } else {
          byName.set(name, {
            name, location: node.path, status: '在场', emotion: '', event: '', avatar: '', role: 'other',
          });
        }
      }
      walk(node.children);
    }
  };
  walk(places);
  return [...byName.values()];
}

export function buildMapViewModel(source: unknown, moduleRaw?: unknown): MapViewModel {
  const { cardMapRaw, moduleRaw: rawModule } = resolveInputs(source, moduleRaw);
  const card = parseCardMapAsset(cardMapRaw);
  const state = normalizeMapState(rawModule);
  const snapshot = state.snapshot;
  const places = snapshot && snapshot.places.length > 0 ? snapshot.places : card.places;
  const globalChars = mergeMapCharacters(snapshot?.characters ?? [], card.characters);
  const characters = collectAllCharacters(globalChars, places);
  const events = snapshot ? snapshot.events : card.events;
  const snapshotMapName = snapshot?.mapName ?? '';
  const cardMapName = card.mapName;
  // F8：AI mapName 优先，其次角色卡 map.name，最后才用通用标题。
  const mapName = snapshotMapName || cardMapName || '地图';
  const date = snapshot?.date || card.date;
  const time = snapshot?.time || card.time;
  const sourceKind: MapSource = snapshot ? 'ai' : card.places.length > 0 || card.mapName ? 'card' : 'empty';
  const placeKeys = collectPlaceNames(places);
  const exploredCount = state.explored.filter(key => placeKeys.has(key)).length;
  const favoriteCount = state.favorites.filter(key => placeKeys.has(key)).length;
  const noteKeys = Object.keys(state.notes).filter(key => state.notes[key]?.text);
  const isEmpty = places.length === 0;
  return {
    mapName,
    title: mapName,
    date,
    time,
    places,
    characters,
    events,
    source: sourceKind,
    sourceLabel: sourceKind === 'ai' ? 'AI 地图' : sourceKind === 'card' ? '角色卡地图' : '暂无地图',
    hasSnapshot: snapshot !== null,
    snapshotMapName,
    cardMapName,
    favorites: state.favorites,
    explored: state.explored,
    notes: state.notes,
    myLocation: state.myLocation,
    noteKeys,
    totalPlaces: countPlaces(places),
    exploredCount,
    favoriteCount,
    isEmpty,
    emptyMessage: isEmpty
      ? snapshot || cardMapName
        ? '地图已读取，但还没有可用地点；可以等待 AI 下一次地图更新。'
        : source === null
          ? '角色卡数据还没有读取完成，稍后再看看。'
          : '这张角色卡还没有内置地图地点，等待 AI 写入地图后会自动出现。'
      : '',
  };
}

/** 遍历所有地点节点（含子地点）。 */
export function flattenMapPlaces(places: MapPlaceNode[]): MapPlaceNode[] {
  const out: MapPlaceNode[] = [];
  const walk = (nodes: MapPlaceNode[]): void => {
    for (const node of nodes) {
      out.push(node);
      walk(node.children);
    }
  };
  walk(places);
  return out;
}

export function findMapPlace(model: MapViewModel, key: string): MapPlaceNode | null {
  if (!key) return null;
  return flattenMapPlaces(model.places).find(node => node.key === key) ?? null;
}

export function findMapPlaceByPath(model: MapViewModel, path: string): MapPlaceNode | null {
  const target = normalizeLocationText(path);
  if (!target) return null;
  return flattenMapPlaces(model.places).find(node => normalizeLocationText(node.path) === target) ?? null;
}

export function ancestorsOfPlace(model: MapViewModel, key: string): string[] {
  const walk = (nodes: MapPlaceNode[], trail: string[]): string[] | null => {
    for (const node of nodes) {
      if (node.key === key) return trail;
      const found = walk(node.children, [...trail, node.key]);
      if (found) return found;
    }
    return null;
  };
  return walk(model.places, []) ?? [];
}

export function charactersAtPlace(model: MapViewModel, node: MapPlaceNode): MapCharacter[] {
  const order: Record<string, number> = { main: 0, embedded: 1, other: 2 };
  return model.characters
    .filter(char => locationMatches(char.location, node))
    .sort((a, b) => (order[a.role ?? 'main'] ?? 0) - (order[b.role ?? 'main'] ?? 0));
}

export function eventsAtPlace(model: MapViewModel, node: MapPlaceNode): MapEventItem[] {
  const own = node.events.map(event => ({ ...event }));
  const global = model.events.filter(event => event.location && locationMatches(event.location, node)).map(event => ({ ...event }));
  const seen = new Set<string>();
  const out: MapEventItem[] = [];
  for (const event of [...own, ...global]) {
    const key = `${event.title}\u0000${event.description}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(event);
  }
  return out;
}

export function characterLocationKey(model: MapViewModel, character: MapCharacter): string | null {
  const location = normalizeLocationText(character.location);
  if (!location) return null;
  const nodes = flattenMapPlaces(model.places)
    .filter(node => locationMatches(location, node))
    .sort((a, b) => b.path.length - a.path.length);
  return nodes[0]?.key ?? null;
}

export function buildMapGrid(places: MapPlaceNode[]): Array<MapPlaceNode | null> {
  if (places.length === 0) return [];
  const size = Math.max(9, places.length);
  const cells: Array<MapPlaceNode | null> = new Array(size).fill(null);
  const overflow: MapPlaceNode[] = [];
  for (const place of places) {
    const index = place.position !== null ? place.position - 1 : -1;
    if (index >= 0 && index < cells.length && cells[index] === null) {
      cells[index] = place;
    } else {
      overflow.push(place);
    }
  }
  for (const place of overflow) {
    const empty = cells.indexOf(null);
    if (empty >= 0) cells[empty] = place;
    else cells.push(place);
  }
  return cells;
}

export function searchMapPlaces(model: MapViewModel, query: string): MapSearchResult[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return [];
  const results: MapSearchResult[] = [];
  const walk = (nodes: MapPlaceNode[], ancestors: string[]): void => {
    for (const node of nodes) {
      const chars = charactersAtPlace(model, node);
      const events = eventsAtPlace(model, node);
      const haystack = [
        node.name,
        node.path,
        node.description,
        node.status,
        node.otherCharacters,
        ...events.map(event => `${event.title} ${event.description} ${event.time}`),
        ...chars.map(char => `${char.name} ${char.status} ${char.emotion} ${char.event}`),
        ...node.children.map(child => child.name),
      ].join('\n').toLowerCase();
      if (haystack.includes(keyword)) {
        results.push({
          key: node.key,
          name: node.name,
          path: node.path,
          description: node.description,
          status: node.status,
          kind: ancestors.length > 0 ? 'subPlace' : 'place',
          parentKey: ancestors.length > 0 ? ancestors[ancestors.length - 1]! : null,
          ancestors: [...ancestors],
          hasChildren: node.children.length > 0,
        });
        if (results.length >= 60) return;
      }
      walk(node.children, [...ancestors, node.key]);
    }
  };
  walk(model.places, []);
  // 名称直接命中的结果排在前面，其次路径命中，最后才是描述 / 人物 / 事件命中。
  const score = (result: MapSearchResult): number => {
    const name = result.name.toLowerCase();
    if (name === keyword) return 0;
    if (name.includes(keyword)) return 1;
    if (result.path.toLowerCase().includes(keyword)) return 2;
    return 3;
  };
  return results.map((result, index) => ({ result, index })).sort((a, b) => score(a.result) - score(b.result) || a.index - b.index).map(item => item.result);
}

// ---------------------------------------------------------------------------
// 本地动作（纯函数，返回新状态）
// ---------------------------------------------------------------------------

function stampOf(now: number | undefined, previous: number): number {
  const value = typeof now === 'number' && Number.isFinite(now) ? now : Date.now();
  return value >= previous ? value : previous;
}

export function toggleMapFavorite(state: MapState, key: string, now?: number): MapState {
  const current = normalizeMapState(state);
  const trimmed = key.trim();
  if (!trimmed) return current;
  const exists = current.favorites.includes(trimmed);
  const favorites = exists ? current.favorites.filter(item => item !== trimmed) : [...current.favorites, trimmed];
  return { ...current, favorites, updatedAt: stampOf(now, current.updatedAt) };
}

export function toggleMapExplored(state: MapState, key: string, now?: number): MapState {
  const current = normalizeMapState(state);
  const trimmed = key.trim();
  if (!trimmed) return current;
  const exists = current.explored.includes(trimmed);
  const explored = exists ? current.explored.filter(item => item !== trimmed) : [...current.explored, trimmed];
  return { ...current, explored, updatedAt: stampOf(now, current.updatedAt) };
}

/** 签到：标记已探索，并把这里设为“我的位置”。 */
export function checkInMapPlace(state: MapState, key: string, now?: number): MapState {
  const current = normalizeMapState(state);
  const trimmed = key.trim();
  if (!trimmed) return current;
  const explored = current.explored.includes(trimmed) ? current.explored : [...current.explored, trimmed];
  return { ...current, explored, myLocation: trimmed, updatedAt: stampOf(now, current.updatedAt) };
}

/**
 * 「前往」：只把这里设为“我的位置”，不改已探索 / 收藏 / 笔记。
 * 旧版 `前往` 只关闭弹窗（`[Map] 前往:` 仅 console.info），新版按调研 §3.3 落成本地持久化的 myLocation，
 * 但**不伪造任何角色移动**（人物位置仍只由 AI 快照决定）。
 */
export function setMapMyLocation(state: MapState, key: string, now?: number): MapState {
  const current = normalizeMapState(state);
  const trimmed = key.trim();
  if (!trimmed) return current;
  if (current.myLocation === trimmed) return current;
  return { ...current, myLocation: trimmed, updatedAt: stampOf(now, current.updatedAt) };
}

export function setMapNote(state: MapState, key: string, textValue: string, now?: number): MapState {
  const current = normalizeMapState(state);
  const trimmedKey = key.trim();
  if (!trimmedKey) return current;
  const notes = { ...current.notes };
  const body = String(textValue ?? '').trim().slice(0, 500);
  if (body) notes[trimmedKey] = { text: body, updatedAt: stampOf(now, current.updatedAt) };
  else delete notes[trimmedKey];
  return { ...current, notes, updatedAt: stampOf(now, current.updatedAt) };
}

/** 丢弃 AI 快照，回到角色卡内置地图；保留收藏/笔记/已探索。 */
export function clearMapSnapshot(state: MapState, now?: number): MapState {
  const current = normalizeMapState(state);
  return { ...current, snapshot: null, updatedAt: stampOf(now, current.updatedAt) };
}

export function applyMapSnapshot(
  cardState: unknown,
  rawState: unknown,
  snapshotInput: Omit<MapSnapshot, 'source' | 'updatedAt'> & { updatedAt?: number },
  now?: number,
): MapState {
  const current = normalizeMapState(rawState);
  const card = parseCardMapAsset(readCardMapRaw(cardState) ?? cardState);
  const stamp = stampOf(now ?? snapshotInput.updatedAt, current.updatedAt);
  // ingest 已经决定好本次快照是全量替换还是局部合并；这里按传入内容原样落盘。
  const places = snapshotInput.places.length > 0 ? snapshotInput.places : current.snapshot?.places ?? card.places;
  // 来源凭证：显式传入优先，否则沿用旧快照的来源（ingest 会在 applyMapSnapshot 后用本次上下文覆盖）。
  const sourceMeta = normalizeAiSource(snapshotInput.sourceMeta)
    ?? normalizeAiSource(snapshotInput.aiSource)
    ?? current.snapshot?.sourceMeta
    ?? current.snapshot?.aiSource;
  const aiSource = normalizeAiSource(snapshotInput.aiSource) ?? sourceMeta;
  const snapshot: MapSnapshot = {
    mapName: snapshotInput.mapName || current.snapshot?.mapName || '',
    date: snapshotInput.date || current.snapshot?.date || '',
    time: snapshotInput.time || current.snapshot?.time || '',
    places,
    characters: snapshotInput.characters.map(char => ({ ...char })),
    events: snapshotInput.events.map(event => ({ ...event })),
    source: 'ai',
    ...(sourceMeta ? { sourceMeta, aiSource: aiSource ?? sourceMeta } : {}),
    updatedAt: stamp,
  };
  return { ...current, snapshot, updatedAt: stamp };
}

/** 仅更新当前视图的模型（不写盘）。 */
export function readMapStateFromCard(cardState: unknown): MapState {
  return normalizeMapState(readModuleMapRaw(cardState));
}

// ---------------------------------------------------------------------------
// 展示辅助
// ---------------------------------------------------------------------------

const ICON_GLYPH: Record<string, string> = {
  'fa-home': '🏠', 'fa-house': '🏠', 'fa-school': '🏫', 'fa-university': '🏫', 'fa-graduation-cap': '🎓',
  'fa-book': '📚', 'fa-book-open': '📖', 'fa-store': '🏪', 'fa-shopping-bag': '🛍️', 'fa-shopping-cart': '🛒',
  'fa-tree': '🌳', 'fa-leaf': '🌿', 'fa-cat': '🐱', 'fa-paw': '🐾', 'fa-coffee': '☕', 'fa-utensils': '🍜',
  'fa-hospital': '🏥', 'fa-medkit': '🏥', 'fa-basketball-ball': '🏀', 'fa-futbol': '⚽', 'fa-dumbbell': '🏋️',
  'fa-bed': '🛏️', 'fa-building': '🏢', 'fa-landmark': '🏛️', 'fa-train': '🚉', 'fa-bus': '🚌', 'fa-gift': '🎁',
  'fa-music': '🎵', 'fa-camera': '📷', 'fa-map-marker-alt': '📍', 'fa-map-marker': '📍', 'fa-location-dot': '📍',
  'fa-star': '⭐', 'fa-heart': '❤️', 'fa-mug-hot': '☕', 'fa-ice-cream': '🍦', 'fa-gamepad': '🎮', 'fa-film': '🎬',
};

export function glyphForMapNode(node: Pick<MapPlaceNode, 'name' | 'icon'>): string {
  const icon = node.icon.trim();
  if (icon) {
    if (ICON_GLYPH[icon]) return ICON_GLYPH[icon]!;
    const normalized = icon.startsWith('fa-') ? icon : `fa-${icon}`;
    if (ICON_GLYPH[normalized]) return ICON_GLYPH[normalized]!;
    if (!/^fa[- ]/.test(icon) && Array.from(icon).length <= 4) return icon;
  }
  const name = node.name;
  if (/图书|书店|阅览/.test(name)) return '📚';
  if (/猫|咖/.test(name)) return '🐱';
  if (/体育|球场|操场|健身/.test(name)) return '🏀';
  if (/学校|中学|小学|大学|学院|教室|班级/.test(name)) return '🏫';
  if (/宿舍|公寓|家|卧室/.test(name)) return '🏠';
  if (/医院|医务|诊所/.test(name)) return '🏥';
  if (/食堂|餐厅|饭店|面馆|小吃/.test(name)) return '🍜';
  if (/咖啡|奶茶|饮品/.test(name)) return '☕';
  if (/公园|花园|广场|巷|街/.test(name)) return '🌳';
  if (/商场|超市|商店|便利店|店/.test(name)) return '🛍️';
  if (/车站|地铁|公交|站/.test(name)) return '🚉';
  if (/办公|楼|大楼|公司/.test(name)) return '🏢';
  if (/湖|河|海|江|水/.test(name)) return '🌊';
  return '📍';
}

// ---------------------------------------------------------------------------
// 人物头像（旧版 h(name)：user → 联系人 → randomAvatars 稳定 hash）
// ---------------------------------------------------------------------------

/** 稳定的字符串 hash（与旧版一致：(i<<5)-i+charCode，结果取绝对值），用于给同一角色固定随机头像。 */
export function stableMapAvatarIndex(name: string, length: number): number {
  if (!Number.isFinite(length) || length <= 0) return 0;
  const value = String(name ?? '');
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash &= hash;
  }
  return Math.abs(hash) % length;
}

interface AvatarSources {
  userName: string;
  userAvatar: string;
  contacts: Array<{ name: string; nickname: string; avatar: string }>;
  randomAvatars: string[];
}

function readAvatarSources(cardState: unknown): AvatarSources {
  const empty: AvatarSources = { userName: '', userAvatar: '', contacts: [], randomAvatars: [] };
  if (!isRecord(cardState)) return empty;
  const profile = isRecord(cardState.profile) ? cardState.profile : {};
  const assets = isRecord(cardState.assets) ? cardState.assets : {};
  const user = isRecord(profile.user) ? profile.user : {};
  const contacts: AvatarSources['contacts'] = [];
  if (Array.isArray(profile.contacts)) {
    for (const item of profile.contacts) {
      if (!isRecord(item)) continue;
      contacts.push({
        name: text(item.name),
        nickname: text(item.nickname),
        avatar: text(item.avatar),
      });
    }
  }
  const randomAvatars = Array.isArray(assets.randomAvatars)
    ? assets.randomAvatars.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    : [];
  return {
    userName: text(user.name),
    userAvatar: text(user.avatar),
    contacts,
    randomAvatars,
  };
}

/**
 * 角色头像回退顺序（与旧版地图一致）：
 * 1) `name` 是「我」或与 `profile.user` 同名 → 用户头像；
 * 2) `profile.contacts` 里 name / nickname 命中 → 联系人头像；
 * 3) `assets.randomAvatars` 按稳定 hash 取一张（同一角色永远同一张）；
 * 4) 都没有 → `''`（View 显示姓名首字）。
 * 显式传入的 `avatar`（AI 数据自带）优先于以上全部。
 */
export function resolveMapCharacterAvatar(
  cardState: unknown,
  name: string,
  explicitAvatar = '',
): string {
  const trimmed = text(explicitAvatar);
  if (trimmed) return trimmed;
  const target = text(name);
  if (!target) return '';
  const sources = readAvatarSources(cardState);
  if (sources.userName && (target === '我' || target === sources.userName)) {
    return sources.userAvatar;
  }
  const contact = sources.contacts.find(item => item.name === target || item.nickname === target);
  if (contact?.avatar) return contact.avatar;
  if (sources.randomAvatars.length > 0) {
    return sources.randomAvatars[stableMapAvatarIndex(target, sources.randomAvatars.length)]!;
  }
  return '';
}

/** 姓名首字（头像兜底）。 */
export function mapCharacterInitial(name: string): string {
  const first = Array.from(text(name))[0];
  return first ? first.toUpperCase() : '?';
}

/**
 * 「发消息」目标：在 `profile.contacts` 里按 name / nickname 找到同名私聊对象（旧版按 `chatList` 的 single 记录匹配）。
 * 返回用于 `openConversation(name)` 的会话名（昵称优先，与消息模块 `listConversations` 一致）；找不到返回 `''`。
 */
export function resolveMapChatTarget(cardState: unknown, characterName: string): string {
  const target = text(characterName);
  if (!target) return '';
  if (!isRecord(cardState)) return '';
  const profile = isRecord(cardState.profile) ? cardState.profile : {};
  if (!Array.isArray(profile.contacts)) return '';
  for (const item of profile.contacts) {
    if (!isRecord(item)) continue;
    const name = text(item.name);
    const nickname = text(item.nickname);
    if (name !== target && nickname !== target) continue;
    return nickname || name;
  }
  return '';
}

export type { MapPlaceNode as MapPlace };
