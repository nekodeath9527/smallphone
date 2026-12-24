/**
 * 日历 · AI 日程层纯模型（无 Vue / DOM / 酒馆依赖）。
 *
 * 旧 V6.19 的日历是「整份快照」：`worldEvents / majorEvents / userEvents / characterEvents`
 * 四个数组 + `date/time/weekday`。新版把它规范成统一的 `CalendarEvent[]`，既兼容旧 state，
 * 也兼容 AI 新的 `events` 数组与本地手动创建。
 *
 * 与聊天日历的关系：聊天日历仍由 `view-model.ts` 的 `collectCalendarRecords` 从
 * `state.modules.messages.records` 聚合；这里只负责「日程」这一层，不改消息计数。
 */
import { stableContentHash } from '../../core/app-content';

export type CalendarEventType = 'world' | 'major' | 'user' | 'character';
export type CalendarEventOrigin = 'ai' | 'manual';

export const CALENDAR_EVENT_TYPES: readonly CalendarEventType[] = ['world', 'major', 'user', 'character'];

export interface CalendarEventTypeMeta {
  type: CalendarEventType;
  /** 旧版筛选条：世界 / 大型 / 个人 / 角色 */
  label: string;
  /** 旧版事件徽标：世界事件 / 大型事件 / 用户事件 / 角色事件 */
  fullLabel: string;
  /** 四色事件点（参照旧版 V6.19） */
  color: string;
  /** 浅底徽标背景 */
  soft: string;
  /** 徽标文字色（保证浅底可读） */
  ink: string;
}

export const CALENDAR_EVENT_META: Record<CalendarEventType, CalendarEventTypeMeta> = {
  world: { type: 'world', label: '世界', fullLabel: '世界事件', color: '#ff6b6b', soft: '#ffe1e1', ink: '#b23b3b' },
  major: { type: 'major', label: '大型', fullLabel: '大型事件', color: '#ffb347', soft: '#ffefd4', ink: '#a86412' },
  user: { type: 'user', label: '个人', fullLabel: '用户事件', color: '#8fb8ed', soft: '#e4efff', ink: '#3f6aa8' },
  character: { type: 'character', label: '角色', fullLabel: '角色事件', color: '#ffc8dd', soft: '#ffe8f1', ink: '#a7506d' },
};

export const MAX_EVENT_TITLE = 120;
export const MAX_EVENT_TEXT = 1000;
export const APPLIED_HASH_LIMIT = 300;

export interface CalendarEventSource {
  chatId?: string;
  floor?: number | null;
  messageHash?: string;
  blockHash?: string;
}

export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  /** 统一 `YYYY-MM-DD`；无效日期的旧事件不进入 state。 */
  date: string;
  /** 仅大型/个人/角色事件使用；世界事件强制清空。 */
  startTime: string;
  endTime: string;
  /** 角色事件旧 `time` 字段原样（可能是 `HH:MM` 或 `HH:MM - HH:MM`）；其它类型为备用原始时间。 */
  time: string;
  title: string;
  description: string;
  location: string;
  participants: string;
  character: string;
  thought: string;
  state: string;
  emotion: string;
  notes: string;
  icon: string;
  origin: CalendarEventOrigin;
  createdAt: number;
  updatedAt: number;
  source?: CalendarEventSource;
}

export interface CalendarEventView extends CalendarEvent {
  typeLabel: string;
  fullTypeLabel: string;
  color: string;
  soft: string;
  ink: string;
  /** 旧版展示口径：world 恒为「全天」，其余按 startTime/endTime 或旧 time。 */
  timeLabel: string;
  /** 旧版可选 `icon` 转成的可展示字形（FontAwesome 类名 → emoji）；无则空串。 */
  iconGlyph: string;
  /** 参与人/地点等供 UI 直接显示的元信息行。 */
  meta: Array<{ key: string; label: string; value: string }>;
}

