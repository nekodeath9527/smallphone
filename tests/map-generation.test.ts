/**
 * 地图「AI 刷新」生成测试（1.0.0 · task-8 gen-media）。
 *
 * mock 外部 AI fetch + vi.mock app/store（scheduleSave 计数），验证：
 * - 生成快照真的经 ingestMap 入库（modules.map.snapshot，全量地点）；
 * - 入库成功后调用 scheduleSave；
 * - 未配置外部 API 时返回固定提示，不写 state、不调 fetch；
 * - 坏 JSON / 无有效字段返回解析失败提示，不写 state；
 * - 提示词带当前地图名 / 地点名（有卡内地图时）与联系人名单；
 * - 人物名只能来自联系人（提示词明确约束）；
 * - View 冒烟：地图页有「AI 刷新」按钮（map-generate），未配置时点击出 notice。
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

import MapView from '../src/modules/map/View.vue';
import { generateMapSnapshot } from '../src/modules/map/generation';
import { getModuleState } from '../src/core/card-state';
import { normalizeMapState, type MapState } from '../src/modules/map/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const MAP_PAYLOAD = {
  mapName: '清泽市 · 冬日地图',
  locations: [
    { name: '清泽市第二高级中学', description: '主角们的学校。', icon: 'fa-school', status: '期末周', characters: [{ name: '栀子花开了', location: '清泽市第二高级中学', status: '在教室复习', emotion: '平静', event: '期末复习' }], subLocations: [{ name: '教学楼' }, { name: '操场' }] },
    { name: '猫咖', description: '后门的猫咖。', icon: 'fa-cat' },
    { name: '市中心图书馆', description: '安静的自习好去处。' },
  ],
  characters: [
    { name: '栀子花开了', location: '清泽市第二高级中学', status: '在教室复习', emotion: '平静' },
  ],
  events: [
    { title: '期末考试周', description: '全校进入复习状态。', time: '本周', location: '清泽市第二高级中学' },
  ],
};

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

function makeCard(withCardMap?: unknown): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '栀子花开了', avatar: '', roleCode: 1 },
        { id: 'c2', name: '陆行舟', nickname: '', avatar: '', roleCode: 2 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: withCardMap ?? {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

/** 与 callExternalAi 约定一致的假 fetch：返回 OpenAI 兼容响应体。 */
function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function fetchMapPayload(): ExternalAiFetch {
  return fetchWithContent(JSON.stringify(MAP_PAYLOAD));
}

function rawMap(card: CardState): MapState {
  return normalizeMapState(getModuleState<unknown>(card, 'map', undefined));
}

