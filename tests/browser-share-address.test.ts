/**
 * 浏览器补测：地址栏伪协议（search:// 与 www:// 别名）、分享给联系人、首页逐字动画、
 * 「不联网 / 不加载外部资源」静态约束。
 *
 * 这些用例只针对 V6.19 浏览器既有能力，不修改 tests/browser.test.ts。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import fs from 'node:fs';
import path from 'node:path';
import BrowserView from '../src/modules/browser/View.vue';
import {
  BROWSER_HOME_ADDRESS,
  buildBrowserShareText,
  createInitialBrowserState,
  getBrowserAddress,
  createBrowserUiState,
  getBrowserShareContacts,
  parseBrowserAddressInput,
  type BrowserResultRecord,
} from '../src/modules/browser/view-model';
import type { CardState } from '../src/core/card-state';
import { phoneStore } from '../src/app/store';
import { createDemoBrowserState } from './fixtures/browser-demo';

function makeCard(contacts: unknown[] = [], browserState?: unknown): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '老猫', nickname: '老猫', avatar: 'https://img.test/user.png', email: '', bio: '', state: '', phoneBg: '', chatListBg: '', font: '', roleCode: 0 },
      contacts,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: browserState === undefined ? {} : { browser: browserState },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
}

const CONTACT_A = {
  id: 'c1', name: '沐遇露', nickname: '林深见露', avatar: 'https://img.test/myl.png',
  email: '', chatBg: '', dynamicBg: '', onlineStyle: '', roleCode: 1,
};
const CONTACT_B = {
  id: 'c2', name: '胡月月', nickname: '', avatar: '',
  email: '', chatBg: '', dynamicBg: '', onlineStyle: '', roleCode: 2,
};

let mountApp: App | null = null;
let mountEl: HTMLElement | null = null;

function mountBrowser(contacts: unknown[] = [CONTACT_A, CONTACT_B]): HTMLElement {
  // 显式播种浏览器夹具（运行时不再内置演示索引）。
  phoneStore.state = makeCard(contacts, createDemoBrowserState(1000));
  phoneStore.activeModule = 'browser';
  phoneStore.activeConversation = null;
  phoneStore.ready = true;
  mountEl = document.createElement('div');
  document.body.appendChild(mountEl);
  mountApp = createApp(BrowserView);
  mountApp.mount(mountEl);
  return mountEl;
}

function setValue(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function click(selector: string): void {
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) throw new Error(`找不到元素 ${selector}`);
  el.click();
}

function textOf(selector: string): string {
  return document.querySelector(selector)?.textContent?.trim() ?? '';
}

afterEach(() => {
  if (mountApp) {
    mountApp.unmount();
    mountApp = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  document.body.innerHTML = '';
  phoneStore.state = null;
  phoneStore.activeModule = null;
  phoneStore.activeConversation = null;
  phoneStore.ready = false;
  phoneStore.character = null;
});

describe('browser · 地址栏伪协议（旧 search:// + 新 www:// 别名）', () => {
  it('parseBrowserAddressInput：homepage / newtab / bookmarks / results?q= / 未知伪路径 / 普通词 / https', () => {
    // 首页：旧 search:// 与需求里的 www:// 等价
    expect(parseBrowserAddressInput('search://homepage')).toEqual({ kind: 'page', page: 'home', query: '' });
    expect(parseBrowserAddressInput('www://homepage')).toEqual({ kind: 'page', page: 'home', query: '' });
    expect(parseBrowserAddressInput('  WWW://HOMEPAGE  ')).toEqual({ kind: 'page', page: 'home', query: '' });
    expect(parseBrowserAddressInput('search://home')).toEqual({ kind: 'page', page: 'home', query: '' });

    // 新标签页 / 收藏夹
    expect(parseBrowserAddressInput('www://newtab')).toEqual({ kind: 'page', page: 'newtab', query: '' });
    expect(parseBrowserAddressInput('search://new-tab')).toEqual({ kind: 'page', page: 'newtab', query: '' });
    expect(parseBrowserAddressInput('www://bookmarks')).toEqual({ kind: 'page', page: 'bookmarks', query: '' });
    expect(parseBrowserAddressInput('search://favorites')).toEqual({ kind: 'page', page: 'bookmarks', query: '' });

    // 结果页：q= 支持 URL 编码与空值
    expect(parseBrowserAddressInput('search://results?q=海临二中 秋日祭')).toEqual({ kind: 'page', page: 'results', query: '海临二中 秋日祭' });
    expect(parseBrowserAddressInput('www://results?q=%E7%8C%AB%E5%92%96')).toEqual({ kind: 'page', page: 'results', query: '猫咖' });
    expect(parseBrowserAddressInput('www://search?q=a+b')).toEqual({ kind: 'page', page: 'results', query: 'a b' });
    // q= 为空 → 退回普通搜索（不生成空结果页）
    expect(parseBrowserAddressInput('www://results?q=')).toEqual({ kind: 'search', query: 'results?q=' });

    // 旧版存在但新版不做假页面的状态：loading / error
    expect(parseBrowserAddressInput('search://loading?q=abc')).toEqual({ kind: 'search', query: 'loading?q=abc' });
    expect(parseBrowserAddressInput('search://error')).toEqual({ kind: 'search', query: 'error' });

    // 普通词与真实 URL 都按本地搜索处理（不打开真实网页）
    expect(parseBrowserAddressInput('后门猫咖')).toEqual({ kind: 'search', query: '后门猫咖' });
    expect(parseBrowserAddressInput('https://school.example.test/a')).toEqual({ kind: 'search', query: 'https://school.example.test/a' });
    expect(parseBrowserAddressInput('   ')).toEqual({ kind: 'search', query: '' });
  });

  it('首页地址常量与 UI 状态机一致（旧版 search://homepage）', () => {
    expect(BROWSER_HOME_ADDRESS).toBe('search://homepage');
    expect(getBrowserAddress(createBrowserUiState())).toBe(BROWSER_HOME_ADDRESS);
  });

  it('首页搜索框接受 www://homepage、www://bookmarks、www://results?q= 伪地址', async () => {
    const el = mountBrowser();
    await nextTick();
    const input = () => el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement;

    // www://bookmarks → 收藏页
    setValue(input(), 'www://bookmarks');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-bookmarks"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://bookmarks');

    // www://results?q=… → 直接出结果页
    click('[data-sp-test="browser-tab-home"]');
    await nextTick();
    setValue(input(), 'www://results?q=%E5%90%8E%E9%97%A8%E7%8C%AB%E5%92%96');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-results-query"]')).toBe('后门猫咖');
    expect(el.querySelectorAll('[data-sp-test^="browser-result-"]').length).toBeGreaterThan(0);

    // www://homepage → 回首页，搜索框清空，且不写搜索历史
    const before = phoneStore.state?.modules
      ? ((phoneStore.state.modules as Record<string, unknown>).browser as { searches: unknown[] }).searches.length
      : 0;
    click('[data-sp-test="browser-tab-home"]');
    await nextTick();
    setValue(input(), 'www://homepage');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();
    expect(input().value).toBe('');
    const after = ((phoneStore.state!.modules as Record<string, unknown>).browser as { searches: unknown[] }).searches.length;
    expect(after).toBe(before);
    // 未把伪装协议当成搜索词写进历史
    const queries = ((phoneStore.state!.modules as Record<string, unknown>).browser as { searches: Array<{ query: string }> }).searches.map(item => item.query);
    expect(queries).not.toContain('www://homepage');
  });

  it('新标签页搜索框同样支持伪地址（www://bookmarks）', async () => {
    const el = mountBrowser();
    await nextTick();
    click('[data-sp-test="browser-tab-new"]');
    await nextTick();
    setValue(el.querySelector('[data-sp-test="browser-newtab-input"]') as HTMLInputElement, 'www://bookmarks');
    click('[data-sp-test="browser-newtab-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-bookmarks"]')).not.toBeNull();
    // 伪地址不该被判成「请输入搜索内容」
    expect(el.querySelector('[data-sp-test="browser-newtab-error"]')).toBeNull();
  });
});

describe('browser · 分享给联系人（旧版「分享给」弹层）', () => {
  it('getBrowserShareContacts 只读 profile.contacts，昵称优先、跳过空名与重复，不含群聊', () => {
    const card = makeCard([
      CONTACT_A,
      CONTACT_B,
      { id: 'c3', name: '无昵称', nickname: '', avatar: 'https://img.test/x.png' },
      { id: 'c4', name: '重复的人', nickname: '林深见露', avatar: '' },
      { id: 'c5', name: '', nickname: '', avatar: '' },
      null,
      'junk',
    ]);
    const contacts = getBrowserShareContacts(card);
    expect(contacts.map(item => item.name)).toEqual(['林深见露', '胡月月', '无昵称']);
    expect(contacts[0]!.avatar).toBe('https://img.test/myl.png');
    // 群聊不参与分享
    expect(contacts.map(item => item.name)).not.toContain('高二(3)班');
    // 坏输入安全返回空
    expect(getBrowserShareContacts(null)).toEqual([]);
    expect(getBrowserShareContacts({})).toEqual([]);
    expect(getBrowserShareContacts({ profile: { contacts: 'junk' } })).toEqual([]);
  });

  it('buildBrowserShareText 输出标题 / 预览 / 来源 / 链接（缺字段自动省略）', () => {
    const result: BrowserResultRecord = {
      id: 'r1', url: 'https://school.example.test/autumn-festival', title: '秋日祭指南',
      source: '海临二中官网', author: '学生会', publishedAt: '2026-12-22',
      preview: '本周五放学后开始。', content: '## 正文', imageAlt: '', query: '秋日祭',
      origin: 'demo', savedAt: 0,
    };
    expect(buildBrowserShareText(result)).toBe(
      ['秋日祭指南', '本周五放学后开始。', '来源：海临二中官网', 'https://school.example.test/autumn-festival'].join('\n'),
    );
    // 只有标题时不产生空行
    const minimal: BrowserResultRecord = { ...result, preview: '', source: '', url: '' };
    expect(buildBrowserShareText(minimal)).toBe('秋日祭指南');
    // 没有标题时用 URL 兜底
    const noTitle: BrowserResultRecord = { ...result, title: '', preview: '', source: '' };
    expect(buildBrowserShareText(noTitle)).toBe('https://school.example.test/autumn-festival\nhttps://school.example.test/autumn-festival');
  });

  it('详情页打开分享面板 → 列联系人 → 点人关闭面板并打开该私聊；无联系人显示空态', async () => {
    const el = mountBrowser();
    await nextTick();

    setValue(el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement, '海临二中 秋日祭');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    click('[data-sp-test="browser-result-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-detail"]')).not.toBeNull();

    // 打开分享面板
    click('[data-sp-test="browser-share-open"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-share-panel"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-share-panel"]')).toContain('分享给');
    // 联系人列表来自 profile.contacts（昵称优先）
    expect(el.querySelector('[data-sp-test="browser-share-contact-0"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-share-contact-0"]')).toContain('林深见露');
    expect(textOf('[data-sp-test="browser-share-contact-1"]')).toContain('胡月月');
    expect(el.querySelector('[data-sp-test="browser-share-close"]')).not.toBeNull();

    // 关闭面板
    click('[data-sp-test="browser-share-close"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-share-panel"]')).toBeNull();

    // 再打开后点联系人 → 面板关闭、跳到该私聊
    click('[data-sp-test="browser-share-open"]');
    await nextTick();
    click('[data-sp-test="browser-share-contact-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-share-panel"]')).toBeNull();
    expect(phoneStore.activeModule).toBe('messages');
    expect(phoneStore.activeConversation).toBe('林深见露');
    expect(textOf('[data-sp-test="browser-toast"]')).toContain('林深见露');
  });

  it('无联系人时分享面板显示「暂无联系人」；遮罩点击可关闭', async () => {
    const el = mountBrowser([]);
    await nextTick();
    setValue(el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement, '后门猫咖');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    click('[data-sp-test="browser-result-0"]');
    await nextTick();
    click('[data-sp-test="browser-share-open"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-share-empty"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-share-empty"]')).toBe('暂无联系人');
    // 离开详情页时分享面板一并关闭（不会残留）
    click('[data-sp-test="browser-back"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-share-panel"]')).toBeNull();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
  });
});

describe('browser · 首页逐字动画（旧版 ABSTRACT 0.12s 递增延迟）', () => {
  it('首页 8 个字母各自带 0.12s 递增 animationDelay，且 reduced-motion 下不隐藏', async () => {
    const el = mountBrowser();
    await nextTick();
    const letters = el.querySelectorAll('.br-logo-letter');
    expect(letters.length).toBe(8);
    expect(Array.from(letters).map(item => item.textContent).join('')).toBe('ABSTRACT');
    expect((letters[0] as HTMLElement).style.animationDelay).toBe('0s');
    expect((letters[7] as HTMLElement).style.animationDelay).toBe('0.84s');
    for (let index = 0; index < letters.length; index += 1) {
      // 浏览器把 0.00s 规范化为 0s；按秒数比较，避免依赖字符串格式。
      const seconds = Number.parseFloat((letters[index] as HTMLElement).style.animationDelay);
      expect(seconds).toBeCloseTo(0.12 * index, 5);
    }
  });
});

describe('browser · 不联网 / 不加载外部资源（静态约束）', () => {
  const moduleDir = path.resolve(__dirname, '..', 'src', 'modules', 'browser');

  function readAll(): string {
    return fs
      .readdirSync(moduleDir, { withFileTypes: true })
      .filter(entry => entry.isFile() && /\.(ts|vue)$/.test(entry.name))
      .map(entry => fs.readFileSync(path.join(moduleDir, entry.name), 'utf8'))
      .join('\n');
  }

  it('浏览器源码没有 fetch / XMLHttpRequest / iframe / 外链图片', () => {
    const text = readAll();
    expect(text).not.toMatch(/\bfetch\s*\(/);
    expect(text).not.toMatch(/XMLHttpRequest/);
    expect(text).not.toMatch(/<iframe/i);
    // 演示索引里的 url 是可点击展示文本；但不得出现真实外链图片资源标签
    expect(text).not.toMatch(/<img[^>]+src\s*=\s*["']https?:/i);
    expect(text).not.toMatch(/api\.vkeys\.cn|openai\.com\/v1/i);
  });
});
