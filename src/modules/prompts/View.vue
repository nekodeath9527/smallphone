/**
 * 小手机 2 · 提示词模块界面
 *
 * 只做三件事：
 * 1. 显示当前提示词全文预览（可滚动，只读）与「可引用编号」条数；
 * 2. 开关「注入到酒馆提示词」，写 `phoneStore.state.settings.enabledModules.prompts` 并 scheduleSave；
 * 3. 「复制提示词」按钮（navigator.clipboard 失败时降级为页面内全文，可手动选中复制）。
 *
 * 样式全部内联：手机 UI 挂在 Shadow DOM 里，独立 style 块不生效；
 * 风格与其它模块一致（浅色、圆角）。标题由外壳提供，本页不再画自己的大标题。
 */
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { phoneStore, scheduleSave } from '../../app/store';
import {
  DEFAULT_PROMPT_MAX_CHARS,
  DEFAULT_REFERENCE_LIMIT,
  buildPhonePrompt,
  listReferencableMessages,
} from './prompt-builder';
import {
  installPhonePrompt,
  isPromptInjectionAvailable,
  readReferenceLimit,
  refreshPhonePrompt,
} from './inject';

// 可引用编号条数：优先用角色卡里配置的值，没有就用默认 20。
const referenceLimit = computed(() => readReferenceLimit() ?? DEFAULT_REFERENCE_LIMIT);

// 只读预览：始终按当前角色卡状态实时生成，不缓存。
const promptText = computed(() => buildPhonePrompt(phoneStore.state, { referenceLimit: referenceLimit.value }));
const referenceCount = computed(() => listReferencableMessages(phoneStore.state, referenceLimit.value).length);
const maxChars = DEFAULT_PROMPT_MAX_CHARS;
const charCount = computed(() => promptText.value.length);
const overLimit = computed(() => charCount.value >= maxChars);

/** 注入开关：settings.enabledModules.prompts !== false 视为启用（与 inject.ts 保持一致）。 */
const injectionEnabled = computed(() => phoneStore.state?.settings?.enabledModules?.prompts !== false);
const injectionAvailable = ref(true);

const copyState = ref<'idle' | 'copied' | 'failed'>('idle');

// 副作用策略：模块 import 时什么都不做，注入在这里显式安装（幂等，重复进入本页不会叠加监听）。
// 不传 referenceLimit：让 inject 每次刷新都重新读角色卡配置，切卡后能自然跟上。
onMounted(() => {
  injectionAvailable.value = isPromptInjectionAvailable();
  installPhonePrompt();
});

function toggleInjection(): void {
  const state = phoneStore.state;
  if (!state) return;
  if (!state.settings || typeof state.settings !== 'object') return;
  if (!state.settings.enabledModules || typeof state.settings.enabledModules !== 'object') {
    state.settings.enabledModules = {};
  }
  state.settings.enabledModules.prompts = !injectionEnabled.value;
  scheduleSave();
  // 立刻反映到酒馆提示词里，不必等状态 watch 的下一帧。
  refreshPhonePrompt();
}

async function copyPrompt(): Promise<void> {
  copyState.value = 'idle';
  const text = promptText.value;
  try {
    const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined;
    if (!clipboard || typeof clipboard.writeText !== 'function') throw new Error('clipboard unavailable');
    await clipboard.writeText(text);
    copyState.value = 'copied';
  } catch {
    // 剪贴板不可用（非 https / 权限被拒）：下面的预览就是全文，可直接手动选中复制。
    copyState.value = 'failed';
  }
}

/** 复制提示在 2 秒后自动复位，避免一直停在「已复制」。 */
watch(copyState, value => {
  if (value === 'idle') return;
  setTimeout(() => {
    if (copyState.value === value) copyState.value = 'idle';
  }, 2000);
});

const cardStyle =
  'display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);';
