/**
 * 论坛 AI 内容块 ingest。
 *
 * 共享捕获器（app/app-content-capture.ts）在 AI 楼层到达/重生成/回扫时调用它：
 *   ingestForum(state, data, ctx) -> boolean
 * 支持 type（忽略大小写与下划线/连字符）：
 * - forum      四区列表（pinned 可为对象或数组；nearby/discover/trending 为数组）
 * - forumPost  单帖详情（按 title 补全已有帖子 / 新增帖子，默认进 nearby）
 * - forumComment / forumReply  增量评论（按 title 指向帖子；comments 或单条评论）
 * 所有合并幂等：同一 blockHash 直接跳过；无 hash 时按 title / 评论内容指纹去重。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  FORUM_HASH_LIMIT,
  createForumStateEmpty,
  extractForumComments,
  findForumPostByTitleKey,
  mergeForumComments,
  mergeForumPostData,
  normalizeForumPost,
  normalizeForumState,
  normalizeForumTitleKey,
  resetForumSourceState,
} from './view-model';
import type { ForumBoard, ForumComment, ForumPost, ForumState } from './view-model';

type UnknownRecord = Record<string, unknown>;

const FORUM_MODULE_KEY = 'forum';
const RECOGNIZED_KEYS = new Set(['forum', 'forumpost', 'forumcomment', 'forumreply']);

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

function typeKey(type: unknown): string {
  return text(type).toLowerCase().replace(/[\s_-]+/g, '');
}

function listItems(value: unknown): UnknownRecord[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  if (isRecord(value)) return [value];
  return [];
}

function normalizeBoardValue(value: unknown): ForumBoard | null {
  const v = text(value).toLowerCase();
  if (v === 'pinned' || v === 'nearby' || v === 'discover' || v === 'trending') return v;
  return null;
}

function pushBoardId(next: ForumState, board: ForumBoard, id: string): void {
  if (!next.boards[board].includes(id)) next.boards[board].push(id);
}

function removeBoardId(next: ForumState, board: ForumBoard, id: string): void {
  next.boards[board] = next.boards[board].filter(item => item !== id);
}

/** 把一条原始帖子数据合并进 state；返回是否有写入。 */
function applyPostRecord(
  next: ForumState,
  raw: UnknownRecord,
  containerBoard: ForumBoard | null,
  role: 'forum' | 'forumPost',
  now: number,
  source: AiContentSource,
): boolean {
  const initialBoard = containerBoard ?? normalizeBoardValue(raw.board ?? raw.section) ?? (raw.pinned === true || raw.isPinned === true ? 'pinned' : 'nearby');
  const incoming = normalizeForumPost(raw, { board: initialBoard, now, authorFallback: '匿名' });
  if (!incoming) return false;
  // AI payload 的 isOwn/isMyPost/source 都不可信：来源凭证只由 ingest 按上下文写入，AI 帖一律不当成本地帖。
  incoming.source = source;
  incoming.isOwn = false;
  for (const comment of incoming.comments) comment.source = source;
  const existing = (incoming.id && next.posts[incoming.id]) || findForumPostByTitleKey(next, incoming.title);
  if (existing) {
    let targetBoard = existing.board;
    if (containerBoard === 'pinned' && !existing.isOwn && existing.board !== 'pinned') {
      for (const board of ['nearby', 'discover', 'trending'] as ForumBoard[]) removeBoardId(next, board, existing.id);
      targetBoard = 'pinned';
      pushBoardId(next, 'pinned', existing.id);
    }
    const merged = mergeForumPostData(existing, incoming, now, { preferContent: role === 'forumPost' });
    merged.board = targetBoard;
    next.posts[existing.id] = merged;
    pushBoardId(next, targetBoard, existing.id);
    return true;
  }
  const board = incoming.board;
  // 防止 id 碰撞：同 id 但标题不同 → 给新帖换一个稳定 id。
  let id = incoming.id;
  let salt = 1;
  while (next.posts[id]) {
    id = `${incoming.id}-${salt}`;
    salt += 1;
  }
  incoming.id = id;
  if (board === 'pinned') {
    for (const other of ['nearby', 'discover', 'trending'] as ForumBoard[]) removeBoardId(next, other, id);
  }
  next.posts[id] = incoming;
  pushBoardId(next, board, id);
  return true;
}

