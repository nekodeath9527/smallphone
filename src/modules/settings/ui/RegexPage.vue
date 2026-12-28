<script setup lang="ts">
/**
 * 正则管理（1.6.0）
 *
 * 对齐旧版小手机的「手机正则」面板：按组列出小手机自己的内置显示规则，
 * 可逐条关闭 / 恢复默认 / 保存并重绘。只管理插件自己的规则，
 * 不写酒馆全局正则 / 角色正则，也不改楼层原文。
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

const groups = groupedChatBodyRules();
const draft = ref<string[]>([...readDisabledChatBodyRuleIds()]);
const notice = ref('');
const error = ref('');
const saving = ref(false);

const disabledCount = computed(() => draft.value.length);
const enabledCount = computed(() => CHAT_BODY_RULES.length - draft.value.length);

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

function resetDefaults(): void {
  draft.value = [];
  notice.value = '已恢复默认勾选（全部开启）；点「保存并重绘」后生效。';
  error.value = '';
}

function reloadDraft(): void {
  draft.value = [...readDisabledChatBodyRuleIds()];
  notice.value = '已重新读取本机保存的开关。';
  error.value = '';
}

async function save(): Promise<void> {
  if (saving.value) return;
  saving.value = true;
  notice.value = '';
  error.value = '';
  try {
    const stored = writeDisabledChatBodyRuleIds(draft.value);
    try {
      // rawHash 没变也要按新开关重绘：先恢复原文并清掉已接管缓存，再扫描。
      invalidateChatBodyRender();
      await scanChatBody(document);
    } catch (scanError) {
      console.warn('[小手机] 保存正则开关后重绘失败：', scanError);
    }
    if (stored) {
      notice.value = `已保存：开启 ${enabledCount.value} 条，关闭 ${disabledCount.value} 条；已按新设置重绘正文卡片。`;
    } else {
      notice.value = '本浏览器禁止 localStorage：设置只在本次页面内生效，刷新后会恢复默认。';
    }
  } catch (err) {
    error.value = `保存正则开关失败：${err instanceof Error ? err.message : String(err)}`;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="settings-section sp-regex-page" data-sp-test="settings-subpage" data-settings-page="regex">
    <div v-if="notice" class="settings-notice" data-sp-test="settings-notice" role="status">✅ {{ notice }}</div>
    <div v-if="error" class="settings-notice settings-notice--error" data-sp-test="settings-notice" role="alert">⚠️ {{ error }}</div>

    <div class="settings-detail-subtitle">小手机内置正则管理</div>
    <p class="sp-hint" data-sp-test="regex-explain">
      这里管理的是小手机自己的正文显示规则（与旧版「手机正则」按钮同一套开关）。
      执行顺序固定为：酒馆自己的正则先执行 → 小手机内置规则 → 卡片渲染。关闭某条规则只会恢复显示原文，
      不会删除楼层原文，也不会改动消息总账；插件不会向酒馆全局正则或角色正则写入任何规则。
    </p>

    <div class="sp-card sp-regex-priority" data-sp-test="regex-priority">
      <div class="sp-row"><span class="sp-label">执行顺序</span><span>酒馆正则 → 小手机内置规则 → 卡片渲染（插件最低优先级）</span></div>
      <div class="sp-row"><span class="sp-label">保存位置</span><span>仅本浏览器 localStorage，所有角色共用（与旧版「手机正则」一致）</span></div>
      <div class="sp-row"><span class="sp-label">当前</span><span data-sp-test="regex-count">开启 {{ enabledCount }} 条 · 关闭 {{ disabledCount }} 条</span></div>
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

    <div class="sp-card" data-sp-test="regex-legacy-note">
      旧版「发送和编辑时转换」的 {{ RETIRED_LEGACY_INPUT_RULE_COUNT }} 条输入规则（文字 / 引用 / 表情包 / 转账等）
      是旧消息格式的发送转换；V0.2 新协议已改用 20 位编号预发送，不再使用这些规则，因此这里不提供会误导人的开关。
    </div>

    <div class="sp-inline-row">
      <button type="button" class="settings-btn" data-sp-test="regex-save" :disabled="saving" @click="save">保存并重绘</button>
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="regex-reset" @click="resetDefaults">恢复默认（全部开启）</button>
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
.sp-regex-page .sp-regex-row input[type='checkbox'] {
  width: 18px;
  height: 18px;
  accent-color: #236787;
}
.sp-regex-page .sp-inline-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}
</style>
