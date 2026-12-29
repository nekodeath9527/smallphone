import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import ImageGenPage from '../src/modules/settings/ui/ImageGenPage.vue';
import {
  GEMINI_IMAGE_SIZE_OPTIONS,
  IMAGE_ASPECT_RATIO_OPTIONS,
  IMAGE_GEN_CONFIG_KEY,
  IMAGE_GEN_MODEL_CACHE_KEYS,
  NOVELAI_MODELS,
  NOVELAI_RESOLUTION_GROUPS,
  NOVELAI_SAMPLERS,
  NOVELAI_SCHEDULERS,
  buildImageGenModelsUrl,
  collectReferenceImages,
  fetchImageGenModels,
  getDefaultCharacterImageGen,
  getDefaultImageGenConfig,
  loadImageGenConfig,
  loadImageGenModelCache,
  loadImageGenModels,
  normalizeCharacterImageGen,
  normalizeImageGenConfig,
  parseImageGenModelCache,
  parseImageGenModelList,
  readCharacterImageGen,
  readLegacyImageGenOverrides,
  resetImageGenParameters,
  saveImageGenConfig,
  saveImageGenModelCache,
  writeCharacterImageGen,
  type FetchLike,
  type FetchResponseLike,
  type StorageLike,
} from '../src/modules/settings/image-gen-config';

/**
 * 绘图配置（0.2.5）：旧键 phone_novelai_config / 默认与恢复 / 模型列表 / 人物 imageGen 写回。
 * 旧版基准：_work/legacy-pretty-clean.mjs 6520–6795、51415–55408。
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

function memoryStorage(): StorageLike & { dump(): Record<string, string> } {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, String(value));
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    dump: () => Object.fromEntries(data.entries()),
  };
}

function okJson(payload: unknown, status = 200, statusText = 'OK'): FetchResponseLike {
  return { ok: status >= 200 && status < 300, status, statusText, json: async () => payload };
}

function makeState(): any {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'user',
        name: '{{user}}',
        nickname: '小手机用户',
        avatar: 'https://example.test/u.png',
        roleCode: 0,
      },
      contacts: [
        { id: 'c1', name: '林夏', nickname: '夏夏', avatar: 'https://example.test/c1.png', roleCode: 1 },
        {
          id: 'c2',
          name: '陆沉',
          nickname: '',
          avatar: '',
          roleCode: 2,
          imageGen: {
            traitsOverrideEnabled: true,
            traitsTags: 'short hair, glasses',
            traitsNatural: '短发，戴眼镜',
            referenceImageEnabled: true,
            referenceImage: 'https://example.test/ref.png',
          },
        },
      ],
      groups: [],
    },
    assets: {
      backgrounds: ['https://example.test/bg1.jpg', 'https://example.test/bg2.jpg'],
      randomAvatars: ['https://example.test/av1.png', 'https://example.test/bg1.jpg'],
      music: [],
      fonts: [],
      stickers: [],
      map: {},
    },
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
  const control = el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  control.value = value;
  control.dispatchEvent(new Event('input', { bubbles: true }));
  control.dispatchEvent(new Event('change', { bubbles: true }));
}

function setChecked(el: Element | null, checked: boolean): void {
  if (!el) throw new Error('复选框不存在');
  const box = el as HTMLInputElement;
  box.checked = checked;
  box.dispatchEvent(new Event('change', { bubbles: true }));
}

async function flush(): Promise<void> {
  for (let i = 0; i < 4; i += 1) await Promise.resolve();
  await nextTick();
  await nextTick();
}

async function mountImageGen(): Promise<{ host: HTMLDivElement; app: ReturnType<typeof createApp> }> {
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
  vi.unstubAllGlobals();
  harness.saves = 0;
  harness.appState = makeState();
  harness.character = null;
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

/* -------------------------------------------------------------------------- */
/* 纯函数：默认值 / 归一化 / 旧键存取                                           */
/* -------------------------------------------------------------------------- */

describe('image-gen-config · 默认值与归一化', () => {
  it('默认配置与旧版 6546–6596 逐项一致；内置模型 / 采样器 / 分辨率预设齐全', () => {
    const config = getDefaultImageGenConfig();
    expect(config.apiFormat).toBe('novelai');
    expect(config.promptComposeMode).toBe('none');
    expect(config.novelai).toEqual({
      url: '',
      key: '',
      model: 'nai-diffusion-4-5-full',
      promptPrefix: '',
      promptSuffix: '',
      negativePrompt: '',
      width: 1024,
      height: 1024,
      steps: 28,
      cfg: 5,
      sampler: 'k_euler',
      scheduler: 'karras',
      seed: -1,
      ucPreset: 0,
      qualityToggle: true,
      autoSmea: false,
      decrisper: false,
      sm: false,
      smDyn: false,
      cfgRescale: 0,
      varietyBoost: false,
      characterReferenceEnabled: false,
      characterReferenceStyleAware: true,
      characterReferenceFidelity: 0.8,
    });
    expect(config.openai).toEqual({
      url: '',
      key: '',
      model: '',
      promptPrefix: '',
      promptSuffix: '',
      aspectRatio: 'auto',
    });
    expect(config.gemini).toEqual({
      url: '',
      key: '',
      model: '',
      promptPrefix: '',
      promptSuffix: '',
      aspectRatio: 'auto',
      imageSize: 'auto',
    });

    // 每次返回独立副本
    const changed = getDefaultImageGenConfig();
    changed.novelai.width = 64;
    changed.openai.url = 'https://x';
    expect(getDefaultImageGenConfig().novelai.width).toBe(1024);
    expect(getDefaultImageGenConfig().openai.url).toBe('');

    expect(IMAGE_ASPECT_RATIO_OPTIONS).toEqual([
      'auto', '1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9',
    ]);
    expect(GEMINI_IMAGE_SIZE_OPTIONS).toEqual(['auto', '1K', '2K', '4K']);
    expect(NOVELAI_MODELS).toHaveLength(8);
    expect(NOVELAI_MODELS[0]).toEqual({ id: 'nai-diffusion-4-5-full', name: 'NAI Diffusion V4.5 Full (最新)' });
    expect(NOVELAI_MODELS[7]).toEqual({ id: 'furry-3', name: 'Furry V3' });
    expect(NOVELAI_SAMPLERS[0]).toEqual({ id: 'k_euler', name: 'Euler' });
    expect(NOVELAI_SCHEDULERS.map(item => item.id)).toEqual(['karras', 'normal', 'exponential', 'polyexponential']);
    expect(NOVELAI_RESOLUTION_GROUPS).toHaveLength(4);
    expect(NOVELAI_RESOLUTION_GROUPS.flatMap(group => group.items)).toHaveLength(11);
  });

  it('坏数据回退默认；数值夹取 / 取整 / 布尔严格判定 / 比例与分辨率白名单', () => {
    expect(normalizeImageGenConfig(undefined)).toEqual(getDefaultImageGenConfig());
    expect(normalizeImageGenConfig(null)).toEqual(getDefaultImageGenConfig());
    expect(normalizeImageGenConfig('broken')).toEqual(getDefaultImageGenConfig());
    expect(normalizeImageGenConfig([])).toEqual(getDefaultImageGenConfig());

    const config = normalizeImageGenConfig({
      apiFormat: 'gemini',
      promptComposeMode: 'tags',
      novelai: {
        url: 'https://nai.example',
        key: 'pst-key',
        model: 'nai-diffusion-4-5-full',
        width: 100,
        height: 5000,
        steps: 99,
        cfg: 77,
        seed: -9,
        ucPreset: 9,
        qualityToggle: 'yes',
        autoSmea: true,
        cfgRescale: 3,
        characterReferenceFidelity: 2,
        promptPrefix: 5,
        characterReferenceStyleAware: false,
        characterReferenceEnabled: true,
      },
      openai: { url: 'https://oa.example', key: 'ok', model: 'om', aspectRatio: '99:1' },
      gemini: {
        url: 'https://gm.example',
        key: 'gk',
        model: 'gm',
        aspectRatio: '16:9',
        geminiImageSize: '4K',
      },
    });
    expect(config.apiFormat).toBe('gemini');
    expect(config.promptComposeMode).toBe('tags');
    // 宽 100 → 夹到 64 → 64*round(100/64)=128；高 5000 → 4096
    expect(config.novelai.width).toBe(128);
    expect(config.novelai.height).toBe(4096);
    expect(config.novelai.steps).toBe(60);
    expect(config.novelai.cfg).toBe(30);
    expect(config.novelai.seed).toBe(-1);
    expect(config.novelai.ucPreset).toBe(3);
    // 默认 qualityToggle=true，坏类型回退 true
    expect(config.novelai.qualityToggle).toBe(true);
    expect(config.novelai.autoSmea).toBe(true);
    expect(config.novelai.cfgRescale).toBe(1);
    expect(config.novelai.characterReferenceFidelity).toBe(1);
    expect(config.novelai.characterReferenceStyleAware).toBe(false);
    expect(config.novelai.characterReferenceEnabled).toBe(true);
    expect(config.novelai.promptPrefix).toBe('');
    expect(config.openai.aspectRatio).toBe('auto');
    expect(config.gemini.aspectRatio).toBe('16:9');
    expect(config.gemini.imageSize).toBe('4K');
    expect(config.openai.url).toBe('https://oa.example');
    expect(config.openai.aspectRatio).toBe('auto');
  });

  it('数值型字符串可转：宽高按 64 对齐、seed 0/负数、cfg 小数、布尔缺省继承默认', () => {
    const config = normalizeImageGenConfig({
      novelai: {
        width: '1536',
        height: 1024,
        steps: '12',
        cfg: '7.5',
        seed: '42',
        ucPreset: '2',
        cfgRescale: '0.5',
        characterReferenceFidelity: '0.3',
        autoSmea: true,
        qualityToggle: false,
      },
    });
    expect(config.novelai).toMatchObject({
      width: 1536,
      height: 1024,
      steps: 12,
      cfg: 7.5,
      seed: 42,
      ucPreset: 2,
      cfgRescale: 0.5,
      characterReferenceFidelity: 0.3,
      autoSmea: true,
      qualityToggle: false,
    });
    expect(normalizeImageGenConfig({ novelai: { seed: 0 } }).novelai.seed).toBe(0);
    expect(normalizeImageGenConfig({ novelai: { seed: -1 } }).novelai.seed).toBe(-1);
    expect(normalizeImageGenConfig({ novelai: { width: 96 } }).novelai.width).toBe(128);
    expect(normalizeImageGenConfig({ novelai: { width: 32 } }).novelai.width).toBe(64);
    expect(normalizeImageGenConfig({ novelai: { seed: 5.9 } }).novelai.seed).toBe(5);
    expect(normalizeImageGenConfig({ novelai: { steps: 0 } }).novelai.steps).toBe(1);
    expect(normalizeImageGenConfig({ novelai: { cfg: -2 } }).novelai.cfg).toBe(0);
    expect(normalizeImageGenConfig({ apiFormat: 'x', promptComposeMode: 'y' })).toMatchObject({
      apiFormat: 'novelai',
      promptComposeMode: 'none',
    });
    expect(normalizeImageGenConfig({ promptComposeMode: 'natural' }).promptComposeMode).toBe('natural');
  });

  it('旧参考图模式字段兜底：character_reference / auto 启用，vibe 关闭', () => {
    expect(
      normalizeImageGenConfig({ novelai: { referenceImageMode: 'character_reference' } }).novelai
        .characterReferenceEnabled,
    ).toBe(true);
    expect(normalizeImageGenConfig({ novelai: { reference_image_mode: 'auto' } }).novelai.characterReferenceEnabled).toBe(
      true,
    );
    // 旧版规则：显式布尔值优先于 referenceImageMode；只有缺布尔时才看 mode
    expect(
      normalizeImageGenConfig({ novelai: { characterReferenceEnabled: true, referenceImageMode: 'vibe' } }).novelai
        .characterReferenceEnabled,
    ).toBe(true);
    expect(normalizeImageGenConfig({ novelai: { referenceImageMode: 'vibe' } }).novelai.characterReferenceEnabled).toBe(
      false,
    );
  });

  it('兼容旧版扁平形状：顶层字段喂给当前格式，其他格式只保留默认共享字段；非共享参数保留', () => {
    const config = normalizeImageGenConfig({
      apiFormat: 'openai',
      promptComposeMode: 'natural',
      url: 'https://old.example',
      key: 'sk-old',
      model: 'gpt-image-1',
      promptPrefix: 'pre',
      promptSuffix: 'suf',
      negativePrompt: 'lowres',
      width: 832,
      height: 1216,
      aspectRatio: '16:9',
      imageSize: '2K',
      steps: 35,
    });
    expect(config.apiFormat).toBe('openai');
    expect(config.promptComposeMode).toBe('natural');
    expect(config.openai).toEqual({
      url: 'https://old.example',
      key: 'sk-old',
      model: 'gpt-image-1',
      promptPrefix: 'pre',
      promptSuffix: 'suf',
      aspectRatio: '16:9',
    });
    // 非当前格式的共享字段被清空回默认；旧版没有清非共享参数
    expect(config.novelai.url).toBe('');
    expect(config.novelai.key).toBe('');
    expect(config.novelai.model).toBe('nai-diffusion-4-5-full');
    expect(config.novelai.promptPrefix).toBe('');
    expect(config.novelai.negativePrompt).toBe('lowres');
    expect(config.novelai.width).toBe(832);
    expect(config.novelai.steps).toBe(35);
    expect(config.gemini.url).toBe('');
    expect(config.gemini.aspectRatio).toBe('16:9');
    expect(config.gemini.imageSize).toBe('2K');

    const gemini = normalizeImageGenConfig({
      apiFormat: 'gemini',
      url: 'https://g.example',
      key: 'AIza-x',
      model: 'gemini-img',
      promptPrefix: 'gp',
      imageSize: '4K',
    });
    expect(gemini.gemini).toMatchObject({
      url: 'https://g.example',
      key: 'AIza-x',
      model: 'gemini-img',
      promptPrefix: 'gp',
      imageSize: '4K',
    });
    expect(gemini.openai.url).toBe('');
    expect(gemini.novelai.url).toBe('');
  });
});

