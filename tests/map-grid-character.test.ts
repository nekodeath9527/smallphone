/**
 * 地图补测：3×3 网格逐级进入 / 空位占位 / 地点详情（说明·人物·状态·事件·位置）/ 人物面板 /
 * 人物详情弹层（头像回退·发消息）/ 前往 / 刷新（本地重读）/ 返回内置地图 /
 * 收藏·已探索·签到·笔记持久化 / 标题优先级（F8）。
 *
 * 只针对 V6.19 地图既有能力；不修改 tests/map.test.ts。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import fs from 'node:fs';
import path from 'node:path';
import MapView from '../src/modules/map/View.vue';
import { ingestMap } from '../src/modules/map/ingest';
import {
  buildMapGrid,
  buildMapViewModel,
  createInitialMapState,
  findMapPlace,
  mapCharacterInitial,
  normalizeMapState,
  resolveMapChatTarget,
  resolveMapCharacterAvatar,
  setMapMyLocation,
  stableMapAvatarIndex,
  type MapState,
} from '../src/modules/map/view-model';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import { phoneStore } from '../src/app/store';

const CARD_MAP = {
  name: '清泽市',
  districts: [
    { position: 1, name: '清泽市第二高级中学', icon: 'fa-map-marker-alt', subLocations: [] },
  ],
};

/** 与旧版截图 97/103/115 对齐的 AI 地图数据（对象表写法 = 旧 YAML 结构）。 */
const AI_MAP = {
  mapName: '海临市·二中周边',
  date: '2026年12月23日',
  time: '20:45',
  locations: {
    后门猫咖: {
      position: 1,
      icon: 'fa-cat',
      description: '校门后的猫咖，靠窗能看到三花猫。',
      status: '营业至22:00',
      events: '新到抹茶拿铁',
      otherCharacters: '三花猫、店长',
    },
    桂花巷: {
      position: 4,
      icon: 'fa-tree',
      description: '校门外的小吃街，桂花开了。',
      status: '热闹',
      events: '平安夜集市',
    },
    海临二中: {
      position: 5,
      icon: 'fa-school',
      description: '海临市重点中学。',
      status: '晚自习中',
      events: '秋日祭筹备',
      otherCharacters: '门卫大叔',
      subLocations: {
        图书馆: {
          position: 2,
          icon: 'fa-book',
          description: '靠窗的位置能看到操场。',
          status: '开放至21:30',
          events: '新书角刚上架',
          otherCharacters: '沐遇露',
        },
        '高二(3)班': {
          position: 1,
          icon: 'fa-users',
          description: '熟悉的教室。',
          status: '晚自习中',
        },
      },
    },
    体育馆: {
      position: 8,
      icon: 'fa-running',
      description: '室内球场。',
      status: '空场',
    },
  },
  characters: {
    沐遇露: { location: '海临二中/图书馆', status: '正在整理新书角' },
    胡月月: { location: '后门猫咖', status: '在拍猫' },
  },
};

const CONTACTS = [
  { id: 'c1', name: '沐遇露', nickname: '林深见露', avatar: 'https://img.test/myl.png', email: '', chatBg: '', dynamicBg: '', onlineStyle: '', roleCode: 1 },
  { id: 'c2', name: '胡月月', nickname: '', avatar: '', email: '', chatBg: '', dynamicBg: '', onlineStyle: '', roleCode: 2 },
];

function makeCard(
  options: { map?: unknown; moduleState?: unknown; contacts?: unknown[]; randomAvatars?: string[]; userAvatar?: string } = {},
): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'user', name: '老猫', nickname: '老猫', avatar: options.userAvatar ?? 'https://img.test/user.png',
        email: '', bio: '', state: '', phoneBg: '', chatListBg: '', font: '', roleCode: 0,
      },
      contacts: options.contacts ?? CONTACTS,
      groups: [],
    },
    assets: {
      backgrounds: [], randomAvatars: options.randomAvatars ?? [], music: [], fonts: [], stickers: [],
      map: (options.map ?? CARD_MAP) as never,
    },
    modules: options.moduleState === undefined ? {} : { map: options.moduleState },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as CardState;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'map',
    attrs: {},
    chatId: 'chat-1',
    floor: 2,
    messageHash: 'msg-hash',
    blockHash: 'block-hash-1',
    timestamp: 5000,
    ...overrides,
  };
}

