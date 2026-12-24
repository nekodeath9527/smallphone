/**
 * 相机 AI 内容块 ingest。
 *
 * 旧 V6.19 的相机由主 AI 生成 `<camera> date / time / image / prompt`，再走外部绘图 API。
 * 新架构没有外部 API，所以这里把 `<phone_module type="camera">` 里的旧字段
 * （date / time / image / prompt / filter / mode）或 photos / items 数组
 * 转成「本地场景照片 / 视频」记录追加到相册：image / description 作为配文与场景推断依据，
 * 永不保存图片 URL 或大 base64（成片由 SceneArt 按 scene + zoom + filter 本地绘制）。
 *
 * 幂等：同一 ctx.blockHash 只消费一次（state.appliedHashes）；
 * 同一 chatId + floor 下内容相同的旧条目去重；坏项忽略、不抛错。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  CAMERA_CAPTION_MAX,
  CAMERA_DRAFT_CHARACTER_LIMIT,
  CAMERA_INGEST_ITEM_LIMIT,
  cleanCameraText,
  cleanPromptText,
  coerceCameraFilter,
  coerceCameraLens,
  coerceCameraMode,
  coerceCameraScene,
  coerceCameraZoom,
  coerceDurationSeconds,
  createCameraId,
  getSceneMeta,
  inferSceneFromText,
  normalizeCameraState,
  parseLegacyDateTime,
  type CameraFilter,
  type CameraLens,
  type CameraMedia,
  type CameraMode,
  type CameraPhoto,
  type CameraSceneId,
  type CameraSourceMeta,
  type CameraState,
  type CameraVideo,
  type CameraZoom,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

const CAMERA_MODULE_KEY = 'camera';
const CAPTION_KEYS = ['caption', 'image', 'description', 'desc', 'content', 'text', 'title'] as const;
const REMOTE_IMAGE = /^(?:https?:\/\/|data:image\/|blob:)/i;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value) ?? '';
  } catch {
    return '';
  }
}

/** 只取非空文本；URL / data URL 不算配文（新版不加载外链图片）。 */
function pickCaption(source: UnknownRecord): string {
  for (const key of CAPTION_KEYS) {
    const raw = source[key];
    if (typeof raw !== 'string' && typeof raw !== 'number') continue;
    const text = cleanCameraText(raw, CAMERA_CAPTION_MAX);
    if (!text) continue;
    if (REMOTE_IMAGE.test(text)) continue;
    return text;
  }
  return '';
}

function pickLabel(source: UnknownRecord, key: string, maxLength: number): string {
  const raw = source[key];
  if (typeof raw !== 'string') return '';
  return cleanCameraText(raw, maxLength);
}

/**
 * 从 AI 数据里取「画面人物」：兼容 characters / people / persons / 人物 数组或逗号分隔字符串。
 * 只保留文本名，去空去重限量；坏值返回空数组。
 */
function pickCharacters(raw: UnknownRecord, top: UnknownRecord): string[] {
  const candidates = [raw.characters, raw.people, raw.persons, raw['人物'], top.characters, top['人物']];
  const out: string[] = [];
  for (const candidate of candidates) {
    const list = Array.isArray(candidate)
      ? candidate
      : typeof candidate === 'string'
        ? candidate.split(/[，,、\s]+/)
        : [];
    for (const item of list) {
      if (typeof item !== 'string') continue;
      const name = cleanCameraText(item, 40);
      if (!name || out.includes(name)) continue;
      out.push(name);
      if (out.length >= CAMERA_DRAFT_CHARACTER_LIMIT) return out;
    }
  }
  return out;
}

function truthyFlag(value: unknown): boolean {
  return value === true || value === 1 || value === 'true' || value === '1';
}

function resolveCreatedAt(item: UnknownRecord, top: UnknownRecord, now: number): number {
  const dateRaw = item.date ?? top.date;
  const timeRaw = item.time ?? top.time;
  if (dateRaw !== undefined || timeRaw !== undefined) {
    const parsed = parseLegacyDateTime(dateRaw, timeRaw, NaN);
    if (Number.isFinite(parsed)) return parsed;
  }
  for (const candidate of [item.createdAt, item.createdAtMs, item.timestamp]) {
    if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate > 0) {
      return Math.round(candidate < 1e12 ? candidate * 1000 : candidate);
    }
    if (typeof candidate === 'string' && /^\d+(\.\d+)?$/.test(candidate.trim())) {
      const numeric = Number(candidate.trim());
      return Math.round(numeric < 1e12 ? numeric * 1000 : numeric);
    }
  }
  return now;
}

