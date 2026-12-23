/**
 * 小手机 2 · 私聊 / 群聊文本格式化器（纯逻辑）
 *
 * 输出格式与 parser.ts 的输入格式一致，保证 `parsePhoneMessages(formatPhoneMessages(messages))`
 * 能还原核心字段（kind / conversationName / sender / id / time / text / 引用 / 提及）。
 *
 * 关键约定：
 * - 显示时间由编号解析得出（编号是唯一权威）：秒为 0 写 `HH:mm`，秒非 0 写 `HH:mm:ss`。
 *   调用方不需要（也不能）另传时间；这样编号与显示时间永远一致。
 * - 私聊按文档不写发言人：`sender` 可省略；若传入则必须等于对方网名 conversationName。
 *   用户自己发出的消息不进入手机消息总账，因此私聊里不存在“我发出”的消息。
 * - 群聊必须传发言人网名 `sender`（不能包含空白、不能以 @ 开头）。
 * - 正文 `text` 按原文写入（@编号 / @网名保留）；换行会被展平成空格，首尾空白会被去掉。
 * - 可选 `quotedId`：若正文里还没有对应的 `@编号`，会自动在正文开头补上 `@编号 `；
 *   正文里已经有该编号时原样保留。未传 / null / 空字符串表示不处理。
 * - 相邻且 kind + conversationName 相同的消息合并成一个块；块与块之间空一行。
 * - 无法可靠表示的数据（非法编号、空正文、群聊缺发言人等）抛 `MessageFormatError`，不静默丢字段。
 */
import type { ConversationKind } from '../../../shared/types';
import { decodeMessageId } from './message-id';

/**
 * 格式化器接受的最小消息形状。
 * `ParsedPhoneMessage` 可以直接传入（多余字段会被忽略）。
 */
export interface FormattablePhoneMessage {
  /** 'private' = 私聊；'group' = 群聊。 */
  kind: ConversationKind;
  /** 会话对象名：私聊是对方网名，群聊是群名。 */
  conversationName: string;
  /** 发言人网名。群聊必填；私聊可省略，传了就必须等于 conversationName。 */
  sender?: string;
  /** 消息正文（含 @编号 / @网名 token）；换行会被展平成空格。 */
  text: string;
  /** 18 位消息编号；时间与显示时间都从它解出。 */
  id: string;
  /**
   * 可选：被引用的消息编号。若 `text` 里还没有 `@编号`，格式化时自动在正文开头补上 `@编号 `；
   * 已有则原样保留。未传 / null / 空字符串表示不处理。
   */
  quotedId?: string | null;
}

/** 格式化输入不合法时抛出的错误。 */
export class MessageFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MessageFormatError';
  }
}

function normalizeConversationName(value: unknown, index: number): string {
  if (typeof value !== 'string') {
    throw new MessageFormatError(`第 ${index + 1} 条消息的会话名 conversationName 必须是字符串`);
  }
  const name = value.trim();
  if (name === '') {
    throw new MessageFormatError(`第 ${index + 1} 条消息的会话名 conversationName 不能为空`);
  }
  if (/[\r\n\u2028\u2029]/.test(name)) {
    throw new MessageFormatError(`第 ${index + 1} 条消息的会话名不能包含换行`);
  }
  return name;
}

function normalizeText(value: unknown, index: number): string {
  if (typeof value !== 'string') {
    throw new MessageFormatError(`第 ${index + 1} 条消息的正文 text 必须是字符串`);
  }
  // 一条消息只能占一行：把换行（及其两侧空白）展平成单个空格。
  const text = value.replace(/\s*[\r\n\u2028\u2029]+\s*/g, ' ').trim();
  if (text === '') {
    throw new MessageFormatError(`第 ${index + 1} 条消息的正文为空，无法写成一行消息`);
  }
  return text;
}

function normalizeQuotedId(value: unknown, index: number): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new MessageFormatError(`第 ${index + 1} 条消息的 quotedId 必须是 18 位编号字符串、null 或省略`);
  }
  const id = value.trim();
  if (id === '') {
    return null;
  }
  if (decodeMessageId(id) === null) {
    throw new MessageFormatError(`第 ${index + 1} 条消息的 quotedId 无效：${value}`);
  }
  return id;
}

