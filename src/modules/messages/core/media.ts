/**
 * 小手机 2 · 语音 / 图片消息标记（纯逻辑，无 Vue / DOM / 酒馆 API 依赖）
 *
 * 旧版 V6.19 用 `type: voice/image/imgdesc` 等字段表示消息类型；新版消息是
 * 「一行一条：18 位编号 时间 [群聊发言人] 正文」的纯文本重写，因此语音 / 图片
 * 用正文行里的**标记**表达，时间、发言人、编号、引用、@ 规则完全不变：
 *
 *   语音：`[语音 8秒] 怎么还不睡`
 *         - 可省略时长：`[语音] 怎么还不睡`（durationSec = 0 表示未知）
 *         - 可选语音地址：`[语音 8秒](https://example.com/a.mp3) 怎么还不睡`
 *         - 转文字稿可省略：`[语音 8秒]`
 *   图片：`[图片：海边的夕阳]` / `[图片：海边的夕阳](https://example.com/a.jpg)`
 *         - 描述写在方括号外：`[图片] 海边的夕阳`
 *         - 描述可以省略：`[图片]`（显示蓝底图描述占位卡）
 *         - URL 可省略；`[图片] 描述 (https://...)` 也能识别
 *
 * 约定：
 * - 标记必须位于正文开头；允许前面带 `@18位编号` 引用 token（格式化器补引用时会这样写），
 *   也允许私聊行里先写一遍对方网名（`21:34 奈奈 [语音 8秒] 你好`，解析器会去掉网名）。
 * - `text`（解析结果的正文）保留整行原始写法（含标记），所以引用摘要、提示词、
 *   消息管理、搜索都天然能看到 `[语音 8秒]` / `[图片：描述]`；具体转写/描述由
 *   `parseMediaBody(text).content` 取出。
 * - URL 只接受 http(s) 或受控的 data:image / data:audio 栅格数据；其余一律丢弃并
 *   退化为占位卡（不渲染、不裂图、不把危险地址回写到状态）。`data:image/svg+xml` 拒绝。
 * - 标记只影响类型识别，不会修改正文里的 @引用 / @网名 解析（URL 里的 @ 会被遮住）。
 */

/** 消息类型：text=普通文本（默认，与旧数据兼容）；voice=语音；image=图片。 */
export type PhoneMessageType = 'text' | 'voice' | 'image';

/** 语音消息的结构化信息。转文字稿在 `text` / `parseMediaBody(text).content` 里。 */
export interface VoiceMedia {
  type: 'voice';
  /** 时长（秒）；0 表示未知（只写了 `[语音]` 或没写秒数）。 */
  durationSec: number;
  /** 可选音频地址（http(s) 或 data:audio/...；已通过安全校验）。 */
  audioUrl?: string;
}

/** 图片消息的结构化信息。图片描述在 `text` / `parseMediaBody(text).content` 里。 */
export interface ImageMedia {
  type: 'image';
  /** 可选图片地址（http(s) 或 data:image/...；已通过安全校验）；没有则显示占位卡。 */
  url?: string;
}

export type PhoneMedia = VoiceMedia | ImageMedia;

/** 解析正文行得到的结果。 */
export interface ParsedMediaBody {
  /** 消息类型；普通文本为 'text'。 */
  messageType: PhoneMessageType;
  /** 语音 / 图片的结构化信息；普通文本为 null。 */
  media: PhoneMedia | null;
  /** 去掉标记（和标记携带的 URL）后的内容：语音转写 / 图片描述；普通文本等于原文。 */
  content: string;
  /** 写在方括号里的图片描述（`[图片：描述]`）；没有则 ''。 */
  inlineDescription: string;
  /** 是否识别到语音 / 图片标记。 */
  hasMediaMarker: boolean;
  /** 被丢弃的不安全 / 类型不符的 URL（仅用于 onIssue 报告与校验提示）；没有则 undefined。 */
  rejectedUrl?: string;
}

/** 媒体 URL 最大长度（过长的不接受，避免把状态存档撑大 / 注入奇怪的长串）。 */
export const MAX_MEDIA_URL_LENGTH = 4096;
/** 语音时长上限（秒）。 */
export const MAX_VOICE_DURATION_SEC = 3600;
/** 图片描述最大字符数（按 Unicode 码点计）。 */
export const MAX_IMAGE_DESCRIPTION_CHARS = 300;
/** 语音转写最大字符数（按 Unicode 码点计）。 */
export const MAX_VOICE_TRANSCRIPT_CHARS = 2000;