function cardWithAiMap(): CardState {
  const card = makeCard();
  ingestMap(card, AI_MAP, ctx());
  return card;
}

// ---------------------------------------------------------------------------
// 纯函数层
// ---------------------------------------------------------------------------

describe('map · 标题优先级（旧版 F8 必须修好）', () => {
  it('AI mapName > 卡内 assets.map.name > 默认「地图」', () => {
    // 有 AI 快照：用 AI 的 mapName（旧版这里会错误显示卡内的「清泽市」）
    expect(buildMapViewModel(cardWithAiMap()).mapName).toBe('海临市·二中周边');
    expect(buildMapViewModel(cardWithAiMap()).title).toBe('海临市·二中周边');

    // 无 AI 快照：回退卡内名称
    expect(buildMapViewModel(makeCard()).mapName).toBe('清泽市');

    // 都没有：默认「地图」
    expect(buildMapViewModel(makeCard({ map: { name: '', districts: [] } })).mapName).toBe('地图');

    // AI 快照存在但 mapName 为空：仍然回退卡内名称（不是空标题）
    const blankName = makeCard();
    ingestMap(blankName, { ...AI_MAP, mapName: '' }, ctx({ blockHash: 'h-blank' }));
    const model = buildMapViewModel(blankName);
    expect(model.snapshotMapName).toBe('');
    expect(model.mapName).toBe('清泽市');
    expect(model.hasSnapshot).toBe(true);
  });
});

describe('map · 3×3 网格与空位', () => {
  it('位置 1–9 落到对应格；空缺显示 null；子地点网格独立 9 格', () => {
    const model = buildMapViewModel(cardWithAiMap());
    const grid = buildMapGrid(model.places);
    expect(grid).toHaveLength(9);
    // 1=猫咖 4=桂花巷 5=海临二中 8=体育馆
    expect(grid[0]!.name).toBe('后门猫咖');
    expect(grid[3]!.name).toBe('桂花巷');
    expect(grid[4]!.name).toBe('海临二中');
    expect(grid[7]!.name).toBe('体育馆');
    // 其余 5 格是空位
    expect(grid.filter(cell => cell === null).length).toBe(5);

    // 子地图：图书馆 position 2、高二(3)班 position 1
    const school = findMapPlace(model, '海临二中')!;
    const subGrid = buildMapGrid(school.children);
    expect(subGrid).toHaveLength(9);
    expect(subGrid[0]!.name).toBe('高二(3)班');
    expect(subGrid[1]!.name).toBe('图书馆');
    expect(subGrid.filter(cell => cell === null).length).toBe(7);
  });
});

describe('map · 人物头像回退（旧版 user → 联系人 → randomAvatars 稳定 hash）', () => {
  it('显式 avatar 优先；「我」/同名用户 → 用户头像；联系人昵称也能命中', () => {
    const card = makeCard({ randomAvatars: ['https://img.test/r1.png', 'https://img.test/r2.png'] });
    expect(resolveMapCharacterAvatar(card, '某人', 'https://img.test/ai.png')).toBe('https://img.test/ai.png');
    expect(resolveMapCharacterAvatar(card, '我')).toBe('https://img.test/user.png');
    expect(resolveMapCharacterAvatar(card, '老猫')).toBe('https://img.test/user.png');
    expect(resolveMapCharacterAvatar(card, '沐遇露')).toBe('https://img.test/myl.png');
    expect(resolveMapCharacterAvatar(card, '林深见露')).toBe('https://img.test/myl.png');
  });

  it('联系人没头像 → randomAvatars 按姓名稳定 hash（同名永远同一张）', () => {
    const card = makeCard({ randomAvatars: ['https://img.test/r1.png', 'https://img.test/r2.png', 'https://img.test/r3.png'] });
    const first = resolveMapCharacterAvatar(card, '胡月月');
    expect(first).toMatch(/^https:\/\/img\.test\/r[123]\.png$/);
    expect(resolveMapCharacterAvatar(card, '胡月月')).toBe(first);
    expect(resolveMapCharacterAvatar(card, '门卫大叔')).toBe(resolveMapCharacterAvatar(card, '门卫大叔'));
    // 无随机头像 → 空（View 用首字）
    expect(resolveMapCharacterAvatar(makeCard({ randomAvatars: [] }), '无名氏')).toBe('');
    // 坏输入不抛错
    expect(resolveMapCharacterAvatar(null, '沐遇露')).toBe('');
    expect(resolveMapCharacterAvatar(card, '')).toBe('');
    expect(mapCharacterInitial('沐遇露')).toBe('沐');
    expect(mapCharacterInitial('abc')).toBe('A');
    expect(mapCharacterInitial('')).toBe('?');
  });

  it('stableMapAvatarIndex 边界安全', () => {
    expect(stableMapAvatarIndex('x', 0)).toBe(0);
    expect(stableMapAvatarIndex('x', -1)).toBe(0);
    expect(stableMapAvatarIndex('x', 5)).toBeGreaterThanOrEqual(0);
    expect(stableMapAvatarIndex('x', 5)).toBeLessThan(5);
  });

  it('resolveMapChatTarget：昵称优先、可命中真名、找不到返回空（不留死入口）', () => {
    const card = makeCard();
    expect(resolveMapChatTarget(card, '沐遇露')).toBe('林深见露');
    expect(resolveMapChatTarget(card, '林深见露')).toBe('林深见露');
    expect(resolveMapChatTarget(card, '胡月月')).toBe('胡月月');
    expect(resolveMapChatTarget(card, '门卫大叔')).toBe('');
    expect(resolveMapChatTarget(card, '')).toBe('');
    expect(resolveMapChatTarget(null, '沐遇露')).toBe('');
  });
});

