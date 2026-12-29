import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, createSSRApp, nextTick } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { phoneStore } from '../src/app/store';
import { phoneModules } from '../src/modules/registry';
import AppIcon from '../src/app/shell/AppIcon.vue';
import HomeScreen from '../src/app/shell/HomeScreen.vue';
import PhoneShell from '../src/app/shell/PhoneShell.vue';

const read = (relative: string): string => readFileSync(fileURLToPath(new URL(relative, import.meta.url)), 'utf8');
const CSS = read('../src/styles.css');

const LEGACY_CHAT_VARS = [
  '--chat-recalled-bg-color',
  '--chat-received-text-color',
  '--chat-sent-text-color',
  '--chat-tooltip-bg-color',
  '--chat-tooltip-text-color',
  '--chat-transfer-bg',
  '--chat-transfer-bg-image',
  '--chat-transfer-footer-label-color',
  '--chat-transfer-icon-border-color',
  '--chat-transfer-icon-color',
  '--chat-transfer-main-secondary-text-color',
  '--chat-transfer-main-text-color',
];

function cardState(phoneBg = 'https://example.test/bg.png') {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'user', name: '{{user}}', nickname: '我', avatar: 'https://example.test/me.png',
        email: 'me@example.test', bio: '', state: '在线', phoneBg, chatListBg: '', font: '',
        roleCode: 0,
      },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { messages: { records: [] } },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as typeof phoneStore.state;
}

function resetStore(): void {
  phoneStore.state = null;
  phoneStore.activeModule = null;
  phoneStore.activeConversation = null;
  phoneStore.visible = true;
  phoneStore.ready = true;
  phoneStore.error = null;
  phoneStore.saveError = null;
}

async function render(component: Parameters<typeof createSSRApp>[0], props?: Record<string, unknown>): Promise<string> {
  return renderToString(createSSRApp(component, props));
}

afterEach(() => {
  resetStore();
});

