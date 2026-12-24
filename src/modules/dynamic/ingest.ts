/**
 * 动态 AI 内容块 ingest。
 *
 * 支持 type（忽略大小写与下划线/连字符）：
 * - dynamic               动态流 posts[]（带内嵌 comments）；新帖插到 feed 顶部，旧帖合并
 * - dyn                   单条动态（同 feed 帖子）
 * - dynamicHome / homepage  个人主页（按 name 合并主页资料与 posts；不进入首页 feed，除非匹配已有）
 * - dynamicReply / dcm    增量评论（target: name+content / post / ctx.attrs.target）
 * 幂等：同 blockHash 跳过；无 hash 时按 name+content 匹配帖子、按评论内容指纹去重。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import {
  DYNAMIC_HASH_LIMIT,
  createDynamicId,
  createDynamicStateEmpty,
  dynamicCommentMergeKey,
  ensureProfileInState,
  extractDynamicComments,
  findPostByAuthorAndMaybeContent,
  findPostByKeyInState,
  findProfileRaw,
  mergeDynamicComments,
  mergeDynamicPostData,
  normalizeDynamicPost,
  normalizeDynamicState,
  postMatchContentKey,
  postMatchContentKey as normalizeContentKey,
  resetDynamicSourceState,
  validDynamicImageUrl,
} from './view-model';
import type { DynamicComment, DynamicNotificationKind, DynamicPost, DynamicState } from './view-model';

type UnknownRecord = Record<string, unknown>;

const DYNAMIC_MODULE_KEY = 'dynamic';
const RECOGNIZED_KEYS = new Set(['dynamic', 'dyn', 'dynamichome', 'homepage', 'dynamicreply', 'dcm', 'dynamiccomment']);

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

function cleanName(value: unknown): string {
  return text(value).replace(/^@+/, '').trim().slice(0, 24);
}

function nameKey(value: unknown): string {
  return cleanName(value).toLowerCase();
}

function typeKey(type: unknown): string {
  return text(type).toLowerCase().replace(/[\s_-]+/g, '');
}

function readRawDynamicState(state: CardState): unknown {
  try {
    return getModuleState<unknown>(state, DYNAMIC_MODULE_KEY, undefined);
  } catch {
    return undefined;
  }
}

function userNameOf(state: CardState): string {
  try {
    const user = (state as unknown as { profile?: { user?: { nickname?: string; name?: string } } }).profile?.user;
    return resolvePhoneUserDisplayName(user);
  } catch {
    return '我';
  }
}

function addNotification(
  next: DynamicState,
  input: { kind: DynamicNotificationKind; from: string; postId?: string; text: string; source?: AiContentSource },
  now: number,
): void {
  const notification = {
    id: createDynamicId('dyn-notif'),
    kind: input.kind,
    from: input.from || '有人',
    text: input.text,
    createdAt: now,
    read: false,
    ...(input.postId ? { postId: input.postId } : {}),
    ...(input.source ? { source: input.source } : {}),
  };
  next.notifications = [notification, ...next.notifications].slice(0, 100);
}

function applyProfileFields(
  profile: { signature: string; bio?: string; followers: number; following: number; likes: number; email?: string; avatar?: string; dynamicBg?: string; updatedAt: number },
  raw: UnknownRecord,
  options: { includeHomeFields?: boolean; now: number },
): void {
  const signatureSource = raw.signature ?? raw.bio;
  if (signatureSource !== undefined) {
    const signature = text(signatureSource).slice(0, 60);
    if (signature) {
      profile.signature = signature;
      profile.bio = signature;
    }
  }
  if (raw.followers !== undefined) profile.followers = toInt(raw.followers);
  if (raw.following !== undefined) profile.following = toInt(raw.following);
  if (options.includeHomeFields) {
    if (raw.likes !== undefined) profile.likes = toInt(raw.likes);
    const email = text(raw.email).slice(0, 60);
    if (email) profile.email = email;
    const avatar = validDynamicImageUrl(raw.avatar);
    if (avatar) profile.avatar = avatar;
    const dynamicBg = text(raw.dynamicBg ?? raw.dynamic_bg);
    if (dynamicBg) profile.dynamicBg = dynamicBg;
  }
  profile.updatedAt = options.now;
}

/**
 * 把一条动态数据合并进 state；mode：
 * - feed：来自 dynamic 列表新帖（插到首页 feed 顶部）或已有帖合并
 * - home：来自 dynamicHome.posts（不直接进首页 feed，除非匹配已有）
 * - dyn ：单条动态（等同 feed 新帖）
 * 返回是否有写入。
 */
