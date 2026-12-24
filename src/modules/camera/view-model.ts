/**
 * 相机视图模型（纯函数，无 Vue / DOM / 网络依赖）。
 *
 * 新版相机是「本地模拟相机」：不请求摄像头权限、不访问外部图片 / 绘图 API。
 * 取景框和成片都由本地 SVG 场景 + CSS 滤镜绘制；照片 / 视频只保存描述性数据
 * （场景 key、调色板、模式、变焦、滤镜、镜头、配文、时间、时长），不存 base64。
 *
 * 数据挂在角色卡 `state.modules.camera`，所有动作都是「归一化 -> 修改 -> 返回新状态」，
 * UI 只需 setModuleState + scheduleSave。
 */

export type CameraMode = 'cinematic' | 'video' | 'photo' | 'portrait' | 'pano';
export type CameraZoom = 0.5 | 1 | 2 | 5;
export type CameraFilter = 'original' | 'warm' | 'cool' | 'mono' | 'film';
export type CameraLens = 'rear' | 'front';
export type CameraFlash = 'auto' | 'on' | 'off';
export type CameraSceneId = 'campus-dusk' | 'classroom' | 'playground' | 'library' | 'rooftop';
export type CameraAlbumView = 'grid' | 'list';
export type CameraMediaKind = 'photo' | 'video';
export type CameraSource = 'shutter' | 'ai';

export interface CameraPalette {
  /** 天空 / 顶部主色 */
  skyTop: string;
  /** 天空 / 底部过渡色 */
  skyBottom: string;
  /** 强调色（窗灯、霓虹、太阳） */
  accent: string;
  /** 光晕色 */
  glow: string;
  /** 前景 / 地面色 */
  ground: string;
}

export interface CameraScene {
  id: CameraSceneId;
  name: string;
  subtitle: string;
  palette: CameraPalette;
}

export interface CameraSourceMeta {
  chatId: string;
  floor: number | null;
  blockHash: string;
}

interface CameraMediaBase {
  id: string;
  mode: CameraMode;
  zoom: CameraZoom;
  filter: CameraFilter;
  lens: CameraLens;
  caption: string;
  createdAt: number;
  /** 本地场景 key，用于 SceneArt 绘制 */
  scene: CameraSceneId;
  /** 场景中文名（冗余保存，方便列表 / 提示文案） */
  sceneName: string;
  /** 该场景的调色板（小对象，随记录保存，换版本也能兜底渲染） */
  palette: CameraPalette;
  /** 拍摄时 RAW 是否打开 */
  raw: boolean;
  source: CameraSource;
  /** AI ingest 旧字段里的日期 / 时间文本，例如「2026年12月24日」「20:15」 */
  dateLabel?: string;
  timeLabel?: string;
  /** 来自 AI 块时的来源元数据（用于同楼层去重） */
  sourceMeta?: CameraSourceMeta;
}

export interface CameraPhoto extends CameraMediaBase {
  kind: 'photo';
}

export interface CameraVideo extends CameraMediaBase {
  kind: 'video';
  durationSeconds: number;
}

export type CameraMedia = CameraPhoto | CameraVideo;

export interface CameraRecording {
  /** 开始录制的时间戳（毫秒）；停止时用 now - startedAt 计算时长 */
  startedAt: number;
}

export interface CameraSettings {
  mode: CameraMode;
  zoom: CameraZoom;
  filter: CameraFilter;
  lens: CameraLens;
  flash: CameraFlash;
  raw: boolean;
  /** 当前取景场景（本地场景 key） */
  scene: CameraSceneId;
  /** 进行中的录制；不在录制时为 null */
  recording: CameraRecording | null;
}

