<script setup lang="ts">
/**
 * 插入世界书提示词
 *
 * 管理旧版写入角色主世界书的两条兼容条目：
 * - 正文插入：`[phone_insert:…]文中插入手机内容格式`
 * - 附加约束：`[phone_insert_note]文中插入手机内容提示`
 *
 * 读取 / 保存 / 移除都走 `src/platform/worldbook.ts`（原生 loadWorldInfo / saveWorldInfo），
 * 不再使用旧版全局 getWorldbook / updateWorldbookWith。
 * 默认只读取当前角色主世界书（为空 / 未绑定时不自动切到其他书）；用户从下拉手动选择
 * 非主世界书时才显示「正在查看非主世界书…保存只写这本」提示。
 * 说明：新版手机消息提示词由「提示词」模块注入；这里是旧版世界书条目的兼容管理。
 */
import { computed, onMounted, ref } from 'vue';
import {
  DEFAULT_PHONE_INSERT_MAIN_NAME,
  PHONE_INSERT_NOTE_NAME,
  deleteWorldbookEntries,
  findPromptInsertEntries,
  getCurrentPrimaryWorldbook,
  isWorldbookAvailable,
  listWorldbooks,
  readWorldbook,
  saveWorldbookEntries,
  type WorldbookEntryDraft,
} from '../../../platform/worldbook';
import {
  DEFAULT_PHONE_INSERT_NOTE_CONTENT,
  buildPhoneInsertMainContent,
} from '../auto-reply-settings';

const loading = ref(false);
const busy = ref(false);
const apiAvailable = ref(false);
const error = ref('');
const notice = ref('');

const worldbooks = ref<string[]>([]);
const primaryName = ref('');
const worldbookName = ref('');

const mainExists = ref(false);
const noteExists = ref(false);
const mainName = ref(DEFAULT_PHONE_INSERT_MAIN_NAME);
const noteName = ref(PHONE_INSERT_NOTE_NAME);
const mainContent = ref('');
const noteContent = ref('');
const dirty = ref(false);
const pendingRemove = ref(false);

/** 默认只选当前角色主世界书；只有用户手动选择非主世界书时才显示提示。 */
const isNonPrimary = computed(() => !!worldbookName.value && worldbookName.value !== primaryName.value);
const nonPrimaryNotice = computed(() =>
  isNonPrimary.value
    ? `正在查看非主世界书：${worldbookName.value}（非当前角色主世界书，保存只写这本）`
    : '',
);
/** 当前主世界书存在但还没有这两条提示词时的说明（不是自动回退）。 */
const primaryEmptyHint = computed(
  () =>
    !!primaryName.value &&
    worldbookName.value === primaryName.value &&
    !loading.value &&
    !mainExists.value &&
    !noteExists.value,
);

const statusText = computed(() => {
  if (!apiAvailable.value) return '未连接酒馆世界书接口';
  if (!worldbookName.value) return '未绑定 / 未选择世界书';
  return `当前世界书「${worldbookName.value}」：正文插入 ${mainExists.value ? '已添加' : '未添加'}；附加约束 ${noteExists.value ? '已添加' : '未添加'}`;
});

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
  pendingRemove.value = false;
}

function fillDefaults(): void {
  mainContent.value = buildPhoneInsertMainContent();
  noteContent.value = DEFAULT_PHONE_INSERT_NOTE_CONTENT;
}

