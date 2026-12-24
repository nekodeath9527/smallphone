import type { AiContentSource } from '../types';

/**
 * 音乐模块视图模型（纯 TS）。
 *
 * 曲库 = 角色卡 `assets.music`（真实卡 25 首，带 url/title/artist） + `state.modules.music.tracks`
 *（AI 新增 / 去重合并后的曲目）。播放状态（当前曲目 / 进度 / 模式 / 音量 / 喜欢 / 一起听伙伴）
 * 存在模块状态里，刷新后恢复；真正的音频对象只由 View.vue 持有，不写进存档。
 *
 * 本地不访问外网：搜索只搜本地曲库；旧 vkeys / QQ / 网易云在线搜索字段一律忽略。
 */

export type MusicPlayMode = 'sequence' | 'single' | 'shuffle';
export type MusicTrackSource = 'card' | 'ai' | 'custom';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  /** 秒；0 表示未知。 */
  duration: number;
  cover: string;
  source: MusicTrackSource;
  addedAt?: number;
  /** 写入该曲目的 AI 内容块来源（同楼层重生成对账用）；卡内 / 自建 / 无来源旧 AI 曲目可没有。 */
  sourceRef?: AiContentSource;
}

export interface MusicListenTogether {
  partnerId: string;
  partnerName: string;
  avatar: string;
  startedAt: number;
}

export interface MusicState {
  schemaVersion: 1;
  /** 追加曲目（AI / 自建）；角色卡内置曲目每次都从 assets.music 读取，不重复存。 */
  tracks: MusicTrack[];
  currentTrackId: string;
  progress: number;
  playMode: MusicPlayMode;
  volume: number;
  favorites: string[];
  appliedHashes: string[];
  listenTogether: MusicListenTogether | null;
  /**
   * 0.2.4：上一次静音前记住的音量（0 表示「当前是静音、按原音量恢复 0.7」）。
   * 旧版音乐页的音量键点一下就是静音/恢复，这里持久化这个临时状态。
   */
  mutedVolume: number;
  /** 0.2.4：用户从歌单里移除的曲目 id（内置曲目靠它隐藏，assets.music 不动）。 */
  removed: string[];
  createdAt: number;
  updatedAt: number;
}

export interface MusicInviteCandidate {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  initial: string;
  tint: string;
}

export interface MusicViewModel {
  tracks: MusicTrack[];
  currentTrack: MusicTrack | null;
  currentIndex: number;
  currentTrackId: string;
  favoriteTracks: MusicTrack[];
  favoriteIds: string[];
  playMode: MusicPlayMode;
  playModeLabel: string;
  volume: number;
  progress: number;
  listenTogether: MusicListenTogether | null;
  total: number;
  isEmpty: boolean;
  addedCount: number;
  /** 0.2.4：是否处于静音（volume === 0 且有可恢复音量）。 */
  muted: boolean;
  /** 0.2.4：被用户移除的曲目 id 列表。 */
  removed: string[];
  /** 0.2.4：被移除的曲目（可在歌单里「恢复」）。 */
  removedTracks: MusicTrack[];
}

type UnknownRecord = Record<string, unknown>;

const TINTS = ['#6d9be0', '#e293ad', '#d6a768', '#5fb399', '#8b9bea', '#a68ce4', '#d98c7e', '#54a6c0'];
const TRACK_LIMIT = 200;
const HASH_LIMIT = 120;
export const FALLBACK_DURATION_SECONDS = 180;
/** 默认音量（旧版 V6.19 的 store 初值）。 */
export const DEFAULT_MUSIC_VOLUME = 0.7;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 读取已持久化的 AI 来源标记；坏值丢弃（AI payload 自带字段不会被采信，来源只由 ingest 写入）。 */
function normalizeAiSource(raw: unknown): AiContentSource | undefined {
  if (!isRecord(raw)) return undefined;
  if (typeof raw.chatId !== 'string' || typeof raw.blockHash !== 'string') return undefined;
  let floor: number | null;
  if (raw.floor === null) floor = null;
  else if (typeof raw.floor === 'number' && Number.isFinite(raw.floor)) floor = Math.trunc(raw.floor);
  else return undefined;
  return { chatId: raw.chatId, floor, blockHash: raw.blockHash };
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function pick(item: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const value = text(item[key]);
    if (value) return value;
  }
  return '';
}

