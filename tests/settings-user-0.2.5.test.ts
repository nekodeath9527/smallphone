import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

/**
 * 设置 · 用户数据（0.2.5 真正可编辑版）：
 * 字段保存 → state.profile.user；字体库增删 → state.assets.fonts；
 * 保存 / 删除字体后调用 applyLegacyBeautify；重新挂载后数据仍在。
 */

const { state } = vi.hoisted(() => ({
  state: {
    saves: 0,
    appState: null as any,
  },
}));

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  return {
    ...actual,
    phoneStore: {
      get state() {
        return state.appState;
      },
      activeModule: null,
      visible: true,
      ready: true,
      error: null,
      saveError: null,
    },
    scheduleSave: () => {
      state.saves += 1;
    },
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

vi.mock('../src/app/beautify', () => ({
  applyLegacyBeautify: vi.fn(),
}));

import UserPage from '../src/modules/settings/ui/UserPage.vue';
import { applyLegacyBeautify } from '../src/app/beautify';

function makeState() {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'user',
        name: '{{user}}',
        nickname: '机主',
        avatar: 'https://example.test/me.png',
        email: 'me@example.test',
        bio: '旧简介',
        state: '在线',
        phoneBg: 'https://example.test/phone.png',
        chatListBg: '',
        font: '字体甲',
        roleCode: 0,
      },
      contacts: [],
      groups: [],
    },
    assets: {
      backgrounds: ['https://example.test/bg-a.png', 'https://example.test/bg-b.png'],
      randomAvatars: ['https://example.test/av-a.png', 'https://example.test/av-b.png'],
      fonts: [
        { name: '字体甲', url: 'https://example.test/font-a.css' },
        { name: '字体乙', url: 'https://example.test/font-b.css' },
      ],
      music: [],
      stickers: [],
      map: {},
    },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  };
}

type State = ReturnType<typeof makeState>;

const cleanups: Array<() => void> = [];

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
  document.body.innerHTML = '';
});

beforeEach(() => {
  state.saves = 0;
  state.appState = makeState();
  vi.mocked(applyLegacyBeautify).mockClear();
});

