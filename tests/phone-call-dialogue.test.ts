/**

 * 电话 · 通话对白逐行播放 / 请讲话 / 等待回复 / 对白匹配（0.2.4 新增能力）。

 *

 * 对应旧版 V6.19 VoiceCall 组件：

 * - `content.split('\n')` 去空行，第一行 0.5s 后出现、之后 1.5–2.5s 一行；

 * - 麦克风「请讲话」→ 说完后等 AI 下一段对白（「对方正在思考...」）；

 * - 挂断写 `call-ended`，对白本身只作为对白展示，不虚构通话记录。

 */

import { describe, expect, it } from 'vitest';

import type { CardState } from '../src/core/card-state';

import { ingestPhoneCall } from '../src/modules/phone/ingest';

import {

  CALL_LINE_INITIAL_DELAY_MS,

  CALL_LINE_MAX_INTERVAL_MS,

  CALL_LINE_MIN_INTERVAL_MS,

  CALL_SAID_LINE_LIMIT,

  addPhoneContact,

  advancePhoneCall,

  buildCallLineTimeline,

  buildCallReplyPrompt,

  buildDialPrompt,

  buildPhoneViewModel,

  callElapsedSeconds,

  callLineRemainingMs,

  clearCallWaitingReply,

  contactTarget,

  createInitialPhoneState,

  endPhoneCall,

  findDialogueFor,

  groupDialoguesByName,

  normalizePhoneState,

  revealedCallLineCount,

  sayInCall,

  startPhoneCall,

  visibleCallLines,

  type CallDialogue,

  type PhoneState,

} from '../src/modules/phone/view-model';

import type { PhoneAppIngestContext } from '../src/modules/types';



const CONTACTS = [

  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: 'a@example.test', roleCode: 1 },

  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: 'b@example.test', roleCode: 2 },

];