function applyPostRecord(
  next: DynamicState,
  raw: UnknownRecord,
  mode: 'feed' | 'home' | 'dyn',
  now: number,
  source: AiContentSource,
  options: { fallbackName?: string; userName?: string } = {},
): boolean {
  if (!isRecord(raw)) return false;
  const fallbackName = cleanName(options.fallbackName) || '匿名';
  const incoming = normalizeDynamicPost(raw, { now, nameFallback: fallbackName });
  if (!incoming) return false;
  // AI payload 的 isOwn/isMyPost/source 都不可信：isOwn 只由「作者是当前用户本人」决定；
  // 来源凭证只由 ingest 按上下文写入（带 source 的作者本人动态仍按 AI 帖对账）。
  incoming.isOwn = Boolean(options.userName) && nameKey(incoming.name) === nameKey(options.userName);
  incoming.source = source;
  for (const comment of incoming.comments) comment.source = source;

  const existing = (incoming.id && next.posts[incoming.id])
    || findPostByKeyInState(next, incoming.name, incoming.content);
  const userName = cleanName(options.userName) || '我';
  let changed = false;

  if (existing) {
    // 先在合并前记录“新增评论”，用于给本人动态生成评论通知。
    const oldKeys = new Set(existing.comments.map(comment => dynamicCommentMergeKey(comment.name, comment.time, comment.c, comment.reply)));
    const addedComments = incoming.comments.filter(comment => !oldKeys.has(dynamicCommentMergeKey(comment.name, comment.time, comment.c, comment.reply)));
    const merged = mergeDynamicPostData(existing, incoming, now, { preferContent: mode !== 'home' });
    merged.isOwn = existing.isOwn || incoming.isOwn;
    const commentsChanged = merged.comments.length !== existing.comments.length;
    next.posts[existing.id] = merged;
    // 之前只在主页里出现的帖子，现在出现在动态流：补进 feed 顶部（不重复）。
    if (mode !== 'home' && !next.feedOrder.includes(existing.id)) {
      next.feedOrder = [existing.id, ...next.feedOrder];
    }
    const profileBefore = ensureProfileInState(next, merged.name, now);
    // 主页/feed 都记住作者主页里的这篇动态（feed 新帖已在下方处理）。
    if (!profileBefore.postIds.includes(existing.id)) profileBefore.postIds = [existing.id, ...profileBefore.postIds];
    applyProfileFields(profileBefore, raw, { includeHomeFields: false, now });
    if (merged.isOwn && commentsChanged && addedComments.length > 0) {
      for (const comment of addedComments) {
        if (comment.isOwn) continue;
        if (nameKey(comment.name) === nameKey(userName)) continue;
        addNotification(next, {
          kind: 'comment',
          from: comment.name,
          postId: merged.id,
          text: `评论了你的动态：${comment.c.slice(0, 32)}`,
          source,
        }, now);
      }
    }
    changed = true;
  } else {
    // 新帖：id 冲突时换后缀。
    let id = incoming.id;
    let salt = 1;
    while (next.posts[id]) {
      id = `${incoming.id}-${salt}`;
      salt += 1;
    }
    incoming.id = id;
    next.posts[id] = incoming;
    if (mode !== 'home') {
      next.feedOrder = [id, ...next.feedOrder.filter(item => item !== id)];
    }
    const profile = ensureProfileInState(next, incoming.name, now);
    profile.postIds = [id, ...profile.postIds.filter(item => item !== id)];
    applyProfileFields(profile, raw, { includeHomeFields: false, now });
    if (incoming.isOwn && incoming.comments.length > 0) {
      for (const comment of incoming.comments) {
        if (comment.isOwn) continue;
        if (nameKey(comment.name) === nameKey(userName)) continue;
        addNotification(next, {
          kind: 'comment',
          from: comment.name,
          postId: id,
          text: `评论了你的动态：${comment.c.slice(0, 32)}`,
          source,
        }, now);
      }
    }
    changed = true;
  }
  return changed;
}

