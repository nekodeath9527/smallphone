import type { AiContentSource, PhoneAppSourceScope } from '../types';

/**
 * 直播视图模型（纯函数，无 Vue / DOM / 酒馆依赖）。
 *
 * 设计要点：
 * - 本地状态只存“用户动作产生的数据 + 必要的房间展示数据”，不存 DOM / 临时 UI 状态；
 * - 角色卡首次没有 `modules.live` 时写入空直播状态（不再默认播种演示房间）；
 *   任何字段损坏都回落到可用状态；演示房间只由测试显式调用 `createDemoLiveState` 构造；
 * - 点赞 / 关注用 `likedRoomIds` / `followedRoomIds` 记录本地动作，展示计数 = 数据基准值 + 本地动作，
 *   这样 AI 重新写入房间数据时不会覆盖用户自己的点赞与关注；
 * - 弹幕 / 醒目留言都带 `mine` 标记，AI 重写直播间时只替换非 `mine` 的条目，保留用户本地发送的内容；
 * - 旧 `liveList` / `live` AI 内容块通过 ingest.ts 调用本文件的合并函数。
 */

export type LiveFilterKey = 'all' | 'live' | 'game' | 'music' | 'chat';
export type LiveRoomCategory = 'game' | 'music' | 'chat';
export type LiveRoomStatus = 'live' | 'ended';
export type LiveRoomOrigin = 'demo' | 'ai';

export interface LiveContent {
  dialogue: string;
  state: string;
}

export interface LiveRankingEntry {
  name: string;
  score: number;
}

export interface LiveBarrageEntry {
  id: string;
  name: string;
  text: string;
  /** 毫秒时间戳；AI 导入的条目统一记为导入时间。 */
  at: number;
  /** 用户在本机发送的条目；AI 重新写入直播间时保留。 */
  mine: boolean;
  /** AI 详情块写入的条目来源（同楼层重生成对账用）；本地 mine 条目没有。 */
  source?: AiContentSource;
}

export interface LiveSuperchatEntry {
  id: string;
  name: string;
  amount: number;
  text: string;
  at: number;
  mine: boolean;
  /** AI 详情块写入的条目来源（同楼层重生成对账用）；本地 mine 条目没有。 */
  source?: AiContentSource;
}

/** 本机送出的一件礼物（只记本地流水，不联网、不扣真实款项）。 */
export interface LiveGiftEntry {
  id: string;
  roomId: string;
  /** 礼物名，取值见 LIVE_GIFTS（也接受 AI / 旧数据里的任意名字）。 */
  gift: string;
  icon: string;
  /** 礼物价值（币）。 */
  price: number;
  /** 送出者显示名；匿名发送时是“匿名用户”。 */
  name: string;
  anonymous: boolean;
  at: number;
  mine: boolean;
  source?: AiContentSource;
}

/** 礼物档位（与旧 V6.19 礼物面板 12 档一致）。 */
export interface LiveGiftOption {
  name: string;
  icon: string;
  price: number;
}

export interface LiveRoom {
  id: string;
  streamer: string;
  title: string;
  desc: string;
  status: LiveRoomStatus;
  category: LiveRoomCategory;
  /** 数据源里的在线人数（只读展示，不伪装真实在线）。 */
  viewers: number;
  /** 数据源里的点赞基准值；界面展示值 = likes + (已赞 ? 1 : 0)。 */
  likes: number;
  /** 数据源里的粉丝基准值；界面展示值 = followers + (已关注 ? 1 : 0)。 */
  followers: number;
  /** 仅接受可安全渲染的图片地址；为空时用渐变 + emoji 封面。 */
  cover: string;
  coverEmoji: string;
  /** 0..LIVE_TONE_COUNT-1，对应 CSS 渐变色板。 */
  tone: number;
  origin: LiveRoomOrigin;
  thought: string;
  contents: LiveContent[];
  ranking: LiveRankingEntry[];
  barrage: LiveBarrageEntry[];
  superchat: LiveSuperchatEntry[];
  createdAt: number;
  updatedAt: number;
  /** 最后一次写入该房间（列表元数据）的 AI 内容块来源；本地 / 演示 / 旧数据可没有。 */
  aiSource?: AiContentSource;
  /** 最后一次写入 thought / contents / ranking / barrage / superchat 的 AI 详情块来源。 */
  aiDetailSource?: AiContentSource;
  /** 是否由 AI 列表 / 详情新建（演示房间或旧 AI 房间被就地更新时不为 true，重生成对账时不删除）。 */
  aiCreated?: boolean;
}

export interface LiveState {
  schemaVersion: 1;
  rooms: LiveRoom[];
  selectedRoomId: string | null;
  followedRoomIds: string[];
  likedRoomIds: string[];
  /** roomId -> 当前展示的内容索引（0 起）。 */
  contentIndex: Record<string, number>;
  /** 本机送出的礼物流水（旧版礼物面板的本地落地；不联网、不扣款）。 */
  giftLog: LiveGiftEntry[];
  /** roomId -> 本机在該房间累计贡献（醒目留言金额 + 礼物币值），用于贡献榜展示。 */
  contributions: Record<string, number>;
  /** 已消费的 AI 内容块指纹（最多 LIVE_APPLIED_HASH_LIMIT 条）。 */
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface LiveFilterChip {
  key: LiveFilterKey;
  label: string;
}

export interface LiveFilterView extends LiveFilterChip {
  active: boolean;
  count: number;
}

export interface LiveRoomView {
  id: string;
  streamer: string;
  streamerInitial: string;
  title: string;
  desc: string;
  status: LiveRoomStatus;
  statusLabel: string;
  isLive: boolean;
  category: LiveRoomCategory;
  categoryLabel: string;
  viewers: number;
  /** 本地点赞后的展示值。 */
  likes: number;
  /** 本地关注后的展示值。 */
  followers: number;
  viewerText: string;
  likeText: string;
  followerText: string;
  liked: boolean;
  followed: boolean;
  cover: string;
  coverEmoji: string;
  tone: number;
  origin: LiveRoomOrigin;
  isDemo: boolean;
  contentCount: number;
  barrageCount: number;
  superchatCount: number;
  /** 本机在该房间送出的礼物件数。 */
  giftCount: number;
  /** 本机在该房间的累计贡献（醒目留言金额 + 礼物币值）。 */
  contribution: number;
  selected: boolean;
}

export interface LiveHallViewModel {
  filter: LiveFilterKey;
  filters: LiveFilterView[];
  rooms: LiveRoomView[];
  totalRooms: number;
  liveRoomCount: number;
  demoRoomCount: number;
  hasAiRooms: boolean;
  isEmpty: boolean;
  emptyText: string;
  /** 本地数据来源提示，明确说明不是真实在线直播。 */
  sourceNote: string;
}

export interface LiveRankingView {
  rank: number;
  name: string;
  initial: string;
  score: number;
  scoreText: string;
}

export interface LiveRoomDetailView extends LiveRoomView {
  thought: string;
  contents: LiveContent[];
  contentIndex: number;
  contentTotal: number;
  currentContent: LiveContent | null;
  counterText: string;
  ranking: LiveRankingView[];
  /** 按时间正序（旧 -> 新），最新在列表底部。 */
  barrage: LiveBarrageEntry[];
  /** 按时间正序（旧 -> 新）。 */
  superchat: LiveSuperchatEntry[];
  /** 按时间倒序（新 -> 旧），用于醒目留言面板展示。 */
  superchatNewestFirst: LiveSuperchatEntry[];
  /** 本机在该房间送出的礼物，按时间倒序（新 -> 旧）。 */
  giftLog: LiveGiftEntry[];
  isEnded: boolean;
}

export type LiveSuperchatValidation =
  | { ok: true; amount: number; text: string; error: '' }
  | { ok: false; amount: null; text: string; error: string };

export const LIVE_FILTERS: readonly LiveFilterChip[] = [
  { key: 'all', label: '推荐' },
  { key: 'live', label: '直播中' },
  { key: 'game', label: '游戏' },
  { key: 'music', label: '音乐' },
  { key: 'chat', label: '聊天' },
];

export const LIVE_CATEGORY_LABELS: Record<LiveRoomCategory, string> = {
  game: '游戏',
  music: '音乐',
  chat: '聊天',
};

export const LIVE_STATUS_LABELS: Record<LiveRoomStatus, string> = {
  live: '直播中',
  ended: '已结束',
};

export const LIVE_AMOUNT_PRESETS = [30, 50, 100, 200] as const;

/** 旧 V6.19 礼物面板的 12 档：玫瑰1 … 游艇10000（单位“币”）。 */
export const LIVE_GIFTS: readonly LiveGiftOption[] = [
  { name: '玫瑰', icon: '🌹', price: 1 },
  { name: '爱心', icon: '💖', price: 5 },
  { name: '糖果', icon: '🍬', price: 10 },
  { name: '礼盒', icon: '🎁', price: 20 },
  { name: '星星', icon: '🌟', price: 50 },
  { name: '火箭', icon: '🚀', price: 100 },
  { name: '钻石', icon: '💎', price: 200 },
  { name: '皇冠', icon: '👑', price: 500 },
  { name: '独角兽', icon: '🦄', price: 1000 },
  { name: '城堡', icon: '🏰', price: 2000 },
  { name: '彩虹', icon: '🌈', price: 5000 },
  { name: '游艇', icon: '🚢', price: 10000 },
];

/** 匿名发送时展示的名字（旧版同为“匿名用户”）。 */
export const LIVE_ANONYMOUS_NAME = '匿名用户';
export const LIVE_GIFT_LOG_LIMIT = 200;

export const LIVE_TONE_COUNT = 6;
export const LIVE_CONTENT_LIMIT = 30;
export const LIVE_RANKING_LIMIT = 12;
export const LIVE_BARRAGE_LIMIT = 100;
export const LIVE_SUPERCHAT_LIMIT = 60;
export const LIVE_BARRAGE_MAX = 60;
export const LIVE_SUPERCHAT_MAX = 80;
export const LIVE_SUPERCHAT_AMOUNT_MAX = 99999;
export const LIVE_APPLIED_HASH_LIMIT = 400;
export const LIVE_ROOM_LIMIT = 24;

type UnknownRecord = Record<string, unknown>;

// ---------------------------------------------------------------------------
// 基础工具
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 读取已持久化的 AI 来源标记；坏值丢弃（AI payload 自带字段不会被采信，来源只由 ingest 写入）。 */
function normalizeAiSource(raw: unknown): AiContentSource | undefined {
  if (!isRecord(raw)) return undefined;
  if (typeof raw.chatId !== 'string' || typeof raw.blockHash !== 'string') return undefined;
  let floor: number | null;
  if (raw.floor === null) floor = null;
  else if (typeof raw.floor === 'number' && Number.isFinite(raw.floor)) floor = Math.trunc(raw.floor);
  else return undefined;
  return { chatId: raw.chatId, floor, blockHash: raw.blockHash };
}

/** 来源是否属于本次被重生成的 chatId + floor（blockHash 不参与，同层多个块一起对账）。 */
function sourceMatches(source: AiContentSource | undefined, scope: Pick<PhoneAppSourceScope, 'chatId' | 'floor'>): boolean {
  return Boolean(source) && source!.chatId === scope.chatId && source!.floor === scope.floor;
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(Math.floor(value), min), max);
}

