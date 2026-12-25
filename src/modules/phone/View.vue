<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import {
  addPhoneContact,
  advancePhoneCall,
  buildPhoneViewModel,
  buildCallLineTimeline,
  buildCallReplyPrompt,
  buildDialPrompt,
  callDirectionGlyph,
  callDirectionLabel,
  callElapsedSeconds,
  callLineRemainingMs,
  callStatusLabel,
  clearPhoneHistory,
  clearCallWaitingReply,
  contactTarget,
  createInitialPhoneState,
  findDialogueFor,
  deletePhoneCallRecord,
  endPhoneCall,
  formatCallDateTime,
  formatCallDuration,
  formatCallRecordDuration,
  formatCallTimer,
  normalizePhoneState,
  removePhoneContact,
  resolveDialTarget,
  sayInCall,
  searchPhoneContacts,
  setCallEmotion,
  setCallNote,
  setPhoneContactNote,
  startPhoneCall,
  toggleCallMute,
  toggleCallSpeaker,
  togglePhoneFavorite,
  type CallDialogue,
  type CallLineTimelineItem,
  type CallRecord,
  type PhoneContactRow,
  type PhoneState,
} from './view-model';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import { isExternalAiConfigured } from '../../platform/external-ai';
import {
  generateCallGreeting,
  generateCallReply,
} from './call-dialogue';

type Screen = 'contacts' | 'history' | 'dial' | 'contact' | 'call' | 'callDetail';
type Tab = 'contacts' | 'history' | 'dial';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'] as const;
const EMOTIONS = ['平静', '开心', '紧张', '害羞', '难过', '心动'] as const;
const HISTORY_TINTS = ['#6d9be0', '#e293ad', '#d6a768', '#5fb399', '#8b9bea', '#a68ce4', '#d98c7e', '#54a6c0'];

const model = computed(() => buildPhoneViewModel(phoneStore.state));
const screen = ref<Screen>('contacts');
const selectedContactId = ref<string | null>(null);
const query = ref('');
const broken = ref<Record<string, boolean>>({});
const toast = ref('');
const nowTick = ref(Date.now());

// 通话对白逐行播放（旧版 VoiceCall：0.5s 首行、之后 1.5–2.5s 一行）
const dialogueStartedAt = ref(0);
const dialoguePlayedId = ref('');
const sayDraft = ref('');
const showSayModal = ref(false);
const sayError = ref('');
// 1.1.0 · 通话 AI 对白输入框草稿
const callAiDraft = ref('');

// 通话记录详情（0.2.4 新增：点记录看详情 / 对白回放 / 再拨）
const detailRecord = ref<CallRecord | null>(null);

// 新建联系人
const showAddContact = ref(false);
const addName = ref('');
const addPhone = ref('');
const addEmail = ref('');
const addError = ref('');

// 拨号盘
const dialInput = ref('');
const dialError = ref('');

// 通话记录
const confirmClear = ref(false);

// 联系人详情
const contactNoteDraft = ref('');
const confirmRemoveContact = ref(false);

// 通话中
const callNoteDraft = ref('');
const callEmotionDraft = ref('');

// 1.1.0 · 通话 AI 对白（外部 AI 生成）：接通自动第一句 + 通话中输入生成回复
const callAiLoading = ref(false);
const callAiError = ref('');
/** 已自动生成过第一句的通话 id（一通电话只自动要一次问候语）。 */
const callGreetingRequestedIds = ref<string[]>([]);
let callAiAlive = true;

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let ticker: ReturnType<typeof setInterval> | null = null;

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
    toastTimer = null;
  }, 2200);
}

function readState(): PhoneState {
  if (!phoneStore.state) return createInitialPhoneState();
  return normalizePhoneState(getModuleState<unknown>(phoneStore.state, 'phone', undefined));
}

function commit(transform: (state: PhoneState) => PhoneState): void {
  if (!phoneStore.state) return;
  const current = readState();
  const next = transform(current);
  setModuleState(phoneStore.state, 'phone', next);
  scheduleSave();
}

const contacts = computed(() => model.value.contacts);
const filteredContacts = computed(() => searchPhoneContacts(contacts.value, query.value));
const selectedContact = computed<PhoneContactRow | null>(() => {
  if (!selectedContactId.value) return null;
  return contacts.value.find(row => row.id === selectedContactId.value) ?? null;
});
const contactDialogues = computed(() => {
  const contact = selectedContact.value;
  if (!contact) return [];
  return model.value.dialogues.filter(dialogue =>
    dialogue.name === contact.name || dialogue.name === contact.displayName || (contact.nickname && dialogue.name === contact.nickname),
  );
});
const headerTitle = computed(() => {
  if (screen.value === 'contact') return selectedContact.value?.displayName || '联系人';
  if (screen.value === 'callDetail') return '通话详情';
  return '电话';
});
const activeCall = computed(() => model.value.activeCall);
const callElapsed = computed(() => callElapsedSeconds(activeCall.value, nowTick.value));
const latestCallDialogue = computed(() => {
  const call = activeCall.value;
  if (!call) return null;
  return findDialogueFor(model.value, call.contactName, call.number);
});
/** 当前通话要播放的对白正文（AI call 对白块里的 content）。 */
const callDialogueText = computed(() => latestCallDialogue.value?.content ?? '');
/** 逐行时间线；对白变化时重建。 */
const callTimeline = computed<CallLineTimelineItem[]>(() => buildCallLineTimeline(callDialogueText.value));
/** 已经过去多久（相对本轮对白开始播放）。 */
const callDialogueElapsed = computed(() => {
  const start = dialogueStartedAt.value;
  if (!start) return 0;
  return Math.max(0, nowTick.value - start);
});
const callVisibleLines = computed<string[]>(() => {
  const timeline = callTimeline.value;
  if (timeline.length === 0) return [];
  const elapsed = callDialogueElapsed.value;
  return timeline.filter(item => elapsed + 0.5 >= item.at).map(item => item.text);
});
/** 对白还在逐行出现（用于显示「对方正在说话…」）。 */
const callDialoguePlaying = computed(() => {
  const timeline = callTimeline.value;
  if (timeline.length === 0) return false;
  return callLineRemainingMs(timeline, callDialogueElapsed.value) > 0;
});
const userDisplayName = computed(() => resolvePhoneUserDisplayName(phoneStore.state?.profile?.user));
/** 通话记录详情对应的 AI 对白（按联系人姓名 / 号码匹配）。 */
const detailDialogue = computed<CallDialogue | null>(() => {
  const record = detailRecord.value;
  if (!record) return null;
  return findDialogueFor(model.value, record.contactName, record.number);
});
const dialMatchedContact = computed<PhoneContactRow | null>(() => {
  const target = resolveDialTarget(contacts.value, dialInput.value);
  if (!target || !target.contactId) return null;
  return contacts.value.find(row => row.id === target.contactId) ?? null;
});

function avatarKey(row: PhoneContactRow): string {
  return `contact:${row.key}`;
}

function historyTint(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  return HISTORY_TINTS[hash % HISTORY_TINTS.length]!;
}

function historyInitial(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : '?';
}

function markBroken(key: string): void {
  if (broken.value[key]) return;
  broken.value = { ...broken.value, [key]: true };
}

function switchTab(tab: Tab): void {
  screen.value = tab;
  confirmClear.value = false;
  showAddContact.value = false;
  addError.value = '';
  dialError.value = '';
}

function onBack(): void {
  if (screen.value === 'call') return; // 通话界面自己处理挂断
  if (screen.value === 'callDetail') {
    detailRecord.value = null;
    screen.value = 'history';
    return;
  }
  if (showSayModal.value) {
    showSayModal.value = false;
    sayError.value = '';
    return;
  }
  if (screen.value === 'contact') {
    screen.value = 'contacts';
    selectedContactId.value = null;
    confirmRemoveContact.value = false;
    return;
  }
  if (showAddContact.value) {
    showAddContact.value = false;
    addError.value = '';
    return;
  }
  if (confirmClear.value) {
    confirmClear.value = false;
    return;
  }
  goHome();
}

function toggleAddContact(): void {
  showAddContact.value = !showAddContact.value;
  addError.value = '';
  if (showAddContact.value) {
    addName.value = '';
    addPhone.value = '';
    addEmail.value = '';
  }
}

function submitAddContact(): void {
  const result = addPhoneContact(readState(), {
    name: addName.value,
    phone: addPhone.value,
    email: addEmail.value,
  }, Date.now());
  if (result.error) {
    addError.value = result.error;
    return;
  }
  commit(() => result.state);
  showAddContact.value = false;
  addError.value = '';
  addName.value = '';
  addPhone.value = '';
  addEmail.value = '';
  showToast('联系人已添加');
}

function openContact(row: PhoneContactRow): void {
  selectedContactId.value = row.id;
  contactNoteDraft.value = row.note;
  confirmRemoveContact.value = false;
  screen.value = 'contact';
}

function toggleFavoriteRow(row: PhoneContactRow): void {
  const was = row.favorite;
  commit(state => togglePhoneFavorite(state, row.id));
  showToast(was ? '已取消收藏' : '已收藏联系人');
}

function toggleFavoriteSelected(): void {
  const row = selectedContact.value;
  if (!row) return;
  toggleFavoriteRow(row);
}

function saveContactNote(): void {
  const row = selectedContact.value;
  if (!row) return;
  const body = contactNoteDraft.value.trim();
  commit(state => setPhoneContactNote(state, row.id, body));
  contactNoteDraft.value = body;
  showToast(body ? '备注已保存' : '已清除备注');
}

function removeSelectedContact(): void {
  const row = selectedContact.value;
  if (!row || row.source === 'card') return;
  commit(state => removePhoneContact(state, row.id));
  selectedContactId.value = null;
  confirmRemoveContact.value = false;
  screen.value = 'contacts';
  showToast('联系人已删除');
}

function callContact(row: PhoneContactRow): void {
  startCall(contactTarget(row));
}

function startCall(target: ReturnType<typeof contactTarget>): void {
  if (!phoneStore.state) return;
  if (readState().activeCall) {
    screen.value = 'call';
    return;
  }
  callNoteDraft.value = '';
  callEmotionDraft.value = '';
  broken.value = { ...broken.value, 'call:avatar': false };
  commit(state => startPhoneCall(state, target, Date.now()));
  nowTick.value = Date.now();
  screen.value = 'call';
}

// ---- 拨号盘 ----
function pressKey(key: string): void {
  if (dialInput.value.length >= 32) return;
  dialInput.value = `${dialInput.value}${key}`;
  dialError.value = '';
}

function backspaceKey(): void {
  dialInput.value = dialInput.value.slice(0, -1);
  dialError.value = '';
}

function clearDial(): void {
  dialInput.value = '';
  dialError.value = '';
}

function dialNumber(): void {
  const target = resolveDialTarget(contacts.value, dialInput.value);
  if (!target) {
    dialError.value = '请输入号码或联系人姓名';
    return;
  }
  dialError.value = '';
  startCall(target);
}

