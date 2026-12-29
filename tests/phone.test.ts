import { describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { ingestPhoneCall, parseCallDuration, parseCallTimestamp } from '../src/modules/phone/ingest';
import {
  PHONE_DIALING_MS,
  addPhoneContact,
  advancePhoneCall,
  buildPhoneViewModel,
  callDirectionGlyph,
  callDirectionLabel,
  callElapsedSeconds,
  callStatusLabel,
  clearPhoneHistory,
  contactTarget,
  createInitialPhoneState,
  deletePhoneCallRecord,
  endPhoneCall,
  formatCallDateTime,
  formatCallDuration,
  formatCallRecordDuration,
  formatCallTimer,
  normalizePhoneState,
  removePhoneContact,
  resolveDialTarget,
  searchPhoneContacts,
  setCallEmotion,
  setCallNote,
  setPhoneContactNote,
  startPhoneCall,
  toggleCallMute,
  toggleCallSpeaker,
  togglePhoneFavorite,
  type PhoneState,
} from '../src/modules/phone/view-model';
import type { PhoneAppIngestContext } from '../src/modules/types';

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: 'xmn@example.com', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: 'myl@example.com', roleCode: 2 },
  { id: 'hyy', name: '胡月月', nickname: 'みっげつ', avatar: '', email: 'hyy@example.com', roleCode: 3 },
  { id: 'jpp', name: '橘泡泡', nickname: '柑橘味泡泡', avatar: '', email: 'jpp@example.com', roleCode: 4 },
];

const GROUPS = [
  { id: 'g1', name: '相亲相爱一家人', mainMembers: ['{{user}}', '汐绵奈'], otherMembers: '爸爸和妈妈', description: '相亲相爱~' },
  { id: 'g2', name: '高二(3)班', mainMembers: ['{{user}}', '沐遇露', '胡月月', '橘泡泡'], otherMembers: '3班的其他老师和同学', description: '' },
];

function makeCard(moduleState?: unknown, contacts: unknown = CONTACTS, groups: unknown = GROUPS): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '我', nickname: '', avatar: '' },
      contacts: contacts as never,
      groups: groups as never,
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: moduleState === undefined ? {} : { phone: moduleState },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as CardState;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'call',
    attrs: {},
    chatId: 'chat-1',
    floor: 3,
    messageHash: 'msg-hash',
    blockHash: 'call-block-1',
    timestamp: 1_766_530_000_000,
    ...overrides,
  };
}

function callState(card: CardState = makeCard()): PhoneState {
  return normalizePhoneState(card.modules.phone);
}

function connectedState(): PhoneState {
  let state = startPhoneCall(createInitialPhoneState(1000), { contactId: 'myl', name: '沐遇露', number: '', avatar: '', initial: '沐', tint: '#5b8fe0' }, 1000);
  state = advancePhoneCall(state, 3000);
  return state;
}

