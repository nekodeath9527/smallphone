/**
 * 日历视图模型（纯函数，无 Vue / DOM / 酒馆依赖）。
 *
 * 数据来源：手机消息总账 `state.modules?.messages`（records 里的 dateTime / time / kind /
 * conversationName / sender / text）。0.1.1 先把旧版「日历」做成真实可用的
 * 「聊天日历」：月历 + 按天聚合的手机消息 + 私聊/群聊筛选。
 * 0.1.x 起，AI 日程层与本地日程由 `event-model.ts` 管理；本文件在保持聊天日历全部既有
 * 字段/顺序不变的前提下，额外输出日程相关字段（eventsByDate / selectedEvents / eventCount…）。
 * 消息计数 `count / privateCount / groupCount / monthMessageCount` 始终只算手机消息。
 */

import {
  CALENDAR_EVENT_META,
  CALENDAR_EVENT_TYPES,
  compareEvents,
  groupEventsByDate,
  listCalendarEvents,
  normalizeCalendarState,
  toCalendarEventView,
  type CalendarEventType,
  type CalendarEventView,
} from './event-model';

// 供 View.vue 从 view-model 取类型（不改变运行时导出）。
export type { CalendarEventType, CalendarEventView } from './event-model';

export type CalendarKind = 'all' | 'private' | 'group';

export interface CalendarRecordView {
  id: string;
  kind: 'private' | 'group';
  conversationName: string;
  sender: string;
  text: string;
  dateTime: string;
  time: string;
}

export interface CalendarDayCell {
  /** YYYY-MM-DD（相邻月份的格子也有真实日期） */
  date: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  /** 当前类型筛选下这一天的手机消息数 */
  count: number;
  privateCount: number;
  groupCount: number;
  /** 这一天的日程类型（去重、按 世界/大型/个人/角色 顺序；只反映当前开启的事件类型筛选）。 */
  eventTypes: CalendarEventType[];
  /** 这一天的日程条数（与消息 count 独立，不受聊天类型筛选影响）。 */
  eventCount: number;
  /**
   * 旧版格子 `has-event` 类：当前事件类型筛选下当天有可见日程时为 true。
   * 旧版 `ee()` 只查事件列表，不含聊天消息；旧 CSS 也没有对应规则（纯语义钩子），这里保持同口径。
   */
  hasEvent: boolean;
  /** 当天是否有手机消息（旧版无此字段；新 UI 用它区分「有消息但无日程」的格子）。 */
  hasMessages: boolean;
}

export interface CalendarWeekRow {
  key: string;
  days: CalendarDayCell[];
}

export interface CalendarDayItem {
  id: string;
  kind: 'private' | 'group';
  kindLabel: string;
  conversationName: string;
  sender: string;
  time: string;
  summary: string;
  fullText: string;
}

export interface CalendarDayEventLike {
  /** YYYY-MM-DD */
  date?: string;
  title?: string;
  summary?: string;
  kind?: string;
  /** 旧版日程字段（若以后接入外部日程，可兼容 time / startTime） */
  time?: string;
}

export interface CalendarViewModel {
  year: number;
  month: number;
  monthLabel: string;
  weekdayLabels: string[];
  weeks: CalendarWeekRow[];
  selectedDate: string;
  selectedTitle: string;
  selectedItems: CalendarDayItem[];
  selectedTotal: number;
  /** 本月（按当前类型筛选）的手机消息总数 */
  monthMessageCount: number;
  kind: CalendarKind;
  /** 当前事件类型筛选下、按日期分组的全部日程（键为 YYYY-MM-DD）。 */
  eventsByDate: Record<string, CalendarEventView[]>;
  /** 选中日期当天的日程（按 全天优先 → 时间 → 类型 → 标题 排序）。 */
  selectedEvents: CalendarEventView[];
  /** 当前显示月份（只算本月日期）的日程总数。 */
  monthEventCount: number;
  /** 生成 eventsByDate 时实际生效的事件类型。 */
  eventTypes: CalendarEventType[];
}

export interface BuildCalendarOptions {
  /** 今天（Date 或 YYYY-MM-DD）；缺省当前时间。测试用固定日期。 */
  today?: Date | string;
  /** 当前显示的月份；缺省跟今天同月。 */
  viewYear?: number;
  viewMonth?: number;
  /** 选中的日期 YYYY-MM-DD；缺省今天（若不在显示月份则显示月份 1 号）。 */
  selectedDate?: string | null;
  kind?: CalendarKind;
  weekdayLabels?: readonly string[];
  /** AI 日程层 state（`state.modules.calendar`，旧快照或新 events 数组均可）；缺省无日程。 */
  calendarState?: unknown;
  /** 事件类型筛选；缺省四类全开。与聊天 `kind` 筛选互不影响。 */
  eventTypes?: readonly CalendarEventType[];
}

