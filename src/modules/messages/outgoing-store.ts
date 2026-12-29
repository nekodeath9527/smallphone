/**
 * 小手机 2 · 用户预发送消息的本机保存（V0.2 §2.6 补充，2026-12-26）
 *
 * 手机里发出的消息（预发送）在酒馆真正发出（MESSAGE_SENT）后，小手机自己保存一份副本：
 * - 格式与正文输出的 `<phone_message>` 块完全一致：头行（私聊:聊天编号 主视角:00 时间:HH:mm）
 *   + 一行 `20位编号 00:正文`（块文本存在 `block` 字段，可直接当正文块复用）；
 * - **不写入消息总账 `records` / 角色卡数据**（用户消息不属于 AI 数据；用户楼层也永不入库）；
 * - 保存在本机 localStorage（按角色 avatar 归属），刷新/重开浏览器后手机里仍能看到自己发过的消息；
 * - 世界书回流的「可引用编号」「最后消息时间」会把它们带上（每条都带时间），AI 才知道最新消息时间；
 *   带上它们的前提是「属于当前聊天」：消息保存时记录了发送时的酒馆 chatId，AI 视野相关
 *   （世界书回流 / 自动回复 / 内部 AI 回复）一律走 `getSentUserMessagesForChat` 只取当前聊天的
 *   本机消息，避免开新聊天后旧聊天的消息混进世界书条目或提示词；
 * - 不需要读取酒馆 user 楼层：手机自己保存的副本就是用户消息的唯一来源。
 */
import { reactive } from 'vue';
import { getActiveChatId } from '../../platform/tavern';
import type { ConversationKind } from '../../shared/types';

/** localStorage 键（本机、非角色卡数据）。 */
export const SENT_USER_STORAGE_KEY = 'smallphone_sent_user_messages_v1';
/** 最多保留多少条（超出丢最旧）。 */
export const MAX_SENT_USER_MESSAGES = 1000;

/** 一条「我发出的」预发送消息的本机副本。 */
export interface SentUserMessage {
  /** 20 位消息编号（全大写）。 */
  id: string;
  /** 4 位 hex 聊天编号。 */
  chatCode: string;
  kind: ConversationKind;
  /** 私聊=对方网名；群聊=群名。 */
  conversationName: string;
  /** 正文（含 [标记] / @引用）。 */
  text: string;
  /** 展示时间：秒 0 → HH:mm，否则 HH:mm:ss（从 20 位编号解出）。 */
  time: string;
  /** 'YYYY-MM-DD HH:mm:ss'（从 20 位编号解出）。 */
  dateTime: string;
  /** 用户楼层号（1 开始）。 */
  floor: number;
  /** 发送时的毫秒时间戳。 */
  createdAt: number;
  /** 所属角色卡 avatar 文件名（按角色隔离）。 */
  avatar: string;
  /** 发送时的酒馆 chatId。 */
  chatId: string;
  /** 与正文输出同格式的 `<phone_message>` 块文本。 */
  block: string;
}

/** 本机保存的用户预发送消息（reactive；不进入 phoneStore.state）。 */
export const sentUserMessages = reactive<SentUserMessage[]>([]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 构造用户消息的 `<phone_message>` 块（V1.11：头行写会话名、行 `00:正文`，全文无编号；
 * 编号只存在手机本机副本里，供对账 / 删除 / AI 视野时间线使用）。
 */
export function buildSentUserMessageBlock(input: {
  id: string;
  chatCode: string;
  kind: ConversationKind;
  conversationName?: string;
  text: string;
  time: string;
}): string {
  const head = input.kind === 'group' ? '群聊' : '私聊';
  const hhmm = input.time.slice(0, 5);
  return [
    '<phone_message>',
    `${head}:${input.conversationName ?? input.chatCode} 时间:${hhmm}`,
    `00:${input.text}`,
    '</phone_message>',
  ].join('\n');
}

function isSentUserMessageShape(value: unknown): value is SentUserMessage {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' && /^(?:[0-9A-F]{24}|[0-9A-F]{20})$/.test(value.id) &&
    typeof value.chatCode === 'string' &&
    (value.kind === 'private' || value.kind === 'group') &&
    typeof value.conversationName === 'string' && value.conversationName !== '' &&
    typeof value.text === 'string' &&
    typeof value.time === 'string' &&
    typeof value.dateTime === 'string' &&
    typeof value.floor === 'number' && Number.isFinite(value.floor) &&
    typeof value.createdAt === 'number' && Number.isFinite(value.createdAt)
  );
}

