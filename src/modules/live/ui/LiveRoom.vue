<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  LIVE_AMOUNT_PRESETS,
  LIVE_GIFTS,
  formatLiveAmount,
  formatLiveCount,
  initialOf,
  validateLiveSuperchat,
  type LiveRoomDetailView,
} from '../view-model';

const props = defineProps<{ detail: LiveRoomDetailView }>();

const emit = defineEmits<{
  (event: 'back'): void;
  (event: 'follow'): void;
  (event: 'like'): void;
  (event: 'next-content'): void;
  (event: 'send-barrage', text: string): void;
  (event: 'send-superchat', payload: { amount: number; text: string; anonymous: boolean }): void;
  (event: 'send-gift', payload: { gift: string; icon: string; price: number; anonymous: boolean }): void;
}>();

const BARRAGE_INPUT_ID = 'sp-live-barrage-input';
const SC_AMOUNT_ID = 'sp-live-sc-amount';
const SC_TEXT_ID = 'sp-live-sc-text';
const SC_TITLE_ID = 'sp-live-sc-title';
const GIFT_TITLE_ID = 'sp-live-gift-title';

const barrageDraft = ref('');
const thoughtOpen = ref(false);
const scOpen = ref(false);
const scAmount = ref('30');
const scText = ref('');
const scError = ref('');
const scAnonymous = ref(false);
const giftOpen = ref(false);
const giftAnonymous = ref(false);
const toast = ref('');
const coverFailed = ref(false);
const barrageListEl = ref<HTMLElement | null>(null);
const scTextareaEl = ref<HTMLTextAreaElement | null>(null);

interface HeartBurst {
  id: number;
  dx: number;
  char: string;
}
const heartBursts = ref<HeartBurst[]>([]);
let heartSeq = 0;
let heartTimers: ReturnType<typeof setTimeout>[] = [];
let toastTimer: ReturnType<typeof setTimeout> | null = null;

const flyBarrage = computed(() => props.detail.barrage.slice(-4));

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
    toastTimer = null;
  }, 2200);
}

function clearHearts(): void {
  for (const timer of heartTimers) clearTimeout(timer);
  heartTimers = [];
  heartBursts.value = [];
}

function scrollBarrageToBottom(): void {
  const el = barrageListEl.value;
  if (el) el.scrollTop = el.scrollHeight;
}

function amountTier(amount: number): string {
  if (amount >= 100) return 'is-gold';
  if (amount >= 50) return 'is-pink';
  return 'is-blue';
}

function follow(): void {
  const wasFollowed = props.detail.followed;
  emit('follow');
  showToast(wasFollowed ? `已取消关注 ${props.detail.streamer}` : `已关注 ${props.detail.streamer}（仅本地保存）`);
}

function like(): void {
  const wasLiked = props.detail.liked;
  emit('like');
  if (wasLiked) {
    showToast('已取消点赞');
    return;
  }
  const id = ++heartSeq;
  heartBursts.value.push({
    id,
    dx: Math.round(Math.random() * 26 - 13),
    char: id % 2 === 0 ? '♥' : '❤',
  });
  const timer = setTimeout(() => {
    heartBursts.value = heartBursts.value.filter(burst => burst.id !== id);
    heartTimers = heartTimers.filter(item => item !== timer);
  }, 950);
  heartTimers.push(timer);
  showToast(`已点赞 ${props.detail.streamer} · 本地计数 +1`);
}

function nextContent(): void {
  if (props.detail.contentTotal <= 0) return;
  emit('next-content');
}

function sendBarrage(): void {
  const text = barrageDraft.value.replace(/\s+/g, ' ').trim();
  if (!text) {
    showToast('先写点什么，再发弹幕吧。');
    return;
  }
  emit('send-barrage', text);
  barrageDraft.value = '';
  showToast('弹幕已发送 · 仅保存在本地');
}

function openSc(): void {
  scError.value = '';
  scOpen.value = true;
  giftOpen.value = false;
  nextTick(() => {
    scTextareaEl.value?.focus();
  });
}

function closeSc(): void {
  scOpen.value = false;
  scError.value = '';
}

function openGift(): void {
  giftOpen.value = true;
  scOpen.value = false;
}

function closeGift(): void {
  giftOpen.value = false;
}

function pickAmount(amount: number): void {
  scAmount.value = String(amount);
  scError.value = '';
}

function submitSc(): void {
  const check = validateLiveSuperchat(scAmount.value, scText.value);
  if (!check.ok) {
    scError.value = check.error;
    return;
  }
  emit('send-superchat', { amount: check.amount, text: check.text, anonymous: scAnonymous.value });
  scOpen.value = false;
  scError.value = '';
  scAmount.value = '30';
  scText.value = '';
  const who = scAnonymous.value ? '匿名' : '';
  scAnonymous.value = false;
  showToast(`醒目留言已发送${who} · ¥${formatLiveAmount(check.amount)}（仅本地保存）`);
}

function sendGift(gift: { name: string; icon: string; price: number }): void {
  const anonymous = giftAnonymous.value;
  emit('send-gift', { gift: gift.name, icon: gift.icon, price: gift.price, anonymous });
  giftOpen.value = false;
  giftAnonymous.value = false;
  showToast(`已送出 ${gift.icon}${gift.name}（${gift.price} 币）${anonymous ? ' · 匿名' : ''} · 仅本地保存`);
}

// 弹幕列表随新消息滚动到底部（最新在下）。
watch(
  () => props.detail.barrage.length,
  async () => {
    await nextTick();
    scrollBarrageToBottom();
  },
);

// 切换房间时清掉本地临时 UI 状态（不写回持久状态）。
watch(
  () => props.detail.id,
  () => {
    thoughtOpen.value = false;
    scOpen.value = false;
    scError.value = '';
    giftOpen.value = false;
    giftAnonymous.value = false;
    scAnonymous.value = false;
    barrageDraft.value = '';
    coverFailed.value = false;
    clearHearts();
  },
);

// AI 重新写入封面地址时，给新地址一次加载机会（失败仍会回落到渐变封面）。
watch(
  () => props.detail.cover,
  () => {
    coverFailed.value = false;
  },
);

onMounted(async () => {
  await nextTick();
  scrollBarrageToBottom();
  showToast(props.detail.isDemo ? `已进入直播间 · 本地演示` : `已进入直播间`);
});

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = null;
  clearHearts();
});
</script>

