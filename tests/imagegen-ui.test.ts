import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import ImageGenPage from '../src/modules/settings/ui/ImageGenPage.vue';

/**
 * 1.1.0 绘图配置页「生成测试图」：输入提示词 → generateImage → 页面预览。
 * mount 模式 + vi.hoisted store mock，写法复用 tests/settings-imagegen-0.2.5.test.ts。
 */

const { harness } = vi.hoisted(() => {
  const harness: { saves: number; appState: any; character: any } = {
    saves: 0,
    appState: null,
    character: null,
  };
  return { harness };
});

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  return {
    ...actual,
    phoneStore: {
      get state() {
        return harness.appState;
      },
      get character() {
        return harness.character;
      },
      activeModule: null,
      visible: true,
      ready: true,
      error: null,
      saveError: null,
    },
    scheduleSave: () => {
      harness.saves += 1;
    },
    saveNow: () => {},
  };
});

/** OpenAI 兼容配置（b64_json 响应最简单）；形状与 tests/image-gen.test.ts 的 CONFIG 一致。 */
const CONFIG = {
  apiFormat: 'openai',
  promptComposeMode: 'tags',
  novelai: {
    url: '', key: '', model: 'nai-diffusion-4-5-full', promptPrefix: '', promptSuffix: '', negativePrompt: '',
    width: 1024, height: 1024, steps: 28, cfg: 5, sampler: 'k_euler', scheduler: 'karras',
    seed: -1, ucPreset: 0, qualityToggle: true, autoSmea: false, decrisper: false,
    sm: false, smDyn: false, cfgRescale: 0, varietyBoost: false,
    characterReferenceEnabled: false, characterReferenceStyleAware: true, characterReferenceFidelity: 0.8,
  },
  openai: { url: 'https://openai.image.test', key: 'sk-img', model: 'img-model', promptPrefix: '', promptSuffix: '', aspectRatio: 'auto' },
  gemini: { url: '', key: '', model: '', promptPrefix: '', promptSuffix: '', aspectRatio: 'auto', imageSize: 'auto' },
};

function makeState(): any {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '小手机用户', avatar: 'https://example.test/u.png', roleCode: 0 },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  };
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

function setValue(el: Element | null, value: string): void {
  if (!el) throw new Error('控件不存在');
  const control = el as HTMLInputElement | HTMLTextAreaElement;
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
}

async function flush(): Promise<void> {
  for (let i = 0; i < 6; i += 1) await Promise.resolve();
  await nextTick();
  await nextTick();
}

async function mountPage(): Promise<{ host: HTMLDivElement; app: ReturnType<typeof createApp> }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(ImageGenPage);
  app.mount(host);
  await nextTick();
  await nextTick();
  return { host, app };
}

