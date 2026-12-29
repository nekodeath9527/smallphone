/**
 * 小手机 2 · 酒馆 setExtensionPrompt 平台适配（从 retired 的 modules/prompts/inject.ts 迁出）。
 *
 * V1.9.0 起全插件只有一个注入点：`smallphone2_data`（app/context-inject.ts）。
 * 这里只保留通用的常量与「找酒馆 setExtensionPrompt」的适配，供上下文注入与
 * 旧注入 key 的启动清理共用。
 */
import { getContext } from './tavern';

/** `extension_prompt_types`（SillyTavern public/script.js，未暴露到 getContext，按源码数值内联）。 */
export const EXTENSION_PROMPT_TYPES = {
  NONE: -1,
  IN_PROMPT: 0,
  IN_CHAT: 1,
  BEFORE_PROMPT: 2,
} as const;

/** `extension_prompt_roles`（同上）。 */
export const EXTENSION_PROMPT_ROLES = {
  SYSTEM: 0,
  USER: 1,
  ASSISTANT: 2,
} as const;

/** 酒馆 `setExtensionPrompt` 的最小签名（只声明本插件用到的部分）。 */
export type SetExtensionPromptFn = (
  key: string,
  value: string,
  position: number,
  depth: number,
  scan?: boolean,
  role?: number,
  filter?: (() => boolean | Promise<boolean>) | null,
) => void;

/**
 * 找到酒馆的 setExtensionPrompt：
 * 1. `getContext().setExtensionPrompt`（正常路径，st-context.js 导出了它）
 * 2. 全局 `setExtensionPrompt`（兼容旧环境 / 测试桩）
 * 3. 都没有 -> null（调用方静默降级）
 */
export function resolveSetExtensionPrompt(): SetExtensionPromptFn | null {
  try {
    const context = getContext() as unknown as Record<string, unknown>;
    if (context && typeof context.setExtensionPrompt === 'function') {
      return context.setExtensionPrompt as SetExtensionPromptFn;
    }
  } catch {
    // 酒馆未就绪：继续尝试全局。
  }
  const globalFn = (globalThis as Record<string, unknown>).setExtensionPrompt;
  if (typeof globalFn === 'function') return globalFn as SetExtensionPromptFn;
  return null;
}

/** 旧版注入 key（1.8.x 及更早的 two-key 方案；V1.9.0 退役，启动时清空残留）。 */
export const LEGACY_PROMPT_KEYS = ['smallphone', 'smallphone_apps'] as const;

/**
 * 清空旧注入 key 的残留值（启动时调用一次）。幂等；酒馆 API 不可用时静默跳过。
 */
export function clearLegacyPromptInjection(): void {
  const setPrompt = resolveSetExtensionPrompt();
  if (!setPrompt) return;
  for (const key of LEGACY_PROMPT_KEYS) {
    try {
      setPrompt(key, '', EXTENSION_PROMPT_TYPES.IN_CHAT, 4, false, EXTENSION_PROMPT_ROLES.SYSTEM);
    } catch {
      // 清理失败不影响主流程。
    }
  }
}
