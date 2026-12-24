/**
 * 小手机 2 · 提示词模块界面
 *
 * 对齐旧版 V6.19「插入世界书提示词」管理页，但不写世界书：
 * 1. 注入开关（写 `settings.enabledModules.prompts`）；
 * 2. 两条提示词的编辑区（主提示词 / 附加约束提示词），各有「自定义 / 默认」徽标与字数；
 * 3. 「保存」写 `state.modules.prompts.{mainText,noteText}`（schemaSave 持久化到角色卡），
 *    「恢复默认」清空自定义回到自动生成内容，「生成默认内容」把当前默认正文填进编辑框；
 * 4. 「复制提示词」复制**实际注入的全文**（含附加约束），失败时降级为页内全文；
 * 5. 只读预览（注入全文）。
 *
 * 旧版有、新版刻意不做的：世界书「已添加 / 未添加」徽标、「从世界书读取」、「移除条目」、
 * 「保存并写入世界书」。新版只用 SillyTavern 原生 setExtensionPrompt，不碰世界书。
 *
 * 样式全部内联：手机 UI 挂在 Shadow DOM 里，独立 style 块不生效。
 * 标题由外壳提供，本页不再画自己的大标题。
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
  DEFAULT_NOTE_MAX_CHARS,
  DEFAULT_NOTE_TEXT,
  buildEffectivePrompt,
} from './effective-prompt';
import {
  clearPromptOverrides,
  hasPromptOverrides,
  readPromptOverrides,
  writePromptOverrides,
} from './overrides';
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
/** 保存 / 恢复默认后的临时提示（2 秒后自动消失）。 */
const notice = ref('');

// ---------------------------------------------------------------------------
// 自定义提示词编辑（草稿 -> 保存）
// ---------------------------------------------------------------------------

/** 编辑框草稿：初始值来自角色卡里的自定义内容，没有就是空（= 用默认）。 */
const mainDraft = ref('');
const noteDraft = ref('');

/** 是否有已保存的自定义内容（徽标用）。 */
const customSaved = computed(() => {
  // 依赖 updatedAt 让保存后能立即刷新徽标。
  void phoneStore.state?.updatedAt;
  return hasPromptOverrides(phoneStore.state);
});

const customMainSaved = computed(() => readPromptOverrides(phoneStore.state).mainText.trim() !== '');
const customNoteSaved = computed(() => readPromptOverrides(phoneStore.state).noteText.trim() !== '');

/** 草稿相对已保存内容/自动默认是否有改动。 */
const dirty = computed(() => {
  const saved = readPromptOverrides(phoneStore.state);
  return mainDraft.value !== saved.mainText || noteDraft.value !== saved.noteText;
});

/** 生效提示词（草稿版本，预览「保存后会怎样」）。 */
const effective = computed(() => buildEffectivePrompt(
  phoneStore.state,
  { referenceLimit: referenceLimit.value },
  { mainText: mainDraft.value, noteText: noteDraft.value, updatedAt: 0 },
));

/** 实际注入的全文（= 生效提示词；复制按钮用它）。 */
const injectedText = computed(() => effective.value.text);
const injectedLength = computed(() => Array.from(injectedText.value).length);

/** 主提示词当前实际用于注入的长度（默认自动生成时按 buildPhonePrompt 收敛，不会超限）。 */
const mainEffective = computed(() => effective.value.main);
const noteEffective = computed(() => effective.value.note);

/** 草稿超限：主提示词按 1200、附加约束按 400。 */
const mainOverLimit = computed(() => Array.from(mainDraft.value).length > maxChars);
const noteOverLimit = computed(() => Array.from(noteDraft.value).length > DEFAULT_NOTE_MAX_CHARS);
/** 超限提示：保存后注入会被截断（不静默爆上下文）。 */
const willTruncate = computed(() => effective.value.truncated);

/** 把角色卡里的已保存内容同步进草稿（切卡 / 外部改动后重新拉取）。 */
function syncDraftsFromState(): void {
  const saved = readPromptOverrides(phoneStore.state);
  mainDraft.value = saved.mainText;
  noteDraft.value = saved.noteText;
}

function flash(message: string): void {
  notice.value = message;
}

/** 保存编辑内容到角色卡（空白 = 这一条恢复默认）。 */
function savePrompts(): void {
  const state = phoneStore.state;
  if (!state) return;
  const payload = writePromptOverrides(state, {
    mainText: mainDraft.value,
    noteText: noteDraft.value,
  }, Date.now());
  if (payload === null) return;
  // 回写草稿：空白会被服务端当成「没有自定义」，避免 UI 上与已保存状态不一致。
  mainDraft.value = payload.mainText;
  noteDraft.value = payload.noteText;
  scheduleSave();
  refreshPhonePrompt();
  flash(willTruncate.value ? '已保存；超出上限的部分注入时会按上限截断。' : '已保存自定义提示词，下次生成生效。');
}

