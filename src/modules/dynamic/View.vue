<script setup lang="ts">
/**
 * 动态（旧 V6.19 浅蓝玻璃/粉色卡片 + 手机底栏）。
 * 底栏 5 项都是真实页面：首页 / 发现 / ＋发布 / 通知 / 我的；
 * 旧 F6 已修复：「我的」进入当前用户个人主页，绝不回手机首页。
 * 数据在 state.modules.dynamic；所有交互本地持久化，不调外部 API。
 * 1.0.0 补充（与旧版 V6.19 fetchDynamicDataFromAi 对应）：顶部新增「AI 刷新」，
 *   走「设置 → API 配置」的外部 AI 生成 2–4 条新动态并经 ingestDynamic 入库。
 */
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { goHome, openConversation, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import { generateDynamicPosts } from './generation';
import {
  DYNAMIC_DEFAULT_SIGNATURE,
  DYNAMIC_DISCOVER_FILTERS,
  DYNAMIC_PROFILE_TABS,
  addDynamicComment,
  buildDynamicDiscoverViewModel,
  buildDynamicFeedViewModel,
  buildDynamicNotificationsViewModel,
  buildDynamicPostDetailViewModel,
  buildDynamicProfileViewModel,
  createInitialDynamicState,
  deleteDynamicComment,
  deleteDynamicPost,
  formatDynamicClock,
  formatDynamicCount,
  initialOf,
  isFollowingDynamicProfile,
  markAllDynamicNotificationsRead,
  markDynamicNotificationRead,
  normalizeProfileTab,
  normalizeDynamicState,
  publishDynamicPost,
  toggleDynamicFollow,
  toggleDynamicLike,
  toggleDynamicShare,
  toggleDynamicBookmark,
  updateDynamicProfile,
  type DynamicActionResult,
  type DynamicComment,
  type DynamicDiscoverFilter,
  type DynamicMainView,
  type DynamicNotificationView,
  type DynamicProfileTab,
  type DynamicState,
  type DynamicViewName,
} from './view-model';

const MODULE_ID = 'dynamic';

const userName = computed(() => {
  return resolvePhoneUserDisplayName(phoneStore.state?.profile?.user);
});

function ensureDynamicState(): void {
  const card = phoneStore.state;
  if (!card) return;
  const raw = getModuleState<unknown>(card, MODULE_ID, undefined);
  if (raw === undefined || raw === null) {
    setModuleState(card, MODULE_ID, createInitialDynamicState(userName.value, Date.now()));
    scheduleSave();
    return;
  }
  // 0.2.5：旧卡已落盘的演示/测试残留（dyn-demo-* 等）在打开时经 normalize 剔除并写回。
  const normalized = normalizeDynamicState(raw, { userName: userName.value });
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
ensureDynamicState();

const dynamicState = computed<DynamicState>(() => normalizeDynamicState(phoneStore.state?.modules?.dynamic, { userName: userName.value }));

function commit(next: DynamicState): void {
  const card = phoneStore.state;
  if (!card) return;
  setModuleState(card, MODULE_ID, next);
  scheduleSave();
}

function applyResult(result: DynamicActionResult): boolean {
  if (!result.ok) return false;
  commit(result.state);
  return true;
}

// ---- 页面 / 视图状态 ----
const view = ref<DynamicViewName>('home');
const profileName = ref('');
const profileFrom = ref<DynamicMainView>('home');
const detailPostId = ref<string | null>(null);
const detailFrom = ref<DynamicMainView>('home');
const discoverQuery = ref('');
const discoverFilter = ref<DynamicDiscoverFilter>('all');
const profileTab = ref<DynamicProfileTab>('posts');
const nowTick = ref(Date.now());
const bodyScrollRef = ref<HTMLElement | null>(null);
const commentInputRef = ref<HTMLTextAreaElement | null>(null);
const publishContentRef = ref<HTMLTextAreaElement | null>(null);
const editSignatureRef = ref<HTMLInputElement | null>(null);
const toast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;
const failedImages = ref<Record<string, boolean>>({});

function touchNow(): void {
  nowTick.value = Date.now();
}

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = ''; }, 1800);
}

function resetScroll(): void {
  nextTick(() => {
    if (bodyScrollRef.value) bodyScrollRef.value.scrollTop = 0;
  });
}

function scrollToBottom(): void {
  nextTick(() => {
    if (bodyScrollRef.value) bodyScrollRef.value.scrollTop = bodyScrollRef.value.scrollHeight;
  });
}

function markImageFailed(url: string): void {
  if (!url) return;
  failedImages.value = { ...failedImages.value, [url]: true };
}

function imageFailed(url: string): boolean {
  return Boolean(url && failedImages.value[url]);
}

// ---- 选择器 ----
const feedModel = computed(() => buildDynamicFeedViewModel(dynamicState.value, { now: nowTick.value }));
const discoverModel = computed(() => buildDynamicDiscoverViewModel(dynamicState.value, {
  query: discoverQuery.value,
  filter: discoverFilter.value,
  now: nowTick.value,
}));
const notificationsModel = computed(() => buildDynamicNotificationsViewModel(dynamicState.value, { now: nowTick.value }));
const detailModel = computed(() => (detailPostId.value ? buildDynamicPostDetailViewModel(dynamicState.value, detailPostId.value, { now: nowTick.value }) : null));
const profileView = computed(() => (view.value === 'profile' && profileName.value
  ? buildDynamicProfileViewModel(dynamicState.value, profileName.value, {
    userName: userName.value,
    user: phoneStore.state?.profile?.user,
    contacts: phoneStore.state?.profile?.contacts,
    now: nowTick.value,
  })
  : null));
const unreadCount = computed(() => notificationsModel.value.unread);
const showBottomNav = computed(() => view.value !== 'detail');
/** 个人主页当前页签要显示的动态列表（动态 / 相册 / 喜欢，对齐旧版 tabs-container）。 */
const profileTabPosts = computed(() => {
  const model = profileView.value;
  if (!model) return [];
  return profileTab.value === 'photos' ? model.photos : profileTab.value === 'likes' ? model.liked : model.posts;
});
const profileTabCounts = computed<Record<DynamicProfileTab, number>>(() => ({
  posts: profileView.value?.postCount ?? 0,
  photos: profileView.value?.photoCount ?? 0,
  likes: profileView.value?.likedCount ?? 0,
}));
const headerTitle = computed(() => {
  switch (view.value) {
    case 'discover': return '发现';
    case 'notifications': return '通知';
    case 'detail': return '动态详情';
    default: return '动态';
  }
});

// ---- 导航（F6：不出现“我的回首页”） ----
function navTo(target: DynamicMainView): void {
  touchNow();
  if (target === 'profile') {
    profileName.value = userName.value;
    profileFrom.value = 'home';
    profileTab.value = 'posts';
  }
  view.value = target;
  resetScroll();
}

function openProfile(rawName: string, from?: DynamicMainView): void {
  const name = String(rawName || '').trim();
  if (!name) return;
  const origin: DynamicMainView = from
    ?? (view.value === 'detail' ? detailFrom.value : view.value === 'profile' ? profileFrom.value : (view.value as DynamicMainView));
  touchNow();
  profileName.value = name;
  profileFrom.value = origin === 'profile' ? 'home' : origin;
  profileTab.value = 'posts';
  view.value = 'profile';
  resetScroll();
}

function selectProfileTab(tab: DynamicProfileTab): void {
  profileTab.value = normalizeProfileTab(tab);
  resetScroll();
}

function backFromProfile(): void {
  touchNow();
  view.value = profileFrom.value === 'profile' ? 'home' : profileFrom.value;
  profileName.value = '';
  resetScroll();
}

function onBack(): void {
  if (view.value === 'detail') {
    backFromDetail();
  } else if (view.value === 'profile') {
    backFromProfile();
  } else if (view.value === 'discover' || view.value === 'notifications') {
    touchNow();
    view.value = 'home';
    resetScroll();
  } else {
    goHome();
  }
}

function openDetail(postId: string, options: { from?: DynamicMainView; focus?: boolean } = {}): void {
  touchNow();
  const from: DynamicMainView = options.from
    ?? (view.value === 'detail' ? detailFrom.value : view.value === 'profile' ? 'profile' : (view.value as DynamicMainView));
  detailFrom.value = from;
  detailPostId.value = postId;
  view.value = 'detail';
  replyTarget.value = null;
  commentDraft.value = '';
  commentError.value = '';
  nextTick(() => {
    if (bodyScrollRef.value) bodyScrollRef.value.scrollTop = 0;
    if (options.focus) commentInputRef.value?.focus();
  });
}

function backFromDetail(): void {
  touchNow();
  detailPostId.value = null;
  replyTarget.value = null;
  commentDraft.value = '';
  commentError.value = '';
  view.value = detailFrom.value;
  resetScroll();
}

// ---- 点赞 / 关注 ----
function toggleLike(postId: string): void {
  const next = toggleDynamicLike(dynamicState.value, postId);
  if (next !== dynamicState.value) commit(next);
}

/**
 * 顶部刷新（旧版 nav-refresh）：旧版清空本地 likes 映射后强制重新请求 AI；
 * 新版没有外部 API，改为「重新读取本机已持久化的 state + 重算相对时间 + 回顶」，
 * 让刚由 ingest 写入的 AI 内容立刻可见。
 */
function refresh(): void {
  commit(normalizeDynamicState(phoneStore.state?.modules?.dynamic, { userName: userName.value, now: Date.now() }));
  touchNow();
  resetScroll();
  showToast('刷新成功');
}

// ---- AI 刷新（1.0.0：外部 AI 生成新动态，与旧版 fetchDynamicDataFromAi 对应） ----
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
    const result = await generateDynamicPosts();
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

/** 转发（旧版 ↻）：旧版只切换内存 Map、刷新即丢；新版持久化進 sharedPostIds。 */
function toggleShare(postId: string): void {
  const wasShared = (dynamicState.value.sharedPostIds ?? []).includes(postId);
  const next = toggleDynamicShare(dynamicState.value, postId);
  if (next !== dynamicState.value) {
    commit(next);
    touchNow();
    showToast(wasShared ? '已取消转发' : '已转发');
  }
}

/** 收藏（旧版 🔖 只弹「已收藏」toast、什么都不存）；新版持久化并可在发现页「收藏」筛选。 */
function toggleBookmark(postId: string): void {
  const wasBookmarked = (dynamicState.value.bookmarkedPostIds ?? []).includes(postId);
  const next = toggleDynamicBookmark(dynamicState.value, postId);
  if (next !== dynamicState.value) {
    commit(next);
    touchNow();
    showToast(wasBookmarked ? '已取消收藏' : '已收藏');
  }
}

function toggleFollow(name: string): void {
  const wasFollowing = isFollowingDynamicProfile(dynamicState.value, name);
  const next = toggleDynamicFollow(dynamicState.value, name);
  if (next !== dynamicState.value) {
    commit(next);
    touchNow();
    showToast(wasFollowing ? '已取消关注' : '已关注');
  }
}

/**
 * 私信（旧版右上「私信」按钮只弹 toast「与X开始私聊」）：
 * 新版直接跳到消息模块的对应私聊会话；对方不在联系人里则置灰提示。
 */
function openMessage(name: string): void {
  const target = String(name || '').trim();
  if (!target) return;
  openConversation(target, 'messages');
}

