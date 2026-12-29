import { describe, expect, it } from 'vitest';
import {
  buildGroupMemberCandidates,
  buildGroupSpeakingState,
  groupMembersSummary,
  isGroupConversation,
  layoutGroupMessages,
  normalizeMembers,
  toggleGroupMember,
} from '../src/modules/messages/ui/group-view';
import {
  nextMessageSlot,
  nextMessageSlots,
  slotOf,
  type QueuedSlot,
} from '../src/modules/messages/core/pre-send-clock';

/**
 * 群聊（重要成员 / 可发言 / 排版 / 成员编辑）+ 预发送时间推算
 * —— 对齐旧版 V6.19 的 `mainMembers` 与 `abDraft.nextSlot()` 语义。
 */

const user = { name: '林深', nickname: '深', tavernName: 'User' };

describe('群聊 · 重要成员与可发言判定', () => {
  it('我在重要成员里 → 可以发言，状态显示 N 位重要成员', () => {
    const state = buildGroupSpeakingState({
      registered: true,
      mainMembers: ['深', '张鹏', '月月'],
      user,
    });
    expect(state.canSpeak).toBe(true);
    expect(state.isMainMember).toBe(true);
    expect(state.mainMemberCount).toBe(3);
    expect(state.statusLabel).toBe('3 位重要成员');
    expect(state.inputPlaceholder).toBe('发送消息…');
  });

  it('我不在重要成员里 → 不能发言，placeholder 与旧版文案一致', () => {
    const state = buildGroupSpeakingState({
      registered: true,
      mainMembers: ['张鹏', '月月'],
      user,
    });
    expect(state.canSpeak).toBe(false);
    expect(state.isMainMember).toBe(false);
    expect(state.inputPlaceholder).toBe('你不在该群聊中，只能查看');
    expect(state.blockedHint).toBe('你不在该群聊中，无法发言');
  });

  it('用姓名或昵称任一匹配都算在群里', () => {
    expect(buildGroupSpeakingState({ registered: true, mainMembers: ['林深'], user }).canSpeak).toBe(true);
    expect(buildGroupSpeakingState({ registered: true, mainMembers: ['深'], user }).canSpeak).toBe(true);
    expect(buildGroupSpeakingState({ registered: true, mainMembers: ['User'], user }).canSpeak).toBe(true);
    expect(buildGroupSpeakingState({ registered: true, mainMembers: ['我'], user }).canSpeak).toBe(true);
  });

  it('未登记的新群按可发言处理（否则 AI 新写的群只能看不能回）', () => {
    const state = buildGroupSpeakingState({ registered: false, mainMembers: [], user });
    expect(state.canSpeak).toBe(true);
    expect(state.registered).toBe(false);
    expect(state.statusLabel).toBe('群聊 · 未登记');
  });

  it('已登记但没填重要成员 → 仍可发言，状态回退成「群聊」', () => {
    const state = buildGroupSpeakingState({ registered: true, mainMembers: [], user });
    expect(state.canSpeak).toBe(true);
    expect(state.statusLabel).toBe('群聊');
  });

  it('其他成员是自由文本时整段算一组，不拆词', () => {
    const state = buildGroupSpeakingState({
      registered: true,
      mainMembers: ['深'],
      otherMembers: '3班的其他学生和老师',
      user,
    });
    expect(state.otherMemberLabel).toBe('其他成员：3班的其他学生和老师');
  });

  it('其他成员是数组时按组数统计', () => {
    const state = buildGroupSpeakingState({
      registered: true,
      mainMembers: ['深'],
      otherMembers: ['张鹏', '月月', '老猫'],
      user,
    });
    expect(state.otherMemberLabel).toBe('其他成员 3 组');
  });

  it('normalizeMembers 容忍脏数据', () => {
    expect(normalizeMembers(undefined)).toEqual([]);
    expect(normalizeMembers(null)).toEqual([]);
    expect(normalizeMembers('')).toEqual([]);
    expect(normalizeMembers('  爸爸和妈妈  ')).toEqual(['爸爸和妈妈']);
    expect(normalizeMembers(['A', ' ', 42 as unknown as string, 'B'])).toEqual(['A', 'B']);
  });

  it('groupMembersSummary 组合状态与其他成员', () => {
    expect(groupMembersSummary({
      registered: true,
      mainMembers: ['深', '张鹏'],
      otherMembers: ['月月'],
      user,
    })).toBe('2 位重要成员 · 其他成员：月月');
  });

  it('isGroupConversation', () => {
    expect(isGroupConversation('group')).toBe(true);
    expect(isGroupConversation('private')).toBe(false);
    expect(isGroupConversation(null)).toBe(false);
  });
});

