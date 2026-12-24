<script setup lang="ts">
/**
 * 设置 · 表情包库（可编辑）
 *
 * - 通用表情包：`state.assets.stickers`；
 * - 角色表情包 / 私聊仅用该角色 / 注入开关：`state.settings.stickerLibrary`
 *   （`{ injectEnabled, charOnly, byCharacter }`，可选扩展字段，容错读写）。
 *
 * 所有编辑先改本页草稿，点「保存」时整体写入 state 并 `scheduleSave()`；
 * 刷新/重新进入本页会从 state 重新读取。
 */
import { computed, ref, watch } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { asArray, asRecord, nonEmpty, readProfile } from '../state-read';
import {
  addStickerTo,
  copyStickers,
  duplicateStickerNames,
  emptyStickerDraft,
  ensureCharacterStickers,
  mergeStickerBatch,
  readStickerDraft,
  removeStickerFrom,
  renameStickerIn,
  writeStickerDraft,
  type StickerDraft,
  type StickerItem,
} from '../sticker-editor';

interface Notice {
  text: string;
  error: boolean;
}

const draft = ref<StickerDraft>(emptyStickerDraft());
const notice = ref<Notice | null>(null);
const commonTab = ref<'common' | 'character'>('common');
const selectedChar = ref('');
const pendingDelete = ref<string | null>(null);

const addUrl = ref('');
const addName = ref('');
const batchText = ref('');
const batchMode = ref<'append' | 'replace'>('append');
const charAddUrl = ref('');
const charAddName = ref('');
const charBatchText = ref('');
const charBatchMode = ref<'append' | 'replace'>('append');

const stateAvailable = computed(() => Boolean(phoneStore.state));

/** 角色卡里的联系人名（顺序 = 角色卡顺序），用于角色表情包列表。 */
const contacts = computed<string[]>(() => {
  const profile = readProfile(phoneStore.state);
  const names: string[] = [];
  for (const raw of asArray(profile.contacts)) {
    const record = asRecord(raw);
    const name = nonEmpty(record.name) || nonEmpty(record.nickname);
    if (name !== '' && !names.includes(name)) names.push(name);
  }
  return names;
});

/** 联系人 + 旧数据里已经有表情包 / charOnly 记录的角色（防止孤儿桶丢数据）。 */
const characterNames = computed<string[]>(() => {
  const names: string[] = [...contacts.value];
  const extras = [
    ...Object.keys(draft.value.byCharacter),
    ...Object.keys(draft.value.charOnly),
  ];
  for (const name of extras) {
    const trimmed = name.trim();
    if (trimmed !== '' && !names.includes(trimmed)) names.push(trimmed);
  }
  return names;
});

const charItems = computed<StickerItem[]>(() => {
  const name = selectedChar.value;
  if (name === '') return [];
  return draft.value.byCharacter[name] ?? [];
});

const charOnlyActive = computed<boolean>(() => {
  const name = selectedChar.value;
  return name !== '' && draft.value.charOnly[name] === true;
});

const commonDuplicates = computed(() => duplicateStickerNames(draft.value.common));
const charDuplicates = computed(() => duplicateStickerNames(charItems.value));
const commonCount = computed(() => draft.value.common.length);
const characterStickerCount = computed(() =>
  Object.values(draft.value.byCharacter).reduce((total, items) => total + items.length, 0),
);
const totalCount = computed(() => commonCount.value + characterStickerCount.value);

const noticeText = computed(() => {
  if (!stateAvailable.value) return '还没有读取到角色卡状态，稍后再试。';
  return notice.value?.text ?? '';
});
const noticeIsError = computed(() => !stateAvailable.value || notice.value?.error === true);

function setNotice(text: string, error = false): void {
  notice.value = { text, error };
}

function ensureSelection(): void {
  const names = characterNames.value;
  if (selectedChar.value === '' || !names.includes(selectedChar.value)) {
    selectedChar.value = names[0] ?? '';
  }
}

function loadFromState(): void {
  draft.value = readStickerDraft(phoneStore.state);
  pendingDelete.value = null;
  ensureSelection();
}

function selectTab(tab: 'common' | 'character'): void {
  commonTab.value = tab;
  pendingDelete.value = null;
  if (tab === 'character') ensureSelection();
}

function selectChar(name: string): void {
  selectedChar.value = name;
  pendingDelete.value = null;
}

