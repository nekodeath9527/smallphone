import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import CalendarView from '../src/modules/calendar/View.vue';
import {
  CALENDAR_EVENT_META,
  CALENDAR_EVENT_TYPES,
  MAX_EVENT_TEXT,
  MAX_EVENT_TITLE,
  addCalendarEvent,
  calendarEventTimeLabel,
  countCalendarEventsByType,
  createInitialCalendarState,
  deleteCalendarEvent,
  getCalendarEventsForDate,
  groupEventsByDate,
  listCalendarEvents,
  normalizeCalendarEvent,
  normalizeCalendarState,
  normalizeClockTime,
  normalizeEventDate,
  normalizeEventType,
  toCalendarEventView,
  updateCalendarEvent,
  type CalendarEventInput,
  type CalendarState,
} from '../src/modules/calendar/event-model';
import {
  buildCalendarViewModel,
  calendarEventFilterOptions,
  parseDateKey,
} from '../src/modules/calendar/view-model';
import { extractCalendarEvents, ingestCalendarContent } from '../src/modules/calendar/ingest';

/** 本地时间 2026-12-24 20:15:00；只用数值比较，不依赖时区格式化。 */
const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();
const TODAY = '2026-12-24';

const WORLD = {
  id: 'world_1', date: '2026-12-25', title: '圣诞节',
  description: '街区和商店都挂起彩灯，到处都是节日装饰。',
};
const MAJOR = {
  id: 'major_1', date: '2026-12-24', startTime: '18:30', endTime: '21:00', title: '平安夜校园音乐会',
  description: '学校礼堂举办平安夜音乐会。', location: '学校礼堂', participants: '全校师生',
};
const USER = {
  id: 'user_1', date: '2026-12-24', startTime: '14:00', endTime: '16:00', title: '图书馆复习',
  description: '期末前整理笔记。', location: '学校图书馆三楼',
};
const CHAR = {
  id: 'char_1', date: '2026-12-24', time: '20:00', title: '和沐遇露的约定',
  description: '约好晚自习后一起看平安夜的灯。', character: '沐遇露', location: '教学楼天台',
};

/** 旧 V6.19 的四数组整份快照（YAML 解析后的形状）。 */
const OLD_SNAPSHOT = {
  date: '2026年12月23日', time: '21:40', weekday: '星期三',
  worldEvents: [WORLD], majorEvents: [MAJOR], userEvents: [USER], characterEvents: [CHAR],
};

/** 新 JSON events 格式（含跨月事件，供月视图/筛选测试使用）。 */
const EVENT_ROWS = [
  { id: 'ev-world-24', type: 'world', date: '2026-12-24', title: '冬日祭', description: '校园里的冬日祭典。' },
  { id: 'ev-major-10', type: 'major', date: '2026-12-24', startTime: '10:00', endTime: '12:00', title: '社团招新', location: '操场', participants: '全体社团' },
  { id: 'ev-user-14', type: 'user', date: '2026-12-24', startTime: '14:00', endTime: '16:00', title: '图书馆复习', location: '图书馆三楼' },
  { id: 'ev-major-18', type: 'major', date: '2026-12-24', startTime: '18:30', endTime: '21:00', title: '平安夜校园音乐会', location: '学校礼堂' },
  { id: 'ev-char-20', type: 'character', date: '2026-12-24', startTime: '20:00', time: '20:00', title: '和沐遇露的约定', character: '沐遇露', location: '教学楼天台' },
  { id: 'ev-user-25', type: 'user', date: '2026-12-25', startTime: '10:00', endTime: '11:00', title: '圣诞购物' },
  { id: 'ev-world-31', type: 'world', date: '2026-12-31', title: '跨年夜', description: '一年的最后一天。' },
  { id: 'ev-major-jan', type: 'major', date: '2027-01-01', startTime: '19:00', endTime: '21:00', title: '元旦演出', location: '大礼堂' },
];

const CALENDAR_STATE: CalendarState = normalizeCalendarState({ events: EVENT_ROWS }, T0);

const MESSAGES = {
  records: [
    { id: 'm1', kind: 'private', conversationName: '奈奈', sender: '奈奈', dateTime: '2026-12-24 23:50:00', time: '23:50', text: '晚安，明天见。' },
    { id: 'm2', kind: 'group', conversationName: '高二(3)班', sender: '林深见露', dateTime: '2026-12-24 23:53:00', time: '23:53', text: '明天见' },
    { id: 'm3', kind: 'private', conversationName: '奈奈', sender: '奈奈', dateTime: '2026-12-25 08:00:00', time: '08:00', text: '早安' },
  ],
};

function makeCard(): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'calendar',
    attrs: {},
    chatId: 'chat-1',
    floor: 7,
    messageHash: 'msg-1',
    blockHash: 'hash-1',
    timestamp: T0,
    ...overrides,
  };
}

function calendarOf(card: CardState): CalendarState {
  return card.modules.calendar as CalendarState;
}

