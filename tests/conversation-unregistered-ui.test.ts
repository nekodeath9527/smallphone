// @vitest-environment happy-dom
/**
 * 会话列表 UI：AI 写了角色卡里没有登记的私聊/群聊时，
 * 列表里也要出现（标「未登记」），点得进去、未读能清掉。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  getUnreadCount,
  resetTransientMessages,
  setActiveConversation,
} from '../src/modules/messages/service';
import MessagesApp from '../src/modules/messages/ui/MessagesApp.vue';

let app: VueApp | null = null;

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

async function mountApp(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  app = createApp(MessagesApp);
  app.mount(container);
  await nextTick();
  return container;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

describe('conversation list UI: AI-written conversations not in the card', () => {
  beforeEach(() => {
    stopStore();
    resetTransientMessages();
    setActiveConversation(null);
    document.body.innerHTML = '';
    freshCard();
  });

  afterEach(() => {
    if (app) {
      app.unmount();
      app = null;
    }
    setActiveConversation(null);
    phoneStore.state = null;
    document.body.innerHTML = '';
  });

  it('shows the unknown private chat with an 未登记 tag, unread badge, and opens it', async () => {
    captureAssistantMessageText('私聊：转校生·阿澈\n21:10 你好，我叫阿澈\n21:12 能借我半个抽屉吗', {
      floor: 2,
      date: '2025-09-05',
    });
    expect(getUnreadCount('private', '转校生·阿澈')).toBe(2);

    const root = await mountApp();
    const cards = [...root.querySelectorAll<HTMLElement>('[data-sp-test="conversation"]')];
    const extra = cards.find(card => card.getAttribute('data-conversation-name') === '转校生·阿澈');
    expect(extra).toBeTruthy();
    expect(extra!.textContent).toContain('未登记');
    expect(extra!.querySelector('[data-sp-test="unread-badge"]')?.textContent?.trim()).toBe('2');
    // 已登记的联系人不会被标成未登记。
    const nana = cards.find(card => card.getAttribute('data-conversation-name') === '奈奈');
    expect(nana!.textContent).not.toContain('未登记');

    extra!.click();
    await nextTick();
    await nextTick();

    expect(q(root, 'chat-title').textContent).toContain('转校生·阿澈');
    const tag = root.querySelector('[data-sp-test="chat-unregistered"]');
    expect(tag?.textContent).toContain('未登记');
    expect(root.querySelectorAll('[data-sp-test="message"]')).toHaveLength(2);
    // 打开后未读清零。
    expect(getUnreadCount('private', '转校生·阿澈')).toBe(0);
  });

  it('shows an unknown group in the list with its unread badge', async () => {
    captureAssistantMessageText('群聊：摄影社\n21:30 苏晚 今天下午外拍\n21:32 阿澈 我带三脚架', {
      floor: 2,
      date: '2025-09-05',
    });

    const root = await mountApp();
    const cards = [...root.querySelectorAll<HTMLElement>('[data-sp-test="conversation"]')];
    const group = cards.find(card => card.getAttribute('data-conversation-name') === '摄影社');
    expect(group).toBeTruthy();
    expect(group!.getAttribute('data-conversation-kind')).toBe('group');
    expect(group!.textContent).toContain('未登记');
    expect(group!.querySelector('[data-sp-test="unread-badge"]')?.textContent?.trim()).toBe('2');
    // 预览显示最近一条群消息（发言人：正文）。
    expect(group!.textContent).toContain('阿澈：我带三脚架');
  });
});
