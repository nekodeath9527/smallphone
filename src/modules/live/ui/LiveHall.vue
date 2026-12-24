<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LiveFilterKey, LiveHallViewModel } from '../view-model';

const props = defineProps<{ model: LiveHallViewModel }>();

const emit = defineEmits<{
  (event: 'back'): void;
  (event: 'filter', key: LiveFilterKey): void;
  (event: 'enter', roomId: string): void;
}>();

const failedCovers = ref<Record<string, boolean>>({});

function coverKey(roomId: string, cover: string): string {
  return `${roomId}|${cover}`;
}

function markCoverFailed(roomId: string, cover: string): void {
  failedCovers.value[coverKey(roomId, cover)] = true;
}

const footnote = computed(() => {
  if (props.model.totalRooms === 0) {
    return '还没有直播间。直播内容来自 AI 写入的本地内容块，不是真实联网直播；所有互动只保存在当前角色卡。';
  }
  return props.model.demoRoomCount > 0
    ? '演示房间的在线人数、点赞、弹幕均为本地样例，不是真实直播；所有互动只保存在当前角色卡。'
    : '以上直播间来自 AI 写入的本地内容块，不是真实联网直播；所有互动只保存在当前角色卡。';
});
</script>

<template>
  <section class="sp-live-hall" data-sp-test="live-hall" aria-label="直播广场">
    <header class="sp-live-top">
      <button
        type="button"
        class="sp-live-round-btn"
        data-sp-test="live-back"
        aria-label="返回首页"
        title="返回首页"
        @click="emit('back')"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <h1 class="sp-live-top-title">直播</h1>
      <span class="sp-live-top-spacer" aria-hidden="true"></span>
    </header>

    <nav class="sp-live-chips" aria-label="直播分类筛选" data-sp-test="live-filters">
      <button
        v-for="chip in model.filters"
        :key="chip.key"
        type="button"
        class="sp-live-chip"
        :class="{ 'is-active': chip.active }"
        :aria-pressed="chip.active"
        :aria-label="`${chip.label}（${chip.count} 个结果）`"
        :data-sp-test="`live-filter-${chip.key}`"
        @click="emit('filter', chip.key)"
      >{{ chip.label }}</button>
    </nav>

    <div class="sp-live-hall-scroll">
      <div class="sp-live-hall-meta">
        <span class="sp-live-source-note" data-sp-test="live-source-note">{{ model.sourceNote }}</span>
        <span class="sp-live-hall-count">{{ model.rooms.length }} / {{ model.totalRooms }} 间</span>
      </div>

      <div v-if="model.isEmpty" class="sp-live-empty" data-sp-test="live-empty">
        <span class="sp-live-empty-emoji" aria-hidden="true">📺</span>
        <p class="sp-live-empty-title">这里暂时没有直播</p>
        <p class="sp-live-empty-text">{{ model.emptyText }}</p>
        <button
          v-if="model.filter !== 'all'"
          type="button"
          class="sp-live-empty-btn"
          data-sp-test="live-reset-filter"
          @click="emit('filter', 'all')"
        >看看推荐</button>
      </div>

      <div v-else class="sp-live-list" data-sp-test="live-room-list">
        <button
          v-for="room in model.rooms"
          :key="room.id"
          type="button"
          class="sp-live-card"
          data-sp-test="live-room-card"
          :data-room-id="room.id"
          :data-streamer="room.streamer"
          :data-status="room.status"
          :aria-label="`进入${room.streamer}的直播间：${room.title}（${room.statusLabel}）`"
          @click="emit('enter', room.id)"
        >
          <span class="sp-live-cover" :class="`sp-live-tone-${room.tone}`" aria-hidden="true">
            <span class="sp-live-cover-glow"></span>
            <span class="sp-live-cover-watermark">{{ room.streamerInitial }}</span>
            <span class="sp-live-cover-emoji">{{ room.coverEmoji }}</span>
            <img
              v-if="room.cover && !failedCovers[coverKey(room.id, room.cover)]"
              class="sp-live-cover-img"
              :src="room.cover"
              alt=""
              loading="lazy"
              @error="markCoverFailed(room.id, room.cover)"
            />
            <span class="sp-live-cover-shade"></span>
            <span class="sp-live-badge" :class="room.isLive ? 'is-live' : 'is-ended'" data-sp-test="live-status">
              <i v-if="room.isLive" class="sp-live-live-dot"></i>{{ room.statusLabel }}
            </span>
            <span class="sp-live-viewers" :aria-label="`观看人数 ${room.viewers}`">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-6.8 10-6.8S22 12 22 12s-3.8 6.8-10 6.8S2 12 2 12Z" /><circle cx="12" cy="12" r="2.8" /></svg>
              {{ room.viewerText }}
            </span>
            <span v-if="room.isDemo" class="sp-live-origin-pill">本地演示</span>
            <span v-else class="sp-live-origin-pill is-ai">AI 剧情</span>
          </span>

          <span class="sp-live-card-info">
            <span class="sp-live-card-main">
              <span class="sp-live-avatar" aria-hidden="true">{{ room.streamerInitial }}</span>
              <span class="sp-live-card-text">
                <span class="sp-live-card-title">{{ room.title }}</span>
                <span class="sp-live-card-streamer">
                  <span class="sp-live-card-streamer-name">{{ room.streamer }}</span>
                  <span v-if="room.followed" class="sp-live-flag">已关注</span>
                  <span v-if="room.liked" class="sp-live-flag is-liked">已赞</span>
                </span>
              </span>
              <span class="sp-live-card-arrow" aria-hidden="true">›</span>
            </span>
            <span class="sp-live-card-stats">
              <span class="sp-live-stat">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.8-6.8 10-6.8S22 12 22 12s-3.8 6.8-10 6.8S2 12 2 12Z" /><circle cx="12" cy="12" r="2.8" /></svg>
                {{ room.viewerText }}
              </span>
              <span class="sp-live-stat">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.6c-.3 0-.6-.1-.9-.3C7 17 2.8 13.3 2.8 8.9 2.8 5.9 5 3.8 7.7 3.8c1.8 0 3.4.9 4.3 2.3.9-1.4 2.5-2.3 4.3-2.3 2.7 0 4.9 2.1 4.9 5.1 0 4.4-4.2 8.1-8.3 11.4-.3.2-.6.3-.9.3Z" /></svg>
                {{ room.likeText }}
              </span>
              <span class="sp-live-stat">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.4" /><path d="M2.8 19.2c.5-3 2.9-4.8 6.2-4.8s5.7 1.8 6.2 4.8" /><path d="M16.5 5.2a3.2 3.2 0 0 1 0 5.8M18.4 14.6c1.6.6 2.6 2.1 2.9 4.2" /></svg>
                {{ room.followerText }}
              </span>
              <span class="sp-live-stat sp-live-stat--cat">{{ room.categoryLabel }}</span>
            </span>
          </span>
        </button>
      </div>

      <p class="sp-live-footnote">{{ footnote }}</p>
    </div>

    <p class="sp-live-sr-only" aria-live="polite">
      当前筛选：{{ model.filters.find(chip => chip.active)?.label ?? '推荐' }}，共 {{ model.rooms.length }} 间直播间
    </p>
  </section>
