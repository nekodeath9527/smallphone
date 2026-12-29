/**
 * 小手机 2 · V0.2 正文卡片定制排版
 *
 * 给酒馆正文里的 `<phone_message>` 块与各 `phone_*` 小模块做「手机原生」卡片界面：
 * - phone_message → 聊天气泡卡（主视角气泡靠右、发言人 / 时间 / 语音图片标记 / 表情、引用）
 * - forum / forum_post / forum_comment → 论坛帖子卡（板块、标题、作者、正文、互动数、评论楼中楼）
 * - dynamic / dynamic_home / dynamic_reply → 动态流卡（头像、正文、配图描述、点赞评论）
 * - live_list / live → 直播广场 / 直播间卡（主播、房间、弹幕、排行、醒目留言）
 * - email → 邮件列表卡（发件人、主题、预览、已读/星标）
 * - calendar → 日程卡（日期、时间、类型徽标、地点、参与人）
 * - diary → 日记卡（角色、日期、天气、正文）
 * - browser → 搜索卡（搜索词、结果标题、来源、摘要）
 * - map → 地点卡（地图名、地点、子地点、人物）
 * - plot_characters → 人物卡（姓名、身份、外貌、性格、背景）
 * - music / listen_together → 曲目卡 / 一起听卡
 * - call → 通话记录卡
 * - camera → 相册卡
 * - 其它 / 未知 → 返回 false 由调用方走通用字段渲染（兜底不丢信息）
 *
 * 只构造 DOM、全部用 textContent 写入（不注入 HTML）；不依赖 Vue / 酒馆 API。
 */
import type { ChatBodyBlock, ChatBodyPhoneChat, ChatBodyPhoneRow } from './chat-body-format';

type Doc = Document;

interface StateReader {
  /** 序号 -> 网名（角色卡联系人）。没有返回 null。 */
  resolveSeqName?: (seq: string) => string | null;
  /** 聊天编号 -> 注册记录（{ kind, name }）。没有返回 null。 */
  resolveChat?: (chatCode: string) => { kind: 'private' | 'group'; name: string; perspective: string; members: string[] } | null;
  /** 用户显示名（00=我）。 */
  userName?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? '是' : '否';
  return '';
}

function firstText(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = text(record[key]);
    if (value !== '') return value;
  }
  return '';
}

/** 内容字段的候选键（AI 常用中文键名 / 复数形式，取第一个非空）。 */
const CONTENT_KEYS = ['content', 'c', 'text', '正文', '内容', 'body'];
const AUTHOR_KEYS = ['author', 'name', '作者', 'sender', 'nickname'];
const TIME_KEYS = ['time', 'date', '时间', '日期'];

function firstList(record: Record<string, unknown>, keys: string[]): Record<string, unknown>[] {
  for (const key of keys) {
    const items = list(record[key]);
    if (items.length > 0) return items;
  }
  return [];
}

function list(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}