function cellsByDate(model: ReturnType<typeof buildCalendarViewModel>): Map<string, ReturnType<typeof buildCalendarViewModel>['weeks'][number]['days'][number]> {
  return new Map(model.weeks.flatMap(week => week.days).map(cell => [cell.date, cell]));
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
function weekdayOf(dateKey: string): string {
  const parsed = parseDateKey(dateKey)!;
  return WEEKDAYS[new Date(parsed.year, parsed.month - 1, parsed.day).getDay()]!;
}

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------
describe('calendar AI events · normalization', () => {
  it('validates date keys, clock times and event type aliases', () => {
    expect(normalizeEventDate('2026-12-25')).toBe('2026-12-25');
    expect(normalizeEventDate('2026/12/5')).toBe('2026-12-05');
    expect(normalizeEventDate('2026.12.05')).toBe('2026-12-05');
    expect(normalizeEventDate('2026年12月25日 星期五')).toBe('2026-12-25');
    expect(normalizeEventDate('2026-12-25 21:40')).toBe('2026-12-25');
    expect(normalizeEventDate('2026-02-30')).toBe('');
    expect(normalizeEventDate('2026-13-01')).toBe('');
    expect(normalizeEventDate('abc')).toBe('');
    expect(normalizeEventDate(null)).toBe('');
    const stamp = new Date(2026, 11, 24).getTime();
    expect(normalizeEventDate(stamp)).toBe('2026-12-24');
    expect(normalizeEventDate(Math.floor(stamp / 1000))).toBe('2026-12-24');

    expect(normalizeClockTime('9:05')).toBe('09:05');
    expect(normalizeClockTime('09：05')).toBe('09:05');
    expect(normalizeClockTime('09:05:30')).toBe('09:05');
    expect(normalizeClockTime('23:59')).toBe('23:59');
    expect(normalizeClockTime('24:00')).toBe('');
    expect(normalizeClockTime('9:5')).toBe('');
    expect(normalizeClockTime('下午')).toBe('');
    expect(normalizeClockTime(undefined)).toBe('');

    expect(normalizeEventType('worldEvents')).toBe('world');
    expect(normalizeEventType('major_events')).toBe('major');
    expect(normalizeEventType('personal')).toBe('user');
    expect(normalizeEventType('characterEvents')).toBe('character');
    expect(normalizeEventType('角色')).toBe('character');
    expect(normalizeEventType('party')).toBeNull();
    expect(normalizeEventType(null)).toBeNull();
    expect(normalizeEventType(3)).toBeNull();
  });

  it('normalizes all four types and clears time on world events', () => {
    const world = normalizeCalendarEvent({ ...WORLD, type: 'world', startTime: '09:00', endTime: '10:00', location: '街道', participants: '全镇居民', icon: '🎄' }, { now: T0 })!;
    expect(world).toMatchObject({
      id: 'world_1', type: 'world', date: '2026-12-25', title: '圣诞节',
      startTime: '', endTime: '', time: '', location: '街道', participants: '全镇居民', icon: '🎄',
      origin: 'ai', createdAt: T0, updatedAt: T0,
    });

    const major = normalizeCalendarEvent({ ...MAJOR, type: 'major' }, { now: T0 })!;
    expect(major).toMatchObject({
      type: 'major', startTime: '18:30', endTime: '21:00', time: '', title: '平安夜校园音乐会',
      location: '学校礼堂', participants: '全校师生', description: MAJOR.description,
    });

    const user = normalizeCalendarEvent({ ...USER, type: 'user' }, { now: T0 })!;
    expect(user).toMatchObject({ type: 'user', startTime: '14:00', endTime: '16:00', time: '' });

    const character = normalizeCalendarEvent({ ...CHAR, type: 'character' }, { now: T0 })!;
    expect(character).toMatchObject({ type: 'character', time: '20:00', startTime: '20:00', endTime: '', character: '沐遇露' });
  });

  it('accepts legacy field aliases (name/day/start/end/place/people) and character time ranges', () => {
    const major = normalizeCalendarEvent(
      { name: '社团招新', day: '2026/12/24', start: '10:00', end: '12:00', place: '操场', people: ['学生会', '各社团'], desc: '新学期招新。', title: '' },
      { fallbackType: 'major', now: T0 },
    )!;
    expect(major).toMatchObject({
      type: 'major', title: '社团招新', date: '2026-12-24', startTime: '10:00', endTime: '12:00',
      location: '操场', participants: '学生会、各社团', description: '新学期招新。',
    });
    expect(calendarEventTimeLabel(major)).toBe('10:00 - 12:00');

    const ranged = normalizeCalendarEvent(
      { date: '2026-12-24', title: '约定', time: '20:00 - 21:00', character: '沐遇露' },
      { fallbackType: 'character', now: T0 },
    )!;
    expect(ranged).toMatchObject({ time: '20:00 - 21:00', startTime: '20:00', endTime: '21:00' });
    expect(calendarEventTimeLabel(ranged)).toBe('20:00 - 21:00');

    // user 只给 time 时用 time 兜底；没有 id 时生成稳定且带类型的 id。
    const implicit = normalizeCalendarEvent({ type: 'user', date: '2026-12-24', title: '看展', time: '15:00' }, { now: T0 })!;
    expect(calendarEventTimeLabel(implicit)).toBe('15:00');
    expect(implicit.id).toMatch(/^cal-user-/);
    const sameAgain = normalizeCalendarEvent({ type: 'user', date: '2026-12-24', title: '看展', time: '15:00' }, { now: T0 })!;
    expect(sameAgain.id).toBe(implicit.id);
  });

  it('drops malformed events and clips overlong text without throwing', () => {
    expect(normalizeCalendarEvent(null, { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent('not-an-event', { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent([], { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent({ type: 'world', date: '2026-12-25', title: '   ' }, { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent({ type: 'world', date: '2026-12-25' }, { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent({ type: 'party', date: '2026-12-25', title: '未知类型' }, { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent({ type: 'world', date: '2026-02-30', title: '坏日期' }, { now: T0 })).toBeNull();
    expect(normalizeCalendarEvent({ type: 'world', title: '无日期' }, { now: T0 })).toBeNull();

    const longTitle = '长'.repeat(MAX_EVENT_TITLE + 20);
    const longDesc = '述'.repeat(MAX_EVENT_TEXT + 20);
    const event = normalizeCalendarEvent({ type: 'user', date: '2026-12-24', title: longTitle, description: longDesc, startTime: '25:99' }, { now: T0 })!;
    expect(Array.from(event.title)).toHaveLength(MAX_EVENT_TITLE + 1);
    expect(event.title.endsWith('…')).toBe(true);
    expect(Array.from(event.description)).toHaveLength(MAX_EVENT_TEXT + 1);
    expect(event.description.endsWith('…')).toBe(true);
    expect(event.startTime).toBe('');
  });

  it('normalizes legacy snapshots, new events arrays and broken state, deduping by id', () => {
    const legacy = normalizeCalendarState(OLD_SNAPSHOT, T0);
    expect(legacy.schemaVersion).toBe(1);
    expect(legacy.appliedHashes).toEqual([]);
    expect(legacy.events.map(event => event.type)).toEqual(['user', 'major', 'character', 'world']);
    expect(legacy.events[0]).toMatchObject({ id: 'user_1', startTime: '14:00', endTime: '16:00', origin: 'ai' });
    expect(legacy.events[3]).toMatchObject({ id: 'world_1', startTime: '', endTime: '', time: '' });
    expect(legacy.createdAt).toBe(T0);
    expect(legacy.updatedAt).toBe(T0);

    // 旧快照顶层 date 作为缺失日期的兜底；仍缺日期的坏项丢弃。
    const anchored = normalizeCalendarState(
      { date: '2026年12月20日', worldEvents: [{ title: '无日期事件' }, { title: '无日期2', date: '2026-02-30' }] },
      T0,
    );
    expect(anchored.events).toHaveLength(1);
    expect(anchored.events[0]).toMatchObject({ type: 'world', date: '2026-12-20', title: '无日期事件' });

    // 直接数组：逐项 normalize。
    const arrayState = normalizeCalendarState([{ type: 'user', date: '2026-12-24', title: '直接数组' }, null, { type: 'world', date: 'bad', title: '坏' }], T0);
    expect(arrayState.events.map(event => event.title)).toEqual(['直接数组']);

    // events 保留 manual 来源；appliedHashes 去重/过滤；同 id 保留后者。
    const mixed = normalizeCalendarState({
      events: [
        { id: 'dup', type: 'user', date: '2026-12-24', title: '被覆盖', origin: 'manual' },
        { id: 'dup', type: 'world', date: '2026-12-25', title: '后者胜', origin: 'manual' },
        { id: 'ai-1', type: 'major', date: '2026-12-24', title: 'AI 事件', origin: 'ai' },
      ],
      appliedHashes: ['a', 'a', '', 3, 'b'],
      createdAt: T0 - 100, updatedAt: T0 + 5,
    }, T0);
    expect(mixed.events.map(event => event.id).sort()).toEqual(['ai-1', 'dup']);
    expect(mixed.events.find(event => event.id === 'dup')).toMatchObject({ type: 'world', title: '后者胜', origin: 'manual' });
    expect(mixed.appliedHashes).toEqual(['a', 'b']);
    expect(mixed.createdAt).toBe(T0 - 100);
    expect(mixed.updatedAt).toBe(T0 + 5);

    expect(normalizeCalendarState(null, T0)).toEqual(createInitialCalendarState(T0));
    expect(normalizeCalendarState('oops', T0)).toEqual(createInitialCalendarState(T0));
    expect(normalizeCalendarState({ events: 'oops', worldEvents: 5, appliedHashes: 'x' }, T0)).toEqual(createInitialCalendarState(T0));
  });
});

// ---------------------------------------------------------------------------
// selectors
// ---------------------------------------------------------------------------
describe('calendar AI events · selectors', () => {
  it('exposes the four filter chips in world / major / user / character order', () => {
    expect(CALENDAR_EVENT_TYPES).toEqual(['world', 'major', 'user', 'character']);
    const options = calendarEventFilterOptions();
    expect(options.map(option => [option.value, option.label])).toEqual([
      ['world', '世界'], ['major', '大型'], ['user', '个人'], ['character', '角色'],
    ]);
    expect(options.map(option => option.color)).toEqual(['#ff6b6b', '#ffb347', '#8fb8ed', '#ffc8dd']);
    expect(CALENDAR_EVENT_META.character.fullLabel).toBe('角色事件');
    expect(CALENDAR_EVENT_META.user.fullLabel).toBe('用户事件');
  });

  it('builds time labels and metadata rows for every type', () => {
    expect(calendarEventTimeLabel({ type: 'world', startTime: '09:00', endTime: '10:00', time: '09:00' })).toBe('全天');
    expect(calendarEventTimeLabel({ type: 'major', startTime: '18:30', endTime: '21:00', time: '' })).toBe('18:30 - 21:00');
    expect(calendarEventTimeLabel({ type: 'user', startTime: '14:00', endTime: '', time: '' })).toBe('14:00');
    expect(calendarEventTimeLabel({ type: 'user', startTime: '', endTime: '16:00', time: '' })).toBe('至 16:00');
    expect(calendarEventTimeLabel({ type: 'user', startTime: '', endTime: '', time: '下午' })).toBe('下午');
    expect(calendarEventTimeLabel({ type: 'user', startTime: '', endTime: '', time: '' })).toBe('全天');
    expect(calendarEventTimeLabel({ type: 'character', startTime: '20:00', endTime: '', time: '20:00' })).toBe('20:00');
    expect(calendarEventTimeLabel({ type: 'character', startTime: '', endTime: '', time: '' })).toBe('全天');

    const majorView = toCalendarEventView(normalizeCalendarEvent({ ...MAJOR, type: 'major' }, { now: T0 })!);
    expect(majorView).toMatchObject({
      typeLabel: '大型', fullTypeLabel: '大型事件', color: '#ffb347', timeLabel: '18:30 - 21:00',
    });
    expect(majorView.meta.map(row => [row.key, row.label, row.value])).toEqual([
      ['location', '地点', '学校礼堂'],
      ['participants', '参与人', '全校师生'],
    ]);

    const charView = toCalendarEventView(normalizeCalendarEvent({ ...CHAR, type: 'character', thought: '不要迟到', emotion: '期待', notes: '提前十分钟' }, { now: T0 })!);
    expect(charView.fullTypeLabel).toBe('角色事件');
    expect(charView.timeLabel).toBe('20:00');
    expect(charView.meta.map(row => row.key)).toEqual(['location', 'character', 'thought', 'emotion', 'notes']);
    expect(charView.meta.find(row => row.key === 'character')!.value).toBe('沐遇露');
  });

  it('lists, filters and sorts events; counts by type; slices a date; groups by date', () => {
    const all = listCalendarEvents(CALENDAR_STATE);
    expect(all.map(event => event.id)).toEqual([
      'ev-world-24', 'ev-major-10', 'ev-user-14', 'ev-major-18', 'ev-char-20',
      'ev-user-25', 'ev-world-31', 'ev-major-jan',
    ]);
    expect(all[0]!.id).toBe('ev-world-24');
    expect(all.every(event => event.timeLabel.length > 0)).toBe(true);

    expect(listCalendarEvents(CALENDAR_STATE, { types: ['user'] }).map(event => event.id)).toEqual(['ev-user-14', 'ev-user-25']);
    expect(listCalendarEvents(CALENDAR_STATE, { types: ['character', 'world'] }).map(event => event.id)).toEqual([
      'ev-world-24', 'ev-char-20', 'ev-world-31',
    ]);
    // 显式空数组 = 一类都不显示。
    expect(listCalendarEvents(CALENDAR_STATE, { types: [] })).toEqual([]);

    expect(countCalendarEventsByType(all)).toEqual({ world: 2, major: 3, user: 2, character: 1 });
    expect(getCalendarEventsForDate(CALENDAR_STATE, '2026-12-24').map(event => event.id)).toEqual([
      'ev-world-24', 'ev-major-10', 'ev-user-14', 'ev-major-18', 'ev-char-20',
    ]);
    expect(getCalendarEventsForDate(CALENDAR_STATE, '2026-12-24', ['user', 'character']).map(event => event.id)).toEqual(['ev-user-14', 'ev-char-20']);
    expect(getCalendarEventsForDate(CALENDAR_STATE, '2026-02-30')).toEqual([]);
    expect(getCalendarEventsForDate(CALENDAR_STATE, 'bad')).toEqual([]);

    const grouped = groupEventsByDate(all);
    expect(Object.keys(grouped)).toEqual(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);
    expect(grouped['2026-12-24']!.map(event => event.id)).toEqual(['ev-world-24', 'ev-major-10', 'ev-user-14', 'ev-major-18', 'ev-char-20']);
    expect(grouped['2027-01-01']!.map(event => event.id)).toEqual(['ev-major-jan']);
  });
});

// ---------------------------------------------------------------------------
// local actions
// ---------------------------------------------------------------------------
describe('calendar AI events · local actions', () => {
  it('adds manual events of every type with validation and old-style time rules', () => {
    const empty = createInitialCalendarState(T0 - 1000);
    const userResult = addCalendarEvent(empty, {
      type: 'user', date: '2026-12-24', title: '  读书会  ', startTime: '19:00', endTime: '20:30',
      location: '图书馆', description: '带一本喜欢的书。',
    }, T0);
    expect(userResult.error).toBeNull();
    expect(userResult.event).toMatchObject({
      type: 'user', date: '2026-12-24', title: '读书会', startTime: '19:00', endTime: '20:30',
      location: '图书馆', description: '带一本喜欢的书。', origin: 'manual', timeLabel: '19:00 - 20:30',
      createdAt: T0, updatedAt: T0,
    });
    expect(userResult.event!.id).toMatch(/^cal-manual-/);
    expect(userResult.event!.id).toContain('cal-manual-');
    expect(userResult.state.createdAt).toBe(T0 - 1000);
    expect(userResult.state.updatedAt).toBe(T0);
    expect(empty.events).toEqual([]);

    const worldResult = addCalendarEvent(userResult.state, {
      type: 'world', date: '2026-12-25', title: '圣诞灯会', startTime: '09:00', endTime: '10:00',
    }, T0 + 1);
    expect(worldResult.event).toMatchObject({ type: 'world', startTime: '', endTime: '', time: '', timeLabel: '全天' });

    const charResult = addCalendarEvent(worldResult.state, {
      type: 'character', date: '2026-12-24', title: '天台看灯', startTime: '20:00', endTime: '21:00', character: '沐遇露',
    }, T0 + 2);
    expect(charResult.event).toMatchObject({ type: 'character', time: '20:00 - 21:00', timeLabel: '20:00 - 21:00', character: '沐遇露' });
    expect(charResult.state.events).toHaveLength(3);
    expect(charResult.state.events.every(event => event.origin === 'manual')).toBe(true);
  });

  it('rejects invalid new-event input without dropping existing events', () => {
    const base = CALENDAR_STATE;
    const badType = addCalendarEvent(base, { type: 'party', date: '2026-12-24', title: 'x' }, T0);
    expect(badType.error).toBe('请选择日程类型');
    expect(badType.event).toBeNull();
    expect(badType.state.events).toHaveLength(base.events.length);

    const badDate = addCalendarEvent(base, { type: 'user', date: '2026-02-30', title: 'x' }, T0);
    expect(badDate.error).toBe('请选择有效的日期');
    expect(badDate.event).toBeNull();

    const blankTitle = addCalendarEvent(base, { type: 'user', date: '2026-12-24', title: '   ' }, T0);
    expect(blankTitle.error).toBe('请填写日程标题');
    expect(blankTitle.event).toBeNull();

    const missing = addCalendarEvent(base, {} as CalendarEventInput, T0);
    expect(missing.error).toBe('请选择日程类型');
    expect(base.events).toHaveLength(EVENT_ROWS.length);
  });

  it('edits an event while preserving id, createdAt and origin, and never mutates the input state', () => {
    const created = addCalendarEvent(createInitialCalendarState(T0 - 1000), {
      type: 'user', date: '2026-12-24', title: '图书馆复习', startTime: '14:00', endTime: '16:00', description: '旧描述',
    }, T0);
    const base = created.state;
    const id = created.event!.id;
    const snapshot = JSON.stringify(base);

    const edited = updateCalendarEvent(base, id, {
      title: '图书馆复习（改）', date: '2026-12-26', startTime: '15:00', endTime: '17:00', description: '改后描述', location: '三楼靠窗',
    }, T0 + 1000);
    expect(edited.error).toBeNull();
    expect(edited.event).toMatchObject({
      id, type: 'user', title: '图书馆复习（改）', date: '2026-12-26', startTime: '15:00', endTime: '17:00',
      description: '改后描述', location: '三楼靠窗', origin: 'manual', createdAt: T0, updatedAt: T0 + 1000,
      timeLabel: '15:00 - 17:00',
    });
    expect(edited.state.events).toHaveLength(1);
    expect(edited.state.updatedAt).toBe(T0 + 1000);
    // 原 state 未被就地修改。
    expect(JSON.stringify(base)).toBe(snapshot);
    expect(base.events[0]!.title).toBe('图书馆复习');

    // 改成世界事件：时间被清空，id/origin/createdAt 保留。
    const asWorld = updateCalendarEvent(edited.state, id, { type: 'world' }, T0 + 2000);
    expect(asWorld.error).toBeNull();
    expect(asWorld.event).toMatchObject({ id, type: 'world', startTime: '', endTime: '', time: '', timeLabel: '全天', origin: 'manual', createdAt: T0 });
  });

  it('rejects invalid edits and leaves the state intact', () => {
    const target = CALENDAR_STATE.events[0]!;
    const base = CALENDAR_STATE;
    const before = base.events.length;

    const missing = updateCalendarEvent(base, 'no-such-id', { title: 'x' }, T0);
    expect(missing.error).toBe('日程不存在或已被删除');
    expect(missing.event).toBeNull();

    const badTitle = updateCalendarEvent(base, target.id, { title: '   ' }, T0);
    expect(badTitle.error).toBe('请填写日程标题');

    const badDate = updateCalendarEvent(base, target.id, { date: '2026-02-30' }, T0);
    expect(badDate.error).toBe('请选择有效的日期');

    const badType = updateCalendarEvent(base, target.id, { type: 'party' }, T0);
    expect(badType.error).toBe('请选择日程类型');

    for (const result of [missing, badTitle, badDate, badType]) {
      expect(result.state.events).toHaveLength(before);
      expect(result.state.events.find(event => event.id === target.id)).toMatchObject({ title: target.title, date: target.date, type: target.type });
    }
  });

  it('deletes an event without mutating the original state and reports missing ids', () => {
    const base = CALENDAR_STATE;
    const target = base.events.find(event => event.id === 'ev-major-10')!;
    const snapshot = JSON.stringify(base);
    const removed = deleteCalendarEvent(base, target.id, T0 + 500);
    expect(removed.error).toBeNull();
    expect(removed.event).toMatchObject({ id: 'ev-major-10', title: '社团招新' });
    expect(removed.state.events).toHaveLength(base.events.length - 1);
    expect(removed.state.events.some(event => event.id === 'ev-major-10')).toBe(false);
    expect(removed.state.updatedAt).toBe(T0 + 500);
    expect(JSON.stringify(base)).toBe(snapshot);

    const missing = deleteCalendarEvent(base, 'no-such-id', T0 + 600);
    expect(missing.error).toBe('日程不存在或已被删除');
    expect(missing.event).toBeNull();
    expect(missing.state.events).toHaveLength(base.events.length);
  });

  it('keeps an AI event origin/source after local edit; same blockHash re-scan will not overwrite the edit', () => {
    const card = makeCard();
    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    const state = calendarOf(card);
    const target = state.events.find(event => event.type === 'major')!;
    expect(target.origin).toBe('ai');
    expect(target.source).toMatchObject({ chatId: 'chat-1', floor: 7, blockHash: 'hash-1' });

    const edited = updateCalendarEvent(state, target.id, { title: '音乐会（已改）' }, T0 + 3000);
    expect(edited.error).toBeNull();
    expect(edited.event).toMatchObject({ id: target.id, origin: 'ai', createdAt: T0, updatedAt: T0 + 3000, title: '音乐会（已改）' });
    expect(edited.event!.source).toMatchObject({ chatId: 'chat-1', floor: 7 });
    card.modules.calendar = edited.state;

    // 同 hash 回扫提前返回：不会把 AI 原文写回来。
    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    expect(calendarOf(card).events.find(event => event.id === target.id)!.title).toBe('音乐会（已改）');
  });
});

// ---------------------------------------------------------------------------
// month view integration
// ---------------------------------------------------------------------------
describe('calendar AI events · month view integration', () => {
  it('shows event dots/counts and selectedEvents alongside message counts for the same day', () => {
    const model = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE });
    const cells = cellsByDate(model);
    const day = cells.get('2026-12-24')!;
    // 消息 count 仍只算手机消息（2），日程 eventCount 独立（5）。
    expect(day).toMatchObject({ count: 2, privateCount: 1, groupCount: 1, eventCount: 5, isSelected: true });
    expect(day.eventTypes).toEqual(['world', 'major', 'user', 'character']);

    expect(model.selectedTotal).toBe(2);
    expect(model.selectedItems.map(item => item.id)).toEqual(['m1', 'm2']);
    expect(model.selectedTitle).toBe(`12月24日 周${weekdayOf('2026-12-24')}的聊天记录`);
    expect(model.selectedEvents.map(event => event.id)).toEqual(['ev-world-24', 'ev-major-10', 'ev-user-14', 'ev-major-18', 'ev-char-20']);
    expect(model.selectedEvents[0]).toMatchObject({ typeLabel: '世界', fullTypeLabel: '世界事件', timeLabel: '全天', color: '#ff6b6b' });
    expect(model.selectedEvents[4]).toMatchObject({ timeLabel: '20:00', character: '沐遇露' });

    expect(model.monthEventCount).toBe(7);
    expect(model.monthMessageCount).toBe(3);
    expect(model.eventsByDate['2026-12-24']).toHaveLength(5);
    expect(model.eventsByDate['2026-12-25']).toHaveLength(1);

    const nextDay = cells.get('2026-12-25')!;
    expect(nextDay).toMatchObject({ count: 1, eventCount: 1 });
    expect(nextDay.eventTypes).toEqual(['user']);
    expect(cells.get('2026-12-26')).toMatchObject({ count: 0, eventCount: 0, eventTypes: [] });
  });

  it('filters event types independently of the chat kind filter, in canonical order', () => {
    const majorOnly = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE, eventTypes: ['character', 'major'] });
    expect(majorOnly.eventTypes).toEqual(['major', 'character']);
    expect(cellsByDate(majorOnly).get('2026-12-24')).toMatchObject({ count: 2, eventCount: 3, eventTypes: ['major', 'character'] });
    expect(majorOnly.selectedEvents.map(event => event.id)).toEqual(['ev-major-10', 'ev-major-18', 'ev-char-20']);
    expect(majorOnly.monthEventCount).toBe(3);
    expect(majorOnly.eventsByDate['2026-12-25']).toBeUndefined();
    // 聊天消息统计与筛选不受事件类型影响。
    expect(majorOnly.monthMessageCount).toBe(3);
    expect(majorOnly.selectedTotal).toBe(2);

    const worldOnly = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE, eventTypes: ['world'] });
    expect(worldOnly.selectedEvents.map(event => event.id)).toEqual(['ev-world-24']);
    expect(worldOnly.monthEventCount).toBe(2);
    expect(cellsByDate(worldOnly).get('2026-12-24')!.eventTypes).toEqual(['world']);

    // 全部关闭：日程点/条数/selectedEvents 全空，但聊天消息与标题不变。
    const none = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE, eventTypes: [] });
    expect(none.selectedEvents).toEqual([]);
    expect(none.eventsByDate).toEqual({});
    expect(none.monthEventCount).toBe(0);
    expect(none.eventTypes).toEqual([]);
    expect(cellsByDate(none).get('2026-12-24')).toMatchObject({ count: 2, eventCount: 0, eventTypes: [] });
    expect(none.monthMessageCount).toBe(3);
    expect(none.selectedTotal).toBe(2);

    // 事件类型筛选与聊天类型筛选互相独立。
    const groupMajor = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE, kind: 'group', eventTypes: ['major'] });
    expect(cellsByDate(groupMajor).get('2026-12-24')).toMatchObject({ count: 1, groupCount: 1, privateCount: 0, eventCount: 2 });
    expect(groupMajor.selectedItems.map(item => item.id)).toEqual(['m2']);
    // 12 月只有两场大型事件；1 月 1 日的「元旦演出」不计入本月。
    expect(groupMajor.monthEventCount).toBe(2);
  });

  it('handles cross-month navigation, selected dates and out-of-month cells', () => {
    const dec = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE, selectedDate: '2026-12-31' });
    const decCells = cellsByDate(dec);
    expect(dec.selectedDate).toBe('2026-12-31');
    expect(decCells.get('2026-12-31')).toMatchObject({ isSelected: true, eventCount: 1, eventTypes: ['world'] });
    expect(dec.selectedEvents.map(event => event.id)).toEqual(['ev-world-31']);
    expect(dec.monthEventCount).toBe(7);

    const jan = buildCalendarViewModel(MESSAGES, { today: TODAY, viewYear: 2027, viewMonth: 1, calendarState: CALENDAR_STATE });
    expect(jan.monthLabel).toBe('2027年 1月');
    expect(jan.selectedDate).toBe('2027-01-01');
    expect(jan.monthMessageCount).toBe(0);
    expect(jan.monthEventCount).toBe(1);
    expect(jan.selectedEvents.map(event => event.id)).toEqual(['ev-major-jan']);
    expect(jan.eventsByDate['2026-12-31']).toHaveLength(1); // 全量分组保留，但补位格不显示
    const janCells = cellsByDate(jan);
    const prevMonthCell = janCells.get('2026-12-31')!;
    expect(prevMonthCell).toMatchObject({ inMonth: false, eventCount: 0, eventTypes: [], isSelected: false });
    // 补位格仍可被选中（View 会切到对应月份），selectedEvents 能取到当天日程。
    const janPickedDec = buildCalendarViewModel(MESSAGES, { today: TODAY, viewYear: 2027, viewMonth: 1, selectedDate: '2026-12-31', calendarState: CALENDAR_STATE });
    expect(janPickedDec.selectedDate).toBe('2026-12-31');
    expect(janPickedDec.selectedEvents.map(event => event.id)).toEqual(['ev-world-31']);
    expect(janPickedDec.monthEventCount).toBe(1);

    // 跨年：13 月归一化到 2027 年 1 月；12 月 31 日事件不会计入 1 月。
    const normalized = buildCalendarViewModel(MESSAGES, { today: TODAY, viewYear: 2026, viewMonth: 13, calendarState: CALENDAR_STATE });
    expect(normalized.monthLabel).toBe('2027年 1月');
    expect(normalized.monthEventCount).toBe(1);
    expect(normalized.weeks.flatMap(week => week.days).find(cell => cell.date === '2026-12-31')!.eventCount).toBe(0);
  });

  it('keeps the message-only model unchanged without calendarState and accepts a legacy snapshot directly', () => {
    const plain = buildCalendarViewModel(MESSAGES, { today: TODAY });
    expect(plain.selectedEvents).toEqual([]);
    expect(plain.eventsByDate).toEqual({});
    expect(plain.monthEventCount).toBe(0);
    expect(plain.eventTypes).toEqual(['world', 'major', 'user', 'character']);
    expect(plain.weeks).toHaveLength(6);
    expect(plain.weeks.flatMap(week => week.days)).toHaveLength(42);
    expect(plain.weeks.flatMap(week => week.days).every(cell => cell.eventCount === 0 && cell.eventTypes.length === 0)).toBe(true);
    expect(plain.selectedTotal).toBe(2);
    expect(plain.monthMessageCount).toBe(3);

    // 旧四数组快照可直接作为 calendarState 接入（不迁移也可见）。
    const legacy = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: OLD_SNAPSHOT });
    const cells = cellsByDate(legacy);
    expect(cells.get('2026-12-24')).toMatchObject({ count: 2, eventCount: 3, eventTypes: ['major', 'user', 'character'] });
    expect(cells.get('2026-12-25')).toMatchObject({ count: 1, eventCount: 1, eventTypes: ['world'] });
    expect(legacy.selectedEvents.map(event => event.id)).toEqual(['user_1', 'major_1', 'char_1']);
    expect(legacy.monthEventCount).toBe(4);
    expect(legacy.monthMessageCount).toBe(3);
  });

  it('safely ignores garbage calendarState values', () => {
    for (const bad of [null, undefined, 'oops', 42, { events: 'oops' }, { events: [null, { title: '坏' }] }, { worldEvents: 'x' }]) {
      const model = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: bad });
      expect(model.selectedEvents).toEqual([]);
      expect(model.eventsByDate).toEqual({});
      expect(model.monthEventCount).toBe(0);
      expect(model.weeks.flatMap(week => week.days).every(cell => cell.eventCount === 0)).toBe(true);
      expect(model.monthMessageCount).toBe(3);
      expect(model.selectedTotal).toBe(2);
    }
  });
});

