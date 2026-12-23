<script setup lang="ts">
import { ref, watch } from 'vue';
import { phoneStore } from '../../../app/store';
import { resolveConversationByName, type ConversationSummary } from '../service';
import ChatDetail from './ChatDetail.vue';
import ConversationList from './ConversationList.vue';

/**
 * 当前打开的会话（本地 ref；同时把会话名写回 phoneStore.activeConversation，
 * 供「消息管理 → 去聊天」这类跨页面跳转使用）。
 */
const selected = ref<ConversationSummary | null>(
  resolveConversationByName(phoneStore.activeConversation),
);

// 角色卡 / 聊天状态被整体替换（切换角色或聊天）时回到会话列表，避免显示旧卡的会话。
watch(
  () => phoneStore.state,
  (next, previous) => {
    if (next !== previous) selected.value = null;
  },
);

// 其它页面请求打开某个聊天（openConversation 设置了 activeConversation）时跟着切过去。
watch(
  () => phoneStore.activeConversation,
  name => {
    if (typeof name !== 'string' || name === '') return;
    const conversation = resolveConversationByName(name);
    if (conversation) selected.value = conversation;
  },
);

function selectConversation(conversation: ConversationSummary): void {
  selected.value = conversation;
  phoneStore.activeConversation = conversation.name;
}

function backToList(): void {
  selected.value = null;
  phoneStore.activeConversation = null;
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
