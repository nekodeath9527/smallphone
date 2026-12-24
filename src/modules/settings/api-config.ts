/**
 * API 配置模型（对应旧版 V6.19 设置页的 `ApiSettings`）。
 *
 * 旧版行为基线（`_work/legacy-pretty-clean.mjs` 49772–51415）：
 * - 主配置写入 localStorage 旧键 `phone_api_config`：
 *   `{ version: 2, enableSecondApi, primary, secondary, viewApiMap }`；
 * - `primary` / `secondary` 各是一份 `{ url, key, model, apiFormat, streaming, temperature }`；
 * - `viewApiMap` 覆盖 20 个界面，值只能是 `primary` / `secondary`，缺省为 `primary`；
 * - 更老的数据可能把 profile 字段直接放在顶层（没有 `primary` 字段），读到时按「主 API」处理；
 * - 模型缓存分别写入 `phone_api_models` / `phone_api_models_secondary`（字符串数组）；
 * - 「获取模型」按接口格式规范化 URL 后 GET 模型列表：
 *   OpenAI 走 `/v1/models`（`Authorization: Bearer`），Gemini 走 `/v1beta/models?key=`。
 *
 * 本文件是纯函数 + 可注入 `fetch` / localStorage 的模型，不依赖 Vue。
 * 配置只保存在本机浏览器，供后续本机 AI 生成动作读取；本模块不会发起聊天/剧情生成请求。
 */

export const API_CONFIG_KEY = 'phone_api_config';

/** 旧版模型缓存键：主 / 副 API 各一份。 */
export const API_MODEL_CACHE_KEYS = {
  primary: 'phone_api_models',
  secondary: 'phone_api_models_secondary',
} as const;

export type ApiModelCacheSlot = keyof typeof API_MODEL_CACHE_KEYS;
export type ApiFormat = 'openai' | 'gemini';
export type ApiProfileChoice = 'primary' | 'secondary';

export interface ApiProfile {
  url: string;
  key: string;
  model: string;
  apiFormat: ApiFormat;
  /** 旧版默认 false；仅保存配置，不代表当前版本会流式输出。 */
  streaming: boolean;
  /** 0–2，旧版默认 1。 */
  temperature: number;
}

export interface ApiConfig {
  version: 2;
  enableSecondApi: boolean;
  primary: ApiProfile;
  secondary: ApiProfile;
  /** 20 个界面各自使用主 / 副 API。 */
  viewApiMap: Record<ApiViewKey, ApiProfileChoice>;
}

/** 旧版 `ApiSettings` 的 20 个视图 key（顺序与旧版一致）。 */
export const API_VIEW_KEYS = [
  'data',
  'plotCharacters',
  'privateChat',
  'groupChat',
  'voiceCall',
  'dynamic',
  'dynamicHome',
  'dynamicReply',
  'browser',
  'forum',
  'forumPost',
  'forumComment',
  'liveList',
  'live',
  'map',
  'email',
  'diary',
  'calendar',
  'listenTogether',
  'camera',
] as const;

export type ApiViewKey = (typeof API_VIEW_KEYS)[number];

/** 旧版视图名（标签文案逐字沿用旧版 `ApiSettings`）。 */
export const API_VIEW_LABELS: Record<ApiViewKey, string> = {
  data: '数据',
  plotCharacters: '人物生成',
  privateChat: '私聊',
  groupChat: '群聊',
  voiceCall: '通话',
  dynamic: '动态',
  dynamicHome: '动态主页',
  dynamicReply: '动态回复',
  browser: '浏览器',
  forum: '论坛',
  forumPost: '论坛帖子',
  forumComment: '论坛评论',
  liveList: '直播列表',
  live: '直播',
  map: '地图',
  email: '邮件',
  diary: '日记',
  calendar: '日历',
  listenTogether: '一起听',
  camera: '相机',
};