export interface CalendarState {
  schemaVersion: 1;
  events: CalendarEvent[];
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CalendarEventInput {
  type?: unknown;
  date?: unknown;
  title?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  time?: unknown;
  description?: unknown;
  location?: unknown;
  participants?: unknown;
  character?: unknown;
  thought?: unknown;
  state?: unknown;
  emotion?: unknown;
  notes?: unknown;
  icon?: unknown;
}

export interface CalendarMutationResult {
  state: CalendarState;
  event: CalendarEventView | null;
  error: string | null;
}

export interface CalendarEventViewOptions {
  /** 只保留这些类型；缺省为四类全开。 */
  types?: readonly CalendarEventType[];
}

type UnknownRecord = Record<string, unknown>;
const EVENT_KEYS: readonly CalendarEventType[] = CALENDAR_EVENT_TYPES;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function asMs(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value > 1_000_000_000_000 ? value : value * 1000;
  if (typeof value === 'string' && /^\d{10,}$/.test(value.trim())) {
    const numeric = Number(value.trim());
    return numeric > 1_000_000_000_000 ? numeric : numeric * 1000;
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

/** 任意值 → 展示/文本字段。数组用「、」连接，对象取 name/title/c/content。 */
function textValue(value: unknown, depth = 0): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (Array.isArray(value)) {
    if (depth > 2) return '';
    return value.map(item => textValue(item, depth + 1)).filter(Boolean).join('、');
  }
  if (isRecord(value) && depth <= 2) {
    for (const key of ['name', 'title', 'c', 'content', 'text', 'label', 'value', 'desc']) {
      if (value[key] !== undefined && value[key] !== null) {
        const text = textValue(value[key], depth + 1);
        if (text) return text;
      }
    }
    return Object.values(value).map(item => textValue(item, depth + 1)).filter(Boolean).join('、');
  }
  return '';
}

function pickText(record: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) {
      const text = textValue(record[key]);
      if (text) return text;
    }
  }
  return '';
}

function clip(value: string, max: number): string {
  const chars = Array.from(value);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : value;
}

// ---------------------------------------------------------------------------
// 日期 / 时间
// ---------------------------------------------------------------------------

/** 支持 `YYYY-MM-DD`、`YYYY/M/D`、`YYYY.M.D`、`YYYY年M月D日`（可带星期）与毫秒/秒时间戳。 */
export function normalizeEventDate(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value > 1_000_000_000_000 ? value : value * 1000);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (!text) return '';
  let year = 0;
  let month = 0;
  let day = 0;
  let match = /^(\d{4})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})(?:\b|$)/.exec(text);
  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    match = /^(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日?/.exec(text);
    if (!match) return '';
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  }
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return '';
  if (year < 1900 || year > 2999) return '';
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** `HH:MM`（兼容全角冒号/一位小时）；不合法返回 ''。 */
export function normalizeClockTime(value: unknown): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const text = String(value).trim().replace(/：/g, ':');
  if (!text) return '';
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(text);
  if (!match) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return '';
  return `${pad2(hour)}:${pad2(minute)}`;
}

function normalizeTimeText(value: unknown): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  const text = String(value).trim().replace(/：/g, ':');
  if (!text) return '';
  const range = /^(.+?)\s*(?:-|~|—|–|至)\s*(.+)$/.exec(text);
  if (range) {
    const start = normalizeClockTime(range[1]);
    const end = normalizeClockTime(range[2]);
    if (start || end) return `${start || '?'} - ${end || '?'}`;
    return text;
  }
  return normalizeClockTime(text) || text;
}

function parseTimeRange(value: string): { start: string; end: string } | null {
  const match = /^(\d{1,2}:\d{2})\s*(?:-|~|—|–|至)\s*(\d{1,2}:\d{2})$/.exec(value.replace(/：/g, ':').trim());
  if (!match) return null;
  const start = normalizeClockTime(match[1]);
  const end = normalizeClockTime(match[2]);
  if (!start || !end) return null;
  return { start, end };
}

