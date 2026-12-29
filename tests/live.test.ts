import { describe, expect, it } from 'vitest';
import {
  buildLiveHallViewModel,
  buildLiveRoomViewModel,
  createDemoLiveState,
  createInitialLiveState,
  createLiveFixtureState,
  enterLiveRoom,
  formatLiveAmount,
  formatLiveCount,
  getLiveRoom,
  initialOf,
  isUsableImageUrl,
  leaveLiveRoom,
  mergeLiveDetailData,
  mergeLiveListData,
  nextLiveContent,
  normalizeLiveState,
  parseLiveAmount,
  parseLiveCount,
  sendLiveBarrage,
  sendLiveSuperchat,
  setLiveContentIndex,
  toggleLiveFollow,
  toggleLiveLike,
  validateLiveSuperchat,
  type LiveState,
} from '../src/modules/live/view-model';
import { ingestLive, resetLiveSource } from '../src/modules/live/ingest';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';

const NOW = 1_800_000_000_000;
const HERO_ID = 'live-fixture-huyueyue';

function makeCardState(moduleState?: unknown): CardState {
  return {
    modules: moduleState === undefined ? {} : { live: moduleState },
  } as unknown as CardState;
}

function makeCtx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'livelist',
    attrs: {},
    chatId: 'chat-live-test',
    floor: 1,
    messageHash: 'message-hash',
    blockHash: 'block-hash',
    timestamp: NOW,
    ...overrides,
  };
}

function readLive(cs: CardState): LiveState {
  return normalizeLiveState(cs.modules.live, NOW);
}

describe('live · 初始演示数据与坏数据归一化', () => {
  it('运行时初始状态为空直播：createInitialLiveState / normalize(undefined) 都不播种演示房间', () => {
    const fresh = createInitialLiveState(NOW);
    expect(fresh.schemaVersion).toBe(1);
    expect(fresh.rooms).toEqual([]);
    expect(fresh.selectedRoomId).toBeNull();
    expect(fresh.followedRoomIds).toEqual([]);
    expect(fresh.likedRoomIds).toEqual([]);
    expect(fresh.contentIndex).toEqual({});
    expect(fresh.appliedHashes).toEqual([]);
    expect(JSON.stringify(fresh)).not.toMatch(/胡月月|林深见露|苏晚|阿屿|晚自习/);

    expect(normalizeLiveState(undefined, NOW)).toEqual(fresh);

    const hall = buildLiveHallViewModel(fresh);
    expect(hall.isEmpty).toBe(true);
    expect(hall.totalRooms).toBe(0);
    expect(hall.demoRoomCount).toBe(0);
    expect(hall.rooms).toEqual([]);
    expect(hall.sourceNote).not.toContain('本地演示');
  });

  it('测试夹具 createLiveFixtureState 提供 4 个直播示例房间（origin ai / live-fixture-*，可正常通过 normalize）', () => {
    const state = createLiveFixtureState(NOW);
    expect(state.schemaVersion).toBe(1);
    expect(state.rooms).toHaveLength(4);
    expect(state.rooms.map(room => room.streamer)).toEqual(['胡月月', '林深见露', '苏晚', '阿屿']);
    expect(state.rooms.every(room => room.origin === 'ai')).toBe(true);
    expect(state.rooms.every(room => room.id.startsWith('live-fixture-'))).toBe(true);
    expect(state.rooms.every(room => room.cover === '')).toBe(true);
    expect(state.selectedRoomId).toBeNull();
    expect(state.followedRoomIds).toEqual([]);
    expect(state.likedRoomIds).toEqual([]);
    expect(state.contentIndex).toEqual({});
    expect(state.appliedHashes).toEqual([]);

    expect(state.rooms.filter(room => room.status === 'live')).toHaveLength(3);
    expect(state.rooms.filter(room => room.status === 'ended')).toHaveLength(1);

    const hero = state.rooms[0]!;
    expect(hero.id).toBe(HERO_ID);
    expect(hero.title).toBe('晚自习后的闲聊电台');
    expect(hero.desc).toContain('晚自习');
    expect(hero.category).toBe('chat');
    expect(hero.coverEmoji).toBe('📻');
    expect(hero.viewers).toBe(128);
    expect(hero.likes).toBe(356);
    expect(hero.followers).toBe(2000);
    expect(hero.contents.length).toBeGreaterThanOrEqual(3);
    expect(hero.contents[0]!.dialogue).toContain('晚上好');
    expect(hero.contents[0]!.state.length).toBeGreaterThan(0);
    expect(hero.ranking.length).toBeGreaterThanOrEqual(3);
    expect(hero.barrage.length).toBeGreaterThanOrEqual(3);
    expect(hero.superchat.length).toBeGreaterThanOrEqual(1);
    expect(hero.thought.length).toBeGreaterThan(0);

    // 每个示例房间都必须真的能进入并看到内容，而不是只有第一间可用。
    for (const room of state.rooms) {
      expect(room.contents.length).toBeGreaterThan(0);
      expect(room.ranking.length).toBeGreaterThan(0);
      expect(room.barrage.length).toBeGreaterThan(0);
    }

    const hall = buildLiveHallViewModel(state);
    expect(hall.rooms).toHaveLength(4);
    expect(hall.sourceNote).not.toContain('本地演示');
    expect(hall.sourceNote).toContain('AI');
    expect(hall.sourceNote).toContain('非真实');
    expect(hall.rooms.every(room => !room.isDemo)).toBe(true);
  });

  it('normalizeLiveState 对 null / 非对象 / 空房间 / 全坏条目回落空状态；对混合数据逐字段容错', () => {
    for (const bad of [null, undefined, 42, 'oops', [], { rooms: 'oops' }, { rooms: [] }, { rooms: [null, 'x', 42, {}, { title: '' }, { streamer: '' }] }]) {
      const state = normalizeLiveState(bad, NOW);
      expect(state.schemaVersion).toBe(1);
      expect(state.rooms).toEqual([]);
      expect(state.selectedRoomId).toBeNull();
      expect(state.contentIndex).toEqual({});
    }

    const mixed = normalizeLiveState({
      schemaVersion: 99,
      rooms: [
        {
          id: 'r1',
          streamer: '甲',
          title: '测试房',
          desc: '容错测试',
          viewers: '1.2万',
          likes: '2.0k',
          followers: '-5',
          status: '直播中',
          category: '游戏',
          tone: 99,
          cover: '封面图片名称',
          contents: 'bad',
          barrage: [{ name: '乙', c: '你好' }, { name: '', c: '' }, null],
          superchat: [{ name: '丙', amount: '¥50', c: '加油' }, { name: '丁', amount: 'abc', c: '坏' }],
          ranking: [{ name: '丙', score: '520' }, { score: 1 }],
        },
        { id: 'r2', title: '没有主播的房间' },
        { id: 'r3', streamer: '重复', title: '重复 id 房间' },
        { id: 'r3', streamer: '重复2', title: '重复 id 房间 2' },
        { id: 'bad' },
        'not-a-room',
        null,
      ],
      selectedRoomId: 'r1',
      followedRoomIds: ['r1', 'missing', 'r1', 42],
      likedRoomIds: 'oops',
      contentIndex: { r1: 99, missing: 2 },
      appliedHashes: ['h1', 'h2', 'h1', 5],
    }, NOW);

    expect(mixed.schemaVersion).toBe(1);
    expect(mixed.rooms.map(room => room.id)).toEqual(['r1', 'r2', 'r3']);
    const r1 = mixed.rooms[0]!;
    expect(r1.streamer).toBe('甲');
    expect(r1.viewers).toBe(12000);
    expect(r1.likes).toBe(2000);
    expect(r1.followers).toBe(0);
    expect(r1.status).toBe('live');
    expect(r1.category).toBe('game');
    expect(r1.tone).toBe(5);
    expect(r1.origin).toBe('ai');
    expect(r1.cover).toBe('');
    expect(r1.contents).toEqual([]);
    expect(r1.barrage).toHaveLength(1);
    expect(r1.barrage[0]).toMatchObject({ name: '乙', text: '你好', mine: false });
    expect(r1.barrage[0]!.id.startsWith('live-barrage-')).toBe(true);
    expect(r1.superchat).toHaveLength(1);
    expect(r1.superchat[0]).toMatchObject({ name: '丙', amount: 50, text: '加油', mine: false });
    expect(r1.ranking).toEqual([{ name: '丙', score: 520 }]);
    expect(r1.createdAt).toBe(NOW);

    const r2 = mixed.rooms[1]!;
    expect(r2.streamer).toBe('神秘主播');
    expect(r2.title).toBe('没有主播的房间');
    expect(r2.status).toBe('live');
    expect(r2.category).toBe('chat');
    expect(r2.origin).toBe('ai');

    expect(mixed.selectedRoomId).toBe('r1');
    expect(mixed.followedRoomIds).toEqual(['r1']);
    expect(mixed.likedRoomIds).toEqual([]);
    expect(mixed.contentIndex).toEqual({ r1: 0 });
    expect(mixed.appliedHashes).toEqual(['h1', 'h2']);
    // 原始演示状态不应被 normalize 修改。
    expect(createLiveFixtureState(NOW).rooms).toHaveLength(4);
  });
});

