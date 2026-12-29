/**
 * V0.2 phone_ 标签协议核心测试（§1–§2）。
 */
import { describe, expect, it } from 'vitest';
import {
  blockTimeWithSequence,
  decodeMessageId20,
  encodeMessageId20,
  extractPhoneBlocks,
  isValidMessageId20,
  parsePhoneMessageBlock,
  stripPhoneBlocks,
  Message20Error,
} from '../src/modules/messages/core/phone-protocol';

describe('20 位消息编号（§2.5）', () => {
  it('编码：楼层 4 hex + 时间 12 位 + 聊天编号 4 hex', () => {
    const id = encodeMessageId20({ dateTime: '2025-09-05 21:34:00', floor: 1, chatCode: 1 });
    expect(id).toBe('00012509052134000001');
    expect(id).toHaveLength(20);
  });

  it('解码往返：楼层 / 聊天编号 / 时间一致', () => {
    const id = encodeMessageId20('2026-12-26 09:05', 0x1234, 0xabcd);
    expect(id).toBe('1234261226090500ABCD');
    const decoded = decodeMessageId20(id);
    expect(decoded).not.toBeNull();
    expect(decoded!.floor).toBe(0x1234);
    expect(decoded!.chatCode).toBe(0xabcd);
    expect(decoded!.chatHex).toBe('ABCD');
    expect(decoded!.dateTime).toBe('2026-12-26 09:05:00');
    expect(decoded!.time).toBe('09:05');
  });

  it('非法输入抛 Message20Error：聊天编号 0000 保留、楼层 0', () => {
    expect(() => encodeMessageId20({ dateTime: '2025-01-01 00:00', floor: 1, chatCode: 0 })).toThrow(Message20Error);
    expect(() => encodeMessageId20({ dateTime: '2025-01-01 00:00', floor: 0, chatCode: 1 })).toThrow(Message20Error);
    expect(() => encodeMessageId20({ dateTime: '2025-01-01 00:00', floor: 1, chatCode: 0x10000 })).toThrow(Message20Error);
  });

  it('解码拒绝：小写 / 长度不对 / 0000 楼层 / 0000 聊天 / 时间不存在', () => {
    expect(decodeMessageId20('0001250905213400')).toBeNull();
    expect(decodeMessageId20('0001250905213400000a')).toBeNull();
    expect(decodeMessageId20('00002509052134000001')).toBeNull();
    expect(decodeMessageId20('00012509052134000000')).toBeNull();
    expect(decodeMessageId20('00012509053234000001')).toBeNull(); // 32 日
    expect(isValidMessageId20('00012509052134000001')).toBe(true);
  });

  it('Date 输入取本地墙上时间', () => {
    const id = encodeMessageId20({ dateTime: new Date(2025, 8, 5, 21, 34, 5), floor: 3, chatCode: 7 });
    expect(id).toBe('00032509052134050007');
    const decoded = decodeMessageId20(id);
    expect(decoded!.time).toBe('21:34:05');
    expect(decoded!.second).toBe(5);
  });
});

describe('phone_ 块抽取（§1）', () => {
  it('抽取多个块并保留顺序与 moduleName', () => {
    const text = [
      '剧情开头。',
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:34',
      '01:你好',
      '</phone_message>',
      '中间的剧情。',
      '<phone_forum>{"pinned":[]}</phone_forum>',
      '<phone_message>',
      '群聊:0002 主视角:00 时间:22:00',
      '01:甲',
      '02:乙',
      '</phone_message>',
    ].join('\n');
    const blocks = extractPhoneBlocks(text);
    expect(blocks.map(block => block.moduleName)).toEqual(['message', 'forum', 'message']);
    expect(blocks[0]!.body).toContain('私聊:0001');
    expect(blocks[1]!.hash).toBe(blocks[1]!.hash);
  });

  it('未知 phone_ 标签照常返回（捕获忽略由调用方决定）', () => {
    const blocks = extractPhoneBlocks('<phone_zzz>whatever</phone_zzz>');
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.tag).toBe('phone_zzz');
  });

  it('代码围栏里的标签不处理', () => {
    const text = '```xml\n<phone_message>示例</phone_message>\n```\n<phone_forum>{"a":1}</phone_forum>';
    const blocks = extractPhoneBlocks(text);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.moduleName).toBe('forum');
  });

  it('stripPhoneBlocks：整块移除其余内容不动；未知标签也剥；围栏保留', () => {
    const text = [
      '第一段。',
      '',
      '<phone_message>私聊:0001 主视角:00 时间:21:34</phone_message>',
      '',
      '',
      '',
      '第二段。',
      '<phone_unknown_x>内部</phone_unknown_x>',
      '结尾。',
      '```',
      '<phone_message>不剥</phone_message>',
      '```',
    ].join('\n');
    const stripped = stripPhoneBlocks(text);
    expect(stripped).not.toMatch(/<phone_message>\s*私聊:0001/);
    expect(stripped).not.toContain('<phone_unknown_x>');
    expect(stripped).toContain('第一段。');
    expect(stripped).toContain('第二段。');
    expect(stripped).toContain('结尾。');
    // 围栏里的块原样保留（仍然可见）。
    expect(stripped).toContain('```\n<phone_message>不剥</phone_message>\n```');
    // 多余空行收缩为至多一个空行。
    expect(stripped).not.toMatch(/\n{3,}/);
  });

  it('没有块时 strip 是恒等', () => {
    const text = '普通正文，没有任何手机块。';
    expect(stripPhoneBlocks(text)).toBe(text);
  });
});

