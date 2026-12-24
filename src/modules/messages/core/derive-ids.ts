/**
 * 给「AI 只写时间、不写编号」的手机消息补上 18 位编号。
 *
 * 用户确认的规则：编号不由 AI 生成，由插件按「楼层 + 日期时间 + 角色码」算出来。
 * 所以提示词只教 AI 写：
 *
 *   私聊：奈奈
 *   21:34 我也投浅蓝色一票
 *   21:36 @000125090521340001 我也觉得
 *
 * 其中 `@编号` 是可选引用（插件会在提示词里给出可引用的历史编号）。
 * 本模块把这种「无编号行」补成解析器认识的标准行：
 *
 *   000125090521340001 21:34 我也投浅蓝色一票
 *
 * 已经带 18 位编号的行原样保留，便于旧数据/测试/手工输入。
 */
import type { ConversationKind } from '../../../shared/types';
import { encodeMessageId, isValidMessageId } from './message-id';

export interface DeriveIdsOptions {
  /** 这段文本所属的酒馆楼层（1 开始）。同一条 AI 楼层里的手机消息共用一个楼层。 */
  floor: number;
  /** 消息只写了 HH:mm，日期取这一天（本地墙上日期）：'YYYY-MM-DD' 或 Date。 */
  date: string | Date;
  /** 发言人网名 -> 角色编码（0x00–0xFF）；解析不到时由调用方决定兜底值。 */
  roleCodeForSender: (sender: string, kind: ConversationKind, conversationName: string) => number;
}

export interface DerivedMessageId {
  line: number;
  id: string;
  kind: ConversationKind;
  conversationName: string;
  sender: string;
}

export interface DeriveIdsResult {
  text: string;
  /** 本次真正补出来/确认到的消息编号（按出现顺序）。 */
  ids: DerivedMessageId[];
  /** 跳过未补编号的行号（看起来像消息但无法解析）。 */
  skippedLines: number[];
}

const HEADER_RE = /^(私聊|群聊)\s*[:：]\s*(.+?)\s*$/;
/**
 * 「偷看：A,B」：旧版 `<chat_history type="peek" target="A,B">` 的新版等价标题。
 * 会话名规范成 `A,B`（半角逗号），kind 记 private；只接受恰好两方。
 */
const PEEK_HEADER_RE = /^偷看\s*[:：]\s*(.+?)\s*$/;
const WITH_ID_RE = /^([0-9A-Za-z]{18})\s+(\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?)\s+(\S.*)$/;
const TIME_ONLY_RE = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function toDateParts(date: string | Date): { year: number; month: number; day: number } {
  if (date instanceof Date) {
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  }
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(String(date).trim());
  if (!match) throw new Error(`deriveIds: 无法识别的日期 ${String(date)}`);
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function toDateString(date: string | Date): string {
  const { year, month, day } = toDateParts(date);
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/**
 * 把 AI 写的「无编号手机消息」补成带编号的标准行；普通正文原样返回。
 * 解析不出编号的行保持原样（下游解析器会自然忽略，不会误伤普通文字）。
 */
export function deriveMessageIds(text: string, options: DeriveIdsOptions): DeriveIdsResult {
  const result: DeriveIdsResult = { text, ids: [], skippedLines: [] };
  if (typeof text !== 'string' || text.trim() === '') return result;

  const day = toDateString(options.date);
  const baseFloor = Number.isFinite(options.floor) ? Math.floor(options.floor) : 1;
  const floor = Math.min(Math.max(baseFloor, 1), 0xffff);

  const usedIds = new Set<string>();
  const lines = text.split(/\r\n|\r|\n/);
  const out: string[] = [];
  let block: { kind: ConversationKind; conversationName: string } | null = null;

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index]!;
    const lineNumber = index + 1;
    const trimmed = raw.trim();

    if (trimmed === '') {
      out.push(raw);
      continue;
    }

    const header = HEADER_RE.exec(trimmed);
    if (header) {
      block = {
        kind: header[1] === '私聊' ? 'private' : 'group',
        conversationName: header[2]!.trim(),
      };
      out.push(raw);
      continue;
    }

    // 「偷看：A,B」→ kind=private、会话名规范成 `A,B`（与 parser.ts 的 PEEK_HEADER_RE 一致）。
    const peekHeader = PEEK_HEADER_RE.exec(trimmed);
    if (peekHeader) {
      const parts = peekHeader[1]!.split(/[,，]/).map(part => part.trim()).filter(part => part !== '');
      if (parts.length === 2) {
        block = { kind: 'private', conversationName: parts.join(',') };
      }
      out.push(raw);
      continue;
    }

    if (block === null) {
      out.push(raw);
      continue;
    }

    const withId = WITH_ID_RE.exec(trimmed);
    if (withId && isValidMessageId(withId[1])) {
      usedIds.add(withId[1]!);
      result.ids.push({
        line: lineNumber,
        id: withId[1]!,
        kind: block.kind,
        conversationName: block.conversationName,
        sender: '',
      });
      out.push(raw);
      continue;
    }

    const timeOnly = TIME_ONLY_RE.exec(trimmed);
    if (!timeOnly) {
      out.push(raw);
      continue;
    }

    const hour = Number(timeOnly[1]);
    const minute = Number(timeOnly[2]);
    const rest = timeOnly[3]!.trim();
    if (hour > 23 || minute > 59 || rest === '') {
      result.skippedLines.push(lineNumber);
      out.push(raw);
      continue;
    }

    let sender: string;
    let body: string;
    if (block.kind === 'private') {
      sender = block.conversationName;
      body = rest;
    } else {
      const space = rest.search(/\s/);
      if (space <= 0) {
        result.skippedLines.push(lineNumber);
        out.push(raw);
        continue;
      }
      sender = rest.slice(0, space);
      body = rest.slice(space + 1).trim();
      if (body === '') {
        result.skippedLines.push(lineNumber);
        out.push(raw);
        continue;
      }
    }

    const roleCode = Math.min(Math.max(Math.floor(options.roleCodeForSender(sender, block.kind, block.conversationName)), 0), 0xff);

    // 同一楼层、同一分钟、同一角色的两条消息会算出同一个编号：
    // 依次把秒数 +1 直到不冲突，保证编号唯一且仍落在这一分钟附近。
    let second = 0;
    let id = '';
    for (; second < 60; second += 1) {
      const candidate = encodeMessageId({
        dateTime: `${day} ${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
        floor,
        roleCode,
      });
      if (!usedIds.has(candidate)) {
        id = candidate;
        break;
      }
    }
    if (id === '') {
      result.skippedLines.push(lineNumber);
      out.push(raw);
      continue;
    }
    usedIds.add(id);
    result.ids.push({ line: lineNumber, id, kind: block.kind, conversationName: block.conversationName, sender });

    // 编号的秒数可能因为同分钟去重而顺延（00→01→…）：此时显示时间必须写成 HH:mm:ss，
    // 否则解析器会按“显示时间与编号不一致”把这条消息丢掉（编号是时间的唯一权威）。
    const timeText = second === 0
      ? `${pad2(hour)}:${pad2(minute)}`
      : `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;
    const bodyText = block.kind === 'private' ? body : `${sender} ${body}`;
    out.push(`${id} ${timeText} ${bodyText}`);
  }

  result.text = out.join('\n');
  return result;
}
