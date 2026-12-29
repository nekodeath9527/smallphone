/**
 * 用户数据页「AI 生成数据」（1.1.0 · task-15 / plan task-15）：
 * - data-generation.ts：mergeGeneratedData 合并语义（同名保留本地已有值只补空 / 新名追加
 *   roleCode 顺序 / 素材去重 / map 保留本地 / 绝不删除本地条目 / user 只补空）；
 * - generatePhoneData：未配置固定提示、坏 JSON / HTTP 错误可读、成功返回预览（不改 state）；
 * - UserPage.vue：AI 折叠区两步确认流（生成 → 预览 → 第一次变「确认合并」→ 合并 + scheduleSave）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const { storeState } = vi.hoisted(() => ({
  storeState: {
    saves: 0,
    appState: null as any,
  },
}));

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  return {
    ...actual,
    phoneStore: {
      get state() {
        return storeState.appState;
      },
      activeModule: null,
      visible: true,
      ready: true,
      error: null,
      saveError: null,
    },
    scheduleSave: () => {
      storeState.saves += 1;
    },
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

vi.mock('../src/app/beautify', () => ({
  applyLegacyBeautify: vi.fn(),
}));

import UserPage from '../src/modules/settings/ui/UserPage.vue';
import { applyLegacyBeautify } from '../src/app/beautify';
import {
  DATA_GENERATION_NOT_CONFIGURED_NOTICE,
  DATA_GENERATION_PARSE_FAILED_NOTICE,
  generatePhoneData,
  mergeGeneratedData,
  normalizeGeneratedData,
  type GeneratedPhoneData,
} from '../src/modules/settings/data-generation';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

/** OpenAI 兼容假 fetch：返回指定 content。 */
function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function makeState(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'user',
        name: '{{user}}',
        nickname: '机主',
        avatar: 'https://example.test/me.png',
        email: 'me@example.test',
        bio: '',
        state: '在线',
        phoneBg: '',
        chatListBg: '',
        font: '字体甲',
        roleCode: 0,
      },
      contacts: [
        {
          id: 'c1',
          name: '陆行舟',
          nickname: '舟舟',
          avatar: 'https://example.test/lu.png',
          email: '',
          chatBg: '',
          dynamicBg: '',
          onlineStyle: '',
          roleCode: 1,
        },
        {
          id: 'c2',
          name: '汐绵奈',
          nickname: '绵绵',
          avatar: '',
          email: 'nai@example.test',
          chatBg: '',
          dynamicBg: '',
          onlineStyle: '温柔学长',
          roleCode: 2,
        },
      ],
      groups: [
        {
          id: 'g1',
          name: '高二(3)班',
          avatar: '',
          mainMembers: ['{{user}}', '陆行舟'],
          otherMembers: '3班的同学',
          description: '',
          chatBg: '',
        },
      ],
    },
    assets: {
      backgrounds: ['https://example.test/bg-a.png'],
      randomAvatars: ['https://example.test/av-a.png'],
      music: [{ url: 'https://example.test/song1.mp3', title: '晴天', artist: '周同学' }],
      fonts: [{ name: '字体甲', url: 'https://example.test/font-a.css' }],
      stickers: [],
      map: {
        name: '海临市',
        districts: [{ name: '海临二中', icon: 'school', subLocations: [] }],
      },
    },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

