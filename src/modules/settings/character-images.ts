/**
 * 「角色图片库」子页的只读模型（纯函数，不依赖 Vue / DOM）。
 *
 * 旧版 V6.19 `CharacterImageLibrary` 三页签：
 * - 聊天图片库 `chat`：角色变量 `phone_character_images`，结构 `{ [角色名]: [{url,name}] }`；
 * - 直播图片库 `live`：角色变量 `phone_character_live_images`，结构同上；
 * - 通用库：键名 `__common__`（旧版导入校验里专门跳过它）。
 * 旧版还有「注入开关」`phone_image_inject_enabled`。
 *
 * **新版没有这些角色变量**：新版把图片库放在角色卡自己的命名空间
 * `state.modules.characterImages`（可选字段，本模块新引入），从没写过就是空的。
 * 所以本页是**只读展示**：有数据就显示真实图片与计数，没数据就明确说明
 * 「角色卡里没有这个库」——不放假的添加/删除按钮。
 */
import { asArray, asRecord, nonEmpty, readModule, str } from './state-read';

/** 通用库的键名（与旧版一致）。 */
export const COMMON_IMAGE_KEY = '__common__';
export const CHARACTER_IMAGES_MODULE_KEY = 'characterImages';

export type CharacterImageTab = 'chat' | 'live' | 'common';

export const CHARACTER_IMAGE_TABS: ReadonlyArray<{ id: CharacterImageTab; title: string }> = [
  { id: 'chat', title: '聊天图片' },
  { id: 'live', title: '直播图片' },
  { id: 'common', title: '通用库' },
];

export interface CharacterImageItem {
  url: string;
  name: string;
}

export interface CharacterImageEntry {
  /** 角色名；通用库为 {@link COMMON_IMAGE_KEY}。 */
  character: string;
  /** 展示名（通用库显示「通用库」）。 */
  label: string;
  images: CharacterImageItem[];
}

export interface CharacterImageLibraryView {
  chat: CharacterImageEntry[];
  live: CharacterImageEntry[];
  common: CharacterImageEntry[];
  /** 三个库里一共有多少张图。 */
  total: number;
}

function normalizeImages(raw: unknown): CharacterImageItem[] {
  const images: CharacterImageItem[] = [];
  for (const item of asArray(raw)) {
    const record = asRecord(item);
    const url = nonEmpty(typeof item === 'string' ? item : record.url);
    if (url === '') continue;
    images.push({
      url,
      name: nonEmpty(record.name) || '未命名图片',
    });
  }
  return images;
}

function normalizeBucket(raw: unknown): Map<string, CharacterImageItem[]> {
  const bucket = new Map<string, CharacterImageItem[]>();
  for (const [key, value] of Object.entries(asRecord(raw))) {
    const character = key.trim();
    if (character === '') continue;
    const images = normalizeImages(value);
    if (images.length === 0) continue;
    bucket.set(character, images);
  }
  return bucket;
}

function entriesFromBucket(bucket: Map<string, CharacterImageItem[]>): CharacterImageEntry[] {
  return [...bucket.entries()].map(([character, images]) => ({
    character,
    label: character === COMMON_IMAGE_KEY ? '通用库' : character,
    images,
  }));
}

/**
 * 读取角色卡里的角色图片库。
 * 兼容两种写法（都只读，不改）：
 * 1. `state.modules.characterImages = { chat: {...}, live: {...}, common: {...} }`（新版推荐）；
 * 2. `state.modules.characterImages = { chat: {...}, live: {...} }` + 通用库直接放在根上。
 */
export function buildCharacterImageLibrary(state: unknown): CharacterImageLibraryView {
  const root = readModule(state, CHARACTER_IMAGES_MODULE_KEY);
  const chat = normalizeBucket(root.chat);
  const live = normalizeBucket(root.live);
  const commonBucket = normalizeBucket(root.common);
  // 通用库兼容：根上的 `__common__` 也算（旧导出的 JSON 常是这个形状）。
  if (commonBucket.size === 0) {
    const rootCommon = normalizeImages(root[COMMON_IMAGE_KEY]);
    if (rootCommon.length > 0) commonBucket.set(COMMON_IMAGE_KEY, rootCommon);
  }
  const view: CharacterImageLibraryView = {
    chat: entriesFromBucket(chat),
    live: entriesFromBucket(live),
    common: entriesFromBucket(commonBucket),
    total: 0,
  };
  view.total = countImages(view);
  return view;
}

export function countImages(view: CharacterImageLibraryView): number {
  const sum = (entries: CharacterImageEntry[]): number =>
    entries.reduce((total, entry) => total + entry.images.length, 0);
  return sum(view.chat) + sum(view.live) + sum(view.common);
}

export function countForTab(view: CharacterImageLibraryView, tab: CharacterImageTab): number {
  return view[tab].reduce((total, entry) => total + entry.images.length, 0);
}

/**
 * 每个角色的图片计数（旧版在角色列表上显示「N 张」）。
 * 只统计有图的角色，按角色卡里出现的顺序；同一角色可能同时有聊天图和直播图。
 */
export interface CharacterImageCount {
  character: string;
  chat: number;
  live: number;
  total: number;
}

export function buildCharacterImageCounts(view: CharacterImageLibraryView): CharacterImageCount[] {
  const map = new Map<string, CharacterImageCount>();
  const touch = (character: string): CharacterImageCount => {
    const existing = map.get(character);
    if (existing) return existing;
    const created: CharacterImageCount = { character, chat: 0, live: 0, total: 0 };
    map.set(character, created);
    return created;
  };
  for (const entry of view.chat) touch(entry.character).chat += entry.images.length;
  for (const entry of view.live) touch(entry.character).live += entry.images.length;
  for (const count of map.values()) count.total = count.chat + count.live;
  return [...map.values()];
}

/** 选中的页签的条目；页签非法时退回聊天图片。 */
export function entriesForTab(view: CharacterImageLibraryView, tab: string): CharacterImageEntry[] {
  if (tab === 'live') return view.live;
  if (tab === 'common') return view.common;
  return view.chat;
}
