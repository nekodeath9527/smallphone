import { describe, expect, it } from 'vitest';
import {
  findConflicts,
  planConflictResolution,
  summarizeConflicts,
  timeOfId,
} from '../src/modules/messages/core/conflicts';
import { encodeMessageId } from '../src/modules/messages/core/message-id';

function id(dateTime: string, floor: number, roleCode: number): string {
  return encodeMessageId(dateTime, floor, roleCode);
}

describe('findConflicts · 冲突检测', () => {
  it('同会话 + 同楼层 + 同秒 → 判定为冲突', () => {
    const a = id('2025-09-05 21:32:00', 2, 1);
    const b = id('2025-09-05 21:32:00', 2, 2);
    const conflicts = findConflicts([
      { id: a, conversationName: '遇露', sender: '遇露', order: 1 },
      { id: b, conversationName: '遇露', sender: '遇露', order: 2 },
    ]);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]!.count).toBe(2);
    expect(conflicts[0]!.floor).toBe(2);
    expect(conflicts[0]!.time).toBe('21:32:00');
    expect(conflicts[0]!.ids).toEqual([a, b]);
  });

  it('时间不同（哪怕只差 1 秒）不算冲突', () => {
    const a = id('2025-09-05 21:32:00', 2, 1);
    const b = id('2025-09-05 21:32:01', 2, 1);
    expect(findConflicts([
      { id: a, conversationName: '遇露', sender: '遇露' },
      { id: b, conversationName: '遇露', sender: '遇露' },
    ])).toHaveLength(0);
  });

  it('不同楼层/不同会話不算冲突', () => {
    const a = id('2025-09-05 21:32:00', 2, 1);
    const b = id('2025-09-05 21:32:00', 3, 1);
    const c = id('2025-09-05 21:32:00', 2, 1);
    expect(findConflicts([
      { id: a, conversationName: '遇露', sender: '遇露' },
      { id: b, conversationName: '遇露', sender: '遇露' },
    ])).toHaveLength(0);
    expect(findConflicts([
      { id: a, conversationName: '遇露', sender: '遇露' },
      { id: c, conversationName: '张鹏', sender: '张鹏' },
    ])).toHaveLength(0);
  });

  it('三条同秒 → 一组三冲突', () => {
    const list = [
      { id: id('2025-09-05 21:32:00', 2, 1), conversationName: '遇露', sender: '遇露', order: 1 },
      { id: id('2025-09-05 21:32:00', 2, 2), conversationName: '遇露', sender: '遇露', order: 2 },
      { id: id('2025-09-05 21:32:00', 2, 3), conversationName: '遇露', sender: '遇露', order: 3 },
    ];
    const conflicts = findConflicts(list);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]!.count).toBe(3);
  });

  it('无效编号被跳过，不炸', () => {
    expect(findConflicts([
      { id: 'not-an-id', conversationName: 'A', sender: 'A' },
      { id: '', conversationName: 'A', sender: 'A' },
      { id: null as unknown as string, conversationName: 'A', sender: 'A' },
    ])).toHaveLength(0);
  });

  it('空数组 / 单条 → 无冲突', () => {
    expect(findConflicts([])).toHaveLength(0);
    expect(findConflicts([{ id: id('2025-09-05 21:32:00', 2, 1), conversationName: 'A', sender: 'A' }])).toHaveLength(0);
  });

  it('summarizeConflicts 统计组数与条数', () => {
    const conflicts = findConflicts([
      { id: id('2025-09-05 21:32:00', 2, 1), conversationName: 'A', sender: 'A', order: 1 },
      { id: id('2025-09-05 21:32:00', 2, 2), conversationName: 'A', sender: 'A', order: 2 },
      { id: id('2025-09-05 22:10:00', 3, 1), conversationName: 'B', sender: 'B', order: 3 },
      { id: id('2025-09-05 22:10:00', 3, 2), conversationName: 'B', sender: 'B', order: 4 },
      { id: id('2025-09-05 22:10:00', 3, 3), conversationName: 'B', sender: 'B', order: 5 },
    ]);
    expect(summarizeConflicts(conflicts)).toEqual({ groups: 2, messages: 5 });
  });

  it('timeOfId 返回 HH:mm:ss', () => {
    expect(timeOfId(id('2025-09-05 09:05:07', 1, 1))).toBe('09:05:07');
    expect(timeOfId('bad')).toBe('');
  });
});

