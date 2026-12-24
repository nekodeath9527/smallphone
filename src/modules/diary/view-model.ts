/**
 * 日记 · 纯模型（无 Vue / DOM / 酒馆依赖）。
 *
 * 旧 V6.19 的日记保存在聊天楼层 `<phone_module type="diary" character="..." timestamp="...">`
 * YAML 里：`date / weather / content(HTML) / collection`。新版改为角色卡本地状态
 * `state.modules.diary = { schemaVersion, entries[], appliedHashes[] }`，并兼容 AI ingest。
 *
 * 安全：正文永不 `v-html`。`parseDiaryContent` 把旧 HTML 解析成带白名单样式的纯文本段落，
 * 存储用 `sanitizeDiaryContent` 规范化（只保留 p/br/span + 7 个 class），展示用结构化 runs。
 */
import { stableContentHash } from '../../core/app-content';

export type DiaryOrigin = 'local' | 'ai';

export const DIARY_SPAN_CLASSES = [
  'strikethrough',
  'highlight',
  'underline',
  'emphasis',
  'handwritten',
  'messy',
  'censored',
] as const;

export type DiarySpanClass = (typeof DIARY_SPAN_CLASSES)[number];

export interface DiaryRun {
  text: string;
  /** null = 普通正文 */
  style: DiarySpanClass | null;
}

export interface DiaryParagraph {
  runs: DiaryRun[];
}

export interface DiaryCollection {
  name: string;
  desc: string;
}

export interface DiaryEntrySource {
  chatId?: string;
  floor?: number | null;
  messageHash?: string;
  blockHash?: string;
}

export interface DiaryEntry {
  id: string;
  /** 作者角色名（联系人 name）。 */
  character: string;
  /** 规范 `YYYY-MM-DD`；无法解析的旧日期为空串。 */
  date: string;
  /** 展示用日期（旧数据保留「X年X月X日」；本地/规范数据由 date 生成）。 */
  dateLabel: string;
  weather: string;
  /** 可选标题（旧版没有；新本地撰写支持）。 */
  title: string;
  /** 规范化后的安全 HTML 片段（p + 白名单 span）。 */
  content: string;
  collection?: DiaryCollection;
  createdAt: number;
  updatedAt: number;
  origin: DiaryOrigin;
  source?: DiaryEntrySource;
}

export interface DiaryState {
  schemaVersion: 1;
  entries: DiaryEntry[];
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface DiaryEntryView extends DiaryEntry {
  paragraphs: DiaryParagraph[];
  plainText: string;
  summary: string;
  dayBadge: string;
  monthBadge: string;
}

export interface DiaryCharacter {
  id: string;
  name: string;
  avatar: string;
  /** 该角色的日记篇数 */
  count: number;
}

export interface DiaryProfileLike {
  user?: { id?: unknown; name?: unknown; nickname?: unknown; avatar?: unknown } | null;
  contacts?: unknown;
}

export interface DiaryEntryInput {
  character?: unknown;
  date?: unknown;
  weather?: unknown;
  title?: unknown;
  content?: unknown;
  collection?: unknown;
  collectionName?: unknown;
  collectionDesc?: unknown;
}

export interface DiaryEntryPatch {
  character?: unknown;
  date?: unknown;
  weather?: unknown;
  title?: unknown;
  content?: unknown;
  collection?: unknown;
  collectionName?: unknown;
  collectionDesc?: unknown;
}

export interface DiaryMutationResult {
  state: DiaryState;
  entry: DiaryEntryView | null;
  error: string | null;
}

export const MAX_DIARY_DAYS_TEXT = 160;
export const MAX_DIARY_WEATHER = 60;
export const MAX_DIARY_TITLE = 80;
export const MAX_DIARY_CONTENT = 30000;
export const DIARY_SUMMARY_LIMIT = 40;
export const DIARY_APPLIED_HASH_LIMIT = 300;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textOf(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join('、');
  if (isRecord(value)) {
    for (const key of ['name', 'title', 'c', 'content', 'text', 'label', 'value', 'desc']) {
      const hit = textOf(value[key]);
      if (hit) return hit;
    }
  }
  return '';
}

function pickText(record: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) {
      const text = textOf(record[key]);
      if (text) return text;
    }
  }
  return '';
}

