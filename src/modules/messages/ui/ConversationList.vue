<script setup lang="ts">
import { computed, ref } from 'vue';
import { goHome, openModule, phoneStore } from '../../../app/store';
import {
  addNewFriend,
  conversationKey,
  getMessageRecords,
  getPeekUnreadCount,
  getTotalUnreadCount,
  listConversations,
  listNewFriendCandidates,
  listPeekConversations,
  markAllConversationsRead,
  type ConversationSummary,
} from '../service';
import { conversationPreview } from './helpers';
import AddFriendDialog from './AddFriendDialog.vue';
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

/** 三个页签，与旧版一致：消息 / 新朋友（偷看从右上角入口进）。 */
const activeTab = ref<'messages' | 'friends' | 'peek'>('messages');

/** 所有聊天的未读总数；>0 时列表右上角显示「全部已读」按钮。 */
const totalUnread = computed<number>(() => getTotalUnreadCount());

/** 偷看会话（旧版 type="peek"）+ 未读总数。 */
const peekConversations = computed(() => listPeekConversations());
const peekUnread = computed(() => getPeekUnreadCount());

/** 新朋友候选（有私聊记录但不在联系人里）。 */
const newFriends = computed(() => listNewFriendCandidates());
const friendNames = computed(() => (phoneStore.state?.profile.contacts ?? []).flatMap(contact => [
  ...(typeof contact.name === 'string' ? [contact.name] : []),
  ...(typeof contact.nickname === 'string' ? [contact.nickname] : []),
]));

function markAllRead(): void {
  markAllConversationsRead();
}

/** 打开偷看会话：偷看会话名是 `A,B`，直接当作私聊会话查看。 */
function openPeek(name: string): void {
  emit('select', {
    key: conversationKey('private', name),
    kind: 'private',
    name,
    title: name,
    avatar: '',
    latest: null,
    messageCount: 0,
  });
}

// ---- 加好友弹窗 ----
const friendDialogName = ref<string | null>(null);
const friendNotice = ref<string | null>(null);
const friendError = ref<string | null>(null);

function openAddFriend(name: string): void {
  friendDialogName.value = name;
  friendNotice.value = null;
  friendError.value = null;
}

function closeAddFriend(): void {
  friendDialogName.value = null;
}

function onFriendAdded(payload: { nickname: string; name?: string; avatar?: string; onlineStyle?: string }): void {
  const result = addNewFriend(payload);
  if (!result.ok) {
    friendError.value = result.error ?? '添加失败。';
    return;
  }
  friendDialogName.value = null;
  friendError.value = null;
  friendNotice.value = `已把「${result.name}」加进联系人，下次它写私聊就会出现在消息列表里。`;
}

/** 旧版右上角「角色数据」入口。 */
function openSettings(): void {
  openModule('settings');
}

const listBgStyle = computed(() => {
  const bg = phoneStore.state?.profile.user?.chatListBg ?? '';
  return bg ? { backgroundImage: `url("${bg.replace(/"/g, '%22')}")` } : {};
});
const hasListBg = computed(() => (phoneStore.state?.profile.user?.chatListBg ?? '') !== '');

