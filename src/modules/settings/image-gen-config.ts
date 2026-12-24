/**
 * 绘图配置模型（对应旧版 V6.19 设置页的 `ImageGenSettings`）。
 *
 * 旧版行为基线（`_work/legacy-pretty-clean.mjs` 6520–6795 / 51415–55408）：
 * - 配置写入 localStorage 旧键 `phone_novelai_config`：
 *   `{ apiFormat, promptComposeMode, novelai, openai, gemini }`；
 * - `apiFormat` 为 `novelai | openai | gemini`，`promptComposeMode` 为 `none | tags | natural`；
 * - 参数默认值、数值范围（宽高 64 的倍数 64–4096、steps 1–60、cfg 0–30、seed -1 或 ≥0 …）
 *   与旧版归一化逐项对齐；也兼容更老的「顶层扁平」配置形状；
 * - 模型列表：NovelAI 用内置列表；OpenAI / Gemini 缓存在
 *   `phone_imagegen_models_openai` / `phone_imagegen_models_gemini`（`{id,name}[]` 或字符串）；
 * - 「刷新模型列表」只在 OpenAI / Gemini 下联网，NovelAI 只用内置列表；
 * - 人物外观 / 参考图覆盖存在角色卡 `profile.user.imageGen` 与 `profile.contacts[i].imageGen`；
 *   旧版存在 `phone_data.user.imageGen` / `phone_data.characters[i].imageGen`，读取时做只读兜底。
 *
 * 本文件是纯函数 + 可注入 `fetch` / localStorage 的模型，不依赖 Vue。
 * 这里的配置只保存在本机，供后续本机 AI 生成动作读取；本模块不会发起绘图请求。
 */

import { readLegacyVariables } from '../../core/card-state';

export const IMAGE_GEN_CONFIG_KEY = 'phone_novelai_config';

/** 旧版模型缓存键。 */
export const IMAGE_GEN_MODEL_CACHE_KEYS = {
  novelai: 'phone_novelai_models',
  openai: 'phone_imagegen_models_openai',
  gemini: 'phone_imagegen_models_gemini',
} as const;

export type ImageGenApiFormat = 'novelai' | 'openai' | 'gemini';
export type PromptComposeMode = 'none' | 'tags' | 'natural';

/** 旧版 `IMAGE_ASPECT_RATIO_OPTIONS`。 */
export const IMAGE_ASPECT_RATIO_OPTIONS = [
  'auto',
  '1:1',
  '2:3',
  '3:2',
  '3:4',
  '4:3',
  '4:5',
  '5:4',
  '9:16',
  '16:9',
  '21:9',
] as const;
export type ImageAspectRatio = (typeof IMAGE_ASPECT_RATIO_OPTIONS)[number];

/** 旧版 `GEMINI_IMAGE_SIZE_OPTIONS`。 */
export const GEMINI_IMAGE_SIZE_OPTIONS = ['auto', '1K', '2K', '4K'] as const;
export type GeminiImageSize = (typeof GEMINI_IMAGE_SIZE_OPTIONS)[number];

export interface NovelAiImageConfig {
  url: string;
  key: string;
  model: string;
  promptPrefix: string;
  promptSuffix: string;
  negativePrompt: string;
  width: number;
  height: number;
  steps: number;
  cfg: number;
  sampler: string;
  scheduler: string;
  seed: number;
  ucPreset: number;
  qualityToggle: boolean;
  autoSmea: boolean;
  decrisper: boolean;
  sm: boolean;
  smDyn: boolean;
  cfgRescale: number;
  varietyBoost: boolean;
  characterReferenceEnabled: boolean;
  characterReferenceStyleAware: boolean;
  characterReferenceFidelity: number;
}

export interface OpenAiImageConfig {
  url: string;
  key: string;
  model: string;
  promptPrefix: string;
  promptSuffix: string;
  aspectRatio: ImageAspectRatio;
}

export interface GeminiImageConfig extends OpenAiImageConfig {
  imageSize: GeminiImageSize;
}

export interface ImageGenConfig {
  apiFormat: ImageGenApiFormat;
  promptComposeMode: PromptComposeMode;
  novelai: NovelAiImageConfig;
  openai: OpenAiImageConfig;
  gemini: GeminiImageConfig;
}

export interface ImageGenModelOption {
  id: string;
  name: string;
}

export interface NovelAiSamplerOption {
  id: string;
  name: string;
}

export interface NovelAiResolutionOption {
  w: number;
  h: number;
  label: string;
}

export interface NovelAiResolutionGroup {
  id: string;
  label: string;
  items: readonly NovelAiResolutionOption[];
}