// ---------------------------------------------------------------------------
// 通用表情包
// ---------------------------------------------------------------------------

function addCommon(): void {
  const result = addStickerTo(draft.value.common, addUrl.value, addName.value);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  addUrl.value = '';
  addName.value = '';
  setNotice(`已添加通用表情包「${result.item!.name}」，记得点「保存」写入角色卡。`);
}

function onCommonNameChange(index: number, event: Event): void {
  const input = event.target as HTMLInputElement | null;
  const original = draft.value.common[index]?.name ?? '';
  const result = renameStickerIn(draft.value.common, index, input?.value ?? '');
  if (!result.ok) {
    if (input) input.value = original;
    setNotice(result.message, true);
    return;
  }
  setNotice(`已把通用表情包改名为「${result.name}」，记得点「保存」。`);
}

function removeCommon(index: number): void {
  const key = `common:${index}`;
  if (pendingDelete.value !== key) {
    pendingDelete.value = key;
    setNotice(`再点一次「确认删除」移除「${draft.value.common[index]?.name ?? '这个表情包'}」；尚未保存。`);
    return;
  }
  removeStickerFrom(draft.value.common, index);
  pendingDelete.value = null;
  setNotice('已删除通用表情包，记得点「保存」写入角色卡。');
}

function applyCommonBatch(): void {
  if (batchText.value.trim() === '') {
    setNotice('请先粘贴要批量导入的内容（每行：URL 名称）。', true);
    return;
  }
  const result = mergeStickerBatch(draft.value.common, batchText.value, batchMode.value);
  if (result.parsed === 0) {
    setNotice(`没有解析到有效的表情包（每行格式：URL 名称；已忽略 ${result.invalid} 行无效内容）。`, true);
    return;
  }
  if (!result.changed) {
    setNotice('没有新增：解析到的表情包都已存在。', true);
    return;
  }
  draft.value.common = result.items;
  batchText.value = '';
  const parts: string[] = [
    batchMode.value === 'replace' ? `已替换为 ${result.added} 个表情包` : `已追加 ${result.added} 个表情包`,
  ];
  if (result.skipped > 0) parts.push(`跳过 ${result.skipped} 个重名`);
  if (result.invalid > 0) parts.push(`忽略 ${result.invalid} 行无效内容`);
  setNotice(`${parts.join('，')}；记得点「保存」写入角色卡。`);
}

// ---------------------------------------------------------------------------
// 角色表情包
// ---------------------------------------------------------------------------

function addCharSticker(): void {
  const character = selectedChar.value;
  if (character === '') {
    setNotice('请先选择一个角色（角色卡里还没有联系人时无法添加角色表情包）。', true);
    return;
  }
  const list = ensureCharacterStickers(draft.value, character);
  const result = addStickerTo(list, charAddUrl.value, charAddName.value);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  charAddUrl.value = '';
  charAddName.value = '';
  setNotice(`已添加「${result.item!.name}」到「${character}」的表情包，记得点「保存」。`);
}

function onCharNameChange(index: number, event: Event): void {
  const input = event.target as HTMLInputElement | null;
  const list = charItems.value;
  const original = list[index]?.name ?? '';
  const result = renameStickerIn(list, index, input?.value ?? '');
  if (!result.ok) {
    if (input) input.value = original;
    setNotice(result.message, true);
    return;
  }
  setNotice(`已把「${selectedChar.value}」的表情包改名为「${result.name}」，记得点「保存」。`);
}

function removeCharSticker(index: number): void {
  const character = selectedChar.value;
  const key = `char:${character}:${index}`;
  if (pendingDelete.value !== key) {
    pendingDelete.value = key;
    setNotice(`再点一次「确认删除」移除「${charItems.value[index]?.name ?? '这个表情包'}」；尚未保存。`);
    return;
  }
  removeStickerFrom(charItems.value, index);
  pendingDelete.value = null;
  setNotice(`已从「${character}」删除表情包，记得点「保存」写入角色卡。`);
}