function applyDynamicList(
  next: DynamicState,
  data: UnknownRecord,
  now: number,
  userName: string,
  contentSource: AiContentSource,
): boolean {
  const source = isRecord(data.dynamic) ? data.dynamic : data;
  const posts = Array.isArray(source.posts) ? source.posts.filter(isRecord) : [];
  let changed = false;
  // 反向处理 + 新帖 unshift：最终顺序与 AI 的 posts 顺序一致，且整体位于旧 feed 之上。
  for (let i = posts.length - 1; i >= 0; i -= 1) {
    if (applyPostRecord(next, posts[i]!, 'feed', now, contentSource, { userName })) changed = true;
  }
  return changed;
}

function applyDynamicHome(
  next: DynamicState,
  data: UnknownRecord,
  ctx: PhoneAppIngestContext,
  now: number,
  userName: string,
  source: AiContentSource,
): boolean {
  const wrapper = isRecord(data.dynamicHome)
    ? data.dynamicHome
    : isRecord(data.dynamic_home)
      ? data.dynamic_home
      : isRecord(data.homepage)
        ? data.homepage
        : isRecord(data.home)
          ? data.home
          : data;
  const name = cleanName(wrapper.name ?? wrapper.character ?? wrapper.nickname ?? ctx?.attrs?.character);
  if (!name) return false;
  const profile = ensureProfileInState(next, name, now);
  applyProfileFields(profile, wrapper, { includeHomeFields: true, now });
  let changed = true; // 主页资料更新本身算一次写入
  const postsRaw = Array.isArray(wrapper.posts) ? wrapper.posts.filter(isRecord) : [];
  for (let i = postsRaw.length - 1; i >= 0; i -= 1) {
    const raw = postsRaw[i]!;
    if (applyPostRecord(next, raw, 'home', now, source, { fallbackName: name, userName })) changed = true;
  }
  return changed;
}

function applyDyn(
  next: DynamicState,
  data: UnknownRecord,
  ctx: PhoneAppIngestContext,
  now: number,
  userName: string,
  source: AiContentSource,
): boolean {
  const wrapper = isRecord(data.dyn)
    ? data.dyn
    : isRecord(data.dynamic_post)
      ? data.dynamic_post
      : isRecord(data.dynamicPost)
        ? data.dynamicPost
        : isRecord(data.post) && (text(data.post.content) || text(data.post.c))
          ? data.post
          : data;
  return applyPostRecord(next, wrapper, 'dyn', now, source, {
    fallbackName: cleanName(ctx?.attrs?.character) || '匿名',
    userName,
  });
}