/** 旧版 NovelAI 内置模型列表（`GS`，顺序与名称逐字沿用）。 */
export const NOVELAI_MODELS: readonly ImageGenModelOption[] = [
  { id: 'nai-diffusion-4-5-full', name: 'NAI Diffusion V4.5 Full (最新)' },
  { id: 'nai-diffusion-4-5-curated', name: 'NAI Diffusion V4.5 Curated' },
  { id: 'nai-diffusion-4-curated-preview', name: 'NAI Diffusion V4 Curated' },
  { id: 'nai-diffusion-4-full', name: 'NAI Diffusion V4 Full' },
  { id: 'nai-diffusion-3', name: 'NAI Diffusion V3' },
  { id: 'nai-diffusion-furry-3', name: 'NAI Diffusion Furry V3' },
  { id: 'safe-diffusion', name: 'Safe Diffusion' },
  { id: 'furry-3', name: 'Furry V3' },
];

/** 旧版采样器 / 调度器列表。 */
export const NOVELAI_SAMPLERS: readonly NovelAiSamplerOption[] = [
  { id: 'k_euler', name: 'Euler' },
  { id: 'k_euler_ancestral', name: 'Euler a' },
  { id: 'k_dpmpp_2m', name: 'DPM++ 2M' },
  { id: 'k_dpmpp_2m_ancestral', name: 'DPM++ 2M a' },
  { id: 'k_dpmpp_sde', name: 'DPM++ SDE' },
  { id: 'ddim', name: 'DDIM' },
];

export const NOVELAI_SCHEDULERS: readonly NovelAiSamplerOption[] = [
  { id: 'karras', name: 'Karras' },
  { id: 'normal', name: 'Normal' },
  { id: 'exponential', name: 'Exponential' },
  { id: 'polyexponential', name: 'Polyexponential' },
];

/** 旧版分辨率预设分组（`PS` / `qS`）。 */
export const NOVELAI_RESOLUTION_GROUPS: readonly NovelAiResolutionGroup[] = [
  {
    id: 'normal',
    label: 'NORMAL',
    items: [
      { w: 832, h: 1216, label: 'Portrait (832x1216)' },
      { w: 1216, h: 832, label: 'Landscape (1216x832)' },
      { w: 1024, h: 1024, label: 'Square (1024x1024)' },
    ],
  },
  {
    id: 'small',
    label: 'SMALL',
    items: [
      { w: 512, h: 768, label: 'Portrait (512x768)' },
      { w: 768, h: 512, label: 'Landscape (768x512)' },
      { w: 640, h: 640, label: 'Square (640x640)' },
    ],
  },
  {
    id: 'large',
    label: 'LARGE（消耗额外点数）',
    items: [
      { w: 1024, h: 1536, label: 'Portrait (1024x1536)' },
      { w: 1536, h: 1024, label: 'Landscape (1536x1024)' },
      { w: 1472, h: 1472, label: 'Square (1472x1472)' },
    ],
  },
  {
    id: 'wallpaper',
    label: 'WALLPAPER（消耗额外点数）',
    items: [
      { w: 1088, h: 1920, label: 'Portrait (1088x1920)' },
      { w: 1920, h: 1088, label: 'Landscape (1920x1088)' },
    ],
  },
];

export const NOVELAI_RESOLUTION_ITEMS: readonly NovelAiResolutionOption[] = NOVELAI_RESOLUTION_GROUPS.flatMap(
  group => group.items,
);

/** 旧版 `l`（NovelAI 参数默认值），逐项照抄 6546–6571。 */
export const NOVELAI_DEFAULT_CONFIG: Readonly<NovelAiImageConfig> = {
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
};

/** 旧版 `c`（OpenAI 兼容默认值）。 */
export const OPENAI_DEFAULT_CONFIG: Readonly<OpenAiImageConfig> = {
  url: '',
  key: '',
  model: '',
  promptPrefix: '',
  promptSuffix: '',
  aspectRatio: 'auto',
};

/** 旧版 `A`（Gemini 默认值）。 */
export const GEMINI_DEFAULT_CONFIG: Readonly<GeminiImageConfig> = {
  url: '',
  key: '',
  model: '',
  promptPrefix: '',
  promptSuffix: '',
  aspectRatio: 'auto',
  imageSize: 'auto',
};

export function getDefaultImageGenConfig(): ImageGenConfig {
  return {
    apiFormat: 'novelai',
    promptComposeMode: 'none',
    novelai: { ...NOVELAI_DEFAULT_CONFIG },
    openai: { ...OPENAI_DEFAULT_CONFIG },
    gemini: { ...GEMINI_DEFAULT_CONFIG },
  };
}

/** 旧版函数名别名（旧 `getDefaultNovelAiConfig` 返回的也是整份三格式配置）。 */
export const getDefaultNovelAiConfig = getDefaultImageGenConfig;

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
export function hasImageGenStorageAvailable(storage?: StorageLike | null): boolean {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    const probe = '__smallphone_imagegen_probe__';
    target.setItem(probe, '1');
    target.removeItem?.(probe);
    return true;
  } catch {
    return false;
  }
}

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

/* -------------------------------------------------------------------------- */
/* 归一化（逐项对齐旧版 loadNovelAiConfig / saveNovelAiConfig 的 h / B / y）     */
/* -------------------------------------------------------------------------- */

