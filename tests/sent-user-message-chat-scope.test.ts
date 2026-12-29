// @vitest-environment happy-dom
/**
 * 本机用户消息按「当前聊天」隔离（2026-12-28 修复）：
 *
 * 问题：`smallphone_sent_user_messages_v1` 只按角色 avatar 归属，不按聊天文件归属；
 * 世界书回流 / 自动回复 / 消息管理把其他聊天文件的本机用户消息混了进来
 * （可引用编号、最后消息时间、最近消息都串聊天）。
 *
 * 修复：新增 `getSentUserMessagesForChat(avatar)`——只取当前酒馆 chatId 的本机消息；
 * AI 视野与界面读取全部切到它。本文件覆盖：
 *  - 过滤规则：avatar + chatId 双重过滤；chatId 拿不到时退化为按角色全部（不丢消息）；
 *  - 老副本（无 chatId）在严格模式下被排除；
 *  - 世界书回流端到端：条目里只出现当前聊天的用户消息编号与最后时间。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  getSentUserMessagesForChat,
  getSentUserMessagesForCharacter,
  resetSentUserMessages,
  saveSentUserMessage,
  setOutgoingChatIdForTest,
  sentUserMessages,
} from '../src/modules/messages/outgoing-store';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';
import { requestContextInject } from '../src/app/context-inject';

/** 20 位编号：0001 | 26-12-26 10:30:00 | 0001（chat-1）。 */
const MSG_CHAT1 = '00012612261030000001';
/** 20 位编号：0001 | 26-12-26 11:00:00 | 0001（chat-2）。 */
const MSG_CHAT2 = '00012612261100000001';
/** 20 位编号：0002 | 26-12-26 10:40:00 | 0002（chat-2，另一个角色）。 */
const MSG_CHAT2_B = '00022612261040000001';
/** 无 chatId 的老副本：0001 | 26-12-26 09:00:00 | 0001。 */
const MSG_LEGACY = '00012612260900000001';

function save(partial: {
  id: string;
  avatar?: string;
  chatId?: string;
  conversationName?: string;
  time: string;
  dateTime: string;
  chatCode?: string;
}): void {
  saveSentUserMessage({
    id: partial.id,
    chatCode: partial.chatCode ?? '0001',
    kind: 'private',
    conversationName: partial.conversationName ?? '遇露',
    text: `正文-${partial.id}`,
    time: partial.time,
    dateTime: partial.dateTime,
    floor: 3,
    createdAt: new Date(partial.dateTime.replace(' ', 'T')).getTime(),
    avatar: partial.avatar ?? 'char-a.png',
    chatId: partial.chatId,
  });
}

