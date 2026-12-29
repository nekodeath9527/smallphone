import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  MAX_UNDO_RECORDS,
  UNDO_WINDOW_MS,
  captureAssistantMessageText,
  deleteStoredMessage,
  deleteStoredMessages,
  editStoredMessage,
  getMessageRecords,
  getPendingUndo,
  resetTransientMessages,
  setActiveConversation,
  undoLastDeletedMessages,
  type StoredMessage,
} from '../src/modules/messages/service';

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'a', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

function rawState(): { records: StoredMessage[]; ignoredIds?: string[]; lastDeleted?: unknown } {
  const modules = phoneStore.state!.modules as unknown as {
    messages: { records: StoredMessage[]; ignoredIds?: string[]; lastDeleted?: unknown };
  };
  return modules.messages;
}

function capture(count: number, floor = 2, name = '奈奈'): StoredMessage[] {
  const lines = [`私聊：${name}`];
  for (let index = 0; index < count; index += 1) {
    const minute = String(Math.floor(index / 60)).padStart(2, '0');
    const second = String(index % 60).padStart(2, '0');
    lines.push(`${String(8 + Math.floor(index / 60)).padStart(2, '0')}:${minute} 第${index + 1}条手机消息`);
  }
  captureAssistantMessageText(lines.join('\n'), { floor, date: '2025-09-05' });
  return getMessageRecords();
}

describe('undo delete (最近一次删除可撤销)', () => {
  beforeEach(() => {
    stopStore();
    resetTransientMessages();
    setActiveConversation(null);
    freshCard();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setActiveConversation(null);
    phoneStore.state = null;
  });

  it('restores a batch delete in id order and clears only its own tombstones', () => {
    capture(3);
    const before = getMessageRecords();
    expect(before).toHaveLength(3);
    rawState().ignoredIds = ['FFFF00000000000001'];

    const result = deleteStoredMessages([before[0]!.id, before[2]!.id]);
    expect(result.deleted).toHaveLength(2);
    expect(getMessageRecords()).toHaveLength(1);
    expect(getPendingUndo()).toMatchObject({ count: 2 });

    const undo = undoLastDeletedMessages();
    expect(undo.ok).toBe(true);
    expect(undo.restored).toBe(2);
    expect(undo.skipped).toBe(0);
    expect(getMessageRecords().map(record => record.id)).toEqual(before.map(record => record.id));
    // 只清掉这次删除写进去的墓碑，更早的墓碑保留。
    expect(rawState().ignoredIds).toEqual(['FFFF00000000000001']);
    expect(rawState().lastDeleted).toBeUndefined();
    expect(getPendingUndo()).toBeNull();
    // 未读标记也跟着原样回来。
    expect(getMessageRecords().every(record => record.unread === true)).toBe(true);
  });

  it('restores a single delete, including local edit markers', () => {
    capture(2);
    const target = getMessageRecords()[0]!;
    const edited = editStoredMessage(target.id, '我改过的正文');
    expect(edited.ok).toBe(true);

    expect(deleteStoredMessage(target.id).ok).toBe(true);
    expect(getMessageRecords()).toHaveLength(1);

    const undo = undoLastDeletedMessages();
    expect(undo.ok).toBe(true);
    expect(undo.restored).toBe(1);
    const restored = getMessageRecords().find(record => record.id === target.id);
    expect(restored?.text).toBe('我改过的正文');
    expect(restored?.editedAt).toBeTypeOf('number');
    expect(restored?.originalText).toBe(target.text);
  });

  it('reports an error when there is nothing to undo', () => {
    expect(undoLastDeletedMessages()).toMatchObject({ ok: false, restored: 0 });
    capture(1);
    expect(getPendingUndo()).toBeNull();
    expect(undoLastDeletedMessages().error).toContain('没有可撤销');
  });

  it('only keeps the most recent delete (a newer delete replaces the snapshot)', () => {
    capture(3);
    const records = getMessageRecords();
    deleteStoredMessage(records[0]!.id);
    deleteStoredMessage(records[1]!.id);
    expect(getPendingUndo()).toMatchObject({ count: 1 });

    const undo = undoLastDeletedMessages();
    expect(undo.restored).toBe(1);
    // 只恢复最近一次删掉的那条（第二次删除替换了第一次的快照）。
    expect(getMessageRecords().map(record => record.id)).toEqual([records[1]!.id, records[2]!.id]);
  });

  it('skips records that came back into the ledger already', () => {
    capture(2);
    const records = getMessageRecords();
    deleteStoredMessage(records[0]!.id);
    // 模拟同一条消息又以同一编号被重新写回（例如手工恢复/重新捕获）。
    rawState().records.push({ ...records[0]! });
    expect(getMessageRecords()).toHaveLength(2);

    const undo = undoLastDeletedMessages();
    expect(undo.ok).toBe(false);
    expect(undo.restored).toBe(0);
    expect(undo.skipped).toBe(1);
    expect(getMessageRecords()).toHaveLength(2);
  });

  it('refuses to undo after the time window and clears the snapshot', () => {
    capture(2);
    const records = getMessageRecords();
    deleteStoredMessage(records[0]!.id);
    expect(getPendingUndo()).toMatchObject({ count: 1 });

    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + UNDO_WINDOW_MS + 1000);
    expect(getPendingUndo()).toBeNull();
    const undo = undoLastDeletedMessages();
    expect(undo.ok).toBe(false);
    expect(undo.error).toContain('过期');
    expect(rawState().lastDeleted).toBeUndefined();
    expect(getMessageRecords()).toHaveLength(1);
  });

  it('does not offer undo for deletes larger than the snapshot cap', () => {
    capture(MAX_UNDO_RECORDS + 1);
    const ids = getMessageRecords().map(record => record.id);
    expect(ids).toHaveLength(MAX_UNDO_RECORDS + 1);

    const result = deleteStoredMessages(ids);
    expect(result.ok).toBe(true);
    expect(result.deleted).toHaveLength(MAX_UNDO_RECORDS + 1);
    expect(getMessageRecords()).toHaveLength(0);
    expect(getPendingUndo()).toBeNull();
    expect(undoLastDeletedMessages()).toMatchObject({ ok: false, restored: 0 });
  });

  it('clears an older snapshot when a too-large delete happens afterwards', () => {
    capture(MAX_UNDO_RECORDS + 2);
    const records = getMessageRecords();
    deleteStoredMessage(records[0]!.id);
    expect(getPendingUndo()).toMatchObject({ count: 1 });

    const bigIds = records.slice(1).map(record => record.id);
    deleteStoredMessages(bigIds);
    expect(getPendingUndo()).toBeNull();
    expect(getMessageRecords()).toHaveLength(0);
  });
});
