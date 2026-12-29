// @vitest-environment happy-dom
/**
 * 旧 V6.19 聊天 DOM 别名兼容测试（真实挂载 .vue）：
 * 1) ChatDetail 收到/发出消息同时带旧 .message.sent/.received、.message-content、.message-wrapper 等；
 * 2) 旧自定义 CSS 选择器实际命中并覆盖当前默认样式；
 * 3) 当前 .phone-wrapper .chat-detail .msg-bubble 规则与 --chat-* 默认值不变；
 * 4) ConversationList 的旧列表/导航/底部 tab 类别名，以及现有未读/页签交互不回归。
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  resetTransientMessages,
  setActiveConversation,
} from '../src/modules/messages/service';
import ChatDetail from '../src/modules/messages/ui/ChatDetail.vue';
import ConversationList from '../src/modules/messages/ui/ConversationList.vue';

const CSS = readFileSync(resolve(process.cwd(), 'src/styles.css'), 'utf8');
const AVATAR = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxIiBoZWlnaHQ9IjEiPjwvc3ZnPg==';
const BASE_CSS_ID = 'legacy-chat-base-css';
const OLD_CSS_ID = 'legacy-chat-user-css';
const BUBBLE_CSS_ID = 'legacy-chat-msg-bubble-css';
const TAB00_CSS_ID = 'legacy-tab00-collision-css';

let app: VueApp | null = null;

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: AVATAR, roleCode: 0 },
      contacts: [
        { id: 'a', name: '奈奈', nickname: '奈奈', avatar: AVATAR, roleCode: 1 },
        { id: 'b', name: '露露', nickname: '露露', avatar: AVATAR, roleCode: 2 },
      ],
      groups: [
        { id: 'g', name: '高二(3)班', avatar: AVATAR, mainMembers: ['{{user}}', '奈奈'], otherMembers: '', description: '', roleCode: 3 },
      ],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

function addStyle(id: string, text: string): void {
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = text;
}

function removeStyle(id: string): void {
  document.getElementById(id)?.remove();
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

function setInput(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function mountChat(): { root: HTMLElement; conversation: Record<string, unknown> } {
  const phone = document.createElement('div');
  phone.className = 'phone-wrapper sp-phone';
  const container = document.createElement('div');
  phone.appendChild(container);
  document.body.appendChild(phone);
  const conversation = {
    key: 'private:奈奈',
    kind: 'private' as const,
    name: '奈奈',
    title: '奈奈',
    avatar: AVATAR,
    latest: null,
    messageCount: 0,
  };
  app = createApp(ChatDetail, { conversation });
  app.mount(container);
  return { root: container, conversation };
}

async function mountChatWithMessages(): Promise<HTMLElement> {
  captureAssistantMessageText(
    '私聊：奈奈\n22:10 第一句\n22:12 @000225090522100001 引用回复',
    { floor: 2, date: '2025-09-05', sourceChatId: 'chat-A' },
  );
  const { root } = mountChat();
  await nextTick();
  // 手机发送一条 → 本地 outgoing 气泡（message.sent）。
  setInput(q<HTMLTextAreaElement>(root, 'message-input'), '手机发出的一条');
  await nextTick();
  q<HTMLButtonElement>(root, 'message-send').click();
  await nextTick();
  await nextTick();
  return root;
}

beforeEach(() => {
  stopStore();
  resetTransientMessages();
  setActiveConversation(null);
  freshCard();
  document.body.innerHTML = '<textarea id="send_textarea"></textarea>';
  removeStyle(BASE_CSS_ID);
  removeStyle(OLD_CSS_ID);
  removeStyle(BUBBLE_CSS_ID);
  removeStyle(TAB00_CSS_ID);
});

afterEach(() => {
  if (app) {
    app.unmount();
    app = null;
  }
  document.body.innerHTML = '';
  removeStyle(BASE_CSS_ID);
  removeStyle(OLD_CSS_ID);
  removeStyle(BUBBLE_CSS_ID);
  removeStyle(TAB00_CSS_ID);
  setActiveConversation(null);
  resetTransientMessages();
  stopStore();
  phoneStore.state = null;
});

describe('ChatDetail legacy DOM aliases', () => {
  it('incoming and outgoing messages expose old .message.sent/.received, .message-content and .msg-bubble together', async () => {
    const root = await mountChatWithMessages();
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-sp-test="message"]'));
    expect(rows).toHaveLength(2);

    const received = rows[0]!;
    const sent = q(root, 'local-message');

    expect(received.classList.contains('message')).toBe(true);
    expect(received.classList.contains('received')).toBe(true);
    expect(received.classList.contains('msg-row--in')).toBe(true);
    expect(received.querySelector('.message-wrapper')).toBeTruthy();
    const receivedBubble = received.querySelector<HTMLElement>('.msg-bubble')!;
    expect(receivedBubble.classList.contains('message-content')).toBe(true);
    expect(receivedBubble.classList.contains('sp-msg-bubble')).toBe(true);
    expect(received.querySelector('.message-time')?.classList.contains('msg-time')).toBe(true);
    expect(received.querySelector('.avatar-wrapper')?.classList.contains('sp-avatar')).toBe(true);
    expect(received.querySelector('img.avatar')?.classList.contains('sp-avatar-img')).toBe(true);

    // 第二条带 @18位编号，应同时渲染旧 quote-card/quote-body 与当前 msg-quote/sp-quote。
    const quote = rows[1]!.querySelector<HTMLElement>('.msg-quote');
    expect(quote?.classList.contains('quote-card')).toBe(true);
    expect(quote?.classList.contains('sp-quote')).toBe(true);
    expect(quote?.querySelector('.quote-body')?.classList.contains('msg-quote-text')).toBe(true);

    expect(sent.classList.contains('message')).toBe(true);
    expect(sent.classList.contains('sent')).toBe(true);
    expect(sent.classList.contains('msg-row--out')).toBe(true);
    expect(sent.querySelector('.message-wrapper')?.classList.contains('msg-stack--out')).toBe(true);
    const sentBubble = sent.querySelector<HTMLElement>('.msg-bubble')!;
    expect(sentBubble.classList.contains('message-content')).toBe(true);
    expect(sentBubble.classList.contains('msg-bubble--out')).toBe(true);
    expect(sent.querySelector('.message-time')?.classList.contains('msg-time')).toBe(true);
    expect(sent.querySelector('.avatar-wrapper')?.classList.contains('user-avatar')).toBe(true);
    expect(sent.querySelector('img.avatar')?.classList.contains('sp-avatar-img')).toBe(true);
    // 原有 data-sp-test 仍在。
    expect(root.querySelector('[data-sp-test="chat"]')).toBeTruthy();
    expect(root.querySelector('[data-sp-test="local-message"]')).toBeTruthy();
    expect(root.querySelector('[data-sp-test="chat-messages"]')).toBeTruthy();
  });

  it('chat header exposes old header-left/info/avatar/text/status/status-dot/header-icons/header-icon hooks', async () => {
    const root = await mountChatWithMessages();
    const header = root.querySelector('.chat-header')!;
    const back = q(root, 'chat-back');
    expect(back.classList.contains('header-left')).toBe(true);
    expect(header.querySelector('.chat-identity')?.classList.contains('header-info')).toBe(true);
    const avatar = header.querySelector('.header-avatar');
    expect(avatar?.classList.contains('avatar-wrapper')).toBe(true);
    expect(avatar?.classList.contains('sp-avatar')).toBe(true);
    expect(header.querySelector('.chat-identity-text')?.classList.contains('header-text')).toBe(true);
    expect(header.querySelector('.chat-online')?.classList.contains('header-status')).toBe(true);
    expect(header.querySelector('.chat-online-dot')?.classList.contains('status-dot')).toBe(true);
    expect(header.querySelector('.chat-header-icons')?.classList.contains('header-icons')).toBe(true);
    expect(header.querySelectorAll('.header-icon')).toHaveLength(2);
    // 文案/结构行为不变：仍是单行顶部栏，群聊仍显示群聊标记。
    expect(q(root, 'chat-title').textContent).toBe('奈奈');
    expect(header.querySelector('.header-status')!.textContent).toContain('在线');
  });

  it('composer old aliases hit without creating the old footer .chat-input conflict', async () => {
    const root = await mountChatWithMessages();
    const footer = root.querySelector<HTMLElement>('footer.chat-composer')!;
    expect(footer.classList.contains('chat-input')).toBe(false);
    expect(footer.classList.contains('chat-composer')).toBe(true);

    const input = q<HTMLTextAreaElement>(root, 'message-input');
    expect(input.tagName).toBe('TEXTAREA');
    expect(input.classList.contains('input-field')).toBe(true);
    expect(input.classList.contains('chat-input')).toBe(true); // 当前 textarea 原名保留
    expect(q(root, 'message-send').classList.contains('send-btn')).toBe(true);
    expect(q(root, 'message-send').classList.contains('chat-send')).toBe(true);
    expect(q(root, 'chat-plus').classList.contains('more-btn')).toBe(true);
    expect(q(root, 'chat-plus').classList.contains('chat-plus')).toBe(true);

    q<HTMLButtonElement>(root, 'chat-plus').click();
    await nextTick();
    expect(q(root, 'chat-tools').querySelector('.chat-tool-options')?.classList.contains('function-bar')).toBe(true);
    // 旧版「更多功能」的发送项：表情包 / Emoji / 语音 / 图片 / 图库 / 文件 / 转账 / 链接（+ 位置 / 一起听）。
    const toolButtons = root.querySelectorAll('.chat-tools .function-item');
    expect(toolButtons).toHaveLength(10);
    for (const hook of ['tool-stickers', 'tool-emoji', 'chat-attach-voice', 'chat-attach-image', 'chat-attach-gallery', 'chat-attach-transfer', 'chat-attach-file', 'chat-attach-location', 'chat-attach-link', 'chat-attach-listen']) {
      expect(root.querySelector(`[data-sp-test="${hook}"]`)).not.toBeNull();
    }
    q<HTMLButtonElement>(root, 'tool-stickers').click();
    await nextTick();
    expect(q(root, 'sticker-panel').classList.contains('sticker-picker')).toBe(true);
    q<HTMLButtonElement>(root, 'tool-emoji').click();
    await nextTick();
    expect(q(root, 'emoji-panel').classList.contains('emoji-picker-container')).toBe(true);
    expect(q(root, 'emoji-panel').classList.contains('emoji-grid')).toBe(true);
  });

  it('old chat CSS selectors actually match and override current bubble/time styling', async () => {
    addStyle(BASE_CSS_ID, CSS);
    addStyle(
      OLD_CSS_ID,
      [
        '.chat-detail .message.sent .message-content { background: rgb(11, 22, 33) !important; }',
        '.chat-detail .message.received .message-content { background: rgb(44, 55, 66) !important; }',
        '.chat-detail .message.sent .message-time { color: rgb(77, 88, 99) !important; }',
      ].join('\n'),
    );
    const root = await mountChatWithMessages();
    const sentBubble = root.querySelector<HTMLElement>('[data-sp-test="local-message"] .message-content')!;
    const receivedBubble = root.querySelector<HTMLElement>('[data-sp-test="message"] .message-content')!;
    const sentTime = root.querySelector<HTMLElement>('[data-sp-test="local-message"] .message-time')!;

    expect(sentBubble.matches('.chat-detail .message.sent .message-content')).toBe(true);
    expect(receivedBubble.matches('.chat-detail .message.received .message-content')).toBe(true);
    expect(sentTime.matches('.chat-detail .message.sent .message-time')).toBe(true);
    expect(getComputedStyle(sentBubble).backgroundColor).toBe('rgb(11, 22, 33)');
    expect(getComputedStyle(receivedBubble).backgroundColor).toBe('rgb(44, 55, 66)');
    expect(getComputedStyle(sentTime).color).toBe('rgb(77, 88, 99)');
  });

  it('current .msg-bubble defaults stay intact; --chat-* defaults and .phone-wrapper .chat-detail .msg-bubble still work', async () => {
    addStyle(BASE_CSS_ID, CSS);
    const root = await mountChatWithMessages();
    const sentBubble = root.querySelector<HTMLElement>('[data-sp-test="local-message"] .message-content')!;
    const receivedBubble = root.querySelector<HTMLElement>('[data-sp-test="message"] .message-content')!;

    // 旧变量默认值仍挂在 .chat-detail 上（happy-dom 不返回 stylesheet 自定义属性，这里读源码契约）。
    expect(CSS).toMatch(/\.phone-wrapper \.chat-detail \{[^}]*--chat-sent-text-color:\s*#fff/);
    expect(CSS).toMatch(/\.phone-wrapper \.chat-detail \{[^}]*--chat-received-text-color:\s*#1f2937/);
    // 没有旧 CSS 时，默认文字色仍由 .msg-bubble 规则给出（发送白、接收 #1f2937）；
    // happy-dom 不解析 var() 自定义属性，因此用样式表契约 + 真实匹配断言。
    expect(CSS).toMatch(/\.phone-wrapper \.msg-bubble \{[^}]*color:\s*var\(--chat-received-text-color, #1f2937\)/);
    expect(CSS).toMatch(/\.phone-wrapper \.msg-bubble--out \{[^}]*color:\s*var\(--chat-sent-text-color, #fff\)/);
    expect(sentBubble.matches('.phone-wrapper .chat-detail .msg-bubble')).toBe(true);
    expect(receivedBubble.matches('.phone-wrapper .chat-detail .msg-bubble')).toBe(true);

    // 既有验收式（含 .phone-wrapper .chat-detail .msg-bubble）继续命中并能覆盖背景。
    addStyle(BUBBLE_CSS_ID, '.phone-wrapper .chat-detail .msg-bubble { background: rgb(255, 214, 0) !important; }');
    expect(sentBubble.matches('.phone-wrapper .chat-detail .msg-bubble')).toBe(true);
    expect(receivedBubble.matches('.phone-wrapper .chat-detail .msg-bubble')).toBe(true);
    expect(getComputedStyle(sentBubble).backgroundColor).toBe('rgb(255, 214, 0)');
    expect(getComputedStyle(receivedBubble).backgroundColor).toBe('rgb(255, 214, 0)');
  });

  it('static compatibility CSS keeps :where defaults and documents the footer/textarea chat-input split', () => {
    expect(CSS).toContain('.phone-wrapper :where(.chat-detail .message.sent) .message-content');
    expect(CSS).toContain('.phone-wrapper :where(.chat-detail .message.received) .message-content');
    expect(CSS).toMatch(/color:\s*var\(--chat-sent-text-color, #fff\)/);
    expect(CSS).toMatch(/color:\s*var\(--chat-received-text-color, #1f2937\)/);
    expect(CSS).toContain('旧 .chat-input 是 footer');
  });
});

describe('ConversationList legacy DOM aliases', () => {
  function mountList(): HTMLElement {
    const phone = document.createElement('div');
    phone.className = 'phone-wrapper sp-phone';
    const container = document.createElement('div');
    phone.appendChild(container);
    document.body.appendChild(phone);
    app = createApp(ConversationList);
    app.mount(container);
    return container;
  }

  it('maps old list/nav/tab classes and keeps unread, all-read and tab interactions working', async () => {
    addStyle(BASE_CSS_ID, CSS);
    // 模拟原卡 00 状态栏的全局规则（旧版 shadow 内不会撞当前主文档手机）。
    addStyle(TAB00_CSS_ID, '.tab-item.active { background: rgb(58, 59, 110); color: rgb(255, 255, 255); font-weight: 700; box-shadow: 0 0 0 1px rgb(255, 0, 0); }');
    captureAssistantMessageText('私聊：奈奈\n22:10 你好呀', { floor: 2, date: '2025-09-05' });
    captureAssistantMessageText('群聊：高二(3)班\n22:11 奈奈 大家好', { floor: 3, date: '2025-09-05' });
    const root = mountList();
    await nextTick();

    expect(root.querySelector('.messages-app.sp-conversations')?.classList.contains('app-chat-container')).toBe(true);
    const header = root.querySelector<HTMLElement>('.old-header.messages-header')!;
    expect(header.classList.contains('nav-bar')).toBe(true);
    expect(q(root, 'messages-home').classList.contains('nav-left')).toBe(true);
    expect(q(root, 'messages-home').classList.contains('nav-back')).toBe(true);
    expect(header.querySelector('.header-title')?.classList.contains('nav-title')).toBe(true);
    expect(q(root, 'mark-all-read').classList.contains('nav-actions')).toBe(true);
    expect(q(root, 'mark-all-read').classList.contains('nav-btn')).toBe(true);
    expect(root.querySelector('.conversation-area')?.classList.contains('chat-list-view')).toBe(true);
    expect(root.querySelector('.conversation-scroll')?.classList.contains('chat-list')).toBe(true);

    // 2 个联系人 + 1 个群 = 3 张会话卡；奈奈与群各有一条未读。
    const cards = root.querySelectorAll<HTMLElement>('.chat-list-item');
    expect(cards).toHaveLength(3);
    expect(root.querySelectorAll('.chat-avatar')).toHaveLength(3);
    expect(root.querySelectorAll('.chat-info')).toHaveLength(3);
    expect(root.querySelectorAll('.unread-badge')).toHaveLength(2);
    expect(root.querySelectorAll('.unread-badge.chat-right')).toHaveLength(2);
    expect(root.querySelectorAll('[data-sp-test="conversation"]')).toHaveLength(3);
    expect(root.querySelectorAll('.chat-avatar.avatar-wrapper')).toHaveLength(3);

    // 底部旧 tab 类：当前激活项同时有 .tab-item--active、.bottom-tab--active 与旧 .active；
    // styles.css 用更高优先级 guard 压住原卡 00 的 `.tab-item.active` 全局规则。
    // 旧版有「消息 / 新朋友」两个 tab + 右上角独立的「偷看」入口；新版把偷看也做成页签，
    // 所以这里是 3 个（旧类名全部保留）。
    const tabs = root.querySelectorAll<HTMLElement>('.bottom-tab');
    expect(tabs).toHaveLength(3);
    expect(root.querySelector('.bottom-tabbar')?.classList.contains('bottom-tabs')).toBe(true);
    expect(root.querySelectorAll('.bottom-tab-icon')).toHaveLength(3);
    expect(root.querySelectorAll('.bottom-tab-label')).toHaveLength(3);
    expect(root.querySelectorAll('.bottom-tab--active')).toHaveLength(1);
    const activeTab = q<HTMLElement>(root, 'tab-messages');
    expect(activeTab.classList.contains('tab-item')).toBe(true);
    expect(activeTab.classList.contains('bottom-tab')).toBe(true);
    expect(activeTab.classList.contains('bottom-tab--active')).toBe(true);
    expect(activeTab.classList.contains('active')).toBe(true);
    expect(root.querySelectorAll('.tab-item.active')).toHaveLength(1);
    // 若没有 guard，上面的 00 模拟规则会把激活 tab 染成 rgb(58,59,110)。
    expect(getComputedStyle(activeTab).backgroundColor).not.toBe('rgb(58, 59, 110)');

    // 旧列表条目的 .chat-header 不添加，避免与当前聊天页 .chat-header 全局规则互撞。
    expect(root.querySelector('.chat-header')).toBeNull();

    // 全部已读后未读徽标消失，群标签出现且带 chat-right；右侧仍有 nav-actions/nav-btn。
    q<HTMLButtonElement>(root, 'mark-all-read').click();
    await nextTick();
    expect(root.querySelectorAll('.unread-badge')).toHaveLength(0);
    expect(root.querySelectorAll('.conversation-tag.chat-right')).toHaveLength(1);
    expect(root.querySelectorAll('.nav-actions.nav-btn')).toHaveLength(1);

    // 切到「新朋友」页签：旧类名（.friend-card/.chat-list-item/.chat-avatar/.chat-info）跟着保留。
    // 语义对齐旧版：这个页签只列「有私聊记录但还没加好友」的角色；本用例里奈奈已经是联系人，
    // 所以是空态（旧版同样只在 candidates 非空时出卡片）。
    q<HTMLButtonElement>(root, 'tab-friends').click();
    await nextTick();
    expect(root.querySelectorAll('.friend-card.chat-list-item')).toHaveLength(0);
    expect(q(root, 'no-new-friends')).not.toBeNull();
    expect(root.querySelectorAll('.bottom-tab--active')).toHaveLength(1);
    expect(q(root, 'tab-friends').classList.contains('bottom-tab--active')).toBe(true);
    expect(q(root, 'tab-friends').classList.contains('active')).toBe(true);
    expect(q(root, 'tab-messages').classList.contains('active')).toBe(false);

    // 有一个「没加过」的私聊对象时，新朋友页签出现卡片 + 「加好友」按钮。
    captureAssistantMessageText('私聊：转校生·阿澈\n22:20 你好', { floor: 4, date: '2025-09-05' });
    await nextTick();
    expect(root.querySelectorAll('.friend-card.chat-list-item')).toHaveLength(1);
    expect(q(root, 'add-friend')).not.toBeNull();
  });
});
