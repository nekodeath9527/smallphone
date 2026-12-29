import { describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import ChatDetail from '../src/modules/messages/ui/ChatDetail.vue';
import type { ConversationSummary, StoredMessage } from '../src/modules/messages/service';

/**
 * 「更多功能」面板里的图库 / 一起听，以及群聊不能发言时的输入栏限制。
 */

const { state } = vi.hoisted(() => ({
  state: {
    records: [] as StoredMessage[],
    sent: [] as Array<{ kind: string; name: string; text: string }>,
    contacts: [] as Array<Record<string, unknown>>,
    groups: [] as Array<Record<string, unknown>>,
    backgrounds: [] as string[],
    tracks: [] as Array<{ id: string; title: string }>,
    currentTrackId: '',
  },
}));

vi.mock('../src/modules/messages/service', async () => {
  const actual = await vi.importActual<typeof import('../src/modules/messages/service')>(
    '../src/modules/messages/service',
  );
  return {
    ...actual,
    getConversationRecords: () => state.records,
    getLocalOutgoingBubbles: () => [],
    getMessageRecords: () => state.records,
    markConversationRead: () => true,
    setActiveConversation: () => {},
    sendPhoneMessage: (kind: string, name: string, text: string) => {
      state.sent.push({ kind, name, text });
      return { ok: true, id: '0001250905213400AA' };
    },
  };
});

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  const phoneStore = {
    get state() {
      return {
        profile: {
          user: { name: '林深', nickname: '深', avatar: '' },
          contacts: state.contacts,
          groups: state.groups,
        },
        assets: { stickers: [], backgrounds: state.backgrounds, randomAvatars: [], fonts: [], music: [] },
        modules: {
          messages: { records: state.records },
          music: { tracks: state.tracks, currentTrackId: state.currentTrackId },
        },
        settings: { enabledModules: {} },
        updatedAt: 0,
      };
    },
    activeModule: 'messages',
    visible: true,
    ready: true,
    error: null,
    saveError: null,
  };
  return {
    ...actual,
    phoneStore,
    scheduleSave: () => {},
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

const privateConversation = {
  key: 'private:奈奈',
  kind: 'private',
  name: '奈奈',
  title: '奈奈',
  avatar: '',
  latest: null,
  messageCount: 0,
  unregistered: false,
} as unknown as ConversationSummary;

function groupConversation(name: string): ConversationSummary {
  return {
    key: `group:${name}`,
    kind: 'group',
    name,
    title: name,
    avatar: '',
    latest: null,
    messageCount: 0,
    unregistered: false,
  } as unknown as ConversationSummary;
}

async function mount(conversation: ConversationSummary): Promise<{ root: HTMLElement; app: App }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(ChatDetail, { conversation });
  app.mount(host);
  await nextTick();
  await nextTick();
  return { root: host, app };
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

describe('更多功能 · 图库', () => {
  it('有内置图片时列成网格，点一张就发送 [图片：描述](url)', async () => {
    state.sent.length = 0;
    state.backgrounds.length = 0;
    state.backgrounds.push('https://example.com/bg1.png', 'https://example.com/bg2.png');
    const { root, app } = await mount(privateConversation);

    q(root, 'chat-plus')!.click();
    await nextTick();
    q(root, 'chat-attach-gallery')!.click();
    await nextTick();
    expect(q(root, 'gallery-panel')).not.toBeNull();
    const items = root.querySelectorAll<HTMLElement>('[data-sp-test="gallery-item"]');
    expect(items).toHaveLength(2);

    items[0]!.click();
    await nextTick();
    expect(state.sent).toHaveLength(1);
    expect(state.sent[0]!.text).toBe('[图片：图库图片 1](https://example.com/bg1.png)');
    app.unmount();
  });

  it('没有内置图片时给出明确空态与替代做法', async () => {
    state.backgrounds.length = 0;
    const { root, app } = await mount(privateConversation);
    q(root, 'chat-plus')!.click();
    await nextTick();
    q(root, 'chat-attach-gallery')!.click();
    await nextTick();
    expect(q(root, 'gallery-empty')).not.toBeNull();
    expect(q(root, 'gallery-empty')?.textContent).toContain('图片');
    expect(root.querySelectorAll('[data-sp-test="gallery-item"]')).toHaveLength(0);
    app.unmount();
  });
});

describe('更多功能 · 一起听', () => {
  it('有正在播放的曲目时发送 [一起听 歌名]', async () => {
    state.sent.length = 0;
    state.tracks.length = 0;
    state.tracks.push({ id: 't1', title: '晴天' });
    state.currentTrackId = 't1';
    const { root, app } = await mount(privateConversation);
    q(root, 'chat-plus')!.click();
    await nextTick();
    q(root, 'chat-attach-listen')!.click();
    await nextTick();
    expect(state.sent).toHaveLength(1);
    expect(state.sent[0]!.text).toBe('[一起听 晴天]');
    app.unmount();
  });

  it('没有在播曲目时发送裸邀请 [一起听]', async () => {
    state.sent.length = 0;
    state.tracks.length = 0;
    state.currentTrackId = '';
    const { root, app } = await mount(privateConversation);
    q(root, 'chat-plus')!.click();
    await nextTick();
    q(root, 'chat-attach-listen')!.click();
    await nextTick();
    expect(state.sent[0]!.text).toBe('[一起听]');
    app.unmount();
  });
});

describe('群聊 · 不能发言时的输入栏', () => {
  it('不在重要成员里：输入框禁用、发送按钮隐藏、显示说明条', async () => {
    state.groups.length = 0;
    state.contacts.length = 0;
    state.groups.push({ name: '摄影社', mainMembers: ['张鹏', '月月'], otherMembers: '' });
    const { root, app } = await mount(groupConversation('摄影社'));

    const input = q(root, 'message-input') as HTMLTextAreaElement;
    expect(input.disabled).toBe(true);
    expect(input.getAttribute('placeholder')).toBe('你不在该群聊中，只能查看');
    expect(q(root, 'message-send')).toBeNull();
    expect(q(root, 'chat-plus')).toBeNull();
    expect(q(root, 'composer-blocked')?.textContent).toContain('你不在该群聊中，无法发言');
    app.unmount();
  });

  it('在重要成员里：输入框可用、placeholder 正常、发送按钮存在', async () => {
    state.groups.length = 0;
    state.groups.push({ name: '高二(3)班', mainMembers: ['深', '张鹏'], otherMembers: '' });
    const { root, app } = await mount(groupConversation('高二(3)班'));

    const input = q(root, 'message-input') as HTMLTextAreaElement;
    expect(input.disabled).toBe(false);
    expect(input.getAttribute('placeholder')).toBe('发送消息…');
    expect(q(root, 'message-send')).not.toBeNull();
    expect(q(root, 'composer-blocked')).toBeNull();
    // 头部状态行显示「N 位重要成员」
    expect(q(root, 'chat')?.textContent).toContain('2 位重要成员');
    app.unmount();
  });

  it('未登记的新群按可发言处理（不把 AI 新写的群锁死）', async () => {
    state.groups.length = 0;
    const { root, app } = await mount(groupConversation('转校生群'));
    const input = q(root, 'message-input') as HTMLTextAreaElement;
    expect(input.disabled).toBe(false);
    expect(q(root, 'message-send')).not.toBeNull();
    app.unmount();
  });
});
