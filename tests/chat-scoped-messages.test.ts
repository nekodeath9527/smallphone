/**
 * 1.6.0 · 消息总账改存聊天文件（chat_metadata.smallphone），不再存角色卡。
 *
 * 覆盖：
 * - 新开聊天读不到旧聊天消息；
 * - 切回旧聊天恢复旧消息；
 * - 角色卡保存请求不含 messages（用哨兵删除旧版误存 key）；
 * - 旧版角色卡 messages 的归档 + 按聊天迁移（新聊天不拿旧记录）。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  createInitialCardState,
  resetPersistedSnapshot,
  type CardState,
} from '../src/core/card-state';
import {
  initializeStore,
  phoneStore,
  saveNow,
  stopStore,
} from '../src/app/store';
import {
  LEGACY_MESSAGE_ARCHIVE_KEY,
  resetLegacyMessageArchiveMemory,
} from '../src/app/chat-state';

function record(id: string, sourceChatId?: string): Record<string, unknown> {
  return {
    id,
    kind: 'private',
    conversationName: '甲',
    sender: '甲',
    text: `消息 ${id}`,
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    dateTime: '2026-01-01 10:00:00',
    time: '10:00',
    floor: 1,
    roleCode: 1,
    messageType: 'text',
    media: null,
    ...(sourceChatId ? { sourceChatId } : {}),
  };
}

interface TestEnv {
  character: any;
  characterId: number | null;
  chatId: string;
  chat: any[];
  chatMetadata: Record<string, any>;
  metaByChat: Record<string, Record<string, any>>;
  savedChats: number;
  fetchBodies: any[];
  failChatSave: boolean;
  eventSource: {
    on: (event: string, listener: (...args: any[]) => void) => void;
    removeListener: (event: string, listener: (...args: any[]) => void) => void;
    emit: (event: string, ...args: any[]) => void;
  };
}

let env: TestEnv;

function switchChat(id: string, chat: any[] = []): void {
  env.chatId = id;
  env.chat = chat;
  env.chatMetadata = env.metaByChat[id] ?? {};
  env.metaByChat[id] = env.chatMetadata;
}

async function emitChatChanged(): Promise<void> {
  env.eventSource.emit('chat_id_changed', env.chatId);
  // onActiveCharacterChange 的回调在事件里同步调用 reloadForCharacter（首个 await 之前状态已切换）；
  // 这里留一个宏任务让任何迁移后的 saveNow 完成。
  await new Promise(resolve => setTimeout(resolve, 0));
}

function idsOf(meta: Record<string, any> | undefined): string[] {
  return (meta?.smallphone?.modules?.messages?.records ?? []).map((item: any) => item.id);
}

beforeEach(() => {
  stopStore();
  resetPersistedSnapshot();
  resetLegacyMessageArchiveMemory();
  localStorage.clear();

  phoneStore.state = null;
  phoneStore.character = null;
  phoneStore.chatId = null;
  phoneStore.ready = false;
  phoneStore.initialized = false;
  phoneStore.error = null;
  phoneStore.saveError = null;
  phoneStore.savedAt = null;
  phoneStore.saving = false;
  phoneStore.activeModule = null;
  phoneStore.activeConversation = null;

  const state = createInitialCardState(null, 1_700_000_000_000);
  const character = { avatar: 'test.png', name: '测试', data: { extensions: { smallphone: state } } };
  const listeners = new Map<string, Set<(...args: any[]) => void>>();
  env = {
    character,
    characterId: 0,
    chatId: 'chat-a',
    chat: [],
    chatMetadata: {},
    metaByChat: {},
    savedChats: 0,
    fetchBodies: [],
    failChatSave: false,
    eventSource: {
      on: (event, listener) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(listener);
      },
      removeListener: (event, listener) => {
        listeners.get(event)?.delete(listener);
      },
      emit: (event, ...args) => {
        for (const listener of [...(listeners.get(event) ?? [])]) listener(...args);
      },
    },
  };
  env.metaByChat['chat-a'] = env.chatMetadata;

  (globalThis as any).SillyTavern = {
    getContext: () => ({
      characterId: env.characterId,
      characters: [env.character],
      chatId: env.chatId,
      chat: env.chat,
      chatMetadata: env.chatMetadata,
      updateChatMetadata: (values: Record<string, any>, reset?: boolean) => {
        const next = reset ? { ...values } : { ...env.chatMetadata, ...values };
        env.chatMetadata = next;
        env.metaByChat[env.chatId] = next;
      },
      saveMetadata: async () => {
        if (env.failChatSave) throw new Error('模拟聊天文件写入失败');
        env.savedChats += 1;
      },
      eventSource: env.eventSource,
      getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
    }),
  };
  (globalThis as any).fetch = async (_url: string, init?: { body?: string }) => {
    env.fetchBodies.push(JSON.parse(init?.body ?? '{}'));
    return { ok: true, status: 200, statusText: 'OK', text: async () => '' };
  };
});

afterEach(() => {
  stopStore();
  delete (globalThis as any).SillyTavern;
  delete (globalThis as any).fetch;
  phoneStore.state = null;
  phoneStore.character = null;
  phoneStore.chatId = null;
  phoneStore.initialized = false;
  localStorage.clear();
});

describe('1.6.0 消息存聊天文件', () => {
  it('新开聊天读不到旧聊天消息；切回旧聊天恢复；角色卡保存请求不含 messages', async () => {
    await initializeStore();
    expect(phoneStore.chatId).toBe('chat-a');
    expect(phoneStore.state!.modules.messages).toEqual({ records: [] });

    (phoneStore.state!.modules.messages as any).records.push(record('rec-a', 'chat-a'));
    await expect(saveNow()).resolves.toBe(true);

    // 聊天文件头里有消息；角色卡请求里 messages 是删除哨兵，不是消息数组。
    expect(idsOf(env.metaByChat['chat-a'])).toEqual(['rec-a']);
    expect(env.savedChats).toBe(1);
    const cardPayload = env.fetchBodies.at(-1).data.extensions.smallphone;
    expect(cardPayload.modules.messages).toBe('__@@UNSET@@__');
    expect(cardPayload.modules.messages.records).toBeUndefined();
    // 角色卡 live 对象也只保留角色级模块（消息仍在 phoneStore.state 里）。
    expect(env.character.data.extensions.smallphone.modules.messages).toBeUndefined();
    expect((phoneStore.state!.modules.messages as any).records).toHaveLength(1);

    // 新聊天：没有任何 chatMetadata 消息 → 空总账，不显示旧聊天内容。
    switchChat('chat-b', []);
    await emitChatChanged();
    expect(phoneStore.chatId).toBe('chat-b');
    expect(phoneStore.state!.modules.messages).toEqual({ records: [] });
    expect(env.metaByChat['chat-b'].smallphone).toBeUndefined();

    (phoneStore.state!.modules.messages as any).records.push(record('rec-b', 'chat-b'));
    await expect(saveNow()).resolves.toBe(true);
    expect(idsOf(env.metaByChat['chat-b'])).toEqual(['rec-b']);
    expect(idsOf(env.metaByChat['chat-a'])).toEqual(['rec-a']);

    // 切回旧聊天：从旧聊天文件恢复旧消息，不会带新聊天的消息。
    switchChat('chat-a', []);
    await emitChatChanged();
    expect(phoneStore.state!.modules.messages).toEqual(env.metaByChat['chat-a'].smallphone.modules.messages);
    expect(idsOf(env.metaByChat['chat-a'])).toEqual(['rec-a']);
  });

  it('旧版角色卡 messages 先归档再按聊天迁移：当前聊天拿到匹配记录，新聊天为空，旧聊天可找回', async () => {
    const state = env.character.data.extensions.smallphone as CardState;
    state.modules.messages = {
      records: [record('rec-a', 'chat-a'), record('rec-b', 'chat-b')],
      ignoredIds: ['old-ignored'],
    };
    env.chat = [{ mes: '这里提到 rec-a 编号' }];

    await initializeStore();
    // 当前 chat-a 只迁移 sourceChatId 匹配的 rec-a；ignoredIds 一并带走。
    expect((phoneStore.state!.modules.messages as any).records.map((item: any) => item.id)).toEqual(['rec-a']);
    expect((phoneStore.state!.modules.messages as any).ignoredIds).toEqual(['old-ignored']);
    expect(idsOf(env.metaByChat['chat-a'])).toEqual(['rec-a']);
    expect(env.fetchBodies.at(-1).data.extensions.smallphone.modules.messages).toBe('__@@UNSET@@__');

    // rec-b 暂时留在本机过渡归档，等打开 chat-b 再迁移；不会出现在当前聊天/新聊天。
    const archived = JSON.parse(localStorage.getItem(LEGACY_MESSAGE_ARCHIVE_KEY) ?? '{}');
    expect(archived.byAvatar['test.png'].messages.records.map((item: any) => item.id)).toEqual(['rec-b']);

    switchChat('chat-c', []);
    await emitChatChanged();
    expect(phoneStore.state!.modules.messages).toEqual({ records: [] });

    switchChat('chat-b', [{ mes: '这里提到 rec-b 编号' }]);
    await emitChatChanged();
    expect((phoneStore.state!.modules.messages as any).records.map((item: any) => item.id)).toEqual(['rec-b']);
    expect(idsOf(env.metaByChat['chat-b'])).toEqual(['rec-b']);
    expect(localStorage.getItem(LEGACY_MESSAGE_ARCHIVE_KEY)).toBeNull();
  });

  it('聊天已经切走但状态尚未重载时，saveNow 不会把旧消息写进新聊天文件', async () => {
    await initializeStore();
    (phoneStore.state!.modules.messages as any).records.push(record('rec-a', 'chat-a'));
    await saveNow();

    // 模拟 CHAT_CHANGED 已发生、store 还没来得及 reload：env 已指向 chat-b。
    switchChat('chat-b', []);
    const savedBefore = env.savedChats;
    await expect(saveNow()).resolves.toBe(false);
    expect(env.savedChats).toBe(savedBefore);
    expect(env.metaByChat['chat-b'].smallphone).toBeUndefined();
    expect(phoneStore.saveError).toContain('聊天已切换');
  });

  it('插件先于角色就绪：无角色时也注册聊天监听，之后同一张卡开新聊天仍能清空旧消息', async () => {
    // 模拟页面刚加载：SillyTavern.getContext 可用，但当前还没选中角色。
    env.characterId = null;
    env.metaByChat['chat-a'].smallphone = {
      schemaVersion: 1,
      modules: { messages: { records: [record('rec-a', 'chat-a')] } },
      updatedAt: 1,
    };

    await initializeStore();
    expect(phoneStore.error).toContain('没有选中角色卡');
    expect(phoneStore.state).toBeNull();

    // 角色就绪 / 打开聊天：CHAT_CHANGED 应触发 store 加载，并注册好持续监听。
    env.characterId = 0;
    switchChat('chat-a', []);
    await emitChatChanged();
    expect(phoneStore.state).not.toBeNull();
    expect(phoneStore.chatId).toBe('chat-a');
    expect((phoneStore.state!.modules.messages as any).records.map((item: any) => item.id)).toEqual(['rec-a']);

    // 同一张卡开新聊天：旧监听仍在，必须清空（不能继续读到 rec-a）。
    switchChat('chat-b', []);
    await emitChatChanged();
    expect(phoneStore.chatId).toBe('chat-b');
    expect(phoneStore.state!.modules.messages).toEqual({ records: [] });
  });

  it('聊天文件保存失败时不继续保存角色卡（不发 messages 哨兵），避免删掉旧消息备份', async () => {
    await initializeStore();
    const state = phoneStore.state!;
    state.modules.messages = { records: [record('rec-a', 'chat-a')] };
    env.character.data.extensions.smallphone.modules.messages = {
      records: [record('rec-a', 'chat-a')],
    };
    const fetchBefore = env.fetchBodies.length;
    env.failChatSave = true;
    await expect(saveNow()).resolves.toBe(false);
    // 没有发出角色卡保存请求（不会用哨兵删除卡里的旧消息备份）
    expect(env.fetchBodies.length).toBe(fetchBefore);
    expect(phoneStore.saveError).toContain('模拟聊天文件写入失败');
    expect((env.character.data.extensions.smallphone.modules.messages as any).records).toHaveLength(1);
    expect((phoneStore.state!.modules.messages as any).records).toHaveLength(1);

    // 聊天文件恢复可写后重试成功：聊天文件写消息，角色卡才发哨兵清掉旧 key。
    env.failChatSave = false;
    await expect(saveNow()).resolves.toBe(true);
    expect(idsOf(env.metaByChat['chat-a'])).toEqual(['rec-a']);
    expect(env.fetchBodies.at(-1).data.extensions.smallphone.modules.messages).toBe('__@@UNSET@@__');
    expect(env.savedChats).toBe(1);
  });
});
