<script setup lang="ts">
/**
 * 预设配置 / 自动填充管理
 *
 * 沿用旧版 localStorage 键保存：
 * - 预设配置：phone_presets（8 个固定提示词块 + 预设管理 + 导入导出）
 * - 自动填充：phone_autofill_presets + phone_other_settings（20 项格式指导 + 历史配置 + 预设管理）
 *
 * 说明：新版主剧情仍由酒馆当前模型生成；这里编辑的数据按旧键保存，供后续本机 AI 生成功能使用，
 * 并不代表“已经生效”。内置默认项不落盘、不可改名/删除/覆盖。
 */
import { computed, onMounted, ref } from 'vue';
import {
  AUTOFILL_PRESET_STORAGE_KEY,
  BUILTIN_AUTOFILL_PRESET_ID,
  BUILTIN_PRESET_ID,
  FORMAT_GUIDE_FIELDS,
  OTHER_SETTINGS_STORAGE_KEY,
  PRESET_STORAGE_KEY,
  PROMPT_BLOCK_ROLES,
  buildPresetExport,
  createDefaultBlocks,
  createDefaultFormatGuide,
  isBuiltinAutofillId,
  isBuiltinPresetId,
  loadAutoFill,
  loadPresets,
  normalizeHistoryConfig,
  parseImportedPreset,
  saveAutoFill,
  savePresets,
  type AutoFillPreset,
  type FormatGuide,
  type HistoryConfig,
  type PromptBlock,
  type PromptPreset,
} from '../preset-config';

type TabId = 'config' | 'autofill';

const tab = ref<TabId>('config');
const notice = ref('');
const errorNotice = ref('');

function setNotice(message: string): void {
  notice.value = message;
  errorNotice.value = '';
}

function setError(message: string): void {
  errorNotice.value = message;
  notice.value = '';
}

function clearNotices(): void {
  notice.value = '';
  errorNotice.value = '';
}