function applyReadResult(entries: Parameters<typeof findPromptInsertEntries>[0], preserveDraftWhenMissing: boolean): void {
  const found = findPromptInsertEntries(entries);
  mainExists.value = !!found.main;
  noteExists.value = !!found.note;
  mainName.value = found.main?.name ?? DEFAULT_PHONE_INSERT_MAIN_NAME;
  noteName.value = PHONE_INSERT_NOTE_NAME;
  if (found.main) {
    mainContent.value = found.main.content;
  } else if (!preserveDraftWhenMissing || !mainContent.value.trim()) {
    mainContent.value = buildPhoneInsertMainContent();
  }
  if (found.note) {
    noteContent.value = found.note.content;
  } else if (!preserveDraftWhenMissing || !noteContent.value.trim()) {
    noteContent.value = DEFAULT_PHONE_INSERT_NOTE_CONTENT;
  }
  dirty.value = false;
  pendingRemove.value = false;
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
      mainExists.value = false;
      noteExists.value = false;
      return;
    }
    const [names, primary] = await Promise.all([listWorldbooks(), getCurrentPrimaryWorldbook()]);
    worldbooks.value = names;
    primaryName.value = primary;
    // 默认只选当前角色主世界书（即使 0 条 / 未绑定也不自动切到其他世界书）。
    worldbookName.value = primary;

    if (!primary) {
      mainExists.value = false;
      noteExists.value = false;
      fillDefaults();
      return;
    }
    const result = await readWorldbook(primary);
    if (!result.ok) {
      setError(result.error ?? `读取世界书「${primary}」失败。`);
      mainExists.value = false;
      noteExists.value = false;
      fillDefaults();
      return;
    }
    applyReadResult(result.entries, false);
  } finally {
    loading.value = false;
  }
}

async function readFromBook(): Promise<void> {
  if (busy.value || loading.value) return;
  const name = worldbookName.value;
  if (!name) {
    setError('当前角色没有绑定主世界书，也没有选择世界书，无法读取。');
    return;
  }
  busy.value = true;
  clearNotices();
  try {
    const result = await readWorldbook(name);
    if (!result.ok) {
      setError(result.error ?? '读取世界书失败。');
      return;
    }
    applyReadResult(result.entries, true);
    if (mainExists.value || noteExists.value) {
      const parts: string[] = [];
      if (mainExists.value) parts.push('正文插入格式');
      if (noteExists.value) parts.push('附加约束');
      setNotice(`已从世界书「${name}」重新读取：${parts.join('、')}已添加。`);
    } else {
      setNotice(`世界书「${name}」中没有插入提示词条目（已保留 / 填入默认文本，可编辑后保存创建）。`);
    }
  } finally {
    busy.value = false;
  }
}

async function onSelectWorldbook(event: Event): Promise<void> {
  const name = (event.target as HTMLSelectElement | null)?.value ?? '';
  if (busy.value || loading.value) return;
  clearNotices();
  // 选空项 = 回到当前角色主世界书（未绑定则回到空态）。
  const next = name || primaryName.value;
  if (next === worldbookName.value) {
    // 状态没变时把下拉框值还原（例如点「选择世界书…」占位项）。
    const selectEl = event.target as HTMLSelectElement | null;
    if (selectEl) selectEl.value = worldbookName.value;
    return;
  }
  if (!next) {
    worldbookName.value = '';
    mainExists.value = false;
    noteExists.value = false;
    fillDefaults();
    return;
  }
  loading.value = true;
  try {
    worldbookName.value = next;
    const result = await readWorldbook(next);
    if (!result.ok) {
      setError(result.error ?? `读取世界书「${next}」失败。`);
      mainExists.value = false;
      noteExists.value = false;
      return;
    }
    applyReadResult(result.entries, false);
  } finally {
    loading.value = false;
  }
}