function el(doc: Doc, tag: string, className?: string, content?: string): HTMLElement {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function initialOf(name: string): string {
  const chars = Array.from(name.trim());
  return chars.length > 0 ? chars[0]! : '?';
}

/** 小圆头像（首字）。 */
function avatar(doc: Doc, name: string): HTMLElement {
  const node = el(doc, 'span', 'sp-chat-avatar', initialOf(name || '?'));
  return node;
}

/** 元信息行：`作者 · 时间`。 */
function metaLine(doc: Doc, parts: string[]): HTMLElement | null {
  const clean = parts.filter(part => part !== '');
  if (clean.length === 0) return null;
  return el(doc, 'div', 'sp-chat-meta', clean.join(' · '));
}

function statChip(doc: Doc, label: string, count: unknown): HTMLElement | null {
  const num = typeof count === 'number' && Number.isFinite(count) ? count : Number(text(count));
  if (!Number.isFinite(num) || num === 0) return null;
  return el(doc, 'span', 'sp-chat-stat', `${label} ${num}`);
}

/** 评论列表（论坛/动态共用）：最多展示 max 条。 */
function appendComments(doc: Doc, parent: HTMLElement, comments: unknown, max = 4): void {
  const items = list(comments);
  if (items.length === 0) return;
  const box = el(doc, 'div', 'sp-chat-comments');
  for (const comment of items.slice(0, max)) {
    const row = el(doc, 'div', 'sp-chat-comment');
    const name = firstText(comment, AUTHOR_KEYS);
    const content = firstText(comment, [...CONTENT_KEYS, 'comment']);
    const time = firstText(comment, TIME_KEYS);
    const head = el(doc, 'span', 'sp-chat-comment-name', name || '匿名');
    row.append(head);
    if (time !== '') row.append(el(doc, 'span', 'sp-chat-comment-time', time));
    row.append(el(doc, 'div', 'sp-chat-comment-text', content));
    const reply = comment.reply;
    if (isRecord(reply)) {
      const replyName = firstText(reply, ['name', 'author', 'sender']);
      const replyText = firstText(reply, ['c', 'content', 'text']);
      if (replyName !== '' || replyText !== '') {
        row.append(el(doc, 'div', 'sp-chat-comment-reply', `↳ 回复 ${replyName || '对方'}${replyText !== '' ? `：${replyText}` : ''}`));
      }
    }
    box.append(row);
  }
  if (items.length > max) box.append(el(doc, 'div', 'sp-chat-more', `…还有 ${items.length - max} 条评论`));
  parent.append(box);
}

// ---------------------------------------------------------------------------
// 论坛
// ---------------------------------------------------------------------------

function appendForumPost(doc: Doc, parent: HTMLElement, post: Record<string, unknown>): void {
  const item = el(doc, 'div', 'sp-chat-item sp-chat-post');
  const titleRow = el(doc, 'div', 'sp-chat-post-title-row');
  const title = firstText(post, ['title', 'name', '标题']);
  titleRow.append(el(doc, 'span', 'sp-chat-post-title', title !== '' ? title : '（无标题）'));
  const category = firstText(post, ['category', 'board']);
  if (category !== '') titleRow.append(el(doc, 'span', 'sp-chat-chip', category));
  item.append(titleRow);
  const meta = metaLine(doc, [firstText(post, AUTHOR_KEYS), firstText(post, TIME_KEYS)]);
  if (meta) item.append(meta);
  const content = firstText(post, CONTENT_KEYS);
  if (content !== '') item.append(el(doc, 'div', 'sp-chat-post-content', content));
  const stats = el(doc, 'div', 'sp-chat-stats');
  const forumComments = Array.isArray(post.comments) ? post.comments : (Array.isArray(post.replies) ? post.replies : post.评论);
  for (const chip of [
    statChip(doc, '👍', post.likes),
    statChip(doc, '👁', post.views),
    statChip(doc, '💬', Array.isArray(forumComments) ? forumComments.length : post.commentCount),
  ]) {
    if (chip) stats.append(chip);
  }
  if (stats.childElementCount > 0) item.append(stats);
  appendComments(doc, item, forumComments);
  parent.append(item);
}

function appendForum(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const boards: Array<[string, string]> = [
    ['pinned', '置顶'], ['nearby', '附近'], ['discover', '发现'], ['trending', '热搜'],
  ];
  let any = false;
  const wrapper = isRecord(data.forum) ? data.forum : data;
  for (const [key, label] of boards) {
    const posts = list(wrapper[key]);
    if (posts.length === 0) continue;
    any = true;
    parent.append(el(doc, 'div', 'sp-chat-subtitle', `${label}（${posts.length}）`));
    for (const post of posts.slice(0, 6)) appendForumPost(doc, parent, post);
  }
  return any;
}

function appendForumPostBlock(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const post = isRecord(data.post) ? data.post
    : isRecord(data.forumPost) ? data.forumPost
      : isRecord(data.forum_post) ? data.forum_post
        : data;
  if (firstText(post, ['title', '标题', ...CONTENT_KEYS]) === '') return false;
  appendForumPost(doc, parent, post);
  return true;
}

function appendForumComment(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  if (Array.isArray(data.comments)) {
    appendComments(doc, parent, data.comments, 8);
    return true;
  }
  if (firstText(data, ['c', 'content', 'text']) !== '') {
    appendComments(doc, parent, [data], 8);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// 动态
// ---------------------------------------------------------------------------

function appendDynamicPost(doc: Doc, parent: HTMLElement, post: Record<string, unknown>): void {
  const item = el(doc, 'div', 'sp-chat-item sp-chat-dynamic');
  const head = el(doc, 'div', 'sp-chat-author-row');
  const name = firstText(post, AUTHOR_KEYS);
  head.append(avatar(doc, name), el(doc, 'span', 'sp-chat-author', name || '匿名'));
  const time = firstText(post, TIME_KEYS);
  if (time !== '') head.append(el(doc, 'span', 'sp-chat-meta-inline', time));
  item.append(head);
  const content = firstText(post, CONTENT_KEYS);
  if (content !== '') item.append(el(doc, 'div', 'sp-chat-post-content', content));
  // 配图：字符串 / 字符串数组 / {desc} 对象 / images 数组都收。
  const rawImage = post.image ?? post.images ?? post.配图 ?? post.图片;
  const imageDescs: string[] = [];
  if (isRecord(rawImage)) {
    const desc = firstText(rawImage, ['desc', 'description', 'alt', ...CONTENT_KEYS]);
    if (desc !== '') imageDescs.push(desc);
  } else if (typeof rawImage === 'string' && rawImage.trim() !== '') {
    imageDescs.push(rawImage.trim());
  } else if (Array.isArray(rawImage)) {
    for (const item of rawImage) {
      if (isRecord(item)) {
        const desc = firstText(item, ['desc', 'description', 'alt', ...CONTENT_KEYS]);
        if (desc !== '') imageDescs.push(desc);
      } else if (typeof item === 'string' && item.trim() !== '') {
        imageDescs.push(item.trim());
      }
    }
  }
  for (const desc of imageDescs.slice(0, 4)) item.append(el(doc, 'div', 'sp-chat-image-desc', `🖼 ${desc}`));
  const stats = el(doc, 'div', 'sp-chat-stats');
  const dynamicComments = Array.isArray(post.comments) ? post.comments : (Array.isArray(post.replies) ? post.replies : post.评论);
  const commentCount = Array.isArray(dynamicComments) ? dynamicComments.length : post.commentCount;
  for (const chip of [statChip(doc, '❤️', post.likes ?? post.点赞), statChip(doc, '💬', commentCount)]) {
    if (chip) stats.append(chip);
  }
  if (stats.childElementCount > 0) item.append(stats);
  appendComments(doc, item, dynamicComments, 3);
  parent.append(item);
}

function appendDynamic(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const posts = list(data.posts).length > 0
    ? list(data.posts)
    : (isRecord(data.dynamic) ? list(data.dynamic.posts) : []);
  // AI 有时直接给单条动态（没有 posts 数组）：识别成单条渲染。
  if (posts.length === 0 && firstText(data, CONTENT_KEYS) !== '') {
    appendDynamicPost(doc, parent, data);
    return true;
  }
  if (posts.length === 0) return false;
  for (const post of posts.slice(0, 6)) appendDynamicPost(doc, parent, post);
  return true;
}

function appendDynamicHome(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const name = firstText(data, ['name', 'nickname']);
  if (name === '' && list(data.posts).length === 0) return false;
  const head = el(doc, 'div', 'sp-chat-author-row');
  head.append(avatar(doc, name), el(doc, 'span', 'sp-chat-author', name || '个人主页'));
  parent.append(head);
  const signature = firstText(data, ['signature', 'bio', 'desc']);
  if (signature !== '') parent.append(el(doc, 'div', 'sp-chat-post-content', signature));
  const stats = el(doc, 'div', 'sp-chat-stats');
  for (const chip of [statChip(doc, '粉丝', data.followers), statChip(doc, '关注', data.following), statChip(doc, '动态', list(data.posts).length)]) {
    if (chip) stats.append(chip);
  }
  if (stats.childElementCount > 0) parent.append(stats);
  for (const post of list(data.posts).slice(0, 4)) appendDynamicPost(doc, parent, post);
  return true;
}

function appendDynamicReply(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const target = isRecord(data.target) ? data.target : null;
  if (target) {
    const label = firstText(target, ['name', 'author']);
    const snippet = firstText(target, ['content', 'c', 'text', 'title']);
    if (label !== '' || snippet !== '') {
      parent.append(el(doc, 'div', 'sp-chat-reply-target', `回复 ${label || '对方'}${snippet !== '' ? `：${snippet}` : ''}`));
    }
  }
  if (Array.isArray(data.comments)) {
    appendComments(doc, parent, data.comments, 6);
    return true;
  }
  const single = firstText(data, ['c', 'content', 'text']);
  if (single !== '') {
    appendComments(doc, parent, [{ name: firstText(data, ['name', 'author']), c: single }], 6);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// 直播
// ---------------------------------------------------------------------------

function appendLiveList(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const rooms = list(data.rooms);
  if (rooms.length === 0) return false;
  for (const room of rooms.slice(0, 8)) {
    const item = el(doc, 'div', 'sp-chat-item sp-chat-live-room');
    const head = el(doc, 'div', 'sp-chat-author-row');
    const streamer = firstText(room, ['streamer', 'name']);
    head.append(avatar(doc, streamer), el(doc, 'span', 'sp-chat-author', streamer || '主播'));
    const status = firstText(room, ['status']);
    if (status !== '') head.append(el(doc, 'span', 'sp-chat-chip' + (status === 'ended' || status === '已结束' ? ' sp-chat-chip--muted' : ' sp-chat-chip--live'), status === 'ended' || status === '已结束' ? '已结束' : '直播中'));
    item.append(head);
    const title = firstText(room, ['title', 'roomTitle']);
    if (title !== '') item.append(el(doc, 'div', 'sp-chat-post-title', title));
    const desc = firstText(room, ['roomDesc', 'desc', 'description']);
    if (desc !== '') item.append(el(doc, 'div', 'sp-chat-post-content', desc));
    const stats = el(doc, 'div', 'sp-chat-stats');
    for (const chip of [statChip(doc, '👁', room.viewers), statChip(doc, '❤️', room.likes), statChip(doc, '粉丝', room.followers)]) {
      if (chip) stats.append(chip);
    }
    if (stats.childElementCount > 0) item.append(stats);
    parent.append(item);
  }
  return true;
}

function appendLive(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const room = isRecord(data.room) ? data.room : data;
  const streamer = firstText(room, ['streamer', 'name']);
  const title = firstText(room, ['roomTitle', 'title']);
  if (streamer === '' && title === '' && list(room.contents).length === 0) return false;
  const head = el(doc, 'div', 'sp-chat-author-row');
  head.append(avatar(doc, streamer), el(doc, 'span', 'sp-chat-author', streamer || '主播'));
  if (title !== '') head.append(el(doc, 'span', 'sp-chat-live-title', title));
  parent.append(head);
  const desc = firstText(room, ['roomDesc', 'desc', 'description']);
  if (desc !== '') parent.append(el(doc, 'div', 'sp-chat-post-content', desc));
  const stats = el(doc, 'div', 'sp-chat-stats');
  for (const chip of [statChip(doc, '👁', room.viewers), statChip(doc, '❤️', room.likes), statChip(doc, '粉丝', room.followers)]) {
    if (chip) stats.append(chip);
  }
  if (stats.childElementCount > 0) parent.append(stats);
  const contents = room.contents;
  if (Array.isArray(contents) && contents.length > 0) {
    parent.append(el(doc, 'div', 'sp-chat-subtitle', '直播内容'));
    for (const entry of contents.slice(0, 6)) {
      if (typeof entry === 'string') {
        parent.append(el(doc, 'div', 'sp-chat-live-line', entry));
      } else if (isRecord(entry)) {
        const speaker = firstText(entry, ['speaker', 'name']);
        const said = firstText(entry, ['text', 'content', 'c', 'dialogue']);
        if (said !== '') parent.append(el(doc, 'div', 'sp-chat-live-line', speaker !== '' ? `${speaker}：${said}` : said));
      }
    }
  }
  const ranking = list(room.ranking);
  if (ranking.length > 0) {
    parent.append(el(doc, 'div', 'sp-chat-subtitle', '贡献榜'));
    const line = ranking.slice(0, 5).map(entry => `${firstText(entry, ['name']) || '观众'} ${text(entry.score) || ''}`.trim()).join(' · ');
    parent.append(el(doc, 'div', 'sp-chat-live-line', line));
  }
  const superchat = list(room.superchat);
  if (superchat.length > 0) {
    parent.append(el(doc, 'div', 'sp-chat-subtitle', '醒目留言'));
    for (const sc of superchat.slice(0, 4)) {
      parent.append(el(doc, 'div', 'sp-chat-superchat', `¥${text(sc.amount) || '?'} ${firstText(sc, ['name']) || '观众'}：${firstText(sc, ['text', 'c']) || ''}`));
    }
  }
  const barrage = list(room.barrage);
  if (barrage.length > 0) {
    parent.append(el(doc, 'div', 'sp-chat-subtitle', '弹幕'));
    parent.append(el(doc, 'div', 'sp-chat-live-line', barrage.slice(0, 8).map(b => `${firstText(b, ['name']) || '观众'}：${firstText(b, ['text', 'c']) || ''}`).join('　')));
  }
  return true;
}

// ---------------------------------------------------------------------------
// 邮箱
// ---------------------------------------------------------------------------

function appendEmail(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const emails = list(data.emails);
  if (emails.length === 0) return false;
  for (const email of emails.slice(0, 8)) {
    const item = el(doc, 'div', 'sp-chat-item sp-chat-email');
    const subject = firstText(email, ['subject', 'title']);
    const head = el(doc, 'div', 'sp-chat-email-head');
    if (email.read === false) head.append(el(doc, 'span', 'sp-chat-dot', '●'));
    head.append(el(doc, 'span', 'sp-chat-post-title', subject !== '' ? subject : '（无主题）'));
    if (email.starred === true) head.append(el(doc, 'span', 'sp-chat-star', '★'));
    item.append(head);
    const sender = isRecord(email.sender) ? firstText(email.sender, ['name', 'email']) : firstText(email, ['sender', 'name', 'email']);
    const senderEmail = isRecord(email.sender) ? firstText(email.sender, ['email']) : firstText(email, ['email']);
    const meta = metaLine(doc, [sender, senderEmail, firstText(email, ['time', 'date'])]);
    if (meta) item.append(meta);
    const preview = firstText(email, ['preview']);
    if (preview !== '') item.append(el(doc, 'div', 'sp-chat-post-content', preview));
    const content = firstText(email, ['content', 'body']);
    if (content !== '' && content !== preview) item.append(el(doc, 'div', 'sp-chat-post-content sp-chat-email-body', content));
    parent.append(item);
  }
  return true;
}

// ---------------------------------------------------------------------------
// 日历 / 日记 / 浏览器 / 地图 / 人物 / 音乐 / 通话 / 相机
// ---------------------------------------------------------------------------

const CALENDAR_TYPE_LABEL: Record<string, string> = {
  world: '世界', major: '重大', user: '个人', character: '角色',
};

function appendCalendar(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const events = list(data.events);
  if (events.length === 0) return false;
  for (const event of events.slice(0, 10)) {
    const item = el(doc, 'div', 'sp-chat-item sp-chat-cal');
    const head = el(doc, 'div', 'sp-chat-post-title-row');
    const date = firstText(event, ['date']);
    const time = firstText(event, ['time', 'startTime']);
    head.append(el(doc, 'span', 'sp-chat-cal-date', `${date}${time !== '' ? ` ${time}` : ''}`.trim() || '—'));
    const typeKey = firstText(event, ['type']);
    if (typeKey !== '') head.append(el(doc, 'span', 'sp-chat-chip', CALENDAR_TYPE_LABEL[typeKey] ?? typeKey));
    head.append(el(doc, 'span', 'sp-chat-post-title', firstText(event, ['title']) || '（无标题）'));
    item.append(head);
    const place = firstText(event, ['location', 'place']);
    const people = Array.isArray(event.participants) ? event.participants.map(item => text(item)).filter(Boolean).join('、') : text(event.participants);
    const meta = metaLine(doc, [place, people, firstText(event, ['character'])]);
    if (meta) item.append(meta);
    const content = firstText(event, ['content', 'description', 'desc']);
    if (content !== '') item.append(el(doc, 'div', 'sp-chat-post-content', content));
    const thought = firstText(event, ['thought']);
    if (thought !== '') item.append(el(doc, 'div', 'sp-chat-note', `💭 ${thought}`));
    parent.append(item);
  }
  return true;
}

function appendDiary(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const entries = Array.isArray(data.entries) ? data.entries : [data];
  if (entries.length === 0) return false;
  let any = false;
  for (const raw of entries) {
    if (!isRecord(raw)) continue;
    const content = firstText(raw, ['content', 'text']);
    if (content === '' && firstText(raw, ['character', 'name']) === '') continue;
    any = true;
    const item = el(doc, 'div', 'sp-chat-item sp-chat-diary');
    const head = el(doc, 'div', 'sp-chat-author-row');
    const character = firstText(raw, ['character', 'name']);
    head.append(avatar(doc, character), el(doc, 'span', 'sp-chat-author', character || '日记'));
    const metaBits = [firstText(raw, ['date']), firstText(raw, ['weather'])];
    if (metaBits.some(bit => bit !== '')) head.append(el(doc, 'span', 'sp-chat-meta-inline', metaBits.filter(Boolean).join(' · ')));
    item.append(head);
    if (content !== '') item.append(el(doc, 'div', 'sp-chat-post-content', content));
    const collection = firstText(raw, ['collection', 'souvenir']);
    if (collection !== '') item.append(el(doc, 'div', 'sp-chat-note', `🎁 ${collection}`));
    parent.append(item);
  }
  return any;
}

function appendBrowser(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const query = firstText(data, ['query']);
  const results = list(data.results);
  if (query === '' && results.length === 0) return false;
  if (query !== '') parent.append(el(doc, 'div', 'sp-chat-search-query', `🔍 ${query}`));
  for (const result of results.slice(0, 6)) {
    const item = el(doc, 'div', 'sp-chat-item sp-chat-result');
    item.append(el(doc, 'div', 'sp-chat-post-title', firstText(result, ['title']) || '（无标题）'));
    const meta = metaLine(doc, [firstText(result, ['source', 'site']), firstText(result, ['author']), firstText(result, ['time', 'date'])]);
    if (meta) item.append(meta);
    const preview = firstText(result, ['preview', 'summary']);
    if (preview !== '') item.append(el(doc, 'div', 'sp-chat-post-content', preview));
    const url = firstText(result, ['url']);
    if (url !== '') item.append(el(doc, 'div', 'sp-chat-url', url));
    parent.append(item);
  }
  return true;
}

function appendMap(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const mapName = firstText(data, ['mapName', 'name']);
  const locations = list(data.locations);
  if (mapName === '' && locations.length === 0) return false;
  if (mapName !== '') parent.append(el(doc, 'div', 'sp-chat-map-name', `🗺 ${mapName}`));
  for (const location of locations.slice(0, 8)) {
    const item = el(doc, 'div', 'sp-chat-item sp-chat-place');
    item.append(el(doc, 'div', 'sp-chat-post-title', `📍 ${firstText(location, ['name']) || '地点'}`));
    const description = firstText(location, ['description', 'desc']);
    if (description !== '') item.append(el(doc, 'div', 'sp-chat-post-content', description));
    const subLocations = Array.isArray(location.subLocations) ? location.subLocations.map(entry => text(entry)).filter(Boolean) : [];
    if (subLocations.length > 0) item.append(el(doc, 'div', 'sp-chat-note', `子地点：${subLocations.join('、')}`));
    const characters = list(location.characters);
    if (characters.length > 0) {
      item.append(el(doc, 'div', 'sp-chat-note', characters.slice(0, 6).map(character => `${firstText(character, ['name']) || '人物'}（${firstText(character, ['status', 'state']) || firstText(character, ['location']) || '在此'}）`).join(' · ')));
    }
    parent.append(item);
  }
  return true;
}

function appendPlotCharacters(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const raw = Array.isArray(data.characters) ? data.characters : isRecord(data.character) ? [data.character] : [data];
  const characters = raw.filter(isRecord);
  if (characters.length === 0) return false;
  const fields: Array<[string, string[]]> = [
    ['外貌', ['appearance']], ['性格', ['personality']], ['背景', ['background']], ['关系', ['relation']],
  ];
  for (const character of characters.slice(0, 6)) {
    const name = firstText(character, ['name', 'nickname']);
    if (name === '' && firstText(character, ['identity']) === '') continue;
    const item = el(doc, 'div', 'sp-chat-item sp-chat-character');
    const head = el(doc, 'div', 'sp-chat-author-row');
    head.append(avatar(doc, name), el(doc, 'span', 'sp-chat-author', name || '人物'));
    const identity = firstText(character, ['identity', 'role']);
    if (identity !== '') head.append(el(doc, 'span', 'sp-chat-chip', identity));
    item.append(head);
    const sub = [firstText(character, ['gender']), firstText(character, ['age']) !== '' ? `${firstText(character, ['age'])}岁` : '', firstText(character, ['nickname'])].filter(Boolean).join(' · ');
    if (sub !== '') item.append(el(doc, 'div', 'sp-chat-meta', sub));
    for (const [label, keys] of fields) {
      const value = firstText(character, keys);
      if (value !== '') item.append(el(doc, 'div', 'sp-chat-post-content', `${label}：${value}`));
    }
    parent.append(item);
  }
  return parent.childElementCount > 0;
}

function appendMusic(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const tracks = list(data.songs).length > 0 ? list(data.songs) : list(data.tracks).length > 0 ? list(data.tracks) : list(data.playlist);
  if (tracks.length === 0) return false;
  for (const track of tracks.slice(0, 10)) {
    const item = el(doc, 'div', 'sp-chat-item sp-chat-track');
    item.append(el(doc, 'span', 'sp-chat-track-icon', '🎵'));
    const title = firstText(track, ['title', 'name']);
    const artist = firstText(track, ['artist']);
    const duration = firstText(track, ['duration']);
    item.append(el(doc, 'span', 'sp-chat-track-title', title || '（无标题）'));
    if (artist !== '') item.append(el(doc, 'span', 'sp-chat-track-artist', `— ${artist}`));
    if (duration !== '') item.append(el(doc, 'span', 'sp-chat-meta-inline', duration));
    parent.append(item);
  }
  return true;
}

const CALL_DIRECTION_LABEL: Record<string, string> = {
  incoming: '📞 来电', outgoing: '📲 去电', missed: '📵 未接',
};

function appendCall(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const calls = list(data.calls);
  if (calls.length > 0) {
    for (const call of calls.slice(0, 8)) {
      const item = el(doc, 'div', 'sp-chat-item sp-chat-call');
      const head = el(doc, 'div', 'sp-chat-author-row');
      const name = firstText(call, ['name']);
      head.append(avatar(doc, name), el(doc, 'span', 'sp-chat-author', name || '未知号码'));
      const direction = firstText(call, ['direction']);
      if (direction !== '') head.append(el(doc, 'span', 'sp-chat-chip' + (direction === 'missed' ? ' sp-chat-chip--warn' : ''), CALL_DIRECTION_LABEL[direction] ?? direction));
      item.append(head);
      const meta = metaLine(doc, [firstText(call, ['time', 'date']), firstText(call, ['duration']) !== '' ? `时长 ${firstText(call, ['duration'])}` : '', firstText(call, ['number'])]);
      if (meta) item.append(meta);
      const summary = firstText(call, ['summary', 'content']);
      if (summary !== '') item.append(el(doc, 'div', 'sp-chat-post-content', summary));
      parent.append(item);
    }
    return true;
  }
  // 通话中对白：{name, thought?, content}
  const content = firstText(data, ['content']);
  if (content === '' && firstText(data, ['name']) === '') return false;
  const item = el(doc, 'div', 'sp-chat-item sp-chat-call');
  const name = firstText(data, ['name']);
  item.append(el(doc, 'div', 'sp-chat-author-row', `${name || '对白'}`));
  const thought = firstText(data, ['thought']);
  if (thought !== '') item.append(el(doc, 'div', 'sp-chat-note', `💭 ${thought}`));
  if (content !== '') item.append(el(doc, 'div', 'sp-chat-post-content', content));
  parent.append(item);
  return true;
}

function appendListenTogether(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const name = firstText(data, ['name']);
  const track = firstText(data, ['track', 'title', 'song']);
  const thought = firstText(data, ['thought', 'content']);
  if (name === '' && track === '' && thought === '') return false;
  const item = el(doc, 'div', 'sp-chat-item sp-chat-listen');
  item.append(el(doc, 'div', 'sp-chat-author-row', `🎧 ${name !== '' ? `${name} 和你` : '一起听'}${track !== '' ? ` 正在听《${track}》` : ''}`));
  if (thought !== '') item.append(el(doc, 'div', 'sp-chat-note', `💭 ${thought}`));
  parent.append(item);
  return true;
}

function appendCamera(doc: Doc, parent: HTMLElement, data: Record<string, unknown>): boolean {
  const photo = isRecord(data.photo) ? data.photo : data;
  const image = firstText(photo, ['image', 'description', 'desc', 'caption', 'content']);
  const caption = firstText(photo, ['caption']);
  if (image === '' && caption === '') return false;
  const item = el(doc, 'div', 'sp-chat-item sp-chat-photo');
  item.append(el(doc, 'div', 'sp-chat-photo-frame', `📷 ${image || '照片'}`));
  if (caption !== '' && caption !== image) item.append(el(doc, 'div', 'sp-chat-post-content', caption));
  const meta = metaLine(doc, [firstText(photo, ['date']), firstText(photo, ['time']), firstText(photo, ['location'])]);
  if (meta) item.append(meta);
  parent.append(item);
  return true;
}

// ---------------------------------------------------------------------------
// 入口：按模块类型分派；返回 true 表示已定制渲染（false → 调用方通用字段兜底）
// ---------------------------------------------------------------------------

export function appendModuleBodyCustom(doc: Doc, parent: HTMLElement, block: ChatBodyBlock): boolean {
  if (!block.data) return false;
  const type = block.type.toLowerCase().replace(/[_\s-]+/g, '');
  const data = block.data;
  try {
    switch (type) {
      case 'forum': return appendForum(doc, parent, data);
      case 'forumpost': return appendForumPostBlock(doc, parent, data);
      case 'forumcomment':
      case 'forumreply': return appendForumComment(doc, parent, data);
      case 'dynamic': return appendDynamic(doc, parent, data);
      case 'dynamichome': return appendDynamicHome(doc, parent, data);
      case 'dynamicreply': return appendDynamicReply(doc, parent, data);
      case 'livelist': return appendLiveList(doc, parent, data);
      case 'live': return appendLive(doc, parent, data);
      case 'email': return appendEmail(doc, parent, data);
      case 'calendar': return appendCalendar(doc, parent, data);
      case 'diary': return appendDiary(doc, parent, data);
      case 'browser': return appendBrowser(doc, parent, data);
      case 'map': return appendMap(doc, parent, data);
      case 'plotcharacters':
      case 'plot_characters':
      case 'utility': return appendPlotCharacters(doc, parent, data);
      case 'music': return appendMusic(doc, parent, data);
      case 'call': return appendCall(doc, parent, data);
      case 'listentogether': return appendListenTogether(doc, parent, data);
      case 'camera': return appendCamera(doc, parent, data);
      default: return false;
    }
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// phone_message → 聊天气泡卡
// ---------------------------------------------------------------------------

/** 从正文里拆出 `@20位编号` 引用与普通 @网名（引用 token 从正文里拿掉，单独渲染成小条）。 */
function splitQuotes(textValue: string): { body: string; quotes: string[] } {
  const quotes: string[] = [];
  const body = textValue.replace(/@((?:[0-9A-F]{24}|[0-9A-F]{20}))(?![0-9A-F])/g, (_whole, id: string) => {
    if (!quotes.includes(id)) quotes.push(id);
    return '';
  }).replace(/\s+/g, ' ').trim();
  return { body, quotes };
}

/** 消息体标记 → 气泡内的类型徽标 / 语音图片展示。 */
function renderPhoneBubbleContent(doc: Doc, bubble: HTMLElement, raw: string): void {
  let body = raw.trim();
  // 语音：[语音 8秒] 转写 / [语音 8秒](url) 转写
  const voice = /^\[语音(?:消息)?\s*(?:[:：]\s*)?(?:(\d{1,4})\s*(?:秒钟?|s|sec(?:onds?)?)?\s*)?\](?:\s*\(([^)]+)\))?\s*([\s\S]*)$/.exec(body);
  if (voice !== null) {
    const duration = voice[1] ?? '';
    const transcript = (voice[3] ?? '').trim();
    const chip = el(doc, 'span', 'sp-chat-kind sp-chat-kind--voice', `🎙 语音${duration !== '' ? ` ${duration}秒` : ''}`);
    bubble.append(chip);
    if (transcript !== '') bubble.append(el(doc, 'span', 'sp-chat-msg-text', transcript));
    return;
  }
  // 图片：[图片：描述] / [图片] 描述 / [图片：描述](url)
  const image = /^\[图片(?:消息)?\s*(?:[:：]\s*([^\]\n]*?))?\s*\](?:\s*\(([^)]+)\))?\s*([\s\S]*)$/.exec(body);
  if (image !== null) {
    const desc = [image[1] ?? '', image[3] ?? ''].map(part => part.trim()).filter(Boolean).join(' ');
    const url = (image[2] ?? '').trim();
    const tag = el(doc, 'span', 'sp-chat-kind sp-chat-kind--image', '🖼 图片');
    bubble.append(tag);
    if (desc !== '') bubble.append(el(doc, 'span', 'sp-chat-msg-text', desc));
    if (url !== '' && /^https?:\/\//i.test(url)) {
      const note = el(doc, 'div', 'sp-chat-url', url);
      bubble.append(note);
    }
    return;
  }
  // 其它方括号标记（转账/文件/位置/链接/通话/…）→ 小徽标 + 原正文
  const kindMatch = /^\[([^\]]{1,12})\]\s*([\s\S]*)$/.exec(body);
  if (kindMatch !== null && !/[，。！？,.!?]/.test(kindMatch[1]!)) {
    bubble.append(el(doc, 'span', 'sp-chat-kind', kindMatch[1]!));
    body = (kindMatch[2] ?? '').trim();
  }
  const { body: plain, quotes } = splitQuotes(body);
  if (plain !== '') bubble.append(el(doc, 'span', 'sp-chat-msg-text', plain));
  for (const quote of quotes.slice(0, 2)) {
    bubble.append(el(doc, 'span', 'sp-chat-quote-chip', `↩ 引用 ${quote.slice(-8)}`));
  }
  if (plain === '' && quotes.length === 0) bubble.append(el(doc, 'span', 'sp-chat-msg-text', '（无文字）'));
}

function senderNameOfPhoneRow(row: ChatBodyPhoneRow, chat: ChatBodyPhoneChat, state: StateReader): string {
  // V1.11 名字行：名字直接来自正文（「我」= 用户本人）。
  if (row.senderName === '我') return state.userName ?? '我';
  if (row.senderName) return row.senderName;
  if (row.seq === '00') return state.userName ?? '我';
  const name = state.resolveSeqName?.(row.seq) ?? null;
  if (name !== null && name !== '') return name;
  if (chat.kind === 'private') {
    const registered = state.resolveChat?.(chat.chatCode);
    if (registered && registered.kind === 'private' && registered.name !== '') return registered.name;
  }
  return `序号${row.seq}`;
}

/**
 * 渲染 `<phone_message>` 块为聊天气泡卡正文（返回是否成功）。
 * 标题/摘要由 buildChatBodyCard 负责；这里只画消息线程。
 */
export function appendPhoneMessageBody(doc: Doc, parent: HTMLElement, block: ChatBodyBlock, state: StateReader = {}): boolean {
  const chat = block.phoneChat ?? null;
  if (!chat) {
    if (block.error) {
      parent.append(el(doc, 'div', 'sp-chat-error', `内容块格式未能解析：${block.error}`));
      return true;
    }
    return false;
  }
  const thread = el(doc, 'div', 'sp-chat-thread sp-chat-thread--phone');
  for (const row of chat.rows) {
    const name = senderNameOfPhoneRow(row, chat, state);
    const wrap = el(doc, 'div', `sp-chat-msg${row.me ? ' sp-chat-msg--me' : ' sp-chat-msg--other'}`);
    const meta = el(doc, 'div', 'sp-chat-msg-meta');
    meta.append(el(doc, 'span', 'sp-chat-msg-sender', name), el(doc, 'span', 'sp-chat-msg-time', row.time));
    const bubble = el(doc, 'div', 'sp-chat-bubble');
    renderPhoneBubbleContent(doc, bubble, row.text);
    wrap.append(meta, bubble);
    thread.append(wrap);
  }
  if (chat.rows.length === 0) {
    parent.append(el(doc, 'div', 'sp-chat-empty', '这个手机消息块没有可显示的消息行。'));
    return true;
  }
  parent.append(thread);
  return true;
}

/** phone_message 卡的标题 / 摘要（供 buildChatBodyCard 用）。 */
export function phoneMessageCardSummary(block: ChatBodyBlock, state: StateReader = {}): { icon: string; label: string; brief: string } {
  const chat = block.phoneChat ?? null;
  if (!chat) {
    return { icon: '💬', label: '手机消息', brief: block.error ? '格式未解析' : '' };
  }
  let name = '';
  if (chat.kind === 'group') {
    name = chat.newGroupName ?? (chat.nameToken || state.resolveChat?.(chat.chatCode)?.name || '群聊');
  } else if (chat.kind === 'peek') {
    name = chat.newName ?? '角色对话';
  } else {
    name = chat.newName ?? (chat.nameToken || state.resolveChat?.(chat.chatCode)?.name || '');
  }
  const head = chat.kind === 'group' ? '群聊' : chat.kind === 'peek' ? '偷看' : '私聊';
  const label = `${head}${name !== '' ? ` · ${name}` : ` · ${chat.chatCode}`}`;
  const brief = chat.rows.length > 0 ? `${chat.rows.length} 条消息 · ${chat.time}` : '';
  const icon = chat.kind === 'group' ? '👥' : chat.kind === 'peek' ? '👀' : '💬';
  return { icon, label, brief };
}

export type { ChatBodyPhoneChat, ChatBodyPhoneRow };
