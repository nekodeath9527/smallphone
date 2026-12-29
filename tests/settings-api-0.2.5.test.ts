import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import ApiPage from '../src/modules/settings/ui/ApiPage.vue';
import {
  API_CONFIG_KEY,
  API_MODEL_CACHE_KEYS,
  API_VIEW_KEYS,
  buildModelsUrl,
  fetchModels,
  getDefaultApiConfig,
  hasStorageAvailable,
  loadApiConfig,
  loadApiModelCache,
  normalizeApiConfig,
  parseModelList,
  saveApiConfig,
  saveApiModelCache,
  type ApiConfig,
  type FetchLike,
  type FetchResponseLike,
  type StorageLike,
} from '../src/modules/settings/api-config';

/**
 * API 配置（0.2.5）：旧键兼容 / 归一化 / 模型获取 / 主副切换 / 保存重载。
 * 旧版基准：_work/legacy-pretty-clean.mjs 49772–51415。
 */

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

function makeProfile(overrides: Partial<ApiConfig['primary']> = {}): ApiConfig['primary'] {
  return {
    url: 'https://api.example.com',
    key: 'sk-test',
    model: '',
    apiFormat: 'openai',
    streaming: false,
    temperature: 1,
    ...overrides,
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

async function mountApi(): Promise<{ host: HTMLDivElement; app: ReturnType<typeof createApp> }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(ApiPage);
  app.mount(host);
  await nextTick();
  await nextTick();
  return { host, app };
}

beforeEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

/* -------------------------------------------------------------------------- */
/* 纯函数                                                                      */
/* -------------------------------------------------------------------------- */

describe('api-config · 默认值与归一化', () => {
  it('默认 v2 配置：20 个视图全为主 API、温度 1、OpenAI 格式、副 API 关闭', () => {
    const config = getDefaultApiConfig();
    expect(config.version).toBe(2);
    expect(config.enableSecondApi).toBe(false);
    expect(config.primary).toEqual({
      url: '',
      key: '',
      model: '',
      apiFormat: 'openai',
      streaming: false,
      temperature: 1,
    });
    expect(config.secondary).toEqual(config.primary);
    expect(API_VIEW_KEYS).toHaveLength(20);
    expect(Object.keys(config.viewApiMap)).toHaveLength(20);
    for (const key of API_VIEW_KEYS) expect(config.viewApiMap[key]).toBe('primary');
    expect(normalizeApiConfig(undefined)).toEqual(config);
    expect(normalizeApiConfig(null)).toEqual(config);
  });

  it('旧版 v1 顶层形状（没有 primary 字段）→ 当作主 API 配置，副 API 与视图为默认', () => {
    const config = normalizeApiConfig({
      url: 'https://old.example.com/v1',
      key: 'sk-old',
      model: 'old-model',
      apiFormat: 'gemini',
      streaming: true,
      temperature: 0.7,
    });
    expect(config.version).toBe(2);
    expect(config.enableSecondApi).toBe(false);
    expect(config.primary).toEqual({
      url: 'https://old.example.com/v1',
      key: 'sk-old',
      model: 'old-model',
      apiFormat: 'gemini',
      streaming: true,
      temperature: 0.7,
    });
    expect(config.secondary).toEqual(getDefaultApiConfig().secondary);
    expect(config.viewApiMap.forum).toBe('primary');
  });

  it('v2 坏字段容错：类型错误回退 / 温度夹到 0–2 / 未知视图丢弃 / 缺视图补 primary', () => {
    const config = normalizeApiConfig({
      version: 2,
      enableSecondApi: 1,
      primary: {
        url: 123,
        key: 'k',
        model: null,
        apiFormat: 'nope',
        streaming: 'yes',
        temperature: 9,
      },
      secondary: {
        url: 'https://secondary.example.com',
        key: 'sk-secondary',
        model: 'm2',
        apiFormat: 'gemini',
        streaming: true,
        temperature: -3,
      },
      viewApiMap: {
        forum: 'secondary',
        live: 'weird',
        unknownView: 'secondary',
      },
    });
    expect(config.primary).toEqual({
      url: '',
      key: 'k',
      model: '',
      apiFormat: 'openai',
      streaming: false,
      temperature: 2,
    });
    expect(config.secondary.temperature).toBe(0);
    expect(config.secondary.streaming).toBe(true);
    expect(config.enableSecondApi).toBe(true);
    expect(config.viewApiMap.forum).toBe('secondary');
    expect(config.viewApiMap.live).toBe('primary');
    expect(config.viewApiMap.camera).toBe('primary');
    expect((config.viewApiMap as Record<string, unknown>).unknownView).toBeUndefined();
    expect(Object.keys(config.viewApiMap)).toHaveLength(20);
    expect(normalizeApiConfig({ primary: { temperature: 1.5 } }).primary.temperature).toBe(1.5);
    expect(normalizeApiConfig({ primary: { temperature: Number.NaN } }).primary.temperature).toBe(1);
  });
});

describe('api-config · 旧 localStorage 键与保存重载', () => {
  it('读取旧键 phone_api_config（v2）与旧模型缓存 phone_api_models*', () => {
    const storage = memoryStorage();
    storage.setItem(
      'phone_api_config',
      JSON.stringify({
        version: 2,
        enableSecondApi: true,
        primary: { url: 'https://p.example', key: 'pk', model: 'pm', apiFormat: 'openai', streaming: true, temperature: 1.3 },
        secondary: { url: 'https://s.example', key: 'sk', model: 'sm', apiFormat: 'gemini', streaming: false, temperature: 0.4 },
        viewApiMap: { privateChat: 'secondary', forum: 'secondary', data: 'primary' },
      }),
    );
    storage.setItem('phone_api_models', JSON.stringify(['z-model', 'a-model']));
    storage.setItem('phone_api_models_secondary', JSON.stringify(['s-model']));

    const config = loadApiConfig(storage);
    expect(config.enableSecondApi).toBe(true);
    expect(config.primary).toMatchObject({ url: 'https://p.example', key: 'pk', model: 'pm', temperature: 1.3, streaming: true });
    expect(config.secondary).toMatchObject({ url: 'https://s.example', apiFormat: 'gemini', temperature: 0.4 });
    expect(config.viewApiMap).toMatchObject({ privateChat: 'secondary', forum: 'secondary', data: 'primary', camera: 'primary' });
    expect(loadApiModelCache('primary', storage)).toEqual(['z-model', 'a-model']);
    expect(loadApiModelCache('secondary', storage)).toEqual(['s-model']);
    expect(loadApiModelCache('primary', null)).toEqual([]);
  });

  it('旧缓存容错：字符串数组 / {id,name} 对象、坏 JSON、坏 config', () => {
    const storage = memoryStorage();
    storage.setItem('phone_api_models', JSON.stringify(['a', '', { id: 'b' }, { name: 'c' }, { id: 'a' }]));
    expect(loadApiModelCache('primary', storage)).toEqual(['a', 'b', 'c']);

    storage.setItem('phone_api_config', '{broken json');
    storage.setItem('phone_api_models', 'not-json');
    expect(loadApiConfig(storage)).toEqual(getDefaultApiConfig());
    expect(loadApiModelCache('primary', storage)).toEqual([]);
    expect(loadApiConfig(null)).toEqual(getDefaultApiConfig());
  });

  it('saveApiConfig 写回旧键：结构 version=2，重新 load 仍在；坏配置保存前归一化', () => {
    const storage = memoryStorage();
    const input = normalizeApiConfig({
      version: 2,
      enableSecondApi: true,
      primary: makeProfile({ url: 'https://p.example', key: 'pk', model: 'pm', streaming: true, temperature: 1.6 }),
      secondary: makeProfile({ url: 'https://s.example', key: 'sk', model: 'sm', apiFormat: 'gemini', temperature: 0.2 }),
      viewApiMap: { forum: 'secondary', camera: 'primary' } as never,
    });
    const saved = saveApiConfig(input, storage);
    const raw = JSON.parse(storage.getItem(API_CONFIG_KEY)!) as Record<string, unknown>;
    expect(raw.version).toBe(2);
    expect(raw.enableSecondApi).toBe(true);
    expect(raw.viewApiMap).toMatchObject({ forum: 'secondary', camera: 'primary' });
    expect(Object.keys(raw.viewApiMap as Record<string, unknown>)).toHaveLength(20);
    expect(loadApiConfig(storage)).toEqual(saved);
    expect(saved).toEqual(input);

    // 保存脏数据 → 写入前归一化
    const dirty = saveApiConfig({ primary: { url: 'https://dirty', temperature: 99, streaming: 'x' } }, storage);
    expect(dirty.primary.url).toBe('https://dirty');
    expect(dirty.primary.temperature).toBe(2);
    expect(dirty.primary.streaming).toBe(false);
    expect(dirty.secondary).toEqual(getDefaultApiConfig().secondary);
    expect(loadApiConfig(storage)).toEqual(dirty);
  });

  it('存储不可写：hasStorageAvailable=false，save 不抛错，load 回退默认', () => {
    const broken: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
      removeItem: () => {
        throw new Error('QuotaExceeded');
      },
    };
    const storage = memoryStorage();
    expect(hasStorageAvailable(storage)).toBe(true);
    expect(hasStorageAvailable(broken)).toBe(false);
    expect(hasStorageAvailable(null)).toBe(false);
    const config = getDefaultApiConfig();
    expect(saveApiConfig(config, broken)).toEqual(config);
    expect(loadApiConfig(broken)).toEqual(getDefaultApiConfig());
  });

  it('saveApiModelCache 只接受字符串模型并去重', () => {
    const storage = memoryStorage();
    saveApiModelCache('primary', ['b', 'a', 'a', '', 'c'], storage);
    expect(JSON.parse(storage.getItem(API_MODEL_CACHE_KEYS.primary)!)).toEqual(['b', 'a', 'c']);
    expect(loadApiModelCache('primary', storage)).toEqual(['b', 'a', 'c']);
  });
});

