/**
 * 浏览器 · AI 内容块 ingest（`<phone_module type="browser">` 及 `browser_result` 等别名）。
 *
 * 兼容：
 * - 旧 / 新：`{ date, time, query, results: [{ title, url, source, preview, content, ... }] }`
 * - 单页：`browser_result` 直接给 `{ title, url, content, ... }`（query 可缺省）
 * - 包装：`{ browser: {...} }` / `{ data: {...} }` / JSON 字符串
 * 幂等：同一 blockHash 只应用一次；按 URL/标题键合并更新，同 query 的搜索历史去重置顶并追加新结果。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  BROWSER_APPLIED_HASH_LIMIT,
  BROWSER_HISTORY_LIMIT,
  BROWSER_RESULTS_LIMIT,
  browserResultKey,
  createInitialBrowserState,
  formatBrowserStamp,
  isValidBrowserState,
  normalizeBrowserState,
  normalizeBrowserResult,
  normalizeSearchQuery,
  type BrowserResultRecord,
  type BrowserSearchRecord,
  type BrowserState,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

const BROWSER_TYPES = new Set(['browser', 'browser_result', 'browserresult', 'browser-page', 'browserpage', 'webpage', 'web_page']);
const NESTED_KEYS = ['browser', 'browser_result', 'browserResult', 'browser_data', 'browserData', 'data', 'payload', 'result', 'content', 'output', 'phone_module', 'phoneModule', 'page'];
const ITEM_KEYS = ['results', 'items', 'pages', 'list', 'searchResults', 'search_results', 'documents', 'docs'];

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

function tryJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!/^[\[{]/.test(trimmed)) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function looksLikeSingleResult(record: UnknownRecord): boolean {
  if (ITEM_KEYS.some(key => Array.isArray(record[key]))) return false;
  if ('url' in record || 'link' in record || 'href' in record) return true;
  return 'title' in record && ('content' in record || 'preview' in record || 'body' in record);
}

function looksLikeBrowserPayload(record: UnknownRecord): boolean {
  if (ITEM_KEYS.some(key => Array.isArray(record[key]))) return true;
  if ('query' in record || 'keyword' in record || 'searchQuery' in record || 'search_query' in record) return true;
  return looksLikeSingleResult(record);
}

/** 从任意 AI 数据里找出 browser 数据本体，容错嵌套与 JSON 字符串。 */
export function extractBrowserPayload(raw: unknown, depth = 0): UnknownRecord | null {
  if (depth > 5) return null;
  const parsed = tryJson(raw);
  if (Array.isArray(parsed)) return { results: parsed };
  if (!isRecord(parsed)) return null;
  if (looksLikeBrowserPayload(parsed)) return parsed;
  for (const key of NESTED_KEYS) {
    if (!(key in parsed)) continue;
    const candidate = parsed[key];
    const found = extractBrowserPayload(candidate, depth + 1);
    if (found) {
      const merged: UnknownRecord = { ...found };
      for (const meta of ['query', 'keyword', 'date', 'time', 'source']) {
        if (!(meta in merged) && meta in parsed) merged[meta] = parsed[meta];
      }
      return merged;
    }
  }
  return null;
}

function extractBrowserItems(root: UnknownRecord): unknown[] {
  for (const key of ITEM_KEYS) {
    const value = root[key];
    if (Array.isArray(value)) return value;
    if (isRecord(value)) {
      const entries = Object.values(value);
      if (entries.length > 0 && entries.every(item => isRecord(item) || typeof item === 'string')) return entries;
    }
  }
  if (looksLikeSingleResult(root)) return [root];
  return [];
}

/** 真实来源只取自捕获上下文；AI payload 自带的 origin/sourceMeta 等字段一律不可信。 */
function sourceFromContext(ctx: PhoneAppIngestContext): AiContentSource {
  return {
    chatId: typeof ctx.chatId === 'string' ? ctx.chatId : '',
    floor: typeof ctx.floor === 'number' && Number.isFinite(ctx.floor) ? Math.trunc(ctx.floor) : null,
    blockHash: typeof ctx.blockHash === 'string' ? ctx.blockHash : '',
  };
}

function sourceMatchesScope(source: AiContentSource | undefined, scope: PhoneAppSourceScope): boolean {
  return !!source
    && source.chatId === scope.chatId
    && source.floor !== null
    && source.floor === scope.floor;
}

/**
 * 合并一次 AI browser 块进 `state.modules.browser`。
 * 返回 true 表示已消费；同一 blockHash 重复调用不会二次改 state。
 */
