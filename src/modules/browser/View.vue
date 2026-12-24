<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { goHome, openConversation, phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { generateSearchResults } from './generation';
import {
  BROWSER_QUICK_LINKS,
  applyLocalSearch,
  browserBackFromDetail,
  browserBackToResults,
  browserCloseNewTab,
  browserGoHome,
  browserOpenBookmarks,
  browserOpenNewTab,
  browserOpenRelatedResult,
  browserOpenResult,
  browserShowResults,
  browserSwitchToCurrentTab,
  buildBrowserShareText,
  clearBrowserBookmarks,
  clearBrowserHistory,
  createBrowserUiState,
  createInitialBrowserState,
  getBrowserShareContacts,
  getBrowserAddress,
  getBrowserTabTitle,
  getRelatedBrowserResults,
  isBrowserBookmarked,
  isValidBrowserState,
  localSearchBrowser,
  normalizeBrowserState,
  parseBrowserContent,
  parseBrowserAddressInput,
  removeBrowserBookmark,
  selectRecentSearches,
  toggleBrowserBookmark,
  type BrowserShareContact,
  type BrowserResultOrigin,
  type BrowserResultRecord,
  type BrowserSearchRecord,
  type BrowserState,
  type BrowserUiState,
} from './view-model';

const state = computed<BrowserState>(() => normalizeBrowserState(phoneStore.state?.modules?.browser));
const ui = reactive<BrowserUiState>(createBrowserUiState());

const homeInput = ref('');
const newTabInput = ref('');
const homeError = ref('');
const newTabError = ref('');
const toast = ref('');
const confirmClearBookmarks = ref(false);
const shareOpen = ref(false);
const contentRef = ref<HTMLElement | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | null = null;

// ----- 1.0.0 外部 AI 搜索（旧 V6.19 浏览器 AI 搜索能力） -----
/** AI 搜索生成中标记；生成中禁用两个搜索提交按钮，防重复请求。 */
const aiSearching = ref(false);
/** AI 搜索的结果 / 错误提示条（结果页与首页共用；错误可停留更久）。 */
const aiNotice = ref('');
let aiNoticeTimer: ReturnType<typeof setTimeout> | null = null;

function showAiNotice(message: string): void {
  aiNotice.value = message;
  if (aiNoticeTimer) clearTimeout(aiNoticeTimer);
  aiNoticeTimer = setTimeout(() => {
    aiNotice.value = '';
    aiNoticeTimer = null;
  }, 5200);
}

const showNewTab = computed(() => ui.activeTab === 'new' && ui.newTabOpen);
const currentPage = computed(() => ui.current.page);
const address = computed(() => getBrowserAddress(ui));
const tabTitle = computed(() => getBrowserTabTitle(ui));
const recentHistory = computed<BrowserSearchRecord[]>(() => selectRecentSearches(state.value, 5));
const historyList = computed<BrowserSearchRecord[]>(() => state.value.searches.slice(0, 8));
const bookmarks = computed(() => state.value.bookmarks);
const resultItems = computed<BrowserResultRecord[]>(() =>
  ui.current.page === 'results' ? localSearchBrowser(state.value, ui.current.query) : [],
);
const detail = computed<BrowserResultRecord | null>(() => ui.current.result);
const relatedResults = computed<BrowserResultRecord[]>(() =>
  detail.value ? getRelatedBrowserResults(state.value, detail.value, ui.current.query, 3) : [],
);
const detailBlocks = computed(() => (detail.value ? parseBrowserContent(detail.value.content) : []));
const detailBookmarked = computed(() => (detail.value ? isBrowserBookmarked(state.value, detail.value) : false));
const shareContacts = computed<BrowserShareContact[]>(() => getBrowserShareContacts(phoneStore.state));

function notify(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
    toastTimer = null;
  }, 2200);
}

function persist(next: BrowserState): void {
  const root = phoneStore.state;
  if (!root) return;
  setModuleState(root, 'browser', next);
  scheduleSave();
}

/**
 * 外部 AI 搜索入库后，用「写回同一引用」的方式让 `state` computed 重新求值：
 * `setModuleState` 是普通赋值（无响应式触发），Vue 对同引用的对象属性不会重算。
 */
function touchBrowserModuleState(): void {
  const root = phoneStore.state;
  if (!root) return;
  const browser = (root.modules as Record<string, unknown>).browser;
  if (!browser || typeof browser !== 'object') return;
  (root.modules as Record<string, unknown>).browser = { ...(browser as BrowserState) };
}

function ensureInitial(): void {
  const root = phoneStore.state;
  if (!root) return;
  if (!isValidBrowserState(root.modules?.browser)) {
    persist(createInitialBrowserState());
    return;
  }
  // 0.2.5：旧卡已落盘的演示/测试残留（browser-demo-* / origin demo）在打开时经 normalize 剔除并写回。
  const normalized = normalizeBrowserState(root.modules.browser);
  try {
    if (JSON.stringify(normalized) !== JSON.stringify(root.modules.browser)) persist(normalized);
  } catch {
    persist(normalized);
  }
}

function scrollTop(): void {
  const el = contentRef.value;
  if (el) el.scrollTop = 0;
}

function onHomeInput(event: Event): void {
  homeInput.value = (event.target as HTMLInputElement).value;
  homeError.value = '';
}

function clearHomeInput(): void {
  homeInput.value = '';
  homeError.value = '';
}

function onNewTabInput(event: Event): void {
  newTabInput.value = (event.target as HTMLInputElement).value;
  newTabError.value = '';
}

function clearNewTabInput(): void {
  newTabInput.value = '';
  newTabError.value = '';
}

/** 应用内搜索：本地命中已保存的 AI 结果 / 历史；不发起任何网络请求。 */
function performSearch(rawQuery: string): void {
  const cleaned = rawQuery.trim();
  if (!cleaned) {
    if (showNewTab.value) newTabError.value = '请输入搜索内容';
    else homeError.value = '请输入搜索内容';
    return;
  }
  // 地址栏伪协议：search://homepage / www://homepage / …/newtab / …/bookmarks / …/results?q=…
  const command = parseBrowserAddressInput(cleaned);
  if (command.kind === 'page') {
    homeError.value = '';
    newTabError.value = '';
    if (command.page === 'home') {
      homeInput.value = '';
      newTabInput.value = '';
      goHomePage();
      return;
    }
    if (command.page === 'newtab') {
      homeInput.value = '';
      newTabInput.value = '';
      openNewTab();
      return;
    }
    if (command.page === 'bookmarks') {
      homeInput.value = '';
      newTabInput.value = '';
      goBookmarks();
      return;
    }
    homeInput.value = command.query;
    void runSearch(command.query);
    return;
  }
  void runSearch(cleaned);
}

/**
 * 真正执行一次搜索（不处理伪协议）：
 * 1. 本地命中已保存结果时照旧先展示（applyLocalSearch + 结果页）；
 * 2. 同时调外部 AI 生成同词新结果并 ingest（type browser）；URL 只是文本，不真实联网；
 * 3. 未配置 API 时保留纯本地搜索行为（无命中给「未配置」提示）。
 */