/** 分享个人主页（旧版只弹 toast）：新版复制一段可读的主页摘到剪贴板，失败则 toast 文案兜底。 */
function shareProfile(name: string): void {
  const target = String(name || '').trim();
  if (!target) return;
  const model = profileView.value;
  const signature = model?.signature && model.signature !== DYNAMIC_DEFAULT_SIGNATURE ? ` · ${model.signature}` : '';
  const payload = `${target} 的个人主页${signature}`;
  const clipboard = (globalThis as { navigator?: { clipboard?: { writeText?: (text: string) => Promise<void> } } }).navigator?.clipboard;
  if (clipboard && typeof clipboard.writeText === 'function') {
    void clipboard.writeText(payload).then(
      () => showToast('主页信息已复制'),
      () => showToast('分享个人主页'),
    );
    return;
  }
  showToast('主页信息已复制');
}

// ---- 发布动态 ----
const publishOpen = ref(false);
const draft = reactive({ content: '', imageUrl: '', imageDesc: '', mood: '' });
const formError = ref('');
const formField = ref<'' | 'content' | 'imageUrl' | 'imageDesc' | 'mood'>('');

function resetDraft(): void {
  draft.content = '';
  draft.imageUrl = '';
  draft.imageDesc = '';
  draft.mood = '';
  formError.value = '';
  formField.value = '';
}

function openPublish(): void {
  resetDraft();
  publishOpen.value = true;
  nextTick(() => publishContentRef.value?.focus());
}

function closePublish(): void {
  publishOpen.value = false;
  formError.value = '';
  formField.value = '';
}

function onDraftInput(field: 'content' | 'imageUrl' | 'imageDesc' | 'mood'): void {
  if (formField.value === field) {
    formField.value = '';
    formError.value = '';
  }
}

function submitPublish(): void {
  const result = publishDynamicPost(
    dynamicState.value,
    { content: draft.content, imageUrl: draft.imageUrl, imageDesc: draft.imageDesc, mood: draft.mood },
    { author: userName.value, now: Date.now() },
  );
  if (!result.ok) {
    formError.value = result.error;
    const field = result.field;
    formField.value = field === 'content' || field === 'imageUrl' || field === 'imageDesc' || field === 'mood' ? field : '';
    return;
  }
  commit(result.state);
  publishOpen.value = false;
  resetDraft();
  touchNow();
  view.value = 'home';
  profileName.value = '';
  detailPostId.value = null;
  showToast('发布成功');
  resetScroll();
}

// ---- 详情：删除 / 评论 ----
const commentDraft = ref('');
const replyTarget = ref<{ name: string; time: string } | null>(null);
const commentError = ref('');
const confirmState = ref<null | { kind: 'post' | 'comment'; postId: string; commentId?: string; label: string }>(null);

function askDeletePost(): void {
  if (!detailModel.value?.isOwn || !detailPostId.value) return;
  confirmState.value = { kind: 'post', postId: detailPostId.value, label: detailModel.value.post.post.content.slice(0, 28) || '这条动态' };
}

function askDeleteComment(commentId: string): void {
  if (!detailPostId.value || !detailModel.value) return;
  const row = detailModel.value.comments.find(item => item.node.comment.id === commentId);
  if (!row || !row.node.comment.isOwn) return;
  confirmState.value = { kind: 'comment', postId: detailPostId.value, commentId, label: `${row.node.comment.name} 的评论` };
}

function cancelConfirm(): void {
  confirmState.value = null;
}

function confirmDelete(): void {
  const pending = confirmState.value;
  if (!pending) return;
  if (pending.kind === 'post') {
    const result = deleteDynamicPost(dynamicState.value, pending.postId);
    confirmState.value = null;
    if (!result.ok) { showToast(result.error); return; }
    commit(result.state);
    touchNow();
    detailPostId.value = null;
    replyTarget.value = null;
    commentDraft.value = '';
    view.value = detailFrom.value;
    showToast('动态已删除');
    resetScroll();
    return;
  }
  if (pending.commentId) {
    const removed = dynamicState.value.posts[pending.postId]?.comments.find(comment => comment.id === pending.commentId);
    const result = deleteDynamicComment(dynamicState.value, pending.postId, pending.commentId);
    confirmState.value = null;
    if (!result.ok) { showToast(result.error); return; }
    commit(result.state);
    if (removed && replyTarget.value && replyTarget.value.name === removed.name && (!replyTarget.value.time || replyTarget.value.time === removed.time)) {
      replyTarget.value = null;
    }
    showToast('评论已删除');
  }
}

function startReply(comment: DynamicComment): void {
  replyTarget.value = { name: comment.name, time: comment.time };
  commentError.value = '';
  nextTick(() => commentInputRef.value?.focus());
}

function cancelReply(): void {
  replyTarget.value = null;
  commentError.value = '';
}

function submitComment(): void {
  if (!detailPostId.value) return;
  const content = commentDraft.value.trim();
  if (!content) {
    commentError.value = '请输入评论内容';
    commentInputRef.value?.focus();
    return;
  }
  const result = addDynamicComment(
    dynamicState.value,
    detailPostId.value,
    {
      content,
      name: userName.value,
      time: formatDynamicClock(Date.now()),
      replyTo: replyTarget.value ? { name: replyTarget.value.name, time: replyTarget.value.time } : null,
    },
    { now: Date.now() },
  );
  if (!result.ok) {
    commentError.value = result.error;
    return;
  }
  commit(result.state);
  commentDraft.value = '';
  replyTarget.value = null;
  commentError.value = '';
  touchNow();
  showToast('评论成功');
  scrollToBottom();
}

// ---- 发现 ----
function selectDiscoverFilter(filter: DynamicDiscoverFilter): void {
  discoverFilter.value = filter;
  resetScroll();
}

function clearDiscover(): void {
  discoverQuery.value = '';
  discoverFilter.value = 'all';
  resetScroll();
}

// ---- 通知 ----
function openNotification(notification: DynamicNotificationView): void {
  touchNow();
  if (!notification.read) {
    const marked = markDynamicNotificationRead(dynamicState.value, notification.id);
    if (marked !== dynamicState.value) commit(marked);
  }
  if (notification.postId && dynamicState.value.posts[notification.postId]) {
    openDetail(notification.postId, { from: 'notifications' });
    return;
  }
  if (notification.from) {
    openProfile(notification.from, 'notifications');
  }
}

function markAllRead(): void {
  const next = markAllDynamicNotificationsRead(dynamicState.value);
  if (next !== dynamicState.value) {
    commit(next);
    touchNow();
    showToast('已全部标为已读');
  }
}

// ---- 主页资料编辑 ----
const editOpen = ref(false);
const editDraft = reactive({ signature: '', following: '', followers: '', likes: '' });
const editError = ref('');

function openEditProfile(): void {
  if (!profileView.value?.isSelf) return;
  const stored = Object.values(dynamicState.value.profiles).find(profile => profile.name === userName.value);
  editDraft.signature = stored?.signature ?? (profileView.value.signature === DYNAMIC_DEFAULT_SIGNATURE ? '' : profileView.value.signature);
  editDraft.following = String(stored?.following ?? profileView.value.following);
  editDraft.followers = String(stored?.followers ?? profileView.value.followers);
  editDraft.likes = String(stored?.likes ?? profileView.value.likes);
  editError.value = '';
  editOpen.value = true;
  nextTick(() => editSignatureRef.value?.focus());
}

function closeEditProfile(): void {
  editOpen.value = false;
  editError.value = '';
}

function submitEditProfile(): void {
  const result = updateDynamicProfile(
    dynamicState.value,
    userName.value,
    { signature: editDraft.signature, following: editDraft.following, followers: editDraft.followers, likes: editDraft.likes },
    Date.now(),
  );
  if (!result.ok) {
    editError.value = result.error;
    return;
  }
  commit(result.state);
  editOpen.value = false;
  touchNow();
  showToast('资料已更新');
}

onMounted(() => {
  ensureDynamicState();
  touchNow();
});
</script>

