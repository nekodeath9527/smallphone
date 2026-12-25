<script setup lang="ts">
/**
 * 设置 · 绘图配置（对应旧版 V6.19 `ImageGenSettings`）。
 *
 * - 复刻 `phone_novelai_config`：3 种 apiFormat、3 种 promptComposeMode、
 *   NovelAI 全部参数（宽高 / 步数 / CFG / 采样器 / 调度器 / seed / UC / 高级开关 / 参考图）、
 *   OpenAI 兼容与 Gemini 原生表单（比例、分辨率）；恢复默认保留 URL / Key / 模型；
 * - 模型列表：NovelAI 内置；OpenAI / Gemini 可联网刷新（注入 fetch 便于测试），缓存旧键；
 * - 人物提示词：用户 + 联系人，读写 `profile.user.imageGen` / `profile.contacts[i].imageGen`，
 *   保存写回 state 并 `scheduleSave()`；旧 `phone_data` 的 imageGen 只读兜底；
 * - 生成测试图（1.1.0）：底部区块用已保存配置真实调用 `platform/image-gen` 的 `generateImage`
 *   生一张测试图，仅在本页预览，不写 state / 不改配置；主剧情仍由酒馆当前模型生成。
 */
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { generateImage } from '../../../platform/image-gen';
import {
  GEMINI_IMAGE_SIZE_OPTIONS,
  IMAGE_ASPECT_RATIO_OPTIONS,
  NOVELAI_RESOLUTION_GROUPS,
  NOVELAI_SAMPLERS,
  NOVELAI_SCHEDULERS,
  collectReferenceImages,
  fetchImageGenModels,
  getDefaultCharacterImageGen,
  getDefaultImageGenConfig,
  hasImageGenStorageAvailable,
  loadImageGenConfig,
  loadImageGenModels,
  readCharacterImageGen,
  readLegacyImageGenOverrides,
  resetImageGenParameters,
  saveImageGenConfig,
  writeCharacterImageGen,
  type CharacterImageGenEntry,
  type CharacterImageGenOverride,
  type ImageGenApiFormat,
  type ImageGenConfig,
  type ImageGenModelOption,
} from '../image-gen-config';

type NoticeKind = 'success' | 'warn' | 'error';

interface Notice {
  kind: NoticeKind;
  text: string;
}

/* -------------------------------------------------------------------------- */
/* 接口与参数                                                                 */
/* -------------------------------------------------------------------------- */

const draft = reactive<ImageGenConfig>(getDefaultImageGenConfig());
const notice = ref<Notice | null>(null);
const showKey = ref(false);
const modelOptions = ref<ImageGenModelOption[]>([]);
const fetchingModels = ref(false);

const activeProfile = computed(() => draft[draft.apiFormat]);

const noticeClass = computed(() =>
  notice.value
    ? {
        'settings-notice--warn': notice.value.kind === 'warn',
        'settings-notice--error': notice.value.kind === 'error',
      }
    : undefined,
);

const urlPlaceholder = computed(() => {
  switch (draft.apiFormat) {
    case 'openai':
      return '例如：https://api.openai.com';
    case 'gemini':
      return '例如：https://generativelanguage.googleapis.com';
    default:
      return '例如：https://image.novelai.net';
  }
});

const keyHint = computed(() => {
  switch (draft.apiFormat) {
    case 'openai':
      return 'Key 通常以 sk- 开头；需要使用支持 CORS 的 URL（建议代理/镜像）。';
    case 'gemini':
      return 'Google Key 通常以 AIza 开头；需要使用支持 CORS 的 URL（建议代理/镜像）。';
    default:
      return 'Token 通常以 pst- 开头；需要使用支持 CORS 的 URL（建议代理/镜像）。';
  }
});

const fetchHint = computed(() => {
  if (draft.apiFormat === 'novelai') return 'NovelAI 使用内置模型列表，不联网获取。';
  if (draft.apiFormat === 'openai') return '将按当前 URL 规范化请求 /v1/models；只读取模型清单。';
  return '将请求 /v1beta/models 并携带 Key；只读取模型清单。';
});

const modelPlaceholder = computed(() => (draft.apiFormat === 'novelai' ? '请选择模型' : '请输入模型'));

const modelSourceLabel = computed(() => {
  if (draft.apiFormat === 'novelai') return `内置（${modelOptions.value.length} 个）`;
  return modelOptions.value.length > 0
    ? `在线缓存（${modelOptions.value.length} 个）`
    : '未获取（仍可手动输入模型 ID）';
});

const modelDisplayName = computed(() => {
  const id = String(activeProfile.value.model ?? '').trim();
  if (!id) return '';
  return modelOptions.value.find(item => item.id === id)?.name || id;
});

const fidelityLabel = computed(() => {
  const numeric = Number(draft.novelai.characterReferenceFidelity);
  return Number.isFinite(numeric) ? numeric.toFixed(2) : '0.80';
});

const supportsCharacterReference = computed(() => String(draft.novelai.model || '').includes('nai-diffusion-4-5'));

/** 旧版分辨率预设：命中预设显示预设，否则空（自定义）；选择预设同步宽高。 */
const resolutionPreset = computed<string>({
  get: () => {
    const key = `${draft.novelai.width}x${draft.novelai.height}`;
    const matched = NOVELAI_RESOLUTION_GROUPS.some(group =>
      group.items.some(item => `${item.w}x${item.h}` === key),
    );
    return matched ? key : '';
  },
  set: value => {
    const text = String(value ?? '').trim();
    if (!text) return;
    const parts = text.split('x');
    const width = Number(parts[0]);
    const height = Number(parts[1]);
    if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
      draft.novelai.width = width;
      draft.novelai.height = height;
    }
  },
});

