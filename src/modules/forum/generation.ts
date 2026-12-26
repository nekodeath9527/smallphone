/**
 * 论坛「AI 刷新」生成（旧版 V6.19 fetchForumDataFromAi 的对应能力）。
 *
 * 与旧版一致：论坛的「生成 / 刷新」走「设置 → API 配置」自填的外部 AI，
 * 视图按 viewApiMap 选主/副 API，格式指导取「设置 → 预设配置 → 自动填充」
 * 保存的 `phone_other_settings.formatGuide[forum]`。
 *
 * 生成内容与 AI 内容块走同一条 ingest 路（ingestForum + stableContentHash），
 * 保证幂等去重 / 楼层重生成对账行为完全一致；手动生成不带楼层（floor: null），
 * 因此不会被楼层重生成清掉（与旧版「手动生成内容持久保留」一致）。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestForum } from './ingest';

export interface ForumGenerationResult {
  ok: boolean;
  /** 本次实际新增/更新的帖子条数（成功时返回；用于调试与提示）。 */
  added?: number;
  error?: string;
}

export interface ForumGenerationOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function listItems(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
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

/** 毫秒时间戳 → HH:mm（无效返回空串）。 */
function hmFromMs(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 毫秒时间戳 → 本地日期 YYYY-MM-DD（无效返回空串）。 */
function dateKeyFromMs(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** 帖子日期 → YYYY-MM-DD；支持 YYYY-MM-DD / YYYY年M月D日 / YYYY/MM/DD，非法返回空串。 */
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
  /** 排序用毫秒时间（date + time，缺失则回退 createdAt）。 */
  at: number;
  dateKey: string;
  time: string;
  /** 提示词展示用：有日期写「YYYY-MM-DD HH:mm」，否则 HH:mm。 */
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

/** 已有帖子标题最近 5 条（每条带时间），供 AI 避免重复。 */
function recentPostTitles(): string[] {
  const card = phoneStore.state as unknown as { modules?: { forum?: { posts?: UnknownRecord } } } | null;
  const posts = card?.modules?.forum?.posts;
  if (!posts || typeof posts !== 'object') return [];
  return Object.values(posts)
    .map(raw => {
      const record = asRecord(raw);
      const title = typeof record.title === 'string' ? record.title.trim() : '';
      if (title === '') return null;
      const info = postTimeInfo(record);
      const time = info?.time ?? '';
      return { at: info?.at ?? 0, text: time !== '' ? `[${time}] ${title}` : title };
    })
    .filter((item): item is { at: number; text: string } => item !== null)
    .sort((left, right) => right.at - left.at)
    .slice(0, 5)
    .map(item => item.text);
}

/** 已有帖子中最新一条的时间（上一版数据时间）；没有帖子返回 null。 */
function latestPostTime(): PostTimeInfo | null {
  const card = phoneStore.state as unknown as { modules?: { forum?: { posts?: UnknownRecord } } } | null;
  const posts = card?.modules?.forum?.posts;
  if (!posts || typeof posts !== 'object') return null;
  let latest: PostTimeInfo | null = null;
  for (const raw of Object.values(posts)) {
    const info = postTimeInfo(asRecord(raw));
    if (info && (latest === null || info.at > latest.at)) latest = info;
  }
  return latest;
}

/** 构造用户提示：任务 + 上下文 + 时间规则（上一版时间 / 晚于它）+ 严格输出契约。 */
function buildUserPrompt(contacts: string[], existingTitles: string[], latest: PostTimeInfo | null, now: number): string {
  const today = dateKeyFromMs(now);
  const nowText = hmFromMs(now);
  // 新帖时间基准：同一天取「已有最新」与「当前时间」中更晚者；已有数据早于今天则已自然晚于它。
  let baselineTime = nowText;
  if (latest && latest.time !== '') {
    if (latest.dateKey === '' || latest.dateKey === today) {
      baselineTime = latest.time > nowText ? latest.time : nowText;
    } else if (latest.dateKey > today) {
      baselineTime = latest.time;
    }
  }
  const timeRule = latest
    ? `已有最新帖子时间是 ${latest.label}，当前时间 ${today} ${nowText}；新帖的 time 必须晚于 ${baselineTime}，按剧情合理顺延（跨天时写顺延后当天的 HH:mm）。`
    : `当前时间 ${today} ${nowText}；论坛里目前还没有帖子，新帖的 time 必须晚于 ${nowText}，按剧情合理顺延。`;
  const contactText = contacts.length > 0
    ? `可用作者（校园联系人网名，优先从这里选）：${contacts.join('、')}`
    : '可用作者：没有联系人，请用「匿名同学」等中性网名。';
  const existingText = existingTitles.length > 0
    ? `论坛里已有以下帖子（最近 ${existingTitles.length} 条，按时间从新到旧），不要生成与它们相同/相近的标题：${existingTitles.join('；')}`
    : '论坛里目前还没有帖子，放心生成第一批内容。';
  return [
    `你是校园论坛的内容生成器。请根据当前剧情，为校园论坛生成 2 到 5 条新帖子，合理分布在 pinned（置顶公告）、nearby（附近）、discover（发现）、trending（热搜）四个分区。`,
    `${timeRule}剧情背景是现实校园（如高中/大学），帖子内容要与校园生活、学生日常相关。`,
    contactText,
    existingText,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"pinned":[帖子...],"nearby":[帖子...],"discover":[帖子...],"trending":[帖子...]}，四个数组都必须有（可为空数组）。',
    '- 每条帖子形如 {"title":"标题","author":"作者","category":"分类标签","content":"正文","views":数字,"likes":数字,"time":"HH:mm 两位数","comments":[{"name":"评论者","time":"HH:mm","c":"评论内容"}]}。',
    '- 每帖 0 到 3 条评论；views/likes 用合理整数；帖子和评论的 time 都用两位数 24 小时制，评论的 time 必须晚于所属帖子的 time。',
    `- 作者只能用上面给出的联系人网名，或「匿名同学」这类中性网名；禁止编造现实测试人名。`,
  ].join('\n');
}

function countPayloadPosts(payload: UnknownRecord): number {
  let count = 0;
  for (const key of ['pinned', 'nearby', 'discover', 'trending']) {
    count += listItems(payload[key]).length;
  }
  return count;
}

/**
 * 论坛「AI 刷新」：调外部 AI 生成 2–5 条新帖，经 ingestForum 入库并 scheduleSave。
 * 失败（未配置 / 网络 / 解析）不写 state，错误文案直接可展示。
 */
export async function generateForumPosts(options: ForumGenerationOptions = {}): Promise<ForumGenerationResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };
  if (!isExternalAiConfigured('forum')) {
    return { ok: false, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' };
  }
  const now = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const result = await callExternalAi({
    view: 'forum',
    user: buildUserPrompt(contactNames(), recentPostTitles(), latestPostTime(), now),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。' };
  }
  const payloadRecord = payload as UnknownRecord;
  // 与 AI 内容块同一条入库路：同 blockHash 幂等去重，重生成对账不变。
  const context: PhoneAppIngestContext = {
    type: 'forum',
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: now,
  };
  const accepted = ingestForum(state, payloadRecord, context);
  if (!accepted) return { ok: false, error: 'AI 返回的内容不是论坛格式，请重试。' };
  scheduleSave();
  return { ok: true, added: countPayloadPosts(payloadRecord) };
}
