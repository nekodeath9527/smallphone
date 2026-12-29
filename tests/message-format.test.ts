import { describe, expect, it } from 'vitest';
import {
  MessageFormatError,
  MessageIdError,
  decodeMessageId,
  encodeMessageId,
  formatPhoneMessages,
  isValidMessageId,
  parsePhoneMessageBlocks,
  parsePhoneMessages,
  type FormattablePhoneMessage,
  type ParsedPhoneMessage,
  type PhoneMessageParseIssue,
} from '../src/modules/messages/core';

// ---------------------------------------------------------------------------
// 文档《V0.1-消息格式重构想法.md》里的两个原始示例
// ---------------------------------------------------------------------------

const PRIVATE_SAMPLE = [
  '私聊：遇露',
  '000125090521340001 21:34 我也投浅蓝色一票',
  '000125090521360001 21:36 @000125090521340001 我也觉得',
  '000125090521380001 21:38 那周六一起去书店吧',
].join('\n');

const GROUP_SAMPLE = [
  '群聊：高二(3)班',
  '000725090522050003 22:05 张鹏 周末有人去书店吗？ @月月',
  '000725090522070002 22:07 月月 @000725090522050003 我去',
  '000725090522080004 22:08 小橙 我也去，@张鹏 到时候叫我',
].join('\n');

/** 取出用于“核心字段回环”断言的字段（不含行号等位置信息）。 */
function coreOf(message: ParsedPhoneMessage) {
  return {
    kind: message.kind,
    conversationName: message.conversationName,
    sender: message.sender,
    id: message.id,
    time: message.time,
    text: message.text,
    quotedId: message.quotedId,
    quotedIds: message.quotedIds,
    quotedSender: message.quotedSender,
    mentions: message.mentions,
    mentionedNames: message.mentionedNames,
  };
}

// ---------------------------------------------------------------------------
// 一、18 位消息编号
// ---------------------------------------------------------------------------