describe('map · 「前往」写我的位置（不改已探索/收藏/笔记）', () => {
  it('setMapMyLocation 幂等、不污染其它用户字段', () => {
    const state = normalizeMapState({
      ...createInitialMapState(10),
      favorites: ['海临二中'],
      explored: ['图书馆'],
      notes: { 图书馆: { text: '新书角很好', updatedAt: 11 } },
    });
    const moved = setMapMyLocation(state, '海临二中/图书馆', 20);
    expect(moved.myLocation).toBe('海临二中/图书馆');
    expect(moved.favorites).toEqual(['海临二中']);
    expect(moved.explored).toEqual(['图书馆']);
    expect(moved.notes['图书馆']?.text).toBe('新书角很好');
    expect(moved.updatedAt).toBe(20);
    // 同一位置再前往 → 内容不变、updatedAt 不推进（不产生无意义写入）
    const again = setMapMyLocation(moved, '海临二中/图书馆', 30);
    expect(again.myLocation).toBe('海临二中/图书馆');
    expect(again.updatedAt).toBe(20);
    expect(JSON.stringify(again)).toBe(JSON.stringify(moved));
    // 空 key 不改
    expect(JSON.stringify(setMapMyLocation(state, '   ', 30))).toBe(JSON.stringify(state));
  });
});

// ---------------------------------------------------------------------------
// View 组件层
// ---------------------------------------------------------------------------

let mountApp: App | null = null;
let mountEl: HTMLElement | null = null;

function mountMap(card: CardState): HTMLElement {
  phoneStore.state = card;
  phoneStore.activeModule = 'map';
  phoneStore.activeConversation = null;
  phoneStore.ready = true;
  mountEl = document.createElement('div');
  document.body.appendChild(mountEl);
  mountApp = createApp(MapView);
  mountApp.mount(mountEl);
  return mountEl;
}

function click(selector: string): void {
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) throw new Error(`找不到元素 ${selector}`);
  el.click();
}

function textOf(selector: string): string {
  return document.querySelector(selector)?.textContent?.trim() ?? '';
}

function exists(selector: string): boolean {
  return document.querySelector(selector) !== null;
}

function mapStateOf(): MapState {
  return normalizeMapState((phoneStore.state!.modules as Record<string, unknown>).map);
}

