<script setup lang="ts">
/**
 * 上下文注入（V1.9.0）
 *
 * V1.9.0 起不再写世界书条目：插件把手机状态（写法说明 + 联系人/群表 + 各模块摘要 +
 * 可引用编号 + 最后消息时间）经 setExtensionPrompt 直接注入提示词，效果等同一条
 * 常驻世界书条目，内容由插件控制。本页配置注入开关/深度/楼层窗口/字数上限/可引用
 * 条数，预览注入全文（与实际注入同源），并显示上次注入状态、手动立即注入。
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
  type WorldbookSyncSettings,
} from '../../../app/worldbook-content';
import {
  CONTEXT_INJECT_KEY,
  getContextInjectStatus,
  requestContextInject,
} from '../../../app/context-inject';
import { getSentUserMessagesForChat } from '../../messages';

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
      userMessages: getSentUserMessagesForChat(phoneStore.character?.avatar ?? ''),
    });
  } catch (err) {
    return `（预览生成失败：${err instanceof Error ? err.message : String(err)}）`;
  }
});

const previewChars = computed<number>(() => Array.from(preview.value).length);
const previewOver = computed<boolean>(() => previewChars.value > draft.value.maxChars);

const injectStatus = computed(() => {
  void phoneStore.state?.updatedAt;
  return getContextInjectStatus();
});

const statusTimeText = computed<string>(() => {
  const at = injectStatus.value.lastInjectedAt;
  if (typeof at !== 'number' || at <= 0) return '尚未注入';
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
    notice.value = '已保存注入设置；保存成功后会立即按新设置刷新注入。';
  } catch (err) {
    error.value = `保存失败：${err instanceof Error ? err.message : String(err)}`;
  } finally {
    saving.value = false;
  }
}

async function injectNow(): Promise<void> {
  syncing.value = true;
  notice.value = '';
  error.value = '';
  try {
    const result = await requestContextInject();
    if (result.ok) {
      notice.value = result.injected
        ? `已按当前聊天内容刷新注入（${result.chars ?? 0} 字，key「${CONTEXT_INJECT_KEY}」）。`
        : `注入内容没有变化，无需重写（${result.reason ?? 'ok'}）。`;
    } else {
      error.value = result.error ?? '刷新上下文注入失败。';
    }
  } catch (err) {
    error.value = `注入失败：${err instanceof Error ? err.message : String(err)}`;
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
 </script>

<template>
  <section class="settings-section sp-wbs-page" data-sp-test="settings-subpage" data-settings-page="worldbook-sync">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div class="settings-detail-subtitle">上下文注入 · key「{{ CONTEXT_INJECT_KEY }}」</div>
    <p class="sp-hint" data-sp-test="wbs-explain">
      V1.9.0 起不再写世界书条目：插件把手机状态（写法说明 / 联系人表 / 群聊表 / 各模块摘要 /
      最近消息 / 最后消息时间，只含当前聊天的数据）经酒馆 setExtensionPrompt 直接注入提示词，
      效果等同一条常驻世界书条目，内容由插件控制。注入全文不含任何消息编号：会话和发言人都用
      名字，AI 无从输出编号。安装时会自动删除旧版写入的「小手机2数据」条目。
      AI 看不到正文里的手机块，这段注入内容就是它了解手机状态的唯一来源。
    </p>

    <div class="sp-card">
      <div class="sp-row">
        <label class="sp-label" for="wbs-enabled">启用上下文注入</label>
        <input id="wbs-enabled" v-model="draft.enabled" type="checkbox" data-sp-test="wbs-enabled" />
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-depth">注入深度 depth</label>
        <input id="wbs-depth" class="settings-input" type="number" min="0" max="100" data-sp-test="wbs-depth" :value="draft.depth" @input="onNumberField('depth', ($event.target as HTMLInputElement).value, 0, 100)" />
        <span class="sp-hint">注入在聊天末尾附近（system 角色，固定位置）</span>
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-floor">楼层窗口 X</label>
        <input id="wbs-floor" class="settings-input" type="number" min="0" max="100000" data-sp-test="wbs-floor-window" :value="draft.floorWindow" @input="onNumberField('floorWindow', ($event.target as HTMLInputElement).value, 0, 100000)" />
        <span class="sp-hint">模块数据只收录最近 X 楼来源的；0 = 不限制（默认 {{ DEFAULT_FLOOR_WINDOW }}）</span>
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-maxchars">字数额度上限</label>
        <input id="wbs-maxchars" class="settings-input" type="number" min="500" max="20000" data-sp-test="wbs-max-chars" :value="draft.maxChars" @input="onNumberField('maxChars', ($event.target as HTMLInputElement).value, 500, 20000)" />
        <span class="sp-hint">超限时按：先砍最旧模块摘要 → 再砍最旧最近消息 → 再压摘要（默认 {{ DEFAULT_MAX_CHARS }}）</span>
      </div>
      <div class="sp-row">
        <label class="sp-label" for="wbs-refs">最近消息条数 N</label>
        <input id="wbs-refs" class="settings-input" type="number" min="0" max="100" data-sp-test="wbs-reference-limit" :value="draft.referenceLimit" @input="onNumberField('referenceLimit', ($event.target as HTMLInputElement).value, 0, 100)" />
        <span class="sp-hint">回忆用的最近消息列表（只含名字与时间），0 = 不给</span>
      </div>
    </div>

    <div class="sp-inline-row">
      <button type="button" class="settings-btn" data-sp-test="wbs-save" :disabled="saving" @click="save">保存设置</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="wbs-reset-draft" @click="resetDefaults">恢复默认草稿</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="wbs-reload" @click="reloadDraft">重新读取当前设置</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="wbs-sync-now" :disabled="syncing" @click="injectNow">立即注入</button>
    </div>

    <div class="sp-card" data-sp-test="wbs-status">
      <div class="sp-row"><span class="sp-label">上次注入</span><span data-sp-test="wbs-status-time">{{ statusTimeText }}</span></div>
      <div class="sp-row"><span class="sp-label">注入字数</span><span data-sp-test="wbs-status-chars">{{ injectStatus.lastInjectedChars ?? '（尚未注入）' }}</span></div>
      <div class="sp-row"><span class="sp-label">对应聊天</span><span data-sp-test="wbs-status-chat">{{ injectStatus.lastInjectedChatId || '（尚未注入）' }}</span></div>
      <div v-if="injectStatus.lastError" class="sp-row"><span class="sp-label">上次错误</span><span class="sp-error" data-sp-test="wbs-status-error">{{ injectStatus.lastError }}</span></div>
    </div>

    <div class="sp-toolbar">
      <div class="sp-toolbar-head">
        <span class="settings-detail-subtitle">注入全文预览（与实际注入同源）</span>
        <span class="sp-hint" data-sp-test="wbs-preview-chars">当前 {{ previewChars }} / {{ draft.maxChars }} 字 · 当前聊天 {{ chatFloorCount }} 楼</span>
        <span v-if="previewOver" class="sp-dirty" data-sp-test="wbs-preview-over">预览超过上限（注入时会被裁剪）</span>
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