<template>
  <section class="sp-live-room" data-sp-test="live-room" :data-room-id="detail.id" :data-status="detail.status" :aria-label="`${detail.streamer}的直播间：${detail.title}`">
    <header class="sp-live-room-top">
      <button
        type="button"
        class="sp-live-round-btn"
        data-sp-test="live-room-back"
        aria-label="返回直播广场"
        title="返回直播广场"
        @click="emit('back')"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <div class="sp-live-streamer">
        <span class="sp-live-avatar" aria-hidden="true">{{ detail.streamerInitial }}</span>
        <span class="sp-live-streamer-text">
          <span class="sp-live-streamer-name" data-sp-test="live-room-streamer">{{ detail.streamer }}</span>
          <span class="sp-live-follower-count" data-sp-test="live-follower-count">{{ detail.followerText }} 粉丝</span>
        </span>
      </div>
      <button
        type="button"
        class="sp-live-follow-btn"
        :class="{ 'is-following': detail.followed }"
        data-sp-test="live-follow"
        :aria-pressed="detail.followed"
        :aria-label="detail.followed ? '取消关注主播' : '关注主播'"
        :title="detail.followed ? '已关注，点击取消' : '关注主播'"
        @click="follow"
      >{{ detail.followed ? '已关注' : '+ 关注' }}</button>
    </header>

    <div class="sp-live-room-scroll" :class="{ 'is-locked': scOpen || giftOpen }">
      <section
        class="sp-live-stage"
        :class="`sp-live-tone-${detail.tone}`"
        data-sp-test="live-stage"
        :aria-label="detail.isDemo ? '直播画面占位：本地演示渐变封面，没有真实视频流' : '直播画面占位：AI 剧情封面'"
      >
        <span class="sp-live-stage-glow" aria-hidden="true"></span>
        <span class="sp-live-stage-watermark" aria-hidden="true">{{ detail.streamerInitial }}</span>
        <span class="sp-live-stage-emoji" aria-hidden="true">{{ detail.coverEmoji }}</span>
        <img
          v-if="detail.cover && !coverFailed"
          class="sp-live-stage-img"
          :src="detail.cover"
          alt=""
          @error="coverFailed = true"
        />
        <span class="sp-live-stage-shade" aria-hidden="true"></span>

        <span class="sp-live-marquee" aria-hidden="true">
          <span
            v-for="(item, index) in flyBarrage"
            :key="item.id"
            class="sp-live-fly"
            :style="{ top: (42 + index * 23) + 'px', animationDelay: (-(index * 2.4)) + 's' }"
          ><b>{{ item.name }}</b>{{ item.text }}</span>
        </span>

        <span class="sp-live-stage-badge" :class="detail.isLive ? 'is-live' : 'is-ended'">
          <i v-if="detail.isLive" class="sp-live-live-dot"></i>{{ detail.statusLabel }}<template v-if="detail.isDemo"> · 本地演示</template>
        </span>
        <span class="sp-live-stage-viewers" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-6.8 10-6.8S22 12 22 12s-3.8 6.8-10 6.8S2 12 2 12Z" /><circle cx="12" cy="12" r="2.8" /></svg>
          {{ detail.viewerText }} 在线
        </span>
        <span class="sp-live-entered" data-sp-test="live-entered"><i aria-hidden="true"></i>已进入</span>
        <span class="sp-live-stage-note">{{ detail.isDemo ? '演示封面 · 非真实直播画面' : 'AI 剧情封面 · 非真实视频流' }}</span>
        <span v-if="detail.isLive" class="sp-live-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      </section>

      <section class="sp-live-room-info">
        <h2 class="sp-live-room-title" data-sp-test="live-room-title">{{ detail.title }}</h2>
        <p v-if="detail.desc" class="sp-live-room-desc" data-sp-test="live-room-desc">{{ detail.desc }}</p>
        <div class="sp-live-room-stats">
          <span class="sp-live-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.8-6.8 10-6.8S22 12 22 12s-3.8 6.8-10 6.8S2 12 2 12Z" /><circle cx="12" cy="12" r="2.8" /></svg>
            在线 <b data-sp-test="live-viewer-count">{{ detail.viewerText }}</b>
          </span>
          <span class="sp-live-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.6c-.3 0-.6-.1-.9-.3C7 17 2.8 13.3 2.8 8.9 2.8 5.9 5 3.8 7.7 3.8c1.8 0 3.4.9 4.3 2.3.9-1.4 2.5-2.3 4.3-2.3 2.7 0 4.9 2.1 4.9 5.1 0 4.4-4.2 8.1-8.3 11.4-.3.2-.6.3-.9.3Z" /></svg>
            喜欢 <b data-sp-test="live-room-like-count">{{ detail.likeText }}</b>
          </span>
          <span class="sp-live-pill sp-live-pill--cat">{{ detail.categoryLabel }}</span>
          <span v-if="detail.isEnded" class="sp-live-pill sp-live-pill--ended">回放 · 直播已结束</span>
        </div>
      </section>

      <section class="sp-live-panel" aria-label="直播内容轮播">
        <div class="sp-live-panel-head">
          <span class="sp-live-panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="13" height="13" rx="3" /><path d="m15.5 10 6-3.2v10.4l-6-3.2" /></svg>
            直播内容
          </span>
          <span class="sp-live-counter" data-sp-test="live-content-counter">{{ detail.counterText }}</span>
          <button
            type="button"
            class="sp-live-next-btn"
            data-sp-test="live-content-next"
            :disabled="detail.contentTotal === 0"
            aria-label="切换下一条直播内容"
            @click="nextContent"
          >下一条 ›</button>
        </div>
        <button
          v-if="detail.currentContent"
          type="button"
          class="sp-live-content-card"
          data-sp-test="live-content-card"
          :aria-label="`直播内容第 ${detail.contentIndex + 1} 条，共 ${detail.contentTotal} 条，点击切换下一条`"
          @click="nextContent"
        >
          <span class="sp-live-dialogue">「{{ detail.currentContent.dialogue || '……' }}」</span>
          <span v-if="detail.currentContent.state" class="sp-live-content-state">{{ detail.currentContent.state }}</span>
          <span class="sp-live-content-hint">点击卡片或「下一条」切换 · {{ detail.counterText }}</span>
        </button>
        <div v-else class="sp-live-content-empty" data-sp-test="live-content-empty">
          这个直播间还没有直播内容，等 AI 写入直播间详情后再来看看吧。
        </div>
        <p v-if="detail.isEnded" class="sp-live-replay-note">直播已结束，当前展示的是本地回放内容，仍可查看与留言。</p>
      </section>

      <section v-if="detail.thought" class="sp-live-panel" aria-label="主播内心想法">
        <div class="sp-live-panel-head">
          <span class="sp-live-panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.6c-.3 0-.6-.1-.9-.3C7 17 2.8 13.3 2.8 8.9 2.8 5.9 5 3.8 7.7 3.8c1.8 0 3.4.9 4.3 2.3.9-1.4 2.5-2.3 4.3-2.3 2.7 0 4.9 2.1 4.9 5.1 0 4.4-4.2 8.1-8.3 11.4-.3.2-.6.3-.9.3Z" /></svg>
            内心想法
          </span>
          <button
            type="button"
            class="sp-live-thought-toggle"
            data-sp-test="live-thought-toggle"
            :aria-expanded="thoughtOpen"
            :aria-label="thoughtOpen ? '隐藏主播内心想法' : '查看主播内心想法'"
            @click="thoughtOpen = !thoughtOpen"
          >{{ thoughtOpen ? '点击隐藏' : '点击查看' }}</button>
        </div>
        <p class="sp-live-thought-text" :class="{ 'is-blurred': !thoughtOpen }" data-sp-test="live-thought" :aria-hidden="!thoughtOpen">“{{ detail.thought }}”</p>
      </section>

      <section class="sp-live-panel" aria-label="醒目留言">
        <div class="sp-live-panel-head">
          <span class="sp-live-panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.5" /><path d="M3 12h18M12 8v12M12 8c-1.2-3-4.8-3-4.8-.6C7.2 8.8 10 9.2 12 8Zm0 0c1.2-3 4.8-3 4.8-.6 0 1.4-2.8 1.8-4.8.6Z" /></svg>
            醒目留言<span v-if="detail.superchat.length" class="sp-live-count-chip">{{ detail.superchat.length }}</span>
          </span>
          <button
            type="button"
            class="sp-live-mini-gold"
            data-sp-test="live-superchat-open-top"
            aria-label="发送醒目留言"
            @click="openSc"
          >发送醒目留言</button>
        </div>

        <div v-if="detail.superchatNewestFirst.length" class="sp-live-sc-list" data-sp-test="live-superchat-list">
          <article
            v-for="sc in detail.superchatNewestFirst"
            :key="sc.id"
            class="sp-live-sc-item"
            :class="[amountTier(sc.amount), { 'is-mine': sc.mine }]"
            data-sp-test="live-superchat-item"
          >
            <span class="sp-live-sc-avatar" aria-hidden="true">{{ initialOf(sc.name) }}</span>
            <span class="sp-live-sc-body">
              <span class="sp-live-sc-top">
                <span class="sp-live-sc-name">{{ sc.name }}<span v-if="sc.mine" class="sp-live-mine-tag">我</span></span>
                <span class="sp-live-sc-amount">¥{{ formatLiveAmount(sc.amount) }}</span>
              </span>
              <span class="sp-live-sc-text">{{ sc.text }}</span>
            </span>
          </article>
        </div>
        <p v-else class="sp-live-panel-empty" data-sp-test="live-superchat-empty">还没有醒目留言，点右上角「发送醒目留言」送出第一份吧。</p>
      </section>

      <section class="sp-live-panel" aria-label="贡献榜">
        <div class="sp-live-panel-head">
          <span class="sp-live-panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4h9v4.2a4.5 4.5 0 0 1-9 0V4Z" /><path d="M7.5 5.6H4.6v1.6a3 3 0 0 0 3 3M16.5 5.6h2.9v1.6a3 3 0 0 1-3 3M12 12.8v4.4M8.5 20h7M9.5 17.2h5" /></svg>
            贡献榜
          </span>
          <span class="sp-live-head-hint">
            <template v-if="detail.contribution > 0">我的贡献 {{ formatLiveCount(detail.contribution) }}</template>
            <template v-else>积分 Top {{ detail.ranking.length }}</template>
          </span>
        </div>
        <ol v-if="detail.ranking.length" class="sp-live-rank-list" data-sp-test="live-ranking-list">
          <li
            v-for="entry in detail.ranking"
            :key="entry.rank + '-' + entry.name"
            class="sp-live-rank-item"
            data-sp-test="live-ranking-item"
          >
            <span class="sp-live-rank-no" :class="{ 'is-top': entry.rank <= 3 }">{{ entry.rank }}</span>
            <span class="sp-live-rank-avatar" aria-hidden="true">{{ entry.initial }}</span>
            <span class="sp-live-rank-name">{{ entry.name }}</span>
            <span class="sp-live-rank-score">{{ entry.scoreText }}<small> 积分</small></span>
          </li>
        </ol>
        <p v-else class="sp-live-panel-empty">还没有人上榜，等待后续直播内容补全贡献榜。</p>

        <p v-if="detail.contribution > 0" class="sp-live-mine-contribution" data-sp-test="live-mine-contribution">
          你在本房间累计贡献 <b>{{ formatLiveCount(detail.contribution) }}</b> 积分（醒目留言 + 礼物，仅本地记录）。
        </p>
      </section>

      <section v-if="detail.giftLog.length" class="sp-live-panel" aria-label="礼物记录">
        <div class="sp-live-panel-head">
          <span class="sp-live-panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2" /><path d="M3 12h18M12 8v13" /><path d="M12 8c-1.4-3.2-5-3.2-5-.8 0 1.4 3 1.8 5 .8Zm0 0c1.4-3.2 5-3.2 5-.8 0 1.4-3 1.8-5 .8Z" /></svg>
            礼物记录<span class="sp-live-count-chip">{{ detail.giftLog.length }}</span>
          </span>
          <span class="sp-live-head-hint">新 → 旧</span>
        </div>
        <div class="sp-live-gift-log" data-sp-test="live-gift-log">
          <article
            v-for="entry in detail.giftLog"
            :key="entry.id"
            class="sp-live-gift-log-item"
            data-sp-test="live-gift-log-item"
          >
            <span class="sp-live-gift-log-icon" aria-hidden="true">{{ entry.icon }}</span>
            <span class="sp-live-gift-log-body">
              <span class="sp-live-gift-log-name">{{ entry.name }} 送出 {{ entry.gift }}<span v-if="entry.mine" class="sp-live-mine-tag">我</span></span>
              <span class="sp-live-gift-log-price">{{ entry.price }} 币<span v-if="entry.anonymous"> · 匿名</span></span>
            </span>
          </article>
        </div>
      </section>

      <section class="sp-live-panel sp-live-chat-panel" aria-label="弹幕">
        <div class="sp-live-panel-head">
          <span class="sp-live-panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 12a8 8 0 0 1-8 8H4.8l1.7-3A8 8 0 1 1 20.5 12Z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" /></svg>
            弹幕<span v-if="detail.barrage.length" class="sp-live-count-chip">{{ detail.barrage.length }}</span>
          </span>
          <span class="sp-live-head-hint">最新在下</span>
        </div>
        <div v-if="detail.barrage.length" ref="barrageListEl" class="sp-live-chat-list" data-sp-test="live-barrage-list">
          <p
            v-for="item in detail.barrage"
            :key="item.id"
            class="sp-live-chat-item"
            :class="{ 'is-mine': item.mine }"
            data-sp-test="live-barrage-item"
          >
            <span class="sp-live-chat-name">{{ item.name }}<span v-if="item.mine" class="sp-live-mine-tag">我</span></span>
            <span class="sp-live-chat-text">{{ item.text }}</span>
          </p>
        </div>
        <p v-else class="sp-live-panel-empty" data-sp-test="live-barrage-empty">还没有弹幕，来发第一条吧。</p>
      </section>
    </div>

    <footer class="sp-live-room-bar">
      <form class="sp-live-barrage-form" @submit.prevent="sendBarrage">
        <label class="sp-live-sr-only" :for="BARRAGE_INPUT_ID">发送弹幕</label>
        <input
          :id="BARRAGE_INPUT_ID"
          v-model="barrageDraft"
          type="text"
          class="sp-live-barrage-input"
          data-sp-test="live-barrage-input"
          placeholder="发送弹幕…"
          aria-label="发送弹幕"
          maxlength="60"
          autocomplete="off"
          enterkeyhint="send"
        />
        <button type="submit" class="sp-live-send-btn" data-sp-test="live-barrage-send" aria-label="发送弹幕" title="发送弹幕">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.2 11.2 20.4 3.4c.5-.2 1 .3.8.8l-7.6 17.1c-.2.5-.9.4-1-.1l-1.7-6.2 6.4-7.6-8.3 5.9-5.5-1.3c-.5-.1-.6-.6-.3-.8Z" /></svg>
        </button>
      </form>

      <span class="sp-live-like-wrap">
        <span class="sp-live-hearts" aria-hidden="true">
          <span
            v-for="burst in heartBursts"
            :key="burst.id"
            class="sp-live-heart-float"
            :style="'--sp-heart-dx: ' + burst.dx + 'px'"
          >{{ burst.char }}</span>
        </span>
        <button
          type="button"
          class="sp-live-like-btn"
          :class="{ 'is-liked': detail.liked }"
          data-sp-test="live-like"
          :aria-pressed="detail.liked"
          :aria-label="(detail.liked ? '取消点赞，当前 ' : '点赞，当前 ') + detail.likes + ' 喜欢'"
          :title="detail.liked ? '取消点赞' : '点赞（仅本地）'"
          @click="like"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" :fill="detail.liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.6c-.3 0-.6-.1-.9-.3C7 17 2.8 13.3 2.8 8.9 2.8 5.9 5 3.8 7.7 3.8c1.8 0 3.4.9 4.3 2.3.9-1.4 2.5-2.3 4.3-2.3 2.7 0 4.9 2.1 4.9 5.1 0 4.4-4.2 8.1-8.3 11.4-.3.2-.6.3-.9.3Z" /></svg>
          <span class="sp-live-like-num" data-sp-test="live-like-count">{{ detail.likeText }}</span>
        </button>
      </span>

      <button
        type="button"
        class="sp-live-sc-entry sp-live-gift-entry"
        data-sp-test="live-gift-open"
        aria-label="送礼物"
        title="送礼物"
        @click="openGift"
      >
        <span class="sp-live-sc-entry-icon" aria-hidden="true">🎁</span><span>礼物</span>
      </button>

      <button
        type="button"
        class="sp-live-sc-entry"
        data-sp-test="live-superchat-open"
        aria-label="发送醒目留言"
        title="发送醒目留言"
        @click="openSc"
      >
        <span class="sp-live-sc-entry-icon" aria-hidden="true">¥</span><span>留言</span>
      </button>
    </footer>

    <div v-if="toast" class="sp-live-toast" role="status" aria-live="polite" data-sp-test="live-toast">{{ toast }}</div>

    <div
      v-if="scOpen"
      class="sp-live-sheet-mask"
      data-sp-test="live-superchat-panel"
      @click.self="closeSc"
    >
      <section
        class="sp-live-sheet"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="SC_TITLE_ID"
        @keydown.esc.stop="closeSc"
      >
        <header class="sp-live-sheet-head">
          <h3 :id="SC_TITLE_ID">发送醒目留言</h3>
          <button type="button" class="sp-live-sheet-close" data-sp-test="live-sc-close" aria-label="关闭醒目留言面板" title="关闭" @click="closeSc">✕</button>
        </header>
        <p class="sp-live-sheet-note">醒目留言会展示在直播间列表最上方，并保存在本机角色卡里。这是本地演示，不会真实扣款。</p>

        <form class="sp-live-sc-form" novalidate @submit.prevent="submitSc">
          <label class="sp-live-anon-row" for="sp-live-sc-anon">
            <input
              id="sp-live-sc-anon"
              v-model="scAnonymous"
              type="checkbox"
              class="sp-live-anon-input"
              data-sp-test="live-sc-anonymous"
            />
            <span class="sp-live-anon-text">匿名发送（显示为“匿名用户”）</span>
          </label>
          <div class="sp-live-field">
            <span class="sp-live-field-label">金额（元）</span>
            <div class="sp-live-amount-row" role="group" aria-label="快捷金额">
              <button
                v-for="amount in LIVE_AMOUNT_PRESETS"
                :key="amount"
                type="button"
                class="sp-live-amount-chip"
                :class="{ 'is-active': Number(scAmount) === amount }"
                :aria-pressed="Number(scAmount) === amount"
                :data-sp-test="`live-sc-amount-${amount}`"
                @click="pickAmount(amount)"
              >¥{{ amount }}</button>
            </div>
            <label class="sp-live-custom-amount-label" :for="SC_AMOUNT_ID">
              <span>自定义金额</span>
              <span class="sp-live-amount-wrap">
                <span aria-hidden="true">¥</span>
                <input
                  :id="SC_AMOUNT_ID"
                  v-model="scAmount"
                  type="number"
                  inputmode="decimal"
                  min="0.01"
                  step="1"
                  max="99999"
                  class="sp-live-amount-input"
                  data-sp-test="live-sc-amount-input"
                  placeholder="输入金额"
                  autocomplete="off"
                  aria-label="醒目留言金额（元）"
                  @input="scError = ''"
                />
              </span>
            </label>
          </div>

          <label class="sp-live-field" :for="SC_TEXT_ID">
            <span class="sp-live-field-label">留言内容</span>
            <textarea
              :id="SC_TEXT_ID"
              ref="scTextareaEl"
              v-model="scText"
              class="sp-live-sc-textarea"
              data-sp-test="live-sc-text"
              rows="3"
              maxlength="80"
              placeholder="写上想对主播说的话…"
              aria-label="醒目留言内容"
              @input="scError = ''"
            ></textarea>
          </label>

          <p v-if="scError" class="sp-live-sc-error" role="alert" data-sp-test="live-sc-error">{{ scError }}</p>

          <div class="sp-live-sheet-actions">
            <button type="button" class="sp-live-btn-ghost" data-sp-test="live-sc-cancel" @click="closeSc">取消</button>
            <button type="submit" class="sp-live-btn-gold" data-sp-test="live-sc-send">发送醒目留言</button>
          </div>
        </form>
      </section>
    </div>

    <div
      v-if="giftOpen"
      class="sp-live-sheet-mask"
      data-sp-test="live-gift-panel"
      @click.self="closeGift"
    >
      <section
        class="sp-live-sheet"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="GIFT_TITLE_ID"
        @keydown.esc.stop="closeGift"
      >
        <header class="sp-live-sheet-head">
          <h3 :id="GIFT_TITLE_ID">送礼物</h3>
          <button type="button" class="sp-live-sheet-close" data-sp-test="live-gift-close" aria-label="关闭礼物面板" title="关闭" @click="closeGift">✕</button>
        </header>
        <p class="sp-live-sheet-note">礼物只记录在本机角色卡，不会真实付费；主播与榜单不会自动回应。</p>

        <label class="sp-live-anon-row" for="sp-live-gift-anon">
          <input
            id="sp-live-gift-anon"
            v-model="giftAnonymous"
            type="checkbox"
            class="sp-live-anon-input"
            data-sp-test="live-gift-anonymous"
          />
          <span class="sp-live-anon-text">匿名发送（显示为“匿名用户”）</span>
        </label>

        <div class="sp-live-gift-grid" role="group" aria-label="礼物列表">
          <button
            v-for="gift in LIVE_GIFTS"
            :key="gift.name"
            type="button"
            class="sp-live-gift-item"
            :data-sp-test="`live-gift-${gift.name}`"
            :aria-label="`送出${gift.name}，${gift.price}币`"
            :title="`${gift.name} · ${gift.price}币`"
            @click="sendGift(gift)"
          >
            <span class="sp-live-gift-icon" aria-hidden="true">{{ gift.icon }}</span>
            <span class="sp-live-gift-name">{{ gift.name }}</span>
            <span class="sp-live-gift-price">{{ gift.price }}币</span>
          </button>
        </div>

        <div class="sp-live-sheet-actions">
          <button type="button" class="sp-live-btn-ghost" data-sp-test="live-gift-cancel" @click="closeGift">取消</button>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.sp-live-room {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #f6f2ec;
  font-family: inherit;
}