describe('api-config · URL 规范化与响应解析', () => {
  it('OpenAI：补 /v1/models、复用既有版本段、/chat/completions 与 /models 处理', () => {
    const openai = (url: string) => buildModelsUrl({ url, key: 'sk-k', apiFormat: 'openai' });
    expect(openai('https://api.example.com')).toBe('https://api.example.com/v1/models');
    expect(openai('https://api.example.com/')).toBe('https://api.example.com/v1/models');
    expect(openai('https://api.example.com/v1')).toBe('https://api.example.com/v1/models');
    expect(openai('https://api.example.com/v1/')).toBe('https://api.example.com/v1/models');
    expect(openai('https://api.example.com/v1/chat/completions')).toBe('https://api.example.com/v1/models');
    expect(openai('https://api.example.com/v1/models')).toBe('https://api.example.com/v1/models');
    expect(openai('https://proxy.example.com/openai/v2')).toBe('https://proxy.example.com/openai/v2/models');
    expect(openai('https://proxy.example.com/custom')).toBe('https://proxy.example.com/custom/v1/models');
    expect(openai('')).toBe('/v1/models');
  });

  it('Gemini：补 /v1beta/models 并把 key 放查询参数（特殊字符会编码）', () => {
    const gemini = (url: string, key = 'AIza-test') => buildModelsUrl({ url, key, apiFormat: 'gemini' });
    expect(gemini('https://generativelanguage.googleapis.com')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models?key=AIza-test',
    );
    expect(gemini('https://generativelanguage.googleapis.com/')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models?key=AIza-test',
    );
    expect(gemini('https://generativelanguage.googleapis.com/v1beta')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models?key=AIza-test',
    );
    expect(gemini('https://generativelanguage.googleapis.com/v1beta/models')).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models?key=AIza-test',
    );
    expect(gemini('https://proxy.example.com/models')).toBe('https://proxy.example.com/v1beta/models?key=AIza-test');
    expect(gemini('https://proxy.example.com/v1beta/models', 'a b+c')).toBe(
      'https://proxy.example.com/v1beta/models?key=a+b%2Bc',
    );
    expect(gemini('')).toBe('/v1beta/models?key=AIza-test');
  });

  it('parseModelList：data[].id、models[].name、顶层数组；排序、去重、坏数据回 []', () => {
    expect(parseModelList({ data: [{ id: 'gpt-4o' }, { id: 'gpt-4o-mini' }, { id: 'a' }, { id: 'a' }] })).toEqual([
      'a',
      'gpt-4o',
      'gpt-4o-mini',
    ]);
    // API 配置沿用旧版：Gemini 的 name 原样保留（不剥 models/），交给用户选择
    expect(parseModelList({ models: [{ name: 'models/gemini-2.5-pro' }, { name: 'models/gemini-2.5-flash' }] })).toEqual([
      'models/gemini-2.5-flash',
      'models/gemini-2.5-pro',
    ]);
    expect(parseModelList(['zeta', 'alpha', 'zeta'])).toEqual(['alpha', 'zeta']);
    expect(parseModelList([{ id: 'x' }, { name: 'y' }])).toEqual(['x', 'y']);
    expect(parseModelList(null)).toEqual([]);
    expect(parseModelList({})).toEqual([]);
    expect(parseModelList({ data: [{ foo: 'bar' }, null] })).toEqual([]);
    expect(parseModelList('text')).toEqual([]);
  });
});