describe('image-gen-config · phone_novelai_config 读写与恢复默认', () => {
  it('saveImageGenConfig 写入旧键结构，重新 load 仍在；旧结构缺字段补默认', () => {
    const storage = memoryStorage();
    const input = normalizeImageGenConfig({
      apiFormat: 'openai',
      promptComposeMode: 'tags',
      novelai: { url: 'https://nai.example', key: 'pst-nai', model: 'nai-diffusion-4-5-full', width: 832, height: 1216 },
      openai: { url: 'https://oa.example', key: 'sk-oa', model: 'gpt-image-1', promptPrefix: 'pre', aspectRatio: '16:9' },
      gemini: { url: 'https://gm.example', key: 'AIza-gm', model: 'gemini-img', imageSize: '2K' },
    });
    const saved = saveImageGenConfig(input, storage);
    const raw = JSON.parse(storage.getItem(IMAGE_GEN_CONFIG_KEY)!) as Record<string, any>;
    expect(raw.apiFormat).toBe('openai');
    expect(raw.promptComposeMode).toBe('tags');
    expect(raw.novelai).toMatchObject({ url: 'https://nai.example', key: 'pst-nai', width: 832, height: 1216, steps: 28 });
    expect(raw.openai).toMatchObject({ url: 'https://oa.example', key: 'sk-oa', model: 'gpt-image-1', promptPrefix: 'pre', aspectRatio: '16:9' });
    expect(raw.gemini).toMatchObject({ url: 'https://gm.example', key: 'AIza-gm', model: 'gemini-img', imageSize: '2K', aspectRatio: 'auto' });
    expect(loadImageGenConfig(storage)).toEqual(saved);

    // 旧版保存的旧结构（字段不全 / 有未知字段）
    storage.setItem(
      'phone_novelai_config',
      JSON.stringify({
        apiFormat: 'novelai',
        promptComposeMode: 'natural',
        novelai: { url: 'https://old-nai', key: 'pst-old', model: 'nai-diffusion-3', steps: 20, mysterious: 1 },
        openai: { url: 'https://old-oa', key: 'sk-old', model: 'old-model' },
        gemini: { url: 'https://old-gm', key: 'gk-old', model: 'old-gm', geminiImageSize: '1K' },
      }),
    );
    const loaded = loadImageGenConfig(storage);
    expect(loaded.apiFormat).toBe('novelai');
    expect(loaded.promptComposeMode).toBe('natural');
    expect(loaded.novelai).toMatchObject({
      url: 'https://old-nai',
      key: 'pst-old',
      model: 'nai-diffusion-3',
      steps: 20,
      width: 1024,
      height: 1024,
      qualityToggle: true,
      characterReferenceStyleAware: true,
      characterReferenceFidelity: 0.8,
    });
    expect(loaded.gemini.imageSize).toBe('1K');
    expect((loaded.novelai as unknown as Record<string, unknown>).mysterious).toBeUndefined();
  });

  it('坏 JSON / 空存储 / 不可用存储回退默认；save 不抛错', () => {
    const storage = memoryStorage();
    expect(loadImageGenConfig(storage)).toEqual(getDefaultImageGenConfig());
    storage.setItem('phone_novelai_config', '{broken');
    expect(loadImageGenConfig(storage)).toEqual(getDefaultImageGenConfig());
    expect(loadImageGenConfig(null)).toEqual(getDefaultImageGenConfig());

    const broken: StorageLike = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
    };
    const config = getDefaultImageGenConfig();
    expect(saveImageGenConfig(config, broken)).toEqual(config);
    expect(loadImageGenConfig(broken)).toEqual(getDefaultImageGenConfig());
  });

  it('resetImageGenParameters：参数回默认，保留格式/模式/URL/Key/模型；不写存储', () => {
    const storage = memoryStorage();
    const custom = normalizeImageGenConfig({
      apiFormat: 'gemini',
      promptComposeMode: 'tags',
      novelai: {
        url: 'https://nai.example',
        key: 'pst-n',
        model: 'custom-nai',
        width: 832,
        height: 1216,
        steps: 40,
        cfg: 8,
        seed: 99,
        qualityToggle: false,
        autoSmea: true,
        samplers: 'x',
        sampler: 'ddim',
        scheduler: 'normal',
        negativePrompt: 'bad',
        characterReferenceEnabled: true,
        characterReferenceStyleAware: false,
        characterReferenceFidelity: 0.3,
      },
      openai: {
        url: 'https://oa.example',
        key: 'sk-o',
        model: 'gpt-image-1',
        aspectRatio: '16:9',
        promptPrefix: 'pre',
      },
      gemini: {
        url: 'https://gm.example',
        key: 'AIza-g',
        model: 'gemini-image',
        aspectRatio: '4:3',
        imageSize: '4K',
      },
    });
    saveImageGenConfig(custom, storage);

    const reset = resetImageGenParameters(custom);
    expect(reset.apiFormat).toBe('gemini');
    expect(reset.promptComposeMode).toBe('tags');
    expect(reset.novelai.url).toBe('https://nai.example');
    expect(reset.novelai.key).toBe('pst-n');
    expect(reset.novelai.model).toBe('custom-nai');
    expect(reset.openai).toMatchObject({
      url: 'https://oa.example',
      key: 'sk-o',
      model: 'gpt-image-1',
      promptPrefix: '',
      aspectRatio: 'auto',
    });
    expect(reset.gemini).toMatchObject({
      url: 'https://gm.example',
      key: 'AIza-g',
      model: 'gemini-image',
      aspectRatio: 'auto',
      imageSize: 'auto',
    });
    expect(reset.novelai).toMatchObject({
      width: 1024,
      height: 1024,
      steps: 28,
      cfg: 5,
      seed: -1,
      sampler: 'k_euler',
      scheduler: 'karras',
      negativePrompt: '',
      qualityToggle: true,
      autoSmea: false,
      characterReferenceEnabled: false,
      characterReferenceStyleAware: true,
      characterReferenceFidelity: 0.8,
      cfgRescale: 0,
    });
    // 恢复默认不写存储
    expect(loadImageGenConfig(storage).novelai.width).toBe(832);
    expect(loadImageGenConfig(storage).gemini.imageSize).toBe('4K');
    // 不传参数时等于默认
    expect(resetImageGenParameters(undefined)).toEqual(getDefaultImageGenConfig());
  });
});

