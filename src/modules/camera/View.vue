<script setup lang="ts">
/**
 * 相机 · 深色全屏（chrome: 'none'）。
 *
 * 本地模拟相机 + 1.1.0「AI 生图」：不调用 getUserMedia；默认不加载外网图片，
 * 仅「AI 生图」成片带真实 data URL（来自绘图配置）直接 <img> 展示。
 * 取景 / 成片都由 SceneArt 本地场景 + 滤镜 + 变焦 + 镜头镜像绘制；
 * 拍照 / 录像 / 相册 / 配文 / 删除 / 清空全部写入 state.modules.camera 并持久化。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import { generateCameraImage } from './image-gen';
import { generateCameraScene } from './generation';
import SceneArt from './SceneArt.vue';
import {
  CAMERA_MODES,
  CAMERA_ZOOMS,
  CAMERA_BURST_COUNTS,
  CAMERA_CAPTION_MAX,
  CAMERA_DESCRIPTION_MAX,
  burstLabel,
  cameraDraftLabel,
  cleanCameraText,
  clearAlbum,
  clearCameraDraftCharacters,
  closeAlbum,
  closeAlbumDetail,
  cycleCameraBurstCount,
  cycleCameraFilter,
  cycleCameraFlash,
  cycleCameraScene,
  deleteMedia,
  filterLabel,
  filterOption,
  flashLabel,
  formatDuration,
  formatMediaShortTime,
  formatMediaTime,
  getSceneMeta,
  isCameraDraftEmpty,
  isVideoMode,
  lensLabel,
  modeLabel,
  normalizeCameraState,
  openAlbum,
  openAlbumItem,
  pressCameraShutter,
  recordingElapsedLabel,
  resetCameraDraft,
  selectAdjacentMedia,
  setCameraAlbumView,
  setCameraBurstCount,
  setCameraDraftDescription,
  setCameraMode,
  setCameraZoom,
  setMediaCaption,
  stopRecording,
  toggleCameraLens,
  toggleCameraRaw,
  toggleCameraDraftCharacter,
  zoomLabel,
  type CameraAlbumView,
  type CameraBurstCount,
  type CameraMedia,
  type CameraMode,
  type CameraState,
  type CameraVideo,
  type CameraZoom,
} from './view-model';

type ConfirmState =
  | { type: 'delete'; id: string; caption: string }
  | { type: 'clear' }
  | null;

const state = computed<CameraState>(() => normalizeCameraState(phoneStore.state?.modules?.camera));

const settings = computed(() => state.value.settings);
const albumOpen = computed(() => state.value.albumOpen);
const isRec = computed(() => settings.value.recording !== null);
const isVideo = computed(() => isVideoMode(settings.value.mode));
const mode = computed(() => settings.value.mode);
const sceneMeta = computed(() => getSceneMeta(settings.value.scene));
const filterCurrent = computed(() => filterOption(settings.value.filter));

const albumItems = computed<CameraMedia[]>(() =>
  [...state.value.photos, ...state.value.videos].sort((left, right) => right.createdAt - left.createdAt),
);
const counts = computed(() => ({
  photos: state.value.photos.length,
  videos: state.value.videos.length,
  total: state.value.photos.length + state.value.videos.length,
}));
const latest = computed<CameraMedia | null>(() => albumItems.value[0] ?? null);
const detail = computed<CameraMedia | null>(() => {
  const id = state.value.editingId;
  if (!id) return null;
  return albumItems.value.find(item => item.id === id) ?? null;
});
const detailIndex = computed(() => (detail.value ? albumItems.value.findIndex(item => item.id === detail.value?.id) : -1));

const zoomOptions: Array<{ value: CameraZoom; label: string; testId: string; hint: string }> = CAMERA_ZOOMS.map(value => ({
  value,
  label: zoomLabel(value),
  testId: value === 0.5 ? 'camera-zoom-05' : `camera-zoom-${value}x`,
  hint: value === 0.5 ? '0.5 倍超广角' : `${value} 倍变焦`,
}));

// ---------- 时间 / 录制计时 ----------
const clockNow = ref(Date.now());
let ticker: ReturnType<typeof setInterval> | null = null;

function syncTicker(): void {
  if (settings.value.recording) {
    clockNow.value = Date.now();
    if (ticker === null) {
      ticker = setInterval(() => {
        clockNow.value = Date.now();
      }, 200);
    }
  } else if (ticker !== null) {
    clearInterval(ticker);
    ticker = null;
  }
}

const recTime = computed(() => recordingElapsedLabel(settings.value.recording, clockNow.value));
const recHint = computed(() => `正在录制 ${recTime.value}，再按一次停止`);

watch(
  () => settings.value.recording?.startedAt ?? null,
  () => {
    clockNow.value = Date.now();
    syncTicker();
  },
);

// ---------- 持久化 ----------
function currentState(): CameraState {
  return normalizeCameraState(phoneStore.state?.modules?.camera);
}

function apply(next: CameraState): void {
  if (!phoneStore.state) return;
  setModuleState(phoneStore.state, 'camera', next);
  scheduleSave();
}

onMounted(() => {
  if (phoneStore.state) {
    const raw = phoneStore.state.modules?.camera;
    const normalized = normalizeCameraState(raw);
    const missing = raw === undefined || raw === null || typeof raw !== 'object';
    let differs = missing;
    if (!differs) {
      try {
        differs = JSON.stringify(raw) !== JSON.stringify(normalized);
      } catch {
        differs = true;
      }
    }
    if (differs) {
      setModuleState(phoneStore.state, 'camera', normalized);
      scheduleSave();
    }
  }
  syncTicker();
});

onBeforeUnmount(() => {
  if (ticker !== null) {
    clearInterval(ticker);
    ticker = null;
  }
  clearTimers();
  // 离开相机（返回首页 / 关闭手机 / 切换模块）时若还在录制：自动停止并保存视频。
  if (phoneStore.state) {
    const raw = normalizeCameraState(phoneStore.state.modules?.camera);
    if (raw.settings.recording) {
      setModuleState(phoneStore.state, 'camera', stopRecording(raw, Date.now()));
      scheduleSave();
    }
  }
});

// ---------- 提示 toast ----------
const notice = ref('');
let noticeTimer: ReturnType<typeof setTimeout> | null = null;
let flashTimer: ReturnType<typeof setTimeout> | null = null;
let focusTimer: ReturnType<typeof setTimeout> | null = null;

function clearTimers(): void {
  if (noticeTimer !== null) {
    clearTimeout(noticeTimer);
    noticeTimer = null;
  }
  if (flashTimer !== null) {
    clearTimeout(flashTimer);
    flashTimer = null;
  }
  if (focusTimer !== null) {
    clearTimeout(focusTimer);
    focusTimer = null;
  }
}

function showNotice(text: string, duration = 2600): void {
  notice.value = text;
  if (noticeTimer !== null) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    notice.value = '';
    noticeTimer = null;
  }, duration);
}

// ---------- 相机顶部 / 取景框 ----------
const leaveConfirmOpen = ref(false);

function onBack(): void {
  if (isRec.value) {
    leaveConfirmOpen.value = true;
    return;
  }
  goHome();
}

function cancelLeave(): void {
  leaveConfirmOpen.value = false;
}

function confirmLeave(): void {
  if (isRec.value) {
    const next = stopRecording(currentState(), Date.now());
    apply(next);
  }
  leaveConfirmOpen.value = false;
  goHome();
}

function onFlash(): void {
  apply(cycleCameraFlash(state.value, Date.now()));
}

function onRaw(): void {
  apply(toggleCameraRaw(state.value, Date.now()));
}

function onLens(): void {
  apply(toggleCameraLens(state.value, Date.now()));
}

function onCycleScene(): void {
  apply(cycleCameraScene(state.value, Date.now()));
}

function onCycleFilter(): void {
  apply(cycleCameraFilter(state.value, Date.now()));
}

function onZoom(value: CameraZoom): void {
  apply(setCameraZoom(state.value, value, Date.now()));
}

const burstCount = computed<CameraBurstCount>(() => state.value.burstCount ?? 1);
const burstOptions = CAMERA_BURST_COUNTS;
const burstText = computed(() => burstLabel(burstCount.value));

function onBurst(value: CameraBurstCount): void {
  apply(setCameraBurstCount(state.value, value, Date.now()));
  showNotice(`连拍：${burstLabel(value)}`);
}

function onCycleBurst(): void {
  const next = cycleCameraBurstCount(state.value, Date.now());
  apply(next);
  showNotice(`连拍：${burstLabel(next.burstCount)}`);
}

// ---------- 拍摄描述面板（旧版「拍摄描述」的本地等价物） ----------
const draftOpen = ref(false);
const draftDescription = ref('');
const draftTextarea = ref<HTMLTextAreaElement | null>(null);

const draft = computed(() => state.value.draft);
const draftText = computed(() => cameraDraftLabel(draft.value));
const draftEmpty = computed(() => isCameraDraftEmpty(draft.value));

/** 可选的「画面人物」：当前用户 + 角色卡联系人（旧版 chips 等价物）。 */
const draftPeople = computed<Array<{ name: string; label: string; isUser: boolean }>>(() => {
  const out: Array<{ name: string; label: string; isUser: boolean }> = [];
  const user = phoneStore.state?.profile?.user;
  const userName = resolvePhoneUserDisplayName(user);
  out.push({ name: userName, label: userName, isUser: true });
  const contacts = phoneStore.state?.profile?.contacts;
  if (Array.isArray(contacts)) {
    for (const contact of contacts) {
      const name = typeof contact?.name === 'string' ? contact.name.trim() : '';
      if (!name || name === userName) continue;
      if (out.some(item => item.name === name)) continue;
      const nickname = typeof contact?.nickname === 'string' ? contact.nickname.trim() : '';
      out.push({ name, label: nickname || name, isUser: false });
    }
  }
  return out.slice(0, 20);
});