.sp-live-room-top {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 39px 22px 9px 12px;
  background: rgba(13, 18, 34, 0.94);
  border-bottom: 1px solid rgba(255, 255, 255, 0.055);
  z-index: 3;
}

.sp-live-round-btn {
  flex: none;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease;
}
.sp-live-round-btn:hover { background: rgba(255, 255, 255, 0.16); }
.sp-live-round-btn:active { transform: scale(0.93); }

.sp-live-streamer {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.sp-live-avatar {
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  color: #fff;
  background: linear-gradient(140deg, #3d4d7c 0%, #7c5bc7 100%);
  border: 2px solid rgba(255, 143, 102, 0.85);
  box-shadow: 0 0 0 2px rgba(255, 112, 94, 0.16);
}
.sp-live-streamer-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.sp-live-streamer-name {
  font-size: 13.5px;
  font-weight: 800;
  line-height: 1.35;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sp-live-follower-count {
  font-size: 9.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.56);
  white-space: nowrap;
}

.sp-live-follow-btn {
  flex: none;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #ff5f6d 0%, #ff8a4c 100%);
  color: #fff;
  font: inherit;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 96, 80, 0.32);
  transition: transform 0.12s ease, background 0.15s ease;
  white-space: nowrap;
}
.sp-live-follow-btn:hover { filter: brightness(1.06); }
.sp-live-follow-btn:active { transform: scale(0.94); }
.sp-live-follow-btn.is-following {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.78);
  box-shadow: none;
}

