<script setup lang="ts">
/**
 * 设置 · 角色图片库（可编辑）
 *
 * 三个页签：聊天图片 chat / 直播图片 live / 通用库 common。
 * - 读写 `state.modules.characterImages = { chat, live, common }`；
 *   `common` 用 `{ __common__: [{ url, name }] }`（旧版通用键名）；
 * - 「注入提示词」开关写 `state.settings.characterImages = { injectEnabled }`。
 *
 * 所有编辑先改本页草稿，点「保存」时整体写入 state 并 `scheduleSave()`；
 * 保存后 `buildCharacterImageLibrary(phoneStore.state)` 能读回（包括旧版根 `__common__` 的兼容）。
 */
import { computed, ref, watch } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import {
  CHARACTER_IMAGE_TABS,
  COMMON_IMAGE_KEY,
  type CharacterImageTab,
} from '../character-images';
import { asArray, asRecord, nonEmpty, readProfile } from '../state-read';
import {
  addCharacterBucket,
  addImageToBucket,
  applyImageBatch,
  bucketForTab,
  countBucketImages,
  countImagesInDraft,
  countTabImages,
  duplicateImageNames,
  emptyCharacterImagesDraft,
  readCharacterImagesDraft,
  removeImageFromBucket,
  renameImageInBucket,
  writeCharacterImagesDraft,
  type CharacterImageItem,
  type CharacterImagesDraft,
} from '../character-images-editor';

interface Notice {
  text: string;
  error: boolean;
}

const TAB_TITLES: Record<CharacterImageTab, string> = {
  chat: '聊天图片',
  live: '直播图片',
  common: '通用库',
};

const draft = ref<CharacterImagesDraft>(emptyCharacterImagesDraft());
const notice = ref<Notice | null>(null);
const selectedTab = ref<CharacterImageTab>('chat');
const selectedChar = ref('');
const pendingDelete = ref<string | null>(null);

const newCharName = ref('');
const urlInput = ref('');
const nameInput = ref('');
const batchText = ref('');
const batchMode = ref<'append' | 'replace'>('append');

const stateAvailable = computed(() => Boolean(phoneStore.state));

const contactNames = computed<string[]>(() => {
  const profile = readProfile(phoneStore.state);
  const names: string[] = [];
  for (const raw of asArray(profile.contacts)) {
    const record = asRecord(raw);
    const name = nonEmpty(record.name) || nonEmpty(record.nickname);
    if (name !== '' && !names.includes(name)) names.push(name);
  }
  return names;
});

/** 当前页签可选的分组：聊天 / 直播 = 联系人 + 已有角色桶；通用库 = __common__ + 已有通用分组。 */
const charOptions = computed<string[]>(() => {
  const tab = selectedTab.value;
  const existing = Object.keys(bucketForTab(draft.value, tab))
    .map(name => name.trim())
    .filter(name => name !== '');
  if (tab === 'common') {
    const options = [COMMON_IMAGE_KEY];
    for (const name of existing) {
      if (!options.includes(name)) options.push(name);
    }
    return options;
  }
  const options: string[] = [];
  for (const name of contactNames.value) {
    if (!options.includes(name)) options.push(name);
  }
  for (const name of existing) {
    if (!options.includes(name)) options.push(name);
  }
  return options;
});

const currentBucket = computed(() => bucketForTab(draft.value, selectedTab.value));
const currentImages = computed<CharacterImageItem[]>(() => {
  const character = selectedChar.value;
  if (character === '') return [];
  return currentBucket.value[character] ?? [];
});

const totalCount = computed(() => countImagesInDraft(draft.value));
const currentTabCount = computed(() => countTabImages(draft.value, selectedTab.value));
const currentGroupCount = computed(() => currentImages.value.length);
const currentDuplicates = computed(() => duplicateImageNames(currentImages.value));
const selectedTabTitle = computed(() => TAB_TITLES[selectedTab.value]);

const noticeText = computed(() => {
  if (!stateAvailable.value) return '还没有读取到角色卡状态，稍后再试。';
  return notice.value?.text ?? '';
});
const noticeIsError = computed(() => !stateAvailable.value || notice.value?.error === true);

function setNotice(text: string, error = false): void {
  notice.value = { text, error };
}