function clip(value: string, max: number): string {
  const chars = Array.from(value);
  return chars.length > max ? chars.slice(0, max).join('') : value;
}

function finiteNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && /^\d{10,}$/.test(value.trim())) {
    const n = Number(value.trim());
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function asMs(value: unknown): number | undefined {
  const num = finiteNumber(value);
  if (num !== undefined) return num > 1_000_000_000_000 ? num : num * 1000;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

// ---------------------------------------------------------------------------
// 日期
// ---------------------------------------------------------------------------

/** 支持 `YYYY-MM-DD`、`YYYY/M/D`、`YYYY.M.D`、`YYYY年M月D日` 与时间戳；失败返回 ''。 */
export function normalizeDiaryDate(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value > 1_000_000_000_000 ? value : value * 1000);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (!text) return '';
  let year = 0;
  let month = 0;
  let day = 0;
  let match = /^(\d{4})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})(?:\b|$)/.exec(text);
  if (match) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    match = /^(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日?/.exec(text);
    if (!match) return '';
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  }
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return '';
  if (year < 1900 || year > 2999) return '';
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** `YYYY-MM-DD` → `X年X月X日`；无效时原样返回（或空串）。 */
export function diaryDateLabel(date: unknown): string {
  const key = normalizeDiaryDate(date);
  if (!key) return typeof date === 'string' ? date.trim() : '';
  const [year, month, day] = key.split('-');
  return `${Number(year)}年${Number(month)}月${Number(day)}日`;
}

/** 本地日期 key（按运行环境本地时区）。 */
export function diaryTodayKey(now: number | Date = Date.now()): string {
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function dateBadges(date: string): { day: string; month: string } {
  const key = normalizeDiaryDate(date);
  if (!key) return { day: '··', month: '日期' };
  const [, month, day] = key.split('-');
  return { day: String(Number(day)), month: `${Number(month)}月` };
}

// ---------------------------------------------------------------------------
// 正文：旧 HTML → 安全段落 / 规范化 HTML
// ---------------------------------------------------------------------------

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body: string) => {
    const key = body.toLowerCase();
    if (key === 'amp') return '&';
    if (key === 'lt') return '<';
    if (key === 'gt') return '>';
    if (key === 'quot') return '"';
    if (key === 'apos') return "'";
    if (key === 'nbsp') return ' ';
    if (key.startsWith('#x')) {
      const code = Number.parseInt(key.slice(2), 16);
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        try { return String.fromCodePoint(code); } catch { return whole; }
      }
      return whole;
    }
    if (key.startsWith('#')) {
      const code = Number.parseInt(key.slice(1), 10);
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        try { return String.fromCodePoint(code); } catch { return whole; }
      }
      return whole;
    }
    return whole;
  });
}

function readSpanStyle(tag: string): DiarySpanClass | null {
  const match = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(tag);
  const raw = (match?.[1] ?? match?.[2] ?? match?.[3] ?? '').trim();
  if (!raw) return null;
  for (const token of raw.split(/\s+/)) {
    const key = token.toLowerCase();
    if ((DIARY_SPAN_CLASSES as readonly string[]).includes(key)) return key as DiarySpanClass;
  }
  return null;
}

function pushRun(paragraph: DiaryParagraph, text: string, style: DiarySpanClass | null): void {
  if (!text) return;
  const last = paragraph.runs[paragraph.runs.length - 1];
  if (last && last.style === style) last.text += text;
  else paragraph.runs.push({ text, style });
}

function finalizeParagraph(paragraph: DiaryParagraph): DiaryParagraph | null {
  const runs = paragraph.runs.map(run => ({ ...run })).filter(run => run.text.length > 0);
  while (runs.length > 0 && runs[0]!.text.trim() === '') runs.shift();
  while (runs.length > 0 && runs[runs.length - 1]!.text.trim() === '') runs.pop();
  if (runs.length === 0) return null;
  runs[0]!.text = runs[0]!.text.replace(/^\s+/, '');
  runs[runs.length - 1]!.text = runs[runs.length - 1]!.text.replace(/\s+$/, '');
  const cleaned = runs.filter(run => run.text !== '');
  return cleaned.length > 0 ? { runs: cleaned } : null;
}

