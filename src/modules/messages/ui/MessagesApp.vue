<script setup lang="ts">
import { ref, watch } from 'vue';
import { phoneStore } from '../../../app/store';
import type { ConversationSummary } from '../service';
import ChatDetail from './ChatDetail.vue';
import ConversationList from './ConversationList.vue';

/** 本地选中的会话（不写 phoneStore.activeConversation）。 */
const selected = ref<ConversationSummary | null>(null);

// 角色卡 / 聊天状态被整体替换（切换角色或聊天）时回到会话列表，避免显示旧卡的会话。
watch(
  () => phoneStore.state,
  (next, previous) => {
    if (next !== previous) selected.value = null;
  },
);

function selectConversation(conversation: ConversationSummary): void {
  selected.value = conversation;
}

function backToList(): void {
  selected.value = null;
}
</script>

<template>
  <div class="sp-messages" data-sp-test="messages-app">
    <ChatDetail
      v-if="selected"
      :key="selected.key"
      :conversation="selected"
      @back="backToList"
    />
    <ConversationList v-else @select="selectConversation" />
  </div>
</template>