/* -------------------------------------------------------------------------- */
/* 纯函数：模型列表 / 获取                                                      */
/* -------------------------------------------------------------------------- */

describe('image-gen-config · 模型列表与 mock fetch', () => {
  it('缓存读取：novelai 内置；openai/gemini 旧键兼容 {id,name} 与字符串；坏数据回 []', () => {
    const storage = memoryStorage();
    storage.setItem(
      'phone_imagegen_models_openai',
      JSON.stringify([{ id: 'gpt-image-1', name: 'GPT Image 1' }, 'dall-e-3', { id: '', name: 'bad' }, { id: 'gpt-image-1', name: 'dup' }]),
    );
    storage.setItem(
      'phone_imagegen_models_gemini',
      JSON.stringify(['gemini-2.5-flash-image', { id: 'gemini-x', name: 'Gemini X' }]),
    );
    expect(loadImageGenModels('novelai', storage)).toEqual(NOVELAI_MODELS.map(model => ({ ...model })));
    expect(loadImageGenModels('openai', storage)).toEqual([
      { id: 'gpt-image-1', name: 'GPT Image 1' },
      { id: 'dall-e-3', name: 'dall-e-3' },
    ]);
    expect(loadImageGenModels('gemini', storage)).toEqual([
      { id: 'gemini-2.5-flash-image', name: 'gemini-2.5-flash-image' },
      { id: 'gemini-x', name: 'Gemini X' },
    ]);

    storage.setItem('phone_imagegen_models_openai', '{bad');
    expect(loadImageGenModels('openai', storage)).toEqual([]);
    expect(loadImageGenModels('openai', null)).toEqual([]);

    // phone_novelai_models 旧键也可读取（旧版虽未使用，但保留兼容）
    storage.setItem('phone_novelai_models', JSON.stringify([{ id: 'nai-x', name: 'NAI X' }]));
    expect(loadImageGenModelCache('novelai', storage)).toEqual([{ id: 'nai-x', name: 'NAI X' }]);
    expect(IMAGE_GEN_MODEL_CACHE_KEYS).toEqual({
      novelai: 'phone_novelai_models',
      openai: 'phone_imagegen_models_openai',
      gemini: 'phone_imagegen_models_gemini',
    });
  });

  it('parseImageGenModelCache / parseImageGenModelList：坏项忽略、去重、Gemini 剥 models/、排序', () => {
    expect(parseImageGenModelCache(null)).toEqual([]);
    expect(parseImageGenModelCache([{ name: 'only-name' }, 42, { id: 'ok' }])).toEqual([
      { id: 'only-name', name: 'only-name' },
      { id: 'ok', name: 'ok' },
    ]);

    expect(
      parseImageGenModelList({ data: [{ id: 'gpt-image-1', name: 'GPT Image 1' }, { id: 'dall-e-3' }] }),
    ).toEqual([
      { id: 'dall-e-3', name: 'dall-e-3' },
      { id: 'gpt-image-1', name: 'GPT Image 1' },
    ]);
    expect(
      parseImageGenModelList(
        { models: [{ name: 'models/gemini-2.5-pro' }, { name: 'models/gemini-2.5-flash' }] },
        'gemini',
      ),
    ).toEqual([
      { id: 'gemini-2.5-flash', name: 'gemini-2.5-flash' },
      { id: 'gemini-2.5-pro', name: 'gemini-2.5-pro' },
    ]);
    // 按展示名排序（旧版 localeCompare），不按 id
    expect(
      parseImageGenModelList({ data: [{ model: 'm1', displayName: 'Model One' }, 'm2', { id: 'm1', name: 'dup' }] }),
    ).toEqual([
      { id: 'm2', name: 'm2' },
      { id: 'm1', name: 'Model One' },
    ]);
    // 旧版字段优先级：id → model → name → identifier → module（有 name 时 id 会取 name）
    expect(parseImageGenModelList({ modules: [{ module: 'mod', name: 'Mod' }] })).toEqual([{ id: 'Mod', name: 'Mod' }]);
    expect(parseImageGenModelList({ items: [{ identifier: 'ident', title: 'Ident' }] })).toEqual([
      { id: 'ident', name: 'Ident' },
    ]);
    expect(parseImageGenModelList({ 'map-model': { name: 'Map Model' }, other: 'Other' })).toEqual([
      { id: 'map-model', name: 'Map Model' },
      { id: 'other', name: 'other' },
    ]);
    expect(parseImageGenModelList(null)).toEqual([]);
    expect(parseImageGenModelList('nope')).toEqual([]);
  });

  it('buildImageGenModelsUrl：OpenAI 补 /v1/models；Gemini 补 /v1beta/models 且仅 Google 主机带 key', () => {
    expect(buildImageGenModelsUrl('openai', { url: 'https://api.example.com', key: 'sk-x' })).toBe(
      'https://api.example.com/v1/models',
    );
    expect(buildImageGenModelsUrl('openai', { url: 'https://api.example.com/v1/chat/completions', key: 'sk-x' })).toBe(
      'https://api.example.com/v1/models',
    );
    expect(buildImageGenModelsUrl('openai', { url: 'https://api.example.com/v1/models', key: 'sk-x' })).toBe(
      'https://api.example.com/v1/models',
    );
    expect(buildImageGenModelsUrl('openai', { url: 'https://api.example.com/v1', key: 'sk-x' })).toBe(
      'https://api.example.com/v1/models',
    );
    expect(buildImageGenModelsUrl('openai', { url: 'https://proxy.example.com/custom', key: 'sk-x' })).toBe(
      'https://proxy.example.com/custom/v1/models',
    );
    expect(buildImageGenModelsUrl('gemini', { url: 'https://generativelanguage.googleapis.com', key: 'AIza-x' })).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models?key=AIza-x',
    );
    expect(
      buildImageGenModelsUrl('gemini', { url: 'https://generativelanguage.googleapis.com/v1beta', key: 'AIza-x' }),
    ).toBe('https://generativelanguage.googleapis.com/v1beta/models?key=AIza-x');
    expect(
      buildImageGenModelsUrl('gemini', { url: 'https://generativelanguage.googleapis.com/v1beta/models', key: 'AIza-x' }),
    ).toBe('https://generativelanguage.googleapis.com/v1beta/models?key=AIza-x');
    expect(
      buildImageGenModelsUrl('gemini', { url: 'https://proxy.example.com/v1beta', key: 'gk' }),
    ).toBe('https://proxy.example.com/v1beta/models');
    expect(
      buildImageGenModelsUrl('gemini', {
        url: 'https://proxy.example.com/v1beta/models/gemini-x:generateContent',
        key: 'gk',
      }),
    ).toBe('https://proxy.example.com/v1beta/models');
    expect(
      buildImageGenModelsUrl('gemini', { url: 'https://proxy.example.com/v1beta/models/gemini-x', key: 'gk' }),
    ).toBe('https://proxy.example.com/v1beta/models');
  });

  it('fetchImageGenModels 成功：OpenAI 头与缓存、Gemini Google 主机 key 查询、自定义代理用头', async () => {
    const storage = memoryStorage();
    const calls: Array<{ url: string; init?: { method?: string; headers?: Record<string, string> } }> = [];
    const openaiFetch: FetchLike = vi.fn(async (url, init) => {
      calls.push({ url, init });
      return okJson({ data: [{ id: 'gpt-image-1' }, { id: 'dall-e-3' }] });
    });
    const openai = await fetchImageGenModels(
      'openai',
      { url: 'https://api.example.com/v1/chat/completions', key: 'sk-test' },
      { fetchImpl: openaiFetch, storage },
    );
    expect(openai.ok).toBe(true);
    expect(openai.models).toEqual([
      { id: 'dall-e-3', name: 'dall-e-3' },
      { id: 'gpt-image-1', name: 'gpt-image-1' },
    ]);
    expect(openai.message).toBe('成功获取 2 个模型');
    expect(calls[0]!.url).toBe('https://api.example.com/v1/models');
    expect(calls[0]!.init?.method).toBe('GET');
    expect(calls[0]!.init?.headers).toEqual({
      Accept: 'application/json',
      Authorization: 'Bearer sk-test',
      'x-api-key': 'sk-test',
    });
    expect(JSON.parse(storage.getItem('phone_imagegen_models_openai')!)).toEqual(openai.models);

    calls.length = 0;
    const geminiFetch: FetchLike = vi.fn(async (url, init) => {
      calls.push({ url, init });
      return okJson({
        models: [
          { name: 'models/gemini-2.5-pro' },
          { name: 'models/gemini-2.5-flash-image' },
        ],
      });
    });
    const gemini = await fetchImageGenModels(
      'gemini',
      { url: 'https://generativelanguage.googleapis.com', key: 'AIza-test' },
      { fetchImpl: geminiFetch, storage },
    );
    expect(gemini.ok).toBe(true);
    expect(gemini.models).toEqual([
      { id: 'gemini-2.5-flash-image', name: 'gemini-2.5-flash-image' },
      { id: 'gemini-2.5-pro', name: 'gemini-2.5-pro' },
    ]);
    const googleUrl = new URL(calls[0]!.url);
    expect(`${googleUrl.origin}${googleUrl.pathname}`).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models',
    );
    expect(googleUrl.searchParams.get('key')).toBe('AIza-test');
    expect(calls[0]!.init?.headers).toEqual({ Accept: 'application/json' });
    expect(JSON.parse(storage.getItem('phone_imagegen_models_gemini')!)).toEqual(gemini.models);

    calls.length = 0;
    const proxyFetch: FetchLike = vi.fn(async (url, init) => {
      calls.push({ url, init });
      return okJson({ data: [{ id: 'gemini-proxy-image' }] });
    });
    const proxy = await fetchImageGenModels(
      'gemini',
      { url: 'https://proxy.example.com', key: 'proxy-key' },
      { fetchImpl: proxyFetch, storage },
    );
    expect(proxy.ok).toBe(true);
    expect(calls[0]!.url).toBe('https://proxy.example.com/v1beta/models');
    expect(calls[0]!.init?.headers?.Authorization).toBe('Bearer proxy-key');
    expect(calls[0]!.init?.headers?.['x-api-key']).toBe('proxy-key');
  });

  it('fetchImageGenModels 失败：NovelAI 不联网、缺凭据不发请求、HTTP / 网络 / 空列表只返回提示', async () => {
    const storage = memoryStorage();
    let calls = 0;
    const fetchImpl: FetchLike = vi.fn(async () => {
      calls += 1;
      return okJson({ data: [] });
    });

    const novelai = await fetchImageGenModels(
      'novelai',
      { url: 'https://image.novelai.net', key: 'pst-x' },
      { fetchImpl, storage },
    );
    expect(novelai.ok).toBe(false);
    expect(novelai.error).toBe('novelai-offline');
    expect(novelai.message).toBe('NovelAI 已关闭在线获取模型功能（使用内置模型列表）');
    expect(calls).toBe(0);

    const missing = await fetchImageGenModels('openai', { url: '', key: '' }, { fetchImpl, storage });
    expect(missing).toEqual({ ok: false, models: [], error: null, message: '请先填写 URL 和 Key' });
    const missingKey = await fetchImageGenModels('gemini', { url: 'https://g.example', key: '  ' }, { fetchImpl, storage });
    expect(missingKey.ok).toBe(false);
    expect(calls).toBe(0);

    const empty = await fetchImageGenModels('openai', { url: 'https://api.example.com', key: 'sk' }, { fetchImpl, storage });
    expect(empty).toEqual({ ok: false, models: [], error: 'empty', message: '未获取到可用模型' });
    expect(storage.getItem('phone_imagegen_models_openai')).toBeNull();

    const httpFail: FetchLike = vi.fn(async () => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      text: async () => 'bad key',
      json: async () => ({}),
    }));
    const http = await fetchImageGenModels('openai', { url: 'https://api.example.com', key: 'sk' }, { fetchImpl: httpFail, storage });
    expect(http.ok).toBe(false);
    expect(http.error).toBe('HTTP 401: bad key');
    expect(http.message).toBe('获取模型失败: HTTP 401: bad key');
    expect(storage.getItem('phone_imagegen_models_openai')).toBeNull();

    const httpNoBody: FetchLike = vi.fn(async () => ({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      text: async () => '',
      json: async () => ({}),
    }));
    const http2 = await fetchImageGenModels('openai', { url: 'https://api.example.com', key: 'sk' }, { fetchImpl: httpNoBody, storage });
    expect(http2.message).toBe('获取模型失败: HTTP 500: Internal Server Error');

    const networkFail: FetchLike = vi.fn(async () => {
      throw new Error('network down');
    });
    const network = await fetchImageGenModels('openai', { url: 'https://api.example.com', key: 'sk' }, { fetchImpl: networkFail, storage });
    expect(network.ok).toBe(false);
    expect(network.message).toBe('获取模型失败: network down');
    expect(network.models).toEqual([]);
  });

  it('saveImageGenModelCache 写 {id,name} 数组，load 回来一致', () => {
    const storage = memoryStorage();
    saveImageGenModelCache('openai', [{ id: 'b', name: 'B' }, { id: 'a', name: 'A' }, 'c', { id: 'b', name: 'dup' }], storage);
    expect(JSON.parse(storage.getItem('phone_imagegen_models_openai')!)).toEqual([
      { id: 'b', name: 'B' },
      { id: 'a', name: 'A' },
      { id: 'c', name: 'c' },
    ]);
    expect(loadImageGenModels('openai', storage)).toEqual([
      { id: 'b', name: 'B' },
      { id: 'a', name: 'A' },
      { id: 'c', name: 'c' },
    ]);
  });
});

