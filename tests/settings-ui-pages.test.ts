import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import SettingsApp from '../src/modules/settings/ui/SettingsApp.vue';
import { SETTINGS_PAGES } from '../src/modules/settings/menu';

/**
 * 设置页 UI：菜单 → 15 个子页 + 模块开关。
 * 可编辑项写状态 / localStorage；只读项展示真实数据；不可照搬页如实说明。
 */

const { state } = vi.hoisted(() => ({
  state: {
    saves: 0,
    openedModules: [] as string[],
    appState: {
      profile: {
        user: {
          id: 'user',
          name: '{{user}}',
          nickname: '老猫',
          email: 'user@example.com',
          bio: '',
          state: '在线',
          font: 'LXGW WenKai',
          roleCode: 0,
          avatar: '',
          phoneBg: 'https://example.test/bg.png',
          chatListBg: '',
        },
        contacts: [
          { id: 'xmn', name: '汐绵奈', nickname: '奈奈', roleCode: 1, avatar: 'https://example.test/a.jpg' },
          { id: 'myl', name: '沐遇露', nickname: '林深见露', roleCode: 2, avatar: '' },
        ],
        groups: [
          { id: 'g1', name: '高二(3)班', avatar: '', mainMembers: ['{{user}}', '沐遇露'], otherMembers: '3班的同学' },
        ],
      },
      assets: {
        randomAvatars: ['https://example.test/r1.png'],
        backgrounds: ['https://example.test/bg1.jpg'],
        fonts: [{ name: 'LXGW WenKai', url: 'https://example.test/f.css' }],
        music: [{ title: '晴天', artist: '周杰伦', url: 'https://example.test/1.mp3' }],
        stickers: [{ name: '小猫撒花', url: 'https://example.test/s1.gif' }],
        map: {
          name: '海临市',
          districts: [{ position: 1, name: '海临二中', icon: 'school', subLocations: [{ position: 1, name: '图书馆', icon: '' }] }],
        },
      },
      settings: { enabledModules: { forum: false } as Record<string, boolean> },
      modules: {
        messages: { records: [] },
        prompts: {},
        camera: { photos: [] },
        live: { rooms: [] },
      },
      updatedAt: 0,
    },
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
    openModule: (id: string) => {
      state.openedModules.push(id);
    },
    openConversation: () => {},
    saveNow: () => {},
  };
});

async function mount() {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(SettingsApp);
  app.mount(host);
  await nextTick();
  await nextTick();
  return { host, app };
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

beforeEach(() => {
  state.saves = 0;
  state.openedModules.length = 0;
  state.appState.profile.user.nickname = '老猫';
  state.appState.settings.enabledModules = { forum: false };
  try {
    localStorage.clear();
  } catch {
    // 忽略
  }
});

describe('设置页 · 菜单与子页导航', () => {
  it('菜单列出 16 项（旧版 15 项 + 模块开关）', async () => {
    const { host, app } = await mount();
    for (const page of SETTINGS_PAGES) {
      expect(q(host, `settings-row-${page.id}`), page.id).not.toBeNull();
    }
    expect(q(host, 'settings-title')?.textContent).toBe('设置');
    expect(q(host, 'version')).not.toBeNull();
    app.unmount();
  });

  it('点用户数据进入子页，标题变「用户数据」，返回回菜单', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-user')!.click();
    await nextTick();
    expect(q(host, 'settings-title')?.textContent).toBe('用户数据');
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('user');
    expect(q(host, 'user-field-nickname')).not.toBeNull();

    q(host, 'settings-back')!.click();
    await nextTick();
    expect(q(host, 'settings-title')?.textContent).toBe('设置');
    expect(q(host, 'settings-row-user')).not.toBeNull();
    app.unmount();
  });

  it('每个数据 / 配置 / 外观子页都能打开并渲染内容', async () => {
    const { host, app } = await mount();
    for (const id of ['characters', 'avatars', 'music', 'stickers', 'character-images', 'map', 'api', 'imagegen', 'preset', 'worldbook', 'auto-reply', 'chat-css', 'other', 'modules']) {
      q(host, `settings-row-${id}`)!.click();
      await nextTick();
      const sub = q(host, 'settings-subpage');
      expect(sub, id).not.toBeNull();
      expect(sub!.getAttribute('data-settings-page')).toBe(id);
      q(host, 'settings-back')!.click();
      await nextTick();
    }
    app.unmount();
  });

  it('「插入世界书提示词」打开独立可编辑页（不再只跳提示词模块）', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-prompts-insert')!.click();
    await nextTick();
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('prompts-insert');
    // 单测环境没有 SillyTavern 世界书 API：显示如实空态，不伪装已读写。
    // 真酒馆里的读/写/保存由 settings-worldbook-0.2.5.test.ts 的注入假 API 覆盖。
    expect(q(host, 'promptinsert-empty')).not.toBeNull();
    expect(q(host, 'promptinsert-empty')?.textContent).toContain('无法连接酒馆世界书接口');
    expect(q(host, 'promptinsert-read')).not.toBeNull();
    app.unmount();
  });
});

