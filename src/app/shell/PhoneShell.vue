<script setup lang="ts">
import { computed } from 'vue';
import { closePhone, phoneStore } from '../store';
import { phoneModules } from '../../modules/registry';
import type { PhoneModule } from '../../modules/types';
import HomeScreen from './HomeScreen.vue';
import ModuleHost from './ModuleHost.vue';
import { formatClock, useClock } from './useClock';

const now = useClock();
const clockText = computed(() => formatClock(now.value));

/** 当前模块；没有 state（未选卡/加载失败）时不渲染模块内容。 */
const activeModule = computed<PhoneModule | null>(() => {
  if (!phoneStore.state) return null;
  const id = phoneStore.activeModule;
  if (!id) return null;
  return phoneModules.find(module => module.id === id) ?? null;
});
</script>

<template>
  <section class="sp-phone" data-sp-test="phone" role="dialog" aria-label="小手机" aria-modal="false">
    <div class="sp-screen">
      <header class="sp-statusbar">
        <span class="sp-status-time" data-sp-test="clock" aria-label="当前时间">{{ clockText }}</span>
        <span class="sp-status-title">小手机</span>
        <button
          type="button"
          class="sp-icon-button sp-status-close"
          data-sp-test="close-phone"
          aria-label="关闭小手机"
          title="关闭小手机"
          @click="closePhone"
        >✕</button>
      </header>

      <div v-if="phoneStore.error" class="sp-banner sp-banner-error" role="alert" data-sp-test="error">
        <span class="sp-banner-icon" aria-hidden="true">⚠️</span>
        <span class="sp-banner-text">{{ phoneStore.error }}</span>
      </div>
      <div v-if="phoneStore.saveError" class="sp-banner sp-banner-warn" role="alert" data-sp-test="save-error">
        <span class="sp-banner-icon" aria-hidden="true">💾</span>
        <span class="sp-banner-text">保存失败：{{ phoneStore.saveError }}</span>
      </div>

      <div class="sp-body">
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
    </div>
  </section>
</template>
