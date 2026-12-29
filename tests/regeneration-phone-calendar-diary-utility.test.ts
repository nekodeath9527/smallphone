/**
 * 0.2.1 重生成对账 · 端到端
 *
 * 用真实共享捕获器（ingestPhoneAppContentFromText）驱动 phone / calendar / diary / utility：
 * 同一聊天同一楼层重新生成、编辑成纯文本、删块、同层多块、本地保护、无来源旧数据、重复回扫幂等。
 * 模块 resetSource 另用直接单测覆盖聊天/楼层范围、appliedHashes 不动、不碰其它模块状态等边界。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ingestPhoneAppContentFromText,
  resetAppContentCaptureState,
} from '../src/app/app-content-capture';
import { phoneStore, stopStore } from '../src/app/store';
import { parsePhoneAppBlocks, stableContentHash } from '../src/core/app-content';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppSourceScope } from '../src/modules/types';
import {
  addCalendarEvent,
  createInitialCalendarState,
  normalizeCalendarState,
  type CalendarState,
} from '../src/modules/calendar/event-model';
import { resetCalendarSource } from '../src/modules/calendar/ingest';
import {
  addDiaryEntry,
  createInitialDiaryState,
  normalizeDiaryEntry,
  normalizeDiaryState,
  type DiaryState,
} from '../src/modules/diary/view-model';
import { resetDiarySource } from '../src/modules/diary/ingest';
import {
  addDraftToPhoneState,
  createInitialUtilityState,
  generateLocalCharacterDraft,
  normalizeCharacterDraft,
  normalizeUtilityState,
  type UtilityState,
} from '../src/modules/utility/view-model';
import { resetUtilitySource } from '../src/modules/utility/ingest';
import {
  addPhoneContact,
  advancePhoneCall,
  createInitialPhoneState,
  endPhoneCall,
  normalizePhoneState,
  setPhoneContactNote,
  startPhoneCall,
  togglePhoneFavorite,
  type PhoneCallTarget,
  type PhoneState,
} from '../src/modules/phone/view-model';
import { resetPhoneSource } from '../src/modules/phone/ingest';

const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();

function fakeState(): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

/** 一个 <phone_module> 块（JSON 载荷）。 */
function tag(type: string, payload: unknown): string {
  return `<phone_${snakeType(type)}>${JSON.stringify(payload)}</phone_${snakeType(type)}>`;
}

/** 一段普通助手正文 + 若干块；正文前缀只影响 messageHash，不影响块的 hash。 */
function message(narrative: string, ...blocks: string[]): string {
  return [`【${narrative}】`, ...blocks, '以上为本次回复。'].join('\n');
}

/** 文本里第 index 个有效块的内容指纹（与捕获器/模块使用的 blockHash 一致）。 */
function blockHashAt(text: string, index = 0): string {
  const blocks = parsePhoneAppBlocks(text).filter(block => block.data !== null);
  const target = blocks[index];
  if (!target) throw new Error(`no valid block at ${index}`);
  return target.hash;
}

function captureLedger(): { processed: string[]; floors: Record<string, { chatId: string; floor: number; messageHash: string; blocks: Array<{ type: string; hash: string }> }> } {
  return phoneStore.state!.modules['app-content'] as { processed: string[]; floors: Record<string, { chatId: string; floor: number; messageHash: string; blocks: Array<{ type: string; hash: string }> }> };
}

function phoneState(): PhoneState {
  return normalizePhoneState(phoneStore.state!.modules.phone);
}
function calendarState(): CalendarState {
  return normalizeCalendarState(phoneStore.state!.modules.calendar);
}
function diaryState(): DiaryState {
  return normalizeDiaryState(phoneStore.state!.modules.diary);
}
function utilityState(): UtilityState {
  return normalizeUtilityState(phoneStore.state!.modules.utility);
}

beforeEach(() => {
  phoneStore.state = fakeState();
  phoneStore.character = null;
  resetAppContentCaptureState();
});

afterEach(() => {
  phoneStore.state = null;
  stopStore();
});

// ---------------------------------------------------------------------------
// phone
// ---------------------------------------------------------------------------
function snakeType(value: string): string {
  return value.replace(/([A-Z])/g, '_$1').toLowerCase();
}

