<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { phoneStore } from '../../../app/store';
import {
  composeFileMessage,
  composeImageMessage,
  composeLinkMessage,
  composeLocationMessage,
  composeTransferMessage,
  composeVoiceMessage,
  formatAmount,
  formatDuration,
  isCenteredKind,
  isSafeImageUrl,
  parseMediaBody,
  parseMessageKind,
  type ImageMedia,
  type ParsedMessageKind,
  type PhoneMessageType,
  type VoiceMedia,
} from '../core';
import {
  editStoredMessage,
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
import { getSentUserMessagesForChat, type SentUserMessage } from '../outgoing-store';
import { generateChatReply } from '../reply-generation';
import {
  buildGroupSpeakingState,
  layoutGroupMessages,
  toggleGroupMember,
  type GroupSpeakingState,
} from './group-view';
import MessageAvatar from './MessageAvatar.vue';
import MessageKindCard from './MessageKindCard.vue';

const props = defineProps<{ conversation: ConversationSummary }>();

const emit = defineEmits<{
  (event: 'back'): void;
}>();

const isGroup = computed(() => props.conversation.kind === 'group');

/**
 * 「偷看」会话：私聊但会话名是 `A,B` 这种两人对话（旧版 `type="peek"` 的新版写法）。
 * 偷看页签列出的就是这类会话；查看时按群聊那样显示发言人名字。
 */
const isPeek = computed(() => !isGroup.value && /[,，]/.test(props.conversation.name));

/** 当前会话的已入库消息（records 顺序）；local 气泡是内存里的未保存发送。 */
const records = computed(() => getConversationRecords(props.conversation.kind, props.conversation.name));
const bubbles = computed(() => getLocalOutgoingBubbles(props.conversation.kind, props.conversation.name));

const contacts = computed(() => phoneStore.state?.profile.contacts ?? []);
const groups = computed(() => phoneStore.state?.profile.groups ?? []);
const userAvatar = computed(() => phoneStore.state?.profile.user.avatar ?? '');

/** 群配置（重要成员 / 其他成员 / 背景）。未登记群返回 null。 */
const groupProfile = computed(() => {
  if (!isGroup.value) return null;
  return groups.value.find(item => item.name === props.conversation.name) ?? null;
});

/**
 * 群聊可发言状态（旧版：不在 `mainMembers` 里只能看不能发）。
 * 未登记群 / 没填重要成员的群按可发言处理，见 `group-view.ts` 的说明。
 */
const groupState = computed<GroupSpeakingState>(() =>
  buildGroupSpeakingState({
    registered: groupProfile.value !== null,
    mainMembers: groupProfile.value?.mainMembers,
    otherMembers: groupProfile.value?.otherMembers,
    user: {
      name: phoneStore.state?.profile.user.name,
      nickname: phoneStore.state?.profile.user.nickname,
      tavernName: (globalThis as { SillyTavern?: { name1?: string } }).SillyTavern?.name1,
    },
  }),
);
const groupStatusLabel = computed(() => groupState.value.statusLabel);
const canSpeak = computed(() => !isGroup.value || groupState.value.canSpeak);
const composerPlaceholder = computed(() =>
  isGroup.value ? groupState.value.inputPlaceholder : '发送消息…',
);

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

/** 是否「我」发的消息（V0.2 seq 00 / 旧记录 roleCode 0）：靠右气泡。 */
function isOwnRecord(record: StoredMessage): boolean {
  return record.roleCode === 0 || record.seq === '00';
}

function avatarForRecord(record: StoredMessage): string {
  if (isOwnRecord(record)) return userAvatar.value;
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

function formatEditedAt(timestamp: number): string {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return '';
  return `${dateLabelOfTimestamp(timestamp)} ${formatTimeFromTimestamp(timestamp)}`;
}

interface ChatItemBase {
  key: string;
  dateLabel: string;
  showDate: boolean;
  /** 消息类型（text / voice / image）；本地气泡按正文标记解析。 */
  messageType: PhoneMessageType;
  /** 语音 / 图片在本会话里的序号（从 0 开始；纯文本为 -1），用于 data-sp-test="voice-bubble-N" 等。 */
  mediaIndex: number;
  /** 语音结构化信息；仅 voice 类型有值。 */
  voice: VoiceMedia | null;
  /** 图片结构化信息；仅 image 类型有值。 */
  image: ImageMedia | null;
  /** 去掉语音/图片标记后的内容（转写 / 描述）；纯文本不使用。 */
  content: string;
  /** 扩展消息体（转账 / 撤回 / 文件 / 链接 / 位置 / 通话 / 一起听…）；普通文本 kind='text'。 */
  extra: ParsedMessageKind;
}

type ChatItem =
  | (ChatItemBase & { type: 'record'; record: StoredMessage })
  | (ChatItemBase & { type: 'local'; bubble: LocalOutgoingBubble; persisted?: boolean });

/** 已入库消息 + 手机本机保存的用户预发送消息 + 本地未保存气泡，按时间顺序合并成一列。 */
const items = computed<ChatItem[]>(() => {
  const list: ChatItem[] = [];
  let lastDate = '';
  let voiceSeq = 0;
  let imageSeq = 0;

  // V0.2：手机自己保存的用户预发送消息（不写总账；刷新后仍在手机里显示）。
  // 只显示当前聊天（chatId）的本机消息：同一联系人开新聊天后不串旧聊天记录。
  const sentCopies = getSentUserMessagesForChat(phoneStore.character?.avatar ?? '')
    .filter(msg => msg.kind === props.conversation.kind && msg.conversationName === props.conversation.name);
  const recordIds = new Set(records.value.map(record => record.id));
  type MergedEntry =
    | { kind: 'record'; record: StoredMessage; sortKey: string; sortId: string }
    | { kind: 'sent'; msg: SentUserMessage; sortKey: string; sortId: string };
  const merged: MergedEntry[] = [
    ...records.value.map(record => ({ kind: 'record' as const, record, sortKey: record.dateTime, sortId: record.id })),
    // 若 records 里已有同编号（AI 复述转写了用户消息），以 records 为准，避免重复显示。
    ...sentCopies.filter(msg => !recordIds.has(msg.id)).map(msg => ({ kind: 'sent' as const, msg, sortKey: msg.dateTime, sortId: msg.id })),
  ];
  merged.sort((left, right) => {
    if (left.sortKey !== right.sortKey) return left.sortKey < right.sortKey ? -1 : 1;
    return left.sortId < right.sortId ? -1 : left.sortId > right.sortId ? 1 : 0;
  });

  for (const entry of merged) {
    if (entry.kind === 'record') {
      const record = entry.record;
      const parsed = parseMediaBody(record.text);
      const messageType: PhoneMessageType = record.messageType;
      let voice: VoiceMedia | null = null;
      let image: ImageMedia | null = null;
      let content = parsed.content;
      if (messageType === 'voice') {
        voice = record.media !== null && record.media.type === 'voice'
          ? record.media
          : parsed.media !== null && parsed.media.type === 'voice'
            ? parsed.media
            : { type: 'voice', durationSec: 0 };
        content = parsed.messageType === 'voice' ? parsed.content : record.text;
      } else if (messageType === 'image') {
        image = record.media !== null && record.media.type === 'image'
          ? record.media
          : parsed.media !== null && parsed.media.type === 'image'
            ? parsed.media
            : { type: 'image' };
        content = parsed.messageType === 'image' ? parsed.content : record.text;
      }
      const mediaIndex = messageType === 'voice' ? voiceSeq++ : messageType === 'image' ? imageSeq++ : -1;
      const dateLabel = dateLabelOfRecord(record);
      const showDate = dateLabel !== lastDate;
      if (dateLabel !== '') lastDate = dateLabel;
      list.push({
        type: 'record',
        key: 'r-' + record.id,
        record,
        dateLabel,
        showDate,
        messageType,
        mediaIndex,
        voice,
        image,
        content,
        extra: parseMessageKind(record.text),
      });
      continue;
    }
    // 手机本机保存的用户预发送消息：按本地气泡（右侧）渲染，persisted=true。
    const msg = entry.msg;
    const bubble: LocalOutgoingBubble = {
      id: msg.id,
      kind: msg.kind,
      conversationName: msg.conversationName,
      text: msg.text,
      createdAt: msg.createdAt,
      status: 'sent',
    };
    const parsed = parseMediaBody(msg.text);
    const messageType: PhoneMessageType = parsed.messageType;
    const voice = parsed.media !== null && parsed.media.type === 'voice' ? parsed.media : null;
    const image = parsed.media !== null && parsed.media.type === 'image' ? parsed.media : null;
    const mediaIndex = messageType === 'voice' ? voiceSeq++ : messageType === 'image' ? imageSeq++ : -1;
    const dateLabel = dateLabelOfRecord({ dateTime: msg.dateTime } as StoredMessage);
    const showDate = dateLabel !== lastDate;
    if (dateLabel !== '') lastDate = dateLabel;
    list.push({
      type: 'local',
      key: 's-' + msg.id,
      bubble,
      persisted: true,
      dateLabel,
      showDate,
      messageType,
      mediaIndex,
      voice,
      image,
      content: parsed.content,
      extra: parseMessageKind(msg.text),
    });
  }

  const sentIds = new Set(sentCopies.map(msg => msg.id));
  for (const bubble of bubbles.value) {
    // 已由本机保存副本渲染过的（status sent 且已落本机）不重复显示。
    if (sentIds.has(bubble.id)) continue;
    const parsed = parseMediaBody(bubble.text);
    const messageType: PhoneMessageType = parsed.messageType;
    const voice = parsed.media !== null && parsed.media.type === 'voice' ? parsed.media : null;
    const image = parsed.media !== null && parsed.media.type === 'image' ? parsed.media : null;
    const mediaIndex = messageType === 'voice' ? voiceSeq++ : messageType === 'image' ? imageSeq++ : -1;
    const dateLabel = dateLabelOfTimestamp(bubble.createdAt);
    const showDate = dateLabel !== lastDate;
    if (dateLabel !== '') lastDate = dateLabel;
    list.push({
      type: 'local',
      key: 'l-' + bubble.id,
      bubble,
      dateLabel,
      showDate,
      messageType,
      mediaIndex,
      voice,
      image,
      content: parsed.content,
      extra: parseMessageKind(bubble.text),
    });
  }
  return list;
});

// ---------------------------------------------------------------------------
// 语音播放 / 图片失败兜底（只在本次页面内存里，不写状态）
// ---------------------------------------------------------------------------

/** 语音条波形柱高度（像素）。 */
const VOICE_WAVE_BARS = [7, 12, 9, 16, 11, 20, 8, 14, 18, 10, 7, 13, 17, 9, 12, 6];
/** 未知时长（`[语音]`）的模拟播放时长。 */
const UNKNOWN_VOICE_SECONDS = 3;
/** 面板录制的单条上限（秒）；手动填写发给 composeVoiceMessage 校验可到 3600。 */
const VOICE_UI_MAX_SECONDS = 600;

const playingVoiceKey = ref<string | null>(null);
const playingVoiceElapsed = ref(0);
/** 音频地址无法播放时回退显示原生 <audio controls> 的消息 key。 */
const audioFallbackKey = ref<string | null>(null);
/** 加载失败过的图片（key = 消息 key + url）；失败后显示蓝底占位卡，不裂图。 */
const failedImageKeys = reactive(new Set<string>());

let voiceAudioElement: HTMLAudioElement | null = null;
let voicePlayTimer: number | null = null;

function formatSecondsLabel(seconds: number): string {
  const total = Math.max(0, Math.round(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(total / 60);
  return `${minutes}:${String(total % 60).padStart(2, '0')}`;
}

function voiceDurationLabel(durationSec: number): string {
  return durationSec > 0 ? `${durationSec}″` : '语音';
}

function voiceDurationOf(item: ChatItem): number {
  return item.voice?.durationSec ?? 0;
}

function voiceAudioUrlOf(item: ChatItem): string {
  return item.voice?.audioUrl ?? '';
}

function imageUrlOf(item: ChatItem): string {
  return item.image?.url ?? '';
}

function isVoicePlaying(item: ChatItem): boolean {
  return item.messageType === 'voice' && playingVoiceKey.value === item.key;
}

function voiceTimeLabel(item: ChatItem): string {
  if (item.messageType !== 'voice' || item.voice === null) return '';
  const duration = item.voice.durationSec;
  if (!isVoicePlaying(item)) return voiceDurationLabel(duration);
  const total = duration > 0 ? duration : UNKNOWN_VOICE_SECONDS;
  const elapsed = Math.min(total, Math.max(0, Math.floor(playingVoiceElapsed.value)));
  return `${formatSecondsLabel(elapsed)} / ${formatSecondsLabel(total)}`;
}

function voicePlayLabel(item: ChatItem): string {
  if (isVoicePlaying(item)) return '暂停语音';
  const url = voiceAudioUrlOf(item);
  if (url !== '') return '播放语音';
  return '播放语音（模拟播放条与提示音）';
}

function clearVoicePlayTimer(): void {
  if (voicePlayTimer !== null) {
    window.clearInterval(voicePlayTimer);
    voicePlayTimer = null;
  }
}

function stopVoicePlayback(): void {
  clearVoicePlayTimer();
  if (voiceAudioElement !== null) {
    const audio = voiceAudioElement;
    voiceAudioElement = null;
    try {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
    } catch {
      // 忽略：元素可能已被回收。
    }
  }
  playingVoiceKey.value = null;
  playingVoiceElapsed.value = 0;
}

/** 没有可用音频（或播放失败）时的“模拟播放”：按真实时长走计时条 + 一声轻提示音。 */
function startSimulatedVoicePlayback(key: string, totalSeconds: number): void {
  clearVoicePlayTimer();
  const startedAt = Date.now();
  playingVoiceElapsed.value = 0;
  voicePlayTimer = window.setInterval(() => {
    if (playingVoiceKey.value !== key) {
      clearVoicePlayTimer();
      return;
    }
    const elapsed = (Date.now() - startedAt) / 1000;
    playingVoiceElapsed.value = Math.min(totalSeconds, elapsed);
    if (elapsed >= totalSeconds) stopVoicePlayback();
  }, 120);
}

/** WebAudio 生成很轻的一声提示音（没有 WebAudio / 被自动播放策略拦截都安全忽略）。 */
function playVoiceBeep(): void {
  try {
    const maybeWindow = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = maybeWindow.AudioContext ?? maybeWindow.webkitAudioContext;
    if (Ctor === undefined) return;
    const context = new Ctor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 660;
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.3);
    oscillator.onended = () => {
      try {
        void context.close().catch(() => {});
      } catch {
        // 忽略。
      }
    };
  } catch {
    // 提示音只是锦上添花。
  }
}

/**
 * 播放 / 暂停一条语音：
 * - 有合法音频地址（AI 给的 http(s)/data:audio）：用 Audio 播放；
 * - 没有地址：模拟播放（波形计时 + 轻提示音），不影响 UI 的语音条展示；
 * - 音频加载 / 播放失败：回退显示原生 `<audio controls>`（回退条）并继续模拟计时。
 */
function toggleVoicePlayback(key: string, durationSec: number, audioUrl?: string): void {
  if (playingVoiceKey.value === key) {
    stopVoicePlayback();
    return;
  }
  stopVoicePlayback();
  playingVoiceKey.value = key;
  playingVoiceElapsed.value = 0;
  audioFallbackKey.value = null;
  const total = durationSec > 0 ? durationSec : UNKNOWN_VOICE_SECONDS;
  const url = typeof audioUrl === 'string' ? audioUrl : '';

  if (url !== '' && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(url);
      voiceAudioElement = audio;
      audio.onended = () => {
        if (playingVoiceKey.value === key) stopVoicePlayback();
      };
      audio.onerror = () => {
        if (playingVoiceKey.value !== key) return;
        voiceAudioElement = null;
        audioFallbackKey.value = key;
        startSimulatedVoicePlayback(key, total);
      };
      const started = audio.play();
      if (started !== undefined && typeof started.catch === 'function') {
        started.catch(() => {
          if (playingVoiceKey.value !== key) return;
          voiceAudioElement = null;
          audioFallbackKey.value = key;
          startSimulatedVoicePlayback(key, total);
        });
      }
      clearVoicePlayTimer();
      voicePlayTimer = window.setInterval(() => {
        if (playingVoiceKey.value !== key) {
          clearVoicePlayTimer();
          return;
        }
        const element = voiceAudioElement;
        if (element === null) return; // 已回退到模拟计时，由模拟计时器接管。
        const current = Number.isFinite(element.currentTime) ? element.currentTime : 0;
        playingVoiceElapsed.value = Math.min(total, Math.max(current, playingVoiceElapsed.value));
        if (element.ended) stopVoicePlayback();
      }, 150);
      return;
    } catch {
      voiceAudioElement = null;
    }
  }

  startSimulatedVoicePlayback(key, total);
  playVoiceBeep();
}

function playVoiceItem(item: ChatItem): void {
  if (item.voice === null) return;
  toggleVoicePlayback(item.key, item.voice.durationSec, item.voice.audioUrl);
}

function imageFailKeyOf(item: ChatItem): string {
  return `${item.key}|${imageUrlOf(item)}`;
}

function isImageFailed(item: ChatItem): boolean {
  return failedImageKeys.has(imageFailKeyOf(item));
}

function onImageError(item: ChatItem): void {
  failedImageKeys.add(imageFailKeyOf(item));
}

function onImageLoaded(item: ChatItem): void {
  failedImageKeys.delete(imageFailKeyOf(item));
}

// ---------------------------------------------------------------------------
// 输入框 / 发送
// ---------------------------------------------------------------------------

const draft = ref('');
const sendError = ref<string | null>(null);
const inputRef = ref<HTMLTextAreaElement | null>(null);
const scrollerRef = ref<HTMLElement | null>(null);

const canSend = computed(() => draft.value.trim().length > 0 && canSpeak.value);

/** 旧版「更多功能」面板：表情包 / Emoji / 语音 / 图片 / 图库 / 转账 / 文件 / 位置 / 链接 / 一起听。 */
const toolsOpen = ref(false);
type ToolPanel =
  | 'none'
  | 'stickers'
  | 'emoji'
  | 'voice'
  | 'image'
  | 'gallery'
  | 'transfer'
  | 'file'
  | 'location'
  | 'link'
  | 'listen';
const toolPanel = ref<ToolPanel>('none');

/**
 * 「图库」来源：旧版从聊天变量 `phone_camera_gallery` 里选图发送。
 * 新版不跨模块读相机状态（模块边界约定），改用角色卡内置图片素材
 * （`assets.backgrounds`，旧卡里的背景/图片库）——同样是「从现有图片里挑一张发出去」，
 * 且不引入任何新的存储结构。
 */
const galleryImages = computed(() => {
  const assets = phoneStore.state?.assets;
  const list = Array.isArray(assets?.backgrounds) ? assets.backgrounds : [];
  return list
    .filter((url): url is string => typeof url === 'string' && url.trim() !== '')
    .map((url, index) => ({ url, label: `图库图片 ${index + 1}` }));
});
const stickers = computed(() => phoneStore.state?.assets.stickers ?? []);
const EMOJIS = ['😀', '😄', '😁', '😊', '🥰', '😍', '😘', '😳', '🥺', '😭', '😤', '😡', '😴', '🤔', '🙃', '😎', '🤗', '😋', '😜', '🤭', '😶', '😔', '🥳', '😇', '👍', '👏', '🙏', '❤️', '💔', '✨', '🌸', '🎉', '☕', '🌙', '⭐', '🍀'];

// ---- 语音面板：旧版同款纯计时模拟（按用户澄清：不请求麦克风、不创建 MediaRecorder、不生成 blob） ----

type VoiceState = 'idle' | 'simulated' | 'done';

const voiceState = ref<VoiceState>('idle');
const voiceElapsed = ref(0);
/** 时长输入框：计时停止后自动填入秒数，也可手填（空字符串表示未填）。 */
const voiceDuration = ref<number | string>(0);
const voiceTranscript = ref('');
const voiceError = ref<string | null>(null);
const voiceRecording = computed(() => voiceState.value === 'simulated');

let voiceRecordTimer: number | null = null;
let voiceRecordStartedAt = 0;

function clearVoiceRecordTimer(): void {
  if (voiceRecordTimer !== null) {
    window.clearInterval(voiceRecordTimer);
    voiceRecordTimer = null;
  }
}

/** 清空语音草稿（取消 / 关闭面板 / 切换功能时）：停计时、清空输入与提示。 */
function resetVoiceDraft(): void {
  clearVoiceRecordTimer();
  voiceElapsed.value = 0;
  voiceState.value = 'idle';
  voiceDuration.value = 0;
  voiceTranscript.value = '';
  voiceError.value = null;
}

/** 发送成功后清空草稿。 */
function resetVoiceDraftAfterSend(): void {
  resetVoiceDraft();
}

function startVoiceElapsedTimer(): void {
  clearVoiceRecordTimer();
  const startedAt = voiceRecordStartedAt;
  voiceRecordTimer = window.setInterval(() => {
    if (!voiceRecording.value) {
      clearVoiceRecordTimer();
      return;
    }
    voiceElapsed.value = (Date.now() - startedAt) / 1000;
    if (voiceElapsed.value >= VOICE_UI_MAX_SECONDS) stopVoiceRecording();
  }, 200);
}

/** 开始计时模拟：立即从 0:00 递增，不接触任何麦克风 API。 */
function startVoiceRecording(): void {
  if (voiceRecording.value) return;
  voiceError.value = null;
  voiceDuration.value = 0;
  voiceElapsed.value = 0;
  voiceRecordStartedAt = Date.now();
  voiceState.value = 'simulated';
  startVoiceElapsedTimer();
}

function stopVoiceRecording(): void {
  if (!voiceRecording.value) return;
  clearVoiceRecordTimer();
  const seconds = Math.min(
    VOICE_UI_MAX_SECONDS,
    Math.max(1, Math.round((Date.now() - voiceRecordStartedAt) / 1000)),
  );
  voiceDuration.value = seconds;
  voiceElapsed.value = seconds;
  voiceState.value = 'done';
}

function toggleVoiceRecording(): void {
  if (voiceRecording.value) {
    stopVoiceRecording();
    return;
  }
  startVoiceRecording();
}

function handleSendVoice(): void {
  voiceError.value = null;
  if (voiceRecording.value) {
    voiceError.value = '请先点击“停止录音”结束计时模拟，再发送语音。';
    return;
  }
  const composed = composeVoiceMessage({ durationSec: voiceDuration.value, transcript: voiceTranscript.value });
  if (!composed.ok || composed.text === undefined) {
    voiceError.value = composed.error ?? '语音消息无效。';
    return;
  }
  // 纯计时模拟：只发送 [语音 N秒] 文字，不带 audioUrl（不产生 blob）。
  const sent = sendPhoneMessage(props.conversation.kind, props.conversation.name, composed.text);
  if (!sent.ok) {
    voiceError.value = sent.error ?? '发送失败，请稍后重试。';
    return;
  }
  resetVoiceDraftAfterSend();
  toolsOpen.value = false;
  toolPanel.value = 'none';
  sendError.value = null;
  void nextTick(() => {
    scrollToBottom();
  });
}

// ---- 图片面板：描述（必填）+ 可选 URL；无 URL / 加载失败显示蓝底占位卡 ----

const imageDescription = ref('');
const imageUrl = ref('');
const imageError = ref<string | null>(null);
const imagePreviewFailed = ref(false);
const imagePreviewUrl = computed(() => (isSafeImageUrl(imageUrl.value) ? imageUrl.value.trim() : ''));

watch(imagePreviewUrl, () => {
  imagePreviewFailed.value = false;
});

function resetImageDraft(): void {
  imageDescription.value = '';
  imageUrl.value = '';
  imageError.value = null;
  imagePreviewFailed.value = false;
}

function markImagePreviewFailed(): void {
  imagePreviewFailed.value = true;
}

function handleSendImage(): void {
  imageError.value = null;
  const composed = composeImageMessage({ description: imageDescription.value, url: imageUrl.value });
  if (!composed.ok || composed.text === undefined) {
    imageError.value = composed.error ?? '图片消息无效。';
    return;
  }
  const sent = sendPhoneMessage(props.conversation.kind, props.conversation.name, composed.text);
  if (!sent.ok) {
    imageError.value = sent.error ?? '发送失败，请稍后重试。';
    return;
  }
  resetImageDraft();
  toolsOpen.value = false;
  toolPanel.value = 'none';
  sendError.value = null;
  void nextTick(() => {
    scrollToBottom();
  });
}

// ---- 转账 / 文件 / 位置 / 链接面板（旧版「更多功能」里的其余发送项） ----

const transferAmount = ref<string>('');
const transferNote = ref('');
const transferError = ref<string | null>(null);

const filePanelName = ref('');
const filePanelSize = ref('');
const filePanelDesc = ref('');
const filePanelError = ref<string | null>(null);

const locationMine = ref('');
const locationPartner = ref('');
const locationDistance = ref('');
const locationError = ref<string | null>(null);

const linkPanelTitle = ref('');
const linkPanelUrl = ref('');
const linkPanelSummary = ref('');
const linkPanelError = ref<string | null>(null);

function resetKindDrafts(): void {
  transferAmount.value = '';
  transferNote.value = '';
  transferError.value = null;
  filePanelName.value = '';
  filePanelSize.value = '';
  filePanelDesc.value = '';
  filePanelError.value = null;
  locationMine.value = '';
  locationPartner.value = '';
  locationDistance.value = '';
  locationError.value = null;
  linkPanelTitle.value = '';
  linkPanelUrl.value = '';
  linkPanelSummary.value = '';
  linkPanelError.value = null;
}

/** 统一发送一版扩展消息：成功后关面板、清草稿、滚到底。 */
function sendComposed(
  text: string | undefined,
  error: string | undefined,
  setError: (value: string | null) => void,
  resetDraft: () => void,
): void {
  if (text === undefined) {
    setError(error ?? '消息无效。');
    return;
  }
  const sent = sendPhoneMessage(props.conversation.kind, props.conversation.name, text);
  if (!sent.ok) {
    setError(sent.error ?? '发送失败，请稍后重试。');
    return;
  }
  resetDraft();
  toolsOpen.value = false;
  toolPanel.value = 'none';
  sendError.value = null;
  void nextTick(() => {
    scrollToBottom();
  });
}

function handleSendTransfer(): void {
  transferError.value = null;
  const composed = composeTransferMessage({ amount: transferAmount.value, note: transferNote.value });
  sendComposed(
    composed.ok ? composed.text : undefined,
    composed.error,
    value => {
      transferError.value = value;
    },
    () => {
      transferAmount.value = '';
      transferNote.value = '';
    },
  );
}

function handleSendFile(): void {
  filePanelError.value = null;
  const composed = composeFileMessage({ name: filePanelName.value, size: filePanelSize.value, description: filePanelDesc.value });
  sendComposed(
    composed.ok ? composed.text : undefined,
    composed.error,
    value => {
      filePanelError.value = value;
    },
    () => {
      filePanelName.value = '';
      filePanelSize.value = '';
      filePanelDesc.value = '';
    },
  );
}

function handleSendLocation(): void {
  locationError.value = null;
  const composed = composeLocationMessage({
    myLocation: locationMine.value,
    partnerLocation: locationPartner.value,
    distance: locationDistance.value,
  });
  sendComposed(
    composed.ok ? composed.text : undefined,
    composed.error,
    value => {
      locationError.value = value;
    },
    () => {
      locationMine.value = '';
      locationPartner.value = '';
      locationDistance.value = '';
    },
  );
}

function handleSendLink(): void {
  linkPanelError.value = null;
  const composed = composeLinkMessage({ title: linkPanelTitle.value, url: linkPanelUrl.value, summary: linkPanelSummary.value });
  sendComposed(
    composed.ok ? composed.text : undefined,
    composed.error,
    value => {
      linkPanelError.value = value;
    },
    () => {
      linkPanelTitle.value = '';
      linkPanelUrl.value = '';
      linkPanelSummary.value = '';
    },
  );
}

// ---- 面板开关 ----

function closeTools(): void {
  resetVoiceDraft();
  imageError.value = null;
  resetKindDrafts();
  toolPanel.value = 'none';
  toolsOpen.value = false;
}

function toggleTools(): void {
  if (toolsOpen.value) {
    closeTools();
    return;
  }
  toolsOpen.value = true;
  toolPanel.value = 'none';
}

function resetOtherPanels(keep: ToolPanel): void {
  if (keep !== 'voice' && (voiceRecording.value || voiceState.value !== 'idle' || voiceTranscript.value !== '' || voiceDuration.value !== 0)) {
    resetVoiceDraft();
  }
  if (keep !== 'image' && (imageError.value !== null || imagePreviewFailed.value)) {
    imageError.value = null;
    imagePreviewFailed.value = false;
  }
  // 其余面板的错误提示不要跨面板残留（草稿本身保留，方便来回切）。
  if (keep !== 'transfer') transferError.value = null;
  if (keep !== 'file') filePanelError.value = null;
  if (keep !== 'location') locationError.value = null;
  if (keep !== 'link') linkPanelError.value = null;
}

function showTool(panel: 'stickers' | 'emoji' | 'voice' | 'image' | 'gallery' | 'transfer' | 'file' | 'location' | 'link'): void {
  if (toolPanel.value === panel) {
    // 再点一次收起当前面板；语音面板收起时取消未发送的录音 / 计时。
    if (panel === 'voice') resetVoiceDraft();
    if (panel === 'image') imageError.value = null;
    if (panel === 'transfer') transferError.value = null;
    if (panel === 'file') filePanelError.value = null;
    if (panel === 'location') locationError.value = null;
    if (panel === 'link') linkPanelError.value = null;
    toolPanel.value = 'none';
    return;
  }
  resetOtherPanels(panel);
  toolPanel.value = panel;
  if (panel === 'voice') {
    // 每次打开语音面板都是一份干净草稿（上一个会话残留的提示 / 错误不带到这次）。
    voiceError.value = null;
  }
  if (panel === 'image') {
    if (imageDescription.value === '' && imageUrl.value === '') imageError.value = null;
  }
}

function insertTextToken(token: string): void {
  if (sendError.value !== null) sendError.value = null;
  draft.value = draft.value + token;
  closeTools();
  void nextTick(() => {
    autoGrow();
    inputRef.value?.focus();
    scrollToBottom();
  });
}

function insertSticker(name: string): void {
  insertTextToken(`[表情：${name}]`);
}

/** 从图库选一张图：发送 `[图片：描述](url)`，描述用图库里的标签。 */
function sendGalleryImage(item: { url: string; label: string }): void {
  const composed = composeImageMessage({ description: item.label, url: item.url });
  if (!composed.ok || composed.text === undefined) {
    imageError.value = composed.error ?? '图片消息无效。';
    return;
  }
  sendComposed(
    composed.text,
    undefined,
    value => {
      imageError.value = value;
    },
    () => {},
  );
}

/** 「一起听」邀请：发送 `[一起听 歌名]`，歌名取音乐模块当前在播曲目（读不到就只发邀请）。 */
function sendListenTogetherInvite(): void {
  const music = phoneStore.state?.modules?.music as { currentTrackId?: unknown; tracks?: unknown } | undefined;
  const tracks = Array.isArray(music?.tracks) ? music.tracks : [];
  let song = '';
  if (typeof music?.currentTrackId === 'string') {
    for (const track of tracks) {
      if (!track || typeof track !== 'object') continue;
      const record = track as { id?: unknown; title?: unknown };
      if (record.id === music.currentTrackId && typeof record.title === 'string') {
        song = record.title.trim();
        break;
      }
    }
  }
  const text = song === '' ? '[一起听]' : `[一起听 ${song}]`;
  sendComposed(text, undefined, value => {
    sendError.value = value;
  }, () => {});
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
  // 群聊里不在重要成员名单中：只能看不能发（旧版同款限制，明确提示而不是静默失败）。
  if (!canSpeak.value) {
    sendError.value = groupState.value.blockedHint;
    return;
  }
  if (!canSend.value) return;
  const result = sendPhoneMessage(props.conversation.kind, props.conversation.name, draft.value);
  if (!result.ok) {
    sendError.value = result.error ?? '发送失败，请稍后重试。';
    return;
  }
  draft.value = '';
  sendError.value = null;
  closeTools();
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

// ---- 已入库消息的本机编辑（不改酒馆正文，可持久化） ----

const editingId = ref<string | null>(null);
const editDraft = ref('');
const editError = ref<string | null>(null);

function startEditRecord(record: StoredMessage): void {
  stopVoicePlayback();
  if (toolsOpen.value) closeTools();
  editingId.value = record.id;
  editDraft.value = record.text;
  editError.value = null;
}

function cancelEdit(): void {
  editingId.value = null;
  editDraft.value = '';
  editError.value = null;
}

function saveEdit(recordId: string): void {
  editError.value = null;
  const result = editStoredMessage(recordId, editDraft.value);
  if (!result.ok) {
    editError.value = result.error ?? '保存失败，请稍后重试。';
    return;
  }
  cancelEdit();
  void nextTick(() => {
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
  stopVoicePlayback();
  resetVoiceDraft();
  setActiveConversation(null);
});

// ---- 「AI 回复」按钮（旧版 ChatDetail 刷新按钮的对应能力；私聊 / 群聊都显示，
//      不依赖 canSpeak——旧版群聊不可发言时也能生成群消息） ----

const aiReplyLoading = ref(false);
/** 生成结果提示：成功为绿色「已生成 N 条回复」，失败为红色 error。 */
const aiReplyNotice = ref<{ kind: 'ok' | 'error'; text: string } | null>(null);
/** 组件卸载后不再写响应式状态（异步回调的 alive 保护）。 */
let aiReplyAlive = true;
onBeforeUnmount(() => { aiReplyAlive = false; });

async function handleAiReply(): Promise<void> {
  if (aiReplyLoading.value) return;
  aiReplyLoading.value = true;
  aiReplyNotice.value = null;
  try {
    const result = await generateChatReply(props.conversation.kind, props.conversation.name);
    if (!aiReplyAlive) return;
    if (result.ok) {
      const tailNote = result.appended
        ? '，已追加到最后一楼正文'
        : result.tailError
          ? `；未追加到正文：${result.tailError}`
          : '';
      aiReplyNotice.value = { kind: 'ok', text: `已生成 ${result.added} 条回复${tailNote}` };
      await nextTick();
      if (aiReplyAlive) scrollToBottom();
    } else {
      aiReplyNotice.value = { kind: 'error', text: result.error ?? result.skipped ?? '生成失败，请稍后重试。' };
    }
  } catch (error) {
    if (aiReplyAlive) {
      aiReplyNotice.value = { kind: 'error', text: `生成失败：${error instanceof Error && error.message ? error.message : String(error)}` };
    }
  } finally {
    if (aiReplyAlive) aiReplyLoading.value = false;
  }
}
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
        class="chat-back header-left"
        data-sp-test="chat-back"
        aria-label="返回聊天列表"
        title="返回聊天列表"
        @click="emit('back')"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>
      </button>
      <div class="chat-identity header-info">
        <MessageAvatar class="header-avatar" :src="conversation.avatar" :name="conversation.title" size="md" />
        <div class="chat-identity-text header-text">
          <span class="chat-name" data-sp-test="chat-title">{{ conversation.title }}</span>
          <span class="chat-online header-status">
            <span class="chat-online-dot status-dot" aria-hidden="true"></span>
            {{ isPeek ? '偷看' : isGroup ? groupStatusLabel : '在线' }}<span
              v-if="conversation.unregistered"
              data-sp-test="chat-unregistered"
              title="角色卡的联系人/群列表里没有这个会话；AI 写了它的消息就会出现在这里，可以正常查看和清未读。"
            > · 未登记</span>
          </span>
        </div>
      </div>
      <span class="chat-header-icons header-icons" aria-hidden="true">
        <svg class="header-icon fa fa-phone-alt" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z"/></svg>
        <svg class="header-icon fa fa-user" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4.4 21c0-4.1 3.4-7.2 7.6-7.2s7.6 3.1 7.6 7.2z"/></svg>
      </span>
      <button
        type="button"
        class="chat-ai-reply"
        data-sp-test="chat-ai-reply"
        :disabled="aiReplyLoading"
        :title="aiReplyLoading ? '正在请求外部 AI 生成回复…' : '让 AI 生成这个会话的下一条回复（写入手机总账，不写酒馆楼层）'"
    @click="handleAiReply()"
      >{{ aiReplyLoading ? '生成中…' : 'AI 回复' }}</button>
    </header>
    <div
      v-if="aiReplyNotice"
      class="chat-ai-reply-notice"
      :class="{ 'chat-ai-reply-notice--ok': aiReplyNotice.kind === 'ok', 'chat-ai-reply-notice--error': aiReplyNotice.kind === 'error' }"
      data-sp-test="chat-ai-reply-notice"
      role="status"
    >{{ aiReplyNotice.kind === 'ok' ? '✅ ' : '⚠️ ' }}{{ aiReplyNotice.text }}</div>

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
          :class="[
            'msg-row',
            'sp-msg',
            isOwnRecord(item.record) ? 'msg-row--out msg-row--out-record sp-msg--out sent' : 'msg-row--in sp-msg--in received',
            'message',
          ]"
          data-sp-test="message"
          :data-message-id="item.record.id"
          :data-message-type="item.messageType"
          :data-conversation-kind="item.record.kind"
          :data-sender="item.record.sender"
          :data-raw-text="item.record.text"
          :data-own="isOwnRecord(item.record) ? '1' : '0'"
          :title="'消息编号：' + item.record.id"
        >
          <MessageAvatar :src="avatarForRecord(item.record)" :name="item.record.sender" size="md" />
          <div :class="['msg-stack', 'message-wrapper', { 'msg-stack--out': isOwnRecord(item.record) }]">
            <span v-if="(isGroup || isPeek) && !isOwnRecord(item.record)" class="msg-sender message-sender-name" data-sp-test="message-sender">{{ item.record.sender }}</span>
            <div
              v-if="isCenteredKind(item.extra.kind)"
              class="msg-center"
              :data-sp-test="'message-center-' + item.extra.kind"
            >
              <MessageKindCard :extra="item.extra" :content="item.extra.content" :outgoing="isOwnRecord(item.record)" />
            </div>
            <div
              v-else
              class="msg-bubble sp-msg-bubble message-content"
              :class="{
                'msg-bubble--out': isOwnRecord(item.record),
                'msg-bubble--media': item.messageType !== 'text',
                'msg-bubble--voice': item.messageType === 'voice',
                'msg-bubble--image': item.messageType === 'image',
              }"
              :data-media-type="item.messageType"
            >
              <div
                v-if="item.record.quotedId"
                class="msg-quote sp-quote quote-card"
                data-sp-test="quote"
                :data-quoted-id="item.record.quotedId"
                :title="'引用编号：' + item.record.quotedId"
              >
                <span class="msg-quote-text quote-body">{{ quoteText(item.record) }}</span>
              </div>

              <!-- 语音消息 -->
              <template v-if="item.messageType === 'voice' && item.voice">
                <div
                  class="media-voice"
                  :data-sp-test="'voice-bubble-' + item.mediaIndex"
                  :data-message-id="item.record.id"
                  :data-duration="voiceDurationOf(item)"
                  :data-playing="isVoicePlaying(item) ? 'true' : 'false'"
                  :data-has-audio="voiceAudioUrlOf(item) !== '' ? 'true' : 'false'"
                >
                  <button
                    type="button"
                    class="voice-play"
                    :data-sp-test="'voice-play-' + item.mediaIndex"
                    :aria-label="voicePlayLabel(item)"
                    :title="voicePlayLabel(item)"
                    @click="playVoiceItem(item)"
                  >
                    <svg v-if="isVoicePlaying(item)" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.4"/><rect x="14" y="4" width="5" height="16" rx="1.4"/></svg>
                    <svg v-else width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2a1 1 0 0 0 0-1.7l-11-7.2A1 1 0 0 0 7 4.8z"/></svg>
                  </button>
                  <span class="voice-wave" :class="{ 'voice-wave--playing': isVoicePlaying(item) }" aria-hidden="true">
                    <i v-for="(barHeight, barIndex) in VOICE_WAVE_BARS" :key="barIndex" :style="{ height: barHeight + 'px' }"></i>
                  </span>
                  <span class="voice-duration" :data-sp-test="'voice-duration-' + item.mediaIndex">{{ voiceTimeLabel(item) }}</span>
                </div>
                <div
                  v-if="item.content.trim() !== ''"
                  class="msg-text voice-transcript"
                  :data-sp-test="'voice-text-' + item.mediaIndex"
                >
                  <template v-for="(segment, segIndex) in segmentsOf(item.content, true)" :key="segIndex">
                    <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                    <template v-else>{{ segment.value }}</template>
                  </template>
                </div>
                <div
                  v-else
                  class="voice-transcript voice-transcript--empty"
                  :data-sp-test="'voice-text-' + item.mediaIndex"
                >（无转文字稿）</div>
                <audio
                  v-if="voiceAudioUrlOf(item) !== '' && audioFallbackKey === item.key"
                  class="voice-audio"
                  :src="voiceAudioUrlOf(item)"
                  controls
                  preload="none"
                  :data-sp-test="'voice-audio-' + item.mediaIndex"
                >你的浏览器不支持音频播放。</audio>
              </template>

              <!-- 图片消息 -->
              <template v-else-if="item.messageType === 'image' && item.image">
                <div
                  class="media-image"
                  :data-sp-test="'image-bubble-' + item.mediaIndex"
                  :data-message-id="item.record.id"
                  :data-has-url="imageUrlOf(item) !== '' ? 'true' : 'false'"
                >
                  <img
                    v-if="imageUrlOf(item) !== '' && !isImageFailed(item)"
                    class="media-image-img"
                    :src="imageUrlOf(item)"
                    :alt="item.content.trim() !== '' ? item.content : '图片'"
                    loading="lazy"
                    referrerpolicy="no-referrer"
                    :data-sp-test="'image-img-' + item.mediaIndex"
                    @error="onImageError(item)"
                    @load="onImageLoaded(item)"
                  />
                  <div
                    v-else
                    class="media-image-placeholder"
                    :data-sp-test="'image-placeholder-' + item.mediaIndex"
                    role="img"
                    :aria-label="'图片占位：' + (item.content.trim() !== '' ? item.content : '暂无图片描述')"
                  >
                    <span class="media-image-placeholder-icon" aria-hidden="true">🖼️</span>
                    <span class="media-image-placeholder-label">{{ imageUrlOf(item) !== '' ? '图片加载失败' : '图片' }}</span>
                  </div>
                  <div
                    v-if="item.content.trim() !== ''"
                    class="msg-text media-image-desc"
                    :data-sp-test="'image-desc-' + item.mediaIndex"
                  >
                    <template v-for="(segment, segIndex) in segmentsOf(item.content, true)" :key="segIndex">
                      <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                      <template v-else>{{ segment.value }}</template>
                    </template>
                  </div>
                </div>
              </template>

              <!-- 普通文本 -->
              <template v-else-if="item.extra.kind !== 'text'">
                <MessageKindCard :extra="item.extra" :content="item.extra.content" :outgoing="isOwnRecord(item.record)" />
              </template>

              <div v-else class="msg-text sp-msg-text" data-sp-test="message-text">
                <template v-for="(segment, segIndex) in segmentsOf(item.record.text, true)" :key="segIndex">
                  <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                  <template v-else>{{ segment.value }}</template>
                </template>
              </div>
            </div>

            <div class="msg-meta-row">
              <time class="msg-time sp-msg-time message-time" :datetime="item.record.dateTime">{{ item.record.time }}</time>
              <span
                v-if="item.record.editedAt"
                class="msg-edited"
                data-sp-test="message-edited"
                :title="'本机编辑于 ' + formatEditedAt(item.record.editedAt)"
              >已编辑</span>
              <button
                v-if="editingId !== item.record.id"
                type="button"
                class="msg-edit-btn"
                data-sp-test="message-edit"
                :data-message-id="item.record.id"
                aria-label="编辑这条消息（只改本机手机总账，不改酒馆正文）"
                title="本机编辑：只改手机总账里的正文，不改酒馆聊天正文"
                @click="startEditRecord(item.record)"
              >编辑</button>
              <button
                v-else
                type="button"
                class="msg-edit-btn msg-edit-btn--active"
                data-sp-test="message-edit-close"
                aria-label="收起编辑"
                title="收起编辑"
                @click="cancelEdit"
              >收起</button>
            </div>

            <div v-if="editingId === item.record.id" class="msg-edit-box" data-sp-test="message-edit-box">
              <textarea
                v-model="editDraft"
                class="msg-edit-input"
                data-sp-test="message-edit-input"
                rows="3"
                aria-label="编辑消息正文"
                placeholder="修改消息正文（语音 / 图片标记可保留或改写）"
              ></textarea>
              <p class="msg-edit-hint">只改本机手机总账，不改酒馆聊天正文。语音写「[语音 8秒] 转写」，图片写「[图片：描述](链接)」。</p>
              <p v-if="editError" class="msg-edit-error" data-sp-test="message-edit-error" role="alert">⚠️ {{ editError }}</p>
              <div class="msg-edit-actions">
                <button type="button" class="msg-edit-cancel" data-sp-test="message-edit-cancel" @click="cancelEdit">取消</button>
                <button type="button" class="msg-edit-save" data-sp-test="message-edit-save" @click="saveEdit(item.record.id)">保存</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 我发出的（本地未保存气泡） -->
        <div
          v-else
          class="msg-row msg-row--out sp-msg sp-msg--out message sent"
          data-sp-test="local-message"
          :data-message-id="item.bubble.id"
          :data-message-type="item.messageType"
          :data-local-status="item.bubble.status"
          :title="'消息编号：' + item.bubble.id"
        >
          <div class="msg-stack msg-stack--out message-wrapper">
            <div
              v-if="isCenteredKind(item.extra.kind)"
              class="msg-center"
              :data-sp-test="'local-message-center-' + item.extra.kind"
            >
              <MessageKindCard :extra="item.extra" :content="item.extra.content" :outgoing="true" />
            </div>
            <div
              v-else
              class="msg-bubble msg-bubble--out sp-msg-bubble sp-msg-bubble--out message-content"
              :class="{
                'msg-bubble--media': item.messageType !== 'text',
                'msg-bubble--voice': item.messageType === 'voice',
                'msg-bubble--image': item.messageType === 'image',
              }"
              :data-media-type="item.messageType"
            >
              <!-- 语音消息（我发出的） -->
              <template v-if="item.messageType === 'voice' && item.voice">
                <div
                  class="media-voice"
                  :data-sp-test="'voice-bubble-' + item.mediaIndex"
                  :data-message-id="item.bubble.id"
                  :data-duration="voiceDurationOf(item)"
                  :data-playing="isVoicePlaying(item) ? 'true' : 'false'"
                  :data-has-audio="voiceAudioUrlOf(item) !== '' || item.bubble.audioUrl !== undefined ? 'true' : 'false'"
                >
                  <button
                    type="button"
                    class="voice-play"
                    :data-sp-test="'voice-play-' + item.mediaIndex"
                    :aria-label="voicePlayLabel(item)"
                    :title="voicePlayLabel(item)"
                    @click="item.bubble.audioUrl ? toggleVoicePlayback(item.key, voiceDurationOf(item), item.bubble.audioUrl) : playVoiceItem(item)"
                  >
                    <svg v-if="isVoicePlaying(item)" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.4"/><rect x="14" y="4" width="5" height="16" rx="1.4"/></svg>
                    <svg v-else width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2a1 1 0 0 0 0-1.7l-11-7.2A1 1 0 0 0 7 4.8z"/></svg>
                  </button>
                  <span class="voice-wave" :class="{ 'voice-wave--playing': isVoicePlaying(item) }" aria-hidden="true">
                    <i v-for="(barHeight, barIndex) in VOICE_WAVE_BARS" :key="barIndex" :style="{ height: barHeight + 'px' }"></i>
                  </span>
                  <span class="voice-duration" :data-sp-test="'voice-duration-' + item.mediaIndex">{{ voiceTimeLabel(item) }}</span>
                </div>
                <div
                  v-if="item.content.trim() !== ''"
                  class="msg-text voice-transcript"
                  :data-sp-test="'voice-text-' + item.mediaIndex"
                >
                  <template v-for="(segment, segIndex) in segmentsOf(item.content, false)" :key="segIndex">
                    <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                    <template v-else>{{ segment.value }}</template>
                  </template>
                </div>
                <audio
                  v-if="item.bubble.audioUrl && audioFallbackKey === item.key"
                  class="voice-audio"
                  :src="item.bubble.audioUrl"
                  controls
                  preload="none"
                  :data-sp-test="'voice-audio-' + item.mediaIndex"
                >你的浏览器不支持音频播放。</audio>
              </template>

              <!-- 图片消息（我发出的） -->
              <template v-else-if="item.messageType === 'image' && item.image">
                <div
                  class="media-image"
                  :data-sp-test="'image-bubble-' + item.mediaIndex"
                  :data-message-id="item.bubble.id"
                  :data-has-url="imageUrlOf(item) !== '' ? 'true' : 'false'"
                >
                  <img
                    v-if="imageUrlOf(item) !== '' && !isImageFailed(item)"
                    class="media-image-img"
                    :src="imageUrlOf(item)"
                    :alt="item.content.trim() !== '' ? item.content : '图片'"
                    loading="lazy"
                    referrerpolicy="no-referrer"
                    :data-sp-test="'image-img-' + item.mediaIndex"
                    @error="onImageError(item)"
                    @load="onImageLoaded(item)"
                  />
                  <div
                    v-else
                    class="media-image-placeholder"
                    :data-sp-test="'image-placeholder-' + item.mediaIndex"
                    role="img"
                    :aria-label="'图片占位：' + (item.content.trim() !== '' ? item.content : '暂无图片描述')"
                  >
                    <span class="media-image-placeholder-icon" aria-hidden="true">🖼️</span>
                    <span class="media-image-placeholder-label">{{ imageUrlOf(item) !== '' ? '图片加载失败' : '图片' }}</span>
                  </div>
                  <div
                    v-if="item.content.trim() !== ''"
                    class="msg-text media-image-desc"
                    :data-sp-test="'image-desc-' + item.mediaIndex"
                  >
                    <template v-for="(segment, segIndex) in segmentsOf(item.content, false)" :key="segIndex">
                      <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                      <template v-else>{{ segment.value }}</template>
                    </template>
                  </div>
                </div>
              </template>

              <!-- 普通文本（我发出的） -->
              <template v-else-if="item.extra.kind !== 'text'">
                <MessageKindCard :extra="item.extra" :content="item.extra.content" :outgoing="true" />
              </template>

              <div v-else class="msg-text sp-msg-text" data-sp-test="local-message-text">
                <template v-for="(segment, segIndex) in segmentsOf(item.bubble.text, false)" :key="segIndex">
                  <img v-if="segment.kind === 'sticker'" class="msg-sticker" :src="segment.url" :alt="'[表情：' + segment.name + ']'" loading="lazy" />
                  <template v-else>{{ segment.value }}</template>
                </template>
              </div>
            </div>
            <div class="msg-out-meta">
              <time class="msg-time sp-msg-time message-time">{{ formatTimeFromTimestamp(item.bubble.createdAt) }}</time>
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
            <div v-if="item.persisted" class="sp-local-note msg-local-note" data-sp-test="sent-local-note">已发送 · 小手机本机保存（不写入总账/角色卡）</div>
            <div v-else class="sp-local-note msg-local-note">本机气泡 · 不写入总账、不保存到角色卡</div>
          </div>
          <MessageAvatar class="user-avatar" :src="userAvatar" name="我" size="md" />
        </div>
      </template>
    </div>

    <footer class="chat-composer sp-composer">
      <div v-if="sendError" class="sp-composer-error composer-error" role="alert" data-sp-test="send-error">⚠️ {{ sendError }}</div>

      <div v-if="toolsOpen" class="chat-tools" data-sp-test="chat-tools">
        <div class="chat-tool-options function-bar" role="tablist" aria-label="更多功能">
          <button type="button" class="chat-tool-btn function-item" :class="{ 'chat-tool-btn--active': toolPanel === 'stickers' }" data-sp-test="tool-stickers" @click="showTool('stickers')">
            <span class="chat-tool-ico" aria-hidden="true">😀</span><span>表情包</span>
          </button>
          <button type="button" class="chat-tool-btn function-item" :class="{ 'chat-tool-btn--active': toolPanel === 'emoji' }" data-sp-test="tool-emoji" @click="showTool('emoji')">
            <span class="chat-tool-ico" aria-hidden="true">🙂</span><span>Emoji</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'voice' }"
            data-sp-test="chat-attach-voice"
            aria-label="语音消息"
            title="语音消息：旧版同款计时模拟 + 转文字稿"
            @click="showTool('voice')"
          >
            <span class="chat-tool-ico" aria-hidden="true">🎤</span><span>语音</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'image' }"
            data-sp-test="chat-attach-image"
            aria-label="图片消息"
            title="图片消息：填写描述与可选图片链接"
            @click="showTool('image')"
          >
            <span class="chat-tool-ico" aria-hidden="true">🖼️</span><span>图片</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'gallery' }"
            data-sp-test="chat-attach-gallery"
            aria-label="图库"
            title="图库：从角色卡内置图片里挑一张发送"
            @click="showTool('gallery')"
          >
            <span class="chat-tool-ico" aria-hidden="true">🏞️</span><span>图库</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'transfer' }"
            data-sp-test="chat-attach-transfer"
            aria-label="转账"
            title="转账：金额 + 备注（旧版橙红转账卡片）"
            @click="showTool('transfer')"
          >
            <span class="chat-tool-ico" aria-hidden="true">💰</span><span>转账</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'file' }"
            data-sp-test="chat-attach-file"
            aria-label="文件"
            title="文件：名称 + 大小 + 说明"
            @click="showTool('file')"
          >
            <span class="chat-tool-ico" aria-hidden="true">📄</span><span>文件</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'location' }"
            data-sp-test="chat-attach-location"
            aria-label="位置"
            title="位置：我的位置 / 对方位置 / 距离"
            @click="showTool('location')"
          >
            <span class="chat-tool-ico" aria-hidden="true">📍</span><span>位置</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            :class="{ 'chat-tool-btn--active': toolPanel === 'link' }"
            data-sp-test="chat-attach-link"
            aria-label="链接"
            title="链接：标题 + 可选地址 + 摘要"
            @click="showTool('link')"
          >
            <span class="chat-tool-ico" aria-hidden="true">🔗</span><span>链接</span>
          </button>
          <button
            type="button"
            class="chat-tool-btn function-item"
            data-sp-test="chat-attach-listen"
            aria-label="一起听"
            title="一起听：邀请对方一起听当前歌单"
            @click="sendListenTogetherInvite"
          >
            <span class="chat-tool-ico" aria-hidden="true">🎧</span><span>一起听</span>
          </button>
        </div>

        <div v-if="toolPanel === 'stickers'" class="sticker-panel sticker-picker" data-sp-test="sticker-panel">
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

        <div v-else-if="toolPanel === 'emoji'" class="emoji-panel emoji-picker-container emoji-grid" data-sp-test="emoji-panel">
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

        <!-- 语音面板：旧版同款计时模拟 / 时长 / 转写 → 发送 [语音 N秒] 文字（不请求麦克风） -->
        <div v-else-if="toolPanel === 'voice'" class="media-panel voice-panel" data-sp-test="voice-panel">
          <div class="media-panel-head">
            <span>语音消息</span>
            <button type="button" class="media-panel-close" data-sp-test="voice-panel-close" aria-label="关闭语音面板" title="关闭" @click="showTool('voice')">×</button>
          </div>
          <div class="media-panel-row">
            <button
              type="button"
              class="voice-record-btn"
              :class="{ 'voice-record-btn--recording': voiceRecording }"
              data-sp-test="voice-record-toggle"
              :aria-pressed="voiceRecording"
              :aria-label="voiceRecording ? '停止计时模拟' : '开始计时模拟'"
              :title="voiceRecording ? '点击停止计时模拟' : '点击开始计时模拟（旧版同款，不请求麦克风）'"
              @click="toggleVoiceRecording"
            >
              <span class="voice-record-dot" aria-hidden="true"></span>
              <span>{{ voiceRecording ? '停止录音' : voiceState === 'done' ? '重新录音' : '开始录音' }}</span>
            </button>
            <span class="voice-timer" data-sp-test="voice-timer">{{ formatSecondsLabel(voiceElapsed) }}</span>
            <span class="voice-hint" data-sp-test="voice-hint">
              {{ voiceState === 'simulated' ? '计时模拟中…' : voiceState === 'done' ? '录音完成，可发送' : '旧版同款计时模拟：无需麦克风权限，按计时即可发送语音' }}
            </span>
          </div>
          <div class="media-fields">
            <label class="media-field media-field--duration">
              <span>时长（秒）</span>
              <input
                v-model.number="voiceDuration"
                class="media-input"
                type="number"
                min="1"
                max="3600"
                inputmode="numeric"
                data-sp-test="voice-duration-input"
                placeholder="录音后自动填入"
                aria-label="语音时长（秒）"
              />
            </label>
            <label class="media-field media-field--grow">
              <span>转文字稿（可选）</span>
              <textarea
                v-model="voiceTranscript"
                class="media-textarea"
                rows="1"
                maxlength="2000"
                data-sp-test="voice-transcript-input"
                placeholder="例如：怎么还不睡"
                aria-label="语音转文字稿（可选）"
              ></textarea>
            </label>
          </div>
          <p v-if="voiceError" class="media-panel-error" data-sp-test="voice-error" role="alert">⚠️ {{ voiceError }}</p>
          <div class="media-panel-actions">
            <button type="button" class="media-cancel-btn" data-sp-test="voice-cancel" @click="showTool('voice')">取消</button>
            <button type="button" class="media-send-btn" data-sp-test="voice-send" title="以语音条发送并写入预发送队列" @click="handleSendVoice">发送语音</button>
          </div>
        </div>

        <!-- 图片面板：描述（必填）+ 可选 URL → 发送 [图片：描述](url) -->
        <div v-else-if="toolPanel === 'image'" class="media-panel image-panel" data-sp-test="image-panel">
          <div class="media-panel-head">
            <span>图片消息</span>
            <button type="button" class="media-panel-close" data-sp-test="image-panel-close" aria-label="关闭图片面板" title="关闭" @click="showTool('image')">×</button>
          </div>
          <div class="media-fields media-fields--image">
            <label class="media-field">
              <span>图片描述（必填）</span>
              <input
                v-model="imageDescription"
                class="media-input"
                type="text"
                maxlength="300"
                data-sp-test="image-desc-input"
                placeholder="例如：海边的夕阳"
                aria-label="图片描述（必填）"
              />
            </label>
            <label class="media-field">
              <span>图片链接（可选，http/https 或 data:image）</span>
              <input
                v-model="imageUrl"
                class="media-input"
                type="url"
                data-sp-test="image-url-input"
                placeholder="留空则显示蓝底图描述占位卡"
                aria-label="图片链接（可选）"
              />
            </label>
          </div>
          <div v-if="imageUrl.trim() !== ''" class="media-panel-preview" data-sp-test="image-preview">
            <img v-if="imagePreviewUrl !== '' && !imagePreviewFailed" :src="imagePreviewUrl" alt="图片预览" @error="markImagePreviewFailed" />
            <div v-else class="media-panel-preview-empty">
              {{ imagePreviewUrl !== '' ? '预览加载失败，发送后显示占位卡' : '链接无效：仅支持 http/https 或 data:image，发送会被拦截' }}
            </div>
          </div>
          <p v-if="imageError" class="media-panel-error" data-sp-test="image-error" role="alert">⚠️ {{ imageError }}</p>
          <div class="media-panel-actions">
            <button type="button" class="media-cancel-btn" data-sp-test="image-cancel" @click="showTool('image')">取消</button>
            <button type="button" class="media-send-btn" data-sp-test="image-send" title="发送图片消息并写入预发送队列" @click="handleSendImage">发送图片</button>
          </div>
        </div>

        <!-- 图库面板：从角色卡内置图片里挑一张 → 发送 [图片：描述](url) -->
        <div v-else-if="toolPanel === 'gallery'" class="media-panel kind-panel" data-sp-test="gallery-panel">
          <div class="media-panel-head">
            <span>图库</span>
            <button type="button" class="media-panel-close" data-sp-test="gallery-panel-close" aria-label="关闭图库面板" title="关闭" @click="showTool('gallery')">×</button>
          </div>
          <p v-if="galleryImages.length === 0" class="media-panel-error" data-sp-test="gallery-empty">
            暂无图片。角色卡里没有内置图片素材时，可以用「图片」面板填写描述（可选图片链接）发送。
          </p>
          <div v-else class="gallery-grid" data-sp-test="gallery-grid">
            <button
              v-for="(item, index) in galleryImages"
              :key="item.url + index"
              type="button"
              class="gallery-item"
              data-sp-test="gallery-item"
              :data-gallery-index="index"
              :title="item.label"
              :aria-label="'发送图库图片：' + item.label"
              @click="sendGalleryImage(item)"
            >
              <img :src="item.url" :alt="item.label" loading="lazy" draggable="false" />
            </button>
          </div>
        </div>

        <!-- 转账面板：金额（必填）+ 备注 → 发送 [转账 12.34] 备注 -->
        <div v-else-if="toolPanel === 'transfer'" class="media-panel kind-panel" data-sp-test="transfer-panel">
          <div class="media-panel-head">
            <span>转账</span>
            <button type="button" class="media-panel-close" data-sp-test="transfer-panel-close" aria-label="关闭转账面板" title="关闭" @click="showTool('transfer')">×</button>
          </div>
          <div class="media-fields">
            <label class="media-field media-field--duration">
              <span>金额（元，必填）</span>
              <input
                v-model="transferAmount"
                class="media-input"
                type="text"
                inputmode="decimal"
                data-sp-test="transfer-amount-input"
                placeholder="例如：12.34"
                aria-label="转账金额（元，必填）"
              />
            </label>
            <label class="media-field media-field--grow">
              <span>备注（可选）</span>
              <input
                v-model="transferNote"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="transfer-note-input"
                placeholder="例如：奶茶钱"
                aria-label="转账备注（可选）"
              />
            </label>
          </div>
          <p v-if="transferError" class="media-panel-error" data-sp-test="transfer-error" role="alert">⚠️ {{ transferError }}</p>
          <div class="media-panel-actions">
            <button type="button" class="media-cancel-btn" data-sp-test="transfer-cancel" @click="showTool('transfer')">取消</button>
            <button type="button" class="media-send-btn" data-sp-test="transfer-send" title="发送转账卡片并写入预发送队列" @click="handleSendTransfer">发送转账</button>
          </div>
        </div>

        <!-- 文件面板：名称（必填）+ 大小 + 说明 → 发送 [文件 名 $ 大小] 说明 -->
        <div v-else-if="toolPanel === 'file'" class="media-panel kind-panel" data-sp-test="file-panel">
          <div class="media-panel-head">
            <span>文件</span>
            <button type="button" class="media-panel-close" data-sp-test="file-panel-close" aria-label="关闭文件面板" title="关闭" @click="showTool('file')">×</button>
          </div>
          <div class="media-fields">
            <label class="media-field">
              <span>文件名（必填）</span>
              <input
                v-model="filePanelName"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="file-name-input"
                placeholder="例如：书单.txt"
                aria-label="文件名（必填）"
              />
            </label>
            <label class="media-field media-field--duration">
              <span>大小（可选）</span>
              <input
                v-model="filePanelSize"
                class="media-input"
                type="text"
                maxlength="40"
                data-sp-test="file-size-input"
                placeholder="例如：2 KB"
                aria-label="文件大小（可选）"
              />
            </label>
            <label class="media-field media-field--grow">
              <span>说明（可选）</span>
              <input
                v-model="filePanelDesc"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="file-desc-input"
                placeholder="例如：想买的书"
                aria-label="文件说明（可选）"
              />
            </label>
          </div>
          <p v-if="filePanelError" class="media-panel-error" data-sp-test="file-error" role="alert">⚠️ {{ filePanelError }}</p>
          <div class="media-panel-actions">
            <button type="button" class="media-cancel-btn" data-sp-test="file-cancel" @click="showTool('file')">取消</button>
            <button type="button" class="media-send-btn" data-sp-test="file-send" title="发送文件消息并写入预发送队列" @click="handleSendFile">发送文件</button>
          </div>
        </div>

        <!-- 位置面板：我的位置 / 对方位置 / 距离 → 发送 [位置 A $ B $ C] -->
        <div v-else-if="toolPanel === 'location'" class="media-panel kind-panel" data-sp-test="location-panel">
          <div class="media-panel-head">
            <span>位置</span>
            <button type="button" class="media-panel-close" data-sp-test="location-panel-close" aria-label="关闭位置面板" title="关闭" @click="showTool('location')">×</button>
          </div>
          <div class="media-fields">
            <label class="media-field">
              <span>我的位置</span>
              <input
                v-model="locationMine"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="location-mine-input"
                placeholder="例如：学校名"
                aria-label="我的位置"
              />
            </label>
            <label class="media-field">
              <span>对方位置（可选）</span>
              <input
                v-model="locationPartner"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="location-partner-input"
                placeholder="例如：三花猫咖"
                aria-label="对方位置（可选）"
              />
            </label>
            <label class="media-field media-field--duration">
              <span>距离（可选）</span>
              <input
                v-model="locationDistance"
                class="media-input"
                type="text"
                maxlength="40"
                data-sp-test="location-distance-input"
                placeholder="例如：1.2km"
                aria-label="距离（可选）"
              />
            </label>
          </div>
          <p v-if="locationError" class="media-panel-error" data-sp-test="location-error" role="alert">⚠️ {{ locationError }}</p>
          <div class="media-panel-actions">
            <button type="button" class="media-cancel-btn" data-sp-test="location-cancel" @click="showTool('location')">取消</button>
            <button type="button" class="media-send-btn" data-sp-test="location-send" title="发送位置消息并写入预发送队列" @click="handleSendLocation">发送位置</button>
          </div>
        </div>

        <!-- 链接面板：标题（必填）+ 可选地址 + 摘要 → 发送 [链接 标题](url) 摘要 -->
        <div v-else-if="toolPanel === 'link'" class="media-panel kind-panel" data-sp-test="link-panel">
          <div class="media-panel-head">
            <span>链接</span>
            <button type="button" class="media-panel-close" data-sp-test="link-panel-close" aria-label="关闭链接面板" title="关闭" @click="showTool('link')">×</button>
          </div>
          <div class="media-fields">
            <label class="media-field">
              <span>标题（必填）</span>
              <input
                v-model="linkPanelTitle"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="link-title-input"
                placeholder="例如：学校官网"
                aria-label="链接标题（必填）"
              />
            </label>
            <label class="media-field">
              <span>地址（可选，仅 http/https）</span>
              <input
                v-model="linkPanelUrl"
                class="media-input"
                type="url"
                data-sp-test="link-url-input"
                placeholder="https://example.com/a"
                aria-label="链接地址（可选，仅 http/https）"
              />
            </label>
            <label class="media-field media-field--grow">
              <span>摘要（可选）</span>
              <input
                v-model="linkPanelSummary"
                class="media-input"
                type="text"
                maxlength="200"
                data-sp-test="link-summary-input"
                placeholder="例如：校园新闻"
                aria-label="链接摘要（可选）"
              />
            </label>
          </div>
          <p v-if="linkPanelError" class="media-panel-error" data-sp-test="link-error" role="alert">⚠️ {{ linkPanelError }}</p>
          <div class="media-panel-actions">
            <button type="button" class="media-cancel-btn" data-sp-test="link-cancel" @click="showTool('link')">取消</button>
            <button type="button" class="media-send-btn" data-sp-test="link-send" title="发送链接卡片并写入预发送队列" @click="handleSendLink">发送链接</button>
          </div>
        </div>
      </div>

      <div v-if="isGroup && !canSpeak" class="composer-blocked" data-sp-test="composer-blocked" role="status">
        {{ groupState.blockedHint }}（你在「{{ conversation.title }}」的重要成员里没有登记；可以查看记录）
      </div>

      <div class="chat-input-row">
        <button
          v-if="canSpeak"
          type="button"
          class="chat-plus more-btn"
          :class="{ 'chat-plus--open': toolsOpen }"
          data-sp-test="chat-plus"
          aria-label="更多功能"
          title="更多功能：表情包 / Emoji / 语音 / 图片 / 转账 / 文件 / 位置 / 链接"
          :aria-expanded="toolsOpen"
          @click="toggleTools"
        >＋</button>
        <textarea
          ref="inputRef"
          v-model="draft"
          class="chat-input sp-composer-input input-field"
          data-sp-test="message-input"
          rows="1"
          :placeholder="composerPlaceholder"
          :disabled="!canSpeak"
          :aria-label="canSpeak ? '输入消息' : groupState.blockedHint"
          :title="canSpeak ? 'Enter 换行；点右侧纸飞机把消息放进预发送队列' : groupState.blockedHint"
          @input="onInput"
        ></textarea>
        <button
          v-if="canSpeak"
          type="button"
          class="chat-send sp-send send-btn"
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