// ---------------------------------------------------------------------------
// ingest
// ---------------------------------------------------------------------------
describe('calendar AI ingest · legacy YAML / new JSON / idempotency', () => {
  it('extracts events from a legacy snapshot, a wrapped object and a new events payload', () => {
    const legacy = extractCalendarEvents(OLD_SNAPSHOT, ctx());
    expect(legacy.map(event => event.type)).toEqual(['world', 'major', 'user', 'character']);
    expect(legacy.every(event => event.origin === 'ai' && event.id.startsWith('cal-ai-'))).toBe(true);
    expect(legacy.every(event => event.source?.floor === 7 && event.source?.chatId === 'chat-1')).toBe(true);
    const char = legacy.find(event => event.type === 'character')!;
    expect(char).toMatchObject({ title: '和沐遇露的约定', time: '20:00', character: '沐遇露', createdAt: T0, date: '2026-12-24' });

    const wrapped = extractCalendarEvents({ calendar: OLD_SNAPSHOT }, ctx());
    expect(wrapped).toHaveLength(4);
    expect(wrapped.map(event => event.date).sort()).toEqual(['2026-12-24', '2026-12-24', '2026-12-24', '2026-12-25']);

    const modern = extractCalendarEvents({
      date: '2026-12-23',
      events: [
        { type: 'major', date: '2026-12-24', startTime: '18:30', endTime: '21:00', title: '新格式音乐会', location: '礼堂' },
        { type: 'world', date: '2026-12-25', title: '新格式节日' },
        { date: '2026-12-24', title: '缺类型的 events 项会被丢弃' },
      ],
    }, ctx());
    expect(modern).toHaveLength(2);
    expect(modern.map(event => event.type)).toEqual(['major', 'world']);
    expect(modern[0]).toMatchObject({ title: '新格式音乐会', startTime: '18:30', endTime: '21:00' });
    expect(modern[1]).toMatchObject({ type: 'world', date: '2026-12-25' });
  });

  it('ingests a legacy four-array block into state.modules.calendar and is idempotent per blockHash', () => {
    const card = makeCard();
    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    const state = calendarOf(card);
    expect(state.schemaVersion).toBe(1);
    expect(state.events).toHaveLength(4);
    expect(state.appliedHashes).toEqual(['hash-1']);
    expect(state.updatedAt).toBeGreaterThan(0);

    const world = state.events.find(event => event.type === 'world')!;
    expect(world).toMatchObject({
      title: '圣诞节', date: '2026-12-25', startTime: '', endTime: '', description: WORLD.description,
      origin: 'ai', createdAt: T0,
      source: { chatId: 'chat-1', floor: 7, messageHash: 'msg-1', blockHash: 'hash-1' },
    });
    const major = state.events.find(event => event.type === 'major')!;
    expect(major).toMatchObject({
      startTime: '18:30', endTime: '21:00', location: '学校礼堂', participants: '全校师生', origin: 'ai',
    });
    expect(major.id).toMatch(/^cal-ai-/);

    // 同 blockHash 再次 ingest：直接返回 true，不重复追加，也不改 updatedAt。
    const snapshot = JSON.stringify(state);
    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    expect(JSON.stringify(calendarOf(card))).toBe(snapshot);
    expect(calendarOf(card).events).toHaveLength(4);
    expect(calendarOf(card).appliedHashes).toEqual(['hash-1']);
  });

  it('ingests a new JSON events payload (and a wrapped one) and keeps other event sources', () => {
    const card = makeCard();
    const payload = { date: '2026-12-23', events: [
      { type: 'user', date: '2026-12-24', startTime: '14:00', endTime: '16:00', title: '图书馆复习', location: '三楼' },
      { type: 'character', date: '2026-12-24', time: '20:00', title: '和沐遇露的约定', character: '沐遇露' },
      { type: 'world', date: '2026-12-25', title: '圣诞节' },
    ] };
    expect(ingestCalendarContent(card, payload, ctx())).toBe(true);
    const state = calendarOf(card);
    expect(state.events).toHaveLength(3);
    expect(state.events.map(event => event.type).sort()).toEqual(['character', 'user', 'world']);
    expect(state.appliedHashes).toEqual(['hash-1']);
    const char = state.events.find(event => event.type === 'character')!;
    expect(char).toMatchObject({ time: '20:00', character: '沐遇露', origin: 'ai', source: { floor: 7 } });

    // 换一个楼层的包装块：合并进同一 state（按身份折叠），不会出现重复。
    expect(ingestCalendarContent(card, { calendar: payload }, ctx({ floor: 8, blockHash: 'hash-8', messageHash: 'msg-8' }))).toBe(true);
    expect(calendarOf(card).events).toHaveLength(3);
    expect(calendarOf(card).appliedHashes).toEqual(['hash-1', 'hash-8']);
  });

  it('preserves manual events, ignores AI collisions with manual identity, and a regenerate replaces only the AI group', () => {
    const card = makeCard();
    const manual = addCalendarEvent(createInitialCalendarState(T0 - 2), {
      type: 'user', date: '2026-12-24', title: '图书馆复习', startTime: '14:00', endTime: '16:00', location: '我的手写地点',
    }, T0 - 1);
    card.modules.calendar = manual.state;
    const manualId = manual.event!.id;

    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    let state = calendarOf(card);
    // 手动「图书馆复习」与 AI 的 user_1 同身份 → AI 副本被忽略，不产生重复。
    expect(state.events).toHaveLength(4);
    const library = state.events.filter(event => event.title === '图书馆复习');
    expect(library).toHaveLength(1);
    expect(library[0]).toMatchObject({ id: manualId, origin: 'manual', location: '我的手写地点' });
    // 其余三条 AI 日程正常入库。
    expect(state.events.filter(event => event.origin === 'ai').map(event => event.type).sort()).toEqual(['character', 'major', 'world']);

    // 同一聊天同一楼层重新生成（新消息指纹 + 新 blockHash）：只替换该楼层的 AI 事件，手动日程原样保留。
    const regenerated = {
      date: '2026年12月23日',
      worldEvents: [{ date: '2026-12-26', title: '新世界事件' }],
      userEvents: [{ date: '2026-12-25', title: '圣诞购物' }],
    };
    expect(ingestCalendarContent(card, regenerated, ctx({ blockHash: 'hash-2', messageHash: 'msg-2' }))).toBe(true);
    state = calendarOf(card);
    expect(state.events).toHaveLength(3);
    expect(state.events.map(event => event.title).sort()).toEqual(['新世界事件', '图书馆复习', '圣诞购物'].sort());
    expect(state.events.find(event => event.id === manualId)).toMatchObject({ origin: 'manual', title: '图书馆复习' });
    expect(state.events.some(event => event.title === '圣诞节' || event.title === '平安夜校园音乐会')).toBe(false);
    expect(state.appliedHashes).toEqual(['hash-1', 'hash-2']);
  });

  it('merges duplicate AI events across floors by identity, keeping the first id/createdAt', () => {
    const card = makeCard();
    ingestCalendarContent(card, OLD_SNAPSHOT, ctx());
    const first = calendarOf(card);
    const firstIds = first.events.map(event => event.id).sort();
    const firstCreated = first.events.map(event => event.createdAt);

    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx({ floor: 8, blockHash: 'hash-8', messageHash: 'msg-8' }))).toBe(true);
    const second = calendarOf(card);
    expect(second.events).toHaveLength(4);
    expect(second.events.map(event => event.id).sort()).toEqual(firstIds);
    expect(second.events.map(event => event.createdAt).sort()).toEqual(firstCreated.sort());
    expect(second.events.every(event => event.source?.floor === 8)).toBe(true);
    expect(second.appliedHashes).toEqual(['hash-1', 'hash-8']);
  });

  it('ignores non-calendar block types', () => {
    const card = makeCard();
    for (const type of ['diary', 'plot_characters', 'forum', '']) {
      expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx({ type, blockHash: `other-${type}` }))).toBe(false);
    }
    expect(card.modules.calendar).toBeUndefined();
  });

  it('tolerates malformed payloads, consumes the block and never throws or drops existing events', () => {
    const card = makeCard();
    card.modules.calendar = CALENDAR_STATE;

    const malformed = {
      events: 'oops',
      worldEvents: 5,
      majorEvents: [null, 7, { type: 'major', date: '2026-02-30', title: '坏日期' }, { type: 'major', date: '2026-12-24', title: '   ' }, { title: '缺日期' }],
      userEvents: [{ title: '缺日期' }],
    };
    expect(ingestCalendarContent(card, malformed, ctx({ blockHash: 'bad-1' }))).toBe(true);
    const state = calendarOf(card);
    expect(state.events).toHaveLength(CALENDAR_STATE.events.length);
    expect(state.events.map(event => event.id).sort()).toEqual(CALENDAR_STATE.events.map(event => event.id).sort());
    expect(state.appliedHashes).toEqual(['bad-1']);

    // 第二个坏块：仍被消费并记录 hash，不追加任何东西。
    expect(ingestCalendarContent(card, { events: [null, 42, 'bad', { type: 'world', date: '2026-02-30', title: '坏' }] }, ctx({ blockHash: 'bad-2' }))).toBe(true);
    expect(calendarOf(card).events).toHaveLength(CALENDAR_STATE.events.length);
    expect(calendarOf(card).appliedHashes).toEqual(['bad-1', 'bad-2']);
  });

  it('does not resurrect an AI event deleted locally when the same blockHash is re-scanned', () => {
    const card = makeCard();
    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    let state = calendarOf(card);
    const target = state.events.find(event => event.type === 'world')!;
    const deleted = deleteCalendarEvent(state, target.id, T0 + 500);
    expect(deleted.error).toBeNull();
    expect(deleted.state.events).toHaveLength(3);
    expect(deleted.state.appliedHashes).toEqual(['hash-1']);
    card.modules.calendar = deleted.state;

    expect(ingestCalendarContent(card, OLD_SNAPSHOT, ctx())).toBe(true);
    state = calendarOf(card);
    expect(state.events).toHaveLength(3);
    expect(state.events.some(event => event.id === target.id)).toBe(false);
  });

  it('feeds ingested state into the month view: dots, selected schedule and message counts', () => {
    const card = makeCard();
    ingestCalendarContent(card, OLD_SNAPSHOT, ctx());
    const model = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: calendarOf(card) });
    const day = cellsByDate(model).get('2026-12-24')!;
    expect(day).toMatchObject({ count: 2, eventCount: 3, privateCount: 1, groupCount: 1 });
    expect(day.eventTypes).toEqual(['major', 'user', 'character']);
    expect(model.selectedEvents.map(event => event.type)).toEqual(['user', 'major', 'character']);
    expect(model.selectedEvents.map(event => event.timeLabel)).toEqual(['14:00 - 16:00', '18:30 - 21:00', '20:00']);
    expect(model.monthEventCount).toBe(4);
    expect(model.selectedTotal).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// View smoke test（真实 DOM：四色点/筛选 → 新建 → 删除；聊天日历不倒退）
