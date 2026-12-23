<script setup lang="ts">
import { openPhone } from '../store';
</script>

<template>
  <button
    type="button"
    class="sp-fab"
    data-sp-test="open-phone"
    aria-label="打开小手机"
    title="打开小手机"
    @click="openPhone"
  >
    <span class="sp-fab-icon" aria-hidden="true">📱</span>
    <span class="sp-fab-label">小手机</span>
  </button>
</template>