function truncateChars(text: string, max: number): string {
  const chars = Array.from(text);
  return chars.length > max ? chars.slice(0, max).join('') : text;
}

/** 与 core/app-content 的稳定指纹同款（FNV-1a 32-bit），只用于选色，不用于安全用途。 */
function hashText(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

let fallbackIdCounter = 0;

/** 生成带前缀的本地 id；优先 crypto.randomUUID，缺失时回退时间 + 随机数。 */
export function makeLiveId(prefix: string): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === 'function') {
      return `${prefix}-${c.randomUUID()}`;
    }
  } catch {
    // 某些测试环境里 crypto 存在但调用受限，走回退。
  }
  fallbackIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${fallbackIdCounter}-${Math.random().toString(36).slice(2, 8)}`;
}

/** 多行文本：保留换行，去掉首尾空白。 */
function textValue(value: unknown): string {
  if (typeof value === 'string') return value.replace(/\r\n?/g, '\n').trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

/** 单行文本：折叠空白与换行。 */
function lineValue(value: unknown): string {
  return textValue(value).replace(/\s+/g, ' ').trim();
}

/** 名字 / 标题类字段只接受字符串；数字、对象等一律视为坏值。 */
function pickString(source: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string') {
      const text = value.replace(/\s+/g, ' ').trim();
      if (text) return text;
    }
  }
  return '';
}

function pickText(source: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const text = textValue(source[key]);
    if (text) return text;
  }
  return '';
}

function firstValue(source: UnknownRecord, keys: readonly string[]): unknown {
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const text = item.trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out;
}

// ---------------------------------------------------------------------------
// 数值 / 文案格式化
// ---------------------------------------------------------------------------

/** 容错解析人数 / 积分：支持数字、'1.2万'、'2.0k'、'1,234'、'+12'；非法返回 null。 */
export function parseLiveCount(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
  }
  if (typeof value !== 'string') return null;
  const raw = value.trim().replace(/[,，\s_]/g, '').replace(/^\+/, '');
  if (!raw) return null;
  const match = /^(\d+(?:\.\d+)?)(亿|万|w|W|千|k|K)?$/.exec(raw);
  if (!match) return null;
  const base = Number(match[1]);
  if (!Number.isFinite(base) || base < 0) return null;
  const unit = match[2];
  const multiplier = unit === '亿' ? 100_000_000
    : unit === '万' || unit === 'w' || unit === 'W' ? 10_000
      : unit === '千' || unit === 'k' || unit === 'K' ? 1_000 : 1;
  return Math.max(0, Math.round(base * multiplier));
}

function roundTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

/** 容错解析醒目留言金额：支持数字、'¥30'、'50元'、'30.5'；必须大于 0 且不超过上限。 */
export function parseLiveAmount(value: unknown): number | null {
  let amount: number;
  if (typeof value === 'number') {
    amount = value;
  } else if (typeof value === 'string') {
    const raw = value.trim().replace(/[¥￥,，\s]/g, '').replace(/(元|块|币|rmb|RMB)$/i, '');
    if (!raw || !/^\d+(?:\.\d+)?$/.test(raw)) return null;
    amount = Number(raw);
  } else {
    return null;
  }
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const rounded = roundTwo(amount);
  if (rounded <= 0 || rounded > LIVE_SUPERCHAT_AMOUNT_MAX) return null;
  return rounded;
}

/** 直播数字的紧凑展示：999 -> 999，1280 -> 1.3k，20000 -> 2万。 */
export function formatLiveCount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value >= 100_000_000) {
    const v = value / 100_000_000;
    return `${v.toFixed(1).replace(/\.0$/, '')}亿`;
  }
  if (value >= 10_000) {
    const v = value / 10_000;
    return `${v.toFixed(1).replace(/\.0$/, '')}万`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}k`;
  }
  return String(Math.round(value));
}

/** 金额展示数字（不带 ¥）：30 -> '30'，30.5 -> '30.50'。 */
export function formatLiveAmount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

/** 名字首字（用于头像：流媒体头像不用外链图片）。 */
export function initialOf(name: string): string {
  const chars = Array.from(lineValue(name));
  if (chars.length === 0) return '播';
  return chars[0]!.toUpperCase();
}

// ---------------------------------------------------------------------------
// 房间字段解析
// ---------------------------------------------------------------------------

export function parseLiveCategory(value: unknown): LiveRoomCategory | null {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (/游戏|game|电竞|gaming|电竞/.test(v)) return 'game';
  if (/音乐|music|歌|song/.test(v)) return 'music';
  if (/聊天|闲聊|chat|talk|电台|陪伴/.test(v)) return 'chat';
  return null;
}

export function parseLiveStatus(value: unknown): LiveRoomStatus | null {
  if (typeof value === 'boolean') return value ? 'live' : 'ended';
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (/已结束|结束|ended|offline|下播|停播|回放|未开播|closed|finish/.test(v)) return 'ended';
  if (/直播中|正在直播|开播|进行中|在线|live|streaming|on\s*air/.test(v)) return 'live';
  return null;
}

/**
 * 仅接受本地可渲染的图片地址（data:image / blob）。
 * 图片库名称、http(s) 外链、javascript: 等一律忽略，统一改用渐变 + emoji 封面，避免外链裂图与联网请求。
 */
export function isUsableImageUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (!url || /\s/.test(url)) return '';
  if (/^data:image\/[a-z0-9.+-]+;/i.test(url)) return url;
  if (/^blob:/i.test(url)) return url;
  return '';
}

export function inferLiveCategory(title: string, desc = ''): LiveRoomCategory {
  const source = `${title} ${desc}`;
  if (/桌游|游戏|峡谷|上分|电竞|排位|开黑|王者|吃鸡|英雄联盟|原神|星穹|主机|手游|副本|通关|复盘局/.test(source)) return 'game';
  if (/音乐|吉他|弹唱|钢琴|演奏|演唱|唱歌|点歌|乐队|专辑|旋律|Dj|livehouse/i.test(source)) return 'music';
  return 'chat';
}

export function resolveLiveCoverEmoji(category: LiveRoomCategory, title = ''): string {
  const t = title;
  if (/电台|闲聊|谈心|晚安|陪伴|树洞|读信/.test(t)) return '📻';
  if (/桌游|复盘|骰子/.test(t)) return '🎲';
  if (/吉他|弹唱|钢琴|演唱|唱歌|点歌|乐队/.test(t)) return '🎸';
  if (/游戏|峡谷|上分|电竞|排位|开黑|主机|手游|副本/.test(t)) return '🎮';
  if (category === 'game') return '🎮';
  if (category === 'music') return '🎵';
  if (category === 'chat') return '🎙️';
  return '📺';
}

export function pickLiveTone(seed: string): number {
  const key = lineValue(seed).toLowerCase();
  if (!key) return 0;
  return hashText(key) % LIVE_TONE_COUNT;
}

function toneForNewRoom(category: LiveRoomCategory, streamer: string, title: string): number {
  const n = pickLiveTone(`${streamer}|${title}`);
  if (category === 'game') return n % 2 === 0 ? 1 : 4;
  if (category === 'music') return n % 2 === 0 ? 2 : 5;
  return n % 2 === 0 ? 0 : 3;
}

// ---------------------------------------------------------------------------
// 列表项解析（内部）
// ---------------------------------------------------------------------------

interface RawBarrage {
  id: string;
  name: string;
  text: string;
  at: number;
  mine: boolean;
  source?: AiContentSource;
}

function readBarrageItem(item: unknown, fallbackName: string): RawBarrage | null {
  if (typeof item === 'string') {
    const text = truncateChars(lineValue(item), LIVE_BARRAGE_MAX);
    if (!text) return null;
    return { id: '', name: fallbackName, text, at: 0, mine: false };
  }
  if (!isRecord(item)) return null;
  const text = truncateChars(lineValue(firstValue(item, ['c', 'text', 'content', 'message', 'msg', 'danmaku'])), LIVE_BARRAGE_MAX);
  if (!text) return null;
  const name = pickString(item, ['name', 'user', 'from', 'nickname', 'sender']) || fallbackName;
  return {
    id: typeof item.id === 'string' ? item.id.trim() : '',
    name,
    text,
    at: finiteNumber(item.at) ?? 0,
    mine: item.mine === true,
    source: normalizeAiSource(item.source),
  };
}

function normalizeStoredBarrage(raw: unknown): LiveBarrageEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LiveBarrageEntry[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const parsed = readBarrageItem(item, '匿名观众');
    if (!parsed) continue;
    const id = parsed.id || makeLiveId('live-barrage');
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name: parsed.name,
      text: parsed.text,
      at: parsed.at,
      mine: parsed.mine,
      ...(parsed.source ? { source: parsed.source } : {}),
    });
  }
  return out.slice(-LIVE_BARRAGE_LIMIT);
}