describe('phone view model · 联系人 / 群聊 / 搜索', () => {
  it('empty card and missing module state yield empty contacts/history safely', () => {
    const model = buildPhoneViewModel(makeCard(undefined, [], []));
    expect(model.contacts).toEqual([]);
    expect(model.groups).toEqual([]);
    expect(model.history).toEqual([]);
    expect(model.activeCall).toBeNull();
    expect(model.totalContacts).toBe(0);
    expect(model.hasData).toBe(true);

    const nullModel = buildPhoneViewModel(null);
    expect(nullModel.contacts).toEqual([]);
    expect(nullModel.hasData).toBe(false);

    const initial = createInitialPhoneState(123);
    expect(initial.schemaVersion).toBe(1);
    expect(initial.contacts).toEqual([]);
    expect(initial.activeCall).toBeNull();
    expect(normalizePhoneState(initial)).toEqual(initial);
  });

  it('maps card contacts (name primary, nickname/email/role) and keeps groups', () => {
    const card = makeCard({
      favorites: ['myl'],
      notes: { myl: '喜欢靠窗的位置' },
    });
    const model = buildPhoneViewModel(card);
    expect(model.contacts.map(row => row.displayName)).toEqual(['汐绵奈', '沐遇露', '胡月月', '橘泡泡']);
    const myl = model.contacts[1]!;
    expect(myl).toMatchObject({
      id: 'myl', name: '沐遇露', nickname: '林深见露', email: 'myl@example.com', roleLabel: '02',
      favorite: true, note: '喜欢靠窗的位置', source: 'card', sourceLabel: '角色卡', initial: '沐',
    });
    expect(myl.meta).toContain('林深见露');
    expect(myl.meta).toContain('myl@example.com');
    expect(model.favoriteContacts.map(row => row.id)).toEqual(['myl']);
    expect(model.favoriteIds).toEqual(['myl']);

    // 群聊旧数据保留（{{user}} 仅展示为“我”）。
    expect(model.groups.map(group => group.name)).toEqual(['相亲相爱一家人', '高二(3)班']);
    expect(model.groups[0]!.members).toEqual(['我', '汐绵奈', '爸爸和妈妈']);
    expect(model.groups[1]!.description).toBe('');
  });

  it('merges AI/user extra contacts, dedupes by id/name/phone, tolerates bad entries', () => {
    const moduleState = {
      contacts: [
        { id: 'ai-1', name: '新朋友', nickname: '小新', phone: '13800000001', email: 'new@example.com', source: 'ai' },
        { id: 'ai-2', name: '沐遇露', phone: '13900000000', source: 'ai' }, // 与角色卡同名 → 不重复
        { id: 'xmn', name: '重复ID', source: 'ai' }, // 与角色卡 id 冲突 → 不重复
        { id: 'user-1', name: '手输号码', phone: '13900000002', source: 'user' },
        { name: '无编号朋友', phone: '', source: 'ai' },
        null,
        'garbage',
      ],
      favorites: ['ai-1'],
    };
    const model = buildPhoneViewModel(makeCard(moduleState));
    expect(model.contacts.map(row => row.displayName)).toEqual(['汐绵奈', '沐遇露', '胡月月', '橘泡泡', '新朋友', '手输号码', '无编号朋友']);
    const friend = model.contacts.find(row => row.id === 'ai-1')!;
    expect(friend).toMatchObject({ displayName: '新朋友', nickname: '小新', phone: '13800000001', source: 'ai', sourceLabel: 'AI 新增', favorite: true });
    expect(model.contacts.find(row => row.id === 'user-1')!.sourceLabel).toBe('自建');
    expect(model.contacts.find(row => row.displayName === '无编号朋友')!.phone).toBe('');
  });

  it('search matches name / nickname / email / phone, case-insensitive, empty query returns all', () => {
    const model = buildPhoneViewModel(makeCard({ contacts: [{ id: 'ai-1', name: 'New Friend', phone: '13800000001', email: 'New@Example.com', source: 'ai' }] }));
    expect(searchPhoneContacts(model.contacts, '')).toHaveLength(5);
    expect(searchPhoneContacts(model.contacts, '   ')).toHaveLength(5);
    expect(searchPhoneContacts(model.contacts, '沐遇露').map(row => row.id)).toEqual(['myl']);
    expect(searchPhoneContacts(model.contacts, '奈奈').map(row => row.id)).toEqual(['xmn']);
    expect(searchPhoneContacts(model.contacts, 'MYL@EXAMPLE.COM').map(row => row.id)).toEqual(['myl']);
    expect(searchPhoneContacts(model.contacts, '13800000001').map(row => row.displayName)).toEqual(['New Friend']);
    expect(searchPhoneContacts(model.contacts, 'new friend').map(row => row.displayName)).toEqual(['New Friend']);
    expect(searchPhoneContacts(model.contacts, '不存在的关键词')).toEqual([]);
  });

  it('resolveDialTarget matches phone/name/nickname/email/id and falls back to an ad-hoc number', () => {
    const model = buildPhoneViewModel(makeCard());
    expect(resolveDialTarget(model.contacts, '')).toBeNull();
    expect(resolveDialTarget(model.contacts, '   ')).toBeNull();
    expect(resolveDialTarget(model.contacts, '沐遇露')).toMatchObject({ contactId: 'myl', name: '沐遇露', number: '' });
    expect(resolveDialTarget(model.contacts, '林深见露')).toMatchObject({ contactId: 'myl', name: '沐遇露' });
    expect(resolveDialTarget(model.contacts, 'hyy@example.com')).toMatchObject({ contactId: 'hyy', name: '胡月月' });
    expect(resolveDialTarget(model.contacts, 'jpp')).toMatchObject({ contactId: 'jpp', name: '橘泡泡' });
    const adHoc = resolveDialTarget(model.contacts, '138 0000 0000');
    expect(adHoc).toMatchObject({ contactId: null, name: '138 0000 0000', number: '138 0000 0000' });
    expect(adHoc!.initial).toBe('1');
    expect(adHoc!.tint).toMatch(/^#/);
  });
});

describe('phone view model · 通话状态机 / 计时 / 记录', () => {
  it('dials → connects after PHONE_DIALING_MS → elapsed timer works', () => {
    const target = contactTarget(buildPhoneViewModel(makeCard()).contacts[1]!);
    let state = startPhoneCall(createInitialPhoneState(1000), target, 1000);
    const callId = state.activeCall!.id;
    expect(state.activeCall).toMatchObject({ contactId: 'myl', contactName: '沐遇露', phase: 'dialing', startedAt: 1000, connectedAt: null, muted: false, speakerOn: false });
    expect(callId.startsWith('call-')).toBe(true);

    // 未到时间不接通
    const early = advancePhoneCall(state, 1000 + PHONE_DIALING_MS - 1);
    expect(early.activeCall!.phase).toBe('dialing');
    expect(early.activeCall!.connectedAt).toBeNull();
    expect(callElapsedSeconds(early.activeCall, 2999)).toBe(0);

    // 到时间接通；connectedAt 取 startedAt + 拨号时长
    state = advancePhoneCall(state, 1000 + PHONE_DIALING_MS + 500);
    expect(state.activeCall!.phase).toBe('connected');
    expect(state.activeCall!.connectedAt).toBe(1000 + PHONE_DIALING_MS);
    expect(callElapsedSeconds(state.activeCall, 3000)).toBe(0);
    expect(callElapsedSeconds(state.activeCall, 4999)).toBe(1);
    expect(callElapsedSeconds(state.activeCall, 6500)).toBe(3);
    expect(callElapsedSeconds(null, 9999)).toBe(0);

    // 进行中再次 start 不会覆盖当前通话
    const again = startPhoneCall(state, target, 4000);
    expect(again.activeCall!.id).toBe(callId);
    expect(again.activeCall!.phase).toBe('connected');
  });

  it('toggles mute/speaker and stores optional note/emotion during the call', () => {
    let state = connectedState();
    state = toggleCallMute(state, 3100);
    expect(state.activeCall!.muted).toBe(true);
    expect(toggleCallMute(state, 3200).activeCall!.muted).toBe(false);

    state = toggleCallSpeaker(state, 3300);
    expect(state.activeCall!.speakerOn).toBe(true);
    expect(toggleCallSpeaker(state, 3400).activeCall!.speakerOn).toBe(false);

    const noted = setCallNote(state, '约好周六去图书馆', 3500);
    expect(noted.activeCall!.note).toBe('约好周六去图书馆');
    const withEmotion = setCallEmotion(noted, '  开心  ', 3600);
    expect(withEmotion.activeCall!.emotion).toBe('开心');
    // 没有通话时这些动作是无操作
    const empty = createInitialPhoneState(0);
    expect(toggleCallMute(empty)).toEqual(empty);
    expect(setCallNote(empty, 'x')).toEqual(empty);
  });

  it('ending a connected call writes a connected record with duration/note/emotion and clears active call', () => {
    let state = connectedState();
    state = setCallNote(state, '约好周六去图书馆', 3200);
    state = setCallEmotion(state, '开心', 3300);
    state = endPhoneCall(state, 6500);
    expect(state.activeCall).toBeNull();
    expect(state.history).toHaveLength(1);
    const record = state.history[0]!;
    expect(record).toMatchObject({
      contactId: 'myl', contactName: '沐遇露', direction: 'outgoing', status: 'connected',
      startedAt: 1000, endedAt: 6500, duration: 3, note: '约好周六去图书馆', emotion: '开心', source: 'local',
    });
    expect(record.id.startsWith('rec-')).toBe(true);
    expect(record.endedAt - record.startedAt).toBe(5500);
    // 已挂断后 advance / end 均不出错、不重复写记录
    expect(advancePhoneCall(state, 9000)).toEqual(state);
    expect(endPhoneCall(state, 9000)).toEqual(state);
  });

  it('cancelling while still dialing records 未接通 with 0 duration and no hangup timer', () => {
    const target = { contactId: null, name: '13800000000', number: '13800000000', avatar: '', initial: '1', tint: '#5b8fe0' };
    let state = startPhoneCall(createInitialPhoneState(1000), target, 1000);
    state = setCallNote(state, '还没接通就挂了', 1200);
    state = endPhoneCall(state, 1800);
    expect(state.history).toHaveLength(1);
    expect(state.history[0]).toMatchObject({
      contactId: '', contactName: '13800000000', number: '13800000000', status: 'cancelled', duration: 0,
      note: '还没接通就挂了', direction: 'outgoing',
    });
    expect(state.history[0]!.endedAt).toBe(1800);
    expect(formatCallRecordDuration(state.history[0]!)).toBe('未接通');
  });

  it('records are ordered newest first, can be deleted one by one or cleared', () => {
    let state = connectedState();
    state = endPhoneCall(state, 6500);
    // 第二通电话（另一个联系人）
    state = startPhoneCall(state, { contactId: 'xmn', name: '汐绵奈', number: '', avatar: '', initial: '汐', tint: '#e08aa6' }, 10000);
    state = advancePhoneCall(state, 12500);
    state = endPhoneCall(state, 15000);
    expect(state.history.map(record => record.contactName)).toEqual(['汐绵奈', '沐遇露']);
    const second = state.history[0]!;
    // 第二通 startedAt=10000 → connectedAt=12000 → end=15000 → 3 秒
    expect(second.duration).toBe(3);

    const deleted = deletePhoneCallRecord(state, second.id, 17000);
    expect(deleted.history.map(record => record.contactName)).toEqual(['沐遇露']);
    // 删除不存在的记录 → 状态不变
    expect(deletePhoneCallRecord(deleted, 'nope', 18000)).toEqual(deleted);

    const cleared = clearPhoneHistory(deleted, 19000);
    expect(cleared.history).toEqual([]);
    expect(clearPhoneHistory(cleared, 20000)).toEqual(cleared);
  });

  it('favorites / contact notes / add & remove custom contact persist and stay consistent', () => {
    let state = createInitialPhoneState(100);
    state = togglePhoneFavorite(state, 'myl', 110);
    expect(state.favorites).toEqual(['myl']);
    state = togglePhoneFavorite(state, 'myl', 120);
    expect(state.favorites).toEqual([]);
    state = togglePhoneFavorite(state, 'myl', 130);
    expect(togglePhoneFavorite(state, '', 140).favorites).toEqual(['myl']);

    state = setPhoneContactNote(state, 'myl', '  喜欢草莓蛋糕  ', 150);
    expect(state.notes.myl).toBe('喜欢草莓蛋糕');
    expect(setPhoneContactNote(state, 'myl', '', 160).notes.myl).toBeUndefined();

    // 空输入 / 重复号码校验
    expect(addPhoneContact(state, {}, 170).error).toBeTruthy();
    expect(addPhoneContact(state, { name: '  ', phone: '  ' }, 170).error).toBeTruthy();
    const added = addPhoneContact(state, { name: '新同学', nickname: '小新', phone: '13800000001', email: 'x@example.com' }, 180);
    expect(added.error).toBeUndefined();
    expect(added.contact).toMatchObject({ name: '新同学', nickname: '小新', phone: '13800000001', source: 'user' });
    expect(added.contact!.id.startsWith('user-')).toBe(true);
    state = added.state;
    expect(addPhoneContact(state, { name: '重复号码', phone: '13800000001' }, 190).error).toContain('号码');

    // 只填号码时用号码作为显示名
    const byPhone = addPhoneContact(state, { phone: '13900000009' }, 200);
    expect(byPhone.contact!.name).toBe('13900000009');
    state = byPhone.state;

    // 自建联系人出现在 VM，可收藏、可写备注
    const modelBefore = buildPhoneViewModel(makeCard(state));
    expect(modelBefore.contacts.map(row => row.displayName)).toEqual(['汐绵奈', '沐遇露', '胡月月', '橘泡泡', '新同学', '13900000009']);
    state = togglePhoneFavorite(state, added.contact!.id, 210);
    state = setPhoneContactNote(state, added.contact!.id, '同桌', 220);

    // 删除自建联系人会清理其收藏与备注；角色卡联系人保持不动
    state = removePhoneContact(state, added.contact!.id, 230);
    expect(state.contacts.map(contact => contact.name)).toEqual(['13900000009']);
    expect(state.favorites).not.toContain(added.contact!.id);
    expect(state.notes[added.contact!.id]).toBeUndefined();
    expect(removePhoneContact(state, 'myl', 240)).toEqual(state);
    expect(buildPhoneViewModel(makeCard(state)).contacts).toHaveLength(5);
  });

  it('formats timers, durations, dates and labels', () => {
    expect(formatCallTimer(0)).toBe('00:00');
    expect(formatCallTimer(5)).toBe('00:05');
    expect(formatCallTimer(65)).toBe('01:05');
    expect(formatCallTimer(3661)).toBe('1:01:01');
    expect(formatCallTimer(-3)).toBe('00:00');
    expect(formatCallTimer(Number.NaN)).toBe('00:00');

    expect(formatCallDuration(0)).toBe('0秒');
    expect(formatCallDuration(42)).toBe('42秒');
    expect(formatCallDuration(125)).toBe('2分05秒');
    expect(formatCallDuration(3720)).toBe('1小时02分');
    expect(formatCallDuration(Number.NaN)).toBe('0秒');

    const stamp = new Date(2026, 11, 24, 8, 30, 0).getTime();
    expect(formatCallDateTime(stamp)).toBe('12月24日 08:30');
    expect(formatCallDateTime(0)).toBe('时间未知');
    expect(formatCallDateTime(Number.NaN)).toBe('时间未知');

    expect(callStatusLabel('connected')).toBe('已接通');
    expect(callStatusLabel('cancelled')).toBe('未接通');
    expect(callStatusLabel('missed')).toBe('未接来电');
    expect(callStatusLabel('declined')).toBe('已拒接');
    expect(callStatusLabel('unknown')).toBe('已记录');
    expect(callDirectionLabel('outgoing')).toBe('呼出');
    expect(callDirectionLabel('incoming')).toBe('呼入');
    expect(callDirectionGlyph('outgoing')).toBe('↗');
    expect(callDirectionGlyph('incoming')).toBe('↙');
    expect(callDirectionGlyph('missed')).toBe('✕');
    expect(formatCallRecordDuration({ duration: 0, status: 'connected', source: 'ai' })).toBe('时长未记录');
    expect(formatCallRecordDuration({ duration: 0, status: 'connected', source: 'local' })).toBe('0秒');
    expect(formatCallRecordDuration({ duration: 5, status: 'connected', source: 'local' })).toBe('5秒');
  });

  it('normalizes corrupt state and repairs persisted active calls', () => {
    const normalized = normalizePhoneState({
      contacts: 'bad',
      favorites: ['a', 1, 'a', null],
      notes: { a: '  note ', b: 42, c: '', d: null },
      history: [{ id: 'bad' }, null, { contactName: '沐遇露', startedAt: 100, endedAt: 200, duration: 1, status: 'connected' }],
      activeCall: { contactName: '沐遇露', phase: 'connected', startedAt: 1000, muted: 'yes', note: 5 },
      dialogues: [{ name: '胡月月', content: '喂？' }, { name: '胡月月', content: '喂？' }, null],
      appliedHashes: ['h1', 'h1', 3],
      createdAt: 'x',
      updatedAt: 'y',
    }, 5000);
    expect(normalized.contacts).toEqual([]);
    expect(normalized.favorites).toEqual(['a']);
    expect(normalized.notes).toEqual({ a: 'note', b: '42' });
    expect(normalized.history).toHaveLength(1);
    expect(normalized.history[0]).toMatchObject({ contactName: '沐遇露', duration: 1, status: 'connected' });
    expect(normalized.activeCall).not.toBeNull();
    expect(normalized.activeCall!.phase).toBe('connected');
    // connected 但没有 connectedAt 的脏数据：按 startedAt + 拨号时长修复
    expect(normalized.activeCall!.connectedAt).toBe(1000 + PHONE_DIALING_MS);
    expect(normalized.activeCall!.muted).toBe(false);
    expect(normalized.dialogues).toHaveLength(1);
    expect(normalized.appliedHashes).toEqual(['h1']);
    expect(normalized.updatedAt).toBe(5000);

    const garbage = normalizePhoneState('not an object', 777);
    expect(garbage.schemaVersion).toBe(1);
    expect(garbage.updatedAt).toBe(777);
    expect(normalizePhoneState(null).contacts).toEqual([]);
  });
});

describe('phone ingest · calls / contacts / dialogues / 幂等', () => {
  it('parses call records with duration/direction/status/time/note/emotion and merges contacts', () => {
    const card = makeCard({
      favorites: ['myl'],
      notes: { myl: '喜欢靠窗的位置' },
    });
    const payload = {
      contacts: [{ name: '转学生', nickname: '小转', phone: '13800000001', email: 'zhuan@example.com' }],
      calls: [
        { id: 'c1', name: '沐遇露', direction: '呼入', time: '2026-12-24 08:30', duration: '01:05', status: '已接通', note: '约图书馆', emotion: '开心' },
        { contact: { name: '胡月月', phone: '13800000002' }, direction: 'outgoing', date: '2026-12-24', time: '09:15', status: '未接通' },
        { id: 'c3', name: '橘泡泡', startedAt: 1_766_540_000_000, duration: 30, status: '已接通', direction: 'outgoing' },
        { id: 'c1', name: '沐遇露', duration: '01:05', status: '已接通' }, // 重复 id → 去重
        { name: '没状态的人', something: 'bad' }, // 无可用时间/时长 → 仍保底记录为 unknown
      ],
    };
    expect(ingestPhoneCall(card, payload, ctx({ blockHash: 'call-1', timestamp: 1_766_530_000_000 }))).toBe(true);
    const state = callState(card);
    expect(state.favorites).toEqual(['myl']);
    expect(state.notes.myl).toBe('喜欢靠窗的位置');
    expect(state.appliedHashes).toEqual(['call-1']);

    // 联系人
    expect(state.contacts.map(contact => contact.name)).toEqual(['转学生']);
    const model = buildPhoneViewModel(card);
    expect(model.contacts.map(row => row.displayName)).toEqual(['汐绵奈', '沐遇露', '胡月月', '橘泡泡', '转学生']);

    // 记录（按开始时间倒序）
    expect(state.history).toHaveLength(4);
    const byName = new Map(state.history.map(record => [record.contactName, record]));
    const muyulu = byName.get('沐遇露')!;
    expect(muyulu).toMatchObject({
      id: 'c1', contactName: '沐遇露', direction: 'incoming', status: 'connected', duration: 65,
      note: '约图书馆', emotion: '开心', source: 'ai',
    });
    expect(muyulu.startedAt).toBe(new Date(2026, 11, 24, 8, 30, 0).getTime());
    expect(muyulu.endedAt).toBe(muyulu.startedAt + 65_000);

    const huyue = byName.get('胡月月')!;
    expect(huyue).toMatchObject({ direction: 'outgoing', status: 'cancelled', duration: 0, number: '13800000002', source: 'ai' });
    expect(huyue.startedAt).toBe(new Date(2026, 11, 24, 9, 15, 0).getTime());

    const jupao = byName.get('橘泡泡')!;
    expect(jupao).toMatchObject({ status: 'connected', duration: 30, startedAt: 1_766_540_000_000 });
    expect(jupao.endedAt).toBe(1_766_540_000_000 + 30_000);

    const fallback = byName.get('没状态的人')!;
    expect(fallback).toMatchObject({ status: 'unknown', duration: 0, startedAt: 1_766_530_000_000 });
  });

  it('stores old call dialogues {name, thought, content} without inventing a local call record', () => {
    const card = makeCard();
    const dialogue = {
      name: '沐遇露',
      thought: '她好像有点累，声音轻轻的。',
      content: '喂？刚下晚自习，怎么突然打电话？',
    };
    expect(ingestPhoneCall(card, dialogue, ctx({ blockHash: 'dlg-1' }))).toBe(true);
    const state = callState(card);
    expect(state.history).toEqual([]);
    expect(state.activeCall).toBeNull();
    expect(state.dialogues).toHaveLength(1);
    expect(state.dialogues[0]).toMatchObject({
      name: '沐遇露', thought: '她好像有点累，声音轻轻的。', content: '喂？刚下晚自习，怎么突然打电话？',
    });
    expect(state.dialogues[0]!.timestamp).toBe(1_766_530_000_000);
    expect(state.dialogues[0]!.id.startsWith('dialogue-')).toBe(true);

    const model = buildPhoneViewModel(card);
    expect(model.dialogues.map(item => item.content)).toEqual(['喂？刚下晚自习，怎么突然打电话？']);
  });

  it('supports calls and dialogues together, JSON strings, nested data and c/thought fields', () => {
    const card = makeCard();
    ingestPhoneCall(
      card,
      {
        data: {
          dialogues: [{ name: '胡月月', thought: '想问她什么时候到', content: '你到哪啦？' }],
          calls: [{ name: '胡月月', phone: '13800000002', date: '2026-12-24', time: '10:00', direction: '呼出', duration: '1分30秒', status: '已接通' }],
          contacts: [{ contact: { name: '旧字段朋友' }, phone: '13900000099' }],
        },
      },
      ctx({ blockHash: 'nested-1' }),
    );
    let state = callState(card);
    expect(state.dialogues).toHaveLength(1);
    expect(state.dialogues[0]!.content).toBe('你到哪啦？');
    expect(state.history).toHaveLength(1);
    expect(state.history[0]).toMatchObject({ contactName: '胡月月', duration: 90, direction: 'outgoing', status: 'connected' });
    expect(state.history[0]!.startedAt).toBe(new Date(2026, 11, 24, 10, 0, 0).getTime());

    // 嵌套 JSON 字符串 + c 字段对白
    const card2 = makeCard();
    ingestPhoneCall(
      card2,
      { result: JSON.stringify({ name: '橘泡泡', thought: '有点紧张', c: '那个……明天见？' }) },
      ctx({ blockHash: 'json-1' }),
    );
    const state2 = callState(card2);
    expect(state2.dialogues).toHaveLength(1);
    expect(state2.dialogues[0]).toMatchObject({ name: '橘泡泡', thought: '有点紧张', content: '那个……明天见？' });
    expect(state2.history).toEqual([]);
  });

  it('mix of calls (with thought) and standalone dialogues appends both kinds', () => {
    const card = makeCard();
    const payload = {
      calls: [
        { name: '沐遇露', duration: 5, status: '已接通', thought: '这次通话她有点难过', note: '短聊' },
      ],
      dialogues: [{ name: '沐遇露', content: '晚安。' }],
    };
    ingestPhoneCall(card, payload, ctx({ blockHash: 'mix-1' }));
    const state = callState(card);
    expect(state.history).toHaveLength(1);
    // calls 中带 thought 且没有通话字段才归为对白；这里有 duration/status → 仍然是记录
    expect(state.dialogues).toHaveLength(1);
    expect(state.dialogues[0]!.content).toBe('晚安。');

    const card2 = makeCard();
    ingestPhoneCall(
      card2,
      { calls: [{ name: '汐绵奈', thought: '她轻声笑了', content: '今晚的月亮很好看。' }] },
      ctx({ blockHash: 'mix-2' }),
    );
    const state2 = callState(card2);
    expect(state2.history).toEqual([]);
    expect(state2.dialogues).toHaveLength(1);
    expect(state2.dialogues[0]!.content).toBe('今晚的月亮很好看。');
  });

  it('is idempotent per blockHash and dedupes contact/record/dialogue across repeated ingests', () => {
    const card = makeCard();
    const payload = {
      contacts: [{ name: '新同学', phone: '13800000001' }, { name: '新同学', phone: '13800000001' }],
      calls: [{ id: 'r1', name: '新同学', duration: '00:05', status: '已接通', time: '2026-12-24 11:00' }],
      dialogues: [{ name: '新同学', content: '你好呀' }],
    };
    ingestPhoneCall(card, payload, ctx({ blockHash: 'repeat-1' }));
    const first = JSON.stringify(card.modules.phone);
    expect(ingestPhoneCall(card, payload, ctx({ blockHash: 'repeat-1' }))).toBe(true);
    expect(JSON.stringify(card.modules.phone)).toBe(first);
    let state = callState(card);
    expect(state.appliedHashes).toEqual(['repeat-1']);
    expect(state.contacts).toHaveLength(1);
    expect(state.history).toHaveLength(1);
    expect(state.dialogues).toHaveLength(1);

    // 新 blockHash 带来同样的联系人 / 记录 id / 相同对白 → 不重复追加
    ingestPhoneCall(card, { contacts: [{ name: '新同学', phone: '13800000001' }], calls: [{ id: 'r1', name: '新同学', duration: '00:05', status: '已接通' }], dialogues: [{ name: '新同学', content: '你好呀' }] }, ctx({ blockHash: 'repeat-2' }));
    state = callState(card);
    expect(state.contacts).toHaveLength(1);
    expect(state.history).toHaveLength(1);
    expect(state.dialogues).toHaveLength(1);
    expect(state.appliedHashes).toEqual(['repeat-1', 'repeat-2']);
  });

  it('ignores other block types, tolerates malformed data and keeps active call / history', () => {
    const card = makeCard();
    expect(ingestPhoneCall(card, { calls: [] }, ctx({ type: 'map', blockHash: 'x' }))).toBe(false);
    expect(card.modules.phone).toBeUndefined();

    // 进行中的通话 / 已有历史 / 收藏
    let state = connectedState();
    state = togglePhoneFavorite(state, 'xmn', 3100);
    state = endPhoneCall(state, 6500);
    state = startPhoneCall(state, { contactId: 'hyy', name: '胡月月', number: '138', avatar: '', initial: '胡', tint: '#d1a05a' }, 7000);
    card.modules.phone = state;
    const activeId = state.activeCall!.id;

    expect(ingestPhoneCall(card, { nonsense: true }, ctx({ blockHash: 'bad-1' }))).toBe(true);
    const afterBad = callState(card);
    expect(afterBad.history).toHaveLength(1);
    expect(afterBad.favorites).toEqual(['xmn']);
    expect(afterBad.activeCall!.id).toBe(activeId);
    expect(afterBad.activeCall!.phase).toBe('dialing');

    // 坏字段不崩溃
    expect(ingestPhoneCall(card, { calls: [null, 'bad', { name: '', duration: '???' }, { name: '坏数据联系人', startedAt: 'not-a-date', duration: 'abc' }] }, ctx({ blockHash: 'bad-2' }))).toBe(true);
    const afterBad2 = callState(card);
    expect(afterBad2.activeCall!.id).toBe(activeId);
    expect(afterBad2.appliedHashes).toEqual(['bad-1', 'bad-2']);
    expect(afterBad2.history.some(record => record.contactName === '坏数据联系人')).toBe(true);
  });

  it('parses duration / timestamp helper formats', () => {
    expect(parseCallDuration(12)).toBe(12);
    expect(parseCallDuration(5000)).toBe(5);
    expect(parseCallDuration(0)).toBe(0);
    expect(parseCallDuration('00:05')).toBe(5);
    expect(parseCallDuration('01:05')).toBe(65);
    expect(parseCallDuration('01:02:03')).toBe(3723);
    expect(parseCallDuration('1分30秒')).toBe(90);
    expect(parseCallDuration('5秒')).toBe(5);
    expect(parseCallDuration('')).toBeNull();
    expect(parseCallDuration('abc')).toBeNull();
    expect(parseCallDuration(null)).toBeNull();

    expect(parseCallTimestamp(1_766_530_000_000)).toBe(1_766_530_000_000);
    expect(parseCallTimestamp('1766530000000')).toBe(1_766_530_000_000);
    expect(parseCallTimestamp(1_766_530_000)).toBe(1_766_530_000_000);
    expect(parseCallTimestamp('2026-12-24 08:30')).toBe(new Date(2026, 11, 24, 8, 30, 0).getTime());
    expect(parseCallTimestamp('2026年12月24日 08:30')).toBe(new Date(2026, 11, 24, 8, 30, 0).getTime());
    expect(parseCallTimestamp('not-a-date')).toBeNull();
    expect(parseCallTimestamp('')).toBeNull();
  });

  it('ingest from card with existing local favorites/notes/history appends without losing data', () => {
    const card = makeCard({
      favorites: ['myl'],
      notes: { myl: '老备注' },
      history: [{ id: 'local-1', contactId: 'myl', contactName: '沐遇露', direction: 'outgoing', status: 'connected', startedAt: 500, endedAt: 8000, duration: 7, note: '之前打的', emotion: '', source: 'local' }],
    });
    ingestPhoneCall(card, { calls: [{ name: '橘泡泡', duration: 8, status: '已接通', startedAt: 20_000, direction: 'incoming' }] }, ctx({ blockHash: 'merge-1', timestamp: 20_500 }));
    const state = callState(card);
    expect(state.history.map(record => record.contactName)).toEqual(['橘泡泡', '沐遇露']);
    expect(state.history[1]).toMatchObject({ id: 'local-1', source: 'local', duration: 7 });
    expect(state.favorites).toEqual(['myl']);
    expect(state.notes.myl).toBe('老备注');

    const model = buildPhoneViewModel(card);
    expect(model.history).toHaveLength(2);
    expect(model.totalHistory).toBe(2);
    expect(model.favoriteContacts.map(row => row.id)).toEqual(['myl']);
    expect(model.contacts.find(row => row.id === 'myl')!.note).toBe('老备注');
  });
});