/** 旧版 `C`：数字原样，数字字符串可转；否则回退默认。 */
function coerceNumber(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

/** 旧版 `m`：先取数再截断为整数。 */
function coerceInteger(value: unknown, fallback: number): number {
  const numeric = coerceNumber(value, fallback);
  return Number.isFinite(numeric) ? Math.trunc(numeric) : fallback;
}

/** 旧版 `p`：有限数夹在 [min, max]；否则回退默认。 */
function clampNumber(value: number, min: number, max: number, fallback: number): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
}

/** 旧版 `g`：宽高 → 整数 → 64–4096 → 就近对齐 64 的倍数。 */
function normalizeDimension(value: unknown, fallback: number): number {
  const clamped = clampNumber(coerceInteger(value, fallback), 64, 4096, fallback);
  return 64 * Math.round(clamped / 64);
}

/** 旧版 `u`：负 seed 一律 -1；否则 0–4294967295 的整数。 */
function normalizeSeed(value: unknown, fallback: number): number {
  const integer = coerceInteger(value, fallback);
  return integer < 0 ? -1 : clampNumber(integer, 0, 4294967295, fallback);
}

function normalizeFormat(value: unknown, fallback: ImageGenApiFormat): ImageGenApiFormat {
  const text = String(value ?? '').trim();
  return text === 'novelai' || text === 'openai' || text === 'gemini' ? text : fallback;
}

function normalizeComposeMode(value: unknown, fallback: PromptComposeMode): PromptComposeMode {
  const text = String(value ?? '').trim();
  return text === 'tags' || text === 'natural' ? text : fallback;
}

function normalizeAspectRatio(value: unknown, fallback: ImageAspectRatio): ImageAspectRatio {
  const text = String(value ?? '').trim();
  if (text === 'auto') return 'auto';
  return (IMAGE_ASPECT_RATIO_OPTIONS as readonly string[]).includes(text)
    ? (text as ImageAspectRatio)
    : fallback;
}

function normalizeImageSize(value: unknown, fallback: GeminiImageSize): GeminiImageSize {
  const text = String(value ?? '').trim();
  if (text === 'auto') return 'auto';
  return (GEMINI_IMAGE_SIZE_OPTIONS as readonly string[]).includes(text)
    ? (text as GeminiImageSize)
    : fallback;
}