export const API_VIEW_OPTIONS: ReadonlyArray<{ key: ApiViewKey; label: string }> = API_VIEW_KEYS.map(key => ({
  key,
  label: API_VIEW_LABELS[key],
}));

/** 与 Web Storage 兼容的最小接口（测试可注入内存实现）。 */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

/** 与 fetch 兼容的最小响应接口，便于注入 mock。 */
export interface FetchResponseLike {
  ok: boolean;
  status: number;
  statusText?: string;
  json(): Promise<unknown>;
  text?(): Promise<string>;
}

export type FetchLike = (
  input: string,
  init?: { method?: string; headers?: Record<string, string> },
) => Promise<FetchResponseLike>;

export interface FetchModelsOptions {
  fetchImpl?: FetchLike;
  /** 不传时使用全局 localStorage；传 null 表示不读写缓存。 */
  storage?: StorageLike | null;
  /** 模型缓存槽位，默认 `primary`（`phone_api_models`）。 */
  slot?: ApiModelCacheSlot;
}

export interface FetchModelsResult {
  ok: boolean;
  models: string[];
  /** 为 null 表示「缺少 URL/Key」这类无需展示为错误的提示。 */
  error: string | null;
  /** 可直接展示的中文提示。 */
  message: string;
}

/* -------------------------------------------------------------------------- */
/* 通用小工具                                                                  */
/* -------------------------------------------------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function firstText(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
  }
  return '';
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch {
    // 隐私模式 / 沙箱里访问 localStorage 可能直接抛错，按不可用处理。
  }
  return null;
}

function resolveFetch(): FetchLike | null {
  const candidate = (globalThis as { fetch?: unknown }).fetch;
  return typeof candidate === 'function' ? (candidate as FetchLike) : null;
}

/** 本机浏览器存储当前是否可写（供页面如实提示，不抛错）。 */
export function hasStorageAvailable(storage?: StorageLike | null): boolean {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    const probe = '__smallphone_api_probe__';
    target.setItem(probe, '1');
    target.removeItem?.(probe);
    return true;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* 默认值与归一化                                                              */
/* -------------------------------------------------------------------------- */

export function getDefaultApiProfile(): ApiProfile {
  return {
    url: '',
    key: '',
    model: '',
    apiFormat: 'openai',
    streaming: false,
    temperature: 1,
  };
}

export function getDefaultViewMap(): Record<ApiViewKey, ApiProfileChoice> {
  const map = {} as Record<ApiViewKey, ApiProfileChoice>;
  for (const key of API_VIEW_KEYS) map[key] = 'primary';
  return map;
}

export function getDefaultApiConfig(): ApiConfig {
  return {
    version: 2,
    enableSecondApi: false,
    primary: getDefaultApiProfile(),
    secondary: getDefaultApiProfile(),
    viewApiMap: getDefaultViewMap(),
  };
}

function normalizeTemperature(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 1;
  return Math.min(2, Math.max(0, value));
}

export function normalizeApiProfile(raw: unknown): ApiProfile {
  const record = isRecord(raw) ? raw : {};
  return {
    url: typeof record.url === 'string' ? record.url : '',
    key: typeof record.key === 'string' ? record.key : '',
    model: typeof record.model === 'string' ? record.model : '',
    apiFormat: record.apiFormat === 'gemini' ? 'gemini' : 'openai',
    streaming: typeof record.streaming === 'boolean' ? record.streaming : false,
    temperature: normalizeTemperature(record.temperature),
  };
}

/**
 * 任意来源（旧 localStorage / 旧版 v1 顶层形状 / 坏 JSON 解析结果）→ 完整 v2 配置。
 * 永不抛错；未知视图 key 丢弃、缺失视图补 `primary`。
 */
export function normalizeApiConfig(raw: unknown): ApiConfig {
  const record = isRecord(raw) ? raw : {};

  // 旧版判定：顶层有 `primary` 才当 v2 结构；否则整份对象视为旧版「主 API」配置。
  if ('primary' in record) {
    const viewApiMap = getDefaultViewMap();
    if (isRecord(record.viewApiMap)) {
      for (const key of API_VIEW_KEYS) {
        viewApiMap[key] = record.viewApiMap[key] === 'secondary' ? 'secondary' : 'primary';
      }
    }
    return {
      version: 2,
      enableSecondApi: Boolean(record.enableSecondApi),
      primary: normalizeApiProfile(record.primary),
      secondary: normalizeApiProfile(record.secondary),
      viewApiMap,
    };
  }

  return {
    version: 2,
    enableSecondApi: false,
    primary: normalizeApiProfile(record),
    secondary: getDefaultApiProfile(),
    viewApiMap: getDefaultViewMap(),
  };
}

/* -------------------------------------------------------------------------- */
/* 读写本地存储                                                                */
/* -------------------------------------------------------------------------- */

export function loadApiConfig(storage?: StorageLike | null): ApiConfig {
  const target = resolveStorage(storage);
  if (!target) return getDefaultApiConfig();
  try {
    const raw = target.getItem(API_CONFIG_KEY);
    if (!raw) return getDefaultApiConfig();
    return normalizeApiConfig(JSON.parse(raw));
  } catch {
    return getDefaultApiConfig();
  }
}

/** 归一化后写入旧键 `phone_api_config`，返回实际写入的配置。存储不可用时静默降级。 */
export function saveApiConfig(config: unknown, storage?: StorageLike | null): ApiConfig {
  const normalized = normalizeApiConfig(config);
  const target = resolveStorage(storage);
  if (target) {
    try {
      target.setItem(API_CONFIG_KEY, JSON.stringify(normalized));
    } catch {
      // 由调用方用 hasStorageAvailable() 决定是否提示「仅当前页面生效」。
    }
  }
  return normalized;
}

/* -------------------------------------------------------------------------- */
/* 模型缓存（phone_api_models / phone_api_models_secondary）                    */
/* -------------------------------------------------------------------------- */

/** 旧缓存是字符串数组；也容忍 `{ id | name | model }[]` 与坏项。 */
export function normalizeApiModelCache(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const value = typeof item === 'string'
      ? item.trim()
      : isRecord(item)
        ? firstText(item.id, item.name, item.model)
        : '';
    if (value && !seen.has(value)) {
      seen.add(value);
      out.push(value);
    }
  }
  return out;
}

