import { describe, expect, it } from 'vitest';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import { getModuleState, type CardState } from '../src/core/card-state';
import { ingestForum } from '../src/modules/forum/ingest';
import type { PhoneAppIngestContext } from '../src/modules/types';
import {
  addForumComment,
  buildForumCommentTree,
  buildForumDetailView,
  buildForumListViewModel,
  createDemoForumState,
  createForumStateEmpty,
  createInitialForumState,
  deleteForumComment,
  deleteForumPost,
  normalizeForumState,
  publishForumPost,
  recordForumView,
  toggleForumLike,
  type ForumComment,
  type ForumState,
} from '../src/modules/forum/view-model';

const NOW = new Date(2026, 11, 24, 18, 30, 0).getTime();
const NOW_TEXT = (() => {
  const d = new Date(NOW);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
})();

function makeCard(forum: ForumState | null = createForumStateEmpty(NOW)): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '月月', nickname: '月月', avatar: '', roleCode: 0 },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: forum ? { forum } : {},
    settings: { enabledModules: {} },
    updatedAt: NOW,
  } as unknown as CardState;
}

function ctx(type: string, hash: string, extra: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type,
    attrs: { type },
    chatId: 'chat-1',
    floor: 1,
    messageHash: 'msg-1',
    blockHash: hash,
    timestamp: NOW,
    ...extra,
  };
}

function ingestText(card: CardState, text: string, floor = 1, chatId = 'chat-1'): boolean[] {
  return parsePhoneAppBlocks(text).map(block =>
    ingestForum(card, block.data ?? {}, {
      type: block.type,
      attrs: block.attrs,
      chatId,
      floor,
      messageHash: `msg-${floor}`,
      blockHash: block.hash,
      timestamp: NOW,
    }),
  );
}

function forumOf(card: CardState): ForumState {
  return normalizeForumState(getModuleState<unknown>(card, 'forum', undefined), { now: NOW, fallback: 'empty' });
}

// 旧示例内容只作为显式测试夹具使用；运行时初始状态为空论坛。
const initial = createDemoForumState(NOW);

describe('forum · 初始状态与归一化', () => {
  it('运行时初始状态为空论坛：createInitialForumState / normalize(undefined) 都不再播种演示内容', () => {
    const fresh = createInitialForumState(NOW);
    expect(fresh).toEqual(createForumStateEmpty(NOW));
    expect(fresh.posts).toEqual({});
    expect(fresh.boards).toEqual({ pinned: [], nearby: [], discover: [], trending: [] });
    expect(fresh.boards.nearby).toHaveLength(0);

    const fallback = normalizeForumState(undefined, { now: NOW });
    expect(fallback).toEqual(createForumStateEmpty(NOW));
    expect(fallback.posts).toEqual({});
    expect(JSON.stringify(fallback)).not.toMatch(/二中|秋日祭|月月|张鹏|小满/);
  });

  it('显式演示夹具提供旧版四区内容，板块引用与帖子一一对应，含楼中楼示例', () => {
    expect(initial.schemaVersion).toBe(1);
    expect(initial.boards.pinned).toHaveLength(1);
    expect(initial.boards.nearby.length).toBeGreaterThanOrEqual(2);
    expect(initial.boards.discover.length).toBeGreaterThanOrEqual(2);
    expect(initial.boards.trending.length).toBeGreaterThanOrEqual(2);

    const allBoardIds = Object.values(initial.boards).flat();
    expect(new Set(allBoardIds).size).toBe(allBoardIds.length);
    for (const id of allBoardIds) expect(initial.posts[id]).toBeTruthy();

    const pinned = initial.posts[initial.boards.pinned[0]!]!;
    expect(pinned.title).toContain('中秋日祭');
    expect(pinned.board).toBe('pinned');
    expect(pinned.comments.length).toBeGreaterThanOrEqual(2);

    const cat = initial.boards.nearby.map(id => initial.posts[id]!).find(post => post.title.includes('猫咖'))!;
    expect(cat).toBeTruthy();
    const tree = buildForumCommentTree(cat.comments);
    expect(tree.length).toBeGreaterThan(0);
    const flattened = tree.flatMap(node => [node, ...node.children]);
    expect(flattened.some(node => node.replyToName === '小满')).toBe(true);
  });

  it('缺少 state 时回退空论坛（即使传 fallback: demo）；结构损坏时安全返回空 state，不抛错', () => {
    const seeded = normalizeForumState(undefined, { now: NOW, fallback: 'demo' });
    expect(seeded.posts).toEqual({});
    expect(seeded.boards.nearby).toEqual([]);

    const corrupt = normalizeForumState(
      { schemaVersion: 1, boards: { nearby: 'oops', discover: [null, 1, 'ghost'], pinned: {} }, posts: { bad: 'x', worse: 42 } },
      { now: NOW, fallback: 'demo' },
    );
    expect(corrupt.schemaVersion).toBe(1);
    expect(corrupt.boards.pinned).toEqual([]);
    expect(corrupt.boards.nearby).toEqual([]);
    expect(corrupt.boards.discover).toEqual([]);
    expect(corrupt.boards.trending).toEqual([]);
    expect(corrupt.posts).toEqual({});
    expect(Array.isArray(corrupt.likedPostIds)).toBe(true);

    const weird = normalizeForumState('not-a-state', { now: NOW, fallback: 'empty' });
    expect(weird.boards.nearby).toEqual([]);
    expect(weird.posts).toEqual({});
  });

  it('正常化时修复未归板的合法帖子、坏评论与无效点赞引用', () => {
    const raw: unknown = {
      schemaVersion: 1,
      boards: { pinned: [], nearby: [], discover: [], trending: [] },
      posts: {
        'forum-x': {
          id: 'forum-x', title: '孤儿帖子', author: '青', board: 'trending', content: '正文',
          likes: '12', views: 3, comments: [{ name: '月月', time: '9:05', c: '早' }, null, { name: '坏', c: '' }],
        },
        'bad-one': { id: 'bad-one', content: '没有标题' },
      },
      likedPostIds: ['forum-x', 'ghost'],
      appliedHashes: ['h1', 'h2'],
      createdAt: 'bad',
    };
    const state = normalizeForumState(raw, { now: NOW, fallback: 'empty' });
    expect(Object.keys(state.posts)).toEqual(['forum-x']);
    expect(state.boards.trending).toEqual(['forum-x']);
    expect(state.posts['forum-x']!.comments).toHaveLength(1);
    expect(state.posts['forum-x']!.comments[0]!.time).toBe('09:05');
    expect(state.posts['forum-x']!.likes).toBe(12);
    expect(state.likedPostIds).toEqual(['forum-x']);
    expect(state.appliedHashes).toEqual(['h1', 'h2']);
  });
});

