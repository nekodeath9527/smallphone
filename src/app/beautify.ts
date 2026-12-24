/**
 * 旧版美化兼容层。
 *
 * 旧小手机把一部分“美化”留在角色卡/旧设置里，这里在新 UI 上继续让它们生效：
 * 1. 角色卡 phone_data.user.font：从 phone_data.fonts 找到对应字体样式表并加载，
 *    通过 CSS 变量 --phone-user-font 应用到整个手机界面。
 * 2. 旧版「聊天界面自定义 CSS」：localStorage `phone_chat_custom_css` = {enabled, cssText}，
 *    旧规则作用在 `.phone-container .chat-detail.chat-custom-css-enabled` 上；
 *    新聊天页保留这些类名并在文档里恢复这份样式。旧版保存的是裸选择器（如
 *    `.message-content`），由旧 `xr()` 自动加作用域；这里保留轻量等价策略：
 *    裸选择器补 `.phone-wrapper .phone-container .chat-detail.chat-custom-css-enabled`，
 *    已经写了 `.phone-wrapper` / `.phone-container` / `.chat-detail` / `#smallphone-root`
 *    的选择器不改写，避免二次嵌套，也避免旧 CSS 漏到酒馆正文。
 * 3. 角色卡里的 phoneBg / chatListBg / chatBg / 头像 / 表情包由各界面直接消费。
 */
import { phoneStore } from './store';
import { onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';

export const LEGACY_CHAT_CSS_STORAGE_KEY = 'phone_chat_custom_css';
export const LEGACY_CHAT_CSS_SCOPE = '.phone-wrapper .phone-container .chat-detail.chat-custom-css-enabled';
const FONT_LINK_ID = 'smallphone-legacy-font';
const LEGACY_CHAT_CSS_ID = 'smallphone-legacy-chat-css';
const FALLBACK_FONT = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';

let lastFontUrl = '';
let lastChatCss = '';
let unsubscribers: TavernUnsubscribe[] = [];

/* ---------- 旧 CSS 的轻量安全作用域（等价旧 xr()，只处理常见规则） ---------- */

const ALREADY_SCOPED = /(?:\.phone-wrapper|\.phone-container|\.chat-detail|#smallphone-root|\.smallphone-mount)/;
const RECURSE_AT_RULES = new Set(['media', 'supports', 'layer', 'container', 'document']);

function findTopLevelDelimiter(text: string, from: number): number {
  let quote = '';
  let i = from;
  let paren = 0;
  let bracket = 0;
  while (i < text.length) {
    const ch = text[i]!;
    if (quote) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end < 0) return -1;
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; i += 1; continue; }
    if (ch === '(') { paren += 1; i += 1; continue; }
    if (ch === ')') { paren = Math.max(0, paren - 1); i += 1; continue; }
    if (ch === '[') { bracket += 1; i += 1; continue; }
    if (ch === ']') { bracket = Math.max(0, bracket - 1); i += 1; continue; }
    if (paren === 0 && bracket === 0 && (ch === '{' || ch === ';')) return i;
    i += 1;
  }
  return -1;
}

function findMatchingBrace(text: string, open: number): number {
  let depth = 0;
  let quote = '';
  let i = open;
  while (i < text.length) {
    const ch = text[i]!;
    if (quote) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end < 0) return -1;
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; i += 1; continue; }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

/** 顶层逗号拆分选择器列表（尊重 :is()/:not()、属性选择器、字符串和注释）。 */
function splitSelectorList(list: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let quote = '';
  let paren = 0;
  let bracket = 0;
  let i = 0;
  while (i < list.length) {
    const ch = list[i]!;
    if (quote) {
      if (ch === '\\') { i += 2; continue; }
      if (ch === quote) quote = '';
      i += 1;
      continue;
    }
    if (ch === '/' && list[i + 1] === '*') {
      const end = list.indexOf('*/', i + 2);
      if (end < 0) break;
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; i += 1; continue; }
    if (ch === '(') { paren += 1; i += 1; continue; }
    if (ch === ')') { paren = Math.max(0, paren - 1); i += 1; continue; }
    if (ch === '[') { bracket += 1; i += 1; continue; }
    if (ch === ']') { bracket = Math.max(0, bracket - 1); i += 1; continue; }
    if (ch === ',' && paren === 0 && bracket === 0) {
      parts.push(list.slice(start, i));
      start = i + 1;
    }
    i += 1;
  }
  parts.push(list.slice(start));
  return parts;
}

function scopeSelectorList(list: string, scope: string): string {
  return splitSelectorList(list)
    .map(part => {
      const trimmed = part.trim();
      if (trimmed === '') return '';
      return ALREADY_SCOPED.test(trimmed) ? trimmed : `${scope} ${trimmed}`;
    })
    .filter(Boolean)
    .join(', ');
}

