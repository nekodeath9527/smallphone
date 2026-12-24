<script setup lang="ts">
/**
 * 世界书管理
 *
 * 真读真写：通过 `src/platform/worldbook.ts` 调原生 `SillyTavern.getContext()`
 * 的 `loadWorldInfo` / `saveWorldInfo(name, data, true)`，不使用旧版全局
 * `getWorldbook` / `updateWorldbookWith`（该环境不存在）。
 *
 * 默认只读取当前角色主世界书（即使 0 条 / 未绑定也显示空态，**不会**自动切到其他世界书）；
 * 下拉列表 / 手动输入仅由用户主动切换。手选非主世界书时会明确提示「保存只写这本」，
 * 保存只写入当前显示的世界书。
 */
import { computed, onMounted, ref } from 'vue';
import {
  WORLDBOOK_POSITION_OPTIONS,
  WORLDBOOK_ROLE_OPTIONS,
  applyEntryTag,
  getCurrentPrimaryWorldbook,
  isWorldbookAvailable,
  listWorldbooks,
  readWorldbook,
  saveWorldbook,
  saveWorldbookEntry,
  type WorldbookEntry,
  type WorldbookPositionType,
  type WorldbookRole,
  type WorldbookStrategyType,
} from '../../../platform/worldbook';

type BatchTagMode = 'keep' | 'before' | 'after' | 'character' | 'page' | 'remove';
type BatchEnabledMode = 'keep' | 'enable' | 'disable';

const loading = ref(false);
const saving = ref(false);
const apiAvailable = ref(false);
const error = ref('');
const notice = ref('');

const worldbooks = ref<string[]>([]);
const primaryName = ref('');
const worldbookName = ref('');
const manualName = ref('');

const entries = ref<WorldbookEntry[]>([]);
const selectedUid = ref<number | null>(null);
const selectedUids = ref<number[]>([]);
const dirty = ref(false);

const batchTag = ref<BatchTagMode>('keep');
const batchTagValue = ref('');
const batchEnabled = ref<BatchEnabledMode>('keep');
const tagCharacterNames = ref('');
const tagPageName = ref('');

const selectedEntry = computed<WorldbookEntry | null>(
  () => entries.value.find(entry => entry.uid === selectedUid.value) ?? null,
);

/**
 * 是否正在查看非主世界书：默认只选当前角色主世界书，绝不自动切到别的书；
 * 只有用户从下拉 / 手动输入选择了非主世界书时才为 true。
 */
const isNonPrimary = computed(() => !!worldbookName.value && worldbookName.value !== primaryName.value);
const nonPrimaryNotice = computed(() =>
  isNonPrimary.value
    ? `正在查看非主世界书：${worldbookName.value}（非当前角色主世界书，保存只写这本）`
    : '',
);

function setNotice(message: string): void {
  notice.value = message;
  error.value = '';
}

function setError(message: string): void {
  error.value = message;
  notice.value = '';
}

function clearNotices(): void {
  notice.value = '';
  error.value = '';
}

function markDirty(): void {
  dirty.value = true;
}

const emptyMessage = computed(() => {
  if (!apiAvailable.value) {
    return '无法连接酒馆世界书接口（SillyTavern.getContext().loadWorldInfo 不可用）。请在酒馆中打开小手机扩展后再试，本页不会假装已读取或已写入。';
  }
  if (!worldbookName.value) {
    if (primaryName.value) {
      return `当前角色主世界书「${primaryName.value}」没有读取到内容。可点「刷新」重试，或在上方选择 / 手动输入其他世界书。`;
    }
    if (worldbooks.value.length > 0) {
      return '当前角色没有绑定主世界书。默认不会自动选择其他世界书；可在上方下拉中手动选择一本查看 / 编辑，或手动输入世界书名称后点「加载」。';
    }
    return '当前角色没有绑定主世界书，也没有可选的世界书。请先在酒馆里为角色绑定世界书，或在上方手动输入世界书名称后点「加载」。';
  }
  if (primaryName.value && worldbookName.value === primaryName.value) {
    return `当前角色主世界书「${primaryName.value}」里还没有条目。默认只读取当前角色主世界书，不会自动切换到其他世界书；可在上方下拉或手动输入其他世界书名称查看。`;
  }
  return `世界书「${worldbookName.value}」里还没有条目。`;
});

