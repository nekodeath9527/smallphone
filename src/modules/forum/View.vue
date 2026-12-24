<script setup lang="ts">
/**
 * 论坛（旧 V6.19 浅色主题）：附近 / 发现 / 热搜 + 置顶、搜索、发帖、帖子详情、
 * 点赞、楼中楼评论回复、删除自己的帖子/评论。数据在本模块 `state.modules.forum`。
 *
 * 与旧版逐项对齐的补充（0.2.4）：
 * - 顶部右侧「刷新」（旧版 navbar 的 refresh-btn）：旧版重新请求 AI，新版无外部 API，
 *   改为「重新载入本机 state + 清空搜索 + 回顶」，语义是让 AI ingest 的新内容立刻可见；
 * - 发帖成功后立即打开该帖详情（旧版发布成功即进入帖子详情）。
 * 1.0.0 补充（与旧版 V6.19 fetchForumDataFromAi 对应）：顶部新增「AI 刷新」，
 *   走「设置 → API 配置」的外部 AI 生成 2–5 条新帖并经 ingestForum 入库。
 */
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import { generateForumPosts } from './generation';
import {
  FORUM_CATEGORIES,
  FORUM_TABS,
  addForumComment,
  buildForumDetailView,
  buildForumListViewModel,
  createInitialForumState,
  deleteForumComment,
  deleteForumPost,
  formatForumClock,
  normalizeForumState,
  publishForumPost,
  recordForumView,
  toggleForumLike,
  type ForumActionResult,
  type ForumComment,
  type ForumCommentNode,
  type ForumState,
  type ForumUserBoard,
} from './view-model';

const MODULE_ID = 'forum';

const userName = computed(() => {
  return resolvePhoneUserDisplayName(phoneStore.state?.profile?.user);
});

function ensureForumState(): void {
  const card = phoneStore.state;
  if (!card) return;
  const raw = getModuleState<unknown>(card, MODULE_ID, undefined);
  if (raw === undefined || raw === null) {
    setModuleState(card, MODULE_ID, createInitialForumState());
    scheduleSave();
    return;
  }
  // 0.2.5：旧卡已落盘的演示/测试残留（forum-demo-*）在打开时经 normalize 剔除并写回。
  const normalized = normalizeForumState(raw);
  try {
    if (JSON.stringify(normalized) !== JSON.stringify(raw)) {
      setModuleState(card, MODULE_ID, normalized);
      scheduleSave();
    }
  } catch {
    setModuleState(card, MODULE_ID, normalized);
    scheduleSave();
  }
}
ensureForumState();

const forumState = computed<ForumState>(() => normalizeForumState(phoneStore.state?.modules?.forum));

function commit(next: ForumState): void {
  const card = phoneStore.state;
  if (!card) return;
  setModuleState(card, MODULE_ID, next);
  scheduleSave();
}

function applyResult(result: ForumActionResult): boolean {
  if (!result.ok) return false;
  commit(result.state);
  return true;
}

// ---- 页面状态 ----
const activeTab = ref<ForumUserBoard>('nearby');
const searchQuery = ref('');
const selectedPostId = ref<string | null>(null);
const publishOpen = ref(false);
const confirmState = ref<null | { kind: 'post' | 'comment'; postId: string; commentId?: string; label: string }>(null);
const toast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = ''; }, 1800);
}

function initialOf(name: string): string {
  return Array.from(String(name || '').trim())[0] || '匿';
}

const listModel = computed(() => buildForumListViewModel(forumState.value, { tab: activeTab.value, query: searchQuery.value }));
const detail = computed(() => (selectedPostId.value ? buildForumDetailView(forumState.value, selectedPostId.value) : null));
const isDetail = computed(() => selectedPostId.value !== null);

const listScrollRef = ref<HTMLElement | null>(null);
const detailScrollRef = ref<HTMLElement | null>(null);
const commentInputRef = ref<HTMLTextAreaElement | null>(null);
const publishTitleRef = ref<HTMLInputElement | null>(null);
let listScrollTop = 0;

/**
 * 根楼 id → 该楼的跟评是否被收起。
 * 旧版根楼只显示「N 条跟评 ›」，点开才看跟评；新版默认全部展开（不藏用户内容），
 * 但保留同样的收起/展开入口。
 */
const collapsedThreads = ref<Record<string, boolean>>({});

const commentRows = computed<Array<{ node: ForumCommentNode; index: number; key: string; depth: number; root: boolean }>>(() => {
  const rows: Array<{ node: ForumCommentNode; index: number; key: string; depth: number; root: boolean }> = [];
  const walk = (nodes: ForumCommentNode[], rootKey: string | null): void => {
    for (const node of nodes) {
      const root = node.floor !== null;
      const key = root ? node.comment.id : rootKey;
      if (!root && key && collapsedThreads.value[key]) continue;
      rows.push({ node, index: rows.length, key: node.comment.id, depth: node.depth, root });
      if (node.children.length > 0) walk(node.children, key);
    }
  };
  if (detail.value) walk(detail.value.comments, null);
  return rows;
});

function countFollowers(node: ForumCommentNode): number {
  return node.children.reduce((sum, child) => sum + 1 + countFollowers(child), 0);
}

function toggleThread(commentId: string): void {
  collapsedThreads.value = { ...collapsedThreads.value, [commentId]: !collapsedThreads.value[commentId] };
}

function selectTab(tab: ForumUserBoard): void {
  activeTab.value = tab;
  if (searchQuery.value) searchQuery.value = '';
  if (listScrollRef.value) listScrollRef.value.scrollTop = 0;
}

function clearSearch(): void {
  searchQuery.value = '';
  if (listScrollRef.value) listScrollRef.value.scrollTop = 0;
}

function onListScroll(): void {
  if (listScrollRef.value) listScrollTop = listScrollRef.value.scrollTop;
}

function openPost(postId: string): void {
  if (!selectedPostId.value) {
    if (listScrollRef.value) listScrollTop = listScrollRef.value.scrollTop;
    const next = recordForumView(forumState.value, postId);
    if (next !== forumState.value) commit(next);
  }
  selectedPostId.value = postId;
  replyTarget.value = null;
  commentDraft.value = '';
  commentError.value = '';
  commentErrorField.value = '';
  nextTick(() => {
    detailScrollRef.value?.scrollTo({ top: 0 });
  });
}

function backFromDetail(): void {
  selectedPostId.value = null;
  replyTarget.value = null;
  commentDraft.value = '';
  commentError.value = '';
  commentErrorField.value = '';
  nextTick(() => {
    if (listScrollRef.value) listScrollRef.value.scrollTop = listScrollTop;
  });
}

function onBack(): void {
  if (isDetail.value) backFromDetail();
  else goHome();
}

/** 顶部刷新：重新载入本机已持久化的论坛状态（旧版为重新请求 AI）。 */
function refresh(): void {
  commit(normalizeForumState(phoneStore.state?.modules?.forum, { now: Date.now() }));
  searchQuery.value = '';
  if (listScrollRef.value) listScrollRef.value.scrollTop = 0;
  showToast('已刷新');
}

