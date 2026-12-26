/**
 * 浏览器 · 外部 AI 生成（1.0.0 · 对应旧 V6.19 浏览器「AI 搜索」能力）。
 *
 * 与旧版一致：搜索词由「设置 → API 配置」的外部 AI 生成虚拟搜索结果（view `browser`，
 * 格式指导取「预设配置 → 自动填充」的 `formatGuide.browser`）；URL 只是文本，不真实联网。
 * 生成成功走同模块 `ingestBrowserContent`（type `browser`）入库：results + 同词
 * searches 记录（去重置顶）；floor=null 的手动生成内容持久保留，`scheduleSave()` 落盘。
 * 未配置 API 时返回 `{ ok:false, reason:'not-configured', localResults }`，调用方
 * 保留本地命中照旧显示，否则提示未配置。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import type { CardState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestBrowserContent } from './ingest';
import { localSearchBrowser, normalizeBrowserState, normalizeSearchQuery, type BrowserResultRecord, type BrowserState } from './view-model';

/** 旧版视图 key：FORMAT_GUIDE_KEYS 之一。 */
export const BROWSER_GENERATION_VIEW = 'browser';

/** 与 plan「UI 约定」一致的统一提示文案（各模块 generation 共用同一段话）。 */
export const GENERATION_NOT_CONFIGURED_NOTICE =
  '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
export const GENERATION_PARSE_FAILED_NOTICE =
  'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';

export interface GenerationRunOptions {
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
  /** 注入 fetch（测试用）。 */
  fetchImpl?: ExternalAiFetch;
}

export interface BrowserGenerationRunResult {
  ok: boolean;
  /** 结果 / 错误提示，直接展示在 notice。 */
  message: string;
  /** 未配置 API（调用方据此保留本地搜索行为）。 */
  reason?: 'not-configured' | 'no-state' | 'bad-json' | 'request-failed' | 'empty';
  /** 未配置时本词命中的本地已保存结果（可继续展示）。 */
  localResults?: BrowserResultRecord[];
}

type UnknownRecord = Record<string, unknown>;

const SYSTEM_HINT = '你是小手机 App 的内容生成器，为离线手机生成贴合当前剧情的虚拟内容。只输出一个 JSON 对象，不要输出解释文字。';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatStamp(now: number): { date: string; time: string } {
  const dt = new Date(Number.isFinite(now) ? now : Date.now());
  return {
    date: `${dt.getFullYear()}年${dt.getMonth() + 1}月${dt.getDate()}日`,
    time: `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`,
  };
}

/** 当前浏览器状态（View / 测试同一入口；normalize 保证坏数据回空态）。 */
export function readBrowserState(state: CardState): BrowserState {
  return normalizeBrowserState((state.modules as UnknownRecord | undefined)?.browser);
}

function countResultsInPayload(payload: UnknownRecord): number {
  const results = payload.results;
  return Array.isArray(results) ? results.filter(item => item && typeof item === 'object').length : 0;
}

interface PreviousSearchInfo {
  at: number;
  label: string;
}

/**
 * 上一版数据的时间：最近一次搜索记录（没有搜索记录时回退到最近保存的结果）。
 * View 在调用生成前会先为「当前这次搜索」写一条本地历史（source=local、时间≈now）；
 * 它不是上一版数据，计算时间基准时排除，避免提示词把本次搜索当成自己的上一条。
 */
function readPreviousSearch(state: CardState, currentQuery: string, now: number): { latest: PreviousSearchInfo | null; recent: string[] } {
  const browser = readBrowserState(state);
  const currentNormalized = normalizeSearchQuery(currentQuery);
  const isInFlightCurrent = (item: BrowserState['searches'][number]): boolean =>
    item.source === 'local'
    && item.normalizedQuery === currentNormalized
    && Math.abs(item.at - now) <= 60_000;
  const searches = browser.searches
    .filter(item => item && typeof item.at === 'number' && Number.isFinite(item.at) && item.at > 0 && !isInFlightCurrent(item))
    .slice()
    .sort((left, right) => right.at - left.at);
  let latest: PreviousSearchInfo | null = null;
  if (searches.length > 0) {
    const first = searches[0]!;
    const date = typeof first.date === 'string' ? first.date.trim() : '';
    const time = typeof first.time === 'string' ? first.time.trim() : '';
    const fallback = formatStamp(first.at);
    const label = date !== '' || time !== '' ? [date, time].filter(Boolean).join(' ') : `${fallback.date} ${fallback.time}`;
    latest = { at: first.at, label };
  } else {
    let savedAt = 0;
    for (const item of browser.results) {
      if (typeof item.savedAt === 'number' && Number.isFinite(item.savedAt) && item.savedAt > savedAt) savedAt = item.savedAt;
    }
    if (savedAt > 0) latest = { at: savedAt, label: `${formatStamp(savedAt).date} ${formatStamp(savedAt).time}` };
  }
  const recent = searches.slice(0, 5).map(item => {
    const date = typeof item.date === 'string' ? item.date.trim() : '';
    const time = typeof item.time === 'string' ? item.time.trim() : '';
    const label = date !== '' || time !== '' ? [date, time].filter(Boolean).join(' ') : formatStamp(item.at).date;
    return `[${label}] ${item.query}`;
  });
  return { latest, recent };
}