function normalizeStored(value: unknown): SentUserMessage | null {
  if (!isSentUserMessageShape(value)) return null;
  return {
    id: value.id,
    chatCode: value.chatCode,
    kind: value.kind,
    conversationName: value.conversationName,
    text: value.text,
    time: value.time,
    dateTime: value.dateTime,
    floor: value.floor,
    createdAt: value.createdAt,
    avatar: typeof value.avatar === 'string' ? value.avatar : '',
    chatId: typeof value.chatId === 'string' ? value.chatId : '',
    block: typeof value.block === 'string' && value.block !== ''
      ? value.block
      : buildSentUserMessageBlock({
          id: value.id,
          chatCode: value.chatCode,
          kind: value.kind,
          conversationName: value.conversationName,
          text: value.text,
          time: value.time,
        }),
  };
}

/** 从 localStorage 读入（模块初始化 / 切换角色后调用）；损坏条目忽略。 */
export function loadSentUserMessages(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(SENT_USER_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    const next: SentUserMessage[] = [];
    const seen = new Set<string>();
    for (const item of list) {
      const msg = normalizeStored(item);
      if (msg === null || seen.has(msg.id)) continue;
      seen.add(msg.id);
      next.push(msg);
    }
    sentUserMessages.splice(0, sentUserMessages.length, ...next.slice(-MAX_SENT_USER_MESSAGES));
  } catch {
    // 存储不可用 / 内容损坏：忽略，不影响正常使用。
  }
}

function persistSentUserMessages(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (sentUserMessages.length === 0) {
      localStorage.removeItem(SENT_USER_STORAGE_KEY);
      return;
    }
    localStorage.setItem(SENT_USER_STORAGE_KEY, JSON.stringify(sentUserMessages.slice(-MAX_SENT_USER_MESSAGES)));
  } catch {
    // 无存储权限 / 配额满：只是不能跨刷新保留，不影响本次使用。
  }
}

export interface SaveSentUserMessageInput {
  id: string;
  chatCode: string;
  kind: ConversationKind;
  conversationName: string;
  text: string;
  time: string;
  dateTime: string;
  floor: number;
  createdAt: number;
  avatar?: string;
  chatId?: string;
}

/**
 * 保存一条用户预发送消息的本机副本（按编号幂等：同编号只留一条）。
 * 返回保存后的条目。
 */
export function saveSentUserMessage(input: SaveSentUserMessageInput): SentUserMessage {
  const block = buildSentUserMessageBlock({
    id: input.id,
    chatCode: input.chatCode,
    kind: input.kind,
    conversationName: input.conversationName,
    text: input.text,
    time: input.time,
  });
  const message: SentUserMessage = {
    id: input.id,
    chatCode: input.chatCode,
    kind: input.kind,
    conversationName: input.conversationName,
    text: input.text,
    time: input.time,
    dateTime: input.dateTime,
    floor: input.floor,
    createdAt: input.createdAt,
    avatar: input.avatar ?? '',
    chatId: input.chatId ?? '',
    block,
  };
  const index = sentUserMessages.findIndex(item => item.id === message.id);
  if (index >= 0) sentUserMessages.splice(index, 1, message);
  else sentUserMessages.push(message);
  if (sentUserMessages.length > MAX_SENT_USER_MESSAGES) {
    sentUserMessages.splice(0, sentUserMessages.length - MAX_SENT_USER_MESSAGES);
  }
  persistSentUserMessages();
  return message;
}

