/**
 * V0.2 聊天注册表 + 编号派生测试（§2.2–§2.5 / §9.2）。
 */
import { describe, expect, it } from 'vitest';
import {
  derivePhoneMessageBlocks,
} from '../src/modules/messages/core/derive-phone';
import {
  contactSeqByName,
  findChatEntryByName,
  nextFreeChatCode,
  nextFreeContactRoleCode,
  registerNewChat,
  upsertChatEntry,
} from '../src/modules/messages/core/chat-registry';
import { createInitialCardState, type CardState } from '../src/core/card-state';

function makeState(): CardState {
  return createInitialCardState(null, 1_700_000_000_000);
}

describe('聊天注册表（§2.2 / §9.2）', () => {
  it('新聊天分配 0001 起的首个未占用编号；同 id/同名复用', () => {
    const state = makeState();
    const first = upsertChatEntry(state, { kind: 'private', name: '遇露' });
    expect(first.ok).toBe(true);
    expect(first.entry!.chatCode).toBe('0001');
    expect(first.created).toBe(true);

    // 同名复用，不新增。
    const again = upsertChatEntry(state, { kind: 'private', name: '遇露' });
    expect(again.entry!.chatCode).toBe('0001');
    expect(again.created).toBe(false);

    // 指定编号已注册：原样返回。
    const byCode = upsertChatEntry(state, { kind: 'private', name: '遇露', chatCode: '0001' });
    expect(byCode.entry!.chatCode).toBe('0001');

    const second = upsertChatEntry(state, { kind: 'group', name: '摄影社' });
    expect(second.entry!.chatCode).toBe('0002');

    // 名字/编号查找。
    expect(findChatEntryByName(state, 'group', '摄影社')!.chatCode).toBe('0002');
    expect(findChatEntryByName(state, 'private', '不存在')).toBeNull();
  });

  it('编号唯一、不回收复用；0000 保留', () => {
    const state = makeState();
    const a = upsertChatEntry(state, { kind: 'private', name: '甲' });
    const b = upsertChatEntry(state, { kind: 'private', name: '乙' });
    expect(a.entry!.chatCode).toBe('0001');
    expect(b.entry!.chatCode).toBe('0002');
    expect(nextFreeChatCode(state)).toBe('0003');
    // 编号无效输入拒绝。
    expect(upsertChatEntry(state, { kind: 'private', name: '丙', chatCode: '0000' }).ok).toBe(false);
    expect(upsertChatEntry(state, { kind: 'private', name: '丙', chatCode: 'XYZ' }).ok).toBe(false);
    expect(upsertChatEntry(state, { kind: 'private', name: '' }).ok).toBe(false);
  });

  it('members 里没有 00 时自动补 00；主视角也进成员', () => {
    const state = makeState();
    const entry = upsertChatEntry(state, { kind: 'group', name: '群', members: ['01', '03'], perspective: '02' });
    expect(entry.entry!.members).toContain('00');
    expect(entry.entry!.members).toContain('02');
    expect(entry.entry!.perspective).toBe('02');
  });
});

describe('新人物 / 新群登记（§2.4）', () => {
  it('新私聊分配角色码 01 起并写联系人；重复登记复用', () => {
    const state = makeState();
    const result = registerNewChat(state, { kind: 'private', name: '遇露', now: 42 });
    expect(result.ok).toBe(true);
    expect(contactSeqByName(state, '遇露')).toBe('01');
    expect(nextFreeContactRoleCode(state)).toBe(2);

    const again = registerNewChat(state, { kind: 'private', name: '遇露', now: 43 });
    expect(again.ok).toBe(true);
    expect(again.entry!.chatCode).toBe(result.entry!.chatCode);
    // 联系人没有重复。
    expect(state.profile.contacts).toHaveLength(1);
  });

  it('新群登记进 profile.groups，成员序号反解成网名', () => {
    const state = makeState();
    registerNewChat(state, { kind: 'private', name: '老猫', now: 1 });
    registerNewChat(state, { kind: 'private', name: '遇露', now: 2 });
    const result = registerNewChat(state, { kind: 'group', name: '摄影社', memberSeqs: ['01', '02'], now: 3 });
    expect(result.ok).toBe(true);
    const group = state.profile.groups[0]!;
    expect(group.name).toBe('摄影社');
    expect(group.mainMembers).toContain('老猫');
    expect(group.mainMembers).toContain('遇露');
    // 再次登记同群复用。
    const again = registerNewChat(state, { kind: 'group', name: '摄影社', memberSeqs: [], now: 4 });
    expect(again.entry!.chatCode).toBe(result.entry!.chatCode);
    expect(state.profile.groups).toHaveLength(1);
  });

  it('联系人序号反解：昵称优先', () => {
    const state = makeState();
    const contact = {
      id: 'c1', name: '本名', nickname: '露露', roleCode: 5, avatar: '', chatBg: '', dynamicBg: '',
    };
    state.profile.contacts.push(contact as never);
    expect(contactSeqByName(state, '露露')).toBe('05');
    expect(contactSeqByName(state, '本名')).toBe('05');
    expect(contactSeqByName(state, '路人')).toBeNull();
  });
});