describe('live · 直播广场筛选与卡片视图', () => {
  it('分类 chips 使用真实筛选：推荐 4 / 直播中 3 / 游戏 2 / 音乐 1 / 聊天 1', () => {
    const initial = createLiveFixtureState(NOW);
    const all = buildLiveHallViewModel(initial, 'all');
    expect(all.filters.map(chip => chip.key)).toEqual(['all', 'live', 'game', 'music', 'chat']);
    expect(all.filters.map(chip => chip.label)).toEqual(['推荐', '直播中', '游戏', '音乐', '聊天']);
    expect(all.filters.map(chip => chip.count)).toEqual([4, 3, 2, 1, 1]);
    expect(all.filters.find(chip => chip.key === 'all')!.active).toBe(true);
    expect(all.rooms.map(room => room.streamer)).toEqual(['胡月月', '林深见露', '苏晚', '阿屿']);
    expect(all.isEmpty).toBe(false);

    const live = buildLiveHallViewModel(initial, 'live');
    expect(live.filter).toBe('live');
    expect(live.filters.find(chip => chip.key === 'live')!.active).toBe(true);
    expect(live.filters.find(chip => chip.key === 'all')!.active).toBe(false);
    expect(live.rooms.map(room => room.streamer)).toEqual(['胡月月', '林深见露', '苏晚']);
    expect(live.rooms.every(room => room.isLive)).toBe(true);

    expect(buildLiveHallViewModel(initial, 'game').rooms.map(room => room.streamer)).toEqual(['林深见露', '阿屿']);
    expect(buildLiveHallViewModel(initial, 'music').rooms.map(room => room.streamer)).toEqual(['苏晚']);
    expect(buildLiveHallViewModel(initial, 'chat').rooms.map(room => room.streamer)).toEqual(['胡月月']);
    // 非法筛选回落推荐。
    expect(buildLiveHallViewModel(initial, 'weird' as never).filter).toBe('all');

    // 其余字段：状态文案、分类、头像首字、观看数格式化、关注/粉丝数。
    const heroCard = all.rooms[0]!;
    expect(heroCard.statusLabel).toBe('直播中');
    expect(heroCard.categoryLabel).toBe('聊天');
    expect(heroCard.streamerInitial).toBe('胡');
    expect(heroCard.viewerText).toBe('128');
    expect(heroCard.likeText).toBe('356');
    expect(heroCard.followerText).toBe('2.0k');
    expect(heroCard.coverEmoji).toBe('📻');
    const endedCard = all.rooms.find(room => room.streamer === '阿屿')!;
    expect(endedCard.isLive).toBe(false);
    expect(endedCard.statusLabel).toBe('已结束');
  });

  it('筛选结果为空时不伪造房间，给出分类空态文案', () => {
    const onlyGame = normalizeLiveState({
      rooms: [{ id: 'g1', streamer: '林', title: '游戏房', category: '游戏', status: '直播中', contents: [{ dialogue: 'hi', state: '' }] }],
    }, NOW);
    expect(buildLiveHallViewModel(onlyGame, 'game').rooms).toHaveLength(1);
    const empty = buildLiveHallViewModel(onlyGame, 'music');
    expect(empty.isEmpty).toBe(true);
    expect(empty.rooms).toEqual([]);
    expect(empty.emptyText).toContain('音乐');
    expect(empty.filters.find(chip => chip.key === 'music')!.count).toBe(0);
    expect(empty.totalRooms).toBe(1);
    expect(buildLiveHallViewModel(onlyGame, 'live').isEmpty).toBe(false);
    expect(buildLiveHallViewModel(onlyGame, 'chat').emptyText).toContain('聊天');
  });
});

describe('live · 进入 / 退出、关注、点赞', () => {
  it('进入直播间写入 selectedRoomId 并持久化；关闭返回列表后状态保留', () => {
    let state = createLiveFixtureState(NOW);
    expect(buildLiveRoomViewModel(state)).toBeNull();

    state = enterLiveRoom(state, HERO_ID, NOW + 1);
    expect(state.selectedRoomId).toBe(HERO_ID);
    const detail = buildLiveRoomViewModel(state)!;
    expect(detail.id).toBe(HERO_ID);
    expect(detail.selected).toBe(true);
    expect(detail.streamer).toBe('胡月月');
    expect(detail.title).toBe('晚自习后的闲聊电台');
    expect(detail.counterText).toBe('1/5');
    expect(detail.currentContent!.dialogue).toContain('晚上好');
    expect(detail.categoryLabel).toBe('聊天');

    // 模拟刷新：JSON 往返后再 normalize，仍停留在这个直播间。
    const restored = normalizeLiveState(JSON.parse(JSON.stringify(state)), NOW + 2);
    expect(restored.selectedRoomId).toBe(HERO_ID);
    expect(buildLiveRoomViewModel(restored)?.id).toBe(HERO_ID);

    const left = leaveLiveRoom(restored, NOW + 3);
    expect(left.selectedRoomId).toBeNull();
    expect(buildLiveRoomViewModel(left)).toBeNull();
    expect(leaveLiveRoom(left, NOW + 4)).toBe(left);
    expect(enterLiveRoom(left, 'missing-room', NOW + 5)).toBe(left);
    expect(enterLiveRoom(state, HERO_ID, NOW + 6).selectedRoomId).toBe(HERO_ID);
  });

  it('关注 / 已关注切换：本地关注列表持久化，展示粉丝数在基准值上 +1 / -1', () => {
    const state = createLiveFixtureState(NOW);
    const before = buildLiveRoomViewModel(state, HERO_ID)!;
    expect(before.followed).toBe(false);
    expect(before.followers).toBe(2000);
    expect(before.followerText).toBe('2.0k');

    const followed = toggleLiveFollow(state, HERO_ID, NOW + 1);
    expect(followed.followedRoomIds).toEqual([HERO_ID]);
    // 纯函数：不改输入状态。
    expect(state.followedRoomIds).toEqual([]);
    const after = buildLiveRoomViewModel(followed, HERO_ID)!;
    expect(after.followed).toBe(true);
    expect(after.followers).toBe(2001);
    expect(buildLiveHallViewModel(followed, 'all').rooms[0]!.followed).toBe(true);

    const restored = normalizeLiveState(JSON.parse(JSON.stringify(followed)), NOW + 2);
    expect(buildLiveRoomViewModel(restored, HERO_ID)!.followed).toBe(true);
    expect(restored.followedRoomIds).toEqual([HERO_ID]);

    const unfollowed = toggleLiveFollow(restored, HERO_ID, NOW + 3);
    expect(unfollowed.followedRoomIds).toEqual([]);
    expect(buildLiveRoomViewModel(unfollowed, HERO_ID)!.followers).toBe(2000);
    expect(buildLiveRoomViewModel(unfollowed, HERO_ID)!.followed).toBe(false);
    expect(toggleLiveFollow(unfollowed, 'ghost-room', NOW + 4)).toBe(unfollowed);
  });

  it('点赞 / 取消点赞：计数递增、心形状态、刷新保留；不影响其他房间', () => {
    const state = createLiveFixtureState(NOW);
    const hero = getLiveRoom(state, HERO_ID)!;
    expect(hero.likes).toBe(356);
    expect(buildLiveRoomViewModel(state, HERO_ID)!.liked).toBe(false);

    const liked = toggleLiveLike(state, HERO_ID, NOW + 1);
    expect(liked.likedRoomIds).toEqual([HERO_ID]);
    expect(state.likedRoomIds).toEqual([]);
    const view = buildLiveRoomViewModel(liked, HERO_ID)!;
    expect(view.liked).toBe(true);
    expect(view.likes).toBe(357);
    expect(view.likeText).toBe('357');
    expect(getLiveRoom(liked, HERO_ID)!.likes).toBe(356); // 基准值不变
    expect(buildLiveHallViewModel(liked, 'all').rooms[0]!.likes).toBe(357);
    expect(buildLiveHallViewModel(liked, 'all').rooms[1]!.likes).toBe(1280); // 其他房间不受影响

    const restored = normalizeLiveState(JSON.parse(JSON.stringify(liked)), NOW + 2);
    expect(buildLiveRoomViewModel(restored, HERO_ID)!.likes).toBe(357);
    expect(buildLiveRoomViewModel(restored, HERO_ID)!.liked).toBe(true);

    const unliked = toggleLiveLike(restored, HERO_ID, NOW + 3);
    expect(unliked.likedRoomIds).toEqual([]);
    expect(buildLiveRoomViewModel(unliked, HERO_ID)!.likes).toBe(356);
    expect(buildLiveRoomViewModel(unliked, HERO_ID)!.liked).toBe(false);
    expect(toggleLiveLike(unliked, 'ghost-room', NOW + 4)).toBe(unliked);
  });
});