describe('forum · 分区、搜索与视图模型', () => {
  it('附近/发现/热搜各自筛选且内容不同，置顶在所有 tab 顶部', () => {
    const nearby = buildForumListViewModel(initial, { tab: 'nearby' });
    const discover = buildForumListViewModel(initial, { tab: 'discover' });
    const trending = buildForumListViewModel(initial, { tab: 'trending' });

    expect(nearby.pinned).toHaveLength(1);
    expect(discover.pinned).toHaveLength(1);
    expect(trending.pinned).toHaveLength(1);
    expect(nearby.posts.map(p => p.post.id)).toEqual(initial.boards.nearby);
    expect(discover.posts.map(p => p.post.id)).toEqual(initial.boards.discover);
    expect(trending.posts.map(p => p.post.id)).toEqual(initial.boards.trending);

    const nearbyTitles = new Set(nearby.posts.map(p => p.post.title));
    const discoverTitles = new Set(discover.posts.map(p => p.post.title));
    const trendingTitles = new Set(trending.posts.map(p => p.post.title));
    for (const title of discoverTitles) expect(nearbyTitles.has(title)).toBe(false);
    for (const title of trendingTitles) expect(nearbyTitles.has(title)).toBe(false);
    expect(nearby.empty).toBe(false);
    expect(trending.posts.every(p => p.post.board === 'trending')).toBe(true);
    expect(nearby.total).toBe(1 + initial.boards.nearby.length);
  });

  it('关键词搜索跨全部板块（含置顶），多关键词 AND，空结果返回 empty', () => {
    const byCat = buildForumListViewModel(initial, { tab: 'nearby', query: '猫咖' });
    expect(byCat.isSearching).toBe(true);
    expect(byCat.pinned).toEqual([]);
    expect(byCat.posts.map(p => p.post.title)).toEqual(['二中后门的猫咖开张了']);

    const byAuthor = buildForumListViewModel(initial, { tab: 'discover', query: '月月' });
    expect(byAuthor.total).toBeGreaterThanOrEqual(2);
    expect(byAuthor.posts.every(p => p.post.author === '月月')).toBe(true);

    const multi = buildForumListViewModel(initial, { tab: 'nearby', query: '猫咖  校服' });
    expect(multi.posts.map(p => p.post.title)).toEqual(['二中后门的猫咖开张了']);

    const pinnedMatch = buildForumListViewModel(initial, { tab: 'nearby', query: '中秋' });
    expect(pinnedMatch.posts.length).toBeGreaterThanOrEqual(1);
    expect(pinnedMatch.posts.some(p => p.isPinned)).toBe(true);
    expect(pinnedMatch.posts.some(p => p.post.title === '二中中秋日祭 · 摊位招募')).toBe(true);

    const none = buildForumListViewModel(initial, { tab: 'nearby', query: '一个根本不存在的关键词' });
    expect(none.empty).toBe(true);
    expect(none.total).toBe(0);
    expect(none.posts).toEqual([]);
  });

  it('点赞/取消赞只影响展示计数；打开详情浏览数 +1 且写入 state', () => {
    const id = initial.boards.nearby[0]!;
    const base = initial.posts[id]!;
    const liked = toggleForumLike(initial, id, NOW);
    expect(liked.likedPostIds).toContain(id);
    expect(initial.likedPostIds).not.toContain(id);
    const likedView = buildForumListViewModel(liked, { tab: 'nearby' }).posts.find(p => p.post.id === id)!;
    expect(likedView.liked).toBe(true);
    expect(likedView.likeCount).toBe(base.likes + 1);

    const unliked = toggleForumLike(liked, id, NOW);
    expect(unliked.likedPostIds).not.toContain(id);
    expect(buildForumListViewModel(unliked, { tab: 'nearby' }).posts.find(p => p.post.id === id)!.likeCount).toBe(base.likes);

    const viewed = recordForumView(liked, id, NOW);
    expect(viewed.posts[id]!.views).toBe(base.views + 1);
    expect(buildForumDetailView(viewed, id)!.post.post.views).toBe(base.views + 1);
    // 不存在的帖子：原样返回、不崩溃
    expect(toggleForumLike(initial, 'ghost', NOW)).toBe(initial);
    expect(recordForumView(initial, 'ghost', NOW)).toBe(initial);
    expect(buildForumDetailView(initial, 'ghost')).toBeNull();
  });
});

