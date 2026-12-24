<script setup lang="ts">
/**
 * 设置 · API 配置（对应旧版 V6.19 `ApiSettings`）。
 *
 * - 完整复刻主 / 副 API、接口格式、URL、Key、模型、温度、流式传输、20 个界面主副切换；
 * - 保存沿用旧 localStorage 键 `phone_api_config`，模型缓存沿用 `phone_api_models*`；
 * - 「获取模型」是真联网（注入 fetch 便于测试），缺 URL/Key 只提示不抛错；
 * - 如实说明：配置只存本机，供后续本机 AI 生成动作读取；主剧情仍由酒馆当前模型生成。
 */
import { computed, onMounted, reactive, ref } from 'vue';
import {
  API_MODEL_CACHE_KEYS,
  API_VIEW_OPTIONS,
  fetchModels,
  getDefaultApiConfig,
  hasStorageAvailable,
  loadApiConfig,
  loadApiModelCache,
  saveApiConfig,
  type ApiConfig,
  type ApiModelCacheSlot,
  type ApiProfileChoice,
  type ApiViewKey,
} from '../api-config';

type NoticeKind = 'success' | 'warn' | 'error';

interface Notice {
  kind: NoticeKind;
  text: string;
}

const SLOTS: readonly ApiModelCacheSlot[] = ['primary', 'secondary'];

const draft = reactive<ApiConfig>(getDefaultApiConfig());
const modelLists = reactive<Record<ApiModelCacheSlot, string[]>>({ primary: [], secondary: [] });
const fetching = reactive<Record<ApiModelCacheSlot, boolean>>({ primary: false, secondary: false });
const keyVisible = reactive<Record<ApiModelCacheSlot, boolean>>({ primary: false, secondary: false });
const notice = ref<Notice | null>(null);

const noticeClass = computed(() =>
  notice.value
    ? {
        'settings-notice--warn': notice.value.kind === 'warn',
        'settings-notice--error': notice.value.kind === 'error',
      }
    : undefined,
);

function setNotice(text: string, kind: NoticeKind = 'success'): void {
  notice.value = { text, kind };
}

function slotTitle(slot: ApiModelCacheSlot): string {
  return slot === 'primary' ? '主 API' : '副 API';
}

function formatTemperature(value: unknown): string {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric.toFixed(1) : '1.0';
}

function modelSourceLabel(slot: ApiModelCacheSlot): string {
  const count = modelLists[slot].length;
  return count > 0
    ? `本机缓存 ${count} 个（旧键 ${API_MODEL_CACHE_KEYS[slot]}）`
    : '未获取（不会自动联网，可手动输入模型 ID）';
}

function viewProfile(key: ApiViewKey): ApiProfileChoice {
  return draft.viewApiMap[key] === 'secondary' ? 'secondary' : 'primary';
}

function setViewProfile(key: ApiViewKey, value: ApiProfileChoice): void {
  draft.viewApiMap[key] = value;
}

function setAllPrimary(): void {
  for (const view of API_VIEW_OPTIONS) draft.viewApiMap[view.key] = 'primary';
}

async function refreshModels(slot: ApiModelCacheSlot): Promise<void> {
  if (fetching[slot]) return;
  fetching[slot] = true;
  try {
    const result = await fetchModels(draft[slot], { slot });
    if (result.ok) {
      modelLists[slot] = result.models;
      const storageOk = hasStorageAvailable();
      setNotice(
        storageOk ? result.message : `${result.message}（浏览器存储不可用，刷新后需重新获取模型）`,
        'success',
      );
      return;
    }
    const kind: NoticeKind = result.error === null || result.error === 'empty' ? 'warn' : 'error';
    setNotice(result.message, kind);
  } finally {
    fetching[slot] = false;
  }
}

function save(): void {
  const saved = saveApiConfig(draft);
  Object.assign(draft, saved);
  if (hasStorageAvailable()) {
    setNotice('API 配置已保存（写入本机 phone_api_config；主剧情仍由酒馆当前模型生成）。', 'success');
  } else {
    setNotice('浏览器本地存储不可用，API 配置只在当前页面生效，刷新后会丢失。', 'warn');
  }
}

onMounted(() => {
  Object.assign(draft, loadApiConfig());
  modelLists.primary = loadApiModelCache('primary');
  modelLists.secondary = loadApiModelCache('secondary');
});
</script>