function cloneBlocks(source: PromptBlock[]): PromptBlock[] {
  return source.map(block => ({ ...block }));
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function switchTab(next: TabId): void {
  if (tab.value === next) return;
  tab.value = next;
  clearNotices();
}

// ---------------------------------------------------------------------------
// 预设配置
// ---------------------------------------------------------------------------

const presets = ref<PromptPreset[]>([]);
const activePresetId = ref<string>(BUILTIN_PRESET_ID);
const blocks = ref<PromptBlock[]>(createDefaultBlocks());
const nameDraft = ref('');
const newPresetName = ref('');
const importText = ref('');
const exportText = ref('');
const pendingDeleteId = ref<string | null>(null);

const activePreset = computed<PromptPreset | null>(
  () => presets.value.find(preset => preset.id === activePresetId.value) ?? null,
);
const isBuiltinActive = computed(() => isBuiltinPresetId(activePresetId.value));

function loadPresetDraft(): void {
  const active = activePreset.value;
  blocks.value = active ? cloneBlocks(active.blocks) : createDefaultBlocks();
  nameDraft.value = active?.name ?? '';
}

function initPresetState(): void {
  const loaded = loadPresets();
  presets.value = loaded.presets;
  activePresetId.value = loaded.activePresetId;
  nameDraft.value = '';
  newPresetName.value = '';
  importText.value = '';
  exportText.value = '';
  pendingDeleteId.value = null;
  loadPresetDraft();
}

function onSelectPreset(event: Event): void {
  const id = (event.target as HTMLSelectElement | null)?.value ?? '';
  selectPreset(id);
}

function selectPreset(id: string): void {
  if (!presets.value.some(preset => preset.id === id)) return;
  activePresetId.value = id;
  pendingDeleteId.value = null;
  exportText.value = '';
  clearNotices();
  loadPresetDraft();
  const saved = savePresets(presets.value, activePresetId.value);
  if (!saved.ok) setError(saved.error ?? '保存预设选择失败。');
}

function makeUniquePresetId(): string {
  const base = `preset_${Date.now()}`;
  let id = base;
  let suffix = 1;
  while (presets.value.some(preset => preset.id === id)) {
    id = `${base}_${suffix}`;
    suffix += 1;
  }
  return id;
}

function nextPresetName(): string {
  const names = new Set(presets.value.map(preset => preset.name));
  let index = 1;
  while (names.has(`新预设 ${index}`)) index += 1;
  return `新预设 ${index}`;
}

function createPreset(): void {
  const now = Date.now();
  const name = newPresetName.value.trim() || nextPresetName();
  const preset: PromptPreset = {
    id: makeUniquePresetId(),
    name,
    blocks: cloneBlocks(blocks.value),
    createdAt: now,
    updatedAt: now,
  };
  presets.value = [...presets.value, preset];
  activePresetId.value = preset.id;
  newPresetName.value = '';
  nameDraft.value = preset.name;
  exportText.value = '';
  pendingDeleteId.value = null;
  const saved = savePresets(presets.value, activePresetId.value);
  if (saved.ok) setNotice(`已新建预设「${name}」并保存到本机（${PRESET_STORAGE_KEY}）。`);
  else setError(saved.error ?? '保存失败。');
}

function saveCurrentPreset(): void {
  const preset = activePreset.value;
  if (!preset) {
    setError('请先选择一个预设。');
    return;
  }
  if (isBuiltinPresetId(preset.id)) {
    setError('内置默认预设不可直接覆盖，请先点「新建预设」另存后再保存。');
    return;
  }
  preset.blocks = cloneBlocks(blocks.value);
  preset.updatedAt = Date.now();
  nameDraft.value = preset.name;
  const saved = savePresets(presets.value, activePresetId.value);
  if (saved.ok) setNotice(`已保存预设「${preset.name}」（${preset.blocks.length} 个提示词块）到本机 ${PRESET_STORAGE_KEY}。`);
  else setError(saved.error ?? '保存失败。');
}

function renameCurrentPreset(): void {
  const preset = activePreset.value;
  if (!preset) {
    setError('请先选择一个预设。');
    return;
  }
  if (isBuiltinPresetId(preset.id)) {
    setError('内置默认预设不可重命名。');
    return;
  }
  const nextName = nameDraft.value.trim();
  if (!nextName) {
    setError('预设名称不能为空。');
    return;
  }
  if (nextName === preset.name) {
    setNotice('预设名称没有变化。');
    return;
  }
  const previous = preset.name;
  preset.name = nextName;
  preset.updatedAt = Date.now();
  const saved = savePresets(presets.value, activePresetId.value);
  if (saved.ok) setNotice(`已把预设「${previous}」重命名为「${nextName}」。`);
  else {
    preset.name = previous;
    nameDraft.value = previous;
    setError(saved.error ?? '重命名保存失败。');
  }
}

function deleteCurrentPreset(): void {
  const preset = activePreset.value;
  if (!preset) {
    setError('请先选择一个预设。');
    return;
  }
  if (isBuiltinPresetId(preset.id)) {
    setError('内置默认预设不可删除。');
    return;
  }
  if (pendingDeleteId.value !== preset.id) {
    pendingDeleteId.value = preset.id;
    setNotice(`再点一次「确认删除」将删除预设「${preset.name}」（只删本机 ${PRESET_STORAGE_KEY} 里的这一项）。`);
    return;
  }
  const deletedName = preset.name;
  presets.value = presets.value.filter(item => item.id !== preset.id);
  activePresetId.value = BUILTIN_PRESET_ID;
  pendingDeleteId.value = null;
  exportText.value = '';
  loadPresetDraft();
  const saved = savePresets(presets.value, activePresetId.value);
  if (saved.ok) setNotice(`已删除预设「${deletedName}」，并回到内置默认预设。`);
  else setError(saved.error ?? '删除后保存失败。');
}

function exportCurrentPreset(): void {
  const preset = activePreset.value;
  if (!preset) {
    setError('请先选择一个预设。');
    return;
  }
  const payload = buildPresetExport({ name: preset.name, blocks: blocks.value });
  exportText.value = JSON.stringify(payload, null, 2);

  let downloaded = false;
  try {
    if (
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof (URL as any).createObjectURL === 'function' &&
      typeof document !== 'undefined'
    ) {
      const blob = new Blob([exportText.value], { type: 'application/json' });
      const url = (URL as any).createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `preset_${preset.name || 'preset'}_${Date.now()}.json`;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      if (typeof (URL as any).revokeObjectURL === 'function') {
        try {
          (URL as any).revokeObjectURL(url);
        } catch {
          // 忽略：对象 URL 释放失败不影响导出结果。
        }
      }
      downloaded = true;
    }
  } catch {
    downloaded = false;
  }

  setNotice(
    downloaded
      ? '已生成当前预设 JSON：已尝试下载，同时显示在下方（可复制保存）。'
      : '已生成当前预设 JSON，显示在下方（可复制保存）。',
  );
}

function importPresetFromText(): void {
  const parsed = parseImportedPreset(importText.value);
  if (!parsed.ok || !parsed.preset) {
    setError(parsed.error ?? '导入失败。');
    return;
  }
  let preset = parsed.preset;
  if (presets.value.some(item => item.id === preset.id)) {
    preset = { ...preset, id: makeUniquePresetId() };
  }
  presets.value = [...presets.value, preset];
  activePresetId.value = preset.id;
  pendingDeleteId.value = null;
  exportText.value = '';
  importText.value = '';
  loadPresetDraft();
  const saved = savePresets(presets.value, activePresetId.value);
  if (saved.ok) setNotice(`已导入预设「${preset.name}」并保存到本机 ${PRESET_STORAGE_KEY}。`);
  else setError(saved.error ?? '导入后保存失败。');
}

function moveBlock(index: number, delta: number): void {
  const target = index + delta;
  if (index < 0 || index >= blocks.value.length) return;
  if (target < 0 || target >= blocks.value.length) return;
  const list = [...blocks.value];
  const [moved] = list.splice(index, 1);
  if (!moved) return;
  list.splice(target, 0, moved);
  blocks.value = list;
  pendingDeleteId.value = null;
}

// ---------------------------------------------------------------------------
// 自动填充管理
// ---------------------------------------------------------------------------

const autofillPresets = ref<AutoFillPreset[]>([]);
const autofillActiveId = ref<string>(BUILTIN_AUTOFILL_PRESET_ID);
const autofillNameDraft = ref('');
const autofillNewName = ref('');
const pendingAutofillDelete = ref<string | null>(null);
const formatGuide = ref<FormatGuide>(createDefaultFormatGuide());
const historyConfig = ref<HistoryConfig>(normalizeHistoryConfig(null));

const activeAutoFill = computed<AutoFillPreset | null>(
  () => autofillPresets.value.find(preset => preset.id === autofillActiveId.value) ?? null,
);
const isBuiltinAutoFillActive = computed(() => isBuiltinAutofillId(autofillActiveId.value));

function copyAutoFillToWorking(preset: AutoFillPreset): void {
  formatGuide.value = { ...createDefaultFormatGuide(), ...cloneJson(preset.formatGuide) } as FormatGuide;
  historyConfig.value = normalizeHistoryConfig(preset.historyConfig);
  autofillNameDraft.value = preset.name;
}

function initAutoFillState(): void {
  const loaded = loadAutoFill();
  autofillPresets.value = loaded.presets;
  autofillActiveId.value = loaded.activePresetId;
  autofillNameDraft.value = '';
  autofillNewName.value = '';
  pendingAutofillDelete.value = null;
  formatGuide.value = { ...createDefaultFormatGuide(), ...loaded.formatGuide } as FormatGuide;
  historyConfig.value = normalizeHistoryConfig(loaded.historyConfig);
  const active = autofillPresets.value.find(preset => preset.id === autofillActiveId.value);
  autofillNameDraft.value = active?.name ?? '';
}

function autoFillSaveInput() {
  return {
    presets: autofillPresets.value,
    activePresetId: autofillActiveId.value,
    formatGuide: formatGuide.value,
    historyConfig: normalizeHistoryConfig(historyConfig.value),
  };
}

function onSelectAutoFill(event: Event): void {
  const id = (event.target as HTMLSelectElement | null)?.value ?? '';
  selectAutoFill(id);
}

function selectAutoFill(id: string): void {
  const preset = autofillPresets.value.find(item => item.id === id);
  if (!preset) return;
  autofillActiveId.value = id;
  pendingAutofillDelete.value = null;
  clearNotices();
  copyAutoFillToWorking(preset);
  const saved = saveAutoFill(autoFillSaveInput());
  if (saved.ok) setNotice(`已切换到自动填充「${preset.name}」，当前格式指导 / 历史配置已写入本机 ${OTHER_SETTINGS_STORAGE_KEY}。`);
  else setError(saved.error ?? '保存失败。');
}

function makeUniqueAutoFillId(): string {
  const base = `autofill_${Date.now()}`;
  let id = base;
  let suffix = 1;
  while (autofillPresets.value.some(preset => preset.id === id)) {
    id = `${base}_${suffix}`;
    suffix += 1;
  }
  return id;
}

function nextAutoFillName(): string {
  const names = new Set(autofillPresets.value.map(preset => preset.name));
  let index = 1;
  while (names.has(`新自动填充 ${index}`)) index += 1;
  return `新自动填充 ${index}`;
}

function createAutoFillPreset(): void {
  const now = Date.now();
  const name = autofillNewName.value.trim() || nextAutoFillName();
  const preset: AutoFillPreset = {
    id: makeUniqueAutoFillId(),
    name,
    formatGuide: cloneJson(formatGuide.value),
    historyConfig: normalizeHistoryConfig(historyConfig.value),
    createdAt: now,
    updatedAt: now,
  };
  autofillPresets.value = [...autofillPresets.value, preset];
  autofillActiveId.value = preset.id;
  autofillNewName.value = '';
  autofillNameDraft.value = preset.name;
  pendingAutofillDelete.value = null;
  const saved = saveAutoFill(autoFillSaveInput());
  if (saved.ok) setNotice(`已新建自动填充「${name}」并保存到本机（${AUTOFILL_PRESET_STORAGE_KEY} + ${OTHER_SETTINGS_STORAGE_KEY}）。`);
  else setError(saved.error ?? '保存失败。');
}

function saveAutoFillCurrent(): void {
  const preset = activeAutoFill.value;
  if (!preset) {
    setError('请先选择一个自动填充。');
    return;
  }
  if (isBuiltinAutofillId(preset.id)) {
    setError('内置默认自动填充不可直接覆盖，请先点「新建自动填充」另存；本次修改尚未写入预设。');
    return;
  }
  preset.formatGuide = cloneJson(formatGuide.value);
  preset.historyConfig = normalizeHistoryConfig(historyConfig.value);
  preset.updatedAt = Date.now();
  autofillNameDraft.value = preset.name;
  const saved = saveAutoFill(autoFillSaveInput());
  if (saved.ok) setNotice(`自动填充「${preset.name}」已保存到本机（${AUTOFILL_PRESET_STORAGE_KEY} + ${OTHER_SETTINGS_STORAGE_KEY}）。`);
  else setError(saved.error ?? '保存失败。');
}

function saveAutoFillAll(): void {
  const preset = activeAutoFill.value;
  let message: string;
  if (preset && !isBuiltinAutofillId(preset.id)) {
    preset.formatGuide = cloneJson(formatGuide.value);
    preset.historyConfig = normalizeHistoryConfig(historyConfig.value);
    preset.updatedAt = Date.now();
    message = `已保存当前自动填充「${preset.name}」及本机设置（${AUTOFILL_PRESET_STORAGE_KEY} + ${OTHER_SETTINGS_STORAGE_KEY}）。`;
  } else {
    message = `已把当前格式指导 / 历史配置保存到本机 ${OTHER_SETTINGS_STORAGE_KEY}（内置默认自动填充未被改写；如需保留为预设请点「新建自动填充」）。`;
  }
  const saved = saveAutoFill(autoFillSaveInput());
  if (saved.ok) setNotice(message);
  else setError(saved.error ?? '保存失败。');
}

function renameAutoFillPreset(): void {
  const preset = activeAutoFill.value;
  if (!preset) {
    setError('请先选择一个自动填充。');
    return;
  }
  if (isBuiltinAutofillId(preset.id)) {
    setError('内置默认自动填充不可重命名。');
    return;
  }
  const nextName = autofillNameDraft.value.trim();
  if (!nextName) {
    setError('自动填充名称不能为空。');
    return;
  }
  if (nextName === preset.name) {
    setNotice('自动填充名称没有变化。');
    return;
  }
  const previous = preset.name;
  preset.name = nextName;
  preset.updatedAt = Date.now();
  const saved = saveAutoFill(autoFillSaveInput());
  if (saved.ok) setNotice(`已把自动填充「${previous}」重命名为「${nextName}」。`);
  else {
    preset.name = previous;
    autofillNameDraft.value = previous;
    setError(saved.error ?? '重命名保存失败。');
  }
}

function deleteAutoFillPreset(): void {
  const preset = activeAutoFill.value;
  if (!preset) {
    setError('请先选择一个自动填充。');
    return;
  }
  if (isBuiltinAutofillId(preset.id)) {
    setError('内置默认自动填充不可删除。');
    return;
  }
  if (pendingAutofillDelete.value !== preset.id) {
    pendingAutofillDelete.value = preset.id;
    setNotice(`再点一次「确认删除」将删除自动填充「${preset.name}」。`);
    return;
  }
  const deletedName = preset.name;
  autofillPresets.value = autofillPresets.value.filter(item => item.id !== preset.id);
  autofillActiveId.value = BUILTIN_AUTOFILL_PRESET_ID;
  pendingAutofillDelete.value = null;
  const fallback = autofillPresets.value.find(item => item.id === BUILTIN_AUTOFILL_PRESET_ID);
  if (fallback) copyAutoFillToWorking(fallback);
  const saved = saveAutoFill(autoFillSaveInput());
  if (saved.ok) setNotice(`已删除自动填充「${deletedName}」，并回到内置默认自动填充。`);
  else setError(saved.error ?? '删除后保存失败。');
}

function setHistoryMax(event: Event): void {
  const numeric = Number((event.target as HTMLInputElement | null)?.value ?? '');
  historyConfig.value.maxMessages = Number.isFinite(numeric) && numeric >= 0 ? Math.trunc(numeric) : 0;
}

onMounted(() => {
  initPresetState();
  initAutoFillState();
});
</script>

<template>
  <section class="settings-section sp-preset-page" data-sp-test="settings-subpage" data-settings-page="preset">
    <div class="settings-tabs" role="tablist" aria-label="预设与自动填充">
      <button
        type="button"
        role="tab"
        class="settings-tab"
        :class="{ 'settings-tab--active': tab === 'config' }"
        :aria-selected="tab === 'config'"
        data-sp-test="preset-tab-config"
        @click="switchTab('config')"
      >预设配置</button>
      <button
        type="button"
        role="tab"
        class="settings-tab"
        :class="{ 'settings-tab--active': tab === 'autofill' }"
        :aria-selected="tab === 'autofill'"
        data-sp-test="preset-tab-autofill"
        @click="switchTab('autofill')"
      >自动填充管理</button>
    </div>

    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="errorNotice" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ errorNotice }}</div>

    <!-- ============================== 预设配置 ============================== -->
    <template v-if="tab === 'config'">
      <div class="settings-detail-subtitle">预设管理</div>
      <div class="sp-toolbar">
        <select
          class="settings-input"
          data-sp-test="preset-select"
          :value="activePresetId"
          aria-label="选择提示词预设"
          @change="onSelectPreset"
        >
          <option v-for="preset in presets" :key="preset.id" :value="preset.id">
            {{ preset.name }}{{ isBuiltinPresetId(preset.id) ? '（内置）' : '' }}
          </option>
        </select>

        <div class="sp-inline-row">
          <input
            v-model="nameDraft"
            class="settings-input"
            type="text"
            data-sp-test="preset-name-input"
            placeholder="当前预设名称"
            aria-label="当前预设名称"
          />
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="preset-rename" @click="renameCurrentPreset">重命名</button>
        </div>

        <div class="sp-inline-row">
          <input
            v-model="newPresetName"
            class="settings-input"
            type="text"
            data-sp-test="preset-new-name"
            placeholder="新预设名称（留空自动命名）"
            aria-label="新预设名称"
          />
          <button type="button" class="settings-btn" data-sp-test="preset-new" @click="createPreset">新建预设</button>
        </div>

        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--danger" data-sp-test="preset-delete" @click="deleteCurrentPreset">
            {{ pendingDeleteId === activePresetId ? '确认删除' : '删除' }}
          </button>
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="preset-export" @click="exportCurrentPreset">导出</button>
          <button type="button" class="settings-btn" data-sp-test="preset-save" @click="saveCurrentPreset">保存更新</button>
        </div>

        <p class="settings-field-hint">
          <template v-if="activePreset">
            当前：{{ activePreset.name }}<template v-if="isBuiltinActive">（内置默认，不可改名 / 删除 / 覆盖；可直接编辑下方内容后「新建预设」另存）</template>
          </template>
          <template v-else>未选择预设。</template>
        </p>
      </div>

      <div v-if="exportText" class="sp-export">
        <div class="settings-detail-subtitle">导出 JSON（可复制保存）</div>
        <textarea
          class="settings-input settings-textarea"
          data-sp-test="preset-export-output"
          rows="6"
          readonly
          :value="exportText"
          aria-label="导出的预设 JSON"
        ></textarea>
      </div>

      <div class="settings-card sp-form sp-import">
        <div class="settings-detail-subtitle">导入预设</div>
        <textarea
          v-model="importText"
          class="settings-input settings-textarea"
          data-sp-test="preset-import-text"
          rows="4"
          placeholder='粘贴旧版导出的 JSON：{"name":"…","blocks":[…]}'
          aria-label="导入预设 JSON"
        ></textarea>
        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="preset-import" @click="importPresetFromText">导入为新预设</button>
        </div>
      </div>

      <div class="settings-detail-subtitle">提示词块（{{ blocks.length }} 个）</div>
      <div class="sp-blocks">
        <div
          v-for="(block, index) in blocks"
          :key="block.id"
          class="sp-block"
          :data-block-id="block.id"
          :data-sp-test="'preset-block-' + block.id"
        >
          <div class="sp-block-head">
            <span class="sp-block-name">{{ block.name }}</span>
            <span class="sp-mini-badge">{{ block.role === 'user' ? '用户' : block.role === 'assistant' ? '助手' : '系统' }}</span>
            <select
              v-model="block.role"
              class="settings-input sp-role-select"
              :data-sp-test="'preset-block-' + block.id + '-role'"
              :aria-label="block.name + '角色'"
            >
              <option v-for="role in PROMPT_BLOCK_ROLES" :key="role.value" :value="role.value">{{ role.label }}</option>
            </select>
            <button
              type="button"
              class="sp-icon-btn"
              data-sp-test="preset-block-up"
              :data-block-id="block.id"
              :disabled="index === 0"
              aria-label="上移提示词块"
              @click="moveBlock(index, -1)"
            >↑</button>
            <button
              type="button"
              class="sp-icon-btn"
              data-sp-test="preset-block-down"
              :data-block-id="block.id"
              :disabled="index === blocks.length - 1"
              aria-label="下移提示词块"
              @click="moveBlock(index, 1)"
            >↓</button>
          </div>
          <textarea
            v-model="block.content"
            class="settings-input settings-textarea"
            :data-sp-test="'preset-block-' + block.id + '-content'"
            rows="5"
            :placeholder="block.placeholder"
            :aria-label="block.name + '内容'"
          ></textarea>
        </div>
      </div>
      <p class="settings-tip">
        这些预设按旧版 localStorage 键 <code>{{ PRESET_STORAGE_KEY }}</code> 保存（只存在当前浏览器）。新版主剧情仍由酒馆当前模型生成，本页数据供后续本机 AI 生成功能使用，不代表已立即生效。
      </p>
    </template>

    <!-- ============================== 自动填充管理 ============================== -->
    <template v-else>
      <div class="settings-detail-subtitle">自动填充预设</div>
      <div class="sp-toolbar">
        <select
          class="settings-input"
          data-sp-test="autofill-select"
          :value="autofillActiveId"
          aria-label="选择自动填充预设"
          @change="onSelectAutoFill"
        >
          <option v-for="preset in autofillPresets" :key="preset.id" :value="preset.id">
            {{ preset.name }}{{ isBuiltinAutofillId(preset.id) ? '（内置）' : '' }}
          </option>
        </select>

        <div class="sp-inline-row">
          <input
            v-model="autofillNameDraft"
            class="settings-input"
            type="text"
            data-sp-test="autofill-name-input"
            placeholder="当前自动填充名称"
            aria-label="当前自动填充名称"
          />
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="autofill-rename" @click="renameAutoFillPreset">重命名</button>
        </div>

        <div class="sp-inline-row">
          <input
            v-model="autofillNewName"
            class="settings-input"
            type="text"
            data-sp-test="autofill-new-name"
            placeholder="新自动填充名称（留空自动命名）"
            aria-label="新自动填充名称"
          />
          <button type="button" class="settings-btn" data-sp-test="autofill-new" @click="createAutoFillPreset">新建自动填充</button>
        </div>

        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--danger" data-sp-test="autofill-delete" @click="deleteAutoFillPreset">
            {{ pendingAutofillDelete === autofillActiveId ? '确认删除' : '删除' }}
          </button>
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="autofill-save" @click="saveAutoFillCurrent">保存更新</button>
          <button type="button" class="settings-btn" data-sp-test="autofill-save-all" @click="saveAutoFillAll">保存全部设置</button>
        </div>

        <p class="settings-field-hint">
          <template v-if="activeAutoFill">
            当前：{{ activeAutoFill.name }}<template v-if="isBuiltinAutoFillActive">（内置默认，不可改名 / 删除 / 直接覆盖；编辑后可「新建自动填充」另存，或「保存全部设置」只写入本机当前设置）</template>
          </template>
          <template v-else>未选择自动填充。</template>
        </p>
      </div>

      <div class="settings-detail-subtitle">格式指导（{{ FORMAT_GUIDE_FIELDS.length }} 项）</div>
      <div class="settings-card sp-form">
        <label v-for="field in FORMAT_GUIDE_FIELDS" :key="field.key" class="settings-field">
          <span class="settings-field-label">{{ field.label }} <code>{{ field.key }}</code></span>
          <span class="settings-field-hint">{{ field.desc }}</span>
          <textarea
            v-model="formatGuide[field.key]"
            class="settings-input settings-textarea sp-guide"
            rows="3"
            :data-sp-test="'autofill-guide-' + field.key"
            :aria-label="field.label + '格式指导'"
          ></textarea>
        </label>
      </div>

      <div class="settings-detail-subtitle">对话历史</div>
      <div class="settings-card sp-form">
        <label class="settings-field">
          <span class="settings-field-label">最大消息数（0 表示不限制）</span>
          <input
            class="settings-input"
            type="number"
            min="0"
            step="1"
            data-sp-test="autofill-history-max"
            :value="historyConfig.maxMessages"
            aria-label="历史最大消息数"
            @input="setHistoryMax"
          />
        </label>
        <label class="settings-check">
          <input v-model="historyConfig.includeSystem" type="checkbox" data-sp-test="autofill-history-system" />
          <span>包含系统消息（system）</span>
        </label>
        <label class="settings-check">
          <input v-model="historyConfig.includeUser" type="checkbox" data-sp-test="autofill-history-user" />
          <span>包含用户消息（user）</span>
        </label>
        <p class="settings-field-hint">
          标签过滤规则：旧数据保留 {{ historyConfig.tagFilters.length }} 条，本页不改写（保存时原样保留）。
        </p>
      </div>

      <p class="settings-tip">
        自动填充按旧版 localStorage 键 <code>{{ AUTOFILL_PRESET_STORAGE_KEY }}</code> 与 <code>{{ OTHER_SETTINGS_STORAGE_KEY }}</code> 保存（只存在当前浏览器）。「保存全部设置」会把当前格式指导 / 历史配置写入 <code>{{ OTHER_SETTINGS_STORAGE_KEY }}</code>；新版主剧情仍由酒馆当前模型生成，这些数据供后续本机 AI 生成功能使用，不代表已立即生效。
      </p>
    </template>
  </section>
