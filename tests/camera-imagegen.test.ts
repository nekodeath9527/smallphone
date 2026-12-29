/**
 * 相机「AI 生图」测试（1.1.0 task-12 cam-img）。
 *
 * mock 绘图 fetch（openai b64_json 最简）与 phoneStore，验证：
 * - 生图成功 → 相册 photos +1，照片带真实 dataUrl（imageDataUrl）、source='ai'、
 *   sourceMeta.floor=null、blockHash=stableContentHash(dataUrl)、scheduleSave 恰好 1 次；
 * - 幂等：同一张图重复生图 → 不重复入库 {ok:true, added:false}，不再 scheduleSave；
 * - 未配置绘图 → error 含「未配置绘图」，不调 fetch，不动相册；
 * - HTTP 401 / 无草稿 → 可读 error，不动相册。
 * - View 冒烟：拍摄描述面板里有 data-sp-test="camera-ai-image" 按钮（「AI 生图」），
 *   点击成功 → notice 出现（ok 样式）且相册列表出现新照片（真实 <img>）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';
import type { ImageGenFetch } from '../src/platform/image-gen';
import { stableContentHash } from '../src/core/app-content';

const { storeState } = await vi.hoisted(async () => {
  const { reactive } = await import('vue');
  // phoneStore 必须是 Vue reactive：View 的 computed 依赖它刷新相册列表。
  const store = reactive({ state: null as unknown });
  return {
    storeState: {
      saves: 0,
      store,
      get appState() {
        return store.state as CardState | null;
      },
      set appState(value: CardState | null) {
        store.state = value;
      },
    },
  };
});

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

import { generateCameraImage } from '../src/modules/camera/image-gen';
import CameraView from '../src/modules/camera/View.vue';
import { getModuleState, setModuleState } from '../src/core/card-state';
import { createInitialCameraState, normalizeCameraState, type CameraState } from '../src/modules/camera/view-model';

/** 绘图配置（旧键 phone_novelai_config）：openai b64_json 响应最简单。 */
const IMAGE_CONFIG = {
  apiFormat: 'openai' as const,
  promptComposeMode: 'none' as const,
  novelai: {
    url: '', key: '', model: 'nai-diffusion-3', promptPrefix: '', promptSuffix: '', negativePrompt: '',
    width: 832, height: 1216, steps: 28, cfg: 5, sampler: 'k_euler', scheduler: 'karras', seed: 42,
    ucPreset: 0, qualityToggle: true, autoSmea: false, decrisper: false, sm: false, smDyn: false,
    cfgRescale: 0, varietyBoost: false, characterReferenceEnabled: false,
    characterReferenceStyleAware: true, characterReferenceFidelity: 0.8,
  },
  openai: { url: 'https://image.test', key: 'sk-img', model: 'img-model', promptPrefix: '', promptSuffix: '', aspectRatio: 'auto' as const },
  gemini: { url: '', key: '', model: '', promptPrefix: '', promptSuffix: '', aspectRatio: 'auto' as const, imageSize: 'auto' as const },
};

const B64 = 'aGVsbG8gaW1hZ2U='; // 任意非空 base64
const DATA_URL = `data:image/png;base64,${B64}`;

function configureImageGen(): void {
  localStorage.setItem('phone_novelai_config', JSON.stringify(IMAGE_CONFIG));
}

function openaiFetch(): { calls: Array<{ url: string; body: unknown }>; fetch: ImageGenFetch } {
  const calls: Array<{ url: string; body: unknown }> = [];
  const fetch = (async (url: string, init?: { body?: string }) => {
    calls.push({ url, body: init?.body ? JSON.parse(init.body) : null });
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ data: [{ b64_json: B64 }] }),
    };
  }) as ImageGenFetch;
  return { calls, fetch };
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