function applyCharBatch(): void {
  const character = selectedChar.value;
  if (character === '') {
    setNotice('请先选择一个角色。', true);
    return;
  }
  if (charBatchText.value.trim() === '') {
    setNotice('请先粘贴要批量导入的内容（每行：URL 名称）。', true);
    return;
  }
  const list = ensureCharacterStickers(draft.value, character);
  const result = mergeStickerBatch(list, charBatchText.value, charBatchMode.value);
  if (result.parsed === 0) {
    setNotice(`没有解析到有效的表情包（每行格式：URL 名称；已忽略 ${result.invalid} 行无效内容）。`, true);
    return;
  }
  if (!result.changed) {
    setNotice('没有新增：解析到的表情包都已存在。', true);
    return;
  }
  draft.value.byCharacter[character] = result.items;
  charBatchText.value = '';
  const parts: string[] = [
    charBatchMode.value === 'replace' ? `已替换为 ${result.added} 个表情包` : `已追加 ${result.added} 个表情包`,
  ];
  if (result.skipped > 0) parts.push(`跳过 ${result.skipped} 个重名`);
  if (result.invalid > 0) parts.push(`忽略 ${result.invalid} 行无效内容`);
  setNotice(`${parts.join('，')}；记得点「保存」写入角色卡。`);
}

function copyFromCommon(index: number): void {
  const character = selectedChar.value;
  if (character === '') {
    setNotice('请先选择一个角色，再从通用库复制。', true);
    return;
  }
  const source = draft.value.common[index];
  if (!source) return;
  const list = ensureCharacterStickers(draft.value, character);
  const result = copyStickers([source], list);
  if (result.added === 0) {
    setNotice(`「${source.name}」已在「${character}」的表情包里，未重复复制。`, true);
    return;
  }
  setNotice(`已从通用库复制「${source.name}」到「${character}」，记得点「保存」。`);
}

function copyAllFromCommon(): void {
  const character = selectedChar.value;
  if (character === '') {
    setNotice('请先选择一个角色，再从通用库复制。', true);
    return;
  }
  if (draft.value.common.length === 0) {
    setNotice('通用表情包还是空的，没有可复制的内容。', true);
    return;
  }
  const list = ensureCharacterStickers(draft.value, character);
  const result = copyStickers(draft.value.common, list);
  if (result.added === 0) {
    setNotice(`「${character}」已包含通用库的全部表情包，未重复复制。`, true);
    return;
  }
  setNotice(
    `已从通用库复制 ${result.added} 个表情包到「${character}」`
      + (result.skipped > 0 ? `（跳过 ${result.skipped} 个重名）` : '')
      + '；记得点「保存」。',
  );
}

// ---------------------------------------------------------------------------
// 开关 / 保存
// ---------------------------------------------------------------------------

function onInjectChange(event: Event): void {
  const input = event.target as HTMLInputElement | null;
  draft.value.injectEnabled = input?.checked === true;
  setNotice('已修改「注入提示词」开关，记得点「保存」写入角色卡。');
}

function onCharOnlyChange(event: Event): void {
  const character = selectedChar.value;
  if (character === '') return;
  const input = event.target as HTMLInputElement | null;
  draft.value.charOnly[character] = input?.checked === true;
  setNotice(`已修改「${character}」的「私聊仅用该角色表情包」开关，记得点「保存」。`);
}