/** `@18位编号` 一律先遮掉，避免被当成普通 @网名。 */
const QUOTE_TOKEN_RE = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g;
/** 正文开头允许出现的一个或多个 `@18位编号` 引用 token（格式化器补引用时的写法）。 */
const LEADING_QUOTE_RE = /^(?:@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])\s*)+/;

/**
 * 语音标记：`[语音 8秒]` / `[语音：8秒]` / `[语音8s]` / `[语音消息]` / `[语音]`。
 * 第 1 组是秒数（可省略）；第 2 组是标记后的剩余内容（可能带 (url) 与转写）。
 */
const VOICE_MARKER_RE =
  /^\[语音(?:消息)?\s*(?:[:：]\s*)?(?:(\d{1,4})\s*(?:秒钟?|s|sec(?:onds?)?)?\s*)?\](.*)$/;

/**
 * 图片标记：`[图片：描述]` / `[图片] 描述` / `[图片消息] 描述`。
 * 第 1 组是方括号里的描述（可省略）；第 2 组是标记后的剩余内容（可能带 (url) 与补充描述）。
 */
const IMAGE_MARKER_RE = /^\[图片(?:消息)?\s*(?:[:：]\s*([^\]\n]*?))?\s*\](.*)$/;

/** http(s) 链接：必须有主机名，禁止空白、引号、尖括号、反引号与控制字符。 */
const HTTP_URL_RE = /^https?:\/\/[^\s/?#"'<>`]+(?:[/?#][^\s"'<>`]*)?$/i;
/** 只接受常见栅格图片的 data URL（拒绝 svg）。 */
const IMAGE_DATA_URL_RE = /^data:image\/(?:png|jpe?g|gif|webp|avif|bmp);base64,[A-Za-z0-9+/=]+$/i;
/** 语音 data URL（常见音频类型）。 */
const AUDIO_DATA_URL_RE = /^data:audio\/(?:mpeg|mp3|wav|x-wav|ogg|opus|webm|mp4|aac);base64,[A-Za-z0-9+/=]+$/i;
/** 看起来像 URL（带协议或协议相对）：用于把危险地址识别为“被拒绝的 URL”而不是普通描述文字。 */
const URL_SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

function candidateText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function normalizeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (url === '' || url.length > MAX_MEDIA_URL_LENGTH) return '';
  return url;
}

/** 是否是安全的图片地址：http(s) 或 data:image/png|jpeg|gif|webp|avif|bmp。 */
export function isSafeImageUrl(value: unknown): value is string {
  const url = normalizeUrl(value);
  if (url === '') return false;
  return HTTP_URL_RE.test(url) || IMAGE_DATA_URL_RE.test(url);
}

/** 是否是安全的语音地址：http(s) 或 data:audio/...；也接受本地录音的 blob:（仅 UI 用）。 */
export function isSafeAudioUrl(value: unknown): value is string {
  const url = normalizeUrl(value);
  if (url === '') return false;
  if (HTTP_URL_RE.test(url) || AUDIO_DATA_URL_RE.test(url)) return true;
  return /^blob:/i.test(url);
}

/** 按媒体类型校验 URL。 */
export function isSafeMediaUrl(value: unknown, type: 'image' | 'voice'): boolean {
  return type === 'image' ? isSafeImageUrl(value) : isSafeAudioUrl(value);
}

/** 把任意输入规范成合法的语音时长（0–3600 的整数；非法值按 0=未知）。 */
export function normalizeVoiceDuration(value: unknown): number {
  let numeric = Number.NaN;
  if (typeof value === 'number') numeric = value;
  else if (typeof value === 'string' && value.trim() !== '') numeric = Number(value.trim());
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(Math.max(Math.round(numeric), 0), MAX_VOICE_DURATION_SEC);
}

// ---------------------------------------------------------------------------
// 正文解析
// ---------------------------------------------------------------------------

type UrlClassification =
  | { kind: 'url'; url: string }
  | { kind: 'rejected'; raw: string }
  | { kind: 'none' };