watch(
  () => draft.apiFormat,
  (format: ImageGenApiFormat) => {
    modelOptions.value = loadImageGenModels(format);
  },
);

// 旧版行为：参考图相关参数仅 v4.5 模型可用；关闭参考图时 Style Aware 一并关掉。
watch(
  () => draft.novelai.model,
  () => {
    if (!supportsCharacterReference.value && draft.novelai.characterReferenceEnabled) {
      draft.novelai.characterReferenceEnabled = false;
      if (draft.novelai.characterReferenceStyleAware) draft.novelai.characterReferenceStyleAware = false;
    }
  },
);
watch(
  () => draft.novelai.characterReferenceEnabled,
  enabled => {
    if (!enabled && draft.novelai.characterReferenceStyleAware) {
      draft.novelai.characterReferenceStyleAware = false;
    }
  },
);

function setNotice(text: string, kind: NoticeKind = 'success'): void {
  notice.value = { text, kind };
}

async function refreshModels(): Promise<void> {
  if (fetchingModels.value) return;
  fetchingModels.value = true;
  try {
    const format = draft.apiFormat;
    const profile = activeProfile.value;
    const result = await fetchImageGenModels(format, { url: profile.url, key: profile.key });
    if (result.ok) {
      modelOptions.value = result.models;
      const storageOk = hasImageGenStorageAvailable();
      setNotice(
        storageOk ? result.message : `${result.message}（浏览器存储不可用，刷新后需重新获取模型）`,
        'success',
      );
      return;
    }
    const kind: NoticeKind =
      result.error === null || result.error === 'empty' || result.error === 'novelai-offline' ? 'warn' : 'error';
    setNotice(result.message, kind);
  } finally {
    fetchingModels.value = false;
  }
}

function saveConfig(): void {
  const saved = saveImageGenConfig(draft);
  Object.assign(draft, saved);
  if (hasImageGenStorageAvailable()) {
    setNotice('绘图配置已保存（写入本机 phone_novelai_config）。', 'success');
  } else {
    setNotice('浏览器本地存储不可用，绘图配置只在当前页面生效，刷新后会丢失。', 'warn');
  }
}

function resetConfig(): void {
  const next = resetImageGenParameters(draft);
  Object.assign(draft, next);
  setNotice(
    '已恢复默认参数（未保存）——接口格式、提示词组成模式与 URL / Key / 模型已保留，点「保存配置」后写入本机。',
    'success',
  );
}

/* -------------------------------------------------------------------------- */
/* 生成测试图（真实调用 generateImage；只在本页预览，不写任何 state）            */
/* -------------------------------------------------------------------------- */

const testPrompt = ref('');
const generatingTest = ref(false);
const testPreview = ref('');
/** 测试区块独立的 notice；与页首配置 notice 分开，避免互相覆盖。 */
const testNotice = ref<Notice | null>(null);
/** 卸载保护：卸载后不再回写预览 / 提示（生图最长 2 分钟，用户可能已离开页面）。 */
let testGenerateAlive = true;

const testNoticeClass = computed(() =>
  testNotice.value
    ? {
        'settings-notice--warn': testNotice.value.kind === 'warn',
        'settings-notice--error': testNotice.value.kind === 'error',
      }
    : undefined,
);

function setTestNotice(text: string, kind: NoticeKind = 'success'): void {
  testNotice.value = { text, kind };
}

async function generateTestImage(): Promise<void> {
  if (generatingTest.value) return;
  const prompt = testPrompt.value.trim();
  if (prompt === '') {
    setTestNotice('请先填写提示词，再点「生成测试图」。', 'warn');
    return;
  }
  generatingTest.value = true;
  testNotice.value = null;
  try {
    const result = await generateImage(prompt);
    if (!testGenerateAlive) return;
    if (result.ok && result.dataUrl) {
      testPreview.value = result.dataUrl;
      setTestNotice(`已生成测试图（${result.format || '绘图'} 格式）。生图较慢属正常现象。`, 'success');
      return;
    }
    testPreview.value = '';
    setTestNotice(result.error || '生成测试图失败：未知错误，请检查配置后重试。', 'error');
  } catch (error) {
    if (!testGenerateAlive) return;
    testPreview.value = '';
    setTestNotice(`生成测试图失败：${error instanceof Error ? error.message : String(error)}`, 'error');
  } finally {
    generatingTest.value = false;
  }
}

/* -------------------------------------------------------------------------- */
/* 人物提示词（profile.user.imageGen / profile.contacts[i].imageGen）            */
/* -------------------------------------------------------------------------- */

const charEntries = ref<CharacterImageGenEntry[]>([]);
const selectedKey = ref('');
const charDraft = ref<CharacterImageGenOverride>(getDefaultCharacterImageGen());
const referencePick = ref('');
/** 未保存的草稿：切换人物时不丢（旧版也是整份 byName 在内存里编辑，保存才落盘）。 */
const pendingCharDrafts = new Map<string, CharacterImageGenOverride>();

const selectedEntry = computed(() => charEntries.value.find(entry => entry.key === selectedKey.value) ?? null);
const referenceOptions = computed(() => collectReferenceImages(phoneStore.state));

function cloneOverride(source: CharacterImageGenOverride): CharacterImageGenOverride {
  return { ...source };
}