describe('群聊 · 排版（名字只显示一次）', () => {
  it('同一人连发多条只第一条显示名字', () => {
    const rows = layoutGroupMessages([
      { sender: '张鹏', mine: false, id: '1' },
      { sender: '张鹏', mine: false, id: '2' },
      { sender: '月月', mine: false, id: '3' },
    ]);
    expect(rows.map(row => row.showSender)).toEqual([true, false, true]);
    expect(rows[2]!.displaySender).toBe('月月');
  });

  it('我方与同名的对方不会被合并', () => {
    const rows = layoutGroupMessages([
      { sender: '我', mine: true, id: '1' },
      { sender: '我', mine: false, id: '2' },
    ]);
    expect(rows.map(row => row.showSender)).toEqual([true, true]);
  });

  it('我方展示名可以是自定义昵称', () => {
    const rows = layoutGroupMessages([{ sender: '深', mine: true, id: '1' }], { mineLabel: '深' });
    expect(rows[0]!.displaySender).toBe('深');
  });

  it('发言人缺失时用「群成员」兜底', () => {
    const rows = layoutGroupMessages([{ sender: '', mine: false, id: '1' }]);
    expect(rows[0]!.displaySender).toBe('群成员');
  });

  it('空数组返回空数组', () => {
    expect(layoutGroupMessages([])).toEqual([]);
  });
});

describe('群聊 · 成员编辑（重要人物多选）', () => {
  it('我固定首位且始终选中', () => {
    const rows = buildGroupMemberCandidates({
      mainMembers: ['张鹏'],
      contactNames: ['张鹏', '月月', '老猫'],
      user,
    });
    expect(rows[0]).toEqual({ name: '深', selected: true, isSelf: true });
    expect(rows.filter(row => row.isSelf)).toHaveLength(1);
  });

  it('联系人按传入顺序、去重、已选中的标 selected', () => {
    const rows = buildGroupMemberCandidates({
      mainMembers: ['张鹏', '老猫'],
      contactNames: ['张鹏', '张鹏', '月月', '老猫'],
      user,
    });
    expect(rows.map(row => row.name)).toEqual(['深', '张鹏', '月月', '老猫']);
    expect(rows.filter(row => row.selected).map(row => row.name)).toEqual(['深', '张鹏', '老猫']);
  });

  it('切换成员：加入后我仍在首位', () => {
    const next = toggleGroupMember(['张鹏'], '月月', user);
    expect(next).toEqual(['深', '张鹏', '月月']);
  });

  it('切换成员：再次点击取消，我仍保留', () => {
    const next = toggleGroupMember(['深', '张鹏', '月月'], '张鹏', user);
    expect(next).toEqual(['深', '月月']);
  });

  it('点「我」不会把我去掉', () => {
    const next = toggleGroupMember(['深', '张鹏'], '深', user);
    expect(next).toEqual(['深', '张鹏']);
  });

  it('空名单切换后仍有我', () => {
    expect(toggleGroupMember([], '张鹏', user)).toEqual(['深', '张鹏']);
  });
});