function normalizeIncomingBarrage(raw: unknown, now: number, source?: AiContentSource): LiveBarrageEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LiveBarrageEntry[] = [];
  for (const item of raw) {
    const parsed = readBarrageItem(item, '匿名观众');
    if (!parsed) continue;
    out.push({
      id: makeLiveId('live-barrage'),
      name: parsed.name,
      text: parsed.text,
      at: now,
      mine: false,
      ...(source ? { source } : {}),
    });
    if (out.length >= LIVE_BARRAGE_LIMIT) break;
  }
  return out;
}

interface RawSuperchat {
  id: string;
  name: string;
  amount: number;
  text: string;
  at: number;
  mine: boolean;
  source?: AiContentSource;
}

function readSuperchatItem(item: unknown, fallbackName: string): RawSuperchat | null {
  if (!isRecord(item)) return null;
  const text = lineValue(firstValue(item, ['c', 'text', 'content', 'message', 'msg']));
  if (!text) return null;
  const amount = parseLiveAmount(firstValue(item, ['amount', 'money', 'price', 'value', 'score']));
  if (amount === null) return null;
  const name = pickString(item, ['name', 'user', 'from', 'nickname', 'sender']) || fallbackName;
  return {
    id: typeof item.id === 'string' ? item.id.trim() : '',
    name,
    amount,
    text: truncateChars(text, LIVE_SUPERCHAT_MAX),
    at: finiteNumber(item.at) ?? 0,
    mine: item.mine === true,
    source: normalizeAiSource(item.source),
  };
}

function normalizeStoredSuperchat(raw: unknown): LiveSuperchatEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LiveSuperchatEntry[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const parsed = readSuperchatItem(item, '匿名用户');
    if (!parsed) continue;
    const id = parsed.id || makeLiveId('live-superchat');
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name: parsed.name,
      amount: parsed.amount,
      text: parsed.text,
      at: parsed.at,
      mine: parsed.mine,
      ...(parsed.source ? { source: parsed.source } : {}),
    });
  }
  return out.slice(-LIVE_SUPERCHAT_LIMIT);
}

function normalizeIncomingSuperchat(raw: unknown, now: number, source?: AiContentSource): LiveSuperchatEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LiveSuperchatEntry[] = [];
  for (const item of raw) {
    const parsed = readSuperchatItem(item, '匿名用户');
    if (!parsed) continue;
    out.push({
      id: makeLiveId('live-superchat'),
      name: parsed.name,
      amount: parsed.amount,
      text: parsed.text,
      at: now,
      mine: false,
      ...(source ? { source } : {}),
    });
    if (out.length >= LIVE_SUPERCHAT_LIMIT) break;
  }
  return out;
}

function normalizeContents(raw: unknown): LiveContent[] {
  // 旧格式 contents / dialogue 是数组；单个对象也接受，纯字符串等坏值直接忽略。
  const list: unknown[] = Array.isArray(raw) ? raw : isRecord(raw) ? [raw] : [];
  const out: LiveContent[] = [];
  for (const item of list) {
    if (typeof item === 'string') {
      const dialogue = textValue(item);
      if (dialogue) out.push({ dialogue, state: '' });
    } else if (isRecord(item)) {
      const dialogue = textValue(firstValue(item, ['dialogue', 'c', 'text', 'content', 'line', 'say', 'speech']));
      const state = textValue(firstValue(item, ['state', 'action', 'status', 'description', 'desc', 'mood', 'expression']));
      if (!dialogue && !state) continue;
      out.push({ dialogue, state });
    } else {
      continue;
    }
    if (out.length >= LIVE_CONTENT_LIMIT) break;
  }
  return out;
}

function normalizeRanking(raw: unknown): LiveRankingEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LiveRankingEntry[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const name = lineValue(item);
      if (name) out.push({ name, score: 0 });
    } else if (isRecord(item)) {
      const name = pickString(item, ['name', 'user', 'nickname', 'fan', 'from']);
      if (!name) continue;
      const score = parseLiveCount(firstValue(item, ['score', 'points', 'amount', 'value', 'total', 'spent'])) ?? 0;
      out.push({ name, score });
    }
    if (out.length >= LIVE_RANKING_LIMIT) break;
  }
  out.sort((left, right) => right.score - left.score || left.name.localeCompare(right.name, 'zh-CN'));
  return out.slice(0, LIVE_RANKING_LIMIT);
}

// ---------------------------------------------------------------------------
// 初始演示数据
// ---------------------------------------------------------------------------

function demoContents(items: Array<[string, string]>): LiveContent[] {
  return items.map(([dialogue, state]) => ({ dialogue, state }));
}

function demoRanking(items: Array<[string, number]>): LiveRankingEntry[] {
  return items.map(([name, score]) => ({ name, score }));
}

function demoBarrage(items: Array<[string, string]>, baseAt: number): LiveBarrageEntry[] {
  return items.map(([name, text], index) => ({
    id: makeLiveId('live-barrage'),
    name,
    text,
    at: baseAt + index * 45_000,
    mine: false,
  }));
}

function demoSuperchat(items: Array<[string, number, string]>, baseAt: number): LiveSuperchatEntry[] {
  return items.map(([name, amount, text], index) => ({
    id: makeLiveId('live-superchat'),
    name,
    amount,
    text,
    at: baseAt + index * 120_000,
    mine: false,
  }));
}

/**
 * 内置演示房间（仅供测试显式调用；运行时默认不再播种）：
 * 4 间全部可以进入，第一间（胡月月 / 晚自习后的闲聊电台）有完整多条内容；
 * 全部标记 origin: 'demo'，界面会明确标注“本地演示 · 非真实在线直播”。
 */
export function buildDemoRooms(now: number): LiveRoom[] {
  const base = {
    origin: 'demo' as const,
    updatedAt: now,
    createdAt: now - 2 * 3_600_000,
  };
  return [
    {
      ...base,
      id: 'live-demo-huyueyue',
      streamer: '胡月月',
      title: '晚自习后的闲聊电台',
      desc: '晚自习下课的十分钟，来聊聊天放松一下。',
      status: 'live',
      category: 'chat',
      viewers: 128,
      likes: 356,
      followers: 2000,
      cover: '',
      coverEmoji: '📻',
      tone: 0,
      thought: '今天来听电台的人比平时多了一些……要是能一直这样安静地聊下去就好了。',
      contents: demoContents([
        ['晚上好呀，欢迎来到今天的闲聊电台。', '她凑近麦克风，笑着朝镜头挥了挥手。'],
        ['刚下晚自习的同学，先别急着赶作业，歇一会儿再说。', '她低头翻了翻桌上的点歌本，指尖停在某一页。'],
        ['有人点了一首安静的歌，说想送给还在教室里的朋友。', '她按下播放键，玻璃窗上映着暖黄色的灯光。'],
        ['其实我也常常觉得，晚上十点以后的时间才真正属于自己。', '她把下巴搁在手背上，声音放轻了一点。'],
        ['今天的电台就到这里啦，回去的路上记得看路，晚安。', '她朝镜头挥了挥手，背景里传来关灯的轻响。'],
      ]),
      ranking: demoRanking([
        ['晚风', 520],
        ['橘子汽水', 320],
        ['自习室常客', 180],
        ['北窗', 80],
      ]),
      barrage: demoBarrage([
        ['晚风', '今天也来电台报到了'],
        ['橘子汽水', '胡月月晚上好～'],
        ['北窗', '刚下晚自习，真的累'],
        ['自习室常客', '这首歌好适合写作业'],
        ['不眠的猫', '声音好温柔'],
        ['路过的小行星', '明天也要来'],
      ], now - 6 * 60_000),
      superchat: demoSuperchat([
        ['晚风', 30, '点一首安静的歌，送给还在教室里的朋友。'],
        ['橘子汽水', 50, '今天的电台也辛苦啦！'],
      ], now - 25 * 60_000),
    },
    {
      ...base,
      id: 'live-demo-linshen',
      streamer: '林深见露',
      title: '深蓝峡谷上分夜',
      desc: '今晚冲最后一把排位，缺个会喊“漂亮”的队友。',
      status: 'live',
      category: 'game',
      viewers: 342,
      likes: 1280,
      followers: 5600,
      cover: '',
      coverEmoji: '🎮',
      tone: 1,
      thought: '这局要是再输，今晚的宵夜就只好吃泡面了……',
      contents: demoContents([
        ['欢迎来到今晚的上分现场，还差最后一把就收工。', '他把耳机往下拉了拉，眼睛盯着屏幕右上角的倒计时。'],
        ['对面打野又来了，大家注意看小地图。', '他的手指在键盘上敲得飞快，语音里传来队友的应援声。'],
        ['漂亮！这波团战打得漂亮，感谢队友。', '他往后靠在椅背上，长长地舒了一口气。'],
        ['最后一波了，赢了就下班，输了就再播半小时。', '他喝了一口水，把袖口往上挽了挽。'],
      ]),
      ranking: demoRanking([
        ['薄荷汽水', 880],
        ['一颗小柠檬', 430],
        ['峡谷热心人', 160],
      ]),
      barrage: demoBarrage([
        ['薄荷汽水', '这波操作太秀了'],
        ['路过的小行星', '加油加油'],
        ['一颗小柠檬', '打野又来了哈哈'],
        ['夜猫子', '稳了！'],
        ['北窗', '赢了请喝奶茶'],
      ], now - 5 * 60_000),
      superchat: demoSuperchat([
        ['薄荷汽水', 100, '最后一把好好打，赢了给自己加个鸡腿！'],
      ], now - 30 * 60_000),
    },
    {
      ...base,
      id: 'live-demo-suwan',
      streamer: '苏晚',
      title: '凌晨一点的吉他弹唱',
      desc: '夜深了，弹几首慢歌，陪还醒着的人。',
      status: 'live',
      category: 'music',
      viewers: 96,
      likes: 740,
      followers: 3100,
      cover: '',
      coverEmoji: '🎸',
      tone: 2,
      thought: '刚刚那一句有点走音了，应该没人听出来吧……',
      contents: demoContents([
        ['欢迎来到凌晨一点的弹唱小房间，今晚的曲目都比较安静。', '她抱着一把木吉他坐在落地灯旁，轻轻拨了一下弦。'],
        ['第一首是《晚安》，送给还没睡的人。', '她低头看着琴弦，唱到副歌时声音放得更轻了。'],
        ['刚才有人问这首歌叫什么，这是我自己写的小片段。', '她笑了一下，指尖在琴弦上停了几秒。'],
        ['最后弹完这一首就真的去睡觉了，明天还要早起。', '她伸了个懒腰，把吉他的背带从肩上取下来。'],
      ]),
      ranking: demoRanking([
        ['听海的猫', 640],
        ['不眠的猫', 280],
        ['橘子汽水', 90],
      ]),
      barrage: demoBarrage([
        ['听海的猫', '吉他声好治愈'],
        ['不眠的猫', '点一首晚安'],
        ['北窗', '明天也要来听'],
        ['一颗小柠檬', '这个和声好听'],
      ], now - 4 * 60_000),
      superchat: demoSuperchat([
        ['听海的猫', 50, '这首晚安送给我自己，也送给大家。'],
      ], now - 18 * 60_000),
    },
    {
      ...base,
      id: 'live-demo-ayu',
      streamer: '阿屿',
      title: '周末桌游复盘局',
      desc: '把周五那局“谁是卧底”复盘一下，顺便盘点全场最佳演员。',
      status: 'ended',
      category: 'game',
      viewers: 47,
      likes: 210,
      followers: 860,
      cover: '',
      coverEmoji: '🎲',
      tone: 4,
      thought: '那局我明明演得那么好，怎么最后第一个被投出去的……',
      contents: demoContents([
        ['欢迎来到周末桌游复盘局，今天我们把周五那局的录像重新看一遍。', '他把桌游盒子推到一边，摊开了写满笔记的复盘纸。'],
        ['第一个要复盘的，当然是全场最佳演员——阿屿本人。', '他假装严肃地咳了一声，弹幕里已经笑成一片。'],
        ['好啦，这局就复盘到这里，下周同一时间我们开新的桌游。', '他朝镜头晃了晃手里的骰子，把桌上的卡牌收进盒子里。'],
      ]),
      ranking: demoRanking([
        ['桌游搭子', 360],
        ['橘子汽水', 120],
        ['路过的小行星', 60],
      ]),
      barrage: demoBarrage([
        ['桌游搭子', '阿屿的演技真的绝了'],
        ['橘子汽水', '笑死我了'],
        ['北窗', '下周还来'],
        ['一颗小柠檬', '复盘得好认真'],
      ], now - 8 * 60_000),
      superchat: demoSuperchat([
        ['桌游搭子', 30, '下次一定要当场外裁判！'],
      ], now - 40 * 60_000),
      createdAt: now - 24 * 3_600_000,
    },
  ];
}