describe('live · 内容轮播、弹幕与醒目留言', () => {
  it('内容轮播：点 / 下一条切换并显示 1/N，循环、持久化，索引越界自动夹紧', () => {
    let state = enterLiveRoom(createLiveFixtureState(NOW), HERO_ID, NOW);
    const first = buildLiveRoomViewModel(state)!;
    expect(first.contentTotal).toBe(5);
    expect(first.contentIndex).toBe(0);
    expect(first.counterText).toBe('1/5');
    expect(first.currentContent!.dialogue).toContain('晚上好');

    state = nextLiveContent(state, HERO_ID, NOW + 1);
    let view = buildLiveRoomViewModel(state)!;
    expect(view.contentIndex).toBe(1);
    expect(view.counterText).toBe('2/5');
    expect(view.currentContent!.state).toContain('点歌本');

    for (let i = 0; i < 4; i += 1) state = nextLiveContent(state, HERO_ID, NOW + 2 + i);
    expect(buildLiveRoomViewModel(state)!.counterText).toBe('1/5'); // 1→2→3→4→5→1 循环

    const jumped = setLiveContentIndex(state, HERO_ID, 99, NOW + 10);
    view = buildLiveRoomViewModel(jumped)!;
    expect(view.contentIndex).toBe(4);
    expect(view.counterText).toBe('5/5');
    expect(view.currentContent!.dialogue).toContain('今天的电台就到这里');
    expect(buildLiveRoomViewModel(setLiveContentIndex(jumped, HERO_ID, -5, NOW + 11))!.contentIndex).toBe(0);

    const restored = normalizeLiveState(JSON.parse(JSON.stringify(jumped)), NOW + 12);
    expect(restored.contentIndex[HERO_ID]).toBe(4);
    expect(buildLiveRoomViewModel(restored)!.counterText).toBe('5/5');

    // 没有内容的房间：0/0、null 当前内容，切换 / 设置索引均为安全 no-op。
    const emptyState = normalizeLiveState({ rooms: [{ id: 'empty-room', streamer: '甲', title: '空内容房' }] }, NOW);
    const emptyView = buildLiveRoomViewModel(emptyState, 'empty-room')!;
    expect(emptyView.contentTotal).toBe(0);
    expect(emptyView.counterText).toBe('0/0');
    expect(emptyView.currentContent).toBeNull();
    expect(nextLiveContent(emptyState, 'empty-room', NOW + 1)).toBe(emptyState);
    expect(setLiveContentIndex(emptyState, 'empty-room', 3, NOW + 2)).toBe(emptyState);
  });

  it('发送弹幕：空内容忽略，本地追加在末尾并标 mine，持久化，超长截断', () => {
    let state = enterLiveRoom(createLiveFixtureState(NOW), HERO_ID, NOW);
    const before = getLiveRoom(state, HERO_ID)!.barrage.length;
    expect(before).toBe(6);

    expect(sendLiveBarrage(state, HERO_ID, '   ', { now: NOW + 1 })).toBe(state);
    expect(sendLiveBarrage(state, HERO_ID, '', { now: NOW + 1 })).toBe(state);
    expect(sendLiveBarrage(state, HERO_ID, '\n\t', { now: NOW + 1 })).toBe(state);
    expect(sendLiveBarrage(state, 'ghost-room', '弹幕', { now: NOW + 1 })).toBe(state);

    const sent = sendLiveBarrage(state, HERO_ID, '  今晚的电台好治愈  ', { name: '小满', now: NOW + 100 });
    expect(sent).not.toBe(state);
    const room = getLiveRoom(sent, HERO_ID)!;
    expect(room.barrage.length).toBe(before + 1);
    const last = room.barrage.at(-1)!;
    expect(last).toMatchObject({ name: '小满', text: '今晚的电台好治愈', mine: true, at: NOW + 100 });
    expect(last.id.startsWith('live-barrage-')).toBe(true);
    // 发送弹幕不影响内容索引。
    expect(sent.contentIndex).toEqual(state.contentIndex);

    const view = buildLiveRoomViewModel(sent)!;
    expect(view.barrageCount).toBe(before + 1);
    expect(view.barrage.at(-1)!.text).toBe('今晚的电台好治愈');

    // 刷新后本地弹幕仍在，且 mine 标记保留。
    const restored = normalizeLiveState(JSON.parse(JSON.stringify(sent)), NOW + 200);
    const restoredRoom = getLiveRoom(restored, HERO_ID)!;
    expect(restoredRoom.barrage.length).toBe(before + 1);
    expect(restoredRoom.barrage.at(-1)).toMatchObject({ name: '小满', text: '今晚的电台好治愈', mine: true, at: NOW + 100 });
    expect(buildLiveRoomViewModel(restored)!.barrage.at(-1)!.text).toBe('今晚的电台好治愈');

    // 超长截断到 60 字；未传名字时署名「我」。
    const long = sendLiveBarrage(state, HERO_ID, '啊'.repeat(80), { now: NOW + 300 });
    const longLast = getLiveRoom(long, HERO_ID)!.barrage.at(-1)!;
    expect(Array.from(longLast.text)).toHaveLength(60);
    expect(longLast.name).toBe('我');
  });

  it('醒目留言：金额 + 文字校验；发送后追加并持久化，最新一条展示在最前', () => {
    // 校验：非法金额 / 空文字 / 超长文字。
    expect(validateLiveSuperchat('', '加油').ok).toBe(false);
    expect(validateLiveSuperchat('abc', '加油').error).toContain('金额');
    expect(validateLiveSuperchat('0', '加油').ok).toBe(false);
    expect(validateLiveSuperchat('-5', '加油').ok).toBe(false);
    expect(validateLiveSuperchat('100001', '加油').ok).toBe(false);
    expect(validateLiveSuperchat('50', '   ').error).toContain('写一句');
    expect(validateLiveSuperchat('50', '字'.repeat(81)).ok).toBe(false);
    expect(validateLiveSuperchat(undefined, '加油').error).toContain('金额');

    const okString = validateLiveSuperchat('¥50', '  加油呀  ');
    expect(okString).toMatchObject({ ok: true, amount: 50, text: '加油呀', error: '' });
    const okNumber = validateLiveSuperchat(30.5, '晚安');
    expect(okNumber).toMatchObject({ ok: true, amount: 30.5, text: '晚安', error: '' });

    let state = enterLiveRoom(createLiveFixtureState(NOW), HERO_ID, NOW);
    const before = getLiveRoom(state, HERO_ID)!.superchat.length;
    expect(before).toBe(2);

    // 非法输入 / 不存在的房间均为安全 no-op。
    expect(sendLiveSuperchat(state, HERO_ID, { amount: '0', text: '加油' }, NOW + 1)).toBe(state);
    expect(sendLiveSuperchat(state, HERO_ID, { amount: '50', text: '   ' }, NOW + 1)).toBe(state);
    expect(sendLiveSuperchat(state, 'ghost-room', { amount: '50', text: '加油' }, NOW + 1)).toBe(state);

    const sent = sendLiveSuperchat(state, HERO_ID, { amount: '¥100', text: '  给今晚的电台点个赞  ', name: '小满' }, NOW + 200);
    const room = getLiveRoom(sent, HERO_ID)!;
    expect(room.superchat.length).toBe(before + 1);
    const last = room.superchat.at(-1)!;
    expect(last).toMatchObject({ name: '小满', amount: 100, text: '给今晚的电台点个赞', mine: true, at: NOW + 200 });
    expect(last.id.startsWith('live-superchat-')).toBe(true);

    const view = buildLiveRoomViewModel(sent)!;
    expect(view.superchatCount).toBe(before + 1);
    expect(view.superchat.at(-1)!.text).toBe('给今晚的电台点个赞');
    expect(view.superchatNewestFirst[0]!.text).toBe('给今晚的电台点个赞');
    expect(view.superchatNewestFirst[0]!.mine).toBe(true);
    expect(view.superchatNewestFirst.at(-1)!.text).toContain('点一首安静的歌');

    const restored = normalizeLiveState(JSON.parse(JSON.stringify(sent)), NOW + 300);
    const restoredRoom = getLiveRoom(restored, HERO_ID)!;
    expect(restoredRoom.superchat.length).toBe(before + 1);
    expect(restoredRoom.superchat.at(-1)).toMatchObject({ name: '小满', amount: 100, text: '给今晚的电台点个赞', mine: true });
    expect(buildLiveRoomViewModel(restored)!.superchatNewestFirst[0]!.text).toBe('给今晚的电台点个赞');
  });

  it('完整刷新流程：进入→关注→点赞→切内容→发弹幕→发醒目留言，JSON 往返后全部保留，退出列表卡片同步', () => {
    let state = createLiveFixtureState(NOW);
    state = enterLiveRoom(state, HERO_ID, NOW + 1);
    state = toggleLiveFollow(state, HERO_ID, NOW + 2);
    state = toggleLiveLike(state, HERO_ID, NOW + 3);
    state = nextLiveContent(state, HERO_ID, NOW + 4);
    state = sendLiveBarrage(state, HERO_ID, '第一条本地弹幕', { name: '小满', now: NOW + 5 });
    state = sendLiveSuperchat(state, HERO_ID, { amount: 50, text: '第一条本地醒目留言', name: '小满' }, NOW + 6);

    const saved = JSON.parse(JSON.stringify(state)) as unknown;
    const restored = normalizeLiveState(saved, NOW + 100);
    expect(restored.selectedRoomId).toBe(HERO_ID);
    expect(restored.followedRoomIds).toEqual([HERO_ID]);
    expect(restored.likedRoomIds).toEqual([HERO_ID]);
    expect(restored.contentIndex[HERO_ID]).toBe(1);

    let view = buildLiveRoomViewModel(restored)!;
    expect(view.selected).toBe(true);
    expect(view.followed).toBe(true);
    expect(view.liked).toBe(true);
    expect(view.likes).toBe(357);
    expect(view.followers).toBe(2001);
    expect(view.counterText).toBe('2/5');
    expect(view.currentContent!.state).toContain('点歌本');
    expect(view.barrage.at(-1)!.text).toBe('第一条本地弹幕');
    expect(view.superchatNewestFirst[0]!.text).toBe('第一条本地醒目留言');

    // 关闭返回广场：选中清空，但关注 / 点赞 / 弹幕 / 醒目留言 / 内容索引都保留。
    const left = leaveLiveRoom(restored, NOW + 200);
    expect(left.selectedRoomId).toBeNull();
    expect(buildLiveRoomViewModel(left)).toBeNull();
    const card = buildLiveHallViewModel(left, 'all').rooms.find(room => room.id === HERO_ID)!;
    expect(card.selected).toBe(false);
    expect(card.liked).toBe(true);
    expect(card.likes).toBe(357);
    expect(card.followed).toBe(true);
    expect(card.followers).toBe(2001);
    expect(card.barrageCount).toBe(7);
    expect(card.superchatCount).toBe(3);

    // 再次刷新并重新进入：内容索引与本地发送内容仍保留。
    const restoredLeft = normalizeLiveState(JSON.parse(JSON.stringify(left)), NOW + 300);
    const reentered = enterLiveRoom(restoredLeft, HERO_ID, NOW + 400);
    view = buildLiveRoomViewModel(reentered)!;
    expect(view.counterText).toBe('2/5');
    expect(view.barrage.at(-1)!.text).toBe('第一条本地弹幕');
    expect(view.superchatNewestFirst[0]!.text).toBe('第一条本地醒目留言');
    expect(view.likes).toBe(357);
    expect(view.followers).toBe(2001);
  });
});

