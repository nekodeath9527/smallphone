import { describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import ChatDetail from '../src/modules/messages/ui/ChatDetail.vue';
import type { ConversationSummary, StoredMessage } from '../src/modules/messages/service';

/**
 * 扩展消息类型（转账 / 文件 / 链接 / 位置 / 通话 / 撤回…）在聊天页的真实渲染。
 * 这里直接挂载 ChatDetail，用 mock 掉的 service 提供记录，避免依赖酒馆环境。
 */

const { records } = vi.hoisted(() => ({ records: [] as StoredMessage[] }));

vi.mock('../src/modules/messages/service', async () => {
  const actual = await vi.importActual<typeof import('../src/modules/messages/service')>(
    '../src/modules/messages/service',
  );
  return {
    ...actual,
    getConversationRecords: () => records,
    getLocalOutgoingBubbles: () => [],
    getMessageRecords: () => records,
    markConversationRead: () => true,
    setActiveConversation: () => {},
  };
});

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  const state = {
    profile: { user: { name: '我', avatar: '' }, contacts: [], groups: [] },
    assets: { stickers: [] },
    modules: { messages: { records } },
    settings: { enabledModules: {} },
    updatedAt: 0,
  };
  return {
    ...actual,
    phoneStore: { state, activeModule: 'messages', visible: true, ready: true, error: null, saveError: null },
    scheduleSave: () => {},
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

function baseRecord(id: string, text: string): StoredMessage {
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
    dateTime: '2025-09-05 21:34:00',
    time: '21:34',
    floor: 1,
    roleCode: 1,
    messageType: 'text',
    media: null,
  };
}

const conversation: ConversationSummary = {
  key: 'private:奈奈',
  kind: 'private',
  name: '奈奈',
  title: '奈奈',
  avatar: '',
  latest: null,
  unread: 0,
  unregistered: false,
} as unknown as ConversationSummary;

async function mountChat(): Promise<{ root: HTMLElement; app: App }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(ChatDetail, { conversation });
  app.mount(host);
  await nextTick();
  await nextTick();
  return { root: host, app };
}

function seed(list: StoredMessage[]): void {
  records.length = 0;
  records.push(...list);
}

describe('ChatDetail · 扩展消息类型渲染', () => {
  it('转账渲染橙红卡片 + 金额 + 备注', async () => {
    seed([baseRecord('000125090521340001', '[转账 12.34] 奶茶钱')]);
    const { root, app } = await mountChat();
    const card = root.querySelector('[data-sp-test="kind-transfer"]');
    expect(card).not.toBeNull();
    expect(card?.getAttribute('data-amount')).toBe('12.34');
    expect(card?.textContent).toContain('¥12.34');
    expect(card?.textContent).toContain('奶茶钱');
    app.unmount();
  });

  it('已收款 / 已退回 / 通话 / 撤回 / 戳一戳 走居中窄条', async () => {
    seed([
      baseRecord('000125090521340002', '[已收款 12.34]'),
      baseRecord('000125090521340003', '[已退回 5]'),
      baseRecord('000125090521340004', '[通话 03:21] 聊了会儿'),
      baseRecord('000125090521340005', '[撤回] 说错话了'),
      baseRecord('000125090521340006', '[戳一戳]'),
    ]);
    const { root, app } = await mountChat();
    expect(root.querySelector('[data-sp-test="message-center-transfer-accepted"]')).not.toBeNull();
    expect(root.querySelector('[data-sp-test="message-center-transfer-rejected"]')).not.toBeNull();
    const call = root.querySelector('[data-sp-test="message-center-call"]');
    expect(call?.textContent).toContain('通话 3:21');
    expect(call?.textContent).toContain('聊了会儿');
    expect(root.querySelector('[data-sp-test="message-center-recalled"]')?.textContent).toContain('说错话了');
    expect(root.querySelector('[data-sp-test="message-center-poke"]')).not.toBeNull();
    app.unmount();
  });

  it('文件 / 链接 / 新闻 / 位置 / 一起听邀请 各自渲染对应卡片', async () => {
    seed([
      baseRecord('000125090521340007', '[文件 书单.txt $ 2 KB] 想买的书'),
      baseRecord('000125090521340008', '[链接 海临二中官网](https://example.com/a) 校园新闻'),
      baseRecord('000125090521340009', '[新闻 秋日祭开幕 $ 海临晚报] 现场很热闹'),
      baseRecord('00012509052134000A', '[位置 学校 $ 咖咖 $ 1.2km]'),
      baseRecord('00012509052134000B', '[一起听 晴天]'),
    ]);
    const { root, app } = await mountChat();

    const file = root.querySelector('[data-sp-test="kind-file"]');
    expect(file?.textContent).toContain('书单.txt');
    expect(file?.textContent).toContain('2 KB');

    const link = root.querySelector('[data-sp-test="kind-link"]');
    expect(link?.textContent).toContain('海临二中官网');
    expect(link?.querySelector('a')?.getAttribute('href')).toBe('https://example.com/a');
    expect(link?.querySelector('a')?.getAttribute('rel')).toContain('noopener');

    const news = root.querySelector('[data-sp-test="kind-news"]');
    expect(news?.textContent).toContain('秋日祭开幕');
    expect(news?.textContent).toContain('海临晚报');

    const location = root.querySelector('[data-sp-test="kind-location"]');
    expect(location?.textContent).toContain('学校');
    expect(location?.textContent).toContain('咖咖');
    expect(location?.textContent).toContain('1.2km');

    expect(root.querySelector('[data-sp-test="kind-listen-together"]')?.textContent).toContain('晴天');
    app.unmount();
  });

  it('普通文本仍然是普通气泡，不会被误判成卡片', async () => {
    seed([baseRecord('00012509052134000C', '今天好热啊')]);
    const { root, app } = await mountChat();
    const bubble = root.querySelector('[data-sp-test="message-text"]');
    expect(bubble?.textContent).toContain('今天好热啊');
    expect(bubble?.closest('[data-sp-test="kind-transfer"]')).toBeNull();
    app.unmount();
  });

  it('旧版未识别的方括号内容按普通文本显示，不吞内容', async () => {
    seed([baseRecord('00012509052134000D', '[随便写点什么] 正文')]);
    const { root, app } = await mountChat();
    expect(root.querySelector('[data-sp-test="message-text"]')?.textContent).toContain('[随便写点什么] 正文');
    app.unmount();
  });

  it('群聊消息仍然显示发言人名字（卡片消息也一样）', async () => {
    seed([
      {
        ...baseRecord('00012509052134000E', '[转账 30] 团费'),
        kind: 'group',
        conversationName: '高二(3)班',
        sender: '张鹏',
      },
    ]);
    const groupConversation = {
      ...conversation,
      key: 'group:高二(3)班',
      kind: 'group',
      name: '高二(3)班',
      title: '高二(3)班',
    } as unknown as ConversationSummary;
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(ChatDetail, { conversation: groupConversation });
    app.mount(host);
    await nextTick();
    await nextTick();
    expect(host.querySelector('[data-sp-test="message-sender"]')?.textContent).toBe('张鹏');
    expect(host.querySelector('[data-sp-test="kind-transfer"]')).not.toBeNull();
    app.unmount();
  });
});
