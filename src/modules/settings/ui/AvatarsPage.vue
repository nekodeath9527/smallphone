<script setup lang="ts">
/**
 * 设置 · 头像背景库（可编辑）
 *
 * 随机头像 `assets.randomAvatars` 与背景 `assets.backgrounds`：
 * - 输入一行 / 多行链接批量添加（仅接受 http/https 或 data:image；重复跳过、无效忽略）；
 * - 每项缩略图 + 两步删除 + 点击预览；
 * - 增删就地写 state 并 `scheduleSave()`，同时提供「保存」按钮。
 */
import { computed, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import {
  addImageUrls,
  readImageLibrary,
  removeImageAt,
  type ImageLibraryKind,
} from '../library-editor';

const revision = ref(0);
const notice = ref<string | null>(null);
const noticeIsError = ref(false);
const avatarsInput = ref('');
const backgroundsInput = ref('');
const pendingRemove = ref<string | null>(null);
const previewUrl = ref<string | null>(null);

const avatars = computed(() => {
  void revision.value;
  return readImageLibrary(phoneStore.state, 'avatars');
});
const backgrounds = computed(() => {
  void revision.value;
  return readImageLibrary(phoneStore.state, 'backgrounds');
});
const stateAvailable = computed(() => !!phoneStore.state && typeof phoneStore.state === 'object');

function setNotice(text: string | null, isError = false): void {
  notice.value = text;
  noticeIsError.value = isError;
}

function labelOf(kind: ImageLibraryKind): string {
  return kind === 'avatars' ? '随机头像' : '背景';
}

function addLibrary(kind: ImageLibraryKind): void {
  const input = kind === 'avatars' ? avatarsInput.value : backgroundsInput.value;
  const label = labelOf(kind);
  if (input.trim() === '') {
    setNotice(`请先粘贴至少一个${label}图片链接（每行一个）。`, true);
    return;
  }
  const result = addImageUrls(phoneStore.state, kind, input);
  if (!result.ok) {
    setNotice(result.error ?? '添加失败。', true);
    return;
  }
  revision.value += 1;
  if (result.added.length > 0) scheduleSave();

  const parts: string[] = [];
  if (result.added.length > 0) parts.push(`已添加 ${result.added.length} 个${label}`);
  if (result.duplicates.length > 0) parts.push(`跳过重复 ${result.duplicates.length} 个`);
  if (result.invalid.length > 0) parts.push(`忽略无效 ${result.invalid.length} 个`);
  const hint = '仅支持 http/https 或 data:image 链接';
  if (result.added.length === 0) {
    setNotice(`没有新增${label}：${parts.join('，')}（${hint}）。`, result.invalid.length > 0);
    return;
  }
  if (kind === 'avatars') avatarsInput.value = '';
  else backgroundsInput.value = '';
  const extra = result.invalid.length > 0 ? `；无效链接已忽略（${hint}）` : '';
  setNotice(`${parts.join('，')}${extra}。`);
}

function requestRemove(kind: ImageLibraryKind, index: number, url: string): void {
  const key = `${kind}:${index}`;
  if (pendingRemove.value !== key) {
    pendingRemove.value = key;
    setNotice(`再点一次「确认删除」以移除这个${labelOf(kind)}。`);
    return;
  }
  const result = removeImageAt(phoneStore.state, kind, index);
  pendingRemove.value = null;
  if (!result.ok) {
    setNotice(result.error ?? '删除失败。', true);
    return;
  }
  revision.value += 1;
  scheduleSave();
  if (previewUrl.value === url) previewUrl.value = null;
  setNotice(`已删除一个${labelOf(kind)}。`);
}

function saveLibrary(kind: ImageLibraryKind): void {
  if (!phoneStore.state) {
    setNotice('还没有读取到角色卡状态，稍后再试。', true);
    return;
  }
  scheduleSave();
  const count = kind === 'avatars' ? avatars.value.length : backgrounds.value.length;
  setNotice(kind === 'avatars'
    ? `已保存随机头像库（${count} 个）。`
    : `已保存背景库（${count} 张）。`);
}

function openPreview(url: string): void {
  previewUrl.value = url;
}

function closePreview(): void {
  previewUrl.value = null;
}
</script>

<template>
  <section class="settings-section settings-page" data-sp-test="settings-subpage" data-settings-page="avatars">
    <div
      v-if="notice"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ notice }}</div>

    <template v-if="stateAvailable">
      <div v-if="previewUrl" class="settings-preview-panel" data-sp-test="image-preview">
        <div class="settings-preview-head">
          <span>图片预览</span>
          <button type="button" class="settings-btn settings-btn--sm settings-btn--ghost" data-sp-test="image-preview-close" @click="closePreview">关闭预览</button>
        </div>
        <img class="settings-preview-img" :src="previewUrl" alt="图片预览" draggable="false" />
        <div class="settings-preview-url">{{ previewUrl }}</div>
      </div>

      <!-- ============================== 随机头像 ============================== -->
      <div class="settings-detail-subtitle">随机头像（{{ avatars.length }}）</div>
      <div class="settings-form">
        <label class="settings-field">
          <span class="settings-field-label">添加随机头像（一行或多行链接，支持批量）</span>
          <textarea
            v-model="avatarsInput"
            class="settings-input settings-textarea"
            rows="9"
            spellcheck="false"
            placeholder="每行一个图片链接，例如：&#10;https://example.com/avatar-1.png&#10;https://example.com/avatar-2.png"
            data-sp-test="avatars-add-input"
            aria-label="随机头像链接"
          ></textarea>
          <span class="settings-field-hint">仅接受 http/https 或 data:image 链接；已在库中的或本次重复的链接会自动跳过。</span>
        </label>
        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="avatars-save" @click="saveLibrary('avatars')">保存</button>
          <button type="button" class="settings-btn" data-sp-test="avatars-add" @click="addLibrary('avatars')">添加随机头像</button>
        </div>
      </div>

      <p v-if="avatars.length === 0" class="settings-empty-line" data-sp-test="avatars-empty">
        暂无随机头像，在上面的输入框粘贴链接即可添加。
      </p>
      <div v-else class="settings-thumb-grid settings-thumb-grid--library" data-sp-test="avatars-grid">
        <figure
          v-for="(url, index) in avatars"
          :key="'a-' + index"
          class="settings-thumb-item"
          data-sp-test="avatars-item"
          :data-index="index"
        >
          <button
            type="button"
            class="settings-thumb-btn"
            data-sp-test="avatars-preview"
            :data-index="index"
            title="点击放大预览"
            aria-label="放大预览随机头像"
            @click="openPreview(url)"
          >
            <img :src="url" alt="随机头像" loading="lazy" draggable="false" />
          </button>
          <figcaption class="settings-thumb-actions">
            <button
              type="button"
              class="settings-btn settings-btn--sm"
              :class="pendingRemove === 'avatars:' + index ? 'settings-btn--danger' : 'settings-btn--ghost'"
              data-sp-test="avatars-remove"
              :data-index="index"
              @click="requestRemove('avatars', index, url)"
            >{{ pendingRemove === 'avatars:' + index ? '确认删除' : '删除' }}</button>
          </figcaption>
        </figure>
      </div>

      <!-- ============================== 背景 ============================== -->
      <div class="settings-detail-subtitle">背景（{{ backgrounds.length }}）</div>
      <div class="settings-form">
        <label class="settings-field">
          <span class="settings-field-label">添加背景（一行或多行链接，支持批量）</span>
          <textarea
            v-model="backgroundsInput"
            class="settings-input settings-textarea"
            rows="9"
            spellcheck="false"
            placeholder="每行一个图片链接，例如：&#10;https://example.com/bg-1.jpg&#10;https://example.com/bg-2.jpg"
            data-sp-test="backgrounds-add-input"
            aria-label="背景图片链接"
          ></textarea>
          <span class="settings-field-hint">仅接受 http/https 或 data:image 链接；已在库中的或本次重复的链接会自动跳过。</span>
        </label>
        <div class="settings-actions">
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="backgrounds-save" @click="saveLibrary('backgrounds')">保存</button>
          <button type="button" class="settings-btn" data-sp-test="backgrounds-add" @click="addLibrary('backgrounds')">添加背景</button>
        </div>
      </div>

      <p v-if="backgrounds.length === 0" class="settings-empty-line" data-sp-test="backgrounds-empty">
        暂无背景，在上面的输入框粘贴链接即可添加。
      </p>
      <div v-else class="settings-thumb-grid settings-thumb-grid--library" data-sp-test="backgrounds-grid">
        <figure
          v-for="(url, index) in backgrounds"
          :key="'b-' + index"
          class="settings-thumb-item"
          data-sp-test="backgrounds-item"
          :data-index="index"
        >
          <button
            type="button"
            class="settings-thumb-btn"
            data-sp-test="backgrounds-preview"
            :data-index="index"
            title="点击放大预览"
            aria-label="放大预览背景"
            @click="openPreview(url)"
          >
            <img :src="url" alt="背景" loading="lazy" draggable="false" />
          </button>
          <figcaption class="settings-thumb-actions">
            <button
              type="button"
              class="settings-btn settings-btn--sm"
              :class="pendingRemove === 'backgrounds:' + index ? 'settings-btn--danger' : 'settings-btn--ghost'"
              data-sp-test="backgrounds-remove"
              :data-index="index"
              @click="requestRemove('backgrounds', index, url)"
            >{{ pendingRemove === 'backgrounds:' + index ? '确认删除' : '删除' }}</button>
          </figcaption>
        </figure>
      </div>

      <p class="settings-tip">
        随机头像与背景来自角色卡 <code>assets.randomAvatars</code> / <code>assets.backgrounds</code>。
        增删会立即写入 state 并保存；「保存」按钮可再次确认保存当前库。
      </p>
    </template>

    <p v-else class="settings-empty-line" data-sp-test="avatars-state-empty">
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
.settings-actions { display: flex; gap: 7px; justify-content: flex-end; flex-wrap: wrap; }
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
.settings-thumb-grid--library {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(82px, 1fr));
  gap: 8px;
}
.settings-thumb-item {
  margin: 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 6px;
  border: 1px solid #eef2f7;
  border-radius: 11px;
  background: #fff;
}
.settings-thumb-btn {
  width: 100%;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: none;
  border-radius: 8px;
  overflow: hidden;
  background: #eef2ff;
  cursor: zoom-in;
}
.settings-thumb-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.settings-thumb-actions { display: flex; justify-content: center; }
.settings-preview-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 9px;
  border: 1px solid #e0e7ff;
  border-radius: 12px;
  background: #f8faff;
}
.settings-preview-head { display: flex; align-items: center; justify-content: space-between; font-size: 11px; font-weight: 700; color: #4f46e5; }
.settings-preview-img {
  display: block;
  max-width: 100%;
  max-height: 260px;
  margin: 0 auto;
  border-radius: 9px;
  object-fit: contain;
  background: #fff;
}
.settings-preview-url { font-size: 10px; line-height: 1.5; color: #64748b; overflow-wrap: anywhere; }
</style>
