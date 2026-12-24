<script setup lang="ts">
/**
 * 辅助功能 · 人物生成界面。
 *
 * 流程：辅助功能菜单 →「人物生成」表单 →（本地整理）生成草稿 → 预览 / 编辑 → 加入手机通讯录。
 * 真实口径：这里的「生成草稿」只做本地结构化整理，不调用 AI、不编造字段、不冒充生成结果。
 * AI 写入由酒馆主 AI 的 plot_characters 内容块 ingest 进入「生成历史」，同样只在这里预览/确认，
 * 不会自动改联系人。添加联系人后才写入 `state.profile.contacts` 并调用 scheduleSave。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { generatePlotCharacters, writePlotCharactersToWorldbook, type PlotCharacterPayload } from './generation';
import {
  CHARACTER_FORM_FIELDS,
  ROLE_CODE_MAX,
  addDraftToPhoneState,
  buildCharacterGenerationPrompt,
  checkDraftCompleteness,
  deleteCharacterDraft,
  draftDisplayName,
  emptyCharacterForm,
  fillUnknownAsPending,
  findNextRoleCode,
  formatRoleCode,
  formFromDraft,
  generateLocalCharacterDraft,
  normalizeUtilityState,
  selectCharacterDraft,
  serializeDraftSetting,
  updateCharacterDraft,
  usedRoleCodes,
  type CharacterDraft,
  type CharacterForm,
  type UtilityState,
} from './view-model';

type UnknownRecord = Record<string, unknown>;
type FieldDef = (typeof CHARACTER_FORM_FIELDS)[number];

function recordOf(value: unknown): UnknownRecord | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as UnknownRecord) : null;
}

// ---------------------------------------------------------------------------
// 数据接入
// ---------------------------------------------------------------------------
const utilityRaw = computed<unknown>(() => phoneStore.state?.modules?.utility);
const model = computed(() => normalizeUtilityState(utilityRaw.value));
const drafts = computed<CharacterDraft[]>(() => model.value.drafts);
const activeDraft = computed<CharacterDraft | null>(
  () => drafts.value.find(draft => draft.id === model.value.selectedDraftId) ?? drafts.value[0] ?? null,
);
const contacts = computed<unknown[]>(() => {
  const list = phoneStore.state?.profile?.contacts;
  return Array.isArray(list) ? list : [];
});
const nextRoleCode = computed(() => findNextRoleCode(contacts.value));
const usedCount = computed(() => usedRoleCodes(contacts.value).size);
const nextRoleCodeText = computed(() => (
  nextRoleCode.value === null ? '无可用角色码' : `${formatRoleCode(nextRoleCode.value)}（${nextRoleCode.value}）`
));

function persist(next: UtilityState): void {
  if (!phoneStore.state) return;
  setModuleState(phoneStore.state, 'utility', next);
  scheduleSave();
}

// ---------------------------------------------------------------------------
// 页面 / 提示
// ---------------------------------------------------------------------------
const page = ref<'menu' | 'generator'>('menu');
const scrollEl = ref<HTMLElement | null>(null);
const previewEl = ref<HTMLElement | null>(null);
const feedback = ref('');
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

function flash(message: string): void {
  feedback.value = message;
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.value = ''; feedbackTimer = null; }, 2600);
}

function scrollTop(): void {
  void nextTick(() => {
    if (scrollEl.value) scrollEl.value.scrollTop = 0;
  });
}

function scrollToPreview(): void {
  void nextTick(() => {
    const el = previewEl.value;
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function openGenerator(): void {
  page.value = 'generator';
  formError.value = '';
  contactError.value = '';
  deleteDraftId.value = null;
  deleteSource.value = null;
  previewOpen.value = Boolean(activeDraft.value);
  scrollTop();
}

function backToMenu(): void {
  page.value = 'menu';
  formError.value = '';
  contactError.value = '';
  deleteDraftId.value = null;
  deleteSource.value = null;
  scrollTop();
}

// ---------------------------------------------------------------------------
// 表单
// ---------------------------------------------------------------------------
const form = reactive<CharacterForm>(emptyCharacterForm());
const editingId = ref<string | null>(null);
const formError = ref('');
const copyStatus = ref('');
const previewOpen = ref(false);

const editingName = computed(() => {
  if (!editingId.value) return '';
  const found = drafts.value.find(draft => draft.id === editingId.value);
  return found ? draftDisplayName(found) : '草稿';
});

function fieldsByKeys(keys: Array<keyof CharacterForm>): FieldDef[] {
  return keys.map(key => CHARACTER_FORM_FIELDS.find(field => field.key === key)).filter((field): field is FieldDef => Boolean(field));
}

interface FormSection {
  key: string;
  title: string;
  hint: string;
  fields: FieldDef[];
}

const sections: FormSection[] = [
  {
    key: 'basic',
    title: '基础信息',
    hint: '姓名 / 网名 / 身份 / 整体印象',
    fields: fieldsByKeys(['overallRequirement', 'name', 'nickname', 'identity', 'impression']),
  },
  {
    key: 'appearance',
    title: '外貌',
    hint: '发色 / 发型 / 刘海 / 瞳色 / 肤色 / 身高 / 体型 / 显著特征',
    fields: fieldsByKeys(['hairColor', 'hairStyle', 'bangs', 'eyeColor', 'skinTone', 'height', 'build', 'traits']),
  },
  {
    key: 'personality',
    title: '性格与经历',
    hint: 'MBTI / 性格关键词 / 弱点 / 内在矛盾 / 关键经历',
    fields: fieldsByKeys(['mbti', 'keywords', 'flaw', 'contradiction', 'experience']),
  },
  {
    key: 'relations',
    title: '关系',
    hint: '与 {{user}} 及其他人物的关系、状态、备注',
    fields: fieldsByKeys(['relType', 'relStatus', 'relNotes', 'otherRelations']),
  },
  {
    key: 'contact',
    title: '联系与风格',
    hint: '邮箱 / 网络聊天风格 / 绘图描述（均可留空）',
    fields: fieldsByKeys(['email', 'onlineStyle', 'traitsTags', 'traitsNatural']),
  },
];

function fillPending(): void {
  if (!phoneStore.state) {
    formError.value = '角色卡尚未就绪，请稍后再试';
    return;
  }
  const result = fillUnknownAsPending(form);
  Object.assign(form, result.form);
  formError.value = '';
  flash(
    result.filled.length > 0
      ? `已把 ${result.filled.length} 个空字段填为「待定」，仍可继续修改（姓名/网名/邮箱保持留空）`
      : '没有空字段需要填写',
  );
}

function resetForm(): void {
  Object.assign(form, emptyCharacterForm());
  editingId.value = null;
  formError.value = '';
  copyStatus.value = '';
  flash('表单已清空');
}

function cancelEdit(): void {
  editingId.value = null;
  Object.assign(form, emptyCharacterForm());
  formError.value = '';
  copyStatus.value = '';
  flash('已取消编辑并清空表单');
}

function submitForm(): void {
  if (!phoneStore.state) {
    formError.value = '角色卡尚未就绪，请稍后再试';
    return;
  }
  formError.value = '';
  contactError.value = '';
  const editing = editingId.value;
  const result = editing
    ? updateCharacterDraft(utilityRaw.value, editing, form, Date.now())
    : generateLocalCharacterDraft(utilityRaw.value, form, Date.now());
  if (result.error || !result.draft) {
    formError.value = result.error || '保存草稿失败，请检查填写内容';
    return;
  }
  persist(result.state);
  editingId.value = null;
  previewOpen.value = true;
  deleteDraftId.value = null;
  deleteSource.value = null;
  flash(editing ? '草稿已更新' : '已生成草稿（本地整理，未调用 AI）');
  scrollToPreview();
}

function editActiveDraft(): void {
  const draft = activeDraft.value;
  if (!draft) return;
  Object.assign(form, formFromDraft(draft));
  editingId.value = draft.id;
  formError.value = '';
  contactError.value = '';
  copyStatus.value = '';
  flash('已把草稿载入表单，修改后点「保存草稿修改」');
  scrollTop();
}

// ---------------------------------------------------------------------------
// 预览
// ---------------------------------------------------------------------------
interface PreviewRow {
  key: string;
  label: string;
  value: string;
}

const previewRows = computed<PreviewRow[]>(() => {
  const draft = activeDraft.value;
  if (!draft) return [];
  const rows: PreviewRow[] = [];
  const push = (key: string, label: string, value: string): void => {
    const text = value.trim();
    if (text) rows.push({ key, label, value: text });
  };
  push('identity', '身份', draft.identity);
  push('overallRequirement', '整体要求', draft.overallRequirement);
  push('impression', '整体印象', draft.appearance.impression);

  const common = draft.appearance.common;
  const appearanceLabels: Array<[keyof typeof common, string]> = [
    ['hairColor', '发色'], ['hairStyle', '发型'], ['bangs', '刘海'], ['eyeColor', '瞳色'],
    ['skinTone', '肤色'], ['height', '身高/比例'], ['build', '体型'],
  ];
  push(
    'appearance',
    '外貌',
    appearanceLabels
      .filter(([key]) => common[key].trim() !== '')
      .map(([key, label]) => `${label}：${common[key].trim()}`)
      .join('；'),
  );
  if (draft.appearance.traits.length > 0) push('traits', '显著特征', draft.appearance.traits.join('；'));

  const personality = draft.personality;
  const personalityParts: string[] = [];
  if (personality.mbti) personalityParts.push(`MBTI：${personality.mbti}`);
  if (personality.keywords.length > 0) personalityParts.push(`关键词：${personality.keywords.join('、')}`);
  if (personality.flaw) personalityParts.push(`核心弱点：${personality.flaw}`);
  if (personality.contradiction) personalityParts.push(`内在矛盾：${personality.contradiction}`);
  push('personality', '性格', personalityParts.join('；'));

  if (draft.experience.length > 0) {
    push('experience', '关键经历', draft.experience.map((item, index) => `${index + 1}. ${item}`).join('\n'));
  }
  if (draft.relationships.length > 0) {
    push(
      'relationships',
      '关系',
      draft.relationships
        .map(item => {
          const who = item.with || '（未注明对象）';
          const detail = [item.type, item.status, item.notes].filter(Boolean).join('；');
          return `与 ${who}：${detail || '（未填写）'}`;
        })
        .join('\n'),
    );
  }
  push('email', '邮箱', draft.email);
  push('onlineStyle', '网络聊天风格', draft.onlineStyle);
  push('traitsTags', '绘图 traitsTags', draft.imageGen.traitsTags);
  push('traitsNatural', '绘图 traitsNatural', draft.imageGen.traitsNatural);
  return rows;
});

// ---------------------------------------------------------------------------
// 通讯录
// ---------------------------------------------------------------------------
const contactError = ref('');

function findContactForDraft(draft: CharacterDraft | null): UnknownRecord | null {
  if (!draft) return null;
  const draftName = draft.name.trim() || draft.nickname.trim() || '未命名角色';
  const draftNick = draft.nickname.trim() || draftName;
  for (const item of contacts.value) {
    const contact = recordOf(item);
    if (!contact) continue;
    if (draft.addedContactId && contact.id === draft.addedContactId) return contact;
    const name = typeof contact.name === 'string' ? contact.name.trim() : '';
    const nick = typeof contact.nickname === 'string' ? contact.nickname.trim() : '';
    if ((name && (name === draftName || name === draftNick)) || (nick && (nick === draftName || nick === draftNick))) return contact;
  }
  return null;
}

const activeContact = computed<UnknownRecord | null>(() => findContactForDraft(activeDraft.value));

/** 旧版硬性要求自检（experience≥3 / relationships≥3 / 含 {{user}}）；只提示，不阻止保存。 */
const completenessIssues = computed(() => checkDraftCompleteness(activeDraft.value));