/** 本次生成测试用的 AI 数据（覆盖各合并分支）。 */
const GENERATED: GeneratedPhoneData = {
  user: {
    name: '林知夏', // 本地已有 name（{{user}}）→ 保留本地，不写入
    id: 'ai-id', // 本地已有 id → 保留
    nickname: '', // AI 空 → 无操作
    email: '', // 本地已有 → 保留
    bio: 'AI 补的个人简介', // 本地为空 → 补上
    state: '', // 本地已有 → 保留
    phoneBg: 'https://example.test/ai-phone.png', // 本地为空 → 补上
    chatListBg: 'https://example.test/ai-list.png', // 本地为空 → 补上
    font: '', // 本地已有 → 保留
    avatar: '', // 本地已有 → 保留
  },
  characters: [
    {
      // 同名（按姓名）：头像 / roleCode / id 保留本地，只补空缺 email / onlineStyle
      name: '陆行舟',
      nickname: 'AI 网名',
      avatar: 'https://example.test/ai-avatar.png',
      email: 'zhou@example.test',
      chatBg: 'https://example.test/ai-chatbg.png',
      dynamicBg: 'https://example.test/ai-dynbg.png',
      onlineStyle: 'AI 风格',
    },
    {
      // 按网名匹配：AI 的 name 与本地某联系人的 nickname 相同 → 视为同一联系人，只补空字段
      name: '绵绵',
      nickname: 'AI 补的网名',
      avatar: 'https://example.test/ai-nai.png',
      email: '',
      chatBg: '',
      dynamicBg: '',
      onlineStyle: '',
    },
    {
      // 全新联系人：追加，roleCode 取下一个最小未用码，id 生成 contact-…
      name: '新同学',
      nickname: '小新',
      avatar: 'https://example.test/ai-new.png',
      email: '',
      chatBg: '',
      dynamicBg: '',
      onlineStyle: '活泼',
    },
  ],
  groups: [
    {
      // 同名群：mainMembers 合并（保留原顺序 + 追加），只补空 description / chatBg
      name: '高二(3)班',
      avatar: 'https://example.test/ai-group.png',
      mainMembers: ['新同学', '汐绵奈'],
      otherMembers: '',
      description: 'AI 补的群简介',
      chatBg: 'https://example.test/ai-groupbg.png',
    },
    {
      // 全新群：追加（用户固定第一位），id 生成 group-…
      name: '周末桌游群',
      avatar: '',
      mainMembers: ['新同学'],
      otherMembers: '',
      description: '',
      chatBg: '',
    },
  ],
  randomAvatars: ['https://example.test/av-a.png', 'https://example.test/av-new1.png'], // 第一张重复 → 去重
  backgrounds: ['https://example.test/bg-new1.png'],
  music: [
    { url: 'https://example.test/song1.mp3', title: '重复不加入', artist: '' }, // 重复 URL → 去重
    { url: 'https://example.test/song2.mp3', title: '夜曲', artist: 'AI 歌手' },
  ],
  fonts: [{ name: '字体甲', url: 'https://example.test/font-x.css' }, { name: '字体乙', url: 'https://example.test/font-b.css' }], // 甲重名 → 去重
  map: { name: 'AI 城市', districts: [{ name: 'AI 广场', subLocations: [] }] }, // 本地 districts 非空 → 保留本地
};

/** GENERATED 里的第二条联系人按本地「汐绵奈」的网名（绵绵）命中同名，无需运行时改写。 */
function generatedFor(state: CardState): GeneratedPhoneData {
  void state;
  return JSON.parse(JSON.stringify(GENERATED)) as GeneratedPhoneData;
}

const cleanups: Array<() => void> = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  document.body.innerHTML = '';
});

