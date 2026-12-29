/**
 * 小手机 2 · V0.2 标签协议核心（纯逻辑，不依赖 Vue / DOM / 酒馆 API）
 *
 * 对应《V0.2-标签协议与世界书注入要求.md》§1–§2：
 *
 * 1. 标签协议：AI 楼层正文 = 剧情叙述 + 若干 `<phone_*>…</phone_*>` 块；
 *    标签名 = `phone_` 前缀 + 模块名（小写下划线，如 `<phone_message>`、`<phone_forum>`），
 *    类型由标签名表达，AI 不写 type 属性。同一楼层可出现任意多个块、任意顺序、同类型多块。
 *    - 只认闭合标签；代码围栏（``` / ~~~ / 行内代码）里的标签不处理；
 *    - 未知 `phone_` 标签：捕获忽略、隐藏时照常剥掉、不报错、不猜类型。
 *
 * 2. `<phone_message>` 块行格式（V1.11 起头行/发言人用名字，编号由插件派生；旧编号头仍兼容）：
 *
 *        <phone_message>
 *        私聊:<聊天编号> 主视角:<序号> 时间:HH:mm
 *        序号:正文
 *        序号:正文
 *        </phone_message>
 *
 *    新写法：头行 `私聊:<对方网名>` / `群聊:<群名>`（新建时 `私聊:新` + `名字:<网名>`），
 *    消息行 `<发言人名字>:<正文>`（私聊里「我」的行写 `00:正文` / `我:正文` 均可）。
 *    - 聊天编号：4 位十六进制（0001–FFFF，0000 保留）；一个编号唯一对应一个聊天；
 *      写名字的块由插件按名字查注册表（没有则登记），编号不暴露给 AI。
 *    - 主视角：这个界面里「我」是谁（决定气泡方向）；默认 00；
 *      主视角非 00 且 00 不在参与者里 = 偷看视角。
 *    - 时间 HH:mm 为块级（多条共用）；消息行 `序号:正文`，序号 2 位十六进制
 *      （00=我，01–FF=联系人）；语音/图片/转账等 `[标记]` 写在正文最前；
 *      引用/提及写 `@网名`（不给编号，AI 无从输出编号）。
 *
 * 3. 20 位消息编号（替代 18 位）：
 *
 *        FFFF              YYMMDDHHMMSS              CCCC
 *        楼层 4 位十六进制   时间 12 位十进制            聊天编号 4 位十六进制
 *
 *    由插件自动编号并写回正文（AI 永远不写、不算编号）；写回后编号固定，
 *    后续扫描以正文里的编号为准、不再重算。同块同分钟多条：按行序秒 +1 顺延
 *    （满 60 条顺延到下一分钟）。18 位旧编号（含角色码 2 位）废弃。
 */

// ---------------------------------------------------------------------------
// 常量
// ---------------------------------------------------------------------------

/** 20 位编号总长。 */
export const MESSAGE20_ID_LENGTH = 20;
/** 编号里楼层号十六进制位数。 */
export const MESSAGE20_FLOOR_HEX_LENGTH = 4;
/** 编号里时间十进制位数（YYMMDDHHMMSS）。 */
export const MESSAGE20_TIME_LENGTH = 12;
/** 编号里聊天编号十六进制位数。 */
export const MESSAGE20_CHAT_HEX_LENGTH = 4;

/** 最小楼层号（第 1 层）。 */
export const MESSAGE20_MIN_FLOOR = 1;
/** 最大楼层号（FFFF）。 */
export const MESSAGE20_MAX_FLOOR = 0xffff;
/** 最小聊天编号（0001；0000 保留不分配）。 */
export const MESSAGE20_MIN_CHAT = 1;
/** 最大聊天编号（FFFF）。 */
export const MESSAGE20_MAX_CHAT = 0xffff;
/** 保留聊天编号（永不分配）。 */
export const MESSAGE20_RESERVED_CHAT = 0;

/** 「我」的序号。 */
export const SELF_SEQ = 0x00;
/** 序号上限（00–FF）。 */
export const MAX_SEQ = 0xff;

/** 同一块内同分钟多条消息顺延秒数时的最大行数（60 秒用完则顺延到下一分钟）。 */
export const MESSAGE20_MAX_ROWS_PER_MINUTE = 60;

/** 编号可接受的日期时间：字符串（YYYY-MM-DD HH:mm[:ss] 等）或 Date。 */
export type Message20DateInput = string | Date;

/** 编码时非法输入抛出。 */
export class Message20Error extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Message20Error';
  }
}

// ---------------------------------------------------------------------------
// 墙上时间（与 18 位 message-id 相同的规则：本地墙上时间，年份 2000–2099）
// ---------------------------------------------------------------------------

