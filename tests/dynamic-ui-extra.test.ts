/**
 * 动态 UI 挂载冒烟测试（happy-dom 挂真实组件，点真实 data-sp-test）。
 *
 * 重点验证 F6 与本次补齐项真的可用（不是源码字符串断言）：
 * - 底栏 首页/发现/通知/我的 四项都切真实页面，「我的」进本人主页（绝不回手机首页）；
 * - 个人主页三页签 动态/相册/喜欢 真的换内容；
 * - 转发按钮点击后计数 +1 并持久化到 sharedPostIds；
 * - 关注/粉丝/获赞按 1.2k/1.2w 展示；
 * - 顶部刷新可用、历史动态详情里没有评论输入。
 */
import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { getModuleState, setModuleState } from '../src/core/card-state';
import { phoneStore, stopStore } from '../src/app/store';
import DynamicView from '../src/modules/dynamic/View.vue';
import {
  createDemoDynamicState,
  normalizeDynamicState,
  type DynamicState,
} from '../src/modules/dynamic/view-model';

const T0 = new Date(2026, 11, 24, 18, 30, 0).getTime();
const ME = '小铃';

function makeCard(dynamic?: DynamicState): CardState {
  const card = {
    modules: {},
    profile: {
      user: { id: 'u1', name: ME, nickname: ME },
      contacts: [{ id: 'c1', name: '月月', nickname: '月月' }],
      groups: [],
    },
    assets: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
  if (dynamic) setModuleState(card, 'dynamic', dynamic);
  return card;
}

describe('dynamic UI · F6 底栏 + 三页签 + 转发', () => {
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

  async function mountDynamic(initial?: DynamicState): Promise<void> {
    phoneStore.state = makeCard(initial ?? createDemoDynamicState(ME, T0));
    phoneStore.activeModule = 'dynamic';
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(DynamicView);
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
    await nextTick();
  }

  function dynamicState(): DynamicState {
    const raw = phoneStore.state ? getModuleState<unknown>(phoneStore.state, 'dynamic', undefined) : undefined;
    return normalizeDynamicState(raw, { now: T0, fallback: 'empty', userName: ME });
  }

  it('底栏四项都切真实页面；「我的」进本人主页且 activeModule 仍是 dynamic', async () => {
    await mountDynamic();
    expect(phoneStore.activeModule).toBe('dynamic');
    expect(el('[data-sp-test="dynamic-feed"]')).toBeTruthy();

    await tap('[data-sp-test="dynamic-nav-discover"]');
    expect(el('[data-sp-test="dynamic-discover-input"]')).toBeTruthy();

    await tap('[data-sp-test="dynamic-nav-notifications"]');
    expect(el('[data-sp-test="dynamic-mark-all-read"]')).toBeTruthy();
    expect(el('[data-sp-test="dynamic-notifications-empty"]') ?? el('[data-sp-test="dynamic-notification-0"]')).toBeTruthy();

    await tap('[data-sp-test="dynamic-nav-profile"]');
    expect(el('[data-sp-test="dynamic-profile"]')).toBeTruthy();
    expect(el('[data-sp-test="dynamic-profile-name"]')?.textContent).toContain(ME);
    // F6 核心：绝对不能跳回手机首页
    expect(phoneStore.activeModule).toBe('dynamic');
    expect(phoneStore.activeModule).not.toBeNull();

    await tap('[data-sp-test="dynamic-nav-home"]');
    expect(el('[data-sp-test="dynamic-feed"]')).toBeTruthy();
    expect(phoneStore.activeModule).toBe('dynamic');
  });

  it('个人主页三页签真的换内容，计数与空态正确', async () => {
    await mountDynamic();
    await tap('[data-sp-test="dynamic-nav-profile"]');
    expect(el('[data-sp-test="dynamic-profile-tab-posts"]')).toBeTruthy();
    const postsCount = host!.querySelectorAll('[data-sp-test^="dynamic-profile-post-"]').length;
    expect(postsCount).toBeGreaterThan(0);

    await tap('[data-sp-test="dynamic-profile-tab-photos"]');
    expect(el('[data-sp-test="dynamic-profile-tab-photos"]')?.getAttribute('aria-selected')).toBe('true');
    const photoCount = host!.querySelectorAll('[data-sp-test^="dynamic-profile-post-"]').length;
    // 本人演示动态带 imageDesc → 相册至少 1 条
    expect(photoCount).toBeGreaterThan(0);
    expect(photoCount).toBeLessThanOrEqual(postsCount);

    await tap('[data-sp-test="dynamic-profile-tab-likes"]');
    expect(el('[data-sp-test="dynamic-profile-empty"]')).toBeTruthy();
    expect(host!.textContent).toContain('还没有点赞过任何动态');
  });

  it('转发按钮：点击后计数 +1、按钮态变 active、持久化到 sharedPostIds', async () => {
    await mountDynamic();
    const shareBtn = el('[data-sp-test="dynamic-share-0"]');
    expect(shareBtn).toBeTruthy();
    expect(shareBtn!.getAttribute('aria-pressed')).toBe('false');
    const before = shareBtn!.textContent ?? '';

    await tap('[data-sp-test="dynamic-share-0"]');
    const after = el('[data-sp-test="dynamic-share-0"]')!;
    expect(after.getAttribute('aria-pressed')).toBe('true');
    expect(after.textContent).toContain('已转发');
    expect(after.textContent).not.toBe(before);

    const state = dynamicState();
    expect(state.sharedPostIds).toHaveLength(1);
    expect(state.sharedPostIds![0]).toBe(state.feedOrder[0]);

    // 再点一次取消
    await tap('[data-sp-test="dynamic-share-0"]');
    expect(el('[data-sp-test="dynamic-share-0"]')!.getAttribute('aria-pressed')).toBe('false');
    expect(dynamicState().sharedPostIds).toEqual([]);
  });

  it('收藏按钮：点击后变 🔖、持久化，发现页「收藏」筛选能筛出来', async () => {
    await mountDynamic();
    const bookmark = el('[data-sp-test="dynamic-bookmark-0"]');
    expect(bookmark).toBeTruthy();
    expect(bookmark!.getAttribute('aria-pressed')).toBe('false');

    await tap('[data-sp-test="dynamic-bookmark-0"]');
    expect(el('[data-sp-test="dynamic-bookmark-0"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(dynamicState().bookmarkedPostIds).toHaveLength(1);

    await tap('[data-sp-test="dynamic-nav-discover"]');
    await tap('[data-sp-test="dynamic-discover-filter-bookmarked"]');
    expect(host!.querySelectorAll('[data-sp-test^="dynamic-discover-item-"]').length).toBe(1);

    // 取消收藏后该筛选变空态
    await tap('[data-sp-test="dynamic-nav-home"]');
    await tap('[data-sp-test="dynamic-bookmark-0"]');
    expect(dynamicState().bookmarkedPostIds).toEqual([]);
    await tap('[data-sp-test="dynamic-nav-discover"]');
    await tap('[data-sp-test="dynamic-discover-filter-bookmarked"]');
    expect(el('[data-sp-test="dynamic-discover-empty"]')).toBeTruthy();
    expect(host!.textContent).toContain('还没有收藏任何动态');
  });

  it('统计数字按 1.2k/1.2w 展示，并保留原始数字在 title', async () => {
    await mountDynamic();
    await tap('[data-sp-test="dynamic-nav-profile"]');
    const followers = el('[data-sp-test="dynamic-profile-followers"]')!;
    expect(followers.textContent).toMatch(/^\d+(\.\d)?[kw]?$/);
    expect(followers.getAttribute('title')).toMatch(/^\d+$/);

    // 造一个大粉丝数，检查 w 格式
    const big = createDemoDynamicState(ME, T0);
    const profile = big.profiles[ME]!;
    profile.followers = 12345;
    profile.likes = 1234;
    await mountDynamic(big);
    await tap('[data-sp-test="dynamic-nav-profile"]');
    expect(el('[data-sp-test="dynamic-profile-followers"]')!.textContent).toBe('1.2w');
    expect(el('[data-sp-test="dynamic-profile-likes"]')!.textContent).toBe('1.2k');
  });

  it('顶部刷新可用；刷新后内容不丢', async () => {
    await mountDynamic();
    const before = host!.querySelectorAll('[data-sp-test^="dynamic-post-"]').length;
    expect(el('[data-sp-test="dynamic-refresh"]')).toBeTruthy();
    await tap('[data-sp-test="dynamic-refresh"]');
    expect(host!.querySelectorAll('[data-sp-test^="dynamic-post-"]').length).toBe(before);
    expect(el('[data-sp-test="dynamic-toast"]')?.textContent).toContain('刷新成功');
  });

  it('个人主页 hero 也有刷新按钮（旧版 profile 的 refresh-button）', async () => {
    await mountDynamic();
    await tap('[data-sp-test="dynamic-nav-profile"]');
    const heroRefresh = el('[data-sp-test="dynamic-profile-refresh"]');
    expect(heroRefresh).toBeTruthy();
    expect(heroRefresh!.getAttribute('aria-label')).toBe('刷新主页');
    await tap('[data-sp-test="dynamic-profile-refresh"]');
    // 刷新不改变 view，仍停在主页
    expect(el('[data-sp-test="dynamic-profile"]')).toBeTruthy();
    expect(el('[data-sp-test="dynamic-profile-name"]')?.textContent).toContain(ME);
  });

  it('历史动态详情只读：显示提示且没有评论输入框', async () => {
    const state = createDemoDynamicState(ME, T0);
    const firstId = state.feedOrder[0]!;
    state.posts[firstId] = { ...state.posts[firstId]!, isHistory: true };
    await mountDynamic(state);

    await tap('[data-sp-test="dynamic-post-0"]');
    expect(el('[data-sp-test="dynamic-detail"]')).toBeTruthy();
    expect(el('[data-sp-test="dynamic-detail-readonly"]')).toBeTruthy();
    expect(host!.textContent).toContain('历史动态暂不支持回复');
    expect(el('[data-sp-test="dynamic-composer"]')).toBeNull();
  });

  it('普通动态详情有评论输入框（不是一律只读）', async () => {
    await mountDynamic();
    await tap('[data-sp-test="dynamic-post-0"]');
    expect(el('[data-sp-test="dynamic-composer"]')).toBeTruthy();
    expect(el('[data-sp-test="dynamic-detail-readonly"]')).toBeNull();
  });
});