describe('legacy shell CSS contract', () => {
  it('restores 360×600 shell, 8px #363636 border, radius 36 and legacy shadow/font vars', () => {
    const container = /\.phone-wrapper \.phone-container \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(container).toMatch(/width:\s*360px/);
    expect(container).toMatch(/height:\s*600px/);
    expect(container).toMatch(/border:\s*8px solid #363636/);
    expect(container).toMatch(/border-radius:\s*36px/);
    expect(container).toMatch(/box-shadow:\s*0 0 20px rgba\(0, 0, 0, 0\.5\)/);
    expect(container).toMatch(/font-family:\s*var\(--phone-font-family/);
    expect(CSS).toMatch(/\.phone-wrapper \.phone-container \*:not\(i\)[\s\S]*font-family:\s*inherit !important/);
    expect(CSS).toMatch(/--phone-font-family:\s*var\(--phone-user-font/);
    expect(CSS).toMatch(/--phone-drag-x:\s*0px/);
    expect(CSS).toMatch(/--phone-drag-y:\s*0px/);
    expect(CSS).toMatch(/@media screen and \(max-width: 768px\)[\s\S]*width:\s*min\(360px/);
  });

  it('restores legacy status bar, notch, charm, buttons and home indicator hooks', () => {
    expect(CSS).toMatch(/\.phone-wrapper \.phone-statusbar,\s*\.phone-wrapper \.status-bar \{[^}]+\}/);
    const status = /\.phone-wrapper \.phone-statusbar,\s*\.phone-wrapper \.status-bar \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(status).toMatch(/height:\s*24px/);
    expect(status).toMatch(/background:\s*rgba\(0, 0, 0, 0\.5\)/);
    expect(status).toMatch(/color:\s*#fff/);
    for (const cls of ['.status-bar-left', '.status-bar-right', '.status-time.clickable', '.status-icon-svg']) {
      expect(CSS).toContain(`.phone-wrapper ${cls}`);
    }
    for (const cls of ['.notch-sensor', '.notch-speaker', '.notch-forum', '.phone-charm', '.home-indicator-area', '.home-indicator']) {
      expect(CSS).toContain(`.phone-wrapper ${cls}`);
    }
    expect(CSS).toMatch(/\.phone-charm \{[^}]*pointer-events:\s*none/);
    expect(CSS).toMatch(/\.phone-charm \{[^}]*z-index:\s*0/);
    expect(CSS).toMatch(/\.phone-wrapper \.phone-close-btn,\s*\.phone-wrapper \.phone-drag-btn \{[^}]+\}/);
    const buttons = /\.phone-wrapper \.phone-close-btn,\s*\.phone-wrapper \.phone-drag-btn \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(buttons).toMatch(/width:\s*32px/);
    expect(buttons).toMatch(/height:\s*32px/);
    expect(buttons).toMatch(/background:\s*rgba\(120, 120, 120, 0\.3\)/);
    expect(CSS).toMatch(/\.phone-wrapper\.controls-in-notch \.phone-close-btn/);
    expect(CSS).toMatch(/\.phone-wrapper \.time-jump-overlay/);
  });

  it('defines all old chat CSS variables with current-compatible defaults and consumes them', () => {
    const chatRoot = /\.phone-wrapper \.chat-detail \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    for (const name of LEGACY_CHAT_VARS) {
      expect(chatRoot).toContain(`${name}:`);
    }
    expect(chatRoot).toContain('--chat-received-text-color: #1f2937');
    expect(chatRoot).toContain('--chat-sent-text-color: #fff');
    expect(chatRoot).toContain('--chat-time-color: #8b93a1');
    expect(chatRoot).toContain('--chat-quote-text-color: #5b6577');

    const bubble = /\.phone-wrapper \.msg-bubble \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(bubble).toContain('color: var(--chat-received-text-color, #1f2937)');
    const out = /\.phone-wrapper \.msg-bubble--out \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(out).toContain('color: var(--chat-sent-text-color, #fff)');
    const time = /\.phone-wrapper \.msg-time \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(time).toContain('color: var(--chat-time-color, #8b93a1)');
    const quote = /\.phone-wrapper \.msg-quote \{[^}]+\}/.exec(CSS)?.[0] ?? '';
    expect(quote).toContain('color: var(--chat-quote-text-color, #5b6577)');
  });
});

describe('legacy class aliases on shell and home', () => {
  it('home template keeps test hooks/text and adds old widget/app/dock classes', async () => {
    resetStore();
    phoneStore.state = cardState();
    const html = await render(HomeScreen);

    expect(html).toContain('app-home-screen');
    expect(html).toContain('home-widgets widget-container');
    expect(html).toContain('home-widget home-widget--clock widget widget-clock');
    expect(html).toContain('widget-clock-time time');
    expect(html).toContain('widget-clock-date date');
    expect(html).toContain('home-widget home-widget--weather widget widget-weather');
    expect(html).toContain('widget-weather-temp temp');
    expect(html).toContain('widget-weather-text condition');
    expect(html).toMatch(/class="[^"]*app-item[^"]*app-block[^"]*"/);
    expect(html).toContain('app-icon icon-container');
    expect(html).toMatch(/class="[^"]*home-dock[^"]*bottom-bar[^"]*"/);
    expect(html).toMatch(/class="[^"]*app-item[^"]*dock-item[^"]*app[^"]*"/);
    expect(html).toContain('data-sp-test="home"');
    expect(html).toContain('data-sp-test="module-grid"');
    expect(html).toContain('data-sp-test="home-dock"');
    expect(html).toContain('data-sp-test="module-phone"');
    // HomeScreen still receives phoneBg (old acceptance/test behavior preserved).
    expect(html).toContain('bg.png');
    expect(html).toContain('home-screen--wallpaper');
    // Icons keep inline SVG but expose FontAwesome style hooks.
    expect(html).toContain('fa-comments');
    expect(html).toContain('fa-cog');
  });

  it('PhoneShell renders old status bar/notch/charm, applies phoneBg to container, and keeps test hooks', async () => {
    resetStore();
    phoneStore.state = cardState();
    const html = await render(PhoneShell);

    expect(html).toContain('phone-wrapper sp-phone');
    expect(html).toContain('phone-container');
    expect(html).toContain('phone-frame');
    expect(html).toContain('phone-screen sp-screen');
    expect(html).toContain('phone-statusbar sp-statusbar status-bar');
    expect(html).toContain('status-bar-left');
    expect(html).toContain('status-bar-right status-icons');
    expect(html).toContain('status-time sp-status-time clickable');
    expect(html).toContain('data-sp-test="clock"');
    expect(html).toMatch(/<button[^>]*data-sp-test="clock"/);
    expect(html).toContain('fa-signal');
    expect(html).toContain('fa-wifi');
    expect(html).toContain('fa-battery-three-quarters');
    expect(html).toContain('notch-sensor phone-camera');
    expect(html).toContain('notch-speaker phone-speaker');
    expect(html).toContain('notch-forum');
    expect(html).toContain('phone-charm');
    expect(html).toContain('data-sp-test="phone"');
    expect(html).toContain('data-sp-test="close-phone"');
    expect(html).toContain('phone-close-btn');
    expect(html).toContain('phone-drag-btn');
    // phoneBg now applies to the whole phone container too.
    const container = /<div class="phone-container"[^>]*>/.exec(html)?.[0] ?? '';
    expect(container).toContain('bg.png');
    // Drag vars are mirrored for old CSS hooks.
    const wrapper = /<div class="phone-wrapper sp-phone"[^>]*>/.exec(html)?.[0] ?? '';
    expect(wrapper).toMatch(/--phone-drag-x:\s*0px/);
    expect(wrapper).toMatch(/--phone-drag-y:\s*0px/);
    // No fake bottom indicator on home.
    expect(html).not.toContain('home-indicator-area');
    expect(html).toContain('app-home-screen');
  });

  it('shows the non-home indicator only for default-chrome modules, and clock is not a fake button', async () => {
    resetStore();
    phoneStore.state = cardState();
    // 不绑定具体模块：其他 agent 会调整 chrome；动态取第一个默认 chrome 的模块。
    const defaultModule = phoneModules.find(module => module.chrome !== 'none');
    expect(defaultModule).toBeTruthy();
    phoneStore.activeModule = defaultModule!.id;
    const html = await render(PhoneShell);

    expect(html).toContain(`data-module-id="${defaultModule!.id}"`);
    expect(html).toContain('home-indicator-area');
    expect(html).toContain('data-sp-test="home-indicator"');
    expect(html).toContain('home-indicator');
    // Non-home snapshot of the clock is a span, not a button with no action.
    expect(html).not.toMatch(/<button[^>]*data-sp-test="clock"/);
    expect(html).not.toContain('status-time sp-status-time clickable');
    expect(html).toContain('status-time sp-status-time');
  });

  it('opens the lightweight date/weekday panel from the home clock and closes via button/overlay/Esc', async () => {
    resetStore();
    phoneStore.state = cardState();
    phoneStore.activeModule = null;
    phoneStore.visible = true;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(PhoneShell);
    try {
      app.mount(host);
      await nextTick();
      const clock = host.querySelector('[data-sp-test="clock"]') as HTMLButtonElement | null;
      expect(clock?.tagName).toBe('BUTTON');
      expect(host.querySelector('[data-sp-test="time-panel"]')).toBeNull();

      clock!.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="time-panel"]')).not.toBeNull();
      expect(host.textContent).toContain('当前时间');
      expect(host.textContent).toMatch(/星期[日一二三四五六]/);

      (host.querySelector('[data-sp-test="time-panel-close"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="time-panel"]')).toBeNull();

      // Esc while panel is open closes only the panel, not the whole phone.
      clock!.click();
      await nextTick();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await nextTick();
      expect(host.querySelector('[data-sp-test="time-panel"]')).toBeNull();
      expect(phoneStore.visible).toBe(true);
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('AppIcon keeps inline SVG and maps every home app to its old FontAwesome class', async () => {
    const expected: Array<[string, string]> = [
      ['messages', 'fa-comments'], ['forum', 'fa-users'], ['dynamic', 'fa-rss'], ['map', 'fa-map-marked-alt'],
      ['music', 'fa-music'], ['live', 'fa-video'], ['camera', 'fa-camera'], ['calendar', 'fa-calendar-alt'],
      ['diary', 'fa-book'], ['utility', 'fa-toolbox'], ['message-manager', 'fa-box-archive'],
      ['prompts', 'fa-file-lines'], ['phone', 'fa-phone-alt'], ['email', 'fa-envelope'],
      ['browser', 'fa-compass'], ['settings', 'fa-cog'],
    ];
    for (const [id, fa] of expected) {
      const html = await render(AppIcon, { id });
      expect(html).toContain('<svg');
      expect(html).toContain('sp-app-svg');
      expect(html).toContain(fa);
    }
  });
});

describe('legacy static hooks in modified sources', () => {
  it('PhoneShell keeps time panel, phoneBg and drag/close test hooks', () => {
    const shell = read('../src/app/shell/PhoneShell.vue');
    for (const token of ['containerStyle', 'phoneBg', 'time-jump-overlay', 'time-panel-close', '@click.self="closeTimePanel"', 'home-indicator-area', 'phone-charm', 'notch-sensor', 'status-bar-left']) {
      expect(shell).toContain(token);
    }
    expect(shell).toContain('--phone-drag-x');
    expect(shell).toContain('--phone-drag-y');
    expect(shell).toContain('clampOffsetToViewport(');
    expect(shell).toContain('360');
  });
});
