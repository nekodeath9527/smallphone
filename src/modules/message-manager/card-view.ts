/**
 * 小手机 2 · 正文卡片视图模型（纯函数，无 Vue / DOM 依赖）
 *
 * 旧版 V6.19 在酒馆正文里把 AI 回复末尾的 `<phone_module>` 渲染成可折叠卡片
 * （`ab-card` + `<details>`，标题「论坛」「帖子详情」「直播广场」…，副标题是日期/主播等）。
 *
 * 新版把这套能力搬进「手机里的正文卡片」页：
 * - 不再改写酒馆正文 HTML（旧版用 `innerHTML` + 正则注入，有 XSS 面且会和酒馆正则打架）；
 * - 改为在消息管理里提供「正文卡片」视图，把当前聊天里的手机内容块列成同样的折叠卡片；
 * - 折叠状态存 localStorage（旧版键 `ab-phone-v4-expand`，新版沿用同名键，老用户的展开偏好直接生效）。
 *
 * 这里只负责：把解析出来的块整理成卡片描述（标题 / 副标题 / 摘要 / 字段行），
 * 以及读写展开偏好。渲染由 View.vue 负责。
 */
import type { ParsedPhoneAppBlock } from '../../core/app-content';

/** 旧版 `kinds` 表：type → 卡片中文标题（逐字对齐旧版 `abInstall`）。 */
export const APP_CARD_TITLES: Readonly<Record<string, string>> = {
  forum: '论坛',
  forumPost: '帖子详情',
  forum_post: '帖子详情',
  diary: '日记',
  browser: '搜索',
  email: '邮箱',
  map: '地图',
  calendar: '日历',
  call: '通话',
  liveList: '直播广场',
  live_list: '直播广场',
  live: '直播间',
  dynamic: '动态',
  dynamicHome: '个人主页',
  homepage: '个人主页',
  listenTogether: '一起听',
  listen_together: '一起听',
  private: '私聊',
  group: '群聊',
  peek: '角色对话',
  add: '新朋友',
  add_friend: '新朋友',
  dyn: '动态',
  dcm: '动态评论',
  msg: '消息',
  camera: '相机',
  utility: '辅助功能',
  plot_characters: '人物生成',
};

/** 旧版 `fields` 表（只保留做副标题/摘要用得到的键）。 */
export const APP_CARD_FIELD_LABELS: Readonly<Record<string, string>> = {
  date: '日期',
  time: '时间',
  name: '姓名',
  title: '标题',
  author: '作者',
  content: '内容',
  c: '正文',
  weather: '天气',
  query: '搜索',
  preview: '摘要',
  mapName: '地图',
  roomTitle: '直播标题',
  streamer: '主播',
  signature: '签名',
  collection: '纪念品',
};

/** 一张正文卡片的展示数据。 */
export interface AppCard {
  /** 稳定 key（type + hash）。 */
  key: string;
  /** type 原始值。 */
  type: string;
  /** 卡片标题（中文）。 */
  title: string;
  /** 副标题：日期 / 时间 / 主播 / 作者等；没有则 ''。 */
  subtitle: string;
  /** 摘要（正文/内容/预览截断）。 */
  summary: string;
  /** 字段行（标签：值），最多若干条。 */
  fields: Array<{ label: string; value: string }>;
  /** 解析失败时的错误说明。 */
  error: string | null;
  /** 原始块（折叠里可查看源码）。 */
  raw: string;
  /** 数量（例如 「附近 3 条」），没有则 ''。 */
  countLabel: string;
}

/** 摘要最多字符数。 */
export const CARD_SUMMARY_CHARS = 80;
/** 字段行最多条数（避免一张卡把屏幕撑爆）。 */
export const CARD_MAX_FIELDS = 6;

/**
 * 查表用的规范化 type：`parsePhoneAppBlocks` 会把 type 转小写，
 * 而旧版表里既有 `liveList`（驼峰）也有 `live_list`（下划线）。这里统一按
 * 「小写 + 去掉下划线」匹配，两种写法都能命中。
 */
function normalizeTypeKey(type: string): string {
  return typeof type === 'string' ? type.toLowerCase().replace(/[_\-\s]/g, '') : '';
}

/** 把以 type 为键的表转成「规范化 key → 值」的索引，避免每次查找都遍历。 */
function indexByType<T>(table: Readonly<Record<string, T>>): Map<string, T> {
  const map = new Map<string, T>();
  for (const [key, value] of Object.entries(table)) {
    const normalized = normalizeTypeKey(key);
    if (!map.has(normalized)) map.set(normalized, value);
  }
  return map;
}

