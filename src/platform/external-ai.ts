/**
 * 小手机 · 外部 AI 调用适配层（旧版 `callAiWithPreset` 的一致实现）
 *
 * 与旧脚本 V6.19 一致：手机内部的「生成 / 刷新」（自动回复、论坛/动态/直播/邮箱/
 * 地图/日历/日记/人物/相机画面/浏览器搜索、联网曲库搜索）都走用户在
 * 「设置 → API 配置」里自填的 OpenAI 兼容 / Gemini 接口；每个视图按
 * `viewApiMap` 决定用主 API 还是副 API；格式指导取自
 * 「设置 → 预设配置 → 自动填充」保存的旧键 `phone_other_settings.formatGuide[view]`。
 *
 * 与旧版一致的限制：配置只保存在本机浏览器；密钥不写入角色卡、不打印到日志。
 * 主剧情仍由酒馆当前模型负责；本模块只服务手机 App 内部的显式「生成/刷新」动作。
 *
 * 请求全部支持注入 fetch（测试用）；网络错误 / HTTP 错误 / 空回复都返回
 * `{ ok:false, error }`，绝不抛未捕获异常，调用方只看 `ok`。
 */
import { readAutoFillFormatGuide } from '../modules/settings/preset-config';

/** 与 settings/api-config.ts 相同的旧 localStorage 键。 */
export const EXTERNAL_AI_CONFIG_KEY = 'phone_api_config';
export const EXTERNAL_AI_FORMAT_GUIDE_KEY = 'phone_other_settings';

export type ExternalAiProfile = 'primary' | 'secondary';

export interface ExternalAiProfileConfig {
  url: string;
  key: string;
  model: string;
  apiFormat: 'openai' | 'gemini';
  temperature: number;
  streaming: boolean;
}

export interface ExternalAiConfig {
  enableSecondApi: boolean;
  primary: ExternalAiProfileConfig;
  secondary: ExternalAiProfileConfig;
  viewApiMap: Record<string, ExternalAiProfile>;
}

export type ExternalAiFetch = (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string; signal?: AbortSignal }) => Promise<{
  ok: boolean;
  status?: number;
  statusText?: string;
  text?: () => Promise<string>;
}>;

export interface ExternalAiCallOptions {
  signal?: AbortSignal;
  /** 旧版视图 key（data / plotCharacters / privateChat / groupChat / forum / live / email / map / diary / calendar / camera / browser …）。 */
  view: string;
  /** 用户提示（包含要生成的说明与数据上下文）。 */
  user: string;
  /** 附加 system 内容；格式指导（若配置了）会自动拼在最前。 */
  system?: string;
  /** 覆盖温度（0–2）；缺省用 API 配置里的值。 */
  temperature?: number;
  /** 超时毫秒数；默认 60000。 */
  timeoutMs?: number;
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
}

