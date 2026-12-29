import { describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { ingestMap } from '../src/modules/map/ingest';
import {
  ancestorsOfPlace,
  buildMapGrid,
  buildMapViewModel,
  charactersAtPlace,
  checkInMapPlace,
  clearMapSnapshot,
  createInitialMapState,
  eventsAtPlace,
  findMapPlace,
  glyphForMapNode,
  normalizeMapState,
  searchMapPlaces,
  setMapNote,
  toggleMapExplored,
  toggleMapFavorite,
  type MapState,
  type MapViewModel,
} from '../src/modules/map/view-model';
import type { PhoneAppIngestContext } from '../src/modules/types';

const CARD_MAP = {
  name: '清泽市',
  districts: [
    { position: 1, name: '清泽市第二高级中学', icon: 'fa-map-marker-alt', subLocations: [] },
    { position: 5, name: '桂花巷', icon: 'fa-tree', subLocations: [] },
  ],
};

const AI_MAP = {
  mapName: '海临二中地图',
  date: '2026年12月24日',
  time: '08:30',
  locations: {
    海临二中: {
      position: 1,
      icon: 'fa-school',
      description: '海临市重点中学，校园不大但很温暖。',
      status: '早读时间，教学楼里书声琅琅',
      events: '月考临近',
      otherCharacters: '门卫大叔',
      characters: [{ name: '沐遇露', status: '在图书馆复习', emotion: '专注' }],
      subLocations: {
        图书馆: {
          position: 1,
          icon: 'fa-book',
          description: '靠窗的位置能看到操场。',
          status: '开放至 21:30',
          events: '新书角刚上架',
          characters: [{ name: '沐遇露', status: '靠窗看书', emotion: '安静' }],
        },
        '高二(3)班': {
          position: 2,
          description: '熟悉的教室。',
          status: '早读中',
          events: [{ title: '班会', description: '下午第三节', time: '15:00' }],
        },
      },
    },
    桂花巷: {
      position: 5,
      icon: 'fa-tree',
      description: '校门外的小吃街，桂花开了。',
      status: '热闹',
      events: '平安夜集市',
    },
    体育馆: {
      position: 9,
      icon: 'fa-basketball-ball',
      description: '室内球场。',
      status: '空场',
    },
  },
  characters: {
    沐遇露: { location: '海临二中/图书馆', status: '正在准备月考', emotion: '专注' },
    胡月月: { location: '桂花巷', status: '买奶茶', emotion: '开心', event: '平安夜集市' },
  },
  events: [{ title: '平安夜校园音乐会', description: '礼堂演出', time: '18:30', location: '海临二中' }],
};

function makeCard(map: unknown = CARD_MAP, moduleState?: unknown): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'user', name: '我', nickname: '', avatar: '' }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: map as never },
    modules: moduleState === undefined ? {} : { map: moduleState },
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

function aiModel(extra?: Partial<MapState>): MapViewModel {
  const card = makeCard();
  ingestMap(card, AI_MAP, ctx());
  if (extra) {
    card.modules.map = { ...(card.modules.map as MapState), ...extra };
  }
  return buildMapViewModel(card);
}

