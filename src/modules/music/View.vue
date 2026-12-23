<script setup lang="ts">
import { computed, onBeforeUnmount, onDeactivated, ref, watch } from 'vue';
import { phoneStore } from '../../app/store';

interface TrackRow {
  index: number;
  title: string;
  artist: string;
  url: string;
}

// 只读：曲目列表全部来自 state.assets.music（真实卡 25 首）；播放状态只存在本组件内。
const tracks = computed<TrackRow[]>(() => {
  const list = phoneStore.state?.assets?.music;
  if (!Array.isArray(list)) return [];
  const rows: TrackRow[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const url = typeof item.url === 'string' ? item.url.trim() : '';
    if (!url) continue;
    const title = typeof item.title === 'string' && item.title.trim() ? item.title.trim() : '未命名曲目';
    const artist = typeof item.artist === 'string' && item.artist.trim() ? item.artist.trim() : '未知歌手';
    rows.push({ index: rows.length, title, artist, url });
  }
  return rows;
});

const total = computed(() => tracks.value.length);
const dataReady = computed(() => phoneStore.state !== null);

const currentIndex = ref<number | null>(null);
const playing = ref(false);
const feedback = ref('');

const currentTrack = computed<TrackRow | null>(() => {
  const index = currentIndex.value;
  if (index === null) return null;
  return tracks.value.find(track => track.index === index) ?? null;
});

const statusText = computed(() => {
  if (!currentTrack.value) return '点击下方曲目即可播放或暂停。';
  if (feedback.value) return feedback.value;
  return playing.value ? '正在播放' : '已暂停';
});

// 音频对象只放在组件本地，不写回 phoneStore；暂停 / 离开模块时释放。
let audio: HTMLAudioElement | null = null;
let playToken = 0;

function releaseAudio(): void {
  if (!audio) return;
  const element = audio;
  audio = null;
  element.onended = null;
  element.onerror = null;
  try {
    element.pause();
  } catch {
    // 某些环境没有完整实现媒体接口，忽略即可。
  }
  try {
    element.removeAttribute('src');
    element.load();
  } catch {
    // 同上。
  }
}

function resetPlayback(): void {
  playToken += 1;
  releaseAudio();
  currentIndex.value = null;
  playing.value = false;
  feedback.value = '';
}

async function startTrack(row: TrackRow): Promise<void> {
  if (typeof Audio === 'undefined') {
    playing.value = false;
    feedback.value = '当前环境不支持音频播放。';
    return;
  }

  const token = ++playToken;
  const element = new Audio(row.url);
  element.onended = () => {
    if (token !== playToken) return;
    playing.value = false;
    feedback.value = '已播放完毕';
  };
  element.onerror = () => {
    if (token !== playToken) return;
    playing.value = false;
    feedback.value = '无法播放这首音频，可能是地址失效或当前环境不支持。';
  };
  audio = element;

  try {
    const result = element.play();
    if (result && typeof result.then === 'function') await result;
    if (token !== playToken) {
      try {
        element.pause();
      } catch {
        // 已被更新的播放请求取代，忽略。
      }
      return;
    }
    playing.value = true;
  } catch {
    if (token !== playToken) return;
    playing.value = false;
    feedback.value = '无法播放这首音频，可能是地址失效或当前环境不支持。';
  }
}

function toggleTrack(index: number): void {
  const row = tracks.value.find(track => track.index === index);
  if (!row) return;

  // 再次点击正在播放的曲目：暂停。
  if (currentIndex.value === index && audio && playing.value) {
    try {
      audio.pause();
    } catch {
      // 忽略媒体接口差异。
    }
    playing.value = false;
    feedback.value = '';
    return;
  }

  // 切换曲目 / 从暂停或播完状态重新开始：先释放旧音频，再新建 Audio。
  releaseAudio();
  playToken += 1;
  currentIndex.value = index;
  playing.value = false;
  feedback.value = '';
  void startTrack(row);
}

watch(tracks, next => {
  if (currentIndex.value !== null && !next.some(track => track.index === currentIndex.value)) {
    resetPlayback();
  }
});

// 切换角色卡后，旧卡片的音频不应继续播放。
watch(() => phoneStore.state, () => resetPlayback());

onDeactivated(() => resetPlayback());
onBeforeUnmount(() => resetPlayback());
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <template v-if="total > 0">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
          <span>内置音乐</span>
          <span>共 {{ total }} 首</span>
        </div>

        <section
          aria-live="polite"
          style="display:flex;flex-direction:column;gap:4px;padding:13px 14px;border:1px solid #e0e7ff;border-radius:16px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 70%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">当前曲目</span>
            <span
              v-if="playing"
              style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#dcfce7;color:#15803d;font-size:10px;font-weight:700;white-space:nowrap;"
            >正在播放</span>
          </div>
          <div
            v-if="currentTrack"
            style="font-size:16px;font-weight:700;line-height:1.4;color:#0f172a;overflow-wrap:anywhere;"
          >{{ currentTrack.title }}</div>
          <div v-else style="font-size:15px;font-weight:600;line-height:1.4;color:#94a3b8;">未选择曲目</div>
          <div
            v-if="currentTrack"
            style="font-size:12px;line-height:1.4;color:#64748b;overflow-wrap:anywhere;"
          >{{ currentTrack.artist }}</div>
          <div style="margin-top:4px;font-size:12px;line-height:1.55;color:#475569;overflow-wrap:anywhere;">{{ statusText }}</div>
        </section>

        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
          <span>全部曲目</span>
          <span>{{ total }} 首 · 点击播放</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          <button
            v-for="track in tracks"
            :key="track.index"
            type="button"
            :aria-pressed="currentIndex === track.index && playing"
            :aria-label="`${currentIndex === track.index && playing ? '暂停' : '播放'} ${track.title} - ${track.artist}`"
            style="box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;text-align:left;cursor:pointer;font:inherit;color:inherit;appearance:none;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
            :style="currentIndex === track.index ? 'background:#eef2ff;border-color:#c7d2fe;' : ''"
            @click="toggleTrack(track.index)"
          >
            <span
              style="flex:0 0 auto;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#f1f5f9;color:#4f46e5;font-size:13px;"
              aria-hidden="true"
            >{{ currentIndex === track.index && playing ? '⏸' : '▶' }}</span>
            <span style="min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px;">
              <span style="font-size:14px;font-weight:600;line-height:1.4;color:#0f172a;overflow-wrap:anywhere;">{{ track.title }}</span>
              <span style="font-size:12px;line-height:1.4;color:#64748b;overflow-wrap:anywhere;">{{ track.artist }}</span>
            </span>
            <span style="flex:0 0 auto;font-size:11px;font-weight:600;color:#4f46e5;white-space:nowrap;">{{
              currentIndex === track.index && playing ? '暂停' : '播放'
            }}</span>
          </button>
        </div>

        <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
          音频使用角色卡内置地址；当前版本仅支持播放 / 暂停，不提供歌单管理。
        </p>
      </template>

      <div
        v-else
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🎵</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">暂无音乐</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          {{ dataReady ? '这张角色卡还没有内置音乐。' : '角色卡数据还没有读取完成，稍后再看看。' }}
        </div>
      </div>
    </div>
  </div>
</template>
