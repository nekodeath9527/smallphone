/**
 * 浏览器模块 · 纯数据层（normalize / 内置演示索引 / 本地搜索 / 收藏 / UI 状态机）。
 *
 * 说明：新版没有外部网络。搜索顺序：
 * 1) 同一 query 已保存的搜索结果（AI 写入的 `<phone_module type="browser">` 或历史本地搜索）优先；
 * 2) 已保存的 AI 页面（按关键词命中，AI 结果优先于演示索引）；
 * 3) 内置演示索引（7 条，本地内容）。
 * 所有历史 / 收藏 / AI 页面存 `state.modules.browser`，不请求外部网页、不加载 iframe。
 */
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource } from '../types';

type UnknownRecord = Record<string, unknown>;

export const BROWSER_SCHEMA_VERSION = 1 as const;
export const BROWSER_HISTORY_LIMIT = 20;
export const BROWSER_APPLIED_HASH_LIMIT = 200;
export const BROWSER_BOOKMARK_LIMIT = 100;
export const BROWSER_RESULTS_LIMIT = 200;

export type BrowserPage = 'home' | 'newtab' | 'results' | 'detail' | 'bookmarks';
export type BrowserCurrentPage = Exclude<BrowserPage, 'newtab'>;
export type BrowserResultOrigin = 'demo' | 'ai';
export type BrowserSearchSource = 'local' | 'ai';

export interface BrowserResultRecord {
  id: string;
  url: string;
  title: string;
  source: string;
  author: string;
  publishedAt: string;
  preview: string;
  content: string;
  /** 配图占位文字（不加载外链图片）。 */
  imageAlt: string;
  /** 首次 / 最近一次产生该结果的搜索词。 */
  query: string;
  origin: BrowserResultOrigin;
  savedAt: number;
  /** AI 来源凭证：`source` 是站点名（展示），这里另存 provenance。 */
  sourceMeta?: AiContentSource;
  /** sourceMeta 的同步兼容别名（部分模块/旧数据用 aiSource 命名）。 */
  aiSource?: AiContentSource;
}

export interface BrowserSearchRecord {
  id: string;
  query: string;
  normalizedQuery: string;
  resultIds: string[];
  at: number;
  date: string;
  time: string;
  source: BrowserSearchSource;
  /** AI 搜索记录的来源凭证；本地搜索没有。 */
  sourceRef?: AiContentSource;
}

export interface BrowserState {
  schemaVersion: typeof BROWSER_SCHEMA_VERSION;
  /** 仅 AI 写入的页面；内置演示索引是常量，不落库。 */
  results: BrowserResultRecord[];
  /** 搜索历史（新→旧，去重，最多 20 条），结果按 id 指向 results 或演示索引。 */
  searches: BrowserSearchRecord[];
  /** 收藏快照（新→旧），独立于搜索历史。 */
  bookmarks: BrowserResultRecord[];
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface BrowserQuickLink {
  label: string;
  query: string;
  icon: string;
}

export interface BrowserTabState {
  page: BrowserCurrentPage;
  query: string;
  result: BrowserResultRecord | null;
  returnPage: 'results' | 'bookmarks';
}

export interface BrowserUiState {
  activeTab: 'current' | 'new';
  newTabOpen: boolean;
  current: BrowserTabState;
}

export interface BrowserLocalSearchResult {
  state: BrowserState;
  results: BrowserResultRecord[];
  search: BrowserSearchRecord | null;
}

/** 「分享给联系人」面板用到的联系人（只读角色卡 profile.contacts，不含群聊）。 */
export interface BrowserShareContact {
  name: string;
  avatar: string;
}

export interface BrowserContentBlock {
  type: 'heading' | 'paragraph' | 'list' | 'quote';
  text: string;
  level?: number;
}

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
    return firstText(value.text, value.c, value.content, value.body, value.markdown, value.value);
  }
  return '';
}

