import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import MessageManagerView from '../src/modules/message-manager/View.vue';

/**
 * 消息管理 · 「正文卡片」视图（旧版在酒馆正文里用 ab-card 折叠卡展示手机内容块；
 * 新版在手机里看同一批块，折叠偏好沿用旧 localStorage 键）。
 */

const { state } = vi.hoisted(() => ({
  state: {
    records: [] as unknown[],
    chat: [] as unknown[],
    storage: new Map<string, string>(),
  },
}));

vi.mock('../src/modules/messages', () => ({
  MAX_UNDO_RECORDS: 100,
  UNDO_WINDOW_MS: 30 * 60 * 1000,
  MIN_SCAN_FLOORS: 10,
  deleteStoredMessage: () => ({ ok: true }),
  deleteStoredMessages: () => ({ ok: true, deleted: [], failed: [] }),
  getPendingUndo: () => null,
  getSentUserMessagesForChat: () => [],
  getSentUserMessagesForCharacter: () => [],
  listMessageConflicts: () => [],
  removeSentUserMessage: () => false,
  resolveMessageConflict: () => ({ ok: true, changed: 0 }),
  scanAssistantMessagesForPhone: () => ({
    scanned: 0, parsed: 0, added: 0, updated: 0,
    start: 0, end: -1, floorCount: 0, unlimited: false, skippedUser: 0, empty: true,
  }),
  undoLastDeletedMessages: () => ({ ok: true, restored: 0, skipped: 0 }),
}));

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  return {
    ...actual,
    phoneStore: {
      state: { modules: { messages: { records: state.records } }, profile: {}, assets: {}, settings: {} },
      activeModule: 'message-manager',
      visible: true,
      ready: true,
      error: null,
      saveError: null,
    },
    scheduleSave: () => {},
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

vi.mock('../src/platform/tavern', async () => {
  const actual = await vi.importActual<typeof import('../src/platform/tavern')>('../src/platform/tavern');
  return {
    ...actual,
    getContext: () => ({ chat: state.chat }),
    onTavernEvent: () => () => {},
    isTavernAvailable: () => false,
  };
});

function record(id: string, text: string) {
  return {
    id,
    kind: 'private',
    conversationName: '奈奈',
    sender: '奈奈',
    text,
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    dateTime: '2025-09-05 21:32:00',
    time: '21:32',
    floor: 2,
    roleCode: 1,
    messageType: 'text',
    media: null,
  };
}

async function mount() {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(MessageManagerView);
  app.mount(host);
  await nextTick();
  await nextTick();
  return { host, app };
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

beforeEach(() => {
  state.records.length = 0;
  state.chat.length = 0;
  state.records.push(record('000125090521340001', '在吗'));
  state.storage.clear();
  // happy-dom 提供 localStorage；这里清空避免跨用例串味。
  try {
    localStorage.clear();
  } catch {
    // 忽略
  }
});

describe('正文卡片视图', () => {
  it('可以从「消息总账」切到「正文卡片」，空态说明写法', async () => {
    const { host, app } = await mount();
    expect(q(host, 'mm-view-messages')?.getAttribute('aria-selected')).toBe('true');
    q(host, 'mm-view-cards')!.click();
    await nextTick();
    expect(q(host, 'mm-view-cards')?.getAttribute('aria-selected')).toBe('true');
    expect(q(host, 'mm-cards')).not.toBeNull();
    expect(q(host, 'mm-cards-empty')?.textContent).toContain('phone_module');
    app.unmount();
  });

  it('当前聊天的手机内容块渲染成折叠卡片（标题/摘要/计数）', async () => {
    state.chat.push({
      mes: [
        '正文随便写点。',
        '<phone_module type="forum">{"date":"2025年9月5日","nearby":[{"title":"猫咖开张","content":"新店打折"}],"discover":[]}</phone_module>',
        '<phone_module type="dynamic">{"posts":[{"name":"月月","content":"今天天气不错"}]}</phone_module>',
      ].join('\n'),
      is_user: false,
    });
    const { host, app } = await mount();
    q(host, 'mm-view-cards')!.click();
    await nextTick();

    const cards = host.querySelectorAll('[data-sp-test="mm-card"]');
    expect(cards).toHaveLength(2);

    const forum = cards[0] as HTMLElement;
    expect(forum.getAttribute('data-card-type')).toBe('forum');
    expect(forum.textContent).toContain('论坛');
    expect(forum.textContent).toContain('2025年9月5日');
    expect(forum.textContent).toContain('1 条');

    const dynamic = cards[1] as HTMLElement;
    expect(dynamic.getAttribute('data-card-type')).toBe('dynamic');
    expect(dynamic.textContent).toContain('动态');
    expect(dynamic.textContent).toContain('1 条');

    expect(q(host, 'mm-cards-summary')?.textContent).toContain('论坛 1');
    app.unmount();
  });

  it('默认全部收起（与旧版一致）', async () => {
    state.chat.push({ mes: '<phone_module type="forum">{"nearby":[]}</phone_module>', is_user: false });
    const { host, app } = await mount();
    q(host, 'mm-view-cards')!.click();
    await nextTick();
    const card = host.querySelector('[data-sp-test="mm-card"]') as HTMLDetailsElement;
    expect(card.open).toBe(false);
    app.unmount();
  });

  it('点开后把偏好写进旧版 localStorage 键，重新挂载仍是打开', async () => {
    state.chat.push({ mes: '<phone_module type="forum">{"nearby":[]}</phone_module>', is_user: false });
    const first = await mount();
    q(first.host, 'mm-view-cards')!.click();
    await nextTick();
    const card = first.host.querySelector('[data-sp-test="mm-card"]') as HTMLDetailsElement;
    card.open = true;
    card.dispatchEvent(new Event('toggle'));
    await nextTick();
    expect(JSON.parse(localStorage.getItem('ab-phone-v4-expand')!)).toEqual({ forum: true });
    first.app.unmount();

    // 重新挂载：偏好还在，卡片仍是打开状态。
    const second = await mount();
    q(second.host, 'mm-view-cards')!.click();
    await nextTick();
    const reopened = second.host.querySelector('[data-sp-test="mm-card"]') as HTMLDetailsElement;
    expect(reopened.open).toBe(true);
    second.app.unmount();
  });

  it('解析失败的块显示错误提示，不崩', async () => {
    state.chat.push({ mes: '<phone_module type="forum">不是合法 JSON 也不是合法 YAML: [</phone_module>', is_user: false });
    const { host, app } = await mount();
    q(host, 'mm-view-cards')!.click();
    await nextTick();
    expect(q(host, 'mm-card-error')).not.toBeNull();
    expect(q(host, 'mm-card-error')?.textContent).toContain('解析失败');
    app.unmount();
  });

  it('用户楼层里的块不会被当成正文卡片', async () => {
    state.chat.push({ mes: '<phone_module type="forum">{"nearby":[]}</phone_module>', is_user: true });
    const { host, app } = await mount();
    q(host, 'mm-view-cards')!.click();
    await nextTick();
    expect(host.querySelectorAll('[data-sp-test="mm-card"]')).toHaveLength(0);
    app.unmount();
  });

  it('「重新读取」按钮存在且可点', async () => {
    state.chat.push({ mes: '<phone_module type="forum">{"nearby":[]}</phone_module>', is_user: false });
    const { host, app } = await mount();
    q(host, 'mm-view-cards')!.click();
    await nextTick();
    const reload = q(host, 'mm-cards-reload');
    expect(reload).not.toBeNull();
    reload!.click();
    await nextTick();
    expect(host.querySelectorAll('[data-sp-test="mm-card"]')).toHaveLength(1);
    app.unmount();
  });
});
