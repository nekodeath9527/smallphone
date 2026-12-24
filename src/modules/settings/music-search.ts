/**
 * 音乐库「联网搜索」（旧版 V6.19 联网曲库搜索的对应能力，请求与解析照抄旧脚本 67260–67360）。
 *
 * 与旧版一致：设置 → 音乐库的「联网搜索」用 vkeys.cn 公共接口两步取歌：
 * 1. `https://api.vkeys.cn/v2/music/netease?word=<关键词>` 搜出候选（取前 5 个）；
 * 2. 对每个候选再 `https://api.vkeys.cn/v2/music/netease?id=<id>` 取音频直链，
 *    并逐个验证链接可用（HEAD/GET 可达），最多留 3 条可用结果。
 *
 * 与旧版一致的限制：请求超时 8 秒；任何一步失败都不抛错（返回 `{ ok:false, error }`），
 * 只写搜索结果，不假装成功。该接口由用户显式点「联网搜索」触发，与「不联网」的其它页面无冲突。
 */
import type { CardState } from '../../core/card-state';
import { addMusicEntry } from './library-editor';

/** 搜索结果单条（与旧版 push 进 musicSearchResults 的形状一致，去掉 cover 也无妨——入库用不到）。 */
export interface MusicSearchItem {
  title: string;
  artist: string;
  url: string;
  cover: string;
  source: string;
}

export interface MusicSearchOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: typeof fetch;
  /** 外部中止信号（测试/组件卸载用）。 */
  signal?: AbortSignal;
}

export interface MusicSearchResult {
  ok: boolean;
  /** 可用结果（已验证链接可达）；失败时为空数组。 */
  items: MusicSearchItem[];
  /** 失败原因（可读，面向提示）。 */
  error?: string;
}

export interface MusicFetchUrlOptions {
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}

export interface MusicFetchUrlResult {
  ok: boolean;
  url: string;
  error?: string;
}

const SEARCH_BASE = 'https://api.vkeys.cn/v2/music/netease';
const REQUEST_TIMEOUT_MS = 8_000;
/** 旧版：搜索结果取前 5 个候选，最终最多留 3 条可用结果。 */
const CANDIDATE_LIMIT = 5;
const RESULT_LIMIT = 3;

function defaultFetch(): typeof fetch | null {
  const impl = (globalThis as { fetch?: unknown }).fetch;
  return typeof impl === 'function' ? (impl as typeof fetch) : null;
}

/** 旧版文本取值兜底：song / name / title → 未知歌曲；singer / artist → 未知歌手。 */
function pickText(source: Record<string, unknown>, keys: readonly string[]): string {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim() !== '') return value.trim();
  }
  return '';
}

function recordOf(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

type HttpGetResult = { ok: true; body: unknown } | { ok: false; error: string };

/** 旧版 httpGet 的等价实现：8s 超时 + signal 联动；HTTP 非 2xx / JSON 解析失败返回 ok:false（不抛错）。 */
function makeHttpGet(fetchImpl: typeof fetch | null): (url: string, signal?: AbortSignal) => Promise<HttpGetResult> {
  return async (url, signal) => {
    if (!fetchImpl) return { ok: false, error: '当前环境不支持 fetch，无法联网搜索。' };
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const onOuterAbort = () => controller?.abort();
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      if (signal) {
        if (signal.aborted) controller?.abort();
        else signal.addEventListener('abort', onOuterAbort, { once: true });
      }
      if (controller) timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      const response = await fetchImpl(url, { signal: controller?.signal });
      if (!response.ok) {
        return { ok: false, error: `曲库接口返回 ${response.status ?? '错误'}，请稍后再试。` };
      }
      const parsed = (await response.json()) as unknown;
      return { ok: true, body: parsed };
    } catch (error) {
      const aborted = error instanceof Error && error.name === 'AbortError';
      if (aborted) return { ok: false, error: '曲库请求超时（8 秒），请稍后再试。' };
      return { ok: false, error: `联网请求失败：${error instanceof Error ? error.message : String(error)}` };
    } finally {
      if (timer) clearTimeout(timer);
      signal?.removeEventListener?.('abort', onOuterAbort);
    }
  };
}

/**
 * 旧版 checkAudioAvailability 的网络验证等价物：能取回 2xx（含 HEAD）就算可用。
 * 老脚本用 `new Audio()` 预加载 metadata 验证；无 DOM 的测试环境里用 fetch 探测，
 * 行为口径一致（链接不可达 → 跳过该候选）。
 */
