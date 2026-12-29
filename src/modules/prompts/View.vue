<script setup lang="ts">
/**
 * 小手机 2 · 提示词模块界面（V1.9.0）
 *
 * V1.9.0 起不再写世界书条目：手机状态由插件经 setExtensionPrompt（key: smallphone2_data）
 * 直接注入提示词，内容与旧世界书条目同一生成函数。本页提供：
 * 1. 注入说明：AI 看不到正文里的 phone_* 块，这段注入内容是它了解手机状态的唯一来源；
 * 2. 注入全文只读预览（与实际注入同一生成函数，随当前聊天状态实时更新）；
 * 3. 指向「设置 → 上下文注入」调整深度/楼层窗口/字数上限/最近消息条数。
 */
import { computed, ref } from 'vue';
import { phoneStore } from '../../app/store';
import { getContext } from '../../platform/tavern';
import {
  buildWorldbookEntryContent,
  readWorldbookSyncSettings,
  type WorldbookSyncSettings,
} from '../../app/worldbook-content';
import { getSentUserMessagesForChat } from '../messages';

const copyState = ref<'idle' | 'copied' | 'failed'>('idle');
const notice = ref('');

const settings = computed(() => readWorldbookSyncSettings(phoneStore.state));

const chatFloorCount = computed<number>(() => {
  void phoneStore.state?.updatedAt;
  try {
    const context = getContext() as unknown as { chat?: unknown[] };
    return Array.isArray(context.chat) ? context.chat.length : 0;
  } catch {
    return 0;
  }
});

/** 条目全文（与真正写入世界书的内容同源）。 */
const promptText = computed<string>(() => {
  if (!phoneStore.state) return '（还没有读取到角色卡状态）';
  try {
    return buildWorldbookEntryContent(phoneStore.state, {
      chatFloorCount: chatFloorCount.value,
      settings: settings.value,
      userMessages: getSentUserMessagesForChat(phoneStore.character?.avatar ?? ''),
    });
  } catch (error) {
    return `（预览生成失败：${error instanceof Error ? error.message : String(error)}）`;
  }
});

const charCount = computed<number>(() => Array.from(promptText.value).length);
const overLimit = computed<boolean>(() => charCount.value > settings.value.maxChars);

const copyStateText = computed(() => {
  if (copyState.value === 'copied') return '✅ 已复制注入内容全文';
  if (copyState.value === 'failed') return '复制失败，请手动选中下方全文';
  return '复制注入全文';
});

async function copyPrompt(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(promptText.value);
      copyState.value = 'copied';
      notice.value = '已复制当前注入内容全文。';
      return;
    }
    throw new Error('clipboard unavailable');
  } catch {
    copyState.value = 'failed';
  }
}

const cardStyle = 'border:1px solid #e2e8f0;border-radius:14px;padding:12px 12px 11px;background:#ffffff;display:flex;flex-direction:column;gap:8px;';
const labelStyle = 'font-size:12px;font-weight:700;color:#475569;line-height:1.5;';
const primaryButtonStyle = 'border:0;border-radius:10px;padding:9px 12px;background:#2563eb;color:#fff;font-size:12px;font-weight:700;cursor:pointer;line-height:1.4;';
</script>

<template>
  <div data-sp-test="prompts-v02-page" style="display:flex;flex-direction:column;gap:10px;padding:4px 0 14px;">
    <div v-if="notice" data-sp-test="prompt-notice" style="padding:8px 10px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-size:11.5px;line-height:1.6;">✅ {{ notice }}</div>

    <section :style="cardStyle">
      <div :style="labelStyle">V1.9 · 手机状态由插件直接注入提示词</div>
      <p style="margin:0;font-size:11.5px;line-height:1.7;color:#64748b;" data-sp-test="prompts-v02-note">
        手机提示词不再写进世界书条目（V1.8.x 的「小手机2数据」条目已在升级时自动删除）。
        插件把「手机消息写法 + 联系人表 + 群聊表 + 各模块摘要 + 最近消息 + 最后消息时间」的全文，
        经酒馆 setExtensionPrompt 以注入 key「smallphone2_data」直接送进提示词（聊天末尾附近、system 角色），
        内容只含当前聊天的数据，随保存/生成/切聊天自动刷新。注入全文不含任何消息编号：
        会话和发言人都用名字，AI 无从输出编号。AI 在提示词里看不到正文里的 phone_* 块，
        这段注入内容是它了解手机状态的唯一来源。
      </p>
      <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
        注入深度 / 楼层窗口 / 字数上限 / 最近消息条数 → 在「设置 → 上下文注入」里调整。
      </div>
    </section>

    <section :style="cardStyle">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span :style="labelStyle">注入内容全文预览</span>
        <span style="font-size:10px;font-weight:700;color:#94a3b8;white-space:nowrap;">只读</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:11px;color:#94a3b8;">
        <span data-sp-test="prompt-main-count">{{ charCount }} / {{ settings.maxChars }} 字</span>
        <span v-if="overLimit" style="color:#b45309;font-weight:700;">超限：注入时会被裁剪</span>
        <span>当前聊天 {{ chatFloorCount }} 楼 · 楼层窗口 {{ settings.floorWindow === 0 ? '不限' : `${settings.floorWindow} 楼` }}</span>
      </div>
      <pre
        data-smallphone-prompt-preview
        data-sp-test="prompts-v02-preview"
        style="margin:0;max-height:340px;overflow-y:auto;overflow-x:hidden;padding:10px 11px;border:1px solid #e6eaf3;border-radius:10px;background:#f8fafc;color:#334155;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;"
      >{{ promptText }}</pre>
      <div style="display:flex;gap:8px;">
        <button type="button" data-sp-test="prompt-copy" :style="primaryButtonStyle" @click="copyPrompt">{{ copyStateText }}</button>
      </div>
      <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
        预览与实际注入使用同一生成函数；保存 / 生成 / 切聊天后会自动刷新注入内容。
      </div>
    </section>
  </div>
</template>
