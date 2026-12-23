<script setup lang="ts">
import { goHome } from '../store';
import type { PhoneModule } from '../../modules/types';

defineProps<{ module: PhoneModule }>();
</script>

<template>
  <div
    class="sp-module module-view"
    :class="{ 'module-view--own': module.chrome === 'none' }"
    :data-module-id="module.id"
    data-sp-test="module-view"
  >
    <template v-if="module.chrome !== 'none'">
      <header class="old-header module-header">
        <button
          type="button"
          class="header-back sp-back-button"
          data-sp-test="module-back"
          aria-label="返回首页"
          title="返回首页"
          @click="goHome"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>
        </button>
        <h1 class="header-title sp-module-title-text">{{ module.title }}</h1>
        <span class="header-right" aria-hidden="true"></span>
      </header>
    </template>
    <div class="sp-module-content module-content" :class="{ 'module-content--own': module.chrome === 'none' }" :data-module-id="module.id">
      <component :is="module.component" :key="module.id" />
    </div>
  </div>
</template>
