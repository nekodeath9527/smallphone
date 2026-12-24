/**
 * 动态视图模型（纯 TS，不依赖 Vue / DOM / 酒馆）。
 *
 * 数据来源：`state.modules.dynamic`（首次打开为空动态；之后由用户动作与
 * `ingestDynamic` 合并 AI 的 dynamic / dynamicHome / dyn / dynamicReply / dcm 块）。
 * 演示/测试内容只在测试显式调用 `createDemoDynamicState` 时出现，运行时不再默认播种。
 * 用户动作函数均为「旧 state → 新 state」纯函数，UI 写回并 scheduleSave。
 */
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource, PhoneAppSourceScope } from '../types';

export type DynamicViewName = 'home' | 'discover' | 'notifications' | 'profile' | 'detail';
export type DynamicMainView = 'home' | 'discover' | 'notifications' | 'profile';
export type DynamicDiscoverFilter = 'all' | 'hot' | 'following' | 'bookmarked';
/** 个人主页的页签（旧版 tabs-container：动态 / 相册 / 喜欢）。 */
export type DynamicProfileTab = 'posts' | 'photos' | 'likes';

export const DYNAMIC_SCHEMA_VERSION = 1;
export const DYNAMIC_HASH_LIMIT = 300;
export const DYNAMIC_CONTENT_MAX = 800;
export const DYNAMIC_COMMENT_MAX = 400;
export const DYNAMIC_SIGNATURE_MAX = 60;
export const DYNAMIC_IMAGE_DESC_MAX = 60;
export const DYNAMIC_MOOD_MAX = 12;
export const DYNAMIC_DEFAULT_SIGNATURE = '这个人很懒，什么都没写~';

export const DYNAMIC_IMAGE_GRADIENTS: readonly string[] = [
  'linear-gradient(135deg, #cfe4ff 0%, #e4f0ff 46%, #f8fbff 100%)',
  'linear-gradient(135deg, #ffd9e8 0%, #ffedf4 50%, #fff8fb 100%)',
  'linear-gradient(135deg, #d9e3ff 0%, #e9e0ff 50%, #ffeff8 100%)',
  'linear-gradient(135deg, #d4f1e6 0%, #ecfaf3 52%, #f9fcff 100%)',
  'linear-gradient(135deg, #ffe6cf 0%, #fff3e2 50%, #fffcf8 100%)',
];

export const DYNAMIC_BG_GRADIENTS: readonly string[] = [
  'linear-gradient(135deg, #cfe4ff 0%, #e7e1ff 52%, #ffe1ee 100%)',
  'linear-gradient(135deg, #ffdfe9 0%, #ffeff5 48%, #e8f3ff 100%)',
  'linear-gradient(135deg, #d8ecff 0%, #eef4ff 50%, #f3e6ff 100%)',
];

export const DYNAMIC_DISCOVER_FILTERS: ReadonlyArray<{ id: DynamicDiscoverFilter; label: string; hint: string }> = [
  { id: 'all', label: '全部', hint: '按时间线展示' },
  { id: 'hot', label: '热门', hint: '按点赞与讨论热度排序' },
  { id: 'following', label: '关注的人', hint: '只看你关注的发布者' },
  { id: 'bookmarked', label: '收藏', hint: '只看我收藏的动态' },
];

export const DYNAMIC_PROFILE_TABS: ReadonlyArray<{ id: DynamicProfileTab; label: string; icon: string }> = [
  { id: 'posts', label: '动态', icon: '▦' },
  { id: 'photos', label: '相册', icon: '🖼️' },
  { id: 'likes', label: '喜欢', icon: '❤️' },
];

export interface DynamicReplyRef {
  name: string;
  time?: string;
}

export interface DynamicComment {
  id: string;
  name: string;
  time: string;
  c: string;
  reply?: DynamicReplyRef | null;
  isOwn?: boolean;
  /** AI 来源凭证（只由 ingest 依据上下文写入）；本地评论没有 source。 */
  source?: AiContentSource;
  createdAt: number;
}

export interface DynamicPost {
  id: string;
  name: string;
  content: string;
  imageUrl: string;
  imageDesc: string;
  imagePrompt: string;
  imagePlaceholder: boolean;
  mood: string;
  likes: number;
  shares: number;
  commentCount: number;
  comments: DynamicComment[];
  isOwn: boolean;
  /** AI 来源凭证（只由 ingest 依据上下文写入）；本地帖 / 已 pin 的帖子没有 source。 */
  source?: AiContentSource;
  isHistory?: boolean;
  time: string;
  date: string;
  createdAt: number;
  updatedAt: number;
}

export interface DynamicProfile {
  name: string;
  signature: string;
  bio?: string;
  email?: string;
  avatar?: string;
  dynamicBg?: string;
  following: number;
  followers: number;
  likes: number;
  postIds: string[];
  createdAt: number;
  updatedAt: number;
}

export type DynamicNotificationKind = 'comment' | 'like' | 'follow' | 'mention' | 'system';

export interface DynamicNotification {
  id: string;
  kind: DynamicNotificationKind;
  from: string;
  postId?: string;
  text: string;
  createdAt: number;
  read: boolean;
  /** 由 AI 评论产生的通知带来源凭证，楼层重生成对账时按来源清理。 */
  source?: AiContentSource;
}

