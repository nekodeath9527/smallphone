<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import {
  FALLBACK_DURATION_SECONDS,
  buildInviteCandidates,
  buildMusicViewModel,
  cyclePlayMode,
  endListenTogether,
  formatMusicTime,
  isUsableAudioUrl,
  nextTrackId,
  normalizeMusicState,
  playModeLabel,
  prevTrackId,
  progressPercent,
  removeMusicTrack,
  restoreMusicTrack,
  searchMusicTracks,
  setMusicCurrentTrack,
  setMusicPlayMode,
  setMusicProgress,
  setMusicVolume,
  startListenTogether,
  toggleMusicFavorite,
  toggleMusicMute,
  type MusicInviteCandidate,
  type MusicState,
  type MusicTrack,
} from './view-model';
import { generateListenTogetherReply } from './listen-dialogue';

type Panel = 'none' | 'queue' | 'search' | 'invite';
type QueueTab = 'all' | 'favorites' | 'removed';
type AudioStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

const vm = computed(() => buildMusicViewModel(phoneStore.state));
const currentTrack = computed(() => vm.value.currentTrack);
const favorites = computed(() => vm.value.favoriteIds);
const currentFavorite = computed(() => Boolean(currentTrack.value && favorites.value.includes(currentTrack.value.id)));
const listenTogether = computed(() => vm.value.listenTogether);
const inviteCandidates = computed(() => buildInviteCandidates(phoneStore.state));

const panel = ref<Panel>('none');
const queueTab = ref<QueueTab>('all');
const searchQuery = ref('');
const showVolume = ref(false);
const toast = ref('');
const playing = ref(false);
const progress = ref(0);
const runtimeDuration = ref(0);
const audioStatus = ref<AudioStatus>('idle');
const simulated = ref(false);
const inviteBroken = ref<Record<string, boolean>>({});
const searchInput = ref<HTMLInputElement | null>(null);

// 播放器运行时（不写入存档；存档只保存 currentTrackId / progress 等）。
let audio: HTMLAudioElement | null = null;
let simTimer: ReturnType<typeof setInterval> | null = null;
let loadTimer: ReturnType<typeof setTimeout> | null = null;
let toastTimer: ReturnType<typeof setTimeout> | null = null;
let playToken = 0;
let lastPersistAt = 0;
let seeking = false;
let pendingSeek: number | null = null;

const effectiveDuration = computed<number>(() => {
  if (runtimeDuration.value > 0) return runtimeDuration.value;
  return currentTrack.value?.duration || FALLBACK_DURATION_SECONDS;
});
const displayProgress = computed(() => Math.min(Math.max(progress.value, 0), effectiveDuration.value));
const progressPct = computed(() => progressPercent(displayProgress.value, effectiveDuration.value));
const progressStyle = computed<Record<string, string>>(() => ({ '--pct': `${progressPct.value}%` }));
const volume = computed(() => vm.value.volume);
const muted = computed(() => vm.value.muted || volume.value <= 0);
const volumeIcon = computed(() => (volume.value <= 0 ? '🔇' : volume.value < 0.5 ? '🔈' : '🔊'));
const modeIcon = computed(() => (vm.value.playMode === 'single' ? '🔂' : vm.value.playMode === 'shuffle' ? '🔀' : '🔁'));
const vinylGlyph = computed(() => {
  const title = currentTrack.value?.title?.trim() ?? '';
  return Array.from(title)[0]?.toUpperCase() || '♪';
});
const statusText = computed(() => {
  if (!currentTrack.value) return '';
  if (audioStatus.value === 'unavailable' || simulated.value) {
    return playing.value ? '音频不可用 · 模拟播放中' : '音频不可用 · 可模拟播放';
  }
  if (audioStatus.value === 'loading') return '正在加载音频…';
  if (playing.value) return '正在播放';
  if (progress.value > 1) return '已暂停';
  return '';
});
const queueTracks = computed<MusicTrack[]>(() => {
  if (queueTab.value === 'favorites') return vm.value.favoriteTracks;
  // 「已移除」清空后自动回到「全部」，避免停在一个没有页签的空列表上。
  if (queueTab.value === 'removed') return vm.value.removedTracks.length > 0 ? vm.value.removedTracks : vm.value.tracks;
  return vm.value.tracks;
});
const searchResults = computed<MusicTrack[]>(() => searchMusicTracks(vm.value.tracks, searchQuery.value));

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
    toastTimer = null;
  }, 2200);
}

function readState(): MusicState {
  if (!phoneStore.state) return normalizeMusicState(undefined);
  return normalizeMusicState(getModuleState<unknown>(phoneStore.state, 'music', undefined));
}

function commit(transform: (state: MusicState) => MusicState): void {
  if (!phoneStore.state) return;
  const next = transform(readState());
  setModuleState(phoneStore.state, 'music', next);
  scheduleSave();
}

// ---- 音频资源管理 ----
function clearLoadTimer(): void {
  if (loadTimer) {
    clearTimeout(loadTimer);
    loadTimer = null;
  }
}

function clearSimTimer(): void {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
}

function disposeAudio(): void {
  clearLoadTimer();
  const element = audio;
  audio = null;
  if (!element) return;
  element.onloadedmetadata = null;
  element.ontimeupdate = null;
  element.onended = null;
  element.onerror = null;
  element.oncanplay = null;
  try {
    element.pause();
  } catch {
    // 无媒体接口的环境忽略。
  }
  try {
    element.removeAttribute('src');
    element.load();
  } catch {
    // 同上。
  }
}

function hardStop(): void {
  playToken += 1;
  disposeAudio();
  clearSimTimer();
  playing.value = false;
  simulated.value = false;
  audioStatus.value = 'idle';
  runtimeDuration.value = 0;
  seeking = false;
  pendingSeek = null;
}

function persistProgressNow(): void {
  if (!phoneStore.state) return;
  const value = Math.round(progress.value * 10) / 10;
  commit(state => setMusicProgress(state, value, Date.now()));
  lastPersistAt = Date.now();
}

function persistProgressThrottled(): void {
  const now = Date.now();
  if (now - lastPersistAt >= 1000) persistProgressNow();
}

function startSimTimer(token: number): void {
  clearSimTimer();
  simTimer = setInterval(() => {
    if (token !== playToken || !playing.value) return;
    if (seeking) return;
    const limit = effectiveDuration.value || FALLBACK_DURATION_SECONDS;
    progress.value = Math.min(limit, Math.round((progress.value + 0.25) * 100) / 100);
    if (progress.value >= limit - 0.001) {
      handleTrackEnded();
    } else {
      persistProgressThrottled();
    }
  }, 250);
}

/** 音频不可用（无 url / 加载失败 / 超时 / 环境无 Audio）→ 进入模拟播放，UI 仍可操作。 */
function enterSimulation(token: number, track: MusicTrack, reason?: string): void {
  if (token !== playToken) return;
  disposeAudio();
  clearSimTimer();
  simulated.value = true;
  audioStatus.value = 'unavailable';
  runtimeDuration.value = track.duration > 0 ? track.duration : FALLBACK_DURATION_SECONDS;
  if (progress.value >= runtimeDuration.value) progress.value = 0;
  playing.value = true;
  startSimTimer(token);
  if (reason) showToast(reason);
}