const labelStyle = 'font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;';
const valueStyle = 'font-size:12px;font-weight:600;color:#0f172a;';
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <!-- 概览 + 注入开关 -->
      <section style="display:flex;flex-direction:column;gap:10px;padding:14px 15px;border:1px solid #e0e7ff;border-radius:16px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 72%);box-shadow:0 1px 2px rgba(15,23,42,0.04);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">酒馆提示词注入</span>
          <span
            style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.82);border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;"
          >{{ injectionEnabled ? '已开启' : '已关闭' }}</span>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="min-width:0;display:flex;flex-direction:column;gap:2px;">
            <span style="font-size:13px;font-weight:600;line-height:1.5;color:#0f172a;">注入到酒馆提示词</span>
            <span style="font-size:11px;line-height:1.6;color:#64748b;">
              in-chat · depth 4 · system 角色；关闭后会立即清空已注入内容。
            </span>
          </div>
          <button
            type="button"
            :aria-pressed="injectionEnabled"
            :disabled="!phoneStore.state"
            style="flex:0 0 auto;width:52px;height:30px;border-radius:999px;border:1px solid transparent;cursor:pointer;position:relative;transition:background 0.15s ease;"
            :style="injectionEnabled ? 'background:#6366f1;' : 'background:#cbd5e1;'"
            @click="toggleInjection"
          >
            <span
              style="position:absolute;top:3px;width:24px;height:24px;border-radius:999px;background:#ffffff;box-shadow:0 1px 3px rgba(15,23,42,0.2);transition:left 0.15s ease;"
              :style="injectionEnabled ? 'left:25px;' : 'left:3px;'"
            />
          </button>
        </div>

        <div
          v-if="!injectionAvailable"
          style="padding:8px 10px;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:11px;line-height:1.6;"
        >
          当前环境没有检测到酒馆 setExtensionPrompt：注入会自动跳过，可用下方「复制提示词」手动粘贴。
        </div>
      </section>

      <!-- 统计 -->
      <section :style="cardStyle">
        <div :style="labelStyle">当前提示词</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">可引用编号</span>
          <span :style="valueStyle">{{ referenceCount }} 条<span style="font-weight:400;color:#94a3b8;">（上限 {{ referenceLimit }}）</span></span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">提示词长度</span>
          <span :style="overLimit ? 'font-size:12px;font-weight:600;color:#b45309;' : valueStyle">
            {{ charCount }} 字符<span style="font-weight:400;color:#94a3b8;">（上限 {{ maxChars }}）</span>
          </span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">历史消息</span>
          <span :style="valueStyle">{{ referenceCount === 0 ? '暂无，本次不写 @编号' : '可引用' }}</span>
        </div>
      </section>

      <!-- 操作 -->
      <div style="display:flex;gap:8px;">
        <button
          type="button"
          style="flex:1 1 auto;padding:10px 12px;border-radius:12px;border:1px solid #6366f1;background:#6366f1;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;"
          @click="copyPrompt"
        >{{ copyState === 'copied' ? '已复制' : '复制提示词' }}</button>
      </div>

      <div
        v-if="copyState === 'failed'"
        style="padding:8px 10px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:11px;line-height:1.6;"
      >
        浏览器拒绝了剪贴板访问，已改为在下方显示全文，请手动选中复制。
      </div>

      <!-- 预览 -->
      <section :style="cardStyle">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span :style="labelStyle">提示词预览</span>
          <span style="font-size:10px;font-weight:700;color:#94a3b8;white-space:nowrap;">只读</span>
        </div>
        <pre
          data-smallphone-prompt-preview
          style="margin:0;max-height:320px;overflow-y:auto;overflow-x:hidden;padding:10px 11px;border:1px solid #e6eaf3;border-radius:10px;background:#f8fafc;color:#334155;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;"
        >{{ promptText }}</pre>
        <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
          内容随角色卡联系人、群聊与已入库消息自动生成；AI 只写「HH:mm 正文」，编号由插件补全。
        </div>
      </section>

      <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
        注入使用固定的 key（smallphone）；切换角色卡、收到新消息或开关模块时会自动刷新。
      </p>
    </div>
  </div>
</template>