export function loadApiModelCache(slot: ApiModelCacheSlot, storage?: StorageLike | null): string[] {
  const target = resolveStorage(storage);
  if (!target) return [];
  try {
    const raw = target.getItem(API_MODEL_CACHE_KEYS[slot]);
    return raw ? normalizeApiModelCache(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function saveApiModelCache(
  slot: ApiModelCacheSlot,
  models: readonly string[],
  storage?: StorageLike | null,
): void {
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.setItem(API_MODEL_CACHE_KEYS[slot], JSON.stringify(normalizeApiModelCache(models)));
  } catch {
    // 忽略：模型列表仍保留在当前页面内存里。
  }
}

/* -------------------------------------------------------------------------- */
/* 获取模型：URL 规范化 → 解析                                                   */
/* -------------------------------------------------------------------------- */

/**
 * 按旧版逻辑把用户填的 URL 规范化成模型列表端点。
 * - OpenAI：`…/chat/completions` → `…/models`；没有版本段补 `/v1`；已有 `/v1` 不重复。
 * - Gemini：补 `/v1beta/models`，并把 `key` 作为查询参数（旧版行为，所有 Gemini 端点都带 key）。
 */
export function buildModelsUrl(profile: Pick<ApiProfile, 'url' | 'key' | 'apiFormat'>): string {
  let url = String(profile.url ?? '').trim().replace(/\/+$/, '');
  const key = String(profile.key ?? '');

  if (profile.apiFormat === 'gemini') {
    if (!url.endsWith('/v1beta/models')) {
      if (url.endsWith('/v1beta')) {
        url = `${url}/models`;
      } else if (url.endsWith('/models')) {
        url = url.replace(/\/models$/i, '/v1beta/models');
      } else {
        url = `${url}/v1beta/models`;
      }
    }
    try {
      const parsed = new URL(url);
      parsed.searchParams.set('key', key);
      return parsed.toString();
    } catch {
      return `${url}${url.includes('?') ? '&' : '?'}key=${encodeURIComponent(key)}`;
    }
  }

  if (url.endsWith('/chat/completions')) {
    url = url.replace('/chat/completions', '/models');
  } else if (!url.endsWith('/models')) {
    if (!/\/v\d+$/i.test(url) && !/\/v\d+\//i.test(url)) url += '/v1';
    url += '/models';
  }
  return url;
}

/**
 * 解析模型列表响应：
 * - `{ models: [...] }`（Gemini：取 `name || id || displayName`）
 * - `{ data: [...] }`（OpenAI：取 `id || name`）
 * - 顶层数组（字符串 / `{ id | name }`）
 * 去重并按名称升序（旧版 `sort()`）；解析不了返回 []。
 */
export function parseModelList(payload: unknown): string[] {
  const collected: string[] = [];

  if (isRecord(payload)) {
    if (Array.isArray(payload.models)) {
      for (const item of payload.models) {
        if (typeof item === 'string') collected.push(item.trim());
        else if (isRecord(item)) collected.push(firstText(item.name, item.id, item.displayName));
      }
    } else if (Array.isArray(payload.data)) {
      for (const item of payload.data) {
        if (typeof item === 'string') collected.push(item.trim());
        else if (isRecord(item)) collected.push(firstText(item.id, item.name));
      }
    }
  } else if (Array.isArray(payload)) {
    for (const item of payload) {
      if (typeof item === 'string') collected.push(item.trim());
      else if (isRecord(item)) collected.push(firstText(item.id, item.name));
    }
  }

  const unique = Array.from(new Set(collected.filter(Boolean)));
  unique.sort();
  return unique;
}

/**
 * 真联网获取模型列表（只 GET 模型清单，不生成任何内容）。
 * 不抛错：缺少 URL/Key、HTTP 失败、网络错误、空列表都通过返回值如实提示。
 * 成功时把解析后的模型数组写入旧缓存键（`slot` 决定主 / 副）。
 */
export async function fetchModels(profile: ApiProfile, options: FetchModelsOptions = {}): Promise<FetchModelsResult> {
  const url = String(profile?.url ?? '').trim();
  const key = String(profile?.key ?? '').trim();
  if (!url || !key) {
    return { ok: false, models: [], error: null, message: '请先填写 API URL 和 API Key' };
  }

  const impl = options.fetchImpl ?? resolveFetch();
  if (!impl) {
    return { ok: false, models: [], error: 'fetch-unavailable', message: '获取模型失败: 当前环境不支持 fetch' };
  }

  const apiFormat: ApiFormat = profile.apiFormat === 'gemini' ? 'gemini' : 'openai';
  const requestUrl = buildModelsUrl({ url, key, apiFormat });
  const headers: Record<string, string> = apiFormat === 'gemini'
    ? { 'Content-Type': 'application/json' }
    : { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };

  try {
    const response = await impl(requestUrl, { method: 'GET', headers });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText ?? ''}`);
    }
    const payload = await response.json();
    const models = parseModelList(payload);
    if (models.length === 0) {
      return { ok: false, models: [], error: 'empty', message: '未获取到可用模型' };
    }
    saveApiModelCache(options.slot ?? 'primary', models, options.storage);
    return { ok: true, models, error: null, message: `成功获取 ${models.length} 个模型` };
  } catch (error) {
    const detail = error instanceof Error ? error.message : '未知错误';
    return { ok: false, models: [], error: detail, message: `获取模型失败: ${detail}` };
  }
}
