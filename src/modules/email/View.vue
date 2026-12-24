<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { generateEmails } from './generation';
import {
  EMAIL_DEMO_DATE,
  EMAIL_FILTERS,
  EMAIL_PAGE_SIZES,
  EMAIL_ATTACHMENT_NOTICE,
  buildReplyDraft,
  buildEmailAiRequest,
  createEmailUiState,
  createInitialEmailState,
  deleteEmail,
  emailInitial,
  emailTabTitle,
  emailTone,
  extractEmailAccount,
  findEmailContactAvatar,
  formatEmailRecipient,
  getEmailAddressLine,
  getEmailAvatarName,
  getEmailById,
  getEmailSenderLine,
  isValidEmailState,
  markAllEmailsRead,
  normalizeEmailState,
  openEmailRecord,
  selectArchiveEmails,
  selectContactThread,
  selectEmailContacts,
  selectEmailStats,
  selectInboxEmails,
  sendEmail,
  setEmailRead,
  switchEmailTab,
  toggleEmailStar,
  unarchiveEmail,
  updateEmailSettings,
  archiveEmail,
  type EmailContactRow,
  type EmailFilter,
  type EmailRecord,
  type EmailState,
  type EmailTab,
  type EmailUiState,
} from './view-model';

interface ComposerDraft {
  mode: 'new' | 'reply';
  to: string;
  subject: string;
  body: string;
  inReplyTo: string;
  error: string;
}

const state = computed<EmailState>(() => normalizeEmailState(phoneStore.state?.modules?.email));
const account = computed(() => extractEmailAccount(phoneStore.state?.profile));
const stats = computed(() => selectEmailStats(state.value));
const contacts = computed<EmailContactRow[]>(() => selectEmailContacts(state.value, phoneStore.state?.profile));

// F7：四个页签是真实的独立状态；切换时由 switchEmailTab 清掉子弹层/确认框。
const ui = reactive<EmailUiState>(createEmailUiState());
const composer = ref<ComposerDraft | null>(null);
const signatureDraft = ref(state.value.settings.signature);
const toast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;

// ----- 1.0.0 外部 AI 取信（旧 V6.19 的 AI 刷新收件能力） -----
/** 「AI 取信」生成中标记；生成中禁用按钮防重复点击。 */
const aiFetching = ref(false);
/** AI 取信的结果 / 错误提示条（独立于 2.2s 的 toast，错误可停留更久）。 */
const aiNotice = ref('');
let aiNoticeTimer: ReturnType<typeof setTimeout> | null = null;

function showAiNotice(message: string): void {
  aiNotice.value = message;
  if (aiNoticeTimer) clearTimeout(aiNoticeTimer);
  aiNoticeTimer = setTimeout(() => {
    aiNotice.value = '';
    aiNoticeTimer = null;
  }, 5200);
}

/** 邮箱工具栏「AI 取信」：调外部 AI 生成 1–3 封新收件（未读，写入 modules.email）。 */
async function fetchMailsFromAi(): Promise<void> {
  if (aiFetching.value) return;
  aiFetching.value = true;
  try {
    const result = await generateEmails();
    if (result.ok) touchEmailModuleState();
    showAiNotice(result.message);
  } catch (error) {
    showAiNotice(error instanceof Error ? error.message : String(error));
  } finally {
    aiFetching.value = false;
  }
}

const listPage = computed(() =>
  selectInboxEmails(state.value, { query: ui.query, filter: ui.filter, page: ui.page }),
);
// 归档页签复用同一个搜索框（旧版搜索只作用于收件箱；新版归档也有独立搜索，互不影响）。
const archiveList = computed(() => selectArchiveEmails(state.value, ui.archiveQuery));
const detail = computed<EmailRecord | null>(() => (ui.detailId ? getEmailById(state.value, ui.detailId) : null));
const contact = computed<EmailContactRow | null>(() => contacts.value.find(item => item.key === ui.contactKey) ?? null);
const contactThread = computed<EmailRecord[]>(() => (contact.value ? selectContactThread(state.value, contact.value) : []));
const emailToDelete = computed<EmailRecord | null>(() => (ui.confirmDeleteId ? getEmailById(state.value, ui.confirmDeleteId) : null));
const composerContacts = computed(() => contacts.value.filter(item => item.email || item.emails.length > 0).slice(0, 8));
const detailAvatar = computed(() => (detail.value ? findEmailContactAvatar(contacts.value, detail.value) : ''));
const headerTitle = computed(() => {
  if (ui.detailId) return '邮件详情';
  if (ui.tab === 'contacts' && contact.value) return contact.value.name;
  return emailTabTitle(ui.tab);
});
const composerSignature = computed(() => state.value.settings.signature.trim());
/** 旧版详情里的「下载附件」是假 toast；新版用固定如实文案，并允许复制附件信息。 */
const attachmentNotice = EMAIL_ATTACHMENT_NOTICE;

function notify(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
    toastTimer = null;
  }, 2200);
}

