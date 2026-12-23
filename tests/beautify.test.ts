import { afterEach, describe, expect, it } from 'vitest';
import {
  applyLegacyBeautify,
  installLegacyBeautify,
  LEGACY_CHAT_CSS_STORAGE_KEY,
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