function textField(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function boolField(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

/** 旧版 `h`。`raw` 可以是任意对象；缺失字段回退 `defaults`。 */
export function normalizeNovelAiConfig(
  raw: unknown,
  defaults: Readonly<NovelAiImageConfig> = NOVELAI_DEFAULT_CONFIG,
): NovelAiImageConfig {
  const record = isRecord(raw) ? raw : {};
  const referenceMode = String(
    record.referenceImageMode ??
      record.reference_image_mode ??
      record.referenceMode ??
      record.reference_mode ??
      '',
  ).trim();
  const characterReferenceEnabled = typeof record.characterReferenceEnabled === 'boolean'
    ? record.characterReferenceEnabled
    : referenceMode === 'character_reference' ||
        referenceMode === 'auto' ||
        (referenceMode !== 'vibe' && defaults.characterReferenceEnabled);

  return {
    url: textField(record.url, defaults.url),
    key: textField(record.key, defaults.key),
    model: textField(record.model, defaults.model),
    promptPrefix: textField(record.promptPrefix, defaults.promptPrefix),
    promptSuffix: textField(record.promptSuffix, defaults.promptSuffix),
    negativePrompt: textField(record.negativePrompt, defaults.negativePrompt),
    width: normalizeDimension(record.width, defaults.width),
    height: normalizeDimension(record.height, defaults.height),
    steps: clampNumber(coerceInteger(record.steps, defaults.steps), 1, 60, defaults.steps),
    cfg: clampNumber(coerceNumber(record.cfg, defaults.cfg), 0, 30, defaults.cfg),
    sampler: textField(record.sampler, defaults.sampler),
    scheduler: textField(record.scheduler, defaults.scheduler),
    seed: normalizeSeed(record.seed, defaults.seed),
    ucPreset: clampNumber(coerceInteger(record.ucPreset, defaults.ucPreset), 0, 3, defaults.ucPreset),
    qualityToggle: boolField(record.qualityToggle, defaults.qualityToggle),
    autoSmea: boolField(record.autoSmea, defaults.autoSmea),
    decrisper: boolField(record.decrisper, defaults.decrisper),
    sm: boolField(record.sm, defaults.sm),
    smDyn: boolField(record.smDyn, defaults.smDyn),
    cfgRescale: clampNumber(coerceNumber(record.cfgRescale, defaults.cfgRescale), 0, 1, defaults.cfgRescale),
    varietyBoost: boolField(record.varietyBoost, defaults.varietyBoost),
    characterReferenceEnabled,
    characterReferenceStyleAware: boolField(
      record.characterReferenceStyleAware,
      defaults.characterReferenceStyleAware,
    ),
    characterReferenceFidelity: clampNumber(
      coerceNumber(record.characterReferenceFidelity, defaults.characterReferenceFidelity),
      0,
      1,
      defaults.characterReferenceFidelity,
    ),
  };
}

/** 旧版 `B`。 */
export function normalizeOpenAiImageConfig(
  raw: unknown,
  defaults: Readonly<OpenAiImageConfig> = OPENAI_DEFAULT_CONFIG,
): OpenAiImageConfig {
  const record = isRecord(raw) ? raw : {};
  return {
    url: textField(record.url, defaults.url),
    key: textField(record.key, defaults.key),
    model: textField(record.model, defaults.model),
    promptPrefix: textField(record.promptPrefix, defaults.promptPrefix),
    promptSuffix: textField(record.promptSuffix, defaults.promptSuffix),
    aspectRatio: normalizeAspectRatio(record.aspectRatio, defaults.aspectRatio),
  };
}

/** 旧版 `y`（imageSize 兼容 `geminiImageSize` 别名）。 */
export function normalizeGeminiImageConfig(
  raw: unknown,
  defaults: Readonly<GeminiImageConfig> = GEMINI_DEFAULT_CONFIG,
): GeminiImageConfig {
  const record = isRecord(raw) ? raw : {};
  const imageSizeRaw = record.imageSize ?? record.geminiImageSize;
  return {
    url: textField(record.url, defaults.url),
    key: textField(record.key, defaults.key),
    model: textField(record.model, defaults.model),
    promptPrefix: textField(record.promptPrefix, defaults.promptPrefix),
    promptSuffix: textField(record.promptSuffix, defaults.promptSuffix),
    aspectRatio: normalizeAspectRatio(record.aspectRatio, defaults.aspectRatio),
    imageSize: normalizeImageSize(imageSizeRaw, defaults.imageSize),
  };
}

function resetSharedFields(
  target: { url: string; key: string; model: string; promptPrefix: string; promptSuffix: string },
  defaults: { url: string; key: string; model: string; promptPrefix: string; promptSuffix: string },
): void {
  target.url = defaults.url;
  target.key = defaults.key;
  target.model = defaults.model;
  target.promptPrefix = defaults.promptPrefix;
  target.promptSuffix = defaults.promptSuffix;
}

/**
 * 任意来源 → 完整配置。对齐旧版 `loadNovelAiConfig` / `saveNovelAiConfig`：
 * - 有 `novelai` / `openai` / `gemini` 任一对象 → 结构化形状，缺的 section 用默认值；
 * - 否则按旧「扁平」形状处理：顶层字段同时尝试喂给三套 profile，非当前格式只保留默认的
 *   URL / Key / 模型 / 前缀 / 后缀（aspectRatio / imageSize 等旧版没有清）。
 * 永不抛错。
 */
export function normalizeImageGenConfig(raw: unknown): ImageGenConfig {
  const record = isRecord(raw) ? raw : {};
  const apiFormat = normalizeFormat(record.apiFormat, 'novelai');
  const promptComposeMode = normalizeComposeMode(record.promptComposeMode, 'none');
  const hasStructured =
    isRecord(record.novelai) || isRecord(record.openai) || isRecord(record.gemini);

  if (hasStructured) {
    return {
      apiFormat,
      promptComposeMode,
      novelai: normalizeNovelAiConfig(record.novelai),
      openai: normalizeOpenAiImageConfig(record.openai),
      gemini: normalizeGeminiImageConfig(record.gemini),
    };
  }

  const novelai = normalizeNovelAiConfig(record);
  const openai = normalizeOpenAiImageConfig(record);
  const gemini = normalizeGeminiImageConfig(record);
  if (apiFormat !== 'novelai') resetSharedFields(novelai, NOVELAI_DEFAULT_CONFIG);
  if (apiFormat !== 'openai') resetSharedFields(openai, OPENAI_DEFAULT_CONFIG);
  if (apiFormat !== 'gemini') resetSharedFields(gemini, GEMINI_DEFAULT_CONFIG);
  return { apiFormat, promptComposeMode, novelai, openai, gemini };
}

/* -------------------------------------------------------------------------- */
/* 读写本地存储 / 恢复默认                                                      */
/* -------------------------------------------------------------------------- */

export function loadImageGenConfig(storage?: StorageLike | null): ImageGenConfig {
  const target = resolveStorage(storage);
  if (!target) return getDefaultImageGenConfig();
  try {
    const raw = target.getItem(IMAGE_GEN_CONFIG_KEY);
    if (!raw) return getDefaultImageGenConfig();
    return normalizeImageGenConfig(JSON.parse(raw));
  } catch {
    return getDefaultImageGenConfig();
  }
}

/** 归一化后写入旧键 `phone_novelai_config`，返回实际写入的配置。存储不可用时静默降级。 */
export function saveImageGenConfig(config: unknown, storage?: StorageLike | null): ImageGenConfig {
  const normalized = normalizeImageGenConfig(config);
  const target = resolveStorage(storage);
  if (target) {
    try {
      target.setItem(IMAGE_GEN_CONFIG_KEY, JSON.stringify(normalized));
    } catch {
      // 由调用方用 hasImageGenStorageAvailable() 决定是否提示「仅当前页面生效」。
    }
  }
  return normalized;
}

/**
 * 旧版「恢复默认参数（保留 URL/Key）」：
 * - 参数回到默认值；
 * - 保留接口格式、提示词组成模式，以及三套接口各自的 URL / Key / 模型（旧版 `Q` 的行为；
 *   按钮文案只写「保留 URL/Key」，模型同样被保留）；
 * - 结果不会自动写入 localStorage，需要再点保存。
 */
export function resetImageGenParameters(current?: unknown): ImageGenConfig {
  const normalized = normalizeImageGenConfig(current);
  const next = getDefaultImageGenConfig();
  next.apiFormat = normalized.apiFormat;
  next.promptComposeMode = normalized.promptComposeMode;
  next.novelai.url = normalized.novelai.url;
  next.novelai.key = normalized.novelai.key;
  next.novelai.model = normalized.novelai.model;
  next.openai.url = normalized.openai.url;
  next.openai.key = normalized.openai.key;
  next.openai.model = normalized.openai.model;
  next.gemini.url = normalized.gemini.url;
  next.gemini.key = normalized.gemini.key;
  next.gemini.model = normalized.gemini.model;
  return next;
}

/* -------------------------------------------------------------------------- */
/* 模型列表：内置 / 缓存 / 联网刷新                                              */
/* -------------------------------------------------------------------------- */

/** 把旧缓存（`{id,name}[]`、字符串数组或混合）归一化成选项。坏项忽略、重复 id 取首个。 */
export function parseImageGenModelCache(raw: unknown): ImageGenModelOption[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, ImageGenModelOption>();
  for (const item of raw) {
    let id = '';
    let name = '';
    if (typeof item === 'string') {
      id = item.trim();
      name = id;
    } else if (isRecord(item)) {
      // 旧缓存明确带 `id` 字段时以它为准（显式空 id 视为坏项）；只有 name 的宽松对象则用 name 兜底。
      const hasExplicitId = Object.prototype.hasOwnProperty.call(item, 'id');
      const rawId = hasExplicitId ? item.id : (item.model ?? item.name);
      id = firstText(rawId);
      name = firstText(item.name, item.displayName, item.title, id) || id;
    }
    if (id && !byId.has(id)) byId.set(id, { id, name });
  }
  return Array.from(byId.values());
}

/** 读取某个格式的旧模型缓存（NovelAI 也读取 `phone_novelai_models`，便于兼容旧数据）。 */
export function loadImageGenModelCache(
  format: ImageGenApiFormat,
  storage?: StorageLike | null,
): ImageGenModelOption[] {
  const target = resolveStorage(storage);
  if (!target) return [];
  try {
    const raw = target.getItem(IMAGE_GEN_MODEL_CACHE_KEYS[format]);
    if (!raw) return [];
    return parseImageGenModelCache(JSON.parse(raw));
  } catch {
    return [];
  }
}

/** 写入模型缓存（`{id,name}[]`）。 */
export function saveImageGenModelCache(
  format: ImageGenApiFormat,
  models: readonly (ImageGenModelOption | string)[],
  storage?: StorageLike | null,
): void {
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.setItem(IMAGE_GEN_MODEL_CACHE_KEYS[format], JSON.stringify(parseImageGenModelCache(models)));
  } catch {
    // 忽略：模型列表仍保留在当前页面内存里。
  }
}

/**
 * 界面用模型列表：NovelAI 始终返回内置列表（旧版 `GS`）；
 * OpenAI / Gemini 读取旧缓存键，没有缓存时返回 []（仍可手动输入模型 ID）。
 */
export function loadImageGenModels(
  format: ImageGenApiFormat,
  storage?: StorageLike | null,
): ImageGenModelOption[] {
  if (format === 'novelai') return NOVELAI_MODELS.map(model => ({ ...model }));
  return loadImageGenModelCache(format, storage);
}

/**
 * 解析在线模型响应（对齐旧版 `L`：支持数组、`data` / `models` / `modules` / `items`、对象映射；
 * 支持字符串项和 `{ id|model|name|identifier|module }`；去重并按名称排序）。
 * 额外按旧版 ImageGen 的做法：Gemini 的 id / name 去掉 `models/` 前缀。
 */
export function parseImageGenModelList(
  payload: unknown,
  format: ImageGenApiFormat = 'openai',
): ImageGenModelOption[] {
  const collected: ImageGenModelOption[] = [];

  const add = (idRaw: unknown, nameRaw: unknown): void => {
    let id = firstText(idRaw);
    if (!id) return;
    if (format === 'gemini') id = id.replace(/^models\//i, '').trim();
    if (!id) return;
    let name = firstText(nameRaw) || id;
    if (format === 'gemini') name = name.replace(/^models\//i, '').trim() || id;
    collected.push({ id, name });
  };

  const addEntry = (entry: unknown): void => {
    if (entry === null || entry === undefined) return;
    if (typeof entry === 'string') {
      add(entry, entry);
      return;
    }
    if (!isRecord(entry)) return;
    const id = entry.id ?? entry.model ?? entry.name ?? entry.identifier ?? entry.module;
    const name = entry.name ?? entry.displayName ?? entry.title ?? entry.id;
    add(id, name ?? id);
  };

  const consume = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(addEntry);
      return;
    }
    if (!isRecord(node)) return;
    if (Array.isArray(node.data)) {
      node.data.forEach(addEntry);
      return;
    }
    if (Array.isArray(node.models)) {
      node.models.forEach(addEntry);
      return;
    }
    if (Array.isArray(node.modules)) {
      node.modules.forEach(addEntry);
      return;
    }
    if (Array.isArray(node.items)) {
      node.items.forEach(addEntry);
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (isRecord(value)) {
        add(value.id ?? key, value.name ?? value.displayName ?? value.title ?? key);
      } else {
        add(key, key);
      }
    }
  };

  consume(payload);

  const byId = new Map<string, ImageGenModelOption>();
  for (const model of collected) {
    if (!byId.has(model.id)) byId.set(model.id, model);
  }
  return Array.from(byId.values()).sort(
    (a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id),
  );
}

function ensurePathSegment(base: string, segment: string): string {
  const trimmed = base.replace(/\/+$/, '');
  return new RegExp(`/${segment}(?:/|$)`).test(trimmed) ? trimmed : `${trimmed}/${segment}`;
}

/**
 * 旧版 `R` 里的模型列表 URL 规范化：
 * - OpenAI：`…/chat/completions` 去掉，补 `/v1`，末尾 `/models`；
 * - Gemini：去掉 `…/models/<model>:generateContent` / `…/models/<model>`，补 `/v1beta/models`；
 *   只有 `generativelanguage.googleapis.com` 把 key 放查询参数，其他代理用请求头。
 */
export function buildImageGenModelsUrl(
  format: ImageGenApiFormat,
  profile: { url: string; key: string },
): string {
  const key = String(profile.key ?? '').trim();
  const url = String(profile.url ?? '').trim().replace(/\/+$/, '');

  if (format === 'openai') {
    if (/\/models$/i.test(url)) return url;
    const base = /\/chat\/completions$/i.test(url)
      ? url.replace(/\/chat\/completions$/i, '')
      : url;
    return `${ensurePathSegment(base, 'v1')}/models`;
  }

  if (format === 'gemini') {
    let base = url;
    if (!/\/models$/i.test(base)) {
      if (/:generateContent$/i.test(base)) {
        base = base.replace(/\/models\/[^/]+:generateContent$/i, '');
      } else if (/\/models\/[^/]+$/i.test(base)) {
        base = base.replace(/\/models\/[^/]+$/i, '');
      }
      base = `${ensurePathSegment(base, 'v1beta')}/models`;
    }
    if (base.includes('generativelanguage.googleapis.com')) {
      try {
        const parsed = new URL(base);
        if (!parsed.searchParams.has('key')) parsed.searchParams.set('key', key);
        return parsed.toString();
      } catch {
        return `${base}${base.includes('?') ? '&' : '?'}key=${encodeURIComponent(key)}`;
      }
    }
    return base;
  }

  return url;
}

export interface FetchImageGenModelsOptions {
  fetchImpl?: FetchLike;
  /** 不传时使用全局 localStorage；传 null 表示不写缓存。 */
  storage?: StorageLike | null;
}

export interface FetchImageGenModelsResult {
  ok: boolean;
  models: ImageGenModelOption[];
  error: string | null;
  message: string;
}

/**
 * 刷新模型列表：
 * - NovelAI：不联网，提示使用内置列表；
 * - OpenAI / Gemini：需要 URL + Key，缺一提示；HTTP/网络错误、空列表都返回可展示提示；
 * - 成功时写入对应旧缓存键。
 * 不抛错，也不发起任何生图请求。
 */
export async function fetchImageGenModels(
  format: ImageGenApiFormat,
  profile: { url: string; key: string },
  options: FetchImageGenModelsOptions = {},
): Promise<FetchImageGenModelsResult> {
  if (format === 'novelai') {
    return {
      ok: false,
      models: [],
      error: 'novelai-offline',
      message: 'NovelAI 已关闭在线获取模型功能（使用内置模型列表）',
    };
  }

  const url = String(profile?.url ?? '').trim();
  const key = String(profile?.key ?? '').trim();
  if (!url || !key) {
    return { ok: false, models: [], error: null, message: '请先填写 URL 和 Key' };
  }

  const impl = options.fetchImpl ?? resolveFetch();
  if (!impl) {
    return { ok: false, models: [], error: 'fetch-unavailable', message: '获取模型失败: 当前环境不支持 fetch' };
  }

  const requestUrl = buildImageGenModelsUrl(format, { url, key });
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (format === 'openai') {
    headers.Authorization = `Bearer ${key}`;
    headers['x-api-key'] = key;
  } else if (!requestUrl.includes('generativelanguage.googleapis.com')) {
    headers.Authorization = `Bearer ${key}`;
    headers['x-api-key'] = key;
  }

  try {
    const response = await impl(requestUrl, { method: 'GET', headers });
    if (!response.ok) {
      let detail = '';
      if (typeof response.text === 'function') {
        try {
          detail = await response.text();
        } catch {
          detail = '';
        }
      }
      throw new Error(
        detail ? `HTTP ${response.status}: ${detail}` : `HTTP ${response.status}: ${response.statusText ?? ''}`,
      );
    }
    const models = parseImageGenModelList(await response.json(), format);
    if (models.length === 0) {
      return { ok: false, models: [], error: 'empty', message: '未获取到可用模型' };
    }
    saveImageGenModelCache(format, models, options.storage);
    return { ok: true, models, error: null, message: `成功获取 ${models.length} 个模型` };
  } catch (error) {
    const detail = error instanceof Error ? error.message : '未知错误';
    return { ok: false, models: [], error: detail, message: `获取模型失败: ${detail}` };
  }
}

/* -------------------------------------------------------------------------- */
/* 人物提示词（imageGen 覆盖）                                                  */
/* -------------------------------------------------------------------------- */

export interface CharacterImageGenOverride {
  traitsOverrideEnabled: boolean;
  traitsTags: string;
  traitsNatural: string;
  referenceImageEnabled: boolean;
  referenceImage: string;
  updatedAt?: number;
}

export type CharacterImageGenKind = 'user' | 'contact';

export interface CharacterImageGenEntry {
  /** `user` 或 `contact:<id>`，用于 select 与写回定位。 */
  key: string;
  kind: CharacterImageGenKind;
  id: string;
  /** 在 `profile.contacts` 里的原始下标；用户为 -1。 */
  index: number;
  /** 展示名：用户取 网名 → 姓名 → 「用户」；联系人取 姓名 → 网名 → 「角色 N」。 */
  name: string;
  nickname: string;
  avatar: string;
  imageGen: CharacterImageGenOverride;
}

export interface LegacyImageGenOverrides {
  user?: unknown;
  contacts: Record<string, unknown>;
}

export const USER_IMAGE_GEN_KEY = 'user';
export const CONTACT_IMAGE_GEN_PREFIX = 'contact:';

export function getDefaultCharacterImageGen(): CharacterImageGenOverride {
  return {
    traitsOverrideEnabled: false,
    traitsTags: '',
    traitsNatural: '',
    referenceImageEnabled: false,
    referenceImage: '',
  };
}

export function normalizeCharacterImageGen(raw: unknown): CharacterImageGenOverride {
  const record = isRecord(raw) ? raw : {};
  const override: CharacterImageGenOverride = {
    traitsOverrideEnabled: record.traitsOverrideEnabled === true,
    traitsTags: typeof record.traitsTags === 'string' ? record.traitsTags : '',
    traitsNatural: typeof record.traitsNatural === 'string' ? record.traitsNatural : '',
    referenceImageEnabled: record.referenceImageEnabled === true,
    referenceImage: typeof record.referenceImage === 'string' ? record.referenceImage : '',
  };
  if (typeof record.updatedAt === 'number' && Number.isFinite(record.updatedAt)) {
    override.updatedAt = record.updatedAt;
  }
  return override;
}

function contactEntryKey(contact: Record<string, unknown>, index: number): string {
  const id = firstText(contact.id);
  return `${CONTACT_IMAGE_GEN_PREFIX}${id || `#${index}`}`;
}

function parseMaybeJsonRecord(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed && /^[\[{]/.test(trimmed)) {
      try {
        const parsed = JSON.parse(trimmed);
        return isRecord(parsed) ? parsed : {};
      } catch {
        return {};
      }
    }
    return {};
  }
  return isRecord(value) ? value : {};
}

/**
 * 读取旧角色卡里的绘图人物覆盖（只读兜底）：
 * 旧版把联系人覆盖写在 `phone_data.characters[i].imageGen`，用户覆盖写在 `phone_data.user.imageGen`。
 * 新版迁移后的 `profile.contacts[i].imageGen` / `profile.user.imageGen` 优先；
 * 还没保存过的人物用这里的旧值补上，保存后写回新 state。
 */
export function readLegacyImageGenOverrides(character?: unknown): LegacyImageGenOverrides {
  try {
    const variables = readLegacyVariables(
      character as Parameters<typeof readLegacyVariables>[0],
    );
    const phoneData = parseMaybeJsonRecord(variables.phone_data);
    const userRecord = isRecord(phoneData.user) ? phoneData.user : null;
    const user = userRecord && isRecord(userRecord.imageGen) ? userRecord.imageGen : undefined;
    const contacts: Record<string, unknown> = {};
    if (Array.isArray(phoneData.characters)) {
      for (const item of phoneData.characters) {
        if (!isRecord(item) || !isRecord(item.imageGen)) continue;
        for (const candidate of [item.id, item.name, item.nickname]) {
          const key = firstText(candidate);
          if (key && !(key in contacts)) contacts[key] = item.imageGen;
        }
      }
    }
    return { user, contacts };
  } catch {
    return { contacts: {} };
  }
}

/**
 * 列出人物（用户 + 全部联系人，用户排第一）及其绘图覆盖。
 * - `state.profile.contacts[i].imageGen` / `state.profile.user.imageGen` 优先；
 * - 缺失时用 `legacy`（来自 `readLegacyImageGenOverrides`）兜底；
 * - 坏数据 / 空 state 返回空数组，不抛错。
 */
export function readCharacterImageGen(
  state: unknown,
  legacy?: LegacyImageGenOverrides | null,
): CharacterImageGenEntry[] {
  const root = isRecord(state) ? state : {};
  const profile = isRecord(root.profile) ? root.profile : {};
  const userRecord = isRecord(profile.user) ? profile.user : null;
  const contacts = Array.isArray(profile.contacts) ? profile.contacts : [];
  const legacyContacts = legacy && isRecord(legacy.contacts) ? legacy.contacts : {};
  const entries: CharacterImageGenEntry[] = [];

  if (userRecord) {
    const rawOverride = userRecord.imageGen;
    const override = isRecord(rawOverride)
      ? normalizeCharacterImageGen(rawOverride)
      : legacy?.user !== undefined
        ? normalizeCharacterImageGen(legacy.user)
        : getDefaultCharacterImageGen();
    entries.push({
      key: USER_IMAGE_GEN_KEY,
      kind: 'user',
      id: firstText(userRecord.id) || 'user',
      index: -1,
      name: firstText(userRecord.nickname, userRecord.name) || '用户',
      nickname: firstText(userRecord.nickname),
      avatar: firstText(userRecord.avatar),
      imageGen: override,
    });
  }

  contacts.forEach((item, index) => {
    if (!isRecord(item)) return;
    const id = firstText(item.id) || `legacy-contact-${index + 1}`;
    const override = isRecord(item.imageGen)
      ? normalizeCharacterImageGen(item.imageGen)
      : (() => {
          const legacyRaw =
            legacyContacts[firstText(item.name)] ??
            legacyContacts[firstText(item.nickname)] ??
            legacyContacts[firstText(item.id)];
          return legacyRaw !== undefined
            ? normalizeCharacterImageGen(legacyRaw)
            : getDefaultCharacterImageGen();
        })();
    entries.push({
      key: contactEntryKey(item, index),
      kind: 'contact',
      id,
      index,
      name: firstText(item.name, item.nickname) || `角色 ${index + 1}`,
      nickname: firstText(item.nickname),
      avatar: firstText(item.avatar),
      imageGen: override,
    });
  });

  return entries;
}

/**
 * 把某个人物的绘图覆盖写回 state：
 * - `key === 'user'` → `profile.user.imageGen`；
 * - `key === 'contact:<id>'` → 找到 `profile.contacts[i]` → `imageGen`；
 * - 写入值会归一化并带 `updatedAt`；返回是否成功（找不到人物 / state 不可用 → false，不抛错）。
 * 调用方写成功后负责 `scheduleSave()`。
 */
export function writeCharacterImageGen(
  state: unknown,
  key: string,
  override: unknown,
  now: number = Date.now(),
): boolean {
  if (!isRecord(state)) return false;
  const profile = state.profile;
  if (!isRecord(profile)) return false;

  const next: CharacterImageGenOverride = {
    ...normalizeCharacterImageGen(override),
    updatedAt: Number.isFinite(now) ? now : Date.now(),
  };

  if (key === USER_IMAGE_GEN_KEY) {
    const user = profile.user;
    if (!isRecord(user)) return false;
    user.imageGen = next;
    return true;
  }

  // 兼容三种写法：`contact:<id>`（select 的 key）、裸 `<id>`、缺 id 时的 `contact:#<下标>` / `#<下标>`。
  const wanted = key.startsWith(CONTACT_IMAGE_GEN_PREFIX)
    ? key.slice(CONTACT_IMAGE_GEN_PREFIX.length)
    : key;
  const contacts = profile.contacts;
  if (!Array.isArray(contacts)) return false;
  for (let index = 0; index < contacts.length; index += 1) {
    const contact = contacts[index];
    if (!isRecord(contact)) continue;
    const id = firstText(contact.id);
    const matched =
      contactEntryKey(contact, index) === key ||
      (id !== '' && id === wanted) ||
      (id === '' && wanted === `#${index}`);
    if (!matched) continue;
    contact.imageGen = next;
    return true;
  }
  return false;
}

/** 参考图可选图库：`assets.backgrounds` + `assets.randomAvatars`（去重，保持原顺序）。 */
export function collectReferenceImages(state: unknown): string[] {
  const root = isRecord(state) ? state : {};
  const assets = isRecord(root.assets) ? root.assets : {};
  const out: string[] = [];
  const seen = new Set<string>();
  for (const list of [assets.backgrounds, assets.randomAvatars]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item !== 'string') continue;
      const url = item.trim();
      if (url && !seen.has(url)) {
        seen.add(url);
        out.push(url);
      }
    }
  }
  return out;
}