describe('0.2.1 regeneration · phone', () => {
  it('writes real sourceRef (ignoring payload source), regenerates the same floor, and is idempotent', () => {
    const chatId = 'phone-e2e';
    const floor = 4;
    const evilRef = { chatId: 'evil-chat', floor: 99, blockHash: 'evil-hash' };
    const payload1 = {
      contacts: [{ id: 'ai-friend-1', name: '旧AI朋友', phone: '13800000001', source: 'user', sourceRef: evilRef }],
      calls: [{ id: 'ai-call-1', name: '旧AI朋友', duration: 30, status: '已接通', startedAt: '2026-12-24 08:30', direction: 'outgoing', source: 'local', sourceRef: evilRef }],
      dialogues: [{ id: 'ai-dialogue-1', name: '旧AI朋友', thought: '旧想法', content: '旧对白', sourceRef: evilRef }],
    };
    const text1 = message('第一版', tag('call', payload1));
    const hash1 = blockHashAt(text1);

    const r1 = ingestPhoneAppContentFromText(text1, { chatId, floor });
    expect(r1).toMatchObject({ blocks: 1, applied: 1, skipped: 0, reset: 0 });
    let state = phoneState();
    expect(state.appliedHashes).toEqual([hash1]);
    expect(state.contacts).toHaveLength(1);
    expect(state.contacts[0]).toMatchObject({ id: 'ai-friend-1', name: '旧AI朋友', source: 'ai' });
    expect(state.contacts[0]!.sourceRef).toEqual({ chatId, floor, blockHash: hash1 });
    expect(state.history).toHaveLength(1);
    expect(state.history[0]).toMatchObject({ id: 'ai-call-1', contactName: '旧AI朋友', source: 'ai' });
    expect(state.history[0]!.sourceRef).toEqual({ chatId, floor, blockHash: hash1 });
    expect(state.dialogues).toHaveLength(1);
    expect(state.dialogues[0]).toMatchObject({ id: 'ai-dialogue-1', content: '旧对白' });
    expect(state.dialogues[0]!.sourceRef).toEqual({ chatId, floor, blockHash: hash1 });

    // 同一正文重复回扫：capture 层跳过，模块状态完全不变。
    const snapshot1 = JSON.stringify(state);
    const rAgain = ingestPhoneAppContentFromText(text1, { chatId, floor });
    expect(rAgain).toMatchObject({ blocks: 1, applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(phoneState())).toBe(snapshot1);

    // 同层重新生成：上一版 AI 联系人 / 记录 / 对白全部消失，换成新版并带上新来源。
    const payload2 = {
      contacts: [{ id: 'ai-friend-2', name: '新AI朋友', phone: '13800000002' }],
      calls: [{ id: 'ai-call-2', name: '新AI朋友', duration: 45, status: '已接通', startedAt: '2026-12-24 09:00', direction: 'outgoing' }],
      dialogues: [{ id: 'ai-dialogue-2', name: '新AI朋友', thought: '新想法', content: '新对白' }],
    };
    const text2 = message('第二版', tag('call', payload2));
    const hash2 = blockHashAt(text2);
    const r2 = ingestPhoneAppContentFromText(text2, { chatId, floor });
    expect(r2).toMatchObject({ blocks: 1, applied: 1, skipped: 0, reset: 1 });
    state = phoneState();
    expect(state.appliedHashes).toEqual([hash2]);
    expect(state.contacts.map(contact => contact.id)).toEqual(['ai-friend-2']);
    expect(state.history.map(record => record.id)).toEqual(['ai-call-2']);
    expect(state.dialogues.map(dialogue => dialogue.id)).toEqual(['ai-dialogue-2']);
    expect(state.contacts[0]!.sourceRef).toEqual({ chatId, floor, blockHash: hash2 });
    expect(state.history[0]!.sourceRef).toEqual({ chatId, floor, blockHash: hash2 });
    expect(state.dialogues[0]!.sourceRef).toEqual({ chatId, floor, blockHash: hash2 });

    // 新版重复回扫同样幂等。
    const snapshot2 = JSON.stringify(state);
    const rAgain2 = ingestPhoneAppContentFromText(text2, { chatId, floor });
    expect(rAgain2).toMatchObject({ blocks: 1, applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(phoneState())).toBe(snapshot2);
    expect(captureLedger().floors[`${chatId}\u00014`]?.blocks.map(block => block.hash)).toEqual([hash2]);
  });

  it('clears AI phone data on plain-text regeneration while keeping pinned contacts, local records, old source-less data and activeCall', () => {
    const chatId = 'phone-local-e2e';
    const floor = 5;
    const aiPayload = {
      contacts: [
        { id: 'ai-fav', name: '收藏朋友', phone: '13800000001' },
        { id: 'ai-note', name: '备注朋友', phone: '13800000002' },
        { id: 'ai-called', name: '通话朋友', phone: '13800000003' },
        { id: 'ai-drop', name: '被删朋友', phone: '13800000004' },
      ],
      calls: [{ id: 'ai-history-1', name: '被删朋友', duration: 20, status: '已接通', startedAt: '2026-12-24 10:00' }],
      dialogues: [{ id: 'ai-dialogue-1', name: '被删朋友', content: '旧对白' }],
    };
    const text1 = message('带电话块', tag('call', aiPayload));
    const hash1 = blockHashAt(text1);
    expect(ingestPhoneAppContentFromText(text1, { chatId, floor })).toMatchObject({ applied: 1, reset: 0 });
    expect(phoneState().contacts).toHaveLength(4);
    expect(phoneState().history).toHaveLength(1);
    expect(phoneState().dialogues).toHaveLength(1);

    // 本地互动：收藏 → pin；备注 → pin；新增本地联系人；用本地拨出通话引用 ai-called → pin。
    let state = phoneState();
    state = togglePhoneFavorite(state, 'ai-fav');
    state = setPhoneContactNote(state, 'ai-note', '本地备注：喜欢猫');
    const added = addPhoneContact(state, { name: '本地朋友', phone: '13900000000' });
    expect(added.error).toBeUndefined();
    state = added.state;
    const localContactId = added.contact!.id;
    const target: PhoneCallTarget = { contactId: 'ai-called', name: '通话朋友', number: '13800000003', avatar: '', initial: '通', tint: '#d1a95a' };
    const localCallStart = Date.now() + 60_000;
    state = startPhoneCall(state, target, localCallStart);
    state = advancePhoneCall(state, localCallStart + 3000);
    state = endPhoneCall(state, localCallStart + 8000);
    expect(state.history.some(record => record.source === 'local' && record.contactId === 'ai-called')).toBe(true);

    // 旧数据（无 sourceRef）与新开的一通进行中通话。
    const legacyContact = { id: 'legacy-ai-contact', name: '旧AI联系人', nickname: '', avatar: '', email: '', phone: '13700000009', source: 'ai', createdAt: 1 };
    const legacyAiRecord = { id: 'legacy-ai-call', contactId: '', contactName: '旧AI记录', number: '', direction: 'outgoing', status: 'connected', startedAt: 1000, endedAt: 1000, duration: 0, note: '', emotion: '', source: 'ai', createdAt: 1000 };
    const legacyNoSourceRecord = { id: 'legacy-no-source-call', contactId: '', contactName: '无来源记录', number: '', direction: 'outgoing', status: 'connected', startedAt: 900, endedAt: 900, duration: 0, note: '', emotion: '', createdAt: 900 };
    const legacyDialogue = { id: 'legacy-dialogue', name: '旧对白', thought: '', content: '无来源旧对白', timestamp: 500 };
    phoneStore.state!.modules.phone = {
      ...state,
      contacts: [...state.contacts, legacyContact],
      history: [...state.history, legacyAiRecord, legacyNoSourceRecord],
      dialogues: [...state.dialogues, legacyDialogue],
    };
    state = phoneState();
    state = startPhoneCall(state, { contactId: 'ai-fav', name: '收藏朋友', number: '13800000001', avatar: '', initial: '收', tint: '#5b8fe0' }, localCallStart + 120_000);
    phoneStore.state!.modules.phone = state;
    const activeBefore = JSON.stringify(phoneState().activeCall);
    expect(phoneState().activeCall).not.toBeNull();

    // 同层改成纯文本：上一版 call 块被撤销，AI 数据清空；本地保护/旧数据保留。
    const plain = '这一版只有普通正文，没有手机应用内容块。';
    const resetResult = ingestPhoneAppContentFromText(plain, { chatId, floor });
    expect(resetResult).toMatchObject({ blocks: 0, applied: 0, reset: 1 });
    state = phoneState();
    expect(state.appliedHashes).toEqual([]);
    expect(state.contacts.map(contact => contact.id)).toEqual(['ai-fav', 'ai-note', 'ai-called', localContactId, 'legacy-ai-contact']);
    expect(state.contacts.some(contact => contact.id === 'ai-drop')).toBe(false);
    for (const id of ['ai-fav', 'ai-note', 'ai-called']) {
      const contact = state.contacts.find(item => item.id === id)!;
      expect(contact.source).toBe('ai');
      expect('sourceRef' in contact).toBe(false);
    }
    expect(state.contacts.find(contact => contact.name === '本地朋友')).toMatchObject({ source: 'user' });
    const legacyKept = state.contacts.find(contact => contact.id === 'legacy-ai-contact')!;
    expect(legacyKept.source).toBe('ai');
    expect('sourceRef' in legacyKept).toBe(false);

    expect(state.favorites).toEqual(['ai-fav']);
    expect(state.notes).toEqual({ 'ai-note': '本地备注：喜欢猫' });
    const historyIds = state.history.map(record => record.id).sort();
    expect(historyIds).toEqual(['legacy-ai-call', ...state.history.filter(record => record.source === 'local').map(record => record.id)].sort());
    expect(state.history.some(record => record.id === 'ai-history-1')).toBe(false);
    expect(state.history.find(record => record.id === 'legacy-ai-call')).toMatchObject({ source: 'ai' });
    expect(state.history.find(record => record.id === 'legacy-ai-call')!.sourceRef).toBeUndefined();
    expect(state.history.find(record => record.id === 'legacy-no-source-call')).toMatchObject({ source: 'local' });
    expect(state.history.some(record => record.source === 'local' && record.contactId === 'ai-called')).toBe(true);
    expect(state.dialogues.map(dialogue => dialogue.id)).toEqual(['legacy-dialogue']);
    expect(state.dialogues[0]!.sourceRef).toBeUndefined();

    expect(JSON.stringify(state.activeCall)).toBe(activeBefore);
    expect(state.activeCall).toMatchObject({ contactId: 'ai-fav', contactName: '收藏朋友', phase: 'dialing' });

    // 捕获器已清理旧块哈希 / processed / 楼层账本。
    const ledger = captureLedger();
    expect(ledger.processed).toEqual([]);
    expect(Object.keys(ledger.floors)).toEqual([]);

    // 纯文本重复回扫：幂等，不再删任何东西。
    const snapshot = JSON.stringify(phoneState());
    const rescan = ingestPhoneAppContentFromText(plain, { chatId, floor });
    expect(rescan).toMatchObject({ blocks: 0, applied: 0, reset: 0 });
    expect(JSON.stringify(phoneState())).toBe(snapshot);
    expect(hash1).toBeTruthy();
  });

  it('resetPhoneSource only clears the target chat+floor and keeps pinned/local/legacy/out-of-scope data (appliedHashes untouched)', () => {
    const card = fakeState();
    const ref = (chatId: string, floor: number, blockHash: string) => ({ chatId, floor, blockHash });
    card.modules.phone = {
      contacts: [
        { id: 'a1', name: '甲', phone: '101', source: 'ai', sourceRef: ref('c1', 1, 'b1') },
        { id: 'a2', name: '乙', phone: '102', source: 'ai', sourceRef: ref('c1', 1, 'b1') },
        { id: 'a3', name: '丙', phone: '103', source: 'ai', sourceRef: ref('c1', 1, 'b1') },
        { id: 'a4', name: '丁', phone: '104', source: 'ai', sourceRef: ref('c1', 2, 'b2') },
        { id: 'a5', name: '戊', phone: '105', source: 'ai', sourceRef: ref('c2', 1, 'b3') },
        { id: 'a6', name: '己', phone: '106', source: 'ai', sourceRef: ref('c1', 1, 'b1') },
        { id: 'a7', name: '旧AI', phone: '107', source: 'ai' },
        { id: 'u1', name: '本地', phone: '108', source: 'user' },
      ],
      favorites: ['a1'],
      notes: { a2: ' 本地备注 ' },
      history: [
        { id: 'h-ai-match', contactName: '甲', source: 'ai', sourceRef: ref('c1', 1, 'b1') },
        { id: 'h-ai-other-floor', contactName: '丁', source: 'ai', sourceRef: ref('c1', 2, 'b2') },
        { id: 'h-ai-other-chat', contactName: '戊', source: 'ai', sourceRef: ref('c2', 1, 'b3') },
        { id: 'h-ai-legacy', contactName: '旧AI', source: 'ai' },
        { id: 'h-local-name', contactName: '丙', source: 'local' },
        { id: 'h-local', contactName: '本地', source: 'local' },
        { id: 'h-no-source', contactName: '无来源' },
      ],
      dialogues: [
        { id: 'd1', name: '甲', content: '匹配对白', sourceRef: ref('c1', 1, 'b1') },
        { id: 'd2', name: '丁', content: '其它楼层', sourceRef: ref('c1', 2, 'b2') },
        { id: 'd3', name: '旧对白', content: '无来源旧对白' },
      ],
      activeCall: { id: 'call-live', contactName: '甲', phase: 'connected', startedAt: 100 },
      appliedHashes: ['b1', 'b2'],
    };
    card.modules.forum = { posts: [{ id: 'keep-me' }] };

    const scope: PhoneAppSourceScope = { chatId: 'c1', floor: 1, blockHashes: ['b1'] };
    resetPhoneSource(card, scope);
    const state = normalizePhoneState(card.modules.phone);

    // a6 未被本地互动 → 删除；a1/a2/a3 分别是收藏 / 备注 / 本地通话按姓名引用 → pin（只去掉 sourceRef）。
    expect(state.contacts.map(contact => contact.id)).toEqual(['a1', 'a2', 'a3', 'a4', 'a5', 'a7', 'u1']);
    for (const id of ['a1', 'a2', 'a3']) {
      const contact = state.contacts.find(item => item.id === id)!;
      expect(contact.source).toBe('ai');
      expect('sourceRef' in contact).toBe(false);
    }
    expect(state.contacts.find(contact => contact.id === 'a4')!.sourceRef).toEqual(ref('c1', 2, 'b2'));
    expect(state.contacts.find(contact => contact.id === 'a5')!.sourceRef).toEqual(ref('c2', 1, 'b3'));
    expect('sourceRef' in state.contacts.find(contact => contact.id === 'a7')!).toBe(false);
    expect(state.contacts.find(contact => contact.id === 'u1')!.sourceRef).toBeUndefined();
    expect(state.favorites).toEqual(['a1']);
    expect(state.notes).toEqual({ a2: '本地备注' });

    expect(state.history.map(record => record.id).sort()).toEqual([
      'h-ai-legacy', 'h-ai-other-chat', 'h-ai-other-floor', 'h-local', 'h-local-name', 'h-no-source',
    ].sort());
    expect(state.history.find(record => record.id === 'h-ai-legacy')!.source).toBe('ai');
    expect(state.history.find(record => record.id === 'h-ai-legacy')!.sourceRef).toBeUndefined();
    expect(state.history.find(record => record.id === 'h-no-source')!.source).toBe('local');

    expect(state.dialogues.map(dialogue => dialogue.id).sort()).toEqual(['d2', 'd3'].sort());
    expect(state.dialogues.find(dialogue => dialogue.id === 'd2')!.sourceRef).toEqual(ref('c1', 2, 'b2'));
    expect(state.activeCall).toMatchObject({ id: 'call-live', contactName: '甲', phase: 'connected' });
    // resetSource 不负责 appliedHashes（由共享捕获器统一移除）；也不碰其它模块。
    expect(state.appliedHashes).toEqual(['b1', 'b2']);
    expect(card.modules.forum).toEqual({ posts: [{ id: 'keep-me' }] });

    // 再次 reset 幂等。
    const snapshot = JSON.stringify(state);
    resetPhoneSource(card, scope);
    expect(JSON.stringify(normalizePhoneState(card.modules.phone))).toBe(snapshot);

    // 没有 phone 模块数据时不凭空创建。
    const empty = fakeState();
    resetPhoneSource(empty, scope);
    expect(empty.modules.phone).toBeUndefined();
  });

  it('normalizes sourceRef without inferring it from old source fields', () => {
    const state = normalizePhoneState({
      contacts: [
        { id: 'c-ok', name: '有效', source: 'ai', sourceRef: { chatId: 'c', floor: 2, blockHash: 'b' } },
        { id: 'c-bad', name: '坏来源', source: 'ai', sourceRef: { chatId: 'c', floor: 2 } },
        { id: 'c-old', name: '旧数据', source: 'ai' },
      ],
      history: [
        { id: 'h-ok', contactName: '有效', source: 'ai', sourceRef: { chatId: 'c', floor: 2, blockHash: 'b' } },
        { id: 'h-null-floor', contactName: '无楼层', source: 'ai', sourceRef: { chatId: 'c', floor: null, blockHash: 'b' } },
        { id: 'h-old', contactName: '旧记录', source: 'ai' },
      ],
      dialogues: [
        { id: 'd-ok', name: '有效', content: '对白', sourceRef: { chatId: 'c', floor: 2, blockHash: 'b' } },
        { id: 'd-bad', name: '坏来源', content: '对白', sourceRef: { chatId: 'c', blockHash: 'b' } },
        { id: 'd-old', name: '旧对白', content: '对白' },
      ],
    });
    expect(state.contacts.find(contact => contact.id === 'c-ok')!.sourceRef).toEqual({ chatId: 'c', floor: 2, blockHash: 'b' });
    expect('sourceRef' in state.contacts.find(contact => contact.id === 'c-bad')!).toBe(false);
    expect('sourceRef' in state.contacts.find(contact => contact.id === 'c-old')!).toBe(false);
    expect(state.history.find(record => record.id === 'h-ok')!.sourceRef).toEqual({ chatId: 'c', floor: 2, blockHash: 'b' });
    expect(state.history.find(record => record.id === 'h-null-floor')!.sourceRef).toEqual({ chatId: 'c', floor: null, blockHash: 'b' });
    expect('sourceRef' in state.history.find(record => record.id === 'h-old')!).toBe(false);
    expect(state.dialogues.find(dialogue => dialogue.id === 'd-ok')!.sourceRef).toEqual({ chatId: 'c', floor: 2, blockHash: 'b' });
    expect('sourceRef' in state.dialogues.find(dialogue => dialogue.id === 'd-bad')!).toBe(false);
    expect('sourceRef' in state.dialogues.find(dialogue => dialogue.id === 'd-old')!).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// calendar
// ---------------------------------------------------------------------------
describe('0.2.1 regeneration · calendar', () => {
  it('resetCalendarSource deletes only matching origin=ai events, keeps manual/other-scope/legacy and leaves appliedHashes untouched', () => {
    const card = fakeState();
    const source = (chatId: string, floor: number) => ({ chatId, floor, messageHash: 'm', blockHash: `b-${chatId}-${floor}` });
    card.modules.calendar = {
      events: [
        { id: 'ai-match', type: 'user', date: '2026-12-24', title: '匹配', origin: 'ai', source: source('c1', 7) },
        { id: 'ai-other-floor', type: 'user', date: '2026-12-24', title: '其它楼层', origin: 'ai', source: source('c1', 8) },
        { id: 'ai-other-chat', type: 'user', date: '2026-12-24', title: '其它聊天', origin: 'ai', source: source('c2', 7) },
        { id: 'manual-same-source', type: 'user', date: '2026-12-24', title: '手动同源', origin: 'manual', source: source('c1', 7) },
        { id: 'ai-legacy', type: 'user', date: '2026-12-24', title: '旧AI', origin: 'ai' },
      ],
      appliedHashes: ['b-c1-7', 'b-c1-8'],
      createdAt: T0 - 10,
      updatedAt: T0 - 5,
    };
    card.modules.forum = { posts: ['keep'] };

    resetCalendarSource(card, { chatId: 'c1', floor: 7, blockHashes: ['b-c1-7'] });
    const state = normalizeCalendarState(card.modules.calendar);
    expect(state.events.map(event => event.id).sort()).toEqual(['ai-legacy', 'ai-other-chat', 'ai-other-floor', 'manual-same-source']);
    expect(state.events.find(event => event.id === 'manual-same-source')!.origin).toBe('manual');
    // resetSource 不改 appliedHashes（捕获器统一清理），也不碰其它模块。
    expect(state.appliedHashes).toEqual(['b-c1-7', 'b-c1-8']);
    expect(card.modules.forum).toEqual({ posts: ['keep'] });

    const snapshot = JSON.stringify(state.events);
    resetCalendarSource(card, { chatId: 'c1', floor: 7, blockHashes: ['b-c1-7'] });
    expect(JSON.stringify(normalizeCalendarState(card.modules.calendar).events)).toBe(snapshot);

    const empty = fakeState();
    resetCalendarSource(empty, { chatId: 'c1', floor: 7, blockHashes: [] });
    expect(empty.modules.calendar).toBeUndefined();
  });

  it('regenerates same-floor AI events, keeps manual + other-floor + legacy AI events, supports same-floor multi-block and clears on plain text', () => {
    const chatId = 'calendar-e2e';
    const floor = 3;
    // 先放一条本地手写日程：任何 reset 都不能动它。
    const manual = addCalendarEvent(createInitialCalendarState(T0 - 2000), {
      type: 'user', date: '2026-12-24', title: '我手写的日程', startTime: '09:00',
    }, T0 - 1000);
    expect(manual.error).toBeNull();
    phoneStore.state!.modules.calendar = manual.state;
    const manualId = manual.event!.id;

    const text1 = message('日历第一版', tag('calendar', {
      events: [
        { type: 'user', date: '2026-12-24', startTime: '14:00', title: 'AI旧日程' },
        { type: 'character', date: '2026-12-25', time: '20:00', title: 'AI旧角色日程', character: '沐遇露' },
      ],
    }));
    const hash1 = blockHashAt(text1);
    const r1 = ingestPhoneAppContentFromText(text1, { chatId, floor });
    expect(r1).toMatchObject({ blocks: 1, applied: 1, reset: 0 });
    let state = calendarState();
    expect(state.appliedHashes).toEqual([hash1]);
    expect(state.events).toHaveLength(3);
    expect(state.events.find(event => event.id === manualId)).toMatchObject({ origin: 'manual', title: '我手写的日程' });
    expect(state.events.find(event => event.id === manualId)!.source).toBeUndefined();
    for (const title of ['AI旧日程', 'AI旧角色日程']) {
      const event = state.events.find(item => item.title === title)!;
      expect(event.origin).toBe('ai');
      expect(event.source).toEqual({ chatId, floor, messageHash: stableContentHash(text1), blockHash: hash1 });
    }

    // 重复回扫幂等。
    const snapshot1 = JSON.stringify(state);
    expect(ingestPhoneAppContentFromText(text1, { chatId, floor })).toMatchObject({ blocks: 1, applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(calendarState())).toBe(snapshot1);

    // 另一楼层（floor 2）：后续 floor 3 重生成不能动它。
    const textFloor2 = message('另一楼层日历', tag('calendar', {
      events: [{ type: 'world', date: '2026-12-26', title: '另一楼层日程' }],
    }));
    const hashFloor2 = blockHashAt(textFloor2);
    expect(ingestPhoneAppContentFromText(textFloor2, { chatId, floor: 2 })).toMatchObject({ blocks: 1, applied: 1, reset: 0 });
    expect(calendarState().events).toHaveLength(4);

    // 同层重新生成：旧 AI 日程消失，本地日程与其它楼层日程保留。
    const text2 = message('日历第二版', tag('calendar', {
      events: [{ type: 'major', date: '2026-12-27', startTime: '18:00', title: 'AI新日程' }],
    }));
    const hash2 = blockHashAt(text2);
    const r2 = ingestPhoneAppContentFromText(text2, { chatId, floor });
    expect(r2).toMatchObject({ blocks: 1, applied: 1, reset: 1 });
    state = calendarState();
    expect(state.events.map(event => event.title).sort()).toEqual(['AI新日程', '另一楼层日程', '我手写的日程'].sort());
    expect(state.events.some(event => event.title === 'AI旧日程' || event.title === 'AI旧角色日程')).toBe(false);
    expect(state.events.find(event => event.id === manualId)).toMatchObject({ origin: 'manual' });
    expect(state.events.find(event => event.title === 'AI新日程')!.source).toEqual({ chatId, floor, messageHash: stableContentHash(text2), blockHash: hash2 });
    expect(state.events.find(event => event.title === '另一楼层日程')!.source).toMatchObject({ chatId, floor: 2, blockHash: hashFloor2 });
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hash2]));

    // 同层重新生成成两个 calendar 块：两个块各自保留（不能后一块删前一块）。
    const textMulti = message('日历多块', tag('calendar', {
      events: [{ type: 'user', date: '2026-12-28', title: '块一日程' }],
    }), tag('calendar', {
      events: [{ type: 'user', date: '2026-12-29', title: '块二日程' }],
    }));
    const hashMultiA = blockHashAt(textMulti, 0);
    const hashMultiB = blockHashAt(textMulti, 1);
    expect(hashMultiA).not.toBe(hashMultiB);
    const rMulti = ingestPhoneAppContentFromText(textMulti, { chatId, floor });
    expect(rMulti).toMatchObject({ blocks: 2, applied: 2, reset: 1 });
    state = calendarState();
    expect(state.events.map(event => event.title).sort()).toEqual(['块一日程', '块二日程', '另一楼层日程', '我手写的日程'].sort());
    for (const [title, hash] of [['块一日程', hashMultiA], ['块二日程', hashMultiB]] as const) {
      expect(state.events.find(event => event.title === title)!.source).toEqual({
        chatId, floor, messageHash: stableContentHash(textMulti), blockHash: hash,
      });
    }
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hashMultiA, hashMultiB]));

    // 首次扫描（未经 reset）的同层多块同样各自保留。
    const initialChat = 'calendar-initial-multi';
    const textInitialMulti = message('首次多块地形', tag('calendar', {
      events: [{ type: 'world', date: '2027-01-01', title: '首次块甲' }],
    }), tag('calendar', {
      events: [{ type: 'world', date: '2027-01-02', title: '首次块乙' }],
    }));
    const hashInitialA = blockHashAt(textInitialMulti, 0);
    const hashInitialB = blockHashAt(textInitialMulti, 1);
    const rInitial = ingestPhoneAppContentFromText(textInitialMulti, { chatId: initialChat, floor: 9 });
    expect(rInitial).toMatchObject({ blocks: 2, applied: 2, reset: 0 });
    const initialTitles = calendarState().events.filter(event => event.source?.chatId === initialChat).map(event => event.title).sort();
    expect(initialTitles).toEqual(['首次块甲', '首次块乙'].sort());

    // 无来源旧 AI 日程：注入 state，reset 不能删它（仅认 source）。
    const legacy = normalizeCalendarState({
      events: [{ id: 'legacy-ai-event', type: 'user', date: '2026-12-30', title: '无来源旧AI日程', origin: 'ai' }],
    }).events[0]!;
    phoneStore.state!.modules.calendar = {
      ...normalizeCalendarState(phoneStore.state!.modules.calendar),
      events: [...calendarState().events, legacy],
    };

    // 同层改成纯文本：floor 3 的 AI 日程全部清空；手动、其它楼层/聊天、无来源旧数据保留。
    const plain = '这一版完全没有手机应用块。';
    const rPlain = ingestPhoneAppContentFromText(plain, { chatId, floor });
    expect(rPlain).toMatchObject({ blocks: 0, applied: 0, reset: 2 });
    state = calendarState();
    expect(state.events.map(event => event.title).sort()).toEqual(['无来源旧AI日程', '另一楼层日程', '我手写的日程', '首次块甲', '首次块乙'].sort());
    expect(state.events.some(event => event.title === '块一日程' || event.title === '块二日程')).toBe(false);
    expect(state.events.find(event => event.id === manualId)).toMatchObject({ origin: 'manual' });
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hashInitialA, hashInitialB]));

    // 纯文本重复回扫幂等。
    const snapshotPlain = JSON.stringify(state);
    expect(ingestPhoneAppContentFromText(plain, { chatId, floor })).toMatchObject({ blocks: 0, applied: 0, reset: 0 });
    expect(JSON.stringify(calendarState())).toBe(snapshotPlain);
  });
});

