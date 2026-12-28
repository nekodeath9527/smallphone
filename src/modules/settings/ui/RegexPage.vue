<script setup lang="ts">
/**
 * 正则管理（1.7.0）
 *
 * 1. 内置显示规则开关（1.6.0，对齐旧版「手机正则」面板）；
 * 2. 自定义显示正则：添加 / 编辑 / 启用 / 删除 / 排序 / 试运行，仅对本机生效。
 *
 * 全部规则都在酒馆自己的展示正则之后执行；不写酒馆全局正则 / 角色正则，
 * 不改楼层原文、消息总账或世界书。
 */
import { computed, ref } from 'vue';
import { invalidateChatBodyRender, scanChatBody } from '../../../app/chat-body-render';
import {
  CHAT_BODY_RULES,
  RETIRED_LEGACY_INPUT_RULE_COUNT,
  groupedChatBodyRules,
  readDisabledChatBodyRuleIds,
  writeDisabledChatBodyRuleIds,
} from '../../../app/chat-body-rules';
import {
  CUSTOM_REGEX_MAX_RULES,
  applyCustomDisplayRegex,
  createCustomRegexRule,
  normalizeCustomRegexFlags,
  readCustomRegexRules,
  validateCustomRegexRule,
  writeCustomRegexRules,
  type CustomDisplayRegexRule,
} from '../../../app/custom-regex';

const groups = groupedChatBodyRules();
const draft = ref<string[]>([...readDisabledChatBodyRuleIds()]);
const customDraft = ref<CustomDisplayRegexRule[]>(readCustomRegexRules().map(rule => ({ ...rule })));
const notice = ref('');
const error = ref('');
const saving = ref(false);

const disabledCount = computed(() => draft.value.length);
const enabledCount = computed(() => CHAT_BODY_RULES.length - draft.value.length);
const customEnabledCount = computed(() => customDraft.value.filter(rule => rule.enabled !== false).length);

function isEnabled(id: string): boolean {
  return !draft.value.includes(id);
}

function enabledInGroup(ruleIds: readonly string[]): number {
  return ruleIds.filter(id => !draft.value.includes(id)).length;
}

function toggle(id: string, enabled: boolean): void {
  const next = new Set(draft.value);
  if (enabled) next.delete(id);
  else next.add(id);
  draft.value = [...next];
  notice.value = '';
  error.value = '';
}

function ruleError(rule: CustomDisplayRegexRule): string | null {
  return validateCustomRegexRule(rule);
}

const invalidCustomCount = computed(() => customDraft.value.filter(rule => ruleError(rule) !== null).length);

// ---------------------------------------------------------------------------
// 自定义显示正则：草稿 / 编辑器（所有改动点「保存并重绘」才写入本机并生效）
// ---------------------------------------------------------------------------

const editorOpen = ref(false);
const editorIndex = ref<number | null>(null);
const editor = ref<CustomDisplayRegexRule>(createCustomRegexRule({ name: '', flags: 'g' }));
const editorIsNew = computed(() => editorIndex.value === null);
const editorError = computed<string | null>(() => {
  if (!editorOpen.value) return null;
  return validateCustomRegexRule(editor.value);
});

const testerInput = ref(
  '晚霞真好看\n\n<phone_message>\n私聊:0001 主视角:00 时间:20:00\n00012601012000000001 01:晚霞真好看\n</phone_message>',
);
const tester = computed(() => applyCustomDisplayRegex(testerInput.value, customDraft.value));

function startAddCustom(): void {
  if (customDraft.value.length >= CUSTOM_REGEX_MAX_RULES) {
    error.value = `自定义规则最多 ${CUSTOM_REGEX_MAX_RULES} 条，请先删掉不用的规则。`;
    return;
  }
  editor.value = createCustomRegexRule({ name: '', flags: 'g' });
  editorIndex.value = null;
  editorOpen.value = true;
  notice.value = '';
  error.value = '';
}

function startEditCustom(index: number): void {
  const rule = customDraft.value[index];
  if (!rule) return;
  editor.value = { ...rule };
  editorIndex.value = index;
  editorOpen.value = true;
  notice.value = '';
  error.value = '';
}

function cancelCustomEditor(): void {
  editorOpen.value = false;
  editorIndex.value = null;
  notice.value = '';
  error.value = '';
}