export interface CameraState {
  schemaVersion: 1;
  photos: CameraPhoto[];
  videos: CameraVideo[];
  settings: CameraSettings;
  albumOpen: boolean;
  /** 相册详情当前查看（同时可编辑配文 / 删除）的媒体 id */
  editingId: string | null;
  albumView: CameraAlbumView;
  /** 已消费的 AI 块指纹（幂等） */
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CameraOption<T extends string> {
  id: T;
  label: string;
  hint?: string;
}

export const CAMERA_MODES: ReadonlyArray<CameraOption<CameraMode>> = [
  { id: 'cinematic', label: '电影效果', hint: '电影感宽银幕照片' },
  { id: 'video', label: '视频', hint: '按快门开始 / 停止录制' },
  { id: 'photo', label: '照片', hint: '拍下此刻' },
  { id: 'portrait', label: '人像', hint: '人像构图' },
  { id: 'pano', label: '全景', hint: '更宽的视野' },
];

export const CAMERA_ZOOMS: readonly CameraZoom[] = [0.5, 1, 2, 5];

export const CAMERA_FILTERS: ReadonlyArray<CameraOption<CameraFilter> & { swatch: string }> = [
  { id: 'original', label: '原图', swatch: 'linear-gradient(135deg,#93b8d4,#f3c89f)' },
  { id: 'warm', label: '暖阳', swatch: 'linear-gradient(135deg,#ffb35c,#ff7a59)' },
  { id: 'cool', label: '清冷', swatch: 'linear-gradient(135deg,#7cc4e8,#5966c9)' },
  { id: 'mono', label: '黑白', swatch: 'linear-gradient(135deg,#d6d6d6,#5c5c5c)' },
  { id: 'film', label: '胶片', swatch: 'linear-gradient(135deg,#d9a75f,#3f6c62)' },
];

export const CAMERA_LENSES: ReadonlyArray<CameraOption<CameraLens>> = [
  { id: 'rear', label: '后置' },
  { id: 'front', label: '前置' },
];

export const CAMERA_FLASHES: ReadonlyArray<CameraOption<CameraFlash>> = [
  { id: 'auto', label: '自动' },
  { id: 'on', label: '开' },
  { id: 'off', label: '关' },
];

export const CAMERA_SCENES: readonly CameraScene[] = [
  {
    id: 'campus-dusk',
    name: '校园暮色',
    subtitle: '教学楼西侧 · 18:42',
    palette: { skyTop: '#161437', skyBottom: '#e0795f', accent: '#ffc17a', glow: '#ffe2b3', ground: '#0e0c19' },
  },
  {
    id: 'classroom',
    name: '教室',
    subtitle: '高三（2）班 · 午后',
    palette: { skyTop: '#3a2824', skyBottom: '#c07a4a', accent: '#ffd38a', glow: '#ffe9bf', ground: '#1c1311' },
  },
  {
    id: 'playground',
    name: '操场',
    subtitle: '塑胶跑道 · 黄昏',
    palette: { skyTop: '#0e2742', skyBottom: '#eaa56f', accent: '#ffe0a0', glow: '#ffd2a1', ground: '#12251f' },
  },
  {
    id: 'library',
    name: '图书馆',
    subtitle: '三楼阅览室 · 夜',
    palette: { skyTop: '#1d130e', skyBottom: '#5a3420', accent: '#ffc978', glow: '#ffe0a6', ground: '#120c09' },
  },
  {
    id: 'rooftop',
    name: '天台夜色',
    subtitle: '教学楼天台 · 21:10',
    palette: { skyTop: '#050817', skyBottom: '#2a2558', accent: '#8fe3ff', glow: '#ff9edb', ground: '#070a17' },
  },
];

export const DEFAULT_LENS_SCENE: Record<CameraLens, CameraSceneId> = {
  rear: 'campus-dusk',
  front: 'classroom',
};

const DEFAULT_SCENE: CameraSceneId = 'campus-dusk';
const DEFAULT_PALETTE: CameraPalette = { skyTop: '#101426', skyBottom: '#4c3450', accent: '#ffc17a', glow: '#ffe2b3', ground: '#0a0a14' };
const ZOOM_SCALES: Record<CameraZoom, number> = { 0.5: 0.84, 1: 1, 2: 1.48, 5: 2.3 };

export const CAMERA_CAPTION_MAX = 160;
export const CAMERA_APPLIED_HASH_LIMIT = 400;
export const CAMERA_PHOTO_LIMIT = 200;
export const CAMERA_VIDEO_LIMIT = 80;
export const CAMERA_INGEST_ITEM_LIMIT = 24;

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 折叠空白、截断；非字符串返回空串。 */
export function cleanCameraText(value: unknown, maxLength = CAMERA_CAPTION_MAX): string {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value).slice(0, maxLength);
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function isCameraMode(value: unknown): value is CameraMode {
  return typeof value === 'string' && CAMERA_MODES.some(option => option.id === value);
}

export function isCameraZoom(value: unknown): value is CameraZoom {
  return typeof value === 'number' && (CAMERA_ZOOMS as readonly number[]).includes(value);
}

export function isCameraFilter(value: unknown): value is CameraFilter {
  return typeof value === 'string' && CAMERA_FILTERS.some(option => option.id === value);
}

export function isCameraLens(value: unknown): value is CameraLens {
  return value === 'rear' || value === 'front';
}

export function isCameraFlash(value: unknown): value is CameraFlash {
  return value === 'auto' || value === 'on' || value === 'off';
}

export function isCameraSceneId(value: unknown): value is CameraSceneId {
  return typeof value === 'string' && CAMERA_SCENES.some(scene => scene.id === value);
}

/** 把旧字段 / 中文标签 / 大小写混用的模式值转成合法模式；失败回 fallback。 */
export function coerceCameraMode(value: unknown, fallback: CameraMode = 'photo'): CameraMode {
  if (isCameraMode(value)) return value;
  if (typeof value !== 'string') return fallback;
  const key = value.trim().toLowerCase();
  const aliases: Record<string, CameraMode> = {
    movie: 'cinematic', film: 'cinematic', cinematic: 'cinematic', 电影效果: 'cinematic', 电影: 'cinematic',
    video: 'video', 视频: 'video', 录像: 'video',
    photo: 'photo', picture: 'photo', still: 'photo', 照片: 'photo', 拍照: 'photo',
    portrait: 'portrait', 人像: 'portrait',
    pano: 'pano', panorama: 'pano', panoramic: 'pano', 全景: 'pano',
  };
  if (aliases[key]) return aliases[key];
  const byLabel = CAMERA_MODES.find(option => option.label === value.trim() || option.id === key);
  return byLabel ? byLabel.id : fallback;
}

export function coerceCameraZoom(value: unknown, fallback: CameraZoom = 1): CameraZoom {
  if (isCameraZoom(value)) return value;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return (CAMERA_ZOOMS as readonly number[]).includes(value) ? (value as CameraZoom) : fallback;
  }
  if (typeof value !== 'string') return fallback;
  const cleaned = value.trim().toLowerCase().replace(/[x×倍\s]/g, '');
  if (cleaned === '' || !/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(cleaned)) return fallback;
  const numeric = Number(cleaned);
  return (CAMERA_ZOOMS as readonly number[]).includes(numeric) ? (numeric as CameraZoom) : fallback;
}

export function coerceCameraFilter(value: unknown, fallback: CameraFilter = 'original'): CameraFilter {
  if (isCameraFilter(value)) return value;
  if (typeof value !== 'string') return fallback;
  const key = value.trim().toLowerCase();
  const aliases: Record<string, CameraFilter> = {
    original: 'original', none: 'original', normal: 'original', raw: 'original', 原图: 'original', 原片: 'original', 无: 'original',
    warm: 'warm', sunny: 'warm', sunset: 'warm', 暖阳: 'warm', 暖色: 'warm', 温暖: 'warm',
    cool: 'cool', cold: 'cool', blue: 'cool', 清冷: 'cool', 冷色: 'cool',
    mono: 'mono', bw: 'mono', blackwhite: 'mono', grayscale: 'mono', 黑白: 'mono',
    film: 'film', retro: 'film', vintage: 'film', 胶片: 'film', 复古: 'film',
  };
  if (aliases[key]) return aliases[key];
  const byLabel = CAMERA_FILTERS.find(option => option.label === value.trim() || option.id === key);
  return byLabel ? byLabel.id : fallback;
}