function classifyParenUrl(candidate: string, type: 'audio' | 'image'): UrlClassification {
  const raw = candidate.trim();
  if (raw === '') return { kind: 'none' };
  if (type === 'audio' ? isSafeAudioUrl(raw) : isSafeImageUrl(raw)) {
    // blob: 只用于本机录音回放，不接受来自文本的 blob: 地址。
    if (/^blob:/i.test(raw)) return { kind: 'rejected', raw };
    return { kind: 'url', url: raw };
  }
  // 普通括号词（如「（笑）」）不是 URL，保留为描述 / 转写文字；只有像 URL 的才判为被拒绝。
  if (URL_SCHEME_RE.test(raw) || raw.startsWith('//')) return { kind: 'rejected', raw };
  return { kind: 'none' };
}

interface ParenCandidate {
  inside: string;
  start: number;
  end: number;
}

/** 紧跟标记后的整段 `(候选)`；候选内允许再出现括号（如 `(javascript:alert(1))`）。 */
function readLeadingParen(remainder: string): ParenCandidate | null {
  const match = /^\s*[（(]\s*(.*?)\s*[)）](?=\s|$)/.exec(remainder);
  if (!match || match[1] === undefined) return null;
  return { inside: match[1], start: match.index, end: match.index + match[0].length };
}

/** 在正文末尾找 `(URL)`；从右往左挑“看起来像 URL”的那个候选（支持 URL 里带括号）。 */
function findTrailingUrl(
  remainder: string,
  type: 'audio' | 'image',
): (UrlClassification & { start: number; end: number }) | null {
  const trimmedEnd = remainder.replace(/\s+$/, '');
  if (trimmedEnd === '' || !/[)）]$/.test(trimmedEnd)) return null;
  const tail = trimmedEnd.slice(0, -1);
  let found: (UrlClassification & { start: number; end: number }) | null = null;
  for (let index = 0; index < tail.length; index += 1) {
    const ch = tail[index];
    if (ch !== '(' && ch !== '（') continue;
    const inside = tail.slice(index + 1).trim();
    if (inside === '' || /\s/.test(inside)) continue;
    const classified = classifyParenUrl(inside, type);
    if (classified.kind !== 'none') {
      // 越靠右的候选越可能是真正的 URL 后缀。
      found = { ...classified, start: index, end: trimmedEnd.length };
    }
  }
  return found;
}

function parseVoiceRest(rest: string): ParsedMediaBody | null {
  const match = VOICE_MARKER_RE.exec(rest);
  if (!match) return null;

  const durationSec = match[1] === undefined ? 0 : normalizeVoiceDuration(Number(match[1]));
  let remainder = match[2] ?? '';
  let audioUrl = '';
  let rejectedUrl: string | undefined;

  const leading = readLeadingParen(remainder);
  if (leading) {
    const classified = classifyParenUrl(leading.inside, 'audio');
    if (classified.kind === 'url') {
      audioUrl = classified.url;
      remainder = remainder.slice(leading.end);
    } else if (classified.kind === 'rejected') {
      rejectedUrl = classified.raw;
      remainder = remainder.slice(leading.end);
    }
  }

  if (audioUrl === '' && rejectedUrl === undefined) {
    const trailing = findTrailingUrl(remainder, 'audio');
    if (trailing) {
      if (trailing.kind === 'url') audioUrl = trailing.url;
      else if (trailing.kind === 'rejected') rejectedUrl = trailing.raw;
      remainder = remainder.slice(0, trailing.start);
    }
  }

  const content = remainder.replace(/\s+/g, ' ').trim();
  const media: VoiceMedia = {
    type: 'voice',
    durationSec,
    ...(audioUrl !== '' ? { audioUrl } : {}),
  };
  return {
    messageType: 'voice',
    media,
    content,
    inlineDescription: '',
    hasMediaMarker: true,
    ...(rejectedUrl !== undefined ? { rejectedUrl } : {}),
  };
}