async function savePrompts(): Promise<void> {
  const name = worldbookName.value;
  const main = mainContent.value;
  const note = noteContent.value;
  if (!main.trim()) {
    setError('正文插入格式提示词不能为空。');
    return;
  }
  if (!note.trim()) {
    setError('附加约束提示词不能为空。');
    return;
  }
  if (!name) {
    setError('当前角色没有绑定主世界书，也没有选择世界书，无法写入。');
    return;
  }
  if (busy.value) return;
  busy.value = true;
  clearNotices();
  try {
    const current = await readWorldbook(name);
    if (!current.ok) {
      setError(current.error ?? '读取世界书失败，未保存。');
      return;
    }
    const found = findPromptInsertEntries(current.entries);
    const drafts: WorldbookEntryDraft[] = [
      {
        uid: found.main?.uid ?? -1,
        name: found.main?.name ?? DEFAULT_PHONE_INSERT_MAIN_NAME,
        content: main,
        enabled: true,
        strategyType: 'constant',
        keys: found.main?.keys ?? [],
        positionType: found.main?.positionType ?? 'after_character_definition',
        role: found.main?.role ?? 'system',
        depth: found.main?.depth ?? 0,
        order: found.main?.order ?? 105,
      },
      {
        uid: found.note?.uid ?? -1,
        name: PHONE_INSERT_NOTE_NAME,
        content: note,
        enabled: true,
        strategyType: 'constant',
        keys: found.note?.keys ?? [],
        positionType: found.note?.positionType ?? 'at_depth',
        role: found.note?.role ?? 'system',
        depth: found.note?.depth ?? 0,
        order: found.note?.order ?? 104,
      },
    ];

    const result = await saveWorldbookEntries(name, drafts);
    if (!result.ok) {
      setError(result.error ?? '保存失败。');
      return;
    }

    const verify = await readWorldbook(name);
    if (!verify.ok) {
      setError(verify.error ?? '保存后重新读取失败，请刷新确认。');
      return;
    }
    applyReadResult(verify.entries, true);
    const verified = findPromptInsertEntries(verify.entries);
    mainExists.value = !!verified.main;
    noteExists.value = !!verified.note;
    if (!verified.main || !verified.note) {
      setError('写入后没有读回完整的两条提示词条目，请检查世界书权限。');
      return;
    }
    mainName.value = verified.main.name;
    noteName.value = verified.note.name;
    setNotice(`已保存到世界书「${name}」：正文插入格式 + 附加约束（${verified.main.name} / ${verified.note.name}）。`);
  } finally {
    busy.value = false;
  }
}

async function removePrompts(): Promise<void> {
  const name = worldbookName.value;
  if (!name) {
    setError('当前没有选择世界书，无法移除。');
    return;
  }
  if (busy.value) return;
  if (!pendingRemove.value) {
    pendingRemove.value = true;
    setNotice(`再点一次「确认移除」将删除世界书「${name}」中的两条插入提示词条目（编辑框内容保留，可再次保存重建）。`);
    return;
  }
  pendingRemove.value = false;
  busy.value = true;
  clearNotices();
  try {
    const current = await readWorldbook(name);
    if (!current.ok) {
      setError(current.error ?? '读取世界书失败，未移除。');
      return;
    }
    const found = findPromptInsertEntries(current.entries);
    const uids: number[] = [];
    if (found.main) uids.push(found.main.uid);
    if (found.note) uids.push(found.note.uid);
    if (uids.length === 0) {
      setNotice(`世界书「${name}」中没有可移除的插入提示词条目。`);
      return;
    }
    const result = await deleteWorldbookEntries(name, uids);
    if (!result.ok) {
      setError(result.error ?? '移除失败。');
      return;
    }
    const verify = await readWorldbook(name);
    if (verify.ok) applyReadResult(verify.entries, true);
    mainExists.value = false;
    noteExists.value = false;
    setNotice(`已从世界书「${name}」移除 ${uids.length} 条插入提示词条目；编辑框内容保留，可再次保存重新写入。`);
  } finally {
    busy.value = false;
  }
}

function resetToDefaults(): void {
  mainContent.value = buildPhoneInsertMainContent();
  noteContent.value = DEFAULT_PHONE_INSERT_NOTE_CONTENT;
  dirty.value = true;
  pendingRemove.value = false;
  setNotice('已填入中性默认文本（不含演示人名）；点「保存并写入世界书」后生效。');
}

onMounted(() => {
  void initialLoad();
});
</script>

