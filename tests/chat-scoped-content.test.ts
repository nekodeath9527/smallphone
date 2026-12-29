// @vitest-environment happy-dom
/**
 * 1.8.0 · 全部内容数据按聊天文件隔离（chat_metadata.smallphone.modules）。
 *
 * 覆盖：
 * - 新开聊天读不到旧聊天的内容数据（论坛/地图等全部内容模块 + chats 注册表）；
 * - 切回旧聊天恢复该聊天自己的内容数据；
 * - 角色卡保存请求不含任何聊天级模块（全部哨兵删除），live 卡对象干净；
 * - 1.7.x 角色卡里的旧内容数据自动迁给当前聊天（一次性），角色卡哨兵删除；
 * - 聊天文件里已有数据时优先聊天文件，卡内旧副本只归档不迁移。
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
  LEGACY_CARD_CONTENT_ARCHIVE_KEY,
  LEGACY_MESSAGE_ARCHIVE_KEY,
  resetLegacyCardContentArchiveMemory,
  resetLegacyMessageArchiveMemory,
} from '../src/app/chat-state';

interface TestEnv {
  character: any;
  characterId: number | null;
  chatId: string;
  chat: any[];
  chatMetadata: Record<string, any>;
  metaByChat: Record<string, Record<string, any>>;
  savedChats: number;
  fetchBodies: any[];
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
  await new Promise(resolve => setTimeout(resolve, 0));
}

/** 聊天文件头里某模块的快照。 */
function chatModule(chatId: string, moduleKey: string): any {
  return env.metaByChat[chatId]?.smallphone?.modules?.[moduleKey];
}