beforeEach(() => {
  localStorage.clear();
  harness.saves = 0;
  harness.appState = makeState();
  harness.character = null;
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('ImageGenPage · 生成测试图', () => {
  it('OpenAI b64_json：点按钮 → loading 文案 → 预览出现 data URL；不写 state、不发配置请求', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
    let resolveFetch: ((value: { ok: boolean; status: number; text: () => Promise<string> }) => void) | null = null;
    const fetchSpy = vi.fn(
      (_url: string, _init?: { body?: string }) =>
        new Promise<{ ok: boolean; status: number; text: () => Promise<string> }>(resolve => {
          resolveFetch = resolve;
        }),
    );
    vi.stubGlobal('fetch', fetchSpy);

    const { host, app } = await mountPage();
    expect(q(host, 'imagegen-test-prompt')).not.toBeNull();
    expect(q(host, 'imagegen-test-preview')).toBeNull();
    expect(q(host, 'imagegen-test-notice')).toBeNull();

    setValue(q(host, 'imagegen-test-prompt'), 'a cozy cafe, warm light');
    q(host, 'imagegen-test-generate')!.click();
    await nextTick();
    expect((q(host, 'imagegen-test-generate') as HTMLButtonElement).disabled).toBe(true);
    expect(q(host, 'imagegen-test-generate')!.textContent).toContain('生成中');
    expect(q(host, 'imagegen-test-generate')!.textContent).toContain('最长 2 分钟');

    resolveFetch!({ ok: true, status: 200, text: async () => JSON.stringify({ data: [{ b64_json: 'QUJDRA==' }] }) });
    await flush();

    const preview = q(host, 'imagegen-test-preview') as HTMLImageElement;
    expect(preview).not.toBeNull();
    expect(preview.getAttribute('src')).toBe('data:image/png;base64,QUJDRA==');
    expect(q(host, 'imagegen-test-notice')!.textContent).toContain('已生成测试图');

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]![0]).toBe('https://openai.image.test/v1/images/generations');
    expect(JSON.parse(fetchSpy.mock.calls[0]![1]!.body as string)).toMatchObject({
      model: 'img-model',
      prompt: 'a cozy cafe, warm light',
      n: 1,
      response_format: 'b64_json',
    });
    // 不写 state：配置原样、不 scheduleSave
    expect(harness.saves).toBe(0);
    expect(JSON.parse(localStorage.getItem('phone_novelai_config')!)).toEqual(CONFIG);
    // 完成后按钮恢复可用
    expect((q(host, 'imagegen-test-generate') as HTMLButtonElement).disabled).toBe(false);

    app.unmount();
    host.remove();
  });

  it('未配置绘图 API：不发请求，notice 含「未配置绘图」', async () => {
    // localStorage 已清空：phone_novelai_config 不存在 → 未配置
    let called = 0;
    const fetchSpy = vi.fn(async () => {
      called += 1;
      return { ok: true, status: 200, text: async () => '' };
    });
    vi.stubGlobal('fetch', fetchSpy);

    const { host, app } = await mountPage();
    setValue(q(host, 'imagegen-test-prompt'), 'anything');
    q(host, 'imagegen-test-generate')!.click();
    await flush();

    const notice = q(host, 'imagegen-test-notice');
    expect(notice).not.toBeNull();
    expect(notice!.textContent).toContain('未配置绘图');
    expect(notice!.className).toContain('settings-notice--error');
    expect(called).toBe(0);
    expect(q(host, 'imagegen-test-preview')).toBeNull();

    app.unmount();
    host.remove();
  });

  it('HTTP 401：notice 含状态码与响应摘要，预览不出现，按钮恢复', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
    const fetchSpy = vi.fn(async () => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      text: async () => 'invalid key',
    }));
    vi.stubGlobal('fetch', fetchSpy);

    const { host, app } = await mountPage();
    setValue(q(host, 'imagegen-test-prompt'), 'x');
    q(host, 'imagegen-test-generate')!.click();
    await flush();

    const notice = q(host, 'imagegen-test-notice');
    expect(notice).not.toBeNull();
    expect(notice!.textContent).toContain('401');
    expect(notice!.textContent).toContain('invalid key');
    expect(notice!.className).toContain('settings-notice--error');
    expect(q(host, 'imagegen-test-preview')).toBeNull();
    expect((q(host, 'imagegen-test-generate') as HTMLButtonElement).disabled).toBe(false);

    app.unmount();
    host.remove();
  });

  it('提示词为空：warn 提示，不发请求', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const { host, app } = await mountPage();
    q(host, 'imagegen-test-generate')!.click();
    await flush();
    expect(q(host, 'imagegen-test-notice')!.textContent).toContain('请先填写提示词');
    expect(fetchSpy).not.toHaveBeenCalled();

    app.unmount();
    host.remove();
  });

  it('网络异常：notice 失败可读，不抛未捕获异常', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
    const fetchSpy = vi.fn(async () => {
      throw new Error('network down');
    });
    vi.stubGlobal('fetch', fetchSpy);

    const { host, app } = await mountPage();
    setValue(q(host, 'imagegen-test-prompt'), 'x');
    q(host, 'imagegen-test-generate')!.click();
    await flush();
    expect(q(host, 'imagegen-test-notice')!.textContent).toContain('network down');
    expect(q(host, 'imagegen-test-preview')).toBeNull();

    app.unmount();
    host.remove();
  });
});
