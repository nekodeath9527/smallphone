<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { generateDiaryEntry } from './generation';
import {
  addDiaryEntry,
  buildDiaryPrompt,
  deleteDiaryEntry,
  deriveDiaryCharacters,
  diaryTodayKey,
  getDiaryEntry,
  listDiaryEntries,
  normalizeDiaryDate,
  updateDiaryEntry,
  type DiaryCharacter,
  type DiaryEntryPatch,
  type DiaryEntryView,
  type DiaryRun,
  type DiaryState,
} from './view-model';

const scrollEl = ref<HTMLElement | null>(null);
const diaryState = computed<unknown>(() => phoneStore.state?.modules?.diary);
const profile = computed(() => phoneStore.state?.profile ?? null);
const characters = computed<DiaryCharacter[]>(() => deriveDiaryCharacters(profile.value, diaryState.value));

const selectedName = ref('');
const activeCharacter = computed<DiaryCharacter | null>(
  () => characters.value.find(item => item.name === selectedName.value) ?? characters.value[0] ?? null,
);
const entries = computed<DiaryEntryView[]>(() => listDiaryEntries(diaryState.value, activeCharacter.value?.name ?? ''));

watch(
  () => characters.value.map(item => item.name).join('\u0000'),
  () => {
    if (!selectedName.value || !characters.value.some(item => item.name === selectedName.value)) {
      selectedName.value = characters.value[0]?.name ?? '';
    }
  },
  { immediate: true },
);

// 头像加载失败回退首字（素材只来自角色卡，不访问外网素材；失败不裂图）。
const brokenAvatars = reactive(new Set<string>());
function hasAvatar(character: DiaryCharacter): boolean {
  return Boolean(character.avatar) && !brokenAvatars.has(`${character.name}\u0000${character.avatar}`);
}
function markAvatarBroken(character: DiaryCharacter): void {
  brokenAvatars.add(`${character.name}\u0000${character.avatar}`);
}
function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? '日';
}
const avatarGradients = [
  'linear-gradient(150deg, #ffb3c1, #f78fa7)',
  'linear-gradient(150deg, #a9c6ff, #7da2f5)',
  'linear-gradient(150deg, #ffd59a, #f6b56b)',
  'linear-gradient(150deg, #a8e6cf, #71cfa4)',
  'linear-gradient(150deg, #d7c2ff, #b39df5)',
  'linear-gradient(150deg, #9adcf2, #66c2e6)',
];
function avatarBg(character: DiaryCharacter): string {
  let sum = 0;
  for (const codePoint of character.name) sum += codePoint.codePointAt(0) ?? 0;
  return avatarGradients[sum % avatarGradients.length]!;
}

// ---------------------------------------------------------------------------
// 角色卡横向拖拽滚动（旧版 V6.19 的 mousedown/mousemove/mouseup 实现）
// 触摸设备由原生横向滚动承担；这里只补桌面鼠标拖拽，不改变点击选中行为。
// ---------------------------------------------------------------------------
const characterListEl = ref<HTMLElement | null>(null);
const dragging = ref(false);
let dragStartX = 0;
let dragStartScroll = 0;
/** 真正拖动超过该阈值才吞掉后续 click，避免"想拖却选中了角色"。 */
const DRAG_CLICK_THRESHOLD = 4;
let dragMoved = false;

/**
 * 旧版用 `pageX`；这里用 `clientX`：角色条只在手机面板内部横向滚动，页面本身不会横向滚动，
 * 两者差值等价，且 `clientX` 在浏览器与测试环境（happy-dom）里都可靠。
 */
function pointerX(event: MouseEvent): number {
  return Number.isFinite(event.clientX) ? event.clientX : 0;
}

function onCharacterDragStart(event: MouseEvent): void {
  const el = characterListEl.value;
  if (!el || event.button !== 0) return;
  dragging.value = true;
  dragMoved = false;
  dragStartX = pointerX(event);
  dragStartScroll = el.scrollLeft;
}

function onCharacterDragMove(event: MouseEvent): void {
  const el = characterListEl.value;
  if (!dragging.value || !el) return;
  const delta = pointerX(event) - dragStartX;
  if (!dragMoved && Math.abs(delta) > DRAG_CLICK_THRESHOLD) dragMoved = true;
  if (!dragMoved) return;
  if (typeof event.preventDefault === 'function') event.preventDefault();
  el.scrollLeft = dragStartScroll - delta;
}

function onCharacterDragEnd(): void {
  dragging.value = false;
}

/** 刚拖动过就不触发选中（click 在 mouseup 之后派发），避免"想拖却切换了角色"。 */
function handleCharacterClick(character: DiaryCharacter): void {
  if (dragMoved) {
    dragMoved = false;
    return;
  }
  selectCharacter(character);
}

// ---------------------------------------------------------------------------
// 视图状态
// ---------------------------------------------------------------------------
const detailId = ref<string | null>(null);
const activeEntry = computed<DiaryEntryView | null>(() => (detailId.value ? getDiaryEntry(diaryState.value, detailId.value) : null));
const deleteConfirm = ref(false);
const revealed = reactive(new Set<string>());
const toast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = ''; toastTimer = null; }, 2200);
}

function scrollTop(): void {
  void nextTick(() => {
    if (scrollEl.value) scrollEl.value.scrollTop = 0;
  });
}

