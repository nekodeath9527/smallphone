/**
 * 「角色图片库」可编辑模型（纯函数，不依赖 Vue / DOM）。
 *
 * 读写 `state.modules.characterImages`：
 * ```
 * {
 *   chat:   { [角色名]: [{ url, name }] },   // 聊天图片库
 *   live:   { [角色名]: [{ url, name }] },   // 直播图片库
 *   common: { '__common__': [{ url, name }] } // 通用库（沿用旧版通用键名）
 * }
 * ```
 * 注入开关历史字段：`state.settings.characterImages = { injectEnabled }`。
 * 兼容 `buildCharacterImageLibrary` 的旧读法：`common` 为空时也会读取根上的 `__common__`；
 * 本模型读取时同样兼容，写回时统一收进 `common`（并去掉根上的旧 `__common__`）。
 */
import type { CardState } from '../../core/card-state';
import {
  CHARACTER_IMAGES_MODULE_KEY,
  COMMON_IMAGE_KEY,
  type CharacterImageItem,
  type CharacterImageTab,
} from './character-images';
import { asArray, asRecord, bool, ensureSettings, nonEmpty, peekSettings, readModule } from './state-read';

export type { CharacterImageItem, CharacterImageTab } from './character-images';

export const DEFAULT_IMAGE_NAME = '未命名图片';
export const IMAGE_INJECT_SETTINGS_KEY = 'characterImages';

export interface CharacterImageBucket {
  [character: string]: CharacterImageItem[];
}

export interface CharacterImagesDraft {
  chat: CharacterImageBucket;
  live: CharacterImageBucket;
  common: CharacterImageBucket;
  injectEnabled: boolean;
}

export interface CharacterImageMutationResult {
  ok: boolean;
  message: string;
  item?: CharacterImageItem;
  name?: string;
}

export interface CharacterImageSaveResult {
  ok: boolean;
  changed: boolean;
  message: string;
}

export interface ImageBatchParse {
  items: CharacterImageItem[];
  invalid: number;
  duplicates: number;
}

export interface ImageBatchResult {
  ok: boolean;
  message: string;
  added: number;
  skipped: number;
  invalid: number;
  parsed: number;
  changed: boolean;
}