/** 首次打开直播模块时写入的初始状态：空房间列表，未选中任何房间（不再播种演示房间）。 */
export function createInitialLiveState(now: number = Date.now()): LiveState {
  const at = Number.isFinite(now) ? now : Date.now();
  return {
    schemaVersion: 1,
    rooms: [],
    selectedRoomId: null,
    followedRoomIds: [],
    likedRoomIds: [],
    contentIndex: {},
    giftLog: [],
    contributions: {},
    appliedHashes: [],
    createdAt: at,
    updatedAt: at,
  };
}

/**
 * 旧版本地演示状态（仅供旧数据清理测试 / 夹具使用）：4 个内置演示房间，id 为 live-demo-*、origin 为 demo。
 * 运行时不再默认播种；normalizeLiveState 会把这些旧演示房间安全剔除。
 */
export function createDemoLiveState(now: number = Date.now()): LiveState {
  const at = Number.isFinite(now) ? now : Date.now();
  return { ...createInitialLiveState(at), rooms: buildDemoRooms(at) };
}

/**
 * 测试用直播夹具（仅供测试显式调用）：示例内容与旧演示房间相同，但 id 改为 live-fixture-*、origin 为 ai，
 * 因此可正常通过 normalize / ingest（不会被旧演示清理剔除）。
 */
export function createLiveFixtureState(now: number = Date.now()): LiveState {
  const at = Number.isFinite(now) ? now : Date.now();
  const rooms = buildDemoRooms(at).map(room => ({
    ...room,
    id: room.id.replace(/^live-demo-/, 'live-fixture-'),
    origin: 'ai' as const,
  }));
  return { ...createInitialLiveState(at), rooms };
}

// ---------------------------------------------------------------------------
// 状态归一化
// ---------------------------------------------------------------------------

function normalizeRoom(raw: unknown, now: number): LiveRoom | null {
  if (!isRecord(raw)) return null;
  const streamer = pickString(raw, ['streamer', 'name', 'anchor', 'host']);
  const title = pickString(raw, ['title', 'roomTitle', 'room_title']);
  if (!streamer && !title) return null;
  const desc = pickText(raw, ['desc', 'roomDesc', 'room_desc', 'description', 'intro']);
  const finalTitle = title || '未命名直播间';
  const finalStreamer = streamer || '神秘主播';
  const category = parseLiveCategory(raw.category) ?? inferLiveCategory(finalTitle, desc);
  const status = parseLiveStatus(raw.status) ?? (raw.ended === true ? 'ended' : 'live');
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : makeLiveId('live-room');
  // 演示房间被 AI 内容命中后会改记为 origin: 'ai'；只有完全没写 origin 时才按 id 推断。
  const origin: LiveRoomOrigin = raw.origin === 'demo'
    ? 'demo'
    : raw.origin === 'ai'
      ? 'ai'
      : id.startsWith('live-demo-')
        ? 'demo'
        : 'ai';
  const rawTone = finiteNumber(raw.tone);
  const tone = rawTone === null ? pickLiveTone(`${finalStreamer}|${finalTitle}`) : clampInt(rawTone, 0, LIVE_TONE_COUNT - 1);
  const createdAt = finiteNumber(raw.createdAt) ?? now;
  const updatedAt = finiteNumber(raw.updatedAt) ?? createdAt;
  const coverEmoji = pickString(raw, ['coverEmoji']) || resolveLiveCoverEmoji(category, finalTitle);
  const aiSource = normalizeAiSource(raw.aiSource);
  const aiDetailSource = normalizeAiSource(raw.aiDetailSource);
  return {
    id,
    streamer: finalStreamer,
    title: finalTitle,
    desc,
    status,
    category,
    viewers: parseLiveCount(raw.viewers) ?? 0,
    likes: parseLiveCount(raw.likes) ?? 0,
    followers: parseLiveCount(raw.followers) ?? 0,
    cover: isUsableImageUrl(raw.cover ?? raw.image),
    coverEmoji,
    tone,
    origin,
    thought: pickText(raw, ['thought', 'innerThought', 'inner_thought', 'monologue']),
    contents: normalizeContents(raw.contents ?? raw.dialogue ?? raw.dialogues),
    ranking: normalizeRanking(raw.ranking),
    barrage: normalizeStoredBarrage(raw.barrage),
    superchat: normalizeStoredSuperchat(raw.superchat),
    createdAt,
    updatedAt,
    ...(aiSource ? { aiSource } : {}),
    ...(aiDetailSource ? { aiDetailSource } : {}),
    ...(raw.aiCreated === true ? { aiCreated: true } : {}),
  };
}

function clampContentIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  const n = Number.isFinite(index) ? Math.floor(index) : 0;
  return Math.min(Math.max(n, 0), length - 1);
}

function rebuildContentIndex(raw: unknown, rooms: readonly LiveRoom[]): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isRecord(raw)) return out;
  const byId = new Map(rooms.map(room => [room.id, room]));
  for (const [roomId, value] of Object.entries(raw)) {
    const room = byId.get(roomId);
    if (!room) continue;
    const numeric = typeof value === 'number' && Number.isFinite(value) ? value : 0;
    out[roomId] = clampContentIndex(numeric, room.contents.length);
  }
  return out;
}

/** 从礼物名 / 图标反查档位；未知礼物回退 price，再回退 0。 */
export function findLiveGift(name: unknown, icon?: unknown): LiveGiftOption | null {
  const key = lineValue(name);
  if (!key) return null;
  const exact = LIVE_GIFTS.find(gift => gift.name === key);
  if (exact) return exact;
  // 旧数据 / AI 有时把 emoji 直接放在名字里，也认。
  const nameAsIcon = LIVE_GIFTS.find(gift => gift.icon === key);
  if (nameAsIcon) return nameAsIcon;
  const iconText = typeof icon === 'string' ? icon.trim() : '';
  if (!iconText) return null;
  return LIVE_GIFTS.find(gift => gift.icon === iconText) ?? null;
}

function normalizeGiftEntry(item: unknown, ids: Set<string>, now: number): LiveGiftEntry | null {
  if (!isRecord(item)) return null;
  const roomId = typeof item.roomId === 'string' ? item.roomId.trim() : '';
  if (!roomId || !ids.has(roomId)) return null;
  const giftName = pickString(item, ['gift', 'name', 'giftName', 'gift_name']);
  if (!giftName) return null;
  const known = findLiveGift(giftName, item.icon);
  const price = parseLiveCount(firstValue(item, ['price', 'amount', 'value', 'coin', 'coins']));
  const finalPrice = price ?? known?.price ?? 0;
  const rawIcon = typeof item.icon === 'string' ? Array.from(item.icon.trim()).slice(0, 4).join('') : '';
  return {
    id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : makeLiveId('live-gift'),
    roomId,
    gift: giftName,
    icon: rawIcon || known?.icon || '🎁',
    price: finalPrice,
    name: pickString(item, ['name', 'user', 'from', 'nickname', 'sender']) || LIVE_ANONYMOUS_NAME,
    anonymous: item.anonymous === true,
    at: finiteNumber(item.at) ?? now,
    mine: item.mine === true,
    ...(normalizeAiSource(item.source) ? { source: normalizeAiSource(item.source)! } : {}),
  };
}

