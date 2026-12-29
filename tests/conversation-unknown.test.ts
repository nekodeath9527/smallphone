import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  getUnreadCount,
  listConversations,
  markConversationRead,
  resetTransientMessages,
  resolveConversationByName,
  setActiveConversation,
  type StoredMessage,
} from '../src/modules/messages/service';

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'a', name: '奈奈', nickname: '奈奈', avatar: 'nana.png', roleCode: 1 },
        { id: 'b', name: '林深见露', nickname: '林深见露', avatar: 'lin.png', roleCode: 2 },
      ],
      groups: [{ id: 'g1', name: '高二(3)班', avatar: 'class.png' }],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

function records(): StoredMessage[] {
  const modules = phoneStore.state!.modules as unknown as { messages: { records: StoredMessage[] } };
  return modules.messages.records;
}

describe('conversation list: AI-written conversations that are not in the card', () => {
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

  it('lists a private chat the card does not know about, marked as unregistered', () => {
    captureAssistantMessageText('私聊：转校生·阿澈\n21:10 你好，我叫阿澈\n21:12 能借我半个抽屉吗', {
      floor: 2,
      date: '2025-09-05',
    });

    const list = listConversations();
    const nana = list.private.find(item => item.name === '奈奈');
    const extra = list.private.find(item => item.name === '转校生·阿澈');
    expect(nana).toBeTruthy();
    expect(nana?.unregistered).toBeFalsy();
    expect(extra).toBeTruthy();
    expect(extra?.unregistered).toBe(true);
    expect(extra?.title).toBe('转校生·阿澈');
    expect(extra?.avatar).toBe('');
    expect(extra?.messageCount).toBe(2);
    expect(extra?.latest?.text).toBe('能借我半个抽屉吗');
    // 角色卡里登记过的联系人顺序不变，未登记的挂在后面。
    expect(list.private.map(item => item.name)).toEqual(['奈奈', '林深见露', '转校生·阿澈']);
  });

  it('lists a group the card does not know about', () => {
    captureAssistantMessageText('群聊：摄影社\n21:30 苏晚 今天下午外拍\n21:32 阿澈 我带三脚架', {
      floor: 2,
      date: '2025-09-05',
    });

    const list = listConversations();
    expect(list.group.map(item => item.name)).toEqual(['高二(3)班', '摄影社']);
    const extra = list.group.find(item => item.name === '摄影社');
    expect(extra?.unregistered).toBe(true);
    expect(extra?.messageCount).toBe(2);
  });

  it('does not duplicate conversations that are already in the card', () => {
    captureAssistantMessageText('私聊：奈奈\n21:10 晚上好', { floor: 2, date: '2025-09-05' });
    captureAssistantMessageText('群聊：高二(3)班\n21:12 张鹏 晚上好', { floor: 3, date: '2025-09-05' });

    const list = listConversations();
    expect(list.private.filter(item => item.name === '奈奈')).toHaveLength(1);
    expect(list.group.filter(item => item.name === '高二(3)班')).toHaveLength(1);
    expect(list.private.find(item => item.name === '奈奈')?.unregistered).toBeFalsy();
    expect(list.group.find(item => item.name === '高二(3)班')?.unregistered).toBeFalsy();
  });

  it('keeps unread counts reachable for unregistered conversations', () => {
    captureAssistantMessageText('私聊：转校生·阿澈\n21:10 你好', { floor: 2, date: '2025-09-05' });
    expect(getUnreadCount('private', '转校生·阿澈')).toBe(1);

    const summary = resolveConversationByName('转校生·阿澈');
    expect(summary?.kind).toBe('private');
    expect(summary?.unregistered).toBe(true);
    expect(summary?.messageCount).toBe(1);

    // 打开聊天即可清掉未读（列表里能看到，就能点进去）。
    expect(markConversationRead(summary!.kind, summary!.name)).toBe(true);
    expect(getUnreadCount('private', '转校生·阿澈')).toBe(0);
    expect(resolveConversationByName('转校生·阿澈')).toBeTruthy();
  });

  it('resolves an unregistered group by name too', () => {
    captureAssistantMessageText('群聊：摄影社\n21:30 苏晚 外拍', { floor: 2, date: '2025-09-05' });
    const summary = resolveConversationByName('摄影社');
    expect(summary?.kind).toBe('group');
    expect(summary?.unregistered).toBe(true);
  });

  it('ignores records whose conversation name is blank', () => {
    captureAssistantMessageText('私聊：奈奈\n21:10 晚上好', { floor: 2, date: '2025-09-05' });
    records().push({
      id: '00022612242110002A',
      kind: 'private',
      conversationName: '   ',
      sender: '',
      text: '脏数据',
      quotedId: null,
      quotedIds: [],
      quotedSender: null,
      mentions: [],
      mentionedNames: [],
      dateTime: '2026-12-24 21:10:00',
      time: '21:10',
      floor: 2,
      roleCode: 0x2a,
      messageType: 'text',
      media: null,
    });

    const list = listConversations();
    expect(list.private.some(item => item.name.trim() === '')).toBe(false);
    expect(list.private.map(item => item.name)).toEqual(['奈奈', '林深见露']);
  });
});