async function flush(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function mountPage() {
  const host = document.createElement('div');
  document.body.append(host);
  const app: App = createApp(UserPage);
  app.mount(host);
  await flush();
  let disposed = false;
  const unmount = (): void => {
    if (disposed) return;
    disposed = true;
    app.unmount();
    host.remove();
  };
  cleanups.push(unmount);
  return { host, app, unmount };
}

function currentState(): State {
  return state.appState as State;
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

function byAttr(root: ParentNode, hook: string, attr: string, value: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"][${attr}="${value}"]`);
}

async function setInput(el: Element | null, value: string): Promise<void> {
  const input = el as HTMLInputElement | HTMLTextAreaElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
}

async function setSelect(el: Element | null, value: string): Promise<void> {
  const select = el as HTMLSelectElement;
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await flush();
}

async function click(el: Element | null): Promise<void> {
  (el as HTMLElement).click();
  await flush();
}

describe('设置 · 用户数据（0.2.5）', () => {
  it('渲染用户数据子页：根钩子与全部字段初始值正确', async () => {
    const { host } = await mountPage();
    const root = q(host, 'settings-subpage');
    expect(root).not.toBeNull();
    expect(root!.getAttribute('data-settings-page')).toBe('user');
    expect((q(host, 'user-avatar') as HTMLInputElement).value).toBe('https://example.test/me.png');
    expect((q(host, 'user-field-name') as HTMLInputElement).value).toBe('{{user}}');
    expect((q(host, 'user-field-nickname') as HTMLInputElement).value).toBe('机主');
    expect((q(host, 'user-field-id') as HTMLInputElement).value).toBe('user');
    expect((q(host, 'user-field-email') as HTMLInputElement).value).toBe('me@example.test');
    expect((q(host, 'user-field-state') as HTMLInputElement).value).toBe('在线');
    expect((q(host, 'user-field-bio') as HTMLTextAreaElement).value).toBe('旧简介');
    expect((q(host, 'user-field-phoneBg') as HTMLInputElement).value).toBe('https://example.test/phone.png');
    expect((q(host, 'user-field-chatListBg') as HTMLInputElement).value).toBe('');
    expect((q(host, 'user-field-font') as HTMLSelectElement).value).toBe('字体甲');
    expect(host.querySelectorAll('[data-sp-test="user-font-item"]').length).toBe(2);
    expect(q(host, 'user-font-add-name')).not.toBeNull();
  });

  it('没有角色卡状态时显示空态提示，不抛错', async () => {
    state.appState = null;
    const { host } = await mountPage();
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('user');
    expect(q(host, 'user-empty')).not.toBeNull();
    expect(q(host, 'user-save')).toBeNull();
    expect(host.querySelectorAll('input, select, textarea').length).toBe(0);
  });

  it('修改用户字段 / 头像 / 背景后保存写回 state，调用 beautify 并 scheduleSave；重挂载仍在', async () => {
    const { host, unmount } = await mountPage();
    await setInput(q(host, 'user-field-name'), '林知夏');
    await setInput(q(host, 'user-field-nickname'), '夏夏');
    await setInput(q(host, 'user-field-id'), 'linzhixia');
    await setInput(q(host, 'user-field-email'), 'xia@example.test');
    await setInput(q(host, 'user-field-state'), '忙碌');
    await setInput(q(host, 'user-field-bio'), '新的个人简介');
    await setInput(q(host, 'user-avatar'), 'https://example.test/new-avatar.png');
    await setInput(q(host, 'user-field-phoneBg'), 'https://example.test/new-phone.png');
    await setInput(q(host, 'user-field-chatListBg'), 'https://example.test/new-list.png');
    await click(q(host, 'user-save'));

    const user = currentState().profile.user;
    expect(user.name).toBe('林知夏');
    expect(user.nickname).toBe('夏夏');
    expect(user.id).toBe('linzhixia');
    expect(user.email).toBe('xia@example.test');
    expect(user.state).toBe('忙碌');
    expect(user.bio).toBe('新的个人简介');
    expect(user.avatar).toBe('https://example.test/new-avatar.png');
    expect(user.phoneBg).toBe('https://example.test/new-phone.png');
    expect(user.chatListBg).toBe('https://example.test/new-list.png');
    expect(state.saves).toBe(1);
    expect(applyLegacyBeautify).toHaveBeenCalledTimes(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存');

    unmount();
    const second = await mountPage();
    expect((q(second.host, 'user-field-name') as HTMLInputElement).value).toBe('林知夏');
    expect((q(second.host, 'user-field-nickname') as HTMLInputElement).value).toBe('夏夏');
    expect((q(second.host, 'user-field-bio') as HTMLTextAreaElement).value).toBe('新的个人简介');
    expect((q(second.host, 'user-avatar') as HTMLInputElement).value).toBe('https://example.test/new-avatar.png');
    expect((q(second.host, 'user-field-phoneBg') as HTMLInputElement).value).toBe('https://example.test/new-phone.png');
    expect((q(second.host, 'user-field-chatListBg') as HTMLInputElement).value).toBe('https://example.test/new-list.png');
  });

  it('未改动保存不写状态；重置丢弃草稿回到已保存数据', async () => {
    const { host } = await mountPage();
    await click(q(host, 'user-save'));
    expect(state.saves).toBe(0);
    expect(applyLegacyBeautify).not.toHaveBeenCalled();
    expect(q(host, 'settings-notice')?.textContent).toContain('没有改动');

    await setInput(q(host, 'user-field-nickname'), '临时草稿');
    await click(q(host, 'user-reset'));
    expect((q(host, 'user-field-nickname') as HTMLInputElement).value).toBe('机主');
    expect(currentState().profile.user.nickname).toBe('机主');
    expect(state.saves).toBe(0);
  });

  it('头像 / 背景可从随机头像库、背景库中一键选择并保存', async () => {
    const { host } = await mountPage();
    await click(q(host, 'user-avatar-option'));
    expect((q(host, 'user-avatar') as HTMLInputElement).value).toBe('https://example.test/av-a.png');

    const bgOption = byAttr(host, 'user-bg-option', 'data-field', 'phoneBg');
    await click(bgOption);
    expect((q(host, 'user-field-phoneBg') as HTMLInputElement).value).toBe('https://example.test/bg-a.png');

    const listOption = byAttr(host, 'user-bg-option', 'data-field', 'chatListBg');
    await click(listOption);
    await click(q(host, 'user-save'));
    expect(currentState().profile.user.avatar).toBe('https://example.test/av-a.png');
    expect(currentState().profile.user.phoneBg).toBe('https://example.test/bg-a.png');
    expect(currentState().profile.user.chatListBg).toBe('https://example.test/bg-a.png');
    expect(state.saves).toBe(1);
  });

  it('添加字体（名称 + CSS URL）→ 保存后 user.font 生效；删除当前字体清空 user.font 并再次应用美化', async () => {
    const { host, unmount } = await mountPage();
    await setInput(q(host, 'user-font-add-name'), '字体丙');
    await setInput(q(host, 'user-font-add-url'), 'https://example.test/font-c.css');
    await click(q(host, 'user-font-add'));

    expect(currentState().assets.fonts.map(font => font.name)).toEqual(['字体甲', '字体乙', '字体丙']);
    expect(state.saves).toBe(1);
    expect((q(host, 'user-field-font') as HTMLSelectElement).value).toBe('字体丙');
    expect(q(host, 'settings-notice')?.textContent).toContain('已添加字体');

    await click(q(host, 'user-save'));
    expect(currentState().profile.user.font).toBe('字体丙');
    expect(state.saves).toBe(2);
    expect(applyLegacyBeautify).toHaveBeenCalled();

    unmount();
    const second = await mountPage();
    expect((q(second.host, 'user-field-font') as HTMLSelectElement).value).toBe('字体丙');
    expect(byAttr(second.host, 'user-font-item', 'data-font-name', '字体丙')).not.toBeNull();

    const removeBtn = byAttr(second.host, 'user-font-remove', 'data-font-name', '字体丙');
    await click(removeBtn);
    expect(currentState().assets.fonts.some(font => font.name === '字体丙')).toBe(true);
    expect(q(second.host, 'settings-notice')?.textContent).toContain('确认删除');

    await click(byAttr(second.host, 'user-font-remove', 'data-font-name', '字体丙'));
    expect(currentState().assets.fonts.some(font => font.name === '字体丙')).toBe(false);
    expect(currentState().profile.user.font).toBe('');
    expect(state.saves).toBe(3);
    expect(applyLegacyBeautify).toHaveBeenCalledTimes(3);
    expect((q(second.host, 'user-field-font') as HTMLSelectElement).value).toBe('');
    expect(byAttr(second.host, 'user-font-item', 'data-font-name', '字体丙')).toBeNull();
    expect(q(second.host, 'settings-notice')?.textContent).toContain('已删除字体');

    second.unmount();
    const third = await mountPage();
    expect((q(third.host, 'user-field-font') as HTMLSelectElement).value).toBe('');
    expect(byAttr(third.host, 'user-font-item', 'data-font-name', '字体丙')).toBeNull();
    expect(currentState().assets.fonts.map(font => font.name)).toEqual(['字体甲', '字体乙']);
  });

  it('粘贴 CSS 自动解析 @import 与 font-family；解析结果写入字体库', async () => {
    const { host } = await mountPage();
    await setInput(
      q(host, 'user-font-add-css'),
      '@import url("https://example.test/font-d.css");\n@font-face { font-family: "字体丁"; src: url("https://example.test/font-d.woff2"); }',
    );
    await click(q(host, 'user-font-add'));

    const added = currentState().assets.fonts.find(font => font.name === '字体丁');
    expect(added).toEqual({ name: '字体丁', url: 'https://example.test/font-d.css' });
    expect((q(host, 'user-field-font') as HTMLSelectElement).value).toBe('字体丁');
    expect(state.saves).toBe(1);

    await click(q(host, 'user-save'));
    expect(currentState().profile.user.font).toBe('字体丁');
    expect(applyLegacyBeautify).toHaveBeenCalled();
  });

  it('把整段 CSS 粘贴进链接框也能解析（@import + font-family，名称留空）', async () => {
    const { host } = await mountPage();
    await setInput(
      q(host, 'user-font-add-url'),
      "@import 'https://example.test/font-e.css';\nfont-family: '字体戊', sans-serif;",
    );
    await click(q(host, 'user-font-add'));
    expect(currentState().assets.fonts.find(font => font.name === '字体戊')).toEqual({
      name: '字体戊',
      url: 'https://example.test/font-e.css',
    });
    expect((q(host, 'user-font-add-url') as HTMLInputElement).value).toBe('');
    expect((q(host, 'user-font-add-css') as HTMLTextAreaElement).value).toBe('');
  });

  it('同名更新链接、重复添加不改库、无效输入报错且不保存', async () => {
    const { host } = await mountPage();
    await setInput(q(host, 'user-font-add-name'), '字体甲');
    await setInput(q(host, 'user-font-add-url'), 'https://example.test/font-a-v2.css');
    await click(q(host, 'user-font-add'));
    expect(currentState().assets.fonts).toHaveLength(2);
    expect(currentState().assets.fonts[0]).toEqual({ name: '字体甲', url: 'https://example.test/font-a-v2.css' });
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已更新字体');

    // 同一名称 + 同一链接：不再保存。
    await setInput(q(host, 'user-font-add-name'), '字体甲');
    await setInput(q(host, 'user-font-add-url'), 'https://example.test/font-a-v2.css');
    await click(q(host, 'user-font-add'));
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已在字体库中');

    // 缺名称 / 缺链接 / 危险协议：报错且不写。
    await click(q(host, 'user-font-add'));
    expect(q(host, 'settings-notice')?.textContent).toContain('请填写');
    await setInput(q(host, 'user-font-add-name'), '坏字体');
    await setInput(q(host, 'user-font-add-url'), 'javascript:alert(1)');
    await click(q(host, 'user-font-add'));
    expect(q(host, 'settings-notice')?.textContent).toContain('格式不正确');
    expect(currentState().assets.fonts.some(font => font.name === '坏字体')).toBe(false);
    expect(state.saves).toBe(1);
  });

  it('删除非当前字体不影响 user.font；两步确认期间数据不变', async () => {
    const { host } = await mountPage();
    const removeBtn = byAttr(host, 'user-font-remove', 'data-font-name', '字体乙');
    await click(removeBtn);
    expect(currentState().assets.fonts.map(font => font.name)).toEqual(['字体甲', '字体乙']);
    expect(state.saves).toBe(0);
    await click(byAttr(host, 'user-font-remove', 'data-font-name', '字体乙'));
    expect(currentState().assets.fonts.map(font => font.name)).toEqual(['字体甲']);
    expect(currentState().profile.user.font).toBe('字体甲');
    expect(state.saves).toBe(1);
    expect(applyLegacyBeautify).toHaveBeenCalledTimes(1);
  });

  it('切换字体下拉只改草稿，保存后写入 user.font', async () => {
    const { host } = await mountPage();
    await setSelect(q(host, 'user-field-font'), '字体乙');
    expect(currentState().profile.user.font).toBe('字体甲');
    await click(q(host, 'user-save'));
    expect(currentState().profile.user.font).toBe('字体乙');
    expect(state.saves).toBe(1);
    expect(applyLegacyBeautify).toHaveBeenCalledTimes(1);
  });
});