.sp-live-room-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 0 0 16px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
  overscroll-behavior: contain;
}
.sp-live-room-scroll.is-locked { overflow: hidden; }
.sp-live-room-scroll::-webkit-scrollbar { width: 4px; }
.sp-live-room-scroll::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.16); border-radius: 999px; }

/* ---------- 画面占位（本地渐变 + emoji，无外链裂图） ---------- */
.sp-live-stage {
  position: relative;
  flex: none;
  width: 100%;
  height: 168px;
  overflow: hidden;
  background-color: #232c4f;
}
.sp-live-tone-0 { background: linear-gradient(135deg, #3d1f5c 0%, #9c3567 48%, #ff8a5b 100%); }
.sp-live-tone-1 { background: linear-gradient(135deg, #0d2349 0%, #2563a6 52%, #36d1dc 100%); }
.sp-live-tone-2 { background: linear-gradient(135deg, #2e1065 0%, #7c3aed 46%, #f43f8e 100%); }
.sp-live-tone-3 { background: linear-gradient(135deg, #123047 0%, #1c6b7a 50%, #e8a94c 100%); }
.sp-live-tone-4 { background: linear-gradient(135deg, #10233a 0%, #1f5f55 52%, #73d6a0 100%); }
.sp-live-tone-5 { background: linear-gradient(135deg, #2b193d 0%, #7a3b3f 48%, #ffb86b 100%); }

.sp-live-stage-glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  background:
    radial-gradient(circle at 74% 30%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0) 40%),
    radial-gradient(circle at 12% 110%, rgba(8, 10, 24, 0.46) 0%, rgba(8, 10, 24, 0) 58%);
}
.sp-live-stage-watermark {
  position: absolute;
  left: 18px;
  bottom: -26px;
  z-index: 1;
  font-size: 128px;
  font-weight: 900;
  line-height: 1;
  color: rgba(255, 255, 255, 0.13);
  pointer-events: none;
}
.sp-live-stage-emoji {
  position: absolute;
  left: 50%;
  top: 46%;
  transform: translate(-50%, -50%);
  z-index: 1;
  font-size: 66px;
  line-height: 1;
  filter: drop-shadow(0 10px 20px rgba(8, 8, 24, 0.4));
}
.sp-live-stage-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 2;
}
.sp-live-stage-shade {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: linear-gradient(180deg, rgba(8, 12, 24, 0.36) 0%, rgba(8, 12, 24, 0) 45%, rgba(8, 12, 24, 0.56) 100%);
  pointer-events: none;
}

.sp-live-stage-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.4;
  color: #fff;
}
.sp-live-stage-badge.is-live {
  background: linear-gradient(135deg, #ff5f6d 0%, #ff8a4c 100%);
  box-shadow: 0 4px 12px rgba(255, 92, 106, 0.38);
}
.sp-live-stage-badge.is-ended {
  background: rgba(10, 15, 30, 0.72);
  color: #cbd5e1;
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.sp-live-live-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #fff;
  animation: sp-live-pulse 1.5s ease-in-out infinite;
}
@keyframes sp-live-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.8); }
}

.sp-live-stage-viewers {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(8, 12, 24, 0.55);
  color: rgba(255, 255, 255, 0.92);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.sp-live-entered {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(37, 200, 130, 0.18);
  border: 1px solid rgba(82, 231, 160, 0.42);
  color: #b4f5d4;
  font-size: 9px;
  font-weight: 700;
  line-height: 1.5;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.sp-live-entered i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #5ef0a7;
  box-shadow: 0 0 0 2px rgba(94, 240, 167, 0.2);
}

.sp-live-stage-note {
  position: absolute;
  right: 42px;
  bottom: 12px;
  z-index: 6;
  font-size: 8.5px;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.56);
  white-space: nowrap;
}

.sp-live-eq {
  position: absolute;
  right: 13px;
  bottom: 12px;
  z-index: 6;
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 13px;
}
.sp-live-eq i {
  display: block;
  width: 2.5px;
  height: 13px;
  border-radius: 2px;
  background: #ffbd8a;
  transform-origin: bottom;
  animation: sp-live-eq 0.82s ease-in-out infinite alternate;
}
.sp-live-eq i:nth-child(2) { animation-delay: -0.35s; }
.sp-live-eq i:nth-child(3) { animation-delay: -0.6s; }
.sp-live-eq i:nth-child(4) { animation-delay: -0.15s; }
@keyframes sp-live-eq {
  from { transform: scaleY(0.32); opacity: 0.65; }
  to { transform: scaleY(1); opacity: 1; }
}

.sp-live-marquee {
  position: absolute;
  inset: 0;
  z-index: 4;
  overflow: hidden;
  pointer-events: none;
}
.sp-live-fly {
  position: absolute;
  left: 100%;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(8, 12, 24, 0.52);
  color: #fff;
  font-size: 11px;
  line-height: 1.5;
  white-space: nowrap;
  animation: sp-live-fly 12s linear infinite;
  will-change: transform;
}
.sp-live-fly b {
  color: #7dd3fc;
  font-weight: 700;
  font-size: 10.5px;
}
@keyframes sp-live-fly {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100% - 390px)); }
}

/* ---------- 房间信息 ---------- */
.sp-live-room-info {
  padding: 12px 14px 2px;
}
.sp-live-room-title {
  margin: 0 0 5px;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.42;
  letter-spacing: 0.1px;
  color: #fff;
  overflow-wrap: anywhere;
}
.sp-live-room-desc {
  margin: 0 0 9px;
  font-size: 11.5px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.62);
  overflow-wrap: anywhere;
}
.sp-live-room-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.sp-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.64);
  font-size: 10px;
  line-height: 1;
  white-space: nowrap;
}
.sp-live-pill svg { flex: none; opacity: 0.85; }
.sp-live-pill b { color: #fff; font-weight: 700; margin-left: 1px; }
.sp-live-pill--cat { color: #c7d2fe; background: rgba(199, 210, 254, 0.1); border-color: rgba(199, 210, 254, 0.14); }
.sp-live-pill--ended { color: #fecaca; background: rgba(248, 113, 113, 0.12); border-color: rgba(248, 113, 113, 0.22); }

/* ---------- 通用面板 ---------- */
.sp-live-panel {
  margin: 10px 12px 0;
  padding: 10px 12px 12px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.065);
  background: rgba(255, 255, 255, 0.045);
}
.sp-live-panel-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
  margin-bottom: 7px;
}
.sp-live-panel-title {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.93);
  white-space: nowrap;
}
.sp-live-panel-title svg { flex: none; color: #ff9d73; }
.sp-live-count-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 17px;
  height: 16px;
  padding: 0 5px;
  margin-left: 2px;
  border-radius: 999px;
  background: rgba(255, 138, 92, 0.16);
  color: #ffd0b5;
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
}
.sp-live-head-hint {
  margin-left: auto;
  font-size: 9.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.36);
  white-space: nowrap;
}
.sp-live-counter {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  background: rgba(255, 138, 92, 0.15);
  color: #ffd0b5;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.2px;
  white-space: nowrap;
}
.sp-live-next-btn {
  margin-left: auto;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, transform 0.12s ease;
}
.sp-live-next-btn:hover { background: rgba(255, 255, 255, 0.12); }
.sp-live-next-btn:active { transform: scale(0.95); }
.sp-live-next-btn:disabled { opacity: 0.35; cursor: default; }

