/**
 * 论坛视图模型（纯 TS，不依赖 Vue / DOM / 酒馆）。
 *
 * 数据来源：`state.modules.forum`（首次打开由本模块 `createInitialForumState` 初始化为空论坛，
 * 之后由用户动作与 `ingestForum` 合并 AI 的 `<phone_module type="forum">` 块）。
 * 演示/测试内容只在测试显式调用 `createDemoForumState` 时出现，运行时不再默认播种。
 * 用户动作函数都是“接收旧 state → 返回新 state”的纯函数；UI 只负责写回并 scheduleSave。
 */
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource, PhoneAppSourceScope } from '../types';

export type ForumBoard = 'pinned' | 'nearby' | 'discover' | 'trending';
export type ForumUserBoard = 'nearby' | 'discover' | 'trending';

export const FORUM_SCHEMA_VERSION = 1;
export const FORUM_HASH_LIMIT = 300;
export const FORUM_TITLE_MAX = 48;
export const FORUM_CONTENT_MAX = 2000;
export const FORUM_COMMENT_MAX = 600;
export const FORUM_CATEGORY_MAX = 12;

export const FORUM_TABS: ReadonlyArray<{ id: ForumUserBoard; label: string; icon: string; hint: string }> = [
  { id: 'nearby', label: '附近', icon: '📍', hint: '身边的新鲜事' },
  { id: 'discover', label: '发现', icon: '🧭', hint: '值得一看的分享' },
  { id: 'trending', label: '热搜', icon: '🔥', hint: '大家正在讨论' },
];

export const FORUM_CATEGORIES: readonly string[] = ['分享', '求助', '闲聊', '爆料', '吐槽', '经验'];

export interface ForumReplyRef {
  name: string;
  time?: string;
}

export interface ForumComment {
  id: string;
  name: string;
  time: string;
  c: string;
  reply?: ForumReplyRef | null;
  isOwn?: boolean;
  /** AI 来源凭证（只由 ingest 依据上下文写入）；本地评论没有 source。 */
  source?: AiContentSource;
  createdAt: number;
}

export interface ForumPost {
  id: string;
  title: string;
  author: string;
  board: ForumBoard;
  content: string;
  category: string;
  views: number;
  likes: number;
  /** 旧版热搜热度（可能形如 "9.8万"），仅展示用。 */
  hot: string;
  time: string;
  date: string;
  commentCount: number;
  comments: ForumComment[];
  isOwn?: boolean;
  /** AI 来源凭证（只由 ingest 依据上下文写入）；本地帖 / 已 pin 的帖子没有 source。 */
  source?: AiContentSource;
  createdAt: number;
  updatedAt: number;
}