beforeEach(() => {
  stopStore();
  resetPersistedSnapshot();
  resetLegacyMessageArchiveMemory();
  resetLegacyCardContentArchiveMemory();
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

describe('1.8.0 内容数据按聊天文件隔离', () => {
  it('新开聊天读不到旧聊天内容；切回恢复；角色卡保存不含聊天级模块', async () => {
    await initializeStore();
    // 当前聊天写入论坛/地图/chats 注册表。
    (phoneStore.state!.modules as any).forum = { posts: { p1: { id: 'p1', title: '聊天A的帖子' } } };
    (phoneStore.state!.modules as any).map = { snapshot: { name: '聊天A地图' } };
    (phoneStore.state!.modules as any).chats = { entries: { '0001': { chatCode: '0001', kind: 'private', name: '甲', perspective: '00', members: ['00'], createdAt: 1 } } };
    await expect(saveNow()).resolves.toBe(true);

    // 聊天文件头里有全部内容模块；角色卡请求里这些模块全是哨兵。
    expect(chatModule('chat-a', 'forum').posts.p1.title).toBe('聊天A的帖子');
    expect(chatModule('chat-a', 'map').snapshot.name).toBe('聊天A地图');
    expect(chatModule('chat-a', 'chats').entries['0001'].name).toBe('甲');
    const cardPayload = env.fetchBodies.at(-1).data.extensions.smallphone;
    for (const key of ['messages', 'chats', 'forum', 'dynamic', 'live', 'email', 'calendar', 'diary', 'browser', 'map', 'music', 'phone', 'utility', 'camera', 'app-content', 'worldbook-sync']) {
      expect(cardPayload.modules[key]).toBe('__@@UNSET@@__');
    }
    // live 角色卡对象干净（聊天级模块不在卡里）。
    const liveModules = env.character.data.extensions.smallphone.modules;
    expect(liveModules.forum).toBeUndefined();
    expect(liveModules.chats).toBeUndefined();
    // 内存 state 仍持有这些模块（供 UI 使用）。
    expect((phoneStore.state!.modules as any).forum.posts.p1.title).toBe('聊天A的帖子');

    // 新聊天：内容全空，不显示旧聊天内容。
    switchChat('chat-b', []);
    await emitChatChanged();
    expect((phoneStore.state!.modules as any).forum ?? {}).toEqual({});
    expect((phoneStore.state!.modules as any).chats ?? {}).toEqual({});
    expect(env.metaByChat['chat-b'].smallphone).toBeUndefined();

    // 新聊天写入自己的数据，互不影响。
    (phoneStore.state!.modules as any).forum = { posts: { p2: { id: 'p2', title: '聊天B的帖子' } } };
    await expect(saveNow()).resolves.toBe(true);
    expect(chatModule('chat-b', 'forum').posts.p2.title).toBe('聊天B的帖子');
    expect(chatModule('chat-a', 'forum').posts.p1.title).toBe('聊天A的帖子');

    // 切回旧聊天：恢复旧内容。
    switchChat('chat-a', []);
    await emitChatChanged();
    expect((phoneStore.state!.modules as any).forum.posts.p1.title).toBe('聊天A的帖子');
    expect((phoneStore.state!.modules as any).forum.posts.p2).toBeUndefined();
    expect((phoneStore.state!.modules as any).map.snapshot.name).toBe('聊天A地图');
  });

  it('1.8.x 卡里的旧内容数据不再迁给新聊天：归档备份、新聊天为空、角色卡哨兵删除', async () => {
    // 预置一张「1.8.x 旧卡」：角色卡里存着论坛/日历/音乐内容。
    const cardState = env.character.data.extensions.smallphone as CardState;
    (cardState.modules as any).forum = { posts: { old1: { id: 'old1', title: '旧卡论坛帖' } } };
    (cardState.modules as any).calendar = { events: [{ id: 'e1', title: '旧日程', date: '2026-12-25' }] };
    (cardState.modules as any).music = { tracks: [{ id: 't1', title: '旧收藏', artist: 'A', url: 'https://x.test/a.mp3' }] };

    await initializeStore();
    // 数据与聊天绑死：卡里的旧内容不清给当前聊天——当前聊天为空。
    expect((phoneStore.state!.modules as any).forum).toBeUndefined();
    expect((phoneStore.state!.modules as any).calendar).toBeUndefined();
    expect((phoneStore.state!.modules as any).music).toBeUndefined();
    await expect(saveNow()).resolves.toBe(true);

    // 聊天文件头没有内容模块；角色卡请求里哨兵删除。
    expect(chatModule('chat-a', 'forum')).toBeUndefined();
    const cardPayload = env.fetchBodies.at(-1).data.extensions.smallphone;
    expect(cardPayload.modules.forum).toBe('__@@UNSET@@__');
    expect(cardPayload.modules.calendar).toBe('__@@UNSET@@__');
    // 本机过渡归档留有备份（数据没丢，只是不再迁给聊天）。
    const archived = JSON.parse(localStorage.getItem(LEGACY_CARD_CONTENT_ARCHIVE_KEY) ?? '{}');
    expect(archived.byAvatar['test.png'].forum.posts.old1.title).toBe('旧卡论坛帖');

    // 任何聊天都从空白开始（不继承旧内容）。
    switchChat('chat-b', []);
    await emitChatChanged();
    expect((phoneStore.state!.modules as any).forum).toBeUndefined();
  });

  it('聊天文件里已有数据时优先聊天文件；卡内旧副本只归档不迁移', async () => {
    // 当前聊天文件里已有论坛数据。
    env.chatMetadata.smallphone = {
      schemaVersion: 1,
      modules: { forum: { posts: { chatPost: { id: 'chatPost', title: '聊天文件里的帖子' } } } },
      updatedAt: 1,
    };
    // 角色卡里也残留一份旧论坛数据（1.7.x）。
    const cardState = env.character.data.extensions.smallphone as CardState;
    (cardState.modules as any).forum = { posts: { cardPost: { id: 'cardPost', title: '卡里的帖子' } } };

    await initializeStore();
    // 聊天文件优先：显示聊天文件的数据。
    expect((phoneStore.state!.modules as any).forum.posts.chatPost.title).toBe('聊天文件里的帖子');
    expect((phoneStore.state!.modules as any).forum.posts.cardPost).toBeUndefined();
    // 卡内旧副本进归档。
    const archived = JSON.parse(localStorage.getItem(LEGACY_CARD_CONTENT_ARCHIVE_KEY) ?? '{}');
    expect(archived.byAvatar['test.png'].forum.posts.cardPost.title).toBe('卡里的帖子');
  });

  it('角色级数据（联系人/素材/设置）仍存角色卡，跨聊天共用', async () => {
    await initializeStore();
    (phoneStore.state!.profile.contacts as any[]).push({ id: 'c9', name: '跨聊天联系人', nickname: '跨聊天联系人', roleCode: 9 });
    (phoneStore.state as any).settings.apiTest = { marker: 'setting-a' };
    await expect(saveNow()).resolves.toBe(true);

    const cardPayload = env.fetchBodies.at(-1).data.extensions.smallphone;
    expect(cardPayload.profile.contacts).toHaveLength(1);
    expect(cardPayload.settings.apiTest.marker).toBe('setting-a');
    expect(cardPayload.modules.chats).toBe('__@@UNSET@@__');

    // 新聊天里联系人/设置仍在。
    switchChat('chat-b', []);
    await emitChatChanged();
    expect((phoneStore.state!.profile.contacts as any[]).some(item => item.name === '跨聊天联系人')).toBe(true);
    expect((phoneStore.state as any).settings.apiTest.marker).toBe('setting-a');
  });

  it('上下文注入跟随当前聊天：A/B 来回切聊天，注入内容始终是当前聊天的数据', async () => {
    // mock setExtensionPrompt，捕获每次注入的内容。
    const injectedValues: string[] = [];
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
        saveMetadata: async () => { env.savedChats += 1; },
        eventSource: env.eventSource,
        getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
        setExtensionPrompt: (key: string, value: string) => {
          if (key === 'smallphone2_data') injectedValues.push(value);
        },
      }),
    };

    await initializeStore();
    // 聊天 A 有自己的论坛数据。
    (phoneStore.state!.modules as any).forum = { posts: { pa: { id: 'pa', title: 'A的帖子', time: '21:00' } } };
    await expect(saveNow()).resolves.toBe(true);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(injectedValues.length).toBeGreaterThan(0);
    expect(injectedValues.at(-1)).toContain('A的帖子');

    // 切到聊天 B：注入重写为 B 的内容（B 空 → 可引用编号「暂无」）。
    switchChat('chat-b', []);
    await emitChatChanged();
    await expect(saveNow()).resolves.toBe(true);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(injectedValues.at(-1)).not.toContain('A的帖子');

    // 切回 A：注入重写回 A 的内容（数据与聊天绑死，读得到就恢复）。
    switchChat('chat-a', []);
    await emitChatChanged();
    await expect(saveNow()).resolves.toBe(true);
    await new Promise(resolve => setTimeout(resolve, 30));
    expect(injectedValues.at(-1)).toContain('A的帖子');
  });
});