describe('planConflictResolution · 冲突排序', () => {
  const a = id('2025-09-05 21:32:00', 2, 1);
  const b = id('2025-09-05 21:32:00', 2, 2);

  function group() {
    const conflicts = findConflicts([
      { id: a, conversationName: '遇露', sender: '遇露', order: 1 },
      { id: b, conversationName: '遇露', sender: '遇露', order: 2 },
    ]);
    return conflicts[0]!;
  }

  it('第二条顺延 1 秒并重算编号', () => {
    const result = planConflictResolution(group(), [a, b]);
    expect(result.ok).toBe(true);
    expect(result.changed).toHaveLength(1);
    expect(result.changed[0]!.id).toBe(b);
    expect(result.changed[0]!.time).toBe('21:32:01');
    expect(result.changed[0]!.dateTime).toBe('2025-09-05 21:32:01');
    expect(timeOfId(result.changed[0]!.newId)).toBe('21:32:01');
  });

  it('顺序可以反转：用户把 B 排前面，则 A 被顺延', () => {
    const result = planConflictResolution(group(), [b, a]);
    expect(result.ok).toBe(true);
    expect(result.changed[0]!.id).toBe(a);
    expect(result.changed[0]!.time).toBe('21:32:01');
  });

  it('排序后不再冲突（新编号集合不重复）', () => {
    const result = planConflictResolution(group(), [a, b]);
    const newIds = [a, ...result.changed.map(item => item.newId)];
    const all = new Set(newIds);
    expect(all.size).toBe(newIds.length);
    expect(findConflicts(newIds.map((newId, index) => ({
      id: newId,
      conversationName: '遇露',
      sender: '遇露',
      order: index,
    })))).toHaveLength(0);
  });

  it('被其它消息占用的秒会继续顺延', () => {
    // 占用者必须与 B 同角色码（角色码是编号的一部分，改了就不是同一条消息）。
    const occupied = new Set([id('2025-09-05 21:32:01', 2, 2)]);
    const result = planConflictResolution(group(), [a, b], occupied);
    expect(result.ok).toBe(true);
    expect(result.changed[0]!.time).toBe('21:32:02');
  });

  it('三条冲突时顺延 1 秒、2 秒', () => {
    const c = id('2025-09-05 21:32:00', 2, 3);
    const conflicts = findConflicts([
      { id: a, conversationName: '遇露', sender: '遇露', order: 1 },
      { id: b, conversationName: '遇露', sender: '遇露', order: 2 },
      { id: c, conversationName: '遇露', sender: '遇露', order: 3 },
    ]);
    const result = planConflictResolution(conflicts[0]!, [a, b, c]);
    expect(result.ok).toBe(true);
    expect(result.changed.map(item => item.time)).toEqual(['21:32:01', '21:32:02']);
  });

  it('未列入 orderedIds 的消息追加到末尾', () => {
    const result = planConflictResolution(group(), [b]);
    expect(result.ok).toBe(true);
    // ordered = [b, a]，因此 a 被顺延
    expect(result.changed.map(item => item.id)).toEqual([a]);
  });

  it('不足两条 → 明确失败', () => {
    const single = findConflicts([{ id: a, conversationName: '遇露', sender: '遇露' }]);
    expect(single).toHaveLength(0);
    const result = planConflictResolution(
      { key: 'k', conversationName: '遇露', floor: 2, time: '21:32:00', ids: [a], count: 1 },
      [a],
    );
    expect(result.ok).toBe(false);
    expect(result.error).toContain('不足两条');
  });

  it('跨日顺延（23:59:59 → 次日 00:00:00）不报错', () => {
    const late1 = id('2025-09-05 23:59:59', 2, 1);
    const late2 = id('2025-09-05 23:59:59', 2, 2);
    const conflicts = findConflicts([
      { id: late1, conversationName: '遇露', sender: '遇露', order: 1 },
      { id: late2, conversationName: '遇露', sender: '遇露', order: 2 },
    ]);
    const result = planConflictResolution(conflicts[0]!, [late1, late2]);
    expect(result.ok).toBe(true);
    expect(result.changed[0]!.dateTime).toBe('2025-09-06 00:00:00');
  });

  it('同秒多条同角色码（编号完全一致）也能处理', () => {
    const dup = id('2025-09-05 21:32:00', 2, 1);
    const conflicts = findConflicts([
      { id: dup, conversationName: '遇露', sender: '遇露', order: 1 },
      { id: dup, conversationName: '遇露', sender: '遇露', order: 2 },
    ]);
    expect(conflicts).toHaveLength(1);
    const result = planConflictResolution(conflicts[0]!, [dup, dup]);
    expect(result.ok).toBe(true);
    // 第一条保持，第二条必须拿到不同编号。
    expect(result.changed[0]!.newId).not.toBe(dup);
  });
});