function startPlayback(track: MusicTrack): void {
  hardStop();
  const token = playToken;
  runtimeDuration.value = track.duration > 0 ? track.duration : 0;
  if (!isUsableAudioUrl(track.url)) {
    playing.value = true;
    enterSimulation(token, track, '音频不可用，已切换为模拟播放');
    return;
  }
  if (typeof Audio === 'undefined') {
    playing.value = true;
    enterSimulation(token, track, '当前环境无法播放音频，已切换为模拟播放');
    return;
  }
  let element: HTMLAudioElement;
  try {
    element = new Audio(track.url);
  } catch {
    playing.value = true;
    enterSimulation(token, track, '音频不可用，已切换为模拟播放');
    return;
  }
  audio = element;
  audioStatus.value = 'loading';
  playing.value = true;
  element.preload = 'auto';
  element.volume = volume.value;
  pendingSeek = progress.value > 0 ? progress.value : null;
  if (progress.value > 0) {
    try {
      element.currentTime = progress.value;
    } catch {
      // 有些媒体实现此时还不能设置 currentTime；onloadedmetadata 会用 pendingSeek 补上。
    }
  }
  element.onloadedmetadata = () => {
    if (token !== playToken) return;
    if (Number.isFinite(element.duration) && element.duration > 0) runtimeDuration.value = element.duration;
    if (pendingSeek !== null) {
      try {
        element.currentTime = pendingSeek;
      } catch {
        // ignore
      }
      pendingSeek = null;
    }
    audioStatus.value = 'ready';
    clearLoadTimer();
  };
  element.oncanplay = () => {
    if (token !== playToken) return;
    if (audioStatus.value === 'loading') audioStatus.value = 'ready';
    clearLoadTimer();
  };
  element.ontimeupdate = () => {
    if (token !== playToken || audio !== element || seeking) return;
    if (Number.isFinite(element.currentTime)) {
      progress.value = Math.max(0, element.currentTime);
      persistProgressThrottled();
    }
  };
  element.onended = () => {
    if (token !== playToken) return;
    handleTrackEnded();
  };
  element.onerror = () => {
    if (token !== playToken || audio !== element) return;
    playing.value = true;
    enterSimulation(token, track, '音频不可用，已切换为模拟播放');
  };
  clearLoadTimer();
  loadTimer = setTimeout(() => {
    if (token !== playToken) return;
    if (audioStatus.value === 'loading') {
      playing.value = true;
      enterSimulation(token, track, '音频加载超时，已切换为模拟播放');
    }
  }, 7000);
  try {
    const result = element.play();
    if (result && typeof result.then === 'function') {
      result
        .then(() => {
          if (token !== playToken) return;
          if (audioStatus.value === 'loading') audioStatus.value = 'ready';
          clearLoadTimer();
        })
        .catch(() => {
          if (token !== playToken || audio !== element) return;
          playing.value = true;
          enterSimulation(token, track, '音频不可用，已切换为模拟播放');
        });
    }
  } catch {
    playing.value = true;
    enterSimulation(token, track, '音频不可用，已切换为模拟播放');
  }
}

function switchTrack(track: MusicTrack, shouldPlay: boolean): void {
  const wasPlaying = playing.value;
  hardStop();
  progress.value = 0;
  runtimeDuration.value = track.duration > 0 ? track.duration : 0;
  lastPersistAt = 0;
  commit(state => setMusicCurrentTrack(state, track.id, 0, Date.now()));
  if (shouldPlay || wasPlaying) startPlayback(track);
}

function togglePlay(): void {
  const track = currentTrack.value;
  if (!track) return;
  if (playing.value) {
    playing.value = false;
    clearSimTimer();
    if (audio && !simulated.value) {
      try {
        audio.pause();
      } catch {
        // ignore
      }
    }
    persistProgressNow();
    return;
  }
  if (simulated.value) {
    const limit = effectiveDuration.value || FALLBACK_DURATION_SECONDS;
    if (progress.value >= limit - 0.05) progress.value = 0;
    playing.value = true;
    startSimTimer(playToken);
    return;
  }
  if (audio && audioStatus.value !== 'unavailable') {
    const element = audio;
    const token = playToken;
    try {
      element.currentTime = progress.value;
    } catch {
      // ignore
    }
    playing.value = true;
    try {
      const result = element.play();
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            if (token !== playToken) return;
            if (audioStatus.value === 'loading') audioStatus.value = 'ready';
          })
          .catch(() => {
            if (token !== playToken || audio !== element) return;
            playing.value = true;
            enterSimulation(token, track, '音频不可用，已切换为模拟播放');
          });
      }
    } catch {
      playing.value = true;
      enterSimulation(token, track, '音频不可用，已切换为模拟播放');
    }
    return;
  }
  startPlayback(track);
}

function handleTrackEnded(): void {
  const track = currentTrack.value;
  if (!track) return;
  const mode = vm.value.playMode;
  if (mode === 'single') {
    progress.value = 0;
    persistProgressNow();
    if (simulated.value) {
      playing.value = true;
      startSimTimer(playToken);
      return;
    }
    if (audio) {
      const element = audio;
      const token = playToken;
      try {
        element.currentTime = 0;
        playing.value = true;
        const result = element.play();
        if (result && typeof result.then === 'function') {
          result.catch(() => {
            if (token !== playToken || audio !== element) return;
            playing.value = true;
            enterSimulation(token, track, '音频不可用，已切换为模拟播放');
          });
        }
      } catch {
        playing.value = true;
        enterSimulation(token, track, '音频不可用，已切换为模拟播放');
      }
      return;
    }
    startPlayback(track);
    return;
  }
  goRelative('next', true);
}

function goRelative(direction: 'next' | 'prev', auto: boolean): void {
  const tracks = vm.value.tracks;
  if (tracks.length === 0) return;
  const currentId = currentTrack.value?.id ?? null;
  const mode = vm.value.playMode;
  const targetId = direction === 'next'
    ? nextTrackId(tracks, currentId, mode, { auto, random: Math.random })
    : prevTrackId(tracks, currentId, mode, { random: Math.random });
  if (!targetId) return;
  const target = tracks.find(track => track.id === targetId);
  if (!target) return;
  if (auto && target.id === currentId) {
    // 兜底：当前曲目需重播（单曲循环已在 handleTrackEnded 处理）。
    progress.value = 0;
    playing.value = true;
    if (simulated.value) startSimTimer(playToken);
    else if (audio) {
      try {
        audio.currentTime = 0;
        void audio.play();
      } catch {
        // ignore
      }
    } else {
      startPlayback(target);
    }
    return;
  }
  // 手动切歌保持当前播放 / 暂停状态；自动播完则继续播下一首。
  switchTrack(target, auto || playing.value);
}

function onNext(): void {
  goRelative('next', false);
}

function onPrev(): void {
  goRelative('prev', false);
}

function selectTrack(track: MusicTrack): void {
  const current = currentTrack.value;
  if (current && current.id === track.id) {
    togglePlay();
  } else {
    switchTrack(track, true);
  }
  panel.value = 'none';
}