</template>

<style scoped>
.sp-preset-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sp-preset-page .settings-tabs {
  display: flex;
  gap: 6px;
}
.sp-preset-page .settings-tab {
  flex: 1 1 0;
  padding: 6px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #fff;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.sp-preset-page .settings-tab--active {
  border-color: #6366f1;
  background: #eef2ff;
  color: #4f46e5;
}
.sp-preset-page .settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
  overflow-wrap: anywhere;
}
.sp-preset-page .settings-notice--error {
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
.sp-inline-row {
  display: flex;
  gap: 6px;
  align-items: center;
}
.sp-inline-row .settings-input {
  flex: 1 1 auto;
  min-width: 0;
}
.sp-preset-page .settings-input {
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
.sp-preset-page .settings-textarea {
  resize: vertical;
}
.sp-preset-page .settings-btn {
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
.sp-preset-page .settings-btn--ghost {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
}
.sp-preset-page .settings-btn--danger {
  border: 1px solid #fecaca;
  background: #fff;
  color: #dc2626;
}
.sp-preset-page .settings-actions {
  display: flex;
  gap: 7px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
.sp-preset-page .settings-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.sp-preset-page .settings-field-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}
.sp-preset-page .settings-field-label code {
  margin-left: 4px;
  font-size: 10px;
  font-weight: 400;
  color: #94a3b8;
}
.sp-preset-page .settings-field-hint {
  font-size: 10.5px;
  line-height: 1.55;
  color: #94a3b8;
}
.sp-preset-page .settings-card {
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
.sp-blocks {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.sp-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
}
.sp-block-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.sp-block-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #1e293b;
}
.sp-mini-badge {
  padding: 1px 6px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4f6ef0;
  font-size: 10px;
  font-weight: 700;
}
.sp-role-select {
  width: auto !important;
  margin-left: auto;
  padding: 3px 6px !important;
  font-size: 11px !important;
}
.sp-icon-btn {
  flex: 0 0 auto;
  width: 26px;
  height: 26px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  color: #64748b;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}
.sp-icon-btn:disabled {
  opacity: 0.35;
  cursor: default;
}
.sp-guide {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
}
.sp-export {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.sp-preset-page .settings-check {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #334155;
  cursor: pointer;
}
.sp-preset-page .settings-tip {
  margin: 4px 4px 2px;
  font-size: 10.5px;
  line-height: 1.6;
  color: #98a0ad;
}
.sp-preset-page code {
  font-size: 10px;
  color: #64748b;
}
</style>