/** 恢复默认：清空自定义，回到 buildPhonePrompt + 内置附加约束。 */
function restoreDefault(): void {
  const state = phoneStore.state;
  if (!state) return;
  const had = clearPromptOverrides(state);
  mainDraft.value = '';
  noteDraft.value = '';
  if (!had) {
    flash('当前已经是默认提示词。');
    return;
  }
  scheduleSave();
  refreshPhonePrompt();
  flash('已恢复默认提示词（下次生成生效）。');
}

/** 把当前默认正文填进编辑框，方便在默认内容上改，而不是从空白开始。 */
function fillDefaults(): void {
  mainDraft.value = buildPhonePrompt(phoneStore.state, { referenceLimit: referenceLimit.value });
  noteDraft.value = DEFAULT_NOTE_TEXT;
  flash('已填入默认内容，改完点「保存」。');
}

const copyStateText = computed(() => (copyState.value === 'copied' ? '已复制' : '复制提示词'));

// 副作用策略：模块 import 时什么都不做，注入在这里显式安装（幂等，重复进入本页不会叠加监听）。
// 不传 referenceLimit：让 inject 每次刷新都重新读角色卡配置，切卡后能自然跟上。
onMounted(() => {
  injectionAvailable.value = isPromptInjectionAvailable();
  syncDraftsFromState();
  installPhonePrompt();
});

// 角色卡切换 / updatedAt 变化时重新同步草稿：只在没有未保存改动时覆盖，避免吞掉用户输入。
watch(
  () => phoneStore.state?.updatedAt,
  () => {
    if (dirty.value) return;
    syncDraftsFromState();
  },
);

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
  const text = injectedText.value;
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

/** 复制 / 保存提示在 2 秒后自动复位，避免一直停在「已复制」。 */
watch([copyState, notice], () => {
  const copyValue = copyState.value;
  const noticeValue = notice.value;
  setTimeout(() => {
    if (copyState.value === copyValue) copyState.value = 'idle';
    if (notice.value === noticeValue) notice.value = '';
  }, 2000);
});

const cardStyle =
  'display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);';
const labelStyle = 'font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;';
const valueStyle = 'font-size:12px;font-weight:600;color:#0f172a;';
const textareaStyle =
  'width:100%;box-sizing:border-box;min-height:150px;max-height:280px;resize:vertical;padding:9px 10px;border:1px solid #e6eaf3;border-radius:10px;background:#f8fafc;color:#334155;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,\'PingFang SC\',\'Microsoft YaHei\',monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;';
const primaryButtonStyle =
  'flex:1 1 0;padding:10px 12px;border-radius:12px;border:1px solid #6366f1;background:#6366f1;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;';
const softButtonStyle =
  'flex:1 1 0;padding:10px 12px;border-radius:12px;border:1px solid #dbe2f0;background:#ffffff;color:#334155;font-size:13px;font-weight:600;cursor:pointer;';
const warnButtonStyle =
  'flex:1 1 0;padding:10px 12px;border-radius:12px;border:1px solid #fed7aa;background:#fff7ed;color:#9a3412;font-size:13px;font-weight:600;cursor:pointer;';