</template>

<style scoped>
.sp-live-hall {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #f6f2ec;
  font-family: inherit;
  position: relative;
}

.sp-live-top {
  flex: none;
  display: grid;
  grid-template-columns: 34px 1fr 34px;
  align-items: center;
  gap: 6px;
  padding: 39px 24px 9px 12px;
  background: linear-gradient(180deg, rgba(15, 20, 38, 0.94) 0%, rgba(15, 20, 38, 0.3) 100%);
}

.sp-live-round-btn {
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease;
}
.sp-live-round-btn:hover { background: rgba(255, 255, 255, 0.16); }
.sp-live-round-btn:active { transform: scale(0.93); }

.sp-live-top-title {
  margin: 0;
  text-align: center;
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #fff;
  white-space: nowrap;
}

.sp-live-top-spacer { width: 34px; height: 1px; }

.sp-live-chips {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 1px 12px 9px;
  overflow-x: auto;
  scrollbar-width: none;
}
.sp-live-chips::-webkit-scrollbar { display: none; }

.sp-live-chip {
  flex: none;
  height: 30px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.075);
  background: rgba(255, 255, 255, 0.055);
  color: rgba(255, 255, 255, 0.68);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.sp-live-chip:hover { background: rgba(255, 255, 255, 0.11); color: #fff; }
.sp-live-chip:active { transform: scale(0.95); }
.sp-live-chip.is-active {
  color: #fff;
  background: linear-gradient(135deg, #ff5f6d 0%, #ff8a4c 100%);
  border-color: transparent;
  box-shadow: 0 4px 13px rgba(255, 96, 80, 0.34);
}

.sp-live-hall-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 0 18px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
  overscroll-behavior: contain;
}
.sp-live-hall-scroll::-webkit-scrollbar { width: 4px; }
.sp-live-hall-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); border-radius: 999px; }