// ---- 通话中 ----
function tickCall(): void {
  const now = Date.now();
  nowTick.value = now;
  if (!phoneStore.state) return;
  const current = readState();
  if (!current.activeCall || current.activeCall.phase !== 'dialing') return;
  const advanced = advancePhoneCall(current, now);
  if (advanced.activeCall && advanced.activeCall.phase === 'connected') {
    commit(() => advanced);
    // 接通：自动生成第一句 AI 通话对白（旧版「发起语音通话」语义）。
    void requestCallGreeting();
  }
}

/** 对白内容变化 → 重新开始逐行播放（旧版 watch(callData.content) 重置）。 */
function restartDialoguePlayback(): void {
  dialogueStartedAt.value = Date.now();
  nowTick.value = dialogueStartedAt.value;
}

/** 复制文本到剪贴板（失败返回 false，由调用方提示手动复制）；不联网。 */
async function copyText(value: string): Promise<boolean> {
  if (!value.trim()) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 剪贴板被拒（非用户手势 / 无权限）时走失败提示。
  }
  return false;
}

// ---- 通话中「请讲话」（旧版麦克风弹窗；这里只产出提示词，不录音、不联网） ----
function openSayModal(): void {
  if (!activeCall.value) return;
  sayDraft.value = '';
  sayError.value = '';
  showSayModal.value = true;
}

function closeSayModal(): void {
  showSayModal.value = false;
  sayError.value = '';
}

function submitSay(): void {
  const call = activeCall.value;
  if (!call) return;
  const line = sayDraft.value.trim();
  if (!line) {
    sayError.value = '请先输入你想说的话';
    return;
  }
  commit(state => sayInCall(state, line, Date.now()));
  showSayModal.value = false;
  sayError.value = '';
  sayDraft.value = '';
  showToast('已记下你这句话；等 AI 的 call 对白块回来会接着播');
}

/** 复制「通话中我说了…」的提示词给主 AI（用户自己粘贴发送）。 */
async function copyReplyPrompt(): Promise<void> {
  const call = activeCall.value;
  if (!call) return;
  const said = (call.saidLines ?? []).slice(-1)[0] ?? sayDraft.value.trim();
  if (!said) {
    showToast('先说一句话，再复制提示词');
    return;
  }
  const ok = await copyText(buildCallReplyPrompt(call.contactName, said, userDisplayName.value));
  showToast(ok ? '已复制提示词，粘到酒馆输入栏发给主 AI' : '复制失败，请手动复制提示词');
}

/** 复制「拨通电话」的提示词（通话开始时用；不自动发送）。 */
async function copyDialPrompt(name: string): Promise<void> {
  const ok = await copyText(buildDialPrompt(name, userDisplayName.value));
  showToast(ok ? '已复制通话提示词，粘到酒馆输入栏发给主 AI' : '复制失败，请手动复制提示词');
}

/** 手动结束「等待对方回复」（AI 没回应 / 想继续说话时）。 */
function cancelWaitingReply(): void {
  if (!activeCall.value) return;
  commit(state => clearCallWaitingReply(state, Date.now()));
  showToast('已取消等待，可以继续说');
}

// ---- 1.1.0 · 通话 AI 对白：接通自动第一句 + 通话中我说一句 → AI 回一段 ----

/** 接通后自动生成第一句（loading「对方正在说话…」；失败显示可读错误，不阻断挂断）。 */
async function requestCallGreeting(): Promise<void> {
  const call = activeCall.value;
  if (!call || call.phase !== 'connected') return;
  if (callGreetingRequestedIds.value.includes(call.id)) return;
  callGreetingRequestedIds.value = [...callGreetingRequestedIds.value, call.id];
  if (latestCallDialogue.value) return; // 已有 AI 对白（重复进入通话）不重复要
  callAiLoading.value = true;
  callAiError.value = '';
  try {
    const result = await generateCallGreeting(call.contactName);
    if (!callAiAlive || !activeCall.value) return;
    if (result.ok) {
      if (result.applied) {
        callAiError.value = '';
        // generateCallReply 内部已写库；这里强制重播：对白 id 变化会触发 watch。
        dialoguePlayedId.value = '';
      }
    } else {
      callAiError.value = result.error ?? '生成失败，请稍后再试。';
    }
  } catch (error) {
    if (callAiAlive) {
      callAiError.value = `生成失败：${error instanceof Error && error.message ? error.message : String(error)}`;
    }
  } finally {
    if (callAiAlive) callAiLoading.value = false;
  }
}

/** 通话中输入框发送：把我的话记进 saidLines（旧版「请讲话」）→ AI 生成对方回复。 */
async function submitCallAiLine(): Promise<void> {
  const call = activeCall.value;
  if (!call || callAiLoading.value) return;
  const line = callAiDraft.value.trim();
  if (!line) {
    callAiError.value = '请先输入你想说的话';
    return;
  }
  callAiLoading.value = true;
  callAiError.value = '';
  commit(state => sayInCall(state, line, Date.now()));
  callAiDraft.value = '';
  try {
    const result = await generateCallReply(call.contactName, line);
    if (!callAiAlive) return;
    if (result.ok) {
      // 成功：ingest 写了对白（waitingReply 会被 attach 清掉）；强制重播。
      callAiError.value = '';
      dialoguePlayedId.value = '';
      commit(state => clearCallWaitingReply(state, Date.now()));
    } else {
      callAiError.value = result.error ?? '生成失败，请稍后再试。';
    }
  } catch (error) {
    if (callAiAlive) {
      callAiError.value = `生成失败：${error instanceof Error && error.message ? error.message : String(error)}`;
    }
  } finally {
    if (callAiAlive) callAiLoading.value = false;
  }
}

/** 未配置外部 API 时输入框旁的固定提示（不阻断本地挂断）。 */
const callAiConfigured = computed(() => isExternalAiConfigured('voiceCall'));

function onMute(): void {
  if (!activeCall.value) return;
  commit(state => toggleCallMute(state, Date.now()));
}

function onSpeaker(): void {
  if (!activeCall.value) return;
  commit(state => toggleCallSpeaker(state, Date.now()));
}

function onCallNoteInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value.slice(0, 200);
  callNoteDraft.value = value;
  if (!activeCall.value) return;
  commit(state => setCallNote(state, value));
}

function onCallEmotionInput(event: Event): void {
  const value = (event.target as HTMLInputElement).value.slice(0, 40);
  callEmotionDraft.value = value;
  if (!activeCall.value) return;
  commit(state => setCallEmotion(state, value));
}

function quickEmotion(emotion: string): void {
  callEmotionDraft.value = emotion;
  if (!activeCall.value) return;
  commit(state => setCallEmotion(state, emotion));
}

function handleHangup(): void {
  const call = activeCall.value;
  if (!call) {
    screen.value = 'history';
    return;
  }
  const now = Date.now();
  const wasConnected = call.phase === 'connected' && call.connectedAt !== null;
  const duration = wasConnected ? Math.max(0, Math.floor((now - (call.connectedAt ?? now)) / 1000)) : 0;
  // 通话对白失败提示不阻断挂断：挂断即清空。
  callAiLoading.value = false;
  callAiError.value = '';
  callAiDraft.value = '';
  commit(state => endPhoneCall(state, now));
  callNoteDraft.value = '';
  callEmotionDraft.value = '';
  confirmClear.value = false;
  screen.value = 'history';
  showToast(wasConnected ? `通话已结束 · ${formatCallDuration(duration)}，已写入通话记录` : '已取消拨号，已记录为未接通');
}

// ---- 通话记录 ----
function deleteHistory(recordId: string): void {
  commit(state => deletePhoneCallRecord(state, recordId, Date.now()));
  if (detailRecord.value && detailRecord.value.id === recordId) {
    detailRecord.value = null;
    screen.value = 'history';
  }
  showToast('已删除一条通话记录');
}

/** 点一条通话记录 → 详情页（含 AI 对白回放、再拨、删除）。 */
function openRecordDetail(record: CallRecord): void {
  detailRecord.value = record;
  screen.value = 'callDetail';
}

function closeRecordDetail(): void {
  detailRecord.value = null;
  screen.value = 'history';
}

/** 从详情页回拨同一个联系人 / 号码。 */
function redialFromDetail(): void {
  const record = detailRecord.value;
  if (!record) return;
  const matched = contacts.value.find(row =>
    (record.contactId && row.id === record.contactId)
    || (row.name && row.name === record.contactName)
    || (row.displayName && row.displayName === record.contactName),
  );
  const target = matched
    ? contactTarget(matched)
    : {
      contactId: record.contactId || null,
      name: record.contactName,
      number: record.number,
      avatar: '',
      initial: historyInitial(record.contactName),
      tint: historyTint(record.contactName),
    };
  detailRecord.value = null;
  startCall(target);
}

function askClearHistory(): void {
  confirmClear.value = true;
}

function cancelClear(): void {
  confirmClear.value = false;
}

function confirmClearHistory(): void {
  commit(state => clearPhoneHistory(state, Date.now()));
  confirmClear.value = false;
  showToast('已清空通话记录');
}

watch(
  () => activeCall.value?.id ?? null,
  (next, previous) => {
    if (next) {
      if (screen.value !== 'call') screen.value = 'call';
      const call = activeCall.value;
      if (call) {
        callNoteDraft.value = call.note;
        callEmotionDraft.value = call.emotion;
      }
    } else if (previous) {
      if (screen.value === 'call') screen.value = 'history';
      callNoteDraft.value = '';
      callEmotionDraft.value = '';
      showSayModal.value = false;
      sayDraft.value = '';
      sayError.value = '';
      callAiDraft.value = '';
      callAiLoading.value = false;
      callAiError.value = '';
      dialogueStartedAt.value = 0;
      dialoguePlayedId.value = '';
    }
  },
);

// 通话里的 AI 对白换了一条（新 call 块 / 重新生成）→ 从头逐行重播（旧版 watch(callData.content)）。
watch(
  () => latestCallDialogue.value?.id ?? '',
  next => {
    if (!next || !activeCall.value) {
      dialogueStartedAt.value = 0;
      dialoguePlayedId.value = '';
      return;
    }
    if (dialoguePlayedId.value === next && dialogueStartedAt.value > 0) return;
    dialoguePlayedId.value = next;
    restartDialoguePlayback();
  },
  { immediate: true },
);

watch(selectedContact, next => {
  if (screen.value === 'contact' && !next) {
    screen.value = 'contacts';
    selectedContactId.value = null;
  }
});

watch(
  () => phoneStore.state,
  () => {
    query.value = '';
    showAddContact.value = false;
    confirmClear.value = false;
    confirmRemoveContact.value = false;
    broken.value = {};
    dialInput.value = '';
    dialError.value = '';
    addError.value = '';
    const call = readState().activeCall;
    if (call) {
      screen.value = 'call';
      callNoteDraft.value = call.note;
      callEmotionDraft.value = call.emotion;
    } else {
      screen.value = 'contacts';
      selectedContactId.value = null;
    }
  },
);

onMounted(() => {
  callAiAlive = true;
  if (phoneStore.state && getModuleState<unknown>(phoneStore.state, 'phone', undefined) === undefined) {
    setModuleState(phoneStore.state, 'phone', createInitialPhoneState());
    scheduleSave();
  }
  ticker = setInterval(tickCall, 250);
  tickCall();
  const call = readState().activeCall;
  if (call) {
    screen.value = 'call';
    callNoteDraft.value = call.note;
    callEmotionDraft.value = call.emotion;
    // 已持久化的通话重新打开（已在 connected）：也补一次自动问候（幂等，按 call.id 去重）。
    if (call.phase === 'connected') void requestCallGreeting();
  }
});