function selectCharacter(character: DiaryCharacter): void {
  selectedName.value = character.name;
  detailId.value = null;
  deleteConfirm.value = false;
  formOpen.value = false;
  scrollTop();
}

function openDetail(entry: DiaryEntryView): void {
  detailId.value = entry.id;
  deleteConfirm.value = false;
  revealed.clear();
  scrollTop();
}

function closeDetail(): void {
  detailId.value = null;
  deleteConfirm.value = false;
  scrollTop();
}

function persist(next: DiaryState): void {
  if (!phoneStore.state) return;
  setModuleState(phoneStore.state, 'diary', next);
  scheduleSave();
}

// 涂黑文字：默认盖住，点击揭开/再点盖回；不持久化。
function revealKey(entryId: string, paragraphIndex: number, runIndex: number): string {
  return `${entryId}:${paragraphIndex}:${runIndex}`;
}
function isRevealed(entryId: string, paragraphIndex: number, runIndex: number): boolean {
  return revealed.has(revealKey(entryId, paragraphIndex, runIndex));
}
function toggleReveal(entryId: string, paragraphIndex: number, runIndex: number): void {
  const key = revealKey(entryId, paragraphIndex, runIndex);
  if (revealed.has(key)) revealed.delete(key);
  else revealed.add(key);
}

function runStyle(run: DiaryRun): Record<string, string> {
  switch (run.style) {
    case 'strikethrough': return { textDecoration: 'line-through', textDecorationColor: '#7a8aa0' };
    case 'highlight': return { background: 'linear-gradient(transparent 45%, #ffe889 45%)', borderRadius: '2px' };
    case 'underline': return { borderBottom: '1.6px dashed #e88fb0', paddingBottom: '1px' };
    case 'emphasis': return { color: '#dc4f7c', fontWeight: '700' };
    case 'handwritten': return { fontFamily: "'Kaiti SC', 'KaiTi', 'STKaiti', 'LXGW WenKai', cursive", color: '#28384d' };
    case 'messy': return { fontFamily: "'Kaiti SC', 'KaiTi', 'STKaiti', 'LXGW WenKai', cursive", fontStyle: 'italic', display: 'inline-block', transform: 'rotate(-1.2deg)', color: '#3b4b60' };
    default: return {};
  }
}

// ---------------------------------------------------------------------------
// 新建 / 编辑 / 删除
// ---------------------------------------------------------------------------
const formOpen = ref(false);
const formMode = ref<'new' | 'edit'>('new');
const formPurpose = ref<'write' | 'latest'>('write');
const editingId = ref<string | null>(null);
const formError = ref('');
const contentTouched = ref(true);
const copyStatus = ref('');
const form = reactive({
  character: '',
  date: '',
  weather: '',
  title: '',
  content: '',
  collectionName: '',
  collectionDesc: '',
});

function resetFormState(): void {
  formError.value = '';
  copyStatus.value = '';
}

function openNew(purpose: 'write' | 'latest' = 'write'): void {
  const character = activeCharacter.value;
  if (!character) {
    showToast('暂无角色，请先在角色卡中添加联系人');
    return;
  }
  resetFormState();
  formMode.value = 'new';
  formPurpose.value = purpose;
  editingId.value = null;
  form.character = character.name;
  form.date = diaryTodayKey();
  form.weather = '';
  form.title = '';
  form.content = '';
  form.collectionName = '';
  form.collectionDesc = '';
  contentTouched.value = true;
  detailId.value = null;
  deleteConfirm.value = false;
  formOpen.value = true;
}

function openEdit(entry: DiaryEntryView): void {
  resetFormState();
  formMode.value = 'edit';
  editingId.value = entry.id;
  form.character = entry.character;
  form.date = entry.date || diaryTodayKey();
  form.weather = entry.weather;
  form.title = entry.title;
  form.content = entry.plainText;
  form.collectionName = entry.collection?.name ?? '';
  form.collectionDesc = entry.collection?.desc ?? '';
  contentTouched.value = false;
  formOpen.value = true;
}

function closeForm(): void {
  formOpen.value = false;
  formError.value = '';
  copyStatus.value = '';
  editingId.value = null;
  scrollTop();
}

function saveForm(): void {
  if (!phoneStore.state) {
    formError.value = '角色卡尚未就绪，请稍后再试';
    return;
  }
  const character = form.character.trim();
  if (!character) {
    formError.value = '请选择角色';
    return;
  }
  if (!normalizeDiaryDate(form.date)) {
    formError.value = '请选择有效的日期';
    return;
  }
  if (formMode.value === 'new' && !form.content.trim()) {
    formError.value = '请填写日记内容';
    return;
  }
  if (formMode.value === 'edit' && contentTouched.value && !form.content.trim()) {
    formError.value = '请填写日记内容';
    return;
  }

  if (formMode.value === 'new') {
    const result = addDiaryEntry(diaryState.value, {
      character,
      date: form.date,
      weather: form.weather,
      title: form.title,
      content: form.content,
      collectionName: form.collectionName,
      collectionDesc: form.collectionDesc,
    });
    if (result.error || !result.entry) {
      formError.value = result.error || '保存失败';
      return;
    }
    persist(result.state);
    selectedName.value = result.entry.character;
    detailId.value = result.entry.id;
    formOpen.value = false;
    revealed.clear();
    showToast('日记已保存');
    scrollTop();
    return;
  }

  const patch: DiaryEntryPatch = {
    date: form.date,
    weather: form.weather,
    title: form.title,
    collectionName: form.collectionName,
    collectionDesc: form.collectionDesc,
  };
  if (contentTouched.value) patch.content = form.content;
  const result = updateDiaryEntry(diaryState.value, editingId.value ?? '', patch);
  if (result.error || !result.entry) {
    formError.value = result.error || '保存失败';
    return;
  }
  persist(result.state);
  detailId.value = result.entry.id;
  revealed.clear();
  formOpen.value = false;
  showToast('日记已更新');
  scrollTop();
}

