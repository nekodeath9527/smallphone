<script setup lang="ts">
/**
 * 小手机 2 · 设置页
 *
 * 旧版是「菜单（15 项）→ 子页」两层结构；这里照同样结构重做：
 * - 可编辑（本机）：用户数据、聊天气泡、其他设置、模块开关；
 * - 只读展示角色卡内置数据：角色数据、头像背景库、音乐库、表情包库、角色图片库、地图数据；
 * - 诚实说明页（新版不调外部 API / 不写世界书）：API 配置、绘图配置、预设配置、世界书管理、自动回复；
 * - 入口：插入世界书提示词（跳到「提示词」模块）。
 */
import { computed, ref } from 'vue';
import { goHome, openModule, phoneStore, scheduleSave } from '../../../app/store';
import { PHONE_MODULE_META } from '../../../app/shell/module-meta';
import type { ModuleId } from '../../../shared/types';
import { resolvePhoneUserDisplayName } from '../../../shared/user-name';
import { SMALLPHONE_VERSION } from '../version';
import { buildContactRows, buildGroupRows, buildLibrary } from '../view-model';
import {
  SETTINGS_PAGES,
  findSettingsPage,
  groupSettingsPages,
  type SettingsPageId,
  type SettingsPageMeta,
} from '../menu';
import {
  USER_BG_FIELDS,
  USER_BIO_FIELD,
  USER_TEXT_FIELDS,
  applyUserPatch,
  buildUserDraft,
  hasFont,
  type UserDraft,
  type UserEditableKey,
} from '../user-model';
import {
  checkCssBalance,
  clearChatCss,
  previewScopedCss,
  readChatCss,
  writeChatCss,
  type ChatCssSettings,
} from '../chat-css-model';
import {
  CHARACTER_IMAGE_TABS,
  buildCharacterImageLibrary,
  countImages,
  type CharacterImageTab,
} from '../character-images';
import { buildMapView, iconGlyph } from '../map-model';
import {
  NO_EXTERNAL_API_NOTE,
  NO_WORLDBOOK_NOTE,
  buildApiInfoView,
  buildAutoReplyInfoView,
  buildImageGenInfoView,
  buildPresetInfoView,
  buildWorldbookInfoView,
  type InfoRow,
} from '../info-model';

// ---------------------------------------------------------------------------
// 菜单 / 子页导航
// ---------------------------------------------------------------------------

const page = ref<SettingsPageId | null>(null);
const currentPage = computed<SettingsPageMeta | null>(() => (page.value ? findSettingsPage(page.value) : null));
const menuGroups = computed(() => groupSettingsPages());
const notice = ref<string | null>(null);

function clearNotice(): void {
  notice.value = null;
}

function openPage(id: SettingsPageId): void {
  clearNotice();
  if (id === 'prompts-insert') {
    // 真正的编辑在「提示词」模块（只读复制 + 自定义 / 恢复默认），这里不重复实现。
    openModule('prompts');
    return;
  }
  page.value = id;
  if (id === 'user') initUserDraft();
  if (id === 'chat-css') initCssDraft();
  if (id === 'other') initCardPrefs();
  if (id === 'character-images') flushCharacterImages();
}

function backToMenu(): void {
  clearNotice();
  page.value = null;
}

// ---------------------------------------------------------------------------
// 用户数据（可编辑，写 profile.user）
// ---------------------------------------------------------------------------

const userDraft = ref<UserDraft | null>(null);

function initUserDraft(): void {
  userDraft.value = buildUserDraft(phoneStore.state);
}

const userFonts = computed(() => userDraft.value?.fonts ?? []);

function saveUser(): void {
  const draft = userDraft.value;
  if (!draft) return;
  const result = applyUserPatch(phoneStore.state, draft.values);
  if (!result.ok) {
    notice.value = '还没有读取到角色卡状态，稍后再试。';
    return;
  }
  if (result.changed.length === 0) {
    notice.value = '没有改动，无需保存。';
    return;
  }
  scheduleSave();
  notice.value = `已保存 ${result.changed.length} 项（角色卡）。`;
  initUserDraft();
}