<style scoped>
/* 语音 / 图片消息与面板样式（组件内 scoped，不改共享 styles.css） */

/* 「AI 回复」按钮：头部右侧小按钮；生成中禁用防重复点击 */
.chat-ai-reply {
  flex: none;
  padding: 3px 9px;
  border: 1px solid rgba(91, 124, 250, 0.4);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  color: #4f6ef0;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
}

.chat-ai-reply:hover:not(:disabled) {
  background: #eef3ff;
}

.chat-ai-reply:disabled {
  opacity: 0.65;
  cursor: default;
}

/* 生成结果提示条（成功绿色 / 失败红色，出现在头部下方、消息区上方） */
.chat-ai-reply-notice {
  margin: 0 10px 4px;
  padding: 5px 10px;
  border-radius: 9px;
  font-size: 10.5px;
  line-height: 1.5;
}

.chat-ai-reply-notice--ok {
  background: #ecfdf5;
  border: 1px solid #6ee7b7;
  color: #047857;
}

.chat-ai-reply-notice--error {
  background: #fff1f0;
  border: 1px solid #fca5a5;
  color: #b42318;
}

/* 群聊不能发言时的说明条（旧版只有 toast，这里常驻显示，避免用户以为按钮坏了） */
.composer-blocked {
  margin: 0 0 6px;
  padding: 6px 10px;
  border-radius: 9px;
  background: #fff7ed;
  border: 1px solid #fdba74;
  font-size: 10.5px;
  line-height: 1.5;
  color: #b45309;
}