const badgeBase = 'flex:0 0 auto;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;white-space:nowrap;border:1px solid ';
const badgeCustom = `${badgeBase}#c7d2fe;background:#eef2ff;color:#4338ca;`;
const badgeDefault = `${badgeBase}#dbe2f0;background:rgba(255,255,255,0.82);color:#64748b;`;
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
            data-sp-test="prompt-inject-toggle"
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
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">注入全文</span>
          <span :style="valueStyle">
            {{ injectedLength }} 字符<span style="font-weight:400;color:#94a3b8;">（主 {{ mainEffective.text.length }} + 约束 {{ noteEffective.text.length }}）</span>
          </span>
        </div>
      </section>

      <!-- 提示词管理 -->
      <section :style="cardStyle">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span :style="labelStyle">提示词管理</span>
          <span
            data-sp-test="prompt-mode-badge"
            :style="customSaved ? badgeCustom : badgeDefault"
          >{{ customSaved ? '自定义提示词' : '默认提示词' }}</span>
        </div>
        <div style="font-size:11px;line-height:1.65;color:#94a3b8;">
          编辑后点「保存」写进当前角色卡；不编辑就用自动生成的默认内容。「恢复默认」会清空自定义内容。
        </div>
        <div
          v-if="dirty"
          data-sp-test="prompt-dirty"
          style="font-size:11px;font-weight:600;line-height:1.6;color:#b45309;"
        >有未保存的修改</div>

        <!-- 主提示词 -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
          <span style="font-size:12px;font-weight:600;color:#0f172a;">正文插入格式提示词</span>
          <span :style="customMainSaved ? badgeCustom : badgeDefault">{{ customMainSaved ? '自定义' : '默认' }}</span>
        </div>
        <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
          手机聊天写法与编号规则（默认由角色卡联系人、群聊、已入库消息自动生成）。
        </div>
        <textarea
          v-model="mainDraft"
          data-sp-test="prompt-main-input"
          spellcheck="false"
          placeholder="留空 = 使用自动生成的默认提示词。可点「填入默认内容」在默认基础上修改。"
          :style="mainOverLimit ? `${textareaStyle}border-color:#fca5a5;background:#fef2f2;` : textareaStyle"
        />
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;line-height:1.6;">
          <span style="color:#94a3b8;">留空 = 用默认</span>
          <span data-sp-test="prompt-main-count" :style="mainOverLimit ? 'font-weight:700;color:#b91c1c;' : 'color:#94a3b8;'">
            {{ Array.from(mainDraft).length }} / {{ maxChars }}
          </span>
        </div>

        <!-- 附加约束提示词 -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;">
          <span style="font-size:12px;font-weight:600;color:#0f172a;">附加约束提示词</span>
          <span :style="customNoteSaved ? badgeCustom : badgeDefault">{{ customNoteSaved ? '自定义' : '默认' }}</span>
        </div>
        <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
          全局约束（含「必须复述本轮用户消息里的手机记录」规则）。
        </div>
        <textarea
          v-model="noteDraft"
          data-sp-test="prompt-note-input"
          spellcheck="false"
          placeholder="留空 = 使用内置默认附加约束。"
          :style="noteOverLimit ? `${textareaStyle}min-height:90px;border-color:#fca5a5;background:#fef2f2;` : `${textareaStyle}min-height:90px;`"
        />
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;line-height:1.6;">
          <span style="color:#94a3b8;">留空 = 用默认</span>
          <span data-sp-test="prompt-note-count" :style="noteOverLimit ? 'font-weight:700;color:#b91c1c;' : 'color:#94a3b8;'">
            {{ Array.from(noteDraft).length }} / {{ DEFAULT_NOTE_MAX_CHARS }}
          </span>
        </div>

        <div
          v-if="mainOverLimit || noteOverLimit || willTruncate"
          data-sp-test="prompt-over-limit"
          style="padding:8px 10px;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:11px;line-height:1.65;"
        >
          内容超过上限（主提示词 {{ maxChars }} 字 / 附加约束 {{ DEFAULT_NOTE_MAX_CHARS }} 字）：注入时会按上限截断，请删减后保存。
        </div>

        <div
          v-if="notice"
          data-sp-test="prompt-notice"
          style="padding:8px 10px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-size:11px;line-height:1.6;"
        >{{ notice }}</div>
      </section>

      <!-- 操作 -->
      <div style="display:flex;gap:8px;">
        <button
          type="button"
          data-sp-test="prompt-save"
          :style="primaryButtonStyle"
          :disabled="!phoneStore.state"
          @click="savePrompts"
        >保存</button>
        <button
          type="button"
          data-sp-test="prompt-restore-default"
          :style="softButtonStyle"
          :disabled="!phoneStore.state"
          @click="restoreDefault"
        >恢复默认</button>
        <button
          type="button"
          data-sp-test="prompt-fill-default"
          :style="warnButtonStyle"
          :disabled="!phoneStore.state"
          @click="fillDefaults"
        >填入默认内容</button>
      </div>

      <div style="display:flex;gap:8px;">
        <button
          type="button"
          data-sp-test="prompt-copy"
          :style="primaryButtonStyle"
          @click="copyPrompt"
        >{{ copyStateText }}</button>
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
          <span :style="labelStyle">注入全文预览</span>
          <span style="font-size:10px;font-weight:700;color:#94a3b8;white-space:nowrap;">只读</span>
        </div>
        <pre
          data-smallphone-prompt-preview
          style="margin:0;max-height:320px;overflow-y:auto;overflow-x:hidden;padding:10px 11px;border:1px solid #e6eaf3;border-radius:10px;background:#f8fafc;color:#334155;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'PingFang SC','Microsoft YaHei',monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere;"
        >{{ injectedText }}</pre>
        <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
          主提示词随角色卡联系人、群聊与已入库消息自动生成（AI 只写「HH:mm 正文」，编号由插件补全）；
          附加约束始终附带「必须复述本轮用户消息里的手机记录」规则。
        </div>
      </section>

      <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
        注入使用固定的 key（smallphone）；切换角色卡、收到新消息、保存自定义提示词或开关模块时会自动刷新。
      </p>
    </div>
  </div>
</template>