/* -------------------------------------------------------------------------- */
/* 纯函数：人物 imageGen 覆盖                                                   */
/* -------------------------------------------------------------------------- */

describe('image-gen-config · 人物提示词读写', () => {
  it('readCharacterImageGen：用户排第一 + 全部联系人；带 state.imageGen 的读出；其余默认；坏 state 不崩', () => {
    const state = makeState();
    const entries = readCharacterImageGen(state);
    expect(entries.map(entry => entry.key)).toEqual(['user', 'contact:c1', 'contact:c2']);
    expect(entries.map(entry => entry.kind)).toEqual(['user', 'contact', 'contact']);
    expect(entries.map(entry => entry.index)).toEqual([-1, 0, 1]);
    expect(entries[0]).toMatchObject({ id: 'user', name: '小手机用户', avatar: 'https://example.test/u.png' });
    expect(entries[0]!.imageGen).toEqual(getDefaultCharacterImageGen());
    expect(entries[1]).toMatchObject({ id: 'c1', name: '林夏', nickname: '夏夏' });
    expect(entries[1]!.imageGen).toEqual(getDefaultCharacterImageGen());
    expect(entries[2]!.imageGen).toEqual({
      traitsOverrideEnabled: true,
      traitsTags: 'short hair, glasses',
      traitsNatural: '短发，戴眼镜',
      referenceImageEnabled: true,
      referenceImage: 'https://example.test/ref.png',
    });

    expect(readCharacterImageGen(null)).toEqual([]);
    expect(readCharacterImageGen({})).toEqual([]);
    expect(readCharacterImageGen({ profile: { contacts: 'oops' } })).toEqual([]);
    expect(
      readCharacterImageGen({
        profile: {
          user: null,
          contacts: [null, 'bad', 42, { id: 'ok', name: '正常角色' }],
        },
      }),
    ).toEqual([
      expect.objectContaining({
        key: 'contact:ok',
        kind: 'contact',
        index: 3,
        name: '正常角色',
        imageGen: getDefaultCharacterImageGen(),
      }),
    ]);
    // id 缺失时用原数组下标生成稳定 key
    expect(readCharacterImageGen({ profile: { user: { name: 'U' }, contacts: [{ name: '无名' }] } }).map(e => e.key)).toEqual([
      'user',
      'contact:#0',
    ]);
  });

  it('旧 phone_data.characters[].imageGen / phone_data.user.imageGen 只读兜底；state 覆盖优先', () => {
    const legacyCharacter = {
      data: {
        extensions: {
          tavern_helper: {
            variables: {
              phone_data: {
                user: {
                  name: '旧用户',
                  imageGen: {
                    traitsOverrideEnabled: true,
                    traitsTags: 'user-legacy',
                    traitsNatural: '',
                    referenceImageEnabled: false,
                    referenceImage: '',
                  },
                },
                characters: [
                  {
                    name: '林夏',
                    imageGen: {
                      traitsOverrideEnabled: true,
                      traitsTags: 'legacy-lin',
                      traitsNatural: '旧版林夏',
                      referenceImageEnabled: true,
                      referenceImage: 'https://example.test/legacy-lin.png',
                    },
                  },
                  { name: '陆沉', imageGen: { traitsTags: 'legacy-lu' } },
                ],
              },
            },
          },
        },
      },
    };
    const legacy = readLegacyImageGenOverrides(legacyCharacter);
    expect(legacy.user).toBeDefined();
    expect(legacy.contacts['林夏']).toBeDefined();
    expect(legacy.contacts['陆沉']).toBeDefined();

    const state = makeState();
    delete state.profile.contacts[0].imageGen;
    delete state.profile.contacts[1].imageGen;
    const entries = readCharacterImageGen(state, legacy);
    expect(entries[0]!.imageGen).toMatchObject({ traitsTags: 'user-legacy', traitsOverrideEnabled: true });
    expect(entries[1]!.imageGen).toMatchObject({
      traitsOverrideEnabled: true,
      traitsTags: 'legacy-lin',
      traitsNatural: '旧版林夏',
      referenceImageEnabled: true,
      referenceImage: 'https://example.test/legacy-lin.png',
    });
    expect(entries[2]!.imageGen).toMatchObject({ traitsTags: 'legacy-lu', traitsOverrideEnabled: false });

    // state 已有 imageGen 时优先于旧数据（c2 带 state 覆盖）
    const withStateOverride = makeState();
    const preferred = readCharacterImageGen(withStateOverride, legacy);
    expect(preferred[2]!.imageGen.traitsTags).toBe('short hair, glasses');

    // 旧 phone_data 为 JSON 字符串也可解析
    const stringified = {
      data: {
        extensions: {
          tavern_helper: {
            variables: {
              phone_data: JSON.stringify({
                user: { imageGen: { traitsTags: 'stringified-user' } },
                characters: [{ name: '林夏', imageGen: { traitsTags: 'stringified-lin' } }],
              }),
            },
          },
        },
      },
    };
    const fromString = readCharacterImageGen({ profile: { user: {}, contacts: [{ id: 'c1', name: '林夏' }] } }, readLegacyImageGenOverrides(stringified));
    expect(fromString[0]!.imageGen.traitsTags).toBe('stringified-user');
    expect(fromString[1]!.imageGen.traitsTags).toBe('stringified-lin');

    expect(readLegacyImageGenOverrides(null)).toEqual({ contacts: {} });
    expect(readLegacyImageGenOverrides({ data: 'bad' })).toEqual({ contacts: {} });
  });

  it('writeCharacterImageGen：写回 user / contacts[i]，归一化并带 updatedAt；找不到返回 false 不抛错', () => {
    const state = makeState();
    const okUser = writeCharacterImageGen(
      state,
      'user',
      {
        traitsOverrideEnabled: true,
        traitsTags: 'long hair',
        traitsNatural: '长发',
        referenceImageEnabled: false,
        referenceImage: '',
      },
      1234,
    );
    expect(okUser).toBe(true);
    expect(state.profile.user.imageGen).toEqual({
      traitsOverrideEnabled: true,
      traitsTags: 'long hair',
      traitsNatural: '长发',
      referenceImageEnabled: false,
      referenceImage: '',
      updatedAt: 1234,
    });

    const okContact = writeCharacterImageGen(
      state,
      'contact:c1',
      {
        traitsOverrideEnabled: false,
        traitsTags: '',
        traitsNatural: '',
        referenceImageEnabled: true,
        referenceImage: 'https://example.test/ref2.png',
        updatedAt: 1,
      },
      5678,
    );
    expect(okContact).toBe(true);
    expect(state.profile.contacts[0].imageGen).toEqual({
      traitsOverrideEnabled: false,
      traitsTags: '',
      traitsNatural: '',
      referenceImageEnabled: true,
      referenceImage: 'https://example.test/ref2.png',
      updatedAt: 5678,
    });
    // c2 不受影响
    expect(state.profile.contacts[1].imageGen.traitsTags).toBe('short hair, glasses');

    const reread = readCharacterImageGen(state);
    expect(reread[0]!.imageGen).toMatchObject({ traitsTags: 'long hair', updatedAt: 1234 });
    expect(reread[1]!.imageGen).toMatchObject({ referenceImage: 'https://example.test/ref2.png', updatedAt: 5678 });

    expect(writeCharacterImageGen(state, 'contact:missing', {})).toBe(false);
    expect(writeCharacterImageGen(state, 'contact:#1', {})).toBe(false);
    expect(writeCharacterImageGen(state, 'bogus', {})).toBe(false);
    expect(writeCharacterImageGen(null, 'user', {})).toBe(false);
    expect(writeCharacterImageGen({}, 'user', {})).toBe(false);
    expect(writeCharacterImageGen({ profile: { user: null } }, 'user', {})).toBe(false);
    // 缺 id 的联系人用 contact:#下标
    const fallbackState = { profile: { contacts: [{ name: '无名' }] } };
    expect(writeCharacterImageGen(fallbackState, 'contact:#0', { traitsTags: 'x' }, 10)).toBe(true);
    expect((fallbackState.profile.contacts[0] as any).imageGen.traitsTags).toBe('x');
    // 兼容直接传联系人 id
    const bareIdState = makeState();
    expect(writeCharacterImageGen(bareIdState, 'c1', { traitsTags: 'bare-id' }, 11)).toBe(true);
    expect(bareIdState.profile.contacts[0].imageGen.traitsTags).toBe('bare-id');
  });

  it('normalizeCharacterImageGen：坏字段回退 / 布尔严格 / updatedAt 可选', () => {
    expect(normalizeCharacterImageGen(null)).toEqual(getDefaultCharacterImageGen());
    expect(
      normalizeCharacterImageGen({
        traitsOverrideEnabled: 'yes',
        traitsTags: 5,
        traitsNatural: '自然',
        referenceImageEnabled: 1,
        referenceImage: null,
        updatedAt: 'nope',
      }),
    ).toEqual({
      traitsOverrideEnabled: false,
      traitsTags: '',
      traitsNatural: '自然',
      referenceImageEnabled: false,
      referenceImage: '',
    });
    expect(normalizeCharacterImageGen({ traitsOverrideEnabled: true, updatedAt: 42 })).toMatchObject({
      traitsOverrideEnabled: true,
      updatedAt: 42,
    });
  });

  it('collectReferenceImages：backgrounds + randomAvatars 去重保序；坏数据回 []', () => {
    const state = makeState();
    expect(collectReferenceImages(state)).toEqual([
      'https://example.test/bg1.jpg',
      'https://example.test/bg2.jpg',
      'https://example.test/av1.png',
    ]);
    expect(collectReferenceImages(null)).toEqual([]);
    expect(collectReferenceImages({ assets: { backgrounds: 'bad', randomAvatars: [1, null, ' ', 'https://a'] } })).toEqual([
      'https://a',
    ]);
  });
});

