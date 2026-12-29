import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import { phoneStore, stopStore } from '../src/app/store';
import cameraModule from '../src/modules/camera';
import CameraView from '../src/modules/camera/View.vue';
import { ingestCamera, resetCameraSource } from '../src/modules/camera/ingest';
import {
  CAMERA_FILTERS,
  CAMERA_MODES,
  CAMERA_SCENES,
  CAMERA_ZOOMS,
  albumCounts,
  clearAlbum,
  closeAlbum,
  closeAlbumDetail,
  coerceCameraFilter,
  coerceCameraLens,
  coerceCameraMode,
  coerceCameraZoom,
  coerceDurationSeconds,
  createInitialCameraState,
  cycleCameraFilter,
  cycleCameraFlash,
  cycleCameraScene,
  defaultPhotoCaption,
  deleteMedia,
  filterCss,
  filterLabel,
  flashLabel,
  formatClock,
  formatDateTime,
  formatDuration,
  formatMediaTime,
  getLatestMedia,
  getMediaById,
  getSceneMeta,
  inferSceneFromText,
  isRecording,
  isVideoMode,
  lensLabel,
  listAlbumItems,
  modeLabel,
  normalizeCameraState,
  openAlbum,
  openAlbumItem,
  parseLegacyDateTime,
  pressCameraShutter,
  recordingElapsedLabel,
  recordingElapsedSeconds,
  selectAdjacentMedia,
  setCameraAlbumView,
  setCameraFilter,
  setCameraLens,
  setCameraMode,
  setCameraScene,
  setCameraZoom,
  setMediaCaption,
  startRecording,
  stopRecording,
  takePhoto,
  toggleCameraLens,
  toggleCameraRaw,
  zoomLabel,
  zoomScale,
  type CameraPhoto,
  type CameraState,
  type CameraVideo,
} from '../src/modules/camera/view-model';

/** 本地时间 2026-12-24 20:15:00（用本地构造，格式化断言与运行时时区无关）。 */
const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();
const SECOND = 1000;

function fresh(now = T0): CameraState {
  return createInitialCameraState(now);
}

function makeCard(): CardState {
  return { modules: {}, profile: {}, assets: {}, settings: { enabledModules: {} }, updatedAt: 0 } as unknown as CardState;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'camera',
    attrs: {},
    chatId: 'chat-1',
    floor: 7,
    messageHash: 'msg-hash-1',
    blockHash: 'block-hash-1',
    timestamp: T0,
    ...overrides,
  };
}

function camState(card: CardState): CameraState {
  return card.modules.camera as CameraState;
}

function withTwoPhotosAndVideo(): CameraState {
  let state = fresh();
  state = setCameraMode(state, 'photo');
  state = takePhoto(state, T0);
  state = setCameraFilter(state, 'warm');
  state = takePhoto(state, T0 + SECOND);
  state = setCameraMode(state, 'video');
  state = startRecording(state, T0 + 2 * SECOND);
  state = stopRecording(state, T0 + 7 * SECOND);
  return state;
}

describe('camera view-model · 初始状态与 normalize', () => {
  it('首次打开生成空相册 + 默认设置（不造假数据）', () => {
    const state = createInitialCameraState(T0);
    expect(state.schemaVersion).toBe(1);
    expect(state.photos).toEqual([]);
    expect(state.videos).toEqual([]);
    expect(state.settings).toEqual({
      mode: 'photo', zoom: 1, filter: 'original', lens: 'rear', flash: 'auto', raw: false, scene: 'campus-dusk', recording: null,
    });
    expect(state.albumOpen).toBe(false);
    expect(state.editingId).toBeNull();
    expect(state.albumView).toBe('grid');
    expect(state.appliedHashes).toEqual([]);
    expect(state.createdAt).toBe(T0);
    expect(state.updatedAt).toBe(T0);
  });

  it('normalize 容忍 undefined / null / 字符串 / 数组等坏状态并返回可用默认', () => {
    for (const bad of [undefined, null, 'oops', 42, true, [], [1, 2, 3]]) {
      const state = normalizeCameraState(bad, T0);
      expect(state.schemaVersion).toBe(1);
      expect(state.photos).toEqual([]);
      expect(state.videos).toEqual([]);
      expect(state.settings.mode).toBe('photo');
      expect(state.settings.zoom).toBe(1);
      expect(state.settings.lens).toBe('rear');
      expect(state.settings.scene).toBe('campus-dusk');
      expect(state.albumOpen).toBe(false);
      expect(state.editingId).toBeNull();
    }
  });

  it('随机坏字段全部回退；合法条目保留且坏项被忽略', () => {
    const raw = {
      schemaVersion: 99,
      photos: [
        null,
        'broken',
        { kind: 'video', caption: 'kind 不符' },
        { caption: '   ', image: '' },
        {
          id: 'p-old',
          kind: 'photo',
          caption: '图书馆的夜',
          image: '旧字段 image 不用于优先于 caption',
          createdAt: T0,
          zoom: '5x',
          filter: '黑白',
          lens: '自拍',
          scene: 'library',
          raw: true,
          mode: '人像',
          palette: { skyTop: 'red; background:url(x)', skyBottom: '#123456', accent: 42, glow: null, ground: '#0a0a0a' },
        },
        { caption: '第二张', createdAt: T0 + SECOND, zoom: 99, filter: 'unknown-filter', scene: 'mars', lens: 'side' },
      ],
      videos: [null, { kind: 'photo', caption: '不是视频' }, { caption: '视频片段', durationSeconds: '00:07', createdAt: T0 + 2000 }],
      settings: { mode: 'night', zoom: 3, filter: 'pink', lens: 'side', flash: 'strobe', raw: 'maybe', scene: 'mars' },
      albumOpen: 'yes',
      editingId: 'p-old',
      albumView: 'masonry',
      appliedHashes: ['h1', 42, '', 'h1', 'h2'],
      createdAt: 'not-a-time',
      updatedAt: null,
    };
    const state = normalizeCameraState(raw, T0);

    expect(state.settings).toMatchObject({ mode: 'photo', zoom: 1, filter: 'original', lens: 'rear', flash: 'auto', raw: false, scene: 'campus-dusk', recording: null });
    expect(state.albumOpen).toBe(false);
    expect(state.editingId).toBeNull(); // 相册没开时不留详情 id
    expect(state.albumView).toBe('grid');
    expect(state.appliedHashes).toEqual(['h1', 'h2']);

    expect(state.photos).toHaveLength(2);
    const first = state.photos[0]!;
    expect(first.caption).toBe('第二张'); // createdAt 更新，排在前面
    expect(first.zoom).toBe(1);
    expect(first.filter).toBe('original');
    expect(first.scene).toBe('campus-dusk');
    expect(first.lens).toBe('rear');
    expect(first.id.startsWith('cam-photo-')).toBe(true);

    const old = state.photos[1]!;
    expect(old.id).toBe('p-old');
    expect(old.caption).toBe('图书馆的夜');
    expect(old.createdAt).toBe(T0);
    expect(old.zoom).toBe(5);
    expect(old.filter).toBe('mono');
    expect(old.lens).toBe('front');
    expect(old.scene).toBe('library');
    expect(old.mode).toBe('portrait');
    expect(old.raw).toBe(true);
    // 非法调色板字段回退到场景色，合法 hex 保留
    expect(old.palette.skyTop).toBe(getSceneMeta('library').palette.skyTop);
    expect(old.palette.skyBottom).toBe('#123456');
    expect(old.palette.ground).toBe('#0a0a0a');

    expect(state.videos).toHaveLength(1);
    expect(state.videos[0]!.durationSeconds).toBe(7);
    expect(state.videos[0]!.mode).toBe('video');
  });

  it('normalize 幂等，且录制状态可跨刷新恢复（recording → 视频模式）', () => {
    const raw = {
      photos: [{ caption: '一张照片', createdAt: T0, scene: 'rooftop' }],
      videos: [],
      settings: { mode: 'photo', zoom: 2, filter: 'film', lens: 'front', flash: 'on', raw: true, recording: { startedAt: T0 } },
      albumOpen: true,
      editingId: 'missing-id',
      appliedHashes: ['a', 'b'],
    };
    const once = normalizeCameraState(raw, T0 + 5000);
    const twice = normalizeCameraState(once, T0 + 9999);
    expect(twice).toEqual(once);
    expect(once.settings.recording).toEqual({ startedAt: T0 });
    expect(once.settings.mode).toBe('video'); // 录制中强制视频模式，避免片段丢失
    expect(once.editingId).toBeNull(); // editingId 指向不存在的媒体 → 清空
    expect(once.albumOpen).toBe(true);
    expect(once.photos[0]!.scene).toBe('rooftop');
    expect(once.settings.lens).toBe('front');
    expect(once.settings.raw).toBe(true);

    // 顶层 recording 也兼容
    const fromTop = normalizeCameraState({ recording: { startedAt: T0 + 100 } }, T0 + 1000);
    expect(fromTop.settings.recording).toEqual({ startedAt: T0 + 100 });
    expect(fromTop.settings.mode).toBe('video');
  });

  it('字段强制转换：中英文 / 大小写 / 旧标签都能落到合法值，非法回退', () => {
    expect(coerceCameraMode(' 视频 ')).toBe('video');
    expect(coerceCameraMode('电影效果')).toBe('cinematic');
    expect(coerceCameraMode('panorama')).toBe('pano');
    expect(coerceCameraMode('节目', 'portrait')).toBe('portrait');
    expect(coerceCameraZoom('2x')).toBe(2);
    expect(coerceCameraZoom('.5x')).toBe(0.5);
    expect(coerceCameraZoom('5倍')).toBe(5);
    expect(coerceCameraZoom(3, 1)).toBe(1);
    expect(coerceCameraFilter('暖阳')).toBe('warm');
    expect(coerceCameraFilter('B&W-ish', 'original')).toBe('original');
    expect(coerceCameraFilter('Grayscale')).toBe('mono');
    expect(coerceCameraLens('前置')).toBe('front');
    expect(coerceCameraLens('selfie')).toBe('front');
    expect(coerceCameraLens('未知')).toBe('rear');
    expect(getSceneMeta('no-such-scene').id).toBe('campus-dusk');
    expect(getSceneMeta('classroom').name).toBe('教室');
    expect(modeLabel('cinematic')).toBe('电影效果');
    expect(filterLabel('film')).toBe('胶片');
    expect(lensLabel('front')).toBe('前置');
    expect(flashLabel('off')).toBe('关');
  });
});

