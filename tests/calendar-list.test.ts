/**
 * 旧 V6.19「日历」补齐项的回归测试（0.2.4）。
 *
 * 覆盖旧版有、0.2.3 之前缺的三块：
 * 1. 「列表 / 月历」切换 + 「所有日程」列表视图（标题「所有日程」、`N项`、今天/明天/`M月D日 周X` 日期徽标、
 *    跨月全量、按日期→全天→时间排序、类型筛选同步、行内删除）；
 * 2. 月格 `has-event` 类与 `hasMessages/hasEvent` 字段（旧版 day-cell 的 has-event）；
 * 3. 旧版可选 `icon`（FontAwesome 类名）→ 可展示字形 `iconGlyph`，日程卡与列表都渲染。
 *
 * 只读公共纯函数 + 真实 DOM；不改动既有测试文件。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import CalendarView from '../src/modules/calendar/View.vue';
import {
  CALENDAR_EVENT_META,
  CALENDAR_EVENT_TYPES,
  calendarEventIconGlyph,
  normalizeCalendarEvent,
  normalizeCalendarState,
  toCalendarEventView,
  type CalendarState,
} from '../src/modules/calendar/event-model';
import {
  buildCalendarListViewModel,
  buildCalendarViewModel,
  calendarDayBadge,
  parseDateKey,
} from '../src/modules/calendar/view-model';

const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();
const TODAY = '2026-12-24';

/** 跨月事件集：12/24（三类）、12/31、2027-01-01、以及「今天/明天」徽标用到的 12/25。 */
const EVENT_ROWS = [
  { id: 'ev-world-24', type: 'world', date: '2026-12-24', title: '冬日祭', description: '校园里的冬日祭典。' },
  { id: 'ev-user-14', type: 'user', date: '2026-12-24', startTime: '14:00', endTime: '16:00', title: '图书馆复习', location: '图书馆三楼' },
  { id: 'ev-char-20', type: 'character', date: '2026-12-24', startTime: '20:00', time: '20:00', title: '和沐遇露的约定', character: '沐遇露' },
  { id: 'ev-user-25', type: 'user', date: '2026-12-25', startTime: '10:00', endTime: '11:00', title: '圣诞购物' },
  { id: 'ev-world-31', type: 'world', date: '2026-12-31', title: '跨年夜' },
  { id: 'ev-major-jan', type: 'major', date: '2027-01-01', startTime: '19:00', endTime: '21:00', title: '元旦演出' },
];

const CALENDAR_STATE: CalendarState = normalizeCalendarState({ events: EVENT_ROWS }, T0);