// ---------------------------------------------------------------------------
// diary
// ---------------------------------------------------------------------------
describe('0.2.1 regeneration · diary', () => {
  it('resetDiarySource deletes only matching origin=ai entries, keeps local/other-scope/legacy and leaves appliedHashes untouched', () => {
    const card = fakeState();
    const source = (chatId: string, floor: number) => ({ chatId, floor, messageHash: 'm', blockHash: `b-${chatId}-${floor}` });
    card.modules.diary = {
      entries: [
        { id: 'd-match', character: '甲', date: '2026-12-24', content: '<p>匹配</p>', origin: 'ai', source: source('c1', 7), createdAt: T0 },
        { id: 'd-other-floor', character: '乙', date: '2026-12-24', content: '<p>其它楼层</p>', origin: 'ai', source: source('c1', 8), createdAt: T0 },
        { id: 'd-other-chat', character: '丙', date: '2026-12-24', content: '<p>其它聊天</p>', origin: 'ai', source: source('c2', 7), createdAt: T0 },
        { id: 'd-local-same-source', character: '丁', date: '2026-12-24', content: '<p>本地同源</p>', origin: 'local', source: source('c1', 7), createdAt: T0 },
        { id: 'd-legacy-ai', character: '戊', date: '2026-12-24', content: '<p>旧AI</p>', origin: 'ai', createdAt: T0 },
      ],
      appliedHashes: ['b-c1-7', 'b-c1-8'],
      createdAt: T0 - 10,
      updatedAt: T0 - 5,
    };
    card.modules.forum = { posts: ['keep'] };

    resetDiarySource(card, { chatId: 'c1', floor: 7, blockHashes: ['b-c1-7'] });
    const state = normalizeDiaryState(card.modules.diary);
    expect(state.entries.map(entry => entry.id).sort()).toEqual(['d-other-floor', 'd-other-chat', 'd-local-same-source', 'd-legacy-ai'].sort());
    expect(state.entries.find(entry => entry.id === 'd-local-same-source')!.origin).toBe('local');
    expect(state.appliedHashes).toEqual(['b-c1-7', 'b-c1-8']);
    expect(card.modules.forum).toEqual({ posts: ['keep'] });

    const snapshot = JSON.stringify(state.entries);
    resetDiarySource(card, { chatId: 'c1', floor: 7, blockHashes: ['b-c1-7'] });
    expect(JSON.stringify(normalizeDiaryState(card.modules.diary).entries)).toBe(snapshot);

    const empty = fakeState();
    resetDiarySource(empty, { chatId: 'c1', floor: 7, blockHashes: [] });
    expect(empty.modules.diary).toBeUndefined();
  });

  it('regenerates same-floor AI diaries, keeps local + other-floor + legacy entries, supports same-floor multi-block and clears on plain text', () => {
    const chatId = 'diary-e2e';
    const floor = 3;
    const manual = addDiaryEntry(createInitialDiaryState(T0 - 2000), {
      character: '沐遇露', date: '2026-12-24', content: '<p>我手写的日记</p>', title: '手写',
    }, T0 - 1000);
    expect(manual.error).toBeNull();
    phoneStore.state!.modules.diary = manual.state;
    const manualId = manual.entry!.id;

    const text1 = message('日记第一版', tag('diary', {
      entries: [
        { character: '沐遇露', date: '2026-12-24', content: '<p>旧AI日记一</p>' },
        { character: '林深见露', date: '2026-12-25', content: '<p>旧AI日记二</p>' },
      ],
    }));
    const hash1 = blockHashAt(text1);
    expect(ingestPhoneAppContentFromText(text1, { chatId, floor })).toMatchObject({ blocks: 1, applied: 1, reset: 0 });
    let state = diaryState();
    expect(state.appliedHashes).toEqual([hash1]);
    expect(state.entries).toHaveLength(3);
    expect(state.entries.find(entry => entry.id === manualId)).toMatchObject({ origin: 'local', title: '手写', content: '<p>我手写的日记</p>' });
    for (const content of ['<p>旧AI日记一</p>', '<p>旧AI日记二</p>']) {
      const entry = state.entries.find(item => item.content === content)!;
      expect(entry.origin).toBe('ai');
      expect(entry.source).toEqual({ chatId, floor, messageHash: stableContentHash(text1), blockHash: hash1 });
    }

    // 重复回扫幂等。
    const snapshot1 = JSON.stringify(state);
    expect(ingestPhoneAppContentFromText(text1, { chatId, floor })).toMatchObject({ blocks: 1, applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(diaryState())).toBe(snapshot1);

    // 另一楼层（floor 2）：后续 floor 3 重生成不能动它。
    const textFloor2 = message('另一楼层日记', tag('diary', {
      entries: [{ character: '小满', date: '2026-12-27', content: '<p>其它楼层日记</p>' }],
    }));
    const hashFloor2 = blockHashAt(textFloor2);
    expect(ingestPhoneAppContentFromText(textFloor2, { chatId, floor: 2 })).toMatchObject({ blocks: 1, applied: 1, reset: 0 });
    expect(diaryState().entries).toHaveLength(4);

    // 同层重新生成。
    const text2 = message('日记第二版', tag('diary', {
      entries: [{ character: '沐遇露', date: '2026-12-26', content: '<p>新AI日记</p>' }],
    }));
    const hash2 = blockHashAt(text2);
    expect(ingestPhoneAppContentFromText(text2, { chatId, floor })).toMatchObject({ blocks: 1, applied: 1, reset: 1 });
    state = diaryState();
    expect(state.entries.map(entry => entry.content).sort()).toEqual(['<p>新AI日记</p>', '<p>我手写的日记</p>', '<p>其它楼层日记</p>'].sort());
    expect(state.entries.some(entry => entry.content.includes('旧AI日记'))).toBe(false);
    expect(state.entries.find(entry => entry.id === manualId)).toMatchObject({ origin: 'local' });
    expect(state.entries.find(entry => entry.content === '<p>新AI日记</p>')!.source).toEqual({ chatId, floor, messageHash: stableContentHash(text2), blockHash: hash2 });
    expect(state.entries.find(entry => entry.content === '<p>其它楼层日记</p>')!.source).toMatchObject({ chatId, floor: 2, blockHash: hashFloor2 });
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hash2]));

    // 同层两个 diary 块各自保留。
    const textMulti = message('日记多块', tag('diary', {
      entries: [{ character: '奈奈', date: '2026-12-28', content: '<p>块一日记</p>' }],
    }), tag('diary', {
      entries: [{ character: '胡月月', date: '2026-12-29', content: '<p>块二日记</p>' }],
    }));
    const hashMultiA = blockHashAt(textMulti, 0);
    const hashMultiB = blockHashAt(textMulti, 1);
    expect(hashMultiA).not.toBe(hashMultiB);
    expect(ingestPhoneAppContentFromText(textMulti, { chatId, floor })).toMatchObject({ blocks: 2, applied: 2, reset: 1 });
    state = diaryState();
    expect(state.entries.map(entry => entry.content).sort()).toEqual(['<p>块一日记</p>', '<p>块二日记</p>', '<p>我手写的日记</p>', '<p>其它楼层日记</p>'].sort());
    for (const [content, hash] of [['<p>块一日记</p>', hashMultiA], ['<p>块二日记</p>', hashMultiB]] as const) {
      expect(state.entries.find(entry => entry.content === content)!.source).toEqual({
        chatId, floor, messageHash: stableContentHash(textMulti), blockHash: hash,
      });
    }
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hashMultiA, hashMultiB]));

    // 首次扫描（未经 reset）的同层多块同样各自保留。
    const initialChat = 'diary-initial-multi';
    const textInitialMulti = message('首次多块日记', tag('diary', {
      entries: [{ character: '甲', date: '2027-01-01', content: '<p>首次块甲</p>' }],
    }), tag('diary', {
      entries: [{ character: '乙', date: '2027-01-02', content: '<p>首次块乙</p>' }],
    }));
    const hashInitialA = blockHashAt(textInitialMulti, 0);
    const hashInitialB = blockHashAt(textInitialMulti, 1);
    expect(ingestPhoneAppContentFromText(textInitialMulti, { chatId: initialChat, floor: 9 })).toMatchObject({ blocks: 2, applied: 2, reset: 0 });
    expect(diaryState().entries.filter(entry => entry.source?.chatId === initialChat).map(entry => entry.content).sort()).toEqual(['<p>首次块乙</p>', '<p>首次块甲</p>'].sort());

    // 无来源旧 AI 日记：reset 不能删它。
    const legacy = normalizeDiaryEntry({
      id: 'legacy-ai-diary', character: '旧角色', date: '2026-12-20', content: '<p>无来源旧AI日记</p>', origin: 'ai', createdAt: T0,
    }, { now: T0 })!;
    phoneStore.state!.modules.diary = {
      ...normalizeDiaryState(phoneStore.state!.modules.diary),
      entries: [...diaryState().entries, legacy],
    };

    // 同层改成纯文本：floor 3 的 AI 日记全部清空；其它保留。
    const plain = '这一版只有普通正文。';
    expect(ingestPhoneAppContentFromText(plain, { chatId, floor })).toMatchObject({ blocks: 0, applied: 0, reset: 2 });
    state = diaryState();
    expect(state.entries.map(entry => entry.content).sort()).toEqual(['<p>无来源旧AI日记</p>', '<p>我手写的日记</p>', '<p>其它楼层日记</p>', '<p>首次块甲</p>', '<p>首次块乙</p>'].sort());
    expect(state.entries.some(entry => entry.content === '<p>块一日记</p>' || entry.content === '<p>块二日记</p>')).toBe(false);
    expect(state.entries.find(entry => entry.id === manualId)).toMatchObject({ origin: 'local' });
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hashInitialA, hashInitialB]));

    const snapshotPlain = JSON.stringify(state);
    expect(ingestPhoneAppContentFromText(plain, { chatId, floor })).toMatchObject({ blocks: 0, applied: 0, reset: 0 });
    expect(JSON.stringify(diaryState())).toBe(snapshotPlain);
  });
});