describe('map view model · 初始与兼容读取', () => {
  it('empty / null data falls back to 地图 title and empty state', () => {
    const model = buildMapViewModel(null);
    expect(model.mapName).toBe('地图');
    expect(model.title).toBe('地图');
    expect(model.places).toEqual([]);
    expect(model.isEmpty).toBe(true);
    expect(model.source).toBe('empty');
    expect(model.sourceLabel).toBe('暂无地图');
    expect(model.exploredCount).toBe(0);

    const initial = createInitialMapState(123);
    expect(initial.schemaVersion).toBe(1);
    expect(initial.snapshot).toBeNull();
    expect(initial.favorites).toEqual([]);
    expect(initial.notes).toEqual({});
    expect(initial.createdAt).toBe(123);
    const normalized = normalizeMapState(initial);
    expect(normalized.snapshot).toBeNull();
    expect(normalized.favorites).toEqual([]);
  });

  it('reads legacy card districts, preserves positions, icon and fallback name', () => {
    const card = makeCard();
    const model = buildMapViewModel(card);
    expect(model.mapName).toBe('清泽市');
    expect(model.source).toBe('card');
    expect(model.sourceLabel).toBe('角色卡地图');
    expect(model.places.map(place => place.name)).toEqual(['清泽市第二高级中学', '桂花巷']);
    expect(model.places[0]!.position).toBe(1);
    expect(model.places[0]!.path).toBe('清泽市第二高级中学');
    expect(model.totalPlaces).toBe(2);

    const grid = buildMapGrid(model.places);
    expect(grid).toHaveLength(9);
    expect(grid[0]!.name).toBe('清泽市第二高级中学');
    expect(grid[4]!.name).toBe('桂花巷');
    expect(grid.filter(cell => cell === null)).toHaveLength(7);
  });

  it('survives bad data (corrupt module state, non-array districts, junk entries)', () => {
    const broken = {
      schemaVersion: 'oops',
      snapshot: { mapName: 42, places: 'not-an-array', characters: [null, 7], events: [{}] },
      favorites: [1, 'a', 'a', null],
      explored: 'nope',
      notes: { bad: { text: 123 }, good: 'hello', empty: '', nullish: null },
      appliedHashes: 'x',
      myLocation: { x: 1 },
      updatedAt: 'yesterday',
    };
    const state = normalizeMapState(broken, 99);
    expect(state.favorites).toEqual(['a']);
    expect(state.explored).toEqual([]);
    expect(state.notes.good).toEqual({ text: 'hello', updatedAt: 0 });
    // 数字文本被宽容地转成字符串保存，非法对象/空串被忽略。
    expect(state.notes.bad).toEqual({ text: '123', updatedAt: 0 });
    expect(state.notes.empty).toBeUndefined();
    expect(state.notes.nullish).toBeUndefined();
    expect(state.appliedHashes).toEqual([]);

    const model = buildMapViewModel(makeCard({ name: '残缺地图', districts: [null, '真实地点', 4, { description: '无名字' }] }), broken);
    expect(model.places.map(place => place.name)).toEqual(['真实地点']);
    expect(typeof model.mapName).toBe('string');
    expect(model.mapName.length).toBeGreaterThan(0);
  });
});

describe('map view model · 标题与 F8', () => {
  it('prefers latest AI mapName over card name and default title (F8)', () => {
    const card = makeCard();
    ingestMap(card, AI_MAP, ctx());
    const model = buildMapViewModel(card);
    expect(model.mapName).toBe('海临二中地图');
    expect(model.title).toBe('海临二中地图');
    expect(model.snapshotMapName).toBe('海临二中地图');
    expect(model.cardMapName).toBe('清泽市');
    expect(model.source).toBe('ai');
    expect(model.sourceLabel).toBe('AI 地图');
    expect(model.hasSnapshot).toBe(true);
  });

  it('AI snapshot without mapName falls back to card map.name, then 地图', () => {
    const card = makeCard();
    ingestMap(card, { characters: { 沐遇露: { location: '桂花巷', status: '路过' } } }, ctx());
    let model = buildMapViewModel(card);
    expect(model.mapName).toBe('清泽市');
    // AI 地点为空时沿用角色卡地点
    expect(model.places.map(place => place.name)).toEqual(['清泽市第二高级中学', '桂花巷']);

    const emptyCard = makeCard({ name: '', districts: [] });
    ingestMap(emptyCard, { characters: { 沐遇露: { status: '发呆' } } }, ctx());
    model = buildMapViewModel(emptyCard);
    expect(model.mapName).toBe('地图');
    expect(model.isEmpty).toBe(true);
  });

  it('AI title / 标题 alias is accepted when mapName is missing', () => {
    const card = makeCard();
    ingestMap(card, { title: '海临二中地图', locations: { 图书馆: { description: '安静' } } }, ctx());
    expect(buildMapViewModel(card).mapName).toBe('海临二中地图');
  });

  it('clearMapSnapshot restores card title while keeping favorites/notes/explored', () => {
    const card = makeCard();
    ingestMap(card, AI_MAP, ctx());
    const current = normalizeMapState((card.modules.map as MapState));
    card.modules.map = checkInMapPlace(
      setMapNote(toggleMapFavorite(current, '图书馆'), '图书馆', '记得借《小王子》'),
      '图书馆',
    );
    expect(buildMapViewModel(card).mapName).toBe('海临二中地图');
    card.modules.map = clearMapSnapshot(card.modules.map as MapState);
    const model = buildMapViewModel(card);
    expect(model.mapName).toBe('清泽市');
    expect(model.hasSnapshot).toBe(false);
    expect(model.favorites).toContain('图书馆');
    expect(model.notes['图书馆']!.text).toBe('记得借《小王子》');
    expect(model.explored).toContain('图书馆');
    expect(model.notes['图书馆']!.text).toBe('记得借《小王子》');
  });
});

