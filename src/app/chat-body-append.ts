/**
 * 小手机 2 · 尾部追加（V0.2 §6：手机内生成 → 直接追加带编号的 `<phone_message>` 块）
 *
 * 旧版（1.2.0）把手机内部生成的聊天回复包成
 * `<abphone_tail_7f3c91><chat_history>…</chat_history></abphone_tail_7f3c91>`；
 * V0.2 §6 废止了这套旧格式：现在直接往最后一楼正文末尾追加一个**标准的、已带 20 位编号**的
 * `<phone_message>` 块（与 AI 输出同一格式），不再有尾包装、不再用 `<chat_history>`。
 *
 * 写入的块本身自带编号（行首 `20位编号 序号:正文`），后续回扫/刷新时按正文编号固定、不重算；
 * 消息同时写进角色卡的 `modules.messages.records`（调用方负责），正文只是可见副本。
 * 是否“尾部追加”由记录上的 `tailAppended` 标记 + 编号识别（见 chat-body-render.ts），
 * 因此默认折叠/「尾部追加」徽标的观感保留，但格式里不再有包装标签。
 */
import { getContext } from '../platform/tavern';
import { scanChatBody } from './chat-body-render';
import { isValidMessageId20 } from '../modules/messages/core/phone-protocol';

/** 一条待追加的消息（已入库、已带 20 位编号）。 */
export interface AppendPhoneMessage {
  /** 20 位消息编号（全大写）。 */
  id: string;
  /** 发送者序号（2 位大写 hex；00=我）。 */
  seq: string;
  /** 正文（含 `[标记]` / `@引用`）。 */
  text: string;
  /** 展示时间（`HH:mm` 或 `HH:mm:ss`）。 */
  time: string;
}

export interface AppendPhoneMessageBlockOptions {
  kind: 'private' | 'group';
  /** 4 位 hex 聊天编号（聊天注册表里已分配）。 */
  chatCode: string;
  /** 主视角序号（缺省 `00`）。 */
  perspective?: string;
  messages: readonly AppendPhoneMessage[];
  /** 头行时间（`HH:mm`；缺省取第一条消息的时间）。 */
  headerTime?: string;
}

