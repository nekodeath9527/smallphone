<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import { generateLiveRooms } from './generation';
import {
  buildLiveHallViewModel,
  buildLiveRoomViewModel,
  createInitialLiveState,
  enterLiveRoom,
  leaveLiveRoom,
  nextLiveContent,
  normalizeLiveState,
  sendLiveBarrage,
  sendLiveGift,
  sendLiveSuperchat,
  toggleLiveFollow,
  toggleLiveLike,
  type LiveFilterKey,
  type LiveState,
} from './view-model';
import LiveHall from './ui/LiveHall.vue';
import LiveRoom from './ui/LiveRoom.vue';

/** 广场分类筛选只属于本次打开的临时 UI 状态，不写入角色卡。 */
const filter = ref<LiveFilterKey>('all');
/** 「AI 刷新」生成中标记；组件卸载后仍可能完成，只改响应式值，不碰已卸载 DOM。 */
const generating = ref(false);
const notice = ref('');
let noticeTimer: ReturnType<typeof setTimeout> | null = null;

function rawModuleState(): unknown {
  return phoneStore.state ? getModuleState<unknown>(phoneStore.state, 'live', undefined) : undefined;
}

const liveState = computed<LiveState>(() => normalizeLiveState(rawModuleState()));
const hall = computed(() => buildLiveHallViewModel(liveState.value, filter.value));
const detail = computed(() => buildLiveRoomViewModel(liveState.value, liveState.value.selectedRoomId));

const myName = computed(() => {
  return resolvePhoneUserDisplayName(phoneStore.state?.profile?.user);
});

/**
 * 首次打开：没有 modules.live 时写入空直播状态并保存（不再默认播种演示房间）。
 * 已有状态但结构较旧 / 缺字段时归一化后写回，保证刷新行为一致。
 */
function ensureLiveModuleState(): void {
  const storeState = phoneStore.state;
  if (!storeState) return;
  const raw = getModuleState<unknown>(storeState, 'live', undefined);
  if (raw === undefined) {
    setModuleState(storeState, 'live', createInitialLiveState());
    scheduleSave();
    return;
  }
  const normalized = normalizeLiveState(raw);
  try {
    if (JSON.stringify(normalized) !== JSON.stringify(raw)) {
      setModuleState(storeState, 'live', normalized);
      scheduleSave();
    }
  } catch {
    setModuleState(storeState, 'live', normalized);
    scheduleSave();
  }
}

ensureLiveModuleState();
watch(() => phoneStore.state, () => ensureLiveModuleState());

function commit(next: LiveState): void {
  const storeState = phoneStore.state;
  if (!storeState) return;
  setModuleState(storeState, 'live', next);
  scheduleSave();
}

function onHomeBack(): void {
  goHome();
}

function onFilter(key: LiveFilterKey): void {
  filter.value = key;
}

function onEnter(roomId: string): void {
  const current = liveState.value;
  if (current.selectedRoomId === roomId) return;
  commit(enterLiveRoom(current, roomId));
}

function onLeaveRoom(): void {
  const current = liveState.value;
  if (!current.selectedRoomId) return;
  commit(leaveLiveRoom(current));
}

function selectedRoomId(): string | null {
  return detail.value?.id ?? null;
}

function onFollow(): void {
  const roomId = selectedRoomId();
  if (!roomId) return;
  commit(toggleLiveFollow(liveState.value, roomId));
}

function onLike(): void {
  const roomId = selectedRoomId();
  if (!roomId) return;
  commit(toggleLiveLike(liveState.value, roomId));
}

function onNextContent(): void {
  const roomId = selectedRoomId();
  if (!roomId) return;
  const next = nextLiveContent(liveState.value, roomId);
  if (next !== liveState.value) commit(next);
}

function onSendBarrage(text: string): void {
  const roomId = selectedRoomId();
  if (!roomId) return;
  const next = sendLiveBarrage(liveState.value, roomId, text, { name: myName.value });
  if (next !== liveState.value) commit(next);
}

function onSendSuperchat(payload: { amount: number; text: string; anonymous: boolean }): void {
  const roomId = selectedRoomId();
  if (!roomId) return;
  const next = sendLiveSuperchat(liveState.value, roomId, {
    amount: payload.amount,
    text: payload.text,
    name: myName.value,
    anonymous: payload.anonymous,
  });
  if (next !== liveState.value) commit(next);
}

function onSendGift(payload: { gift: string; icon: string; price: number; anonymous: boolean }): void {
  const roomId = selectedRoomId();
  if (!roomId) return;
  const result = sendLiveGift(liveState.value, roomId, {
    gift: payload.gift,
    icon: payload.icon,
    price: payload.price,
    name: myName.value,
    anonymous: payload.anonymous,
  });
  if (result.gift) commit(result.state);
}