function parseImageRest(rest: string): ParsedMediaBody | null {
  const match = IMAGE_MARKER_RE.exec(rest);
  if (!match) return null;

  const inlineDescription = candidateText(match[1] ?? '', MAX_IMAGE_DESCRIPTION_CHARS);
  let remainder = match[2] ?? '';
  let url = '';
  let rejectedUrl: string | undefined;

  const leading = readLeadingParen(remainder);
  if (leading) {
    const classified = classifyParenUrl(leading.inside, 'image');
    if (classified.kind === 'url') {
      url = classified.url;
      remainder = remainder.slice(leading.end);
    } else if (classified.kind === 'rejected') {
      rejectedUrl = classified.raw;
      remainder = remainder.slice(leading.end);
    }
  }

  if (url === '' && rejectedUrl === undefined) {
    const trailing = findTrailingUrl(remainder, 'image');
    if (trailing) {
      if (trailing.kind === 'url') url = trailing.url;
      else if (trailing.kind === 'rejected') rejectedUrl = trailing.raw;
      remainder = remainder.slice(0, trailing.start);
    }
  }

  const trailing = remainder.replace(/\s+/g, ' ').trim();
  const contentParts = [inlineDescription, trailing].filter(part => part !== '');
  const content = contentParts.join(' ').replace(/\s+/g, ' ').trim().slice(0, MAX_IMAGE_DESCRIPTION_CHARS);

  const media: ImageMedia = { type: 'image', ...(url !== '' ? { url } : {}) };
  return {
    messageType: 'image',
    media,
    content,
    inlineDescription,
    hasMediaMarker: true,
    ...(rejectedUrl !== undefined ? { rejectedUrl } : {}),
  };
}

/**
 * 解析一条消息的正文，识别语音 / 图片标记。
 * 普通文本原样返回 `messageType: 'text'`、`media: null`，不改变任何原有语义。
 * 永不抛错；不修改入参。
 */
export function parseMediaBody(body: string): ParsedMediaBody {
  const text = typeof body === 'string' ? body : '';
  const leading = LEADING_QUOTE_RE.exec(text)?.[0] ?? '';
  const rest = leading === '' ? text : text.slice(leading.length);

  if (rest.startsWith('[语音')) {
    const voice = parseVoiceRest(rest);
    if (voice !== null) return voice;
  }
  if (rest.startsWith('[图片')) {
    const image = parseImageRest(rest);
    if (image !== null) return image;
  }
  return {
    messageType: 'text',
    media: null,
    content: text,
    inlineDescription: '',
    hasMediaMarker: false,
  };
}

/** 只取展示用内容：语音=转文字稿，图片=描述，普通文本=原文（去掉首尾空白）。 */
export function mediaContentOf(body: string): string {
  return parseMediaBody(body).content;
}

/**
 * 把旧 / 半新记录归一成 `messageType + media`：
 * - 优先相信显式声明的类型（`text/voice/image`），缺失 / 非法时按正文标记推断；
 * - 显式媒体字段与正文标记互为兜底；URL 必须仍然通过安全校验；
 * - `type: 'text'` 明确声明时，即使正文以 `[语音…]` 开头也保持纯文本。
 */
export function resolveMessageMeta(
  text: unknown,
  explicitType?: unknown,
  explicitMedia?: unknown,
): { messageType: PhoneMessageType; media: PhoneMedia | null } {
  const body = typeof text === 'string' ? text : '';
  const derived = parseMediaBody(body);
  const explicit = explicitType === 'voice' || explicitType === 'image' || explicitType === 'text'
    ? explicitType
    : undefined;
  const type: PhoneMessageType = explicit ?? derived.messageType;
  if (type === 'text') return { messageType: 'text', media: null };

  const rawMedia: Record<string, unknown> =
    typeof explicitMedia === 'object' && explicitMedia !== null && !Array.isArray(explicitMedia)
      ? (explicitMedia as Record<string, unknown>)
      : {};

  if (type === 'voice') {
    const storedDuration = rawMedia.durationSec ?? rawMedia.duration ?? rawMedia.seconds;
    const durationSec = Number.isFinite(Number(storedDuration))
      ? normalizeVoiceDuration(storedDuration)
      : derived.media?.type === 'voice'
        ? derived.media.durationSec
        : 0;
    const storedUrl = isSafeAudioUrl(rawMedia.audioUrl) ? rawMedia.audioUrl.trim() : '';
    const derivedUrl = derived.media?.type === 'voice' ? derived.media.audioUrl ?? '' : '';
    const audioUrl = storedUrl !== '' ? storedUrl : derivedUrl;
    return {
      messageType: 'voice',
      media: { type: 'voice', durationSec, ...(audioUrl !== '' ? { audioUrl } : {}) },
    };
  }

  const storedUrl = isSafeImageUrl(rawMedia.url) ? rawMedia.url.trim() : '';
  const derivedUrl = derived.media?.type === 'image' ? derived.media.url ?? '' : '';
  const url = storedUrl !== '' ? storedUrl : derivedUrl;
  return { messageType: 'image', media: { type: 'image', ...(url !== '' ? { url } : {}) } };
}

