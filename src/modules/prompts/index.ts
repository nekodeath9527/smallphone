/**
 * 小手机 2 · 提示词模块入口（V1.11.0 精简）
 *
 * V1.9.0 起全插件只有一个注入点：`smallphone2_data`（app/context-inject.ts 直接注入，
 * 内容与「设置 → 上下文注入」预览同源）。本模块只保留：
 * - 首页「提示词」图标页（注入全文只读预览 + 复制，见 View.vue）；
 * - 旧两 key（smallphone / smallphone_apps）注入的启动清理（disposeLegacyPromptInjection）。
 *
 * 旧版 buildPhonePrompt / 自定义覆盖（overrides）/ 旧注入器（inject）已随 V1.11 移除：
 * 它们教的 `@18位编号` 引用格式与新「格式去编号」要求冲突，且运行时从未再被安装。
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

export { clearLegacyPromptInjection as disposeLegacyPromptInjection, LEGACY_PROMPT_KEYS } from '../../platform/extension-prompt';

export default promptsModule;