describe('map view model · 子地点 / 人物 / 事件', () => {
  it('parses subLocations recursively and keeps nested children', () => {
    const model = aiModel();
    const school = findMapPlace(model, '海临二中');
    expect(school).not.toBeNull();
    expect(school!.children.map(child => child.name)).toEqual(['图书馆', '高二(3)班']);
    expect(school!.path).toBe('海临二中');
    expect(school!.description).toContain('重点中学');
    const library = findMapPlace(model, '海临二中/图书馆');
    expect(library).not.toBeNull();
    expect(library!.path).toBe('海临二中/图书馆');
    expect(library!.children).toEqual([]);
    expect(library!.events.map(event => event.title)).toEqual(['新书角刚上架']);
    expect(library!.events[0]!.description).toBe('');
    expect(ancestorsOfPlace(model, '海临二中/图书馆')).toEqual(['海临二中']);
    expect(model.totalPlaces).toBe(5);
  });

  it('links characters by 主地点/子地点 path, merges emotion/status, and resolves embedded characters', () => {
    const model = aiModel();
    const school = findMapPlace(model, '海临二中')!;
    const library = findMapPlace(model, '海临二中/图书馆')!;
    const guihua = findMapPlace(model, '桂花巷')!;

    const libraryChars = charactersAtPlace(model, library);
    expect(libraryChars.map(char => char.name)).toContain('沐遇露');
    const muyulu = libraryChars.find(char => char.name === '沐遇露')!;
    expect(muyulu.status).toBe('正在准备月考');
    expect(muyulu.emotion).toBe('专注');
    expect(muyulu.location).toBe('海临二中/图书馆');

    // 父地点包含子地点的人物；也包含“其他人物: 门卫大叔”。
    const schoolNames = charactersAtPlace(model, school).map(char => char.name);
    expect(schoolNames).toEqual(expect.arrayContaining(['沐遇露', '门卫大叔']));
    expect(charactersAtPlace(model, school).find(char => char.name === '门卫大叔')!.role).toBe('other');

    const guihuaChars = charactersAtPlace(model, guihua);
    expect(guihuaChars.find(char => char.name === '胡月月')!.emotion).toBe('开心');

    // 人物列表（人物位置面板）汇总全局 + 内嵌 + 其他人物。
    expect(model.characters.map(char => char.name)).toEqual(expect.arrayContaining(['沐遇露', '胡月月', '门卫大叔']));
    expect(model.characters).toHaveLength(3);
  });

  it('merges place events and root events whose location matches, and renders event objects', () => {
    const model = aiModel();
    const classNode = findMapPlace(model, '海临二中/高二(3)班')!;
    const classEvents = eventsAtPlace(model, classNode);
    // 子地点详情只展示自己的事件 + 匹配到该地点的全局事件（不自动继承父地点事件）。
    expect(classEvents.map(event => event.title)).toEqual(['班会']);
    expect(classEvents[0]!.description).toBe('下午第三节');
    expect(classEvents[0]!.time).toBe('15:00');

    const school = findMapPlace(model, '海临二中')!;
    const schoolEvents = eventsAtPlace(model, school).map(event => event.title);
    expect(schoolEvents).toEqual(expect.arrayContaining(['平安夜校园音乐会', '月考临近']));
    // 父地点不应把子地点自己的事件算进来。
    expect(schoolEvents).not.toContain('班会');

    // 子地点不应拿到父地点的全局事件。
    const library = findMapPlace(model, '海临二中/图书馆')!;
    expect(eventsAtPlace(model, library).map(event => event.title)).toEqual(['新书角刚上架']);
  });

  it('buildMapGrid respects position 1-9 and tolerates duplicates / >9 places', () => {
    const places = ['a', 'b', 'c'].map((name, index) => ({
      key: name, name, path: name, description: '', status: '', events: [], otherCharacters: '', characters: [],
      position: [9, 5, 5][index]!, icon: '', children: [],
    }));
    const grid = buildMapGrid(places);
    expect(grid).toHaveLength(9);
    expect(grid[8]!.name).toBe('a');
    expect(grid[4]!.name).toBe('b');
    expect(grid[0]!.name).toBe('c');

    const many = Array.from({ length: 12 }, (_, index) => ({
      key: `p${index}`, name: `地点${index}`, path: `地点${index}`, description: '', status: '', events: [], otherCharacters: '',
      characters: [], position: null, icon: '', children: [],
    }));
    const bigGrid = buildMapGrid(many);
    expect(bigGrid).toHaveLength(12);
    expect(bigGrid.every(cell => cell !== null)).toBe(true);
  });

  it('glyphForMapNode maps fa icons and common place names', () => {
    expect(glyphForMapNode({ name: '图书馆', icon: '' })).toBe('📚');
    expect(glyphForMapNode({ name: '某处', icon: 'fa-school' })).toBe('🏫');
    expect(glyphForMapNode({ name: '后门猫咖', icon: '' })).toBe('🐱');
    expect(glyphForMapNode({ name: '神秘地点', icon: '' })).toBe('📍');
    expect(glyphForMapNode({ name: '未知', icon: 'fa-map-marker-alt' })).toBe('📍');
  });
});