/** AI 刷新完成后回到「推荐」首屏，让新房间立刻可见。 */
function showGenerationNotice(message: string): void {
  notice.value = message;
  filter.value = 'all';
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    notice.value = '';
    noticeTimer = null;
  }, 3600);
}

/** 直播广场「AI 刷新」：走外部 AI 生成 2–4 间新直播间（旧 V6.19 的 AI 刷新能力）。 */
async function onGenerate(): Promise<void> {
  if (generating.value) return;
  generating.value = true;
  try {
    const result = await generateLiveRooms();
    showGenerationNotice(result.message);
  } catch (error) {
    showGenerationNotice(error instanceof Error ? error.message : String(error));
  } finally {
    generating.value = false;
  }
}

onBeforeUnmount(() => {
  if (noticeTimer) {
    clearTimeout(noticeTimer);
    noticeTimer = null;
  }
});
</script>

<template>
  <div class="sp-live-root" data-sp-test="live-root">
    <!-- 生成中的全屏轻遮罩：loading 态 + notice；只覆盖直播页，不拦其它模块。 -->
    <div v-if="generating" class="sp-live-gen-loading" data-sp-test="live-generate-loading">
      <span class="sp-live-gen-spinner" aria-hidden="true"></span>
      <span>生成中…</span>
    </div>
    <div v-if="notice" class="sp-live-gen-notice" data-sp-test="live-generate-notice" role="status">{{ notice }}</div>
    <!-- 直播广场的「AI 刷新」入口：按钮叠在头部右侧（LiveHall 头部是三列网格，左返回/中标题/右占位）。 -->
    <button
      v-if="!detail"
      type="button"
      class="sp-live-gen-btn"
      data-sp-test="live-generate"
      aria-label="AI 刷新直播间"
      :title="generating ? '正在请求外部 AI…' : '调外部 AI 生成 2–4 间新直播间（需先在设置 → API 配置里配置）'"
      :disabled="generating"
      @click="onGenerate"
    >{{ generating ? '生成中…' : 'AI 刷新' }}</button>
    <LiveHall
      v-if="!detail"
      :model="hall"
      @back="onHomeBack"
      @filter="onFilter"
      @enter="onEnter"
    />
    <LiveRoom
      v-else
      :key="detail.id"
      :detail="detail"
      @back="onLeaveRoom"
      @follow="onFollow"
      @like="onLike"
      @next-content="onNextContent"
      @send-barrage="onSendBarrage"
      @send-superchat="onSendSuperchat"
      @send-gift="onSendGift"
    />
  </div>
</template>

<style scoped>
.sp-live-root {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  color: #f6f2ec;
  background:
    radial-gradient(130% 78% at 86% -6%, #3a2356 0%, rgba(58, 35, 86, 0) 58%),
    radial-gradient(95% 60% at 0% 104%, #1a2a52 0%, rgba(26, 42, 82, 0) 62%),
    linear-gradient(180deg, #12172b 0%, #0c1120 55%, #0a0e1b 100%);
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* AI 刷新 loading 遮罩（生成中禁止重复点击：按钮本身也 disabled）。 */
.sp-live-gen-loading {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(8, 11, 22, 0.62);
  backdrop-filter: blur(2px);
  color: #dfe6ff;
  font-size: 13px;
  letter-spacing: 1px;
}
.sp-live-gen-spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.22);
  border-top-color: #9db7ff;
  animation: sp-live-gen-spin 0.9s linear infinite;
}
@keyframes sp-live-gen-spin {
  to { transform: rotate(360deg); }
}

/* AI 刷新结果 / 错误提示条（各模块统一叫 <app>-generate-notice）。 */
.sp-live-gen-notice {
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  z-index: 31;
  max-width: 86%;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(12, 17, 34, 0.92);
  border: 1px solid rgba(157, 183, 255, 0.4);
  color: #e7edff;
  font-size: 12px;
  line-height: 1.5;
  box-shadow: 0 4px 14px rgba(4, 8, 20, 0.45);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 「AI 刷新」按钮：叠在头部右侧占位上（与返回键同款圆钮样式）。 */
.sp-live-gen-btn {
  position: absolute;
  top: 40px;
  right: 12px;
  z-index: 32;
  height: 32px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(157, 183, 255, 0.45);
  background: rgba(38, 48, 92, 0.85);
  color: #dfe8ff;
  font-size: 11.5px;
  letter-spacing: 0.5px;
  cursor: pointer;
  appearance: none;
  transition: background 0.15s ease, transform 0.12s ease;
}
.sp-live-gen-btn:hover { background: rgba(52, 66, 122, 0.95); }
.sp-live-gen-btn:active { transform: scale(0.95); }
.sp-live-gen-btn:disabled { opacity: 0.6; cursor: default; }
</style>

<style>
/* 深色直播页里的状态栏文字改为白色；只在直播模块挂载时生效，不改其它模块。 */
.phone-wrapper:has(.sp-live-root) .phone-statusbar {
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
}
</style>