async function loadEntries(name: string, options: { keepSelection?: boolean } = {}): Promise<boolean> {
  const result = await readWorldbook(name);
  if (!result.ok) {
    error.value = result.error ?? `读取世界书「${name}」失败。`;
    entries.value = [];
    selectedUid.value = null;
    selectedUids.value = [];
    return false;
  }
  error.value = '';
  entries.value = result.entries;
  const previous = selectedUid.value;
  selectedUid.value =
    options.keepSelection && previous !== null && result.entries.some(entry => entry.uid === previous)
      ? previous
      : result.entries[0]?.uid ?? null;
  selectedUids.value = options.keepSelection
    ? selectedUids.value.filter(uid => result.entries.some(entry => entry.uid === uid))
    : [];
  dirty.value = false;
  return true;
}

async function initialLoad(): Promise<void> {
  clearNotices();
  loading.value = true;
  apiAvailable.value = isWorldbookAvailable();
  try {
    if (!apiAvailable.value) {
      worldbooks.value = [];
      primaryName.value = '';
      worldbookName.value = '';
      entries.value = [];
      return;
    }
    const [names, primary] = await Promise.all([listWorldbooks(), getCurrentPrimaryWorldbook()]);
    worldbooks.value = names;
    primaryName.value = primary;
    // 默认只选当前角色主世界书（即使 0 条 / 未绑定也不自动切到其他世界书）。
    worldbookName.value = primary;
    manualName.value = primary;
    if (primary) await loadEntries(primary);
    else {
      entries.value = [];
      selectedUid.value = null;
      selectedUids.value = [];
    }
  } finally {
    loading.value = false;
  }
}

async function refresh(): Promise<void> {
  if (loading.value || saving.value) return;
  clearNotices();
  loading.value = true;
  try {
    const [names, primary] = await Promise.all([listWorldbooks(), getCurrentPrimaryWorldbook()]);
    worldbooks.value = names;
    primaryName.value = primary;
    let target = worldbookName.value;
    // 当前手选的非主世界书还在列表里就保留；否则回到主世界书（未绑定则空态），不再自动找别的书。
    if (target && target !== primary && !names.includes(target)) target = primary;
    if (!target) target = primary;
    worldbookName.value = target;
    manualName.value = target;
    if (target) {
      const ok = await loadEntries(target, { keepSelection: true });
      if (ok) setNotice(`已刷新世界书「${target}」（${entries.value.length} 条）。`);
    } else {
      entries.value = [];
      selectedUid.value = null;
      selectedUids.value = [];
    }
  } finally {
    loading.value = false;
  }
}

async function switchWorldbook(name: string): Promise<void> {
  if (loading.value || saving.value) return;
  clearNotices();
  loading.value = true;
  try {
    worldbookName.value = name;
    manualName.value = name;
    selectedUids.value = [];
    await loadEntries(name);
  } finally {
    loading.value = false;
  }
}

async function onSelectWorldbook(event: Event): Promise<void> {
  const name = (event.target as HTMLSelectElement | null)?.value ?? '';
  // 选空项 = 回到当前角色主世界书（未绑定则显示空态）。
  const next = name || primaryName.value;
  if (next === worldbookName.value) {
    // 状态没变时把下拉框值还原（例如点「选择世界书…」占位项）。
    const selectEl = event.target as HTMLSelectElement | null;
    if (selectEl) selectEl.value = worldbookName.value;
    return;
  }
  if (!next) {
    worldbookName.value = '';
    manualName.value = '';
    entries.value = [];
    selectedUid.value = null;
    selectedUids.value = [];
    clearNotices();
    return;
  }
  await switchWorldbook(next);
}

