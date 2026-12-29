// @vitest-environment happy-dom
/**
 * 消息管理组件级冒烟测试（真实挂载 View.vue）：加载更多 / 多选 / 批量删除两步确认 / 筛选清空选择。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import MessageManagerView from '../src/modules/message-manager/View.vue';

let app: VueApp | null = null;

interface FixtureRecord {
  id: string;
  kind: 'private' | 'group';
  conversationName: string;
  sender: string;
  text: string;
  dateTime: string;
  time: string;
  floor: number;
  roleCode: number;
  quotedId: null;
  quotedIds: string[];
  quotedSender: null;
  mentions: string[];
  mentionedNames: string[];
}

function makeRecord(index: number): FixtureRecord {
  const floor = (index + 1).toString(16).toUpperCase().padStart(4, '0');
  const minute = String(Math.floor(index / 60)).padStart(2, '0');
  const second = String(index % 60).padStart(2, '0');
  const id = `${floor}26122412${minute}${second}01`;
  const isPrivate = index % 2 === 0;
  return {
    id,
    kind: isPrivate ? 'private' : 'group',
    conversationName: isPrivate ? '奈奈' : '高二(3)班',
    sender: isPrivate ? '奈奈' : '张鹏',
    text: `消息正文 ${index}`,
    dateTime: `2026-12-24 12:${minute}:${second}`,
    time: `12:${minute}`,
    floor: index + 1,
    roleCode: 1,
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
  };
}

function freshCardWithMessages(count: number): FixtureRecord[] {
  const records = Array.from({ length: count }, (_, index) => makeRecord(index));
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'a', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { messages: { records, ignoredIds: [], createdAt: 0, updatedAt: 0 } },
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
  return records;
}

async function mountView(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  app = createApp(MessageManagerView);
  app.mount(container);
  await nextTick();
  return container;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

function check(el: HTMLInputElement, checked: boolean): void {
  el.checked = checked;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function messagesState(): { records: Array<{ id: string }>; ignoredIds: string[] } {
  const modules = phoneStore.state!.modules as unknown as {
    messages: { records: Array<{ id: string }>; ignoredIds: string[] };
  };
  return modules.messages;
}

describe('message manager UI: load more + batch cleanup', () => {
  beforeEach(() => {
    stopStore();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    if (app) {
      app.unmount();
      app = null;
    }
    phoneStore.state = null;
    document.body.innerHTML = '';
  });

  it('loads the latest 50 records first and shows older records with 加载更多', async () => {
    freshCardWithMessages(55);
    const root = await mountView();
    expect(root.querySelectorAll('[data-sp-test="message-manager-row"], article')).toHaveLength(50);
    expect(q(root, 'mm-count').textContent).toContain('显示 50 / 55');
    const loadMore = q<HTMLButtonElement>(root, 'mm-load-more');
    expect(loadMore.textContent).toContain('再显示 50 条');

    loadMore.click();
    await nextTick();
    expect(root.querySelectorAll('article')).toHaveLength(55);
    expect(root.querySelector('[data-sp-test="mm-load-more"]')).toBeFalsy();
    expect(q(root, 'mm-count').textContent).toContain('显示 55 / 55');
  });

  it('batch delete needs two clicks, can be cancelled, and removes only checked records with tombstones', async () => {
    freshCardWithMessages(55);
    const root = await mountView();
    const boxes = [...root.querySelectorAll<HTMLInputElement>('[data-sp-test="mm-select"]')];
    expect(boxes).toHaveLength(50);
    // 最新两条：正文 54 与 53。
    const targetIds = [boxes[0]!.getAttribute('data-message-id')!, boxes[1]!.getAttribute('data-message-id')!];
    check(boxes[0]!, true);
    check(boxes[1]!, true);
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 2 条');

    // 第一次点击只进入待确认态。
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    expect(q(root, 'mm-batch-hint').textContent).toContain('确认删除 2 条');
    expect(messagesState().records).toHaveLength(55);

    // 取消后不删除。
    q<HTMLButtonElement>(root, 'mm-batch-cancel').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="mm-batch-hint"]')).toBeFalsy();
    expect(messagesState().records).toHaveLength(55);

    // 再点两次确认：真正删除。
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    expect(messagesState().records).toHaveLength(53);
    expect(messagesState().records.map(record => record.id)).not.toContain(targetIds[0]);
    expect(messagesState().records.map(record => record.id)).not.toContain(targetIds[1]);
    expect(messagesState().ignoredIds).toEqual(targetIds);
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 0 条');
    expect(root.querySelector('[data-sp-test="mm-batch-delete"]')).toBeFalsy();
    expect(q(root, 'mm-count').textContent).toContain('显示 50 / 53');
  });

  it('select-all checks only the currently shown rows; confirming deletes them all', async () => {
    freshCardWithMessages(55);
    const root = await mountView();
    check(q<HTMLInputElement>(root, 'mm-select-all'), true);
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 50 条');

    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    // 只删已显示的 50 条，更早的 5 条保留。
    expect(messagesState().records).toHaveLength(5);
    expect(messagesState().ignoredIds).toHaveLength(50);
    expect(root.querySelectorAll('article')).toHaveLength(5);
    expect(root.querySelector('[data-sp-test="mm-load-more"]')).toBeFalsy();
    expect(q(root, 'mm-count').textContent).toContain('显示 5 / 5');
  });

  it('clears the selection when filters change so hidden rows cannot be batch-deleted by accident', async () => {
    freshCardWithMessages(55);
    const root = await mountView();
    check(root.querySelectorAll<HTMLInputElement>('[data-sp-test="mm-select"]')[0]!, true);
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 1 条');

    const search = q<HTMLInputElement>(root, 'mm-search');
    search.value = '不存在的内容xyz';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 0 条');
    expect(root.querySelector('[data-sp-test="mm-batch-delete"]')).toBeFalsy();

    // 用清除筛选按钮也会清空（当前已无选择），列表回到 50 条。
    q<HTMLButtonElement>(root, 'mm-clear-empty').click();
    await nextTick();
    expect(root.querySelectorAll('article')).toHaveLength(50);
    expect(messagesState().records).toHaveLength(55);
  });

  it('offers undo after a batch delete, needs a second click, and restores every record', async () => {
    freshCardWithMessages(55);
    const root = await mountView();
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).toBeFalsy();

    const boxes = [...root.querySelectorAll<HTMLInputElement>('[data-sp-test="mm-select"]')];
    check(boxes[0]!, true);
    check(boxes[1]!, true);
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();

    expect(messagesState().records).toHaveLength(53);
    expect(messagesState().ignoredIds).toHaveLength(2);
    const bar = q(root, 'mm-undo-bar');
    expect(q(root, 'mm-undo-count').textContent).toContain('最近删除了 2 条消息');
    expect(bar.textContent).toContain('最多 100 条');

    // 第一次点击只进入确认态，不会恢复。
    q<HTMLButtonElement>(root, 'mm-undo-delete').click();
    await nextTick();
    expect(q(root, 'mm-undo-delete').textContent).toContain('确认恢复 2 条');
    expect(messagesState().records).toHaveLength(53);

    // 取消不做任何事。
    q<HTMLButtonElement>(root, 'mm-undo-cancel').click();
    await nextTick();
    expect(messagesState().records).toHaveLength(53);

    // 再点两次：恢复，撤销条消失，提示留在页面上。
    q<HTMLButtonElement>(root, 'mm-undo-delete').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-undo-delete').click();
    await nextTick();
    expect(messagesState().records).toHaveLength(55);
    expect(messagesState().ignoredIds).toEqual([]);
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).toBeFalsy();
    expect(q(root, 'mm-undo-notice').textContent).toContain('已恢复 2 条消息');
    expect(q(root, 'mm-count').textContent).toContain('显示 50 / 55');
  });
});