.sp-live-panel-empty {
  margin: 0;
  padding: 3px 0 2px;
  font-size: 11px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.42);
}

/* ---------- 直播内容轮播 ---------- */
.sp-live-content-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 10px 11px 8px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.065);
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.075) 0%, rgba(255, 255, 255, 0.03) 100%);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease, border-color 0.15s ease;
  appearance: none;
}
.sp-live-content-card:hover {
  border-color: rgba(255, 150, 110, 0.32);
  background: linear-gradient(160deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.04) 100%);
}
.sp-live-content-card:active { transform: scale(0.992); }
.sp-live-dialogue {
  display: block;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.62;
  color: #fff;
  overflow-wrap: anywhere;
}
.sp-live-content-state {
  display: block;
  font-size: 11px;
  line-height: 1.65;
  font-style: italic;
  color: rgba(255, 255, 255, 0.63);
  overflow-wrap: anywhere;
}
.sp-live-content-hint {
  display: block;
  padding-top: 2px;
  font-size: 9px;
  line-height: 1.5;
  text-align: center;
  color: rgba(255, 255, 255, 0.32);
}
.sp-live-content-empty {
  padding: 12px 10px;
  border-radius: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.14);
  font-size: 11.5px;
  line-height: 1.65;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
}
.sp-live-replay-note {
  margin: 7px 0 0;
  font-size: 9.5px;
  line-height: 1.55;
  color: rgba(255, 213, 168, 0.72);
}

