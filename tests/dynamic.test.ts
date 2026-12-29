import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import { getModuleState, type CardState } from '../src/core/card-state';
import { ingestDynamic } from '../src/modules/dynamic/ingest';
import type { PhoneAppIngestContext } from '../src/modules/types';
import {
  addDynamicComment,
  buildDynamicCommentTree,
  buildDynamicDiscoverViewModel,
  buildDynamicFeedViewModel,
  buildDynamicNotificationsViewModel,
  buildDynamicPostDetailViewModel,
  buildDynamicProfileViewModel,
  createDemoDynamicState,
  createDynamicStateEmpty,
  createInitialDynamicState,
  deleteDynamicComment,
  deleteDynamicPost,
  flattenDynamicCommentTree,
  formatDynamicClock,
  formatDynamicRelative,
  getUnreadDynamicNotificationCount,
  isFollowingDynamicProfile,
  markAllDynamicNotificationsRead,
  markDynamicNotificationRead,
  normalizeDynamicState,
  publishDynamicPost,
  toggleDynamicFollow,
  toggleDynamicLike,
  updateDynamicProfile,
  type DynamicComment,
  type DynamicState,
} from '../src/modules/dynamic/view-model';

const NOW = new Date(2026, 11, 24, 18, 30, 0).getTime();
const ME = '小铃';
const CLOCK = formatDynamicClock(NOW);
// 旧示例内容只作为显式测试夹具使用；运行时初始状态为空动态。
const initial = createDemoDynamicState(ME, NOW);
const ownPostId = initial.feedOrder.find(id => initial.posts[id]?.isOwn)!;
const moonPostId = initial.feedOrder[0]!;
const moonPost = initial.posts[moonPostId]!;

function makeCard(dynamic: DynamicState | null = createDynamicStateEmpty(NOW)): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: ME, nickname: ME, avatar: '', roleCode: 0 },
      contacts: [{ id: 'c1', name: '月月', nickname: '月月', avatar: '', dynamicBg: 'linear-gradient(135deg, #ddeeff 0%, #ffe4ef 100%)', bio: '联系人里写的签名', email: 'yue@example.org' }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: dynamic ? { dynamic } : {},
    settings: { enabledModules: {} },
    updatedAt: NOW,
  } as unknown as CardState;
}

function ctx(type: string, hash: string, extra: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return { type, attrs: { type }, chatId: 'chat-1', floor: 1, messageHash: 'msg-1', blockHash: hash, timestamp: NOW, ...extra };
}

function ingestText(card: CardState, text: string, floor = 1): boolean[] {
  return parsePhoneAppBlocks(text).map(block => ingestDynamic(card, block.data ?? {}, {
    type: block.type, attrs: block.attrs, chatId: 'chat-1', floor, messageHash: `msg-${floor}`, blockHash: block.hash, timestamp: NOW,
  }));
}

function dynamicOf(card: CardState): DynamicState {
  return normalizeDynamicState(getModuleState<unknown>(card, 'dynamic', undefined), { now: NOW, fallback: 'empty', userName: ME });
}

describe('dynamic · 初始状态与归一化', () => {
  it('运行时初始状态为空动态：createInitialDynamicState / normalize(undefined) 不含演示动态、主页、评论或通知', () => {
    const fresh = createInitialDynamicState(ME, NOW);
    expect(fresh).toEqual(createDynamicStateEmpty(NOW));
    expect(fresh.feedOrder).toEqual([]);
    expect(fresh.posts).toEqual({});
    expect(fresh.profiles).toEqual({});
    expect(fresh.notifications).toEqual([]);
    expect(JSON.stringify(fresh)).not.toMatch(/月月|张鹏|林青|小满|晚霞/);

    const fallback = normalizeDynamicState(undefined, { now: NOW, userName: ME });
    expect(fallback).toEqual(createDynamicStateEmpty(NOW));
    expect(fallback.feedOrder).toEqual([]);
  });

  it('显式演示夹具播种 5 条演示动态、6 个主页、本人动态与 2 条未读通知；feedOrder 与 posts 一致', () => {
    expect(initial.schemaVersion).toBe(1);
    expect(initial.feedOrder).toHaveLength(5);
    expect(Object.keys(initial.posts)).toHaveLength(5);
    for (const id of initial.feedOrder) expect(initial.posts[id]).toBeTruthy();
    expect(initial.posts[ownPostId]!.isOwn).toBe(true);
    expect(initial.posts[ownPostId]!.name).toBe(ME);
    expect(initial.posts[ownPostId]!.comments.length).toBeGreaterThanOrEqual(3);
    expect(initial.posts[moonPostId]!.name).toBe('月月');
    expect(initial.profiles['月月']!.signature).toContain('晚霞');
    expect(Object.values(initial.profiles).some(profile => profile.dynamicBg?.startsWith('linear-gradient'))).toBe(true);
    expect(initial.notifications).toHaveLength(3);
    expect(getUnreadDynamicNotificationCount(initial)).toBe(2);
    expect(initial.notifications.find(n => n.kind === 'follow')!.from).toBe('小满');

    const feed = buildDynamicFeedViewModel(initial, { now: NOW });
    expect(feed.total).toBe(5);
    expect(feed.posts[0]!.timeLabel).toBe('刚刚');
    expect(feed.posts[1]!.timeLabel).toBe('25分钟前');
    expect(feed.posts[4]!.timeLabel).toBe('昨天');
    expect(feed.posts[0]!.hasImageBlock).toBe(true);
    expect(feed.posts[0]!.post.imageUrl).toBe('');
    expect(feed.posts[0]!.imageGradient).toContain('gradient');
    expect(feed.posts[0]!.authorInitial).toBe('月');
    expect(feed.posts[0]!.authorSignature).toBe('收集晚霞和猫。');
    expect(feed.posts[0]!.previewComments.map(c => c.name)).toEqual(['张鹏', '月月']);
    expect(feed.posts[0]!.previewComments[1]!.replyToName).toBe('张鹏');
  });

  it('缺 state 回退空动态（即使传 fallback: demo）；坏 state 返回空且不抛错；持久化后评论 isOwn/id 与点赞保留', () => {
    const seeded = normalizeDynamicState(undefined, { now: NOW, userName: ME, fallback: 'demo' });
    expect(seeded.feedOrder).toEqual([]);
    expect(seeded.posts).toEqual({});

    const corrupt = normalizeDynamicState(
      { schemaVersion: 1, feedOrder: [null, 3, 'ghost', 'ghost2'], posts: { bad: 1, worse: 'x' }, profiles: {}, likedPostIds: 'x' },
      { now: NOW, fallback: 'demo', userName: ME },
    );
    expect(corrupt.feedOrder).toEqual([]);
    expect(corrupt.posts).toEqual({});
    expect(corrupt.profiles).toEqual({});
    expect(corrupt.notifications).toEqual([]);
    expect(corrupt.schemaVersion).toBe(1);

    const weird = normalizeDynamicState('nope', { now: NOW, fallback: 'empty' });
    expect(weird.feedOrder).toEqual([]);
    expect(weird.profiles).toEqual({});

    // 用户动作 + 序列化读回：自己的评论仍 isOwn、id 不变、点赞保持。
    const published = publishDynamicPost(initial, { content: '测试持久化', imageDesc: '晚霞' }, { author: ME, now: NOW });
    if (!published.ok) throw new Error(published.error);
    let state = published.state;
    const pid = state.feedOrder[0]!;
    state = toggleDynamicLike(state, pid, NOW);
    const added = addDynamicComment(state, pid, { content: '我的评论', name: ME, time: '18:31' }, { now: NOW });
    if (!added.ok) throw new Error('comment add failed');
    state = added.state;
    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(state)), { now: NOW + 1000, fallback: 'empty' });
    expect(reloaded.feedOrder[0]).toBe(pid);
    expect(reloaded.likedPostIds).toContain(pid);
    const reloadedComment = reloaded.posts[pid]!.comments.find(comment => comment.c === '我的评论')!;
    expect(reloadedComment.isOwn).toBe(true);
    expect(reloadedComment.id).toBe(added.comment!.id);
    expect(reloaded.posts[pid]!.comments.some(comment => comment.isOwn && comment.c === '我的评论')).toBe(true);
  });
});

