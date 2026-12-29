import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ingestPhoneAppContentFromText, resetAppContentCaptureState } from '../src/app/app-content-capture';
import { phoneStore, stopStore } from '../src/app/store';
import { getModuleState, setModuleState, type CardState } from '../src/core/card-state';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import { phoneModules } from '../src/modules/registry';
import { resetForumSource } from '../src/modules/forum/ingest';
import { resetDynamicSource } from '../src/modules/dynamic/ingest';
import {
  addForumComment,
  createForumStateEmpty,
  normalizeForumState,
  publishForumPost,
  toggleForumLike,
  type ForumPost,
  type ForumState,
} from '../src/modules/forum/view-model';
import {
  addDynamicComment,
  createDynamicStateEmpty,
  normalizeDynamicState,
  publishDynamicPost,
  pushDynamicNotification,
  toggleDynamicLike,
  type DynamicPost,
  type DynamicState,
} from '../src/modules/dynamic/view-model';

const USER = '小铃';
const CHAT = 'chat-a';
const FLOOR = 2;

function fakeState(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u', name: USER, nickname: USER, avatar: '', roleCode: 0 },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function block(type: string, payload: unknown, attrs = ''): string {
  return `<phone_${snakeType(type)}>${JSON.stringify(payload)}</phone_${snakeType(type)}>`;
}

function send(text: string, options: { chatId?: string; floor?: number | null } = {}) {
  return ingestPhoneAppContentFromText(text, { chatId: CHAT, floor: FLOOR, ...options });
}

function rawModule<T>(id: string): T | undefined {
  return (phoneStore.state!.modules as Record<string, T | undefined>)[id];
}

function forumOf(): ForumState {
  return normalizeForumState(getModuleState<unknown>(phoneStore.state!, 'forum', undefined), { fallback: 'empty' });
}

function dynamicOf(): DynamicState {
  return normalizeDynamicState(getModuleState<unknown>(phoneStore.state!, 'dynamic', undefined), { fallback: 'empty', userName: USER });
}

function saveForum(state: ForumState): void {
  setModuleState(phoneStore.state!, 'forum', state);
}

function saveDynamic(state: DynamicState): void {
  setModuleState(phoneStore.state!, 'dynamic', state);
}

function forumPostByTitle(state: ForumState, title: string): ForumPost {
  const post = Object.values(state.posts).find(item => item.title === title);
  if (!post) throw new Error(`forum post not found: ${title}`);
  return post;
}

function dynamicPostByContent(state: DynamicState, content: string): DynamicPost {
  const post = Object.values(state.posts).find(item => item.content === content);
  if (!post) throw new Error(`dynamic post not found: ${content}`);
  return post;
}

beforeEach(() => {
  phoneStore.state = fakeState();
  phoneStore.character = null;
  resetAppContentCaptureState();
});

afterEach(() => {
  phoneStore.state = null;
  stopStore();
});

function snakeType(value: string): string {
  return value.replace(/([A-Z])/g, '_$1').toLowerCase();
}