/* ---------- 内心想法 ---------- */
.sp-live-thought-toggle {
  margin-left: auto;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: transparent;
  color: rgba(255, 255, 255, 0.56);
  font: inherit;
  font-size: 9px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
}
.sp-live-thought-toggle:hover { background: rgba(255, 255, 255, 0.07); color: #fff; }
.sp-live-thought-text {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.72;
  font-style: italic;
  color: #f7b7d2;
  overflow-wrap: anywhere;
  transition: filter 0.25s ease, opacity 0.25s ease;
}
.sp-live-thought-text.is-blurred {
  filter: blur(5px);
  opacity: 0.55;
  user-select: none;
  -webkit-user-select: none;
}

/* ---------- 醒目留言 ---------- */
.sp-live-mini-gold {
  margin-left: auto;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #f7b733 0%, #fc8a3c 100%);
  color: #241400;
  font: inherit;
  font-size: 9.5px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 3px 10px rgba(247, 160, 50, 0.24);
  transition: transform 0.12s ease, filter 0.15s ease;
}
.sp-live-mini-gold:hover { filter: brightness(1.05); }
.sp-live-mini-gold:active { transform: scale(0.95); }

.sp-live-sc-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.sp-live-sc-item {
  display: flex;
  gap: 8px;
  padding: 8px 9px;
  border-radius: 11px;
  border-left: 3px solid #ff8a5b;
  background: linear-gradient(135deg, rgba(255, 107, 107, 0.17) 0%, rgba(255, 142, 83, 0.1) 100%);
}
.sp-live-sc-item.is-blue {
  border-left-color: #60a5fa;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.18) 0%, rgba(96, 165, 250, 0.09) 100%);
}
.sp-live-sc-item.is-pink {
  border-left-color: #f472b6;
  background: linear-gradient(135deg, rgba(236, 72, 153, 0.19) 0%, rgba(244, 114, 182, 0.09) 100%);
}
.sp-live-sc-item.is-gold {
  border-left-color: #fbbf24;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.22) 0%, rgba(251, 191, 36, 0.1) 100%);
}
.sp-live-sc-item.is-mine {
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}
.sp-live-sc-avatar {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  line-height: 1;
  color: #fff;
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
}
.sp-live-sc-item.is-pink .sp-live-sc-avatar { background: linear-gradient(135deg, #ec4899 0%, #f472b6 100%); }
.sp-live-sc-item.is-gold .sp-live-sc-avatar { background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%); }
.sp-live-sc-body {
  min-width: 0;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.sp-live-sc-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.sp-live-sc-name {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.5;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-live-sc-amount {
  flex: none;
  font-size: 11px;
  font-weight: 800;
  line-height: 1.5;
  color: #ffd166;
  white-space: nowrap;
}
.sp-live-sc-text {
  font-size: 11px;
  line-height: 1.58;
  color: rgba(255, 255, 255, 0.8);
  overflow-wrap: anywhere;
}
.sp-live-mine-tag {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 14px;
  padding: 0 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  font-size: 8px;
  font-weight: 700;
  line-height: 1;
}

/* ---------- 贡献榜 ---------- */
.sp-live-rank-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}
.sp-live-rank-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 11.5px;
  line-height: 1.5;
}
.sp-live-rank-item:last-child { border-bottom: none; padding-bottom: 0; }
.sp-live-rank-no {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.62);
  font-size: 9.5px;
  font-weight: 800;
  line-height: 1;
}
.sp-live-rank-no.is-top {
  background: linear-gradient(135deg, #ffd166 0%, #ff9a5c 100%);
  color: #221400;
}
.sp-live-rank-avatar {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(140deg, #3d4d7c 0%, #7c5bc7 100%);
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}
.sp-live-rank-name {
  flex: 1 1 auto;
  min-width: 0;
  color: rgba(255, 255, 255, 0.84);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-live-rank-score {
  flex: none;
  color: #ffd166;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}
.sp-live-rank-score small {
  font-size: 9px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.34);
}

/* ---------- 弹幕列表 ---------- */
.sp-live-chat-list {
  max-height: 172px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-right: 3px;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.16) transparent;
}
.sp-live-chat-list::-webkit-scrollbar { width: 3px; }
.sp-live-chat-list::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.14); border-radius: 999px; }
.sp-live-chat-item {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 11.5px;
  line-height: 1.56;
  overflow-wrap: anywhere;
}
.sp-live-chat-name {
  flex: none;
  max-width: 46%;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: #ffb07a;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sp-live-chat-text {
  color: rgba(255, 255, 255, 0.78);
}
.sp-live-chat-item.is-mine .sp-live-chat-name { color: #ffd166; }
.sp-live-chat-item.is-mine .sp-live-chat-text { color: #fff; }

/* ---------- 底部互动栏 ---------- */
.sp-live-room-bar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px 10px;
  background: rgba(11, 15, 29, 0.97);
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  z-index: 5;
}
.sp-live-barrage-form {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  height: 36px;
  padding: 3px 3px 3px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.075);
  border: 1px solid rgba(255, 255, 255, 0.075);
  transition: border-color 0.15s ease;
}
.sp-live-barrage-form:focus-within { border-color: rgba(255, 150, 110, 0.5); }
.sp-live-barrage-input {
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
  height: 28px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: 12.5px;
  line-height: 28px;
  user-select: text;
  -webkit-user-select: text;
}
.sp-live-barrage-input::placeholder { color: rgba(255, 255, 255, 0.34); }
.sp-live-send-btn {
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff5f6d 0%, #ff8a4c 100%);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.12s ease, filter 0.15s ease;
}
.sp-live-send-btn:hover { filter: brightness(1.08); }
.sp-live-send-btn:active { transform: scale(0.92); }

.sp-live-like-wrap {
  position: relative;
  flex: none;
  display: inline-flex;
}
.sp-live-like-btn {
  flex: none;
  height: 36px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.075);
  background: rgba(255, 255, 255, 0.075);
  color: rgba(255, 255, 255, 0.72);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.12s ease, color 0.15s ease;
  white-space: nowrap;
}
.sp-live-like-btn:hover { background: rgba(255, 255, 255, 0.12); }
.sp-live-like-btn:active { transform: scale(0.92); }
.sp-live-like-btn.is-liked {
  color: #ff7d8c;
  background: rgba(255, 95, 120, 0.15);
  border-color: rgba(255, 95, 120, 0.34);
}
.sp-live-like-num { font-variant-numeric: tabular-nums; }