<template>
  <section class="settings-section api-page" data-sp-test="settings-subpage" data-settings-page="api">
    <div
      v-if="notice"
      class="settings-notice"
      :class="noticeClass"
      data-sp-test="settings-notice"
      role="status"
    >
      <span aria-hidden="true">{{ notice.kind === 'success' ? '✅' : '⚠️' }}</span> {{ notice.text }}
    </div>

    <p class="api-note" data-sp-test="api-note">
      这里的 API 配置只保存在本机浏览器（旧键 <code>phone_api_config</code>），供后续本机 AI 生成动作读取；
      <strong>主剧情仍由酒馆当前模型生成</strong>。本页不会发起聊天 / 剧情生成请求，只有点「获取模型」时会联网读取模型清单。
    </p>

    <!-- 接口设置：启用副 API -->
    <div class="api-card">
      <h3 class="api-card-title">接口设置</h3>
      <label class="settings-toggle-line">
        <input
          v-model="draft.enableSecondApi"
          type="checkbox"
          data-sp-test="api-enable-secondary"
          aria-label="启用副 API"
        />
        <span class="api-toggle-text">
          <span class="api-toggle-title">启用副 API</span>
          <span class="settings-field-hint">开启后可为不同界面选择主 / 副 API；未开启时各界面实际都走主 API（副 API 的配置仍会保存）。</span>
        </span>
      </label>
    </div>

    <!-- 主 API / 副 API：字段与旧版一致 -->
    <div
      v-for="slot in SLOTS"
      :key="slot"
      class="api-card"
      :class="{ 'api-card--secondary': slot === 'secondary', 'api-card--muted': slot === 'secondary' && !draft.enableSecondApi }"
      :data-api-slot="slot"
    >
      <div class="api-card-head">
        <h3 class="api-card-title">{{ slotTitle(slot) }}</h3>
        <span v-if="slot === 'secondary' && !draft.enableSecondApi" class="api-badge">未启用</span>
      </div>
      <p v-if="slot === 'secondary' && !draft.enableSecondApi" class="settings-field-hint">
        未启用副 API 时，下面的配置会保存但暂不生效。
      </p>

      <div class="settings-form">
        <label class="settings-field">
          <span class="settings-field-label">接口格式</span>
          <select
            v-model="draft[slot].apiFormat"
            class="settings-input"
            :data-sp-test="'api-' + slot + '-format'"
            :aria-label="slotTitle(slot) + ' 接口格式'"
          >
            <option value="openai">OpenAI 格式</option>
            <option value="gemini">Gemini 格式（/v1beta/models）</option>
          </select>
        </label>

        <label class="settings-field">
          <span class="settings-field-label">API URL</span>
          <input
            v-model.trim="draft[slot].url"
            class="settings-input"
            type="text"
            placeholder="请输入 API 地址"
            :data-sp-test="'api-' + slot + '-url'"
            :aria-label="slotTitle(slot) + ' API URL'"
            autocomplete="off"
            spellcheck="false"
          />
          <span class="settings-field-hint">
            {{
              draft[slot].apiFormat === 'gemini'
                ? '例如：https://generativelanguage.googleapis.com；获取模型会自动请求 /v1beta/models?key=…'
                : '例如：https://api.openai.com；获取模型会自动请求 /v1/models'
            }}
          </span>
        </label>

        <label class="settings-field">
          <span class="settings-field-label">API Key</span>
          <div class="api-key-row">
            <input
              v-model="draft[slot].key"
              class="settings-input"
              :type="keyVisible[slot] ? 'text' : 'password'"
              placeholder="请输入 API 密钥"
              :data-sp-test="'api-' + slot + '-key'"
              :aria-label="slotTitle(slot) + ' API Key'"
              autocomplete="off"
              spellcheck="false"
            />
            <button
              type="button"
              class="settings-btn settings-btn--ghost api-key-toggle"
              :data-sp-test="'api-' + slot + '-key-toggle'"
              :aria-label="(keyVisible[slot] ? '隐藏 ' : '显示 ') + slotTitle(slot) + ' API Key'"
              @click="keyVisible[slot] = !keyVisible[slot]"
            >
              {{ keyVisible[slot] ? '隐藏' : '显示' }}
            </button>
          </div>
          <span class="settings-field-hint">Key 只保存在本机浏览器；默认以密码框显示，需要核对时可点「显示」。</span>
        </label>

        <label class="settings-field">
          <span class="settings-field-label">模型</span>
          <input
            v-model="draft[slot].model"
            class="settings-input"
            type="text"
            :list="'api-' + slot + '-models'"
            placeholder="选择或输入模型 ID"
            :data-sp-test="'api-' + slot + '-model'"
            :aria-label="slotTitle(slot) + ' 模型'"
            autocomplete="off"
            spellcheck="false"
          />
          <datalist :id="'api-' + slot + '-models'">
            <option v-for="model in modelLists[slot]" :key="model" :value="model"></option>
          </datalist>
          <span class="settings-field-hint">模型列表来源：{{ modelSourceLabel(slot) }}</span>
        </label>

        <div class="api-fetch-row">
          <button
            type="button"
            class="settings-btn settings-btn--ghost"
            :disabled="fetching[slot]"
            :data-sp-test="slot === 'primary' ? 'api-fetch-primary-models' : 'api-secondary-fetch-models'"
            @click="refreshModels(slot)"
          >
            {{ fetching[slot] ? '正在刷新模型…' : modelLists[slot].length > 0 ? '刷新模型列表' : '获取模型' }}
          </button>
          <span class="settings-field-hint">按当前 URL / Key 真联网 GET 模型清单；不会生成内容。缺 URL 或 Key 时只提示，不会发请求。</span>
        </div>

        <label class="settings-field">
          <span class="settings-field-label">温度 (Temperature)：{{ formatTemperature(draft[slot].temperature) }}</span>
          <input
            v-model.number="draft[slot].temperature"
            class="api-range"
            type="range"
            min="0"
            max="2"
            step="0.1"
            :data-sp-test="'api-' + slot + '-temp'"
            :aria-label="slotTitle(slot) + ' 温度（0 到 2）'"
          />
          <span class="api-range-scale" aria-hidden="true">
            <span>精确 0</span>
            <span>平衡 1</span>
            <span>创意 2</span>
          </span>
          <span class="settings-field-hint">旧版默认 1；范围 0–2，数值越大输出越随机。</span>
        </label>

        <label class="settings-toggle-line">
          <input
            v-model="draft[slot].streaming"
            type="checkbox"
            :data-sp-test="'api-' + slot + '-streaming'"
            :aria-label="slotTitle(slot) + ' 流式传输'"
          />
          <span class="api-toggle-text">
            <span class="api-toggle-title">流式传输</span>
            <span class="settings-field-hint">启用后实时显示生成内容</span>
          </span>
        </label>
      </div>
    </div>

    <!-- 20 个界面各自选择主 / 副 API -->
    <div class="api-card">
      <div class="api-card-head">
        <h3 class="api-card-title">界面使用哪个 API</h3>
        <button
          type="button"
          class="settings-btn settings-btn--ghost api-mini-btn"
          data-sp-test="api-view-all-primary"
          @click="setAllPrimary"
        >
          全部用主 API
        </button>
      </div>
      <p v-if="!draft.enableSecondApi" class="settings-field-hint" data-sp-test="api-view-disabled-hint">
        未启用副 API 时，所有界面实际都使用主 API；这里选「副」会保存下来，启用副 API 后生效。
      </p>
      <div class="api-view-grid">
        <div
          v-for="view in API_VIEW_OPTIONS"
          :key="view.key"
          class="api-view-row"
          :data-view-key="view.key"
        >
          <span class="api-view-label">{{ view.label }}</span>
          <div class="api-seg" role="group" :aria-label="view.label + ' 使用哪个 API'">
            <button
              type="button"
              class="api-seg-btn"
              :class="{ 'api-seg-btn--active': viewProfile(view.key) === 'primary' }"
              :aria-pressed="viewProfile(view.key) === 'primary'"
              :data-active="viewProfile(view.key) === 'primary' ? 'true' : 'false'"
              :data-sp-test="'api-view-' + view.key + '-primary'"
              @click="setViewProfile(view.key, 'primary')"
            >
              主
            </button>
            <button
              type="button"
              class="api-seg-btn"
              :class="{ 'api-seg-btn--active': viewProfile(view.key) === 'secondary' }"
              :aria-pressed="viewProfile(view.key) === 'secondary'"
              :data-active="viewProfile(view.key) === 'secondary' ? 'true' : 'false'"
              :data-sp-test="'api-view-' + view.key + '-secondary'"
              @click="setViewProfile(view.key, 'secondary')"
            >
              副
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="settings-actions">
      <button type="button" class="settings-btn" data-sp-test="api-save" @click="save">保存配置</button>
    </div>

    <p class="api-footnote">
      配置将写入本机 localStorage 旧键 <code>phone_api_config</code>；保存即写，刷新后仍在。
      主剧情与聊天仍由酒馆当前模型走，本页不参与生成。
    </p>
  </section>