function resetUserDraft(): void {
  initUserDraft();
  notice.value = null;
}

function isFont(name: string): boolean {
  return hasFont(userDraft.value ?? { values: {} as UserDraft['values'], fonts: [], fontsEmpty: true }, name);
}

// ---------------------------------------------------------------------------
// 角色数据 / 素材库（只读）
// ---------------------------------------------------------------------------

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

const currentStateLabel = computed(() => {
  const user = phoneStore.state?.profile.user;
  if (!user) return '未读取到用户数据';
  return `当前用户：${resolvePhoneUserDisplayName(user)}${user.font ? ' · 字体 ' + user.font : ''}`;
});

// 角色图片库
const imageTab = ref<CharacterImageTab>('chat');
const characterImages = computed(() => buildCharacterImageLibrary(phoneStore.state));
const imageEntries = computed(() => {
  const view = characterImages.value;
  if (imageTab.value === 'live') return view.live;
  if (imageTab.value === 'common') return view.common;
  return view.chat;
});
function flushCharacterImages(): void {
  // 只是确保切换页签时有响应式依赖（无需操作）。
  void characterImages.value.total;
}

// 地图数据
const mapView = computed(() => buildMapView(phoneStore.state));

// ---------------------------------------------------------------------------
// 诚实说明页（不调外部 API / 不写世界书）
// ---------------------------------------------------------------------------

const infoRows = computed<InfoRow[]>(() => {
  const state = phoneStore.state;
  if (page.value === 'api') return buildApiInfoView(state).rows;
  if (page.value === 'imagegen') return buildImageGenInfoView(state).rows;
  if (page.value === 'preset') return buildPresetInfoView(state).rows;
  if (page.value === 'worldbook') return buildWorldbookInfoView(state).rows;
  if (page.value === 'auto-reply') return buildAutoReplyInfoView(state).rows;
  return [];
});

const autoReplyRecent = computed(() => buildAutoReplyInfoView(phoneStore.state).recent);

// ---------------------------------------------------------------------------
// 聊天气泡（可编辑，写 localStorage `phone_chat_custom_css`）
// ---------------------------------------------------------------------------

const cssDraft = ref<ChatCssSettings>({ enabled: true, cssText: '' });
const cssSaved = ref(true);

function initCssDraft(): void {
  cssDraft.value = readChatCss();
  cssSaved.value = true;
}

const cssWarnings = computed(() => checkCssBalance(cssDraft.value.cssText).warnings);
const cssScopedPreview = computed(() => previewScopedCss(cssDraft.value.cssText));

function saveCss(): void {
  const saved = writeChatCss(cssDraft.value);
  cssSaved.value = saved;
  notice.value = saved
    ? '已保存到本机并立即生效（仅这个浏览器生效，换浏览器需要重新设置）。'
    : '浏览器存储不可用，本次只在当前页面生效。';
}

function clearCssText(): void {
  cssDraft.value = { enabled: cssDraft.value.enabled, cssText: '' };
  cssSaved.value = false;
}

function onCssEdit(): void {
  cssSaved.value = false;
}

// ---------------------------------------------------------------------------
// 其他设置：正文卡片默认展开（沿用旧版 localStorage 键 `ab-phone-v4-expand`）
// ---------------------------------------------------------------------------

