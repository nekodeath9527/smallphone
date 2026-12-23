<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { phoneStore } from '../../../app/store';
import {
  getConversationRecords,
  getLocalOutgoingBubbles,
  getMessageRecords,
  sendPhoneMessage,
  type ConversationSummary,
  type StoredMessage,
} from '../service';
import { displayMessageText, formatTimeFromTimestamp, quoteLabel } from './helpers';
import MessageAvatar from './MessageAvatar.vue';

const props = defineProps<{ conversation: ConversationSummary }>();

const emit = defineEmits<{
  (event: 'back'): void;
}>();

const isGroup = computed(() => props.conversation.kind === 'group');

/** 当前会话的已入库消息（records 顺序）；local 气泡是内存里的未保存发送。 */
const records = computed(() => getConversationRecords(props.conversation.kind, props.conversation.name));
const bubbles = computed(() => getLocalOutgoingBubbles(props.conversation.kind, props.conversation.name));

const contacts = computed(() => phoneStore.state?.profile.contacts ?? []);
const userAvatar = computed(() => phoneStore.state?.profile.user.avatar ?? '');

/** 所有已入库消息的编号索引，用于引用条。 */
const quoteTargets = computed(() => {
  const map = new Map<string, StoredMessage>();
  for (const record of getMessageRecords()) map.set(record.id, record);
  return map;
});

const draft = ref('');
const sendError = ref<string | null>(null);
const inputRef = ref<HTMLTextAreaElement | null>(null);
const scrollerRef = ref<HTMLElement | null>(null);

const canSend = computed(() => draft.value.trim().length > 0);

const emptyTitle = computed(() => (isGroup.value ? '群里还没有消息' : '还没有收到消息'));

function avatarForRecord(record: StoredMessage): string {
  if (record.kind === 'private') return props.conversation.avatar;
  const contact = contacts.value.find(
    item => item.nickname === record.sender || item.name === record.sender,
  );
  return contact?.avatar ?? '';
}

function quoteText(record: StoredMessage): string {
  if (!record.quotedId) return '';
  return quoteLabel(record.quotedId, record.quotedSender, quoteTargets.value.get(record.quotedId));
}

function scrollToBottom(): void {
  const element = scrollerRef.value;
  if (element) element.scrollTop = element.scrollHeight;
}

function autoGrow(): void {
  const element = inputRef.value;
  if (!element) return;
  element.style.height = 'auto';
  const next = Math.min(Math.max(element.scrollHeight, 38), 96);
  element.style.height = `${next}px`;
}

function onInput(): void {
  if (sendError.value !== null) sendError.value = null;
  autoGrow();
}

function handleSend(): void {
  if (!canSend.value) return;
  const result = sendPhoneMessage(props.conversation.kind, props.conversation.name, draft.value);
  if (!result.ok) {
    sendError.value = result.error ?? '发送失败，请稍后重试。';
    return;
  }
  draft.value = '';
  sendError.value = null;
  void nextTick(() => {
    autoGrow();
    scrollToBottom();
    inputRef.value?.focus();
  });
}

onMounted(() => {
  void nextTick(() => {
    scrollToBottom();
    autoGrow();
  });
});

watch(
  () => [records.value.length, bubbles.value.length] as const,
  async () => {
    await nextTick();
    scrollToBottom();
  },
);
</script>