export interface AppendPhoneMessageResult {
  ok: boolean;
  appended?: boolean;
  /** 追加到的酒馆楼层下标（0 开始）。 */
  messageId?: number;
  /** 追加到的酒馆楼层（1 开始，= messageId + 1）。 */
  floor?: number;
  error?: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 从 `HH:mm` / `HH:mm:ss` / `YYYY-MM-DD HH:mm[:ss]` 里取 `HH:mm`；取不到返回空串。 */
function hhmmOf(raw: string): string {
  const match = /(?:^|[ T])(\d{1,2}):(\d{2})/.exec(String(raw ?? '').trim());
  if (match === null) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return '';
  return `${pad2(hour)}:${pad2(minute)}`;
}

/** 把消息正文压成单行（`<phone_message>` 一行一条消息；换行会被解析器拆行）。 */
function singleLine(raw: string): string {
  return String(raw ?? '').replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeSeq(raw: string): string | null {
  const value = String(raw ?? '').trim();
  if (!/^[0-9A-Fa-f]{1,2}$/.test(value)) return null;
  return parseInt(value, 16).toString(16).toUpperCase().padStart(2, '0');
}

/**
 * 构造尾部追加用的 `<phone_message>` 块（纯函数）。
 * 头行 + 每条消息一行 `20位编号 序号:正文`，行序与传入一致。
 * 没有可用的消息 / 聊天编号无效时返回空串（调用方不应写入）。
 */
export function buildPhoneMessageBlock(options: AppendPhoneMessageBlockOptions): string {
  const chatCode = String(options.chatCode ?? '').trim().toUpperCase();
  if (!/^[0-9A-F]{4}$/.test(chatCode) || chatCode === '0000') return '';
  const perspective = normalizeSeq(options.perspective ?? '00') ?? '00';
  const rows: string[] = [];
  let firstTime = '';
  for (const message of options.messages) {
    if (!isValidMessageId20(message.id)) continue;
    const seq = normalizeSeq(message.seq);
    const body = singleLine(message.text ?? '');
    if (seq === null || body === '') continue;
    rows.push(`${message.id} ${seq}:${body}`);
    if (firstTime === '') firstTime = hhmmOf(message.time ?? '');
  }
  if (rows.length === 0) return '';
  const headerTime = hhmmOf(options.headerTime ?? '') || firstTime || hhmmOf(options.messages[0]?.time ?? '') || '00:00';
  const head = options.kind === 'group' ? '群聊' : '私聊';
  return [
    '<phone_message>',
    `${head}:${chatCode} 主视角:${perspective} 时间:${headerTime}`,
    ...rows,
    '</phone_message>',
  ].join('\n');
}

/**
 * 把新的 `<phone_message>` 块合并到楼层正文末尾（纯函数）。
 * 不再用任何尾包装；已有内容原样保留，只在其后另起一段追加。
 */
export function mergePhoneMessageAppend(raw: string, block: string): string {
  const base = typeof raw === 'string' ? raw.replace(/\s+$/, '') : '';
  const next = typeof block === 'string' ? block.trim() : '';
  if (next === '') return base;
  return base === '' ? next : `${base}\n\n${next}`;
}

/** 找到最后一楼可追加的消息下标：优先最后一楼角色/助手消息（避免追加到用户刚发的楼层）。 */
export function lastAppendableMessageId(chat: readonly unknown[]): number {
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const message = chat[index];
    if (!message || typeof message !== 'object') continue;
    const record = message as { is_system?: unknown; is_user?: unknown };
    if (record.is_system !== true && record.is_user !== true) return index;
  }
  return -1;
}

/**
 * 当前酒馆上下文里尾部追加的目标楼层（1 开始）；没有可追加楼层 / 上下文不可用时返回 null。
 * 供调用方在入库前确定 20 位编号里的楼层（编号楼层 = 追加到的楼层）。
 */
export function resolveAppendTargetFloor(): number | null {
  try {
    const context = getContext() as unknown as Record<string, any>;
    const chat = Array.isArray(context.chat) ? (context.chat as unknown[]) : [];
    const messageId = lastAppendableMessageId(chat);
    return messageId < 0 ? null : messageId + 1;
  } catch {
    return null;
  }
}

/**
 * 把已带编号的 `<phone_message>` 块追加到最后一楼正文末尾。
 * - 有酒馆助手时用 `TavernHelper.setChatMessages`（会持久化并触发重渲染）；
 * - 没有时退回直接改 `chat[id].mes` + `saveChat`，并手动触发正文渲染。
 * 任何失败都返回可读 error，不抛异常。
 * `expectedFloor` 用于校验「入库时按该楼层编号」与「实际追加到的楼层」一致（不一致会拒绝追加）。
 */
export async function appendPhoneMessageBlockToLastMessage(options: {
  block: string;
  expectedFloor?: number | null;
  nowMs?: number;
}): Promise<AppendPhoneMessageResult> {
  const block = typeof options.block === 'string' ? options.block.trim() : '';
  if (block === '' || !/^<phone_message>[\s\S]*<\/phone_message>$/.test(block)) {
    return { ok: false, error: '没有可追加的手机消息块。' };
  }
  let context: Record<string, any>;
  try {
    context = getContext() as unknown as Record<string, any>;
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  const chat = Array.isArray(context.chat) ? (context.chat as Array<Record<string, any>>) : [];
  const messageId = lastAppendableMessageId(chat);
  if (messageId < 0) return { ok: false, error: '没有可追加的聊天楼层。' };
  const floor = messageId + 1;
  if (typeof options.expectedFloor === 'number' && Number.isFinite(options.expectedFloor) && options.expectedFloor !== floor) {
    return { ok: false, error: '聊天楼层已变化，未追加到正文（消息仍在手机总账里）。' };
  }
  const current = chat[messageId];
  const raw = typeof current?.mes === 'string' ? current.mes : '';
  if (raw.trim() === '') return { ok: false, error: '最后一楼没有可追加的正文。' };

  const nextRaw = mergePhoneMessageAppend(raw, block);
  const helper = (globalThis as any).TavernHelper;
  try {
    if (helper && typeof helper.setChatMessages === 'function') {
      await helper.setChatMessages([{ message_id: messageId, message: nextRaw }]);
    } else {
      current.mes = nextRaw;
      if (typeof context.saveChat === 'function') await context.saveChat();
    }
  } catch (error) {
    return { ok: false, error: `追加到酒馆正文失败：${error instanceof Error ? error.message : String(error)}` };
  }
  if (typeof document !== 'undefined') {
    try {
      scanChatBody(document);
    } catch {
      // 渲染失败不影响数据；下次刷新/观察器会补。
    }
  }
  return { ok: true, appended: true, messageId, floor };
}
