<script setup lang="ts">
/**
 * 小手机 2 · 扩展消息体卡片（转账 / 文件 / 链接 / 新闻 / 位置 / 一起听 / 切歌 / 撤回 / 通话 / 戳一戳）
 *
 * 旧版 V6.19 用结构化字段区分 12 种消息体；新版用正文开头的方括号标记表达
 * （见 `core/message-kinds.ts`）。本组件只负责把解析结果画成旧版样式的卡片：
 * 转账是橙红卡片 + 金额，文件是带图标的文件行，链接/新闻是标题 + 来源 + 摘要，
 * 位置是三点信息，撤回/通话/戳一戳/一起听是居中窄条。
 *
 * 纯展示：不做任何数据修改，不联网，不加载外部图片。
 */
import { computed } from 'vue';
import type { ParsedMessageKind } from '../core';

const props = defineProps<{
  extra: ParsedMessageKind;
  /** 去掉标记后的剩余文字（备注 / 摘要 / 原文）。 */
  content?: string;
  /** 是否是「我发出的」气泡（影响配色）。 */
  outgoing?: boolean;
}>();

const content = computed(() => (props.content ?? props.extra.content ?? '').trim());
const amountText = computed(() => (props.extra.amount === undefined ? '' : formatAmount(props.extra.amount)));

function formatAmount(amount: number): string {
  return Number.isInteger(amount) ? `¥${amount}` : `¥${amount.toFixed(2)}`;
}