export function coerceCameraLens(value: unknown, fallback: CameraLens = 'rear'): CameraLens {
  if (isCameraLens(value)) return value;
  if (typeof value !== 'string') return fallback;
  const key = value.trim().toLowerCase();
  const aliases: Record<string, CameraLens> = {
    rear: 'rear', back: 'rear', 后置: 'rear', 后摄: 'rear', 主摄: 'rear',
    front: 'front', selfie: 'front', 前置: 'front', 前摄: 'front', 自拍: 'front',
  };
  return aliases[key] ?? fallback;
}

export function coerceCameraFlash(value: unknown, fallback: CameraFlash = 'auto'): CameraFlash {
  if (isCameraFlash(value)) return value;
  if (typeof value !== 'string') return fallback;
  const key = value.trim().toLowerCase();
  const aliases: Record<string, CameraFlash> = {
    auto: 'auto', 自动: 'auto', on: 'on', 开: 'on', 打开: 'on', off: 'off', 关: 'off', 关闭: 'off',
  };
  return aliases[key] ?? fallback;
}

export function coerceCameraScene(value: unknown, fallback: CameraSceneId = DEFAULT_SCENE): CameraSceneId {
  if (isCameraSceneId(value)) return value;
  if (typeof value !== 'string') return fallback;
  const key = value.trim().toLowerCase();
  const aliases: Record<string, CameraSceneId> = {
    'campus-dusk': 'campus-dusk', campus: 'campus-dusk', dusk: 'campus-dusk', campusdusk: 'campus-dusk', 校园暮色: 'campus-dusk', 校园: 'campus-dusk', 暮色: 'campus-dusk',
    classroom: 'classroom', 教室: 'classroom', 课室: 'classroom',
    playground: 'playground', 操场: 'playground', 跑道: 'playground',
    library: 'library', 图书馆: 'library', 阅览室: 'library',
    rooftop: 'rooftop', 天台: 'rooftop', 天台夜色: 'rooftop', 屋顶: 'rooftop', 楼顶: 'rooftop',
  };
  return aliases[key] ?? fallback;
}

/** 场景元数据；未知 id 回退到带默认调色板的合成场景（不崩）。 */
export function getSceneMeta(sceneId: unknown): CameraScene {
  const found = CAMERA_SCENES.find(scene => scene.id === sceneId);
  if (found) return found;
  return { id: DEFAULT_SCENE, name: '校园暮色', subtitle: '', palette: { ...DEFAULT_PALETTE } };
}

/** 按文案 / 绘图 prompt 推断本地场景（旧相机 AI 的 image 描述优先）。 */
export function inferSceneFromText(input: unknown): CameraSceneId {
  const text = (typeof input === 'string' ? input : cleanPromptText(input)).toLowerCase();
  if (text === '') return DEFAULT_SCENE;
  const has = (words: string[]): boolean => words.some(word => text.includes(word));
  if (has(['天台', '屋顶', '楼顶', 'rooftop', 'roof ', '星空', '夜空', '月亮', '新月', 'moon', '城市夜景', '霓虹', 'city lights', 'city light', 'night sky'])) return 'rooftop';
  if (has(['图书馆', '阅览室', '书架', 'library', 'bookshelf', 'book shelf', '看书', '书页', '旧书', 'bookstore'])) return 'library';
  if (has(['操场', '跑道', '绿茵', '球场', 'playground', 'running track', 'track field', 'sports field', 'soccer', '足球', '篮球场', '体育馆', '体育课'])) return 'playground';
  if (has(['教室', '课桌', '黑板', '讲台', 'classroom', 'blackboard', 'school desk', '上课', '自习', '课间', '粉笔', '值日'])) return 'classroom';
  if (has(['校园', '教学楼', '晚霞', '暮色', '黄昏', '夕阳', '落日', '放学', '林荫', 'campus', 'sunset', 'dusk', 'twilight', '校门口', '学校', '街道', '街边', '路灯', '灯串', 'street', '路灯下', '平安夜'])) return 'campus-dusk';
  return DEFAULT_SCENE;
}

/** 给 SceneArt 用的 CSS filter 字符串；五种滤镜的视觉差异真实存在。 */
export function filterCss(filter: unknown): string {
  switch (coerceCameraFilter(filter, 'original')) {
    case 'warm':
      return 'saturate(1.22) sepia(0.24) brightness(1.07) contrast(1.03)';
    case 'cool':
      return 'saturate(0.9) hue-rotate(-14deg) brightness(1.04) contrast(1.08)';
    case 'mono':
      return 'grayscale(1) contrast(1.2) brightness(1.03)';
    case 'film':
      return 'sepia(0.34) saturate(0.84) contrast(1.12) brightness(0.96) hue-rotate(-6deg)';
    default:
      return 'none';
  }
}

/** 滤镜带来的叠加色 / 颗粒 / 暗角，SceneArt 用 CSS 叠在场景层之上。 */
export function filterTint(filter: unknown): { background: string; mix: string } | null {
  switch (coerceCameraFilter(filter, 'original')) {
    case 'warm':
      return { background: 'radial-gradient(120% 90% at 78% 22%, rgba(255,176,92,.42), rgba(255,122,64,.08) 55%, transparent 78%)', mix: 'screen' };
    case 'cool':
      return { background: 'linear-gradient(160deg, rgba(92,150,255,.34), rgba(72,210,240,.10) 55%, rgba(26,32,84,.28))', mix: 'soft-light' };
    case 'film':
      return { background: 'linear-gradient(160deg, rgba(255,196,120,.22), rgba(36,88,78,.30))', mix: 'soft-light' };
    default:
      return null;
  }
}

