/**
 * V1.11 名字格式（无编号）解析 / 派生自测（临时草稿用例，跑完保留作回归）。
 */
import { describe, expect, it } from 'vitest';
import { extractPhoneBlocks, parsePhoneMessageBlock } from '../src/modules/messages/core/phone-protocol';
import { derivePhoneMessageBlocks } from '../src/modules/messages/core/derive-phone';

const body = [
  '私聊:月月 时间:21:34',
  '月月:今晚一起去书店吗？',
  '我:好呀，等我收拾一下',
].join('\n');

describe('V1.11 名字格式（无编号）', () => {
  it('头行写名字：nameToken 记录名字、消息行按名字解析', () => {
    const parsed = parsePhoneMessageBlock(body);
    expect(parsed.headerError).toBeNull();
    expect(parsed.header!.nameToken).toBe('月月');
    expect(parsed.header!.chatCode).toBe('');
    expect(parsed.rows.map(row => row.senderName)).toEqual(['月月', '我']);
    expect(parsed.rows.map(row => row.seq)).toEqual(['', '']);
  });

  it('派生：按名字解析序号；写回编号后再扫描仍可解析（fixedId + 名字）', () => {
    const privateBody = '私聊:月月 时间:21:34\n月月:今晚一起去书店吗？\n我:好呀，等我收拾一下';
    const groupBody = '群聊:摄影社 时间:22:05\n张鹏:周末外拍约起来 @月月\n月月:带上新镜头';
    const raw = `<phone_message>\n${privateBody}\n</phone_message>\n<phone_message>\n${groupBody}\n</phone_message>`;
    const derived = derivePhoneMessageBlocks(raw, {
      floor: 9,
      date: '2026-12-29',
      registerNew: input => ({ chatCode: input.kind === 'private' ? '0001' : '0002', roleCode: input.kind === 'private' ? '01' : null }),
      resolveChatCodeByName: (kind, name) => (name === '月月' && kind === 'private' ? '0001' : null),
      resolveSenderSeqByName: name => (name === '我' ? '00' : name === '月月' ? '01' : name === '张鹏' ? '02' : null),
    });
    expect(derived.messages.length).toBe(4);
    expect(derived.messages[0]!.conversationName).toBe('月月');
    expect(derived.messages[0]!.seq).toBe('01');
    expect(derived.messages[1]!.seq).toBe('00');
    expect(derived.messages[2]!.conversationName).toBe('摄影社');
    expect(derived.messages[2]!.chatCode).toBe('0002');
    expect(derived.messages[3]!.seq).toBe('01');

    // 模拟写回：行首加编号后重新解析。
    const numberedBody = privateBody.replace('月月:今晚一起去书店吗？', `${derived.messages[0]!.id} 月月:今晚一起去书店吗？`);
    const reParsed = parsePhoneMessageBlock(numberedBody);
    expect(reParsed.rows[0]!.fixedId).toBe(derived.messages[0]!.id);
    expect(reParsed.rows[0]!.senderName).toBe('月月');
    expect(reParsed.rows[0]!.seq).toBe('');
  });

  it('未知名字：群成员哈希序号；私聊未知名字按新人物登记', () => {
    const unknown = parsePhoneMessageBlock('私聊:路人甲 时间:21:34\n路人甲:初次见面');
    expect(unknown.rows[0]!.senderName).toBe('路人甲');
    const blocks = extractPhoneBlocks(`<phone_message>\n${unknown.rows.map(row => `${row.raw}`).join('\n')}\n</phone_message>`.replace(unknown.rows[0]!.raw, '私聊:路人甲 时间:21:34\n路人甲:初次见面'));
    const derived = derivePhoneMessageBlocks(blocks[0]!.raw, {
      floor: 3,
      date: '2026-12-29',
      registerNew: input => ({ chatCode: '000F', roleCode: '07' }),
      resolveChatCodeByName: () => null,
      resolveSenderSeqByName: () => null,
    });
    expect(derived.messages[0]!.chatCode).toBe('000F');
    expect(derived.messages[0]!.seq).toBe('07');
    expect(derived.messages[0]!.senderName).toBe('路人甲');
  });

  it('私聊:新 + 名字:网名 旧写法仍然兼容', () => {
    const old = parsePhoneMessageBlock('私聊:新 主视角:00 时间:21:34\n名字:小新\n01:哈喽');
    expect(old.header!.isNew).toBe(true);
    expect(old.rows[0]!.seq).toBe('01');
  });
});

