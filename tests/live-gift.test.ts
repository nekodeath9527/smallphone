import { describe, expect, it } from 'vitest';
import {
  LIVE_ANONYMOUS_NAME,
  LIVE_GIFT_LOG_LIMIT,
  LIVE_GIFTS,
  buildLiveContributionView,
  buildLiveRoomViewModel,
  createLiveFixtureState,
  enterLiveRoom,
  findLiveGift,
  getLiveRoom,
  listLiveGifts,
  normalizeLiveState,
  sendLiveGift,
  sendLiveSuperchat,
  toggleLiveFollow,
  toggleLiveLike,
  type LiveState,
} from '../src/modules/live/view-model';

const NOW = 1_800_000_000_000;
const HERO_ID = 'live-fixture-huyueyue';

function heroBase(): LiveState {
  return createLiveFixtureState(NOW);
}

describe('live · 礼物档位与查找', () => {
  it('LIVE_GIFTS 与旧 V6.19 礼物面板的 12 档完全一致（名称 / 图标 / 币值）', () => {
    expect(LIVE_GIFTS).toHaveLength(12);
    expect(LIVE_GIFTS.map(gift => [gift.name, gift.icon, gift.price])).toEqual([
      ['玫瑰', '🌹', 1],
      ['爱心', '💖', 5],
      ['糖果', '🍬', 10],
      ['礼盒', '🎁', 20],
      ['星星', '🌟', 50],
      ['火箭', '🚀', 100],
      ['钻石', '💎', 200],
      ['皇冠', '👑', 500],
      ['独角兽', '🦄', 1000],
      ['城堡', '🏰', 2000],
      ['彩虹', '🌈', 5000],
      ['游艇', '🚢', 10000],
    ]);
  });

  it('findLiveGift 按名字或图标反查；未知名字返回 null', () => {
    expect(findLiveGift('玫瑰')).toMatchObject({ name: '玫瑰', price: 1 });
    expect(findLiveGift('游艇')).toMatchObject({ name: '游艇', price: 10000 });
    expect(findLiveGift('🚀')?.name).toBe('火箭');
    expect(findLiveGift('不存在的礼物')).toBeNull();
    expect(findLiveGift('')).toBeNull();
    expect(findLiveGift(null)).toBeNull();
  });

  it('LIVE_ANONYMOUS_NAME 使用旧版同一个匿名显示名', () => {
    expect(LIVE_ANONYMOUS_NAME).toBe('匿名用户');
  });
});

