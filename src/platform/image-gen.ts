/**
 * 小手机 · 真实绘图适配层（旧版绘图 API 调用的一致实现，1.1.0）
 *
 * 与旧脚本 V6.19 一致：使用「设置 → 绘图配置」保存的 `phone_novelai_config`
 * （NovelAI / OpenAI 兼容 / Gemini 三种格式）+ 提示词前缀/后缀生成真实图片。
 *
 * - NovelAI：POST {url}/ai/generate-image（Bearer），响应为 ZIP，取其中第一张图片；
 * - OpenAI 兼容：POST {url}/v1/images/generations（response_format=b64_json）；
 * - Gemini：POST {url}/v1beta/models/{model}:generateContent，responseModalities=TEXT,IMAGE。
 *
 * 输出一律是 data URL（data:image/png|jpeg;base64,...），可直接放进 <img> / 相册。
 * 所有失败路径返回 `{ ok:false, error }`，不抛未捕获异常；fetch 可注入（测试）。
 * 主剧情仍由酒馆当前模型负责；本模块只服务显式的「生图」动作。
 */
import { loadImageGenConfig, type ImageGenConfig } from '../modules/settings/image-gen-config';

export type ImageGenFetch = (input: string, init?: {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
}) => Promise<{
  ok: boolean;
  status?: number;
  statusText?: string;
  text?: () => Promise<string>;
  arrayBuffer?: () => Promise<ArrayBuffer>;
  headers?: { get?: (name: string) => string | null };
}>;