function readReplyTarget(
  wrapper: UnknownRecord,
  data: UnknownRecord,
  ctx: PhoneAppIngestContext,
): { postId?: string; author: string; content: string } {
  const rawTarget = wrapper.target ?? data.target ?? wrapper.post ?? wrapper.dynamic ?? data.post ?? data.dynamic;
  const result: { postId?: string; author: string; content: string } = { author: '', content: '' };
  if (isRecord(rawTarget)) {
    const postId = text(rawTarget.postId ?? rawTarget.post_id ?? rawTarget.id);
    if (postId) result.postId = postId;
    result.author = cleanName(rawTarget.name ?? rawTarget.author ?? rawTarget.user ?? rawTarget.nickname);
    result.content = text(rawTarget.content ?? rawTarget.c ?? rawTarget.text ?? rawTarget.body);
  } else if (typeof rawTarget === 'string') {
    const raw = rawTarget.trim();
    if (raw && text((ctx as unknown as { attrs?: UnknownRecord })?.attrs?.target) === raw && /^[A-Za-z0-9_-]{6,}$/.test(raw)) {
      result.postId = raw;
    } else {
      result.author = cleanName(raw);
    }
  }
  if (!result.author && !result.postId) {
    const attrTarget = text(wrapper.targetAuthor ?? data.targetAuthor ?? ctx?.attrs?.target ?? ctx?.attrs?.character);
    if (attrTarget) result.author = cleanName(attrTarget);
  }
  return result;
}

function applyReplyBlock(
  next: DynamicState,
  data: UnknownRecord,
  ctx: PhoneAppIngestContext,
  now: number,
  userName: string,
  source: AiContentSource,
): boolean {
  const wrapper = isRecord(data.dynamic_reply)
    ? data.dynamic_reply
    : isRecord(data.dynamicReply)
      ? data.dynamicReply
      : isRecord(data.dynamic_comment)
        ? data.dynamic_comment
        : isRecord(data.dynamicComment)
          ? data.dynamicComment
          : data;
  const target = readReplyTarget(wrapper, data, ctx);
  if (!target.postId && !target.author && !target.content) return false;

  let post: DynamicPost | undefined;
  if (target.postId && next.posts[target.postId]) {
    post = next.posts[target.postId];
  } else if (target.author) {
    post = findPostByAuthorAndMaybeContent(next, target.author, target.content);
  } else if (target.content) {
    const key = postMatchContentKey(target.content);
    post = Object.values(next.posts).find(item => postMatchContentKey(item.content) === key);
  }
  if (!post) return false;

  const commentsSource = wrapper.comments ?? wrapper.replies ?? (isRecord(wrapper.post) ? wrapper.post.comments : undefined);
  let incoming: DynamicComment[];
  if (commentsSource !== undefined) {
    incoming = extractDynamicComments(commentsSource, { createdAt: now });
  } else if (isRecord(wrapper.comment)) {
    incoming = extractDynamicComments(wrapper.comment, { createdAt: now });
  } else {
    incoming = extractDynamicComments(wrapper, { createdAt: now });
  }
  if (incoming.length === 0) return false;
  // AI payload 自带的 source 不采信：新评论一律写入本次 ingest 的真实来源。
  for (const comment of incoming) comment.source = source;

  const existingKeys = new Set(post.comments.map(comment => dynamicCommentMergeKey(comment.name, comment.time, comment.c, comment.reply)));
  const added = incoming.filter(comment => !existingKeys.has(dynamicCommentMergeKey(comment.name, comment.time, comment.c, comment.reply)));
  const merged = mergeDynamicComments(post.comments, incoming);
  const incomingCount = Math.max(
    toInt(wrapper.commentCount),
    toInt(data.commentCount),
    isRecord(wrapper.post) ? toInt(wrapper.post.commentCount) : 0,
  );
  const nextCount = Math.max(post.commentCount, post.comments.length, merged.length, incomingCount);
  if (merged.length === post.comments.length && nextCount === post.commentCount) return false;
  next.posts[post.id] = { ...post, comments: merged, commentCount: nextCount, updatedAt: now };
  if (post.isOwn && added.length > 0) {
    for (const comment of added) {
      if (comment.isOwn) continue;
      if (nameKey(comment.name) === nameKey(userName)) continue;
      addNotification(next, {
        kind: 'comment',
        from: comment.name,
        postId: post.id,
        text: `评论了你的动态：${comment.c.slice(0, 32)}`,
        source,
      }, now);
    }
  }
  return true;
}