function requestDelete(): void {
  deleteConfirm.value = true;
}
function cancelDelete(): void {
  deleteConfirm.value = false;
}
function confirmDelete(): void {
  if (!phoneStore.state || !detailId.value) return;
  const result = deleteDiaryEntry(diaryState.value, detailId.value);
  deleteConfirm.value = false;
  if (result.error) {
    showToast(result.error);
    return;
  }
  persist(result.state);
  detailId.value = null;
  showToast('已删除日记');
  scrollTop();
}

// 复制 AI 提示词（手工发给酒馆主 AI；页面本身不假装调用 AI）。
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
  const character = activeCharacter.value;
  if (!character) return;
  const ok = await copyText(buildDiaryPrompt(character.name, diaryTodayKey()));
  copyStatus.value = ok
    ? '已复制提示词。把它发给酒馆主 AI，回复里的 diary 内容块会自动出现在这里。'
    : '复制失败：可手动长按选择内容，或直接把你的要求告诉主 AI。';
  showToast(ok ? '已复制 AI 提示词' : '复制失败');
}

function onContentInput(): void {
  contentTouched.value = true;
}

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = null;
});

// ---------------------------------------------------------------------------
// AI 生成日记（1.0.0：外部 AI 选一个联系人写今天日记，与旧版日记生成对应）
// ---------------------------------------------------------------------------
const generating = ref(false);
const generateNotice = ref('');
const generateNoticeOk = ref(false);
let generateAlive = true;

async function runGenerate(): Promise<void> {
  if (generating.value) return;
  generating.value = true;
  generateNotice.value = '';
  generateNoticeOk.value = false;
  try {
    const result = await generateDiaryEntry();
    if (!generateAlive) return; // 组件可能已卸载：不碰已卸载的 DOM
    if (result.ok) {
      generateNoticeOk.value = true;
      generateNotice.value = `已生成${result.character ? `${result.character}的` : ''}今日日记`;
      showToast(`已生成${result.character ? `${result.character}的` : ''}今日日记`);
      // 生成后切到该作者的日记列表（若有此联系人）。
      if (result.character && characters.value.some(item => item.name === result.character)) {
        selectedName.value = result.character;
        detailId.value = null;
      }
      scrollTop();
    } else {
      generateNoticeOk.value = false;
      generateNotice.value = result.error ?? '生成失败，请稍后再试。';
    }
  } catch (error) {
    if (!generateAlive) return;
    generateNoticeOk.value = false;
    generateNotice.value = error instanceof Error ? error.message : String(error);
  } finally {
    if (generateAlive) generating.value = false;
  }
}

onBeforeUnmount(() => {
  generateAlive = false;
});
</script>