</template>

<style scoped>
.api-page {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.settings-notice {
  padding: 8px 11px;
  border-radius: 11px;
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  line-height: 1.55;
  color: #047857;
}
.settings-notice--warn {
  background: #fffbeb;
  border-color: #fde68a;
  color: #92400e;
}
.settings-notice--error {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}
.api-note {
  margin: 0;
  padding: 9px 11px;
  border-radius: 11px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  font-size: 11px;
  line-height: 1.6;
  color: #9a3412;
}
.api-note code,
.api-footnote code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(148, 163, 184, 0.16);
}
.api-card {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 11px 12px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #e6eaf3;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
}
.api-card--secondary {
  border-color: #e0e7ff;
}
.api-card--muted {
  opacity: 0.84;
}
.api-card-head {
  display: flex;
  align-items: center;
  gap: 6px;
}
.api-card-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 700;
  color: #334155;
}
.api-badge {
  margin-left: auto;
  padding: 1px 7px;
  border-radius: 999px;
  background: #fff7ed;
  color: #b45309;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.6;
  white-space: nowrap;
}
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.settings-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.settings-field-label {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
}
.settings-field-hint {
  font-size: 10.5px;
  line-height: 1.55;
  color: #94a3b8;
}
.settings-input {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 12.5px;
  line-height: 1.5;
  outline: none;
  font-family: inherit;
}
.settings-input:focus {
  border-color: #a5b4fc;
  background: #fff;
}
.settings-toggle-line {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  font-size: 12px;
  line-height: 1.6;
  color: #334155;
  cursor: pointer;
}
.settings-toggle-line input[type='checkbox'] {
  margin-top: 2px;
  flex: 0 0 auto;
  accent-color: #6366f1;
}
.api-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.api-toggle-title {
  font-weight: 600;
}
.api-key-row {
  display: flex;
  align-items: stretch;
  gap: 6px;
}
.api-key-row .settings-input {
  flex: 1 1 auto;
  min-width: 0;
}
.api-key-toggle {
  flex: 0 0 auto;
  padding: 6px 11px;
}
.api-fetch-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.api-fetch-row .settings-field-hint {
  flex: 1 1 150px;
  min-width: 0;
}
.api-range {
  width: 100%;
  accent-color: #6366f1;
}
.api-range-scale {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  line-height: 1.4;
  color: #94a3b8;
  padding: 0 2px;
}
.settings-actions {
  display: flex;
  gap: 7px;
  justify-content: flex-end;
  flex-wrap: wrap;
}
.settings-btn {
  padding: 7px 16px;
  border-radius: 10px;
  border: none;
  background: #6366f1;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.6;
  cursor: pointer;
  font-family: inherit;
}
.settings-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.settings-btn--ghost {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
}
.api-mini-btn {
  margin-left: auto;
  padding: 4px 9px;
  font-size: 10.5px;
}
.api-view-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px 10px;
}
.api-view-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 5px 8px;
  border: 1px solid #eef2f7;
  border-radius: 9px;
  background: #fbfcfe;
}
.api-view-label {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 11.5px;
  color: #334155;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.api-seg {
  flex: 0 0 auto;
  display: inline-flex;
  padding: 2px;
  border-radius: 8px;
  background: #eef2f7;
}
.api-seg-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.5;
  padding: 2px 8px;
  border-radius: 6px;
  cursor: pointer;
}
.api-seg-btn--active {
  background: #fff;
  color: #4f46e5;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}
.api-footnote {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.6;
  color: #94a3b8;
}
</style>
