import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  getMessageRecords,
  getTotalUnreadCount,
  getUnreadCount,
  markAllConversationsRead,
  markConversationRead,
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

const PRIVATE_NAINAI = '私聊：奈奈\n21:34 晚上好\n21:36 吃了吗';
const PRIVATE_LINSHEN = '私聊：林深见露\n21:40 明天见';

describe('unread tracking', () => {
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

  it('marks newly captured messages as unread when no chat is open', () => {
    const result = captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    expect(result.added).toBe(2);

    const records = getMessageRecords();
    expect(records.every(record => record.unread === true)).toBe(true);
    expect(getUnreadCount('private', '奈奈')).toBe(2);
    expect(getUnreadCount('private', '林深见露')).toBe(0);
    expect(getTotalUnreadCount()).toBe(2);
  });

  it('does not mark messages as unread while the user is viewing that chat', () => {
    setActiveConversation('private', '奈奈');
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });

    expect(getMessageRecords().every(record => record.unread !== true)).toBe(true);
    expect(getTotalUnreadCount()).toBe(0);
  });

  it('still marks another conversation unread while viewing one chat', () => {
    setActiveConversation('private', '奈奈');
    captureAssistantMessageText(PRIVATE_LINSHEN, { floor: 2, date: '2025-09-05' });

    expect(getUnreadCount('private', '奈奈')).toBe(0);
    expect(getUnreadCount('private', '林深见露')).toBe(1);
    expect(getTotalUnreadCount()).toBe(1);
  });

  it('clears unread when the conversation is opened, without re-marking on recapture', () => {
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    expect(getTotalUnreadCount()).toBe(2);

    setActiveConversation('private', '奈奈');
    expect(markConversationRead('private', '奈奈')).toBe(true);
    expect(getTotalUnreadCount()).toBe(0);
    expect(getMessageRecords().every(record => record.unread !== true)).toBe(true);

    // 重新回扫同一条 AI 消息（例如刷新后回扫）：已读的旧消息不能被重新标成未读。
    setActiveConversation(null);
    const again = captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    expect(again.added).toBe(0);
    expect(getTotalUnreadCount()).toBe(0);
  });

  it('keeps an already-unread message unread when it is captured again', () => {
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    expect(getUnreadCount('private', '奈奈')).toBe(2);
  });

  it('marks only new records unread when the same text gains another message', () => {
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    setActiveConversation('private', '奈奈');
    markConversationRead('private', '奈奈');
    setActiveConversation(null);

    const extended = PRIVATE_NAINAI + '\n21:38 晚安';
    const result = captureAssistantMessageText(extended, { floor: 2, date: '2025-09-05' });
    expect(result.added).toBe(1);
    expect(getUnreadCount('private', '奈奈')).toBe(1);
    expect(getMessageRecords().find(record => record.text === '晚上好')?.unread).not.toBe(true);
    expect(getMessageRecords().find(record => record.text === '晚安')?.unread).toBe(true);
  });

  it('marks every conversation read at once and reports how many were cleared', () => {
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    // 不同楼层：同聊天同楼层会被当作“同一 AI 回复重新生成”的替换关系。
    captureAssistantMessageText(PRIVATE_LINSHEN, { floor: 3, date: '2025-09-05' });
    expect(getTotalUnreadCount()).toBe(3);
    expect(getUnreadCount('private', '奈奈')).toBe(2);
    expect(getUnreadCount('private', '林深见露')).toBe(1);

    expect(markAllConversationsRead()).toBe(3);
    expect(getTotalUnreadCount()).toBe(0);
    expect(getUnreadCount('private', '奈奈')).toBe(0);
    expect(getUnreadCount('private', '林深见露')).toBe(0);
    // 消息本身还在，只是不再未读。
    expect(getMessageRecords()).toHaveLength(3);

    // 没有未读时再点一次返回 0；之后的新消息仍会正常变未读。
    expect(markAllConversationsRead()).toBe(0);
    captureAssistantMessageText('私聊：奈奈\n21:50 新来的', { floor: 4, date: '2025-09-05' });
    expect(getTotalUnreadCount()).toBe(1);
    expect(getUnreadCount('private', '奈奈')).toBe(1);

    // 回扫已有文本不会把刚清掉的未读重新标上。
    setActiveConversation(null);
    captureAssistantMessageText(PRIVATE_NAINAI, { floor: 2, date: '2025-09-05' });
    expect(getUnreadCount('private', '奈奈')).toBe(1);
  });
});
