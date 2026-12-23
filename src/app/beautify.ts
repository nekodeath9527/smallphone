/**
 * 旧版美化兼容层。
 *
 * 旧小手机把一部分“美化”留在角色卡/旧设置里，这里在新 UI 上继续让它们生效：
 * 1. 角色卡 phone_data.user.font：从 phone_data.fonts 找到对应字体样式表并加载，
 *    通过 CSS 变量 --phone-user-font 应用到整个手机界面。
 * 2. 旧版「聊天界面自定义 CSS」：localStorage `phone_chat_custom_css` = {enabled, cssText}，
 *    旧规则作用在 `.phone-container .chat-detail.chat-custom-css-enabled` 上；
 *    新聊天页保留这些类名并在文档里恢复这份样式。
 * 3. 角色卡里的 phoneBg / chatListBg / chatBg / 头像 / 表情包由各界面直接消费。
 */
import { phoneStore } from './store';
import { onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';

export const LEGACY_CHAT_CSS_STORAGE_KEY = 'phone_chat_custom_css';
const FONT_LINK_ID = 'smallphone-legacy-font';
const LEGACY_CHAT_CSS_ID = 'smallphone-legacy-chat-css';
const FALLBACK_FONT = '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif';

let lastFontUrl = '';
let lastChatCss = '';
let unsubscribers: TavernUnsubscribe[] = [];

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
  // 旧自定义 CSS 的选择器都写在 .chat-detail 之内；原样注入，让旧样式继续命中新聊天页。
  style.textContent = cssText;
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