describe('camera image-gen · AI 生图（纯函数层）', () => {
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

  it('生图成功：相册 +1，照片带真实 dataUrl / source=ai / floor null / blockHash 幂等指纹；scheduleSave 1 次', async () => {
    configureImageGen();
    const { calls, fetch } = openaiFetch();
    const result = await generateCameraImage({ fetchImpl: fetch });
    expect(result.ok).toBe(true);
    expect(result.added).toBe(true);

    const camera = cameraOf(storeState.appState!);
    expect(camera.photos).toHaveLength(1);
    const photo = camera.photos[0]!;
    expect(photo.imageDataUrl).toBe(DATA_URL);
    expect(photo.source).toBe('ai');
    expect(photo.sourceMeta?.floor).toBeNull();
    expect(photo.sourceMeta?.blockHash).toBe(stableContentHash(DATA_URL));
    expect(photo.caption).toContain('天台上林小满看晚霞');
    expect(photo.characters).toEqual(['林小满']);
    expect(camera.appliedHashes).toContain(stableContentHash(DATA_URL));
    expect(storeState.saves).toBe(1);

    // 请求：openai images/generations + 草稿描述进提示词 + 固定后缀。
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://image.test/v1/images/generations');
    expect((calls[0]!.body as { prompt: string }).prompt).toContain('天台上林小满看晚霞');
    expect((calls[0]!.body as { prompt: string }).prompt).toContain('手机拍照风格，贴合剧情');
  });

  it('幂等：同一张图重复生图 → 不重复入库（added=false），不再 scheduleSave', async () => {
    configureImageGen();
    const { fetch } = openaiFetch();
    const first = await generateCameraImage({ fetchImpl: fetch });
    expect(first).toEqual({ ok: true, added: true });
    const second = await generateCameraImage({ fetchImpl: fetch });
    expect(second).toEqual({ ok: true, added: false });
    expect(cameraOf(storeState.appState!).photos).toHaveLength(1);
    expect(storeState.saves).toBe(1);
  });

  it('未配置绘图：error 含「未配置绘图」，不调 fetch，不动相册', async () => {
    const fetch = vi.fn(openaiFetch().fetch);
    const result = await generateCameraImage({ fetchImpl: fetch });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('未配置绘图');
    expect(fetch).not.toHaveBeenCalled();
    expect(cameraOf(storeState.appState!).photos).toHaveLength(0);
    expect(storeState.saves).toBe(0);
  });

  it('HTTP 401：error 可读，不动相册、不 scheduleSave', async () => {
    configureImageGen();
    const fetch = (async () => ({ ok: false, status: 401, statusText: 'Unauthorized', text: async () => 'bad key' })) as unknown as ImageGenFetch;
    const result = await generateCameraImage({ fetchImpl: fetch });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('401');
    expect(cameraOf(storeState.appState!).photos).toHaveLength(0);
    expect(storeState.saves).toBe(0);
  });

  it('无草稿描述：error「请先填写拍摄描述或用「AI 生成画面」扩写」，不调 fetch', async () => {
    configureImageGen();
    storeState.appState = makeCard();
    const fetch = vi.fn(openaiFetch().fetch);
    const result = await generateCameraImage({ fetchImpl: fetch });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('请先填写拍摄描述或用「AI 生成画面」扩写');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('promptOverride 优先于草稿；响应非 data:image 时不入库', async () => {
    configureImageGen();
    const calls: Array<{ url: string; body: unknown }> = [];
    const fetch = (async (url: string, init?: { body?: string }) => {
      calls.push({ url, body: init?.body ? JSON.parse(init.body) : null });
      return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ b64_json: B64 }] }) };
    }) as ImageGenFetch;
    const override = await generateCameraImage({ fetchImpl: fetch, promptOverride: '操场上的黄昏' });
    expect(override.ok).toBe(true);
    expect((calls[0]!.body as { prompt: string }).prompt).toContain('操场上的黄昏');
    expect((calls[0]!.body as { prompt: string }).prompt).not.toContain('天台');

    const badFetch = (async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ data: [{ url: 'https://img.test/pic.png' }] }) })) as unknown as ImageGenFetch;
    const bad = await generateCameraImage({ fetchImpl: badFetch });
    expect(bad.ok).toBe(false);
    expect(bad.error).toContain('不是图片数据');
    // 覆盖用例已 +1 张；坏响应不得再入库。
    expect(cameraOf(storeState.appState!).photos).toHaveLength(1);
  });
});

describe('camera image-gen · View 冒烟（拍摄描述面板的「AI 生图」按钮）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
  });

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    storeState.appState = null;
    localStorage.clear();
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

  /** 让 async 生图链路（fetch stub → dataUrl → setModuleState → scheduleSave）完整落定。 */
  async function flushAsync(rounds = 6): Promise<void> {
    for (let index = 0; index < rounds; index += 1) {
      await nextTick();
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    await nextTick();
  }

  it('面板里渲染 data-sp-test="camera-ai-image" 按钮（AI 生图）；notice 初始不存在', async () => {
    await openDraftPanel();
    const button = host!.querySelector('[data-sp-test="camera-ai-image"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('AI 生图');
    expect(button!.disabled).toBe(false);
    expect(host!.querySelector('[data-sp-test="camera-ai-image-notice"]')).toBeNull();
  });

  it('点击生图成功：notice 出现（ok）+ 相册 photos +1（真实 dataUrl）+ 列表出现带 img 的新照片', async () => {
    configureImageGen();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ data: [{ b64_json: B64 }] }),
    })) as unknown as typeof fetch;
    try {
      await openDraftPanel();
      const button = host!.querySelector('[data-sp-test="camera-ai-image"]') as HTMLButtonElement | null;
      expect(button).toBeTruthy();
      button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }

    const camera = cameraOf(storeState.appState!);
    expect(camera.photos).toHaveLength(1);
    expect(camera.photos[0]!.imageDataUrl).toBe(DATA_URL);
    expect(camera.photos[0]!.source).toBe('ai');

    // 成片是真实图片：相机页相册入口缩略图（最新一张）切到真实 <img>；相册打开后网格也用 <img>。
    expect(host!.querySelector('.cam-side-img')).toBeTruthy();
    const notice = host!.querySelector('[data-sp-test="camera-ai-image-notice"]');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('ok');
    expect(notice!.textContent).toContain('已生成真实照片');
  });

  it('点击生图失败（未配置）：notice 显示错误，相册不写入', async () => {
    await openDraftPanel();
    const button = host!.querySelector('[data-sp-test="camera-ai-image"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await flushAsync();

    expect(cameraOf(storeState.appState!).photos).toHaveLength(0);
    const notice = host!.querySelector('[data-sp-test="camera-ai-image-notice"]');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('error');
    expect(notice!.textContent).toContain('未配置绘图');
  });
});
