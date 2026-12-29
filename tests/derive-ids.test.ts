import { describe, expect, it } from 'vitest';
import { decodeMessageId, parsePhoneMessages } from '../src/modules/messages/core';
import { deriveMessageIds } from '../src/modules/messages/core/derive-ids';

const roleCodeForSender = (sender: string): number => {
  if (sender === '奈奈') return 0x01;
  if (sender === '林深见露') return 0x02;
  return 0x03;
};

describe('deriveMessageIds', () => {
  it('fills ids for private chat messages that only carry a time', () => {
    const input = '私聊：奈奈\n21:34 我也投浅蓝色一票\n21:36 我也觉得';
    const result = deriveMessageIds(input, {
      floor: 1,
      date: '2025-09-05',
      roleCodeForSender,
    });

    expect(result.skippedLines).toEqual([]);
    expect(result.ids.map(item => item.id)).toEqual([
      '000125090521340001',
      '000125090521360001',
    ]);
    expect(result.text.split('\n')).toEqual([
      '私聊：奈奈',
      '000125090521340001 21:34 我也投浅蓝色一票',
      '000125090521360001 21:36 我也觉得',
    ]);

    const parsed = parsePhoneMessages(result.text);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]!.kind).toBe('private');
    expect(parsed[0]!.sender).toBe('奈奈');
    expect(parsed[0]!.floor).toBe(1);
    expect(parsed[0]!.roleCode).toBe(1);
    expect(parsed[1]!.text).toBe('我也觉得');
  });

  it('fills ids for group chat messages with speakers and keeps mentions', () => {
    const input = '群聊：高二(3)班\n22:05 张鹏 周末有人去书店吗？ @月月\n22:07 月月 @000725090522050003 我去';
    const result = deriveMessageIds(input, { floor: 7, date: '2025-09-05', roleCodeForSender });

    expect(result.ids[0]!.sender).toBe('张鹏');
    expect(result.ids[1]!.sender).toBe('月月');
    expect(result.text).toContain('000725090522050003 22:05 张鹏 周末有人去书店吗？ @月月');

    const parsed = parsePhoneMessages(result.text);
    expect(parsed).toHaveLength(2);
    expect(parsed[0]!.kind).toBe('group');
    expect(parsed[0]!.sender).toBe('张鹏');
    expect(parsed[0]!.mentions).toEqual(['月月']);
    expect(parsed[1]!.quotedId).toBe('000725090522050003');
  });

  it('keeps already-numbered lines untouched and reuses their ids', () => {
    const input = '私聊：奈奈\n000125090521340001 21:34 旧消息\n21:34 同分钟的另一条';
    const result = deriveMessageIds(input, { floor: 1, date: '2025-09-05', roleCodeForSender });

    expect(result.text.split('\n')[1]).toBe('000125090521340001 21:34 旧消息');
    // Second message must not collide with the already-used id.
    expect(result.ids[1]!.id).not.toBe('000125090521340001');
    expect(decodeMessageId(result.ids[1]!.id)!.hour).toBe(21);
    expect(decodeMessageId(result.ids[1]!.id)!.minute).toBe(34);
  });

  it('leaves non-phone prose alone', () => {
    const input = '今天天气不错。\n\n她说：21:34 这种普通句子不该被改写。\n私聊：奈奈\n21:40 晚安';
    const result = deriveMessageIds(input, { floor: 2, date: '2025-09-05', roleCodeForSender });

    expect(result.text).toContain('今天天气不错。');
    expect(result.text).toContain('她说：21:34 这种普通句子不该被改写。');
    expect(result.ids).toHaveLength(1);
  });

  it('skips impossible times and group lines without a speaker', () => {
    const input = '群聊：高二(3)班\n25:00 张鹏 时间不对\n22:10\n22:11 张鹏 正常';
    const result = deriveMessageIds(input, { floor: 3, date: '2025-09-05', roleCodeForSender });

    expect(result.ids).toHaveLength(1);
    // `25:00` 是非法时间，记为跳过；`22:10` 没有正文，按普通文本原样保留。
    expect(result.skippedLines).toEqual([2]);
    expect(result.text).toContain('22:10');
  });

  it('assigns unique ids to many messages in the same minute', () => {
    const lines = ['私聊：奈奈'];
    for (let i = 0; i < 5; i += 1) lines.push('21:34 连续消息');
    const result = deriveMessageIds(lines.join('\n'), { floor: 1, date: '2025-09-05', roleCodeForSender });

    expect(result.ids).toHaveLength(5);
    expect(new Set(result.ids.map(item => item.id)).size).toBe(5);
  });
});