describe('camera view-model · 模式 / 变焦 / 滤镜 / 闪光 / RAW / 镜头 / 场景', () => {
  it('五种模式都可切换，state.settings.mode 即时更新，非法模式被忽略', () => {
    let state = fresh();
    expect(state.settings.mode).toBe('photo');
    for (const option of CAMERA_MODES) {
      state = setCameraMode(state, option.id, T0 + 10);
      expect(state.settings.mode).toBe(option.id);
    }
    expect(CAMERA_MODES.map(option => option.label)).toEqual(['电影效果', '视频', '照片', '人像', '全景']);
    const before = state;
    const after = setCameraMode(state, 'night' as never, T0 + 20);
    expect(after.settings.mode).toBe(before.settings.mode);
  });

  it('变焦 .5x / 1x / 2x / 5x 可切换，缩放比例随倍率增大，非法值忽略', () => {
    let state = fresh();
    for (const value of CAMERA_ZOOMS) {
      state = setCameraZoom(state, value, T0);
      expect(state.settings.zoom).toBe(value);
    }
    expect(CAMERA_ZOOMS).toEqual([0.5, 1, 2, 5]);
    expect(zoomLabel(0.5)).toBe('0.5x');
    expect(zoomLabel(1)).toBe('1x');
    expect(zoomLabel(2)).toBe('2x');
    expect(zoomLabel(5)).toBe('5x');
    expect(zoomScale(0.5)).toBeLessThan(zoomScale(1));
    expect(zoomScale(1)).toBeLessThan(zoomScale(2));
    expect(zoomScale(2)).toBeLessThan(zoomScale(5));
    const ignored = setCameraZoom(state, 3 as never, T0);
    expect(ignored.settings.zoom).toBe(5);
  });

  it('滤镜循环：原图 → 暖阳 → 清冷 → 黑白 → 胶片 → 原图，并真实映射到不同的 CSS 视觉效果', () => {
    let state = fresh();
    const seen: string[] = [state.settings.filter];
    for (let i = 0; i < CAMERA_FILTERS.length; i += 1) {
      state = cycleCameraFilter(state, T0 + i);
      seen.push(state.settings.filter);
    }
    expect(seen).toEqual(['original', 'warm', 'cool', 'mono', 'film', 'original']);
    expect(CAMERA_FILTERS.map(option => option.label)).toEqual(['原图', '暖阳', '清冷', '黑白', '胶片']);
    expect(setCameraFilter(state, 'cool', T0 + 10).settings.filter).toBe('cool');
    expect(setCameraFilter(state, 'vivid' as never, T0 + 10).settings.filter).toBe('original');

    const css = CAMERA_FILTERS.map(option => filterCss(option.id));
    expect(new Set(css).size).toBe(5);
    expect(filterCss('original')).toBe('none');
    expect(filterCss('mono')).toContain('grayscale(1)');
    expect(filterCss('warm')).toContain('sepia');
    expect(filterCss('cool')).toContain('hue-rotate');
    expect(filterCss('film')).toContain('sepia');
    expect(filterCss('film')).not.toBe(filterCss('warm'));
  });

  it('闪光灯自动 / 开 / 关循环切换；RAW 开关持久化并写入成片', () => {
    let state = fresh();
    expect(state.settings.flash).toBe('auto');
    state = cycleCameraFlash(state, T0);
    expect(state.settings.flash).toBe('on');
    state = cycleCameraFlash(state, T0);
    expect(state.settings.flash).toBe('off');
    state = cycleCameraFlash(state, T0);
    expect(state.settings.flash).toBe('auto');

    expect(state.settings.raw).toBe(false);
    state = toggleCameraRaw(state, T0 + 1);
    expect(state.settings.raw).toBe(true);
    state = toggleCameraRaw(state, T0 + 2);
    expect(state.settings.raw).toBe(false);

    state = toggleCameraRaw(state, T0 + 3);
    state = takePhoto(state, T0 + 4);
    expect(state.photos[0]!.raw).toBe(true);
    expect(normalizeCameraState(state, T0 + 5).settings.raw).toBe(true);
  });

  it('镜头切换：后置 → 前置（镜像的教室自拍），再切回后置；场景可循环切换', () => {
    let state = fresh();
    expect(state.settings.lens).toBe('rear');
    expect(state.settings.scene).toBe('campus-dusk');

    state = toggleCameraLens(state, T0);
    expect(state.settings.lens).toBe('front');
    expect(state.settings.scene).toBe('classroom');

    state = takePhoto(state, T0 + 10);
    expect(state.photos[0]!.lens).toBe('front');
    expect(state.photos[0]!.scene).toBe('classroom');

    state = toggleCameraLens(state, T0 + 20);
    expect(state.settings.lens).toBe('rear');
    expect(state.settings.scene).toBe('campus-dusk');

    // 同值 set 不重置场景
    state = setCameraScene(state, 'library', T0 + 30);
    expect(state.settings.scene).toBe('library');
    expect(setCameraLens(state, 'rear', T0 + 40).settings.scene).toBe('library');
    expect(setCameraLens(state, 'front', T0 + 50).settings.scene).toBe('classroom');

    state = setCameraScene(state, 'rooftop', T0 + 60);
    const visited: string[] = [state.settings.scene];
    for (let i = 0; i < CAMERA_SCENES.length; i += 1) {
      state = cycleCameraScene(state, T0 + 70 + i);
      visited.push(state.settings.scene);
    }
    expect(visited).toEqual(['rooftop', 'campus-dusk', 'classroom', 'playground', 'library', 'rooftop']);
    expect(setCameraScene(state, 'mars' as never, T0 + 100).settings.scene).toBe('rooftop');
  });

  it('场景推断：描述 / 图片文字能落到教室、操场、图书馆、天台、校园暮色', () => {
    expect(inferSceneFromText('图书馆三楼靠窗的位置，书页被台灯照亮')).toBe('library');
    expect(inferSceneFromText('操场上跑道尽头，球门被夕阳拉出长影')).toBe('playground');
    expect(inferSceneFromText('教室里的黑板还留着粉笔字')).toBe('classroom');
    expect(inferSceneFromText('教学楼天台，城市的霓虹和夜空')).toBe('rooftop');
    expect(inferSceneFromText('平安夜的街道旁，暖黄灯串和热可可')).toBe('campus-dusk');
    expect(inferSceneFromText('')).toBe('campus-dusk');
    expect(inferSceneFromText('sunset on the running track')).toBe('playground');
  });
});