function isInContacts(draft: CharacterDraft): boolean {
  return Boolean(findContactForDraft(draft));
}

function contactRoleCode(contact: UnknownRecord | null): number | null {
  if (!contact) return null;
  const code = contact.roleCode;
  return typeof code === 'number' && Number.isFinite(code) ? code : null;
}

const activeRoleCodeText = computed(() => {
  const code = contactRoleCode(activeContact.value);
  return code === null ? '未分配' : formatRoleCode(code);
});

function contactName(contact: UnknownRecord | null): string {
  if (!contact) return '';
  if (typeof contact.name === 'string' && contact.name.trim()) return contact.name.trim();
  if (typeof contact.nickname === 'string' && contact.nickname.trim()) return contact.nickname.trim();
  return '未命名联系人';
}

function saveContact(): void {
  const state = phoneStore.state;
  const draft = activeDraft.value;
  if (!state || !draft) return;
  contactError.value = '';
  const result = addDraftToPhoneState(state, draft.id, Date.now());
  if (result.error) {
    contactError.value = result.error;
    flash(result.error);
    return;
  }
  scheduleSave();
  if (result.added && result.contact) {
    flash(`已加入手机通讯录：${result.contact.name} · 角色码 ${formatRoleCode(result.contact.roleCode)}`);
  } else if (result.already) {
    const code = contactRoleCode(result.contact as unknown as UnknownRecord | null);
    const filledNote = result.filled.length > 0 ? `；仅补空了 ${result.filled.join('、')}` : '';
    flash(`该角色已在通讯录中${code === null ? '' : `（角色码 ${formatRoleCode(code)}）`}，没有重复添加${filledNote}`);
  } else {
    flash('已在通讯录中');
  }
}