export interface ImageGenResult {
  ok: boolean;
  /** 成功时的图片 data URL；失败为空串。 */
  dataUrl: string;
  /** 实际使用的格式（novelai/openai/gemini）；未配置时为空串。 */
  format: 'novelai' | 'openai' | 'gemini' | '';
  error?: string;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

/** 旧键 `phone_novelai_config` 的格式字段（与绘图配置页保存的一致）。 */
export type ImageGenFormat = 'novelai' | 'openai' | 'gemini';

/** 当前绘图书签是否已配置（对应格式有 URL + Key）。 */
export function isImageGenConfigured(format?: ImageGenFormat): boolean {
  const config = loadImageGenConfig();
  const chosen = resolveProfile(config, format);
  return chosen.url.trim() !== '' && chosen.key.trim() !== '';
}

function resolveProfile(config: ImageGenConfig, format?: ImageGenFormat): {
  url: string;
  key: string;
  model: string;
  promptPrefix: string;
  promptSuffix: string;
  negativePrompt: string;
} {
  const chosenFormat: ImageGenFormat = format ?? (config.apiFormat as ImageGenFormat) ?? 'novelai';
  if (chosenFormat === 'openai') {
    return { url: config.openai.url, key: config.openai.key, model: config.openai.model, promptPrefix: config.openai.promptPrefix, promptSuffix: config.openai.promptSuffix, negativePrompt: '' };
  }
  if (chosenFormat === 'gemini') {
    return { url: config.gemini.url, key: config.gemini.key, model: config.gemini.model, promptPrefix: config.gemini.promptPrefix, promptSuffix: config.gemini.promptSuffix, negativePrompt: '' };
  }
  return {
    url: config.novelai.url,
    key: config.novelai.key,
    model: config.novelai.model,
    promptPrefix: config.novelai.promptPrefix,
    promptSuffix: config.novelai.promptSuffix,
    negativePrompt: config.novelai.negativePrompt,
  };
}

/** 组装最终提示词：前缀 + 提示词 + 后缀（tags 用逗号连接，natural/其余用空格）。 */
export function composeImagePrompt(config: ImageGenConfig, prompt: string, format?: ImageGenFormat): string {
  const chosenFormat: ImageGenFormat = format ?? (config.apiFormat as ImageGenFormat) ?? 'novelai';
  const profile = resolveProfile(config, chosenFormat);
  const separator = config.promptComposeMode === 'natural' ? ' ' : ', ';
  return [profile.promptPrefix.trim(), String(prompt ?? '').trim(), profile.promptSuffix.trim()]
    .filter(part => part !== '')
    .join(separator);
}

function defaultFetch(): ImageGenFetch | null {
  const impl = (globalThis as unknown as { fetch?: unknown }).fetch;
  return typeof impl === 'function' ? (impl as ImageGenFetch) : null;
}

async function readErrorText(response: { text?: () => Promise<string> }): Promise<string> {
  try {
    const text = typeof response.text === 'function' ? await response.text() : '';
    return text.trim().slice(0, 300);
  } catch {
    return '';
  }
}

// ---------------------------------------------------------------------------
// NovelAI：响应是 ZIP，取其中第一张图片（旧版同款解析）
// ---------------------------------------------------------------------------

/** 从 ZIP（ArrayBuffer）中提取第一张图片，返回 Blob。 */
export async function extractFirstImageFromZip(buffer: ArrayBuffer): Promise<Blob> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const eocdScanStart = Math.max(0, bytes.length - 22 - 65535);
  let eocdOffset: number | null = null;
  for (let index = bytes.length - 22; index >= eocdScanStart; index -= 1) {
    if (bytes[index] === 80 && bytes[index + 1] === 75 && bytes[index + 2] === 5 && bytes[index + 3] === 6) {
      eocdOffset = index;
      break;
    }
  }
  if (eocdOffset === null) throw new Error('绘图响应 ZIP 结构错误：找不到 EOCD');
  const entryCount = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder();
  let target: { compMethod: number; compSize: number; localHeaderOffset: number } | null = null;
  let cursor = cdOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(cursor, true) !== 33639248) throw new Error('绘图响应 ZIP 结构错误：找不到中央目录文件头');
    const compMethod = view.getUint16(cursor + 10, true);
    const compSize = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(bytes.slice(cursor + 46, cursor + 46 + nameLength));
    const isDirectory = name.endsWith('/');
    const lowered = name.toLowerCase();
    const isImage = lowered.endsWith('.png') || lowered.endsWith('.jpg') || lowered.endsWith('.jpeg') || lowered.endsWith('.webp');
    if (!target && !isDirectory && isImage && compSize > 0) {
      target = { compMethod, compSize, localHeaderOffset };
      break;
    }
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  if (!target) throw new Error('绘图响应 ZIP 中未找到图片文件');
  if (view.getUint32(target.localHeaderOffset, true) !== 67324752) throw new Error('绘图响应 ZIP 结构错误：找不到本地文件头');
  const nameLength2 = view.getUint16(target.localHeaderOffset + 26, true);
  const extraLength2 = view.getUint16(target.localHeaderOffset + 28, true);
  const dataStart = target.localHeaderOffset + 30 + nameLength2 + extraLength2;
  const compressed = bytes.slice(dataStart, dataStart + target.compSize);
  let raw: Uint8Array;
  if (target.compMethod === 0) {
    raw = compressed;
  } else if (target.compMethod === 8) {
    const DS = (globalThis as unknown as { DecompressionStream?: typeof DecompressionStream }).DecompressionStream;
    if (typeof DS !== 'function') throw new Error('当前环境不支持解压绘图 ZIP（DecompressionStream 不可用）');
    const stream = new Blob([compressed]).stream().pipeThrough(new DS('deflate-raw'));
    raw = new Uint8Array(await new Response(stream).arrayBuffer());
  } else {
    throw new Error(`不支持的绘图 ZIP 压缩算法: ${target.compMethod}`);
  }
  // 按数据头判断 MIME：PNG 头 / 其它按 JPEG。
  const mime = raw[0] === 0x89 ? 'image/png' : 'image/jpeg';
  return new Blob([raw as unknown as BlobPart], { type: mime });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error ?? new Error('读取图片数据失败'));
    reader.readAsDataURL(blob);
  });
}

function base64ToDataUrl(base64: string, mime = 'image/png'): string {
  return `data:${mime};base64,${base64}`;
}

// ---------------------------------------------------------------------------
// 三种格式的生图调用
// ---------------------------------------------------------------------------

function randomSeed(): number {
  const cryptoObj = (globalThis as unknown as { crypto?: Crypto }).crypto;
  if (cryptoObj?.getRandomValues) {
    const buffer = new Uint32Array(1);
    cryptoObj.getRandomValues(buffer);
    return buffer[0]! % 4294967295;
  }
  return Math.floor(Math.random() * 4294967295);
}

