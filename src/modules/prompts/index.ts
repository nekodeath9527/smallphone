/**
 * 小手机 2 · 提示词模块入口
 *
 * 对外契约：
 * - default 导出 PhoneModule（id 'prompts' / title '提示词' / icon '📜' / order 120 / component）
 * - 命名导出 buildPhonePrompt / installPhonePrompt / disposePhonePrompt（UI 与测试共用）
 * - 自定义提示词：readPromptOverrides / writePromptOverrides / clearPromptOverrides
 *   + buildEffectivePrompt（生效全文 = 自定义优先，缺省用自动生成 + 内置附加约束）
 *
 * 副作用策略（已选：**View 的 onMounted 安装**，import 本身无任何副作用）
 * - 本文件与 inject.ts 在 import 时都不读酒馆、不注入、不注册监听，
 *   因此 vitest / node 里 import 本模块完全安全（happy-dom 有 document/window，
 *   若在 import 时按浏览器环境自动安装会污染测试，所以刻意不做）。
 * - 真正的注入由扩展入口 `src/index.ts` 在启动装配时调用 `installPhonePrompt()`，
 *   teardown 时调用 `disposePhonePrompt()`（不打开「提示词」页也生效）。
 * - `View.vue` 的 `onMounted()` 也会再调用一次 `installPhonePrompt()` 作为兜底：
 *   install 内部先拆旧监听再重建，因此幂等，不会叠加。
 */
import type { PhoneModule } from '../types';
import PromptsView from './View.vue';

const promptsModule: PhoneModule = {
  id: 'prompts',
  title: '提示词',
  icon: '📜',
  order: 120,
  component: PromptsView,
};

export { buildPhonePrompt } from './prompt-builder';
export type {
  BuildPhonePromptOptions,
  ReferencableMessage,
} from './prompt-builder';
export {
  DEFAULT_PROMPT_MAX_CHARS,
  DEFAULT_REFERENCE_LIMIT,
  DEFAULT_SUMMARY_CHARS,
  groupDisplayNames,
  contactDisplayNames,
  listReferencableMessages,
  readReferenceLimitFromState,
  readPromptTextsFromState,
  summarizeMessageText,
} from './prompt-builder';
export {
  DEFAULT_TOTAL_PROMPT_MAX_CHARS,
  DEFAULT_NOTE_MAX_CHARS,
  DEFAULT_NOTE_TEXT,
  SECTION_SEPARATOR,
  TRUNCATE_ELLIPSIS,
  buildEffectivePrompt,
  buildInjectedPromptText,
  clampPromptText,
} from './effective-prompt';
export type {
  EffectivePrompt,
  EffectiveSection,
} from './effective-prompt';
export {
  PROMPTS_MODULE_KEY,
  clearPromptOverrides,
  hasPromptOverrides,
  readPromptOverrides,
  readPromptsSlot,
  writePromptOverrides,
} from './overrides';
export type {
  PromptOverrides,
  PromptsModuleState,
} from './overrides';
export {
  PHONE_PROMPT_KEY,
  PHONE_PROMPT_DEPTH,
  PHONE_PROMPT_POSITION,
  PHONE_PROMPT_ROLE,
  disposePhonePrompt,
  installPhonePrompt,
  isPromptInjectionAvailable,
  isPromptInjectionEnabled,
  refreshPhonePrompt,
} from './inject';

export default promptsModule;
