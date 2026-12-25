<script setup lang="ts">
/**
 * 设置 · 用户数据（可编辑）
 *
 * 对齐旧版 V6.19 `UserSettings`：头像 / 姓名 / 网名 / 用户ID / 邮箱 / 状态 / 个人简介 /
 * 手机屏幕背景 / 聊天列表背景 / 手机字体；字体支持添加（名称 + CSS 链接，或直接粘贴
 * @import / font-family CSS 自动解析）与删除（两步确认）。
 *
 * 写入约定：
 * - 文本 / 头像 / 背景 / 字体选择走草稿，点「保存」后经 `applyUserPatch` 写回
 *   `state.profile.user` 并 `scheduleSave()`；保存后调用 `applyLegacyBeautify()` 让字体立即生效。
 * - 字体库增删直接写 `state.assets.fonts` 并 `scheduleSave()`；删除当前字体同时清
 *   `profile.user.font` 并立即 `applyLegacyBeautify()`。
 *
 * 「AI 生成数据」（1.1.0）：折叠区里填写要求 → 外部 AI（view 'data'）生成 → 预览
 * （基于克隆 state 计算，不改任何数据）→ 两步确认后 `mergeGeneratedData` 按姓名安全合并
 * + `scheduleSave()`；同名只补空缺字段，绝不删除本地已有条目。
 */
