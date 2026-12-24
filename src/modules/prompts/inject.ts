/**
 * 小手机 2 · 提示词注入（酒馆 setExtensionPrompt）
 *
 * 只用 SillyTavern 原生 `getContext().setExtensionPrompt`，不依赖
 * JS-Slash-Runner / TavernHelper。
 *
 * ── 参数选择依据（已核对真实源码 `public/script.js`）────────────────────────
 * 1) 常量（script.js 约 483–499 行）：
 *      extension_prompt_types = { NONE: -1, IN_PROMPT: 0, IN_CHAT: 1, BEFORE_PROMPT: 2 }
 *      extension_prompt_roles = { SYSTEM: 0, USER: 1, ASSISTANT: 2 }
 *    这两个常量对象没有暴露到 `getContext()` / `window`（st-context.js 只导出了
 *    `extensionPrompts`），所以这里按源码数值直接内联。
 * 2) `setExtensionPrompt(key, value, position, depth, scan = false, role = SYSTEM, filter = null)`
 *    （script.js 约 8866 行）。注意函数签名里的形参顺序是 key, value, position, depth, scan, role, filter。
 * 3) 位置选择：**IN_CHAT (1)，depth = 4，role = SYSTEM (0)，scan = false**。
 *    - 选 IN_CHAT 而不是 IN_PROMPT(0)/BEFORE_PROMPT(2)：doChatInject()（script.js 约 5573 行）
 *      会把 IN_CHAT 提示词按 depth 插进发出去的 messages 数组末尾附近，因此「手机消息写法 +
 *      最新可引用编号」这些对本次回复影响最大的内容，能获得更靠后的强提示权重；
 *      IN_PROMPT/BEFORE_PROMPT 只在故事字符串附近，离当前回复更远。
 *    - depth = 4：既贴近结尾，又刻意不占用最后几条聊天消息（depth 0 会被 isContinue 挪到 1，
 *      并且会紧贴最后一条消息插入，容易干扰「当前该回复哪句」），4 是常见的深度备注档位。
 *    - role = SYSTEM：注入的是一个「旁白/系统说明」消息（doChatInject 里 isNarrator = role === SYSTEM），
 *      不会被当成 user 或角色说出来的话；用 USER/ASSISTANT 会让模型误以为这是我/角色发言。
 *    - scan = false：不让世界书扫描这段文本，避免编号列表里的数字/网名误触发关键词条目。
 * ───────────────────────────────────────────────────────────────────────────
 *
 * 刷新时机：
 * - 模块启用/禁用（`settings.enabledModules.prompts` 变化）
 * - 新消息入库（records 长度 / 末条编号变化）
 * - 用户编辑 / 恢复默认自定义提示词（`modules.prompts.{mainText,noteText}` 变化）
 * - 切卡 / 切聊天（CHAT_CHANGED -> store 重载状态 -> 状态变化）
 * 前两者由 getPromptSignature 的 Vue `watch` 覆盖；另外额外订阅酒馆事件作为兜底
 * （事件源不可用时静默跳过）。
 *
 * 注入内容：**优先用户自定义**（`modules.prompts.mainText` / `noteText`），没编辑则用
 * `buildPhonePrompt` 自动生成 + 内置 `DEFAULT_NOTE_TEXT`；两条各自受长度上限约束，
 * 超限按上限截断（见 effective-prompt.ts），不会静默爆上下文。
 *
 * 失败一律静默降级：酒馆没有 setExtensionPrompt 时不抛错，只 console.warn 一次。
 */
import { watch, type WatchStopHandle } from 'vue';
import { phoneStore } from '../../app/store';
import {
  getContext,
  isTavernAvailable,
  onTavernEvent,
  type TavernUnsubscribe,
} from '../../platform/tavern';
import {
  getPromptSignature,
  readReferenceLimitFromState,
  type BuildPhonePromptOptions,
} from './prompt-builder';
import { buildEffectivePrompt, buildInjectedPromptText } from './effective-prompt';

/** 固定的注入 key。全插件只用一个，方便整体刷新 / 清空。 */
export const PHONE_PROMPT_KEY = 'smallphone';

/** `extension_prompt_types`（public/script.js）。 */
export const EXTENSION_PROMPT_TYPES = {
  NONE: -1,
  IN_PROMPT: 0,
  IN_CHAT: 1,
  BEFORE_PROMPT: 2,
} as const;

/** `extension_prompt_roles`（public/script.js）。 */
export const EXTENSION_PROMPT_ROLES = {
  SYSTEM: 0,
  USER: 1,
  ASSISTANT: 2,
} as const;

