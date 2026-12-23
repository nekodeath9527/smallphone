<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { phoneStore } from '../../../app/store';
import {
  getConversationRecords,
  getLocalOutgoingBubbles,
  getMessageRecords,
  markConversationRead,
  recallOutgoingMessage,
  sendPhoneMessage,
  setActiveConversation,
  type ConversationSummary,
  type LocalOutgoingBubble,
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
const groups = computed(() => phoneStore.state?.profile.groups ?? []);
const userAvatar = computed(() => phoneStore.state?.profile.user.avatar ?? '');

/** 所有已入库消息的编号索引，用于引用条。 */
const quoteTargets = computed(() => {
  const map = new Map<string, StoredMessage>();
  for (const record of getMessageRecords()) map.set(record.id, record);
  return map;
});

/** 旧版美化：当前会话聊天背景图（私聊用联系人 chatBg，群聊用群 chatBg）。 */
const chatBg = computed(() => {
  if (isGroup.value) {
    const group = groups.value.find(item => item.name === props.conversation.name);
    return group?.chatBg ?? '';
  }
  const contact = contacts.value.find(
    item => (item.nickname || item.name) === props.conversation.name || item.nickname === props.conversation.title,
  );
  return contact?.chatBg ?? '';
});
const hasChatBg = computed(() => chatBg.value !== '');
const chatStyle = computed(() =>
  chatBg.value ? { backgroundImage: `url("${chatBg.value.replace(/"/g, '%22')}")` } : {},
);

function avatarForSender(sender: string): string {
  if (props.conversation.kind === 'private') return props.conversation.avatar;
  const contact = contacts.value.find(item => item.nickname === sender || item.name === sender);
  return contact?.avatar ?? '';
}

function avatarForRecord(record: StoredMessage): string {
  if (record.kind === 'private') return props.conversation.avatar;
  return avatarForSender(record.sender);
}

function quoteText(record: StoredMessage): string {
  if (!record.quotedId) return '';
  return quoteLabel(record.quotedId, record.quotedSender, quoteTargets.value.get(record.quotedId));
}

type MessageSegment = { kind: 'text'; value: string } | { kind: 'sticker'; name: string; url: string };

function stickerUrlFor(name: string): string {
  const stickers = phoneStore.state?.assets.stickers ?? [];
  const found = stickers.find(item => item.name === name);
  return found?.url ?? '';
}

/** 把正文里的 `[表情：名称]` 识别成卡内表情图片；普通文本保持不变。 */
function segmentsOf(text: string, forDisplay: boolean): MessageSegment[] {
  const source = forDisplay ? displayMessageText(text) : text;
  const segments: MessageSegment[] = [];
  const re = /\[表情[：:]([^\]\n]+)\]/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(source)) !== null) {
    const url = stickerUrlFor(match[1]!.trim());
    if (!url) continue;
    if (match.index > last) segments.push({ kind: 'text', value: source.slice(last, match.index) });
    segments.push({ kind: 'sticker', name: match[1]!.trim(), url });
    last = re.lastIndex;
  }
  if (last < source.length) segments.push({ kind: 'text', value: source.slice(last) });
  if (segments.length === 0) segments.push({ kind: 'text', value: source });
  return segments;
}

function dateLabelOfRecord(record: StoredMessage): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(record.dateTime);
  if (!match) return '';
  return `${Number(match[1])}年${Number(match[2])}月${Number(match[3])}日`;
}