function openDraft(): void {
  draftDescription.value = draft.value.description;
  draftOpen.value = true;
  nextTick(() => {
    draftTextarea.value?.focus();
  });
}

function closeDraft(save = true): void {
  if (save) apply(setCameraDraftDescription(state.value, draftDescription.value, Date.now()));
  else draftDescription.value = draft.value.description;
  draftOpen.value = false;
}

function applyDraft(): void {
  apply(setCameraDraftDescription(state.value, draftDescription.value, Date.now()));
  draftOpen.value = false;
  showNotice(draft.value.description ? '拍摄描述已保存 · 下次按快门生效' : '拍摄描述已清空');
}

function onTogglePerson(name: string): void {
  apply(toggleCameraDraftCharacter(state.value, name, Date.now()));
}

function onClearPeople(): void {
  apply(clearCameraDraftCharacters(state.value, Date.now()));
}

function onResetDraft(): void {
  draftDescription.value = '';
  apply(resetCameraDraft(state.value, Date.now()));
  draftOpen.value = false;
  showNotice('已清空拍摄描述与画面人物');
}

// ---------- AI 生成画面（1.0.0：外部 AI 把草稿描述扩写成画面文本，与旧版相机 AI 对应） ----------
const generatingScene = ref(false);
const generateSceneNotice = ref('');
const generateSceneNoticeOk = ref(false);
let generateSceneAlive = true;

async function runGenerateScene(): Promise<void> {
  if (generatingScene.value) return;
  // 先把当前输入保存进草稿（生成基于草稿描述；无草稿时提示先填写）。
  if (cleanCameraText(draftDescription.value) !== '') {
    apply(setCameraDraftDescription(state.value, draftDescription.value, Date.now()));
  }
  generatingScene.value = true;
  generateSceneNotice.value = '';
  generateSceneNoticeOk.value = false;
  try {
    const result = await generateCameraScene();
    if (!generateSceneAlive) return; // 组件可能已卸载：不碰已卸载的 DOM
    if (!result.ok) {
      generateSceneNoticeOk.value = false;
      generateSceneNotice.value = result.error ?? '生成失败，请稍后再试。';
      return;
    }
    const description = result.description ?? '';
    draftDescription.value = description;
    apply(setCameraDraftDescription(state.value, description, Date.now()));
    generateSceneNoticeOk.value = true;
    generateSceneNotice.value = '已把画面写回拍摄描述，保存后按快门生效。';
  } catch (error) {
    if (!generateSceneAlive) return;
    generateSceneNoticeOk.value = false;
    generateSceneNotice.value = error instanceof Error ? error.message : String(error);
  } finally {
    if (generateSceneAlive) generatingScene.value = false;
  }
}

onBeforeUnmount(() => {
  generateSceneAlive = false;
});

// ---------- AI 生图（1.1.0 task-12：拍摄描述 → 绘图配置 → 真实图片入相册） ----------
const generatingImage = ref(false);
const generateImageNotice = ref('');
const generateImageNoticeOk = ref(false);
let generateImageAlive = true;

/** 真实图片展示（AI 生图成片）；本地场景条目没有该字段。 */
function mediaImageDataUrl(item: CameraMedia | null): string {
  if (!item) return '';
  const url = (item as { imageDataUrl?: unknown }).imageDataUrl;
  return typeof url === 'string' && /^data:image\//i.test(url) ? url : '';
}

async function runGenerateImage(): Promise<void> {
  if (generatingImage.value) return;
  // 先把当前输入保存进草稿（与「AI 生成画面」同款：生图基于草稿描述）。
  if (cleanCameraText(draftDescription.value) !== '') {
    apply(setCameraDraftDescription(state.value, draftDescription.value, Date.now()));
  }
  generatingImage.value = true;
  generateImageNotice.value = '';
  generateImageNoticeOk.value = false;
  try {
    const result = await generateCameraImage();
    if (!generateImageAlive) return; // 组件可能已卸载：不碰已卸载的 DOM / state
    if (!result.ok) {
      generateImageNoticeOk.value = false;
      generateImageNotice.value = result.error ?? '生成失败，请稍后再试。';
      return;
    }
    generateImageNoticeOk.value = true;
    generateImageNotice.value = result.added
      ? '已生成真实照片并保存到相册。'
      : '这张图已在相册里，没有重复添加。';
  } catch (error) {
    if (!generateImageAlive) return;
    generateImageNoticeOk.value = false;
    generateImageNotice.value = error instanceof Error ? error.message : String(error);
  } finally {
    if (generateImageAlive) generatingImage.value = false;
  }
}

onBeforeUnmount(() => {
  generateImageAlive = false;
});

function onSelectMode(next: CameraMode): void {
  if (next === mode.value) return;
  const wasRecording = isRec.value;
  const nextState = setCameraMode(state.value, next, Date.now());
  apply(nextState);
  if (wasRecording) {
    const saved = nextState.videos[0];
    showNotice(`已停止录制并保存视频${saved ? ' · ' + formatDuration(saved.durationSeconds) : ''}`);
  }
}

// ---------- 快门 / 成片 ----------
const flashKey = ref(0);
const focusActive = ref(false);
const focusPos = ref({ x: 50, y: 48 });

function pulseShutterFlash(): void {
  flashKey.value += 1;
  if (flashTimer !== null) clearTimeout(flashTimer);
  flashTimer = setTimeout(() => {
    flashKey.value = 0;
    flashTimer = null;
  }, 300);
}

function triggerFocus(x = 50, y = 46): void {
  focusPos.value = { x, y };
  focusActive.value = true;
  if (focusTimer !== null) clearTimeout(focusTimer);
  focusTimer = setTimeout(() => {
    focusActive.value = false;
    focusTimer = null;
  }, 720);
}

function onViewfinderClick(event: MouseEvent): void {
  const target = event.currentTarget as HTMLElement | null;
  if (!target) {
    triggerFocus();
    return;
  }
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    triggerFocus();
    return;
  }
  const x = Math.min(88, Math.max(12, Math.round(((event.clientX - rect.left) / rect.width) * 100)));
  const y = Math.min(88, Math.max(12, Math.round(((event.clientY - rect.top) / rect.height) * 100)));
  triggerFocus(x, y);
}

function onShutter(): void {
  const now = Date.now();
  const result = pressCameraShutter(state.value, now);
  if (result.action === 'none') return;
  apply(result.state);
  if (result.action === 'photo') {
    pulseShutterFlash();
    triggerFocus();
    const total = result.state.photos.length + result.state.videos.length;
    if (result.captured > 1) {
      showNotice(`已连拍 ${result.captured} 张保存到相册（共 ${total} 项）`);
    } else {
      showNotice(`已保存到相册 · 照片 +1（共 ${total} 项）`);
    }
  } else if (result.action === 'video-start') {
    triggerFocus();
    showNotice('开始录制 · 再按一次停止并保存');
  } else if (result.action === 'video-stop') {
    const video = result.state.videos[0];
    showNotice(`视频已保存 · ${formatDuration(video?.durationSeconds ?? 0)}（共 ${result.state.photos.length + result.state.videos.length} 项）`);
  }
}

const flashButtonLabel = computed(() => `闪光灯：${flashLabel(settings.value.flash)}，点击切换`);
const rawButtonLabel = computed(() => `RAW ${settings.value.raw ? '已开启' : '已关闭'}，点击切换`);
const lensButtonLabel = computed(() => `切换镜头：当前${lensLabel(settings.value.lens)}`);
const sceneButtonLabel = computed(() => `切换本地场景：当前${sceneMeta.value.name}`);
const filterButtonLabel = computed(() => `滤镜：${filterCurrent.value.label}，点击切换到下一个`);
const albumButtonLabel = computed(() => `打开相册，共${counts.value.total}项`);
const shutterAria = computed(() => {
  if (isRec.value) return '停止录制视频';
  if (isVideo.value) return '开始录制视频';
  return burstCount.value > 1 ? `连拍 ${burstCount.value} 张` : '拍照';
});

// ---------- 相册 ----------
const captionDraft = ref('');
const confirmState = ref<ConfirmState>(null);

function syncCaptionDraft(): void {
  captionDraft.value = detail.value?.caption ?? '';
}

function onOpenAlbum(): void {
  const wasRecording = isRec.value;
  const nextState = openAlbum(state.value, Date.now());
  apply(nextState);
  if (wasRecording) {
    const saved = nextState.videos[0];
    showNotice(`已停止录制并保存视频${saved ? ' · ' + formatDuration(saved.durationSeconds) : ''}`);
  }
}

function onCloseAlbum(): void {
  confirmState.value = null;
  captionDraft.value = '';
  apply(closeAlbum(state.value, Date.now()));
}

function onSetAlbumView(view: CameraAlbumView): void {
  apply(setCameraAlbumView(state.value, view, Date.now()));
}

function onOpenItem(id: string): void {
  confirmState.value = null;
  apply(openAlbumItem(state.value, id, Date.now()));
  syncCaptionDraft();
}

function onDetailBack(): void {
  confirmState.value = null;
  apply(closeAlbumDetail(state.value, Date.now()));
  captionDraft.value = '';
}

function onStep(delta: number): void {
  confirmState.value = null;
  apply(selectAdjacentMedia(state.value, delta, Date.now()));
  syncCaptionDraft();
}

function onCaptionInput(event: Event): void {
  const value = (event.target as HTMLInputElement | null)?.value ?? '';
  captionDraft.value = value;
  if (!detail.value) return;
  // 输入过程中：只要还有内容就实时写入；清空时等失焦 / 保存 / 回车再回退为占位配文，避免边删边被填回。
  if (cleanCameraText(value, CAMERA_CAPTION_MAX) === '') return;
  apply(setMediaCaption(state.value, detail.value.id, value, Date.now()));
}