describe('live · 送礼物（本地流水，不联网不扣款）', () => {
  it('sendLiveGift 写入 giftLog、标记 mine、累加本机贡献，并持久化', () => {
    const state = enterLiveRoom(heroBase(), HERO_ID, NOW + 1);
    const result = sendLiveGift(state, HERO_ID, { gift: '玫瑰', price: 1, name: '小满' }, NOW + 100);

    expect(result.error).toBe('');
    expect(result.gift).not.toBeNull();
    expect(result.gift).toMatchObject({
      roomId: HERO_ID,
      gift: '玫瑰',
      icon: '🌹',
      price: 1,
      name: '小满',
      anonymous: false,
      mine: true,
      at: NOW + 100,
    });
    expect(result.gift!.id.startsWith('live-gift-')).toBe(true);

    // 礼物只进 giftLog + contributions，不进 superchat / barrage。
    const room = getLiveRoom(result.state, HERO_ID)!;
    expect(result.state.giftLog).toHaveLength(1);
    expect(result.state.contributions[HERO_ID]).toBe(1);
    expect(room.superchat).toHaveLength(2);
    expect(room.barrage).toHaveLength(6);

    const restored = normalizeLiveState(JSON.parse(JSON.stringify(result.state)), NOW + 200);
    expect(restored.giftLog).toHaveLength(1);
    expect(restored.giftLog[0]).toMatchObject({ gift: '玫瑰', price: 1, mine: true });
    expect(restored.contributions[HERO_ID]).toBe(1);
  });

  it('价格优先取显式 price，其次按档位，最后 0；图标缺失按档位补齐', () => {
    const state = heroBase();
    const explicit = sendLiveGift(state, HERO_ID, { gift: '火箭', price: 999 }, NOW + 1);
    expect(explicit.gift).toMatchObject({ gift: '火箭', price: 999, icon: '🚀' });

    const byTier = sendLiveGift(state, HERO_ID, { gift: '皇冠' }, NOW + 2);
    expect(byTier.gift!.price).toBe(500);

    const unknown = sendLiveGift(state, HERO_ID, { gift: '自制小蛋糕' }, NOW + 3);
    expect(unknown.gift).toMatchObject({ gift: '自制小蛋糕', price: 0, icon: '🎁' });
  });

  it('匿名送礼把显示名换成「匿名用户」并记 anonymous:true', () => {
    const result = sendLiveGift(heroBase(), HERO_ID, { gift: '爱心', anonymous: true, name: '小满' }, NOW + 5);
    expect(result.gift).toMatchObject({ name: LIVE_ANONYMOUS_NAME, anonymous: true, price: 5 });
  });

  it('空礼物名 / 不存在的房间都是安全 no-op，返回原 state 与错误文案', () => {
    const state = heroBase();
    const empty = sendLiveGift(state, HERO_ID, { gift: '   ' }, NOW + 1);
    expect(empty.state).toBe(state);
    expect(empty.gift).toBeNull();
    expect(empty.error).toContain('礼物');

    const ghost = sendLiveGift(state, 'ghost-room', { gift: '玫瑰' }, NOW + 2);
    expect(ghost.state).toBe(state);
    expect(ghost.gift).toBeNull();
    expect(ghost.error).toContain('直播间');
  });

  it('多次送礼按顺序累积贡献；giftLog 超出上限时丢弃最旧的', () => {
    let state = heroBase();
    state = sendLiveGift(state, HERO_ID, { gift: '玫瑰' }, NOW + 1).state;
    state = sendLiveGift(state, HERO_ID, { gift: '糖果' }, NOW + 2).state;
    state = sendLiveGift(state, HERO_ID, { gift: '火箭' }, NOW + 3).state;
    expect(state.contributions[HERO_ID]).toBe(1 + 10 + 100);
    expect(state.giftLog.map(entry => entry.gift)).toEqual(['玫瑰', '糖果', '火箭']);

    const many = Array.from({ length: LIVE_GIFT_LOG_LIMIT + 5 }, (_, index) => index);
    let long = heroBase();
    for (const index of many) {
      long = sendLiveGift(long, HERO_ID, { gift: '玫瑰' }, NOW + 100 + index).state;
    }
    expect(long.giftLog).toHaveLength(LIVE_GIFT_LOG_LIMIT);
    expect(long.giftLog.at(-1)!.at).toBe(NOW + 100 + many.length - 1);
  });

  it('listLiveGifts 按房间过滤并倒序（新 -> 旧）；roomId 缺省取全部', () => {
    const second = 'live-fixture-linshen';
    let state = heroBase();
    state = sendLiveGift(state, HERO_ID, { gift: '玫瑰' }, NOW + 1).state;
    state = sendLiveGift(state, second, { gift: '星星' }, NOW + 2).state;
    state = sendLiveGift(state, HERO_ID, { gift: '糖果' }, NOW + 3).state;

    expect(listLiveGifts(state, HERO_ID).map(entry => entry.gift)).toEqual(['糖果', '玫瑰']);
    expect(listLiveGifts(state, second).map(entry => entry.gift)).toEqual(['星星']);
    expect(listLiveGifts(state)).toHaveLength(3);
    expect(listLiveGifts(state, null)).toHaveLength(3);
  });

  it('礼物在不同房间互不影响；坏房间被清理时其礼物流水与贡献一起移除', () => {
    let state = heroBase();
    state = sendLiveGift(state, HERO_ID, { gift: '玫瑰' }, NOW + 1).state;
    state = sendLiveGift(state, 'live-fixture-suwan', { gift: '钻石' }, NOW + 2).state;
    expect(state.contributions).toEqual({ [HERO_ID]: 1, 'live-fixture-suwan': 200 });

    // 只剩一间房时，另一间的礼物流水 / 贡献被 pruneRefs 清掉。
    const single: LiveState = {
      ...state,
      rooms: state.rooms.filter(room => room.id === HERO_ID),
    } as LiveState;
    const pruned = normalizeLiveState(single, NOW + 3);
    expect(pruned.giftLog.map(entry => entry.gift)).toEqual(['玫瑰']);
    expect(pruned.contributions).toEqual({ [HERO_ID]: 1 });
  });
});