export interface ExternalAiCallResult {
  ok: boolean;
  /** 成功时的模型文本；失败为空串。 */
  text: string;
  /** 失败原因（可读，面向提示/日志）。 */
  error?: string;
  /** 本次使用的 API 配置。 */
  profile: ExternalAiProfile;
  model: string;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function num(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = typeof value === 'number' && Number.isFinite(value) ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function storageOrNull(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function normalizeProfile(raw: unknown): ExternalAiProfileConfig {
  const record = asRecord(raw);
  const format = str(record.apiFormat) === 'gemini' ? 'gemini' : 'openai';
  return {
    url: str(record.url).trim(),
    key: str(record.key).trim(),
    model: str(record.model).trim(),
    apiFormat: format,
    temperature: num(record.temperature, 1, 0, 2),
    streaming: record.streaming === true,
  };
}

/** 读取旧键 `phone_api_config`；缺/坏时返回空配置（未配置任何 URL/Key）。 */
export function readExternalAiConfig(storage: Storage | null = storageOrNull()): ExternalAiConfig {
  const empty: ExternalAiConfig = {
    enableSecondApi: false,
    primary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
    secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
    viewApiMap: {},
  };
  const storage2 = storage ?? storageOrNull();
  if (!storage2) return empty;
  let raw: unknown = null;
  try {
    const text = storage2.getItem(EXTERNAL_AI_CONFIG_KEY);
    if (!text) return empty;
    raw = JSON.parse(text);
  } catch {
    return empty;
  }
  const record = asRecord(raw);
  const config: ExternalAiConfig = {
    enableSecondApi: record.enableSecondApi === true,
    primary: normalizeProfile(record.primary),
    secondary: normalizeProfile(record.secondary),
    viewApiMap: {},
  };
  const map = asRecord(record.viewApiMap);
  for (const [key, value] of Object.entries(map)) {
    config.viewApiMap[key] = value === 'secondary' ? 'secondary' : 'primary';
  }
  return config;
}

/** 某个视图是否已配置可用 API（有 URL + Key）。 */
export function isExternalAiConfigured(view?: string, storage: Storage | null = storageOrNull()): boolean {
  const config = readExternalAiConfig(storage);
  const profile = pickProfile(config, view);
  const chosen = profile === 'secondary' ? config.secondary : config.primary;
  return chosen.url.trim() !== '' && chosen.key.trim() !== '';
}

function pickProfile(config: ExternalAiConfig, view?: string): ExternalAiProfile {
  if (!config.enableSecondApi) return 'primary';
  const mapped = view ? config.viewApiMap[view] : undefined;
  return mapped === 'secondary' ? 'secondary' : 'primary';
}

/** OpenAI 兼容地址规范化：补 `/v1/chat/completions`（旧版同规则）。 */
export function buildChatCompletionsUrl(url: string): string {
  let base = url.trim().replace(/\/+$/, '');
  if (!base) return '';
  if (!/\/v\d+$/i.test(base) && !/\/chat\/completions$/i.test(base) && !/\/v\d+\//i.test(base)) {
    base = `${base}/v1`;
  }
  if (/\/chat\/completions$/i.test(base)) return base;
  return `${base}/chat/completions`;
}

/** Gemini 地址规范化：`{base}/v1beta/models/{model}:generateContent`。 */
export function buildGeminiGenerateUrl(url: string, model: string, key: string): string {
  let base = url.trim().replace(/\/+$/, '');
  if (!/\/v1beta$/i.test(base)) {
    base = base.replace(/\/v1beta\/models$/i, '/v1beta');
    if (!/\/v1beta$/i.test(base)) base = `${base}/v1beta`;
  }
  const suffix = `models/${encodeURIComponent(model)}:generateContent`;
  const separator = base.includes('?') ? '&' : '?';
  return `${base}/${suffix}${separator}key=${encodeURIComponent(key)}`;
}

/** 旧版同款格式指导：`phone_other_settings.formatGuide[view]`；没配置返回空串。 */
export function getExternalAiFormatGuide(view: string): string {
  return readAutoFillFormatGuide(view);
}

function buildMessages(options: ExternalAiCallOptions, guide: string): Array<{ role: 'system' | 'user'; content: string }> {
  const messages: Array<{ role: 'system' | 'user'; content: string }> = [];
  const systemParts = [guide.trim(), (options.system ?? '').trim()].filter(part => part !== '');
  if (systemParts.length > 0) messages.push({ role: 'system', content: systemParts.join('\n\n') });
  messages.push({ role: 'user', content: options.user });
  return messages;
}

function defaultFetch(): ExternalAiFetch | null {
  const impl = (globalThis as unknown as { fetch?: unknown }).fetch;
  return typeof impl === 'function' ? (impl as ExternalAiFetch) : null;
}

async function readErrorText(response: { text?: () => Promise<string> }): Promise<string> {
  try {
    const text = typeof response.text === 'function' ? await response.text() : '';
    return text.trim().slice(0, 300);
  } catch {
    return '';
  }
}

/** 调外部 AI；与旧版 callAiWithPreset 一致：格式指导 + 用户提示 → 模型文本。 */
export async function callExternalAi(options: ExternalAiCallOptions): Promise<ExternalAiCallResult> {
  const config = readExternalAiConfig();
  const profile = pickProfile(config, options.view);
  const chosen = profile === 'secondary' ? config.secondary : config.primary;
  const fail = (error: string): ExternalAiCallResult => ({ ok: false, text: '', error, profile, model: chosen.model });
  if (chosen.url.trim() === '' || chosen.key.trim() === '') {
    return fail('未配置 API 地址或密钥：请到「设置 → API 配置」填写后保存。');
  }
  if (chosen.model.trim() === '') {
    return fail('未配置模型：请到「设置 → API 配置」选择或输入模型 ID。');
  }
  const fetchImpl = options.fetchImpl ?? defaultFetch();
  if (!fetchImpl) return fail('当前环境不支持 fetch，无法调用外部 API。');

  const guide = getExternalAiFormatGuide(options.view);
  const messages = buildMessages(options, guide);
  const temperature = typeof options.temperature === 'number' && Number.isFinite(options.temperature)
    ? Math.min(2, Math.max(0, options.temperature))
    : chosen.temperature;
  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0 ? options.timeoutMs : 60_000;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const abort = () => controller?.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  if (options.signal?.aborted) abort();
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    let response: Awaited<ReturnType<ExternalAiFetch>>;
    if (chosen.apiFormat === 'gemini') {
      const url = buildGeminiGenerateUrl(chosen.url, chosen.model, chosen.key);
      const systemText = messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n');
      const userText = messages.filter(m => m.role === 'user').map(m => m.content).join('\n\n');
      const body: UnknownRecord = {
        contents: [{ role: 'user', parts: [{ text: userText }] }],
        generationConfig: { temperature },
      };
      if (systemText) body.systemInstruction = { parts: [{ text: systemText }] };
      response = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller?.signal,
      });
    } else {
      const url = buildChatCompletionsUrl(chosen.url);
      response = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chosen.key}` },
        body: JSON.stringify({ model: chosen.model, messages, temperature, stream: false }),
        signal: controller?.signal,
      });
    }
    if (!response.ok) {
      const detail = await readErrorText(response);
      const status = typeof response.status === 'number' ? response.status : 0;
      return fail(`外部 API 返回 ${status || '错误'}${detail ? `：${detail}` : ''}`);
    }
    const raw = typeof response.text === 'function' ? await response.text() : '';
    const text = extractAiText(raw, chosen.apiFormat);
    if (text.trim() === '') return fail('外部 API 返回了空回复。');
    return { ok: true, text, profile, model: chosen.model };
  } catch (error) {
    const aborted = typeof (error as { name?: string })?.name === 'string' && (error as { name?: string }).name === 'AbortError';
    return fail(aborted ? `外部 AI 请求超时（${Math.round(timeoutMs / 1000)} 秒）。` : `外部 AI 请求失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    options.signal?.removeEventListener("abort", abort);
    if (timer) clearTimeout(timer);
  }
}

