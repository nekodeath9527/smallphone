/**
 * 音乐 AI 内容块 ingest：`<phone_module type="music">`。
 *
 * - 解析歌曲列表（`songs` / `music` / `tracks` / `playlist` …，元素字段 title/song/artist/url/duration/cover）。
 * - 与角色卡内置 25 首曲库、已有 AI 曲目合并去重：
 *   · 有 url：按 url 或 title+artist 去重；重复只补全缺失字段（例如旧 AI 曲目没 url，新块带了 url）。
 *   · 没有 url 的旧数据：按 title+artist（缺歌手时按 title）匹配卡内曲库 → 直接使用卡内曲目的 url，不再重复添加。
 * - 只追加 `state.tracks`；当前播放 / 进度 / 音量 / 模式 / 喜欢 / 一起听伙伴全部保留。
 * - 幂等：同一 blockHash 只应用一次；重复调用不重复追加。
 */
import { getModuleState, setModuleState, type CardState } from '../../core/card-state';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  musicTrackKey,
  normalizeMusicState,
  parseMusicTrack,
  readCardMusicTracks,
  type MusicState,
  type MusicTrack,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

const HASH_LIMIT = 120;
const TRACK_LIMIT = 200;
const SONG_KEYS = ['title', 'song', 'songName', 'name', 'url', 'src', 'link', 'audio', 'audioUrl', 'musicUrl', 'artist', 'singer', 'author', '曲名', '歌曲', '歌名', '歌手'];
const CONTAINER_KEYS = ['songs', 'music', 'tracks', 'playlist', 'list', 'songList', 'song_list', 'items', '歌曲', '歌单', 'data'];
const NESTED_KEYS = ['data', 'result', 'payload', 'phone_module', 'phoneModule', 'output', 'content', 'body', 'snapshot', 'tools'];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 来源是否属于本次被重生成的 chatId + floor（blockHash 不参与，同层多个块一起对账）。 */
function sourceMatches(source: AiContentSource | undefined, scope: PhoneAppSourceScope): boolean {
  return Boolean(source) && source!.chatId === scope.chatId && source!.floor === scope.floor;
}

function tryParseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!/^[\[{]/.test(trimmed)) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function looksLikeSong(record: UnknownRecord): boolean {
  if (Array.isArray(record.songs) || Array.isArray(record.tracks) || Array.isArray(record.playlist) || Array.isArray(record.music)) {
    return false;
  }
  return SONG_KEYS.some(key => key in record);
}

/** 从任意 AI 数据里找出 songs 容器 / 单曲 / 数组，兼容嵌套与 JSON 字符串。 */
export function extractMusicPayload(raw: unknown, depth = 0): unknown {
  if (depth > 5) return null;
  const parsed = tryParseJson(raw);
  if (Array.isArray(parsed)) return parsed;
  if (!isRecord(parsed)) return null;
  if (CONTAINER_KEYS.some(key => key in parsed)) return parsed;
  if (looksLikeSong(parsed)) return parsed;
  // 按标题作 key 的旧歌单：{ '晴天': { artist, url } }
  if (Object.values(parsed).some(value => isRecord(value) && looksLikeSong(value))) return parsed;
  for (const key of NESTED_KEYS) {
    if (!(key in parsed)) continue;
    const candidate = extractMusicPayload(parsed[key], depth + 1);
    if (candidate !== null) return candidate;
  }
  return null;
}

function isSongCandidate(value: unknown): boolean {
  if (typeof value === 'string') return value.trim() !== '';
  if (!isRecord(value)) return false;
  return looksLikeSong(value);
}

/** 收集歌曲原始项（递归展开容器，忽略空项/坏项）。 */
export function collectMusicItems(raw: unknown, depth = 0, out: unknown[] = []): unknown[] {
  if (depth > 6 || raw === null || raw === undefined || out.length >= 400) return out;
  const parsed = tryParseJson(raw);
  if (typeof parsed === 'string') {
    const value = parsed.trim();
    if (value) out.push(value);
    return out;
  }
  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (isSongCandidate(item)) out.push(item);
      else if (isRecord(item)) {
        for (const key of CONTAINER_KEYS) {
          if (key in item) collectMusicItems(item[key], depth + 1, out);
        }
      }
    }
    return out;
  }
  if (!isRecord(parsed)) return out;
  if (looksLikeSong(parsed)) {
    out.push(parsed);
    return out;
  }
  for (const key of CONTAINER_KEYS) {
    if (key in parsed) collectMusicItems(parsed[key], depth + 1, out);
  }
  // 有些旧数据把歌曲按标题作 key：{ '晴天': { artist, url } } / { '晴天': '周杰伦' }
  for (const [key, value] of Object.entries(parsed)) {
    if (CONTAINER_KEYS.includes(key) || NESTED_KEYS.includes(key)) continue;
    if (typeof value === 'string') {
      out.push({ title: key, artist: value });
    } else if (isRecord(value) && looksLikeSong(value) && !('title' in value || 'song' in value || 'name' in value)) {
      out.push({ ...value, title: key });
    }
  }
  return out;
}

