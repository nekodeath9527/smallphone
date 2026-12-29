/**
 * 论坛 UI 挂载冒烟测试（happy-dom 挂真实组件，点真实 data-sp-test）。
 *
 * 验证本次补齐的交互真的可用：
 * - 顶部刷新按钮存在且点击后不崩、不请求网络；
 * - 发帖成功后 entered 详情页（「帖子详情」标题 + 详情容器）；
 * - 跟评收起/展开按钮真的改变可见评论行；
 * - 发布按钮在标题/正文齐备前 disabled。
 */
import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { getModuleState, setModuleState } from '../src/core/card-state';
import { phoneStore, stopStore } from '../src/app/store';
import ForumView from '../src/modules/forum/View.vue';
import {
  createDemoForumState,
  normalizeForumState,
  type ForumState,
} from '../src/modules/forum/view-model';

const T0 = new Date(2026, 11, 24, 18, 30, 0).getTime();

function makeCard(forum?: ForumState): CardState {
  const card = {
    modules: {},
    profile: { user: { name: '月月', nickname: '月月' }, contacts: [] },
    assets: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
  if (forum) setModuleState(card, 'forum', forum);
  return card;
}

describe('forum UI · 刷新 / 发帖进详情 / 跟评折叠', () => {
  let app: ReturnType<typeof createApp> | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    stopStore();
    phoneStore.state = null;
    phoneStore.activeModule = null;
  });

  async function mountForum(initial?: ForumState): Promise<void> {
    phoneStore.state = makeCard(initial ?? createDemoForumState(T0));
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(ForumView);
    app.mount(host);
    await nextTick();
    await nextTick();
  }

  function el(selector: string): HTMLElement | null {
    return (host?.querySelector(selector) as HTMLElement | null) ?? null;
  }

  async function tap(selector: string): Promise<void> {
    const target = el(selector);
    expect(target, `missing ${selector}`).toBeTruthy();
    target!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
  }

  function forumState(): ForumState {
    const raw = phoneStore.state ? getModuleState<unknown>(phoneStore.state, 'forum', undefined) : undefined;
    return normalizeForumState(raw, { now: T0, fallback: 'empty' });
  }

  it('列表页有可用的刷新按钮，点击后列表仍然渲染', async () => {
    await mountForum();
    const refresh = el('[data-sp-test="forum-refresh"]');
    expect(refresh).toBeTruthy();
    expect(refresh!.getAttribute('aria-label')).toBe('刷新论坛');
    expect(el('[data-sp-test="forum-list"]')).toBeTruthy();

    await tap('[data-sp-test="forum-refresh"]');
    await nextTick();
    // 刷新后列表还在，标题仍是「论坛」
    expect(el('[data-sp-test="forum-list"]')).toBeTruthy();
    expect(host!.textContent).toContain('论坛');
    expect(el('[data-sp-test="forum-toast"]')?.textContent).toContain('已刷新');
  });

  it('详情页不显示刷新按钮（旧版 nav-right 为空）', async () => {
    await mountForum();
    await tap('[data-sp-test="forum-post-0"]');
    expect(el('[data-sp-test="forum-detail"]')).toBeTruthy();
    expect(el('[data-sp-test="forum-refresh"]')).toBeNull();
  });

  it('发帖：标题/正文未填时发布按钮 disabled，填好后可发布并直接进入详情', async () => {
    await mountForum();
    await tap('[data-sp-test="forum-publish-open"]');
    expect(el('[data-sp-test="forum-publish-modal"]')).toBeTruthy();
    expect(el('[data-sp-test="forum-submit"]')).toHaveProperty('disabled', true);

    const title = el('[data-sp-test="forum-title-input"]') as HTMLInputElement;
    const content = el('[data-sp-test="forum-content-input"]') as HTMLTextAreaElement;
    title.value = 'UI 冒烟：新帖进详情';
    title.dispatchEvent(new Event('input', { bubbles: true }));
    content.value = '这是 UI 冒烟测试的正文。';
    content.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();

    expect(el('[data-sp-test="forum-submit"]')).toHaveProperty('disabled', false);
    await tap('[data-sp-test="forum-submit"]');
    await nextTick();

    // 发布后直接进入详情页
    expect(el('[data-sp-test="forum-publish-modal"]')).toBeNull();
    expect(el('[data-sp-test="forum-detail"]')).toBeTruthy();
    expect(el('[data-sp-test="forum-detail-back"]')).toBeTruthy();
    expect(host!.textContent).toContain('帖子详情');
    expect(host!.textContent).toContain('UI 冒烟：新帖进详情');
    expect(host!.textContent).toContain('这是 UI 冒烟测试的正文。');

    // 帖子真的写进了 state，且是本人帖
    const state = forumState();
    const created = Object.values(state.posts).find(post => post.title === 'UI 冒烟：新帖进详情');
    expect(created).toBeTruthy();
    expect(created!.isOwn).toBe(true);
    expect(created!.author).toBe('月月');
  });

  it('跟评折叠：点「收起」后子评论行减少，再点「展开」恢复', async () => {
    const initial = createDemoForumState(T0);
    const catId = initial.boards.nearby.find(id => initial.posts[id]!.title.includes('猫咖'))!;
    await mountForum(initial);

    // 打开猫咖帖（nearby 第二张卡，索引 1；置顶占 0）
    const cards = host!.querySelectorAll('[data-sp-test^="forum-post-"]');
    const catCard = Array.from(cards).find(card => card.getAttribute('data-post-id') === catId);
    expect(catCard).toBeTruthy();
    catCard!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();

    const rowsBefore = host!.querySelectorAll('[data-sp-test^="forum-comment-row-"]').length;
    expect(rowsBefore).toBeGreaterThan(1);

    const toggle = host!.querySelector('[data-sp-test^="forum-thread-toggle-"]') as HTMLElement | null;
    expect(toggle).toBeTruthy();
    expect(toggle!.getAttribute('aria-expanded')).toBe('true');

    toggle!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
    const rowsCollapsed = host!.querySelectorAll('[data-sp-test^="forum-comment-row-"]').length;
    expect(rowsCollapsed).toBeLessThan(rowsBefore);

    const toggleAgain = host!.querySelector('[data-sp-test^="forum-thread-toggle-"]') as HTMLElement | null;
    expect(toggleAgain!.getAttribute('aria-expanded')).toBe('false');
    toggleAgain!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
    expect(host!.querySelectorAll('[data-sp-test^="forum-comment-row-"]').length).toBe(rowsBefore);
  });
});