function inferKind(raw: UnknownRecord, mode: CameraMode, forceVideo: boolean): 'photo' | 'video' {
  if (forceVideo) return 'video';
  const kindText = cleanCameraText(raw.kind ?? raw.mediaType ?? raw.type, 20).toLowerCase();
  if (kindText === 'video' || kindText === 'clip' || kindText === '视频' || kindText === '录像') return 'video';
  if (kindText === 'photo' || kindText === 'image' || kindText === 'picture' || kindText === '照片' || kindText === '图片') return 'photo';
  if (mode === 'video') return 'video';
  const hasDuration = raw.durationSeconds !== undefined || raw.duration !== undefined || raw.durationSec !== undefined || raw.seconds !== undefined;
  if (kindText === '' && hasDuration) return 'video';
  return 'photo';
}

interface IngestMeta {
  now: number;
  hash: string;
  sourceMeta: CameraSourceMeta;
}

/** 把一条 AI 候选数据转成照片 / 视频；坏项返回 null。 */
function buildAiMedia(
  raw: unknown,
  top: UnknownRecord,
  ctx: PhoneAppIngestContext,
  meta: IngestMeta,
  forceVideo: boolean,
): CameraMedia | null {
  if (!isRecord(raw)) return null;
  const caption = pickCaption(raw);
  if (!caption) return null;

  const mode = coerceCameraMode(raw.mode ?? top.mode, 'photo');
  const kind = inferKind(raw, mode, forceVideo);
  const zoom: CameraZoom = coerceCameraZoom(raw.zoom ?? top.zoom, 1);
  const filter: CameraFilter = coerceCameraFilter(raw.filter ?? top.filter, 'original');
  const lens: CameraLens = coerceCameraLens(raw.lens ?? raw.camera ?? top.lens, 'rear');
  const promptHints = cleanPromptText(raw.prompt ?? top.prompt);
  const extraHints = cleanPromptText(raw.background ?? raw.hint ?? raw.sceneHint);
  const inferredScene: CameraSceneId = inferSceneFromText(`${caption} ${extraHints} ${promptHints}`);
  const scene = coerceCameraScene(raw.scene ?? top.scene, inferredScene);
  const sceneMeta = getSceneMeta(scene);
  const createdAt = resolveCreatedAt(raw, top, meta.now);
  const dateLabel = pickLabel(raw, 'date', 40);
  const timeLabel = pickLabel(raw, 'time', 20);
  const rawOn = truthyFlag(raw.raw ?? top.raw);
  const characters = pickCharacters(raw, top);

  const base = {
    mode,
    zoom,
    filter,
    lens,
    caption,
    createdAt,
    scene: sceneMeta.id,
    sceneName: sceneMeta.name,
    palette: { ...sceneMeta.palette },
    raw: rawOn,
    source: 'ai' as const,
    sourceMeta: { ...meta.sourceMeta },
    ...(dateLabel ? { dateLabel } : {}),
    ...(timeLabel ? { timeLabel } : {}),
    ...(characters.length > 0 ? { characters } : {}),
  };

  if (kind === 'video') {
    const video: CameraVideo = {
      ...base,
      id: createCameraId('video', createdAt),
      kind: 'video',
      mode: 'video',
      durationSeconds: coerceDurationSeconds(raw.durationSeconds ?? raw.duration ?? raw.durationSec ?? raw.seconds ?? top.durationSeconds, 1),
    };
    return video;
  }
  const photo: CameraPhoto = { ...base, id: createCameraId('photo', createdAt), kind: 'photo', mode: mode === 'video' ? 'photo' : mode };
  return photo;
}

/** 同来源楼层内容去重 key（不含 blockHash / createdAt，重生成时相同内容不重复追加）。 */
function contentKey(item: CameraMedia): string {
  return [item.kind, item.caption, item.mode, item.zoom, item.filter, item.lens, item.scene, item.dateLabel ?? '', item.timeLabel ?? ''].join('|');
}

function collectCandidates(data: unknown): { candidates: unknown[]; forcedVideos: Set<number> } {
  const forcedVideos = new Set<number>();
  if (Array.isArray(data)) return { candidates: data, forcedVideos };
  if (!isRecord(data)) return { candidates: [], forcedVideos };
  const candidates: unknown[] = [];
  let hasList = false;
  for (const key of ['photos', 'items', 'gallery', 'entries']) {
    const list = data[key];
    if (Array.isArray(list)) {
      hasList = true;
      candidates.push(...list);
    }
  }
  const videos = data.videos;
  if (Array.isArray(videos)) {
    hasList = true;
    for (const item of videos) {
      forcedVideos.add(candidates.length);
      candidates.push(item);
    }
  }
  // 数组字段存在但为空 / 全坏时，也接受顶层单条（旧 date/time/image 形式）。
  if ((!hasList || candidates.length === 0) && pickCaption(data)) candidates.unshift(data);
  return { candidates, forcedVideos };
}

/**
 * 消费 `<phone_module type="camera">` 解析后的数据。
 * 返回 true 表示已消费（包括只有坏项、无可追加内容的 camera 块）；非 camera 类型返回 false。
 */