function entryLabel(entry: CharacterImageGenEntry): string {
  if (entry.kind === 'user') return `${entry.name}（用户）`;
  return entry.nickname && entry.nickname !== entry.name ? `${entry.name}（${entry.nickname}）` : entry.name;
}

function initialOf(name: string): string {
  return Array.from(String(name || '').trim())[0] ?? '?';
}

function shortenUrl(url: string): string {
  if (url.startsWith('data:')) return '上传的数据图片';
  const clean = url.replace(/^https?:\/\//, '');
  return clean.length > 54 ? `${clean.slice(0, 24)}…${clean.slice(-24)}` : clean;
}

function selectCharacter(key: string): void {
  if (!key) {
    selectedKey.value = '';
    return;
  }
  if (selectedKey.value && selectedKey.value !== key) {
    pendingCharDrafts.set(selectedKey.value, cloneOverride(charDraft.value));
  }
  selectedKey.value = key;
  const entry = charEntries.value.find(item => item.key === key);
  const source = pendingCharDrafts.get(key) ?? entry?.imageGen ?? getDefaultCharacterImageGen();
  charDraft.value = cloneOverride(source);
}

/** 重新读取人物列表；旧 `phone_data` 的 imageGen 仅作为只读兜底。 */
function refreshCharacters(selectKey?: string): void {
  let entries: CharacterImageGenEntry[] = [];
  try {
    entries = readCharacterImageGen(phoneStore.state, readLegacyImageGenOverrides(phoneStore.character));
  } catch {
    entries = [];
  }
  charEntries.value = entries;
  if (entries.length === 0) {
    selectedKey.value = '';
    pendingCharDrafts.clear();
    charDraft.value = getDefaultCharacterImageGen();
    return;
  }
  const wanted = selectKey ?? selectedKey.value;
  const target = wanted && entries.some(entry => entry.key === wanted) ? wanted : entries[0]!.key;
  selectCharacter(target);
}

function onCharacterPick(event: Event): void {
  selectCharacter((event.target as HTMLSelectElement).value);
}

function saveCharacter(): void {
  if (!phoneStore.state) {
    setNotice('还没有读取到角色卡数据，暂时无法保存人物提示词。', 'warn');
    return;
  }
  const key = selectedKey.value;
  const entry = selectedEntry.value;
  if (!key || !entry) {
    setNotice('请先选择一个人物。', 'warn');
    return;
  }
  const ok = writeCharacterImageGen(phoneStore.state, key, charDraft.value);
  if (!ok) {
    setNotice('保存人物提示词失败：没有找到对应的人物数据，请刷新后重试。', 'error');
    return;
  }
  pendingCharDrafts.delete(key);
  refreshCharacters(key);
  scheduleSave();
  const targetLabel = entry.kind === 'user'
    ? 'profile.user.imageGen'
    : `profile.contacts[${entry.index}].imageGen`;
  setNotice(`已保存「${entry.name}」的人物提示词（写入角色卡 ${targetLabel}）。`, 'success');
}

function resetCharacterDraft(): void {
  if (!selectedKey.value) return;
  pendingCharDrafts.delete(selectedKey.value);
  charDraft.value = getDefaultCharacterImageGen();
  setNotice('已重置当前人物提示词（尚未保存，点「保存人物提示词」后写入角色卡）。', 'success');
}

function clearReferenceImage(): void {
  charDraft.value.referenceImage = '';
  setNotice('已清除参考图 URL（尚未保存）。', 'success');
}

function onReferencePick(event: Event): void {
  const el = event.target as HTMLSelectElement;
  const url = el.value;
  referencePick.value = '';
  el.value = '';
  if (!url) return;
  charDraft.value.referenceImage = url;
  charDraft.value.referenceImageEnabled = true;
  setNotice('已选择参考图并勾选启用（尚未保存）。', 'success');
}

function onReferenceFile(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result) {
        charDraft.value.referenceImage = reader.result;
        charDraft.value.referenceImageEnabled = true;
        setNotice('已读取本地图片为 data URL 并勾选启用（尚未保存）。', 'success');
      }
    };
    reader.onerror = () => setNotice('读取参考图失败，请换一张图片或直接填 URL。', 'error');
    reader.readAsDataURL(file);
  } catch {
    setNotice('读取参考图失败，请换一张图片或直接填 URL。', 'error');
  }
}

onMounted(() => {
  Object.assign(draft, loadImageGenConfig());
  modelOptions.value = loadImageGenModels(draft.apiFormat);
  refreshCharacters();
});

onUnmounted(() => {
  testGenerateAlive = false;
});
</script>