function commitCaption(silent = true): void {
  const item = detail.value;
  if (!item) return;
  apply(setMediaCaption(state.value, item.id, captionDraft.value, Date.now()));
  captionDraft.value = detail.value?.caption ?? captionDraft.value;
  if (!silent) showNotice('配文已保存');
}

function onCaptionEnter(event: KeyboardEvent): void {
  commitCaption();
  (event.target as HTMLInputElement | null)?.blur();
}

function onCaptionSave(): void {
  commitCaption(false);
}

function askDelete(item: CameraMedia | null): void {
  if (!item) return;
  confirmState.value = { type: 'delete', id: item.id, caption: item.caption };
}

function askClear(): void {
  if (counts.value.total === 0) return;
  confirmState.value = { type: 'clear' };
}

function cancelConfirm(): void {
  confirmState.value = null;
}

function confirmDeleteLabel(): string {
  return confirmState.value?.type === 'clear'
    ? `清空相册（将删除全部 ${counts.value.total} 项，无法恢复）`
    : '删除';
}

function onConfirm(): void {
  const pending = confirmState.value;
  if (!pending) return;
  if (pending.type === 'delete') {
    apply(deleteMedia(state.value, pending.id, Date.now()));
    confirmState.value = null;
    syncCaptionDraft();
    showNotice('已删除');
  } else {
    apply(clearAlbum(state.value, Date.now()));
    confirmState.value = null;
    captionDraft.value = '';
    showNotice('相册已清空');
  }
}

function videoDuration(item: CameraMedia | null): number {
  return item && item.kind === 'video' ? (item as CameraVideo).durationSeconds : 0;
}
</script>

