<script setup lang="ts">
import { computed } from 'vue';
import { openModule, phoneStore } from '../store';
import { phoneModules } from '../../modules/registry';
import type { PhoneModule } from '../../modules/types';
import AppIcon from './AppIcon.vue';
import { formatClock, useClock } from './useClock';

const DOCK_IDS = ['phone', 'email', 'browser', 'settings'] as const;

const now = useClock();
const clockText = computed(() => formatClock(now.value));
const dateText = computed(() => {
  const d = now.value;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
});

/** 按 settings.enabledModules 过滤；只有显式为 false 才隐藏（默认显示）。 */
const enabledModules = computed<PhoneModule[]>(() => {
  const toggles = phoneStore.state?.settings?.enabledModules ?? {};
  return [...phoneModules]
    .filter(module => toggles[module.id] !== false)
    .sort((left, right) => left.order - right.order);
});

const gridApps = computed(() => enabledModules.value.filter(module => !(DOCK_IDS as readonly string[]).includes(module.id)));
const dockApps = computed(() => enabledModules.value.filter(module => (DOCK_IDS as readonly string[]).includes(module.id)));

const settingsHidden = computed(() => phoneStore.state?.settings?.enabledModules?.settings === false);

/** 首页「消息」图标上的未读角标（来自消息模块 records 里的 unread 标记）。 */
const totalUnread = computed<number>(() => {
  const modules = phoneStore.state?.modules as { messages?: { records?: unknown } } | undefined;
  const records = modules?.messages?.records;
  if (!Array.isArray(records)) return 0;
  return records.filter(item => item && typeof item === 'object' && (item as { unread?: unknown }).unread === true).length;
});

/** 旧版美化：角色卡里的手机背景图（没有就保持纯色/浅渐变）。 */
const phoneBg = computed(() => phoneStore.state?.profile.user?.phoneBg ?? '');
const homeStyle = computed(() =>
  phoneBg.value ? { backgroundImage: `url("${phoneBg.value.replace(/"/g, '%22')}")` } : {},
);
</script>

<template>
  <div
    class="home-screen app-home-screen sp-home"
    :class="{ 'home-screen--wallpaper': phoneBg !== '' }"
    data-sp-test="home"
    :style="homeStyle"
  >
    <div class="home-scroll">
      <div class="home-widgets widget-container" data-sp-test="home-widgets">
        <div class="home-widget home-widget--clock widget widget-clock">
          <div class="widget-clock-time time">{{ clockText }}</div>
          <div class="widget-clock-date date">{{ dateText }}</div>
        </div>
        <div class="home-widget home-widget--weather widget widget-weather">
          <div class="widget-weather-temp temp">20°C</div>
          <div class="widget-weather-text condition">晴朗</div>
        </div>
      </div>

      <div v-if="gridApps.length > 0" class="app-grid" role="list" data-sp-test="module-grid">
        <button
          v-for="module in gridApps"
          :key="module.id"
          type="button"
          role="listitem"
          class="app-item app-block"
          :data-sp-test="'module-' + module.id"
          :data-module-id="module.id"
          :aria-label="'打开' + module.title"
          :title="'打开' + module.title"
          @click="openModule(module.id)"
        >
          <span class="app-icon icon-container"><AppIcon :id="module.id" :size="24" /></span>
          <span
            v-if="module.id === 'messages' && totalUnread > 0"
            class="app-badge"
            data-sp-test="home-unread"
            :aria-label="'消息有 ' + totalUnread + ' 条未读'"
          >{{ totalUnread > 99 ? '99+' : totalUnread }}</span>
          <span class="app-title sp-app-title">{{ module.title }}</span>
        </button>
      </div>

      <div v-else class="sp-home-empty home-empty" data-sp-test="home-empty">
        <div class="sp-home-empty-icon" aria-hidden="true">🫥</div>
        <p class="sp-home-empty-title">所有应用都已关闭</p>
        <p class="sp-home-empty-hint">点下方按钮重新打开设置，就能把应用一个个开回来。</p>
        <button
          type="button"
          class="home-restore-btn"
          data-sp-test="restore-settings"
          aria-label="重新打开设置"
          @click="openModule('settings')"
        >重新打开设置</button>
      </div>
    </div>

    <div class="home-bottom">
      <button
        v-if="settingsHidden"
        type="button"
        class="home-restore-link"
        data-sp-test="restore-settings"
        aria-label="重新打开设置"
        @click="openModule('settings')"
      >⚙ 重新打开设置</button>
      <nav v-if="dockApps.length > 0" class="home-dock bottom-bar" aria-label="常用应用" data-sp-test="home-dock">
        <button
          v-for="module in dockApps"
          :key="module.id"
          type="button"
          class="app-item dock-item app"
          :data-sp-test="'module-' + module.id"
          :data-module-id="module.id"
          :aria-label="'打开' + module.title"
          :title="'打开' + module.title"
          @click="openModule(module.id)"
        >
          <span class="app-icon icon-container"><AppIcon :id="module.id" :size="24" /></span>
          <span
            v-if="module.id === 'messages' && totalUnread > 0"
            class="app-badge"
            data-sp-test="home-unread"
            :aria-label="'消息有 ' + totalUnread + ' 条未读'"
          >{{ totalUnread > 99 ? '99+' : totalUnread }}</span>
          <span class="app-title sp-app-title">{{ module.title }}</span>
        </button>
      </nav>
      <p class="home-note sp-home-note">小手机 · 消息与设置保存在当前角色卡</p>
    </div>
  </div>
</template>