describe('forum · 发帖', () => {
  it('发布校验：标题/正文必填、长度、板块、重复标题，错误带字段且不改 state', () => {
    const before = JSON.stringify(initial);
    expect(publishForumPost(initial, { title: '   ', content: '正文', board: 'nearby' }, NOW)).toMatchObject({ ok: false, field: 'title' });
    expect(publishForumPost(initial, { title: '标题', content: '   ', board: 'nearby' }, NOW)).toMatchObject({ ok: false, field: 'content' });
    expect(publishForumPost(initial, { title: '标题', content: '正文', board: 'pinned' }, NOW)).toMatchObject({ ok: false, field: 'board' });
    expect(publishForumPost(initial, { title: '标'.repeat(49), content: '正文', board: 'nearby' }, NOW)).toMatchObject({ ok: false, field: 'title' });
    expect(publishForumPost(initial, { title: '二中后门的猫咖开张了', content: '正文', board: 'nearby' }, NOW)).toMatchObject({
      ok: false,
      field: 'title',
      error: expect.stringContaining('同名'),
    });
    expect(JSON.stringify(initial)).toBe(before);
  });

  it('发布成功后：作者=用户、isOwn、id 前缀、进入所选板块顶部、时间与持久化字段完整', () => {
    const result = publishForumPost(
      initial,
      { title: '  周末一起去操场看月亮  ', content: ' 带上外套和热可可。 ', board: 'discover', category: ' 闲聊 ', author: '月月' },
      NOW,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const post = result.post!;
    expect(post.id).toMatch(/^forum-/);
    expect(post.title).toBe('周末一起去操场看月亮');
    expect(post.content).toBe('带上外套和热可可。');
    expect(post.author).toBe('月月');
    expect(post.board).toBe('discover');
    expect(post.category).toBe('闲聊');
    expect(post.isOwn).toBe(true);
    expect(post.time).toBe(NOW_TEXT);
    expect(post.likes).toBe(0);
    expect(post.views).toBe(0);
    expect(post.commentCount).toBe(0);
    expect(result.state.boards.discover[0]).toBe(post.id);
    expect(result.state.posts[post.id]).toEqual(post);
    expect(initial.boards.discover).not.toContain(post.id);

    const discover = buildForumListViewModel(result.state, { tab: 'discover' });
    expect(discover.posts[0]!.post.id).toBe(post.id);
    expect(discover.posts[0]!.isPinned).toBe(false);

    // 重新归一化（模拟重载/保存后读回）后帖子仍在
    const reloaded = normalizeForumState(JSON.parse(JSON.stringify(result.state)), { now: NOW + 5000, fallback: 'empty' });
    expect(reloaded.posts[post.id]?.title).toBe(post.title);
    expect(reloaded.posts[post.id]?.isOwn).toBe(true);
    expect(reloaded.boards.discover[0]).toBe(post.id);
  });

  it('用户发帖可删，种子/他人帖不可删；删除会清理板块、帖子、点赞引用', () => {
    const published = publishForumPost(initial, { title: '待删除的帖子', content: '正文', board: 'trending', author: '月月' }, NOW);
    if (!published.ok) throw new Error('publish failed');
    const id = published.post!.id;
    const liked = toggleForumLike(published.state, id, NOW);
    expect(liked.likedPostIds).toContain(id);

    const denied = deleteForumPost(initial, initial.boards.nearby[0]!, NOW);
    expect(denied).toMatchObject({ ok: false, error: expect.stringContaining('只能删除自己') });

    const deleted = deleteForumPost(liked, id, NOW);
    expect(deleted.ok).toBe(true);
    if (!deleted.ok) return;
    expect(deleted.state.posts[id]).toBeUndefined();
    expect(Object.values(deleted.state.boards).flat()).not.toContain(id);
    expect(deleted.state.likedPostIds).not.toContain(id);
    expect(deleteForumPost(deleted.state, id, NOW)).toMatchObject({ ok: false });

    // 种子帖的 isOwn 为 false/undefined，不能删
    const later = buildForumListViewModel(deleted.state, { tab: 'nearby' });
    expect(later.posts.every(p => !p.post.isOwn)).toBe(true);
  });
});

describe('forum · 评论与楼中楼', () => {
  const catId = initial.boards.nearby.find(id => initial.posts[id]!.title.includes('猫咖'))!;

  it('发表评论：昵称=用户、时间 HH:MM、isOwn、评论数同步；空内容/过长/无帖子被拒', () => {
    const result = addForumComment(initial, catId, { content: ' 我也想去撸猫 ', name: '月月', time: '' }, { now: NOW });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const comment = result.comment!;
    expect(comment.c).toBe('我也想去撸猫');
    expect(comment.name).toBe('月月');
    expect(comment.time).toBe(NOW_TEXT);
    expect(comment.isOwn).toBe(true);
    expect(comment.id).toMatch(/^forum-c-/);
    const post = result.state.posts[catId]!;
    expect(post.comments.at(-1)!.id).toBe(comment.id);
    expect(post.commentCount).toBe(initial.posts[catId]!.commentCount + 1);
    const detail = buildForumDetailView(result.state, catId)!;
    expect(detail.commentCount).toBe(post.commentCount);
    expect(detail.comments.flatMap(node => [node.comment, ...node.children.map(c => c.comment)]).some(c => c.id === comment.id)).toBe(true);

    expect(addForumComment(initial, catId, { content: '  ', name: '月月' }, { now: NOW })).toMatchObject({ ok: false });
    expect(addForumComment(initial, catId, { content: '长'.repeat(601), name: '月月' }, { now: NOW })).toMatchObject({ ok: false });
    expect(addForumComment(initial, 'ghost', { content: 'test', name: '月月' }, { now: NOW })).toMatchObject({ ok: false });
  });

  it('回复已有评论：reply 精确写 name+time，树里归属到正确父楼（当前评论之前最近同名）', () => {
    const before = buildForumCommentTree(initial.posts[catId]!.comments);
    const xiaoman = before.find(node => node.comment.name === '小满')!;
    expect(xiaoman).toBeTruthy();

    const reply = addForumComment(
      initial,
      catId,
      { content: '对，就是门口那只三花！', name: '月月', time: '17:31', replyTo: { name: '小满', time: '17:26' } },
      { now: NOW },
    );
    if (!reply.ok) throw new Error('reply failed');
    const stored = reply.state.posts[catId]!.comments.at(-1)!;
    expect(stored.reply).toEqual({ name: '小满', time: '17:26' });
    expect(stored.c).toBe('对，就是门口那只三花！'); // 不含 @ 前缀

    const tree = buildForumCommentTree(reply.state.posts[catId]!.comments);
    const node = tree.find(n => n.comment.id === stored.id);
    expect(node).toBeUndefined(); // 它应作为跟评，不再是一楼
    const parent = tree.find(n => n.comment.name === '小满')!;
    expect(parent.children.map(c => c.comment.id)).toContain(stored.id);
    expect(parent.children.find(c => c.comment.id === stored.id)!.replyToName).toBe('小满');
    expect(parent.children.find(c => c.comment.id === stored.id)!.floor).toBeNull();

    // 再回复这条跟评 → 归属到这条跟评
    const nested = addForumComment(
      reply.state,
      catId,
      { content: '那我放学就去看看。', name: '张鹏', time: '17:34', replyTo: { name: '月月', time: '17:31' } },
      { now: NOW },
    );
    if (!nested.ok) throw new Error('nested failed');
    const nestedTree = buildForumCommentTree(nested.state.posts[catId]!.comments);
    const parentNode = nestedTree.find(n => n.comment.name === '小满')!;
    const child = parentNode.children.find(c => c.comment.name === '月月' && c.comment.time === '17:31')!;
    expect(child.children.map(c => c.comment.c)).toContain('那我放学就去看看。');
    expect(child.children[0]!.replyToName).toBe('月月');
  });

  it('建楼算法：时间排序、缺失父评论退化为根楼、不回丢评论', () => {
    const c = (id: string, name: string, time: string, text: string, reply?: { name: string; time?: string }): ForumComment => ({
      id, name, time, c: text, ...(reply ? { reply } : {}), createdAt: NOW,
    });
    const comments: ForumComment[] = [
      c('a', '甲', '10:05', '第二条根评论'),
      c('b', '乙', '10:00', '第一条根评论'),
      c('c', '丙', '10:06', '回复甲', { name: '甲', time: '10:05' }),
      c('d', '丁', '10:07', '回复不存在的人', { name: '无名', time: '10:01' }),
      c('e', '戊', '10:02', '回复乙(跟评时间更早)', { name: '乙' }),
      c('f', '甲', '10:08', '自回复甲', { name: '甲', time: '10:05' }),
    ];
    const tree = buildForumCommentTree(comments);
    expect(tree.map(n => n.comment.id)).toEqual(['b', 'a', 'd']);
    expect(tree.map(n => n.floor)).toEqual([1, 2, 3]);
    const a = tree.find(n => n.comment.id === 'a')!;
    expect(a.children.map(n => n.comment.id)).toEqual(['c', 'f']);
    expect(a.children[0]!.replyToName).toBe('甲');
    expect(a.children[0]!.depth).toBe(1);
    expect(tree.find(n => n.comment.id === 'd')!.replyToName).toBe('');
    expect(tree.find(n => n.comment.id === 'b')!.children.map(n => n.comment.id)).toEqual(['e']);
    // 所有评论都还在
    const all = tree.flatMap(function flatten(n): typeof comments { return [n.comment, ...n.children.flatMap(flatten)]; });
    expect(new Set(all.map(item => item.id))).toEqual(new Set(comments.map(item => item.id)));
  });

  it('删除自己的评论：计数联动、他人评论不可删、删父楼后子评论变独立根楼且不丢', () => {
    const own = addForumComment(initial, catId, { content: '我的评论', name: '月月', time: '18:00' }, { now: NOW });
    if (!own.ok) throw new Error('comment failed');
    const ownId = own.comment!.id;
    const ownPost = own.state.posts[catId]!;
    const countBefore = ownPost.commentCount;

    const denied = deleteForumComment(own.state, catId, ownPost.comments.find(c => c.name === '张鹏')!.id, NOW);
    expect(denied).toMatchObject({ ok: false, error: expect.stringContaining('只能删除自己') });

    const child = addForumComment(
      own.state,
      catId,
      { content: '接着我的评论说', name: '月月', time: '18:01', replyTo: { name: '月月', time: '18:00' } },
      { now: NOW },
    );
    if (!child.ok) throw new Error('child failed');
    const childId = child.comment!.id;
    const delParent = deleteForumComment(child.state, catId, ownId, NOW);
    expect(delParent.ok).toBe(true);
    if (!delParent.ok) return;
    const post = delParent.state.posts[catId]!;
    expect(post.comments.some(comment => comment.id === ownId)).toBe(false);
    expect(post.comments.some(comment => comment.id === childId)).toBe(true);
    expect(post.comments.find(comment => comment.id === childId)!.reply).toBeUndefined();
    expect(post.commentCount).toBe(countBefore + 1 - 1);
    const tree = buildForumCommentTree(post.comments);
    expect(tree.some(node => node.comment.id === childId)).toBe(true); // 被提升为根楼
    expect(tree.find(node => node.comment.id === childId)!.floor).not.toBeNull();
    // 删除不存在的评论
    expect(deleteForumComment(delParent.state, catId, ownId, NOW)).toMatchObject({ ok: false });
  });
});

describe('forum · AI ingest', () => {
  it('解析 forum JSON：pinned 对象/数组、列表行内 comments、旧字段 commentCount/comments 数字、坏项忽略', () => {
    const card = makeCard(createForumStateEmpty(NOW));
    const text = [
      '<phone_forum>',
      JSON.stringify({
        pinned: [{ title: '版规', content: '请文明交流', views: 32, comments: 2 }],
        nearby: [
          { title: '失物招领', author: '舟', category: '互助', content: '北门捡到钥匙', views: 21, likes: 3, commentCount: 1, comments: [{ name: '青', time: '18:02', c: '已转给失主' }] },
          { title: '   ', content: '坏项，没有标题' },
          'not-a-post',
        ],
        discover: [{ title: '旧帖', author: '甲', commentCount: 7, comments: [{ name: '乙', c: '沙发' }] }],
        trending: [{ title: '热搜事', author: '观察员', hot: '9.8万', views: 8600, likes: 136, comments: [] }],
      }),
      '</phone_forum>',
    ].join('\n');
    expect(ingestText(card, text)).toEqual([true]);
    const state = forumOf(card);
    expect(state.boards.pinned).toHaveLength(1);
    expect(state.posts[state.boards.pinned[0]!]!.title).toBe('版规');
    expect(state.posts[state.boards.pinned[0]!]!.commentCount).toBe(2);
    expect(state.boards.nearby).toHaveLength(1);
    const lost = state.posts[state.boards.nearby[0]!]!;
    expect(lost.comments).toHaveLength(1);
    expect(lost.commentCount).toBe(1);
    expect(lost.likes).toBe(3);
    const old = state.posts[state.boards.discover[0]!]!;
    expect(old.commentCount).toBe(7);
    expect(old.comments[0]!.name).toBe('乙');
    const trend = state.posts[state.boards.trending[0]!]!;
    expect(trend.hot).toBe('9.8万');
    expect(buildForumListViewModel(state, { tab: 'nearby' }).posts).toHaveLength(1);
  });

  it('幂等：同 blockHash 重放跳过；不同 hash 重发同一列表/详情也不会重复帖子或评论', () => {
    const card = makeCard(createForumStateEmpty(NOW));
    const text = '<phone_forum_post>' + JSON.stringify({
      title: '失物招领', author: '舟', content: '一条完整正文，钥匙上挂着一枚木雕。', views: 22, likes: 2,
      comments: [{ name: '青', time: '18:02', c: '已转给失主' }, { name: '舟', time: '18:05', c: '谢谢你', reply: { name: '青', time: '18:02' } }],
    }) + '</phone_forum_post>';
    expect(ingestText(card, text)).toEqual([true]);
    const once = forumOf(card);
    const id = once.boards.nearby[0]!;
    expect(once.posts[id]!.comments).toHaveLength(2);
    expect(once.posts[id]!.commentCount).toBe(2);

    // 同一 blockHash（同文本/同楼层）→ 跳过
    expect(ingestText(card, text)).toEqual([true]);
    expect(forumOf(card).posts[id]!.comments).toHaveLength(2);

    // 不同 blockHash 重发相同数据（如重新生成/回扫）→ 按标题 + 评论内容去重
    const data = parsePhoneAppBlocks(text)[0]!.data!;
    ingestForum(card, data, ctx('forumpost', 'another-hash', { floor: 2 }));
    const twice = forumOf(card);
    expect(Object.keys(twice.posts)).toHaveLength(1);
    expect(twice.posts[id]!.comments).toHaveLength(2);
    expect(twice.posts[id]!.commentCount).toBe(2);
    expect(twice.appliedHashes).toContain('another-hash');
  });

  it('forum 列表摘要 + forumPost 详情合并：详情正文覆盖摘要、评论并集、计数不丢、用户评论保留', () => {
    const card = makeCard(createForumStateEmpty(NOW));
    ingestText(card, '<phone_forum>{"pinned":null,"nearby":[{"title":"图书馆三楼靠窗的座位热不热","author":"张鹏","category":"求助","content":"摘要","views":47,"likes":5,"comments":1}],"discover":[],"trending":[]}</phone_forum>');
    let state = forumOf(card);
    const id = state.boards.nearby[0]!;
    expect(state.posts[id]!.content).toBe('摘要');
    expect(state.posts[id]!.commentCount).toBe(1);

    // 模拟用户先发了一条本地评论（不能被 AI 覆盖/去重掉）
    let own = addForumComment(state, id, { content: '我下午去过，有点晒', name: '月月', time: '14:25' }, { now: NOW });
    if (!own.ok) throw new Error('own comment failed');
    state = own.state;
    card.modules = { forum: state };

    ingestText(card, [
      '<phone_forum_post>',
      JSON.stringify({
        title: '图书馆三楼靠窗的座位热不热', author: '张鹏', category: '求助',
        content: '自习的朋友反馈一下，空调最近有没有开。靠窗那边下午晒不晒？补充：四点以后很舒服。',
        views: 50, likes: 8, commentCount: 3,
        comments: [
          { name: '青', time: '14:31', c: '下午三点前有点晒，四点以后很舒服。' },
          { name: '张鹏', time: '14:35', c: '收到，那我晚点去。', reply: { name: '青', time: '14:31' } },
        ],
      }),
      '</phone_forum_post>',
    ].join('\n'), 2);
    state = forumOf(card);
    const post = state.posts[id]!;
    expect(post.content).toContain('四点以后很舒服');
    expect(post.content).not.toBe('摘要');
    expect(post.views).toBe(50);
    expect(post.likes).toBe(8);
    expect(post.comments.map(c => c.name)).toEqual(['月月', '青', '张鹏']);
    expect(post.comments.some(c => c.c === '我下午去过，有点晒' && c.isOwn)).toBe(true);
    expect(post.commentCount).toBe(Math.max(3, 3));
    expect(post.category).toBe('求助');

    // 详情块重发（新的 hash）不会重复评论
    const detailData = parsePhoneAppBlocks('<phone_forum_post>{"title":"图书馆三楼靠窗的座位热不热","author":"张鹏","content":"自习的朋友反馈一下，空调最近有没有开。靠窗那边下午晒不晒？补充：四点以后很舒服。","comments":[{"name":"青","time":"14:31","c":"下午三点前有点晒，四点以后很舒服。"},{"name":"张鹏","time":"14:35","c":"收到，那我晚点去。","reply":{"name":"青","time":"14:31"}}]}</phone_forum_post>')[0]!.data!;
    ingestForum(card, detailData, ctx('forumpost', 'detail-hash-2', { floor: 3 }));
    expect(forumOf(card).posts[id]!.comments).toHaveLength(3);
    expect(forumOf(card).posts[id]!.isOwn).toBeFalsy();
  });

  it('forumComment / forumReply 增量评论 + 旧 YAML + 别名（forum_post / forumpost 大小写）', () => {
    const card = makeCard(createForumStateEmpty(NOW));
    // YAML 旧格式 + 旧标签别名（捕获器 lowercase）
    ingestText(card, [
      '<phone_forum_post>',
      '```yaml',
      'title: 二中后门的猫咖开张了',
      'author: 月月',
      'content: 三花猫特别亲人。',
      'views: 86',
      'likes: 12',
      'comments:',
      '  - name: 张鹏',
      '    time: "17:24"',
      '    c: 真的吗？周末去看看。',
      '```',
      '</phone_forum_post>',
    ].join('\n'));
    let state = forumOf(card);
    expect(state.posts[state.boards.nearby[0]!]!.title).toBe('二中后门的猫咖开张了');

    // 新 forumComment 块：只追加评论（title 定位）；嵌套 replies 也会平铺
    ingestText(card, '<phone_forum_comment>' + JSON.stringify({
      title: '二中后门的猫咖开张了',
      comments: [
        { name: '小满', time: '17:26', c: '三花猫是不是门口那只？' },
        { name: '月月', time: '17:29', c: '就是它，超乖的。', reply: { name: '小满', time: '17:26' } },
        { name: '青', time: '17:30', c: '周末一起', replies: [{ name: '张鹏', time: '17:31', c: '算我一个' }] },
      ],
    }) + '</phone_forum_comment>', 2);
    state = forumOf(card);
    const id = state.boards.nearby[0]!;
    const post = state.posts[id]!;
    expect(post.comments.map(c => c.name)).toEqual(['张鹏', '小满', '月月', '青', '张鹏']);
    expect(post.comments.find(c => c.name === '青')!.c).toBe('周末一起');
    expect(post.comments.find(c => c.c === '算我一个')!.reply).toEqual({ name: '青', time: '17:30' });
    const tree = buildForumCommentTree(post.comments);
    expect(tree.find(n => n.comment.name === '小满')!.children.map(c => c.comment.name)).toEqual(['月月']);
    expect(tree.find(n => n.comment.name === '青')!.children.map(c => c.comment.name)).toEqual(['张鹏']);

    // forumReply 单条跟评：带 reply 指向已有评论；type 写成 forumpost 也能走详情
    ingestText(card, '<phone_forum_reply>' + JSON.stringify({
      title: '二中后门的猫咖开张了', name: '张鹏', time: '17:32', c: '好呀，放学见', reply: { name: '青', time: '17:30' },
    }) + '</phone_forum_reply>', 3);
    state = forumOf(card);
    expect(state.posts[id]!.comments.at(-1)!.reply).toEqual({ name: '青', time: '17:30' });
    expect(buildForumCommentTree(state.posts[id]!.comments).find(n => n.comment.name === '青')!.children.map(c => c.comment.name)).toEqual(['张鹏', '张鹏']);

    // 历史 YAML 的 "@XXX 内容" 前缀：无 reply 字段也能推导成跟评并去掉前缀
    ingestText(card, '<phone_forum_comment>' + JSON.stringify({
      title: '二中后门的猫咖开张了', comments: [{ name: '小满', time: '17:36', c: '@月月 记得带学生证' }],
    }) + '</phone_forum_comment>', 4);
    state = forumOf(card);
    const derived = state.posts[id]!.comments.at(-1)!;
    expect(derived.reply).toEqual({ name: '月月' });
    expect(derived.c).toBe('记得带学生证');
    const flattenAll = (nodes: ReturnType<typeof buildForumCommentTree>): typeof nodes =>
      nodes.flatMap(node => [node, ...flattenAll(node.children)]);
    const derivedNode = flattenAll(buildForumCommentTree(state.posts[id]!.comments))
      .find(n => n.comment.id === derived.id)!;
    // 它回复的 月月 17:29 本身是 小满 17:26 的跟评，所以这条应是二级跟评（depth=2）、父楼仍是 月月。
    expect(derivedNode).toBeTruthy();
    expect(derivedNode.depth).toBe(2);
    expect(derivedNode.replyToName).toBe('月月');
  });

  it('用户帖不被 AI 覆盖；未知 type 返回 false；坏数据不抛错；forumPost 带 board 时进入对应板块', () => {
    const card = makeCard(createForumStateEmpty(NOW));
    // 本地发帖（isOwn 且无 source）→ AI 同名详情不能覆盖正文，只能并集评论。
    const published = publishForumPost(createForumStateEmpty(NOW), { title: '我的本地帖子', content: '这是我自己写的正文。', board: 'trending', author: '月月' }, NOW);
    if (!published.ok) throw new Error(published.error);
    const id = published.post!.id;
    const own = addForumComment(published.state, id, { content: '我的本地评论', name: '月月', time: '18:00' }, { now: NOW });
    if (!own.ok) throw new Error('own comment failed');
    const set = makeCard(own.state);
    ingestForum(set, {
      title: '我的本地帖子', author: '月月', content: 'AI 想覆盖的正文', comments: [{ name: '青', time: '18:10', c: 'AI 评论' }],
    }, ctx('forumpost', 'hash-overwrite'));
    const after = forumOf(set);
    expect(after.posts[id]!.content).toBe('这是我自己写的正文。');
    expect(after.posts[id]!.isOwn).toBe(true);
    expect(after.posts[id]!.source).toBeUndefined();
    expect(after.posts[id]!.comments.map(c => c.c)).toEqual(['我的本地评论', 'AI 评论']);
    expect(after.posts[id]!.comments.find(c => c.c === 'AI 评论')!.source).toMatchObject({ chatId: 'chat-1', floor: 1, blockHash: 'hash-overwrite' });
    expect(after.posts[id]!.comments.find(c => c.c === '我的本地评论')!.source).toBeUndefined();

    // AI payload 自己写 isOwn/isMyPost 不可信：仍按 AI 帖写入真实 source。
    const aiOwnCard = makeCard(createForumStateEmpty(NOW));
    ingestText(aiOwnCard, '<phone_forum_post>' + JSON.stringify({
      title: 'AI 假装是我的帖子', author: '月月', content: 'AI 正文', isOwn: true, isMyPost: true, board: 'trending', comments: [],
    }) + '</phone_forum_post>');
    const aiOwnState = forumOf(aiOwnCard);
    const aiOwnId = aiOwnState.boards.trending[0]!;
    expect(aiOwnState.posts[aiOwnId]!.isOwn).toBe(false);
    expect(aiOwnState.posts[aiOwnId]!.source).toMatchObject({ chatId: 'chat-1', floor: 1 });

    // 未知 type → false，且不改 state
    const unknownCard = makeCard(createForumStateEmpty(NOW));
    expect(ingestForum(unknownCard, { title: 'x' }, ctx('dynamic', 'hash-x'))).toBe(false);
    expect(forumOf(unknownCard).posts).toEqual({});

    // 坏数据不抛错，已识别 type 仍返回 true 并消耗
    const badCard = makeCard(createForumStateEmpty(NOW));
    expect(ingestForum(badCard, { title: 123, nearby: 'oops', posts: null }, ctx('forum', 'hash-bad'))).toBe(true);
    expect(ingestForum(badCard, { title: 'no-target-comment', comments: [{ name: 'x', c: 'y' }] }, ctx('forumcomment', 'hash-bad-c'))).toBe(true);
    expect(() => forumOf(badCard)).not.toThrow();

    // forumPost 带 board=discover 的新帖进入 discover
    const newCard = makeCard(createForumStateEmpty(NOW));
    ingestText(newCard, '<phone_forum_post>' + JSON.stringify({
      title: '独立发现帖', author: '舟', content: '正文', board: 'discover', comments: [{ name: '月月', time: '18:20', c: '沙发' }],
    }) + '</phone_forum_post>');
    const newState = forumOf(newCard);
    expect(newState.boards.discover.map(pid => newState.posts[pid]!.title)).toContain('独立发现帖');
    expect(newState.boards.nearby).toEqual([]);
  });
});