function applyForumList(
  next: ForumState,
  data: UnknownRecord,
  role: 'forum' | 'forumPost',
  now: number,
  contentSource: AiContentSource,
): boolean {
  let changed = false;
  if (role === 'forum') {
    const source = isRecord(data.forum) ? data.forum : data;
    for (const board of ['pinned', 'nearby', 'discover', 'trending'] as ForumBoard[]) {
      for (const raw of listItems(source[board])) {
        if (applyPostRecord(next, raw, board, role, now, contentSource)) changed = true;
      }
    }
    return changed;
  }
  // forumPost：兼容 { forum_post } / { forumPost } / { post } / 直接对象
  const wrapper = isRecord(data.forum_post)
    ? data.forum_post
    : isRecord(data.forumPost)
      ? data.forumPost
      : isRecord(data.post) && (text(data.post.title) || text(data.post.content))
        ? data.post
        : data;
  if (applyPostRecord(next, wrapper, null, role, now, contentSource)) changed = true;
  return changed;
}

function readTargetTitle(wrapper: UnknownRecord, data: UnknownRecord): string {
  const direct = text(wrapper.title ?? wrapper.postTitle ?? wrapper.threadTitle);
  if (direct) return direct;
  if (isRecord(wrapper.post)) {
    const nested = text(wrapper.post.title ?? wrapper.post.postTitle);
    if (nested) return nested;
  }
  if (isRecord(wrapper.target)) {
    const nested = text(wrapper.target.title ?? wrapper.target.postTitle);
    if (nested) return nested;
  }
  if (typeof wrapper.target === 'string') return wrapper.target.trim();
  if (isRecord(data.post)) {
    const nested = text(data.post.title ?? data.post.postTitle);
    if (nested) return nested;
  }
  if (typeof data.target === 'string') return data.target.trim();
  return '';
}

function findTargetPost(next: ForumState, wrapper: UnknownRecord, data: UnknownRecord): ForumPost | undefined {
  const directId = text(wrapper.postId ?? data.postId);
  if (directId && next.posts[directId]) return next.posts[directId];
  const title = readTargetTitle(wrapper, data);
  if (title) return findForumPostByTitleKey(next, title);
  return undefined;
}

/** 追加（或合并）评论到目标帖子；返回是否有变化。 */
function applyCommentBlock(next: ForumState, data: UnknownRecord, now: number, source: AiContentSource): boolean {
  const wrapper = isRecord(data.forum_comment)
    ? data.forum_comment
    : isRecord(data.forumComment)
      ? data.forumComment
      : isRecord(data.forum_reply)
        ? data.forum_reply
        : isRecord(data.forumReply)
          ? data.forumReply
          : data;
  const post = findTargetPost(next, wrapper, data);
  if (!post) return false;

  const commentSource = wrapper.comments ?? wrapper.replies ?? (isRecord(wrapper.post) ? wrapper.post.comments : undefined);
  let incoming: ForumComment[];
  if (commentSource !== undefined) {
    incoming = extractForumComments(commentSource, { createdAt: now });
  } else {
    // 单条评论（forumReply）或 { reply: {...} } 形式。
    const single = isRecord(wrapper.comment) ? wrapper.comment : wrapper;
    incoming = extractForumComments(single, { createdAt: now });
  }
  if (incoming.length === 0) return false;
  // AI payload 自带的 source 不采信：新评论一律写入本次 ingest 的真实来源。
  for (const comment of incoming) comment.source = source;

  const merged = mergeForumComments(post.comments, incoming);
  if (merged.length === post.comments.length) {
    // 内容相同但计数更高时也更新计数。
    const incomingCount = Math.max(
      toInt(wrapper.commentCount),
      toInt(data.commentCount),
      isRecord(wrapper.post) ? toInt(wrapper.post.commentCount) : 0,
    );
    const nextCount = Math.max(post.commentCount, post.comments.length, merged.length, incomingCount);
    if (nextCount > post.commentCount) {
      next.posts[post.id] = { ...post, commentCount: nextCount, updatedAt: now };
      return true;
    }
    return false;
  }

  const incomingCount = Math.max(
    toInt(wrapper.commentCount),
    toInt(data.commentCount),
    isRecord(wrapper.post) ? toInt(wrapper.post.commentCount) : 0,
  );
  const commentCount = Math.max(post.commentCount, post.comments.length, merged.length, incomingCount);
  next.posts[post.id] = { ...post, comments: merged, commentCount, updatedAt: now };
  return true;
}