function createReplyTestState(): CardState {
  return { schemaVersion: 1, modules: { [DYNAMIC_MODULE_KEY]: createDynamicStateEmpty() } } as unknown as CardState;
}

/**
 * 消费一条解析成功的动态内容块。
 * 返回 true 表示本模块负责该 type（含坏项/无变化，避免捕获器反复重试）；未知 type 返回 false。
 */
export function ingestDynamic(
  state: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
): boolean {
  const key = typeKey(context?.type);
  if (!RECOGNIZED_KEYS.has(key)) return false;
  if (!state || !isRecord(data)) return true;

  const now = Date.now();
  const userName = userNameOf(state);
  const raw = readRawDynamicState(state);
  const next = normalizeDynamicState(raw, { now, fallback: 'empty' });
  const hash = text(context?.blockHash);
  if (hash && next.appliedHashes.includes(hash)) return true;
  const source: AiContentSource = {
    chatId: typeof context?.chatId === 'string' ? context.chatId : '',
    floor: typeof context?.floor === 'number' && Number.isFinite(context.floor) ? Math.floor(context.floor) : null,
    blockHash: hash,
  };

  let changed = false;
  let shouldCreateEmpty = false;
  try {
    if (key === 'dynamic') {
      shouldCreateEmpty = raw === undefined;
      changed = applyDynamicList(next, data, now, userName, source);
    } else if (key === 'dyn') {
      shouldCreateEmpty = raw === undefined;
      changed = applyDyn(next, data, context, now, userName, source);
    } else if (key === 'dynamichome' || key === 'homepage') {
      changed = applyDynamicHome(next, data, context, now, userName, source);
    } else {
      // dynamicReply / dcm / dynamiccomment
      changed = applyReplyBlock(next, data, context, now, userName, source);
    }
  } catch (error) {
    console.warn('[小手机][dynamic] ingest 数据解析失败，已忽略该块：', error);
  }

  if (changed || shouldCreateEmpty) {
    if (hash) next.appliedHashes = [...next.appliedHashes, hash].slice(-DYNAMIC_HASH_LIMIT);
    next.updatedAt = now;
    setModuleState(state, DYNAMIC_MODULE_KEY, next);
  }
  return true;
}

/**
 * 0.2.1 同层重生成/编辑对账：按 chatId+floor 撤销该层上一版本写入的 AI 数据。
 * 只清理带同来源 source 的 AI 动态 / AI 评论 / AI 通知；本地帖、本地评论、本地点赞（pin）、
 * followedNames、主页资料与无 source 旧数据保留。主页里被 AI 覆写过的字段本次不回退（已知边界）。
 * appliedHashes / processed 由共享捕获器统一处理，这里不碰。
 */
export function resetDynamicSource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!state || !scope) return;
  if (typeof scope.chatId !== 'string' || typeof scope.floor !== 'number' || !Number.isFinite(scope.floor)) return;
  const raw = readRawDynamicState(state);
  if (raw === undefined) return;
  const now = Date.now();
  const current = normalizeDynamicState(raw, { now, fallback: 'empty' });
  const result = resetDynamicSourceState(current, { chatId: scope.chatId, floor: Math.floor(scope.floor) }, now);
  if (result.changed) setModuleState(state, DYNAMIC_MODULE_KEY, result.state);
}

// 仅测试/工具：带空 dynamic 模块的最小 CardState。
export function createDynamicIngestTestState(): CardState {
  return createReplyTestState();
}

// 保留引用，防止未使用导出被误删（供后续 ingest 扩展按内容键查找）。
export const __dynamicIngestHelpers = {
  findPostByAuthorAndMaybeContent,
  findPostByKeyInState,
  findProfileRaw,
  normalizeContentKey,
};