<template>
  <div class="cam-app" :class="{ 'is-album': albumOpen }" data-sp-test="camera-app" :data-view="albumOpen ? 'album' : 'camera'">
    <!-- ============================ 相机取景 ============================ -->
    <template v-if="!albumOpen">
      <header class="cam-topbar">
        <button type="button" class="cam-iconbtn" data-sp-test="camera-back" :aria-label="isRec ? '返回（正在录制）' : '返回首页'" :title="isRec ? '返回（正在录制）' : '返回首页'" @click="onBack">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>

        <button
          type="button"
          class="cam-top-btn cam-flash-btn"
          :class="{ 'is-on': settings.flash === 'on', 'is-off': settings.flash === 'off' }"
          data-sp-test="camera-flash"
          :aria-label="flashButtonLabel"
          :title="flashButtonLabel"
          @click="onFlash"
        >
          <svg width="14" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.4 1.8 4.2 13.5h6.3L9.2 22.2l9.4-12.4h-6.2l1-8Z" /></svg>
          <span class="cam-flash-text">闪光灯 · {{ flashLabel(settings.flash) }}</span>
        </button>

        <button
          type="button"
          class="cam-raw-btn"
          :class="{ 'is-on': settings.raw }"
          data-sp-test="camera-raw"
          :aria-label="rawButtonLabel"
          :title="rawButtonLabel"
          :aria-pressed="settings.raw"
          @click="onRaw"
        >RAW</button>

        <button
          type="button"
          class="cam-lens-btn"
          data-sp-test="camera-lens"
          :aria-label="lensButtonLabel"
          :title="lensButtonLabel"
          @click="onLens"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.2-4M4 5v5h5M4 13a8 8 0 0 0 14.2 4M20 19v-5h-5" /></svg>
          <span>{{ lensLabel(settings.lens) }}</span>
        </button>
      </header>

      <div
        class="cam-viewfinder"
        :class="{ 'cam-viewfinder--rec': isRec, 'cam-viewfinder--cine': mode === 'cinematic' }"
        data-sp-test="camera-viewfinder"
        :data-mode="mode"
        :data-filter="settings.filter"
        :data-lens="settings.lens"
        :data-scene="settings.scene"
        :data-recording="isRec ? 'true' : 'false'"
        @click="onViewfinderClick"
      >
        <SceneArt
          class="cam-vf-art"
          :scene="settings.scene"
          :zoom="settings.zoom"
          :filter="settings.filter"
          :lens="settings.lens"
          :palette="sceneMeta.palette"
          :raw="false"
        />

        <div class="cam-vf-grid" aria-hidden="true"></div>
        <div v-if="mode === 'cinematic'" class="cam-cine-bar cam-cine-bar--top" aria-hidden="true"></div>
        <div v-if="mode === 'cinematic'" class="cam-cine-bar cam-cine-bar--bottom" aria-hidden="true"></div>

        <!-- 顶部场景 / 状态 -->
        <div class="cam-vf-top">
          <div class="cam-scene-wrap">
            <button
              type="button"
              class="cam-scene-btn"
              data-sp-test="camera-scene"
              :aria-label="sceneButtonLabel"
              :title="sceneButtonLabel"
              @click.stop="onCycleScene"
            >
              <span class="cam-scene-dot" :style="{ color: sceneMeta.palette.accent, background: sceneMeta.palette.accent }"></span>
              <span class="cam-scene-name" data-sp-test="camera-scene-name">{{ sceneMeta.name }}</span>
              <span class="cam-scene-swap" aria-hidden="true">⇄</span>
            </button>
            <span class="cam-scene-sub">{{ sceneMeta.subtitle }} · {{ lensLabel(settings.lens) }}{{ settings.lens === 'front' ? '（镜像）' : '' }}</span>
          </div>
          <div class="cam-vf-badges">
            <span v-if="isRec" class="cam-rec" data-sp-test="camera-rec-indicator" role="status" aria-live="off">
              <i class="cam-rec-dot" aria-hidden="true"></i>REC
              <b class="cam-rec-time" data-sp-test="camera-rec-time">{{ recTime }}</b>
            </span>
            <span class="cam-chip" data-sp-test="camera-vf-filter">{{ filterCurrent.label }}</span>
            <span v-if="settings.raw" class="cam-chip cam-chip--raw">RAW</span>
          </div>
        </div>

        <!-- 录制时的底部提示 -->
        <div v-if="isRec" class="cam-rec-hint" role="status" aria-live="polite">{{ recHint }}</div>

        <!-- 对焦框 -->
        <div
          v-if="focusActive"
          class="cam-focus"
          :style="{ left: focusPos.x + '%', top: focusPos.y + '%' }"
          aria-hidden="true"
        ></div>

        <!-- 变焦 -->
        <div class="cam-zoom-row" role="group" aria-label="变焦">
          <button
            v-for="z in zoomOptions"
            :key="z.value"
            type="button"
            class="cam-zoom-btn"
            :class="{ 'is-active': settings.zoom === z.value }"
            :data-sp-test="z.testId"
            :data-zoom="z.value"
            :aria-label="'切换变焦：' + z.hint"
            :title="z.hint"
            :aria-pressed="settings.zoom === z.value"
            @click.stop="onZoom(z.value)"
          >{{ z.label }}</button>
        </div>

        <!-- 连拍档位：仅拍照类模式显示（视频模式下快门是录制） -->
        <div v-if="!isVideo && !isRec" class="cam-burst-row" role="group" aria-label="连拍张数">
          <button
            v-for="count in burstOptions"
            :key="count"
            type="button"
            class="cam-burst-btn"
            :class="{ 'is-active': burstCount === count }"
            :data-sp-test="`camera-burst-${count}`"
            :data-burst="count"
            :aria-label="`连拍：${burstLabel(count)}`"
            :title="count === 1 ? '单张拍摄' : `按一次快门连拍 ${count} 张`"
            :aria-pressed="burstCount === count"
            @click.stop="onBurst(count)"
          >{{ burstLabel(count) }}</button>
        </div>
        <!-- 拍摄描述入口 / 已设置的描述 -->
        <button
          type="button"
          class="cam-draft-btn"
          :class="{ 'has-draft': !draftEmpty }"
          data-sp-test="camera-draft-open"
          :aria-label="draftEmpty ? '添加拍摄描述与画面人物' : `拍摄描述：${draftText}`"
          :title="draftEmpty ? '拍摄描述（可选）' : draftText"
          @click.stop="openDraft"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16M4 12h10M4 19h13" /></svg>
          <span class="cam-draft-btn-text" data-sp-test="camera-draft-label">{{ draftEmpty ? '拍摄描述' : draftText }}</span>
        </button>
      </div>

      <div class="cam-modes" role="tablist" aria-label="拍摄模式">
        <button
          v-for="m in CAMERA_MODES"
          :key="m.id"
          type="button"
          role="tab"
          class="cam-mode"
          :class="{ 'is-active': mode === m.id }"
          :data-sp-test="'camera-mode-' + m.id"
          :aria-selected="mode === m.id"
          :aria-label="m.label + (m.hint ? '：' + m.hint : '')"
          :title="m.hint || m.label"
          @click="onSelectMode(m.id)"
        >{{ m.label }}</button>
      </div>

      <!-- 底栏：相册 / 快门 / 滤镜 -->
      <div class="cam-bottom">
        <button
          type="button"
          class="cam-side-btn"
          data-sp-test="camera-album-open"
          :aria-label="albumButtonLabel"
          :title="albumButtonLabel"
          @click="onOpenAlbum"
        >
          <span class="cam-side-box cam-album-thumb">
            <img
              v-if="latest && mediaImageDataUrl(latest)"
              class="cam-side-img"
              :src="mediaImageDataUrl(latest)"
              alt=""
              aria-hidden="true"
            />
            <SceneArt
              v-else-if="latest"
              class="cam-side-art"
              :scene="latest.scene"
              :zoom="latest.zoom"
              :filter="latest.filter"
              :lens="latest.lens"
              :palette="latest.palette"
            />
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="m4 17 5-5 4 4 3-2.5 4 3.5" /></svg>
            <span v-if="latest && latest.kind === 'video'" class="cam-thumb-play" aria-hidden="true">▶</span>
            <span class="cam-album-count" :class="{ 'is-zero': counts.total === 0 }" data-sp-test="camera-count">{{ counts.total }}</span>
          </span>
          <span class="cam-bottom-label">相册</span>
        </button>

        <div class="cam-shutter-wrap">
          <button
            type="button"
            class="cam-shutter"
            :class="{ 'cam-shutter--video': isVideo, 'cam-shutter--rec': isRec }"
            :data-sp-test="isRec ? 'camera-shutter-recording' : 'camera-shutter'"
            :data-mode="mode"
            :data-recording="isRec ? 'true' : 'false'"
            :aria-label="shutterAria"
            :title="shutterAria"
            :aria-pressed="isRec"
            @click="onShutter"
          >
            <span class="cam-shutter-inner">
              <span v-if="isRec" class="cam-shutter-stop" aria-hidden="true"></span>
              <span v-else-if="isVideo" class="cam-shutter-recdot" aria-hidden="true"></span>
            </span>
          </button>
        </div>

        <button
          type="button"
          class="cam-side-btn"
          data-sp-test="camera-filter"
          :aria-label="filterButtonLabel"
          :title="filterButtonLabel"
          @click="onCycleFilter"
        >
          <span class="cam-side-box cam-filter-swatch" :style="{ background: filterCurrent.swatch }">
            <span class="cam-filter-glyph" aria-hidden="true">◐</span>
          </span>
          <span class="cam-bottom-label" data-sp-test="camera-filter-name">{{ filterCurrent.label }}</span>
        </button>
      </div>
    </template>

    <!-- ============================ 相册 ============================ -->
    <div v-else class="cam-album" data-sp-test="camera-album">
      <!-- 网格 / 列表 -->
      <template v-if="!detail">
        <header class="cam-album-head">
          <button type="button" class="cam-head-link" data-sp-test="camera-album-close" aria-label="关闭相册，返回相机" title="返回相机" @click="onCloseAlbum">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
            <span>相机</span>
          </button>
          <div class="cam-album-title">
            <b>相册</b>
            <span data-sp-test="camera-album-count">{{ counts.total }} 项</span>
          </div>
          <div class="cam-album-tools" role="group" aria-label="相册视图">
            <button
              type="button"
              class="cam-view-btn"
              :class="{ 'is-active': state.albumView === 'grid' }"
              :aria-pressed="state.albumView === 'grid'"
              data-sp-test="camera-album-view-grid"
              aria-label="网格视图"
              title="网格视图"
              @click="onSetAlbumView('grid')"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" /></svg>
            </button>
            <button
              type="button"
              class="cam-view-btn"
              :class="{ 'is-active': state.albumView === 'list' }"
              :aria-pressed="state.albumView === 'list'"
              data-sp-test="camera-album-view-list"
              aria-label="列表视图"
              title="列表视图"
              @click="onSetAlbumView('list')"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
          </div>
        </header>

        <div class="cam-album-body" data-sp-test="camera-album-body">
          <!-- 空态 -->
          <div v-if="albumItems.length === 0" class="cam-album-empty" data-sp-test="camera-album-empty">
            <span class="cam-empty-ico" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3.4" /><circle cx="8.6" cy="9.6" r="1.7" /><path d="m4 17 5-5 4 4 3-2.5 4 3.5" /></svg>
            </span>
            <h3>还没有照片或视频</h3>
            <p>回到取景框按快门，拍下第一张校园暮色；<br />或者等 TA 发来一条带相机的消息。</p>
            <button type="button" class="cam-empty-back" data-sp-test="camera-empty-back" @click="onCloseAlbum">回到相机</button>
          </div>

          <!-- 网格 -->
          <div v-else-if="state.albumView === 'grid'" class="cam-grid" data-sp-test="camera-album-grid">
            <button
              v-for="(item, index) in albumItems"
              :key="item.id"
              type="button"
              class="cam-tile"
              :data-sp-test="'camera-photo-' + index"
              :data-media-id="item.id"
              :data-kind="item.kind"
              :aria-label="'查看' + (item.kind === 'video' ? '视频' : '照片') + '：' + item.caption"
              :title="item.caption"
              @click="onOpenItem(item.id)"
            >
              <img v-if="mediaImageDataUrl(item)" class="cam-tile-img" :src="mediaImageDataUrl(item)" alt="" aria-hidden="true" />
              <SceneArt v-else :scene="item.scene" :zoom="item.zoom" :filter="item.filter" :lens="item.lens" :palette="item.palette" :raw="false" />
              <span v-if="item.kind === 'video'" class="cam-tile-duration">▶ {{ formatDuration(videoDuration(item)) }}</span>
              <span class="cam-tile-scrim" aria-hidden="true"></span>
              <span class="cam-tile-caption">{{ item.caption }}</span>
              <span class="cam-tile-meta">{{ modeLabel(item.mode) }} · {{ zoomLabel(item.zoom) }} · {{ filterLabel(item.filter) }}</span>
            </button>
          </div>

          <!-- 列表 -->
          <div v-else class="cam-list" data-sp-test="camera-album-list">
            <button
              v-for="(item, index) in albumItems"
              :key="item.id"
              type="button"
              class="cam-row"
              :data-sp-test="'camera-photo-' + index"
              :data-media-id="item.id"
              :data-kind="item.kind"
              :aria-label="'查看' + (item.kind === 'video' ? '视频' : '照片') + '：' + item.caption"
              :title="item.caption"
              @click="onOpenItem(item.id)"
            >
              <span class="cam-row-thumb">
                <img v-if="mediaImageDataUrl(item)" class="cam-row-img" :src="mediaImageDataUrl(item)" alt="" aria-hidden="true" />
                <SceneArt v-else :scene="item.scene" :zoom="item.zoom" :filter="item.filter" :lens="item.lens" :palette="item.palette" :raw="false" />
                <span v-if="item.kind === 'video'" class="cam-row-play" aria-hidden="true">▶</span>
              </span>
              <span class="cam-row-main">
                <span class="cam-row-caption">{{ item.caption }}</span>
                <span class="cam-row-meta">
                  <i class="cam-row-kind" :class="{ 'is-video': item.kind === 'video' }">{{ item.kind === 'video' ? '视频' : modeLabel(item.mode) }}</i>
                  <span>{{ zoomLabel(item.zoom) }}</span>
                  <span>{{ filterLabel(item.filter) }}</span>
                  <span>{{ lensLabel(item.lens) }}</span>
                </span>
                <span class="cam-row-time">{{ formatMediaShortTime(item) }}<template v-if="item.kind === 'video'"> · {{ formatDuration(videoDuration(item)) }}</template></span>
              </span>
              <svg class="cam-row-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
            </button>
          </div>

          <div v-if="albumItems.length > 0" class="cam-album-foot">
            <span class="cam-album-summary">{{ counts.photos }} 张照片 · {{ counts.videos }} 段视频</span>
            <button type="button" class="cam-clear-btn" data-sp-test="camera-album-clear" :aria-label="'清空相册，共' + counts.total + '项'" title="清空相册" @click="askClear">
              <svg width="13" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
              清空相册
            </button>
          </div>
        </div>
      </template>

      <!-- 详情 / 编辑配文 -->
      <template v-else>
        <header class="cam-album-head">
          <button type="button" class="cam-head-link" data-sp-test="camera-album-detail-back" aria-label="返回相册" title="返回相册" @click="onDetailBack">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
            <span>相册</span>
          </button>
          <div class="cam-album-title">
            <b>{{ detail.kind === 'video' ? '视频' : '照片' }}</b>
            <span data-sp-test="camera-detail-index">{{ detailIndex + 1 }} / {{ albumItems.length }}</span>
          </div>
          <button type="button" class="cam-head-link cam-head-link--right" data-sp-test="camera-album-close" aria-label="关闭相册，返回相机" title="关闭相册，返回相机" @click="onCloseAlbum">
            <span>相机</span>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7M12 5v15" /></svg>
          </button>
        </header>

        <div class="cam-detail-body" data-sp-test="camera-album-detail" :data-media-id="detail.id" :data-kind="detail.kind">
          <div class="cam-detail-stage">
            <div class="cam-detail-art" :class="{ 'is-cinematic': detail.mode === 'cinematic' }">
              <img
                v-if="mediaImageDataUrl(detail)"
                class="cam-detail-img"
                :src="mediaImageDataUrl(detail)"
                :alt="detail.caption"
              />
              <SceneArt
                v-else
                class="cam-detail-art-inner"
                :scene="detail.scene"
                :zoom="detail.zoom"
                :filter="detail.filter"
                :lens="detail.lens"
                :palette="detail.palette"
                :raw="detail.raw"
              />
              <span v-if="detail.kind === 'video'" class="cam-detail-play" aria-hidden="true">▶ {{ formatDuration(videoDuration(detail)) }}</span>
            </div>
            <button v-if="albumItems.length > 1" type="button" class="cam-detail-nav cam-detail-nav--prev" data-sp-test="camera-detail-prev" aria-label="上一条" title="上一条" @click="onStep(-1)">‹</button>
            <button v-if="albumItems.length > 1" type="button" class="cam-detail-nav cam-detail-nav--next" data-sp-test="camera-detail-next" aria-label="下一条" title="下一条" @click="onStep(1)">›</button>
          </div>

          <div class="cam-detail-meta">
            <span class="cam-meta-pill cam-meta-pill--accent" data-sp-test="camera-detail-kind">{{ detail.kind === 'video' ? '视频' : modeLabel(detail.mode) }}</span>
            <span class="cam-meta-pill" data-sp-test="camera-detail-zoom">{{ zoomLabel(detail.zoom) }}</span>
            <span class="cam-meta-pill" data-sp-test="camera-detail-filter">{{ filterLabel(detail.filter) }}</span>
            <span class="cam-meta-pill">{{ lensLabel(detail.lens) }}</span>
            <span class="cam-meta-pill">{{ detail.sceneName }}</span>
            <span v-if="detail.raw" class="cam-meta-pill cam-meta-pill--raw">RAW</span>
          </div>

          <dl class="cam-detail-rows">
            <div class="cam-detail-row">
              <dt>时间</dt>
              <dd data-sp-test="camera-detail-time">{{ formatMediaTime(detail) }}</dd>
            </div>
            <div class="cam-detail-row">
              <dt>模式</dt>
              <dd>{{ detail.kind === 'video' ? '视频' : modeLabel(detail.mode) }} · {{ detail.sceneName }} · {{ lensLabel(detail.lens) }}{{ detail.lens === 'front' ? '（镜像）' : '' }}</dd>
            </div>
            <div v-if="detail.kind === 'video'" class="cam-detail-row">
              <dt>时长</dt>
              <dd data-sp-test="camera-detail-duration">{{ formatDuration(videoDuration(detail)) }}</dd>
            </div>
            <div v-if="detail.characters && detail.characters.length > 0" class="cam-detail-row">
              <dt>画面人物</dt>
              <dd data-sp-test="camera-detail-characters">{{ detail.characters.join('、') }}</dd>
            </div>
            <div class="cam-detail-row">
              <dt>来源</dt>
              <dd data-sp-test="camera-detail-source">{{ detail.source === 'ai' ? (mediaImageDataUrl(detail) ? 'AI 真实生图' : 'AI 相机 · 本地场景还原') : '本地模拟拍摄' }}</dd>
            </div>
          </dl>

          <label class="cam-caption-label" for="cam-caption-input">配文</label>
          <div class="cam-caption-edit">
            <input
              id="cam-caption-input"
              class="cam-caption-input"
              data-sp-test="camera-caption-input"
              type="text"
              :value="captionDraft"
              :maxlength="CAMERA_CAPTION_MAX"
              placeholder="给这条回忆写一句话…"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              aria-label="编辑配文"
              @input="onCaptionInput"
              @blur="commitCaption(true)"
              @keydown.enter.prevent="onCaptionEnter"
            />
            <button type="button" class="cam-caption-save" data-sp-test="camera-caption-save" aria-label="保存配文" title="保存配文" @click="onCaptionSave">保存</button>
          </div>
          <p class="cam-caption-hint">配文会实时保存到相册；留空会显示为「{{ detail.kind === 'video' ? '未命名视频' : '未命名照片' }}」。</p>

          <div class="cam-detail-actions">
            <button type="button" class="cam-delete-btn" data-sp-test="camera-delete" aria-label="删除这条回忆" title="删除这条回忆" @click="askDelete(detail)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
              删除这条回忆
            </button>
            <button v-if="albumItems.length > 1" type="button" class="cam-next-btn" aria-label="查看下一条" title="查看下一条" @click="onStep(1)">
              下一条
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- ============================ 根级浮层 ============================ -->
    <!-- 快门白闪 -->
    <div v-if="flashKey" :key="flashKey" class="cam-flash" aria-hidden="true"></div>

    <!-- 提示 -->
    <div v-if="notice" class="cam-toast" :class="{ 'cam-toast--album': albumOpen }" role="status" aria-live="polite" data-sp-test="camera-notice">{{ notice }}</div>

    <!-- 拍摄描述面板（旧版「拍摄描述」等价物） -->
    <div v-if="draftOpen" class="cam-overlay cam-overlay--sheet" data-sp-test="camera-draft-overlay" @click.self="closeDraft(false)">
      <div class="cam-draft-sheet" role="dialog" aria-modal="true" aria-labelledby="cam-draft-title" data-sp-test="camera-draft-panel">
        <header class="cam-draft-head">
          <button type="button" class="cam-draft-head-btn" data-sp-test="camera-draft-cancel" @click="closeDraft(false)">取消</button>
          <b id="cam-draft-title">拍摄描述</b>
          <button type="button" class="cam-draft-head-btn is-primary" data-sp-test="camera-draft-save" @click="applyDraft">保存</button>
        </header>

        <div class="cam-draft-body">
          <div class="cam-draft-people">
            <div class="cam-draft-people-head">
              <span class="cam-draft-section-title">画面人物（可选）</span>
              <button
                type="button"
                class="cam-draft-clear"
                data-sp-test="camera-draft-people-clear"
                :disabled="draft.characters.length === 0"
                @click="onClearPeople"
              >清空</button>
            </div>
            <div v-if="draftPeople.length === 0" class="cam-draft-people-empty" data-sp-test="camera-draft-people-empty">未读取到人物列表</div>
            <div v-else class="cam-draft-chips" role="list">
              <button
                v-for="person in draftPeople"
                :key="person.name"
                type="button"
                role="listitem"
                class="cam-draft-chip"
                :class="{ 'is-selected': draft.characters.includes(person.name), 'is-user': person.isUser }"
                :data-sp-test="`camera-draft-person-${person.name}`"
                :aria-pressed="draft.characters.includes(person.name)"
                @click="onTogglePerson(person.name)"
              >
                <span class="cam-draft-chip-name">{{ person.label }}</span>
                <span v-if="draft.characters.includes(person.name)" class="cam-draft-chip-check" aria-hidden="true">✓</span>
              </button>
            </div>
          </div>

          <label class="cam-draft-desc">
            <span class="cam-draft-section-title">描述（可选）</span>
            <textarea
              ref="draftTextarea"
              v-model="draftDescription"
              class="cam-draft-textarea"
              data-sp-test="camera-draft-textarea"
              rows="4"
              :maxlength="CAMERA_DESCRIPTION_MAX"
              placeholder="描述你想拍摄的画面…"
              aria-label="拍摄描述"
            ></textarea>
            <span class="cam-draft-count">{{ draftDescription.length }}/{{ CAMERA_DESCRIPTION_MAX }}</span>
          </label>

          <p class="cam-draft-hint">描述会作为下一次快门的配文，并按描述自动匹配本地场景；不会调用摄像头或绘图 API。</p>

          <div class="cam-draft-ai">
            <button
              type="button"
              class="cam-draft-ai-btn"
              data-sp-test="camera-generate-scene"
              :disabled="generatingScene"
              @click="runGenerateScene"
            >{{ generatingScene ? 'AI 生成中…' : '🤖 AI 生成画面' }}</button>
            <button
              type="button"
              class="cam-draft-ai-btn"
              data-sp-test="camera-ai-image"
              :disabled="generatingImage"
              :aria-label="'用绘图配置把描述生成真实照片并保存到相册' + (generatingImage ? '（生成中）' : '')"
              :title="'用「设置 → 绘图配置」生成真实照片（最长 2 分钟）'"
              @click="runGenerateImage"
            >{{ generatingImage ? '生成中…（最长 2 分钟）' : '📷 AI 生图' }}</button>
            <span class="cam-draft-ai-hint">用「设置 → API 配置」的外部 AI 把描述扩写成画面文本。</span>
            <span class="cam-draft-ai-hint">用「设置 → 绘图配置」把描述生成真实照片存入相册。</span>
            <div
              v-if="generateSceneNotice"
              class="cam-draft-ai-notice"
              :class="{ ok: generateSceneNoticeOk, error: !generateSceneNoticeOk }"
              role="status"
              data-sp-test="camera-generate-notice"
            >{{ generateSceneNotice }}</div>
            <div
              v-if="generateImageNotice"
              class="cam-draft-ai-notice"
              :class="{ ok: generateImageNoticeOk, error: !generateImageNoticeOk }"
              role="status"
              data-sp-test="camera-ai-image-notice"
            >{{ generateImageNotice }}</div>
          </div>

          <button
            v-if="!draftEmpty"
            type="button"
            class="cam-draft-reset"
            data-sp-test="camera-draft-reset"
            @click="onResetDraft"
          >清空拍摄描述与画面人物</button>
        </div>
      </div>
    </div>

    <!-- 删除 / 清空 确认 -->
    <div v-if="confirmState" class="cam-overlay" data-sp-test="camera-confirm-overlay" @click.self="cancelConfirm">
      <div class="cam-dialog" role="dialog" aria-modal="true" :aria-label="confirmState.type === 'clear' ? '清空相册确认' : '删除确认'" data-sp-test="camera-confirm-dialog" :data-confirm-type="confirmState.type">
        <span class="cam-dialog-ico" :class="{ 'is-danger': confirmState.type === 'delete' }" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>
        </span>
        <template v-if="confirmState.type === 'delete'">
          <h3>删除这条回忆？</h3>
          <p class="cam-dialog-quote">「{{ confirmState.caption }}」</p>
          <p class="cam-dialog-desc">删除后无法恢复，照片 / 视频会从相册中移除。</p>
        </template>
        <template v-else>
          <h3>清空整个相册？</h3>
          <p class="cam-dialog-desc">将删除相册里全部 {{ counts.total }} 项（{{ counts.photos }} 张照片、{{ counts.videos }} 段视频），删除后无法恢复。</p>
        </template>
        <div class="cam-dialog-actions">
          <button
            type="button"
            class="cam-dialog-btn cam-dialog-btn--ghost"
            :data-sp-test="confirmState.type === 'clear' ? 'camera-clear-cancel' : 'camera-delete-cancel'"
            :aria-label="confirmState.type === 'clear' ? '取消清空' : '取消删除'"
            @click="cancelConfirm"
          >取消</button>
          <button
            type="button"
            class="cam-dialog-btn cam-dialog-btn--danger"
            :data-sp-test="confirmState.type === 'clear' ? 'camera-clear-confirm' : 'camera-delete-confirm'"
            :aria-label="confirmDeleteLabel()"
            @click="onConfirm"
          >{{ confirmState.type === 'clear' ? '清空' : '删除' }}</button>
        </div>
      </div>
    </div>

    <!-- 录制中离开确认 -->
    <div v-if="leaveConfirmOpen" class="cam-overlay" data-sp-test="camera-leave-overlay" @click.self="cancelLeave">
      <div class="cam-dialog" role="dialog" aria-modal="true" aria-label="正在录制视频" data-sp-test="camera-leave-dialog">
        <span class="cam-dialog-ico is-rec" aria-hidden="true"><i class="cam-rec-dot"></i></span>
        <h3>正在录制视频</h3>
        <p class="cam-dialog-desc">已录制 {{ recTime }}。离开相机会停止录制，并把当前片段保存到相册。</p>
        <div class="cam-dialog-actions">
          <button type="button" class="cam-dialog-btn cam-dialog-btn--ghost" data-sp-test="camera-leave-cancel" aria-label="继续录制" @click="cancelLeave">继续录制</button>
          <button type="button" class="cam-dialog-btn cam-dialog-btn--danger" data-sp-test="camera-leave-confirm" aria-label="停止录制并离开" @click="confirmLeave">停止并离开</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cam-app {
  position: relative;
  flex: 1 1 auto;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-top: 36px;
  background: radial-gradient(130% 48% at 50% 0%, #17171f 0%, #09090c 56%, #050507 100%);
  color: #f5f5f7;
  font-family: inherit;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}
.cam-app button {
  font-family: inherit;
  -webkit-tap-highlight-color: transparent;
}
.cam-app button:focus-visible {
  outline: 2px solid #ffd60a;
  outline-offset: 2px;
}
.cam-app button:disabled {
  opacity: 0.45;
  cursor: default;
}

/* ---------- 顶部栏 ---------- */
.cam-topbar {
  flex: 0 0 auto;
  height: 46px;
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 2px 28px 0 8px;
}
.cam-iconbtn {
  flex: none;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #fff;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease;
}
.cam-iconbtn:hover {
  background: rgba(255, 255, 255, 0.09);
}
.cam-iconbtn:active {
  transform: scale(0.9);
  background: rgba(255, 255, 255, 0.14);
}
.cam-top-btn {
  height: 34px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.cam-top-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}
.cam-top-btn:active {
  transform: scale(0.95);
}
.cam-flash-btn.is-on {
  color: #ffd60a;
}
.cam-flash-btn.is-off {
  color: rgba(255, 255, 255, 0.4);
}
.cam-flash-btn.is-off svg {
  opacity: 0.55;
}
.cam-flash-text {
  white-space: nowrap;
}
.cam-raw-btn {
  flex: none;
  height: 28px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.86);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.6px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
}
.cam-raw-btn:hover {
  background: rgba(255, 255, 255, 0.13);
}
.cam-raw-btn:active {
  transform: scale(0.94);
}
.cam-raw-btn.is-on {
  background: #f4f4f6;
  border-color: #f4f4f6;
  color: #08080b;
  box-shadow: 0 2px 10px rgba(255, 255, 255, 0.2);
}
.cam-lens-btn {
  flex: none;
  margin-left: auto;
  height: 34px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0 11px 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease;
}
.cam-lens-btn:hover {
  background: rgba(255, 255, 255, 0.13);
}
.cam-lens-btn:active {
  transform: scale(0.94);
}