export interface DynamicState {
  schemaVersion: 1;
  feedOrder: string[];
  posts: Record<string, DynamicPost>;
  profiles: Record<string, DynamicProfile>;
  likedPostIds: string[];
  /** 我转发过的动态 id（旧版 ↻ 只在内存 Map 里切换，新版持久化）。 */
  sharedPostIds?: string[];
  /** 我收藏的动态 id（旧版 🔖 只弹「已收藏」toast，不落盘）。 */
  bookmarkedPostIds?: string[];
  followedNames: string[];
  notifications: DynamicNotification[];
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface DynamicCommentNode {
  comment: DynamicComment;
  floor: number | null;
  depth: number;
  replyToName: string;
  children: DynamicCommentNode[];
}

export interface DynamicPostPreviewComment {
  id: string;
  name: string;
  time: string;
  c: string;
  replyToName: string;
  isOwn: boolean;
}

export interface DynamicPostView {
  post: DynamicPost;
  liked: boolean;
  shared: boolean;
  bookmarked: boolean;
  likeCount: number;
  shareCount: number;
  commentCount: number;
  timeLabel: string;
  authorInitial: string;
  authorSignature: string;
  authorAvatar: string;
  previewComments: DynamicPostPreviewComment[];
  imageGradient: string;
  hasImageBlock: boolean;
}

export interface DynamicCommentRow {
  node: DynamicCommentNode;
  index: number;
  key: string;
  depth: number;
  root: boolean;
}

export interface DynamicDetailView {
  post: DynamicPostView;
  comments: DynamicCommentRow[];
  commentCount: number;
  isOwn: boolean;
  /** 历史动态（旧版 isHistory）：只读，评论入口要禁用并提示。 */
  readOnly: boolean;
}

export interface DynamicFeedViewModel {
  posts: DynamicPostView[];
  total: number;
  empty: boolean;
}

export interface DynamicDiscoverViewModel {
  filter: DynamicDiscoverFilter;
  query: string;
  posts: DynamicPostView[];
  total: number;
  empty: boolean;
}

export interface DynamicNotificationView extends DynamicNotification {
  timeLabel: string;
  fromInitial: string;
}

export interface DynamicNotificationsViewModel {
  items: DynamicNotificationView[];
  unread: number;
  total: number;
  empty: boolean;
}

export interface DynamicProfileView {
  name: string;
  isSelf: boolean;
  isFollowing: boolean;
  canFollow: boolean;
  /** 该网名是否在角色卡联系人里（旧版「私信」只弹 toast；新版能真的跳会话）。 */
  isContact: boolean;
  signature: string;
  email: string;
  avatarUrl: string;
  authorInitial: string;
  /** 可直接绑定到 CSS background-image 的值（旧 dynamicBg 图片/渐变，或兜底渐变）。 */
  bgStyle: string;
  following: number;
  followers: number;
  likes: number;
  posts: DynamicPostView[];
  /** 相册页签：动态里所有带配图的帖（真实图片优先，其次配图描述占位）。 */
  photos: DynamicPostView[];
  /** 喜欢页签：我点赞过的动态。 */
  liked: DynamicPostView[];
  postCount: number;
  photoCount: number;
  likedCount: number;
}

export type DynamicActionResult =
  | { ok: true; state: DynamicState; post?: DynamicPost; comment?: DynamicComment; commentId?: string; profile?: DynamicProfile }
  | { ok: false; error: string; field?: 'content' | 'imageUrl' | 'imageDesc' | 'mood' | 'signature' | 'counts' };

export interface DynamicPublishInput {
  content?: unknown;
  imageUrl?: unknown;
  imageDesc?: unknown;
  mood?: unknown;
}

/**
 * 兼容旧版动作名：`toggleDynamicShare` / `DynamicShareInput`。
 * 旧版 🔖 收藏只是 toast，不落盘；新版收藏并入「喜欢」页签（like），不再单列字段。
 */
export interface DynamicShareInput {
  postId?: unknown;
}

export interface DynamicCommentInput {
  content?: unknown;
  name?: unknown;
  time?: unknown;
  replyTo?: { name?: unknown; time?: unknown } | null;
}

export interface DynamicNotificationInput {
  kind?: DynamicNotificationKind;
  from?: unknown;
  postId?: string;
  text?: unknown;
  createdAt?: number;
  read?: boolean;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function toInt(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').trim());
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/**
 * 读取持久状态里的 AI 来源凭证。AI payload 自带的 source 由 ingest 覆盖，不会直接采信。
 * 形状不合法时忽略（旧数据 / 被污染的 source 都当作无来源数据，保守保留）。
 */
export function readAiContentSource(value: unknown): AiContentSource | undefined {
  if (!isRecord(value)) return undefined;
  if (typeof value.chatId !== 'string' || typeof value.blockHash !== 'string') return undefined;
  const floor = value.floor;
  if (floor !== null && (typeof floor !== 'number' || !Number.isFinite(floor))) return undefined;
  return { chatId: value.chatId, floor: floor === null ? null : Math.floor(floor), blockHash: value.blockHash };
}

/** source 是否属于同一聊天 + 同一楼层（忽略 blockHash）。 */
export function isDynamicSourceInScope(
  source: AiContentSource | undefined,
  scope: Pick<PhoneAppSourceScope, 'chatId' | 'floor'>,
): boolean {
  return Boolean(source) && source!.chatId === scope.chatId && source!.floor === scope.floor;
}

function cleanName(value: unknown): string {
  return text(value).replace(/^@+/, '').trim().slice(0, 24);
}

function nameKey(value: unknown): string {
  return cleanName(value).toLowerCase();
}

function validKeyId(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,80}$/.test(value);
}

export function formatDynamicClock(ms: number = Date.now()): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDynamicDate(ms: number = Date.now()): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 相对时间：刚刚 / N分钟前 / N小时前 / 昨天 / M月D日。 */
export function formatDynamicRelative(createdAt: number, now: number = Date.now()): string {
  const start = Number.isFinite(createdAt) ? createdAt : now;
  const diff = Math.max(0, now - start);
  if (diff < 60_000) return '刚刚';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}小时前`;
  if (diff < 172_800_000) return '昨天';
  const d = new Date(start);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function normalizeDynamicTime(value: unknown): string {
  const raw = text(value);
  if (!raw) return '';
  const match = raw.match(/(\d{1,2})\s*[:：]\s*(\d{1,2})/);
  if (match) {
    const hour = Math.min(23, Number(match[1]));
    const minute = Math.min(59, Number(match[2]));
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
  return raw.slice(0, 16);
}

function minutesOfTime(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return Number.isFinite(minutes) ? minutes : null;
}

function randomToken(): string {
  try {
    const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
      return cryptoObj.randomUUID().replace(/-/g, '').slice(0, 14);
    }
  } catch {
    // fallthrough
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
}

export function createDynamicId(prefix = 'dyn'): string {
  return `${prefix}-${randomToken()}`;
}

export function initialOf(name: string): string {
  return Array.from(String(name || '').trim())[0] || '匿';
}

/**
 * 旧版统计数字格式化（`E` 函数）：≥10000 → `1.2w`，≥1000 → `1.2k`，其余原样。
 * 论坛/直播也在用同一套；这里只服务动态主页的 关注/粉丝/获赞。
 */
export function formatDynamicCount(value: unknown): string {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').trim());
  const safe = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  if (safe >= 10000) return `${(safe / 10000).toFixed(1)}w`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1)}k`;
  return String(safe);
}

export function normalizeProfileTab(value: unknown): DynamicProfileTab {
  const raw = text(value).toLowerCase();
  if (raw === 'photos' || raw === 'likes') return raw;
  return 'posts';
}

function gradientIndex(seed: string, length: number): number {
  const numeric = Number.parseInt(stableContentHash(seed || 'smallphone'), 16);
  return (Number.isFinite(numeric) ? numeric : 0) % Math.max(1, length);
}

export function dynamicImageGradient(seed: string): string {
  return DYNAMIC_IMAGE_GRADIENTS[gradientIndex(seed, DYNAMIC_IMAGE_GRADIENTS.length)]!;
}

/** 只接受 http(s) 链接或 data:image 图片；其它（空、javascript:、相对路径）返回 ''。 */
export function validDynamicImageUrl(value: unknown): string {
  const raw = text(value);
  if (!raw) return '';
  if (/^https?:\/\/[^\s]+$/i.test(raw)) return raw;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(raw)) return raw;
  return '';
}

export function isValidDynamicImageUrl(value: unknown): boolean {
  const raw = text(value);
  return raw === '' || validDynamicImageUrl(raw) !== '';
}