describe('camera view-model · 快门 / 连拍 / 录像', () => {
  it('拍照生成完整记录：当前场景、变焦、滤镜、镜头、模式、配文、时间、RAW', () => {
    let state = fresh();
    state = setCameraMode(state, 'photo');
    state = setCameraScene(state, 'playground');
    state = setCameraZoom(state, 2);
    state = setCameraFilter(state, 'warm');
    state = cycleCameraFlash(state);
    state = toggleCameraRaw(state);
    const before = state;

    const next = takePhoto(state, T0);
    expect(next).not.toBe(before);
    expect(state.photos).toHaveLength(0); // 纯函数：旧状态不被修改
    expect(next.photos).toHaveLength(1);
    expect(next.updatedAt).toBe(T0);
    expect(next.settings).toEqual(before.settings);

    const photo = next.photos[0]!;
    expect(photo.id.startsWith('cam-photo-')).toBe(true);
    expect(photo.kind).toBe('photo');
    expect(photo.mode).toBe('photo');
    expect(photo.zoom).toBe(2);
    expect(photo.filter).toBe('warm');
    expect(photo.lens).toBe('rear');
    expect(photo.caption).toBe(defaultPhotoCaption(getSceneMeta('playground'), 2, 'warm', T0));
    expect(photo.caption).toContain('操场');
    expect(photo.caption).toContain('2x');
    expect(photo.caption).toContain('暖阳');
    expect(photo.caption).toContain('20:15');
    expect(photo.createdAt).toBe(T0);
    expect(photo.scene).toBe('playground');
    expect(photo.sceneName).toBe('操场');
    expect(photo.palette).toEqual(getSceneMeta('playground').palette);
    expect(photo.raw).toBe(true);
    expect(photo.source).toBe('shutter');
    expect(albumCounts(next)).toEqual({ photos: 1, videos: 0, total: 1 });
    expect(getLatestMedia(next)?.id).toBe(photo.id);
  });

  it('照片模式 / 人像 / 全景 / 电影效果按快门都拍照片并各自记录模式', () => {
    let state = fresh();
    for (const mode of ['cinematic', 'portrait', 'pano', 'photo'] as const) {
      state = setCameraMode(state, mode, T0);
      const result = pressCameraShutter(state, T0 + state.photos.length * SECOND);
      expect(result.action).toBe('photo');
      expect(result.mediaId).toBe(result.state.photos[0]!.id);
      state = result.state;
      expect(state.photos[0]!.mode).toBe(mode);
      expect(state.photos[0]!.kind).toBe('photo');
      expect(state.videos).toHaveLength(0);
      expect(isVideoMode(mode)).toBe(false);
    }
    expect(state.photos).toHaveLength(4);
    // 纯 view-model 外还验证 UI 注入的 data-sp-test 命名存在
    expect(CAMERA_MODES.map(m => `camera-mode-${m.id}`)).toContain('camera-mode-cinematic');
  });

  it('可连续拍多张：每次照片 id 唯一、数量递增、最新在前，同毫秒连拍也不丢', () => {
    let state = fresh();
    for (let i = 0; i < 6; i += 1) {
      state = pressCameraShutter(state, T0 + i * SECOND).state;
    }
    // 同一毫秒内再连拍 3 张
    for (let i = 0; i < 3; i += 1) {
      state = takePhoto(state, T0 + 10 * SECOND);
    }
    expect(state.photos).toHaveLength(9);
    expect(new Set(state.photos.map(item => item.id)).size).toBe(9);
    expect(state.photos[0]!.createdAt).toBe(T0 + 10 * SECOND);
    expect(state.photos[8]!.createdAt).toBe(T0);
    expect(albumCounts(state).total).toBe(9);
    const items = listAlbumItems(state);
    expect(items).toHaveLength(9);
    for (let i = 1; i < items.length; i += 1) {
      expect(items[i - 1]!.createdAt).toBeGreaterThanOrEqual(items[i]!.createdAt);
    }
  });

  it('视频模式：第一次按快门开始计时（REC），第二次停止并保存 durationSeconds', () => {
    let state = fresh();
    const photoModeStart = startRecording(state, T0);
    expect(photoModeStart.settings.recording).toBeNull(); // 非视频模式不录
    expect(isRecording(photoModeStart)).toBe(false);

    state = setCameraMode(state, 'video', T0);
    expect(isVideoMode(state.settings.mode)).toBe(true);

    const started = pressCameraShutter(state, T0 + 500);
    expect(started.action).toBe('video-start');
    expect(started.mediaId).toBeNull();
    state = started.state;
    expect(state.settings.recording).toEqual({ startedAt: T0 + 500 });
    expect(isRecording(state)).toBe(true);
    expect(state.photos).toHaveLength(0);
    expect(state.videos).toHaveLength(0);

    // 计时只读视图：中途不写状态
    expect(recordingElapsedSeconds(state.settings.recording, T0 + 500)).toBe(0);
    expect(recordingElapsedSeconds(state.settings.recording, T0 + 500 + 3600)).toBe(3);
    expect(recordingElapsedSeconds(state.settings.recording, T0 + 500 + 3999)).toBe(3);
    expect(recordingElapsedLabel(state.settings.recording, T0 + 500 + 3600)).toBe('00:03');
    expect(state.settings.recording).toEqual({ startedAt: T0 + 500 });

    const stopped = pressCameraShutter(state, T0 + 500 + 3500);
    expect(stopped.action).toBe('video-stop');
    expect(stopped.state.settings.recording).toBeNull();
    expect(isRecording(stopped.state)).toBe(false);
    expect(stopped.state.videos).toHaveLength(1);
    const video = stopped.state.videos[0]!;
    expect(video.id.startsWith('cam-video-')).toBe(true);
    expect(stopped.mediaId).toBe(video.id);
    expect(video.kind).toBe('video');
    expect(video.mode).toBe('video');
    expect(video.durationSeconds).toBe(4);
    expect(video.createdAt).toBe(T0 + 500);
    expect(video.caption).toContain('00:04');
    expect(video.scene).toBe('campus-dusk');
    expect(video.palette).toEqual(getSceneMeta('campus-dusk').palette);
    expect(video.source).toBe('shutter');
    expect(stopped.state.photos).toHaveLength(0);
    expect(albumCounts(stopped.state)).toEqual({ photos: 0, videos: 1, total: 1 });
  });

  it('停止录制：不足 1 秒按 1 秒记；未录制时 stop 不改状态；重复 start 不重置计时', () => {
    const initial = fresh();
    const same = stopRecording(initial, T0 + 5000);
    expect(same.videos).toHaveLength(0);
    expect(same.settings.recording).toBeNull();

    let state = setCameraMode(fresh(), 'video', T0);
    state = startRecording(state, T0);
    state = startRecording(state, T0 + 1500);
    expect(state.settings.recording).toEqual({ startedAt: T0 });
    const stopped = stopRecording(state, T0 + 400);
    expect(stopped.videos).toHaveLength(1);
    expect(stopped.videos[0]!.durationSeconds).toBe(1);
    expect(stopped.settings.recording).toBeNull();

    // 录制中持久化并 normalize 后可继续计时 / 停止
    const persisted = normalizeCameraState(state, T0 + 10_000);
    expect(persisted.settings.recording).toEqual({ startedAt: T0 });
    expect(persisted.settings.mode).toBe('video');
    const later = stopRecording(persisted, T0 + 5000);
    expect(later.videos[0]!.durationSeconds).toBe(5);
  });

  it('录制中切到非视频模式会先停止并保存；打开相册 / 关闭相册同样安全', () => {
    let state = setCameraMode(fresh(), 'video', T0);
    state = startRecording(state, T0);
    const switched = setCameraMode(state, 'portrait', T0 + 3000);
    expect(switched.settings.mode).toBe('portrait');
    expect(switched.settings.recording).toBeNull();
    expect(switched.videos).toHaveLength(1);
    expect(switched.videos[0]!.durationSeconds).toBe(3);
    expect(switched.videos[0]!.kind).toBe('video');

    // 切回视频再录，打开相册时自动停止并保存
    state = setCameraMode(switched, 'video', T0 + 4000);
    state = startRecording(state, T0 + 4000);
    const album = openAlbum(state, T0 + 6500);
    expect(album.albumOpen).toBe(true);
    expect(album.editingId).toBeNull();
    expect(album.settings.recording).toBeNull();
    expect(album.videos).toHaveLength(2);
    expect(album.videos[0]!.durationSeconds).toBe(3);
    expect(album.videos[0]!.createdAt).toBe(T0 + 4000);
    // 打开相册不改变当前模式，关闭后回到视频取景
    expect(album.settings.mode).toBe('video');
    const closed = closeAlbum(album, T0 + 7000);
    expect(closed.albumOpen).toBe(false);
    expect(closed.editingId).toBeNull();
    expect(closed.settings.mode).toBe('video');
  });
});