<template>
  <div class="sp-chat" data-sp-test="chat" :data-conversation-kind="conversation.kind" :data-conversation-name="conversation.name">
    <header class="sp-chat-header">
      <button
        type="button"
        class="sp-chat-back"
        data-sp-test="chat-back"
        aria-label="返回聊天列表"
        title="返回聊天列表"
        @click="emit('back')"
      >
        <span aria-hidden="true">‹</span> 消息
      </button>
      <div class="sp-chat-identity">
        <MessageAvatar :src="conversation.avatar" :name="conversation.title" size="sm" />
        <div class="sp-chat-identity-text">
          <span class="sp-chat-name" data-sp-test="chat-title">{{ conversation.title }}</span>
          <span class="sp-chat-kind">{{ isGroup ? '群聊' : '私聊' }}</span>
        </div>
      </div>
      <span class="sp-chat-header-spacer" aria-hidden="true"></span>
    </header>

    <div
      ref="scrollerRef"
      class="sp-chat-messages"
      data-sp-test="chat-messages"
      role="log"
      aria-live="polite"
      :aria-label="conversation.title + '的聊天记录'"
    >
      <div v-if="records.length === 0 && bubbles.length === 0" class="sp-chat-empty" data-sp-test="chat-empty">
        <div class="sp-chat-empty-icon" aria-hidden="true">{{ isGroup ? '👥' : '🕊️' }}</div>
        <p class="sp-chat-empty-title">{{ emptyTitle }}</p>
        <p class="sp-chat-empty-hint">
          {{ isGroup ? 'AI 回复里用「群聊：' + conversation.title + '」写下的消息，会自动出现在这里。' : 'AI 回复里用「私聊：' + conversation.title + '」写下的消息，会自动出现在这里。' }}
        </p>
      </div>

      <template v-for="record in records" :key="record.id">
        <div
          class="sp-msg sp-msg--in"
          data-sp-test="message"
          :data-message-id="record.id"
          :data-conversation-kind="record.kind"
          :data-sender="record.sender"
          :data-raw-text="record.text"
          :title="'消息编号：' + record.id"
        >
          <MessageAvatar :src="avatarForRecord(record)" :name="record.sender" size="md" />
          <div class="sp-msg-main">
            <div class="sp-msg-meta">
              <span v-if="isGroup" class="sp-msg-sender" data-sp-test="message-sender">{{ record.sender }}</span>
              <time class="sp-msg-time" :datetime="record.dateTime">{{ record.time }}</time>
            </div>
            <div class="sp-msg-bubble">
              <div
                v-if="record.quotedId"
                class="sp-quote"
                data-sp-test="quote"
                :data-quoted-id="record.quotedId"
                :title="'引用编号：' + record.quotedId"
              >
                <span class="sp-quote-icon" aria-hidden="true">↩</span>
                <span class="sp-quote-text">{{ quoteText(record) }}</span>
              </div>
              <div class="sp-msg-text" data-sp-test="message-text">{{ displayMessageText(record.text) }}</div>
            </div>
          </div>
        </div>
      </template>

      <template v-for="bubble in bubbles" :key="'local-' + bubble.id">
        <div
          class="sp-msg sp-msg--out"
          data-sp-test="local-message"
          :data-message-id="bubble.id"
          :data-local-status="bubble.status"
          :title="'消息编号：' + bubble.id"
        >
          <MessageAvatar :src="userAvatar" name="我" size="md" />
          <div class="sp-msg-main">
            <div class="sp-msg-meta sp-msg-meta--out">
              <span class="sp-msg-sender">我</span>
              <span class="sp-msg-status">{{ bubble.status === 'pending' ? '待发送' : '已展开到酒馆' }}</span>
              <time class="sp-msg-time">{{ formatTimeFromTimestamp(bubble.createdAt) }}</time>
            </div>
            <div class="sp-msg-bubble sp-msg-bubble--out">
              <div class="sp-msg-text" data-sp-test="local-message-text">{{ bubble.text }}</div>
            </div>
            <div class="sp-local-note">本机气泡 · 不写入手机消息总账、不保存到角色卡</div>
          </div>
        </div>
      </template>
    </div>

    <footer class="sp-composer">
      <div v-if="sendError" class="sp-composer-error" role="alert" data-sp-test="send-error">
        ⚠️ {{ sendError }}
      </div>
      <div class="sp-composer-row">
        <textarea
          ref="inputRef"
          v-model="draft"
          class="sp-composer-input"
          data-sp-test="message-input"
          rows="1"
          placeholder="输入消息…（Enter 换行）"
          aria-label="输入消息"
          title="Enter 换行；点「发送」把消息放进预发送队列"
          @input="onInput"
        ></textarea>
        <button
          type="button"
          class="sp-send"
          data-sp-test="message-send"
          aria-label="发送消息"
          :disabled="!canSend"
          @click="handleSend"
        >发送</button>
      </div>
    </footer>
  </div>
</template>