interface TimeParts {
  startTime: string;
  endTime: string;
  time: string;
}

function composeTimes(type: CalendarEventType, input: UnknownRecord): TimeParts {
  if (type === 'world') return { startTime: '', endTime: '', time: '' };
  const rawStart = normalizeClockTime(input.startTime ?? input.start ?? input.start_time ?? input.from);
  const rawEnd = normalizeClockTime(input.endTime ?? input.end ?? input.end_time ?? input.to);
  const rawTime = normalizeTimeText(input.time ?? input.at ?? input.when);
  let start = rawStart;
  let end = rawEnd;
  if (rawTime) {
    const range = parseTimeRange(rawTime);
    if (range) {
      if (!start) start = range.start;
      if (!end) end = range.end;
    } else if (!start) {
      start = normalizeClockTime(rawTime);
    }
  }
  if (type === 'character') {
    // 角色事件旧口径只有一个 time：有显式 start/end 时以区间为准，否则保留旧 time。
    const label = rawStart || rawEnd
      ? (start && end ? `${start} - ${end}` : (start || end || ''))
      : (rawTime || (start && end ? `${start} - ${end}` : (start || end || '')));
    return { startTime: start, endTime: end, time: label };
  }
  // 大型 / 个人：时间展示用 startTime/endTime；time 只做兜底。
  return { startTime: start, endTime: end, time: rawTime };
}

// ---------------------------------------------------------------------------
// 事件 normalize
// ---------------------------------------------------------------------------

export function normalizeEventType(value: unknown): CalendarEventType | null {
  if (typeof value !== 'string') return null;
  const key = value.trim().toLowerCase().replace(/[\s_-]/g, '');
  switch (key) {
    case 'world':
    case 'worldevent':
    case 'worldevents':
    case 'global':
    case '世界':
      return 'world';
    case 'major':
    case 'majorevent':
    case 'majorevents':
    case 'large':
    case '大型':
      return 'major';
    case 'user':
    case 'userevent':
    case 'userevents':
    case 'personal':
    case 'private':
    case '个人':
    case '用户':
      return 'user';
    case 'character':
    case 'characterevent':
    case 'characterevents':
    case 'char':
    case 'role':
    case '角色':
      return 'character';
    default:
      return null;
  }
}

function resolveRawType(record: UnknownRecord): CalendarEventType | null {
  for (const key of ['type', 'kind', 'category', 'eventType', 'event_type']) {
    const type = normalizeEventType(record[key]);
    if (type) return type;
  }
  return null;
}

export interface NormalizeCalendarEventOptions {
  fallbackType?: CalendarEventType | null;
  fallbackDate?: string;
  origin?: CalendarEventOrigin;
  now?: number;
  source?: CalendarEventSource;
}

/**
 * 单个原始事件 → CalendarEvent；坏数据（无日期/无标题/无类型）返回 null，不抛错。
 * 字段容错：title/name/content、date/day、startTime/endTime/time、location/place、
 * participants/participant/people、character/char/role、thought/monologue、state/status、
 * emotion/mood、notes/note/remark 等。
 */