describe('getSentUserMessagesForChat：按当前聊天过滤本机用户消息', () => {
  beforeEach(() => {
    localStorage.clear();
    resetSentUserMessages();
    setOutgoingChatIdForTest(null);
  });

  afterEach(() => {
    setOutgoingChatIdForTest(null);
    resetSentUserMessages();
    localStorage.clear();
  });

  it('只取当前 chatId 的本机消息；avatar 仍然生效', () => {
    save({ id: MSG_CHAT1, chatId: 'chat-1', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    save({ id: MSG_CHAT2, chatId: 'chat-2', time: '11:00', dateTime: '2026-12-26 11:00:00' });
    save({ id: MSG_CHAT2_B, avatar: 'char-b.png', chatId: 'chat-2', time: '10:40', dateTime: '2026-12-26 10:40:00', chatCode: '0002' });

    setOutgoingChatIdForTest('chat-2');
    expect(getSentUserMessagesForChat('char-a.png').map(item => item.id)).toEqual([MSG_CHAT2]);
    expect(getSentUserMessagesForChat('char-b.png').map(item => item.id)).toEqual([MSG_CHAT2_B]);
    expect(getSentUserMessagesForChat('char-c.png')).toEqual([]);

    setOutgoingChatIdForTest('chat-1');
    expect(getSentUserMessagesForChat('char-a.png').map(item => item.id)).toEqual([MSG_CHAT1]);
    expect(getSentUserMessagesForChat('char-b.png')).toEqual([]);
  });

  it('当前聊天拿不到 chatId 时退化为按角色全部（真实酒馆里 chatId 总是存在）', () => {
    save({ id: MSG_CHAT1, chatId: 'chat-1', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    save({ id: MSG_CHAT2, chatId: 'chat-2', time: '11:00', dateTime: '2026-12-26 11:00:00' });
    setOutgoingChatIdForTest('');
    expect(getSentUserMessagesForChat('char-a.png').map(item => item.id).sort()).toEqual([MSG_CHAT1, MSG_CHAT2].sort());
    // 按角色过滤的老行为不变（对照）。
    expect(getSentUserMessagesForCharacter('char-a.png')).toHaveLength(2);
    expect(getSentUserMessagesForCharacter('char-b.png')).toHaveLength(0);
  });

  it('没有 chatId 的老副本（升级前保存）在严格模式下被排除，兜底模式下保留', () => {
    save({ id: MSG_LEGACY, chatId: undefined, time: '09:00', dateTime: '2026-12-26 09:00:00' });
    save({ id: MSG_CHAT2, chatId: 'chat-2', time: '11:00', dateTime: '2026-12-26 11:00:00' });

    setOutgoingChatIdForTest('chat-2');
    expect(getSentUserMessagesForChat('char-a.png').map(item => item.id)).toEqual([MSG_CHAT2]);
    setOutgoingChatIdForTest('');
    expect(getSentUserMessagesForChat('char-a.png').map(item => item.id).sort()).toEqual([MSG_LEGACY, MSG_CHAT2].sort());
    // 数据本身不被丢弃。
    expect(sentUserMessages).toHaveLength(2);
  });
});

describe('上下文注入端到端：注入内容只带当前聊天的本机用户消息', () => {
  let injectedValues: string[];

  beforeEach(() => {
    injectedValues = [];
  });

  afterEach(() => {
    delete (globalThis as any).SillyTavern;
    phoneStore.state = null;
    phoneStore.character = null;
    setOutgoingChatIdForTest(null);
    resetSentUserMessages();
    localStorage.clear();
  });

  function mountSillyTavern(): void {
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        chat: [{ mes: '楼层' }],
        chatId: 'chat-2',
        characterId: 0,
        characters: [{ avatar: 'char-a.png', name: '测试', data: { extensions: {} } }],
        setExtensionPrompt: (key: string, value: string) => {
          if (key === 'smallphone2_data') injectedValues.push(value);
        },
        getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
      }),
    };
    const state = createInitialCardState(null, 1_700_000_000_000);
    (state.profile.contacts as any[]).push(
      { id: 'c1', name: '遇露', nickname: '遇露', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
    );
    phoneStore.state = state as CardState;
    phoneStore.character = { avatar: 'char-a.png', name: '测试', data: { extensions: {} } } as never;
    phoneStore.ready = true;
    phoneStore.chatId = 'chat-2';
  }

  it('开新聊天（chat-2）后注入：chat-1 的用户消息编号与最后时间都不进注入内容', async () => {
    mountSillyTavern();
    save({ id: MSG_CHAT1, chatId: 'chat-1', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    save({ id: MSG_CHAT2, chatId: 'chat-2', time: '11:00', dateTime: '2026-12-26 11:00:00' });

    const result = await requestContextInject();
    expect(result.ok).toBe(true);
    expect(injectedValues.length).toBeGreaterThan(0);
    const content = injectedValues.at(-1)!;
    // 当前聊天的用户消息：可引用编号 + 最后消息时间都在。
    expect(content).toContain(`${MSG_CHAT2} 00 11:00`);
    expect(content).toContain('私聊 0001 遇露 最后 11:00');
    // 其他聊天的用户消息：编号与最后时间都不出现。
    expect(content).not.toContain(MSG_CHAT1);
    expect(content).not.toContain('最后 10:30');
  });

  it('没有本机用户消息时照常注入（不报错、不写编号）', async () => {
    mountSillyTavern();
    const result = await requestContextInject();
    expect(result.ok).toBe(true);
    expect(injectedValues.at(-1)).toContain('【可引用编号】暂无');
  });
});