/**
 * 解析日记正文为安全段落。兼容：
 * - 旧版 HTML：`<p>…</p>`、`<br>`、`<span class="strikethrough|highlight|underline|emphasis|handwritten|messy|censored">…</span>`；
 * - 纯文本：按换行分段；
 * - 其它任何标签/属性/脚本一律丢弃（只保留其内部纯文本，绝不输出为 HTML）。
 */
export function parseDiaryContent(input: unknown): DiaryParagraph[] {
  if (typeof input !== 'string') return [];
  let raw = input.replace(/\r\n?/g, '\n');
  if (!raw.trim()) return [];
  // 危险容器整体删除（含其文本）。
  raw = raw.replace(/<(script|style|iframe|object|embed|template|noscript|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const hasHtml = /<(?:p|div|span|br)\b/i.test(raw);

  if (!hasHtml) {
    const paragraphs: DiaryParagraph[] = [];
    for (const line of raw.split(/\n+/)) {
      const text = line.replace(/\s+/g, ' ').trim();
      if (text) paragraphs.push({ runs: [{ text, style: null }] });
    }
    return paragraphs;
  }

  const paragraphs: DiaryParagraph[] = [];
  let current: DiaryParagraph = { runs: [] };
  const styleStack: Array<DiarySpanClass | null> = [];
  const currentStyle = (): DiarySpanClass | null => {
    for (let i = styleStack.length - 1; i >= 0; i -= 1) {
      if (styleStack[i]) return styleStack[i]!;
    }
    return null;
  };
  const flush = (): void => {
    const paragraph = finalizeParagraph(current);
    if (paragraph) paragraphs.push(paragraph);
    current = { runs: [] };
  };
  const appendText = (value: string): void => {
    const decoded = decodeEntities(value).replace(/[\t\r\n\f ]+/g, ' ');
    if (decoded.trim() === '') {
      // 段落内只保留单个空格；段首/段尾空白由 finalizeParagraph 收敛。
      if (current.runs.length > 0 && !current.runs[current.runs.length - 1]!.text.endsWith(' ')) {
        pushRun(current, ' ', currentStyle());
      }
      return;
    }
    pushRun(current, decoded, currentStyle());
  };

  const tokenRe = /(<\/?[a-zA-Z][^>]*>)|([^<]+)/g;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(raw)) !== null) {
    const tag = match[1];
    const text = match[2];
    if (text !== undefined) {
      appendText(text);
      continue;
    }
    if (!tag) continue;
    const closing = /^<\//.test(tag);
    const nameMatch = /^<\/?\s*([a-zA-Z][\w:-]*)/.exec(tag);
    const name = (nameMatch?.[1] ?? '').toLowerCase();
    if (name === 'p' || name === 'div') {
      if (closing) flush();
      else {
        // 段前若已有可见文字（例如 HTML 外的「内容：」），先独立成段。
        if (current.runs.some(run => run.text.trim() !== '')) flush();
      }
    } else if (name === 'br') {
      flush();
    } else if (name === 'span') {
      if (closing) {
        if (styleStack.length > 0) styleStack.pop();
      } else {
        styleStack.push(readSpanStyle(tag));
      }
    }
    // 其余标签忽略（保留其文本）。
  }
  flush();
  return paragraphs;
}

function serializeDiaryParagraphs(paragraphs: DiaryParagraph[]): string {
  return paragraphs
    .map(paragraph => {
      const inner = paragraph.runs
        .map(run => {
          const safe = escapeHtml(run.text);
          return run.style ? `<span class="${run.style}">${safe}</span>` : safe;
        })
        .join('');
      return `<p>${inner}</p>`;
    })
    .join('');
}

/** 规范化正文（保留旧版 7 类样式，其它标签/属性剥除）；无有效文本返回 ''。 */
export function sanitizeDiaryContent(input: unknown): string {
  const paragraphs = parseDiaryContent(input);
  if (paragraphs.length === 0) return '';
  return serializeDiaryParagraphs(paragraphs);
}

/** 纯文本（去样式/标签），段落用 `separator` 连接；用于摘要、编辑表单、复制。 */
export function diaryPlainText(input: unknown, separator: string = '\n'): string {
  const paragraphs = parseDiaryContent(input);
  return paragraphs.map(paragraph => paragraph.runs.map(run => run.text).join('')).join(separator);
}

