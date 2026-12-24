<script setup lang="ts">
/**
 * 设置 · 音乐库（可编辑）
 *
 * 曲目列表 `assets.music`（title / artist / url）：
 * - 添加：歌曲名称 + 歌手 + 音频链接表单（新版不联网搜索曲库）；
 * - 编辑：行内编辑表单（草稿 + 保存）；上移 / 下移排序；两步删除；
 * - 所有结构变更就地写 state 并 `scheduleSave()`，底部「保存音乐库」再次确认保存。
 */
import { computed, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import {
  addMusicEntry,
  moveMusic,
  readMusicEntries,
  removeMusicAt,
  updateMusicEntry,
} from '../library-editor';
import { asArray, asRecord, str } from '../state-read';

const revision = ref(0);
const notice = ref<string | null>(null);
const noticeIsError = ref(false);

const addTitle = ref('');
const addArtist = ref('');
const addUrl = ref('');

const editingIndex = ref<number | null>(null);
const editTitle = ref('');
const editArtist = ref('');
const editUrl = ref('');
const pendingRemove = ref<number | null>(null);

const music = computed(() => {
  void revision.value;
  return readMusicEntries(phoneStore.state);
});
const stateAvailable = computed(() => !!phoneStore.state && typeof phoneStore.state === 'object');

function bump(): void {
  revision.value += 1;
}

function setNotice(text: string | null, isError = false): void {
  notice.value = text;
  noticeIsError.value = isError;
}

function resetAddForm(): void {
  addTitle.value = '';
  addArtist.value = '';
  addUrl.value = '';
}

function addSong(): void {
  const result = addMusicEntry(phoneStore.state, {
    title: addTitle.value,
    artist: addArtist.value,
    url: addUrl.value,
  });
  if (!result.ok || !result.entry) {
    setNotice(result.error ?? '添加歌曲失败。', true);
    return;
  }
  bump();
  scheduleSave();
  resetAddForm();
  pendingRemove.value = null;
  setNotice(`已添加「${result.entry.title}」到音乐库。`);
}

function startEdit(index: number): void {
  const raw = asArray(asRecord(asRecord(phoneStore.state).assets).music)[index];
  const record = asRecord(raw);
  editingIndex.value = index;
  editTitle.value = str(record.title).trim() || '未命名曲目';
  editArtist.value = str(record.artist).trim();
  editUrl.value = str(record.url).trim();
  pendingRemove.value = null;
  setNotice(null);
}

function onRowClick(index: number): void {
  if (editingIndex.value === index) return;
  startEdit(index);
}

function cancelEdit(): void {
  editingIndex.value = null;
  setNotice(null);
}

/** 保存当前编辑中的曲目；返回是否已成功结束编辑（或没有改动）。 */
function commitEdit(): boolean {
  const index = editingIndex.value;
  if (index === null) return true;
  const result = updateMusicEntry(phoneStore.state, index, {
    title: editTitle.value,
    artist: editArtist.value,
    url: editUrl.value,
  });
  if (!result.ok) {
    setNotice(result.error ?? '保存曲目失败。', true);
    return false;
  }
  editingIndex.value = null;
  if (result.changed.length === 0) {
    setNotice('没有改动，无需保存。');
    return true;
  }
  bump();
  scheduleSave();
  setNotice(`已保存曲目「${result.entry?.title ?? ''}」的修改。`);
  return true;
}

function moveSong(index: number, delta: -1 | 1): void {
  const result = moveMusic(phoneStore.state, index, delta);
  if (!result.ok) {
    setNotice(result.error ?? '移动曲目失败。', true);
    return;
  }
  if (!result.moved) return;
  bump();
  scheduleSave();
  if (editingIndex.value !== null) {
    if (editingIndex.value === index) editingIndex.value = result.index;
    else if (editingIndex.value === result.index) editingIndex.value = index;
  }
  pendingRemove.value = null;
  setNotice(null);
}

function requestRemove(index: number): void {
  if (pendingRemove.value !== index) {
    pendingRemove.value = index;
    setNotice('再点一次「确认」以移除这首歌曲。');
    return;
  }
  const result = removeMusicAt(phoneStore.state, index);
  pendingRemove.value = null;
  if (!result.ok) {
    setNotice(result.error ?? '删除曲目失败。', true);
    return;
  }
  if (editingIndex.value === index) editingIndex.value = null;
  else if (editingIndex.value !== null && editingIndex.value > index) editingIndex.value -= 1;
  bump();
  scheduleSave();
  setNotice(`已删除曲目「${result.removed?.title ?? ''}」。`);
}

/**
 * 保存音乐库：正在编辑则先提交编辑；添加表单里有内容则先添加；否则仅确认保存当前 state。
 */
function saveMusic(): void {
  if (!phoneStore.state) {
    setNotice('还没有读取到角色卡状态，稍后再试。', true);
    return;
  }
  if (editingIndex.value !== null) {
    commitEdit();
    return;
  }
  if (addTitle.value.trim() !== '' || addUrl.value.trim() !== '') {
    addSong();
    return;
  }
  bump();
  scheduleSave();
  setNotice(`已保存音乐库（${music.value.length} 首）。`);
}
</script>

<template>
  <section class="settings-section settings-page" data-sp-test="settings-subpage" data-settings-page="music">
    <div
      v-if="notice"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ notice }}</div>

    <template v-if="stateAvailable">
      <div class="settings-detail-subtitle">音乐库（{{ music.length }} 首）</div>
      <div class="settings-info-note">
        新版不联网搜索曲库：请手动填写歌曲名称、歌手与音频链接；搜索 / 播放 / 一起听在「音乐」App 里操作。
      </div>

      <div class="settings-card settings-form" data-sp-test="music-add-form">
        <h4 class="settings-subhead">添加歌曲</h4>
        <label class="settings-field">
          <span class="settings-field-label">歌曲名称</span>
          <input v-model="addTitle" class="settings-input" type="text" placeholder="请输入歌曲名称" data-sp-test="music-title-input" aria-label="歌曲名称" />
        </label>
        <label class="settings-field">
          <span class="settings-field-label">歌手</span>
          <input v-model="addArtist" class="settings-input" type="text" placeholder="请输入歌手名称（可留空）" data-sp-test="music-artist-input" aria-label="歌手" />
        </label>
        <label class="settings-field">
          <span class="settings-field-label">音频链接</span>
          <input v-model="addUrl" class="settings-input" type="text" placeholder="https://.../song.mp3" data-sp-test="music-url-input" aria-label="音频链接" />
          <span class="settings-field-hint">支持 http/https、data:、blob: 或相对路径；不发起网络请求。</span>
        </label>
        <div class="settings-actions">
          <button type="button" class="settings-btn" data-sp-test="music-add" @click="addSong">添加歌曲</button>
        </div>
      </div>

      <p v-if="music.length === 0" class="settings-empty-line" data-sp-test="music-empty">
        音乐库还是空的，添加第一首歌吧。
      </p>
      <div v-else class="settings-music-list" data-sp-test="music-list">
        <div
          v-for="song in music"
          :key="song.index"
          class="settings-music-row"
          :class="{ 'settings-music-row--clickable': editingIndex !== song.index }"
          data-sp-test="music-row"
          :data-music-index="song.index"
          @click="onRowClick(song.index)"
        >
          <template v-if="editingIndex === song.index">
            <div class="settings-music-edit">
              <label class="settings-field">
                <span class="settings-field-label">歌曲名称</span>
                <input v-model="editTitle" class="settings-input" type="text" data-sp-test="music-edit-title" aria-label="编辑歌曲名称" />
              </label>
              <label class="settings-field">
                <span class="settings-field-label">歌手</span>
                <input v-model="editArtist" class="settings-input" type="text" data-sp-test="music-edit-artist" aria-label="编辑歌手" />
              </label>
              <label class="settings-field">
                <span class="settings-field-label">音频链接</span>
                <input v-model="editUrl" class="settings-input" type="text" data-sp-test="music-edit-url" aria-label="编辑音频链接" />
              </label>
              <div class="settings-actions">
                <button type="button" class="settings-btn settings-btn--sm settings-btn--ghost" data-sp-test="music-edit-cancel" @click.stop="cancelEdit">取消</button>
                <button type="button" class="settings-btn settings-btn--sm" data-sp-test="music-edit-save" @click.stop="commitEdit">保存修改</button>
              </div>
            </div>
          </template>
          <template v-else>
            <span class="settings-music-index">{{ song.index + 1 }}</span>
            <span class="settings-contact-main">
              <span class="settings-music-title">{{ song.title }}</span>
              <span class="settings-music-artist">{{ song.artist || '未知歌手' }}</span>
              <span class="settings-music-url" :title="song.url">{{ song.url }}</span>
            </span>
            <span class="settings-music-actions">
              <button
                type="button"
                class="settings-btn settings-btn--sm settings-btn--ghost"
                data-sp-test="music-move-up"
                :disabled="song.index === 0"
                title="上移"
                aria-label="上移"
                @click.stop="moveSong(song.index, -1)"
              >↑</button>
              <button
                type="button"
                class="settings-btn settings-btn--sm settings-btn--ghost"
                data-sp-test="music-move-down"
                :disabled="song.index === music.length - 1"
                title="下移"
                aria-label="下移"
                @click.stop="moveSong(song.index, 1)"
              >↓</button>
              <button type="button" class="settings-btn settings-btn--sm settings-btn--ghost" data-sp-test="music-edit" @click.stop="startEdit(song.index)">编辑</button>
              <button
                type="button"
                class="settings-btn settings-btn--sm"
                :class="pendingRemove === song.index ? 'settings-btn--danger' : 'settings-btn--ghost'"
                data-sp-test="music-remove"
                @click.stop="requestRemove(song.index)"
              >{{ pendingRemove === song.index ? '确认' : '删除' }}</button>
            </span>
          </template>
        </div>
      </div>

      <div class="settings-actions">
        <button type="button" class="settings-btn" data-sp-test="music-save" @click="saveMusic">保存音乐库</button>
      </div>
      <p class="settings-tip">
        新增 / 编辑 / 排序 / 删除会立即写入 <code>assets.music</code> 并保存；点「保存音乐库」可再次确认保存
        （若正在编辑或添加表单里有内容，会先提交）。
      </p>
    </template>

    <p v-else class="settings-empty-line" data-sp-test="music-state-empty">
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
.settings-info-note {
  padding: 9px 11px;
  border-radius: 11px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  font-size: 11px;
  line-height: 1.6;
  color: #9a3412;
}
.settings-form { display: flex; flex-direction: column; gap: 10px; }
.settings-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.settings-field-label { font-size: 10.5px; font-weight: 700; color: #64748b; }
.settings-field-hint { font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.settings-subhead { margin: 0; font-size: 11.5px; font-weight: 700; color: #475569; }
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
.settings-btn--sm { padding: 4px 9px; border-radius: 8px; font-size: 10.5px; line-height: 1.6; }
.settings-btn--danger { background: #ef4444; color: #fff; }
.settings-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.settings-music-list { display: flex; flex-direction: column; gap: 7px; }
.settings-music-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border: 1px solid #eef2f7;
  border-radius: 12px;
  background: #fff;
}
.settings-music-row--clickable { cursor: pointer; }
.settings-music-row--clickable:hover { border-color: #c7d2fe; background: #fafbff; }
.settings-music-index {
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #eef2ff;
  color: #4f6ef0;
  font-size: 10.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.settings-contact-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.settings-music-title { font-size: 12.5px; font-weight: 700; color: #0f172a; overflow-wrap: anywhere; }
.settings-music-artist { font-size: 10.5px; color: #64748b; }
.settings-music-url { font-size: 9.5px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.settings-music-actions { flex: 0 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 4px; max-width: 55%; }
.settings-music-edit { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 7px; }
</style>