interface WallClockParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const DATE_TIME_INPUT_RE =
  /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 1: case 3: case 5: case 7: case 8: case 10: case 12:
      return 31;
    case 4: case 6: case 9: case 11:
      return 30;
    case 2:
      return isLeapYear(year) ? 29 : 28;
    default:
      return 0;
  }
}

/** 返回墙上时间的错误描述；合法时返回 null。 */
function wallClockError(parts: WallClockParts): string | null {
  if (parts.month < 1 || parts.month > 12) return `月份 ${parts.month} 无效（应为 01–12）`;
  if (parts.day < 1 || parts.day > daysInMonth(parts.year, parts.month)) {
    return `${parts.year} 年 ${pad2(parts.month)} 月没有 ${parts.day} 日`;
  }
  if (parts.hour < 0 || parts.hour > 23) return `小时 ${parts.hour} 无效（应为 00–23）`;
  if (parts.minute < 0 || parts.minute > 59) return `分钟 ${parts.minute} 无效（应为 00–59）`;
  if (parts.second < 0 || parts.second > 59) return `秒 ${parts.second} 无效（应为 00–59）`;
  return null;
}

function assertIntegerInRange(label: string, value: unknown, min: number, max: number): asserts value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new Message20Error(`${label} 必须是整数，收到：${String(value)}`);
  }
  if (value < min || value > max) {
    throw new Message20Error(`${label} 超出范围：${value}（允许 ${min}–${max}）`);
  }
}

function parseDateTimeInput(input: Message20DateInput): WallClockParts {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) throw new Message20Error('日期时间无效：Invalid Date');
    return {
      year: input.getFullYear(),
      month: input.getMonth() + 1,
      day: input.getDate(),
      hour: input.getHours(),
      minute: input.getMinutes(),
      second: input.getSeconds(),
    };
  }
  if (typeof input !== 'string') {
    throw new Message20Error(`日期时间必须是字符串或 Date，收到：${typeof input}`);
  }
  const match = DATE_TIME_INPUT_RE.exec(input.trim());
  if (!match) {
    throw new Message20Error(
      `日期时间格式无效："${input}"（支持 YYYY-MM-DD HH:mm[:ss]、YYYY-MM-DDTHH:mm[:ss]、YYYY/MM/DD HH:mm[:ss]）`,
    );
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: match[6] === undefined ? 0 : Number(match[6]),
  };
}

/** 编号里的 12 位时间数字（YYMMDDHHMMSS）。 */
function timeDigitsOf(parts: WallClockParts): string {
  return (
    pad2(parts.year % 100) + pad2(parts.month) + pad2(parts.day) +
    pad2(parts.hour) + pad2(parts.minute) + pad2(parts.second)
  );
}

/** 从 12 位时间数字反解墙上时间（年份按 2000–2099 解释）。 */
function wallClockFromDigits(digits: string): WallClockParts {
  return {
    year: 2000 + Number(digits.slice(0, 2)),
    month: Number(digits.slice(2, 4)),
    day: Number(digits.slice(4, 6)),
    hour: Number(digits.slice(6, 8)),
    minute: Number(digits.slice(8, 10)),
    second: Number(digits.slice(10, 12)),
  };
}

/** 'YYYY-MM-DD HH:mm:ss'。 */
function fullDateTimeOf(parts: WallClockParts): string {
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)} ${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`;
}

/** 秒为 0 时 'HH:mm'，否则 'HH:mm:ss'（与 18 位编号的展示规则一致）。 */
function displayTimeOf(parts: WallClockParts): string {
  return parts.second === 0
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`;
}

// ---------------------------------------------------------------------------
// 20 位编号：编码 / 解码
// ---------------------------------------------------------------------------

/** `encodeMessageId20` 的对象入参形式。 */
export interface EncodeMessage20Input {
  /** 墙上时间：'YYYY-MM-DD HH:mm[:ss]' 或 Date。 */
  dateTime: Message20DateInput;
  /** 楼层号，整数 1–65535；按十六进制写 4 位。 */
  floor: number;
  /** 聊天编号，整数 1–65535（0000 保留）；按十六进制写 4 位。 */
  chatCode: number;
}

/** `decodeMessageId20` 的解析结果。 */
export interface DecodedMessageId20 {
  roleCode?: number;
  /** 规范化后的 20 位编号（与输入完全一致，全大写）。 */
  id: string;
  /** 楼层号（十进制数值）。 */
  floor: number;
  /** 4 位大写十六进制楼层号。 */
  floorHex: string;
  /** 4 位大写十六进制聊天编号。 */
  chatHex: string;
  /** 聊天编号（十进制数值）。 */
  chatCode: number;
  /** 完整年份（2000–2099）。 */
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  /** 'YYYY-MM-DD HH:mm:ss'。 */
  dateTime: string;
  /** 秒为 0 时 'HH:mm'，否则 'HH:mm:ss'。 */
  time: string;
}