function saveAll(): void {
  if (!phoneStore.state) {
    setNotice('还没有读取到角色卡状态，稍后再试。', true);
    return;
  }
  const result = writeStickerDraft(phoneStore.state, draft.value);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  if (result.changed) scheduleSave();
  setNotice(result.message, false);
  draft.value = readStickerDraft(phoneStore.state);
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
</script>

<template>
  <section class="settings-section sp-stickers" data-sp-test="settings-subpage" data-settings-page="stickers">
    <div
      v-if="noticeText"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ noticeText }}</div>

    <div class="settings-detail-subtitle">
      表情包库（通用 {{ commonCount }} 个 · 角色库 {{ characterStickerCount }} 个 · 共 {{ totalCount }} 个）
    </div>
    <div class="settings-tabs" role="tablist" aria-label="表情包库页签">
      <button
        type="button"
        role="tab"
        class="settings-tab"
        :class="{ 'settings-tab--active': commonTab === 'common' }"
        :aria-selected="commonTab === 'common'"
        data-sp-test="sticker-tab-common"
        @click="selectTab('common')"
      >通用表情包</button>
      <button
        type="button"
        role="tab"
        class="settings-tab"
        :class="{ 'settings-tab--active': commonTab === 'character' }"
        :aria-selected="commonTab === 'character'"
        data-sp-test="sticker-tab-character"
        @click="selectTab('character')"
      >角色表情包</button>
    </div>

    <div class="settings-card sp-card">
      <label class="settings-toggle-line">
        <input
          type="checkbox"
          :checked="draft.injectEnabled"
          data-sp-test="sticker-inject-enabled"
          aria-label="注入提示词"
          @change="onInjectChange"
        />
        <span>注入提示词（旧版开关，仅保存到角色卡）</span>
      </label>
      <p class="settings-field-hint">
        保存后写入 <code>settings.stickerLibrary.injectEnabled</code>；新版是否把表情包提示词注入 AI 由主程序的提示词侧决定，这里只忠实保存这个开关。
      </p>
    </div>

    <!-- ============================== 通用 ============================== -->
    <template v-if="commonTab === 'common'">
      <div class="settings-detail-subtitle">通用表情包（{{ commonCount }}）</div>
      <p v-if="commonDuplicates.length > 0" class="settings-warn" data-sp-test="sticker-duplicate-warning">
        ⚠️ 发现重名表情包：{{ commonDuplicates.join('、') }}
      </p>
      <p v-if="commonCount === 0" class="settings-empty-line" data-sp-test="sticker-empty">
        通用表情包库是空的。可以在下面添加一个，或批量导入。
      </p>
      <div v-else class="sp-sticker-grid" data-sp-test="stickers-grid">
        <div
          v-for="(sticker, index) in draft.common"
          :key="'common-' + index"
          class="sp-sticker-card"
          data-sp-test="sticker-item"
          :data-index="index"
          :data-name="sticker.name"
        >
          <div class="sp-sticker-thumb">
            <img :src="sticker.url" :alt="sticker.name" loading="lazy" draggable="false" />
          </div>
          <input
            class="settings-input sp-sticker-name"
            type="text"
            :value="sticker.name"
            :aria-label="'通用表情包名称 ' + (index + 1)"
            data-sp-test="sticker-name-input"
            :data-index="index"
            @change="onCommonNameChange(index, $event)"
          />
          <button
            type="button"
            class="sp-mini-btn sp-danger-btn"
            :class="{ 'sp-confirm': pendingDelete === 'common:' + index }"
            data-sp-test="stickers-remove"
            :data-index="index"
            @click="removeCommon(index)"
          >{{ pendingDelete === 'common:' + index ? '确认删除？' : '删除' }}</button>
        </div>
      </div>

      <div class="settings-card sp-card">
        <div class="settings-detail-subtitle">添加通用表情包</div>
        <label class="settings-field">
          <span class="settings-field-label">图片 URL</span>
          <input
            v-model="addUrl"
            class="settings-input"
            type="text"
            placeholder="https://…/表情.gif"
            data-sp-test="stickers-add-url"
            aria-label="通用表情包图片 URL"
          />
        </label>
        <label class="settings-field">
          <span class="settings-field-label">名称</span>
          <input
            v-model="addName"
            class="settings-input"
            type="text"
            placeholder="例如 小猫撒花（同名会被拦截）"
            data-sp-test="stickers-add-name"
            aria-label="通用表情包名称"
            @keydown.enter="addCommon"
          />
        </label>
        <div class="settings-actions">
          <button type="button" class="settings-btn" data-sp-test="stickers-add" @click="addCommon">添加</button>
        </div>
      </div>

      <div class="settings-card sp-card">
        <div class="settings-detail-subtitle">批量添加</div>
        <p class="settings-field-hint">
          每行一条：<code>URL 名称</code>（名称可含空格；缺省名称记为「未命名表情包」）。重名会被跳过并提示。
        </p>
        <textarea
          v-model="batchText"
          class="settings-input settings-textarea"
          rows="4"
          spellcheck="false"
          placeholder="https://example.test/a.gif 开心&#10;https://example.test/b.gif 难过"
          data-sp-test="stickers-batch-text"
          aria-label="批量表情包文本"
        ></textarea>
        <div class="sp-inline">
          <label class="sp-inline-label">导入方式
            <select
              v-model="batchMode"
              class="settings-input sp-select"
              data-sp-test="sticker-batch-mode"
              aria-label="通用表情包批量导入方式"
            >
              <option value="append">追加（保留现有，跳过重名）</option>
              <option value="replace">替换（清空现有）</option>
            </select>
          </label>
          <button type="button" class="settings-btn" data-sp-test="stickers-batch-apply" @click="applyCommonBatch">批量导入</button>
        </div>
      </div>
    </template>

    <!-- ============================== 角色 ============================== -->
    <template v-else>
      <p v-if="characterNames.length === 0" class="settings-empty-line" data-sp-test="sticker-char-empty">
        角色卡里还没有联系人；添加联系人后即可为角色管理专属表情包。
      </p>
      <div v-else class="sp-char-tabs" role="tablist" aria-label="角色表情包列表">
        <button
          v-for="name in characterNames"
          :key="name"
          type="button"
          role="tab"
          class="sp-char-tab"
          :class="{ 'sp-char-tab--active': selectedChar === name }"
          :aria-selected="selectedChar === name"
          data-sp-test="sticker-char-tab"
          :data-character="name"
          @click="selectChar(name)"
        >{{ name }} <span class="sp-char-count">{{ (draft.byCharacter[name] ?? []).length }}</span></button>
      </div>

      <template v-if="selectedChar !== ''">
        <div class="settings-card sp-card">
          <label class="settings-toggle-line">
            <input
              type="checkbox"
              :checked="charOnlyActive"
              data-sp-test="sticker-char-only"
              :data-character="selectedChar"
              aria-label="私聊仅使用该角色表情包"
              @change="onCharOnlyChange"
            />
            <span>私聊仅使用「{{ selectedChar }}」的表情包（charOnly）</span>
          </label>
          <p class="settings-field-hint">
            保存后写入 <code>settings.stickerLibrary.charOnly.{{ selectedChar }}</code>；旧版在私聊里只挑该角色的表情包，新版是否消费该开关由主程序决定。
          </p>
        </div>

        <div class="settings-detail-subtitle">「{{ selectedChar }}」的表情包（{{ charItems.length }}）</div>
        <p v-if="charDuplicates.length > 0" class="settings-warn" data-sp-test="sticker-duplicate-warning">
          ⚠️ 发现重名表情包：{{ charDuplicates.join('、') }}
        </p>
        <p v-if="charItems.length === 0" class="settings-empty-line" data-sp-test="sticker-char-empty">
          「{{ selectedChar }}」还没有专属表情包。可以手动添加、批量导入，或从通用库复制。
        </p>
        <div v-else class="sp-sticker-grid">
          <div
            v-for="(sticker, index) in charItems"
            :key="'char-' + selectedChar + '-' + index"
            class="sp-sticker-card"
            data-sp-test="sticker-char-item"
            :data-index="index"
            :data-name="sticker.name"
          >
            <div class="sp-sticker-thumb">
              <img :src="sticker.url" :alt="sticker.name" loading="lazy" draggable="false" />
            </div>
            <input
              class="settings-input sp-sticker-name"
              type="text"
              :value="sticker.name"
              :aria-label="'角色表情包名称 ' + (index + 1)"
              data-sp-test="sticker-char-name-input"
              :data-index="index"
              @change="onCharNameChange(index, $event)"
            />
            <button
              type="button"
              class="sp-mini-btn sp-danger-btn"
              :class="{ 'sp-confirm': pendingDelete === 'char:' + selectedChar + ':' + index }"
              data-sp-test="sticker-char-remove"
              :data-index="index"
              @click="removeCharSticker(index)"
            >{{ pendingDelete === 'char:' + selectedChar + ':' + index ? '确认删除？' : '删除' }}</button>
          </div>
        </div>

        <div class="settings-card sp-card">
          <div class="settings-detail-subtitle">添加「{{ selectedChar }}」的表情包</div>
          <label class="settings-field">
            <span class="settings-field-label">图片 URL</span>
            <input
              v-model="charAddUrl"
              class="settings-input"
              type="text"
              placeholder="https://…/表情.gif"
              data-sp-test="sticker-char-add-url"
              aria-label="角色表情包图片 URL"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">名称</span>
            <input
              v-model="charAddName"
              class="settings-input"
              type="text"
              placeholder="例如 小猫歪头（同名会被拦截）"
              data-sp-test="sticker-char-add-name"
              aria-label="角色表情包名称"
              @keydown.enter="addCharSticker"
            />
          </label>
          <div class="settings-actions">
            <button type="button" class="settings-btn" data-sp-test="sticker-char-add" @click="addCharSticker">添加</button>
          </div>
        </div>

        <div class="settings-card sp-card">
          <div class="settings-detail-subtitle">批量添加「{{ selectedChar }}」的表情包</div>
          <p class="settings-field-hint">每行一条：<code>URL 名称</code>；重名会被跳过并提示。</p>
          <textarea
            v-model="charBatchText"
            class="settings-input settings-textarea"
            rows="3"
            spellcheck="false"
            placeholder="https://example.test/c1.gif 开心&#10;https://example.test/c2.gif 难过"
            data-sp-test="sticker-char-batch-text"
            aria-label="角色表情包批量文本"
          ></textarea>
          <div class="sp-inline">
            <label class="sp-inline-label">导入方式
              <select
                v-model="charBatchMode"
                class="settings-input sp-select"
                data-sp-test="sticker-char-batch-mode"
                aria-label="角色表情包批量导入方式"
              >
                <option value="append">追加（保留现有，跳过重名）</option>
                <option value="replace">替换（清空现有）</option>
              </select>
            </label>
            <button type="button" class="settings-btn" data-sp-test="sticker-char-batch-apply" @click="applyCharBatch">批量导入</button>
          </div>
        </div>
      </template>

      <div v-if="commonCount > 0" class="settings-card sp-card">
        <div class="settings-detail-subtitle">从通用库复制</div>
        <p v-if="selectedChar === ''" class="settings-field-hint">先在上方选择一个角色，再复制。</p>
        <p v-else class="settings-field-hint">点下面的按钮把通用表情包复制到「{{ selectedChar }}」；同名会跳过。</p>
        <div class="sp-copy-list">
          <button
            v-for="(sticker, index) in draft.common"
            :key="'copy-' + index"
            type="button"
            class="sp-copy-btn"
            :disabled="selectedChar === ''"
            data-sp-test="sticker-char-copy"
            :data-index="index"
            @click="copyFromCommon(index)"
          >复制「{{ sticker.name }}」</button>
        </div>
        <div class="settings-actions">
          <button
            type="button"
            class="settings-btn settings-btn--ghost"
            :disabled="selectedChar === ''"
            data-sp-test="sticker-char-copy-all"
            @click="copyAllFromCommon"
          >复制全部通用表情包</button>
        </div>
      </div>
    </template>

    <div class="settings-actions sp-save-row">
      <button type="button" class="settings-btn" data-sp-test="stickers-save" @click="saveAll">保存表情包设置</button>
    </div>
    <p class="settings-tip">
      通用表情包写入 <code>assets.stickers</code>；角色表情包 / charOnly / 注入开关写入 <code>settings.stickerLibrary</code>。
      改动先留在本页草稿里，点「保存」后才写入角色卡；保存后刷新仍可读回。
    </p>
  </section>
