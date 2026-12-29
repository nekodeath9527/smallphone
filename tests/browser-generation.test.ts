/**
 * 浏览器「AI 搜索」生成测试（1.0.0 · task-8 gen-media）。
 *
 * mock 外部 AI fetch + vi.mock app/store（scheduleSave 计数），验证：
 * - 搜索词生成结果真的经 ingestBrowserContent 入库（results + searches 同词记录）；
 * - 入库成功后调用 scheduleSave；
 * - 未配置外部 API 时：reason='not-configured' + 本地命中列表（供 View 照旧显示）；
 * - 坏 JSON / HTTP 错误返回可读提示，不写 state；
 * - 本地命中与 AI 结果共存：AI 结果并入同词 searches.resultIds；
 * - View 冒烟：搜索后 AI 生成结果入库并展示；未配置 + 无本地命中显示未配置提示。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, reactive, type App } from 'vue';
import type { CardState } from '../src/core/card-state';

const { storeState } = vi.hoisted(() => ({
  storeState: {
    saves: 0,
    appState: null as CardState | null,
  },
}));

vi.mock('../src/app/store', () => ({
  phoneStore: {
    get state() {
      return storeState.appState;
    },
    get character() {
      return { avatar: 'fake.png', name: '角色' };
    },
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
  goHome: () => {},
  openConversation: () => {},
}));

import BrowserView from '../src/modules/browser/View.vue';
import { generateSearchResults } from '../src/modules/browser/generation';
import { getModuleState } from '../src/core/card-state';
import {
  createInitialBrowserState,
  localSearchBrowser,
  normalizeBrowserState,
  normalizeBrowserResult,
  type BrowserResultRecord,
  type BrowserState,
} from '../src/modules/browser/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const SEARCH_PAYLOAD = {
  query: '期末复习',
  results: [
    { title: '期末复习方法汇总', url: 'https://study.example.cn/final-review', source: '学习百科', preview: '三步复习法。', content: '第一步列提纲，第二步做题，第三步复盘。', author: '教研组', publishedAt: '2026-12-20' },
    { title: '高数重点公式速查', url: 'https://notes.example.org/math', source: '校园笔记', preview: '公式都在这。', content: '极限、导数、积分重点公式整理。' },
    { title: '学长学姐的备考经验', url: 'https://bbs.example.net/thread-77', source: '校园论坛', preview: '保持节奏。', content: '每天固定两小时，考前一周刷错题。' },
  ],
};

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

function makeCard(withBrowser?: BrowserState): CardState {
  const card = {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '栀子花开了', avatar: '', roleCode: 1 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
  if (withBrowser) (card.modules as Record<string, unknown>).browser = withBrowser;
  return card;
}

function seedBrowser(): BrowserState {
  const state = createInitialBrowserState(1000);
  const saved = normalizeBrowserResult({
    title: '期末复习攻略（本地已保存）',
    url: 'https://school.example.test/final-review-guide',
    source: '海临校园报',
    preview: '本校学长整理。',
    content: '期末复习攻略全文：先列提纲。',
    query: '期末复习',
  }, { origin: 'ai', query: '期末复习', savedAt: 1000, now: 1000 });
  const record: BrowserResultRecord = saved!;
  return {
    ...state,
    results: [record],
    searches: [{
      id: 'bsearch-seed',
      query: '期末复习',
      normalizedQuery: '期末复习',
      resultIds: [record.id],
      at: 1000,
      date: '2026年12月1日',
      time: '08:00',
      source: 'local',
    }],
  };
}

/** 与 callExternalAi 约定一致的假 fetch：返回 OpenAI 兼容响应体。 */
function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function fetchSearchPayload(): ExternalAiFetch {
  return fetchWithContent(JSON.stringify(SEARCH_PAYLOAD));
}

function rawBrowser(card: CardState): BrowserState {
  return normalizeBrowserState(getModuleState<unknown>(card, 'browser', undefined));
}