/** 某个会话的本机保存用户消息（按时间正序）。 */
export function getSentUserMessagesForConversation(
  kind: ConversationKind,
  conversationName: string,
): SentUserMessage[] {
  return sentUserMessages
    .filter(item => item.kind === kind && item.conversationName === conversationName)
    .slice()
    .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
}

/** 某个角色（avatar）名下的本机保存用户消息。avatar 为空时返回全部。 */
export function getSentUserMessagesForCharacter(avatar: string): SentUserMessage[] {
  if (avatar === '') return sentUserMessages.slice();
  return sentUserMessages.filter(item => item.avatar === avatar);
}

/** 当前酒馆聊天的 chatId（拿不到时为空串；测试/非酒馆环境用 `setOutgoingChatIdForTest` 固定）。 */
function currentOutgoingChatId(): string {
  if (outgoingChatIdForTest !== null) return outgoingChatIdForTest;
  return getActiveChatId();
}

/** 测试/诊断用：固定「当前聊天」判断（null = 恢复读真实酒馆 chatId）。 */
let outgoingChatIdForTest: string | null = null;
export function setOutgoingChatIdForTest(chatId: string | null): void {
  outgoingChatIdForTest = chatId;
}

/**
 * 当前聊天名下的本机保存用户消息（AI 视野用：世界书回流 / 自动回复 / 内部 AI 回复）。
 * 当前聊天拿不到 chatId 时退化为全部（不丢本机消息；真实酒馆里 chatId 总是存在的）。
 */
export function getSentUserMessagesForChat(avatar: string): SentUserMessage[] {
  const chatId = currentOutgoingChatId();
  const scoped = getSentUserMessagesForCharacter(avatar);
  if (chatId === '') return scoped;
  return scoped.filter(item => item.chatId === chatId);
}

/**
 * 升级补写归属：把没有 chatId 的老副本（1.7.0 及更早保存）按「20 位编号出现在当前
 * 聊天正文里」归属到当前聊天（与消息总账迁移同一匹配思路）。匹配不到的老副本保持
 * 无归属（不进 AI 视野，但数据不删）。幂等：补写过的副本 chatId 非空，直接跳过。
 * 由 store 初始化时调用一次。
 */
export function adoptSentUserMessagesForChat(avatar: string, chatId: string, chatText: string): number {
  if (chatId === '' || avatar === '') return 0;
  let adopted = 0;
  for (const item of sentUserMessages) {
    if (item.avatar !== avatar || item.chatId !== '') continue;
    if (item.id === '' || !chatText.includes(item.id)) continue;
    item.chatId = chatId;
    adopted += 1;
  }
  if (adopted > 0) persistSentUserMessages();
  return adopted;
}

/** 按编号查一条本机保存的用户消息。 */
export function findSentUserMessage(id: string): SentUserMessage | undefined {
  return sentUserMessages.find(item => item.id === id);
}

/** 删除一条本机保存的用户消息（消息管理删除时用）。 */
export function removeSentUserMessage(id: string): boolean {
  const index = sentUserMessages.findIndex(item => item.id === id);
  if (index < 0) return false;
  sentUserMessages.splice(index, 1);
  persistSentUserMessages();
  return true;
}

/** 测试用：清空（含 localStorage）。 */
export function reconcileSentFloors(chatId: string, avatar: string, move: (floor:number)=>number | undefined) {
  for (const msg of [...sentUserMessages]) {
    if (msg.chatId !== chatId || msg.avatar !== avatar) continue;
    const floor = move(msg.floor);
    if (floor === undefined) sentUserMessages.splice(sentUserMessages.indexOf(msg),1);
    else msg.floor = floor;
  }
  persistSentUserMessages();
}

export function resetSentUserMessages(): void {
  sentUserMessages.splice(0, sentUserMessages.length);
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(SENT_USER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// 模块加载时读一次（浏览器环境）。
if (typeof localStorage !== 'undefined') {
  try {
    loadSentUserMessages();
  } catch {
    // ignore
  }
}