/* ---------- 取景框 ---------- */
.cam-viewfinder {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  margin: 3px 12px 6px;
  border-radius: 24px;
  overflow: hidden;
  background: #08090f;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(255, 255, 255, 0.03);
  cursor: crosshair;
  transition: box-shadow 0.25s ease, border-color 0.25s ease;
}
.cam-viewfinder--rec {
  border-color: rgba(255, 69, 58, 0.5);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 69, 58, 0.22), inset 0 0 0 1px rgba(255, 69, 58, 0.12);
}
.cam-vf-art {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.cam-vf-grid {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0.6;
  background-image:
    linear-gradient(to right, transparent 33.1%, rgba(255, 255, 255, 0.17) 33.3%, transparent 33.6%, transparent 66.4%, rgba(255, 255, 255, 0.17) 66.6%, transparent 66.9%),
    linear-gradient(to bottom, transparent 33.1%, rgba(255, 255, 255, 0.17) 33.3%, transparent 33.6%, transparent 66.4%, rgba(255, 255, 255, 0.17) 66.6%, transparent 66.9%);
}
.cam-cine-bar {
  position: absolute;
  left: 0;
  right: 0;
  height: 22px;
  z-index: 2;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.84), rgba(0, 0, 0, 0.08));
  pointer-events: none;
}
.cam-cine-bar--top {
  top: 0;
}
.cam-cine-bar--bottom {
  bottom: 0;
  transform: rotate(180deg);
}
.cam-vf-top {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  z-index: 4;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  pointer-events: none;
}
.cam-vf-top > * {
  pointer-events: auto;
}
.cam-scene-wrap {
  min-width: 0;
  max-width: 64%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}