function normalizeGiftLog(raw: unknown, ids: Set<string>, now: number): LiveGiftEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: LiveGiftEntry[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const entry = normalizeGiftEntry(item, ids, now);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    out.push(entry);
  }
  return out.slice(-LIVE_GIFT_LOG_LIMIT);
}

function rebuildContributions(raw: unknown, ids: Set<string>): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isRecord(raw)) return out;
  for (const [roomId, value] of Object.entries(raw)) {
    if (!ids.has(roomId)) continue;
    const numeric = parseLiveCount(value);
    if (numeric !== null && numeric > 0) out[roomId] = numeric;
  }
  return out;
}

/**
 * 把任意原始 `modules.live` 数据归一化成可用状态。
 * - null / 非对象 / rooms 为空 / 全部是坏条目 → 回落空直播状态（保留 appliedHashes 与时间戳），不再播种演示房间；
 * - 过滤坏房间、坏条目、重复 id、失效引用（selected / follow / like / contentIndex）；
 * - 永远返回新对象，不修改入参。
 */
export function normalizeLiveState(raw: unknown, now: number = Date.now()): LiveState {
  const at = Number.isFinite(now) ? now : Date.now();
  if (!isRecord(raw)) return createInitialLiveState(at);
  const rawRooms = Array.isArray(raw.rooms) ? raw.rooms : [];
  const rooms: LiveRoom[] = [];
  const seen = new Set<string>();
  for (const item of rawRooms) {
    // 0.2.5：旧版持久化的演示房间（origin: 'demo' 或 live-demo-* id）安全剔除；
    // 引用它们的 selected / followed / liked / contentIndex / giftLog / contributions 会在下方按剩余房间重建。
    if (isRecord(item)) {
      const rawId = typeof item.id === 'string' ? item.id.trim() : '';
      if (item.origin === 'demo' || rawId.startsWith('live-demo-')) continue;
    }
    const room = normalizeRoom(item, at);
    if (!room || room.origin === 'demo' || room.id.startsWith('live-demo-') || seen.has(room.id)) continue;
    seen.add(room.id);
    rooms.push(room);
  }
  const appliedHashes = uniqueStrings(raw.appliedHashes).slice(-LIVE_APPLIED_HASH_LIMIT);
  if (rooms.length === 0) {
    const seed = createInitialLiveState(at);
    seed.appliedHashes = appliedHashes;
    const created = finiteNumber(raw.createdAt);
    const updated = finiteNumber(raw.updatedAt);
    if (created !== null) seed.createdAt = created;
    if (updated !== null) seed.updatedAt = updated;
    return seed;
  }
  const ids = new Set(rooms.map(room => room.id));
  const keepExisting = (value: unknown): string[] => uniqueStrings(value).filter(id => ids.has(id));
  const selectedRoomId = typeof raw.selectedRoomId === 'string' && ids.has(raw.selectedRoomId)
    ? raw.selectedRoomId
    : null;
  const createdAt = finiteNumber(raw.createdAt) ?? at;
  const updatedAt = finiteNumber(raw.updatedAt) ?? createdAt;
  return {
    schemaVersion: 1,
    rooms,
    selectedRoomId,
    followedRoomIds: keepExisting(raw.followedRoomIds),
    likedRoomIds: keepExisting(raw.likedRoomIds),
    contentIndex: rebuildContentIndex(raw.contentIndex, rooms),
    giftLog: normalizeGiftLog(raw.giftLog, ids, at),
    contributions: rebuildContributions(raw.contributions, ids),
    appliedHashes,
    createdAt,
    updatedAt,
  };
}

// ---------------------------------------------------------------------------
// 视图选择器
// ---------------------------------------------------------------------------

export function isLiveFilterKey(value: unknown): value is LiveFilterKey {
  return value === 'all' || value === 'live' || value === 'game' || value === 'music' || value === 'chat';
}

function roomToView(room: LiveRoom, state: LiveState): LiveRoomView {
  const liked = state.likedRoomIds.includes(room.id);
  const followed = state.followedRoomIds.includes(room.id);
  const likes = room.likes + (liked ? 1 : 0);
  const followers = room.followers + (followed ? 1 : 0);
  return {
    id: room.id,
    streamer: room.streamer,
    streamerInitial: initialOf(room.streamer),
    title: room.title,
    desc: room.desc,
    status: room.status,
    statusLabel: LIVE_STATUS_LABELS[room.status],
    isLive: room.status === 'live',
    category: room.category,
    categoryLabel: LIVE_CATEGORY_LABELS[room.category],
    viewers: room.viewers,
    likes,
    followers,
    viewerText: formatLiveCount(room.viewers),
    likeText: formatLiveCount(likes),
    followerText: formatLiveCount(followers),
    liked,
    followed,
    cover: room.cover,
    coverEmoji: room.coverEmoji,
    tone: room.tone,
    origin: room.origin,
    isDemo: room.origin === 'demo',
    contentCount: room.contents.length,
    barrageCount: room.barrage.length,
    superchatCount: room.superchat.length,
    giftCount: state.giftLog.filter(entry => entry.roomId === room.id).length,
    contribution: state.contributions[room.id] ?? 0,
    selected: state.selectedRoomId === room.id,
  };
}

export function filterLiveRoomView(view: LiveRoomView, filter: LiveFilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'live') return view.isLive;
  return view.category === filter;
}

/**
 * 直播广场视图：分类 chips（含真实数量）+ 当前筛选下的卡片 + 本地数据来源提示。
 * 未知 filter 回落 'all'；空分类不伪造房间，返回 isEmpty + 空态文案。
 */
export function buildLiveHallViewModel(rawState: unknown, filter: LiveFilterKey = 'all'): LiveHallViewModel {
  const state = normalizeLiveState(rawState);
  const activeFilter: LiveFilterKey = isLiveFilterKey(filter) ? filter : 'all';
  const allViews = state.rooms.map(room => roomToView(room, state));
  const countOf = (key: LiveFilterKey): number => allViews.filter(view => filterLiveRoomView(view, key)).length;
  const filters: LiveFilterView[] = LIVE_FILTERS.map(chip => ({
    key: chip.key,
    label: chip.label,
    active: chip.key === activeFilter,
    count: countOf(chip.key),
  }));
  const rooms = allViews.filter(view => filterLiveRoomView(view, activeFilter));
  const demoRoomCount = state.rooms.filter(room => room.origin === 'demo').length;
  const hasAiRooms = state.rooms.some(room => room.origin === 'ai');
  const totalRooms = state.rooms.length;
  const sourceNote = totalRooms === 0
    ? '本地数据 · 内容来自 AI 写入的内容块，非真实联网直播'
    : demoRoomCount === totalRooms
      ? '本地演示数据 · 非真实在线直播'
      : demoRoomCount > 0
        ? '本地演示 + AI 剧情数据 · 非真实联网直播'
        : '本地数据 · 内容来自 AI 写入的内容块，非真实联网直播';
  const activeLabel = LIVE_FILTERS.find(chip => chip.key === activeFilter)?.label ?? '推荐';
  let emptyText = '还没有直播间，等待后续内容。';
  if (activeFilter === 'live') emptyText = '现在没有正在直播的房间，去「推荐」看看其他回放吧。';
  else if (activeFilter === 'game' || activeFilter === 'music' || activeFilter === 'chat') emptyText = `「${activeLabel}」分类下暂时没有直播间，换个分类看看吧。`;
  return {
    filter: activeFilter,
    filters,
    rooms,
    totalRooms,
    liveRoomCount: countOf('live'),
    demoRoomCount,
    hasAiRooms,
    isEmpty: rooms.length === 0,
    emptyText,
    sourceNote,
  };
}

/**
 * 直播间详情视图；roomId 缺省时取持久化的 selectedRoomId。
 * 房间不存在 / 未选中返回 null；内容索引越界时自动夹紧。
 */
export function buildLiveRoomViewModel(rawState: unknown, roomId?: string | null): LiveRoomDetailView | null {
  const state = normalizeLiveState(rawState);
  const id = roomId === undefined ? state.selectedRoomId : roomId ?? state.selectedRoomId;
  if (!id) return null;
  const room = state.rooms.find(item => item.id === id);
  if (!room) return null;
  const base = roomToView(room, state);
  const contentTotal = room.contents.length;
  const contentIndex = clampContentIndex(state.contentIndex[room.id] ?? 0, contentTotal);
  const current = room.contents[contentIndex] ?? null;
  return {
    ...base,
    thought: room.thought,
    contents: room.contents.map(item => ({ ...item })),
    contentIndex,
    contentTotal,
    currentContent: current ? { ...current } : null,
    counterText: contentTotal > 0 ? `${contentIndex + 1}/${contentTotal}` : '0/0',
    ranking: room.ranking.map((entry, index) => ({
      rank: index + 1,
      name: entry.name,
      initial: initialOf(entry.name),
      score: entry.score,
      scoreText: formatLiveCount(entry.score),
    })),
    barrage: room.barrage.map(item => ({ ...item })),
    superchat: room.superchat.map(item => ({ ...item })),
    superchatNewestFirst: room.superchat.slice().reverse().map(item => ({ ...item })),
    giftLog: state.giftLog
      .filter(entry => entry.roomId === room.id)
      .slice()
      .reverse()
      .map(entry => ({ ...entry })),
    isEnded: room.status === 'ended',
  };
}

/** 按 id 取归一化后的原始房间（测试 / 需要基准值时用）。 */
export function getLiveRoom(rawState: unknown, roomId: string | null | undefined): LiveRoom | null {
  if (!roomId) return null;
  const state = normalizeLiveState(rawState);
  return state.rooms.find(room => room.id === roomId) ?? null;
}

// ---------------------------------------------------------------------------
// 用户动作（纯函数：返回新状态，不修改入参）
// ---------------------------------------------------------------------------