// ---------------------------------------------------------------------------
// utility
// ---------------------------------------------------------------------------
describe('0.2.1 regeneration · utility', () => {
  it('resetUtilitySource deletes only matching origin=ai drafts, keeps local/other-scope/legacy drafts, contacts and appliedHashes', () => {
    const card = fakeState();
    (card.profile as unknown as { contacts: unknown[] }).contacts = [
      { id: 'contact-1', name: '已加入联系人', nickname: '已加入', avatar: '', roleCode: 1 },
    ];
    const source = (chatId: string, floor: number) => ({ chatId, floor, messageHash: 'm', blockHash: `b-${chatId}-${floor}` });
    card.modules.utility = {
      drafts: [
        { id: 'u-match-added', name: '甲', nickname: '甲甲', origin: 'ai', source: source('c1', 7), createdAt: T0 + 5, addedContactId: 'contact-1', addedAt: T0 + 10 },
        { id: 'u-other-floor', name: '乙', nickname: '乙乙', origin: 'ai', source: source('c1', 8), createdAt: T0 + 4 },
        { id: 'u-other-chat', name: '丙', nickname: '丙丙', origin: 'ai', source: source('c2', 7), createdAt: T0 + 3 },
        { id: 'u-local-same-source', name: '丁', nickname: '丁丁', origin: 'local', source: source('c1', 7), createdAt: T0 + 2 },
        { id: 'u-legacy-ai', name: '戊', nickname: '戊戊', origin: 'ai', createdAt: T0 + 1 },
      ],
      selectedDraftId: 'u-match-added',
      appliedHashes: ['b-c1-7', 'b-c1-8'],
      createdAt: T0 - 10,
      updatedAt: T0 - 5,
    };
    card.modules.forum = { posts: ['keep'] };
    const contactsBefore = card.profile.contacts;

    resetUtilitySource(card, { chatId: 'c1', floor: 7, blockHashes: ['b-c1-7'] });
    const state = normalizeUtilityState(card.modules.utility);
    expect(state.drafts.map(draft => draft.id).sort()).toEqual(['u-local-same-source', 'u-other-floor', 'u-other-chat', 'u-legacy-ai'].sort());
    expect(state.drafts.find(draft => draft.id === 'u-local-same-source')!.origin).toBe('local');
    expect(state.drafts.find(draft => draft.id === 'u-other-floor')!.source).toEqual(source('c1', 8));
    expect(state.drafts.find(draft => draft.id === 'u-legacy-ai')!.source).toBeUndefined();
    // 选中项跟着剩余草稿走，不留在已删除的草稿上。
    expect(state.selectedDraftId).toBe(state.drafts[0]!.id);
    expect(state.selectedDraftId).not.toBe('u-match-added');
    // 不改 appliedHashes、不删已加入通讯录的联系人、不碰其它模块。
    expect(state.appliedHashes).toEqual(['b-c1-7', 'b-c1-8']);
    expect(card.profile.contacts).toBe(contactsBefore);
    expect(card.profile.contacts).toEqual([{ id: 'contact-1', name: '已加入联系人', nickname: '已加入', avatar: '', roleCode: 1 }]);
    expect(card.modules.forum).toEqual({ posts: ['keep'] });

    const snapshot = JSON.stringify(state);
    resetUtilitySource(card, { chatId: 'c1', floor: 7, blockHashes: ['b-c1-7'] });
    expect(JSON.stringify(normalizeUtilityState(card.modules.utility))).toBe(snapshot);

    const empty = fakeState();
    resetUtilitySource(empty, { chatId: 'c1', floor: 7, blockHashes: [] });
    expect(empty.modules.utility).toBeUndefined();
  });

  it('regenerates same-floor AI drafts, keeps local + other-floor + legacy drafts, keeps contacts added from drafts, supports multi-block and clears on plain text', () => {
    const chatId = 'utility-e2e';
    const floor = 3;
    const local = generateLocalCharacterDraft(createInitialUtilityState(T0 - 2000), { name: '我的手写角色', nickname: '手写' }, T0 - 1000);
    phoneStore.state!.modules.utility = local.state;
    const localId = local.draft!.id;

    const text1 = message('人物第一版', tag('plot_characters', {
      plot_characters: [
        { name: '沈知微', nickname: '微光', identity: '旧身份一' },
        { name: '顾青', nickname: '阿青', identity: '旧身份二' },
      ],
    }));
    const hash1 = blockHashAt(text1);
    expect(ingestPhoneAppContentFromText(text1, { chatId, floor })).toMatchObject({ blocks: 1, applied: 1, reset: 0 });
    let state = utilityState();
    expect(state.appliedHashes).toEqual([hash1]);
    expect(state.drafts).toHaveLength(3);
    expect(state.drafts.find(draft => draft.id === localId)).toMatchObject({ origin: 'local', name: '我的手写角色' });
    expect(state.drafts.find(draft => draft.id === localId)!.source).toBeUndefined();
    for (const name of ['沈知微', '顾青']) {
      const draft = state.drafts.find(item => item.name === name)!;
      expect(draft.origin).toBe('ai');
      expect(draft.source).toEqual({ chatId, floor, messageHash: stableContentHash(text1), blockHash: hash1 });
    }
    expect(phoneStore.state!.profile.contacts).toHaveLength(0);

    // 重复回扫幂等。
    const snapshot1 = JSON.stringify(state);
    expect(ingestPhoneAppContentFromText(text1, { chatId, floor })).toMatchObject({ blocks: 1, applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(utilityState())).toBe(snapshot1);

    // 另一楼层（floor 2）。
    const textFloor2 = message('另一楼层人物', tag('plot_characters', {
      plot_characters: [{ name: '跨层角色', nickname: '跨层', identity: '另一层' }],
    }));
    const hashFloor2 = blockHashAt(textFloor2);
    expect(ingestPhoneAppContentFromText(textFloor2, { chatId, floor: 2 })).toMatchObject({ blocks: 1, applied: 1, reset: 0 });
    expect(utilityState().drafts).toHaveLength(4);

    // 同层重新生成。
    const text2 = message('人物第二版', tag('plot_characters', {
      plot_characters: [{ name: '梁听', nickname: '小听', identity: '新身份' }],
    }));
    const hash2 = blockHashAt(text2);
    expect(ingestPhoneAppContentFromText(text2, { chatId, floor })).toMatchObject({ blocks: 1, applied: 1, reset: 1 });
    state = utilityState();
    expect(state.drafts.map(draft => draft.name).sort()).toEqual(['我的手写角色', '跨层角色', '梁听'].sort());
    expect(state.drafts.some(draft => draft.name === '沈知微' || draft.name === '顾青')).toBe(false);
    expect(state.drafts.find(draft => draft.id === localId)).toMatchObject({ origin: 'local' });
    expect(state.drafts.find(draft => draft.name === '梁听')!.source).toEqual({ chatId, floor, messageHash: stableContentHash(text2), blockHash: hash2 });
    expect(state.drafts.find(draft => draft.name === '跨层角色')!.source).toMatchObject({ chatId, floor: 2, blockHash: hashFloor2 });
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hash2]));

    // 本地互动：把 AI 草稿「梁听」加入通讯录 → 该联系人以后即使草稿被撤销也必须保留。
    const listened = state.drafts.find(draft => draft.name === '梁听')!;
    const added = addDraftToPhoneState(phoneStore.state!, listened.id, T0 + 5000);
    expect(added.added).toBe(true);
    expect(added.contact).not.toBeNull();
    const contactId = added.contact!.id;
    const contactsBefore = (phoneStore.state!.profile.contacts as unknown[]).slice();
    expect(contactsBefore).toHaveLength(1);
    expect(utilityState().drafts.find(draft => draft.id === listened.id)).toMatchObject({ addedContactId: contactId });

    // 同层再次重新生成：带 addedContactId 的旧草稿也按 AI 草稿撤销，但通讯录联系人保留。
    const text3 = message('人物第三版', tag('plot_characters', {
      plot_characters: [{ name: '宋晚', nickname: '晚晚', identity: '又一位' }],
    }));
    const hash3 = blockHashAt(text3);
    expect(ingestPhoneAppContentFromText(text3, { chatId, floor })).toMatchObject({ blocks: 1, applied: 1, reset: 1 });
    state = utilityState();
    expect(state.drafts.map(draft => draft.name).sort()).toEqual(['我的手写角色', '跨层角色', '宋晚'].sort());
    expect(state.drafts.some(draft => draft.name === '梁听')).toBe(false);
    expect(phoneStore.state!.profile.contacts).toHaveLength(1);
    expect(phoneStore.state!.profile.contacts).toEqual(contactsBefore);
    expect(phoneStore.state!.profile.contacts[0]).toMatchObject({ id: contactId, name: '梁听' });

    // 同层两个 plot_characters 块各自保留。
    const textMulti = message('人物多块', tag('plot_characters', {
      plot_characters: [{ name: '块一角色', nickname: '甲甲', identity: '块一' }],
    }), tag('plot_characters', {
      plot_characters: [{ name: '块二角色', nickname: '乙乙', identity: '块二' }],
    }));
    const hashMultiA = blockHashAt(textMulti, 0);
    const hashMultiB = blockHashAt(textMulti, 1);
    expect(hashMultiA).not.toBe(hashMultiB);
    expect(ingestPhoneAppContentFromText(textMulti, { chatId, floor })).toMatchObject({ blocks: 2, applied: 2, reset: 1 });
    state = utilityState();
    expect(state.drafts.map(draft => draft.name).sort()).toEqual(['我的手写角色', '跨层角色', '块一角色', '块二角色'].sort());
    for (const [name, hash] of [['块一角色', hashMultiA], ['块二角色', hashMultiB]] as const) {
      expect(state.drafts.find(draft => draft.name === name)!.source).toEqual({
        chatId, floor, messageHash: stableContentHash(textMulti), blockHash: hash,
      });
    }
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hashMultiA, hashMultiB]));

    // 首次扫描（未经 reset）的同层多块同样各自保留。
    const initialChat = 'utility-initial-multi';
    const textInitialMulti = message('首次多块人物', tag('plot_characters', {
      plot_characters: [{ name: '初始块甲', nickname: '甲甲', identity: '甲' }],
    }), tag('plot_characters', {
      plot_characters: [{ name: '初始块乙', nickname: '乙乙', identity: '乙' }],
    }));
    const hashInitialA = blockHashAt(textInitialMulti, 0);
    const hashInitialB = blockHashAt(textInitialMulti, 1);
    expect(ingestPhoneAppContentFromText(textInitialMulti, { chatId: initialChat, floor: 9 })).toMatchObject({ blocks: 2, applied: 2, reset: 0 });
    expect(utilityState().drafts.filter(draft => draft.source?.chatId === initialChat).map(draft => draft.name).sort()).toEqual(['初始块乙', '初始块甲'].sort());

    // 无来源旧 AI 草稿：reset 不能删它。
    const legacy = normalizeCharacterDraft({
      id: 'legacy-ai-draft', name: '旧AI草稿', nickname: '旧旧', origin: 'ai', createdAt: T0,
    }, { now: T0 })!;
    phoneStore.state!.modules.utility = {
      ...normalizeUtilityState(phoneStore.state!.modules.utility),
      drafts: [...utilityState().drafts, legacy],
    };

    // 同层改成纯文本：floor 3 的 AI 草稿全部清空；本地/其它楼层/首次多块/无来源旧草稿与通讯录联系人保留。
    const plain = '这一版只有普通正文，没有生成人物。';
    expect(ingestPhoneAppContentFromText(plain, { chatId, floor })).toMatchObject({ blocks: 0, applied: 0, reset: 2 });
    state = utilityState();
    expect(state.drafts.map(draft => draft.name).sort()).toEqual(['我的手写角色', '跨层角色', '初始块甲', '初始块乙', '旧AI草稿'].sort());
    expect(state.drafts.some(draft => draft.name === '块一角色' || draft.name === '块二角色')).toBe(false);
    expect(state.drafts.find(draft => draft.id === localId)).toMatchObject({ origin: 'local' });
    expect(phoneStore.state!.profile.contacts).toHaveLength(1);
    expect(phoneStore.state!.profile.contacts[0]).toMatchObject({ id: contactId, name: '梁听' });
    expect(new Set(state.appliedHashes)).toEqual(new Set([hashFloor2, hashInitialA, hashInitialB]));

    const snapshotPlain = JSON.stringify(state);
    expect(ingestPhoneAppContentFromText(plain, { chatId, floor })).toMatchObject({ blocks: 0, applied: 0, reset: 0 });
    expect(JSON.stringify(utilityState())).toBe(snapshotPlain);
    expect(phoneStore.state!.profile.contacts).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// 跨模块集成：一个楼层同时含四类块 → 再次生成只留两类 → 改成纯文本
