import { isValidMessageId } from '../core';
import type { StoredMessage } from '../service';

/** 引用条里“原文摘要”的最大字符数（按 Unicode 码点计）。 */
export const QUOTE_EXCERPT_LENGTH = 26;

/** 折叠换行/连续空白，便于单行预览。 */
export function collapseWhitespace(text: string): string {
  return typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
}

/** 截取摘要；超长补省略号。 */
export function excerpt(text: string, maxLength: number = QUOTE_EXCERPT_LENGTH): string {
  const flat = collapseWhitespace(text);
  if (flat === '') return '（无正文）';
  const chars = Array.from(flat);
  if (chars.length <= maxLength) return flat;
  return `${chars.slice(0, maxLength).join('')}…`;
}

/** 正文里机器可读的引用 token：`@18位编号`（全大写有效编号）。 */
const QUOTE_TOKEN_GLOBAL = /@([0-9A-F]{18})(?![0-9A-Fa-f])/g;

/**
 * 展示用：去掉正文里的 `@18位编号` 引用 token。
 *
 * 数据层的 `StoredMessage.text` 保留原始写法（含 @编号，方便以后还原/格式化）；
 * 但聊天界面里引用已经由引用条 / 引用编号表达，再显示一串 18 位机器码只会干扰阅读。
 * 普通 `@网名` 提及、普通文本与换行都保留；无效的 @18位字符不处理。
 */
export function stripQuoteTokens(text: string): string {
  if (typeof text !== 'string' || !text.includes('@')) return text;
  let changed = false;
  const replaced = text.replace(QUOTE_TOKEN_GLOBAL, (whole: string, id: string): string => {
    if (!isValidMessageId(id)) return whole;
    changed = true;
    return '';
  });
  if (!changed) return text;
  const lines = replaced
    .split('\n')
    .map(line => line.replace(/[ \t]{2,}/g, ' ').replace(/^[ \t]+|[ \t]+$/g, ''));
  return lines.join('\n').replace(/^\n+|\n+$/g, '');
}

/** 聊天气泡/摘要的展示文本：去引用 token 并去掉首尾空行；若整条只剩引用 token 给占位。 */
export function displayMessageText(text: string): string {
  const cleaned = stripQuoteTokens(text).trim();
  return cleaned === '' ? '（引用了一条消息）' : cleaned;
}

/**
 * 聊天详情里的引用条文案：
 * - 找得到原消息：`回复 某某：原文摘要`
 * - 找不到但解析时知道主人：`回复 某某：原消息未找到（编号）`
 * - 完全找不到：`回复 编号 xxx（原消息未找到）`
 */
export function quoteLabel(
  quotedId: string,
  quotedSender: string | null,
  target: StoredMessage | null | undefined,
): string {
  if (target) return `回复 ${target.sender}：${excerpt(displayMessageText(target.text))}`;
  if (quotedSender) return `回复 ${quotedSender}：原消息未找到（${quotedId}）`;
  return `回复 编号 ${quotedId}（原消息未找到）`;
}

/** 仅显示 HH:mm（本地时间）；用于未保存的本地气泡。 */
export function formatTimeFromTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return '';
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** 聊天列表里的最后一条消息预览。 */
export function conversationPreview(latest: StoredMessage | null): string {
  if (!latest) return '暂无消息';
  const body = excerpt(displayMessageText(latest.text), 42);
  if (latest.kind === 'group') return `${latest.sender}：${body}`;
  return body;
}
