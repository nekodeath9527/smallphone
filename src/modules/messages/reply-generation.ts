import { readReplyBackground } from '../../platform/reply-background';
/**
 * 小手机 1.1.0 · 聊天详情页「AI 回复」（旧版 V6.19 ChatDetail「刷新」按钮的
 * `fetchPrivateChatDataFromAi` / `fetchGroupChatDataFromAi` 的一致实现）。
 *
 * 与旧版一致的机制：
 * - 收集「我方发送的消息」（本地气泡，含待发送 / 已展开 / 已发送三种状态——
 *   用户可能还没在酒馆点发送，就已经想让 AI 接话）+ 会话最近几条已入库消息做上下文；
 * - prompt 措辞与旧版同款：`和{网名}的私聊\n（我方）发送：\n…` / `群聊"{群名}"中\n…`；
 * - 视图走 `privateChat` / `groupChat`（主/副 API 与格式指导都按旧键取）；
 * - 时间 hint：把当前时间与最近一条消息时间告诉 AI，要求回复时间顺延。
 *
 * 与旧版有意不同的（1.1.0 数据约定，见 _work/generation-plan-1.1.0.md）：
 * - 输出契约从 `<message>` YAML 改成纯 JSON `{"messages":[{"t","c","time","sender?"}],…}`；
 * - 响应经 `ingestAutoReplyMessages` 写进角色卡 `data.extensions.smallphone` 的手机消息总账；
 *   只有开启「聊天追加到最后楼层」时，才额外把同一批消息组成一个**已带 20 位编号**的
 *   `<phone_message>` 块直接追加到最后一楼正文末尾（V0.2 §6；不再用 `<chat_history>` / 尾包装），
 *   并在追加成功后给总账记录补上来源楼层；最后统一 `scheduleSave()` 一次。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { displaySettings } from '../../app/display-settings';
import {
  appendPhoneMessageBlockToLastMessage,
  buildPhoneMessageBlock,
  resolveAppendTargetFloor,
} from '../../app/chat-body-append';
import {
  callExternalAi,
  extractJsonPayload,
  isExternalAiConfigured,
  type ExternalAiFetch,
} from '../../platform/external-ai';
import type { ConversationKind } from '../../shared/types';
import {
  getConversationRecords, finishPhoneBatch, readChatId,
  getLocalOutgoingBubbles,
  ingestAutoReplyMessages,
  linkAppendedMessagesToFloor,
} from './service';
import { getSentUserMessagesForChat } from './outgoing-store';

/** 一次「AI 回复」的结果（成功 / 失败都如实返回，绝不抛未捕获异常）。 */
export interface ChatReplyResult {
  ok: boolean;
  /** 本次实际入库的新消息条数（成功时 ≥1）。 */
  added: number;
  /** 开启「聊天追加到最后楼层」时，是否已把回复作为尾部追加块写进最后一楼。 */
  appended?: boolean;
  /** 尾部追加失败原因（入库仍成功；可读提示，供调试/日志）。 */
  tailError?: string;
  /** 失败原因（可读，直接展示给用户）。 */
  error?: string;
  /** 全部消息都被跳过等非错误情形的说明。 */
  skipped?: string;
}

export interface ChatReplyOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 当前时间（毫秒时间戳）；缺省 Date.now()。 */
  now?: number;
}

type UnknownRecord = Record<string, unknown>;

const NOT_CONFIGURED_ERROR = '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
const PARSE_ERROR = 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';

/** 私聊 / 群聊各自的旧版视图 key（决定主/副 API 与格式指导）。 */
function viewOf(kind: ConversationKind): string {
  return kind === 'private' ? 'privateChat' : 'groupChat';
}