const TITLE_INDEX = indexByType(APP_CARD_TITLES);
const COUNT_INDEX = indexByType<readonly string[]>({
  forum: ['pinned', 'nearby', 'discover', 'trending'],
  dynamic: ['posts'],
  liveList: ['rooms'],
  live_list: ['rooms'],
  email: ['emails'],
  browser: ['results'],
  calendar: ['events', 'worldEvents', 'majorEvents', 'userEvents', 'characterEvents'],
  diary: ['entries'],
});
const SUBTITLE_INDEX = indexByType<readonly string[]>({
  forum: ['date', 'time'],
  dynamic: ['date', 'time'],
  liveList: ['date', 'time'],
  live_list: ['date', 'time'],
  live: ['streamer'],
  email: ['date', 'time'],
  calendar: ['date', 'weekday'],
  diary: ['date', 'weather'],
  map: ['mapName'],
  call: ['name'],
  dynamicHome: ['name'],
  homepage: ['name'],
  listenTogether: ['name'],
  browser: ['query'],
  camera: ['date', 'time'],
  forumPost: ['author'],
  forum_post: ['author'],
});
const SUMMARY_INDEX = indexByType<readonly string[]>({
  forum: ['content', 'title'],
  forumPost: ['content'],
  forum_post: ['content'],
  diary: ['content'],
  email: ['preview'],
  browser: ['preview'],
  map: ['description'],
  calendar: ['title'],
  call: ['thought', 'content'],
  live: ['roomDesc'],
  liveList: ['title'],
  live_list: ['title'],
  dynamic: ['content'],
  dynamicHome: ['signature', 'bio'],
  homepage: ['signature', 'bio'],
  listenTogether: ['thought'],
  camera: ['image'],
  dyn: ['content'],
  dcm: ['c'],
  msg: ['c'],
  utility: ['name'],
  plot_characters: ['name'],
});

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function clip(value: string, limit: number): string {
  const flat = value.replace(/\s+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length <= limit ? flat : `${chars.slice(0, limit).join('')}…`;
}

/** 从 data 里挑第一个非空字符串（按给定键顺序）。 */
function pickField(data: Record<string, unknown> | null, keys: readonly string[]): string {
  if (data === null) return '';
  for (const key of keys) {
    const value = text(data[key]);
    if (value !== '') return value;
  }
  return '';
}

/** 数一下 data 里某个键的数组长度（用于「附近 3 条」这种计数）。 */
function arrayCount(data: Record<string, unknown> | null, keys: readonly string[]): number {
  if (data === null) return 0;
  for (const key of keys) {
    const value = data[key];
    if (Array.isArray(value) && value.length > 0) return value.length;
  }
  return 0;
}

/** 每种类型的计数口径（与旧版列表语义一致）。 */
const COUNT_KEYS: Readonly<Record<string, readonly string[]>> = {
  forum: ['pinned', 'nearby', 'discover', 'trending'],
};

/** 把解析出来的块整理成一张卡片。 */
export function buildAppCard(block: ParsedPhoneAppBlock): AppCard {
  const type = block.type;
  const typeKey = normalizeTypeKey(type);
  const title = TITLE_INDEX.get(typeKey) ?? type ?? '手机内容';
  const data = block.data;

  const subtitleRaw = pickField(data, SUBTITLE_INDEX.get(typeKey) ?? ['date', 'time']);
  const subtitle = clip(subtitleRaw, 60);
  const summary = clip(pickField(data, SUMMARY_INDEX.get(typeKey) ?? ['content', 'c', 'preview', 'title']), CARD_SUMMARY_CHARS);

  const count = arrayCount(data, COUNT_INDEX.get(typeKey) ?? []);
  const countLabel = count > 0 ? `${count} 条` : '';

  const fields: Array<{ label: string; value: string }> = [];
  if (data !== null) {
    for (const [key, raw] of Object.entries(data)) {
      if (fields.length >= CARD_MAX_FIELDS) break;
      if (raw === null || raw === undefined) continue;
      if (typeof raw === 'object') continue;
      const label = APP_CARD_FIELD_LABELS[key] ?? key;
      const value = text(typeof raw === 'boolean' ? (raw ? '是' : '否') : String(raw));
      if (value === '') continue;
      fields.push({ label, value: clip(value, 60) });
    }
  }

  return {
    key: `${type}-${block.hash}`,
    type,
    title,
    subtitle,
    summary,
    fields,
    error: block.error,
    raw: block.raw,
    countLabel,
  };
}

/** 把一批块整理成卡片列表（保持原始顺序）。 */
export function buildAppCards(blocks: readonly ParsedPhoneAppBlock[]): AppCard[] {
  return blocks.map(block => buildAppCard(block));
}

// ---------------------------------------------------------------------------
// 折叠偏好（沿用旧版 localStorage 键，老用户的偏好直接生效）
// ---------------------------------------------------------------------------

/** 旧版 `abPrefsKey`，逐字沿用。 */
export const APP_CARD_PREFS_KEY = 'ab-phone-v4-expand';

/** 读写 localStorage 的最小接口（便于测试注入）。 */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** 读取展开偏好；坏数据/无存储返回空对象（默认全部收起，与旧版一致）。 */
export function readCardPrefs(storage: StorageLike | null | undefined): Record<string, boolean> {
  if (storage === null || storage === undefined) return {};
  try {
    const raw = storage.getItem(APP_CARD_PREFS_KEY);
    if (typeof raw !== 'string' || raw.trim() === '') return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    const result: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === 'boolean') result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

/** 写入单个类型的展开偏好；失败静默（存储满/被禁用时不阻塞 UI）。 */
export function writeCardPref(
  storage: StorageLike | null | undefined,
  type: string,
  open: boolean,
): Record<string, boolean> {
  const prefs = readCardPrefs(storage);
  const next = { ...prefs, [type]: open };
  if (storage === null || storage === undefined) return next;
  try {
    storage.setItem(APP_CARD_PREFS_KEY, JSON.stringify(next));
  } catch {
    // 忽略：偏好存不下不影响卡片本身。
  }
  return next;
}

/** 卡片的实际展开状态：偏好里有就用偏好，否则默认收起。 */
export function isCardOpen(prefs: Record<string, boolean>, type: string): boolean {
  return prefs[type] === true;
}

/**
 * 按类型归类统计（给「正文卡片」页顶部显示「论坛 2 · 动态 1 · 邮箱 1」）。
 */
export function countCardsByType(cards: readonly AppCard[]): Array<{ type: string; title: string; count: number }> {
  const byType = new Map<string, { type: string; title: string; count: number }>();
  for (const card of cards) {
    const existing = byType.get(card.type);
    if (existing === undefined) byType.set(card.type, { type: card.type, title: card.title, count: 1 });
    else existing.count += 1;
  }
  return [...byType.values()].sort((left, right) => right.count - left.count || left.title.localeCompare(right.title, 'zh-CN'));
}