function finiteOr(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  return Number.isFinite(num) ? num : fallback;
}

function hashOf(input: string): number {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function hashString(input: string): string {
  return hashOf(input).toString(16).padStart(8, '0');
}

function tintOf(seed: string): string {
  return TINTS[hashOf(seed) % TINTS.length]!;
}

function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : '?';
}

/** 归一化标题/歌手，用于去重与匹配卡内曲库。 */
export function musicTrackKey(title: string, artist: string): string {
  return `${title.trim().toLowerCase().replace(/\s+/g, ' ')}\u0000${artist.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

/** 解析歌曲时长：秒数、`mm:ss`、`hh:mm:ss`、`3分20秒` 等；无法识别返回 0。 */
export function parseMusicDuration(raw: unknown): number {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    // 数字默认按秒；超过 1 小时（3600）的数字视为毫秒（部分旧工具会输出毫秒时长）。
    return Math.round(raw > 3600 ? raw / 1000 : raw);
  }
  if (typeof raw !== 'string') return 0;
  const value = raw.trim();
  if (!value) return 0;
  if (/^\d+(?:\.\d+)?$/.test(value)) return parseMusicDuration(Number(value));
  const clock = value.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (clock) {
    if (clock[3] !== undefined) return Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
    return Number(clock[1]) * 60 + Number(clock[2]);
  }
  let total = 0;
  let matched = false;
  for (const match of value.matchAll(/(\d+(?:\.\d+)?)\s*(小时|时|分钟|分|秒)/g)) {
    matched = true;
    const amount = Number(match[1]);
    const unit = match[2]!;
    if (unit.includes('时')) total += amount * 3600;
    else if (unit.includes('分')) total += amount * 60;
    else total += amount;
  }
  return matched ? Math.round(total) : 0;
}

interface TrackParseOptions {
  source: MusicTrackSource;
  index?: number;
  addedAt?: number;
}

function parseTrack(raw: unknown, options: TrackParseOptions): MusicTrack | null {
  if (typeof raw === 'string') {
    const title = raw.trim();
    if (!title) return null;
    return {
      id: `track-${hashString(`add|${title}|未知歌手|`)}`,
      title,
      artist: '未知歌手',
      url: '',
      duration: 0,
      cover: '',
      source: options.source,
      addedAt: options.addedAt,
    };
  }
  if (!isRecord(raw)) return null;
  const title = pick(raw, ['title', 'name', 'song', 'songName', '曲名', '歌曲', '歌名']);
  const artist = pick(raw, ['artist', 'singer', 'author', '歌手', '演唱']);
  const url = pick(raw, ['url', 'src', 'link', 'audio', 'audioUrl', 'musicUrl', '地址']);
  if (!title && !url) return null;
  const finalTitle = title || '未命名曲目';
  const finalArtist = artist || '未知歌手';
  const duration = parseMusicDuration(raw.duration ?? raw.length ?? raw.durationSeconds);
  const cover = pick(raw, ['cover', 'coverUrl', 'image', 'pic', 'img', '封面']);
  const explicitId = pick(raw, ['id']);
  const source = options.source;
  const baseId = source === 'card'
    ? `track-${hashString(`card|${url || musicTrackKey(finalTitle, finalArtist)}`)}`
    : explicitId && source === 'custom'
      ? explicitId
      : `track-${hashString(`${source}|${musicTrackKey(finalTitle, finalArtist)}|${url}`)}`;
  return {
    id: baseId,
    title: finalTitle,
    artist: finalArtist,
    url,
    duration: duration > 0 ? duration : 0,
    cover,
    source,
    addedAt: options.addedAt,
  };
}

/** 解析一条歌曲（卡片 / AI / 自建通用）；无法识别返回 null。 */
export function parseMusicTrack(raw: unknown, source: MusicTrackSource = 'ai', addedAt?: number): MusicTrack | null {
  return parseTrack(raw, { source, addedAt });
}

/** 从角色卡读取内置曲库（真实卡 25 首；容错坏项/缺字段）。 */
export function readCardMusicTracks(cardState: unknown): MusicTrack[] {
  let rawList: unknown;
  if (Array.isArray(cardState)) rawList = cardState;
  else if (isRecord(cardState)) {
    const assets = cardState.assets;
    if (isRecord(assets) && Array.isArray(assets.music)) rawList = assets.music;
    else if (Array.isArray(cardState.music)) rawList = cardState.music;
  }
  if (!Array.isArray(rawList)) return [];
  const tracks: MusicTrack[] = [];
  const seen = new Set<string>();
  for (const raw of rawList) {
    // 角色卡内置音乐条目都是对象；字符串/坏项直接忽略（AI 新歌清单才接受纯文本歌名）。
    if (!isRecord(raw)) continue;
    const track = parseTrack(raw, { source: 'card' });
    if (!track) continue;
    if (seen.has(track.id)) continue;
    seen.add(track.id);
    tracks.push(track);
  }
  return tracks;
}

function normalizeStateTrack(raw: unknown): MusicTrack | null {
  if (!isRecord(raw)) return null;
  const title = pick(raw, ['title', 'name', 'song']);
  const artist = pick(raw, ['artist', 'singer', 'author']);
  const url = pick(raw, ['url', 'src', 'link']);
  if (!title && !url) return null;
  const stored = parseTrack(raw, { source: raw.source === 'custom' ? 'custom' : 'ai', addedAt: finiteOr(raw.addedAt, 0) || undefined });
  if (!stored) return null;
  const id = pick(raw, ['id']) || stored.id;
  const sourceRef = stored.source === 'ai' ? normalizeAiSource(raw.sourceRef) : undefined;
  return {
    ...stored,
    id,
    title: title || '未命名曲目',
    artist: artist || '未知歌手',
    url,
    ...(sourceRef ? { sourceRef } : {}),
  };
}

export function createInitialMusicState(now: number = Date.now()): MusicState {
  const stamp = Number.isFinite(now) ? now : Date.now();
  return {
    schemaVersion: 1,
    tracks: [],
    currentTrackId: '',
    progress: 0,
    playMode: 'sequence',
    volume: DEFAULT_MUSIC_VOLUME,
    favorites: [],
    appliedHashes: [],
    listenTogether: null,
    mutedVolume: 0,
    removed: [],
    createdAt: stamp,
    updatedAt: stamp,
  };
}

function normalizeListenTogether(raw: unknown): MusicListenTogether | null {
  if (!isRecord(raw)) return null;
  const name = pick(raw, ['partnerName', 'name']);
  if (!name) return null;
  return {
    partnerId: text(raw.partnerId),
    partnerName: name,
    avatar: text(raw.avatar),
    startedAt: finiteOr(raw.startedAt, 0),
  };
}

export function normalizeMusicState(raw: unknown, now: number = Date.now()): MusicState {
  const fallback = createInitialMusicState(now);
  if (!isRecord(raw)) return fallback;
  const tracks: MusicTrack[] = [];
  if (Array.isArray(raw.tracks)) {
    for (const item of raw.tracks) {
      const track = normalizeStateTrack(item);
      if (track && !tracks.some(existing => existing.id === track.id)) tracks.push(track);
      if (tracks.length >= TRACK_LIMIT) break;
    }
  }
  const favorites: string[] = [];
  if (Array.isArray(raw.favorites)) {
    for (const item of raw.favorites) {
      if (typeof item !== 'string') continue;
      const id = item.trim();
      if (id && !favorites.includes(id)) favorites.push(id);
    }
  }
  const hashes: string[] = [];
  if (Array.isArray(raw.appliedHashes)) {
    for (const item of raw.appliedHashes) {
      if (typeof item !== 'string') continue;
      const hash = item.trim();
      if (hash && !hashes.includes(hash)) hashes.push(hash);
    }
  }
  const playMode: MusicPlayMode = raw.playMode === 'single' || raw.playMode === 'shuffle' ? raw.playMode : 'sequence';
  const volumeRaw = finiteOr(raw.volume, DEFAULT_MUSIC_VOLUME);
  const volume = Math.min(1, Math.max(0, volumeRaw));
  const progressRaw = finiteOr(raw.progress, 0);
  const progress = Math.max(0, progressRaw);
  const removed: string[] = [];
  if (Array.isArray(raw.removed)) {
    for (const item of raw.removed) {
      if (typeof item !== 'string') continue;
      const id = item.trim();
      if (id && !removed.includes(id)) removed.push(id);
    }
  }
  const mutedRaw = finiteOr(raw.mutedVolume, 0);
  const mutedVolume = Math.min(1, Math.max(0, mutedRaw));
  return {
    schemaVersion: 1,
    tracks,
    currentTrackId: typeof raw.currentTrackId === 'string' ? raw.currentTrackId.trim() : '',
    progress,
    playMode,
    volume,
    favorites,
    appliedHashes: hashes.slice(-HASH_LIMIT),
    listenTogether: normalizeListenTogether(raw.listenTogether),
    mutedVolume,
    removed: removed.slice(-TRACK_LIMIT),
    createdAt: finiteOr(raw.createdAt, fallback.createdAt),
    updatedAt: finiteOr(raw.updatedAt, fallback.updatedAt),
  };
}

function readModuleMusicRaw(cardState: unknown): unknown {
  if (!isRecord(cardState) || !isRecord(cardState.modules)) return undefined;
  return cardState.modules.music;
}

/** 读取当前模块状态（未初始化时返回初始值）。 */
export function readMusicState(cardState: unknown): MusicState {
  return normalizeMusicState(readModuleMusicRaw(cardState));
}

/** 合并卡内曲库与 AI/自建曲目，去重（卡内优先）；返回完整曲库。 */
export function mergeMusicTracks(cardTracks: MusicTrack[], extras: MusicTrack[]): MusicTrack[] {
  const merged: MusicTrack[] = [...cardTracks];
  const seenIds = new Set(merged.map(track => track.id));
  const seenUrls = new Set(merged.filter(track => track.url).map(track => track.url.trim()));
  const seenKeys = new Set(merged.map(track => musicTrackKey(track.title, track.artist)));
  for (const track of extras) {
    if (seenIds.has(track.id)) continue;
    if (track.url && seenUrls.has(track.url.trim())) continue;
    const key = musicTrackKey(track.title, track.artist);
    if (key !== musicTrackKey('未命名曲目', '未知歌手') && seenKeys.has(key)) continue;
    merged.push(track);
    seenIds.add(track.id);
    if (track.url) seenUrls.add(track.url.trim());
    seenKeys.add(key);
  }
  return merged;
}

export function playModeLabel(mode: MusicPlayMode): string {
  switch (mode) {
    case 'single':
      return '单曲循环';
    case 'shuffle':
      return '随机播放';
    default:
      return '列表循环';
  }
}

export function buildMusicViewModel(cardState: unknown, moduleRaw?: unknown): MusicViewModel {
  const module = moduleRaw !== undefined ? moduleRaw : readModuleMusicRaw(cardState);
  const state = normalizeMusicState(module);
  const cardTracks = readCardMusicTracks(cardState);
  const allTracks = mergeMusicTracks(cardTracks, state.tracks);
  const removed = state.removed;
  const tracks = removed.length === 0 ? allTracks : allTracks.filter(track => !removed.includes(track.id));
  // 当前曲目被隐藏（移除）时不要在 UI 继续显示它
  const currentIndex = tracks.findIndex(track => track.id === state.currentTrackId);
  const currentTrack = currentIndex >= 0 ? tracks[currentIndex]! : tracks[0] ?? null;
  const progress = currentIndex >= 0 ? state.progress : 0;
  const favorites = state.favorites;
  return {
    tracks,
    currentTrack,
    currentIndex: currentTrack ? (currentIndex >= 0 ? currentIndex : 0) : -1,
    currentTrackId: currentTrack?.id ?? '',
    favoriteTracks: tracks.filter(track => favorites.includes(track.id)),
    favoriteIds: favorites,
    playMode: state.playMode,
    playModeLabel: playModeLabel(state.playMode),
    volume: state.volume,
    progress,
    listenTogether: state.listenTogether,
    total: tracks.length,
    isEmpty: tracks.length === 0,
    addedCount: state.tracks.length,
    // 音量 0 就是静音态（不依赖有没有「上一档记忆」）。
    muted: state.volume <= 0,
    removed,
    removedTracks: allTracks.filter(track => removed.includes(track.id)),
  };
}

export function searchMusicTracks(tracks: MusicTrack[], query: string): MusicTrack[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return tracks;
  return tracks.filter(track =>
    track.title.toLowerCase().includes(keyword) || track.artist.toLowerCase().includes(keyword),
  );
}

/** 把秒格式化为 mm:ss（超过 59 分钟继续累计分钟，例如 65:00）。 */
export function formatMusicTime(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** 进度百分比（0..100）；无效时长返回 0。 */
export function progressPercent(progress: number, duration: number): number {
  if (!Number.isFinite(progress) || !Number.isFinite(duration) || duration <= 0) return 0;
  return Math.min(100, Math.max(0, (progress / duration) * 100));
}

/**
 * 是否是可尝试加载的音频地址：允许 http(s) / blob / data:audio / 站内相对路径；
 * 空串、短垃圾串、javascript:、about:blank、纯文字等一律视为不可用（UI 会模拟播放）。
 */
export function isUsableAudioUrl(url: string): boolean {
  const value = typeof url === 'string' ? url.trim() : '';
  if (value.length < 8) return false;
  if (/^(https?:\/\/|blob:|data:audio\/|\/|\.\/)/i.test(value)) return !/\s/.test(value);
  return false;
}

export function favoriteTracksOf(tracks: MusicTrack[], favoriteIds: string[]): MusicTrack[] {
  return tracks.filter(track => favoriteIds.includes(track.id));
}

// ---------------------------------------------------------------------------
// 播放队列 / 模式
// ---------------------------------------------------------------------------

export function cyclePlayMode(mode: MusicPlayMode): MusicPlayMode {
  if (mode === 'sequence') return 'single';
  if (mode === 'single') return 'shuffle';
  return 'sequence';
}

export interface TrackNavOptions {
  /** true = 播完自动切歌：单曲循环会重播当前曲目。 */
  auto?: boolean;
  random?: () => number;
}

function randomIndex(length: number, currentIndex: number, random?: () => number): number {
  if (length <= 1) return 0;
  const rng = typeof random === 'function' ? random : Math.random;
  let raw = Number(rng());
  if (!Number.isFinite(raw)) raw = 0;
  let index = Math.floor(Math.abs(raw) * length) % length;
  if (index === currentIndex) index = (index + 1) % length;
  return index;
}

export function nextTrackId(tracks: MusicTrack[], currentId: string | null, mode: MusicPlayMode, options: TrackNavOptions = {}): string | null {
  if (!tracks || tracks.length === 0) return null;
  const currentIndex = currentId ? tracks.findIndex(track => track.id === currentId) : -1;
  if (mode === 'single' && options.auto && currentIndex >= 0) return tracks[currentIndex]!.id;
  if (mode === 'shuffle') {
    const baseIndex = currentIndex >= 0 ? currentIndex : -1;
    return tracks[randomIndex(tracks.length, baseIndex, options.random)]!.id;
  }
  if (currentIndex < 0) return tracks[0]!.id;
  return tracks[(currentIndex + 1) % tracks.length]!.id;
}

export function prevTrackId(tracks: MusicTrack[], currentId: string | null, mode: MusicPlayMode, options: TrackNavOptions = {}): string | null {
  if (!tracks || tracks.length === 0) return null;
  const currentIndex = currentId ? tracks.findIndex(track => track.id === currentId) : -1;
  if (mode === 'shuffle') {
    return tracks[randomIndex(tracks.length, currentIndex, options.random)]!.id;
  }
  if (currentIndex < 0) return tracks[tracks.length - 1]!.id;
  return tracks[(currentIndex - 1 + tracks.length) % tracks.length]!.id;
}

// ---------------------------------------------------------------------------
// 本地动作（纯函数，返回新状态）
// ---------------------------------------------------------------------------

function stampOf(now: number | undefined, previous: number): number {
  const value = typeof now === 'number' && Number.isFinite(now) ? now : Date.now();
  return value >= previous ? value : previous;
}

export function setMusicCurrentTrack(state: MusicState, trackId: string, progress = 0, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const id = trackId.trim();
  if (!id) return current;
  const nextProgress = Number.isFinite(progress) && progress > 0 ? progress : 0;
  if (current.currentTrackId === id && current.progress === nextProgress) return current;
  return { ...current, currentTrackId: id, progress: nextProgress, updatedAt: stampOf(now, current.updatedAt) };
}

export function setMusicProgress(state: MusicState, progress: number, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const value = Number.isFinite(progress) ? Math.max(0, Math.round(progress * 10) / 10) : 0;
  if (current.progress === value) return current;
  return { ...current, progress: value, updatedAt: stampOf(now, current.updatedAt) };
}

export function setMusicPlayMode(state: MusicState, mode: MusicPlayMode, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const next: MusicPlayMode = mode === 'single' || mode === 'shuffle' ? mode : 'sequence';
  if (current.playMode === next) return current;
  return { ...current, playMode: next, updatedAt: stampOf(now, current.updatedAt) };
}

export function setMusicVolume(state: MusicState, volume: number, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const value = Number.isFinite(volume) ? Math.min(1, Math.max(0, Math.round(volume * 100) / 100)) : 0;
  if (current.volume === value) return current;
  // 手动把音量拨到 >0 就是取消静音，前一档静音记忆失效。
  return {
    ...current,
    volume: value,
    mutedVolume: value > 0 ? 0 : current.mutedVolume,
    updatedAt: stampOf(now, current.updatedAt),
  };
}

/**
 * 一键静音 / 恢复（旧版音乐页音量键的行为）：
 * - 当前有声 → 记住当前音量、volume 归 0；
 * - 当前静音 → 恢复到记住的音量（没有记忆时回 0.7）。
 * 两种情况都持久化，刷新后音量状态不丢。
 */
export function toggleMusicMute(state: MusicState, now?: number): MusicState {
  const current = normalizeMusicState(state);
  if (current.volume > 0) {
    return {
      ...current,
      volume: 0,
      mutedVolume: current.volume,
      updatedAt: stampOf(now, current.updatedAt),
    };
  }
  const restore = current.mutedVolume > 0 ? current.mutedVolume : DEFAULT_MUSIC_VOLUME;
  return {
    ...current,
    volume: Math.min(1, Math.max(0, Math.round(restore * 100) / 100)),
    mutedVolume: 0,
    updatedAt: stampOf(now, current.updatedAt),
  };
}

/**
 * 从歌单里移除一首曲子（旧版没有，但新版曲库由卡 + AI 合并，需要能隐藏）：
 * - 写进 state.removed（不改 assets.music，不删 AI 曲目数据，可恢复）；
 * - 若移的是当前曲目：清空 currentTrackId 与进度，由 UI 选下一首。
 * 重复移除同一首是幂等的。
 */
export function removeMusicTrack(state: MusicState, trackId: string, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const id = trackId.trim();
  if (!id) return current;
  const removed = current.removed.includes(id) ? current.removed : [...current.removed, id].slice(-TRACK_LIMIT);
  const wasCurrent = current.currentTrackId === id;
  if (!wasCurrent && removed === current.removed) return current;
  return {
    ...current,
    removed,
    currentTrackId: wasCurrent ? '' : current.currentTrackId,
    progress: wasCurrent ? 0 : current.progress,
    updatedAt: stampOf(now, current.updatedAt),
  };
}

/** 把移除过的曲子放回歌单（内置曲目 / AI 曲目都适用）。 */
export function restoreMusicTrack(state: MusicState, trackId: string, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const id = trackId.trim();
  if (!id || !current.removed.includes(id)) return current;
  return {
    ...current,
    removed: current.removed.filter(item => item !== id),
    updatedAt: stampOf(now, current.updatedAt),
  };
}

export function toggleMusicFavorite(state: MusicState, trackId: string, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const id = trackId.trim();
  if (!id) return current;
  const favorites = current.favorites.includes(id) ? current.favorites.filter(item => item !== id) : [...current.favorites, id];
  return { ...current, favorites, updatedAt: stampOf(now, current.updatedAt) };
}

export function startListenTogether(state: MusicState, partner: { partnerId?: string; partnerName: string; avatar?: string }, now?: number): MusicState {
  const current = normalizeMusicState(state);
  const partnerName = partner.partnerName.trim();
  if (!partnerName) return current;
  return {
    ...current,
    listenTogether: {
      partnerId: partner.partnerId ?? '',
      partnerName,
      avatar: partner.avatar ?? '',
      startedAt: stampOf(now, current.updatedAt),
    },
    updatedAt: stampOf(now, current.updatedAt),
  };
}

export function endListenTogether(state: MusicState, now?: number): MusicState {
  const current = normalizeMusicState(state);
  if (!current.listenTogether) return current;
  return { ...current, listenTogether: null, updatedAt: stampOf(now, current.updatedAt) };
}

/**
 * 可邀请一起听的联系人（只做本地状态展示）。
 *
 * 0.2.4：除了角色卡 `profile.contacts`，也合并电话模块里 AI / 用户新增的联系人
 *（`state.modules.phone.contacts`）——否则「电话里新建的人」在音乐里邀请不到。
 * 电话模块状态在 `modules.phone` 下，这里按「本机存档结构」只读一份最小字段，
 * 不 import 电话模块（模块边界测试不允许跨模块深引）。
 */
export function buildInviteCandidates(cardState: unknown): MusicInviteCandidate[] {
  const out: MusicInviteCandidate[] = [];
  const seen = new Set<string>();
  const seenNames = new Set<string>();
  if (!isRecord(cardState)) return out;
  const profile = isRecord(cardState.profile) ? cardState.profile : null;
  const cardContacts = profile && Array.isArray(profile.contacts) ? profile.contacts : [];
  for (let index = 0; index < cardContacts.length; index += 1) {
    const raw = cardContacts[index];
    if (!isRecord(raw)) continue;
    const id = text(raw.id) || `contact-${index + 1}`;
    const name = text(raw.name) || text(raw.nickname) || '未命名联系人';
    if (seen.has(id)) continue;
    seen.add(id);
    seenNames.add(name.toLowerCase());
    out.push({
      id,
      name,
      nickname: text(raw.nickname),
      avatar: text(raw.avatar),
      initial: initialOf(name),
      tint: tintOf(id || name),
    });
  }
  // 电话模块里 AI / 用户新增的联系人（同 id 或同名不重复）。
  const modules = isRecord(cardState.modules) ? cardState.modules : null;
  const phone = modules && isRecord(modules.phone) ? modules.phone : null;
  const extraContacts = phone && Array.isArray(phone.contacts) ? phone.contacts : [];
  for (let index = 0; index < extraContacts.length; index += 1) {
    const raw = extraContacts[index];
    if (!isRecord(raw)) continue;
    const id = text(raw.id) || `phone-contact-${index + 1}`;
    const name = text(raw.name) || text(raw.nickname) || text(raw.phone) || '未命名联系人';
    if (seen.has(id) || seenNames.has(name.toLowerCase())) continue;
    seen.add(id);
    seenNames.add(name.toLowerCase());
    out.push({
      id,
      name,
      nickname: text(raw.nickname),
      avatar: text(raw.avatar),
      initial: initialOf(name),
      tint: tintOf(id || name),
    });
  }
  return out;
}