function commitCustomEditor(): void {
  const validation = editorError.value;
  if (validation !== null) {
    error.value = `规则还不能加入：${validation}`;
    return;
  }
  const name = editor.value.name.trim() || `自定义规则 ${customDraft.value.length + 1}`;
  const saved: CustomDisplayRegexRule = {
    ...editor.value,
    name,
    flags: normalizeCustomRegexFlags(editor.value.flags),
  };
  if (editorIndex.value === null) {
    customDraft.value = [...customDraft.value, saved];
  } else {
    const index = editorIndex.value;
    customDraft.value = customDraft.value.map((rule, at) => (at === index ? saved : rule));
  }
  editorOpen.value = false;
  editorIndex.value = null;
  error.value = '';
  notice.value = '自定义规则改动已加入草稿；点「保存并重绘」后才会生效。';
}

function removeCustom(index: number): void {
  customDraft.value = customDraft.value.filter((_, at) => at !== index);
  if (editorOpen.value && editorIndex.value === index) cancelCustomEditor();
  if (editorOpen.value && editorIndex.value !== null && editorIndex.value > index) {
    editorIndex.value -= 1;
  }
  notice.value = '已从草稿移除该自定义规则；点「保存并重绘」后生效。';
  error.value = '';
}

function toggleCustom(index: number, enabled: boolean): void {
  customDraft.value = customDraft.value.map((rule, at) => (at === index ? { ...rule, enabled } : rule));
  notice.value = '';
  error.value = '';
}

function moveCustom(index: number, delta: number): void {
  const target = index + delta;
  if (target < 0 || target >= customDraft.value.length) return;
  const next = [...customDraft.value];
  const [item] = next.splice(index, 1);
  if (!item) return;
  next.splice(target, 0, item);
  customDraft.value = next;
  if (editorOpen.value && editorIndex.value === index) editorIndex.value = target;
  notice.value = '已调整规则顺序（越靠上越先执行）；点「保存并重绘」后生效。';
  error.value = '';
}

function clearCustomDraft(): void {
  customDraft.value = [];
  if (editorOpen.value) {
    editorOpen.value = false;
    editorIndex.value = null;
  }
  notice.value = '已清空自定义规则草稿；点「保存并重绘」后生效。';
  error.value = '';
}

function resetDefaults(): void {
  draft.value = [];
  notice.value = '已恢复内置规则默认勾选（全部开启）；自定义规则不受影响，点「保存并重绘」后生效。';
  error.value = '';
}

function reloadDraft(): void {
  draft.value = [...readDisabledChatBodyRuleIds()];
  customDraft.value = readCustomRegexRules().map(rule => ({ ...rule }));
  editorOpen.value = false;
  editorIndex.value = null;
  notice.value = '已重新读取本机保存的正则设置（未保存的改动已丢弃）。';
  error.value = '';
}

