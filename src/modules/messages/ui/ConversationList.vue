<script setup lang="ts">
import { computed, ref } from 'vue';
import { goHome, phoneStore } from '../../../app/store';
import {
  conversationKey,
  getMessageRecords,
  getTotalUnreadCount,
  listConversations,
  markAllConversationsRead,
  type ConversationSummary,
} from '../service';
import { conversationPreview } from './helpers';
import MessageAvatar from './MessageAvatar.vue';

const emit = defineEmits<{
  (event: 'select', conversation: ConversationSummary): void;
}>();

const sections = computed(() => listConversations());

/** 每个会话的未读数（新到消息且未打开过该聊天）。 */
const unreadByKey = computed<Map<string, number>>(() => {
  const counts = new Map<string, number>();
  for (const record of getMessageRecords()) {
    if (record.unread !== true) continue;
    const key = conversationKey(record.kind, record.conversationName);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
});

/** 旧版列表：私聊与群聊混排，有最近消息的按时间倒序在前，没有消息的排在后面。 */
const allConversations = computed<ConversationSummary[]>(() => {
  const all = [...sections.value.private, ...sections.value.group];
  return all.sort((left, right) => {
    const lt = left.latest?.dateTime ?? '';
    const rt = right.latest?.dateTime ?? '';
    if (lt !== rt) return rt.localeCompare(lt);
    if (left.latest && !right.latest) return -1;
    if (!left.latest && right.latest) return 1;
    return 0;
  });
});

const activeTab = ref<'messages' | 'friends'>('messages');

/** 所有聊天的未读总数；>0 时列表右上角显示「全部已读」按钮。 */
const totalUnread = computed<number>(() => getTotalUnreadCount());

function markAllRead(): void {
  markAllConversationsRead();
}

const listBgStyle = computed(() => {
  const bg = phoneStore.state?.profile.user?.chatListBg ?? '';
  return bg ? { backgroundImage: `url("${bg.replace(/"/g, '%22')}")` } : {};
});
const hasListBg = computed(() => (phoneStore.state?.profile.user?.chatListBg ?? '') !== '');
</script>

<template>
  <div class="messages-app sp-conversations app-chat-container" data-sp-test="conversation-list">
    <header class="old-header messages-header nav-bar">
      <button
        type="button"
        class="header-back nav-left nav-back"
        data-sp-test="messages-home"
        aria-label="返回首页"
        title="返回首页"
        @click="goHome"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>
      </button>
      <h1 class="header-title nav-title">{{ activeTab === 'messages' ? '消息' : '新朋友' }}</h1>
      <button
        v-if="totalUnread > 0"
        type="button"
        class="header-right header-mark-all nav-actions nav-btn"
        data-sp-test="mark-all-read"
        :aria-label="'全部标为已读（' + totalUnread + ' 条未读）'"
        :title="'全部标为已读（' + totalUnread + ' 条未读）'"
        @click="markAllRead"
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="m7.6 12.4 2.9 2.9 5.6-6"/></svg>
      </button>
      <span v-else class="header-right header-right--icons nav-actions nav-btn" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="7" width="13" height="10" rx="2.6"/><path d="M15.5 10.5 21.5 7.5v9l-6-3"/></svg>
      </span>
    </header>

    <div class="conversation-area chat-list-view" :class="{ 'conversation-area--wallpaper': hasListBg }" :style="listBgStyle">
      <div v-if="activeTab === 'messages'" class="conversation-scroll chat-list">
        <p v-if="allConversations.length === 0" class="sp-section-empty old-empty">还没有联系人或群聊。角色卡里内置的角色会显示在这里。</p>
        <button
          v-for="conversation in allConversations"
          :key="conversation.key"
          type="button"
          class="conversation-card sp-conversation chat-list-item"
          data-sp-test="conversation"
          :data-conversation-kind="conversation.kind"
          :data-conversation-name="conversation.name"
          :aria-label="(conversation.kind === 'group' ? '打开群聊' : '打开与' + conversation.title + '的聊天')"
          @click="emit('select', conversation)"
        >
          <MessageAvatar class="chat-avatar" :src="conversation.avatar" :name="conversation.title" size="lg" />
          <span class="conversation-main sp-conversation-main chat-info">
            <span class="conversation-top">
              <span class="conversation-name sp-conversation-name">{{ conversation.title }}</span>
              <span
                v-if="conversation.unregistered"
                class="conv-unregistered"
                data-sp-test="conversation-unregistered"
                title="角色卡的联系人/群列表里没有它，但手机消息里出现过；点开就能查看并清掉未读。"
              >未登记</span>
              <time v-if="conversation.latest" class="conversation-time sp-conversation-time">{{ conversation.latest.time }}</time>
            </span>
            <span
              class="conversation-preview sp-conversation-preview"
              :class="{ 'conversation-preview--empty': !conversation.latest }"
            >{{ conversationPreview(conversation.latest) }}</span>
          </span>
          <span v-if="unreadByKey.get(conversation.key)" class="conv-unread-badge unread-badge chat-right" data-sp-test="unread-badge">{{ unreadByKey.get(conversation.key) }}</span>
          <span v-else-if="conversation.kind === 'group'" class="conversation-tag chat-right">群</span>
        </button>
        <p v-if="sections.private.length === 0" class="sp-section-empty old-empty" data-sp-test="no-contacts">还没有联系人。</p>
        <p v-if="sections.group.length === 0" class="sp-section-empty old-empty" data-sp-test="no-groups">还没有群聊。</p>
      </div>

      <div v-else class="conversation-scroll friends-scroll chat-list">
        <p v-if="sections.private.length === 0" class="sp-section-empty old-empty">还没有联系人。</p>
        <button
          v-for="friendship in sections.private"
          :key="friendship.key"
          type="button"
          class="conversation-card friend-card chat-list-item"
          data-sp-test="friend"
          :data-conversation-kind="friendship.kind"
          :data-conversation-name="friendship.name"
          @click="emit('select', friendship)"
        >
          <MessageAvatar class="chat-avatar" :src="friendship.avatar" :name="friendship.title" size="lg" />
          <span class="conversation-main chat-info">
            <span class="conversation-top">
              <span class="conversation-name">{{ friendship.title }}</span>
              <span
                v-if="friendship.unregistered"
                class="conv-unregistered"
                title="角色卡的联系人列表里没有它，但手机消息里出现过。"
              >未登记</span>
            </span>
            <span class="conversation-preview">{{ friendship.latest ? conversationPreview(friendship.latest) : '点这里开始私聊' }}</span>
          </span>
          <span class="friend-online-dot" aria-hidden="true"></span>
        </button>
      </div>
    </div>

    <nav class="bottom-tabbar bottom-tabs" role="tablist" aria-label="消息页签">
      <button
        type="button"
        role="tab"
        class="tab-item bottom-tab"
        :class="{ 'tab-item--active': activeTab === 'messages', 'bottom-tab--active': activeTab === 'messages', active: activeTab === 'messages' }"
        :aria-selected="activeTab === 'messages'"
        data-sp-test="tab-messages"
        @click="activeTab = 'messages'"
      >
        <svg class="bottom-tab-icon fa fa-comments" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z"/><circle cx="8.3" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"/><circle cx="12" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"/><circle cx="15.7" cy="11.4" r="1.15" fill="rgba(255,255,255,.75)"/></svg>
        <span class="bottom-tab-label">消息</span>
      </button>
      <button
        type="button"
        role="tab"
        class="tab-item bottom-tab"
        :class="{ 'tab-item--active': activeTab === 'friends', 'bottom-tab--active': activeTab === 'friends', active: activeTab === 'friends' }"
        :aria-selected="activeTab === 'friends'"
        data-sp-test="tab-friends"
        @click="activeTab = 'friends'"
      >
        <svg class="bottom-tab-icon fa fa-user-plus" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="8" r="3.4"/><path d="M2.6 19.2c0-3.2 2.8-5.6 6.4-5.6s6.4 2.4 6.4 5.6v.9H2.6z"/><path d="M18.2 9.3h1.9v2h2v1.9h-2v2h-1.9v-2h-2v-1.9h2z"/></svg>
        <span class="bottom-tab-label">新朋友</span>
      </button>
    </nav>
  </div>
</template>