export interface ForumState {
  schemaVersion: 1;
  boards: Record<ForumBoard, string[]>;
  posts: Record<string, ForumPost>;
  likedPostIds: string[];
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ForumCommentNode {
  comment: ForumComment;
  /** 根评论的楼层号（从 1 开始）；跟评为 null。 */
  floor: number | null;
  depth: number;
  /** 仅当 reply 成功链接到父评论时，展示“回复 @父评论者：”。 */
  replyToName: string;
  children: ForumCommentNode[];
}

export interface ForumPostView {
  post: ForumPost;
  isPinned: boolean;
  liked: boolean;
  likeCount: number;
  commentCount: number;
  excerpt: string;
  timeLabel: string;
  authorInitial: string;
}

export interface ForumListViewModel {
  tab: ForumUserBoard;
  query: string;
  isSearching: boolean;
  /** 当前 tab 的置顶帖（搜索时为空，匹配的置顶帖出现在 posts 中）。 */
  pinned: ForumPostView[];
  posts: ForumPostView[];
  total: number;
  counts: Record<ForumBoard, number>;
  empty: boolean;
}

export interface ForumDetailView {
  post: ForumPostView;
  comments: ForumCommentNode[];
  commentCount: number;
  isOwn: boolean;
}

export type ForumActionResult =
  | { ok: true; state: ForumState; post?: ForumPost; comment?: ForumComment; commentId?: string }
  | { ok: false; error: string; field?: 'title' | 'content' | 'category' | 'board' };

export interface ForumPublishInput {
  title?: unknown;
  content?: unknown;
  category?: unknown;
  board?: unknown;
  author?: unknown;
}

export interface ForumCommentInput {
  content?: unknown;
  name?: unknown;
  time?: unknown;
  replyTo?: { name?: unknown; time?: unknown } | null;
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
export function isForumSourceInScope(
  source: AiContentSource | undefined,
  scope: Pick<PhoneAppSourceScope, 'chatId' | 'floor'>,
): boolean {
  return Boolean(source) && source!.chatId === scope.chatId && source!.floor === scope.floor;
}

export function formatForumClock(ms: number = Date.now()): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatForumDate(ms: number = Date.now()): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function randomToken(): string {
  try {
    const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
      return cryptoObj.randomUUID().replace(/-/g, '').slice(0, 14);
    }
  } catch {
    // fall through
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
}

export function createForumId(prefix = 'forum'): string {
  return `${prefix}-${randomToken()}`;
}

function cleanName(value: unknown): string {
  return text(value).replace(/^@+/, '').trim().slice(0, 24);
}

function cleanTitle(value: unknown): string {
  return text(value).replace(/\s+/g, ' ').trim();
}

export function normalizeForumTitleKey(value: unknown): string {
  return cleanTitle(value).replace(/\s+/g, '').toLowerCase();
}

/** 把任意时间字符串尽量规范成 HH:MM；其他文本原样截短。 */
export function normalizeForumTime(value: unknown): string {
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

function normalizeBoard(value: unknown): ForumBoard | null {
  const v = text(value).toLowerCase();
  if (v === 'pinned' || v === 'nearby' || v === 'discover' || v === 'trending') return v;
  return null;
}

function normalizeUserBoard(value: unknown): ForumUserBoard | null {
  const v = text(value).toLowerCase();
  if (v === 'nearby' || v === 'discover' || v === 'trending') return v;
  return null;
}

function validId(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,80}$/.test(value);
}

export function forumPostIdForTitle(title: string): string {
  return `forum-ai-${stableContentHash(normalizeForumTitleKey(title)).slice(0, 12)}`;
}

export function forumCommentIdForData(name: string, time: string, c: string, reply?: ForumReplyRef | null): string {
  return `forum-c-${stableContentHash([name, time, c, reply?.name ?? '', reply?.time ?? ''].join('|')).slice(0, 12)}`;
}

function readReply(value: unknown): ForumReplyRef | undefined {
  if (typeof value === 'string') {
    const name = cleanName(value);
    return name ? { name } : undefined;
  }
  const record = isRecord(value) ? value : null;
  if (!record) return undefined;
  const name = cleanName(record.name ?? record.author ?? record.user ?? record.nickname ?? record.to);
  if (!name) return undefined;
  const time = normalizeForumTime(record.time ?? record.t ?? record.date);
  return time ? { name, time } : { name };
}

interface CommentFields {
  name: string;
  time: string;
  c: string;
  reply?: ForumReplyRef;
  source?: AiContentSource;
}

function readCommentFields(raw: unknown): CommentFields | null {
  if (typeof raw === 'string') {
    const c = raw.trim();
    return c ? { name: '匿名', time: '', c } : null;
  }
  if (!isRecord(raw)) return null;
  let c = text(raw.c ?? raw.content ?? raw.text ?? raw.comment ?? raw.body);
  if (!c) return null;
  const name = cleanName(raw.name ?? raw.author ?? raw.user ?? raw.nickname ?? raw.sender) || '匿名';
  const time = normalizeForumTime(raw.time ?? raw.t ?? raw.date ?? raw.publishedAt);
  let reply = readReply(raw.reply ?? raw.replyTo ?? raw.reply_to);
  // 旧式 "@某人：内容" 或 "回复 @某人：内容" 前缀：未给 reply 字段时自动推导成楼中楼。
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

function commentFromFields(fields: CommentFields, options: { id: string; createdAt: number; isOwn?: boolean }): ForumComment {
  const comment: ForumComment = {
    id: options.id,
    name: fields.name,
    time: fields.time,
    c: fields.c,
    createdAt: options.createdAt,
  };
  if (fields.reply) comment.reply = fields.reply;
  if (options.isOwn) comment.isOwn = true;
  if (fields.source) comment.source = fields.source;
  return comment;
}

/**
 * 把扁平/嵌套 comments 统一成扁平 ForumComment[]：
 * - 字段别名：name/author/user/nickname、time/t/date、c/content/text/comment/body、reply/replyTo/reply_to；
 * - 嵌套 replies/children 会平铺，并为子评论补 reply:{name,time} 指向父评论；
 * - 不抛错，坏项忽略。
 */
export function extractForumComments(
  value: unknown,
  options: { createdAt?: number; isOwn?: boolean; prefix?: string; preserveOwn?: boolean; preserveIds?: boolean } = {},
): ForumComment[] {
  const createdAt = options.createdAt ?? Date.now();
  const out: ForumComment[] = [];
  const seen = new Set<string>();

  function visit(raw: unknown, parentReply?: ForumReplyRef): void {
    const rawRecord = isRecord(raw) ? raw : null;
    const fields = readCommentFields(raw);
    if (!fields) return;
    if (!fields.reply && parentReply) {
      fields.reply = parentReply.time ? { name: parentReply.name, time: parentReply.time } : { name: parentReply.name };
    }
    const key = commentMergeKey(fields.name, fields.time, fields.c, fields.reply);
    if (seen.has(key)) return;
    seen.add(key);
    const rawId = rawRecord ? text(rawRecord.id) : '';
    const id = options.preserveIds && validId(rawId)
      ? rawId
      : options.prefix
        ? `${options.prefix}-${stableContentHash(key).slice(0, 12)}`
        : forumCommentIdForData(fields.name, fields.time, fields.c, fields.reply);
    const rawCreatedAt = rawRecord?.createdAt;
    const own = options.preserveOwn
      ? rawRecord?.isOwn === true || rawRecord?.isMyPost === true
      : options.isOwn === true;
    const commentCreatedAt = typeof rawCreatedAt === 'number' && Number.isFinite(rawCreatedAt) ? rawCreatedAt : createdAt;
    out.push(commentFromFields(fields, { id, createdAt: commentCreatedAt, isOwn: own }));
    const nested = rawRecord ? (Array.isArray(rawRecord.replies) ? rawRecord.replies : Array.isArray(rawRecord.children) ? rawRecord.children : null) : null;
    if (nested) {
      const childParent: ForumReplyRef = fields.time ? { name: fields.name, time: fields.time } : { name: fields.name };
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

export function commentMergeKey(name: string, time: string, c: string, reply?: ForumReplyRef | null): string {
  return `${name}|${time}|${c}|${reply?.name ?? ''}|${reply?.time ?? ''}`;
}

function fieldMergeKey(comment: ForumComment): string {
  return commentMergeKey(comment.name, comment.time, comment.c, comment.reply);
}

/** 合并评论：保留 existing 顺序，只追加 incoming 中未出现过的评论（按内容指纹）。 */
export function mergeForumComments(existing: ForumComment[], incoming: ForumComment[]): ForumComment[] {
  const merged = existing.slice();
  const seen = new Set(merged.map(fieldMergeKey));
  for (const comment of incoming) {
    const key = fieldMergeKey(comment);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(comment);
  }
  return merged;
}

export interface NormalizeForumPostOptions {
  board?: ForumBoard;
  now?: number;
  authorFallback?: string;
}

export function normalizeForumPost(raw: unknown, options: NormalizeForumPostOptions = {}): ForumPost | null {
  if (!isRecord(raw)) return null;
  const title = cleanTitle(raw.title ?? raw.heading ?? raw.subject);
  if (!title) return null;
  const now = options.now ?? Date.now();
  const board = options.board ?? normalizeBoard(raw.board ?? raw.section) ?? 'nearby';
  const rawAuthor = cleanName(raw.author ?? raw.name ?? raw.nickname ?? raw.sender);
  const author = rawAuthor || options.authorFallback || '匿名';
  const content = text(raw.content ?? raw.body ?? raw.text ?? raw.summary);
  const category = text(raw.category ?? raw.tag ?? raw.label).slice(0, FORUM_CATEGORY_MAX);
  const comments = extractForumComments(raw.comments ?? raw.commentList, { createdAt: now });
  const numericLegacyComments = typeof raw.comments === 'number' ? raw.comments : 0;
  const commentCount = Math.max(comments.length, toInt(raw.commentCount), toInt(numericLegacyComments));
  const hotRaw = raw.hot ?? raw.heat;
  const hot = typeof hotRaw === 'number' && Number.isFinite(hotRaw) ? String(hotRaw) : text(hotRaw).slice(0, 12);
  const rawId = text(raw.id);
  const id = validId(rawId) ? rawId : forumPostIdForTitle(title);
  const createdAtRaw = raw.createdAt;
  const createdAt = typeof createdAtRaw === 'number' && Number.isFinite(createdAtRaw) ? createdAtRaw : now;
  const source = readAiContentSource(raw.source);
  return {
    id,
    title,
    author,
    board,
    content,
    category,
    views: toInt(raw.views),
    likes: toInt(raw.likes),
    hot,
    time: normalizeForumTime(raw.time ?? raw.t),
    date: text(raw.date ?? raw.publishedAt).slice(0, 24),
    commentCount,
    comments,
    isOwn: raw.isOwn === true || raw.isMyPost === true,
    ...(source ? { source } : {}),
    createdAt,
    updatedAt: now,
  };
}

/**
 * 合并一条新的帖子数据到已有帖子（列表摘要 / 详情 / 重复 ingest）。
 * - 本地帖子（isOwn 且无 source）内容不被 AI 覆盖，只合并评论和计数；
 * - 带 source 的 AI 帖子即使 isOwn 为 true，也按 AI 帖合并（来源凭证优先于 isOwn）；
 * - 普通帖子：详情（preferContent=true）优先覆盖正文，列表摘要则保留较长正文；
 * - 评论按内容指纹并集，保留本地评论；commentCount 单调递增。
 */
export function mergeForumPostData(
  existing: ForumPost,
  incoming: ForumPost,
  now: number,
  options: { preferContent?: boolean } = {},
): ForumPost {
  const existingIsLocal = existing.isOwn === true && !existing.source;
  if (existingIsLocal) {
    const comments = mergeForumComments(existing.comments, incoming.comments);
    return {
      ...existing,
      comments,
      commentCount: Math.max(existing.commentCount, incoming.commentCount, comments.length),
      views: Math.max(existing.views, incoming.views),
      likes: Math.max(existing.likes, incoming.likes),
      updatedAt: now,
    };
  }
  const comments = mergeForumComments(existing.comments, incoming.comments);
  const preferIncomingContent = options.preferContent || incoming.content.length >= existing.content.length;
  const source = incoming.source ?? existing.source;
  return {
    ...existing,
    author: incoming.author && incoming.author !== '匿名' ? incoming.author : existing.author,
    content: incoming.content && preferIncomingContent ? incoming.content : existing.content,
    category: incoming.category || existing.category,
    views: Math.max(existing.views, incoming.views),
    likes: Math.max(existing.likes, incoming.likes),
    hot: incoming.hot || existing.hot,
    time: incoming.time || existing.time,
    date: incoming.date || existing.date,
    comments,
    commentCount: Math.max(existing.commentCount, incoming.commentCount, comments.length),
    isOwn: Boolean(existing.isOwn) || incoming.isOwn === true,
    ...(source ? { source } : {}),
    updatedAt: now,
  };
}

export function createForumStateEmpty(now: number = Date.now()): ForumState {
  return {
    schemaVersion: FORUM_SCHEMA_VERSION,
    boards: { pinned: [], nearby: [], discover: [], trending: [] },
    posts: {},
    likedPostIds: [],
    appliedHashes: [],
    createdAt: now,
    updatedAt: now,
  };
}

export interface ForumSourceResetResult {
  state: ForumState;
  changed: boolean;
  /** 被整帖删除的 AI 帖子 id。 */
  removedPostIds: string[];
  /** 带 source 但被本地点赞/本地评论 pin 保留（只清除 source）的帖子 id。 */
  pinnedPostIds: string[];
}

/**
 * 0.2.1 同层重生成对账（纯函数）：
 * - 带 source 且 chatId+floor 匹配的 AI 帖子：无本地互动则整帖删除；被本地点赞（likedPostIds）
 *   或有本地评论（isOwn）则 pin：清除 source 保留帖子；
 * - 所有帖子中 source 匹配的 AI 评论删除（保留 isOwn 本地评论），并修正 commentCount；
 * - 无 source 的旧数据、本地帖 / 本地评论 / 本地点赞永久保留；
 * - 被删除帖子的 id 从 boards 与 likedPostIds 清理（pin 的帖子保留）。
 * 不处理 appliedHashes / processed（由共享捕获器统一处理）。
 */
export function resetForumSourceState(
  state: ForumState,
  scope: Pick<PhoneAppSourceScope, 'chatId' | 'floor'>,
  now: number = Date.now(),
): ForumSourceResetResult {
  const posts: Record<string, ForumPost> = {};
  const removedPostIds: string[] = [];
  const pinnedPostIds: string[] = [];
  let changed = false;

  for (const [id, post] of Object.entries(state.posts)) {
    const postInScope = isForumSourceInScope(post.source, scope);
    if (postInScope) {
      const gotLocalInteraction = state.likedPostIds.includes(id) || post.comments.some(comment => comment.isOwn === true);
      if (!gotLocalInteraction) {
        removedPostIds.push(id);
        changed = true;
        continue;
      }
      pinnedPostIds.push(id);
    }
    const comments = post.comments.filter(comment => comment.isOwn === true || !isForumSourceInScope(comment.source, scope));
    const commentsChanged = comments.length !== post.comments.length;
    if (!postInScope && !commentsChanged) {
      posts[id] = post;
      continue;
    }
    const nextPost: ForumPost = { ...post };
    if (postInScope) delete nextPost.source;
    // pin 的帖子 / 有评论被移除的帖子都按剩余评论数修正计数（AI 的 commentCount 可能已过期）。
    nextPost.comments = comments;
    nextPost.commentCount = comments.length;
    nextPost.updatedAt = now;
    posts[id] = nextPost;
    changed = true;
  }

  if (!changed) return { state, changed: false, removedPostIds: [], pinnedPostIds: [] };

  const removed = new Set(removedPostIds);
  const boards: Record<ForumBoard, string[]> = {
    pinned: state.boards.pinned.filter(id => !removed.has(id)),
    nearby: state.boards.nearby.filter(id => !removed.has(id)),
    discover: state.boards.discover.filter(id => !removed.has(id)),
    trending: state.boards.trending.filter(id => !removed.has(id)),
  };
  return {
    state: {
      ...state,
      boards,
      posts,
      likedPostIds: state.likedPostIds.filter(id => !removed.has(id)),
      updatedAt: now,
    },
    changed: true,
    removedPostIds,
    pinnedPostIds,
  };
}

/**
 * 测试用演示夹具（仅供测试显式调用；运行时默认不再播种）。
 * 使用 `forum-fixture-*` id，因此不会被“旧演示清理”剔除；旧版 `forum-demo-*` 持久化数据会被 normalize 清掉。
 * 参考旧截图 90/91/92/93 自行改写；不依赖任何外网图片。
 */
export function createDemoForumState(now: number = Date.now()): ForumState {
  const state = createForumStateEmpty(now);
  const seeds: Array<{ board: ForumBoard; minutesAgo: number; raw: UnknownRecord }> = [
    {
      board: 'pinned',
      minutesAgo: 360,
      raw: {
        id: 'forum-fixture-pinned', title: '二中中秋日祭 · 摊位招募', author: '学生会', category: '官方公告',
        content: '本周五放学后操场集合，各班可报名一个摊位，报名截止到明晚。有才艺的同学也可以来报名暖场节目。',
        views: 1280, likes: 46, time: '12:30',
        comments: [
          { name: '月月', time: '12:42', c: '我们班想报一个手作摊位，还来得及吗？' },
          { name: '学生会', time: '12:48', c: '来得及，今晚之前把摊位名发到广播站邮箱就行。', reply: { name: '月月', time: '12:42' } },
          { name: '张鹏', time: '13:05', c: '期待！去年的糖画超好吃。' },
        ],
      },
    },
    {
      board: 'nearby',
      minutesAgo: 40,
      raw: {
        id: 'forum-fixture-cat', title: '二中后门的猫咖开张了', author: '月月', category: '分享',
        content: '三花猫特别亲人，穿校服可以打八折，放学后可以一起去坐坐。',
        views: 86, likes: 12, time: '17:20',
        comments: [
          { name: '张鹏', time: '17:24', c: '真的吗？周末去看看。' },
          { name: '小满', time: '17:26', c: '三花猫是不是门口那只？' },
          { name: '月月', time: '17:29', c: '就是它，超乖的，还会主动蹭手。', reply: { name: '小满', time: '17:26' } },
        ],
      },
    },
    {
      board: 'nearby',
      minutesAgo: 95,
      raw: {
        id: 'forum-fixture-shop', title: '校门口新开的文具店', author: '张鹏', category: '求助',
        content: '有很便宜的便利贴和晚自习小台灯，有人去过吗？想问问哪款台灯不伤眼。',
        views: 47, likes: 5, time: '16:05',
        comments: [
          { name: '小满', time: '16:12', c: '我买了那款暖光的，挺好用。' },
          { name: '张鹏', time: '16:15', c: '好，放学去看看。', reply: { name: '小满', time: '16:12' } },
        ],
      },
    },
    {
      board: 'nearby',
      minutesAgo: 130,
      raw: {
        id: 'forum-fixture-snack', title: '食堂二楼多了夜宵窗口', author: '小满', category: '闲聊',
        content: '九点以后有热乎的馄饨和关东煮，晚自习下课终于不用饿着肚子回宿舍了。',
        views: 64, likes: 9, time: '15:40',
        comments: [
          { name: '月月', time: '15:48', c: '明天就去试试！' },
          { name: '青', time: '16:00', c: '希望排队的人不要太多。' },
        ],
      },
    },
    {
      board: 'discover',
      minutesAgo: 160,
      raw: {
        id: 'forum-fixture-library', title: '图书馆三楼靠窗的座位热不热', author: '张鹏', category: '求助',
        content: '自习的朋友反馈一下，空调最近有没有开。靠窗那边下午晒不晒？',
        views: 47, likes: 7, time: '14:20',
        comments: [
          { name: '青', time: '14:31', c: '下午三点前有点晒，四点以后很舒服。' },
          { name: '张鹏', time: '14:35', c: '收到，那我晚点去。', reply: { name: '青', time: '14:31' } },
        ],
      },
    },
    {
      board: 'discover',
      minutesAgo: 210,
      raw: {
        id: 'forum-fixture-radio', title: '校园广播站征稿：写给你的秋天', author: '青', category: '分享',
        content: '晚霞、落叶、操场上的风……把你想说的话投进广播站门口的信箱，下周一晚读时间会选出几篇读出来。',
        views: 112, likes: 18, time: '13:10',
        comments: [
          { name: '月月', time: '13:22', c: '想写一段给秋日傍晚的。' },
          { name: '学生会', time: '13:40', c: '欢迎投稿，字数不用太长。' },
        ],
      },
    },
    {
      board: 'discover',
      minutesAgo: 240,
      raw: {
        id: 'forum-fixture-magazine', title: '旧书店里翻到一本十年前的校刊', author: '舟', category: '经验',
        content: '上面居然有我们班主任年轻时的照片，店主说校刊可以单买。',
        views: 73, likes: 11, time: '11:50',
        comments: [
          { name: '小满', time: '12:03', c: '哪家书店？想去围观。' },
          { name: '舟', time: '12:06', c: '后门往左走第二家，门口有只橘猫。', reply: { name: '小满', time: '12:03' } },
        ],
      },
    },
    {
      board: 'trending',
      minutesAgo: 12,
      raw: {
        id: 'forum-fixture-trend-program', title: '二中中秋日祭节目单疑似流出', author: '校园观察员', category: '爆料',
        content: '有同学在打印室看到了一份节目单，压轴节目好像是教师合唱？具体以官方通知为准。',
        views: 8600, likes: 136, hot: '9.8万', time: '18:10',
        comments: [
          { name: '月月', time: '18:12', c: '教师合唱也太期待了！' },
          { name: '张鹏', time: '18:14', c: '先蹲一个官方版本。' },
          { name: '校园观察员', time: '18:16', c: '有准确消息我再更新。', reply: { name: '张鹏', time: '18:14' } },
        ],
      },
    },
    {
      board: 'trending',
      minutesAgo: 20,
      raw: {
        id: 'forum-fixture-trend-sunset', title: '晚自习后的橘粉色晚霞刷屏了', author: '月月', category: '分享',
        content: '今天的天空像打翻的橘子汽水，走廊上全是举着手机拍照的人。',
        views: 7200, likes: 82, hot: '8.2万', time: '18:05',
        comments: [
          { name: '小满', time: '18:08', c: '看到了！比照片还好看。' },
          { name: '青', time: '18:09', c: '明天还会不会有？' },
        ],
      },
    },
    {
      board: 'trending',
      minutesAgo: 28,
      raw: {
        id: 'forum-fixture-trend-kittens', title: '教学楼后面的流浪猫生了三只小猫', author: '小满', category: '爆料',
        content: '三只小奶猫都还很小，大家路过时不要围太近，也别随便喂东西。',
        views: 4800, likes: 41, hot: '6.4万', time: '17:50',
        comments: [
          { name: '月月', time: '17:53', c: '太可爱了，想给它们搭个小窝。' },
          { name: '张鹏', time: '17:55', c: '需要猫粮可以找我。' },
        ],
      },
    },
  ];
  for (const seed of seeds) {
    const post = normalizeForumPost({ ...seed.raw, board: seed.board, createdAt: now - seed.minutesAgo * 60_000 }, { now, board: seed.board });
    if (!post) continue;
    state.posts[post.id] = post;
    state.boards[post.board].push(post.id);
  }
  state.updatedAt = now;
  return state;
}

/** 首次打开论坛的初始状态：空论坛（不再播种任何演示/测试内容）。 */
export function createInitialForumState(now: number = Date.now()): ForumState {
  return createForumStateEmpty(now);
}

function isStateLike(raw: unknown): raw is ForumState {
  if (!isRecord(raw)) return false;
  return raw.schemaVersion === 1 && isRecord(raw.boards) && isRecord(raw.posts);
}

export interface NormalizeForumStateOptions {
  now?: number;
  /** 兼容旧调用；结构缺失/损坏时始终回落空论坛，不再播种演示内容。 */
  fallback?: 'demo' | 'empty';
}

export function normalizeForumState(raw: unknown, options: NormalizeForumStateOptions = {}): ForumState {
  const now = options.now ?? Date.now();
  if (!isStateLike(raw)) {
    return createForumStateEmpty(now);
  }
  const state = createForumStateEmpty(now);
  state.createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  state.updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : now;

  // 先按对象键收集有效帖子（正常化）；坏项直接丢弃。
  for (const [key, rawPost] of Object.entries(raw.posts)) {
    if (!isRecord(rawPost)) continue;
    // 0.2.5：旧版持久化的演示种子（forum-demo-*）安全剔除；真实帖子 / 本地帖不受影响。
    if (text(key).startsWith('forum-demo-') || text(rawPost.id).startsWith('forum-demo-')) continue;
    const normalized = normalizeForumPost(rawPost, { now, authorFallback: '匿名' });
    if (!normalized) continue;
    if (normalized.id.startsWith('forum-demo-')) continue;
    const id = validId(key) && !text(rawPost.id) ? key : normalized.id;
    if (state.posts[id]) continue;
    normalized.id = id;
    // 持久状态里的评论要保留 id / isOwn / createdAt（AI 新评论与本地评论混在一起）。
    if (Array.isArray(rawPost.comments) || Array.isArray(rawPost.commentList)) {
      const storedComments = extractForumComments(rawPost.comments ?? rawPost.commentList, {
        createdAt: normalized.createdAt,
        preserveOwn: true,
        preserveIds: true,
      });
      if (storedComments.length > 0) {
        normalized.comments = storedComments;
        normalized.commentCount = Math.max(normalized.commentCount, storedComments.length);
      }
    }
    state.posts[id] = normalized;
  }

  // 按 boards 数组恢复归属与顺序；每个帖子只归入一个板块（第一次出现优先）。
  const placed = new Set<string>();
  const boardKeys: ForumBoard[] = ['pinned', 'nearby', 'discover', 'trending'];
  for (const board of boardKeys) {
    const ids = raw.boards[board];
    if (!Array.isArray(ids)) continue;
    for (const rawId of ids) {
      const id = text(rawId);
      if (!id || placed.has(id) || !state.posts[id]) continue;
      placed.add(id);
      state.posts[id].board = board;
      state.boards[board].push(id);
    }
  }
  // 没被任何 board 引用的帖子，按自身的 board 放回，避免丢数据。
  for (const post of Object.values(state.posts)) {
    if (placed.has(post.id)) continue;
    const fallbackBoard: ForumBoard = normalizeBoard(post.board) ?? 'nearby';
    post.board = fallbackBoard;
    state.boards[fallbackBoard].push(post.id);
    placed.add(post.id);
  }
  // 丢弃没有被任何 board 接受的坏引用？所有 posts 都已放置；无 dangling 清理需要。

  if (Array.isArray(raw.likedPostIds)) {
    const seen = new Set<string>();
    for (const rawId of raw.likedPostIds) {
      const id = text(rawId);
      if (id && state.posts[id] && !seen.has(id)) {
        seen.add(id);
        state.likedPostIds.push(id);
      }
    }
  }
  if (Array.isArray(raw.appliedHashes)) {
    state.appliedHashes = raw.appliedHashes.filter((item): item is string => typeof item === 'string').slice(-FORUM_HASH_LIMIT);
  }
  return state;
}

export function findForumPostByTitleKey(state: ForumState, title: string): ForumPost | undefined {
  const key = normalizeForumTitleKey(title);
  if (!key) return undefined;
  return Object.values(state.posts).find(post => normalizeForumTitleKey(post.title) === key);
}

export function findForumPostByTitle(state: ForumState, title: string): ForumPost | undefined {
  return findForumPostByTitleKey(state, title);
}

export function getForumPost(state: ForumState, postId: string): ForumPost | undefined {
  return state.posts[postId];
}

function excerptOf(content: string): string {
  const flat = content.replace(/\s+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length > 84 ? `${chars.slice(0, 84).join('')}…` : flat;
}

function toPostView(state: ForumState, post: ForumPost, isPinned: boolean): ForumPostView {
  const liked = state.likedPostIds.includes(post.id);
  return {
    post,
    isPinned,
    liked,
    likeCount: post.likes + (liked ? 1 : 0),
    commentCount: Math.max(post.commentCount, post.comments.length),
    excerpt: excerptOf(post.content),
    timeLabel: post.time || post.date || '刚刚',
    authorInitial: Array.from(post.author.trim())[0] || '匿',
  };
}

/** 所有板块的帖子（置顶 → 附近 → 发现 → 热搜），用于搜索/发现等。 */
export function listAllForumPosts(state: ForumState): ForumPost[] {
  const result: ForumPost[] = [];
  const seen = new Set<string>();
  for (const board of ['pinned', 'nearby', 'discover', 'trending'] as ForumBoard[]) {
    for (const id of state.boards[board]) {
      const post = state.posts[id];
      if (!post || seen.has(id)) continue;
      seen.add(id);
      result.push(post);
    }
  }
  return result;
}

export function buildForumListViewModel(
  state: ForumState,
  options: { tab?: ForumUserBoard; query?: string } = {},
): ForumListViewModel {
  const tab: ForumUserBoard = normalizeUserBoard(options.tab) ?? 'nearby';
  const query = text(options.query);
  const counts: Record<ForumBoard, number> = {
    pinned: state.boards.pinned.length,
    nearby: state.boards.nearby.length,
    discover: state.boards.discover.length,
    trending: state.boards.trending.length,
  };
  if (query) {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = listAllForumPosts(state).filter(post => {
      const haystack = `${post.title} ${post.content} ${post.author} ${post.category}`.toLowerCase();
      return tokens.every(token => haystack.includes(token));
    });
    const posts = matches.map(post => toPostView(state, post, post.board === 'pinned'));
    return { tab, query, isSearching: true, pinned: [], posts, total: posts.length, counts, empty: posts.length === 0 };
  }
  const pinned = state.boards.pinned
    .map(id => state.posts[id])
    .filter((post): post is ForumPost => Boolean(post))
    .map(post => toPostView(state, post, true));
  const posts = state.boards[tab]
    .map(id => state.posts[id])
    .filter((post): post is ForumPost => Boolean(post))
    .map(post => toPostView(state, post, false));
  return {
    tab,
    query,
    isSearching: false,
    pinned,
    posts,
    total: pinned.length + posts.length,
    counts,
    empty: pinned.length + posts.length === 0,
  };
}

function commentSortOrder(indices: number[], comments: ForumComment[]): number[] {
  if (indices.length < 2) return indices;
  const allTimed = indices.every(index => minutesOfTime(comments[index]!.time) !== null);
  if (!allTimed) return indices;
  return indices.slice().sort((a, b) => {
    const diff = (minutesOfTime(comments[a]!.time) ?? 0) - (minutesOfTime(comments[b]!.time) ?? 0);
    return diff !== 0 ? diff : a - b;
  });
}

/**
 * 把扁平评论建楼中楼：
 * - 按 `reply.name` + `reply.time` 精确找父评论；同名同时间多条时优先当前评论之前的最近一条；
 *   找不到精确时间时退回“之前最近一条同名评论”；找不到则作为根评论（不丢评论）。
 * - 根评论与每组跟评在有完整 HH:MM 时按时间排序，否则保持数组顺序。
 */
export function buildForumCommentTree(comments: ForumComment[]): ForumCommentNode[] {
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
  const buildNodes = (indices: number[], depth: number, floorStart: number | null): ForumCommentNode[] => {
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

export function buildForumDetailView(state: ForumState, postId: string): ForumDetailView | null {
  const post = state.posts[postId];
  if (!post) return null;
  const view = toPostView(state, post, post.board === 'pinned');
  return {
    post: view,
    comments: buildForumCommentTree(post.comments),
    commentCount: view.commentCount,
    isOwn: post.isOwn === true,
  };
}

export function toggleForumLike(state: ForumState, postId: string, now: number = Date.now()): ForumState {
  if (!state.posts[postId]) return state;
  const liked = state.likedPostIds.includes(postId);
  return {
    ...state,
    likedPostIds: liked ? state.likedPostIds.filter(id => id !== postId) : [...state.likedPostIds, postId],
    updatedAt: now,
  };
}

export function recordForumView(state: ForumState, postId: string, now: number = Date.now()): ForumState {
  const post = state.posts[postId];
  if (!post) return state;
  return {
    ...state,
    posts: { ...state.posts, [postId]: { ...post, views: post.views + 1, updatedAt: now } },
    updatedAt: now,
  };
}

export function publishForumPost(
  state: ForumState,
  input: ForumPublishInput,
  now: number = Date.now(),
): ForumActionResult {
  const title = cleanTitle(input.title);
  const content = text(input.content);
  const category = text(input.category).slice(0, FORUM_CATEGORY_MAX);
  const board = normalizeUserBoard(input.board);
  if (!title) return { ok: false, error: '请填写帖子标题', field: 'title' };
  if (Array.from(title).length > FORUM_TITLE_MAX) {
    return { ok: false, error: `标题不能超过 ${FORUM_TITLE_MAX} 个字`, field: 'title' };
  }
  if (!content) return { ok: false, error: '请填写帖子正文', field: 'content' };
  if (Array.from(content).length > FORUM_CONTENT_MAX) {
    return { ok: false, error: `正文不能超过 ${FORUM_CONTENT_MAX} 个字`, field: 'content' };
  }
  if (!board) return { ok: false, error: '请选择发布板块', field: 'board' };
  if (category && Array.from(category).length > FORUM_CATEGORY_MAX) {
    return { ok: false, error: `分类标签不能超过 ${FORUM_CATEGORY_MAX} 个字`, field: 'category' };
  }
  if (findForumPostByTitleKey(state, title)) {
    return { ok: false, error: '已有同名帖子，换个标题试试', field: 'title' };
  }
  const post: ForumPost = {
    id: createForumId('forum'),
    title,
    author: cleanName(input.author) || '我',
    board,
    content,
    category,
    views: 0,
    likes: 0,
    hot: '',
    time: formatForumClock(now),
    date: formatForumDate(now),
    commentCount: 0,
    comments: [],
    isOwn: true,
    createdAt: now,
    updatedAt: now,
  };
  return {
    ok: true,
    post,
    state: {
      ...state,
      boards: { ...state.boards, [board]: [post.id, ...state.boards[board]] },
      posts: { ...state.posts, [post.id]: post },
      updatedAt: now,
    },
  };
}

export function deleteForumPost(state: ForumState, postId: string, now: number = Date.now()): ForumActionResult {
  const post = state.posts[postId];
  if (!post) return { ok: false, error: '帖子不存在或已被删除' };
  if (!post.isOwn) return { ok: false, error: '只能删除自己发布的帖子' };
  const boards: Record<ForumBoard, string[]> = {
    pinned: state.boards.pinned.filter(id => id !== postId),
    nearby: state.boards.nearby.filter(id => id !== postId),
    discover: state.boards.discover.filter(id => id !== postId),
    trending: state.boards.trending.filter(id => id !== postId),
  };
  const posts = { ...state.posts };
  delete posts[postId];
  return {
    ok: true,
    state: {
      ...state,
      boards,
      posts,
      likedPostIds: state.likedPostIds.filter(id => id !== postId),
      updatedAt: now,
    },
  };
}

export function addForumComment(
  state: ForumState,
  postId: string,
  input: ForumCommentInput,
  options: { now?: number } = {},
): ForumActionResult {
  const now = options.now ?? Date.now();
  const post = state.posts[postId];
  if (!post) return { ok: false, error: '帖子不存在或已被删除' };
  const content = text(input.content);
  if (!content) return { ok: false, error: '评论内容不能为空', field: 'content' };
  if (Array.from(content).length > FORUM_COMMENT_MAX) {
    return { ok: false, error: `评论不能超过 ${FORUM_COMMENT_MAX} 个字`, field: 'content' };
  }
  const name = cleanName(input.name) || '我';
  const time = normalizeForumTime(input.time) || formatForumClock(now);
  let reply: ForumReplyRef | undefined;
  if (input.replyTo) {
    const replyName = cleanName(input.replyTo.name);
    if (replyName) {
      const replyTime = normalizeForumTime(input.replyTo.time);
      reply = replyTime ? { name: replyName, time: replyTime } : { name: replyName };
    }
  }
  const comment: ForumComment = {
    id: createForumId('forum-c'),
    name,
    time,
    c: content,
    reply,
    isOwn: true,
    createdAt: now,
  };
  const comments = [...post.comments, comment];
  const commentCount = Math.max(post.commentCount, post.comments.length) + 1;
  const nextPost: ForumPost = { ...post, comments, commentCount, updatedAt: now };
  return {
    ok: true,
    comment,
    state: {
      ...state,
      posts: { ...state.posts, [postId]: nextPost },
      updatedAt: now,
    },
  };
}

export function deleteForumComment(
  state: ForumState,
  postId: string,
  commentId: string,
  now: number = Date.now(),
): ForumActionResult {
  const post = state.posts[postId];
  if (!post) return { ok: false, error: '帖子不存在或已被删除' };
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
    state: {
      ...state,
      posts: { ...state.posts, [postId]: { ...post, comments: cleaned, commentCount, updatedAt: now } },
      updatedAt: now,
    },
  };
}