<template>
  <section class="settings-section sp-pi-page" data-sp-test="settings-subpage" data-settings-page="prompts-insert">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div
      class="sp-status"
      data-sp-test="promptinsert-status"
      :data-worldbook="worldbookName"
      :data-main="mainExists ? '1' : '0'"
      :data-note="noteExists ? '1' : '0'"
      role="status"
    >
      <span class="sp-status-text">{{ loading ? '读取中…' : statusText }}</span>
      <span v-if="dirty" class="sp-dirty">有未保存修改</span>
    </div>

    <div v-if="loading" class="sp-empty" data-sp-test="promptinsert-loading">读取中…</div>

    <template v-else-if="!apiAvailable">
      <div class="sp-empty" data-sp-test="promptinsert-empty">
        <p>无法连接酒馆世界书接口（SillyTavern.getContext().loadWorldInfo / saveWorldInfo 不可用）。请在酒馆中打开小手机扩展后再试；本页不会假装已读取或已写入。</p>
        <p class="settings-field-hint">也可以点下方「重新读取」重试。</p>
        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="promptinsert-read" :disabled="busy || loading" @click="readFromBook">重新读取</button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="sp-toolbar">
        <div class="sp-inline-row">
          <span class="settings-field-label">当前世界书</span>
          <select
            class="settings-input"
            data-sp-test="promptinsert-worldbook-select"
            :value="worldbookName"
            :disabled="busy || loading"
            aria-label="选择世界书"
            @change="onSelectWorldbook"
          >
            <option value="">选择世界书…</option>
            <option v-for="name in worldbooks" :key="name" :value="name">{{ name }}</option>
            <option v-if="primaryName && primaryName !== worldbookName && !worldbooks.includes(primaryName)" :value="primaryName">{{ primaryName }}（角色主世界书）</option>
            <option v-if="worldbookName && !worldbooks.includes(worldbookName)" :value="worldbookName">{{ worldbookName }}（当前）</option>
          </select>
        </div>
        <p class="settings-field-hint">
          当前角色主世界书：<strong data-sp-test="promptinsert-primary">{{ primaryName || '未绑定' }}</strong>；当前显示：<strong data-sp-test="promptinsert-current">{{ worldbookName || '—' }}</strong>。默认只读取当前角色主世界书，不会自动切换到其他世界书。
        </p>
        <p v-if="nonPrimaryNotice" class="settings-warn" data-sp-test="promptinsert-non-primary" data-non-primary="1">ℹ️ {{ nonPrimaryNotice }}</p>
        <p v-if="primaryEmptyHint" class="sp-warn" data-sp-test="promptinsert-primary-empty">ℹ️ 当前主世界书「{{ primaryName }}」里还没有这两条提示词；可编辑下方内容，点「保存并写入世界书」会创建（空书时已预填中性默认文本）。</p>
      </div>

      <div v-if="!worldbookName" class="sp-empty" data-sp-test="promptinsert-empty">
        <p>当前角色没有绑定主世界书。请先在酒馆里为角色绑定世界书后重新进入，或在上方下拉中手动选择一本世界书；未绑定时不会写入任何世界书。</p>
        <p class="settings-field-hint">手动选择其它世界书后，保存只写入所选的那本。</p>
        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="promptinsert-read" :disabled="busy || loading" @click="readFromBook">重新读取</button>
        </div>
      </div>

      <template v-else>
      <div class="sp-card">
        <div class="sp-card-head">
          <div>
            <div class="sp-card-title">正文插入格式提示词</div>
            <div class="sp-card-entry">{{ mainName }}</div>
          </div>
          <span class="sp-badge" :class="mainExists ? 'sp-badge--ok' : 'sp-badge--off'" data-sp-test="promptinsert-main-status">
            {{ mainExists ? '已添加' : '未添加' }}
          </span>
        </div>
        <textarea
          v-model="mainContent"
          class="settings-input settings-textarea sp-main-textarea"
          data-sp-test="promptinsert-main-content"
          rows="12"
          spellcheck="false"
          placeholder="正文中插入手机内容的格式与规则…"
          aria-label="正文插入格式提示词"
          @input="markDirty"
        ></textarea>
        <p class="settings-field-hint">
          对应主世界书中的「<code>[phone_insert:…]文中插入手机内容格式</code>」条目。存在则更新该条目；不存在则按旧版默认名称创建。
        </p>
      </div>

      <div class="sp-card">
        <div class="sp-card-head">
          <div>
            <div class="sp-card-title">附加约束提示词</div>
            <div class="sp-card-entry">{{ noteName }}</div>
          </div>
          <span class="sp-badge" :class="noteExists ? 'sp-badge--ok' : 'sp-badge--off'" data-sp-test="promptinsert-note-status">
            {{ noteExists ? '已添加' : '未添加' }}
          </span>
        </div>
        <textarea
          v-model="noteContent"
          class="settings-input settings-textarea"
          data-sp-test="promptinsert-note-content"
          rows="6"
          spellcheck="false"
          placeholder="附加约束提示词…"
          aria-label="附加约束提示词"
          @input="markDirty"
        ></textarea>
        <p class="settings-field-hint">
          对应主世界书中的「<code>{{ PHONE_INSERT_NOTE_NAME }}</code>」条目。
        </p>
      </div>

      <div class="settings-actions sp-actions">
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="promptinsert-read" :disabled="busy || loading" @click="readFromBook">重新读取</button>
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="promptinsert-reset" :disabled="busy || loading" @click="resetToDefaults">恢复默认</button>
        <button type="button" class="settings-btn settings-btn--danger" data-sp-test="promptinsert-remove" :disabled="busy || loading" @click="removePrompts">
          {{ pendingRemove ? '确认移除' : '移除条目' }}
        </button>
        <button type="button" class="settings-btn" data-sp-test="promptinsert-save" :disabled="busy || loading" @click="savePrompts">
          {{ busy ? '保存中…' : '保存并写入世界书' }}
        </button>
      </div>

      <p class="settings-tip">
        新版手机消息提示词由「提示词」模块注入；这里是旧版世界书条目的兼容管理，按旧条目名读写当前显示的世界书（默认当前角色主世界书）。保存调用原生 <code>saveWorldInfo(name, data, true)</code> 立即写入，随后重新读取确认。恢复默认只填入中性默认文本，需再点「保存并写入世界书」才会生效。
      </p>
      </template>
    </template>
  </section>
