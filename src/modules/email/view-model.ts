/**
 * 邮箱模块 · 纯数据层（normalize / 空初始状态 / 选择器 / 动作 / UI 状态）。
 *
 * 本地数据全部存在角色卡 `state.modules.email`，不联网、不调用外部 API。
 * AI 内容块（`<phone_module type="email">`）由 ingest.ts 归一化后合并进来；
 * 这里同时提供不依赖 Vue 的纯函数，方便单测与 UI 薄封装。
 * 演示邮件只在测试显式调用 `createDemoEmailState` 时出现，运行时不再默认播种。
 */
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource } from '../types';

type UnknownRecord = Record<string, unknown>;

export const EMAIL_SCHEMA_VERSION = 1 as const;
export const EMAIL_APPLIED_HASH_LIMIT = 200;
export const EMAIL_SIGNATURE_MAX_LENGTH = 200;
export const EMAIL_PAGE_SIZES = [5, 10, 20] as const;
export const EMAIL_DEMO_DATE = '2026年12月23日';

export type EmailDirection = 'incoming' | 'sent';
export type EmailOrigin = 'demo' | 'ai' | 'local';
export type EmailTab = 'inbox' | 'contacts' | 'archive' | 'settings';
export type EmailFilter = 'all' | 'unread' | 'starred' | 'sent';

export const EMAIL_TABS: readonly EmailTab[] = ['inbox', 'contacts', 'archive', 'settings'];
export const EMAIL_FILTERS: ReadonlyArray<{ value: EmailFilter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'unread', label: '未读' },
  { value: 'starred', label: '星标' },
  { value: 'sent', label: '已发送' },
];

export interface EmailAttachment {
  name: string;
  size: string;
  desc: string;
}

export interface EmailRecord {
  id: string;
  direction: EmailDirection;
  /** 发件人显示名（旧 AI 的 sender.name 或新扁平 sender）。 */
  sender: string;
  senderEmail: string;
  /** 仅「已发送」使用：收件人。 */
  toName: string;
  toEmail: string;
  subject: string;
  preview: string;
  content: string;
  date: string;
  time: string;
  /** 排序用毫秒时间戳；0 表示未知。 */
  timestamp: number;
  read: boolean;
  starred: boolean;
  archived: boolean;
  attachment: EmailAttachment | null;
  origin: EmailOrigin;
  /** AI 来源凭证：只由 ingest 根据捕获上下文写入；本地/演示邮件没有。 */
  source?: AiContentSource;
  /** 用户在本地做过已读/星标/归档等互动；同楼层重生成时 pin 保留。 */
  localTouched?: boolean;
  /** 回复哪封邮件（本地回复时记录原邮件 id）。 */
  inReplyTo: string;
}

export interface EmailSettings {
  signature: string;
  autoRead: boolean;
  pageSize: number;
}

/** AI 旧数据里可能带的邮箱联系人种子（与卡内联系人、往来邮件发件人合并展示）。 */
export interface EmailContactSeed {
  name: string;
  email: string;
  /** AI 来源凭证（仅 AI 写入的联系人种子带）；同楼层重生成时清理。 */
  source?: AiContentSource;
}

export interface EmailState {
  schemaVersion: typeof EMAIL_SCHEMA_VERSION;
  emails: EmailRecord[];
  contacts: EmailContactSeed[];
  settings: EmailSettings;
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface EmailProfileAccount {
  name: string;
  nickname: string;
  email: string;
  avatar: string;
}

export interface EmailContactRow {
  key: string;
  name: string;
  nickname: string;
  /** 主邮箱（emails[0]）。 */
  email: string;
  emails: string[];
  avatar: string;
  initial: string;
  tone: string;
  source: 'card' | 'email' | 'ai' | 'merged';
  mailCount: number;
  incomingCount: number;
  sentCount: number;
  lastAt: number;
}

export interface EmailListOptions {
  query?: string;
  filter?: EmailFilter;
  page?: number;
  pageSize?: number;
}

export interface EmailListPage {
  items: EmailRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  unreadCount: number;
  starredCount: number;
  sentCount: number;
}

export interface EmailStats {
  total: number;
  inbox: number;
  unread: number;
  starred: number;
  archived: number;
  sent: number;
}

export interface EmailReplyDraft {
  to: string;
  subject: string;
  inReplyTo: string;
}

export interface EmailSendInput {
  to: string;
  subject: string;
  body: string;
  inReplyTo?: string;
}

export interface EmailSendOptions {
  now?: number;
  me?: { name?: string; email?: string };
  contacts?: ReadonlyArray<{ name?: string; nickname?: string; email?: string; emails?: readonly string[] }>;
}

export type EmailSendResult =
  | { ok: true; state: EmailState; email: EmailRecord }
  | { ok: false; error: string; state: EmailState };

export interface EmailUiState {
  tab: EmailTab;
  filter: EmailFilter;
  query: string;
  /** 归档页签的独立搜索词（与收件箱搜索互不影响；旧版归档页不存在，属新增能力）。 */
  archiveQuery: string;
  page: number;
  detailId: string | null;
  contactKey: string | null;
  confirmDeleteId: string | null;
}

// ---------------------------------------------------------------------------
// 小工具
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function firstText(...values: unknown[]): string {
  for (const value of values) {
    const t = text(value);
    if (t) return t;
  }
  return '';
}

function longText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (Array.isArray(value)) {
    return value
      .map(item => (typeof item === 'string' ? item : text(isRecord(item) ? firstText(item.text, item.c, item.content) : item)))
      .filter(Boolean)
      .join('\n')
      .trim();
  }
  if (isRecord(value)) {
    return firstText(value.text, value.c, value.content, value.body, value.value);
  }
  return '';
}

function toBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const s = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'y', '是', '已读', 'on', 'read', 'starred', 'archived'].includes(s)) return true;
    if (['false', '0', 'no', 'n', '否', '未读', 'unread', 'off'].includes(s)) return false;
  }
  return fallback;
}

export function normalizeEmailKey(value: string): string {
  return value.trim().toLowerCase();
}

function normalizeNameKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatEmailStamp(now: number): { date: string; time: string } {
  const dt = new Date(Number.isFinite(now) ? now : Date.now());
  return {
    date: `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日`,
    time: `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`,
  };
}