export function normalizeCalendarEvent(
  raw: unknown,
  options: NormalizeCalendarEventOptions = {},
): CalendarEvent | null {
  if (!isRecord(raw)) return null;
  const type = resolveRawType(raw) ?? options.fallbackType ?? null;
  if (!type) return null;

  const rawDateValue = raw.date ?? raw.day ?? raw.dateKey ?? raw.date_key ?? raw.startDate ?? raw.start_date;
  const hasRawDate = rawDateValue !== undefined && rawDateValue !== null && String(rawDateValue).trim() !== '';
  // 显式写了非法日期（如 2026-02-30）的事件必须丢弃；只有完全没写日期的旧事件才用快照 date 兜底。
  const date = normalizeEventDate(rawDateValue) || (hasRawDate ? '' : normalizeEventDate(options.fallbackDate));
  if (!date) return null;

  const rawContent = pickText(raw, ['content', 'text']);
  let title = pickText(raw, ['title', 'name', 'summary', 'label', 'heading']);
  let description = pickText(raw, ['description', 'desc', 'detail', 'details', 'body', 'summary', 'note', 'notes', 'content', 'text']);
  if (!title) {
    title = rawContent;
    if (description === rawContent) description = '';
  }
  title = clip(title.replace(/\s+/g, ' ').trim(), MAX_EVENT_TITLE);
  if (!title) return null;
  description = clip(description.trim(), MAX_EVENT_TEXT);
  if (description === title) description = '';

  const { startTime, endTime, time } = composeTimes(type, raw);
  const now = finiteNumber(options.now) ?? Date.now();
  const createdAt = asMs(raw.createdAt ?? raw.created_at ?? raw.timestamp) ?? now;
  const updatedAt = asMs(raw.updatedAt ?? raw.updated_at) ?? now;
  const source = options.source ?? (isRecord(raw.source) ? normalizeSource(raw.source) : undefined);
  const rawId = raw.id ?? raw.eventId ?? raw.event_id;
  const id = (typeof rawId === 'string' || typeof rawId === 'number') && String(rawId).trim()
    ? String(rawId).trim()
    : `cal-${type}-${stableContentHash(`${type}|${date}|${title}|${startTime}|${endTime}|${time}`)}`;

  return {
    id,
    type,
    date,
    startTime,
    endTime,
    time,
    title,
    description,
    location: clip(pickText(raw, ['location', 'place', 'venue', 'where', 'address']), MAX_EVENT_TITLE),
    participants: clip(pickText(raw, ['participants', 'participant', 'people', 'members', 'guests', 'attendees']), MAX_EVENT_TEXT),
    character: clip(pickText(raw, ['character', 'char', 'characterName', 'character_name', 'role']), MAX_EVENT_TITLE),
    thought: clip(pickText(raw, ['thought', 'monologue', 'innerThought', 'inner_thought', 'inner', 'innerVoice', 'inner_voice']), MAX_EVENT_TEXT),
    state: clip(pickText(raw, ['state', 'status', 'currentState', 'current_state', 'moodState', 'mood_state']), MAX_EVENT_TEXT),
    emotion: clip(pickText(raw, ['emotion', 'mood', 'feeling', 'feelingText', 'feeling_text']), MAX_EVENT_TITLE),
    notes: clip(pickText(raw, ['notes', 'note', 'remark', 'remarks', 'memo', 'extra', 'comment']), MAX_EVENT_TEXT),
    icon: clip(pickText(raw, ['icon', 'emoji']), 40),
    origin: options.origin ?? (raw.origin === 'manual' ? 'manual' : 'ai'),
    createdAt,
    updatedAt,
    ...(source && Object.keys(source).length > 0 ? { source } : {}),
  };
}

function normalizeSource(raw: UnknownRecord): CalendarEventSource | undefined {
  const source: CalendarEventSource = {};
  if (typeof raw.chatId === 'string' && raw.chatId) source.chatId = raw.chatId;
  if (typeof raw.floor === 'number' && Number.isFinite(raw.floor)) source.floor = Math.floor(raw.floor);
  else if (raw.floor === null) source.floor = null;
  if (typeof raw.messageHash === 'string' && raw.messageHash) source.messageHash = raw.messageHash;
  if (typeof raw.blockHash === 'string' && raw.blockHash) source.blockHash = raw.blockHash;
  return Object.keys(source).length > 0 ? source : undefined;
}

/** 首次使用时的空状态（不写入任何示例日程）。 */
export function createInitialCalendarState(now: number = Date.now()): CalendarState {
  return { schemaVersion: 1, events: [], appliedHashes: [], createdAt: now, updatedAt: now };
}

