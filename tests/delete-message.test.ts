import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  deleteStoredMessage,
  getMessageRecords,
  getTotalUnreadCount,
  getUnreadCount,
  resetTransientMessages,
  setActiveConversation,
} from '../src/modules/messages/service';

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'a', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 },
        { id: 'b', name: '林深见露', nickname: '林深见露', avatar: '', roleCode: 2 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

const ID1 = '000225090522100001';
const ID2 = '000225090522120001';
const V1 = '私聊：奈奈\n22:10 第一条\n22:12 第二条';

function capture(text: string, extra: { floor?: number; sourceChatId?: string } = {}) {
  return captureAssistantMessageText(text, { floor: 2, date: '2025-09-05', sourceChatId: 'chat-A', ...extra });
}

function texts(): string[] {
  return getMessageRecords().map(record => record.text);
}

describe('deleting stored phone messages (message manager)', () => {
  beforeEach(() => {
    stopStore();
    resetTransientMessages();
    setActiveConversation(null);
    freshCard();
  });

  afterEach(() => {
    setActiveConversation(null);
    phoneStore.state = null;
  });

  it('removes a record from the ledger and remembers its id as a tombstone', () => {
    capture(V1);
    expect(texts()).toEqual(['第一条', '第二条']);

    const result = deleteStoredMessage(ID1);
    expect(result).toEqual({ ok: true, id: ID1 });
    expect(texts()).toEqual(['第二条']);

    const modules = (phoneStore.state as unknown as { modules: { messages: { ignoredIds?: string[] } } }).modules;
    expect(modules.messages.ignoredIds).toEqual([ID1]);

    const again = deleteStoredMessage(ID1);
    expect(again.ok).toBe(false);
    expect(again.error).toBeTruthy();
  });

  it('rejects invalid ids and leaves the ledger untouched', () => {
    capture(V1);
    expect(deleteStoredMessage('not-an-id').ok).toBe(false);
    expect(deleteStoredMessage('').ok).toBe(false);
    expect(deleteStoredMessage('099925090522100001').ok).toBe(false);
    expect(texts()).toEqual(['第一条', '第二条']);
  });

  it('does not resurrect a deleted message when the same AI floor is recaptured (rescan / refresh)', () => {
    capture(V1);
    deleteStoredMessage(ID1);

    const again = capture(V1);
    expect(again.added).toBe(0);
    expect(texts()).toEqual(['第二条']);
    expect(getMessageRecords().map(record => record.id)).toEqual([ID2]);
  });

  it('keeps the tombstone when the floor is regenerated with new messages', () => {
    capture(V1);
    deleteStoredMessage(ID1);

    // 重新生成：新版本里不再有旧编号，但新消息应正常入库。
    capture('私聊：奈奈\n22:30 新版本');
    expect(texts()).toEqual(['新版本']);
    const modules = (phoneStore.state as unknown as { modules: { messages: { ignoredIds?: string[] } } }).modules;
    expect(modules.messages.ignoredIds).toContain(ID1);

    // 即使之后又生成回旧文本，被删的那条也不复活，另一条正常。
    capture(V1);
    expect(texts()).toEqual(['第二条']);
  });

  it('deleting one conversation message does not affect other conversations', () => {
    capture('私聊：林深见露\n22:15 别的聊天', { sourceChatId: 'chat-B' });
    capture(V1);
    deleteStoredMessage(ID1);
    // 按编号排序：22:12 的第二条排在 22:15 的别的聊天之前。
    expect(texts()).toEqual(['第二条', '别的聊天']);
  });

  it('deleting an unread message updates unread counts', () => {
    capture(V1);
    expect(getUnreadCount('private', '奈奈')).toBe(2);
    expect(getTotalUnreadCount()).toBe(2);

    deleteStoredMessage(ID1);
    expect(getUnreadCount('private', '奈奈')).toBe(1);
    expect(getTotalUnreadCount()).toBe(1);
  });
});