describe('18 位消息编号', () => {
  const VALID_ID_CASES = [
    {
      label: '文档示例：第 1 层 / 2025-09-05 21:34:00 / 角色 01',
      dateTime: '2025-09-05 21:34:00',
      floor: 1,
      roleCode: 1,
      id: '000125090521340001',
      floorHex: '0001',
      roleHex: '01',
    },
    {
      label: '楼层 10 → 000A；角色 10 → 0A',
      dateTime: '2025-09-05 21:34:00',
      floor: 10,
      roleCode: 10,
      id: '000A2509052134000A',
      floorHex: '000A',
      roleHex: '0A',
    },
    {
      label: '第 16 层 → 0010（十六进制，不是 0016）',
      dateTime: '2025-09-05 21:34:00',
      floor: 16,
      roleCode: 1,
      id: '001025090521340001',
      floorHex: '0010',
      roleHex: '01',
    },
    {
      label: '楼层 255 → 00FF；角色 16 → 10',
      dateTime: '2025-09-05 21:34:00',
      floor: 255,
      roleCode: 16,
      id: '00FF25090521340010',
      floorHex: '00FF',
      roleHex: '10',
    },
    {
      label: '楼层 4096 → 1000；角色 16 → 10',
      dateTime: '2025-09-05 21:34:00',
      floor: 4096,
      roleCode: 0x10,
      id: '100025090521340010',
      floorHex: '1000',
      roleHex: '10',
    },
    {
      label: '楼层与角色都到上限：FFFF / FF',
      dateTime: '2025-09-05 21:34:00',
      floor: 0xffff,
      roleCode: 0xff,
      id: 'FFFF250905213400FF',
      floorHex: 'FFFF',
      roleHex: 'FF',
    },
    {
      label: '角色码下界 00 预留给“我”',
      dateTime: '2025-09-05 21:34:00',
      floor: 1,
      roleCode: 0,
      id: '000125090521340000',
      floorHex: '0001',
      roleHex: '00',
    },
    {
      label: '秒非 0：2025-09-05 21:34:05',
      dateTime: '2025-09-05 21:34:05',
      floor: 1,
      roleCode: 1,
      id: '000125090521340501',
      floorHex: '0001',
      roleHex: '01',
    },
    {
      label: '闰年 2024-02-29 00:00:00',
      dateTime: '2024-02-29 00:00:00',
      floor: 1,
      roleCode: 1,
      id: '000124022900000001',
      floorHex: '0001',
      roleHex: '01',
    },
    {
      label: '世纪闰年 2000-02-29 23:59:59',
      dateTime: '2000-02-29 23:59:59',
      floor: 0xffff,
      roleCode: 0xff,
      id: 'FFFF000229235959FF',
      floorHex: 'FFFF',
      roleHex: 'FF',
    },
    {
      label: '年份上限 2099-12-31 23:59:59',
      dateTime: '2099-12-31 23:59:59',
      floor: 1,
      roleCode: 1,
      id: '000199123123595901',
      floorHex: '0001',
      roleHex: '01',
    },
  ];

  it.each(VALID_ID_CASES)('$label', ({ dateTime, floor, roleCode, id, floorHex, roleHex }) => {
    // 位置参数与对象入参两种写法等价
    expect(encodeMessageId(dateTime, floor, roleCode)).toBe(id);
    expect(encodeMessageId({ dateTime, floor, roleCode })).toBe(id);

    const decoded = decodeMessageId(id);
    expect(decoded).not.toBeNull();
    expect(decoded).toMatchObject({
      id,
      floor,
      floorHex,
      roleCode,
      roleHex,
      isSelf: roleCode === 0,
    });
  });

  it('decodeMessageId 解析出完整字段（文档示例）', () => {
    expect(decodeMessageId('000125090521340001')).toEqual({
      id: '000125090521340001',
      floor: 1,
      floorHex: '0001',
      year: 2025,
      month: 9,
      day: 5,
      hour: 21,
      minute: 34,
      second: 0,
      dateTime: '2025-09-05 21:34:00',
      time: '21:34',
      roleCode: 1,
      roleHex: '01',
      isSelf: false,
    });
  });

  it('编号与显示时间：秒为 0 显示 HH:mm，秒非 0 显示 HH:mm:ss', () => {
    expect(decodeMessageId('000125090521340001')).toMatchObject({
      time: '21:34',
      dateTime: '2025-09-05 21:34:00',
      second: 0,
    });
    expect(decodeMessageId('000125090521340501')).toMatchObject({
      time: '21:34:05',
      dateTime: '2025-09-05 21:34:05',
      second: 5,
    });
    // 反解出来的 time 再编码回编号：秒为 0 时写 HH:mm，时间不会丢
    expect(encodeMessageId('2025-09-05 21:34:05', 1, 1)).toBe('000125090521340501');
  });

  it('encodeMessageId 接受常见日期时间写法、Date 与对象入参', () => {
    const expected = '000125090521340001';
    expect(encodeMessageId('2025-09-05 21:34:00', 1, 1)).toBe(expected);
    expect(encodeMessageId('2025-09-05T21:34:00', 1, 1)).toBe(expected);
    expect(encodeMessageId('2025/09/05 21:34', 1, 1)).toBe(expected);
    expect(encodeMessageId('2025-9-5 21:34', 1, 1)).toBe(expected);
    expect(encodeMessageId('  2025-09-05 21:34:00  ', 1, 1)).toBe(expected);
    expect(encodeMessageId('2025-09-05 21：34：00', 1, 1)).toBe(expected);
    // Date 按本地墙上时间取年月日时分秒（用本地构造器，避免受运行环境时区影响）
    expect(encodeMessageId(new Date(2025, 8, 5, 21, 34, 0), 1, 1)).toBe(expected);
    expect(encodeMessageId({ dateTime: '2025-09-05 21:34:00', floor: 1, roleCode: 1 })).toBe(expected);
  });

  const INVALID_ENCODE_CASES: Array<[string, () => unknown]> = [
    ['楼层为 0', () => encodeMessageId('2025-09-05 21:34:00', 0, 1)],
    ['楼层为 65536', () => encodeMessageId('2025-09-05 21:34:00', 0x10000, 1)],
    ['楼层为负数', () => encodeMessageId('2025-09-05 21:34:00', -1, 1)],
    ['楼层不是整数', () => encodeMessageId('2025-09-05 21:34:00', 1.5, 1)],
    ['楼层是 NaN', () => encodeMessageId('2025-09-05 21:34:00', Number.NaN, 1)],
    ['楼层传字符串', () => encodeMessageId('2025-09-05 21:34:00', '1' as unknown as number, 1)],
    ['角色为 -1', () => encodeMessageId('2025-09-05 21:34:00', 1, -1)],
    ['角色为 256', () => encodeMessageId('2025-09-05 21:34:00', 1, 0x100)],
    ['角色不是整数', () => encodeMessageId('2025-09-05 21:34:00', 1, 1.5)],
    ['角色是 NaN', () => encodeMessageId('2025-09-05 21:34:00', 1, Number.NaN)],
    ['角色传字符串', () => encodeMessageId('2025-09-05 21:34:00', 1, '01' as unknown as number)],
    ['日期时间空字符串', () => encodeMessageId('', 1, 1)],
    ['只有日期没有时间', () => encodeMessageId('2025-09-05', 1, 1)],
    ['非日期字符串', () => encodeMessageId('not a date', 1, 1)],
    ['带时区的 ISO 字符串（编号只存墙上时间）', () => encodeMessageId('2025-09-05T21:34:00Z', 1, 1)],
    ['Invalid Date', () => encodeMessageId(new Date('invalid'), 1, 1)],
    ['年份 1999 超出 2000–2099', () => encodeMessageId('1999-12-31 23:59:59', 1, 1)],
    ['年份 2100 超出 2000–2099', () => encodeMessageId('2100-01-01 00:00:00', 1, 1)],
    ['2 月 30 日', () => encodeMessageId('2025-02-30 12:00:00', 1, 1)],
    ['平年 2 月 29 日', () => encodeMessageId('2025-02-29 12:00:00', 1, 1)],
    ['月份 13', () => encodeMessageId('2025-13-01 12:00:00', 1, 1)],
    ['月份 00', () => encodeMessageId('2025-00-10 12:00:00', 1, 1)],
    ['4 月 31 日', () => encodeMessageId('2025-04-31 12:00:00', 1, 1)],
    ['日 00', () => encodeMessageId('2025-09-00 12:00:00', 1, 1)],
    ['小时 24', () => encodeMessageId('2025-09-05 24:00:00', 1, 1)],
    ['小时 25', () => encodeMessageId('2025-09-05 25:00:00', 1, 1)],
    ['分钟 60', () => encodeMessageId('2025-09-05 21:60:00', 1, 1)],
    ['秒 60', () => encodeMessageId('2025-09-05 21:34:60', 1, 1)],
  ];

  it.each(INVALID_ENCODE_CASES)('encodeMessageId 抛 MessageIdError：%s', (_label, run) => {
    expect(run).toThrow(MessageIdError);
  });

  it('encodeMessageId 的错误信息说明具体原因', () => {
    expect(() => encodeMessageId('2025-09-05 21:34:00', 0, 1)).toThrow(/楼层/);
    expect(() => encodeMessageId('2025-09-05 21:34:00', 1, 256)).toThrow(/角色/);
    expect(() => encodeMessageId('2025-02-30 00:00:00', 1, 1)).toThrow(/日期时间无效/);
    expect(() => encodeMessageId('1999-01-01 00:00:00', 1, 1)).toThrow(/年份/);
    expect(() => encodeMessageId('not a date', 1, 1)).toThrow(/日期时间格式无效/);
  });

  const INVALID_ID_CASES: Array<[string, string]> = [
    ['空字符串', ''],
    ['长度 17', '00012509052134001'],
    ['长度 19', '0001250905213400011'],
    ['角色码含非十六进制字符 G', '0001250905213400G1'],
    ['角色码小写 ff（编号要求全大写）', '0001250905213400ff'],
    ['楼层 hex 小写 000a', '000a25090521340001'],
    ['楼层 0000 无效', '000025090521340001'],
    ['月份 13', `0001${'251301213400'}01`],
    ['月份 00', `0001${'250005213400'}01`],
    ['2 月 30 日', `0001${'250230213400'}01`],
    ['平年 2 月 29 日', `0001${'250229213400'}01`],
    ['4 月 31 日', `0001${'250431213400'}01`],
    ['日 00', `0001${'250900213400'}01`],
    ['小时 24', `0001${'250905243400'}01`],
    ['分钟 60', `0001${'250905216000'}01`],
    ['秒 60', `0001${'250905213460'}01`],
    ['时间段含非数字', `0001${'25090521AB00'}01`],
    ['编号前有空格', ' 000125090521340001'],
    ['编号后有空格', '000125090521340001 '],
    ['编号后有换行', '000125090521340001\n'],
    ['尾部多余字符', '000125090521340001x'],
  ];

  it.each(INVALID_ID_CASES)('decodeMessageId 返回 null：%s', (_label, id) => {
    expect(decodeMessageId(id)).toBeNull();
  });

  it('decodeMessageId 对非字符串返回 null，不抛错', () => {
    expect(decodeMessageId(null as unknown as string)).toBeNull();
    expect(decodeMessageId(undefined as unknown as string)).toBeNull();
    expect(decodeMessageId(123456789012345678 as unknown as string)).toBeNull();
    expect(decodeMessageId({} as unknown as string)).toBeNull();
  });

  it('isValidMessageId 作为类型守卫', () => {
    expect(isValidMessageId('000125090521340001')).toBe(true);
    expect(isValidMessageId('000025090521340001')).toBe(false);
    expect(isValidMessageId('abc')).toBe(false);
    expect(isValidMessageId(null)).toBe(false);
    expect(isValidMessageId(123)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 二、解析器
// ---------------------------------------------------------------------------

describe('parsePhoneMessages / parsePhoneMessageBlocks', () => {
  it('文档私聊示例：3 条消息，私聊发言人默认为对方，第 2 条引用第 1 条', () => {
    const messages = parsePhoneMessages(PRIVATE_SAMPLE);
    expect(messages.map(coreOf)).toEqual([
      {
        kind: 'private',
        conversationName: '遇露',
        sender: '遇露',
        id: '000125090521340001',
        time: '21:34',
        text: '我也投浅蓝色一票',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
      },
      {
        kind: 'private',
        conversationName: '遇露',
        sender: '遇露',
        id: '000125090521360001',
        time: '21:36',
        text: '@000125090521340001 我也觉得',
        quotedId: '000125090521340001',
        quotedIds: ['000125090521340001'],
        quotedSender: '遇露',
        mentions: [],
        mentionedNames: ['遇露'],
      },
      {
        kind: 'private',
        conversationName: '遇露',
        sender: '遇露',
        id: '000125090521380001',
        time: '21:38',
        text: '那周六一起去书店吧',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
      },
    ]);

    // 编号自带的字段也都展开在解析结果里
    expect(messages[0]).toMatchObject({
      floor: 1,
      floorHex: '0001',
      year: 2025,
      month: 9,
      day: 5,
      hour: 21,
      minute: 34,
      second: 0,
      dateTime: '2025-09-05 21:34:00',
      roleCode: 1,
      roleHex: '01',
      isSelf: false,
      line: 2,
    });
    expect(messages[1]).toMatchObject({ line: 3, floor: 1, roleCode: 1 });
    expect(messages[2]).toMatchObject({ line: 4 });
  });

  it('文档群聊示例：多发言人、普通 @网名 与 @编号 引用', () => {
    const messages = parsePhoneMessages(GROUP_SAMPLE);
    expect(messages.map(coreOf)).toEqual([
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '张鹏',
        id: '000725090522050003',
        time: '22:05',
        text: '周末有人去书店吗？ @月月',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: ['月月'],
        mentionedNames: ['月月'],
      },
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '月月',
        id: '000725090522070002',
        time: '22:07',
        text: '@000725090522050003 我去',
        quotedId: '000725090522050003',
        quotedIds: ['000725090522050003'],
        quotedSender: '张鹏',
        mentions: [],
        mentionedNames: ['张鹏'],
      },
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '小橙',
        id: '000725090522080004',
        time: '22:08',
        text: '我也去，@张鹏 到时候叫我',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: ['张鹏'],
        mentionedNames: ['张鹏'],
      },
    ]);

    expect(messages[0]).toMatchObject({ floor: 7, roleCode: 3, dateTime: '2025-09-05 22:05:00', line: 2 });
    expect(messages[1]).toMatchObject({ floor: 7, roleCode: 2, dateTime: '2025-09-05 22:07:00', line: 3 });
    expect(messages[2]).toMatchObject({ floor: 7, roleCode: 4, dateTime: '2025-09-05 22:08:00', line: 4 });
  });

  it('一个文本里多个块：按出现顺序展开；分块结果带标题行号', () => {
    const combined = `${PRIVATE_SAMPLE}\n\n${GROUP_SAMPLE}`;
    const messages = parsePhoneMessages(combined);
    expect(messages).toHaveLength(6);
    expect(messages.map(message => message.kind)).toEqual([
      'private',
      'private',
      'private',
      'group',
      'group',
      'group',
    ]);
    expect(messages.map(message => message.line)).toEqual([2, 3, 4, 7, 8, 9]);

    const blocks = parsePhoneMessageBlocks(combined);
    expect(
      blocks.map(block => ({
        kind: block.kind,
        conversationName: block.conversationName,
        startLine: block.startLine,
        count: block.messages.length,
      })),
    ).toEqual([
      { kind: 'private', conversationName: '遇露', startLine: 1, count: 3 },
      { kind: 'group', conversationName: '高二(3)班', startLine: 6, count: 3 },
    ]);
    expect(blocks.flatMap(block => block.messages)).toEqual(messages);

    // 同一个会话连续写两次标题，就是两个块
    const twice = parsePhoneMessageBlocks(`${PRIVATE_SAMPLE}\n${PRIVATE_SAMPLE}`);
    expect(twice).toHaveLength(2);
    expect(twice.map(block => block.startLine)).toEqual([1, 5]);
    expect(twice.flatMap(block => block.messages)).toHaveLength(6);
  });

  it('容忍空行、前后空格、CRLF、全半角冒号、时间秒数写法，并忽略非格式正文', () => {
    const messy = [
      '这是一段普通正文，不是手机消息。',
      '  私聊: 遇露  ',
      '',
      '\t 000125090521340001   21：34   我也投浅蓝色一票   ',
      '这一段是插在消息之间的普通叙述，应被忽略。',
      '000125090521360001 21 : 36 @000125090521340001 我也觉得',
      '\u3000',
      '000125090521380001 21:38:00 那周六一起去书店吧',
      '```',
      '## 下面才是群聊内容',
      '群聊 : 高二(3)班',
      '000725090522050003 22:05 张鹏 周末有人去书店吗？ @月月',
      '',
      '000725090522070002 22:07 月月 @000725090522050003 我去',
      '000725090522080004 22:08 小橙 我也去，@张鹏 到时候叫我',
      '  正文结束。',
    ].join('\r\n');

    const issues: PhoneMessageParseIssue[] = [];
    const messages = parsePhoneMessages(messy, { onIssue: issue => issues.push(issue) });

    // 普通正文、分隔、代码围栏都不报错，也不影响 6 条消息
    expect(issues).toEqual([]);
    expect(messages).toHaveLength(6);
    expect(messages.map(message => message.sender)).toEqual(['遇露', '遇露', '遇露', '张鹏', '月月', '小橙']);
    expect(messages.map(message => message.text)).toEqual([
      '我也投浅蓝色一票',
      '@000125090521340001 我也觉得',
      '那周六一起去书店吧',
      '周末有人去书店吗？ @月月',
      '@000725090522050003 我去',
      '我也去，@张鹏 到时候叫我',
    ]);
    expect(messages[1]).toMatchObject({ quotedId: '000125090521340001', quotedSender: '遇露', time: '21:36' });
    // 规范化（format）后与文档原文完全一致：21:38:00 → 21:38
    expect(formatPhoneMessages(messages)).toBe(`${PRIVATE_SAMPLE}\n\n${GROUP_SAMPLE}`);
  });

  it('普通 @网名 与 @编号 都识别；引用主人自动算被 @，同一个人只算一次', () => {
    const text = [
      '群聊：高二(3)班',
      '000725090522050003 22:05 张鹏 @月月 @小橙，@月月 你们好 @张鹏！',
      '000725090522070002 22:07 月月 @000725090522050003 我去，@张鹏 一起',
      '000725090522080004 22:08 小橙 @000725090522050003 @小橙 一起',
    ].join('\n');
    const messages = parsePhoneMessages(text);
    expect(messages).toHaveLength(3);

    // 普通 @：按出现顺序去重，标点（，！）不会被算进网名
    expect(messages[0]!.quotedId).toBeNull();
    expect(messages[0]!.mentions).toEqual(['月月', '小橙', '张鹏']);
    expect(messages[0]!.mentionedNames).toEqual(['月月', '小橙', '张鹏']);

    // 引用 + 同时用普通 @ 提到同一人：只算一次
    expect(messages[1]!.quotedId).toBe('000725090522050003');
    expect(messages[1]!.quotedSender).toBe('张鹏');
    expect(messages[1]!.mentions).toEqual(['张鹏']);
    expect(messages[1]!.mentionedNames).toEqual(['张鹏']);

    // 引用主人张鹏 + 普通提及小橙：mentionedNames 是并集（先普通提及，后引用主人）
    expect(messages[2]!.quotedId).toBe('000725090522050003');
    expect(messages[2]!.quotedSender).toBe('张鹏');
    expect(messages[2]!.mentions).toEqual(['小橙']);
    expect(messages[2]!.mentionedNames).toEqual(['小橙', '张鹏']);
  });

  it('多个 @编号：quotedId 取第一个，quotedIds 去重保留全部；只有能确定的主人进 mentionedNames', () => {
    const text = [
      '群聊：高二(3)班',
      '000725090522050003 22:05 张鹏 第一件事',
      '000725090522070002 22:07 月月 @000725090522050003 @000725090522050003 @000725090522080004 @小橙 两件事',
    ].join('\n');
    const messages = parsePhoneMessages(text);
    expect(messages[1]).toMatchObject({
      quotedId: '000725090522050003',
      quotedIds: ['000725090522050003', '000725090522080004'],
      quotedSender: '张鹏',
      mentions: ['小橙'],
      mentionedNames: ['小橙', '张鹏'],
    });
  });

  it('引用主人解析：同一段文本自动解析；resolveSender 可查文本外编号且同一编号只查一次', () => {
    const text = [
      '私聊：遇露',
      '000125090521360001 21:36 @000125090521340001 我也觉得',
      '000125090521380001 21:38 @000125090521340001 还有 @月月',
    ].join('\n');

    const withoutResolver = parsePhoneMessages(text);
    // 被引用的 000125090521340001 不在本段文本里，主人未知
    expect(withoutResolver[0]!.quotedId).toBe('000125090521340001');
    expect(withoutResolver[0]!.quotedSender).toBeNull();
    expect(withoutResolver[0]!.mentionedNames).toEqual([]);
    expect(withoutResolver[1]!.mentions).toEqual(['月月']);
    expect(withoutResolver[1]!.quotedSender).toBeNull();
    expect(withoutResolver[1]!.mentionedNames).toEqual(['月月']);

    const resolvedIds: string[] = [];
    const withResolver = parsePhoneMessages(text, {
      resolveSender: (id: string) => {
        resolvedIds.push(id);
        return id === '000125090521340001' ? '遇露' : null;
      },
    });
    expect(withResolver[0]!.quotedSender).toBe('遇露');
    expect(withResolver[0]!.mentionedNames).toEqual(['遇露']);
    expect(withResolver[1]!.mentionedNames).toEqual(['月月', '遇露']);
    // 两条消息引用同一个编号，resolveSender 只调用一次
    expect(resolvedIds).toEqual(['000125090521340001']);
  });

  it('无效的 @编号 不算引用也不当网名；onIssue 报告 invalid-quote，消息本身仍保留', () => {
    const text = [
      '私聊：遇露',
      '000125090521340001 21:34 这不算引用 @000025090521340001 也不算网名，@月月 才算',
    ].join('\n');
    const issues: PhoneMessageParseIssue[] = [];
    const messages = parsePhoneMessages(text, { onIssue: issue => issues.push(issue) });
    expect(messages).toHaveLength(1);
    expect(messages[0]!.quotedId).toBeNull();
    expect(messages[0]!.quotedIds).toEqual([]);
    expect(messages[0]!.quotedSender).toBeNull();
    expect(messages[0]!.mentions).toEqual(['月月']);
    expect(messages[0]!.mentionedNames).toEqual(['月月']);
    expect(issues.map(issue => [issue.line, issue.code])).toEqual([[2, 'invalid-quote']]);
  });

  it('邮箱等普通文本里的 @ 不被当成普通提及', () => {
    const messages = parsePhoneMessages(
      '私聊：遇露\n000125090521340001 21:34 发我邮箱 test@example.com，或者 @遇露 也行',
    );
    expect(messages[0]!.mentions).toEqual(['遇露']);
  });

  it('私聊正文原样保留：正文开头的对方网名不会被吞掉，sender 固定为对方', () => {
    const messages = parsePhoneMessages('私聊：遇露\n000125090521340001 21:34 遇露 今天也要加油');
    expect(messages[0]!.sender).toBe('遇露');
    expect(messages[0]!.text).toBe('遇露 今天也要加油');
  });

  it('无效的“疑似消息行”被忽略并可被 onIssue 观察；普通正文不产生 issue', () => {
    const text = [
      '000125090521340001 21:34 没有会话标题',
      '私聊：遇露',
      '000125090521350001 21:35 正常消息一',
      '这段是普通叙述，不报错。',
      '000025090521360001 21:36 楼层 0 的无效编号',
      '000125090525010001 21:35 小时 25 的无效编号',
      '000125090521370001 21:37:30 显示时间与编号不一致',
      '000125090521380001 21:38',
      '000125090521390001 21:39 正常消息二',
    ].join('\n');
    const issues: PhoneMessageParseIssue[] = [];
    const messages = parsePhoneMessages(text, { onIssue: issue => issues.push(issue) });

    expect(messages.map(message => message.text)).toEqual(['正常消息一', '正常消息二']);
    expect(messages.map(message => message.line)).toEqual([3, 9]);
    expect(issues.map(issue => [issue.line, issue.code])).toEqual([
      [1, 'message-outside-block'],
      [5, 'invalid-id'],
      [6, 'invalid-id'],
      [7, 'time-mismatch'],
      [8, 'invalid-format'],
    ]);
    // 原始行也一并带上，便于排查
    expect(issues[1]!.raw).toContain('000025090521360001');
  });

  it('群聊缺少发言人（只有正文 / 以 @ 开头）的行被跳过并报告 invalid-speaker', () => {
    const text = [
      '群聊：高二(3)班',
      '000725090522050003 22:05 只有正文没有发言人',
      '000725090522070002 22:07 @月月 我去',
      '000725090522080004 22:08 小橙 正常消息 @张鹏',
    ].join('\n');
    const issues: PhoneMessageParseIssue[] = [];
    const messages = parsePhoneMessages(text, { onIssue: issue => issues.push(issue) });

    expect(messages.map(coreOf)).toEqual([
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '小橙',
        id: '000725090522080004',
        time: '22:08',
        text: '正常消息 @张鹏',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: ['张鹏'],
        mentionedNames: ['张鹏'],
      },
    ]);
    expect(issues.map(issue => [issue.line, issue.code])).toEqual([
      [2, 'invalid-speaker'],
      [3, 'invalid-speaker'],
    ]);
  });

  it('空会话标题不会把后续消息错接到上一个会话', () => {
    const text = [
      '私聊：遇露',
      '000125090521340001 21:34 正常消息',
      '群聊：',
      '000725090522050003 22:05 张鹏 不应挂到上一个会话',
    ].join('\n');
    const issues: PhoneMessageParseIssue[] = [];
    const messages = parsePhoneMessages(text, { onIssue: issue => issues.push(issue) });

    expect(messages.map(message => message.text)).toEqual(['正常消息']);
    expect(messages[0]!.kind).toBe('private');
    expect(issues.map(issue => [issue.line, issue.code])).toEqual([
      [3, 'invalid-header'],
      [4, 'message-outside-block'],
    ]);
  });

  it('完全不包含手机格式的文本返回空数组、不抛错', () => {
    expect(parsePhoneMessages('')).toEqual([]);
    expect(parsePhoneMessages('   \n\n  ')).toEqual([]);
    expect(parsePhoneMessages('只是普通正文，@月月 提到了一下。\n第二行。')).toEqual([]);
    expect(parsePhoneMessageBlocks('不是手机消息')).toEqual([]);
    expect(parsePhoneMessages(null as unknown as string)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 三、格式化器
// ---------------------------------------------------------------------------

describe('formatPhoneMessages', () => {
  it('文档私聊示例：parse → format 完全还原原文', () => {
    expect(formatPhoneMessages(parsePhoneMessages(PRIVATE_SAMPLE))).toBe(PRIVATE_SAMPLE);
  });

  it('文档群聊示例：parse → format 完全还原原文', () => {
    expect(formatPhoneMessages(parsePhoneMessages(GROUP_SAMPLE))).toBe(GROUP_SAMPLE);
  });

  it('私聊块 + 群聊块之间空一行', () => {
    const combined = `${PRIVATE_SAMPLE}\n\n${GROUP_SAMPLE}`;
    expect(formatPhoneMessages(parsePhoneMessages(combined))).toBe(combined);
  });

  it('空数组格式化为空字符串；parse(format([])) 回到空数组', () => {
    expect(formatPhoneMessages([])).toBe('');
    expect(parsePhoneMessages(formatPhoneMessages([]))).toEqual([]);
  });

  it('自定义消息 format → parse 还原核心字段（含十六进制楼层、角色码、非零秒、引用、普通 @）', () => {
    const messages: FormattablePhoneMessage[] = [
      {
        kind: 'private',
        conversationName: '遇露',
        // 私聊 sender 可省略
        text: '第一句',
        id: encodeMessageId('2025-09-05 21:34:00', 1, 1),
      },
      {
        kind: 'private',
        conversationName: '遇露',
        sender: '遇露',
        text: '@000125090521340001 第二句',
        // 第 10 层 → 000A；21:36:05 秒非 0；角色 01
        id: encodeMessageId('2025-09-05 21:36:05', 0x0a, 1),
      },
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '张鹏',
        text: '周末有人去书店吗？ @月月',
        // 第 16 层 → 0010；角色 03
        id: encodeMessageId('2025-09-05 22:05:00', 0x10, 3),
      },
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '月月',
        text: '@001025090522050003 我去，@小橙 一起',
        // 第 17 层 → 0011；角色 02
        id: encodeMessageId('2025-09-05 22:07:00', 0x11, 2),
      },
    ];

    const formatted = formatPhoneMessages(messages);
    expect(formatted).toBe(
      [
        '私聊：遇露',
        '000125090521340001 21:34 第一句',
        '000A25090521360501 21:36:05 @000125090521340001 第二句',
        '',
        '群聊：高二(3)班',
        '001025090522050003 22:05 张鹏 周末有人去书店吗？ @月月',
        '001125090522070002 22:07 月月 @001025090522050003 我去，@小橙 一起',
      ].join('\n'),
    );

    const back = parsePhoneMessages(formatted);
    expect(back).toHaveLength(4);
    expect(back.map(coreOf)).toEqual([
      {
        kind: 'private',
        conversationName: '遇露',
        sender: '遇露',
        id: '000125090521340001',
        time: '21:34',
        text: '第一句',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
      },
      {
        kind: 'private',
        conversationName: '遇露',
        sender: '遇露',
        id: '000A25090521360501',
        time: '21:36:05',
        text: '@000125090521340001 第二句',
        quotedId: '000125090521340001',
        quotedIds: ['000125090521340001'],
        quotedSender: '遇露',
        mentions: [],
        mentionedNames: ['遇露'],
      },
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '张鹏',
        id: '001025090522050003',
        time: '22:05',
        text: '周末有人去书店吗？ @月月',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: ['月月'],
        mentionedNames: ['月月'],
      },
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '月月',
        id: '001125090522070002',
        time: '22:07',
        text: '@001025090522050003 我去，@小橙 一起',
        quotedId: '001025090522050003',
        quotedIds: ['001025090522050003'],
        quotedSender: '张鹏',
        mentions: ['小橙'],
        mentionedNames: ['小橙', '张鹏'],
      },
    ]);

    // 编号解出的楼层 / 角色码 / 秒也都一致
    expect(back[1]).toMatchObject({ floor: 10, roleCode: 1, second: 5, dateTime: '2025-09-05 21:36:05' });
    expect(back[2]).toMatchObject({ floor: 16, roleCode: 3, second: 0 });
    expect(back[3]).toMatchObject({ floor: 17, roleCode: 2, year: 2025, month: 9, day: 5 });
  });

  it('相邻同会话合并成一块，会话切换时拆块并重写标题', () => {
    const formatted = formatPhoneMessages([
      { kind: 'private', conversationName: '遇露', text: '一', id: encodeMessageId('2025-09-05 21:34:00', 1, 1) },
      { kind: 'private', conversationName: '月月', text: '二', id: encodeMessageId('2025-09-05 21:35:00', 2, 2) },
      { kind: 'group', conversationName: '高二(3)班', sender: '张鹏', text: '三', id: encodeMessageId('2025-09-05 21:36:00', 3, 3) },
      { kind: 'private', conversationName: '遇露', text: '四', id: encodeMessageId('2025-09-05 21:37:00', 4, 1) },
    ]);
    expect(formatted).toBe(
      [
        '私聊：遇露',
        '000125090521340001 21:34 一',
        '',
        '私聊：月月',
        '000225090521350002 21:35 二',
        '',
        '群聊：高二(3)班',
        '000325090521360003 21:36 张鹏 三',
        '',
        '私聊：遇露',
        '000425090521370001 21:37 四',
      ].join('\n'),
    );

    const blocks = parsePhoneMessageBlocks(formatted);
    expect(blocks.map(block => [block.kind, block.conversationName, block.messages.length])).toEqual([
      ['private', '遇露', 1],
      ['private', '月月', 1],
      ['group', '高二(3)班', 1],
      ['private', '遇露', 1],
    ]);
  });

  it('可选 quotedId：正文里没有 @编号 时自动补到正文开头；已有则原样保留、不重复', () => {
    const quoteId = '000125090521340001';
    const formatted = formatPhoneMessages([
      {
        kind: 'private',
        conversationName: '遇露',
        text: '我也觉得',
        id: encodeMessageId('2025-09-05 21:36:00', 2, 1),
        quotedId: quoteId,
      },
      {
        kind: 'private',
        conversationName: '遇露',
        text: '@000125090521340001 我也觉得',
        id: encodeMessageId('2025-09-05 21:38:00', 3, 1),
        quotedId: quoteId,
      },
    ]);
    expect(formatted).toBe(
      [
        '私聊：遇露',
        '000225090521360001 21:36 @000125090521340001 我也觉得',
        '000325090521380001 21:38 @000125090521340001 我也觉得',
      ].join('\n'),
    );
    const back = parsePhoneMessages(formatted);
    expect(back.map(message => message.quotedId)).toEqual([quoteId, quoteId]);
    expect(back.map(message => message.text)).toEqual([
      '@000125090521340001 我也觉得',
      '@000125090521340001 我也觉得',
    ]);

    // quotedId 为 null / 空字符串等同于未传
    expect(
      formatPhoneMessages([
        { kind: 'private', conversationName: '遇露', text: '无引用', id: '000125090521340001', quotedId: null },
        { kind: 'private', conversationName: '遇露', text: '仍无引用', id: '000125090521360001', quotedId: '' },
      ]),
    ).toBe(
      ['私聊：遇露', '000125090521340001 21:34 无引用', '000125090521360001 21:36 仍无引用'].join('\n'),
    );
  });

  it('正文里的换行被展平成空格，format → parse 得到规范化后的正文', () => {
    const formatted = formatPhoneMessages([
      {
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '张鹏',
        text: '第一行\n第二行\n\n第三行',
        id: encodeMessageId('2025-09-05 22:05:00', 1, 3),
      },
    ]);
    expect(formatted).toBe(
      ['群聊：高二(3)班', '000125090522050003 22:05 张鹏 第一行 第二行 第三行'].join('\n'),
    );
    expect(parsePhoneMessages(formatted)[0]!.text).toBe('第一行 第二行 第三行');
  });

  it('显示时间与编号一致：秒为 0 写 HH:mm，秒非 0 写 HH:mm:ss', () => {
    const zeroSecond = formatPhoneMessages([
      { kind: 'private', conversationName: '遇露', text: '整分', id: encodeMessageId('2025-09-05 21:34:00', 1, 1) },
    ]);
    expect(zeroSecond).toBe(['私聊：遇露', '000125090521340001 21:34 整分'].join('\n'));

    const withSecond = formatPhoneMessages([
      { kind: 'private', conversationName: '遇露', text: '带秒', id: encodeMessageId('2025-09-05 21:34:05', 1, 1) },
    ]);
    expect(withSecond).toBe(['私聊：遇露', '000125090521340501 21:34:05 带秒'].join('\n'));
  });

  const INVALID_FORMAT_CASES: Array<[string, FormattablePhoneMessage]> = [
    ['编号无效', { kind: 'private', conversationName: '遇露', text: '你好', id: 'not-an-id' }],
    ['编号里的日期不存在', { kind: 'private', conversationName: '遇露', text: '你好', id: `0001${'250230213400'}01` }],
    ['编号楼层为 0000', { kind: 'private', conversationName: '遇露', text: '你好', id: '000025090521340001' }],
    [
      'kind 不是 private / group',
      {
        kind: 'channel' as unknown as FormattablePhoneMessage['kind'],
        conversationName: '遇露',
        text: '你好',
        id: '000125090521340001',
      },
    ],
    ['会话名为空', { kind: 'private', conversationName: '   ', text: '你好', id: '000125090521340001' }],
    ['会话名含换行', { kind: 'private', conversationName: '遇\n露', text: '你好', id: '000125090521340001' }],
    ['正文为空', { kind: 'private', conversationName: '遇露', text: '   ', id: '000125090521340001' }],
    ['正文只有换行', { kind: 'private', conversationName: '遇露', text: '\n\n', id: '000125090521340001' }],
    [
      'quotedId 无效',
      { kind: 'private', conversationName: '遇露', text: '你好', id: '000125090521340001', quotedId: 'not-an-id' },
    ],
    [
      'quotedId 里的日期不存在',
      {
        kind: 'private',
        conversationName: '遇露',
        text: '你好',
        id: '000125090521340001',
        quotedId: `0001${'250230213400'}01`,
      },
    ],
    ['群聊缺少发言人', { kind: 'group', conversationName: '高二(3)班', text: '你好', id: '000125090521340001' }],
    [
      '群聊发言人为空',
      { kind: 'group', conversationName: '高二(3)班', sender: '   ', text: '你好', id: '000125090521340001' },
    ],
    [
      '群聊发言人含空白',
      { kind: 'group', conversationName: '高二(3)班', sender: '张 鹏', text: '你好', id: '000125090521340001' },
    ],
    [
      '群聊发言人含换行',
      { kind: 'group', conversationName: '高二(3)班', sender: '张\n鹏', text: '你好', id: '000125090521340001' },
    ],
    [
      '群聊发言人疑似 @提及',
      { kind: 'group', conversationName: '高二(3)班', sender: '@月月', text: '你好', id: '000125090521340001' },
    ],
    [
      '私聊 sender 是“我”（私聊不写发言人，用户消息不进总账）',
      { kind: 'private', conversationName: '遇露', sender: '我', text: '你好', id: '000125090521340001' },
    ],
    [
      '私聊 sender 是别的网名',
      { kind: 'private', conversationName: '遇露', sender: '月月', text: '你好', id: '000125090521340001' },
    ],
  ];

  it.each(INVALID_FORMAT_CASES)('无法可靠表示时抛 MessageFormatError：%s', (_label, message) => {
    expect(() => formatPhoneMessages([message])).toThrow(MessageFormatError);
  });

  it('私聊 sender 等于对方或省略都可以', () => {
    const formatted = formatPhoneMessages([
      { kind: 'private', conversationName: '遇露', sender: '遇露', text: 'a', id: '000125090521340001' },
      { kind: 'private', conversationName: '遇露', text: 'b', id: '000125090521360001' },
    ]);
    expect(formatted).toBe(
      ['私聊：遇露', '000125090521340001 21:34 a', '000125090521360001 21:36 b'].join('\n'),
    );
  });
});
