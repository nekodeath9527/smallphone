import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  deleteStoredMessage,
  deleteStoredMessages,
  getMessageRecords,
  resetTransientMessages,
  setActiveConversation,
} from '../src/modules/messages/service';

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '', avatar: '', roleCode: 0 },
      contacts: [{ id: 'a', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

const V1 = '私聊：奈奈\n22:10 第一条\n22:12 第二条\n22:14 第三条\n22:16 第四条\n22:18 第五条';

function capture(text: string) {
  return captureAssistantMessageText(text, { floor: 2, date: '2025-09-05', sourceChatId: 'chat-A' });
}

function texts(): string[] {
  return getMessageRecords().map(record => record.text);
}

function ids(): string[] {
  return getMessageRecords().map(record => record.id);
}

describe('batch deleting stored phone messages (message manager)', () => {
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

  it('deletes several selected records in one call and writes tombstones for each', () => {
    capture(V1);
    const [id1, id2, id3, id4, id5] = ids();
    expect(texts()).toEqual(['第一条', '第二条', '第三条', '第四条', '第五条']);

    const result = deleteStoredMessages([id2, id4]);
    expect(result.ok).toBe(true);
    expect(result.deleted).toEqual([id2, id4]);
    expect(result.failed).toEqual([]);
    expect(texts()).toEqual(['第一条', '第三条', '第五条']);
    const modules = phoneStore.state!.modules as unknown as { messages: { ignoredIds: string[] } };
    expect(modules.messages.ignoredIds).toEqual([id2, id4]);

    // 删除后的编号再单条删除会失败，也不能因同一楼层重捕获复活。
    expect(deleteStoredMessage(id2!).ok).toBe(false);
    capture(V1);
    expect(texts()).toEqual(['第一条', '第三条', '第五条']);
    expect(ids()).not.toContain(id2);
    expect(ids()).not.toContain(id4);
    expect(ids()).toContain(id1);
    expect(ids()).toContain(id3);
    expect(ids()).toContain(id5);
  });

  it('de-duplicates ids and ignores unknown/bad entries without blocking valid deletions', () => {
    capture(V1);
    const [id1, id2, id3] = ids();
    const result = deleteStoredMessages([id1, id1, 'not-an-id', '000225090522100001', '099925090522100001', id2]);
    // 000225... 是第一条的 id（重复/别名），0999... 是合法形状但不存在的编号。
    expect(result.ok).toBe(true);
    expect(result.deleted).toEqual([id1, id2]);
    expect(result.failed.map(item => item.id)).toEqual(['not-an-id', '099925090522100001']);
    expect(result.failed.every(item => item.error.length > 0)).toBe(true);
    expect(texts()).toEqual(['第三条', '第四条', '第五条']);
    expect(ids()).toContain(id3);
  });

  it('returns ok:false with a readable error when nothing can be deleted', () => {
    capture(V1);
    const [id1] = ids();
    deleteStoredMessage(id1!);

    const allMissing = deleteStoredMessages([id1, '099925090522100001']);
    expect(allMissing.ok).toBe(false);
    expect(allMissing.deleted).toEqual([]);
    expect(allMissing.failed).toHaveLength(2);
    expect(allMissing.error).toBeTruthy();

    expect(deleteStoredMessages([]).ok).toBe(false);
    expect(deleteStoredMessages(['bad']).ok).toBe(false);
    expect(deleteStoredMessages('bad' as unknown as string[]).ok).toBe(false);
    expect(texts()).toHaveLength(4);
  });

  it('keeps the ledger untouched when there is no message state', () => {
    const result = deleteStoredMessages(['000225090522100001']);
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
    expect(result.deleted).toEqual([]);
  });

  it('supports deleting every record (empty ledger afterwards) and keeps the full tombstone list', () => {
    capture(V1);
    const all = ids();
    const result = deleteStoredMessages(all);
    expect(result.ok).toBe(true);
    expect(result.deleted).toEqual(all);
    expect(getMessageRecords()).toEqual([]);
    const modules = phoneStore.state!.modules as unknown as { messages: { ignoredIds: string[] } };
    expect(modules.messages.ignoredIds).toEqual(all);

    const again = deleteStoredMessages(all);
    expect(again.ok).toBe(false);
    expect(again.deleted).toEqual([]);
    capture(V1);
    expect(getMessageRecords()).toEqual([]);
  });
});