/** 编号严格结构：4 位大写 hex 楼层 + 12 位十进制时间 + 4 位大写 hex 聊天编号。 */
const MESSAGE20_RE =
  /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{4})$/;

/**
 * 把墙上时间、楼层号、聊天编号编码成 20 位消息编号。
 *
 * @throws {Message20Error} 日期时间非法、年份不在 2000–2099、楼层不在 1–65535、
 *   聊天编号不在 1–65535（0000 保留）、或不是整数时抛出。
 */
export function encodeMessageId20(dateTime: Message20DateInput, floor: number, chatCode: number): string;
export function encodeMessageId20(input: EncodeMessage20Input): string;
export function encodeMessageId20(
  inputOrDateTime: Message20DateInput | EncodeMessage20Input,
  floor?: number,
  chatCode?: number,
): string {
  let dateTime: Message20DateInput;
  let floorValue: unknown;
  let chatValue: unknown;
  if (
    typeof inputOrDateTime === 'object' &&
    inputOrDateTime !== null &&
    !(inputOrDateTime instanceof Date)
  ) {
    dateTime = inputOrDateTime.dateTime;
    floorValue = inputOrDateTime.floor;
    chatValue = inputOrDateTime.chatCode;
  } else {
    dateTime = inputOrDateTime;
    floorValue = floor;
    chatValue = chatCode;
  }
  assertIntegerInRange('楼层号 floor', floorValue, MESSAGE20_MIN_FLOOR, MESSAGE20_MAX_FLOOR);
  assertIntegerInRange('聊天编号 chatCode', chatValue, MESSAGE20_MIN_CHAT, MESSAGE20_MAX_CHAT);

  const parts = parseDateTimeInput(dateTime);
  if (parts.year < 2000 || parts.year > 2099) {
    throw new Message20Error(`年份 ${parts.year} 超出范围：编号只保存年份后两位，仅支持 2000–2099`);
  }
  const clockError = wallClockError(parts);
  if (clockError !== null) throw new Message20Error(`日期时间无效：${clockError}`);

  return (
    Number(floorValue).toString(16).toUpperCase().padStart(4, '0') +
    timeDigitsOf(parts) +
    Number(chatValue).toString(16).toUpperCase().padStart(4, '0')
  );
}

/**
 * 解析并校验 20 位消息编号。非法编号（长度不对、含小写、楼层 0000、聊天编号 0000、
 * 日期/时间不存在等）一律返回 null，不抛错。
 */
// 新消息使用 YYYYMMDDHHmmssSS，SS 为百分秒。会话编号独立保存在记录及块头。
export function encodePhoneId(date: Date, floor: number, role: number): string {
  assertIntegerInRange('role', role, 0, 0xffff);
  const base = encodeMessageId20(date, floor, 1);
  return base.slice(0,4) + '20' + base.slice(4,16) +
    String(Math.floor(date.getMilliseconds()/10)).padStart(2,'0') +
    role.toString(16).toUpperCase().padStart(4,'0');
}

export function decodeMessageId20(id: string): DecodedMessageId20 | null {
  if (typeof id !== 'string') return null;
  if (/^[0-9A-F]{4}20[0-9]{14}[0-9A-F]{4}$/.test(id)) {
    const parsed = decodeMessageId20(id.slice(0,4) + id.slice(6,18) + '0001');
    return parsed && { ...parsed, id, chatHex: '', chatCode: 0, roleCode: parseInt(id.slice(-4),16) };
  }
  const match = MESSAGE20_RE.exec(id);
  if (!match) return null;

  const floorHex = match[1]!;
  const floor = parseInt(floorHex, 16);
  if (floor < MESSAGE20_MIN_FLOOR) return null;
  const chatHex = match[8]!;
  const chatCode = parseInt(chatHex, 16);
  if (chatCode < MESSAGE20_MIN_CHAT) return null;

  const parts = wallClockFromDigits(match[2]! + match[3]! + match[4]! + match[5]! + match[6]! + match[7]!);
  if (wallClockError(parts) !== null) return null;

  return {
    id,
    floor,
    floorHex,
    chatHex,
    chatCode,
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
    dateTime: fullDateTimeOf(parts),
    time: displayTimeOf(parts),
  };
}

/** 判断任意值是否为合法的 20 位消息编号（类型守卫）。 */
export function isValidMessageId20(id: unknown): id is string {
  return typeof id === 'string' && decodeMessageId20(id) !== null;
}