/** 旧版列表摘要口径：去标签、压缩空白、截 40 字 + `...`。 */
export function diarySummary(input: unknown, limit: number = DIARY_SUMMARY_LIMIT): string {
  const plain = diaryPlainText(input, ' ').replace(/\s+/g, ' ').trim();
  if (!plain) return '（无正文）';
  const chars = Array.from(plain);
  return chars.length > limit ? `${chars.slice(0, limit).join('')}...` : plain;
}

/** 纯文本 → 安全 HTML 段落（本地撰写保存时使用）。 */
export function plainTextToDiaryHtml(text: string): string {
  const paragraphs = parseDiaryContent(text);
  return serializeDiaryParagraphs(paragraphs);
}

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------

function normalizeCollection(raw: unknown): DiaryCollection | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (typeof raw === 'string') {
    const name = clip(raw.trim(), MAX_DIARY_TITLE);
    return name ? { name, desc: '' } : undefined;
  }
  if (!isRecord(raw)) return undefined;
  const name = clip(pickText(raw, ['name', 'title', 'item']), MAX_DIARY_TITLE);
  const desc = clip(pickText(raw, ['desc', 'description', 'note', 'notes', 'detail']), MAX_DIARY_DAYS_TEXT);
  if (!name && !desc) return undefined;
  return { name, desc };
}

function normalizeCollectionInput(collection: unknown, name: unknown, desc: unknown): DiaryCollection | undefined {
  if (collection !== undefined) return normalizeCollection(collection);
  const n = clip(textOf(name), MAX_DIARY_TITLE);
  const d = clip(textOf(desc), MAX_DIARY_DAYS_TEXT);
  if (!n && !d) return undefined;
  return { name: n, desc: d };
}

function rawContentOf(record: UnknownRecord): unknown {
  for (const key of ['content', 'html', 'body', 'text', 'paragraphs']) {
    if (record[key] !== undefined && record[key] !== null) return record[key];
  }
  return '';
}

function contentToText(raw: unknown): string {
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) {
    return raw.map(item => (typeof item === 'string' ? `<p>${item}</p>` : textOf(item))).join('');
  }
  return textOf(raw);
}

export interface NormalizeDiaryEntryOptions {
  character?: string;
  fallbackCharacter?: string;
  now?: number;
  origin?: DiaryOrigin;
  source?: DiaryEntrySource;
}

/** 单条原始日记 → DiaryEntry；无正文/无角色/坏数据返回 null。 */
export function normalizeDiaryEntry(raw: unknown, options: NormalizeDiaryEntryOptions = {}): DiaryEntry | null {
  if (!isRecord(raw)) return null;
  const now = finiteNumber(options.now) ?? Date.now();
  const character = clip(
    textOf(options.character) || textOf(raw.character) || textOf(raw.name) || textOf(raw.author) || textOf(raw.role)
      || textOf(options.fallbackCharacter),
    MAX_DIARY_TITLE,
  );
  if (!character) return null;

  const rawContent = rawContentOf(raw);
  const content = sanitizeDiaryContent(contentToText(rawContent));
  if (!content) return null;

  let rawDateText = '';
  for (const key of ['date', 'dateLabel', 'date_text', 'day']) {
    if (typeof raw[key] === 'string' && raw[key]!.trim()) { rawDateText = (raw[key] as string).trim(); break; }
  }
  const date = normalizeDiaryDate(rawDateText);
  const dateLabel = date ? diaryDateLabel(date) : (rawDateText || '日期未注明');

  const createdAt = asMs(raw.createdAt ?? raw.created_at ?? raw.timestamp) ?? now;
  const updatedAt = asMs(raw.updatedAt ?? raw.updated_at) ?? createdAt;
  const rawId = raw.id ?? raw.entryId ?? raw.entry_id;
  const id = (typeof rawId === 'string' || typeof rawId === 'number') && String(rawId).trim()
    ? String(rawId).trim()
    : `diary-${stableContentHash(`${character}|${dateLabel}|${content.slice(0, 200)}`)}`;

  const collection = normalizeCollection(raw.collection)
    ?? (raw.collectionName !== undefined || raw.collectionDesc !== undefined
      ? normalizeCollectionInput(undefined, raw.collectionName, raw.collectionDesc)
      : undefined);

  const source = options.source ?? (isRecord(raw.source) ? normalizeDiarySource(raw.source) : undefined);
  const origin: DiaryOrigin = options.origin ?? (raw.origin === 'local' ? 'local' : 'ai');

  return {
    id,
    character,
    date,
    dateLabel,
    weather: clip(textOf(raw.weather ?? raw.weatherText ?? raw.weather_text), MAX_DIARY_WEATHER),
    title: clip(pickText(raw, ['title', 'subject', 'heading']), MAX_DIARY_TITLE),
    content,
    ...(collection ? { collection } : {}),
    createdAt,
    updatedAt,
    origin,
    ...(source && Object.keys(source).length > 0 ? { source } : {}),
  };
}