const CARD_PREF_KEY = 'ab-phone-v4-expand';
const CARD_PREF_OPTIONS: ReadonlyArray<{ key: string; label: string }> = [
  { key: 'batchPrivate', label: '追加私聊' },
  { key: 'batchGroup', label: '追加群聊' },
  { key: 'forum', label: '论坛' },
  { key: 'forumPost', label: '独立帖子' },
  { key: 'dynamic', label: '动态列表' },
  { key: 'dyn', label: '单条动态' },
  { key: 'dcm', label: '独立评论' },
  { key: 'dynamicHome', label: '个人主页' },
  { key: 'liveList', label: '直播广场' },
  { key: 'live', label: '独立直播间' },
  { key: 'diary', label: '日记' },
  { key: 'email', label: '邮箱' },
  { key: 'calendar', label: '日历' },
  { key: 'browser', label: '搜索' },
  { key: 'call', label: '通话' },
  { key: 'add', label: '好友申请' },
  { key: 'listenTogether', label: '一起听' },
  { key: 'status', label: '私聊状态' },
];

const cardPrefs = ref<Record<string, boolean>>({});

function prefsStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function initCardPrefs(): void {
  const storage = prefsStorage();
  let parsed: Record<string, unknown> = {};
  try {
    const raw = storage?.getItem(CARD_PREF_KEY);
    if (typeof raw === 'string' && raw.trim() !== '') {
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === 'object' && !Array.isArray(value)) parsed = value as Record<string, unknown>;
    }
  } catch {
    parsed = {};
  }
  const next: Record<string, boolean> = {};
  for (const option of CARD_PREF_OPTIONS) next[option.key] = parsed[option.key] === true;
  cardPrefs.value = next;
}

function setCardPref(key: string, event: Event): void {
  const target = event.target as HTMLInputElement | null;
  const checked = target?.checked === true;
  cardPrefs.value = { ...cardPrefs.value, [key]: checked };
  // 只存展开（true）的项，和旧版 `{type: true}` 的写法一致，也避免 localStorage 里堆一堆 false。
  const stored: Record<string, boolean> = {};
  for (const option of CARD_PREF_OPTIONS) {
    if (cardPrefs.value[option.key] === true) stored[option.key] = true;
  }
  try {
    prefsStorage()?.setItem(CARD_PREF_KEY, JSON.stringify(stored));
  } catch {
    // 存储不可用时只在本页生效。
  }
}

/** 旧版「显示设置」里新版对应行为（如实展示，不做假开关）。 */
const displayFacts: ReadonlyArray<{ label: string; value: string; hint: string }> = [
  { label: '打开手机', value: '右下角悬浮按钮 / 酒馆里点开', hint: '旧版的「初始化时显示手机」与 7 个酒馆按钮在新版没有一一对应；新版只有一个悬浮按钮' },
  { label: '显示方式', value: '悬浮按钮 + 手机壳', hint: '点手机右上角 × 或按 Esc 关闭；再点悬浮按钮打开' },
  { label: '拖动位置', value: '记住最后位置', hint: '拖动按钮记忆保存在浏览器 localStorage（旧键 phone_drag_position 会自动迁移）' },
  { label: '历史楼层读取', value: '最近 30 条 assistant 楼层', hint: '新版启动/切聊天时回扫最近 30 条；需要更多可在「消息管理 → 统一旧消息 → 不限范围」手动扫' },
  { label: '追加到最后楼层', value: '不写酒馆楼层', hint: '新版从不修改酒馆正文；手机内容块由 AI 自己写，插件只读' },
  { label: '日期/时间变量', value: '使用本机时间', hint: '新版不做旧版的「跳转时间」弹层（旧版那个会写 system 消息）' },
];

// ---------------------------------------------------------------------------
// 模块开关（既有能力，保留）
// ---------------------------------------------------------------------------

const toggles = computed<Record<string, boolean>>(
  () => phoneStore.state?.settings?.enabledModules ?? {},
);