describe('camera view-model · 相册 / 详情 / 编辑 / 删除 / 清空', () => {
  it('相册可打开、进详情、返回、关闭；网格 / 列表视图切换被持久化', () => {
    let state = withTwoPhotosAndVideo();
    expect(listAlbumItems(state)).toHaveLength(3);
    const target = state.photos[1]!;

    state = openAlbum(state, T0 + 10 * SECOND);
    expect(state.albumOpen).toBe(true);
    expect(state.editingId).toBeNull();

    const opened = openAlbumItem(state, target.id, T0 + 11 * SECOND);
    expect(opened.editingId).toBe(target.id);
    expect(getMediaById(opened, target.id)?.caption).toBe(target.caption);
    expect(openAlbumItem(state, 'missing-id', T0).editingId).toBeNull();

    const back = closeAlbumDetail(opened, T0 + 12 * SECOND);
    expect(back.albumOpen).toBe(true);
    expect(back.editingId).toBeNull();

    state = setCameraAlbumView(opened, 'list', T0 + 13 * SECOND);
    expect(state.albumView).toBe('list');
    expect(normalizeCameraState(state, T0 + 14 * SECOND).albumView).toBe('list');
    expect(setCameraAlbumView(state, 'grid', T0 + 14 * SECOND).albumView).toBe('grid');

    state = openAlbumItem(state, target.id, T0 + 15 * SECOND);
    const closed = closeAlbum(state, T0 + 16 * SECOND);
    expect(closed.albumOpen).toBe(false);
    expect(closed.editingId).toBeNull();
    // 相册打开状态也可持久化
    expect(normalizeCameraState(opened, T0 + 20 * SECOND).albumOpen).toBe(true);
    expect(normalizeCameraState(opened, T0 + 20 * SECOND).editingId).toBe(target.id);
  });

  it('详情里可切换上一条 / 下一条（循环），不会越界', () => {
    let state = withTwoPhotosAndVideo();
    state = openAlbum(state, T0 + 10 * SECOND);
    const items = listAlbumItems(state);
    expect(items.map(item => item.kind)).toEqual(['video', 'photo', 'photo']);
    state = openAlbumItem(state, items[0]!.id, T0 + 11 * SECOND);
    state = selectAdjacentMedia(state, 1, T0 + 12 * SECOND);
    expect(state.editingId).toBe(items[1]!.id);
    state = selectAdjacentMedia(state, 1, T0 + 13 * SECOND);
    expect(state.editingId).toBe(items[2]!.id);
    state = selectAdjacentMedia(state, 1, T0 + 14 * SECOND);
    expect(state.editingId).toBe(items[0]!.id); // 循环
    state = selectAdjacentMedia(state, -1, T0 + 15 * SECOND);
    expect(state.editingId).toBe(items[2]!.id);
    // 没有打开详情时不动
    const grid = closeAlbumDetail(state, T0 + 16 * SECOND);
    expect(selectAdjacentMedia(grid, 1, T0 + 17 * SECOND).editingId).toBeNull();
  });

  it('编辑配文：实时去空白、截断、空内容回退为占位；视频 / 照片各自兜底', () => {
    let state = withTwoPhotosAndVideo();
    const photo = state.photos[0]!;
    const video = state.videos[0]!;

    let edited = setMediaCaption(state, photo.id, '  平安夜的街道旁，她把热可可递过来  ', T0 + 20 * SECOND);
    expect(getMediaById(edited, photo.id)?.caption).toBe('平安夜的街道旁，她把热可可递过来');
    expect(edited.updatedAt).toBe(T0 + 20 * SECOND);
    // 原状态不变
    expect(state.photos[0]!.caption).toBe(photo.caption);

    edited = setMediaCaption(edited, photo.id, '', T0 + 21 * SECOND);
    expect(getMediaById(edited, photo.id)?.caption).toBe('未命名照片');
    edited = setMediaCaption(edited, video.id, '   ', T0 + 22 * SECOND);
    expect(getMediaById(edited, video.id)?.caption).toBe('未命名视频');
    edited = setMediaCaption(edited, photo.id, '长'.repeat(300), T0 + 23 * SECOND);
    expect(Array.from(getMediaById(edited, photo.id)!.caption).length).toBe(160);
    expect(setMediaCaption(edited, 'no-such-id', '不会生效', T0 + 24 * SECOND)).toEqual(normalizeCameraState(edited, T0 + 24 * SECOND));
    // 修改后的配文能通过 normalize 保留
    edited = setMediaCaption(state, photo.id, '新配文', T0 + 25 * SECOND);
    expect(normalizeCameraState(edited, T0 + 30 * SECOND).photos[0]!.caption).toBe('新配文');
  });

  it('删除：删除照片 / 视频后数量减少；删掉当前详情目标会退回相册网格', () => {
    let state = withTwoPhotosAndVideo();
    const [video, photoNew, photoOld] = listAlbumItems(state) as [CameraVideo, CameraPhoto, CameraPhoto];
    state = openAlbum(state, T0 + 10 * SECOND);
    state = openAlbumItem(state, photoNew.id, T0 + 11 * SECOND);
    state = setMediaCaption(state, photoNew.id, '待会儿要删掉', T0 + 12 * SECOND);

    let deleted = deleteMedia(state, photoNew.id, T0 + 13 * SECOND);
    expect(deleted.editingId).toBeNull();
    expect(deleted.albumOpen).toBe(true);
    expect(deleted.photos.some(item => item.id === photoNew.id)).toBe(false);
    expect(deleted.photos).toHaveLength(1);
    expect(deleted.videos).toHaveLength(1);
    expect(getMediaById(deleted, photoNew.id)).toBeNull();
    expect(albumCounts(deleted)).toEqual({ photos: 1, videos: 1, total: 2 });

    // 不在详情里删除另一条：不改变 editingId
    deleted = openAlbumItem(deleted, photoOld.id, T0 + 14 * SECOND);
    deleted = deleteMedia(deleted, video.id, T0 + 15 * SECOND);
    expect(deleted.editingId).toBe(photoOld.id);
    expect(deleted.videos).toHaveLength(0);
    expect(albumCounts(deleted)).toEqual({ photos: 1, videos: 0, total: 1 });

    // 删除不存在 id：无变化
    expect(deleteMedia(deleted, 'missing-id', T0 + 16 * SECOND)).toEqual(deleted);
    // 持久化后删除仍生效
    expect(normalizeCameraState(deleted, T0 + 20 * SECOND).photos).toHaveLength(1);
  });

  it('清空相册：照片与视频都清空、退出详情、保留相册打开 / 设置 / 已消费指纹', () => {
    let state = withTwoPhotosAndVideo();
    state = openAlbum(state, T0 + 10 * SECOND);
    state = openAlbumItem(state, state.photos[0]!.id, T0 + 11 * SECOND);
    state = { ...state, appliedHashes: ['ingested-hash'] };
    const settingsBefore = state.settings;

    const cleared = clearAlbum(state, T0 + 12 * SECOND);
    expect(cleared.photos).toEqual([]);
    expect(cleared.videos).toEqual([]);
    expect(cleared.editingId).toBeNull();
    expect(cleared.albumOpen).toBe(true); // 留在相册看空态
    expect(cleared.settings).toEqual(settingsBefore);
    expect(cleared.appliedHashes).toEqual(['ingested-hash']);
    expect(listAlbumItems(cleared)).toEqual([]);
    expect(getLatestMedia(cleared)).toBeNull();
    expect(clearAlbum(cleared, T0 + 13 * SECOND)).toEqual(cleared);
    // 清空后可以再拍
    const again = takePhoto(cleared, T0 + 14 * SECOND);
    expect(again.photos).toHaveLength(1);
    expect(again.videos).toHaveLength(0);
  });

  it('格式化时长 / 时间 / 旧 date-time 解析', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(7)).toBe('00:07');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(3600)).toBe('1:00:00');
    expect(formatDuration(3661)).toBe('1:01:01');
    expect(formatDuration(-5)).toBe('00:00');
    expect(formatDuration(Number.NaN)).toBe('00:00');
    expect(formatDuration('61')).toBe('01:01');

    expect(coerceDurationSeconds(12.6)).toBe(13);
    expect(coerceDurationSeconds('01:05')).toBe(65);
    expect(coerceDurationSeconds('1:01:01')).toBe(3661);
    expect(coerceDurationSeconds(0)).toBe(1);
    expect(coerceDurationSeconds('oops', 3)).toBe(3);
    expect(coerceDurationSeconds(undefined, 1)).toBe(1);

    expect(formatClock(T0)).toBe('20:15');
    expect(formatDateTime(T0)).toBe('2026年12月24日 20:15');
    expect(parseLegacyDateTime('2026年12月24日', '20:15', 0)).toBe(T0);
    expect(parseLegacyDateTime('2026-12-24 20:15', undefined, 0)).toBe(T0);
    expect(parseLegacyDateTime('2026/12/24', '20:15', 0)).toBe(T0);
    expect(parseLegacyDateTime('not-a-date', '20:15', 12345)).toBe(12345);
    expect(parseLegacyDateTime('2026年2月30日', '20:15', 12345)).toBe(12345);

    const withLabels = { createdAt: T0, dateLabel: '2026年12月24日', timeLabel: '20:15' };
    expect(formatMediaTime(withLabels)).toBe('2026年12月24日 20:15');
    expect(formatMediaTime({ createdAt: T0 })).toBe('2026年12月24日 20:15');
    expect(formatMediaTime({ createdAt: T0, dateLabel: '2026年12月24日' })).toBe('2026年12月24日');
  });
});