describe('live · AI ingest 直播广场列表', () => {
  it('liveList：按 name+title 匹配并更新元数据、保留已有内容；新房间补全；坏项忽略', () => {
    // 显式播种「胡月月」示例房间（AI 来源、live-fixture-*），模拟已有直播内容。
    const fixture = createLiveFixtureState(NOW);
    const cs = makeCardState({ ...fixture, rooms: fixture.rooms.filter(room => room.id === HERO_ID) });
    const ok = ingestLive(cs, {
      rooms: [
        {
          name: '胡月月',
          title: '晚自习后的闲聊电台',
          roomDesc: '新的简介：今晚聊到十一点。',
          viewers: '1.5k',
          likes: '400',
          followers: '2.1k',
          status: '直播中',
          image: '封面图片名',
        },
        { name: '江迟', title: '独立游戏试玩夜', roomDesc: '试玩几款新作。', viewers: 210, likes: '1.2k', followers: 900, status: '直播中', category: '游戏' },
        { name: '夏禾', title: '周日午后读书会', roomDesc: '读几页书。', viewers: '80', status: '已结束' },
        null,
        'bad',
        { title: '' },
        { name: 42, title: 123 },
        { name: '', title: '' },
      ],
    }, makeCtx({ type: 'liveList', blockHash: 'list-1', timestamp: NOW }));

    expect(ok).toBe(true);
    const live = readLive(cs);
    const huyue = live.rooms.find(room => room.streamer === '胡月月')!;
    expect(huyue.id).toBe(HERO_ID);
    expect(huyue.title).toBe('晚自习后的闲聊电台');
    expect(huyue.desc).toBe('新的简介：今晚聊到十一点。');
    expect(huyue.viewers).toBe(1500);
    expect(huyue.likes).toBe(400);
    expect(huyue.followers).toBe(2100);
    expect(huyue.origin).toBe('ai');
    expect(huyue.cover).toBe(''); // 图片库名称不是 URL，保留渐变封面兜底
    // 只更新广场元数据，不清空已有直播内容 / 弹幕 / 醒目留言。
    expect(huyue.contents).toHaveLength(5);
    expect(huyue.barrage).toHaveLength(6);
    expect(huyue.superchat).toHaveLength(2);
    expect(huyue.thought.length).toBeGreaterThan(0);

    const jiang = live.rooms.find(room => room.streamer === '江迟')!;
    expect(jiang.title).toBe('独立游戏试玩夜');
    expect(jiang.desc).toBe('试玩几款新作。');
    expect(jiang.category).toBe('game');
    expect(buildLiveHallViewModel(live, 'game').rooms.map(room => room.streamer)).toEqual(['江迟']);
    expect(jiang.viewers).toBe(210);
    expect(jiang.likes).toBe(1200);
    expect(jiang.followers).toBe(900);
    expect(jiang.status).toBe('live');
    expect(jiang.origin).toBe('ai');
    expect(jiang.coverEmoji).toBe('🎮');
    expect(jiang.contents).toEqual([]); // 详情等后续 live 块补全
    expect(jiang.createdAt).toBe(NOW);

    const xia = live.rooms.find(room => room.streamer === '夏禾')!;
    expect(xia.title).toBe('周日午后读书会');
    expect(xia.status).toBe('ended');
    expect(xia.category).toBe('chat');

    // 命中与新房间按列表顺序排在前面；坏项不产生房间。
    expect(live.rooms.map(room => room.streamer)).toEqual(['胡月月', '江迟', '夏禾']);
    expect(live.rooms).toHaveLength(3);
    expect(live.appliedHashes).toEqual(['list-1']);
    expect(live.selectedRoomId).toBeNull();
    const hall = buildLiveHallViewModel(live, 'all');
    expect(hall.hasAiRooms).toBe(true);
    expect(hall.demoRoomCount).toBe(0);
    expect(hall.sourceNote).toContain('AI');
    expect(hall.sourceNote).toContain('非真实');
    expect(hall.filters.map(chip => chip.count)).toEqual([3, 2, 1, 0, 2]); // 聊天：胡月月 + 已结束的夏禾
  });

  it('liveList 只带标题 / 只带主播时也能按 title 或 streamer 回退匹配，未匹配的新房间会保留', () => {
    // 只保留要匹配的两间示例房（origin ai），避免无关房间影响顺序断言。
    const fixture = createLiveFixtureState(NOW);
    let state = { ...fixture, rooms: fixture.rooms.filter(room => room.streamer === '胡月月' || room.streamer === '苏晚') };
    state = enterLiveRoom(state, 'live-fixture-huyueyue', NOW + 1);
    state = toggleLiveFollow(state, 'live-fixture-huyueyue', NOW + 2);
    state = toggleLiveLike(state, 'live-fixture-suwan', NOW + 3);
    state = nextLiveContent(state, 'live-fixture-suwan', NOW + 4);

    const merged = mergeLiveListData(state, {
      rooms: [
        { title: '晚自习后的闲聊电台', viewers: 500 }, // 只有 title → 匹配已有房间，保留主播
        { name: '苏晚', viewers: 200 }, // 只有主播 → 匹配唯一的苏晚房间
        { name: '新人', title: '全新的直播', status: '直播中' },
      ],
    }, NOW + 10);

    expect(merged.rooms.map(room => room.streamer)).toEqual(['胡月月', '苏晚', '新人']);
    const huyue = merged.rooms[0]!;
    expect(huyue.streamer).toBe('胡月月');
    expect(huyue.viewers).toBe(500);
    expect(huyue.contents).toHaveLength(5); // 详情保留
    const suwan = merged.rooms[1]!;
    expect(suwan.streamer).toBe('苏晚');
    expect(suwan.viewers).toBe(200);
    expect(suwan.contents).toHaveLength(4);
    // 命中已有房间：选中 / 关注 / 点赞 / 内容索引都保留。
    expect(merged.selectedRoomId).toBe('live-fixture-huyueyue');
    expect(merged.followedRoomIds).toEqual(['live-fixture-huyueyue']);
    expect(merged.likedRoomIds).toEqual(['live-fixture-suwan']);
    expect(merged.contentIndex['live-fixture-suwan']).toBe(1);
    // 选中 / 点赞 / 关注、内容索引所在房间都还在。
    expect(buildLiveRoomViewModel(merged)!.streamer).toBe('胡月月');

    // 未命中的 AI 房间保留（旧演示房间才会被清理；这里都是 live-fixture-* 真实房间）。
    let fresh = { ...fixture, rooms: fixture.rooms.filter(room => room.streamer === '胡月月' || room.streamer === '苏晚') };
    fresh = enterLiveRoom(fresh, 'live-fixture-huyueyue', NOW + 1);
    fresh = toggleLiveFollow(fresh, 'live-fixture-huyueyue', NOW + 2);
    fresh = toggleLiveLike(fresh, 'live-fixture-suwan', NOW + 3);
    fresh = nextLiveContent(fresh, 'live-fixture-suwan', NOW + 4);
    const removed = mergeLiveListData(fresh, { rooms: [{ name: '新人', title: '全新的直播' }] }, NOW + 20);
    expect(removed.rooms.map(room => room.streamer)).toEqual(['新人', '胡月月', '苏晚']);
    expect(removed.selectedRoomId).toBe('live-fixture-huyueyue');
    expect(removed.likedRoomIds).toEqual(['live-fixture-suwan']);
    expect(removed.followedRoomIds).toEqual(['live-fixture-huyueyue']);
    expect(removed.contentIndex['live-fixture-suwan']).toBe(1);
    expect(buildLiveRoomViewModel(removed)!.streamer).toBe('胡月月');
  });
});