const MESSAGES = {
  records: [
    { id: 'm1', kind: 'private', conversationName: '奈奈', sender: '奈奈', dateTime: '2026-12-24 23:50:00', time: '23:50', text: '晚安，明天见。' },
    { id: 'm2', kind: 'group', conversationName: '高二(3)班', sender: '林深见露', dateTime: '2026-12-24 23:53:00', time: '23:53', text: '明天见' },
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

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
function weekdayOf(dateKey: string): string {
  const parsed = parseDateKey(dateKey)!;
  return WEEKDAYS[new Date(parsed.year, parsed.month - 1, parsed.day).getDay()]!;
}

// ---------------------------------------------------------------------------
// 日期徽标（旧版 O() 函数口径）
// ---------------------------------------------------------------------------
describe('calendar list · day badges (legacy 今天/明天/M月D日 周X)', () => {
  it('labels today and tomorrow with M/D, everything else with month/day/weekday', () => {
    expect(calendarDayBadge('2026-12-24', TODAY)).toBe('今天 12/24');
    expect(calendarDayBadge('2026-12-25', TODAY)).toBe('明天 12/25');
    expect(calendarDayBadge('2026-12-23', TODAY)).toBe(`12月23日 周${weekdayOf('2026-12-23')}`);
    expect(calendarDayBadge('2026-12-31', TODAY)).toBe(`12月31日 周${weekdayOf('2026-12-31')}`);
    // 跨年：12/31 的明天是 2027-01-01，不该显示成「明天」以外的错误格式。
    expect(calendarDayBadge('2027-01-01', '2026-12-31')).toBe('明天 1/1');
    expect(calendarDayBadge('2027-01-01', TODAY)).toBe(`1月1日 周${weekdayOf('2027-01-01')}`);
    // 接受 Date 作为 today；非法日期原样返回。
    expect(calendarDayBadge('2026-12-24', new Date(2026, 11, 24))).toBe('今天 12/24');
    expect(calendarDayBadge('bad', TODAY)).toBe('bad');
  });
});

// ---------------------------------------------------------------------------
// 列表视图模型（旧版「所有日程」）
// ---------------------------------------------------------------------------
describe('calendar list · 所有日程 view model', () => {
  it('lists every event across months in legacy order with total and N项 label', () => {
    const list = buildCalendarListViewModel(CALENDAR_STATE, { today: TODAY });
    expect(list.title).toBe('所有日程');
    expect(list.total).toBe(6);
    expect(list.countLabel).toBe('6项');
    // 日期升序 → 全天优先 → 时间 → 类型 → 标题。
    expect(list.items.map(item => item.id)).toEqual([
      'ev-world-24', 'ev-user-14', 'ev-char-20',
      'ev-user-25', 'ev-world-31', 'ev-major-jan',
    ]);
    expect(list.items.map(item => item.dayBadge)).toEqual([
      '今天 12/24', '今天 12/24', '今天 12/24',
      '明天 12/25',
      `12月31日 周${weekdayOf('2026-12-31')}`,
      `1月1日 周${weekdayOf('2027-01-01')}`,
    ]);
    expect(list.items.map(item => item.dateLabel)).toEqual(['12月24日', '12月24日', '12月24日', '12月25日', '12月31日', '1月1日']);
    // 每条都带完整事件视图字段（类型徽标/时间/元信息）。
    expect(list.items[0]).toMatchObject({ fullTypeLabel: '世界事件', timeLabel: '全天', typeLabel: '世界' });
    expect(list.items[1]!.meta.map(row => [row.key, row.value])).toEqual([['location', '图书馆三楼']]);
  });

  it('honours the event type filter and reports 0项 for an empty selection', () => {
    const none = buildCalendarListViewModel(CALENDAR_STATE, { today: TODAY, eventTypes: [] });
    expect(none.items).toEqual([]);
    expect(none.total).toBe(0);
    expect(none.countLabel).toBe('0项');

    const characterOnly = buildCalendarListViewModel(CALENDAR_STATE, { today: TODAY, eventTypes: ['character'] });
    expect(characterOnly.items.map(item => item.id)).toEqual(['ev-char-20']);

    const two = buildCalendarListViewModel(CALENDAR_STATE, { today: TODAY, eventTypes: ['major', 'world'] });
    expect(two.items.map(item => item.id)).toEqual(['ev-world-24', 'ev-world-31', 'ev-major-jan']);
    expect(two.countLabel).toBe('3项');
  });

  it('tolerates empty / legacy snapshot / garbage calendar state', () => {
    expect(buildCalendarListViewModel(undefined, { today: TODAY })).toMatchObject({ items: [], total: 0, countLabel: '0项' });
    for (const bad of [null, 'oops', 42, { events: 'x' }, { events: [null, { title: '坏' }] }]) {
      expect(buildCalendarListViewModel(bad, { today: TODAY }).items).toEqual([]);
    }
    const legacy = buildCalendarListViewModel({
      date: '2026年12月24日',
      worldEvents: [{ id: 'w1', date: '2026-12-25', title: '圣诞节' }],
      characterEvents: [{ id: 'c1', date: '2026-12-24', time: '20:00', title: '约定', character: '沐遇露' }],
    }, { today: TODAY });
    expect(legacy.items.map(item => item.id)).toEqual(['c1', 'w1']);
    expect(legacy.items.map(item => item.dayBadge)).toEqual(['今天 12/24', '明天 12/25']);
  });
});

// ---------------------------------------------------------------------------
// 旧版 icon 字段 → 可展示字形
// ---------------------------------------------------------------------------
describe('calendar list · legacy icon field', () => {
  it('maps FontAwesome class names to equivalent glyphs and keeps short text/emoji', () => {
    expect(calendarEventIconGlyph('fa-star')).toBe('⭐');
    expect(calendarEventIconGlyph('fas fa-birthday-cake')).toBe('🎂');
    expect(calendarEventIconGlyph('fa-solid fa-mug-hot')).toBe('☕');
    expect(calendarEventIconGlyph('🎄')).toBe('🎄');
    expect(calendarEventIconGlyph('  🎁  ')).toBe('🎁');
    // 未收录的纯 FA 类名 / 过长文本 / 含标记字符 → 不展示（绝不注入 HTML）。
    expect(calendarEventIconGlyph('fa-unknown-thing')).toBe('');
    expect(calendarEventIconGlyph('fas fa-something-else')).toBe('');
    expect(calendarEventIconGlyph('<script>')).toBe('');
    expect(calendarEventIconGlyph('')).toBe('');
  });

  it('exposes iconGlyph on the event view and in the list model', () => {
    const view = toCalendarEventView(normalizeCalendarEvent({
      type: 'world', date: '2026-12-25', title: '圣诞节', icon: 'fa-tree',
    }, { now: T0 })!);
    expect(view.iconGlyph).toBe('🎄');

    const plain = toCalendarEventView(normalizeCalendarEvent({ type: 'user', date: '2026-12-24', title: '无图标' }, { now: T0 })!);
    expect(plain.iconGlyph).toBe('');

    const list = buildCalendarListViewModel({
      events: [{ id: 'i1', type: 'character', date: '2026-12-24', title: '生日', icon: 'fa-birthday-cake', character: '沐遇露' }],
    }, { today: TODAY });
    expect(list.items[0]!.iconGlyph).toBe('🎂');
  });
});

// ---------------------------------------------------------------------------
// 月格 has-event / hasMessages（旧版 day-cell 类）
// ---------------------------------------------------------------------------
describe('calendar list · month cell has-event flags', () => {
  it('marks hasEvent for days with events or messages, and hasMessages only for messages', () => {
    const model = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE });
    const cells = new Map(model.weeks.flatMap(week => week.days).map(cell => [cell.date, cell]));

    const d24 = cells.get('2026-12-24')!;
    expect(d24).toMatchObject({ hasEvent: true, hasMessages: true, eventCount: 3, count: 2 });

    const d25 = cells.get('2026-12-25')!;
    expect(d25).toMatchObject({ hasEvent: true, hasMessages: false, eventCount: 1, count: 0 });

    const d31 = cells.get('2026-12-31')!;
    expect(d31).toMatchObject({ hasEvent: true, hasMessages: false, eventCount: 1 });

    const d26 = cells.get('2026-12-26')!;
    expect(d26).toMatchObject({ hasEvent: false, hasMessages: false, eventCount: 0, count: 0 });
  });

  it('keeps has-event events-only: a day with messages but no event is not has-event', () => {
    const model = buildCalendarViewModel(
      { records: [{ id: 'only-msg', kind: 'private', conversationName: '奈奈', sender: '奈奈', dateTime: '2026-12-26 10:00:00', time: '10:00', text: '只有消息' }] },
      { today: TODAY, calendarState: CALENDAR_STATE },
    );
    const cells = new Map(model.weeks.flatMap(week => week.days).map(cell => [cell.date, cell]));
    expect(cells.get('2026-12-26')).toMatchObject({ hasEvent: false, hasMessages: true, count: 1, eventCount: 0 });
  });

  it('drops hasEvent when the type filter hides every event on that day', () => {
    const model = buildCalendarViewModel(MESSAGES, {
      today: TODAY, calendarState: CALENDAR_STATE, eventTypes: ['character'],
    });
    const cells = new Map(model.weeks.flatMap(week => week.days).map(cell => [cell.date, cell]));
    expect(cells.get('2026-12-24')).toMatchObject({ hasEvent: true, eventCount: 1, hasMessages: true });
    expect(cells.get('2026-12-25')).toMatchObject({ hasEvent: false, eventCount: 0, hasMessages: false });
    expect(cells.get('2026-12-31')).toMatchObject({ hasEvent: false });
  });

  it('keeps hasMessages false and hasEvent false for out-of-month padding cells', () => {
    const model = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE });
    const out = model.weeks.flatMap(week => week.days).filter(cell => !cell.inMonth);
    expect(out.length).toBeGreaterThan(0);
    expect(out.every(cell => cell.hasEvent === false && cell.hasMessages === false)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 真实 DOM：列表 / 月历 切换
// ---------------------------------------------------------------------------
describe('calendar list · View switching', () => {
  afterEach(() => {
    phoneStore.state = null;
    stopStore();
    document.body.innerHTML = '';
  });

  it('toggles between the month view and a full 所有日程 list, then deletes from the list', async () => {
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

      // 默认月历视图：有月历卡、日程卡、聊天卡；没有列表卡。
      expect(host.querySelector('[data-sp-test="cal-view-toggle"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-view-toggle"]')!.getAttribute('aria-pressed')).toBe('false');
      expect(host.querySelector('[data-sp-test="cal-title"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-schedule"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-chat-section"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-list"]')).toBeNull();

      // 切到列表：列表卡出现，月历/日程/聊天卡消失；标题与计数是旧版口径。
      (host.querySelector('[data-sp-test="cal-view-toggle"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-view-toggle"]')!.getAttribute('aria-pressed')).toBe('true');
      expect(host.querySelector('[data-sp-test="cal-title"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="cal-schedule"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="cal-chat-section"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="cal-list"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-list-title"]')!.textContent).toContain('所有日程');
      expect(host.querySelector('[data-sp-test="cal-list-count"]')!.textContent).toBe('6项');

      const listTitles = (): string[] => Array.from(host.querySelectorAll('[data-sp-test="cal-list-event-title"]')).map(el => (el.textContent ?? '').trim());
      expect(listTitles()).toEqual(['冬日祭', '图书馆复习', '和沐遇露的约定', '圣诞购物', '跨年夜', '元旦演出']);
      // 跨月全量：包含 2027-01-01 的元旦演出（月历视图下 12 月看不到它）。
      expect(listTitles()).toContain('元旦演出');
      const badges = Array.from(host.querySelectorAll('[data-sp-test="cal-list-day"]')).map(el => el.textContent ?? '');
      // View 用真实时钟算「今天/明天」，所以这里只校验形状；精确口径由 calendarDayBadge 的注入式用例覆盖。
      expect(badges).toHaveLength(6);
      expect(badges.every(text => /^(今天|明天) \d{1,2}\/\d{1,2}$/.test(text) || /^\d{1,2}月\d{1,2}日 周[日一二三四五六]$/.test(text))).toBe(true);

      // 类型筛选在列表里同样生效（关掉「角色」→ 少一条）。
      (host.querySelector('[data-sp-test="cal-event-chip-character"]') as HTMLButtonElement).click();
      await nextTick();
      expect(listTitles()).toHaveLength(5);
      expect(listTitles()).not.toContain('和沐遇露的约定');
      expect(host.querySelector('[data-sp-test="cal-list-count"]')!.textContent).toBe('5项');
      (host.querySelector('[data-sp-test="cal-event-chip-character"]') as HTMLButtonElement).click();
      await nextTick();
      expect(listTitles()).toHaveLength(6);

      // 列表内删除：行内二次确认，取消不删、确认才删，并写入 state。
      const findItem = (title: string): Element | undefined =>
        Array.from(host.querySelectorAll('[data-sp-test^="cal-list-item-"]')).find(el => (el.textContent ?? '').includes(title));
      expect(findItem('跨年夜')).toBeDefined();
      (findItem('跨年夜')!.querySelector('[data-sp-test="cal-list-delete"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-list-delete-cancel"]')).not.toBeNull();
      (host.querySelector('[data-sp-test="cal-list-delete-cancel"]') as HTMLButtonElement).click();
      await nextTick();
      expect(listTitles()).toHaveLength(6);
      (findItem('跨年夜')!.querySelector('[data-sp-test="cal-list-delete"]') as HTMLButtonElement).click();
      await nextTick();
      (host.querySelector('[data-sp-test="cal-list-delete-confirm"]') as HTMLButtonElement).click();
      await nextTick();
      expect(listTitles()).toHaveLength(5);
      expect(listTitles()).not.toContain('跨年夜');
      expect(host.querySelector('[data-sp-test="cal-list-count"]')!.textContent).toBe('5项');
      expect((phoneStore.state!.modules.calendar as CalendarState).events).toHaveLength(5);

      // 切回月历：月历/日程/聊天卡恢复。
      (host.querySelector('[data-sp-test="cal-view-toggle"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-title"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-list"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="cal-schedule"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-chat-section"]')).not.toBeNull();
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('shows the legacy empty text and hidden-type hint when the list has no events', async () => {
    const card = makeCard();
    card.modules.messages = MESSAGES;
    card.modules.calendar = normalizeCalendarState({ events: [] }, T0);
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(CalendarView);
    try {
      app.mount(host);
      await nextTick();
      (host.querySelector('[data-sp-test="cal-view-toggle"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-list-empty"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="cal-list-empty"]')!.textContent).toContain('暂无日程安排');
      expect(host.querySelectorAll('[data-sp-test^="cal-list-item-"]')).toHaveLength(0);
      expect(host.querySelector('[data-sp-test="cal-list-count"]')!.textContent).toBe('0项');
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('renders the mapped icon glyph next to event titles in both views', async () => {
    const card = makeCard();
    card.modules.messages = MESSAGES;
    card.modules.calendar = normalizeCalendarState({
      events: [
        { id: 'i1', type: 'world', date: '2026-12-24', title: '冬日祭', icon: 'fa-tree' },
        { id: 'i2', type: 'user', date: '2026-12-24', startTime: '14:00', endTime: '16:00', title: '图书馆复习' },
      ],
    }, T0);
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(CalendarView);
    try {
      app.mount(host);
      await nextTick();
      // 直接选 12-24（今天）→ 日程卡里第一条带 🎄。
      const cell = host.querySelector('[data-sp-test^="cal-cell-"][data-sp-test$="-12-24"]') as HTMLButtonElement | null;
      if (cell) {
        cell.click();
        await nextTick();
      }
      const scheduleTitles = Array.from(host.querySelectorAll('[data-sp-test="cal-event-title"]')).map(el => (el.textContent ?? '').trim());
      expect(scheduleTitles).toContain('🎄冬日祭');
      expect(scheduleTitles).toContain('图书馆复习');

      (host.querySelector('[data-sp-test="cal-view-toggle"]') as HTMLButtonElement).click();
      await nextTick();
      const listTitles = Array.from(host.querySelectorAll('[data-sp-test="cal-list-event-title"]')).map(el => (el.textContent ?? '').trim());
      expect(listTitles).toContain('🎄冬日祭');
      expect(listTitles).toContain('图书馆复习');
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('prefills the legacy 09:00 / 10:00 defaults and follows the type switch', async () => {
    const card = makeCard();
    card.modules.messages = MESSAGES;
    card.modules.calendar = normalizeCalendarState({ events: [] }, T0);
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(CalendarView);
    try {
      app.mount(host);
      await nextTick();
      (host.querySelector('[data-sp-test="cal-add-event"]') as HTMLButtonElement).click();
      await nextTick();
      // 默认类型「个人」→ 旧版默认 09:00 / 10:00。
      expect((host.querySelector('[data-sp-test="cal-form-start"]') as HTMLInputElement).value).toBe('09:00');
      expect((host.querySelector('[data-sp-test="cal-form-end"]') as HTMLInputElement).value).toBe('10:00');

      // 切到「世界」→ 时间输入隐藏（全天）；切回「角色」→ 恢复默认区间。
      (host.querySelector('[data-sp-test="cal-form-type-world"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="cal-form-start"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="cal-form-end"]')).toBeNull();
      (host.querySelector('[data-sp-test="cal-form-type-character"]') as HTMLButtonElement).click();
      await nextTick();
      expect((host.querySelector('[data-sp-test="cal-form-start"]') as HTMLInputElement).value).toBe('09:00');
      expect((host.querySelector('[data-sp-test="cal-form-end"]') as HTMLInputElement).value).toBe('10:00');

      // 已手填的时间在切类型时不被覆盖。
      const start = host.querySelector('[data-sp-test="cal-form-start"]') as HTMLInputElement;
      start.value = '19:30';
      start.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      (host.querySelector('[data-sp-test="cal-form-type-major"]') as HTMLButtonElement).click();
      await nextTick();
      expect((host.querySelector('[data-sp-test="cal-form-start"]') as HTMLInputElement).value).toBe('19:30');

      // 世界事件落库仍丢弃时间（旧版口径）。
      (host.querySelector('[data-sp-test="cal-form-type-world"]') as HTMLButtonElement).click();
      await nextTick();
      const title = host.querySelector('[data-sp-test="cal-form-title"]') as HTMLInputElement;
      title.value = '世界级事件';
      title.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      (host.querySelector('[data-sp-test="cal-event-submit"]') as HTMLButtonElement).click();
      await nextTick();
      const saved = (phoneStore.state!.modules.calendar as CalendarState).events.find(event => event.title === '世界级事件')!;
      expect(saved).toMatchObject({ type: 'world', startTime: '', endTime: '', time: '', origin: 'manual' });
    } finally {
      app.unmount();
      host.remove();
    }
  });
});

// ---------------------------------------------------------------------------
// 与既有月历语义不冲突（回归护栏）
// ---------------------------------------------------------------------------
describe('calendar list · no regression on the chat-calendar layer', () => {
  it('keeps the month model message counts untouched by the new flags', () => {
    const model = buildCalendarViewModel(MESSAGES, { today: TODAY, calendarState: CALENDAR_STATE });
    expect(model.monthMessageCount).toBe(2);
    expect(model.selectedTotal).toBe(2);
    expect(model.selectedTitle).toContain('的聊天记录');
    expect(model.eventTypes).toEqual([...CALENDAR_EVENT_TYPES]);
    expect(CALENDAR_EVENT_META.world.color).toBe('#ff6b6b');
  });
});