<template>
  <div class="dyn-root" data-sp-test="dynamic-app">
    <!-- 顶部导航（个人主页有自己的 hero，不显示此栏） -->
    <header v-if="view !== 'profile'" class="dyn-header">
      <button
        type="button"
        class="dyn-back"
        data-sp-test="dynamic-back"
        :aria-label="view === 'home' ? '返回首页' : '返回动态首页'"
        :title="view === 'home' ? '返回首页' : '返回动态首页'"
        @click="onBack"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <h1 class="dyn-header-title">{{ headerTitle }}</h1>
      <button
        type="button"
        class="dyn-refresh"
        data-sp-test="dynamic-refresh"
        aria-label="刷新动态"
        title="刷新动态"
        @click="refresh"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
      </button>
      <button
        v-if="view === 'home'"
        type="button"
        class="dyn-ai-generate"
        data-sp-test="dynamic-generate"
        :disabled="generating"
        :aria-label="generating ? '正在生成动态内容' : 'AI 刷新动态'"
        :title="generating ? '正在生成…' : 'AI 刷新（用外部 AI 生成新动态）'"
        @click="runGenerate"
      >{{ generating ? '生成中…' : 'AI 刷新' }}</button>
    </header>
    <div
      v-if="generateNotice && view === 'home'"
      class="dyn-generate-notice"
      :class="{ ok: generateNoticeOk, error: !generateNoticeOk }"
      role="status"
      data-sp-test="dynamic-generate-notice"
    >{{ generateNotice }}</div>

    <!-- 滚动内容区 -->
    <div ref="bodyScrollRef" class="dyn-body" :class="{ 'dyn-body--flush': view === 'profile' }">
      <!-- ================= 首页 ================= -->
      <template v-if="view === 'home'">
        <div v-if="feedModel.empty" class="dyn-empty" data-sp-test="dynamic-feed-empty">
          <div class="dyn-empty-icon" aria-hidden="true">🌤️</div>
          <p>还没有动态，来分享此刻的心情吧。</p>
          <p class="dyn-empty-sub">发第一条动态，让朋友们看见你。</p>
          <button type="button" class="dyn-outline-btn" data-sp-test="dynamic-feed-empty-publish" @click="openPublish">发布动态</button>
        </div>
        <div v-else class="dyn-feed" data-sp-test="dynamic-feed">
          <article
            v-for="(item, i) in feedModel.posts"
            :key="item.post.id"
            class="dyn-card"
            :class="{ 'dyn-card--own': item.post.isOwn }"
            :data-sp-test="'dynamic-post-' + i"
            :data-post-id="item.post.id"
            @click="openDetail(item.post.id)"
          >
            <div class="dyn-post-head">
              <button type="button" class="dyn-avatar-btn" :data-sp-test="'dynamic-author-' + i" :aria-label="'查看 ' + item.post.name + ' 的主页'" @click.stop="openProfile(item.post.name)">
                <img v-if="item.authorAvatar && !imageFailed(item.authorAvatar)" :src="item.authorAvatar" class="dyn-avatar-img" alt="" @error="markImageFailed(item.authorAvatar)" />
                <span v-else class="dyn-avatar-text">{{ item.authorInitial }}</span>
              </button>
              <div class="dyn-who">
                <button type="button" class="dyn-name-btn" @click.stop="openProfile(item.post.name)">
                  {{ item.post.name }}<span v-if="item.post.isOwn" class="dyn-me-chip">我</span>
                </button>
                <div class="dyn-subline">
                  <span>{{ item.timeLabel }}</span>
                  <span v-if="item.authorSignature" class="dyn-signature-inline">“{{ item.authorSignature }}”</span>
                </div>
              </div>
              <button type="button" class="dyn-more" aria-label="查看动态详情" title="查看详情" @click.stop="openDetail(item.post.id)">···</button>
            </div>

            <p class="dyn-content">{{ item.post.content }}</p>

            <div
              v-if="item.hasImageBlock"
              class="dyn-media"
              :style="{ backgroundImage: item.imageGradient }"
              :data-sp-test="'dynamic-image-' + i"
            >
              <img
                v-if="item.post.imageUrl && !imageFailed(item.post.imageUrl)"
                :src="item.post.imageUrl"
                class="dyn-media-img"
                :alt="item.post.imageDesc || '配图'"
                loading="lazy"
                @error="markImageFailed(item.post.imageUrl)"
              />
              <div v-else class="dyn-media-placeholder">
                <span class="dyn-media-icon" aria-hidden="true">🖼️</span>
                <span class="dyn-media-label">{{ item.post.imageDesc || item.post.imagePrompt || item.post.mood || '此刻的风景' }}</span>
                <span v-if="item.post.mood" class="dyn-media-mood"># {{ item.post.mood }}</span>
              </div>
            </div>

            <div class="dyn-actions">
              <button
                type="button"
                class="dyn-action dyn-like"
                :class="{ active: item.liked }"
                :data-sp-test="'dynamic-like-' + i"
                :aria-pressed="item.liked"
                :aria-label="item.liked ? '取消赞' : '点赞'"
                @click.stop="toggleLike(item.post.id)"
              >{{ item.liked ? '❤️' : '🤍' }} {{ item.likeCount }}</button>
              <button
                type="button"
                class="dyn-action dyn-share"
                :class="{ active: item.shared }"
                :data-sp-test="'dynamic-share-' + i"
                :aria-pressed="item.shared"
                :aria-label="item.shared ? '取消转发' : '转发'"
                @click.stop="toggleShare(item.post.id)"
              >{{ item.shared ? '↻ 已转发' : '↻' }} {{ item.shareCount }}</button>
              <button
                type="button"
                class="dyn-action dyn-bookmark"
                :class="{ active: item.bookmarked }"
                :data-sp-test="'dynamic-bookmark-' + i"
                :aria-pressed="item.bookmarked"
                :aria-label="item.bookmarked ? '取消收藏' : '收藏'"
                @click.stop="toggleBookmark(item.post.id)"
              >{{ item.bookmarked ? '🔖' : '📑' }}</button>
              <button type="button" class="dyn-action" :data-sp-test="'dynamic-comment-' + i" @click.stop="openDetail(item.post.id, { focus: true })">💬 {{ item.commentCount }}</button>
              <button type="button" class="dyn-action dyn-open" :data-sp-test="'dynamic-open-' + i" @click.stop="openDetail(item.post.id)">查看详情 ›</button>
            </div>

            <div v-if="item.previewComments.length > 0 || item.commentCount > 0" class="dyn-preview" @click.stop="openDetail(item.post.id)">
              <div v-for="comment in item.previewComments" :key="comment.id" class="dyn-preview-row">
                <span class="dyn-preview-name">{{ comment.name }}<span v-if="comment.isOwn" class="dyn-me-chip">我</span></span>
                <span class="dyn-preview-text"><span v-if="comment.replyToName" class="dyn-reply-at">回复 @{{ comment.replyToName }}：</span>{{ comment.c }}</span>
              </div>
              <button
                v-if="item.commentCount > item.previewComments.length"
                type="button"
                class="dyn-preview-more"
                @click.stop="openDetail(item.post.id)"
              >查看全部 {{ item.commentCount }} 条评论 ›</button>
            </div>
          </article>
        </div>
      </template>

      <!-- ================= 发现 ================= -->
      <template v-else-if="view === 'discover'">
        <div class="dyn-searchbar">
          <span class="dyn-search-icon" aria-hidden="true">🔎</span>
          <input
            v-model="discoverQuery"
            class="dyn-search-input"
            type="search"
            inputmode="search"
            enterkeyhint="search"
            placeholder="搜索动态、作者或签名…"
            aria-label="搜索或筛选动态"
            data-sp-test="dynamic-discover-input"
          />
          <button v-if="discoverQuery" type="button" class="dyn-search-clear" data-sp-test="dynamic-discover-clear-input" aria-label="清除搜索" @click="discoverQuery = ''">×</button>
        </div>
        <div class="dyn-filter-row" role="group" aria-label="发现筛选">
          <button
            v-for="filter in DYNAMIC_DISCOVER_FILTERS"
            :key="filter.id"
            type="button"
            class="dyn-filter-chip"
            :class="{ active: discoverFilter === filter.id }"
            :aria-pressed="discoverFilter === filter.id"
            :data-sp-test="'dynamic-discover-filter-' + filter.id"
            :title="filter.hint"
            @click="selectDiscoverFilter(filter.id)"
          >{{ filter.label }}</button>
        </div>
        <div v-if="discoverModel.empty" class="dyn-empty" data-sp-test="dynamic-discover-empty">
          <div class="dyn-empty-icon" aria-hidden="true">🧭</div>
          <template v-if="discoverFilter === 'following' && dynamicState.followedNames.length === 0">
            <p>还没有关注任何人</p>
            <p class="dyn-empty-sub">去首页点开喜欢的作者主页，点“+ 关注”就会出现在这里。</p>
          </template>
          <template v-else-if="discoverFilter === 'bookmarked' && (dynamicState.bookmarkedPostIds ?? []).length === 0">
            <p>还没有收藏任何动态</p>
            <p class="dyn-empty-sub">在动态卡片或详情页点 🔖 收藏，之后就能在这里找到。</p>
          </template>
          <template v-else-if="discoverQuery">
            <p>没有找到与“{{ discoverModel.query }}”相关的动态</p>
            <p class="dyn-empty-sub">换个关键词，或清除筛选看看全部动态。</p>
          </template>
          <template v-else>
            <p>这里暂时没有符合条件的动态</p>
            <p class="dyn-empty-sub">换一个筛选，或者去首页发布一条新动态。</p>
          </template>
          <button v-if="discoverQuery || discoverFilter !== 'all'" type="button" class="dyn-outline-btn" data-sp-test="dynamic-discover-clear" @click="clearDiscover">清除筛选</button>
        </div>
        <div v-else class="dyn-discover-list" data-sp-test="dynamic-discover-list">
          <div class="dyn-discover-summary">{{ discoverModel.total }} 条动态 · {{ DYNAMIC_DISCOVER_FILTERS.find(f => f.id === discoverModel.filter)?.label }}<template v-if="discoverModel.query"> · “{{ discoverModel.query }}”</template></div>
          <article
            v-for="(item, i) in discoverModel.posts"
            :key="item.post.id"
            class="dyn-result"
            :data-sp-test="'dynamic-discover-item-' + i"
            :data-post-id="item.post.id"
            tabindex="0"
            role="button"
            :aria-label="item.post.name + ' 的动态'"
            @click="openDetail(item.post.id, { from: 'discover' })"
            @keydown.enter.prevent="openDetail(item.post.id, { from: 'discover' })"
          >
            <div class="dyn-result-head">
              <span class="dyn-avatar-small" aria-hidden="true">
                <img v-if="item.authorAvatar && !imageFailed(item.authorAvatar)" :src="item.authorAvatar" alt="" @error="markImageFailed(item.authorAvatar)" />
                <template v-else>{{ item.authorInitial }}</template>
              </span>
              <div class="dyn-result-who">
                <span class="dyn-result-name">{{ item.post.name }}<span v-if="item.post.isOwn" class="dyn-me-chip">我</span></span>
                <span class="dyn-result-time">{{ item.timeLabel }}<template v-if="item.post.mood"> · # {{ item.post.mood }}</template></span>
              </div>
              <span class="dyn-result-stat">❤️ {{ item.likeCount }}</span>
            </div>
            <p class="dyn-result-content">{{ item.post.content }}</p>
            <div class="dyn-result-foot">
              <span>💬 {{ item.commentCount }} 条评论</span>
              <span v-if="item.post.imageDesc || item.post.imagePrompt" class="dyn-result-imgtag">🖼️ {{ item.post.imageDesc || item.post.imagePrompt }}</span>
              <span class="dyn-result-go">查看详情 ›</span>
            </div>
          </article>
        </div>
      </template>

      <!-- ================= 通知 ================= -->
      <template v-else-if="view === 'notifications'">
        <div class="dyn-section-head">
          <h2 class="dyn-section-title">互动通知 <span v-if="unreadCount > 0" class="dyn-section-count">{{ unreadCount }} 条未读</span></h2>
          <button
            type="button"
            class="dyn-markall"
            data-sp-test="dynamic-mark-all-read"
            :disabled="unreadCount === 0"
            @click="markAllRead"
          >全部已读</button>
        </div>
        <div v-if="notificationsModel.empty" class="dyn-empty" data-sp-test="dynamic-notifications-empty">
          <div class="dyn-empty-icon" aria-hidden="true">🔔</div>
          <p>暂时没有新通知</p>
          <p class="dyn-empty-sub">别人评论或点赞你的动态、关注你的时候，会在这里出现。</p>
        </div>
        <div v-else class="dyn-notify-list">
          <button
            v-for="(item, i) in notificationsModel.items"
            :key="item.id"
            type="button"
            class="dyn-notify"
            :class="{ unread: !item.read }"
            :data-sp-test="'dynamic-notification-' + i"
            @click="openNotification(item)"
          >
            <span class="dyn-notify-avatar" aria-hidden="true">{{ item.fromInitial }}</span>
            <span class="dyn-notify-main">
              <span class="dyn-notify-line">
                <span class="dyn-notify-kind" aria-hidden="true">{{ item.kind === 'comment' ? '💬' : item.kind === 'like' ? '❤️' : item.kind === 'follow' ? '👤' : '🔔' }}</span>
                <b class="dyn-notify-from">{{ item.from }}</b>
                <span class="dyn-notify-text">{{ item.text }}</span>
              </span>
              <span class="dyn-notify-time">{{ item.timeLabel }}</span>
            </span>
            <span v-if="!item.read" class="dyn-unread-dot" aria-label="未读"></span>
            <span class="dyn-notify-go" aria-hidden="true">›</span>
          </button>
        </div>
      </template>

      <!-- ================= 我的 / 他人个人主页 ================= -->
      <template v-else-if="view === 'profile'">
        <template v-if="profileView">
          <div class="dyn-profile" data-sp-test="dynamic-profile">
            <!-- hero：dynamicBg 优先（图片/渐变），否则渐变兜底 -->
            <div class="dyn-hero" :style="{ backgroundImage: profileView.bgStyle }" data-sp-test="dynamic-profile-hero">
              <div class="dyn-hero-mask" aria-hidden="true"></div>
              <button
                type="button"
                class="dyn-hero-back"
                data-sp-test="dynamic-profile-back"
                aria-label="返回"
                title="返回"
                @click="backFromProfile"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
              </button>
              <span class="dyn-hero-hint">{{ profileView.isSelf ? '我的主页' : '个人主页' }}</span>
              <button
                type="button"
                class="dyn-hero-refresh"
                data-sp-test="dynamic-profile-refresh"
                aria-label="刷新主页"
                title="刷新主页"
                @click="refresh"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
              </button>
            </div>

            <div class="dyn-profile-card">
              <div class="dyn-profile-avatar-wrap">
                <img
                  v-if="profileView.avatarUrl && !imageFailed(profileView.avatarUrl)"
                  :src="profileView.avatarUrl"
                  class="dyn-profile-avatar dyn-profile-avatar-img"
                  alt="头像"
                  @error="markImageFailed(profileView.avatarUrl)"
                />
                <span v-else class="dyn-profile-avatar dyn-profile-avatar-text">{{ profileView.authorInitial }}</span>
                <span class="dyn-online-dot" aria-hidden="true"></span>
              </div>
              <div class="dyn-profile-name-row">
                <h2 class="dyn-profile-name" data-sp-test="dynamic-profile-name">{{ profileView.name }}</h2>
                <span v-if="profileView.isSelf" class="dyn-self-tag">我的主页</span>
                <span v-else class="dyn-verified" aria-label="已认证" title="已认证">✓</span>
              </div>
              <div class="dyn-profile-handle">@{{ profileView.name }}<template v-if="profileView.email"> · {{ profileView.email }}</template></div>
              <p class="dyn-profile-signature" data-sp-test="dynamic-profile-signature">{{ profileView.signature }}</p>

              <div class="dyn-profile-actions">
                <template v-if="profileView.isSelf">
                  <button type="button" class="dyn-btn dyn-btn-primary" data-sp-test="dynamic-edit-profile" @click="openEditProfile">编辑资料</button>
                </template>
                <template v-else>
                  <button
                    type="button"
                    class="dyn-btn"
                    :class="profileView.isFollowing ? 'dyn-btn-ghost' : 'dyn-btn-primary'"
                    data-sp-test="dynamic-follow-toggle"
                    :aria-pressed="profileView.isFollowing"
                    @click="toggleFollow(profileView.name)"
                  >{{ profileView.isFollowing ? '已关注' : '+ 关注' }}</button>
                  <button
                    type="button"
                    class="dyn-btn dyn-btn-ghost"
                    data-sp-test="dynamic-profile-message"
                    :disabled="!profileView.isContact"
                    :title="profileView.isContact ? '与 ' + profileView.name + ' 开始私聊' : 'TA 还不在你的联系人里'"
                    @click="openMessage(profileView.name)"
                  >私信</button>
                  <button
                    type="button"
                    class="dyn-btn dyn-btn-icon"
                    data-sp-test="dynamic-profile-share"
                    aria-label="分享个人主页"
                    title="分享个人主页"
                    @click="shareProfile(profileView.name)"
                  >↗</button>
                </template>
              </div>

              <div class="dyn-stats" aria-label="个人数据">
                <div class="dyn-stat"><b data-sp-test="dynamic-profile-following" :title="String(profileView.following)">{{ formatDynamicCount(profileView.following) }}</b><span>关注</span></div>
                <div class="dyn-divider" aria-hidden="true"></div>
                <div class="dyn-stat"><b data-sp-test="dynamic-profile-followers" :title="String(profileView.followers)">{{ formatDynamicCount(profileView.followers) }}</b><span>粉丝</span></div>
                <div class="dyn-divider" aria-hidden="true"></div>
                <div class="dyn-stat"><b data-sp-test="dynamic-profile-likes" :title="String(profileView.likes)">{{ formatDynamicCount(profileView.likes) }}</b><span>获赞</span></div>
              </div>
            </div>

            <div class="dyn-profile-tabs" role="tablist" aria-label="主页分区">
              <button
                v-for="tab in DYNAMIC_PROFILE_TABS"
                :key="tab.id"
                type="button"
                role="tab"
                class="dyn-profile-tab"
                :class="{ active: profileTab === tab.id }"
                :aria-selected="profileTab === tab.id"
                :data-sp-test="'dynamic-profile-tab-' + tab.id"
                @click="selectProfileTab(tab.id)"
              >{{ tab.label }} <i>{{ profileTabCounts[tab.id] }}</i></button>
            </div>

            <div v-if="profileTabPosts.length === 0" class="dyn-empty dyn-empty--inprofile" data-sp-test="dynamic-profile-empty">
              <div class="dyn-empty-icon" aria-hidden="true">{{ profileTab === 'photos' ? '🖼️' : profileTab === 'likes' ? '❤️' : '🌱' }}</div>
              <p v-if="profileTab === 'photos'">{{ profileView.isSelf ? '你的动态里还没有配图' : 'TA 的动态里还没有配图' }}</p>
              <p v-else-if="profileTab === 'likes'">还没有点赞过任何动态</p>
              <p v-else>{{ profileView.isSelf ? '你还没有发布过动态' : 'TA 还没有发布过动态' }}</p>
              <button v-if="profileView.isSelf && profileTab !== 'likes'" type="button" class="dyn-outline-btn" data-sp-test="dynamic-profile-empty-publish" @click="openPublish">发布第一条动态</button>
            </div>
            <div v-else class="dyn-profile-posts" data-sp-test="dynamic-profile-posts">
              <article
                v-for="(item, i) in profileTabPosts"
                :key="item.post.id"
                class="dyn-pcard"
                :data-sp-test="'dynamic-profile-post-' + i"
                :data-post-id="item.post.id"
                @click="openDetail(item.post.id, { from: 'profile' })"
              >
                <div class="dyn-pcard-head">
                  <span class="dyn-avatar-small" aria-hidden="true">
                    <img v-if="item.authorAvatar && !imageFailed(item.authorAvatar)" :src="item.authorAvatar" alt="" @error="markImageFailed(item.authorAvatar)" />
                    <template v-else>{{ item.authorInitial }}</template>
                  </span>
                  <span class="dyn-pcard-name">{{ item.post.name }}<span v-if="item.post.isOwn" class="dyn-me-chip">我</span></span>
                  <span class="dyn-pcard-time">{{ item.timeLabel }}</span>
                </div>
                <p class="dyn-pcard-content">{{ item.post.content }}</p>
                <div v-if="item.post.mood || item.post.imageDesc || item.post.imagePrompt" class="dyn-pcard-tags">
                  <span v-if="item.post.mood" class="dyn-tag"># {{ item.post.mood }}</span>
                  <span v-if="item.post.imageDesc || item.post.imagePrompt" class="dyn-tag">🖼️ {{ item.post.imageDesc || item.post.imagePrompt }}</span>
                </div>
                <div class="dyn-pcard-foot">
                  <button
                    type="button"
                    class="dyn-action dyn-like"
                    :class="{ active: item.liked }"
                    :data-sp-test="'dynamic-profile-like-' + i"
                    :aria-pressed="item.liked"
                    :aria-label="item.liked ? '取消赞' : '点赞'"
                    @click.stop="toggleLike(item.post.id)"
                  >{{ item.liked ? '❤️' : '🤍' }} {{ item.likeCount }}</button>
                  <button
                    type="button"
                    class="dyn-action dyn-share"
                    :class="{ active: item.shared }"
                    :data-sp-test="'dynamic-profile-share-' + i"
                    :aria-pressed="item.shared"
                    :aria-label="item.shared ? '取消转发' : '转发'"
                    @click.stop="toggleShare(item.post.id)"
                  >↻ {{ item.shareCount }}</button>
                  <span class="dyn-pcard-count">💬 {{ item.commentCount }}</span>
                  <span class="dyn-pcard-go">查看详情 ›</span>
                </div>
              </article>
            </div>
            <div class="dyn-profile-bottom-space" aria-hidden="true"></div>
          </div>
        </template>
        <div v-else class="dyn-empty">
          <p>没有找到这个人的主页</p>
          <button type="button" class="dyn-outline-btn" @click="backFromProfile">返回</button>
        </div>
      </template>

      <!-- ================= 动态详情 ================= -->
      <template v-else-if="view === 'detail'">
        <template v-if="detailModel">
          <article class="dyn-detail-card" data-sp-test="dynamic-detail">
            <div class="dyn-detail-head">
              <button type="button" class="dyn-avatar-btn" data-sp-test="dynamic-detail-author" :aria-label="'查看 ' + detailModel.post.post.name + ' 的主页'" @click="openProfile(detailModel.post.post.name, detailFrom)">
                <img v-if="detailModel.post.authorAvatar && !imageFailed(detailModel.post.authorAvatar)" :src="detailModel.post.authorAvatar" class="dyn-avatar-img" alt="" @error="markImageFailed(detailModel.post.authorAvatar)" />
                <span v-else class="dyn-avatar-text">{{ detailModel.post.authorInitial }}</span>
              </button>
              <div class="dyn-who">
                <button type="button" class="dyn-name-btn" @click="openProfile(detailModel.post.post.name, detailFrom)">
                  {{ detailModel.post.post.name }}<span v-if="detailModel.post.post.isOwn" class="dyn-me-chip">我</span>
                </button>
                <div class="dyn-subline">
                  <span>{{ detailModel.post.timeLabel }}</span>
                  <span v-if="detailModel.post.post.mood" class="dyn-tag"># {{ detailModel.post.post.mood }}</span>
                </div>
              </div>
            </div>
            <p class="dyn-detail-content">{{ detailModel.post.post.content }}</p>
            <div v-if="detailModel.post.hasImageBlock" class="dyn-media" :style="{ backgroundImage: detailModel.post.imageGradient }" data-sp-test="dynamic-detail-image">
              <img
                v-if="detailModel.post.post.imageUrl && !imageFailed(detailModel.post.post.imageUrl)"
                :src="detailModel.post.post.imageUrl"
                class="dyn-media-img"
                :alt="detailModel.post.post.imageDesc || '配图'"
                @error="markImageFailed(detailModel.post.post.imageUrl)"
              />
              <div v-else class="dyn-media-placeholder">
                <span class="dyn-media-icon" aria-hidden="true">🖼️</span>
                <span class="dyn-media-label">{{ detailModel.post.post.imageDesc || detailModel.post.post.imagePrompt || detailModel.post.post.mood || '此刻的风景' }}</span>
                <span v-if="detailModel.post.post.mood" class="dyn-media-mood"># {{ detailModel.post.post.mood }}</span>
              </div>
            </div>
            <div class="dyn-actions dyn-detail-actions">
              <button
                type="button"
                class="dyn-action dyn-like"
                :class="{ active: detailModel.post.liked }"
                data-sp-test="dynamic-detail-like"
                :aria-pressed="detailModel.post.liked"
                @click="toggleLike(detailModel.post.post.id)"
              >{{ detailModel.post.liked ? '❤️' : '🤍' }} {{ detailModel.post.likeCount }}</button>
              <button
                type="button"
                class="dyn-action dyn-share"
                :class="{ active: detailModel.post.shared }"
                data-sp-test="dynamic-detail-share"
                :aria-pressed="detailModel.post.shared"
                :aria-label="detailModel.post.shared ? '取消转发' : '转发'"
                @click="toggleShare(detailModel.post.post.id)"
              >{{ detailModel.post.shared ? '↻ 已转发' : '↻' }} {{ detailModel.post.shareCount }}</button>
              <button
                type="button"
                class="dyn-action dyn-bookmark"
                :class="{ active: detailModel.post.bookmarked }"
                data-sp-test="dynamic-detail-bookmark"
                :aria-pressed="detailModel.post.bookmarked"
                :aria-label="detailModel.post.bookmarked ? '取消收藏' : '收藏'"
                @click="toggleBookmark(detailModel.post.post.id)"
              >{{ detailModel.post.bookmarked ? '🔖 已收藏' : '📑 收藏' }}</button>
              <span class="dyn-action dyn-action-static">💬 {{ detailModel.commentCount }}</span>
              <button
                v-if="detailModel.isOwn"
                type="button"
                class="dyn-action dyn-danger"
                data-sp-test="dynamic-post-delete"
                @click="askDeletePost"
              >🗑️ 删除动态</button>
            </div>
            <div v-if="detailModel.isOwn" class="dyn-own-note">这是你发布的动态 · 仅你可见删除入口</div>
            <div v-if="detailModel.readOnly" class="dyn-own-note" data-sp-test="dynamic-detail-readonly">历史动态暂不支持回复</div>
          </article>

          <section class="dyn-comments" aria-label="评论区">
            <div class="dyn-comments-head">
              <h3>评论区 <span class="dyn-comments-count">{{ detailModel.commentCount }}</span></h3>
              <span class="dyn-comments-hint">按时间排列 · 支持楼中楼</span>
            </div>
            <div v-if="detailModel.comments.length === 0" class="dyn-empty-small" data-sp-test="dynamic-comments-empty">
              还没有评论，来坐第一楼吧。
            </div>
            <div v-else class="dyn-thread">
              <article
                v-for="row in detailModel.comments"
                :key="row.key"
                class="dyn-comment"
                :class="{ 'dyn-comment-child': row.depth > 0, 'dyn-comment-own': row.node.comment.isOwn }"
                :data-sp-test="'dynamic-comment-row-' + row.index"
                :data-depth="row.depth"
              >
                <div class="dyn-comment-head">
                  <span class="dyn-avatar-small dyn-avatar-mini" aria-hidden="true">{{ initialOf(row.node.comment.name) }}</span>
                  <span class="dyn-comment-name">{{ row.node.comment.name }}</span>
                  <span v-if="row.node.comment.isOwn" class="dyn-me-chip">我</span>
                  <span v-if="row.root" class="dyn-floor">{{ row.node.floor }}楼</span>
                  <span v-else class="dyn-floor dyn-floor-reply">跟评</span>
                  <span class="dyn-comment-time">{{ row.node.comment.time || '刚刚' }}</span>
                </div>
                <p class="dyn-comment-text"><span v-if="row.node.replyToName" class="dyn-reply-at">回复 @{{ row.node.replyToName }}：</span>{{ row.node.comment.c }}</p>
                <div class="dyn-comment-actions">
                  <button v-if="!detailModel.readOnly" type="button" class="dyn-reply-btn" :data-sp-test="'dynamic-reply-btn-' + row.index" @click.stop="startReply(row.node.comment)">回复</button>
                  <button
                    v-if="row.node.comment.isOwn"
                    type="button"
                    class="dyn-reply-btn dyn-reply-btn-danger"
                    :data-sp-test="'dynamic-comment-delete-' + row.index"
                    @click.stop="askDeleteComment(row.node.comment.id)"
                  >删除</button>
                </div>
              </article>
            </div>
          </section>
          <div class="dyn-detail-bottom-space" aria-hidden="true"></div>
        </template>
        <div v-else class="dyn-empty">
          <div class="dyn-empty-icon" aria-hidden="true">📭</div>
          <p>动态不存在或已被删除</p>
          <button type="button" class="dyn-outline-btn" data-sp-test="dynamic-detail-fallback-back" @click="backFromDetail">返回</button>
        </div>
      </template>
    </div>

    <!-- 详情页底部评论输入（和旧版一样，展开评论时底栏让位） -->
    <div v-if="view === 'detail' && detailModel && !detailModel.readOnly" class="dyn-composer" data-sp-test="dynamic-composer">
      <div v-if="replyTarget" class="dyn-reply-tip" data-sp-test="dynamic-reply-tip">
        <span>回复 <b>@{{ replyTarget.name }}</b><template v-if="replyTarget.time"> · {{ replyTarget.time }}</template></span>
        <button type="button" data-sp-test="dynamic-reply-cancel" aria-label="取消回复" @click="cancelReply">取消</button>
      </div>
      <div class="dyn-composer-row">
        <textarea
          ref="commentInputRef"
          v-model="commentDraft"
          class="dyn-comment-input"
          data-sp-test="dynamic-comment-input"
          rows="1"
          maxlength="400"
          placeholder="写下你的评论…"
          aria-label="评论内容"
          @input="commentError = ''"
          @keydown.ctrl.enter.prevent="submitComment"
          @keydown.meta.enter.prevent="submitComment"
        ></textarea>
        <button type="button" class="dyn-comment-submit" data-sp-test="dynamic-comment-submit" @click="submitComment">发送</button>
      </div>
      <div v-if="commentError" class="dyn-comment-error" role="alert" data-sp-test="dynamic-comment-error">{{ commentError }}</div>
    </div>

    <!-- 底部导航：固定在手机内容区底部，不遮滚动内容 -->
    <nav v-if="showBottomNav" class="dyn-nav" data-sp-test="dynamic-nav" aria-label="动态导航">
      <button
        type="button"
        class="dyn-nav-item"
        :class="{ active: view === 'home' }"
        data-sp-test="dynamic-nav-home"
        :aria-current="view === 'home' ? 'page' : undefined"
        @click="navTo('home')"
      >
        <span class="dyn-nav-icon" aria-hidden="true">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></svg>
        </span>
        <span>首页</span>
      </button>
      <button
        type="button"
        class="dyn-nav-item"
        :class="{ active: view === 'discover' }"
        data-sp-test="dynamic-nav-discover"
        :aria-current="view === 'discover' ? 'page' : undefined"
        @click="navTo('discover')"
      >
        <span class="dyn-nav-icon" aria-hidden="true">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
        </span>
        <span>发现</span>
      </button>
      <button
        type="button"
        class="dyn-nav-plus"
        data-sp-test="dynamic-publish-open"
        aria-label="发布动态"
        title="发布动态"
        @click="openPublish"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      </button>
      <button
        type="button"
        class="dyn-nav-item"
        :class="{ active: view === 'notifications' }"
        data-sp-test="dynamic-nav-notifications"
        :aria-current="view === 'notifications' ? 'page' : undefined"
        @click="navTo('notifications')"
      >
        <span class="dyn-nav-icon dyn-nav-bell" aria-hidden="true">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21a2 2 0 0 0 4 0" /></svg>
          <span v-if="unreadCount > 0" class="dyn-nav-badge" data-sp-test="dynamic-unread-badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
        </span>
        <span>通知</span>
      </button>
      <button
        type="button"
        class="dyn-nav-item"
        :class="{ active: view === 'profile' }"
        data-sp-test="dynamic-nav-profile"
        :aria-current="view === 'profile' ? 'page' : undefined"
        @click="navTo('profile')"
      >
        <span class="dyn-nav-icon" aria-hidden="true">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4.5 21c.8-4 3.6-6 7.5-6s6.7 2 7.5 6" /></svg>
        </span>
        <span>我的</span>
      </button>
    </nav>

    <!-- ================= 发布动态弹层 ================= -->
    <div v-if="publishOpen" class="dyn-overlay" data-sp-test="dynamic-publish-modal" @click.self="closePublish">
      <div class="dyn-sheet" role="dialog" aria-modal="true" aria-label="发布动态">
        <div class="dyn-sheet-head">
          <span class="dyn-sheet-title">发布动态</span>
          <button type="button" class="dyn-sheet-close" data-sp-test="dynamic-publish-close" aria-label="关闭" @click="closePublish">×</button>
        </div>
        <div class="dyn-sheet-body">
          <div class="dyn-field">
            <label class="dyn-field-label" for="dynamic-publish-content">此刻想分享什么 <span class="dyn-required">*</span></label>
            <textarea
              id="dynamic-publish-content"
              ref="publishContentRef"
              v-model="draft.content"
              class="dyn-input dyn-textarea"
              :class="{ invalid: formField === 'content' }"
              data-sp-test="dynamic-publish-content"
              rows="4"
              maxlength="800"
              :aria-invalid="formField === 'content'"
              placeholder="分享你的想法…"
              @input="onDraftInput('content')"
            ></textarea>
            <div class="dyn-char-count">{{ draft.content.length }} / 800</div>
          </div>
          <div class="dyn-field">
            <label class="dyn-field-label" for="dynamic-publish-image-url">配图地址 <span class="dyn-optional">（可选，仅 http(s) / data:image；留空会生成渐变图）</span></label>
            <input
              id="dynamic-publish-image-url"
              v-model="draft.imageUrl"
              class="dyn-input"
              :class="{ invalid: formField === 'imageUrl' }"
              data-sp-test="dynamic-publish-image-url"
              type="url"
              inputmode="url"
              maxlength="500"
              :aria-invalid="formField === 'imageUrl'"
              placeholder="https://example.com/photo.jpg（可留空）"
              @input="onDraftInput('imageUrl')"
            />
          </div>
          <div class="dyn-field-row">
            <div class="dyn-field dyn-field-half">
              <label class="dyn-field-label" for="dynamic-publish-image-desc">图片描述</label>
              <input
                id="dynamic-publish-image-desc"
                v-model="draft.imageDesc"
                class="dyn-input"
                data-sp-test="dynamic-publish-image-desc"
                type="text"
                maxlength="60"
                placeholder="如：窗外的晚霞"
                @input="onDraftInput('imageDesc')"
              />
            </div>
            <div class="dyn-field dyn-field-half">
              <label class="dyn-field-label" for="dynamic-publish-mood">心情</label>
              <input
                id="dynamic-publish-mood"
                v-model="draft.mood"
                class="dyn-input"
                data-sp-test="dynamic-publish-mood"
                type="text"
                maxlength="12"
                placeholder="如：治愈"
                @input="onDraftInput('mood')"
              />
            </div>
          </div>
          <div class="dyn-hint-box">不填图片地址时，会按“图片描述 / 心情”生成一张浅蓝或浅粉的渐变配图；不会请求任何外部图片。</div>
          <div v-if="formError" class="dyn-form-error" role="alert" data-sp-test="dynamic-form-error">{{ formError }}</div>
        </div>
        <div class="dyn-sheet-foot">
          <button type="button" class="dyn-cancel-btn" data-sp-test="dynamic-publish-cancel" @click="closePublish">取消</button>
          <button type="button" class="dyn-primary-btn" data-sp-test="dynamic-publish-submit" @click="submitPublish">发布</button>
        </div>
      </div>
    </div>

    <!-- ================= 编辑资料弹层（本人） ================= -->
    <div v-if="editOpen" class="dyn-overlay" data-sp-test="dynamic-edit-modal" @click.self="closeEditProfile">
      <div class="dyn-sheet" role="dialog" aria-modal="true" aria-label="编辑资料">
        <div class="dyn-sheet-head">
          <span class="dyn-sheet-title">编辑资料</span>
          <button type="button" class="dyn-sheet-close" data-sp-test="dynamic-edit-close" aria-label="关闭" @click="closeEditProfile">×</button>
        </div>
        <div class="dyn-sheet-body">
          <div class="dyn-field">
            <label class="dyn-field-label" for="dynamic-edit-signature">个性签名（最多 60 字）</label>
            <input
              id="dynamic-edit-signature"
              ref="editSignatureRef"
              v-model="editDraft.signature"
              class="dyn-input"
              data-sp-test="dynamic-edit-signature-input"
              type="text"
              maxlength="60"
              placeholder="写一句介绍自己的话"
              @input="editError = ''"
            />
          </div>
          <div class="dyn-field-row">
            <div class="dyn-field dyn-field-half">
              <label class="dyn-field-label" for="dynamic-edit-following">关注数</label>
              <input id="dynamic-edit-following" v-model="editDraft.following" class="dyn-input" data-sp-test="dynamic-edit-following-input" type="number" min="0" max="9999999" inputmode="numeric" @input="editError = ''" />
            </div>
            <div class="dyn-field dyn-field-half">
              <label class="dyn-field-label" for="dynamic-edit-followers">粉丝数</label>
              <input id="dynamic-edit-followers" v-model="editDraft.followers" class="dyn-input" data-sp-test="dynamic-edit-followers-input" type="number" min="0" max="9999999" inputmode="numeric" @input="editError = ''" />
            </div>
          </div>
          <div class="dyn-field">
            <label class="dyn-field-label" for="dynamic-edit-likes">获赞数</label>
            <input id="dynamic-edit-likes" v-model="editDraft.likes" class="dyn-input" data-sp-test="dynamic-edit-likes-input" type="number" min="0" max="9999999" inputmode="numeric" @input="editError = ''" />
            <div class="dyn-char-count">这些数字是本机展示资料，不会上传到任何服务器。</div>
          </div>
          <div v-if="editError" class="dyn-form-error" role="alert" data-sp-test="dynamic-edit-error">{{ editError }}</div>
        </div>
        <div class="dyn-sheet-foot">
          <button type="button" class="dyn-cancel-btn" data-sp-test="dynamic-edit-cancel" @click="closeEditProfile">取消</button>
          <button type="button" class="dyn-primary-btn" data-sp-test="dynamic-edit-save" @click="submitEditProfile">保存</button>
        </div>
      </div>
    </div>

    <!-- ================= 删除确认 ================= -->
    <div v-if="confirmState" class="dyn-overlay" data-sp-test="dynamic-delete-dialog" @click.self="cancelConfirm">
      <div class="dyn-confirm" role="alertdialog" aria-modal="true" aria-label="删除确认">
        <div class="dyn-confirm-icon" aria-hidden="true">🗑️</div>
        <h3 class="dyn-confirm-title">{{ confirmState.kind === 'post' ? '删除这条动态？' : '删除这条评论？' }}</h3>
        <p class="dyn-confirm-text">
          <template v-if="confirmState.kind === 'post'">「{{ confirmState.label }}」以及下面的评论会一起删除，无法恢复。</template>
          <template v-else>{{ confirmState.label }} 删除后不可恢复；它下面的跟评会变成独立评论。</template>
        </p>
        <div class="dyn-confirm-actions">
          <button type="button" class="dyn-cancel-btn" data-sp-test="dynamic-delete-cancel" @click="cancelConfirm">再想想</button>
          <button type="button" class="dyn-danger-btn" data-sp-test="dynamic-delete-confirm" @click="confirmDelete">确认删除</button>
        </div>
      </div>
    </div>

    <div v-if="toast" class="dyn-toast" role="status" data-sp-test="dynamic-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.dyn-root {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #eaf3fd 0%, #eff5fc 20%, #f6f1f8 55%, #fbf4f6 100%);
  color: #293449;
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.dyn-root * { box-sizing: border-box; }
.dyn-root button { font-family: inherit; }