async function loadManualWorldbook(): Promise<void> {
  const name = manualName.value.trim();
  if (!name) {
    setError('请先输入世界书名称。');
    return;
  }
  if (!isWorldbookAvailable()) {
    setError('无法连接酒馆世界书接口（SillyTavern.getContext().loadWorldInfo 不可用），未读取。');
    return;
  }
  await switchWorldbook(name);
  if (!error.value) {
    if (!worldbooks.value.includes(name)) worldbooks.value = [...worldbooks.value, name];
    setNotice(`已加载世界书「${name}」（${entries.value.length} 条）。`);
  }
}

function selectEntry(uid: number): void {
  selectedUid.value = uid;
}

function toggleSelected(uid: number, event: Event): void {
  const checked = (event.target as HTMLInputElement | null)?.checked === true;
  if (checked) {
    if (!selectedUids.value.includes(uid)) selectedUids.value = [...selectedUids.value, uid];
  } else {
    selectedUids.value = selectedUids.value.filter(item => item !== uid);
  }
}

function setEntryText(field: 'name' | 'content', event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  entry[field] = (event.target as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? '';
  markDirty();
}

function setEntryEnabled(event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  entry.enabled = (event.target as HTMLInputElement | null)?.checked === true;
  markDirty();
}

function setEntryStrategy(event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  const value = (event.target as HTMLSelectElement | null)?.value;
  entry.strategyType = (value === 'constant' ? 'constant' : 'selective') as WorldbookStrategyType;
  markDirty();
}

function setEntryPosition(event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  const value = (event.target as HTMLSelectElement | null)?.value ?? '';
  entry.positionType = value as WorldbookPositionType;
  markDirty();
}

function setEntryRole(event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  const value = (event.target as HTMLSelectElement | null)?.value;
  entry.role = (value === 'user' ? 'user' : value === 'assistant' ? 'assistant' : 'system') as WorldbookRole;
  markDirty();
}

function setEntryNumber(field: 'depth' | 'order', event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  const numeric = Number((event.target as HTMLInputElement | null)?.value ?? '');
  entry[field] = Number.isFinite(numeric) ? Math.trunc(numeric) : 0;
  markDirty();
}

function setEntryKeys(event: Event): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  entry.keys = String((event.target as HTMLInputElement | null)?.value ?? '')
    .split(/[,，、]/)
    .map(key => key.trim())
    .filter(Boolean);
  markDirty();
}

function applyQuickTag(type: 'before' | 'after' | 'character' | 'page' | 'remove'): void {
  const entry = selectedEntry.value;
  if (!entry) return;
  if (type === 'character') {
    const names = tagCharacterNames.value.trim();
    if (!names) {
      setError('人物标签需要至少一个姓名（多个用逗号分隔）。');
      return;
    }
    entry.name = applyEntryTag(entry.name, { type: 'character', characterNames: names });
  } else if (type === 'page') {
    const pageName = tagPageName.value.trim();
    if (!pageName) {
      setError('页面标签需要填写页面名。');
      return;
    }
    entry.name = applyEntryTag(entry.name, { type: 'page', pageName });
  } else {
    entry.name = applyEntryTag(entry.name, { type });
  }
  clearNotices();
  markDirty();
}

async function saveSelectedEntry(): Promise<void> {
  const entry = selectedEntry.value;
  const name = worldbookName.value;
  if (!entry) {
    setError('请先选择要保存的条目。');
    return;
  }
  if (!name) {
    setError('还没有选择世界书，无法保存。');
    return;
  }
  if (saving.value) return;
  saving.value = true;
  clearNotices();
  const savedName = entry.name || '(未命名条目)';
  try {
    const result = await saveWorldbookEntry(name, entry);
    if (!result.ok) {
      setError(result.error ?? '保存失败。');
      return;
    }
    await loadEntries(name, { keepSelection: true });
    setNotice(`已保存条目「${savedName}」到世界书「${name}」（saveWorldInfo，立即写入）。`);
  } finally {
    saving.value = false;
  }
}

