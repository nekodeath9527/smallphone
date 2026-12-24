<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { closePhone, phoneStore } from '../store';
import { displaySettings } from '../display-settings';
import { phoneModules } from '../../modules/registry';
import type { PhoneModule } from '../../modules/types';
import HomeScreen from './HomeScreen.vue';
import ModuleHost from './ModuleHost.vue';
import { formatClock, useClock } from './useClock';
import { clampOffsetToViewport, loadPhonePosition, savePhonePosition } from './phone-position';

const now = useClock();
const clockText = computed(() => formatClock(now.value));
const dateText = computed(() => {
  const d = now.value;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
});
const weekdayText = computed(() => `星期${['日', '一', '二', '三', '四', '五', '六'][now.value.getDay()]}`);

/** 当前模块；没有 state（未选卡/加载失败）时不渲染模块内容。 */
const activeModule = computed<PhoneModule | null>(() => {
  if (!phoneStore.state) return null;
  const id = phoneStore.activeModule;
  if (!id) return null;
  return phoneModules.find(module => module.id === id) ?? null;
});

const usesOwnChrome = computed(() => activeModule.value?.chrome === 'none');
/** 旧版状态栏时间只在首页可点；弹层展示当前日期/星期，不伪造剧情时间跳转。 */
const isHome = computed(() => activeModule.value === null);
const showTimeButton = computed(() => isHome.value && phoneStore.visible);
const timePanelOpen = ref(false);
/** 旧版非首页底部手势条；chrome:'none' 的模块自带底部导航，这里不叠加以免挡住其操作。 */
const showHomeIndicator = computed(() => Boolean(activeModule.value) && activeModule.value?.chrome !== 'none');

function toggleTimePanel(): void {
  if (!showTimeButton.value) return;
  timePanelOpen.value = !timePanelOpen.value;
}
function closeTimePanel(): void {
  timePanelOpen.value = false;
}

/** 旧版整机壁纸：phoneBg 绑到 .phone-container，首页仍保留自己的壁纸样式。 */
const phoneBg = computed(() => phoneStore.state?.profile.user?.phoneBg ?? '');
const containerStyle = computed(() =>
  phoneBg.value ? { backgroundImage: `url("${phoneBg.value.replace(/"/g, '%22')}")` } : {},
);

// ---- 拖动手机（旧版有拖动按钮；这里保留同样的小把手） ----
function positionStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}
const savedPosition = loadPhonePosition(positionStorage());
const dragX = ref(savedPosition.x);
const dragY = ref(savedPosition.y);
let dragStart: { x: number; y: number; baseX: number; baseY: number } | null = null;

function onDragStart(event: PointerEvent): void {
  dragStart = { x: event.clientX, y: event.clientY, baseX: dragX.value, baseY: dragY.value };
  window.addEventListener('pointermove', onDragMove);
  window.addEventListener('pointerup', onDragEnd, { once: true });
  event.preventDefault();
}
function onDragMove(event: PointerEvent): void {
  if (!dragStart) return;
  dragX.value = dragStart.baseX + (event.clientX - dragStart.x);
  dragY.value = dragStart.baseY + (event.clientY - dragStart.y);
}
function onDragEnd(): void {
  dragStart = null;
  window.removeEventListener('pointermove', onDragMove);
  const clamped = clampOffsetToViewport(
    { x: dragX.value, y: dragY.value },
    { width: window.innerWidth, height: window.innerHeight },
    360,
  );
  dragX.value = clamped.x;
  dragY.value = clamped.y;
  savePhonePosition(positionStorage(), clamped);
}

// Esc 关闭手机（焦点在酒馆输入框/页面时都生效；手机打开期间才监听）。
function onWindowKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    if (timePanelOpen.value) {
      event.stopPropagation();
      closeTimePanel();
      return;
    }
    event.stopPropagation();
    closePhone();
  }
}
onMounted(() => {
  window.addEventListener('keydown', onWindowKeydown);
});
onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onDragMove);
  window.removeEventListener('pointerup', onDragEnd);
  window.removeEventListener('keydown', onWindowKeydown);
});

const wrapperStyle = computed<Record<string, string>>(() => ({
  transform: `translate(${dragX.value}px, ${dragY.value}px)`,
  '--phone-drag-x': `${dragX.value}px`,
  '--phone-drag-y': `${dragY.value}px`,
}));
</script>