/* 图库网格：三列小图，点击即发送 */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  max-height: 168px;
  overflow-y: auto;
}
.gallery-item {
  padding: 0;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #f8fafc;
  cursor: pointer;
  aspect-ratio: 1 / 1;
}
.gallery-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.msg-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.msg-edited {
  margin-top: 4px;
  padding: 0 5px;
  border-radius: 6px;
  background: rgba(255, 244, 214, 0.92);
  color: #8a6d3b;
  font-size: 9.5px;
  line-height: 1.65;
  letter-spacing: 0.2px;
}

.msg-edit-btn {
  margin-top: 4px;
  padding: 0 7px;
  border: 1px solid rgba(91, 124, 250, 0.34);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.82);
  color: #4f6ef0;
  font-family: inherit;
  font-size: 9.5px;
  line-height: 1.65;
  cursor: pointer;
}

.msg-edit-btn:hover {
  background: #eef3ff;
}

.msg-edit-btn--active {
  background: #e3ecff;
}

.msg-edit-box {
  align-self: stretch;
  width: 100%;
  min-width: 196px;
  box-sizing: border-box;
  margin-top: 6px;
  padding: 7px;
  border: 1px solid rgba(143, 184, 237, 0.45);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(30, 44, 70, 0.1);
}

.msg-edit-input {
  display: block;
  width: 100%;
  min-height: 58px;
  box-sizing: border-box;
  padding: 6px 8px;
  border: 1px solid #e3e8f2;
  border-radius: 8px;
  background: #f7f9fc;
  color: #1f2937;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.5;
  resize: vertical;
  outline: none;
}