export function ingestBrowserContent(
  state: CardState,
  data: Record<string, unknown>,
  ctx: PhoneAppIngestContext,
): boolean {
  if (!BROWSER_TYPES.has(ctx.type)) return false;
  const rawState = getModuleState<unknown>(state, 'browser', undefined);
  const base: BrowserState = isValidBrowserState(rawState) ? normalizeBrowserState(rawState) : createInitialBrowserState();
  if (base.appliedHashes.includes(ctx.blockHash)) return true;
  if (!isRecord(data)) return true;

  const now = Date.now();
  const source = sourceFromContext(ctx);
  const root = extractBrowserPayload(data) ?? data;
  const query = firstText(root.query, root.keyword, root.q, root.searchQuery, root.search_query, data.query, ctx.attrs.query).trim();
  const fallbackDate = firstText(root.date, data.date, ctx.attrs.date);
  const fallbackTime = firstText(root.time, data.time, ctx.attrs.time);
  const rawItems = extractBrowserItems(root);

  const incoming: BrowserResultRecord[] = [];
  for (const item of rawItems) {
    const record = normalizeBrowserResult(item, {
      origin: 'ai',
      query,
      fallbackQuery: query,
      savedAt: ctx.timestamp || now,
      now,
    });
    if (record) {
      // 强制 AI 来源 + 写入真实 provenance（覆盖 payload 伪造的 sourceMeta / aiSource / origin）。
      record.origin = 'ai';
      record.sourceMeta = { ...source };
      record.aiSource = { ...source };
      incoming.push(record);
    }
  }

  // 按 URL/标题键合并：已存在的结果原地更新（保留稳定 id / 收藏快照），新结果放前面。
  const nextResults = base.results.slice();
  const existingIndex = new Map<string, number>();
  nextResults.forEach((item, index) => existingIndex.set(browserResultKey(item), index));
  const added: BrowserResultRecord[] = [];
  const seenIncoming = new Set<string>();
  const incomingIds: string[] = [];
  for (const record of incoming) {
    const key = browserResultKey(record);
    if (seenIncoming.has(key)) continue;
    seenIncoming.add(key);
    const index = existingIndex.get(key);
    if (index !== undefined) {
      const old = nextResults[index]!;
      const merged: BrowserResultRecord = {
        ...record,
        id: old.id,
        savedAt: old.savedAt || record.savedAt,
        query: record.query || old.query || query,
        sourceMeta: { ...source },
        aiSource: { ...source },
      };
      nextResults[index] = merged;
      incomingIds.push(merged.id);
    } else {
      added.push(record);
      existingIndex.set(key, nextResults.length);
      nextResults.push(record); // 让同块内后续重复键也能合并到这一条
      incomingIds.push(record.id);
    }
  }
  const results = [...added, ...nextResults.filter(item => !added.includes(item))].slice(0, BROWSER_RESULTS_LIMIT);

  // 搜索历史：同 query 去重并置顶；本次结果在前，历史保留的旧结果在后（合并/追加）。
  let searches = base.searches;
  if (query) {
    const normalizedQuery = normalizeSearchQuery(query);
    const existing = base.searches.find(item => item.normalizedQuery === normalizedQuery);
    const mergedIds = [...new Set([...incomingIds, ...(existing?.resultIds ?? [])])];
    const stamp = formatBrowserStamp(ctx.timestamp || now);
    const record: BrowserSearchRecord = {
      id: `bsearch-${stableContentHash(normalizedQuery)}`,
      query,
      normalizedQuery,
      resultIds: mergedIds,
      at: ctx.timestamp || now,
      date: fallbackDate || stamp.date,
      time: fallbackTime || stamp.time,
      source: 'ai',
      sourceRef: { ...source },
    };
    searches = [record, ...base.searches.filter(item => item.normalizedQuery !== normalizedQuery)].slice(0, BROWSER_HISTORY_LIMIT);
  }

  const appliedHashes = [...base.appliedHashes.filter(item => item !== ctx.blockHash), ctx.blockHash].slice(-BROWSER_APPLIED_HASH_LIMIT);
  const nextState: BrowserState = {
    schemaVersion: 1,
    results,
    searches,
    bookmarks: base.bookmarks,
    appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  };
  setModuleState(state, 'browser', nextState);
  return true;
}

/**
 * 同一聊天同一楼层重新生成/编辑时，撤销上一版本 AI 写入的浏览器数据。
 * - 删除 origin==='ai' 且 sourceMeta/aiSource 匹配 chatId+floor 的 results；
 * - 删除 source==='ai' 且 sourceRef 匹配的 searches；
 * - 从其它保留下来的 searches.resultIds 里剔除被删 result 的 id；
 * - bookmarks 快照、本地搜索（source==='local'，无 sourceRef）、demo 结果、无来源的旧数据全部保留；
 * - appliedHashes 由共享捕获器统一处理，这里不动。
 */
export function resetBrowserSource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!isRecord(state)) return;
  const rawState = getModuleState<unknown>(state, 'browser', undefined);
  if (!isValidBrowserState(rawState)) return;
  const current = normalizeBrowserState(rawState);
  const removedResultIds = new Set<string>();
  const results: BrowserResultRecord[] = [];
  for (const item of current.results) {
    const provenance = item.sourceMeta ?? item.aiSource;
    if (item.origin === 'ai' && sourceMatchesScope(provenance, scope)) {
      removedResultIds.add(item.id);
      continue;
    }
    results.push(item);
  }
  let searchesChanged = false;
  const searches: BrowserSearchRecord[] = [];
  for (const item of current.searches) {
    if (item.source === 'ai' && sourceMatchesScope(item.sourceRef, scope)) {
      searchesChanged = true;
      continue;
    }
    if (removedResultIds.size > 0 && item.resultIds.some(id => removedResultIds.has(id))) {
      searchesChanged = true;
      searches.push({ ...item, resultIds: item.resultIds.filter(id => !removedResultIds.has(id)) });
      continue;
    }
    searches.push(item);
  }
  if (results.length === current.results.length && !searchesChanged) return;
  setModuleState(state, 'browser', { ...current, results, searches, updatedAt: Date.now() });
}