describe('live · 醒目留言匿名发送', () => {
  it('anonymous:true 时 name 为「匿名用户」，普通发送仍用当前用户名', () => {
    const state = heroBase();
    const anonymous = sendLiveSuperchat(state, HERO_ID, { amount: 50, text: '匿名加油', name: '小满', anonymous: true }, NOW + 1);
    const room = getLiveRoom(anonymous, HERO_ID)!;
    expect(room.superchat.at(-1)).toMatchObject({ name: LIVE_ANONYMOUS_NAME, amount: 50, text: '匿名加油', mine: true });

    const named = sendLiveSuperchat(state, HERO_ID, { amount: 30, text: '实名加油', name: '小满' }, NOW + 2);
    expect(getLiveRoom(named, HERO_ID)!.superchat.at(-1)).toMatchObject({ name: '小满' });
  });

  it('醒目留言金额计入本机贡献值（与礼物累加）', () => {
    let state = heroBase();
    expect(state.contributions).toEqual({});
    state = sendLiveSuperchat(state, HERO_ID, { amount: 50, text: '第一份', name: '小满' }, NOW + 1);
    expect(state.contributions[HERO_ID]).toBe(50);
    state = sendLiveGift(state, HERO_ID, { gift: '火箭' }, NOW + 2).state;
    expect(state.contributions[HERO_ID]).toBe(150);
    state = sendLiveSuperchat(state, HERO_ID, { amount: 100, text: '第二份', name: '小满' }, NOW + 3);
    expect(state.contributions[HERO_ID]).toBe(250);

    const restored = normalizeLiveState(JSON.parse(JSON.stringify(state)), NOW + 4);
    expect(restored.contributions[HERO_ID]).toBe(250);
  });

  it('校验失败（金额非法 / 空文字）不计入贡献值', () => {
    const state = heroBase();
    const bad = sendLiveSuperchat(state, HERO_ID, { amount: '0', text: '加油', name: '小满' }, NOW + 1);
    expect(bad).toBe(state);
    expect(state.contributions[HERO_ID]).toBeUndefined();
  });
});

describe('live · 贡献榜视图', () => {
  it('无本机贡献时 merged 与主播榜单一致，mineRanked=false', () => {
    const state = heroBase();
    const view = buildLiveContributionView(state, HERO_ID, '小满');
    expect(view.mine).toBe(0);
    expect(view.mineText).toBe('0');
    expect(view.mineRanked).toBe(false);
    expect(view.mineRank).toBe(0);
    expect(view.merged.map(item => item.name)).toEqual(view.ranking.map(item => item.name));
    expect(view.ranking[0]).toMatchObject({ rank: 1, name: '晚风', score: 520, scoreText: '520' });
  });

  it('本机贡献并入榜单按积分降序，rank 连续且能定位到「我」', () => {
    let state = heroBase();
    // 主播原榜：晚风 520 / 橘子汽水 320 / 自习室常客 180 / 北窗 80
    state = sendLiveGift(state, HERO_ID, { gift: '皇冠' }, NOW + 1).state; // +500
    const view = buildLiveContributionView(state, HERO_ID, '小满');
    expect(view.mine).toBe(500);
    expect(view.mineText).toBe('500');
    expect(view.mineRanked).toBe(true);
    expect(view.mineRank).toBe(2); // 520 > 500 > 320
    expect(view.merged[1]).toMatchObject({ rank: 2, name: '小满', score: 500 });
    expect(view.merged.map(item => item.score)).toEqual([520, 500, 320, 180, 80]);
    expect(view.merged.map(item => item.rank)).toEqual([1, 2, 3, 4, 5]);
  });

  it('本机贡献最高时排到第 1；未知房间返回空榜单但保留本机贡献', () => {
    let state = heroBase();
    state = sendLiveGift(state, HERO_ID, { gift: '游艇' }, NOW + 1).state; // +10000
    const top = buildLiveContributionView(state, HERO_ID, '小满');
    expect(top.mineRank).toBe(1);
    expect(top.merged[0]).toMatchObject({ rank: 1, name: '小满', score: 10000 });

    const ghost = buildLiveContributionView(state, 'ghost-room', '小满');
    expect(ghost.ranking).toEqual([]);
    expect(ghost.mine).toBe(0);
    expect(ghost.mineRanked).toBe(false);
  });

  it('详情视图带上该房间的礼物流水（新 -> 旧）与礼物件数', () => {
    let state = enterLiveRoom(heroBase(), HERO_ID, NOW + 1);
    state = sendLiveGift(state, HERO_ID, { gift: '玫瑰' }, NOW + 2).state;
    state = sendLiveGift(state, HERO_ID, { gift: '糖果' }, NOW + 3).state;
    state = sendLiveGift(state, 'live-fixture-linshen', { gift: '钻石' }, NOW + 4).state;

    const view = buildLiveRoomViewModel(state, HERO_ID)!;
    expect(view.giftCount).toBe(2);
    expect(view.contribution).toBe(1 + 10);
    expect(view.giftLog.map(entry => entry.gift)).toEqual(['糖果', '玫瑰']);
    expect(view.giftLog.every(entry => entry.roomId === HERO_ID)).toBe(true);
  });
});