describe('api-config · fetchModels（mock fetch）', () => {
  it('成功：OpenAI GET /v1/models、Bearer 头、排序并写入主/副缓存', async () => {
    const storage = memoryStorage();
    const calls: Array<{ url: string; init?: { method?: string; headers?: Record<string, string> } }> = [];
    const fetchImpl: FetchLike = vi.fn(async (url, init) => {
      calls.push({ url, init });
      return okJson({ data: [{ id: 'gpt-4o-mini' }, { id: 'gpt-4o' }] });
    });

    const primary = await fetchModels(makeProfile({ url: 'https://api.example.com/v1/chat/completions', key: 'sk-p' }), {
      fetchImpl,
      slot: 'primary',
      storage,
    });
    expect(primary).toEqual({
      ok: true,
      models: ['gpt-4o', 'gpt-4o-mini'],
      error: null,
      message: '成功获取 2 个模型',
    });
    expect(calls[0]!.url).toBe('https://api.example.com/v1/models');
    expect(calls[0]!.init?.method).toBe('GET');
    expect(calls[0]!.init?.headers).toEqual({
      Authorization: 'Bearer sk-p',
      'Content-Type': 'application/json',
    });
    expect(JSON.parse(storage.getItem('phone_api_models')!)).toEqual(['gpt-4o', 'gpt-4o-mini']);

    const secondaryFetch: FetchLike = vi.fn(async url => {
      calls.push({ url });
      return okJson({ data: [{ id: 'claude-x' }] });
    });
    const secondary = await fetchModels(
      makeProfile({ url: 'https://secondary.example.com', key: 'sk-s', apiFormat: 'gemini' }),
      { fetchImpl: secondaryFetch, slot: 'secondary', storage },
    );
    expect(secondary.ok).toBe(true);
    expect(calls[1]!.url).toContain('/v1beta/models');
    expect(calls[1]!.url).toContain('key=sk-s');
    expect(JSON.parse(storage.getItem('phone_api_models_secondary')!)).toEqual(['claude-x']);
    // 主缓存没被副 API 覆盖
    expect(loadApiModelCache('primary', storage)).toEqual(['gpt-4o', 'gpt-4o-mini']);
    expect(loadApiModelCache('secondary', storage)).toEqual(['claude-x']);
  });

  it('Gemini 请求头只有 Content-Type；失败与空列表只返回提示、不写缓存', async () => {
    const storage = memoryStorage();
    const calls: Array<{ url: string; headers?: Record<string, string> }> = [];
    const gemini: FetchLike = vi.fn(async (url, init) => {
      calls.push({ url, headers: init?.headers });
      return okJson({ models: [{ name: 'models/gemini-2.5-pro' }] });
    });
    const result = await fetchModels(
      makeProfile({ url: 'https://generativelanguage.googleapis.com', key: 'AIza-test', apiFormat: 'gemini' }),
      { fetchImpl: gemini, storage },
    );
    expect(result.ok).toBe(true);
    expect(calls[0]!.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(calls[0]!.url).toBe('https://generativelanguage.googleapis.com/v1beta/models?key=AIza-test');
    expect(result.models).toEqual(['models/gemini-2.5-pro']);
    expect(JSON.parse(storage.getItem('phone_api_models')!)).toEqual(['models/gemini-2.5-pro']);
  });

  it('缺 URL/Key 不发请求、只提示；HTTP 失败 / 网络错误 / 空列表不抛错', async () => {
    const storage = memoryStorage();
    let calls = 0;
    const fetchImpl: FetchLike = vi.fn(async () => {
      calls += 1;
      return okJson({ data: [] });
    });

    const missing = await fetchModels(makeProfile({ url: '', key: '' }), { fetchImpl, storage });
    expect(missing).toEqual({ ok: false, models: [], error: null, message: '请先填写 API URL 和 API Key' });
    const missingKey = await fetchModels(makeProfile({ key: '   ' }), { fetchImpl, storage });
    expect(missingKey.ok).toBe(false);
    expect(calls).toBe(0);

    const empty = await fetchModels(makeProfile(), { fetchImpl, storage });
    expect(empty).toEqual({ ok: false, models: [], error: 'empty', message: '未获取到可用模型' });
    expect(storage.getItem('phone_api_models')).toBeNull();

    const httpFail: FetchLike = vi.fn(async () => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({}),
    }));
    const http = await fetchModels(makeProfile(), { fetchImpl: httpFail, storage });
    expect(http.ok).toBe(false);
    expect(http.error).toBe('HTTP 401: Unauthorized');
    expect(http.message).toBe('获取模型失败: HTTP 401: Unauthorized');
    expect(storage.getItem('phone_api_models')).toBeNull();

    const networkFail: FetchLike = vi.fn(async () => {
      throw new Error('network down');
    });
    const network = await fetchModels(makeProfile(), { fetchImpl: networkFail, storage });
    expect(network.ok).toBe(false);
    expect(network.message).toBe('获取模型失败: network down');
    expect(network.models).toEqual([]);

    const badJson: FetchLike = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new Error('Unexpected token');
      },
    }));
    const bad = await fetchModels(makeProfile(), { fetchImpl: badJson, storage });
    expect(bad.ok).toBe(false);
    expect(bad.message).toContain('获取模型失败');
  });
});

