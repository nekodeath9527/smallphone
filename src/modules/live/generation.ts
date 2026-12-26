/**
 * 直播 · 外部 AI 生成（1.0.0 · 对应旧 V6.19 直播广场的「AI 刷新」能力）。
 *
 * 流程与其它模块一致：
 * 1. 「设置 → API 配置」未配置时直接返回友好提示，不改任何数据；
 * 2. 组装用户提示（任务说明 + 联系人昵称上下文 + 当前时间 + 严格输出契约），
 *    走 `callExternalAi`（view `liveList`，自动带「预设配置 → 自动填充」的格式指导）；
 * 3. `extractJsonPayload` 解析 JSON，坏 JSON 返回解析失败提示；
 * 4. 解析成功用同模块 `ingestLive`（type `liveList`）入库：floor=null 的手动生成内容
 *    持久保留，不被楼层重生成清掉；`scheduleSave()` 落盘。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import type { CardState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestLive } from './ingest';

/** 旧版视图 key：FORMAT_GUIDE_KEYS 之一。 */
export const LIVE_GENERATION_VIEW = 'liveList';

export const GENERATION_NOT_CONFIGURED_NOTICE =
  '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
export const GENERATION_PARSE_FAILED_NOTICE =
  'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';

export interface GenerationRunOptions {
  /** 覆盖当前时间（测试用）；缺省 new Date()。 */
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

/** 人物名只能来自联系人（昵称优先）；上限 20 个避免提示词过长。 */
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

interface ExistingRoomsSummary {
  lines: string[];
  /** 已有直播间里最新的开播时间（上一版数据时间）；没有可识别时间返回 null。 */
  latest: { at: number; label: string } | null;
}

function summarizeExistingRooms(state: CardState): ExistingRoomsSummary {
  const live = (state.modules as UnknownRecord | undefined)?.live;
  const rooms = live && typeof live === 'object' && Array.isArray((live as UnknownRecord).rooms)
    ? (live as UnknownRecord).rooms as unknown[]
    : [];
  const out: string[] = [];
  let latest: { at: number; label: string } | null = null;
  for (const item of rooms) {
    if (!item || typeof item !== 'object') continue;
    const record = item as UnknownRecord;
    const createdAt = typeof record.createdAt === 'number' && Number.isFinite(record.createdAt) && record.createdAt > 0
      ? record.createdAt
      : (typeof record.updatedAt === 'number' && Number.isFinite(record.updatedAt) && record.updatedAt > 0 ? record.updatedAt : 0);
    if (createdAt > 0) {
      const stamp = formatStamp(createdAt);
      const label = `${stamp.date} ${stamp.time}`;
      if (latest === null || createdAt > latest.at) latest = { at: createdAt, label };
    }
    if (out.length >= 6) continue;
    const streamer = typeof record.streamer === 'string' ? record.streamer : '';
    const title = typeof record.title === 'string' ? record.title : '';
    if (streamer || title) {
      // 每条带时间（房间有 createdAt 用完整日期 + HH:mm；旧数据没有时回退 time 字段）。
      let time = typeof record.time === 'string' ? record.time.trim() : '';
      if (time === '' && createdAt > 0) {
        const stamp = formatStamp(createdAt);
        time = `${stamp.date} ${stamp.time}`;
      }
      out.push(`${streamer || '?'}《${title || '?'}》${time !== '' ? `（${time}）` : ''}`);
    }
  }
  return { lines: out, latest };
}

function generationContext(type: string, payload: UnknownRecord, now: number): PhoneAppIngestContext {
  return {
    type,
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: now,
  };
}

function countRoomsInPayload(payload: UnknownRecord): number {
  const rooms = payload.rooms;
  return Array.isArray(rooms) ? rooms.filter(item => item && typeof item === 'object').length : 0;
}

/**
 * 「AI 刷新」直播广场：生成 2–4 间新直播间并入 live 模块（type liveList）。
 * 失败（未配置 / 网络错误 / 坏 JSON / 空数据）时不写 state。
 */
export async function generateLiveRooms(options: GenerationRunOptions = {}): Promise<GenerationRunResult> {
  const view = LIVE_GENERATION_VIEW;
  if (!isExternalAiConfigured(view)) {
    return { ok: false, message: GENERATION_NOT_CONFIGURED_NOTICE };
  }
  const state = phoneStore.state;
  if (!state) {
    return { ok: false, message: '手机还没有初始化，请稍后再试。' };
  }
  const now = options.now ?? Date.now();
  const stamp = formatStamp(now);
  const names = readContactNames(state);
  const existing = summarizeExistingRooms(state);
  // §5：新直播间的时间必须晚于已有直播间的最新开播时间（当前剧情时间作为基准一并带上）。
  const timeRule = existing.latest !== null
    ? `已有直播间的最新开播时间是 ${existing.latest.label}；新直播间的时间必须晚于它并按剧情合理顺延，不要早于已有直播间（本次生成时间：${stamp.date} ${stamp.time}）。`
    : `直播广场当前为空，生成第一批直播间；以当前剧情时间 ${stamp.date} ${stamp.time} 为基准。`;
  const userParts = [
    '任务：为「直播广场」生成 2–4 间新的直播间，内容要贴合当前剧情与人物关系。',
    `当前剧情时间：${stamp.date} ${stamp.time}。`,
    timeRule,
    names.length > 0
      ? `主播名只能从这些联系人昵称里选：${names.join('、')}。`
      : '没有联系人信息：主播名请使用中性的网络昵称（如「清风有点甜」「深夜食堂主理人」），不要编造现实人物。',
    existing.lines.length > 0
      ? `已有直播间（不要重复，可补充新的）：${existing.lines.join('、')}。`
      : '已有直播间：暂无。',
    '每间直播间字段：streamer（主播名）、title（直播间标题）、desc（一句话简介）、category（"game" | "music" | "chat" 之一）、viewers（观看人数整数）、likes（点赞整数）、followers（粉丝整数）、status（固定 "live"）。',
    '严格输出契约：只输出一个 JSON 对象，不要 Markdown 以外的解释，形状为 {"rooms":[{"streamer":"...","title":"...","desc":"...","category":"chat","viewers":1234,"likes":89,"followers":456,"status":"live"}]}，rooms 数组 2–4 项。',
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
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || countRoomsInPayload(payload as UnknownRecord) === 0) {
    return { ok: false, message: GENERATION_PARSE_FAILED_NOTICE };
  }
  const data = payload as UnknownRecord;
  const liveBefore = (state.modules as UnknownRecord | undefined)?.live;
  const roomsBefore = liveBefore && Array.isArray((liveBefore as UnknownRecord).rooms)
    ? (liveBefore as UnknownRecord).rooms as unknown[]
    : [];
  const beforeCount = roomsBefore.length;
  const consumed = ingestLive(state, data, generationContext('liveList', data, now));
  if (!consumed) {
    return { ok: false, message: 'AI 返回的数据不是直播间列表，已忽略。' };
  }
  scheduleSave();
  const liveAfter = (state.modules as UnknownRecord).live;
  const roomsAfter = liveAfter && Array.isArray((liveAfter as UnknownRecord).rooms)
    ? (liveAfter as UnknownRecord).rooms as unknown[]
    : [];
  const afterCount = roomsAfter.length;
  const added = Math.max(0, afterCount - beforeCount);
  const message = added > 0
    ? `已生成 ${added} 间新直播间，广场现有 ${afterCount} 间`
    : `AI 刷新完成，广场现有 ${afterCount} 间直播间`;
  return { ok: true, message };
}

export default generateLiveRooms;