<template>
  <div class="diaryv-root" data-sp-test="diary-app">
    <div ref="scrollEl" class="diaryv-scroll">
      <!-- 详情页 -->
      <template v-if="detailId && activeEntry">
        <div class="diaryv-detail-top">
          <button type="button" class="diaryv-back" data-sp-test="diary-detail-back" @click="closeDetail">‹ 返回列表</button>
          <span class="diaryv-detail-owner">{{ activeEntry.character }}的日记</span>
        </div>

        <article class="diaryv-notebook" data-sp-test="diary-detail" :data-diary-id="activeEntry.id">
          <header class="diaryv-nb-head">
            <div class="diaryv-nb-date" data-sp-test="diary-detail-date">{{ activeEntry.dateLabel }}</div>
            <div v-if="activeEntry.weather" class="diaryv-nb-weather" data-sp-test="diary-detail-weather">{{ activeEntry.weather }}</div>
          </header>
          <div class="diaryv-nb-divider"></div>
          <h3 v-if="activeEntry.title" class="diaryv-nb-title" data-sp-test="diary-detail-title">{{ activeEntry.title }}</h3>

          <div class="diaryv-paper" data-sp-test="diary-detail-content">
            <p v-for="(paragraph, paragraphIndex) in activeEntry.paragraphs" :key="paragraphIndex" class="diaryv-paragraph">
              <template v-for="(run, runIndex) in paragraph.runs" :key="runIndex">
                <span
                  v-if="run.style === 'censored'"
                  class="diaryv-censored"
                  :class="{ 'is-revealed': isRevealed(activeEntry.id, paragraphIndex, runIndex) }"
                  role="button"
                  tabindex="0"
                  data-sp-test="diary-censored"
                  :title="isRevealed(activeEntry.id, paragraphIndex, runIndex) ? '点击重新遮住' : '点击揭开'"
                  @click="toggleReveal(activeEntry.id, paragraphIndex, runIndex)"
                  @keydown.enter.prevent="toggleReveal(activeEntry.id, paragraphIndex, runIndex)"
                >{{ run.text }}</span>
                <span v-else :class="'diaryv-run diaryv-run--' + (run.style || 'plain')" :style="runStyle(run)">{{ run.text }}</span>
              </template>
            </p>
            <p v-if="activeEntry.paragraphs.length === 0" class="diaryv-empty-text">（正文为空）</p>
          </div>

          <section v-if="activeEntry.collection" class="diaryv-collection" data-sp-test="diary-collection">
            <div class="diaryv-collection-icon" aria-hidden="true">✦</div>
            <div class="diaryv-collection-body">
              <div class="diaryv-collection-label">今日收集</div>
              <div class="diaryv-collection-name" data-sp-test="diary-collection-name">{{ activeEntry.collection.name || '未命名纪念品' }}</div>
              <div v-if="activeEntry.collection.desc" class="diaryv-collection-desc" data-sp-test="diary-collection-desc">{{ activeEntry.collection.desc }}</div>
            </div>
          </section>

          <div class="diaryv-decoration" aria-hidden="true">✿</div>
        </article>

        <div class="diaryv-detail-actions">
          <template v-if="!deleteConfirm">
            <button type="button" class="diaryv-btn diaryv-btn-soft" data-sp-test="diary-edit" @click="openEdit(activeEntry)">✎ 编辑</button>
            <button type="button" class="diaryv-btn diaryv-btn-danger-soft" data-sp-test="diary-delete" @click="requestDelete">删除</button>
          </template>
          <template v-else>
            <div class="diaryv-inline-confirm" data-sp-test="diary-delete-confirm">
              <span>确定删除这篇日记吗？删除后不可恢复。</span>
              <div class="diaryv-inline-confirm-actions">
                <button type="button" class="diaryv-btn diaryv-btn-ghost" data-sp-test="diary-delete-cancel" @click="cancelDelete">取消</button>
                <button type="button" class="diaryv-btn diaryv-btn-danger" data-sp-test="diary-delete-confirm-btn" @click="confirmDelete">确认删除</button>
              </div>
            </div>
          </template>
        </div>
      </template>

      <!-- 列表主页 -->
      <template v-else>
        <section v-if="characters.length === 0" class="diaryv-card diaryv-empty-state" data-sp-test="diary-no-characters">
          <div class="diaryv-empty-icon" aria-hidden="true">📔</div>
          <div class="diaryv-empty-title">暂无角色</div>
          <div class="diaryv-empty-desc">日记的可选角色来自角色卡联系人；请先在角色数据中添加联系人。</div>
        </section>

        <template v-else>
          <section class="diaryv-char-section">
            <div class="diaryv-section-title">选择角色</div>
            <div
              ref="characterListEl"
              class="diaryv-character-list"
              :class="{ 'is-dragging': dragging }"
              role="listbox"
              aria-label="选择日记角色"
              data-sp-test="diary-characters"
              @mousedown="onCharacterDragStart"
              @mousemove="onCharacterDragMove"
              @mouseup="onCharacterDragEnd"
              @mouseleave="onCharacterDragEnd"
            >
              <button
                v-for="character in characters"
                :key="character.id"
                type="button"
                class="diaryv-character"
                :class="{ active: activeCharacter?.name === character.name }"
                role="option"
                :aria-selected="activeCharacter?.name === character.name"
                :data-sp-test="'diary-character-' + character.name"
                :data-character-name="character.name"
                @click="handleCharacterClick(character)"
              >
                <span class="diaryv-char-avatar-wrap">
                  <img
                    v-if="hasAvatar(character)"
                    :src="character.avatar"
                    class="diaryv-char-avatar-img"
                    alt=""
                    draggable="false"
                    @error="markAvatarBroken(character)"
                  />
                  <span v-else class="diaryv-char-avatar-fallback" :style="{ background: avatarBg(character) }" aria-hidden="true">{{ initialOf(character.name) }}</span>
                  <span v-if="character.count > 0" class="diaryv-count-badge" :aria-label="character.count + ' 篇日记'">{{ character.count }}</span>
                </span>
                <span class="diaryv-char-name">{{ character.name }}</span>
              </button>
            </div>
          </section>

          <section v-if="activeCharacter" class="diaryv-list-section" data-sp-test="diary-list">
            <div class="diaryv-list-head">
              <h3 data-sp-test="diary-list-title">{{ activeCharacter.name }}的日记</h3>
              <span class="diaryv-list-count" data-sp-test="diary-list-count">共 {{ entries.length }} 篇</span>
            </div>

            <div v-if="entries.length === 0" class="diaryv-empty-list" data-sp-test="diary-empty">
              <div class="diaryv-empty-icon" aria-hidden="true">🌙</div>
              <div class="diaryv-empty-title">该角色暂无日记</div>
              <div class="diaryv-empty-desc">点下方「写日记」或「生成最新日记」，在本地手写一篇；也可以用 AI 提示词让主 AI 写入。</div>
            </div>
            <div v-else class="diaryv-list">
              <button
                v-for="entry in entries"
                :key="entry.id"
                type="button"
                class="diaryv-item"
                data-sp-test="diary-item"
                :data-diary-id="entry.id"
                :data-origin="entry.origin"
                @click="openDetail(entry)"
              >
                <span class="diaryv-date-badge" aria-hidden="true">
                  <span class="diaryv-date-day">{{ entry.dayBadge }}</span>
                  <span class="diaryv-date-month">{{ entry.monthBadge }}</span>
                </span>
                <span class="diaryv-item-body">
                  <span class="diaryv-item-title-row">
                    <span class="diaryv-item-date">{{ entry.dateLabel }}<template v-if="entry.title"> · {{ entry.title }}</template></span>
                  </span>
                  <span v-if="entry.weather" class="diaryv-item-weather">{{ entry.weather }}</span>
                  <span class="diaryv-item-preview">{{ entry.summary }}</span>
                  <span v-if="entry.collection" class="diaryv-item-collection">✦ 纪念品：{{ entry.collection.name || '未命名' }}</span>
                </span>
                <span class="diaryv-item-arrow" aria-hidden="true">›</span>
              </button>
            </div>
          </section>
        </template>
      </template>
    </div>

    <!-- 底部主操作 -->
    <div v-if="!formOpen && !detailId && characters.length > 0" class="diaryv-actions">
      <button type="button" class="diaryv-primary" data-sp-test="diary-generate-latest" @click="openNew('latest')">✎ 生成最新日记（本地撰写）</button>
      <div class="diaryv-actions-sub">
        <button type="button" class="diaryv-link-btn" data-sp-test="diary-new" @click="openNew('write')">＋ 写日记</button>
        <button type="button" class="diaryv-link-btn" data-sp-test="diary-copy-prompt" @click="copyPrompt">复制给主 AI 的提示词</button>
        <button
          type="button"
          class="diaryv-link-btn"
          data-sp-test="diary-generate"
          :disabled="generating"
          @click="runGenerate"
        >{{ generating ? 'AI 生成中…' : '🤖 AI 生成日记' }}</button>
      </div>
      <div
        v-if="generateNotice"
        class="diaryv-generate-notice"
        :class="{ ok: generateNoticeOk, error: !generateNoticeOk }"
        role="status"
        data-sp-test="diary-generate-notice"
      >{{ generateNotice }}</div>
      <p v-if="copyStatus" class="diaryv-copy-status" data-sp-test="diary-copy-status">{{ copyStatus }}</p>
      <p class="diaryv-hint">无外部 AI：本页不假装生成。日记由你本地撰写并保存到角色卡；也可复制提示词交给酒馆主 AI，它回复里的 diary 块会自动导入。</p>
    </div>

    <!-- 撰写 / 编辑表单 -->
    <div v-if="formOpen" class="diaryv-overlay" data-sp-test="diary-form" @click.self="closeForm">
      <div class="diaryv-modal" role="dialog" aria-modal="true" :aria-label="formMode === 'edit' ? '编辑日记' : '写日记'">
        <header class="diaryv-modal-head">
          <span class="diaryv-modal-title">
            {{ formMode === 'edit' ? '编辑日记' : formPurpose === 'latest' ? '生成最新日记 · 本地撰写' : '写日记' }}
          </span>
          <button type="button" class="diaryv-close" data-sp-test="diary-form-close" aria-label="关闭" @click="closeForm">✕</button>
        </header>

        <div class="diaryv-form-body">
          <div v-if="formMode === 'new'" class="diaryv-ai-note" data-sp-test="diary-ai-note">
            <strong>本地撰写 · 不调用外部 AI</strong>
            <span>这里由你亲自填写并保存；想交给酒馆主 AI 写，可先点底部「复制给主 AI 的提示词」。</span>
          </div>

          <div class="diaryv-form-row">
            <div class="diaryv-field">
              <label class="diaryv-label" for="diary-form-character">角色</label>
              <select id="diary-form-character" v-model="form.character" class="diaryv-input" data-sp-test="diary-form-character" :disabled="formMode === 'edit'">
                <option v-for="character in characters" :key="character.id" :value="character.name">{{ character.name }}</option>
              </select>
            </div>
            <div class="diaryv-field">
              <label class="diaryv-label" for="diary-form-date">日期</label>
              <input id="diary-form-date" v-model="form.date" type="date" class="diaryv-input" data-sp-test="diary-form-date" />
            </div>
          </div>

          <div class="diaryv-form-row">
            <div class="diaryv-field">
              <label class="diaryv-label" for="diary-form-weather">天气（可选）</label>
              <input id="diary-form-weather" v-model="form.weather" type="text" class="diaryv-input" data-sp-test="diary-form-weather" placeholder="如：🌙 晴 / 8℃" maxlength="60" />
            </div>
            <div class="diaryv-field">
              <label class="diaryv-label" for="diary-form-title">标题（可选）</label>
              <input id="diary-form-title" v-model="form.title" type="text" class="diaryv-input" data-sp-test="diary-form-title" placeholder="如：图书馆的晚自习" maxlength="80" />
            </div>
          </div>

          <div class="diaryv-field">
            <label class="diaryv-label" for="diary-form-content">日记正文</label>
            <textarea
              id="diary-form-content"
              v-model="form.content"
              rows="9"
              class="diaryv-textarea"
              data-sp-test="diary-form-content"
              placeholder="以第一人称写下今天发生的事…（每个换行会成为一个段落；编辑旧日记时保留原有样式，除非你改了正文）"
              @input="onContentInput"
            ></textarea>
          </div>

          <div class="diaryv-form-row">
            <div class="diaryv-field">
              <label class="diaryv-label" for="diary-form-collection-name">今日纪念品（可选）</label>
              <input id="diary-form-collection-name" v-model="form.collectionName" type="text" class="diaryv-input" data-sp-test="diary-form-collection-name" placeholder="现实里的一件小物，如：旧书签" maxlength="80" />
            </div>
            <div class="diaryv-field">
              <label class="diaryv-label" for="diary-form-collection-desc">纪念品描述（可选）</label>
              <input id="diary-form-collection-desc" v-model="form.collectionDesc" type="text" class="diaryv-input" data-sp-test="diary-form-collection-desc" placeholder="它的来历或意义" maxlength="160" />
            </div>
          </div>

          <div v-if="formMode === 'new'" class="diaryv-form-ai">
            <button type="button" class="diaryv-link-btn" data-sp-test="diary-form-copy-prompt" @click="copyPrompt">复制给主 AI 的提示词</button>
            <span class="diaryv-form-ai-hint">不会自动调用 AI；复制后需你自己发给主 AI，回复里的 diary 块会被自动导入。</span>
            <span v-if="copyStatus" class="diaryv-copy-status" data-sp-test="diary-form-copy-status">{{ copyStatus }}</span>
          </div>

          <p v-if="formError" class="diaryv-error" role="alert" data-sp-test="diary-form-error">{{ formError }}</p>
        </div>

        <footer class="diaryv-modal-foot">
          <button type="button" class="diaryv-btn diaryv-btn-ghost" data-sp-test="diary-form-cancel" @click="closeForm">取消</button>
          <button type="button" class="diaryv-btn diaryv-btn-primary" data-sp-test="diary-form-save" @click="saveForm">{{ formMode === 'edit' ? '保存修改' : '保存日记' }}</button>
        </footer>
      </div>
    </div>

    <div v-if="toast" class="diaryv-toast" role="status" data-sp-test="diary-feedback">{{ toast }}</div>
  </div>