/**
 * 搜索一次：无论本地是否命中都调 AI 生成 3–6 条结果并 ingest（type `browser`）。
 * 本地已有同词结果时 View 优先照旧显示本地命中（见 browser/View.vue 的接法）。
 */
export async function generateSearchResults(
  query: string,
  options: GenerationRunOptions = {},
): Promise<BrowserGenerationRunResult> {
  const cleaned = String(query ?? '').trim();
  if (!cleaned) {
    return { ok: false, message: '请输入搜索内容', reason: 'empty' };
  }
  const view = BROWSER_GENERATION_VIEW;
  if (!isExternalAiConfigured(view)) {
    const state = phoneStore.state;
    const localResults = state ? localSearchBrowser(readBrowserState(state), cleaned) : [];
    return { ok: false, message: GENERATION_NOT_CONFIGURED_NOTICE, reason: 'not-configured', localResults };
  }
  const state = phoneStore.state;
  if (!state) {
    return { ok: false, message: '手机还没有初始化，请稍后再试。', reason: 'no-state' };
  }
  const now = options.now ?? Date.now();
  const stamp = formatStamp(now);
  const previous = readPreviousSearch(state, cleaned, now);
  // §5：新搜索必须晚于上次搜索时间；无搜索记录时以当前剧情时间为基准。
  const timeRule = previous.latest !== null
    ? `上次搜索时间是 ${previous.latest.label}；新搜索的时间必须晚于它，按剧情合理顺延（当前剧情时间：${stamp.date} ${stamp.time}）。`
    : `当前剧情时间：${stamp.date} ${stamp.time}；此前没有搜索记录，本次搜索以当前剧情时间为基准。`;
  // 结果页是已发布的网页：发布时间可以早于本次搜索，但不能编造未来日期的网页。
  const publishRule = `网页的 publishedAt（可选）是发布时间：不得晚于当前剧情日期 ${stamp.date}${previous.latest !== null ? `；若描述的是上次搜索之后新发布/更新的内容，publishedAt 应晚于上次搜索时间 ${previous.latest.label}` : ''}；没有合适的日期就省略。`;
  const userParts = [
    `任务：用户在手机浏览器里搜索「${cleaned}」。生成 3–6 条贴合当前剧情世界的虚拟搜索结果（网页 / 新闻 / 百科 / 帖子都可以），关键词要与搜索词相关。`,
    timeRule,
    previous.recent.length > 0 ? `最近搜索记录（从新到旧，供参考）：${previous.recent.join('；')}。` : '',
    '每条结果字段：title（标题）、url（虚构但格式像真的网址，如 https://news.example.cn/xxx）、source（站点名）、preview（一行摘要）、content（正文，3–8 句，可含小标题）、author（可选）、publishedAt（可选，如 2026-12-24）。',
    publishRule,
    '严格输出契约：只输出一个 JSON 对象，不要 Markdown 以外的解释，形状为 {"query":"搜索词","results":[{"title":"...","url":"...","source":"...","preview":"...","content":"..."}]}，results 数组 3–6 项。',
  ];
  const result = await callExternalAi({
    view,
    user: userParts.filter(Boolean).join('\n'),
    system: SYSTEM_HINT,
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) {
    return { ok: false, message: result.error ?? '外部 AI 请求失败。', reason: 'request-failed' };
  }
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) || countResultsInPayload(payload as UnknownRecord) === 0) {
    return { ok: false, message: GENERATION_PARSE_FAILED_NOTICE, reason: 'bad-json' };
  }
  const data = payload as UnknownRecord;
  // 搜索词以用户输入为准，防止 AI 改写 query 导致 searches 对不上。
  data.query = cleaned;
  const browserBefore = readBrowserState(state);
  const resultsBefore = browserBefore.results.length;
  const context: PhoneAppIngestContext = {
    type: 'browser',
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(data)),
    timestamp: now,
  };
  const consumed = ingestBrowserContent(state, data, context);
  if (!consumed) {
    return { ok: false, message: 'AI 返回的数据不是搜索结果，已忽略。', reason: 'bad-json' };
  }
  scheduleSave();
  const browserAfter = readBrowserState(state);
  const added = Math.max(0, browserAfter.results.length - resultsBefore);
  const searchRecord = browserAfter.searches.find(item => item.normalizedQuery === cleaned.toLowerCase()) ?? browserAfter.searches[0];
  const hitCount = searchRecord?.resultIds.length ?? added;
  const message = `已生成 ${added > 0 ? added : hitCount} 条「${cleaned}」的搜索结果`;
  return { ok: true, message };
}

export default generateSearchResults;