const tabTitle = computed(() => {
  if (activeTab.value === 'friends') return '新朋友';
  if (activeTab.value === 'peek') return '偷看';
  return '消息';
});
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
      <h1 class="header-title nav-title">{{ tabTitle }}</h1>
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
        <button
          type="button"
          class="header-mark-all"
          data-sp-test="open-settings-from-messages"
          aria-label="角色数据（打开设置）"
          title="角色数据：打开设置的「角色数据」"
          @click="openSettings"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M4.6 19.6c0-3.4 3.3-6 7.4-6s7.4 2.6 7.4 6"/></svg>
        </button>
      </span>
    </header>

    <div class="conversation-area chat-list-view" :class="{ 'conversation-area--wallpaper': hasListBg }" :style="listBgStyle">
      <!-- 消息 -->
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

      <!-- 新朋友（旧版：有私聊记录但未加好友的角色 → 加好友） -->
      <div v-else-if="activeTab === 'friends'" class="conversation-scroll friends-scroll chat-list">
        <div v-if="friendNotice" class="friend-notice" data-sp-test="friend-notice" role="status">✅ {{ friendNotice }}</div>
        <div v-if="friendError" class="friend-notice friend-notice--error" data-sp-test="friend-error" role="alert">⚠️ {{ friendError }}</div>

        <p v-if="newFriends.length === 0" class="sp-section-empty old-empty" data-sp-test="no-new-friends">
          暂无新朋友。有私聊记录但还没加为好友的角色会出现在这里。
        </p>

        <div
          v-for="friend in newFriends"
          :key="'nf-' + friend.name"
          class="conversation-card friend-card friend-card--candidate chat-list-item"
          data-sp-test="new-friend"
          :data-friend-name="friend.name"
        >
          <MessageAvatar class="chat-avatar" :src="''" :name="friend.name" size="lg" />
          <span class="conversation-main chat-info">
            <span class="conversation-top">
              <span class="conversation-name">{{ friend.name }}</span>
              <span v-if="friend.unread > 0" class="conv-unread-badge unread-badge">{{ friend.unread }}</span>
            </span>
            <span class="conversation-preview">{{ friend.latest ? conversationPreview(friend.latest) : '还没有消息' }}</span>
          </span>
          <button
            type="button"
            class="add-friend-btn"
            data-sp-test="add-friend"
            :data-friend-name="friend.name"
            :aria-label="'把' + friend.name + '加为好友'"
            :title="'加好友：写进角色卡联系人'"
            @click="openAddFriend(friend.name)"
          >加好友</button>
        </div>

        <p class="sp-section-empty old-empty friends-tip">
          已有联系人：{{ sections.private.length }} 位。加好友后会写进当前角色卡的联系人列表。
        </p>
      </div>

      <!-- 偷看（旧版 type="peek"：别人之间的对话） -->
      <div v-else class="conversation-scroll peek-scroll chat-list">
        <p v-if="peekConversations.length === 0" class="sp-section-empty old-empty" data-sp-test="no-peek">
          暂无偷看记录。AI 写「偷看：A,B」这种两人之间的对话时会出现在这里。
        </p>
        <button
          v-for="peek in peekConversations"
          :key="peek.key"
          type="button"
          class="conversation-card peek-card chat-list-item"
          data-sp-test="peek"
          :data-peek-name="peek.name"
          :aria-label="'查看' + peek.title + '的对话'"
          @click="openPeek(peek.name)"
        >
          <span class="peek-avatar-stack" aria-hidden="true">
            <MessageAvatar class="chat-avatar peek-avatar-back" :src="''" :name="peek.name.split(/[,，]/)[0] || peek.name" size="md" />
            <MessageAvatar class="chat-avatar peek-avatar-front" :src="''" :name="peek.name.split(/[,，]/)[1] || peek.name" size="md" />
          </span>
          <span class="conversation-main chat-info">
            <span class="conversation-top">
              <span class="conversation-name">{{ peek.title }}</span>
              <time v-if="peek.latest" class="conversation-time">{{ peek.latest.time }}</time>
            </span>
            <span class="conversation-preview">{{ peek.latest ? conversationPreview(peek.latest) : '还没有消息' }}</span>
          </span>
          <span v-if="peek.unread > 0" class="conv-unread-badge unread-badge" data-sp-test="peek-unread">{{ peek.unread }}</span>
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
        <span v-if="newFriends.length > 0" class="bottom-tab-badge" data-sp-test="friends-badge">{{ newFriends.length }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="tab-item bottom-tab"
        :class="{ 'tab-item--active': activeTab === 'peek', 'bottom-tab--active': activeTab === 'peek', active: activeTab === 'peek' }"
        :aria-selected="activeTab === 'peek'"
        data-sp-test="tab-peek"
        title="偷看：别人之间的对话"
        @click="activeTab = 'peek'"
      >
        <svg class="bottom-tab-icon fa fa-eye" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 5.2c4.9 0 8.9 3.3 10.4 6.3a1.4 1.4 0 0 1 0 1.2C20.9 15.7 16.9 19 12 19S3.1 15.7 1.6 12.7a1.4 1.4 0 0 1 0-1.2C3.1 8.5 7.1 5.2 12 5.2zm0 2.1a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 2.1a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z"/></svg>
        <span class="bottom-tab-label">偷看</span>
        <span v-if="peekUnread > 0" class="bottom-tab-badge" data-sp-test="peek-badge">{{ peekUnread }}</span>
      </button>
    </nav>

    <AddFriendDialog
      v-if="friendDialogName !== null"
      :nickname="friendDialogName"
      :existing-names="friendNames"
      @close="closeAddFriend"
      @added="onFriendAdded"
    />
  </div>
</template>

<style scoped>
.friend-notice {
  margin: 0 0 6px;
  padding: 7px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
}
.friend-notice--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}
.friend-card--candidate { cursor: default; }
.add-friend-btn {
  flex: 0 0 auto;
  margin-left: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  border: 1px solid #6366f1;
  background: #6366f1;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.6;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
}
.friends-tip { margin-top: 8px; }
.peek-card { cursor: pointer; }
.peek-avatar-stack { position: relative; flex: 0 0 auto; width: 52px; height: 44px; }
.peek-avatar-back { position: absolute; left: 0; top: 0; opacity: 0.9; }
.peek-avatar-front { position: absolute; left: 18px; top: 0; }
.bottom-tab-badge {
  position: absolute;
  top: 3px;
  right: 50%;
  transform: translateX(18px);
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: #f43f5e;
  color: #fff;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 15px;
  text-align: center;
}
.header-mark-all {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px;
  border: none;
  background: none;
  color: inherit;
  cursor: pointer;
}
</style>
