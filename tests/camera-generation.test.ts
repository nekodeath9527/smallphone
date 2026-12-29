/**
 * 相机「AI 生成画面」测试（1.0.0 task-9 gen-life）。
 *
 * mock 外部 AI fetch 与 phoneStore，验证：
 * - 草稿描述扩写成功 → 返回画面文本（本地写回由 View 完成，generation 本身不写 state）；
 * - 提示词 view=camera 且包含草稿描述 / 今天日期 / 选中人物 / 输出契约；
 * - 无草稿描述：返回可读提示「先填写描述」，不调 fetch；
 * - 未配置外部 API / 坏 JSON / 空画面文本 / HTTP 错误：可读错误；
 * - View 冒烟：拍摄描述面板里有 data-sp-test="camera-generate-scene" 按钮，
 *   点按钮把 AI 画面写回 draft.description（本地，不 ingest 相册）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';
import type { ExternalAiFetch } from '../src/platform/external-ai';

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
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
  goHome: () => {},
}));

import { generateCameraScene } from '../src/modules/camera/generation';
import CameraView from '../src/modules/camera/View.vue';
import { getModuleState, setModuleState } from '../src/core/card-state';
import { createInitialCameraState, normalizeCameraState, type CameraState } from '../src/modules/camera/view-model';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const AI_IMAGE = '2026年12月25日 20:15，晚自习后的天台，风把云吹开一道缝，林小满靠在栏杆上低头笑，路灯把她的影子拉得很长。';

function scenePayload(): string {
  const now = new Date();
  const dateText = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return JSON.stringify({ date: dateText, time: `${hh}:${mm}`, image: AI_IMAGE });
}

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

function makeCard(withCamera: CameraState = createInitialCameraState()): CardState {
  const card = {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '林小满', avatar: '', roleCode: 0 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
  setModuleState(card, 'camera', withCamera);
  return card;
}

function cameraOf(card: CardState): CameraState {
  return normalizeCameraState(getModuleState<unknown>(card, 'camera', undefined));
}

function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

describe('camera generation · AI 生成画面（纯生成，不 ingest）', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    const state = createInitialCameraState();
    state.draft.description = '天台上林小满看晚霞';
    state.draft.characters = ['林小满'];
    storeState.appState = makeCard(state);
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：返回画面文本；generation 不直接改 state、不调 scheduleSave', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: scenePayload() } }] }) };
    };

    const result = await generateCameraScene({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.description).toBe(AI_IMAGE);
    // 纯生成：不写 state（写回由 View 的 setCameraDraftDescription 完成）。
    expect(cameraOf(storeState.appState!).draft.description).toBe('天台上林小满看晚霞');
    expect(storeState.saves).toBe(0);
    // 提示词：view=camera 的主 API + 草稿描述 + 选中人物 + 今天日期 + 契约。
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const userMessage = JSON.parse(calls[0]!.body).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain('天台上林小满看晚霞');
    expect(userMessage).toContain('林小满');
    expect(userMessage).toContain('年');
    expect(userMessage).toContain('"image"');
  });

  it('无草稿描述：返回「先填写拍摄描述」提示，不调 fetch', async () => {
    configureApi();
    const state = createInitialCameraState();
    storeState.appState = makeCard(state);
    const fetchImpl = vi.fn(fetchWithContent(scenePayload()));
    const result = await generateCameraScene({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('请先填写拍摄描述');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('未配置外部 API：返回固定提示，不写 state', async () => {
    const fetchImpl = vi.fn(fetchWithContent(scenePayload()));
    const result = await generateCameraScene({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('AI 返回坏 JSON / 空画面文本 / HTTP 错误：可读错误，不写 state', async () => {
    configureApi();
    const badJson = await generateCameraScene({ fetchImpl: fetchWithContent('还是不是 JSON') });
    expect(badJson.ok).toBe(false);
    expect(badJson.error).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');

    const emptyImage = await generateCameraScene({ fetchImpl: fetchWithContent(JSON.stringify({ date: 'x', time: 'y', image: '  ' })) });
    expect(emptyImage.ok).toBe(false);
    expect(emptyImage.error).toContain('画面文本为空');

    const httpFail = await generateCameraScene({
      fetchImpl: (async () => ({ ok: false, status: 500, statusText: 'boom', text: async () => 'err' })) as ExternalAiFetch,
    });
    expect(httpFail.ok).toBe(false);
    expect(httpFail.error).toContain('外部 API 返回 500');
    expect(cameraOf(storeState.appState!).draft.description).toBe('天台上林小满看晚霞');
  });
});

describe('camera generation · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    const state = createInitialCameraState();
    state.draft.description = '天台上林小满看晚霞';
    state.draft.characters = ['林小满'];
    storeState.appState = makeCard(state);
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  function captureBodies(): { fetchImpl: ExternalAiFetch; bodies: string[] } {
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: scenePayload() } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无相册内容：以当前时间为新照片日期与时间基准', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    const result = await generateCameraScene({ fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('相册里还没有照片或视频；新照片的日期与时间以当前时间（2026年12月26日 15:00）为准');
    expect(user).toContain('"date":"2026年12月26日","time":"15:00"');
  });

  it('已有照片：提示词携带最新照片时间，新照片日期时间必须晚于它', async () => {
    configureApi();
    const state = createInitialCameraState();
    state.draft.description = '天台上林小满看晚霞';
    state.draft.characters = ['林小满'];
    state.photos = [{
      id: 'old-photo',
      kind: 'photo',
      caption: '旧照片',
      createdAt: new Date(2026, 11, 26, 14, 0, 0).getTime(),
    } as never];
    storeState.appState = makeCard(state);
    const { fetchImpl, bodies } = captureBodies();
    const result = await generateCameraScene({ fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('已有最新照片/视频的时间是 2026年12月26日 14:00');
    expect(user).toContain('新照片的日期与时间（2026年12月26日 15:00）必须晚于它');
    expect(user).toContain('按时间合理顺延');
    expect(user).toContain('"date":"2026年12月26日","time":"15:00"');
  });

  it('已有照片与当前时间同一分钟：新照片时间顺延到下一分钟', async () => {
    configureApi();
    const state = createInitialCameraState();
    state.draft.description = '天台上林小满看晚霞';
    state.draft.characters = ['林小满'];
    state.photos = [{
      id: 'old-photo',
      kind: 'photo',
      caption: '刚拍的旧照片',
      createdAt: new Date(2026, 11, 26, 15, 0, 20).getTime(),
    } as never];
    storeState.appState = makeCard(state);
    const { fetchImpl, bodies } = captureBodies();
    const now = new Date(2026, 11, 26, 15, 0, 40).getTime();
    const result = await generateCameraScene({ fetchImpl, now });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('已有最新照片/视频的时间是 2026年12月26日 15:00');
    expect(user).toContain('新照片的日期与时间（2026年12月26日 15:01）必须晚于它');
  });
});

describe('camera generation · View 冒烟（拍摄描述面板的 AI 生成按钮）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    storeState.appState = null;
  });

  async function openDraftPanel(): Promise<void> {
    const state = createInitialCameraState();
    state.draft.description = '天台上林小满看晚霞';
    storeState.appState = makeCard(state);
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(CameraView);
    app.mount(host);
    await nextTick();
    await nextTick();
    const open = host.querySelector('[data-sp-test="camera-draft-open"]') as HTMLButtonElement | null;
    expect(open).toBeTruthy();
    open!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
    await nextTick();
  }

  /** 让 async 生成链路（fetch stub → AI 解析 → apply）完整落定。 */
  async function flushAsync(rounds = 6): Promise<void> {
    for (let index = 0; index < rounds; index += 1) {
      await nextTick();
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    await nextTick();
  }

  it('面板里渲染 data-sp-test="camera-generate-scene" 按钮与 "-generate-notice" 容器', async () => {
    await openDraftPanel();
    const button = host!.querySelector('[data-sp-test="camera-generate-scene"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('AI 生成画面');
    expect(button!.disabled).toBe(false);
    expect(host!.querySelector('[data-sp-test="camera-generate-notice"]')).toBeNull();
  });

  it('点按钮：AI 画面写回 draft.description（本地）+ scheduleSave；相册不被写入', async () => {
    configureApi();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: scenePayload() } }] }),
    })) as unknown as typeof fetch;
    try {
      await openDraftPanel();
      const button = host!.querySelector('[data-sp-test="camera-generate-scene"]') as HTMLButtonElement | null;
      expect(button).toBeTruthy();
      button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }

    const camera = cameraOf(storeState.appState!);
    expect(camera.draft.description).toBe(AI_IMAGE);
    // 点击时保存草稿 1 次 + AI 成功写回 1 次（挂载时状态一致，不触发保存）。
    expect(storeState.saves).toBe(2);
    // 不 ingest：相册没有任何照片/视频。
    expect(camera.photos).toHaveLength(0);
    expect(camera.videos).toHaveLength(0);
    const notice = host!.querySelector('[data-sp-test="camera-generate-notice"]');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('ok');
  });

  it('AI 失败：notice 显示错误，draft.description 保持原样', async () => {
    configureApi();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({ ok: false, status: 504, statusText: 'timeout', text: async () => 'gateway timeout' })) as unknown as typeof fetch;
    try {
      await openDraftPanel();
      const button = host!.querySelector('[data-sp-test="camera-generate-scene"]') as HTMLButtonElement | null;
      button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }

    // AI 失败：仍会先保存点击时的草稿描述（内容不变）。
    expect(cameraOf(storeState.appState!).draft.description).toBe('天台上林小满看晚霞');
    const notice = host!.querySelector('[data-sp-test="camera-generate-notice"]');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('error');
    expect(notice!.textContent).toContain('外部 API 返回 504');
  });
});