describe('dynamic · 首页、发布与点赞', () => {
  it('首页流：按 feedOrder、作者签名/首字、点赞展示、预览评论与空态', () => {
    const model = buildDynamicFeedViewModel(initial, { now: NOW });
    expect(model.posts.map(item => item.post.id)).toEqual(initial.feedOrder);
    expect(model.empty).toBe(false);
    const first = model.posts[0]!;
    expect(first.authorInitial).toBe('月');
    expect(first.authorSignature).toBe('收集晚霞和猫。');
    expect(first.likeCount).toBe(moonPost.likes);
    expect(first.commentCount).toBe(moonPost.comments.length);
    expect(first.previewComments).toHaveLength(2);
    expect(first.previewComments[1]!.replyToName).toBe('张鹏');
    const own = model.posts.find(item => item.post.id === ownPostId)!;
    expect(own.post.isOwn).toBe(true);
    expect(own.authorSignature).toContain('普通日子');
    const empty = buildDynamicFeedViewModel(createDynamicStateEmpty(NOW), { now: NOW });
    expect(empty.empty).toBe(true);
    expect(empty.posts).toEqual([]);
  });

  it('发布校验：正文必填/长度、配图地址只收 http(s)/data:image；失败不改 state', () => {
    const before = JSON.stringify(initial);
    expect(publishDynamicPost(initial, { content: '   ' }, { author: ME })).toMatchObject({ ok: false, field: 'content' });
    expect(publishDynamicPost(initial, { content: '字'.repeat(801) }, { author: ME })).toMatchObject({ ok: false, field: 'content' });
    expect(publishDynamicPost(initial, { content: '正文', imageUrl: 'javascript:alert(1)' }, { author: ME })).toMatchObject({ ok: false, field: 'imageUrl' });
    expect(publishDynamicPost(initial, { content: '正文', imageUrl: 'ftp://example.com/a.jpg' }, { author: ME })).toMatchObject({ ok: false, field: 'imageUrl' });
    expect(publishDynamicPost(initial, { content: '正文', imageUrl: '/local/a.jpg' }, { author: ME })).toMatchObject({ ok: false, field: 'imageUrl' });
    expect(JSON.stringify(initial)).toBe(before);
  });

  it('发布成功：作者=用户、isOwn、id 前缀、进 feed 顶部与本人主页、留空 URL 生成渐变占位、持久化可读回', () => {
    const result = publishDynamicPost(
      initial,
      { content: ' 今天去走廊看晚霞了 ', imageUrl: '   ', imageDesc: ' 走廊尽头的晚霞 ', mood: '治愈' },
      { author: ` ${ME} `, now: NOW },
    );
    if (!result.ok) throw new Error(result.error);
    const post = result.post!;
    expect(post.id).toMatch(/^dyn-/);
    expect(post.name).toBe(ME);
    expect(post.content).toBe('今天去走廊看晚霞了');
    expect(post.isOwn).toBe(true);
    expect(post.imageUrl).toBe('');
    expect(post.imageDesc).toBe('走廊尽头的晚霞');
    expect(post.imagePlaceholder).toBe(true);
    expect(post.mood).toBe('治愈');
    expect(post.time).toBe('');
    expect(post.likes).toBe(0);
    expect(post.commentCount).toBe(0);
    expect(result.state.feedOrder[0]).toBe(post.id);
    expect(result.state.feedOrder).toHaveLength(initial.feedOrder.length + 1);
    expect(result.state.profiles[ME]!.postIds[0]).toBe(post.id);
    expect(initial.feedOrder).not.toContain(post.id);

    const view = buildDynamicFeedViewModel(result.state, { now: NOW }).posts[0]!;
    expect(view.timeLabel).toBe('刚刚');
    expect(view.hasImageBlock).toBe(true);
    expect(view.post.imageUrl).toBe('');

    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(result.state)), { now: NOW + 2000, fallback: 'empty' });
    expect(reloaded.feedOrder[0]).toBe(post.id);
    expect(reloaded.posts[post.id]!.isOwn).toBe(true);
    expect(reloaded.profiles[ME]!.postIds[0]).toBe(post.id);

    // 合法 URL / data:image 直接作为图片，不生成占位。
    const withUrl = publishDynamicPost(initial, { content: '带图的动态', imageUrl: 'https://example.com/a.jpg', imageDesc: '海边', mood: '松弛' }, { author: ME, now: NOW });
    if (!withUrl.ok) throw new Error(withUrl.error);
    expect(withUrl.post!.imageUrl).toBe('https://example.com/a.jpg');
    expect(withUrl.post!.imagePlaceholder).toBe(false);
    expect(withUrl.state.profiles[ME]!.postIds[0]).toBe(withUrl.post!.id);
    const withData = publishDynamicPost(initial, { content: 'data 图', imageUrl: 'data:image/png;base64,AAAA' }, { author: ME, now: NOW });
    expect(withData.ok).toBe(true);
  });

  it('点赞/取消赞：展示计数 ±1、持久化、不存在的帖子原样返回', () => {
    expect(moonPost.likes).toBe(18);
    const liked = toggleDynamicLike(initial, moonPostId, NOW);
    expect(liked.likedPostIds).toContain(moonPostId);
    expect(initial.likedPostIds).not.toContain(moonPostId);
    const likedView = buildDynamicFeedViewModel(liked, { now: NOW }).posts.find(item => item.post.id === moonPostId)!;
    expect(likedView.liked).toBe(true);
    expect(likedView.likeCount).toBe(19);
    const unliked = toggleDynamicLike(liked, moonPostId, NOW);
    expect(unliked.likedPostIds).not.toContain(moonPostId);
    expect(buildDynamicFeedViewModel(unliked, { now: NOW }).posts.find(item => item.post.id === moonPostId)!.likeCount).toBe(18);
    expect(toggleDynamicLike(initial, 'ghost', NOW)).toBe(initial);
    // 首页/详情一致
    expect(buildDynamicPostDetailViewModel(liked, moonPostId, { now: NOW })!.post.likeCount).toBe(19);
  });
});

