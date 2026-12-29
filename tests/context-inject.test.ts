// @vitest-environment happy-dom
/**
 * V1.9.0 上下文注入测试：废除世界书条目回流，改为 setExtensionPrompt 直接注入。
 *
 * 覆盖：
 * - 注入 key 固定 smallphone2_data，内容含当前聊天的手机数据；
 * - 切聊天后注入内容跟随新聊天（读不到数据 → 注入空态：可引用编号暂无）；
 * - 内容未变时不重复写入；
 * - 关闭注入开关时清空注入值；
 * - 安装时尽力删除旧版留在角色主世界书的「小手机2数据」条目（一次）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CONTEXT_INJECT_KEY,
  cleanupLegacyWorldbookEntry,
  disposeContextInjection,
  installContextInjection,
  requestContextInject,
  resetContextInjectCache,
} from '../src/app/context-inject';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';
import { WORLDBOOK_ENTRY_NAME } from '../src/app/worldbook-content';

interface InjectCall {
  key: string;
  value: string;
  position: number;
  depth: number;
  role: number;
}

let injectCalls: InjectCall[];
let chatId: string;
let worldBooks: Map<string, { entries: Record<string, Record<string, unknown>> }>;
let worldSaves: number;

function lastInject(): InjectCall | undefined {
  return injectCalls.at(-1);
}

function makeState(): CardState {
  const state = createInitialCardState(null, 1_700_000_000_000);
  (state.profile.contacts as any[]).push(
    { id: 'c1', name: '遇露', nickname: '遇露', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
  );
  (state.modules as any).forum = {
    posts: { p1: { id: 'p1', title: 'A的帖子', author: '遇露', time: '21:00', source: { chatId: 'chat-a', floor: 1, blockHash: 'h1' } } },
  };
  return state;
}

beforeEach(() => {
  injectCalls = [];
  chatId = 'chat-a';
  worldBooks = new Map();
  worldSaves = 0;
  localStorage.clear();
  resetContextInjectCache();
  disposeContextInjection();
  phoneStore.state = makeState();
  phoneStore.character = { avatar: 'test.png', name: '测试', data: { extensions: { world: '沐浴露' } } } as never;
  phoneStore.chatId = 'chat-a';
  phoneStore.ready = true;
  (globalThis as any).SillyTavern = {
    getContext: () => ({
      chatId,
      chat: [{ mes: '楼层正文' }],
      characterId: 0,
      characters: [{ avatar: 'test.png', name: '测试', data: { extensions: { world: '沐浴露' } } }],
      setExtensionPrompt: (key: string, value: string, position: number, depth: number, _scan?: boolean, role?: number) => {
        injectCalls.push({ key, value, position, depth, role: role ?? 0 });
      },
      getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
      loadWorldInfo: async (name: string) => {
        const book = worldBooks.get(name);
        if (!book) throw new Error(`World book not found: ${name}`);
        return JSON.parse(JSON.stringify(book));
      },
      saveWorldInfo: async (name: string, data: unknown) => {
        worldSaves += 1;
        worldBooks.set(name, JSON.parse(JSON.stringify(data)));
        return;
      },
      getWorldInfoNames: async () => [...worldBooks.keys()],
    }),
  };
});

afterEach(() => {
  disposeContextInjection();
  delete (globalThis as any).SillyTavern;
  phoneStore.state = null;
  phoneStore.character = null;
  localStorage.clear();
});

describe('V1.9.0 上下文注入（不再写世界书条目）', () => {
  it('注入 key 固定 smallphone2_data，内容含当前聊天的手机数据；IN_CHAT/system/深度来自设置', () => {
    installContextInjection();
    const last = lastInject();
    expect(last).toBeDefined();
    expect(last!.key).toBe(CONTEXT_INJECT_KEY);
    expect(last!.value).toContain('A的帖子');
    expect(last!.value).toContain('【可引用编号】');
    expect(last!.position).toBe(1); // IN_CHAT
    expect(last!.role).toBe(0); // SYSTEM
    expect(last!.depth).toBe(4); // 默认设置
    // 不再写世界书：没有 loadWorldInfo 之外的世界书保存（清理条目不存在时不写）。
    expect(worldSaves).toBe(0);
  });

  it('切聊天后注入内容跟随新聊天（读不到数据 → 注入空态）', async () => {
    installContextInjection();
    expect(lastInject()!.value).toContain('A的帖子');

    chatId = 'chat-b';
    phoneStore.chatId = 'chat-b';
    phoneStore.state = makeState();
    (phoneStore.state.modules as any).forum = { posts: {} };
    const result = requestContextInject();
    expect(result.ok).toBe(true);
    expect(lastInject()!.value).not.toContain('A的帖子');
    expect(lastInject()!.value).toContain('【可引用编号】暂无');
  });

  it('内容未变时不重复写入', () => {
    installContextInjection();
    const callsAfterInstall = injectCalls.length;
    const result = requestContextInject();
    expect(result.injected).toBe(false);
    expect(result.reason).toBe('unchanged');
    expect(injectCalls.length).toBe(callsAfterInstall);
  });

  it('关闭注入开关时清空注入值', () => {
    installContextInjection();
    expect(lastInject()!.value).not.toBe('');
    (phoneStore.state!.settings as any).worldbookSync = { enabled: false };
    const result = requestContextInject();
    expect(result.reason).toBe('disabled');
    expect(lastInject()!.value).toBe('');
  });

  it('安装时尽力删除旧版写入的「小手机2数据」世界书条目（一次）', async () => {
    worldBooks.set('沐浴露', {
      entries: {
        '0': { uid: 0, comment: '用户的设定', content: '不能动', constant: false, disable: false },
        '1': { uid: 1, comment: WORLDBOOK_ENTRY_NAME, content: '旧版回流内容', constant: true, disable: false },
      },
    });
    await cleanupLegacyWorldbookEntry();
    expect(worldSaves).toBe(1);
    const saved = worldBooks.get('沐浴露')!;
    const values = Object.values(saved.entries) as Array<Record<string, unknown>>;
    expect(values.some(item => item.comment === WORLDBOOK_ENTRY_NAME)).toBe(false);
    expect(values.some(item => item.comment === '用户的设定')).toBe(true);

    // 幂等：第二次不再写（条目已不在）。
    const savesBefore = worldSaves;
    await cleanupLegacyWorldbookEntry();
    expect(worldSaves).toBe(savesBefore);
  });
});
