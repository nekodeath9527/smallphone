/**
 * 直播「AI 刷新」生成测试（1.0.0 · task-8 gen-media）。
 *
 * mock 外部 AI fetch + vi.mock app/store（scheduleSave 计数），验证：
 * - 生成的新直播间真的经 ingestLive 入库（modules.live.rooms，origin ai）；
 * - 入库成功后调用 scheduleSave；
 * - 未配置外部 API 时返回固定提示，不写 state、不调 fetch；
 * - 坏 JSON / HTTP 错误 / 网络错误返回可读提示，不写 state；
 * - 提示词带联系人昵称与输出契约；重复生成幂等（同 blockHash 去重）；
 * - View 冒烟：直播广场有「AI 刷新」按钮（live-generate），未配置时点它出 notice。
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

import LiveView from '../src/modules/live/View.vue';
import { generateLiveRooms } from '../src/modules/live/generation';
import { getModuleState } from '../src/core/card-state';
import { normalizeLiveState, type LiveState } from '../src/modules/live/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const ROOMS_PAYLOAD = {
  rooms: [
    { streamer: '栀子花开了', title: '深夜电台·点歌时间', desc: '陪你聊到天亮。', category: 'music', viewers: 1200, likes: 230, followers: 8000, status: 'live' },
    { streamer: '陆行舟', title: '周末联机开黑', desc: '来当队友。', category: 'game', viewers: 3400, likes: 980, followers: 12000, status: 'live' },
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
        { id: 'c1', name: 'contact-1', nickname: '栀子花开了', avatar: '', roleCode: 1 },
        { id: 'c2', name: '陆行舟', nickname: '', avatar: '', roleCode: 2 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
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

function fetchRoomsPayload(): ExternalAiFetch {
  return fetchWithContent(JSON.stringify(ROOMS_PAYLOAD));
}

function rawLive(card: CardState): LiveState {
  return normalizeLiveState(getModuleState<unknown>(card, 'live', undefined));
}

describe('live generation · AI 刷新入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：新直播间入库（origin ai、floor null）、调用 scheduleSave、提示词带联系人昵称与契约', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(ROOMS_PAYLOAD) } }] }) };
    };

    const result = await generateLiveRooms({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.message).toContain('已生成 2 间新直播间');
    expect(storeState.saves).toBe(1);

    const state = rawLive(storeState.appState!);
    expect(state.rooms).toHaveLength(2);
    expect(state.rooms.map(item => item.streamer)).toEqual(['栀子花开了', '陆行舟']);
    expect(state.rooms.every(item => item.origin === 'ai')).toBe(true);
    expect(state.rooms[0]!.aiSource).toBeTruthy();
    expect(state.rooms[0]!.aiSource!.floor).toBeNull();
    // 请求形状：OpenAI 兼容地址 + 用户提示包含联系人昵称 / 输出契约 / 当前时间
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const body = JSON.parse(calls[0]!.body) as { messages: Array<{ role: string; content: string }> };
    const userMessage = body.messages.find((m: { role: string }) => m.role === 'user')!.content;
    expect(userMessage).toContain('栀子花开了');
    expect(userMessage).toContain('陆行舟');
    expect(userMessage).toContain('"rooms"');
    expect(userMessage).toContain('2–4');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch、不 scheduleSave', async () => {
    const fetchImpl = vi.fn(fetchRoomsPayload());
    const result = await generateLiveRooms({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.message).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'live', undefined)).toBeUndefined();
  });

  it('AI 返回坏 JSON / 无 rooms：返回解析失败提示，不写 state', async () => {
    configureApi();
    const bad = await generateLiveRooms({ fetchImpl: fetchWithContent('这不是 JSON') });
    expect(bad.ok).toBe(false);
    expect(bad.message).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    const empty = await generateLiveRooms({ fetchImpl: fetchWithContent('{"rooms":[]}') });
    expect(empty.ok).toBe(false);
    expect(empty.message).toContain('无法解析');
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'live', undefined)).toBeUndefined();
  });

  it('HTTP 错误 / 网络异常：原样展示可读错误，不写 state', async () => {
    configureApi();
    const httpImpl: ExternalAiFetch = async () => ({ ok: false, status: 500, statusText: 'boom', text: async () => 'server error' });
    const http = await generateLiveRooms({ fetchImpl: httpImpl });
    expect(http.ok).toBe(false);
    expect(http.message).toContain('外部 API 返回 500');
    const netImpl: ExternalAiFetch = async () => {
      throw new Error('ECONNRESET');
    };
    const net = await generateLiveRooms({ fetchImpl: netImpl });
    expect(net.ok).toBe(false);
    expect(net.message).toContain('ECONNRESET');
    expect(storeState.saves).toBe(0);
  });

  it('同一 payload 重复生成幂等：同 blockHash 去重，房间不翻倍', async () => {
    configureApi();
    const first = await generateLiveRooms({ fetchImpl: fetchRoomsPayload() });
    expect(first.ok).toBe(true);
    const count = rawLive(storeState.appState!).rooms.length;
    expect(count).toBe(2);
    const second = await generateLiveRooms({ fetchImpl: fetchRoomsPayload() });
    expect(second.ok).toBe(true);
    expect(rawLive(storeState.appState!).rooms).toHaveLength(count);
  });
});

describe('live generation · §5 时间上下文', () => {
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
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(ROOMS_PAYLOAD) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无已有直播间：提示词以当前剧情时间为基准', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    await generateLiveRooms({ fetchImpl, now: FIXED_NOW });
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前剧情时间：2026年12月26日 15:00');
    expect(user).toContain('直播广场当前为空，生成第一批直播间；以当前剧情时间 2026年12月26日 15:00 为基准');
  });

  it('已有直播间：提示词携带最新开播时间并要求新直播间晚于它', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    await generateLiveRooms({ fetchImpl, now: FIXED_NOW });
    await generateLiveRooms({ fetchImpl, now: new Date(2026, 11, 26, 16, 0, 0).getTime() });
    const second = userOf(bodies[1]!);
    expect(second).toContain('已有直播间的最新开播时间是 2026年12月26日 15:00');
    expect(second).toContain('新直播间的时间必须晚于它并按剧情合理顺延');
    expect(second).toContain('已有直播间（不要重复，可补充新的）');
    expect(second).toContain('2026年12月26日 15:00');
  });
});

describe('live generation · View 冒烟（AI 刷新按钮 + notice）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('直播广场渲染 data-sp-test="live-generate" 按钮；未配置时点击出现 live-generate-notice', async () => {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(LiveView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="live-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('AI 刷新');
    expect(button!.disabled).toBe(false);
    button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await new Promise(resolve => setTimeout(resolve, 10));
    await nextTick();
    const notice = host.querySelector('[data-sp-test="live-generate-notice"]');
    expect(notice?.textContent).toContain('未配置外部 API');
  });
});