/** 解析出的「一条待入库回复」。 */
interface ParsedReply {
  time: string;
  /** 正文（可带 `[语音 8秒] 转写` / `[图片：描述]` 等标记，与手机正文写法一致）。 */
  text: string;
  /** 发言人；私聊固定为对方网名（本接口不填写），群聊由响应给出。 */
  sender: string;
}

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function asTrimmedText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** `9:5` / `09:5` / `09:05` → `09:05`；`HH:mm:ss` 截断成 HH:mm；非法返回空串。 */
function normalizeTime(value: unknown): string {
  const raw = asTrimmedText(value);
  const match = /^(\d{1,2})\s*[:：]\s*(\d{1,2})(?:\s*[:：]\s*(\d{2}))?$/.exec(raw);
  if (match === null) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return '';
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return '';
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** 从响应 JSON 里取 messages 数组（群聊兼容群消息包在 group_message.messages 里的旧写法）。 */
function messagesArrayOf(payload: unknown): unknown[] | null {
  const record = asRecord(payload);
  if (Array.isArray(record.messages)) return record.messages;
  const groupMessage = asRecord(record.group_message);
  if (Array.isArray(groupMessage.messages)) return groupMessage.messages;
  return null;
}

/** 契约要求的 t 类型：与手机正文的标记写法一一对应（正文 c 里直接带标记）。 */
const REPLY_TYPES = new Set([
  'text', 'voice', 'sticker', 'image', 'poke', 'transfer', 'file',
  'location', 'link', 'news', 'call-ended',
]);

function normalizeReplyItem(raw: unknown): ParsedReply | null {
  const record = asRecord(raw);
  const time = normalizeTime(record.time);
  if (time === '') return null;
  const type = asTrimmedText(record.t).toLowerCase();
  if (type !== '' && !REPLY_TYPES.has(type)) return null;
  let text = asTrimmedText(record.c);
  if (text === '') return null;
  // 单条消息只能占一行：换行压成空格（与消息总账的“一行消息”规则一致）。
  text = text.replace(/\s*[\r\n\u2028\u2029]+\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (text === '') return null;
  return { time, text, sender: asTrimmedText(record.sender) };
}

/** 群聊成员白名单校验通过的一条。 */
interface VettedReply {
  time: string;
  text: string;
  sender: string;
}

/**
 * 把响应解析成「待入库回复」列表。
 * - messages ≥1 且每条 c 非空（c 为空的条目跳过）；
 * - 群聊：发言人必须 ∈ {mainMembers 数组 + records 里出现过的发言人 + 用户名}；
 *   sender 缺省时用群主第一个 mainMember；全部发言人未知 → 返回 error。
 */
function vetReplies(
  payload: unknown,
  kind: ConversationKind,
  conversationName: string,
): { replies: VettedReply[]; error?: string } {
  const rawList = messagesArrayOf(payload);
  if (rawList === null) return { replies: [], error: PARSE_ERROR };
  const normalized: ParsedReply[] = [];
  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object') continue;
    const item = normalizeReplyItem(raw);
    if (item !== null) normalized.push(item);
  }
  if (normalized.length === 0) return { replies: [], error: PARSE_ERROR };

  if (kind !== 'group') return { replies: normalized };

  // mainMembers 是字符串数组 → 白名单校验；自由文本（旧卡「其他成员」式）不做白名单。
  const rawMainMembers = readGroupField(conversationName, 'mainMembers');
  const isArrayMembers = Array.isArray(rawMainMembers);
  const mainMembers = normalizeGroupMembers(rawMainMembers);
  const knownSenders = new Set<string>();
  if (isArrayMembers) {
    for (const name of mainMembers) knownSenders.add(name);
    for (const record of getConversationRecords('group', conversationName)) {
      if (typeof record.sender === 'string' && record.sender.trim() !== '') {
        knownSenders.add(record.sender.trim());
      }
    }
    for (const name of myNames()) knownSenders.add(name);
  }

  const replies: VettedReply[] = [];
  for (const item of normalized) {
    let sender = item.sender;
    if (sender === '') {
      if (isArrayMembers) {
        // 契约允许省略 sender：缺省时用群主第一个 mainMember。
        if (mainMembers.length === 0) {
          return { replies: [], error: 'AI 返回的群消息缺少发言人，无法确定该用谁的名字。' };
        }
        sender = mainMembers[0]!;
      } else {
        // 自由文本名单没有具体的名字可兜底：宁可报错也不猜。
        return { replies: [], error: 'AI 返回的群消息缺少发言人，无法确定该用谁的名字。' };
      }
    } else if (isArrayMembers && !knownSenders.has(sender)) {
      // 未知发言人（不在 mainMembers、也不在已入库消息里）：这一条跳过。
      continue;
    }
    replies.push({ time: item.time, text: item.text, sender });
  }
  if (replies.length === 0) {
    return { replies: [], error: 'AI 返回的发言人不在群成员里。' };
  }
  return { replies };
}

function readGroupField(conversationName: string, field: 'mainMembers' | 'otherMembers' | 'description'): unknown {
  const groups = readGroups();
  const group = groups.find(item => typeof item.name === 'string' && item.name === conversationName);
  return group ? group[field] : undefined;
}

function readGroups(): Array<Record<string, unknown>> {
  const profile = readProfile();
  const raw = profile.groups;
  return Array.isArray(raw)
    ? raw.filter((item): item is Record<string, unknown> => item !== null && typeof item === 'object')
    : [];
}

interface ProfileLike {
  user: { name?: unknown; nickname?: unknown };
  contacts?: unknown;
  groups?: unknown;
}

function readProfile(): ProfileLike {
  const state = phoneStore.state as unknown as { profile?: unknown } | null;
  const profile = state && typeof state === 'object' ? (state as { profile?: unknown }).profile : null;
  return profile && typeof profile === 'object' ? (profile as ProfileLike) : { user: {} };
}

/** 把 `string | string[]` 形式的成员字段规范成数组（自由文本整体算一项，不做白名单）。 */
function normalizeGroupMembers(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string')
      .map(item => item.trim())
      .filter(item => item !== '');
  }
  if (typeof value === 'string') {
    const text = value.trim();
    return text === '' ? [] : [text];
  }
  return [];
}