function transformBlock(text: string, scope: string): string | null {
  let output = '';
  let i = 0;
  while (i < text.length) {
    const delimiter = findTopLevelDelimiter(text, i);
    if (delimiter < 0) {
      output += text.slice(i);
      break;
    }
    if (text[delimiter] === ';') {
      // 顶层语句（如 @import/@charset/注释后残片）原样保留。
      output += text.slice(i, delimiter + 1);
      i = delimiter + 1;
      continue;
    }
    const close = findMatchingBrace(text, delimiter);
    if (close < 0) return null;
    const prelude = text.slice(i, delimiter);
    const body = text.slice(delimiter + 1, close);
    const leading = /^\s*/.exec(prelude)?.[0] ?? '';
    const withoutLeading = prelude.slice(leading.length);
    const trailing = /\s*$/.exec(withoutLeading)?.[0] ?? '';
    const core = withoutLeading.slice(0, withoutLeading.length - trailing.length);
    if (core === '') {
      output += prelude + '{' + body + '}';
    } else if (core.startsWith('@')) {
      const atName = /^@([\w-]+)/.exec(core)?.[1]?.toLowerCase() ?? '';
      if (RECURSE_AT_RULES.has(atName)) {
        const inner = transformBlock(body, scope);
        if (inner === null) return null;
        output += leading + core + trailing + '{' + inner + '}';
      } else {
        // @keyframes / @font-face / @page 等保持原样，避免误改内部 from/to。
        output += leading + core + trailing + '{' + body + '}';
      }
    } else {
      output += leading + scopeSelectorList(core, scope) + trailing + '{' + body + '}';
    }
    i = close + 1;
  }
  return output;
}

/**
 * 给旧 `phone_chat_custom_css` 裸选择器加作用域。
 * - 已含 `.phone-wrapper`/`.phone-container`/`.chat-detail` 等前缀的规则原样保留；
 * - 裸规则、媒体查询/支持查询/layer/container 内的规则递归加前缀；
 * - keyframes/font-face 不动；解析失败（括号不配对）时退回原文，绝不吞样式。
 * 作用域仅包住 `.chat-detail` 子树；`body`/`html`/`:root` 规则因前缀不匹配而不会泄漏到酒馆正文。
 */
export function scopeLegacyChatCss(cssText: string, scope = LEGACY_CHAT_CSS_SCOPE): string {
  const input = String(cssText ?? '');
  if (!input.trim()) return '';
  try {
    const transformed = transformBlock(input, scope);
    return transformed === null ? input : transformed;
  } catch {
    return input;
  }
}

function applyFont(): void {
  if (typeof document === 'undefined') return;
  const state = phoneStore.state;
  const fontName = typeof state?.profile.user?.font === 'string' ? state.profile.user.font.trim() : '';
  const fonts = state?.assets.fonts ?? [];
  const found = fontName
    ? fonts.find(item => item && typeof item.url === 'string' && item.name === fontName)
    : undefined;
  const url = found?.url ?? '';
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (url === '') {
    if (link) link.remove();
    lastFontUrl = '';
    document.documentElement.style.setProperty('--phone-user-font', FALLBACK_FONT);
    return;
  }
  if (lastFontUrl !== url || link === null) {
    link?.remove();
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href = url;
    link.setAttribute('data-smallphone', 'legacy-font');
    document.head.appendChild(link);
    lastFontUrl = url;
  }
  document.documentElement.style.setProperty('--phone-user-font', `"${fontName.replace(/"/g, '')}", ${FALLBACK_FONT}`);
}

function applyLegacyChatCss(): void {
  if (typeof document === 'undefined') return;
  let cssText = '';
  try {
    const raw = localStorage.getItem(LEGACY_CHAT_CSS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { enabled?: unknown; cssText?: unknown };
      const enabled = parsed.enabled === undefined ? true : Boolean(parsed.enabled);
      if (enabled && typeof parsed.cssText === 'string') cssText = parsed.cssText;
    }
  } catch {
    cssText = '';
  }
  let style = document.getElementById(LEGACY_CHAT_CSS_ID);
  if (cssText.trim() === '') {
    if (style) style.remove();
    lastChatCss = '';
    return;
  }
  if (lastChatCss === cssText && style) return;
  if (!style) {
    style = document.createElement('style');
    style.id = LEGACY_CHAT_CSS_ID;
    style.setAttribute('data-smallphone', 'legacy-chat-css');
    document.head.appendChild(style);
  }
  // 旧版保存的多为裸选择器（旧 xr() 自动加作用域）；这里只给裸规则补 scope，
  // 已带 `.phone-wrapper`/`.chat-detail` 等前缀的规则原样保留，避免二次嵌套。
  style.textContent = scopeLegacyChatCss(cssText);
  lastChatCss = cssText;
}

export function applyLegacyBeautify(): void {
  try {
    applyFont();
    applyLegacyChatCss();
  } catch (error) {
    console.warn('[小手机] 应用旧版美化设置失败：', error);
  }
}

export function installLegacyBeautify(): () => void {
  uninstallLegacyBeautify();
  applyLegacyBeautify();
  for (const eventName of ['CHAT_CHANGED', 'CHARACTER_EDITED']) {
    try {
      unsubscribers.push(onTavernEvent(eventName, () => applyLegacyBeautify()));
    } catch {
      // 酒馆事件不可用时忽略；初始化时已经应用过一次。
    }
  }
  return uninstallLegacyBeautify;
}

export function uninstallLegacyBeautify(): void {
  for (const off of unsubscribers.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
  if (typeof document === 'undefined') return;
  document.getElementById(FONT_LINK_ID)?.remove();
  document.getElementById(LEGACY_CHAT_CSS_ID)?.remove();
  document.documentElement.style.removeProperty('--phone-user-font');
  lastFontUrl = '';
  lastChatCss = '';
}