async function runSearch(cleaned: string): Promise<void> {
  // 先按本地行为记录历史并展示命中（即使无命中也切到结果页空态）。
  const result = applyLocalSearch(state.value, cleaned, Date.now());
  if (result.state !== state.value) persist(result.state);
  const query = result.search?.query ?? cleaned;
  Object.assign(ui, browserShowResults(ui, query));
  homeInput.value = query;
  newTabInput.value = '';
  homeError.value = '';
  newTabError.value = '';
  scrollTop();
  // 已在生成中则不再叠加请求；本地命中照旧展示。
  if (aiSearching.value) return;
  aiSearching.value = true;
  try {
    const generated = await generateSearchResults(query);
    if (generated.ok) {
      // AI 结果已 ingest：先刷新模块引用让 computed 重算，再切结果页看新命中。
      touchBrowserModuleState();
      Object.assign(ui, browserShowResults(ui, query));
      scrollTop();
      showAiNotice(generated.message);
      return;
    }
    if (generated.reason === 'not-configured') {
      if ((generated.localResults?.length ?? 0) > 0) {
        // 未配置 API：本地有命中就照旧显示，不打扰。
        showAiNotice('');
        return;
      }
      showAiNotice(generated.message);
      return;
    }
    // 请求失败 / 坏 JSON / 空结果：本地命中已经在页面上，只补一条提示。
    showAiNotice(generated.message);
  } catch (error) {
    showAiNotice(error instanceof Error ? error.message : String(error));
  } finally {
    aiSearching.value = false;
  }
}

function submitHomeSearch(): void {
  performSearch(homeInput.value);
}

function submitNewTabSearch(): void {
  performSearch(newTabInput.value);
}

function quickSearch(query: string): void {
  homeInput.value = query;
  performSearch(query);
}

function historySearch(record: BrowserSearchRecord): void {
  homeInput.value = record.query;
  performSearch(record.query);
}

function editSearch(): void {
  homeInput.value = ui.current.query;
  homeError.value = '';
  Object.assign(ui, browserGoHome(ui));
  scrollTop();
}

function goHomePage(): void {
  homeError.value = '';
  shareOpen.value = false;
  Object.assign(ui, browserGoHome(ui));
  scrollTop();
}

function goBookmarks(): void {
  confirmClearBookmarks.value = false;
  shareOpen.value = false;
  Object.assign(ui, browserOpenBookmarks(ui));
  scrollTop();
}

function openNewTab(): void {
  newTabError.value = '';
  Object.assign(ui, browserOpenNewTab(ui));
  scrollTop();
}

function switchToCurrentTab(): void {
  Object.assign(ui, browserSwitchToCurrentTab(ui));
  scrollTop();
}

function closeNewTab(): void {
  newTabError.value = '';
  Object.assign(ui, browserCloseNewTab(ui));
  scrollTop();
}

function openResultFromList(result: BrowserResultRecord): void {
  shareOpen.value = false;
  Object.assign(ui, browserOpenResult(ui, result));
  scrollTop();
}

function openBookmark(result: BrowserResultRecord): void {
  shareOpen.value = false;
  Object.assign(ui, browserOpenResult(ui, result));
  scrollTop();
}

function openRelated(result: BrowserResultRecord): void {
  shareOpen.value = false;
  Object.assign(ui, browserOpenRelatedResult(ui, result));
  scrollTop();
}

function backFromDetail(): void {
  shareOpen.value = false;
  Object.assign(ui, browserBackFromDetail(ui));
  scrollTop();
}

function backToResults(): void {
  Object.assign(ui, browserBackToResults(ui));
  scrollTop();
}

function closeBrowser(): void {
  goHome();
}

// ----- 收藏 -----

function toggleBookmark(result: BrowserResultRecord): void {
  const was = isBrowserBookmarked(state.value, result);
  const next = toggleBrowserBookmark(state.value, result, Date.now());
  if (next !== state.value) persist(next);
  notify(was ? '已取消收藏' : '已加入收藏');
}

function removeBookmarkItem(result: BrowserResultRecord): void {
  const next = removeBrowserBookmark(state.value, result, Date.now());
  if (next !== state.value) {
    persist(next);
    notify('已取消收藏');
  }
}

function askClearBookmarks(): void {
  if (bookmarks.value.length > 0) confirmClearBookmarks.value = true;
}

function cancelClearBookmarks(): void {
  confirmClearBookmarks.value = false;
}

function doClearBookmarks(): void {
  const next = clearBrowserBookmarks(state.value, Date.now());
  if (next !== state.value) persist(next);
  confirmClearBookmarks.value = false;
  notify('收藏夹已清空');
}

function clearHistory(): void {
  const next = clearBrowserHistory(state.value, Date.now());
  if (next !== state.value) persist(next);
  notify('搜索历史已清空');
}

// ----- 复制链接（应用内；不打开外部网页） -----