/** 本模块使用的注入位置：in-chat、depth 4、system 角色。理由见文件头注释。 */
export const PHONE_PROMPT_POSITION = EXTENSION_PROMPT_TYPES.IN_CHAT;
export const PHONE_PROMPT_DEPTH = 4;
export const PHONE_PROMPT_ROLE = EXTENSION_PROMPT_ROLES.SYSTEM;
/** 是否让世界书扫描这段注入文本。 */
export const PHONE_PROMPT_SCAN = false;

export interface InstallPhonePromptOptions extends BuildPhonePromptOptions {
  /** 覆盖注入 key（默认 PHONE_PROMPT_KEY；一般不需要改）。 */
  key?: string;
}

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
 * 提示词模块自身可持久化的 state：见 overrides.ts 的 `PromptsModuleState`
 * （`referenceLimit` / `mainText` / `noteText` / `updatedAt`）。这里保留 re-export 兼容旧引用。
 */
export type { PromptsModuleState } from './overrides';

/** 是否要把提示词注入酒馆：`settings.enabledModules.prompts !== false`。 */
export function isPromptInjectionEnabled(): boolean {
  const enabled = phoneStore.state?.settings?.enabledModules?.prompts;
  return enabled !== false;
}

/** 当前角色卡里配置的可引用条数（容错；无效则返回 undefined，调用方回退默认 20）。 */
export function readReferenceLimit(): number | undefined {
  return readReferenceLimitFromState(phoneStore.state);
}

let warnedMissingApi = false;

/**
 * 找到酒馆的 setExtensionPrompt：
 * 1. `getContext().setExtensionPrompt`（正常路径，st-context.js 导出了它）
 * 2. 全局 `setExtensionPrompt`（兼容旧环境 / 测试桩）
 * 3. 都没有 -> null（调用方静默降级）
 */
export function resolveSetExtensionPrompt(): SetExtensionPromptFn | null {
  try {
    const context = getContext() as unknown as Record<string, unknown>;
    if (typeof context.setExtensionPrompt === 'function') {
      return context.setExtensionPrompt as SetExtensionPromptFn;
    }
  } catch {
    // 酒馆未就绪：继续尝试全局。
  }
  const globalFn = (globalThis as Record<string, unknown>).setExtensionPrompt;
  if (typeof globalFn === 'function') return globalFn as SetExtensionPromptFn;
  return null;
}

/** 酒馆是否提供了 setExtensionPrompt（只检查，不抛错，不告警）。 */
export function isPromptInjectionAvailable(): boolean {
  return resolveSetExtensionPrompt() !== null;
}

/** 最近一次真正写进酒馆的文本（用于避免重复写入和判断是否需要清空）。 */
let lastInjected = '';
let activeKey = PHONE_PROMPT_KEY;

/** 按当前状态重新计算并写入酒馆；返回是否真的调用了 setExtensionPrompt。 */
function applyPrompt(
  setPrompt: SetExtensionPromptFn,
  key: string,
  options: BuildPhonePromptOptions,
): boolean {
  const enabled = isPromptInjectionEnabled();
  // 可引用条数：安装时显式传入优先；否则每次刷新都重新读角色卡配置（切卡后也能跟上）。
  const effective: BuildPhonePromptOptions = {
    ...options,
    referenceLimit: options.referenceLimit ?? readReferenceLimit(),
  };
  const next = enabled ? buildInjectedPromptText(phoneStore.state, effective) : '';

  // 关闭时：只有此前确实注入过才清空，避免无意义的空写入。
  if (next === '') {
    if (lastInjected === '') return false;
    setPrompt(key, '', PHONE_PROMPT_POSITION, PHONE_PROMPT_DEPTH, PHONE_PROMPT_SCAN, PHONE_PROMPT_ROLE);
    lastInjected = '';
    return true;
  }

  if (next === lastInjected) return false;
  setPrompt(key, next, PHONE_PROMPT_POSITION, PHONE_PROMPT_DEPTH, PHONE_PROMPT_SCAN, PHONE_PROMPT_ROLE);
  lastInjected = next;
  return true;
}

let stopWatch: WatchStopHandle | null = null;
let eventUnsubscribers: TavernUnsubscribe[] = [];
let installedOptions: BuildPhonePromptOptions = {};

/**
 * 安装提示词注入：立即注入一次，并在状态变化时刷新。
 *
 * - 幂等：重复调用不会叠加监听，只会刷新已安装实例的选项并重新注入。
 * - 酒馆没有 setExtensionPrompt 时静默降级（只 warn 一次），返回可安全调用的清理函数。
 * - 关闭 `settings.enabledModules.prompts` 时自动清空注入值。
 *
 * @returns 幂等的卸载函数（等价于 disposePhonePrompt）。
 */
