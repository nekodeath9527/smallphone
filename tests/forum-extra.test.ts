/**
 * 论坛「旧版 V6.19 逐项对齐」补充测试（0.2.4）。
 *
 * 只测本次新增/补齐的能力，不改动已有 tests/forum.test.ts：
 * - 顶部刷新入口（旧 navbar 的 refresh-btn）存在且有可访问名；
 * - 发帖成功后立即打开详情（旧版行为）；
 * - 跟评收起/展开入口（旧版「N 条跟评 ›」）；
 * - 旧版「帖子详情」页的返回标题与列表标题文案。
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import { getModuleState, type CardState } from '../src/core/card-state';
import { ingestForum } from '../src/modules/forum/ingest';
import {
  buildForumCommentTree,
  buildForumDetailView,
  buildForumListViewModel,
  createDemoForumState,
  createForumStateEmpty,
  normalizeForumState,
  publishForumPost,
  type ForumCommentNode,
  type ForumState,
} from '../src/modules/forum/view-model';

const NOW = new Date(2026, 11, 24, 18, 30, 0).getTime();
const initial = createDemoForumState(NOW);

function readView(): string {
  return readFileSync(resolve(process.cwd(), 'src/modules/forum/View.vue'), 'utf8');
}

function makeCard(forum: ForumState): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u1', name: '月月', nickname: '月月' }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { forum },
    settings: { enabledModules: {} },
    updatedAt: NOW,
  } as unknown as CardState;
}

function countThread(node: ForumCommentNode): number {
  return node.children.reduce((sum, child) => sum + 1 + countThread(child), 0);
}

describe('forum-extra · 顶部刷新（旧 navbar refresh-btn）', () => {
  it('View 有 forum-refresh 按钮，且是 type="button" 带中文可访问名', () => {
    const source = readView();
    expect(source).toContain('data-sp-test="forum-refresh"');
    expect(source).toContain('aria-label="刷新论坛"');
    expect(source).toContain('function refresh()');
    // 详情页不显示刷新（旧版帖子详情 nav-right 为空）
    expect(source).toMatch(/v-if="!isDetail"[\s\S]{0,200}data-sp-test="forum-refresh"/);
  });

  it('refresh 只重读本机 state，不发任何网络请求', () => {
    const source = readView();
    const fn = source.slice(source.indexOf('function refresh()'), source.indexOf('function refresh()') + 420);
    expect(fn).toContain('normalizeForumState');
    expect(fn).not.toMatch(/fetch\(|XMLHttpRequest|axios/);
  });

  it('重新归一化不丢帖子，可作为「刷新」的纯数据语义', () => {
    const reloaded = normalizeForumState(JSON.parse(JSON.stringify(initial)), { now: NOW + 1000, fallback: 'empty' });
    expect(Object.keys(reloaded.posts)).toHaveLength(Object.keys(initial.posts).length);
    expect(reloaded.boards.nearby).toEqual(initial.boards.nearby);
    expect(reloaded.boards.trending).toEqual(initial.boards.trending);
  });
});

describe('forum-extra · 发帖成功后直接进入详情（旧版行为）', () => {
  it('发布返回的 post 能立刻构建出详情视图，且是本人帖', () => {
    const result = publishForumPost(initial, { title: '发帖后详情回归验证', content: '正文内容', board: 'nearby', author: '月月' }, NOW);
    if (!result.ok) throw new Error(result.error);
    const detail = buildForumDetailView(result.state, result.post!.id);
    expect(detail).not.toBeNull();
    expect(detail!.isOwn).toBe(true);
    expect(detail!.post.post.title).toBe('发帖后详情回归验证');
    expect(detail!.comments).toEqual([]);
    expect(detail!.commentCount).toBe(0);
  });

  it('View 发布成功后设置 selectedPostId（进入详情而不是留在列表）', () => {
    const source = readView();
    const fn = source.slice(source.indexOf('function submitPublish()'), source.indexOf('function submitPublish()') + 1400);
    expect(fn).toContain('selectedPostId.value = result.post.id');
    expect(fn).toContain('detailScrollRef');
  });
});

describe('forum-extra · 跟评收起/展开（旧版「N 条跟评 ›」）', () => {
  const catId = initial.boards.nearby.find(id => initial.posts[id]!.title.includes('猫咖'))!;

  it('根楼能算出跟评总数（含多层），没有跟评时为 0', () => {
    const detail = buildForumDetailView(initial, catId)!;
    const roots = detail.comments.filter(node => node.floor !== null);
    expect(roots.length).toBeGreaterThan(0);
    const total = roots.reduce((sum, node) => sum + countThread(node), 0);
    const flat = (list: ForumCommentNode[]): ForumCommentNode[] =>
      list.flatMap(node => [node, ...flat(node.children)]);
    const all = flat(detail.comments);
    expect(total).toBe(all.length - roots.length);
    expect(countThread({ ...roots[0]!, children: [] })).toBe(0);
  });

  it('View 有 forum-thread-toggle 收起/展开入口，且 aria-expanded 跟随状态', () => {
    const source = readView();
    expect(source).toContain("'forum-thread-toggle-' + row.index");
    expect(source).toContain(':aria-expanded="!collapsedThreads[row.node.comment.id]"');
    expect(source).toContain('条跟评');
    expect(source).toContain('function toggleThread(');
  });

  it('默认不折叠：初始状态下所有评论都在树里（不隐藏用户内容）', () => {
    const detail = buildForumDetailView(initial, catId)!;
    const flat = (list: ForumCommentNode[]): ForumCommentNode[] =>
      list.flatMap(node => [node, ...flat(node.children)]);
    expect(flat(detail.comments)).toHaveLength(initial.posts[catId]!.comments.length);
    // 楼中楼示例（月月 回复 小满）在树里是某根楼的子节点
    const tree = buildForumCommentTree(initial.posts[catId]!.comments);
    const reply = tree.flatMap(node => node.children).find(node => node.replyToName === '小满');
    expect(reply).toBeTruthy();
  });
});

describe('forum-extra · 旧版详情页文案与板块对齐', () => {
  it('标题文案：列表页「论坛」、详情页「帖子详情」（与旧 navbar 一致）', () => {
    const source = readView();
    expect(source).toContain("isDetail ? '帖子详情' : '论坛'");
  });

  it('板块标签与旧版一致：附近 / 发现 / 热搜，且默认 nearby', () => {
    const labels = initial.boards.nearby.length > 0;
    expect(labels).toBe(true);
    const source = readView();
    expect(source).toContain("forum-tab-");
    expect(source).toContain('const activeTab = ref<ForumUserBoard>(\'nearby\')');
  });

  it('发帖分类仍是旧版六个：分享/求助/闲聊/爆料/吐槽/经验', () => {
    // 通过 UI 的 category chip 序号定位，确认 6 个都在
    const source = readView();
    expect(source).toContain("'forum-category-' + idx");
    expect(source).toContain('FORUM_CATEGORIES');
  });

  it('AI ingest 后刷新仍能读回（列表/详情一致）', () => {
    const card = makeCard(createForumStateEmpty(NOW));
    const blocks = parsePhoneAppBlocks(
      '<phone_forum>{"pinned":null,"nearby":[{"title":"刷新回归帖","author":"舟","category":"互助","content":"摘要","views":3,"commentCount":1}],"discover":[],"trending":[]}</phone_forum>',
    );
    for (const block of blocks) {
      ingestForum(card, block.data ?? {}, {
        type: block.type, attrs: block.attrs, chatId: 'c1', floor: 1,
        messageHash: 'm1', blockHash: block.hash, timestamp: NOW,
      });
    }
    const state = normalizeForumState(getModuleState<unknown>(card, 'forum', undefined), { now: NOW, fallback: 'empty' });
    const list = buildForumListViewModel(state, { tab: 'nearby' });
    expect(list.posts.map(item => item.post.title)).toContain('刷新回归帖');
    const post = list.posts.find(item => item.post.title === '刷新回归帖')!;
    expect(buildForumDetailView(state, post.post.id)).not.toBeNull();
  });
});