/** 旧版四数组 / 新 events 数组 / 无状态 → 统一 CalendarState；坏数据只过滤不抛错。 */
export function normalizeCalendarState(raw: unknown, now: number = Date.now()): CalendarState {
  const state: CalendarState = {
    schemaVersion: 1,
    events: [],
    appliedHashes: [],
    createdAt: finiteNumber(now) ?? Date.now(),
    updatedAt: finiteNumber(now) ?? Date.now(),
  };
  if (!isRecord(raw) && !Array.isArray(raw)) return state;

  const source = raw as UnknownRecord;
  const seenHashes = Array.isArray(source.appliedHashes)
    ? source.appliedHashes.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    : [];
  state.appliedHashes = [...new Set(seenHashes)].slice(-APPLIED_HASH_LIMIT);
  state.createdAt = finiteNumber(source.createdAt) ?? state.createdAt;
  state.updatedAt = finiteNumber(source.updatedAt) ?? state.updatedAt;

  const collected: CalendarEvent[] = [];
  const push = (event: CalendarEvent | null) => {
    if (event) collected.push(event);
  };

  if (Array.isArray(raw)) {
    for (const item of raw) {
      push(normalizeCalendarEvent(item, { origin: 'ai', now }));
    }
    state.events = dedupeEvents(collected);
    return state;
  }

  const anchor = normalizeEventDate(source.date ?? source.dateKey ?? source.today ?? source.currentDate) || undefined;
  const legacyKeys: Array<[string, CalendarEventType]> = [
    ['worldEvents', 'world'],
    ['majorEvents', 'major'],
    ['userEvents', 'user'],
    ['characterEvents', 'character'],
  ];
  for (const [key, type] of legacyKeys) {
    const list = source[key];
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      push(normalizeCalendarEvent(item, { fallbackType: type, fallbackDate: anchor, origin: 'ai', now }));
    }
  }
  if (Array.isArray(source.events)) {
    for (const item of source.events) {
      const origin: CalendarEventOrigin = isRecord(item) && item.origin === 'manual' ? 'manual' : 'ai';
      push(normalizeCalendarEvent(item, { fallbackDate: anchor, origin, now }));
    }
  }
  if (Array.isArray(source.schedule)) {
    for (const item of source.schedule) {
      push(normalizeCalendarEvent(item, { fallbackType: 'user', fallbackDate: anchor, origin: 'ai', now }));
    }
  }
  state.events = dedupeEvents(collected);
  return state;
}

/** 同 id 去重（保留后出现的），并按日期/全天/时间稳定排序。 */
function dedupeEvents(events: CalendarEvent[]): CalendarEvent[] {
  const byId = new Map<string, CalendarEvent>();
  for (const event of events) byId.set(event.id, event);
  return [...byId.values()].sort(compareEvents);
}

function timeRank(event: CalendarEvent): string {
  if (event.type === 'world') return '';
  const start = event.startTime || event.time;
  if (start && start !== '全天') return start;
  return '';
}

export function compareEvents(left: CalendarEvent, right: CalendarEvent): number {
  if (left.date !== right.date) return left.date < right.date ? -1 : 1;
  const leftRank = timeRank(left);
  const rightRank = timeRank(right);
  if ((leftRank === '') !== (rightRank === '')) return leftRank === '' ? -1 : 1;
  if (leftRank !== rightRank) return leftRank < rightRank ? -1 : 1;
  if (left.type !== right.type) return CALENDAR_EVENT_TYPES.indexOf(left.type) - CALENDAR_EVENT_TYPES.indexOf(right.type);
  if (left.title !== right.title) return left.title < right.title ? -1 : 1;
  return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
}

// ---------------------------------------------------------------------------
// View selectors
// ---------------------------------------------------------------------------

export function calendarEventTimeLabel(event: Pick<CalendarEvent, 'type' | 'startTime' | 'endTime' | 'time'>): string {
  if (event.type === 'world') return '全天';
  if (event.type === 'character') {
    if (event.time) return event.time;
    if (event.startTime && event.endTime) return `${event.startTime} - ${event.endTime}`;
    return event.startTime || event.endTime || '全天';
  }
  if (event.startTime && event.endTime) return `${event.startTime} - ${event.endTime}`;
  if (event.startTime) return event.startTime;
  if (event.endTime) return `至 ${event.endTime}`;
  return event.time || '全天';
}