function touch(state: LiveState, now: number): number {
  return Number.isFinite(now) ? now : Date.now();
}

function updateRoom(state: LiveState, roomId: string, updater: (room: LiveRoom) => LiveRoom, now: number): LiveState {
  const index = state.rooms.findIndex(room => room.id === roomId);
  if (index < 0) return state;
  const rooms = state.rooms.slice();
  rooms[index] = { ...updater(rooms[index]!), updatedAt: now };
  return { ...state, rooms, updatedAt: now };
}

/** 进入直播间：记录 selectedRoomId（持久化，刷新后仍停留在这个房间）。 */
export function enterLiveRoom(state: LiveState, roomId: string, now: number = Date.now()): LiveState {
  if (!state.rooms.some(room => room.id === roomId)) return state;
  return { ...state, selectedRoomId: roomId, updatedAt: touch(state, now) };
}

/** 离开直播间回到广场：清空 selectedRoomId；关注 / 点赞 / 弹幕 / 内容索引保持。 */
export function leaveLiveRoom(state: LiveState, now: number = Date.now()): LiveState {
  if (state.selectedRoomId === null) return state;
  return { ...state, selectedRoomId: null, updatedAt: touch(state, now) };
}

/** 关注 / 取消关注；关注后展示的粉丝数 = 基准值 + 1。 */
export function toggleLiveFollow(state: LiveState, roomId: string, now: number = Date.now()): LiveState {
  if (!state.rooms.some(room => room.id === roomId)) return state;
  const followed = state.followedRoomIds.includes(roomId);
  return {
    ...state,
    followedRoomIds: followed ? state.followedRoomIds.filter(id => id !== roomId) : [...state.followedRoomIds, roomId],
    updatedAt: touch(state, now),
  };
}

/** 点赞 / 取消点赞；点赞后展示的喜欢数 = 基准值 + 1。 */
export function toggleLiveLike(state: LiveState, roomId: string, now: number = Date.now()): LiveState {
  if (!state.rooms.some(room => room.id === roomId)) return state;
  const liked = state.likedRoomIds.includes(roomId);
  return {
    ...state,
    likedRoomIds: liked ? state.likedRoomIds.filter(id => id !== roomId) : [...state.likedRoomIds, roomId],
    updatedAt: touch(state, now),
  };
}

/** 下一条直播内容（循环）；没有内容时保持原状态。 */
export function nextLiveContent(state: LiveState, roomId: string, now: number = Date.now()): LiveState {
  const room = state.rooms.find(item => item.id === roomId);
  if (!room || room.contents.length === 0) return state;
  const current = clampContentIndex(state.contentIndex[roomId] ?? 0, room.contents.length);
  const next = (current + 1) % room.contents.length;
  return {
    ...state,
    contentIndex: { ...state.contentIndex, [roomId]: next },
    updatedAt: touch(state, now),
  };
}

/** 直接设置当前直播内容索引（越界夹紧）；没有内容时保持原状态。 */
export function setLiveContentIndex(state: LiveState, roomId: string, index: number, now: number = Date.now()): LiveState {
  const room = state.rooms.find(item => item.id === roomId);
  if (!room || room.contents.length === 0) return state;
  const next = clampContentIndex(index, room.contents.length);
  return {
    ...state,
    contentIndex: { ...state.contentIndex, [roomId]: next },
    updatedAt: touch(state, now),
  };
}

export interface SendLiveBarrageOptions {
  name?: string;
  now?: number;
}

/** 发送本地弹幕：空内容忽略；追加到弹幕列表末尾（最新在下），标记 mine 并持久化。 */
export function sendLiveBarrage(
  state: LiveState,
  roomId: string,
  rawText: string,
  options: SendLiveBarrageOptions = {},
): LiveState {
  if (!state.rooms.some(room => room.id === roomId)) return state;
  const text = truncateChars(lineValue(rawText), LIVE_BARRAGE_MAX);
  if (!text) return state;
  const now = touch(state, options.now ?? Date.now());
  const entry: LiveBarrageEntry = {
    id: makeLiveId('live-barrage'),
    name: lineValue(options.name) || '我',
    text,
    at: now,
    mine: true,
  };
  return updateRoom(state, roomId, room => ({
    ...room,
    barrage: [...room.barrage, entry].slice(-LIVE_BARRAGE_LIMIT),
  }), now);
}

/** 校验醒目留言输入：金额必须大于 0 且不超过上限，文字不能为空或超长。 */
export function validateLiveSuperchat(rawAmount: unknown, rawText: unknown): LiveSuperchatValidation {
  const text = lineValue(rawText);
  if (!text) return { ok: false, amount: null, text: '', error: '写一句想对主播说的话吧。' };
  if (Array.from(text).length > LIVE_SUPERCHAT_MAX) {
    return { ok: false, amount: null, text, error: `留言最多 ${LIVE_SUPERCHAT_MAX} 字。` };
  }
  if (rawAmount === undefined || rawAmount === null || String(rawAmount).trim() === '') {
    return { ok: false, amount: null, text, error: '请选择快捷金额，或输入自定义金额。' };
  }
  const amount = parseLiveAmount(rawAmount);
  if (amount === null) {
    if (typeof rawAmount === 'string' && /^\d+(?:\.\d+)?$/.test(rawAmount.trim().replace(/[¥￥,，\s]/g, ''))) {
      return { ok: false, amount: null, text, error: `金额需大于 0 且不超过 ${LIVE_SUPERCHAT_AMOUNT_MAX} 元。` };
    }
    return { ok: false, amount: null, text, error: '请输入正确的金额（大于 0 的数字）。' };
  }
  return { ok: true, amount, text, error: '' };
}

/** 发送本地醒目留言：校验失败保持原状态；成功则追加到列表末尾并标记 mine。 */
export function sendLiveSuperchat(
  state: LiveState,
  roomId: string,
  input: { amount: unknown; text: string; name?: string; anonymous?: boolean },
  now: number = Date.now(),
): LiveState {
  if (!state.rooms.some(room => room.id === roomId)) return state;
  const check = validateLiveSuperchat(input.amount, input.text);
  if (!check.ok) return state;
  const at = touch(state, now);
  const anonymous = input.anonymous === true;
  const entry: LiveSuperchatEntry = {
    id: makeLiveId('live-superchat'),
    name: anonymous ? LIVE_ANONYMOUS_NAME : lineValue(input.name) || '我',
    amount: check.amount,
    text: check.text,
    at,
    mine: true,
  };
  const next = updateRoom(state, roomId, room => ({
    ...room,
    superchat: [...room.superchat, entry].slice(-LIVE_SUPERCHAT_LIMIT),
  }), at);
  // 醒目留言金额同样计入本机贡献值（旧版贡献榜按消费累计）。
  return bumpContribution(next, roomId, check.amount, at);
}

function bumpContribution(state: LiveState, roomId: string, amount: number, now: number): LiveState {
  if (!Number.isFinite(amount) || amount <= 0) return state;
  return {
    ...state,
    contributions: {
      ...state.contributions,
      [roomId]: (state.contributions[roomId] ?? 0) + amount,
    },
    updatedAt: now,
  };
}

export interface SendLiveGiftInput {
  gift?: string;
  icon?: string;
  price?: unknown;
  anonymous?: boolean;
  name?: string;
}

export interface SendLiveGiftResult {
  state: LiveState;
  /** 送出的礼物；校验失败时为 null（state 原样返回）。 */
  gift: LiveGiftEntry | null;
  error: string;
}

/**
 * 送礼物：只记本地流水（不联网、不扣款），并把礼物币值累加进该房间的本机贡献值。
 * 礼物名从 LIVE_GIFTS 反查；未知名字用传入 price（缺失时按 0）。
 */
export function sendLiveGift(
  state: LiveState,
  roomId: string,
  input: SendLiveGiftInput,
  now: number = Date.now(),
): SendLiveGiftResult {
  if (!state.rooms.some(room => room.id === roomId)) {
    return { state, gift: null, error: '直播间不存在。' };
  }
  const rawName = lineValue(input.gift);
  const known = findLiveGift(rawName, input.icon);
  const giftName = known?.name || rawName;
  if (!giftName) return { state, gift: null, error: '请选择要送出的礼物。' };
  const price = parseLiveCount(input.price) ?? known?.price ?? 0;
  const at = touch(state, now);
  const anonymous = input.anonymous === true;
  const entry: LiveGiftEntry = {
    id: makeLiveId('live-gift'),
    roomId,
    gift: giftName,
    icon: known?.icon || (typeof input.icon === 'string' && input.icon.trim() ? Array.from(input.icon.trim()).slice(0, 4).join('') : '🎁'),
    price,
    name: anonymous ? LIVE_ANONYMOUS_NAME : lineValue(input.name) || '我',
    anonymous,
    at,
    mine: true,
  };
  const next: LiveState = {
    ...state,
    giftLog: [...state.giftLog, entry].slice(-LIVE_GIFT_LOG_LIMIT),
    updatedAt: at,
  };
  return { state: bumpContribution(next, roomId, price, at), gift: entry, error: '' };
}

/** 本机在某个房间的礼物流水（新 -> 旧）；roomId 缺省时返回全部。 */
export function listLiveGifts(state: LiveState, roomId?: string | null): LiveGiftEntry[] {
  const list = roomId ? state.giftLog.filter(entry => entry.roomId === roomId) : state.giftLog.slice();
  return list.reverse();
}

export interface LiveContributionView {
  /** 主播自己的 AI 贡献榜。 */
  ranking: LiveRankingView[];
  /** 本机在该房间的累计贡献值。 */
  mine: number;
  mineText: string;
  /** 把本机贡献并入榜单后的完整排名（含“我”这一行）。 */
  merged: LiveRankingView[];
  /** 本机是否已经进入榜单。 */
  mineRanked: boolean;
  /** 本机排名（1 起）；未上榜为 0。 */
  mineRank: number;
}

/**
 * 贡献榜视图：主播 AI 榜单 + 本机累计贡献（醒目留言 + 礼物）合并排名。
 * 本机没有贡献时 merged 与 ranking 一致，mineRanked=false。
 */