onBeforeUnmount(() => {
  callAiAlive = false;
  if (ticker) {
    clearInterval(ticker);
    ticker = null;
  }
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
});
</script>

<template>
  <div class="sp-phone" :class="{ 'sp-phone--call': screen === 'call' }" data-sp-test="phone-app">
    <template v-if="screen !== 'call'">
      <header class="phone-header">
        <button
          type="button"
          class="phone-head-btn phone-head-back"
          data-sp-test="phone-back"
          :aria-label="screen === 'contact' ? '返回联系人' : screen === 'callDetail' ? '返回通话记录' : '返回首页'"
          title="返回"
          @click="onBack"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
        </button>
        <h1 class="phone-title" data-sp-test="phone-title">{{ headerTitle }}</h1>
        <button
          v-if="screen === 'contacts'"
          type="button"
          class="phone-head-btn phone-head-add"
          data-sp-test="phone-contact-add-toggle"
          :aria-label="showAddContact ? '收起新建联系人表单' : '新建联系人'"
          :aria-pressed="showAddContact"
          title="新建联系人"
          @click="toggleAddContact"
        >{{ showAddContact ? '✕' : '＋' }}</button>
        <span v-else class="phone-head-placeholder" aria-hidden="true"></span>
      </header>

      <nav
        v-if="screen === 'contacts' || screen === 'history' || screen === 'dial'"
        class="phone-tabs"
        role="tablist"
        aria-label="电话功能"
      >
        <button
          type="button"
          role="tab"
          class="phone-tab"
          :class="{ active: screen === 'contacts' }"
          :aria-selected="screen === 'contacts'"
          data-sp-test="phone-tab-contacts"
          @click="switchTab('contacts')"
        >联系人 <span class="tab-count">{{ model.totalContacts }}</span></button>
        <button
          type="button"
          role="tab"
          class="phone-tab"
          :class="{ active: screen === 'history' }"
          :aria-selected="screen === 'history'"
          data-sp-test="phone-tab-history"
          @click="switchTab('history')"
        >通话记录 <span class="tab-count">{{ model.totalHistory }}</span></button>
        <button
          type="button"
          role="tab"
          class="phone-tab"
          :class="{ active: screen === 'dial' }"
          :aria-selected="screen === 'dial'"
          data-sp-test="phone-tab-dial"
          @click="switchTab('dial')"
        >拨号</button>
      </nav>

      <div class="phone-body" data-sp-test="phone-body" :data-screen="screen">
        <!-- 联系人 -->
        <template v-if="screen === 'contacts'">
          <section v-if="showAddContact" class="add-card" data-sp-test="phone-add-form" aria-label="新建联系人">
            <div class="add-head">
              <strong>新建联系人</strong>
              <small>仅保存在本地角色卡</small>
            </div>
            <label class="field">
              <span>姓名</span>
              <input v-model="addName" class="field-input" type="text" data-sp-test="phone-new-name" placeholder="例如：新同学" maxlength="24" autocomplete="off" />
            </label>
            <div class="field-row">
              <label class="field">
                <span>号码</span>
                <input v-model="addPhone" class="field-input" type="tel" data-sp-test="phone-new-phone" placeholder="可选" maxlength="24" autocomplete="off" />
              </label>
              <label class="field">
                <span>邮箱</span>
                <input v-model="addEmail" class="field-input" type="email" data-sp-test="phone-new-email" placeholder="可选" maxlength="60" autocomplete="off" />
              </label>
            </div>
            <div v-if="addError" class="form-error" role="alert" data-sp-test="phone-new-error">{{ addError }}</div>
            <div class="add-actions">
              <button type="button" class="btn btn-ghost" data-sp-test="phone-new-cancel" @click="toggleAddContact">取消</button>
              <button type="button" class="btn btn-primary" data-sp-test="phone-new-save" @click="submitAddContact">保存联系人</button>
            </div>
          </section>

          <div class="search-box">
            <span class="search-icon" aria-hidden="true">🔍</span>
            <input
              v-model="query"
              class="search-input"
              type="search"
              data-sp-test="phone-search"
              aria-label="搜索联系人"
              placeholder="搜索联系人：姓名 / 昵称 / 邮箱"
              autocomplete="off"
            />
            <button
              v-if="query"
              type="button"
              class="search-clear"
              data-sp-test="phone-search-clear"
              aria-label="清空搜索"
              @click="query = ''"
            >✕</button>
          </div>

          <div v-if="filteredContacts.length > 0" class="contact-list" data-sp-test="phone-contact-list">
            <div
              v-for="(row, index) in filteredContacts"
              :key="row.key"
              class="contact-row"
              :data-contact-id="row.id"
              :data-source="row.source"
            >
              <button
                type="button"
                class="contact-main"
                :data-sp-test="`phone-contact-row-${index}`"
                :aria-label="`查看 ${row.displayName} 的联系人详情`"
                @click="openContact(row)"
              >
                <span class="avatar">
                  <img
                    v-if="row.avatar && !broken[avatarKey(row)]"
                    :src="row.avatar"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                    @error="markBroken(avatarKey(row))"
                  />
                  <span v-else class="avatar-initial">{{ row.initial }}</span>
                </span>
                <span class="contact-info">
                  <span class="contact-name-line">
                    <strong>{{ row.displayName }}</strong>
                    <em v-if="row.source !== 'card'" class="source-tag">{{ row.sourceLabel }}</em>
                    <em v-if="row.favorite" class="fav-mark" aria-label="已收藏">★</em>
                  </span>
                  <span v-if="row.meta" class="contact-meta">{{ row.meta }}</span>
                  <span v-else-if="row.roleLabel" class="contact-meta">角色码 {{ row.roleLabel }}</span>
                  <span v-else class="contact-meta contact-meta--muted">未填写昵称 / 邮箱</span>
                </span>
              </button>
              <button
                type="button"
                class="row-action fav-btn"
                :class="{ on: row.favorite }"
                :data-sp-test="`phone-favorite-${index}`"
                :aria-label="row.favorite ? `取消收藏 ${row.displayName}` : `收藏 ${row.displayName}`"
                :aria-pressed="row.favorite"
                :title="row.favorite ? '取消收藏' : '收藏'"
                @click="toggleFavoriteRow(row)"
              >{{ row.favorite ? '★' : '☆' }}</button>
              <button
                type="button"
                class="row-action call-btn"
                :data-sp-test="`phone-call-${index}`"
                :aria-label="`拨打 ${row.displayName}（本地模拟通话）`"
                title="拨打（本地模拟）"
                @click="callContact(row)"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 3.2c.5-.3 1.2-.2 1.6.3l2.2 2.9c.4.5.4 1.2 0 1.7L9.2 9.6c.8 1.8 2.3 3.3 4.1 4.1l1.5-1.2c.5-.4 1.2-.4 1.7 0l2.9 2.2c.5.4.6 1.1.3 1.6l-1.2 2c-.4.7-1.2 1-2 .8-4.4-1-8.1-4.7-9.1-9.1-.2-.8.1-1.6.8-2l2.4-1.8z" /></svg>
              </button>
            </div>
          </div>

          <div v-else-if="query.trim()" class="empty-card" data-sp-test="phone-contacts-empty">
            <span class="empty-icon" aria-hidden="true">🔎</span>
            <div class="empty-title">没有找到匹配的联系人</div>
            <small>试试姓名、昵称或邮箱的其他关键词。</small>
            <button type="button" class="btn btn-ghost empty-btn" data-sp-test="phone-search-empty-clear" @click="query = ''">清空搜索</button>
          </div>

          <div v-else class="empty-card" data-sp-test="phone-contacts-empty">
            <span class="empty-icon" aria-hidden="true">📞</span>
            <div class="empty-title">暂无联系人</div>
            <small>这张角色卡还没有联系人，可以点右上角「＋」新建，或等待 AI 写入联系人。</small>
            <button type="button" class="btn btn-primary empty-btn" data-sp-test="phone-empty-add" @click="toggleAddContact">＋ 新建联系人</button>
          </div>

          <template v-if="!query.trim()">
            <div class="section-head">
              <span>群聊</span>
              <small>{{ model.groups.length }} 个</small>
            </div>
            <div v-if="model.groups.length > 0" class="group-list" data-sp-test="phone-group-list">
              <article v-for="group in model.groups" :key="group.key" class="group-card">
                <div class="group-top">
                  <span class="group-avatar" :style="{ background: group.tint }">{{ group.initial }}</span>
                  <div class="group-info">
                    <div class="group-name">{{ group.name }}</div>
                    <div v-if="group.description" class="group-desc">{{ group.description }}</div>
                  </div>
                  <span class="group-tag">群聊</span>
                </div>
                <div v-if="group.members.length > 0" class="group-members">
                  <span class="group-members-label">成员</span>{{ group.members.join('、') }}
                </div>
              </article>
            </div>
            <p v-else class="muted-line">暂无群聊</p>
          </template>

          <p class="foot-note">
            「拨打」是本地模拟通话，不会真实拨出、不联网；收藏、备注与通话记录保存在角色卡里。
          </p>
        </template>

        <!-- 通话记录 -->
        <template v-else-if="screen === 'history'">
          <div v-if="model.history.length > 0" class="history-tools">
            <span class="history-count">共 {{ model.history.length }} 条 · 最新在前</span>
            <button type="button" class="text-btn danger" data-sp-test="phone-history-clear" @click="askClearHistory">清空记录</button>
          </div>

          <div v-if="confirmClear && model.history.length > 0" class="confirm-bar" data-sp-test="phone-history-clear-confirm-bar">
            <span class="confirm-text">确认清空全部 {{ model.history.length }} 条通话记录？</span>
            <div class="confirm-actions">
              <button type="button" class="btn btn-ghost" data-sp-test="phone-history-clear-cancel" @click="cancelClear">取消</button>
              <button type="button" class="btn btn-danger" data-sp-test="phone-history-clear-confirm" @click="confirmClearHistory">确认清空</button>
            </div>
          </div>

          <div v-if="model.history.length > 0" class="history-list" data-sp-test="phone-history-list">
            <article
              v-for="(record, index) in model.history"
              :key="record.id"
              class="history-row"
              :data-sp-test="`phone-history-item-${index}`"
              :data-record-id="record.id"
              :data-record-status="record.status"
            >
              <button
                type="button"
                class="history-open"
                :data-sp-test="`phone-history-open-${index}`"
                :aria-label="`查看与 ${record.contactName} 的通话详情`"
                @click="openRecordDetail(record)"
              >
                <span class="history-avatar" :style="{ background: historyTint(record.contactName) }">{{ historyInitial(record.contactName) }}</span>
                <div class="history-main">
                  <div class="history-top">
                    <strong class="history-name">{{ record.contactName }}</strong>
                    <span class="status-pill" :class="`status-${record.status}`">{{ callStatusLabel(record.status) }}</span>
                    <span class="history-dir" :class="`dir-${record.direction}`" :title="callDirectionLabel(record.direction)">
                      {{ callDirectionGlyph(record.direction) }} {{ callDirectionLabel(record.direction) }}
                    </span>
                  </div>
                  <div class="history-meta">
                    <span>{{ formatCallDateTime(record.startedAt) }}</span>
                    <span class="meta-dot" aria-hidden="true">·</span>
                    <span>时长 {{ formatCallRecordDuration(record) }}</span>
                    <template v-if="record.number">
                      <span class="meta-dot" aria-hidden="true">·</span>
                      <span class="history-number">{{ record.number }}</span>
                    </template>
                  </div>
                  <div v-if="record.note || record.emotion" class="history-extra">
                    <span v-if="record.emotion" class="emotion-chip">{{ record.emotion }}</span>
                    <span v-if="record.note" class="history-note">📝 {{ record.note }}</span>
                  </div>
                </div>
              </button>
              <button
                type="button"
                class="history-delete"
                :data-sp-test="`phone-history-delete-${index}`"
                :aria-label="`删除与 ${record.contactName} 的通话记录`"
                title="删除这条记录"
                @click="deleteHistory(record.id)"
              >✕</button>
            </article>
          </div>

          <div v-else class="empty-card" data-sp-test="phone-history-empty">
            <span class="empty-icon" aria-hidden="true">🕘</span>
            <div class="empty-title">暂无通话记录</div>
            <small>在「联系人」里点蓝色拨号按钮，或在「拨号」输入号码开始本地模拟通话；挂断后记录会出现在这里。</small>
          </div>

          <template v-if="model.dialogues.length > 0">
            <div class="section-head section-head--dialogues">
              <span>AI 通话对白</span>
              <small>{{ model.dialogues.length }} 条</small>
            </div>
            <div class="dialogue-list" data-sp-test="phone-dialogues">
              <article
                v-for="(dialogue, index) in model.dialogues.slice(0, 12)"
                :key="dialogue.id"
                class="dialogue-card"
                :data-sp-test="`phone-dialogue-${index}`"
              >
                <div class="dialogue-head">
                  <strong>{{ dialogue.name }}</strong>
                  <small>{{ formatCallDateTime(dialogue.timestamp) }}</small>
                </div>
                <p v-if="dialogue.content" class="dialogue-content">{{ dialogue.content }}</p>
                <p v-if="dialogue.thought" class="dialogue-thought">内心：{{ dialogue.thought }}</p>
              </article>
            </div>
            <p class="foot-note">
              来自 AI 的 &lt;phone_module type="call"&gt; 对白，只在本地展示；不会生成真实拨出的通话记录。
            </p>
          </template>
        </template>

        <!-- 通话记录详情（点一条记录进入；含 AI 对白回放 / 再拨 / 删除） -->
        <template v-else-if="screen === 'callDetail' && detailRecord">
          <section class="detail-hero">
            <span class="avatar avatar--hero">
              <span class="avatar-initial avatar-initial--hero">{{ historyInitial(detailRecord.contactName) }}</span>
            </span>
            <div class="detail-identity">
              <div class="detail-name-line">
                <h2 data-sp-test="phone-call-detail-name">{{ detailRecord.contactName }}</h2>
                <em class="source-tag">{{ detailRecord.source === 'ai' ? 'AI 记录' : '本地记录' }}</em>
              </div>
              <div class="detail-tags">
                <span class="status-pill" :class="`status-${detailRecord.status}`">{{ callStatusLabel(detailRecord.status) }}</span>
                <span class="history-dir" :class="`dir-${detailRecord.direction}`">
                  {{ callDirectionGlyph(detailRecord.direction) }} {{ callDirectionLabel(detailRecord.direction) }}
                </span>
              </div>
            </div>
          </section>

          <div class="detail-actions">
            <button type="button" class="btn btn-primary detail-call" data-sp-test="phone-call-detail-redial" @click="redialFromDetail">
              再拨一次（本地模拟）
            </button>
            <button type="button" class="btn btn-ghost" data-sp-test="phone-call-detail-back" @click="closeRecordDetail">返回记录</button>
          </div>

          <section class="detail-card">
            <h3 class="card-title">通话信息</h3>
            <dl class="info-list">
              <div class="info-row"><dt>时间</dt><dd data-sp-test="phone-call-detail-time">{{ formatCallDateTime(detailRecord.startedAt) }}</dd></div>
              <div class="info-row"><dt>时长</dt><dd data-sp-test="phone-call-detail-duration">{{ formatCallRecordDuration(detailRecord) }}</dd></div>
              <div class="info-row"><dt>号码</dt><dd>{{ detailRecord.number || '未登记号码' }}</dd></div>
              <div class="info-row"><dt>情绪</dt><dd>{{ detailRecord.emotion || '未记录' }}</dd></div>
            </dl>
            <div v-if="detailRecord.note" class="saved-note" data-sp-test="phone-call-detail-note">📝 {{ detailRecord.note }}</div>
          </section>

          <section v-if="detailDialogue" class="detail-card" data-sp-test="phone-call-detail-dialogue">
            <h3 class="card-title">AI 通话对白回放</h3>
            <div class="dialogue-head">
              <strong>{{ detailDialogue.name }}</strong>
              <small>{{ formatCallDateTime(detailDialogue.timestamp) }}</small>
            </div>
            <p v-if="detailDialogue.content" class="dialogue-content">{{ detailDialogue.content }}</p>
            <p v-if="detailDialogue.thought" class="dialogue-thought">内心：{{ detailDialogue.thought }}</p>
          </section>
          <p v-else class="foot-note" data-sp-test="phone-call-detail-no-dialogue">
            这条记录还没有对应的 AI 通话对白（AI 只写 &lt;phone_module type="call"&gt; 的 calls 记录时不会自动生成对白）。
          </p>

          <div class="remove-zone">
            <button type="button" class="text-btn danger" data-sp-test="phone-call-detail-delete" @click="deleteHistory(detailRecord.id)">删除这条记录</button>
          </div>
          <p class="foot-note">通话记录只保存在本地角色卡；「再拨一次」仍是本地模拟，不会真实拨号。</p>
        </template>

        <!-- 拨号盘 -->
        <template v-else-if="screen === 'dial'">
          <section class="dial-card">
            <div class="dial-display">
              <input
                v-model="dialInput"
                class="dial-input"
                type="tel"
                inputmode="tel"
                data-sp-test="phone-dial-input"
                aria-label="要拨打的号码或联系人姓名"
                placeholder="输入号码或联系人姓名"
                maxlength="32"
                autocomplete="off"
                @input="dialError = ''"
              />
              <button
                v-if="dialInput"
                type="button"
                class="dial-clear"
                data-sp-test="phone-dial-clear"
                aria-label="清空输入"
                @click="clearDial"
              >✕</button>
            </div>
            <div class="dial-preview" data-sp-test="phone-dial-preview">
              <template v-if="dialMatchedContact">
                将拨打联系人：<strong>{{ dialMatchedContact.displayName }}</strong><span v-if="dialMatchedContact.meta">（{{ dialMatchedContact.meta }}）</span>
              </template>
              <template v-else-if="dialInput.trim()">
                将拨打临时号码：<strong>{{ dialInput.trim() }}</strong>（不会自动保存为联系人）
              </template>
              <template v-else>
                输入号码，或输入联系人姓名 / 昵称 / 邮箱；也可以直接点下方按键。
              </template>
            </div>
          </section>

          <div class="keypad" data-sp-test="phone-keypad" role="group" aria-label="拨号键盘">
            <button
              v-for="key in KEYS"
              :key="key"
              type="button"
              class="key"
              :data-sp-test="`phone-key-${key}`"
              :aria-label="`按键 ${key}`"
              @click="pressKey(key)"
            >{{ key }}</button>
            <button type="button" class="key key-fn" data-sp-test="phone-key-backspace" aria-label="退格" @click="backspaceKey">⌫</button>
          </div>

          <div class="dial-actions">
            <button type="button" class="dial-call-btn" data-sp-test="phone-dial-call" aria-label="拨打（本地模拟通话）" @click="dialNumber">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 3.2c.5-.3 1.2-.2 1.6.3l2.2 2.9c.4.5.4 1.2 0 1.7L9.2 9.6c.8 1.8 2.3 3.3 4.1 4.1l1.5-1.2c.5-.4 1.2-.4 1.7 0l2.9 2.2c.5.4.6 1.1.3 1.6l-1.2 2c-.4.7-1.2 1-2 .8-4.4-1-8.1-4.7-9.1-9.1-.2-.8.1-1.6.8-2l2.4-1.8z" /></svg>
              <span>拨打</span>
            </button>
          </div>
          <div v-if="dialError" class="form-error form-error--center" role="alert" data-sp-test="phone-dial-error">{{ dialError }}</div>

          <p class="foot-note">
            本地模拟通话：不会真实拨号、不联网、不产生话费；拨号中约 2 秒后自动「接通」，挂断后记录写入通话记录。
          </p>
        </template>

        <!-- 联系人详情 -->
        <template v-else-if="screen === 'contact' && selectedContact">
          <section class="detail-hero">
            <span class="avatar avatar--hero">
              <img
                v-if="selectedContact.avatar && !broken[avatarKey(selectedContact)]"
                :src="selectedContact.avatar"
                alt=""
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                @error="markBroken(avatarKey(selectedContact))"
              />
              <span v-else class="avatar-initial avatar-initial--hero">{{ selectedContact.initial }}</span>
            </span>
            <div class="detail-identity">
              <div class="detail-name-line">
                <h2>{{ selectedContact.displayName }}</h2>
                <em v-if="selectedContact.source !== 'card'" class="source-tag">{{ selectedContact.sourceLabel }}</em>
              </div>
              <div v-if="selectedContact.nickname" class="detail-nickname">昵称：{{ selectedContact.nickname }}</div>
              <div class="detail-tags">
                <span v-if="selectedContact.roleLabel" class="role-tag">角色码 {{ selectedContact.roleLabel }}</span>
                <span v-if="selectedContact.favorite" class="fav-tag">★ 已收藏</span>
              </div>
            </div>
          </section>

          <div class="detail-actions">
            <button type="button" class="btn btn-primary detail-call" data-sp-test="phone-contact-call" @click="callContact(selectedContact)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 3.2c.5-.3 1.2-.2 1.6.3l2.2 2.9c.4.5.4 1.2 0 1.7L9.2 9.6c.8 1.8 2.3 3.3 4.1 4.1l1.5-1.2c.5-.4 1.2-.4 1.7 0l2.9 2.2c.5.4.6 1.1.3 1.6l-1.2 2c-.4.7-1.2 1-2 .8-4.4-1-8.1-4.7-9.1-9.1-.2-.8.1-1.6.8-2l2.4-1.8z" /></svg>
              拨打（本地模拟）
            </button>
            <button
              type="button"
              class="btn btn-ghost"
              :class="{ on: selectedContact.favorite }"
              data-sp-test="phone-contact-favorite"
              :aria-pressed="selectedContact.favorite"
              @click="toggleFavoriteSelected"
            >{{ selectedContact.favorite ? '★ 已收藏' : '☆ 收藏' }}</button>
          </div>

          <section class="detail-card">
            <h3 class="card-title">联系方式</h3>
            <dl class="info-list">
              <div class="info-row"><dt>昵称</dt><dd>{{ selectedContact.nickname || '未填写' }}</dd></div>
              <div class="info-row"><dt>邮箱</dt><dd>{{ selectedContact.email || '未填写' }}</dd></div>
              <div class="info-row"><dt>号码</dt><dd>{{ selectedContact.phone || '未登记（本地模拟通话）' }}</dd></div>
              <div class="info-row"><dt>来源</dt><dd>{{ selectedContact.sourceLabel }}</dd></div>
            </dl>
          </section>

          <section class="detail-card">
            <h3 class="card-title">我的备注</h3>
            <div v-if="selectedContact.note" class="saved-note" data-sp-test="phone-contact-note-saved">📝 {{ selectedContact.note }}</div>
            <textarea
              v-model="contactNoteDraft"
              class="note-input"
              data-sp-test="phone-contact-note"
              aria-label="联系人备注"
              placeholder="记录这个人的喜好、约定或最近发生的事…"
              maxlength="500"
              rows="3"
            ></textarea>
            <div class="note-actions">
              <button type="button" class="btn btn-ghost" data-sp-test="phone-contact-note-save" @click="saveContactNote">保存备注</button>
              <span class="note-count">{{ contactNoteDraft.length }}/500</span>
            </div>
          </section>

          <section v-if="contactDialogues.length > 0" class="detail-card" data-sp-test="phone-contact-dialogues">
            <h3 class="card-title">AI 通话对白</h3>
            <article
              v-for="dialogue in contactDialogues.slice(0, 8)"
              :key="dialogue.id"
              class="dialogue-card dialogue-card--compact"
            >
              <div class="dialogue-head">
                <strong>{{ dialogue.name }}</strong>
                <small>{{ formatCallDateTime(dialogue.timestamp) }}</small>
              </div>
              <p v-if="dialogue.content" class="dialogue-content">{{ dialogue.content }}</p>
              <p v-if="dialogue.thought" class="dialogue-thought">内心：{{ dialogue.thought }}</p>
            </article>
          </section>

          <div v-if="selectedContact.source !== 'card'" class="remove-zone">
            <template v-if="!confirmRemoveContact">
              <button type="button" class="text-btn danger" data-sp-test="phone-contact-remove" @click="confirmRemoveContact = true">删除这位联系人</button>
            </template>
            <div v-else class="confirm-bar">
              <span class="confirm-text">确认删除「{{ selectedContact.displayName }}」？其收藏与备注也会清除。</span>
              <div class="confirm-actions">
                <button type="button" class="btn btn-ghost" data-sp-test="phone-contact-remove-cancel" @click="confirmRemoveContact = false">取消</button>
                <button type="button" class="btn btn-danger" data-sp-test="phone-contact-remove-confirm" @click="removeSelectedContact">确认删除</button>
              </div>
            </div>
          </div>
          <p class="foot-note">备注与收藏会随角色卡保存；拨打电话为本地模拟。</p>
        </template>

        <div v-else class="empty-card">
          <span class="empty-icon" aria-hidden="true">📞</span>
          <div class="empty-title">请选择联系人</div>
        </div>
      </div>
    </template>

    <!-- 全屏模拟通话 -->
    <div
      v-else
      class="call-screen"
      :class="{ 'call-screen--connected': activeCall?.phase === 'connected' }"
      data-sp-test="phone-call-screen"
      :data-call-phase="activeCall?.phase ?? 'ending'"
    >
      <div class="call-bg" aria-hidden="true">
        <span class="call-blob call-blob-1"></span>
        <span class="call-blob call-blob-2"></span>
        <span class="call-blob call-blob-3"></span>
      </div>

      <div class="call-top">
        <span class="call-tag" data-sp-test="phone-call-notice">本地模拟通话 · 不会真实拨出</span>
        <div class="call-phase" data-sp-test="phone-call-status">{{ activeCall?.phase === 'connected' ? '通话中' : '正在拨号…' }}</div>
      </div>

      <div class="call-main">
        <div class="call-avatar" :style="{ background: activeCall?.tint || '#5b8fe0' }">
          <img
            v-if="activeCall?.avatar && !broken['call:avatar']"
            :src="activeCall.avatar"
            alt=""
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
            @error="markBroken('call:avatar')"
          />
          <span v-else class="call-initial">{{ activeCall?.initial || '?' }}</span>
        </div>
        <h2 class="call-name" data-sp-test="phone-call-name">{{ activeCall?.contactName }}</h2>
        <div class="call-number">{{ activeCall?.number || (activeCall?.contactId ? '联系人未登记号码' : '临时号码') }}</div>
        <div class="call-timer" data-sp-test="phone-call-timer" aria-live="polite">{{ formatCallTimer(callElapsed) }}</div>
        <div class="call-hint">
          <span class="pulse-dot" aria-hidden="true"></span>
          {{ activeCall?.phase === 'connected' ? '通话进行中，挂断后会写入通话记录' : '等待对方接通…' }}
        </div>

        <div v-if="latestCallDialogue" class="call-dialogue" data-sp-test="phone-call-dialogue" data-call-dialogue-id="latestCallDialogue.id">
          <div class="call-dialogue-label">AI 通话对白 · {{ latestCallDialogue.name }}</div>
          <div class="call-lines" data-sp-test="phone-call-lines" :data-visible-count="callVisibleLines.length">
            <p
              v-for="(line, index) in callVisibleLines"
              :key="`${latestCallDialogue.id}-${index}`"
              class="conversation-line"
              :data-sp-test="`phone-call-line-${index}`"
            >{{ line }}</p>
            <div v-if="callDialoguePlaying" class="call-typing" data-sp-test="phone-call-typing" aria-live="polite">
              <span class="call-typing-dot" aria-hidden="true"></span>
              <span class="call-typing-dot" aria-hidden="true"></span>
              <span class="call-typing-dot" aria-hidden="true"></span>
              <small>对方正在说话…</small>
            </div>
          </div>
          <small v-if="latestCallDialogue.thought" class="call-thought" data-sp-test="phone-call-thought">内心：{{ latestCallDialogue.thought }}</small>
        </div>

        <div v-if="activeCall?.waitingReply" class="call-waiting" data-sp-test="phone-call-waiting" aria-live="polite">
          <span class="waiting-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>对方正在思考…</span>
          <button type="button" class="link-btn" data-sp-test="phone-call-waiting-cancel" @click="cancelWaitingReply">不等了</button>
        </div>

        <div v-if="(activeCall?.saidLines?.length ?? 0) > 0" class="call-said" data-sp-test="phone-call-said">
          <div class="call-said-label">我说过</div>
          <p v-for="(line, index) in activeCall?.saidLines" :key="`said-${index}`" class="call-said-line">「{{ line }}」</p>
        </div>
      </div>

      <div class="call-controls">
        <button
          type="button"
          class="call-toggle"
          :class="{ active: activeCall?.muted }"
          :aria-pressed="activeCall?.muted"
          data-sp-test="phone-call-mute"
          @click="onMute"
        >
          <span class="call-toggle-icon" aria-hidden="true">{{ activeCall?.muted ? '🔇' : '🎙️' }}</span>
          <span class="call-toggle-label">{{ activeCall?.muted ? '已静音' : '静音' }}</span>
        </button>
        <button
          type="button"
          class="call-toggle"
          :class="{ active: showSayModal }"
          :aria-pressed="showSayModal"
          data-sp-test="phone-call-say"
          aria-label="我说话（生成给主 AI 的提示词）"
          @click="openSayModal"
        >
          <span class="call-toggle-icon" aria-hidden="true">💬</span>
          <span class="call-toggle-label">我说话</span>
        </button>
        <button
          type="button"
          class="call-toggle"
          :class="{ active: activeCall?.speakerOn }"
          :aria-pressed="activeCall?.speakerOn"
          data-sp-test="phone-call-speaker"
          @click="onSpeaker"
        >
          <span class="call-toggle-icon" aria-hidden="true">{{ activeCall?.speakerOn ? '🔊' : '🔈' }}</span>
          <span class="call-toggle-label">{{ activeCall?.speakerOn ? '免提开' : '免提' }}</span>
        </button>
      </div>

      <div class="call-prompt-row">
        <button type="button" class="link-btn" data-sp-test="phone-call-copy-prompt" @click="copyDialPrompt(activeCall?.contactName ?? '')">
          复制「发起通话」提示词
        </button>
        <button v-if="(activeCall?.saidLines?.length ?? 0) > 0" type="button" class="link-btn" data-sp-test="phone-call-copy-reply" @click="copyReplyPrompt">
          复制「我说话」提示词
        </button>
      </div>

      <!-- 1.1.0 · 通话 AI 对白：接通后可对 AI 说话，对方（{thought, content}）会回应 -->
      <div v-if="activeCall?.phase === 'connected'" class="call-ai-row">
        <div v-if="!callAiConfigured" class="call-ai-config-tip" data-sp-test="phone-call-ai-config-tip">
          未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。
        </div>
        <div v-else class="call-ai-input-row">
          <input
            v-model="callAiDraft"
            class="call-ai-input"
            type="text"
            data-sp-test="phone-call-ai-input"
            :aria-label="`对 ${activeCall.contactName} 说一句话（AI 生成对方回应）`"
            placeholder="说一句话，让 AI 接着聊…"
            maxlength="200"
            autocomplete="off"
            :disabled="callAiLoading"
            @keydown.enter.prevent="submitCallAiLine"
          />
          <button
            type="button"
            class="call-ai-send"
            data-sp-test="phone-call-ai-send"
            :disabled="callAiLoading"
            :aria-label="callAiLoading ? 'AI 正在生成对方回应' : '发送并生成对方回应'"
            @click="submitCallAiLine"
          >{{ callAiLoading ? '对方正在说话…' : '发送' }}</button>
        </div>
        <div v-if="callAiLoading" class="call-ai-loading" data-sp-test="phone-call-ai-loading" aria-live="polite">
          <span class="waiting-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>对方正在说话…</span>
        </div>
        <div v-if="callAiError" class="call-ai-error" role="alert" data-sp-test="phone-call-ai-error">{{ callAiError }}</div>
      </div>

      <div class="call-draft">
        <div class="call-draft-title">通话备注 / 情绪 <small>可选 · 随通话记录保存</small></div>
        <input
          :value="callNoteDraft"
          class="call-note-input"
          type="text"
          data-sp-test="phone-call-note"
          aria-label="通话备注"
          placeholder="例如：约好周六去图书馆"
          maxlength="200"
          autocomplete="off"
          @input="onCallNoteInput"
        />
        <div class="call-emotion-row">
          <span class="emotion-label">情绪</span>
          <input
            :value="callEmotionDraft"
            class="call-emotion-input"
            type="text"
            data-sp-test="phone-call-emotion"
            aria-label="通话情绪"
            placeholder="如：开心"
            maxlength="40"
            autocomplete="off"
            @input="onCallEmotionInput"
          />
          <div class="emotion-suggests">
            <button
              v-for="(emotion, index) in EMOTIONS"
              :key="emotion"
              type="button"
              class="emotion-suggest"
              :class="{ active: callEmotionDraft.trim() === emotion }"
              :data-sp-test="`phone-call-emotion-${index}`"
              @click="quickEmotion(emotion)"
            >{{ emotion }}</button>
          </div>
        </div>
      </div>

      <div class="call-hangup-row">
        <button
          type="button"
          class="call-hangup"
          data-sp-test="phone-call-hangup"
          :aria-label="activeCall?.phase === 'connected' ? '挂断通话' : '取消拨号'"
          @click="handleHangup"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 16.9c.2.3.2.7 0 1l-1.8 1.8c-.4.4-1 .5-1.5.3-2.6-1-5-2.5-7-4.5s-3.5-4.4-4.5-7c-.2-.5-.1-1.1.3-1.5L8.9 5c.4-.4.9-.5 1.4-.3.4.2.8.5 1 .9l1.3 2.9c.2.4.1.9-.2 1.2l-1.2 1.2c1.1 2 2.7 3.6 4.7 4.7l1.2-1.2c.3-.3.8-.4 1.2-.2l2.9 1.3c.4.2.7.5.9 1z" /></svg>
        </button>
        <span class="hangup-label">{{ activeCall?.phase === 'connected' ? '挂断' : '取消拨号' }}</span>
      </div>

      <!-- 请讲话（旧版麦克风弹窗）：只记本地一句 + 复制提示词，不录音、不联网 -->
      <div v-if="showSayModal" class="say-mask" data-sp-test="phone-say-modal" @click.self="closeSayModal">
        <section class="say-card" role="dialog" aria-modal="true" aria-label="我说话">
          <h3 class="say-title">请讲话</h3>
          <p class="say-desc">写下你在这通电话里说的一句话。它只会记在本地；复制提示词发给主 AI 后，主 AI 写的 call 对白会接着出现在通话界面。</p>
          <textarea
            v-model="sayDraft"
            class="say-input"
            data-sp-test="phone-say-input"
            aria-label="我说的话"
            placeholder="输入你想说的话..."
            maxlength="200"
            rows="3"
          ></textarea>
          <div v-if="sayError" class="form-error" role="alert" data-sp-test="phone-say-error">{{ sayError }}</div>
          <div class="say-actions">
            <button type="button" class="btn btn-ghost" data-sp-test="phone-say-cancel" @click="closeSayModal">取消</button>
            <button type="button" class="btn btn-primary" data-sp-test="phone-say-submit" @click="submitSay">确认</button>
          </div>
        </section>
      </div>
    </div>

    <div v-if="toast" class="phone-toast" role="status" aria-live="polite" data-sp-test="phone-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.sp-phone {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #3f5068;
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: linear-gradient(180deg, #e8f4fd 0%, #f0f7fc 58%, #eaf3fc 100%);
}
.sp-phone button { font-family: inherit; }

