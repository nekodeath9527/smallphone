/**
 * 地图 · 外部 AI 生成（1.0.0 · 对应旧 V6.19 地图「AI 刷新」能力）。
 *
 * 与旧版一致：地图快照由「设置 → API 配置」的外部 AI 生成（view `map`，格式指导取
 * 「预设配置 → 自动填充」的 `formatGuide.map`）。有角色卡地图 / 当前快照时把
 * 「地图名 + 已有地点名列表」作为上下文带上；没有时让 AI 自由创作校园 / 城市小地图。
 * 人物名只能用联系人昵称。解析成功走同模块 `ingestMap`（type `map`）全量快照入库，
 * 用户收藏 / 已探索 / 笔记 / 我的位置由 ingest 保留；`scheduleSave()` 落盘。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import type { CardState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import { parseCardMapAsset } from './view-model';
import { ingestMap } from './ingest';

/** 旧版视图 key：FORMAT_GUIDE_KEYS 之一。 */
export const MAP_GENERATION_VIEW = 'map';

/** 与 plan「UI 约定」一致的统一提示文案（各模块 generation 共用同一段话）。 */
export const GENERATION_NOT_CONFIGURED_NOTICE =
  '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
export const GENERATION_PARSE_FAILED_NOTICE =
  'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';

export interface GenerationRunOptions {
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
  /** 注入 fetch（测试用）。 */
  fetchImpl?: ExternalAiFetch;
}

export interface GenerationRunResult {
  ok: boolean;
  /** 结果 / 错误提示，直接展示在 notice。 */
  message: string;
}

type UnknownRecord = Record<string, unknown>;

const SYSTEM_HINT = '你是小手机 App 的内容生成器，为离线手机生成贴合当前剧情的虚拟内容。只输出一个 JSON 对象，不要输出解释文字。';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatStamp(now: number): { date: string; time: string } {
  const dt = new Date(Number.isFinite(now) ? now : Date.now());
  return {
    date: `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日`,
    time: `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`,
  };
}

/** 人物名只能来自联系人（昵称优先）。 */
export function readContactNames(state: CardState): string[] {
  const out: string[] = [];
  const profile = (state as unknown as { profile?: { contacts?: unknown } }).profile;
  const contacts = profile?.contacts;
  if (!Array.isArray(contacts)) return out;
  for (const item of contacts) {
    if (!item || typeof item !== 'object') continue;
    const record = item as UnknownRecord;
    const nickname = typeof record.nickname === 'string' ? record.nickname.trim() : '';
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const chosen = nickname || name;
    if (chosen && !out.includes(chosen)) out.push(chosen);
    if (out.length >= 20) break;
  }
  return out;
}

function moduleSnapshotInfo(state: CardState): { mapName: string; places: string[] } {
  const raw = (state.modules as UnknownRecord | undefined)?.map;
  if (!raw || typeof raw !== 'object') return { mapName: '', places: [] };
  const snapshot = (raw as UnknownRecord).snapshot;
  if (!snapshot || typeof snapshot !== 'object') return { mapName: '', places: [] };
  const record = snapshot as UnknownRecord;
  const mapName = typeof record.mapName === 'string' ? record.mapName.trim() : '';
  const placesRaw = Array.isArray(record.places) ? record.places : [];
  const names: string[] = [];
  for (const item of placesRaw) {
    if (!item || typeof item !== 'object') continue;
    const name = typeof (item as UnknownRecord).name === 'string' ? ((item as UnknownRecord).name as string).trim() : '';
    if (name) names.push(name);
    if (names.length >= 12) break;
  }
  return { mapName, places: names };
}