// ---------------------------------------------------------------------------
// 出站（用户发出的手机消息）写法
// ---------------------------------------------------------------------------

export interface ComposeVoiceInput {
  /** 录音 / 手动填写的时长（秒）；必须 ≥1。 */
  durationSec?: number | string | null;
  /** 转文字稿（可选）；换行 / 连续空白会压成单个空格。 */
  transcript?: string | null;
}

export interface ComposeVoiceResult {
  ok: boolean;
  error?: string;
  /** 可直接交给 `sendPhoneMessage` 的正文：`[语音 8秒] 文字`。 */
  text?: string;
  durationSec?: number;
  transcript?: string;
}

export interface ComposeImageInput {
  /** 图片描述（必填）；换行 / 连续空白压成单个空格，`]` 换成全角 `］` 以免破坏标记。 */
  description?: string | null;
  /** 可选图片地址：http(s) 或 data:image/... 栅格数据；空表示用占位卡。 */
  url?: string | null;
}

export interface ComposeImageResult {
  ok: boolean;
  error?: string;
  /** 可直接交给 `sendPhoneMessage` 的正文：`[图片：描述]` 或 `[图片：描述](url)`。 */
  text?: string;
  description?: string;
  url?: string;
}

/** 语音消息：校验并生成 `[语音 N秒] 转写`（无转写则只有 `[语音 N秒]`）。 */
export function composeVoiceMessage(input: ComposeVoiceInput = {}): ComposeVoiceResult {
  const raw = input.durationSec;
  const numeric =
    typeof raw === 'number'
      ? raw
      : typeof raw === 'string' && raw.trim() !== ''
        ? Number(raw.trim())
        : Number.NaN;
  if (!Number.isFinite(numeric)) {
    return { ok: false, error: '请先录音或填写语音时长（秒）。' };
  }
  const durationSec = Math.round(numeric);
  if (durationSec < 1) return { ok: false, error: '语音时长至少 1 秒。' };
  if (durationSec > MAX_VOICE_DURATION_SEC) {
    return { ok: false, error: `语音时长不能超过 ${MAX_VOICE_DURATION_SEC} 秒。` };
  }

  const transcript = candidateText(input.transcript, MAX_VOICE_TRANSCRIPT_CHARS + 1);
  if (Array.from(transcript).length > MAX_VOICE_TRANSCRIPT_CHARS) {
    return { ok: false, error: `语音转文字稿不能超过 ${MAX_VOICE_TRANSCRIPT_CHARS} 字。` };
  }
  const text = transcript === '' ? `[语音 ${durationSec}秒]` : `[语音 ${durationSec}秒] ${transcript}`;
  return { ok: true, text, durationSec, transcript };
}

/** 图片消息：校验描述（必填）与 URL（可选），生成 `[图片：描述]` / `[图片：描述](url)`。 */
export function composeImageMessage(input: ComposeImageInput = {}): ComposeImageResult {
  const normalized = candidateText(input.description, MAX_IMAGE_DESCRIPTION_CHARS + 1);
  if (normalized === '') {
    return { ok: false, error: '请填写图片描述（例如：夕阳下的海边）。' };
  }
  if (Array.from(normalized).length > MAX_IMAGE_DESCRIPTION_CHARS) {
    return { ok: false, error: `图片描述不能超过 ${MAX_IMAGE_DESCRIPTION_CHARS} 字。` };
  }
  // `]` 会提前闭合标记，统一换成全角 `］`；`[` 在描述里不影响解析。
  const description = normalized.replace(/\]/g, '］');
  const rawUrl = typeof input.url === 'string' ? input.url.trim() : '';
  if (rawUrl !== '' && !isSafeImageUrl(rawUrl)) {
    return {
      ok: false,
      error: '图片链接无效：仅支持 http(s) 链接或 data:image 图片数据（png/jpg/gif/webp/avif/bmp）。',
    };
  }
  const text = rawUrl === '' ? `[图片：${description}]` : `[图片：${description}](${rawUrl})`;
  return { ok: true, text, description, url: rawUrl };
}