/** 复制纯文本：优先 clipboard API，失败回退到隐藏 textarea + execCommand（与日记/辅助页同一套）。 */
async function copyText(text: string): Promise<boolean> {
  const value = String(text ?? '');
  if (!value) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // 落到下面的 fallback。
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

async function copyLink(result: BrowserResultRecord): Promise<void> {
  const ok = await copyText(result.url || result.title);
  notify(ok ? '链接已复制' : '复制失败，请手动选择链接复制');
}

function originShort(origin: BrowserResultOrigin): string {
  return origin === 'demo' ? '演示' : 'AI';
}

// ----- 分享给联系人（旧版：详情页蓝色悬浮分享按钮 → 「分享给」弹层 → 发到该私聊） -----

function openShare(): void {
  if (!detail.value) return;
  shareOpen.value = true;
}

function closeShare(): void {
  shareOpen.value = false;
}

/** 分享：复制可粘贴文本 + 跳到该联系人的私聊（新版无 browser-share 消息类型，不伪造消息）。 */
async function shareToContact(contact: BrowserShareContact): Promise<void> {
  const result = detail.value;
  if (!result) return;
  const payload = buildBrowserShareText(result);
  // 先同步关面板、跳会话，再异步复制：避免 await 期间 UI 停在分享面板上。
  shareOpen.value = false;
  openConversation(contact.name);
  notify(`已打开与「${contact.name}」的聊天`);
  const ok = await copyText(payload);
  if (ok) notify(`已复制链接文本，并打开与「${contact.name}」的聊天`);
  else notify(`已打开与「${contact.name}」的聊天（复制失败，可长按链接手动复制）`);
}

function initialOf(name: string): string {
  const first = Array.from(String(name ?? '').trim())[0];
  return first ? first.toUpperCase() : '?';
}

watch(
  () => phoneStore.state,
  () => {
    Object.assign(ui, createBrowserUiState());
    homeInput.value = '';
    newTabInput.value = '';
    homeError.value = '';
    newTabError.value = '';
    confirmClearBookmarks.value = false;
    shareOpen.value = false;
    toast.value = '';
  },
);

onMounted(() => {
  ensureInitial();
});

onBeforeUnmount(() => {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (aiNoticeTimer) {
    clearTimeout(aiNoticeTimer);
    aiNoticeTimer = null;
  }
});
</script>

<template>
  <div class="br-app" data-sp-test="browser-app">
    <!-- 顶栏：标签页 + 地址栏（旧浏览器自带，chrome:none） -->
    <header class="br-header">
      <div class="br-tabs" role="tablist" aria-label="浏览器标签页">
        <button
          type="button"
          role="tab"
          class="br-tab"
          :class="{ active: ui.activeTab === 'current' }"
          :aria-selected="ui.activeTab === 'current'"
          data-sp-test="browser-tab-current"
          :title="tabTitle"
          @click="switchToCurrentTab"
        >
          <span class="br-tab-dot" aria-hidden="true"></span>
          <span class="br-tab-title">{{ tabTitle }}</span>
        </button>
        <button
          type="button"
          role="tab"
          class="br-tab"
          :class="{ active: ui.activeTab === 'new' }"
          :aria-selected="ui.activeTab === 'new'"
          data-sp-test="browser-tab-new"
          title="新标签页"
          @click="openNewTab"
        >
          <span class="br-tab-dot" aria-hidden="true"></span>
          <span class="br-tab-title">新标签页</span>
        </button>
        <button
          v-if="ui.newTabOpen && ui.activeTab === 'new'"
          type="button"
          class="br-tab-x"
          data-sp-test="browser-newtab-close"
          aria-label="关闭新标签页"
          title="关闭新标签页"
          @click.stop="closeNewTab"
        >×</button>
      </div>
      <div class="br-address-row">
        <div class="br-address" data-sp-test="browser-address" :title="address" aria-label="地址栏">
          <span class="br-globe" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.8 3.8 6 3.8 9s-1.2 6.2-3.8 9c-2.6-2.8-3.8-6-3.8-9S9.4 5.8 12 3Z" />
            </svg>
          </span>
          <span class="br-address-text">{{ address }}</span>
        </div>
        <span class="br-local-chip" title="本地浏览器：不发起外部网络请求">本地</span>
      </div>
    </header>

    <main ref="contentRef" class="br-content">
      <!-- 新标签页 -->
      <section v-if="showNewTab" class="br-page br-newtab-page" data-sp-test="browser-page-newtab">
        <div class="br-newtab-head">
          <span class="br-newtab-icon" aria-hidden="true">🗂️</span>
          <div>
            <div class="br-newtab-title">新标签页</div>
            <div class="br-newtab-sub">快速入口 · 搜索历史 · 本地搜索</div>
          </div>
        </div>
        <div class="br-logo br-logo--small" aria-label="ABSTRACT 浏览器">
          <span
            v-for="(letter, index) in 'ABSTRACT'"
            :key="index"
            class="br-logo-letter"
            :style="{ animationDelay: `${0.12 * index}s` }"
          >{{ letter }}</span>
        </div>
        <form class="br-search-form" @submit.prevent="submitNewTabSearch">
          <div class="br-search-box">
            <input
              :value="newTabInput"
              type="text"
              class="br-search-input"
              data-sp-test="browser-newtab-input"
              aria-label="新标签页搜索"
              placeholder="输入搜索内容..."
              autocomplete="off"
              @input="onNewTabInput"
            />
            <button v-if="newTabInput" type="button" class="br-input-clear" data-sp-test="browser-newtab-clear" aria-label="清空搜索框" @click="clearNewTabInput">×</button>
            <button type="button" class="br-search-btn" data-sp-test="browser-newtab-submit" aria-label="搜索" :disabled="aiSearching" @click="submitNewTabSearch">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
            </button>
          </div>
        </form>
        <div v-if="newTabError" class="br-inline-error" data-sp-test="browser-newtab-error" role="alert">{{ newTabError }}</div>

        <template v-if="BROWSER_QUICK_LINKS.length > 0">
          <div class="br-section-title">快速入口 <span>本地入口</span></div>
          <div class="br-quick-grid">
            <button
              v-for="(link, index) in BROWSER_QUICK_LINKS"
              :key="link.query"
              type="button"
              class="br-quick-card"
              :data-sp-test="`browser-newtab-quick-${index}`"
              @click="quickSearch(link.query)"
            >
              <span class="br-quick-icon" aria-hidden="true">{{ link.icon }}</span>
              <span class="br-quick-label">{{ link.label }}</span>
            </button>
          </div>
        </template>

        <div class="br-section-title">
          <span>最近搜索</span>
          <button v-if="historyList.length > 0" type="button" class="br-text-btn" data-sp-test="browser-newtab-history-clear" @click="clearHistory">清空历史</button>
        </div>
        <div v-if="historyList.length > 0" class="br-history-list">
          <button
            v-for="(record, index) in historyList"
            :key="record.id"
            type="button"
            class="br-history-row"
            :data-sp-test="`browser-newtab-history-${index}`"
            @click="historySearch(record)"
          >
            <span class="br-history-clock" aria-hidden="true">🕘</span>
            <span class="br-history-query">{{ record.query }}</span>
            <span class="br-history-time">{{ record.time }}</span>
          </button>
        </div>
        <div v-else class="br-soft-empty" data-sp-test="browser-newtab-history-empty">还没有搜索记录。</div>

        <p class="br-hint">本地浏览器：只搜索已保存的页面（AI 内容块写入），不请求外部网页。</p>
      </section>

      <!-- 首页 -->
      <section v-else-if="currentPage === 'home'" class="br-page br-home-page" data-sp-test="browser-page-home">
        <div class="br-home-hero">
          <div class="br-logo" aria-label="ABSTRACT 浏览器">
            <span
              v-for="(letter, index) in 'ABSTRACT'"
              :key="index"
              class="br-logo-letter"
              :style="{ animationDelay: `${0.12 * index}s` }"
            >{{ letter }}</span>
          </div>
          <div class="br-home-tagline">本地浏览器 · 不联网</div>
        </div>

        <form class="br-search-form" @submit.prevent="submitHomeSearch">
          <div class="br-search-box br-search-box--home">
            <input
              :value="homeInput"
              type="text"
              class="br-search-input"
              data-sp-test="browser-home-input"
              aria-label="搜索内容"
              placeholder="输入搜索内容..."
              autocomplete="off"
              @input="onHomeInput"
            />
            <button v-if="homeInput" type="button" class="br-input-clear" data-sp-test="browser-home-clear" aria-label="清空搜索框" @click="clearHomeInput">×</button>
            <button type="button" class="br-search-btn" data-sp-test="browser-search-submit" aria-label="搜索" :disabled="aiSearching" @click="submitHomeSearch">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
            </button>
          </div>
        </form>
        <div v-if="homeError" class="br-inline-error" data-sp-test="browser-home-error" role="alert">{{ homeError }}</div>
        <p v-if="aiSearching" class="br-hint br-ai-hint" data-sp-test="browser-generate-loading" role="status">生成中…</p>
        <p v-else-if="aiNotice" class="br-hint br-ai-hint" data-sp-test="browser-generate-notice" role="status">{{ aiNotice }}</p>

        <template v-if="BROWSER_QUICK_LINKS.length > 0">
          <div class="br-section-title">快速搜索 <span>本地入口</span></div>
          <div class="br-quick-chips">
            <button
              v-for="(link, index) in BROWSER_QUICK_LINKS"
              :key="link.query"
              type="button"
              class="br-quick-chip"
              :data-sp-test="`browser-quick-${index}`"
              @click="quickSearch(link.query)"
            >
              <span aria-hidden="true">{{ link.icon }}</span> {{ link.label }}
            </button>
          </div>
        </template>

        <div class="br-section-title">
          <span>最近搜索</span>
          <button v-if="historyList.length > 0" type="button" class="br-text-btn" data-sp-test="browser-history-clear" @click="clearHistory">清空历史</button>
        </div>
        <div v-if="recentHistory.length > 0" class="br-history-list">
          <button
            v-for="(record, index) in recentHistory"
            :key="record.id"
            type="button"
            class="br-history-row"
            :data-sp-test="`browser-history-${index}`"
            @click="historySearch(record)"
          >
            <span class="br-history-clock" aria-hidden="true">🕘</span>
            <span class="br-history-query">{{ record.query }}</span>
            <span class="br-history-time">{{ record.time }}</span>
          </button>
        </div>
        <div v-else class="br-soft-empty" data-sp-test="browser-history-empty">还没有搜索记录，输入关键词开始搜索吧。</div>

        <div class="br-home-actions">
          <button type="button" class="br-ghost-btn" data-sp-test="browser-newtab-open" @click="openNewTab">＋ 新标签页</button>
        </div>

        <p class="br-hint">
          结果来自 AI 已保存的页面与历史搜索记录；所有搜索只在本机进行，不打开真实网页。
        </p>
      </section>

      <!-- 搜索结果 -->
      <section v-else-if="currentPage === 'results'" class="br-page" data-sp-test="browser-page-results">
        <div class="br-results-head">
          <div class="br-results-query">
            <span class="br-results-search-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
            </span>
            <span class="br-results-query-text" data-sp-test="browser-results-query">{{ ui.current.query }}</span>
          </div>
          <button type="button" class="br-text-btn" data-sp-test="browser-results-edit" @click="editSearch">修改搜索</button>
        </div>
        <div class="br-results-count" data-sp-test="browser-results-count">找到 {{ resultItems.length }} 个结果</div>
        <p v-if="aiSearching" class="br-hint br-ai-hint" data-sp-test="browser-generate-loading" role="status">生成中…</p>
        <p v-else-if="aiNotice" class="br-hint br-ai-hint" data-sp-test="browser-generate-notice" role="status">{{ aiNotice }}</p>

        <div v-if="resultItems.length > 0" class="br-results-list">
          <button
            v-for="(result, index) in resultItems"
            :key="result.id"
            type="button"
            class="br-result-card"
            :data-sp-test="`browser-result-${index}`"
            :aria-label="`打开结果：${result.title}`"
            @click="openResultFromList(result)"
          >
            <span class="br-result-url">{{ result.url || result.source }}</span>
            <span class="br-result-title">{{ result.title }}</span>
            <span class="br-result-preview">{{ result.preview }}</span>
            <span class="br-result-meta">
              <span class="br-tag" :class="result.origin === 'demo' ? 'br-tag--demo' : 'br-tag--ai'">{{ result.origin === 'demo' ? '演示' : 'AI 剧情' }}</span>
              <span class="br-result-source">{{ result.source }}</span>
              <span v-if="result.publishedAt" class="br-result-date">{{ result.publishedAt }}</span>
            </span>
          </button>
        </div>

        <div v-else class="br-empty" data-sp-test="browser-empty">
          <div class="br-empty-icon" aria-hidden="true">🔍</div>
          <div class="br-empty-title">没有找到与「{{ ui.current.query }}」相关的本地结果</div>
          <div class="br-empty-desc">试试更短的关键词，或修改搜索词；也可以让主 AI 在剧情里写入新的网页内容。</div>
          <div v-if="BROWSER_QUICK_LINKS.length > 0" class="br-empty-quicks">
            <button
              v-for="(link, index) in BROWSER_QUICK_LINKS.slice(0, 4)"
              :key="link.query"
              type="button"
              class="br-quick-chip"
              :data-sp-test="`browser-empty-quick-${index}`"
              @click="quickSearch(link.query)"
            >
              {{ link.icon }} {{ link.label }}
            </button>
          </div>
          <button type="button" class="br-ghost-btn" data-sp-test="browser-empty-edit" @click="editSearch">修改搜索词</button>
        </div>

        <p v-if="resultItems.length > 0" class="br-hint">以上为本地搜索命中的结果，链接仅作文本展示；不会打开外部网页。</p>
      </section>

      <!-- 页面详情 -->
      <section v-else-if="currentPage === 'detail' && detail" class="br-page" data-sp-test="browser-page-detail">
        <div class="br-detail-top">
          <button type="button" class="br-back-btn" data-sp-test="browser-back" @click="backFromDetail">
            <span aria-hidden="true">←</span> {{ ui.current.returnPage === 'bookmarks' ? '返回收藏' : '返回搜索结果' }}
          </button>
          <span class="br-tag" :class="detail.origin === 'demo' ? 'br-tag--demo' : 'br-tag--ai'">{{ originShort(detail.origin) }}</span>
        </div>

        <article class="br-article">
          <h2 class="br-article-title" data-sp-test="browser-detail-title">{{ detail.title }}</h2>
          <div class="br-article-meta">
            <span class="br-article-source">{{ detail.source }}</span>
            <span v-if="detail.author" class="br-article-author">{{ detail.author }}</span>
            <span v-if="detail.publishedAt" class="br-article-date">{{ detail.publishedAt }}</span>
          </div>
          <div class="br-article-url" data-sp-test="browser-detail-url">{{ detail.url || '本地页面 · 无外部链接' }}</div>

          <div class="br-image-placeholder" data-sp-test="browser-image-placeholder" role="img" :aria-label="detail.imageAlt || '配图占位'">
            <div class="br-image-glyph" aria-hidden="true">🖼️</div>
            <div class="br-image-caption">{{ detail.imageAlt || '配图占位 · 本地页面不加载外部图片' }}</div>
            <span class="br-image-badge">配图占位</span>
          </div>

          <div class="br-article-body" data-sp-test="browser-detail-body">
            <template v-for="(block, index) in detailBlocks" :key="index">
              <h3 v-if="block.type === 'heading'" class="br-block-heading" :class="`br-block-heading--${block.level || 2}`">{{ block.text }}</h3>
              <ul v-else-if="block.type === 'list'" class="br-block-list">
                <li v-for="(item, lineIndex) in block.text.split('\n')" :key="lineIndex">{{ item }}</li>
              </ul>
              <blockquote v-else-if="block.type === 'quote'" class="br-block-quote">{{ block.text }}</blockquote>
              <p v-else class="br-block-paragraph">{{ block.text }}</p>
            </template>
            <p v-if="detailBlocks.length === 0" class="br-block-paragraph">（这页没有正文内容）</p>
          </div>

          <div class="br-detail-actions">
            <button
              type="button"
              class="br-action-btn"
              :class="{ active: detailBookmarked }"
              data-sp-test="browser-bookmark-toggle"
              :aria-pressed="detailBookmarked"
              @click="toggleBookmark(detail)"
            >
              <span aria-hidden="true">{{ detailBookmarked ? '★' : '☆' }}</span> {{ detailBookmarked ? '已收藏' : '收藏' }}
            </button>
            <button type="button" class="br-action-btn" data-sp-test="browser-copy-link" @click="copyLink(detail)">
              <span aria-hidden="true">🔗</span> 复制链接
            </button>
            <button type="button" class="br-action-btn" data-sp-test="browser-share-open" @click="openShare">
              <span aria-hidden="true">📤</span> 分享给联系人
            </button>
            <button type="button" class="br-action-btn" data-sp-test="browser-back-to-results" @click="backFromDetail">
              <span aria-hidden="true">↩</span> 返回
            </button>
          </div>
        </article>

        <div v-if="relatedResults.length > 0" class="br-related">
          <div class="br-section-title">更多结果 <span>站内可点</span></div>
          <div class="br-related-list">
            <button
              v-for="(item, index) in relatedResults"
              :key="item.id"
              type="button"
              class="br-related-card"
              :data-sp-test="`browser-related-${index}`"
              @click="openRelated(item)"
            >
              <span class="br-related-url">{{ item.url || item.source }}</span>
              <span class="br-related-title">{{ item.title }}</span>
              <span class="br-related-meta"><span class="br-tag" :class="item.origin === 'demo' ? 'br-tag--demo' : 'br-tag--ai'">{{ originShort(item.origin) }}</span> {{ item.source }}</span>
            </button>
          </div>
        </div>

        <p class="br-hint">这是应用内「浏览器页面」视图：正文与配图为 AI 剧情写入的本地内容，不代表真实网站；外部链接只显示文本，可复制，不会打开。</p>
      </section>

      <!-- 收藏夹 -->
      <section v-else-if="currentPage === 'bookmarks'" class="br-page" data-sp-test="browser-page-bookmarks">
        <div class="br-bookmarks-head">
          <div>
            <div class="br-bookmarks-title">收藏夹 <span>{{ bookmarks.length }} 个页面</span></div>
            <div class="br-bookmarks-sub">收藏的页面快照保存在当前角色卡</div>
          </div>
          <button
            v-if="bookmarks.length > 0"
            type="button"
            class="br-text-btn br-text-btn--danger"
            data-sp-test="browser-bookmarks-clear"
            @click="askClearBookmarks"
          >清空收藏</button>
        </div>

        <div v-if="bookmarks.length > 0" class="br-bookmark-list">
          <div
            v-for="(item, index) in bookmarks"
            :key="item.id"
            class="br-bookmark-card"
            role="button"
            tabindex="0"
            :data-sp-test="`browser-bookmark-${index}`"
            :aria-label="`打开收藏：${item.title}`"
            @click="openBookmark(item)"
            @keydown.enter.prevent="openBookmark(item)"
          >
            <div class="br-bookmark-main">
              <span class="br-bookmark-url">{{ item.url || item.source }}</span>
              <span class="br-bookmark-title">{{ item.title }}</span>
              <span class="br-bookmark-preview">{{ item.preview }}</span>
              <span class="br-bookmark-meta">
                <span class="br-tag" :class="item.origin === 'demo' ? 'br-tag--demo' : 'br-tag--ai'">{{ originShort(item.origin) }}</span>
                {{ item.source }}
              </span>
            </div>
            <button
              type="button"
              class="br-bookmark-remove"
              :data-sp-test="`browser-bookmark-remove-${index}`"
              :aria-label="`取消收藏：${item.title}`"
              title="取消收藏"
              @click.stop="removeBookmarkItem(item)"
            >×</button>
          </div>
        </div>

        <div v-else class="br-empty" data-sp-test="browser-bookmarks-empty">
          <div class="br-empty-icon" aria-hidden="true">🔖</div>
          <div class="br-empty-title">还没有收藏</div>
          <div class="br-empty-desc">打开任意结果详情，点「收藏」会把页面快照收进这里；随时可以打开查看或取消收藏。</div>
          <button type="button" class="br-ghost-btn" data-sp-test="browser-bookmarks-gohome" @click="goHomePage">去搜索</button>
        </div>

        <p class="br-hint">收藏的是本地页面快照；即使搜索历史被清空，收藏仍会保留。</p>
      </section>
    </main>

    <!-- 底栏：首页 / 结果（仅详情）/ 收藏 / 关闭 全部真实可用 -->
    <nav class="br-nav" aria-label="浏览器导航">
      <button
        type="button"
        class="br-nav-item"
        :class="{ active: !showNewTab && currentPage === 'home' }"
        data-sp-test="browser-tab-home"
        @click="goHomePage"
      >
        <span class="br-nav-icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11.5 12 4l8 7.5" /><path d="M6.5 10.5V20h11v-9.5" /></svg>
        </span>
        <span class="br-nav-label">首页</span>
      </button>
      <button
        v-if="!showNewTab && currentPage === 'detail'"
        type="button"
        class="br-nav-item"
        data-sp-test="browser-tab-results"
        @click="backToResults"
      >
        <span class="br-nav-icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></svg>
        </span>
        <span class="br-nav-label">结果</span>
      </button>
      <button
        type="button"
        class="br-nav-item"
        :class="{ active: !showNewTab && currentPage === 'bookmarks' }"
        data-sp-test="browser-tab-bookmarks"
        @click="goBookmarks"
      >
        <span class="br-nav-icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4V4Z" /></svg>
        </span>
        <span class="br-nav-label">收藏</span>
      </button>
      <button
        type="button"
        class="br-nav-item"
        data-sp-test="browser-tab-close"
        title="关闭浏览器，返回手机首页"
        @click="closeBrowser"
      >
        <span class="br-nav-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </span>
        <span class="br-nav-label">关闭</span>
      </button>
    </nav>

    <!-- 清空收藏二次确认（应用内弹层） -->
    <div v-if="confirmClearBookmarks" class="br-overlay" data-sp-test="browser-bookmarks-clear-confirm" @click.self="cancelClearBookmarks">
      <section class="br-confirm" role="dialog" aria-modal="true" aria-label="确认清空收藏">
        <div class="br-confirm-icon" aria-hidden="true">🔖</div>
        <div class="br-confirm-title">清空全部收藏？</div>
        <div class="br-confirm-desc">将移除 {{ bookmarks.length }} 个已收藏的页面快照，无法恢复；搜索历史不受影响。</div>
        <div class="br-confirm-actions">
          <button type="button" class="br-ghost-btn" data-sp-test="browser-bookmarks-clear-cancel" @click="cancelClearBookmarks">取消</button>
          <button type="button" class="br-danger-btn" data-sp-test="browser-bookmarks-clear-confirm-btn" @click="doClearBookmarks">确认清空</button>
        </div>
      </section>
    </div>

    <!-- 分享给联系人（旧版「分享给」弹层；底部抽屉） -->
    <div v-if="shareOpen && detail" class="br-overlay br-overlay--sheet" data-sp-test="browser-share-panel" @click.self="closeShare">
      <section class="br-share-sheet" role="dialog" aria-modal="true" aria-label="分享给">
        <header class="br-share-head">
          <div class="br-share-head-text">
            <div class="br-share-title">分享给</div>
            <div class="br-share-sub">{{ detail.title }}</div>
          </div>
          <button type="button" class="br-share-close" data-sp-test="browser-share-close" aria-label="关闭分享面板" @click="closeShare">✕</button>
        </header>
        <div v-if="shareContacts.length > 0" class="br-share-list">
          <button
            v-for="(contact, index) in shareContacts"
            :key="contact.name"
            type="button"
            class="br-share-contact"
            :data-sp-test="`browser-share-contact-${index}`"
            :aria-label="`分享给 ${contact.name}`"
            @click="shareToContact(contact)"
          >
            <span class="br-share-avatar">
              <img
                v-if="contact.avatar"
                :src="contact.avatar"
                alt=""
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                @error="($event.target as HTMLImageElement).style.display = 'none'"
              />
              <span class="br-share-initial">{{ initialOf(contact.name) }}</span>
            </span>
            <span class="br-share-name">{{ contact.name }}</span>
            <span class="br-share-go" aria-hidden="true">分享 ›</span>
          </button>
        </div>
        <div v-else class="br-share-empty" data-sp-test="browser-share-empty">暂无联系人</div>
        <p class="br-share-hint">分享会把标题、预览、来源与链接复制到剪贴板，并打开与该联系人的聊天；不会自动发送消息。</p>
      </section>
    </div>

    <div v-if="toast" class="br-toast" data-sp-test="browser-toast" role="status">{{ toast }}</div>
  </div>
</template>

<style scoped>
.br-app {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #eaf5fe 0%, #f4f9ff 45%, #ffffff 100%);
  color: #3f5068;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
}
.br-app *,
.br-app *::before,
.br-app *::after {
  box-sizing: border-box;
}
.br-app button,
.br-app input {
  font-family: inherit;
}
.br-app input {
  user-select: text;
  -webkit-user-select: text;
}
.br-header {
  flex: none;
  padding: 36px 12px 7px;
  background: rgba(255, 255, 255, 0.72);
  border-bottom: 1px solid rgba(143, 184, 237, 0.22);
  backdrop-filter: blur(8px);
}
.br-tabs {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.br-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  max-width: 46%;
  height: 28px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 9px 9px 4px 4px;
  background: rgba(143, 184, 237, 0.1);
  color: #93a8c6;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.br-tab.active {
  background: #ffffff;
  border-color: rgba(143, 184, 237, 0.28);
  color: #5d84c5;
  box-shadow: 0 2px 5px rgba(108, 140, 213, 0.1);
}
.br-tab-dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #6b8fe0;
  opacity: 0.75;
}
.br-tab-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.br-tab-x {
  flex: none;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: rgba(143, 184, 237, 0.16);
  color: #6a88b8;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  margin-left: auto;
}
.br-address-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
}
.br-address {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid rgba(143, 184, 237, 0.28);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: inset 0 1px 3px rgba(107, 143, 224, 0.06);
}
.br-globe {
  flex: none;
  display: inline-flex;
  color: #8fb8ed;
}
.br-address-text {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 11px;
  color: #607a9d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.br-local-chip {
  flex: none;
  padding: 2px 6px;
  border-radius: 999px;
  background: #eef5ff;
  border: 1px solid rgba(143, 184, 237, 0.35);
  color: #7896c4;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.br-content {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 12px 13px 18px;
  scrollbar-width: thin;
  scrollbar-color: rgba(143, 184, 237, 0.5) transparent;
}
.br-page {
  display: flex;
  flex-direction: column;
  gap: 9px;
  animation: br-fade 0.18s ease;
}
@keyframes br-fade {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}
/* ---------- Logo / 首页 ---------- */
.br-home-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 22px 0 10px;
}
.br-logo {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 1px;
  font-size: 34px;
  font-weight: 700;
  letter-spacing: 3px;
  line-height: 1.2;
  color: #7fa8e8;
  text-shadow: 0 2px 14px rgba(120, 165, 235, 0.25);
  user-select: none;
}
.br-logo-letter {
  display: inline-block;
  background: linear-gradient(180deg, #8fb8ed 0%, #5b8bd9 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  /* 旧版：每个字母 0.12s 递增延迟、0.7s 淡入上移（animationDelay 由模板给）。 */
  opacity: 0;
  transform: translateY(12px);
  animation: br-letter-in 0.7s ease forwards;
}
@keyframes br-letter-in {
  to { opacity: 1; transform: translateY(0); }
}
.br-logo--small { font-size: 25px; letter-spacing: 2.4px; padding: 2px 0 4px; }
.br-home-tagline {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #98afcc;
}
.br-search-form { width: 100%; }
.br-search-box {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 38px;
  padding: 0 5px 0 13px;
  border: 1px solid rgba(143, 184, 237, 0.5);
  border-radius: 19px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 3px 12px rgba(107, 143, 224, 0.1);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.br-search-box:focus-within {
  border-color: #8fb8ed;
  box-shadow: 0 0 0 3px rgba(143, 184, 237, 0.18);
}
.br-search-box--home { height: 42px; border-radius: 21px; }
.br-search-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #3f5068;
  font-size: 12.5px;
  padding: 0;
}
.br-search-input::placeholder { color: #a8b9cf; }
.br-input-clear {
  flex: none;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: #edf4fd;
  color: #7f9bc3;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.br-search-btn {
  flex: none;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #8ab3ec, #5b8bd9);
  color: #ffffff;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(91, 139, 217, 0.3);
  transition: transform 0.12s ease;
  padding: 0;
}
.br-search-btn:active { transform: scale(0.93); }
.br-inline-error {
  padding: 5px 10px;
  border-radius: 9px;
  background: #fff0f0;
  color: #cf5a5a;
  font-size: 11px;
  line-height: 1.5;
}
.br-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 2px;
  padding: 0 2px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #7f97b7;
}
.br-section-title span { font-weight: 500; letter-spacing: 0; color: #a6b8d0; font-size: 10px; }
.br-quick-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.br-quick-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid rgba(143, 184, 237, 0.38);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  color: #5f7fa9;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 11px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.br-quick-chip:hover { background: #ffffff; border-color: #8fb8ed; }
.br-quick-chip:active { transform: scale(0.96); }
.br-history-list { display: flex; flex-direction: column; gap: 4px; }
.br-history-row {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  border: 1px solid rgba(143, 184, 237, 0.2);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.72);
  color: #536b8d;
  font-size: 11.5px;
  padding: 6px 9px;
  text-align: left;
  cursor: pointer;
}
.br-history-row:hover { background: #ffffff; border-color: rgba(143, 184, 237, 0.45); }
.br-history-clock { flex: none; font-size: 11px; opacity: 0.8; }
.br-history-query { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.br-history-time { flex: none; font-size: 9.5px; color: #9cb2ce; }
.br-text-btn {
  border: none;
  background: transparent;
  color: #6b8fe0;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 6px;
  white-space: nowrap;
}
.br-text-btn:hover { background: rgba(143, 184, 237, 0.14); }
.br-text-btn--danger { color: #d45b5b; }
.br-soft-empty {
  padding: 9px 10px;
  border: 1px dashed rgba(143, 184, 237, 0.36);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.55);
  color: #9cb0ca;
  font-size: 11px;
  text-align: center;
}
.br-home-actions { display: flex; justify-content: center; padding-top: 2px; }
.br-ghost-btn {
  border: 1px solid rgba(143, 184, 237, 0.45);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  color: #5f81b2;
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 15px;
  cursor: pointer;
  white-space: nowrap;
}
.br-ghost-btn:hover { background: #ffffff; border-color: #8fb8ed; }
.br-hint {
  margin: 2px 2px 0;
  font-size: 10.5px;
  line-height: 1.65;
  color: #9cb0ca;
  overflow-wrap: anywhere;
}
/* AI 搜索的 loading / 结果提示条（比普通提示更醒目一点）。 */
.br-ai-hint {
  margin: 4px 2px 0;
  padding: 5px 9px;
  border-radius: 8px;
  background: rgba(228, 238, 252, 0.7);
  border: 1px solid rgba(143, 184, 237, 0.4);
  color: #5c7fb0;
  font-size: 11px;
}
/* ---------- 新标签页 ---------- */
.br-newtab-head { display: flex; align-items: center; gap: 9px; padding: 2px 2px 0; }
.br-newtab-icon {
  flex: none;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  background: #ffffff;
  border: 1px solid rgba(143, 184, 237, 0.3);
  font-size: 17px;
  box-shadow: 0 2px 7px rgba(107, 143, 224, 0.08);
}
.br-newtab-title { font-size: 14px; font-weight: 700; color: #4d6b93; line-height: 1.4; }
.br-newtab-sub { font-size: 10px; color: #9db1cb; }
.br-quick-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
.br-quick-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 62px;
  padding: 7px 4px;
  border: 1px solid rgba(143, 184, 237, 0.32);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.9);
  color: #57749f;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 7px rgba(107, 143, 224, 0.06);
  transition: transform 0.12s ease, border-color 0.15s ease;
}
.br-quick-card:hover { border-color: #8fb8ed; }
.br-quick-card:active { transform: scale(0.97); }
.br-quick-icon { font-size: 19px; line-height: 1.2; }
.br-quick-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* ---------- 结果页 ---------- */
.br-results-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 2px 0; }
.br-results-query { display: flex; align-items: center; gap: 6px; min-width: 0; }
.br-results-search-icon { flex: none; display: inline-flex; color: #6b8fe0; }
.br-results-query-text { font-size: 15px; font-weight: 700; color: #44618b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.br-results-count { font-size: 10.5px; color: #93a8c6; padding: 0 2px; }
.br-results-list { display: flex; flex-direction: column; gap: 8px; }
.br-result-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  padding: 11px 12px 10px;
  border: 1px solid rgba(143, 184, 237, 0.34);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.94);
  text-align: left;
  cursor: pointer;
  color: inherit;
  box-shadow: 0 2px 9px rgba(107, 143, 224, 0.06);
  transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}
.br-result-card:hover { border-color: #8fb8ed; box-shadow: 0 4px 13px rgba(107, 143, 224, 0.11); }
.br-result-card:active { transform: scale(0.993); }
.br-result-url { font-size: 10px; line-height: 1.45; color: #8fb8ed; overflow-wrap: anywhere; }
.br-result-title { font-size: 14px; font-weight: 700; line-height: 1.45; color: #3b65b3; overflow-wrap: anywhere; }
.br-result-preview {
  font-size: 11.5px;
  line-height: 1.6;
  color: #7388a5;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.br-result-meta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 3px; font-size: 9.5px; color: #9db1cb; }
.br-tag {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
}
.br-tag--demo { background: #eef5ff; color: #6b8fe0; }
.br-tag--ai { background: #f1edff; color: #8470d8; }
.br-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 28px 16px;
  border: 1px dashed rgba(143, 184, 237, 0.5);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.66);
  text-align: center;
}
.br-empty-icon { font-size: 29px; line-height: 1.2; }
.br-empty-title { font-size: 13.5px; font-weight: 700; color: #4c6a92; line-height: 1.5; overflow-wrap: anywhere; }
.br-empty-desc { font-size: 11px; line-height: 1.65; color: #8da3c1; max-width: 250px; }
.br-empty-quicks { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 3px 0; }
/* ---------- 详情 ---------- */
.br-detail-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 1px 2px; }
.br-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #6b8fe0;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  padding: 4px 2px;
}
.br-back-btn:hover { color: #4f74cd; }
.br-article {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 13px 13px 14px;
  border: 1px solid rgba(143, 184, 237, 0.32);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(107, 143, 224, 0.06);
}
.br-article-title { margin: 0; font-size: 17px; font-weight: 800; line-height: 1.45; color: #344a68; overflow-wrap: anywhere; }
.br-article-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 10px; color: #93a8c6; }
.br-article-source { color: #6b8fe0; font-weight: 600; }
.br-article-url {
  padding: 4px 8px;
  border-radius: 8px;
  background: #f3f8ff;
  color: #8fb0dc;
  font-size: 10px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.br-image-placeholder {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 88px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px dashed rgba(143, 184, 237, 0.55);
  background: linear-gradient(135deg, #edf5ff 0%, #f8fbff 55%, #f3f7ff 100%);
  color: #86a3ca;
  text-align: center;
  overflow: hidden;
}
.br-image-placeholder::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 78% 24%, rgba(143, 184, 237, 0.22), transparent 42%), radial-gradient(circle at 18% 80%, rgba(190, 170, 235, 0.18), transparent 45%);
  pointer-events: none;
}
.br-image-glyph { font-size: 26px; line-height: 1.2; position: relative; }
.br-image-caption { position: relative; font-size: 10.5px; line-height: 1.55; max-width: 90%; overflow-wrap: anywhere; }
.br-image-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  color: #9cb2ce;
  font-size: 8.5px;
  font-weight: 600;
}
.br-article-body { display: flex; flex-direction: column; gap: 7px; padding-top: 2px; }
.br-block-heading { margin: 3px 0 0; font-size: 14px; font-weight: 700; line-height: 1.5; color: #3f5a82; overflow-wrap: anywhere; }
.br-block-heading--1 { font-size: 15px; }
.br-block-heading--3 { font-size: 12.5px; color: #5a739a; }
.br-block-paragraph { margin: 0; font-size: 12.5px; line-height: 1.82; color: #4c6282; white-space: pre-line; overflow-wrap: anywhere; }
.br-block-list { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 3px; font-size: 12.5px; line-height: 1.7; color: #4c6282; }
.br-block-list li { overflow-wrap: anywhere; }
.br-block-list li::marker { color: #8fb8ed; }
.br-block-quote {
  margin: 0;
  padding: 6px 10px;
  border-left: 3px solid #a9c6f0;
  border-radius: 0 9px 9px 0;
  background: #f5f9ff;
  font-size: 12px;
  line-height: 1.7;
  color: #617c9f;
  overflow-wrap: anywhere;
}
.br-detail-actions { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 4px; }
.br-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px solid rgba(143, 184, 237, 0.42);
  border-radius: 999px;
  background: #ffffff;
  color: #5d80b3;
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 12px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.br-action-btn:hover { background: #f4f9ff; border-color: #8fb8ed; }
.br-action-btn:active { transform: scale(0.96); }
.br-action-btn.active { background: #fff8e8; border-color: #f0d28a; color: #b78a28; }
.br-related { display: flex; flex-direction: column; gap: 7px; }
.br-related-list { display: flex; flex-direction: column; gap: 6px; }
.br-related-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid rgba(143, 184, 237, 0.28);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.86);
  text-align: left;
  cursor: pointer;
  color: inherit;
}
.br-related-card:hover { border-color: #8fb8ed; background: #ffffff; }
.br-related-url { font-size: 9.5px; color: #9bbce8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.br-related-title { font-size: 12px; font-weight: 700; color: #4169b0; line-height: 1.45; overflow-wrap: anywhere; }
.br-related-meta { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; font-size: 9px; color: #9db1cb; }
/* ---------- 收藏 ---------- */
.br-bookmarks-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 2px 2px 0; }
.br-bookmarks-title { font-size: 15px; font-weight: 700; color: #44618b; line-height: 1.4; }
.br-bookmarks-title span { font-size: 10px; font-weight: 500; color: #93a8c6; margin-left: 4px; }
.br-bookmarks-sub { font-size: 10px; color: #9cb0ca; margin-top: 1px; }
.br-bookmark-list { display: flex; flex-direction: column; gap: 7px; }
.br-bookmark-card {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 10px 9px 10px 12px;
  border: 1px solid rgba(143, 184, 237, 0.32);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 2px 9px rgba(107, 143, 224, 0.06);
  cursor: pointer;
}
.br-bookmark-card:hover { border-color: #8fb8ed; }
.br-bookmark-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.br-bookmark-url { font-size: 9.5px; color: #9bbce8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.br-bookmark-title { font-size: 13px; font-weight: 700; color: #3b65b3; line-height: 1.45; overflow-wrap: anywhere; }
.br-bookmark-preview {
  font-size: 11px;
  line-height: 1.6;
  color: #7388a5;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.br-bookmark-meta { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; margin-top: 2px; font-size: 9px; color: #9db1cb; }
.br-bookmark-remove {
  flex: none;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 50%;
  background: #f1f6fd;
  color: #809bc1;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.br-bookmark-remove:hover { background: #fff0f0; color: #d45b5b; }
/* ---------- 底栏 ---------- */
.br-nav {
  flex: none;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  padding: 6px 6px 9px;
  background: rgba(255, 255, 255, 0.96);
  border-top: 1px solid rgba(143, 184, 237, 0.28);
  box-shadow: 0 -3px 10px rgba(107, 143, 224, 0.06);
  z-index: 20;
}
.br-nav-item {
  position: relative;
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border: none;
  background: transparent;
  color: #9cb0ca;
  font-size: 10px;
  font-weight: 600;
  padding: 4px 2px 3px;
  cursor: pointer;
  border-radius: 10px;
  min-width: 0;
  transition: color 0.15s ease, background 0.15s ease;
}
.br-nav-item:hover { background: rgba(143, 184, 237, 0.1); }
.br-nav-item.active { color: #6b8fe0; }
.br-nav-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 18px;
  height: 2px;
  border-radius: 2px;
  background: #8fb8ed;
}
.br-nav-icon { display: inline-flex; align-items: center; justify-content: center; height: 18px; }
.br-nav-label { line-height: 1.2; }
/* ---------- 弹层 / toast ---------- */
.br-overlay {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(42, 61, 90, 0.32);
  backdrop-filter: blur(2px);
}
.br-confirm {
  width: min(280px, 100%);
  padding: 17px 16px 14px;
  border-radius: 16px;
  background: #ffffff;
  text-align: center;
  box-shadow: 0 12px 34px rgba(42, 61, 90, 0.24);
}
.br-confirm-icon { font-size: 24px; line-height: 1.2; margin-bottom: 4px; }
.br-confirm-title { font-size: 14.5px; font-weight: 700; color: #3f5a82; margin-bottom: 5px; }
.br-confirm-desc { font-size: 11.5px; line-height: 1.65; color: #8da3c1; overflow-wrap: anywhere; }
.br-confirm-actions { display: flex; justify-content: center; gap: 8px; margin-top: 12px; }
.br-danger-btn {
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #e57b7b, #d45b5b);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 15px;
  cursor: pointer;
  box-shadow: 0 3px 8px rgba(212, 91, 91, 0.25);
}
/* ---------- 分享给联系人（底部抽屉） ---------- */
.br-overlay--sheet {
  align-items: flex-end;
  padding: 0;
}
.br-share-sheet {
  width: 100%;
  max-height: 72%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 16px 16px 0 0;
  background: #ffffff;
  box-shadow: 0 -10px 30px rgba(42, 61, 90, 0.24);
  animation: br-sheet-up 0.22s ease;
}
@keyframes br-sheet-up {
  from { transform: translateY(18px); opacity: 0.6; }
  to { transform: translateY(0); opacity: 1; }
}
.br-share-head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 13px 14px 8px 16px;
  border-bottom: 1px solid rgba(143, 184, 237, 0.22);
}
.br-share-head-text { min-width: 0; flex: 1 1 auto; }
.br-share-title { font-size: 14px; font-weight: 700; color: #3f5a82; line-height: 1.4; }
.br-share-sub {
  font-size: 10.5px;
  line-height: 1.5;
  color: #93a8c6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.br-share-close {
  flex: none;
  width: 24px;
  height: 24px;
  border: 1px solid rgba(143, 184, 237, 0.35);
  border-radius: 50%;
  background: #ffffff;
  color: #6a88b8;
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.br-share-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 12px 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  scrollbar-width: thin;
}
.br-share-contact {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 9px;
  border: 1px solid rgba(143, 184, 237, 0.22);
  border-radius: 12px;
  background: #fbfdff;
  color: #4c6a92;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
}
.br-share-contact:hover { background: #f2f8ff; border-color: rgba(143, 184, 237, 0.5); }
.br-share-avatar {
  flex: none;
  position: relative;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(150deg, #a9c6ff 0%, #7da2f5 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
}
.br-share-avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.br-share-initial { font-size: 13px; font-weight: 700; color: #ffffff; line-height: 1; }
.br-share-name { flex: 1 1 auto; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.br-share-go { flex: none; font-size: 10.5px; font-weight: 600; color: #6b8fe0; white-space: nowrap; }
.br-share-empty {
  flex: none;
  padding: 30px 16px;
  color: #9cb0ca;
  font-size: 12px;
  text-align: center;
}
.br-share-hint {
  flex: none;
  margin: 0;
  padding: 7px 16px 12px;
  font-size: 10px;
  line-height: 1.6;
  color: #9cb0ca;
}
.br-toast {
  position: absolute;
  left: 50%;
  bottom: 68px;
  transform: translateX(-50%);
  z-index: 70;
  max-width: calc(100% - 32px);
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(37, 55, 82, 0.92);
  color: #ffffff;
  font-size: 11px;
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 4px 14px rgba(37, 55, 82, 0.22);
  pointer-events: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
@media (prefers-reduced-motion: reduce) {
  .br-page { animation: none; }
  .br-logo-letter { animation: none; opacity: 1; transform: none; }
  .br-share-sheet { animation: none; }
}
</style>