.sp-live-hall-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 2px 14px 9px;
  font-size: 10px;
  line-height: 1.4;
}
.sp-live-source-note {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #ffbe9f;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-live-source-note::before {
  content: '';
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #ff9469;
  box-shadow: 0 0 0 3px rgba(255, 148, 105, 0.14);
}
.sp-live-hall-count {
  flex: none;
  color: rgba(255, 255, 255, 0.42);
  white-space: nowrap;
}

.sp-live-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 12px 2px;
}

.sp-live-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.075);
  border-radius: 20px;
  overflow: hidden;
  background: #161d35;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(2, 6, 20, 0.32);
  transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  appearance: none;
}
.sp-live-card:hover {
  border-color: rgba(255, 150, 110, 0.38);
  box-shadow: 0 12px 28px rgba(2, 6, 20, 0.42);
}
.sp-live-card:active { transform: scale(0.985); }

.sp-live-cover {
  position: relative;
  display: block;
  width: 100%;
  height: 132px;
  overflow: hidden;
  background-color: #232c4f;
}
.sp-live-tone-0 { background: linear-gradient(135deg, #3d1f5c 0%, #9c3567 48%, #ff8a5b 100%); }
.sp-live-tone-1 { background: linear-gradient(135deg, #0d2349 0%, #2563a6 52%, #36d1dc 100%); }
.sp-live-tone-2 { background: linear-gradient(135deg, #2e1065 0%, #7c3aed 46%, #f43f8e 100%); }
.sp-live-tone-3 { background: linear-gradient(135deg, #123047 0%, #1c6b7a 50%, #e8a94c 100%); }
.sp-live-tone-4 { background: linear-gradient(135deg, #10233a 0%, #1f5f55 52%, #73d6a0 100%); }
.sp-live-tone-5 { background: linear-gradient(135deg, #2b193d 0%, #7a3b3f 48%, #ffb86b 100%); }

.sp-live-cover-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 76% 24%, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0) 42%),
    radial-gradient(circle at 16% 100%, rgba(8, 10, 24, 0.42) 0%, rgba(8, 10, 24, 0) 55%);
  z-index: 0;
}
.sp-live-cover-watermark {
  position: absolute;
  left: 14px;
  bottom: -20px;
  z-index: 1;
  font-size: 104px;
  font-weight: 900;
  line-height: 1;
  color: rgba(255, 255, 255, 0.13);
  letter-spacing: -0.02em;
  pointer-events: none;
}
.sp-live-cover-emoji {
  position: absolute;
  right: 34px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  font-size: 56px;
  line-height: 1;
  filter: drop-shadow(0 8px 16px rgba(8, 8, 24, 0.36));
}
.sp-live-cover-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 2;
}
.sp-live-cover-shade {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: linear-gradient(180deg, rgba(8, 12, 24, 0.34) 0%, rgba(8, 12, 24, 0) 42%, rgba(8, 12, 24, 0.46) 100%);
  pointer-events: none;
}

.sp-live-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.2px;
  color: #fff;
}
.sp-live-badge.is-live {
  background: linear-gradient(135deg, #ff5f6d 0%, #ff8a4c 100%);
  box-shadow: 0 4px 12px rgba(255, 92, 106, 0.38);
}
.sp-live-badge.is-ended {
  background: rgba(10, 15, 30, 0.72);
  color: #cbd5e1;
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.sp-live-live-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #fff;
  animation: sp-live-pulse 1.5s ease-in-out infinite;
}
@keyframes sp-live-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.8); }
}

.sp-live-viewers {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 5;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(8, 12, 24, 0.55);
  color: rgba(255, 255, 255, 0.92);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.sp-live-origin-pill {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 5;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(8, 12, 24, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #ffd8c2;
  font-size: 9px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.3px;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.sp-live-origin-pill.is-ai { color: #bfe3ff; }

.sp-live-card-info {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 11px 12px 12px;
  min-width: 0;
}
.sp-live-card-main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.sp-live-avatar {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 800;
  line-height: 1;
  color: #fff;
  background: linear-gradient(140deg, #3d4d7c 0%, #7c5bc7 100%);
  border: 2px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 0 0 2px rgba(255, 112, 94, 0.2);
}
.sp-live-card-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.sp-live-card-title {
  display: block;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.35;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-live-card-streamer {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  font-size: 11.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.62);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sp-live-card-streamer-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-live-flag {
  flex: none;
  padding: 1px 5px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 700;
  line-height: 1.5;
  color: #ffd0b8;
  background: rgba(255, 138, 92, 0.16);
  border: 1px solid rgba(255, 138, 92, 0.26);
}
.sp-live-flag.is-liked { color: #ffc1cb; background: rgba(255, 95, 120, 0.16); border-color: rgba(255, 95, 120, 0.28); }
.sp-live-card-arrow {
  flex: none;
  font-size: 20px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.28);
  padding-bottom: 2px;
}

.sp-live-card-stats {
  display: flex;
  align-items: center;
  gap: 11px;
  font-size: 11px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.55);
}
.sp-live-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
.sp-live-stat svg { flex: none; opacity: 0.85; }
.sp-live-stat--cat {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  color: #c7d2fe;
  font-size: 10px;
  font-weight: 600;
}

.sp-live-empty {
  margin: 4px 12px 0;
  padding: 30px 18px 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  text-align: center;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.035);
}
.sp-live-empty-emoji { font-size: 34px; line-height: 1.1; }
.sp-live-empty-title { margin: 0; font-size: 14px; font-weight: 700; color: #fff; }
.sp-live-empty-text { margin: 0; font-size: 11.5px; line-height: 1.65; color: rgba(255, 255, 255, 0.52); max-width: 250px; }
.sp-live-empty-btn {
  margin-top: 6px;
  height: 32px;
  padding: 0 18px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #ff5f6d 0%, #ff8a4c 100%);
  color: #fff;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 13px rgba(255, 96, 80, 0.3);
}
.sp-live-empty-btn:active { transform: scale(0.95); }

.sp-live-footnote {
  margin: 13px 14px 0;
  font-size: 10px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.36);
  overflow-wrap: anywhere;
}

.sp-live-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.sp-live-hall button:focus-visible {
  outline: 2px solid #ffc08a;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .sp-live-live-dot { animation: none; }
  .sp-live-card, .sp-live-chip, .sp-live-round-btn { transition: none; }
}
</style>