function appendHash(hashes: string[], hash: string): string[] {
  if (!hash) return hashes;
  const next = hashes.filter(item => item !== hash);
  next.push(hash);
  return next.slice(-HASH_LIMIT);
}

function uniqueTrackId(base: string, used: Set<string>): string {
  let id = base;
  let suffix = 2;
  while (used.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  used.add(id);
  return id;
}

export function ingestMusic(
  cardState: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
): boolean {
  if (!context || context.type !== 'music') return false;
  if (!isRecord(cardState)) return false;

  const fallbackNow = typeof Date.now === 'function' ? Date.now() : 0;
  const now = typeof context.timestamp === 'number' && Number.isFinite(context.timestamp) && context.timestamp > 0
    ? context.timestamp
    : fallbackNow;

  const rawExisting = getModuleState<unknown>(cardState, 'music', undefined);
  const current: MusicState = normalizeMusicState(rawExisting, now);
  const hash = typeof context.blockHash === 'string' ? context.blockHash : '';
  if (hash && current.appliedHashes.includes(hash)) return true;
  // 来源只信 ingest 上下文（chatId / floor / blockHash），不采信 AI payload 自带的 sourceRef / origin。
  const sourceRef: AiContentSource = {
    chatId: typeof context.chatId === 'string' ? context.chatId : '',
    floor: typeof context.floor === 'number' && Number.isFinite(context.floor) ? Math.trunc(context.floor) : null,
    blockHash: hash,
  };

  let extras: MusicTrack[] = current.tracks.map(track => ({ ...track }));
  // 用户从歌单移除过的曲目：同一首再被 AI 写回来时不再添加（用户意图优先）。
  const removed = new Set(current.removed ?? []);

  try {
    const payload = extractMusicPayload(data);
    if (payload !== null) {
      const items = collectMusicItems(payload);
      const cardTracks = readCardMusicTracks(cardState);

      // 卡内曲库索引：url / title+artist / 纯 title（旧数据缺歌手时兜底）。
      const cardByUrl = new Map<string, MusicTrack>();
      const cardByKey = new Map<string, MusicTrack>();
      const cardByTitle = new Map<string, MusicTrack[]>();
      for (const track of cardTracks) {
        if (track.url) cardByUrl.set(track.url.trim(), track);
        cardByKey.set(musicTrackKey(track.title, track.artist), track);
        const titleKey = track.title.trim().toLowerCase();
        const list = cardByTitle.get(titleKey) ?? [];
        list.push(track);
        cardByTitle.set(titleKey, list);
      }

      for (const item of items) {
        const candidate = parseMusicTrack(item, 'ai', now);
        if (!candidate) continue;
        const key = musicTrackKey(candidate.title, candidate.artist);
        const titleKey = candidate.title.trim().toLowerCase();

        // 1) url 命中卡内曲库 → 已存在（旧数据无 url 时 url 为空，不参与）。
        if (candidate.url && cardByUrl.has(candidate.url.trim())) continue;

        // 2) title+artist 命中已有 AI/自建曲目 → 补全缺失的 url / 时长 / 封面（不重复添加）。
        const existingIndex = extras.findIndex(track => musicTrackKey(track.title, track.artist) === key);
        if (existingIndex >= 0) {
          const existing = extras[existingIndex]!;
          let changed = false;
          const next: MusicTrack = { ...existing };
          if (candidate.url && !existing.url) {
            next.url = candidate.url;
            changed = true;
          }
          if (candidate.duration > 0 && !existing.duration) {
            next.duration = candidate.duration;
            changed = true;
          }
          if (candidate.cover && !existing.cover) {
            next.cover = candidate.cover;
            changed = true;
          }
          // 同一首 AI 曲目再次出现在新块里（同层 / 新楼层命中旧层曲目）：来源跟随当前块，
          // 旧层重生成时才能准确对账到它；卡内 / 自建曲目不被 AI 来源接管。
          if (existing.source === 'ai' && (
            !existing.sourceRef
            || existing.sourceRef.chatId !== sourceRef.chatId
            || existing.sourceRef.floor !== sourceRef.floor
            || existing.sourceRef.blockHash !== sourceRef.blockHash
          )) {
            next.sourceRef = sourceRef;
            changed = true;
          }
          if (changed) extras[existingIndex] = next;
          continue;
        }

        // 3) url 命中已有 AI 曲目（标题不同）→ 同一音频，跳过。
        if (candidate.url && extras.some(track => track.url && track.url.trim() === candidate.url.trim())) continue;

        // 4) title+artist 命中卡内曲库 → 使用卡内已有曲目（旧 AI 歌单没有 url 时尤其重要）。
        if (cardByKey.has(key)) continue;

        // 5) 缺歌手/缺 url 的旧数据：按 title 匹配卡内唯一曲目 → 视为同一首（保留卡内 url）。
        if (!candidate.url || candidate.artist === '未知歌手') {
          const sameTitle = cardByTitle.get(titleKey) ?? [];
          if (sameTitle.length === 1) continue;
        }

        if (extras.length >= TRACK_LIMIT) continue;
        const used = new Set<string>([...cardTracks.map(track => track.id), ...extras.map(track => track.id)]);
        const id = uniqueTrackId(candidate.id, used);
        if (removed.has(id)) continue;
        extras.push({ ...candidate, id, sourceRef });
      }
    }
  } catch {
    // 坏数据：保留已有状态，仍记录 hash 防止重复回扫。
    extras = current.tracks.map(track => ({ ...track }));
  }

  const next: MusicState = {
    ...current,
    tracks: extras,
    appliedHashes: appendHash(current.appliedHashes, hash),
    updatedAt: Math.max(current.updatedAt, now),
  };
  setModuleState(cardState, 'music', next);
  return true;
}

/**
 * 同楼层重新生成 / 编辑时撤销上一版本写入的 AI 曲目（由 app-content-capture 统一调用）。
 * - 只处理 `source === 'ai'` 且 `sourceRef.chatId + floor` 匹配的曲目；卡内 / 自建 / 无 sourceRef 旧曲目保留；
 * - 被 favorites（喜欢）包含或 currentTrackId 指向的曲目 → pin：只清除 sourceRef 保留曲目；
 * - 其余删除并修剪 favorites / currentTrackId（若当前曲被删则改选下一首或空）；
 * - progress / playMode / volume / listenTogether / appliedHashes 不被重置。
 */
export function resetMusicSource(cardState: CardState, scope: PhoneAppSourceScope): void {
  if (!cardState || typeof cardState !== 'object' || !scope || typeof scope.chatId !== 'string') return;
  if (typeof scope.floor !== 'number' || !Number.isFinite(scope.floor)) return;
  const raw = getModuleState<unknown>(cardState, 'music', undefined);
  if (!isRecord(raw)) return;
  const current = normalizeMusicState(raw);
  const favorites = new Set(current.favorites);
  const removedIds = new Set<string>();
  let changed = false;
  const tracks: MusicTrack[] = [];
  for (const track of current.tracks) {
    const owned = track.source === 'ai' && sourceMatches(track.sourceRef, scope);
    if (!owned) {
      tracks.push(track);
      continue;
    }
    const pinned = favorites.has(track.id) || current.currentTrackId === track.id;
    changed = true;
    if (pinned) {
      const { sourceRef: _dropSourceRef, ...rest } = track;
      tracks.push(rest);
      continue;
    }
    removedIds.add(track.id);
  }
  if (!changed) return;
  let currentTrackId = current.currentTrackId;
  let progress = current.progress;
  if (currentTrackId && removedIds.has(currentTrackId)) {
    // 当前曲目被删除：优先顺延到原位置之后的下一首，其次回退到前一首，没有则置空。
    const index = current.tracks.findIndex(track => track.id === currentTrackId);
    let nextId = '';
    for (let cursor = index + 1; cursor < current.tracks.length; cursor += 1) {
      if (tracks.some(track => track.id === current.tracks[cursor]!.id)) {
        nextId = current.tracks[cursor]!.id;
        break;
      }
    }
    if (!nextId) {
      for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
        if (tracks.some(track => track.id === current.tracks[cursor]!.id)) {
          nextId = current.tracks[cursor]!.id;
          break;
        }
      }
    }
    currentTrackId = nextId;
    progress = 0;
  }
  const next: MusicState = {
    ...current,
    tracks,
    currentTrackId,
    progress,
    favorites: current.favorites.filter(id => !removedIds.has(id)),
    updatedAt: Date.now(),
  };
  setModuleState(cardState, 'music', next);
}
