/**
 * 0.2.5 · demo-cleanup 回归测试。
 *
 * 1) 全新角色卡：forum / dynamic / live / email / browser 的初始状态全部为空，
 *    UI 首屏渲染空态，不再出现旧 QA 演示内容（海临二中 / 秋日祭 / 月月 / 张鹏 / 沐遇露 …）。
 * 2) 旧角色卡：已经持久化在 modules.* 里的旧演示数据（forum-demo-* / dyn-demo-* /
 *    live-demo-* / mail-demo-* / browser-demo-*）在 normalize 时安全剔除；
 *    真实用户数据与非 demo 项完整保留。
 */
import { createApp, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { phoneStore, stopStore } from '../src/app/store';
import ForumView from '../src/modules/forum/View.vue';
import DynamicView from '../src/modules/dynamic/View.vue';
import LiveView from '../src/modules/live/View.vue';
import EmailView from '../src/modules/email/View.vue';
import BrowserView from '../src/modules/browser/View.vue';
import {
  createDemoForumState,
  createForumStateEmpty,
  createInitialForumState,
  normalizeForumState,
  publishForumPost,
  type ForumState,
} from '../src/modules/forum/view-model';
import {
  addDynamicComment,
  createDemoDynamicState,
  createDynamicStateEmpty,
  createInitialDynamicState,
  normalizeDynamicState,
  publishDynamicPost,
  pushDynamicNotification,
  type DynamicState,
} from '../src/modules/dynamic/view-model';
import {
  buildLiveHallViewModel,
  createDemoLiveState,
  createInitialLiveState,
  createLiveFixtureState,
  enterLiveRoom,
  nextLiveContent,
  normalizeLiveState,
  sendLiveGift,
  toggleLiveFollow,
  toggleLiveLike,
  type LiveState,
} from '../src/modules/live/view-model';
import {
  createDemoEmailState,
  createEmptyEmailState,
  createInitialEmailState,
  normalizeEmailRecord,
  normalizeEmailState,
  selectEmailContacts,
  selectEmailStats,
  selectInboxEmails,
  sendEmail,
  type EmailRecord,
  type EmailState,
} from '../src/modules/email/view-model';
import {
  createInitialBrowserState,
  getAllBrowserResults,
  localSearchBrowser,
  normalizeBrowserResult,
  normalizeBrowserState,
} from '../src/modules/browser/view-model';
import { createDemoBrowserState } from './fixtures/browser-demo';

const NOW = new Date(2026, 11, 24, 18, 30, 0).getTime();
const ME = '我';
/** 用户明确反感的旧 QA / 演示内容关键字。 */
const FORBIDDEN = /海临二中|秋日祭|月月|张鹏|沐遇露|老猫|奈奈|摄影社|演示房间|演示邮件/;

function freshCard(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'u1', name: ME, nickname: ME, avatar: '', email: 'me@example.test',
        bio: '', state: '', phoneBg: '', chatListBg: '', font: '', roleCode: 0,
      },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: NOW,
  } as unknown as CardState;
}

let app: App | null = null;
let host: HTMLDivElement | null = null;

async function mountView(component: Component, card: CardState): Promise<HTMLDivElement> {
  cleanupMount();
  phoneStore.state = card;
  phoneStore.ready = true;
  phoneStore.activeModule = null;
  host = document.createElement('div');
  document.body.appendChild(host);
  app = createApp(component);
  app.mount(host);
  await nextTick();
  await nextTick();
  return host;
}

function cleanupMount(): void {
  app?.unmount();
  app = null;
  host?.remove();
  host = null;
  document.body.innerHTML = '';
}

afterEach(() => {
  cleanupMount();
  stopStore();
  phoneStore.state = null;
  phoneStore.activeModule = null;
  phoneStore.ready = false;
  phoneStore.character = null;
});

