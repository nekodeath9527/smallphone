/**
 * 设置页「头像背景库」「音乐库」的读写模型（纯函数，不依赖 Vue / DOM）。
 *
 * - 随机头像：`assets.randomAvatars: string[]`；背景：`assets.backgrounds: string[]`。
 *   添加支持一次粘贴多行 / 多个链接，逐个校验（只接受 http(s) / data:image），
 *   已在库里的或本次重复的链接跳过（duplicates），格式不对的忽略（invalid）。
 * - 音乐库：`assets.music: { url, title?, artist? }[]`；标题必填、链接必填且协议安全。
 *   新增 / 编辑 / 上移下移 / 删除都就地改 state，由页面 `scheduleSave()`。
 *
 * 所有函数对缺失 / 坏类型数据容错，不抛错。
 */
import type { CardState } from '../../core/card-state';
import { asArray, asRecord, str } from './state-read';

/* --------------------------------------------------------------------------
 * 随机头像 / 背景
 * ------------------------------------------------------------------------ */

export type ImageLibraryKind = 'avatars' | 'backgrounds';

const ASSET_KEY: Record<ImageLibraryKind, 'randomAvatars' | 'backgrounds'> = {
  avatars: 'randomAvatars',
  backgrounds: 'backgrounds',
};

function ensureAssets(state: CardState): Record<string, unknown> {
  const root = state as unknown as Record<string, unknown>;
  if (!root.assets || typeof root.assets !== 'object' || Array.isArray(root.assets)) root.assets = {};
  return root.assets as Record<string, unknown>;
}

/** 只接受 http(s) 链接或 data:image；其它（空、javascript:、纯文本）都算无效。 */
export function isValidImageUrl(url: unknown): boolean {
  const text = typeof url === 'string' ? url.trim() : '';
  if (text === '') return false;
  if (/^https?:\/\/[^\s]+$/i.test(text)) return true;
  if (/^data:image\/[a-z0-9.+-]+(?:;[^,\s]*)?,[\s\S]+$/i.test(text)) return true;
  return false;
}

export interface ParsedImageUrls {
  accepted: string[];
  invalid: string[];
  /** 输入文本内部重复的有效链接（首次出现保留）。 */
  duplicatesInInput: string[];
}

/** 把多行 / 空白分隔的 URL 文本拆成 有效 / 无效 / 输入内重复 三组。 */
export function parseImageUrls(text: unknown): ParsedImageUrls {
  const raw = typeof text === 'string' ? text : '';
  const accepted: string[] = [];
  const invalid: string[] = [];
  const duplicatesInInput: string[] = [];
  const seen = new Set<string>();
  for (const token of raw.split(/\s+/)) {
    const url = token.trim();
    if (url === '') continue;
    if (!isValidImageUrl(url)) {
      if (!invalid.includes(url)) invalid.push(url);
      continue;
    }
    if (seen.has(url)) {
      if (!duplicatesInInput.includes(url)) duplicatesInInput.push(url);
      continue;
    }
    seen.add(url);
    accepted.push(url);
  }
  return { accepted, invalid, duplicatesInInput };
}

/** 当前库里的有效链接（按原顺序；非字符串项被忽略）。 */
export function readImageLibrary(state: unknown, kind: ImageLibraryKind): string[] {
  const assets = asRecord(asRecord(state).assets);
  return asArray(assets[ASSET_KEY[kind]])
    .filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    .map(item => item.trim());
}

export interface AddImageUrlsResult {
  ok: boolean;
  error?: string;
  added: string[];
  /** 已在库里或输入内重复、被跳过的链接。 */
  duplicates: string[];
  invalid: string[];
}

/**
 * 解析并追加图片链接（就地修改 state）。已有库会先按 `readImageLibrary` 规范化。
 * 即使没有新增，只要 state 可用就返回 `ok: true`（调用方根据 added/duplicates/invalid 给提示）。
 */
export function addImageUrls(
  state: CardState | null | undefined,
  kind: ImageLibraryKind,
  text: unknown,
): AddImageUrlsResult {
  const parsed = parseImageUrls(text);
  if (!state || typeof state !== 'object') {
    return {
      ok: false,
      error: '还没有读取到角色卡状态，稍后再试。',
      added: [],
      duplicates: [...parsed.duplicatesInInput],
      invalid: [...parsed.invalid],
    };
  }
  const current = readImageLibrary(state, kind);
  const existing = new Set(current);
  const added: string[] = [];
  const duplicates: string[] = [...parsed.duplicatesInInput];
  for (const url of parsed.accepted) {
    if (existing.has(url)) {
      if (!duplicates.includes(url)) duplicates.push(url);
      continue;
    }
    existing.add(url);
    added.push(url);
    current.push(url);
  }
  if (added.length > 0) {
    const assets = ensureAssets(state);
    assets[ASSET_KEY[kind]] = current;
  }
  return { ok: true, added, duplicates, invalid: parsed.invalid };
}

export interface RemoveImageResult {
  ok: boolean;
  error?: string;
  removed?: string;
  index?: number;
}

/** 按列表下标删除一张头像 / 背景（就地修改 state）。 */
export function removeImageAt(
  state: CardState | null | undefined,
  kind: ImageLibraryKind,
  index: number,
): RemoveImageResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  }
  const current = readImageLibrary(state, kind);
  if (!Number.isInteger(index) || index < 0 || index >= current.length) {
    return { ok: false, error: '要删除的图片不存在，可能已被删除。' };
  }
  const [removed] = current.splice(index, 1);
  const assets = ensureAssets(state);
  assets[ASSET_KEY[kind]] = current;
  return { ok: true, removed, index };
}