describe('map view model · 搜索与本地动作', () => {
  it('searches name / description / status / events / characters and returns ancestors', () => {
    const model = aiModel();
    expect(searchMapPlaces(model, '')).toEqual([]);
    expect(searchMapPlaces(model, '   ')).toEqual([]);
    expect(searchMapPlaces(model, '不存在的地方')).toEqual([]);

    const byName = searchMapPlaces(model, '图书');
    // 子地点“图书馆”和包含它的父地点“海临二中”都可以命中（父地点会展开子地点信息）。
    expect(byName.map(result => result.name)).toEqual(expect.arrayContaining(['图书馆', '海临二中']));
    const libraryResult = byName.find(result => result.name === '图书馆')!;
    expect(libraryResult).toMatchObject({ name: '图书馆', path: '海临二中/图书馆', kind: 'subPlace', hasChildren: false });
    expect(libraryResult.ancestors).toEqual(['海临二中']);
    expect(byName[0]!.name).toBe('图书馆');

    const byChar = searchMapPlaces(model, '沐遇露');
    expect(byChar.map(result => result.name)).toEqual(expect.arrayContaining(['图书馆', '海临二中']));

    const byEvent = searchMapPlaces(model, '平安夜');
    expect(byEvent.map(result => result.name)).toEqual(expect.arrayContaining(['海临二中', '桂花巷']));

    const byStatus = searchMapPlaces(model, '早读');
    expect(byStatus.map(result => result.name)).toEqual(expect.arrayContaining(['海临二中', '高二(3)班']));

    const deep = searchMapPlaces(model, '新书角');
    expect(deep[0]!.ancestors).toEqual(['海临二中']);
  });

  it('toggles favorites and explored marks, check-in sets myLocation; notes can add/edit/clear', () => {
    const initial = createInitialMapState(10);
    const faved = toggleMapFavorite(initial, '图书馆', 100);
    expect(faved.favorites).toEqual(['图书馆']);
    expect(faved.updatedAt).toBe(100);
    expect(toggleMapFavorite(faved, '图书馆', 110).favorites).toEqual([]);
    expect(toggleMapFavorite(faved, '', 110).favorites).toEqual(['图书馆']);

    const explored = toggleMapExplored(faved, '图书馆', 120);
    expect(explored.explored).toEqual(['图书馆']);
    expect(toggleMapExplored(explored, '图书馆', 130).explored).toEqual([]);

    const checked = checkInMapPlace(explored, '图书馆', 140);
    expect(checked.explored).toEqual(['图书馆']);
    expect(checked.myLocation).toBe('图书馆');
    // 重复签到幂等
    expect(checkInMapPlace(checked, '图书馆', 150).explored).toEqual(['图书馆']);

    const noted = setMapNote(checked, '图书馆', '  靠窗第三排有阳光  ', 160);
    expect(noted.notes['图书馆']).toEqual({ text: '靠窗第三排有阳光', updatedAt: 160 });
    const edited = setMapNote(noted, '图书馆', '新笔记', 170);
    expect(edited.notes['图书馆']!.text).toBe('新笔记');
    expect(edited.notes['图书馆']!.updatedAt).toBe(170);
    const cleared = setMapNote(edited, '图书馆', '   ', 180);
    expect(cleared.notes['图书馆']).toBeUndefined();
    expect(setMapNote(noted, '图书馆', 'x'.repeat(600), 190).notes['图书馆']!.text).toHaveLength(500);
  });
});

