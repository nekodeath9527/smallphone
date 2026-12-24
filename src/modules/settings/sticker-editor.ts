/**
 * 「表情包库」可编辑模型（纯函数，不依赖 Vue / DOM）。
 *
 * 数据来源（见 `_work/settings-parity-plan-0.2.5.md` data-assets）：
 * - 通用表情包：`state.assets.stickers`（`{ name, url }[]`，沿用旧 `phone_stickers` 的迁移结果）；
 * - 角色表情包：`state.settings.stickerLibrary.byCharacter`（角色名 → 表情包数组）；
 * - 私聊仅使用该角色表情包：`state.settings.stickerLibrary.charOnly`（角色名 → boolean）；
 * - 「注入提示词」开关：`state.settings.stickerLibrary.injectEnabled`（只保存开关，是否注入由主程序决定）。
 *
 * `settings` 上的 `stickerLibrary` 是旧版没有、本模块新增的可选扩展字段，
 * 读写都按 `Record<string, unknown>` 容错，不依赖 `shared/types.ts` 改类型。
 */
import type { CardState } from '../../core/card-state';
import { asArray, asRecord, bool, ensureSettings, nonEmpty, peekSettings, readAssets } from './state-read';

export const STICKER_LIBRARY_KEY = 'stickerLibrary';
export const DEFAULT_STICKER_NAME = '未命名表情包';

export interface StickerItem {
  name: string;
  url: string;
}

/** 页面的本地草稿；保存时整体写回 state。 */
export interface StickerDraft {
  common: StickerItem[];
  byCharacter: Record<string, StickerItem[]>;
  charOnly: Record<string, boolean>;
  injectEnabled: boolean;
}

export interface StickerMutationResult {
  ok: boolean;
  message: string;
  item?: StickerItem;
  name?: string;
}

export interface StickerSaveResult {
  ok: boolean;
  changed: boolean;
  message: string;
}

export interface StickerBatchParse {
  items: StickerItem[];
  invalid: number;
  duplicates: number;
}

export interface StickerBatchResult {
  items: StickerItem[];
  added: number;
  skipped: number;
  invalid: number;
  /** 解析出的有效条目数（替换模式下等于 added）。 */
  parsed: number;
  changed: boolean;
}

/**
 * 图片链接的宽松校验：http(s)/data:image/blob/协议相对/相对路径/裸域名。
 * 不强制 http，方便本机相对路径与 data URL；但不接受纯文字。
 */
export function isImageUrl(value: string): boolean {
  const text = String(value ?? '').trim();
  if (text === '' || /\s/.test(text)) return false;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) return true;
  if (/^data:image\//i.test(text)) return true;
  if (/^blob:/i.test(text)) return true;
  if (/^\/\//.test(text)) return true;
  if (/^\.{0,2}\//.test(text)) return true;
  // 裸域名 / 相对路径（至少带一个点或斜杠，例如 assets/a.png、example.com/a.png）。
  return /^[^\s]+\.[a-z0-9]{2,}(?:[?#].*)?$/i.test(text) || /^[^\s]+\/[^\s]+$/.test(text);
}

export function emptyStickerDraft(): StickerDraft {
  return { common: [], byCharacter: {}, charOnly: {}, injectEnabled: false };
}

/** 容错归一化一条表情包：坏条目返回 null。 */
export function normalizeSticker(raw: unknown): StickerItem | null {
  if (typeof raw === 'string') {
    const url = raw.trim();
    return url === '' ? null : { name: DEFAULT_STICKER_NAME, url };
  }
  const record = asRecord(raw);
  const url = nonEmpty(record.url ?? record.src ?? record.image);
  if (url === '') return null;
  return {
    name: nonEmpty(record.name ?? record.title) || DEFAULT_STICKER_NAME,
    url,
  };
}

function normalizeList(raw: unknown): StickerItem[] {
  return asArray(raw)
    .map(normalizeSticker)
    .filter((item): item is StickerItem => item !== null);
}

/** 从 state 读取表情包草稿（永不抛错；坏数据退化成空）。 */
export function readStickerDraft(state: unknown): StickerDraft {
  const common = normalizeList(readAssets(state).stickers);
  const library = asRecord(peekSettings(state)[STICKER_LIBRARY_KEY]);
  const byCharacter: Record<string, StickerItem[]> = {};
  for (const [key, value] of Object.entries(asRecord(library.byCharacter))) {
    const character = key.trim();
    if (character === '') continue;
    byCharacter[character] = normalizeList(value);
  }
  const charOnly: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(asRecord(library.charOnly))) {
    const character = key.trim();
    if (character === '') continue;
    if (typeof value === 'boolean') charOnly[character] = value;
  }
  return {
    common,
    byCharacter,
    charOnly,
    injectEnabled: bool(library.injectEnabled),
  };
}

/** 清理草稿用于写入：去掉空角色桶、非法条目，名字/链接 trim。 */
export function normalizeStickerDraft(draft: unknown): StickerDraft {
  const source = asRecord(draft);
  const common: StickerItem[] = [];
  for (const item of asArray(source.common)) {
    const normalized = normalizeSticker(item);
    if (normalized) common.push({ name: normalized.name.trim(), url: normalized.url.trim() });
  }
  const byCharacter: Record<string, StickerItem[]> = {};
  for (const [key, value] of Object.entries(asRecord(source.byCharacter))) {
    const character = key.trim();
    if (character === '') continue;
    const items = normalizeList(value);
    if (items.length > 0) byCharacter[character] = items;
  }
  const charOnly: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(asRecord(source.charOnly))) {
    const character = key.trim();
    if (character === '') continue;
    if (typeof value === 'boolean') charOnly[character] = value;
  }
  return { common, byCharacter, charOnly, injectEnabled: bool(source.injectEnabled) };
}

/**
 * 把草稿写回 state：
 * - `state.assets.stickers`；
 * - `state.settings.stickerLibrary = { injectEnabled, charOnly, byCharacter }`。
 * 没有实际改动时返回 `changed:false` 且不写 state（调用方据此决定是否 scheduleSave）。
 */
export function writeStickerDraft(
  state: CardState | null | undefined,
  draft: StickerDraft,
): StickerSaveResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, changed: false, message: '还没有读取到角色卡状态，稍后再试。' };
  }
  const next = normalizeStickerDraft(draft);
  const current = normalizeStickerDraft(readStickerDraft(state));
  if (JSON.stringify(current) === JSON.stringify(next)) {
    return { ok: true, changed: false, message: '没有改动，无需保存。' };
  }

  const stateRecord = state as unknown as Record<string, unknown>;
  const assets = asRecord(stateRecord.assets);
  stateRecord.assets = assets;
  assets.stickers = next.common.map(item => ({ name: item.name, url: item.url }));

  const settings = ensureSettings(state);
  if (settings) {
    settings[STICKER_LIBRARY_KEY] = {
      injectEnabled: next.injectEnabled,
      charOnly: next.charOnly,
      byCharacter: next.byCharacter,
    };
  }

  const charCount = Object.values(next.byCharacter).reduce((sum, items) => sum + items.length, 0);
  return {
    ok: true,
    changed: true,
    message: `已保存表情包设置（通用 ${next.common.length} 个，角色表情包 ${charCount} 个）。`,
  };
}