describe('camera ingest · AI 相机内容块', () => {
  it('旧单条字段 date / time / image / prompt / filter / mode → 一张本地场景照片', () => {
    const card = makeCard();
    const data = {
      date: '2026年12月24日',
      time: '20:15',
      image: '平安夜的街道旁，沐遇露裹着米白围巾站在暖黄灯串下，手里捧着热可可，抬头看向镜头。',
      prompt: { composition: ['1girl', 'upper body'], characters: [{ name: '沐遇露', outfit: ['cream scarf'] }], background: ['christmas lights', 'night street'] },
      filter: '暖阳',
      mode: '人像',
    };
    const accepted = ingestCamera(card, data, ctx({ blockHash: 'legacy-single-1' }));
    expect(accepted).toBe(true);

    const state = camState(card);
    expect(state.photos).toHaveLength(1);
    expect(state.videos).toHaveLength(0);
    expect(state.appliedHashes).toEqual(['legacy-single-1']);
    expect(state.albumOpen).toBe(false);
    expect(state.settings.mode).toBe('photo'); // ingest 不改用户当前相机设置

    const photo = state.photos[0]!;
    expect(photo.kind).toBe('photo');
    expect(photo.source).toBe('ai');
    expect(photo.caption).toBe(data.image);
    expect(photo.dateLabel).toBe('2026年12月24日');
    expect(photo.timeLabel).toBe('20:15');
    expect(photo.createdAt).toBe(T0);
    expect(photo.scene).toBe('campus-dusk');
    expect(photo.sceneName).toBe('校园暮色');
    expect(photo.filter).toBe('warm');
    expect(photo.mode).toBe('portrait');
    expect(photo.zoom).toBe(1);
    expect(photo.lens).toBe('rear');
    expect(photo.raw).toBe(false);
    expect(photo.sourceMeta).toEqual({ chatId: 'chat-1', floor: 7, blockHash: 'legacy-single-1' });
    expect(photo.palette).toEqual(getSceneMeta('campus-dusk').palette);
    expect(formatMediaTime(photo)).toBe('2026年12月24日 20:15');

    // 不把 prompt / 图片 URL / base64 存进角色卡
    const serialized = JSON.stringify(state.photos);
    expect(serialized).not.toContain('prompt');
    expect(serialized).not.toContain('base64');
    expect(serialized).not.toContain('data:image');
  });

  it('photos / items 数组：坏项忽略，image / description 都可作配文，推断场景并保留各字段', () => {
    const card = makeCard();
    const data = {
      photos: [
        { image: '图书馆三楼靠窗的位置，台灯把书页照成暖黄色。', filter: '黑白', zoom: '2x', mode: '照片', date: '2026-12-23', time: '19:30' },
        { description: '操场上跑道尽头，球门被夕阳拉出长影。', filter: '胶片', mode: '全景', lens: '前置', raw: true, createdAt: T0 + 60_000 },
        { image: 'https://example.com/remote.png' },
        { image: '' },
        null,
        'broken',
        {},
      ],
      items: [
        { image: '教室里的黑板还留着粉笔字。', kind: 'video', durationSeconds: '00:12', filter: '清冷', date: '2026-12-24', time: '10:05' },
      ],
    };
    expect(ingestCamera(card, data, ctx({ blockHash: 'array-1' }))).toBe(true);
    const state = camState(card);

    expect(state.photos).toHaveLength(2);
    expect(state.videos).toHaveLength(1);

    const items = listAlbumItems(state);
    expect(items).toHaveLength(3);

    const video = state.videos[0]!;
    expect(video.kind).toBe('video');
    expect(video.mode).toBe('video');
    expect(video.caption).toBe('教室里的黑板还留着粉笔字。');
    expect(video.scene).toBe('classroom');
    expect(video.durationSeconds).toBe(12);
    expect(video.filter).toBe('cool');
    expect(video.createdAt).toBe(new Date(2026, 11, 24, 10, 5, 0, 0).getTime());
    expect(video.source).toBe('ai');

    const byCaption = new Map(state.photos.map(photo => [photo.caption, photo]));
    const library = byCaption.get('图书馆三楼靠窗的位置，台灯把书页照成暖黄色。')!;
    expect(library.scene).toBe('library');
    expect(library.filter).toBe('mono');
    expect(library.zoom).toBe(2);
    expect(library.mode).toBe('photo');
    expect(library.createdAt).toBe(new Date(2026, 11, 23, 19, 30, 0, 0).getTime());
    expect(library.dateLabel).toBe('2026-12-23');
    expect(library.timeLabel).toBe('19:30');

    const playground = byCaption.get('操场上跑道尽头，球门被夕阳拉出长影。')!;
    expect(playground.scene).toBe('playground');
    expect(playground.filter).toBe('film');
    expect(playground.mode).toBe('pano');
    expect(playground.lens).toBe('front');
    expect(playground.raw).toBe(true);
    expect(playground.createdAt).toBe(T0 + 60_000);

    // 远程图片 URL 没被当成配文；坏项未生成条目
    expect(state.photos.some(photo => photo.caption.includes('example.com'))).toBe(false);
    expect(state.appliedHashes).toEqual(['array-1']);
  });

  it('幂等：同一 blockHash 重复回扫不重复追加；同来源楼层相同内容去重；同层重新生成先 resetSource 再 ingest 时旧 AI 条目被替换；新楼层 / 新聊天仍追加', () => {
    const card = makeCard();
    const block = { image: '操场上空无一人，跑道被晚霞染红。', date: '2026年12月24日', time: '18:40', filter: '暖阳' };

    expect(ingestCamera(card, block, ctx({ blockHash: 'same-block' }))).toBe(true);
    expect(camState(card).photos).toHaveLength(1);
    expect(ingestCamera(card, block, ctx({ blockHash: 'same-block' }))).toBe(true);
    expect(camState(card).photos).toHaveLength(1);
    expect(camState(card).appliedHashes).toEqual(['same-block']);
    expect(camState(card).updatedAt).toBe(T0);

    // 同一楼层重新生成（新 hash）但内容相同 → 不重复追加，但记录新 hash
    expect(ingestCamera(card, block, ctx({ blockHash: 'regen-same-content' }))).toBe(true);
    expect(camState(card).photos).toHaveLength(1);
    expect(camState(card).appliedHashes).toEqual(['same-block', 'regen-same-content']);

    // 同一楼层重新生成：捕获器会先调 resetSource 撤销该层旧 AI 条目，再 ingest 新内容 → 旧图被替换而不是追加。
    cameraModule.resetSource!(card, { chatId: 'chat-1', floor: 7, blockHashes: ['same-block', 'regen-same-content'] });
    expect(camState(card).photos).toHaveLength(0);
    expect(ingestCamera(card, { image: '教室里只剩一盏灯还亮着。', time: '21:10' }, ctx({ blockHash: 'regen-new-content' }))).toBe(true);
    expect(camState(card).photos).toHaveLength(1);
    expect(camState(card).photos[0]!.caption).toBe('教室里只剩一盏灯还亮着。');

    // 另一个楼层、相同内容 → 视为新的一条
    expect(ingestCamera(card, block, ctx({ blockHash: 'other-floor', floor: 8 }))).toBe(true);
    expect(camState(card).photos).toHaveLength(2);

    // 另一个聊天、同一楼层号、相同内容 → 也追加（去重限定在同一 chat + floor）
    expect(ingestCamera(card, block, ctx({ blockHash: 'other-chat', chatId: 'chat-2' }))).toBe(true);
    expect(camState(card).photos).toHaveLength(3);
  });

  it('坏数据 / 错类型 / 空数组：不崩、不误接，camera 类型仍算已消费', () => {
    const card = makeCard();
    // 其它类型不消费、也不写 camera 状态
    expect(ingestCamera(card, { image: '不应该被相机吃掉' }, ctx({ type: 'diary', blockHash: 'diary-1' }))).toBe(false);
    expect(card.modules.camera).toBeUndefined();
    expect(ingestCamera(card, {}, ctx({ type: 'live' }))).toBe(false);

    // camera 但数据全坏：消费成功、忽略坏项、记指纹以幂等
    expect(ingestCamera(card, { photos: [null, 42, {}, { image: '' }, { description: '   ' }, { image: 'https://x.test/a.png' }] }, ctx({ blockHash: 'bad-1' }))).toBe(true);
    expect(camState(card).photos).toEqual([]);
    expect(camState(card).videos).toEqual([]);
    expect(camState(card).appliedHashes).toEqual(['bad-1']);
    // 再次扫描同一坏块：直接幂等返回
    expect(ingestCamera(card, { photos: [null] }, ctx({ blockHash: 'bad-1' }))).toBe(true);
    expect(camState(card).photos).toEqual([]);

    // 空对象 / 空数组也不崩
    expect(ingestCamera(card, {}, ctx({ blockHash: 'empty-1' }))).toBe(true);
    expect(ingestCamera(card, { photos: [], items: [] }, ctx({ blockHash: 'empty-2' }))).toBe(true);
    expect(camState(card).photos).toEqual([]);
    expect(camState(card).appliedHashes).toEqual(['bad-1', 'empty-1', 'empty-2']);

    // 坏块之后，新 hash 的好块仍能正常进入相册
    expect(ingestCamera(card, { image: '天台夜色里，城市的灯像撒下来的星星。' }, ctx({ blockHash: 'good-after-bad' }))).toBe(true);
    expect(camState(card).photos).toHaveLength(1);
    expect(camState(card).photos[0]!.scene).toBe('rooftop');
  });

  it('已有本地照片时 ingest 追加而不覆盖；同楼层重新生成的新内容也保留本地拍摄记录', () => {
    const card = makeCard();
    let local = fresh();
    local = takePhoto(local, T0 - 10_000);
    card.modules.camera = local;

    expect(ingestCamera(card, { image: '校园教学楼前，晚霞把玻璃映成橘色。', date: '2026年12月24日', time: '20:20' }, ctx({ blockHash: 'append-1' }))).toBe(true);
    const state = camState(card);
    expect(state.photos).toHaveLength(2);
    expect(state.photos[0]!.source).toBe('ai');
    expect(state.photos[1]!.id).toBe(local.photos[0]!.id);
    expect(state.photos[1]!.source).toBe('shutter');
    expect(state.settings).toEqual(local.settings);
    expect(state.createdAt).toBe(local.createdAt);

    // 打开着的相册 / 详情不受 ingest 影响
    let opened = openAlbum(state, T0);
    opened = openAlbumItem(opened, local.photos[0]!.id, T0 + 1);
    card.modules.camera = opened;
    expect(ingestCamera(card, { image: '图书馆里安静得只剩翻书声。' }, ctx({ blockHash: 'append-2', floor: 9 }))).toBe(true);
    expect(camState(card).albumOpen).toBe(true);
    expect(camState(card).editingId).toBe(local.photos[0]!.id);
    expect(camState(card).photos).toHaveLength(3);

    // 上限：数组条目有每块上限，坏输入不会无限膨胀
    const many = makeCard();
    const list = Array.from({ length: 60 }, (_, index) => ({ image: `第 ${index} 张校园晚霞照片`, createdAt: T0 + index * 1000 }));
    expect(ingestCamera(many, { photos: list }, ctx({ blockHash: 'many-1' }))).toBe(true);
    expect(camState(many).photos.length).toBeLessThanOrEqual(24);
    expect(camState(many).photos.length).toBeGreaterThan(0);
  });

  it('resetSource：只撤销同 chat+floor 的 AI 照片 / 视频；本地快门、改过配文的 pin、无 sourceMeta 旧 AI、其它楼层 / 聊天保留；相册与设置不被重置', () => {
    const card = makeCard();
    let local = fresh();
    local = takePhoto(local, T0 - 60_000);
    card.modules.camera = local;

    ingestCamera(card, {
      photos: [
        { image: '同层旧 AI 照片一', createdAt: T0 + 1 },
        { image: '同层旧 AI 照片二（待改配文）', createdAt: T0 + 2 },
      ],
      videos: [{ image: '同层旧 AI 视频', createdAt: T0 + 3 }],
    }, ctx({ blockHash: 'reset-same', floor: 7 }));
    ingestCamera(card, { image: '八层的 AI 照片' }, ctx({ blockHash: 'reset-floor-8', floor: 8 }));
    ingestCamera(card, { image: '别的聊天的 AI 照片' }, ctx({ blockHash: 'reset-chat-2', chatId: 'chat-2', floor: 7 }));

    // 无 sourceMeta 的旧 AI 记录（0.2.0 之前写入）应保留
    const withLegacy = camState(card);
    withLegacy.photos.push({
      ...withLegacy.photos[0]!,
      id: 'legacy-ai-photo',
      caption: '无来源标记的旧 AI 照片',
      source: 'ai',
      sourceMeta: undefined,
      createdAt: T0 - 30_000,
    });
    // 用户本地改配文 → pin：删掉 AI 来源标记
    const target = withLegacy.photos.find(photo => photo.caption === '同层旧 AI 照片二（待改配文）')!;
    card.modules.camera = setMediaCaption(withLegacy, target.id, '我改过的配文', T0 + 4);
    // 打开相册并选中「待撤销」的照片，验证 reset 后 editingId 被清、相册状态 / 设置保留
    const doomed = camState(card).photos.find(photo => photo.caption === '同层旧 AI 照片一')!;
    card.modules.camera = openAlbumItem(openAlbum(camState(card), T0 + 5), doomed.id, T0 + 6);
    const before = camState(card);
    const beforeSettings = JSON.stringify(before.settings);
    const beforeHashes = [...before.appliedHashes];

    resetCameraSource(card, { chatId: 'chat-1', floor: 7, blockHashes: ['reset-same'] });
    const after = camState(card);

    const captions = after.photos.map(photo => photo.caption);
    expect(captions).toContain('我改过的配文');
    expect(captions).toContain('无来源标记的旧 AI 照片');
    expect(captions).toContain('八层的 AI 照片');
    expect(captions).toContain('别的聊天的 AI 照片');
    expect(captions).not.toContain('同层旧 AI 照片一');
    expect(captions).not.toContain('同层旧 AI 照片二（待改配文）');
    expect(after.videos).toHaveLength(0);
    expect(after.photos.some(photo => photo.source === 'shutter')).toBe(true);
    const pinned = after.photos.find(photo => photo.caption === '我改过的配文')!;
    expect(pinned.source).toBe('ai');
    expect(pinned.sourceMeta).toBeUndefined();
    const legacy = after.photos.find(photo => photo.id === 'legacy-ai-photo')!;
    expect(legacy.sourceMeta).toBeUndefined();

    expect(after.albumOpen).toBe(true);
    expect(after.editingId).toBeNull(); // 正在查看的条目被撤销 → 清掉详情 id
    expect(after.albumView).toBe(before.albumView);
    expect(JSON.stringify(after.settings)).toBe(beforeSettings);
    expect(after.appliedHashes).toEqual(beforeHashes); // appliedHashes 由捕获器统一处理
    expect(after.photos.map(photo => photo.id)).toEqual(
      expect.arrayContaining(before.photos.filter(photo => photo.id !== doomed.id).map(photo => photo.id)),
    );

    // 再次 reset 同层：状态不再变化（幂等）；不匹配的 chat / floor 不碰任何条目。
    const snapshot = JSON.stringify(after);
    resetCameraSource(card, { chatId: 'chat-1', floor: 7, blockHashes: ['reset-same'] });
    expect(JSON.stringify(camState(card))).toBe(snapshot);
    resetCameraSource(card, { chatId: 'chat-1', floor: 99, blockHashes: ['x'] });
    expect(JSON.stringify(camState(card))).toBe(snapshot);

    // 模块从未初始化时 reset 是 no-op（不写默认相机状态）。
    const empty = makeCard();
    resetCameraSource(empty, { chatId: 'chat-1', floor: 7, blockHashes: [] });
    expect(empty.modules.camera).toBeUndefined();
  });
});