describe('live · AI ingest 直播间详情', () => {
  it('live：按 streamer+roomTitle 合并内容、取代旧 AI 条目但保留本地 mine 弹幕 / 醒目留言，内容索引自动夹紧', () => {
    // 显式播种「胡月月」示例房间（5 条内容），验证后续内容索引 4 能被夹紧。
    const fixture = createLiveFixtureState(NOW);
    const cs = makeCardState({ ...fixture, rooms: fixture.rooms.filter(room => room.id === HERO_ID) });
    const listCtx = makeCtx({ type: 'liveList', blockHash: 'detail-list', timestamp: NOW });
    ingestLive(cs, {
      rooms: [
        { name: '胡月月', title: '晚自习后的闲聊电台', viewers: 128, likes: 300, followers: 2000 },
        { name: '江迟', title: '独立游戏试玩夜', viewers: 210 },
      ],
    }, listCtx);

    let live = readLive(cs);
    const huyue = live.rooms.find(room => room.streamer === '胡月月')!;
    live = enterLiveRoom(live, huyue.id, NOW + 1);
    live = toggleLiveFollow(live, huyue.id, NOW + 2);
    live = setLiveContentIndex(live, huyue.id, 4, NOW + 3);
    live = sendLiveBarrage(live, huyue.id, '本地弹幕：我会一直听', { name: '小满', now: NOW + 4 });
    live = sendLiveSuperchat(live, huyue.id, { amount: 50, text: '本地醒目留言：晚安', name: '小满' }, NOW + 5);
    cs.modules.live = live;
    const heroId = huyue.id;

    const ok = ingestLive(cs, {
      streamer: '胡月月',
      roomTitle: '晚自习后的闲聊电台',
      roomDesc: 'AI 更新的简介。',
      viewers: 888,
      likes: '2.0k',
      followers: 2300,
      thought: 'AI 的新想法。',
      contents: [
        { dialogue: '新内容一', state: '新状态一' },
        { dialogue: '新内容二', state: '新状态二' },
        { dialogue: '新内容三', state: '新状态三' },
      ],
      ranking: [{ name: '新粉丝', score: 900 }, { name: '晚风', score: 520 }],
      barrage: [{ name: '新观众甲', c: '新弹幕一' }, { name: '新观众乙', c: '新弹幕二' }],
      superchat: [{ name: '新榜一', amount: 100, c: '新醒目留言' }],
      image: 'data:image/png;base64,AAAA',
    }, makeCtx({ type: 'live', blockHash: 'detail-huyue', timestamp: NOW + 300 }));

    expect(ok).toBe(true);
    live = readLive(cs);
    expect(live.rooms.filter(room => room.streamer === '胡月月')).toHaveLength(1);
    const merged = live.rooms.find(room => room.streamer === '胡月月')!;
    expect(merged.id).toBe(heroId);
    expect(merged.desc).toBe('AI 更新的简介。');
    expect(merged.viewers).toBe(888);
    expect(merged.likes).toBe(2000);
    expect(merged.followers).toBe(2300);
    expect(merged.thought).toBe('AI 的新想法。');
    expect(merged.origin).toBe('ai');
    expect(merged.cover).toBe('data:image/png;base64,AAAA'); // 只接受本地可渲染地址；外链 / 图片库名称会回落渐变封面
    expect(merged.contents.map(item => item.dialogue)).toEqual(['新内容一', '新内容二', '新内容三']);
    expect(merged.contents[2]!.state).toBe('新状态三');
    expect(merged.ranking.map(item => item.name)).toEqual(['新粉丝', '晚风']); // 按积分降序
    expect(merged.barrage.map(item => item.text)).toEqual(['新弹幕一', '新弹幕二', '本地弹幕：我会一直听']);
    expect(merged.barrage.at(-1)!.mine).toBe(true);
    expect(merged.barrage[0]!.mine).toBe(false);
    expect(merged.superchat.map(item => item.text)).toEqual(['新醒目留言', '本地醒目留言：晚安']);
    expect(merged.superchat.at(-1)!.mine).toBe(true);
    // 未被列表命中的演示房间早已移除，AI 房间江迟仍在。
    expect(live.rooms.map(room => room.streamer)).toEqual(['胡月月', '江迟']);

    // 本地状态：选中 / 关注保留；内容索引从 4 夹紧到新内容的最后一条（2）。
    expect(live.selectedRoomId).toBe(heroId);
    expect(live.followedRoomIds).toEqual([heroId]);
    expect(live.contentIndex[heroId]).toBe(2);

    const view = buildLiveRoomViewModel(live, heroId)!;
    expect(view.viewers).toBe(888);
    expect(view.followed).toBe(true);
    expect(view.followers).toBe(2301);
    expect(view.counterText).toBe('3/3');
    expect(view.contentIndex).toBe(2);
    expect(view.currentContent!.dialogue).toBe('新内容三');
    expect(view.barrage.at(-1)!.mine).toBe(true);
    expect(view.superchatNewestFirst[0]!.text).toBe('本地醒目留言：晚安');
    expect(buildLiveHallViewModel(live, 'all').filters.find(chip => chip.key === 'live')!.count).toBe(2);
  });

  it('live：标题（忽略空格）匹配补全；匹配不到时新建 AI 房间放到最前；仅有空内容 / 无身份的坏数据忽略', () => {
    const cs = makeCardState();
    ingestLive(cs, { rooms: [{ name: '阿屿', title: '周末桌游复盘局', status: '已结束' }] }, makeCtx({ type: 'liveList', blockHash: 'title-list', timestamp: NOW }));
    let live = readLive(cs);
    expect(live.rooms.map(room => room.streamer)).toEqual(['阿屿']);

    // 只给 roomTitle（无 streamer）+ 插入空格的标题：仍按 title 匹配并补全。
    const ok = ingestLive(cs, {
      roomTitle: '周末 桌游复盘局',
      dialogue: [{ c: '只给标题也能补全', state: '补全成功' }],
      ranking: [{ name: '桌游搭子', score: 400 }],
      barrage: [{ name: '老观众', c: '欢迎回来' }],
      superchat: [{ name: '老朋友', amount: 30, c: '继续加油' }],
      thought: '补全后的想法',
    }, makeCtx({ type: 'live', blockHash: 'title-detail', timestamp: NOW + 10 }));
    expect(ok).toBe(true);
    live = readLive(cs);
    expect(live.rooms).toHaveLength(1);
    const ayu = live.rooms[0]!;
    expect(ayu.streamer).toBe('阿屿'); // 没给主播名时保留原有主播
    expect(ayu.title).toBe('周末桌游复盘局'); // 保留已匹配房间的原标题
    expect(ayu.status).toBe('live'); // 收到直播详情视为直播中
    expect(ayu.contents).toEqual([{ dialogue: '只给标题也能补全', state: '补全成功' }]);
    expect(ayu.ranking).toEqual([{ name: '桌游搭子', score: 400 }]);
    expect(ayu.barrage.map(item => item.text)).toEqual(['欢迎回来']);
    expect(ayu.superchat.map(item => item.text)).toEqual(['继续加油']);
    expect(ayu.thought).toBe('补全后的想法');

    // 没有对应房间的 live：新建 AI 房间放最前，分类 / 封面 emoji / 计数 / 列表均可用。
    const createdOk = ingestLive(cs, {
      streamer: '新人主播',
      roomTitle: '第一次开播',
      roomDesc: '请多关照。',
      viewers: 12,
      likes: 3,
      followers: 1,
      dialogue: [{ c: '大家好', state: '她有点紧张地捏了捏衣角。' }],
      ranking: [{ name: '第一位观众', score: 10 }],
      barrage: [{ name: '路人', c: '欢迎新人' }],
      superchat: [{ name: '榜一', amount: 30, c: '加油' }],
      thought: '好紧张。',
    }, makeCtx({ type: 'live', blockHash: 'new-detail', timestamp: NOW + 20 }));
    expect(createdOk).toBe(true);
    live = readLive(cs);
    expect(live.rooms.map(room => room.streamer)).toEqual(['新人主播', '阿屿']);
    const created = live.rooms[0]!;
    expect(created.title).toBe('第一次开播');
    expect(created.desc).toBe('请多关照。');
    expect(created.category).toBe('chat');
    expect(created.origin).toBe('ai');
    expect(created.status).toBe('live');
    expect(created.coverEmoji).toBe('🎙️');
    expect(created.contents[0]).toEqual({ dialogue: '大家好', state: '她有点紧张地捏了捏衣角。' });
    expect(created.ranking).toEqual([{ name: '第一位观众', score: 10 }]);
    expect(created.barrage[0]).toMatchObject({ name: '路人', text: '欢迎新人', mine: false });
    expect(created.superchat[0]).toMatchObject({ name: '榜一', amount: 30, text: '加油', mine: false });
    expect(created.thought).toBe('好紧张。');
    expect(buildLiveHallViewModel(live, 'all').filters.find(chip => chip.key === 'live')!.count).toBe(2);

    // 坏详情：无身份 / 有身份但没有任何有效详情字段 → 不新建、不更新、不抛错。
    const snapshot = JSON.stringify(cs.modules.live);
    expect(ingestLive(cs, {}, makeCtx({ type: 'live', blockHash: 'bad-1' }))).toBe(true);
    expect(ingestLive(cs, { contents: [{ dialogue: '没有身份', state: '' }] }, makeCtx({ type: 'live', blockHash: 'bad-2' }))).toBe(true);
    expect(ingestLive(cs, { streamer: '只有身份' }, makeCtx({ type: 'live', blockHash: 'bad-3' }))).toBe(true);
    expect(ingestLive(cs, { streamer: 123, roomTitle: null }, makeCtx({ type: 'live', blockHash: 'bad-4' }))).toBe(true);
    const after = readLive(cs);
    expect(after.rooms.map(room => room.streamer)).toEqual(['新人主播', '阿屿']);
    expect(after.rooms[1]!.contents).toEqual([{ dialogue: '只给标题也能补全', state: '补全成功' }]);
    expect(JSON.stringify(cs.modules.live)).not.toBe(snapshot); // 只多了 appliedHashes
    expect(after.appliedHashes).toEqual(['title-list', 'title-detail', 'new-detail', 'bad-1', 'bad-2', 'bad-3', 'bad-4']);
  });

  it('重复 blockHash 幂等（状态完全不变）；不同 hash 的新详情替换 AI 条目而非追加，已有详情字段缺省时保留旧值', () => {
    const cs = makeCardState();
    const listData = {
      rooms: [
        { name: '胡月月', title: '晚自习后的闲聊电台', viewers: 128 },
        { name: '江迟', title: '独立游戏试玩夜' },
      ],
    };
    const listCtx = makeCtx({ type: 'livelist', blockHash: 'hash-list-1', timestamp: NOW });
    expect(ingestLive(cs, listData, listCtx)).toBe(true);
    const afterList = JSON.stringify(cs.modules.live);
    const roomsAfterFirst = readLive(cs).rooms.length;
    expect(roomsAfterFirst).toBe(2);

    // 同一 blockHash 再次出现：直接返回 true，状态逐字节不变。
    expect(ingestLive(cs, listData, { ...listCtx })).toBe(true);
    expect(JSON.stringify(cs.modules.live)).toBe(afterList);
    expect(readLive(cs).appliedHashes.filter(hash => hash === 'hash-list-1')).toHaveLength(1);

    const detail = {
      streamer: '江迟',
      roomTitle: '独立游戏试玩夜',
      thought: '第一次想法',
      contents: [{ dialogue: '第一次内容', state: '第一次状态' }],
      barrage: [{ name: '甲', c: '你好' }],
      superchat: [{ name: '乙', amount: 10, c: '加油' }],
    };
    const detailCtx = makeCtx({ type: 'live', blockHash: 'hash-detail-1', timestamp: NOW + 10 });
    expect(ingestLive(cs, detail, detailCtx)).toBe(true);
    const afterDetail = JSON.stringify(cs.modules.live);
    expect(ingestLive(cs, detail, { ...detailCtx })).toBe(true);
    expect(JSON.stringify(cs.modules.live)).toBe(afterDetail);

    let live = readLive(cs);
    const jiang = live.rooms.find(room => room.streamer === '江迟')!;
    expect(jiang.contents).toHaveLength(1);
    expect(jiang.barrage).toHaveLength(1);
    expect(jiang.superchat).toHaveLength(1);
    expect(jiang.thought).toBe('第一次想法');

    // 用户本地发送一条弹幕后，AI 用新的 hash 重新写详情。
    live = sendLiveBarrage(live, jiang.id, '本地弹幕', { name: '小满', now: NOW + 20 });
    cs.modules.live = live;
    expect(ingestLive(cs, {
      streamer: '江迟',
      roomTitle: '独立游戏试玩夜',
      contents: [{ dialogue: '第二次内容', state: '第二次状态' }],
      barrage: [{ name: '新弹幕', c: '第二轮' }],
      superchat: [{ name: '新SC', amount: 20, c: '第二轮留言' }],
      // thought / ranking 缺省 → 保留旧值
    }, makeCtx({ type: 'live', blockHash: 'hash-detail-2', timestamp: NOW + 30 }))).toBe(true);

    live = readLive(cs);
    const jiang2 = live.rooms.find(room => room.streamer === '江迟')!;
    expect(jiang2.contents.map(item => item.dialogue)).toEqual(['第二次内容']);
    expect(jiang2.barrage.map(item => item.text)).toEqual(['第二轮', '本地弹幕']);
    expect(jiang2.barrage.at(-1)!.mine).toBe(true);
    expect(jiang2.superchat.map(item => item.text)).toEqual(['第二轮留言']);
    expect(jiang2.thought).toBe('第一次想法');
    expect(live.appliedHashes).toEqual(['hash-list-1', 'hash-detail-1', 'hash-detail-2']);
    expect(buildLiveRoomViewModel(live, jiang2.id)!.counterText).toBe('1/1');

    // 缺省的 contents 不会清空已有内容（仅 thought 更新）。
    ingestLive(cs, { streamer: '江迟', roomTitle: '独立游戏试玩夜', thought: '第二次想法' }, makeCtx({ type: 'live', blockHash: 'hash-detail-3', timestamp: NOW + 40 }));
    const jiang3 = readLive(cs).rooms.find(room => room.streamer === '江迟')!;
    expect(jiang3.contents.map(item => item.dialogue)).toEqual(['第二次内容']);
    expect(jiang3.barrage.map(item => item.text)).toEqual(['第二轮', '本地弹幕']);
    expect(jiang3.thought).toBe('第二次想法');

    // 不同的直播广场列表：旧 AI 房间保留在后面，新列表房间排在前面。
    ingestLive(cs, { rooms: [{ name: '苏晚', title: '凌晨一点的吉他弹唱' }] }, makeCtx({ type: 'livelist', blockHash: 'hash-list-2', timestamp: NOW + 50 }));
    expect(readLive(cs).rooms.map(room => room.streamer)).toEqual(['苏晚', '胡月月', '江迟']);
  });
});