describe('demo-cleanup · 全新卡初始状态为空', () => {
  it('forum / dynamic / live / email / browser 的 createInitial*State 均不含任何旧演示内容', () => {
    const forum = createInitialForumState(NOW);
    expect(forum.posts).toEqual({});
    expect(forum.boards).toEqual({ pinned: [], nearby: [], discover: [], trending: [] });
    expect(forum.likedPostIds).toEqual([]);
    expect(forum.appliedHashes).toEqual([]);

    const dynamic = createInitialDynamicState(ME, NOW);
    expect(dynamic).toEqual(createDynamicStateEmpty(NOW));
    expect(dynamic.feedOrder).toEqual([]);
    expect(dynamic.posts).toEqual({});
    expect(dynamic.profiles).toEqual({});
    expect(dynamic.notifications).toEqual([]);

    const live = createInitialLiveState(NOW);
    expect(live.rooms).toEqual([]);
    expect(live.selectedRoomId).toBeNull();
    expect(live.followedRoomIds).toEqual([]);
    expect(live.likedRoomIds).toEqual([]);
    expect(live.contentIndex).toEqual({});
    expect(live.giftLog).toEqual([]);
    expect(live.contributions).toEqual({});
    expect(buildLiveHallViewModel(live).isEmpty).toBe(true);

    const email = createInitialEmailState(NOW);
    expect(email.emails).toEqual([]);
    expect(email.contacts).toEqual([]);
    expect(email.settings).toMatchObject({ signature: '', autoRead: true, pageSize: 10 });
    expect(selectEmailStats(email)).toMatchObject({ total: 0, inbox: 0, unread: 0, starred: 0, archived: 0, sent: 0 });

    const browser = createInitialBrowserState(NOW);
    expect(browser.results).toEqual([]);
    expect(browser.searches).toEqual([]);
    expect(browser.bookmarks).toEqual([]);
    expect(getAllBrowserResults(browser)).toEqual([]);
    expect(localSearchBrowser(browser, '海临二中 秋日祭')).toEqual([]);

    // 整个初始状态序列化后也不能残留任何旧演示人名 / 文案。
    for (const state of [forum, dynamic, live, email, browser]) {
      expect(JSON.stringify(state)).not.toMatch(FORBIDDEN);
    }
  });

  it('缺 state / 坏 state 时 normalize 默认回落空状态，不再 return 演示种子', () => {
    expect(normalizeForumState(undefined, { now: NOW }).posts).toEqual({});
    expect(normalizeDynamicState(undefined, { now: NOW, userName: ME }).feedOrder).toEqual([]);
    expect(normalizeLiveState(undefined, NOW).rooms).toEqual([]);
    expect(normalizeEmailState(undefined, NOW).emails).toEqual([]);
    expect(normalizeBrowserState(undefined, NOW).results).toEqual([]);

    const bad = 'not-a-state';
    expect(normalizeForumState(bad, { now: NOW, fallback: 'demo' }).posts).toEqual({});
    expect(normalizeDynamicState(bad, { now: NOW, fallback: 'demo', userName: ME }).feedOrder).toEqual([]);
    expect(normalizeLiveState({ rooms: 'oops' }, NOW).rooms).toEqual([]);
    expect(normalizeEmailState({ schemaVersion: 9, emails: [] }, NOW).emails).toEqual([]);
    expect(normalizeBrowserState({ schemaVersion: 9, results: [] }, NOW).results).toEqual([]);
  });
});

describe('demo-cleanup · 全新卡 UI 首屏为空态', () => {
  it('论坛：首次打开为空论坛，显示空态与发帖入口', async () => {
    const el = await mountView(ForumView, freshCard());
    expect(el.querySelector('[data-sp-test="forum-empty"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test^="forum-post-"]')).toHaveLength(0);
    expect(el.querySelector('[data-sp-test="forum-publish-open"]')).not.toBeNull();
    expect(el.textContent ?? '').not.toMatch(FORBIDDEN);
  });

  it('动态：首次打开为首页空态，无演示动态 / 通知', async () => {
    const el = await mountView(DynamicView, freshCard());
    expect(el.querySelector('[data-sp-test="dynamic-feed-empty"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test^="dynamic-post-"]')).toHaveLength(0);
    expect(el.querySelector('[data-sp-test="dynamic-feed-empty-publish"]')).not.toBeNull();
    expect(el.textContent ?? '').not.toMatch(FORBIDDEN);
  });

  it('直播：首次打开为空广场，无演示房间', async () => {
    const el = await mountView(LiveView, freshCard());
    expect(el.querySelector('[data-sp-test="live-empty"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test="live-room-card"]')).toHaveLength(0);
    expect(el.querySelector('[data-sp-test="live-source-note"]')?.textContent ?? '').not.toContain('本地演示');
    expect(el.textContent ?? '').not.toMatch(FORBIDDEN);
  });

  it('邮箱：首次打开为空收件箱，无 4 封演示邮件', async () => {
    const el = await mountView(EmailView, freshCard());
    expect(el.querySelector('[data-sp-test="email-empty"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test^="email-item-"]')).toHaveLength(0);
    expect(el.querySelector('[data-sp-test="email-unread-badge"]')).toBeNull();
    expect(el.textContent ?? '').not.toMatch(FORBIDDEN);
  });

  it('浏览器：首次打开无演示快速入口；搜索旧演示关键词无结果、显示空态', async () => {
    const el = await mountView(BrowserView, freshCard());
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-quick-0"]')).toBeNull();
    expect(el.querySelector('.br-quick-chips')).toBeNull();
    expect(el.textContent ?? '').not.toMatch(FORBIDDEN);

    const input = el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement;
    input.value = '海临二中 秋日祭';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    (el.querySelector('[data-sp-test="browser-search-submit"]') as HTMLElement).click();
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-empty"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-empty-quick-0"]')).toBeNull();
    expect(el.querySelectorAll('[data-sp-test^="browser-result-"]')).toHaveLength(0);
    expect(el.querySelector('[data-sp-test="browser-results-count"]')?.textContent ?? '').toContain('找到 0 个结果');
    // 用户输入的关键词会显示在结果页标题 / 地址栏里，这里只确认没有演示结果与演示标签。
    expect(el.querySelectorAll('[data-sp-test^="browser-result-"]')).toHaveLength(0);
    expect(el.textContent ?? '').not.toContain('演示');
  });
});