// ---------------------------------------------------------------------------
// 历史草稿：打开 / 删除
// ---------------------------------------------------------------------------
const deleteDraftId = ref<string | null>(null);
const deleteSource = ref<'preview' | 'history' | null>(null);

function askDeleteDraft(draftId: string, source: 'preview' | 'history'): void {
  deleteDraftId.value = draftId;
  deleteSource.value = source;
  contactError.value = '';
}

function cancelDeleteDraft(): void {
  deleteDraftId.value = null;
  deleteSource.value = null;
}

function confirmDeleteDraft(draftId: string): void {
  if (!phoneStore.state) return;
  const wasActive = activeDraft.value?.id === draftId;
  const result = deleteCharacterDraft(utilityRaw.value, draftId, Date.now());
  deleteDraftId.value = null;
  deleteSource.value = null;
  if (result.error) {
    flash(result.error);
    return;
  }
  persist(result.state);
  if (editingId.value === draftId) editingId.value = null;
  if (wasActive) previewOpen.value = false;
  flash('草稿已删除（通讯录里已加入的联系人不受影响）');
}

function openDraft(draft: CharacterDraft): void {
  if (!phoneStore.state) return;
  const result = selectCharacterDraft(utilityRaw.value, draft.id, Date.now());
  if (result.error || !result.draft) {
    flash(result.error || '草稿不存在或已被删除');
    return;
  }
  persist(result.state);
  page.value = 'generator';
  previewOpen.value = true;
  editingId.value = null;
  formError.value = '';
  contactError.value = '';
  copyStatus.value = '';
  deleteDraftId.value = null;
  deleteSource.value = null;
  scrollToPreview();
}

// ---------------------------------------------------------------------------
// 复制（提示词 / 设定文本），与日记页同一套安全 fallback
// ---------------------------------------------------------------------------
async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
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

async function copyPrompt(): Promise<void> {
  const ok = await copyText(buildCharacterGenerationPrompt(form));
  copyStatus.value = ok
    ? '已复制提示词。把它发给酒馆主 AI，它回复里的 plot_characters 内容块会自动出现在「生成历史」，确认后再加入通讯录。'
    : '复制失败：可手动长按选择提示词，或直接把填写的信息告诉主 AI。';
  flash(ok ? '已复制给主 AI 的提示词' : '复制失败');
}

async function copyDraftSetting(): Promise<void> {
  const draft = activeDraft.value;
  if (!draft) return;
  const ok = await copyText(serializeDraftSetting(draft));
  copyStatus.value = ok ? '已复制当前草稿的设定文本。' : '复制失败：请稍后重试。';
  flash(ok ? '已复制设定文本' : '复制失败');
}

// ---------------------------------------------------------------------------
// AI 生成人物设定（1.0.0：外部 AI 生成 1–3 个人物 → 填充现有草稿/预览；
// 可选勾选「同时写入世界书」→ 往主世界书写 constant 条目，与旧版一致）
// ---------------------------------------------------------------------------
const generatingAi = ref(false);
const generateAiNotice = ref('');
const generateAiNoticeOk = ref(false);
const generateAiWriteWorldbook = ref(false);
let generateAiAlive = true;

async function runGenerateAi(): Promise<void> {
  if (generatingAi.value) return;
  generatingAi.value = true;
  generateAiNotice.value = '';
  generateAiNoticeOk.value = false;
  try {
    const result = await generatePlotCharacters();
    if (!generateAiAlive) return; // 组件可能已卸载：不碰已卸载的 DOM
    if (!result.ok) {
      generateAiNoticeOk.value = false;
      generateAiNotice.value = result.error ?? '生成失败，请稍后再试。';
      return;
    }
    const characters = result.characters ?? [];
    let notice = `已通过 AI 生成 ${characters.length} 个人物，写入草稿预览（确认后可加入通讯录）`;
    if (generateAiWriteWorldbook.value) {
      const saved = await writePlotCharactersToWorldbook(characters as PlotCharacterPayload[]);
      if (!generateAiAlive) return;
      if (saved.ok) {
        notice += `；已写入世界书「${saved.bookName}」（${saved.written ?? 0} 条）`;
      } else {
        generateAiNoticeOk.value = false;
        generateAiNotice.value = `${notice}。但世界书写入失败：${saved.error ?? '未知原因'}`;
        return;
      }
    }
    generateAiNoticeOk.value = true;
    generateAiNotice.value = notice;
    flash(notice);
    previewOpen.value = true;
    scrollToPreview();
  } catch (error) {
    if (!generateAiAlive) return;
    generateAiNoticeOk.value = false;
    generateAiNotice.value = error instanceof Error ? error.message : String(error);
  } finally {
    if (generateAiAlive) generatingAi.value = false;
  }
}