/** YYYY-MM-DD / YYYY年M月D日 → 本地日期键；非法返回空串。 */
function parseDateKey(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(value.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function normalizeHm(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = /(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(value.trim());
  if (!match) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return '';
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

interface SnapshotTimeInfo {
  at: number;
  label: string;
}

/** 上一版地图快照的时间：优先快照自带的 date/time，缺省回退到快照 updatedAt。 */
function readSnapshotTime(state: CardState): SnapshotTimeInfo | null {
  const raw = (state.modules as UnknownRecord | undefined)?.map;
  if (!raw || typeof raw !== 'object') return null;
  const snapshot = (raw as UnknownRecord).snapshot;
  if (!snapshot || typeof snapshot !== 'object') return null;
  const record = snapshot as UnknownRecord;
  const updatedAt = typeof record.updatedAt === 'number' && Number.isFinite(record.updatedAt) && record.updatedAt > 0
    ? record.updatedAt
    : 0;
  const rawDate = typeof record.date === 'string' ? record.date.trim() : '';
  const rawTime = typeof record.time === 'string' ? record.time.trim() : '';
  const dateKey = parseDateKey(rawDate);
  const hm = normalizeHm(rawTime);
  let at = 0;
  if (dateKey !== '') {
    const [year, month, day] = dateKey.split('-').map(Number) as [number, number, number];
    const [hour, minute] = (hm || '00:00').split(':').map(Number) as [number, number];
    at = new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
  }
  if (!Number.isFinite(at) || at <= 0) at = updatedAt;
  if (at <= 0) return null;
  const fallback = formatStamp(at);
  const label = `${rawDate || fallback.date} ${rawTime || fallback.time}`;
  return { at, label };
}

/** 当前地图上下文：优先 AI 快照，其次角色卡内置 assets.map（名字 + 地点名）。 */
export function readCurrentMapContext(state: CardState): { name: string; places: string[]; fromCard: boolean } {
  const snapshotInfo = moduleSnapshotInfo(state);
  if (snapshotInfo.mapName || snapshotInfo.places.length > 0) {
    return { name: snapshotInfo.mapName, places: snapshotInfo.places, fromCard: false };
  }
  const cardMap = parseCardMapAsset((state.assets as unknown as UnknownRecord | undefined)?.map);
  return { name: cardMap.mapName, places: cardMap.places.map(item => item.name).slice(0, 12), fromCard: true };
}

function generationContext(payload: UnknownRecord, now: number) {
  return {
    type: 'map' as const,
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: now,
  };
}

/**
 * 「AI 刷新」地图：生成当前全量快照 {mapName, locations, characters, events} 并入 map 模块。
 * 失败（未配置 / 网络错误 / 坏 JSON / 空数据）时不写 state。
 */
export async function generateMapSnapshot(options: GenerationRunOptions = {}): Promise<GenerationRunResult> {
  const view = MAP_GENERATION_VIEW;
  if (!isExternalAiConfigured(view)) {
    return { ok: false, message: GENERATION_NOT_CONFIGURED_NOTICE };
  }
  const state = phoneStore.state;
  if (!state) {
    return { ok: false, message: '手机还没有初始化，请稍后再试。' };
  }
  const now = options.now ?? Date.now();
  const stamp = formatStamp(now);
  const nowLabel = `${stamp.date} ${stamp.time}`;
  const names = readContactNames(state);
  const current = readCurrentMapContext(state);
  const previous = readSnapshotTime(state);
  // §5：新快照时间必须晚于上一版快照时间（无快照时以当前剧情时间为基准）。
  const baselineLabel = previous !== null && previous.at > now ? previous.label : nowLabel;
  const timeRule = previous !== null
    ? `上一版地图快照时间是 ${previous.label}；当前剧情时间：${nowLabel}。新快照对应的时间必须晚于 ${baselineLabel}，events 的 time 若填写也必须晚于该基准，并按剧情合理顺延。`
    : `目前没有上一版地图快照；当前剧情时间：${nowLabel}。本次生成以当前时间为基准，新快照对应的时间必须晚于当前时间，不要写早于当前时间的旧状态；events 的 time 若填写也必须晚于当前时间。`;
  const userParts = [
    '任务：生成手机地图的当前全量快照（覆盖旧快照），要贴合当前剧情时间与人物位置。',
    timeRule,
    current.name || current.places.length > 0
      ? `当前地图叫「${current.name || '未命名'}」，已有地点：${current.places.join('、')}。请沿用同一世界观，可保留这些地点并补充新地点与最新人物位置。`
      : '当前没有地图数据：请自由创作一个校园或城市的小地图（6–10 个地点，可带 1–2 层子地点）。',
    names.length > 0
      ? `characters 里的人物名只能从这些联系人昵称里选：${names.join('、')}。`
      : '没有联系人信息：characters 可以为空，或只写与地点相关的一般人物，不要编造具体现实人物。',
    '字段说明：mapName（地图名）；locations 是地点数组，每项 {name, description, status?, icon?, position?, characters?: [{name, location, status?, emotion?, event?}], otherCharacters?: ["..."], subLocations?: [子地点…]}；events 是可选事件数组 [{title, description?, time?, location?}]，time 若填写必须晚于上面的时间基准。',
    '严格输出契约：只输出一个 JSON 对象，不要 Markdown 以外的解释，形状为 {"mapName":"...","locations":[...],"characters":[...],"events":[...]}；locations 6–10 项，characters 0–6 项。',
  ];
  const result = await callExternalAi({
    view,
    user: userParts.join('\n'),
    system: SYSTEM_HINT,
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) {
    return { ok: false, message: result.error ?? '外部 AI 请求失败。' };
  }
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, message: GENERATION_PARSE_FAILED_NOTICE };
  }
  const data = payload as UnknownRecord;
  const hasPlaces = Array.isArray(data.locations) && data.locations.length > 0;
  const hasName = typeof data.mapName === 'string' && data.mapName.trim() !== '';
  if (!hasPlaces && !hasName) {
    return { ok: false, message: GENERATION_PARSE_FAILED_NOTICE };
  }
  const before = readCurrentMapContext(state);
  const consumed = ingestMap(state, data, generationContext(data, now));
  if (!consumed) {
    return { ok: false, message: 'AI 返回的数据不是地图快照，已忽略。' };
  }
  scheduleSave();
  const after = readCurrentMapContext(state);
  const changed = after.name !== before.name || after.places.length !== before.places.length;
  const message = !changed
    ? 'AI 刷新完成，地图内容没有变化'
    : `已生成地图「${after.name || '未命名'}」，共 ${after.places.length} 个地点`;
  return { ok: true, message };
}

export default generateMapSnapshot;