function onProgressInput(event: Event): void {
  const target = event.target as HTMLInputElement | null;
  if (!target) return;
  const value = Number(target.value);
  if (!Number.isFinite(value)) return;
  seeking = true;
  progress.value = Math.min(Math.max(value, 0), effectiveDuration.value);
  if (audio && !simulated.value) {
    try {
      audio.currentTime = progress.value;
    } catch {
      // ignore
    }
  }
}

function onProgressCommit(): void {
  seeking = false;
  persistProgressNow();
}

function onVolumeInput(event: Event): void {
  const target = event.target as HTMLInputElement | null;
  if (!target) return;
  const value = Number(target.value);
  if (!Number.isFinite(value)) return;
  const clamped = Math.min(1, Math.max(0, value));
  commit(state => setMusicVolume(state, clamped, Date.now()));
  if (audio) {
    try {
      audio.volume = clamped;
    } catch {
      // ignore
    }
  }
}

/** 一键静音 / 恢复（旧版音乐页音量键的真行为）。 */
function toggleMute(): void {
  const wasMuted = muted.value;
  commit(state => toggleMusicMute(state, Date.now()));
  const nextVolume = vm.value.volume;
  if (audio) {
    try {
      audio.volume = nextVolume;
    } catch {
      // ignore
    }
  }
  showToast(wasMuted ? `已恢复音量 ${Math.round(nextVolume * 100)}%` : '已静音');
}

/** 从歌单移除当前 / 指定曲目；移除当前曲目后自动选下一首（不自动播放）。 */
function removeTrack(track: MusicTrack): void {
  const wasCurrent = currentTrack.value?.id === track.id;
  commit(state => removeMusicTrack(state, track.id, Date.now()));
  if (wasCurrent) {
    hardStop();
    progress.value = 0;
    const next = vm.value.tracks[0] ?? null;
    if (next) commit(state => setMusicCurrentTrack(state, next.id, 0, Date.now()));
  }
  showToast(`已从歌单移除「${track.title}」，可在「已移除」里恢复`);
}

/** 把移除过的曲子放回歌单。 */
function restoreTrack(track: MusicTrack): void {
  commit(state => restoreMusicTrack(state, track.id, Date.now()));
  // 已移除列表被清空 → 页签会消失，主动回到「全部」，避免停在无页签的空视图。
  if (queueTab.value === 'removed' && vm.value.removedTracks.length === 0) queueTab.value = 'all';
  showToast(`已恢复「${track.title}」`);
}

function cycleMode(): void {
  const next = cyclePlayMode(vm.value.playMode);
  commit(state => setMusicPlayMode(state, next, Date.now()));
  showToast(`播放模式：${playModeLabel(next)}`);
}

function toggleFavorite(): void {
  const track = currentTrack.value;
  if (!track) return;
  const was = favorites.value.includes(track.id);
  commit(state => toggleMusicFavorite(state, track.id, Date.now()));
  showToast(was ? '已取消喜欢' : '已喜欢这首');
}

function toggleQueueFavorite(track: MusicTrack): void {
  const was = favorites.value.includes(track.id);
  commit(state => toggleMusicFavorite(state, track.id, Date.now()));
  showToast(was ? '已取消喜欢' : '已喜欢这首');
}

function trackDurationLabel(track: MusicTrack): string {
  if (track.duration > 0) return formatMusicTime(track.duration);
  if (currentTrack.value?.id === track.id) return formatMusicTime(effectiveDuration.value);
  return '--:--';
}

// ---- 面板 ----
function closePanel(): void {
  panel.value = 'none';
}

function openQueue(tab: QueueTab = 'all'): void {
  queueTab.value = tab;
  showVolume.value = false;
  panel.value = 'queue';
}

function openSearch(): void {
  panel.value = 'search';
  searchQuery.value = '';
  showVolume.value = false;
  void nextTick(() => searchInput.value?.focus());
}

function openInvite(): void {
  panel.value = 'invite';
  showVolume.value = false;
}

function startListen(candidate: MusicInviteCandidate): void {
  commit(state => startListenTogether(state, { partnerId: candidate.id, partnerName: candidate.name, avatar: candidate.avatar }, Date.now()));
  panel.value = 'none';
  showToast(`已邀请 ${candidate.name} 一起听（本地）`);
}

function endListen(): void {
  commit(state => endListenTogether(state, Date.now()));
  panel.value = 'none';
  showToast('已结束一起听');
}

// ---- 1.1.0 · 一起听 AI 对白（外部 AI 生成，回复入库到与 partner 的私聊） ----
const listenAiLoading = ref(false);
const listenAiNotice = ref<{ kind: 'ok' | 'error'; text: string } | null>(null);
/** 组件卸载后不再写响应式状态（异步回调的 alive 保护）。 */
let listenAiAlive = true;

onBeforeUnmount(() => {
  listenAiAlive = false;
});

async function handleListenAiReply(): Promise<void> {
  if (listenAiLoading.value) return;
  listenAiLoading.value = true;
  listenAiNotice.value = null;
  try {
    const result = await generateListenTogetherReply();
    if (!listenAiAlive) return;
    if (result.ok) {
      listenAiNotice.value = { kind: 'ok', text: `已生成 ${result.added} 条对白，写进了与 ${listenTogether.value?.partnerName ?? '对方'} 的私聊` };
    } else {
      listenAiNotice.value = { kind: 'error', text: result.error ?? '生成失败，请稍后重试。' };
    }
  } catch (error) {
    if (listenAiAlive) {
      listenAiNotice.value = { kind: 'error', text: `生成失败：${error instanceof Error && error.message ? error.message : String(error)}` };
    }
  } finally {
    if (listenAiAlive) listenAiLoading.value = false;
  }
}

function markInviteBroken(id: string): void {
  if (inviteBroken.value[id]) return;
  inviteBroken.value = { ...inviteBroken.value, [id]: true };
}

function onBack(): void {
  if (panel.value !== 'none') {
    closePanel();
    return;
  }
  goHome();
}

function restoreFromModel(): void {
  const model = vm.value;
  const track = model.currentTrack;
  const limit = track ? track.duration || FALLBACK_DURATION_SECONDS : 0;
  progress.value = track ? Math.min(model.progress, limit) : 0;
  runtimeDuration.value = track?.duration || 0;
  playing.value = false;
  simulated.value = false;
  audioStatus.value = 'idle';
  lastPersistAt = 0;
}

watch(
  () => phoneStore.state,
  () => {
    hardStop();
    panel.value = 'none';
    showVolume.value = false;
    searchQuery.value = '';
    inviteBroken.value = {};
    restoreFromModel();
  },
);

onMounted(() => {
  if (!phoneStore.state) return;
  if (getModuleState<unknown>(phoneStore.state, 'music', undefined) === undefined) {
    setModuleState(phoneStore.state, 'music', normalizeMusicState(undefined));
    scheduleSave();
  }
  restoreFromModel();
  const model = vm.value;
  if (!readState().currentTrackId && model.currentTrack) {
    commit(state => setMusicCurrentTrack(state, model.currentTrack!.id, progress.value, Date.now()));
  }
});

