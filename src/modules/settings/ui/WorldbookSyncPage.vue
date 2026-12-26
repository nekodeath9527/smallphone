<script setup lang="ts">
/**
 * 世界书回流（V0.2 §4）
 *
 * 小手机2的全部手机数据静默写进角色世界书的固定条目「小手机2数据」。
 * 本页让用户配置条目位置/深度、楼层窗口、字数上限、可引用条数，
 * 并可预览插件生成的条目全文、查看上次同步状态、手动立即同步。
 */
import { computed, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { getContext } from '../../../platform/tavern';
import {
  buildWorldbookEntryContent,
  DEFAULT_FLOOR_WINDOW,
  DEFAULT_MAX_CHARS,
  DEFAULT_REFERENCE_LIMIT,
  readWorldbookSyncSettings,
  WORLDBOOK_BOOK_NAME,
  WORLDBOOK_ENTRY_NAME,
  type WorldbookSyncSettings,
} from '../../../app/worldbook-content';
import {
  getWorldbookSyncStatus,
  requestWorldbookSync,
  uninstallWorldbookSyncEvents,
} from '../../../app/worldbook-sync';
import { getSentUserMessagesForCharacter } from '../../messages';

const saving = ref(false);
const syncing = ref(false);
const notice = ref('');
const error = ref('');

const settings = computed<WorldbookSyncSettings>(() => readWorldbookSyncSettings(phoneStore.state));

/** 草稿：进入页面时从角色卡读一份。 */
const draft = ref<WorldbookSyncSettings>({ ...readWorldbookSyncSettings(phoneStore.state) });

function reloadDraft(): void {
  draft.value = { ...readWorldbookSyncSettings(phoneStore.state) };
}

const chatFloorCount = computed<number>(() => {
  // 依赖 state.updatedAt 使预览随保存刷新（与手机当前楼层数一致）。
  void phoneStore.state?.updatedAt;
  try {
    const context = getContext() as unknown as { chat?: unknown[] };
    return Array.isArray(context.chat) ? context.chat.length : 0;
  } catch {
    return 0;
  }
});

/** 条目全文预览（与真正写入的内容同一生成函数）。 */
const preview = computed<string>(() => {
  const state = phoneStore.state;
  if (!state) return '（还没有读取到角色卡状态）';
  try {
    return buildWorldbookEntryContent(state, {
      chatFloorCount: chatFloorCount.value,
      settings: draft.value,
      userMessages: getSentUserMessagesForCharacter(phoneStore.character?.avatar ?? ''),
    });
  } catch (err) {
    return `（预览生成失败：${err instanceof Error ? err.message : String(err)}）`;
  }
});

const previewChars = computed<number>(() => Array.from(preview.value).length);
const previewOver = computed<boolean>(() => previewChars.value > draft.value.maxChars);

const syncStatus = computed(() => {
  void phoneStore.state?.updatedAt;
  return getWorldbookSyncStatus();
});

const statusTimeText = computed<string>(() => {
  const at = syncStatus.value.updatedAt;
  if (typeof at !== 'number' || at <= 0) return '尚未同步';
  try {
    return new Date(at).toLocaleString('zh-CN', { hour12: false });
  } catch {
    return String(at);
  }
});

function onNumberField(key: keyof WorldbookSyncSettings, raw: string, min: number, max: number): void {
  const value = Number(raw);
  if (!Number.isFinite(value)) return;
  const next = Math.min(Math.max(Math.floor(value), min), max);
  (draft.value as Record<string, unknown>)[key] = next;
}

async function save(): Promise<void> {
  const state = phoneStore.state;
  if (!state) {
    error.value = '还没有读取到角色卡状态，稍后再试。';
    return;
  }
  saving.value = true;
  notice.value = '';
  error.value = '';
  try {
    if (!state.settings || typeof state.settings !== 'object') state.settings = { enabledModules: {} };
    (state.settings as Record<string, unknown>).worldbookSync = { ...draft.value };
    scheduleSave(0);
    notice.value = '已保存世界书回流设置；保存成功后会立即按新设置同步条目。';
  } catch (err) {
    error.value = `保存失败：${err instanceof Error ? err.message : String(err)}`;
  } finally {
    saving.value = false;
  }
}

async function syncNow(): Promise<void> {
  syncing.value = true;
  notice.value = '';
  error.value = '';
  try {
    const result = await requestWorldbookSync();
    if (result.ok) {
      notice.value = result.wrote
        ? `已同步世界书条目「${WORLDBOOK_ENTRY_NAME}」（写入「${result.bookName ?? ''}」）。`
        : `条目内容没有变化，无需重写（${result.reason ?? 'ok'}）。`;
    } else {
      error.value = result.error ?? '同步世界书条目失败。';
    }
  } catch (err) {
    error.value = `同步失败：${err instanceof Error ? err.message : String(err)}`;
  } finally {
    syncing.value = false;
  }
}

function resetDefaults(): void {
  draft.value = {
    enabled: true,
    positionType: 'at_depth',
    depth: 4,
    order: 100,
    floorWindow: DEFAULT_FLOOR_WINDOW,
    maxChars: DEFAULT_MAX_CHARS,
    referenceLimit: DEFAULT_REFERENCE_LIMIT,
  };
}

void uninstallWorldbookSyncEvents;
</script>

<template>
  <section class="settings-section sp-wbs-page" data-sp-test="settings-subpage" data-settings-page="worldbook-sync">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div class="settings-detail-subtitle">世界书回流 · 固定条目「{{ WORLDBOOK_ENTRY_NAME }}」</div>
    <p class="sp-hint" data-sp-test="wbs-explain">
      手机的全部数据（联系人 / 群聊 / 各模块摘要 / 可引用编号 / 最后消息时间）由插件静默写进角色主世界书的固定条目。
      没有世界书时会自动创建「{{ WORLDBOOK_BOOK_NAME }}」并绑为该角色主书；已有世界书时只更新这一个条目，其余条目不碰。
      AI 看不到正文里的手机块，世界书条目就是它了解手机状态的唯一来源。
    </p>

    <div class="sp-card">
      <div class="sp-row">
        <label class="sp-label" for="wbs-enabled">启用静默回流</label>
        <input id="wbs-enabled" v-model="draft.enabled" type="checkbox" data-sp-test="wbs-enabled" />
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-position">条目位置</label>
        <select id="wbs-position" v-model="draft.positionType" class="settings-input" data-sp-test="wbs-position">
          <option value="at_depth">指定深度（at_depth）</option>
          <option value="after_character_definition">角色定义后</option>
          <option value="before_character_definition">角色定义前</option>
        </select>
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-depth">深度 depth</label>
        <input id="wbs-depth" class="settings-input" type="number" min="0" max="100" data-sp-test="wbs-depth" :value="draft.depth" @input="onNumberField('depth', ($event.target as HTMLInputElement).value, 0, 100)" />
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-order">顺序 order</label>
        <input id="wbs-order" class="settings-input" type="number" min="0" max="100000" data-sp-test="wbs-order" :value="draft.order" @input="onNumberField('order', ($event.target as HTMLInputElement).value, 0, 100000)" />
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-floor">楼层窗口 X</label>
        <input id="wbs-floor" class="settings-input" type="number" min="0" max="100000" data-sp-test="wbs-floor-window" :value="draft.floorWindow" @input="onNumberField('floorWindow', ($event.target as HTMLInputElement).value, 0, 100000)" />
        <span class="sp-hint">模块数据只收录最近 X 楼来源的；0 = 不限制（默认 {{ DEFAULT_FLOOR_WINDOW }}）</span>
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-maxchars">字数额度上限</label>
        <input id="wbs-maxchars" class="settings-input" type="number" min="500" max="20000" data-sp-test="wbs-max-chars" :value="draft.maxChars" @input="onNumberField('maxChars', ($event.target as HTMLInputElement).value, 500, 20000)" />
        <span class="sp-hint">超限时按：先砍最旧模块摘要 → 再砍最旧可引用编号 → 再压摘要（默认 {{ DEFAULT_MAX_CHARS }}）</span>
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-refs">可引用编号条数 N</label>
        <input id="wbs-refs" class="settings-input" type="number" min="0" max="100" data-sp-test="wbs-reference-limit" :value="draft.referenceLimit" @input="onNumberField('referenceLimit', ($event.target as HTMLInputElement).value, 0, 100)" />
      </div>
    </div>

    <div class="sp-inline-row">
      <button type="button" class="settings-btn" data-sp-test="wbs-save" :disabled="saving" @click="save">保存设置</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="wbs-reset-draft" @click="resetDefaults">恢复默认草稿</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="wbs-reload" @click="reloadDraft">重新读取当前设置</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="wbs-sync-now" :disabled="syncing" @click="syncNow">立即同步世界书</button>
    </div>

    <div class="sp-card" data-sp-test="wbs-status">
      <div class="sp-row"><span class="sp-label">上次同步</span><span data-sp-test="wbs-status-time">{{ statusTimeText }}</span></div>
      <div class="sp-row"><span class="sp-label">写入世界书</span><span data-sp-test="wbs-status-book">{{ syncStatus.bookName || '（尚未确定）' }}</span></div>
      <div class="sp-row"><span class="sp-label">内容指纹</span><span data-sp-test="wbs-status-fp">{{ syncStatus.fingerprint || '（空）' }}</span></div>
      <div v-if="syncStatus.lastError" class="sp-row"><span class="sp-label">上次错误</span><span class="sp-error" data-sp-test="wbs-status-error">{{ syncStatus.lastError }}</span></div>
    </div>

    <div class="sp-toolbar">
      <div class="sp-toolbar-head">
        <span class="settings-detail-subtitle">条目全文预览（实现前先过目；实际写入与此一致）</span>
        <span class="sp-hint" data-sp-test="wbs-preview-chars">当前 {{ previewChars }} / {{ draft.maxChars }} 字 · 当前聊天 {{ chatFloorCount }} 楼</span>
        <span v-if="previewOver" class="sp-dirty" data-sp-test="wbs-preview-over">预览超过上限（保存后写入时会被裁剪）</span>
      </div>
      <pre class="sp-preview" data-sp-test="wbs-preview">{{ preview }}</pre>
    </div>
  </section>
</template>

<style scoped>
.sp-wbs-page .sp-card {
  margin: 8px 0 12px;
  padding: 10px 12px;
  border: 1px solid #dce8f5;
  border-radius: 12px;
  background: #fbfdff;
}
.sp-wbs-page .sp-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  flex-wrap: wrap;
}
.sp-wbs-page .sp-label {
  min-width: 108px;
  font-size: 12px;
  font-weight: 600;
  color: #3d5e80;
}
.sp-wbs-page .settings-input {
  max-width: 120px;
}
.sp-wbs-page .sp-hint {
  color: #7d90a4;
  font-size: 11px;
  line-height: 1.6;
}
.sp-wbs-page .sp-error {
  color: #b2453f;
}
.sp-wbs-page .sp-preview {
  max-height: 320px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  margin: 6px 0 0;
  padding: 10px 12px;
  border: 1px solid #dce8f5;
  border-radius: 10px;
  background: #f6faff;
  color: #2c4258;
  font-size: 12px;
  line-height: 1.65;
}
</style>