/** 复制到剪贴板（与日记 / 浏览器同一套 fallback：不支持的宿主降级为页面内提示）。 */
async function copyText(value: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', 'readonly');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * 「请主 AI 生成新邮件」：新版不调用任何外部 API，也不直接改聊天记录；
 * 只把请求文案复制出来，由用户发给酒馆主 AI，AI 回复里的 <phone_module type="email"> 会被自动 ingest。
 */
async function copyAiRequest(kind: 'refresh' | 'compose'): Promise<void> {
  const draft = composer.value;
  const text = kind === 'compose' && draft
    ? buildEmailAiRequest('compose', {
      user: account.value.name,
      to: draft.to,
      subject: draft.subject,
      body: draft.body,
      replyTo: draft.inReplyTo ? getEmailById(state.value, draft.inReplyTo)?.subject ?? '' : '',
      signature: composerSignature.value,
    })
    : buildEmailAiRequest('refresh', { user: account.value.name });
  const ok = await copyText(text);
  notify(ok ? '已复制给主 AI 的请求，发给酒馆主 AI 即可写入新邮件' : '复制失败：可手动选择文本复制');
}

/** 附件只展示信息：复制的是文件名/大小/说明文本，不是文件本身。 */
async function copyAttachmentInfo(email: EmailRecord): Promise<void> {
  const file = email.attachment;
  if (!file) return;
  const lines = [
    `附件：${file.name || '未命名附件'}`,
    file.size ? `大小：${file.size}` : '',
    file.desc ? `说明：${file.desc}` : '',
    EMAIL_ATTACHMENT_NOTICE,
  ].filter(Boolean);
  const ok = await copyText(lines.join('\n'));
  notify(ok ? '已复制附件信息（不下载真实文件）' : '复制失败：可手动选择文本复制');
}

function persist(next: EmailState): void {
  const root = phoneStore.state;
  if (!root) return;
  setModuleState(root, 'email', next);
  scheduleSave();
}

/**
 * 外部 AI 生成入库后，用「写回同一引用」的方式让 `state` computed 重新求值：
 * `setModuleState` 是普通赋值（无响应式触发），Vue 对同引用的对象属性不会重算。
 */
function touchEmailModuleState(): void {
  const root = phoneStore.state;
  if (!root) return;
  const email = (root.modules as Record<string, unknown>).email;
  if (!email || typeof email !== 'object') return;
  (root.modules as Record<string, unknown>).email = { ...(email as EmailState) };
}

function ensureInitial(): void {
  const root = phoneStore.state;
  if (!root) return;
  if (!isValidEmailState(root.modules?.email)) {
    persist(createInitialEmailState());
    return;
  }
  // 0.2.5：旧卡已落盘的演示/测试残留（mail-demo-* / origin demo）在打开时经 normalize 剔除并写回。
  const normalized = normalizeEmailState(root.modules.email);
  try {
    if (JSON.stringify(normalized) !== JSON.stringify(root.modules.email)) persist(normalized);
  } catch {
    persist(normalized);
  }
}

function setTab(tab: EmailTab): void {
  if (composer.value) composer.value = null;
  if (ui.confirmDeleteId) ui.confirmDeleteId = null;
  Object.assign(ui, switchEmailTab(ui, tab));
}

function handleBack(): void {
  if (composer.value) {
    composer.value = null;
    return;
  }
  if (ui.confirmDeleteId) {
    ui.confirmDeleteId = null;
    return;
  }
  if (ui.detailId) {
    ui.detailId = null;
    return;
  }
  if (ui.contactKey) {
    ui.contactKey = null;
    return;
  }
  goHome();
}

function onSearchInput(event: Event): void {
  ui.query = (event.target as HTMLInputElement).value;
  ui.page = 1;
}

function onArchiveSearchInput(event: Event): void {
  ui.archiveQuery = (event.target as HTMLInputElement).value;
}

function clearSearch(): void {
  ui.query = '';
  ui.page = 1;
}

function clearArchiveSearch(): void {
  ui.archiveQuery = '';
}

function setFilter(filter: EmailFilter): void {
  ui.filter = filter;
  ui.page = 1;
}

function goPage(delta: number): void {
  const target = Math.min(Math.max(1, listPage.value.page + delta), listPage.value.totalPages);
  ui.page = target;
}

// ----- 邮件详情 / 已读 / 星标 / 归档 / 删除 -----

function openMail(email: EmailRecord): void {
  const next = openEmailRecord(state.value, email.id, { now: Date.now() });
  if (next !== state.value) persist(next);
  ui.detailId = email.id;
  ui.confirmDeleteId = null;
}

function closeDetail(): void {
  ui.detailId = null;
}

function toggleRead(email: EmailRecord): void {
  const next = setEmailRead(state.value, email.id, !email.read);
  if (next !== state.value) persist(next);
}

function toggleStar(id: string): void {
  const next = toggleEmailStar(state.value, id);
  if (next !== state.value) persist(next);
}

/** 收件箱「全部标为已读」：旧版没有这个按钮，但它是筛选/未读徽标的自然补全。 */
function markAllRead(): void {
  const result = markAllEmailsRead(state.value);
  if (result.changed > 0) {
    persist(result.state);
    notify(`已把 ${result.changed} 封未读邮件标为已读`);
  } else {
    notify('收件箱里没有未读邮件');
  }
}

function toggleArchive(email: EmailRecord): void {
  const next = email.archived ? unarchiveEmail(state.value, email.id) : archiveEmail(state.value, email.id);
  if (next !== state.value) {
    persist(next);
    notify(email.archived ? '已取消归档，邮件回到收件箱' : '已归档');
  }
  if (ui.detailId === email.id) ui.detailId = null;
}

function askDelete(id: string): void {
  ui.confirmDeleteId = id;
}

function cancelDelete(): void {
  ui.confirmDeleteId = null;
}

function confirmDelete(): void {
  const id = ui.confirmDeleteId;
  if (!id) return;
  const next = deleteEmail(state.value, id);
  if (next !== state.value) persist(next);
  if (ui.detailId === id) ui.detailId = null;
  ui.confirmDeleteId = null;
  notify('邮件已删除');
}

// ----- 联系人 -----

function openContact(row: EmailContactRow): void {
  ui.contactKey = row.key;
  ui.detailId = null;
}

function backToContacts(): void {
  ui.contactKey = null;
  ui.detailId = null;
}

// ----- 写邮件 / 回复 -----

function openCompose(): void {
  ui.confirmDeleteId = null;
  composer.value = { mode: 'new', to: '', subject: '', body: '', inReplyTo: '', error: '' };
}

function openComposeToRow(row: EmailContactRow): void {
  composer.value = {
    mode: 'new',
    to: formatEmailRecipient(row.name, row.email || row.emails[0] || ''),
    subject: '',
    body: '',
    inReplyTo: '',
    error: '',
  };
}

function openReply(email: EmailRecord): void {
  const draft = buildReplyDraft(email);
  composer.value = { mode: 'reply', to: draft.to, subject: draft.subject, body: '', inReplyTo: draft.inReplyTo, error: '' };
}

function pickComposerContact(row: EmailContactRow): void {
  if (!composer.value) return;
  composer.value.to = formatEmailRecipient(row.name, row.email || row.emails[0] || '');
  composer.value.error = '';
}

function closeComposer(): void {
  composer.value = null;
}

function clearComposerError(): void {
  if (composer.value?.error) composer.value.error = '';
}

function submitComposer(): void {
  const draft = composer.value;
  if (!draft) return;
  const result = sendEmail(
    state.value,
    { to: draft.to, subject: draft.subject, body: draft.body, inReplyTo: draft.inReplyTo || undefined },
    { now: Date.now(), me: { name: account.value.name, email: account.value.email }, contacts: contacts.value },
  );
  if (!result.ok) {
    draft.error = result.error;
    return;
  }
  persist(result.state);
  composer.value = null;
  // 发送后进入「收件箱 → 已发送」；邮件本身已写入 state.modules.email，刷新/重开仍在。
  Object.assign(ui, switchEmailTab(ui, 'inbox'), { filter: 'sent' as EmailFilter, query: '', page: 1, detailId: null, contactKey: null });
  notify('邮件已发送，已保存到「已发送」');
}

// ----- 设置 -----

function saveSignature(): void {
  const next = updateEmailSettings(state.value, { signature: signatureDraft.value });
  if (next !== state.value) persist(next);
  signatureDraft.value = next.settings.signature;
  notify('签名已保存');
}

function onAutoReadChange(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  const next = updateEmailSettings(state.value, { autoRead: checked });
  if (next !== state.value) persist(next);
  notify(checked ? '打开邮件时将自动标为已读' : '已关闭自动已读');
}

function onPageSizeChange(event: Event): void {
  const value = Number((event.target as HTMLSelectElement).value);
  const next = updateEmailSettings(state.value, { pageSize: value });
  if (next !== state.value) persist(next);
  ui.page = 1;
  notify(`每页显示 ${next.settings.pageSize} 封`);
}

// ----- 展示辅助 -----

function contactSourceLabel(row: EmailContactRow): string {
  switch (row.source) {
    case 'card':
      return '角色卡联系人';
    case 'merged':
      return '角色卡 + 邮件往来';
    case 'ai':
      return '邮箱联系人';
    case 'email':
    default:
      return '邮件往来';
  }
}

function originLabel(email: EmailRecord): string {
  if (email.origin === 'demo') return '本地演示';
  if (email.origin === 'local') return '本机已发送';
  return 'AI 来信';
}

function emailMetaLine(email: EmailRecord): string {
  const parts = [email.date, email.time].filter(Boolean);
  return parts.join(' ');
}

watch(
  () => state.value.settings.signature,
  value => {
    if (!signatureDraft.value || document.activeElement?.getAttribute('data-sp-test') !== 'email-setting-signature') {
      signatureDraft.value = value;
    }
  },
);

watch(
  () => phoneStore.state,
  () => {
    composer.value = null;
    Object.assign(ui, createEmailUiState());
    signatureDraft.value = state.value.settings.signature;
    toast.value = '';
  },
);

onMounted(() => {
  ensureInitial();
  signatureDraft.value = state.value.settings.signature;
});

onBeforeUnmount(() => {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (aiNoticeTimer) {
    clearTimeout(aiNoticeTimer);
    aiNoticeTimer = null;
  }
});
</script>

<template>
  <div class="em-app" data-sp-test="email-app">
    <!-- 顶部（旧版粉红邮箱自带标题/返回；chrome:none） -->
    <header class="em-header">
      <button
        type="button"
        class="em-round-btn"
        data-sp-test="module-back"
        :aria-label="ui.detailId || ui.contactKey || ui.tab !== 'inbox' ? '返回' : '返回手机首页'"
        title="返回手机首页"
        @click="handleBack"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 5 8 12l7 7" />
        </svg>
      </button>
      <h1 class="em-title">{{ headerTitle }}</h1>
      <div class="em-header-side" aria-hidden="true">
        <button
          v-if="!ui.detailId && !ui.contactKey && !composer && ui.tab !== 'settings'"
          type="button"
          class="em-round-btn em-round-btn--soft"
          data-sp-test="email-header-compose"
          aria-label="写邮件"
          title="写邮件"
          @click="openCompose"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 20h4L20 8l-4-4L4 16v4Z" /><path d="m13 6 5 5" />
          </svg>
        </button>
      </div>
    </header>

    <main class="em-content">
      <!-- 邮件详情（从收件箱/归档/联系人往来/已发送进入） -->
      <section v-if="ui.detailId" class="em-page" data-sp-test="email-page-detail">
        <template v-if="detail">
          <button type="button" class="em-link-btn em-detail-back" data-sp-test="email-detail-back" @click="closeDetail">
            <span aria-hidden="true">←</span> 返回列表
          </button>

          <article class="em-card em-detail-head">
            <div class="em-detail-sender-row">
              <span
                class="em-avatar em-avatar--lg"
                :style="detailAvatar ? undefined : { background: emailTone(getEmailAvatarName(detail)) }"
                aria-hidden="true"
              ><img v-if="detailAvatar" :src="detailAvatar" alt="" loading="lazy" draggable="false" /><template v-else>{{ emailInitial(getEmailAvatarName(detail)) }}</template></span>
              <div class="em-detail-sender-main">
                <div class="em-detail-sender-name">{{ getEmailSenderLine(detail) }}</div>
                <div class="em-detail-sender-mail">{{ getEmailAddressLine(detail) }}</div>
                <div v-if="detail.direction === 'sent' && detail.toEmail" class="em-detail-sender-mail">收件人：{{ detail.toName || detail.toEmail }} &lt;{{ detail.toEmail }}&gt;</div>
              </div>
              <button
                type="button"
                class="em-star-btn"
                :class="{ active: detail.starred }"
                data-sp-test="email-star"
                :aria-pressed="detail.starred"
                :aria-label="detail.starred ? '取消星标' : '加星标'"
                :title="detail.starred ? '取消星标' : '加星标'"
                @click="toggleStar(detail.id)"
              >{{ detail.starred ? '★' : '☆' }}</button>
            </div>
            <h2 class="em-detail-subject" data-sp-test="email-detail-subject">{{ detail.subject }}</h2>
            <div class="em-detail-meta">
              <span>{{ emailMetaLine(detail) }}</span>
              <span class="em-tag" :class="detail.read ? 'em-tag--read' : 'em-tag--unread'">{{ detail.read ? '已读' : '未读' }}</span>
              <span v-if="detail.archived" class="em-tag em-tag--archive">已归档</span>
              <span v-if="detail.direction === 'sent'" class="em-tag em-tag--sent">已发送</span>
              <span class="em-tag em-tag--origin">{{ originLabel(detail) }}</span>
            </div>
          </article>

          <article class="em-card em-detail-body">
            <div class="em-detail-text" data-sp-test="email-detail-content">{{ detail.content }}</div>
          </article>

          <article v-if="detail.attachment" class="em-card em-attachment" data-sp-test="email-attachment">
            <div class="em-attachment-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8" />
              </svg>
            </div>
            <div class="em-attachment-info">
              <div class="em-attachment-name">{{ detail.attachment.name }}</div>
              <div class="em-attachment-size">{{ detail.attachment.size || '大小未知' }}<template v-if="detail.attachment.desc"> · {{ detail.attachment.desc }}</template></div>
            </div>
            <button
              type="button"
              class="em-attachment-note"
              data-sp-test="email-attachment-copy"
              title="复制附件信息（不下载真实文件）"
              @click="copyAttachmentInfo(detail)"
            >复制附件信息</button>
          </article>
          <p v-else class="em-hint em-hint--center">这封邮件没有附件。</p>
          <p v-if="detail.attachment" class="em-hint em-hint--center" data-sp-test="email-attachment-notice">{{ attachmentNotice }}</p>

          <div class="em-action-row">
            <button type="button" class="em-action" data-sp-test="email-read-toggle" @click="toggleRead(detail)">
              {{ detail.read ? '标为未读' : '标为已读' }}
            </button>
            <button type="button" class="em-action" data-sp-test="email-archive" @click="toggleArchive(detail)">
              {{ detail.archived ? '取消归档' : '归档' }}
            </button>
            <button v-if="detail.direction === 'incoming'" type="button" class="em-action em-action--primary" data-sp-test="email-reply" @click="openReply(detail)">
              回复
            </button>
            <button type="button" class="em-action em-action--danger" data-sp-test="email-delete" @click="askDelete(detail.id)">
              删除
            </button>
          </div>

          <p class="em-hint">提示：附件只展示邮件提供的文件名、大小与说明，不做下载；邮件内容保存在当前角色卡。</p>
        </template>
        <div v-else class="em-empty" data-sp-test="email-detail-missing">
          <div class="em-empty-icon" aria-hidden="true">📭</div>
          <div class="em-empty-title">这封邮件不存在或已被删除</div>
          <button type="button" class="em-action" @click="closeDetail">返回列表</button>
        </div>
      </section>

      <!-- 收件箱 -->
      <section v-else-if="ui.tab === 'inbox'" class="em-page" data-sp-test="email-page-inbox">
        <div class="em-toolbar">
          <div class="em-search-wrap">
            <span class="em-search-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </span>
            <input
              :value="ui.query"
              type="text"
              class="em-search-input"
              data-sp-test="email-search"
              aria-label="搜索邮件（主题、发件人或正文）"
              placeholder="搜索主题、发件人或正文..."
              @input="onSearchInput"
            />
            <button v-if="ui.query" type="button" class="em-clear-btn" data-sp-test="email-search-clear" aria-label="清空搜索" @click="clearSearch">×</button>
          </div>
          <div class="em-filter-row" role="group" aria-label="邮件筛选">
            <button
              v-for="f in EMAIL_FILTERS"
              :key="f.value"
              type="button"
              class="em-chip"
              :class="{ active: ui.filter === f.value }"
              :data-sp-test="`email-filter-${f.value}`"
              :aria-pressed="ui.filter === f.value"
              @click="setFilter(f.value)"
            >
              {{ f.label }}<span v-if="f.value === 'unread' && stats.unread > 0" class="em-chip-count">{{ stats.unread }}</span>
              <span v-else-if="f.value === 'sent' && stats.sent > 0" class="em-chip-count">{{ stats.sent }}</span>
            </button>
          </div>
          <div class="em-summary-row">
            <span>共 {{ listPage.total }} 封</span>
            <span v-if="listPage.total > 0">第 {{ listPage.page }} / {{ listPage.totalPages }} 页 · 每页 {{ listPage.pageSize }} 封</span>
          </div>
          <div class="em-toolbar-actions">
            <button
              type="button"
              class="em-mini-btn"
              data-sp-test="email-mark-all-read"
              :disabled="stats.unread === 0"
              @click="markAllRead"
            >全部标为已读{{ stats.unread > 0 ? `（${stats.unread}）` : '' }}</button>
            <button
              type="button"
              class="em-mini-btn"
              data-sp-test="email-generate"
              :disabled="aiFetching"
              :title="aiFetching ? '正在请求外部 AI…' : '调外部 AI 生成 1–3 封新收件（需先在设置 → API 配置里配置）'"
              @click="fetchMailsFromAi"
            >{{ aiFetching ? '生成中…' : 'AI 取信' }}</button>
            <button
              type="button"
              class="em-mini-btn"
              data-sp-test="email-ai-refresh"
              title="复制一段请求，发给酒馆主 AI 让它写入新邮件"
              @click="copyAiRequest('refresh')"
            >向主 AI 请求新邮件</button>
          </div>
          <p v-if="aiNotice" class="em-hint em-ai-notice" data-sp-test="email-generate-notice" role="status">{{ aiNotice }}</p>
        </div>

        <div v-if="listPage.items.length > 0" class="em-mail-list">
          <div
            v-for="(email, index) in listPage.items"
            :key="email.id"
            class="em-mail-card"
            :class="{ 'is-unread': !email.read && email.direction === 'incoming' }"
            role="button"
            tabindex="0"
            :data-sp-test="`email-item-${index}`"
            :aria-label="`${email.read ? '已读' : '未读'}邮件：${email.subject}，来自 ${getEmailSenderLine(email)}`"
            @click="openMail(email)"
            @keydown.enter.prevent="openMail(email)"
            @keydown.space.prevent="openMail(email)"
          >
            <div class="em-mail-top">
              <span class="em-avatar" :style="{ background: emailTone(getEmailAvatarName(email)) }" aria-hidden="true">{{ emailInitial(getEmailAvatarName(email)) }}</span>
              <div class="em-mail-sender-block">
                <div class="em-mail-sender-line">
                  <span class="em-mail-sender">{{ getEmailSenderLine(email) }}</span>
                  <span v-if="!email.read && email.direction === 'incoming'" class="em-unread-dot" aria-label="未读"></span>
                  <span v-if="email.attachment" class="em-paperclip" aria-label="有附件" title="有附件">📎</span>
                </div>
                <div class="em-mail-address">{{ getEmailAddressLine(email) }}</div>
              </div>
              <div class="em-mail-side">
                <button
                  type="button"
                  class="em-star-btn em-star-btn--small"
                  :class="{ active: email.starred }"
                  :data-sp-test="`email-list-star-${index}`"
                  :aria-pressed="email.starred"
                  :aria-label="email.starred ? '取消星标' : '加星标'"
                  @click.stop="toggleStar(email.id)"
                >{{ email.starred ? '★' : '☆' }}</button>
                <span class="em-mail-time">{{ email.time }}</span>
              </div>
            </div>
            <div class="em-mail-subject">{{ email.subject }}</div>
            <div class="em-mail-preview">{{ email.preview }}</div>
            <div class="em-mail-foot">
              <span class="em-tag em-tag--origin">{{ originLabel(email) }}</span>
              <span v-if="email.direction === 'sent'" class="em-tag em-tag--sent">已发送</span>
              <span v-if="email.archived" class="em-tag em-tag--archive">已归档</span>
            </div>
          </div>

          <div v-if="listPage.totalPages > 1" class="em-pager">
            <button type="button" class="em-pager-btn" data-sp-test="email-prev" :disabled="listPage.page <= 1" @click="goPage(-1)">上一页</button>
            <span class="em-pager-info">第 {{ listPage.page }} / {{ listPage.totalPages }} 页</span>
            <button type="button" class="em-pager-btn" data-sp-test="email-next" :disabled="listPage.page >= listPage.totalPages" @click="goPage(1)">下一页</button>
          </div>
        </div>

        <div v-else class="em-empty" data-sp-test="email-empty">
          <div class="em-empty-icon" aria-hidden="true">{{ ui.query || ui.filter !== 'all' ? '🔍' : '📭' }}</div>
          <div class="em-empty-title">{{ ui.query || ui.filter !== 'all' ? '没有匹配的邮件' : '收件箱还是空的' }}</div>
          <div class="em-empty-desc">
            {{ ui.query || ui.filter !== 'all' ? '换个关键词，或切回「全部」看看。' : '点右下角的 ＋ 写一封邮件，或等 AI 在剧情里写入新的邮件。' }}
          </div>
          <button v-if="ui.query || ui.filter !== 'all'" type="button" class="em-action" @click="clearSearch(); setFilter('all')">清除搜索与筛选</button>
        </div>

        <p v-if="stats.total === 0 || state.emails.some(e => e.origin === 'demo')" class="em-hint em-demo-note" data-sp-test="email-demo-note">
          {{ state.emails.some(e => e.origin === 'demo') ? '本地演示邮件：' : '本机邮箱：' }}数据只保存在当前角色卡，不连接外部邮箱；写邮件与回复也只保存在本机「已发送」。
        </p>
      </section>

      <!-- 联系人 -->
      <section v-else-if="ui.tab === 'contacts'" class="em-page" data-sp-test="email-page-contacts">
        <template v-if="contact">
          <button type="button" class="em-link-btn em-detail-back" data-sp-test="email-contact-back" @click="backToContacts">
            <span aria-hidden="true">←</span> 返回联系人
          </button>
          <article class="em-card em-contact-card">
            <span class="em-avatar em-avatar--lg" :style="{ background: contact.tone }" aria-hidden="true">{{ contact.initial }}</span>
            <div class="em-contact-main">
              <div class="em-contact-name" data-sp-test="email-contact-name">{{ contact.name }}</div>
              <div v-if="contact.nickname" class="em-contact-nick">昵称：{{ contact.nickname }}</div>
              <div class="em-contact-mail">{{ contact.email || '未填写邮箱地址' }}</div>
              <div v-if="contact.emails.length > 1" class="em-contact-mail">其他邮箱：{{ contact.emails.slice(1).join('、') }}</div>
              <div class="em-contact-tags">
                <span class="em-tag em-tag--origin">{{ contactSourceLabel(contact) }}</span>
                <span class="em-tag em-tag--read">收到 {{ contact.incomingCount }} 封</span>
                <span class="em-tag em-tag--read">发出 {{ contact.sentCount }} 封</span>
              </div>
            </div>
            <button type="button" class="em-action em-action--primary em-contact-write" data-sp-test="email-contact-compose" @click="openComposeToRow(contact)">写邮件</button>
          </article>

          <div class="em-section-title">往来邮件 <span>{{ contactThread.length }} 封</span></div>
          <div v-if="contactThread.length > 0" class="em-mail-list">
            <div
              v-for="(email, index) in contactThread"
              :key="email.id"
              class="em-mail-card em-mail-card--compact"
              role="button"
              tabindex="0"
              :data-sp-test="`email-contact-mail-${index}`"
              @click="openMail(email)"
              @keydown.enter.prevent="openMail(email)"
            >
              <div class="em-mail-top">
                <span class="em-avatar em-avatar--sm" :style="{ background: emailTone(getEmailAvatarName(email)) }" aria-hidden="true">{{ emailInitial(getEmailAvatarName(email)) }}</span>
                <div class="em-mail-sender-block">
                  <div class="em-mail-sender-line">
                    <span class="em-mail-sender">{{ email.direction === 'sent' ? `我 → ${email.toName || email.toEmail || '收件人'}` : getEmailSenderLine(email) }}</span>
                    <span v-if="email.direction === 'sent'" class="em-tag em-tag--sent">我发出</span>
                    <span v-else-if="!email.read" class="em-unread-dot" aria-label="未读"></span>
                  </div>
                </div>
                <span class="em-mail-time">{{ email.date && email.date !== EMAIL_DEMO_DATE ? email.date + ' ' : '' }}{{ email.time }}</span>
              </div>
              <div class="em-mail-subject">{{ email.subject }}</div>
              <div class="em-mail-preview">{{ email.preview }}</div>
            </div>
          </div>
          <div v-else class="em-empty">
            <div class="em-empty-icon" aria-hidden="true">✉️</div>
            <div class="em-empty-title">还没有往来邮件</div>
            <div class="em-empty-desc">点「写邮件」给 {{ contact.name }} 发第一封吧。</div>
          </div>
        </template>

        <template v-else>
          <div class="em-summary-row em-summary-row--top">
            <span>联系人 {{ contacts.length }} 位</span>
            <span>来自角色卡与邮件往来</span>
          </div>
          <div v-if="contacts.length > 0" class="em-contact-list">
            <button
              v-for="(row, index) in contacts"
              :key="row.key"
              type="button"
              class="em-contact-row"
              :data-sp-test="`email-contact-${index}`"
              :aria-label="`查看 ${row.name} 的往来邮件`"
              @click="openContact(row)"
            >
              <span class="em-avatar" :style="{ background: row.tone }" aria-hidden="true">{{ row.initial }}</span>
              <span class="em-contact-row-main">
                <span class="em-contact-row-top">
                  <span class="em-contact-row-name">{{ row.name }}</span>
                  <span v-if="row.nickname" class="em-contact-row-nick">{{ row.nickname }}</span>
                </span>
                <span class="em-contact-row-mail">{{ row.email || '未填写邮箱地址' }}</span>
              </span>
              <span class="em-contact-row-side">
                <span class="em-tag" :class="row.mailCount > 0 ? 'em-tag--read' : 'em-tag--origin'">{{ row.mailCount > 0 ? `往来 ${row.mailCount} 封` : contactSourceLabel(row) }}</span>
                <span class="em-contact-arrow" aria-hidden="true">›</span>
              </span>
            </button>
          </div>
          <div v-else class="em-empty" data-sp-test="email-contacts-empty">
            <div class="em-empty-icon" aria-hidden="true">👥</div>
            <div class="em-empty-title">暂无联系人</div>
            <div class="em-empty-desc">角色卡里没有联系人，也还没有邮件往来。可以点右下角 ＋ 直接输入邮箱写邮件。</div>
          </div>
          <p class="em-hint">联系人自动合并自角色卡联系人、AI 邮箱联系人与已有邮件的发件人 / 收件人，同一邮箱只显示一次；点联系人查看往来或写邮件。</p>
        </template>
      </section>

      <!-- 归档 -->
      <section v-else-if="ui.tab === 'archive'" class="em-page" data-sp-test="email-page-archive">
        <div class="em-summary-row em-summary-row--top">
          <span>已归档 {{ archiveList.length }} 封</span>
          <span>取消归档后会回到收件箱</span>
        </div>
        <div class="em-search-wrap">
          <span class="em-search-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </span>
          <input
            :value="ui.archiveQuery"
            type="text"
            class="em-search-input"
            data-sp-test="email-archive-search"
            aria-label="搜索已归档邮件（主题、发件人或正文）"
            placeholder="搜索已归档邮件..."
            @input="onArchiveSearchInput"
          />
          <button v-if="ui.archiveQuery" type="button" class="em-clear-btn" data-sp-test="email-archive-search-clear" aria-label="清空归档搜索" @click="clearArchiveSearch">×</button>
        </div>
        <div v-if="archiveList.length > 0" class="em-mail-list">
          <div
            v-for="(email, index) in archiveList"
            :key="email.id"
            class="em-mail-card"
            :class="{ 'is-unread': !email.read && email.direction === 'incoming' }"
            role="button"
            tabindex="0"
            :data-sp-test="`email-archive-item-${index}`"
            :aria-label="`查看已归档邮件：${email.subject}`"
            @click="openMail(email)"
            @keydown.enter.prevent="openMail(email)"
          >
            <div class="em-mail-top">
              <span class="em-avatar" :style="{ background: emailTone(getEmailAvatarName(email)) }" aria-hidden="true">{{ emailInitial(getEmailAvatarName(email)) }}</span>
              <div class="em-mail-sender-block">
                <div class="em-mail-sender-line">
                  <span class="em-mail-sender">{{ getEmailSenderLine(email) }}</span>
                  <span v-if="!email.read && email.direction === 'incoming'" class="em-unread-dot" aria-label="未读"></span>
                </div>
                <div class="em-mail-address">{{ getEmailAddressLine(email) }}</div>
              </div>
              <div class="em-mail-side">
                <button
                  type="button"
                  class="em-star-btn em-star-btn--small"
                  :class="{ active: email.starred }"
                  :data-sp-test="`email-archive-star-${index}`"
                  :aria-pressed="email.starred"
                  :aria-label="email.starred ? '取消星标' : '加星标'"
                  @click.stop="toggleStar(email.id)"
                >{{ email.starred ? '★' : '☆' }}</button>
                <span class="em-mail-time">{{ email.time }}</span>
              </div>
            </div>
            <div class="em-mail-subject">{{ email.subject }}</div>
            <div class="em-mail-preview">{{ email.preview }}</div>
            <div class="em-archive-actions">
              <button type="button" class="em-mini-btn" :data-sp-test="`email-archive-restore-${index}`" @click.stop="toggleArchive(email)">取消归档</button>
              <button type="button" class="em-mini-btn em-mini-btn--danger" :data-sp-test="`email-archive-delete-${index}`" @click.stop="askDelete(email.id)">删除</button>
            </div>
          </div>
        </div>
        <div v-else class="em-empty" data-sp-test="email-archive-empty">
          <div class="em-empty-icon" aria-hidden="true">{{ ui.archiveQuery ? '🔍' : '🗂️' }}</div>
          <div class="em-empty-title">{{ ui.archiveQuery ? '没有匹配的归档邮件' : '归档是空的' }}</div>
          <div class="em-empty-desc">
            {{ ui.archiveQuery ? '换个关键词，或清空搜索看看全部归档。' : '在邮件详情里点「归档」，邮件会收进这里；随时可以取消归档或删除。' }}
          </div>
          <button v-if="ui.archiveQuery" type="button" class="em-action" @click="clearArchiveSearch">清空搜索</button>
        </div>
      </section>

      <!-- 设置 -->
      <section v-else class="em-page" data-sp-test="email-page-settings">
        <article class="em-card em-account-card">
          <span class="em-avatar em-avatar--lg" :style="{ background: emailTone(account.name) }" aria-hidden="true">{{ emailInitial(account.name) }}</span>
          <div class="em-contact-main">
            <div class="em-account-caption">当前账户 · 本机角色卡</div>
            <div class="em-contact-name" data-sp-test="email-account-name">{{ account.name }}</div>
            <div v-if="account.nickname && account.nickname !== account.name" class="em-contact-nick">昵称：{{ account.nickname }}</div>
            <div class="em-contact-mail" data-sp-test="email-account-email">{{ account.email || '未填写邮箱地址' }}</div>
            <p class="em-hint em-hint--flush">仅用于本机邮件展示与本地发送记录，不连接真实邮箱服务器。</p>
          </div>
        </article>

        <div class="em-section-title">Preferences · 邮箱偏好</div>
        <article class="em-card em-settings-card">
          <label class="em-field-label" for="em-signature">邮件签名</label>
          <textarea
            id="em-signature"
            v-model="signatureDraft"
            class="em-textarea"
            data-sp-test="email-setting-signature"
            rows="3"
            maxlength="200"
            placeholder="例如：好友昵称 · 来自小手机"
          ></textarea>
          <div class="em-setting-row">
            <span class="em-setting-hint">签名会附在写信 / 回复发出的正文末尾，并显示在写信框里。</span>
            <button type="button" class="em-action em-action--primary em-action--sm" data-sp-test="email-setting-save" @click="saveSignature">保存签名</button>
          </div>

          <div class="em-setting-divider"></div>

          <label class="em-switch-row" for="em-autoread">
            <span class="em-switch-main">
              <span class="em-switch-title">打开邮件时自动标为已读</span>
              <span class="em-setting-hint">关闭后，点开未读邮件不会自动改状态，可在详情里手动切换。</span>
            </span>
            <input
              id="em-autoread"
              type="checkbox"
              class="em-switch-input"
              data-sp-test="email-setting-autoread"
              :checked="state.settings.autoRead"
              @change="onAutoReadChange"
            />
          </label>

          <div class="em-setting-divider"></div>

          <label class="em-select-row" for="em-pagesize">
            <span class="em-switch-main">
              <span class="em-switch-title">收件箱每页显示</span>
              <span class="em-setting-hint">仅影响收件箱列表分页，不改变邮件数据。</span>
            </span>
            <select
              id="em-pagesize"
              class="em-select"
              data-sp-test="email-setting-pagesize"
              :value="state.settings.pageSize"
              @change="onPageSizeChange"
            >
              <option v-for="size in EMAIL_PAGE_SIZES" :key="size" :value="size">{{ size }} 封 / 页</option>
            </select>
          </label>
        </article>

        <div class="em-section-title">本机邮箱概览</div>
        <article class="em-card em-stats-card">
          <div class="em-stat"><div class="em-stat-num">{{ stats.inbox }}</div><div class="em-stat-label">收件箱</div></div>
          <div class="em-stat"><div class="em-stat-num em-stat-num--accent">{{ stats.unread }}</div><div class="em-stat-label">未读</div></div>
          <div class="em-stat"><div class="em-stat-num">{{ stats.starred }}</div><div class="em-stat-label">星标</div></div>
          <div class="em-stat"><div class="em-stat-num">{{ stats.archived }}</div><div class="em-stat-label">已归档</div></div>
          <div class="em-stat"><div class="em-stat-num">{{ stats.sent }}</div><div class="em-stat-label">已发送</div></div>
        </article>
        <p class="em-hint">
          邮件来自主 AI 写入的 &lt;phone_module type="email"&gt; 内容块，或你在本机写下的邮件。
          所有改动随角色卡保存，刷新/重开不会丢失。
        </p>
      </section>
    </main>

    <!-- 底栏：F7 修复 —— 四项都是真实可切换的独立页面 -->
    <nav class="em-nav" role="tablist" aria-label="邮箱导航">
      <button
        type="button"
        role="tab"
        class="em-nav-item"
        :class="{ active: ui.tab === 'inbox' && !ui.detailId }"
        :aria-selected="ui.tab === 'inbox' && !ui.detailId"
        data-sp-test="email-tab-inbox"
        @click="setTab('inbox')"
      >
        <span class="em-nav-icon" aria-hidden="true">📥</span>
        <span>收件箱</span>
        <span v-if="stats.unread > 0" class="em-nav-badge" data-sp-test="email-unread-badge">{{ stats.unread > 99 ? '99+' : stats.unread }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="em-nav-item"
        :class="{ active: ui.tab === 'contacts' && !ui.detailId }"
        :aria-selected="ui.tab === 'contacts' && !ui.detailId"
        data-sp-test="email-tab-contacts"
        @click="setTab('contacts')"
      >
        <span class="em-nav-icon" aria-hidden="true">👥</span>
        <span>联系人</span>
      </button>
      <button
        type="button"
        role="tab"
        class="em-nav-item"
        :class="{ active: ui.tab === 'archive' && !ui.detailId }"
        :aria-selected="ui.tab === 'archive' && !ui.detailId"
        data-sp-test="email-tab-archive"
        @click="setTab('archive')"
      >
        <span class="em-nav-icon" aria-hidden="true">🗂️</span>
        <span>归档</span>
        <span v-if="stats.archived > 0" class="em-nav-count">{{ stats.archived }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="em-nav-item"
        :class="{ active: ui.tab === 'settings' && !ui.detailId }"
        :aria-selected="ui.tab === 'settings' && !ui.detailId"
        data-sp-test="email-tab-settings"
        @click="setTab('settings')"
      >
        <span class="em-nav-icon" aria-hidden="true">⚙️</span>
        <span>设置</span>
      </button>
    </nav>

    <!-- 写邮件 / 回复悬浮按钮（旧版红色 ＋） -->
    <button
      v-if="!ui.detailId && !composer && ui.tab !== 'settings'"
      type="button"
      class="em-fab"
      data-sp-test="email-compose-open"
      aria-label="写邮件"
      title="写邮件"
      @click="openCompose"
    >
      <span aria-hidden="true">＋</span>
    </button>

    <!-- 写邮件 / 回复弹层 -->
    <div v-if="composer" class="em-overlay em-overlay--composer" data-sp-test="email-composer" @click.self="closeComposer">
      <section class="em-sheet" role="dialog" aria-modal="true" aria-label="写邮件">
        <header class="em-sheet-head">
          <span class="em-sheet-title">{{ composer.mode === 'reply' ? '回复邮件' : '新邮件' }}</span>
          <button type="button" class="em-sheet-close" data-sp-test="email-composer-close" aria-label="关闭写邮件" @click="closeComposer">×</button>
        </header>
        <div class="em-sheet-body">
          <div class="em-form-row">
            <label class="em-field-label" for="em-compose-to">收件人</label>
            <input
              id="em-compose-to"
              v-model="composer.to"
              type="text"
              class="em-input"
              data-sp-test="email-composer-to"
              placeholder="输入姓名或邮箱，或点下面的联系人"
              autocomplete="off"
              @input="clearComposerError"
            />
            <div v-if="composerContacts.length > 0" class="em-composer-contacts">
              <span class="em-composer-contacts-label">选择联系人：</span>
              <button
                v-for="(row, index) in composerContacts"
                :key="row.key"
                type="button"
                class="em-contact-chip"
                :data-sp-test="`email-compose-contact-${index}`"
                :title="row.email || row.name"
                @click="pickComposerContact(row)"
              >
                <span class="em-avatar em-avatar--xs" :style="{ background: row.tone }" aria-hidden="true">{{ row.initial }}</span>
                {{ row.name }}
              </button>
            </div>
          </div>
          <div class="em-form-row">
            <label class="em-field-label" for="em-compose-subject">主题 <span class="em-required">必填</span></label>
            <input
              id="em-compose-subject"
              v-model="composer.subject"
              type="text"
              class="em-input"
              data-sp-test="email-composer-subject"
              placeholder="请输入邮件主题"
              maxlength="120"
              @input="clearComposerError"
            />
          </div>
          <div class="em-form-row">
            <label class="em-field-label" for="em-compose-body">正文 <span class="em-required">必填</span></label>
            <textarea
              id="em-compose-body"
              v-model="composer.body"
              class="em-textarea em-textarea--compose"
              data-sp-test="email-composer-body"
              rows="5"
              placeholder="请输入邮件正文..."
              @input="clearComposerError"
            ></textarea>
          </div>
          <div class="em-signature-preview" data-sp-test="email-signature-preview">
            <template v-if="composerSignature">
              <span class="em-signature-label">签名（随邮件附带）</span>
              <span class="em-signature-text">—— {{ composerSignature }}</span>
            </template>
            <template v-else>
              <span class="em-signature-hint">还没有设置签名，可在「设置 → 邮件签名」里添加。</span>
            </template>
          </div>
          <div v-if="composer.error" class="em-form-error" data-sp-test="email-composer-error" role="alert">{{ composer.error }}</div>
          <div class="em-sheet-foot">
            <button
              type="button"
              class="em-action em-action--sm"
              data-sp-test="email-composer-ai"
              title="复制一段请求，发给酒馆主 AI 让它写回信"
              @click="copyAiRequest('compose')"
            >复制主 AI 请求</button>
            <button type="button" class="em-action" data-sp-test="email-composer-cancel" @click="closeComposer">取消</button>
            <button type="button" class="em-action em-action--primary em-action--send" data-sp-test="email-composer-send" @click="submitComposer">发送</button>
          </div>
        </div>
      </section>
    </div>

    <!-- 删除二次确认（应用内弹层，不用 window.confirm） -->
    <div v-if="ui.confirmDeleteId" class="em-overlay em-overlay--confirm" data-sp-test="email-delete-dialog" @click.self="cancelDelete">
      <section class="em-confirm" role="dialog" aria-modal="true" aria-label="确认删除邮件">
        <div class="em-confirm-icon" aria-hidden="true">🗑️</div>
        <div class="em-confirm-title">删除这封邮件？</div>
        <div class="em-confirm-desc">
          「{{ emailToDelete?.subject || '未知邮件' }}」<br />
          只会从本机邮箱移除，不会撤回已发出的内容，也无法恢复。
        </div>
        <div class="em-confirm-actions">
          <button type="button" class="em-action" data-sp-test="email-delete-cancel" @click="cancelDelete">取消</button>
          <button type="button" class="em-action em-action--danger" data-sp-test="email-delete-confirm" @click="confirmDelete">确认删除</button>
        </div>
      </section>
    </div>

    <div v-if="toast" class="em-toast" data-sp-test="email-toast" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped>
.em-app {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #fff1f3 0%, #fef8f9 52%, #f7f9ff 100%);
  color: #4a3340;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
}
.em-app *,
.em-app *::before,
.em-app *::after {
  box-sizing: border-box;
}
.em-app button,
.em-app input,
.em-app textarea,
.em-app select {
  font-family: inherit;
}
.em-app input,
.em-app textarea {
  user-select: text;
  -webkit-user-select: text;
}
.em-header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 38px 14px 8px;
  min-height: 84px;
}
.em-round-btn {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 160, 170, 0.35);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #f06a7c;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(224, 110, 130, 0.14);
  transition: transform 0.15s ease, background 0.15s ease;
  padding: 0;
}
.em-round-btn:active { transform: scale(0.94); }
.em-round-btn--soft { color: #f07988; }
.em-title {
  margin: 0;
  flex: 1 1 auto;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  color: #7a3c48;
  letter-spacing: 0.4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.em-header-side {
  width: 34px;
  flex: 0 0 34px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.em-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 2px 12px 92px;
  scrollbar-width: thin;
  scrollbar-color: rgba(240, 150, 160, 0.45) transparent;
}
.em-page {
  display: flex;
  flex-direction: column;
  gap: 9px;
  animation: em-fade 0.18s ease;
}
@keyframes em-fade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
.em-toolbar {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.em-search-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 10px;
  border: 1px solid rgba(255, 170, 180, 0.55);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 2px 8px rgba(224, 130, 145, 0.07);
}
.em-search-icon { display: flex; color: #ef8d9a; flex: none; }
.em-search-input {
  flex: 1 1 auto;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #5a3d47;
  font-size: 12.5px;
  padding: 0;
}
.em-search-input::placeholder { color: #c2a0a8; }
.em-clear-btn {
  flex: none;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: #ffe4e7;
  color: #e27080;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.em-filter-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.em-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid rgba(255, 175, 185, 0.45);
  border-radius: 999px;
  padding: 4px 11px;
  background: rgba(255, 255, 255, 0.72);
  color: #a26b76;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.em-chip.active {
  background: linear-gradient(135deg, #ff818f, #ff6b7e);
  border-color: transparent;
  color: #ffffff;
  box-shadow: 0 3px 8px rgba(255, 108, 128, 0.28);
}
.em-chip-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.3);
  font-size: 9.5px;
  line-height: 1;
}
.em-chip:not(.active) .em-chip-count { background: #ffe6e9; color: #e97384; }
.em-summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 3px;
  color: #b18a93;
  font-size: 10.5px;
  line-height: 1.5;
}
.em-summary-row--top { padding-top: 4px; color: #a1818a; }
.em-mail-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.em-mail-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 11px 12px 10px;
  border: 1px solid rgba(255, 190, 198, 0.45);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(224, 138, 150, 0.07);
  cursor: pointer;
  text-align: left;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
.em-mail-card:hover { border-color: rgba(255, 165, 176, 0.8); box-shadow: 0 4px 14px rgba(224, 138, 150, 0.12); }
.em-mail-card:active { transform: scale(0.992); }
.em-mail-card.is-unread {
  background: linear-gradient(135deg, #fffafa 0%, #ffffff 70%);
  border-color: rgba(255, 150, 164, 0.65);
}
.em-mail-card.is-unread::before {
  content: '';
  position: absolute;
  left: 0;
  top: 16px;
  bottom: 16px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: linear-gradient(180deg, #ff7b8c, #ff9b6b);
}
.em-mail-card--compact { gap: 2px; }
.em-mail-top {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}
.em-avatar {
  flex: 0 0 38px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0;
  overflow: hidden;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.35);
  user-select: none;
}
.em-avatar--lg { flex-basis: 46px; width: 46px; height: 46px; font-size: 18px; }
.em-avatar--sm { flex-basis: 28px; width: 28px; height: 28px; font-size: 12px; }
.em-avatar--xs { flex-basis: 18px; width: 18px; height: 18px; font-size: 10px; box-shadow: none; }
.em-avatar > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  display: block;
}
.em-toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
/* AI 取信的结果 / 错误提示条（比 toast 停留更久，错误可读）。 */
.em-ai-notice {
  margin: 6px 0 0;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid rgba(240, 106, 124, 0.35);
  color: #8a4351;
  font-size: 12px;
}
.em-mail-sender-block {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.em-mail-sender-line {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  min-width: 0;
}
.em-mail-sender {
  font-size: 13.5px;
  font-weight: 600;
  color: #6e3d49;
  overflow-wrap: anywhere;
}
.em-mail-card.is-unread .em-mail-sender { font-weight: 800; color: #d9586e; }
.em-unread-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff5b73;
  flex: none;
  box-shadow: 0 0 0 2px rgba(255, 91, 115, 0.14);
}
.em-paperclip { font-size: 11px; line-height: 1; opacity: 0.85; }
.em-mail-address {
  margin-top: 1px;
  font-size: 10px;
  color: #b39aa1;
  font-style: italic;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.em-mail-side {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}
.em-mail-time {
  flex: none;
  font-size: 10px;
  color: #ad8b93;
  font-weight: 400;
  white-space: nowrap;
}
.em-star-btn {
  flex: none;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: #d9c0c5;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: transform 0.12s ease, color 0.12s ease;
}
.em-star-btn:hover { color: #ffbf4a; transform: scale(1.08); }
.em-star-btn.active { color: #ffb400; text-shadow: 0 1px 3px rgba(255, 162, 0, 0.25); }
.em-star-btn--small { width: 22px; height: 22px; font-size: 16px; }
.em-mail-subject {
  margin-top: 5px;
  font-size: 13px;
  font-weight: 600;
  color: #573540;
  overflow-wrap: anywhere;
  line-height: 1.45;
}
.em-mail-card.is-unread .em-mail-subject { font-weight: 700; }
.em-mail-preview {
  font-size: 11.5px;
  line-height: 1.55;
  color: #9b7c84;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.em-mail-foot {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 3px;
  flex-wrap: wrap;
}
.em-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}
.em-tag--origin { background: #f1f4fb; color: #8093b8; }
.em-tag--read { background: #edf7ef; color: #4e9a66; }
.em-tag--unread { background: #fff0f1; color: #e35f74; }
.em-tag--archive { background: #f3f0fa; color: #8a7ab8; }
.em-tag--sent { background: #eef5fd; color: #5e8bc9; }
.em-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 4px 0 2px;
}
.em-pager-btn {
  border: 1px solid rgba(255, 175, 185, 0.6);
  border-radius: 999px;
  background: #ffffff;
  color: #f06d80;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 12px;
  cursor: pointer;
}
.em-pager-btn:disabled { opacity: 0.4; cursor: default; }
.em-pager-info { font-size: 10.5px; color: #b18a93; }
.em-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 30px 18px;
  border: 1px dashed #f4c9cf;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.65);
  text-align: center;
}
.em-empty-icon { font-size: 30px; line-height: 1.2; }
.em-empty-title { font-size: 14px; font-weight: 700; color: #6f4350; }
.em-empty-desc { font-size: 11.5px; line-height: 1.65; color: #a7868e; max-width: 250px; }
.em-hint {
  margin: 2px 2px 0;
  font-size: 10.5px;
  line-height: 1.65;
  color: #b2949c;
  overflow-wrap: anywhere;
}
.em-hint--center { text-align: center; }
.em-hint--flush { margin: 4px 0 0; }
.em-demo-note {
  padding: 6px 9px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.6);
  border: 1px dashed #f2d0d5;
  text-align: center;
}
.em-link-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #f06a7d;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  padding: 4px 2px;
}
.em-card {
  padding: 13px 14px;
  border: 1px solid rgba(255, 190, 198, 0.5);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 2px 10px rgba(224, 138, 150, 0.07);
}
.em-detail-back { margin-bottom: 1px; }
.em-detail-sender-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.em-detail-sender-main {
  flex: 1 1 auto;
  min-width: 0;
}
.em-detail-sender-name {
  font-size: 14px;
  font-weight: 700;
  color: #e15a70;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.em-detail-sender-mail {
  margin-top: 1px;
  font-size: 10.5px;
  font-style: italic;
  color: #a88991;
  overflow-wrap: anywhere;
}
.em-detail-subject {
  margin: 12px 0 5px;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.5;
  color: #4d3039;
  overflow-wrap: anywhere;
}
.em-detail-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  font-size: 10.5px;
  color: #ab8b93;
}
.em-detail-body { padding: 15px 15px 16px; }
.em-detail-text {
  font-size: 13px;
  line-height: 1.82;
  color: #5a3c45;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
  -webkit-user-select: text;
}
.em-attachment {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  background: linear-gradient(135deg, #fff8f8, #ffffff);
}
.em-attachment-icon {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffe9eb;
  color: #f06d80;
}
.em-attachment-info { flex: 1 1 auto; min-width: 0; }
.em-attachment-name { font-size: 13px; font-weight: 600; color: #5c3943; overflow-wrap: anywhere; }
.em-attachment-size { font-size: 10.5px; color: #a98b93; margin-top: 1px; overflow-wrap: anywhere; }
.em-attachment-note {
  flex: none;
  border: 1px solid transparent;
  font-family: inherit;
  padding: 3px 8px;
  border-radius: 999px;
  background: #f1f4fb;
  color: #8293b3;
  font-size: 9.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}
.em-attachment-note:hover { background: #e6ecf9; color: #5c7299; }
.em-attachment-note:active { transform: scale(0.96); }
.em-action-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding: 2px 0;
}
.em-action {
  border: 1px solid #f1c7cd;
  border-radius: 999px;
  background: #ffffff;
  color: #b26c78;
  font-size: 11.5px;
  font-weight: 700;
  padding: 7px 13px;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.12s ease;
  white-space: nowrap;
}
.em-action:hover { background: #fff7f8; }
.em-action:active { transform: scale(0.96); }
.em-action--primary {
  border-color: transparent;
  background: linear-gradient(135deg, #ff7a8a, #ff6077);
  color: #ffffff;
  box-shadow: 0 3px 9px rgba(255, 106, 126, 0.28);
}
.em-action--primary:hover { background: linear-gradient(135deg, #ff8795, #ff6a80); }
.em-action--danger { border-color: #f3c4c4; color: #d45b5b; }
.em-action--danger:hover { background: #fff5f5; }
.em-action--sm { padding: 5px 11px; font-size: 11px; }
.em-action--send { padding: 8px 22px; }
.em-mini-btn {
  border: 1px solid #f1c7cd;
  border-radius: 999px;
  background: #fff;
  color: #b26c78;
  font-size: 10.5px;
  font-weight: 700;
  padding: 4px 10px;
  cursor: pointer;
}
.em-mini-btn--danger { border-color: #f3c4c4; color: #d45b5b; }
.em-mini-btn:disabled { opacity: 0.45; cursor: default; }
.em-archive-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  margin-top: 4px;
}
.em-contact-list { display: flex; flex-direction: column; gap: 7px; }
.em-contact-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid rgba(255, 190, 198, 0.45);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
  text-align: left;
  cursor: pointer;
  color: inherit;
  box-shadow: 0 2px 8px rgba(224, 138, 150, 0.06);
}
.em-contact-row:active { transform: scale(0.993); }
.em-contact-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.em-contact-row-top { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
.em-contact-row-name { font-size: 13.5px; font-weight: 700; color: #5c3943; }
.em-contact-row-nick { font-size: 10.5px; color: #b18f98; }
.em-contact-row-mail { font-size: 10.5px; color: #a98891; overflow-wrap: anywhere; }
.em-contact-row-side { flex: none; display: flex; align-items: center; gap: 4px; }
.em-contact-arrow { color: #d6b5bc; font-size: 17px; line-height: 1; }
.em-contact-card { display: flex; align-items: flex-start; gap: 11px; flex-wrap: wrap; }
.em-contact-main { flex: 1 1 150px; min-width: 0; }
.em-contact-name { font-size: 16px; font-weight: 700; color: #5b3741; line-height: 1.4; overflow-wrap: anywhere; }
.em-contact-nick { font-size: 11px; color: #ad8a93; margin-top: 1px; }
.em-contact-mail { font-size: 11px; color: #a4818b; margin-top: 2px; overflow-wrap: anywhere; }
.em-contact-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.em-contact-write { align-self: center; }
.em-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 2px 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #b18a93;
}
.em-section-title span { font-weight: 500; letter-spacing: 0; color: #bda1a8; }
.em-account-card { display: flex; align-items: flex-start; gap: 11px; }
.em-account-caption { font-size: 10px; font-weight: 700; letter-spacing: 0.06em; color: #e07b8c; margin-bottom: 2px; }
.em-settings-card { display: flex; flex-direction: column; gap: 8px; }
.em-field-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  color: #8e5965;
  margin-bottom: 3px;
}
.em-required { font-size: 9px; font-weight: 600; color: #e27987; background: #fff0f1; border-radius: 999px; padding: 1px 6px; }
.em-input,
.em-textarea,
.em-select {
  width: 100%;
  border: 1px solid #f0c9cf;
  border-radius: 11px;
  background: #ffffff;
  color: #5a3b44;
  font-size: 12.5px;
  line-height: 1.55;
  padding: 8px 10px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.em-input:focus,
.em-textarea:focus,
.em-select:focus {
  border-color: #ff9aa6;
  box-shadow: 0 0 0 3px rgba(255, 145, 160, 0.16);
}
.em-textarea { resize: none; display: block; }
.em-textarea--compose { min-height: 96px; resize: vertical; }
.em-select { width: auto; min-width: 94px; padding: 6px 8px; }
.em-setting-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 5px; }
.em-setting-hint { font-size: 10.5px; line-height: 1.55; color: #ac8c94; }
.em-setting-divider { height: 1px; background: #f7e2e5; margin: 3px 0; }
.em-switch-row,
.em-select-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}
.em-switch-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.em-switch-title { font-size: 12.5px; font-weight: 600; color: #603c46; }
.em-switch-input {
  flex: none;
  width: 18px;
  height: 18px;
  accent-color: #ff6b80;
  cursor: pointer;
}
.em-stats-card {
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: 4px;
  padding: 11px 8px;
}
.em-stat { flex: 1 1 0; text-align: center; }
.em-stat-num { font-size: 17px; font-weight: 800; color: #75414e; line-height: 1.3; }
.em-stat-num--accent { color: #ff5d76; }
.em-stat-label { font-size: 9.5px; color: #b1939b; margin-top: 1px; }
.em-nav {
  flex: none;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  padding: 7px 6px 10px;
  background: linear-gradient(to right, #ffebee, #fef6f7 55%, #f6f8ff);
  border-top: 1px solid #ffd9de;
  box-shadow: 0 -3px 10px rgba(224, 138, 150, 0.06);
  z-index: 20;
}
.em-nav-item {
  position: relative;
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: none;
  background: transparent;
  color: #cf8f9a;
  font-size: 10.5px;
  font-weight: 700;
  padding: 4px 2px 3px;
  cursor: pointer;
  border-radius: 11px;
  transition: color 0.15s ease, background 0.15s ease;
  min-width: 0;
}
.em-nav-item:hover { background: rgba(255, 255, 255, 0.5); }
.em-nav-item.active { color: #ff5c74; }
.em-nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  border-radius: 2px;
  background: #ff6077;
}
.em-nav-icon { font-size: 17px; line-height: 1.2; filter: saturate(0.85); }
.em-nav-item.active .em-nav-icon { filter: saturate(1.1); }
.em-nav-badge {
  position: absolute;
  top: 0;
  left: calc(50% + 7px);
  min-width: 15px;
  height: 15px;
  padding: 0 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #ff5c74;
  color: #ffffff;
  font-size: 9px;
  line-height: 1;
  font-weight: 700;
  box-shadow: 0 1px 4px rgba(255, 92, 116, 0.35);
}
.em-nav-count {
  position: absolute;
  top: 1px;
  left: calc(50% + 8px);
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #e8ddfb;
  color: #7a64b5;
  font-size: 8.5px;
  line-height: 1;
  font-weight: 700;
}
.em-fab {
  position: absolute;
  right: 14px;
  bottom: 80px;
  z-index: 25;
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff848f, #ff5f78);
  color: #ffffff;
  font-size: 25px;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 5px 14px rgba(255, 95, 120, 0.38);
  transition: transform 0.15s ease;
  padding: 0;
}
.em-fab:active { transform: scale(0.93); }
.em-overlay {
  position: absolute;
  inset: 0;
  z-index: 50;
  display: flex;
  background: rgba(70, 42, 52, 0.34);
  backdrop-filter: blur(2px);
}
.em-overlay--composer { align-items: flex-end; justify-content: center; }
.em-overlay--confirm { align-items: center; justify-content: center; padding: 18px; }
.em-sheet {
  width: 100%;
  max-height: 90%;
  display: flex;
  flex-direction: column;
  border-radius: 20px 20px 0 0;
  background: #fffafb;
  box-shadow: 0 -10px 30px rgba(93, 48, 62, 0.18);
  overflow: hidden;
  animation: em-sheet-up 0.2s ease;
}
@keyframes em-sheet-up {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.em-sheet-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 16px 9px;
  border-bottom: 1px solid #f8e4e7;
}
.em-sheet-title { font-size: 15px; font-weight: 700; color: #7b3f4c; }
.em-sheet-close {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: #ffecef;
  color: #e07382;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.em-sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 11px 15px 15px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.em-form-row { display: flex; flex-direction: column; }
.em-composer-contacts { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.em-composer-contacts-label { font-size: 10px; color: #b3949d; }
.em-contact-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid #f1cdd3;
  border-radius: 999px;
  background: #ffffff;
  color: #8c5a66;
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px 2px 3px;
  cursor: pointer;
  max-width: 100%;
}
.em-contact-chip:active { background: #fff0f2; }
.em-signature-preview {
  padding: 7px 9px;
  border-radius: 10px;
  background: #fff3f5;
  border: 1px dashed #f4ccd3;
  font-size: 10.5px;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.em-signature-label { font-weight: 700; color: #b77783; }
.em-signature-text { color: #9f6d78; white-space: pre-wrap; overflow-wrap: anywhere; }
.em-signature-hint { color: #b3949c; }
.em-form-error {
  padding: 6px 9px;
  border-radius: 9px;
  background: #fff0f0;
  color: #cf4d55;
  font-size: 11.5px;
  line-height: 1.5;
}
.em-sheet-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 3px;
}
.em-confirm {
  width: min(290px, 100%);
  padding: 18px 17px 15px;
  border-radius: 17px;
  background: #fffafb;
  text-align: center;
  box-shadow: 0 12px 35px rgba(93, 48, 62, 0.24);
  animation: em-pop 0.16s ease;
}
@keyframes em-pop {
  from { transform: scale(0.94); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.em-confirm-icon { font-size: 26px; line-height: 1.2; margin-bottom: 5px; }
.em-confirm-title { font-size: 15px; font-weight: 700; color: #713d49; margin-bottom: 5px; }
.em-confirm-desc { font-size: 11.5px; line-height: 1.65; color: #9d7a84; overflow-wrap: anywhere; }
.em-confirm-actions { display: flex; justify-content: center; gap: 8px; margin-top: 13px; }
.em-toast {
  position: absolute;
  left: 50%;
  bottom: 76px;
  transform: translateX(-50%);
  z-index: 70;
  max-width: calc(100% - 32px);
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(72, 42, 52, 0.92);
  color: #ffffff;
  font-size: 11px;
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 4px 14px rgba(60, 30, 40, 0.22);
  pointer-events: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (prefers-reduced-motion: reduce) {
  .em-page, .em-sheet, .em-confirm { animation: none; }
}
</style>