const enabledCount = computed(
  () => PHONE_MODULE_META.filter(meta => toggles.value[meta.id] !== false).length,
);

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
        :data-sp-test="page ? 'settings-back' : 'settings-home'"
        :aria-label="page ? '返回设置菜单' : '返回首页'"
        :title="page ? '返回设置菜单' : '返回首页'"
        @click="page ? backToMenu() : goHome()"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>
      </button>
      <h1 class="header-title" data-sp-test="settings-title">{{ currentPage ? currentPage.title : '设置' }}</h1>
      <span class="header-right" aria-hidden="true"></span>
    </header>

    <div class="settings-scroll">
      <!-- ============================== 菜单 ============================== -->
      <template v-if="page === null">
        <section class="settings-section" aria-label="设置菜单" data-sp-test="builtin-stats">
          <template v-for="group in menuGroups" :key="group.id">
            <h3 class="settings-section-title">{{ group.title }}</h3>
            <div class="settings-card">
              <button
                v-for="item in group.pages"
                :key="item.id"
                type="button"
                class="settings-row settings-row--btn settings-menu-row"
                :data-sp-test="'settings-row-' + item.id"
                :data-settings-page="item.id"
                :aria-label="'打开' + item.title"
                @click="openPage(item.id)"
              >
                <span class="settings-row-icon" :class="'settings-row-icon--' + item.tone" aria-hidden="true">{{ item.icon }}</span>
                <span class="settings-row-text">
                  <span class="settings-row-title">{{ item.title }}</span>
                  <span class="settings-row-sub">{{ item.badge }}</span>
                </span>
                <span class="settings-badge" :data-kind="item.kind">{{ item.badge }}</span>
                <span class="settings-row-chevron" aria-hidden="true">›</span>
              </button>
            </div>
          </template>
          <p class="settings-tip">点各项可进入子页。可编辑项会写回角色卡（或沿用旧版本地存储）；只读项展示角色卡里的真实数据。</p>
        </section>

        <footer class="settings-footer">
          <p class="sp-version" data-sp-test="version" :data-version="SMALLPHONE_VERSION">小手机 {{ SMALLPHONE_VERSION }}</p>
          <p class="settings-foot-note">
            只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。
          </p>
        </footer>
      </template>

      <!-- ============================== 子页 ============================== -->
      <template v-else>
        <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>

        <!-- 用户数据（可编辑） -->
        <section v-if="page === 'user' && userDraft" class="settings-section" data-sp-test="settings-subpage" data-settings-page="user">
          <div class="settings-card settings-form">
            <label v-for="field in USER_TEXT_FIELDS" :key="field.key" class="settings-field">
              <span class="settings-field-label">{{ field.label }}</span>
              <input
                v-model="userDraft.values[field.key as UserEditableKey]"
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
                v-model="userDraft.values.bio"
                class="settings-input settings-textarea"
                rows="2"
                :placeholder="USER_BIO_FIELD.placeholder"
                data-sp-test="user-field-bio"
                aria-label="个人简介"
              ></textarea>
            </label>
            <label v-for="field in USER_BG_FIELDS" :key="field.key" class="settings-field">
              <span class="settings-field-label">{{ field.label }}</span>
              <input
                v-model="userDraft.values[field.key as UserEditableKey]"
                class="settings-input"
                type="text"
                :placeholder="'图片链接（可留空）'"
                :data-sp-test="'user-field-' + field.key"
                :aria-label="field.label"
              />
              <span class="settings-field-hint">{{ field.hint }}</span>
            </label>
            <label class="settings-field">
              <span class="settings-field-label">手机字体</span>
              <select v-model="userDraft.values.font" class="settings-input" data-sp-test="user-field-font" aria-label="手机字体">
                <option value="">默认字体</option>
                <option v-for="font in userFonts" :key="font.name" :value="font.name">{{ font.name }}</option>
              </select>
              <span class="settings-field-hint">字体来自角色卡里的内置字体列表；当前：{{ isFont(userDraft.values.font) ? userDraft.values.font : '默认字体' }}</span>
            </label>
          </div>
          <div class="settings-actions">
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="user-reset" @click="resetUserDraft">重置</button>
            <button type="button" class="settings-btn" data-sp-test="user-save" @click="saveUser">保存</button>
          </div>
          <p class="settings-tip">修改会写回当前角色卡的 <code>profile.user</code> 并保存；头像 / 角色码不在此页修改。</p>
        </section>

        <!-- 角色数据（只读） -->
        <section v-else-if="page === 'characters'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="characters">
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
          <p class="settings-tip">只读：联系人 / 群聊来自角色卡。要添加新朋友，请到「消息 → 新朋友 → 加好友」。</p>
        </section>

        <!-- 头像背景库 / 音乐库 / 表情包库（只读） -->
        <section v-else-if="page === 'avatars'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="avatars">
          <div class="settings-detail-subtitle">随机头像（{{ library.avatars.length }}）</div>
          <p v-if="library.avatars.length === 0" class="settings-empty-line">暂无随机头像。</p>
          <div v-else class="settings-thumb-grid">
            <figure v-for="(item, index) in library.avatars" :key="'a-' + index + item.url" style="margin:0;min-width:0;">
              <div class="settings-thumb"><img :src="item.url" :alt="item.label" :title="item.label" loading="lazy" draggable="false" /></div>
            </figure>
          </div>
          <div class="settings-detail-subtitle">背景（{{ library.backgrounds.length }}）</div>
          <p v-if="library.backgrounds.length === 0" class="settings-empty-line">暂无背景。</p>
          <div v-else class="settings-thumb-grid">
            <figure v-for="(item, index) in library.backgrounds" :key="'b-' + index + item.url" style="margin:0;min-width:0;">
              <div class="settings-thumb"><img :src="item.url" :alt="item.label" :title="item.label" loading="lazy" draggable="false" /></div>
            </figure>
          </div>
          <div class="settings-detail-subtitle">字体（{{ library.fonts.length }}）</div>
          <p v-if="library.fonts.length === 0" class="settings-empty-line">暂无字体。</p>
          <div v-for="(font, index) in library.fonts" :key="'f-' + index + font.name" class="settings-kv">
            <span class="settings-kv-label">{{ index + 1 }}.</span>
            <span class="settings-kv-value">{{ font.name }}<span v-if="phoneStore.state?.profile.user.font === font.name" style="margin-left:6px;color:#4f6ef0;font-size:10.5px;">（当前使用）</span></span>
          </div>
          <p class="settings-tip">只读：都来自角色卡内置素材。</p>
        </section>

        <section v-else-if="page === 'music'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="music">
          <p v-if="library.music.length === 0" class="settings-empty-line">音乐库是空的。</p>
          <div v-for="(song, index) in library.music" :key="'m-' + index + song.title" class="settings-music-row" data-sp-test="settings-music-row">
            <span class="settings-music-index">{{ index + 1 }}</span>
            <span class="settings-contact-main">
              <span class="settings-music-title">{{ song.title }}</span>
              <span class="settings-music-artist">{{ song.artist || '未知歌手' }}</span>
            </span>
          </div>
          <p class="settings-tip">只读：曲库来自角色卡（{{ library.music.length }} 首）。播放 / 搜索 / 一起听在「音乐」App 里。</p>
        </section>

        <section v-else-if="page === 'stickers'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="stickers">
          <p v-if="library.stickers.length === 0" class="settings-empty-line">表情包库是空的。</p>
          <div v-else class="settings-sticker-grid">
            <span v-for="(sticker, index) in library.stickers" :key="'s-' + index + sticker.name + sticker.url" class="settings-sticker" :title="sticker.name" data-sp-test="settings-sticker">
              <img :src="sticker.url" :alt="sticker.name" loading="lazy" draggable="false" />
              <span class="settings-thumb-name">{{ sticker.name }}</span>
            </span>
          </div>
          <p class="settings-tip">只读：表情包来自角色卡（{{ library.stickers.length }} 个）。</p>
        </section>

        <!-- 角色图片库（只读） -->
        <section v-else-if="page === 'character-images'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="character-images">
          <div class="settings-tabs" role="tablist" aria-label="角色图片库页签">
            <button
              v-for="tab in CHARACTER_IMAGE_TABS"
              :key="tab.id"
              type="button"
              role="tab"
              class="settings-tab"
              :class="{ 'settings-tab--active': imageTab === tab.id }"
              :aria-selected="imageTab === tab.id"
              :data-sp-test="'image-tab-' + tab.id"
              @click="imageTab = tab.id"
            >{{ tab.title }}</button>
          </div>
          <p class="settings-kv-value" data-sp-test="image-total">共 {{ countImages(characterImages) }} 张</p>
          <p v-if="imageEntries.length === 0" class="settings-empty-line">这个库里还没有图片。</p>
          <div v-for="entry in imageEntries" :key="entry.character" class="settings-image-group">
            <div class="settings-detail-subtitle">{{ entry.label }}（{{ entry.images.length }}）</div>
            <div class="settings-thumb-grid">
              <figure v-for="(image, index) in entry.images" :key="entry.character + index + image.url" style="margin:0;min-width:0;">
                <div class="settings-thumb"><img :src="image.url" :alt="image.name" :title="image.name" loading="lazy" draggable="false" /></div>
              </figure>
            </div>
          </div>
          <p class="settings-tip">只读。新版图片库读角色卡自身的命名空间；旧版角色变量 phone_character_images 不会自动迁进来。</p>
        </section>

        <!-- 地图数据（只读） -->
        <section v-else-if="page === 'map'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="map">
          <div class="settings-kv">
            <span class="settings-kv-label">地图名称</span>
            <span class="settings-kv-value">{{ mapView.name || '未命名地图' }}</span>
          </div>
          <div class="settings-kv">
            <span class="settings-kv-label">地区</span>
            <span class="settings-kv-value">{{ mapView.districtCount }} / {{ 9 }}（旧版上限 9）</span>
          </div>
          <div class="settings-kv">
            <span class="settings-kv-label">子地点总数</span>
            <span class="settings-kv-value">{{ mapView.subLocationCount }}</span>
          </div>
          <p v-if="!mapView.hasMap" class="settings-empty-line">角色卡里没有地图数据。</p>
          <p v-if="mapView.overDistrictLimit" class="settings-warn">地区数量超过旧版上限 9 个，已全部列出。</p>
          <div v-for="(district, index) in mapView.districts" :key="'d-' + index + district.name" class="settings-map-node" data-sp-test="settings-map-district">
            <div class="settings-map-head">
              <span class="settings-map-icon" aria-hidden="true">{{ iconGlyph(district.icon) || '📍' }}</span>
              <span class="settings-map-name">{{ district.name }}</span>
              <span class="settings-map-pos">{{ district.position ?? '—' }}</span>
            </div>
            <p v-if="district.description" class="settings-map-desc">{{ district.description }}</p>
            <div v-for="(child, childIndex) in district.children" :key="'c-' + childIndex + child.name" class="settings-map-child">
              <span>{{ child.name }}</span>
              <span class="settings-map-pos">{{ child.position ?? '—' }}</span>
            </div>
          </div>
          <p class="settings-tip">只读：地图来自角色卡内置数据（assets.map），AI 写出的内容块在「地图」App 里看。</p>
        </section>

        <!-- 诚实说明页（API / 绘图 / 预设 / 世界书 / 自动回复） -->
        <section v-else-if="infoRows.length > 0 || page === 'auto-reply'" class="settings-section" data-sp-test="settings-subpage" :data-settings-page="page">
          <div class="settings-info-note" data-sp-test="info-note">
            {{ page === 'worldbook' || page === 'auto-reply' ? NO_WORLDBOOK_NOTE : NO_EXTERNAL_API_NOTE }}
          </div>
          <div class="settings-card" data-sp-test="info-rows">
            <div v-for="row in infoRows" :key="row.key" class="settings-info-row" data-sp-test="info-row">
              <span class="settings-info-label">{{ row.label }}</span>
              <span class="settings-info-value">{{ row.value }}</span>
              <span v-if="row.hint" class="settings-info-hint">{{ row.hint }}</span>
            </div>
          </div>
          <div v-if="page === 'auto-reply'" class="settings-detail-subtitle">最近入库（按条数）</div>
          <p v-if="page === 'auto-reply' && autoReplyRecent.length === 0" class="settings-empty-line">还没有入库消息。</p>
          <div v-for="item in page === 'auto-reply' ? autoReplyRecent : []" :key="item.kind + item.name" class="settings-kv">
            <span class="settings-kv-label">{{ item.kind }}</span>
            <span class="settings-kv-value">{{ item.name }} · {{ item.count }} 条</span>
          </div>
          <div class="settings-actions">
            <button
              v-if="page === 'api' || page === 'preset' || page === 'worldbook'"
              type="button"
              class="settings-btn"
              data-sp-test="info-goto-prompts"
              @click="openModule('prompts')"
            >去「提示词」模块</button>
            <button
              v-if="page === 'imagegen'"
              type="button"
              class="settings-btn"
              data-sp-test="info-goto-camera"
              @click="openModule('camera')"
            >去「相机」App</button>
          </div>
          <p class="settings-tip">这一页如实说明旧版配置在新版的行为：新版没有对应的外部 API 设置，也不需要填。</p>
        </section>

        <!-- 聊天气泡（可编辑） -->
        <section v-else-if="page === 'chat-css'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="chat-css">
          <label class="settings-toggle-line">
            <input
              type="checkbox"
              v-model="cssDraft.enabled"
              data-sp-test="css-enabled"
              aria-label="启用自定义 CSS"
              @change="onCssEdit"
            />
            <span>启用自定义 CSS（关闭后不会注入样式）</span>
          </label>
          <textarea
            v-model="cssDraft.cssText"
            class="settings-css-input"
            rows="10"
            spellcheck="false"
            placeholder="在这里粘贴 / 编写私聊、群聊气泡 CSS（无需写前缀；写 .chat-detail 即可选中聊天页）"
            data-sp-test="css-text"
            aria-label="气泡 CSS 代码"
            @input="onCssEdit"
          ></textarea>
          <p v-if="cssWarnings.length > 0" class="settings-warn" data-sp-test="css-warning">⚠️ {{ cssWarnings.join('；') }}</p>
          <p v-if="cssDraft.cssText.trim() !== ''" class="settings-field-hint">实际注入时会自动加作用域（下面就是补全后的样式）；<code>body/html</code> 规则会被忽略。</p>
          <pre v-if="cssDraft.cssText.trim() !== ''" class="settings-css-preview" data-sp-test="css-preview">{{ cssScopedPreview }}</pre>
          <div class="settings-actions">
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="css-clear" @click="clearCssText">清空代码</button>
            <button type="button" class="settings-btn" data-sp-test="css-save" @click="saveCss">保存</button>
          </div>
          <p class="settings-tip">保存后立即生效；存在浏览器 localStorage（旧版同一个键 phone_chat_custom_css），换浏览器需重新设置。</p>
        </section>

        <!-- 其他设置（可编辑：正文卡片默认展开；显示说明） -->
        <section v-else-if="page === 'other'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="other">
          <div class="settings-detail-subtitle">正文卡片 · 默认展开</div>
          <p class="settings-field-hint">勾选后对应类型的卡片默认展开；未勾选时收起（与旧版同一份偏好，存 localStorage <code>ab-phone-v4-expand</code>）。</p>
          <div class="settings-card settings-checks" data-sp-test="card-prefs">
            <label v-for="option in CARD_PREF_OPTIONS" :key="option.key" class="settings-check">
              <input
                type="checkbox"
                :checked="cardPrefs[option.key] === true"
                :data-sp-test="'card-pref-' + option.key"
                :aria-label="'默认展开' + option.label"
                @change="setCardPref(option.key, $event)"
              />
              <span>{{ option.label }}</span>
            </label>
          </div>

          <div class="settings-detail-subtitle">显示设置（新版对应行为）</div>
          <div class="settings-card">
            <div v-for="fact in displayFacts" :key="fact.label" class="settings-info-row">
              <span class="settings-info-label">{{ fact.label }}</span>
              <span class="settings-info-value">{{ fact.value }}</span>
              <span class="settings-info-hint">{{ fact.hint }}</span>
            </div>
          </div>
        </section>

        <!-- 模块开关 -->
        <section v-else-if="page === 'modules'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="modules">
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

        <p class="settings-tip settings-current-state">{{ currentStateLabel }}</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.settings-menu-row { align-items: center; }