.msg-edit-input:focus {
  border-color: #9bb5ff;
  background: #fff;
}

.msg-edit-hint {
  margin: 4px 0 0;
  color: #7e90aa;
  font-size: 10px;
  line-height: 1.5;
}

.msg-edit-error {
  margin: 4px 0 0;
  color: #b42318;
  font-size: 10.5px;
  line-height: 1.5;
}

.msg-edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 5px;
}

.msg-edit-cancel,
.msg-edit-save {
  padding: 2px 10px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 10.5px;
  line-height: 1.6;
  cursor: pointer;
}

.msg-edit-cancel {
  border: 1px solid #e3e8f2;
  background: #f2f4f8;
  color: #4b5563;
}

.msg-edit-save {
  border: 1px solid transparent;
  background: #5b7cfa;
  color: #fff;
  font-weight: 600;
}

/* ---- 语音条 ---- */

.msg-bubble.msg-bubble--media {
  padding: 8px 11px;
}

.msg-bubble.msg-bubble--voice {
  min-width: 168px;
}

.media-voice {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 26px;
}

.voice-play {
  flex: none;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #5b7cfa;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(78, 124, 240, 0.3);
}

.voice-play:active {
  transform: scale(0.93);
}

.msg-bubble--out .voice-play {
  background: rgba(255, 255, 255, 0.26);
  box-shadow: none;
}

