<script setup lang="ts">
/**
 * 小手机 2 · 提示词模块界面（V0.2）
 *
 * V0.2 §4.7：`smallphone` / `smallphone_apps` 两个 setExtensionPrompt 注入 key 已退役，
 * 全插件只剩世界书一个注入点——角色主世界书里的固定条目「小手机2数据」（由插件静默生成）。
 * 本页从「自定义提示词编辑」改为：
 * 1. V0.2 说明：提示词如何进 AI（世界书条目），以及 AI 看不到正文里的 phone_* 块；
 * 2. 条目全文只读预览（与真正写入的同一生成函数，随角色卡状态实时更新）；
 * 3. 指向「设置 → 世界书回流」调整条目位置/深度/楼层窗口/字数上限/可引用条数。
 */
import { computed, ref } from 'vue';
import { phoneStore } from '../../app/store';
import { getContext } from '../../platform/tavern';
import {
  buildWorldbookEntryContent,
  readWorldbookSyncSettings,
  WORLDBOOK_BOOK_NAME,
  WORLDBOOK_ENTRY_NAME,
} from '../../app/worldbook-content';
import { getSentUserMessagesForCharacter } from '../messages';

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
      userMessages: getSentUserMessagesForCharacter(phoneStore.character?.avatar ?? ''),
    });
  } catch (error) {
    return `（预览生成失败：${error instanceof Error ? error.message : String(error)}）`;
  }
});

const charCount = computed<number>(() => Array.from(promptText.value).length);
const overLimit = computed<boolean>(() => charCount.value > settings.value.maxChars);

const copyStateText = computed(() => {
  if (copyState.value === 'copied') return '✅ 已复制条目全文';
  if (copyState.value === 'failed') return '复制失败，请手动选中下方全文';
  return '复制条目全文';
});

async function copyPrompt(): Promise<void> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(promptText.value);
      copyState.value = 'copied';
      notice.value = '已复制当前世界书条目全文。';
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
      <div :style="labelStyle">V0.2 · 提示词由世界书条目注入</div>
      <p style="margin:0;font-size:11.5px;line-height:1.7;color:#64748b;" data-sp-test="prompts-v02-note">
        手机提示词不再走酒馆的扩展注入（旧的 smallphone / smallphone_apps 两个 key 已退役）。
        插件把「手机消息写法 + 联系人表 + 群聊表 + 各模块摘要 + 可引用编号 + 最后消息时间」由插件生成的全文，
        静默写进角色主世界书的固定条目「{{ WORLDBOOK_ENTRY_NAME }}」。AI 在提示词里看不到正文里的 phone_* 块，
        世界书条目是它了解手机状态的唯一来源。没有世界书时自动创建「{{ WORLDBOOK_BOOK_NAME }}」并绑为角色主书。
      </p>
      <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
        条目位置 / 深度 / 楼层窗口 / 字数上限 / 可引用条数 → 在「设置 → 世界书回流」里调整。
      </div>
    </section>

    <section :style="cardStyle">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span :style="labelStyle">世界书条目全文预览</span>
        <span style="font-size:10px;font-weight:700;color:#94a3b8;white-space:nowrap;">只读</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;font-size:11px;color:#94a3b8;">
        <span data-sp-test="prompt-main-count">{{ charCount }} / {{ settings.maxChars }} 字</span>
        <span v-if="overLimit" style="color:#b45309;font-weight:700;">超限：写入时会被裁剪</span>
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
        预览与真正写入世界书的内容使用同一生成函数；保存后世界书回流会按指纹自动更新。
      </div>
    </section>
  </div>
</template>