export function zoomScale(zoom: unknown): number {
  const valid = coerceCameraZoom(zoom, 1);
  return ZOOM_SCALES[valid];
}

export function zoomLabel(zoom: unknown): string {
  return coerceCameraZoom(zoom, 1) === 0.5 ? '0.5x' : `${coerceCameraZoom(zoom, 1)}x`;
}

export function modeLabel(mode: unknown): string {
  const id = coerceCameraMode(mode, 'photo');
  return CAMERA_MODES.find(option => option.id === id)?.label ?? '照片';
}

export function filterLabel(filter: unknown): string {
  const id = coerceCameraFilter(filter, 'original');
  return CAMERA_FILTERS.find(option => option.id === id)?.label ?? '原图';
}

export function lensLabel(lens: unknown): string {
  return coerceCameraLens(lens, 'rear') === 'front' ? '前置' : '后置';
}

export function flashLabel(flash: unknown): string {
  return CAMERA_FLASHES.find(option => option.id === coerceCameraFlash(flash, 'auto'))?.label ?? '自动';
}

export function filterOption(filter: unknown): CameraOption<CameraFilter> & { swatch: string } {
  return CAMERA_FILTERS.find(option => option.id === coerceCameraFilter(filter, 'original')) ?? CAMERA_FILTERS[0]!;
}

export function createCameraId(kind: 'photo' | 'video', now = Date.now()): string {
  let token = '';
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      token = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    }
  } catch {
    token = '';
  }
  if (token === '') token = `${Math.max(0, Math.floor(now)).toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `cam-${kind}-${token}`;
}

/** 视频时长（秒）：数字 / 「mm:ss」/ 数字字符串；非法回 fallback，夹在 1 秒–12 小时。 */
export function coerceDurationSeconds(value: unknown, fallback = 1): number {
  let seconds = NaN;
  if (typeof value === 'number' && Number.isFinite(value)) seconds = value;
  else if (typeof value === 'string') {
    const text = value.trim();
    const clock = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{1,2})$/.exec(text);
    if (clock) seconds = Number(clock[1] ?? 0) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
    else if (/^\d+(\.\d+)?$/.test(text)) seconds = Number(text);
  }
  if (!Number.isFinite(seconds)) return fallback;
  return Math.min(12 * 3600, Math.max(1, Math.round(seconds)));
}

/** 00:07 / 01:05 / 1:01:01 */
export function formatDuration(seconds: unknown): string {
  const numeric = typeof seconds === 'number' && Number.isFinite(seconds) ? seconds : Number(seconds);
  const total = Math.max(0, Math.floor(Number.isFinite(numeric) ? numeric : 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return hours > 0 ? `${hours}:${pad2(minutes)}:${pad2(secs)}` : `${pad2(minutes)}:${pad2(secs)}`;
}

/** 24 小时制 HH:MM（本地时区）。 */
export function formatClock(timestamp: unknown): string {
  const numeric = typeof timestamp === 'number' && Number.isFinite(timestamp) ? timestamp : Number(timestamp);
  const date = new Date(Number.isFinite(numeric) ? numeric : Date.now());
  if (Number.isNaN(date.getTime())) return '--:--';
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** 2026年12月24日 20:15（本地时区）。 */
export function formatDateTime(timestamp: unknown): string {
  const numeric = typeof timestamp === 'number' && Number.isFinite(timestamp) ? timestamp : Number(timestamp);
  const date = new Date(Number.isFinite(numeric) ? numeric : Date.now());
  if (Number.isNaN(date.getTime())) return '未知时间';
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${formatClock(date.getTime())}`;
}

