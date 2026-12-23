/**
 * 小手机 2 · 18 位消息编号（纯逻辑，不依赖 Vue / DOM / 酒馆 API）
 *
 * 结构（总长 18，全部大写）：
 *
 *   0001            4 位十六进制楼层号（第 1 层 = 0001，第 16 层 = 0010，最大 FFFF）
 *   250905213400    12 位十进制时间 YYMMDDHHMMSS（年份只取后两位）
 *   01              2 位十六进制角色编码（00 = 我，01..FF = 角色）
 *
 * 示例：第 1 层、2025-09-05 21:34:00、角色 01 → 000125090521340001
 *
 * 约定：
 * - 编号里只保存年份后两位，反解时统一按 2000–2099 解释（00 → 2000，99 → 2099）。
 * - 时间是“墙上时间”，不带时区；与手机里显示的时间一致，不做 UTC 换算。
 * - 楼层号从 1 开始，0000 不是有效楼层。
 * - `Date` 入参按运行环境的本地时间取年月日时分秒。
 * - 编码时非法输入抛 `MessageIdError`；解码时非法输入返回 `null`（不抛错）。
 */

/** 编号总长度。 */
export const MESSAGE_ID_LENGTH = 18;
/** 楼层号十六进制位数。 */
export const MESSAGE_ID_FLOOR_HEX_LENGTH = 4;
/** 时间十进制位数（YYMMDDHHMMSS）。 */
export const MESSAGE_ID_TIME_LENGTH = 12;
/** 角色编码十六进制位数。 */
export const MESSAGE_ID_ROLE_HEX_LENGTH = 2;

/** 最小楼层号（第 1 层）。 */
export const MIN_FLOOR = 1;
/** 最大楼层号（FFFF 十六进制）。 */
export const MAX_FLOOR = 0xffff;
/** 最小角色编码（00，预留给“我”）。 */
export const MIN_ROLE_CODE = 0x00;
/** 最大角色编码（FF）。 */
export const MAX_ROLE_CODE = 0xff;
/** 预留给“我”的角色编码。 */
export const SELF_ROLE_CODE = 0x00;
/** 两位年份对应的世纪起点：YY + 2000。 */
export const MESSAGE_ID_YEAR_BASE = 2000;
/** 两位年份能表示的最大年份。 */
export const MESSAGE_ID_YEAR_MAX = 2099;

/** 编码时可接受的日期时间：字符串（YYYY-MM-DD HH:mm[:ss] 等）或 Date。 */
export type MessageIdDateInput = string | Date;

/** `encodeMessageId` 的对象入参形式。 */
export interface EncodeMessageIdInput {
  /** 墙上时间：'2025-09-05 21:34:00' / '2025-09-05T21:34:00' / '2025/09/05 21:34' / Date。 */
  dateTime: MessageIdDateInput;
  /** 楼层号，整数 1–65535；按十六进制写入 4 位。 */
  floor: number;
  /** 角色编码，整数 0–255；按十六进制写入 2 位（00 = 我，01–FF = 角色）。 */
  roleCode: number;
}

/** `decodeMessageId` 的解析结果。 */
export interface DecodedMessageId {
  /** 规范化后的 18 位编号（与输入完全一致，全大写）。 */
  id: string;
  /** 楼层号（十进制数值）。 */
  floor: number;
  /** 4 位大写十六进制楼层号。 */
  floorHex: string;
  /** 完整年份（2000–2099）。 */
  year: number;
  /** 月（1–12）。 */
  month: number;
  /** 日（1–31，已按月份与闰年校验）。 */
  day: number;
  /** 时（0–23）。 */
  hour: number;
  /** 分（0–59）。 */
  minute: number;
  /** 秒（0–59）。 */
  second: number;
  /** 完整时间：'YYYY-MM-DD HH:mm:ss'。 */
  dateTime: string;
  /**
   * 手机里显示的时间：秒为 0 时是 'HH:mm'，秒非 0 时是 'HH:mm:ss'。
   * 与编号里的时、分、秒严格一致，也是格式化消息时写出的时间。
   */
  time: string;
  /** 角色编码（0–255）。 */
  roleCode: number;
  /** 2 位大写十六进制角色编码。 */
  roleHex: string;
  /** 是否为“我”（roleCode === 00）。 */
  isSelf: boolean;
}

/** 编号编码/校验失败时抛出的错误。 */
export class MessageIdError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MessageIdError';
  }
}

interface WallClockParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** 输入日期时间字符串支持的写法（已 trim 后匹配）；秒可省略（按 00 处理）。 */
const DATE_TIME_INPUT_RE =
  /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2})[:：](\d{1,2})(?:[:：](\d{1,2}))?$/;

/** 编号严格结构：4 位大写 hex 楼层 + 12 位十进制时间 + 2 位大写 hex 角色。 */
const MESSAGE_ID_RE =
  /^([0-9A-F]{4})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9]{2})([0-9A-F]{2})$/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** 指定年月的天数；月份非法时返回 0。 */
function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return isLeapYear(year) ? 29 : 28;
    default:
      return 0;
  }
}