</template>

<style scoped>
.diaryv-root {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #eaf3fd 0%, #f2f7fe 44%, #f7fafe 100%);
  color: #2b3a4f;
  font-family: inherit;
}
.diaryv-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 13px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.diaryv-section-title { font-size: 13px; font-weight: 700; color: #3f5068; margin: 2px 2px 8px; }
.diaryv-char-section { flex: none; }
.diaryv-character-list {
  display: flex;
  gap: 9px;
  overflow-x: auto;
  padding: 2px 2px 6px;
  scrollbar-width: thin;
  cursor: grab;
}
.diaryv-character-list.is-dragging { cursor: grabbing; user-select: none; }
.diaryv-character {
  flex: 0 0 auto;
  width: 88px;
  padding: 9px 4px 8px;
  border-radius: 16px;
  border: 1.5px solid #e4ebf6;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  box-shadow: 0 2px 8px rgba(70, 100, 160, 0.05);
}
.diaryv-character.active {
  border-color: #8aa8ef;
  background: linear-gradient(160deg, #dce8ff 0%, #eef4ff 100%);
  box-shadow: 0 4px 12px rgba(108, 140, 213, 0.18);
}
.diaryv-char-avatar-wrap { position: relative; width: 48px; height: 48px; display: block; }
.diaryv-char-avatar-img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; display: block; border: 2px solid #ffffff; box-shadow: 0 1px 4px rgba(60, 85, 130, 0.16); background: #e6eefb; }
.diaryv-char-avatar-fallback {
  width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 19px; font-weight: 700; border: 2px solid #ffffff; box-sizing: border-box;
  box-shadow: 0 1px 4px rgba(60, 85, 130, 0.16); text-shadow: 0 1px 2px rgba(30, 50, 90, 0.18);
}
.diaryv-count-badge {
  position: absolute; top: -3px; right: -5px; min-width: 17px; height: 17px; padding: 0 4px; box-sizing: border-box;
  border-radius: 9px; background: #5b7cfa; color: #ffffff; font-size: 10px; font-weight: 700; line-height: 17px; text-align: center;
  border: 1.5px solid #ffffff; box-shadow: 0 1px 4px rgba(70, 100, 180, 0.24);
}
.diaryv-char-name { font-size: 12px; font-weight: 600; color: #3f5068; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.diaryv-character.active .diaryv-char-name { color: #2f4d94; font-weight: 700; }

.diaryv-list-section { flex: none; }
.diaryv-list-head { display: flex; align-items: baseline; justify-content: space-between; margin: 0 2px 8px; }
.diaryv-list-head h3 { margin: 0; font-size: 14px; font-weight: 700; color: #2f3e54; }
.diaryv-list-count { font-size: 11px; color: #8192ab; }
.diaryv-list { display: flex; flex-direction: column; gap: 9px; }
.diaryv-item {
  display: flex; align-items: center; gap: 10px; width: 100%; text-align: left;
  padding: 10px; border-radius: 16px; border: 1px solid #e8eef8; background: #ffffff;
  box-shadow: 0 2px 9px rgba(70, 100, 160, 0.06); cursor: pointer; font-family: inherit;
  transition: transform 0.12s ease, box-shadow 0.15s ease;
}
.diaryv-item:hover { transform: translateY(-1px); box-shadow: 0 4px 13px rgba(70, 100, 160, 0.11); }
.diaryv-date-badge {
  flex: 0 0 auto; width: 42px; height: 46px; border-radius: 12px; background: linear-gradient(160deg, #8fb0ea, #6b8fe0);
  color: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0;
  box-shadow: 0 3px 8px rgba(107, 143, 224, 0.28);
}
.diaryv-date-day { font-size: 18px; font-weight: 700; line-height: 1.15; }
.diaryv-date-month { font-size: 9px; opacity: 0.92; line-height: 1.2; }
.diaryv-item-body { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.diaryv-item-date { font-size: 12.5px; font-weight: 700; color: #2f3e54; line-height: 1.5; overflow-wrap: anywhere; }
.diaryv-item-weather { font-size: 11px; color: #7e90aa; line-height: 1.5; }
.diaryv-item-preview { font-size: 11.5px; color: #5f7088; line-height: 1.6; overflow-wrap: anywhere; }
.diaryv-item-collection { font-size: 10.5px; color: #b07a2d; line-height: 1.5; }
.diaryv-item-arrow { flex: none; font-size: 18px; color: #b7c3d6; line-height: 1; padding-right: 1px; }

.diaryv-empty-list, .diaryv-empty-state {
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px;
  padding: 26px 14px; border-radius: 18px; background: rgba(255, 255, 255, 0.72); border: 1px dashed #d7e3f4;
}
.diaryv-empty-icon { font-size: 26px; line-height: 1.1; }
.diaryv-empty-title { font-size: 13px; font-weight: 700; color: #51627a; }
.diaryv-empty-desc { font-size: 11.5px; line-height: 1.65; color: #8a9bb4; max-width: 270px; }
.diaryv-empty-text { margin: 0; color: #9aa8bc; }

.diaryv-actions {
  flex: none; padding: 8px 14px 12px; display: flex; flex-direction: column; gap: 6px;
  background: linear-gradient(180deg, rgba(246, 250, 255, 0.86), #f7faff);
  border-top: 1px solid rgba(180, 201, 231, 0.38);
}
.diaryv-primary {
  width: 100%; border: none; border-radius: 999px; padding: 12px 16px;
  background: linear-gradient(135deg, #8aa7ee 0%, #6b8fe0 55%, #5f82d8 100%);
  color: #ffffff; font-size: 14px; font-weight: 700; letter-spacing: 0.2px; cursor: pointer; font-family: inherit;
  box-shadow: 0 5px 14px rgba(107, 143, 224, 0.34);
}
.diaryv-actions-sub { display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; }
.diaryv-link-btn { border: none; background: transparent; color: #5977c8; font-size: 11.5px; font-weight: 600; padding: 3px 2px; cursor: pointer; font-family: inherit; text-decoration: underline; text-decoration-color: rgba(89, 119, 200, 0.35); text-underline-offset: 2px; }
.diaryv-copy-status { margin: 0; font-size: 10.5px; line-height: 1.55; color: #4c7a52; background: #f0f8f0; border-radius: 8px; padding: 4px 8px; }
.diaryv-generate-notice { padding: 6px 10px; border-radius: 10px; font-size: 11px; line-height: 1.55; text-align: center; }
.diaryv-generate-notice.ok { background: #e9f8ef; border: 1px solid #bfe8cd; color: #2e7d4f; }
.diaryv-generate-notice.error { background: #fff1f0; border: 1px solid #ffd9d5; color: #b83a3a; }
.diaryv-link-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.diaryv-hint { margin: 0; text-align: center; font-size: 10px; line-height: 1.55; color: #98a6ba; }

/* 详情 */
.diaryv-detail-top { display: flex; align-items: center; justify-content: space-between; padding: 0 2px; }
.diaryv-back { border: none; background: #ffffff; color: #5977c8; font-size: 11.5px; font-weight: 600; padding: 5px 10px; border-radius: 999px; cursor: pointer; font-family: inherit; box-shadow: 0 2px 6px rgba(70, 100, 160, 0.08); }
.diaryv-detail-owner { font-size: 11.5px; color: #7e90aa; }
.diaryv-notebook {
  position: relative; border-radius: 20px; padding: 18px 15px 16px;
  background: #ffffff; box-shadow: 0 3px 16px rgba(70, 100, 160, 0.1);
  border: 1px solid #eef3fb;
}
.diaryv-nb-head { text-align: center; }
.diaryv-nb-date { font-size: 18px; font-weight: 700; color: #2e3d53; letter-spacing: 0.4px; line-height: 1.5; }
.diaryv-nb-weather { font-size: 12.5px; color: #6f8098; margin-top: 1px; line-height: 1.6; }
.diaryv-nb-divider { height: 1px; margin: 11px 10px 12px; background: linear-gradient(90deg, transparent, #d9e3f1 18%, #d9e3f1 82%, transparent); }
.diaryv-nb-title { margin: 0 4px 8px; font-size: 14px; font-weight: 700; color: #33465f; text-align: center; }
.diaryv-paper {
  padding: 0 5px 4px;
  font-family: 'Kaiti SC', 'KaiTi', 'STKaiti', 'LXGW WenKai', 'Microsoft YaHei', serif;
  font-size: 15px; color: #34475f;
  background: repeating-linear-gradient(transparent 0, transparent 29px, #d9e7fa 29px, #d9e7fa 30px);
  background-size: 100% 30px;
  line-height: 30px;
}
.diaryv-paragraph { margin: 0; min-height: 30px; text-indent: 2em; white-space: pre-wrap; overflow-wrap: anywhere; }
.diaryv-run--plain { color: inherit; }
.diaryv-censored {
  background: #475569; color: #475569; border-radius: 2px; padding: 0 2px; cursor: pointer; user-select: none;
  display: inline; text-indent: 0;
  text-shadow: none; transition: background 0.15s ease, color 0.15s ease;
}
.diaryv-censored.is-revealed { background: transparent; color: inherit; cursor: pointer; padding: 0; }
.diaryv-collection {
  display: flex; align-items: center; gap: 10px; margin: 14px 2px 0; padding: 10px 12px; border-radius: 14px;
  background: linear-gradient(135deg, #fff4ef 0%, #fff8f3 55%, #fdf3f8 100%); border: 1px solid #fbe7dd;
}
.diaryv-collection-icon { flex: none; width: 30px; height: 30px; border-radius: 10px; background: #ffffff; color: #e6a15c; font-size: 16px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(200, 150, 100, 0.15); }
.diaryv-collection-body { flex: 1; min-width: 0; }
.diaryv-collection-label { font-size: 10px; font-weight: 700; color: #c08a54; letter-spacing: 0.06em; }
.diaryv-collection-name { font-size: 12.5px; font-weight: 700; color: #6c4a2c; line-height: 1.5; overflow-wrap: anywhere; }
.diaryv-collection-desc { font-size: 11px; line-height: 1.6; color: #8b6f57; overflow-wrap: anywhere; }
.diaryv-decoration { text-align: right; margin-top: 8px; color: #f3c7d4; font-size: 16px; line-height: 1; }
.diaryv-detail-actions { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
.diaryv-btn { border: 1px solid transparent; border-radius: 999px; padding: 7px 16px; font-size: 12px; font-weight: 700; cursor: pointer; font-family: inherit; }
.diaryv-btn-soft { background: #ffffff; border-color: #dbe6fa; color: #4f6fd0; box-shadow: 0 2px 6px rgba(70, 100, 160, 0.06); }
.diaryv-btn-danger-soft { background: #ffffff; border-color: #f3dede; color: #c45b5b; }
.diaryv-btn-ghost { background: #ffffff; border-color: #e2e9f4; color: #64748b; }
.diaryv-btn-primary { background: linear-gradient(135deg, #8aa7ee, #6b8fe0); color: #ffffff; box-shadow: 0 4px 10px rgba(107, 143, 224, 0.26); }
.diaryv-btn-danger { background: #d45b5b; color: #ffffff; }
.diaryv-inline-confirm { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 10px 12px; border-radius: 14px; background: #fff5f5; border: 1px solid #f7dede; font-size: 11.5px; color: #a84e4e; line-height: 1.6; text-align: center; }
.diaryv-inline-confirm-actions { display: flex; gap: 8px; }

/* 表单弹层 */
.diaryv-overlay {
  position: absolute; inset: 0; z-index: 20; background: rgba(30, 45, 75, 0.38);
  display: flex; align-items: flex-end; justify-content: center; padding: 10px; box-sizing: border-box;
}
.diaryv-modal { width: 100%; max-height: 100%; background: #ffffff; border-radius: 20px; box-shadow: 0 16px 44px rgba(25, 45, 85, 0.26); display: flex; flex-direction: column; overflow: hidden; }
.diaryv-modal-head { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 12px 14px 8px; border-bottom: 1px solid #eef2fa; }
.diaryv-modal-title { font-size: 14.5px; font-weight: 700; color: #2f3e54; }
.diaryv-close { width: 26px; height: 26px; border: none; border-radius: 50%; background: #f1f5fb; color: #64748b; font-size: 12px; cursor: pointer; font-family: inherit; }
.diaryv-form-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 10px 14px 5px; display: flex; flex-direction: column; gap: 8px; }
.diaryv-ai-note { display: flex; flex-direction: column; gap: 2px; padding: 7px 9px; border-radius: 10px; background: #f4f8ff; border: 1px solid #e4eefc; font-size: 11px; line-height: 1.55; color: #647891; }
.diaryv-ai-note strong { color: #3f66b5; font-size: 11px; }
.diaryv-form-row { display: flex; gap: 8px; align-items: flex-start; }
.diaryv-field { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.diaryv-label { font-size: 11px; font-weight: 600; color: #6b7b93; }
.diaryv-input, .diaryv-textarea {
  width: 100%; box-sizing: border-box; border: 1px solid #e2e9f4; border-radius: 10px; background: #f8fafd; color: #24364a;
  font-size: 12.5px; line-height: 1.55; font-family: inherit; padding: 7px 9px; outline: none;
}
.diaryv-input:focus, .diaryv-textarea:focus { border-color: #8fb0e8; background: #ffffff; }
.diaryv-textarea { resize: vertical; min-height: 140px; }
.diaryv-form-ai { display: flex; flex-direction: column; gap: 2px; padding: 2px 0; }
.diaryv-form-ai-hint { font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.diaryv-error { margin: 0; padding: 6px 9px; border-radius: 8px; background: #fff1f1; color: #c04b4b; font-size: 11.5px; line-height: 1.55; }
.diaryv-modal-foot { flex: none; display: flex; justify-content: flex-end; gap: 8px; padding: 10px 14px 13px; border-top: 1px solid #eef2fa; }
.diaryv-toast { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 30; background: rgba(31, 45, 66, 0.9); color: #ffffff; font-size: 11.5px; padding: 6px 14px; border-radius: 999px; white-space: nowrap; pointer-events: none; }
</style>
