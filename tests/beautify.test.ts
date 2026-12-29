import { afterEach, describe, expect, it } from 'vitest';
import {
  applyLegacyBeautify,
  installLegacyBeautify,
  LEGACY_CHAT_CSS_SCOPE,
  LEGACY_CHAT_CSS_STORAGE_KEY,
  scopeLegacyChatCss,
  uninstallLegacyBeautify,
} from '../src/app/beautify';
import { phoneStore } from '../src/app/store';

function setCard(font: string, fonts: Array<{ name: string; url: string }>): void {
  phoneStore.state = {
    profile: { user: { font } },
    assets: { fonts },
  } as unknown as typeof phoneStore.state;
}

afterEach(() => {
  uninstallLegacyBeautify();
  phoneStore.state = null;
  localStorage.removeItem(LEGACY_CHAT_CSS_STORAGE_KEY);
  document.head.innerHTML = '';
  document.documentElement.style.removeProperty('--phone-user-font');
});

describe('legacy beautification compatibility', () => {
  it('loads the card font stylesheet and exposes --phone-user-font', () => {
    setCard('LXGW WenKai', [{ name: 'LXGW WenKai', url: 'https://fontsapi.zeoseven.com/292/main/result.css' }]);
    applyLegacyBeautify();

    const link = document.getElementById('smallphone-legacy-font') as HTMLLinkElement | null;
    expect(link?.href).toBe('https://fontsapi.zeoseven.com/292/main/result.css');
    expect(document.documentElement.style.getPropertyValue('--phone-user-font')).toContain('LXGW WenKai');
  });

  it('falls back to the system font stack when the card has no font', () => {
    setCard('', []);
    applyLegacyBeautify();

    expect(document.getElementById('smallphone-legacy-font')).toBeNull();
    expect(document.documentElement.style.getPropertyValue('--phone-user-font')).toContain('Microsoft YaHei');
  });

  it('restores the old phone_chat_custom_css style only when enabled', () => {
    const css = '.phone-wrapper .chat-detail .msg-bubble { background: rgb(255, 214, 0) !important; }';
    localStorage.setItem(LEGACY_CHAT_CSS_STORAGE_KEY, JSON.stringify({ enabled: true, cssText: css }));
    applyLegacyBeautify();

    const style = document.getElementById('smallphone-legacy-chat-css');
    expect(style?.textContent).toBe(css);

    localStorage.setItem(LEGACY_CHAT_CSS_STORAGE_KEY, JSON.stringify({ enabled: false, cssText: css }));
    applyLegacyBeautify();
    expect(document.getElementById('smallphone-legacy-chat-css')).toBeNull();
  });

  it('removes injected legacy font and CSS on uninstall', () => {
    setCard('LXGW WenKai', [{ name: 'LXGW WenKai', url: 'https://example.test/font.css' }]);
    localStorage.setItem(LEGACY_CHAT_CSS_STORAGE_KEY, JSON.stringify({ enabled: true, cssText: '.chat-detail{--x:1}' }));
    installLegacyBeautify();
    expect(document.getElementById('smallphone-legacy-font')).not.toBeNull();
    expect(document.getElementById('smallphone-legacy-chat-css')).not.toBeNull();

    uninstallLegacyBeautify();
    expect(document.getElementById('smallphone-legacy-font')).toBeNull();
    expect(document.getElementById('smallphone-legacy-chat-css')).toBeNull();
    expect(document.documentElement.style.getPropertyValue('--phone-user-font')).toBe('');
  });
});

describe('legacy chat CSS safe scoping', () => {
  it('scopes bare old selectors to the chat detail root', () => {
    const css = '.message-content { background: rgb(1, 2, 3); }\n.message.sent .message-content { color: #fff; }';
    const scoped = scopeLegacyChatCss(css);
    expect(scoped).toContain(`${LEGACY_CHAT_CSS_SCOPE} .message-content { background: rgb(1, 2, 3); }`);
    expect(scoped).toContain(`${LEGACY_CHAT_CSS_SCOPE} .message.sent .message-content { color: #fff; }`);
  });

  it('never double-scopes CSS that already has a phone/chat prefix', () => {
    const prefixed = '.phone-wrapper .chat-detail .msg-bubble { background: rgb(255, 214, 0) !important; }';
    const rootVar = '.chat-detail { --chat-sent-text-color: #f00; }';
    const wholeWrapper = '.phone-wrapper .phone-container .chat-detail.chat-custom-css-enabled .message-content { color: red; }';
    expect(scopeLegacyChatCss(prefixed)).toBe(prefixed);
    expect(scopeLegacyChatCss(rootVar)).toBe(rootVar);
    expect(scopeLegacyChatCss(wholeWrapper)).toBe(wholeWrapper);
  });

  it('recurses into media/supports but leaves keyframes and font-face untouched', () => {
    const css = [
      '@media (max-width: 380px) { .message-content, .bubble { font-size: 12px; } }',
      '@keyframes pulse { from { opacity: 0; } to { opacity: 1; } }',
      '@font-face { font-family: "X"; src: url(x.woff2); }',
    ].join('\n');
    const scoped = scopeLegacyChatCss(css);
    expect(scoped).toContain(`@media (max-width: 380px) { ${LEGACY_CHAT_CSS_SCOPE} .message-content, ${LEGACY_CHAT_CSS_SCOPE} .bubble { font-size: 12px; } }`);
    expect(scoped).toContain('@keyframes pulse { from { opacity: 0; } to { opacity: 1; } }');
    expect(scoped).toContain('@font-face { font-family: "X"; src: url(x.woff2); }');
  });

  it('falls back to the original text when braces are unbalanced', () => {
    const broken = '.message-content { color: red;';
    expect(scopeLegacyChatCss(broken)).toBe(broken);
    expect(scopeLegacyChatCss('')).toBe('');
  });

  it('injects scoped CSS for bare legacy rules and keeps prefixed CSS intact', () => {
    localStorage.setItem(LEGACY_CHAT_CSS_STORAGE_KEY, JSON.stringify({ enabled: true, cssText: '.message-content { color: red; }' }));
    applyLegacyBeautify();
    const style = document.getElementById('smallphone-legacy-chat-css');
    expect(style?.textContent).toBe(`${LEGACY_CHAT_CSS_SCOPE} .message-content { color: red; }`);

    const prefixed = '.phone-wrapper .chat-detail .msg-bubble { background: gold; }';
    localStorage.setItem(LEGACY_CHAT_CSS_STORAGE_KEY, JSON.stringify({ enabled: true, cssText: prefixed }));
    applyLegacyBeautify();
    expect(document.getElementById('smallphone-legacy-chat-css')?.textContent).toBe(prefixed);
  });
});