/** 返回墙上时间的错误描述；合法时返回 null。 */
function wallClockError(parts: WallClockParts): string | null {
  if (parts.month < 1 || parts.month > 12) {
    return `月份 ${parts.month} 无效（应为 01–12）`;
  }
  if (parts.day < 1 || parts.day > daysInMonth(parts.year, parts.month)) {
    return `${parts.year} 年 ${pad2(parts.month)} 月没有 ${parts.day} 日`;
  }
  if (parts.hour < 0 || parts.hour > 23) {
    return `小时 ${parts.hour} 无效（应为 00–23）`;
  }
  if (parts.minute < 0 || parts.minute > 59) {
    return `分钟 ${parts.minute} 无效（应为 00–59）`;
  }
  if (parts.second < 0 || parts.second > 59) {
    return `秒 ${parts.second} 无效（应为 00–59）`;
  }
  return null;
}

function assertIntegerInRange(label: string, value: unknown, min: number, max: number): asserts value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new MessageIdError(`${label} 必须是整数，收到：${String(value)}`);
  }
  if (value < min || value > max) {
    throw new MessageIdError(`${label} 超出范围：${value}（允许 ${min}–${max}）`);
  }
}

function parseDateTimeInput(input: MessageIdDateInput): WallClockParts {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      throw new MessageIdError('日期时间无效：Invalid Date');
    }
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
    throw new MessageIdError(`日期时间必须是字符串或 Date，收到：${typeof input}`);
  }
  const raw = input.trim();
  const match = DATE_TIME_INPUT_RE.exec(raw);
  if (!match) {
    throw new MessageIdError(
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

/**
 * 把墙上时间、楼层号、角色编码编码成 18 位消息编号。
 *
 * 可传位置参数，也可传对象：
 *   encodeMessageId('2025-09-05 21:34:00', 1, 1)
 *   encodeMessageId({ dateTime: '2025-09-05 21:34:00', floor: 1, roleCode: 1 })
 *
 * @throws {MessageIdError} 日期时间非法、年份不在 2000–2099、楼层不在 1–65535、
 *   角色编码不在 0–255、或不是整数时抛出（带具体原因）。
 */
export function encodeMessageId(dateTime: MessageIdDateInput, floor: number, roleCode: number): string;
export function encodeMessageId(input: EncodeMessageIdInput): string;
export function encodeMessageId(
  inputOrDateTime: MessageIdDateInput | EncodeMessageIdInput,
  floor?: number,
  roleCode?: number,
): string {
  let dateTime: MessageIdDateInput;
  let floorValue: unknown;
  let roleValue: unknown;

  if (
    typeof inputOrDateTime === 'object' &&
    inputOrDateTime !== null &&
    !(inputOrDateTime instanceof Date)
  ) {
    dateTime = inputOrDateTime.dateTime;
    floorValue = inputOrDateTime.floor;
    roleValue = inputOrDateTime.roleCode;
  } else {
    dateTime = inputOrDateTime;
    floorValue = floor;
    roleValue = roleCode;
  }

  assertIntegerInRange('楼层号 floor', floorValue, MIN_FLOOR, MAX_FLOOR);
  assertIntegerInRange('角色编码 roleCode', roleValue, MIN_ROLE_CODE, MAX_ROLE_CODE);

  const parts = parseDateTimeInput(dateTime);

  if (parts.year < MESSAGE_ID_YEAR_BASE || parts.year > MESSAGE_ID_YEAR_MAX) {
    throw new MessageIdError(
      `年份 ${parts.year} 超出范围：消息编号只保存年份后两位，仅支持 ${MESSAGE_ID_YEAR_BASE}–${MESSAGE_ID_YEAR_MAX}`,
    );
  }

  const clockError = wallClockError(parts);
  if (clockError !== null) {
    throw new MessageIdError(`日期时间无效：${clockError}`);
  }

  const floorHex = floorValue.toString(16).toUpperCase().padStart(MESSAGE_ID_FLOOR_HEX_LENGTH, '0');
  const roleHex = roleValue.toString(16).toUpperCase().padStart(MESSAGE_ID_ROLE_HEX_LENGTH, '0');
  const timeDigits =
    pad2(parts.year % 100) +
    pad2(parts.month) +
    pad2(parts.day) +
    pad2(parts.hour) +
    pad2(parts.minute) +
    pad2(parts.second);

  return `${floorHex}${timeDigits}${roleHex}`;
}

/**
 * 解析并校验 18 位消息编号。
 *
 * 非法编号（长度不对、含小写字母、非十六进制字符、楼层 0000、日期/时间不存在等）
 * 一律返回 `null`，不抛错。校验通过时返回编号携带的全部字段。
 */
export function decodeMessageId(id: string): DecodedMessageId | null {
  if (typeof id !== 'string') {
    return null;
  }

  const match = MESSAGE_ID_RE.exec(id);
  if (!match) {
    return null;
  }

  const floorHex = match[1]!;
  const floor = parseInt(floorHex, 16);
  if (floor < MIN_FLOOR) {
    return null;
  }

  const parts: WallClockParts = {
    year: MESSAGE_ID_YEAR_BASE + Number(match[2]),
    month: Number(match[3]),
    day: Number(match[4]),
    hour: Number(match[5]),
    minute: Number(match[6]),
    second: Number(match[7]),
  };

  if (wallClockError(parts) !== null) {
    return null;
  }

  const roleHex = match[8]!;
  const roleCode = parseInt(roleHex, 16);

  const dateTime = `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)} ${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`;
  const time = parts.second === 0
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`;

  return {
    id,
    floor,
    floorHex,
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
    dateTime,
    time,
    roleCode,
    roleHex,
    isSelf: roleCode === SELF_ROLE_CODE,
  };
}

/** 判断任意值是否为合法的 18 位消息编号（类型守卫）。 */
export function isValidMessageId(id: unknown): id is string {
  return typeof id === 'string' && decodeMessageId(id) !== null;
}
