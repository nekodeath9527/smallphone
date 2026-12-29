import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import SettingsApp from '../src/modules/settings/ui/SettingsApp.vue';
import { reloadDisplaySettings } from '../src/app/display-settings';

/**
 * 0.2.5 设置页集成测试：通过真正的「设置 → 子页」导航进入每个可编辑页，
 * 验证旧版可设置项已从只读/说明页变成可编辑并写入 state / localStorage。
 * 每页更细的边界由各 settings-*-0.2.5.test.ts 覆盖。
 */

const { state } = vi.hoisted(() => {
  function freshState() {
    return {
      profile: {
        user: {
          id: 'user', name: '{{user}}', nickname: '老猫', email: 'user@example.com', bio: '', state: '在线',
          font: 'LXGW WenKai', roleCode: 0, avatar: '', phoneBg: 'https://example.test/bg.png', chatListBg: '',
        },
        contacts: [
          { id: 'xmn', name: '汐绵奈', nickname: '奈奈', roleCode: 1, avatar: 'https://example.test/a.jpg', onlineStyle: '短句' },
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
      settings: { enabledModules: { forum: false } as Record<string, boolean> } as Record<string, unknown>,
      modules: { messages: { records: [] }, prompts: {}, camera: { photos: [] }, live: { rooms: [] } },
      updatedAt: 0,
    };
  }
  return { state: { saves: 0, appState: freshState() as any, freshState } };
});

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
function qa(root: ParentNode, hook: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-sp-test="${hook}"]`));
}

async function settle(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function open(host: HTMLElement, id: string): Promise<void> {
  q(host, `settings-row-${id}`)!.click();
  await settle();
}

async function setInput(el: HTMLElement | null, value: string): Promise<void> {
  if (!el) throw new Error('setInput: element not found');
  const input = el as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
}

async function click(el: HTMLElement | null): Promise<void> {
  if (!el) throw new Error('click: element not found');
  el.click();
  await settle();
}

beforeEach(() => {
  state.saves = 0;
  state.appState = state.freshState();
  localStorage.clear();
  reloadDisplaySettings();
  document.body.innerHTML = '';
});

describe('设置页集成 · 旧版可设置项都能编辑并保存（0.2.5）', () => {
  it('角色数据：新增联系人（自动角色码）→ 编辑姓名/网名/线上风格 → 保存写回角色卡', async () => {
    const { host, app } = await mount();
    await open(host, 'characters');
    expect(q(host, 'characters-add-contact')).not.toBeNull();

    await click(q(host, 'characters-add-contact'));
    // 新增后直接进入编辑视图
    await setInput(q(host, 'character-name'), '转学生小北');
    await setInput(q(host, 'character-nickname'), '小北');
    await setInput(q(host, 'character-online-style'), '短句、爱发表情');
    await click(q(host, 'character-save'));

    const added = state.appState.profile.contacts.find((c: any) => c.nickname === '小北');
    expect(added).toBeTruthy();
    expect(added.name).toBe('转学生小北');
    expect(added.onlineStyle).toBe('短句、爱发表情');
    expect(added.roleCode).toBe(3);
    expect(state.saves).toBeGreaterThan(0);
    expect(q(host, 'settings-notice')?.textContent).toMatch(/保存|已/);
    app.unmount();
  });

  it('角色数据：可编辑群聊名称 / 其他成员 / 简介；重要成员可多选', async () => {
    const { host, app } = await mount();
    await open(host, 'characters');
    await click(q(host, 'characters-group'));

    await setInput(q(host, 'group-name'), '高三(1)班');
    await setInput(q(host, 'group-other-members'), '任课老师');
    await setInput(q(host, 'group-description'), '毕业班群聊');
    const members = qa(host, 'group-main-member');
    expect(members.length).toBeGreaterThanOrEqual(3);
    await click(members.find(el => el.getAttribute('data-member') === '汐绵奈') ?? null);
    await click(q(host, 'group-save'));

    const group = state.appState.profile.groups[0];
    expect(group.name).toBe('高三(1)班');
    expect(group.otherMembers).toBe('任课老师');
    expect(group.description).toBe('毕业班群聊');
    expect(group.mainMembers).toContain('汐绵奈');
    expect(group.mainMembers[0]).toBe('{{user}}');
    app.unmount();
  });

  it('头像背景库：添加随机头像与背景、删除（两步确认）、保存写回 assets', async () => {
    const { host, app } = await mount();
    await open(host, 'avatars');

    await setInput(q(host, 'avatars-add-input'), 'https://example.test/new-avatar.png');
    await click(q(host, 'avatars-add'));
    expect(state.appState.assets.randomAvatars).toContain('https://example.test/new-avatar.png');

    await setInput(q(host, 'backgrounds-add-input'), 'https://example.test/new-bg.jpg');
    await click(q(host, 'backgrounds-add'));
    expect(state.appState.assets.backgrounds).toContain('https://example.test/new-bg.jpg');

    // 两步删除：第一次只进入待确认，第二次才真删。
    const before = state.appState.assets.randomAvatars.length;
    await click(q(host, 'avatars-remove'));
    expect(state.appState.assets.randomAvatars.length).toBe(before);
    await click(q(host, 'avatars-remove'));
    expect(state.appState.assets.randomAvatars.length).toBe(before - 1);
    expect(state.saves).toBeGreaterThan(0);
    app.unmount();
  });

  it('音乐库：添加曲目 → 编辑标题/歌手/链接 → 上移 → 删除；写回 assets.music', async () => {
    const { host, app } = await mount();
    await open(host, 'music');

    await setInput(q(host, 'music-title-input'), '新歌');
    await setInput(q(host, 'music-artist-input'), '歌手甲');
    await setInput(q(host, 'music-url-input'), 'https://example.test/new.mp3');
    await click(q(host, 'music-add'));
    expect(state.appState.assets.music.map((m: any) => m.title)).toContain('新歌');

    // 点第二行进入编辑，改标题并保存。
    await click(qa(host, 'music-row')[1] ?? null);
    await setInput(q(host, 'music-edit-title'), '改过的歌');
    await click(q(host, 'music-edit-save'));
    expect(state.appState.assets.music[1].title).toBe('改过的歌');

    await click(qa(host, 'music-move-up')[1] ?? null);
    expect(state.appState.assets.music[0].title).toBe('改过的歌');

    const before = state.appState.assets.music.length;
    await click(qa(host, 'music-remove')[0] ?? null);
    await click(qa(host, 'music-remove')[0] ?? null);
    expect(state.appState.assets.music.length).toBe(before - 1);
    app.unmount();
  });

  it('表情包库：添加通用表情包并写回 assets.stickers', async () => {
    const { host, app } = await mount();
    await open(host, 'stickers');
    await setInput(q(host, 'stickers-add-url'), 'https://example.test/new-sticker.png');
    await setInput(q(host, 'stickers-add-name'), '新表情');
    await click(q(host, 'stickers-add'));
    await click(q(host, 'stickers-save'));
    expect(state.appState.assets.stickers).toContainEqual({ name: '新表情', url: 'https://example.test/new-sticker.png' });
    expect(state.saves).toBeGreaterThan(0);
    app.unmount();
  });

  it('地图数据：改地图名、添加地区并改地区名，保存写回 assets.map', async () => {
    const { host, app } = await mount();
    await open(host, 'map');
    await setInput(q(host, 'map-name'), '新海临市');
    await click(q(host, 'map-add-district'));
    const names = qa(host, 'map-district-name');
    await setInput(names[names.length - 1] ?? null, '旧城区');
    await click(q(host, 'map-save'));
    expect(state.appState.assets.map.name).toBe('新海临市');
    expect(state.appState.assets.map.districts.some((d: any) => d.name === '旧城区')).toBe(true);
    expect(state.saves).toBeGreaterThan(0);
    app.unmount();
  });

  it('API 配置：从说明页改为可写表单，保存到旧 localStorage 键并保留主/副 API 字段', async () => {
    const { host, app } = await mount();
    await open(host, 'api');
    await setInput(q(host, 'api-primary-url'), 'https://api.example.test/v1');
    await setInput(q(host, 'api-primary-key'), 'sk-test');
    await setInput(q(host, 'api-primary-model'), 'gpt-test');
    await click(q(host, 'api-save'));
    const saved = JSON.parse(localStorage.getItem('phone_api_config') ?? '{}');
    expect(saved.primary.url).toBe('https://api.example.test/v1');
    expect(saved.primary.key).toBe('sk-test');
    expect(saved.primary.model).toBe('gpt-test');
    expect(q(host, 'settings-notice')?.textContent).toMatch(/保存/);
    app.unmount();
  });

  it('绘图配置：可写 API 地址并保存到旧键 phone_novelai_config', async () => {
    const { host, app } = await mount();
    await open(host, 'imagegen');
    await setInput(q(host, 'imagegen-url-primary'), 'https://image.example.test');
    await setInput(q(host, 'imagegen-key-primary'), 'pst-test');
    await click(q(host, 'imagegen-save'));
    const saved = JSON.parse(localStorage.getItem('phone_novelai_config') ?? '{}');
    expect(saved.novelai.url).toBe('https://image.example.test');
    expect(saved.novelai.key).toBe('pst-test');
    expect(q(host, 'settings-notice')?.textContent).toMatch(/保存/);
    app.unmount();
  });

  it('预设配置：新建预设 → 改提示词块 → 保存到旧键 phone_presets', async () => {
    const { host, app } = await mount();
    await open(host, 'preset');
    await click(q(host, 'preset-new'));
    await setInput(q(host, 'preset-block-format-content'), '集成测试的格式指导');
    await click(q(host, 'preset-save'));
    const saved = JSON.parse(localStorage.getItem('phone_presets') ?? '{}');
    expect(saved.activePresetId).toBeTruthy();
    const active = saved.presets.find((p: any) => p.id === saved.activePresetId);
    expect(active.blocks.find((b: any) => b.id === 'format').content).toBe('集成测试的格式指导');
    app.unmount();
  });

  it('自动回复：开关可编辑，保存到 state.settings.autoReply；重挂载后仍在', async () => {
    const { host, app } = await mount();
    await open(host, 'auto-reply');
    const toggle = q(host, 'autoreply-toggle-private_chat') as HTMLInputElement;
    expect(toggle).not.toBeNull();
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
    await click(q(host, 'autoreply-save'));
    expect((state.appState.settings.autoReply as any).enabledApps.private_chat).toBe(true);
    expect(state.saves).toBeGreaterThan(0);
    app.unmount();

    const second = await mount();
    await open(second.host, 'auto-reply');
    expect((q(second.host, 'autoreply-toggle-private_chat') as HTMLInputElement).checked).toBe(true);
    second.app.unmount();
  });

  it('其他设置：正文卡片展开 + 显示设置 + 历史楼层数量都写 localStorage 旧键', async () => {
    const { host, app } = await mount();
    await open(host, 'other');

    const cardPref = q(host, 'card-pref-forum') as HTMLInputElement;
    cardPref.checked = true;
    cardPref.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
    expect(JSON.parse(localStorage.getItem('ab-phone-v4-expand') ?? '{}')).toEqual({ forum: true });

    const showOnInit = q(host, 'display-showOnInit') as HTMLInputElement;
    showOnInit.checked = false;
    showOnInit.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();

    const history = q(host, 'display-historyReadCount') as HTMLInputElement;
    history.value = '42';
    history.dispatchEvent(new Event('input', { bubbles: true }));
    history.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();

    const saved = JSON.parse(localStorage.getItem('phone_display_settings') ?? '{}');
    expect(saved.showOnInit).toBe(false);
    expect(saved.historyReadCount).toBe(42);

    await setInput(q(host, 'display-date-binding-path'), 'story.date');
    await click(q(host, 'display-save-time'));
    const saved2 = JSON.parse(localStorage.getItem('phone_display_settings') ?? '{}');
    expect(saved2.dateVariableBinding).toEqual({ type: 'chat', path: 'story.date' });
    app.unmount();
  });
});