async function generateWithNovelai(
  profile: { url: string; key: string; model: string; negativePrompt: string },
  prompt: string,
  config: ImageGenConfig,
  fetchImpl: ImageGenFetch,
  signal?: AbortSignal,
): Promise<ImageGenResult> {
  const fail = (error: string): ImageGenResult => ({ ok: false, dataUrl: '', format: 'novelai', error });
  const base = profile.url.trim().replace(/\/+$/, '');
  if (base === '') return fail('未配置绘图 URL：请到「设置 → 绘图配置」填写后保存。');
  const endpoint = `${base}/ai/generate-image`;
  const novelai = config.novelai;
  const seed = novelai.seed >= 0 ? novelai.seed : randomSeed();
  const body: UnknownRecord = {
    action: 'generate',
    input: String(prompt || ''),
    model: profile.model || 'nai-diffusion-3',
    parameters: {
      params_version: 3,
      width: novelai.width,
      height: novelai.height,
      scale: novelai.cfg ?? 5,
      seed,
      sampler: novelai.sampler || 'k_euler',
      noise_schedule: novelai.scheduler || 'karras',
      steps: novelai.steps ?? 28,
      n_samples: 1,
      ucPreset: novelai.ucPreset ?? 0,
      qualityToggle: novelai.qualityToggle ?? true,
      autoSmea: novelai.autoSmea ?? false,
      cfg_rescale: novelai.cfgRescale ?? 0,
      dynamic_thresholding: novelai.decrisper ?? false,
      controlnet_strength: 1,
      legacy: false,
      add_original_image: true,
      legacy_v3_extend: false,
      use_coords: false,
      legacy_uc: false,
      normalize_reference_strength_multiple: true,
      inpaintImg2ImgStrength: 1,
      deliberate_euler_ancestral_bug: false,
      prefer_brownian: true,
      image_format: 'png',
      sm: novelai.sm ?? false,
      smDyn: novelai.smDyn ?? false,
      negative_prompt: String(profile.negativePrompt || ''),
    },
  };
  let response: Awaited<ReturnType<ImageGenFetch>>;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profile.key}` },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    return fail(`绘图请求失败：${error instanceof Error ? error.message : String(error)}`);
  }
  if (!response.ok) {
    const detail = await readErrorText(response);
    const status = typeof response.status === 'number' ? response.status : 0;
    return fail(`绘图 API 返回 ${status || '错误'}${detail ? `：${detail}` : ''}`);
  }
  if (typeof response.arrayBuffer !== 'function') return fail('绘图 API 响应无法读取。');
  let blob: Blob;
  try {
    const buffer = await response.arrayBuffer();
    blob = await extractFirstImageFromZip(buffer);
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
  try {
    const dataUrl = await blobToDataUrl(blob);
    return { ok: true, dataUrl, format: 'novelai' };
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
}

function extractDataUrlFromOpenAi(raw: string): string {
  const parsed = (() => {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  })();
  const record = asRecord(parsed);
  const data = Array.isArray(record.data) ? record.data : [];
  const first = asRecord(data[0]);
  if (typeof first.b64_json === 'string' && first.b64_json.trim() !== '') {
    return base64ToDataUrl(first.b64_json);
  }
  if (typeof first.url === 'string' && /^https?:\/\/|data:image\//i.test(first.url)) {
    return first.url;
  }
  return '';
}

async function generateWithOpenAi(
  profile: { url: string; key: string; model: string },
  prompt: string,
  fetchImpl: ImageGenFetch,
  signal?: AbortSignal,
): Promise<ImageGenResult> {
  const fail = (error: string): ImageGenResult => ({ ok: false, dataUrl: '', format: 'openai', error });
  let base = profile.url.trim().replace(/\/+$/, '');
  if (base === '') return fail('未配置绘图 URL：请到「设置 → 绘图配置」填写后保存。');
  if (!/\/v\d+$/i.test(base)) base = `${base}/v1`;
  if (!/\/images\/generations$/i.test(base)) base = `${base}/images/generations`;
  let response: Awaited<ReturnType<ImageGenFetch>>;
  try {
    response = await fetchImpl(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${profile.key}` },
      body: JSON.stringify({ model: profile.model, prompt, n: 1, response_format: 'b64_json' }),
      signal,
    });
  } catch (error) {
    return fail(`绘图请求失败：${error instanceof Error ? error.message : String(error)}`);
  }
  if (!response.ok) {
    const detail = await readErrorText(response);
    const status = typeof response.status === 'number' ? response.status : 0;
    return fail(`绘图 API 返回 ${status || '错误'}${detail ? `：${detail}` : ''}`);
  }
  const raw = typeof response.text === 'function' ? await response.text() : '';
  const dataUrl = extractDataUrlFromOpenAi(raw);
  if (dataUrl === '') return fail('绘图 API 响应中没有图片数据。');
  return { ok: true, dataUrl, format: 'openai' };
}