function normalizeDiarySource(raw: UnknownRecord): DiaryEntrySource | undefined {
  const source: DiaryEntrySource = {};
  if (typeof raw.chatId === 'string' && raw.chatId) source.chatId = raw.chatId;
  if (typeof raw.floor === 'number' && Number.isFinite(raw.floor)) source.floor = Math.floor(raw.floor);
  else if (raw.floor === null) source.floor = null;
  if (typeof raw.messageHash === 'string' && raw.messageHash) source.messageHash = raw.messageHash;
  if (typeof raw.blockHash === 'string' && raw.blockHash) source.blockHash = raw.blockHash;
  return Object.keys(source).length > 0 ? source : undefined;
}

export function createInitialDiaryState(now: number = Date.now()): DiaryState {
  return { schemaVersion: 1, entries: [], appliedHashes: [], createdAt: now, updatedAt: now };
}

/** 旧/新/坏 state → DiaryState。容忍 `{entries}`、`{diary}`、`{diaries}`、数组与单条对象。 */
export function normalizeDiaryState(raw: unknown, now: number = Date.now()): DiaryState {
  const state: DiaryState = createInitialDiaryState(finiteNumber(now) ?? Date.now());
  if (raw === undefined || raw === null) return state;

  const candidates: unknown[] = [];
  let fallbackCharacter = '';
  if (Array.isArray(raw)) {
    candidates.push(...raw);
  } else if (isRecord(raw)) {
    const hashes = Array.isArray(raw.appliedHashes)
      ? raw.appliedHashes.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
      : [];
    state.appliedHashes = [...new Set(hashes)].slice(-DIARY_APPLIED_HASH_LIMIT);
    state.createdAt = finiteNumber(raw.createdAt) ?? state.createdAt;
    state.updatedAt = finiteNumber(raw.updatedAt) ?? state.updatedAt;
    fallbackCharacter = textOf(raw.character ?? raw.name ?? raw.author);
    if (Array.isArray(raw.entries)) candidates.push(...raw.entries);
    else if (Array.isArray(raw.diaries)) candidates.push(...raw.diaries);
    else if (Array.isArray(raw.diary)) candidates.push(...raw.diary);
    else if (isRecord(raw.diary)) candidates.push(raw.diary);
    else if (Array.isArray(raw.diaryEntries)) candidates.push(...raw.diaryEntries);
    else if (raw.content !== undefined || raw.html !== undefined) candidates.push(raw);
  }
  const byId = new Map<string, DiaryEntry>();
  for (const candidate of candidates) {
    const entry = normalizeDiaryEntry(candidate, { fallbackCharacter, now: state.createdAt });
    if (entry) byId.set(entry.id, entry);
  }
  state.entries = [...byId.values()].sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt);
  return state;
}

// ---------------------------------------------------------------------------
// 选择器
// ---------------------------------------------------------------------------

export function toDiaryEntryView(entry: DiaryEntry): DiaryEntryView {
  const paragraphs = parseDiaryContent(entry.content);
  const plainText = paragraphs.map(paragraph => paragraph.runs.map(run => run.text).join('')).join('\n');
  const badges = dateBadges(entry.date);
  return {
    ...entry,
    paragraphs,
    plainText,
    summary: diarySummary(entry.content),
    dayBadge: badges.day,
    monthBadge: badges.month,
  };
}

