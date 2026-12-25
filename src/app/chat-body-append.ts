/**
 * 小手机 2 · 1.2.0 尾部追加（旧版 `abTail` / `chatAppendToLastMessage` 的对应实现）
 *
 * 旧版把外部 AI 生成的聊天回复以 `<chat_history>` 形式追加到最后一楼末尾
 * （包在 `<abphone_tail_7f3c91>` 里），再由正文正则渲染成卡片。
 * 新版数据仍写角色卡 `modules.messages.records`（不写聊天变量 / 不写楼层消息本身），
 * 只有在「其他设置 → 聊天追加到最后楼层」开启时，才额外把同一份回复作为
 * 「尾部追加块」附在最后一楼正文末尾（供酒馆正文渲染 & 主剧情可见）。
 *
 * 不开启时完全不动酒馆聊天，只显示在手机里（1.1.0 的默认行为）。
 */
import { getContext } from '../platform/tavern';
import { scanChatBody } from './chat-body-render';

export interface AppendChatMessage {
  sender: string;
  time: string;
  text: string;
  /** 消息类型（默认 text；目前生成的回复都是 text）。 */
  kind?: string;
}

export interface AppendChatHistoryOptions {
  kind: 'private' | 'group' | 'peek';
  target: string;
  messages: readonly AppendChatMessage[];
  /** 当前时间（测试用）。 */
  nowMs?: number;
}

export interface AppendChatHistoryResult {
  ok: boolean;
  appended?: boolean;
  messageId?: number;
  error?: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatChineseDate(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatHm(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function escapeTarget(target: string): string {
  // 用单引号包住 target 属性；目标名里正常不会出现单引号，出现时去掉避免破坏属性。
  return String(target ?? '').replace(/['\r\n]/g, '').trim();
}

/**
 * 构造尾部追加的 `<chat_history>` 内容（不含外层 `<abphone_tail_7f3c91>`）。
 * 纯函数，便于测试。YAML 字符串用 JSON.stringify 转义，保证正文里的引号/换行安全。
 */
export function buildChatHistoryInner(options: AppendChatHistoryOptions): string {
  const now = typeof options.nowMs === 'number' && Number.isFinite(options.nowMs) ? new Date(options.nowMs) : new Date();
  const kind = options.kind === 'group' ? 'group' : options.kind === 'peek' ? 'peek' : 'private';
  const target = escapeTarget(options.target);
  const lastTime = options.messages.length > 0 ? options.messages[options.messages.length - 1]!.time : formatHm(now);
  const lines: string[] = [];
  lines.push(`<chat_history target='${target}' type="${kind}">`);
  lines.push(`date: ${JSON.stringify(formatChineseDate(now))}`);
  lines.push(`time: ${JSON.stringify(lastTime)}`);
  lines.push('messages:');
  for (const message of options.messages) {
    const kindName = (message.kind || 'text').trim() || 'text';
    lines.push(`  - t: ${kindName}`);
    if (kind !== 'private') lines.push(`    name: ${JSON.stringify(message.sender || target)}`);
    lines.push(`    time: ${JSON.stringify(message.time || lastTime)}`);
    lines.push('    me: false');
    lines.push(`    c: ${JSON.stringify(message.text ?? '')}`);
  }
  lines.push('</chat_history>');
  return lines.join('\n');
}

export function buildTailWrapper(inner: string): string {
  return `<abphone_tail_7f3c91>\n${inner.trim()}\n</abphone_tail_7f3c91>`;
}

/**
 * 把已有尾部追加块和新块合并，返回追加后的完整楼层正文。
 * 若原文以 `</abphone_tail_7f3c91>` 结尾，就把新块插进同一个尾部包装里（旧版 abTail 的合并语义）。
 */
export function mergeTailAppend(raw: string, inner: string): string {
  const source = typeof raw === 'string' ? raw : '';
  const trimmedEnd = source.replace(/\s+$/, '');
  if (/<\/abphone_tail_7f3c91>\s*$/.test(trimmedEnd)) {
    return `${trimmedEnd.replace(/<\/abphone_tail_7f3c91>\s*$/, '')}\n${inner.trim()}\n</abphone_tail_7f3c91>`;
  }
  const base = trimmedEnd;
  return `${base}${base !== '' ? '\n\n' : ''}${buildTailWrapper(inner)}`;
}

function lastNonSystemMessageId(chat: readonly unknown[]): number {
  // 优先最后一楼「角色/助手」消息；避免把回复追加到用户自己刚发的楼层里。
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const message = chat[index];
    if (!message || typeof message !== 'object') continue;
    const record = message as { is_system?: unknown; is_user?: unknown };
    if (record.is_system !== true && record.is_user !== true) return index;
  }
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const message = chat[index];
    if (message && typeof message === 'object' && (message as { is_system?: unknown }).is_system !== true) return index;
  }
  return -1;
}

/**
 * 把生成的聊天回复以 `<chat_history>` 尾部追加到最后一楼。
 * - 有酒馆助手时用 `TavernHelper.setChatMessages`（会持久化并触发重渲染）；
 * - 没有时退回直接改 `chat[id].mes` + `saveChat`，并手动触发我们的正文渲染。
 * 任何失败都返回可读 error，不抛异常。
 */
export async function appendChatHistoryToLastMessage(options: AppendChatHistoryOptions): Promise<AppendChatHistoryResult> {
  let context: Record<string, any>;
  try {
    context = getContext() as unknown as Record<string, any>;
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  const chat = Array.isArray(context.chat) ? (context.chat as Array<Record<string, any>>) : [];
  const messageId = lastNonSystemMessageId(chat);
  if (messageId < 0) return { ok: false, error: '没有可追加的聊天楼层。' };
  const current = chat[messageId];
  const raw = typeof current?.mes === 'string' ? current.mes : '';
  if (raw.trim() === '') return { ok: false, error: '最后一楼没有可追加的正文。' };

  const inner = buildChatHistoryInner(options);
  const nextRaw = mergeTailAppend(raw, inner);
  const helper = (globalThis as any).TavernHelper;
  try {
    if (helper && typeof helper.setChatMessages === 'function') {
      await helper.setChatMessages([{ message_id: messageId, message: nextRaw }]);
      return { ok: true, appended: true, messageId };
    }
    current.mes = nextRaw;
    if (typeof context.saveChat === 'function') await context.saveChat();
    if (typeof document !== 'undefined') {
      try {
        scanChatBody(document);
      } catch {
        // 渲染失败不影响数据；下次刷新/观察器会补。
      }
    }
    return { ok: true, appended: true, messageId };
  } catch (error) {
    return { ok: false, error: `追加到酒馆正文失败：${error instanceof Error ? error.message : String(error)}` };
  }
}
