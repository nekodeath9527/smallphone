/**
 * V0.2 §7/§8 测试：保存层哨兵协议（深合并删键）+ beforeunload 拦截。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  saveCardState,
  resetPersistedSnapshot,
  UNSET_SENTINEL,
  type CardState,
} from '../src/core/card-state';
import { createInitialCardState } from '../src/core/card-state';
import { hasUnsavedChanges, phoneStore, scheduleSave, saveNow } from '../src/app/store';

interface Capture {
  body: Record<string, unknown>;
  keepalive?: boolean;
}

let captures: Capture[];

beforeEach(() => {
  captures = [];
  (globalThis as any).SillyTavern = {
    getContext: () => ({
      characterId: 0,
      characters: [{ avatar: 'test.png', name: '测试', data: { extensions: {} } }],
      getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
    }),
  };
  (globalThis as any).fetch = async (_url: string, init?: { body?: string; keepalive?: boolean }) => {
    captures.push({ body: JSON.parse(init?.body ?? '{}'), keepalive: init?.keepalive });
    return { ok: true, status: 200, statusText: 'OK', text: async () => '' };
  };
  resetPersistedSnapshot();
  const state = createInitialCardState(null, 1_700_000_000_000);
  phoneStore.state = state as CardState;
  phoneStore.character = { avatar: 'test.png', name: '测试', data: { extensions: {} } } as never;
  phoneStore.ready = true;
});

afterEach(() => {
  delete (globalThis as any).SillyTavern;
  delete (globalThis as any).fetch;
  phoneStore.state = null;
  phoneStore.character = null;
});

describe('哨兵协议（§8）', () => {
  it('首次保存不写哨兵；再次保存时被删除的对象键在请求里变成哨兵、内存保持干净值；聊天级模块一律哨兵删除', async () => {
    const state = phoneStore.state as CardState;
    // 第一次：带 floors 两个键 + lastDeleted（app-content 属于聊天级模块）。
    (state.modules as any)['app-content'] = {
      processed: [],
      floors: { 'c\u00011': { chatId: 'c', floor: 1, messageHash: 'x', blocks: [], updatedAt: 1 } },
      lastDeleted: { at: Date.now(), records: [], ignoredIds: [] },
    };
    (state.modules as any).messages = { records: [], lastDeleted: { at: Date.now(), records: [], ignoredIds: [] } };
    await saveNow();
    expect(captures).toHaveLength(1);
    const firstPayload = captures[0]!.body as any;
    // 1.8.0：app-content 与 messages 一样属于聊天文件——角色卡请求里一律哨兵删除。
    expect(firstPayload.data.extensions.smallphone.modules['app-content']).toBe(UNSET_SENTINEL);
    expect(firstPayload.data.extensions.smallphone.modules.messages).toBe(UNSET_SENTINEL);
    expect(firstPayload.data.extensions.smallphone.modules.messages.records).toBeUndefined();
    // 内存是干净状态（无哨兵）。
    expect((phoneStore.state!.modules as any)['app-content'].floors['c\u00011']).toBeDefined();
    expect((phoneStore.state!.modules as any).messages.records).toEqual([]);

    // 第二次：删掉 floors 键与 lastDeleted（普通对象键删除；消息里的 lastDeleted 不进角色卡）。
    delete (state.modules as any)['app-content'].floors;
    delete (state.modules as any)['app-content'].lastDeleted;
    delete (state.modules as any).messages.lastDeleted;
    await saveNow();
    expect(captures).toHaveLength(2);
    const secondPayload = captures[1]!.body as any;
    expect(secondPayload.data.extensions.smallphone.modules['app-content']).toBe(UNSET_SENTINEL);
    expect(secondPayload.data.extensions.smallphone.modules.messages).toBe(UNSET_SENTINEL);
    // 内存/live 对象没有哨兵污染。
    expect((phoneStore.state!.modules as any)['app-content'].floors).toBeUndefined();
    expect((phoneStore.state!.modules as any).messages.lastDeleted).toBeUndefined();
    const liveCharacter = phoneStore.character as any;
    expect(liveCharacter.data.extensions.smallphone.modules['app-content']).toBeUndefined();
    expect(liveCharacter.data.extensions.smallphone.modules.messages).toBeUndefined();
  });

  it('角色级模块（非聊天级）仍走哨兵 diff：删除的对象键在请求里变成哨兵', async () => {
    const state = phoneStore.state as CardState;
    (state.modules as any).demo = { old: { x: 1 } };
    await saveNow();
    delete (state.modules as any).demo.old;
    await saveNow();
    const payload = captures[1]!.body as any;
    expect(payload.data.extensions.smallphone.modules.demo.old).toBe(UNSET_SENTINEL);
  });

  it('数组字段整体替换不写哨兵；嵌套对象键删除在对应路径写哨兵', async () => {
    const state = phoneStore.state as CardState;
    (state.modules as any).demo = {
      list: [1, 2, 3],
      nested: { keepMe: 1, dropMe: { a: 1 }, inner: { gone: true } },
    };
    await saveNow();
    delete (state.modules as any).demo.list; // list 是对象键（其值是数组），删除键本身 → 哨兵
    delete (state.modules as any).demo.nested.dropMe;
    (state.modules as any).demo.nested.inner = {}; // inner 保留但键 gone 没了 → 哨兵
    await saveNow();
    const payload = captures[1]!.body as any;
    expect(payload.data.extensions.smallphone.modules.demo.list).toBe(UNSET_SENTINEL);
    expect(payload.data.extensions.smallphone.modules.demo.nested.dropMe).toBe(UNSET_SENTINEL);
    expect(payload.data.extensions.smallphone.modules.demo.nested.inner.gone).toBe(UNSET_SENTINEL);
    expect(payload.data.extensions.smallphone.modules.demo.nested.keepMe).toBe(1);
  });

  it('保存失败不更新快照（下次保存仍会带哨兵）', async () => {
    const state = phoneStore.state as CardState;
    (state.modules as any).demo = { old: { x: 1 } };
    await saveNow();
    delete (state.modules as any).demo.old;
    // 让下一次请求失败。
    (globalThis as any).fetch = async () => ({ ok: false, status: 500, statusText: 'boom', text: async () => 'boom' });
    // saveCardState 直接调用会抛错；saveNow 返回 false（不抛）。
    await expect(saveNow()).resolves.toBe(false);
    // 恢复成功请求。
    (globalThis as any).fetch = async (_url: string, init?: { body?: string }) => {
      captures.push({ body: JSON.parse(init?.body ?? '{}') });
      return { ok: true, status: 200, statusText: 'OK', text: async () => '' };
    };
    await saveNow();
    const payload = captures[captures.length - 1]!.body as any;
    expect(payload.data.extensions.smallphone.modules.demo.old).toBe(UNSET_SENTINEL);
  });
});

describe('beforeunload 拦截（§7）', () => {
  it('防抖挂起 → hasPendingChanges=true；保存成功后清除', async () => {
    expect(hasUnsavedChanges()).toBe(false);
    scheduleSave(10);
    expect(hasUnsavedChanges()).toBe(true);
    await new Promise(resolve => setTimeout(resolve, 120));
    expect(hasUnsavedChanges()).toBe(false);
  });

  it('卸载处理在保存成功后不再拦截（hasPendingChanges=false）', async () => {
    scheduleSave(10);
    await saveNow();
    expect(hasUnsavedChanges()).toBe(false);
  });
});