async function flush(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function mountPage() {
  const host = document.createElement('div');
  document.body.append(host);
  const app: App = createApp(UserPage);
  app.mount(host);
  await flush();
  let disposed = false;
  const unmount = (): void => {
    if (disposed) return;
    disposed = true;
    app.unmount();
    host.remove();
  };
  cleanups.push(unmount);
  return { host, app, unmount };
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

async function setInput(el: Element | null, value: string): Promise<void> {
  const control = el as HTMLInputElement | HTMLTextAreaElement;
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
}

async function click(el: Element | null): Promise<void> {
  (el as HTMLElement).click();
  await flush();
}

describe('mergeGeneratedData · 按姓名安全合并', () => {
  beforeEach(() => {
    storeState.saves = 0;
    storeState.appState = makeState();
  });

  it('同名联系人：保留本地头像 / roleCode / id / 已有值，只补空字段；AI 名字命中本地网名也算同名', () => {
    const state = makeState();
    const preview = mergeGeneratedData(state, generatedFor(state), { now: 1_700_000_000_000 });

    const lu = state.profile.contacts.find(contact => contact.name === '陆行舟')!;
    expect(lu.avatar).toBe('https://example.test/lu.png'); // 保留本地头像
    expect(lu.roleCode).toBe(1); // 保留本地角色码
    expect(lu.id).toBe('c1'); // 保留本地 id
    expect(lu.nickname).toBe('舟舟'); // 本地已有 → 不被 AI 网名覆盖
    expect(lu.email).toBe('zhou@example.test'); // 本地为空 → 补上
    expect(lu.onlineStyle).toBe('AI 风格'); // 本地为空 → 补上
    expect(lu.chatBg).toBe('https://example.test/ai-chatbg.png');
    expect(lu.dynamicBg).toBe('https://example.test/ai-dynbg.png');

    const nai = state.profile.contacts.find(contact => contact.name === '汐绵奈')!;
    expect(nai.avatar).toBe('https://example.test/ai-nai.png'); // AI 名字=本地网名「绵绵」→ 同一人，补空头像
    expect(nai.nickname).toBe('绵绵'); // 本地网名保留
    expect(nai.roleCode).toBe(2); // 保留
    expect(nai.email).toBe('nai@example.test'); // 保留本地已有
    expect(nai.onlineStyle).toBe('温柔学长'); // 保留本地已有
    expect(state.profile.contacts.some(contact => contact.name === '绵绵')).toBe(false); // 没有追加新条目

    const updated = preview.changedContacts.find(item => item.name === '陆行舟');
    expect(updated?.action).toBe('update');
  });

  it('新联系人追加：roleCode 用最小未用码顺序分配，id 生成 contact-…；群聊新名追加且用户第一位', () => {
    const state = makeState();
    const preview = mergeGeneratedData(state, generatedFor(state), { now: 1_700_000_000_000 });

    expect(state.profile.contacts).toHaveLength(3);
    const added = state.profile.contacts.find(contact => contact.name === '新同学')!;
    expect(added.roleCode).toBe(3); // 本地已有 1、2 → 新增取 3
    expect(added.id).toBe('contact-1700000000000');
    expect(added.nickname).toBe('小新');
    expect(preview.changedContacts.filter(item => item.action === 'add').map(item => item.name)).toEqual(['新同学']);

    expect(state.profile.groups).toHaveLength(2);
    const addedGroup = state.profile.groups.find(group => group.name === '周末桌游群')!;
    expect(addedGroup.id).toBe('group-1700000000000');
    expect(addedGroup.mainMembers[0]).toBe('{{user}}'); // 用户固定第一位
    expect(addedGroup.mainMembers).toContain('新同学');
    expect(preview.changedGroups.filter(item => item.action === 'add').map(item => item.name)).toEqual(['周末桌游群']);
  });

  it('同名群 mainMembers 合并保留原顺序 + 追加新名；头像 / 简介只补空；素材按 URL / 名称去重追加', () => {
    const state = makeState();
    mergeGeneratedData(state, generatedFor(state), { now: 1 });

    const group = state.profile.groups.find(item => item.name === '高二(3)班')!;
    expect(group.mainMembers).toEqual(['{{user}}', '陆行舟', '新同学', '汐绵奈']); // 原顺序 + 追加
    expect(group.id).toBe('g1'); // 保留本地 id
    expect(group.description).toBe('AI 补的群简介'); // 本地为空 → 补上
    expect(group.avatar).toBe('https://example.test/ai-group.png'); // 本地为空 → 补上

    expect(state.assets.randomAvatars).toEqual(['https://example.test/av-a.png', 'https://example.test/av-new1.png']);
    expect(state.assets.backgrounds).toEqual(['https://example.test/bg-a.png', 'https://example.test/bg-new1.png']);
    expect(state.assets.music).toHaveLength(2); // 重复 URL 去重
    expect(state.assets.music.find(track => track.url === 'https://example.test/song2.mp3')).toEqual({
      url: 'https://example.test/song2.mp3',
      title: '夜曲',
      artist: 'AI 歌手',
    });
    expect(state.assets.fonts.map(font => font.name)).toEqual(['字体甲', '字体乙']); // 同名字体去重
    expect(state.assets.fonts[0]!.url).toBe('https://example.test/font-a.css'); // 本地字体链接不被覆盖
  });

  it('map 本地已有（districts 非空）保留本地；本地为空时采用 AI 地图；user 只补空字段；绝不删除本地条目', () => {
    const state = makeState();
    const beforeContacts = state.profile.contacts.map(contact => contact.name);
    const preview = mergeGeneratedData(state, generatedFor(state), { now: 1 });

    expect(preview.mapUpdated).toBe(false); // 本地 districts 非空 → 保留本地
    expect(state.assets.map).toEqual({
      name: '海临市',
      districts: [{ name: '海临二中', icon: 'school', subLocations: [] }],
    });

    // user：name/id/email/state/font/avatar 本地已有 → 保留；bio/phoneBg/chatListBg 空 → 补上
    expect(state.profile.user.name).toBe('{{user}}');
    expect(state.profile.user.id).toBe('user');
    expect(state.profile.user.email).toBe('me@example.test');
    expect(state.profile.user.state).toBe('在线');
    expect(state.profile.user.font).toBe('字体甲');
    expect(state.profile.user.avatar).toBe('https://example.test/me.png');
    expect(state.profile.user.bio).toBe('AI 补的个人简介');
    expect(state.profile.user.phoneBg).toBe('https://example.test/ai-phone.png');
    expect(state.profile.user.chatListBg).toBe('https://example.test/ai-list.png');
    expect(preview.changedUserFields).toEqual(['bio', 'phoneBg', 'chatListBg']);

    // 绝不删除本地条目：原联系人 / 群 / 素材都在
    for (const name of beforeContacts) {
      expect(state.profile.contacts.some(contact => contact.name === name)).toBe(true);
    }
    expect(state.profile.groups.some(group => group.name === '高二(3)班')).toBe(true);
    expect(state.assets.music.some(track => track.title === '晴天')).toBe(true);

    // 本地地图为空 → AI 地图作 fallback
    const emptyMapState = makeState();
    (emptyMapState.assets.map as { districts?: unknown[] }).districts = [];
    const preview2 = mergeGeneratedData(emptyMapState, generatedFor(emptyMapState), { now: 1 });
    expect(preview2.mapUpdated).toBe(true);
    expect((emptyMapState.assets.map as { name?: string }).name).toBe('AI 城市');
  });

  it('state 不可用 / 空 AI 数据：返回空预览且不抛错、不改 state', () => {
    const state = makeState();
    const snapshot = JSON.stringify(state);
    expect(mergeGeneratedData(null, GENERATED)).toEqual({
      changedContacts: [], changedGroups: [], addedAvatars: [], addedBackgrounds: [],
      addedMusic: [], addedFonts: [], changedUserFields: [], mapUpdated: false,
    });
    const empty: GeneratedPhoneData = {
      user: { name: '', id: '', nickname: '', email: '', bio: '', state: '', phoneBg: '', chatListBg: '', font: '', avatar: '' },
      characters: [], groups: [], randomAvatars: [], backgrounds: [], music: [], fonts: [], map: null,
    };
    expect(mergeGeneratedData(state, empty).changedContacts).toEqual([]);
    expect(JSON.stringify(state)).toBe(snapshot);
  });

  it('normalizeGeneratedData：丢弃无名联系人 / 非法链接，展开 phone_data 包装；roleCode 用尽时停止新增', () => {
    const normalized = normalizeGeneratedData({
      phone_data: {
        characters: [
          { name: '有名人', avatar: 'https://example.test/ok.png' },
          { nickname: '没名字' },
          { name: '坏链接', avatar: 'javascript:alert(1)' },
          { name: '有名人' }, // 重名去重
        ],
        groups: [{ name: '群A', mainMembers: '老师、同学' }],
        randomAvatars: ['https://example.test/1.png', 'not a url'],
        music: [{ url: 'https://example.test/m.mp3', title: '曲' }],
        fonts: [{ name: '字体', url: 'https://example.test/f.css' }],
        map: { name: '地图' },
      },
    });
    expect(normalized.characters.map(item => item.name)).toEqual(['有名人', '坏链接']);
    expect(normalized.characters[0]!.avatar).toBe('https://example.test/ok.png');
    expect(normalized.characters.find(item => item.name === '坏链接')!.avatar).toBe(''); // 非法图链清空（条目保留）
    expect(normalized.groups[0]!.mainMembers).toEqual(['老师', '同学']); // 字符串成员列表被规范化
    expect(normalized.randomAvatars).toEqual(['https://example.test/1.png']);
    expect(normalized.music[0]!.url).toBe('https://example.test/m.mp3');
    expect(normalized.map).toEqual({ name: '地图' });

    // roleCode 用尽（01–FF 全占）：停止新增，不覆盖不删除
    const state = makeState();
    for (let code = 3; code <= 0xff; code += 1) {
      state.profile.contacts.push({ id: `c-${code}`, name: `占位${code}`, nickname: '', avatar: '', roleCode: code } as any);
    }
    const preview = mergeGeneratedData(state, generatedFor(state), { now: 1 });
    expect(state.profile.contacts).toHaveLength(0xff); // 255 个联系人不再增长
    expect(preview.changedContacts.filter(item => item.action === 'add')).toEqual([]);
    expect(state.profile.contacts.some(contact => contact.name === '新同学')).toBe(false);
  });
});

describe('generatePhoneData · 生成与解析', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeState();
  });

  it('未配置外部 API：固定提示，不发请求、不改 state', async () => {
    const state = makeState();
    const snapshot = JSON.stringify(state);
    const fetchSpy = vi.fn();
    const result = await generatePhoneData('生成同学', { fetchImpl: fetchSpy as unknown as ExternalAiFetch });
    expect(result.ok).toBe(false);
    expect(result.error).toBe(DATA_GENERATION_NOT_CONFIGURED_NOTICE);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(JSON.stringify(state)).toBe(snapshot);
  });

  it('成功：view data、提示带用户要求与输出契约；返回预览且不改真实 state', async () => {
    configureApi();
    const fetchSpy = vi.fn(async (_url: string, init?: { body?: string }) => {
      const body = JSON.parse(init!.body ?? '{}') as { messages?: Array<{ role: string; content: string }> };
      const payload = {
        characters: [{ name: '新同学', nickname: '小新', avatar: 'https://example.test/new.png' }],
        randomAvatars: ['https://example.test/av-new.png'],
      };
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(payload) } }] }),
      };
    });
    const result = await generatePhoneData('补一个同桌', { fetchImpl: fetchSpy as unknown as ExternalAiFetch });
    expect(result.ok).toBe(true);
    expect(result.data!.characters[0]!.name).toBe('新同学');

    const call = fetchSpy.mock.calls[0]!;
    const body = JSON.parse(call[1]!.body ?? '{}') as { messages: Array<{ role: string; content: string }> };
    expect(call[0]).toContain('/v1/chat/completions');
    expect(body.messages.at(-1)!.content).toContain('用户要求：补一个同桌');
    expect(body.messages.at(-1)!.content).toContain('只输出一个 JSON 对象');
    expect(body.messages.at(-1)!.content).toContain('禁止编造真实人名');
    expect(body.messages.at(-1)!.content).toContain('现有联系人');
    const system = body.messages.find(message => message.role === 'system')!.content;
    expect(system).toContain('中性虚拟网名');

    // 预览基于克隆 state：真实 state 未被修改
    const state = storeState.appState as CardState;
    expect(state.profile.contacts).toHaveLength(2);
    expect(result.preview!.changedContacts).toEqual([{ name: '新同学', action: 'add' }]);
    expect(storeState.saves).toBe(0);
  });

  it('Markdown 围栏 JSON 可解析；空数据（无任何有效内容）报错', async () => {
    configureApi();
    const fenced = fetchWithContent('这是结果：\n```json\n{"randomAvatars":["https://example.test/x.png"]}\n```');
    const okResult = await generatePhoneData('', { fetchImpl: fenced });
    expect(okResult.ok).toBe(true);
    expect(okResult.data!.randomAvatars).toEqual(['https://example.test/x.png']);

    const empty = fetchWithContent('{"characters":[],"randomAvatars":[]}');
    const emptyResult = await generatePhoneData('', { fetchImpl: empty });
    expect(emptyResult.ok).toBe(false);
    expect(emptyResult.error).toContain('为空或结构不合法');
  });

  it('坏 JSON / HTTP 错误 / 网络异常：可读 error，不改 state、不保存', async () => {
    configureApi();
    const state = storeState.appState as CardState;
    const snapshot = JSON.stringify(state);

    const bad = await generatePhoneData('', { fetchImpl: fetchWithContent('抱歉，我无法输出 JSON。') });
    expect(bad.ok).toBe(false);
    expect(bad.error).toBe(DATA_GENERATION_PARSE_FAILED_NOTICE);

    const http = await generatePhoneData('', {
      fetchImpl: (async () => ({ ok: false, status: 401, statusText: 'Unauthorized', text: async () => 'bad key' })) as unknown as ExternalAiFetch,
    });
    expect(http.ok).toBe(false);
    expect(http.error).toContain('401');
    expect(http.error).toContain('bad key');

    const network = await generatePhoneData('', {
      fetchImpl: (async () => { throw new Error('network down'); }) as unknown as ExternalAiFetch,
    });
    expect(network.ok).toBe(false);
    expect(network.error).toContain('network down');

    expect(JSON.stringify(state)).toBe(snapshot);
    expect(storeState.saves).toBe(0);
  });
});