.cam-scene-btn {
  max-width: 100%;
  height: 30px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(8, 8, 14, 0.46);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #fff;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
  cursor: pointer;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
  transition: background 0.15s ease, transform 0.12s ease;
}
.cam-scene-btn:hover {
  background: rgba(8, 8, 14, 0.66);
}
.cam-scene-btn:active {
  transform: scale(0.95);
}
.cam-scene-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.35);
}
.cam-scene-name {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.cam-scene-swap {
  flex: none;
  font-size: 11px;
  opacity: 0.62;
}
.cam-scene-sub {
  max-width: 100%;
  padding-left: 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 9.5px;
  letter-spacing: 0.3px;
  color: rgba(255, 255, 255, 0.66);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}
.cam-vf-badges {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}
.cam-rec {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 27px;
  padding: 0 9px;
  border-radius: 8px;
  border: 1px solid rgba(255, 69, 58, 0.62);
  background: rgba(22, 6, 6, 0.62);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #fff;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.6px;
  box-shadow: 0 0 18px rgba(255, 69, 58, 0.28);
}
.cam-rec-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff453a;
  box-shadow: 0 0 7px rgba(255, 69, 58, 0.9);
  animation: cam-blink 1s ease-in-out infinite;
}
.cam-rec-time {
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: 0.4px;
  color: #ffe9e6;
}
.cam-chip {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(8, 8, 14, 0.42);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.86);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.3px;
}
.cam-chip--raw {
  border-color: rgba(255, 214, 10, 0.45);
  color: #ffd60a;
  font-weight: 800;
  letter-spacing: 0.5px;
}
.cam-rec-hint {
  position: absolute;
  left: 50%;
  bottom: 54px;
  z-index: 5;
  transform: translateX(-50%);
  max-width: 88%;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(22, 6, 6, 0.66);
  border: 1px solid rgba(255, 69, 58, 0.32);
  color: #ffe2df;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  pointer-events: none;
}
.cam-focus {
  position: absolute;
  z-index: 3;
  width: 52px;
  height: 52px;
  margin: -26px 0 0 -26px;
  border: 1.5px solid #ffd60a;
  border-radius: 8px;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(0, 0, 0, 0.28);
  pointer-events: none;
  animation: cam-focus 0.72s ease-out both;
}
.cam-focus::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 4px;
  height: 4px;
  margin: -2px 0 0 -2px;
  border-radius: 50%;
  background: #ffd60a;
}
.cam-zoom-row {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 12px;
  z-index: 5;
  display: flex;
  justify-content: center;
  gap: 7px;
  padding: 0 10px;
  pointer-events: none;
}
.cam-zoom-btn {
  pointer-events: auto;
  min-width: 42px;
  height: 32px;
  padding: 0 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(8, 8, 14, 0.5);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.2px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease, border-color 0.15s ease;
}
.cam-zoom-btn:hover {
  background: rgba(8, 8, 14, 0.72);
}
.cam-zoom-btn:active {
  transform: scale(0.92);
}
.cam-zoom-btn.is-active {
  background: #ff9f0a;
  border-color: #ff9f0a;
  color: #17110a;
  box-shadow: 0 4px 14px rgba(255, 159, 10, 0.38);
}

/* ---------- 连拍档位 ---------- */
.cam-burst-row {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 52px;
  z-index: 5;
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  pointer-events: none;
}
.cam-burst-btn {
  pointer-events: auto;
  height: 26px;
  padding: 0 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(8, 8, 14, 0.46);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: rgba(255, 255, 255, 0.78);
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease, border-color 0.15s ease;
}
.cam-burst-btn:hover { background: rgba(8, 8, 14, 0.68); color: #fff; }
.cam-burst-btn:active { transform: scale(0.92); }
.cam-burst-btn.is-active {
  background: rgba(255, 214, 10, 0.92);
  border-color: rgba(255, 214, 10, 0.92);
  color: #1a1500;
  box-shadow: 0 3px 12px rgba(255, 214, 10, 0.3);
}

/* ---------- 模式 tabs ---------- */
.cam-modes {
  flex: 0 0 auto;
  display: flex;
  align-items: stretch;
  gap: 2px;
  padding: 0 14px;
}
.cam-mode {
  flex: 1 1 0;
  position: relative;
  height: 36px;
  padding: 0 0 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.58);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s ease, transform 0.12s ease;
}
.cam-mode:hover {
  color: rgba(255, 255, 255, 0.86);
}
.cam-mode:active {
  transform: scale(0.94);
}
.cam-mode.is-active {
  color: #ff9f0a;
  font-weight: 800;
}
.cam-mode.is-active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  border-radius: 50%;
  background: #ff9f0a;
  box-shadow: 0 0 8px rgba(255, 159, 10, 0.85);
}