/** 添加一条到指定数组（就地修改）；重名/空值/无效链接返回错误。 */
export function addStickerTo(
  target: StickerItem[],
  rawUrl: string,
  rawName: string,
): StickerMutationResult {
  const url = String(rawUrl ?? '').trim();
  const name = String(rawName ?? '').trim();
  if (url === '') return { ok: false, message: '请填写表情包图片 URL。' };
  if (!isImageUrl(url)) {
    return { ok: false, message: '图片链接无效：请填写 http(s) 链接、data:image 或相对路径。' };
  }
  if (name === '') return { ok: false, message: '请填写表情包名称。' };
  if (target.some(item => item.name === name)) {
    return { ok: false, message: `发现重名表情包「${name}」，请换一个名称。` };
  }
  const item: StickerItem = { name, url };
  target.push(item);
  return { ok: true, message: '', item };
}

/** 就地改名；空名/重名返回错误且不改数据。 */
export function renameStickerIn(
  target: StickerItem[],
  index: number,
  rawName: string,
): StickerMutationResult {
  const item = target[index];
  if (!item) return { ok: false, message: '找不到要改名的表情包。' };
  const name = String(rawName ?? '').trim();
  if (name === '') return { ok: false, message: '表情包名称不能为空。' };
  if (name === item.name) return { ok: true, message: '', name };
  if (target.some((other, i) => i !== index && other.name === name)) {
    return { ok: false, message: `发现重名表情包「${name}」，请换一个名称。` };
  }
  item.name = name;
  return { ok: true, message: '', name };
}

export function removeStickerFrom(target: StickerItem[], index: number): boolean {
  if (!Number.isInteger(index) || index < 0 || index >= target.length) return false;
  target.splice(index, 1);
  return true;
}

/** 从来源数组复制到目标数组（按名称去重）；就地修改目标。 */
export function copyStickers(
  source: StickerItem[],
  target: StickerItem[],
): { added: number; skipped: number } {
  let added = 0;
  let skipped = 0;
  const names = new Set(target.map(item => item.name));
  for (const item of source) {
    if (names.has(item.name)) {
      skipped += 1;
      continue;
    }
    names.add(item.name);
    target.push({ name: item.name, url: item.url });
    added += 1;
  }
  return { added, skipped };
}

/**
 * 解析批量文本：每行「URL 名称」；名称可以包含空格；名称缺省时用「未命名表情包」。
 * 以 `#` 开头的行和空行忽略；无效行计入 invalid；批次内重名计入 duplicates 并跳过。
 */
export function parseStickerBatch(text: string): StickerBatchParse {
  const items: StickerItem[] = [];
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
    const name = (match[2] ?? '').trim() || DEFAULT_STICKER_NAME;
    if (names.has(name)) {
      duplicates += 1;
      continue;
    }
    names.add(name);
    items.push({ name, url });
  }
  return { items, invalid, duplicates };
}

/** 批量导入：追加（按名称去重）或替换；返回新数组，不修改 existing。 */
export function mergeStickerBatch(
  existing: StickerItem[],
  text: string,
  mode: 'append' | 'replace' = 'append',
): StickerBatchResult {
  const parsed = parseStickerBatch(text);
  let next: StickerItem[];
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
  const changed = JSON.stringify(existing) !== JSON.stringify(next);
  return { items: next, added, skipped, invalid: parsed.invalid, parsed: parsed.items.length, changed };
}

/** 找出重名（同名出现多次）；用于页面的「发现重名表情包」警告。 */
export function duplicateStickerNames(items: StickerItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.name, (counts.get(item.name) ?? 0) + 1);
  return [...counts.entries()].filter(([, count]) => count > 1).map(([name]) => name);
}

/** 取（必要时创建）某角色的表情包数组。 */
export function ensureCharacterStickers(draft: StickerDraft, character: string): StickerItem[] {
  const name = character.trim();
  if (name === '') return [];
  if (!draft.byCharacter[name]) draft.byCharacter[name] = [];
  return draft.byCharacter[name]!;
}