/**
 * 旧版事件可选 `icon` 是 FontAwesome 类名（`fas fa-star` 之类），旧 UI 直接 `<i class="fas {icon}">`。
 * 新工程不带 FontAwesome，直接照搬只会空白；这里把常见类名映射成等效 emoji，
 * 其余「短文本/emoji」原样展示，无法展示的返回 ''（不注入 HTML，纯文本）。
 */
const CALENDAR_ICON_GLYPHS: Record<string, string> = {
  'fa-star': '⭐',
  'fa-heart': '❤️',
  'fa-birthday-cake': '🎂',
  'fa-gift': '🎁',
  'fa-calendar': '📅',
  'fa-calendar-check': '🗓️',
  'fa-calendar-day': '📆',
  'fa-clock': '🕐',
  'fa-book': '📖',
  'fa-book-open': '📖',
  'fa-music': '🎵',
  'fa-mug-hot': '☕',
  'fa-coffee': '☕',
  'fa-utensils': '🍽️',
  'fa-cake-candles': '🎂',
  'fa-tree': '🎄',
  'fa-snowflake': '❄️',
  'fa-fire': '🔥',
  'fa-sun': '☀️',
  'fa-moon': '🌙',
  'fa-cloud': '☁️',
  'fa-umbrella': '☔',
  'fa-graduation-cap': '🎓',
  'fa-trophy': '🏆',
  'fa-running': '🏃',
  'fa-basketball': '🏀',
  'fa-palette': '🎨',
  'fa-camera': '📷',
  'fa-plane': '✈️',
  'fa-home': '🏠',
  'fa-school': '🏫',
  'fa-hospital': '🏥',
  'fa-map-marker-alt': '📍',
  'fa-exclamation': '❗',
  'fa-bell': '🔔',
  'fa-flag': '🚩',
  'fa-users': '👥',
  'fa-user': '👤',
  'fa-comments': '💬',
  'fa-envelope': '✉️',
  'fa-mobile-alt': '📱',
};

/** 旧 `icon` 字段 → 可展示的单字符/emoji；无法展示（纯 FA 类名且未收录）返回 ''。 */
export function calendarEventIconGlyph(icon: string): string {
  const raw = typeof icon === 'string' ? icon.trim() : '';
  if (!raw) return '';
  const tokens = raw.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    const key = token.toLowerCase();
    if (key === 'fa' || key === 'fas' || key === 'far' || key === 'fab' || key === 'fa-solid' || key === 'fa-regular' || key === 'fa-brands') continue;
    if (CALENDAR_ICON_GLYPHS[key]) return CALENDAR_ICON_GLYPHS[key]!;
  }
  // 不是 FontAwesome 类名（emoji / 短文本）→ 原样展示；过长或含标记字符则丢弃。
  if (tokens.some(token => /^fa[-:]/.test(token.toLowerCase()))) return '';
  const chars = Array.from(raw);
  if (chars.length > 4) return '';
  return /[<>&"'`\\]/.test(raw) ? '' : raw;
}

export function toCalendarEventView(event: CalendarEvent): CalendarEventView {
  const meta = CALENDAR_EVENT_META[event.type];
  const lines: Array<{ key: string; label: string; value: string }> = [];
  if (event.location) lines.push({ key: 'location', label: '地点', value: event.location });
  if (event.participants) lines.push({ key: 'participants', label: '参与人', value: event.participants });
  if (event.character) lines.push({ key: 'character', label: '关联角色', value: event.character });
  if (event.thought) lines.push({ key: 'thought', label: '内心', value: event.thought });
  if (event.state) lines.push({ key: 'state', label: '状态', value: event.state });
  if (event.emotion) lines.push({ key: 'emotion', label: '情绪', value: event.emotion });
  if (event.notes) lines.push({ key: 'notes', label: '备注', value: event.notes });
  return {
    ...event,
    typeLabel: meta.label,
    fullTypeLabel: meta.fullLabel,
    color: meta.color,
    soft: meta.soft,
    ink: meta.ink,
    timeLabel: calendarEventTimeLabel(event),
    iconGlyph: calendarEventIconGlyph(event.icon),
    meta: lines,
  };
}