/** 尽量把旧数据的「X年X月X日 + HH:MM」或 ISO 解析为排序用毫秒时间戳；失败返回 0。 */
export function parseEmailDateTime(dateText: string, timeText: string): number {
  const date = (dateText || '').trim();
  const time = (timeText || '').trim();
  const dm = date.match(/(\d{4})\s*[年\-/.]\s*(\d{1,2})\s*[月\-/.]\s*(\d{1,2})/);
  let hh = 0;
  let mm = 0;
  let ss = 0;
  const tm = time.match(/(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?/);
  if (tm) {
    hh = Number(tm[1]);
    mm = Number(tm[2]);
    ss = tm[3] ? Number(tm[3]) : 0;
  }
  if (!dm) {
    const iso = Date.parse(`${date} ${time}`.trim()) || Date.parse(date);
    return Number.isFinite(iso) && iso > 0 ? iso : 0;
  }
  const y = Number(dm[1]);
  const m = Number(dm[2]);
  const d = Number(dm[3]);
  const dt = new Date(y, m - 1, d, hh, mm, ss);
  return Number.isFinite(dt.getTime()) ? dt.getTime() : 0;
}

function derivePreview(content: string, limit = 70): string {
  const line = content
    .split(/\r?\n/)
    .map(item => item.trim())
    .find(item => item !== '');
  if (!line) return '';
  const flat = line.replace(/\s+/g, ' ');
  return flat.length > limit ? `${flat.slice(0, limit)}…` : flat;
}

function parseMailboxString(input: string): { name: string; email: string } {
  const s = input.trim();
  if (!s) return { name: '', email: '' };
  const match = s.match(/^(.*?)\s*<\s*([^<>\s]+)\s*>\s*$/);
  if (match) {
    return { name: (match[1] || '').trim().replace(/^["']|["']$/g, ''), email: (match[2] || '').trim() };
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return { name: '', email: s };
  return { name: s, email: '' };
}

export function formatEmailRecipient(name: string, email: string): string {
  const n = name.trim();
  const e = email.trim();
  if (e && n) return `${n} <${e}>`;
  return e || n;
}

export function emailInitial(name: string): string {
  const first = Array.from((name || '').trim())[0];
  return first ? first.toUpperCase() : '?';
}

const EMAIL_AVATAR_TONES = [
  'linear-gradient(135deg, #ff8fa3, #ff6b81)',
  'linear-gradient(135deg, #ffb86b, #f5914b)',
  'linear-gradient(135deg, #8fb5ff, #6b8fe0)',
  'linear-gradient(135deg, #a99af5, #8b7ae8)',
  'linear-gradient(135deg, #6fd3c7, #45b7aa)',
  'linear-gradient(135deg, #f59ac8, #e46ca6)',
];

export function emailTone(seed: string): string {
  let hash = 0;
  const source = (seed || '').trim() || '?';
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) >>> 0;
  }
  return EMAIL_AVATAR_TONES[hash % EMAIL_AVATAR_TONES.length]!;
}

export function normalizeEmailPageSize(value: unknown): number {
  const numeric = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  return (EMAIL_PAGE_SIZES as readonly number[]).includes(numeric) ? numeric : 10;
}

function normalizeHashes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const t = typeof item === 'string' ? item.trim() : '';
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out.slice(-EMAIL_APPLIED_HASH_LIMIT);
}

/** 归一化持久化的 AI 来源凭证；无效/空的旧数据返回 undefined（不推断）。 */
function normalizeEmailSource(raw: unknown): AiContentSource | undefined {
  if (!isRecord(raw)) return undefined;
  const chatId = typeof raw.chatId === 'string' ? raw.chatId : '';
  const blockHash = typeof raw.blockHash === 'string' ? raw.blockHash : '';
  const floor = typeof raw.floor === 'number' && Number.isFinite(raw.floor) ? Math.trunc(raw.floor) : null;
  if (chatId === '' && blockHash === '' && floor === null) return undefined;
  return { chatId, floor, blockHash };
}

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------

export function normalizeEmailSettings(raw: unknown): EmailSettings {
  const record = isRecord(raw) ? raw : {};
  return {
    signature: firstText(record.signature, record.sign, record.signatureText).slice(0, EMAIL_SIGNATURE_MAX_LENGTH),
    autoRead: toBool(record.autoRead ?? record.auto_read ?? record.autoMarkRead, true),
    pageSize: normalizeEmailPageSize(record.pageSize ?? record.page_size ?? record.perPage ?? record.per_page),
  };
}

export function normalizeContactSeeds(raw: unknown): EmailContactSeed[] {
  if (!Array.isArray(raw)) return [];
  const out: EmailContactSeed[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    let name = '';
    let email = '';
    if (typeof item === 'string') {
      const parsed = parseMailboxString(item);
      name = parsed.name;
      email = parsed.email;
    } else if (isRecord(item)) {
      name = firstText(item.name, item.nickname, item.nickName, item.displayName);
      email = firstText(item.email, item.mail, item.address);
      if (!email && !name) {
        const mailbox = firstText(item.mailbox, item.contact);
        if (mailbox) {
          const parsed = parseMailboxString(mailbox);
          name = parsed.name;
          email = parsed.email;
        }
      }
    }
    if (!name && !email) continue;
    if (name.includes('@') && !email) email = name;
    const key = email ? normalizeEmailKey(email) : `name:${normalizeNameKey(name)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const source = isRecord(item) ? normalizeEmailSource(item.source) : undefined;
    out.push({ name: name || email, email, ...(source ? { source } : {}) });
  }
  return out.slice(0, 120);
}

function normalizeAttachmentValue(value: unknown, record: UnknownRecord): EmailAttachment | null {
  let candidate = value;
  if (Array.isArray(candidate)) {
    candidate = candidate.find(item => item !== null && item !== undefined && item !== '') ?? null;
  }
  if (candidate === null || candidate === undefined || candidate === false || candidate === '') {
    const name = firstText(record.attachmentName, record.attachment_name, record.fileName, record.file_name);
    if (!name) return null;
    return {
      name,
      size: firstText(record.attachmentSize, record.attachment_size, record.size, record.fileSize, record.file_size),
      desc: firstText(record.attachmentDesc, record.attachment_desc, record.fileDesc, record.file_desc),
    };
  }
  if (typeof candidate === 'string') {
    const name = candidate.trim();
    if (!name) return null;
    return { name, size: firstText(record.attachmentSize, record.attachment_size, record.size), desc: '' };
  }
  if (isRecord(candidate)) {
    const name = firstText(candidate.name, candidate.fileName, candidate.file_name, candidate.filename, candidate.title);
    const size = firstText(candidate.size, candidate.fileSize, candidate.file_size, candidate.sizeText, record.size);
    const desc = firstText(candidate.desc, candidate.description, candidate.note, candidate.detail);
    if (!name && !size && !desc) return null;
    return { name: name || '附件', size, desc };
  }
  return null;
}

export interface NormalizeEmailRecordOptions {
  fallbackDate?: string;
  fallbackTime?: string;
  fallbackTimestamp?: number;
  defaultOrigin?: EmailOrigin;
  now?: number;
}

/** 把旧/新邮件对象归一为扁平 EmailRecord；无法识别时返回 null。 */
export function normalizeEmailRecord(raw: unknown, options: NormalizeEmailRecordOptions = {}): EmailRecord | null {
  if (!isRecord(raw)) return null;
  const rawDirection = firstText(raw.direction, raw.folder, raw.box).toLowerCase();
  const direction: EmailDirection =
    rawDirection === 'sent' || rawDirection === 'outbox' || rawDirection === '已发送' || raw.isSent === true || raw.fromMe === true
      ? 'sent'
      : 'incoming';

  // sender：旧 {name,email} 对象 / 新扁平 sender + email / "Name <email>" 字符串
  let sender = '';
  let senderEmail = '';
  const senderRaw = raw.sender ?? raw.from ?? raw.senderName ?? raw.sender_name ?? raw.author ?? raw.name;
  if (typeof senderRaw === 'string') {
    const parsed = parseMailboxString(senderRaw);
    sender = parsed.name;
    senderEmail = parsed.email;
  } else if (isRecord(senderRaw)) {
    sender = firstText(senderRaw.name, senderRaw.nickname, senderRaw.nickName, senderRaw.displayName, senderRaw.label);
    senderEmail = firstText(senderRaw.email, senderRaw.mail, senderRaw.address);
  }
  if (!senderEmail) {
    senderEmail = firstText(raw.senderEmail, raw.sender_email, raw.email, raw.fromEmail, raw.from_email, raw.mail);
  }
  if (!sender && senderEmail) sender = senderEmail.split('@')[0] || senderEmail;
  if (sender && senderEmail && sender.toLowerCase() === senderEmail.toLowerCase()) sender = '';

  // 收件人（仅已发送使用）
  let toName = '';
  let toEmail = '';
  if (direction === 'sent') {
    const toRaw = raw.to ?? raw.recipient ?? raw.receiver ?? raw.toRecipient;
    if (typeof toRaw === 'string') {
      const parsed = parseMailboxString(toRaw);
      toName = parsed.name;
      toEmail = parsed.email;
    } else if (isRecord(toRaw)) {
      toName = firstText(toRaw.name, toRaw.nickname, toRaw.nickName);
      toEmail = firstText(toRaw.email, toRaw.mail, toRaw.address);
    }
    if (!toEmail) toEmail = firstText(raw.toEmail, raw.to_email, raw.recipientEmail, raw.recipient_email);
    if (!toName) toName = firstText(raw.toName, raw.to_name, raw.recipientName, raw.recipient_name);
  }

  const subjectRaw = firstText(raw.subject, raw.title, raw.subjectLine, raw.subject_line, raw.heading);
  const content = longText(raw.content ?? raw.body ?? raw.message ?? raw.text ?? raw.bodyText ?? raw.body_text);
  const previewRaw = firstText(raw.preview, raw.excerpt, raw.summary, raw.description, raw.desc);
  const attachment = normalizeAttachmentValue(
    raw.attachment ?? raw.attachments ?? raw.file ?? raw.attachmentInfo ?? raw.attachment_info,
    raw,
  );
  if (!sender && !senderEmail && !subjectRaw && !content && !previewRaw && !toName && !toEmail && !attachment) return null;

  // 日期 / 时间：支持每封 date/time，也接受块根兜底；time 里若含完整日期则拆开。
  let date = firstText(raw.date, raw.dateText, raw.date_text, raw.day) || (options.fallbackDate || '').trim();
  let time = firstText(raw.time, raw.timeText, raw.time_text, raw.sentAtText, raw.sent_at_text) || (options.fallbackTime || '').trim();
  if (!time && date && /\d{1,2}\s*[:：]\s*\d{2}/.test(date) && !/^\d{4}[年\-/.]/.test(date.trim())) {
    time = date.trim();
    date = (options.fallbackDate || '').trim();
  }
  if (!date && time) {
    const dtMatch = time.match(/(\d{4})\s*[年\-/.]\s*(\d{1,2})\s*[月\-/.]\s*(\d{1,2})/);
    if (dtMatch) date = `${dtMatch[1]}年${Number(dtMatch[2])}月${Number(dtMatch[3])}日`;
  }
  let timestamp = parseEmailDateTime(date, time);
  const rawTimestamp = raw.timestamp ?? raw.createdAt ?? raw.sentAt ?? raw.sent_at;
  const numericTimestamp = typeof rawTimestamp === 'number' ? rawTimestamp : typeof rawTimestamp === 'string' && rawTimestamp.trim() !== '' ? Number(rawTimestamp) : NaN;
  if (!timestamp && Number.isFinite(numericTimestamp) && numericTimestamp > 0) {
    timestamp = numericTimestamp < 1e11 ? numericTimestamp * 1000 : numericTimestamp;
  }
  if (!timestamp && typeof options.fallbackTimestamp === 'number' && Number.isFinite(options.fallbackTimestamp) && options.fallbackTimestamp > 0) {
    timestamp = options.fallbackTimestamp;
  }
  if (!date && timestamp > 0) date = formatEmailStamp(timestamp).date;
  if (!time && timestamp > 0) time = formatEmailStamp(timestamp).time;

  const preview = previewRaw || derivePreview(content);
  const subject = subjectRaw || '（无主题）';
  const rawOrigin = firstText(raw.origin).toLowerCase();
  const origin: EmailOrigin =
    rawOrigin === 'demo' || rawOrigin === 'ai' || rawOrigin === 'local'
      ? (rawOrigin as EmailOrigin)
      : (options.defaultOrigin ?? 'ai');
  const defaultRead = direction === 'sent';
  const read = toBool(raw.read ?? raw.isRead ?? raw.is_read, defaultRead);
  const starred = toBool(raw.starred ?? raw.isStarred ?? raw.is_starred ?? raw.star, false);
  const archived = toBool(raw.archived ?? raw.isArchived ?? raw.is_archived, false) || raw.archivedAt != null;
  const idSeed = [direction, senderEmail || sender, toEmail || toName, date, time, subject].join('|');
  const explicitId = firstText(raw.id, raw.mailId, raw.mail_id, raw.uid);
  const id = explicitId || `mail-${stableContentHash(idSeed)}`;
  const inReplyTo = firstText(raw.inReplyTo, raw.in_reply_to, raw.replyTo, raw.reply_to);
  const source = normalizeEmailSource(raw.source);
  const localTouched = raw.localTouched === true;

  return {
    id,
    direction,
    sender,
    senderEmail,
    toName,
    toEmail,
    subject,
    preview,
    content,
    date,
    time,
    timestamp,
    read,
    starred,
    archived,
    attachment,
    origin,
    ...(source ? { source } : {}),
    ...(localTouched ? { localTouched: true } : {}),
    inReplyTo,
  };
}

/** 判断某个 raw 是否是合法（可读取）的邮箱模块状态。 */
export function isValidEmailState(raw: unknown): raw is EmailState {
  return isRecord(raw) && raw.schemaVersion === EMAIL_SCHEMA_VERSION && Array.isArray(raw.emails);
}

export function createEmptyEmailState(now: number = Date.now()): EmailState {
  return {
    schemaVersion: EMAIL_SCHEMA_VERSION,
    emails: [],
    contacts: [],
    settings: { signature: '', autoRead: true, pageSize: 10 },
    appliedHashes: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 测试用演示夹具（仅供测试显式调用；1 未读、1 星标；参考旧截图 98/104 与联系人截图 21）。
 * 使用 `mail-fixture-*` id、origin 为 ai，因此不会被“旧演示清理”剔除；
 * 旧版 `mail-demo-*` / origin demo 的持久化邮件会被 normalize 清掉。运行时默认不再播种这些内容。
 */
export function createDemoEmailState(now: number = Date.now()): EmailState {
  const base = createEmptyEmailState(now);
  const date = EMAIL_DEMO_DATE;
  const stamp = (time: string): number => parseEmailDateTime(date, time) || now;
  const emails: EmailRecord[] = [
    {
      id: 'mail-fixture-bookstore',
      direction: 'incoming',
      sender: '沐遇露',
      senderEmail: 'mylu@example.test',
      toName: '',
      toEmail: '',
      subject: '周末书店的计划',
      preview: '这周六下午三点，你会来吗？',
      content:
        '老猫：\n这周六下午三点，我想去新书店看看新到的旧书。听说三楼有一面很大的窗，冬天的阳光很好。\n如果你有空，我们在门口碰面吧。\n——遇露',
      date,
      time: '20:48',
      timestamp: stamp('20:48'),
      read: false,
      starred: true,
      archived: false,
      attachment: { name: '想买的书单.txt', size: '2 KB', desc: '周末想买的书单，一共六本。' },
      origin: 'ai',
      inReplyTo: '',
    },
    {
      id: 'mail-fixture-photo',
      direction: 'incoming',
      sender: '胡月月',
      senderEmail: 'yueyue@example.test',
      toName: '',
      toEmail: '',
      subject: '摄影社秋日祭征稿',
      preview: '把你拍到的晚霞投稿给我们吧。',
      content:
        '同学：\n摄影社正在为秋日祭征集晚霞照片，入选作品会印成明信片，在图书馆门口交换。\n把你拍到的晚霞投稿给我们吧，截止时间是本周四晚上。\n——摄影社',
      date,
      time: '20:15',
      timestamp: stamp('20:15'),
      read: true,
      starred: false,
      archived: false,
      attachment: null,
      origin: 'ai',
      inReplyTo: '',
    },
    {
      id: 'mail-fixture-notice',
      direction: 'incoming',
      sender: '海临二中教务处',
      senderEmail: 'notice@school.example.test',
      toName: '',
      toEmail: '',
      subject: '关于秋日祭的温馨提示',
      preview: '周五放学后请各班有序布置摊位。',
      content:
        '各位同学：\n周五放学后请各班有序布置摊位，操场东侧的灯会区域请在 19:30 前完成搭建。\n活动期间请保持通道畅通，注意财物安全。\n海临二中教务处',
      date,
      time: '18:30',
      timestamp: stamp('18:30'),
      read: true,
      starred: false,
      archived: false,
      attachment: null,
      origin: 'ai',
      inReplyTo: '',
    },
    {
      id: 'mail-fixture-basketball',
      direction: 'incoming',
      sender: '张鹏',
      senderEmail: 'zhangpeng@example.test',
      toName: '',
      toEmail: '',
      subject: '周末篮球场约吗？',
      preview: '周六下午两点，体育馆东侧篮球场，缺两个人。',
      content:
        '老猫：\n周六下午两点，体育馆东侧篮球场，我们差两个人凑全场。\n你要是来，我就把球衣给你留着。\n——张鹏',
      date,
      time: '17:05',
      timestamp: stamp('17:05'),
      read: true,
      starred: false,
      archived: false,
      attachment: null,
      origin: 'ai',
      inReplyTo: '',
    },
  ];
  return { ...base, emails };
}

/** 首次打开邮箱的初始状态：空邮箱（无演示邮件），默认设置照常。 */
export function createInitialEmailState(now: number = Date.now()): EmailState {
  return createEmptyEmailState(now);
}

/** 任意原始值 -> 安全 EmailState：缺字段/坏结构时回退到空邮箱状态；不抛错，不再播种演示邮件。 */
export function normalizeEmailState(raw: unknown, now: number = Date.now()): EmailState {
  if (!isValidEmailState(raw)) return createEmptyEmailState(now);
  const emails: EmailRecord[] = [];
  for (const item of raw.emails as unknown[]) {
    // 0.2.5：旧版持久化的演示邮件（origin demo 或 mail-demo-* id）安全剔除；
    // 联系人列表 / 未读计数等由剩余真实邮件动态计算，不会留下 demo 残留。
    if (isRecord(item)) {
      const rawOrigin = firstText(item.origin).toLowerCase();
      const rawId = firstText(item.id, item.mailId, item.mail_id, item.uid);
      if (rawOrigin === 'demo' || rawId.startsWith('mail-demo-')) continue;
    }
    const record = normalizeEmailRecord(item, { defaultOrigin: 'ai', now });
    if (!record || record.origin === 'demo' || record.id.startsWith('mail-demo-')) continue;
    emails.push(record);
  }
  const settings = normalizeEmailSettings(raw.settings);
  const contacts = normalizeContactSeeds(raw.contacts);
  const created = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const updated = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : now;
  return {
    schemaVersion: EMAIL_SCHEMA_VERSION,
    emails,
    contacts,
    settings,
    appliedHashes: normalizeHashes(raw.appliedHashes),
    createdAt: created,
    updatedAt: updated,
  };
}

// ---------------------------------------------------------------------------
// 选择器
// ---------------------------------------------------------------------------

function byTimestampDesc(left: EmailRecord, right: EmailRecord): number {
  return (right.timestamp || 0) - (left.timestamp || 0);
}

export function sortEmails(emails: readonly EmailRecord[]): EmailRecord[] {
  return emails.slice().sort(byTimestampDesc);
}

export function matchesEmailSearch(email: EmailRecord, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [email.subject, email.sender, email.senderEmail, email.preview, email.content, email.toName, email.toEmail]
    .join('\n')
    .toLowerCase();
  return haystack.includes(q);
}

export function searchEmails(emails: readonly EmailRecord[], query: string): EmailRecord[] {
  const q = query.trim();
  if (!q) return emails.slice();
  return emails.filter(email => matchesEmailSearch(email, q));
}

export function getEmailById(state: EmailState, id: string | null | undefined): EmailRecord | null {
  if (!id) return null;
  return state.emails.find(email => email.id === id) ?? null;
}

export function countUnreadEmails(state: EmailState): number {
  return state.emails.filter(email => email.direction === 'incoming' && !email.archived && !email.read).length;
}

export function selectEmailStats(state: EmailState): EmailStats {
  let inbox = 0;
  let unread = 0;
  let starred = 0;
  let archived = 0;
  let sent = 0;
  for (const email of state.emails) {
    if (email.archived) archived += 1;
    if (email.direction === 'sent') {
      if (!email.archived) sent += 1;
    } else if (!email.archived) {
      inbox += 1;
      if (!email.read) unread += 1;
    }
    if (!email.archived && email.starred) starred += 1;
  }
  return { total: state.emails.length, inbox, unread, starred, archived, sent };
}

export function selectInboxEmails(state: EmailState, options: EmailListOptions = {}): EmailListPage {
  const filter = options.filter ?? 'all';
  const query = options.query ?? '';
  const pageSize = normalizeEmailPageSize(options.pageSize ?? state.settings.pageSize);
  const base = sortEmails(state.emails.filter(email => !email.archived));
  let filtered: EmailRecord[];
  switch (filter) {
    case 'unread':
      filtered = base.filter(email => email.direction === 'incoming' && !email.read);
      break;
    case 'starred':
      filtered = base.filter(email => email.starred);
      break;
    case 'sent':
      filtered = base.filter(email => email.direction === 'sent');
      break;
    case 'all':
    default:
      filtered = base.filter(email => email.direction === 'incoming');
      break;
  }
  filtered = searchEmails(filtered, query);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const requested = Number.isFinite(options.page) ? Math.floor(options.page as number) : 1;
  const page = Math.min(Math.max(1, requested), totalPages);
  const start = (page - 1) * pageSize;
  const stats = selectEmailStats(state);
  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
    unreadCount: stats.unread,
    starredCount: stats.starred,
    sentCount: stats.sent,
  };
}

export function selectArchiveEmails(state: EmailState, query = ''): EmailRecord[] {
  return searchEmails(sortEmails(state.emails.filter(email => email.archived)), query);
}

export function getEmailAvatarName(email: EmailRecord): string {
  if (email.direction === 'sent') return email.toName || email.toEmail || '收件人';
  return email.sender || email.senderEmail || '未知发件人';
}

/** 邮件卡片第一行显示的发件人 / 收件人描述。 */
export function getEmailSenderLine(email: EmailRecord): string {
  if (email.direction === 'sent') {
    const target = email.toName || email.toEmail || '未填写收件人';
    return email.toEmail && email.toName ? `我 → ${email.toName}` : `我 → ${target}`;
  }
  return email.sender || email.senderEmail || '未知发件人';
}

export function getEmailAddressLine(email: EmailRecord): string {
  if (email.direction === 'sent') {
    return email.toEmail ? email.toEmail : '本地发送 · 未填写邮箱地址';
  }
  return email.senderEmail || '未填写邮箱地址';
}

// ---------------------------------------------------------------------------
// 账户与联系人
// ---------------------------------------------------------------------------

export function extractEmailAccount(profile: unknown): EmailProfileAccount {
  const rec = isRecord(profile) ? profile : {};
  const user = isRecord(rec.user) ? rec.user : {};
  const rawName = firstText(user.name, user.nickname);
  const name = rawName.replace(/\{\{\s*user\s*\}\}/gi, '我') || '我';
  return {
    name,
    nickname: firstText(user.nickname),
    email: firstText(user.email).toLowerCase(),
    avatar: firstText(user.avatar),
  };
}

interface ContactDraft {
  name: string;
  nickname: string;
  emails: string[];
  avatar: string;
  isCard: boolean;
  isAiSeed: boolean;
  incomingCount: number;
  sentCount: number;
  lastAt: number;
}

function findContactDraft(drafts: ContactDraft[], email: string, names: string[]): ContactDraft | null {
  const ne = normalizeEmailKey(email);
  if (ne) {
    const byEmail = drafts.find(draft => draft.emails.some(item => normalizeEmailKey(item) === ne));
    if (byEmail) return byEmail;
  }
  for (const name of names) {
    const nn = normalizeNameKey(name);
    if (!nn) continue;
    const byName = drafts.find(draft => normalizeNameKey(draft.name) === nn || (draft.nickname && normalizeNameKey(draft.nickname) === nn));
    if (byName) return byName;
  }
  return null;
}

/**
 * 联系人聚合：卡内联系人 + 旧 email 数据里的 contacts + 邮件往来（发件人/收件人）。
 * 优先按邮箱合并，其次按姓名/昵称合并；同一邮箱只出现一次。
 */
export function selectEmailContacts(state: EmailState, profile: unknown): EmailContactRow[] {
  const account = extractEmailAccount(profile);
  const drafts: ContactDraft[] = [];
  const rec = isRecord(profile) ? profile : {};
  const cardContacts = Array.isArray(rec.contacts) ? rec.contacts : [];
  for (const item of cardContacts) {
    if (!isRecord(item)) continue;
    const name = firstText(item.name, item.nickname, item.nickName);
    const nickname = firstText(item.nickname, item.nickName);
    const email = firstText(item.email);
    if (!name && !email) continue;
    const existing = findContactDraft(drafts, email, [name, nickname]);
    if (existing) {
      existing.isCard = true;
      if (name && !existing.name) existing.name = name;
      if (nickname && !existing.nickname) existing.nickname = nickname === existing.name ? '' : nickname;
      if (email && !existing.emails.some(e => normalizeEmailKey(e) === normalizeEmailKey(email))) existing.emails.push(email);
      if (!existing.avatar && text(item.avatar)) existing.avatar = text(item.avatar);
      continue;
    }
    drafts.push({
      name: name || email,
      nickname: nickname && nickname !== name ? nickname : '',
      emails: email ? [email] : [],
      avatar: firstText(item.avatar),
      isCard: true,
      isAiSeed: false,
      incomingCount: 0,
      sentCount: 0,
      lastAt: 0,
    });
  }
  for (const seed of state.contacts) {
    const existing = findContactDraft(drafts, seed.email, [seed.name]);
    if (existing) {
      if (seed.email && !existing.emails.some(e => normalizeEmailKey(e) === normalizeEmailKey(seed.email))) existing.emails.push(seed.email);
      if (seed.name && (existing.name === existing.emails[0] || !existing.name)) existing.name = seed.name;
      continue;
    }
    drafts.push({
      name: seed.name || seed.email,
      nickname: '',
      emails: seed.email ? [seed.email] : [],
      avatar: '',
      isCard: false,
      isAiSeed: true,
      incomingCount: 0,
      sentCount: 0,
      lastAt: 0,
    });
  }
  const meEmail = normalizeEmailKey(account.email);
  const meName = normalizeNameKey(account.name);
  const meNickname = normalizeNameKey(account.nickname);
  for (const email of sortEmails(state.emails)) {
    const incoming = email.direction === 'incoming';
    const contactName = incoming ? email.sender : email.toName;
    const contactEmail = incoming ? email.senderEmail : email.toEmail;
    if (!contactName && !contactEmail) continue;
    if (meEmail && normalizeEmailKey(contactEmail) === meEmail) continue;
    if (meName && normalizeNameKey(contactName) === meName) continue;
    if (meNickname && normalizeNameKey(contactName) === meNickname) continue;
    let draft = findContactDraft(drafts, contactEmail, [contactName]);
    if (!draft) {
      draft = {
        name: contactName || contactEmail,
        nickname: '',
        emails: [],
        avatar: '',
        isCard: false,
        isAiSeed: false,
        incomingCount: 0,
        sentCount: 0,
        lastAt: 0,
      };
      drafts.push(draft);
    }
    if (contactEmail && !draft.emails.some(e => normalizeEmailKey(e) === normalizeEmailKey(contactEmail))) draft.emails.push(contactEmail);
    if (contactName && (!draft.name || draft.name === draft.emails[0])) draft.name = contactName;
    if (incoming) draft.incomingCount += 1;
    else draft.sentCount += 1;
    draft.lastAt = Math.max(draft.lastAt, email.timestamp || 0);
  }

  return drafts
    .filter(draft => draft.name || draft.emails.length > 0)
    .map(draft => {
      const email = draft.emails[0] || '';
      const mailCount = draft.incomingCount + draft.sentCount;
      const source: EmailContactRow['source'] = draft.isCard && mailCount > 0 ? 'merged' : draft.isCard ? 'card' : draft.isAiSeed ? 'ai' : 'email';
      return {
        key: `ect-${stableContentHash(normalizeEmailKey(email) || normalizeNameKey(draft.name))}`,
        name: draft.name || email,
        nickname: draft.nickname && draft.nickname !== draft.name ? draft.nickname : '',
        email,
        emails: draft.emails.slice(),
        avatar: draft.avatar,
        initial: emailInitial(draft.name || email),
        tone: emailTone(draft.name || email),
        source,
        mailCount,
        incomingCount: draft.incomingCount,
        sentCount: draft.sentCount,
        lastAt: draft.lastAt,
      };
    });
}

/** 某位联系人的往来邮件（收到 + 发出），按时间倒序。 */
export function selectContactThread(state: EmailState, contact: EmailContactRow): EmailRecord[] {
  const emails = contact.emails.map(normalizeEmailKey).filter(Boolean);
  const names = [contact.name, contact.nickname].map(normalizeNameKey).filter(Boolean);
  const matches = (email: EmailRecord): boolean => {
    if (email.direction === 'incoming') {
      if (email.senderEmail && emails.includes(normalizeEmailKey(email.senderEmail))) return true;
      return names.includes(normalizeNameKey(email.sender));
    }
    if (email.toEmail && emails.includes(normalizeEmailKey(email.toEmail))) return true;
    return names.includes(normalizeNameKey(email.toName));
  };
  return sortEmails(state.emails.filter(matches));
}

/**
 * 附件说明的固定口径：只展示信息、不下载真实文件。
 * 旧版 V6.19 的「下载附件」按钮只弹 2 秒假 toast「下载成功」，实际不下载；
 * 新版保留该信息展示，但文案如实说明「不下载」，不伪造成功反馈。
 */
export const EMAIL_ATTACHMENT_NOTICE = '当前版本不下载真实附件：只展示文件名、大小与说明。';

/**
 * 一封邮件对应联系人的头像地址（旧版详情按发件人姓名匹配角色卡联系人头像）。
 * 先按邮箱、再按姓名/昵称匹配聚合后的联系人行；匹配不到或联系人为首字头像时返回 ''，
 * 由界面用首字兜底（不伪造默认头像图）。
 */
export function findEmailContactAvatar(
  rows: readonly EmailContactRow[],
  email: Pick<EmailRecord, 'direction' | 'sender' | 'senderEmail' | 'toName' | 'toEmail'>,
): string {
  if (!Array.isArray(rows) || rows.length === 0) return '';
  const list: EmailContactRow[] = rows;
  const incoming = email.direction !== 'sent';
  const mailKey = normalizeEmailKey(incoming ? email.senderEmail : email.toEmail);
  const nameKey = normalizeNameKey(incoming ? email.sender : email.toName || email.toEmail);
  if (mailKey) {
    const byMail = list.find(row => (
      normalizeEmailKey(row.email) === mailKey
      || row.emails.some((item: string) => normalizeEmailKey(item) === mailKey)
    ));
    if (byMail?.avatar) return byMail.avatar;
  }
  if (nameKey) {
    const byName = list.find(row => (
      normalizeNameKey(row.name) === nameKey
      || (row.nickname !== '' && normalizeNameKey(row.nickname) === nameKey)
    ));
    if (byName?.avatar) return byName.avatar;
  }
  return '';
}

// ---------------------------------------------------------------------------
// 动作（纯函数：返回新 EmailState，不修改入参）
// ---------------------------------------------------------------------------

function commitEmails(state: EmailState, emails: EmailRecord[], now: number): EmailState {
  return { ...state, emails, updatedAt: now };
}

export function setEmailRead(state: EmailState, id: string, read: boolean, now: number = Date.now()): EmailState {
  let changed = false;
  const emails = state.emails.map(email => {
    if (email.id !== id || email.read === read) return email;
    changed = true;
    return { ...email, read, localTouched: true };
  });
  return changed ? commitEmails(state, emails, now) : state;
}

export function toggleEmailStar(state: EmailState, id: string, now: number = Date.now()): EmailState {
  let changed = false;
  const emails = state.emails.map(email => {
    if (email.id !== id) return email;
    changed = true;
    return { ...email, starred: !email.starred, localTouched: true };
  });
  return changed ? commitEmails(state, emails, now) : state;
}

export function archiveEmail(state: EmailState, id: string, now: number = Date.now()): EmailState {
  let changed = false;
  const emails = state.emails.map(email => {
    if (email.id !== id || email.archived) return email;
    changed = true;
    return { ...email, archived: true, localTouched: true };
  });
  return changed ? commitEmails(state, emails, now) : state;
}

export function unarchiveEmail(state: EmailState, id: string, now: number = Date.now()): EmailState {
  let changed = false;
  const emails = state.emails.map(email => {
    if (email.id !== id || !email.archived) return email;
    changed = true;
    return { ...email, archived: false, localTouched: true };
  });
  return changed ? commitEmails(state, emails, now) : state;
}

export function deleteEmail(state: EmailState, id: string, now: number = Date.now()): EmailState {
  const emails = state.emails.filter(email => email.id !== id);
  if (emails.length === state.emails.length) return state;
  return commitEmails(state, emails, now);
}

export function markAllEmailsRead(state: EmailState, now: number = Date.now()): { state: EmailState; changed: number } {
  let changed = 0;
  const emails = state.emails.map(email => {
    if (email.direction !== 'incoming' || email.archived || email.read) return email;
    changed += 1;
    return { ...email, read: true, localTouched: true };
  });
  return { state: changed > 0 ? commitEmails(state, emails, now) : state, changed };
}

/** 打开邮件：若设置为自动已读且为未读来信，则同时标为已读；返回（可能不变的）新状态。 */
export function openEmailRecord(
  state: EmailState,
  id: string,
  options: { autoRead?: boolean; now?: number } = {},
): EmailState {
  const email = getEmailById(state, id);
  if (!email) return state;
  const autoRead = options.autoRead ?? state.settings.autoRead;
  if (!autoRead || email.direction !== 'incoming' || email.read) return state;
  return setEmailRead(state, id, true, options.now ?? Date.now());
}

export function updateEmailSettings(
  state: EmailState,
  patch: Partial<Pick<EmailSettings, 'signature' | 'autoRead' | 'pageSize'>>,
  now: number = Date.now(),
): EmailState {
  const nextSettings: EmailSettings = {
    signature: patch.signature !== undefined ? String(patch.signature ?? '').trim().slice(0, EMAIL_SIGNATURE_MAX_LENGTH) : state.settings.signature,
    autoRead: patch.autoRead !== undefined ? Boolean(patch.autoRead) : state.settings.autoRead,
    pageSize: patch.pageSize !== undefined ? normalizeEmailPageSize(patch.pageSize) : state.settings.pageSize,
  };
  const unchanged =
    nextSettings.signature === state.settings.signature &&
    nextSettings.autoRead === state.settings.autoRead &&
    nextSettings.pageSize === state.settings.pageSize;
  if (unchanged) return state;
  return { ...state, settings: nextSettings, updatedAt: now };
}

export function buildReplyDraft(email: EmailRecord): EmailReplyDraft {
  const targetName = email.direction === 'sent' ? email.toName : email.sender;
  const targetEmail = email.direction === 'sent' ? email.toEmail : email.senderEmail;
  const rawSubject = email.subject.trim();
  const subject = /^(回复|re)\s*[:：]/i.test(rawSubject) ? rawSubject : `回复：${rawSubject || '（无主题）'}`;
  return { to: formatEmailRecipient(targetName, targetEmail), subject, inReplyTo: email.id };
}

/**
 * 「向主 AI 请求新邮件」的提示词（旧版刷新 / 发信后等都靠 AI 产出新邮件）。
 * 新版不调用外部 API、也不写酒馆输入栏以外的任何东西：本函数只返回要复制/发送的文本。
 */
export function buildEmailAiRequest(
  kind: 'refresh' | 'compose',
  options: {
    user?: string;
    to?: string;
    subject?: string;
    body?: string;
    replyTo?: string;
    signature?: string;
  } = {},
): string {
  const user = (options.user || '').trim() || '我';
  if (kind === 'compose') {
    const to = (options.to || '').trim() || '（收件人）';
    const subject = (options.subject || '').trim() || '（无主题）';
    const body = (options.body || '').trim();
    const signature = (options.signature || '').trim();
    const replyLine = (options.replyTo || '').trim()
      ? [`这是对邮件《${(options.replyTo || '').trim()}》的回复。`]
      : [];
    return [
      `我（${user}）用小手机给 ${to} 发了一封邮件：主题《${subject}》。`,
      ...replyLine,
      body ? `内容：${body}` : '',
      signature ? `签名：—— ${signature}` : '',
      '请按小手机邮箱格式返回最新的邮箱内容（包含对方的回信），只输出一个 <phone_module type="email" version="1"> 内容块，块内是 JSON，不要代码围栏和额外解释。',
    ].filter(Boolean).join('\n');
  }
  return [
    `我（${user}）刷新了小手机邮箱，想看最新的来信。`,
    '请按小手机邮箱格式返回最新的邮箱内容，只输出一个 <phone_module type="email" version="1"> 内容块，块内是 JSON，不要代码围栏和额外解释。',
    '邮件字段：id / sender / email / date / time / subject / preview / read / starred / content / attachment（无附件写 null）。',
  ].join('\n');
}

/** 发信前校验：返回第一条错误文案；全部通过返回空字符串。 */
export function getEmailSendError(input: Pick<EmailSendInput, 'to' | 'subject' | 'body'>): string {
  if (!input.to.trim()) return '请填写收件人';
  if (!input.subject.trim()) return '请填写邮件主题';
  if (!input.body.trim()) return '请填写邮件正文';
  return '';
}

/**
 * 本地发送邮件（写入 `direction:'sent'` 记录并持久化到 state）；不调用 AI / 不联网。
 * 签名来自 state.settings.signature，自动附在正文末尾；预览只取正文首行。
 */
export function sendEmail(state: EmailState, input: EmailSendInput, options: EmailSendOptions = {}): EmailSendResult {
  const error = getEmailSendError(input);
  if (error) return { ok: false, error, state };
  const now = options.now ?? Date.now();
  const account = options.me ?? {};
  const meName = (account.name || '').trim() || '我';
  const meEmail = (account.email || '').trim();

  const rawTo = input.to.trim();
  const parsed = parseMailboxString(rawTo);
  let toName = parsed.name;
  let toEmail = parsed.email;
  const contacts = options.contacts ?? [];
  const ne = normalizeEmailKey(toEmail || rawTo);
  const nn = normalizeNameKey(parsed.name || rawTo);
  const matched = contacts.find(contact => {
    const emails = [contact.email, ...(contact.emails ?? [])].map(item => normalizeEmailKey(item || '')).filter(Boolean);
    if (!parsed.email && emails.includes(ne)) return true;
    if (parsed.email && emails.includes(normalizeEmailKey(parsed.email))) return true;
    const names = [contact.name, contact.nickname].map(item => normalizeNameKey(item || '')).filter(Boolean);
    return names.includes(nn);
  });
  if (matched) {
    toName = (matched.name || '').trim() || toName;
    // 用户明确输入了邮箱就尊重输入；仅输入姓名时才从联系人补全邮箱。
    if (!parsed.email) toEmail = (matched.email || matched.emails?.[0] || '').trim();
  }
  if (!toName && toEmail) toName = '';
  if (toName && toEmail && toName === toEmail) toName = '';

  const subject = input.subject.trim();
  const bodyText = input.body.trim();
  const signature = state.settings.signature.trim();
  const content = signature ? `${bodyText}\n\n—— ${signature}` : bodyText;
  const stamp = formatEmailStamp(now);
  const preview = derivePreview(bodyText);
  const id = `mail-sent-${now.toString(36)}-${stableContentHash([toEmail, toName, subject, now].join('|'))}`;
  const email: EmailRecord = {
    id,
    direction: 'sent',
    sender: meName,
    senderEmail: meEmail,
    toName: toName || '',
    toEmail: toEmail || '',
    subject,
    preview,
    content,
    date: stamp.date,
    time: stamp.time,
    timestamp: now,
    read: true,
    starred: false,
    archived: false,
    attachment: null,
    origin: 'local',
    inReplyTo: (input.inReplyTo || '').trim(),
  };
  return {
    ok: true,
    email,
    state: { ...state, emails: [email, ...state.emails], updatedAt: now },
  };
}

// ---------------------------------------------------------------------------
// UI 状态（纯函数：F7 导航状态机，不依赖 Vue）
// ---------------------------------------------------------------------------

export function createEmailUiState(tab: EmailTab = 'inbox'): EmailUiState {
  return {
    tab,
    filter: 'all',
    query: '',
    archiveQuery: '',
    page: 1,
    detailId: null,
    contactKey: null,
    confirmDeleteId: null,
  };
}

/**
 * 切换底栏页签：四个页签互相独立；清掉详情/联系人子弹层/删除确认，不清收件箱的筛选与搜索词。
 * 归档搜索词（archiveQuery）也保留，方便来回切换后继续看同一批归档结果。
 */
export function switchEmailTab(ui: EmailUiState, tab: EmailTab): EmailUiState {
  return { ...ui, tab, detailId: null, contactKey: null, confirmDeleteId: null, page: 1 };
}

export function emailTabTitle(tab: EmailTab): string {
  switch (tab) {
    case 'contacts':
      return '联系人';
    case 'archive':
      return '归档';
    case 'settings':
      return '设置';
    case 'inbox':
    default:
      return '邮箱';
  }
}