describe('V1.12 行内时间（[YYYY-MM-DD HH:mm:ss]，精确到秒）', () => {
  it('头行可省时间：行内时间被摘出（datetime 规范化），正文不含时间括号', () => {
    const parsed = parsePhoneMessageBlock([
      '私聊:月月',
      '月月:[2026-06-01 15:02:31]今晚一起去书店吗？',
      '00:[2026-06-01 15:03:02]好呀，等我收拾一下',
    ].join('\n'));
    expect(parsed.headerError).toBeNull();
    expect(parsed.header!.time).toBe('');
    expect(parsed.rows.map(row => row.datetime)).toEqual(['2026-06-01 15:02:31', '2026-06-01 15:03:02']);
    expect(parsed.rows.map(row => row.text)).toEqual(['今晚一起去书店吗？', '好呀，等我收拾一下']);
    expect(parsed.rows.map(row => row.senderName ?? row.seq)).toEqual(['月月', '00']);
  });

  it('派生：编号时间 = 行内时间（精确到秒，显示时间含秒）', () => {
    const raw = '<phone_message>\n私聊:月月\n月月:[2026-06-01 15:02:31]今晚一起去书店吗？\n</phone_message>';
    const derived = derivePhoneMessageBlocks(raw, {
      floor: 9,
      date: '2026-06-01',
      registerNew: input => ({ chatCode: '0001', roleCode: '01' }),
      resolveChatCodeByName: () => null,
      resolveSenderSeqByName: name => (name === '月月' ? '01' : null),
    });
    expect(derived.messages.length).toBe(1);
    const message = derived.messages[0]!;
    expect(message.dateTime).toBe('2026-06-01 15:02:31');
    expect(message.time).toBe('15:02:31');
  });

  it('AI 歪打正着的旧形状（私聊:新 + 名字:1 + 01:[日期 时间] 行）现在也能入库', () => {
    const raw = [
      '<phone_message>',
      '私聊:新',
      '名字:1',
      '01:[2026-06-01 15:02] 在吗，测试一下新手机的各项功能',
      '00:[2026-06-01 15:03:30] 在的',
      '</phone_message>',
    ].join('\n');
    const derived = derivePhoneMessageBlocks(raw, {
      floor: 2,
      date: '2026-06-01',
      registerNew: input => ({ chatCode: '0001', roleCode: '05' }),
      resolveSenderSeqByName: name => (name === '1' ? '05' : null),
    });
    expect(derived.messages.length).toBe(2);
    expect(derived.messages[0]!.conversationName).toBe('1');
    expect(derived.messages[0]!.seq).toBe('05');
    expect(derived.messages[0]!.dateTime).toBe('2026-06-01 15:02:00');
    expect(derived.messages[1]!.seq).toBe('00');
    expect(derived.messages[1]!.dateTime).toBe('2026-06-01 15:03:30');
  });

  it('行内时间缺日期时（[HH:mm:ss]）不误摘，走头行时间 + 行序顺延', () => {
    const parsed = parsePhoneMessageBlock('私聊:月月 时间:21:34\n月月:[21:35:10]这种不是日期时间括号');
    expect(parsed.rows[0]!.datetime).toBeNull();
    expect(parsed.rows[0]!.text).toBe('[21:35:10]这种不是日期时间括号');
  });
});