// ---- AI 刷新（1.0.0：外部 AI 生成新帖，与旧版 fetchForumDataFromAi 对应） ----
const generating = ref(false);
const generateNotice = ref('');
const generateNoticeOk = ref(false);
let alive = true;

async function runGenerate(): Promise<void> {
  if (generating.value) return;
  generating.value = true;
  generateNotice.value = '';
  generateNoticeOk.value = false;
  try {
    const result = await generateForumPosts();
    if (!alive) return; // 组件可能已卸载：不碰已卸载的 DOM
    if (result.ok) {
      generateNoticeOk.value = true;
      generateNotice.value = '已通过 AI 生成新内容';
      showToast('已通过 AI 生成新内容');
    } else {
      generateNoticeOk.value = false;
      generateNotice.value = result.error ?? '生成失败，请稍后再试。';
    }
  } catch (error) {
    if (!alive) return;
    generateNoticeOk.value = false;
    generateNotice.value = error instanceof Error ? error.message : String(error);
  } finally {
    if (alive) generating.value = false;
  }
}

onUnmounted(() => {
  alive = false;
});

// ---- 发布新帖 ----
const draft = reactive({
  title: '',
  board: 'nearby' as ForumUserBoard,
  category: '',
  content: '',
});
const formError = ref('');
const formField = ref<'' | 'title' | 'content' | 'category' | 'board'>('');

function resetDraft(): void {
  draft.title = '';
  draft.board = activeTab.value;
  draft.category = '';
  draft.content = '';
  formError.value = '';
  formField.value = '';
}

function openPublish(): void {
  resetDraft();
  draft.board = activeTab.value;
  publishOpen.value = true;
  nextTick(() => publishTitleRef.value?.focus());
}

function closePublish(): void {
  publishOpen.value = false;
  formError.value = '';
  formField.value = '';
}

function setDraftBoard(board: ForumUserBoard): void {
  draft.board = board;
  if (formField.value === 'board') { formField.value = ''; formError.value = ''; }
}

function toggleCategory(category: string): void {
  draft.category = draft.category === category ? '' : category;
  if (formField.value === 'category') { formField.value = ''; formError.value = ''; }
}

function onDraftInput(field: 'title' | 'content' | 'category' | 'board'): void {
  if (formField.value === field) { formField.value = ''; formError.value = ''; }
}

/** 旧版发布按钮在标题/正文齐备前是 disabled 的；分类在新版为可选（旧版必填，这里放宽）。 */
const publishReady = computed(() => draft.title.trim() !== '' && draft.content.trim() !== '');

function submitPublish(): void {
  const result = publishForumPost(forumState.value, { ...draft, author: userName.value }, Date.now());
  if (!result.ok) {
    formError.value = result.error;
    formField.value = result.field ?? '';
    return;
  }
  const board = result.post?.board;
  if (!board || board === 'pinned') { formError.value = '请选择发布板块'; return; }
  commit(result.state);
  activeTab.value = board;
  searchQuery.value = '';
  publishOpen.value = false;
  resetDraft();
  showToast('发布成功');
  // 旧版发帖成功后立刻进入该帖详情页。
  if (result.post) {
    selectedPostId.value = result.post.id;
    replyTarget.value = null;
    commentDraft.value = '';
    nextTick(() => detailScrollRef.value?.scrollTo({ top: 0 }));
  } else {
    selectedPostId.value = null;
    nextTick(() => listScrollRef.value?.scrollTo({ top: 0 }));
  }
}

// ---- 详情：点赞 / 删除 ----
function toggleLike(postId: string): void {
  const next = toggleForumLike(forumState.value, postId);
  if (next !== forumState.value) commit(next);
}

function askDeletePost(): void {
  if (!detail.value?.isOwn || !selectedPostId.value) return;
  confirmState.value = { kind: 'post', postId: selectedPostId.value, label: detail.value.post.post.title };
}

function askDeleteComment(commentId: string): void {
  if (!selectedPostId.value) return;
  const node = commentRows.value.find(row => row.node.comment.id === commentId)?.node;
  if (!node || !node.comment.isOwn) return;
  confirmState.value = { kind: 'comment', postId: selectedPostId.value, commentId, label: `${node.comment.name} 的评论` };
}

function cancelConfirm(): void {
  confirmState.value = null;
}

function confirmDelete(): void {
  const pending = confirmState.value;
  if (!pending) return;
  if (pending.kind === 'post') {
    const result = deleteForumPost(forumState.value, pending.postId);
    if (!result.ok) { showToast(result.error); confirmState.value = null; return; }
    commit(result.state);
    confirmState.value = null;
    selectedPostId.value = null;
    replyTarget.value = null;
    commentDraft.value = '';
    showToast('帖子已删除');
    nextTick(() => { if (listScrollRef.value) listScrollRef.value.scrollTop = Math.min(listScrollTop, listScrollRef.value.scrollHeight); });
    return;
  }
  if (pending.commentId) {
    const removed = forumState.value.posts[pending.postId]?.comments.find(comment => comment.id === pending.commentId);
    const result = deleteForumComment(forumState.value, pending.postId, pending.commentId);
    if (!result.ok) { showToast(result.error); confirmState.value = null; return; }
    commit(result.state);
    if (removed && replyTarget.value && replyTarget.value.name === removed.name && (!replyTarget.value.time || replyTarget.value.time === removed.time)) {
      replyTarget.value = null;
    }
    showToast('评论已删除');
  }
  confirmState.value = null;
}

// ---- 详情：评论 / 回复 ----
const commentDraft = ref('');
const replyTarget = ref<{ name: string; time: string } | null>(null);
const commentError = ref('');
const commentErrorField = ref('');

function startReply(comment: ForumComment): void {
  replyTarget.value = { name: comment.name, time: comment.time };
  commentError.value = '';
  nextTick(() => {
    commentInputRef.value?.focus();
  });
}

function cancelReply(): void {
  replyTarget.value = null;
  commentError.value = '';
}

function submitComment(): void {
  if (!selectedPostId.value) return;
  const content = commentDraft.value.trim();
  if (!content) {
    commentError.value = '请输入评论内容';
    commentErrorField.value = 'content';
    commentInputRef.value?.focus();
    return;
  }
  const result = addForumComment(
    forumState.value,
    selectedPostId.value,
    {
      content,
      name: userName.value,
      time: formatForumClock(),
      replyTo: replyTarget.value ? { name: replyTarget.value.name, time: replyTarget.value.time } : null,
    },
    { now: Date.now() },
  );
  if (!result.ok) {
    commentError.value = result.error;
    commentErrorField.value = 'content';
    return;
  }
  commit(result.state);
  commentDraft.value = '';
  replyTarget.value = null;
  commentError.value = '';
  commentErrorField.value = '';
  showToast('评论成功');
  nextTick(() => {
    if (detailScrollRef.value) detailScrollRef.value.scrollTop = detailScrollRef.value.scrollHeight;
  });
}