/** 与表情包模型一致的宽松图片链接校验（http(s)/data:image/blob/相对路径/裸域名）。 */
export function isImageUrl(value: string): boolean {
  const text = String(value ?? '').trim();
  if (text === '' || /\s/.test(text)) return false;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) return true;
  if (/^data:image\//i.test(text)) return true;
  if (/^blob:/i.test(text)) return true;
  if (/^\/\//.test(text)) return true;
  if (/^\.{0,2}\//.test(text)) return true;
  return /^[^\s]+\.[a-z0-9]{2,}(?:[?#].*)?$/i.test(text) || /^[^\s]+\/[^\s]+$/.test(text);
}

export function emptyCharacterImagesDraft(): CharacterImagesDraft {
  return { chat: {}, live: {}, common: {}, injectEnabled: false };
}

export function normalizeCharacterImage(raw: unknown): CharacterImageItem | null {
  if (typeof raw === 'string') {
    const url = raw.trim();
    return url === '' ? null : { name: DEFAULT_IMAGE_NAME, url };
  }
  const record = asRecord(raw);
  const url = nonEmpty(record.url ?? record.src ?? record.image);
  if (url === '') return null;
  return {
    name: nonEmpty(record.name ?? record.title) || DEFAULT_IMAGE_NAME,
    url,
  };
}

function normalizeList(raw: unknown): CharacterImageItem[] {
  return asArray(raw)
    .map(normalizeCharacterImage)
    .filter((item): item is CharacterImageItem => item !== null);
}

function readBucket(raw: unknown): CharacterImageBucket {
  const bucket: CharacterImageBucket = {};
  for (const [key, value] of Object.entries(asRecord(raw))) {
    const character = key.trim();
    if (character === '') continue;
    bucket[character] = normalizeList(value);
  }
  return bucket;
}

/** 从 state 读取角色图片库草稿（永不抛错；坏数据退化成空）。 */
export function readCharacterImagesDraft(state: unknown): CharacterImagesDraft {
  const root = readModule(state, CHARACTER_IMAGES_MODULE_KEY);
  const chat = readBucket(root.chat);
  const live = readBucket(root.live);
  const common = readBucket(root.common);
  // 旧读法：通用库直接放在根 `__common__` 数组（且 common 桶没有内容）。
  if (Object.keys(common).length === 0) {
    const rootCommon = normalizeList(root[COMMON_IMAGE_KEY]);
    if (rootCommon.length > 0) common[COMMON_IMAGE_KEY] = rootCommon;
  }
  const rawInject = peekSettings(state)[IMAGE_INJECT_SETTINGS_KEY];
  const injectEnabled = typeof rawInject === 'boolean'
    ? rawInject
    : bool(asRecord(rawInject).injectEnabled);
  return { chat, live, common, injectEnabled };
}

function cloneBucket(rawBucket: unknown): CharacterImageBucket {
  const out: CharacterImageBucket = {};
  for (const [key, items] of Object.entries(asRecord(rawBucket))) {
    const character = key.trim();
    if (character === '') continue;
    const list: CharacterImageItem[] = [];
    for (const raw of asArray(items)) {
      const item = normalizeCharacterImage(raw);
      if (item) list.push({ name: item.name.trim(), url: item.url.trim() });
    }
    out[character] = list;
  }
  return out;
}

/** 清理草稿用于写入：保留空角色桶（用户刚添加的角色桶也要落盘），去掉非法条目。 */
export function normalizeCharacterImagesDraft(draft: unknown): CharacterImagesDraft {
  const source = asRecord(draft);
  return {
    chat: cloneBucket(asRecord(source.chat)),
    live: cloneBucket(asRecord(source.live)),
    common: cloneBucket(asRecord(source.common)),
    injectEnabled: bool(source.injectEnabled),
  };
}

export function bucketForTab(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
): CharacterImageBucket {
  if (tab === 'live') return draft.live;
  if (tab === 'common') return draft.common;
  return draft.chat;
}

export function countImagesInDraft(draft: CharacterImagesDraft): number {
  const sum = (bucket: CharacterImageBucket): number =>
    Object.values(bucket).reduce((total, items) => total + items.length, 0);
  return sum(draft.chat) + sum(draft.live) + sum(draft.common);
}

export function countTabImages(draft: CharacterImagesDraft, tab: CharacterImageTab): number {
  return Object.values(bucketForTab(draft, tab)).reduce((total, items) => total + items.length, 0);
}

export function countBucketImages(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
  character: string,
): number {
  return bucketForTab(draft, tab)[character]?.length ?? 0;
}

/** 添加（或选中已存在的）角色桶；空名返回错误。 */
export function addCharacterBucket(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
  rawName: string,
): { ok: boolean; message: string; character?: string } {
  const character = String(rawName ?? '').trim();
  if (character === '') return { ok: false, message: '请先填写要新增的角色名。' };
  const bucket = bucketForTab(draft, tab);
  if (bucket[character]) return { ok: true, message: '', character };
  bucket[character] = [];
  return { ok: true, message: '', character };
}

/** 把图片添加到某个角色桶；空值/无效链接/同桶重名返回错误。 */
export function addImageToBucket(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
  rawCharacter: string,
  rawUrl: string,
  rawName: string,
): CharacterImageMutationResult {
  const character = String(rawCharacter ?? '').trim();
  if (character === '') return { ok: false, message: '请先选择一个角色（或先添加角色桶）。' };
  const url = String(rawUrl ?? '').trim();
  const name = String(rawName ?? '').trim();
  if (url === '') return { ok: false, message: '请填写图片 URL。' };
  if (!isImageUrl(url)) {
    return { ok: false, message: '图片链接无效：请填写 http(s) 链接、data:image 或相对路径。' };
  }
  if (name === '') return { ok: false, message: '请填写图片名称。' };
  const bucket = bucketForTab(draft, tab);
  if (!bucket[character]) bucket[character] = [];
  const list = bucket[character]!;
  if (list.some(item => item.name === name)) {
    return { ok: false, message: `发现重名图片「${name}」，请换一个名称。` };
  }
  const item: CharacterImageItem = { name, url };
  list.push(item);
  return { ok: true, message: '', item };
}

/** 就地改名；空名/同桶重名返回错误且不改数据。 */
export function renameImageInBucket(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
  character: string,
  index: number,
  rawName: string,
): CharacterImageMutationResult {
  const list = bucketForTab(draft, tab)[character];
  const item = list?.[index];
  if (!item) return { ok: false, message: '找不到要改名的图片。' };
  const name = String(rawName ?? '').trim();
  if (name === '') return { ok: false, message: '图片名称不能为空。' };
  if (name === item.name) return { ok: true, message: '', name };
  if (list!.some((other, i) => i !== index && other.name === name)) {
    return { ok: false, message: `发现重名图片「${name}」，请换一个名称。` };
  }
  item.name = name;
  return { ok: true, message: '', name };
}

export function removeImageFromBucket(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
  character: string,
  index: number,
): boolean {
  const list = bucketForTab(draft, tab)[character];
  if (!list || !Number.isInteger(index) || index < 0 || index >= list.length) return false;
  list.splice(index, 1);
  return true;
}

/**
 * 解析批量文本：每行「URL 名称」；名称可含空格；缺省名称用「未命名图片」。
 * 以 `#` 开头的行和空行忽略；无效行计入 invalid；批次内重名计入 duplicates 并跳过。
 */
export function parseImageBatch(text: string): ImageBatchParse {
  const items: CharacterImageItem[] = [];
  let invalid = 0;
  let duplicates = 0;
  const names = new Set<string>();
  for (const rawLine of String(text ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;
    const match = /^(\S+)(?:\s+(.*))?$/.exec(line);
    if (!match) {
      invalid += 1;
      continue;
    }
    const url = match[1]!.trim();
    if (!isImageUrl(url)) {
      invalid += 1;
      continue;
    }
    const name = (match[2] ?? '').trim() || DEFAULT_IMAGE_NAME;
    if (names.has(name)) {
      duplicates += 1;
      continue;
    }
    names.add(name);
    items.push({ name, url });
  }
  return { items, invalid, duplicates };
}

/** 批量导入到某个角色桶：追加（按名称去重）或替换；空名/无有效行返回错误。 */
export function applyImageBatch(
  draft: CharacterImagesDraft,
  tab: CharacterImageTab,
  rawCharacter: string,
  text: string,
  mode: 'append' | 'replace' = 'append',
): ImageBatchResult {
  const character = String(rawCharacter ?? '').trim();
  const fail = (message: string, extra: Partial<ImageBatchResult> = {}): ImageBatchResult => ({
    ok: false,
    message,
    added: 0,
    skipped: 0,
    invalid: 0,
    parsed: 0,
    changed: false,
    ...extra,
  });
  if (character === '') return fail('请先选择一个角色（或先添加角色桶）。');
  const parsed = parseImageBatch(text);
  if (parsed.items.length === 0) {
    return fail(
      '没有解析到有效的图片（每行格式：链接 名称；链接需为 http(s)://、data:image/ 或相对路径）。',
      { invalid: parsed.invalid, skipped: parsed.duplicates },
    );
  }
  const bucket = bucketForTab(draft, tab);
  const existing = bucket[character] ?? [];
  const before = JSON.stringify(existing);
  let next: CharacterImageItem[];
  let added: number;
  let skipped: number;
  if (mode === 'replace') {
    next = parsed.items.map(item => ({ ...item }));
    added = next.length;
    skipped = parsed.duplicates;
  } else {
    const existingNames = new Set(existing.map(item => item.name));
    const fresh = parsed.items.filter(item => !existingNames.has(item.name));
    next = [...existing.map(item => ({ ...item })), ...fresh.map(item => ({ ...item }))];
    added = fresh.length;
    skipped = parsed.duplicates + (parsed.items.length - fresh.length);
  }
  const changed = before !== JSON.stringify(next);
  if (changed) bucket[character] = next;
  return {
    ok: true,
    message: '',
    added,
    skipped,
    invalid: parsed.invalid,
    parsed: parsed.items.length,
    changed,
  };
}

/** 找出当前桶里的重名（旧数据可能有）；用于页面警告。 */
export function duplicateImageNames(items: CharacterImageItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.name, (counts.get(item.name) ?? 0) + 1);
  return [...counts.entries()].filter(([, count]) => count > 1).map(([name]) => name);
}

/**
 * 把草稿写回 state：
 * - `state.modules.characterImages = { chat, live, common }`（根上的旧 `__common__` 收进 common）；
 * - `state.settings.characterImages = { injectEnabled }`。
 * 没有实际改动时返回 `changed:false` 且不写 state。
 */
export function writeCharacterImagesDraft(
  state: CardState | null | undefined,
  draft: CharacterImagesDraft,
): CharacterImageSaveResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, changed: false, message: '还没有读取到角色卡状态，稍后再试。' };
  }
  const next = normalizeCharacterImagesDraft(draft);
  const current = readCharacterImagesDraft(state);
  if (JSON.stringify(current) === JSON.stringify(next)) {
    return { ok: true, changed: false, message: '没有改动，无需保存。' };
  }

  const stateRecord = state as unknown as Record<string, unknown>;
  const modules = asRecord(stateRecord.modules);
  stateRecord.modules = modules;
  modules[CHARACTER_IMAGES_MODULE_KEY] = {
    chat: next.chat,
    live: next.live,
    common: next.common,
  };
  const settings = ensureSettings(state);
  if (settings) {
    settings[IMAGE_INJECT_SETTINGS_KEY] = { injectEnabled: next.injectEnabled };
  }

  return {
    ok: true,
    changed: true,
    message: `已保存角色图片库（共 ${countImagesInDraft(next)} 张）。`,
  };
}