describe('live · 礼物 / 贡献与点赞关注、重生成对账的交互', () => {
  it('点赞 / 关注不影响礼物流水与本机贡献', () => {
    let state = enterLiveRoom(heroBase(), HERO_ID, NOW + 1);
    state = sendLiveGift(state, HERO_ID, { gift: '玫瑰' }, NOW + 2).state;
    state = toggleLiveLike(state, HERO_ID, NOW + 3);
    state = toggleLiveFollow(state, HERO_ID, NOW + 4);
    expect(state.giftLog).toHaveLength(1);
    expect(state.contributions[HERO_ID]).toBe(1);
  });

  it('giftLog / contributions 缺省或损坏时归一化为空，不崩溃', () => {
    const raw = {
      rooms: [{ id: 'r1', streamer: '甲', title: '房间' }],
      giftLog: 'oops',
      contributions: { r1: 'abc', missing: 99, '': 5 },
    };
    const state = normalizeLiveState(raw, NOW);
    expect(state.giftLog).toEqual([]);
    expect(state.contributions).toEqual({});

    const mixed = normalizeLiveState({
      rooms: [{ id: 'r1', streamer: '甲', title: '房间' }],
      giftLog: [
        null,
        'bad',
        { roomId: 'r1', gift: '玫瑰' },
        { roomId: 'missing', gift: '火箭' },
        { roomId: 'r1', gift: '' },
        { roomId: 'r1', gift: '糖果', price: '10', anonymous: true, mine: true, at: NOW },
      ],
      contributions: { r1: 10 },
    }, NOW);
    expect(mixed.giftLog).toHaveLength(2);
    expect(mixed.giftLog[0]).toMatchObject({ gift: '玫瑰', price: 1 });
    expect(mixed.giftLog[1]).toMatchObject({ gift: '糖果', price: 10, anonymous: true, mine: true });
    expect(mixed.contributions).toEqual({ r1: 10 });
  });

  it('归一化幂等：normalize(normalize(x)) 与 normalize(x) 一致', () => {
    let state = enterLiveRoom(heroBase(), HERO_ID, NOW + 1);
    state = sendLiveGift(state, HERO_ID, { gift: '城堡', anonymous: true }, NOW + 2).state;
    const once = normalizeLiveState(JSON.parse(JSON.stringify(state)), NOW + 3);
    const twice = normalizeLiveState(JSON.parse(JSON.stringify(once)), NOW + 4);
    expect(twice.giftLog).toEqual(once.giftLog);
    expect(twice.contributions).toEqual(once.contributions);
    expect(twice.rooms).toEqual(once.rooms);
  });
});