async function saveAllEntries(): Promise<void> {
  const name = worldbookName.value;
  if (!name) {
    setError('还没有选择世界书，无法保存。');
    return;
  }
  if (entries.value.length === 0) {
    setError('当前世界书没有可保存的条目。');
    return;
  }
  if (saving.value) return;
  saving.value = true;
  clearNotices();
  const count = entries.value.length;
  try {
    const result = await saveWorldbook(name, entries.value);
    if (!result.ok) {
      setError(result.error ?? '保存失败。');
      return;
    }
    await loadEntries(name, { keepSelection: true });
    setNotice(`已保存全部 ${count} 条到世界书「${name}」（saveWorldInfo，立即写入）。`);
  } finally {
    saving.value = false;
  }
}

async function applyBatch(): Promise<void> {
  const name = worldbookName.value;
  if (!name) {
    setError('还没有选择世界书。');
    return;
  }
  if (saving.value) return;
  const targets = entries.value.filter(entry => selectedUids.value.includes(entry.uid));
  if (targets.length === 0) {
    setError('请先在左侧勾选要批量操作的条目。');
    return;
  }
  const tagType = batchTag.value;
  const value = batchTagValue.value.trim();
  if (tagType === 'character' && !value) {
    setError('批量人物标签需要填写至少一个姓名（多个用逗号分隔）。');
    return;
  }
  if (tagType === 'page' && !value) {
    setError('批量页面标签需要填写页面名。');
    return;
  }
  if (tagType === 'keep' && batchEnabled.value === 'keep') {
    setError('请选择要批量应用的标签或启用状态。');
    return;
  }

  for (const entry of targets) {
    if (tagType === 'remove') {
      entry.name = applyEntryTag(entry.name, { type: 'remove' });
    } else if (tagType === 'character') {
      entry.name = applyEntryTag(entry.name, { type: 'character', characterNames: value });
    } else if (tagType === 'page') {
      entry.name = applyEntryTag(entry.name, { type: 'page', pageName: value });
    } else if (tagType !== 'keep') {
      entry.name = applyEntryTag(entry.name, { type: tagType });
    }
    if (batchEnabled.value === 'enable') entry.enabled = true;
    else if (batchEnabled.value === 'disable') entry.enabled = false;
  }

  saving.value = true;
  clearNotices();
  try {
    const result = await saveWorldbook(name, entries.value);
    if (!result.ok) {
      setError(result.error ?? '批量保存失败。');
      return;
    }
    await loadEntries(name, { keepSelection: true });
    setNotice(`已批量更新 ${targets.length} 条并保存到世界书「${name}」。`);
  } finally {
    saving.value = false;
  }
}

async function setBatchEnabled(enabled: boolean): Promise<void> {
  const name = worldbookName.value;
  if (!name) {
    setError('还没有选择世界书。');
    return;
  }
  if (saving.value) return;
  const targets = entries.value.filter(entry => selectedUids.value.includes(entry.uid));
  if (targets.length === 0) {
    setError('请先在左侧勾选要批量操作的条目。');
    return;
  }
  for (const entry of targets) entry.enabled = enabled;
  saving.value = true;
  clearNotices();
  try {
    const result = await saveWorldbook(name, entries.value);
    if (!result.ok) {
      setError(result.error ?? '批量保存失败。');
      return;
    }
    await loadEntries(name, { keepSelection: true });
    setNotice(`已批量${enabled ? '启用' : '禁用'} ${targets.length} 条并保存到世界书「${name}」。`);
  } finally {
    saving.value = false;
  }
}

function onBatchTagChange(event: Event): void {
  const value = (event.target as HTMLSelectElement | null)?.value ?? 'keep';
  batchTag.value =
    value === 'before' || value === 'after' || value === 'character' || value === 'page' || value === 'remove'
      ? value
      : 'keep';
}

function onBatchEnabledChange(event: Event): void {
  const value = (event.target as HTMLSelectElement | null)?.value ?? 'keep';
  batchEnabled.value = value === 'enable' || value === 'disable' ? value : 'keep';
}

onMounted(() => {
  void initialLoad();
});
</script>