/**
 * 读取 state（旧快照或新 state 都行）→ 事件视图列表。
 * 缺省按旧版「日期 → 全天优先 → 时间」升序；`types` 只做事件类型筛选。
 */
export function listCalendarEvents(stateInput: unknown, options: CalendarEventViewOptions = {}): CalendarEventView[] {
  const state = normalizeCalendarState(stateInput);
  // 显式传空数组 = 一类都不显示；缺省 undefined = 四类全开。
  const allowed = options.types ? new Set(options.types) : null;
  return state.events
    .filter(event => (allowed ? allowed.has(event.type) : true))
    .slice()
    .sort(compareEvents)
    .map(toCalendarEventView);
}

/** 按 `YYYY-MM-DD` 分组（保持每组的排序）。 */
export function groupEventsByDate(events: readonly CalendarEventView[]): Record<string, CalendarEventView[]> {
  const result: Record<string, CalendarEventView[]> = {};
  for (const event of events) {
    if (!event.date) continue;
    if (!result[event.date]) result[event.date] = [];
    result[event.date].push(event);
  }
  return result;
}

export function getCalendarEventsForDate(stateInput: unknown, date: string, types?: readonly CalendarEventType[]): CalendarEventView[] {
  const key = normalizeEventDate(date);
  if (!key) return [];
  return listCalendarEvents(stateInput, { types }).filter(event => event.date === key);
}

export function countCalendarEventsByType(events: readonly CalendarEventView[]): Record<CalendarEventType, number> {
  const counts: Record<CalendarEventType, number> = { world: 0, major: 0, user: 0, character: 0 };
  for (const event of events) counts[event.type] += 1;
  return counts;
}

// ---------------------------------------------------------------------------
// 本地动作（纯函数：接收 state，返回新 state）
// ---------------------------------------------------------------------------