<template>
  <section
    class="settings-section imagegen-page"
    data-sp-test="settings-subpage"
    data-settings-page="imagegen"
  >
    <div
      v-if="notice"
      class="settings-notice"
      :class="noticeClass"
      data-sp-test="settings-notice"
      role="status"
    >
      <span aria-hidden="true">{{ notice.kind === 'success' ? '✅' : '⚠️' }}</span> {{ notice.text }}
    </div>

    <p class="imagegen-note" data-sp-test="imagegen-note">
      这里的配置只保存在本机浏览器（旧键 <code>phone_novelai_config</code>），供后续本机 AI 生成动作读取；
      <strong>主剧情仍由酒馆当前模型生成</strong>。本页只负责保存配置与刷新模型列表，不会发起绘图请求（底部「生成测试图」除外）。
    </p>

    <!-- 提示词组成模式 -->
    <div class="imagegen-card">
      <h3 class="imagegen-card-title">提示词组成模式</h3>
      <label class="settings-field">
        <span class="settings-field-label">提示词组成模式</span>
        <select
          v-model="draft.promptComposeMode"
          class="settings-input"
          data-sp-test="imagegen-compose-mode"
          aria-label="提示词组成模式"
        >
          <option value="none">非绘图</option>
          <option value="tags">标签</option>
          <option value="natural">自然语言</option>
        </select>
        <span class="settings-field-hint">
          切换后会影响 AI 输出的 prompt 结构（格式指导会按模式启用绘图覆盖），并在生图时按该模式组装提示词；不再自动切换预设。
        </span>
      </label>
    </div>

    <!-- 接口与密钥 -->
    <div class="imagegen-card">
      <h3 class="imagegen-card-title">接口与密钥</h3>
      <label class="settings-field">
        <span class="settings-field-label">API 格式</span>
        <select
          v-model="draft.apiFormat"
          class="settings-input"
          data-sp-test="imagegen-format"
          aria-label="绘图 API 格式"
        >
          <option value="novelai">NovelAI</option>
          <option value="openai">OpenAI（兼容）</option>
          <option value="gemini">Gemini（原生）</option>
        </select>
        <span class="settings-field-hint">三种格式各自保存一份 URL / Key / 模型；切换格式不会丢另一份配置。</span>
      </label>

      <label class="settings-field">
        <span class="settings-field-label">API URL</span>
        <input
          v-model.trim="activeProfile.url"
          class="settings-input"
          type="text"
          :placeholder="urlPlaceholder"
          data-sp-test="imagegen-url-primary"
          aria-label="绘图 API URL"
          autocomplete="off"
          spellcheck="false"
        />
      </label>

      <label class="settings-field">
        <span class="settings-field-label">API Key</span>
        <div class="imagegen-key-row">
          <input
            v-model="activeProfile.key"
            class="settings-input"
            :type="showKey ? 'text' : 'password'"
            placeholder="请输入 API Key"
            data-sp-test="imagegen-key-primary"
            aria-label="绘图 API Key"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            type="button"
            class="settings-btn settings-btn--ghost imagegen-key-toggle"
            data-sp-test="imagegen-key-toggle"
            :aria-label="showKey ? '隐藏绘图 API Key' : '显示绘图 API Key'"
            @click="showKey = !showKey"
          >
            {{ showKey ? '隐藏' : '显示' }}
          </button>
        </div>
        <span class="settings-field-hint">{{ keyHint }}</span>
      </label>
    </div>

    <!-- 模型与参数 -->
    <div class="imagegen-card">
      <h3 class="imagegen-card-title">模型与参数</h3>

      <label class="settings-field">
        <span class="settings-field-label">模型</span>
        <input
          v-model="activeProfile.model"
          class="settings-input"
          type="text"
          list="imagegen-models"
          :placeholder="modelPlaceholder"
          data-sp-test="imagegen-model-primary"
          aria-label="绘图模型"
          autocomplete="off"
          spellcheck="false"
        />
        <datalist id="imagegen-models">
          <option v-for="model in modelOptions" :key="model.id" :value="model.id">{{ model.name }}</option>
        </datalist>
        <span class="settings-field-hint">
          模型列表来源：{{ modelSourceLabel }}<template v-if="modelDisplayName"> · 当前：{{ modelDisplayName }}</template>
        </span>
      </label>

      <div class="imagegen-fetch-row">
        <button
          type="button"
          class="settings-btn settings-btn--ghost"
          :disabled="fetchingModels"
          data-sp-test="imagegen-fetch-models"
          @click="refreshModels"
        >
          {{ fetchingModels ? '正在刷新模型…' : '刷新模型列表' }}
        </button>
        <span class="settings-field-hint">{{ fetchHint }}</span>
      </div>

      <!-- OpenAI 兼容 -->
      <template v-if="draft.apiFormat === 'openai'">
        <label class="settings-field">
          <span class="settings-field-label">图片比例（可选）</span>
          <select
            v-model="draft.openai.aspectRatio"
            class="settings-input"
            data-sp-test="imagegen-aspect-ratio"
            aria-label="OpenAI 图片比例"
          >
            <option v-for="ratio in IMAGE_ASPECT_RATIO_OPTIONS" :key="ratio" :value="ratio">
              {{ ratio === 'auto' ? '自适应（不传）' : ratio }}
            </option>
          </select>
          <span class="settings-field-hint">
            OpenAI 兼容格式不支持直接设置宽高；选择“自适应（不传）”则请求体不包含该参数。
          </span>
        </label>
      </template>

      <!-- Gemini 原生 -->
      <template v-else-if="draft.apiFormat === 'gemini'">
        <label class="settings-field">
          <span class="settings-field-label">图片比例（可选）</span>
          <select
            v-model="draft.gemini.aspectRatio"
            class="settings-input"
            data-sp-test="imagegen-aspect-ratio"
            aria-label="Gemini 图片比例"
          >
            <option v-for="ratio in IMAGE_ASPECT_RATIO_OPTIONS" :key="ratio" :value="ratio">
              {{ ratio === 'auto' ? '自适应（不传）' : ratio }}
            </option>
          </select>
          <span class="settings-field-hint">
            Gemini 原生格式不支持直接设置宽高；选择“自适应（不传）”则请求体不包含该参数。
          </span>
        </label>
        <label class="settings-field">
          <span class="settings-field-label">Gemini Image Size</span>
          <select
            v-model="draft.gemini.imageSize"
            class="settings-input"
            data-sp-test="imagegen-image-size"
            aria-label="Gemini Image Size"
          >
            <option v-for="size in GEMINI_IMAGE_SIZE_OPTIONS" :key="size" :value="size">
              {{ size === 'auto' ? '自适应（不传）' : size }}
            </option>
          </select>
          <span class="settings-field-hint">
            对应 <code>generationConfig.imageConfig.imageSize</code>；选择“自适应（不传）”则请求体不包含该参数。
          </span>
        </label>
      </template>

      <!-- NovelAI -->
      <template v-else>
        <label class="settings-field">
          <span class="settings-field-label">分辨率预设</span>
          <select
            v-model="resolutionPreset"
            class="settings-input"
            data-sp-test="imagegen-resolution"
            aria-label="分辨率预设"
          >
            <option value="">自定义（手动填写宽高）</option>
            <optgroup v-for="group in NOVELAI_RESOLUTION_GROUPS" :key="group.id" :label="group.label">
              <option v-for="item in group.items" :key="item.w + 'x' + item.h" :value="item.w + 'x' + item.h">
                {{ item.label }}
              </option>
            </optgroup>
          </select>
          <span class="settings-field-hint">宽高需为 64 的倍数（64–4096）；保存时会自动对齐。</span>
        </label>

        <div class="imagegen-grid-2">
          <label class="settings-field">
            <span class="settings-field-label">Width（宽度）</span>
            <input
              v-model.number="draft.novelai.width"
              class="settings-input"
              type="number"
              min="64"
              max="4096"
              step="64"
              data-sp-test="imagegen-width"
              aria-label="Width 宽度"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">Height（高度）</span>
            <input
              v-model.number="draft.novelai.height"
              class="settings-input"
              type="number"
              min="64"
              max="4096"
              step="64"
              data-sp-test="imagegen-height"
              aria-label="Height 高度"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">Steps（步数）</span>
            <input
              v-model.number="draft.novelai.steps"
              class="settings-input"
              type="number"
              min="1"
              max="60"
              step="1"
              data-sp-test="imagegen-steps"
              aria-label="Steps 步数"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">CFG</span>
            <input
              v-model.number="draft.novelai.cfg"
              class="settings-input"
              type="number"
              min="0"
              max="30"
              step="0.1"
              data-sp-test="imagegen-cfg"
              aria-label="CFG"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">Sampler（采样器）</span>
            <select
              v-model="draft.novelai.sampler"
              class="settings-input"
              data-sp-test="imagegen-sampler"
              aria-label="Sampler 采样器"
            >
              <option v-for="sampler in NOVELAI_SAMPLERS" :key="sampler.id" :value="sampler.id">
                {{ sampler.name }}
              </option>
            </select>
          </label>
          <label class="settings-field">
            <span class="settings-field-label">Scheduler（调度器）</span>
            <select
              v-model="draft.novelai.scheduler"
              class="settings-input"
              data-sp-test="imagegen-scheduler"
              aria-label="Scheduler 调度器"
            >
              <option v-for="scheduler in NOVELAI_SCHEDULERS" :key="scheduler.id" :value="scheduler.id">
                {{ scheduler.name }}
              </option>
            </select>
          </label>
          <label class="settings-field">
            <span class="settings-field-label">Seed（种子）</span>
            <input
              v-model.number="draft.novelai.seed"
              class="settings-input"
              type="number"
              step="1"
              placeholder="-1 表示随机"
              data-sp-test="imagegen-seed"
              aria-label="Seed 种子"
            />
          </label>
        </div>
        <span class="settings-field-hint">Seed：-1 表示随机；固定 seed 可复现。</span>
      </template>

      <div class="imagegen-divider"><span>提示词</span></div>

      <label class="settings-field">
        <span class="settings-field-label">Prompt Prefix（提示词前缀）</span>
        <textarea
          v-model="activeProfile.promptPrefix"
          class="settings-input settings-textarea"
          rows="2"
          placeholder="会自动加在 prompt 前面"
          data-sp-test="imagegen-prefix"
          aria-label="Prompt Prefix 提示词前缀"
        ></textarea>
      </label>

      <label class="settings-field">
        <span class="settings-field-label">Prompt Suffix（提示词后缀）</span>
        <textarea
          v-model="activeProfile.promptSuffix"
          class="settings-input settings-textarea"
          rows="2"
          placeholder="会自动加在 prompt 后面"
          data-sp-test="imagegen-suffix"
          aria-label="Prompt Suffix 提示词后缀"
        ></textarea>
      </label>

      <label v-if="draft.apiFormat === 'novelai'" class="settings-field">
        <span class="settings-field-label">Negative Prompt（负面提示词）</span>
        <textarea
          v-model="draft.novelai.negativePrompt"
          class="settings-input settings-textarea"
          rows="3"
          placeholder="负面提示词（negative prompt）"
          data-sp-test="imagegen-negative"
          aria-label="Negative Prompt 负面提示词"
        ></textarea>
      </label>

      <!-- NovelAI 高级参数 -->
      <template v-if="draft.apiFormat === 'novelai'">
        <div class="imagegen-divider"><span>高级</span></div>

        <label class="settings-toggle-line">
          <input v-model="draft.novelai.qualityToggle" type="checkbox" data-sp-test="imagegen-quality-toggle" />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">Quality Toggle（质量开关）</span>
            <span class="settings-field-hint">打开时会启用模型默认的质量开关</span>
          </span>
        </label>
        <label class="settings-toggle-line">
          <input v-model="draft.novelai.autoSmea" type="checkbox" data-sp-test="imagegen-auto-smea" />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">Auto SMEA</span>
            <span class="settings-field-hint">自动 SMEA（效果更锐但更慢）</span>
          </span>
        </label>
        <label class="settings-toggle-line">
          <input v-model="draft.novelai.decrisper" type="checkbox" data-sp-test="imagegen-decrisper" />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">Decrisper（动态阈值）</span>
            <span class="settings-field-hint">减少高对比度区域的过曝</span>
          </span>
        </label>
        <label class="settings-toggle-line">
          <input v-model="draft.novelai.sm" type="checkbox" data-sp-test="imagegen-sm" />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">SMEA（采样增强）</span>
            <span class="settings-field-hint">提升细节但更慢</span>
          </span>
        </label>
        <label class="settings-toggle-line">
          <input v-model="draft.novelai.smDyn" type="checkbox" data-sp-test="imagegen-sm-dyn" />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">SMEA Dyn（动态采样）</span>
            <span class="settings-field-hint">动态调整采样强度</span>
          </span>
        </label>
        <label class="settings-toggle-line">
          <input v-model="draft.novelai.varietyBoost" type="checkbox" data-sp-test="imagegen-variety-boost" />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">Variety Boost（多样性增强）</span>
            <span class="settings-field-hint">增加生成结果的多样性</span>
          </span>
        </label>

        <label class="settings-toggle-line">
          <input
            v-model="draft.novelai.characterReferenceEnabled"
            type="checkbox"
            :disabled="!supportsCharacterReference"
            data-sp-test="imagegen-character-reference-enabled"
          />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">角色参考图（Character Reference）</span>
            <span class="settings-field-hint">
              仅 v4.5 模型可用；需在下方「人物提示词」中为角色开启参考图并填入图片才会生效。
            </span>
          </span>
        </label>
        <label class="settings-toggle-line">
          <input
            v-model="draft.novelai.characterReferenceStyleAware"
            type="checkbox"
            :disabled="!supportsCharacterReference || !draft.novelai.characterReferenceEnabled"
            data-sp-test="imagegen-character-reference-style-aware"
          />
          <span class="imagegen-toggle-text">
            <span class="imagegen-toggle-title">Style Aware（风格感知）</span>
            <span class="settings-field-hint">开启后参考图会同时影响角色外观和画风</span>
          </span>
        </label>

        <div class="settings-field">
          <div class="imagegen-label-row">
            <span class="settings-field-label">Fidelity（参考强度）</span>
            <span class="imagegen-value">{{ fidelityLabel }}</span>
          </div>
          <input
            v-model.number="draft.novelai.characterReferenceFidelity"
            class="imagegen-range"
            type="range"
            min="0"
            max="1"
            step="0.01"
            :disabled="!supportsCharacterReference || !draft.novelai.characterReferenceEnabled"
            data-sp-test="imagegen-character-reference-fidelity"
            aria-label="Fidelity 参考强度"
          />
        </div>

        <div class="imagegen-grid-2">
          <label class="settings-field">
            <span class="settings-field-label">UC Preset（负面预设）</span>
            <select
              v-model.number="draft.novelai.ucPreset"
              class="settings-input"
              data-sp-test="imagegen-uc-preset"
              aria-label="UC Preset 负面预设"
            >
              <option :value="0">0</option>
              <option :value="1">1</option>
              <option :value="2">2</option>
              <option :value="3">3</option>
            </select>
          </label>
          <label class="settings-field">
            <span class="settings-field-label">CFG Rescale（CFG 缩放）</span>
            <input
              v-model.number="draft.novelai.cfgRescale"
              class="settings-input"
              type="number"
              min="0"
              max="1"
              step="0.01"
              data-sp-test="imagegen-cfg-rescale"
              aria-label="CFG Rescale"
            />
          </label>
        </div>
      </template>

      <div class="settings-actions">
        <button
          type="button"
          class="settings-btn settings-btn--ghost"
          data-sp-test="imagegen-reset"
          @click="resetConfig"
        >
          恢复默认参数（保留 URL/Key）
        </button>
        <button type="button" class="settings-btn" data-sp-test="imagegen-save" @click="saveConfig">
          保存配置
        </button>
      </div>
      <p class="settings-field-hint">
        恢复默认会保留接口格式、提示词组成模式与各接口的 URL / Key / 模型；恢复后需点「保存配置」才会写入本机。
      </p>
    </div>

    <!-- 人物提示词 -->
    <div class="imagegen-card">
      <h3 class="imagegen-card-title">人物提示词</h3>
      <p class="settings-field-hint">
        为「用户」或联系人保存外观覆盖与参考图；写入角色卡 <code>profile.user.imageGen</code> /
        <code>profile.contacts[i].imageGen</code>。启用「替换外观」后会使用这里保存的外观，忽略 AI 生成的描述。
      </p>

      <p v-if="charEntries.length === 0" class="settings-empty-line" data-sp-test="imagegen-char-empty">
        还没有读取到角色卡里的人物数据（profile.user / profile.contacts 为空）。请先打开一张角色卡再回来设置。
      </p>

      <template v-else>
        <label class="settings-field">
          <span class="settings-field-label">选择人物（{{ charEntries.length }} 个）</span>
          <select
            class="settings-input"
            :value="selectedKey"
            data-sp-test="imagegen-char-select"
            aria-label="选择人物"
            @change="onCharacterPick"
          >
            <option v-for="entry in charEntries" :key="entry.key" :value="entry.key">
              {{ entryLabel(entry) }}
            </option>
          </select>
          <span class="settings-field-hint">
            来源：profile.user + profile.contacts（用户排第一）；旧版 phone_data 里的 imageGen 在尚未保存过时只读兜底。
          </span>
        </label>

        <div v-if="selectedEntry" class="imagegen-char-card">
          <div class="imagegen-char-head">
            <span class="imagegen-char-avatar" aria-hidden="true">
              <img
                v-if="selectedEntry.avatar"
                :src="selectedEntry.avatar"
                alt=""
                loading="lazy"
                draggable="false"
              />
              <template v-else>{{ initialOf(selectedEntry.name) }}</template>
            </span>
            <span class="imagegen-char-meta">
              <span class="imagegen-char-name">{{ entryLabel(selectedEntry) }}</span>
              <span class="imagegen-char-sub">
                {{ selectedEntry.kind === 'user' ? 'profile.user.imageGen' : 'profile.contacts[' + selectedEntry.index + '].imageGen' }}
              </span>
            </span>
            <span class="imagegen-char-badges">
              <span v-if="charDraft.traitsOverrideEnabled" class="imagegen-badge">已启用外观替换</span>
              <span
                v-if="charDraft.referenceImageEnabled && charDraft.referenceImage"
                class="imagegen-badge imagegen-badge--ref"
              >
                已启用参考图
              </span>
            </span>
          </div>

          <label class="settings-toggle-line">
            <input
              v-model="charDraft.traitsOverrideEnabled"
              type="checkbox"
              data-sp-test="imagegen-char-traits-enabled"
              aria-label="替换外观"
            />
            <span class="imagegen-toggle-text">
              <span class="imagegen-toggle-title">替换外观</span>
              <span class="settings-field-hint">启用后将使用这里保存的外观，忽略 AI 生成的描述</span>
            </span>
          </label>

          <label class="settings-field">
            <span class="settings-field-label">标签外观（用于标签模式）</span>
            <textarea
              v-model="charDraft.traitsTags"
              class="settings-input settings-textarea"
              rows="3"
              placeholder="逗号分隔或换行，例如：long hair, black hair, blue eyes"
              data-sp-test="imagegen-char-traits-tags"
              aria-label="标签外观"
            ></textarea>
          </label>

          <label class="settings-field">
            <span class="settings-field-label">自然语言外观（用于自然语言模式）</span>
            <textarea
              v-model="charDraft.traitsNatural"
              class="settings-input settings-textarea"
              rows="3"
              placeholder="例如：黑色长发、齐刘海、蓝色眼睛，成年精灵少女"
              data-sp-test="imagegen-char-traits-natural"
              aria-label="自然语言外观"
            ></textarea>
          </label>

          <label class="settings-toggle-line">
            <input
              v-model="charDraft.referenceImageEnabled"
              type="checkbox"
              data-sp-test="imagegen-char-ref-enabled"
              aria-label="启用角色参考图"
            />
            <span class="imagegen-toggle-text">
              <span class="imagegen-toggle-title">角色参考图</span>
              <span class="settings-field-hint">
                启用后，后续本机生图会把参考图一并发送（不同 API 方式不同）；当前页面只保存配置。
              </span>
            </span>
          </label>

          <label class="settings-field">
            <span class="settings-field-label">参考图 URL</span>
            <input
              v-model.trim="charDraft.referenceImage"
              class="settings-input"
              type="text"
              placeholder="https://… 或 data:image/…"
              data-sp-test="imagegen-char-ref-url"
              aria-label="参考图 URL"
              autocomplete="off"
              spellcheck="false"
            />
            <span class="settings-field-hint">
              可直接粘贴图片 URL；也可从角色卡头像 / 背景库选择，或上传本地图片转成 data URL。
            </span>
          </label>

          <div class="imagegen-ref-row">
            <select
              class="settings-input"
              :value="referencePick"
              data-sp-test="imagegen-char-ref-pick"
              aria-label="从头像或背景库选择参考图"
              @change="onReferencePick"
            >
              <option value="">从头像 / 背景库选择…</option>
              <option v-for="url in referenceOptions" :key="url" :value="url">{{ shortenUrl(url) }}</option>
            </select>
            <label class="settings-btn settings-btn--ghost imagegen-file-btn">
              上传本地图片
              <input
                type="file"
                accept="image/*"
                data-sp-test="imagegen-char-ref-file"
                aria-label="上传本地参考图"
                @change="onReferenceFile"
              />
            </label>
            <button
              type="button"
              class="settings-btn settings-btn--ghost"
              :disabled="!charDraft.referenceImage"
              data-sp-test="imagegen-char-ref-clear"
              @click="clearReferenceImage"
            >
              清除
            </button>
          </div>
          <p v-if="referenceOptions.length === 0" class="settings-field-hint">
            角色卡里还没有头像 / 背景图可选；填 URL 或上传图片即可。
          </p>

          <div v-if="charDraft.referenceImage" class="imagegen-ref-preview">
            <img :src="charDraft.referenceImage" alt="参考图预览" loading="lazy" />
          </div>

          <div class="settings-actions">
            <button
              type="button"
              class="settings-btn settings-btn--ghost"
              data-sp-test="imagegen-char-reset"
              @click="resetCharacterDraft"
            >
              重置当前人物
            </button>
            <button type="button" class="settings-btn" data-sp-test="imagegen-char-save" @click="saveCharacter">
              保存人物提示词
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- 生成测试图（1.1.0）：真实调用绘图 API，仅本页预览，不写任何 state -->
    <div class="imagegen-card" data-sp-test="imagegen-test-card">
      <h3 class="imagegen-card-title">生成测试图</h3>
      <p class="settings-field-hint">
        用上面保存的绘图配置真实生成一张图，验证 URL / Key / 模型是否可用；图片只在本页预览，不写入任何数据。
      </p>
      <label class="settings-field">
        <span class="settings-field-label">测试提示词</span>
        <textarea
          v-model="testPrompt"
          class="settings-input settings-textarea"
          rows="2"
          placeholder="例如：a cozy cafe interior, warm lighting"
          data-sp-test="imagegen-test-prompt"
          aria-label="测试提示词"
        ></textarea>
      </label>
      <div class="imagegen-fetch-row">
        <button
          type="button"
          class="settings-btn"
          :disabled="generatingTest"
          data-sp-test="imagegen-test-generate"
          @click="generateTestImage"
        >
          {{ generatingTest ? '生成中…（最长 2 分钟）' : '生成测试图' }}
        </button>
        <span class="settings-field-hint">生图通常需要几十秒；失败时检查地址、密钥、模型与 CORS。</span>
      </div>

      <div
        v-if="testNotice"
        class="settings-notice"
        :class="testNoticeClass"
        data-sp-test="imagegen-test-notice"
        role="status"
      >
        <span aria-hidden="true">{{ testNotice.kind === 'success' ? '✅' : '⚠️' }}</span> {{ testNotice.text }}
      </div>

      <div v-if="testPreview" class="imagegen-test-preview">
        <img :src="testPreview" alt="生成的测试图" data-sp-test="imagegen-test-preview" />
      </div>
    </div>

    <p class="imagegen-footnote">
      配置与人物提示词分别写入本机 localStorage 旧键 <code>phone_novelai_config</code> 与当前角色卡；
      刷新后仍在。主剧情仍由酒馆当前模型生成。
    </p>
  </section>