<template>
  <section class="settings-section sp-wb-page" data-sp-test="settings-subpage" data-settings-page="worldbook">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div class="sp-toolbar">
      <div class="sp-toolbar-head">
        <span class="settings-detail-subtitle">世界书</span>
        <span v-if="dirty" class="sp-dirty" data-sp-test="worldbook-dirty">有未保存修改</span>
      </div>
      <div class="sp-inline-row">
        <select
          class="settings-input"
          data-sp-test="worldbook-select"
          :value="worldbookName"
          :disabled="loading || saving"
          aria-label="选择世界书"
          @change="onSelectWorldbook"
        >
          <option value="">选择世界书…</option>
          <option v-for="name in worldbooks" :key="name" :value="name">{{ name }}</option>
          <option v-if="primaryName && primaryName !== worldbookName && !worldbooks.includes(primaryName)" :value="primaryName">{{ primaryName }}（角色主世界书）</option>
          <option v-if="worldbookName && !worldbooks.includes(worldbookName)" :value="worldbookName">{{ worldbookName }}（当前）</option>
        </select>
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="worldbook-refresh" :disabled="loading || saving" @click="refresh">刷新</button>
      </div>
      <div class="sp-inline-row">
        <input
          v-model="manualName"
          class="settings-input"
          type="text"
          data-sp-test="worldbook-name"
          placeholder="或手动输入世界书名称"
          aria-label="手动输入世界书名称"
          @keyup.enter="loadManualWorldbook"
        />
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="worldbook-load" :disabled="loading || saving" @click="loadManualWorldbook">加载</button>
      </div>
      <p class="settings-field-hint">
        当前角色主世界书：<strong data-sp-test="worldbook-primary">{{ primaryName || '未绑定' }}</strong>；当前显示：<strong data-sp-test="worldbook-current">{{ worldbookName || '—' }}</strong>（{{ entries.length }} 条）。默认只读取当前角色主世界书，不会自动切换到其他世界书。
      </p>
      <p v-if="nonPrimaryNotice" class="settings-warn" data-sp-test="worldbook-non-primary" data-non-primary="1">ℹ️ {{ nonPrimaryNotice }}</p>
    </div>

    <div v-if="loading" class="sp-empty" data-sp-test="worldbook-loading">加载中…</div>

    <template v-else-if="!apiAvailable || !worldbookName">
      <div class="sp-empty" data-sp-test="worldbook-empty">
        <p>{{ emptyMessage }}</p>
        <p class="settings-field-hint">世界书管理依赖酒馆原生世界书 API（loadWorldInfo / saveWorldInfo）；默认只读当前角色主世界书，其他世界书需手动选择；新版不会假装写入。</p>
      </div>
    </template>

    <template v-else>
      <div v-if="entries.length === 0" class="sp-empty" data-sp-test="worldbook-empty">
        <p>{{ emptyMessage }}</p>
        <p class="settings-field-hint">可在上方下拉 / 手动输入其他世界书名称查看；若主世界书为空，可到酒馆的世界书里添加条目后再点「刷新」。</p>
      </div>

      <template v-else>
        <div class="sp-batch" data-sp-test="worldbook-batch">
          <div class="sp-batch-head">
            <span class="sp-batch-title">批量操作</span>
            <span class="settings-field-hint">已选 {{ selectedUids.length }} / {{ entries.length }} 条</span>
            <button type="button" class="sp-link-btn" data-sp-test="worldbook-batch-clear" @click="selectedUids = []">清空选择</button>
          </div>
          <div class="sp-batch-row">
            <select class="settings-input" data-sp-test="worldbook-batch-tag" :value="batchTag" aria-label="批量标签" @change="onBatchTagChange">
              <option value="keep">标签：保持不变</option>
              <option value="before">标签：&lt;前置&gt;</option>
              <option value="after">标签：&lt;后置&gt;</option>
              <option value="character">标签：&lt;人物|…&gt;</option>
              <option value="page">标签：&lt;页面|…&gt;</option>
              <option value="remove">清除标签</option>
            </select>
            <input
              v-model="batchTagValue"
              class="settings-input"
              type="text"
              data-sp-test="worldbook-batch-tag-value"
              placeholder="人物姓名（逗号分隔）或页面名"
              aria-label="批量标签参数"
            />
          </div>
          <div class="sp-batch-row">
            <select class="settings-input" data-sp-test="worldbook-batch-enabled" :value="batchEnabled" aria-label="批量启用状态" @change="onBatchEnabledChange">
              <option value="keep">启用状态：保持不变</option>
              <option value="enable">启用</option>
              <option value="disable">禁用</option>
            </select>
            <button type="button" class="settings-btn" data-sp-test="worldbook-batch-apply" :disabled="saving || loading" @click="applyBatch">批量应用并保存</button>
          </div>
          <div class="sp-batch-row">
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="worldbook-batch-enable" :disabled="saving || loading" @click="setBatchEnabled(true)">批量启用</button>
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="worldbook-batch-disable" :disabled="saving || loading" @click="setBatchEnabled(false)">批量禁用</button>
          </div>
        </div>

        <div class="sp-wb-layout">
          <div class="sp-wb-list" data-sp-test="worldbook-list">
            <div
              v-for="entry in entries"
              :key="entry.uid"
              class="sp-entry-row"
              :class="{ 'sp-entry-row--active': entry.uid === selectedUid }"
              :data-uid="entry.uid"
            >
              <input
                type="checkbox"
                class="sp-entry-check"
                data-sp-test="worldbook-entry-select"
                :data-uid="entry.uid"
                :checked="selectedUids.includes(entry.uid)"
                :aria-label="'选择条目 ' + (entry.name || entry.uid)"
                @change="toggleSelected(entry.uid, $event)"
              />
              <button
                type="button"
                class="sp-entry-btn"
                data-sp-test="worldbook-entry"
                :data-uid="entry.uid"
                :aria-pressed="entry.uid === selectedUid"
                @click="selectEntry(entry.uid)"
              >
                <span class="sp-entry-title">{{ entry.name || '(未命名条目)' }}</span>
                <span class="sp-entry-meta">
                  <span class="sp-pill" :class="entry.enabled ? 'sp-pill--on' : 'sp-pill--off'">{{ entry.enabled ? '启用' : '停用' }}</span>
                  <span class="sp-pill">{{ entry.strategyType === 'constant' ? '永久' : '关键词' }}</span>
                  <span class="sp-pill">{{ (WORLDBOOK_POSITION_OPTIONS.find(opt => opt.value === entry.positionType)?.label) || entry.positionType }}</span>
                </span>
              </button>
            </div>
          </div>

          <div v-if="selectedEntry" class="sp-editor" data-sp-test="worldbook-editor">
            <div class="settings-detail-subtitle">编辑条目 #{{ selectedEntry.uid }}</div>
            <div class="settings-card sp-form">
              <label class="settings-field">
                <span class="settings-field-label">标题 / comment（可带旧版标签）</span>
                <input
                  class="settings-input"
                  type="text"
                  data-sp-test="worldbook-entry-title"
                  :value="selectedEntry.name"
                  aria-label="条目标题"
                  @input="setEntryText('name', $event)"
                />
              </label>

              <div class="sp-quick-tag">
                <span class="settings-field-hint">标签快捷写：</span>
                <div class="sp-inline-row">
                  <input v-model="tagCharacterNames" class="settings-input" type="text" data-sp-test="worldbook-tag-character-names" placeholder="人物姓名（多个用逗号）" aria-label="人物姓名" />
                  <button type="button" class="sp-chip" data-sp-test="worldbook-tag-character" @click="applyQuickTag('character')">人物</button>
                </div>
                <div class="sp-inline-row">
                  <input v-model="tagPageName" class="settings-input" type="text" data-sp-test="worldbook-tag-page-name" placeholder="页面名（如 私聊 / 动态）" aria-label="页面名" />
                  <button type="button" class="sp-chip" data-sp-test="worldbook-tag-page" @click="applyQuickTag('page')">页面</button>
                </div>
                <div class="sp-chip-row">
                  <button type="button" class="sp-chip" data-sp-test="worldbook-tag-before" @click="applyQuickTag('before')">前置</button>
                  <button type="button" class="sp-chip" data-sp-test="worldbook-tag-after" @click="applyQuickTag('after')">后置</button>
                  <button type="button" class="sp-chip" data-sp-test="worldbook-tag-clear" @click="applyQuickTag('remove')">清除标签</button>
                </div>
              </div>

              <label class="settings-field">
                <span class="settings-field-label">内容</span>
                <textarea
                  class="settings-input settings-textarea"
                  rows="9"
                  data-sp-test="worldbook-entry-content"
                  :value="selectedEntry.content"
                  aria-label="条目内容"
                  @input="setEntryText('content', $event)"
                ></textarea>
              </label>

              <label class="settings-check">
                <input
                  type="checkbox"
                  data-sp-test="worldbook-entry-enabled"
                  :checked="selectedEntry.enabled"
                  @change="setEntryEnabled"
                />
                <span>启用该条目</span>
              </label>

              <div class="sp-grid-2">
                <label class="settings-field">
                  <span class="settings-field-label">触发策略</span>
                  <select class="settings-input" data-sp-test="worldbook-entry-strategy" :value="selectedEntry.strategyType" aria-label="触发策略" @change="setEntryStrategy">
                    <option value="constant">constant · 永久（常驻）</option>
                    <option value="selective">selective · 关键词</option>
                  </select>
                </label>
                <label class="settings-field">
                  <span class="settings-field-label">插入位置 position</span>
                  <select class="settings-input" data-sp-test="worldbook-entry-position" :value="selectedEntry.positionType" aria-label="插入位置" @change="setEntryPosition">
                    <option v-for="opt in WORLDBOOK_POSITION_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </label>
                <label class="settings-field">
                  <span class="settings-field-label">角色 role</span>
                  <select class="settings-input" data-sp-test="worldbook-entry-role" :value="selectedEntry.role" aria-label="角色" @change="setEntryRole">
                    <option v-for="opt in WORLDBOOK_ROLE_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </label>
                <label class="settings-field">
                  <span class="settings-field-label">深度 depth</span>
                  <input class="settings-input" type="number" step="1" data-sp-test="worldbook-entry-depth" :value="selectedEntry.depth" aria-label="深度 depth" @input="setEntryNumber('depth', $event)" />
                </label>
                <label class="settings-field">
                  <span class="settings-field-label">顺序 order</span>
                  <input class="settings-input" type="number" step="1" data-sp-test="worldbook-entry-order" :value="selectedEntry.order" aria-label="顺序 order" @input="setEntryNumber('order', $event)" />
                </label>
              </div>

              <label class="settings-field">
                <span class="settings-field-label">关键词 keys（selective 时生效，逗号分隔）</span>
                <input
                  class="settings-input"
                  type="text"
                  data-sp-test="worldbook-entry-keys"
                  :value="selectedEntry.keys.join(', ')"
                  aria-label="关键词"
                  @input="setEntryKeys"
                />
              </label>

              <div class="settings-actions">
                <button type="button" class="settings-btn" data-sp-test="worldbook-entry-save" :disabled="saving" @click="saveSelectedEntry">
                  {{ saving ? '保存中…' : '保存此条目' }}
                </button>
                <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="worldbook-save-all" :disabled="saving" @click="saveAllEntries">保存全部</button>
              </div>
              <p class="settings-field-hint">
                保存调用原生 <code>saveWorldInfo(name, data, true)</code> 立即写入酒馆世界书，并重新读取确认；未编辑的字段与原条目里的未知字段会原样保留。
              </p>
            </div>
          </div>
        </div>
        <p class="settings-tip">
          左侧点条目切换编辑；勾选后可批量改标签 / 启用状态。标签写法规格：<code>&lt;前置&gt;</code>、<code>&lt;后置&gt;</code>、<code>&lt;人物|名,名&gt;</code>、<code>&lt;页面|名&gt;</code>。这里的标签只是写进条目标题，供本机 AI 生成功能读取（旧版 <code>[phone_insert / auto_message]</code> 标签保持原样）。
        </p>
      </template>
    </template>
  </section>