describe('browser generation · AI 搜索入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：results 入库 + 同词 searches 记录、调用 scheduleSave、query 以用户输入为准', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(SEARCH_PAYLOAD) } }] }) };
    };

    const result = await generateSearchResults('期末复习', { fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.message).toContain('已生成 3 条');
    expect(storeState.saves).toBe(1);

    const state = rawBrowser(storeState.appState!);
    expect(state.results).toHaveLength(3);
    expect(state.results.map(item => item.title)).toContain('期末复习方法汇总');
    expect(state.results.every(item => item.origin === 'ai')).toBe(true);
    expect(state.results[0]!.sourceMeta).toBeTruthy();
    expect(state.results[0]!.sourceMeta!.floor).toBeNull();
    const search = state.searches[0]!;
    expect(search.query).toBe('期末复习');
    expect(search.source).toBe('ai');
    expect(search.resultIds).toHaveLength(3);
    // 提示词带搜索词与输出契约
    expect(calls).toHaveLength(1);
    const body = JSON.parse(calls[0]!.body) as { messages: Array<{ role: string; content: string }> };
    const userMessage = body.messages.find((m: { role: string }) => m.role === 'user')!.content;
    expect(userMessage).toContain('期末复习');
    expect(userMessage).toContain('"results"');
    expect(userMessage).toContain('3–6');
  });

  it('AI 改写 query 也不影响：入库的 searches 用用户输入的词', async () => {
    configureApi();
    const weird = { ...SEARCH_PAYLOAD, query: 'AI 自作主张的词' };
    const result = await generateSearchResults('期末复习', { fetchImpl: fetchWithContent(JSON.stringify(weird)) });
    expect(result.ok).toBe(true);
    const state = rawBrowser(storeState.appState!);
    expect(state.searches[0]!.query).toBe('期末复习');
    expect(state.searches[0]!.resultIds).toHaveLength(3);
  });

  it('未配置外部 API：reason=not-configured + 返回本地命中（View 照旧显示）', async () => {
    storeState.appState = makeCard(seedBrowser());
    const fetchImpl = vi.fn(fetchSearchPayload());
    const result = await generateSearchResults('期末复习', { fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('not-configured');
    expect(result.message).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(result.localResults).toHaveLength(1);
    expect(result.localResults![0]!.title).toBe('期末复习攻略（本地已保存）');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
  });

  it('未配置且无本地命中：localResults 为空（View 显示未配置提示）', async () => {
    const result = await generateSearchResults('完全不存在的词', { fetchImpl: fetchSearchPayload() });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('not-configured');
    expect(result.localResults).toEqual([]);
  });

  it('本地命中与 AI 结果共存：AI 结果并入同词 searches.resultIds，本地结果保留', async () => {
    configureApi();
    storeState.appState = makeCard(seedBrowser());
    const before = localSearchBrowser(seedBrowser(), '期末复习').map(item => item.id);
    expect(before).toHaveLength(1);
    const result = await generateSearchResults('期末复习', { fetchImpl: fetchSearchPayload() });
    expect(result.ok).toBe(true);
    const state = rawBrowser(storeState.appState!);
    expect(state.results).toHaveLength(4);
    const search = state.searches[0]!;
    expect(search.query).toBe('期末复习');
    expect(search.resultIds).toHaveLength(4);
    expect(search.resultIds).toEqual(expect.arrayContaining(before));
    // 本地搜索：同词命中 4 条（1 本地 + 3 AI）
    expect(localSearchBrowser(state, '期末复习')).toHaveLength(4);
  });

  it('AI 返回坏 JSON：返回解析失败提示，不写 state', async () => {
    configureApi();
    const bad = await generateSearchResults('期末复习', { fetchImpl: fetchWithContent('这不是 JSON') });
    expect(bad.ok).toBe(false);
    expect(bad.reason).toBe('bad-json');
    expect(bad.message).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    expect(storeState.saves).toBe(0);
  });

  it('HTTP 错误 / 网络异常：原样展示可读错误，不写 state', async () => {
    configureApi();
    const httpImpl: ExternalAiFetch = async () => ({ ok: false, status: 503, statusText: 'unavailable', text: async () => '' });
    const http = await generateSearchResults('期末复习', { fetchImpl: httpImpl });
    expect(http.ok).toBe(false);
    expect(http.reason).toBe('request-failed');
    expect(http.message).toContain('503');
    const netImpl: ExternalAiFetch = async () => {
      throw new Error('EAI_AGAIN');
    };
    const net = await generateSearchResults('期末复习', { fetchImpl: netImpl });
    expect(net.ok).toBe(false);
    expect(net.message).toContain('EAI_AGAIN');
    expect(storeState.saves).toBe(0);
  });

  it('空搜索词：直接拒绝，不调 fetch', async () => {
    const result = await generateSearchResults('   ', { fetchImpl: fetchSearchPayload() });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('empty');
    expect(result.message).toContain('请输入搜索内容');
  });
});

