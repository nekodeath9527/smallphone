/**
 * V0.2 世界书同步编排测试（§4.2 / §4.5）：绑书 / 建书 / 指纹跳过 / 条目重建。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  requestWorldbookSync,
  resetWorldbookSyncState,
} from '../src/app/worldbook-sync';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';
import { WORLDBOOK_BOOK_NAME, WORLDBOOK_ENTRY_NAME } from '../src/app/worldbook-content';

interface MockWorldbook {
  /** 书名 -> { entries: Record<uid, entry> } */
  books: Map<string, { entries: Record<string, Record<string, unknown>> }>;
  saves: number;
  bound: string | null;
}

let mock: MockWorldbook;
let realFetch: typeof fetch | undefined;

beforeEach(() => {
  mock = { books: new Map(), saves: 0, bound: null };
  realFetch = globalThis.fetch;
  (globalThis as any).SillyTavern = {
    getContext: () => ({
      chat: [{ mes: '楼层' }, { mes: '楼层2', is_user: false }],
      chatId: 'test-chat.jsonl',
      characterId: 0,
      characters: [{ avatar: 'test.png', name: '测试', data: { extensions: mock.bound ? { world: mock.bound } : {} } }],
      getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
      loadWorldInfo: async (name: string) => {
        const book = mock.books.get(name);
        if (!book) throw new Error(`World book not found: ${name}`);
        return JSON.parse(JSON.stringify(book));
      },
      saveWorldInfo: async (name: string, data: unknown) => {
        mock.saves += 1;
        mock.books.set(name, JSON.parse(JSON.stringify(data)));
        return;
      },
      getWorldInfoNames: async () => [...mock.books.keys()],
    }),
  };
  // 绑定走 fetch /merge-attributes：stub globalThis.fetch。
  (globalThis as any).fetch = async (_url: string, init?: { body?: string }) => {
    const body = JSON.parse(init?.body ?? '{}');
    if (body?.data?.extensions?.world) mock.bound = body.data.extensions.world;
    return { ok: true, status: 200 };
  };
  const state = createInitialCardState(null, 1_700_000_000_000);
  phoneStore.state = state as CardState;
  phoneStore.character = { avatar: 'test.png', name: '测试', data: { extensions: {} } } as never;
  phoneStore.ready = true;
});

afterEach(async () => {
  delete (globalThis as any).SillyTavern;
  if (realFetch !== undefined) globalThis.fetch = realFetch;
  phoneStore.state = null;
  phoneStore.character = null;
});

describe('世界书同步编排', () => {
  it('角色没有世界书：自动建固定名书 + 绑主书 + 写条目', async () => {
    const result = await requestWorldbookSync();
    expect(result.ok).toBe(true);
    expect(result.wrote).toBe(true);
    expect(result.bookName).toBe(WORLDBOOK_BOOK_NAME);
    expect(mock.bound).toBe(WORLDBOOK_BOOK_NAME);
    const book = mock.books.get(WORLDBOOK_BOOK_NAME)!;
    const entry = Object.values(book.entries).find(item => item.comment === WORLDBOOK_ENTRY_NAME) as Record<string, unknown>;
    expect(entry).toBeDefined();
    expect(entry.constant).toBe(true);
    expect(entry.disable).toBe(false);
    // 同步状态记住指纹与书名。
    const sync = (phoneStore.state!.modules as any)['worldbook-sync'];
    expect(sync.bookName).toBe(WORLDBOOK_BOOK_NAME);
    expect(sync.fingerprint).not.toBe('');
  });

  it('已有主书：只 upsert 自己的条目，其余条目不碰', async () => {
    // 预置一本主书，带一条用户自己的条目。
    mock.bound = '沐浴露';
    mock.books.set('沐浴露', {
      entries: {
      '0': { uid: 0, comment: '用户的设定', content: '不能动', constant: false, disable: false, key: [], position: 1, role: 0, depth: 0, order: 100 },
      },
    });
    const result = await requestWorldbookSync();
    expect(result.ok).toBe(true);
    expect(result.bookName).toBe('沐浴露');
    const book = mock.books.get('沐浴露')!;
    const userEntry = book.entries['0'] as Record<string, unknown>;
    expect(userEntry.content).toBe('不能动');
    const entry = Object.values(book.entries).find(item => item.comment === WORLDBOOK_ENTRY_NAME) as Record<string, unknown>;
    expect(entry).toBeDefined();
    expect(entry.constant).toBe(true);
  });

  it('指纹没变不重复写；条目被删自动重建', async () => {
    const first = await requestWorldbookSync();
    expect(first.wrote).toBe(true);
    const savesAfterFirst = mock.saves;
    const second = await requestWorldbookSync();
    expect(second.reason).toBe('fingerprint-unchanged');
    expect(mock.saves).toBe(savesAfterFirst);

    // 用户删掉条目 → 重建。
    const book = mock.books.get(WORLDBOOK_BOOK_NAME)!;
    for (const [uid, entry] of Object.entries(book.entries)) {
      if (entry.comment === WORLDBOOK_ENTRY_NAME) delete book.entries[uid];
    }
    const third = await requestWorldbookSync();
    expect(third.wrote).toBe(true);
    const bookAfter = mock.books.get(WORLDBOOK_BOOK_NAME)!;
    expect(Object.values(bookAfter.entries).some(item => item.comment === WORLDBOOK_ENTRY_NAME)).toBe(true);
  });

  it('设置未启用时跳过', async () => {
    (phoneStore.state!.settings as any).worldbookSync = { enabled: false };
    const result = await requestWorldbookSync();
    expect(result.reason).toBe('disabled');
    expect(mock.books.size).toBe(0);
  });

  it('状态变化（新消息入库）→ 指纹变化 → 重新写入', async () => {
    await requestWorldbookSync();
    const savesAfterFirst = mock.saves;
    // 新消息入库（records 变化）。
    (phoneStore.state!.modules as any).messages = {
      records: [
        { id: '00012509052134000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露', text: '新消息', time: '21:34', floor: 1 },
      ],
    };
    const second = await requestWorldbookSync();
    expect(second.wrote).toBe(true);
    expect(mock.saves).toBeGreaterThan(savesAfterFirst);
    // 引用列表出现新编号。
    const book = mock.books.get(WORLDBOOK_BOOK_NAME)!;
    const entry = Object.values(book.entries).find(item => item.comment === WORLDBOOK_ENTRY_NAME) as Record<string, unknown>;
    expect(String(entry.content)).toContain('00012509052134000001');
  });

  it('resetWorldbookSyncState 强制下次重写', async () => {
    await requestWorldbookSync();
    const savesAfterFirst = mock.saves;
    resetWorldbookSyncState();
    const second = await requestWorldbookSync();
    expect(second.wrote).toBe(true);
    expect(mock.saves).toBeGreaterThan(savesAfterFirst);
  });
});