/**
 * 从 20 位编号的 12 位时间数字与目标日期（'YYYY-MM-DD' 或 Date）合成完整 Date 基准：
 * 日期取调用方给定的楼层日期（send_date），时间取编号里的时分秒。
 */
export function message20DatePartsOfId(id: string): { dateDigits: string; hour: number; minute: number; second: number } | null {
  const decoded = decodeMessageId20(id);
  if (decoded === null) return null;
  return {
    dateDigits: `${pad2(decoded.year % 100)}${pad2(decoded.month)}${pad2(decoded.day)}`,
    hour: decoded.hour,
    minute: decoded.minute,
    second: decoded.second,
  };
}

// ---------------------------------------------------------------------------
// phone_ 标签协议：抽取 / 隐藏
// ---------------------------------------------------------------------------

/** 一个 phone_ 块（只含解析层关心的字段；数据如何消费由调用方决定）。 */
export interface PhoneTagBlock {
  /** 标签名（小写，如 phone_message、phone_forum）。 */
  tag: string;
  /** 去掉 phone_ 前缀的模块名（message、forum、…）。 */
  moduleName: string;
  /** 块正文（不含外层标签，已去掉围栏）；原样字符串。 */
  body: string;
  /** 原始整块（含标签）。 */
  raw: string;
  /** 整块在源文本中的起点偏移。 */
  start: number;
  /** 整块在源文本中的终点偏移（不含）。 */
  end: number;
  /** 稳定内容指纹（同名同内容的块指纹一致）。 */
  hash: string;
}

/** FNV-1a 32-bit（与 app-content.ts 的 stableContentHash 保持一致）。 */
export function stableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

const PHONE_TAG_OPEN_RE = /<((?:phone_)[a-z0-9_]+)\s*>/gi;
const CODE_FENCE_RE = /```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`/g;

interface CodeRange {
  start: number;
  end: number;
}

