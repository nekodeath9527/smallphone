<script setup lang="ts">
import { computed, ref } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../../app/store';
import { PHONE_MODULE_META } from '../../../app/shell/module-meta';
import type { ModuleId } from '../../../shared/types';
import { SMALLPHONE_VERSION } from '../version';
import {
  buildContactRows,
  buildGroupRows,
  buildLibrary,
  buildUserFields,
} from '../view-model';

const toggles = computed<Record<string, boolean>>(
  () => phoneStore.state?.settings?.enabledModules ?? {},
);

const enabledCount = computed(
  () => PHONE_MODULE_META.filter(meta => toggles.value[meta.id] !== false).length,
);

const userLabel = computed(() => {
  const user = phoneStore.state?.profile.user;
  if (!user) return '未读取到用户数据';
  const nick = typeof user.nickname === 'string' ? user.nickname.trim() : '';
  const name = typeof user.name === 'string' ? user.name.trim() : '';
  return `当前用户：${nick || name || '我'}${user.font ? ' · 字体 ' + user.font : ''}`;
});

const stats = computed(() => {
  const state = phoneStore.state;
  const contacts = state?.profile.contacts.length ?? 0;
  const groups = state?.profile.groups.length ?? 0;
  return {
    profileRows: [
      { key: 'user', icon: '👤', tone: 'pink', title: '用户数据', sub: userLabel.value },
      { key: 'characters', icon: '👥', tone: 'orange', title: '角色数据', sub: `联系人 ${contacts} 个 · 群聊 ${groups} 个` },
      { key: 'library', icon: '🖼️', tone: 'yellow', title: '头像背景库', sub: `随机头像 ${state?.assets.randomAvatars.length ?? 0} 个 · 背景 ${state?.assets.backgrounds.length ?? 0} 张 · 字体 ${state?.assets.fonts.length ?? 0} 个` },
      { key: 'music', icon: '🎵', tone: 'green', title: '音乐库', sub: `共 ${state?.assets.music.length ?? 0} 首歌曲` },
      { key: 'stickers', icon: '😊', tone: 'cyan', title: '表情包库', sub: `共 ${state?.assets.stickers.length ?? 0} 个表情` },
    ],
  };
});

// ---- 可展开的设置项详情（旧版设置里这些行都能点进去看） ----
type DetailKey = 'user' | 'characters' | 'library' | 'music' | 'stickers';
const expanded = ref<DetailKey | null>(null);

function toggleDetail(key: string): void {
  const detailKey = key as DetailKey;
  expanded.value = expanded.value === detailKey ? null : detailKey;
}

const userFields = computed(() => buildUserFields(phoneStore.state));
const contactRows = computed(() => buildContactRows(phoneStore.state));
const groupRows = computed(() => buildGroupRows(phoneStore.state));
const library = computed(() => buildLibrary(phoneStore.state));

const AVATAR_TONES = ['#f78fa7', '#7da2f5', '#f6b56b', '#71cfa4', '#b39df5', '#66c2e6'];
function avatarTone(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length]!;
}
function initialOf(name: string): string {
  return Array.from(name.trim())[0] ?? '?';
}

function isEnabled(id: ModuleId): boolean {
  return toggles.value[id] !== false;
}

/** 修改 settings.enabledModules[id] 并 scheduleSave；首页立即响应。 */
function setEnabled(id: ModuleId, event: Event): void {
  const state = phoneStore.state;
  if (!state) return;
  const input = event.target as HTMLInputElement | null;
  const enabled = input?.checked ?? false;
  if (!state.settings || typeof state.settings !== 'object') {
    state.settings = { enabledModules: {} };
  }
  if (!state.settings.enabledModules || typeof state.settings.enabledModules !== 'object') {
    state.settings.enabledModules = {};
  }
  state.settings.enabledModules[id] = enabled;
  scheduleSave();
}
</script>