const GRADIENT_RE = /^(?:linear|radial)-gradient\([#a-zA-Z0-9(),.%\s-]+\)$/;

/**
 * 解析主页背景 `dynamicBg`：
 * - http(s)/data:image → url("…")（引号包裹 + 过滤引号换行）；
 * - 安全的 linear-gradient(...) → 原样；
 * - 空/非法 → 按名字生成浅蓝/浅粉渐变兜底。
 */
export function dynamicBgStyle(value: unknown, seed: string = ''): { backgroundImage: string; custom: boolean } {
  const raw = text(value);
  if (raw) {
    const url = validDynamicImageUrl(raw);
    if (url) {
      const safe = url.replace(/["'\\\r\n]/g, '');
      return { backgroundImage: `url("${safe}")`, custom: true };
    }
    if (GRADIENT_RE.test(raw)) {
      return { backgroundImage: raw, custom: true };
    }
  }
  return { backgroundImage: DYNAMIC_BG_GRADIENTS[gradientIndex(seed, DYNAMIC_BG_GRADIENTS.length)]!, custom: false };
}

// ---------------------------------------------------------------------------
// 评论解析 / 合并
// ---------------------------------------------------------------------------

function readReply(value: unknown): DynamicReplyRef | undefined {
  if (typeof value === 'string') {
    const name = cleanName(value);
    return name ? { name } : undefined;
  }
  const record = isRecord(value) ? value : null;
  if (!record) return undefined;
  const name = cleanName(record.name ?? record.author ?? record.user ?? record.nickname ?? record.to);
  if (!name) return undefined;
  const time = normalizeDynamicTime(record.time ?? record.t ?? record.date);
  return time ? { name, time } : { name };
}

interface CommentFields {
  name: string;
  time: string;
  c: string;
  reply?: DynamicReplyRef;
  source?: AiContentSource;
}

function readDynamicCommentFields(raw: unknown): CommentFields | null {
  if (typeof raw === 'string') {
    const c = raw.trim();
    return c ? { name: '匿名', time: '', c } : null;
  }
  if (!isRecord(raw)) return null;
  let c = text(raw.c ?? raw.content ?? raw.text ?? raw.comment ?? raw.body);
  if (!c) return null;
  const name = cleanName(raw.name ?? raw.author ?? raw.user ?? raw.nickname ?? raw.sender) || '匿名';
  const time = normalizeDynamicTime(raw.time ?? raw.t ?? raw.date ?? raw.publishedAt);
  let reply = readReply(raw.reply ?? raw.replyTo ?? raw.reply_to);
  if (!reply) {
    const match = c.match(/^(?:回复\s*@?\s*|@)([^：:\s，,]+)\s*[：:，,\s]\s*/);
    if (match && match[1]) {
      const target = cleanName(match[1]);
      const rest = c.slice(match[0].length).trim();
      if (target && rest) {
        reply = { name: target };
        c = rest;
      }
    }
  }
  const source = readAiContentSource(raw.source);
  return { name, time, c, reply, ...(source ? { source } : {}) };
}

export interface ExtractDynamicCommentsOptions {
  createdAt?: number;
  isOwn?: boolean;
  preserveOwn?: boolean;
  preserveIds?: boolean;
}

/**
 * 评论统一成扁平数组：支持 name/author/user/nickname、time/t/date、c/content/text/comment/body、
 * reply/replyTo/reply_to；replies/children 嵌套会平铺并补 reply；旧式 “@某人：内容” 前缀自动成回复。
 */
export function extractDynamicComments(value: unknown, options: ExtractDynamicCommentsOptions = {}): DynamicComment[] {
  const createdAt = options.createdAt ?? Date.now();
  const out: DynamicComment[] = [];
  const seen = new Set<string>();

  function visit(raw: unknown, parentReply?: DynamicReplyRef): void {
    const rawRecord = isRecord(raw) ? raw : null;
    const fields = readDynamicCommentFields(raw);
    if (!fields) return;
    if (!fields.reply && parentReply) {
      fields.reply = parentReply.time ? { name: parentReply.name, time: parentReply.time } : { name: parentReply.name };
    }
    const key = dynamicCommentMergeKey(fields.name, fields.time, fields.c, fields.reply);
    if (seen.has(key)) return;
    seen.add(key);
    const rawId = rawRecord ? text(rawRecord.id) : '';
    const id = options.preserveIds && validKeyId(rawId)
      ? rawId
      : `dyn-c-${stableContentHash(key).slice(0, 12)}`;
    const rawCreatedAt = rawRecord?.createdAt;
    const own = options.preserveOwn
      ? rawRecord?.isOwn === true || rawRecord?.isMyPost === true
      : options.isOwn === true;
    const commentCreatedAt = typeof rawCreatedAt === 'number' && Number.isFinite(rawCreatedAt) ? rawCreatedAt : createdAt;
    const comment: DynamicComment = {
      id,
      name: fields.name,
      time: fields.time,
      c: fields.c,
      createdAt: commentCreatedAt,
    };
    if (fields.reply) comment.reply = fields.reply;
    if (own) comment.isOwn = true;
    if (fields.source) comment.source = fields.source;
    out.push(comment);
    const nested = rawRecord ? (Array.isArray(rawRecord.replies) ? rawRecord.replies : Array.isArray(rawRecord.children) ? rawRecord.children : null) : null;
    if (nested) {
      const childParent: DynamicReplyRef = fields.time ? { name: fields.name, time: fields.time } : { name: fields.name };
      for (const child of nested) visit(child, childParent);
    }
  }

  if (Array.isArray(value)) {
    for (const item of value) visit(item);
  } else if (value !== undefined && value !== null) {
    visit(value);
  }
  return out;
}

export function dynamicCommentMergeKey(name: string, time: string, c: string, reply?: DynamicReplyRef | null): string {
  return `${name}|${time}|${c}|${reply?.name ?? ''}|${reply?.time ?? ''}`;
}

function commentFieldKey(comment: DynamicComment): string {
  return dynamicCommentMergeKey(comment.name, comment.time, comment.c, comment.reply);
}

export function mergeDynamicComments(existing: DynamicComment[], incoming: DynamicComment[]): DynamicComment[] {
  const merged = existing.slice();
  const seen = new Set(merged.map(commentFieldKey));
  for (const comment of incoming) {
    const key = commentFieldKey(comment);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(comment);
  }
  return merged;
}

// ---------------------------------------------------------------------------
// 帖子 / 主页归一化
// ---------------------------------------------------------------------------

export interface NormalizeDynamicPostOptions {
  nameFallback?: string;
  now?: number;
  isOwn?: boolean;
}

function readImageFields(raw: UnknownRecord): { imageUrl: string; imageDesc: string; imagePrompt: string; imagePlaceholder: boolean } {
  const imageRaw = raw.image;
  let urlCandidate = text(raw.imageUrl ?? raw.image_url);
  let descCandidate = text(raw.imageDesc ?? raw.imageDescription ?? raw.image_desc ?? raw.imageDescText);
  let promptCandidate = text(raw.imagePrompt ?? raw.image_prompt ?? raw.prompt);
  if (typeof imageRaw === 'string') {
    const trimmed = imageRaw.trim();
    if (trimmed) {
      if (validDynamicImageUrl(trimmed)) {
        if (!urlCandidate) urlCandidate = trimmed;
      } else if (!descCandidate) {
        descCandidate = trimmed;
      }
    }
  } else if (isRecord(imageRaw)) {
    const nestedUrl = text(imageRaw.url ?? imageRaw.src ?? imageRaw.imageUrl ?? imageRaw.image_url);
    if (nestedUrl && !urlCandidate) urlCandidate = nestedUrl;
    const nestedDesc = text(imageRaw.desc ?? imageRaw.description ?? imageRaw.alt ?? imageRaw.caption ?? imageRaw.content ?? imageRaw.text);
    if (nestedDesc && !descCandidate) descCandidate = nestedDesc;
    const nestedPrompt = text(imageRaw.prompt);
    if (nestedPrompt && !promptCandidate) promptCandidate = nestedPrompt;
  }
  const imageUrl = validDynamicImageUrl(urlCandidate);
  const imageDesc = descCandidate.slice(0, DYNAMIC_IMAGE_DESC_MAX);
  const imagePrompt = promptCandidate.slice(0, 160);
  const imagePlaceholder = raw.imagePlaceholder === true || Boolean(!imageUrl && (imageDesc || imagePrompt));
  return { imageUrl, imageDesc, imagePrompt, imagePlaceholder };
}

export function normalizeDynamicPost(raw: unknown, options: NormalizeDynamicPostOptions = {}): DynamicPost | null {
  if (!isRecord(raw)) return null;
  const content = text(raw.content ?? raw.c ?? raw.text ?? raw.body ?? raw.postContent);
  if (!content) return null;
  const now = options.now ?? Date.now();
  const name = cleanName(raw.name ?? raw.author ?? raw.user ?? raw.nickname ?? raw.screenName) || cleanName(options.nameFallback) || '匿名';
  const image = readImageFields(raw);
  const comments = extractDynamicComments(raw.comments ?? raw.commentList, { createdAt: now });
  const numericLegacyComments = typeof raw.comments === 'number' ? raw.comments : 0;
  const commentCount = Math.max(comments.length, toInt(raw.commentCount), toInt(numericLegacyComments));
  const rawId = text(raw.id);
  const seed = `${nameKey(name)}|${content.replace(/\s+/g, ' ').trim().toLowerCase()}`;
  const id = validKeyId(rawId) ? rawId : `dyn-ai-${stableContentHash(seed).slice(0, 12)}`;
  const createdAtRaw = raw.createdAt;
  const createdAt = typeof createdAtRaw === 'number' && Number.isFinite(createdAtRaw) ? createdAtRaw : now;
  const source = readAiContentSource(raw.source);
  return {
    id,
    name,
    content,
    imageUrl: image.imageUrl,
    imageDesc: image.imageDesc,
    imagePrompt: image.imagePrompt,
    imagePlaceholder: image.imagePlaceholder || raw.isOwn === true || raw.isMyPost === true,
    mood: text(raw.mood ?? raw.feeling ?? raw.moodText).slice(0, DYNAMIC_MOOD_MAX),
    likes: toInt(raw.likes),
    shares: toInt(raw.shares ?? raw.shares_count),
    commentCount,
    comments,
    isOwn: raw.isOwn === true || raw.isMyPost === true || options.isOwn === true,
    ...(source ? { source } : {}),
    isHistory: raw.isHistory === true,
    time: normalizeDynamicTime(raw.time ?? raw.t),
    date: text(raw.date ?? raw.publishedAt).slice(0, 24),
    createdAt,
    updatedAt: now,
  };
}

export function postMatchContentKey(content: string): string {
  return content.replace(/\s+/g, ' ').trim().toLowerCase();
}

export function dynamicPostKey(name: string, content: string): string {
  return `${nameKey(name)}|${postMatchContentKey(content)}`;
}

/**
 * 合并帖子数据：
 * - 本地动态（isOwn 且无 source）：正文/配图不被 AI 覆盖，只合并评论与计数；
 * - 带 source 的 AI 动态即使 isOwn 为 true（作者就是当前用户），也按 AI 帖合并（来源凭证优先于 isOwn）；
 * - 普通动态：同 key 时保留较长正文，配图优先有 URL/描述的一方；评论并集、计数单调递增。
 */
export function mergeDynamicPostData(
  existing: DynamicPost,
  incoming: DynamicPost,
  now: number,
  options: { preferContent?: boolean } = {},
): DynamicPost {
  const comments = mergeDynamicComments(existing.comments, incoming.comments);
  const existingIsLocal = existing.isOwn === true && !existing.source;
  if (existingIsLocal) {
    return {
      ...existing,
      comments,
      commentCount: Math.max(existing.commentCount, incoming.commentCount, comments.length),
      likes: Math.max(existing.likes, incoming.likes),
      shares: Math.max(existing.shares, incoming.shares),
      updatedAt: now,
    };
  }
  const useIncomingContent = options.preferContent || incoming.content.length >= existing.content.length;
  const useIncomingImage = Boolean(incoming.imageUrl || incoming.imageDesc || incoming.imagePrompt);
  const source = incoming.source ?? existing.source;
  return {
    ...existing,
    content: incoming.content && useIncomingContent ? incoming.content : existing.content,
    imageUrl: incoming.imageUrl || existing.imageUrl,
    imageDesc: incoming.imageDesc || existing.imageDesc,
    imagePrompt: incoming.imagePrompt || existing.imagePrompt,
    imagePlaceholder: existing.imagePlaceholder || incoming.imagePlaceholder,
    mood: incoming.mood || existing.mood,
    likes: Math.max(existing.likes, incoming.likes),
    shares: Math.max(existing.shares, incoming.shares),
    comments,
    commentCount: Math.max(existing.commentCount, incoming.commentCount, comments.length),
    isOwn: existing.isOwn || incoming.isOwn,
    ...(source ? { source } : {}),
    time: incoming.time || existing.time,
    date: incoming.date || existing.date,
    updatedAt: now,
    ...(useIncomingImage ? {} : {}),
  };
}

export function createDynamicStateEmpty(now: number = Date.now()): DynamicState {
  return {
    schemaVersion: DYNAMIC_SCHEMA_VERSION,
    feedOrder: [],
    posts: {},
    profiles: {},
    likedPostIds: [],
    sharedPostIds: [],
    bookmarkedPostIds: [],
    followedNames: [],
    notifications: [],
    appliedHashes: [],
    createdAt: now,
    updatedAt: now,
  };
}

export interface DynamicSourceResetResult {
  state: DynamicState;
  changed: boolean;
  /** 被整帖删除的 AI 帖子 id。 */
  removedPostIds: string[];
  /** 带 source 但被本地点赞/本地评论 pin 保留（只清除 source）的帖子 id。 */
  pinnedPostIds: string[];
}

/**
 * 0.2.1 同层重生成对账（纯函数）：
 * - 带 source 且 chatId+floor 匹配的 AI 动态：无本地互动则整帖删除；被本地点赞（likedPostIds）
 *   或有本地评论（isOwn）则 pin：清除 source 保留帖子；
 * - 所有动态中 source 匹配的 AI 评论删除（保留 isOwn 本地评论），并修正 commentCount；
 * - 清理 feedOrder、profiles[].postIds、likedPostIds 中属于被删帖的引用（pin 的保留）；
 * - notifications：source 匹配的 AI 通知删除，postId 指向被删帖的通知也删除；
 * - 无 source 的旧数据、本地帖 / 本地评论 / 本地点赞 / followedNames / 主页资料保留
 *   （AI 曾覆写的 profile 字段本次不回退，属于已知边界）。
 * 不处理 appliedHashes / processed（由共享捕获器统一处理）。
 */
export function resetDynamicSourceState(
  state: DynamicState,
  scope: Pick<PhoneAppSourceScope, 'chatId' | 'floor'>,
  now: number = Date.now(),
): DynamicSourceResetResult {
  const posts: Record<string, DynamicPost> = {};
  const removedPostIds: string[] = [];
  const pinnedPostIds: string[] = [];
  let changed = false;

  for (const [id, post] of Object.entries(state.posts)) {
    const postInScope = isDynamicSourceInScope(post.source, scope);
    if (postInScope) {
      const gotLocalInteraction = state.likedPostIds.includes(id) || post.comments.some(comment => comment.isOwn === true);
      if (!gotLocalInteraction) {
        removedPostIds.push(id);
        changed = true;
        continue;
      }
      pinnedPostIds.push(id);
    }
    const comments = post.comments.filter(comment => comment.isOwn === true || !isDynamicSourceInScope(comment.source, scope));
    const commentsChanged = comments.length !== post.comments.length;
    if (!postInScope && !commentsChanged) {
      posts[id] = post;
      continue;
    }
    const nextPost: DynamicPost = { ...post };
    if (postInScope) delete nextPost.source;
    nextPost.comments = comments;
    nextPost.commentCount = comments.length;
    nextPost.updatedAt = now;
    posts[id] = nextPost;
    changed = true;
  }

  if (!changed) return { state, changed: false, removedPostIds: [], pinnedPostIds: [] };

  const removed = new Set(removedPostIds);
  const feedOrder = state.feedOrder.filter(id => !removed.has(id));
  const profiles: Record<string, DynamicProfile> = {};
  for (const [key, profile] of Object.entries(state.profiles)) {
    const postIds = profile.postIds.filter(id => !removed.has(id));
    profiles[key] = postIds.length !== profile.postIds.length ? { ...profile, postIds } : profile;
  }
  const likedPostIds = state.likedPostIds.filter(id => !removed.has(id));
  const sharedPostIds = (state.sharedPostIds ?? []).filter(id => !removed.has(id));
  const bookmarkedPostIds = (state.bookmarkedPostIds ?? []).filter(id => !removed.has(id));
  const notifications = state.notifications.filter(item =>
    !isDynamicSourceInScope(item.source, scope)
    && !(item.postId !== undefined && removed.has(item.postId)),
  );
  return {
    state: {
      ...state,
      feedOrder,
      posts,
      profiles,
      likedPostIds,
      sharedPostIds,
      bookmarkedPostIds,
      notifications,
      updatedAt: now,
    },
    changed: true,
    removedPostIds,
    pinnedPostIds,
  };
}

function emptyProfile(name: string, now: number): DynamicProfile {
  return {
    name,
    signature: '',
    following: 0,
    followers: 0,
    likes: 0,
    postIds: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function findProfileRaw(state: DynamicState, name: string): DynamicProfile | undefined {
  const direct = state.profiles[name];
  if (direct) return direct;
  const target = nameKey(name);
  if (!target) return undefined;
  return Object.values(state.profiles).find(profile => nameKey(profile.name) === target);
}

export function findPostByKeyInState(state: DynamicState, name: string, content: string, excludeId?: string): DynamicPost | undefined {
  const key = dynamicPostKey(name, content);
  return Object.values(state.posts).find(post => post.id !== excludeId && dynamicPostKey(post.name, post.content) === key);
}

export function findPostByAuthorAndMaybeContent(state: DynamicState, author: string, content: string, postId?: string): DynamicPost | undefined {
  if (postId && state.posts[postId]) return state.posts[postId];
  const authorKey = nameKey(author);
  const all = Object.values(state.posts);
  const targets = authorKey ? all.filter(post => nameKey(post.name) === authorKey) : all;
  if (content) {
    const key = postMatchContentKey(content);
    const exact = targets.find(post => postMatchContentKey(post.content) === key);
    if (exact) return exact;
  }
  if (targets.length === 0) return undefined;
  // 按 createdAt 取最新（同一自然键内容已精确匹配的优先）。
  return targets.slice().sort((a, b) => b.createdAt - a.createdAt)[0];
}

export function ensureProfileInState(state: DynamicState, name: string, now: number): DynamicProfile {
  const existing = findProfileRaw(state, name);
  if (existing) return existing;
  const created = emptyProfile(name, now);
  state.profiles[name] = created;
  return created;
}

// ---------------------------------------------------------------------------
// 初始演示数据
// ---------------------------------------------------------------------------

/**
 * 测试用演示夹具（仅供测试显式调用；运行时默认不再播种）。
 * 使用 `dyn-fixture-*` / `dyn-c-fixture-*` / `dyn-notif-fixture-*` id，因此不会被“旧演示清理”剔除；
 * 旧版 `dyn-demo-*` 持久化数据会被 normalize 清掉。
 * 参考旧截图 94 / 96 和“二中”校园设定自行改写。
 * 包含：5 条动态、1 条本人动态、多角色主页、2 条未读通知（评论/点赞）和 1 条已读关注通知。
 */
export function createDemoDynamicState(userName: string = '我', now: number = Date.now()): DynamicState {
  const state = createDynamicStateEmpty(now);
  const me = cleanName(userName) || '我';
  const clock = formatDynamicClock(now);
  const profileSeeds: Array<{ name: string; signature: string; following: number; followers: number; likes: number; dynamicBg?: string; email?: string }> = [
    { name: me, signature: '把普通日子过成闪光的小碎片。', following: 32, followers: 58, likes: 412, dynamicBg: 'linear-gradient(135deg, #cfe4ff 0%, #e7e1ff 52%, #ffe1ee 100%)' },
    { name: '月月', signature: '收集晚霞和猫。', following: 32, followers: 58, likes: 412, dynamicBg: 'linear-gradient(135deg, #ffdfe9 0%, #ffeff5 48%, #e8f3ff 100%)' },
    { name: '青', signature: '向海，也向风。', following: 24, followers: 36, likes: 128 },
    { name: '小满', signature: '今天也要好好吃饭。', following: 18, followers: 27, likes: 96 },
    { name: '张鹏', signature: '篮球场常驻。', following: 20, followers: 22, likes: 64 },
    { name: '林青', signature: '慢慢来，比较快。', following: 19, followers: 31, likes: 88 },
  ];
  for (const seed of profileSeeds) {
    const profile: DynamicProfile = {
      name: seed.name,
      signature: seed.signature,
      bio: seed.signature,
      email: `${seed.name}@school.example`,
      following: seed.following,
      followers: seed.followers,
      likes: seed.likes,
      postIds: [],
      createdAt: now,
      updatedAt: now,
    };
    if (seed.dynamicBg) profile.dynamicBg = seed.dynamicBg;
    state.profiles[seed.name] = profile;
  }

  const postSeeds: Array<{ raw: UnknownRecord; minutesAgo: number }> = [
    {
      minutesAgo: 0.5,
      raw: {
        id: 'dyn-fixture-sunset', name: '月月', content: '晚自习的空档看到了橘粉色的晚霞，今天也辛苦啦。',
        imageDesc: '窗外橘粉色的晚霞', mood: '治愈', likes: 18, shares: 2, time: '',
        comments: [
          { name: '张鹏', time: clock, c: '好漂亮！' },
          { name: '小满', time: clock, c: '橘粉色也太治愈了。' },
          { name: '月月', time: clock, c: '下次一起看。', reply: { name: '张鹏', time: clock } },
        ],
      },
    },
    {
      minutesAgo: 25,
      raw: {
        id: 'dyn-fixture-walk', name: '青', content: '下课后去操场走了两圈，风里已经有一点桂花味了。',
        imageDesc: '傍晚的操场跑道', mood: '松弛', likes: 12, shares: 1, time: '',
        comments: [{ name: '月月', time: clock, c: '秋天的感觉来了。' }],
      },
    },
    {
      minutesAgo: 50,
      raw: {
        id: 'dyn-fixture-latte', name: '小满', content: '新出的海盐焦糖拿铁还不错，推荐给需要续命的同学。',
        imageDesc: '海盐焦糖拿铁', mood: '甜', likes: 9, shares: 0, time: '',
        comments: [
          { name: '林青', time: clock, c: '明天试试。' },
          { name: '小满', time: clock, c: '记得少冰。', reply: { name: '林青', time: clock } },
        ],
      },
    },
    {
      minutesAgo: 95,
      raw: {
        id: 'dyn-fixture-own', name: me, isMyPost: true, content: '把周末计划写下来之后，突然觉得这一周也没那么难熬了。',
        imageDesc: '手账本上的周末计划', mood: '元气', likes: 6, shares: 0, time: '',
        comments: [
          { name: '林青', time: clock, c: '加油，周末见！' },
          { name: '月月', time: clock, c: '一起呀～' },
        ],
      },
    },
    {
      minutesAgo: 26 * 60,
      raw: {
        id: 'dyn-fixture-hoop', name: '张鹏', content: '今天篮球赛最后一个三分绝杀，全场都沸腾了！',
        imageDesc: '傍晚的篮球场', mood: '热血', likes: 21, shares: 3, time: '',
        comments: [
          { name: '月月', time: clock, c: '太帅了！' },
          { name: '小满', time: clock, c: '嗓子都喊哑了。' },
        ],
      },
    },
  ];

  for (const seed of postSeeds) {
    const createdAt = now - Math.round(seed.minutesAgo * 60_000);
    const raw: UnknownRecord = { ...seed.raw, createdAt };
    const post = normalizeDynamicPost(raw, { now, nameFallback: me, isOwn: raw.isMyPost === true || raw.isOwn === true });
    if (!post) continue;
    post.imagePlaceholder = !post.imageUrl;
    state.posts[post.id] = post;
    state.feedOrder.push(post.id);
    const profile = ensureProfileInState(state, post.name, now);
    if (!profile.postIds.includes(post.id)) profile.postIds.push(post.id);
  }

  const ownId = state.feedOrder.find(id => state.posts[id]?.isOwn) ?? '';
  const ownPost = ownId ? state.posts[ownId] : undefined;
  if (ownPost) {
    ownPost.comments = [
      { id: 'dyn-c-fixture-1', name: '林青', time: clock, c: '加油，周末见！', createdAt: now - 6 * 60_000 },
      { id: 'dyn-c-fixture-2', name: '月月', time: clock, c: '一起呀～', createdAt: now - 5 * 60_000 },
      { id: 'dyn-c-fixture-3', name: '小满', time: clock, c: '好充实的样子！', createdAt: now - 4 * 60_000 },
    ];
    ownPost.commentCount = ownPost.comments.length;
    state.notifications = [
      { id: 'dyn-notif-fixture-1', kind: 'comment', from: '林青', postId: ownId, text: '评论了你的动态：加油，周末见！', createdAt: now - 6 * 60_000, read: false },
      { id: 'dyn-notif-fixture-2', kind: 'like', from: '张鹏', postId: ownId, text: '赞了你的动态', createdAt: now - 20 * 60_000, read: false },
      { id: 'dyn-notif-fixture-3', kind: 'follow', from: '小满', text: '关注了你', createdAt: now - 2 * 3600_000, read: true },
    ];
  }
  state.updatedAt = now;
  return state;
}

/** 首次打开动态的初始状态：空动态（无演示帖子 / 主页 / 评论 / 通知）。 */
export function createInitialDynamicState(_userName: string = '我', now: number = Date.now()): DynamicState {
  return createDynamicStateEmpty(now);
}

function normalizeDynamicProfile(raw: unknown, fallbackName: string, now: number): DynamicProfile | null {
  if (!isRecord(raw)) return null;
  const name = cleanName(raw.name ?? raw.character ?? raw.nickname) || cleanName(fallbackName);
  if (!name) return null;
  const postIds: string[] = [];
  if (Array.isArray(raw.postIds)) {
    for (const rawId of raw.postIds) {
      const id = text(rawId);
      if (id && !postIds.includes(id)) postIds.push(id);
    }
  }
  const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const profile: DynamicProfile = {
    name,
    signature: text(raw.signature ?? raw.bio).slice(0, DYNAMIC_SIGNATURE_MAX),
    following: toInt(raw.following),
    followers: toInt(raw.followers),
    likes: toInt(raw.likes),
    postIds,
    createdAt,
    updatedAt: now,
  };
  const bio = text(raw.bio ?? raw.signature);
  if (bio) profile.bio = bio.slice(0, DYNAMIC_SIGNATURE_MAX);
  const email = text(raw.email).slice(0, 60);
  if (email) profile.email = email;
  const avatar = validDynamicImageUrl(raw.avatar);
  if (avatar) profile.avatar = avatar;
  const dynamicBg = text(raw.dynamicBg ?? raw.dynamic_bg);
  if (dynamicBg) profile.dynamicBg = dynamicBg;
  return profile;
}

function normalizeNotification(raw: unknown, now: number): DynamicNotification | null {
  if (!isRecord(raw)) return null;
  const from = cleanName(raw.from ?? raw.name ?? raw.actor) || '有人';
  const kindRaw = text(raw.kind).toLowerCase();
  const kind: DynamicNotificationKind = kindRaw === 'comment' || kindRaw === 'like' || kindRaw === 'follow' || kindRaw === 'mention' || kindRaw === 'system' ? kindRaw : 'system';
  const textValue = text(raw.text ?? raw.message ?? raw.summary);
  const id = text(raw.id) && validKeyId(text(raw.id)) ? text(raw.id) : `dyn-notif-${stableContentHash(`${kind}|${from}|${textValue}|${text(raw.postId)}`).slice(0, 10)}`;
  const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const notification: DynamicNotification = {
    id,
    kind,
    from,
    text: textValue || (kind === 'like' ? '赞了你的动态' : kind === 'follow' ? '关注了你' : '有新互动'),
    createdAt,
    read: raw.read === true,
  };
  const postId = text(raw.postId);
  if (postId) notification.postId = postId;
  const source = readAiContentSource(raw.source);
  if (source) notification.source = source;
  return notification;
}

function isDynamicStateLike(raw: unknown): raw is DynamicState {
  if (!isRecord(raw)) return false;
  return raw.schemaVersion === 1 && Array.isArray(raw.feedOrder) && isRecord(raw.posts) && isRecord(raw.profiles);
}

export interface NormalizeDynamicStateOptions {
  now?: number;
  /** 兼容旧调用；结构缺失/损坏时始终回落空状态，不再播种演示内容。 */
  fallback?: 'demo' | 'empty';
  /** 兼容旧调用；空状态没有需要写入的用户名主页。 */
  userName?: string;
}

export function normalizeDynamicState(raw: unknown, options: NormalizeDynamicStateOptions = {}): DynamicState {
  const now = options.now ?? Date.now();
  if (!isDynamicStateLike(raw)) {
    return createDynamicStateEmpty(now);
  }
  const state = createDynamicStateEmpty(now);
  state.createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  state.updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : now;
  // 0.2.5：旧版持久化的演示种子相关 id（帖子 / 评论 / 通知）；normalize 时安全剔除并清理引用。
  const removedDemoPostIds = new Set<string>();

  for (const [key, rawPost] of Object.entries(raw.posts)) {
    if (!isRecord(rawPost)) continue;
    if (text(key).startsWith('dyn-demo-') || text(rawPost.id).startsWith('dyn-demo-')) {
      removedDemoPostIds.add(text(key));
      removedDemoPostIds.add(text(rawPost.id));
      continue;
    }
    const normalized = normalizeDynamicPost(rawPost, { now, nameFallback: '匿名' });
    if (!normalized) continue;
    if (normalized.id.startsWith('dyn-demo-')) {
      removedDemoPostIds.add(normalized.id);
      continue;
    }
    const id = validKeyId(key) && !text(rawPost.id) ? key : normalized.id;
    if (state.posts[id]) continue;
    normalized.id = id;
    normalized.isOwn = rawPost.isOwn === true || rawPost.isMyPost === true;
    if (Array.isArray(rawPost.comments) || Array.isArray(rawPost.commentList)) {
      const stored = extractDynamicComments(rawPost.comments ?? rawPost.commentList, {
        createdAt: normalized.createdAt,
        preserveOwn: true,
        preserveIds: true,
      });
      if (stored.length > 0) {
        normalized.comments = stored;
        normalized.commentCount = Math.max(normalized.commentCount, stored.length);
      }
    }
    // 旧演示评论（dyn-c-demo-*）即使挂在真实帖子上也要清掉，并同步修正评论数。
    const demoCommentCount = normalized.comments.filter(comment => comment.id.startsWith('dyn-c-demo-')).length;
    if (demoCommentCount > 0) {
      const keptComments = normalized.comments.filter(comment => !comment.id.startsWith('dyn-c-demo-'));
      normalized.comments = keptComments;
      normalized.commentCount = Math.max(keptComments.length, normalized.commentCount - demoCommentCount);
    }
    state.posts[id] = normalized;
  }

  for (const rawId of raw.feedOrder) {
    const id = text(rawId);
    if (id && state.posts[id] && !state.feedOrder.includes(id)) state.feedOrder.push(id);
  }
  for (const [key, rawProfile] of Object.entries(raw.profiles)) {
    const profile = normalizeDynamicProfile(rawProfile, key, now);
    if (!profile) continue;
    state.profiles[profile.name] = profile;
  }
  // 所有帖子作者都应有主页可点（无主页则补最小主页）。
  for (const post of Object.values(state.posts)) {
    if (!findProfileRaw(state, post.name)) state.profiles[post.name] = emptyProfile(post.name, now);
  }
  // 清理主页里失效或跨作者的 postId。
  for (const profile of Object.values(state.profiles)) {
    const clean: string[] = [];
    for (const id of profile.postIds) {
      const post = state.posts[id];
      if (!post) continue;
      if (nameKey(post.name) !== nameKey(profile.name)) continue;
      if (!clean.includes(id)) clean.push(id);
    }
    profile.postIds = clean;
  }
  state.likedPostIds = Array.isArray(raw.likedPostIds)
    ? raw.likedPostIds.filter((item): item is string => typeof item === 'string' && Boolean(state.posts[item])).slice(0, 500)
    : [];
  // sharedPostIds 是 0.2.4 追加的可选字段：旧数据没有，静默当空。
  state.sharedPostIds = Array.isArray(raw.sharedPostIds)
    ? raw.sharedPostIds.filter((item): item is string => typeof item === 'string' && Boolean(state.posts[item])).slice(0, 500)
    : [];
  // bookmarkedPostIds 与 sharedPostIds 同样语义：追加的可选字段，旧数据当空。
  state.bookmarkedPostIds = Array.isArray(raw.bookmarkedPostIds)
    ? raw.bookmarkedPostIds.filter((item): item is string => typeof item === 'string' && Boolean(state.posts[item])).slice(0, 500)
    : [];
  if (Array.isArray(raw.followedNames)) {
    const seen = new Set<string>();
    for (const rawName of raw.followedNames) {
      const name = cleanName(rawName);
      if (name && !seen.has(name)) {
        seen.add(name);
        state.followedNames.push(name);
      }
    }
  }
  if (Array.isArray(raw.notifications)) {
    const notifications: DynamicNotification[] = [];
    for (const rawItem of raw.notifications) {
      const item = normalizeNotification(rawItem, now);
      if (!item) continue;
      if (item.id.startsWith('dyn-notif-demo-')) continue;
      if (item.postId !== undefined && removedDemoPostIds.has(item.postId)) continue;
      notifications.push(item);
      if (notifications.length >= 100) break;
    }
    state.notifications = notifications;
  }
  if (Array.isArray(raw.appliedHashes)) {
    state.appliedHashes = raw.appliedHashes.filter((item): item is string => typeof item === 'string').slice(-DYNAMIC_HASH_LIMIT);
  }
  return state;
}

// ---------------------------------------------------------------------------
// 纯动作
// ---------------------------------------------------------------------------

export function getDynamicPost(state: DynamicState, postId: string): DynamicPost | undefined {
  return state.posts[postId];
}

function cloneProfiles(state: DynamicState): Record<string, DynamicProfile> {
  const profiles: Record<string, DynamicProfile> = {};
  for (const [key, profile] of Object.entries(state.profiles)) {
    profiles[key] = { ...profile, postIds: profile.postIds.slice() };
  }
  return profiles;
}

export function pushDynamicNotification(
  state: DynamicState,
  input: DynamicNotificationInput,
  now: number = Date.now(),
): DynamicState {
  const kind = input.kind ?? 'system';
  const from = cleanName(input.from) || '有人';
  const textValue = text(input.text) || (kind === 'like' ? '赞了你的动态' : kind === 'follow' ? '关注了你' : '有新互动');
  const notification: DynamicNotification = {
    id: createDynamicId('dyn-notif'),
    kind,
    from,
    text: textValue,
    createdAt: input.createdAt ?? now,
    read: input.read === true,
  };
  if (input.postId) notification.postId = input.postId;
  return {
    ...state,
    notifications: [notification, ...state.notifications].slice(0, 100),
    updatedAt: now,
  };
}

export function publishDynamicPost(
  state: DynamicState,
  input: DynamicPublishInput,
  options: { author?: string; now?: number } = {},
): DynamicActionResult {
  const now = options.now ?? Date.now();
  const content = text(input.content);
  if (!content) return { ok: false, error: '请写下此刻想分享的内容', field: 'content' };
  if (Array.from(content).length > DYNAMIC_CONTENT_MAX) {
    return { ok: false, error: `动态正文不能超过 ${DYNAMIC_CONTENT_MAX} 个字`, field: 'content' };
  }
  const rawUrl = text(input.imageUrl);
  if (rawUrl && !validDynamicImageUrl(rawUrl)) {
    return { ok: false, error: '配图地址仅支持 http(s) 链接或 data:image 图片，留空会自动生成渐变图', field: 'imageUrl' };
  }
  const imageUrl = validDynamicImageUrl(rawUrl);
  const imageDesc = text(input.imageDesc).slice(0, DYNAMIC_IMAGE_DESC_MAX);
  const mood = text(input.mood).slice(0, DYNAMIC_MOOD_MAX);
  const author = cleanName(options.author) || '我';
  const post: DynamicPost = {
    id: createDynamicId('dyn'),
    name: author,
    content,
    imageUrl,
    imageDesc,
    imagePrompt: '',
    imagePlaceholder: !imageUrl,
    mood,
    likes: 0,
    shares: 0,
    commentCount: 0,
    comments: [],
    isOwn: true,
    time: '',
    date: formatDynamicDate(now),
    createdAt: now,
    updatedAt: now,
  };
  const profiles = cloneProfiles(state);
  const existing = Object.values(profiles).find(profile => nameKey(profile.name) === nameKey(author));
  const profile = existing ?? emptyProfile(author, now);
  profile.postIds = [post.id, ...profile.postIds.filter(id => id !== post.id)];
  profile.updatedAt = now;
  profiles[profile.name] = profile;
  return {
    ok: true,
    post,
    state: {
      ...state,
      feedOrder: [post.id, ...state.feedOrder.filter(id => id !== post.id)],
      posts: { ...state.posts, [post.id]: post },
      profiles,
      updatedAt: now,
    },
  };
}

export function deleteDynamicPost(state: DynamicState, postId: string, now: number = Date.now()): DynamicActionResult {
  const post = state.posts[postId];
  if (!post) return { ok: false, error: '动态不存在或已被删除' };
  if (!post.isOwn) return { ok: false, error: '只能删除自己发布的动态' };
  const posts = { ...state.posts };
  delete posts[postId];
  const profiles = cloneProfiles(state);
  for (const profile of Object.values(profiles)) {
    profile.postIds = profile.postIds.filter(id => id !== postId);
  }
  return {
    ok: true,
    state: {
      ...state,
      feedOrder: state.feedOrder.filter(id => id !== postId),
      posts,
      profiles,
      likedPostIds: state.likedPostIds.filter(id => id !== postId),
      sharedPostIds: (state.sharedPostIds ?? []).filter(id => id !== postId),
      bookmarkedPostIds: (state.bookmarkedPostIds ?? []).filter(id => id !== postId),
      notifications: state.notifications.filter(item => item.postId !== postId),
      updatedAt: now,
    },
  };
}

export function toggleDynamicLike(state: DynamicState, postId: string, now: number = Date.now()): DynamicState {
  if (!state.posts[postId]) return state;
  const liked = state.likedPostIds.includes(postId);
  return {
    ...state,
    likedPostIds: liked ? state.likedPostIds.filter(id => id !== postId) : [...state.likedPostIds, postId],
    updatedAt: now,
  };
}

/**
 * 转发/取消转发（旧版 ↻，只切本地 Map 计数 ±1、刷新即丢）。
 * 新版把「我转发过哪些」持久化进 `state.modules.dynamic.sharedPostIds`，
 * 展示计数 = post.shares + (我转过 ? 1 : 0)，与点赞同一套语义。
 */
export function toggleDynamicShare(state: DynamicState, postId: string, now: number = Date.now()): DynamicState {
  if (!state.posts[postId]) return state;
  const shared = (state.sharedPostIds ?? []).includes(postId);
  const sharedPostIds = shared
    ? (state.sharedPostIds ?? []).filter(id => id !== postId)
    : [...(state.sharedPostIds ?? []), postId];
  return { ...state, sharedPostIds, updatedAt: now };
}

export function isDynamicPostShared(state: DynamicState, postId: string): boolean {
  return (state.sharedPostIds ?? []).includes(postId);
}

/** 收藏/取消收藏（旧版 🔖 只弹 toast，不存任何状态）。 */
export function toggleDynamicBookmark(state: DynamicState, postId: string, now: number = Date.now()): DynamicState {
  if (!state.posts[postId]) return state;
  const bookmarked = (state.bookmarkedPostIds ?? []).includes(postId);
  const bookmarkedPostIds = bookmarked
    ? (state.bookmarkedPostIds ?? []).filter(id => id !== postId)
    : [...(state.bookmarkedPostIds ?? []), postId];
  return { ...state, bookmarkedPostIds, updatedAt: now };
}

export function isDynamicPostBookmarked(state: DynamicState, postId: string): boolean {
  return (state.bookmarkedPostIds ?? []).includes(postId);
}

export function toggleDynamicFollow(state: DynamicState, rawName: string, now: number = Date.now()): DynamicState {
  const name = cleanName(rawName);
  if (!name) return state;
  const exists = state.followedNames.some(item => nameKey(item) === nameKey(name));
  const followedNames = exists
    ? state.followedNames.filter(item => nameKey(item) !== nameKey(name))
    : [...state.followedNames, name];
  return { ...state, followedNames, updatedAt: now };
}

export function isFollowingDynamicProfile(state: DynamicState, rawName: string): boolean {
  const key = nameKey(rawName);
  return Boolean(key) && state.followedNames.some(item => nameKey(item) === key);
}

export function updateDynamicProfile(
  state: DynamicState,
  rawName: string,
  patch: { signature?: unknown; bio?: unknown; following?: unknown; followers?: unknown; likes?: unknown },
  now: number = Date.now(),
): DynamicActionResult {
  const name = cleanName(rawName) || '我';
  const existing = findProfileRaw(state, name);
  const current = existing ?? emptyProfile(name, now);
  const signature = patch.signature !== undefined || patch.bio !== undefined ? text(patch.signature ?? patch.bio) : current.signature;
  if (Array.from(signature).length > DYNAMIC_SIGNATURE_MAX) {
    return { ok: false, error: `签名不能超过 ${DYNAMIC_SIGNATURE_MAX} 个字`, field: 'signature' };
  }
  const nextCount = (value: unknown, fallback: number, label: string): number | null => {
    if (value === undefined || value === '') return fallback;
    const n = typeof value === 'number' ? value : Number(String(value).trim());
    if (!Number.isFinite(n) || n < 0 || n > 9_999_999) return null;
    void label;
    return Math.floor(n);
  };
  const following = nextCount(patch.following, current.following, '关注数');
  const followers = nextCount(patch.followers, current.followers, '粉丝数');
  const likes = nextCount(patch.likes, current.likes, '获赞数');
  if (following === null || followers === null || likes === null) {
    return { ok: false, error: '关注 / 粉丝 / 获赞数请输入 0–9999999 之间的整数', field: 'counts' };
  }
  const profile: DynamicProfile = {
    ...current,
    name: current.name || name,
    signature,
    following,
    followers,
    likes,
    postIds: current.postIds.slice(),
    updatedAt: now,
  };
  if (signature) profile.bio = signature;
  else delete profile.bio;
  const profiles = cloneProfiles(state);
  profiles[profile.name] = profile;
  return { ok: true, state: { ...state, profiles, updatedAt: now }, profile };
}

export function addDynamicComment(
  state: DynamicState,
  postId: string,
  input: DynamicCommentInput,
  options: { now?: number } = {},
): DynamicActionResult {
  const now = options.now ?? Date.now();
  const post = state.posts[postId];
  if (!post) return { ok: false, error: '动态不存在或已被删除' };
  // 旧版语义：历史动态（isHistory）只读，评论入口提示“历史动态暂不支持回复”。
  if (post.isHistory === true) return { ok: false, error: '历史动态暂不支持评论', field: 'content' };
  const content = text(input.content);
  if (!content) return { ok: false, error: '评论内容不能为空', field: 'content' };
  if (Array.from(content).length > DYNAMIC_COMMENT_MAX) {
    return { ok: false, error: `评论不能超过 ${DYNAMIC_COMMENT_MAX} 个字`, field: 'content' };
  }
  const name = cleanName(input.name) || '我';
  const time = normalizeDynamicTime(input.time) || formatDynamicClock(now);
  let reply: DynamicReplyRef | undefined;
  if (input.replyTo) {
    const replyName = cleanName(input.replyTo.name);
    if (replyName) {
      const replyTime = normalizeDynamicTime(input.replyTo.time);
      reply = replyTime ? { name: replyName, time: replyTime } : { name: replyName };
    }
  }
  const comment: DynamicComment = {
    id: createDynamicId('dyn-c'),
    name,
    time,
    c: content,
    reply,
    isOwn: true,
    createdAt: now,
  };
  const comments = [...post.comments, comment];
  const commentCount = Math.max(post.commentCount, post.comments.length) + 1;
  const nextPost: DynamicPost = { ...post, comments, commentCount, updatedAt: now };
  return {
    ok: true,
    comment,
    state: { ...state, posts: { ...state.posts, [postId]: nextPost }, updatedAt: now },
  };
}

export function deleteDynamicComment(
  state: DynamicState,
  postId: string,
  commentId: string,
  now: number = Date.now(),
): DynamicActionResult {
  const post = state.posts[postId];
  if (!post) return { ok: false, error: '动态不存在或已被删除' };
  const target = post.comments.find(comment => comment.id === commentId);
  if (!target) return { ok: false, error: '评论不存在或已被删除' };
  if (!target.isOwn) return { ok: false, error: '只能删除自己的评论' };
  const remaining = post.comments.filter(comment => comment.id !== commentId);
  const cleaned = remaining.map(comment => {
    if (!comment.reply) return comment;
    const replyName = cleanName(comment.reply.name);
    const replyTime = comment.reply.time;
    const stillHasParent = remaining.some(other =>
      other.id !== comment.id
      && cleanName(other.name) === replyName
      && (!replyTime || other.time === replyTime),
    );
    const pointsToRemoved = cleanName(comment.reply.name) === cleanName(target.name)
      && (!replyTime || replyTime === target.time)
      && !stillHasParent;
    if (!pointsToRemoved) return comment;
    const copy = { ...comment };
    delete copy.reply;
    return copy;
  });
  const commentCount = Math.max(cleaned.length, Math.max(0, Math.max(post.commentCount, post.comments.length) - 1));
  return {
    ok: true,
    commentId,
    state: { ...state, posts: { ...state.posts, [postId]: { ...post, comments: cleaned, commentCount, updatedAt: now } }, updatedAt: now },
  };
}

export function markDynamicNotificationRead(state: DynamicState, notificationId: string, now: number = Date.now()): DynamicState {
  if (!state.notifications.some(item => item.id === notificationId && !item.read)) return state;
  return {
    ...state,
    notifications: state.notifications.map(item => (item.id === notificationId ? { ...item, read: true } : item)),
    updatedAt: now,
  };
}

export function markAllDynamicNotificationsRead(state: DynamicState, now: number = Date.now()): DynamicState {
  if (!state.notifications.some(item => !item.read)) return state;
  return {
    ...state,
    notifications: state.notifications.map(item => ({ ...item, read: true })),
    updatedAt: now,
  };
}

export function getUnreadDynamicNotificationCount(state: DynamicState): number {
  return state.notifications.reduce((count, item) => count + (item.read ? 0 : 1), 0);
}

// ---------------------------------------------------------------------------
// 楼中楼
// ---------------------------------------------------------------------------

function commentSortOrder(indices: number[], comments: DynamicComment[]): number[] {
  if (indices.length < 2) return indices;
  const allTimed = indices.every(index => minutesOfTime(comments[index]!.time) !== null);
  if (!allTimed) return indices;
  return indices.slice().sort((a, b) => {
    const diff = (minutesOfTime(comments[a]!.time) ?? 0) - (minutesOfTime(comments[b]!.time) ?? 0);
    return diff !== 0 ? diff : a - b;
  });
}

/** 与论坛一致的楼中楼建树：reply.name + reply.time 精确匹配父评论；找不到父评论时作为根楼。 */
export function buildDynamicCommentTree(comments: DynamicComment[]): DynamicCommentNode[] {
  const n = comments.length;
  const parentOf: Array<number | null> = new Array(n).fill(null);
  for (let i = 0; i < n; i += 1) {
    const reply = comments[i]!.reply;
    if (!reply || !reply.name) continue;
    const name = cleanName(reply.name);
    if (!name) continue;
    let candidates: number[] = [];
    for (let j = 0; j < i; j += 1) {
      if (cleanName(comments[j]!.name) === name) candidates.push(j);
    }
    if (candidates.length === 0) {
      for (let j = 0; j < n; j += 1) {
        if (j !== i && cleanName(comments[j]!.name) === name) candidates.push(j);
      }
    }
    if (candidates.length === 0) continue;
    if (reply.time) {
      const timed = candidates.filter(j => comments[j]!.time === reply.time);
      if (timed.length > 0) candidates = timed;
    }
    parentOf[i] = candidates[candidates.length - 1]!;
  }
  const childrenOf = new Map<number, number[]>();
  const roots: number[] = [];
  for (let i = 0; i < n; i += 1) {
    const parent = parentOf[i];
    if (parent === null || parent === undefined) {
      roots.push(i);
    } else {
      const list = childrenOf.get(parent) ?? [];
      list.push(i);
      childrenOf.set(parent, list);
    }
  }
  const buildNodes = (indices: number[], depth: number, floorStart: number | null): DynamicCommentNode[] => {
    const ordered = commentSortOrder(indices, comments);
    return ordered.map((index, offset) => {
      const comment = comments[index]!;
      const parent = parentOf[index];
      const children = commentSortOrder(childrenOf.get(index) ?? [], comments);
      return {
        comment,
        floor: depth === 0 && floorStart !== null ? floorStart + offset : null,
        depth,
        replyToName: parent !== null && parent !== undefined ? comments[parent]!.name : '',
        children: buildNodes(children, depth + 1, null),
      };
    });
  };
  return buildNodes(roots, 0, 1);
}

/** 把评论树压平为 UI 可直接 v-for 的行（保持 DFS 顺序 + 缩进深度）。 */
export function flattenDynamicCommentTree(nodes: DynamicCommentNode[]): DynamicCommentRow[] {
  const rows: DynamicCommentRow[] = [];
  const walk = (list: DynamicCommentNode[]): void => {
    for (const node of list) {
      rows.push({ node, index: rows.length, key: node.comment.id, depth: node.depth, root: node.floor !== null });
      if (node.children.length > 0) walk(node.children);
    }
  };
  walk(nodes);
  return rows;
}

// ---------------------------------------------------------------------------
// 选择器 / 视图模型
// ---------------------------------------------------------------------------

function toPostView(state: DynamicState, post: DynamicPost, now: number): DynamicPostView {
  const liked = state.likedPostIds.includes(post.id);
  const shared = isDynamicPostShared(state, post.id);
  const bookmarked = isDynamicPostBookmarked(state, post.id);
  const profile = findProfileRaw(state, post.name);
  const signature = profile?.signature || '';
  const tree = buildDynamicCommentTree(post.comments);
  const flat = flattenDynamicCommentTree(tree);
  const previewComments: DynamicPostPreviewComment[] = flat.slice(0, 2).map(row => ({
    id: row.node.comment.id,
    name: row.node.comment.name,
    time: row.node.comment.time,
    c: row.node.comment.c,
    replyToName: row.node.replyToName,
    isOwn: row.node.comment.isOwn === true,
  }));
  return {
    post,
    liked,
    shared,
    bookmarked,
    likeCount: post.likes + (liked ? 1 : 0),
    shareCount: post.shares + (shared ? 1 : 0),
    commentCount: Math.max(post.commentCount, post.comments.length),
    timeLabel: post.time || formatDynamicRelative(post.createdAt, now),
    authorInitial: initialOf(post.name),
    authorSignature: signature,
    authorAvatar: validDynamicImageUrl(profile?.avatar),
    previewComments,
    imageGradient: dynamicImageGradient(`${post.id}|${post.name}|${post.mood || post.imageDesc || ''}`),
    hasImageBlock: Boolean(post.imageUrl || post.imageDesc || post.imagePrompt || post.imagePlaceholder),
  };
}

/** 全部可见动态（feed 顺序优先，随后是仅主页里出现的动态，按创建时间倒序）。 */
export function listAllDynamicPosts(state: DynamicState): DynamicPost[] {
  const result: DynamicPost[] = [];
  const seen = new Set<string>();
  for (const id of state.feedOrder) {
    const post = state.posts[id];
    if (!post || seen.has(id)) continue;
    seen.add(id);
    result.push(post);
  }
  const rest = Object.values(state.posts)
    .filter(post => !seen.has(post.id))
    .sort((a, b) => b.createdAt - a.createdAt);
  return [...result, ...rest];
}

export function buildDynamicFeedViewModel(state: DynamicState, options: { now?: number } = {}): DynamicFeedViewModel {
  const now = options.now ?? Date.now();
  const posts = state.feedOrder
    .map(id => state.posts[id])
    .filter((post): post is DynamicPost => Boolean(post))
    .map(post => toPostView(state, post, now));
  return { posts, total: posts.length, empty: posts.length === 0 };
}

export function normalizeDiscoverFilter(value: unknown): DynamicDiscoverFilter {
  const raw = text(value).toLowerCase();
  if (raw === 'hot' || raw === 'following' || raw === 'bookmarked') return raw;
  return 'all';
}

export function buildDynamicDiscoverViewModel(
  state: DynamicState,
  options: { query?: string; filter?: unknown; now?: number } = {},
): DynamicDiscoverViewModel {
  const now = options.now ?? Date.now();
  const filter = normalizeDiscoverFilter(options.filter);
  const query = text(options.query);
  let list = listAllDynamicPosts(state);
  if (filter === 'following') list = list.filter(post => isFollowingDynamicProfile(state, post.name));
  if (filter === 'bookmarked') list = list.filter(post => isDynamicPostBookmarked(state, post.id));
  if (query) {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter(post => {
      const profile = findProfileRaw(state, post.name);
      const haystack = `${post.name} ${post.content} ${post.imageDesc} ${post.mood} ${profile?.signature ?? ''}`.toLowerCase();
      return tokens.every(token => haystack.includes(token));
    });
  }
  if (filter === 'hot') {
    const score = (post: DynamicPost): number =>
      post.likes + (state.likedPostIds.includes(post.id) ? 1 : 0) + post.commentCount * 2 + post.shares;
    // 稳定排序：同分保持原顺序。
    list = list.slice().sort((a, b) => score(b) - score(a));
  }
  const posts = list.map(post => toPostView(state, post, now));
  return { filter, query, posts, total: posts.length, empty: posts.length === 0 };
}

export function buildDynamicPostDetailViewModel(
  state: DynamicState,
  postId: string,
  options: { now?: number } = {},
): DynamicDetailView | null {
  const post = state.posts[postId];
  if (!post) return null;
  const now = options.now ?? Date.now();
  return {
    post: toPostView(state, post, now),
    comments: flattenDynamicCommentTree(buildDynamicCommentTree(post.comments)),
    commentCount: Math.max(post.commentCount, post.comments.length),
    isOwn: post.isOwn === true,
    readOnly: post.isHistory === true,
  };
}

export function buildDynamicNotificationsViewModel(
  state: DynamicState,
  options: { now?: number } = {},
): DynamicNotificationsViewModel {
  const now = options.now ?? Date.now();
  const items: DynamicNotificationView[] = state.notifications
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(item => ({
      ...item,
      timeLabel: formatDynamicRelative(item.createdAt, now),
      fromInitial: initialOf(item.from),
    }));
  return {
    items,
    unread: getUnreadDynamicNotificationCount(state),
    total: items.length,
    empty: items.length === 0,
  };
}

export interface DynamicProfileViewOptions {
  userName?: string;
  user?: unknown;
  contacts?: unknown;
  now?: number;
}

function recordOf(value: unknown): UnknownRecord {
  return isRecord(value) ? value : {};
}

/**
 * 个人主页视图：本人由 `state.profile.user` + 本地 state 的本人主页组成；
 * 他人优先取 `profiles[name]`，并从卡片联系人/用户资料补头像、签名、dynamicBg。
 */
export function buildDynamicProfileViewModel(
  state: DynamicState,
  rawName: string,
  options: DynamicProfileViewOptions = {},
): DynamicProfileView {
  const now = options.now ?? Date.now();
  const userName = cleanName(options.userName) || '我';
  const user = recordOf(options.user);
  const contacts = Array.isArray(options.contacts) ? options.contacts.filter(isRecord) : [];
  const target = cleanName(rawName) || userName;
  const selfNames = new Set<string>([nameKey(userName), nameKey(user?.name), nameKey(user?.nickname)].filter(Boolean));
  const isSelf = selfNames.has(nameKey(target));
  const contact = contacts.find(item => nameKey(item.name) === nameKey(target) || nameKey(item.nickname) === nameKey(target));
  const profile = findProfileRaw(state, target);
  const isFollowing = isFollowingDynamicProfile(state, target);
  const isContact = contacts.some(item => nameKey(item.name) === nameKey(target) || nameKey(item.nickname) === nameKey(target));

  const signatureRaw = profile?.signature || text(contact?.bio) || (isSelf ? text(user.bio) : '') || '';
  const signature = signatureRaw || DYNAMIC_DEFAULT_SIGNATURE;
  const avatarUrl = validDynamicImageUrl(profile?.avatar || contact?.avatar || (isSelf ? user.avatar : ''));
  const rawBg = profile?.dynamicBg || contact?.dynamicBg || '';
  const bg = dynamicBgStyle(rawBg, `${target}|${signature}`);
  const rawFollowing = profile?.following ?? 0;
  const rawFollowers = profile?.followers ?? 0;
  const rawLikes = profile?.likes ?? 0;
  const following = rawFollowing + (isSelf ? state.followedNames.length : 0);
  const followers = rawFollowers + (!isSelf && isFollowing ? 1 : 0);

  const ordered: DynamicPost[] = [];
  const seen = new Set<string>();
  const pushPost = (id: string): void => {
    const post = state.posts[id];
    if (!post || seen.has(id) || nameKey(post.name) !== nameKey(target)) return;
    seen.add(id);
    ordered.push(post);
  };
  for (const id of profile?.postIds ?? []) pushPost(id);
  for (const id of state.feedOrder) pushPost(id);
  for (const post of Object.values(state.posts)) pushPost(post.id);

  const posts = ordered.map(post => toPostView(state, post, now));
  // 相册：该作者所有带配图（真实图片 / 配图描述 / 绘图提示词）的动态。
  const photos = posts.filter(item => item.post.imageUrl || item.post.imageDesc || item.post.imagePrompt);
  // 喜欢：我点赞过的动态（不限于当前主页作者，旧版「喜欢」页签语义即「我赞过的」）。
  const liked = state.likedPostIds
    .map(id => state.posts[id])
    .filter((post): post is DynamicPost => Boolean(post))
    .map(post => toPostView(state, post, now));
  return {
    name: profile?.name || target,
    isSelf,
    isFollowing,
    canFollow: !isSelf,
    isContact,
    signature,
    email: profile?.email || text(contact?.email) || (isSelf ? text(user.email) : '') || '',
    avatarUrl,
    authorInitial: initialOf(target),
    bgStyle: bg.backgroundImage,
    following,
    followers,
    likes: rawLikes,
    posts,
    photos,
    liked,
    postCount: posts.length,
    photoCount: photos.length,
    likedCount: liked.length,
  };
}

/** 保留旧工具用途：按名字取主页（不含联系人/用户补全）。 */
export function getDynamicProfile(state: DynamicState, rawName: string): DynamicProfile | undefined {
  return findProfileRaw(state, rawName);
}