</template>

<style scoped>
.imagegen-page {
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
.imagegen-note {
  margin: 0;
  padding: 9px 11px;
  border-radius: 11px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  font-size: 11px;
  line-height: 1.6;
  color: #9a3412;
}
.imagegen-note code,
.imagegen-footnote code,
.imagegen-card code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(148, 163, 184, 0.16);
}
.imagegen-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 11px 12px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #e6eaf3;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
}
.imagegen-card-title {
  margin: 0;
  font-size: 12.5px;
  font-weight: 700;
  color: #334155;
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
  min-width: 0;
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
.settings-textarea {
  resize: vertical;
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
.settings-toggle-line input[type='checkbox']:disabled {
  cursor: not-allowed;
}
.imagegen-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.imagegen-toggle-title {
  font-weight: 600;
}
.imagegen-key-row {
  display: flex;
  align-items: stretch;
  gap: 6px;
}
.imagegen-key-row .settings-input {
  flex: 1 1 auto;
  min-width: 0;
}
.imagegen-key-toggle {
  flex: 0 0 auto;
  padding: 6px 11px;
}
.imagegen-fetch-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.imagegen-fetch-row .settings-field-hint {
  flex: 1 1 150px;
  min-width: 0;
}
.imagegen-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 10px;
}
.imagegen-divider {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 2px 0 0;
  font-size: 10.5px;
  font-weight: 700;
  color: #94a3b8;
}
.imagegen-divider::before,
.imagegen-divider::after {
  content: '';
  height: 1px;
  flex: 1 1 auto;
  background: #eef2f7;
}
.imagegen-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.imagegen-value {
  font-size: 11px;
  font-weight: 700;
  color: #6366f1;
}
.imagegen-range {
  width: 100%;
  accent-color: #6366f1;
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
.imagegen-char-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  border: 1px solid #eef2f7;
  border-radius: 12px;
  background: #fbfcfe;
}
.imagegen-char-head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.imagegen-char-avatar {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: #e0e7ff;
  color: #4f46e5;
  font-size: 13px;
  font-weight: 700;
}
.imagegen-char-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.imagegen-char-meta {
  flex: 1 1 110px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.imagegen-char-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #334155;
  overflow-wrap: anywhere;
}
.imagegen-char-sub {
  font-size: 10px;
  color: #94a3b8;
  overflow-wrap: anywhere;
}
.imagegen-char-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.imagegen-badge {
  padding: 1px 6px;
  border-radius: 999px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1.6;
  white-space: nowrap;
}
.imagegen-badge--ref {
  background: #ecfdf5;
  color: #047857;
}
.imagegen-ref-row {
  display: flex;
  align-items: stretch;
  gap: 6px;
  flex-wrap: wrap;
}
.imagegen-ref-row select {
  flex: 1 1 160px;
  min-width: 0;
}
.imagegen-ref-row .settings-btn {
  flex: 0 0 auto;
  padding: 6px 10px;
  font-size: 11px;
}
.imagegen-file-btn {
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
}
.imagegen-file-btn input[type='file'] {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
}
.imagegen-ref-preview {
  display: flex;
  justify-content: flex-start;
}
.imagegen-ref-preview img {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f1f5f9;
}
.imagegen-test-preview {
  display: flex;
  justify-content: flex-start;
}
.imagegen-test-preview img {
  max-width: 240px;
  max-height: 240px;
  object-fit: contain;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f1f5f9;
}
.settings-empty-line {
  margin: 0;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  font-size: 11px;
  line-height: 1.6;
  color: #64748b;
}
.imagegen-footnote {
  margin: 0;
  font-size: 10.5px;
  line-height: 1.6;
  color: #94a3b8;
}
</style>
