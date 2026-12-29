import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  getMessageRecords,
  getTotalUnreadCount,
  getUnreadCount,
  markConversationRead,
  resetTransientMessages,
  setActiveConversation,
  type StoredMessage,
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

const V1 = '私聊：奈奈\n22:10 第一版消息\n22:12 第一版第二条';
const V2 = '私聊：奈奈\n22:20 重新生成后的消息';
const PLAIN = '这一次重新生成没有手机消息，只是普通剧情。';

function capture(text: string, extra: { floor?: number; sourceChatId?: string; date?: string } = {}) {
  return captureAssistantMessageText(text, { floor: 2, date: '2025-09-05', sourceChatId: 'chat-A', ...extra });
}

function texts(): string[] {
  return getMessageRecords().map(record => record.text);
}

describe('AI message regeneration / edit cleanup', () => {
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

  it('tags each record with the chat and floor it came from', () => {
    capture(V1);
    const records = getMessageRecords();
    expect(records).toHaveLength(2);
    expect(records.every(record => record.sourceChatId === 'chat-A' && record.sourceFloor === 2)).toBe(true);
  });

  it('replaces the old version of the same floor when the AI reply is regenerated', () => {
    capture(V1);
    expect(texts()).toEqual(['第一版消息', '第一版第二条']);

    const result = capture(V2);
    expect(result.removed).toBe(2);
    expect(result.added).toBe(1);
    expect(texts()).toEqual(['重新生成后的消息']);

    // 新版本文字变了，旧编号不会再被引用/显示；只有新编号存在。
    const ids = getMessageRecords().map(record => record.id);
    expect(ids).toHaveLength(1);
    expect(ids[0]).toBe('000225090522200001');
  });

  it('removes all phone messages of that floor when the regenerated reply becomes plain prose', () => {
    capture(V1);
    const result = capture(PLAIN);
    expect(result).toEqual({ parsed: 0, added: 0, updated: 0, removed: 2 });
    expect(getMessageRecords()).toEqual([]);
  });

  it('keeps records from another chat even when the floor number is the same', () => {
    capture('私聊：林深见露\n22:10 别的聊天', { sourceChatId: 'chat-B' });
    capture(V1, { sourceChatId: 'chat-A' });

    const result = capture(V2, { sourceChatId: 'chat-A' });
    expect(result.removed).toBe(2);
    // 记录按编号（楼层/时间/角色）排序：别的聊天 22:10 排在重新生成的 22:20 之前。
    expect(texts()).toEqual(['别的聊天', '重新生成后的消息']);

    // 再生成 chat-B 的第 2 层，不影响 chat-A。
    const second = capture('私聊：林深见露\n22:30 别的聊天新版本', { sourceChatId: 'chat-B' });
    expect(second.removed).toBe(1);
    expect(texts()).toEqual(['重新生成后的消息', '别的聊天新版本']);
  });

  it('keeps records from other floors of the same chat', () => {
    capture('私聊：奈奈\n22:00 第三层消息', { floor: 3 });
    capture(V1, { floor: 2 });

    const result = capture(V2, { floor: 2 });
    expect(result.removed).toBe(2);
    // 第 2 层的编号以 0002 开头、第 3 层以 0003 开头，所以第 2 层排在前面。
    expect(texts()).toEqual(['重新生成后的消息', '第三层消息']);
  });

  it('only removes the old records whose ids disappeared when regenerating with overlapping content', () => {
    capture('私聊：奈奈\n22:10 保留的消息\n22:20 会被改掉的消息');
    const result = capture('私聊：奈奈\n22:10 保留的消息\n22:30 新版本消息');

    // 22:10 的编号不变 → 更新/保留；22:20 的编号消失 → 删除；22:30 新增。
    expect(result.removed).toBe(1);
    expect(result.added).toBe(1);
    expect(texts()).toEqual(['保留的消息', '新版本消息']);
  });

  it('cleans legacy records (no source fields) by floor when the chat id is unavailable', () => {
    capture(V1, { sourceChatId: '' });
    // 模拟 0.1.1 之前存的旧记录：去掉来源标记，只保留旧版的 floor 字段。
    const modules = (phoneStore.state as unknown as { modules: { messages: { records: Array<Record<string, unknown>> } } }).modules;
    for (const record of modules.messages.records) {
      delete record.sourceChatId;
      delete record.sourceFloor;
    }
    const result = capture(V2, { sourceChatId: '' });
    expect(result.removed).toBe(2);
    expect(texts()).toEqual(['重新生成后的消息']);
  });

  it('does not touch legacy rows without source tags when capturing for a known chat id', () => {
    capture('私聊：林深见露\n22:10 真·别的聊天', { sourceChatId: 'chat-B' });
    // 去掉来源标记，模拟它来自旧版本；它没有来源信息，不能被误删。
    const modules = (phoneStore.state as unknown as { modules: { messages: { records: Array<Record<string, unknown>> } } }).modules;
    for (const record of modules.messages.records) {
      delete record.sourceChatId;
      delete record.sourceFloor;
    }
    capture(V2, { sourceChatId: 'chat-A' });
    // 无来源标记的旧记录无法确认属于哪个聊天：宁可保留，也不能误删别的聊天的手机消息。
    expect(texts()).toEqual(['真·别的聊天', '重新生成后的消息']);
  });

  it('updates unread counts when a reply is regenerated while the chat is closed', () => {
    capture(V1);
    expect(getUnreadCount('private', '奈奈')).toBe(2);

    setActiveConversation('private', '奈奈');
    markConversationRead('private', '奈奈');
    setActiveConversation(null);
    expect(getTotalUnreadCount()).toBe(0);

    // 重新生成：旧的两条移除，新的一条变成未读。
    capture(V2);
    expect(getUnreadCount('private', '奈奈')).toBe(1);
    expect(getTotalUnreadCount()).toBe(1);
    expect(getMessageRecords().map(record => (record as StoredMessage).unread)).toEqual([true]);
  });
});