describe('live · ingest 坏数据、类型分派与解析管线', () => {
  it('坏 liveList / live 数据不崩溃、不制造垃圾房间；非直播类型一律返回 false 且不改状态', () => {
    // 显式播种旧演示房间：验证坏块不会清掉 / 污染已有直播状态。
    const cs = makeCardState(createLiveFixtureState(NOW));
    const initial = readLive(cs);
    expect(initial.rooms).toHaveLength(4);

    const badContexts: Array<{ type: string; data: Record<string, unknown>; hash: string }> = [
      { type: 'liveList', data: {}, hash: 'bad-empty-list' },
      { type: 'liveList', data: { rooms: 'not-array' }, hash: 'bad-rooms-string' },
      { type: 'liveList', data: { rooms: [null, 42, '', 'x', {}, { title: 123, name: 456 }, { streamer: [] }, { name: '', title: '' }] }, hash: 'bad-items' },
      { type: 'live', data: {}, hash: 'bad-empty-detail' },
      { type: 'live', data: { streamer: 123, roomTitle: null, contents: [{ dialogue: 99, state: {} }], barrage: 'bad', superchat: [{ name: 'x' }], ranking: 'bad' }, hash: 'bad-detail' },
      { type: 'live', data: { contents: [{ dialogue: '没有身份', state: '' }] }, hash: 'no-identity' },
    ];
    for (const bad of badContexts) {
      expect(ingestLive(cs, bad.data, makeCtx({ type: bad.type, blockHash: bad.hash, timestamp: NOW }))).toBe(true);
    }
    const after = readLive(cs);
    expect(after.rooms).toHaveLength(4);
    expect(after.rooms.map(room => room.streamer)).toEqual(['胡月月', '林深见露', '苏晚', '阿屿']);
    expect(after.rooms.every(room => room.origin === 'ai')).toBe(true);
    expect(after.rooms[0]!.contents).toHaveLength(5);
    // 坏块仍记入 appliedHashes，避免同一坏块反复重扫。
    expect(after.appliedHashes).toEqual(badContexts.map(item => item.hash));

    const beforeForeign = JSON.stringify(cs.modules.live);
    for (const type of ['forum', 'dynamic', 'calendar', 'diary', 'liveListX', 'unknown', '']) {
      expect(ingestLive(cs, { rooms: [{ name: '不该出现', title: '不该出现' }] }, makeCtx({ type, blockHash: `foreign-list-${type}` }))).toBe(false);
      expect(ingestLive(cs, { streamer: '不该出现', roomTitle: '不该出现', contents: [{ dialogue: 'x', state: '' }] }, makeCtx({ type, blockHash: `foreign-detail-${type}` }))).toBe(false);
    }
    expect(JSON.stringify(cs.modules.live)).toBe(beforeForeign);
    expect(readLive(cs).appliedHashes).toEqual(badContexts.map(item => item.hash));
  });

  it('解析管线：<phone_live_list> 经 parsePhoneAppBlocks 后 type 为小写 livelist，ingest 能直接消费', () => {
    const text = [
      '今天的直播广场来了——',
      '<phone_live_list>',
      JSON.stringify({
        rooms: [
          { name: '胡月月', title: '晚自习后的闲聊电台', viewers: '1.2k', likes: 356, followers: 2000, status: '直播中' },
          { name: '江迟', title: '独立游戏试玩夜', viewers: 210, status: '直播中', category: '游戏' },
        ],
      }),
      '</phone_live_list>',
      '<phone_live>',
      JSON.stringify({
        streamer: '江迟',
        roomTitle: '独立游戏试玩夜',
        roomDesc: '试玩几款新作。',
        contents: [{ dialogue: '大家好，今天试玩第一款。', state: '他点开了游戏图标。' }],
        ranking: [{ name: '第一位观众', score: 10 }],
        barrage: [{ name: '路人', c: '期待！' }],
        superchat: [{ name: '榜一', amount: 30, c: '加油' }],
      }),
      '</phone_live>',
    ].join('\n');
    const blocks = parsePhoneAppBlocks(text);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]!.data).not.toBeNull();
    expect(blocks[1]!.data).not.toBeNull();
    expect(blocks.every(block => block.data !== null && block.hash.length > 0)).toBe(true);

    // 显式播种「胡月月」示例房间：列表命中时保留其已有 5 条内容。
    const fixture = createLiveFixtureState(NOW);
    const cs = makeCardState({ ...fixture, rooms: fixture.rooms.filter(room => room.id === HERO_ID) });
    for (const block of blocks) {
      const accepted = ingestLive(cs, block.data!, makeCtx({ type: block.type, blockHash: block.hash, timestamp: NOW }));
      expect(accepted).toBe(true);
      // V0.2：type = 标签名映射的规范名（每个块各是 liveList / live）。
      expect(block.type).toBe(block.tag === 'phone_live_list' ? 'liveList' : 'live');
    }
    expect(blocks.map(block => block.type)).toEqual(['liveList', 'live']);

    // 同 hash 再回扫一次：幂等。
    const snapshot = JSON.stringify(cs.modules.live);
    for (const block of blocks) {
      expect(ingestLive(cs, block.data!, makeCtx({ type: block.type, blockHash: block.hash, timestamp: NOW }))).toBe(true);
    }
    expect(JSON.stringify(cs.modules.live)).toBe(snapshot);

    const live = readLive(cs);
    expect(live.rooms.map(room => room.streamer)).toEqual(['胡月月', '江迟']);
    expect(live.appliedHashes).toEqual(blocks.map(block => block.hash));
    const huyue = live.rooms[0]!;
    expect(huyue.viewers).toBe(1200);
    expect(huyue.contents).toHaveLength(5); // 广场列表不清空演示间已有多条内容
    const jiang = live.rooms[1]!;
    expect(jiang.contents.map(item => item.dialogue)).toEqual(['大家好，今天试玩第一款。']);
    expect(jiang.thought).toBe(''); // live 未提供 thought 时不伪造
    expect(jiang.barrage.at(-1)).toMatchObject({ name: '路人', text: '期待！', mine: false });
    expect(jiang.superchat.at(-1)).toMatchObject({ name: '榜一', amount: 30, text: '加油', mine: false });

    // `type="live"` 但实际给的是 rooms 列表时，也能按列表处理。
    const cs2 = makeCardState();
    expect(ingestLive(cs2, { rooms: [{ name: '语调兼容', title: '其实是列表', status: '直播中' }] }, makeCtx({ type: 'live', blockHash: 'live-as-list' }))).toBe(true);
    expect(readLive(cs2).rooms.map(room => room.streamer)).toEqual(['语调兼容']);
  });
});

