/**
 * 邮箱 · 外部 AI 生成（1.0.0 · 对应旧 V6.19 邮箱「AI 取信 / 刷新」能力）。
 *
 * 与旧版一致：收件由「设置 → API 配置」的外部 AI 生成（view `email`，格式指导取
 * 「预设配置 → 自动填充」的 `formatGuide.email`），发件人用联系人昵称或中性地址；
 * 解析成功走同模块 `ingestEmailContent`（type `email`）入库：新邮件未读、排最前，
 * floor=null 的手动生成内容持久保留，不被楼层重生成清掉；`scheduleSave()` 落盘。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import type { CardState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestEmailContent } from './ingest';

/** 旧版视图 key：FORMAT_GUIDE_KEYS 之一。 */
export const EMAIL_GENERATION_VIEW = 'email';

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

/** 发件人候选：联系人昵称优先（与地图 / 直播同一套读取规则）。 */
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

/** 联系人的 email / onlineStyle 备注：帮助 AI 写出贴合人物的发件人与正文。 */
function readContactProfileHints(state: CardState): string[] {
  const out: string[] = [];
  const profile = (state as unknown as { profile?: { contacts?: unknown } }).profile;
  const contacts = profile?.contacts;
  if (!Array.isArray(contacts)) return out;
  for (const item of contacts.slice(0, 12)) {
    if (!item || typeof item !== 'object') continue;
    const record = item as UnknownRecord;
    const nickname = typeof record.nickname === 'string' ? record.nickname.trim() : '';
    const name = typeof record.name === 'string' ? record.name.trim() : '';
    const email = typeof record.email === 'string' ? record.email.trim() : '';
    const style = typeof record.onlineStyle === 'string' ? record.onlineStyle.trim() : '';
    const label = nickname || name;
    if (!label) continue;
    const parts = [label];
    if (email) parts.push(`邮箱 ${email}`);
    if (style) parts.push(`风格：${style.slice(0, 40)}`);
    out.push(parts.join('，'));
  }
  return out;
}

function summarizeRecentSubjects(state: CardState): string[] {
  const email = (state.modules as UnknownRecord | undefined)?.email;
  const emails = email && typeof email === 'object' && Array.isArray((email as UnknownRecord).emails)
    ? (email as UnknownRecord).emails as Array<UnknownRecord>
    : [];
  const out: string[] = [];
  for (const item of emails.slice(0, 5)) {
    const subject = typeof item.subject === 'string' ? item.subject : '';
    if (subject) {
      // 每条带时间（邮件有 time 用 time，否则用 timestamp 的 HH:mm）。
      let time = typeof item.time === 'string' ? item.time.trim() : '';
      if (time === '' && typeof item.timestamp === 'number' && item.timestamp > 0) {
        const d = new Date(item.timestamp);
        time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      }
      out.push(time !== '' ? `[${time}] ${subject}` : subject);
    }
  }
  return out;
}

function generationContext(payload: UnknownRecord, now: number): PhoneAppIngestContext {
  return {
    type: 'email',
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: now,
  };
}

function countEmailsInPayload(payload: UnknownRecord): number {
  const emails = payload.emails;
  return Array.isArray(emails) ? emails.filter(item => item && typeof item === 'object').length : 0;
}

/**
 * 「AI 取信」：生成 1–3 封新收件并入 email 模块（type email）。
 * 失败（未配置 / 网络错误 / 坏 JSON / 空数据）时不写 state。
 */
export async function generateEmails(options: GenerationRunOptions = {}): Promise<GenerationRunResult> {
  const view = EMAIL_GENERATION_VIEW;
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
  const hints = readContactProfileHints(state);
  const recent = summarizeRecentSubjects(state);
  const userParts = [
    '任务：为手机邮箱生成 1–3 封新收到的邮件，内容要贴合当前剧情进展与人物关系。',
    `当前剧情时间：${stamp.date} ${stamp.time}。`,
    names.length > 0
      ? `发件人只能是这些联系人：${names.join('、')}；邮箱地址若没有就起一个贴合人物的虚构地址。`
      : '没有联系人信息：发件人请使用中性的昵称或地址名（如「校园广播站」「newsletter@school.local」），不要编造现实人物。',
    hints.length > 0 ? `联系人备注（发件人 / 风格参考）：${hints.join('；')}。` : '',
    recent.length > 0 ? `已有邮件主题（不要重复，可延续话题）：${recent.join('、')}。` : '收件箱当前为空，生成第一批新收件。',
    '每封邮件字段：sender（发件人昵称）、email（发件人地址）、subject（主题）、preview（一行预览）、content（正文，2–5 句）、date（如「2026年12月25日」）、time（HH:mm）。',
    '严格输出契约：只输出一个 JSON 对象，不要 Markdown 以外的解释，形状为 {"emails":[{"sender":"...","email":"...","subject":"...","preview":"...","content":"...","date":"...","time":"..."}]}，emails 数组 1–3 项。',
  ];
  const result = await callExternalAi({
    view,
    user: userParts.filter(Boolean).join('\n'),
    system: SYSTEM_HINT,
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) {
    return { ok: false, message: result.error ?? '外部 AI 请求失败。' };
  }
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || countEmailsInPayload(payload as UnknownRecord) === 0) {
    return { ok: false, message: GENERATION_PARSE_FAILED_NOTICE };
  }
  const data = payload as UnknownRecord;
  const emailBefore = (state.modules as UnknownRecord | undefined)?.email;
  const beforeCount = emailBefore && Array.isArray((emailBefore as UnknownRecord).emails)
    ? (emailBefore as UnknownRecord).emails as unknown[]
    : [];
  const beforeTotal = beforeCount.length;
  const beforeUnread = beforeCount.filter(item => (item as UnknownRecord).read === false).length;
  const consumed = ingestEmailContent(state, data, generationContext(data, now));
  if (!consumed) {
    return { ok: false, message: 'AI 返回的数据不是邮件列表，已忽略。' };
  }
  scheduleSave();
  const emailAfter = (state.modules as UnknownRecord).email;
  const afterList = emailAfter && Array.isArray((emailAfter as UnknownRecord).emails)
    ? (emailAfter as UnknownRecord).emails as Array<UnknownRecord>
    : [];
  const added = Math.max(0, afterList.length - beforeTotal);
  const unread = afterList.filter(item => item.read === false).length;
  const message = added > 0
    ? `收到 ${added} 封新邮件${unread > beforeUnread ? `，未读 ${unread} 封` : ''}`
    : '没有新的邮件（可能内容与已有邮件重复）';
  return { ok: true, message };
}

export default generateEmails;