export function listDiaryEntries(stateInput: unknown, characterName?: string): DiaryEntryView[] {
  const state = normalizeDiaryState(stateInput);
  const name = typeof characterName === 'string' ? characterName.trim() : '';
  return state.entries
    .filter(entry => (name ? entry.character === name : true))
    .slice()
    .sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt || (left.id < right.id ? -1 : 1))
    .map(toDiaryEntryView);
}

export function getDiaryEntry(stateInput: unknown, id: string): DiaryEntryView | null {
  if (!id) return null;
  const state = normalizeDiaryState(stateInput);
  const entry = state.entries.find(item => item.id === id);
  return entry ? toDiaryEntryView(entry) : null;
}

/**
 * 角色选择来源：`profile.contacts`（按原顺序，不重复）；再并上日记里出现但联系人里没有的作者
 * （旧交互如此，避免旧 AI 日记找不到作者）。不自动把「我」加为可选角色；若确有以我名义写的
 * 日记，会以额外作者出现。
 */
export function deriveDiaryCharacters(profile: DiaryProfileLike | null | undefined, stateInput: unknown): DiaryCharacter[] {
  const state = normalizeDiaryState(stateInput);
  const counts = new Map<string, number>();
  for (const entry of state.entries) counts.set(entry.character, (counts.get(entry.character) ?? 0) + 1);

  const result: DiaryCharacter[] = [];
  const seen = new Set<string>();
  const contacts = isRecord(profile) && Array.isArray(profile.contacts) ? profile.contacts : [];
  contacts.forEach((contact, index) => {
    if (!isRecord(contact)) return;
    const name = textOf(contact.name) || textOf(contact.nickname);
    if (!name || seen.has(name)) return;
    seen.add(name);
    result.push({
      id: (typeof contact.id === 'string' && contact.id.trim()) || `diary-contact-${index}`,
      name,
      avatar: typeof contact.avatar === 'string' ? contact.avatar.trim() : '',
      count: counts.get(name) ?? 0,
    });
  });

  // 额外作者按最近日记顺序追加。
  for (const entry of listDiaryEntries(state)) {
    if (seen.has(entry.character)) continue;
    seen.add(entry.character);
    result.push({
      id: `diary-char-${entry.character}`,
      name: entry.character,
      avatar: '',
      count: counts.get(entry.character) ?? 0,
    });
  }
  return result;
}

export function countDiaryEntriesByCharacter(stateInput: unknown): Record<string, number> {
  const state = normalizeDiaryState(stateInput);
  const counts: Record<string, number> = {};
  for (const entry of state.entries) counts[entry.character] = (counts[entry.character] ?? 0) + 1;
  return counts;
}