import { computed, onUnmounted, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { applyLegacyBeautify } from '../../../app/beautify';
import {
  generatePhoneData,
  mergeGeneratedData,
  type DataMergePreview,
  type GeneratedPhoneData,
} from '../data-generation';
import {
  USER_BG_FIELDS,
  USER_BIO_FIELD,
  USER_TEXT_FIELDS,
  addUserFont,
  applyUserPatch,
  buildUserDraft,
  hasFont,
  removeUserFont,
  type UserDraft,
  type UserEditableKey,
} from '../user-model';
import { readImageLibrary } from '../library-editor';

const draft = ref<UserDraft>(buildUserDraft(phoneStore.state));
const notice = ref<string | null>(null);
const noticeIsError = ref(false);

const fontName = ref('');
const fontUrl = ref('');
const fontCss = ref('');
const pendingFontRemove = ref<string | null>(null);

/* ---- AI 生成数据（折叠区） ---- */
const aiOpen = ref(false);
const aiRequirements = ref('');
const aiLoading = ref(false);
const aiConfirmArmed = ref(false);
const aiGenerated = ref<GeneratedPhoneData | null>(null);
const aiPreview = ref<DataMergePreview | null>(null);
// 卸载保护：异步生成返回后不再写任何 UI 状态。
let aiAlive = true;
onUnmounted(() => {
  aiAlive = false;
});

const stateAvailable = computed(() => {
  const state = phoneStore.state as unknown as { profile?: { user?: unknown } } | null;
  return !!state && typeof state === 'object'
    && !!state.profile && typeof state.profile === 'object'
    && !!state.profile.user && typeof state.profile.user === 'object';
});

const fonts = computed(() => draft.value.fonts);
const avatars = computed(() => readImageLibrary(phoneStore.state, 'avatars'));
const backgrounds = computed(() => readImageLibrary(phoneStore.state, 'backgrounds'));

const currentFontLabel = computed(() => {
  const name = draft.value.values.font;
  if (name === '') return '默认字体';
  return hasFont(draft.value, name) ? name : `${name}（不在字体库，将按默认字体显示）`;
});

function setNotice(text: string | null, isError = false): void {
  notice.value = text;
  noticeIsError.value = isError;
}

function initDraft(): void {
  draft.value = buildUserDraft(phoneStore.state);
  pendingFontRemove.value = null;
}

function syncFonts(): void {
  const fresh = buildUserDraft(phoneStore.state);
  draft.value.fonts = fresh.fonts;
  draft.value.fontsEmpty = fresh.fontsEmpty;
}

function saveUser(): void {
  const result = applyUserPatch(phoneStore.state, draft.value.values);
  if (!result.ok) {
    setNotice('还没有读取到角色卡状态，稍后再试。', true);
    return;
  }
  if (result.changed.length === 0) {
    setNotice('没有改动，无需保存。');
    return;
  }
  scheduleSave();
  applyLegacyBeautify();
  initDraft();
  setNotice(`已保存 ${result.changed.length} 项（角色卡）。`);
}

function resetDraft(): void {
  initDraft();
  fontName.value = '';
  fontUrl.value = '';
  fontCss.value = '';
  setNotice('已重置为上次保存的数据。');
}

function useFont(name: string): void {
  draft.value.values.font = name;
  setNotice(`已选择字体「${name}」，点「保存」后生效。`);
}

function pickAvatar(url: string): void {
  draft.value.values.avatar = url;
}

function pickBg(field: UserEditableKey, url: string): void {
  draft.value.values[field] = url;
}

function addFont(): void {
  const result = addUserFont(phoneStore.state, {
    name: fontName.value,
    url: fontUrl.value,
    css: fontCss.value,
  });
  if (!result.ok || !result.entry) {
    setNotice(result.error ?? '添加字体失败。', true);
    return;
  }
  const entry = result.entry;
  if (result.unchanged) {
    draft.value.values.font = entry.name;
    fontName.value = '';
    fontUrl.value = '';
    fontCss.value = '';
    setNotice(`字体「${entry.name}」已在字体库中，已选为当前字体。`);
    return;
  }
  scheduleSave();
  syncFonts();
  // 选为新字体，保存用户数据后生效；若更新的是正在使用的字体，立即刷新样式表链接。
  draft.value.values.font = entry.name;
  applyLegacyBeautify();
  fontName.value = '';
  fontUrl.value = '';
  fontCss.value = '';
  pendingFontRemove.value = null;
  setNotice(result.updated
    ? `已更新字体「${entry.name}」的 CSS 链接，点「保存」后生效。`
    : `已添加字体「${entry.name}」，已选为当前字体；点「保存」后生效。`);
}

function requestRemoveFont(name: string): void {
  if (pendingFontRemove.value !== name) {
    pendingFontRemove.value = name;
    setNotice(`再点一次「确认删除」以移除字体「${name}」。`);
    return;
  }
  const result = removeUserFont(phoneStore.state, name);
  pendingFontRemove.value = null;
  if (!result.ok) {
    setNotice(result.error ?? '删除字体失败。', true);
    return;
  }
  scheduleSave();
  applyLegacyBeautify();
  syncFonts();
  if (draft.value.values.font === name) draft.value.values.font = '';
  setNotice(result.wasCurrent
    ? `已删除字体「${name}」，并已恢复默认字体。`
    : `已删除字体「${name}」。`);
}

/* ---- AI 生成数据 ---- */

const aiPreviewContactCount = computed(() => aiPreview.value?.changedContacts.length ?? 0);
const aiPreviewGroupCount = computed(() => aiPreview.value?.changedGroups.length ?? 0);
/** 模板用的非空视图（没有预览时是全空对象），避免空值收窄问题。 */
const aiPreviewSafe = computed<DataMergePreview>(() => aiPreview.value ?? {
  changedContacts: [],
  changedGroups: [],
  addedAvatars: [],
  addedBackgrounds: [],
  addedMusic: [],
  addedFonts: [],
  changedUserFields: [],
  mapUpdated: false,
});

function resetAiFlow(): void {
  aiGenerated.value = null;
  aiPreview.value = null;
  aiConfirmArmed.value = false;
}

function aiSummary(): string {
  const preview = aiPreview.value;
  if (!preview) return '';
  const parts: string[] = [];
  if (preview.changedUserFields.length > 0) parts.push(`用户资料补全 ${preview.changedUserFields.length} 项`);
  if (aiPreviewContactCount.value > 0) {
    parts.push(`联系人 ${aiPreviewContactCount.value}（新增 ${preview.changedContacts.filter(item => item.action === 'add').length}）`);
  }
  if (aiPreviewGroupCount.value > 0) {
    parts.push(`群聊 ${aiPreviewGroupCount.value}（新增 ${preview.changedGroups.filter(item => item.action === 'add').length}）`);
  }
  if (preview.addedAvatars.length > 0) parts.push(`头像 +${preview.addedAvatars.length}`);
  if (preview.addedBackgrounds.length > 0) parts.push(`背景 +${preview.addedBackgrounds.length}`);
  if (preview.addedMusic.length > 0) parts.push(`音乐 +${preview.addedMusic.length}`);
  if (preview.addedFonts.length > 0) parts.push(`字体 +${preview.addedFonts.length}`);
  if (preview.mapUpdated) parts.push('地图（本地为空，采用 AI 版）');
  return parts.join('；');
}

async function runAiGenerate(): Promise<void> {
  if (aiLoading.value) return;
  aiLoading.value = true;
  resetAiFlow();
  setNotice(null);
  try {
    const result = await generatePhoneData(aiRequirements.value);
    if (!aiAlive) return;
    if (!result.ok || !result.data || !result.preview) {
      setNotice(result.error ?? 'AI 生成失败，请重试。', true);
      return;
    }
    aiGenerated.value = result.data;
    aiPreview.value = result.preview;
    setNotice('AI 生成完成，请在下方预览要合并的内容后确认。');
  } catch (error) {
    if (!aiAlive) return;
    setNotice(`AI 生成失败：${error instanceof Error ? error.message : String(error)}`, true);
  } finally {
    if (aiAlive) aiLoading.value = false;
  }
}

function confirmAiMerge(): void {
  if (!aiGenerated.value || !aiPreview.value) return;
  if (!aiConfirmArmed.value) {
    aiConfirmArmed.value = true;
    setNotice('再点一次「确认合并」把预览内容写入角色卡。');
    return;
  }
  const result = mergeGeneratedData(phoneStore.state, aiGenerated.value);
  aiLoading.value = false;
  resetAiFlow();
  aiRequirements.value = '';
  if (result.changedContacts.length === 0 && result.changedGroups.length === 0
    && result.addedAvatars.length === 0 && result.addedBackgrounds.length === 0
    && result.addedMusic.length === 0 && result.addedFonts.length === 0
    && result.changedUserFields.length === 0 && !result.mapUpdated) {
    setNotice('没有需要合并的内容（本地数据已齐全）。');
    return;
  }
  scheduleSave();
  initDraft();
  setNotice(`已合并 AI 数据并保存（${aiSummaryOf(result)}）。`);
}

function aiSummaryOf(preview: DataMergePreview): string {
  const parts: string[] = [];
  if (preview.changedUserFields.length > 0) parts.push(`用户资料补全 ${preview.changedUserFields.length} 项`);
  if (preview.changedContacts.length > 0) {
    parts.push(`联系人 ${preview.changedContacts.length}（新增 ${preview.changedContacts.filter(item => item.action === 'add').length}）`);
  }
  if (preview.changedGroups.length > 0) {
    parts.push(`群聊 ${preview.changedGroups.length}（新增 ${preview.changedGroups.filter(item => item.action === 'add').length}）`);
  }
  if (preview.addedAvatars.length > 0) parts.push(`头像 +${preview.addedAvatars.length}`);
  if (preview.addedBackgrounds.length > 0) parts.push(`背景 +${preview.addedBackgrounds.length}`);
  if (preview.addedMusic.length > 0) parts.push(`音乐 +${preview.addedMusic.length}`);
  if (preview.addedFonts.length > 0) parts.push(`字体 +${preview.addedFonts.length}`);
  if (preview.mapUpdated) parts.push('地图已采用 AI 版');
  return parts.join('；');
}
</script>

<template>
  <section class="settings-section settings-page" data-sp-test="settings-subpage" data-settings-page="user">
    <div
      v-if="notice"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ notice }}</div>

    <template v-if="stateAvailable">
      <div class="settings-detail-subtitle">用户资料</div>
      <div class="settings-card settings-form">
        <div class="settings-field">
          <span class="settings-field-label">头像</span>
          <div class="settings-avatar-row">
            <span class="settings-avatar-preview">
              <img v-if="draft.values.avatar" :src="draft.values.avatar" alt="头像预览" draggable="false" />
              <span v-else aria-hidden="true">👤</span>
            </span>
            <input
              v-model="draft.values.avatar"
              class="settings-input"
              type="text"
              placeholder="头像图片链接（可留空）"
              data-sp-test="user-avatar"
              aria-label="头像"
            />
          </div>
          <div v-if="avatars.length > 0" class="settings-picker-grid" aria-label="从随机头像库选择">
            <button
              v-for="(url, index) in avatars"
              :key="'av-' + index"
              type="button"
              class="settings-picker"
              :class="{ 'settings-picker--active': draft.values.avatar === url }"
              :title="'使用随机头像 ' + (index + 1)"
              :aria-label="'使用随机头像 ' + (index + 1)"
              data-sp-test="user-avatar-option"
              :data-url="url"
              @click="pickAvatar(url)"
            >
              <img :src="url" alt="" loading="lazy" draggable="false" />
            </button>
          </div>
          <span class="settings-field-hint">可直接填图片链接，或点随机头像快速选择（来自「头像背景库」）。</span>
        </div>

        <label v-for="field in USER_TEXT_FIELDS" :key="field.key" class="settings-field">
          <span class="settings-field-label">{{ field.label }}</span>
          <input
            v-model="draft.values[field.key as UserEditableKey]"
            class="settings-input"
            type="text"
            :placeholder="field.placeholder"
            :data-sp-test="'user-field-' + field.key"
            :aria-label="field.label"
          />
          <span class="settings-field-hint">{{ field.hint }}</span>
        </label>

        <label class="settings-field">
          <span class="settings-field-label">{{ USER_BIO_FIELD.label }}</span>
          <textarea
            v-model="draft.values.bio"
            class="settings-input settings-textarea"
            rows="3"
            :placeholder="USER_BIO_FIELD.placeholder"
            data-sp-test="user-field-bio"
            aria-label="个人简介"
          ></textarea>
        </label>
      </div>

      <div class="settings-detail-subtitle">背景</div>
      <div class="settings-card settings-form">
        <div v-for="field in USER_BG_FIELDS" :key="field.key" class="settings-field">
          <label class="settings-field">
            <span class="settings-field-label">{{ field.label }}</span>
            <input
              v-model="draft.values[field.key as UserEditableKey]"
              class="settings-input"
              type="text"
              placeholder="图片链接（可留空）"
              :data-sp-test="'user-field-' + field.key"
              :aria-label="field.label"
            />
            <span class="settings-field-hint">{{ field.hint }}</span>
          </label>
          <div v-if="backgrounds.length > 0" class="settings-picker-grid" :aria-label="field.label + '：从背景库选择'">
            <button
              v-for="(url, index) in backgrounds"
              :key="field.key + '-bg-' + index"
              type="button"
              class="settings-picker"
              :class="{ 'settings-picker--active': draft.values[field.key as UserEditableKey] === url }"
              :title="'使用背景 ' + (index + 1)"
              :aria-label="'使用背景 ' + (index + 1)"
              data-sp-test="user-bg-option"
              :data-field="field.key"
              :data-url="url"
              @click="pickBg(field.key as UserEditableKey, url)"
            >
              <img :src="url" alt="" loading="lazy" draggable="false" />
            </button>
          </div>
        </div>
      </div>

      <div class="settings-detail-subtitle">AI 生成数据</div>
      <div class="settings-card settings-form">
        <button
          type="button"
          class="settings-btn settings-btn--ghost settings-ai-toggle"
          :data-sp-open="aiOpen ? 'true' : 'false'"
          data-sp-test="user-ai-toggle"
          @click="aiOpen = !aiOpen"
        >{{ aiOpen ? '收起' : '展开' }}「AI 生成数据」</button>
        <template v-if="aiOpen">
          <label class="settings-field">
            <span class="settings-field-label">你的要求（可留空，由 AI 按剧情补充）</span>
            <textarea
              v-model="aiRequirements"
              class="settings-input settings-textarea"
              rows="3"
              placeholder="例如：补一个同桌联系人、生成班级群；头像背景用 https 图链"
              data-sp-test="user-ai-requirements"
              aria-label="AI 生成数据要求"
            ></textarea>
            <span class="settings-field-hint">
              AI 数据会与本地数据按姓名安全合并：同名（姓名或网名相同）只补空缺字段，新联系人 / 新群聊追加；
              本地已有条目绝不会被删除或覆盖。生成后先预览再确认。
            </span>
          </label>
          <div class="settings-actions">
            <button
              type="button"
              class="settings-btn"
              data-sp-test="user-ai-generate"
              :disabled="aiLoading"
              @click="runAiGenerate"
            >{{ aiLoading ? '生成中…' : '生成数据' }}</button>
          </div>

          <div v-if="aiPreview" class="settings-ai-preview" data-sp-test="user-ai-preview">
            <div class="settings-ai-preview-title">预览 · 将要合并的内容</div>
            <div class="settings-ai-preview-summary">{{ aiSummary() || '本地数据已齐全，没有要合并的内容。' }}</div>
            <ul v-if="aiPreviewContactCount > 0" class="settings-ai-preview-list">
              <li
                v-for="contact in aiPreviewSafe.changedContacts"
                :key="'c-' + contact.name"
                data-sp-test="user-ai-preview-contact"
                :data-contact-name="contact.name"
              >联系人 · {{ contact.action === 'add' ? '新增' : '补全' }}：{{ contact.name }}</li>
            </ul>
            <ul v-if="aiPreviewGroupCount > 0" class="settings-ai-preview-list">
              <li
                v-for="group in aiPreviewSafe.changedGroups"
                :key="'g-' + group.name"
                data-sp-test="user-ai-preview-group"
                :data-group-name="group.name"
              >群聊 · {{ group.action === 'add' ? '新增' : '补全' }}：{{ group.name }}</li>
            </ul>
            <div class="settings-actions">
              <button
                type="button"
                class="settings-btn"
                :class="{ 'settings-btn--danger': aiConfirmArmed }"
                data-sp-test="user-ai-confirm"
                @click="confirmAiMerge"
              >{{ aiConfirmArmed ? '确认合并' : '合并到角色卡' }}</button>
            </div>
          </div>
        </template>
      </div>

      <div class="settings-detail-subtitle">界面字体</div>
      <div class="settings-card settings-form">
        <label class="settings-field">
          <span class="settings-field-label">手机字体</span>
          <select
            v-model="draft.values.font"
            class="settings-input"
            data-sp-test="user-field-font"
            aria-label="手机字体"
          >
            <option value="">默认字体</option>
            <option v-for="font in fonts" :key="font.name" :value="font.name">{{ font.name }}</option>
          </select>
          <span class="settings-field-hint">
            当前：{{ currentFontLabel }}。字体来自角色卡字体库；保存后立即应用。
          </span>
        </label>

        <p v-if="fonts.length === 0" class="settings-empty-line" data-sp-test="user-font-empty">
          字体库还是空的；在下面添加字体后即可选用。
        </p>
        <ul v-else class="settings-font-list">
          <li
            v-for="font in fonts"
            :key="font.name"
            class="settings-font-row"
            data-sp-test="user-font-item"
            :data-font-name="font.name"
          >
            <span class="settings-font-main">
              <span class="settings-font-name-row">
                <button
                  type="button"
                  class="settings-link-btn"
                  data-sp-test="user-font-use"
                  :data-font-name="font.name"
                  @click="useFont(font.name)"
                >{{ font.name }}</button>
                <span v-if="draft.values.font === font.name" class="settings-role">当前选择</span>
                <span v-if="phoneStore.state?.profile?.user?.font === font.name" class="settings-role">已生效</span>
              </span>
              <span class="settings-font-url" :title="font.url">{{ font.url || '（未填写 CSS 链接）' }}</span>
            </span>
            <button
              type="button"
              class="settings-btn settings-btn--sm"
              :class="pendingFontRemove === font.name ? 'settings-btn--danger' : 'settings-btn--ghost'"
              data-sp-test="user-font-remove"
              :data-font-name="font.name"
              @click="requestRemoveFont(font.name)"
            >{{ pendingFontRemove === font.name ? '确认删除' : '删除' }}</button>
          </li>
        </ul>

        <div class="settings-font-add">
          <h4 class="settings-font-add-title">添加字体</h4>
          <label class="settings-field">
            <span class="settings-field-label">字体名称（font-family）</span>
            <input
              v-model="fontName"
              class="settings-input"
              type="text"
              placeholder="必须与 CSS 中定义的 font-family 一致"
              data-sp-test="user-font-add-name"
              aria-label="字体名称"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">CSS 链接</span>
            <input
              v-model="fontUrl"
              class="settings-input"
              type="text"
              placeholder="https://.../font.css（或直接粘贴 CSS，会自动解析）"
              data-sp-test="user-font-add-url"
              aria-label="字体 CSS 链接"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">或直接粘贴 CSS（可自动解析）</span>
            <textarea
              v-model="fontCss"
              class="settings-input settings-textarea"
              rows="3"
              spellcheck="false"
              placeholder="@import url('https://.../font.css');&#10;font-family: '字体名称';"
              data-sp-test="user-font-add-css"
              aria-label="粘贴字体 CSS"
            ></textarea>
            <span class="settings-field-hint">
              点击「添加字体」会自动尝试解析 @import 链接与 font-family；名称 / 链接框里已填的内容优先。
            </span>
          </label>
          <div class="settings-actions">
            <button type="button" class="settings-btn" data-sp-test="user-font-add" @click="addFont">添加字体</button>
          </div>
        </div>
      </div>

      <div class="settings-actions">
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="user-reset" @click="resetDraft">重置</button>
        <button type="button" class="settings-btn" data-sp-test="user-save" @click="saveUser">保存</button>
      </div>
      <p class="settings-tip">
        修改会写回当前角色卡的 <code>profile.user</code> 并保存；字体库增删写入 <code>assets.fonts</code>。
        「AI 生成数据」走外部 API（视图「数据」），确认合并后同样写回角色卡并保存。
        保存后调用旧版美化层，让手机字体立即生效。
      </p>
    </template>

    <p v-else class="settings-empty-line" data-sp-test="user-empty">
      还没有读取到角色卡状态，请先进入一张角色卡后再打开设置。
    </p>
  </section>