function dateLabelOfTimestamp(timestamp: number): string {
  const d = new Date(timestamp);
  if (!Number.isFinite(d.getTime())) return '';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

type ChatItem =
  | { type: 'record'; key: string; record: StoredMessage; dateLabel: string; showDate: boolean }
  | { type: 'local'; key: string; bubble: LocalOutgoingBubble; dateLabel: string; showDate: boolean };

/** 已入库消息 + 本地未保存气泡按时间顺序合并成一列，并计算日期分隔。 */
const items = computed<ChatItem[]>(() => {
  const list: ChatItem[] = [];
  let lastDate = '';
  for (const record of records.value) {
    const dateLabel = dateLabelOfRecord(record);
    const showDate = dateLabel !== lastDate;
    if (dateLabel !== '') lastDate = dateLabel;
    list.push({ type: 'record', key: 'r-' + record.id, record, dateLabel, showDate });
  }
  for (const bubble of bubbles.value) {
    const dateLabel = dateLabelOfTimestamp(bubble.createdAt);
    const showDate = dateLabel !== lastDate;
    if (dateLabel !== '') lastDate = dateLabel;
    list.push({ type: 'local', key: 'l-' + bubble.id, bubble, dateLabel, showDate });
  }
  return list;
});

const draft = ref('');
const sendError = ref<string | null>(null);
const inputRef = ref<HTMLTextAreaElement | null>(null);
const scrollerRef = ref<HTMLElement | null>(null);

const canSend = computed(() => draft.value.trim().length > 0);

/** 旧版「更多功能」面板：表情包 / Emoji / 语音 / 图片。 */
const toolsOpen = ref(false);
const toolPanel = ref<'none' | 'stickers' | 'emoji'>('none');
const stickers = computed(() => phoneStore.state?.assets.stickers ?? []);
const EMOJIS = ['😀', '😄', '😁', '😊', '🥰', '😍', '😘', '😳', '🥺', '😭', '😤', '😡', '😴', '🤔', '🙃', '😎', '🤗', '😋', '😜', '🤭', '😶', '😔', '🥳', '😇', '👍', '👏', '🙏', '❤️', '💔', '✨', '🌸', '🎉', '☕', '🌙', '⭐', '🍀'];

function toggleTools(): void {
  toolsOpen.value = !toolsOpen.value;
  if (!toolsOpen.value) toolPanel.value = 'none';
}

function showTool(panel: 'stickers' | 'emoji'): void {
  toolPanel.value = toolPanel.value === panel ? 'none' : panel;
}

function insertTextToken(token: string): void {
  if (sendError.value !== null) sendError.value = null;
  draft.value = draft.value + token;
  toolsOpen.value = false;
  toolPanel.value = 'none';
  void nextTick(() => {
    autoGrow();
    inputRef.value?.focus();
    scrollToBottom();
  });
}

function insertSticker(name: string): void {
  insertTextToken(`[表情：${name}]`);
}

function insertEmoji(emoji: string): void {
  insertTextToken(emoji);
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
  toolsOpen.value = false;
  toolPanel.value = 'none';
  void nextTick(() => {
    autoGrow();
    scrollToBottom();
    inputRef.value?.focus();
  });
}

function handleRecall(id: string): void {
  const result = recallOutgoingMessage(id);
  if (!result.ok) {
    sendError.value = result.error ?? '撤回失败，请稍后重试。';
    return;
  }
  sendError.value = null;
  void nextTick(() => {
    autoGrow();
    scrollToBottom();
  });
}

onMounted(() => {
  setActiveConversation(props.conversation.kind, props.conversation.name);
  markConversationRead(props.conversation.kind, props.conversation.name);
  void nextTick(() => {
    scrollToBottom();
    autoGrow();
  });
});

watch(
  () => [records.value.length, bubbles.value.length] as const,
  async () => {
    markConversationRead(props.conversation.kind, props.conversation.name);
    await nextTick();
    scrollToBottom();
  },
);

onBeforeUnmount(() => {
  setActiveConversation(null);
});
</script>

<template>
  <div
    class="chat-detail chat-custom-css-enabled sp-chat"
    data-sp-test="chat"
    :data-conversation-kind="conversation.kind"
    :data-conversation-name="conversation.name"
  >
    <header class="chat-header">
      <button
        type="button"
        class="chat-back"
        data-sp-test="chat-back"
        aria-label="返回聊天列表"
        title="返回聊天列表"
        @click="emit('back')"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>
      </button>
      <div class="chat-identity">
        <MessageAvatar :src="conversation.avatar" :name="conversation.title" size="md" />
        <div class="chat-identity-text">
          <span class="chat-name" data-sp-test="chat-title">{{ conversation.title }}</span>
          <span class="chat-online">
            <span class="chat-online-dot" aria-hidden="true"></span>
            {{ isGroup ? '群聊' : '在线' }}
          </span>
        </div>
      </div>
      <span class="chat-header-icons" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"/></svg>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"/></svg>
      </span>
    </header>

    <div
      ref="scrollerRef"
      class="chat-detail-body chat-messages sp-chat-messages"
      :class="{ 'chat-detail-body--wallpaper': hasChatBg }"
      :style="chatStyle"
      data-sp-test="chat-messages"
      role="log"
      aria-live="polite"
      :aria-label="conversation.title + '的聊天记录'"
    >
      <div v-if="items.length === 0" class="sp-chat-empty chat-empty" data-sp-test="chat-empty">
        <div class="sp-chat-empty-icon" aria-hidden="true">💬</div>
        <p class="sp-chat-empty-title">{{ isGroup ? '群里还没有消息' : '还没有收到消息' }}</p>
        <p class="sp-chat-empty-hint">
          {{ isGroup ? 'AI 回复里用「群聊：' + conversation.title + '」写下的消息，会自动出现在这里。' : 'AI 回复里用「私聊：' + conversation.title + '」写下的消息，会自动出现在这里。' }}
        </p>
      </div>

      <template v-for="item in items" :key="item.key">
        <div v-if="item.showDate && item.dateLabel" class="chat-date-pill" aria-hidden="true">{{ item.dateLabel }}</div>

        <!-- 收到的消息（AI 楼层入库） -->
        <div
          v-if="item.type === 'record'"
          class="msg-row msg-row--in sp-msg sp-msg--in"
          data-sp-test="message"
          :data-message-id="item.record.id"
          :data-conversation-kind="item.record.kind"
          :data-sender="item.record.sender"
          :data-raw-text="item.record.text"
          :title="'消息编号：' + item.record.id"
        >
          <MessageAvatar :src="avatarForRecord(item.record)" :name="item.record.sender" size="md" />
          <div class="msg-stack">
            <span v-if="isGroup" class="msg-sender" data-sp-test="message-sender">{{ item.record.sender }}</span>
            <div class="msg-bubble sp-msg-bubble">
              <div
                v-if="item.record.quotedId"
                class="msg-quote sp-quote"
                data-sp-test="quote"
                :data-quoted-id="item.record.quotedId"
                :title="'引用编号：' + item.record.quotedId"
              >
                <span class="msg-quote-text">{{ quoteText(item.record) }}</span>
              </div>
              <div class="msg-text sp-msg-text" data-sp-test="message-text">
                <template v-for="(segment, segIndex) in segmentsOf(item.record.text, true)" :key="segIndex">
                  <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                  <template v-else>{{ segment.value }}</template>
                </template>
              </div>
            </div>
            <time class="msg-time sp-msg-time" :datetime="item.record.dateTime">{{ item.record.time }}</time>
          </div>
        </div>

        <!-- 我发出的（本地未保存气泡） -->
        <div
          v-else
          class="msg-row msg-row--out sp-msg sp-msg--out"
          data-sp-test="local-message"
          :data-message-id="item.bubble.id"
          :data-local-status="item.bubble.status"
          :title="'消息编号：' + item.bubble.id"
        >
          <div class="msg-stack msg-stack--out">
            <div class="msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out">
              <div class="msg-text sp-msg-text" data-sp-test="local-message-text">
                <template v-for="(segment, segIndex) in segmentsOf(item.bubble.text, false)" :key="segIndex">
                  <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                  <template v-else>{{ segment.value }}</template>
                </template>
              </div>
            </div>
            <div class="msg-out-meta">
              <time class="msg-time sp-msg-time">{{ formatTimeFromTimestamp(item.bubble.createdAt) }}</time>
              <span class="msg-status" :class="'msg-status--' + item.bubble.status" :title="'消息编号：' + item.bubble.id">{{ item.bubble.status === 'pending' ? '待发送' : item.bubble.status === 'sent' ? '已发送到酒馆' : '已展开到酒馆' }}</span>
              <button
                v-if="item.bubble.status === 'pending'"
                type="button"
                class="msg-recall"
                data-sp-test="recall-local"
                aria-label="撤回这条待发送消息"
                title="撤回：把这条消息的 (编号) 从酒馆输入栏移除"
                @click="handleRecall(item.bubble.id)"
              >撤回</button>
            </div>
            <div class="sp-local-note msg-local-note">本机气泡 · 不写入总账、不保存到角色卡</div>
          </div>
          <MessageAvatar :src="userAvatar" name="我" size="md" />
        </div>
      </template>
    </div>

    <footer class="chat-composer sp-composer">
      <div v-if="sendError" class="sp-composer-error composer-error" role="alert" data-sp-test="send-error">⚠️ {{ sendError }}</div>

      <div v-if="toolsOpen" class="chat-tools" data-sp-test="chat-tools">
        <div class="chat-tool-options" role="tablist" aria-label="更多功能">
          <button type="button" class="chat-tool-btn" :class="{ 'chat-tool-btn--active': toolPanel === 'stickers' }" data-sp-test="tool-stickers" @click="showTool('stickers')">
            <span class="chat-tool-ico" aria-hidden="true">😀</span><span>表情包</span>
          </button>
          <button type="button" class="chat-tool-btn" :class="{ 'chat-tool-btn--active': toolPanel === 'emoji' }" data-sp-test="tool-emoji" @click="showTool('emoji')">
            <span class="chat-tool-ico" aria-hidden="true">🙂</span><span>Emoji</span>
          </button>
          <button type="button" class="chat-tool-btn chat-tool-btn--disabled" disabled title="语音消息暂未接入（0.1.0）" aria-label="语音（暂未接入）">
            <span class="chat-tool-ico" aria-hidden="true">🎤</span><span>语音</span>
          </button>
          <button type="button" class="chat-tool-btn chat-tool-btn--disabled" disabled title="图片消息暂未接入（0.1.0）" aria-label="图片（暂未接入）">
            <span class="chat-tool-ico" aria-hidden="true">🖼️</span><span>图片</span>
          </button>
        </div>

        <div v-if="toolPanel === 'stickers'" class="sticker-panel" data-sp-test="sticker-panel">
          <p v-if="stickers.length === 0" class="sticker-empty">角色卡里还没有表情包。</p>
          <div v-else class="sticker-grid">
            <button
              v-for="sticker in stickers"
              :key="sticker.name + sticker.url"
              type="button"
              class="sticker-item"
              data-sp-test="sticker-item"
              :data-sticker-name="sticker.name"
              :title="sticker.name"
              :aria-label="'发送表情包：' + sticker.name"
              @click="insertSticker(sticker.name)"
            >
              <img class="sticker-img" :src="sticker.url" :alt="sticker.name" loading="lazy" draggable="false" />
              <span class="sticker-name">{{ sticker.name }}</span>
            </button>
          </div>
        </div>

        <div v-else-if="toolPanel === 'emoji'" class="emoji-panel" data-sp-test="emoji-panel">
          <button
            v-for="emoji in EMOJIS"
            :key="emoji"
            type="button"
            class="emoji-item"
            data-sp-test="emoji-item"
            :aria-label="'插入表情 ' + emoji"
            @click="insertEmoji(emoji)"
          >{{ emoji }}</button>
        </div>
      </div>

      <div class="chat-input-row">
        <button
          type="button"
          class="chat-plus"
          :class="{ 'chat-plus--open': toolsOpen }"
          data-sp-test="chat-plus"
          aria-label="更多功能"
          title="更多功能：表情包 / Emoji"
          :aria-expanded="toolsOpen"
          @click="toggleTools"
        >＋</button>
        <textarea
          ref="inputRef"
          v-model="draft"
          class="chat-input sp-composer-input"
          data-sp-test="message-input"
          rows="1"
          placeholder="发送消息..."
          aria-label="输入消息"
          title="Enter 换行；点右侧纸飞机把消息放进预发送队列"
          @input="onInput"
        ></textarea>
        <button
          type="button"
          class="chat-send sp-send"
          data-sp-test="message-send"
          aria-label="发送消息"
          title="发送到酒馆预发送队列"
          :disabled="!canSend"
          @click="handleSend"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.2 2.8 2.6 10.2c-.9.4-.9 1.6.1 1.9l5.7 1.8 2 6.2c.3.9 1.5.9 1.8 0l2-5 4.8 3.5c.8.6 2 .2 2.2-.8l2-13.4c.2-1.1-.9-2-2-1.6zM8.8 13.3l8.4-5.3-6.4 6.4-.3 2.5z"/></svg>
        </button>
      </div>
    </footer>
  </div>
</template>