<template>
  <div
    class="phone-wrapper sp-phone"
    :class="{ 'controls-in-notch': displaySettings.controlsInNotchArea }"
    data-sp-test="phone"
    role="dialog"
    aria-label="小手机"
    :style="wrapperStyle"
  >
    <!-- 旧版装饰丝带：在壳体之下，只露外框外侧，不吞事件、不盖文本。 -->
    <div class="phone-charm" aria-hidden="true"></div>
    <div class="phone-container" :style="containerStyle">
      <div class="phone-frame">
        <div class="phone-notch" aria-hidden="true">
          <span class="notch-sensor phone-camera"></span>
          <span class="notch-speaker phone-speaker"></span>
          <span class="notch-forum"></span>
        </div>
        <div class="phone-screen sp-screen">
          <header class="phone-statusbar sp-statusbar status-bar">
            <div class="status-bar-left">
              <button
                v-if="showTimeButton"
                type="button"
                class="status-time sp-status-time clickable"
                data-sp-test="clock"
                aria-label="当前时间，点击查看日期和星期"
                aria-controls="sp-time-panel"
                :aria-expanded="timePanelOpen"
                @click="toggleTimePanel"
              >{{ clockText }}</button>
              <span
                v-else
                class="status-time sp-status-time"
                data-sp-test="clock"
                aria-label="当前时间"
              >{{ clockText }}</span>
            </div>
            <div class="status-bar-right status-icons" aria-hidden="true">
              <svg class="status-icon-svg fas fa fa-signal" width="17" height="12" viewBox="0 0 17 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="4.5" y="6" width="3" height="6" rx="1"/><rect x="9" y="3.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="1" width="3" height="11" rx="1"/></svg>
              <svg class="status-icon-svg fas fa fa-wifi" width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 11.2a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8zM4.4 6.7l1.3 1.3a3.3 3.3 0 0 1 4.6 0l1.3-1.3a5.2 5.2 0 0 0-7.2 0zM1.5 3.8l1.3 1.3a7.4 7.4 0 0 1 10.4 0l1.3-1.3a9.3 9.3 0 0 0-13 0z"/></svg>
              <svg class="status-icon-svg fas fa fa-battery-three-quarters" width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x=".7" y=".7" width="21" height="10.6" rx="3" stroke="currentColor" stroke-width="1.2"/><rect x="2.3" y="2.3" width="16" height="7.4" rx="1.6" fill="currentColor"/><path d="M23.3 4.1v3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </div>
          </header>

          <div
            v-if="timePanelOpen && showTimeButton"
            class="time-jump-overlay"
            data-sp-test="time-panel"
            @click.self="closeTimePanel"
          >
            <div
              id="sp-time-panel"
              class="time-jump-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sp-time-panel-title"
            >
              <div id="sp-time-panel-title" class="time-jump-title">当前时间</div>
              <div class="time-jump-desc">小手机时钟跟随本机；这里显示当前时间、日期和星期。</div>
              <div class="time-jump-current">
                <div class="time-jump-current-time">{{ clockText }}</div>
                <div class="time-jump-current-date">{{ dateText }} · {{ weekdayText }}</div>
              </div>
              <div class="time-jump-actions">
                <button type="button" class="time-jump-btn ghost" data-sp-test="time-panel-close" @click="closeTimePanel">关闭</button>
              </div>
            </div>
          </div>

          <div v-if="phoneStore.error" class="sp-banner sp-banner-error" role="alert" data-sp-test="error">
            <span class="sp-banner-icon" aria-hidden="true">⚠️</span>
            <span class="sp-banner-text">{{ phoneStore.error }}</span>
          </div>
          <div v-if="phoneStore.saveError" class="sp-banner sp-banner-warn" role="alert" data-sp-test="save-error">
            <span class="sp-banner-icon" aria-hidden="true">💾</span>
            <span class="sp-banner-text">保存失败：{{ phoneStore.saveError }}</span>
          </div>

          <div class="sp-body" :class="{ 'sp-body--own-chrome': usesOwnChrome }">
            <ModuleHost v-if="activeModule" :module="activeModule" />
            <HomeScreen v-else-if="phoneStore.state" />
            <div v-else-if="!phoneStore.ready" class="sp-placeholder" data-sp-test="loading">
              <div class="sp-placeholder-icon" aria-hidden="true">📱</div>
              <p>正在加载小手机…</p>
            </div>
            <div v-else class="sp-placeholder" data-sp-test="no-state">
              <div class="sp-placeholder-icon" aria-hidden="true">📵</div>
              <p>请先打开一张角色卡，再回来打开小手机。</p>
            </div>
          </div>
          <div
            v-if="showHomeIndicator"
            class="home-indicator-area"
            data-sp-test="home-indicator"
            aria-hidden="true"
          >
            <span class="home-indicator"></span>
          </div>
        </div>
      </div>
    </div>

    <button
      type="button"
      class="phone-close-btn"
      data-sp-test="close-phone"
      aria-label="关闭小手机"
      title="关闭小手机"
      @click="closePhone"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M2 2l10 10M12 2 2 12"/></svg>
    </button>
    <button
      type="button"
      class="phone-drag-btn"
      aria-label="拖动小手机"
      title="按住拖动小手机"
      @pointerdown="onDragStart"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.2 9.7 3 8.9 3.8 8.5 3.3v3.2h3.2l-.5-.4.8-.8L14.8 7 12 9.2l-.8-.8.5-.4H8.5v3.2l.4-.5.8.8L8 13.8 6.3 11.5l.8-.8.4.5V8H4.3l.5.4-.8.8L1.2 7l2.8-2.2.8.8-.5.4h3.2V3.3l-.4.5-.8-.8z"/></svg>
    </button>
  </div>
</template>