describe('UserPage · AI 生成数据两步确认', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeState();
    vi.mocked(applyLegacyBeautify).mockClear();
  });

  it('两步确认流：生成 → 预览列出新联系人/群 → 第一次点确认变「确认合并」→ 第二次合并写 state 并 scheduleSave', async () => {
    configureApi();
    const payload = {
      characters: [{ name: '新同学', nickname: '小新', avatar: 'https://example.test/new.png' }],
      groups: [{ name: '桌游群', mainMembers: ['新同学'] }],
      randomAvatars: ['https://example.test/av-new.png'],
      music: [{ url: 'https://example.test/song9.mp3', title: '新歌', artist: '' }],
    };
    localStorage.setItem(
      'phone_api_config',
      JSON.stringify(API_CONFIG),
    );
    const fetchSpy = fetchWithContent(JSON.stringify(payload));
    vi.spyOn(await import('../src/modules/settings/data-generation'), 'generatePhoneData')
      .mockResolvedValue({
        ok: true,
        data: normalizeGeneratedData(payload),
        preview: mergeGeneratedData(JSON.parse(JSON.stringify(makeState())) as CardState, normalizeGeneratedData(payload)),
      });

    const { host, unmount } = await mountPage();
    // 折叠区默认收起
    expect(q(host, 'user-ai-preview')).toBeNull();
    await click(q(host, 'user-ai-toggle'));
    expect(q(host, 'user-ai-requirements')).not.toBeNull();

    await setInput(q(host, 'user-ai-requirements'), '补一个同桌和桌游群');
    await click(q(host, 'user-ai-generate'));
    expect(q(host, 'user-ai-preview')).not.toBeNull();
    expect(q(host, 'user-ai-preview-contact')?.getAttribute('data-contact-name')).toBe('新同学');
    expect(q(host, 'user-ai-preview-group')?.getAttribute('data-group-name')).toBe('桌游群');
    expect(q(host, 'user-ai-preview')!.textContent).toContain('头像 +1');
    expect(q(host, 'user-ai-preview')!.textContent).toContain('音乐 +1');

    // 第一次点击：变为「确认合并」，不写 state
    await click(q(host, 'user-ai-confirm'));
    expect((q(host, 'user-ai-confirm') as HTMLButtonElement).textContent).toContain('确认合并');
    expect((storeState.appState as CardState).profile.contacts).toHaveLength(2);
    expect(storeState.saves).toBe(0);

    // 第二次点击：合并 + 保存，预览收起
    await click(q(host, 'user-ai-confirm'));
    const state = storeState.appState as CardState;
    expect(state.profile.contacts.map(contact => contact.name)).toContain('新同学');
    expect(state.profile.groups.map(group => group.name)).toContain('桌游群');
    expect(state.assets.randomAvatars).toContain('https://example.test/av-new.png');
    expect(state.assets.music.some(track => track.url === 'https://example.test/song9.mp3')).toBe(true);
    expect(state.profile.contacts.find(contact => contact.name === '新同学')!.roleCode).toBe(3);
    expect(state.profile.contacts.find(contact => contact.name === '陆行舟')!.avatar).toBe('https://example.test/lu.png');
    expect(storeState.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已合并 AI 数据');
    expect(q(host, 'user-ai-preview')).toBeNull();

    unmount();
    vi.restoreAllMocks();
  });

  it('坏 JSON：notice 红色错误；生成途中卸载组件（alive 保护）异步返回后不更新 UI / 不抛错', async () => {
    configureApi();
    const { host, unmount } = await mountPage();
    await click(q(host, 'user-ai-toggle'));

    // 坏 JSON（真实 generatePhoneData 路径，mock fetch 返回非 JSON）
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: '我不会输出 JSON' } }] }),
    }));
    await click(q(host, 'user-ai-generate'));
    await flush();
    const notice = q(host, 'settings-notice');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('settings-notice--error');
    expect(notice!.textContent).toContain('无法解析');
    expect(q(host, 'user-ai-preview')).toBeNull();
    vi.unstubAllGlobals();

    // 生成途中卸载：fetch 挂起时卸载组件，异步返回后不更新 UI / state（不抛未捕获异常）
    let resolvePending: ((value: { ok: boolean; status: number; text: () => Promise<string> }) => void) | null = null;
    vi.stubGlobal('fetch', () => new Promise<{ ok: boolean; status: number; text: () => Promise<string> }>(resolve => {
      resolvePending = resolve;
    }));
    await click(q(host, 'user-ai-generate'));
    unmount();
    expect(document.body.querySelector('[data-sp-test="settings-subpage"]')).toBeNull();
    resolvePending!({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"characters":[{"name":"迟到者"}]}' } }] }),
    });
    await flush();
    // 组件已卸载：DOM 里没有任何 UI，状态也不应被写入
    expect((storeState.appState as CardState).profile.contacts.some(contact => contact.name === '迟到者')).toBe(false);
    expect(storeState.saves).toBe(0);
    vi.unstubAllGlobals();
  });
});