/* 顶部导航 */
.dyn-header {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: center;
  padding: 40px 12px 8px;
  min-height: 84px;
}
.dyn-back {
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
.dyn-back:active { transform: scale(0.93); }
.dyn-header-title {
  margin: 0;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  color: #1f2937;
  letter-spacing: 0.3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dyn-header-side { width: 34px; justify-self: end; }
.dyn-refresh {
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
.dyn-refresh:active { transform: scale(0.93) rotate(90deg); }
.dyn-ai-generate {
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
.dyn-ai-generate:active { transform: scale(0.96); }
.dyn-ai-generate:disabled { opacity: 0.6; cursor: not-allowed; }
.dyn-generate-notice {
  margin: 0 12px 4px;
  padding: 5px 10px;
  border-radius: 9px;
  font-size: 11px;
  line-height: 1.5;
}
.dyn-generate-notice.ok { background: #e9f8ef; border: 1px solid #bfe8cd; color: #2e7d4f; }
.dyn-generate-notice.error { background: #fff1f0; border: 1px solid #ffd9d5; color: #b83a3a; }

.dyn-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 8px 12px 16px;
  scrollbar-width: thin;
}
.dyn-body--flush { padding: 0; }

/* 通用空态 / 按钮 */
.dyn-empty {
  padding: 34px 16px 20px;
  text-align: center;
  color: #7c8aa0;
  font-size: 13px;
}
.dyn-empty--inprofile { padding-top: 24px; }
.dyn-empty-icon { font-size: 30px; margin-bottom: 6px; opacity: 0.85; }
.dyn-empty p { margin: 3px 0; }
.dyn-empty-sub { font-size: 11.5px; color: #9ba7b8; line-height: 1.65; }
.dyn-outline-btn {
  margin-top: 12px;
  padding: 7px 18px;
  border-radius: 999px;
  border: 1px solid #bfd1ff;
  background: #fff;
  color: #4f6ef0;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.dyn-outline-btn:active { transform: scale(0.97); }

/* 动态卡片 */
.dyn-feed { display: flex; flex-direction: column; gap: 11px; padding-bottom: 4px; }
.dyn-card {
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 20px;
  padding: 13px 13px 11px;
  box-shadow: 0 4px 20px rgba(143, 184, 237, 0.16);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}
.dyn-card:hover { transform: translateY(-1px); box-shadow: 0 7px 22px rgba(143, 184, 237, 0.22); }
.dyn-card:active { transform: scale(0.996); }
.dyn-card--own { border-color: rgba(255, 196, 222, 0.9); box-shadow: 0 4px 20px rgba(236, 168, 199, 0.18); }
.dyn-post-head { display: flex; align-items: center; gap: 9px; }
.dyn-avatar-btn {
  flex: none;
  width: 38px;
  height: 38px;
  padding: 0;
  border: none;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #d7e7ff, #f4dfff 55%, #ffdbe8);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 7px rgba(120, 140, 200, 0.2);
  outline: none;
}
.dyn-avatar-btn:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 2px; }
.dyn-avatar-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dyn-avatar-text { font-size: 15px; font-weight: 700; color: #4a63b8; line-height: 1; }
.dyn-who { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dyn-name-btn {
  align-self: flex-start;
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  color: #23314a;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.45;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  overflow-wrap: anywhere;
  text-align: left;
}
.dyn-name-btn:hover { color: #4f6ef0; }
.dyn-me-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  font-size: 9px;
  font-weight: 700;
  color: #c04a7c;
  background: #ffe9f1;
  border: 1px solid #ffd4e5;
  border-radius: 5px;
  padding: 0 4px;
  line-height: 1.55;
  margin-left: 3px;
  vertical-align: middle;
}
.dyn-subline {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 2px 7px;
  font-size: 10.5px;
  color: #94a1b4;
  line-height: 1.45;
}
.dyn-signature-inline {
  color: #9a8fb3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 180px;
  font-style: italic;
}
.dyn-more {
  flex: none;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #97a4b8;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dyn-more:hover { background: rgba(235, 240, 250, 0.9); color: #5b6f92; }
.dyn-content {
  margin: 9px 1px 8px;
  font-size: 13.5px;
  line-height: 1.72;
  color: #2d3b52;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.dyn-media {
  position: relative;
  width: 100%;
  min-height: 122px;
  max-height: 210px;
  border-radius: 14px;
  overflow: hidden;
  margin: 7px 0 4px;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dyn-media-img { width: 100%; height: 100%; max-height: 210px; object-fit: cover; display: block; border-radius: 14px; }
.dyn-media-placeholder {
  width: 100%;
  min-height: 122px;
  height: 100%;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #5c7094;
  text-align: center;
  background:
    radial-gradient(circle at 82% 18%, rgba(255, 255, 255, 0.62) 0 12%, transparent 13%),
    radial-gradient(circle at 16% 82%, rgba(255, 255, 255, 0.45) 0 16%, transparent 17%);
}
.dyn-media-icon { font-size: 22px; line-height: 1; opacity: 0.78; }
.dyn-media-label { font-size: 12px; font-weight: 600; letter-spacing: 0.2px; color: #4b6084; overflow-wrap: anywhere; }
.dyn-media-mood { font-size: 10px; color: #7b8ca8; background: rgba(255, 255, 255, 0.58); border-radius: 999px; padding: 1px 9px; font-weight: 600; }
.dyn-actions {
  display: flex;
  align-items: center;
  gap: 4px 6px;
  margin-top: 6px;
  padding-top: 2px;
}
.dyn-action {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  min-height: 28px;
  padding: 3px 8px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #7f8fa6;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;
}
.dyn-action:hover { background: rgba(236, 241, 250, 0.9); color: #4f6ef0; }
.dyn-like.active { color: #e0527c; font-weight: 700; background: rgba(255, 232, 241, 0.8); }
.dyn-share.active { color: #3f8f6a; font-weight: 700; background: rgba(226, 247, 236, 0.85); }
.dyn-bookmark.active { color: #b8860b; font-weight: 700; background: rgba(255, 246, 214, 0.9); }
.dyn-like:focus-visible, .dyn-action:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 1px; }
.dyn-open { margin-left: auto; color: #6b7fa3; font-weight: 600; }
.dyn-action-static { cursor: default; }
.dyn-action-static:hover { background: transparent; color: #7f8fa6; }
.dyn-danger { margin-left: auto; color: #d45b5b; font-weight: 600; }
.dyn-danger:hover { background: #fff1f0; color: #c04444; }
.dyn-preview {
  margin-top: 7px;
  padding: 8px 10px 6px;
  border-radius: 12px;
  background: rgba(243, 247, 255, 0.78);
  border: 1px solid rgba(224, 234, 250, 0.9);
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: pointer;
}
.dyn-preview-row { font-size: 11.5px; line-height: 1.62; color: #56657d; overflow-wrap: anywhere; }
.dyn-preview-name { font-weight: 700; color: #4b5e81; margin-right: 5px; }
.dyn-preview-text { color: #5e6e87; }
.dyn-reply-at { color: #3f6bd8; font-weight: 600; }
.dyn-preview-more {
  align-self: flex-start;
  border: none;
  background: transparent;
  color: #6b8fe0;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 2px 1px;
}
.dyn-preview-more:hover { text-decoration: underline; }

/* 发现 */
.dyn-searchbar {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 11px;
  margin: 2px 0 8px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid #e6ecf7;
  box-shadow: 0 2px 9px rgba(70, 100, 160, 0.06);
}
.dyn-search-icon { font-size: 12px; opacity: 0.65; flex: none; }
.dyn-search-input {
  flex: 1;
  min-width: 0;
  height: 36px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 12.5px;
  color: #2b3b54;
  font-family: inherit;
}
.dyn-search-input::placeholder { color: #a6b1c1; }
.dyn-search-input::-webkit-search-cancel-button { display: none; }
.dyn-search-clear {
  flex: none;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: #eef2fa;
  color: #7b8aa0;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dyn-filter-row { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 10px; }
.dyn-filter-chip {
  padding: 5px 14px;
  border-radius: 999px;
  border: 1px solid #e5e9f3;
  background: rgba(255, 255, 255, 0.78);
  color: #73829a;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.dyn-filter-chip.active {
  border-color: transparent;
  background: linear-gradient(135deg, #6c8cd5, #7d7fe0);
  color: #fff;
  box-shadow: 0 3px 10px rgba(108, 140, 213, 0.3);
}
.dyn-discover-list { display: flex; flex-direction: column; gap: 8px; padding-bottom: 6px; }
.dyn-discover-summary { font-size: 10.5px; color: #94a1b4; padding: 1px 3px 2px; }
.dyn-result {
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 10px 12px 9px;
  box-shadow: 0 3px 14px rgba(143, 184, 237, 0.13);
  cursor: pointer;
  outline: none;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.dyn-result:hover { transform: translateY(-1px); box-shadow: 0 5px 18px rgba(143, 184, 237, 0.2); }
.dyn-result:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 2px; }
.dyn-result-head { display: flex; align-items: center; gap: 7px; }
.dyn-result-who { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.4; }
.dyn-result-name { font-size: 12px; font-weight: 700; color: #2c3b55; overflow-wrap: anywhere; }
.dyn-result-time { font-size: 10px; color: #99a5b7; }
.dyn-result-stat { font-size: 10.5px; color: #d0688e; font-weight: 600; white-space: nowrap; }
.dyn-result-content {
  margin: 6px 1px 6px;
  font-size: 12.5px;
  line-height: 1.68;
  color: #41516a;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.dyn-result-foot { display: flex; align-items: center; gap: 8px; font-size: 10px; color: #98a5b8; }
.dyn-result-imgtag { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 130px; }
.dyn-result-go { margin-left: auto; color: #6b8fe0; font-weight: 600; white-space: nowrap; }

/* 通知 */
.dyn-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 2px 2px 9px; }
.dyn-section-title { margin: 0; font-size: 13.5px; font-weight: 700; color: #2a3850; display: flex; align-items: center; gap: 6px; }
.dyn-section-count { font-size: 10px; font-weight: 700; color: #d0507e; background: #ffe9f1; border-radius: 999px; padding: 1px 8px; }
.dyn-markall {
  border: 1px solid #dce6fb;
  background: rgba(255, 255, 255, 0.82);
  color: #4f6ef0;
  font-size: 10.5px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.dyn-markall:disabled { opacity: 0.42; cursor: default; }
.dyn-notify-list { display: flex; flex-direction: column; gap: 7px; }
.dyn-notify {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  text-align: left;
  width: 100%;
  padding: 10px 10px 9px;
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.66);
  box-shadow: 0 2px 10px rgba(143, 184, 237, 0.1);
  cursor: pointer;
  font-family: inherit;
  color: inherit;
}
.dyn-notify.unread { background: rgba(255, 251, 253, 0.92); border-color: rgba(255, 205, 224, 0.9); }
.dyn-notify:hover { box-shadow: 0 4px 14px rgba(143, 184, 237, 0.18); }
.dyn-notify:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 2px; }
.dyn-notify-avatar {
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #d7e7ff, #f2ddff 55%, #ffdbe8);
  color: #5268b4;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dyn-notify-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dyn-notify-line { font-size: 11.8px; line-height: 1.6; color: #44556f; overflow-wrap: anywhere; }
.dyn-notify-kind { margin-right: 3px; font-size: 11px; }
.dyn-notify-from { color: #2a3a54; font-weight: 700; margin-right: 4px; }
.dyn-notify-text { color: #576881; }
.dyn-notify-time { font-size: 10px; color: #9ba8ba; }
.dyn-unread-dot { flex: none; width: 7px; height: 7px; border-radius: 50%; background: #f25c86; margin-top: 5px; box-shadow: 0 0 0 2px rgba(242, 92, 134, 0.16); }
.dyn-notify-go { flex: none; align-self: center; color: #a7b3c6; font-size: 16px; line-height: 1; }

/* 个人主页 */
.dyn-profile { display: flex; flex-direction: column; padding-bottom: 8px; }
.dyn-hero {
  position: relative;
  height: 172px;
  flex: none;
  background-size: cover;
  background-position: center;
  border-radius: 0 0 28px 28px;
  overflow: hidden;
}
.dyn-hero-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 46%, rgba(250, 247, 255, 0.42) 100%);
}
.dyn-hero-back {
  position: absolute;
  top: 42px;
  left: 14px;
  z-index: 2;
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
  box-shadow: 0 3px 10px rgba(60, 80, 140, 0.16);
  backdrop-filter: blur(8px);
}
.dyn-hero-back:active { transform: scale(0.93); }
.dyn-hero-hint {
  position: absolute;
  top: 49px;
  right: 58px;
  z-index: 2;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1px;
  color: rgba(74, 95, 150, 0.62);
  background: rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  padding: 2px 9px;
}
.dyn-hero-refresh {
  position: absolute;
  top: 42px;
  right: 14px;
  z-index: 2;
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
  box-shadow: 0 2px 8px rgba(70, 100, 180, 0.14);
  transition: transform 0.15s ease;
}
.dyn-hero-refresh:active { transform: scale(0.93) rotate(90deg); }
.dyn-profile-card {
  position: relative;
  z-index: 2;
  margin: -42px 14px 0;
  padding: 0 14px 13px;
  text-align: center;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  box-shadow: 0 8px 28px rgba(130, 150, 205, 0.16);
  backdrop-filter: blur(14px);
}
.dyn-profile-avatar-wrap { position: relative; display: inline-block; margin-top: -38px; }
.dyn-profile-avatar {
  width: 78px;
  height: 78px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 4px 14px rgba(110, 130, 190, 0.24);
  background: linear-gradient(135deg, #cfe3ff, #e4dcff 52%, #ffddea);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;
}
.dyn-profile-avatar-img { object-fit: cover; display: block; }
.dyn-profile-avatar-text { font-size: 28px; font-weight: 800; color: #4a63b8; line-height: 1; }
.dyn-online-dot {
  position: absolute;
  right: 3px;
  bottom: 5px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #4ecb71;
  border: 2px solid #fff;
  box-shadow: 0 1px 4px rgba(50, 140, 80, 0.3);
}
.dyn-profile-name-row { display: flex; align-items: center; justify-content: center; gap: 5px; margin-top: 6px; }
.dyn-profile-name { margin: 0; font-size: 19px; font-weight: 800; color: #22304a; letter-spacing: 0.3px; overflow-wrap: anywhere; }
.dyn-self-tag { font-size: 9px; font-weight: 700; color: #c04a7c; background: #ffeaf2; border-radius: 6px; padding: 1px 6px; margin-top: 3px; }
.dyn-verified { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; background: #5c8dff; color: #fff; font-size: 10px; font-weight: 800; margin-top: 4px; }
.dyn-profile-handle { margin-top: 2px; font-size: 11px; color: #97a4b8; overflow-wrap: anywhere; }
.dyn-profile-signature { margin: 8px 6px 0; font-size: 12px; line-height: 1.65; color: #5b6c85; overflow-wrap: anywhere; }
.dyn-profile-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 11px; }
.dyn-btn {
  min-width: 0;
  height: 34px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.dyn-btn:active { transform: scale(0.97); }
.dyn-btn-primary { border: none; background: linear-gradient(135deg, #6c8cd5, #4a6fbf); color: #fff; box-shadow: 0 4px 12px rgba(74, 111, 191, 0.32); }
.dyn-btn-ghost { border: 1px solid #c9d7fb; background: #f5f8ff; color: #4f6ef0; }
.dyn-btn-ghost:disabled { opacity: 0.46; cursor: not-allowed; }
.dyn-btn-icon { border: 1px solid #c9d7fb; background: #f5f8ff; color: #4f6ef0; width: 34px; padding: 0; font-size: 15px; }
.dyn-stats { display: flex; align-items: center; justify-content: space-around; margin-top: 12px; padding-top: 10px; border-top: 1px solid #f1f3f8; }
.dyn-stat { display: flex; flex-direction: column; align-items: center; gap: 1px; flex: 1; }
.dyn-stat b { font-size: 16px; font-weight: 800; color: #263550; line-height: 1.35; }
.dyn-stat span { font-size: 10px; color: #96a3b7; }
.dyn-divider { width: 1px; height: 22px; background: #eef1f6; }
.dyn-profile-tabs { display: flex; justify-content: center; gap: 4px; margin: 12px 14px 8px; background: rgba(255, 255, 255, 0.6); border-radius: 14px; padding: 4px; box-shadow: 0 3px 12px rgba(143, 184, 237, 0.12); }
.dyn-profile-tab { position: relative; flex: 1 1 0; min-height: 32px; border: none; background: transparent; border-radius: 11px; padding: 5px 8px; font-size: 12px; font-weight: 700; color: #7a8aa3; cursor: pointer; transition: background 0.15s ease, color 0.15s ease; }
.dyn-profile-tab.active { color: #fff; background: linear-gradient(135deg, #6c8cd5, #4a6fbf); box-shadow: 0 3px 9px rgba(74, 111, 191, 0.28); }
.dyn-profile-tab.active i { color: #4a6fbf; background: rgba(255, 255, 255, 0.92); }
.dyn-profile-tab:focus-visible { outline: 2px solid #6b8fe0; outline-offset: 1px; }
.dyn-profile-tab i { font-style: normal; font-size: 10px; font-weight: 700; color: #7e93c9; background: #eef3ff; border-radius: 999px; padding: 1px 6px; margin-left: 3px; }
.dyn-profile-posts { display: flex; flex-direction: column; gap: 8px; padding: 2px 12px 0; }
.dyn-pcard {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 10px 12px 8px;
  box-shadow: 0 3px 12px rgba(143, 184, 237, 0.13);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.dyn-pcard:hover { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(143, 184, 237, 0.2); }
.dyn-pcard-head { display: flex; align-items: center; gap: 6px; }
.dyn-avatar-small {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(135deg, #d7e7ff, #f4dfff 55%, #ffdbe8);
  color: #5268b4;
  font-size: 10.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  line-height: 1;
}
.dyn-avatar-small img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dyn-avatar-mini { width: 22px; height: 22px; }
.dyn-pcard-name { font-size: 12px; font-weight: 700; color: #2d3c56; }
.dyn-pcard-time { margin-left: auto; font-size: 10px; color: #9ba8ba; }
.dyn-pcard-content { margin: 7px 1px 5px; font-size: 12.5px; line-height: 1.68; color: #3c4d67; white-space: pre-wrap; overflow-wrap: anywhere; }
.dyn-pcard-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 5px; }
.dyn-tag { display: inline-flex; align-items: center; font-size: 9.5px; font-weight: 600; color: #7b6aa0; background: #f4f0ff; border-radius: 999px; padding: 1px 7px; line-height: 1.6; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dyn-pcard-foot { display: flex; align-items: center; gap: 7px; margin-top: 1px; color: #8796ad; font-size: 10.5px; }
.dyn-pcard-count { display: inline-flex; align-items: center; gap: 2px; }
.dyn-pcard-go { margin-left: auto; color: #6b8fe0; font-weight: 600; }
.dyn-profile-bottom-space { height: 10px; }

/* 详情 */
.dyn-detail-card {
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 13px 13px 11px;
  box-shadow: 0 4px 20px rgba(143, 184, 237, 0.15);
  backdrop-filter: blur(12px);
}
.dyn-detail-head { display: flex; align-items: center; gap: 9px; }
.dyn-detail-content { margin: 10px 1px 8px; font-size: 14px; line-height: 1.76; color: #2b3951; white-space: pre-wrap; overflow-wrap: anywhere; }
.dyn-detail-actions { margin-top: 7px; gap: 4px 8px; }
.dyn-own-note { margin-top: 5px; text-align: right; font-size: 10px; color: #a3adbb; }
.dyn-comments { margin-top: 13px; }
.dyn-comments-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 3px 7px; }
.dyn-comments-head h3 { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 700; color: #2b3a53; }
.dyn-comments-count { font-size: 10px; font-weight: 700; color: #4f6ef0; background: #eef3ff; border-radius: 999px; padding: 1px 7px; }
.dyn-comments-hint { font-size: 10px; color: #a3adbc; }
.dyn-empty-small { padding: 20px 8px; text-align: center; font-size: 12px; color: #9aa6b8; background: rgba(255, 255, 255, 0.66); border: 1px dashed #e2e8f0; border-radius: 13px; }
.dyn-thread { display: flex; flex-direction: column; gap: 7px; }
.dyn-comment {
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid #eef1f6;
  border-radius: 13px;
  padding: 9px 11px 7px;
  box-shadow: 0 1px 5px rgba(70, 100, 160, 0.04);
}
.dyn-comment-child { margin-left: 16px; background: rgba(250, 252, 255, 0.92); border-left: 2px solid #e3dcff; border-radius: 4px 13px 13px 4px; }
.dyn-comment-own { background: #fbf7ff; border-color: #ecdfff; }
.dyn-comment-head { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; }
.dyn-comment-name { font-size: 12px; font-weight: 700; color: #36475e; max-width: 120px; overflow-wrap: anywhere; }
.dyn-floor { font-size: 10px; color: #8b98ad; background: #f3f5fa; border-radius: 5px; padding: 1px 5px; }
.dyn-floor-reply { color: #7a6bb8; background: #f4f0ff; }
.dyn-comment-time { margin-left: auto; font-size: 10px; color: #a1acba; white-space: nowrap; }
.dyn-comment-text { margin: 5px 0 3px; font-size: 12.5px; line-height: 1.7; color: #44546c; white-space: pre-wrap; overflow-wrap: anywhere; }
.dyn-comment-actions { display: flex; gap: 4px; margin-top: 1px; }
.dyn-reply-btn { border: none; background: transparent; color: #8392a8; font-size: 10.5px; font-weight: 600; padding: 3px 6px; border-radius: 6px; cursor: pointer; }
.dyn-reply-btn:hover { background: #f0f4fb; color: #4f6ef0; }
.dyn-reply-btn-danger:hover { background: #fff1f0; color: #d45b5b; }
.dyn-detail-bottom-space { height: 5px; }

/* 底部评论输入 */
.dyn-composer {
  flex: 0 0 auto;
  padding: 7px 12px 10px;
  background: rgba(255, 255, 255, 0.92);
  border-top: 1px solid #e7ecf4;
  backdrop-filter: blur(10px);
  box-shadow: 0 -3px 12px rgba(70, 100, 160, 0.06);
}
.dyn-reply-tip { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; padding: 4px 8px; border-radius: 8px; background: #f1efff; color: #5d6f92; font-size: 10.5px; }
.dyn-reply-tip b { color: #4f6ef0; font-weight: 700; }
.dyn-reply-tip button { border: none; background: transparent; color: #4f6ef0; font-size: 10.5px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
.dyn-composer-row { display: flex; align-items: flex-end; gap: 7px; }
.dyn-comment-input {
  flex: 1;
  min-width: 0;
  min-height: 38px;
  max-height: 76px;
  padding: 8px 11px;
  border-radius: 12px;
  border: 1px solid #e2e6f2;
  background: #faf9fe;
  color: #2c3b53;
  font-size: 12.5px;
  line-height: 1.55;
  resize: none;
  outline: none;
  font-family: inherit;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.dyn-comment-input:focus { border-color: #b3a7ef; background: #fff; }
.dyn-comment-input::placeholder { color: #a9b3c4; }
.dyn-comment-submit {
  flex: none;
  height: 36px;
  padding: 0 15px;
  border: none;
  border-radius: 11px;
  background: linear-gradient(135deg, #6c8cd5, #7d7fe0);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 3px 9px rgba(108, 140, 213, 0.3);
}
.dyn-comment-submit:active { transform: scale(0.96); }
.dyn-comment-error { margin-top: 5px; font-size: 10.5px; color: #d45b5b; }

/* 底部导航 */
.dyn-nav {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  align-items: center;
  padding: 5px 6px 8px;
  background: rgba(255, 255, 255, 0.84);
  border-top: 1px solid rgba(231, 235, 246, 0.95);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 -4px 18px rgba(120, 140, 190, 0.08);
  z-index: 20;
}
.dyn-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  height: 42px;
  border: none;
  background: transparent;
  color: #9aa6b9;
  font-size: 9.5px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 12px;
  padding: 0;
  transition: color 0.15s ease, background 0.15s ease;
}
.dyn-nav-item:hover { background: rgba(238, 243, 255, 0.7); }
.dyn-nav-item.active { color: #4f6ef0; }
.dyn-nav-item:focus-visible { outline: 2px solid #6b8fe0; outline-offset: -2px; }
.dyn-nav-icon { position: relative; display: inline-flex; align-items: center; justify-content: center; height: 22px; }
.dyn-nav-bell { overflow: visible; }
.dyn-nav-badge {
  position: absolute;
  top: -5px;
  right: -11px;
  min-width: 15px;
  height: 15px;
  padding: 0 3px;
  border-radius: 8px;
  background: #ff4f79;
  color: #fff;
  font-size: 8.5px;
  font-weight: 800;
  line-height: 15px;
  text-align: center;
  border: 1.5px solid #fff;
  box-sizing: content-box;
  box-shadow: 0 2px 5px rgba(220, 60, 100, 0.3);
}
.dyn-nav-plus {
  width: 42px;
  height: 42px;
  margin: -4px auto 0;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #6c8cd5 0%, #7d7fe0 55%, #a68be8 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 5px 14px rgba(108, 140, 213, 0.42);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.dyn-nav-plus:hover { transform: translateY(-1px) scale(1.03); box-shadow: 0 7px 18px rgba(108, 140, 213, 0.48); }
.dyn-nav-plus:active { transform: scale(0.94); }
.dyn-nav-plus:focus-visible { outline: 2px solid #294d9e; outline-offset: 2px; }

/* 弹层 */
.dyn-overlay {
  position: absolute;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 16px;
  background: rgba(28, 38, 62, 0.4);
  backdrop-filter: blur(4px);
  animation: dyn-fade 0.16s ease-out;
}
@keyframes dyn-fade { from { opacity: 0; } to { opacity: 1; } }
.dyn-sheet {
  width: 100%;
  max-width: 334px;
  max-height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 14px 44px rgba(28, 35, 70, 0.28);
  overflow: hidden;
  animation: dyn-pop 0.18s ease-out;
}
@keyframes dyn-pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
.dyn-sheet-head { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 13px 15px 10px; border-bottom: 1px solid #f2f2f8; }
.dyn-sheet-title { font-size: 14px; font-weight: 700; color: #25324b; }
.dyn-sheet-close { width: 26px; height: 26px; border: none; border-radius: 50%; background: #f4f2fa; color: #8390a6; font-size: 17px; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.dyn-sheet-body { flex: 1; min-height: 0; overflow-y: auto; padding: 10px 15px 4px; display: flex; flex-direction: column; gap: 9px; scrollbar-width: thin; }
.dyn-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dyn-field-row { display: flex; gap: 8px; }
.dyn-field-half { flex: 1; min-width: 0; }
.dyn-field-label { font-size: 11px; font-weight: 600; color: #6b7a91; letter-spacing: 0.2px; line-height: 1.5; }
.dyn-required { color: #e0527c; }
.dyn-optional { color: #a3adbb; font-weight: 400; }
.dyn-input, .dyn-textarea {
  width: 100%;
  border: 1px solid #e1e4f0;
  border-radius: 11px;
  background: #faf9fe;
  color: #2a3952;
  font-size: 12.5px;
  font-family: inherit;
  outline: none;
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}
.dyn-input { height: 38px; padding: 0 11px; }
.dyn-textarea { padding: 9px 11px; resize: none; line-height: 1.65; min-height: 82px; }
.dyn-input:focus, .dyn-textarea:focus { border-color: #b0b4ef; background: #fff; box-shadow: 0 0 0 3px rgba(140, 150, 230, 0.12); }
.dyn-input::placeholder, .dyn-textarea::placeholder { color: #a8b2c3; }
.dyn-input.invalid, .dyn-textarea.invalid { border-color: #f0a4b2; background: #fff8fa; box-shadow: 0 0 0 3px rgba(224, 82, 124, 0.08); }
.dyn-char-count { text-align: right; font-size: 10px; color: #a3adbb; }
.dyn-hint-box { font-size: 10px; line-height: 1.6; color: #8e9bb0; background: #f7f6fd; border: 1px solid #efedf8; border-radius: 9px; padding: 7px 9px; }
.dyn-form-error { padding: 7px 10px; border-radius: 9px; background: #fff1f4; border: 1px solid #ffd9e1; color: #b83a57; font-size: 11.5px; line-height: 1.5; }
.dyn-sheet-foot { flex: none; display: flex; gap: 8px; padding: 9px 15px 13px; border-top: 1px solid #f2f2f8; }
.dyn-cancel-btn { flex: 1; height: 37px; border-radius: 11px; border: 1px solid #e4e5f0; background: #faf9fe; color: #6b7a91; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.dyn-primary-btn { flex: 1.5; height: 37px; border: none; border-radius: 11px; background: linear-gradient(135deg, #6c8cd5, #7d7fe0); color: #fff; font-size: 12.5px; font-weight: 700; cursor: pointer; box-shadow: 0 3px 10px rgba(108, 140, 213, 0.32); }
.dyn-primary-btn:active { transform: scale(0.98); }
.dyn-danger-btn { flex: 1.5; height: 37px; border: none; border-radius: 11px; background: #d45b5b; color: #fff; font-size: 12.5px; font-weight: 700; cursor: pointer; }
.dyn-confirm {
  width: 100%;
  max-width: 280px;
  border-radius: 20px;
  background: #fff;
  padding: 18px 16px 14px;
  text-align: center;
  box-shadow: 0 14px 44px rgba(28, 35, 70, 0.28);
  animation: dyn-pop 0.18s ease-out;
}
.dyn-confirm-icon { font-size: 26px; margin-bottom: 4px; }
.dyn-confirm-title { margin: 0 0 5px; font-size: 15px; font-weight: 700; color: #25324b; }
.dyn-confirm-text { margin: 0 0 13px; font-size: 11.5px; line-height: 1.7; color: #7b8aa0; overflow-wrap: anywhere; }
.dyn-confirm-actions { display: flex; gap: 8px; }
.dyn-toast {
  position: absolute;
  top: 92px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 80;
  max-width: 80%;
  padding: 7px 15px;
  border-radius: 999px;
  background: rgba(34, 44, 70, 0.9);
  color: #fff;
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 4px 14px rgba(20, 35, 70, 0.25);
  animation: dyn-fade 0.18s ease-out;
}

@media (max-width: 350px) {
  .dyn-header { padding-left: 8px; padding-right: 8px; }
  .dyn-body { padding-left: 8px; padding-right: 8px; }
  .dyn-body--flush { padding-left: 0; padding-right: 0; }
  .dyn-card { padding-left: 10px; padding-right: 10px; }
  .dyn-profile-card { margin-left: 10px; margin-right: 10px; }
  .dyn-composer { padding-left: 8px; padding-right: 8px; }
  .dyn-nav { padding-left: 2px; padding-right: 2px; }
  .dyn-filter-row { gap: 5px; }
  .dyn-filter-chip { padding: 5px 10px; }
}
</style>