.settings-badge {
  flex: 0 0 auto;
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4f6ef0;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.6;
  white-space: nowrap;
}
.settings-badge[data-kind='readonly'] { background: #f1f5f9; color: #64748b; }
.settings-badge[data-kind='info'] { background: #fff7ed; color: #b45309; }
.settings-badge[data-kind='entry'] { background: #ecfdf5; color: #047857; }
.settings-row-chevron { flex: 0 0 auto; color: #94a3b8; font-size: 16px; line-height: 1; }
.settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
}
.settings-form { display: flex; flex-direction: column; gap: 10px; }
.settings-field { display: flex; flex-direction: column; gap: 3px; }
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
.settings-info-note {
  padding: 9px 11px;
  border-radius: 11px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  font-size: 11px;
  line-height: 1.6;
  color: #9a3412;
}
.settings-info-row { display: flex; flex-direction: column; gap: 1px; padding: 7px 12px; border-bottom: 1px solid #f1f5f9; }
.settings-info-row:last-child { border-bottom: none; }
.settings-info-label { font-size: 10.5px; color: #94a3b8; }
.settings-info-value { font-size: 12px; font-weight: 600; color: #0f172a; line-height: 1.55; overflow-wrap: anywhere; }
.settings-info-hint { font-size: 10.5px; line-height: 1.55; color: #94a3b8; }
.settings-tabs { display: flex; gap: 6px; }
.settings-tab {
  flex: 1 1 0;
  padding: 6px 8px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #fff;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
}
.settings-tab--active { border-color: #6366f1; background: #eef2ff; color: #4f46e5; }
.settings-image-group { display: flex; flex-direction: column; gap: 6px; }
.settings-warn { margin: 0; font-size: 10.5px; line-height: 1.55; color: #b45309; }
.settings-map-node { display: flex; flex-direction: column; gap: 3px; padding: 9px 12px; border: 1px solid #e6eaf3; border-radius: 12px; background: #fff; }
.settings-map-head { display: flex; align-items: center; gap: 6px; }
.settings-map-icon { flex: 0 0 auto; }
.settings-map-name { font-size: 12.5px; font-weight: 600; color: #0f172a; }
.settings-map-pos { margin-left: auto; font-size: 10.5px; color: #94a3b8; }
.settings-map-desc { margin: 0; font-size: 10.5px; line-height: 1.55; color: #64748b; }
.settings-map-child { display: flex; gap: 6px; padding-left: 18px; font-size: 11px; color: #475569; }
.settings-toggle-line { display: flex; align-items: center; gap: 6px; font-size: 12px; line-height: 1.6; color: #334155; cursor: pointer; }
.settings-css-input {
  width: 100%;
  box-sizing: border-box;
  padding: 9px 11px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.6;
  resize: vertical;
}
.settings-css-preview {
  margin: 0;
  max-height: 120px;
  overflow: auto;
  padding: 8px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f1f5f9;
  font-size: 10.5px;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.settings-checks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 8px; padding: 10px 12px; }
.settings-check { display: flex; align-items: center; gap: 5px; font-size: 11.5px; line-height: 1.6; color: #334155; cursor: pointer; }
.settings-current-state { margin-top: 8px; }
</style>