function formatSeconds(seconds: number): string {
  const total = Math.max(0, Math.round(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

const callDuration = computed(() => formatSeconds(props.extra.durationSec ?? 0));

/** 居中窄条文案（撤回 / 戳一戳 / 通话 / 一起听应答 / 切歌）。 */
const centeredLabel = computed(() => {
  const extra = props.extra;
  switch (extra.kind) {
    case 'recalled':
      return extra.original ? `你撤回了一条消息（原内容：${extra.original}）` : '撤回了一条消息';
    case 'poke':
      return content.value === '' ? '戳一戳' : `戳一戳：${content.value}`;
    case 'transfer-accepted':
      return `已收款 ${amountText.value}`;
    case 'transfer-rejected':
      return `已退回 ${amountText.value}`;
    case 'call':
      return extra.durationSec && extra.durationSec > 0
        ? `通话 ${callDuration.value}`
        : '通话';
    case 'listen-accepted':
      return content.value === '' ? '接受了「一起听」邀请' : `接受了「一起听」邀请：${content.value}`;
    case 'listen-rejected':
      return content.value === '' ? '拒绝了「一起听」邀请' : `拒绝了「一起听」邀请：${content.value}`;
    case 'song-change':
      return extra.artist ? `切歌：${extra.song} — ${extra.artist}` : `切歌：${extra.song}`;
    default:
      return content.value;
  }
});
</script>

<template>
  <!-- 居中窄条：撤回 / 戳一戳 / 通话 / 一起听应答 / 切歌 -->
  <div v-if="extra.kind === 'recalled' || extra.kind === 'poke' || extra.kind === 'call' || extra.kind === 'transfer-accepted' || extra.kind === 'transfer-rejected' || extra.kind === 'listen-accepted' || extra.kind === 'listen-rejected' || extra.kind === 'song-change'"
    class="kind-center"
    :data-sp-test="'kind-' + extra.kind"
    :data-kind="extra.kind"
  >
    <span class="kind-center-ico" aria-hidden="true">
      {{ extra.kind === 'recalled' ? '↩️' : extra.kind === 'poke' ? '👉' : extra.kind === 'call' ? '📞' : extra.kind === 'song-change' ? '🎵' : extra.kind === 'transfer-accepted' ? '✅' : extra.kind === 'transfer-rejected' ? '↩️' : '🎧' }}
    </span>
    <span class="kind-center-text">{{ centeredLabel }}</span>
    <span v-if="extra.kind === 'call' && content !== ''" class="kind-center-note">{{ content }}</span>
  </div>

  <!-- 转账：橙红卡片 + 金额 -->
  <div v-else-if="extra.kind === 'transfer'" class="kind-transfer" :data-sp-test="'kind-transfer'" :data-kind="extra.kind" :data-amount="extra.amount">
    <div class="kind-transfer-top">
      <span class="kind-transfer-ico" aria-hidden="true">💰</span>
      <span class="kind-transfer-label">转账</span>
    </div>
    <div class="kind-transfer-amount">{{ amountText }}</div>
    <div v-if="content !== ''" class="kind-transfer-note">{{ content }}</div>
  </div>

  <!-- 文件 -->
  <div v-else-if="extra.kind === 'file'" class="kind-file" :data-sp-test="'kind-file'" :data-kind="extra.kind">
    <span class="kind-file-ico" aria-hidden="true">📄</span>
    <span class="kind-file-main">
      <span class="kind-file-name">{{ extra.fileName }}</span>
      <span class="kind-file-size">{{ extra.fileSize || '未知大小' }}</span>
    </span>
  </div>

  <!-- 链接 / 新闻 -->
  <div v-else-if="extra.kind === 'link' || extra.kind === 'news'" class="kind-link" :data-sp-test="'kind-' + extra.kind" :data-kind="extra.kind">
    <div class="kind-link-title">{{ extra.title }}</div>
    <div v-if="extra.source !== ''" class="kind-link-source">{{ extra.source }}</div>
    <div v-if="content !== ''" class="kind-link-summary">{{ content }}</div>
    <a
      v-if="extra.url"
      class="kind-link-url"
      :href="extra.url"
      target="_blank"
      rel="noopener noreferrer nofollow"
      :title="extra.url"
    >{{ extra.url }}</a>
  </div>

  <!-- 位置 -->
  <div v-else-if="extra.kind === 'location'" class="kind-location" :data-sp-test="'kind-location'" :data-kind="extra.kind">
    <div class="kind-location-head"><span aria-hidden="true">📍</span><span>位置</span></div>
    <div v-if="extra.myLocation" class="kind-location-row"><span class="kind-location-label">我的位置</span><span>{{ extra.myLocation }}</span></div>
    <div v-if="extra.partnerLocation" class="kind-location-row"><span class="kind-location-label">对方位置</span><span>{{ extra.partnerLocation }}</span></div>
    <div v-if="extra.distance" class="kind-location-row"><span class="kind-location-label">距离</span><span>{{ extra.distance }}</span></div>
    <div v-if="content !== ''" class="kind-location-note">{{ content }}</div>
  </div>

  <!-- 一起听邀请 -->
  <div v-else-if="extra.kind === 'listen-together'" class="kind-listen" :data-sp-test="'kind-listen-together'" :data-kind="extra.kind">
    <span class="kind-listen-ico" aria-hidden="true">🎧</span>
    <span class="kind-listen-main">
      <span class="kind-listen-title">邀请你一起听</span>
      <span v-if="extra.song" class="kind-listen-song">{{ extra.song }}</span>
    </span>
  </div>

  <!-- 兜底：其它已识别但未单独配色的类型，按「标签 + 内容」显示 -->
  <div v-else class="kind-generic" :data-sp-test="'kind-' + extra.kind" :data-kind="extra.kind">{{ content || extra.kind }}</div>
</template>

<style scoped>
/* 居中窄条（撤回 / 戳一戳 / 通话 / 一起听应答 / 切歌）与背景底色协调，不抢气泡注意力。 */
.kind-center {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 5px;
  max-width: 100%;
  padding: 2px 6px;
  font-size: 11px;
  line-height: 1.5;
  color: #7e90aa;
  text-align: center;
  overflow-wrap: anywhere;
}
.kind-center-ico { flex: 0 0 auto; font-size: 11px; }
.kind-center-text { min-width: 0; }
.kind-center-note { flex-basis: 100%; font-size: 10.5px; color: #98a7bd; }

/* 转账卡片：与旧版一致的橙红渐变 + 白色金额 */
.kind-transfer {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 132px;
  padding: 10px 13px;
  border-radius: 13px;
  background: linear-gradient(152deg, #f7885c 0%, #d9503f 100%);
  color: #fff8ea;
  box-shadow: 0 3px 10px rgba(190, 66, 47, 0.28);
}
.kind-transfer-top { display: flex; align-items: center; gap: 5px; font-size: 11px; opacity: 0.92; }
.kind-transfer-ico { font-size: 12px; }
.kind-transfer-label { letter-spacing: 0.04em; }
.kind-transfer-amount { font-size: 21px; font-weight: 700; line-height: 1.2; letter-spacing: 0.01em; }
.kind-transfer-note { font-size: 11px; line-height: 1.45; opacity: 0.94; overflow-wrap: anywhere; }

/* 文件行 */
.kind-file {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 150px;
  padding: 9px 12px;
  border-radius: 12px;
  background: #f4f8ff;
  border: 1px solid #dbe7fb;
}
.kind-file-ico { flex: 0 0 auto; font-size: 20px; }
.kind-file-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.kind-file-name { font-size: 12.5px; font-weight: 600; color: #33465f; overflow-wrap: anywhere; }
.kind-file-size { font-size: 10.5px; color: #8496ab; }

/* 链接 / 新闻卡 */
.kind-link {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 160px;
  padding: 9px 12px;
  border-radius: 12px;
  background: #f7fafd;
  border: 1px solid #e2ebf5;
  border-left: 3px solid #8fb4dd;
}
.kind-link-title { font-size: 12.5px; font-weight: 600; line-height: 1.45; color: #2f4660; overflow-wrap: anywhere; }
.kind-link-source { font-size: 10.5px; color: #7e90aa; }
.kind-link-summary { font-size: 11.5px; line-height: 1.55; color: #4d627b; overflow-wrap: anywhere; }
.kind-link-url { font-size: 10.5px; color: #4f8fd0; text-decoration: none; overflow-wrap: anywhere; }
.kind-link-url:hover { text-decoration: underline; }

/* 位置卡 */
.kind-location {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 158px;
  padding: 9px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, #e8f7ef 0%, #eef7fb 100%);
  border: 1px solid #cfe7dd;
}
.kind-location-head { display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: #2c6b5a; }
.kind-location-row { display: flex; gap: 6px; font-size: 11.5px; line-height: 1.5; color: #3d5c55; }
.kind-location-label { flex: 0 0 auto; color: #6d8f88; }
.kind-location-note { font-size: 11px; color: #5e7a74; overflow-wrap: anywhere; }

/* 一起听邀请 */
.kind-listen {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 150px;
  padding: 9px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f1ecff 0%, #f7f2ff 100%);
  border: 1px solid #ddd2f7;
}
.kind-listen-ico { flex: 0 0 auto; font-size: 19px; }
.kind-listen-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.kind-listen-title { font-size: 12.5px; font-weight: 600; color: #57469a; }
.kind-listen-song { font-size: 11px; color: #7a6bab; overflow-wrap: anywhere; }

.kind-generic { font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
</style>
