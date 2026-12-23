<script setup lang="ts">
import { computed } from 'vue';
import { listConversations, type ConversationSummary } from '../service';
import { conversationPreview } from './helpers';
import MessageAvatar from './MessageAvatar.vue';

const emit = defineEmits<{
  (event: 'select', conversation: ConversationSummary): void;
}>();

const sections = computed(() => listConversations());
</script>

<template>
  <div class="sp-conversations" data-sp-test="conversation-list">
    <section class="sp-conversation-section" aria-label="私聊会话">
      <h3 class="sp-section-title">
        私聊
        <span class="sp-section-count">{{ sections.private.length }}</span>
      </h3>
      <p v-if="sections.private.length === 0" class="sp-section-empty" data-sp-test="no-contacts">
        还没有联系人。角色卡里内置的角色会显示在这里。
      </p>
      <button
        v-for="conversation in sections.private"
        :key="conversation.key"
        type="button"
        class="sp-conversation"
        data-sp-test="conversation"
        :data-conversation-kind="conversation.kind"
        :data-conversation-name="conversation.name"
        :aria-label="'打开与' + conversation.title + '的聊天'"
        @click="emit('select', conversation)"
      >
        <MessageAvatar :src="conversation.avatar" :name="conversation.title" size="lg" />
        <span class="sp-conversation-main">
          <span class="sp-conversation-top">
            <span class="sp-conversation-name">{{ conversation.title }}</span>
            <time v-if="conversation.latest" class="sp-conversation-time">{{ conversation.latest.time }}</time>
          </span>
          <span
            class="sp-conversation-preview"
            :class="{ 'sp-conversation-preview--empty': !conversation.latest }"
          >{{ conversationPreview(conversation.latest) }}</span>
        </span>
      </button>
    </section>

    <section class="sp-conversation-section" aria-label="群聊会话">
      <h3 class="sp-section-title">
        群聊
        <span class="sp-section-count">{{ sections.group.length }}</span>
      </h3>
      <p v-if="sections.group.length === 0" class="sp-section-empty" data-sp-test="no-groups">
        还没有群聊。角色卡里内置的群会显示在这里。
      </p>
      <button
        v-for="conversation in sections.group"
        :key="conversation.key"
        type="button"
        class="sp-conversation"
        data-sp-test="conversation"
        :data-conversation-kind="conversation.kind"
        :data-conversation-name="conversation.name"
        :aria-label="'打开群聊' + conversation.title"
        @click="emit('select', conversation)"
      >
        <MessageAvatar :src="conversation.avatar" :name="conversation.title" size="lg" />
        <span class="sp-conversation-main">
          <span class="sp-conversation-top">
            <span class="sp-conversation-name">{{ conversation.title }}</span>
            <time v-if="conversation.latest" class="sp-conversation-time">{{ conversation.latest.time }}</time>
          </span>
          <span
            class="sp-conversation-preview"
            :class="{ 'sp-conversation-preview--empty': !conversation.latest }"
          >{{ conversationPreview(conversation.latest) }}</span>
        </span>
      </button>
    </section>
  </div>
</template>