describe('dynamic · 评论、回复与删除', () => {
  it('发表评论：昵称=用户、时间 HH:MM、isOwn、评论数同步；回复 root/跟评都能归到正确父楼', () => {
    const root = addDynamicComment(initial, moonPostId, { content: ' 我也看到了 ', name: ME, time: '' }, { now: NOW });
    if (!root.ok) throw new Error(root.error);
    expect(root.comment!.c).toBe('我也看到了');
    expect(root.comment!.name).toBe(ME);
    expect(root.comment!.time).toBe(CLOCK);
    expect(root.comment!.isOwn).toBe(true);
    expect(root.comment!.id).toMatch(/^dyn-c-/);
    let state = root.state;
    expect(state.posts[moonPostId]!.comments.at(-1)!.id).toBe(root.comment!.id);
    expect(state.posts[moonPostId]!.commentCount).toBe(moonPost.commentCount + 1);

    // 回复种子根评论「小满」（时间 CLOCK）
    const replyRoot = addDynamicComment(state, moonPostId, { content: '对，就是门口那只。', name: ME, time: '18:31', replyTo: { name: '小满', time: CLOCK } }, { now: NOW });
    if (!replyRoot.ok) throw new Error(replyRoot.error);
    state = replyRoot.state;
    const tree1 = buildDynamicCommentTree(state.posts[moonPostId]!.comments);
    const xiaoman = tree1.find(node => node.comment.name === '小满')!;
    expect(xiaoman.children.map(child => child.comment.id)).toContain(replyRoot.comment!.id);
    expect(xiaoman.children.find(child => child.comment.id === replyRoot.comment!.id)!.replyToName).toBe('小满');

    // 回复已有跟评「月月 17:29」（实际时间 CLOCK，回复 张鹏）→ 成为二级跟评
    const moonChild = state.posts[moonPostId]!.comments.find(comment => comment.name === '月月' && comment.reply)!
    const replyChild = addDynamicComment(state, moonPostId, { content: '那下次一起去。', name: ME, time: '18:32', replyTo: { name: moonChild.name, time: moonChild.time } }, { now: NOW });
    if (!replyChild.ok) throw new Error(replyChild.error);
    state = replyChild.state;
    const tree2 = buildDynamicCommentTree(state.posts[moonPostId]!.comments);
    const zhangpeng = tree2.find(node => node.comment.name === '张鹏')!;
    const yueyue = zhangpeng.children.find(child => child.comment.name === '月月')!;
    expect(yueyue.children.map(child => child.comment.id)).toContain(replyChild.comment!.id);
    expect(yueyue.children.find(child => child.comment.id === replyChild.comment!.id)!.replyToName).toBe('月月');

    const detail = buildDynamicPostDetailViewModel(state, moonPostId, { now: NOW })!;
    expect(detail.commentCount).toBe(moonPost.commentCount + 3);
    expect(detail.comments.some(row => row.node.comment.id === replyChild.comment!.id && row.depth === 2)).toBe(true);
    expect(detail.comments.some(row => row.node.comment.id === replyChild.comment!.id && row.root === false)).toBe(true);

    // 错误输入
    expect(addDynamicComment(initial, moonPostId, { content: '  ', name: ME }, { now: NOW })).toMatchObject({ ok: false });
    expect(addDynamicComment(initial, moonPostId, { content: '字'.repeat(401), name: ME }, { now: NOW })).toMatchObject({ ok: false });
    expect(addDynamicComment(initial, 'ghost', { content: 'hi', name: ME }, { now: NOW })).toMatchObject({ ok: false });
  });

  it('评论树算法：时间排序、缺失父评论退化为根楼、不回丢评论', () => {
    const c = (id: string, name: string, time: string, text: string, reply?: { name: string; time?: string }): DynamicComment => ({
      id, name, time, c: text, ...(reply ? { reply } : {}), createdAt: NOW,
    });
    const comments: DynamicComment[] = [
      c('a', '甲', '10:05', '第二条根评论'),
      c('b', '乙', '10:00', '第一条根评论'),
      c('c', '丙', '10:06', '回复甲', { name: '甲', time: '10:05' }),
      c('d', '丁', '10:07', '回复不存在的人', { name: '无名', time: '10:01' }),
      c('e', '戊', '10:02', '回复乙(不带时间)', { name: '乙' }),
      c('f', '甲', '10:08', '回复甲自己的另一条', { name: '甲', time: '10:05' }),
    ];
    const tree = buildDynamicCommentTree(comments);
    expect(tree.map(node => node.comment.id)).toEqual(['b', 'a', 'd']);
    expect(tree.map(node => node.floor)).toEqual([1, 2, 3]);
    const a = tree.find(node => node.comment.id === 'a')!;
    expect(a.children.map(node => node.comment.id)).toEqual(['c', 'f']);
    expect(a.children.map(node => node.replyToName)).toEqual(['甲', '甲']);
    expect(tree.find(node => node.comment.id === 'b')!.children.map(node => node.comment.id)).toEqual(['e']);
    expect(tree.find(node => node.comment.id === 'd')!.replyToName).toBe('');
    expect(tree.find(node => node.comment.id === 'd')!.depth).toBe(0);
    const rows = flattenDynamicCommentTree(tree);
    expect(rows.map(row => row.node.comment.id)).toEqual(['b', 'e', 'a', 'c', 'f', 'd']);
    expect(rows.find(row => row.node.comment.id === 'c')!.depth).toBe(1);
    expect(new Set(rows.map(row => row.node.comment.id))).toEqual(new Set(comments.map(item => item.id)));
  });

  it('删除自己的动态：清理 feed/主页/点赞/相关通知；他人动态不可删', () => {
    const liked = toggleDynamicLike(initial, ownPostId, NOW);
    const del = deleteDynamicPost(liked, ownPostId, NOW);
    if (!del.ok) throw new Error(del.error);
    const state = del.state;
    expect(state.posts[ownPostId]).toBeUndefined();
    expect(state.feedOrder).not.toContain(ownPostId);
    expect(state.profiles[ME]!.postIds).not.toContain(ownPostId);
    expect(state.likedPostIds).not.toContain(ownPostId);
    expect(state.notifications.some(item => item.postId === ownPostId)).toBe(false);
    expect(state.notifications).toHaveLength(1); // 仅剩关注通知
    expect(state.feedOrder).toHaveLength(initial.feedOrder.length - 1);

    expect(deleteDynamicPost(initial, moonPostId, NOW)).toMatchObject({ ok: false, error: expect.stringContaining('只能删除自己') });
    expect(deleteDynamicPost(initial, 'ghost', NOW)).toMatchObject({ ok: false });
    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(state)), { now: NOW, fallback: 'empty' });
    expect(reloaded.posts[ownPostId]).toBeUndefined();
  });

  it('删除自己的评论：计数联动、他人评论不可删、删父楼后子评论提升为根楼且 reply 清空', () => {
    const root = addDynamicComment(initial, moonPostId, { content: '我的根评论', name: ME, time: '18:40' }, { now: NOW });
    if (!root.ok) throw new Error(root.error);
    const rootId = root.comment!.id;
    const child = addDynamicComment(root.state, moonPostId, { content: '我的跟评', name: ME, time: '18:41', replyTo: { name: ME, time: '18:40' } }, { now: NOW });
    if (!child.ok) throw new Error(child.error);
    const childId = child.comment!.id;
    expect(child.state.posts[moonPostId]!.commentCount).toBe(moonPost.commentCount + 2);

    const denied = deleteDynamicComment(child.state, moonPostId, moonPost.comments[0]!.id, NOW);
    expect(denied).toMatchObject({ ok: false, error: expect.stringContaining('只能删除自己') });

    const del = deleteDynamicComment(child.state, moonPostId, rootId, NOW);
    if (!del.ok) throw new Error(del.error);
    const post = del.state.posts[moonPostId]!;
    expect(post.comments.some(comment => comment.id === rootId)).toBe(false);
    expect(post.comments.some(comment => comment.id === childId)).toBe(true);
    expect(post.comments.find(comment => comment.id === childId)!.reply).toBeUndefined();
    expect(post.commentCount).toBe(moonPost.commentCount + 1);
    const tree = buildDynamicCommentTree(post.comments);
    const promoted = tree.find(node => node.comment.id === childId)!;
    expect(promoted.floor).not.toBeNull();
    expect(promoted.replyToName).toBe('');
    expect(deleteDynamicComment(del.state, moonPostId, rootId, NOW)).toMatchObject({ ok: false });
  });
});