</template>

<style scoped>
.sp-wb-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sp-wb-page .settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
  overflow-wrap: anywhere;
}
.sp-wb-page .settings-notice--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}
.sp-toolbar {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
}
.sp-toolbar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sp-dirty {
  font-size: 10.5px;
  font-weight: 700;
  color: #b45309;
  background: #fff7ed;
  border-radius: 999px;
  padding: 1px 8px;
}
.sp-inline-row {
  display: flex;
  gap: 6px;
  align-items: center;
}
.sp-inline-row .settings-input {
  flex: 1 1 auto;
  min-width: 0;
}
.sp-wb-page .settings-input {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 12.5px;
  line-height: 1.5;
  outline: none;
  font-family: inherit;
}
.sp-wb-page .settings-textarea {
  resize: vertical;
}
.sp-wb-page .settings-btn {
  flex: 0 0 auto;
  padding: 7px 14px;
  border-radius: 10px;
  border: none;
  background: #6366f1;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.6;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
}
.sp-wb-page .settings-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
.sp-wb-page .settings-btn--ghost {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
}
.sp-wb-page .settings-actions {
  display: flex;
  gap: 7px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
.sp-wb-page .settings-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.sp-wb-page .settings-field-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}
.sp-wb-page .settings-field-hint {
  font-size: 10.5px;
  line-height: 1.55;
  color: #94a3b8;
}
.sp-wb-page .settings-card {
  padding: 12px 14px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
}
.sp-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sp-empty {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 14px;
  border-radius: 14px;
  background: #fff;
  border: 1px dashed #dbe3f0;
  color: #475569;
  font-size: 12px;
  line-height: 1.6;
}
.sp-empty p {
  margin: 0;
}
.sp-warn {
  margin: 0;
  padding: 6px 9px;
  border-radius: 9px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  font-size: 10.5px;
  line-height: 1.6;
  color: #9a3412;
}
.sp-batch {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 9px 11px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e6eaf3;
}
.sp-batch-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.sp-batch-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #334155;
}
.sp-batch-row {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}
.sp-batch-row .settings-input {
  flex: 1 1 140px;
  min-width: 0;
}
.sp-batch-row .settings-btn {
  flex: 0 0 auto;
}
.sp-link-btn {
  border: none;
  background: none;
  padding: 0;
  color: #4f6ef0;
  font-size: 10.5px;
  cursor: pointer;
  font-family: inherit;
}
.sp-wb-layout {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sp-wb-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 260px;
  overflow-y: auto;
  padding: 2px;
}
.sp-entry-row {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  border-radius: 11px;
  border: 1px solid #e6eaf3;
  background: #fff;
  padding: 2px 4px 2px 0;
}
.sp-entry-row--active {
  border-color: #a5b4fc;
  background: #f5f7ff;
}
.sp-entry-check {
  flex: 0 0 auto;
  margin: 11px 4px 0 8px;
}
.sp-entry-btn {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  border: none;
  background: none;
  padding: 7px 6px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  color: inherit;
}
.sp-entry-title {
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.sp-entry-meta {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.sp-pill {
  padding: 0 6px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.7;
}
.sp-pill--on {
  background: #ecfdf5;
  color: #047857;
}
.sp-pill--off {
  background: #fef2f2;
  color: #b91c1c;
}
.sp-editor {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.sp-quick-tag {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px;
  border-radius: 11px;
  background: #f8fafc;
  border: 1px dashed #dbe3f0;
}
.sp-chip-row {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}
.sp-chip {
  flex: 0 0 auto;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #c7d2fe;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
}
.sp-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.sp-check {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #334155;
  cursor: pointer;
}
.sp-wb-page .settings-tip {
  margin: 4px 4px 2px;
  font-size: 10.5px;
  line-height: 1.6;
  color: #98a0ad;
}
.sp-wb-page code {
  font-size: 10px;
  color: #64748b;
}
@media (min-width: 560px) {
  .sp-wb-layout {
    flex-direction: row;
    align-items: flex-start;
  }
  .sp-wb-list {
    flex: 0 0 38%;
    max-height: 520px;
  }
  .sp-editor {
    flex: 1 1 auto;
    min-width: 0;
  }
}
</style>