</template>

<style scoped>
.sp-pi-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sp-pi-page .settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
  overflow-wrap: anywhere;
}
.sp-pi-page .settings-notice--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}
.sp-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 11px;
  border-radius: 11px;
  background: #eef2ff;
  border: 1px solid #c7d2fe;
  color: #3730a3;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.55;
}
.sp-status-text {
  overflow-wrap: anywhere;
}
.sp-dirty {
  flex: 0 0 auto;
  font-size: 10px;
  font-weight: 700;
  color: #b45309;
  background: #fff7ed;
  border-radius: 999px;
  padding: 1px 8px;
}
.sp-toolbar {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 9px 11px;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
}
.sp-inline-row {
  display: flex;
  gap: 6px;
  align-items: center;
}
.sp-inline-row .settings-field-label {
  flex: 0 0 auto;
}
.sp-inline-row .settings-input {
  flex: 1 1 auto;
  min-width: 0;
}
.sp-pi-page .settings-input {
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
.sp-pi-page .settings-textarea {
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.6;
}
.sp-main-textarea {
  min-height: 180px;
}
.sp-pi-page .settings-btn {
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
.sp-pi-page .settings-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
.sp-pi-page .settings-btn--ghost {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
}
.sp-pi-page .settings-btn--danger {
  border: 1px solid #fecaca;
  background: #fff;
  color: #dc2626;
}
.sp-pi-page .settings-actions {
  display: flex;
  gap: 7px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
.sp-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 12px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
}
.sp-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.sp-card-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #1e293b;
}
.sp-card-entry {
  margin-top: 2px;
  font-size: 10.5px;
  color: #94a3b8;
  overflow-wrap: anywhere;
}
.sp-badge {
  flex: 0 0 auto;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.7;
}
.sp-badge--ok {
  background: #ecfdf5;
  color: #047857;
}
.sp-badge--off {
  background: #f1f5f9;
  color: #64748b;
}
.sp-empty {
  display: flex;
  flex-direction: column;
  gap: 5px;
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
.sp-pi-page .settings-field-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}
.sp-pi-page .settings-field-hint {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.55;
  color: #94a3b8;
}
.sp-pi-page .settings-tip {
  margin: 4px 4px 2px;
  font-size: 10.5px;
  line-height: 1.6;
  color: #98a0ad;
}
.sp-pi-page code {
  font-size: 10px;
  color: #64748b;
}
</style>
