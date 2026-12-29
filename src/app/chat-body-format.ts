/**
 * 小手机 2 · 酒馆正文渲染（1.2.0）：把 AI 正文里的手机内容块解析成可渲染的数据。
 *
 * 旧版 V6.19 用 32 条「手机正则」把 `<phone_module>` / `<chat_history>` / 正文短消息
 * 在酒馆正文里渲染成折叠卡片，并且能渲染末尾 `<abphone_tail_7f3c91>` 追加块。
 * 新版沿用同一思路，但不再往酒馆全局正则里塞规则：1.5.0 起先让酒馆自己的正则执行完
 * （见 tavern-regex.ts），插件再按块切分这份文本、在正文位置插入占位节点，最后交给酒馆
 * `messageFormatting` 渲染其余 Markdown（见 chat-body-render.ts）。插件正则最低优先级。
 *
 * 本文件只做纯文本解析/摘要（不依赖 DOM），便于测试。
 */
import { parse as parseYaml } from 'yaml';
import { parsePhoneAppAttributes, parseLegacyPhoneModuleBlocks, PHONE_TAG_TYPE_MAP } from '../core/app-content';
import { decodeMessageId20, extractPhoneBlocks, parsePhoneMessageBlock } from '../modules/messages/core/phone-protocol';
import { APP_CARD_TITLES } from '../modules/message-manager/card-view';

export type ChatBodyBlockKind = 'module' | 'chat_history' | 'chat' | 'short' | 'hidden' | 'phone_message';

/** V0.2 `<phone_message>` 块的一条消息行（渲染层用）。 */
export interface ChatBodyPhoneRow {
  /** 发送者序号（2 位 hex）。 */
  seq: string;
  /** 发送者名字（V1.11 名字行：`月月:正文`）；序号行为 null。 */
  senderName?: string | null;
  /** 行首固定下来的 20 位编号（有编号的行；没有为空串）。 */
  id: string;
  /** 正文（含 [标记] / @引用）。 */
  text: string;
  /** 块内第几条（0 开始；用于同分钟秒顺延展示）。 */
  index: number;
  /** 是否主视角本人（气泡靠右）。 */
  me: boolean;
  /** 展示时间（HH:mm 或含秒）。 */
  time: string;
}

/** V0.2 `<phone_message>` 块解析后的展示结构。 */
export interface ChatBodyPhoneChat {
  kind: 'private' | 'group' | 'peek';
  chatCode: string;
  /** 头行写的会话名（V1.11 名字头；写编号的旧块为空串）。 */
  nameToken?: string;
  isNew: boolean;
  perspective: string;
  time: string;
  newName: string | null;
  newGroupName: string | null;
  newMembers: string[];
  rows: ChatBodyPhoneRow[];
}

export interface ChatBodyMessage {
  /** 发言人（私聊为对方网名，群聊为行内发言人）。 */
  sender: string;
  /** HH:mm（原样保留）。 */
  time: string;
  /** 正文（已去掉行首时间/发言人）。 */
  text: string;
  /** 是否我方（`me: true`；新版纯文本格式恒为 false）。 */
  me: boolean;
  /** 消息类型（text / voice / sticker / image / …；旧 chat_history 的 t）。 */
  kind: string;
}

export interface ChatBodyBlock {
  /** 在本次解析结果中的顺序（用于占位节点与数据配对）。 */
  index: number;
  kind: ChatBodyBlockKind;
  /** phone_module 的 type；短标签名；chat_history 的 type；纯文本聊天的 private/group。 */
  type: string;
  /** chat_history 的 target / 纯文本聊天的对象名。 */
  target: string;
  attrs: Record<string, string>;
  /** 原始整块（含标签/标题行）。 */
  raw: string;
  /** 块正文（不含外层标签；纯文本聊天为消息行）。 */
  body: string;
  start: number;
  end: number;
  /** 是否处在 <abphone_tail_7f3c91> / <phone_append> 尾部追加块里。 */
  appended: boolean;
  /** phone_module 解析出的对象（YAML/JSON）；解析失败为 null。 */
  data: Record<string, unknown> | null;
  /** 解析失败原因。 */
  error: string | null;
  /** 聊天类块解析出的消息（纯文本聊天 / chat_history）。 */
  messages: ChatBodyMessage[];
  /** V0.2 `<phone_message>` 块解析结果；非该类型为 null。 */
  phoneChat?: ChatBodyPhoneChat | null;
}

export interface ChatBodyBlockRange {
  openStart: number;
  openEnd: number;
  closeStart: number;
  closeEnd: number;
}