/** 归一化持久化的 AI 来源凭证；无效/空值返回 undefined（不推断）。 */
function normalizeAiSource(raw: unknown): AiContentSource | undefined {
  if (!isRecord(raw)) return undefined;
  const chatId = typeof raw.chatId === 'string' ? raw.chatId : '';
  const blockHash = typeof raw.blockHash === 'string' ? raw.blockHash : '';
  const floor = typeof raw.floor === 'number' && Number.isFinite(raw.floor) ? Math.trunc(raw.floor) : null;
  if (chatId === '' && blockHash === '' && floor === null) return undefined;
  return { chatId, floor, blockHash };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatBrowserStamp(now: number): { date: string; time: string } {
  const dt = new Date(Number.isFinite(now) ? now : Date.now());
  return {
    date: `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日`,
    time: `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`,
  };
}

function derivePreview(content: string, limit = 60): string {
  const line = content
    .split(/\r?\n/)
    .map(item => item.trim())
    .find(item => item !== '');
  if (!line) return '';
  const flat = line.replace(/^#{1,4}\s+/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\s+/g, ' ');
  return flat.length > limit ? `${flat.slice(0, limit)}…` : flat;
}

export function normalizeSearchQuery(query: string): string {
  return String(query ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function normalizeUrlKey(url: string): string {
  return String(url ?? '').trim().toLowerCase().replace(/\/+$/, '');
}

function hostnameOf(url: string): string {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return '';
  try {
    return new URL(trimmed).hostname;
  } catch {
    const match = trimmed.match(/^(?:https?:)?\/\/([^/?#]+)/i);
    return match ? (match[1] || '').replace(/^www\./i, '') : '';
  }
}

/** 结果去重键：优先 URL（忽略大小写与末尾斜杠），无 URL 用标题。 */
export function browserResultKey(value: { url?: string; title?: string }): string {
  const url = normalizeUrlKey(value.url || '');
  if (url) return `url:${url}`;
  return `title:${normalizeSearchQuery(value.title || '')}`;
}

export function browserOriginLabel(origin: BrowserResultOrigin): string {
  return origin === 'demo' ? '本地演示页面' : 'AI 剧情页面';
}

/**
 * 内置演示索引 7 条（校园生活 / 二手 / 文娱 / 天气等）。
 * 注意：内容为本地演示文本，不联网、不加载任何外部资源；`url` 仅作为文字展示与应用内详情标识。
 * 关键演示查询「海临二中 秋日祭」正好命中前 3 条（与旧截图 109 的三条结果对应）。
 */
export const DEMO_BROWSER_RESULTS: readonly BrowserResultRecord[] = [
  {
    id: 'browser-demo-1',
    url: 'https://school.example.test/autumn-festival',
    title: '海临二中 2026 秋日祭活动指南',
    source: '海临二中官网',
    author: '学生会',
    publishedAt: '2026-12-22',
    preview: '本周五放学后开始，操场摊位、社团演出和灯会时间表已公布。',
    content:
      '## 秋日祭活动指南\n\n本周五放学后，海临二中秋日祭将在操场和体育馆举行。\n\n- 17:30 各班布置摊位\n- 18:30 体育馆音乐会\n- 20:00 操场灯会\n\n摄影社的晚霞投稿点设在图书馆门口，欢迎带作品来交换明信片。',
    imageAlt: '操场灯会与社团摊位示意图',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
  {
    id: 'browser-demo-2',
    url: 'https://local.example.test/cat-cafe',
    title: '后门猫咖探店：三花猫的营业时间',
    source: '海临生活志',
    author: '探店小分队',
    publishedAt: '2026-12-20',
    preview: '下午四点到晚上九点营业，学生证可享八折。',
    content:
      '## 营业时间\n\n海临二中东门旁的「后门猫咖」下午四点到晚上九点营业，秋日祭当周延长到 22:00。\n\n- 16:00–21:00（秋日祭当周至 22:00）\n- 凭海临二中学生证可享八折\n- 三花猫「年糕」通常趴在窗边\n\n注意：店内不允许外带食物。',
    imageAlt: '窗边趴着的三花猫年糕',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
  {
    id: 'browser-demo-3',
    url: 'https://weather.example.test/seaside',
    title: '海临市今日天气：晴，8℃',
    source: '海临气象台',
    author: '海临气象台',
    publishedAt: '2026-12-23',
    preview: '傍晚有分散性晚霞，适合散步。',
    content:
      '## 今天\n\n海临市今天晴，最高 8℃，微风。\n\n秋日祭当天傍晚有分散性晚霞，海临二中操场一带视野开阔，适合散步和拍照，夜间降温请注意添衣。',
    imageAlt: '海边晚霞与城市天际线',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
  {
    id: 'browser-demo-4',
    url: 'https://campus.example.test/flea-market',
    title: '校园二手市集本周六开张',
    source: '校园生活社',
    author: '校园生活社',
    publishedAt: '2026-12-21',
    preview: '周六 14:00 在体育馆前广场，摊位招募中。',
    content:
      '## 二手市集\n\n本周六 14:00–18:00，体育馆前广场将举办校园二手市集。\n\n- 摊位报名截止周五 18:00\n- 可交易旧书、手作、闲置文具\n- 现场提供热可可\n\n雨天顺延至下周一。',
    imageAlt: '体育馆前的市集摊位棚',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
  {
    id: 'browser-demo-5',
    url: 'https://library.example.test/new-books',
    title: '图书馆新书角上架：本月书单',
    source: '海临二中图书馆',
    author: '图书管理员',
    publishedAt: '2026-12-19',
    preview: '新书角刚上架一批文学与摄影类新书，可凭校园卡借阅。',
    content:
      '## 新书角\n\n图书馆一楼新书角刚上架，开放至 21:30。\n\n- 《海边的旧书店》\n- 《晚霞摄影入门》\n- 《城市漫步地图》\n\n可凭校园卡借阅，每人每次两册。',
    imageAlt: '图书馆木桌上的新书与借阅卡',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
  {
    id: 'browser-demo-6',
    url: 'https://sports.example.test/badminton',
    title: '体育馆周末羽毛球开放时段',
    source: '海临二中体育组',
    author: '体育组',
    publishedAt: '2026-12-18',
    preview: '周六周日 9:00–17:00 开放，需提前在体育组登记。',
    content:
      '## 开放时段\n\n周末体育馆羽毛球场地开放：\n\n- 周六、周日 9:00–17:00\n- 每场 1 小时，需提前到体育组登记\n- 请自备球拍与运动鞋\n\n雨天照常开放。',
    imageAlt: '体育馆里空着的羽毛球场',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
  {
    id: 'browser-demo-7',
    url: 'https://clubs.example.test/recruit',
    title: '社团招新：摄影社与广播站',
    source: '海临二中社团联合会',
    author: '社团联合会',
    publishedAt: '2026-12-17',
    preview: '本周五午休在连廊设摊，欢迎高一高二同学来玩。',
    content:
      '## 招新安排\n\n社团招新将在本周五午休于教学楼连廊举行。\n\n- 摄影社：带一张自己拍的照片即可报名\n- 广播站：现场朗读一段文字\n- 动漫社、篮球社、文学社同步招新\n\n现场可领取社团徽章。',
    imageAlt: '连廊下摆着社团招新海报的桌子',
    query: '',
    origin: 'demo',
    savedAt: 0,
  },
];

/** 新标签页 / 首页的快速入口。 */
export const BROWSER_QUICK_LINKS: readonly BrowserQuickLink[] = [
  { label: '秋日祭', icon: '🎪', query: '海临二中 秋日祭' },
  { label: '图书馆新书', icon: '📚', query: '图书馆 新书' },
  { label: '后门猫咖', icon: '🐱', query: '后门猫咖' },
  { label: '二手市集', icon: '🧺', query: '二手 市集' },
  { label: '周末羽毛球', icon: '🏸', query: '羽毛球' },
  { label: '社团招新', icon: '🎨', query: '社团 招新' },
];

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------

export interface NormalizeBrowserResultOptions {
  origin?: BrowserResultOrigin;
  query?: string;
  fallbackQuery?: string;
  savedAt?: number;
  now?: number;
}

/** 把旧/新 browser result 归一为 BrowserResultRecord；坏项返回 null。 */
export function normalizeBrowserResult(raw: unknown, options: NormalizeBrowserResultOptions = {}): BrowserResultRecord | null {
  let source: unknown = raw;
  if (typeof source === 'string' && source.trim()) {
    source = { title: source.trim(), content: source.trim(), preview: source.trim() };
  }
  if (!isRecord(source)) return null;

  const url = firstText(source.url, source.link, source.href, source.address, source.website);
  const title = firstText(source.title, source.name, source.headline, source.heading, source.pageTitle, source.page_title);
  const content = longText(
    source.content ?? source.body ?? source.text ?? source.article ?? source.detail ?? source.markdown ?? source.pageContent ?? source.page_content,
  );
  const previewRaw = firstText(source.preview, source.summary, source.description, source.desc, source.excerpt, source.snippet);
  const preview = previewRaw || derivePreview(content);
  if (!url && !title && !content && !previewRaw) return null;

  const sourceName = firstText(source.source, source.site, source.siteName, source.site_name, source.publisher, source.provider)
    || hostnameOf(url)
    || '本地页面';
  const author = firstText(source.author, source.byline, source.writer, source.creator);
  const publishedAt = firstText(
    source.publishedAt,
    source.publishTime,
    source.publish_time,
    source.published,
    source.pubDate,
    source.pub_date,
    source.date,
    source.time,
  );

  // 配图：只收文字说明，不收外链 URL，避免加载外部图片。
  let imageAlt = '';
  const imageRaw = source.imageAlt ?? source.image_alt ?? source.image ?? source.cover ?? source.thumbnail ?? source.imageDesc ?? source.image_desc;
  if (typeof imageRaw === 'string') {
    const value = imageRaw.trim();
    if (value && !/^(?:https?:)?\/\//i.test(value) && !/^data:image\//i.test(value)) imageAlt = value;
  } else if (isRecord(imageRaw)) {
    imageAlt = firstText(imageRaw.alt, imageRaw.desc, imageRaw.description, imageRaw.caption, imageRaw.title);
  } else if (Array.isArray(imageRaw)) {
    const first = imageRaw.find(item => typeof item === 'string' || isRecord(item));
    if (typeof first === 'string') imageAlt = first.trim();
    else if (isRecord(first)) imageAlt = firstText(first.alt, first.desc, first.description, first.caption, first.title);
  }
  if (/^(?:https?:)?\/\//i.test(imageAlt)) imageAlt = '';

  const query = firstText(source.query, source.keyword, source.searchQuery, source.search_query, options.query) || options.fallbackQuery || '';
  const origin: BrowserResultOrigin = options.origin ?? (source.origin === 'demo' ? 'demo' : 'ai');
  const fallbackTitle = title || url || `未命名页面 ${stableContentHash(content || preview)}`;
  const titleKey = title || fallbackTitle;
  const explicitId = text(source.id);
  const key = browserResultKey({ url, title: titleKey });
  const id = explicitId || (origin === 'demo' ? `demo-${stableContentHash(key)}` : `web-${stableContentHash(key)}`);
  const savedAt = options.savedAt ?? (typeof source.savedAt === 'number' && Number.isFinite(source.savedAt) ? source.savedAt : options.now ?? 0);
  // source 是站点名；只有极少数手写/迁移状态可能把来源凭证对象塞进 source，这里仅在它是对象时兜底识别。
  const sourceMeta = normalizeAiSource(source.sourceMeta)
    ?? normalizeAiSource(source.aiSource)
    ?? normalizeAiSource(source.source);
  const aiSource = normalizeAiSource(source.aiSource) ?? sourceMeta;

  return {
    id,
    url,
    title: titleKey,
    source: sourceName,
    author,
    publishedAt,
    preview,
    content: content || preview,
    imageAlt,
    query,
    origin,
    savedAt,
    ...(sourceMeta ? { sourceMeta, aiSource: aiSource ?? sourceMeta } : {}),
  };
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
  return out.slice(-BROWSER_APPLIED_HASH_LIMIT);
}

function normalizeBrowserSearchRecord(raw: unknown, now: number): BrowserSearchRecord | null {
  if (!isRecord(raw)) return null;
  const query = firstText(raw.query, raw.keyword, raw.q, raw.search, raw.text);
  if (!query) return null;
  const normalizedQuery = normalizeSearchQuery(query);
  if (!normalizedQuery) return null;
  const source: BrowserSearchSource = raw.source === 'ai' ? 'ai' : 'local';
  const stamp = formatBrowserStamp(now);
  const at = typeof raw.at === 'number' && Number.isFinite(raw.at) ? raw.at : now;
  const resultIds = Array.isArray(raw.resultIds)
    ? [...new Set(raw.resultIds.filter((item): item is string => typeof item === 'string' && item.trim() !== ''))]
    : [];
  const date = firstText(raw.date) || stamp.date;
  const time = firstText(raw.time) || stamp.time;
  const sourceRef = normalizeAiSource(raw.sourceRef);
  return {
    id: firstText(raw.id) || `bsearch-${stableContentHash(normalizedQuery)}`,
    query,
    normalizedQuery,
    resultIds,
    at,
    date,
    time,
    source,
    ...(sourceRef ? { sourceRef } : {}),
  };
}

export function isValidBrowserState(raw: unknown): raw is BrowserState {
  return isRecord(raw) && raw.schemaVersion === BROWSER_SCHEMA_VERSION && Array.isArray(raw.results);
}

export function createInitialBrowserState(now: number = Date.now()): BrowserState {
  return {
    schemaVersion: BROWSER_SCHEMA_VERSION,
    results: [],
    searches: [],
    bookmarks: [],
    appliedHashes: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** 任意原始值 -> 安全 BrowserState；坏结构回退到空初始状态（演示索引是常量，始终可用）。 */
export function normalizeBrowserState(raw: unknown, now: number = Date.now()): BrowserState {
  if (!isValidBrowserState(raw)) return createInitialBrowserState(now);
  const results: BrowserResultRecord[] = [];
  const resultKeys = new Set<string>();
  for (const item of raw.results as unknown[]) {
    const record = normalizeBrowserResult(item, { now });
    if (!record) continue;
    const key = browserResultKey(record);
    if (resultKeys.has(key)) continue;
    resultKeys.add(key);
    results.push(record);
  }
  const searches: BrowserSearchRecord[] = [];
  const seenQueries = new Set<string>();
  for (const item of Array.isArray(raw.searches) ? (raw.searches as unknown[]) : []) {
    const record = normalizeBrowserSearchRecord(item, now);
    if (!record || seenQueries.has(record.normalizedQuery)) continue;
    seenQueries.add(record.normalizedQuery);
    searches.push(record);
  }
  const bookmarks: BrowserResultRecord[] = [];
  const bookmarkKeys = new Set<string>();
  for (const item of Array.isArray(raw.bookmarks) ? (raw.bookmarks as unknown[]) : []) {
    const record = normalizeBrowserResult(item, { now });
    if (!record) continue;
    const key = browserResultKey(record);
    if (bookmarkKeys.has(key)) continue;
    bookmarkKeys.add(key);
    bookmarks.push({ ...record, savedAt: typeof item === 'object' && item !== null && 'savedAt' in item && typeof (item as UnknownRecord).savedAt === 'number' ? ((item as UnknownRecord).savedAt as number) : now });
  }
  const created = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const updated = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : now;
  return {
    schemaVersion: BROWSER_SCHEMA_VERSION,
    results: results.slice(0, BROWSER_RESULTS_LIMIT),
    searches: searches.slice(0, BROWSER_HISTORY_LIMIT),
    bookmarks: bookmarks.slice(0, BROWSER_BOOKMARK_LIMIT),
    appliedHashes: normalizeHashes(raw.appliedHashes),
    createdAt: created,
    updatedAt: updated,
  };
}

// ---------------------------------------------------------------------------
// 结果查找 / 本地搜索
// ---------------------------------------------------------------------------

/** 已保存 AI 页面 + 内置演示索引（同键去重，AI 覆盖演示）。 */
export function getAllBrowserResults(state: BrowserState): BrowserResultRecord[] {
  const byKey = new Map<string, BrowserResultRecord>();
  for (const item of DEMO_BROWSER_RESULTS) byKey.set(browserResultKey(item), item);
  for (const item of state.results) byKey.set(browserResultKey(item), item);
  return [...byKey.values()];
}

export function findBrowserResultById(state: BrowserState, id: string | null | undefined): BrowserResultRecord | null {
  if (!id) return null;
  return getAllBrowserResults(state).find(item => item.id === id) ?? null;
}

function resultHaystack(result: BrowserResultRecord): string {
  return [result.title, result.source, result.author, result.preview, result.content, result.url, result.imageAlt, result.query]
    .join('\n')
    .toLowerCase();
}

function resultMatchesTokens(result: BrowserResultRecord, tokens: readonly string[]): boolean {
  if (tokens.length === 0) return false;
  const haystack = resultHaystack(result);
  return tokens.every(token => haystack.includes(token));
}

function resultScore(result: BrowserResultRecord, tokens: readonly string[]): number {
  let score = 0;
  const title = result.title.toLowerCase();
  const preview = result.preview.toLowerCase();
  const sourceName = result.source.toLowerCase();
  const author = result.author.toLowerCase();
  const content = result.content.toLowerCase();
  const url = result.url.toLowerCase();
  const imageAlt = result.imageAlt.toLowerCase();
  for (const token of tokens) {
    if (title.includes(token)) score += 8;
    if (preview.includes(token)) score += 5;
    if (sourceName.includes(token)) score += 3;
    if (author.includes(token)) score += 2;
    if (content.includes(token)) score += 2;
    if (url.includes(token)) score += 1;
    if (imageAlt.includes(token)) score += 1;
  }
  return score;
}

/**
 * 应用内本地搜索（无网络）：
 * 1) 同 query 的已保存搜索（AI 或历史本地搜索）的结果按原顺序优先；
 * 2) 其余页面按关键词匹配：AI 页面优先于内置演示索引，同来源内按匹配得分排序；
 * 3) 没有任何匹配 → 返回 []（UI 显示无结果空态）。
 */
export function localSearchBrowser(state: BrowserState, query: string): BrowserResultRecord[] {
  const normalizedQuery = normalizeSearchQuery(query);
  if (!normalizedQuery) return [];
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return [];
  const all = getAllBrowserResults(state);
  const byId = new Map(all.map(item => [item.id, item]));
  const out: BrowserResultRecord[] = [];
  const seen = new Set<string>();
  const add = (item: BrowserResultRecord | undefined): void => {
    if (!item) return;
    const key = browserResultKey(item);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };

  const saved = state.searches.find(item => item.normalizedQuery === normalizedQuery);
  if (saved) {
    for (const id of saved.resultIds) add(byId.get(id));
  }

  const orderIndex = new Map(all.map((item, index) => [item.id, index]));
  const extras = all
    .filter(item => !seen.has(browserResultKey(item)) && resultMatchesTokens(item, tokens))
    .sort((left, right) => {
      const originDelta = (left.origin === 'ai' ? 0 : 1) - (right.origin === 'ai' ? 0 : 1);
      if (originDelta !== 0) return originDelta;
      const scoreDelta = resultScore(right, tokens) - resultScore(left, tokens);
      if (scoreDelta !== 0) return scoreDelta;
      return (orderIndex.get(left.id) ?? 0) - (orderIndex.get(right.id) ?? 0);
    });
  for (const item of extras) add(item);
  return out;
}

/** 记录 / 更新一条搜索历史：同一 query 去重并置顶，最多 20 条；结果引用交回调用方解析。 */
export function recordBrowserSearch(
  state: BrowserState,
  query: string,
  resultIds: readonly string[],
  source: BrowserSearchSource = 'local',
  now: number = Date.now(),
): BrowserState {
  const cleaned = query.trim();
  const normalizedQuery = normalizeSearchQuery(cleaned);
  if (!normalizedQuery) return state;
  const stamp = formatBrowserStamp(now);
  const uniqueIds = [...new Set(resultIds.filter(id => typeof id === 'string' && id.trim() !== ''))];
  const record: BrowserSearchRecord = {
    id: `bsearch-${stableContentHash(normalizedQuery)}`,
    query: cleaned,
    normalizedQuery,
    resultIds: uniqueIds,
    at: now,
    date: stamp.date,
    time: stamp.time,
    source,
  };
  const rest = state.searches.filter(item => item.normalizedQuery !== normalizedQuery);
  return { ...state, searches: [record, ...rest].slice(0, BROWSER_HISTORY_LIMIT), updatedAt: now };
}

/** 执行一次本地搜索并持久化搜索历史（含无结果时也记录 query）。 */
export function applyLocalSearch(state: BrowserState, query: string, now: number = Date.now()): BrowserLocalSearchResult {
  const cleaned = query.trim();
  if (!cleaned) return { state, results: [], search: null };
  const results = localSearchBrowser(state, cleaned);
  const nextState = recordBrowserSearch(state, cleaned, results.map(item => item.id), 'local', now);
  const search = nextState.searches.find(item => item.normalizedQuery === normalizeSearchQuery(cleaned)) ?? null;
  return { state: nextState, results, search };
}

export function clearBrowserHistory(state: BrowserState, now: number = Date.now()): BrowserState {
  if (state.searches.length === 0) return state;
  return { ...state, searches: [], updatedAt: now };
}

export function selectRecentSearches(state: BrowserState, limit = 5): BrowserSearchRecord[] {
  return state.searches.slice(0, Math.max(0, limit));
}

// ---------------------------------------------------------------------------
// 收藏夹
// ---------------------------------------------------------------------------

export function isBrowserBookmarked(state: BrowserState, target: BrowserResultRecord | string): boolean {
  if (typeof target === 'string') {
    const url = normalizeUrlKey(target);
    return state.bookmarks.some(item => (url && normalizeUrlKey(item.url) === url) || browserResultKey(item) === browserResultKey({ title: target }));
  }
  const key = browserResultKey(target);
  return state.bookmarks.some(item => browserResultKey(item) === key);
}

export function findBrowserBookmark(state: BrowserState, target: BrowserResultRecord | string): BrowserResultRecord | null {
  if (typeof target === 'string') {
    const url = normalizeUrlKey(target);
    return state.bookmarks.find(item => (url && normalizeUrlKey(item.url) === url) || browserResultKey(item) === browserResultKey({ title: target })) ?? null;
  }
  const key = browserResultKey(target);
  return state.bookmarks.find(item => browserResultKey(item) === key) ?? null;
}

/** 收藏 / 取消收藏（同 URL 去重；收藏存快照，不依赖搜索历史是否还在）。 */
export function toggleBrowserBookmark(state: BrowserState, result: BrowserResultRecord, now: number = Date.now()): BrowserState {
  const key = browserResultKey(result);
  if (isBrowserBookmarked(state, result)) {
    return { ...state, bookmarks: state.bookmarks.filter(item => browserResultKey(item) !== key), updatedAt: now };
  }
  const snapshot: BrowserResultRecord = { ...result, savedAt: now };
  return {
    ...state,
    bookmarks: [snapshot, ...state.bookmarks.filter(item => browserResultKey(item) !== key)].slice(0, BROWSER_BOOKMARK_LIMIT),
    updatedAt: now,
  };
}

export function removeBrowserBookmark(state: BrowserState, target: BrowserResultRecord | string, now: number = Date.now()): BrowserState {
  const before = state.bookmarks.length;
  const next = state.bookmarks.filter(item => !isBrowserBookmarked({ ...state, bookmarks: [item] }, target));
  if (next.length === before) return state;
  return { ...state, bookmarks: next, updatedAt: now };
}

export function clearBrowserBookmarks(state: BrowserState, now: number = Date.now()): BrowserState {
  if (state.bookmarks.length === 0) return state;
  return { ...state, bookmarks: [], updatedAt: now };
}

// ---------------------------------------------------------------------------
// 详情相关结果 & 正文解析
// ---------------------------------------------------------------------------

/** 详情页「更多结果 / 相关结果」：同 query 的其它结果优先，其次关键词命中，最后补足其它页面（最多 limit 条）。 */
export function getRelatedBrowserResults(
  state: BrowserState,
  result: BrowserResultRecord,
  query: string,
  limit = 3,
): BrowserResultRecord[] {
  const all = getAllBrowserResults(state);
  const currentKey = browserResultKey(result);
  const normalizedQuery = normalizeSearchQuery(query || result.query || '');
  const tokens = normalizedQuery ? normalizedQuery.split(' ').filter(Boolean) : [];
  const out: BrowserResultRecord[] = [];
  const seen = new Set<string>([currentKey]);
  const push = (item: BrowserResultRecord | undefined): void => {
    if (!item) return;
    const key = browserResultKey(item);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };
  const saved = normalizedQuery ? state.searches.find(item => item.normalizedQuery === normalizedQuery) : undefined;
  if (saved) {
    for (const id of saved.resultIds) {
      if (out.length >= limit) break;
      push(all.find(item => item.id === id));
    }
  }
  if (tokens.length > 0 && out.length < limit) {
    const scored = all
      .filter(item => !seen.has(browserResultKey(item)) && resultMatchesTokens(item, tokens))
      .sort((left, right) => {
        const originDelta = (left.origin === 'ai' ? 0 : 1) - (right.origin === 'ai' ? 0 : 1);
        if (originDelta !== 0) return originDelta;
        return resultScore(right, tokens) - resultScore(left, tokens);
      });
    for (const item of scored) {
      if (out.length >= limit) break;
      push(item);
    }
  }
  for (const item of all) {
    if (out.length >= limit) break;
    push(item);
  }
  return out.slice(0, limit);
}

function stripInlineMarkdown(input: string): string {
  return input
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

/**
 * 把 AI / 演示正文解析为安全的纯文本块（heading / paragraph / list / quote）。
 * 不做 HTML 解析、不输出 v-html；内容里的 `<script>` 等只作为文本显示。
 */
export function parseBrowserContent(content: string): BrowserContentBlock[] {
  const lines = String(content ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks: BrowserContentBlock[] = [];
  let paragraph: string[] = [];
  let inFence = false;
  const flush = (): void => {
    if (paragraph.length === 0) return;
    blocks.push({ type: 'paragraph', text: paragraph.join('\n') });
    paragraph = [];
  };
  const currentList: string[] = [];
  const flushList = (): void => {
    if (currentList.length === 0) return;
    blocks.push({ type: 'list', text: currentList.join('\n') });
    currentList.length = 0;
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/^```/.test(line)) {
      inFence = !inFence;
      flush();
      flushList();
      continue;
    }
    if (inFence) {
      paragraph.push(rawLine);
      continue;
    }
    if (line === '') {
      flush();
      flushList();
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      flush();
      flushList();
      blocks.push({ type: 'heading', text: stripInlineMarkdown((heading[2] || '').trim()), level: Math.min(3, (heading[1] || '#').length) });
      continue;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flush();
      flushList();
      blocks.push({ type: 'quote', text: stripInlineMarkdown((quote[1] || '').trim()) });
      continue;
    }
    const listItem = line.match(/^(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (listItem) {
      flush();
      currentList.push(stripInlineMarkdown((listItem[1] || '').trim()));
      continue;
    }
    flushList();
    paragraph.push(stripInlineMarkdown(rawLine.trim()));
  }
  flush();
  flushList();
  return blocks;
}

// ---------------------------------------------------------------------------
// UI 状态机（纯函数，便于测试；View 用 reactive 持有）
// ---------------------------------------------------------------------------

export function createBrowserUiState(): BrowserUiState {
  return {
    activeTab: 'current',
    newTabOpen: false,
    current: { page: 'home', query: '', result: null, returnPage: 'results' },
  };
}

/** 打开新标签页（当前页状态保留，便于切回）。 */
export function browserOpenNewTab(ui: BrowserUiState): BrowserUiState {
  return { ...ui, newTabOpen: true, activeTab: 'new' };
}

/** 切回原标签页（新标签页仍保持打开，可再次切过去）。 */
export function browserSwitchToCurrentTab(ui: BrowserUiState): BrowserUiState {
  return { ...ui, activeTab: 'current' };
}

/** 关闭新标签页并回到原标签页。 */
export function browserCloseNewTab(ui: BrowserUiState): BrowserUiState {
  return { ...ui, newTabOpen: false, activeTab: 'current' };
}

/** 底栏「首页」：回首页并关闭新标签页。 */
export function browserGoHome(ui: BrowserUiState): BrowserUiState {
  return {
    activeTab: 'current',
    newTabOpen: false,
    current: { page: 'home', query: '', result: null, returnPage: 'results' },
  };
}

/** 底栏「收藏」：打开收藏夹（在当前标签页）。 */
export function browserOpenBookmarks(ui: BrowserUiState): BrowserUiState {
  return {
    activeTab: 'current',
    newTabOpen: false,
    current: { page: 'bookmarks', query: '', result: null, returnPage: 'bookmarks' },
  };
}

/** 展示某次搜索的结果页（从首页 / 新标签页 / 快速入口 / 历史进入）。 */
export function browserShowResults(ui: BrowserUiState, query: string): BrowserUiState {
  return {
    activeTab: 'current',
    newTabOpen: false,
    current: { page: 'results', query: query.trim(), result: null, returnPage: 'results' },
  };
}

/** 打开结果详情；记录来源（结果页 / 收藏页）以便返回。 */
export function browserOpenResult(ui: BrowserUiState, result: BrowserResultRecord): BrowserUiState {
  const fromBookmarks = ui.current.page === 'bookmarks';
  return {
    ...ui,
    activeTab: 'current',
    newTabOpen: false,
    current: {
      page: 'detail',
      query: ui.current.query || result.query || '',
      result,
      returnPage: fromBookmarks ? 'bookmarks' : 'results',
    },
  };
}

/** 详情页点「相关结果 / 更多结果」：保留当前来源与搜索词。 */
export function browserOpenRelatedResult(ui: BrowserUiState, result: BrowserResultRecord): BrowserUiState {
  return { ...ui, activeTab: 'current', current: { ...ui.current, page: 'detail', result } };
}

/** 详情页返回：回到结果页（保留 query）或收藏页。 */
export function browserBackFromDetail(ui: BrowserUiState): BrowserUiState {
  const returnPage = ui.current.returnPage;
  if (returnPage === 'bookmarks') {
    return {
      ...ui,
      activeTab: 'current',
      current: { page: 'bookmarks', query: '', result: null, returnPage: 'bookmarks' },
    };
  }
  return {
    ...ui,
    activeTab: 'current',
    current: {
      page: 'results',
      query: ui.current.query || ui.current.result?.query || '',
      result: null,
      returnPage: 'results',
    },
  };
}

/** 底栏「结果」：从详情回到当前搜索结果。 */
export function browserBackToResults(ui: BrowserUiState): BrowserUiState {
  if (ui.current.page !== 'detail') return ui;
  return browserBackFromDetail(ui);
}

/** 地址栏文本（纯本地伪协议，不伪造真实联网；详情页显示结果里的 URL 文本）。 */
export function getBrowserAddress(ui: BrowserUiState): string {
  if (ui.activeTab === 'new' && ui.newTabOpen) return 'search://newtab';
  const current = ui.current;
  switch (current.page) {
    case 'results':
      return `search://results?q=${current.query}`;
    case 'detail':
      return current.result?.url || 'search://page';
    case 'bookmarks':
      return 'search://bookmarks';
    case 'home':
    default:
      return 'search://homepage';
  }
}

/** 当前标签页标题（旧版：搜索 / {query} - 搜索结果 / 结果标题 / 收藏）。 */
export function getBrowserTabTitle(ui: BrowserUiState): string {
  const current = ui.current;
  switch (current.page) {
    case 'results':
      return current.query ? `${current.query} - 搜索结果` : '搜索结果';
    case 'detail':
      return current.result?.title || '页面详情';
    case 'bookmarks':
      return '收藏';
    case 'home':
    default:
      return '搜索';
  }
}

export function browserPageLabel(page: BrowserPage): string {
  switch (page) {
    case 'home':
      return '首页';
    case 'newtab':
      return '新标签页';
    case 'results':
      return '搜索结果';
    case 'detail':
      return '页面详情';
    case 'bookmarks':
      return '收藏夹';
    default:
      return '';
  }
}

// ---------------------------------------------------------------------------
// 分享给联系人（旧版：详情页蓝色悬浮分享按钮 → 「分享给」联系人弹层）
// ---------------------------------------------------------------------------

/**
 * 读取角色卡里的私聊联系人（只读 `profile.contacts`，不含群聊，与旧版 `Ae.characters` 对齐）。
 * 旧版取 `ar().characters` 的 id/name/avatar；这里用昵称优先（会话列表同名），并跳过空名字。
 */
export function getBrowserShareContacts(cardState: unknown): BrowserShareContact[] {
  if (!isRecord(cardState)) return [];
  const profile = cardState.profile;
  if (!isRecord(profile)) return [];
  const contacts = profile.contacts;
  if (!Array.isArray(contacts)) return [];
  const out: BrowserShareContact[] = [];
  const seen = new Set<string>();
  for (const item of contacts) {
    if (!isRecord(item)) continue;
    const name = firstText(item.nickname, item.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push({ name, avatar: firstText(item.avatar) });
  }
  return out;
}

/**
 * 生成分享给联系人的纯文本（旧版 browser-share 消息的 title/source/description/url 四项）。
 * 新版没有 `browser-share` 消息类型，改为「可粘贴文本 + 跳到该联系人聊天」，不伪造聊天记录。
 */
export function buildBrowserShareText(result: BrowserResultRecord): string {
  const lines: string[] = [];
  const title = result.title || result.url || '未命名页面';
  lines.push(title);
  if (result.preview) lines.push(result.preview);
  if (result.source) lines.push(`来源：${result.source}`);
  if (result.url) lines.push(result.url);
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 地址栏伪协议（旧版 `search://…`；新版同时接受 `www://…` 别名）
// ---------------------------------------------------------------------------

export const BROWSER_ADDRESS_SCHEMES = ['search://', 'www://'] as const;

export type BrowserAddressCommand =
  | { kind: 'search'; query: string }
  | { kind: 'page'; page: 'home' | 'newtab' | 'bookmarks' | 'results'; query: string };

function decodeBrowserQuery(raw: string): string {
  const value = raw
    .split('&')
    .filter(part => /^q=/.test(part))
    .map(part => part.slice(2))
    .join('');
  if (!value) return '';
  try {
    return decodeURIComponent(value.replace(/\+/g, ' ')).trim();
  } catch {
    return value.replace(/\+/g, ' ').trim();
  }
}

/**
 * 解析搜索框 / 地址栏输入：
 * - `search://homepage` / `www://homepage` → 首页
 * - `…/newtab` → 新标签页；`…/bookmarks` → 收藏夹
 * - `…/results?q=关键词` → 结果页（关键词为空时按普通搜索处理）
 * - 其它（含 `https://…`）→ 普通本地搜索，行为与旧版一致（不打开真实网页）
 */
export function parseBrowserAddressInput(input: string): BrowserAddressCommand {
  const raw = String(input ?? '').trim();
  const scheme = BROWSER_ADDRESS_SCHEMES.find(item => raw.toLowerCase().startsWith(item));
  if (!scheme) return { kind: 'search', query: raw };
  const rest = raw.slice(scheme.length);
  const [pathRaw = '', searchRaw = ''] = rest.split('?');
  const path = pathRaw.toLowerCase();
  if (path === '' || path === 'homepage' || path === 'home') return { kind: 'page', page: 'home', query: '' };
  if (path === 'newtab' || path === 'new-tab') return { kind: 'page', page: 'newtab', query: '' };
  if (path === 'bookmarks' || path === 'favorites') return { kind: 'page', page: 'bookmarks', query: '' };
  if (path === 'results' || path === 'search') {
    const query = decodeBrowserQuery(searchRaw);
    if (query) return { kind: 'page', page: 'results', query };
  }
  // 未知伪路径（如旧版 search://loading | search://error）：当作普通搜索词，不伪造页面。
  return { kind: 'search', query: rest };
}

/** 首页 / 新标签页展示用的标准首页地址（旧版 `search://homepage`，新版别名 `www://homepage`）。 */
export const BROWSER_HOME_ADDRESS = 'search://homepage';