function readRawForumState(state: CardState): unknown {
  try {
    return getModuleState<unknown>(state, FORUM_MODULE_KEY, undefined);
  } catch {
    return undefined;
  }
}

/**
 * 消费一条解析成功的论坛内容块。
 * 返回 true 表示本模块负责该 type（即使数据是坏项/无变化，也消费掉，避免捕获器反复重试）；
 * 返回 false 仅表示不认识的 type。
 */
export function ingestForum(
  state: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
): boolean {
  const key = typeKey(context?.type);
  if (!RECOGNIZED_KEYS.has(key)) return false;
  if (!state || !isRecord(data)) return true;

  const now = Date.now();
  const raw = readRawForumState(state);
  const next = normalizeForumState(raw, { now, fallback: 'empty' });
  const hash = text(context?.blockHash);
  if (hash && next.appliedHashes.includes(hash)) return true;
  const source: AiContentSource = {
    chatId: typeof context?.chatId === 'string' ? context.chatId : '',
    floor: typeof context?.floor === 'number' && Number.isFinite(context.floor) ? Math.floor(context.floor) : null,
    blockHash: hash,
  };

  let changed = false;
  let recognisedData = false;
  try {
    if (key === 'forum') {
      recognisedData = true;
      changed = applyForumList(next, data, 'forum', now, source);
    } else if (key === 'forumpost') {
      recognisedData = true;
      changed = applyForumList(next, data, 'forumPost', now, source);
    } else {
      changed = applyCommentBlock(next, data, now, source);
    }
  } catch (error) {
    console.warn('[小手机][forum] ingest 数据解析失败，已忽略该块：', error);
  }

  // 列表/详情块即使没有产出有效数据，也在首次出现时建立状态，避免打开模块又补种演示数据。
  const shouldCreateEmpty = raw === undefined && (key === 'forum' || key === 'forumpost') && recognisedData;
  if (changed || shouldCreateEmpty) {
    if (hash) next.appliedHashes = [...next.appliedHashes, hash].slice(-FORUM_HASH_LIMIT);
    next.updatedAt = now;
    setModuleState(state, FORUM_MODULE_KEY, next);
  }
  return true;
}

/**
 * 0.2.1 同层重生成/编辑对账：按 chatId+floor 撤销该层上一版本写入的 AI 数据。
 * 只清理带同来源 source 的 AI 帖子 / AI 评论；本地帖、本地评论、本地点赞（pin）与无 source 旧数据保留。
 * appliedHashes / processed 由共享捕获器统一处理，这里不碰。
 */
export function resetForumSource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!state || !scope) return;
  if (typeof scope.chatId !== 'string' || typeof scope.floor !== 'number' || !Number.isFinite(scope.floor)) return;
  const raw = readRawForumState(state);
  if (raw === undefined) return;
  const now = Date.now();
  const current = normalizeForumState(raw, { now, fallback: 'empty' });
  const result = resetForumSourceState(current, { chatId: scope.chatId, floor: Math.floor(scope.floor) }, now);
  if (result.changed) setModuleState(state, FORUM_MODULE_KEY, result.state);
}

/** 仅测试/工具用：创建一个带空论坛模块的最小 CardState 壳。 */
export function createForumIngestTestState(): CardState {
  const now = Date.now();
  return { modules: { [FORUM_MODULE_KEY]: createForumStateEmpty(now) }, schemaVersion: 1 } as unknown as CardState;
}