async function isAudioUrlReachable(url: string, fetchImpl: typeof fetch | null, signal?: AbortSignal): Promise<boolean> {
  if (!fetchImpl) return false;
  try {
    const response = await fetchImpl(url, { method: 'HEAD', signal });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * 联网搜索网易云音源（旧版 `searchNetease` 的同步移植）。
 * 失败（网络 / 解析 / 全部候选不可用）返回 `{ ok:false, error, items: [] }`，不抛错。
 */
export async function searchNetease(word: string, options: MusicSearchOptions = {}): Promise<MusicSearchResult> {
  const keyword = String(word ?? '').trim();
  if (keyword === '') return { ok: false, items: [], error: '请输入搜索关键词。' };
  const fetchImpl = options.fetchImpl ?? defaultFetch();
  if (!fetchImpl) return { ok: false, items: [], error: '当前环境不支持 fetch，无法联网搜索。' };
  const httpGet = makeHttpGet(fetchImpl);

  try {
    // 第一步：搜索候选（旧 URL 与参数原样；旧版只认 data 数组）。
    const searchUrl = `${SEARCH_BASE}?word=${encodeURIComponent(keyword)}`;
    const searchPayload = await httpGet(searchUrl, options.signal);
    if (!searchPayload.ok) return { ok: false, items: [], error: searchPayload.error };
    const searchBody = recordOf(searchPayload.body);
    const candidates = Array.isArray(searchBody.data) ? (searchBody.data as unknown[]) : [];
    if (candidates.length === 0) {
      return { ok: false, items: [], error: '没有搜索到结果，换个关键词试试。' };
    }

    // 第二步：逐个取直链并验证可用（旧版逻辑：前 5 个候选、最多留 3 条）。
    const items: MusicSearchItem[] = [];
    for (const raw of candidates.slice(0, CANDIDATE_LIMIT)) {
      if (options.signal?.aborted) break;
      const candidate = recordOf(raw);
      const id = candidate.id !== undefined && candidate.id !== null ? String(candidate.id).trim() : '';
      if (id === '') continue;
      const detailUrl = `${SEARCH_BASE}?id=${encodeURIComponent(id)}`;
      const detailPayload = await httpGet(detailUrl, options.signal);
      if (!detailPayload.ok) continue; // 与旧版一致：单条取链失败只跳过该候选。
      // 旧版口径：`r?.data?.url` —— 响应体的 data 才是直链对象。
      const detailData = recordOf(recordOf(detailPayload.body).data);
      const audioUrl = pickText(detailData, ['url']);
      if (audioUrl === '') continue;
      const reachable = await isAudioUrlReachable(audioUrl, fetchImpl, options.signal);
      if (!reachable) continue;
      items.push({
        title: pickText(candidate, ['song', 'name', 'title']) || '未知歌曲',
        artist: pickText(candidate, ['singer', 'artist']) || '未知歌手',
        url: audioUrl,
        cover: pickText(candidate, ['cover']),
        source: '网易云',
      });
      if (items.length >= RESULT_LIMIT) break;
    }
    if (items.length === 0) {
      return { ok: false, items: [], error: '搜索到了候选歌曲，但没有取到可用的音频链接。' };
    }
    return { ok: true, items };
  } catch (error) {
    return { ok: false, items: [], error: `联网搜索失败：${error instanceof Error ? error.message : String(error)}` };
  }
}

/**
 * 单首歌的两步取链（旧版第二步）：`?id=` 取音频直链；失败返回 `{ ok:false, url:'' }` 不抛错。
 * 供搜索结果单条重试 / 未来其它页面复用。
 */
export async function fetchNeteaseSongUrl(id: string, options: MusicFetchUrlOptions = {}): Promise<MusicFetchUrlResult> {
  const songId = String(id ?? '').trim();
  if (songId === '') return { ok: false, url: '', error: '缺少歌曲 id。' };
  const fetchImpl = options.fetchImpl ?? defaultFetch();
  if (!fetchImpl) return { ok: false, url: '', error: '当前环境不支持 fetch，无法联网取链。' };
  const httpGet = makeHttpGet(fetchImpl);
  try {
    const detailPayload = await httpGet(`${SEARCH_BASE}?id=${encodeURIComponent(songId)}`, options.signal);
    if (!detailPayload.ok) return { ok: false, url: '', error: detailPayload.error };
    const detailData = recordOf(recordOf(detailPayload.body).data);
    const audioUrl = pickText(detailData, ['url']);
    if (audioUrl === '') return { ok: false, url: '', error: '没有取到音频链接，稍后再试。' };
    return { ok: true, url: audioUrl };
  } catch (error) {
    return { ok: false, url: '', error: `取链失败：${error instanceof Error ? error.message : String(error)}` };
  }
}

export interface AddSearchItemResult {
  ok: boolean;
  error?: string;
  /** 成功时返回入库后的完整条目（title/artist/url）。 */
  entry?: { title: string; artist: string; url: string };
}

/**
 * 把一条搜索结果写进角色卡曲库 `assets.music`（就地改 state，由调用方 scheduleSave）。
 * 复用 library-editor 的校验（标题/链接必填、协议安全），失败返回 `{ ok:false, error }`。
 */
export function addSearchItemToLibrary(
  state: CardState | null | undefined,
  item: MusicSearchItem,
): AddSearchItemResult {
  const result = addMusicEntry(state, {
    title: item?.title ?? '',
    artist: item?.artist ?? '',
    url: item?.url ?? '',
  });
  if (!result.ok || !result.entry) {
    return { ok: false, error: result.error ?? '添加歌曲失败。' };
  }
  return { ok: true, entry: { title: result.entry.title, artist: result.entry.artist, url: result.entry.url } };
}