/* 顶部（状态栏 36px 留白） */
.phone-header {
  flex: none;
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) 36px;
  align-items: center;
  gap: 4px;
  padding: 40px 12px 6px;
  background: linear-gradient(180deg, rgba(226, 239, 252, 0.96) 0%, rgba(232, 244, 253, 0.9) 100%);
}
.phone-head-btn {
  box-sizing: border-box;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #4f7df3;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  appearance: none;
}
.phone-head-back { justify-self: start; }
.phone-head-back:active { background: rgba(108, 140, 213, 0.14); }
.phone-head-add {
  justify-self: end;
  width: 30px;
  height: 30px;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(143, 184, 237, 0.45);
  color: #4b7ec4;
  font-size: 17px;
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(74, 112, 170, 0.12);
}
.phone-head-add:active { background: #ffffff; transform: scale(0.94); }
.phone-head-placeholder { width: 34px; height: 34px; justify-self: end; }
.phone-title {
  margin: 0;
  min-width: 0;
  text-align: center;
  font-size: 17.5px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.4px;
  color: #3f6aa3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 分段标签 */
.phone-tabs {
  flex: none;
  display: grid;
  grid-template-columns: 1fr 1.08fr 0.72fr;
  gap: 3px;
  margin: 2px 12px 6px;
  padding: 3px;
  border-radius: 12px;
  border: 1px solid rgba(143, 184, 237, 0.32);
  background: rgba(255, 255, 255, 0.55);
}
.phone-tab {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 32px;
  padding: 0 4px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #6c86a8;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  appearance: none;
  transition: background 0.15s ease, color 0.15s ease;
}
.phone-tab.active {
  background: #ffffff;
  color: #3f75b8;
  box-shadow: 0 1px 5px rgba(74, 112, 170, 0.16);
}
.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: #e8f2fd;
  color: #5b84bd;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  box-sizing: border-box;
}
.phone-tab.active .tab-count { background: #e1efff; color: #3f75b8; }

.phone-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px 16px;
  scrollbar-width: thin;
  scrollbar-color: rgba(143, 184, 237, 0.5) transparent;
}

/* 搜索框 */
.search-box {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 10px;
  padding: 0 11px;
  height: 40px;
  border: 1px solid rgba(150, 188, 238, 0.42);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 8px rgba(86, 128, 186, 0.07);
}
.search-icon { flex: none; font-size: 13px; opacity: 0.72; }
.search-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 38px;
  padding: 0;
  border: none;
  background: transparent;
  color: #3f5068;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  appearance: none;
}
.search-input::placeholder { color: #98abc4; }
.search-input::-webkit-search-cancel-button { display: none; }
.search-clear {
  flex: none;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #edf4fc;
  color: #6c86a8;
  font-size: 10px;
  cursor: pointer;
  appearance: none;
}

/* 联系人列表 */
.contact-list { display: flex; flex-direction: column; gap: 8px; }
.contact-row {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 9px 8px 9px 9px;
  border: 1px solid rgba(160, 194, 239, 0.3);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 2px 8px rgba(86, 128, 186, 0.07);
}
.contact-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  border: none;
  background: transparent;
  font-family: inherit;
  text-align: left;
  color: inherit;
  cursor: pointer;
  appearance: none;
}
.contact-main:active { opacity: 0.85; }
.avatar {
  flex: none;
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(150deg, #a9c6ff 0%, #7da2f5 100%);
  border: 2px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 6px rgba(86, 128, 186, 0.16);
}
.avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.avatar-initial { font-size: 17px; font-weight: 700; color: #ffffff; line-height: 1; }
.contact-info { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.contact-name-line { display: flex; align-items: center; gap: 5px; min-width: 0; }
.contact-name-line strong {
  min-width: 0;
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.4;
  color: #2f4f7a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.source-tag {
  flex: none;
  padding: 1px 5px;
  border-radius: 999px;
  border: 1px solid #d5e5fa;
  background: #f2f8ff;
  color: #6b8cb8;
  font-size: 9px;
  font-style: normal;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.fav-mark { flex: none; font-style: normal; font-size: 11px; line-height: 1; color: #d29a2c; }
.contact-meta {
  font-size: 11px;
  line-height: 1.45;
  color: #7e90aa;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.contact-meta--muted { color: #a3b4ca; }
.row-action {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  appearance: none;
  transition: transform 0.12s ease, background 0.15s ease;
}
.row-action:active { transform: scale(0.93); }
.fav-btn {
  width: 28px;
  height: 28px;
  background: transparent;
  color: #b9c9dd;
  font-size: 15px;
  line-height: 1;
}
.fav-btn.on { color: #e0a635; }
.call-btn {
  width: 36px;
  height: 36px;
  margin-left: 2px;
  background: linear-gradient(150deg, #79a7ea 0%, #5b8bd6 100%);
  color: #ffffff;
  box-shadow: 0 3px 8px rgba(74, 118, 186, 0.32);
}
.call-btn:active { background: linear-gradient(150deg, #6d9bdf 0%, #527fc9 100%); }

/* 空态 */
.empty-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin: 14px 0 10px;
  padding: 28px 16px;
  border: 1.5px dashed rgba(143, 184, 237, 0.55);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.66);
  text-align: center;
}
.empty-icon { font-size: 30px; line-height: 1.2; }
.empty-title { font-size: 14px; font-weight: 700; color: #3d608f; }
.empty-card small { font-size: 11.5px; line-height: 1.65; color: #7e90aa; max-width: 280px; }
.empty-btn { margin-top: 5px; }

/* 分组标题 / 群聊 */
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12px 2px 6px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #57799f;
}
.section-head small { font-size: 10.5px; font-weight: 600; color: #8da1bb; }
.group-list { display: flex; flex-direction: column; gap: 7px; }
.group-card {
  padding: 9px 10px;
  border: 1px solid rgba(160, 194, 239, 0.3);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.84);
  box-shadow: 0 1px 5px rgba(86, 128, 186, 0.06);
}
.group-top { display: flex; align-items: center; gap: 8px; }
.group-avatar {
  flex: none;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
}
.group-info { flex: 1 1 auto; min-width: 0; }
.group-name { font-size: 13px; font-weight: 700; line-height: 1.4; color: #35557f; overflow-wrap: anywhere; }
.group-desc { margin-top: 1px; font-size: 10.5px; line-height: 1.5; color: #7e90aa; overflow-wrap: anywhere; }
.group-tag {
  flex: none;
  padding: 1px 6px;
  border-radius: 999px;
  background: #eef4fc;
  color: #718bb0;
  font-size: 9px;
  font-weight: 700;
  white-space: nowrap;
}
.group-members {
  margin-top: 7px;
  padding-top: 6px;
  border-top: 1px dashed rgba(143, 184, 237, 0.32);
  font-size: 10.5px;
  line-height: 1.6;
  color: #7a8fa9;
  overflow-wrap: anywhere;
}
.group-members-label { margin-right: 6px; font-weight: 700; color: #98aec9; }
.muted-line { margin: 0 2px 4px; font-size: 11px; color: #9cafc6; }
.foot-note { margin: 10px 2px 0; font-size: 10.5px; line-height: 1.65; color: #8da1bb; }

/* 新建联系人表单 */
.add-card {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 10px;
  padding: 10px 11px 11px;
  border: 1px solid rgba(143, 184, 237, 0.45);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 3px 10px rgba(86, 128, 186, 0.1);
}
.add-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.add-head strong { font-size: 13px; color: #35557f; }
.add-head small { font-size: 10px; color: #93a7c1; }
.field { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1 1 auto; }
.field > span { font-size: 10.5px; font-weight: 600; color: #6c86a8; }
.field-input {
  box-sizing: border-box;
  width: 100%;
  height: 34px;
  padding: 0 9px;
  border: 1px solid #cbdcf2;
  border-radius: 9px;
  background: #ffffff;
  color: #3f5068;
  font-family: inherit;
  font-size: 12.5px;
  outline: none;
}
.field-input:focus { border-color: #8fb3e2; box-shadow: 0 0 0 2px rgba(143, 184, 237, 0.16); }
.field-input::placeholder { color: #a5b6cb; }
.field-row { display: flex; gap: 7px; }
.add-actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 1px; }
.form-error {
  padding: 6px 9px;
  border: 1px solid #f3c9c9;
  border-radius: 8px;
  background: #fff4f4;
  color: #c24747;
  font-size: 11.5px;
  line-height: 1.5;
}
.form-error--center { margin-top: 8px; text-align: center; }

/* 通用按钮 */
.btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 34px;
  padding: 0 13px;
  border-radius: 10px;
  border: 1px solid #c5dbf3;
  background: #ffffff;
  color: #4f7bb5;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  white-space: nowrap;
  transition: transform 0.12s ease, background 0.15s ease;
}
.btn:active { transform: scale(0.97); }
.btn-ghost { background: #ffffff; }
.btn-ghost.on { background: #e9f3ff; border-color: #9fc2ee; color: #3568ab; }
.btn-primary {
  border: none;
  background: linear-gradient(135deg, #6f9ee3 0%, #5b8bd6 100%);
  color: #ffffff;
  box-shadow: 0 2px 7px rgba(74, 118, 186, 0.28);
}
.btn-primary:active { background: linear-gradient(135deg, #6593d6 0%, #527fc9 100%); }
.btn-danger {
  border: none;
  background: linear-gradient(135deg, #e87575 0%, #d45b5b 100%);
  color: #ffffff;
  box-shadow: 0 2px 7px rgba(190, 75, 75, 0.25);
}
.text-btn {
  padding: 3px 4px;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  color: #5d84b8;
  cursor: pointer;
  appearance: none;
}
.text-btn.danger { color: #d45b5b; }

/* 通话记录 */
.history-tools { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 2px 7px; }
.history-count { font-size: 11px; color: #7e90aa; }
.confirm-bar {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 8px;
  padding: 8px 10px;
  border: 1px solid #f3c9c9;
  border-radius: 11px;
  background: #fff6f6;
}
.confirm-text { font-size: 11.5px; line-height: 1.55; color: #9a4747; }
.confirm-actions { display: flex; justify-content: flex-end; gap: 6px; }
.history-list { display: flex; flex-direction: column; gap: 7px; }
.history-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 7px 9px 9px;
  border: 1px solid rgba(160, 194, 239, 0.3);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 1px 5px rgba(86, 128, 186, 0.06);
}
.history-avatar {
  flex: none;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1;
}
.history-open {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 0;
  border: none;
  background: transparent;
  font-family: inherit;
  text-align: left;
  color: inherit;
  cursor: pointer;
  appearance: none;
}
.history-open:active { opacity: 0.84; }
.history-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.history-top { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; min-width: 0; }
.history-name {
  min-width: 0;
  max-width: 100%;
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.4;
  color: #2f4f7a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.status-pill {
  flex: none;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
}
.status-connected { background: #e4f6eb; color: #2f8a54; }
.status-cancelled { background: #eef2f7; color: #7b8da5; }
.status-missed { background: #fdeaea; color: #c45a5a; }
.status-declined { background: #fff0e0; color: #c07a2a; }
.status-unknown { background: #eef2f7; color: #7b8da5; }
.history-dir { flex: none; margin-left: auto; font-size: 10px; font-weight: 600; color: #8da1bb; white-space: nowrap; }
.history-dir.dir-outgoing { color: #5b8fd9; }
.history-dir.dir-incoming { color: #3f9b79; }
.history-dir.dir-missed { color: #c45a5a; }
.history-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  font-size: 10.5px;
  line-height: 1.5;
  color: #7e90aa;
}
.meta-dot { color: #b6c8dd; }
.history-number { overflow-wrap: anywhere; }
.history-extra { display: flex; align-items: flex-start; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.emotion-chip {
  flex: none;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid #f4d3df;
  background: #fff1f5;
  color: #c06a86;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}
.history-note { font-size: 10.5px; line-height: 1.55; color: #7a6a4e; overflow-wrap: anywhere; }
.history-delete {
  flex: none;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #b1c1d4;
  font-size: 10px;
  cursor: pointer;
  appearance: none;
}
.history-delete:hover { background: #fdeeee; color: #d45b5b; }
.history-delete:active { background: #fbe2e2; color: #c24747; }
.history-extra + .history-meta { margin-top: 0; }

/* AI 对白 */
.section-head--dialogues { margin-top: 14px; }
.dialogue-list { display: flex; flex-direction: column; gap: 7px; }
.dialogue-card {
  padding: 8px 10px;
  border: 1px solid rgba(160, 194, 239, 0.36);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 1px 4px rgba(86, 128, 186, 0.05);
}
.dialogue-card--compact { margin-bottom: 5px; }
.dialogue-card--compact:last-child { margin-bottom: 0; }
.dialogue-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.dialogue-head strong { font-size: 12.5px; color: #3c5b85; overflow-wrap: anywhere; }
.dialogue-head small { flex: none; font-size: 9.5px; color: #98abc4; }
.dialogue-content { margin: 3px 0 0; font-size: 12px; line-height: 1.65; color: #4d6482; overflow-wrap: anywhere; }
.dialogue-thought { margin: 3px 0 0; font-size: 10.5px; line-height: 1.6; color: #9a8a6a; overflow-wrap: anywhere; }

/* 拨号盘 */
.dial-card {
  margin: 4px 0 10px;
  padding: 12px 12px 10px;
  border: 1px solid rgba(160, 194, 239, 0.36);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 8px rgba(86, 128, 186, 0.07);
}
.dial-display { display: flex; align-items: center; gap: 6px; border-bottom: 1.5px solid #dbe9fa; padding-bottom: 6px; }
.dial-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 38px;
  padding: 0 2px;
  border: none;
  background: transparent;
  color: #2f4f7a;
  font-family: inherit;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 1px;
  outline: none;
  appearance: none;
}
.dial-input::placeholder { font-size: 14px; font-weight: 400; letter-spacing: 0; color: #a3b4ca; }
.dial-clear {
  flex: none;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #edf4fc;
  color: #6c86a8;
  font-size: 10px;
  cursor: pointer;
  appearance: none;
}
.dial-preview { margin-top: 7px; font-size: 11px; line-height: 1.6; color: #7e90aa; overflow-wrap: anywhere; }
.dial-preview strong { color: #3f6aa3; font-weight: 700; }
.keypad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; margin: 2px 4px 0; }
.key {
  box-sizing: border-box;
  height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid rgba(160, 194, 239, 0.36);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.92);
  color: #3d608f;
  font-family: inherit;
  font-size: 20px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  box-shadow: 0 1px 4px rgba(86, 128, 186, 0.07);
  transition: transform 0.1s ease, background 0.12s ease;
}
.key:active { transform: scale(0.95); background: #edf5ff; }
.key-fn { font-size: 17px; color: #6c86a8; background: rgba(240, 247, 255, 0.9); }
.dial-actions { display: flex; justify-content: center; margin-top: 12px; }
.dial-call-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 176px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #6f9ee3 0%, #5b8bd6 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  appearance: none;
  box-shadow: 0 4px 12px rgba(74, 118, 186, 0.32);
}
.dial-call-btn:active { transform: scale(0.97); background: linear-gradient(135deg, #6593d6 0%, #527fc9 100%); }

/* 联系人详情 */
.detail-hero {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 4px 0 10px;
  padding: 12px 12px;
  border: 1px solid rgba(160, 194, 239, 0.34);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 8px rgba(86, 128, 186, 0.07);
}
.avatar--hero {
  width: 62px;
  height: 62px;
  background: linear-gradient(150deg, #a9c6ff 0%, #7da2f5 100%);
  border-width: 2.5px;
}
.avatar-initial--hero { font-size: 23px; }
.detail-identity { flex: 1 1 auto; min-width: 0; }
.detail-name-line { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.detail-name-line h2 {
  margin: 0;
  min-width: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  color: #2f4f7a;
  overflow-wrap: anywhere;
}
.detail-nickname { margin-top: 2px; font-size: 11.5px; line-height: 1.5; color: #7e90aa; overflow-wrap: anywhere; }
.detail-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.role-tag, .fav-tag {
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}
.role-tag { background: #eef4fc; color: #6985ab; border: 1px solid #dbe8f8; }
.fav-tag { background: #fff6e2; color: #b8841d; border: 1px solid #f0dba8; }
.detail-actions { display: flex; gap: 7px; margin-bottom: 9px; }
.detail-call { flex: 1 1 auto; min-height: 38px; }
.detail-actions .btn-ghost { flex: 0 0 auto; min-height: 38px; }
.detail-card {
  margin-bottom: 9px;
  padding: 10px 11px;
  border: 1px solid rgba(160, 194, 239, 0.34);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 1px 5px rgba(86, 128, 186, 0.05);
}
.card-title {
  margin: 0 0 6px;
  padding-left: 7px;
  border-left: 3px solid #6c9de4;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.03em;
  color: #4b79b8;
}
.info-list { margin: 0; display: flex; flex-direction: column; gap: 5px; }
.info-row { display: flex; align-items: baseline; gap: 8px; font-size: 12px; line-height: 1.55; }
.info-row dt { flex: none; width: 34px; color: #8da1bb; font-size: 10.5px; }
.info-row dd { flex: 1 1 auto; min-width: 0; margin: 0; color: #42597a; overflow-wrap: anywhere; }
.saved-note {
  margin-bottom: 6px;
  padding: 6px 9px;
  border: 1px solid #f0dfb8;
  border-radius: 8px;
  background: #fffaf0;
  font-size: 11.5px;
  line-height: 1.6;
  color: #7a6336;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.note-input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 62px;
  padding: 7px 9px;
  border: 1px solid #cbdcf2;
  border-radius: 10px;
  background: #ffffff;
  color: #3f5068;
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.55;
  resize: vertical;
  outline: none;
}
.note-input:focus { border-color: #8fb3e2; box-shadow: 0 0 0 2px rgba(143, 184, 237, 0.16); }
.note-input::placeholder { color: #a5b6cb; }
.note-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 6px; }
.note-count { font-size: 10px; color: #9cafc6; }
.remove-zone { margin: 10px 0 2px; text-align: center; }

/* 全屏通话 */
.call-screen {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 46px 18px 18px;
  color: #ffffff;
  background: linear-gradient(165deg, #8fb4e8 0%, #6d97d2 46%, #537fbd 100%);
  scrollbar-width: none;
}
.call-screen::-webkit-scrollbar { display: none; }
.call-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.call-blob { position: absolute; border-radius: 50%; filter: blur(6px); opacity: 0.45; }
.call-blob-1 { top: -70px; right: -60px; width: 220px; height: 220px; background: radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0) 70%); }
.call-blob-2 { bottom: -90px; left: -80px; width: 260px; height: 260px; background: radial-gradient(circle at 55% 45%, rgba(188, 218, 255, 0.75), rgba(188, 218, 255, 0) 72%); }
.call-blob-3 { top: 38%; left: 50%; width: 180px; height: 180px; transform: translateX(-50%); background: radial-gradient(circle, rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0) 70%); }
.call-top {
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.call-tag {
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.94);
  font-size: 10px;
  line-height: 1.5;
  letter-spacing: 0.03em;
  white-space: nowrap;
}
.call-phase { font-size: 15px; font-weight: 700; letter-spacing: 0.06em; color: #ffffff; text-shadow: 0 1px 4px rgba(32, 62, 112, 0.3); }
.call-main {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 0 8px;
  text-align: center;
}
.call-avatar {
  width: 102px;
  height: 102px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.72);
  box-shadow: 0 10px 26px rgba(26, 56, 104, 0.32), inset 0 0 0 3px rgba(255, 255, 255, 0.12);
  background: #6d97d2;
}
.call-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.call-initial { font-size: 40px; font-weight: 700; line-height: 1; color: #ffffff; text-shadow: 0 2px 8px rgba(30, 60, 110, 0.25); }
.call-screen--connected .call-avatar { animation: call-breathe 2.4s ease-in-out infinite; }
@keyframes call-breathe {
  0%, 100% { box-shadow: 0 10px 26px rgba(26, 56, 104, 0.32), 0 0 0 0 rgba(255, 255, 255, 0.32); }
  50% { box-shadow: 0 10px 26px rgba(26, 56, 104, 0.32), 0 0 0 9px rgba(255, 255, 255, 0.1); }
}
.call-name {
  margin: 12px 0 0;
  max-width: 100%;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: 0.03em;
  color: #ffffff;
  text-shadow: 0 2px 8px rgba(32, 62, 112, 0.32);
  overflow-wrap: anywhere;
}
.call-number { margin-top: 3px; font-size: 12px; line-height: 1.5; color: rgba(255, 255, 255, 0.8); overflow-wrap: anywhere; }
.call-timer {
  margin-top: 8px;
  font-size: 32px;
  font-weight: 300;
  line-height: 1.2;
  letter-spacing: 2px;
  font-variant-numeric: tabular-nums;
  color: #ffffff;
  text-shadow: 0 2px 8px rgba(32, 62, 112, 0.28);
}
.call-hint { display: inline-flex; align-items: center; gap: 5px; margin-top: 4px; font-size: 11px; line-height: 1.5; color: rgba(255, 255, 255, 0.82); }
.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c7f5d8;
  box-shadow: 0 0 0 0 rgba(199, 245, 216, 0.7);
  animation: pulse 1.6s ease-out infinite;
}
@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(199, 245, 216, 0.7); }
  100% { box-shadow: 0 0 0 7px rgba(199, 245, 216, 0); }
}
.call-dialogue {
  width: 100%;
  max-width: 300px;
  margin-top: 10px;
  padding: 7px 10px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.14);
  text-align: left;
}
.call-dialogue-label { font-size: 9.5px; font-weight: 600; letter-spacing: 0.03em; color: rgba(255, 255, 255, 0.76); }
.call-dialogue p { margin: 2px 0 0; font-size: 12px; line-height: 1.6; color: #ffffff; overflow-wrap: anywhere; }
.call-dialogue small { display: block; margin-top: 2px; font-size: 10px; line-height: 1.55; color: rgba(255, 255, 255, 0.7); overflow-wrap: anywhere; }

/* 逐行对白 / 打字指示 / 我方发言 / 等待回复 */
.call-lines { max-height: 96px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.34) transparent; }
.call-lines .conversation-line {
  margin: 3px 0 0;
  padding: 3px 7px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  font-size: 12px;
  line-height: 1.6;
  color: #ffffff;
  overflow-wrap: anywhere;
  animation: call-line-in 0.24s ease-out;
}
@keyframes call-line-in {
  from { opacity: 0; transform: translateY(3px); }
  to { opacity: 1; transform: translateY(0); }
}
.call-typing { display: flex; align-items: center; gap: 4px; margin-top: 4px; padding-left: 3px; }
.call-typing small { margin: 0 0 0 3px; font-size: 9.5px; color: rgba(255, 255, 255, 0.68); }
.call-typing-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.8);
  animation: call-typing 1.1s ease-in-out infinite;
}
.call-typing-dot:nth-child(2) { animation-delay: 0.16s; }
.call-typing-dot:nth-child(3) { animation-delay: 0.32s; }
@keyframes call-typing {
  0%, 60%, 100% { opacity: 0.24; transform: translateY(0); }
  30% { opacity: 1; transform: translateY(-2px); }
}
.call-thought { display: block; margin-top: 4px; font-size: 10px; line-height: 1.55; color: rgba(255, 255, 255, 0.7); overflow-wrap: anywhere; }
.call-waiting {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
  padding: 4px 10px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 10.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.94);
}
.waiting-dots { display: inline-flex; gap: 3px; }
.waiting-dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #ffffff;
  animation: call-typing 1.1s ease-in-out infinite;
}
.waiting-dots i:nth-child(2) { animation-delay: 0.16s; }
.waiting-dots i:nth-child(3) { animation-delay: 0.32s; }
.call-said {
  width: 100%;
  max-width: 300px;
  margin-top: 8px;
  padding: 6px 9px;
  border: 1px dashed rgba(255, 255, 255, 0.34);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
  text-align: left;
}
.call-said-label { font-size: 9.5px; font-weight: 600; color: rgba(255, 255, 255, 0.7); }
.call-said-line { margin: 2px 0 0; font-size: 11px; line-height: 1.55; color: #ffffff; overflow-wrap: anywhere; }
.call-prompt-row { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin: 2px 0 4px; }
.link-btn {
  padding: 2px 0;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
  font-family: inherit;
  font-size: 10px;
  line-height: 1.6;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
  appearance: none;
}
.link-btn:active { opacity: 0.72; }

/* 1.1.0 · 通话 AI 对白输入行 */
.call-ai-row {
  position: relative;
  z-index: 1;
  flex: none;
  width: 100%;
  max-width: 320px;
  margin: 4px auto 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.call-ai-input-row { display: flex; align-items: center; gap: 6px; }
.call-ai-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 34px;
  padding: 0 10px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  outline: none;
  appearance: none;
}
.call-ai-input::placeholder { color: rgba(255, 255, 255, 0.62); }
.call-ai-input:focus { border-color: rgba(255, 255, 255, 0.66); background: rgba(255, 255, 255, 0.22); }
.call-ai-input:disabled { opacity: 0.6; }
.call-ai-send {
  flex: none;
  height: 34px;
  padding: 0 13px;
  border: none;
  border-radius: 999px;
  background: #ffffff;
  color: #3f6aa3;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  appearance: none;
  white-space: nowrap;
}
.call-ai-send:active { transform: scale(0.96); }
.call-ai-send:disabled { opacity: 0.72; cursor: default; }
.call-ai-loading {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: center;
  padding: 3px 10px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 10.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.94);
}
.call-ai-error {
  padding: 5px 9px;
  border: 1px solid rgba(255, 173, 173, 0.55);
  border-radius: 8px;
  background: rgba(120, 40, 40, 0.35);
  color: #ffd9d9;
  font-size: 10.5px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.call-ai-config-tip {
  padding: 6px 9px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.88);
  font-size: 10px;
  line-height: 1.6;
  text-align: center;
  overflow-wrap: anywhere;
}

/* 请讲话弹窗 */
.say-mask {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 22px;
  background: rgba(26, 44, 74, 0.44);
}
.say-card {
  width: 100%;
  max-width: 300px;
  padding: 14px;
  border-radius: 15px;
  background: #f6faff;
  color: #3f5068;
  box-shadow: 0 14px 34px rgba(20, 42, 76, 0.28);
}
.say-title { margin: 0 0 5px; font-size: 15px; font-weight: 700; color: #33557f; }
.say-desc { margin: 0 0 8px; font-size: 10.5px; line-height: 1.6; color: #6e8199; }
.say-input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 62px;
  padding: 7px 9px;
  border: 1px solid #cbdcf2;
  border-radius: 10px;
  background: #ffffff;
  color: #3f5068;
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.55;
  resize: vertical;
  outline: none;
}
.say-input:focus { border-color: #8fb3e2; box-shadow: 0 0 0 2px rgba(143, 184, 237, 0.16); }
.say-actions { display: flex; justify-content: flex-end; gap: 7px; margin-top: 9px; }

.call-controls {
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  justify-content: center;
  gap: 44px;
  margin: 6px 0 4px;
}
.call-toggle {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: none;
  background: transparent;
  font-family: inherit;
  color: #ffffff;
  cursor: pointer;
  appearance: none;
}
.call-toggle-icon {
  width: 54px;
  height: 54px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(255, 255, 255, 0.15);
  font-size: 21px;
  line-height: 1;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.call-toggle:active .call-toggle-icon { transform: scale(0.93); }
.call-toggle.active .call-toggle-icon {
  background: #ffffff;
  color: #4b79bd;
  border-color: #ffffff;
  box-shadow: 0 4px 12px rgba(30, 62, 112, 0.25);
}
.call-toggle-label { font-size: 10.5px; line-height: 1.4; font-weight: 600; color: rgba(255, 255, 255, 0.9); }
.call-draft {
  position: relative;
  z-index: 1;
  flex: none;
  margin-top: 8px;
  padding: 8px 10px 9px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.13);
}
.call-draft-title { display: flex; align-items: baseline; gap: 6px; margin-bottom: 5px; font-size: 10.5px; font-weight: 600; color: rgba(255, 255, 255, 0.88); }
.call-draft-title small { font-size: 9.5px; font-weight: 400; color: rgba(255, 255, 255, 0.66); }
.call-note-input, .call-emotion-input {
  box-sizing: border-box;
  height: 31px;
  padding: 0 8px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  outline: none;
}
.call-note-input { width: 100%; }
.call-note-input::placeholder, .call-emotion-input::placeholder { color: rgba(255, 255, 255, 0.62); }
.call-note-input:focus, .call-emotion-input:focus { border-color: rgba(255, 255, 255, 0.62); background: rgba(255, 255, 255, 0.2); }
.call-emotion-row { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.emotion-label { font-size: 10px; color: rgba(255, 255, 255, 0.78); }
.call-emotion-input { width: 72px; height: 28px; font-size: 11px; }
.emotion-suggests { display: flex; flex-wrap: wrap; gap: 4px; }
.emotion-suggest {
  padding: 2px 7px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.92);
  font-family: inherit;
  font-size: 10px;
  line-height: 1.5;
  cursor: pointer;
  appearance: none;
}
.emotion-suggest.active { background: #ffffff; color: #4b79bd; border-color: #ffffff; }
.call-hangup-row { position: relative; z-index: 1; flex: none; display: flex; flex-direction: column; align-items: center; gap: 5px; margin-top: 12px; }
.call-hangup {
  width: 60px;
  height: 60px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: linear-gradient(150deg, #f07a7a 0%, #d95555 100%);
  color: #ffffff;
  cursor: pointer;
  appearance: none;
  box-shadow: 0 6px 16px rgba(80, 24, 34, 0.34);
  transition: transform 0.12s ease;
}
.call-hangup:active { transform: scale(0.93); background: linear-gradient(150deg, #e56d6d 0%, #cc4b4b 100%); }
.hangup-label { font-size: 10.5px; font-weight: 600; line-height: 1.4; color: rgba(255, 255, 255, 0.9); }

.phone-toast {
  position: absolute;
  left: 50%;
  bottom: 16px;
  z-index: 80;
  transform: translateX(-50%);
  max-width: calc(100% - 32px);
  padding: 8px 15px;
  border-radius: 999px;
  background: rgba(44, 72, 108, 0.92);
  color: #ffffff;
  font-size: 11.5px;
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 4px 14px rgba(25, 50, 85, 0.25);
  pointer-events: none;
}
</style>