function normalizeGroupSender(value: unknown, index: number): string {
  if (typeof value !== 'string') {
    throw new MessageFormatError(`第 ${index + 1} 条群聊消息缺少发言人 sender（群聊必填）`);
  }
  const sender = value.trim();
  if (sender === '') {
    throw new MessageFormatError(`第 ${index + 1} 条群聊消息的发言人 sender 不能为空`);
  }
  if (/\s/.test(sender)) {
    throw new MessageFormatError(`第 ${index + 1} 条群聊消息的发言人网名不能包含空白：${JSON.stringify(value)}`);
  }
  if (sender.startsWith('@')) {
    throw new MessageFormatError(`第 ${index + 1} 条群聊消息的发言人网名不能以 @ 开头：${JSON.stringify(value)}`);
  }
  return sender;
}

function normalizePrivateSender(value: unknown, conversationName: string, index: number): void {
  if (value === undefined || value === null) {
    return;
  }
  if (typeof value !== 'string') {
    throw new MessageFormatError(`第 ${index + 1} 条私聊消息的 sender 必须是字符串或省略`);
  }
  const sender = value.trim();
  if (sender !== '' && sender !== conversationName) {
    throw new MessageFormatError(
      `第 ${index + 1} 条私聊消息的 sender（${JSON.stringify(value)}）必须是对方网名“${conversationName}”或省略：` +
        '私聊格式不写发言人，用户自己发出的消息不进入手机消息总账',
    );
  }
}

/**
 * 把一组消息格式化成私聊 / 群聊块文本。
 *
 * 相邻且 kind + conversationName 相同的消息会合并进同一个块，只写一次标题；
 * 块之间空一行。空数组返回空字符串。
 *
 * @throws {MessageFormatError} 编号非法、kind 非法、会话名为空、群聊缺发言人/发言人含空白、
 *   私聊 sender 不是对方、正文为空等无法可靠表示的情况。
 */
export function formatPhoneMessages(messages: readonly FormattablePhoneMessage[]): string {
  if (!Array.isArray(messages)) {
    throw new MessageFormatError('messages 必须是消息数组');
  }
  if (messages.length === 0) {
    return '';
  }

  const blocks: string[] = [];
  let currentKind: ConversationKind | null = null;
  let currentName: string | null = null;
  let currentLines: string[] = [];

  const flushBlock = (): void => {
    if (currentLines.length > 0) {
      blocks.push(currentLines.join('\n'));
      currentLines = [];
    }
    currentKind = null;
    currentName = null;
  };

  for (let index = 0; index < messages.length; index += 1) {
    const message = messages[index];
    if (message === null || typeof message !== 'object') {
      throw new MessageFormatError(`第 ${index + 1} 条消息不是对象`);
    }

    const decoded = decodeMessageId(message.id);
    if (decoded === null) {
      throw new MessageFormatError(`第 ${index + 1} 条消息的编号无效：${String(message.id)}`);
    }

    if (message.kind !== 'private' && message.kind !== 'group') {
      throw new MessageFormatError(`第 ${index + 1} 条消息的 kind 必须是 'private' 或 'group'`);
    }
    const kind: ConversationKind = message.kind;

    const conversationName = normalizeConversationName(message.conversationName, index);
    let text = normalizeText(message.text, index);

    // 可选 quotedId：正文里还没有 @编号 时，按文档示例的写法补在正文开头。
    const quotedId = normalizeQuotedId(message.quotedId, index);
    if (quotedId !== null && !new RegExp(`@${quotedId}(?![0-9A-Fa-f])`).test(text)) {
      text = `@${quotedId} ${text}`;
    }

    let sender: string;
    if (kind === 'group') {
      sender = normalizeGroupSender(message.sender, index);
    } else {
      normalizePrivateSender(message.sender, conversationName, index);
      sender = conversationName;
    }

    if (currentKind !== kind || currentName !== conversationName) {
      flushBlock();
      currentKind = kind;
      currentName = conversationName;
      currentLines.push(`${kind === 'private' ? '私聊' : '群聊'}：${conversationName}`);
    }

    if (kind === 'private') {
      // 私聊不写发言人；显示时间由编号解出。
      currentLines.push(`${decoded.id} ${decoded.time} ${text}`);
    } else {
      currentLines.push(`${decoded.id} ${decoded.time} ${sender} ${text}`);
    }
  }

  flushBlock();
  return blocks.join('\n\n');
}
