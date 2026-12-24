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

/** 构造与旧版 fetchDynamicDataFromAi 一致的用户提示：任务 + 上下文 + 严格输出契约。 */
function buildUserPrompt(contacts: string[]): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const nowText = `${hh}:${mm}`;
  const contactText = contacts.length > 0
    ? `可用作者（校园联系人网名，优先从这里选）：${contacts.join('、')}`
    : '可用作者：没有联系人，请用「匿名同学」等中性网名。';
  return [
    `你是校园动态（朋友圈）的内容生成器。请根据当前剧情，为手机动态流生成 2 到 4 条新动态，风格贴近校园学生的日常分享。`,
    `当前时间 ${nowText}；剧情背景是现实校园（如高中/大学），内容要与校园生活、学生日常相关。`,
    contactText,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"posts":[动态...]}，posts 数组 2 到 4 条（可为空数组，但不建议）。',
    '- 每条动态形如 {"name":"作者","content":"正文","likes":数字,"time":"HH:mm 两位数","comments":[{"name":"评论者","time":"HH:mm","c":"评论内容"}]}，0 到 3 条评论；也可带可选 "image":"图片描述"。',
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
  const result = await callExternalAi({
    view: 'dynamic',
    user: buildUserPrompt(contactNames()),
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
    timestamp: Date.now(),
  };
  const accepted = ingestDynamic(state, payload as UnknownRecord, context);
  if (!accepted) return { ok: false, error: 'AI 返回的内容不是动态格式，请重试。' };
  scheduleSave();
  const posts = (payload as UnknownRecord).posts;
  return { ok: true, added: Array.isArray(posts) ? posts.length : 0 };
}