describe('phone_message 块解析（§2.2–§2.4）', () => {
  it('私聊头行 + 多条消息行', () => {
    const parsed = parsePhoneMessageBlock(
      '私聊:000A 主视角:00 时间:21:34\n01:你好\n00:这是我发的\n01:@00012509052134000001 [语音 8秒] 收到',
    );
    expect(parsed.headerError).toBeNull();
    expect(parsed.header!.kind).toBe('private');
    expect(parsed.header!.chatCode).toBe('000A');
    expect(parsed.header!.perspective).toBe('00');
    expect(parsed.header!.time).toBe('21:34');
    expect(parsed.rows).toHaveLength(3);
    expect(parsed.rows[0]!.seq).toBe('01');
    expect(parsed.rows[1]!.seq).toBe('00');
    expect(parsed.rows[2]!.text).toContain('[语音 8秒]');
  });

  it('主视角默认 00；键值顺序不敏感', () => {
    const parsed = parsePhoneMessageBlock('群聊:000B 时间:08:05 主视角:02\n03:甲说');
    expect(parsed.header!.perspective).toBe('02');
    expect(parsed.header!.time).toBe('08:05');
    // 主视角 02 且 00 不在参与者里 → 偷看视角。
    expect(parsed.header!.kind).toBe('peek');
  });

  it('偷看视角：主视角非 00 且 00 不在参与者里', () => {
    const parsed = parsePhoneMessageBlock('私聊:000C 主视角:03 时间:23:59\n01:她说什么\n03:他说这个');
    expect(parsed.header!.kind).toBe('peek');
  });

  it('主视角非 00 但 00 发了言 → 不是偷看', () => {
    const parsed = parsePhoneMessageBlock('私聊:000C 主视角:03 时间:23:59\n01:嗯\n00:我听到了');
    expect(parsed.header!.kind).toBe('private');
  });

  it('新聊天头行：私聊 名字 / 群聊 群名+成员（头行键值对写法）', () => {
    const priv = parsePhoneMessageBlock('私聊:新 主视角:00 时间:12:00 名字:遇露\n01:初次见面');
    expect(priv.header!.isNew).toBe(true);
    expect(priv.header!.newName).toBe('遇露');
    expect(priv.header!.newGroupName).toBeNull();

    const group = parsePhoneMessageBlock('群聊:新 主视角:00 时间:12:01 群名:摄影社 成员:01,03,05\n01:大家好');
    expect(group.header!.isNew).toBe(true);
    expect(group.header!.newGroupName).toBe('摄影社');
    expect(group.header!.newMembers).toEqual(['01', '03', '05']);
  });

  it('名字/群名/成员也可以独立成行（不占消息行序、但占物理行偏移）', () => {
    const group = parsePhoneMessageBlock('群聊:新 时间:12:01\n群名:摄影社\n成员:01,02\n01:大家好\n01:第二条');
    expect(group.header!.isNew).toBe(true);
    expect(group.header!.newGroupName).toBe('摄影社');
    expect(group.header!.newMembers).toEqual(['01', '02']);
    expect(group.rows.map(row => row.raw)).toEqual(['01:大家好', '01:第二条']);
    // 物理行偏移：头行后第 3 行是第一条消息（名字/成员占 1、2）。
    expect(group.rows[0]!.line).toBe(3);
    expect(group.rows[1]!.line).toBe(4);
  });

  it('头行错误：缺时间 / 坏编号 / 0000', () => {
    expect(parsePhoneMessageBlock('私聊:0001 主视角:00').headerError).toContain('时间');
    // V1.11：非编号 token 按会话名处理（不再报「聊天编号无效」）；0000 也当名字。
    expect(parsePhoneMessageBlock('私聊:XX 主视角:00 时间:10:00').header?.nameToken).toBe('XX');
    expect(parsePhoneMessageBlock('私聊:0000 时间:10:00').header?.nameToken).toBe('0000');
    expect(parsePhoneMessageBlock('时间:10:00 私聊:0001').headerError).not.toBeNull();
  });

  it('消息行序号规范化：小写补零、非法行跳过、空正文跳过', () => {
    const parsed = parsePhoneMessageBlock('私聊:0001 时间:10:00\na:小写\nff:大写\n01:\n普通正文行');
    expect(parsed.rows.map(row => row.seq)).toEqual(['0A', 'FF']);
  });

  it('无头行：headerError、rows 为空', () => {
    const parsed = parsePhoneMessageBlock('01:没有头行');
    expect(parsed.header).toBeNull();
    expect(parsed.rows).toHaveLength(0);
    expect(parsed.headerError).toContain('头行');
  });

  it('已写回编号的行（20位编号 序号:正文）：fixedId 保留、不重算', () => {
    const parsed = parsePhoneMessageBlock(
      '私聊:0001 时间:10:00\n00012509051000000001 01:早\n00012509051000010001 00:早!',
    );
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0]!.fixedId).toBe('00012509051000000001');
    expect(parsed.rows[1]!.fixedId).toBe('00012509051000010001');
    expect(parsed.rows[0]!.seq).toBe('01');
    expect(parsed.rows[1]!.seq).toBe('00');
    // 混排：无编号行 fixedId 为 null。
    const mixed = parsePhoneMessageBlock('私聊:0001 时间:10:00\n01:无编号\n00012509051000000001 00:有编号');
    expect(mixed.rows[0]!.fixedId).toBeNull();
    expect(mixed.rows[1]!.fixedId).toBe('00012509051000000001');
    // 坏编号行跳过。
    const bad = parsePhoneMessageBlock('私聊:0001 时间:10:00\n0001250905100000000X 01:坏编号');
    expect(bad.rows).toHaveLength(0);
  });
});