function labelFor(character: string): string {
  return character === COMMON_IMAGE_KEY ? '通用库' : character;
}

function tabCount(tab: CharacterImageTab): number {
  return countTabImages(draft.value, tab);
}

function countForOption(character: string): number {
  return countBucketImages(draft.value, selectedTab.value, character);
}

function deleteKey(index: number): string {
  return `${selectedTab.value}:${selectedChar.value}:${index}`;
}

function ensureSelection(): void {
  const options = charOptions.value;
  if (selectedChar.value === '' || !options.includes(selectedChar.value)) {
    selectedChar.value = options[0] ?? '';
  }
}

function loadFromState(): void {
  draft.value = readCharacterImagesDraft(phoneStore.state);
  pendingDelete.value = null;
  // 首次进入优先落到当前页签里第一个有图的分组（避免数据明明存在却先看到空态）。
  const bucket = bucketForTab(draft.value, selectedTab.value);
  const withImages = Object.keys(bucket).find(name => (bucket[name]?.length ?? 0) > 0);
  if (selectedTab.value === 'common') {
    selectedChar.value = COMMON_IMAGE_KEY;
  } else if (withImages) {
    selectedChar.value = withImages;
  }
  ensureSelection();
}

function selectTab(tab: CharacterImageTab): void {
  selectedTab.value = tab;
  pendingDelete.value = null;
  // 切换到有数据的分组优先（例如直播页默认落到有直播图的那个角色）；没有数据时退回第一个可选角色。
  const bucket = bucketForTab(draft.value, tab);
  const withImages = Object.keys(bucket).find(name => (bucket[name]?.length ?? 0) > 0);
  selectedChar.value = tab === 'common' ? COMMON_IMAGE_KEY : (withImages ?? charOptions.value[0] ?? '');
  ensureSelection();
}

function selectChar(character: string): void {
  selectedChar.value = character;
  pendingDelete.value = null;
}

function onSelectCharChange(event: Event): void {
  const select = event.target as HTMLSelectElement | null;
  selectedChar.value = select?.value ?? '';
  pendingDelete.value = null;
}

// ---------------------------------------------------------------------------
// 角色桶 / 图片
// ---------------------------------------------------------------------------

function addChar(): void {
  if (selectedTab.value === 'common') {
    setNotice('通用库固定使用「通用库（__common__）」分组，不需要新增角色桶。', true);
    return;
  }
  const name = newCharName.value.trim();
  if (name === '') {
    setNotice('请先填写要新增的角色名。', true);
    return;
  }
  const existed = Boolean(bucketForTab(draft.value, selectedTab.value)[name]);
  const result = addCharacterBucket(draft.value, selectedTab.value, name);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  newCharName.value = '';
  selectedChar.value = name;
  pendingDelete.value = null;
  setNotice(
    existed
      ? `已切换到已有的角色桶「${name}」。`
      : `已添加角色桶「${name}」，添加图片后记得点「保存」。`,
  );
}

function addImage(): void {
  const character = selectedChar.value;
  if (character === '') {
    setNotice('请先选择一个角色（或先添加角色桶）。', true);
    return;
  }
  const result = addImageToBucket(
    draft.value,
    selectedTab.value,
    character,
    urlInput.value,
    nameInput.value,
  );
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  urlInput.value = '';
  nameInput.value = '';
  setNotice(`已添加图片「${result.item!.name}」到「${labelFor(character)}」，记得点「保存」写入角色卡。`);
}

function onImageNameChange(index: number, event: Event): void {
  const input = event.target as HTMLInputElement | null;
  const original = currentImages.value[index]?.name ?? '';
  const result = renameImageInBucket(
    draft.value,
    selectedTab.value,
    selectedChar.value,
    index,
    input?.value ?? '',
  );
  if (!result.ok) {
    if (input) input.value = original;
    setNotice(result.message, true);
    return;
  }
  setNotice(`已把图片改名为「${result.name}」，记得点「保存」。`);
}