function newId(prefix: string): string {
  try {
    const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    const uuid = cryptoObj?.randomUUID?.();
    if (uuid) return `${prefix}-${uuid}`;
  } catch {
    // fall through
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function freshCopy(state: CalendarState): CalendarState {
  return {
    schemaVersion: 1,
    events: state.events.map(event => ({ ...event, ...(event.source ? { source: { ...event.source } } : {}) })),
    appliedHashes: [...state.appliedHashes],
    createdAt: state.createdAt,
    updatedAt: state.updatedAt,
  };
}

/**
 * 本地新建日程。type/date/title 必填；时间口径沿用旧版：
 * world 全天、major/user 存 startTime/endTime、character 存 time（区间由 start/end 合成）。
 */
export function addCalendarEvent(
  stateInput: unknown,
  input: CalendarEventInput,
  now: number = Date.now(),
): CalendarMutationResult {
  const base = freshCopy(normalizeCalendarState(stateInput, now));
  const type = normalizeEventType(input?.type);
  if (!type) return { state: base, event: null, error: '请选择日程类型' };
  const date = normalizeEventDate(input?.date);
  if (!date) return { state: base, event: null, error: '请选择有效的日期' };
  const title = clip(textValue(input?.title).replace(/\s+/g, ' '), MAX_EVENT_TITLE);
  if (!title) return { state: base, event: null, error: '请填写日程标题' };

  const raw: UnknownRecord = {
    id: newId('cal-manual'),
    type,
    date,
    title,
    description: input?.description,
    location: input?.location,
    participants: input?.participants,
    character: input?.character,
    thought: input?.thought,
    state: input?.state,
    emotion: input?.emotion,
    notes: input?.notes,
    icon: input?.icon,
    startTime: input?.startTime,
    endTime: input?.endTime,
    time: input?.time,
    origin: 'manual',
    createdAt: now,
    updatedAt: now,
  };
  const event = normalizeCalendarEvent(raw, { fallbackType: type, origin: 'manual', now });
  if (!event) return { state: base, event: null, error: '日程数据无效' };
  base.events.push(event);
  base.events.sort(compareEvents);
  base.updatedAt = now;
  return { state: base, event: toCalendarEventView(event), error: null };
}

/** 编辑日程（保留 id/origin/createdAt；AI 事件被本地编辑后仍保留来源，但不会因同 blockHash 被回写覆盖）。 */
export function updateCalendarEvent(
  stateInput: unknown,
  id: string,
  patch: CalendarEventInput,
  now: number = Date.now(),
): CalendarMutationResult {
  const base = freshCopy(normalizeCalendarState(stateInput, now));
  const index = base.events.findIndex(event => event.id === id);
  if (index < 0) return { state: base, event: null, error: '日程不存在或已被删除' };
  const existing = base.events[index]!;
  const nextType = patch.type !== undefined ? normalizeEventType(patch.type) : existing.type;
  if (!nextType) return { state: base, event: null, error: '请选择日程类型' };
  const nextDate = patch.date !== undefined ? normalizeEventDate(patch.date) : existing.date;
  if (!nextDate) return { state: base, event: null, error: '请选择有效的日期' };
  const nextTitle = patch.title !== undefined ? clip(textValue(patch.title).replace(/\s+/g, ' '), MAX_EVENT_TITLE) : existing.title;
  if (!nextTitle) return { state: base, event: null, error: '请填写日程标题' };

  const merged: UnknownRecord = {
    ...existing,
    type: nextType,
    date: nextDate,
    title: nextTitle,
    description: patch.description !== undefined ? patch.description : existing.description,
    location: patch.location !== undefined ? patch.location : existing.location,
    participants: patch.participants !== undefined ? patch.participants : existing.participants,
    character: patch.character !== undefined ? patch.character : existing.character,
    thought: patch.thought !== undefined ? patch.thought : existing.thought,
    state: patch.state !== undefined ? patch.state : existing.state,
    emotion: patch.emotion !== undefined ? patch.emotion : existing.emotion,
    notes: patch.notes !== undefined ? patch.notes : existing.notes,
    icon: patch.icon !== undefined ? patch.icon : existing.icon,
    startTime: patch.startTime !== undefined ? patch.startTime : existing.startTime,
    endTime: patch.endTime !== undefined ? patch.endTime : existing.endTime,
    time: patch.time !== undefined ? patch.time : existing.time,
    id: existing.id,
    origin: existing.origin,
    createdAt: existing.createdAt,
    updatedAt: now,
    source: existing.source,
  };
  const event = normalizeCalendarEvent(merged, { fallbackType: nextType, origin: existing.origin, now });
  if (!event) return { state: base, event: null, error: '日程数据无效' };
  event.updatedAt = now;
  base.events[index] = event;
  base.events.sort(compareEvents);
  base.updatedAt = now;
  return { state: base, event: toCalendarEventView(event), error: null };
}

/** 删除任意日程（本地或 AI 导入）。已应用过的 blockHash 会保留，因此被删的 AI 日程不会在回扫时复活。 */
export function deleteCalendarEvent(
  stateInput: unknown,
  id: string,
  now: number = Date.now(),
): CalendarMutationResult {
  const base = freshCopy(normalizeCalendarState(stateInput, now));
  const index = base.events.findIndex(event => event.id === id);
  if (index < 0) return { state: base, event: null, error: '日程不存在或已被删除' };
  const [removed] = base.events.splice(index, 1);
  base.updatedAt = now;
  return { state: base, event: removed ? toCalendarEventView(removed) : null, error: null };
}
