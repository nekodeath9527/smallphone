import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import MessageManagerView from '../src/modules/message-manager/View.vue';
import type { ConflictGroup } from '../src/modules/messages';

/**
 * 消息管理：统一旧消息扫描 + 冲突排序。
 * service 被 mock 掉，只验证 UI 行为（范围弹窗、扫描提示、冲突列表排序、结果提示）。
 */

const { state } = vi.hoisted(() => ({
  state: {
    records: [] as unknown[],
    conflicts: [] as ConflictGroup[],
    scanResult: null as unknown,
    scanCalls: [] as Array<Record<string, unknown>>,
    resolveResult: { ok: true, changed: 1 } as { ok: boolean; error?: string; changed: number },
    resolveCalls: [] as Array<{ key: string; ids: string[] }>,
    undo: null as null | { count: number; at: number },
  },
}));

vi.mock('../src/modules/messages', () => ({
  MAX_UNDO_RECORDS: 100,
  UNDO_WINDOW_MS: 30 * 60 * 1000,
  MIN_SCAN_FLOORS: 10,
  deleteStoredMessage: () => ({ ok: true }),
  deleteStoredMessages: () => ({ ok: true, deleted: [], failed: [] }),
  getPendingUndo: () => state.undo,
  getSentUserMessagesForChat: () => [],
  getSentUserMessagesForCharacter: () => [],
  listMessageConflicts: () => state.conflicts,
  removeSentUserMessage: () => false,
  resolveMessageConflict: (key: string, ids: string[]) => {
    state.resolveCalls.push({ key, ids });
    return state.resolveResult;
  },
  scanAssistantMessagesForPhone: (options: Record<string, unknown>) => {
    state.scanCalls.push(options);
    return state.scanResult;
  },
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

function record(id: string, text: string, sender = '奈奈') {
  return {
    id,
    kind: 'private',
    conversationName: sender,
    sender,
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
  state.conflicts.length = 0;
  state.scanResult = null;
  state.scanCalls.length = 0;
  state.resolveCalls.length = 0;
  state.resolveResult = { ok: true, changed: 1 };
  state.undo = null;
});

describe('消息管理 · 统一旧消息扫描', () => {
  it('有记录时显示扫描面板；没有冲突显示「没有同秒冲突」', async () => {
    state.records.push(record('000125090521340001', '在吗'));
    const { host, app } = await mount();
    expect(q(host, 'mm-scan-panel')).not.toBeNull();
    expect(q(host, 'mm-scan-open')).not.toBeNull();
    expect(q(host, 'mm-conflict-none')?.textContent).toContain('没有同秒冲突');
    app.unmount();
  });

  it('打开范围弹窗 → 默认最近 50 层 → 开始扫描 → 显示扫描结果', async () => {
    state.records.push(record('000125090521340001', '在吗'));
    state.scanResult = {
      scanned: 6,
      parsed: 3,
      added: 2,
      updated: 1,
      start: 1,
      end: 12,
      floorCount: 12,
      unlimited: false,
      skippedUser: 2,
      empty: false,
    };
    const { host, app } = await mount();

    q(host, 'mm-scan-open')!.click();
    await nextTick();
    expect(q(host, 'mm-scan-dialog')).not.toBeNull();
    expect((q(host, 'mm-scan-count') as HTMLInputElement).value).toBe('50');

    q(host, 'mm-scan-run')!.click();
    await nextTick();
    expect(state.scanCalls).toHaveLength(1);
    expect(state.scanCalls[0]).toEqual({ mode: 'recent', count: 50 });

    const notice = q(host, 'mm-scan-notice')?.textContent ?? '';
    expect(notice).toContain('1–12');
    expect(notice).toContain('新增 2 条');
    expect(notice).toContain('更新 1 条');
    expect(notice).toContain('已跳过 2 层用户消息');
    expect(q(host, 'mm-scan-dialog')).toBeNull();
    app.unmount();
  });

  it('「不限范围」把 mode=all 传下去', async () => {
    state.records.push(record('000125090521340001', '在吗'));
    state.scanResult = {
      scanned: 3, parsed: 0, added: 0, updated: 0,
      start: 1, end: 5, floorCount: 5, unlimited: true, skippedUser: 0, empty: false,
    };
    const { host, app } = await mount();
    q(host, 'mm-scan-open')!.click();
    await nextTick();
    (q(host, 'mm-scan-mode-all') as HTMLInputElement).click();
    await nextTick();
    q(host, 'mm-scan-run')!.click();
    await nextTick();
    expect(state.scanCalls[0]!.mode).toBe('all');
    app.unmount();
  });

  it('最小 10 层：填 3 会被抬到 10', async () => {
    state.records.push(record('000125090521340001', '在吗'));
    state.scanResult = {
      scanned: 1, parsed: 0, added: 0, updated: 0,
      start: 1, end: 10, floorCount: 10, unlimited: false, skippedUser: 0, empty: false,
    };
    const { host, app } = await mount();
    q(host, 'mm-scan-open')!.click();
    await nextTick();
    const input = q(host, 'mm-scan-count') as HTMLInputElement;
    input.value = '3';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    q(host, 'mm-scan-run')!.click();
    await nextTick();
    expect(state.scanCalls[0]!.count).toBe(10);
    app.unmount();
  });

  it('空聊天扫描 → 明确提示，不关弹窗', async () => {
    state.records.push(record('000125090521340001', '在吗'));
    state.scanResult = {
      scanned: 0, parsed: 0, added: 0, updated: 0,
      start: 0, end: -1, floorCount: 0, unlimited: false, skippedUser: 0, empty: true,
    };
    const { host, app } = await mount();
    q(host, 'mm-scan-open')!.click();
    await nextTick();
    q(host, 'mm-scan-run')!.click();
    await nextTick();
    expect(q(host, 'mm-scan-error')?.textContent).toContain('还没有楼层');
    expect(q(host, 'mm-scan-dialog')).not.toBeNull();
    app.unmount();
  });

  it('空总账时仍然给「统一旧消息」入口', async () => {
    const { host, app } = await mount();
    expect(q(host, 'mm-scan-open-empty')).not.toBeNull();
    q(host, 'mm-scan-open-empty')!.click();
    await nextTick();
    expect(q(host, 'mm-scan-dialog')).not.toBeNull();
    app.unmount();
  });
});

describe('消息管理 · 冲突检测与排序', () => {
  const A = '000125090521320001';
  const B = '000125090521320002';

  beforeEach(() => {
    state.records.push(record(A, '老猫：小猫撒花'), record(B, '遇露：在的'));
    state.conflicts.push({
      key: 'k1',
      conversationName: '遇露',
      floor: 2,
      time: '21:32:00',
      ids: [A, B],
      count: 2,
    });
  });

  it('顶部显示冲突角标与条数', async () => {
    const { host, app } = await mount();
    const badge = q(host, 'mm-conflict-badge');
    expect(badge?.textContent).toContain('1 组冲突');
    expect(badge?.textContent).toContain('2 条');
    app.unmount();
  });

  it('点角标打开冲突详情，按顺序排序把顺序传给 service', async () => {
    const { host, app } = await mount();
    q(host, 'mm-conflict-badge')!.click();
    await nextTick();
    expect(q(host, 'mm-conflict-panel')).not.toBeNull();
    const items = host.querySelectorAll('[data-sp-test="mm-conflict-item"]');
    expect(items).toHaveLength(2);
    expect(items[0]!.getAttribute('data-message-id')).toBe(A);

    q(host, 'mm-conflict-resolve')!.click();
    await nextTick();
    expect(state.resolveCalls).toEqual([{ key: 'k1', ids: [A, B] }]);
    expect(q(host, 'mm-conflict-notice')?.textContent).toContain('冲突已解决');
    expect(q(host, 'mm-conflict-panel')).toBeNull();
    app.unmount();
  });

  it('下移一条后顺序改变，再排序时按新顺序提交', async () => {
    const { host, app } = await mount();
    q(host, 'mm-conflict-badge')!.click();
    await nextTick();
    const down = host.querySelectorAll<HTMLElement>('[data-sp-test="mm-conflict-down"]');
    down[0]!.click();
    await nextTick();
    const items = host.querySelectorAll('[data-sp-test="mm-conflict-item"]');
    expect(items[0]!.getAttribute('data-message-id')).toBe(B);
    q(host, 'mm-conflict-resolve')!.click();
    await nextTick();
    expect(state.resolveCalls[0]!.ids).toEqual([B, A]);
    app.unmount();
  });

  it('排序失败时显示错误，并保留弹窗', async () => {
    state.resolveResult = { ok: false, error: '这组冲突已经不存在了。', changed: 0 };
    const { host, app } = await mount();
    q(host, 'mm-conflict-badge')!.click();
    await nextTick();
    q(host, 'mm-conflict-resolve')!.click();
    await nextTick();
    expect(q(host, 'mm-conflict-error')?.textContent).toContain('已经不存在');
    expect(q(host, 'mm-conflict-panel')).not.toBeNull();
    app.unmount();
  });

  it('关闭冲突弹窗后不再显示', async () => {
    const { host, app } = await mount();
    q(host, 'mm-conflict-badge')!.click();
    await nextTick();
    q(host, 'mm-conflict-close')!.click();
    await nextTick();
    expect(q(host, 'mm-conflict-panel')).toBeNull();
    app.unmount();
  });
});