function removeImage(index: number): void {
  const key = deleteKey(index);
  if (pendingDelete.value !== key) {
    pendingDelete.value = key;
    setNotice(`再点一次「确认删除」移除「${currentImages.value[index]?.name ?? '这张图片'}」；尚未保存。`);
    return;
  }
  removeImageFromBucket(draft.value, selectedTab.value, selectedChar.value, index);
  pendingDelete.value = null;
  setNotice(`已从「${labelFor(selectedChar.value)}」删除图片，记得点「保存」写入角色卡。`);
}

function applyBatch(): void {
  const character = selectedChar.value;
  if (character === '') {
    setNotice('请先选择一个角色（或先添加角色桶）。', true);
    return;
  }
  if (batchText.value.trim() === '') {
    setNotice('请先粘贴要批量导入的内容（每行：链接 名称）。', true);
    return;
  }
  const result = applyImageBatch(
    draft.value,
    selectedTab.value,
    character,
    batchText.value,
    batchMode.value,
  );
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  if (!result.changed) {
    setNotice('没有新增：解析到的图片都已在当前分组里（同名校验）；可改用「替换」模式。', true);
    return;
  }
  batchText.value = '';
  const parts: string[] = [
    batchMode.value === 'replace' ? `已替换为 ${result.added} 张图片` : `已追加 ${result.added} 张图片`,
  ];
  if (result.skipped > 0) parts.push(`跳过 ${result.skipped} 个重名`);
  if (result.invalid > 0) parts.push(`忽略 ${result.invalid} 行无效内容`);
  setNotice(`${parts.join('，')}；记得点「保存」写入角色卡。`);
}

function onInjectChange(event: Event): void {
  const input = event.target as HTMLInputElement | null;
  draft.value.injectEnabled = input?.checked === true;
  setNotice('已修改「注入提示词」开关，记得点「保存」写入角色卡。');
}

function saveAll(): void {
  if (!phoneStore.state) {
    setNotice('还没有读取到角色卡状态，稍后再试。', true);
    return;
  }
  const result = writeCharacterImagesDraft(phoneStore.state, draft.value);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  if (result.changed) scheduleSave();
  setNotice(result.message, false);
  draft.value = readCharacterImagesDraft(phoneStore.state);
  pendingDelete.value = null;
  ensureSelection();
}

loadFromState();
watch(
  () => phoneStore.state,
  state => {
    if (!state) return;
    loadFromState();
    notice.value = null;
  },
);
// 页签 / 可选分组变化时，保证选中的角色仍有效（例如刚切换页签）。
watch(
  [selectedTab, charOptions],
  () => {
    ensureSelection();
    pendingDelete.value = null;
  },
);
</script>