/* -------------------------------------------------------------------------- */
/* 组件                                                                        */
/* -------------------------------------------------------------------------- */

describe('ApiPage.vue · 界面', () => {
  it('根节点与主要 hooks 齐全；主/副 API、密码显隐、20 个视图切换', async () => {
    const { host, app } = await mountApi();
    const root = q(host, 'settings-subpage');
    expect(root).not.toBeNull();
    expect(root!.getAttribute('data-settings-page')).toBe('api');
    expect(q(host, 'api-note')?.textContent).toContain('主剧情仍由酒馆当前模型生成');

    for (const key of API_VIEW_KEYS) {
      expect(q(host, `api-view-${key}-primary`), `${key}-primary`).not.toBeNull();
      expect(q(host, `api-view-${key}-secondary`), `${key}-secondary`).not.toBeNull();
    }
    expect(host.querySelectorAll('.api-view-row')).toHaveLength(20);

    for (const slot of ['primary', 'secondary'] as const) {
      for (const field of ['url', 'key', 'model', 'format', 'temp', 'streaming']) {
        expect(q(host, `api-${slot}-${field}`), `${slot}-${field}`).not.toBeNull();
      }
    }
    expect(q(host, 'api-enable-secondary')).not.toBeNull();
    expect(q(host, 'api-fetch-primary-models')).not.toBeNull();
    expect(q(host, 'api-secondary-fetch-models')).not.toBeNull();
    expect(q(host, 'api-save')).not.toBeNull();

    // 默认值：主 API 为 openai、温度 1、密码框隐藏 Key
    expect((q(host, 'api-primary-format') as HTMLSelectElement).value).toBe('openai');
    expect((q(host, 'api-primary-temp') as HTMLInputElement).value).toBe('1');
    expect((q(host, 'api-primary-key') as HTMLInputElement).type).toBe('password');

    q(host, 'api-primary-key-toggle')!.click();
    await nextTick();
    expect((q(host, 'api-primary-key') as HTMLInputElement).type).toBe('text');
    q(host, 'api-primary-key-toggle')!.click();
    await nextTick();
    expect((q(host, 'api-primary-key') as HTMLInputElement).type).toBe('password');

    // 视图切换 + 全部用主 API
    q(host, 'api-view-data-secondary')!.click();
    await nextTick();
    expect(q(host, 'api-view-data-secondary')!.getAttribute('aria-pressed')).toBe('true');
    expect(q(host, 'api-view-data-primary')!.getAttribute('data-active')).toBe('false');
    q(host, 'api-view-data-primary')!.click();
    await nextTick();
    expect(q(host, 'api-view-data-primary')!.getAttribute('data-active')).toBe('true');
    q(host, 'api-view-forum-secondary')!.click();
    q(host, 'api-view-live-secondary')!.click();
    await nextTick();
    q(host, 'api-view-all-primary')!.click();
    await nextTick();
    expect(q(host, 'api-view-forum-primary')!.getAttribute('aria-pressed')).toBe('true');
    expect(q(host, 'api-view-live-primary')!.getAttribute('aria-pressed')).toBe('true');

    app.unmount();
    host.remove();
  });

  it('旧键数据在挂载时读出；坏 JSON 不崩、回退默认', async () => {
    localStorage.setItem(
      'phone_api_config',
      JSON.stringify({
        version: 2,
        enableSecondApi: true,
        primary: { url: 'https://old.example', key: 'sk-old', model: 'old-model', apiFormat: 'gemini', streaming: true, temperature: 0.5 },
        secondary: { url: 'https://old2.example', key: 'sk-old2', model: 'old2', apiFormat: 'openai', streaming: false, temperature: 1.5 },
        viewApiMap: { forum: 'secondary', email: 'secondary' },
      }),
    );
    localStorage.setItem('phone_api_models', JSON.stringify(['old-model', 'old-2']));
    localStorage.setItem('phone_api_models_secondary', JSON.stringify([{ id: 'old2', name: 'Old 2' }]));

    const first = await mountApi();
    expect((q(first.host, 'api-primary-url') as HTMLInputElement).value).toBe('https://old.example');
    expect((q(first.host, 'api-primary-key') as HTMLInputElement).value).toBe('sk-old');
    expect((q(first.host, 'api-primary-model') as HTMLInputElement).value).toBe('old-model');
    expect((q(first.host, 'api-primary-format') as HTMLSelectElement).value).toBe('gemini');
    expect((q(first.host, 'api-primary-streaming') as HTMLInputElement).checked).toBe(true);
    expect((q(first.host, 'api-primary-temp') as HTMLInputElement).value).toBe('0.5');
    expect((q(first.host, 'api-enable-secondary') as HTMLInputElement).checked).toBe(true);
    expect((q(first.host, 'api-secondary-url') as HTMLInputElement).value).toBe('https://old2.example');
    expect((q(first.host, 'api-view-forum-secondary') as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect((q(first.host, 'api-view-data-primary') as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect(first.host.querySelectorAll('#api-primary-models option')).toHaveLength(2);
    expect(first.host.querySelectorAll('#api-secondary-models option')).toHaveLength(1);
    first.app.unmount();
    first.host.remove();

    localStorage.setItem('phone_api_config', '{broken');
    localStorage.setItem('phone_api_models', 'broken');
    const second = await mountApi();
    expect((q(second.host, 'api-primary-url') as HTMLInputElement).value).toBe('');
    expect(second.host.querySelectorAll('#api-primary-models option')).toHaveLength(0);
    second.app.unmount();
    second.host.remove();
  });

  it('编辑主/副 API、获取模型、切换视图，保存后重挂载仍在', async () => {
    const fetchSpy = vi.fn(async (_input: string, _init?: { method?: string; headers?: Record<string, string> }) =>
      okJson({ data: [{ id: 'gpt-4o-mini' }, { id: 'gpt-4o' }] }),
    );
    vi.stubGlobal('fetch', fetchSpy);

    const first = await mountApi();
    const host = first.host;

    // 主 API：改成 Gemini 后获取模型
    setValue(q(host, 'api-primary-url'), 'https://api.example.com');
    setValue(q(host, 'api-primary-key'), 'sk-primary');
    setValue(q(host, 'api-primary-format'), 'gemini');
    await nextTick();
    q(host, 'api-fetch-primary-models')!.click();
    await flush();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]![0]).toBe('https://api.example.com/v1beta/models?key=sk-primary');
    expect(fetchSpy.mock.calls[0]![1]?.method).toBe('GET');
    expect(q(host, 'settings-notice')?.textContent).toContain('成功获取 2 个模型');
    expect(host.querySelectorAll('#api-primary-models option')).toHaveLength(2);
    expect(q(host, 'api-primary-model')!.getAttribute('list')).toBe('api-primary-models');
    expect(JSON.parse(localStorage.getItem('phone_api_models')!)).toEqual(['gpt-4o', 'gpt-4o-mini']);

    // 改回 OpenAI、选模型、温度、流式
    setValue(q(host, 'api-primary-format'), 'openai');
    await nextTick();
    setValue(q(host, 'api-primary-model'), 'gpt-4o');
    const temp = q(host, 'api-primary-temp') as HTMLInputElement;
    temp.value = '1.4';
    temp.dispatchEvent(new Event('input', { bubbles: true }));
    temp.dispatchEvent(new Event('change', { bubbles: true }));
    setChecked(q(host, 'api-primary-streaming'), true);
    await nextTick();
    expect(q(host, 'api-primary-temp')!.getAttribute('aria-label')).toContain('温度');

    // 启用副 API 并编辑
    setChecked(q(host, 'api-enable-secondary'), true);
    await nextTick();
    setValue(q(host, 'api-secondary-url'), 'https://secondary.example.com/v1');
    setValue(q(host, 'api-secondary-key'), 'sk-secondary');
    setValue(q(host, 'api-secondary-model'), 'claude-x');
    setValue(q(host, 'api-secondary-format'), 'gemini');
    setChecked(q(host, 'api-secondary-streaming'), true);
    await nextTick();

    // 视图：forum / live 用副；camera 先副后改回主
    q(host, 'api-view-forum-secondary')!.click();
    q(host, 'api-view-live-secondary')!.click();
    q(host, 'api-view-camera-secondary')!.click();
    await nextTick();
    q(host, 'api-view-camera-primary')!.click();
    await nextTick();

    q(host, 'api-save')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('API 配置已保存');

    const raw = JSON.parse(localStorage.getItem('phone_api_config')!) as Record<string, any>;
    expect(raw.version).toBe(2);
    expect(raw.enableSecondApi).toBe(true);
    expect(raw.primary).toMatchObject({
      url: 'https://api.example.com',
      key: 'sk-primary',
      model: 'gpt-4o',
      apiFormat: 'openai',
      streaming: true,
      temperature: 1.4,
    });
    expect(raw.secondary).toMatchObject({
      url: 'https://secondary.example.com/v1',
      key: 'sk-secondary',
      model: 'claude-x',
      apiFormat: 'gemini',
      streaming: true,
    });
    expect(raw.viewApiMap).toMatchObject({ forum: 'secondary', live: 'secondary', camera: 'primary', data: 'primary' });

    first.app.unmount();
    first.host.remove();

    // 重挂载：全部值、视图与模型缓存仍在
    const second = await mountApi();
    expect((q(second.host, 'api-primary-url') as HTMLInputElement).value).toBe('https://api.example.com');
    expect((q(second.host, 'api-primary-key') as HTMLInputElement).value).toBe('sk-primary');
    expect((q(second.host, 'api-primary-model') as HTMLInputElement).value).toBe('gpt-4o');
    expect((q(second.host, 'api-primary-format') as HTMLSelectElement).value).toBe('openai');
    expect((q(second.host, 'api-primary-temp') as HTMLInputElement).value).toBe('1.4');
    expect((q(second.host, 'api-primary-streaming') as HTMLInputElement).checked).toBe(true);
    expect((q(second.host, 'api-enable-secondary') as HTMLInputElement).checked).toBe(true);
    expect((q(second.host, 'api-secondary-url') as HTMLInputElement).value).toBe('https://secondary.example.com/v1');
    expect((q(second.host, 'api-secondary-key') as HTMLInputElement).value).toBe('sk-secondary');
    expect((q(second.host, 'api-secondary-model') as HTMLInputElement).value).toBe('claude-x');
    expect((q(second.host, 'api-secondary-format') as HTMLSelectElement).value).toBe('gemini');
    expect((q(second.host, 'api-secondary-streaming') as HTMLInputElement).checked).toBe(true);
    expect((q(second.host, 'api-view-forum-secondary') as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect((q(second.host, 'api-view-live-secondary') as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect((q(second.host, 'api-view-camera-primary') as HTMLElement).getAttribute('aria-pressed')).toBe('true');
    expect(second.host.querySelectorAll('#api-primary-models option')).toHaveLength(2);
    // 重挂载后 Key 仍是密码框（显隐不持久化）
    expect((q(second.host, 'api-primary-key') as HTMLInputElement).type).toBe('password');

    second.app.unmount();
    second.host.remove();
  });

  it('获取模型失败：缺 URL/Key 只提示不发请求；HTTP 失败显示错误且不写缓存', async () => {
    const fetchSpy = vi.fn(async (_input: string, _init?: { method?: string; headers?: Record<string, string> }) => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      json: async () => ({}),
    }));
    vi.stubGlobal('fetch', fetchSpy);

    const { host, app } = await mountApi();

    q(host, 'api-fetch-primary-models')!.click();
    await flush();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(q(host, 'settings-notice')?.textContent).toContain('请先填写 API URL 和 API Key');

    setValue(q(host, 'api-primary-url'), 'https://api.example.com');
    setValue(q(host, 'api-primary-key'), 'sk-bad');
    q(host, 'api-fetch-primary-models')!.click();
    await flush();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const notice = q(host, 'settings-notice')!;
    expect(notice.textContent).toContain('获取模型失败');
    expect(notice.textContent).toContain('HTTP 401');
    expect(notice.className).toContain('settings-notice--error');
    expect(localStorage.getItem('phone_api_models')).toBeNull();
    expect(host.querySelectorAll('#api-primary-models option')).toHaveLength(0);

    app.unmount();
    host.remove();
  });

  it('副 API 获取模型写入 phone_api_models_secondary，重挂载读回缓存；主缓存不受影响', async () => {
    const fetchSpy = vi.fn(async (_input: string, _init?: { method?: string; headers?: Record<string, string> }) =>
      okJson({ data: [{ id: 'secondary-model' }] }),
    );
    vi.stubGlobal('fetch', fetchSpy);

    const first = await mountApi();
    setValue(q(first.host, 'api-secondary-url'), 'https://secondary.example.com');
    setValue(q(first.host, 'api-secondary-key'), 'sk-second');
    q(first.host, 'api-secondary-fetch-models')!.click();
    await flush();
    expect(fetchSpy.mock.calls[0]![0]).toBe('https://secondary.example.com/v1/models');
    expect(fetchSpy.mock.calls[0]![1]?.headers?.Authorization).toBe('Bearer sk-second');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('成功获取 1 个模型');
    expect(JSON.parse(localStorage.getItem('phone_api_models_secondary')!)).toEqual(['secondary-model']);
    expect(localStorage.getItem('phone_api_models')).toBeNull();
    first.app.unmount();
    first.host.remove();

    const second = await mountApi();
    expect(second.host.querySelectorAll('#api-secondary-models option')).toHaveLength(1);
    expect(second.host.querySelectorAll('#api-primary-models option')).toHaveLength(0);
    second.app.unmount();
    second.host.remove();
  });
});