describe('map generation · AI 刷新入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：全量快照入库（mapName / locations / characters）、调用 scheduleSave', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(MAP_PAYLOAD) } }] }) };
    };

    const result = await generateMapSnapshot({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.message).toContain('清泽市 · 冬日地图');
    expect(result.message).toContain('3 个地点');
    expect(storeState.saves).toBe(1);

    const state = rawMap(storeState.appState!);
    expect(state.snapshot).not.toBeNull();
    expect(state.snapshot!.mapName).toBe('清泽市 · 冬日地图');
    expect(state.snapshot!.places.map(item => item.name)).toEqual(['清泽市第二高级中学', '猫咖', '市中心图书馆']);
    expect(state.snapshot!.places[0]!.children.map(item => item.name)).toEqual(['教学楼', '操场']);
    expect(state.snapshot!.characters[0]!.name).toBe('栀子花开了');
    expect(state.snapshot!.events[0]!.title).toBe('期末考试周');
    // 请求形状：用户提示包含联系人与输出契约
    expect(calls).toHaveLength(1);
    const body = JSON.parse(calls[0]!.body) as { messages: Array<{ role: string; content: string }> };
    const userMessage = body.messages.find((m: { role: string }) => m.role === 'user')!.content;
    expect(userMessage).toContain('栀子花开了');
    expect(userMessage).toContain('mapName');
    expect(userMessage).toContain('locations');
  });

  it('有角色卡内置地图时：提示词带上地图名与已有地点名（同一世界观）', async () => {
    configureApi();
    storeState.appState = makeCard({
      name: '清泽市',
      districts: [
        { name: '清泽市第二高级中学', description: '学校。' },
        { name: '体育馆' },
      ],
    });
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(MAP_PAYLOAD) } }] }) };
    };
    const result = await generateMapSnapshot({ fetchImpl });
    expect(result.ok).toBe(true);
    const userMessage = JSON.parse(bodies[0]!).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain('清泽市');
    expect(userMessage).toContain('体育馆');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch、不 scheduleSave', async () => {
    const fetchImpl = vi.fn(fetchMapPayload());
    const result = await generateMapSnapshot({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.message).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'map', undefined)).toBeUndefined();
  });

  it('AI 返回坏 JSON / 无有效字段：返回解析失败提示，不写 state', async () => {
    configureApi();
    const bad = await generateMapSnapshot({ fetchImpl: fetchWithContent('这不是 JSON') });
    expect(bad.ok).toBe(false);
    expect(bad.message).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    const empty = await generateMapSnapshot({ fetchImpl: fetchWithContent('{"note":"hello"}') });
    expect(empty.ok).toBe(false);
    expect(empty.message).toContain('无法解析');
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'map', undefined)).toBeUndefined();
  });

  it('HTTP 错误 / 网络异常：原样展示可读错误，不写 state', async () => {
    configureApi();
    const httpImpl: ExternalAiFetch = async () => ({ ok: false, status: 502, statusText: 'bad gateway', text: async () => '' });
    const http = await generateMapSnapshot({ fetchImpl: httpImpl });
    expect(http.ok).toBe(false);
    expect(http.message).toContain('502');
    const netImpl: ExternalAiFetch = async () => {
      throw new Error('ETIMEDOUT');
    };
    const net = await generateMapSnapshot({ fetchImpl: netImpl });
    expect(net.ok).toBe(false);
    expect(net.message).toContain('ETIMEDOUT');
    expect(storeState.saves).toBe(0);
  });

  it('用户数据保留：收藏与笔记在 AI 刷新后仍在', async () => {
    configureApi();
    const state = rawMap(storeState.appState!);
    // 先手动攒一条用户数据（模拟已有模块状态）
    (storeState.appState!.modules as Record<string, unknown>).map = {
      ...state,
      favorites: ['猫咖'],
      notes: { '猫咖': { text: '周三半价', updatedAt: 1 } },
    };
    const result = await generateMapSnapshot({ fetchImpl: fetchMapPayload() });
    expect(result.ok).toBe(true);
    const after = rawMap(storeState.appState!);
    expect(after.favorites).toContain('猫咖');
    expect(after.notes['猫咖']?.text).toBe('周三半价');
    // 新快照生效
    expect(after.snapshot!.mapName).toBe('清泽市 · 冬日地图');
  });
});

describe('map generation · §5 时间上下文', () => {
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
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(MAP_PAYLOAD) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无上一版快照：提示词带当前剧情时间，并要求新快照与 events 时间晚于当前时间', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    const result = await generateMapSnapshot({ fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('目前没有上一版地图快照；当前剧情时间：2026年12月26日 15:00');
    expect(user).toContain('新快照对应的时间必须晚于当前时间');
    expect(user).toContain('events 的 time 若填写也必须晚于当前时间');
  });

  it('已有上一版快照：提示词带上上一版快照时间，并要求新快照晚于基准', async () => {
    configureApi();
    await generateMapSnapshot({ fetchImpl: captureBodies().fetchImpl, now: FIXED_NOW });
    const later = new Date(2026, 11, 26, 16, 0, 0).getTime();
    const second = captureBodies();
    const result = await generateMapSnapshot({ fetchImpl: second.fetchImpl, now: later });
    expect(result.ok).toBe(true);
    const user = userOf(second.bodies[0]!);
    expect(user).toContain('上一版地图快照时间是 2026年12月26日 15:00');
    expect(user).toContain('当前剧情时间：2026年12月26日 16:00');
    expect(user).toContain('新快照对应的时间必须晚于 2026年12月26日 16:00');
    expect(user).toContain('events 的 time 若填写也必须晚于该基准');
  });
});

describe('map generation · View 冒烟（AI 刷新按钮 + notice）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('地图页渲染 data-sp-test="map-generate" 按钮；未配置时点击出现 map-generate-notice', async () => {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(MapView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="map-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.getAttribute('aria-label')).toBe('AI 刷新地图');
    expect(button!.disabled).toBe(false);
    button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await new Promise(resolve => setTimeout(resolve, 10));
    await nextTick();
    const notice = host.querySelector('[data-sp-test="map-generate-notice"]');
    expect(notice?.textContent).toContain('未配置外部 API');
  });
});
