<script setup lang="ts">
import { goHome } from '../store';
import type { PhoneModule } from '../../modules/types';

defineProps<{ module: PhoneModule }>();
</script>

<template>
  <div class="sp-module" :data-module-id="module.id" data-sp-test="module-view">
    <header class="sp-module-header">
      <button
        type="button"
        class="sp-back-button"
        data-sp-test="module-back"
        aria-label="返回首页"
        title="返回首页"
        @click="goHome"
      >
        <span aria-hidden="true">‹</span> 返回
      </button>
      <div class="sp-module-title">
        <span class="sp-module-title-icon" aria-hidden="true">{{ module.icon }}</span>
        <span class="sp-module-title-text">{{ module.title }}</span>
      </div>
      <span class="sp-module-header-spacer" aria-hidden="true"></span>
    </header>
    <div class="sp-module-content" :data-module-id="module.id">
      <component :is="module.component" :key="module.id" />
    </div>
  </div>
</template>