.sp-live-hearts {
  position: absolute;
  left: 50%;
  bottom: 30px;
  width: 0;
  height: 0;
  pointer-events: none;
  z-index: 8;
}
.sp-live-heart-float {
  position: absolute;
  left: 0;
  bottom: 0;
  font-size: 15px;
  line-height: 1;
  color: #ff6b81;
  text-shadow: 0 2px 8px rgba(255, 90, 110, 0.5);
  animation: sp-live-heart-rise 0.95s ease-out forwards;
  will-change: transform, opacity;
}
@keyframes sp-live-heart-rise {
  0% { transform: translate(calc(-50% + var(--sp-heart-dx, 0px)), 0) scale(0.55); opacity: 0; }
  18% { opacity: 1; transform: translate(calc(-50% + var(--sp-heart-dx, 0px)), -9px) scale(1.08); }
  100% { transform: translate(calc(-50% + var(--sp-heart-dx, 0px)), -50px) scale(0.85); opacity: 0; }
}

.sp-live-sc-entry {
  flex: none;
  height: 36px;
  padding: 0 10px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #f7b733 0%, #fc8a3c 100%);
  color: #241400;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font: inherit;
  font-size: 11px;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(247, 160, 50, 0.26);
  transition: transform 0.12s ease, filter 0.15s ease;
}
.sp-live-sc-entry:hover { filter: brightness(1.06); }
.sp-live-sc-entry:active { transform: scale(0.94); }
.sp-live-sc-entry-icon { font-size: 12px; font-weight: 900; line-height: 1; }