async function save(): Promise<void> {
  if (saving.value) return;
  const invalidIndex = customDraft.value.findIndex(rule => ruleError(rule) !== null);
  if (invalidIndex >= 0) {
    const invalid = customDraft.value[invalidIndex]!;
    error.value = `未保存：自定义规则「${invalid.name || `规则 ${invalidIndex + 1}`}」有误：${ruleError(invalid)}`;
    return;
  }
  saving.value = true;
  notice.value = '';
  error.value = '';
  try {
    const storedBuiltin = writeDisabledChatBodyRuleIds(draft.value);
    const storedCustom = writeCustomRegexRules(customDraft.value);
    try {
      // rawHash 没变也要按新规则重绘：先恢复原文并清掉已接管缓存，再扫描。
      invalidateChatBodyRender();
      await scanChatBody(document);
    } catch (scanError) {
      console.warn('[小手机] 保存正则设置后重绘失败：', scanError);
    }
    if (storedBuiltin && storedCustom) {
      notice.value = `已保存：内置规则开启 ${enabledCount.value} 条、关闭 ${disabledCount.value} 条；自定义规则 ${customDraft.value.length} 条（启用 ${customEnabledCount.value} 条）；已按新设置重绘正文卡片。`;
    } else {
      notice.value = '本浏览器禁止 localStorage：设置只在本次页面内生效，刷新后会恢复默认。';
    }
  } catch (err) {
    error.value = `保存正则设置失败：${err instanceof Error ? err.message : String(err)}`;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="settings-section sp-regex-page" data-sp-test="settings-subpage" data-settings-page="regex">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div class="settings-detail-subtitle">小手机正则管理</div>
    <p class="sp-hint" data-sp-test="regex-explain">
      这里管理小手机自己的正文显示规则：内置规则开关 + 你自己的自定义显示正则。
      执行顺序固定为：酒馆自己的正则先执行 → 小手机自定义正则（按列表顺序）→ 小手机内置规则 → 卡片渲染。
      自定义规则只影响能解析出小手机正文块的消息显示（也可以把普通文本改造成手机块），不单独改普通剧情正文；
      只改显示，不会删除或修改楼层原文、消息总账或世界书。
      插件不会向酒馆全局正则或角色正则写入任何规则。
    </p>

    <div class="sp-card sp-regex-priority" data-sp-test="regex-priority">
      <div class="sp-row"><span class="sp-label">执行顺序</span><span>酒馆正则 → 小手机自定义正则 → 小手机内置规则 → 卡片渲染（插件最低优先级）</span></div>
      <div class="sp-row"><span class="sp-label">保存位置</span><span>仅本浏览器 localStorage，所有角色共用（与旧版「手机正则」一致）</span></div>
      <div class="sp-row"><span class="sp-label">当前</span><span data-sp-test="regex-count">开启 {{ enabledCount }} 条 · 关闭 {{ disabledCount }} 条</span></div>
      <div class="sp-row"><span class="sp-label">自定义</span><span data-sp-test="regex-custom-count">共 {{ customDraft.length }} 条 · 启用 {{ customEnabledCount }} 条</span></div>
    </div>

    <div v-for="group in groups" :key="group.id" class="sp-card" :data-regex-group="group.id">
      <div class="sp-toolbar-head">
        <span class="settings-detail-subtitle">{{ group.title }}（{{ enabledInGroup(group.rules.map(rule => rule.id)) }}/{{ group.rules.length }}）</span>
        <span class="sp-hint">{{ group.hint }}</span>
      </div>
      <label
        v-for="rule in group.rules"
        :key="rule.id"
        class="sp-row sp-regex-row"
        :data-regex-rule="rule.id"
        :for="'sp-regex-' + rule.id"
      >
        <input
          :id="'sp-regex-' + rule.id"
          type="checkbox"
          :checked="isEnabled(rule.id)"
          :data-sp-test="'regex-rule-' + rule.id"
          @change="toggle(rule.id, ($event.target as HTMLInputElement).checked)"
        />
        <span class="sp-label">{{ rule.label }}</span>
        <span v-if="rule.note" class="sp-hint">{{ rule.note }}</span>
      </label>
    </div>

    <!-- 自定义显示正则 -->
    <div class="sp-card" data-sp-test="custom-regex-section">
      <div class="sp-toolbar-head">
        <span class="settings-detail-subtitle">自定义显示正则（{{ customDraft.length }} 条）</span>
        <button
          type="button"
          class="settings-btn"
          data-sp-test="custom-rule-add"
          :disabled="customDraft.length >= CUSTOM_REGEX_MAX_RULES"
          @click="startAddCustom"
        >＋ 添加规则</button>
      </div>
      <p class="sp-hint">
        在酒馆正则之后、小手机卡片解析之前执行。匹配正则填 RegExp 的 source（不用写首尾 /），替换支持
        <code>$1</code>、<code>$&amp;</code> 等占位；按列表从上到下依次执行。只渲染能解析出小手机正文块的消息；纯剧情正文不会单独做替换。
      </p>
      <p v-if="invalidCustomCount > 0" class="sp-hint sp-regex-error-line" data-sp-test="custom-rules-invalid">
        ⚠️ 有 {{ invalidCustomCount }} 条自定义规则语法有误；点编辑修正后才能保存。
      </p>
      <p v-if="customDraft.length === 0" class="sp-hint" data-sp-test="custom-rules-empty">
        还没有自定义规则。点「＋ 添加规则」开始；规则仅保存在本浏览器。
      </p>
      <div
        v-for="(rule, index) in customDraft"
        :key="rule.id"
        class="sp-custom-rule"
        data-sp-test="custom-rule"
        :data-custom-rule-index="index"
      >
        <div class="sp-custom-rule-head">
          <label class="sp-custom-rule-name">
            <input
              type="checkbox"
              :checked="rule.enabled !== false"
              :data-sp-test="'custom-rule-toggle-' + index"
              :aria-label="'启用规则 ' + rule.name"
              @change="toggleCustom(index, ($event.target as HTMLInputElement).checked)"
            />
            <span class="sp-label">{{ rule.name }}</span>
            <span class="sp-regex-flags">/{{ rule.flags }}/</span>
          </label>
          <span class="sp-inline-row sp-custom-rule-actions">
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="custom-rule-up" :disabled="index === 0" @click="moveCustom(index, -1)" aria-label="上移规则">↑</button>
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="custom-rule-down" :disabled="index === customDraft.length - 1" @click="moveCustom(index, 1)" aria-label="下移规则">↓</button>
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="custom-rule-edit" @click="startEditCustom(index)">编辑</button>
            <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="custom-rule-delete" @click="removeCustom(index)">删除</button>
          </span>
        </div>
        <div class="sp-custom-rule-code"><span>匹配</span><code>{{ rule.pattern }}</code></div>
        <div class="sp-custom-rule-code"><span>替换</span><code>{{ rule.replacement === '' ? '（空 = 删除匹配内容）' : rule.replacement }}</code></div>
        <div v-if="ruleError(rule) !== null" class="sp-regex-error-line" data-sp-test="custom-rule-error">⚠️ {{ ruleError(rule) }}</div>
      </div>

      <!-- 添加 / 编辑表单 -->
      <div v-if="editorOpen" class="sp-custom-editor" data-sp-test="custom-rule-editor">
        <div class="settings-detail-subtitle">{{ editorIsNew ? '添加自定义规则' : '编辑自定义规则' }}</div>
        <label class="sp-custom-field">
          <span>规则名称</span>
          <input class="settings-input" type="text" v-model="editor.name" data-sp-test="custom-rule-name" placeholder="例如：晚霞改字" />
        </label>
        <label class="sp-custom-field">
          <span>匹配正则（RegExp source，不用首尾 /）</span>
          <input class="settings-input" type="text" v-model="editor.pattern" data-sp-test="custom-rule-pattern" placeholder="例如：晚霞真好看" />
        </label>
        <label class="sp-custom-field">
          <span>标志（g i m s u y，默认 g）</span>
          <input class="settings-input" type="text" v-model="editor.flags" data-sp-test="custom-rule-flags" placeholder="g" />
        </label>
        <label class="sp-custom-field">
          <span>替换为</span>
          <textarea class="settings-input sp-custom-replacement" v-model="editor.replacement" data-sp-test="custom-rule-replacement" rows="2" placeholder="例如：[晚霞]"></textarea>
        </label>
        <p v-if="editorError" class="sp-regex-error-line" data-sp-test="custom-rule-editor-error">⚠️ {{ editorError }}</p>
        <p class="sp-hint">不加 g 只替换第一处；g 替换全部；i 忽略大小写。这些规则只改小手机正文的显示，不改原文。</p>
        <div class="sp-inline-row">
          <button type="button" class="settings-btn" data-sp-test="custom-rule-apply" :disabled="editorError !== null" @click="commitCustomEditor">加入草稿</button>
          <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="custom-rule-cancel" @click="cancelCustomEditor">取消</button>
        </div>
      </div>

      <div class="sp-inline-row sp-custom-bottom">
        <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="custom-rules-clear" :disabled="customDraft.length === 0" @click="clearCustomDraft">清空自定义规则</button>
        <span class="sp-hint">最多 {{ CUSTOM_REGEX_MAX_RULES }} 条；所有改动点最下方「保存并重绘」后才写入并生效。</span>
      </div>
    </div>

    <!-- 试运行 -->
    <div class="sp-card" data-sp-test="regex-tester">
      <div class="settings-detail-subtitle">试运行（仅预览，不改任何消息）</div>
      <p class="sp-hint">按上方草稿顺序试跑 {{ customDraft.length }} 条自定义规则（包含未保存的改动；语法错误的规则跳过）。</p>
      <label class="sp-custom-field">
        <span>测试文本</span>
        <textarea class="settings-input sp-custom-replacement" data-sp-test="regex-test-input" v-model="testerInput" rows="4"></textarea>
      </label>
      <div class="sp-hint">结果</div>
      <pre class="sp-preview sp-regex-test-output" data-sp-test="regex-test-output">{{ tester.text }}</pre>
      <p v-if="tester.errors.length > 0" class="sp-regex-error-line" data-sp-test="regex-test-errors">
        被跳过：{{ tester.errors.map(item => item.name + '（' + item.message + '）').join('；') }}
      </p>
      <p v-else class="sp-hint" data-sp-test="regex-test-applied">试跑改变文本的规则：{{ tester.applied }} 条</p>
    </div>

    <div class="sp-card" data-sp-test="regex-legacy-note">
      旧版「发送和编辑时转换」的 {{ RETIRED_LEGACY_INPUT_RULE_COUNT }} 条输入规则（文字 / 引用 / 表情包 / 转账等）
      是旧消息格式的发送转换；V0.2 新协议已改用 20 位编号预发送，不再使用这些规则，因此这里不提供会误导人的开关。
    </div>

    <div class="sp-inline-row">
      <button type="button" class="settings-btn" data-sp-test="regex-save" :disabled="saving" @click="save">保存并重绘</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="regex-reset" @click="resetDefaults">恢复默认（内置全部开启）</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="regex-reload" @click="reloadDraft">取消改动</button>
    </div>
  </section>
</template>

<style scoped>
.sp-regex-page .sp-card {
  margin: 8px 0 12px;
  padding: 10px 12px;
  border: 1px solid #dce8f5;
  border-radius: 12px;
  background: #fbfdff;
}
.sp-regex-page .sp-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  flex-wrap: wrap;
}
.sp-regex-page .sp-label {
  font-weight: 600;
  color: #2b4f6e;
}
.sp-regex-page .sp-hint {
  color: #71879c;
  font-size: 12px;
}
.sp-regex-page .sp-regex-row {
  cursor: pointer;
  border-bottom: 1px solid #edf3f9;
}
.sp-regex-page .sp-regex-row:last-child {
  border-bottom: none;
}
.sp-regex-page .sp-regex-row input[type='checkbox'],
.sp-regex-page .sp-custom-rule input[type='checkbox'] {
  width: 18px;
  height: 18px;
  accent-color: #236787;
}
.sp-regex-page .sp-inline-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 8px;
}
.sp-regex-page .sp-toolbar-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.sp-regex-page .sp-regex-error-line {
  color: #b5432f;
  font-size: 12px;
}
.sp-regex-page .sp-custom-rule {
  border: 1px solid #e4eef8;
  border-radius: 10px;
  padding: 8px 10px;
  margin: 8px 0;
  background: #ffffff;
}
.sp-regex-page .sp-custom-rule-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.sp-regex-page .sp-custom-rule-name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  cursor: pointer;
  min-width: 0;
}
.sp-regex-page .sp-custom-rule-actions {
  margin-top: 0;
  gap: 4px;
}
.sp-regex-page .sp-custom-rule-actions .settings-btn {
  padding: 4px 8px;
  font-size: 12px;
}
.sp-regex-page .sp-regex-flags {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 11px;
  color: #52708b;
  background: #eef2f7;
  border-radius: 6px;
  padding: 1px 6px;
}
.sp-regex-page .sp-custom-rule-code {
  display: flex;
  gap: 8px;
  align-items: baseline;
  margin-top: 4px;
  font-size: 12px;
  color: #55738d;
}
.sp-regex-page .sp-custom-rule-code span {
  flex: 0 0 auto;
}
.sp-regex-page .sp-custom-rule-code code {
  white-space: pre-wrap;
  word-break: break-all;
  color: #293d51;
  background: #f4f8fc;
  border-radius: 6px;
  padding: 2px 6px;
  font-family: ui-monospace, Consolas, monospace;
  min-width: 0;
}
.sp-regex-page .sp-custom-editor {
  border: 1px dashed #9fbdd6;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 10px 0 6px;
  background: #ffffff;
}
.sp-regex-page .sp-custom-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 8px 0;
  font-size: 12px;
  color: #2b4f6e;
}
.sp-regex-page .sp-custom-field .settings-input {
  box-sizing: border-box;
  width: 100%;
  font-family: ui-monospace, Consolas, monospace;
  font-size: 13px;
  padding: 6px 8px;
  border: 1px solid #ccdbe8;
  border-radius: 8px;
  background: #fbfdff;
  color: #20364a;
}
.sp-regex-page .sp-custom-replacement {
  resize: vertical;
  min-height: 44px;
}
.sp-regex-page .sp-regex-test-output {
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 170px;
  overflow: auto;
  margin: 4px 0 6px;
  font-size: 12px;
  font-family: ui-monospace, Consolas, monospace;
  background: #f4f8fc;
  border-radius: 8px;
  padding: 8px;
}
.sp-regex-page .sp-custom-bottom {
  justify-content: space-between;
}
</style>