describe('编号派生 derivePhoneMessageBlocks（§2.2–§2.5）', () => {
  it('私聊块：按楼层+时间+聊天编号派生 20 位编号；同分钟行序顺延秒', () => {
    const text = [
      '<phone_message>',
      '私聊:0007 主视角:00 时间:21:34',
      '01:你好',
      '00:这是我发的',
      '01:收到',
      '</phone_message>',
    ].join('\n');
    const result = derivePhoneMessageBlocks(text, { floor: 3, date: '2025-09-05' });
    expect(result.messages).toHaveLength(3);
    expect(result.messages[0]!.id).toBe('000320250905213400000001');
    expect(result.messages[1]!.id).toBe('000320250905213401000000');
    expect(result.messages[2]!.id).toBe('000320250905213402000001');
    expect(result.messages[0]!.time).toBe('21:34');
    expect(result.messages[1]!.time).toBe('21:34:01');
    expect(result.messages[0]!.kind).toBe('private');
    expect(result.messages[1]!.senderName).toBeNull(); // 00=我
    expect(result.rewritten).toBe(0);
  });

  it('新聊天：registerNew 返回编号，头行写回「新」→ 实际编号', () => {
    const text = [
      '<phone_message>',
      '私聊:新 主视角:00 时间:12:00 名字:遇露',
      '01:初次见面',
      '</phone_message>',
    ].join('\n');
    const result = derivePhoneMessageBlocks(text, {
      floor: 2,
      date: '2026-01-02',
      registerNew: () => '001A',
    });
    expect(result.rewritten).toBe(1);
    expect(result.messages).toHaveLength(1);
    expect(result.messages[0]!.chatCode).toBe('001A');
    expect(result.messages[0]!.conversationName).toBe('遇露');
    expect(result.messages[0]!.id).toBe('000220260102120000000001');
    expect(result.blocks[0]!.rewrittenRaw).toContain('私聊:001A');
    expect(result.blocks[0]!.rewrittenRaw).toContain('名字:遇露');
  });

  it('新群聊：群名+成员登记；头行写回编号', () => {
    const text = [
      '<phone_message>',
      '群聊:新 主视角:00 时间:08:05 群名:摄影社 成员:01,02',
      '01:大家好',
      '</phone_message>',
    ].join('\n');
    const result = derivePhoneMessageBlocks(text, {
      floor: 5,
      date: '2026-01-02',
      registerNew: input => (input.kind === 'group' && input.name === '摄影社' ? '000F' : null),
    });
    expect(result.messages[0]!.conversationName).toBe('摄影社');
    expect(result.messages[0]!.kind).toBe('group');
    expect(result.messages[0]!.id).toBe('000520260102080500000001');
    expect(result.blocks[0]!.rewrittenRaw).toContain('群聊:000F');
  });

  it('已有聊天：resolveChatName 提供会话名；私聊回退对方序号反解', () => {
    const text = [
      '<phone_message>',
      '私聊:0007 主视角:00 时间:21:34',
      '01:在吗',
      '</phone_message>',
    ].join('\n');
    const withRegistry = derivePhoneMessageBlocks(text, {
      floor: 1, date: '2025-09-05',
      resolveChatName: code => (code === '0007' ? '遇露' : null),
    });
    expect(withRegistry.messages[0]!.conversationName).toBe('遇露');

    const fallback = derivePhoneMessageBlocks(text, {
      floor: 1, date: '2025-09-05',
      resolveSenderName: seq => (seq === '01' ? '老猫' : null),
    });
    expect(fallback.messages[0]!.conversationName).toBe('老猫');
    expect(fallback.messages[0]!.senderName).toBe('老猫');
  });

  it('偷看视角：主视角非 00 且 00 不在参与者；会话名 = 主视角,对方', () => {
    const text = [
      '<phone_message>',
      '私聊:000C 主视角:03 时间:23:59',
      '01:她说什么',
      '03:他说这个',
      '</phone_message>',
    ].join('\n');
    const result = derivePhoneMessageBlocks(text, {
      floor: 9, date: '2025-09-05',
      resolveSenderName: seq => ({ '01': '遇露', '03': '老猫' })[seq] ?? null,
    });
    expect(result.messages[0]!.kind).toBe('peek');
    expect(result.messages[0]!.conversationName).toBe('老猫,遇露');
    // 23:59 首行秒 0。
    expect(result.messages[0]!.id).toBe('000920250905235900000001');
  });

  it('无效块：缺时间 / 坏编号 / 新聊天缺名字 → onIssue、不入库', () => {
    const issues: string[] = [];
    const base = { floor: 1, date: '2025-09-05', onIssue: (i: { code: string }) => issues.push(i.code) };
    expect(derivePhoneMessageBlocks('<phone_message>私聊:0001 主视角:00</phone_message>', base).messages).toHaveLength(0);
    expect(derivePhoneMessageBlocks('<phone_message>私聊:XX 时间:10:00</phone_message>', base).messages).toHaveLength(0);
    expect(derivePhoneMessageBlocks('<phone_message>私聊:0000 时间:10:00</phone_message>', base).messages).toHaveLength(0);
    expect(derivePhoneMessageBlocks('<phone_message>私聊:新 主视角:00 时间:10:00</phone_message>', base).messages).toHaveLength(0);
    expect(issues).toHaveLength(4);
  });

  it('registerNew 失败 → 块跳过；多块混排正常', () => {
    const text = [
      '剧情。',
      '<phone_message>私聊:新 时间:10:00 名字:甲</phone_message>',
      '<phone_message>私聊:0002 时间:11:00\n01:在忙</phone_message>',
    ].join('\n');
    const result = derivePhoneMessageBlocks(text, {
      floor: 1, date: '2025-09-05',
      registerNew: () => null,
    });
    expect(result.messages).toHaveLength(1);
    expect(result.messages[0]!.chatCode).toBe('0002');
  });

  it('满 60 条顺延分钟；同楼层编号不重复', () => {
    const rows = Array.from({ length: 65 }, (_, index) => `${String((index % 0xfe) + 1).padStart(2, '0')}:第${index}条`).join('\n');
    const text = `<phone_message>\n私聊:0009 主视角:00 时间:21:34\n${rows}\n</phone_message>`;
    const result = derivePhoneMessageBlocks(text, { floor: 1, date: '2025-09-05' });
    expect(result.messages).toHaveLength(65);
    const ids = new Set(result.messages.map(message => message.id));
    expect(ids.size).toBe(65);
    // 第 60 行（index 60）→ 21:35:00。
    expect(result.messages[60]!.dateTime).toBe('2025-09-05 21:35:00');
    expect(result.messages[64]!.dateTime).toBe('2025-09-05 21:35:04');
  });

  it('行首已写回编号的行：沿用该编号（不重算），时间/聊天编号从编号解出（§2.5/§2.6 转写）', () => {
    const text = [
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:50',
      '00032612260758100001 00:晚上一起去操场吗',
      '05:好呀，走吧',
      '</phone_message>',
    ].join('\n');
    const result = derivePhoneMessageBlocks(text, {
      floor: 4,
      date: '2026-12-26',
      resolveSenderName: seq => (seq === '05' ? '遇露' : null),
    });
    expect(result.messages).toHaveLength(2);
    // 固定编号原样保留（用户预发送的消息，被 AI 转写复述）。
    expect(result.messages[0]!.id).toBe('00032612260758100001');
    expect(result.messages[0]!.time).toBe('07:58:10');
    expect(result.messages[0]!.dateTime).toBe('2026-12-26 07:58:10');
    expect(result.messages[0]!.seq).toBe('00');
    expect(result.messages[0]!.senderName).toBeNull();
    // 新回复行按头行时间 + 楼层 + 聊天编号派生（同分钟秒 +1）。
    expect(result.messages[1]!.id).toBe('000420261226215001000005');
    expect(result.messages[1]!.seq).toBe('05');
    expect(result.messages[1]!.senderName).toBe('遇露');
  });

  it('date 用 Date 对象也行；秒顺延后编号时间与展示时间一致', () => {
    const text = '<phone_message>\n私聊:0001 时间:00:10\n01:早安</phone_message>';
    const result = derivePhoneMessageBlocks(text, { floor: 1, date: new Date(2026, 1, 28) });
    expect(result.messages[0]!.dateTime).toBe('2026-02-28 00:10:00');
  });
});