/* ---------- toast ---------- */
.sp-live-toast {
  position: absolute;
  left: 50%;
  bottom: 64px;
  transform: translateX(-50%);
  z-index: 60;
  max-width: 86%;
  padding: 6px 13px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  color: #18203a;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.5;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.36);
  pointer-events: none;
  animation: sp-live-toast-in 0.2s ease-out;
}
@keyframes sp-live-toast-in {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* ---------- 醒目留言底部弹层 ---------- */
.sp-live-sheet-mask {
  position: absolute;
  inset: 0;
  z-index: 70;
  display: flex;
  align-items: flex-end;
  background: rgba(3, 7, 18, 0.68);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
}
.sp-live-sheet {
  width: 100%;
  max-height: 88%;
  overflow-y: auto;
  padding: 14px 14px 16px;
  border-radius: 22px 22px 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: linear-gradient(180deg, #1e2745 0%, #121a30 100%);
  box-shadow: 0 -14px 44px rgba(0, 0, 0, 0.45);
  scrollbar-width: thin;
  animation: sp-live-sheet-in 0.24s ease-out;
  outline: none;
}
@keyframes sp-live-sheet-in {
  from { opacity: 0.6; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.sp-live-sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 5px;
}
.sp-live-sheet-head h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.4;
  color: #fff;
}
.sp-live-sheet-close {
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.68);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font: inherit;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
}
.sp-live-sheet-close:hover { background: rgba(255, 255, 255, 0.12); color: #fff; }
.sp-live-sheet-note {
  margin: 0 0 11px;
  font-size: 10px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.46);
}
.sp-live-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 11px;
}
.sp-live-field-label {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.7);
}
.sp-live-amount-row {
  display: flex;
  gap: 6px;
}
.sp-live-amount-chip {
  flex: 1 1 0;
  height: 34px;
  padding: 0;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  background: rgba(255, 255, 255, 0.045);
  color: rgba(255, 255, 255, 0.82);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, transform 0.12s ease;
}
.sp-live-amount-chip:hover { background: rgba(255, 255, 255, 0.09); }
.sp-live-amount-chip:active { transform: scale(0.96); }
.sp-live-amount-chip.is-active {
  background: linear-gradient(135deg, #f7b733 0%, #fc8a3c 100%);
  border-color: transparent;
  color: #241400;
  box-shadow: 0 4px 12px rgba(247, 160, 50, 0.24);
}
.sp-live-custom-amount-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 2px;
  font-size: 10px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.5);
}
.sp-live-amount-wrap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  width: 132px;
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.055);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffd166;
  font-size: 12px;
  font-weight: 700;
  transition: border-color 0.15s ease;
}
.sp-live-amount-wrap:focus-within { border-color: rgba(251, 191, 36, 0.55); }
.sp-live-amount-input {
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
  height: 30px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: 12.5px;
  text-align: right;
  user-select: text;
  -webkit-user-select: text;
  appearance: textfield;
  -moz-appearance: textfield;
}
.sp-live-amount-input::placeholder { color: rgba(255, 255, 255, 0.3); text-align: right; }
.sp-live-amount-input::-webkit-inner-spin-button,
.sp-live-amount-input::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }

.sp-live-sc-textarea {
  width: 100%;
  min-height: 72px;
  padding: 8px 10px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.055);
  color: #fff;
  font: inherit;
  font-size: 12.5px;
  line-height: 1.6;
  resize: none;
  outline: none;
  user-select: text;
  -webkit-user-select: text;
  transition: border-color 0.15s ease;
  display: block;
}
.sp-live-sc-textarea::placeholder { color: rgba(255, 255, 255, 0.3); }
.sp-live-sc-textarea:focus { border-color: rgba(251, 191, 36, 0.5); }

.sp-live-sc-error {
  margin: 0 0 9px;
  padding: 6px 9px;
  border-radius: 10px;
  background: rgba(255, 95, 109, 0.1);
  border: 1px solid rgba(255, 95, 109, 0.26);
  color: #ffb9ad;
  font-size: 10.5px;
  line-height: 1.5;
}
.sp-live-sheet-actions {
  display: flex;
  gap: 8px;
  margin-top: 2px;
}
.sp-live-btn-ghost {
  flex: 0 0 78px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.75);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.sp-live-btn-ghost:hover { background: rgba(255, 255, 255, 0.09); }
.sp-live-btn-gold {
  flex: 1 1 auto;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #f7b733 0%, #fc8a3c 100%);
  color: #241400;
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(247, 160, 50, 0.22);
  transition: transform 0.12s ease, filter 0.15s ease;
}
.sp-live-btn-gold:hover { filter: brightness(1.05); }
.sp-live-btn-gold:active { transform: scale(0.985); }

.sp-live-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

/* ---------- 匿名复选框 / 礼物面板 / 礼物记录 / 我的贡献 ---------- */

.sp-live-anon-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 4px 0 10px;
  cursor: pointer;
  user-select: none;
}
.sp-live-anon-input {
  flex: none;
  width: 15px;
  height: 15px;
  margin: 0;
  accent-color: #f7b733;
  cursor: pointer;
}
.sp-live-anon-text {
  font-size: 11.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.72);
}

.sp-live-gift-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 4px 0 12px;
}
.sp-live-gift-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 9px 4px 8px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
  font: inherit;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease;
}
.sp-live-gift-item:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(247, 183, 51, 0.5);
}
.sp-live-gift-item:active { transform: scale(0.95); }
.sp-live-gift-icon { font-size: 20px; line-height: 1.1; }
.sp-live-gift-name {
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.3;
  color: rgba(255, 255, 255, 0.9);
}
.sp-live-gift-price {
  font-size: 9.5px;
  line-height: 1.3;
  color: rgba(251, 191, 36, 0.9);
}

.sp-live-gift-log {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sp-live-gift-log-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.055);
}
.sp-live-gift-log-icon { font-size: 16px; line-height: 1; }
.sp-live-gift-log-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.sp-live-gift-log-name {
  font-size: 11.5px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.86);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sp-live-gift-log-price {
  font-size: 9.5px;
  line-height: 1.4;
  color: rgba(251, 191, 36, 0.82);
}

.sp-live-mine-contribution {
  margin: 8px 0 0;
  font-size: 10.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.58);
}
.sp-live-mine-contribution b {
  color: #fbbf24;
  font-weight: 800;
}

.sp-live-gift-entry .sp-live-sc-entry-icon { font-size: 13px; }

.sp-live-room button:focus-visible,
.sp-live-room input:focus-visible,
.sp-live-room textarea:focus-visible {
  outline: 2px solid #ffc08a;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .sp-live-marquee { display: none; }
  .sp-live-eq, .sp-live-live-dot { animation: none; }
  .sp-live-heart-float { animation-duration: 0.3s; }
  .sp-live-sheet { animation: none; }
  .sp-live-toast { animation: none; }
}
</style>
