<script setup lang="ts">
/**
 * 小手机 2 · 设置页
 *
 * 旧版是「菜单（15 项）→ 子页」两层结构；这里照同样结构。
 * 0.2.5 起旧版设置里所有可设置项都落到可编辑子页：
 * - 数据：用户数据 / 角色数据 / 头像背景库 / 音乐库 / 表情包库 / 角色图片库 / 地图数据；
 * - 提示词与生成：API 配置 / 绘图配置 / 预设配置（含自动填充）/ 世界书管理 /
 *   插入世界书提示词 / 自动回复；
 * - 外观：聊天气泡 / 其他设置（正文卡片 + 显示设置 + 时间变量绑定）；
 * - 应用开关：模块开关。
 *
 * 子页拆成 `./<Name>Page.vue`；本文件只负责菜单、导航与几个本机设置页。
 */
import { computed, ref, type Component } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../../app/store';
import { PHONE_MODULE_META } from '../../../app/shell/module-meta';
import type { ModuleId } from '../../../shared/types';
import { resolvePhoneUserDisplayName } from '../../../shared/user-name';
import {
  DISPLAY_SETTINGS_KEY,
  displaySettings,
  reloadDisplaySettings,
  updateDisplaySetting,
  type DisplayVariableType,
} from '../../../app/display-settings';
import { SMALLPHONE_VERSION } from '../version';
import {
  SETTINGS_PAGES,
  findSettingsPage,
  groupSettingsPages,
  type SettingsPageId,
  type SettingsPageMeta,
} from '../menu';
import {
  checkCssBalance,
  clearChatCss,
  previewScopedCss,
  readChatCss,
  writeChatCss,
  type ChatCssSettings,
} from '../chat-css-model';
import UserPage from './UserPage.vue';
import CharactersPage from './CharactersPage.vue';
import AvatarsPage from './AvatarsPage.vue';
import MusicPage from './MusicPage.vue';
import StickersPage from './StickersPage.vue';
import CharacterImagesPage from './CharacterImagesPage.vue';
import MapPage from './MapPage.vue';
import ApiPage from './ApiPage.vue';
import ImageGenPage from './ImageGenPage.vue';
import PresetPage from './PresetPage.vue';
import WorldbookPage from './WorldbookPage.vue';
import WorldbookSyncPage from './WorldbookSyncPage.vue';
import PromptsInsertPage from './PromptsInsertPage.vue';
import AutoReplyPage from './AutoReplyPage.vue';
import RegexPage from './RegexPage.vue';

/** 已拆成独立组件的设置子页；chat-css / other / modules 仍在本文件里。 */
const PAGE_COMPONENTS: Partial<Record<SettingsPageId, Component>> = {
  user: UserPage,
  characters: CharactersPage,
  avatars: AvatarsPage,
  music: MusicPage,
  stickers: StickersPage,
  'character-images': CharacterImagesPage,
  map: MapPage,
  api: ApiPage,
  imagegen: ImageGenPage,
  preset: PresetPage,
  worldbook: WorldbookPage,
  'worldbook-sync': WorldbookSyncPage,
  'prompts-insert': PromptsInsertPage,
  'auto-reply': AutoReplyPage,
  regex: RegexPage,
};

// ---------------------------------------------------------------------------
// 菜单 / 子页导航
// ---------------------------------------------------------------------------

const page = ref<SettingsPageId | null>(null);
const currentPage = computed<SettingsPageMeta | null>(() => (page.value ? findSettingsPage(page.value) : null));
const pageComponent = computed<Component | null>(() => (page.value ? PAGE_COMPONENTS[page.value] ?? null : null));
const menuGroups = computed(() => groupSettingsPages());
const notice = ref<string | null>(null);

function clearNotice(): void {
  notice.value = null;
}

function openPage(id: SettingsPageId): void {
  clearNotice();
  page.value = id;
  if (id === 'chat-css') initCssDraft();
  if (id === 'other') {
    initCardPrefs();
    initDisplayDrafts();
  }
}

function backToMenu(): void {
  clearNotice();
  page.value = null;
}

/** 设置页底部/子页里的「当前用户」提示。 */
const currentStateLabel = computed(() => {
  const user = phoneStore.state?.profile.user;
  if (!user) return '未读取到用户数据';
  return `当前用户：${resolvePhoneUserDisplayName(user)}${user.font ? ' · 字体 ' + user.font : ''}`;
});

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

/** 清空自定义 CSS 内容并立即保存（保留启用开关）。 */
function resetCssToEmpty(): void {
  clearCssText();
  const saved = writeChatCss(cssDraft.value);
  cssSaved.value = saved;
  notice.value = saved ? '已清空自定义 CSS 并保存。' : '浏览器存储不可用，清空只在当前页面生效。';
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

/** 追加类卡片（旧版 batchPrivate / batchGroup）：默认折叠；其余正文卡片默认展开（与旧脚本观感一致）。 */
const CARD_PREF_DEFAULT_OFF = new Set(['batchPrivate', 'batchGroup']);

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
  for (const option of CARD_PREF_OPTIONS) {
    // 显式偏好优先；没设置过的按默认（正文卡片展开 / 追加卡片折叠）。
    next[option.key] = typeof parsed[option.key] === 'boolean'
      ? parsed[option.key] === true
      : !CARD_PREF_DEFAULT_OFF.has(option.key);
  }
  cardPrefs.value = next;
}