export function buildLiveContributionView(
  rawState: unknown,
  roomId: string | null | undefined,
  myName = '我',
): LiveContributionView {
  const state = normalizeLiveState(rawState);
  const id = typeof roomId === 'string' ? roomId : '';
  const room = id ? state.rooms.find(item => item.id === id) : null;
  const baseRanking = room
    ? room.ranking.map((entry, index) => ({
      rank: index + 1,
      name: entry.name,
      initial: initialOf(entry.name),
      score: entry.score,
      scoreText: formatLiveCount(entry.score),
    }))
    : [];
  const mine = id ? state.contributions[id] ?? 0 : 0;
  const selfName = lineValue(myName) || '我';
  const mergedEntries: LiveRankingEntry[] = [
    ...(room ? room.ranking : []).map(entry => ({ ...entry })),
    ...(mine > 0 ? [{ name: selfName, score: mine }] : []),
  ];
  mergedEntries.sort((left, right) => right.score - left.score || left.name.localeCompare(right.name, 'zh-CN'));
  const merged: LiveRankingView[] = mergedEntries.map((entry, index) => ({
    rank: index + 1,
    name: entry.name,
    initial: initialOf(entry.name),
    score: entry.score,
    scoreText: formatLiveCount(entry.score),
  }));
  const mineRow = mine > 0 ? merged.find(item => item.name === selfName && item.score === mine) : undefined;
  return {
    ranking: baseRanking,
    mine,
    mineText: formatLiveCount(mine),
    merged: merged.slice(0, LIVE_RANKING_LIMIT),
    mineRanked: Boolean(mineRow),
    mineRank: mineRow?.rank ?? 0,
  };
}

// ---------------------------------------------------------------------------
// AI ingest 合并（旧 liveList / live 内容块）
// ---------------------------------------------------------------------------

/** 旧 prompt 的 liveList 房间字段（已归一化，缺省为 null / 空串）。 */
interface IncomingRoomFields {
  streamer: string;
  title: string;
  desc: string;
  status: LiveRoomStatus | null;
  category: LiveRoomCategory | null;
  viewers: number | null;
  likes: number | null;
  followers: number | null;
  cover: string;
}

interface IncomingDetailFields extends IncomingRoomFields {
  thought: string;
  contents: LiveContent[];
  ranking: LiveRankingEntry[];
  barrage: LiveBarrageEntry[];
  superchat: LiveSuperchatEntry[];
  hasSignal: boolean;
}

function matchKey(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

/**
 * 旧 liveList 的 rooms / 旧 live 详情的外层结构抽取：
 * 接受数组、{rooms: [...]}、{rooms: {名称: {...}}}，以及 {liveList: {rooms}} 这类包裹。
 */
export function extractLiveRoomList(data: unknown): unknown[] {
  if (!isRecord(data)) return [];
  const readRooms = (value: unknown): unknown[] | null => {
    if (Array.isArray(value)) return value;
    if (isRecord(value)) return Object.values(value);
    return null;
  };
  const direct = readRooms(data.rooms);
  if (direct) return direct;
  for (const key of ['liveList', 'live_list', 'live_list_data', 'list', 'items', 'lives', 'roomsList']) {
    const value = data[key];
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
      const nested = readRooms(value.rooms);
      if (nested) return nested;
      const values = Object.values(value);
      if (values.length > 0 && values.every(isRecord)) return values;
    }
  }
  return [];
}

function detailMarkerKeys(): readonly string[] {
  return ['streamer', 'roomTitle', 'room_title', 'contents', 'dialogue', 'thought', 'ranking', 'barrage', 'superchat', 'roomDesc'];
}

function unwrapDetailRecord(data: UnknownRecord): UnknownRecord {
  const markers = detailMarkerKeys();
  if (markers.some(key => data[key] !== undefined)) return data;
  for (const key of ['live', 'liveRoom', 'live_room', 'liveDetail', 'live_detail', 'room']) {
    const nested = data[key];
    if (isRecord(nested) && markers.some(marker => nested[marker] !== undefined)) return nested;
  }
  return data;
}

function looksLikeLiveDetailMarkers(data: UnknownRecord): boolean {
  const source = unwrapDetailRecord(data);
  return detailMarkerKeys().some(key => {
    const value = source[key];
    return value !== undefined && value !== null && value !== '';
  });
}

/** 数据是否更像直播广场列表（有 rooms，且没有直播间详情字段）。 */
export function looksLikeLiveListData(data: unknown): boolean {
  if (!isRecord(data)) return false;
  return extractLiveRoomList(data).length > 0 && !looksLikeLiveDetailMarkers(data);
}

/** 数据是否像独立直播间详情（streamer/roomTitle/contents 等内容字段）。 */
export function looksLikeLiveDetailData(data: unknown): boolean {
  return isRecord(data) && looksLikeLiveDetailMarkers(data);
}

function readIncomingRoomFields(raw: unknown): IncomingRoomFields | null {
  if (!isRecord(raw)) return null;
  const streamer = pickString(raw, ['streamer', 'name', 'anchor', 'host']);
  const title = pickString(raw, ['roomTitle', 'room_title', 'title']);
  if (!streamer && !title) return null;
  return {
    streamer,
    title,
    desc: pickText(raw, ['roomDesc', 'room_desc', 'desc', 'description', 'intro']),
    status: parseLiveStatus(raw.status) ?? (raw.ended === true ? 'ended' : raw.ended === false ? 'live' : null),
    category: parseLiveCategory(raw.category ?? raw.type ?? raw.tab),
    viewers: parseLiveCount(firstValue(raw, ['viewers', 'viewerCount', 'viewer_count', 'online', 'watching'])),
    likes: parseLiveCount(firstValue(raw, ['likes', 'likeCount', 'like_count'])),
    followers: parseLiveCount(firstValue(raw, ['followers', 'followerCount', 'follower_count', 'fans'])),
    cover: isUsableImageUrl(firstValue(raw, ['cover', 'image', 'coverUrl', 'cover_url'])),
  };
}

function readIncomingDetail(raw: unknown, now: number, source?: AiContentSource): IncomingDetailFields | null {
  if (!isRecord(raw)) return null;
  const base = readIncomingRoomFields(raw);
  if (!base) return null;
  const contents = normalizeContents(firstValue(raw, ['contents', 'dialogue', 'dialogues', 'content']));
  const thought = pickText(raw, ['thought', 'innerThought', 'inner_thought', 'monologue']);
  const ranking = normalizeRanking(firstValue(raw, ['ranking', 'rankings', 'rank', 'contributionRanking', 'contribution_ranking']));
  const barrage = normalizeIncomingBarrage(firstValue(raw, ['barrage', 'barrages', 'danmaku']), now, source);
  const superchat = normalizeIncomingSuperchat(firstValue(raw, ['superchat', 'superchats', 'superChat', 'super_chat', 'sc']), now, source);
  const hasSignal = Boolean(base.desc)
    || contents.length > 0
    || Boolean(thought)
    || ranking.length > 0
    || barrage.length > 0
    || superchat.length > 0
    || base.viewers !== null
    || base.likes !== null
    || base.followers !== null
    || Boolean(base.cover)
    || base.status !== null
    || base.category !== null;
  if (!hasSignal) return null;
  return {
    ...base,
    thought,
    contents,
    ranking,
    barrage,
    superchat,
    hasSignal,
  };
}

/**
 * 按房间身份匹配：优先 streamer + title 精确（忽略空白 / 大小写差异）；
 * 其次 title；只有主播没有标题时，仅当该主播只对应一个房间才匹配。
 */
export function findMatchingLiveRoom(rooms: readonly LiveRoom[], streamer: string, title: string): LiveRoom | undefined {
  const s = matchKey(streamer);
  const t = matchKey(title);
  if (s && t) {
    const pair = rooms.find(room => matchKey(room.streamer) === s && matchKey(room.title) === t);
    if (pair) return pair;
  }
  if (t) {
    const sameTitle = rooms.filter(room => matchKey(room.title) === t);
    if (sameTitle.length > 0) {
      if (s) {
        const sameStreamer = sameTitle.find(room => matchKey(room.streamer) === s);
        if (sameStreamer) return sameStreamer;
      }
      return sameTitle[0];
    }
  }
  if (s && !t) {
    const sameStreamer = rooms.filter(room => matchKey(room.streamer) === s);
    if (sameStreamer.length === 1) return sameStreamer[0];
  }
  return undefined;
}

function pruneRefs(state: LiveState, rooms: LiveRoom[], now: number): LiveState {
  const ids = new Set(rooms.map(room => room.id));
  const selectedRoomId = state.selectedRoomId && ids.has(state.selectedRoomId) ? state.selectedRoomId : null;
  return {
    ...state,
    rooms,
    selectedRoomId,
    followedRoomIds: state.followedRoomIds.filter(id => ids.has(id)),
    likedRoomIds: state.likedRoomIds.filter(id => ids.has(id)),
    contentIndex: rebuildContentIndex(state.contentIndex, rooms),
    giftLog: state.giftLog.filter(entry => ids.has(entry.roomId)),
    contributions: rebuildContributions(state.contributions, ids),
    updatedAt: now,
  };
}

function createRoomFromListFields(input: IncomingRoomFields, now: number, source?: AiContentSource): LiveRoom {
  const streamer = input.streamer || '神秘主播';
  const title = input.title || '未命名直播间';
  const category = input.category ?? inferLiveCategory(title, input.desc);
  return {
    id: makeLiveId('live-room'),
    streamer,
    title,
    desc: input.desc,
    status: input.status ?? 'live',
    category,
    viewers: input.viewers ?? 0,
    likes: input.likes ?? 0,
    followers: input.followers ?? 0,
    cover: input.cover,
    coverEmoji: resolveLiveCoverEmoji(category, title),
    tone: toneForNewRoom(category, streamer, title),
    origin: 'ai',
    thought: '',
    contents: [],
    ranking: [],
    barrage: [],
    superchat: [],
    createdAt: now,
    updatedAt: now,
    ...(source ? { aiSource: source, aiCreated: true } : {}),
  };
}

