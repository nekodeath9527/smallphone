/**
 * 小手机 2 · 酒馆正则桥（1.5.0）
 *
 * 用户要求（2026-12-28）：
 * - 小手机的正则**不导入酒馆全局正则设置**（不写 extensionSettings.regex / 角色 regex_scripts）；
 * - 手机相关的正则全部由插件自己完成；
 * - 但插件规则必须排在酒馆所有正则**之后**执行——插件正则最低优先级。
 *
 * 做法：
 * 1. 正文展示先用酒馆自己的 regex engine（`scripts/extensions/regex/engine.js` 的
 *    `getRegexedString`，参数与 `messageFormatting` 的展示阶段一致：isMarkdown=true、
 *    同一 placement / depth / characterOverride）跑完酒馆规则；
 * 2. 插件只解析这份**酒馆正则处理后的文本**（再切成手机块、渲染卡片）；
 * 3. 第二次调用 `messageFormatting` 只做 Markdown / 消毒时，临时在
 *    `extensionSettings.disabledExtensions` 里放一个 `'regex'` 标记，避免同一条酒馆规则
 *    被重复执行（同步 push，finally 立即还原；不修改规则列表，不落盘）。
 *
 * 酒馆正则引擎不可用（旧版 / 测试环境）时返回原文并标记 applied=false；调用方退回
 * “插件自己解析原文”的旧路径，不阻断手机功能。
 */

export interface TavernRegexEngine {
  getRegexedString: (
    rawString: string,
    placement: number,
    params?: {
      characterOverride?: string;
      isMarkdown?: boolean;
      isPrompt?: boolean;
      isEdit?: boolean;
      depth?: number;
    },
  ) => string;
  regex_placement?: Record<string, number>;
}

export interface TavernDisplayRegexResult {
  /** 酒馆正则处理后的正文（引擎不可用/失败时为原文）。 */
  text: string;
  /** 是否真的调用了酒馆正则引擎。 */
  applied: boolean;
}

export interface RegexSuppressContext {
  extensionSettings?: {
    disabledExtensions?: unknown;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

let injectedEngine: TavernRegexEngine | null | undefined;
let enginePromise: Promise<TavernRegexEngine | null> | null = null;

/** 测试用：注入假引擎；传 null 表示强制走“无酒馆正则引擎”的降级路径。 */
export function setTavernRegexEngineForTests(engine: TavernRegexEngine | null): void {
  injectedEngine = engine;
  enginePromise = null;
}

/** 测试用：恢复正常动态加载。 */
export function resetTavernRegexEngineForTests(): void {
  injectedEngine = undefined;
  enginePromise = null;
}

/**
 * 加载酒馆自己的正则引擎。动态 URL 用 document.baseURI 解析，兼容酒馆挂在子路径下的部署。
 * 失败只 warn 一次并缓存 null（不抛错，不影响手机主流程）。
 */
export async function loadTavernRegexEngine(): Promise<TavernRegexEngine | null> {
  if (injectedEngine !== undefined) return injectedEngine;
  if (enginePromise) return enginePromise;
  enginePromise = (async () => {
    try {
      if (typeof document === 'undefined') return null;
      const url = new URL('scripts/extensions/regex/engine.js', document.baseURI).href;
      const module = (await import(/* @vite-ignore */ url)) as Partial<TavernRegexEngine> & Record<string, unknown>;
      if (typeof module.getRegexedString !== 'function' || !module.regex_placement || typeof module.regex_placement !== 'object') {
        console.warn('[小手机] 酒馆正则引擎接口不完整，正文按原文应用插件正则。');
        return null;
      }
      return {
        getRegexedString: module.getRegexedString as TavernRegexEngine['getRegexedString'],
        regex_placement: module.regex_placement as Record<string, number>,
      };
    } catch (error) {
      console.warn('[小手机] 未找到酒馆正则引擎，正文按原文应用插件正则：', error);
      return null;
    }
  })();
  return enginePromise;
}

/** 该上下文是否允许临时挂起酒馆正则（用于避免第二次 messageFormatting 重复跑规则）。 */
export function canSuppressTavernRegex(context: unknown): boolean {
  const settings = (context as RegexSuppressContext | null)?.extensionSettings;
  return !!settings && typeof settings === 'object' && Array.isArray(settings.disabledExtensions);
}

/**
 * 同步执行 fn，期间让酒馆 `getRegexedString` 直接返回原文（disabledExtensions 临时含 'regex'）。
 * 无论 fn 是否抛错都会还原；原本就禁用 regex 的情况下不动数组。
 */
export function withTavernRegexSuppressed<T>(
  context: unknown,
  fn: () => T,
): { value: T; suppressed: boolean } {
  const settings = (context as RegexSuppressContext | null)?.extensionSettings;
  const disabled = settings && typeof settings === 'object' ? settings.disabledExtensions : undefined;
  if (!Array.isArray(disabled)) {
    return { value: fn(), suppressed: false };
  }
  const already = disabled.includes('regex');
  let pushed = false;
  if (!already) {
    try {
      disabled.push('regex');
      pushed = true;
    } catch {
      pushed = false;
    }
  }
  try {
    return { value: fn(), suppressed: already || pushed };
  } finally {
    if (pushed) {
      const index = disabled.lastIndexOf('regex');
      if (index >= 0) disabled.splice(index, 1);
    }
  }
}

interface DisplayMessageLike {
  is_user?: unknown;
  name?: unknown;
  extra?: { type?: unknown } | unknown;
}

/**
 * 按酒馆 `messageFormatting` 的规则计算展示阶段的 placement / depth，并调用其正则引擎。
 * 这里只做显示层（isMarkdown=true）；promptOnly 规则由酒馆提示词流程负责。
 */
export async function applyTavernDisplayRegex(
  raw: string,
  message: DisplayMessageLike | null | undefined,
  chat: unknown,
  messageId: number,
): Promise<TavernDisplayRegexResult> {
  const source = typeof raw === 'string' ? raw : '';
  const engine = await loadTavernRegexEngine();
  if (!engine) return { text: source, applied: false };
  const placementMap = engine.regex_placement ?? {};
  let placement = placementMap.AI_OUTPUT;
  const chatRecord =
    Array.isArray(chat) && Number.isInteger(messageId) && messageId >= 0 && messageId < chat.length
      ? (chat[messageId] as { extra?: { type?: unknown } } | null)
      : null;
  if (message?.is_user === true) {
    placement = placementMap.USER_INPUT ?? placement;
  } else if (chatRecord?.extra?.type === 'narrator') {
    placement = placementMap.SLASH_COMMAND ?? placement;
  }
  if (typeof placement !== 'number') return { text: source, applied: false };

  let depth: number | undefined;
  if (Array.isArray(chat)) {
    const usable = chat
      .map((item, index) => ({ item, index }))
      .filter(entry => !(entry.item && typeof entry.item === 'object' && (entry.item as { is_system?: unknown }).is_system === true));
    const indexOf = usable.findIndex(entry => entry.index === Number(messageId));
    if (messageId >= 0 && indexOf !== -1) depth = usable.length - indexOf - 1;
  }

  try {
    const characterOverride = typeof message?.name === 'string' ? message.name : undefined;
    const result = engine.getRegexedString(source, placement, {
      characterOverride,
      isMarkdown: true,
      depth,
    });
    return { text: typeof result === 'string' ? result : source, applied: true };
  } catch (error) {
    console.warn('[小手机] 酒馆正文正则执行失败，按原文应用插件正则：', error);
    return { text: source, applied: false };
  }
}