describe('demo-cleanup · 旧卡持久化的旧演示数据被 normalize 剔除', () => {
  it('forum：剔除 forum-demo-* 帖子与 boards / liked 引用，真实本地帖保留', () => {
    const demo = createDemoForumState(NOW);
    // 把测试夹具 id 改回旧版 forum-demo-*，模拟旧卡已经落盘的演示种子。
    const legacy = JSON.parse(JSON.stringify(demo).replaceAll('forum-fixture-', 'forum-demo-')) as ForumState;
    const published = publishForumPost(
      createForumStateEmpty(NOW),
      { title: '真实本地帖', content: '真实正文', board: 'nearby', author: ME },
      NOW,
    );
    if (!published.ok) throw new Error(published.error);
    const realId = published.post!.id;
    const raw: ForumState = {
      ...legacy,
      posts: { ...legacy.posts, ...published.state.posts },
      boards: { ...legacy.boards, nearby: [...legacy.boards.nearby, ...published.state.boards.nearby] },
      likedPostIds: [legacy.boards.nearby[0]!, realId],
      appliedHashes: ['keep-me'],
    };

    const cleaned = normalizeForumState(raw, { now: NOW });
    expect(Object.keys(cleaned.posts)).toEqual([realId]);
    expect(Object.values(cleaned.boards).flat()).toEqual([realId]);
    expect(cleaned.likedPostIds).toEqual([realId]);
    expect(cleaned.appliedHashes).toEqual(['keep-me']);
    expect(cleaned.posts[realId]!.title).toBe('真实本地帖');
    expect(cleaned.posts[realId]!.isOwn).toBe(true);
    expect(JSON.stringify(cleaned)).not.toMatch(/forum-demo-/);
  });

  it('dynamic：剔除 dyn-demo-* 帖子 / dyn-c-demo-* 评论 / dyn-notif-demo-* 通知与引用，真实动态保留', () => {
    const demo = createDemoDynamicState(ME, NOW);
    const legacy = JSON.parse(
      JSON.stringify(demo)
        .replaceAll('dyn-c-fixture-', 'dyn-c-demo-')
        .replaceAll('dyn-notif-fixture-', 'dyn-notif-demo-')
        .replaceAll('dyn-fixture-', 'dyn-demo-'),
    ) as DynamicState;
    const demoPostId = legacy.feedOrder[0]!;

    const published = publishDynamicPost(createDynamicStateEmpty(NOW), { content: '真实动态正文' }, { author: ME, now: NOW });
    if (!published.ok) throw new Error(published.error);
    const realId = published.state.feedOrder[0]!;
    let real = published.state;
    const added = addDynamicComment(real, realId, { content: '真实评论', name: ME, time: '18:40' }, { now: NOW });
    if (!added.ok) throw new Error(added.error);
    real = added.state;
    // 真实帖子中混入一条旧演示评论：也要剔除并同步修正评论数。
    real.posts[realId]!.comments.push({ id: 'dyn-c-demo-mixed', name: '月月', time: '18:41', c: '旧演示评论', createdAt: NOW });
    real.posts[realId]!.commentCount = real.posts[realId]!.comments.length;
    real = pushDynamicNotification(real, { kind: 'comment', from: '林青', postId: realId, text: '评论了你的动态：真实评论' }, NOW);

    const raw: DynamicState = {
      ...legacy,
      posts: { ...legacy.posts, ...real.posts },
      feedOrder: [...legacy.feedOrder, ...real.feedOrder],
      profiles: { ...legacy.profiles, ...real.profiles },
      notifications: [...legacy.notifications, ...real.notifications],
      likedPostIds: [demoPostId, realId],
      sharedPostIds: [demoPostId, realId],
      bookmarkedPostIds: [demoPostId, realId],
      followedNames: ['月月', ME],
      appliedHashes: ['keep-me'],
    };

    const cleaned = normalizeDynamicState(raw, { now: NOW, userName: ME });
    expect(cleaned.feedOrder).toEqual([realId]);
    expect(Object.keys(cleaned.posts)).toEqual([realId]);
    expect(cleaned.likedPostIds).toEqual([realId]);
    expect(cleaned.sharedPostIds).toEqual([realId]);
    expect(cleaned.bookmarkedPostIds).toEqual([realId]);
    expect(cleaned.notifications.map(item => item.id)).toEqual(real.notifications.map(item => item.id));
    const realPost = cleaned.posts[realId]!;
    expect(realPost.content).toBe('真实动态正文');
    expect(realPost.comments.map(comment => comment.c)).toEqual(['真实评论']);
    expect(realPost.comments.some(comment => comment.id.startsWith('dyn-c-demo-'))).toBe(false);
    expect(realPost.commentCount).toBe(1);
    expect(cleaned.profiles[ME]!.postIds).toEqual([realId]);
    expect(cleaned.appliedHashes).toEqual(['keep-me']);
    expect(JSON.stringify(cleaned)).not.toMatch(/dyn-demo-|dyn-c-demo-|dyn-notif-demo-/);
  });

  it('live：剔除 origin demo / live-demo-* 房间与 selected/followed/liked/contentIndex/gift 引用，真实房间保留', () => {
    // 旧卡：4 个演示房间 + 本地选中 / 关注 / 点赞 / 内容索引 / 送礼。
    let legacy = createDemoLiveState(NOW);
    legacy = enterLiveRoom(legacy, 'live-demo-huyueyue', NOW + 1);
    legacy = toggleLiveFollow(legacy, 'live-demo-huyueyue', NOW + 2);
    legacy = toggleLiveLike(legacy, 'live-demo-suwan', NOW + 3);
    legacy = nextLiveContent(legacy, 'live-demo-huyueyue', NOW + 4);
    legacy = sendLiveGift(legacy, 'live-demo-huyueyue', { gift: '玫瑰' }, NOW + 5).state;

    // 真实房间（非 demo 标记）+ 本地送礼。
    const fixture = createLiveFixtureState(NOW);
    const realId = fixture.rooms[0]!.id;
    const real = sendLiveGift(fixture, realId, { gift: '糖果' }, NOW + 7).state;

    const raw: LiveState = {
      ...legacy,
      rooms: [...legacy.rooms, ...real.rooms],
      selectedRoomId: 'live-demo-huyueyue',
      followedRoomIds: ['live-demo-huyueyue', realId],
      likedRoomIds: ['live-demo-suwan', realId],
      contentIndex: { 'live-demo-huyueyue': 2, [realId]: 1 },
      giftLog: [...legacy.giftLog, ...real.giftLog],
      contributions: { ...legacy.contributions, ...real.contributions },
      appliedHashes: ['keep-me'],
    };

    const cleaned = normalizeLiveState(raw, NOW);
    expect(cleaned.rooms.map(room => room.id)).toEqual(fixture.rooms.map(room => room.id));
    expect(cleaned.rooms.every(room => room.origin === 'ai' && !room.id.startsWith('live-demo-'))).toBe(true);
    expect(cleaned.rooms[0]!.contents).toHaveLength(5);
    expect(cleaned.selectedRoomId).toBeNull();
    expect(cleaned.followedRoomIds).toEqual([realId]);
    expect(cleaned.likedRoomIds).toEqual([realId]);
    expect(cleaned.contentIndex).toEqual({ [realId]: 1 });
    expect(cleaned.giftLog.map(entry => entry.roomId)).toEqual([realId]);
    expect(cleaned.contributions).toEqual({ [realId]: 10 });
    expect(cleaned.appliedHashes).toEqual(['keep-me']);
    expect(JSON.stringify(cleaned)).not.toMatch(/live-demo-|"origin":"demo"/);

    const hall = buildLiveHallViewModel(cleaned);
    expect(hall.demoRoomCount).toBe(0);
    expect(hall.rooms.map(room => room.id)).toEqual(fixture.rooms.map(room => room.id));
    expect(hall.sourceNote).not.toContain('本地演示');
  });

  it('email：剔除 origin demo / mail-demo-* 邮件与由它们派生的联系人 / 未读计数，真实来信与已发送保留', () => {
    const demo = createDemoEmailState(NOW);
    const legacyEmails = JSON.parse(
      JSON.stringify(demo.emails)
        .replaceAll('mail-fixture-', 'mail-demo-')
        .replaceAll('"origin":"ai"', '"origin":"demo"'),
    ) as EmailRecord[];
    const realIncoming = normalizeEmailRecord(
      { id: 'real-in', sender: '真实发件人', email: 'real@example.test', subject: '真实来信', content: '真实正文', date: '2026年12月24日', time: '09:00', read: false },
      { defaultOrigin: 'ai', now: NOW },
    )!;
    const sent = sendEmail(
      createEmptyEmailState(NOW),
      { to: '真实收件人 <to@example.test>', subject: '真实发件', body: '真实正文' },
      { now: NOW + 100, me: { name: ME, email: 'me@example.test' } },
    );
    if (!sent.ok) throw new Error('sendEmail failed');
    const raw: EmailState = {
      ...demo,
      emails: [...legacyEmails, realIncoming, ...sent.state.emails],
      contacts: [{ name: '真实联系人', email: 'real@example.test' }],
    };

    const cleaned = normalizeEmailState(raw, NOW);
    expect(cleaned.emails.map(item => item.id).sort()).toEqual([realIncoming.id, sent.email.id].sort());
    expect(cleaned.emails.every(item => item.origin !== 'demo' && !item.id.startsWith('mail-demo-'))).toBe(true);
    expect(cleaned.contacts).toEqual([{ name: '真实联系人', email: 'real@example.test' }]);
    expect(selectEmailStats(cleaned)).toMatchObject({ inbox: 1, unread: 1, starred: 0, archived: 0, sent: 1 });
    expect(selectInboxEmails(cleaned, { filter: 'starred' }).items).toEqual([]);
    expect(selectInboxEmails(cleaned, { filter: 'unread' }).items.map(item => item.id)).toEqual([realIncoming.id]);

    // 由邮件派生的联系人 / 往来计数里不再出现旧演示发件人。
    const contacts = selectEmailContacts(cleaned, { user: { name: ME, email: 'me@example.test' }, contacts: [] });
    // 同邮箱的真实来信发件人与联系人种子合并为一条（真实联系人），真实收件人单独一条。
    expect(contacts.map(contact => contact.name).sort()).toEqual(['真实联系人', '真实收件人'].sort());
    expect(JSON.stringify(cleaned)).not.toMatch(/mail-demo-|"origin":"demo"/);
    expect(JSON.stringify(contacts)).not.toMatch(/沐遇露|胡月月|张鹏|海临二中|摄影社/);
  });

  it('browser：剔除 origin demo / browser-demo-* 结果、收藏与搜索引用，真实页面保留', () => {
    const fixtureResults = createDemoBrowserState(NOW).results;
    const legacyResults = fixtureResults.map(item => ({
      ...item,
      id: item.id.replace('browser-fixture-', 'browser-demo-'),
      origin: 'demo' as const,
    }));
    const realResult = normalizeBrowserResult(
      { id: 'real-page', url: 'https://real.example.test/page', title: '真实页面', source: '真实站', preview: '真实摘要', content: '真实正文', origin: 'ai' },
      { now: NOW },
    )!;
    const raw = {
      schemaVersion: 1 as const,
      results: [realResult, ...legacyResults],
      bookmarks: [legacyResults[0], realResult],
      searches: [
        {
          id: 'legacy-search', query: '海临二中 秋日祭', normalizedQuery: '海临二中 秋日祭',
          resultIds: ['browser-demo-1', 'browser-demo-2', 'browser-demo-3', realResult.id],
          at: 1, date: '', time: '', source: 'local' as const,
        },
        {
          id: 'real-search', query: '真实页面', normalizedQuery: '真实页面',
          resultIds: [realResult.id],
          at: 2, date: '', time: '', source: 'local' as const,
        },
      ],
      appliedHashes: ['keep-me'],
      createdAt: 1,
      updatedAt: 1,
    };

    const cleaned = normalizeBrowserState(raw, NOW);
    expect(cleaned.results.map(item => item.id)).toEqual([realResult.id]);
    expect(cleaned.bookmarks.map(item => item.id)).toEqual([realResult.id]);
    expect(cleaned.searches.find(item => item.id === 'legacy-search')!.resultIds).toEqual([realResult.id]);
    expect(cleaned.searches.find(item => item.id === 'real-search')!.resultIds).toEqual([realResult.id]);
    expect(cleaned.appliedHashes).toEqual(['keep-me']);
    expect(getAllBrowserResults(cleaned).map(item => item.id)).toEqual([realResult.id]);
    expect(localSearchBrowser(cleaned, '海临二中 秋日祭').map(item => item.id)).toEqual([realResult.id]);
    expect(JSON.stringify(cleaned)).not.toMatch(/browser-demo-|"origin":"demo"/);
  });

  it('旧卡首次打开各 App：挂载时把 normalize 后的干净状态写回，不再保留 demo 项', async () => {
    const moduleState = (id: string): Record<string, any> =>
      (phoneStore.state!.modules as Record<string, Record<string, any>>)[id]!;

    // forum
    const legacyForum = JSON.parse(JSON.stringify(createDemoForumState(NOW)).replaceAll('forum-fixture-', 'forum-demo-')) as ForumState;
    const forumCard = freshCard();
    forumCard.modules = { forum: legacyForum };
    await mountView(ForumView, forumCard);
    expect(moduleState('forum').posts).toEqual({});
    expect(JSON.stringify(moduleState('forum'))).not.toMatch(/forum-demo-/);

    // dynamic
    const legacyDynamic = JSON.parse(
      JSON.stringify(createDemoDynamicState(ME, NOW))
        .replaceAll('dyn-c-fixture-', 'dyn-c-demo-')
        .replaceAll('dyn-notif-fixture-', 'dyn-notif-demo-')
        .replaceAll('dyn-fixture-', 'dyn-demo-'),
    ) as DynamicState;
    const dynamicCard = freshCard();
    dynamicCard.modules = { dynamic: legacyDynamic };
    await mountView(DynamicView, dynamicCard);
    expect(moduleState('dynamic').feedOrder).toEqual([]);
    expect(JSON.stringify(moduleState('dynamic'))).not.toMatch(/dyn-demo-|dyn-c-demo-|dyn-notif-demo-/);

    // live
    const liveCard = freshCard();
    liveCard.modules = { live: createDemoLiveState(NOW) };
    await mountView(LiveView, liveCard);
    expect(moduleState('live').rooms).toEqual([]);
    expect(JSON.stringify(moduleState('live'))).not.toMatch(/live-demo-|"origin":"demo"/);

    // email
    const demoEmail = createDemoEmailState(NOW);
    const legacyEmail = {
      ...demoEmail,
      emails: JSON.parse(
        JSON.stringify(demoEmail.emails)
          .replaceAll('mail-fixture-', 'mail-demo-')
          .replaceAll('"origin":"ai"', '"origin":"demo"'),
      ),
    };
    const emailCard = freshCard();
    emailCard.modules = { email: legacyEmail };
    await mountView(EmailView, emailCard);
    expect(moduleState('email').emails).toEqual([]);
    expect(JSON.stringify(moduleState('email'))).not.toMatch(/mail-demo-|"origin":"demo"/);

    // browser
    const fixture = createDemoBrowserState(NOW);
    const legacyResults = fixture.results.map(item => ({
      ...item,
      id: item.id.replace('browser-fixture-', 'browser-demo-'),
      origin: 'demo' as const,
    }));
    const browserCard = freshCard();
    browserCard.modules = {
      browser: {
        ...fixture,
        results: legacyResults,
        bookmarks: [{ ...legacyResults[0]!, savedAt: 1000 }],
        searches: [{
          id: 'legacy-search', query: '海临二中 秋日祭', normalizedQuery: '海临二中 秋日祭',
          resultIds: ['browser-demo-1', 'browser-demo-2', 'browser-demo-3'],
          at: 1, date: '', time: '', source: 'local' as const,
        }],
      },
    };
    await mountView(BrowserView, browserCard);
    expect(moduleState('browser').results).toEqual([]);
    expect(moduleState('browser').bookmarks).toEqual([]);
    expect(JSON.stringify(moduleState('browser'))).not.toMatch(/browser-demo-|"origin":"demo"/);
    // 搜索历史本身保留，但指向旧 demo 的 resultIds 已清空。
    expect(moduleState('browser').searches[0].resultIds).toEqual([]);
  });
});