function applyListFieldsToRoom(room: LiveRoom, input: IncomingRoomFields, now: number, source?: AiContentSource): LiveRoom {
  // 匹配时标题已按忽略空白 / 大小写比较过；保留原房间标题，避免仅空白差异让标题跳变。
  const title = room.title;
  const streamer = input.streamer || room.streamer;
  const category = input.category ?? room.category;
  return {
    ...room,
    streamer,
    title,
    desc: input.desc || room.desc,
    status: input.status ?? room.status,
    category,
    viewers: input.viewers ?? room.viewers,
    likes: input.likes ?? room.likes,
    followers: input.followers ?? room.followers,
    cover: input.cover || room.cover,
    coverEmoji: resolveLiveCoverEmoji(category, title),
    origin: 'ai',
    updatedAt: now,
    // 只记录来源，不改变 aiCreated：演示房间 / 无来源旧 AI 房间被就地更新时仍不算 AI 新建。
    ...(source ? { aiSource: source } : {}),
  };
}

function buildDetailRoom(input: IncomingDetailFields, now: number, source?: AiContentSource): LiveRoom {
  const streamer = input.streamer || '神秘主播';
  const title = input.title || '未命名直播间';
  const category = input.category ?? inferLiveCategory(title, input.desc);
  return {
    id: makeLiveId('live-room'),
    streamer,
    title,
    desc: input.desc,
    status: input.status ?? 'live',
    category,
    viewers: input.viewers ?? 0,
    likes: input.likes ?? 0,
    followers: input.followers ?? 0,
    cover: input.cover,
    coverEmoji: resolveLiveCoverEmoji(category, title),
    tone: toneForNewRoom(category, streamer, title),
    origin: 'ai',
    thought: input.thought,
    contents: input.contents,
    ranking: input.ranking,
    barrage: input.barrage,
    superchat: input.superchat,
    createdAt: now,
    updatedAt: now,
    // 详情独立新建的房间：房间与详情都归该来源，重生成时无本地互动则整间撤掉。
    ...(source ? { aiSource: source, aiDetailSource: source, aiCreated: true } : {}),
  };
}

/**
 * 合并旧 liveList（直播广场）：
 * - 按 streamer+title / title 匹配已有房间并更新元数据；匹配不到则新建；
 * - 新列表里的房间排在前面，旧列表中未出现的 AI 房间保留在后面；
 * - 首次收到有效 AI 列表时，未被列表命中的内置演示房间会被移除（演示数据仅作兜底）；
 * - 只更新广场元数据，不清空已有直播内容 / 弹幕 / 醒目留言；
 * - 空列表 / 全是坏项时保持原状态不变。
 */
export function mergeLiveListData(
  state: LiveState,
  data: Record<string, unknown>,
  now: number = Date.now(),
  source?: AiContentSource,
): LiveState {
  const at = Number.isFinite(now) ? now : Date.now();
  const inputs: IncomingRoomFields[] = [];
  for (const raw of extractLiveRoomList(data)) {
    const parsed = readIncomingRoomFields(raw);
    if (parsed) inputs.push(parsed);
  }
  if (inputs.length === 0) return state;

  let working = state.rooms.slice();
  const sequence: string[] = [];
  for (const input of inputs) {
    const match = findMatchingLiveRoom(working, input.streamer, input.title);
    if (match) {
      const updated = applyListFieldsToRoom(match, input, at, source);
      working = working.map(room => room.id === match.id ? updated : room);
      sequence.push(match.id);
    } else {
      const created = createRoomFromListFields(input, at, source);
      working = [...working, created];
      sequence.push(created.id);
    }
  }
  const byId = new Map(working.map(room => [room.id, room]));
  const ordered: LiveRoom[] = [];
  const placed = new Set<string>();
  for (const id of sequence) {
    if (placed.has(id)) continue;
    const room = byId.get(id);
    if (!room) continue;
    placed.add(id);
    ordered.push(room);
  }
  // 演示房间只作为初始兜底：有效的 AI 列表到达后，未命中的演示房间移除；已有 AI 房间保留。
  for (const room of working) {
    if (placed.has(room.id)) continue;
    if (room.origin === 'demo') continue;
    ordered.push(room);
  }
  const rooms = ordered.slice(0, LIVE_ROOM_LIMIT);
  return pruneRefs(state, rooms, at);
}

function buildDetailRoomFromMatch(room: LiveRoom, input: IncomingDetailFields, now: number, source?: AiContentSource): LiveRoom {
  // 同 applyListFieldsToRoom：匹配成功后保留原房间标题；主播名允许被 AI 更新。
  const title = room.title;
  const streamer = input.streamer || room.streamer;
  const category = input.category ?? room.category;
  const incomingBarrage = input.barrage.length > 0
    ? [...input.barrage, ...room.barrage.filter(item => item.mine)]
    : room.barrage;
  const incomingSuperchat = input.superchat.length > 0
    ? [...input.superchat, ...room.superchat.filter(item => item.mine)]
    : room.superchat;
  return {
    ...room,
    streamer,
    title,
    desc: input.desc || room.desc,
    // 旧 live 详情没有 status 字段；能收到详情说明这场直播在剧情里正在进行。
    status: input.status ?? 'live',
    category,
    viewers: input.viewers ?? room.viewers,
    likes: input.likes ?? room.likes,
    followers: input.followers ?? room.followers,
    cover: input.cover || room.cover,
    coverEmoji: resolveLiveCoverEmoji(category, title),
    origin: 'ai',
    thought: input.thought || room.thought,
    contents: input.contents.length > 0 ? input.contents : room.contents,
    ranking: input.ranking.length > 0 ? input.ranking : room.ranking,
    barrage: incomingBarrage.slice(-LIVE_BARRAGE_LIMIT),
    superchat: incomingSuperchat.slice(-LIVE_SUPERCHAT_LIMIT),
    updatedAt: now,
    ...(source ? { aiDetailSource: source } : {}),
  };
}

/**
 * 合并旧 live（独立直播间 / 详情）：
 * - 按 streamer+roomTitle / title 匹配已有房间，补全 desc / thought / contents / ranking / barrage / superchat；
 * - contents、ranking 若为空则保留旧值；barrage、superchat 若为空也保留旧值；
 * - 非空时替换 AI 条目但保留用户本地发送的 mine 条目；
 * - 匹配不到时新建 AI 房间并放到列表最前；
 * - 既没有可识别身份、也没有任何有效内容字段的坏数据保持原状态不变。
 */
export function mergeLiveDetailData(
  state: LiveState,
  data: Record<string, unknown>,
  now: number = Date.now(),
  source?: AiContentSource,
): LiveState {
  const at = Number.isFinite(now) ? now : Date.now();
  const detail = unwrapDetailRecord(isRecord(data) ? data : {});
  const input = readIncomingDetail(detail, at, source);
  if (!input) return state;
  const match = findMatchingLiveRoom(state.rooms, input.streamer, input.title);
  if (match) {
    const updated = buildDetailRoomFromMatch(match, input, at, source);
    const rooms = state.rooms.map(room => room.id === match.id ? updated : room);
    return pruneRefs(state, rooms, at);
  }
  const created = buildDetailRoom(input, at, source);
  const rooms = [created, ...state.rooms].slice(0, LIVE_ROOM_LIMIT);
  return pruneRefs(state, rooms, at);
}

/**
 * 同楼层重新生成 / 编辑时的直播数据对账（纯函数）：
 * 1. 详情来源匹配的房间：清空 AI 详情字段（thought / contents / ranking / barrage / superchat），
 *    barrage / superchat 只保留本地 mine 条目与来源不匹配的 AI 条目（其它楼层 / 无来源旧数据），并清掉 aiDetailSource；
 * 2. 列表 / 房间来源匹配的房间：AI 新建且没有任何本地互动（liked / followed / 自己的弹幕或 SC）→ 删除整间；
 *    有本地互动 → pin：只清来源标记保留房间；演示房间 / 无来源旧 AI 房间（无 aiCreated）只清来源不删除；
 * 3. 清理失效引用（selectedRoomId / followed / liked / contentIndex）。
 * 没有命中任何来源时原样返回同一个 state（调用方据此决定是否写回）；不改 appliedHashes；
 * 若所有房间都被删除，rooms 保持空数组（不在这里恢复演示房间）。
 */
export function resetLiveSource(state: LiveState, scope: PhoneAppSourceScope): LiveState {
  if (!state || typeof state !== 'object' || !scope || typeof scope.chatId !== 'string' || typeof scope.floor !== 'number') return state;
  const at = Date.now();
  let changed = false;
  const kept: LiveRoom[] = [];
  for (const room of state.rooms) {
    let next = room;
    if (sourceMatches(next.aiDetailSource, scope)) {
      const { aiDetailSource: _dropDetail, ...rest } = next;
      next = {
        ...rest,
        thought: '',
        contents: [],
        ranking: [],
        barrage: next.barrage.filter(item => item.mine || !sourceMatches(item.source, scope)),
        superchat: next.superchat.filter(item => item.mine || !sourceMatches(item.source, scope)),
      };
      changed = true;
    }
    if (sourceMatches(next.aiSource, scope)) {
      const hasLocalInteraction = state.likedRoomIds.includes(next.id)
        || state.followedRoomIds.includes(next.id)
        || next.barrage.some(item => item.mine)
        || next.superchat.some(item => item.mine)
        || state.giftLog.some(entry => entry.roomId === next.id)
        || (state.contributions[next.id] ?? 0) > 0;
      const { aiSource: _dropSource, ...rest } = next;
      changed = true;
      // AI 新建且无本地互动 → 删除；有本地互动 / 演示房间 / 无来源旧 AI 房间 → 清除来源标记保留房间。
      if (next.aiCreated === true && !hasLocalInteraction) continue;
      next = rest;
    }
    kept.push(next);
  }
  if (!changed) return state;
  return pruneRefs(state, kept, at);
}
