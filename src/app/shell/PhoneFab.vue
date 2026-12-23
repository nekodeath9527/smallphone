<script setup lang="ts">
import { computed } from 'vue';
import { openPhone, phoneStore } from '../store';

/** 手机收起时，在悬浮按钮上也显示未读数量（最多 99+）。 */
const totalUnread = computed<number>(() => {
  const modules = phoneStore.state?.modules as { messages?: { records?: unknown } } | undefined;
  const records = modules?.messages?.records;
  if (!Array.isArray(records)) return 0;
  return records.filter(item => item && typeof item === 'object' && (item as { unread?: unknown }).unread === true).length;
});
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
    <span
      v-if="totalUnread > 0"
      class="sp-fab-badge"
      data-sp-test="fab-unread"
      :aria-label="'有 ' + totalUnread + ' 条未读消息'"
    >{{ totalUnread > 99 ? '99+' : totalUnread }}</span>
  </button>
</template>
