import { describe, expect, it } from 'vitest';
import {
  buildCalendarViewModel,
  collectCalendarRecords,
  defaultSelectedForMonth,
  monthOfDate,
  parseDateKey,
  toDateKey,
} from '../src/modules/calendar/view-model';

function rec(
  id: string,
  kind: 'private' | 'group',
  conversationName: string,
  sender: string,
  dateTime: string,
  text: string,
) {
  return { id, kind, conversationName, sender, dateTime, time: dateTime.slice(11, 16), text };
}

const RECORDS = [
  rec('r1', 'private', '奈奈', '奈奈', '2026-12-23 23:31:00', '晚上好，晚霞我也看到了。'),
  rec('r2', 'private', '奈奈', '奈奈', '2026-12-24 23:50:00', '刚到家，今天聊得很开心。'),
  rec('r3', 'group', '高二(3)班', 'みっげつ', '2026-12-24 23:53:00', '晚安啦 @奈奈'),
  rec('r4', 'group', '高二(3)班', '林深见露', '2026-12-24 23:54:00', '明天见'),
  rec('r5', 'private', '林深见露', '林深见露', '2026-12-24 23:58:00', '睡了吗？'),
  rec('r7', 'private', '奈奈', '奈奈', '2026-11-30 20:00:00', '上个月的一条'),
  // 坏数据：没有合法日期或字段缺失 → 忽略，不崩溃。
  { id: 'bad1', kind: 'private', conversationName: '坏', sender: '坏', text: '没有时间', dateTime: '', time: '' },
  { id: 'bad2', kind: 'private', conversationName: '坏', sender: '坏', text: '日期非法', dateTime: '2026-02-30 10:00:00', time: '10:00' },
  { id: 'bad3', kind: 'weird', conversationName: '坏', sender: '坏', text: '类型不对', dateTime: '2026-12-24 10:00:00', time: '10:00' },
  'not-a-record',
];

const state = { records: RECORDS };
const TODAY = '2026-12-24';
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function weekdayOf(dateKey: string): string {
  const d = new Date(Number(dateKey.slice(0, 4)), Number(dateKey.slice(5, 7)) - 1, Number(dateKey.slice(8, 10)));
  return WEEKDAYS[d.getDay()]!;
}