describe('map ingest · AI 快照 / 幂等 / 用户数据保留', () => {
  it('ingests locations, characters, events, mapName with timestamp and keeps favorites/notes', () => {
    const card = makeCard();
    // 预先收藏/笔记（旧 key）
    card.modules.map = {
      ...createInitialMapState(100),
      favorites: ['清泽市第二高级中学'],
      explored: ['桂花巷'],
      notes: { 桂花巷: { text: '奶茶店排队', updatedAt: 100 } },
      myLocation: '桂花巷',
    };
    const accepted = ingestMap(card, AI_MAP, ctx({ timestamp: 9000, blockHash: 'h-ai-1' }));
    expect(accepted).toBe(true);
    const state = card.modules.map as MapState;
    expect(state.snapshot).not.toBeNull();
    expect(state.snapshot!.mapName).toBe('海临二中地图');
    expect(state.snapshot!.source).toBe('ai');
    expect(state.appliedHashes).toEqual(['h-ai-1']);
    expect(state.updatedAt).toBe(9000);
    // 新地点同名（桂花巷）的收藏/探索/笔记仍然有效；用户数据原样保留。
    expect(state.favorites).toContain('清泽市第二高级中学');
    expect(state.explored).toEqual(['桂花巷']);
    expect(state.notes['桂花巷']!.text).toBe('奶茶店排队');
    expect(state.myLocation).toBe('桂花巷');

    // 新快照为全量：旧地点（清泽市第二高级中学）被替换，不追加重复。
    const model = buildMapViewModel(card);
    expect(model.places.map(place => place.name)).toEqual(['海临二中', '桂花巷', '体育馆']);
    expect(model.characters).toHaveLength(3);
    expect(model.favoriteCount).toBe(0); // 旧 key 已不存在，但数据保留在状态里
    expect(state.favorites).toContain('清泽市第二高级中学');
  });

  it('new snapshot from a regenerated block replaces dynamic places instead of appending', () => {
    const card = makeCard();
    ingestMap(card, AI_MAP, ctx({ blockHash: 'h1' }));
    ingestMap(
      card,
      {
        mapName: '新的地图',
        locations: { 新图书馆: { position: 2, description: '刚建成', status: '试营业' } },
        characters: { 新人物: { location: '新图书馆', status: '参观' } },
      },
      ctx({ blockHash: 'h2', floor: 2 }),
    );
    const model = buildMapViewModel(card);
    expect(model.mapName).toBe('新的地图');
    expect(model.places.map(place => place.name)).toEqual(['新图书馆']);
    expect(model.places).toHaveLength(1);
    expect(model.characters.map(char => char.name)).toEqual(['新人物']);
    expect((card.modules.map as MapState).appliedHashes).toEqual(['h1', 'h2']);
  });

  it('partial snapshot (title only / characters only) keeps existing places', () => {
    const card = makeCard();
    ingestMap(card, AI_MAP, ctx({ blockHash: 'h1' }));
    ingestMap(card, { mapName: '海临二中（夜）' }, ctx({ blockHash: 'h2' }));
    let model = buildMapViewModel(card);
    expect(model.mapName).toBe('海临二中（夜）');
    expect(model.places.map(place => place.name)).toEqual(['海临二中', '桂花巷', '体育馆']);

    ingestMap(card, { characters: { 橘泡泡: { location: '桂花巷', status: '也在买奶茶', emotion: '满足' } } }, ctx({ blockHash: 'h3' }));
    model = buildMapViewModel(card);
    expect(model.characters.map(char => char.name)).toEqual(expect.arrayContaining(['沐遇露', '胡月月', '橘泡泡']));
    expect(findMapPlace(model, '桂花巷')).not.toBeNull();
  });

  it('is idempotent for the same blockHash (no duplicate snapshot / hash)', () => {
    const card = makeCard();
    expect(ingestMap(card, AI_MAP, ctx({ blockHash: 'same' }))).toBe(true);
    const first = JSON.stringify(card.modules.map);
    expect(ingestMap(card, AI_MAP, ctx({ blockHash: 'same' }))).toBe(true);
    expect(JSON.stringify(card.modules.map)).toBe(first);
    const state = card.modules.map as MapState;
    expect(state.appliedHashes).toEqual(['same']);
    expect(state.snapshot!.places).toHaveLength(3);
  });

  it('accepts nested tools-generated payloads (map / data / JSON string) and title alias', () => {
    const card = makeCard();
    ingestMap(card, { map: { mapName: '嵌套地图', locations: { 旧教学楼: { description: '有年代感' } } } }, ctx({ blockHash: 'n1' }));
    expect(buildMapViewModel(card).mapName).toBe('嵌套地图');
    expect(buildMapViewModel(card).places[0]!.name).toBe('旧教学楼');

    ingestMap(card, { data: { title: 'JSON 地图', locations: [{ name: '天台', description: '风景很好', status: '风大' }] } }, ctx({ blockHash: 'n2' }));
    const model = buildMapViewModel(card);
    expect(model.mapName).toBe('JSON 地图');
    expect(model.places.map(place => place.name)).toEqual(['天台']);
    expect(model.places[0]!.status).toBe('风大');

    const card2 = makeCard();
    ingestMap(card2, { result: JSON.stringify({ mapName: '字符串地图', locations: { 小卖部: { description: '辣条' } } }) }, ctx({ blockHash: 'n3' }));
    expect(buildMapViewModel(card2).mapName).toBe('字符串地图');
    expect(buildMapViewModel(card2).places[0]!.name).toBe('小卖部');
  });

  it('handles old-style keyed locations with subLocations keyed map', () => {
    const card = makeCard();
    ingestMap(
      card,
      {
        mapName: '海临二中地图',
        locations: {
          海临二中: {
            position: '2',
            subLocations: {
              图书馆: { position: '1', status: '开放至21:30', events: '新书角刚上架' },
              体育馆: { position: '9', status: '维修中' },
            },
          },
        },
        characters: { 沐遇露: { location: '图书馆', status: '在看书', emotion: '安静' } },
      },
      ctx({ blockHash: 'legacy-shape' }),
    );
    const model = buildMapViewModel(card);
    const school = findMapPlace(model, '海临二中')!;
    expect(school.position).toBe(2);
    expect(school.children.map(child => child.name)).toEqual(['图书馆', '体育馆']);
    // 简化 location（只写子地点名）也能匹配。
    const library = findMapPlace(model, '海临二中/图书馆')!;
    expect(charactersAtPlace(model, library).map(char => char.name)).toEqual(['沐遇露']);
    expect(library.status).toBe('开放至21:30');
  });

  it('ignores other block types and malformed payloads without throwing', () => {
    const card = makeCard();
    expect(ingestMap(card, AI_MAP, ctx({ type: 'forum', blockHash: 'x' }))).toBe(false);
    expect(card.modules.map).toBeUndefined();

    expect(ingestMap(card, { nonsense: true }, ctx({ blockHash: 'bad-1' }))).toBe(true);
    let model = buildMapViewModel(card);
    expect(model.mapName).toBe('清泽市');
    expect(model.places).toHaveLength(2);
    expect(model.hasSnapshot).toBe(false);

    // 空 locations 不会覆盖已有 AI 快照；坏 characters 不崩溃。
    ingestMap(card, AI_MAP, ctx({ blockHash: 'good' }));
    ingestMap(card, { mapName: '空地点地图', locations: [], characters: 'garbage', events: {} }, ctx({ blockHash: 'empty-loc' }));
    model = buildMapViewModel(card);
    expect(model.places.map(place => place.name)).toEqual(['海临二中', '桂花巷', '体育馆']);
    expect(model.mapName).toBe('空地点地图');
    expect((card.modules.map as MapState).appliedHashes).toEqual(['bad-1', 'good', 'empty-loc']);
  });

  it('appliedHashes is capped at 200 while keeping the latest hash', () => {
    const card = makeCard();
    for (let index = 0; index < 205; index += 1) {
      ingestMap(card, { mapName: `地图${index}` }, ctx({ blockHash: `h-${index}`, floor: index }));
    }
    const state = card.modules.map as MapState;
    expect(state.appliedHashes).toHaveLength(200);
    expect(state.appliedHashes[0]).toBe('h-5');
    expect(state.appliedHashes.at(-1)).toBe('h-204');
    expect(buildMapViewModel(card).mapName).toBe('地图204');
  });
});