/* -------------------------------------------------------------------------- */
/* 组件                                                                        */
/* -------------------------------------------------------------------------- */

describe('ImageGenPage.vue · 界面', () => {
  it('根节点与主要 hooks 齐全；默认显示 NovelAI 参数、内置模型与人物选择', async () => {
    const { host, app } = await mountImageGen();
    const root = q(host, 'settings-subpage');
    expect(root).not.toBeNull();
    expect(root!.getAttribute('data-settings-page')).toBe('imagegen');
    expect(q(host, 'imagegen-note')?.textContent).toContain('主剧情仍由酒馆当前模型生成');
    expect(q(host, 'imagegen-note')?.textContent).toContain('不会发起绘图请求');

    for (const hook of [
      'imagegen-format', 'imagegen-compose-mode', 'imagegen-url-primary', 'imagegen-key-primary',
      'imagegen-model-primary', 'imagegen-prefix', 'imagegen-suffix', 'imagegen-negative',
      'imagegen-width', 'imagegen-height', 'imagegen-steps', 'imagegen-cfg', 'imagegen-seed',
      'imagegen-save', 'imagegen-reset', 'imagegen-char-select', 'imagegen-char-traits-enabled',
      'imagegen-char-traits-tags', 'imagegen-char-traits-natural', 'imagegen-char-ref-enabled',
      'imagegen-char-ref-url', 'imagegen-char-save',
    ]) {
      expect(q(host, hook), hook).not.toBeNull();
    }
    for (const hook of [
      'imagegen-fetch-models', 'imagegen-resolution',
      'imagegen-sampler', 'imagegen-scheduler', 'imagegen-uc-preset', 'imagegen-cfg-rescale',
      'imagegen-quality-toggle', 'imagegen-auto-smea', 'imagegen-decrisper', 'imagegen-sm',
      'imagegen-sm-dyn', 'imagegen-variety-boost', 'imagegen-character-reference-enabled',
      'imagegen-character-reference-style-aware', 'imagegen-character-reference-fidelity',
      'imagegen-char-ref-pick', 'imagegen-char-ref-clear', 'imagegen-char-reset', 'imagegen-key-toggle',
    ]) {
      expect(q(host, hook), hook).not.toBeNull();
    }

    expect((q(host, 'imagegen-format') as HTMLSelectElement).value).toBe('novelai');
    expect((q(host, 'imagegen-compose-mode') as HTMLSelectElement).value).toBe('none');
    expect((q(host, 'imagegen-width') as HTMLInputElement).value).toBe('1024');
    expect((q(host, 'imagegen-height') as HTMLInputElement).value).toBe('1024');
    expect((q(host, 'imagegen-steps') as HTMLInputElement).value).toBe('28');
    expect((q(host, 'imagegen-cfg') as HTMLInputElement).value).toBe('5');
    expect((q(host, 'imagegen-seed') as HTMLInputElement).value).toBe('-1');
    expect((q(host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('nai-diffusion-4-5-full');
    expect(host.querySelectorAll('#imagegen-models option')).toHaveLength(8);
    // 默认 NovelAI 不显示比例 / 分辨率字段
    expect(q(host, 'imagegen-aspect-ratio')).toBeNull();
    expect(q(host, 'imagegen-image-size')).toBeNull();
    // 人物：用户 + 2 个联系人
    const charSelect = q(host, 'imagegen-char-select') as HTMLSelectElement;
    expect(Array.from(charSelect.options).map(option => option.value)).toEqual(['user', 'contact:c1', 'contact:c2']);
    expect(charSelect.options[0]!.textContent).toContain('小手机用户（用户）');
    expect(charSelect.options[1]!.textContent).toContain('林夏（夏夏）');
    // 默认选用户，字段为空
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('');
    expect((q(host, 'imagegen-char-traits-enabled') as HTMLInputElement).checked).toBe(false);
    // Key 默认密码框
    expect((q(host, 'imagegen-key-primary') as HTMLInputElement).type).toBe('password');

    app.unmount();
    host.remove();
  });

  it('编辑 NovelAI 配置 → 切换 OpenAI / Gemini → 保存后重挂载仍在', async () => {
    const first = await mountImageGen();
    const host = first.host;

    // 先改 NovelAI 全套
    setValue(q(host, 'imagegen-url-primary'), 'https://image.novelai.net');
    setValue(q(host, 'imagegen-key-primary'), 'pst-test');
    setValue(q(host, 'imagegen-model-primary'), 'nai-diffusion-4-5-curated');
    setValue(q(host, 'imagegen-compose-mode'), 'tags');
    setValue(q(host, 'imagegen-prefix'), 'masterpiece, best quality');
    setValue(q(host, 'imagegen-suffix'), ', detailed');
    setValue(q(host, 'imagegen-negative'), 'lowres, bad hands');
    setValue(q(host, 'imagegen-width'), '832');
    setValue(q(host, 'imagegen-height'), '1216');
    setValue(q(host, 'imagegen-steps'), '35');
    setValue(q(host, 'imagegen-cfg'), '7.5');
    setValue(q(host, 'imagegen-sampler'), 'k_dpmpp_2m');
    setValue(q(host, 'imagegen-scheduler'), 'normal');
    setValue(q(host, 'imagegen-seed'), '12345');
    setValue(q(host, 'imagegen-uc-preset'), '2');
    setChecked(q(host, 'imagegen-auto-smea'), true);
    setValue(q(host, 'imagegen-cfg-rescale'), '0.4');
    setChecked(q(host, 'imagegen-quality-toggle'), false);
    setChecked(q(host, 'imagegen-sm'), true);
    await nextTick();

    q(host, 'imagegen-save')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('绘图配置已保存');

    let raw = JSON.parse(localStorage.getItem('phone_novelai_config')!) as Record<string, any>;
    expect(raw.apiFormat).toBe('novelai');
    expect(raw.promptComposeMode).toBe('tags');
    expect(raw.novelai).toMatchObject({
      url: 'https://image.novelai.net',
      key: 'pst-test',
      model: 'nai-diffusion-4-5-curated',
      promptPrefix: 'masterpiece, best quality',
      promptSuffix: ', detailed',
      negativePrompt: 'lowres, bad hands',
      width: 832,
      height: 1216,
      steps: 35,
      cfg: 7.5,
      sampler: 'k_dpmpp_2m',
      scheduler: 'normal',
      seed: 12345,
      ucPreset: 2,
      autoSmea: true,
      cfgRescale: 0.4,
      qualityToggle: false,
      sm: true,
    });

    // 切 OpenAI 兼容
    setValue(q(host, 'imagegen-format'), 'openai');
    await nextTick();
    expect(q(host, 'imagegen-negative')).toBeNull();
    expect(q(host, 'imagegen-aspect-ratio')).not.toBeNull();
    setValue(q(host, 'imagegen-url-primary'), 'https://api.openai.example');
    setValue(q(host, 'imagegen-key-primary'), 'sk-img');
    setValue(q(host, 'imagegen-model-primary'), 'gpt-image-1');
    setValue(q(host, 'imagegen-prefix'), 'photo');
    setValue(q(host, 'imagegen-aspect-ratio'), '16:9');
    await nextTick();
    q(host, 'imagegen-save')!.click();
    await nextTick();
    raw = JSON.parse(localStorage.getItem('phone_novelai_config')!) as Record<string, any>;
    expect(raw.apiFormat).toBe('openai');
    // 另一格式的配置保留
    expect(raw.novelai.url).toBe('https://image.novelai.net');
    expect(raw.novelai.width).toBe(832);
    expect(raw.openai).toMatchObject({
      url: 'https://api.openai.example',
      key: 'sk-img',
      model: 'gpt-image-1',
      promptPrefix: 'photo',
      promptSuffix: '',
      aspectRatio: '16:9',
    });

    // 切 Gemini 原生
    setValue(q(host, 'imagegen-format'), 'gemini');
    await nextTick();
    expect(q(host, 'imagegen-image-size')).not.toBeNull();
    setValue(q(host, 'imagegen-url-primary'), 'https://gemini.example');
    setValue(q(host, 'imagegen-key-primary'), 'AIza-test');
    setValue(q(host, 'imagegen-model-primary'), 'gemini-2.5-flash-image');
    setValue(q(host, 'imagegen-aspect-ratio'), '4:3');
    setValue(q(host, 'imagegen-image-size'), '2K');
    await nextTick();
    q(host, 'imagegen-save')!.click();
    await nextTick();

    first.app.unmount();
    first.host.remove();

    // 重挂载：仍是 Gemini，值还在
    const second = await mountImageGen();
    expect((q(second.host, 'imagegen-format') as HTMLSelectElement).value).toBe('gemini');
    expect((q(second.host, 'imagegen-compose-mode') as HTMLSelectElement).value).toBe('tags');
    expect((q(second.host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://gemini.example');
    expect((q(second.host, 'imagegen-key-primary') as HTMLInputElement).value).toBe('AIza-test');
    expect((q(second.host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('gemini-2.5-flash-image');
    expect((q(second.host, 'imagegen-aspect-ratio') as HTMLSelectElement).value).toBe('4:3');
    expect((q(second.host, 'imagegen-image-size') as HTMLSelectElement).value).toBe('2K');
    expect((q(second.host, 'imagegen-key-primary') as HTMLInputElement).type).toBe('password');

    // 切回 NovelAI / OpenAI：各自配置都在
    setValue(q(second.host, 'imagegen-format'), 'novelai');
    await nextTick();
    expect((q(second.host, 'imagegen-width') as HTMLInputElement).value).toBe('832');
    expect((q(second.host, 'imagegen-height') as HTMLInputElement).value).toBe('1216');
    expect((q(second.host, 'imagegen-negative') as HTMLTextAreaElement).value).toBe('lowres, bad hands');
    expect((q(second.host, 'imagegen-sampler') as HTMLSelectElement).value).toBe('k_dpmpp_2m');
    expect((q(second.host, 'imagegen-uc-preset') as HTMLSelectElement).value).toBe('2');
    expect((q(second.host, 'imagegen-auto-smea') as HTMLInputElement).checked).toBe(true);
    expect((q(second.host, 'imagegen-quality-toggle') as HTMLInputElement).checked).toBe(false);
    expect((q(second.host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://image.novelai.net');

    setValue(q(second.host, 'imagegen-format'), 'openai');
    await nextTick();
    expect((q(second.host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://api.openai.example');
    expect((q(second.host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('gpt-image-1');
    expect((q(second.host, 'imagegen-aspect-ratio') as HTMLSelectElement).value).toBe('16:9');

    second.app.unmount();
    second.host.remove();
  });

  it('恢复默认参数（保留 URL/Key/模型）只改表单；点保存后重挂载为默认值', async () => {
    const { host, app } = await mountImageGen();
    setValue(q(host, 'imagegen-url-primary'), 'https://image.novelai.net');
    setValue(q(host, 'imagegen-key-primary'), 'pst-keep');
    setValue(q(host, 'imagegen-model-primary'), 'nai-diffusion-4-5-curated');
    setValue(q(host, 'imagegen-compose-mode'), 'natural');
    setValue(q(host, 'imagegen-prefix'), 'custom prefix');
    setValue(q(host, 'imagegen-width'), '512');
    setValue(q(host, 'imagegen-height'), '768');
    setValue(q(host, 'imagegen-steps'), '10');
    setValue(q(host, 'imagegen-cfg'), '9');
    setValue(q(host, 'imagegen-seed'), '42');
    setValue(q(host, 'imagegen-negative'), 'bad');
    setChecked(q(host, 'imagegen-auto-smea'), true);
    await nextTick();
    q(host, 'imagegen-save')!.click();
    await nextTick();
    expect(JSON.parse(localStorage.getItem('phone_novelai_config')!).novelai.width).toBe(512);

    q(host, 'imagegen-reset')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('已恢复默认参数');
    // 参数回默认
    expect((q(host, 'imagegen-width') as HTMLInputElement).value).toBe('1024');
    expect((q(host, 'imagegen-height') as HTMLInputElement).value).toBe('1024');
    expect((q(host, 'imagegen-steps') as HTMLInputElement).value).toBe('28');
    expect((q(host, 'imagegen-cfg') as HTMLInputElement).value).toBe('5');
    expect((q(host, 'imagegen-seed') as HTMLInputElement).value).toBe('-1');
    expect((q(host, 'imagegen-negative') as HTMLTextAreaElement).value).toBe('');
    expect((q(host, 'imagegen-prefix') as HTMLTextAreaElement).value).toBe('');
    expect((q(host, 'imagegen-auto-smea') as HTMLInputElement).checked).toBe(false);
    expect((q(host, 'imagegen-width') as HTMLInputElement).value).toBe('1024');
    // 保留项
    expect((q(host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://image.novelai.net');
    expect((q(host, 'imagegen-key-primary') as HTMLInputElement).value).toBe('pst-keep');
    expect((q(host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('nai-diffusion-4-5-curated');
    expect((q(host, 'imagegen-compose-mode') as HTMLSelectElement).value).toBe('natural');
    // 未保存：存储仍是旧值
    const stored = JSON.parse(localStorage.getItem('phone_novelai_config')!) as Record<string, any>;
    expect(stored.novelai.width).toBe(512);
    expect(stored.novelai.steps).toBe(10);
    // 保存后重挂载
    q(host, 'imagegen-save')!.click();
    await nextTick();
    app.unmount();
    host.remove();

    const again = await mountImageGen();
    expect((q(again.host, 'imagegen-width') as HTMLInputElement).value).toBe('1024');
    expect((q(again.host, 'imagegen-height') as HTMLInputElement).value).toBe('1024');
    expect((q(again.host, 'imagegen-steps') as HTMLInputElement).value).toBe('28');
    expect((q(again.host, 'imagegen-cfg') as HTMLInputElement).value).toBe('5');
    expect((q(again.host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://image.novelai.net');
    expect((q(again.host, 'imagegen-key-primary') as HTMLInputElement).value).toBe('pst-keep');
    expect((q(again.host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('nai-diffusion-4-5-curated');
    expect((q(again.host, 'imagegen-compose-mode') as HTMLSelectElement).value).toBe('natural');
    again.app.unmount();
    again.host.remove();
  });

  it('刷新模型列表：NovelAI 只提示内置；缺 URL/Key 提示；OpenAI mock 成功后更新 datalist 与缓存', async () => {
    const fetchSpy = vi.fn(async (_input: string, _init?: { method?: string; headers?: Record<string, string> }) =>
      okJson({ data: [{ id: 'gpt-image-1' }, { id: 'dall-e-3' }] }),
    );
    vi.stubGlobal('fetch', fetchSpy);

    const first = await mountImageGen();
    const host = first.host;

    // NovelAI：不联网，提示内置
    q(host, 'imagegen-fetch-models')!.click();
    await flush();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(q(host, 'settings-notice')?.textContent).toContain('NovelAI 已关闭在线获取模型功能');

    // 切 OpenAI：缺 URL/Key → 提示、不发请求
    setValue(q(host, 'imagegen-format'), 'openai');
    await nextTick();
    q(host, 'imagegen-fetch-models')!.click();
    await flush();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(q(host, 'settings-notice')?.textContent).toContain('请先填写 URL 和 Key');

    setValue(q(host, 'imagegen-url-primary'), 'https://api.openai.example');
    setValue(q(host, 'imagegen-key-primary'), 'sk-img');
    q(host, 'imagegen-fetch-models')!.click();
    await flush();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]![0]).toBe('https://api.openai.example/v1/models');
    expect(fetchSpy.mock.calls[0]![1]?.headers?.Authorization).toBe('Bearer sk-img');
    expect(q(host, 'settings-notice')?.textContent).toContain('成功获取 2 个模型');
    expect(host.querySelectorAll('#imagegen-models option')).toHaveLength(2);
    expect(JSON.parse(localStorage.getItem('phone_imagegen_models_openai')!)).toEqual([
      { id: 'dall-e-3', name: 'dall-e-3' },
      { id: 'gpt-image-1', name: 'gpt-image-1' },
    ]);

    // 选模型并保存
    setValue(q(host, 'imagegen-model-primary'), 'gpt-image-1');
    await nextTick();
    q(host, 'imagegen-save')!.click();
    await nextTick();
    first.app.unmount();
    first.host.remove();

    // 重挂载：OpenAI 格式与缓存模型列表仍在
    const again = await mountImageGen();
    expect((q(again.host, 'imagegen-format') as HTMLSelectElement).value).toBe('openai');
    expect(again.host.querySelectorAll('#imagegen-models option')).toHaveLength(2);
    expect((q(again.host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('gpt-image-1');
    again.app.unmount();
    again.host.remove();
  });

  it('人物提示词：编辑联系人 / 用户并保存 → 写回 state + scheduleSave；重挂载后仍在；c2 既有覆盖保留', async () => {
    const { host, app } = await mountImageGen();

    const select = q(host, 'imagegen-char-select') as HTMLSelectElement;
    select.value = 'contact:c1';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('');

    setChecked(q(host, 'imagegen-char-traits-enabled'), true);
    setValue(q(host, 'imagegen-char-traits-tags'), 'long hair, blue eyes');
    setValue(q(host, 'imagegen-char-traits-natural'), '蓝色长发，蓝色眼睛');
    setChecked(q(host, 'imagegen-char-ref-enabled'), true);
    setValue(q(host, 'imagegen-char-ref-url'), 'https://example.test/c1-ref.png');
    await nextTick();
    expect(q(host, 'settings-notice')).toBeNull();

    q(host, 'imagegen-char-save')!.click();
    await nextTick();
    expect(harness.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存「林夏」的人物提示词');
    expect(harness.appState.profile.contacts[0].imageGen).toMatchObject({
      traitsOverrideEnabled: true,
      traitsTags: 'long hair, blue eyes',
      traitsNatural: '蓝色长发，蓝色眼睛',
      referenceImageEnabled: true,
      referenceImage: 'https://example.test/c1-ref.png',
    });
    expect(typeof harness.appState.profile.contacts[0].imageGen.updatedAt).toBe('number');

    // 切到用户并保存
    const selectForUser = q(host, 'imagegen-char-select') as HTMLSelectElement;
    selectForUser.value = 'user';
    selectForUser.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    setChecked(q(host, 'imagegen-char-traits-enabled'), true);
    setValue(q(host, 'imagegen-char-traits-tags'), 'user, short hair');
    q(host, 'imagegen-char-save')!.click();
    await nextTick();
    expect(harness.saves).toBe(2);
    expect(harness.appState.profile.user.imageGen).toMatchObject({
      traitsOverrideEnabled: true,
      traitsTags: 'user, short hair',
    });
    // c2 既有覆盖没被改动
    expect(harness.appState.profile.contacts[1].imageGen.traitsTags).toBe('short hair, glasses');

    app.unmount();
    host.remove();

    // 重挂载：联系人覆盖仍在
    const again = await mountImageGen();
    const select2 = q(again.host, 'imagegen-char-select') as HTMLSelectElement;
    select2.value = 'contact:c1';
    select2.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(again.host, 'imagegen-char-traits-enabled') as HTMLInputElement).checked).toBe(true);
    expect((q(again.host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('long hair, blue eyes');
    expect((q(again.host, 'imagegen-char-traits-natural') as HTMLTextAreaElement).value).toBe('蓝色长发，蓝色眼睛');
    expect((q(again.host, 'imagegen-char-ref-enabled') as HTMLInputElement).checked).toBe(true);
    expect((q(again.host, 'imagegen-char-ref-url') as HTMLInputElement).value).toBe('https://example.test/c1-ref.png');
    expect(again.host.querySelector('.imagegen-badge--ref')).not.toBeNull();

    // c2 既有覆盖挂载后能读出
    select2.value = 'contact:c2';
    select2.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(again.host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('short hair, glasses');
    expect((q(again.host, 'imagegen-char-ref-url') as HTMLInputElement).value).toBe('https://example.test/ref.png');
    expect((q(again.host, 'imagegen-char-traits-enabled') as HTMLInputElement).checked).toBe(true);

    again.app.unmount();
    again.host.remove();
  });

  it('参考图：从 assets 选择会填入 URL 并勾选启用，保存后写回；清除后保存为空', async () => {
    const { host, app } = await mountImageGen();
    const select = q(host, 'imagegen-char-select') as HTMLSelectElement;
    select.value = 'contact:c1';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();

    const pick = q(host, 'imagegen-char-ref-pick') as HTMLSelectElement;
    expect(Array.from(pick.options).map(option => option.value)).toEqual([
      '',
      'https://example.test/bg1.jpg',
      'https://example.test/bg2.jpg',
      'https://example.test/av1.png',
    ]);
    pick.value = 'https://example.test/bg2.jpg';
    pick.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(host, 'imagegen-char-ref-url') as HTMLInputElement).value).toBe('https://example.test/bg2.jpg');
    expect((q(host, 'imagegen-char-ref-enabled') as HTMLInputElement).checked).toBe(true);

    q(host, 'imagegen-char-save')!.click();
    await nextTick();
    expect(harness.saves).toBe(1);
    expect(harness.appState.profile.contacts[0].imageGen).toMatchObject({
      referenceImageEnabled: true,
      referenceImage: 'https://example.test/bg2.jpg',
    });
    // 预览出现
    expect(host.querySelector('.imagegen-ref-preview img')).not.toBeNull();

    // 清除参考图（仅草稿）→ 保存
    q(host, 'imagegen-char-ref-clear')!.click();
    await nextTick();
    expect((q(host, 'imagegen-char-ref-url') as HTMLInputElement).value).toBe('');
    // 未保存：state 里还在
    expect(harness.appState.profile.contacts[0].imageGen.referenceImage).toBe('https://example.test/bg2.jpg');
    q(host, 'imagegen-char-save')!.click();
    await nextTick();
    expect(harness.appState.profile.contacts[0].imageGen.referenceImage).toBe('');
    expect(harness.appState.profile.contacts[0].imageGen.referenceImageEnabled).toBe(true);

    app.unmount();
    host.remove();
  });

  it('重置当前人物（未保存）→ 保存后覆盖清空，重挂载仍在', async () => {
    const { host, app } = await mountImageGen();
    const select = q(host, 'imagegen-char-select') as HTMLSelectElement;
    select.value = 'contact:c2';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('short hair, glasses');

    q(host, 'imagegen-char-reset')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('已重置当前人物提示词');
    expect((q(host, 'imagegen-char-traits-enabled') as HTMLInputElement).checked).toBe(false);
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('');
    expect((q(host, 'imagegen-char-traits-natural') as HTMLTextAreaElement).value).toBe('');
    expect((q(host, 'imagegen-char-ref-enabled') as HTMLInputElement).checked).toBe(false);
    expect((q(host, 'imagegen-char-ref-url') as HTMLInputElement).value).toBe('');
    // 未保存：state 里还是旧值
    expect(harness.appState.profile.contacts[1].imageGen.traitsTags).toBe('short hair, glasses');

    q(host, 'imagegen-char-save')!.click();
    await nextTick();
    expect(harness.saves).toBe(1);
    expect(harness.appState.profile.contacts[1].imageGen).toMatchObject({
      traitsOverrideEnabled: false,
      traitsTags: '',
      traitsNatural: '',
      referenceImageEnabled: false,
      referenceImage: '',
    });
    app.unmount();
    host.remove();

    const again = await mountImageGen();
    const select2 = q(again.host, 'imagegen-char-select') as HTMLSelectElement;
    select2.value = 'contact:c2';
    select2.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(again.host, 'imagegen-char-traits-enabled') as HTMLInputElement).checked).toBe(false);
    expect((q(again.host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('');
    again.app.unmount();
    again.host.remove();
  });

  it('旧 phone_data.imageGen 在 state 缺失时能读出来；保存后写回 state 并 scheduleSave', async () => {
    const state = makeState();
    delete state.profile.contacts[0].imageGen;
    delete state.profile.contacts[1].imageGen;
    delete state.profile.user.imageGen;
    harness.appState = state;
    harness.character = {
      data: {
        extensions: {
          tavern_helper: {
            variables: {
              phone_data: {
                user: {
                  imageGen: {
                    traitsOverrideEnabled: false,
                    traitsTags: 'legacy-user',
                    traitsNatural: '',
                    referenceImageEnabled: false,
                    referenceImage: '',
                  },
                },
                characters: [
                  {
                    name: '林夏',
                    imageGen: {
                      traitsOverrideEnabled: true,
                      traitsTags: 'legacy-lin',
                      traitsNatural: '旧版林夏',
                      referenceImageEnabled: true,
                      referenceImage: 'https://example.test/legacy-lin.png',
                    },
                  },
                  {
                    name: '陆沉',
                    imageGen: {
                      traitsOverrideEnabled: false,
                      traitsTags: 'legacy-lu',
                      traitsNatural: '',
                      referenceImageEnabled: false,
                      referenceImage: '',
                    },
                  },
                ],
              },
            },
          },
        },
      },
    };

    const { host, app } = await mountImageGen();
    // 默认选中用户：读旧版 user.imageGen
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('legacy-user');

    const select = q(host, 'imagegen-char-select') as HTMLSelectElement;
    select.value = 'contact:c1';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('legacy-lin');
    expect((q(host, 'imagegen-char-traits-enabled') as HTMLInputElement).checked).toBe(true);
    expect((q(host, 'imagegen-char-ref-enabled') as HTMLInputElement).checked).toBe(true);

    setValue(q(host, 'imagegen-char-traits-tags'), 'legacy-lin, updated');
    q(host, 'imagegen-char-save')!.click();
    await nextTick();
    expect(harness.saves).toBe(1);
    expect(harness.appState.profile.contacts[0].imageGen).toMatchObject({
      traitsOverrideEnabled: true,
      traitsTags: 'legacy-lin, updated',
      traitsNatural: '旧版林夏',
      referenceImageEnabled: true,
      referenceImage: 'https://example.test/legacy-lin.png',
    });

    // 另一个人物仍可读取旧数据兜底
    const select2 = q(host, 'imagegen-char-select') as HTMLSelectElement;
    select2.value = 'contact:c2';
    select2.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((q(host, 'imagegen-char-traits-tags') as HTMLTextAreaElement).value).toBe('legacy-lu');

    app.unmount();
    host.remove();
  });

  it('角色卡未就绪 / 坏数据：人物区显示空态，配置仍可保存，不崩溃', async () => {
    harness.appState = null;
    const first = await mountImageGen();
    expect(q(first.host, 'imagegen-char-empty')).not.toBeNull();
    expect(q(first.host, 'imagegen-char-select')).toBeNull();
    expect((q(first.host, 'imagegen-width') as HTMLInputElement).value).toBe('1024');
    setValue(q(first.host, 'imagegen-url-primary'), 'https://image.novelai.net');
    q(first.host, 'imagegen-save')!.click();
    await nextTick();
    expect(q(first.host, 'settings-notice')?.textContent).toContain('绘图配置已保存');
    first.app.unmount();
    first.host.remove();

    harness.appState = {
      profile: { user: null, contacts: 'oops' },
      assets: { backgrounds: 'bad', randomAvatars: [1, null, 'https://example.test/only.png'] },
    };
    const second = await mountImageGen();
    expect(q(second.host, 'imagegen-char-empty')).not.toBeNull();
    expect(q(second.host, 'imagegen-char-select')).toBeNull();
    second.app.unmount();
    second.host.remove();

    // 保存过配置后，坏人物 state 不影响配置重载
    const third = await mountImageGen();
    expect((q(third.host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://image.novelai.net');
    third.app.unmount();
    third.host.remove();
  });

  it('Key 显隐、格式切换不丢未保存的各格式参数（草稿级）', async () => {
    const { host, app } = await mountImageGen();
    expect((q(host, 'imagegen-key-primary') as HTMLInputElement).type).toBe('password');
    q(host, 'imagegen-key-toggle')!.click();
    await nextTick();
    expect((q(host, 'imagegen-key-primary') as HTMLInputElement).type).toBe('text');
    q(host, 'imagegen-key-toggle')!.click();
    await nextTick();
    expect((q(host, 'imagegen-key-primary') as HTMLInputElement).type).toBe('password');

    // openai 写字段 → 切 gemini 写字段 → 切回 openai 草稿还在
    setValue(q(host, 'imagegen-format'), 'openai');
    await nextTick();
    setValue(q(host, 'imagegen-url-primary'), 'https://oa.example');
    setValue(q(host, 'imagegen-model-primary'), 'gpt-image-1');
    setValue(q(host, 'imagegen-format'), 'gemini');
    await nextTick();
    setValue(q(host, 'imagegen-url-primary'), 'https://gm.example');
    setValue(q(host, 'imagegen-image-size'), '4K');
    setValue(q(host, 'imagegen-format'), 'openai');
    await nextTick();
    expect((q(host, 'imagegen-url-primary') as HTMLInputElement).value).toBe('https://oa.example');
    expect((q(host, 'imagegen-model-primary') as HTMLInputElement).value).toBe('gpt-image-1');

    app.unmount();
    host.remove();
  });
});