/** 给 UI 用的事件类型筛选项（世界/大型/个人/角色，沿用旧版四色）。 */
export function calendarEventFilterOptions(): Array<{ value: CalendarEventType; label: string; color: string; soft: string; ink: string }> {
  return CALENDAR_EVENT_TYPES.map(type => {
    const meta = CALENDAR_EVENT_META[type];
    return { value: type, label: meta.label, color: meta.color, soft: meta.soft, ink: meta.ink };
  });
}

const DEFAULT_WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'] as const;
const SUMMARY_LIMIT = 64;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** 解析 YYYY-MM-DD 或 YYYY/MM/DD 等；返回 {date, year, month, day}，失败返回 null。 */
export function parseDateKey(value: unknown): { date: string; year: number; month: number; day: number } | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) return null;
  return { date: `${year}-${pad2(month)}-${pad2(day)}`, year, month, day };
}

function normalizeToday(today: Date | string | undefined): { date: string; year: number; month: number; day: number } {
  if (today instanceof Date && Number.isFinite(today.getTime())) {
    const date = toDateKey(today);
    return { date, year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() };
  }
  if (typeof today === 'string') {
    const parsed = parseDateKey(today);
    if (parsed) return parsed;
  }
  const now = new Date();
  return { date: toDateKey(now), year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

function isKind(value: unknown): value is CalendarKind {
  return value === 'all' || value === 'private' || value === 'group';
}

function summarize(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat === '') return '（无正文）';
  const chars = Array.from(flat);
  return chars.length > SUMMARY_LIMIT ? `${chars.slice(0, SUMMARY_LIMIT).join('')}…` : flat;
}

function extractRecordList(moduleState: unknown): unknown[] {
  if (typeof moduleState !== 'object' || moduleState === null) return [];
  const records = (moduleState as { records?: unknown }).records;
  return Array.isArray(records) ? records : [];
}

/** 从手机总账里取出可放进日历的记录（有合法日期、类型、正文）。 */
export function collectCalendarRecords(moduleState: unknown): CalendarRecordView[] {
  const list: CalendarRecordView[] = [];
  for (const raw of extractRecordList(moduleState)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const item = raw as Record<string, unknown>;
    if (item.kind !== 'private' && item.kind !== 'group') continue;
    if (typeof item.text !== 'string' || typeof item.dateTime !== 'string') continue;
    const parsed = parseDateKey(item.dateTime);
    if (!parsed) continue;
    list.push({
      id: typeof item.id === 'string' ? item.id : '',
      kind: item.kind,
      conversationName: typeof item.conversationName === 'string' ? item.conversationName : '',
      sender: typeof item.sender === 'string' ? item.sender : '',
      text: item.text,
      dateTime: parsed.date,
      time: typeof item.time === 'string' && item.time !== ''
        ? item.time
        : (/[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(item.dateTime)?.[1] ?? ''),
    });
  }
  return list;
}

function monthLabel(year: number, month: number): string {
  return `${year}年 ${month}月`;
}

function weekdayOf(dateKey: string): number {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return 0;
  return new Date(parsed.year, parsed.month - 1, parsed.day).getDay();
}

function defaultSelected(year: number, month: number, today: { date: string; year: number; month: number }): string {
  if (year === today.year && month === today.month) return today.date;
  return `${year}-${pad2(month)}-01`;
}

/**
 * 生成某个月的日历视图模型。
 * - 固定 6 行 × 7 列（周日开头），含前后月份补位日期；
 * - 每天按类型筛选统计 privateCount / groupCount / count；
 * - selectedItems 为选中日期（按同类型筛选）的当天记录，按时间先后排序。
 */
export function buildCalendarViewModel(
  moduleState: unknown,
  options: BuildCalendarOptions = {},
): CalendarViewModel {
  const today = normalizeToday(options.today);
  const kind: CalendarKind = isKind(options.kind) ? options.kind : 'all';
  let year = Number.isInteger(options.viewYear) ? Number(options.viewYear) : today.year;
  let month = Number.isInteger(options.viewMonth) ? Number(options.viewMonth) : today.month;
  if (month < 1) { month = 12; year -= 1; }
  if (month > 12) { month = 1; year += 1; }

  const records = collectCalendarRecords(moduleState);
  const privateByDate = new Map<string, number>();
  const groupByDate = new Map<string, number>();
  for (const record of records) {
    const bucket = record.kind === 'private' ? privateByDate : groupByDate;
    bucket.set(record.dateTime, (bucket.get(record.dateTime) ?? 0) + 1);
  }
  const countOn = (date: string, which: 'private' | 'group'): number => {
    if (which === 'private') return kind === 'group' ? 0 : (privateByDate.get(date) ?? 0);
    return kind === 'private' ? 0 : (groupByDate.get(date) ?? 0);
  };

  // ---- 日程层（与消息层独立；不传 calendarState 时全部为空，既有输出保持原样） ----
  // 显式传空数组 = 四类全关；缺省（undefined）= 四类全开。
  const activeEventTypes: CalendarEventType[] = Array.isArray(options.eventTypes)
    ? CALENDAR_EVENT_TYPES.filter(type => options.eventTypes!.includes(type))
    : [...CALENDAR_EVENT_TYPES];
  const activeEventTypeSet = new Set<CalendarEventType>(activeEventTypes);
  const calendarState = normalizeCalendarState(options.calendarState);
  const filteredEvents: CalendarEventView[] = calendarState.events
    .filter(event => activeEventTypeSet.has(event.type))
    .slice()
    .sort(compareEvents)
    .map(toCalendarEventView);
  const eventsByDate: Record<string, CalendarEventView[]> = groupEventsByDate(filteredEvents);

  // 选中日期：传入了合法日期就用；否则今天在显示月就选今天，不在就选 1 号。
  const parsedSelected = parseDateKey(options.selectedDate);
  const selectedDate = parsedSelected
    ? parsedSelected.date
    : defaultSelected(year, month, today);

  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysInPrevMonth = new Date(year, month - 1, 0).getDate();

  const weeks: CalendarWeekRow[] = [];
  let dayCursor = 1 - firstWeekday; // 可能是负数/0 → 上月；大于 daysInMonth → 下月
  for (let row = 0; row < 6; row += 1) {
    const days: CalendarDayCell[] = [];
    for (let col = 0; col < 7; col += 1) {
      const offset = dayCursor;
      dayCursor += 1;
      let cellDate: string;
      let dayNumber: number;
      let inMonth: boolean;
      if (offset < 1) {
        dayNumber = daysInPrevMonth + offset;
        const prevYear = month === 1 ? year - 1 : year;
        const prevMonth = month === 1 ? 12 : month - 1;
        cellDate = `${prevYear}-${pad2(prevMonth)}-${pad2(dayNumber)}`;
        inMonth = false;
      } else if (offset > daysInMonth) {
        dayNumber = offset - daysInMonth;
        const nextYear = month === 12 ? year + 1 : year;
        const nextMonth = month === 12 ? 1 : month + 1;
        cellDate = `${nextYear}-${pad2(nextMonth)}-${pad2(dayNumber)}`;
        inMonth = false;
      } else {
        dayNumber = offset;
        cellDate = `${year}-${pad2(month)}-${pad2(dayNumber)}`;
        inMonth = true;
      }
      const privateCount = inMonth ? countOn(cellDate, 'private') : 0;
      const groupCount = inMonth ? countOn(cellDate, 'group') : 0;
      // 与消息数字一致：相邻月补位格只作导航，不在格子上显示日程点/条数。
      // 选中该补位格时 View 会切到对应月份，`selectedEvents` 仍能按 eventsByDate 取到当天日程。
      const dayEvents = inMonth ? (eventsByDate[cellDate] ?? []) : [];
      const dayEventTypes = CALENDAR_EVENT_TYPES.filter(type => dayEvents.some(event => event.type === type));
      const hasMessages = privateCount + groupCount > 0;
      days.push({
        date: cellDate,
        day: dayNumber,
        inMonth,
        isToday: cellDate === today.date,
        isSelected: cellDate === selectedDate,
        count: privateCount + groupCount,
        privateCount,
        groupCount,
        eventTypes: dayEventTypes,
        eventCount: dayEvents.length,
        hasEvent: dayEvents.length > 0,
        hasMessages,
      });
    }
    weeks.push({ key: `week-${row}`, days });
  }

  // 选中日期当天的消息（按类型筛选），按时间升序。
  const selectedItems: CalendarDayItem[] = records
    .filter(record => record.dateTime === selectedDate && (kind === 'all' || record.kind === kind))
    .sort((left, right) => {
      if (left.time !== right.time) return left.time < right.time ? -1 : 1;
      return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
    })
    .map(record => ({
      id: record.id,
      kind: record.kind,
      kindLabel: record.kind === 'group' ? '群聊' : '私聊',
      conversationName: record.conversationName || '未命名会话',
      sender: record.sender,
      time: record.time,
      summary: summarize(record.text),
      fullText: record.text.replace(/\s+/g, ' ').trim(),
    }));

  const selectedTotal = selectedItems.length;
  const selectedEvents = eventsByDate[selectedDate] ?? [];
  const selectedParsed = parseDateKey(selectedDate);
  const weekdayText = DEFAULT_WEEKDAYS[weekdayOf(selectedDate)] ?? '';
  const selectedTitle = selectedParsed
    ? `${selectedParsed.month}月${selectedParsed.day}日 周${weekdayText}的聊天记录`
    : '聊天记录';

  // 本月筛选后的消息总数
  let monthMessageCount = 0;
  let monthEventCount = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${year}-${pad2(month)}-${pad2(day)}`;
    monthMessageCount += countOn(date, 'private') + countOn(date, 'group');
    monthEventCount += (eventsByDate[date] ?? []).length;
  }

  return {
    year,
    month,
    monthLabel: monthLabel(year, month),
    weekdayLabels: [...(options.weekdayLabels ?? DEFAULT_WEEKDAYS)],
    weeks,
    selectedDate,
    selectedTitle,
    selectedItems,
    selectedTotal,
    monthMessageCount,
    kind,
    eventsByDate,
    selectedEvents,
    monthEventCount,
    eventTypes: activeEventTypes,
  };
}

/** 给视图用：把选中的某天对应到它所在的年月（用于点击前后月份补位格子时切月）。 */
export function monthOfDate(dateKey: string): { year: number; month: number } | null {
  const parsed = parseDateKey(dateKey);
  return parsed ? { year: parsed.year, month: parsed.month } : null;
}

/** 换月时默认选中的日期：本月包含今天选今天，否则选 1 号。 */
export function defaultSelectedForMonth(year: number, month: number, today: Date | string = new Date()): string {
  const normalized = normalizeToday(today);
  return defaultSelected(year, month, normalized);
}

// ---------------------------------------------------------------------------
// 旧版「所有日程」列表视图（V6.19 的 列表/月历 切换右侧那一页）
// ---------------------------------------------------------------------------

/** 旧版日期徽标口径：今天 → `今天 M/D`；明天 → `明天 M/D`；其余 → `M月D日 周X`。 */
export function calendarDayBadge(date: string, today: Date | string = new Date()): string {
  const parsed = parseDateKey(date);
  if (!parsed) return date;
  const anchor = normalizeToday(today);
  const anchorDate = new Date(anchor.year, anchor.month - 1, anchor.day);
  const tomorrow = new Date(anchor.year, anchor.month - 1, anchor.day + 1);
  if (parsed.date === anchor.date) return `今天 ${parsed.month}/${parsed.day}`;
  if (parsed.date === toDateKey(tomorrow)) return `明天 ${parsed.month}/${parsed.day}`;
  const weekday = DEFAULT_WEEKDAYS[weekdayOf(parsed.date)] ?? '';
  return `${parsed.month}月${parsed.day}日 周${weekday}`;
}

export interface CalendarListItemView extends CalendarEventView {
  /** 旧版列表左侧日期徽标（今天/明天/M月D日 周X）。 */
  dayBadge: string;
  /** `M月D日`，供列表副标题/无障碍文案使用。 */
  dateLabel: string;
}

export interface CalendarListViewModel {
  /** 当前事件类型筛选下、按 日期 → 全天优先 → 时间 升序的全部日程。 */
  items: CalendarListItemView[];
  /** 总条数；旧版标题右侧显示 `${total}项`。 */
  total: number;
  /** 旧版标题文案。 */
  title: string;
  /** 旧版计数徽标文案（`N项`）。 */
  countLabel: string;
}

export interface BuildCalendarListOptions {
  /** 今天（Date 或 YYYY-MM-DD）；缺省当前时间。用于「今天/明天」徽标。 */
  today?: Date | string;
  /** 事件类型筛选；缺省四类全开。 */
  eventTypes?: readonly CalendarEventType[];
}

/**
 * 旧版「所有日程」列表视图：不受显示月份限制，列出全部（含跨月）日程。
 * 排序沿用 `compareEvents`：日期升序 → 全天在前 → 时间 → 类型 → 标题。
 */
export function buildCalendarListViewModel(
  calendarState: unknown,
  options: BuildCalendarListOptions = {},
): CalendarListViewModel {
  const activeEventTypes: CalendarEventType[] = Array.isArray(options.eventTypes)
    ? CALENDAR_EVENT_TYPES.filter(type => options.eventTypes!.includes(type))
    : [...CALENDAR_EVENT_TYPES];
  const items = listCalendarEvents(calendarState, { types: activeEventTypes }).map(event => {
    const parsed = parseDateKey(event.date);
    return {
      ...event,
      dayBadge: calendarDayBadge(event.date, options.today),
      dateLabel: parsed ? `${parsed.month}月${parsed.day}日` : event.date,
    } satisfies CalendarListItemView;
  });
  return {
    items,
    total: items.length,
    title: '所有日程',
    countLabel: `${items.length}项`,
  };
}