onMounted(() => {
  // 若首屏时角色卡状态尚未稳定，再兜底播种一次（幂等）。
  ensureForumState();
});
</script>

<template>
  <div class="spf-root" data-sp-test="forum-app">
    <header class="spf-header">
      <button
        type="button"
        class="spf-back"
        :data-sp-test="isDetail ? 'forum-detail-back' : 'forum-back'"
        :aria-label="isDetail ? '返回帖子列表' : '返回首页'"
        :title="isDetail ? '返回帖子列表' : '返回首页'"
        @click="onBack"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <h1 class="spf-header-title">{{ isDetail ? '帖子详情' : '论坛' }}</h1>
      <button
        v-if="!isDetail"
        type="button"
        class="spf-refresh"
        data-sp-test="forum-refresh"
        aria-label="刷新论坛"
        title="刷新论坛"
        @click="refresh"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
      </button>
      <button
        v-if="!isDetail"
        type="button"
        class="spf-ai-generate"
        data-sp-test="forum-generate"
        :disabled="generating"
        :aria-label="generating ? '正在生成论坛内容' : 'AI 刷新论坛'"
        :title="generating ? '正在生成…' : 'AI 刷新（用外部 AI 生成新帖子）'"
        @click="runGenerate"
      >{{ generating ? '生成中…' : 'AI 刷新' }}</button>
      <span v-else class="spf-header-side" aria-hidden="true"></span>
    </header>
    <div
      v-if="generateNotice && !isDetail"
      class="spf-generate-notice"
      :class="{ ok: generateNoticeOk, error: !generateNoticeOk }"
      role="status"
      data-sp-test="forum-generate-notice"
    >{{ generateNotice }}</div>

    <!-- ============ 列表 ============ -->
    <template v-if="!isDetail">
      <div class="spf-tabbar" role="tablist" aria-label="论坛分区">
        <button
          v-for="tab in FORUM_TABS"
          :key="tab.id"
          type="button"
          role="tab"
          class="spf-tab"
          :class="{ active: activeTab === tab.id }"
          :aria-selected="activeTab === tab.id && !searchQuery"
          :data-sp-test="'forum-tab-' + tab.id"
          @click="selectTab(tab.id)"
        >
          <span class="spf-tab-icon" aria-hidden="true">{{ tab.id === 'nearby' ? '📍' : tab.id === 'discover' ? '🧭' : '🔥' }}</span>
          {{ tab.label }}
        </button>
      </div>

      <div class="spf-searchbar">
        <span class="spf-search-icon" aria-hidden="true">🔍</span>
        <input
          v-model="searchQuery"
          class="spf-search-input"
          type="search"
          inputmode="search"
          enterkeyhint="search"
          placeholder="搜索帖子、作者或分类…"
          aria-label="搜索帖子"
          data-sp-test="forum-search-input"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="spf-search-clear"
          data-sp-test="forum-search-clear"
          aria-label="清除搜索"
          @click="clearSearch"
        >×</button>
      </div>

      <div ref="listScrollRef" class="spf-scroll" data-sp-test="forum-list" @scroll.passive="onListScroll">
        <!-- 搜索态提示 -->
        <div v-if="listModel.isSearching" class="spf-search-summary" data-sp-test="forum-search-summary">
          “{{ listModel.query }}” 的搜索结果 <b>{{ listModel.total }}</b> 条
          <button type="button" class="spf-link" data-sp-test="forum-search-clear-inline" @click="clearSearch">清除</button>
        </div>

        <!-- 置顶（普通态所有 tab 顶部都展示，跟旧版一致） -->
        <template v-if="!listModel.isSearching">
          <article
            v-for="(view, i) in listModel.pinned"
            :key="view.post.id"
            class="spf-card spf-card-pinned"
            :data-sp-test="'forum-post-' + i"
            :data-post-id="view.post.id"
            tabindex="0"
            role="button"
            :aria-label="view.post.title"
            @click="openPost(view.post.id)"
            @keydown.enter.self.prevent="openPost(view.post.id)"
          >
            <div class="spf-pinned-head">
              <span class="spf-pin-mark" aria-hidden="true">📌</span>
              <span class="spf-pin-label">置顶</span>
            </div>
            <h2 class="spf-card-title">{{ view.post.title }}</h2>
            <p class="spf-card-excerpt">{{ view.excerpt || '（暂无正文）' }}</p>
            <div class="spf-card-meta">
              <span class="spf-author">{{ view.post.author }}</span>
              <span v-if="view.post.category" class="spf-cat spf-cat-official">{{ view.post.category }}</span>
              <span class="spf-time">{{ view.timeLabel }}</span>
            </div>
            <div class="spf-card-stats">
              <span class="spf-stat">👁 {{ view.post.views }}</span>
              <span class="spf-stat">💬 {{ view.commentCount }}</span>
              <button
                type="button"
                class="spf-stat spf-like"
                :class="{ liked: view.liked }"
                :data-sp-test="'forum-like-' + i"
                :aria-label="view.liked ? '取消赞' : '点赞'"
                :aria-pressed="view.liked"
                @click.stop="toggleLike(view.post.id)"
              >{{ view.liked ? '❤️' : '🤍' }} {{ view.likeCount }}</button>
            </div>
          </article>
        </template>

        <!-- 当前 tab / 搜索结果 -->
        <article
          v-for="(view, j) in listModel.posts"
          :key="view.post.id"
          class="spf-card"
          :class="{ 'spf-card-trending': activeTab === 'trending' && !listModel.isSearching }"
          :data-sp-test="'forum-post-' + (listModel.pinned.length + j)"
          :data-post-id="view.post.id"
          tabindex="0"
          role="button"
          :aria-label="view.post.title"
          @click="openPost(view.post.id)"
          @keydown.enter.self.prevent="openPost(view.post.id)"
        >
          <div class="spf-card-row">
            <div v-if="activeTab === 'trending' && !listModel.isSearching" class="spf-rank" :class="'spf-rank-' + (j + 1)" aria-label="热搜第 {{ j + 1 }} 名">{{ j + 1 }}</div>
            <div class="spf-card-main">
              <div class="spf-title-line">
                <h2 class="spf-card-title">{{ view.post.title }}</h2>
                <span v-if="view.isPinned" class="spf-pin-mark" aria-hidden="true">📌</span>
              </div>
              <p class="spf-card-excerpt">{{ view.excerpt || '（暂无正文）' }}</p>
              <div class="spf-card-meta">
                <span class="spf-avatar-dot" aria-hidden="true">{{ view.authorInitial }}</span>
                <span class="spf-author">{{ view.post.author }}</span>
                <span v-if="view.post.category" class="spf-cat" :class="{ 'spf-cat-official': view.post.category === '官方公告' }">{{ view.post.category }}</span>
                <span class="spf-time">{{ view.timeLabel }}</span>
              </div>
              <div class="spf-card-stats">
                <span v-if="view.isPinned" class="spf-stat spf-pin-stat">置顶</span>
                <span class="spf-stat">👁 {{ view.post.views }}</span>
                <span class="spf-stat">💬 {{ view.commentCount }}</span>
                <button
                  type="button"
                  class="spf-stat spf-like"
                  :class="{ liked: view.liked }"
                  :data-sp-test="'forum-like-' + (listModel.pinned.length + j)"
                  :aria-label="view.liked ? '取消赞' : '点赞'"
                  :aria-pressed="view.liked"
                  @click.stop="toggleLike(view.post.id)"
                >{{ view.liked ? '❤️' : '🤍' }} {{ view.likeCount }}</button>
                <span v-if="view.post.hot" class="spf-stat spf-stat-hot">🔥 {{ view.post.hot }}</span>
              </div>
            </div>
          </div>
        </article>

        <!-- 空态 -->
        <div v-if="listModel.empty" class="spf-empty" data-sp-test="forum-empty">
          <template v-if="listModel.isSearching">
            <div class="spf-empty-icon" aria-hidden="true">🔎</div>
            <p>没有找到与“{{ listModel.query }}”相关的帖子</p>
            <p class="spf-empty-sub">换个关键词，或者清除搜索看看{{ activeTab === 'nearby' ? '附近' : activeTab === 'discover' ? '发现' : '热搜' }}。</p>
            <button type="button" class="spf-outline-btn" data-sp-test="forum-empty-clear" @click="clearSearch">清除搜索</button>
          </template>
          <template v-else>
            <div class="spf-empty-icon" aria-hidden="true">🗒️</div>
            <p>这个板块还没有帖子</p>
            <p class="spf-empty-sub">来发第一帖，让这里热闹起来吧。</p>
            <button type="button" class="spf-outline-btn" data-sp-test="forum-empty-publish" @click="openPublish">发表新帖</button>
          </template>
        </div>

        <p v-if="!listModel.isSearching && !listModel.empty" class="spf-footnote">
          共 {{ listModel.counts.pinned }} 条置顶 · 附近 {{ listModel.counts.nearby }} · 发现 {{ listModel.counts.discover }} · 热搜 {{ listModel.counts.trending }}
        </p>
      </div>

      <!-- 右下角发帖：旧版蓝色渐变悬浮胶囊 -->
      <button
        type="button"
        class="spf-fab"
        data-sp-test="forum-publish-open"
        aria-label="发表新帖"
        @click="openPublish"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
        <span>发表新帖</span>
      </button>
    </template>

    <!-- ============ 帖子详情 ============ -->
    <template v-else>
      <div ref="detailScrollRef" class="spf-detail-scroll" data-sp-test="forum-detail">
        <template v-if="detail">
          <article class="spf-detail-card">
            <div class="spf-detail-title-line">
              <h2 class="spf-detail-title">{{ detail.post.post.title }}</h2>
              <span v-if="detail.post.isPinned" class="spf-pin-tag">置顶</span>
            </div>
            <div class="spf-card-meta spf-detail-meta">
              <span class="spf-avatar-dot" aria-hidden="true">{{ detail.post.authorInitial }}</span>
              <span class="spf-author">{{ detail.post.post.author }}</span>
              <span v-if="detail.post.post.category" class="spf-cat" :class="{ 'spf-cat-official': detail.post.post.category === '官方公告' }">{{ detail.post.post.category }}</span>
              <span class="spf-time">{{ detail.post.timeLabel }}</span>
            </div>
            <div class="spf-detail-content">{{ detail.post.post.content || '（暂无正文）' }}</div>
            <div class="spf-detail-stats">
              <span class="spf-stat" data-sp-test="forum-detail-views">👁 {{ detail.post.post.views }} 浏览</span>
              <button
                type="button"
                class="spf-stat spf-like"
                :class="{ liked: detail.post.liked }"
                data-sp-test="forum-detail-like"
                :aria-pressed="detail.post.liked"
                :aria-label="detail.post.liked ? '取消赞' : '点赞'"
                @click="toggleLike(detail.post.post.id)"
              >{{ detail.post.liked ? '❤️' : '🤍' }} {{ detail.post.likeCount }} 赞</button>
              <span class="spf-stat" data-sp-test="forum-detail-comment-count">💬 {{ detail.commentCount }} 评论</span>
              <button
                v-if="detail.isOwn"
                type="button"
                class="spf-danger-link"
                data-sp-test="forum-post-delete"
                @click="askDeletePost"
              >删除帖子</button>
            </div>
            <div v-if="detail.isOwn" class="spf-own-note">这是你发布的帖子 · 仅你可见此删除入口</div>
          </article>

          <section class="spf-comments" aria-label="评论区">
            <div class="spf-comments-head">
              <h3>评论区 <span class="spf-comments-count">{{ detail.commentCount }}</span></h3>
              <span class="spf-comments-hint">按时间排列 · 支持楼中楼</span>
            </div>
            <div v-if="commentRows.length === 0" class="spf-empty-small" data-sp-test="forum-comments-empty">
              还没有评论，来坐第一楼吧。
            </div>
            <div v-else class="spf-thread">
              <article
                v-for="row in commentRows"
                :key="row.key"
                class="spf-comment"
                :class="{ 'spf-comment-child': row.depth > 0, 'spf-comment-own': row.node.comment.isOwn }"
                :data-sp-test="'forum-comment-row-' + row.index"
                :data-comment-id="row.node.comment.id"
                :data-depth="row.depth"
              >
                <div class="spf-comment-head">
                  <span class="spf-avatar-dot spf-avatar-small" aria-hidden="true">{{ initialOf(row.node.comment.name) }}</span>
                  <span class="spf-comment-name">{{ row.node.comment.name }}</span>
                  <span v-if="row.node.comment.isOwn" class="spf-me-tag">我</span>
                  <span v-if="row.root" class="spf-floor">{{ row.node.floor }}楼</span>
                  <span v-else class="spf-floor spf-floor-reply">跟评</span>
                  <span class="spf-comment-time">{{ row.node.comment.time || '刚刚' }}</span>
                </div>
                <p class="spf-comment-text">
                  <span v-if="row.node.replyToName" class="spf-reply-at">回复 @{{ row.node.replyToName }}：</span>{{ row.node.comment.c }}
                </p>
                <div class="spf-comment-actions">
                  <button
                    type="button"
                    class="spf-reply-btn"
                    :data-sp-test="'forum-reply-btn-' + row.index"
                    @click.stop="startReply(row.node.comment)"
                  >回复</button>
                  <button
                    v-if="row.root && row.node.children.length > 0"
                    type="button"
                    class="spf-thread-toggle"
                    :data-sp-test="'forum-thread-toggle-' + row.index"
                    :aria-expanded="!collapsedThreads[row.node.comment.id]"
                    @click.stop="toggleThread(row.node.comment.id)"
                  >
                    {{ collapsedThreads[row.node.comment.id] ? '展开' : '收起' }} {{ countFollowers(row.node) }} 条跟评
                    {{ collapsedThreads[row.node.comment.id] ? '›' : '⌃' }}
                  </button>
                  <button
                    v-if="row.node.comment.isOwn"
                    type="button"
                    class="spf-reply-btn spf-reply-btn-danger"
                    :data-sp-test="'forum-comment-delete-' + row.index"
                    @click.stop="askDeleteComment(row.node.comment.id)"
                  >删除</button>
                </div>
              </article>
            </div>
          </section>
          <div class="spf-detail-bottom-space" aria-hidden="true"></div>
        </template>
        <div v-else class="spf-empty">
          <div class="spf-empty-icon" aria-hidden="true">📭</div>
          <p>帖子不存在或已被删除</p>
          <button type="button" class="spf-outline-btn" data-sp-test="forum-detail-back-fallback" @click="backFromDetail">返回帖子列表</button>
        </div>
      </div>

      <div v-if="detail" class="spf-composer" data-sp-test="forum-composer">
        <div v-if="replyTarget" class="spf-reply-tip" data-sp-test="forum-reply-tip">
          <span>回复 <b>@{{ replyTarget.name }}</b><template v-if="replyTarget.time"> · {{ replyTarget.time }}</template></span>
          <button type="button" data-sp-test="forum-reply-cancel" aria-label="取消回复" @click="cancelReply">取消</button>
        </div>
        <div class="spf-composer-row">
          <textarea
            ref="commentInputRef"
            v-model="commentDraft"
            class="spf-comment-input"
            data-sp-test="forum-comment-input"
            rows="1"
            maxlength="600"
            placeholder="发表你的看法…"
            aria-label="评论内容"
            @input="commentError = ''; commentErrorField = ''"
            @keydown.ctrl.enter.prevent="submitComment"
            @keydown.meta.enter.prevent="submitComment"
          ></textarea>
          <button type="button" class="spf-comment-submit" data-sp-test="forum-comment-submit" @click="submitComment">发送</button>
        </div>
        <div v-if="commentError" class="spf-comment-error" role="alert" data-sp-test="forum-comment-error">{{ commentError }}</div>
      </div>
    </template>

    <!-- ============ 发布新帖弹层 ============ -->
    <div v-if="publishOpen" class="spf-overlay" data-sp-test="forum-publish-modal" @click.self="closePublish">
      <div class="spf-sheet" role="dialog" aria-modal="true" aria-label="发布新帖">
        <div class="spf-sheet-head">
          <span class="spf-sheet-title">发布新帖</span>
          <button type="button" class="spf-sheet-close" data-sp-test="forum-publish-close" aria-label="关闭" @click="closePublish">×</button>
        </div>
        <div class="spf-sheet-body">
          <label class="spf-field-label">发布到哪个板块</label>
          <div class="spf-board-row" role="group" aria-label="发布板块">
            <button
              v-for="tab in FORUM_TABS"
              :key="tab.id"
              type="button"
              class="spf-board-btn"
              :class="{ active: draft.board === tab.id }"
              :aria-pressed="draft.board === tab.id"
              :data-sp-test="'forum-board-' + tab.id"
              @click="setDraftBoard(tab.id)"
            >{{ tab.id === 'nearby' ? '📍' : tab.id === 'discover' ? '🧭' : '🔥' }} {{ tab.label }}</button>
          </div>
          <div class="spf-field">
            <label class="spf-field-label" for="forum-title-input">标题 <span class="spf-required">*</span></label>
            <input
              id="forum-title-input"
              ref="publishTitleRef"
              v-model="draft.title"
              type="text"
              class="spf-input"
              :class="{ invalid: formField === 'title' }"
              data-sp-test="forum-title-input"
              maxlength="48"
              :aria-invalid="formField === 'title'"
              placeholder="给帖子起个标题"
              @input="onDraftInput('title')"
            />
          </div>
          <div class="spf-field">
            <label class="spf-field-label">分类标签 <span class="spf-optional">（可选）</span></label>
            <div class="spf-cat-row" role="group" aria-label="分类标签">
              <button
                v-for="(category, idx) in FORUM_CATEGORIES"
                :key="category"
                type="button"
                class="spf-cat-chip"
                :class="{ active: draft.category === category }"
                :aria-pressed="draft.category === category"
                :data-sp-test="'forum-category-' + idx"
                @click="toggleCategory(category)"
              >{{ category }}</button>
            </div>
          </div>
          <div class="spf-field">
            <label class="spf-field-label" for="forum-content-input">正文 <span class="spf-required">*</span></label>
            <textarea
              id="forum-content-input"
              v-model="draft.content"
              class="spf-textarea"
              :class="{ invalid: formField === 'content' }"
              data-sp-test="forum-content-input"
              rows="5"
              maxlength="2000"
              :aria-invalid="formField === 'content'"
              placeholder="分享你的想法…"
              @input="onDraftInput('content')"
            ></textarea>
            <div class="spf-char-count">{{ draft.content.length }} / 2000</div>
          </div>
          <div v-if="formError" class="spf-form-error" role="alert" data-sp-test="forum-form-error">{{ formError }}</div>
        </div>
        <div class="spf-sheet-foot">
          <button type="button" class="spf-cancel-btn" data-sp-test="forum-publish-cancel" @click="closePublish">取消</button>
          <button
            type="button"
            class="spf-primary-btn"
            data-sp-test="forum-submit"
            :disabled="!publishReady"
            :aria-disabled="!publishReady"
            @click="submitPublish"
          >发布</button>
        </div>
      </div>
    </div>

    <!-- ============ 删除确认 ============ -->
    <div v-if="confirmState" class="spf-overlay" data-sp-test="forum-delete-dialog" @click.self="cancelConfirm">
      <div class="spf-confirm" role="alertdialog" aria-modal="true" aria-label="删除确认">
        <div class="spf-confirm-icon" aria-hidden="true">🗑️</div>
        <h3 class="spf-confirm-title">{{ confirmState.kind === 'post' ? '删除这条帖子？' : '删除这条评论？' }}</h3>
        <p class="spf-confirm-text">
          <template v-if="confirmState.kind === 'post'">「{{ confirmState.label }}」以及下面的评论会一起删除，无法恢复。</template>
          <template v-else>{{ confirmState.label }} 删除后不可恢复；它下面的跟评会变成独立评论。</template>
        </p>
        <div class="spf-confirm-actions">
          <button type="button" class="spf-cancel-btn" data-sp-test="forum-delete-cancel" @click="cancelConfirm">再想想</button>
          <button type="button" class="spf-danger-btn" data-sp-test="forum-delete-confirm" @click="confirmDelete">确认删除</button>
        </div>
      </div>
    </div>

    <!-- toast -->
    <div v-if="toast" class="spf-toast" role="status" data-sp-test="forum-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.spf-root {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #eaf3fd 0%, #eef3f8 22%, #f0f2f5 48%, #f0f2f5 100%);
  color: #1f2a3d;
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.spf-root * { box-sizing: border-box; }
.spf-root button { font-family: inherit; }

