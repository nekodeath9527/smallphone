// @vitest-environment happy-dom
/**
 * V0.2 补充：ChatDetail 里显示「手机本机保存的用户预发送消息」（右侧气泡、刷新后仍在、与 records 去重）。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import ChatDetail from '../src/modules/messages/ui/ChatDetail.vue';
import { resetTransientMessages, setActiveConversation } from '../src/modules/messages/service';
import { resetSentUserMessages, saveSentUserMessage } from '../src/modules/messages/outgoing-store';

let app: VueApp | null = null;

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'a', name: '遇露', nickname: '遇露', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

async function mountChat(): Promise<HTMLElement> {
  const container = document.createElement('div');
  container.id = 'chat-mount';
  document.body.appendChild(container);
  const conversation = {
    key: 'private:遇露',
    kind: 'private' as const,
    name: '遇露',
    title: '遇露',
    avatar: '',
    latest: null,
    messageCount: 0,
  };
  app = createApp(ChatDetail, { conversation });
  app.mount(container);
  await nextTick();
  return container;
}

function saveUser(id: string, text: string, time: string, dateTime: string): void {
  saveSentUserMessage({
    id,
    chatCode: '0001',
    kind: 'private',
    conversationName: '遇露',
    text,
    time,
    dateTime,
    floor: 3,
    createdAt: new Date(dateTime.replace(' ', 'T')).getTime(),
    avatar: 'char-a.png',
    chatId: 'chat-1',
  });
}

describe('ChatDetail · 用户预发送消息本机保存显示', () => {
  beforeEach(() => {
    stopStore();
    resetTransientMessages();
    resetSentUserMessages();
    setActiveConversation(null);
    freshCard();
    document.body.innerHTML = '<textarea id="send_textarea"></textarea>';
  });

  afterEach(() => {
    if (app) { app.unmount(); app = null; }
    setActiveConversation(null);
    phoneStore.state = null;
    resetTransientMessages();
    resetSentUserMessages();
  });

  it('本机保存的用户消息显示为右侧气泡（已发送），与 AI 回复按时间排序', async () => {
    (phoneStore.state!.modules as any).messages = {
      records: [{
        id: '00012612261020000001', kind: 'private', conversationName: '遇露', sender: '遇露',
        text: '你到了吗', quotedId: null, quotedIds: [], quotedSender: null, mentions: [], mentionedNames: [],
        dateTime: '2026-12-26 10:20:00', time: '10:20', floor: 1, roleCode: 1, messageType: 'text', media: null,
        chatCode: '0001', seq: '01', v20: true,
      }],
    };
    saveUser('00012612261030000001', '刚出门，马上到', '10:30', '2026-12-26 10:30:00');

    const root = await mountChat();
    const local = root.querySelectorAll<HTMLElement>('[data-sp-test="local-message"]');
    expect(local).toHaveLength(1);
    expect(local[0]!.getAttribute('data-local-status')).toBe('sent');
    expect(local[0]!.getAttribute('data-message-id')).toBe('00012612261030000001');
    expect(local[0]!.textContent).toContain('刚出门，马上到');
    expect(local[0]!.textContent).toContain('已发送');
    expect(root.querySelector('[data-sp-test="sent-local-note"]')?.textContent).toContain('小手机本机保存');
    expect(root.querySelector('[data-sp-test="recall-local"]')).toBeFalsy();

    // 排序：10:20 的 AI 回复在 10:30 的用户消息之前。
    const rows = [...root.querySelectorAll<HTMLElement>('[data-sp-test="message"], [data-sp-test="local-message"]')];
    expect(rows).toHaveLength(2);
    expect(rows[0]!.getAttribute('data-sp-test')).toBe('message');
    expect(rows[1]!.getAttribute('data-sp-test')).toBe('local-message');
    // 本机保存的用户消息不进总账。
    expect((phoneStore.state!.modules as any).messages.records).toHaveLength(1);
  });

  it('若 records 已有同编号（AI 复述转写了用户消息），以 records 为准不重复显示', async () => {
    (phoneStore.state!.modules as any).messages = {
      records: [{
        id: '00012612261030000001', kind: 'private', conversationName: '遇露', sender: '我',
        text: '刚出门，马上到', quotedId: null, quotedIds: [], quotedSender: null, mentions: [], mentionedNames: [],
        dateTime: '2026-12-26 10:30:00', time: '10:30', floor: 2, roleCode: 0, messageType: 'text', media: null,
        chatCode: '0001', seq: '00', v20: true,
      }],
    };
    saveUser('00012612261030000001', '刚出门，马上到', '10:30', '2026-12-26 10:30:00');

    const root = await mountChat();
    expect(root.querySelectorAll('[data-sp-test="message"]')).toHaveLength(1);
    expect(root.querySelectorAll('[data-sp-test="local-message"]')).toHaveLength(0);
  });
});