describe('calendar view model', () => {
  it('builds a 6×7 December 2026 grid with real adjacent dates', () => {
    const model = buildCalendarViewModel(state, { today: TODAY });
    expect(model.year).toBe(2026);
    expect(model.month).toBe(12);
    expect(model.monthLabel).toBe('2026年 12月');
    expect(model.weekdayLabels).toEqual(WEEKDAYS);
    expect(model.weeks).toHaveLength(6);
    expect(model.weeks.every(week => week.days.length === 7)).toBe(true);

    const cells = model.weeks.flatMap(week => week.days);
    expect(cells).toHaveLength(42);
    // 2026-12-01 是周二 → 第一行前面是周日 11-29、周一 11-30。
    expect(cells[0]!.date).toBe('2026-11-29');
    expect(cells[0]!.inMonth).toBe(false);
    expect(cells[0]!.day).toBe(29);
    expect(cells[2]!.date).toBe('2026-12-01');
    expect(cells[2]!.inMonth).toBe(true);
    expect(cells.filter(cell => cell.inMonth)).toHaveLength(31);
    expect(cells.at(-1)!.date).toBe('2027-01-09');
    expect(cells.at(-1)!.inMonth).toBe(false);
    // 相邻月份补位格子不显示消息计数/标记。
    expect(cells[0]!.count).toBe(0);
    // 今天（12-24）只标一次。
    expect(cells.filter(cell => cell.isToday).map(cell => cell.date)).toEqual(['2026-12-24']);
  });

  it("aggregates each day's message counts and marks today/selected plus month total", () => {
    const model = buildCalendarViewModel(state, { today: TODAY });
    const cells = model.weeks.flatMap(week => week.days);
    const byDate = new Map(cells.map(cell => [cell.date, cell]));
    expect(byDate.get('2026-12-23')).toMatchObject({ count: 1, privateCount: 1, groupCount: 0 });
    expect(byDate.get('2026-12-24')).toMatchObject({ count: 4, privateCount: 2, groupCount: 2, isToday: true, isSelected: true });
    expect(byDate.get('2026-12-25')).toMatchObject({ count: 0 });
    expect(model.monthMessageCount).toBe(5); // 12-23 一条 + 12-24 四条；11-30 的不算，坏数据不计
    expect(model.selectedDate).toBe('2026-12-24');
  });

  it('lists the selected day messages in time order with title, sender and summaries', () => {
    const model = buildCalendarViewModel(state, { today: TODAY });
    expect(model.selectedTitle).toBe(`12月24日 周${weekdayOf('2026-12-24')}的聊天记录`);
    expect(model.selectedTotal).toBe(4);
    expect(model.selectedItems.map(item => item.id)).toEqual(['r2', 'r3', 'r4', 'r5']);
    expect(model.selectedItems.map(item => item.time)).toEqual(['23:50', '23:53', '23:54', '23:58']);
    expect(model.selectedItems.map(item => item.kindLabel)).toEqual(['私聊', '群聊', '群聊', '私聊']);
    expect(model.selectedItems[1]).toMatchObject({ conversationName: '高二(3)班', sender: 'みっげつ', summary: '晚安啦 @奈奈' });
  });

  it('filters marks, month totals and day list by private / group', () => {
    const priv = buildCalendarViewModel(state, { today: TODAY, kind: 'private' });
    const privCells = new Map(priv.weeks.flatMap(week => week.days).map(cell => [cell.date, cell]));
    expect(privCells.get('2026-12-24')).toMatchObject({ count: 2, privateCount: 2, groupCount: 0 });
    expect(priv.monthMessageCount).toBe(3);
    expect(priv.selectedItems.map(item => item.id)).toEqual(['r2', 'r5']);

    const group = buildCalendarViewModel(state, { today: TODAY, kind: 'group' });
    const groupCells = new Map(group.weeks.flatMap(week => week.days).map(cell => [cell.date, cell]));
    expect(groupCells.get('2026-12-24')).toMatchObject({ count: 2, privateCount: 0, groupCount: 2 });
    expect(groupCells.get('2026-12-23')).toMatchObject({ count: 0 });
    expect(group.monthMessageCount).toBe(2);
    expect(group.selectedItems.map(item => item.id)).toEqual(['r3', 'r4']);
  });

  it('supports selecting another day, including days without messages', () => {
    const d23 = buildCalendarViewModel(state, { today: TODAY, selectedDate: '2026-12-23' });
    expect(d23.selectedItems.map(item => item.id)).toEqual(['r1']);
    expect(d23.selectedTitle).toBe(`12月23日 周${weekdayOf('2026-12-23')}的聊天记录`);
    expect(d23.weeks.flatMap(week => week.days).find(cell => cell.date === '2026-12-23')!.isSelected).toBe(true);

    const d25 = buildCalendarViewModel(state, { today: TODAY, selectedDate: '2026-12-25' });
    expect(d25.selectedItems).toEqual([]);
    expect(d25.selectedTotal).toBe(0);
    expect(d25.selectedTitle).toContain('12月25日');
  });

  it('navigates to another month and counts only that month', () => {
    const nov = buildCalendarViewModel(state, { today: TODAY, viewYear: 2026, viewMonth: 11 });
    expect(nov.monthLabel).toBe('2026年 11月');
    expect(nov.selectedDate).toBe('2026-11-01'); // 今天不在 11 月 → 默认选 1 号
    expect(nov.selectedItems).toEqual([]);
    expect(nov.monthMessageCount).toBe(1);
    expect(nov.weeks.flatMap(week => week.days).find(cell => cell.date === '2026-11-30')!.count).toBe(1);

    // 13 月归一化到 2027 年 1 月。
    const jan = buildCalendarViewModel(state, { today: TODAY, viewYear: 2026, viewMonth: 13 });
    expect(jan.monthLabel).toBe('2027年 1月');
    expect(jan.monthMessageCount).toBe(0);
  });

  it('ignores malformed records and handles empty/broken module state', () => {
    expect(collectCalendarRecords(state).map(record => record.id)).toEqual(['r1', 'r2', 'r3', 'r4', 'r5', 'r7']);
    expect(collectCalendarRecords(null)).toEqual([]);
    expect(collectCalendarRecords({ records: 'oops' })).toEqual([]);

    const empty = buildCalendarViewModel(undefined, { today: TODAY });
    expect(empty.monthMessageCount).toBe(0);
    expect(empty.selectedItems).toEqual([]);
    expect(empty.weeks.flatMap(week => week.days).every(cell => cell.count === 0)).toBe(true);
  });

  it('exposes date helpers used for navigation', () => {
    expect(toDateKey(new Date(2026, 11, 24))).toBe('2026-12-24');
    expect(parseDateKey('2026-12-24 23:50:00')).toMatchObject({ date: '2026-12-24', year: 2026, month: 12, day: 24 });
    expect(parseDateKey('2026/12/5')).toMatchObject({ date: '2026-12-05' });
    expect(parseDateKey('2026-02-30')).toBeNull();
    expect(parseDateKey('abc')).toBeNull();
    expect(monthOfDate('2026-12-24')).toEqual({ year: 2026, month: 12 });
    expect(monthOfDate('bad')).toBeNull();
    expect(defaultSelectedForMonth(2026, 12, TODAY)).toBe('2026-12-24');
    expect(defaultSelectedForMonth(2026, 11, TODAY)).toBe('2026-11-01');
  });
});