describe('预发送 · 时间推算（旧版 nextSlot 语义）', () => {
  function at(dateTime: string): number {
    const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(dateTime);
    if (!match) throw new Error('bad dateTime');
    return new Date(
      Number(match[1]), Number(match[2]) - 1, Number(match[3]),
      Number(match[4]), Number(match[5]), Number(match[6]),
    ).getTime();
  }

  it('slotOf 生成规范字段', () => {
    const slot = slotOf(at('2025-09-05 22:16:00'));
    expect(slot.dateTime).toBe('2025-09-05 22:16:00');
    expect(slot.time).toBe('22:16:00');
    expect(slot.shortTime).toBe('22:16');
    expect(slot.dateText).toBe('2025年9月5日');
  });

  it('秒非 0 时 shortTime 带秒', () => {
    expect(slotOf(at('2025-09-05 22:16:07')).shortTime).toBe('22:16:07');
  });

  it('没有排队消息时用请求时间', () => {
    const slot = nextMessageSlot(at('2025-09-05 22:16:00'), [], '奈奈', 'private');
    expect(slot.time).toBe('22:16:00');
  });

  it('同一分钟连发依次 +1 秒', () => {
    let queued: QueuedSlot[] = [];
    const times: string[] = [];
    for (let index = 0; index < 3; index += 1) {
      const slot = nextMessageSlot(at('2025-09-05 22:16:00'), queued, '奈奈', 'private');
      times.push(slot.time);
      queued = [...queued, { conversationName: '奈奈', kind: 'private', ms: slot.ms }];
    }
    expect(times).toEqual(['22:16:00', '22:16:01', '22:16:02']);
  });

  it('跨分钟：22:16:59 之后是 22:17:00', () => {
    const first = nextMessageSlot(at('2025-09-05 22:16:59'), [], '奈奈', 'private');
    const second = nextMessageSlot(
      at('2025-09-05 22:16:59'),
      [{ conversationName: '奈奈', kind: 'private', ms: first.ms }],
      '奈奈',
      'private',
    );
    expect(second.time).toBe('22:17:00');
    expect(second.shortTime).toBe('22:17');
  });

  it('跨日：23:59:59 之后是次日 00:00:00', () => {
    const first = nextMessageSlot(at('2025-09-05 23:59:59'), [], '奈奈', 'private');
    const second = nextMessageSlot(
      at('2025-09-05 23:59:59'),
      [{ conversationName: '奈奈', kind: 'private', ms: first.ms }],
      '奈奈',
      'private',
    );
    expect(second.dateTime).toBe('2025-09-06 00:00:00');
    expect(second.dateText).toBe('2025年9月6日');
  });

  it('不同接收人互不影响', () => {
    const queued: QueuedSlot[] = [{ conversationName: '月月', kind: 'private', ms: at('2025-09-05 23:00:00') }];
    const slot = nextMessageSlot(at('2025-09-05 22:16:00'), queued, '奈奈', 'private');
    expect(slot.time).toBe('22:16:00');
  });

  it('私聊与同名群聊互不影响', () => {
    const queued: QueuedSlot[] = [{ conversationName: '高二(3)班', kind: 'group', ms: at('2025-09-05 23:00:00') }];
    const slot = nextMessageSlot(at('2025-09-05 22:16:00'), queued, '高二(3)班', 'private');
    expect(slot.time).toBe('22:16:00');
  });

  it('排队时间在未来时用未来的时间', () => {
    const queued: QueuedSlot[] = [{ conversationName: '奈奈', kind: 'private', ms: at('2025-09-05 23:30:00') }];
    const slot = nextMessageSlot(at('2025-09-05 22:16:00'), queued, '奈奈', 'private');
    expect(slot.time).toBe('23:30:01');
  });

  it('非法请求时间回退当前时间（不抛错）', () => {
    const slot = nextMessageSlot(Number.NaN, [], '奈奈', 'private');
    expect(Number.isFinite(slot.ms)).toBe(true);
  });

  it('nextMessageSlots 一次给多条顺延时间', () => {
    const slots = nextMessageSlots(at('2025-09-05 22:16:00'), [], '奈奈', 'private', 3);
    expect(slots.map(slot => slot.time)).toEqual(['22:16:00', '22:16:01', '22:16:02']);
  });

  it('nextMessageSlots 数量非法时返回空数组', () => {
    expect(nextMessageSlots(at('2025-09-05 22:16:00'), [], '奈奈', 'private', 0)).toEqual([]);
    expect(nextMessageSlots(at('2025-09-05 22:16:00'), [], '奈奈', 'private', Number.NaN)).toEqual([]);
  });

  it('排队项脏数据被跳过', () => {
    const queued = [
      null as unknown as QueuedSlot,
      { conversationName: '奈奈', kind: 'private', ms: Number.NaN },
      { conversationName: '奈奈', kind: 'private', ms: at('2025-09-05 22:16:00') },
    ];
    const slot = nextMessageSlot(at('2025-09-05 22:16:00'), queued, '奈奈', 'private');
    expect(slot.time).toBe('22:16:01');
  });
});