function extractDataUrlFromGemini(raw: string): string {
  const parsed = (() => {
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  })();
  const record = asRecord(parsed);
  const candidates = Array.isArray(record.candidates) ? record.candidates : [];
  const content = asRecord(asRecord(candidates[0]).content);
  const parts = Array.isArray(content.parts) ? content.parts : [];
  for (const part of parts) {
    const recordPart = asRecord(part);
    const inline = asRecord(recordPart.inline_data ?? recordPart.inlineData);
    const mime = str(inline.mime_type ?? inline.mimeType, 'image/png');
    const data = str(inline.data);
    if (data !== '') return base64ToDataUrl(data, mime);
  }
  return '';
}

function buildGeminiImagesUrl(url: string, model: string): string {
  let base = url.trim().replace(/\/+$/, '');
  if (/:generateContent$/i.test(base)) return base;
  if (!/\/v1beta$/i.test(base)) {
    base = base.replace(/\/v1beta\/models$/i, '/v1beta');
    if (!/\/v1beta$/i.test(base)) base = `${base}/v1beta`;
  }
  return `${base}/models/${encodeURIComponent(model)}:generateContent`;
}

async function generateWithGemini(
  profile: { url: string; key: string; model: string },
  prompt: string,
  fetchImpl: ImageGenFetch,
  signal?: AbortSignal,
): Promise<ImageGenResult> {
  const fail = (error: string): ImageGenResult => ({ ok: false, dataUrl: '', format: 'gemini', error });
  const endpoint = buildGeminiImagesUrl(profile.url, profile.model);
  const headers: Record<string, string> = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (/generativelanguage\.googleapis\.com/i.test(endpoint)) headers['x-goog-api-key'] = profile.key;
  else headers.Authorization = `Bearer ${profile.key}`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: String(prompt || '') }] }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
  };
  let response: Awaited<ReturnType<ImageGenFetch>>;
  try {
    response = await fetchImpl(endpoint, { method: 'POST', headers, body: JSON.stringify(body), signal });
  } catch (error) {
    return fail(`绘图请求失败：${error instanceof Error ? error.message : String(error)}`);
  }
  if (!response.ok) {
    const detail = await readErrorText(response);
    const status = typeof response.status === 'number' ? response.status : 0;
    return fail(`绘图 API 返回 ${status || '错误'}${detail ? `：${detail}` : ''}`);
  }
  const raw = typeof response.text === 'function' ? await response.text() : '';
  const dataUrl = extractDataUrlFromGemini(raw);
  if (dataUrl === '') return fail('绘图 API 响应中没有图片数据（模型可能不支持生图）。');
  return { ok: true, dataUrl, format: 'gemini' };
}

export interface GenerateImageOptions {
  /** 覆盖格式（缺省用配置里的 apiFormat）。 */
  format?: ImageGenFormat;
  /** 注入 fetch（测试用）。 */
  fetchImpl?: ImageGenFetch;
  /** 取消信号。 */
  signal?: AbortSignal;
  /** 超时毫秒；默认 120000（生图较慢）。 */
  timeoutMs?: number;
}

/**
 * 生成一张真实图片：绘图配置（旧键 phone_novelai_config）+ 提示词 → data URL。
 * 与旧版一致：前缀/后缀按配置拼接；NovelAI 响应为 ZIP 需解包。
 */
export async function generateImage(prompt: string, options: GenerateImageOptions = {}): Promise<ImageGenResult> {
  const config = loadImageGenConfig();
  const format: ImageGenFormat = options.format ?? (config.apiFormat as ImageGenFormat) ?? 'novelai';
  const profile = resolveProfile(config, format);
  const fail = (error: string): ImageGenResult => ({ ok: false, dataUrl: '', format, error });
  if (profile.url.trim() === '' || profile.key.trim() === '') {
    return fail('未配置绘图 API：请到「设置 → 绘图配置」填写地址、密钥与模型并保存。');
  }
  if (profile.model.trim() === '') {
    return fail('未配置绘图模型：请到「设置 → 绘图配置」选择或输入模型。');
  }
  const fetchImpl = options.fetchImpl ?? defaultFetch();
  if (!fetchImpl) return fail('当前环境不支持 fetch，无法调用绘图 API。');
  const finalPrompt = composeImagePrompt(config, prompt, format);
  if (finalPrompt.trim() === '') return fail('提示词为空，无法生图。');

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0 ? options.timeoutMs : 120_000;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    if (format === 'openai') return await generateWithOpenAi(profile, finalPrompt, fetchImpl, controller?.signal);
    if (format === 'gemini') return await generateWithGemini(profile, finalPrompt, fetchImpl, controller?.signal);
    return await generateWithNovelai(profile, finalPrompt, config, fetchImpl, controller?.signal);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