function setCardPref(key: string, event: Event): void {
  const target = event.target as HTMLInputElement | null;
  const checked = target?.checked === true;
  cardPrefs.value = { ...cardPrefs.value, [key]: checked };
  // 只写被切换的这一项（true=强制展开 / false=强制收起），未碰过的类型继续跟随默认。
  let stored: Record<string, boolean> = {};
  try {
    const raw = prefsStorage()?.getItem(CARD_PREF_KEY);
    if (typeof raw === 'string' && raw.trim() !== '') {
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === 'object' && !Array.isArray(value)) stored = value as Record<string, boolean>;
    }
  } catch {
    stored = {};
  }
  stored[key] = checked;
  try {
    prefsStorage()?.setItem(CARD_PREF_KEY, JSON.stringify(stored));
  } catch {
    // 存储不可用时只在本页生效。
  }
}

// ---------------------------------------------------------------------------
// 其他设置：旧版「显示设置 / 时间设置」（localStorage 旧键 phone_display_settings）
// ---------------------------------------------------------------------------

type DisplayBoolKey =
  | 'showOnInit'
  | 'showFloatingButton'
  | 'controlsInNotchArea'
  | 'appendToLastMessage'
  | 'useRealTime'
  | 'chatAppendToLastMessage'
  | 'emitGenerationEnded'
  | 'useDateTimeVariables';

const DISPLAY_BOOL_OPTIONS: ReadonlyArray<{ key: DisplayBoolKey; label: string }> = [
  { key: 'showOnInit', label: '初始化时显示手机' },
  { key: 'showFloatingButton', label: '显示悬浮手机按钮（关闭后缩成小圆点）' },
  { key: 'controlsInNotchArea', label: '移动 / 关闭按钮放到刘海上方' },
  { key: 'appendToLastMessage', label: '追加到最后楼层（旧版权兼容）' },
  { key: 'useRealTime', label: '使用现实时间（关闭时跟随剧情时间栏）' },
  { key: 'chatAppendToLastMessage', label: '聊天追加到最后楼层（AI 回复写进正文尾部并渲染）' },
  { key: 'emitGenerationEnded', label: '模拟生成开始 / 结束事件（旧版权兼容）' },
  { key: 'useDateTimeVariables', label: '使用日期 / 时间变量' },
];

const DISPLAY_VARIABLE_TYPES: ReadonlyArray<{ value: DisplayVariableType; label: string }> = [
  { value: 'chat', label: '聊天变量 chat' },
  { value: 'message', label: '楼层变量 message' },
  { value: 'character', label: '角色变量 character' },
  { value: 'global', label: '全局变量 global' },
];

const historyReadCountDraft = ref<number>(100);
const dateVarType = ref<DisplayVariableType>('chat');
const dateVarPath = ref('');
const timeVarType = ref<DisplayVariableType>('chat');
const timeVarPath = ref('');

function initDisplayDrafts(): void {
  reloadDisplaySettings();
  historyReadCountDraft.value = displaySettings.historyReadCount;
  dateVarType.value = displaySettings.dateVariableBinding?.type ?? 'chat';
  dateVarPath.value = displaySettings.dateVariableBinding?.path ?? '';
  timeVarType.value = displaySettings.timeVariableBinding?.type ?? 'chat';
  timeVarPath.value = displaySettings.timeVariableBinding?.path ?? '';
}

function setDisplayBool(key: DisplayBoolKey, event: Event): void {
  const checked = (event.target as HTMLInputElement | null)?.checked === true;
  updateDisplaySetting(key, checked);
  notice.value = '显示设置已保存（本机 localStorage，换浏览器需重新设置）。';
}

function saveHistoryReadCount(): void {
  const parsed = Number(historyReadCountDraft.value);
  const value = Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 100;
  historyReadCountDraft.value = value;
  updateDisplaySetting('historyReadCount', value);
  notice.value = value === 0
    ? '历史楼层读取数量已保存：0（全部，越大越慢）。下次启动 / 切换聊天生效。'
    : `历史楼层读取数量已保存：${value} 层。下次启动 / 切换聊天生效。`;
}