// ---------------------------------------------------------------------------
describe('0.2.1 regeneration · all four modules together', () => {
  it('clears only the regenerated floor and preserves every module’s local data through partial and full deletion', () => {
    const chatId = 'all-modules-e2e';
    const floor = 6;

    // 本地内容：手写日历、手写日记、手写人物草稿、本地电话联系人。
    const manualCal = addCalendarEvent(createInitialCalendarState(T0 - 2000), {
      type: 'user', date: '2026-12-24', title: '手写日历', startTime: '08:00',
    }, T0 - 1500);
    const localDiary = addDiaryEntry(createInitialDiaryState(T0 - 2000), {
      character: '沐遇露', date: '2026-12-24', content: '<p>手写日记</p>', title: '手写',
    }, T0 - 1400);
    const localUtility = generateLocalCharacterDraft(createInitialUtilityState(T0 - 2000), { name: '手写人物', nickname: '手写' }, T0 - 1300);
    const localPhone = addPhoneContact(createInitialPhoneState(T0 - 2000), { name: '本地联系人', phone: '13900000000' }, T0 - 1200).state;
    const card = phoneStore.state!;
    card.modules.calendar = manualCal.state;
    card.modules.diary = localDiary.state;
    card.modules.utility = localUtility.state;
    card.modules.phone = localPhone;
    const manualCalId = manualCal.event!.id;
    const localDiaryId = localDiary.entry!.id;
    const localUtilityId = localUtility.draft!.id;

    const textAll = message(
      '四模块第一版',
      tag('call', { contacts: [{ id: 'all-ai-contact', name: 'AI电话朋友', phone: '13800000001' }], calls: [{ id: 'all-ai-call', name: 'AI电话朋友', duration: 12, status: '已接通', startedAt: '2026-12-24 11:00' }] }),
      tag('calendar', { events: [{ type: 'user', date: '2026-12-24', title: 'AI日历' }] }),
      tag('diary', { entries: [{ character: '沐遇露', date: '2026-12-24', content: '<p>AI日记</p>' }] }),
      tag('plot_characters', { plot_characters: [{ name: 'AI人物', nickname: 'AI', identity: 'AI身份' }] }),
    );
    const rAll = ingestPhoneAppContentFromText(textAll, { chatId, floor });
    expect(rAll).toMatchObject({ blocks: 4, applied: 4, skipped: 0, reset: 0 });
    expect(phoneState().contacts.map(contact => contact.name).sort()).toEqual(['AI电话朋友', '本地联系人'].sort());
    expect(calendarState().events.map(event => event.title).sort()).toEqual(['AI日历', '手写日历'].sort());
    expect(diaryState().entries.map(entry => entry.content).sort()).toEqual(['<p>AI日记</p>', '<p>手写日记</p>'].sort());
    expect(utilityState().drafts.map(draft => draft.name).sort()).toEqual(['AI人物', '手写人物'].sort());
    expect(captureLedger().floors[`${chatId}\u00016`]?.blocks.map(block => block.type)).toEqual(['call', 'calendar', 'diary', 'plot_characters']);

    // 第二版只保留电话（新内容）和日历（新内容）：日记、人物草稿没有新块 → 旧 AI 数据也必须清掉。
    const textPartial = message(
      '四模块第二版',
      tag('call', { contacts: [{ id: 'all-ai-contact-2', name: 'AI电话朋友二代', phone: '13800000002' }] }),
      tag('calendar', { events: [{ type: 'user', date: '2026-12-25', title: 'AI新日历' }] }),
    );
    const rPartial = ingestPhoneAppContentFromText(textPartial, { chatId, floor });
    expect(rPartial).toMatchObject({ blocks: 2, applied: 2, reset: 4 });
    expect(phoneState().contacts.map(contact => contact.name).sort()).toEqual(['AI电话朋友二代', '本地联系人'].sort());
    expect(calendarState().events.map(event => event.title).sort()).toEqual(['AI新日历', '手写日历'].sort());
    expect(diaryState().entries.map(entry => entry.id)).toEqual([localDiaryId]);
    expect(utilityState().drafts.map(draft => draft.id)).toEqual([localUtilityId]);
    expect(calendarState().events.find(event => event.id === manualCalId)).toMatchObject({ origin: 'manual' });
    // 各模块 appliedHashes 只剩当前楼层最新块（旧块哈希由捕获器统一移除）。
    const ledgerAfterPartial = captureLedger().floors[`${chatId}\u00016`];
    expect(ledgerAfterPartial?.blocks.map(block => block.type)).toEqual(['call', 'calendar']);
    expect(phoneState().appliedHashes).toEqual([ledgerAfterPartial!.blocks[0]!.hash]);
    expect(calendarState().appliedHashes).toEqual([ledgerAfterPartial!.blocks[1]!.hash]);
    expect(diaryState().appliedHashes).toEqual([]);
    expect(utilityState().appliedHashes).toEqual([]);

    // 第三版纯文本：剩余的 AI 电话/日历也清掉，所有本地内容保留。
    const rPlain = ingestPhoneAppContentFromText('最终版只有正文。', { chatId, floor });
    expect(rPlain).toMatchObject({ blocks: 0, applied: 0, reset: 2 });
    expect(phoneState().contacts.map(contact => contact.name)).toEqual(['本地联系人']);
    expect(phoneState().appliedHashes).toEqual([]);
    expect(calendarState().events.map(event => event.id)).toEqual([manualCalId]);
    expect(calendarState().appliedHashes).toEqual([]);
    expect(diaryState().entries.map(entry => entry.id)).toEqual([localDiaryId]);
    expect(utilityState().drafts.map(draft => draft.id)).toEqual([localUtilityId]);

    // 重复回扫纯文本幂等，不再变化。
    const snapshot = JSON.stringify({
      phone: phoneState(), calendar: calendarState(), diary: diaryState(), utility: utilityState(),
    });
    expect(ingestPhoneAppContentFromText('最终版只有正文。', { chatId, floor })).toMatchObject({ blocks: 0, applied: 0, reset: 0 });
    expect(JSON.stringify({
      phone: phoneState(), calendar: calendarState(), diary: diaryState(), utility: utilityState(),
    })).toBe(snapshot);
  });
});