.voice-wave {
  flex: 1;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 24px;
  min-width: 54px;
}

.voice-wave i {
  display: block;
  width: 2px;
  border-radius: 2px;
  background: #8fa9fb;
  transform-origin: center;
}

.msg-bubble--out .voice-wave i {
  background: rgba(255, 255, 255, 0.76);
}

.voice-wave--playing i {
  animation: voiceWavePulse 0.8s ease-in-out infinite alternate;
}

.voice-wave--playing i:nth-child(3n) {
  animation-delay: -0.22s;
}

.voice-wave--playing i:nth-child(3n + 1) {
  animation-delay: -0.44s;
}

@keyframes voiceWavePulse {
  from {
    transform: scaleY(0.4);
    opacity: 0.65;
  }
  to {
    transform: scaleY(1);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .voice-wave--playing i {
    animation: none;
    opacity: 1;
  }
}

.voice-duration {
  flex: none;
  min-width: 36px;
  text-align: right;
  color: #5b6577;
  font-size: 11px;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.msg-bubble--out .voice-duration {
  color: #fff;
}

.msg-bubble .voice-transcript {
  margin-top: 6px;
  color: #1f2937;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-bubble--out .voice-transcript {
  color: #fff;
}

.msg-bubble .voice-transcript--empty {
  color: #8b93a1;
  font-size: 11.5px;
}

.msg-bubble--out .voice-transcript--empty {
  color: rgba(255, 255, 255, 0.78);
}

.voice-audio {
  display: block;
  width: 100%;
  max-width: 210px;
  height: 32px;
  margin-top: 6px;
}

/* ---- 图片卡 / 蓝底占位 ---- */

.media-image {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 204px;
  min-width: 126px;
}

.media-image-img {
  display: block;
  width: 100%;
  max-width: 200px;
  max-height: 180px;
  object-fit: cover;
  border-radius: 10px;
  background: #eef3fb;
}

.media-image-placeholder {
  width: 174px;
  height: 98px;
  border-radius: 10px;
  border: 1px solid rgba(143, 184, 237, 0.45);
  background: linear-gradient(140deg, #e8f4fd 0%, #c4daf8 55%, #8fb0f0 100%);
  color: #3f5f9e;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  user-select: none;
}

.media-image-placeholder-icon {
  font-size: 26px;
  line-height: 1;
  filter: drop-shadow(0 1px 2px rgba(63, 95, 158, 0.2));
}

.media-image-placeholder-label {
  color: #3f5f9e;
  font-size: 11px;
  line-height: 1.4;
  letter-spacing: 0.5px;
}

.msg-bubble--out .media-image-placeholder {
  border-color: rgba(255, 255, 255, 0.34);
  background: linear-gradient(140deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.12) 100%);
}

.msg-bubble--out .media-image-placeholder-label {
  color: #fff;
}

.msg-bubble .media-image-desc {
  color: #1f2937;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-bubble--out .media-image-desc {
  color: #fff;
}

/* ---- 语音 / 图片面板 ---- */

.media-panel {
  margin-top: 6px;
  padding: 8px 9px 7px;
  border: 1px solid #e4ebf7;
  border-radius: 12px;
  background: #f7f9fd;
  color: #3f5068;
  font-size: 11.5px;
  max-height: 214px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.media-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  color: #3f5068;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.media-panel-close {
  padding: 0 3px;
  border: none;
  background: none;
  color: #7e90aa;
  font-family: inherit;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}

.media-panel-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.voice-record-btn {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border: none;
  border-radius: 16px;
  background: #5b7cfa;
  color: #fff;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(78, 124, 240, 0.28);
}

.voice-record-btn:active {
  transform: scale(0.96);
}

.voice-record-btn--recording {
  background: #d45b5b;
  animation: voiceRecordPulse 1.1s ease-in-out infinite;
}

@keyframes voiceRecordPulse {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(212, 91, 91, 0.36);
  }
  50% {
    box-shadow: 0 0 0 5px rgba(212, 91, 91, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .voice-record-btn--recording {
    animation: none;
  }
}

.voice-record-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
  flex: none;
}

.voice-timer {
  min-width: 40px;
  color: #3f5068;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.voice-hint {
  flex: 1;
  min-width: 110px;
  color: #7e90aa;
  font-size: 10.5px;
  line-height: 1.5;
}

.media-fields {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.media-fields--image {
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}

.media-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  color: #7e90aa;
  font-size: 10.5px;
  line-height: 1.4;
}

.media-field--duration {
  flex: none;
  width: 96px;
}

.media-field--grow {
  flex: 1;
}

.media-input,
.media-textarea {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 5px 8px;
  border: 1px solid #dbe5f4;
  border-radius: 8px;
  background: #fff;
  color: #1f2937;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.5;
  outline: none;
}

.media-input:focus,
.media-textarea:focus {
  border-color: #9bb5ff;
}

.media-textarea {
  min-height: 32px;
  resize: none;
}

.media-panel-error {
  margin: 5px 0 0;
  padding: 4px 8px;
  border-radius: 8px;
  background: #fff1f0;
  color: #b42318;
  font-size: 10.5px;
  line-height: 1.55;
}

.media-panel-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 7px;
}

.media-cancel-btn {
  padding: 5px 12px;
  border: 1px solid #dbe5f4;
  border-radius: 10px;
  background: #fff;
  color: #5b6577;
  font-family: inherit;
  font-size: 11.5px;
  line-height: 1.5;
  cursor: pointer;
}

.media-send-btn {
  padding: 5px 14px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(140deg, #6b93f8 0%, #4e7cf0 100%);
  color: #fff;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(78, 124, 240, 0.28);
}

.media-send-btn:active {
  transform: scale(0.96);
}

.media-panel-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  max-height: 92px;
  margin-top: 6px;
  border-radius: 9px;
  background: #eef3fb;
  overflow: hidden;
}

.media-panel-preview img {
  display: block;
  max-width: 100%;
  max-height: 92px;
  object-fit: contain;
}

.media-panel-preview-empty {
  padding: 10px 8px;
  color: #7e90aa;
  font-size: 10.5px;
  line-height: 1.5;
  text-align: center;
}
</style>