describe('browser generation · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  function captureBodies(): { fetchImpl: ExternalAiFetch; bodies: string[] } {
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(SEARCH_PAYLOAD) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无搜索记录：提示词带当前剧情时间，并约束 publishedAt 不得晚于当前剧情日期', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    const result = await generateSearchResults('期末复习', { fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前剧情时间：2026年12月26日 15:00；此前没有搜索记录，本次搜索以当前剧情时间为基准');
    expect(user).toContain('publishedAt（可选）是发布时间：不得晚于当前剧情日期 2026年12月26日');
    expect(user).not.toContain('上次搜索时间是');
  });

  it('已有搜索记录：提示词带上上次搜索时间并要求新搜索晚于它', async () => {
    configureApi();
    storeState.appState = makeCard(seedBrowser());
    const { fetchImpl, bodies } = captureBodies();
    const result = await generateSearchResults('期末复习', { fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('上次搜索时间是 2026年12月1日 08:00');
    expect(user).toContain('新搜索的时间必须晚于它');
    expect(user).toContain('最近搜索记录（从新到旧，供参考）：[2026年12月1日 08:00] 期末复习');
    expect(user).toContain('若描述的是上次搜索之后新发布/更新的内容，publishedAt 应晚于上次搜索时间 2026年12月1日 08:00');
    expect(user).toContain('不得晚于当前剧情日期 2026年12月26日');
  });

  it('View 先写入的本次本地搜索记录不算上一版数据（排除 in-flight 当前词）', async () => {
    configureApi();
    const seeded = seedBrowser();
    const oldAt = new Date(2026, 11, 26, 14, 0, 0).getTime();
    storeState.appState = makeCard({
      ...seeded,
      searches: [
        {
          id: 'bsearch-current',
          query: '期末复习',
          normalizedQuery: '期末复习',
          resultIds: seeded.searches[0]!.resultIds,
          at: FIXED_NOW - 200,
          date: '2026年12月26日',
          time: '15:00',
          source: 'local',
        },
        {
          id: 'bsearch-old',
          query: '校园地图',
          normalizedQuery: '校园地图',
          resultIds: [],
          at: oldAt,
          date: '2026年12月26日',
          time: '14:00',
          source: 'local',
        },
      ],
    });
    const { fetchImpl, bodies } = captureBodies();
    const result = await generateSearchResults('期末复习', { fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('上次搜索时间是 2026年12月26日 14:00');
    expect(user).not.toContain('上次搜索时间是 2026年12月26日 15:00');
    expect(user).toContain('最近搜索记录（从新到旧，供参考）：[2026年12月26日 14:00] 校园地图');
  });
});

describe('browser generation · View 冒烟（搜索 → AI 结果展示 / 未配置提示）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  function setValue(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  /** 非 null 断言的查询助手（mount 之后 host 一定存在）。 */
  function q<T extends Element = HTMLElement>(selector: string): T {
    if (!host) throw new Error('尚未挂载');
    const el = host.querySelector<T>(selector);
    expect(el, `missing ${selector}`).toBeTruthy();
    return el!;
  }

  function qAll(selector: string): NodeListOf<Element> {
    if (!host) throw new Error('尚未挂载');
    return host.querySelectorAll(selector);
  }

  function mount(): void {
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(BrowserView);
    app.mount(host);
  }

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('配置 API：首页搜索 → AI 结果入库并出现在结果页', async () => {
    configureApi();
    vi.stubGlobal('fetch', async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(SEARCH_PAYLOAD) } }] }),
    }));
    // mock 的 phoneStore 没有 Vue 响应性：用 reactive 包装，模块引用替换才能触发 computed 重算。
    storeState.appState = reactive(makeCard());
    mount();
    await nextTick();
    await nextTick();

    const input = q<HTMLInputElement>('[data-sp-test="browser-home-input"]');
    setValue(input, '期末复习');
    q('[data-sp-test="browser-search-submit"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    // 生成中：结果页显示 loading 提示（生成中也写了一次本地搜索记录）
    expect(q('[data-sp-test="browser-generate-loading"]').textContent).toContain('生成中…');
    expect(q('[data-sp-test="browser-page-results"]')).toBeTruthy();

    await new Promise(resolve => setTimeout(resolve, 10));
    await nextTick();
    await nextTick();
    expect(qAll('[data-sp-test^="browser-result-"]').length).toBe(3);
    expect(q('[data-sp-test="browser-generate-notice"]').textContent).toContain('已生成 3 条');
    expect(q('[data-sp-test="browser-address"]').textContent).toContain('期末复习');
    const state = rawBrowser(storeState.appState!);
    expect(state.searches[0]!.source).toBe('ai');
    expect(state.results).toHaveLength(3);
  });

  it('未配置 API：本地有命中照旧显示（无 notice）；无命中显示未配置提示', async () => {
    storeState.appState = makeCard(seedBrowser());
    mount();
    await nextTick();
    await nextTick();

    // 本地命中：照旧显示，不出未配置提示
    const input = q<HTMLInputElement>('[data-sp-test="browser-home-input"]');
    setValue(input, '期末复习');
    q('[data-sp-test="browser-search-submit"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 10));
    await nextTick();
    expect(qAll('[data-sp-test^="browser-result-"]').length).toBe(1);
    expect(host?.querySelector('[data-sp-test="browser-generate-notice"]')).toBeNull();

    // 回首页搜一个没有命中的词 → 未配置提示
    q('[data-sp-test="browser-tab-home"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    const input2 = q<HTMLInputElement>('[data-sp-test="browser-home-input"]');
    setValue(input2, '量子物理');
    q('[data-sp-test="browser-search-submit"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 10));
    await nextTick();
    expect(q('[data-sp-test="browser-generate-notice"]').textContent).toContain('未配置外部 API');
  });
});
