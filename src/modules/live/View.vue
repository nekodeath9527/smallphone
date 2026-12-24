<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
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
</script>

<template>
  <div class="sp-live-root" data-sp-test="live-root">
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
</style>

<style>
/* 深色直播页里的状态栏文字改为白色；只在直播模块挂载时生效，不改其它模块。 */
.phone-wrapper:has(.sp-live-root) .phone-statusbar {
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.55);
}
</style>