export function formatShortDate(timestamp: unknown): string {
  const numeric = typeof timestamp === 'number' && Number.isFinite(timestamp) ? timestamp : Number(timestamp);
  const date = new Date(Number.isFinite(numeric) ? numeric : Date.now());
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getMonth() + 1}月${date.getDate()}日 ${formatClock(date.getTime())}`;
}

/** 相册里展示的时间：AI 旧字段 date/time 优先，否则用 createdAt。 */
export function formatMediaTime(media: Pick<CameraPhoto, 'createdAt' | 'dateLabel' | 'timeLabel'>): string {
  const dateLabel = cleanCameraText(media.dateLabel, 40);
  const timeLabel = cleanCameraText(media.timeLabel, 20);
  if (dateLabel && timeLabel) return `${dateLabel} ${timeLabel}`;
  if (dateLabel) return dateLabel;
  if (timeLabel) return timeLabel;
  return formatDateTime(media.createdAt);
}

export function formatMediaShortTime(media: Pick<CameraPhoto, 'createdAt' | 'dateLabel' | 'timeLabel'>): string {
  const timeLabel = cleanCameraText(media.timeLabel, 20);
  if (timeLabel) return timeLabel;
  return formatClock(media.createdAt);
}

/** 解析旧相机字段 date / time（YYYY年M月D日、YYYY-MM-DD、HH:MM…）为本地毫秒时间。 */
export function parseLegacyDateTime(dateValue: unknown, timeValue: unknown, fallback = Date.now()): number {
  if (typeof dateValue === 'number' && Number.isFinite(dateValue) && dateValue > 0) {
    return dateValue < 1e12 ? Math.round(dateValue * 1000) : Math.round(dateValue);
  }
  if (typeof dateValue !== 'string' || dateValue.trim() === '') return fallback;
  const match = /(\d{4})\s*[年\-/. ]\s*(\d{1,2})\s*[月\-/. ]\s*(\d{1,2})/.exec(dateValue.trim());
  if (!match) return fallback;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(year, month - 1, day);
  if (probe.getFullYear() !== year || probe.getMonth() !== month - 1 || probe.getDate() !== day) return fallback;
  let hours = 0;
  let minutes = 0;
  const timeSource = typeof timeValue === 'string' && timeValue.trim() !== '' ? timeValue : dateValue;
  const timeMatch = /(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(timeSource);
  if (timeMatch) {
    const h = Number(timeMatch[1]);
    const m = Number(timeMatch[2]);
    if (h >= 0 && h < 24 && m >= 0 && m < 60) {
      hours = h;
      minutes = m;
    }
  }
  return new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();
}

/** 从旧 prompt（对象/数组/字符串、中英文键）里抽取用于场景推断的短文本。 */
export function cleanPromptText(value: unknown, depth = 0): string {
  if (depth > 4 || value === null || value === undefined) return '';
  if (typeof value === 'string') return value.slice(0, 240);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) {
    return value.slice(0, 24).map(item => cleanPromptText(item, depth + 1)).filter(Boolean).join(' ').slice(0, 600);
  }
  if (isRecord(value)) {
    const parts: string[] = [];
    let count = 0;
    for (const [key, item] of Object.entries(value)) {
      if (count >= 30) break;
      count += 1;
      if (key === 'nsfw' || key === 'NSFW相关') continue;
      const text = cleanPromptText(item, depth + 1);
      if (text) parts.push(`${key} ${text}`);
    }
    return parts.join(' ').slice(0, 800);
  }
  return '';
}

function normalizeTimestamp(value: unknown, fallback: number): number {
  let numeric = NaN;
  if (typeof value === 'number') numeric = value;
  else if (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value.trim())) numeric = Number(value.trim());
  if (!Number.isFinite(numeric) || numeric <= 0) return fallback;
  return Math.round(numeric < 1e12 ? numeric * 1000 : numeric);
}

const HEX_COLOR = /^#[0-9a-fA-F]{3,8}$/;

function normalizePalette(raw: unknown, fallback: CameraPalette): CameraPalette {
  if (!isRecord(raw)) return { ...fallback };
  const pick = (key: keyof CameraPalette): string => {
    const value = raw[key];
    return typeof value === 'string' && HEX_COLOR.test(value.trim()) ? value.trim() : fallback[key];
  };
  return { skyTop: pick('skyTop'), skyBottom: pick('skyBottom'), accent: pick('accent'), glow: pick('glow'), ground: pick('ground') };
}

function normalizeSourceMeta(raw: unknown): CameraSourceMeta | undefined {
  if (!isRecord(raw)) return undefined;
  const chatId = cleanCameraText(raw.chatId, 120);
  const blockHash = cleanCameraText(raw.blockHash, 80);
  const floor = typeof raw.floor === 'number' && Number.isFinite(raw.floor) ? Math.trunc(raw.floor) : null;
  if (chatId === '' && blockHash === '' && floor === null) return undefined;
  return { chatId, floor, blockHash };
}

function normalizeRecording(raw: unknown): CameraRecording | null {
  if (!isRecord(raw)) return null;
  const startedAt = normalizeTimestamp(raw.startedAt, NaN);
  if (!Number.isFinite(startedAt)) return null;
  return { startedAt };
}

function normalizeRaw(raw: unknown): boolean {
  return raw === true || raw === 1 || raw === 'true' || raw === '1';
}

/** 归一化一个媒体条目；坏项（非对象、无配文、kind 不符）返回 null。 */
function normalizeMedia(raw: unknown, kind: CameraMediaKind, now: number, seen: Set<string>): CameraMedia | null {
  if (!isRecord(raw)) return null;
  const rawKind = raw.kind;
  if (rawKind !== undefined && rawKind !== null && rawKind !== kind) return null;

  const textKeys = kind === 'video' ? ['caption', 'image', 'description', 'desc', 'content', 'text', 'title'] : ['caption', 'image', 'description', 'desc', 'content', 'text', 'title'];
  let caption = '';
  for (const key of textKeys) {
    caption = cleanCameraText(raw[key], CAMERA_CAPTION_MAX);
    if (caption) break;
  }
  if (!caption) return null;

  const mode = kind === 'video' ? 'video' : coerceCameraMode(raw.mode, 'photo');
  const zoom = coerceCameraZoom(raw.zoom, 1);
  const filter = coerceCameraFilter(raw.filter, 'original');
  const lens = coerceCameraLens(raw.lens, 'rear');
  const sceneInput = raw.scene;
  const inferred = typeof sceneInput === 'string' && isCameraSceneId(sceneInput)
    ? sceneInput
    : inferSceneFromText(`${caption} ${typeof raw.prompt === 'string' ? raw.prompt : cleanPromptText(raw.prompt)}`);
  const scene = coerceCameraScene(inferred, DEFAULT_SCENE);
  const sceneMeta = getSceneMeta(scene);
  const palette = normalizePalette(raw.palette, sceneMeta.palette);
  const createdAt = normalizeTimestamp(raw.createdAt, now);

  let id = cleanCameraText(raw.id, 96);
  if (id === '' || seen.has(id)) id = createCameraId(kind, createdAt);
  seen.add(id);

  let source: CameraSource = raw.source === 'ai' ? 'ai' : 'shutter';
  let sourceMeta = normalizeSourceMeta(raw.sourceMeta);
  if (isRecord(raw.source)) {
    source = 'ai';
    if (!sourceMeta) {
      sourceMeta = normalizeSourceMeta({ chatId: raw.source.chatId, floor: raw.source.floor, blockHash: raw.source.blockHash });
    }
  }

  const dateLabel = cleanCameraText(raw.dateLabel, 40);
  const timeLabel = cleanCameraText(raw.timeLabel, 20);

  const base: CameraMediaBase = {
    id,
    mode,
    zoom,
    filter,
    lens,
    caption,
    createdAt,
    scene: sceneMeta.id,
    sceneName: sceneMeta.name,
    palette,
    raw: normalizeRaw(raw.raw),
    source,
    ...(dateLabel ? { dateLabel } : {}),
    ...(timeLabel ? { timeLabel } : {}),
    ...(sourceMeta ? { sourceMeta } : {}),
  };

  if (kind === 'video') {
    return { ...base, kind: 'video', durationSeconds: coerceDurationSeconds(raw.durationSeconds ?? raw.duration, 1) };
  }
  return { ...base, kind: 'photo' };
}

function normalizeMediaList(raw: unknown, kind: CameraMediaKind, now: number, seen: Set<string>, limit: number): CameraMedia[] {
  if (!Array.isArray(raw)) return [];
  const out: CameraMedia[] = [];
  for (const item of raw) {
    if (out.length >= limit) break;
    const media = normalizeMedia(item, kind, now, seen);
    if (media) out.push(media);
  }
  out.sort((left, right) => right.createdAt - left.createdAt);
  return out;
}

export function createDefaultSettings(): CameraSettings {
  return { mode: 'photo', zoom: 1, filter: 'original', lens: 'rear', flash: 'auto', raw: false, scene: DEFAULT_LENS_SCENE.rear, recording: null };
}

/** 首次打开的默认状态：空相册 + 可用默认设置（不造假数据）。 */
export function createInitialCameraState(now = Date.now()): CameraState {
  const safeNow = Number.isFinite(now) && now > 0 ? Math.round(now) : Date.now();
  return {
    schemaVersion: 1,
    photos: [],
    videos: [],
    settings: createDefaultSettings(),
    albumOpen: false,
    editingId: null,
    albumView: 'grid',
    appliedHashes: [],
    createdAt: safeNow,
    updatedAt: safeNow,
  };
}

/**
 * 把任意原始 / 损坏 / 旧版状态归一化成可用 CameraState。绝不抛错。
 * 幂等：normalize(normalize(x)) 与 normalize(x) 深相等（缺失 id 的条目会在首次补齐）。
 */
export function normalizeCameraState(raw: unknown, now = Date.now()): CameraState {
  const safeNow = Number.isFinite(now) && now > 0 ? Math.round(now) : Date.now();
  const base = createInitialCameraState(safeNow);
  if (!isRecord(raw)) return base;

  const sourceSettings = isRecord(raw.settings) ? raw.settings : {};
  const lens = coerceCameraLens(sourceSettings.lens, 'rear');
  let mode = coerceCameraMode(sourceSettings.mode, 'photo');
  const scene = coerceCameraScene(sourceSettings.scene, DEFAULT_LENS_SCENE[lens]);
  const zoom = coerceCameraZoom(sourceSettings.zoom, 1);
  const filter = coerceCameraFilter(sourceSettings.filter, 'original');
  const flash = coerceCameraFlash(sourceSettings.flash, 'auto');
  const rawOn = normalizeRaw(sourceSettings.raw);
  let recording = normalizeRecording(raw.recording) ?? normalizeRecording(sourceSettings.recording);
  // 录制中一定是视频模式：坏数据里若 mode 丢失，以可恢复录制为先。
  if (recording) mode = 'video';

  const seen = new Set<string>();
  const photoSource = Array.isArray(raw.photos) ? raw.photos : Array.isArray(raw.gallery) ? raw.gallery : [];
  const photos = normalizeMediaList(photoSource, 'photo', safeNow, seen, CAMERA_PHOTO_LIMIT) as CameraPhoto[];
  const videos = normalizeMediaList(raw.videos, 'video', safeNow, seen, CAMERA_VIDEO_LIMIT) as CameraVideo[];

  let editingId = cleanCameraText(raw.editingId, 96) || null;
  if (editingId && !photos.some(item => item.id === editingId) && !videos.some(item => item.id === editingId)) editingId = null;
  let albumOpen = raw.albumOpen === true;
  if (!albumOpen) editingId = null;

  const albumView: CameraAlbumView = raw.albumView === 'list' ? 'list' : 'grid';

  const appliedHashes: string[] = [];
  if (Array.isArray(raw.appliedHashes)) {
    for (const item of raw.appliedHashes) {
      if (typeof item !== 'string') continue;
      const hash = cleanCameraText(item, 96);
      if (hash && !appliedHashes.includes(hash)) appliedHashes.push(hash);
    }
  }
  const createdAt = normalizeTimestamp(raw.createdAt, safeNow);

  return {
    schemaVersion: 1,
    photos,
    videos,
    settings: { mode, zoom, filter, lens, flash, raw: rawOn, scene, recording },
    albumOpen,
    editingId,
    albumView,
    appliedHashes: appliedHashes.slice(-CAMERA_APPLIED_HASH_LIMIT),
    createdAt,
    updatedAt: normalizeTimestamp(raw.updatedAt, createdAt),
  };
}

function withUpdate(base: CameraState, now: number, patch: Partial<CameraState>): CameraState {
  const safeNow = Number.isFinite(now) && now > 0 ? Math.round(now) : Date.now();
  return normalizeCameraState({ ...base, ...patch, updatedAt: safeNow }, safeNow);
}

function searchMedia(base: CameraState, id: string): { kind: CameraMediaKind; index: number } | null {
  const photoIndex = base.photos.findIndex(item => item.id === id);
  if (photoIndex >= 0) return { kind: 'photo', index: photoIndex };
  const videoIndex = base.videos.findIndex(item => item.id === id);
  if (videoIndex >= 0) return { kind: 'video', index: videoIndex };
  return null;
}

/** 相册（照片 + 视频）按拍摄 / 创建时间倒序合并。 */
export function listAlbumItems(moduleState: unknown): CameraMedia[] {
  const state = normalizeCameraState(moduleState);
  return [...state.photos, ...state.videos].sort((left, right) => right.createdAt - left.createdAt);
}

export function albumCounts(moduleState: unknown): { photos: number; videos: number; total: number } {
  const state = normalizeCameraState(moduleState);
  return { photos: state.photos.length, videos: state.videos.length, total: state.photos.length + state.videos.length };
}

export function getLatestMedia(moduleState: unknown): CameraMedia | null {
  return listAlbumItems(moduleState)[0] ?? null;
}

export function getMediaById(moduleState: unknown, id: string): CameraMedia | null {
  const items = listAlbumItems(moduleState);
  return items.find(item => item.id === id) ?? null;
}

export function isVideoMode(mode: unknown): boolean {
  return coerceCameraMode(mode, 'photo') === 'video';
}

export function isRecording(moduleState: unknown): boolean {
  return normalizeCameraState(moduleState).settings.recording !== null;
}

/** 正在录制时已经过秒数（向下取整）。 */
export function recordingElapsedSeconds(recording: CameraRecording | null | undefined, now = Date.now()): number {
  if (!recording || !Number.isFinite(recording.startedAt) || !Number.isFinite(now)) return 0;
  const ms = now - recording.startedAt;
  return ms > 0 ? Math.floor(ms / 1000) : 0;
}

export function recordingElapsedLabel(recording: CameraRecording | null | undefined, now = Date.now()): string {
  return formatDuration(recordingElapsedSeconds(recording, now));
}

/** 当前设置下拍一张照片的默认配文。 */
export function defaultPhotoCaption(scene: CameraScene, zoom: CameraZoom, filter: CameraFilter, now: number): string {
  return `${scene.name} · ${zoomLabel(zoom)} · ${filterLabel(filter)} · ${formatClock(now)}`;
}

export function defaultVideoCaption(scene: CameraScene, durationSeconds: number): string {
  return `${scene.name} · ${formatDuration(durationSeconds)} 小视频`;
}

// ---------- 设置动作 ----------

export function setCameraMode(moduleState: unknown, mode: CameraMode, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!isCameraMode(mode)) return base;
  let working: CameraState = base;
  // 录制中切换到非视频模式：先停止并保存当前片段，再切模式。
  if (working.settings.recording && mode !== 'video') working = finalizeRecording(working, now);
  if (working.settings.mode === mode) return withUpdate(working, now, {});
  return withUpdate(working, now, { settings: { ...working.settings, mode } });
}

export function setCameraZoom(moduleState: unknown, zoom: CameraZoom, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!isCameraZoom(zoom)) return base;
  if (base.settings.zoom === zoom) return base;
  return withUpdate(base, now, { settings: { ...base.settings, zoom } });
}

export function setCameraFilter(moduleState: unknown, filter: CameraFilter, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!isCameraFilter(filter)) return base;
  if (base.settings.filter === filter) return base;
  return withUpdate(base, now, { settings: { ...base.settings, filter } });
}

export function cycleCameraFilter(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const index = CAMERA_FILTERS.findIndex(option => option.id === base.settings.filter);
  const next = CAMERA_FILTERS[(index + 1) % CAMERA_FILTERS.length]!;
  return withUpdate(base, now, { settings: { ...base.settings, filter: next.id } });
}

export function cycleCameraFlash(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const index = CAMERA_FLASHES.findIndex(option => option.id === base.settings.flash);
  const next = CAMERA_FLASHES[(index + 1) % CAMERA_FLASHES.length]!;
  return withUpdate(base, now, { settings: { ...base.settings, flash: next.id } });
}

export function toggleCameraRaw(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  return withUpdate(base, now, { settings: { ...base.settings, raw: !base.settings.raw } });
}

export function setCameraLens(moduleState: unknown, lens: CameraLens, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!isCameraLens(lens) || base.settings.lens === lens) return base;
  // 换镜头同时换到该镜头的默认场景（前置为镜像的教室自拍）。
  return withUpdate(base, now, { settings: { ...base.settings, lens, scene: DEFAULT_LENS_SCENE[lens] } });
}

export function toggleCameraLens(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  return setCameraLens(base, base.settings.lens === 'rear' ? 'front' : 'rear', now);
}

export function setCameraScene(moduleState: unknown, scene: CameraSceneId, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!isCameraSceneId(scene)) return base;
  if (base.settings.scene === scene) return base;
  return withUpdate(base, now, { settings: { ...base.settings, scene } });
}

export function cycleCameraScene(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const index = CAMERA_SCENES.findIndex(scene => scene.id === base.settings.scene);
  const next = CAMERA_SCENES[(index + 1) % CAMERA_SCENES.length]!;
  return withUpdate(base, now, { settings: { ...base.settings, scene: next.id } });
}

// ---------- 快门 / 录制 ----------

/** 直接拍一张照片（不检查模式；UI 通常走 pressCameraShutter）。 */
export function takePhoto(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const settings = base.settings;
  const sceneMeta = getSceneMeta(settings.scene);
  const photo: CameraPhoto = {
    id: createCameraId('photo', now),
    kind: 'photo',
    mode: settings.mode,
    zoom: settings.zoom,
    filter: settings.filter,
    lens: settings.lens,
    caption: defaultPhotoCaption(sceneMeta, settings.zoom, settings.filter, now),
    createdAt: now,
    scene: sceneMeta.id,
    sceneName: sceneMeta.name,
    palette: { ...sceneMeta.palette },
    raw: settings.raw,
    source: 'shutter',
  };
  return withUpdate(base, now, { photos: [photo, ...base.photos] });
}

export function startRecording(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (base.settings.mode !== 'video' || base.settings.recording) return base;
  return withUpdate(base, now, { settings: { ...base.settings, recording: { startedAt: now } } });
}

function finalizeRecording(base: CameraState, now: number): CameraState {
  const recording = base.settings.recording;
  if (!recording) return base;
  const settings = base.settings;
  const sceneMeta = getSceneMeta(settings.scene);
  const durationSeconds = Math.max(1, Math.round(Math.max(0, now - recording.startedAt) / 1000));
  const video: CameraVideo = {
    id: createCameraId('video', now),
    kind: 'video',
    mode: 'video',
    zoom: settings.zoom,
    filter: settings.filter,
    lens: settings.lens,
    caption: defaultVideoCaption(sceneMeta, durationSeconds),
    createdAt: recording.startedAt,
    scene: sceneMeta.id,
    sceneName: sceneMeta.name,
    palette: { ...sceneMeta.palette },
    raw: settings.raw,
    source: 'shutter',
    durationSeconds,
  };
  return withUpdate(base, now, { videos: [video, ...base.videos], settings: { ...settings, recording: null } });
}

/** 停止录制并生成视频记录；未在录制时原样返回。 */
export function stopRecording(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  return finalizeRecording(base, now);
}

export interface CameraShutterResult {
  state: CameraState;
  action: 'photo' | 'video-start' | 'video-stop' | 'none';
  mediaId: string | null;
}

/** 快门统一入口：非视频模式拍照；视频模式第一次开始计时、第二次停止并保存。 */
export function pressCameraShutter(moduleState: unknown, now = Date.now()): CameraShutterResult {
  const base = normalizeCameraState(moduleState, now);
  if (base.settings.mode !== 'video') {
    const next = takePhoto(base, now);
    return { state: next, action: 'photo', mediaId: next.photos[0]?.id ?? null };
  }
  if (base.settings.recording) {
    const next = finalizeRecording(base, now);
    return { state: next, action: 'video-stop', mediaId: next.videos[0]?.id ?? null };
  }
  const next = startRecording(base, now);
  return { state: next, action: 'video-start', mediaId: null };
}

// ---------- 相册动作 ----------

/** 打开相册；若正在录制，会先停止并保存当前视频。 */
export function openAlbum(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (base.albumOpen) return base;
  const working = base.settings.recording ? finalizeRecording(base, now) : base;
  return withUpdate(working, now, { albumOpen: true, editingId: null });
}

/** 关闭相册并回到相机取景（同时退出详情）。 */
export function closeAlbum(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!base.albumOpen && base.editingId === null) return base;
  return withUpdate(base, now, { albumOpen: false, editingId: null });
}

/** 打开相册某条照片 / 视频的详情（可编辑配文、删除）。 */
export function openAlbumItem(moduleState: unknown, id: string, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!searchMedia(base, id)) return base;
  if (base.albumOpen && base.editingId === id) return base;
  return withUpdate(base, now, { albumOpen: true, editingId: id });
}

/** 从详情返回相册网格 / 列表（不关闭相册）。 */
export function closeAlbumDetail(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (base.editingId === null) return base;
  return withUpdate(base, now, { editingId: null });
}

/** 在详情里切换上一条 / 下一条（delta = ±1，循环）。 */
export function selectAdjacentMedia(moduleState: unknown, delta: number, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (!base.editingId) return base;
  const items = listAlbumItems(base);
  if (items.length <= 1) return base;
  const index = items.findIndex(item => item.id === base.editingId);
  if (index < 0) return base;
  const step = delta >= 0 ? 1 : -1;
  const next = items[(index + step + items.length) % items.length]!;
  if (next.id === base.editingId) return base;
  return withUpdate(base, now, { editingId: next.id });
}

export function setCameraAlbumView(moduleState: unknown, view: CameraAlbumView, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const nextView: CameraAlbumView = view === 'list' ? 'list' : 'grid';
  if (base.albumView === nextView) return base;
  return withUpdate(base, now, { albumView: nextView });
}

/** 修改配文。空内容回退为「未命名照片 / 未命名视频」，不会把记录变成坏数据。 */
export function setMediaCaption(moduleState: unknown, id: string, caption: string, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const found = searchMedia(base, id);
  if (!found) return base;
  const list = found.kind === 'photo' ? base.photos : base.videos;
  const current = list[found.index]!;
  const fallbackCaption = found.kind === 'video' ? '未命名视频' : '未命名照片';
  const nextCaption = cleanCameraText(caption, CAMERA_CAPTION_MAX) || fallbackCaption;
  if (nextCaption === current.caption) return base;
  if (found.kind === 'photo') {
    const photos = base.photos.slice();
    const edited = { ...current, caption: nextCaption } as CameraPhoto;
    // 用户本地改过配文 → pin：删掉 AI 来源标记，之后同楼层重新生成不再撤销 / 覆盖这张照片。
    if (edited.source === 'ai' && edited.sourceMeta) delete edited.sourceMeta;
    photos[found.index] = edited;
    return withUpdate(base, now, { photos });
  }
  const videos = base.videos.slice();
  const editedVideo = { ...(current as CameraVideo), caption: nextCaption };
  if (editedVideo.source === 'ai' && editedVideo.sourceMeta) delete editedVideo.sourceMeta;
  videos[found.index] = editedVideo;
  return withUpdate(base, now, { videos });
}

/** 删除一条照片 / 视频（调用方负责先做应用内二次确认）。 */
export function deleteMedia(moduleState: unknown, id: string, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  const found = searchMedia(base, id);
  if (!found) return base;
  const patch: Partial<CameraState> = found.kind === 'photo'
    ? { photos: base.photos.filter(item => item.id !== id) }
    : { videos: base.videos.filter(item => item.id !== id) };
  if (base.editingId === id) patch.editingId = null;
  return withUpdate(base, now, patch);
}

/** 清空相册（照片 + 视频）；保留相册打开状态、设置与已消费的 AI 指纹。 */
export function clearAlbum(moduleState: unknown, now = Date.now()): CameraState {
  const base = normalizeCameraState(moduleState, now);
  if (base.photos.length === 0 && base.videos.length === 0 && base.editingId === null) return base;
  return withUpdate(base, now, { photos: [], videos: [], editingId: null });
}