<template>
  <section class="settings-section sp-images" data-sp-test="settings-subpage" data-settings-page="character-images">
    <div
      v-if="noticeText"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ noticeText }}</div>

    <div class="settings-tabs" role="tablist" aria-label="角色图片库页签">
      <button
        v-for="tab in CHARACTER_IMAGE_TABS"
        :key="tab.id"
        type="button"
        role="tab"
        class="settings-tab"
        :class="{ 'settings-tab--active': selectedTab === tab.id }"
        :aria-selected="selectedTab === tab.id"
        :data-sp-test="'image-tab-' + tab.id"
        @click="selectTab(tab.id)"
      >{{ tab.title }}（{{ tabCount(tab.id) }}）</button>
    </div>

    <div class="sp-stats">
      <span class="settings-kv-value" data-sp-test="image-total">共 {{ totalCount }} 张</span>
      <span class="settings-kv-value" data-sp-test="image-tab-total">当前页签：{{ selectedTabTitle }} {{ currentTabCount }} 张</span>
    </div>

    <div class="settings-card sp-card">
      <label class="settings-toggle-line">
        <input
          type="checkbox"
          :checked="draft.injectEnabled"
          data-sp-test="image-inject-enabled"
          aria-label="注入提示词"
          @change="onInjectChange"
        />
        <span>注入提示词（旧版开关，仅保存到角色卡）</span>
      </label>
      <p class="settings-field-hint">
        保存后写入 <code>settings.characterImages.injectEnabled</code>；新版是否把图片库提示词注入 AI 由主程序的提示词侧决定，这里只忠实保存这个开关。
      </p>
    </div>

    <div class="settings-card sp-card">
      <div class="settings-detail-subtitle">选择角色 / 分组</div>
      <label class="settings-field">
        <span class="settings-field-label">当前分组（{{ selectedTabTitle }}）</span>
        <select
          class="settings-input"
          :value="selectedChar"
          data-sp-test="image-char-select"
          aria-label="选择角色分组"
          @change="onSelectCharChange"
        >
          <option v-if="charOptions.length === 0" value="">（暂无可选角色，请先添加角色桶）</option>
          <option v-for="name in charOptions" :key="name" :value="name">
            {{ labelFor(name) }}{{ name === COMMON_IMAGE_KEY ? '（' + name + '）' : '' }} · {{ countForOption(name) }} 张
          </option>
        </select>
      </label>

      <div v-if="selectedTab !== 'common'" class="sp-inline">
        <input
          v-model="newCharName"
          class="settings-input sp-grow"
          type="text"
          placeholder="自定义角色桶名称（已有角色可直接在上方选择）"
          data-sp-test="image-new-char"
          aria-label="新增角色桶名称"
          @keydown.enter="addChar"
        />
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="image-add-char" @click="addChar">添加角色桶</button>
      </div>
      <p v-else class="settings-field-hint">
        通用库使用固定分组键 <code>__common__</code>；保存后的结构为 <code>common: { "__common__": [...] }</code>。
      </p>

      <div v-if="charOptions.length > 0" class="sp-group-list">
        <button
          v-for="name in charOptions"
          :key="'group-' + name"
          type="button"
          class="sp-group-btn"
          :class="{ 'sp-group-btn--active': selectedChar === name }"
          :aria-pressed="selectedChar === name"
          data-sp-test="image-char-group"
          :data-character="name"
          @click="selectChar(name)"
        >{{ labelFor(name) }} <span class="sp-group-count">{{ countForOption(name) }}</span></button>
      </div>
    </div>

    <template v-if="selectedChar !== ''">
      <div class="settings-detail-subtitle">
        「{{ labelFor(selectedChar) }}」的{{ selectedTabTitle }}（{{ currentGroupCount }} 张）
      </div>
      <p v-if="currentDuplicates.length > 0" class="settings-warn" data-sp-test="image-duplicate-warning">
        ⚠️ 发现重名图片：{{ currentDuplicates.join('、') }}
      </p>
      <p v-if="currentGroupCount === 0" class="settings-empty-line" data-sp-test="image-empty">
        这个分组还没有图片。可以在下面添加一张，或批量导入。
      </p>
      <div v-else class="sp-image-grid" data-sp-test="image-grid">
        <div
          v-for="(image, index) in currentImages"
          :key="selectedTab + ':' + selectedChar + ':' + index"
          class="sp-image-card"
          data-sp-test="image-item"
          :data-index="index"
          :data-name="image.name"
        >
          <div class="sp-image-thumb">
            <img :src="image.url" :alt="image.name" loading="lazy" draggable="false" />
          </div>
          <input
            class="settings-input sp-image-name"
            type="text"
            :value="image.name"
            :aria-label="'图片名称 ' + (index + 1)"
            data-sp-test="image-item-name"
            :data-index="index"
            @change="onImageNameChange(index, $event)"
          />
          <button
            type="button"
            class="sp-mini-btn sp-danger-btn"
            :class="{ 'sp-confirm': pendingDelete === deleteKey(index) }"
            data-sp-test="image-remove"
            :data-index="index"
            @click="removeImage(index)"
          >{{ pendingDelete === deleteKey(index) ? '确认删除？' : '删除' }}</button>
        </div>
      </div>

      <div class="settings-card sp-card">
        <div class="settings-detail-subtitle">添加图片到「{{ labelFor(selectedChar) }}」</div>
        <label class="settings-field">
          <span class="settings-field-label">图片 URL</span>
          <input
            v-model="urlInput"
            class="settings-input"
            type="text"
            placeholder="https://…/图片.jpg"
            data-sp-test="image-url-input"
            aria-label="图片 URL"
            @keydown.enter="addImage"
          />
        </label>
        <label class="settings-field">
          <span class="settings-field-label">图片名称（用于消息引用，同组重名会被拦截）</span>
          <input
            v-model="nameInput"
            class="settings-input"
            type="text"
            placeholder="例如 窗边的午后"
            data-sp-test="image-name-input"
            aria-label="图片名称"
            @keydown.enter="addImage"
          />
        </label>
        <div class="settings-actions">
          <button type="button" class="settings-btn" data-sp-test="image-add" @click="addImage">添加</button>
        </div>
      </div>

      <div class="settings-card sp-card">
        <div class="settings-detail-subtitle">批量导入到「{{ labelFor(selectedChar) }}」</div>
        <p class="settings-field-hint">
          每行一条：<code>链接 名称</code>（名称可含空格；缺省名称记为「未命名图片」）。重名会被跳过并提示。
        </p>
        <textarea
          v-model="batchText"
          class="settings-input settings-textarea"
          rows="4"
          spellcheck="false"
          placeholder="https://example.test/img1.jpg 图片1&#10;https://example.test/img2.jpg 图片2"
          data-sp-test="image-batch-text"
          aria-label="批量图片文本"
        ></textarea>
        <div class="sp-inline">
          <label class="sp-inline-label">导入方式
            <select
              v-model="batchMode"
              class="settings-input sp-select"
              data-sp-test="image-batch-mode"
              aria-label="批量导入方式"
            >
              <option value="append">追加（保留现有，跳过重名）</option>
              <option value="replace">替换（清空当前分组）</option>
            </select>
          </label>
          <button type="button" class="settings-btn" data-sp-test="image-batch-apply" @click="applyBatch">批量导入</button>
        </div>
      </div>
    </template>
    <p v-else class="settings-empty-line" data-sp-test="image-empty">
      请先选择或添加一个角色分组；角色卡里没有联系人时，可以先用「添加角色桶」创建自定义分组。
    </p>

    <div class="settings-actions sp-save-row">
      <button type="button" class="settings-btn" data-sp-test="image-save" @click="saveAll">保存角色图片库</button>
    </div>
    <p class="settings-tip">
      三个桶写入 <code>modules.characterImages</code>（<code>chat</code> / <code>live</code> / <code>common</code>，通用库键为 <code>__common__</code>），注入开关写入
      <code>settings.characterImages</code>。改动先留在本页草稿里，点「保存」后写入角色卡；保存后刷新仍可读回。
      旧版角色变量 <code>phone_character_images</code> 不会自动迁移；这里只编辑角色卡自身的命名空间。
    </p>
  </section>