describe('live · 同楼层重生成 resetSource 对账', () => {
  it('ingest 写入房间 / 详情 / 弹幕 / 醒目留言来源；AI payload 自带的来源字段不被采信；normalize 后来源不丢', () => {
    const cs = makeCardState();
    ingestLive(cs, {
      aiSource: { chatId: 'evil', floor: 99, blockHash: 'evil' },
      aiCreated: false,
      rooms: [{ name: '来源主播', title: '来源直播间', aiSource: { chatId: 'evil', floor: 99, blockHash: 'evil' } }],
    }, makeCtx({ type: 'liveList', blockHash: 'src-list', floor: 2 }));
    ingestLive(cs, {
      streamer: '来源主播',
      roomTitle: '来源直播间',
      thought: '来源想法',
      contents: [{ dialogue: '来源内容', state: '来源状态' }],
      ranking: [{ name: '来源榜一', score: 10 }],
      aiDetailSource: { chatId: 'evil', floor: 99, blockHash: 'evil' },
      barrage: [{ name: '来源观众', c: '来源弹幕', source: { chatId: 'evil', floor: 99, blockHash: 'evil' } }],
      superchat: [{ name: '来源榜一', amount: 30, c: '来源SC', source: { chatId: 'evil', floor: 99, blockHash: 'evil' } }],
    }, makeCtx({ type: 'live', blockHash: 'src-detail', floor: 2 }));

    const live = readLive(cs);
    const room = live.rooms.find(item => item.streamer === '来源主播')!;
    expect(room.aiSource).toEqual({ chatId: 'chat-live-test', floor: 2, blockHash: 'src-list' });
    expect(room.aiDetailSource).toEqual({ chatId: 'chat-live-test', floor: 2, blockHash: 'src-detail' });
    expect(room.aiCreated).toBe(true);
    expect(room.barrage.at(-1)!.source).toEqual({ chatId: 'chat-live-test', floor: 2, blockHash: 'src-detail' });
    expect(room.superchat.at(-1)!.source).toEqual({ chatId: 'chat-live-test', floor: 2, blockHash: 'src-detail' });

    // 刷新后（JSON 往返 + normalize）来源不丢
    const reloaded = normalizeLiveState(JSON.parse(JSON.stringify(cs.modules.live)), NOW);
    const again = reloaded.rooms.find(item => item.streamer === '来源主播')!;
    expect(again.aiSource).toEqual(room.aiSource);
    expect(again.aiDetailSource).toEqual(room.aiDetailSource);
    expect(again.aiCreated).toBe(true);
    expect(again.barrage.at(-1)!.source).toEqual(room.barrage.at(-1)!.source);
    expect(again.superchat.at(-1)!.source).toEqual(room.superchat.at(-1)!.source);
  });

  it('resetSource：有本地互动 → pin 并清空详情只留 mine；演示 / 无来源旧 AI 保留；其它楼层不动；引用 prune', () => {
    const cs = makeCardState();
    // 4 个演示房间 + 一个无来源标记的旧 AI 房间（带本地弹幕），模拟 0.2.0 旧数据
    let base = createLiveFixtureState(NOW);
    const demo = base.rooms[0]!;
    base = {
      ...base,
      rooms: [
        ...base.rooms,
        {
          ...demo,
          id: 'legacy-room',
          streamer: '旧AI主播',
          title: '旧AI房间',
          origin: 'ai',
          thought: '',
          contents: [],
          ranking: [],
          barrage: [],
          superchat: [],
        },
      ],
    };
    base = sendLiveBarrage(base, 'legacy-room', '旧房间里的本地弹幕', { name: '我', now: NOW + 1 });
    cs.modules.live = base;

    // floor 2：列表命中示例房间「胡月月」并新建甲 / 乙 / 丁；随后甲、乙、丁各有详情（同层 3 个 live 同类型块）
    ingestLive(cs, { rooms: [
      { name: '胡月月', title: '晚自习后的闲聊电台', roomDesc: '二层列表的新简介' },
      { name: '甲', title: '甲直播间' },
      { name: '乙', title: '乙直播间' },
      { name: '丁', title: '丁直播间' },
    ] }, makeCtx({ type: 'liveList', floor: 2, blockHash: 'f2-list' }));
    ingestLive(cs, {
      streamer: '甲',
      roomTitle: '甲直播间',
      thought: '甲的想法',
      contents: [{ dialogue: '甲内容一', state: '甲状态一' }, { dialogue: '甲内容二', state: '' }],
      ranking: [{ name: '榜一', score: 20 }],
      barrage: [{ name: '观众A', c: '甲弹幕' }],
      superchat: [{ name: '观众A', amount: 30, c: '甲SC' }],
    }, makeCtx({ type: 'live', floor: 2, blockHash: 'f2-detail-jia' }));
    ingestLive(cs, {
      streamer: '乙',
      roomTitle: '乙直播间',
      thought: '乙的想法',
      contents: [{ dialogue: '乙内容一', state: '' }, { dialogue: '乙内容二', state: '' }],
    }, makeCtx({ type: 'live', floor: 2, blockHash: 'f2-detail-yi' }));
    ingestLive(cs, {
      streamer: '丁',
      roomTitle: '丁直播间',
      thought: '丁的想法',
      contents: [{ dialogue: '丁内容一', state: '' }, { dialogue: '丁内容二', state: '' }],
    }, makeCtx({ type: 'live', floor: 2, blockHash: 'f2-detail-ding' }));
    // floor 3：丙 详情独立新建（另一层，不应被 floor 2 对账影响）
    ingestLive(cs, {
      streamer: '丙',
      roomTitle: '丙直播间',
      thought: '丙的想法',
      contents: [{ dialogue: '丙内容', state: '' }],
      barrage: [{ name: '观众C', c: '丙弹幕' }],
    }, makeCtx({ type: 'live', floor: 3, blockHash: 'f3-detail-bing' }));

    let live = readLive(cs);
    expect(live.rooms.map(room => room.streamer)).toEqual(['丙', '胡月月', '甲', '乙', '丁', '林深见露', '苏晚', '阿屿', '旧AI主播']);
    const jia = live.rooms.find(room => room.streamer === '甲')!;
    const yi = live.rooms.find(room => room.streamer === '乙')!;
    const ding = live.rooms.find(room => room.streamer === '丁')!;
    // 本地互动：甲 → 自己发弹幕 / 醒目留言（mine）；乙 → 关注 / 点赞 / 翻页；
    // 丁 → 只进入 / 翻页（不算 pin），用于验证未互动的 AI 新建房间被删 + 选中 / 内容索引被 prune
    live = sendLiveBarrage(live, jia.id, '我在甲直播间的本地弹幕', { name: '我', now: NOW + 10 });
    live = sendLiveSuperchat(live, jia.id, { amount: 50, text: '我在甲直播间的本地醒目留言', name: '我' }, NOW + 11);
    live = toggleLiveFollow(live, yi.id, NOW + 12);
    live = toggleLiveLike(live, yi.id, NOW + 13);
    live = nextLiveContent(live, yi.id, NOW + 14);
    live = enterLiveRoom(live, ding.id, NOW + 15);
    live = nextLiveContent(live, ding.id, NOW + 16);
    expect(live.contentIndex[yi.id]).toBe(1);
    expect(live.contentIndex[ding.id]).toBe(1);
    expect(live.selectedRoomId).toBe(ding.id);
    cs.modules.live = live;

    resetLiveSource(cs, { chatId: 'chat-live-test', floor: 2, blockHashes: ['f2-list', 'f2-detail-jia', 'f2-detail-yi', 'f2-detail-ding'] });
    live = readLive(cs);
    // 未互动的 AI 新建「丁」被删除；甲 / 乙 各有本地互动被 pin，示例房间 / 旧 AI 房间 / 其它楼层房间都保留。
    expect(live.rooms.map(room => room.streamer)).toEqual(['丙', '胡月月', '甲', '乙', '林深见露', '苏晚', '阿屿', '旧AI主播']);

    // 甲：mine 互动 → pin；详情内容清空，只保留 mine 弹幕 / SC，来源标记清掉
    const jiaAfter = live.rooms.find(room => room.streamer === '甲')!;
    expect(jiaAfter.aiSource).toBeUndefined();
    expect(jiaAfter.aiDetailSource).toBeUndefined();
    expect(jiaAfter.thought).toBe('');
    expect(jiaAfter.contents).toEqual([]);
    expect(jiaAfter.ranking).toEqual([]);
    expect(jiaAfter.barrage.map(item => item.text)).toEqual(['我在甲直播间的本地弹幕']);
    expect(jiaAfter.barrage[0]!.mine).toBe(true);
    expect(jiaAfter.superchat.map(item => item.text)).toEqual(['我在甲直播间的本地醒目留言']);
    expect(jiaAfter.superchat[0]!.mine).toBe(true);

    // 乙：liked / followed 互动 → pin；详情清空
    const yiAfter = live.rooms.find(room => room.streamer === '乙')!;
    expect(yiAfter.aiSource).toBeUndefined();
    expect(yiAfter.aiDetailSource).toBeUndefined();
    expect(yiAfter.thought).toBe('');
    expect(yiAfter.contents).toEqual([]);
    expect(yiAfter.barrage).toEqual([]);
    expect(yiAfter.superchat).toEqual([]);

    // 示例房间被列表就地更新：aiCreated 不成立 → 只清来源，不删；原有详情不被 aiDetailSource 误清
    const huyue = live.rooms.find(room => room.streamer === '胡月月')!;
    expect(huyue.aiSource).toBeUndefined();
    expect(huyue.aiDetailSource).toBeUndefined();
    expect(huyue.desc).toBe('二层列表的新简介');
    expect(huyue.thought.length).toBeGreaterThan(0);
    expect(huyue.contents).toHaveLength(5);
    expect(huyue.barrage).toHaveLength(6);
    expect(huyue.superchat).toHaveLength(2);

    // 无来源旧 AI 房间：不删、不改内容、本地弹幕保留
    const legacy = live.rooms.find(room => room.id === 'legacy-room')!;
    expect(legacy.streamer).toBe('旧AI主播');
    expect(legacy.barrage.map(item => item.text)).toEqual(['旧房间里的本地弹幕']);
    expect(legacy.aiSource).toBeUndefined();
    expect(legacy.aiDetailSource).toBeUndefined();

    // 其它楼层（丙）完全不受影响，来源标记仍属于 floor 3
    const bing = live.rooms.find(room => room.streamer === '丙')!;
    expect(bing.thought).toBe('丙的想法');
    expect(bing.contents.map(item => item.dialogue)).toEqual(['丙内容']);
    expect(bing.aiSource).toEqual({ chatId: 'chat-live-test', floor: 3, blockHash: 'f3-detail-bing' });
    expect(bing.aiDetailSource).toEqual({ chatId: 'chat-live-test', floor: 3, blockHash: 'f3-detail-bing' });
    expect(bing.barrage[0]!.source).toEqual({ chatId: 'chat-live-test', floor: 3, blockHash: 'f3-detail-bing' });

    // 引用 prune：指向丁（已删除）的选中 / 内容索引被清理；指向保留房间乙的喜欢 / 关注留存。
    expect(live.selectedRoomId).toBeNull();
    expect(live.followedRoomIds).toEqual([yi.id]);
    expect(live.likedRoomIds).toEqual([yi.id]);
    expect(live.contentIndex[ding.id]).toBeUndefined();
    expect(live.contentIndex[yi.id]).toBe(0); // 乙的详情被清空，内容索引夹紧为 0
    // appliedHashes 不归 resetSource 管（由捕获器统一移除）
    expect(live.appliedHashes).toEqual(['f2-list', 'f2-detail-jia', 'f2-detail-yi', 'f2-detail-ding', 'f3-detail-bing']);
  });

  it('resetSource：未互动的 AI 新建房间删除；被列表命中的示例房间保留；详情 / 条目按来源精确清理', () => {
    const fixture = createLiveFixtureState(NOW);
    const cs = makeCardState({ ...fixture, rooms: fixture.rooms.filter(room => room.id === HERO_ID) });
    // 示例房间 + floor 2 列表：命中胡月月、新建「待删除」房间；再给「待删除」补一条详情
    ingestLive(cs, { rooms: [
      { name: '胡月月', title: '晚自习后的闲聊电台' },
      { name: '待删除', title: '即将被撤销的直播间' },
    ] }, makeCtx({ type: 'liveList', floor: 2, blockHash: 'del-list' }));
    ingestLive(cs, {
      streamer: '待删除',
      roomTitle: '即将被撤销的直播间',
      thought: '待删除的想法',
      contents: [{ dialogue: '待删除内容', state: '' }],
      barrage: [{ name: '观众', c: '待删除弹幕' }],
      superchat: [{ name: '观众', amount: 30, c: '待删除SC' }],
    }, makeCtx({ type: 'live', floor: 2, blockHash: 'del-detail' }));
    const before = readLive(cs);
    const doomed = before.rooms.find(room => room.streamer === '待删除')!;
    expect(doomed.aiCreated).toBe(true);
    expect(doomed.aiSource).toEqual({ chatId: 'chat-live-test', floor: 2, blockHash: 'del-list' });
    expect(doomed.contents).toHaveLength(1);

    resetLiveSource(cs, { chatId: 'chat-live-test', floor: 2, blockHashes: ['del-list', 'del-detail'] });
    const after = readLive(cs);
    expect(after.rooms.map(room => room.streamer)).toEqual(['胡月月']);
    expect(after.rooms[0]!.aiSource).toBeUndefined();
    expect(after.rooms[0]!.contents).toHaveLength(5);
    expect(after.rooms[0]!.aiCreated).toBeUndefined();
  });

  it('详情来源匹配：清空 thought / contents / ranking；弹幕与 SC 只删来源匹配的 AI 条目，保留 mine / 其它来源 / 无来源条目；旧 AI 房间不删', () => {
    const cs = makeCardState();
    // 先创建一个无来源标记的旧 AI 房间（无 aiCreated / 无 aiSource），再写入 floor 4 详情（不改变 aiCreated）
    const base = mergeLiveListData(createInitialLiveState(NOW), { rooms: [{ name: '旧AI主播', title: '旧AI房间' }] }, NOW);
    cs.modules.live = base;
    ingestLive(cs, {
      streamer: '旧AI主播',
      roomTitle: '旧AI房间',
      thought: '四层想法',
      contents: [{ dialogue: '四层内容', state: '' }],
      ranking: [{ name: '榜一', score: 10 }],
      barrage: [{ name: '四层观众', c: '四层弹幕' }],
      superchat: [{ name: '四层榜一', amount: 30, c: '四层SC' }],
    }, makeCtx({ type: 'live', floor: 4, blockHash: 'f4-detail' }));
    let live = readLive(cs);
    const roomId = live.rooms[0]!.id;
    expect(live.rooms[0]!.aiCreated).toBeUndefined();
    expect(live.rooms[0]!.aiSource).toBeUndefined();
    expect(live.rooms[0]!.aiDetailSource).toEqual({ chatId: 'chat-live-test', floor: 4, blockHash: 'f4-detail' });
    // 注入：本地 mine、来自其它楼层（floor 5）的 AI 条目、无来源旧 AI 条目
    live = sendLiveBarrage(live, roomId, '本地弹幕要保留', { name: '我', now: NOW + 1 });
    live = sendLiveSuperchat(live, roomId, { amount: 50, text: '本地SC要保留', name: '我' }, NOW + 2);
    const rawRoom = live.rooms[0]!;
    rawRoom.barrage.push(
      { id: 'other-floor-barrage', name: '五层观众', text: '五层弹幕', at: NOW, mine: false, source: { chatId: 'chat-live-test', floor: 5, blockHash: 'f5' } },
      { id: 'legacy-barrage', name: '旧观众', text: '无来源旧弹幕', at: NOW, mine: false },
    );
    rawRoom.superchat.push(
      { id: 'other-floor-sc', name: '五层榜一', amount: 30, text: '五层SC', at: NOW, mine: false, source: { chatId: 'chat-live-test', floor: 5, blockHash: 'f5' } },
      { id: 'legacy-sc', name: '旧榜一', amount: 30, text: '无来源旧SC', at: NOW, mine: false },
    );
    cs.modules.live = live;

    resetLiveSource(cs, { chatId: 'chat-live-test', floor: 4, blockHashes: ['f4-detail'] });
    const after = readLive(cs);
    expect(after.rooms).toHaveLength(1); // 旧 AI 房间（无 aiCreated）不删
    const roomAfter = after.rooms[0]!;
    expect(roomAfter.aiDetailSource).toBeUndefined();
    expect(roomAfter.aiSource).toBeUndefined();
    expect(roomAfter.thought).toBe('');
    expect(roomAfter.contents).toEqual([]);
    expect(roomAfter.ranking).toEqual([]);
    expect(roomAfter.barrage.map(item => item.text)).toEqual(['本地弹幕要保留', '五层弹幕', '无来源旧弹幕']);
    expect(roomAfter.superchat.map(item => item.text)).toEqual(['本地SC要保留', '五层SC', '无来源旧SC']);
    expect(roomAfter.barrage.find(item => item.text === '本地弹幕要保留')!.mine).toBe(true);
    expect(roomAfter.superchat.find(item => item.text === '本地SC要保留')!.mine).toBe(true);
    // 其它楼层 / 无来源条目的 source 原样保留
    expect(roomAfter.barrage.find(item => item.text === '五层弹幕')!.source).toEqual({ chatId: 'chat-live-test', floor: 5, blockHash: 'f5' });
    expect(roomAfter.barrage.find(item => item.text === '无来源旧弹幕')!.source).toBeUndefined();
    expect(roomAfter.superchat.find(item => item.text === '五层SC')!.source).toEqual({ chatId: 'chat-live-test', floor: 5, blockHash: 'f5' });

    // 幂等：再次 reset 同层不再变化
    const snapshot = JSON.stringify(cs.modules.live);
    resetLiveSource(cs, { chatId: 'chat-live-test', floor: 4, blockHashes: ['f4-detail'] });
    expect(JSON.stringify(cs.modules.live)).toBe(snapshot);
  });

  it('resetSource 幂等；模块未初始化 / 无匹配来源是 no-op；无来源旧 AI 不被误删；旧演示被 normalize 清理；删除后为空不恢复演示', () => {
    // 模块未初始化时不写入默认状态
    const empty = makeCardState();
    resetLiveSource(empty, { chatId: 'chat-live-test', floor: 1, blockHashes: [] });
    expect(empty.modules.live).toBeUndefined();

    // 无匹配来源：状态逐字节不变（旧 AI 房间不动）
    const legacyCs = makeCardState(mergeLiveListData(createInitialLiveState(NOW), { rooms: [{ name: '旧AI主播', title: '旧AI房间' }] }, NOW));
    const legacySnapshot = JSON.stringify(legacyCs.modules.live);
    resetLiveSource(legacyCs, { chatId: 'chat-live-test', floor: 2, blockHashes: ['x'] });
    expect(JSON.stringify(legacyCs.modules.live)).toBe(legacySnapshot);

    // 旧版演示房间（origin demo / live-demo-*）在 normalize 时被安全剔除，不会恢复。
    const demoCs = makeCardState(createDemoLiveState(NOW));
    expect((demoCs.modules.live as LiveState).rooms).toHaveLength(4);
    const demoNormalized = normalizeLiveState(demoCs.modules.live, NOW);
    expect(demoNormalized.rooms).toEqual([]);
    expect(demoNormalized.selectedRoomId).toBeNull();

    // 整层被撤销后没有剩余房间：存储态的 rooms 保持 []（不在 resetSource 里强行恢复演示数据）
    const onlyCs = makeCardState();
    ingestLive(onlyCs, { rooms: [{ name: '唯一主播', title: '唯一房间' }] }, makeCtx({ type: 'liveList', floor: 2, blockHash: 'only-list' }));
    ingestLive(onlyCs, { streamer: '唯一主播', roomTitle: '唯一房间', contents: [{ dialogue: '唯一内容', state: '' }] }, makeCtx({ type: 'live', floor: 2, blockHash: 'only-detail' }));
    expect((onlyCs.modules.live as LiveState).rooms).toHaveLength(1);
    resetLiveSource(onlyCs, { chatId: 'chat-live-test', floor: 2, blockHashes: ['only-list', 'only-detail'] });
    expect((onlyCs.modules.live as LiveState).rooms).toEqual([]);
    expect((onlyCs.modules.live as LiveState).selectedRoomId).toBeNull();
    // 0.2.5：normalize 对 rooms 为空也不再回落演示房间，保持空态。
    expect(readLive(onlyCs).rooms).toEqual([]);
    expect(buildLiveHallViewModel(onlyCs.modules.live).isEmpty).toBe(true);
  });
});