/** 我方各种名字（昵称 / 姓名 / 酒馆 name1 / 「我」），用于群聊发言人白名单。 */
function myNames(): string[] {
  const user = readProfile().user;
  const list = [user.nickname, user.name, readTavernName(), '我'];
  const names = list.filter((item): item is string => typeof item === 'string')
    .map(item => item.trim())
    .filter(item => item !== '');
  return [...new Set(names)];
}

function readTavernName(): string | null {
  try {
    const name = (globalThis as { SillyTavern?: { name1?: unknown } }).SillyTavern?.name1;
    return typeof name === 'string' ? name : null;
  } catch {
    return null;
  }
}

/** 私聊联系人的 onlineStyle（system 提示用）；找不到返回空串。 */
function readContactStyle(conversationName: string): string {
  const contacts = readProfile().contacts;
  if (!Array.isArray(contacts)) return '';
  for (const raw of contacts) {
    if (raw === null || typeof raw !== 'object') continue;
    const contact = raw as Record<string, unknown>;
    const names = [contact.nickname, contact.name]
      .filter((item): item is string => typeof item === 'string' && item.trim() !== '');
    if (!names.includes(conversationName)) continue;
    const style = contact.onlineStyle;
    if (typeof style === 'string' && style.trim() !== '') return style.trim();
  }
  return '';
}

/** 只把本轮待发消息标为新发言，旧消息归入历史。 */
function collectMyBubbles(kind: ConversationKind, conversationName: string): string[] {
  return getLocalOutgoingBubbles(kind, conversationName)
    .filter(b => b.status === 'pending')
    .sort((a, b) => a.createdAt - b.createdAt)
    .map(b => hhmm(new Date(b.createdAt)) + ' ' + b.text.trim());
}