/** 所有会被正文渲染器识别的标签（V0.2 新 phone_* 协议 + 旧格式显示兼容 + 尾部追加包装与旧短消息）。 */
export const CHAT_BODY_TAG_PATTERN = /<(?:phone_[a-z0-9_]+|phone_module|phone_app|chat_history|msg|dyn|dcm|add|add_friend|send_message|abphone_tail_7f3c91|phone_append)\b/i;

/** 纯文本聊天块：`私聊：网名` / `群聊：群名` + 若干 `HH:mm 正文` 行。 */
const PLAIN_CHAT_RE = /^[ \t]*(?:[*#]{1,4}[ \t]*)?(私聊|群聊)[ \t]*[:：][ \t]*([^\n]+?)[ \t]*(?:\*\*)?[ \t]*\n((?:[ \t]*\d{1,2}[:：]\d{2}(?::\d{2})?[^\n]*(?:\n|$))+)/gm;
const MODULE_RE = /<(phone_module|phone_app)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
const CHAT_HISTORY_RE = /<chat_history\b([^>]*)>([\s\S]*?)<\/chat_history\s*>/gi;
const SHORT_RE = /<(msg|dyn|dcm|add|add_friend)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
const HIDDEN_RE = /<send_message\b[^>]*>([\s\S]*?)<\/send_message\s*>/gi;
const CODE_RE = /```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`/g;
const TAIL_RE = /<(abphone_tail_7f3c91|phone_append)\s*>([\s\S]*?)<\/\1\s*>/gi;

/** 旧版正文卡片的标题表（含新版新增块）；查表前统一小写并去掉 _ - 空格。 */
export const CHAT_BODY_TITLES: Readonly<Record<string, string>> = {
  ...APP_CARD_TITLES,
  forumComment: '论坛评论',
  forum_comment: '论坛评论',
  dynamicReply: '动态回复',
  dynamic_reply: '动态回复',
  music: '音乐',
  plotCharacters: '人物生成',
  plot_characters: '人物生成',
  utility: '辅助功能',
  camera: '相机',
  forumPost: '帖子详情',
  forum_post: '帖子详情',
  liveList: '直播广场',
  live_list: '直播广场',
};

export const CHAT_BODY_ICONS: Readonly<Record<string, string>> = {
  forum: '📰',
  forumPost: '📝',
  forum_post: '📝',
  forumComment: '💬',
  forum_comment: '💬',
  dynamic: '🌤️',
  dynamicHome: '👤',
  homepage: '👤',
  dynamicReply: '💬',
  dynamic_reply: '💬',
  liveList: '📺',
  live_list: '📺',
  live: '🎥',
  diary: '📔',
  email: '📧',
  browser: '🔍',
  map: '🗺️',
  calendar: '📅',
  call: '📞',
  listenTogether: '🎧',
  listen_together: '🎧',
  camera: '📷',
  music: '🎵',
  plotCharacters: '🧑',
  plot_characters: '🧑',
  utility: '🧰',
  private: '💬',
  group: '👥',
  peek: '👀',
  add: '👋',
  add_friend: '👋',
  msg: '💬',
  dyn: '🌤️',
  dcm: '💬',
};

/** 字段中文名（用于卡片正文的键值行）。 */
export const CHAT_BODY_FIELD_LABELS: Readonly<Record<string, string>> = {
  name: '名字',
  nickname: '网名',
  title: '标题',
  author: '作者',
  content: '正文',
  c: '正文',
  text: '内容',
  t: '类型',
  me: '我方',
  time: '时间',
  date: '日期',
  sender: '发送人',
  receiver: '收件人',
  email: '邮箱',
  subject: '主题',
  preview: '预览',
  body: '正文',
  comments: '评论',
  replies: '评论',
  images: '配图',
  reply: '回复',
  likes: '点赞',
  views: '浏览',
  category: '分类',
  status: '状态',
  emotion: '情绪',
  location: '地点',
  description: '描述',
  desc: '简介',
  participants: '参与人',
  startTime: '开始',
  endTime: '结束',
  weather: '天气',
  collection: '纪念品',
  url: '链接',
  source: '来源',
  query: '搜索',
  results: '搜索结果',
  events: '日程',
  emails: '邮件',
  rooms: '直播间',
  posts: '动态',
  pinned: '置顶',
  nearby: '附近',
  discover: '发现',
  trending: '热搜',
  streamer: '主播',
  viewers: '观看',
  followers: '粉丝',
  roomDesc: '简介',
  mapName: '地图',
  locations: '地点',
  districts: '区域',
  characters: '人物',
  songs: '歌曲',
  tracks: '曲目',
  playlist: '歌单',
  calls: '通话',
  duration: '时长',
  direction: '方向',
  summary: '摘要',
  identity: '身份',
  appearance: '外貌',
  personality: '性格',
  background: '背景',
  relation: '关系',
  gender: '性别',
  age: '年龄',
  image: '画面',
  caption: '配文',
  weatherIcon: '天气',
  weekday: '星期',
  icon: '图标',
  position: '位置',
  otherCharacters: '其他人物',
  subLocations: '子地点',
  type: '类型',
  onlineStyle: '说话风格',
  signature: '签名',
  bio: '简介',
  isPinned: '置顶',
};

const TYPE_ALIAS: Readonly<Record<string, string>> = {
  forumpost: 'forumPost',
  forum_post: 'forumPost',
  forumcomment: 'forumComment',
  forum_comment: 'forumComment',
  dynamichome: 'dynamicHome',
  dynamic_reply: 'dynamicReply',
  dynamicreply: 'dynamicReply',
  livelist: 'liveList',
  live_list: 'liveList',
  listentogether: 'listenTogether',
  listen_together: 'listenTogether',
  plotcharacters: 'plotCharacters',
  plot_characters: 'plotCharacters',
};

export function normalizeChatBodyType(type: string): string {
  const raw = typeof type === 'string' ? type.trim() : '';
  if (raw === '') return '';
  const key = raw.toLowerCase().replace(/[_\-]/g, '');
  return TYPE_ALIAS[key] ?? key;
}

export function chatBodyTitle(type: string): string {
  const normalized = normalizeChatBodyType(type);
  for (const [key, value] of Object.entries(CHAT_BODY_TITLES)) {
    if (normalizeChatBodyType(key) === normalized) return value;
  }
  return type || '手机内容';
}

export function chatBodyIcon(type: string): string {
  const normalized = normalizeChatBodyType(type);
  for (const [key, value] of Object.entries(CHAT_BODY_ICONS)) {
    if (normalizeChatBodyType(key) === normalized) return value;
  }
  return '📱';
}

/** 去掉正文目标里常见的 Markdown 包裹（加粗/标题/首尾空白）。 */
export function cleanChatTarget(raw: string): string {
  return String(raw ?? '')
    .replace(/^\s*[*#]+\s*/, '')
    .replace(/\s*[*#]+\s*$/, '')
    .replace(/^\s+|\s+$/g, '')
    .trim();
}

function parseAttrMap(source: string): Record<string, string> {
  return parsePhoneAppAttributes(source ?? '');
}

/** 从旧块原文里剥出正文（去掉开闭标签），供纯文本兜底。 */
function stripLegacyBody(raw: string): string {
  return raw.replace(/^<phone_(?:module|app)\b[^>]*>/i, '').replace(/<\/phone_(?:module|app)\s*>$/i, '');
}

/** 从 V0.2 新协议块原文里剥出正文（去掉开闭标签）。 */
function stripLegacyBodyNew(raw: string): string {
  return raw.replace(/^<phone_[a-z0-9_]+\s*>/i, '').replace(/<\/phone_[a-z0-9_]+\s*>$/i, '');
}

function collectCodeRanges(text: string): Array<{ start: number; end: number }> {
  const ranges: Array<{ start: number; end: number }> = [];
  for (const match of text.matchAll(CODE_RE)) {
    if (typeof match.index !== 'number') continue;
    ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  return ranges;
}

function inRanges(position: number, ranges: ReadonlyArray<{ start: number; end: number }>): boolean {
  return ranges.some(range => position >= range.start && position < range.end);
}

/** 收集尾部追加包装（<abphone_tail_7f3c91> / <phone_append>）的范围。 */
export function collectTailRanges(text: string): ChatBodyBlockRange[] {
  const ranges: ChatBodyBlockRange[] = [];
  for (const match of text.matchAll(TAIL_RE)) {
    if (typeof match.index !== 'number') continue;
    const openEnd = match.index + match[0].indexOf('>') + 1;
    const closeStart = match.index + match[0].lastIndexOf('</');
    const closeEnd = match.index + match[0].length;
    ranges.push({ openStart: match.index, openEnd, closeStart, closeEnd });
  }
  return ranges;
}

function isAppended(start: number, end: number, tailRanges: readonly ChatBodyBlockRange[]): boolean {
  return tailRanges.some(range => start >= range.openEnd && end <= range.closeStart);
}

const LINE_RE = /^[ \t]*(\d{1,2})[:：](\d{2})(?::(\d{2}))?[ \t]+(.*)$/;

function normalizeTime(rawHour: string, rawMinute: string, rawSecond: string | undefined): string {
  const hh = String(Number(rawHour)).padStart(2, '0');
  const mm = String(Number(rawMinute)).padStart(2, '0');
  return rawSecond === undefined ? `${hh}:${mm}` : `${hh}:${mm}:${rawSecond}`;
}

function parsePlainMessages(mode: 'private' | 'group', target: string, body: string): ChatBodyMessage[] {
  const messages: ChatBodyMessage[] = [];
  for (const line of body.split('\n')) {
    const match = line.match(LINE_RE);
    if (!match) continue;
    const time = normalizeTime(match[1]!, match[2]!, match[3]);
    let rest = (match[4] ?? '').trim();
    if (rest === '') continue;
    // 去掉 AI 可能加粗的行内 markdown；不做 HTML 解析。
    rest = rest.replace(/^\*\*(.*)\*\*$/, '$1').trim();
    if (mode === 'private') {
      messages.push({ sender: target, time, text: rest, me: false, kind: 'text' });
    } else {
      const parts = rest.match(/^(\S+)[ \t]+(.*)$/);
      if (!parts) {
        messages.push({ sender: rest, time, text: '', me: false, kind: 'text' });
      } else {
        messages.push({ sender: parts[1]!, time, text: (parts[2] ?? '').trim(), me: false, kind: 'text' });
      }
    }
  }
  return messages;
}

function pickString(record: Record<string, unknown> | null, keys: string[]): string {
  if (!record) return '';
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return '';
}

function parseChatHistoryMessages(
  data: Record<string, unknown> | null,
  target: string,
  type: string,
): ChatBodyMessage[] {
  if (!data) return [];
  const rawMessages = Array.isArray(data.messages) ? data.messages : [];
  const messages: ChatBodyMessage[] = [];
  for (const raw of rawMessages) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const record = raw as Record<string, unknown>;
    const senderRaw = record.sender ?? record.name ?? target;
    const kind = typeof record.t === 'string' ? record.t : typeof record.type === 'string' ? record.type : 'text';
    const time = typeof record.time === 'string' ? record.time : '';
    const text = pickString(record, ['c', 'content', 'text', 'message']);
    if (text === '' && kind === 'text') continue;
    messages.push({
      sender: typeof senderRaw === 'string' ? senderRaw : target,
      time,
      text,
      me: record.me === true,
      kind,
    });
  }
  // 兼容旧版 `{ group_message: { messages: [...] } }` 包装。
  const groupMessage = data.group_message;
  if (messages.length === 0 && groupMessage && typeof groupMessage === 'object' && !Array.isArray(groupMessage)) {
    return parseChatHistoryMessages(groupMessage as Record<string, unknown>, target, type);
  }
  return messages;
}

/**
 * 解析一条 AI 正文里的全部手机块（跳过代码围栏/行内代码里的示例），按出现顺序返回。
 * 只做解析，不改写原文。重叠的匹配保留外层块（例如 phone_module 里的 <msg> 不算独立块）。
 */
export function parseChatBodyBlocks(raw: string): ChatBodyBlock[] {
  const source = typeof raw === 'string' ? raw : '';
  if (!source) return [];
  // 快速路径：普通剧情正文（没有任何手机标签 / 私聊群聊标题）直接返回，避免每次 DOM 观察都跑全部正则。
  if (!CHAT_BODY_TAG_PATTERN.test(source) && !/^[ \t]*(?:[*#]{1,4}[ \t]*)?(?:私聊|群聊)[ \t]*[:：]/m.test(source)) {
    return [];
  }
  const codeRanges = collectCodeRanges(source);
  const tailRanges = collectTailRanges(source);

  type Candidate = {
    start: number;
    end: number;
    kind: ChatBodyBlockKind;
    raw: string;
    body: string;
    attrsRaw: string;
    type: string;
    target: string;
  };
  const candidates: Candidate[] = [];

  const push = (candidate: Candidate): void => {
    if (inRanges(candidate.start, codeRanges)) return;
    candidates.push(candidate);
  };

  // V0.2 新协议：全部 phone_* 标签（phone_message 走专用聊天卡；其余走模块卡；未知标签渲染成折叠卡）。
  for (const tagBlock of extractPhoneBlocks(source)) {
    if (inRanges(tagBlock.start, codeRanges)) continue;
    if (tagBlock.tag === 'phone_message') {
      push({
        start: tagBlock.start,
        end: tagBlock.end,
        kind: 'phone_message',
        raw: tagBlock.raw,
        body: tagBlock.body,
        attrsRaw: '',
        type: 'message',
        target: '',
      });
      continue;
    }
    push({
      start: tagBlock.start,
      end: tagBlock.end,
      kind: 'module',
      raw: tagBlock.raw,
      body: tagBlock.body,
      attrsRaw: '',
      type: PHONE_TAG_TYPE_MAP[tagBlock.tag] ?? tagBlock.tag.slice('phone_'.length),
      target: '',
    });
  }
  // 旧格式显示兼容（§6：不再入库，旧楼层正文仍渲染卡片）。
  for (const legacy of parseLegacyPhoneModuleBlocks(source)) {
    const start = source.indexOf(legacy.raw);
    if (start < 0) continue;
    push({
      start,
      end: start + legacy.raw.length,
      kind: 'module',
      raw: legacy.raw,
      body: stripLegacyBody(legacy.raw),
      attrsRaw: '',
      type: legacy.type,
      target: '',
    });
  }
  for (const match of source.matchAll(CHAT_HISTORY_RE)) {
    if (typeof match.index !== 'number') continue;
    push({
      start: match.index,
      end: match.index + match[0].length,
      kind: 'chat_history',
      raw: match[0],
      body: match[2] ?? '',
      attrsRaw: match[1] ?? '',
      type: '',
      target: '',
    });
  }
  for (const match of source.matchAll(PLAIN_CHAT_RE)) {
    if (typeof match.index !== 'number') continue;
    push({
      start: match.index,
      end: match.index + match[0].length,
      kind: 'chat',
      raw: match[0],
      body: match[3] ?? '',
      attrsRaw: '',
      type: match[1] === '群聊' ? 'group' : 'private',
      target: cleanChatTarget(match[2] ?? ''),
    });
  }
  for (const match of source.matchAll(SHORT_RE)) {
    if (typeof match.index !== 'number') continue;
    push({
      start: match.index,
      end: match.index + match[0].length,
      kind: 'short',
      raw: match[0],
      body: match[2] ?? '',
      attrsRaw: '',
      type: match[1]!.toLowerCase(),
      target: '',
    });
  }
  for (const match of source.matchAll(HIDDEN_RE)) {
    if (typeof match.index !== 'number') continue;
    push({
      start: match.index,
      end: match.index + match[0].length,
      kind: 'hidden',
      raw: match[0],
      body: match[1] ?? '',
      attrsRaw: '',
      type: 'send_message',
      target: '',
    });
  }

  // 按起点排序；起点相同取最长（外层优先）；丢弃与外层重叠的内层匹配。
  candidates.sort((left, right) => (left.start - right.start) || (right.end - right.start) - (left.end - left.start));
  const accepted: Candidate[] = [];
  let lastEnd = -1;
  for (const candidate of candidates) {
    if (candidate.start < lastEnd) continue;
    accepted.push(candidate);
    lastEnd = candidate.end;
  }

  return accepted.map((candidate, index) => {
    const attrs = parseAttrMap(candidate.attrsRaw);
    let type = candidate.type;
    let target = candidate.target;
    let data: Record<string, unknown> | null = null;
    let error: string | null = null;
    let messages: ChatBodyMessage[] = [];
    let phoneChat: ChatBodyPhoneChat | null = null;

    if (candidate.kind === 'phone_message') {
      const parsed = parsePhoneMessageBlock(candidate.body);
      if (parsed.header === null || parsed.headerError !== null) {
        error = parsed.headerError ?? 'phone_message 块缺少有效头行';
      } else {
        const header = parsed.header;
        const total = parsed.rows.length;
        const rows: ChatBodyPhoneRow[] = parsed.rows.map((row, index) => {
          let time = header.time;
          if (row.datetime !== null) {
            // V1.12：行内自带 [YYYY-MM-DD HH:mm:ss] 的行直接按行内时间展示（精确到秒）。
            time = row.datetime.slice(11);
          } else if (row.fixedId !== null) {
            // 已固定编号的行：展示时间以编号里的墙上时间为准（尾部追加块里可能跨分钟/含秒）。
            const decoded = decodeMessageId20(row.fixedId);
            if (decoded !== null) time = decoded.time;
          } else if (index > 0 && header.time !== '') {
            // 同块同分钟：第 n 条秒 +n（满 60 顺延下一分钟）——纯展示。
            let minute = Number(header.time.slice(3, 5)) + Math.floor(index / 60);
            let hour = Number(header.time.slice(0, 2)) + Math.floor(minute / 60);
            minute %= 60;
            hour %= 24;
            time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(index % 60).padStart(2, '0')}`;
          }
          return {
            seq: row.seq,
            senderName: row.senderName,
            id: row.fixedId ?? '',
            text: row.text,
            index,
            me: row.seq === header.perspective || row.senderName === '我',
            time,
          };
        });
        phoneChat = {
          kind: header.kind,
          chatCode: header.chatCode,
          nameToken: header.nameToken,
          isNew: header.isNew,
          perspective: header.perspective,
          time: header.time,
          newName: header.newName,
          newGroupName: header.newGroupName,
          newMembers: header.newMembers,
          rows,
        };
        // 同时填一份 messages（供旧渲染路径/摘要兜底使用）。
        messages = rows.map(row => ({
          sender: row.senderName ?? row.seq,
          time: row.time,
          text: row.text,
          me: row.me,
          kind: 'text',
        }));
        type = header.kind === 'group' ? 'group' : header.kind === 'peek' ? 'peek' : 'private';
        target = header.kind === 'group'
          ? (header.newGroupName ?? (header.nameToken || header.chatCode))
          : (header.newName ?? (header.nameToken || header.chatCode));
        void total;
      }
    } else if (candidate.kind === 'module') {
      // V0.2 新协议块（phone_forum 等）从 raw 剥标签后按 JSON 解析；
      // 旧格式块（phone_module/phone_app）走显示层专用解析（YAML/JSON 兼容）。
      const isLegacyModule = /^<phone_(?:module|app)\b/i.test(candidate.raw.trim());
      if (isLegacyModule) {
        const legacy = parseLegacyPhoneModuleBlocks(candidate.raw)[0];
        type = legacy?.type ?? (attrs.type ?? '').toLowerCase();
        data = legacy?.data ?? null;
        error = legacy?.error ?? (type ? null : 'missing/invalid type');
      } else {
        const body = stripLegacyBodyNew(candidate.raw);
        try {
          const parsed = JSON.parse(body) as unknown;
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            data = parsed as Record<string, unknown>;
          } else {
            error = 'root is not an object';
          }
        } catch (error2) {
          error = error2 instanceof Error ? error2.message : String(error2);
        }
      }
    } else if (candidate.kind === 'chat_history') {
      type = (attrs.type ?? 'private').toLowerCase();
      target = cleanChatTarget(attrs.target ?? '');
      try {
        const parsed = parseYaml(candidate.body) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          data = parsed as Record<string, unknown>;
        } else {
          error = '聊天记录格式无法解析';
        }
      } catch (err) {
        error = err instanceof Error ? err.message : String(err);
      }
      messages = parseChatHistoryMessages(data, target, type);
      if (type === 'peek' && messages.length > 0) {
        // peek 的发言人在每条的 name/sender 上；target 只是会话名。
      }
    } else if (candidate.kind === 'chat') {
      messages = parsePlainMessages(type === 'group' ? 'group' : 'private', target, candidate.body);
    } else if (candidate.kind === 'short') {
      try {
        const parsed = parseYaml(candidate.body) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed as Record<string, unknown>;
      } catch {
        // 短消息允许纯文本，解析失败不报错。
      }
    }

    return {
      index,
      kind: candidate.kind,
      type,
      target,
      attrs,
      raw: candidate.raw,
      body: candidate.body,
      start: candidate.start,
      end: candidate.end,
      appended: isAppended(candidate.start, candidate.end, tailRanges),
      data,
      error,
      messages,
      phoneChat,
    };
  });
}

/** 摘要用：找出 data 里的第一个非空字符串（按顺序）。 */
export function firstStringField(data: Record<string, unknown> | null, keys: readonly string[]): string {
  return pickString(data, [...keys]);
}

function arrayField(data: Record<string, unknown> | null, keys: readonly string[]): unknown[] {
  if (!data) return [];
  for (const key of keys) {
    const value = data[key];
    if (Array.isArray(value)) return value;
  }
  return [];
}

function clipBrief(text: string, limit = 44): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length <= limit ? flat : `${chars.slice(0, limit).join('')}…`;
}

function firstObjectField(data: Record<string, unknown> | null, keys: readonly string[]): Record<string, unknown> | null {
  if (!data) return null;
  for (const key of keys) {
    const value = data[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  }
  return null;
}

/** 模块卡片的一句话摘要（旧版卡片副标题的对应物；给所有小模块都兜底）。 */
export function moduleBrief(type: string, data: Record<string, unknown> | null): string {
  const normalized = normalizeChatBodyType(type);
  switch (normalized) {
    case 'forum': {
      const boards = ['pinned', 'nearby', 'discover', 'trending', 'posts'];
      let total = 0;
      let firstTitle = '';
      for (const key of boards) {
        const list = arrayField(data, [key]);
        total += list.length;
        if (!firstTitle && list.length > 0) {
          const item = list[0];
          firstTitle = item && typeof item === 'object' ? pickString(item as Record<string, unknown>, ['title', 'content', 'c']) : String(item ?? '');
        }
      }
      if (!firstTitle) firstTitle = pickString(firstObjectField(data, ['post', 'forumPost']), ['title']);
      if (total === 0 && firstTitle === '') {
        const post = firstObjectField(data, ['post', 'forumPost']);
        if (post) return clipBrief(pickString(post, ['title', 'content']));
        return '新帖子';
      }
      const count = total > 0 ? `${total} 帖` : '';
      return clipBrief([count, firstTitle].filter(Boolean).join(' · '));
    }
    case 'forumPost': {
      const post = firstObjectField(data, ['post']) ?? data;
      const title = pickString(post, ['title', 'content']);
      const author = pickString(post, ['author', 'name']);
      return clipBrief([title, author].filter(Boolean).join(' · ')) || '帖子详情';
    }
    case 'forumComment':
    case 'dynamicReply':
      return clipBrief(firstStringField(data, ['content', 'c', 'comment', 'reply', 'text'])) || chatBodyTitle(type);
    case 'dynamic': {
      const posts = arrayField(data, ['posts']);
      const first = posts[0];
      const firstText = first && typeof first === 'object' ? pickString(first as Record<string, unknown>, ['content', 'c']) : '';
      return clipBrief([posts.length > 0 ? `${posts.length} 条` : '', firstText].filter(Boolean).join(' · ')) || '新动态';
    }
    case 'dynamicHome': {
      const posts = arrayField(data, ['posts']);
      return clipBrief([pickString(data, ['name']), posts.length > 0 ? `${posts.length} 条动态` : ''].filter(Boolean).join(' · ')) || '个人主页';
    }
    case 'liveList': {
      const rooms = arrayField(data, ['rooms']);
      const first = rooms[0];
      const firstTitle = first && typeof first === 'object' ? pickString(first as Record<string, unknown>, ['title', 'streamer']) : '';
      return clipBrief([rooms.length > 0 ? `${rooms.length} 间` : '', firstTitle].filter(Boolean).join(' · ')) || '直播广场';
    }
    case 'live': {
      const room = firstObjectField(data, ['room']) ?? data;
      return clipBrief([pickString(room, ['streamer', 'name']), pickString(room, ['title', 'roomTitle'])].filter(Boolean).join(' · ')) || '直播间';
    }
    case 'email': {
      const emails = arrayField(data, ['emails']);
      const first = emails[0];
      const firstSubject = first && typeof first === 'object' ? pickString(first as Record<string, unknown>, ['subject', 'preview']) : '';
      return clipBrief([emails.length > 0 ? `${emails.length} 封` : '', firstSubject].filter(Boolean).join(' · ')) || '新邮件';
    }
    case 'calendar': {
      const events = arrayField(data, ['events']);
      const first = events[0];
      const firstTitle = first && typeof first === 'object' ? pickString(first as Record<string, unknown>, ['title', 'description']) : '';
      return clipBrief([events.length > 0 ? `${events.length} 项` : '', firstTitle].filter(Boolean).join(' · ')) || '新日程';
    }
    case 'diary':
      return clipBrief([pickString(data, ['character', 'name']), pickString(data, ['date'])].filter(Boolean).join(' · ')) || '日记';
    case 'browser': {
      const results = arrayField(data, ['results']);
      return clipBrief([pickString(data, ['query']), results.length > 0 ? `${results.length} 条结果` : ''].filter(Boolean).join(' · ')) || '搜索结果';
    }
    case 'map': {
      const locations = arrayField(data, ['locations']);
      return clipBrief([pickString(data, ['mapName']), locations.length > 0 ? `${locations.length} 个地点` : ''].filter(Boolean).join(' · ')) || '地图';
    }
    case 'plotCharacters': {
      const characters = arrayField(data, ['characters']);
      const names = characters
        .map(item => (item && typeof item === 'object' ? pickString(item as Record<string, unknown>, ['name', 'nickname']) : ''))
        .filter(Boolean);
      return clipBrief(names.length > 0 ? `${names.length} 人 · ${names.join('、')}` : pickString(data, ['name'])) || '人物设定';
    }
    case 'call': {
      const calls = arrayField(data, ['calls']);
      const first = calls[0];
      if (first && typeof first === 'object') {
        const record = first as Record<string, unknown>;
        return clipBrief([pickString(record, ['name']), pickString(record, ['duration', 'summary', 'content'])].filter(Boolean).join(' · ')) || '通话';
      }
      return clipBrief([pickString(data, ['name']), pickString(data, ['thought', 'content'])].filter(Boolean).join(' · ')) || '通话';
    }
    case 'music': {
      const tracks = arrayField(data, ['songs', 'tracks', 'playlist']);
      const first = tracks[0];
      const firstTitle = first && typeof first === 'object' ? pickString(first as Record<string, unknown>, ['title', 'name']) : '';
      return clipBrief([tracks.length > 0 ? `${tracks.length} 首` : '', firstTitle].filter(Boolean).join(' · ')) || '音乐';
    }
    case 'camera':
      return clipBrief(pickString(data, ['caption', 'description', 'image', 'content'])) || '相机';
    case 'listenTogether': {
      return clipBrief([pickString(data, ['name']), pickString(data, ['track', 'title'])].filter(Boolean).join(' · ')) || '一起听';
    }
    default: {
      const brief = pickString(data, ['title', 'content', 'c', 'preview', 'name', 'description']);
      if (brief !== '') return clipBrief(brief);
      const count = arrayField(data, ['posts', 'items', 'results', 'events', 'messages']).length;
      return count > 0 ? `${count} 项` : chatBodyTitle(type);
    }
  }
}

/** 解析短消息块：优先 YAML/JSON 对象，失败则按纯文本显示。 */
export function shortBlockText(block: ChatBodyBlock): string {
  if (block.data) {
    return pickString(block.data, ['c', 'content', 'text', 'title', 'name', 'preview']) || block.body.trim();
  }
  return block.body.trim();
}

export interface ChatBodyRenderText {
  /** 把块替换成占位节点的正文（仍交给酒馆 messageFormatting 渲染 Markdown）。 */
  text: string;
  /** 每个占位节点对应的块（顺序与 data-sp-block-index 一致）。 */
  blocks: ChatBodyBlock[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fallbackLabel(block: ChatBodyBlock): string {
  if (block.kind === 'module') return `📱 ${chatBodyTitle(block.type)}`;
  if (block.kind === 'phone_message') {
    const title = block.type === 'group' ? '群聊' : block.type === 'peek' ? '角色对话' : '私聊';
    return `💬 ${title}${block.target ? ` · ${block.target}` : ''}`;
  }
  if (block.kind === 'chat_history') {
    const title = block.type === 'group' ? '群聊' : block.type === 'peek' ? '角色对话' : '私聊';
    return `💬 ${title}${block.target ? ` · ${block.target}` : ''}`;
  }
  if (block.kind === 'chat') return block.type === 'group' ? `👥 群聊 · ${block.target}` : `💬 私聊 · ${block.target}`;
  return '💬 手机消息';
}

/**
 * 把原文里的手机块替换成占位节点（并隐藏尾部追加包装 / send_message 指令）。
 * 占位节点里带一份纯文本兜底（即使渲染脚本未接管，也还能看懂内容）。
 */
export function renderChatBodyText(raw: string, blocks: readonly ChatBodyBlock[]): ChatBodyRenderText {
  const source = typeof raw === 'string' ? raw : '';
  if (blocks.length === 0) return { text: source, blocks: [] };
  const sorted = [...blocks].sort((left, right) => left.start - right.start);
  let output = '';
  let cursor = 0;
  for (const block of sorted) {
    if (block.start < cursor) continue;
    let between = source.slice(cursor, block.start);
    // 去掉尾部追加包装（正文中只作为标记，不需要显示）；块本身会带「尾部追加」徽标。
    between = between.replace(/<\/?(?:abphone_tail_7f3c91|phone_append)\s*>/gi, '');
    output += between;
    if (block.kind !== 'hidden') {
      const label = fallbackLabel(block);
      const fallbackBody = block.kind === 'chat' || block.kind === 'chat_history'
        ? block.body
        : block.body;
      output += `\n\n<div data-sp-chat-slot="${block.kind}" data-sp-block-index="${block.index}"><details class="sp-chat-fallback"><summary>${escapeHtml(label)}${block.appended ? '（尾部追加）' : ''}</summary><pre>${escapeHtml(fallbackBody)}</pre></details></div>\n\n`;
    }
    cursor = block.end;
  }
  let tail = source.slice(cursor);
  tail = tail.replace(/<\/?(?:abphone_tail_7f3c91|phone_append)\s*>/gi, '');
  output += tail;
  output = output.replace(/<\/?(?:abphone_tail_7f3c91|phone_append)\s*>/gi, '');
  return { text: output, blocks: sorted };
}

/** JSON/YAML 数据的可读回退文本（用于未识别类型/解析失败）。 */
export function rawBlockText(block: ChatBodyBlock): string {
  return block.body.trim();
}