</template>

<style scoped>
.sp-images { display: flex; flex-direction: column; gap: 8px; }
.settings-card.sp-card {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.settings-notice.settings-notice--error {
  background: #fff7ed;
  border-color: #fed7aa;
  color: #9a3412;
}
.sp-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 0 4px;
  font-size: 11.5px;
  color: #475569;
}
.sp-inline {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  flex-wrap: wrap;
}
.sp-grow { flex: 1 1 170px; min-width: 0; }
.sp-inline-label {
  flex: 1 1 140px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 10.5px;
  color: #64748b;
}
.sp-select { width: 100%; padding: 6px 8px; font-size: 11px; }
.sp-group-list { display: flex; flex-wrap: wrap; gap: 5px; }
.sp-group-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  color: #475569;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
  font-family: inherit;
}
.sp-group-btn--active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
.sp-group-count {
  padding: 0 5px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 9.5px;
  font-weight: 700;
}
.sp-group-btn--active .sp-group-count { background: #dbe4ff; color: #4338ca; }
.sp-image-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.sp-image-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px;
  border: 1px solid #e6eaf3;
  border-radius: 12px;
  background: #fff;
  min-width: 0;
}
.sp-image-thumb {
  aspect-ratio: 1 / 1;
  border-radius: 9px;
  overflow: hidden;
  background: #eef2f8;
}
.sp-image-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.sp-image-name { padding: 4px 7px; font-size: 11px; min-width: 0; }
.sp-mini-btn {
  padding: 4px 9px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
  font-family: inherit;
}
.sp-danger-btn { color: #b91c1c; border-color: #fecaca; background: #fff7f7; }
.sp-danger-btn.sp-confirm { background: #dc2626; border-color: #dc2626; color: #fff; }
.sp-save-row { justify-content: flex-end; margin-top: 2px; }
</style>