// ---------------------------------------------------------------------------
// 展示辅助
// ---------------------------------------------------------------------------
function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? '人';
}

function formatTime(ts: number): string {
  if (!Number.isFinite(ts) || ts <= 0) return '';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const year = date.getFullYear() === now.getFullYear() ? '' : `${date.getFullYear()}年`;
  return `${year}${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function draftSummary(draft: CharacterDraft): string {
  const parts = [
    draft.identity,
    draft.personality.keywords.slice(0, 3).join('、'),
    draft.appearance.common.hairColor && draft.appearance.common.eyeColor
      ? `${draft.appearance.common.hairColor}发 / ${draft.appearance.common.eyeColor}眼`
      : '',
    draft.email,
  ].filter(Boolean);
  const text = parts.join(' · ') || '（仅姓名/占位名，点开可编辑补充）';
  const chars = Array.from(text);
  return chars.length > 48 ? `${chars.slice(0, 48).join('')}…` : text;
}

onBeforeUnmount(() => {
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = null;
  generateAiAlive = false;
});
</script>

<template>
  <div class="util-root" data-sp-test="utility-app">
    <div ref="scrollEl" class="util-scroll">
      <!-- ============================ 辅助功能菜单 ============================ -->
      <template v-if="page === 'menu'">
        <section class="util-hero" data-sp-test="utility-home">
          <div class="util-hero-kicker">辅助功能 · 人物设定工作台</div>
          <h2 class="util-hero-title">把脑海里的角色，整理成一张立即可用的角色卡。</h2>
          <p class="util-hero-desc">填写已知信息，在本地整理成结构化草稿；预览、修改后，再决定是否加入手机通讯录。全程不调用外部 AI，也不会假装生成。</p>
          <div class="util-hero-tags">
            <span>本地整理</span>
            <span>草稿历史</span>
            <span>一键加入通讯录</span>
          </div>
        </section>

        <section class="util-card">
          <button type="button" class="util-entry" data-sp-test="utility-entry" @click="openGenerator">
            <span class="util-entry-icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9.5" cy="8" r="3.4" />
                <path d="M3.2 19.2c0-3.1 2.8-5.4 6.3-5.4 1.1 0 2.2.2 3.1.6" />
                <path d="M17.5 13.2v5.6M14.7 16h5.6" />
              </svg>
            </span>
            <span class="util-entry-body">
              <span class="util-entry-title">人物生成</span>
              <span class="util-entry-sub">生成丰满立体的剧情人物设定，并可写入手机角色</span>
            </span>
            <span class="util-entry-arrow" aria-hidden="true">›</span>
          </button>
          <div class="util-home-stats" data-sp-test="utility-home-stats">
            <span>通讯录 {{ contacts.length }} 人</span>
            <span>已用角色码 {{ usedCount }} / {{ ROLE_CODE_MAX }}</span>
            <span>下一可用 {{ nextRoleCodeText }}</span>
          </div>
        </section>

        <section class="util-tip" data-sp-test="utility-ai-tip">
          <div class="util-tip-title">想要主 AI 帮你写？</div>
          <p>本页的「生成草稿」只做本地整理。需要更丰满的设定时，进入人物生成后复制提示词发给酒馆主 AI；它回复里的 <code>plot_characters</code> 内容块会自动出现在「生成历史」，同样由你确认后才加入通讯录。</p>
        </section>
      </template>

      <!-- ============================ 人物生成 ============================ -->
      <template v-else>
        <div class="util-subhead">
          <button type="button" class="util-back-btn" data-sp-test="utility-back" @click="backToMenu">‹ 辅助功能</button>
          <span class="util-subhead-title">人物生成</span>
          <span class="util-local-badge" data-sp-test="utility-local-badge">本地草稿 · 不调用 AI</span>
        </div>

        <section v-if="editingId" class="util-edit-banner" data-sp-test="utility-edit-banner">
          <span>正在编辑历史草稿：<strong>{{ editingName }}</strong>。修改后点「保存草稿修改」。</span>
          <button type="button" class="util-link-btn" data-sp-test="utility-edit-cancel" @click="cancelEdit">取消编辑</button>
        </section>

        <section
          v-for="section in sections"
          :key="section.key"
          class="util-card util-form-card"
          :data-sp-test="'utility-section-' + section.key"
        >
          <div class="util-section-head">
            <h3>{{ section.title }}</h3>
            <span>{{ section.hint }}</span>
          </div>
          <div class="util-field-grid">
            <div
              v-for="field in section.fields"
              :key="field.key"
              class="util-field"
              :class="{ 'is-wide': field.multiline }"
            >
              <label class="util-label" :for="'utility-field-' + field.key">{{ field.label }}</label>
              <textarea
                v-if="field.multiline"
                :id="'utility-field-' + field.key"
                v-model="form[field.key]"
                class="util-textarea"
                :rows="field.key === 'overallRequirement' ? 2 : 3"
                :placeholder="field.placeholder"
                :data-sp-test="'utility-' + field.key"
              ></textarea>
              <input
                v-else
                :id="'utility-field-' + field.key"
                v-model="form[field.key]"
                class="util-input"
                type="text"
                :placeholder="field.placeholder"
                :data-sp-test="'utility-' + field.key"
                :maxlength="field.key === 'email' ? 120 : 200"
              />
            </div>
          </div>
        </section>

        <div class="util-actions">
          <button type="button" class="util-btn util-btn-primary" data-sp-test="utility-generate" @click="submitForm">{{ editingId ? '保存草稿修改' : '生成草稿' }}</button>
          <button
            type="button"
            class="util-btn util-btn-soft"
            data-sp-test="utility-generate-ai"
            :disabled="generatingAi"
            @click="runGenerateAi"
          >{{ generatingAi ? 'AI 生成中…' : '🤖 AI 生成人物设定' }}</button>
          <label class="util-worldbook-check" data-sp-test="utility-generate-worldbook" title="勾选后：AI 生成成功的同时把人物设定写入主世界书">
            <input v-model="generateAiWriteWorldbook" type="checkbox" data-sp-test="utility-generate-worldbook-input" />
            <span>同时写入世界书</span>
          </label>
          <button type="button" class="util-btn util-btn-soft" data-sp-test="utility-fill-pending" @click="fillPending">空字段填「待定」</button>
          <button type="button" class="util-btn util-btn-soft" data-sp-test="utility-copy-prompt" @click="copyPrompt">复制给主 AI 的提示词</button>
          <button type="button" class="util-btn util-btn-ghost" data-sp-test="utility-reset" @click="resetForm">清空表单</button>
        </div>
        <p class="util-form-note">
          「生成草稿」= 把你填写的内容整理成结构化草稿并存进本机历史，不会补写、不会调用 AI。姓名与网名都留空时，草稿会以「未命名角色」占位，之后仍可编辑。
        </p>
        <p v-if="copyStatus" class="util-copy-status" role="status" data-sp-test="utility-copy-status">{{ copyStatus }}</p>
        <p
          v-if="generateAiNotice"
          class="util-generate-notice"
          :class="{ ok: generateAiNoticeOk, error: !generateAiNoticeOk }"
          role="status"
          data-sp-test="utility-generate-notice"
        >{{ generateAiNotice }}</p>
        <p v-if="formError" class="util-error" role="alert" data-sp-test="utility-form-error">{{ formError }}</p>

        <!-- 草稿预览 -->
        <section
          v-if="previewOpen && activeDraft"
          ref="previewEl"
          class="util-card util-preview"
          data-sp-test="utility-preview"
          :data-draft-id="activeDraft.id"
        >
          <div class="util-preview-head">
            <div class="util-preview-head-main">
              <div class="util-preview-kicker">草稿预览</div>
              <h3 class="util-preview-name" data-sp-test="utility-preview-name">
                {{ draftDisplayName(activeDraft) }}<span v-if="activeDraft.nickname && activeDraft.nickname !== activeDraft.name" class="util-preview-nick">（{{ activeDraft.nickname }}）</span>
              </h3>
              <div class="util-badges">
                <span class="util-badge" :class="activeDraft.origin === 'ai' ? 'is-ai' : 'is-local'" data-sp-test="utility-preview-origin">{{ activeDraft.origin === 'ai' ? 'AI 写入' : '本地草稿' }}</span>
                <span v-if="activeContact" class="util-badge is-saved" data-sp-test="utility-preview-saved">已加入通讯录</span>
              </div>
            </div>
            <div class="util-preview-role" data-sp-test="utility-role-code-preview">
              <template v-if="activeContact">角色码 {{ activeRoleCodeText }}</template>
              <template v-else-if="nextRoleCode === null">角色码已用尽</template>
              <template v-else>将分配角色码 {{ nextRoleCodeText }}</template>
            </div>
          </div>

          <div v-if="previewRows.length > 0" class="util-preview-rows">
            <div v-for="row in previewRows" :key="row.key" class="util-preview-row">
              <span class="util-preview-label">{{ row.label }}</span>
              <span class="util-preview-value" :data-sp-test="'utility-preview-' + row.key">{{ row.value }}</span>
            </div>
          </div>
          <p v-else class="util-preview-empty">这张草稿还没有更多设定，点下方「编辑草稿」补充。</p>

          <div v-if="completenessIssues.length > 0" class="util-completeness" data-sp-test="utility-completeness">
            <div class="util-completeness-title">还没达到旧版推荐规格（只提示，不阻止保存）</div>
            <ul class="util-completeness-list">
              <li v-for="issue in completenessIssues" :key="issue.key" :data-sp-test="`utility-completeness-${issue.key}`">{{ issue.label }}</li>
            </ul>
          </div>

          <div class="util-preview-status" data-sp-test="utility-contact-status">
            <template v-if="activeContact">已在手机通讯录中：{{ contactName(activeContact) }} · 角色码 {{ activeRoleCodeText }}。重复点击「加入手机通讯录」不会重复添加。</template>
            <template v-else-if="nextRoleCode === null">手机通讯录的角色码已用尽（01–FF 共 255 个），无法再加入新联系人。可先删除旧联系人。</template>
            <template v-else>尚未加入手机通讯录。点击「加入手机通讯录」会自动分配未使用的角色码 {{ nextRoleCodeText }}，并生成唯一 id 与首字头像兜底。</template>
          </div>
          <p v-if="contactError" class="util-error" role="alert" data-sp-test="utility-save-error">{{ contactError }}</p>

          <div class="util-preview-actions">
            <button type="button" class="util-btn util-btn-primary" data-sp-test="utility-save-contact" @click="saveContact">加入手机通讯录</button>
            <button type="button" class="util-btn util-btn-soft" data-sp-test="utility-edit-draft" @click="editActiveDraft">编辑草稿</button>
            <button type="button" class="util-btn util-btn-soft" data-sp-test="utility-copy-setting" @click="copyDraftSetting">复制设定文本</button>
            <template v-if="deleteDraftId === activeDraft.id && deleteSource === 'preview'">
              <button type="button" class="util-btn util-btn-ghost" data-sp-test="utility-delete-draft-cancel" @click="cancelDeleteDraft">取消</button>
              <button type="button" class="util-btn util-btn-danger" data-sp-test="utility-delete-draft-confirm" @click="confirmDeleteDraft(activeDraft.id)">确认删除草稿</button>
            </template>
            <button v-else type="button" class="util-btn util-btn-danger-ghost" data-sp-test="utility-delete-draft" @click="askDeleteDraft(activeDraft.id, 'preview')">删除草稿</button>
          </div>
          <p v-if="deleteDraftId === activeDraft.id && deleteSource === 'preview'" class="util-delete-note">确认删除这张草稿吗？已加入通讯录的联系人不会被删除。</p>
        </section>

        <section v-else class="util-card util-empty-draft" data-sp-test="utility-empty-draft">
          <div class="util-empty-icon" aria-hidden="true">🪄</div>
          <div>还没有草稿。填好上面的信息后点「生成草稿」，或复制提示词让主 AI 写入。</div>
        </section>
      </template>

      <!-- ============================ 生成历史（两页共用） ============================ -->
      <section class="util-card util-history" data-sp-test="utility-history">
        <div class="util-history-head">
          <h3>生成历史</h3>
          <span data-sp-test="utility-history-count">共 {{ drafts.length }} 张草稿</span>
        </div>
        <p v-if="drafts.length === 0" class="util-history-empty" data-sp-test="utility-history-empty">暂无草稿。本地生成或 AI 写入的 plot_characters 都会保存在这里。</p>
        <div v-else class="util-history-list">
          <article
            v-for="draft in drafts"
            :key="draft.id"
            class="util-history-item"
            :class="{ 'is-active': activeDraft?.id === draft.id }"
            :data-sp-test="'utility-history-item-' + draft.id"
            :data-draft-id="draft.id"
          >
            <button type="button" class="util-history-main" data-sp-test="utility-history-open" @click="openDraft(draft)">
              <span class="util-history-avatar" aria-hidden="true">{{ initialOf(draftDisplayName(draft)) }}</span>
              <span class="util-history-body">
                <span class="util-history-name">{{ draftDisplayName(draft) }}<template v-if="draft.nickname && draft.nickname !== draft.name"> · {{ draft.nickname }}</template></span>
                <span class="util-history-meta">
                  <span class="util-badge" :class="draft.origin === 'ai' ? 'is-ai' : 'is-local'">{{ draft.origin === 'ai' ? 'AI 写入' : '本地草稿' }}</span>
                  <span class="util-history-date">{{ formatTime(draft.updatedAt) }}</span>
                  <span v-if="isInContacts(draft)" class="util-history-saved">已加入通讯录</span>
                </span>
                <span class="util-history-summary">{{ draftSummary(draft) }}</span>
              </span>
              <span class="util-history-arrow" aria-hidden="true">›</span>
            </button>
            <div class="util-history-actions">
              <template v-if="deleteDraftId === draft.id && deleteSource === 'history'">
                <span class="util-history-confirm-text">删除这张草稿？</span>
                <button type="button" class="util-link-btn" data-sp-test="utility-history-delete-cancel" @click="cancelDeleteDraft">取消</button>
                <button type="button" class="util-link-btn util-link-danger" data-sp-test="utility-history-delete-confirm" @click="confirmDeleteDraft(draft.id)">确认删除</button>
              </template>
              <button v-else type="button" class="util-link-btn util-link-danger" data-sp-test="utility-history-delete" @click="askDeleteDraft(draft.id, 'history')">删除草稿</button>
            </div>
          </article>
        </div>
      </section>
    </div>

    <div v-if="feedback" class="util-toast" role="status" data-sp-test="utility-feedback">{{ feedback }}</div>
  </div>
</template>

<style scoped>
.util-root {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #eaf2fe 0%, #f1f6fe 42%, #f7f9fd 100%);
  color: #3f5068;
  font-family: inherit;
}
.util-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ---------- 菜单 hero ---------- */
.util-hero {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 15px 15px 13px;
  color: #ffffff;
  background: radial-gradient(circle at 88% 8%, rgba(255, 255, 255, 0.32), transparent 42%), linear-gradient(135deg, #8ea9ef 0%, #6c8cd5 55%, #7d86e0 100%);
  box-shadow: 0 8px 20px rgba(90, 120, 210, 0.28);
}
.util-hero::after {
  content: '';
  position: absolute;
  right: -22px;
  bottom: -30px;
  width: 110px;
  height: 110px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  pointer-events: none;
}
.util-hero-kicker { font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; opacity: 0.86; }
.util-hero-title { margin: 6px 0 5px; font-size: 17px; font-weight: 800; line-height: 1.42; letter-spacing: 0.2px; position: relative; z-index: 1; }
.util-hero-desc { margin: 0; font-size: 11.5px; line-height: 1.7; opacity: 0.92; position: relative; z-index: 1; }
.util-hero-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 9px; position: relative; z-index: 1; }
.util-hero-tags span {
  font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.28);
}

/* ---------- 卡片 / 入口 ---------- */
.util-card {
  flex: 0 0 auto;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(143, 184, 237, 0.25);
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
  padding: 12px 12px 11px;
}
.util-entry {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 8px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #f3f7ff 0%, #ffffff 70%);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  color: #3f5068;
}
.util-entry:active { transform: scale(0.995); }
.util-entry-icon {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background: linear-gradient(140deg, #8fb0ee, #6c8cd5);
  box-shadow: 0 5px 12px rgba(108, 140, 213, 0.34);
}
.util-entry-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.util-entry-title { font-size: 15px; font-weight: 800; color: #33455f; letter-spacing: 0.3px; }
.util-entry-sub { font-size: 11px; line-height: 1.5; color: #7e90aa; }
.util-entry-arrow { flex: none; font-size: 20px; color: #a9b9d4; line-height: 1; padding-right: 2px; }
.util-home-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 6px;
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px dashed #e5ecf8;
}
.util-home-stats span {
  font-size: 10px; line-height: 1.5; color: #6f82a0; background: #f3f7fd; border: 1px solid #e6eefb;
  border-radius: 999px; padding: 1px 8px;
}
.util-tip {
  border-radius: 16px;
  padding: 10px 12px;
  background: linear-gradient(135deg, #fff8ec 0%, #fffdf8 80%);
  border: 1px solid #f6e5c6;
}
.util-tip-title { font-size: 11.5px; font-weight: 800; color: #a46b22; margin-bottom: 3px; }
.util-tip p { margin: 0; font-size: 11px; line-height: 1.68; color: #8a7552; overflow-wrap: anywhere; }
.util-tip code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  background: #f8edd9;
  border-radius: 4px;
  padding: 0 3px;
}

/* ---------- 人物生成页头 ---------- */
.util-subhead { display: flex; align-items: center; gap: 7px; padding: 0 2px; }
.util-back-btn {
  flex: none; border: 1px solid #dce8fb; background: #ffffff; color: #5670b0;
  font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px; cursor: pointer; font-family: inherit;
  box-shadow: 0 1px 3px rgba(70, 100, 180, 0.08);
}
.util-subhead-title { font-size: 13px; font-weight: 800; color: #33455f; letter-spacing: 0.2px; }
.util-local-badge {
  margin-left: auto; flex: none; font-size: 9.5px; font-weight: 700; color: #7d6bb0;
  background: #f2eefb; border: 1px solid #e5dcf7; border-radius: 999px; padding: 2px 8px; white-space: nowrap;
}
.util-edit-banner {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  border-radius: 13px; padding: 8px 11px;
  background: #fff8e8; border: 1px solid #f5e2ba; color: #8a6420; font-size: 11px; line-height: 1.55;
}
.util-edit-banner strong { font-weight: 800; }

/* ---------- 表单 ---------- */
.util-form-card { padding: 11px 11px 10px; }
.util-section-head { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.util-section-head h3 { margin: 0; font-size: 13px; font-weight: 800; color: #33455f; letter-spacing: 0.2px; }
.util-section-head span { font-size: 10px; color: #9aa8bf; line-height: 1.5; }
.util-field-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.util-field { flex: 1 1 calc(50% - 4px); min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.util-field.is-wide { flex-basis: 100%; }
.util-label { font-size: 10.5px; font-weight: 700; color: #6b7d98; letter-spacing: 0.1px; line-height: 1.45; overflow-wrap: anywhere; }
.util-input, .util-textarea {
  width: 100%; box-sizing: border-box;
  border: 1px solid #e2e9f4; border-radius: 10px;
  background: #f8fafd; color: #24364a;
  font-size: 12px; line-height: 1.5; font-family: inherit;
  padding: 7px 9px; outline: none;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.util-input:focus, .util-textarea:focus { border-color: #9bb6ef; background: #ffffff; box-shadow: 0 0 0 2px rgba(108, 140, 213, 0.12); }
.util-textarea { resize: vertical; min-height: 46px; }
.util-field.is-wide .util-textarea { min-height: 56px; }

.util-actions { display: flex; flex-wrap: wrap; gap: 7px; padding: 1px 1px 0; }
.util-btn {
  border-radius: 999px; font-size: 11.5px; font-weight: 700; padding: 7px 13px;
  cursor: pointer; font-family: inherit; border: 1px solid transparent; line-height: 1.5;
  transition: transform 0.1s ease, box-shadow 0.15s ease;
}
.util-btn:active { transform: scale(0.975); }
.util-btn-primary { background: linear-gradient(135deg, #7f9ef0, #5f7ee8); color: #ffffff; box-shadow: 0 4px 11px rgba(91, 124, 250, 0.3); }
.util-btn-soft { background: #eef4ff; border-color: #dbe7fc; color: #4f6acb; }
.util-btn-ghost { background: #ffffff; border-color: #e2e9f4; color: #7e90aa; }
.util-btn-danger { background: #d45b5b; color: #ffffff; box-shadow: 0 3px 9px rgba(212, 91, 91, 0.26); }
.util-btn-danger-ghost { background: #fff5f5; border-color: #f6dada; color: #c04b4b; }
.util-form-note { margin: 0 3px; font-size: 10px; line-height: 1.65; color: #9aa7ba; }
.util-copy-status {
  margin: 0 1px; padding: 7px 10px; border-radius: 11px; font-size: 10.5px; line-height: 1.6;
  color: #317b57; background: #effaf3; border: 1px solid #cdeedb; overflow-wrap: anywhere;
}
.util-generate-notice {
  margin: 0 1px; padding: 7px 10px; border-radius: 11px; font-size: 10.5px; line-height: 1.6;
  overflow-wrap: anywhere;
}
.util-generate-notice.ok { color: #317b57; background: #effaf3; border: 1px solid #cdeedb; }
.util-generate-notice.error { color: #b64545; background: #fff1f1; border: 1px solid #f7d6d6; }
.util-worldbook-check {
  display: inline-flex; align-items: center; gap: 5px;
  border: 1px solid #dbe7fc; background: #ffffff; color: #4f6acb;
  font-size: 11px; font-weight: 700; padding: 6px 11px; border-radius: 999px;
  cursor: pointer; user-select: none;
}
.util-worldbook-check input { accent-color: #4f6acb; margin: 0; }
.util-error {
  margin: 0 1px; padding: 7px 10px; border-radius: 11px; font-size: 11px; line-height: 1.6;
  color: #b64545; background: #fff1f1; border: 1px solid #f7d6d6; overflow-wrap: anywhere;
}

/* ---------- 预览 ---------- */
.util-preview { padding: 12px 12px 11px; border-color: rgba(143, 184, 237, 0.42); }
.util-preview-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.util-preview-head-main { min-width: 0; flex: 1 1 auto; }
.util-preview-kicker { font-size: 9.5px; font-weight: 800; letter-spacing: 0.1em; color: #7e90aa; }
.util-preview-name { margin: 3px 0 5px; font-size: 16px; font-weight: 800; color: #2b3d58; line-height: 1.4; overflow-wrap: anywhere; }
.util-preview-nick { font-size: 11.5px; font-weight: 600; color: #7e90aa; }
.util-badges { display: flex; flex-wrap: wrap; gap: 4px; }
.util-badge {
  display: inline-block; font-size: 9.5px; font-weight: 800; line-height: 1.6;
  padding: 1px 7px; border-radius: 999px; white-space: nowrap; letter-spacing: 0.2px;
}
.util-badge.is-local { background: #e8f2ff; color: #4668b5; }
.util-badge.is-ai { background: #f2ecff; color: #7657b8; }
.util-badge.is-saved { background: #e7f7ee; color: #2f8455; }
.util-preview-role {
  flex: none; max-width: 46%; text-align: right;
  font-size: 10px; font-weight: 700; line-height: 1.55; color: #5670b0;
  background: #f3f7ff; border: 1px solid #e1ebfc; border-radius: 10px; padding: 4px 8px;
}

.util-preview-rows { margin-top: 8px; display: flex; flex-direction: column; gap: 6px; }
.util-preview-row { display: flex; gap: 8px; padding: 6px 8px; border-radius: 10px; background: #f7f9fd; border: 1px solid #eef3fb; }
.util-preview-label { flex: 0 0 64px; font-size: 10.5px; font-weight: 700; color: #7e90aa; line-height: 1.65; }
.util-preview-value { flex: 1 1 auto; min-width: 0; font-size: 11.5px; line-height: 1.68; color: #405470; white-space: pre-wrap; overflow-wrap: anywhere; }
.util-preview-empty { margin: 8px 0 0; font-size: 11px; line-height: 1.6; color: #9aa7ba; }
.util-preview-status {
  margin-top: 9px; padding: 8px 10px; border-radius: 12px;
  background: #f2f7ff; border: 1px solid #e1ecfb;
  font-size: 10.5px; line-height: 1.65; color: #5a6f92; overflow-wrap: anywhere;
}
.util-completeness {
  margin-top: 9px; padding: 8px 10px; border-radius: 12px;
  background: #fffaf0; border: 1px solid #f6e6c4;
}
.util-completeness-title { font-size: 10.5px; font-weight: 800; color: #a06f22; line-height: 1.55; }
.util-completeness-list { margin: 3px 0 0; padding-left: 16px; }
.util-completeness-list li { font-size: 10.5px; line-height: 1.65; color: #906e3b; }
.util-preview-actions { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; margin-top: 9px; }
.util-delete-note { margin: 7px 2px 0; font-size: 10.5px; color: #b05656; line-height: 1.55; }
.util-empty-draft {
  display: flex; align-items: center; gap: 9px; font-size: 11.5px; line-height: 1.65; color: #7e90aa;
  padding: 14px 12px;
}
.util-empty-icon { font-size: 20px; line-height: 1; flex: none; }

/* ---------- 历史 ---------- */
.util-history { padding: 11px 11px 9px; }
.util-history-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 7px; }
.util-history-head h3 { margin: 0; font-size: 13px; font-weight: 800; color: #33455f; }
.util-history-head span { font-size: 10.5px; color: #7e90aa; font-weight: 600; }
.util-history-empty { margin: 2px 0 3px; font-size: 11px; line-height: 1.65; color: #9aa7ba; }
.util-history-list { display: flex; flex-direction: column; gap: 7px; }
.util-history-item {
  border-radius: 13px; border: 1px solid #e9eff9; background: #fbfcff;
  padding: 6px 8px 5px; transition: border-color 0.15s ease, background 0.15s ease;
}
.util-history-item.is-active { border-color: #bdd1f7; background: #f4f8ff; }
.util-history-main {
  width: 100%; display: flex; align-items: flex-start; gap: 8px; border: none; background: transparent;
  padding: 2px 0; text-align: left; font-family: inherit; cursor: pointer; color: #3f5068;
}
.util-history-avatar {
  flex: none; width: 32px; height: 32px; border-radius: 11px;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 800; color: #ffffff;
  background: linear-gradient(150deg, #a9c6ff, #7da2f5);
  box-shadow: 0 2px 6px rgba(108, 140, 213, 0.24);
}
.util-history-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.util-history-name { font-size: 12.5px; font-weight: 800; color: #33455f; line-height: 1.45; overflow-wrap: anywhere; }
.util-history-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; }
.util-history-date { font-size: 9.5px; color: #9aa7ba; }
.util-history-saved { font-size: 9.5px; font-weight: 700; color: #2f8455; }
.util-history-summary { font-size: 10.5px; line-height: 1.55; color: #8494ac; overflow-wrap: anywhere; }
.util-history-arrow { flex: none; font-size: 16px; color: #b3c1d8; line-height: 1.3; padding-top: 3px; }
.util-history-actions { display: flex; justify-content: flex-end; align-items: center; gap: 8px; margin-top: 2px; }
.util-history-confirm-text { margin-right: auto; font-size: 10.5px; color: #b05656; }
.util-link-btn {
  border: none; background: transparent; padding: 2px 3px; font-size: 10.5px; font-weight: 700;
  color: #5670b0; cursor: pointer; font-family: inherit; line-height: 1.5;
}
.util-link-danger { color: #c85a5a; }

/* ---------- toast ---------- */
.util-toast {
  position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 30;
  max-width: 88%; box-sizing: border-box; text-align: center;
  background: rgba(31, 45, 66, 0.92); color: #ffffff; font-size: 11.5px; line-height: 1.55;
  padding: 7px 15px; border-radius: 16px; box-shadow: 0 6px 16px rgba(20, 35, 60, 0.24);
  pointer-events: none;
}

@media (max-width: 340px) {
  .util-field { flex-basis: 100%; }
  .util-field-grid { gap: 7px; }
  .util-preview-head { flex-direction: column; }
  .util-preview-role { max-width: 100%; text-align: left; }
}
</style>
