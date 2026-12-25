<script setup lang="ts">
/**
 * 自动回复
 *
 * - 8 个开关（4 个主动发消息应用 + 4 个文中插入手机内容）保存到角色卡
 *   `state.settings.autoReply = { enabledApps, insertApps }`（随角色卡持久化）。
 * - 「同步世界书」按旧版条目名维护：
 *   `[auto_message:…]主动发消息指令` 与 `[phone_insert:…]文中插入手机内容格式`。
 *   文中插入条目只按开启项重命名 / 启用，已有内容保留不改写（不存在时才创建中性默认内容）。
 * - 默认只读取当前角色主世界书（为空 / 未绑定时不自动切到其他书）；只有用户手动选择
 *   非主世界书时才显示「正在查看非主世界书…保存只写这本」提示。
 */
import { computed, onMounted, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import {
  AUTO_REPLY_APPS,
  AUTO_REPLY_INSERTS,
  buildAutoMessageContent,
  buildAutoMessageEntryName,
  buildPhoneInsertEntryName,
  buildPhoneInsertMainContent,
  defaultAutoReplySettings,
  enabledAutoReplyApps,
  enabledAutoReplyInserts,
  isAutoMessageEntryName,
  normalizeAutoReplySettings,
  readChatReplyOnSend,
  readAutoReplySettings,
  writeChatReplyOnSend,
  writeAutoReplySettings,
  type AutoReplySettings,
} from '../auto-reply-settings';
import {
  findPromptInsertEntries,
  getCurrentPrimaryWorldbook,
  isWorldbookAvailable,
  listWorldbooks,
  readWorldbook,
  saveWorldbookEntries,
  type WorldbookEntry,
  type WorldbookEntryDraft,
} from '../../../platform/worldbook';
import { runAutoReplyGeneration } from '../../../app/auto-reply';

const loading = ref(false);
const busy = ref(false);
const generating = ref(false);
const apiAvailable = ref(false);
const error = ref('');
const notice = ref('');
const dirty = ref(false);

const draft = ref<AutoReplySettings>(defaultAutoReplySettings());
/** 1.2.0：小手机内发消息后是否自动调用外部 AI 生成对方回复（单独存 state.settings.chatReplyOnSend）。 */
const replyOnSend = ref(true);

const worldbooks = ref<string[]>([]);
const primaryName = ref('');
const worldbookName = ref('');

const autoExists = ref(false);
const autoEntryName = ref('');
const insertExists = ref(false);
const insertEntryName = ref('');

/** 默认只选当前角色主世界书；只有用户手动选择非主世界书时才显示提示。 */
const isNonPrimary = computed(() => !!worldbookName.value && worldbookName.value !== primaryName.value);
const nonPrimaryNotice = computed(() =>
  isNonPrimary.value
    ? `正在查看非主世界书：${worldbookName.value}（非当前角色主世界书，保存只写这本）`
    : '',
);

const statusText = computed(() => {
  if (!apiAvailable.value) {
    return '未连接酒馆世界书接口：无法读取 / 同步世界书条目（开关仍可保存到角色卡设置）。';
  }
  if (!worldbookName.value) {
    return '当前角色未绑定主世界书，未选择世界书：开关仍可保存；绑定后重新进入，或在上方手动选择世界书后再同步条目。';
  }
  return `世界书「${worldbookName.value}」：主动发消息条目 ${autoExists.value ? '已添加' : '未添加'}；文中插入条目 ${insertExists.value ? '已添加' : '未添加'}`;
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
}

function applyStatus(entries: WorldbookEntry[]): void {
  const auto = entries.find(entry => isAutoMessageEntryName(entry.name)) ?? null;
  const found = findPromptInsertEntries(entries);
  autoExists.value = !!auto;
  autoEntryName.value = auto?.name ?? '';
  insertExists.value = !!found.main;
  insertEntryName.value = found.main?.name ?? '';
}

async function loadWorldbookStatus(): Promise<void> {
  loading.value = true;
  try {
    apiAvailable.value = isWorldbookAvailable();
    if (!apiAvailable.value) {
      worldbooks.value = [];
      primaryName.value = '';
      worldbookName.value = '';
      autoExists.value = false;
      autoEntryName.value = '';
      insertExists.value = false;
      insertEntryName.value = '';
      return;
    }
    const [names, primary] = await Promise.all([listWorldbooks(), getCurrentPrimaryWorldbook()]);
    worldbooks.value = names;
    primaryName.value = primary;

    let target = worldbookName.value;
    // 默认只用当前角色主世界书（即使为空 / 未绑定，也不自动切到其他世界书）。
    // 用户手选的非主世界书若还在列表里就保留；否则回到主世界书（未绑定则空态）。
    if (!target) target = primary;
    else if (target !== primary && !names.includes(target)) target = primary;
    worldbookName.value = target;
    if (!target) {
      autoExists.value = false;
      autoEntryName.value = '';
      insertExists.value = false;
      insertEntryName.value = '';
      return;
    }
    const result = await readWorldbook(target);
    if (!result.ok) {
      error.value = result.error ?? `读取世界书「${target}」失败。`;
      autoExists.value = false;
      autoEntryName.value = '';
      insertExists.value = false;
      insertEntryName.value = '';
      return;
    }
    applyStatus(result.entries);
  } finally {
    loading.value = false;
  }
}

async function initialLoad(): Promise<void> {
  clearNotices();
  draft.value = readAutoReplySettings(phoneStore.state);
  replyOnSend.value = readChatReplyOnSend(phoneStore.state);
  dirty.value = false;
  await loadWorldbookStatus();
}

async function refreshStatus(): Promise<void> {
  if (loading.value || busy.value) return;
  clearNotices();
  await loadWorldbookStatus();
  if (!error.value) {
    setNotice(`已刷新世界书状态${worldbookName.value ? `（世界书「${worldbookName.value}」）` : ''}。`);
  }
}

async function onSelectWorldbook(event: Event): Promise<void> {
  const raw = (event.target as HTMLSelectElement | null)?.value ?? '';
  if (loading.value || busy.value) return;
  // 选空项 = 回到当前角色主世界书（未绑定则回到空态）。
  const name = raw || primaryName.value;
  if (name === worldbookName.value) {
    // 状态没变时把下拉框值还原（例如点「选择世界书…」占位项）。
    const selectEl = event.target as HTMLSelectElement | null;
    if (selectEl) selectEl.value = worldbookName.value;
    return;
  }
  clearNotices();
  if (!name) {
    worldbookName.value = '';
    autoExists.value = false;
    autoEntryName.value = '';
    insertExists.value = false;
    insertEntryName.value = '';
    return;
  }
  worldbookName.value = name;
  await loadWorldbookStatus();
  if (!error.value) setNotice(`已切换到世界书「${name}」，并刷新条目状态。`);
}

function saveSettings(): void {
  const state = phoneStore.state;
  if (!state) {
    setError('还没有读取到角色卡状态，无法保存自动回复设置。');
    return;
  }
  const result = writeAutoReplySettings(state, draft.value);
  if (!result.ok) {
    setError(result.error ?? '保存自动回复设置失败。');
    return;
  }
  const replyResult = writeChatReplyOnSend(state, replyOnSend.value);
  if (!replyResult.ok) {
    setError(replyResult.error ?? '保存「发消息自动回复」开关失败。');
    return;
  }
  draft.value = readAutoReplySettings(state);
  replyOnSend.value = readChatReplyOnSend(state);
  dirty.value = false;
  scheduleSave();
  setNotice('已保存自动回复设置到角色卡 state.settings.autoReply 与 state.settings.chatReplyOnSend（随角色卡持久化）；世界书条目需点「同步世界书」才会更新。');
}

async function syncWorldbook(): Promise<void> {
  const name = worldbookName.value;
  if (!name) {
    setError('当前角色卡没有绑定世界书，无法同步。请先在酒馆里给角色绑定世界书，或在上方选择 / 刷新世界书。');
    return;
  }
  if (busy.value) return;
  busy.value = true;
  clearNotices();
  try {
    const current = await readWorldbook(name);
    if (!current.ok) {
      setError(current.error ?? '读取世界书失败，未同步。');
      return;
    }
    const settings = normalizeAutoReplySettings(draft.value);
    const apps = enabledAutoReplyApps(settings);
    const inserts = enabledAutoReplyInserts(settings);

    const existingAuto = current.entries.find(entry => isAutoMessageEntryName(entry.name)) ?? null;
    const existingInsert = findPromptInsertEntries(current.entries).main;

    const drafts: WorldbookEntryDraft[] = [];
    const removeUids: number[] = [];
    const summary: string[] = [];

    // ---- 主动发消息条目 ----
    if (apps.length > 0) {
      const autoName = buildAutoMessageEntryName(apps);
      const content = buildAutoMessageContent(apps);
      drafts.push({
        uid: existingAuto?.uid ?? -1,
        name: autoName,
        content,
        enabled: true,
        strategyType: 'constant',
        keys: existingAuto ? [...existingAuto.keys] : [],
        positionType: existingAuto?.positionType ?? 'at_depth',
        role: existingAuto?.role ?? 'system',
        depth: existingAuto?.depth ?? 0,
        order: existingAuto?.order ?? 100,
      });
      summary.push(existingAuto ? `主动发消息条目已更新（${autoName}）` : `已创建主动发消息条目（${autoName}）`);
    } else if (existingAuto) {
      removeUids.push(existingAuto.uid);
      summary.push('未开启任何主动发消息应用，已移除旧的主动发消息条目');
    } else {
      summary.push('未开启任何主动发消息应用，跳过主动发消息条目');
    }

    // ---- 文中插入手机内容条目 ----
    if (inserts.length > 0) {
      const insertName = buildPhoneInsertEntryName(inserts);
      if (existingInsert) {
        drafts.push({
          uid: existingInsert.uid,
          name: insertName,
          enabled: true,
          strategyType: 'constant',
          keys: [...existingInsert.keys],
          // 其余字段不传：保留已有的正文插入内容、位置、角色、深度、顺序。
        });
        summary.push(
          existingInsert.name === insertName
            ? `文中插入条目已启用（${insertName}，原内容保留）`
            : `文中插入条目已按开关重命名并启用（${insertName}，原内容保留）`,
        );
      } else {
        drafts.push({
          uid: -1,
          name: insertName,
          content: buildPhoneInsertMainContent(inserts),
          enabled: true,
          strategyType: 'constant',
          positionType: 'after_character_definition',
          role: 'system',
          depth: 0,
          order: 105,
        });
        summary.push(`已创建文中插入条目（${insertName}，使用中性默认内容）`);
      }
    } else if (existingInsert) {
      summary.push('未开启任何文中插入应用：文中插入条目保持不变（避免覆盖已有正文提示词）');
    } else {
      summary.push('未开启任何文中插入应用，跳过文中插入条目');
    }

    // ---- 同步时顺带把开关保存到角色卡设置 ----
    let stateSaved = false;
    const state = phoneStore.state;
    if (state) {
      const written = writeAutoReplySettings(state, settings);
      const replyWritten = writeChatReplyOnSend(state, replyOnSend.value);
      if (written.ok && replyWritten.ok) {
        stateSaved = true;
        draft.value = readAutoReplySettings(state);
        replyOnSend.value = readChatReplyOnSend(state);
        dirty.value = false;
        scheduleSave();
      }
    }

    if (drafts.length === 0 && removeUids.length === 0) {
      setNotice(
        `世界书「${name}」无需写入：${summary.join('；')}。开关${stateSaved ? '已保存到角色卡设置' : '未保存（角色卡状态不可用）'}。`,
      );
      return;
    }

    const result = await saveWorldbookEntries(name, drafts, { removeUids });
    if (!result.ok) {
      setError(result.error ?? '同步世界书失败。');
      return;
    }

    const verify = await readWorldbook(name);
    if (verify.ok) applyStatus(verify.entries);
    setNotice(
      `已同步世界书「${name}」：${summary.join('；')}。开关${stateSaved ? '已保存到角色卡设置' : '未保存（角色卡状态不可用）'}。`,
    );
  } finally {
    busy.value = false;
  }
}

/**
 * 「立即生成」：不等酒馆 GENERATION_ENDED，手动触发一轮手机内部生成（旧版自动消息）。
 * 与自动触发共用 runAutoReplyGeneration：未开启应用 / 未配置 API 时给出可读提示。
 */
async function runNow(): Promise<void> {
  if (generating.value) return;
  generating.value = true;
  clearNotices();
  try {
    const result = await runAutoReplyGeneration();
    if (!result.ran) {
      const reasons: Record<string, string> = {
        'no-state': '还没有读取到角色卡状态，无法生成。请回到角色卡后重试。',
        disabled: '没有开启任何「主动发消息」应用：请先打开至少一个开关并保存。',
        'not-configured': '未配置外部 API：请到「API 配置」填写地址、密钥与模型并保存后再试。',
      };
      setError(reasons[result.reason ?? ''] ?? '本次未运行。');
      return;
    }
    if (result.error) {
      setError(`生成失败：${result.error}`);
      return;
    }
    const parts: string[] = [];
    if (result.addedMessages > 0) parts.push(`新消息 ${result.addedMessages} 条`);
    if (result.wroteDynamic) parts.push('新动态已写入');
    if (result.wroteLive) parts.push('新直播间已写入');
    setNotice(parts.length > 0 ? `已生成：${parts.join('；')}。打开对应 App 即可查看。` : '外部 AI 没有返回新内容，可再试一次。');
  } finally {
    generating.value = false;
  }
}

onMounted(() => {
  void initialLoad();
});
</script>

<template>
  <section class="settings-section sp-ar-page" data-sp-test="settings-subpage" data-settings-page="auto-reply">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div
      class="sp-status"
      data-sp-test="autoreply-status"
      :data-worldbook="worldbookName"
      :data-auto-message="autoExists ? '1' : '0'"
      :data-phone-insert="insertExists ? '1' : '0'"
      role="status"
    >
      <span>{{ loading ? '正在检查世界书条目…' : statusText }}</span>
      <span v-if="dirty" class="sp-dirty">有未保存修改</span>
    </div>
    <div v-if="autoExists || insertExists" class="sp-entry-names">
      <div v-if="autoExists" class="sp-entry-name">主动发消息：<code>{{ autoEntryName }}</code></div>
      <div v-if="insertExists" class="sp-entry-name">文中插入：<code>{{ insertEntryName }}</code></div>
    </div>
    <p v-if="nonPrimaryNotice" class="sp-warn" data-sp-test="autoreply-non-primary" data-non-primary="1">ℹ️ {{ nonPrimaryNotice }}</p>

    <div class="sp-toolbar">
      <div class="sp-inline-row">
        <span class="settings-field-label">世界书</span>
        <select
          class="settings-input"
          data-sp-test="autoreply-worldbook-select"
          :value="worldbookName"
          :disabled="loading || busy"
          aria-label="选择用于同步的世界书"
          @change="onSelectWorldbook"
        >
          <option value="">选择世界书…</option>
          <option v-for="name in worldbooks" :key="name" :value="name">{{ name }}</option>
          <option v-if="primaryName && primaryName !== worldbookName && !worldbooks.includes(primaryName)" :value="primaryName">{{ primaryName }}（角色主世界书）</option>
          <option v-if="worldbookName && !worldbooks.includes(worldbookName)" :value="worldbookName">{{ worldbookName }}（当前）</option>
        </select>
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="autoreply-refresh" :disabled="loading || busy" @click="refreshStatus">刷新状态</button>
      </div>
      <p class="settings-field-hint">
        当前角色主世界书：<strong data-sp-test="autoreply-primary">{{ primaryName || '未绑定' }}</strong>；当前显示：<strong data-sp-test="autoreply-current">{{ worldbookName || '—' }}</strong>。默认只读取当前角色主世界书，不会自动切换到其他世界书；「同步世界书」只写当前显示的那本（手动选择其他世界书时会提示）。
      </p>
    </div>

    <div class="settings-detail-subtitle">主动发消息（4 个应用开关）</div>
    <div class="settings-card sp-toggles">
      <label v-for="app in AUTO_REPLY_APPS" :key="app.key" class="sp-toggle-row" :data-app-key="app.key">
        <span class="sp-toggle-text">
          <span class="sp-toggle-name">{{ app.name }} <code>{{ app.key }}</code></span>
          <span class="sp-toggle-desc">{{ app.desc }}</span>
        </span>
        <input
          v-model="draft.enabledApps[app.key]"
          type="checkbox"
          class="sp-checkbox"
          :data-sp-test="'autoreply-toggle-' + app.key"
          :aria-label="app.name"
          @change="markDirty"
        />
      </label>
    </div>

    <div class="settings-detail-subtitle">文中插入手机内容（4 个开关）</div>
    <div class="settings-card sp-toggles">
      <label v-for="item in AUTO_REPLY_INSERTS" :key="item.key" class="sp-toggle-row" :data-app-key="item.key">
        <span class="sp-toggle-text">
          <span class="sp-toggle-name">{{ item.name }} <code>{{ item.key }}</code></span>
          <span class="sp-toggle-desc">{{ item.desc }}</span>
        </span>
        <input
          v-model="draft.insertApps[item.key]"
          type="checkbox"
          class="sp-checkbox"
          :data-sp-test="'autoreply-toggle-' + item.key"
          :aria-label="item.name"
          @change="markDirty"
        />
      </label>
    </div>

    <div class="settings-actions">
      <button type="button" class="settings-btn" data-sp-test="autoreply-save" :disabled="busy || loading" @click="saveSettings">保存设置</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="autoreply-sync-worldbook" :disabled="busy || loading" @click="syncWorldbook">
        {{ busy ? '处理中…' : '同步世界书' }}
      </button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="autoreply-generate-now" :disabled="generating || busy || loading" @click="runNow">
        {{ generating ? '生成中…' : '立即生成' }}
      </button>
    </div>

    <div class="settings-detail-subtitle">手机内发消息后自动回复（外部 AI）</div>
    <div class="settings-card sp-toggles">
      <label class="sp-toggle-row">
        <span class="sp-toggle-text">
          <span class="sp-toggle-name">发消息后自动生成回复 <code>chatReplyOnSend</code></span>
          <span class="sp-toggle-desc">在小手机里发送消息后，自动调用「设置 → API 配置」的外部 AI 生成对方回复（私聊 / 群聊都支持）；关闭后仍可用聊天页的「AI 回复」按钮手动生成。</span>
        </span>
        <input
          v-model="replyOnSend"
          type="checkbox"
          class="sp-checkbox"
          data-sp-test="autoreply-reply-on-send"
          aria-label="发消息后自动回复"
          @change="markDirty"
        />
      </label>
    </div>

    <p class="settings-tip">
      开关保存到角色卡 <code>state.settings.autoReply</code>（{ enabledApps, insertApps }），随角色卡保存、刷新不丢。「同步世界书」按旧条目名写入当前显示的世界书（默认当前角色主世界书；手选非主世界书时会提示「保存只写这本」）：
      主动发消息条目按开启的应用重命名并生成指令内容；文中插入条目按开启项重命名并启用，已有内容保留不改写（不存在时才创建中性默认内容）。
      新版主剧情仍由酒馆当前模型生成；本页「主动发消息」开关用于 1.0.0 起的外部 AI 自动回复（酒馆回复结束约 1 秒后触发，或点「立即生成」），「发消息后自动生成回复」用外部 AI 在手机内发消息后立即生成对方回复（单独存 <code>state.settings.chatReplyOnSend</code>，默认开启，未配置 API 时不发请求）。
      世界书条目是否实际生效取决于提示词注入链路。未绑定 / 接口不可用 / 失败时顶部会明确提示。
    </p>
  </section>
</template>

<style scoped>
.sp-ar-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sp-ar-page .settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
  overflow-wrap: anywhere;
}
.sp-ar-page .settings-notice--error {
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
.sp-status > span:first-child {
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
.sp-entry-names {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sp-entry-name {
  font-size: 10.5px;
  line-height: 1.55;
  color: #64748b;
  overflow-wrap: anywhere;
}
.sp-entry-name code {
  font-size: 10px;
  color: #475569;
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
.sp-ar-page .settings-input {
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
.sp-ar-page .settings-btn {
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
.sp-ar-page .settings-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
.sp-ar-page .settings-btn--ghost {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
}
.sp-ar-page .settings-actions {
  display: flex;
  gap: 7px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
.sp-ar-page .settings-card {
  padding: 2px 12px;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
}
.sp-toggles {
  display: flex;
  flex-direction: column;
}
.sp-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid #f1f3f7;
  cursor: pointer;
}
.sp-toggle-row:last-child {
  border-bottom: none;
}
.sp-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.sp-toggle-name {
  font-size: 12.5px;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.5;
}
.sp-toggle-name code {
  margin-left: 3px;
  font-size: 10px;
  font-weight: 400;
  color: #94a3b8;
}
.sp-toggle-desc {
  font-size: 10.5px;
  line-height: 1.5;
  color: #94a3b8;
}
.sp-checkbox {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  accent-color: #6366f1;
  cursor: pointer;
}
.sp-ar-page .settings-field-label {
  font-size: 11px;
  font-weight: 700;
  color: #475569;
}
.sp-ar-page .settings-field-hint {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.55;
  color: #94a3b8;
}
.sp-ar-page .settings-tip {
  margin: 4px 4px 2px;
  font-size: 10.5px;
  line-height: 1.6;
  color: #98a0ad;
}
.sp-ar-page code {
  font-size: 10px;
  color: #64748b;
}
.sp-ar-page .settings-tip code {
  color: #64748b;
}
</style>