describe('设置页 · 可编辑项', () => {
  it('用户数据：改网名后保存写回 profile.user 并只保存一次', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-user')!.click();
    await nextTick();
    const input = q(host, 'user-field-nickname') as HTMLInputElement;
    input.value = '新网名';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    q(host, 'user-save')!.click();
    await nextTick();
    expect(state.appState.profile.user.nickname).toBe('新网名');
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存');
    app.unmount();
  });

  it('用户数据：没改动时保存不写状态', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-user')!.click();
    await nextTick();
    q(host, 'user-save')!.click();
    await nextTick();
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('没有改动');
    app.unmount();
  });

  it('聊天气泡：写入 localStorage 旧键并提示', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-chat-css')!.click();
    await nextTick();
    const area = q(host, 'css-text') as HTMLTextAreaElement;
    area.value = '.msg-bubble { background: rgb(1, 2, 3); }';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    // 裸选择器会被自动补作用域（与旧版「写 .chat-detail 即可」同一套规则）。
    expect(q(host, 'css-preview')?.textContent).toContain('.phone-wrapper');
    q(host, 'css-save')!.click();
    await nextTick();
    const saved = JSON.parse(localStorage.getItem('phone_chat_custom_css') ?? '{}');
    expect(saved.cssText).toContain('rgb(1, 2, 3)');
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存');
    app.unmount();
  });

  it('其他设置：正文卡片默认展开写 localStorage 旧键 ab-phone-v4-expand', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-other')!.click();
    await nextTick();
    const box = q(host, 'card-pref-forum') as HTMLInputElement;
    // 正文卡片默认展开（新默认），复选框默认勾选；取消勾选 → 显式收起。
    expect(box.checked).toBe(true);
    box.checked = false;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(JSON.parse(localStorage.getItem('ab-phone-v4-expand') ?? '{}')).toEqual({ forum: false });
    app.unmount();
  });

  it('模块开关：勾掉一个模块写 settings.enabledModules 并保存', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-modules')!.click();
    await nextTick();
    const toggle = q(host, 'toggle-messages') as HTMLInputElement;
    expect(toggle.checked).toBe(true);
    toggle.checked = false;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(state.appState.settings.enabledModules.messages).toBe(false);
    expect(state.saves).toBe(1);
    app.unmount();
  });
});

describe('设置页 · 数据与配置子页（可编辑）', () => {
  it('角色图片库：三页签 + 空态', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-character-images')!.click();
    await nextTick();
    expect(q(host, 'image-tab-chat')).not.toBeNull();
    expect(q(host, 'image-tab-live')).not.toBeNull();
    expect(q(host, 'image-tab-common')).not.toBeNull();
    expect(q(host, 'image-total')?.textContent).toContain('0');
    q(host, 'image-tab-live')!.click();
    await nextTick();
    expect(q(host, 'image-tab-live')?.getAttribute('aria-selected')).toBe('true');
    app.unmount();
  });

  it('地图数据：真实地图名 / 地区 / 子地点进入可编辑输入框', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-map')!.click();
    await nextTick();
    expect((q(host, 'map-name') as HTMLInputElement).value).toBe('海临市');
    expect((q(host, 'map-district-name') as HTMLInputElement).value).toBe('海临二中');
    expect((q(host, 'map-sublocation-name') as HTMLInputElement).value).toBe('图书馆');
    app.unmount();
  });

  it('API 配置：旧“说明页”改为真实表单，可直接填写 URL / Key 并保存', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-api')!.click();
    await nextTick();
    expect(q(host, 'info-note')).toBeNull();
    expect(q(host, 'api-primary-url')).not.toBeNull();
    expect(q(host, 'api-primary-key')).not.toBeNull();
    expect(q(host, 'api-save')).not.toBeNull();

    const url = q(host, 'api-primary-url') as HTMLInputElement;
    url.value = 'https://api.example.test/v1';
    url.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    q(host, 'api-save')!.click();
    await nextTick();
    const saved = JSON.parse(localStorage.getItem('phone_api_config') ?? '{}');
    expect(saved.primary.url).toBe('https://api.example.test/v1');
    expect(q(host, 'settings-notice')?.textContent).toContain('保存');
    app.unmount();
  });

  it('角色数据：列表可进编辑详情，所有关键字段都是可编辑输入框', async () => {
    const { host, app } = await mount();
    q(host, 'settings-row-characters')!.click();
    await nextTick();
    expect(q(host, 'settings-subpage')?.textContent).toContain('奈奈');
    expect(q(host, 'characters-add-contact')).not.toBeNull();
    expect(q(host, 'characters-add-group')).not.toBeNull();
    q(host, 'characters-contact')!.click();
    await nextTick();
    expect((q(host, 'character-name') as HTMLInputElement).value).toBe('汐绵奈');
    expect((q(host, 'character-nickname') as HTMLInputElement).value).toBe('奈奈');
    expect(q(host, 'character-online-style')).not.toBeNull();
    expect(q(host, 'character-save')).not.toBeNull();
    app.unmount();
  });
});
