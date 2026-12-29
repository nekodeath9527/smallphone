/**
 * 动态「AI 刷新」生成测试（1.0.0 · task-7 gen-social）。
 *
 * mock 外部 AI fetch（与旧版 fetchDynamicDataFromAi 同一调用形状），验证：
 * - 生成的新动态真的经 ingestDynamic 入库（feed 顶部 + 作者主页 posts）；
 * - 入库成功后调用 scheduleSave；
 * - 未配置外部 API 时返回固定提示，不写 state；
 * - 坏 JSON / 网络 HTTP 错误时返回可读错误，不写 state；
 * - 同一 payload 重复生成幂等（同 blockHash 去重）；
 * - 提示词带上联系人网名（供 AI 选作者）；
 * - View 冒烟：首页顶部有「AI 刷新」按钮。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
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

import DynamicView from '../src/modules/dynamic/View.vue';
import { generateDynamicPosts } from '../src/modules/dynamic/generation';
import { getModuleState } from '../src/core/card-state';
import { normalizeDynamicState, type DynamicState } from '../src/modules/dynamic/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const DYNAMIC_PAYLOAD = {
  posts: [
    { name: '林小满', content: '今天的风好舒服，适合骑车回家。', likes: 12, time: '17:30', comments: [{ name: '陈默', time: '17:31', c: '带上我！' }] },
    { name: '陈默', content: '图书馆四楼靠窗的位置空着。', likes: 8, time: '19:05', comments: [] },
    { name: '匿名同学', content: '晚霞是粉色的。', likes: 3, time: '20:15', comments: [] },
  ],
};

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

function makeCard(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '林小满', avatar: '', roleCode: 0 },
        { id: 'c2', name: 'contact-2', nickname: '陈默', avatar: '', roleCode: 0 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function fetchDynamicPayload(): ExternalAiFetch {
  return fetchWithContent(JSON.stringify(DYNAMIC_PAYLOAD));
}

function rawDynamic(card: CardState): DynamicState {
  return normalizeDynamicState(getModuleState<unknown>(card, 'dynamic', undefined), { userName: '我', fallback: 'empty' });
}

function stateFeedLength(): number {
  return rawDynamic(storeState.appState!).feedOrder.length;
}

describe('dynamic generation · AI 刷新入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：新动态进 feed 顶部并建作者主页、调用 scheduleSave、提示词带联系人网名', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(DYNAMIC_PAYLOAD) } }] }) };
    };

    const result = await generateDynamicPosts({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.added).toBe(3);
    expect(storeState.saves).toBe(1);

    const state = rawDynamic(storeState.appState!);
    expect(state.feedOrder).toHaveLength(3);
    const top = state.posts[state.feedOrder[0]!]!;
    expect(top.content).toBe('今天的风好舒服，适合骑车回家。');
    expect(top.name).toBe('林小满');
    // 动态与评论来自 AI ingest（带 source，无楼层 → 不会被楼层重生成清掉）
    expect(top.source).toBeTruthy();
    expect(top.source!.floor).toBeNull();
    expect(top.comments[0]!.name).toBe('陈默');
    // 作者主页被建好并记住这篇动态
    const profile = state.profiles['林小满'];
    expect(profile).toBeTruthy();
    expect(profile!.postIds).toContain(top.id);
    // 请求形状：OpenAI 兼容地址 + 用户提示包含联系人昵称与输出契约
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const userMessage = JSON.parse(calls[0]!.body).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain('林小满');
    expect(userMessage).toContain('posts');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch', async () => {
    const fetchImpl = vi.fn(fetchDynamicPayload());
    const result = await generateDynamicPosts({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'dynamic', undefined)).toBeUndefined();
  });

  it('AI 返回坏 JSON：返回解析失败提示，不写 state', async () => {
    configureApi();
    const result = await generateDynamicPosts({ fetchImpl: fetchWithContent('还不是 JSON') });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'dynamic', undefined)).toBeUndefined();
  });

  it('HTTP 错误：原样返回可读错误，不写 state', async () => {
    configureApi();
    const fetchImpl: ExternalAiFetch = async () => ({ ok: false, status: 503, statusText: 'unavailable', text: async () => 'down' });
    const result = await generateDynamicPosts({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('外部 API 返回 503');
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'dynamic', undefined)).toBeUndefined();
  });

  it('同一 payload 重复生成幂等：同 blockHash 第二次直接去重，feed 不翻倍', async () => {
    configureApi();
    const first = await generateDynamicPosts({ fetchImpl: fetchDynamicPayload() });
    expect(first.ok).toBe(true);
    expect(stateFeedLength()).toBe(3);

    const second = await generateDynamicPosts({ fetchImpl: fetchDynamicPayload() });
    expect(second.ok).toBe(true);
    expect(stateFeedLength()).toBe(3);
  });

  it('第二次生成的提示词包含联系人网名（作者只从联系人/中性网名里选）', async () => {
    configureApi();
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(DYNAMIC_PAYLOAD) } }] }) };
    };
    await generateDynamicPosts({ fetchImpl });
    await generateDynamicPosts({ fetchImpl });
    const secondUser = JSON.parse(bodies[1]!).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(secondUser).toContain('陈默');
  });
});

describe('dynamic generation · §5 时间上下文', () => {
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
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(DYNAMIC_PAYLOAD) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无已有动态：提示词带当前时间并要求新动态晚于当前时间', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    await generateDynamicPosts({ fetchImpl, now: FIXED_NOW });
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前时间 2026-12-26 15:00');
    expect(user).toContain('动态流里目前还没有动态，新动态的 time 必须晚于 15:00');
    expect(user).toContain('评论的 time 必须晚于所属动态的 time');
  });

  it('已有动态：提示词携带最新动态时间并要求新动态晚于它', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    // ingest 落库仍取 Date.now()；把系统时钟固定到同一测试日，避免测试随真实日期漂移。
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(FIXED_NOW);
    try {
      await generateDynamicPosts({ fetchImpl, now: FIXED_NOW });
      await generateDynamicPosts({ fetchImpl, now: FIXED_NOW });
    } finally {
      nowSpy.mockRestore();
    }
    const second = userOf(bodies[1]!);
    // DYNAMIC_PAYLOAD 最新一条是 20:15，落库时 createdAt 为 2026-12-26 15:00。
    expect(second).toContain('已有最新动态时间是 2026-12-26 20:15');
    expect(second).toContain('新动态的 time 必须晚于 20:15');
    expect(second).toContain('按剧情合理顺延');
    expect(second).toContain('最近已有动态（按时间从新到旧，不要重复）');
    expect(second).toContain('晚霞是粉色的');
  });
});

describe('dynamic generation · View 冒烟（AI 刷新按钮存在）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('首页头部渲染 data-sp-test="dynamic-generate" 按钮与可访问名', async () => {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(DynamicView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="dynamic-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.getAttribute('aria-label')).toBe('AI 刷新动态');
    expect(button!.textContent).toContain('AI 刷新');
    expect(button!.disabled).toBe(false);
  });
});