function collectCodeRanges(text: string): CodeRange[] {
  const ranges: CodeRange[] = [];
  for (const match of text.matchAll(CODE_FENCE_RE)) {
    if (typeof match.index !== 'number') continue;
    ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  return ranges;
}

function inRanges(position: number, ranges: readonly CodeRange[]): boolean {
  return ranges.some(range => position >= range.start && position < range.end);
}

/** 去掉 AI 可能包的 markdown 围栏（```json … ``` 等）。 */
function stripCodeFence(body: string): string {
  const trimmed = body.trim();
  const fenced = trimmed.match(/^```(?:json|yaml|yml)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1]!.trim() : trimmed;
}

/** 抽取文本里的全部 `phone_` 块（跳过代码围栏），按出现顺序返回。
 * - 只认闭合标签；未闭合的残片忽略；
 * - 未知 `phone_` 标签照常返回（调用方按需忽略捕获、隐藏时剥掉）；
 * - 嵌套同名块不支持（AI 不会写；解析取最短闭合，与旧 app-content 行为一致）。
 * - 指纹：JSON 可解析时用重新序列化的规范化结果（排版差异不影响指纹）；否则用压平原文。
 */
export function extractPhoneBlocks(text: string): PhoneTagBlock[] {
  const source = typeof text === 'string' ? text : '';
  if (!source || !/<phone_[a-z0-9_]+\s*>/i.test(source)) return [];

  const codeRanges = collectCodeRanges(source);
  const blocks: PhoneTagBlock[] = [];
  const re = /<((?:phone_)[a-z0-9_]+)\s*>([\s\S]*?)<\/\1\s*>/gi;
  for (const match of source.matchAll(re)) {
    if (typeof match.index !== 'number') continue;
    const tag = match[1]!.toLowerCase();
    const start = match.index;
    const end = match.index + match[0].length;
    if (inRanges(start, codeRanges)) continue;
    const body = stripCodeFence(match[2] ?? '');
    let canonical: string;
    try {
      const parsed: unknown = JSON.parse(body);
      canonical = JSON.stringify(parsed);
    } catch {
      canonical = body.replace(/\s+/g, ' ').trim();
    }
    blocks.push({
      tag,
      moduleName: tag.slice('phone_'.length),
      body,
      raw: match[0],
      start,
      end,
      hash: stableHash(`${tag}|${canonical}`),
    });
  }
  return blocks;
}

/**
 * 把文本里的全部 `phone_` 块（含未知标签）整块移除，其余内容一个字不动。
 * 用于提示词组装的最后一步（隐藏手机块，AI 看不到历史块；见 V0.2 §3）。
 * 代码围栏里的标签不处理；剥离后收缩多余空行（保留至多一个空行）。
 */
export function stripPhoneBlocks(text: string): string {
  const source = typeof text === 'string' ? text : '';
  if (!source || !/<phone_[a-z0-9_]+\s*>/i.test(source)) return source;

  const codeRanges = collectCodeRanges(source);
  const spans: Array<{ start: number; end: number }> = [];
  const re = /<(?:phone_)[a-z0-9_]+\s*>([\s\S]*?)<\/(?:phone_)[a-z0-9_]+\s*>/gi;
  for (const match of source.matchAll(re)) {
    if (typeof match.index !== 'number') continue;
    const start = match.index;
    const end = match.index + match[0].length;
    if (inRanges(start, codeRanges)) continue;
    spans.push({ start, end });
  }
  if (spans.length === 0) return source;

  let output = '';
  let cursor = 0;
  for (const span of spans) {
    if (span.start < cursor) continue;
    output += source.slice(cursor, span.start);
    cursor = span.end;
  }
  output += source.slice(cursor);
  // 收缩剥块留下的多余空行（保留段落结构，不把普通正文粘成一行）。
  output = output.replace(/\n{3,}/g, '\n\n');
  return output;
}

// ---------------------------------------------------------------------------
// `<phone_message>` 行格式
// ---------------------------------------------------------------------------

/** phone_message 块头行解析结果。 */
export interface ParsedPhoneMessageHeader {
  /** 'private' = 私聊；'group' = 群聊；'peek' = 偷看视角（主视角非 00 且 00 不在参与者里）。 */
  kind: 'private' | 'group' | 'peek';
  /** 头行原文写法：'私聊' | '群聊'。 */
  headWord: '私聊' | '群聊';
  /**
   * 聊天编号：'新'（新建聊天）、4 位大写十六进制或 ''（头行写的是名字，见 nameToken）。
   */
  chatCode: string;
  /** 头行写的是新聊天（`私聊:新` / `群聊:新`）。 */
  isNew: boolean;
  /** 头行写的会话名（`私聊:月月` 的「月月」）；头行写编号时为空串。 */
  nameToken: string;
  /** 主视角序号（2 位十六进制字符串，默认 '00'）。 */
  perspective: string;
  /** 头行时间 'HH:mm'（AI 必写）。 */
  time: string;
  /** 新建私聊的网名（`名字:<网名>`）；非新建为 null。 */
  newName: string | null;
  /** 新建群聊的群名（`群名:<群名>`）；非新建为 null。 */
  newGroupName: string | null;
  /** 新建群聊的成员列表（`成员:<序号或名字,…>`，名字优先；没有则空数组）。 */
  newMembers: string[];
  /** 头行原始文本。 */
  raw: string;
}

/** phone_message 块里的一条消息行。 */
export interface ParsedPhoneMessageRow {
  /** 发送者序号（2 位十六进制字符串；名字行解析时为 ''，见 senderName）。 */
  seq: string;
  /** 发送者名字（`月月:正文` 这类名字行）；序号行为 null。 */
  senderName: string | null;
  /**
   * 行内自带的时间（V1.12：`月月:[2026-06-01 15:02:31]正文`），规范化为
   * 'YYYY-MM-DD HH:mm:ss'；行内没写时间（旧格式）为 null（用头行时间 + 行序顺延）。
   */
  datetime: string | null;
  /** 正文（含 `[标记]` 前缀、`@20位编号` 引用与 `@网名`；原样保留）。 */
  text: string;
  /**
   * 头行之后的物理行偏移（1 开始；名字/群名/成员等 meta 行也占位）。
   * 写回编号时按 `块内行号 = 头行物理行 + line` 定位。
   */
  line: number;
  /** 头行之后的原始行文本。 */
  raw: string;
  /**
   * 行首已写回的 20 位编号（插件编号阶段写进正文；后续扫描以它为准、不再重算）。
   * 没有（AI 首次输出）为 null。写回格式：`20位编号 序号:正文`。
   */
  fixedId: string | null;
}

/** 解析 `<phone_message>` 块的结果。 */
export interface ParsedPhoneMessageBlockData {
  header: ParsedPhoneMessageHeader | null;
  rows: ParsedPhoneMessageRow[];
  /** 头行无效时的原因（供 onIssue / 调试）。 */
  headerError: string | null;
}

/** 头行：`私聊:<对方网名|编号|新> 时间:HH:mm`（各键值对顺序不敏感；主视角/时间可省，默认 00）。 */
const MESSAGE_HEADER_RE =
  /^(私聊|群聊)\s*[:：]\s*(\S+)(?:\s+(.*))?$/;
const HEADER_KV_RE = /(主视角|时间|名字|群名|成员)\s*[:：]\s*([^\s]+(?:\s*,\s*[^\s]+)*)/g;
/** 消息行：`序号:正文`（2 位十六进制；旧格式兼容）。 */
const ROW_RE = /^([0-9A-Fa-f]{1,2})\s*[:：]\s*(.*)$/;
/** 名字消息行：`名字:正文`（名字不含冒号、最长 20 字；在序号行不匹配时兜底）。 */
const NAME_ROW_RE = /^([^:：]{1,20})\s*[:：]\s*(.*)$/;
/**
 * 行首时间（V1.12）：`[2026-06-01 15:02:31]` / `[2026-06-01 15:02]`（方括号必须成对，
 * 日期可选（缺省用头行/楼层日期）；从正文开头摘掉后剩余部分才是正文）。
 */
const ROW_TIME_RE = /^\[\s*(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*\]\s*/;

/**
 * 从正文开头摘掉行内时间（V1.12）：`[2026-06-01 15:02:31]正文` →
 * `{ datetime: 'YYYY-MM-DD HH:mm:ss', text }`；行首没有合法的方括号时间时
 * 返回 `{ datetime: null, text: 原文 }`。
 */
function extractRowTime(rawText: string): { datetime: string | null; text: string } {
  const match = ROW_TIME_RE.exec(rawText);
  if (match === null) return { datetime: null, text: rawText };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = match[4] !== undefined ? Number(match[4]) : 0;
  const minute = match[5] !== undefined ? Number(match[5]) : 0;
  const second = match[6] !== undefined ? Number(match[6]) : 0;
  if (
    month < 1 || month > 12 || day < 1 || day > 31 ||
    hour > 23 || minute > 59 || second > 59
  ) return { datetime: null, text: rawText };
  const datetime =
    `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ` +
    `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
  return { datetime, text: rawText.slice(match[0].length).trim() };
}
/** 已写回编号的消息行：`20位编号 序号:正文`（编号固定阶段由插件写入正文）。 */
/** V1.11 起行首编号后也允许写名字（`20位编号 月月:正文`），两处都收。 */
const FIXED_ROW_RE = /^((?:[0-9A-F]{24}|[0-9A-F]{20}))\s+([^:：]{1,20}?)\s*[:：]\s*(.*)$/;

function normalizeHexToken(value: string, width: number): string | null {
  if (!/^[0-9A-Fa-f]+$/.test(value)) return null;
  const num = parseInt(value, 16);
  if (Number.isNaN(num)) return null;
  const max = width === 2 ? MAX_SEQ : MESSAGE20_MAX_CHAT;
  if (num > max) return null;
  return num.toString(16).toUpperCase().padStart(width, '0');
}

/** 头行后的元信息行：`名字:<网名>` / `群名:<群名>` / `成员:<序号,…>`（新聊天用，不占消息行序）。 */
const META_ROW_RE = /^(名字|群名|成员)\s*[:：]\s*(.*)$/;

/**
 * 解析 `<phone_message>` 块正文（不含外层标签）。
 * 永不抛错；头行无效时 headerError 带原因、rows 为空；普通正文行原样忽略。
 * 名字/群名/成员可在头行键值对里，也可独立成行写在头行之后（常见 AI 写法，两种都收）。
 */
export function parsePhoneMessageBlock(body: string): ParsedPhoneMessageBlockData {
  const result: ParsedPhoneMessageBlockData = { header: null, rows: [], headerError: null };
  const source = typeof body === 'string' ? body : '';
  const lines = source.split(/\r\n|\r|\n/).map(line => line.trim()).filter(line => line !== '');

  let headerRaw: string | null = null;
  const metaRows: Array<{ key: string; value: string }> = [];
  /** 头行之后已扫过的正文行数（含 meta 行 / 空行 / 非消息行），用于定位写回时的物理行号。 */
  let bodyLineOffset = 0;
  for (const line of lines) {
    if (headerRaw === null) {
      if (MESSAGE_HEADER_RE.test(line)) {
        headerRaw = line;
      }
      // 头行之前的普通正文（少见）原样忽略。
      continue;
    }
    // 新聊天的元信息行（名字/群名/成员）不占消息行序，但占物理行偏移。
    const meta = META_ROW_RE.exec(line);
    if (meta !== null) {
      metaRows.push({ key: meta[1]!, value: meta[2]!.trim() });
      bodyLineOffset += 1;
      continue;
    }
    const fixedMatch = FIXED_ROW_RE.exec(line);
    if (fixedMatch !== null) {
      // 已写回编号的行：编号原样接受（decode 校验），不再重算。
      // 行首编号后面可能是序号（旧写回）或名字（新写回）；两者都接受。
      bodyLineOffset += 1;
      const fixedId = fixedMatch[1]!;
      const seq = normalizeHexToken(fixedMatch[2]!, 2);
      const senderName = seq !== null ? null : (fixedMatch[2] ?? '').trim();
      const timed = extractRowTime((fixedMatch[3] ?? '').trim());
      const text = timed.text;
      if ((seq === null && senderName === '') || text === '' || !isValidMessageId20(fixedId)) continue;
      result.rows.push({ seq: seq ?? '', senderName, datetime: timed.datetime, text, line: bodyLineOffset, raw: line, fixedId });
      continue;
    }
    const seqRow = ROW_RE.exec(line);
    if (seqRow !== null) {
      // 序号行（旧格式）：`序号:正文`。
      bodyLineOffset += 1;
      const seq = normalizeHexToken(seqRow[1]!, 2);
      const timed = extractRowTime((seqRow[2] ?? '').trim());
      const text = timed.text;
      if (seq === null || text === '') continue;
      result.rows.push({ seq, senderName: null, datetime: timed.datetime, text, line: bodyLineOffset, raw: line, fixedId: null });
      continue;
    }
    // 名字行（新格式）：`月月:正文`。名字不能是元信息键，也不能是会话头（私聊/群聊/偷看
    // 开头的行按约定是下一个会话的头行，不当消息行）；空正文跳过。
    bodyLineOffset += 1;
    const nameRow = NAME_ROW_RE.exec(line);
    if (nameRow !== null) {
      const senderName = nameRow[1]!.trim();
      const timed = extractRowTime(nameRow[2]!.trim());
      const rowText = timed.text;
      if (senderName !== '' && !/^(?:时间|名字|群名|成员|主视角|私聊|群聊|偷看)$/.test(senderName) && rowText !== '') {
        result.rows.push({ seq: '', senderName, datetime: timed.datetime, text: rowText, line: bodyLineOffset, raw: line, fixedId: null });
      }
    }
  }

  if (headerRaw === null) {
    result.headerError = '缺少头行（应为「私聊:对方网名 时间:HH:mm」或「私聊:编号 主视角:序号 时间:HH:mm」）';
    return result;
  }

  const headerMatch = MESSAGE_HEADER_RE.exec(headerRaw);
  if (headerMatch === null) {
    result.headerError = '头行格式无效';
    return result;
  }

  const headWord = headerMatch[1] as '私聊' | '群聊';
  const chatToken = headerMatch[2]!.trim();
  const rest = headerMatch[3] ?? '';

  const parsed: ParsedPhoneMessageHeader = {
    kind: headWord === '私聊' ? 'private' : 'group',
    headWord,
    chatCode: chatToken,
    isNew: false,
    nameToken: '',
    perspective: '00',
    time: '',
    newName: null,
    newGroupName: null,
    newMembers: [],
    raw: headerRaw,
  };

  const chatLower = chatToken.toLowerCase();
  if (chatToken === '新' || chatLower === 'new') {
    parsed.isNew = true;
    parsed.chatCode = '新';
  } else {
    const normalized = normalizeHexToken(chatToken, 4);
    if (normalized !== null && parseInt(normalized, 16) !== MESSAGE20_RESERVED_CHAT) {
      parsed.chatCode = normalized;
    } else {
      // 不是编号：当作会话名（V1.11 起头行写名字）。名字不能只是 1–4 位纯十六进制
      // 数字以外的纯数字（如「12345」）也不当编号硬卡——一律按名字处理。
      parsed.nameToken = chatToken;
      parsed.chatCode = '';
    }
  }

  let time: string | null = null;
  for (const kv of rest.matchAll(HEADER_KV_RE)) {
    const key = kv[1]!;
    const value = kv[2]!.trim();
    if (key === '主视角') {
      const seq = normalizeHexToken(value, 2);
      if (seq === null) {
        result.header = parsed;
        result.headerError = `主视角序号无效（应为 2 位十六进制）：${value}`;
        return result;
      }
      parsed.perspective = seq;
    } else if (key === '时间') {
      const timeMatch = /^(\d{1,2})\s*[:：]\s*(\d{2})$/.exec(value);
      if (timeMatch === null) {
        result.header = parsed;
        result.headerError = `时间无效（应为 HH:mm）：${value}`;
        return result;
      }
      const hour = Number(timeMatch[1]);
      const minute = Number(timeMatch[2]);
      if (hour > 23 || minute > 59) {
        result.header = parsed;
        result.headerError = `时间无效（小时 0–23、分钟 0–59）：${value}`;
        return result;
      }
      time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    } else if (key === '名字') {
      parsed.newName = value;
    } else if (key === '群名') {
      parsed.newGroupName = value;
  } else if (key === '成员') {
      parsed.newMembers = value
        .split(/[,，]/)
        .map(item => item.trim())
        .filter(item => item !== '')
        // 成员可以是序号（旧格式）或名字（新格式）；原样保留，由派生层解析。
        .map(item => item);
    }
  }

  // 头行之后的独立元信息行（名字/群名/成员）：与头行键值对等价；独立行优先（更靠近使用处）。
  for (const meta of metaRows) {
    if (meta.key === '名字') {
      parsed.newName = meta.value;
    } else if (meta.key === '群名') {
      parsed.newGroupName = meta.value;
    } else if (meta.key === '成员') {
      parsed.newMembers = meta.value
        .split(/[,，]/)
        .map(item => item.trim())
        .filter(item => item !== '')
        // 成员可以是序号（旧格式）或名字（新格式）；原样保留，由派生层解析。
        .map(item => item);
    }
  }

  // V1.12：头行时间可省——每条消息行自带 [YYYY-MM-DD HH:mm:ss] 时即可；两处都没有才报错。
  if (time === null && !result.rows.some(row => row.datetime !== null)) {
    result.header = parsed;
    result.headerError = '头行缺少时间（时间:HH:mm），且消息行没有行内时间（[YYYY-MM-DD HH:mm:ss]）';
    return result;
  }
  parsed.time = time ?? '';

  // 偷看视角：主视角不是 00 且 00 不在本块参与者里（只对序号行判断；名字行不做偷看推断）。
  const participants = new Set<string>([parsed.perspective, ...result.rows.filter(row => row.seq !== '').map(row => row.seq)]);
  if (parsed.perspective !== '00' && result.rows.some(row => row.seq !== '') && !participants.has('00')) {
    parsed.kind = 'peek';
  } else if (parsed.kind === 'group') {
    parsed.kind = 'group';
  } else {
    parsed.kind = 'private';
  }

  result.header = parsed;
  return result;
}

// ---------------------------------------------------------------------------
// 同块同分钟顺延秒：把头行时间 + 行序换算成唯一墙上时间
// ---------------------------------------------------------------------------

/** 日期部分：'YYYY-MM-DD'（也容忍 YYYY/MM/DD）。 */
const DATE_ONLY_RE = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

/**
 * 头行时间 HH:mm + 行内序号（0 开始）→ 墙上时间 parts。
 * 行序满 60 条时分钟 +1 继续顺延（极端情况），日期由调用方给定
 * （'YYYY-MM-DD'、完整 'YYYY-MM-DD HH:mm[:ss]' 或 Date；只取日期部分）。
 */
export function blockTimeWithSequence(
  time: string,
  rowPosition: number,
  date: Message20DateInput,
): WallClockParts {
  const match = /^(\d{1,2})\s*[:：]\s*(\d{2})$/.exec(time.trim());
  if (match === null) throw new Message20Error(`时间无效（应为 HH:mm）：${time}`);
  let base: WallClockParts;
  if (date instanceof Date) {
    base = parseDateTimeInput(date);
  } else if (typeof date === 'string' && DATE_ONLY_RE.exec(date.trim()) !== null) {
    const dateMatch = DATE_ONLY_RE.exec(date.trim())!;
    base = { year: Number(dateMatch[1]), month: Number(dateMatch[2]), day: Number(dateMatch[3]), hour: 0, minute: 0, second: 0 };
  } else {
    base = parseDateTimeInput(date);
  }
  const dayBase = { year: base.year, month: base.month, day: base.day };
  let hour = Number(match[1]);
  let minute = Number(match[2]);
  let offset = Number.isFinite(rowPosition) ? Math.max(Math.floor(rowPosition), 0) : 0;
  minute += Math.floor(offset / MESSAGE20_MAX_ROWS_PER_MINUTE);
  offset %= MESSAGE20_MAX_ROWS_PER_MINUTE;
  const second = offset;
  // 用真实日历运算：分钟/小时溢出（23:59 + 60 行等极端情况）自然滚到下一天。
  const rolled = new Date(dayBase.year, dayBase.month - 1, dayBase.day, hour, minute, second);
  if (Number.isNaN(rolled.getTime())) {
    throw new Message20Error(`顺延后的时间无效：${dayBase.year}-${dayBase.month}-${dayBase.day} ${hour}:${minute}:${second}`);
  }
  const parts: WallClockParts = {
    year: rolled.getFullYear(),
    month: rolled.getMonth() + 1,
    day: rolled.getDate(),
    hour: rolled.getHours(),
    minute: rolled.getMinutes(),
    second: rolled.getSeconds(),
  };
  const clockError = wallClockError(parts);
  if (clockError !== null) throw new Message20Error(`顺延后的时间无效：${clockError}`);
  return parts;
}

/** 导出给调用方做「头行时间 vs 编号时间」一致性展示。 */
export function timeDigitsOfParts(parts: WallClockParts): string {
  return timeDigitsOf(parts);
}
