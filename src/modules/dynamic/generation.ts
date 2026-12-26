/**
 * 动态「AI 刷新」生成（旧版 V6.19 fetchDynamicDataFromAi 的对应能力）。
 *
 * 与旧版一致：动态的「生成 / 刷新」走「设置 → API 配置」自填的外部 AI，
 * 视图按 viewApiMap 选主/副 API，格式指导取「设置 → 预设配置 → 自动填充」
 * 保存的 `phone_other_settings.formatGuide[dynamic]`。
 *
 * 生成内容与 AI 内容块走同一条 ingest 路（ingestDynamic + stableContentHash），
 * 保证幂等去重 / 楼层重生成对账行为完全一致；手动生成不带楼层（floor: null），
 * 因此不会被楼层重生成清掉（与旧版「手动生成内容持久保留」一致）。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestDynamic } from './ingest';

export interface DynamicGenerationResult {
  ok: boolean;
  /** 本次实际新增/更新的动态条数（成功时返回；用于调试与提示）。 */
  added?: number;
  error?: string;
}

export interface DynamicGenerationOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

/** 当前联系人昵称列表（优先 nickname），供 AI 选作者；只读，不改 state。 */
function contactNames(): string[] {
  const card = phoneStore.state as unknown as { profile?: { contacts?: unknown } } | null;
  const contacts = Array.isArray(card?.profile?.contacts) ? (card!.profile!.contacts as unknown[]) : [];
  const names: string[] = [];
  for (const raw of contacts) {
    const record = asRecord(raw);
    const name = typeof record.nickname === 'string' && record.nickname.trim() !== ''
      ? record.nickname.trim()
      : typeof record.name === 'string' ? record.name.trim() : '';
    if (name) names.push(name);
  }
  return names;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 毫秒时间戳 → HH:mm（无效返回空串）。 */
function hmFromMs(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** 毫秒时间戳 → 本地日期 YYYY-MM-DD（无效返回空串）。 */
function dateKeyFromMs(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** 动态日期 → YYYY-MM-DD；支持 YYYY-MM-DD / YYYY年M月D日 / YYYY/MM/DD，非法返回空串。 */
function parseDateKey(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(value.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** HH:mm / H：m 文本 → 两位 HH:mm；非法返回空串。 */
function normalizeHm(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = /(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(value.trim());
  if (!match) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return '';
  return `${pad2(hour)}:${pad2(minute)}`;
}

interface PostTimeInfo {
  at: number;
  dateKey: string;
  time: string;
  label: string;
}

function postTimeInfo(record: UnknownRecord): PostTimeInfo | null {
  const createdAt = typeof record.createdAt === 'number' && Number.isFinite(record.createdAt) && record.createdAt > 0
    ? record.createdAt
    : 0;
  const dateKey = parseDateKey(record.date) || dateKeyFromMs(createdAt);
  const time = normalizeHm(record.time) || hmFromMs(createdAt);
  if (dateKey === '' && time === '') return null;
  let at = 0;
  if (dateKey !== '' && time !== '') at = new Date(`${dateKey}T${time}:00`).getTime();
  else if (dateKey !== '') at = new Date(`${dateKey}T00:00:00`).getTime();
  else if (time !== '') at = new Date(`2000-01-01T${time}:00`).getTime();
  if (!Number.isFinite(at)) at = createdAt;
  const label = dateKey !== '' && time !== '' ? `${dateKey} ${time}` : (dateKey || time);
  return { at, dateKey, time, label };
}

/** 已有动态：最近 5 条（按时间从新到旧）与最新一条时间，供提示词带上上一版数据。 */
function readExistingPosts(): { recent: string[]; latest: PostTimeInfo | null } {
  const card = phoneStore.state as unknown as { modules?: { dynamic?: { posts?: UnknownRecord } } } | null;
  const posts = card?.modules?.dynamic?.posts;
  if (!posts || typeof posts !== 'object') return { recent: [], latest: null };
  const rows: Array<{ at: number; text: string }> = [];
  let latest: PostTimeInfo | null = null;
  for (const raw of Object.values(posts)) {
    const record = asRecord(raw);
    const info = postTimeInfo(record);
    if (info && (latest === null || info.at > latest.at)) latest = info;
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const content = typeof record.content === 'string' ? record.content.trim() : '';
    if (name === '' && content === '') continue;
    const excerpt = content.length > 24 ? `${content.slice(0, 24)}…` : content;
    const timePart = info?.time ? `[${info.time}] ` : '';
    rows.push({ at: info?.at ?? 0, text: `${timePart}${name || '匿名'}：${excerpt}` });
  }
  rows.sort((left, right) => right.at - left.at);
  return { recent: rows.slice(0, 5).map(row => row.text), latest };
}

/** 构造用户提示：任务 + 上下文 + 时间规则（上一版时间 / 晚于它）+ 严格输出契约。 */
function buildUserPrompt(contacts: string[], existing: { recent: string[]; latest: PostTimeInfo | null }, now: number): string {
  const today = dateKeyFromMs(now);
  const nowText = hmFromMs(now);
  // 新动态时间基准：同一天取「已有最新」与「当前时间」中更晚者；已有数据早于今天则已自然晚于它。
  let baselineTime = nowText;
  const latest = existing.latest;
  if (latest && latest.time !== '') {
    if (latest.dateKey === '' || latest.dateKey === today) {
      baselineTime = latest.time > nowText ? latest.time : nowText;
    } else if (latest.dateKey > today) {
      baselineTime = latest.time;
    }
  }
  const timeRule = latest
    ? `已有最新动态时间是 ${latest.label}，当前时间 ${today} ${nowText}；新动态的 time 必须晚于 ${baselineTime}，按剧情合理顺延（跨天时写顺延后当天的 HH:mm）。`
    : `当前时间 ${today} ${nowText}；动态流里目前还没有动态，新动态的 time 必须晚于 ${nowText}，按剧情合理顺延。`;
  const existingText = existing.recent.length > 0
    ? `最近已有动态（按时间从新到旧，不要重复）：${existing.recent.join('；')}`
    : '动态流当前为空，生成第一批动态。';
  const contactText = contacts.length > 0
    ? `可用作者（校园联系人网名，优先从这里选）：${contacts.join('、')}`
    : '可用作者：没有联系人，请用「匿名同学」等中性网名。';
  return [
    `你是校园动态（朋友圈）的内容生成器。请根据当前剧情，为手机动态流生成 2 到 4 条新动态，风格贴近校园学生的日常分享。`,
    `${timeRule}剧情背景是现实校园（如高中/大学），内容要与校园生活、学生日常相关。`,
    contactText,
    existingText,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"posts":[动态...]}，posts 数组 2 到 4 条（可为空数组，但不建议）。',
    '- 每条动态形如 {"name":"作者","content":"正文","likes":数字,"time":"HH:mm 两位数","comments":[{"name":"评论者","time":"HH:mm","c":"评论内容"}]}，0 到 3 条评论；也可带可选 "image":"图片描述"。',
    '- time 用两位 24 小时制；新动态的 time 必须晚于上面给出的时间基准，评论的 time 必须晚于所属动态的 time。',
    `- 作者只能用上面给出的联系人网名，或「匿名同学」这类中性网名；禁止编造现实测试人名。`,
  ].join('\n');
}

/**
 * 动态「AI 刷新」：调外部 AI 生成 2–4 条新动态，经 ingestDynamic 入库并 scheduleSave。
 * 失败（未配置 / 网络 / 解析）不写 state，错误文案直接可展示。
 */
export async function generateDynamicPosts(options: DynamicGenerationOptions = {}): Promise<DynamicGenerationResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };
  if (!isExternalAiConfigured('dynamic')) {
    return { ok: false, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' };
  }
  const now = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const result = await callExternalAi({
    view: 'dynamic',
    user: buildUserPrompt(contactNames(), readExistingPosts(), now),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。' };
  }
  // 与 AI 内容块同一条入库路：同 blockHash 幂等去重，重生成对账不变。
  const context: PhoneAppIngestContext = {
    type: 'dynamic',
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: now,
  };
  const accepted = ingestDynamic(state, payload as UnknownRecord, context);
  if (!accepted) return { ok: false, error: 'AI 返回的内容不是动态格式，请重试。' };
  scheduleSave();
  const posts = (payload as UnknownRecord).posts;
  return { ok: true, added: Array.isArray(posts) ? posts.length : 0 };
}