describe('0.2.1 forum 同层重生成对账', () => {
  it('同层重新生成：旧帖与旧评论消失，新帖与新评论出现，旧 appliedHashes 被清掉', () => {
    const v1 = [
      block('forum', { nearby: [{ title: '旧帖', author: '月月', content: '旧正文', comments: [{ name: '张鹏', time: '17:20', c: '旧评论' }] }] }),
      block('forumComment', { title: '旧帖', comments: [{ name: '青', time: '17:25', c: '旧增量评论' }] }),
    ].join('\n');
    const hashes1 = parsePhoneAppBlocks(v1).map(item => item.hash);
    const first = send(v1);
    expect(first).toMatchObject({ applied: 2, reset: 0 });

    let state = forumOf();
    expect(Object.values(state.posts).map(post => post.title)).toEqual(['旧帖']);
    const oldPost = forumPostByTitle(state, '旧帖');
    expect(oldPost.comments.map(comment => comment.c)).toEqual(['旧评论', '旧增量评论']);
    expect(oldPost.source).toEqual({ chatId: CHAT, floor: FLOOR, blockHash: expect.any(String) });
    expect(oldPost.comments.every(comment => comment.source?.chatId === CHAT && comment.source.floor === FLOOR)).toBe(true);

    const v2 = [
      block('forum', { discover: [{ title: '新帖', author: '青', content: '新正文', comments: [{ name: '月月', time: '18:05', c: '新评论' }] }] }),
      block('forumComment', { title: '新帖', comments: [{ name: '张鹏', time: '18:09', c: '新增量评论' }] }),
    ].join('\n');
    const second = send(v2);
    expect(second).toMatchObject({ applied: 2, reset: 2 });

    state = forumOf();
    expect(Object.values(state.posts).map(post => post.title)).toEqual(['新帖']);
    const newPost = forumPostByTitle(state, '新帖');
    expect(newPost.comments.map(comment => comment.c)).toEqual(['新评论', '新增量评论']);
    expect(newPost.source).toEqual({ chatId: CHAT, floor: FLOOR, blockHash: expect.any(String) });
    expect(newPost.comments.every(comment => comment.source?.floor === FLOOR)).toBe(true);
    expect(state.boards.nearby).toEqual([]);
    expect(state.boards.discover).toEqual([newPost.id]);
    // 旧块哈希已由共享捕获器从 appliedHashes 移除，只保留当前正文的块。
    expect(state.appliedHashes.some(hash => hashes1.includes(hash))).toBe(false);
    expect(state.appliedHashes).toHaveLength(2);
  });

  it('同层两个同类型块各自保留：只改第二块时第一块仍以原来源重新入库', () => {
    const firstBlock = block('forum', { nearby: [{ title: '同层块一', author: '月月', content: '块一正文' }] });
    const secondOld = block('forum', { nearby: [{ title: '同层块二旧', author: '青', content: '块二旧正文' }] });
    const secondNew = block('forum', { nearby: [{ title: '同层块二新', author: '青', content: '块二新正文' }] });
    const firstHash = parsePhoneAppBlocks(firstBlock)[0]!.hash;

    send([firstBlock, secondOld].join('\n'));
    let state = forumOf();
    expect(Object.values(state.posts).map(post => post.title).sort()).toEqual(['同层块一', '同层块二旧'].sort());
    expect(state.boards.nearby).toHaveLength(2);

    const second = send([firstBlock, secondNew].join('\n'));
    expect(second).toMatchObject({ applied: 2, reset: 2 });
    state = forumOf();
    expect(Object.values(state.posts).map(post => post.title).sort()).toEqual(['同层块一', '同层块二新'].sort());
    expect(state.boards.nearby).toHaveLength(2);
    expect(forumPostByTitle(state, '同层块一').source).toMatchObject({ chatId: CHAT, floor: FLOOR, blockHash: firstHash });
    expect(forumPostByTitle(state, '同层块二新').source).toMatchObject({ chatId: CHAT, floor: FLOOR });
  });

  it('块被删除（重新生成只剩纯文本）后清理该层数据，其它楼层与其它聊天不受影响', () => {
    const floor2Text = block('forum', { nearby: [{ title: '层二帖', author: '月月', content: '层二正文' }] });
    const floor3Text = block('forum', { nearby: [{ title: '层三帖', author: '青', content: '层三正文' }] });
    const floor2Hash = parsePhoneAppBlocks(floor2Text)[0]!.hash;
    const floor3Hash = parsePhoneAppBlocks(floor3Text)[0]!.hash;
    send(floor2Text, { floor: 2 });
    send(floor3Text, { floor: 3 });
    send(block('forum', { nearby: [{ title: '聊天B帖', author: '舟', content: '聊天B正文' }] }), { chatId: 'chat-b', floor: 2 });

    const plain = send('这一段重新生成后没有任何手机 App 内容。', { floor: 2 });
    expect(plain).toMatchObject({ blocks: 0, reset: 1, applied: 0 });

    const state = forumOf();
    expect(Object.values(state.posts).map(post => post.title).sort()).toEqual(['层三帖', '聊天B帖'].sort());
    expect(state.appliedHashes).not.toContain(floor2Hash);
    expect(state.appliedHashes).toContain(floor3Hash);
  });

  it('清理所有帖子里的过期 AI 评论：其它楼层写入的评论被移除，帖子保留原楼层来源与评论', () => {
    send(block('forum', {
      nearby: [{ title: '层二帖', author: '月月', content: '层二正文', comments: [{ name: '张鹏', time: '17:20', c: '层二AI评论' }] }],
    }), { floor: 2 });
    send(block('forumComment', { title: '层二帖', comments: [{ name: '青', time: '18:05', c: '层三AI评论' }] }), { floor: 3 });
    let state = forumOf();
    expect(forumPostByTitle(state, '层二帖').comments.map(comment => comment.c)).toEqual(['层二AI评论', '层三AI评论']);

    const second = send('层三重新生成后只剩纯文本。', { floor: 3 });
    expect(second).toMatchObject({ reset: 1, applied: 0 });
    state = forumOf();
    const post = forumPostByTitle(state, '层二帖');
    expect(post.source).toMatchObject({ chatId: CHAT, floor: 2 });
    expect(post.comments.map(comment => comment.c)).toEqual(['层二AI评论']);
    expect(post.comments[0]!.source).toMatchObject({ chatId: CHAT, floor: 2 });
    expect(post.commentCount).toBe(1);
    expect(state.boards.nearby).toContain(post.id);
  });

  it('本地帖 / 本地评论 / 本地点赞 pin 保护：无互动的 AI 帖删除，pin 的保留并只移除过期 AI 评论', () => {
    const v1 = block('forum', {
      nearby: [
        { title: 'AI帖A', author: '月月', content: 'A正文', comments: [{ name: '张鹏', time: '17:20', c: 'A的AI评论' }] },
        { title: 'AI帖B', author: '青', content: 'B正文', comments: [{ name: '月月', time: '17:22', c: 'B的AI评论' }] },
        { title: 'AI帖D', author: '舟', content: 'D正文' },
      ],
    });
    send(v1);
    let state = forumOf();
    const postAId = forumPostByTitle(state, 'AI帖A').id;
    const postBId = forumPostByTitle(state, 'AI帖B').id;
    const postDId = forumPostByTitle(state, 'AI帖D').id;

    // 本地点赞 B、本地评论 A；再本地发一帖 L。
    state = toggleForumLike(state, postBId, Date.now());
    const commented = addForumComment(state, postAId, { content: '我的本地评论', name: USER, time: '18:00' }, { now: Date.now() });
    if (!commented.ok) throw new Error(commented.error);
    const published = publishForumPost(commented.state, { title: '我的本地帖', content: '本地正文', board: 'nearby', author: USER }, Date.now());
    if (!published.ok) throw new Error(published.error);
    const localId = published.post!.id;
    saveForum(published.state);

    const second = send(block('forum', { nearby: [{ title: 'AI帖C', author: '晨', content: 'C正文' }] }));
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    state = forumOf();

    // A：有本地评论 → pin，清 source；AI 评论移除，本地评论保留，计数修正。
    const postA = state.posts[postAId]!;
    expect(postA).toBeTruthy();
    expect(postA.source).toBeUndefined();
    expect(postA.comments.map(comment => comment.c)).toEqual(['我的本地评论']);
    expect(postA.comments[0]!.isOwn).toBe(true);
    expect(postA.comments[0]!.source).toBeUndefined();
    expect(postA.commentCount).toBe(1);

    // B：本地点赞 → pin，清 source；AI 评论移除，点赞保留。
    const postB = state.posts[postBId]!;
    expect(postB).toBeTruthy();
    expect(postB.source).toBeUndefined();
    expect(postB.comments).toEqual([]);
    expect(postB.commentCount).toBe(0);
    expect(state.likedPostIds).toContain(postBId);
    expect(state.boards.nearby).toContain(postBId);

    // D：无本地互动 → 整帖删除，板块引用清理。
    expect(state.posts[postDId]).toBeUndefined();
    expect(state.boards.nearby).not.toContain(postDId);
    expect(state.likedPostIds).not.toContain(postDId);

    // L：本地帖永久保留；C：新 AI 帖带新 source。
    const local = state.posts[localId]!;
    expect(local).toBeTruthy();
    expect(local.isOwn).toBe(true);
    expect(local.source).toBeUndefined();
    expect(local.title).toBe('我的本地帖');
    const postC = forumPostByTitle(state, 'AI帖C');
    expect(postC.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.boards.nearby.slice().sort()).toEqual([postAId, postBId, localId, postC.id].sort());
  });

  it('AI 评论块（forumComment）写入来源；重新生成后只清评论，本地帖与本地评论保留，commentCount 修正', () => {
    const published = publishForumPost(createForumStateEmpty(Date.now()), { title: '我的本地帖', content: '本地正文', board: 'nearby', author: USER }, Date.now());
    if (!published.ok) throw new Error(published.error);
    const localId = published.post!.id;
    const commented = addForumComment(published.state, localId, { content: '我的本地评论', name: USER, time: '18:00' }, { now: Date.now() });
    if (!commented.ok) throw new Error(commented.error);
    saveForum(commented.state);

    const reply = send(block('forumComment', { title: '我的本地帖', comments: [{ name: '青', time: '18:10', c: 'AI评论' }] }));
    expect(reply).toMatchObject({ applied: 1, reset: 0 });
    let state = forumOf();
    let post = state.posts[localId]!;
    expect(post.source).toBeUndefined();
    expect(post.comments.map(comment => comment.c)).toEqual(['我的本地评论', 'AI评论']);
    expect(post.comments.find(comment => comment.c === 'AI评论')!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(post.comments.find(comment => comment.c === '我的本地评论')!.source).toBeUndefined();
    expect(post.commentCount).toBe(2);

    const plain = send('重新生成后没有论坛块，只剩普通剧情。');
    expect(plain).toMatchObject({ reset: 1, applied: 0 });
    state = forumOf();
    post = state.posts[localId]!;
    expect(post).toBeTruthy();
    expect(post.isOwn).toBe(true);
    expect(post.source).toBeUndefined();
    expect(post.comments.map(comment => comment.c)).toEqual(['我的本地评论']);
    expect(post.commentCount).toBe(1);
    expect(state.boards.nearby).toContain(localId);
  });

  it('AI payload 自带的 isOwn/isMyPost/source 不可信：写真实来源，按真实楼层清理', () => {
    send(block('forum', {
      nearby: [{
        title: '带假来源的AI帖', author: USER, content: 'AI正文', isOwn: true, isMyPost: true,
        source: { chatId: 'evil-chat', floor: 99, blockHash: 'evil-hash' },
        comments: [{ name: '月月', time: '17:20', c: '假装本地评论', isOwn: true, source: { chatId: 'evil-chat', floor: 99, blockHash: 'evil-c' } }],
      }],
    }));
    let state = forumOf();
    const post = forumPostByTitle(state, '带假来源的AI帖');
    expect(post.source).toEqual({ chatId: CHAT, floor: FLOOR, blockHash: expect.any(String) });
    expect(post.isOwn).toBe(false);
    expect(post.comments).toHaveLength(1);
    expect(post.comments[0]!.isOwn).toBeFalsy();
    expect(post.comments[0]!.source).toEqual({ chatId: CHAT, floor: FLOOR, blockHash: expect.any(String) });

    // 假来源楼层不命中：保留。
    resetForumSource(phoneStore.state!, { chatId: 'evil-chat', floor: 99, blockHashes: ['evil-hash'] });
    expect(forumPostByTitle(forumOf(), '带假来源的AI帖')).toBeTruthy();
    // 真实来源楼层命中：整帖删除。
    resetForumSource(phoneStore.state!, { chatId: CHAT, floor: FLOOR, blockHashes: [] });
    expect(Object.values(forumOf().posts)).toHaveLength(0);
  });

  it('无 source 旧数据保留；重复调用 resetSource 幂等且不改写 state', () => {
    send(block('forum', { nearby: [{ title: '该删的AI帖', author: '月月', content: 'AI正文' }] }));
    const now = Date.now();
    let state = forumOf();
    state.posts['forum-legacy'] = {
      id: 'forum-legacy', title: '无来源旧帖', author: '舟', board: 'nearby', content: '旧数据', category: '',
      views: 0, likes: 0, hot: '', time: '', date: '', commentCount: 1,
      comments: [
        { id: 'legacy-c-1', name: '甲', time: '', c: '无来源旧评论一', createdAt: now },
        { id: 'legacy-c-2', name: '乙', time: '', c: '无来源旧评论二', createdAt: now },
      ],
      isOwn: false, createdAt: now, updatedAt: now,
    };
    state.boards.nearby.push('forum-legacy');
    saveForum(state);
    const hashesBefore = forumOf().appliedHashes.slice();

    resetForumSource(phoneStore.state!, { chatId: CHAT, floor: FLOOR, blockHashes: [] });
    const firstRaw = rawModule<ForumState>('forum');
    const afterFirst = forumOf();
    expect(Object.values(afterFirst.posts).map(post => post.title)).toEqual(['无来源旧帖']);
    expect(afterFirst.posts['forum-legacy']!.comments.map(comment => comment.c)).toEqual(['无来源旧评论一', '无来源旧评论二']);
    expect(afterFirst.posts['forum-legacy']!.source).toBeUndefined();
    // resetSource 不碰 appliedHashes（由共享捕获器统一处理）。
    expect(afterFirst.appliedHashes).toEqual(hashesBefore);

    resetForumSource(phoneStore.state!, { chatId: CHAT, floor: FLOOR, blockHashes: [] });
    expect(rawModule<ForumState>('forum')).toBe(firstRaw);
    expect(Object.values(forumOf().posts).map(post => post.title)).toEqual(['无来源旧帖']);
  });
});

describe('0.2.1 dynamic 同层重生成对账', () => {
  it('同层重新生成：旧帖、旧评论、AI 通知消失；feedOrder / 主页 postIds 清理；新内容出现', () => {
    const v1 = block('dynamic', {
      posts: [{
        id: 'dyn-old-ai', name: USER, content: '旧 AI 本人动态', likes: 3,
        comments: [{ name: '月月', time: '18:01', c: '旧AI评论' }],
      }],
    });
    const first = send(v1);
    expect(first).toMatchObject({ applied: 1, reset: 0 });
    let state = dynamicOf();
    const oldPost = state.posts['dyn-old-ai']!;
    expect(oldPost.isOwn).toBe(true); // 作者 == 当前用户
    expect(oldPost.source).toEqual({ chatId: CHAT, floor: FLOOR, blockHash: expect.any(String) });
    expect(oldPost.comments[0]!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.feedOrder).toEqual(['dyn-old-ai']);
    expect(state.profiles[USER]!.postIds).toEqual(['dyn-old-ai']);
    const oldNotifs = state.notifications.filter(item => item.kind === 'comment');
    expect(oldNotifs).toHaveLength(1);
    expect(oldNotifs[0]!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });

    const v2 = block('dynamic', {
      posts: [{
        id: 'dyn-new-ai', name: '青', content: '新 AI 动态',
        comments: [{ name: '月月', time: '18:10', c: '新AI评论' }],
      }],
    });
    const second = send(v2);
    expect(second).toMatchObject({ applied: 1, reset: 1 });
    state = dynamicOf();
    expect(state.posts['dyn-old-ai']).toBeUndefined();
    expect(state.feedOrder).toEqual(['dyn-new-ai']);
    expect(state.profiles[USER]!.postIds).toEqual([]);
    expect(state.notifications.filter(item => item.kind === 'comment')).toEqual([]);
    expect(state.profiles['青']!.postIds).toEqual(['dyn-new-ai']);
    expect(state.posts['dyn-new-ai']!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.posts['dyn-new-ai']!.comments.map(comment => comment.c)).toEqual(['新AI评论']);
  });

  it('同层两个同类型 dynamic 块各自保留：只改第二块时第一块仍在且来源为其原 blockHash', () => {
    const firstBlock = block('dynamic', { posts: [{ id: 'dyn-block-a', name: '月月', content: '块A动态' }] });
    const secondOld = block('dynamic', { posts: [{ id: 'dyn-block-b-old', name: '青', content: '块B旧动态' }] });
    const secondNew = block('dynamic', { posts: [{ id: 'dyn-block-b-new', name: '青', content: '块B新动态' }] });
    const firstHash = parsePhoneAppBlocks(firstBlock)[0]!.hash;

    send([firstBlock, secondOld].join('\n'));
    let state = dynamicOf();
    expect(Object.keys(state.posts).sort()).toEqual(['dyn-block-a', 'dyn-block-b-old'].sort());
    expect(state.feedOrder).toEqual(['dyn-block-b-old', 'dyn-block-a']);
    expect(state.profiles['青']!.postIds).toEqual(['dyn-block-b-old']);

    const second = send([firstBlock, secondNew].join('\n'));
    expect(second).toMatchObject({ applied: 2, reset: 2 });
    state = dynamicOf();
    expect(Object.keys(state.posts).sort()).toEqual(['dyn-block-a', 'dyn-block-b-new'].sort());
    expect(state.feedOrder).toEqual(['dyn-block-b-new', 'dyn-block-a']);
    expect(state.posts['dyn-block-a']!.source).toMatchObject({ chatId: CHAT, floor: FLOOR, blockHash: firstHash });
    expect(state.posts['dyn-block-b-new']!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.profiles['月月']!.postIds).toEqual(['dyn-block-a']);
    expect(state.profiles['青']!.postIds).toEqual(['dyn-block-b-new']);
  });

  it('dynamicReply 重新生成：旧 AI 评论与旧通知消失，新评论与新通知出现（本人动态）', () => {
    const postBlock = block('dynamic', { posts: [{ id: 'dyn-reply-target', name: USER, content: '我的AI动态', comments: [] }] });
    const v1 = [
      postBlock,
      block('dynamicReply', { target: { name: USER, content: '我的AI动态' }, comments: [{ name: '林青', time: '18:05', c: '旧AI回复' }] }),
    ].join('\n');
    const first = send(v1);
    expect(first).toMatchObject({ applied: 2, reset: 0 });
    let state = dynamicOf();
    let post = state.posts['dyn-reply-target']!;
    expect(post.comments.map(comment => comment.c)).toEqual(['旧AI回复']);
    expect(post.comments[0]!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.notifications.filter(item => item.kind === 'comment').map(item => item.text)).toEqual([
      expect.stringContaining('旧AI回复'),
    ]);

    const v2 = [
      postBlock,
      block('dynamicReply', { target: { name: USER, content: '我的AI动态' }, comments: [{ name: '林青', time: '18:15', c: '新AI回复' }] }),
    ].join('\n');
    const second = send(v2);
    expect(second).toMatchObject({ applied: 2, reset: 2 });
    state = dynamicOf();
    post = state.posts['dyn-reply-target']!;
    expect(post.comments.map(comment => comment.c)).toEqual(['新AI回复']);
    expect(post.comments[0]!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.notifications.filter(item => item.kind === 'comment')).toHaveLength(1);
    expect(state.notifications[0]!.text).toContain('新AI回复');
    expect(state.notifications[0]!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
  });

  it('本地帖 / 本地评论 / 本地点赞 pin 保护：无互动 AI 帖（含作者=我）删除，pin 的保留并移除过期 AI 评论与通知', () => {
    const v1 = block('dynamic', {
      posts: [
        { id: 'dyn-pin-comment', name: '月月', content: '有本地评论的AI动态', comments: [{ name: '张鹏', time: '17:20', c: 'AI旧评论一' }] },
        { id: 'dyn-pin-like', name: '青', content: '被本地点赞的AI动态', comments: [{ name: '月月', time: '17:22', c: 'AI旧评论二' }] },
        { id: 'dyn-plain-ai', name: '舟', content: '无互动AI动态', comments: [] },
        { id: 'dyn-own-ai', name: USER, content: 'AI本人动态', comments: [{ name: '林青', time: '17:25', c: 'AI给本人的评论' }] },
      ],
    });
    send(v1);
    let state = dynamicOf();
    state = toggleDynamicLike(state, 'dyn-pin-like', Date.now());
    const commented = addDynamicComment(state, 'dyn-pin-comment', { content: '我的本地评论', name: USER, time: '18:00' }, { now: Date.now() });
    if (!commented.ok) throw new Error(commented.error);
    const published = publishDynamicPost(commented.state, { content: '我的本地动态' }, { author: USER, now: Date.now() });
    if (!published.ok) throw new Error(published.error);
    const localId = published.post!.id;
    saveDynamic(published.state);

    const second = send(block('dynamic', { posts: [{ id: 'dyn-new', name: '晨', content: '新动态' }] }));
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    state = dynamicOf();

    // 有本地评论 → pin，清 source；AI 评论移除，本地评论保留，计数修正。
    const pinnedByComment = state.posts['dyn-pin-comment']!;
    expect(pinnedByComment).toBeTruthy();
    expect(pinnedByComment.source).toBeUndefined();
    expect(pinnedByComment.comments.map(comment => comment.c)).toEqual(['我的本地评论']);
    expect(pinnedByComment.comments[0]!.isOwn).toBe(true);
    expect(pinnedByComment.commentCount).toBe(1);
    expect(state.profiles['月月']!.postIds).toContain('dyn-pin-comment');

    // 本地点赞 → pin，清 source；AI 评论移除，点赞保留。
    const pinnedByLike = state.posts['dyn-pin-like']!;
    expect(pinnedByLike).toBeTruthy();
    expect(pinnedByLike.source).toBeUndefined();
    expect(pinnedByLike.comments).toEqual([]);
    expect(pinnedByLike.commentCount).toBe(0);
    expect(state.likedPostIds).toContain('dyn-pin-like');
    expect(state.profiles['青']!.postIds).toContain('dyn-pin-like');

    // 无本地互动 → 删除（作者=我的 AI 帖也一样，来源凭证优先于 isOwn）。
    expect(state.posts['dyn-plain-ai']).toBeUndefined();
    expect(state.feedOrder).not.toContain('dyn-plain-ai');
    expect(state.profiles['舟']!.postIds).not.toContain('dyn-plain-ai');
    expect(state.profiles['舟']).toBeTruthy(); // 主页本地数据保留
    expect(state.posts['dyn-own-ai']).toBeUndefined();
    expect(state.profiles[USER]!.postIds).not.toContain('dyn-own-ai');
    expect(state.notifications.filter(item => item.text.includes('AI给本人的评论'))).toEqual([]);

    // 本地帖保留；新 AI 帖带新来源。
    const localPost = state.posts[localId]!;
    expect(localPost).toBeTruthy();
    expect(localPost.isOwn).toBe(true);
    expect(localPost.source).toBeUndefined();
    expect(state.profiles[USER]!.postIds).toContain(localId);
    expect(state.feedOrder).toContain(localId);
    expect(state.posts['dyn-new']!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.feedOrder[0]).toBe('dyn-new');
  });

  it('本地帖上的 AI 评论与通知带 source；重新生成后只清 AI 评论/通知，本地内容保留；无 source 通知保留', () => {
    const now = Date.now();
    const published = publishDynamicPost(createDynamicStateEmpty(now), { content: '我的本地动态' }, { author: USER, now });
    if (!published.ok) throw new Error(published.error);
    const localId = published.post!.id;
    const commented = addDynamicComment(published.state, localId, { content: '我的本地评论', name: USER, time: '18:00' }, { now });
    if (!commented.ok) throw new Error(commented.error);
    const withLocalNotice = pushDynamicNotification(commented.state, { kind: 'follow', from: '小满', text: '关注了你' }, now);
    saveDynamic(withLocalNotice);

    const reply = send(block('dynamicReply', {
      target: { name: USER, content: '我的本地动态' },
      comments: [{ name: '林青', time: '18:05', c: 'AI评论本地帖' }],
    }));
    expect(reply).toMatchObject({ applied: 1, reset: 0 });
    let state = dynamicOf();
    let post = state.posts[localId]!;
    expect(post.source).toBeUndefined();
    expect(post.comments.map(comment => comment.c)).toEqual(['我的本地评论', 'AI评论本地帖']);
    expect(post.comments.find(comment => comment.c === 'AI评论本地帖')!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(post.commentCount).toBe(2);
    const aiNotice = state.notifications.find(item => item.text.includes('AI评论本地帖'))!;
    expect(aiNotice).toBeTruthy();
    expect(aiNotice.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.notifications.filter(item => item.kind === 'follow')).toHaveLength(1);

    const plain = send('重新生成后没有动态块，只剩普通剧情。');
    expect(plain).toMatchObject({ reset: 1, applied: 0 });
    state = dynamicOf();
    post = state.posts[localId]!;
    expect(post).toBeTruthy();
    expect(post.isOwn).toBe(true);
    expect(post.source).toBeUndefined();
    expect(post.comments.map(comment => comment.c)).toEqual(['我的本地评论']);
    expect(post.comments[0]!.isOwn).toBe(true);
    expect(post.commentCount).toBe(1);
    expect(state.notifications.map(item => item.kind)).toEqual(['follow']);
    expect(state.notifications[0]!.source).toBeUndefined();
    expect(state.feedOrder).toEqual([localId]);
    expect(state.profiles[USER]!.postIds).toEqual([localId]);
  });

  it('dynamicHome：重新生成后主页帖删除、profiles[].postIds 清理、AI 通知清理；profile 本地/AI 资料不回退（已知边界）', () => {
    const home = block('dynamicHome', {
      name: '青', signature: 'AI 覆写的签名', followers: 66, following: 12,
      dynamicBg: 'linear-gradient(135deg, #d0e0ff 0%, #ffe0ee 100%)',
      posts: [{ id: 'dyn-home-1', content: '主页里的AI动态', comments: [{ name: '月月', time: '17:20', c: '主页AI评论' }] }],
    }, ' character="青"');
    send(home);
    let state = dynamicOf();
    expect(state.profiles['青']!.postIds).toEqual(['dyn-home-1']);
    expect(state.profiles['青']!.signature).toBe('AI 覆写的签名');
    expect(state.profiles['青']!.followers).toBe(66);
    expect(state.posts['dyn-home-1']!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.posts['dyn-home-1']!.comments[0]!.source).toMatchObject({ chatId: CHAT, floor: FLOOR });
    expect(state.feedOrder).toEqual([]);

    const plain = send('重新生成后纯文本。');
    expect(plain).toMatchObject({ reset: 1, applied: 0 });
    state = dynamicOf();
    expect(state.posts['dyn-home-1']).toBeUndefined();
    expect(state.profiles['青']!.postIds).toEqual([]);
    expect(state.profiles['青']).toBeTruthy();
    // 已知边界：AI 覆写过的 profile 字段本次不回退。
    expect(state.profiles['青']!.signature).toBe('AI 覆写的签名');
    expect(state.profiles['青']!.followers).toBe(66);
  });

  it('无 source 旧动态 / 旧评论 / 旧主页保留；重复调用 resetSource 幂等且不改写 state', () => {
    const v1 = block('dynamic', {
      posts: [
        { id: 'dyn-ai-del', name: '月月', content: '该删的AI动态', comments: [{ name: '张鹏', time: '17:20', c: 'AI评论一' }] },
        { id: 'dyn-ai-pin', name: '青', content: '被点赞的AI动态', comments: [{ name: '月月', time: '17:22', c: 'AI评论二' }] },
      ],
    });
    send(v1);
    let state = dynamicOf();
    state = toggleDynamicLike(state, 'dyn-ai-pin', Date.now());
    const now = Date.now();
    state.posts['dyn-legacy'] = {
      id: 'dyn-legacy', name: '舟', content: '无来源旧动态', imageUrl: '', imageDesc: '', imagePrompt: '',
      imagePlaceholder: false, mood: '', likes: 0, shares: 0, commentCount: 1,
      comments: [{ id: 'legacy-dyn-c', name: '甲', time: '', c: '无来源旧评论', createdAt: now }],
      isOwn: false, time: '', date: '', createdAt: now, updatedAt: now,
    };
    state.feedOrder.push('dyn-legacy');
    state.profiles['舟'] = {
      name: '舟', signature: '旧签名', following: 2, followers: 3, likes: 4,
      postIds: ['dyn-legacy'], createdAt: now, updatedAt: now,
    };
    // 无来源旧评论挂在被 pin 的 AI 帖上：source 匹配清理时不能误删它。
    state.posts['dyn-ai-pin']!.comments.push({ id: 'legacy-pin-c', name: '乙', time: '', c: '无来源旧评', createdAt: now });
    saveDynamic(state);

    resetDynamicSource(phoneStore.state!, { chatId: CHAT, floor: FLOOR, blockHashes: [] });
    const firstRaw = rawModule<DynamicState>('dynamic');
    const afterFirst = dynamicOf();
    expect(afterFirst.posts['dyn-ai-del']).toBeUndefined();
    expect(afterFirst.feedOrder).not.toContain('dyn-ai-del');
    expect(afterFirst.profiles['月月']!.postIds).not.toContain('dyn-ai-del');

    const legacy = afterFirst.posts['dyn-legacy']!;
    expect(legacy).toBeTruthy();
    expect(legacy.source).toBeUndefined();
    expect(legacy.comments.map(comment => comment.c)).toEqual(['无来源旧评论']);
    expect(afterFirst.profiles['舟']!.signature).toBe('旧签名');
    expect(afterFirst.profiles['舟']!.postIds).toEqual(['dyn-legacy']);

    const pinned = afterFirst.posts['dyn-ai-pin']!;
    expect(pinned).toBeTruthy();
    expect(pinned.source).toBeUndefined();
    expect(pinned.comments.map(comment => comment.c)).toEqual(['无来源旧评']);
    expect(pinned.commentCount).toBe(1);
    expect(afterFirst.likedPostIds).toContain('dyn-ai-pin');
    expect(afterFirst.feedOrder).toContain('dyn-ai-pin');
    expect(afterFirst.feedOrder).toContain('dyn-legacy');

    resetDynamicSource(phoneStore.state!, { chatId: CHAT, floor: FLOOR, blockHashes: [] });
    expect(rawModule<DynamicState>('dynamic')).toBe(firstRaw);
    const afterSecond = dynamicOf();
    expect(Object.keys(afterSecond.posts).sort()).toEqual(['dyn-ai-pin', 'dyn-legacy'].sort());
    expect(afterSecond.posts['dyn-legacy']!.comments.map(comment => comment.c)).toEqual(['无来源旧评论']);
    expect(afterSecond.posts['dyn-ai-pin']!.comments.map(comment => comment.c)).toEqual(['无来源旧评']);
  });

  it('清理其它楼层 AI 帖上的过期评论：只移除本层写入的 AI 评论并修正计数，帖子与其它楼层评论保留', () => {
    send(block('dynamic', {
      posts: [{ id: 'dyn-cross', name: '月月', content: '层二动态', comments: [{ name: '张鹏', time: '17:20', c: '层二AI评论' }] }],
    }), { floor: 2 });
    send(block('dynamicReply', {
      target: { name: '月月', content: '层二动态' },
      comments: [{ name: '青', time: '18:05', c: '层三AI评论' }],
    }), { floor: 3 });
    let state = dynamicOf();
    expect(state.posts['dyn-cross']!.comments.map(comment => comment.c)).toEqual(['层二AI评论', '层三AI评论']);
    expect(state.posts['dyn-cross']!.commentCount).toBe(2);

    const second = send('层三重新生成后只剩纯文本。', { floor: 3 });
    expect(second).toMatchObject({ reset: 1, applied: 0 });
    state = dynamicOf();
    const post = state.posts['dyn-cross']!;
    expect(post.source).toMatchObject({ chatId: CHAT, floor: 2 });
    expect(post.comments.map(comment => comment.c)).toEqual(['层二AI评论']);
    expect(post.comments[0]!.source).toMatchObject({ chatId: CHAT, floor: 2 });
    expect(post.commentCount).toBe(1);
    expect(state.feedOrder).toEqual(['dyn-cross']);
    expect(state.profiles['月月']!.postIds).toEqual(['dyn-cross']);
  });

  it('chatId 隔离：同 chat 同层重生成不动其它聊天写入的 AI 数据', () => {
    send(block('dynamic', { posts: [{ id: 'dyn-chat-a', name: '月月', content: '聊天A动态' }] }), { chatId: 'chat-a', floor: 2 });
    send(block('dynamic', { posts: [{ id: 'dyn-chat-b', name: '青', content: '聊天B动态' }] }), { chatId: 'chat-b', floor: 2 });

    const second = send(block('dynamic', { posts: [{ id: 'dyn-chat-a2', name: '月月', content: '聊天A新动态' }] }), { chatId: 'chat-a', floor: 2 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    const state = dynamicOf();
    expect(state.posts['dyn-chat-a']).toBeUndefined();
    expect(state.posts['dyn-chat-a2']).toBeTruthy();
    expect(state.posts['dyn-chat-b']).toBeTruthy();
    expect(state.posts['dyn-chat-b']!.source).toMatchObject({ chatId: 'chat-b', floor: 2 });
  });

  it('floor 为 null 时仍写 source（floor:null）且不触发 resetSource 清理', () => {
    const first = send(block('dynamic', { posts: [{ id: 'dyn-null-floor-1', name: '月月', content: '无楼层动态一' }] }), { floor: null });
    expect(first).toMatchObject({ applied: 1, reset: 0 });
    const second = send(block('dynamic', { posts: [{ id: 'dyn-null-floor-2', name: '青', content: '无楼层动态二' }] }), { floor: null });
    expect(second).toMatchObject({ applied: 1, reset: 0 });

    let state = dynamicOf();
    expect(Object.keys(state.posts).sort()).toEqual(['dyn-null-floor-1', 'dyn-null-floor-2'].sort());
    expect(state.posts['dyn-null-floor-1']!.source).toEqual({ chatId: CHAT, floor: null, blockHash: expect.any(String) });
    expect(state.posts['dyn-null-floor-2']!.source?.floor).toBeNull();

    // 明确楼层的 resetSource 不会命中 floor:null 的来源（capture 本身也不会为 null 楼层调用 reset）。
    resetDynamicSource(phoneStore.state!, { chatId: CHAT, floor: FLOOR, blockHashes: [] });
    state = dynamicOf();
    expect(Object.keys(state.posts).sort()).toEqual(['dyn-null-floor-1', 'dyn-null-floor-2'].sort());
  });
});

describe('0.2.1 模块注册', () => {
  it('forum / dynamic 的默认导出都挂上 resetSource 并保留 ingest', () => {
    for (const id of ['forum', 'dynamic'] as const) {
      const module = phoneModules.find(item => item.id === id)!;
      expect(module).toBeTruthy();
      expect(typeof module.ingest).toBe('function');
      expect(typeof module.resetSource).toBe('function');
    }
  });
});