export function ingestCamera(
  cardState: CardState,
  rawData: Record<string, unknown>,
  ctx: PhoneAppIngestContext,
): boolean {
  if (!ctx || typeof ctx.type !== 'string' || ctx.type.trim().toLowerCase() !== 'camera') return false;
  if (!cardState || typeof cardState !== 'object') return false;

  const now = typeof ctx.timestamp === 'number' && Number.isFinite(ctx.timestamp) && ctx.timestamp > 0
    ? Math.round(ctx.timestamp)
    : Date.now();
  const hash = cleanCameraText(ctx.blockHash, 96) || stableContentHash(safeStringify(rawData));
  const prior: CameraState = normalizeCameraState(getModuleState(cardState, CAMERA_MODULE_KEY, undefined), now);

  // 幂等：同一块指纹已消费过，直接返回（仍算已消费，避免其它模块误接）。
  if (prior.appliedHashes.includes(hash)) return true;

  const sourceMeta: CameraSourceMeta = {
    chatId: cleanCameraText(ctx.chatId, 120),
    floor: typeof ctx.floor === 'number' && Number.isInteger(ctx.floor) ? ctx.floor : null,
    blockHash: hash,
  };
  const { candidates, forcedVideos } = collectCandidates(rawData);

  // 同 chat + floor 的旧 AI 条目：内容完全相同则不重复追加（楼层重生成时防止重复照片）。
  const existingKeys = new Set<string>();
  if (sourceMeta.chatId !== '' && sourceMeta.floor !== null) {
    for (const media of [...prior.photos, ...prior.videos]) {
      if (media.source === 'ai' && media.sourceMeta
        && media.sourceMeta.chatId === sourceMeta.chatId
        && media.sourceMeta.floor === sourceMeta.floor) {
        existingKeys.add(contentKey(media));
      }
    }
  }

  const built: CameraMedia[] = [];
  const seenKeys = new Set<string>();
  const limit = Math.min(candidates.length, CAMERA_INGEST_ITEM_LIMIT);
  for (let index = 0; index < limit; index += 1) {
    const media = buildAiMedia(candidates[index], rawData, ctx, { now, hash, sourceMeta }, forcedVideos.has(index));
    if (!media) continue;
    const key = contentKey(media);
    if (seenKeys.has(key) || existingKeys.has(key)) continue;
    seenKeys.add(key);
    built.push(media);
  }

  const newPhotos = built.filter((item): item is CameraPhoto => item.kind === 'photo');
  const newVideos = built.filter((item): item is CameraVideo => item.kind === 'video');

  const next = normalizeCameraState({
    ...prior,
    photos: [...newPhotos, ...prior.photos],
    videos: [...newVideos, ...prior.videos],
    // 坏块也记指纹：同一块重复回扫不再反复处理；新块是新 hash，仍会正常消费。
    appliedHashes: [...prior.appliedHashes, hash],
    updatedAt: now,
  }, now);
  setModuleState(cardState, CAMERA_MODULE_KEY, next);
  return true;
}

/**
 * 同楼层重新生成 / 编辑时撤销上一版本写入的 AI 照片 / 视频（由 app-content-capture 统一调用）。
 * - 只删 `source === 'ai'` 且 `sourceMeta.chatId + floor` 匹配的条目；本地快门（shutter）保留；
 * - 无 sourceMeta 的旧 AI 记录、用户改过配文被 pin（已删 sourceMeta）的记录保留；
 * - 相册打开状态 / 视图 / 当前详情 / 设置 / appliedHashes 不被重置；若正在查看的条目被撤销则清 editingId。
 */
export function resetCameraSource(cardState: CardState, scope: PhoneAppSourceScope): void {
  if (!cardState || typeof cardState !== 'object' || !scope || typeof scope.chatId !== 'string') return;
  if (typeof scope.floor !== 'number' || !Number.isFinite(scope.floor)) return;
  const raw = getModuleState<unknown>(cardState, CAMERA_MODULE_KEY, undefined);
  if (!isRecord(raw)) return;
  const current = normalizeCameraState(raw);
  const scopeChatId = cleanCameraText(scope.chatId, 120);
  const scopeFloor = Math.trunc(scope.floor);
  const belongsToScope = (media: CameraMedia): boolean => media.source === 'ai'
    && Boolean(media.sourceMeta)
    && media.sourceMeta!.chatId === scopeChatId
    && media.sourceMeta!.floor === scopeFloor;
  const photos = current.photos.filter(media => !belongsToScope(media));
  const videos = current.videos.filter(media => !belongsToScope(media));
  if (photos.length === current.photos.length && videos.length === current.videos.length) return;
  const removedIds = new Set<string>([
    ...current.photos.filter(belongsToScope).map(item => item.id),
    ...current.videos.filter(belongsToScope).map(item => item.id),
  ]);
  const editingId = current.editingId && removedIds.has(current.editingId) ? null : current.editingId;
  setModuleState(cardState, CAMERA_MODULE_KEY, { ...current, photos, videos, editingId, updatedAt: Date.now() });
}