export function installPhonePrompt(options: InstallPhonePromptOptions = {}): () => void {
  const key = typeof options.key === 'string' && options.key !== '' ? options.key : PHONE_PROMPT_KEY;
  installedOptions = {
    // 不在这里固化角色卡配置：留空时 applyPrompt 每次刷新都会重新 readReferenceLimit()，
    // 这样切卡 / 改了条数配置后能自然跟上。
    referenceLimit: options.referenceLimit,
    maxChars: options.maxChars,
    summaryChars: options.summaryChars,
  };
  activeKey = key;

  // 幂等：先拆掉旧监听，再按新选项重建（不必关心是否第一次安装）。
  stopWatchers();

  const setPrompt = resolveSetExtensionPrompt();
  if (setPrompt === null) {
    if (!warnedMissingApi) {
      warnedMissingApi = true;
      console.warn(
        '[小手机] 酒馆没有提供 setExtensionPrompt，提示词注入已跳过（手机界面仍可正常使用，可在「提示词」页手动复制）。',
      );
    }
    return disposePhonePrompt;
  }

  const write = (): void => {
    try {
      applyPrompt(setPrompt, activeKey, installedOptions);
    } catch (error) {
      console.warn('[小手机] 刷新提示词注入失败：', error);
    }
  };

  // 1) 状态变化（启用开关 / 新消息入库 / 切卡后 store 重载）驱动刷新。
  try {
    stopWatch = watch(
      () => getPromptSignature(phoneStore.state),
      () => write(),
      { flush: 'post' },
    );
  } catch (error) {
    stopWatch = null;
    console.warn('[小手机] 无法监听提示词状态变化：', error);
  }

  // 2) 酒馆消息事件兜底（事件源不可用时静默跳过）。
  if (isTavernAvailable()) {
    for (const eventName of [
      'MESSAGE_RECEIVED',
      'GENERATION_ENDED',
      'CHARACTER_MESSAGE_RENDERED',
      'CHAT_CHANGED',
    ]) {
      try {
        eventUnsubscribers.push(onTavernEvent(eventName, () => write()));
      } catch {
        // 事件源/事件名不可用：watch 已经能覆盖大部分刷新，静默跳过。
      }
    }
  }

  write();
  return disposePhonePrompt;
}

/** 立即按当前状态刷新一次（UI「注入开关」切换后可主动调用）。 */
export function refreshPhonePrompt(): void {
  const setPrompt = resolveSetExtensionPrompt();
  if (setPrompt === null) return;
  try {
    applyPrompt(setPrompt, activeKey, installedOptions);
  } catch (error) {
    console.warn('[小手机] 刷新提示词注入失败：', error);
  }
}

function stopWatchers(): void {
  if (stopWatch !== null) {
    try {
      stopWatch();
    } catch {
      // 停止 watch 失败不影响后续重建。
    }
    stopWatch = null;
  }
  for (const off of eventUnsubscribers.splice(0)) {
    try {
      off();
    } catch {
      // 取消订阅失败不影响卸载流程。
    }
  }
}

/**
 * 卸载提示词注入：清空注入值（setExtensionPrompt(key, '')）并取消所有监听。幂等。
 * 酒馆 API 不存在时不抛错。
 */
export function disposePhonePrompt(): void {
  stopWatchers();
  const setPrompt = resolveSetExtensionPrompt();
  if (setPrompt === null) {
    lastInjected = '';
    activeKey = PHONE_PROMPT_KEY;
    return;
  }
  try {
    // 只有确实注入过才写空值，避免给酒馆留下一条空记录。
    if (lastInjected !== '') {
      setPrompt(activeKey, '', PHONE_PROMPT_POSITION, PHONE_PROMPT_DEPTH, PHONE_PROMPT_SCAN, PHONE_PROMPT_ROLE);
    }
  } catch (error) {
    console.warn('[小手机] 清空提示词注入失败：', error);
  } finally {
    lastInjected = '';
    activeKey = PHONE_PROMPT_KEY;
  }
}

/** 只供测试 / 排查：最近一次注入的文本（未注入时为 ''）。 */
export function getLastInjectedPrompt(): string {
  return lastInjected;
}

/** 只供测试：重置模块内部缓存（不触碰酒馆）。 */
export function resetInjectedPromptCache(): void {
  lastInjected = '';
  warnedMissingApi = false;
}