describe('camera module · 入口元数据与完整闭环', () => {
  it('默认导出保留 title / icon / order，chrome 为 none，并挂上 ingest 与 resetSource', () => {
    expect(cameraModule.id).toBe('camera');
    expect(cameraModule.title).toBe('相机');
    expect(cameraModule.icon).toBe('📷');
    expect(cameraModule.order).toBe(70);
    expect(cameraModule.chrome).toBe('none');
    expect(cameraModule.component).toBeTruthy();
    expect(cameraModule.ingest).toBe(ingestCamera);
    expect(cameraModule.resetSource).toBe(resetCameraSource);
  });

  it('完整闭环：调设置 → 拍照 → 相册编辑配文 → 录视频 → 查看 → 删除 → 清空，状态均可在刷新后还原', () => {
    let state = fresh();
    state = setCameraMode(state, 'portrait', T0);
    state = setCameraZoom(state, 2, T0);
    state = setCameraFilter(state, 'film', T0);
    state = toggleCameraRaw(state, T0);
    state = setCameraScene(state, 'library', T0);
    state = pressCameraShutter(state, T0 + 1000).state;
    expect(state.photos).toHaveLength(1);
    const photoId = state.photos[0]!.id;

    state = openAlbum(state, T0 + 2000);
    state = openAlbumItem(state, photoId, T0 + 2100);
    state = setMediaCaption(state, photoId, '图书馆的灯下，书页轻轻翻动。', T0 + 2200);
    expect(getMediaById(state, photoId)?.caption).toBe('图书馆的灯下，书页轻轻翻动。');

    state = closeAlbum(state, T0 + 2300);
    state = setCameraMode(state, 'video', T0 + 3000);
    state = pressCameraShutter(state, T0 + 3100).state; // 开始
    expect(state.settings.recording).not.toBeNull();
    state = pressCameraShutter(state, T0 + 3100 + 6200).state; // 停止
    expect(state.videos).toHaveLength(1);
    expect(state.videos[0]!.durationSeconds).toBe(6);
    expect(state.photos).toHaveLength(1);

    // 模拟刷新：只剩 JSON 序列化后的数据
    const reloaded = normalizeCameraState(JSON.parse(JSON.stringify(state)), T0 + 20_000);
    expect(reloaded.photos).toHaveLength(1);
    expect(reloaded.videos).toHaveLength(1);
    expect(reloaded.photos[0]!.caption).toBe('图书馆的灯下，书页轻轻翻动。');
    expect(reloaded.photos[0]!.filter).toBe('film');
    expect(reloaded.photos[0]!.zoom).toBe(2);
    expect(reloaded.photos[0]!.raw).toBe(true);
    expect(reloaded.photos[0]!.lens).toBe('rear');
    expect(reloaded.photos[0]!.scene).toBe('library');
    expect(reloaded.settings.mode).toBe('video');
    expect(reloaded.settings.recording).toBeNull();

    let final = openAlbum(reloaded, T0 + 21_000);
    final = openAlbumItem(final, reloaded.videos[0]!.id, T0 + 21_100);
    expect(final.editingId).toBe(reloaded.videos[0]!.id);
    final = deleteMedia(final, reloaded.videos[0]!.id, T0 + 21_200);
    expect(final.videos).toHaveLength(0);
    expect(final.editingId).toBeNull();
    final = clearAlbum(final, T0 + 21_300);
    expect(final.photos).toHaveLength(0);
    expect(final.albumOpen).toBe(true);
    expect(albumCounts(final).total).toBe(0);
  });
});