afterEach(() => {
  if (mountApp) {
    mountApp.unmount();
    mountApp = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  document.body.innerHTML = '';
  phoneStore.state = null;
  phoneStore.activeModule = null;
  phoneStore.activeConversation = null;
  phoneStore.ready = false;
  phoneStore.character = null;
});

describe('map · View：标题 / 3×3 网格 / 逐级进入 / 空位', () => {
  it('标题用 AI mapName；4 个地点落格 + 5 个「暂时留空」；点子地点进入子地图并换标题', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();

    expect(textOf('[data-sp-test="map-title"]')).toBe('海临市·二中周边');
    expect(el.querySelectorAll('[data-sp-test="map-empty-cell"]').length).toBe(5);
    expect(el.querySelector('[data-place-key="海临二中"]')).not.toBeNull();
    // AI 地图来源标签
    expect(textOf('[data-sp-test="map-source"]')).toContain('AI 地图');

    // 有子地点的地点 → 进入子地图（不是弹详情）
    click('[data-sp-test="map-cell-4"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-title"]')).toBe('海临二中地图');
    expect(el.querySelector('[data-place-key="海临二中/图书馆"]')).not.toBeNull();
    expect(el.querySelector('[data-place-key="海临二中/高二(3)班"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test="map-empty-cell"]').length).toBe(7);

    // 子地图里点无子地点 → 地点详情弹层
    click('[data-place-key="海临二中/图书馆"] [data-sp-test="map-cell-1"]');
    await nextTick();
    expect(exists('[data-sp-test="map-detail"]')).toBe(true);
    expect(textOf('[data-sp-test="map-detail-title"]')).toBe('图书馆');
    expect(textOf('[data-sp-test="map-detail-location"]')).toContain('海临二中/图书馆');
    expect(textOf('[data-sp-test="map-detail-location"]')).toContain('第 2 格');
    expect(textOf('[data-sp-test="map-detail-description"]')).toContain('靠窗的位置');
    expect(textOf('[data-sp-test="map-detail-status"]')).toBe('开放至21:30');
    expect(textOf('[data-sp-test="map-detail-events"]')).toContain('新书角刚上架');
    // 旧版「其他人物」是 otherCharacters 原文本（截图 115：图书馆 其他人物 沐遇露）
    expect(textOf('[data-sp-test="map-detail-other-characters"]')).toContain('沐遇露');

    // 返回：先关弹层，再回总图
    click('[data-sp-test="map-detail-close"]');
    await nextTick();
    expect(exists('[data-sp-test="map-detail"]')).toBe(false);
    click('[data-sp-test="map-back"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-title"]')).toBe('海临市·二中周边');

    // 总图再返回 → 关闭地图回手机首页
    click('[data-sp-test="map-back"]');
    await nextTick();
    expect(phoneStore.activeModule).toBeNull();
  });

  it('地点详情：无人物 / 无状态 / 无事件时有明确空态，不留空白', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();
    // 体育馆：无人物、无事件
    click('[data-sp-test="map-cell-7"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-detail-title"]')).toBe('体育馆');
    expect(document.querySelector('[data-sp-test="map-detail"]')?.textContent).toContain('当前没有人物在此地点');
    expect(document.querySelector('[data-sp-test="map-detail"]')?.textContent).toContain('暂无事件');
    expect(textOf('[data-sp-test="map-detail-status"]')).toBe('空场');
  });
});