/* ---------- 底栏 ---------- */
.cam-bottom {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px;
  padding: 4px 22px 14px;
}
.cam-side-btn {
  justify-self: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: none;
  background: transparent;
  color: #fff;
  cursor: pointer;
}
.cam-side-box {
  position: relative;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.82);
  overflow: hidden;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.32);
  transition: transform 0.12s ease, border-color 0.15s ease;
}
.cam-side-btn:hover .cam-side-box {
  border-color: rgba(255, 255, 255, 0.42);
}
.cam-side-btn:active .cam-side-box {
  transform: scale(0.92);
}
.cam-side-art {
  position: absolute;
  inset: 0;
}
.cam-side-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cam-thumb-play {
  position: absolute;
  left: 5px;
  bottom: 5px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 17px;
  padding: 0 5px;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 8px;
  line-height: 1;
}
.cam-album-count {
  position: absolute;
  right: 3px;
  top: 3px;
  z-index: 4;
  min-width: 19px;
  height: 19px;
  padding: 0 5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #ff9f0a;
  color: #17110a;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}
.cam-album-count.is-zero {
  background: rgba(0, 0, 0, 0.58);
  color: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.16);
}
.cam-bottom-label {
  font-size: 10px;
  line-height: 1;
  letter-spacing: 0.4px;
  color: rgba(255, 255, 255, 0.66);
}
.cam-filter-swatch {
  background: rgba(255, 255, 255, 0.08);
}
.cam-filter-glyph {
  position: relative;
  z-index: 2;
  font-size: 22px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.94);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.55);
}
.cam-filter-swatch::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.34));
}
.cam-shutter-wrap {
  justify-self: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cam-shutter {
  position: relative;
  width: 76px;
  height: 76px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 4px solid #fff;
  background: rgba(0, 0, 0, 0.2);
  cursor: pointer;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55), 0 5px 20px rgba(0, 0, 0, 0.45);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.1s ease;
  -webkit-tap-highlight-color: transparent;
}
.cam-shutter-inner {
  width: 58px;
  height: 58px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.12s ease, background 0.16s ease;
}
.cam-shutter:hover .cam-shutter-inner {
  transform: scale(1.03);
}
.cam-shutter:active .cam-shutter-inner {
  transform: scale(0.86);
}
.cam-shutter--video .cam-shutter-inner {
  background: #ff453a;
}
.cam-shutter-recdot {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 32%, #ff8379 0%, #ff453a 46%, #d92b21 100%);
}
.cam-shutter--rec {
  border-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55), 0 0 0 4px rgba(255, 69, 58, 0.22), 0 0 26px rgba(255, 69, 58, 0.42);
}
.cam-shutter--rec .cam-shutter-inner {
  background: #fff;
  animation: cam-shutter-pulse 1.4s ease-in-out infinite;
}
.cam-shutter-stop {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: #ff453a;
  box-shadow: 0 1px 5px rgba(255, 69, 58, 0.45);
}

/* ---------- 相册：通用 ---------- */
.cam-album {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.cam-album-head {
  flex: 0 0 auto;
  height: 48px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 28px 0 8px;
}
.cam-head-link {
  flex: none;
  height: 36px;
  display: inline-flex;
  align-items: center;
  gap: 1px;
  padding: 0 8px 0 4px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.cam-head-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.cam-head-link:active {
  transform: scale(0.95);
}
.cam-head-link--right {
  padding: 0 4px 0 8px;
  gap: 3px;
}
.cam-album-title {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-left: 2px;
}
.cam-album-title b {
  font-size: 19px;
  font-weight: 800;
  letter-spacing: 0.4px;
  color: #fff;
}
.cam-album-title span {
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.48);
  letter-spacing: 0.3px;
  white-space: nowrap;
}
.cam-album-tools {
  flex: none;
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.cam-view-btn {
  width: 30px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: rgba(255, 255, 255, 0.58);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.cam-view-btn:hover {
  color: #fff;
}
.cam-view-btn:active {
  transform: scale(0.93);
}
.cam-view-btn.is-active {
  background: #f4f4f6;
  color: #0b0b0f;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.cam-album-body {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* ---------- 相册：空态 ---------- */
.cam-album-empty {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px 34px 48px;
  text-align: center;
}
.cam-empty-ico {
  width: 78px;
  height: 78px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  border-radius: 26px;
  background: radial-gradient(circle at 34% 28%, #2c2c3c 0%, #17171f 62%, #0e0e14 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.68);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}
.cam-album-empty h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.3px;
}
.cam-album-empty p {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.52);
}
.cam-empty-back {
  margin-top: 10px;
  height: 38px;
  padding: 0 26px;
  border-radius: 999px;
  border: none;
  background: #ff9f0a;
  color: #17110a;
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 5px 16px rgba(255, 159, 10, 0.32);
  transition: transform 0.12s ease, filter 0.15s ease;
}
.cam-empty-back:hover {
  filter: brightness(1.06);
}
.cam-empty-back:active {
  transform: scale(0.95);
}

/* ---------- 相册：网格 ---------- */
.cam-grid {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px 10px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: start;
  gap: 9px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
}
.cam-tile {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 15px;
  overflow: hidden;
  background: #111219;
  color: #fff;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.32);
  transition: transform 0.14s ease, border-color 0.15s ease;
}
.cam-tile:hover {
  border-color: rgba(255, 255, 255, 0.3);
}
.cam-tile:active {
  transform: scale(0.975);
}
.cam-tile > :deep(.scene-art) {
  position: absolute;
  inset: 0;
}
.cam-tile-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cam-tile-duration {
  position: absolute;
  top: 7px;
  right: 7px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  height: 21px;
  padding: 0 7px;
  border-radius: 7px;
  background: rgba(0, 0, 0, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.3px;
  line-height: 1;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.cam-tile-scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 58%;
  z-index: 2;
  background: linear-gradient(180deg, transparent 0%, rgba(3, 4, 9, 0.5) 46%, rgba(3, 4, 9, 0.9) 100%);
  pointer-events: none;
}
.cam-tile-caption {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 21px;
  z-index: 3;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.15px;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}
.cam-tile-meta {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 7px;
  z-index: 3;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 8.5px;
  letter-spacing: 0.3px;
  color: rgba(255, 255, 255, 0.56);
}

/* ---------- 相册：列表 ---------- */
.cam-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
}
.cam-row {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.055);
  color: #fff;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
}
.cam-row:hover {
  background: rgba(255, 255, 255, 0.09);
  border-color: rgba(255, 255, 255, 0.2);
}
.cam-row:active {
  transform: scale(0.985);
}
.cam-row-thumb {
  position: relative;
  flex: none;
  width: 62px;
  height: 62px;
  border-radius: 11px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #111219;
}
.cam-row-thumb > :deep(.scene-art) {
  position: absolute;
  inset: 0;
}
.cam-row-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cam-row-play {
  position: absolute;
  right: 4px;
  bottom: 4px;
  z-index: 3;
  width: 17px;
  height: 17px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.62);
  color: #fff;
  font-size: 7px;
  line-height: 1;
}
.cam-row-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cam-row-caption {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.45;
  color: #fff;
  overflow-wrap: anywhere;
}
.cam-row-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  font-size: 9px;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.5);
}
.cam-row-kind {
  font-style: normal;
  height: 17px;
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  border-radius: 5px;
  background: rgba(255, 159, 10, 0.16);
  color: #ffb84d;
  font-size: 9px;
  font-weight: 700;
}
.cam-row-kind.is-video {
  background: rgba(255, 69, 58, 0.16);
  color: #ff8e86;
}
.cam-row-time {
  font-size: 9.5px;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.4);
}
.cam-row-chevron {
  flex: none;
  color: rgba(255, 255, 255, 0.3);
}

/* 相册底部统计 / 清空 */
.cam-album-foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 18px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(5, 5, 8, 0.6);
}
.cam-album-summary {
  font-size: 10px;
  letter-spacing: 0.3px;
  color: rgba(255, 255, 255, 0.42);
}
.cam-clear-btn {
  height: 30px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: transparent;
  color: rgba(255, 255, 255, 0.5);
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
}
.cam-clear-btn:hover {
  color: #ff8e86;
  border-color: rgba(255, 69, 58, 0.36);
  background: rgba(255, 69, 58, 0.08);
}
.cam-clear-btn:active {
  transform: scale(0.95);
}