// ---------------------------------------------------------------------------
describe('calendar AI events · View smoke', () => {
  afterEach(() => {
    phoneStore.state = null;
    stopStore();
    document.body.innerHTML = '';
  });

  it('shows event dots/cards next to chat records, filters by type, creates then deletes a manual event', async () => {
    const card = makeCard();
    card.modules.messages = MESSAGES;
    card.modules.calendar = CALENDAR_STATE;
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(CalendarView);
    try {
      app.mount(host);
      await nextTick();
      expect(host.querySelector('[data-sp-test="calendar-app"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-chips"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-event-chips"]')).not.toBeNull();

      // 翻到 2026 年 12 月（不依赖测试运行时的系统日期）。
      for (let step = 0; step < 60; step += 1) {
        const title = (host.querySelector('[data-sp-test="cal-title"]')?.textContent ?? '').trim();
        const match = /^(\d{4})年\s*(\d{1,2})月$/.exec(title);
        expect(match).not.toBeNull();
        const year = Number(match![1]);
        const month = Number(match![2]);
        if (year === 2026 && month === 12) break;
        const key = year > 2026 || (year === 2026 && month > 12) ? 'cal-prev' : 'cal-next';
        (host.querySelector(`[data-sp-test="${key}"]`) as HTMLButtonElement).click();
        await nextTick();
      }
      expect((host.querySelector('[data-sp-test="cal-title"]')?.textContent ?? '').trim()).toBe('2026年 12月');

      // 选中 12-24：日程 5 条 + 聊天记录 2 条并存，消息数仍是 2。
      (host.querySelector('[data-sp-test="cal-cell-2026-12-24"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-day-title"]')!.textContent).toContain('12月24日');
      expect(host.querySelector('[data-sp-test="cal-day-count"]')!.textContent).toContain('2 条');
      expect(host.querySelectorAll('[data-sp-test="cal-event"]')).toHaveLength(2);
      expect(host.querySelector('[data-sp-test="cal-empty"]')).toBeNull();
      const scheduleTitles = (): string[] => Array.from(host.querySelectorAll('[data-sp-test="cal-event-title"]')).map(el => el.textContent ?? '');
      expect(scheduleTitles()).toHaveLength(5);
      expect(scheduleTitles()[0]).toContain('冬日祭');
      expect(scheduleTitles()).toContain('平安夜校园音乐会');
      expect(scheduleTitles()).toContain('和沐遇露的约定');

      const cell = host.querySelector('[data-sp-test="cal-cell-2026-12-24"]') as HTMLElement;
      expect(cell.querySelector('[data-sp-test="cal-mark"]')!.textContent).toBe('2');
      const dotTypes = Array.from(cell.querySelectorAll('[data-sp-test^="cal-event-dot-"]')).map(el => el.getAttribute('data-sp-test'));
      expect(dotTypes).toEqual(['cal-event-dot-world', 'cal-event-dot-major', 'cal-event-dot-user', 'cal-event-dot-character']);

      // 关掉「大型」：日程只剩 3 条，消息仍是 2 条；再点开恢复 5 条。
      (host.querySelector('[data-sp-test="cal-event-chip-major"]') as HTMLButtonElement).click();
      await nextTick();
      expect(scheduleTitles()).toHaveLength(3);
      expect(scheduleTitles().some(title => title.includes('音乐会'))).toBe(false);
      expect(host.querySelectorAll('[data-sp-test="cal-event"]')).toHaveLength(2);
      expect(host.querySelector('[data-sp-test="cal-day-count"]')!.textContent).toContain('2 条');
      (host.querySelector('[data-sp-test="cal-event-chip-major"]') as HTMLButtonElement).click();
      await nextTick();
      expect(scheduleTitles()).toHaveLength(5);

      // 新建日程弹层：日期默认选中日；提交后写入 state.modules.calendar。
      (host.querySelector('[data-sp-test="cal-add-event"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-event-form"]')).not.toBeNull();
      expect((host.querySelector('[data-sp-test="cal-form-date"]') as HTMLInputElement).value).toBe('2026-12-24');
      const titleInput = host.querySelector('[data-sp-test="cal-form-title"]') as HTMLInputElement;
      titleInput.value = '我的手动日程';
      titleInput.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      (host.querySelector('[data-sp-test="cal-event-submit"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-event-form"]')).toBeNull();
      expect(scheduleTitles()).toHaveLength(6);
      expect(scheduleTitles()).toContain('我的手动日程');
      const saved = phoneStore.state!.modules.calendar as CalendarState;
      expect(saved.events).toHaveLength(9);
      const manual = saved.events.find(event => event.title === '我的手动日程')!;
      expect(manual).toMatchObject({ origin: 'manual', type: 'user', date: '2026-12-24' });
      expect(saved.appliedHashes).toEqual(CALENDAR_STATE.appliedHashes);

      // 删除刚新建的日程：行内二次确认（无 window.confirm）；取消不删、确认才删。
      const findManualItem = (): Element | undefined => Array.from(host.querySelectorAll('[data-sp-test^="cal-schedule-item-"]')).find(el => (el.textContent ?? '').includes('我的手动日程'));
      const item = findManualItem();
      expect(item).toBeDefined();
      (item!.querySelector('[data-sp-test="cal-schedule-delete"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-schedule-delete-cancel"]')).not.toBeNull();
      (host.querySelector('[data-sp-test="cal-schedule-delete-cancel"]') as HTMLButtonElement).click();
      await nextTick();
      expect(scheduleTitles()).toHaveLength(6);
      (findManualItem()!.querySelector('[data-sp-test="cal-schedule-delete"]') as HTMLButtonElement).click();
      await nextTick();
      (host.querySelector('[data-sp-test="cal-schedule-delete-confirm"]') as HTMLButtonElement).click();
      await nextTick();
      expect(scheduleTitles()).toHaveLength(5);
      expect(scheduleTitles()).not.toContain('我的手动日程');
      expect((phoneStore.state!.modules.calendar as CalendarState).events).toHaveLength(8);
      // 聊天日历记录不受日程增删影响。
      expect(host.querySelectorAll('[data-sp-test="cal-event"]')).toHaveLength(2);
      expect(host.querySelector('[data-sp-test="cal-day-count"]')!.textContent).toContain('2 条');
      expect(host.querySelector('[data-sp-test="cal-month-count"]')!.textContent).toContain('3 条手机消息');
    } finally {
      app.unmount();
      host.remove();
    }
  });
});
