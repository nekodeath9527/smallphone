/**
 * 「聊天气泡」子页的读写模型（纯函数 + 一个可注入的 storage 依赖）。
 *
 * 旧版 V6.19 `ChatCssSettings`：开关「启用自定义 CSS」+ 一大块 CSS 代码区 +
 * 「保存 / 清空」+ 内置私聊/群聊气泡预览；数据存 localStorage
 * `phone_chat_custom_css = {enabled, cssText}`，由旧 `xr()` 自动加作用域。
 *
 * 新版沿用**同一个 localStorage 键与同一份结构**（`app/beautify.ts` 已经在读它，
 * 且 `ChatDetail.vue` 保留了 `.chat-detail.chat-custom-css-enabled` 类名），
 * 所以本页是真可编辑的本地功能：
 * - 写 localStorage 后调用 `applyLegacyBeautify()`（**只 import 现成函数，不改它**）
 *   让样式立即生效，不必重新加载页面；
 * - 作用域补全复用 `scopeLegacyChatCss()`，预览与实际注入用同一套规则；
 * - 不写角色卡 `phoneStore.state`（旧版就是浏览器本地，换浏览器需重设）。
 */
import {
  LEGACY_CHAT_CSS_STORAGE_KEY,
  applyLegacyBeautify,
  scopeLegacyChatCss,
} from '../../app/beautify';

export const CHAT_CSS_STORAGE_KEY = LEGACY_CHAT_CSS_STORAGE_KEY;

/** 旧版 localStorage 结构（缺字段 / 类型不对都按默认处理）。 */
export interface ChatCssSettings {
  enabled: boolean;
  cssText: string;
}

/** 默认：与旧版一致——开关默认开、代码为空。 */
export const DEFAULT_CHAT_CSS: ChatCssSettings = { enabled: true, cssText: '' };

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem?(key: string, value: string): void;
  removeItem?(key: string): void;
}

/** 取浏览器 localStorage；不可用（隐私模式 / 非浏览器）时返回 null。 */
export function browserStorage(): KeyValueStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/** 读取保存的聊天气泡 CSS；没有 / 损坏 / 存储不可用时返回默认值。 */
export function readChatCss(storage: KeyValueStorage | null = browserStorage()): ChatCssSettings {
  if (!storage) return { ...DEFAULT_CHAT_CSS };
  let raw: string | null = null;
  try {
    raw = storage.getItem(CHAT_CSS_STORAGE_KEY);
  } catch {
    return { ...DEFAULT_CHAT_CSS };
  }
  if (typeof raw !== 'string' || raw.trim() === '') return { ...DEFAULT_CHAT_CSS };
  try {
    const parsed = JSON.parse(raw) as { enabled?: unknown; cssText?: unknown } | null;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_CHAT_CSS };
    return {
      // 旧版语义：enabled 缺失视为开启（只有显式 false 才关）。
      enabled: parsed.enabled === undefined ? true : Boolean(parsed.enabled),
      cssText: typeof parsed.cssText === 'string' ? parsed.cssText : '',
    };
  } catch {
    return { ...DEFAULT_CHAT_CSS };
  }
}

/**
 * 保存聊天气泡 CSS 并立刻让样式生效。
 * @returns 是否真的写进了存储（存储不可用 / 配额满时为 false，但内存里的值仍然有效）。
 */
export function writeChatCss(
  settings: ChatCssSettings,
  storage: KeyValueStorage | null = browserStorage(),
): boolean {
  const payload: ChatCssSettings = {
    enabled: Boolean(settings.enabled),
    cssText: typeof settings.cssText === 'string' ? settings.cssText : '',
  };
  let saved = false;
  if (storage && typeof storage.setItem === 'function') {
    try {
      storage.setItem(CHAT_CSS_STORAGE_KEY, JSON.stringify(payload));
      saved = true;
    } catch {
      saved = false;
    }
  }
  // 存储失败也刷新一次：applyLegacyBeautify 读不到新值时就是「清空样式」，不会留旧规则。
  try {
    applyLegacyBeautify();
  } catch {
    // beautify 内部已 try/catch，这里再兜一层避免影响 UI。
  }
  return saved;
}

/** 清空代码区（保留开关状态）并保存。 */
export function clearChatCss(
  settings: ChatCssSettings,
  storage: KeyValueStorage | null = browserStorage(),
): boolean {
  return writeChatCss({ enabled: settings.enabled, cssText: '' }, storage);
}

/** 预览用：把裸选择器补上作用域（与实际注入完全同一套规则）。 */
export function previewScopedCss(cssText: string): string {
  return scopeLegacyChatCss(cssText);
}

/** CSS 里最常见的括号不配对检查（只做提示，不阻止保存）。 */
export function checkCssBalance(cssText: string): { braces: number; warnings: string[] } {
  let braces = 0;
  for (const char of cssText) {
    if (char === '{') braces += 1;
    else if (char === '}') braces -= 1;
  }
  const warnings: string[] = [];
  if (braces !== 0) warnings.push('花括号数量不配对，浏览器可能会整段忽略这段样式。');
  if (cssText.trim() !== '' && !/[{}]/.test(cssText)) {
    warnings.push('没有检测到任何 {} 规则块，这段内容可能不会生效。');
  }
  return { braces, warnings };
}

/** 内置预览样例：覆盖私聊/群聊两侧的常见气泡（旧版预览同款用途，纯静态文案）。 */
export interface ChatCssPreviewRow {
  id: string;
  text: string;
  out: boolean;
  sender?: string;
}

export function buildChatCssPreview(): ChatCssPreviewRow[] {
  return [
    { id: 'in-1', text: '（对方）今晚有空吗？', out: false, sender: '好友' },
    { id: 'out-1', text: '（我方）有，怎么了？', out: true },
    { id: 'in-2', text: '（对方）想去看那部新上映的电影。', out: false, sender: '好友' },
    { id: 'out-2', text: '（我方）好呀，几点？', out: true },
  ];
}