describe('dynamic · 发现、通知、关注与个人主页', () => {
  it('发现：关键词 AND 搜索、热门按互动排序、关注的人筛选、空态', () => {
    const all = buildDynamicDiscoverViewModel(initial, { now: NOW });
    expect(all.total).toBe(5);
    expect(all.filter).toBe('all');
    expect(all.empty).toBe(false);

    const hot = buildDynamicDiscoverViewModel(initial, { filter: 'hot', now: NOW });
    expect(hot.posts.map(item => item.post.id)).toEqual([
      initial.posts[initial.feedOrder[4]!]!.id, // 张鹏 28 分
      initial.posts[initial.feedOrder[0]!]!.id, // 月月 26 分
      initial.posts[initial.feedOrder[1]!]!.id, // 青 15 分
      initial.posts[initial.feedOrder[2]!]!.id, // 小满 13 分
      initial.posts[initial.feedOrder[3]!]!.id, // 我 12 分
    ]);

    const sunset = buildDynamicDiscoverViewModel(initial, { query: '晚霞', now: NOW });
    expect(sunset.posts.map(item => item.post.id)).toEqual([moonPostId]);
    const multi = buildDynamicDiscoverViewModel(initial, { query: '晚霞  橘粉', now: NOW });
    expect(multi.posts.map(item => item.post.id)).toEqual([moonPostId]);
    const bySignature = buildDynamicDiscoverViewModel(initial, { query: '篮球场', now: NOW });
    expect(bySignature.posts.map(item => item.post.id)).toEqual([initial.feedOrder[4]!]);
    const no = buildDynamicDiscoverViewModel(initial, { query: '完全不存在的关键词', now: NOW });
    expect(no.empty).toBe(true);
    expect(no.total).toBe(0);

    // 关注前“关注的人”为空；关注月月后只出现她的动态
    expect(buildDynamicDiscoverViewModel(initial, { filter: 'following', now: NOW }).empty).toBe(true);
    const followed = toggleDynamicFollow(initial, '月月', NOW);
    const following = buildDynamicDiscoverViewModel(followed, { filter: 'following', now: NOW });
    expect(following.total).toBe(1);
    expect(following.posts[0]!.post.name).toBe('月月');
    // 左栏筛选与搜索可叠加
    expect(buildDynamicDiscoverViewModel(followed, { filter: 'following', query: '不存在', now: NOW }).empty).toBe(true);
  });

  it('关注/取消关注：followedNames 持久、对方粉丝 +1、自己关注 +1；isSelf 不可关注', () => {
    expect(isFollowingDynamicProfile(initial, '月月')).toBe(false);
    const followed = toggleDynamicFollow(initial, '月月', NOW);
    expect(followed.followedNames).toEqual(['月月']);
    expect(isFollowingDynamicProfile(followed, '月月')).toBe(true);
    expect(toggleDynamicFollow(followed, '').followedNames).toEqual(['月月']);

    const card = makeCard(initial);
    const moonProfile = buildDynamicProfileViewModel(initial, '月月', { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(moonProfile.isSelf).toBe(false);
    expect(moonProfile.canFollow).toBe(true);
    expect(moonProfile.isFollowing).toBe(false);
    expect(moonProfile.followers).toBe(58);
    const followedMoon = buildDynamicProfileViewModel(followed, '月月', { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(followedMoon.isFollowing).toBe(true);
    expect(followedMoon.followers).toBe(59);
    expect(followedMoon.following).toBe(moonProfile.following);

    const meProfile = buildDynamicProfileViewModel(followed, ME, { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(meProfile.isSelf).toBe(true);
    expect(meProfile.canFollow).toBe(false);
    expect(meProfile.following).toBe(33); // 32 + 我关注的 1 人
    expect(meProfile.signature).toContain('普通日子');
    expect(meProfile.posts.some(item => item.post.id === ownPostId)).toBe(true);

    const unfollowed = toggleDynamicFollow(followed, '月月', NOW);
    expect(unfollowed.followedNames).toEqual([]);
    expect(buildDynamicProfileViewModel(unfollowed, '月月', { userName: ME, now: NOW }).followers).toBe(58);
  });

  it('个人主页：本人/他人/联系人兜底、dynamicBg 应用、帖子合并与默认签名', () => {
    const card = makeCard(initial);
    const moon = buildDynamicProfileViewModel(initial, '月月', { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(moon.name).toBe('月月');
    expect(moon.signature).toBe('收集晚霞和猫。');
    expect(moon.bgStyle.startsWith('linear-gradient(')).toBe(true); // profile.dynamicBg 渐变生效
    expect(moon.posts.map(item => item.post.id)).toEqual([moonPostId]);
    expect(moon.postCount).toBe(1);

    // 去掉 profile，退回联系人资料（签名 / dynamicBg / email / 帖文来自 feed）
    const noMoonProfile: DynamicState = { ...initial, profiles: Object.fromEntries(Object.entries(initial.profiles).filter(([key]) => key !== '月月')) };
    const fallback = buildDynamicProfileViewModel(noMoonProfile, '月月', { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(fallback.signature).toBe('联系人里写的签名');
    expect(fallback.bgStyle).toContain('linear-gradient');
    expect(fallback.email).toBe('yue@example.org');
    expect(fallback.posts.map(item => item.post.id)).toEqual([moonPostId]);
    expect(fallback.isSelf).toBe(false);

    // 未知名字：默认签名、0 帖、渐变兜底
    const unknown = buildDynamicProfileViewModel(initial, '无此人', { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(unknown.signature).toBe('这个人很懒，什么都没写~');
    expect(unknown.posts).toEqual([]);
    expect(unknown.bgStyle).toMatch(/linear-gradient/);
    expect(unknown.isSelf).toBe(false);

    // 本人资料与帖子
    const me = buildDynamicProfileViewModel(initial, ME, { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(me.isSelf).toBe(true);
    expect(me.email).toContain('@school.example');
    expect(me.posts.map(item => item.post.id)).toEqual([ownPostId]);
    expect(me.following).toBe(32);
    expect(me.likes).toBe(412);
  });

  it('编辑资料：签名长度/数字校验、保存并持久化，空签名回退默认句', () => {
    const card = makeCard(initial);
    expect(updateDynamicProfile(initial, ME, { signature: '字'.repeat(61) }, NOW)).toMatchObject({ ok: false, field: 'signature' });
    expect(updateDynamicProfile(initial, ME, { following: '-1' }, NOW)).toMatchObject({ ok: false, field: 'counts' });
    expect(updateDynamicProfile(initial, ME, { followers: 'abc' }, NOW)).toMatchObject({ ok: false, field: 'counts' });
    expect(updateDynamicProfile(initial, ME, { likes: '99999999' }, NOW)).toMatchObject({ ok: false, field: 'counts' });

    const updated = updateDynamicProfile(initial, ME, { signature: '  新的签名  ', following: '33', followers: '60', likes: '500' }, NOW);
    if (!updated.ok) throw new Error(updated.error);
    expect(updated.profile!.signature).toBe('新的签名');
    expect(updated.state.profiles[ME]!.signature).toBe('新的签名');
    expect(updated.state.profiles[ME]!.following).toBe(33);
    expect(updated.state.profiles[ME]!.followers).toBe(60);
    expect(updated.state.profiles[ME]!.likes).toBe(500);
    const reloaded = normalizeDynamicState(JSON.parse(JSON.stringify(updated.state)), { now: NOW + 1000, fallback: 'empty' });
    expect(reloaded.profiles[ME]!.signature).toBe('新的签名');
    expect(reloaded.profiles[ME]!.likes).toBe(500);
    const view = buildDynamicProfileViewModel(updated.state, ME, { userName: ME, user: card.profile.user, now: NOW });
    expect(view.signature).toBe('新的签名');
    expect(view.following).toBe(33);

    const cleared = updateDynamicProfile(updated.state, ME, { signature: '   ' }, NOW);
    if (!cleared.ok) throw new Error(cleared.error);
    expect(cleared.state.profiles[ME]!.signature).toBe('');
    expect(buildDynamicProfileViewModel(cleared.state, ME, { userName: ME, user: card.profile.user, now: NOW }).signature).toBe('这个人很懒，什么都没写~');
  });

  it('通知：按时间排序、单条已读、全部已读、未读计数与空态', () => {
    const model = buildDynamicNotificationsViewModel(initial, { now: NOW });
    expect(model.total).toBe(3);
    expect(model.unread).toBe(2);
    expect(model.empty).toBe(false);
    expect(model.items.map(item => item.kind)).toEqual(['comment', 'like', 'follow']);
    expect(model.items[0]!.from).toBe('林青');
    expect(model.items[0]!.timeLabel).toBe('6分钟前');
    expect(model.items[2]!.timeLabel).toBe('2小时前');
    expect(model.items[0]!.fromInitial).toBe('林');

    const firstId = model.items[0]!.id;
    const readOne = markDynamicNotificationRead(initial, firstId, NOW);
    expect(readOne).not.toBe(initial);
    expect(getUnreadDynamicNotificationCount(readOne)).toBe(1);
    expect(readOne.notifications.find(item => item.id === firstId)!.read).toBe(true);
    // 已读的通知再次标记 → 相同引用（幂等）
    expect(markDynamicNotificationRead(readOne, firstId, NOW)).toBe(readOne);

    const allRead = markAllDynamicNotificationsRead(readOne, NOW);
    expect(getUnreadDynamicNotificationCount(allRead)).toBe(0);
    expect(allRead.notifications.every(item => item.read)).toBe(true);
    expect(markAllDynamicNotificationsRead(allRead, NOW)).toBe(allRead);
    expect(buildDynamicNotificationsViewModel(allRead, { now: NOW }).unread).toBe(0);

    const emptyModel = buildDynamicNotificationsViewModel(createDynamicStateEmpty(NOW), { now: NOW });
    expect(emptyModel.empty).toBe(true);
    expect(emptyModel.unread).toBe(0);
    expect(markDynamicNotificationRead(initial, 'ghost', NOW)).toBe(initial);
  });
});

describe('dynamic · AI ingest', () => {
  it('dynamic JSON：新帖按原顺序进 feed 顶部、image {url,desc} 归一、内嵌 comments、主页自动补齐；幂等', () => {
    const card = makeCard(createDynamicStateEmpty(NOW));
    const text = '<phone_dynamic>' + JSON.stringify({
      date: '2026年12月24日', time: '18:00',
      posts: [
        { name: '青', content: '海边风很大，但心情很好。', image: { url: 'https://example.com/sea.jpg', desc: '傍晚的海面' }, likes: 3, shares: 1, commentCount: 2, comments: [{ name: '舟', time: '10:01', c: '好美' }, { name: '月月', time: '10:02', c: '下次带我去', reply: { name: '舟', time: '10:01' } }] },
        { name: '月月', content: '新发现了一家很好吃的关东煮。', image: '冒着热气的关东煮', likes: 1, comments: [{ name: '林青', time: '10:05', c: '在哪？' }] },
      ],
    }) + '</phone_dynamic>';
    expect(ingestText(card, text, 2)).toEqual([true]);
    const state = dynamicOf(card);
    expect(Object.keys(state.posts)).toHaveLength(2);
    expect(state.feedOrder.map(id => state.posts[id]!.name)).toEqual(['青', '月月']);
    const sea = state.posts[state.feedOrder[0]!]!;
    expect(sea.imageUrl).toBe('https://example.com/sea.jpg');
    expect(sea.imageDesc).toBe('傍晚的海面');
    expect(sea.imagePlaceholder).toBe(false);
    expect(sea.likes).toBe(3);
    expect(sea.commentCount).toBe(2);
    expect(sea.comments).toHaveLength(2);
    expect(buildDynamicCommentTree(sea.comments).find(node => node.comment.name === '舟')!.children.map(child => child.comment.name)).toEqual(['月月']);
    const warm = state.posts[state.feedOrder[1]!]!;
    expect(warm.imageUrl).toBe('');
    expect(warm.imageDesc).toBe('冒着热气的关东煮');
    expect(warm.imagePlaceholder).toBe(true);
    expect(state.profiles['青']!.postIds).toEqual([state.feedOrder[0]!]);
    expect(state.profiles['月月']!.postIds).toEqual([state.feedOrder[1]!]);
    expect(buildDynamicFeedViewModel(state, { now: NOW }).posts).toHaveLength(2);

    // 同一 block 重放 → 跳过
    expect(ingestText(card, text, 2)).toEqual([true]);
    expect(dynamicOf(card).feedOrder).toHaveLength(2);

    // 新 hash 重发相同帖子 → 按 name+content 合并，不重复；再来一条真新帖 → 在最上
    const data = parsePhoneAppBlocks(text)[0]!.data!;
    ingestDynamic(card, data, ctx('dynamic', 'another-hash', { floor: 3 }));
    expect(dynamicOf(card).feedOrder).toHaveLength(2);
    expect(dynamicOf(card).posts[state.feedOrder[0]!]!.comments).toHaveLength(2);

    const moreCard = makeCard(state);
    ingestText(moreCard, '<phone_dynamic>' + JSON.stringify({ posts: [{ name: '林青', content: '一条全新的动态', comments: [] }] }) + '</phone_dynamic>', 3);
    const more = dynamicOf(moreCard);
    expect(more.feedOrder).toHaveLength(3);
    expect(more.posts[more.feedOrder[0]!]!.name).toBe('林青');
    expect(more.feedOrder.slice(1)).toEqual(state.feedOrder);
  });

  it('dynamic 新帖 + 重复已有帖子：保序不重复，用户自己的动态内容不被 AI 覆盖，但评论并集合并', () => {
    const card = makeCard(initial);
    const ownBefore = initial.posts[ownPostId]!;
    const text = '<phone_dynamic>' + JSON.stringify({
      posts: [
        { name: ME, content: ownBefore.content, likes: 99, comments: [{ name: '林青', c: '还没到周末就开心啦', time: '18:20' }] },
        { name: '舟', content: '一条 AI 新动态', likes: 2, comments: [] },
      ],
    }) + '</phone_dynamic>';
    expect(ingestText(card, text, 2)).toEqual([true]);
    const state = dynamicOf(card);
    expect(state.feedOrder).toHaveLength(initial.feedOrder.length + 1);
    expect(state.posts[state.feedOrder[0]!]!.name).toBe('舟');
    const own = state.posts[ownPostId]!;
    expect(own.content).toBe(ownBefore.content);
    expect(own.isOwn).toBe(true);
    expect(own.comments.some(comment => comment.c === '还没到周末就开心啦')).toBe(true);
    expect(own.comments.some(comment => comment.c === '加油，周末见！')).toBe(true);
    expect(own.commentCount).toBe(Math.max(ownBefore.commentCount, own.comments.length));
    // 因 AI 新评论来自林青，且是本人动态 → 通知 +1（未读 3）
    expect(state.notifications.filter(item => item.kind === 'comment' && item.from === '林青' && item.text.includes('还没到周末')).length).toBe(1);
    expect(getUnreadDynamicNotificationCount(state)).toBe(3);
  });

  it('dynamicHome：按 name 合并主页资料/背景与 posts（不直接进 feed）；同内容帖与 feed 互补；重复不叠加', () => {
    const card = makeCard(createDynamicStateEmpty(NOW));
    const home = '<phone_dynamic_home>' + JSON.stringify({
      name: '青', signature: '向海，也向风。', followers: 16, following: 8, likes: 23,
      dynamicBg: 'linear-gradient(135deg, #d0e0ff 0%, #ffe0ee 100%)',
      email: 'qing@example.org',
      posts: [
        { content: '出发去看海', image: { url: '', desc: '车窗外' }, likes: 3, shares: 1, commentCount: 0, comments: [] },
        { content: '到海边了', comments: [{ name: '舟', time: '10:10', c: '玩得开心' }] },
      ],
    }) + '</phone_dynamic_home>';
    expect(ingestText(card, home, 1)).toEqual([true]);
    let state = dynamicOf(card);
    expect(state.feedOrder).toEqual([]);
    expect(Object.keys(state.posts)).toHaveLength(2);
    expect(state.profiles['青']!.signature).toBe('向海，也向风。');
    expect(state.profiles['青']!.followers).toBe(16);
    expect(state.profiles['青']!.following).toBe(8);
    expect(state.profiles['青']!.likes).toBe(23);
    expect(state.profiles['青']!.dynamicBg).toContain('linear-gradient');
    expect(state.profiles['青']!.email).toBe('qing@example.org');
    expect(state.profiles['青']!.postIds).toHaveLength(2);
    const card2 = makeCard(state);
    const profileView = buildDynamicProfileViewModel(state, '青', { userName: ME, user: card2.profile.user, now: NOW });
    expect(profileView.posts.map(item => item.post.content)).toEqual(['出发去看海', '到海边了']);
    expect(profileView.bgStyle).toContain('linear-gradient');
    expect(profileView.posts[0]!.post.imageDesc).toBe('车窗外');
    expect(profileView.posts[0]!.post.imagePlaceholder).toBe(true);

    // 重复 home（不同 hash）不叠加帖子/简介
    const homeData = parsePhoneAppBlocks(home)[0]!.data!;
    ingestDynamic(card, homeData, ctx('dynamicHome', 'home-again', { floor: 2 }));
    state = dynamicOf(card);
    expect(Object.keys(state.posts)).toHaveLength(2);
    expect(state.profiles['青']!.postIds).toHaveLength(2);

    // feed 里出现同内容帖（青）→ 匹配已有 home 帖，进 feed 并合并评论
    const feedCard = makeCard(state);
    ingestText(feedCard, '<phone_dynamic>' + JSON.stringify({
      posts: [{ name: '青', content: '到海边了', comments: [{ name: '月月', time: '10:20', c: '羡慕！' }] }],
    }) + '</phone_dynamic>', 3);
    const merged = dynamicOf(feedCard);
    expect(merged.feedOrder).toHaveLength(1);
    const seaId = merged.feedOrder[0]!;
    expect(merged.posts[seaId]!.comments.map(c => c.name)).toEqual(['舟', '月月']);
    expect(merged.profiles['青']!.postIds.filter(id => id === seaId)).toHaveLength(1);

    // V0.2：phone_* 标签没有属性；主页名写在 JSON 的 name 字段里
    const attrCard = makeCard(createDynamicStateEmpty(NOW));
    ingestText(attrCard, '<phone_dynamic_home>' + JSON.stringify({ name: '月月', signature: '来自属性', posts: [] }) + '</phone_dynamic_home>');
    const attrState = dynamicOf(attrCard);
    expect(attrState.profiles['月月']!.signature).toBe('来自属性');
  });

  it('dyn 单条 + dynamicReply / dcm：目标匹配、评论追加、本人动态产生通知；旧 YAML 兼容', () => {
    const card = makeCard(createDynamicStateEmpty(NOW));
    ingestText(card, '<phone_dyn>' + JSON.stringify({ name: '青', content: '操场的风里有桂花味。', image: '傍晚的操场', likes: 4, comments: [{ name: '舟', time: '20:01', c: '同感' }] }) + '</phone_dyn>', 1);
    let state = dynamicOf(card);
    expect(state.feedOrder).toHaveLength(1);
    const postId = state.feedOrder[0]!;
    expect(state.posts[postId]!.imageDesc).toBe('傍晚的操场');

    // dynamicReply：target name+content → 追加评论；非本人帖不产生通知
    ingestDynamic(card, { target: { name: '青', content: '操场的风里有桂花味。' }, comments: [{ name: '月月', time: '20:03', c: '闻到啦' }] }, ctx('dynamicReply', 'reply-1', { floor: 2 }));
    state = dynamicOf(card);
    expect(state.posts[postId]!.comments.map(c => c.name)).toEqual(['舟', '月月']);
    expect(state.posts[postId]!.commentCount).toBe(2);
    expect(state.notifications).toHaveLength(0);

    // V0.2：回复用 phone_dynamic_reply（JSON target 定位；phone_* 标签不再有 attrs）
    ingestText(card, [
      '<phone_dynamic_reply>',
      JSON.stringify({ target: { name: '青', content: '操场的风里有桂花味。' }, comments: [{ name: '张鹏', time: '20:04', c: '下次一起去' }] }),
      '</phone_dynamic_reply>',
    ].join('\n'), 3);
    state = dynamicOf(card);
    expect(state.posts[postId]!.comments.map(c => c.name)).toEqual(['舟', '月月', '张鹏']);
    expect(state.posts[postId]!.commentCount).toBe(3);

    // 本人动态：dynamicReply 目标本人 + content → 追加评论、生成未读评论通知；重发（新 hash）不重复
    const ownText = '<phone_dynamic>' + JSON.stringify({ posts: [{ name: ME, content: '我的新动态', comments: [] }] }) + '</phone_dynamic>';
    const ownCard = makeCard(createDynamicStateEmpty(NOW));
    ingestText(ownCard, ownText, 1);
    let ownState = dynamicOf(ownCard);
    const oid = ownState.feedOrder[0]!;
    const reply = { target: { name: ME, content: '我的新动态' }, comments: [{ name: '林青', time: '18:40', c: '期待！' }] };
    ingestDynamic(ownCard, reply, ctx('dynamicReply', 'own-reply-1', { floor: 2 }));
    ownState = dynamicOf(ownCard);
    expect(ownState.posts[oid]!.comments).toHaveLength(1);
    expect(ownState.posts[oid]!.commentCount).toBe(1);
    expect(ownState.notifications).toHaveLength(1);
    expect(ownState.notifications[0]).toMatchObject({ kind: 'comment', from: '林青', postId: oid, read: false });
    expect(ownState.notifications[0]!.text).toContain('期待！');
    expect(getUnreadDynamicNotificationCount(ownState)).toBe(1);
    ingestDynamic(ownCard, reply, ctx('dynamicReply', 'own-reply-2', { floor: 3 }));
    expect(dynamicOf(ownCard).posts[oid]!.comments).toHaveLength(1);
    expect(dynamicOf(ownCard).notifications).toHaveLength(1);

    const yamlCard = makeCard(createDynamicStateEmpty(NOW));
    ingestText(yamlCard, [
      '<phone_dynamic>',
      '```yaml',
      'posts:',
      '  - name: 月月',
      '    content: YAML 动态也要能读',
      '    image: 车窗',
      '    likes: 8',
      '    comments:',
      '      - name: 青',
      '        c: 好',
      '        time: "10:00"',
      '```',
      '</phone_dynamic>',
    ].join('\n'));
    const ys = dynamicOf(yamlCard);
    expect(ys.feedOrder).toHaveLength(1);
    expect(ys.posts[ys.feedOrder[0]!]!.imageDesc).toBe('车窗');
    expect(ys.posts[ys.feedOrder[0]!]!.comments[0]!.time).toBe('10:00');
  });

  it('坏数据/未知 type：已识别 type 消耗且不抛错、未知 type 返回 false；坏目标/空 posts 不产生脏数据', () => {
    const card = makeCard(createDynamicStateEmpty(NOW));
    expect(ingestDynamic(card, { posts: [{ name: '坏', content: '   ' }, null, 3, { name: '无正文' }] }, ctx('dynamic', 'bad-1'))).toBe(true);
    expect(dynamicOf(card).feedOrder).toEqual([]);
    expect(ingestDynamic(card, { posts: 'oops', profiles: null }, ctx('dyn', 'bad-2'))).toBe(true);
    expect(ingestDynamic(card, { title: 'x' }, ctx('liveList', 'bad-3'))).toBe(false);
    expect(dynamicOf(card).feedOrder).toEqual([]);

    const targetCard = makeCard(initial);
    const before = JSON.stringify(initial);
    expect(ingestDynamic(targetCard, { target: { name: '查无此人', content: '不存在的动态' }, comments: [{ name: '甲', c: '坏评论' }] }, ctx('dynamicReply', 'bad-target'))).toBe(true);
    expect(dynamicOf(targetCard).feedOrder).toEqual(initial.feedOrder);
    expect(JSON.stringify(initial)).toBe(before);
    expect(ingestDynamic(targetCard, { name: '甲', c: '没有目标' }, ctx('dcm', 'bad-target-2'))).toBe(true);
    expect(dynamicOf(targetCard).feedOrder).toEqual(initial.feedOrder);
  });
});

describe('dynamic · F6 底栏修复（源码契约 + 视图模型）', () => {
  it('View 具备 首页/发现/通知/我的/＋ 的真实入口、统一底栏与评论输入；不存在“我的回手机首页”写死跳转', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/modules/dynamic/View.vue'), 'utf8');
    for (const marker of [
      "data-sp-test=\"dynamic-app\"",
      "data-sp-test=\"dynamic-nav-home\"",
      "data-sp-test=\"dynamic-nav-discover\"",
      "data-sp-test=\"dynamic-nav-notifications\"",
      "data-sp-test=\"dynamic-nav-profile\"",
      "data-sp-test=\"dynamic-publish-open\"",
      "data-sp-test=\"dynamic-unread-badge\"",
      "data-sp-test=\"dynamic-mark-all-read\"",
      "data-sp-test=\"dynamic-follow-toggle\"",
      "data-sp-test=\"dynamic-comment-input\"",
      "data-sp-test=\"dynamic-comment-submit\"",
      "'dynamic-like-' + i",
      "'dynamic-post-' + i",
      "navTo('profile')",
      "navTo('home')",
      "navTo('discover')",
      "navTo('notifications')",
      'openProfile(item.post.name)',
    ]) {
      expect(source, `missing ${marker}`).toContain(marker);
    }
    // 旧 F6 bug：底部“我的”调用 activeApp='home' → 手机首页。新实现只切 module 内部 view。
    expect(source).not.toContain("activeApp='home'");
    expect(source).not.toContain('activeApp="home"');
    expect(source).not.toMatch(/window\.confirm\b|window\.alert\b/);
    expect(source).not.toMatch(/\bconfirm\s*\(/);
    // 不依赖外部字体/图片（输入框 placeholder 的示例 URL 不算资源引用）
    expect(source).not.toMatch(/(?:src|url\()\s*["']?https?:\/\//i);
  });

  it('四个底栏目标各有真实数据/视图函数：我的=本人主页而不是首页，发现/通知/首页都有内容', () => {
    const card = makeCard(initial);
    // 我的
    const me = buildDynamicProfileViewModel(initial, ME, { userName: ME, user: card.profile.user, contacts: card.profile.contacts, now: NOW });
    expect(me.isSelf).toBe(true);
    expect(me.name).toBe(ME);
    expect(me.posts.length).toBeGreaterThan(0);
    // 首页
    expect(buildDynamicFeedViewModel(initial, { now: NOW }).posts.length).toBeGreaterThan(0);
    // 发现
    expect(buildDynamicDiscoverViewModel(initial, { now: NOW }).posts.length).toBeGreaterThan(0);
    // 通知（含未读）
    const notices = buildDynamicNotificationsViewModel(initial, { now: NOW });
    expect(notices.items.length).toBeGreaterThan(0);
    expect(notices.unread).toBe(2);
    // 发布 → 回首页（feed 顶部），且没有回手机首页的副作用
    const pub = publishDynamicPost(initial, { content: 'F6 回归发布' }, { author: ME, now: NOW });
    if (!pub.ok) throw new Error(pub.error);
    expect(buildDynamicFeedViewModel(pub.state, { now: NOW }).posts[0]!.post.content).toBe('F6 回归发布');
    expect('activeApp' in pub.state).toBe(false);
  });
});