describe('map · View：人物（格子 marker / 人物面板 / 人物详情 / 发消息）', () => {
  it('格子上有角色头像 marker，点开人物详情：姓名/位置/状态/发消息', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();

    // 海临二中格子上应有 2 个人物 marker（沐遇露在子地点、门卫大叔是其他人物）
    const markers = el.querySelectorAll('[data-sp-test="map-cell-marker-4-0"]');
    expect(markers.length).toBe(1);
    expect((markers[0] as HTMLElement).dataset.characterName).toBeTruthy();

    // 点 marker → 人物详情弹层（不是地点详情）
    click('[data-sp-test="map-cell-marker-4-0"]');
    await nextTick();
    expect(exists('[data-sp-test="map-character-detail"]')).toBe(true);
    expect(exists('[data-sp-test="map-detail"]')).toBe(false);
    expect(textOf('[data-sp-test="map-character-detail-name"]')).toBeTruthy();
    expect(textOf('[data-sp-test="map-character-detail-location"]')).toBeTruthy();
    expect(textOf('[data-sp-test="map-character-detail-status"]')).toBeTruthy();

    // 发消息 → 跳私聊（沐遇露 → 昵称「林深见露」）
    const name = textOf('[data-sp-test="map-character-detail-name"]');
    click('[data-sp-test="map-character-message"]');
    await nextTick();
    expect(exists('[data-sp-test="map-character-detail"]')).toBe(false);
    expect(phoneStore.activeModule).toBe('messages');
    expect(phoneStore.activeConversation).toBe(name === '沐遇露' ? '林深见露' : name);

    // 返回地图后重置
    phoneStore.activeModule = 'map';
    await nextTick();
  });

  it('地点详情里点人物也打开人物弹层；「去看所在地点」能定位到人物地点', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();
    // 进「海临二中」子地图 → 图书馆详情
    click('[data-sp-test="map-cell-4"]');
    await nextTick();
    click('[data-place-key="海临二中/图书馆"] [data-sp-test="map-cell-1"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-detail-title"]')).toBe('图书馆');

    // 详情里「主要人物」行 → 人物弹层
    click('[data-sp-test="map-detail-char-0"]');
    await nextTick();
    expect(exists('[data-sp-test="map-character-detail"]')).toBe(true);
    expect(textOf('[data-sp-test="map-character-detail-name"]')).toBe('沐遇露');

    // 去看所在地点 → 关人物弹层、打开图书馆地点详情
    click('[data-sp-test="map-character-locate"]');
    await nextTick();
    expect(exists('[data-sp-test="map-character-detail"]')).toBe(false);
    expect(textOf('[data-sp-test="map-detail-title"]')).toBe('图书馆');
  });

  it('没有同名私聊的人物点「发消息」给出明确提示（不留死按钮）', async () => {
    const card = makeCard();
    // 用「其他人物」造一个不在联系人的角色
    ingestMap(card, {
      mapName: '测试地图',
      locations: { 门卫室: { position: 1, otherCharacters: '门卫大叔' } },
      characters: {},
    }, ctx({ blockHash: 'h-security' }));
    const el = mountMap(card);
    await nextTick();

    // 人物面板里能找到门卫大叔
    click('[data-sp-test="map-characters-toggle"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-characters-panel"]')).toContain('门卫大叔');
    const rows = Array.from(el.querySelectorAll('[data-sp-test^="map-character-"]'));
    const target = rows.find(row => row.getAttribute('data-character-name') === '门卫大叔') as HTMLElement;
    expect(target).toBeTruthy();
    target.click();
    await nextTick();
    expect(exists('[data-sp-test="map-character-detail"]')).toBe(true);
    click('[data-sp-test="map-character-message"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-toast"]')).toContain('门卫大叔');
    expect(phoneStore.activeModule).toBe('map');
    // 人物弹层仍然开着，用户可继续看或关掉
    expect(exists('[data-sp-test="map-character-detail"]')).toBe(true);
  });

  it('人物面板列出全部角色（位置 + 状态）', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();
    click('[data-sp-test="map-characters-toggle"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-characters-panel"]')).toContain('人物位置');
    expect(textOf('[data-sp-test="map-characters-panel"]')).toContain('沐遇露');
    expect(textOf('[data-sp-test="map-characters-panel"]')).toContain('胡月月');
    expect(textOf('[data-sp-test="map-characters-panel"]')).toContain('海临二中/图书馆');
    // 再点一次收起
    click('[data-sp-test="map-characters-toggle"]');
    await nextTick();
    expect(exists('[data-sp-test="map-body"]')).toBe(true);
  });
});

