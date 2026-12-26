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

/** 已有帖子标题最近 5 条（每条带时间），供 AI 避免重复。 */
function recentPostTitles(): string[] {
  const card = phoneStore.state as unknown as { modules?: { forum?: { posts?: UnknownRecord } } } | null;
  const posts = card?.modules?.forum?.posts;
  if (!posts || typeof posts !== 'object') return [];
  return Object.values(posts)
    .map(raw => {
      const record = asRecord(raw);
      const title = typeof record.title === 'string' ? record.title.trim() : '';
      if (title === '') return '';
      const time = typeof record.time === 'string' && record.time.trim() !== ''
        ? record.time.trim()
        : hmFromMs(record.createdAt);
      return time !== '' ? `[${time}] ${title}` : title;
    })
    .filter(title => title.trim() !== '')
    .slice(0, 5);
}

/** 构造与旧版 fetchForumDataFromAi 一致的用户提示：任务 + 上下文 + 严格输出契约。 */
function buildUserPrompt(contacts: string[], existingTitles: string[]): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const nowText = `${hh}:${mm}`;
  const contactText = contacts.length > 0
    ? `可用作者（校园联系人网名，优先从这里选）：${contacts.join('、')}`
    : '可用作者：没有联系人，请用「匿名同学」等中性网名。';
  const existingText = existingTitles.length > 0
    ? `论坛里已有以下帖子，不要生成与它们相同/相近的标题：${existingTitles.join('；')}`
    : '论坛里目前还没有帖子，放心生成第一批内容。';
  return [
    `你是校园论坛的内容生成器。请根据当前剧情，为校园论坛生成 2 到 5 条新帖子，合理分布在 pinned（置顶公告）、nearby（附近）、discover（发现）、trending（热搜）四个分区。`,
    `当前时间 ${nowText}；剧情背景是现实校园（如高中/大学），帖子内容要与校园生活、学生日常相关。`,
    contactText,
    existingText,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"pinned":[帖子...],"nearby":[帖子...],"discover":[帖子...],"trending":[帖子...]}，四个数组都必须有（可为空数组）。',
    '- 每条帖子形如 {"title":"标题","author":"作者","category":"分类标签","content":"正文","views":数字,"likes":数字,"time":"HH:mm 两位数","comments":[{"name":"评论者","time":"HH:mm","c":"评论内容"}]}。',
    '- 每帖 0 到 3 条评论；views/likes 用合理整数；time 用两位数 24 小时制。',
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
  const result = await callExternalAi({
    view: 'forum',
    user: buildUserPrompt(contactNames(), recentPostTitles()),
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
    timestamp: Date.now(),
  };
  const accepted = ingestForum(state, payloadRecord, context);
  if (!accepted) return { ok: false, error: 'AI 返回的内容不是论坛格式，请重试。' };
  scheduleSave();
  return { ok: true, added: countPayloadPosts(payloadRecord) };
}