/* --------------------------------------------------------------------------
 * 音乐库
 * ------------------------------------------------------------------------ */

export interface MusicEntry {
  title: string;
  artist: string;
  url: string;
}

export interface MusicViewEntry extends MusicEntry {
  index: number;
}

/** 音频链接：允许 http(s) / data: / blob: / 相对路径；拒绝 javascript: 等协议与空白。 */
export function isSafeAudioUrl(url: unknown): boolean {
  const text = typeof url === 'string' ? url.trim() : '';
  if (text === '' || /\s/.test(text)) return false;
  if (/^(?:https?:\/\/|data:|blob:|\/\/)/i.test(text)) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return false;
  return true;
}

function musicRawList(state: unknown): unknown[] | null {
  const assets = asRecord(asRecord(state).assets);
  return Array.isArray(assets.music) ? (assets.music as unknown[]) : null;
}

/** 只读视图：标题为空时显示「未命名曲目」，index 与 `assets.music` 下标一一对应。 */
export function readMusicEntries(state: unknown): MusicViewEntry[] {
  return asArray(asRecord(asRecord(state).assets).music).map((item, index) => {
    const record = asRecord(item);
    return {
      index,
      title: str(record.title).trim() || '未命名曲目',
      artist: str(record.artist).trim(),
      url: str(record.url).trim(),
    };
  });
}

export interface MusicInput {
  title?: unknown;
  artist?: unknown;
  url?: unknown;
}

type NormalizedMusic = { ok: true; value: MusicEntry } | { ok: false; error: string };

function normalizeMusicInput(input: MusicInput): NormalizedMusic {
  const title = str(input.title).trim();
  const artist = str(input.artist).trim();
  const url = str(input.url).trim();
  if (title === '') return { ok: false, error: '请填写歌曲名称。' };
  if (url === '') return { ok: false, error: '请填写音频链接。' };
  if (!isSafeAudioUrl(url)) {
    return { ok: false, error: '音频链接格式不正确（仅支持 http/https、data:、blob: 或相对路径）。' };
  }
  return { ok: true, value: { title, artist, url } };
}

export interface AddMusicResult {
  ok: boolean;
  error?: string;
  index?: number;
  entry?: MusicEntry;
}

export function addMusicEntry(
  state: CardState | null | undefined,
  input: MusicInput,
): AddMusicResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  }
  const normalized = normalizeMusicInput(input);
  if (!normalized.ok) return { ok: false, error: normalized.error };
  const assets = ensureAssets(state);
  const list = Array.isArray(assets.music) ? (assets.music as unknown[]) : [];
  list.push({ ...normalized.value });
  assets.music = list;
  return { ok: true, index: list.length - 1, entry: normalized.value };
}

export interface UpdateMusicResult {
  ok: boolean;
  error?: string;
  changed: string[];
  entry?: MusicEntry;
}

export function updateMusicEntry(
  state: CardState | null | undefined,
  index: number,
  input: MusicInput,
): UpdateMusicResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。', changed: [] };
  }
  const list = musicRawList(state);
  if (!list || !Number.isInteger(index) || index < 0 || index >= list.length) {
    return { ok: false, error: '找不到要编辑的曲目，可能已被删除。', changed: [] };
  }
  const raw = list[index];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '这条曲目数据已损坏，无法编辑。', changed: [] };
  }
  const normalized = normalizeMusicInput(input);
  if (!normalized.ok) return { ok: false, error: normalized.error, changed: [] };
  const record = raw as Record<string, unknown>;
  const next = normalized.value;
  const changed: string[] = [];
  const currentTitle = str(record.title).trim() || '未命名曲目';
  if (currentTitle !== next.title) changed.push('title');
  if (str(record.artist).trim() !== next.artist) changed.push('artist');
  if (str(record.url).trim() !== next.url) changed.push('url');
  if (changed.length > 0) list[index] = { ...record, title: next.title, artist: next.artist, url: next.url };
  return { ok: true, changed, entry: next };
}

export interface RemoveMusicResult {
  ok: boolean;
  error?: string;
  removed?: MusicEntry;
  index?: number;
}

export function removeMusicAt(state: CardState | null | undefined, index: number): RemoveMusicResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  }
  const list = musicRawList(state);
  if (!list || !Number.isInteger(index) || index < 0 || index >= list.length) {
    return { ok: false, error: '找不到要删除的曲目，可能已被删除。' };
  }
  const [raw] = list.splice(index, 1);
  const record = asRecord(raw);
  return {
    ok: true,
    index,
    removed: {
      title: str(record.title).trim() || '未命名曲目',
      artist: str(record.artist).trim(),
      url: str(record.url).trim(),
    },
  };
}

export interface MoveMusicResult {
  ok: boolean;
  error?: string;
  /** 是否真的移动了（到达边界时为 false）。 */
  moved: boolean;
  /** 移动后的新下标（未移动时保持原下标）。 */
  index: number;
}

/** 上移（delta = -1）/ 下移（delta = 1）；到边界时 no-op。 */
export function moveMusic(
  state: CardState | null | undefined,
  index: number,
  delta: -1 | 1,
): MoveMusicResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。', moved: false, index };
  }
  const list = musicRawList(state);
  if (!list || !Number.isInteger(index) || index < 0 || index >= list.length) {
    return { ok: false, error: '找不到要移动的曲目，可能已被删除。', moved: false, index };
  }
  const target = index + delta;
  if (target < 0 || target >= list.length) return { ok: true, moved: false, index };
  const [entry] = list.splice(index, 1);
  list.splice(target, 0, entry);
  return { ok: true, moved: true, index: target };
}