onBeforeUnmount(() => {
  const track = currentTrack.value;
  hardStop();
  if (track && phoneStore.state) {
    commit(state => setMusicProgress(state, Math.round(progress.value * 10) / 10, Date.now()));
  }
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
});
</script>

<template>
  <div class="sp-music" data-sp-test="music-app" :data-playing="playing ? 'true' : 'false'" :data-audio-status="audioStatus" :data-simulated="simulated ? 'true' : 'false'">
    <header class="music-header">
      <button
        type="button"
        class="m-icon-btn m-back"
        data-sp-test="music-back"
        :aria-label="panel !== 'none' ? '关闭面板' : '返回首页'"
        title="返回"
        @click="onBack"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <h1 class="m-title" data-sp-test="music-title">正在播放</h1>
      <div class="m-head-actions">
        <button
          type="button"
          class="m-icon-btn"
          :class="{ active: panel === 'search' }"
          data-sp-test="music-search-toggle"
          aria-label="搜索本地歌单"
          :aria-pressed="panel === 'search'"
          title="搜索本地歌单"
          @click="panel === 'search' ? closePanel() : openSearch()"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4" /><path d="m16 16 4.6 4.6" /></svg>
        </button>
        <button
          type="button"
          class="m-icon-btn"
          :class="{ active: panel === 'queue' }"
          data-sp-test="music-queue-toggle"
          aria-label="播放队列"
          :aria-pressed="panel === 'queue'"
          title="播放队列"
          @click="panel === 'queue' ? closePanel() : openQueue('all')"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h10" /></svg>
        </button>
      </div>
    </header>

    <div class="music-player" data-sp-test="music-player">
      <template v-if="currentTrack">
        <div class="vinyl-zone">
          <div class="vinyl-glow" aria-hidden="true"></div>
          <div class="vinyl-disc" :class="{ playing }" data-sp-test="music-vinyl" :data-spinning="playing ? 'true' : 'false'" aria-hidden="true">
            <div class="vinyl-shine"></div>
            <div class="vinyl-label">
              <span class="vinyl-glyph">{{ vinylGlyph }}</span>
              <span class="vinyl-hole"></span>
            </div>
          </div>
        </div>

        <div class="track-info">
          <div class="track-title-row">
            <h2 class="track-title" data-sp-test="music-track-title" :title="currentTrack.title">{{ currentTrack.title }}</h2>
            <button
              type="button"
              class="fav-toggle"
              :class="{ on: currentFavorite }"
              :aria-pressed="currentFavorite"
              :aria-label="currentFavorite ? '取消喜欢这首歌' : '喜欢这首歌'"
              :title="currentFavorite ? '取消喜欢' : '喜欢'"
              data-sp-test="music-favorite"
              @click="toggleFavorite"
            >{{ currentFavorite ? '♥' : '♡' }}</button>
          </div>
          <div class="track-artist" data-sp-test="music-track-artist" :title="currentTrack.artist">{{ currentTrack.artist }}</div>
          <div
            v-if="statusText"
            class="audio-status"
            :class="{ warn: simulated || audioStatus === 'unavailable' }"
            data-sp-test="music-audio-status"
            role="status"
          >{{ statusText }}</div>
        </div>

        <div class="progress-wrap">
          <input
            class="music-progress"
            type="range"
            min="0"
            :max="Math.max(effectiveDuration, 0.1)"
            step="0.1"
            :value="displayProgress"
            :style="progressStyle"
            data-sp-test="music-progress"
            aria-label="播放进度"
            @input="onProgressInput"
            @change="onProgressCommit"
          />
          <div class="time-row">
            <span data-sp-test="music-time-current">{{ formatMusicTime(displayProgress) }}</span>
            <span data-sp-test="music-time-total">{{ formatMusicTime(effectiveDuration) }}</span>
          </div>
        </div>

        <div class="controls" role="group" aria-label="播放控制">
          <button
            type="button"
            class="ctl ctl-volume"
            :class="{ on: showVolume }"
            data-sp-test="music-volume-toggle"
            :aria-label="showVolume ? '收起音量' : '音量'"
            :aria-pressed="showVolume"
            title="音量"
            @click="showVolume = !showVolume"
          >{{ volumeIcon }}</button>
          <button
            type="button"
            class="ctl ctl-mute"
            :class="{ on: muted }"
            data-sp-test="music-mute"
            :aria-label="muted ? '取消静音' : '静音'"
            :aria-pressed="muted"
            :title="muted ? '取消静音' : '静音'"
            @click="toggleMute"
          >{{ muted ? '🔇' : '🔉' }}</button>
          <button type="button" class="ctl" data-sp-test="music-prev" aria-label="上一首" title="上一首" @click="onPrev">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2.2v14H6zM19.5 5.6v12.8L9.2 12z" /></svg>
          </button>
          <button
            type="button"
            class="ctl ctl-play"
            data-sp-test="music-play"
            :aria-label="playing ? '暂停' : '播放'"
            :aria-pressed="playing"
            :title="playing ? '暂停' : '播放'"
            @click="togglePlay"
          >
            <svg v-if="playing" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" /></svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.2-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3C8.9 3.9 8 4.4 8 5.2z" /></svg>
          </button>
          <button type="button" class="ctl" data-sp-test="music-next" aria-label="下一首" title="下一首" @click="onNext">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 5h-2.2v14H18zM4.5 5.6v12.8L14.8 12z" /></svg>
          </button>
          <button
            type="button"
            class="ctl ctl-mode"
            data-sp-test="music-mode"
            :aria-label="`播放模式：${vm.playModeLabel}，点击切换`"
            :title="vm.playModeLabel"
            @click="cycleMode"
          >{{ modeIcon }}</button>
        </div>

        <div class="mode-line">
          <span data-sp-test="music-mode-label">{{ vm.playModeLabel }}</span>
          <span class="mode-hint">· 点右侧模式键切换</span>
        </div>

        <div v-if="showVolume" class="volume-row" data-sp-test="music-volume-panel">
          <span class="vol-icon" aria-hidden="true">{{ volumeIcon }}</span>
          <input
            class="volume-range"
            type="range"
            min="0"
            max="1"
            step="0.01"
            :value="volume"
            data-sp-test="music-volume"
            aria-label="音量大小"
            style="accent-color: #e8eaee;"
            @input="onVolumeInput"
          />
          <span class="vol-val" data-sp-test="music-volume-value">{{ Math.round(volume * 100) }}%</span>
        </div>

        <div class="player-bottom">
          <button type="button" class="ghost-chip" data-sp-test="music-favorites-open" aria-label="查看喜欢的歌曲" @click="openQueue('favorites')">
            <span class="heart" aria-hidden="true">♡</span> 喜欢 <span class="chip-count">{{ vm.favoriteTracks.length }}</span>
          </button>
          <button type="button" class="invite-chip" :class="{ active: Boolean(listenTogether) }" data-sp-test="music-invite-toggle" @click="openInvite">
            <span aria-hidden="true">👥</span>
            <span data-sp-test="music-listen-chip">{{ listenTogether ? `与 ${listenTogether.partnerName} 一起听` : '邀请一起听' }}</span>
          </button>
        </div>
      </template>

      <div v-else class="music-empty" data-sp-test="music-empty">
        <div class="music-empty-icon" aria-hidden="true">🎵</div>
        <div class="music-empty-title">暂无音乐</div>
        <p>这张角色卡还没有内置歌曲。AI 写入 &lt;phone_module type="music"&gt; 后，歌曲会自动合并到这里。</p>
        <button type="button" class="empty-open-search" data-sp-test="music-empty-search" @click="openSearch">搜索本地歌单</button>
      </div>
    </div>

    <!-- 底部弹层：歌单 / 搜索 / 一起听 -->
    <div v-if="panel !== 'none'" class="sheet-mask" :data-panel="panel" @click.self="closePanel">
      <!-- 播放队列 / 歌单 -->
      <section v-if="panel === 'queue'" class="music-sheet" data-sp-test="music-queue-sheet" role="dialog" aria-modal="true" aria-label="播放队列">
        <div class="sheet-grip" aria-hidden="true"></div>
        <header class="sheet-head">
          <div>
            <h3>播放队列</h3>
            <small>{{ vm.total }} 首 · 本地曲库{{ vm.addedCount > 0 ? ` · 新增 ${vm.addedCount}` : '' }}</small>
          </div>
          <button type="button" class="sheet-close" data-sp-test="music-sheet-close" aria-label="关闭播放队列" @click="closePanel">✕</button>
        </header>
        <div class="queue-tabs" role="tablist" aria-label="歌单筛选">
          <button
            type="button"
            role="tab"
            class="queue-tab"
            :class="{ active: queueTab === 'all' }"
            :aria-selected="queueTab === 'all'"
            data-sp-test="music-queue-tab-all"
            @click="queueTab = 'all'"
          >全部 <span>{{ vm.total }}</span></button>
          <button
            type="button"
            role="tab"
            class="queue-tab"
            :class="{ active: queueTab === 'favorites' }"
            :aria-selected="queueTab === 'favorites'"
            data-sp-test="music-queue-tab-favorites"
            @click="queueTab = 'favorites'"
          >喜欢 <span>{{ vm.favoriteTracks.length }}</span></button>
          <button
            v-if="vm.removedTracks.length > 0"
            type="button"
            role="tab"
            class="queue-tab"
            :class="{ active: queueTab === 'removed' }"
            :aria-selected="queueTab === 'removed'"
            data-sp-test="music-queue-tab-removed"
            @click="queueTab = 'removed'"
          >已移除 <span>{{ vm.removedTracks.length }}</span></button>
          <button type="button" class="queue-tab queue-tab--search" data-sp-test="music-queue-search" @click="openSearch">🔍 搜索</button>
        </div>
        <div class="sheet-body">
          <div v-if="queueTracks.length === 0" class="sheet-empty" data-sp-test="music-queue-empty">
            <span aria-hidden="true">{{ queueTab === 'favorites' ? '♡' : queueTab === 'removed' ? '↩' : '🎵' }}</span>
            <div>{{ queueTab === 'favorites' ? '还没有喜欢的歌' : queueTab === 'removed' ? '没有被移除的歌曲' : '歌单还是空的' }}</div>
            <small>{{ queueTab === 'favorites' ? '在播放器点 ♡，或在队列里点星标，喜欢过的歌会出现在这里。' : queueTab === 'removed' ? '在歌单里点一首歌右边的 ✕ 会把它从歌单移除，之后可以在这里恢复。' : '等待 AI 写入音乐内容块，或稍后重新打开角色卡。' }}</small>
          </div>
          <div v-else class="queue-list" data-sp-test="music-queue-list">
            <div
              v-for="(track, index) in queueTracks"
              :key="track.id"
              class="queue-row"
              :class="{ current: currentTrack?.id === track.id }"
              :data-track-id="track.id"
            >
              <button
                type="button"
                class="queue-main"
                :data-sp-test="queueTab === 'removed' ? `music-queue-removed-${index}` : `music-queue-item-${index}`"
                :aria-label="`${currentTrack?.id === track.id ? (playing ? '暂停' : '播放') : '播放'} ${track.title} - ${track.artist}`"
                @click="queueTab === 'removed' ? restoreTrack(track) : selectTrack(track)"
              >
                <span class="queue-index" aria-hidden="true"><template v-if="currentTrack?.id === track.id">{{ playing ? '▮▮' : '▶' }}</template><template v-else>{{ (index + 1).toString().padStart(2, '0') }}</template></span>
                <span class="queue-info">
                  <strong>{{ track.title }}</strong>
                  <small>{{ track.artist }}<template v-if="track.source !== 'card'"> · 新增</template></small>
                </span>
                <span class="queue-dur">{{ trackDurationLabel(track) }}</span>
              </button>
              <button
                v-if="queueTab === 'removed'"
                type="button"
                class="queue-fav queue-restore"
                :data-sp-test="`music-queue-restore-${index}`"
                :aria-label="`恢复 ${track.title}`"
                title="恢复到歌单"
                @click="restoreTrack(track)"
              >↩</button>
              <button
                v-else
                type="button"
                class="queue-fav queue-remove"
                :data-sp-test="`music-queue-remove-${index}`"
                :aria-label="`从歌单移除 ${track.title}`"
                title="从歌单移除"
                @click="removeTrack(track)"
              >✕</button>
              <button
                v-if="queueTab !== 'removed'"
                type="button"
                class="queue-fav"
                :class="{ on: favorites.includes(track.id) }"
                :data-sp-test="`music-queue-fav-${index}`"
                :aria-label="favorites.includes(track.id) ? `取消喜欢 ${track.title}` : `喜欢 ${track.title}`"
                :aria-pressed="favorites.includes(track.id)"
                :title="favorites.includes(track.id) ? '取消喜欢' : '喜欢'"
                @click="toggleQueueFavorite(track)"
              >{{ favorites.includes(track.id) ? '♥' : '♡' }}</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 本地搜索 -->
      <section v-else-if="panel === 'search'" class="music-sheet music-sheet--search" data-sp-test="music-search-sheet" role="dialog" aria-modal="true" aria-label="搜索本地歌单">
        <div class="sheet-grip" aria-hidden="true"></div>
        <header class="sheet-head">
          <div>
            <h3>搜索本地歌单</h3>
            <small>只搜索角色卡内置歌曲与 AI 新增歌曲，不联网</small>
          </div>
          <button type="button" class="sheet-close" data-sp-test="music-sheet-close" aria-label="关闭搜索" @click="closePanel">✕</button>
        </header>
        <div class="search-field">
          <span class="search-field-icon" aria-hidden="true">🔍</span>
          <input
            ref="searchInput"
            v-model="searchQuery"
            type="search"
            class="search-field-input"
            data-sp-test="music-search-input"
            aria-label="搜索歌名或歌手"
            placeholder="搜索歌名或歌手…"
            autocomplete="off"
          />
          <button v-if="searchQuery" type="button" class="search-field-clear" data-sp-test="music-search-clear" aria-label="清空搜索" @click="searchQuery = ''">✕</button>
        </div>
        <div class="sheet-body">
          <div v-if="!searchQuery.trim()" class="sheet-empty" data-sp-test="music-search-hint">
            <span aria-hidden="true">🎵</span>
            <div>在 {{ vm.total }} 首歌里搜索</div>
            <small>输入歌名或歌手即可筛选，例如「春日影」「keshi」；不调用任何在线音乐搜索。</small>
          </div>
          <div v-else-if="searchResults.length === 0" class="sheet-empty" data-sp-test="music-search-empty">
            <span aria-hidden="true">🔎</span>
            <div>没有找到「{{ searchQuery.trim() }}」相关的歌曲</div>
            <small>换个关键词试试，或等待 AI 写入新的歌曲。</small>
          </div>
          <div v-else class="queue-list" data-sp-test="music-search-results">
            <div
              v-for="(track, index) in searchResults"
              :key="track.id"
              class="queue-row"
              :class="{ current: currentTrack?.id === track.id }"
            >
              <button
                type="button"
                class="queue-main"
                :data-sp-test="`music-search-result-${index}`"
                :aria-label="`播放 ${track.title} - ${track.artist}`"
                @click="selectTrack(track)"
              >
                <span class="queue-index" aria-hidden="true">{{ currentTrack?.id === track.id ? '♪' : '▶' }}</span>
                <span class="queue-info">
                  <strong>{{ track.title }}</strong>
                  <small>{{ track.artist }}</small>
                </span>
                <span class="queue-dur">{{ trackDurationLabel(track) }}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 邀请一起听 -->
      <section v-else class="music-sheet" data-sp-test="music-invite-sheet" role="dialog" aria-modal="true" aria-label="邀请一起听">
        <div class="sheet-grip" aria-hidden="true"></div>
        <header class="sheet-head">
          <div>
            <h3>邀请一起听</h3>
            <small>选择一位联系人，和你一起听当前歌单</small>
          </div>
          <button type="button" class="sheet-close" data-sp-test="music-sheet-close" aria-label="关闭邀请一起听" @click="closePanel">✕</button>
        </header>
        <div class="sheet-body">
          <div v-if="listenTogether" class="listen-active" data-sp-test="music-listen-active">
            <span class="listen-active-icon" aria-hidden="true">🎧</span>
            <div class="listen-active-text">
              <strong>正在与 {{ listenTogether.partnerName }} 一起听</strong>
              <small>{{ currentTrack ? `当前：${currentTrack.title}` : '本地一起听状态' }} · 仅本地展示</small>
            </div>
            <button type="button" class="btn-dark-ghost" data-sp-test="music-listen-end" @click="endListen">结束一起听</button>
          </div>

          <!-- 1.1.0 · 一起听 AI 对白：生成对方在「一起听」里说的话，写进与对方的私聊 -->
          <div class="listen-ai-block">
            <button
              type="button"
              class="btn-dark-ghost listen-ai-btn"
              data-sp-test="listen-ai-reply"
              :disabled="listenAiLoading"
              :title="listenTogether ? '让 AI 生成一起听对白（写入与对方的私聊）' : '先邀请一起听，再生成对白'"
              @click="handleListenAiReply"
            >{{ listenAiLoading ? '生成中…' : 'AI 对白' }}</button>
            <div
              v-if="listenAiNotice"
              class="listen-ai-notice"
              :class="{ 'listen-ai-notice--ok': listenAiNotice.kind === 'ok', 'listen-ai-notice--error': listenAiNotice.kind === 'error' }"
              data-sp-test="listen-ai-reply-notice"
              role="status"
            >{{ listenAiNotice.text }}</div>
          </div>

          <div v-if="inviteCandidates.length === 0" class="sheet-empty" data-sp-test="music-invite-empty">
            <span aria-hidden="true">👥</span>
            <div>暂无可邀请的联系人</div>
            <small>角色卡里还没有联系人；可以先到「电话」新建，或等待 AI 写入联系人。</small>
          </div>
          <div v-else class="invite-list" data-sp-test="music-invite-list">
            <button
              v-for="(candidate, index) in inviteCandidates"
              :key="candidate.id"
              type="button"
              class="invite-row"
              :class="{ active: listenTogether?.partnerId === candidate.id }"
              :data-sp-test="`music-invite-item-${index}`"
              @click="startListen(candidate)"
            >
              <span class="invite-avatar" :style="{ background: candidate.tint }">
                <img
                  v-if="candidate.avatar && !inviteBroken[candidate.id]"
                  :src="candidate.avatar"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerpolicy="no-referrer"
                  @error="markInviteBroken(candidate.id)"
                />
                <span v-else>{{ candidate.initial }}</span>
              </span>
              <span class="invite-info">
                <strong>{{ candidate.name }}</strong>
                <small>{{ candidate.nickname || '角色卡联系人' }}</small>
              </span>
              <span class="invite-go">{{ listenTogether?.partnerId === candidate.id ? '一起听中' : '邀请' }} ›</span>
            </button>
          </div>
          <p class="sheet-note">「一起听」是本地状态：记录一起听的伙伴并显示在播放器里，不会向对方发送邀请消息，也不会调用 AI。</p>
        </div>
      </section>
    </div>

    <div v-if="toast" class="music-toast" role="status" aria-live="polite" data-sp-test="music-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.sp-music {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #f3f4f6;
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: radial-gradient(120% 70% at 50% 0%, #1d2433 0%, #10131a 42%, #090b0f 100%);
}
.sp-music button { font-family: inherit; }
/* 深色页面：把外壳状态栏（时间/信号/电量）改成白色，避免深字不可见。 */
:global(.phone-wrapper:has(.sp-music) .phone-statusbar) {
  color: #f3f4f6;
}