describe('同块同分钟顺延秒（§2.5）', () => {
  it('第 0 行保持头行时间，第 n 行秒 +n', () => {
    const first = blockTimeWithSequence('21:34', 0, '2025-09-05');
    expect(first.hour).toBe(21);
    expect(first.minute).toBe(34);
    expect(first.second).toBe(0);
    const fifth = blockTimeWithSequence('21:34', 4, '2025-09-05');
    expect(fifth.second).toBe(4);
  });

  it('满 60 条顺延到下一分钟', () => {
    const parts = blockTimeWithSequence('21:34', 60, '2025-09-05');
    expect(parts.minute).toBe(35);
    expect(parts.second).toBe(0);
    const parts2 = blockTimeWithSequence('21:34', 65, '2025-09-05');
    expect(parts2.minute).toBe(35);
    expect(parts2.second).toBe(5);
  });

  it('日期取调用方给定的楼层日期', () => {
    const parts = blockTimeWithSequence('00:10', 0, '2026-02-28');
    expect(parts.day).toBe(28);
    expect(parts.month).toBe(2);
  });

  it('跨天 23:59+60 行 → 进入次日 00:00', () => {
    const parts = blockTimeWithSequence('23:59', 60, '2025-12-31');
    expect(parts.hour).toBe(0);
    expect(parts.minute).toBe(0);
    expect(parts.day).toBe(1);
    expect(parts.month).toBe(1);
    expect(parts.year).toBe(2026);
  });

  it('秒顺延结果可编码成合法 20 位编号', () => {
    const parts = blockTimeWithSequence('21:34', 3, '2025-09-05');
    const digits = `${String(parts.year % 100).padStart(2, '0')}${String(parts.month).padStart(2, '0')}${String(parts.day).padStart(2, '0')}${String(parts.hour).padStart(2, '0')}${String(parts.minute).padStart(2, '0')}${String(parts.second).padStart(2, '0')}`;
    expect(digits).toBe('250905213403');
    const id = encodeMessageId20({ dateTime: `2025-09-05 ${parts.hour}:${parts.minute}:${parts.second}`, floor: 2, chatCode: 0x0f });
    expect(isValidMessageId20(id)).toBe(true);
  });
});