/* 顶部（状态栏 36px 留白 + 旧式带头部） */
.spf-header {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: center;
  padding: 40px 12px 8px;
  min-height: 84px;
}
.spf-back {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  color: #5b7cfa;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(70, 100, 180, 0.12);
  transition: transform 0.15s ease;
}
.spf-back:active { transform: scale(0.93); }
.spf-header-title {
  margin: 0;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.spf-header-side { width: 34px; justify-self: end; }
.spf-refresh {
  width: 34px;
  height: 34px;
  justify-self: end;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  color: #5b7cfa;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(70, 100, 180, 0.12);
  transition: transform 0.15s ease;
}
.spf-refresh:active { transform: scale(0.93) rotate(45deg); }
.spf-ai-generate {
  grid-column: 1 / -1;
  grid-row: 2;
  justify-self: end;
  margin-top: 4px;
  height: 26px;
  padding: 0 12px;
  border: 1px solid #c9d8f5;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  color: #4f6ef0;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(70, 100, 180, 0.1);
  transition: transform 0.15s ease, background 0.15s ease;
}
.spf-ai-generate:active { transform: scale(0.96); }
.spf-ai-generate:disabled { opacity: 0.6; cursor: not-allowed; }
.spf-generate-notice {
  margin: 0 12px 4px;
  padding: 5px 10px;
  border-radius: 9px;
  font-size: 11px;
  line-height: 1.5;
}
.spf-generate-notice.ok { background: #e9f8ef; border: 1px solid #bfe8cd; color: #2e7d4f; }
.spf-generate-notice.error { background: #fff1f0; border: 1px solid #ffd9d5; color: #b83a3a; }

/* tabs */
.spf-tabbar {
  flex: 0 0 auto;
  display: flex;
  background: #fff;
  border-bottom: 1px solid #e9edf3;
  margin: 0 12px;
  border-radius: 14px 14px 0 0;
  box-shadow: 0 2px 10px rgba(70, 100, 160, 0.05);
}
.spf-tab {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 11px 0 10px;
  border: none;
  background: transparent;
  color: #9aa3b2;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.18s ease;
}
.spf-tab-icon { font-size: 12px; line-height: 1; filter: grayscale(1); opacity: 0.7; }
.spf-tab.active { color: #4f6ef0; }
.spf-tab.active .spf-tab-icon { filter: none; opacity: 1; }
.spf-tab.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 26px;
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(90deg, #6c8cd5, #4a6fbf);
  transform: translateX(-50%);
}

/* 搜索 */
.spf-searchbar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 8px 12px 0;
  padding: 0 10px;
  height: 36px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid #e6ecf5;
  box-shadow: 0 1px 4px rgba(70, 100, 160, 0.05);
}
.spf-search-icon { font-size: 12px; opacity: 0.65; flex: none; }
.spf-search-input {
  flex: 1;
  min-width: 0;
  height: 34px;
  border: none;
  outline: none;
  background: transparent;
  color: #26364e;
  font-size: 12.5px;
  font-family: inherit;
}
.spf-search-input::placeholder { color: #a2adbd; }
.spf-search-input::-webkit-search-cancel-button { display: none; }
.spf-search-clear {
  flex: none;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: #eef2f9;
  color: #7b8aa0;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 列表滚动区 */
.spf-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px 88px;
  scrollbar-width: thin;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.spf-search-summary {
  font-size: 11.5px;
  color: #7b8aa0;
  padding: 2px 2px;
  display: flex;
  align-items: center;
  gap: 5px;
}
.spf-search-summary b { color: #4f6ef0; font-weight: 700; }
.spf-link {
  border: none;
  background: transparent;
  color: #4f6ef0;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 4px;
}

/* 帖子卡片 */
.spf-card {
  flex: 0 0 auto;
  background: #fff;
  border-radius: 12px;
  padding: 12px 13px 11px;
  border: 1px solid rgba(108, 140, 213, 0.1);
  box-shadow: 0 2px 9px rgba(70, 100, 160, 0.06);
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
  outline: none;
}
.spf-card:hover { transform: translateY(-1px); box-shadow: 0 5px 14px rgba(70, 100, 160, 0.11); border-color: rgba(108, 140, 213, 0.26); }
.spf-card:active { transform: scale(0.996); }
.spf-card:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 2px; }
.spf-card-pinned {
  background: #edf1fb;
  border: 1px solid #6c8cd5;
  box-shadow: 0 2px 10px rgba(108, 140, 213, 0.14);
  position: relative;
}
.spf-pinned-head { display: flex; align-items: center; gap: 4px; margin-bottom: 3px; }
.spf-pin-mark { font-size: 11px; line-height: 1; }
.spf-pin-label {
  font-size: 10px;
  font-weight: 700;
  color: #4f6ef0;
  background: rgba(108, 140, 213, 0.14);
  padding: 1px 7px;
  border-radius: 999px;
  letter-spacing: 0.4px;
}
.spf-card-row { display: flex; align-items: flex-start; gap: 9px; }
.spf-card-main { flex: 1; min-width: 0; }
.spf-title-line { display: flex; align-items: flex-start; gap: 5px; }
.spf-card-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.45;
  color: #22304a;
  overflow-wrap: anywhere;
}
.spf-card-excerpt {
  margin: 4px 0 6px;
  font-size: 12px;
  line-height: 1.65;
  color: #5e6c80;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.spf-card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px 7px;
  font-size: 11px;
  color: #7d8ca3;
  min-width: 0;
}
.spf-avatar-dot {
  flex: none;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  background: linear-gradient(135deg, #cfe0ff, #e7dbff);
  color: #4563b0;
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  overflow: hidden;
}
.spf-avatar-small { width: 22px; height: 22px; font-size: 10.5px; }
.spf-author { font-weight: 600; color: #56677f; max-width: 90px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.spf-cat {
  display: inline-flex;
  align-items: center;
  padding: 1px 7px;
  border-radius: 999px;
  background: #eef4ff;
  color: #4f6ef0;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.55;
  white-space: nowrap;
}
.spf-cat-official { background: #e2ecff; color: #2f5dc9; }
.spf-time { color: #9aa6b8; font-size: 10.5px; margin-left: auto; white-space: nowrap; }
.spf-card-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: 8px;
  font-size: 10.5px;
  color: #8b98ad;
}
.spf-stat { display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }
.spf-like {
  border: none;
  background: transparent;
  color: #8b98ad;
  font-size: 10.5px;
  padding: 2px 4px;
  margin: -2px -4px;
  border-radius: 7px;
  cursor: pointer;
  line-height: 1.4;
  transition: background 0.15s ease, color 0.15s ease;
}
.spf-like:hover { background: #f2f6ff; }
.spf-like.liked { color: #e0527c; font-weight: 600; }
.spf-like:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 1px; }
.spf-stat-hot { color: #f4643e; font-weight: 600; margin-left: auto; }
.spf-pin-stat { color: #4f6ef0; font-weight: 700; background: #eef3ff; padding: 1px 6px; border-radius: 6px; }

/* 热搜排名 */
.spf-rank {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: #f1f4fa;
  color: #8a97ab;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 800;
  margin-top: 1px;
}
.spf-rank-1 { background: linear-gradient(135deg, #ff8a6b, #ff5f6d); color: #fff; box-shadow: 0 2px 6px rgba(255, 95, 109, 0.3); }
.spf-rank-2 { background: linear-gradient(135deg, #ffb36b, #f7903a); color: #fff; }
.spf-rank-3 { background: linear-gradient(135deg, #ffd36b, #f6bf3d); color: #fff; }

/* 空态 */
.spf-empty {
  padding: 36px 16px 20px;
  text-align: center;
  color: #7c8aa0;
  font-size: 13px;
}
.spf-empty-icon { font-size: 30px; margin-bottom: 6px; opacity: 0.8; }
.spf-empty p { margin: 3px 0; }
.spf-empty-sub { font-size: 11.5px; color: #9ba7b8; line-height: 1.6; }
.spf-outline-btn {
  margin-top: 12px;
  padding: 7px 18px;
  border-radius: 999px;
  border: 1px solid #b9ccff;
  background: #fff;
  color: #4f6ef0;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.spf-outline-btn:active { transform: scale(0.97); }
.spf-empty-small {
  padding: 20px 8px;
  text-align: center;
  font-size: 12px;
  color: #9aa6b8;
  background: #f8fafc;
  border: 1px dashed #e2e8f0;
  border-radius: 12px;
}
.spf-footnote { margin: 4px 2px 0; text-align: center; font-size: 10.5px; color: #a3adbb; }

/* 右下角发帖 */
.spf-fab {
  position: absolute;
  right: 14px;
  bottom: 16px;
  z-index: 25;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #6c8cd5, #4a6fbf);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.2px;
  box-shadow: 0 5px 16px rgba(74, 111, 191, 0.42);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.spf-fab:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(74, 111, 191, 0.46); }
.spf-fab:active { transform: scale(0.95); }
.spf-fab:focus-visible { outline: 2px solid #294d9e; outline-offset: 2px; }

/* 详情 */
.spf-detail-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 12px 16px;
  scrollbar-width: thin;
}
.spf-detail-card {
  background: #fff;
  border-radius: 16px;
  padding: 15px 14px 13px;
  border: 1px solid rgba(108, 140, 213, 0.12);
  box-shadow: 0 3px 12px rgba(70, 100, 160, 0.07);
}
.spf-detail-title-line { display: flex; align-items: flex-start; gap: 6px; }
.spf-detail-title { margin: 0; font-size: 18px; line-height: 1.4; font-weight: 800; color: #1e2c47; overflow-wrap: anywhere; }
.spf-pin-tag {
  flex: none;
  margin-top: 3px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #e6efff;
  color: #4669d8;
  font-size: 10px;
  font-weight: 700;
}
.spf-detail-meta { margin-top: 9px; }
.spf-detail-content {
  margin-top: 10px;
  padding: 11px 12px;
  border-radius: 12px;
  background: #f7f9fc;
  border: 1px solid #eef2f8;
  color: #36475e;
  font-size: 13px;
  line-height: 1.78;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.spf-detail-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px 12px;
  margin-top: 11px;
  font-size: 11px;
  color: #7d8ca3;
}
.spf-danger-link {
  margin-left: auto;
  border: none;
  background: transparent;
  color: #d45b5b;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  padding: 3px 5px;
  border-radius: 7px;
}
.spf-danger-link:hover { background: #fff1f0; }
.spf-own-note { margin-top: 6px; font-size: 10px; color: #a3adbb; text-align: right; }

/* 评论 */
.spf-comments { margin-top: 14px; }
.spf-comments-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 3px 7px; }
.spf-comments-head h3 { margin: 0; font-size: 13.5px; font-weight: 700; color: #26364e; display: flex; align-items: center; gap: 6px; }
.spf-comments-count { font-size: 10px; font-weight: 700; color: #4f6ef0; background: #eef3ff; border-radius: 999px; padding: 1px 7px; }
.spf-comments-hint { font-size: 10px; color: #a1acba; }
.spf-thread { display: flex; flex-direction: column; gap: 7px; }
.spf-comment {
  background: #fff;
  border: 1px solid #edf1f6;
  border-radius: 12px;
  padding: 9px 11px 8px;
  box-shadow: 0 1px 4px rgba(70, 100, 160, 0.04);
}
.spf-comment-child {
  margin-left: 16px;
  background: #fafcff;
  border-left: 2px solid #dbe7ff;
  border-radius: 4px 12px 12px 4px;
}
.spf-comment-own { background: #f6f9ff; border-color: #dfe9ff; }
.spf-comment-head { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; }
.spf-comment-name { font-size: 12px; font-weight: 700; color: #36475e; overflow-wrap: anywhere; max-width: 120px; }
.spf-me-tag { font-size: 9px; font-weight: 700; color: #4f6ef0; background: #eaf1ff; border-radius: 4px; padding: 0 4px; line-height: 1.5; }
.spf-floor { font-size: 10px; color: #8b98ad; background: #f2f5fa; border-radius: 5px; padding: 1px 5px; }
.spf-floor-reply { color: #6b8fe0; background: #eff4ff; }
.spf-comment-time { margin-left: auto; font-size: 10px; color: #a1acba; white-space: nowrap; }
.spf-comment-text { margin: 5px 0 3px; font-size: 12.5px; line-height: 1.7; color: #43536a; white-space: pre-wrap; overflow-wrap: anywhere; }
.spf-reply-at { color: #3f6bd8; font-weight: 600; }
.spf-comment-actions { display: flex; align-items: center; gap: 4px; margin-top: 2px; }
.spf-reply-btn {
  border: none;
  background: transparent;
  color: #7d8ca3;
  font-size: 10.5px;
  font-weight: 600;
  padding: 3px 6px;
  border-radius: 6px;
  cursor: pointer;
}
.spf-reply-btn:hover { background: #f0f4fb; color: #4f6ef0; }
.spf-reply-btn-danger:hover { background: #fff1f0; color: #d45b5b; }
.spf-thread-toggle {
  border: none;
  background: transparent;
  color: #3f6bd8;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 6px;
  border-radius: 6px;
  cursor: pointer;
}
.spf-thread-toggle:hover { background: #eef4ff; }
.spf-detail-bottom-space { height: 4px; }

/* 底部固定评论输入 */
.spf-composer {
  flex: 0 0 auto;
  padding: 7px 12px 10px;
  background: rgba(255, 255, 255, 0.92);
  border-top: 1px solid #e7ecf4;
  backdrop-filter: blur(10px);
  box-shadow: 0 -3px 12px rgba(70, 100, 160, 0.06);
}
.spf-reply-tip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  padding: 4px 8px;
  border-radius: 8px;
  background: #eef4ff;
  color: #5b6f92;
  font-size: 10.5px;
}
.spf-reply-tip b { color: #3f6bd8; font-weight: 700; }
.spf-reply-tip button { border: none; background: transparent; color: #4f6ef0; font-size: 10.5px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
.spf-composer-row { display: flex; align-items: flex-end; gap: 7px; }
.spf-comment-input {
  flex: 1;
  min-width: 0;
  min-height: 38px;
  max-height: 76px;
  padding: 8px 11px;
  border-radius: 12px;
  border: 1px solid #dde6f2;
  background: #f8fafd;
  color: #283950;
  font-size: 12.5px;
  line-height: 1.55;
  resize: none;
  outline: none;
  font-family: inherit;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.spf-comment-input:focus { border-color: #9cb6f2; background: #fff; }
.spf-comment-input::placeholder { color: #a6b2c2; }
.spf-comment-submit {
  flex: none;
  height: 36px;
  padding: 0 15px;
  border: none;
  border-radius: 11px;
  background: linear-gradient(135deg, #6c8cd5, #4a6fbf);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 3px 9px rgba(74, 111, 191, 0.3);
}
.spf-comment-submit:active { transform: scale(0.96); }
.spf-comment-error { margin-top: 5px; font-size: 10.5px; color: #d45b5b; }

/* 弹层 */
.spf-overlay {
  position: absolute;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 18px;
  background: rgba(24, 35, 58, 0.42);
  backdrop-filter: blur(4px);
  animation: spf-fade 0.16s ease-out;
}
@keyframes spf-fade { from { opacity: 0; } to { opacity: 1; } }
.spf-sheet {
  width: 100%;
  max-width: 330px;
  max-height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 14px 44px rgba(20, 35, 70, 0.3);
  overflow: hidden;
  animation: spf-pop 0.18s ease-out;
}
@keyframes spf-pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
.spf-sheet-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 15px 10px;
  border-bottom: 1px solid #f0f3f8;
}
.spf-sheet-title { font-size: 14px; font-weight: 700; color: #23314a; }
.spf-sheet-close {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: #f2f5fa;
  color: #7e8da3;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.spf-sheet-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 15px 4px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  scrollbar-width: thin;
}
.spf-field { display: flex; flex-direction: column; gap: 4px; }
.spf-field-label { font-size: 11px; font-weight: 600; color: #6b7a91; letter-spacing: 0.2px; }
.spf-required { color: #e0527c; }
.spf-optional { color: #a3adbb; font-weight: 400; }
.spf-board-row { display: flex; gap: 6px; }
.spf-board-btn {
  flex: 1;
  padding: 7px 4px;
  border-radius: 10px;
  border: 1px solid #e2e8f2;
  background: #f8fafc;
  color: #6b7a91;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.spf-board-btn.active { border-color: #6c8cd5; background: #edf3ff; color: #3f62cc; box-shadow: 0 1px 5px rgba(108, 140, 213, 0.18); }
.spf-input, .spf-textarea {
  width: 100%;
  border: 1px solid #dde6f2;
  border-radius: 11px;
  background: #f8fafd;
  color: #24344c;
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}
.spf-input { height: 38px; padding: 0 11px; }
.spf-textarea { padding: 9px 11px; resize: none; line-height: 1.65; min-height: 88px; }
.spf-input:focus, .spf-textarea:focus { border-color: #9cb6f2; background: #fff; box-shadow: 0 0 0 3px rgba(108, 140, 213, 0.12); }
.spf-input::placeholder, .spf-textarea::placeholder { color: #a6b2c2; }
.spf-input.invalid, .spf-textarea.invalid { border-color: #f0a4a4; background: #fff8f8; box-shadow: 0 0 0 3px rgba(224, 82, 124, 0.08); }
.spf-cat-row { display: flex; flex-wrap: wrap; gap: 5px; }
.spf-cat-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #e2e8f2;
  background: #f8fafc;
  color: #6b7a91;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.spf-cat-chip.active { border-color: #8fb0ef; background: #eef4ff; color: #3f62cc; }
.spf-char-count { text-align: right; font-size: 10px; color: #a3adbb; margin-top: -2px; }
.spf-form-error {
  padding: 7px 10px;
  border-radius: 9px;
  background: #fff1f0;
  border: 1px solid #ffd9d5;
  color: #b83a3a;
  font-size: 11.5px;
  line-height: 1.5;
}
.spf-sheet-foot {
  flex: none;
  display: flex;
  gap: 8px;
  padding: 9px 15px 13px;
  border-top: 1px solid #f0f3f8;
}
.spf-cancel-btn {
  flex: 1;
  height: 37px;
  border-radius: 11px;
  border: 1px solid #e2e8f2;
  background: #f8fafc;
  color: #6b7a91;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.spf-primary-btn {
  flex: 1.5;
  height: 37px;
  border: none;
  border-radius: 11px;
  background: linear-gradient(135deg, #6c8cd5, #4a6fbf);
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 3px 10px rgba(74, 111, 191, 0.3);
}
.spf-primary-btn:active { transform: scale(0.98); }
.spf-primary-btn:disabled { opacity: 0.5; cursor: not-allowed; box-shadow: none; }
.spf-danger-btn {
  flex: 1.5;
  height: 37px;
  border: none;
  border-radius: 11px;
  background: #d45b5b;
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}
.spf-confirm {
  width: 100%;
  max-width: 280px;
  border-radius: 20px;
  background: #fff;
  padding: 18px 16px 14px;
  text-align: center;
  box-shadow: 0 14px 44px rgba(20, 35, 70, 0.3);
  animation: spf-pop 0.18s ease-out;
}
.spf-confirm-icon { font-size: 26px; margin-bottom: 4px; }
.spf-confirm-title { margin: 0 0 5px; font-size: 15px; font-weight: 700; color: #23314a; }
.spf-confirm-text { margin: 0 0 13px; font-size: 11.5px; line-height: 1.7; color: #7b8aa0; overflow-wrap: anywhere; }
.spf-confirm-actions { display: flex; gap: 8px; }

/* toast */
.spf-toast {
  position: absolute;
  top: 92px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 70;
  max-width: 80%;
  padding: 7px 15px;
  border-radius: 999px;
  background: rgba(34, 48, 74, 0.9);
  color: #fff;
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 4px 14px rgba(20, 35, 70, 0.25);
  animation: spf-fade 0.18s ease-out;
}

@media (max-width: 350px) {
  .spf-header { padding-left: 8px; padding-right: 8px; }
  .spf-tabbar, .spf-searchbar { margin-left: 8px; margin-right: 8px; }
  .spf-scroll, .spf-detail-scroll { padding-left: 8px; padding-right: 8px; }
  .spf-card { padding-left: 10px; padding-right: 10px; }
  .spf-composer { padding-left: 8px; padding-right: 8px; }
  .spf-fab { right: 10px; bottom: 12px; }
}
</style>