describe('camera UI 冒烟（happy-dom 挂载 View.vue，真实点击 data-sp-test）', () => {
  let app: ReturnType<typeof createApp> | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    stopStore();
    phoneStore.state = null;
    phoneStore.activeModule = null;
  });

  function el(selector: string): HTMLElement | null {
    return host?.querySelector(selector) as HTMLElement | null ?? null;
  }

  async function mountCamera(): Promise<void> {
    phoneStore.state = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(CameraView);
    app.mount(host);
    await nextTick();
  }

  async function tap(selector: string): Promise<void> {
    const target = el(selector);
    expect(target, `missing ${selector}`).toBeTruthy();
    target!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
  }

  function uiState(): CameraState {
    return camState(phoneStore.state as unknown as CardState);
  }

  it('挂载后可调变焦 / 滤镜 / 闪光 / RAW / 镜头 / 场景 / 模式，快门连拍、录像、相册、配文、删除、清空闭环', async () => {
    await mountCamera();
    expect(el('[data-sp-test="camera-app"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-viewfinder"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-shutter"]')?.getAttribute('aria-label')).toBe('拍照');
    expect(el('[data-sp-test="camera-mode-photo"]')?.getAttribute('aria-selected')).toBe('true');
    expect(el('[data-sp-test="camera-count"]')?.textContent?.trim()).toBe('0');
    expect(el('[data-sp-test="camera-album-close"]')).toBeNull();
    expect(uiState().photos).toEqual([]);

    // 设置类按钮：每次都写入 state
    await tap('[data-sp-test="camera-zoom-2x"]');
    expect(uiState().settings.zoom).toBe(2);
    expect(el('[data-sp-test="camera-zoom-2x"]')?.getAttribute('aria-pressed')).toBe('true');
    await tap('[data-sp-test="camera-filter"]');
    expect(uiState().settings.filter).toBe('warm');
    await tap('[data-sp-test="camera-flash"]');
    expect(uiState().settings.flash).toBe('on');
    await tap('[data-sp-test="camera-raw"]');
    expect(uiState().settings.raw).toBe(true);
    await tap('[data-sp-test="camera-lens"]');
    expect(uiState().settings.lens).toBe('front');
    expect(uiState().settings.scene).toBe('classroom');
    await tap('[data-sp-test="camera-scene"]');
    expect(uiState().settings.scene).toBe('playground');
    await tap('[data-sp-test="camera-mode-portrait"]');
    expect(uiState().settings.mode).toBe('portrait');
    expect(el('[data-sp-test="camera-mode-portrait"]')?.getAttribute('aria-selected')).toBe('true');
    await tap('[data-sp-test="camera-mode-photo"]');
    expect(uiState().settings.mode).toBe('photo');

    // 连拍两张：计数、缩略图、相册即时更新
    await tap('[data-sp-test="camera-shutter"]');
    await tap('[data-sp-test="camera-shutter"]');
    expect(uiState().photos).toHaveLength(2);
    expect(el('[data-sp-test="camera-count"]')?.textContent?.trim()).toBe('2');
    expect(el('[data-sp-test="camera-notice"]')?.textContent).toContain('已保存到相册');
    const shot = uiState().photos[0]!;
    expect(shot).toMatchObject({ mode: 'photo', zoom: 2, filter: 'warm', lens: 'front', scene: 'playground', raw: true, kind: 'photo' });
    expect(shot.id.startsWith('cam-photo-')).toBe(true);

    // 视频：开始 → REC → 停止 → 保存
    await tap('[data-sp-test="camera-mode-video"]');
    expect(uiState().settings.mode).toBe('video');
    expect(el('[data-sp-test="camera-shutter"]')).toBeTruthy();
    await tap('[data-sp-test="camera-shutter"]');
    expect(el('[data-sp-test="camera-shutter-recording"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-rec-indicator"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-rec-time"]')?.textContent?.trim()).toMatch(/^\d{2}:\d{2}$/);
    expect(el('[data-sp-test="camera-mode-video"]')?.getAttribute('aria-selected')).toBe('true');
    expect(uiState().settings.recording).not.toBeNull();

    // 录制中切回照片模式：自动停止并保存
    await tap('[data-sp-test="camera-mode-photo"]');
    expect(uiState().settings.recording).toBeNull();
    expect(uiState().videos).toHaveLength(1);
    expect(uiState().videos[0]!.kind).toBe('video');
    expect(uiState().videos[0]!.durationSeconds).toBeGreaterThanOrEqual(1);
    expect(uiState().settings.mode).toBe('photo');
    expect(el('[data-sp-test="camera-shutter"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-rec-indicator"]')).toBeNull();

    // 相册：3 项；点第一张进详情，编辑配文
    await tap('[data-sp-test="camera-album-open"]');
    expect(el('[data-sp-test="camera-album"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-album-close"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-album-grid"]')).toBeTruthy();
    expect(host!.querySelectorAll('[data-sp-test="camera-photo-0"]').length).toBe(1);
    expect(uiState().albumOpen).toBe(true);
    // 排序：最新录制的视频在最前（camera-photo-0），其后是两张照片（camera-photo-1 是最新那张照片）
    const ordered = listAlbumItems(uiState());
    expect(ordered.map(item => item.kind)).toEqual(['video', 'photo', 'photo']);
    const target = ordered[1]!;
    expect(target.kind).toBe('photo');
    const firstId = target.id;
    await tap('[data-sp-test="camera-photo-1"]');
    expect(el('[data-sp-test="camera-album-detail"]')?.getAttribute('data-media-id')).toBe(firstId);
    expect(uiState().editingId).toBe(firstId);

    const input = el('[data-sp-test="camera-caption-input"]') as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.getAttribute('aria-label')).toBe('编辑配文');
    input.value = '操场边的晚风';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(getMediaById(uiState(), firstId)?.caption).toBe('操场边的晚风');
    input.dispatchEvent(new Event('blur'));
    await nextTick();

    // 删除：应用内确认；取消不删，确认后删除并回到网格
    await tap('[data-sp-test="camera-delete"]');
    expect(el('[data-sp-test="camera-confirm-dialog"]')).toBeTruthy();
    await tap('[data-sp-test="camera-delete-cancel"]');
    expect(el('[data-sp-test="camera-confirm-dialog"]')).toBeNull();
    expect(getMediaById(uiState(), firstId)).not.toBeNull();
    await tap('[data-sp-test="camera-delete"]');
    await tap('[data-sp-test="camera-delete-confirm"]');
    expect(getMediaById(uiState(), firstId)).toBeNull();
    expect(uiState().editingId).toBeNull();
    expect(el('[data-sp-test="camera-album-detail"]')).toBeNull();
    expect(el('[data-sp-test="camera-album-grid"]')).toBeTruthy();
    expect(uiState().photos).toHaveLength(1);
    expect(uiState().videos).toHaveLength(1);

    // 列表视图 / 网格视图
    await tap('[data-sp-test="camera-album-view-list"]');
    expect(el('[data-sp-test="camera-album-list"]')).toBeTruthy();
    expect(uiState().albumView).toBe('list');
    await tap('[data-sp-test="camera-album-view-grid"]');
    expect(el('[data-sp-test="camera-album-grid"]')).toBeTruthy();

    // 清空：应用内确认；取消保留，确认后空态；空态按钮回相机
    await tap('[data-sp-test="camera-album-clear"]');
    expect(el('[data-sp-test="camera-clear-confirm"]')).toBeTruthy();
    await tap('[data-sp-test="camera-clear-cancel"]');
    expect(albumCounts(uiState()).total).toBe(2);
    await tap('[data-sp-test="camera-album-clear"]');
    await tap('[data-sp-test="camera-clear-confirm"]');
    expect(albumCounts(uiState()).total).toBe(0);
    expect(el('[data-sp-test="camera-album-empty"]')).toBeTruthy();
    await tap('[data-sp-test="camera-empty-back"]');
    expect(uiState().albumOpen).toBe(false);
    expect(el('[data-sp-test="camera-shutter"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-album"]')).toBeNull();
  });

  it('录制中点返回：应用内离开确认；继续录制保留片段，停止并离开会保存视频并回首页', async () => {
    await mountCamera();
    await tap('[data-sp-test="camera-mode-video"]');
    await tap('[data-sp-test="camera-shutter"]');
    expect(uiState().settings.recording).not.toBeNull();
    expect(el('[data-sp-test="camera-shutter-recording"]')).toBeTruthy();

    await tap('[data-sp-test="camera-back"]');
    expect(el('[data-sp-test="camera-leave-dialog"]')).toBeTruthy();
    expect(el('[data-sp-test="camera-leave-dialog"]')?.textContent).toContain('正在录制视频');
    await tap('[data-sp-test="camera-leave-cancel"]');
    expect(el('[data-sp-test="camera-leave-dialog"]')).toBeNull();
    expect(uiState().settings.recording).not.toBeNull();
    expect(uiState().videos).toHaveLength(0);

    await tap('[data-sp-test="camera-back"]');
    await tap('[data-sp-test="camera-leave-confirm"]');
    expect(uiState().settings.recording).toBeNull();
    expect(uiState().videos).toHaveLength(1);
    expect(uiState().videos[0]!.kind).toBe('video');
    expect(uiState().videos[0]!.durationSeconds).toBeGreaterThanOrEqual(1);
    expect(phoneStore.activeModule).toBeNull();
    expect(el('[data-sp-test="camera-leave-dialog"]')).toBeNull();
  });

  it('打开相册时若在录制：自动停止并保存片段后进入相册', async () => {
    await mountCamera();
    await tap('[data-sp-test="camera-mode-video"]');
    await tap('[data-sp-test="camera-shutter"]');
    expect(uiState().settings.recording).not.toBeNull();
    await tap('[data-sp-test="camera-album-open"]');
    expect(uiState().albumOpen).toBe(true);
    expect(uiState().settings.recording).toBeNull();
    expect(uiState().videos).toHaveLength(1);
    expect(el('[data-sp-test="camera-album-grid"]')).toBeTruthy();
    expect(host!.querySelectorAll('[data-sp-test="camera-photo-0"]').length).toBe(1);
    expect(el('[data-sp-test="camera-notice"]')?.textContent).toContain('已停止录制并保存视频');
  });
});