<template>
  <div class="settings-app sp-settings" data-sp-test="settings-app">
    <header class="old-header settings-header">
      <button
        type="button"
        class="header-back"
        data-sp-test="settings-home"
        aria-label="返回首页"
        title="返回首页"
        @click="goHome"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>
      </button>
      <h1 class="header-title">设置</h1>
      <span class="header-right" aria-hidden="true"></span>
    </header>

    <div class="settings-scroll">
      <section class="settings-section" aria-label="角色卡内置数据" data-sp-test="builtin-stats">
        <div class="settings-card">
          <template v-for="row in stats.profileRows" :key="row.key">
            <button
              type="button"
              class="settings-row settings-row--btn"
              :class="{ 'settings-row--expanded': expanded === row.key }"
              :data-stat-key="row.key"
              :data-sp-test="'settings-row-' + row.key"
              :aria-expanded="expanded === row.key"
              :aria-label="'查看' + row.title + '详情'"
              @click="toggleDetail(row.key)"
            >
              <span class="settings-row-icon" :class="'settings-row-icon--' + row.tone" aria-hidden="true">{{ row.icon }}</span>
              <span class="settings-row-text">
                <span class="settings-row-title">{{ row.title }}</span>
                <span class="settings-row-sub">{{ row.sub }}</span>
              </span>
              <span class="settings-row-chevron" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>
              </span>
            </button>

            <div v-if="expanded === row.key" class="settings-detail" :data-sp-test="'settings-detail-' + row.key">
              <!-- 用户数据 -->
              <template v-if="row.key === 'user'">
                <div v-for="field in userFields" :key="field.key" class="settings-kv" :data-field="field.key">
                  <span class="settings-kv-label">{{ field.label }}</span>
                  <span class="settings-kv-value">{{ field.value }}</span>
                </div>
              </template>

              <!-- 角色数据 -->
              <template v-else-if="row.key === 'characters'">
                <div class="settings-detail-subtitle">联系人（{{ contactRows.length }}）</div>
                <p v-if="contactRows.length === 0" class="settings-empty-line">角色卡里没有联系人信息。</p>
                <div v-for="contact in contactRows" :key="'c-' + contact.id + contact.nickname" class="settings-contact" data-sp-test="settings-contact">
                  <span class="settings-mini-avatar" :style="{ background: avatarTone(contact.nickname || contact.name) }">
                    <img v-if="contact.avatar" :src="contact.avatar" alt="" loading="lazy" draggable="false" />
                    <template v-else>{{ initialOf(contact.nickname || contact.name) }}</template>
                  </span>
                  <span class="settings-contact-main">
                    <span class="settings-contact-name">{{ contact.nickname || contact.name }}</span>
                    <span class="settings-contact-sub">{{ contact.name || '—' }}{{ contact.id ? ' · 内部ID ' + contact.id : '' }}</span>
                  </span>
                  <span class="settings-role" :title="'角色码 ' + contact.roleLabel">角色码 {{ contact.roleLabel }}</span>
                </div>

                <div class="settings-detail-subtitle">群聊（{{ groupRows.length }}）</div>
                <p v-if="groupRows.length === 0" class="settings-empty-line">角色卡里没有群聊信息。</p>
                <div v-for="group in groupRows" :key="'g-' + group.id + group.name" class="settings-contact" data-sp-test="settings-group">
                  <span class="settings-mini-avatar" :style="{ background: avatarTone(group.name) }">
                    <img v-if="group.avatar" :src="group.avatar" alt="" loading="lazy" draggable="false" />
                    <template v-else>{{ initialOf(group.name) }}</template>
                  </span>
                  <span class="settings-contact-main">
                    <span class="settings-contact-name">{{ group.name }}</span>
                    <span class="settings-contact-sub">{{ group.membersLabel }}</span>
                  </span>
                </div>
              </template>

              <!-- 头像背景库 + 字体 -->
              <template v-else-if="row.key === 'library'">
                <div class="settings-detail-subtitle">随机头像（{{ library.avatars.length }}）</div>
                <p v-if="library.avatars.length === 0" class="settings-empty-line">暂无随机头像。</p>
                <div v-else class="settings-thumb-grid">
                  <figure v-for="(item, index) in library.avatars" :key="'a-' + index + item.url" class="settings-thumb-figure" style="margin:0;min-width:0;">
                    <div class="settings-thumb"><img :src="item.url" :alt="item.label" :title="item.label + ' · ' + item.url" loading="lazy" draggable="false" /></div>
                  </figure>
                </div>

                <div class="settings-detail-subtitle">背景（{{ library.backgrounds.length }}）</div>
                <p v-if="library.backgrounds.length === 0" class="settings-empty-line">暂无背景。</p>
                <div v-else class="settings-thumb-grid">
                  <figure v-for="(item, index) in library.backgrounds" :key="'b-' + index + item.url" class="settings-thumb-figure" style="margin:0;min-width:0;">
                    <div class="settings-thumb"><img :src="item.url" :alt="item.label" :title="item.label + ' · ' + item.url" loading="lazy" draggable="false" /></div>
                  </figure>
                </div>

                <div class="settings-detail-subtitle">字体（{{ library.fonts.length }}）</div>
                <p v-if="library.fonts.length === 0" class="settings-empty-line">暂无字体。</p>
                <div v-for="(font, index) in library.fonts" :key="'f-' + index + font.name" class="settings-kv">
                  <span class="settings-kv-label">{{ index + 1 }}.</span>
                  <span class="settings-kv-value">{{ font.name }}<span v-if="phoneStore.state?.profile.user.font === font.name" style="margin-left:6px;color:#4f6ef0;font-size:10.5px;">（当前使用）</span></span>
                </div>
              </template>

              <!-- 音乐库 -->
              <template v-else-if="row.key === 'music'">
                <p v-if="library.music.length === 0" class="settings-empty-line">音乐库是空的。</p>
                <div v-for="(song, index) in library.music" :key="'m-' + index + song.title" class="settings-music-row" data-sp-test="settings-music-row">
                  <span class="settings-music-index">{{ index + 1 }}</span>
                  <span class="settings-contact-main">
                    <span class="settings-music-title">{{ song.title }}</span>
                    <span class="settings-music-artist">{{ song.artist || '未知歌手' }}</span>
                  </span>
                </div>
              </template>

              <!-- 表情包库 -->
              <template v-else-if="row.key === 'stickers'">
                <p v-if="library.stickers.length === 0" class="settings-empty-line">表情包库是空的。</p>
                <div v-else class="settings-sticker-grid">
                  <span
                    v-for="(sticker, index) in library.stickers"
                    :key="'s-' + index + sticker.name + sticker.url"
                    class="settings-sticker"
                    :title="sticker.name"
                    data-sp-test="settings-sticker"
                  >
                    <img :src="sticker.url" :alt="sticker.name" loading="lazy" draggable="false" />
                    <span class="settings-thumb-name">{{ sticker.name }}</span>
                  </span>
                </div>
              </template>
            </div>
          </template>
        </div>
        <p class="settings-tip">点上面几行可查看角色卡内置素材明细（只读，不在这里修改）；素材来自角色卡自带数据。</p>
      </section>

      <section class="settings-section" aria-label="模块开关">
        <h3 class="settings-section-title">模块开关 <small>已开启 {{ enabledCount }} / {{ PHONE_MODULE_META.length }}</small></h3>
        <div class="settings-card" data-sp-test="module-toggles" role="group" aria-label="模块开关列表">
          <label
            v-for="meta in PHONE_MODULE_META"
            :key="meta.id"
            class="settings-row settings-row--toggle sp-toggle-row"
            :data-module-id="meta.id"
          >
            <span class="settings-row-icon settings-row-icon--mini" :class="'settings-row-icon--tone-' + (meta.order % 5)" aria-hidden="true">{{ meta.icon }}</span>
            <span class="settings-row-text">
              <span class="settings-row-title">{{ meta.title }}</span>
              <span class="settings-row-sub">关闭后首页不再显示这个应用</span>
            </span>
            <span class="toggle-switch">
              <input
                type="checkbox"
                class="toggle-switch-input sp-toggle-input"
                :data-sp-test="'toggle-' + meta.id"
                :data-module-id="meta.id"
                :checked="isEnabled(meta.id)"
                :aria-label="'在首页显示' + meta.title"
                @change="setEnabled(meta.id, $event)"
              />
              <span class="toggle-switch-track" aria-hidden="true"><span class="toggle-switch-knob"></span></span>
            </span>
          </label>
        </div>
        <p class="settings-tip">关闭「设置」后，可在首页底部点「重新打开设置」返回本页。</p>
      </section>

      <footer class="settings-footer">
        <p class="sp-version" data-sp-test="version" :data-version="SMALLPHONE_VERSION">小手机 {{ SMALLPHONE_VERSION }}</p>
        <p class="settings-foot-note">
          只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。
        </p>
      </footer>
    </div>
  </div>
</template>