function makeCard(moduleState?: unknown): CardState {

  return {

    schemaVersion: 1,

    profile: {

      user: { id: 'user', name: '我', nickname: '', avatar: '', roleCode: 0 },

      contacts: CONTACTS as never,

      groups: [],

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



function connectedCall(): PhoneState {

  const target = contactTarget(buildPhoneViewModel(makeCard()).contacts[1]!);

  const dialed = startPhoneCall(createInitialPhoneState(1000), target, 1000);

  return advancePhoneCall(dialed, 3000);

}



describe('电话 · 对白逐行时间线（旧版 content 按行播放）', () => {

  it('splits content by line, drops blank lines, starts at 0.5s and spaces lines 1.5–2.5s', () => {

    const timeline = buildCallLineTimeline('喂？\n\n  ……你怎么想起给我打电话了？ \n周六书店的事吗？', { random: () => 0 });

    expect(timeline.map(item => item.text)).toEqual(['喂？', '……你怎么想起给我打电话了？', '周六书店的事吗？']);

    expect(timeline.map(item => item.index)).toEqual([0, 1, 2]);

    expect(timeline[0]!.at).toBe(CALL_LINE_INITIAL_DELAY_MS);

    // rng=0 → 每行取最小间隔

    expect(timeline[1]!.at).toBe(CALL_LINE_INITIAL_DELAY_MS + CALL_LINE_MIN_INTERVAL_MS);

    expect(timeline[2]!.at).toBe(CALL_LINE_INITIAL_DELAY_MS + CALL_LINE_MIN_INTERVAL_MS * 2);

  });



  it('uses the max interval with rng=1 and clamps injected intervals/异常 rng', () => {

    const slow = buildCallLineTimeline('A\nB', { random: () => 1 });

    expect(slow[1]!.at).toBe(CALL_LINE_INITIAL_DELAY_MS + CALL_LINE_MAX_INTERVAL_MS);



    const custom = buildCallLineTimeline('A\nB\nC', {

      initialDelayMs: 0,

      minIntervalMs: 1000,

      maxIntervalMs: 1000,

      random: () => 0.5,

    });

    expect(custom.map(item => item.at)).toEqual([0, 1000, 2000]);



    // 反向注入（min > max）时以 min 为准，不会出现负间隔

    const reversed = buildCallLineTimeline('A\nB', { minIntervalMs: 900, maxIntervalMs: 100, random: () => 0.5 });

    expect(reversed[1]!.at).toBe(CALL_LINE_INITIAL_DELAY_MS + 900);



    // 非法 rng 兜底为 0

    const nan = buildCallLineTimeline('A\nB', { random: () => Number.NaN });

    expect(nan[1]!.at).toBe(CALL_LINE_INITIAL_DELAY_MS + CALL_LINE_MIN_INTERVAL_MS);

  });



  it('empty / whitespace-only / non-string content yields no lines', () => {

    expect(buildCallLineTimeline('')).toEqual([]);

    expect(buildCallLineTimeline('   \n\n  ')).toEqual([]);

    expect(buildCallLineTimeline(undefined as unknown as string)).toEqual([]);

  });



  it('reveals lines over time and reports remaining time to the last line', () => {

    const timeline = buildCallLineTimeline('A\nB\nC', { random: () => 0 });

    const t1 = CALL_LINE_INITIAL_DELAY_MS;

    const t2 = t1 + CALL_LINE_MIN_INTERVAL_MS;

    const t3 = t2 + CALL_LINE_MIN_INTERVAL_MS;



    expect(revealedCallLineCount(timeline, 0)).toBe(0);

    expect(revealedCallLineCount(timeline, t1 - 1)).toBe(0);

    expect(revealedCallLineCount(timeline, t1)).toBe(1);

    expect(revealedCallLineCount(timeline, t2 - 1)).toBe(1);

    expect(revealedCallLineCount(timeline, t2)).toBe(2);

    expect(revealedCallLineCount(timeline, t3 + 5000)).toBe(3);

    expect(revealedCallLineCount(timeline, -100)).toBe(0);

    expect(revealedCallLineCount(timeline, Number.NaN)).toBe(0);

    expect(revealedCallLineCount([], 9999)).toBe(0);



    expect(visibleCallLines(timeline, t2)).toEqual(['A', 'B']);

    expect(visibleCallLines(timeline, 0)).toEqual([]);



    expect(callLineRemainingMs(timeline, 0)).toBe(t3);

    expect(callLineRemainingMs(timeline, t1)).toBe(t3 - t1);

    expect(callLineRemainingMs(timeline, t3)).toBe(0);

    expect(callLineRemainingMs(timeline, t3 + 9000)).toBe(0);

    expect(callLineRemainingMs([], 100)).toBe(0);

  });

});



describe('电话 · 通话中请讲话 / 等待对方回复', () => {

  it('records what I said, marks waiting, and accumulates lines with a cap', () => {

    let state = connectedCall();

    expect(state.activeCall!.waitingReply).toBe(false);

    expect(state.activeCall!.saidLines).toEqual([]);



    state = sayInCall(state, '  我：你到家了吗？  ', 4000);

    expect(state.activeCall!.saidLines).toEqual(['我：你到家了吗？']);

    expect(state.activeCall!.waitingReply).toBe(true);

    expect(state.updatedAt).toBe(4000);



    // 空 / 纯空白不落库，也不改等待态

    const before = state;

    expect(sayInCall(state, '   ', 4100)).toEqual(before);

    expect(sayInCall(state, '', 4200)).toEqual(before);



    state = sayInCall(state, '路上小心', 4300);

    expect(state.activeCall!.saidLines).toEqual(['我：你到家了吗？', '路上小心']);

    expect(state.activeCall!.phase).toBe('connected');

  });



  it('caps saidLines at CALL_SAID_LINE_LIMIT and keeps the newest', () => {

    let state = connectedCall();

    for (let index = 0; index < CALL_SAID_LINE_LIMIT + 5; index += 1) {

      state = sayInCall(state, `第${index}句`, 4000 + index);

    }

    expect(state.activeCall!.saidLines).toHaveLength(CALL_SAID_LINE_LIMIT);

    expect(state.activeCall!.saidLines!.at(-1)).toBe(`第${CALL_SAID_LINE_LIMIT + 4}句`);

    expect(state.activeCall!.saidLines![0]).toBe('第5句');

  });



  it('no active call → sayInCall / clearCallWaitingReply are no-ops', () => {

    const empty = createInitialPhoneState(0);

    expect(sayInCall(empty, '你好', 100)).toEqual(empty);

    expect(clearCallWaitingReply(empty, 100)).toEqual(empty);

  });



  it('clears the waiting flag when the reply arrives (or manually)', () => {

    let state = connectedCall();

    state = sayInCall(state, '在吗', 4000);

    expect(state.activeCall!.waitingReply).toBe(true);



    const cleared = clearCallWaitingReply(state, 5000);

    expect(cleared.activeCall!.waitingReply).toBe(false);

    expect(cleared.activeCall!.saidLines).toEqual(['在吗']);

    // 已经不在等待 → 幂等

    expect(clearCallWaitingReply(cleared, 5100)).toEqual(cleared);

  });



  it('hangup auto-summarises my lines when there is no manual note', () => {

    let state = connectedCall();

    state = sayInCall(state, '你到家了吗？', 4000);

    state = sayInCall(state, '路上小心', 4200);

    const ended = endPhoneCall(state, 6500);

    expect(ended.activeCall).toBeNull();

    expect(ended.history[0]).toMatchObject({

      contactName: '沐遇露',

      status: 'connected',

      duration: 3,

      note: '我说：你到家了吗？ / 路上小心',

    });



    // 手写备注优先

    let noted = connectedCall();

    noted = sayInCall(noted, '随便说说', 4000);

    noted = { ...noted, activeCall: { ...noted.activeCall!, note: '手写备注优先' } };

    expect(endPhoneCall(noted, 6500).history[0]!.note).toBe('手写备注优先');

  });



  it('saidLines survive normalize (refresh) and bad values are dropped', () => {

    const state = connectedCall();

    const saved = { ...state, activeCall: { ...state.activeCall!, saidLines: ['一句', '', 42 as never, '两句'], waitingReply: true } };

    const reloaded = normalizePhoneState(JSON.parse(JSON.stringify(saved)), 9000);

    expect(reloaded.activeCall!.saidLines).toEqual(['一句', '42', '两句']);

    expect(reloaded.activeCall!.waitingReply).toBe(true);



    const bad = normalizePhoneState({ activeCall: { contactName: '甲', phase: 'connected', startedAt: 100, saidLines: 'nope', waitingReply: 'yes' } });

    expect(bad.activeCall!.saidLines).toEqual([]);

    expect(bad.activeCall!.waitingReply).toBe(false);

  });

});



describe('电话 · AI 对白匹配 / 分组 / 回放', () => {

  it('groups dialogues by name newest-first and finds one for a contact incl. nickname/number', () => {

    const dialogues: CallDialogue[] = [

      { id: 'd1', name: '沐遇露', thought: '', content: '喂？', timestamp: 100 },

      { id: 'd2', name: '沐遇露', thought: '', content: '又打来啦', timestamp: 300 },

      { id: 'd3', name: '胡月月', thought: '', content: '嗯', timestamp: 200 },

      { id: 'd4', name: '   ', thought: '', content: '空名字', timestamp: 400 },

    ];

    const grouped = groupDialoguesByName(dialogues);

    expect(Object.keys(grouped)).toEqual(['沐遇露', '胡月月']);

    expect(grouped['沐遇露']!.map(item => item.id)).toEqual(['d2', 'd1']);



    const card = makeCard({

      contacts: [{ id: 'hyy', name: '胡月月', nickname: '月月', phone: '13800000002', source: 'ai' }],

      dialogues,

    });

    const model = buildPhoneViewModel(card);

    expect(findDialogueFor(model, '沐遇露')!.id).toBe('d2');

    // 昵称 → 命中同一个人

    expect(findDialogueFor(model, '林深见露')!.id).toBe('d2');

    // 号码 → 命中（轮询 contacts 里注册的昵称 / 号码）

    expect(findDialogueFor(model, '胡月月')!.id).toBe('d3');

    expect(findDialogueFor(model, '月月')!.id).toBe('d3');

    expect(findDialogueFor(model, '不存在的联系人')).toBeNull();

    expect(findDialogueFor(model, '', '')).toBeNull();

    expect(groupDialoguesByName([])).toEqual({});

  });



  it('ingest clears waitingReply when the AI reply for the calling contact arrives', () => {

    // 先造一张卡：正在与沐遇露通话且等待回复

    let state = connectedCall();

    state = sayInCall(state, '你到家了吗？', 4000);

    const card = makeCard(state);



    ingestPhoneCall(card, { name: '沐遇露', thought: '（他怎么突然打来了……）', content: '喂？\n还没到呢。' }, ctx({ blockHash: 'dlg-1' }));

    const after = normalizePhoneState(card.modules.phone);

    expect(after.activeCall!.waitingReply).toBe(false);

    expect(after.activeCall!.saidLines).toEqual(['你到家了吗？']);

    expect(after.dialogues).toHaveLength(1);

    // 对白不会变成一条本地通话记录

    expect(after.history).toEqual([]);



    const model = buildPhoneViewModel(card);

    const hit = findDialogueFor(model, '沐遇露');

    expect(hit!.content).toBe('喂？\n还没到呢。');

    const timeline = buildCallLineTimeline(hit!.content, { random: () => 0 });

    expect(timeline.map(item => item.text)).toEqual(['喂？', '还没到呢。']);

  });



  it('does NOT clear waitingReply for an unrelated contact or a record-only block', () => {

    let state = connectedCall();

    state = sayInCall(state, '在吗', 4000);

    const card = makeCard(state);



    // 别人来电的对白

    ingestPhoneCall(card, { name: '胡月月', thought: '', content: '你也给我打一个' }, ctx({ blockHash: 'other-1' }));

    expect(normalizePhoneState(card.modules.phone).activeCall!.waitingReply).toBe(true);



    // 只写通话记录（calls）不算「对方回应」

    ingestPhoneCall(

      card,

      { calls: [{ name: '沐遇露', duration: '00:30', status: '已接通', time: '2026-12-24 08:30' }] },

      ctx({ blockHash: 'rec-1' }),

    );

    expect(normalizePhoneState(card.modules.phone).activeCall!.waitingReply).toBe(true);

  });



  it('keeps waitingReply untouched when there is no active call at all', () => {

    const card = makeCard();

    ingestPhoneCall(card, { name: '沐遇露', content: '喂？' }, ctx({ blockHash: 'idle-1' }));

    const state = normalizePhoneState(card.modules.phone);

    expect(state.activeCall).toBeNull();

    expect(state.dialogues).toHaveLength(1);

  });

});



describe('电话 · 给主 AI 的提示词（复制给用户自己发）', () => {

  it('buildDialPrompt includes the callee, the caller and the call block format', () => {

    const prompt = buildDialPrompt('沐遇露', '小明');

    expect(prompt).toContain('小明');

    expect(prompt).toContain('沐遇露');

    expect(prompt).toContain('<phone_call>');

    expect(prompt).toContain('"thought"');

    expect(prompt).toContain('"content"');

    expect(prompt).toContain('不要写我的台词');

  });



  it('buildCallReplyPrompt includes what I said and falls back for blank inputs', () => {

    const prompt = buildCallReplyPrompt('沐遇露', '你到家了吗？', '小明');

    expect(prompt).toContain('小明');

    expect(prompt).toContain('沐遇露');

    expect(prompt).toContain('你到家了吗？');



    const fallback = buildCallReplyPrompt('', '', '');

    expect(fallback).toContain('对方');

    expect(fallback).toContain('我');

    expect(fallback).toContain('<phone_call');

  });

});



describe('电话 · 通话计时与对白同时存在时的状态一致性', () => {

  it('dialogue playback does not affect the connected timer', () => {

    const state = connectedCall();

    expect(callElapsedSeconds(state.activeCall, 3000)).toBe(0);

    expect(callElapsedSeconds(state.activeCall, 6500)).toBe(3);

    const withLines = sayInCall(state, '你好', 4000);

    expect(callElapsedSeconds(withLines.activeCall, 6500)).toBe(3);

  });



  it('a new contact created in the phone module is available for call targeting', () => {

    const added = addPhoneContact(createInitialPhoneState(100), { name: '新同学', phone: '13800000001' }, 200);

    const card = makeCard(added.state);

    const model = buildPhoneViewModel(card);

    const row = model.contacts.find(item => item.displayName === '新同学')!;

    expect(row.source).toBe('user');

    const target = contactTarget(row);

    const dialed = startPhoneCall(createInitialPhoneState(1000), target, 1000);

    expect(dialed.activeCall).toMatchObject({ contactName: '新同学', number: '13800000001', phase: 'dialing' });

  });

});