/* ---------- 相册：详情 ---------- */
.cam-detail-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
}
.cam-detail-stage {
  position: relative;
  flex: none;
}
.cam-detail-art {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #0b0c16;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.5);
}
.cam-detail-art-inner {
  position: absolute;
  inset: 0;
}
.cam-detail-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cam-detail-art.is-cinematic::before,
.cam-detail-art.is-cinematic::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 16%;
  z-index: 7;
  background: #050508;
  pointer-events: none;
}
.cam-detail-art.is-cinematic::before {
  top: 0;
}
.cam-detail-art.is-cinematic::after {
  bottom: 0;
}
.cam-detail-play {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 8;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 9px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.3px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}
.cam-detail-nav {
  position: absolute;
  top: 50%;
  z-index: 9;
  width: 32px;
  height: 44px;
  margin-top: -22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(8, 8, 14, 0.5);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #fff;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease;
}
.cam-detail-nav:hover {
  background: rgba(8, 8, 14, 0.76);
}
.cam-detail-nav:active {
  transform: scale(0.92);
}
.cam-detail-nav--prev {
  left: 8px;
}
.cam-detail-nav--next {
  right: 8px;
}
.cam-detail-meta {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding-top: 1px;
}
.cam-meta-pill {
  display: inline-flex;
  align-items: center;
  height: 23px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.78);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.2px;
  line-height: 1;
  white-space: nowrap;
}
.cam-meta-pill--accent {
  background: rgba(255, 159, 10, 0.16);
  border-color: rgba(255, 159, 10, 0.3);
  color: #ffb84d;
  font-weight: 700;
}
.cam-meta-pill--raw {
  background: rgba(255, 255, 255, 0.86);
  border-color: transparent;
  color: #0a0a0d;
  font-weight: 800;
  letter-spacing: 0.5px;
}
.cam-detail-rows {
  flex: none;
  margin: 0;
  padding: 8px 11px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-radius: 13px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(255, 255, 255, 0.045);
}
.cam-detail-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 11px;
  line-height: 1.5;
}
.cam-detail-row dt {
  flex: none;
  width: 30px;
  color: rgba(255, 255, 255, 0.42);
  letter-spacing: 0.3px;
}
.cam-detail-row dd {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: rgba(255, 255, 255, 0.88);
  font-weight: 500;
  overflow-wrap: anywhere;
}
.cam-caption-label {
  flex: none;
  margin-top: 1px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.6px;
  color: rgba(255, 255, 255, 0.48);
}
.cam-caption-edit {
  flex: none;
  display: flex;
  gap: 6px;
}
.cam-caption-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.4;
  outline: none;
  user-select: text;
  -webkit-user-select: text;
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}
.cam-caption-input::placeholder {
  color: rgba(255, 255, 255, 0.32);
}
.cam-caption-input:focus {
  border-color: rgba(255, 159, 10, 0.72);
  background: rgba(255, 255, 255, 0.09);
  box-shadow: 0 0 0 3px rgba(255, 159, 10, 0.14);
}
.cam-caption-save {
  flex: none;
  height: 38px;
  padding: 0 14px;
  border-radius: 12px;
  border: none;
  background: #ff9f0a;
  color: #17110a;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.4px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 159, 10, 0.26);
  transition: transform 0.12s ease, filter 0.15s ease;
}
.cam-caption-save:hover {
  filter: brightness(1.06);
}
.cam-caption-save:active {
  transform: scale(0.95);
}
.cam-caption-hint {
  flex: none;
  margin: -3px 2px 0;
  font-size: 9.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.36);
}
.cam-detail-actions {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 1px;
}
.cam-delete-btn {
  height: 36px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0 12px;
  border-radius: 11px;
  border: 1px solid rgba(255, 69, 58, 0.26);
  background: rgba(255, 69, 58, 0.09);
  color: #ff918a;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.cam-delete-btn:hover {
  background: rgba(255, 69, 58, 0.18);
  color: #ffb3ad;
}
.cam-delete-btn:active {
  transform: scale(0.95);
}
.cam-next-btn {
  height: 36px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 12px;
  border-radius: 11px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: transparent;
  color: rgba(255, 255, 255, 0.72);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.cam-next-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.cam-next-btn:active {
  transform: scale(0.95);
}

/* ---------- 根级浮层：白闪 / toast / 弹层 ---------- */
.cam-flash {
  position: absolute;
  inset: 0;
  z-index: 40;
  background: #fff;
  pointer-events: none;
  animation: cam-flash 0.3s ease-out both;
}
.cam-toast {
  position: absolute;
  left: 50%;
  bottom: 104px;
  z-index: 60;
  transform: translateX(-50%);
  max-width: 86%;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(28, 28, 35, 0.95);
  color: #fff;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  pointer-events: none;
  animation: cam-toast-in 0.22s ease-out both;
}
.cam-toast--album {
  bottom: 26px;
}
.cam-overlay {
  position: absolute;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 26px;
  background: rgba(0, 0, 0, 0.64);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  animation: cam-fade-in 0.16s ease-out both;
}
.cam-overlay--sheet {
  align-items: flex-end;
  padding: 12px;
}

/* ---------- 拍摄描述 ---------- */
.cam-draft-btn {
  position: absolute;
  left: 50%;
  bottom: 90px;
  transform: translateX(-50%);
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: calc(100% - 40px);
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(8, 8, 14, 0.46);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: rgba(255, 255, 255, 0.76);
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.cam-draft-btn:hover { background: rgba(8, 8, 14, 0.68); color: #fff; }
.cam-draft-btn.has-draft {
  border-color: rgba(255, 214, 10, 0.5);
  color: #ffd60a;
}
.cam-draft-btn-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cam-draft-sheet {
  width: 100%;
  max-height: 92%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: linear-gradient(180deg, #22222b 0%, #17171d 100%);
  color: #fff;
  box-shadow: 0 22px 50px rgba(0, 0, 0, 0.62);
  animation: cam-dialog-in 0.2s ease-out both;
}
.cam-draft-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 12px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.cam-draft-head b {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.2px;
}
.cam-draft-head-btn {
  flex: none;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.8);
  font: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
}
.cam-draft-head-btn.is-primary {
  border-color: transparent;
  background: #ffd60a;
  color: #1a1500;
}
.cam-draft-head-btn:disabled { opacity: 0.45; cursor: default; }
.cam-draft-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cam-draft-section-title {
  display: block;
  margin-bottom: 7px;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: rgba(255, 255, 255, 0.62);
}
.cam-draft-people-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.cam-draft-people-head .cam-draft-section-title { margin-bottom: 0; }
.cam-draft-clear {
  height: 22px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.7);
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
}
.cam-draft-people-empty {
  padding: 10px;
  border-radius: 10px;
  border: 1px dashed rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.55);
  font-size: 11px;
  text-align: center;
}
.cam-draft-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
  max-height: 118px;
  overflow-y: auto;
}
.cam-draft-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.86);
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.cam-draft-chip.is-user { border-color: rgba(106, 156, 186, 0.4); }
.cam-draft-chip.is-selected {
  background: rgba(255, 214, 10, 0.9);
  border-color: rgba(255, 214, 10, 0.9);
  color: #1a1500;
}
.cam-draft-chip-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cam-draft-chip-check { font-size: 10px; font-weight: 900; }
.cam-draft-desc { display: block; position: relative; }
.cam-draft-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 10px 20px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.13);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  font: inherit;
  font-size: 12px;
  line-height: 1.55;
  resize: none;
  outline: none;
}
.cam-draft-textarea::placeholder { color: rgba(255, 255, 255, 0.32); }
.cam-draft-textarea:focus { border-color: rgba(255, 214, 10, 0.55); }
.cam-draft-count {
  position: absolute;
  right: 9px;
  bottom: 7px;
  font-size: 9.5px;
  color: rgba(255, 255, 255, 0.4);
  pointer-events: none;
}
.cam-draft-hint {
  margin: 0;
  font-size: 10px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.42);
}
.cam-draft-ai {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: flex-start;
}
.cam-draft-ai-btn {
  height: 30px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid rgba(143, 184, 237, 0.45);
  background: rgba(108, 140, 213, 0.18);
  color: #cfe0ff;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.cam-draft-ai-btn:disabled { opacity: 0.55; cursor: default; }
.cam-draft-ai-hint {
  font-size: 9.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.38);
}
.cam-draft-ai-notice {
  align-self: stretch;
  padding: 5px 8px;
  border-radius: 8px;
  font-size: 10px;
  line-height: 1.5;
}
.cam-draft-ai-notice.ok { background: rgba(70, 200, 140, 0.14); border: 1px solid rgba(70, 200, 140, 0.4); color: #9be7c3; }
.cam-draft-ai-notice.error { background: rgba(255, 99, 99, 0.12); border: 1px solid rgba(255, 99, 99, 0.36); color: #ffb3b3; }
.cam-draft-reset {
  align-self: flex-start;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 99, 99, 0.34);
  background: rgba(255, 89, 89, 0.12);
  color: #ff9d9d;
  font: inherit;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}
.cam-dialog {
  width: 100%;
  max-width: 286px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 18px 16px 14px;
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: linear-gradient(180deg, #22222b 0%, #191920 100%);
  color: #fff;
  text-align: center;
  box-shadow: 0 22px 50px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.07);
  animation: cam-dialog-in 0.2s ease-out both;
}
.cam-dialog-ico {
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.cam-dialog-ico.is-danger {
  background: rgba(255, 69, 58, 0.14);
  color: #ff8e86;
  border-color: rgba(255, 69, 58, 0.26);
}
.cam-dialog-ico.is-rec {
  background: rgba(255, 69, 58, 0.14);
  border-color: rgba(255, 69, 58, 0.26);
}
.cam-dialog-ico.is-rec .cam-rec-dot {
  width: 13px;
  height: 13px;
}
.cam-dialog h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.3px;
  color: #fff;
}
.cam-dialog-quote {
  margin: 0;
  max-width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 11.5px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
  overflow-wrap: anywhere;
}
.cam-dialog-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.6);
  overflow-wrap: anywhere;
}
.cam-dialog-actions {
  width: 100%;
  display: flex;
  gap: 8px;
  margin-top: 9px;
}
.cam-dialog-btn {
  flex: 1 1 0;
  height: 40px;
  border-radius: 12px;
  border: none;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  transition: filter 0.15s ease, transform 0.12s ease;
}
.cam-dialog-btn:active {
  transform: scale(0.96);
}
.cam-dialog-btn--ghost {
  background: rgba(255, 255, 255, 0.09);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.cam-dialog-btn--ghost:hover {
  background: rgba(255, 255, 255, 0.14);
}
.cam-dialog-btn--danger {
  background: #ff453a;
  color: #fff;
  box-shadow: 0 5px 14px rgba(255, 69, 58, 0.3);
}
.cam-dialog-btn--danger:hover {
  filter: brightness(1.07);
}

@keyframes cam-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.28; }
}
@keyframes cam-focus {
  0% { opacity: 0; transform: scale(1.35); }
  18% { opacity: 1; transform: scale(1); }
  72% { opacity: 1; transform: scale(1); }
  100% { opacity: 0; transform: scale(0.94); }
}
@keyframes cam-flash {
  0% { opacity: 0.92; }
  100% { opacity: 0; }
}
@keyframes cam-shutter-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 69, 58, 0.34); }
  50% { box-shadow: 0 0 0 5px rgba(255, 69, 58, 0); }
}
@keyframes cam-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes cam-dialog-in {
  from { opacity: 0; transform: translateY(8px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes cam-toast-in {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}
</style>

<style>
/* 相机为深色全屏：共享状态栏在相机界面下改成白字，避免黑字叠在黑底上不可读。 */
.phone-wrapper:has(.cam-app) .phone-statusbar {
  color: #fff !important;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.62);
}
.phone-wrapper:has(.cam-app) .phone-screen {
  background: #050507;
}
</style>