</template>

<style scoped>
.settings-page { display: flex; flex-direction: column; gap: 10px; }
.settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
  overflow-wrap: anywhere;
}
.settings-notice--error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
.settings-form { display: flex; flex-direction: column; gap: 10px; }
.settings-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.settings-field-label { font-size: 10.5px; font-weight: 700; color: #64748b; }
.settings-field-hint { font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.settings-input {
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
.settings-textarea { resize: vertical; }
.settings-actions { display: flex; gap: 7px; justify-content: flex-end; }
.settings-btn {
  padding: 7px 16px;
  border-radius: 10px;
  border: none;
  background: #6366f1;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.6;
  cursor: pointer;
  font-family: inherit;
}
.settings-btn--ghost { border: 1px solid #e2e8f0; background: #fff; color: #64748b; }
.settings-btn--sm { padding: 4px 10px; border-radius: 8px; font-size: 10.5px; line-height: 1.6; }
.settings-btn--danger { background: #ef4444; color: #fff; }
.settings-avatar-row { display: flex; align-items: center; gap: 8px; }
.settings-avatar-preview {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  background: #eef2ff;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}
.settings-avatar-preview img { width: 100%; height: 100%; object-fit: cover; display: block; }
.settings-picker-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.settings-picker {
  width: 38px;
  height: 38px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 9px;
  overflow: hidden;
  background: #eef2ff;
  cursor: pointer;
}
.settings-picker--active { border-color: #6366f1; }
.settings-picker img { width: 100%; height: 100%; object-fit: cover; display: block; }
.settings-font-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.settings-font-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 9px;
  border: 1px solid #eef2f7;
  border-radius: 10px;
  background: #fff;
}
.settings-font-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.settings-font-name-row { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.settings-font-url {
  font-size: 10px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
.settings-link-btn {
  padding: 0;
  border: none;
  background: none;
  color: #4f46e5;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  overflow-wrap: anywhere;
}
.settings-font-add {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border: 1px dashed #e2e8f0;
  border-radius: 10px;
  background: #fafbff;
}
.settings-font-add-title { margin: 0; font-size: 11px; font-weight: 700; color: #64748b; }
.settings-role {
  flex: 0 0 auto;
  padding: 1px 6px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4f6ef0;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.6;
}
.settings-ai-toggle { align-self: flex-start; }
.settings-ai-preview {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 9px 10px;
  border: 1px solid #e0e7ff;
  border-radius: 10px;
  background: #f5f7ff;
}
.settings-ai-preview-title { font-size: 11px; font-weight: 700; color: #4f46e5; }
.settings-ai-preview-summary { font-size: 11px; line-height: 1.6; color: #475569; }
.settings-ai-preview-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11px;
  line-height: 1.55;
  color: #334155;
  overflow-wrap: anywhere;
}
</style>