.music-header {
  flex: none;
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  padding: 40px 12px 6px;
  background: linear-gradient(180deg, rgba(15, 18, 25, 0.96) 0%, rgba(15, 18, 25, 0.72) 72%, rgba(15, 18, 25, 0) 100%);
  z-index: 3;
}
.m-title {
  margin: 0;
  min-width: 0;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.08em;
  color: #f3f4f6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.m-head-actions { display: flex; align-items: center; gap: 4px; }
.m-icon-btn {
  box-sizing: border-box;
  width: 33px;
  height: 33px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #e7e9ed;
  cursor: pointer;
  appearance: none;
  transition: background 0.15s ease, transform 0.12s ease;
}
.m-icon-btn.active { background: rgba(255, 255, 255, 0.16); }
.m-icon-btn:active { background: rgba(255, 255, 255, 0.2); transform: scale(0.93); }
.m-back { color: #f3f4f6; }

.music-player {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 22px 14px;
  scrollbar-width: none;
  scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
}
.music-player::-webkit-scrollbar { display: none; }

/* 黑胶唱片 */
.vinyl-zone {
  position: relative;
  flex: none;
  width: 214px;
  height: 214px;
  margin: 6px auto 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.vinyl-glow {
  position: absolute;
  inset: -12px;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 26%, rgba(255, 163, 128, 0.28) 0%, rgba(108, 140, 213, 0.2) 42%, rgba(10, 12, 16, 0) 72%);
  filter: blur(12px);
  pointer-events: none;
}
.vinyl-disc {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background:
    repeating-radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.045) 0 1px, rgba(255, 255, 255, 0) 1px 4px),
    radial-gradient(circle at 50% 50%, #1b1d23 0%, #0e0f13 30%, #17191f 48%, #0b0c10 100%);
  box-shadow:
    0 16px 38px rgba(0, 0, 0, 0.72),
    0 0 0 1px rgba(255, 255, 255, 0.08),
    inset 0 2px 1px rgba(255, 255, 255, 0.1),
    inset 0 -3px 6px rgba(0, 0, 0, 0.5);
  animation: vinyl-spin 16s linear infinite;
  animation-play-state: paused;
  will-change: transform;
}
.vinyl-disc.playing { animation-play-state: running; }
@keyframes vinyl-spin { to { transform: rotate(360deg); } }
.vinyl-shine {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(from 208deg, rgba(255, 255, 255, 0) 0deg, rgba(255, 255, 255, 0.1) 16deg, rgba(255, 255, 255, 0) 38deg, rgba(255, 255, 255, 0) 150deg, rgba(255, 255, 255, 0.07) 172deg, rgba(255, 255, 255, 0) 196deg, rgba(255, 255, 255, 0) 360deg);
  pointer-events: none;
}
.vinyl-label {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 35%;
  height: 35%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle at 34% 28%, #f6f7f9 0%, #e1e4e8 32%, #b5bcc6 66%, #8d95a1 100%);
  box-shadow: 0 2px 7px rgba(0, 0, 0, 0.55), inset 0 0 0 1px rgba(0, 0, 0, 0.16), inset 0 1px 2px rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
}
.vinyl-glyph {
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  color: #4c5260;
  transform: translateY(-6px);
  opacity: 0.82;
}
.vinyl-hole {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 9px;
  height: 9px;
  margin: -4.5px 0 0 -4.5px;
  border-radius: 50%;
  background: #0a0b0e;
  box-shadow: 0 0 0 1.5px rgba(0, 0, 0, 0.18);
}

/* 曲目信息 */
.track-info { flex: none; width: 100%; text-align: center; }
.track-title-row { display: flex; align-items: center; justify-content: center; gap: 5px; max-width: 100%; }
.track-title {
  margin: 0;
  min-width: 0;
  max-width: 100%;
  font-size: 18.5px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.01em;
  color: #f7f8fa;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.fav-toggle {
  flex: none;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #9aa1ad;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
  transition: color 0.15s ease, background 0.15s ease, transform 0.12s ease;
}
.fav-toggle:hover { background: rgba(255, 255, 255, 0.07); }
.fav-toggle.on { color: #ff8a9b; }
.fav-toggle:active { transform: scale(0.9); }
.track-artist {
  margin-top: 3px;
  font-size: 12.5px;
  line-height: 1.5;
  color: #9aa1ad;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.audio-status {
  display: inline-block;
  margin-top: 6px;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: #aab1bc;
  font-size: 10px;
  line-height: 1.55;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.audio-status.warn { background: rgba(255, 186, 112, 0.13); color: #ffc58c; }

/* 进度条 */
.progress-wrap { flex: none; width: 100%; margin-top: 14px; }
.music-progress {
  -webkit-appearance: none;
  appearance: none;
  display: block;
  width: 100%;
  height: 18px;
  margin: 0;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  cursor: pointer;
}
.music-progress::-webkit-slider-runnable-track {
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(to right, #eef0f3 0%, #eef0f3 var(--pct, 0%), rgba(255, 255, 255, 0.2) var(--pct, 0%), rgba(255, 255, 255, 0.2) 100%);
}
.music-progress::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 11px;
  height: 11px;
  margin-top: -4px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.65);
}
.music-progress::-moz-range-track { height: 3px; border-radius: 2px; background: rgba(255, 255, 255, 0.2); }
.music-progress::-moz-range-progress { height: 3px; border-radius: 2px; background: #eef0f3; }
.music-progress::-moz-range-thumb { width: 11px; height: 11px; border: none; border-radius: 50%; background: #ffffff; box-shadow: 0 0 4px rgba(0, 0, 0, 0.65); }
.time-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1px;
  font-size: 10.5px;
  line-height: 1.4;
  color: #8f97a4;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

/* 控制按钮 */
.controls {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 7px;
  width: 100%;
}
.ctl {
  box-sizing: border-box;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.07);
  color: #e7e9ed;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
  transition: background 0.15s ease, transform 0.12s ease, color 0.15s ease;
}
.ctl:active { transform: scale(0.92); }
.ctl.on { background: rgba(255, 255, 255, 0.18); color: #ffffff; }
.ctl-play {
  width: 56px;
  height: 56px;
  margin: 0 2px;
  border: none;
  background: linear-gradient(160deg, #ffffff 0%, #e7e9ed 100%);
  color: #111318;
  box-shadow: 0 7px 20px rgba(0, 0, 0, 0.48), 0 0 0 1px rgba(255, 255, 255, 0.2);
}
.ctl-play:active { background: #e7e9ed; }
.ctl-mode { font-size: 17px; }
.mode-line {
  flex: none;
  margin-top: 5px;
  font-size: 10px;
  line-height: 1.5;
  color: #8b93a0;
  letter-spacing: 0.02em;
}
.mode-line span:first-child { color: #d5d9df; font-weight: 600; letter-spacing: 0.04em; }
.mode-hint { color: #727b89; }

/* 音量 */
.volume-row {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-top: 6px;
  padding: 6px 11px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
  box-sizing: border-box;
}
.vol-icon { flex: none; font-size: 13px; line-height: 1; opacity: 0.85; }
.volume-range {
  flex: 1 1 auto;
  min-width: 0;
  height: 18px;
  margin: 0;
  cursor: pointer;
}
.vol-val { flex: none; width: 34px; text-align: right; font-size: 10.5px; color: #d5d9df; font-variant-numeric: tabular-nums; }

/* 底部快捷入口 */
.player-bottom {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  margin-top: 9px;
}
.ghost-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 11px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  color: #cfd4dc;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
  appearance: none;
}
.ghost-chip:active { background: rgba(255, 255, 255, 0.1); }
.heart { color: #ff8a9b; font-size: 12px; }
.chip-count { color: #f3f4f6; font-size: 10.5px; }
.invite-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 68%;
  padding: 7px 13px;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  color: #f1f3f5;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
  appearance: none;
}
.invite-chip > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.invite-chip.active { background: rgba(255, 174, 124, 0.16); border-color: rgba(255, 174, 124, 0.38); color: #ffd4b0; }
.invite-chip:active { transform: scale(0.97); }

/* 空态 */
.music-empty {
  width: 100%;
  margin: 30px 0 0;
  padding: 30px 18px;
  border: 1px dashed rgba(255, 255, 255, 0.16);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.035);
  text-align: center;
}
.music-empty-icon { font-size: 40px; line-height: 1.2; }
.music-empty-title { margin-top: 6px; font-size: 15px; font-weight: 700; color: #f1f3f5; }
.music-empty p { margin: 6px 0 12px; font-size: 11.5px; line-height: 1.7; color: #9aa1ad; overflow-wrap: anywhere; }
.empty-open-search {
  padding: 7px 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #f1f3f5;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
}

/* 底部弹层 */
.sheet-mask {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: flex-end;
  background: rgba(0, 0, 0, 0.56);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}
.music-sheet {
  box-sizing: border-box;
  width: 100%;
  max-height: 84%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-top: 6px;
  border-radius: 20px 20px 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.11);
  background: linear-gradient(180deg, #1c212c 0%, #12151c 70%, #0e1117 100%);
  box-shadow: 0 -16px 44px rgba(0, 0, 0, 0.6);
  color: #eef0f3;
}
.music-sheet--search { max-height: 78%; }
.sheet-grip { flex: none; width: 34px; height: 4px; margin: 0 auto 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.2); }
.sheet-head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 5px 16px 8px;
}
.sheet-head h3 { margin: 0; font-size: 15px; font-weight: 700; line-height: 1.4; color: #f5f6f8; letter-spacing: 0.02em; }
.sheet-head small { display: block; margin-top: 2px; font-size: 10px; line-height: 1.5; color: #8b93a0; }
.sheet-close {
  flex: none;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: #cfd4dc;
  font-size: 11px;
  cursor: pointer;
  appearance: none;
}
.sheet-close:active { background: rgba(255, 255, 255, 0.16); }
.queue-tabs { flex: none; display: flex; align-items: center; gap: 6px; padding: 0 16px 8px; }
.queue-tab {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 5px 12px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  color: #a9b1bd;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.45;
  cursor: pointer;
  appearance: none;
  white-space: nowrap;
}
.queue-tab span { font-size: 9.5px; opacity: 0.72; font-weight: 600; margin-left: 2px; }
.queue-tab.active { background: rgba(255, 255, 255, 0.17); border-color: rgba(255, 255, 255, 0.15); color: #ffffff; }
.queue-tab--search { margin-left: auto; background: transparent; color: #a9b1bd; }
.sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0 12px 18px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
}
.sheet-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 26px 16px 22px;
  text-align: center;
  color: #cfd4dc;
}
.sheet-empty > span:first-child { font-size: 28px; line-height: 1.2; }
.sheet-empty > div { font-size: 13px; font-weight: 600; color: #eef0f3; }
.sheet-empty small { max-width: 280px; font-size: 10.5px; line-height: 1.65; color: #8b93a0; }
.queue-list { display: flex; flex-direction: column; }
.queue-row { display: flex; align-items: center; gap: 2px; border-bottom: 1px solid rgba(255, 255, 255, 0.06); }
.queue-row:last-child { border-bottom: none; }
.queue-row.current { background: linear-gradient(90deg, rgba(255, 176, 120, 0.1), rgba(255, 176, 120, 0)); border-radius: 10px; }
.queue-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 4px;
  border: none;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  appearance: none;
}
.queue-main:active { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
.queue-index {
  flex: none;
  width: 24px;
  text-align: center;
  font-size: 10px;
  line-height: 1.4;
  color: #7c8592;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}
.queue-row.current .queue-index { color: #ffb27a; }
.queue-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.queue-info strong { font-size: 13px; font-weight: 600; line-height: 1.45; color: #eef0f3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.queue-row.current .queue-info strong { color: #ffd2ac; }
.queue-info small { font-size: 10px; line-height: 1.45; color: #8b93a0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.queue-dur { flex: none; padding-right: 2px; font-size: 10px; color: #7c8592; font-variant-numeric: tabular-nums; white-space: nowrap; }
.queue-fav {
  flex: none;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #7f8896;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
}
.queue-fav.on { color: #ff8a9b; }
.queue-fav:active { background: rgba(255, 255, 255, 0.08); }
.queue-remove { font-size: 12px; color: #78808d; }
.queue-remove:hover { color: #ff8a8a; background: rgba(255, 122, 122, 0.12); }
.queue-restore { font-size: 14px; color: #9fd0b8; }
.queue-restore:hover { background: rgba(120, 220, 170, 0.12); }

/* 搜索 */
.search-field {
  flex: none;
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 16px 10px;
  padding: 0 11px;
  height: 38px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.08);
}
.search-field-icon { flex: none; font-size: 12px; opacity: 0.7; }
.search-field-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 36px;
  padding: 0;
  border: none;
  background: transparent;
  color: #f3f4f6;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  appearance: none;
}
.search-field-input::-webkit-search-cancel-button { display: none; }
.search-field-input::placeholder { color: #7f8896; }
.search-field-clear {
  flex: none;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: #a9b1bd;
  font-size: 9px;
  cursor: pointer;
  appearance: none;
}

/* 一起听 */
.listen-active {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 4px 9px;
  padding: 8px 10px;
  border: 1px solid rgba(255, 174, 124, 0.28);
  border-radius: 12px;
  background: rgba(255, 174, 124, 0.1);
}
.listen-active-icon { flex: none; font-size: 20px; line-height: 1.2; }
.listen-active-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.listen-active-text strong { font-size: 12px; font-weight: 700; line-height: 1.45; color: #ffd4b0; overflow-wrap: anywhere; }
.listen-active-text small { font-size: 10px; line-height: 1.5; color: #c8a98e; overflow-wrap: anywhere; }
.btn-dark-ghost {
  flex: none;
  padding: 6px 11px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
  appearance: none;
  white-space: nowrap;
}
.btn-dark-ghost:active { background: rgba(255, 255, 255, 0.18); }

/* 1.1.0 · 一起听 AI 对白 */
.listen-ai-block {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin: 0 4px 9px;
  padding: 8px 10px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
}
.listen-ai-btn:disabled { opacity: 0.72; cursor: default; }
.listen-ai-notice {
  padding: 5px 9px;
  border-radius: 8px;
  font-size: 10.5px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.listen-ai-notice--ok {
  border: 1px solid rgba(150, 220, 180, 0.4);
  background: rgba(90, 190, 140, 0.14);
  color: #b8ecd2;
}
.listen-ai-notice--error {
  border: 1px solid rgba(255, 150, 150, 0.42);
  background: rgba(190, 80, 80, 0.16);
  color: #ffc9c9;
}
.invite-list { display: flex; flex-direction: column; }
.invite-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 5px;
  border: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  appearance: none;
  border-radius: 10px;
}
.invite-row:active { background: rgba(255, 255, 255, 0.06); }
.invite-row.active { background: rgba(255, 174, 124, 0.08); }
.invite-row:last-child { border-bottom: none; }
.invite-avatar {
  flex: none;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}
.invite-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.invite-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.invite-info strong { font-size: 13px; font-weight: 600; line-height: 1.45; color: #eef0f3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.invite-info small { font-size: 10.5px; line-height: 1.45; color: #8b93a0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.invite-go { flex: none; font-size: 10.5px; font-weight: 600; color: #a9b1bd; white-space: nowrap; }
.invite-row.active .invite-go { color: #ffd4b0; }
.sheet-note { margin: 10px 5px 0; font-size: 10px; line-height: 1.65; color: #7f8896; }

.music-toast {
  position: absolute;
  left: 50%;
  bottom: 18px;
  z-index: 40;
  transform: translateX(-50%);
  max-width: calc(100% - 32px);
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(242, 244, 247, 0.96);
  color: #1b1e24;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  pointer-events: none;
}
</style>