/** 从 OpenAI / Gemini 响应体中取文本；解析失败返回空串。 */
export function extractAiText(rawBody: string, apiFormat: 'openai' | 'gemini'): string {
  try {
    const parsed = JSON.parse(rawBody) as unknown;
    const record = asRecord(parsed);
    if (apiFormat === 'gemini') {
      const candidates = Array.isArray(record.candidates) ? record.candidates : [];
      const first = asRecord(candidates[0]);
      const content = asRecord(first.content);
      const parts = Array.isArray(content.parts) ? content.parts : [];
      return parts.map(part => str(asRecord(part).text)).filter(part => part !== '').join('');
    }
    const choices = Array.isArray(record.choices) ? record.choices : [];
    const first = asRecord(choices[0]);
    const message = asRecord(first.message);
    const content = message.content;
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
      return content.map(part => str(asRecord(part).text)).filter(part => part !== '').join('');
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * 从模型回复中提取 JSON（旧版 parseJsonFromResponse 的等价实现）：
 * 1. 直接 JSON.parse；
 * 2. ```json / ``` 围栏；
 * 3. 第一个 `{` 到与之配对的 `}`（大括号计数）。
 */
export function extractJsonPayload(text: string): unknown | null {
  const input = String(text ?? '').trim();
  if (input === '') return null;
  const tryParse = (candidate: string): unknown | null => {
    try {
      return JSON.parse(candidate) as unknown;
    } catch {
      return null;
    }
  };
  const direct = tryParse(input);
  if (direct !== null) return direct;
  const fence = input.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence?.[1]) {
    const parsed = tryParse(fence[1].trim());
    if (parsed !== null) return parsed;
  }
  const start = input.indexOf('{');
  if (start >= 0) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let index = start; index < input.length; index += 1) {
      const char = input[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === '\\') escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === '{') depth += 1;
      else if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          const parsed = tryParse(input.slice(start, index + 1));
          if (parsed !== null) return parsed;
          break;
        }
      }
    }
  }
  return null;
}
