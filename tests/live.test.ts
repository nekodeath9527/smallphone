import { describe, expect, it } from 'vitest';
import {
  buildLiveHallViewModel,
  buildLiveRoomViewModel,
  createInitialLiveState,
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
import { ingestLive } from '../src/modules/live/ingest';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';

const NOW = 1_800_000_000_000;
const HERO_ID = 'live-demo-huyueyue';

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
  it('createInitialLiveState 提供 4 个本地演示房间，含可进入的「胡月月 / 晚自习后的闲聊电台」', () => {
    const state = createInitialLiveState(NOW);
    expect(state.schemaVersion).toBe(1);
    expect(state.rooms).toHaveLength(4);
    expect(state.rooms.map(room => room.streamer)).toEqual(['胡月月', '林深见露', '苏晚', '阿屿']);
    expect(state.rooms.every(room => room.origin === 'demo')).toBe(true);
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

    // 每个演示房间都必须真的能进入并看到内容，而不是只有第一间可用。
    for (const room of state.rooms) {
      expect(room.contents.length).toBeGreaterThan(0);
      expect(room.ranking.length).toBeGreaterThan(0);
      expect(room.barrage.length).toBeGreaterThan(0);
    }

    const hall = buildLiveHallViewModel(state);
    expect(hall.sourceNote).toContain('本地演示');
    expect(hall.sourceNote).toContain('非真实');
    expect(hall.rooms.every(room => room.isDemo)).toBe(true);
  });

  it('normalizeLiveState 对 null / 非对象 / 空房间 / 全坏条目回落演示数据；对混合数据逐字段容错', () => {
    for (const bad of [null, undefined, 42, 'oops', [], { rooms: 'oops' }, { rooms: [] }, { rooms: [null, 'x', 42, {}, { title: '' }, { streamer: '' }] }]) {
      const state = normalizeLiveState(bad, NOW);
      expect(state.schemaVersion).toBe(1);
      expect(state.rooms).toHaveLength(4);
      expect(state.rooms.every(room => room.origin === 'demo')).toBe(true);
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
    expect(createInitialLiveState(NOW).rooms).toHaveLength(4);
  });
});