/** 本地撰写/复制提示词：说明格式与旧字段；不会自动调用 AI。 */
export function buildDiaryPrompt(character: string, date: string = ''): string {
  const name = character.trim() || '角色名';
  const label = date ? diaryDateLabel(date) : '今天';
  return [
    `请以${name}的第一人称写一篇 ${label} 的日记（只写已经发生的事，参考当日全部事件）。`,
    '只输出一个 <phone_module type="diary" version="1"> 内容块，块内是 JSON，不要代码围栏和额外解释：',
    '<phone_module type="diary" version="1">',
    `{"schemaVersion":1,"character":"${name}","date":"${date || 'YYYY-MM-DD'}","weather":"☀️ 晴 / 18℃","title":"可选","content":"<p>内容：</p><p>……</p>","collection":{"name":"可选的纪念品名称","desc":"纪念品描述"}}`,
    '</phone_module>',
    'content 可用 <p> 分段，并少量使用 <span class="highlight|underline|emphasis|strikethrough|handwritten|messy|censored">；没有值得记录的纪念品就省略 collection。',
    '把以上内容作为提示发给酒馆主 AI；它回复中的 diary 内容块会自动导入到本页。',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// 本地动作（纯函数）
// ---------------------------------------------------------------------------

function newId(prefix: string): string {
  try {
    const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    const uuid = cryptoObj?.randomUUID?.();
    if (uuid) return `${prefix}-${uuid}`;
  } catch {
    // fallthrough
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function cloneState(state: DiaryState): DiaryState {
  return {
    schemaVersion: 1,
    entries: state.entries.map(entry => ({
      ...entry,
      ...(entry.collection ? { collection: { ...entry.collection } } : {}),
      ...(entry.source ? { source: { ...entry.source } } : {}),
    })),
    appliedHashes: [...state.appliedHashes],
    createdAt: state.createdAt,
    updatedAt: state.updatedAt,
  };
}

/** 本地新建日记：要求角色、合法日期、非空正文；其余可选。 */
export function addDiaryEntry(
  stateInput: unknown,
  input: DiaryEntryInput,
  now: number = Date.now(),
): DiaryMutationResult {
  const base = cloneState(normalizeDiaryState(stateInput, now));
  const character = clip(textOf(input?.character), MAX_DIARY_TITLE);
  if (!character) return { state: base, entry: null, error: '请选择角色' };
  const date = normalizeDiaryDate(input?.date);
  if (!date) return { state: base, entry: null, error: '请选择有效的日期' };
  const content = sanitizeDiaryContent(typeof input?.content === 'string' ? input.content : textOf(input?.content));
  if (!content) return { state: base, entry: null, error: '请填写日记内容' };

  const collection = normalizeCollectionInput(input?.collection, input?.collectionName, input?.collectionDesc);
  const entry: DiaryEntry = {
    id: newId('diary'),
    character,
    date,
    dateLabel: diaryDateLabel(date),
    weather: clip(textOf(input?.weather), MAX_DIARY_WEATHER),
    title: clip(textOf(input?.title), MAX_DIARY_TITLE),
    content,
    ...(collection ? { collection } : {}),
    createdAt: now,
    updatedAt: now,
    origin: 'local',
  };
  base.entries.push(entry);
  base.updatedAt = now;
  return { state: base, entry: toDiaryEntryView(entry), error: null };
}

/** 编辑日记；`content` 未传 = 保留原文（避免无意丢失旧版 span）；传了则重新净化。 */
export function updateDiaryEntry(
  stateInput: unknown,
  id: string,
  patch: DiaryEntryPatch,
  now: number = Date.now(),
): DiaryMutationResult {
  const base = cloneState(normalizeDiaryState(stateInput, now));
  const index = base.entries.findIndex(entry => entry.id === id);
  if (index < 0) return { state: base, entry: null, error: '日记不存在或已被删除' };
  const existing = base.entries[index]!;
  const character = patch.character !== undefined ? clip(textOf(patch.character), MAX_DIARY_TITLE) : existing.character;
  if (!character) return { state: base, entry: null, error: '请选择角色' };
  const date = patch.date !== undefined ? normalizeDiaryDate(patch.date) : existing.date;
  if (!date) return { state: base, entry: null, error: '请选择有效的日期' };

  let content = existing.content;
  if (patch.content !== undefined) {
    const nextContent = sanitizeDiaryContent(typeof patch.content === 'string' ? patch.content : textOf(patch.content));
    if (!nextContent) return { state: base, entry: null, error: '请填写日记内容' };
    content = nextContent;
  }

  let collection = existing.collection;
  if (patch.collection !== undefined) collection = normalizeCollection(patch.collection);
  else if (patch.collectionName !== undefined || patch.collectionDesc !== undefined) {
    collection = normalizeCollectionInput(undefined, patch.collectionName, patch.collectionDesc);
  }

  const updated: DiaryEntry = {
    ...existing,
    character,
    date,
    dateLabel: diaryDateLabel(date),
    weather: patch.weather !== undefined ? clip(textOf(patch.weather), MAX_DIARY_WEATHER) : existing.weather,
    title: patch.title !== undefined ? clip(textOf(patch.title), MAX_DIARY_TITLE) : existing.title,
    content,
    ...(collection ? { collection: { ...collection } } : {}),
    updatedAt: now,
  };
  if (!collection) delete updated.collection;
  base.entries[index] = updated;
  base.updatedAt = now;
  return { state: base, entry: toDiaryEntryView(updated), error: null };
}

export function deleteDiaryEntry(
  stateInput: unknown,
  id: string,
  now: number = Date.now(),
): DiaryMutationResult {
  const base = cloneState(normalizeDiaryState(stateInput, now));
  const index = base.entries.findIndex(entry => entry.id === id);
  if (index < 0) return { state: base, entry: null, error: '日记不存在或已被删除' };
  const [removed] = base.entries.splice(index, 1);
  base.updatedAt = now;
  return { state: base, entry: removed ? toDiaryEntryView(removed) : null, error: null };
}