function saveTimeVariableBindings(): void {
  const datePath = dateVarPath.value.trim();
  const timePath = timeVarPath.value.trim();
  updateDisplaySetting('dateVariableBinding', datePath ? { type: dateVarType.value, path: datePath } : null);
  updateDisplaySetting('timeVariableBinding', timePath ? { type: timeVarType.value, path: timePath } : null);
  notice.value = '日期 / 时间变量绑定已保存（旧键 phone_display_settings）。新版手机时钟目前仍跟随本机时间。';
}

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
          <p class="settings-tip">旧版设置里的可设置项都在这里：数据、素材、API / 绘图 / 预设 / 世界书 / 自动回复、聊天气泡与显示设置，均为真实可编辑并保存。</p>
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

        <!-- 独立组件子页（数据 / 素材 / API / 绘图 / 预设 / 世界书 / 自动回复） -->
        <component :is="pageComponent" v-if="pageComponent" />

        <!-- 聊天气泡（本机可编辑） -->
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
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="css-clear" @click="resetCssToEmpty">清空并保存</button>
            <button type="button" class="settings-btn" data-sp-test="css-save" @click="saveCss">保存</button>
          </div>
          <p class="settings-tip">保存后立即生效；存在浏览器 localStorage（旧版同一个键 phone_chat_custom_css），换浏览器需重新设置。</p>
        </section>

        <!-- 其他设置（可编辑：正文卡片默认展开 + 显示设置 + 时间设置） -->
        <section v-else-if="page === 'other'" class="settings-section" data-sp-test="settings-subpage" data-settings-page="other">
          <div class="settings-detail-subtitle">正文卡片 · 默认展开</div>
          <p class="settings-field-hint">正文里的卡片默认展开，追加在尾部的卡片默认折叠（与小手机脚本观感一致）。这里可以按类型强制展开 / 收起：勾选 = 展开，取消勾选 = 收起；偏好存 localStorage <code>ab-phone-v4-expand</code>。</p>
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

          <div class="settings-detail-subtitle">显示设置</div>
          <p class="settings-field-hint">与旧版共用 localStorage 键 <code>{{ DISPLAY_SETTINGS_KEY }}</code>；改动即时保存。</p>
          <div class="settings-card settings-checks" data-sp-test="display-settings">
            <label v-for="option in DISPLAY_BOOL_OPTIONS" :key="option.key" class="settings-check">
              <input
                type="checkbox"
                :data-sp-test="'display-' + option.key"
                :checked="displaySettings[option.key] === true"
                :aria-label="option.label"
                @change="setDisplayBool(option.key, $event)"
              />
              <span>{{ option.label }}</span>
            </label>
          </div>
          <div class="settings-field">
            <label class="settings-field-label" for="sp-display-history">历史楼层读取数量</label>
            <input
              id="sp-display-history"
              v-model.number="historyReadCountDraft"
              class="settings-input"
              type="number"
              min="0"
              step="1"
              data-sp-test="display-historyReadCount"
              @change="saveHistoryReadCount"
            />
            <span class="settings-field-hint">启动 / 切换聊天时回扫最近 N 层（0 = 全部，默认 100，越大越慢）；改动后下次启动或切聊天生效。</span>
          </div>
          <div class="settings-detail-subtitle">时间设置</div>
          <p class="settings-field-hint">旧版「使用日期 / 时间变量」会从聊天变量绑定剧情时钟；新版手机时钟目前仍跟随本机，绑定值按旧键保存、可回读，不会伪装已经生效。</p>
          <div class="settings-card settings-form">
            <div class="settings-field">
              <span class="settings-field-label">绑定日期变量（可选）</span>
              <div style="display:flex;gap:6px;">
                <select v-model="dateVarType" class="settings-input" style="max-width:46%;" data-sp-test="display-date-binding-type" aria-label="日期变量类型">
                  <option v-for="item in DISPLAY_VARIABLE_TYPES" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
                <input v-model="dateVarPath" class="settings-input" type="text" placeholder="变量路径，如 date" data-sp-test="display-date-binding-path" aria-label="日期变量路径" />
              </div>
            </div>
            <div class="settings-field">
              <span class="settings-field-label">绑定时间变量（可选）</span>
              <div style="display:flex;gap:6px;">
                <select v-model="timeVarType" class="settings-input" style="max-width:46%;" data-sp-test="display-time-binding-type" aria-label="时间变量类型">
                  <option v-for="item in DISPLAY_VARIABLE_TYPES" :key="item.value" :value="item.value">{{ item.label }}</option>
                </select>
                <input v-model="timeVarPath" class="settings-input" type="text" placeholder="变量路径，如 time" data-sp-test="display-time-binding-path" aria-label="时间变量路径" />
              </div>
            </div>
            <div class="settings-actions">
              <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="display-save-time" @click="saveTimeVariableBindings">保存变量绑定</button>
            </div>
          </div>
          <p class="settings-tip">如实说明：新版从不写回酒馆楼层，因此「追加到最后楼层 / 聊天追加 / 模拟生成开始结束事件」三项只按旧键保存（旧配置可读可改），不会有对应写入行为；「显示悬浮手机按钮」关闭时新版会收缩成小圆点，避免关掉手机后失去唯一入口。</p>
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

<!--
  这些是设置页共用的表单/提示样式（不是页面私有）：子页面组件也使用
  .settings-field / .settings-input / .settings-btn / .settings-notice 等类，
  所以这里不加 scoped；类名带 settings- 前缀，只在本页生效。
-->
<style>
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
.settings-notice--error { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }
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