describe('live · 直播广场筛选与卡片视图', () => {
  it('分类 chips 使用真实筛选：推荐 4 / 直播中 3 / 游戏 2 / 音乐 1 / 聊天 1', () => {
    const initial = createInitialLiveState(NOW);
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
    let state = createInitialLiveState(NOW);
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
    const state = createInitialLiveState(NOW);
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
    const state = createInitialLiveState(NOW);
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
    let state = enterLiveRoom(createInitialLiveState(NOW), HERO_ID, NOW);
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
    let state = enterLiveRoom(createInitialLiveState(NOW), HERO_ID, NOW);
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

    let state = enterLiveRoom(createInitialLiveState(NOW), HERO_ID, NOW);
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
    let state = createInitialLiveState(NOW);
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
  it('liveList：按 name+title 匹配并更新元数据、保留已有内容；新房间补全；移除未命中的演示房间；坏项忽略', () => {
    const cs = makeCardState();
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
    expect(huyue.origin).toBe('ai'); // 已被 AI 内容覆盖，不再是纯演示房间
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

    // 未命中的演示房间被移除；命中与新房间按列表顺序排在前面；坏项不产生房间。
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
    let state = createInitialLiveState(NOW);
    state = enterLiveRoom(state, 'live-demo-huyueyue', NOW + 1);
    state = toggleLiveFollow(state, 'live-demo-huyueyue', NOW + 2);
    state = toggleLiveLike(state, 'live-demo-suwan', NOW + 3);
    state = nextLiveContent(state, 'live-demo-suwan', NOW + 4);

    const merged = mergeLiveListData(state, {
      rooms: [
        { title: '晚自习后的闲聊电台', viewers: 500 }, // 只有 title → 匹配演示房间，保留主播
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
    // 被移除的演示房间（林深见露 / 阿屿）对应的本地引用会被清理，保留的引用不受影响。
    expect(merged.selectedRoomId).toBe('live-demo-huyueyue');
    expect(merged.followedRoomIds).toEqual(['live-demo-huyueyue']);
    expect(merged.likedRoomIds).toEqual(['live-demo-suwan']);
    expect(merged.contentIndex['live-demo-suwan']).toBe(1);
    // 选中 / 点赞 / 关注、内容索引所在房间都还在。
    expect(buildLiveRoomViewModel(merged)!.streamer).toBe('胡月月');

    // 被选中的演示房间被移除时，选中态 / 本地引用一并清空（用全新的演示状态验证）。
    let fresh = createInitialLiveState(NOW);
    fresh = enterLiveRoom(fresh, 'live-demo-huyueyue', NOW + 1);
    fresh = toggleLiveFollow(fresh, 'live-demo-huyueyue', NOW + 2);
    fresh = toggleLiveLike(fresh, 'live-demo-suwan', NOW + 3);
    fresh = nextLiveContent(fresh, 'live-demo-suwan', NOW + 4);
    const removed = mergeLiveListData(fresh, { rooms: [{ name: '新人', title: '全新的直播' }] }, NOW + 20);
    expect(removed.rooms.map(room => room.streamer)).toEqual(['新人']);
    expect(removed.selectedRoomId).toBeNull();
    expect(removed.likedRoomIds).toEqual([]);
    expect(removed.followedRoomIds).toEqual([]);
    expect(removed.contentIndex).toEqual({});
    expect(buildLiveRoomViewModel(removed)).toBeNull();
  });
});

describe('live · AI ingest 直播间详情', () => {
  it('live：按 streamer+roomTitle 合并内容、取代旧 AI 条目但保留本地 mine 弹幕 / 醒目留言，内容索引自动夹紧', () => {
    const cs = makeCardState();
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
    const cs = makeCardState();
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
    expect(after.rooms.every(room => room.origin === 'demo')).toBe(true);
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

  it('解析管线：<phone_module type="liveList"> 经 parsePhoneAppBlocks 后 type 为小写 livelist，ingest 能直接消费', () => {
    const text = [
      '今天的直播广场来了——',
      '<phone_module type="liveList">',
      JSON.stringify({
        rooms: [
          { name: '胡月月', title: '晚自习后的闲聊电台', viewers: '1.2k', likes: 356, followers: 2000, status: '直播中' },
          { name: '江迟', title: '独立游戏试玩夜', viewers: 210, status: '直播中', category: '游戏' },
        ],
      }),
      '</phone_module>',
      '<phone_module type="live">',
      JSON.stringify({
        streamer: '江迟',
        roomTitle: '独立游戏试玩夜',
        roomDesc: '试玩几款新作。',
        contents: [{ dialogue: '大家好，今天试玩第一款。', state: '他点开了游戏图标。' }],
        ranking: [{ name: '第一位观众', score: 10 }],
        barrage: [{ name: '路人', c: '期待！' }],
        superchat: [{ name: '榜一', amount: 30, c: '加油' }],
      }),
      '</phone_module>',
    ].join('\n');
    const blocks = parsePhoneAppBlocks(text);
    expect(blocks).toHaveLength(2);
    expect(blocks[0]!.data).not.toBeNull();
    expect(blocks[1]!.data).not.toBeNull();
    expect(blocks.every(block => block.data !== null && block.hash.length > 0)).toBe(true);

    const cs = makeCardState();
    for (const block of blocks) {
      const accepted = ingestLive(cs, block.data!, makeCtx({ type: block.type, blockHash: block.hash, timestamp: NOW }));
      expect(accepted).toBe(true);
      // 解析后的 type 是 lower-case（liveList → livelist）；ingest 内部做大小写 / 分隔符归一化。
      expect(block.type).toBe(block.type.toLowerCase());
    }
    expect(blocks.map(block => block.type)).toEqual(['livelist', 'live']);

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