describe('live · 格式化 / 解析辅助', () => {
  it('人数、金额、封面地址与首字工具：容错并输出可读文案', () => {
    expect(formatLiveCount(0)).toBe('0');
    expect(formatLiveCount(999)).toBe('999');
    expect(formatLiveCount(1000)).toBe('1.0k');
    expect(formatLiveCount(1280)).toBe('1.3k');
    expect(formatLiveCount(2000)).toBe('2.0k');
    expect(formatLiveCount(20000)).toBe('2万');
    expect(formatLiveCount(128000000)).toBe('1.3亿');
    expect(formatLiveCount(Number.NaN)).toBe('0');
    expect(formatLiveCount(-5)).toBe('0');

    expect(parseLiveCount('356')).toBe(356);
    expect(parseLiveCount('2.0k')).toBe(2000);
    expect(parseLiveCount('1.5万')).toBe(15000);
    expect(parseLiveCount('1,234')).toBe(1234);
    expect(parseLiveCount(88)).toBe(88);
    expect(parseLiveCount('很多')).toBeNull();
    expect(parseLiveCount(-5)).toBeNull();
    expect(parseLiveCount('')).toBeNull();
    expect(parseLiveCount(Number.POSITIVE_INFINITY)).toBeNull();

    expect(parseLiveAmount('¥50')).toBe(50);
    expect(parseLiveAmount('50元')).toBe(50);
    expect(parseLiveAmount('30.555')).toBe(30.56);
    expect(parseLiveAmount(30)).toBe(30);
    expect(parseLiveAmount('0')).toBeNull();
    expect(parseLiveAmount('abc')).toBeNull();
    expect(parseLiveAmount(100000)).toBeNull();
    expect(formatLiveAmount(30)).toBe('30');
    expect(formatLiveAmount(30.5)).toBe('30.50');
    expect(formatLiveAmount(0)).toBe('0');

    expect(isUsableImageUrl('https://example.com/a.png')).toBe(''); // 不加载外链图片，回落渐变封面
    expect(isUsableImageUrl('http://example.com/a.png')).toBe('');
    expect(isUsableImageUrl('blob:https://example.com/abc')).toBe('blob:https://example.com/abc');
    expect(isUsableImageUrl('data:image/png;base64,AAAA')).toContain('data:image/png');
    expect(isUsableImageUrl('封面图片名称')).toBe('');
    expect(isUsableImageUrl('javascript:alert(1)')).toBe('');
    expect(isUsableImageUrl('')).toBe('');
    expect(isUsableImageUrl(null)).toBe('');

    expect(initialOf('胡月月')).toBe('胡');
    expect(initialOf('alice')).toBe('A');
    expect(initialOf('   ')).toBe('播');
  });
});
