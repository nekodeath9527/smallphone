/**
 * 动态「旧版 V6.19 逐项对齐」补充测试（0.2.4）。
 *
 * 只测本次新增/补齐的能力，不改动已有 tests/dynamic.test.ts：
 * - 转发（旧版 ↻，旧版只切内存 Map，新版持久化 sharedPostIds）；
 * - 个人主页三页签 动态/相册/喜欢（旧版 tabs-container）；
 * - 关注/粉丝/获赞的 1.2k/1.2w 格式化（旧版 E 函数）；
 * - 私信入口（旧版只弹 toast，新版跳消息会话）；
 * - 历史动态只读（旧版「历史动态暂不支持回复」）；
 * - 顶部刷新按钮（旧 nav-refresh）。
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DYNAMIC_PROFILE_TABS,
  buildDynamicDiscoverViewModel,
  buildDynamicFeedViewModel,
  buildDynamicPostDetailViewModel,
  buildDynamicProfileViewModel,
  createDemoDynamicState,
  createDynamicStateEmpty,
  formatDynamicCount,
  isDynamicPostBookmarked,
  isDynamicPostShared,
  normalizeDynamicState,
  normalizeProfileTab,
  publishDynamicPost,
  toggleDynamicBookmark,
  toggleDynamicLike,
  toggleDynamicShare,
  type DynamicState,
} from '../src/modules/dynamic/view-model';

const NOW = new Date(2026, 11, 24, 18, 30, 0).getTime();
const ME = '小铃';
const initial = createDemoDynamicState(ME, NOW);
const firstPostId = initial.feedOrder[0]!;

function readView(): string {
  return readFileSync(resolve(process.cwd(), 'src/modules/dynamic/View.vue'), 'utf8');
}

describe('dynamic-extra · 转发（旧版 ↻）', () => {
  it('切换转发：记入 sharedPostIds，展示计数 ±1，不存在的帖原样返回', () => {
    const before = buildDynamicFeedViewModel(initial, { now: NOW }).posts[0]!;
    expect(before.shared).toBe(false);
    expect(before.shareCount).toBe(before.post.shares);

    const shared = toggleDynamicShare(initial, firstPostId, NOW);
    expect(shared).not.toBe(initial);
    expect(shared.sharedPostIds).toEqual([firstPostId]);
    expect(isDynamicPostShared(shared, firstPostId)).toBe(true);
    const after = buildDynamicFeedViewModel(shared, { now: NOW }).posts[0]!;
    expect(after.shared).toBe(true);
    expect(after.shareCount).toBe(before.post.shares + 1);

    const unshared = toggleDynamicShare(shared, firstPostId, NOW);
    expect(unshared.sharedPostIds).toEqual([]);
    expect(buildDynamicFeedViewModel(unshared, { now: NOW }).posts[0]!.shareCount).toBe(before.post.shares);

    expect(toggleDynamicShare(initial, 'ghost-post', NOW)).toBe(initial);
  });

  it('转发与点赞互不影响；持久化后转发状态保留', () => {
    let state = toggleDynamicShare(initial, firstPostId, NOW);
    state = toggleDynamicLike(state, initial.feedOrder[1]!, NOW);
    expect(state.sharedPostIds).toEqual([firstPostId]);
    expect(state.likedPostIds).toEqual([initial.feedOrder[1]!]);

    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(state)), { now: NOW + 1000, fallback: 'empty', userName: ME });
    expect(reloaded.sharedPostIds).toEqual([firstPostId]);
    expect(isDynamicPostShared(reloaded, firstPostId)).toBe(true);
    expect(reloaded.likedPostIds).toEqual([initial.feedOrder[1]!]);
  });

  it('旧数据没有 sharedPostIds 时安全归一化为空数组（不破坏既有字段）', () => {
    const legacy = JSON.parse(JSON.stringify(initial)) as Record<string, unknown>;
    delete legacy.sharedPostIds;
    const normalized = normalizeDynamicState(legacy, { now: NOW, fallback: 'empty', userName: ME });
    expect(normalized.sharedPostIds).toEqual([]);
    expect(normalized.feedOrder).toEqual(initial.feedOrder);
    expect(normalized.likedPostIds).toEqual(initial.likedPostIds);
  });

  it('指向已删除动态的转发引用会被归一化清掉', () => {
    const dirty = { ...initial, sharedPostIds: ['ghost-transferred', firstPostId] };
    const normalized = normalizeDynamicState(dirty, { now: NOW, fallback: 'empty', userName: ME });
    expect(normalized.sharedPostIds).toEqual([firstPostId]);
  });

  it('View 首屏与详情页都有真实的转发按钮', () => {
    const source = readView();
    expect(source).toContain("'dynamic-share-' + i");
    expect(source).toContain('data-sp-test="dynamic-detail-share"');
    expect(source).toContain("'dynamic-profile-share-' + i");
    expect(source).toContain('function toggleShare(');
    expect(source).toContain(':aria-pressed="item.shared"');
  });
});

describe('dynamic-extra · 收藏（旧版 🔖 只弹 toast）', () => {
  it('收藏/取消收藏写入 bookmarkedPostIds，可持久化，不存在的帖原样返回', () => {
    expect(isDynamicPostBookmarked(initial, firstPostId)).toBe(false);
    const bookmarked = toggleDynamicBookmark(initial, firstPostId, NOW);
    expect(bookmarked).not.toBe(initial);
    expect(bookmarked.bookmarkedPostIds).toEqual([firstPostId]);
    expect(isDynamicPostBookmarked(bookmarked, firstPostId)).toBe(true);

    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(bookmarked)), { now: NOW + 1000, fallback: 'empty', userName: ME });
    expect(reloaded.bookmarkedPostIds).toEqual([firstPostId]);

    expect(toggleDynamicBookmark(bookmarked, firstPostId, NOW).bookmarkedPostIds).toEqual([]);
    expect(toggleDynamicBookmark(initial, 'ghost-post', NOW)).toBe(initial);
  });

  it('旧数据没有 bookmarkedPostIds 时安全当空；失效引用被清理', () => {
    const legacy = JSON.parse(JSON.stringify(initial)) as Record<string, unknown>;
    delete legacy.bookmarkedPostIds;
    expect(normalizeDynamicState(legacy, { now: NOW, fallback: 'empty', userName: ME }).bookmarkedPostIds).toEqual([]);
    const dirty = { ...initial, bookmarkedPostIds: ['ghost-saved', firstPostId] };
    expect(normalizeDynamicState(dirty, { now: NOW, fallback: 'empty', userName: ME }).bookmarkedPostIds).toEqual([firstPostId]);
  });

  it('发现页「收藏」筛选只列我收藏的动态', () => {
    const bookmarked = toggleDynamicBookmark(initial, firstPostId, NOW);
    const model = buildDynamicDiscoverViewModel(bookmarked, { filter: 'bookmarked', now: NOW });
    expect(model.filter).toBe('bookmarked');
    expect(model.total).toBe(1);
    expect(model.posts[0]!.post.id).toBe(firstPostId);
    expect(model.posts[0]!.bookmarked).toBe(true);

    const none = buildDynamicDiscoverViewModel(initial, { filter: 'bookmarked', now: NOW });
    expect(none.empty).toBe(true);
  });

  it('View 首屏与详情页都有收藏按钮，发现页有收藏筛选与空态文案', () => {
    const source = readView();
    expect(source).toContain("'dynamic-bookmark-' + i");
    expect(source).toContain('data-sp-test="dynamic-detail-bookmark"');
    expect(source).toContain('function toggleBookmark(');
    expect(source).toContain('还没有收藏任何动态');
  });
});

describe('dynamic-extra · 个人主页三页签（旧版 动态/相册/喜欢）', () => {
  it('页签常量与旧版一致：posts/photos/likes', () => {
    expect(DYNAMIC_PROFILE_TABS.map(tab => tab.id)).toEqual(['posts', 'photos', 'likes']);
    expect(DYNAMIC_PROFILE_TABS.map(tab => tab.label)).toEqual(['动态', '相册', '喜欢']);
    expect(normalizeProfileTab('photos')).toBe('photos');
    expect(normalizeProfileTab('likes')).toBe('likes');
    expect(normalizeProfileTab('奇怪的值')).toBe('posts');
    expect(normalizeProfileTab(undefined)).toBe('posts');
  });

  it('相册页签只收带配图的动态；喜欢页签只收我点赞过的', () => {
    const card = { user: { name: ME, nickname: ME }, contacts: [] };
    const view = buildDynamicProfileViewModel(initial, '月月', { userName: ME, user: card.user, now: NOW });
    // 月月唯一一条演示动态带 imageDesc
    expect(view.postCount).toBe(1);
    expect(view.photoCount).toBe(1);
    expect(view.photos.every(item => item.post.imageUrl || item.post.imageDesc || item.post.imagePrompt)).toBe(true);
    expect(view.likedCount).toBe(0);
    expect(view.liked).toEqual([]);

    const liked = toggleDynamicLike(initial, firstPostId, NOW);
    const likedView = buildDynamicProfileViewModel(liked, '月月', { userName: ME, user: card.user, now: NOW });
    expect(likedView.likedCount).toBe(1);
    expect(likedView.liked[0]!.post.id).toBe(firstPostId);
    // 喜欢列表不限作者，只按我赞过
    expect(likedView.liked[0]!.liked).toBe(true);
  });

  it('没有配图的主页 photos 为空但 posts 仍在（不伪造相册内容）', () => {
    const empty = createDynamicStateEmpty(NOW);
    const published = publishDynamicPost(empty, { content: '纯文字没有配图' }, { author: ME, now: NOW });
    if (!published.ok) throw new Error(published.error);
    const view = buildDynamicProfileViewModel(published.state, ME, { userName: ME, now: NOW });
    expect(view.postCount).toBe(1);
    expect(view.photoCount).toBe(0);
    expect(view.photos).toEqual([]);
  });

  it('View 三页签是真实按钮（role=tab + aria-selected + 数据选择器）', () => {
    const source = readView();
    expect(source).toContain("'dynamic-profile-tab-' + tab.id");
    expect(source).toContain('role="tab"');
    expect(source).toContain(':aria-selected="profileTab === tab.id"');
    expect(source).toContain('function selectProfileTab(');
    expect(source).toContain('const profileTabPosts = computed(');
    expect(source).toContain('const profileTabCounts = computed');
  });

  it('空态文案按页签区分（动态/相册/喜欢三种）', () => {
    const source = readView();
    expect(source).toContain('还没有点赞过任何动态');
    expect(source).toContain('还没有配图');
    expect(source).toContain('你还没有发布过动态');
  });
});

describe('dynamic-extra · 统计数字 1.2k / 1.2w（旧版 E 函数）', () => {
  it('格式化边界正确', () => {
    expect(formatDynamicCount(0)).toBe('0');
    expect(formatDynamicCount(999)).toBe('999');
    expect(formatDynamicCount(1000)).toBe('1.0k');
    expect(formatDynamicCount(1234)).toBe('1.2k');
    expect(formatDynamicCount(9999)).toBe('10.0k');
    expect(formatDynamicCount(10000)).toBe('1.0w');
    expect(formatDynamicCount(12345)).toBe('1.2w');
    expect(formatDynamicCount('58')).toBe('58');
    expect(formatDynamicCount(-5)).toBe('0');
    expect(formatDynamicCount('abc')).toBe('0');
    expect(formatDynamicCount(null)).toBe('0');
  });

  it('View 的个人主页统计用格式化值，同时保留原始数字在 title', () => {
    const source = readView();
    expect(source).toContain('formatDynamicCount(profileView.following)');
    expect(source).toContain('formatDynamicCount(profileView.followers)');
    expect(source).toContain('formatDynamicCount(profileView.likes)');
    expect(source).toContain(':title="String(profileView.followers)"');
  });
});

describe('dynamic-extra · 私信与分享（旧版只弹 toast）', () => {
  it('isContact 标记决定私信按钮可用性', () => {
    const contacts = [{ id: 'c1', name: '月月', nickname: '月月' }];
    const withContact = buildDynamicProfileViewModel(initial, '月月', { userName: ME, contacts, now: NOW });
    expect(withContact.isContact).toBe(true);
    const withoutContact = buildDynamicProfileViewModel(initial, '月月', { userName: ME, contacts: [], now: NOW });
    expect(withoutContact.isContact).toBe(false);
    // 本人主页不显示私信入口（isSelf 优先）
    const self = buildDynamicProfileViewModel(initial, ME, { userName: ME, contacts, now: NOW });
    expect(self.isSelf).toBe(true);
  });

  it('View 用 openConversation 真正跳会话，不是只弹 toast', () => {
    const source = readView();
    expect(source).toContain('openConversation(target, \'messages\')');
    expect(source).toContain('data-sp-test="dynamic-profile-message"');
    expect(source).toContain(":disabled=\"!profileView.isContact\"");
    expect(source).toContain('function openMessage(');
  });

  it('分享用 clipboard，缺失时 toast 兜底，不访问外网', () => {
    const source = readView();
    expect(source).toContain('function shareProfile(');
    expect(source).toContain('clipboard');
    expect(source).not.toMatch(/fetch\(|axios/);
  });
});

describe('dynamic-extra · 历史动态只读（旧版「历史动态暂不支持回复」）', () => {
  function withHistoryFlag(state: DynamicState, postId: string): DynamicState {
    return { ...state, posts: { ...state.posts, [postId]: { ...state.posts[postId]!, isHistory: true } } };
  }

  it('详情视图标 readOnly，且能正常渲染历史内容', () => {
    const state = withHistoryFlag(initial, firstPostId);
    const detail = buildDynamicPostDetailViewModel(state, firstPostId, { now: NOW });
    expect(detail).not.toBeNull();
    expect(detail!.readOnly).toBe(true);
    expect(detail!.post.post.content).toBe(initial.posts[firstPostId]!.content);
    // 普通动态 readOnly 为 false
    const normal = buildDynamicPostDetailViewModel(initial, initial.feedOrder[1]!, { now: NOW });
    expect(normal!.readOnly).toBe(false);
  });

  it('View 对只读详情隐藏评论输入并显示提示', () => {
    const source = readView();
    expect(source).toContain('data-sp-test="dynamic-detail-readonly"');
    expect(source).toContain('历史动态暂不支持回复');
    expect(source).toContain("v-if=\"view === 'detail' && detailModel && !detailModel.readOnly\"");
  });
});

describe('dynamic-extra · 顶部刷新（旧 nav-refresh）', () => {
  it('View 有 dynamic-refresh 按钮与中文可访问名，且只重读本机 state', () => {
    const source = readView();
    expect(source).toContain('data-sp-test="dynamic-refresh"');
    expect(source).toContain('aria-label="刷新动态"');
    const fn = source.slice(source.indexOf('function refresh()'), source.indexOf('function refresh()') + 520);
    expect(fn).toContain('normalizeDynamicState');
    expect(fn).not.toMatch(/fetch\(|XMLHttpRequest|axios/);
  });

  it('刷新语义等价于重新归一化：内容不丢、顺序不变', () => {
    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(initial)), { now: NOW + 5000, fallback: 'empty', userName: ME });
    expect(reloaded.feedOrder).toEqual(initial.feedOrder);
    expect(Object.keys(reloaded.posts)).toHaveLength(Object.keys(initial.posts).length);
    expect(reloaded.notifications).toHaveLength(initial.notifications.length);
  });
});