</template>

<style scoped>
.sp-stickers { display: flex; flex-direction: column; gap: 8px; }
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
.sp-sticker-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.sp-sticker-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px;
  border: 1px solid #e6eaf3;
  border-radius: 12px;
  background: #fff;
  min-width: 0;
}
.sp-sticker-thumb {
  aspect-ratio: 1 / 1;
  border-radius: 9px;
  overflow: hidden;
  background: #eef2f8;
}
.sp-sticker-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.sp-sticker-name {
  padding: 4px 7px;
  font-size: 11px;
  min-width: 0;
}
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
.sp-inline {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  flex-wrap: wrap;
}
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
.sp-char-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.sp-char-tab {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 9px;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  background: #fff;
  color: #475569;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
  font-family: inherit;
}
.sp-char-tab--active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
.sp-char-count {
  padding: 0 5px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 9.5px;
  font-weight: 700;
}
.sp-char-tab--active .sp-char-count { background: #dbe4ff; color: #4338ca; }
.sp-copy-list { display: flex; flex-wrap: wrap; gap: 5px; }
.sp-copy-btn {
  padding: 4px 8px;
  border: 1px dashed #c7d2fe;
  border-radius: 8px;
  background: #f5f7ff;
  color: #4f46e5;
  font-size: 10.5px;
  cursor: pointer;
  font-family: inherit;
}
.sp-copy-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.sp-save-row { justify-content: flex-end; margin-top: 2px; }
</style>