function collectRecentContext(kind: ConversationKind, conversationName: string): string[] {
  const records = getConversationRecords(kind, conversationName);
  const ids = new Set(records.map(r => r.id));
  const sent = getSentUserMessagesForChat(phoneStore.character?.avatar ?? '')
    .filter(m => m.kind === kind && m.conversationName === conversationName && !ids.has(m.id))
    .map(m => ({ ...m, sender: '我方' }));
  return [...records, ...sent].sort((a,b) => a.dateTime.localeCompare(b.dateTime))
    .slice(-18).map(r => r.time + ' ' + r.sender + ': ' + r.text);
}

function hhmm(now: Date): string {
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/** system：角色设定 +「贴合人设与剧情，不要编造不在名单里的人名」。 */
function buildSystemPrompt(
  kind: ConversationKind,
  conversationName: string,
): string {
  const lines: string[] = [];
  if (kind === 'private') {
    const style = readContactStyle(conversationName);
    lines.push(`角色设定（${conversationName}）：${style !== '' ? style : '按剧情与人设自然扮演对方。'}`);
  } else {
    const group = readGroups().find(
      item => typeof item.name === 'string' && item.name === conversationName,
    );
    const description = typeof group?.description === 'string' ? group.description.trim() : '';
    lines.push(
      description !== ''
        ? `群聊设定（${conversationName}）：${description}`
        : `群聊设定（${conversationName}）：按剧情与人设自然扮演群成员。`,
    );
  }
  lines.push('贴合人设与剧情，不要编造不在名单里的人名；禁止代替用户行动、禁止输出用户（我方）发出的消息。');
  return lines.join('\n');
}

/**
 * user prompt：旧版同款开头 + 最近对话上下文 + 时间基准 + 新版 JSON 输出契约。
 * 措辞按 plan task-10 第 4 步：
 * - 私聊：`和{网名}的私聊\n` + `（我方）发送：\n{每行一条}` / `我方没有回复，让对方继续发送消息` + `\n请按照格式要求生成回复内容`
 * - 群聊：`群聊"{群名}"中\n（我方）发送：\n…\n请按照格式要求生成群聊消息`
 */
function buildUserPrompt(input: {
  kind: ConversationKind;
  conversationName: string;
  myLines: string[];
  context: string[];
  mainMembers: string[];
  otherMembers: string[];
  now: Date;
}): string {
  const { kind, conversationName, myLines, context, now } = input;
  const lines: string[] = [];
  if (kind === 'private') {
    lines.push(`和${conversationName}的私聊`);
    lines.push(myLines.length > 0
      ? `（我方）发送：\n${myLines.join('\n')}`
      : '我方没有回复，让对方继续发送消息');
    lines.push('请按照格式要求生成回复内容');
  } else {
    lines.push(`群聊"${conversationName}"中`);
    lines.push(myLines.length > 0
      ? `（我方）发送：\n${myLines.join('\n')}`
      : '我方没有发言，让群成员继续聊天');
    lines.push('请按照格式要求生成群聊消息');
  }

  if (context.length > 0) {
    lines.push(`最近对话（供参考语气）：\n${context.join('\n')}`);
  }

  if (kind === 'group') {
    const members = input.mainMembers.length > 0 ? input.mainMembers.join('、') : '（未登记）';
    lines.push(`群成员（发言人只能从这里选）：${members}`);
    if (input.otherMembers.length > 0) {
      lines.push(`其他成员：${input.otherMembers.join('、')}`);
    }
    lines.push('每条消息用 "sender" 写发言人网名，发言人必须是上面名单里的名字。');
  }

  const lastTime = latestRecordTime(kind, conversationName);
  lines.push(
    lastTime !== ''
      ? `现在时间 ${hhmm(now)}；最后一条消息时间是 ${lastTime}，回复时间必须晚于它并按剧情合理顺延。`
      : `现在时间 ${hhmm(now)}；回复时间按剧情合理顺延。`,
  );

  lines.push([
    '输出要求：只输出一个 JSON 对象，不要输出解释、Markdown 围栏以外的任何多余文本。',
    'JSON 结构：{"messages":[{"t":"text","c":"正文","time":"HH:mm"},…],"emotion":"可选","state":"可选"}。',
    'messages 为 1 到 3 条；禁止输出我方（用户）发出的消息；每条的 time 用两位 HH:mm，且必须比已有消息晚。',
    `t 允许：text / voice / sticker / image / poke / transfer / file / location / link / news / call-ended；写法与手机正文一致：voice 用 c="…[语音 8秒] 转写"（或直接把标记写进 c），sticker 用 c="[表情：名称]"，image 用 c="[图片：描述]"，其余类型把对应标记直接写进 c。`,
    kind === 'group'
      ? '群聊每条还要写 "sender":"发言人网名"（必须是名单里的成员）。'
      : '',
  ].filter(part => part !== '').join('\n'));
  return lines.join('\n');
}

/** 最近一条消息（总账 + 本机保存的用户预发送消息）的时间；没有返回空串。 */
function latestRecordTime(kind: ConversationKind, conversationName: string): string {
  const candidates: Array<{ time: string; dateTime: string; id: string }> = [];
  for (const record of getConversationRecords(kind, conversationName)) {
    candidates.push({ time: record.time, dateTime: record.dateTime ?? '', id: record.id });
  }
  for (const msg of getSentUserMessagesForChat(phoneStore.character?.avatar ?? '')
    .filter(item => item.kind === kind && item.conversationName === conversationName)) {
    candidates.push({ time: msg.time.slice(0, 5), dateTime: msg.dateTime, id: msg.id });
  }
  if (candidates.length === 0) return '';
  candidates.sort((left, right) => {
    if (left.dateTime !== right.dateTime) return left.dateTime < right.dateTime ? -1 : 1;
    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
  });
  return candidates[candidates.length - 1]!.time;
}

/**
 * 聊天详情页「AI 回复」入口：
 * 生成对方 / 群成员的下一条手机消息并直接入库（不写酒馆楼层）。
 * 失败返回 `{ ok:false, error }`；成功返回 `{ ok:true, added }`。
 */
export async function generateChatReply(
  kind: ConversationKind,
  conversationName: string,
  options: ChatReplyOptions = {},
): Promise<ChatReplyResult> {
  if (!phoneStore.state) return { ok: false, added: 0, error: '手机尚未加载完成。' };
  const view = viewOf(kind);
  if (!isExternalAiConfigured(view)) {
    return { ok: false, added: 0, error: NOT_CONFIGURED_ERROR };
  }
  const name = typeof conversationName === 'string' ? conversationName.trim() : '';
  if (name === '') return { ok: false, added: 0, error: '当前会话无效，请返回聊天列表重新进入。' };

  const nowMs = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const now = new Date(nowMs);

  const state = phoneStore.state;
  const chat = readChatId();
  const batch = new Set(getLocalOutgoingBubbles(kind, name).filter(b => b.status === 'pending').map(b => b.id));
  const myLines = collectMyBubbles(kind, name);
  const context = collectRecentContext(kind, name);

  const mainMembers = kind === 'group'
    ? normalizeGroupMembers(readGroupField(name, 'mainMembers'))
    : [];
  const otherMembers = kind === 'group'
    ? normalizeGroupMembers(readGroupField(name, 'otherMembers'))
    : [];

  const changed = () => state !== phoneStore.state || chat !== readChatId();
  const stale = { ok: false, added: 0, error: '聊天已切换或消息已撤回，请重新生成。' };
  const targets = new Set([name, ...mainMembers, ...otherMembers]);
  const contacts = readProfile().contacts;
  if (Array.isArray(contacts)) for (const c of contacts) {
    if (c && (targets.has(c.name) || targets.has(c.nickname))) {
      if (c.name) targets.add(c.name);
      if (c.nickname) targets.add(c.nickname);
    }
  }
  const background = await readReplyBackground([name, ...context, ...myLines],
    kind === 'private' ? '私聊' : '群聊', [...targets]);
  if (changed()) return stale;
  const result = await callExternalAi({
    view,
    user: buildUserPrompt({
      kind,
      conversationName: name,
      myLines,
      context,
      mainMembers,
      otherMembers,
      now,
    }),
    system: [background, buildSystemPrompt(kind, name)].filter(Boolean).join('\n\n'),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, added: 0, error: result.error ?? '外部 AI 请求失败。' };

  if (changed() || [...batch].some(id => !getLocalOutgoingBubbles(kind, name).some(b => b.id === id && b.status === 'pending'))) return stale;
  const payload = extractJsonPayload(result.text);
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, added: 0, error: PARSE_ERROR };
  }

  const vetted = vetReplies(payload, kind, name);
  if (vetted.error !== undefined) return { ok: false, added: 0, error: vetted.error };
  if (vetted.replies.length === 0) {
    return { ok: false, added: 0, skipped: 'AI 没有返回可用的新消息。', error: 'AI 没有返回可用的新消息。' };
  }

  // 组块文本入库：私聊 `私聊：{网名}\n{HH:mm} {c}`；群聊行带发言人。
  const blockLines: string[] = [kind === 'private' ? `私聊：${name}` : `群聊：${name}`];
  for (const reply of vetted.replies) {
    blockLines.push(kind === 'private'
      ? `${reply.time} ${reply.text}`
      : `${reply.time} ${reply.sender} ${reply.text}`);
  }
  // V0.2 §6：开启「聊天追加到最后楼层」时，回复直接以带编号的 `<phone_message>` 块追加到最后一楼；
  // 编号里的楼层 = 追加到的楼层，因此入库前先解析目标楼层。
  const tailWanted = displaySettings.chatAppendToLastMessage === true;
  const tailFloor = tailWanted ? resolveAppendTargetFloor() : null;
  const ingest = ingestAutoReplyMessages(blockLines.join('\n'), {
    date: nowMs,
    pendingIds: batch,
    ...(tailFloor !== null ? { floor: tailFloor, tailAppended: true } : {}),
  });
  if (ingest.added === 0) {
    return { ok: false, added: 0, error: 'AI 返回的消息没有变化（可能与已有消息重复），未入库。' };
  }

  if (batch.size) finishPhoneBatch(batch);
  // 尾部追加：把同一批已入库消息拼成一个已带 20 位编号的 `<phone_message>` 块，直接追加到最后一楼
  // 正文末尾（不再包 `<abphone_tail_7f3c91>`，也不再用 `<chat_history>`）。不开启则完全不动酒馆聊天。
  let appended = false;
  let tailError: string | undefined;
  if (tailWanted) {
    if (tailFloor === null) {
      tailError = '没有可追加的聊天楼层。';
    } else {
      try {
        const block = buildPhoneMessageBlock({
          kind: kind === 'group' ? 'group' : 'private',
          chatCode: ingest.messages[0]?.chatCode ?? '',
          messages: ingest.messages.map(message => ({
            id: message.id,
            seq: message.seq,
            text: message.text,
            time: message.time,
          })),
        });
        const appendResult = await appendPhoneMessageBlockToLastMessage({ block, expectedFloor: tailFloor, nowMs });
        if (appendResult.ok) {
          // 追加成功才挂来源楼层：删除时先删正文编号行、再删总账；楼层重生成按来源对账。
          linkAppendedMessagesToFloor(ingest.messages.map(message => message.id), appendResult.floor ?? tailFloor);
          appended = true;
        } else {
          tailError = appendResult.error ?? '追加到酒馆正文失败。';
        }
      } catch (error) {
        tailError = error instanceof Error ? error.message : String(error);
      }
    }
  }
  // ingestAutoReplyMessages 不 scheduleSave（见 service.ts）：这里统一保存一次（含追加后的来源字段）。
  scheduleSave();
  if (tailWanted) {
    if (appended) return { ok: true, added: ingest.added, appended: true };
    return { ok: true, added: ingest.added, appended: false, ...(tailError !== undefined ? { tailError } : {}) };
  }
  return { ok: true, added: ingest.added };
}