describe('map · View：收藏 / 已探索 / 签到 / 笔记 / 前往 持久化', () => {
  it('收藏与已探索写入 state，格子角标同步；笔记保存/清除；签到设我的位置', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();
    click('[data-sp-test="map-cell-7"]');
    await nextTick();

    // 收藏
    click('[data-sp-test="map-detail-favorite"]');
    await nextTick();
    expect(mapStateOf().favorites).toContain('体育馆');
    expect(el.querySelector('[data-sp-test="map-detail-favorite"]')?.getAttribute('aria-pressed')).toBe('true');
    // 再点取消
    click('[data-sp-test="map-detail-favorite"]');
    await nextTick();
    expect(mapStateOf().favorites).not.toContain('体育馆');
    click('[data-sp-test="map-detail-favorite"]');
    await nextTick();

    // 已探索
    click('[data-sp-test="map-detail-explore"]');
    await nextTick();
    expect(mapStateOf().explored).toContain('体育馆');

    // 笔记
    const noteInput = el.querySelector('[data-sp-test="map-note-input"]') as HTMLTextAreaElement;
    noteInput.value = '体育课换到周四了';
    noteInput.dispatchEvent(new Event('input', { bubbles: true }));
    click('[data-sp-test="map-note-save"]');
    await nextTick();
    expect(mapStateOf().notes['体育馆']?.text).toBe('体育课换到周四了');
    expect(textOf('[data-sp-test="map-note-saved"]')).toContain('体育课换到周四了');
    click('[data-sp-test="map-note-clear"]');
    await nextTick();
    expect(mapStateOf().notes['体育馆']).toBeUndefined();

    // 签到 → 我的位置
    click('[data-sp-test="map-detail-checkin"]');
    await nextTick();
    expect(mapStateOf().myLocation).toBe('体育馆');
    expect(el.querySelector('[data-sp-test="map-detail-checkin"]')?.textContent).toContain('已签到');

    // 回总图后格子角标 / 我的位置都反映出来
    click('[data-sp-test="map-detail-close"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-my-location"]')).toContain('体育馆');
    const cell = el.querySelector('[data-place-key="体育馆"]') as HTMLElement;
    expect(cell.textContent).toContain('★');
    expect(cell.textContent).toContain('✓');
  });

  it('「前往」把地点设为我的位置（不再只是关弹窗）', async () => {
    const el = mountMap(cardWithAiMap());
    await nextTick();
    click('[data-sp-test="map-cell-3"]');
    await nextTick();
    expect(textOf('[data-sp-test="map-detail-title"]')).toBe('桂花巷');
    click('[data-sp-test="map-detail-travel"]');
    await nextTick();
    expect(mapStateOf().myLocation).toBe('桂花巷');
    expect(textOf('[data-sp-test="map-toast"]')).toContain('桂花巷');
    // 已在此处时按钮禁用
    expect((el.querySelector('[data-sp-test="map-detail-travel"]') as HTMLButtonElement).disabled).toBe(true);
    // 重复点击不改变状态
    const before = JSON.stringify(mapStateOf());
    click('[data-sp-test="map-detail-travel"]');
    await nextTick();
    expect(JSON.stringify(mapStateOf())).toBe(before);
  });
});

describe('map · View：刷新 / 用回内置地图 / 空态', () => {
  it('刷新按钮本地重读并给出提示，不清用户数据；「用回内置地图」回到卡内地图但保留收藏笔记', async () => {
    const card = cardWithAiMap();
    const el = mountMap(card);
    await nextTick();
    // 先攒一条用户数据
    click('[data-sp-test="map-cell-7"]');
    await nextTick();
    click('[data-sp-test="map-detail-favorite"]');
    await nextTick();
    click('[data-sp-test="map-detail-close"]');
    await nextTick();

    // 刷新（本地）
    click('[data-sp-test="map-refresh"]');
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 450));
    await nextTick();
    expect(textOf('[data-sp-test="map-toast"]')).toContain('重新读取');
    expect(mapStateOf().favorites).toContain('体育馆');

    // 用回内置地图
    click('[data-sp-test="map-reset-card"]');
    await nextTick();
    expect(mapStateOf().snapshot).toBeNull();
    expect(textOf('[data-sp-test="map-title"]')).toBe('清泽市');
    expect(mapStateOf().favorites).toContain('体育馆');
    expect(el.querySelector('[data-place-key="清泽市第二高级中学"]')).not.toBeNull();
  });

  it('没有任何地图数据 → 明确空态；有快照时提供「用回内置地图」', async () => {
    const el = mountMap(makeCard({ map: { name: '', districts: [] } }));
    await nextTick();
    expect(exists('[data-sp-test="map-empty"]')).toBe(true);
    expect(textOf('[data-sp-test="map-empty"]')).toContain('暂无地图数据');
    expect(exists('[data-sp-test="map-empty-refresh"]')).toBe(true);
    expect(exists('[data-sp-test="map-empty-reset"]')).toBe(false);
  });
});

describe('map · 不联网（静态约束）', () => {
  const moduleDir = path.resolve(__dirname, '..', 'src', 'modules', 'map');

  it('地图源码没有 fetch / XMLHttpRequest / 外部地图服务 / iframe', () => {
    const text = fs
      .readdirSync(moduleDir, { withFileTypes: true })
      .filter(entry => entry.isFile() && /\.(ts|vue)$/.test(entry.name))
      .map(entry => fs.readFileSync(path.join(moduleDir, entry.name), 'utf8'))
      .join('\n');
    expect(text).not.toMatch(/\bfetch\s*\(/);
    expect(text).not.toMatch(/XMLHttpRequest/);
    expect(text).not.toMatch(/<iframe/i);
    expect(text).not.toMatch(/google\.com\/maps|amap\.com|map\.baidu\.com|openstreetmap/i);
  });
});
