import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

/**
 * 设置 · 头像背景库 / 音乐库（0.2.5 真正可编辑版）：
 * 批量添加（去重 / 坏 URL）、两步删除、预览、音乐新增 / 编辑 / 排序 / 删除，
 * 全部写回 state 并 scheduleSave，重挂载后仍在。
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

import AvatarsPage from '../src/modules/settings/ui/AvatarsPage.vue';
import MusicPage from '../src/modules/settings/ui/MusicPage.vue';

function makeState() {
  return {
    schemaVersion: 1,
    profile: {
      user: {
        id: 'user',
        name: '{{user}}',
        nickname: '机主',
        avatar: '',
        email: '',
        bio: '',
        state: '',
        phoneBg: '',
        chatListBg: '',
        font: '',
        roleCode: 0,
      },
      contacts: [],
      groups: [],
    },
    assets: {
      randomAvatars: ['https://example.test/av-a.png', 'https://example.test/av-b.png'],
      backgrounds: ['https://example.test/bg-a.png'],
      music: [
        { title: '曲目一', artist: '歌手一', url: 'https://example.test/m1.mp3' },
        { title: '曲目二', artist: '', url: 'https://example.test/m2.mp3' },
      ],
      fonts: [],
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
});

async function flush(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function mountPage(component: object) {
  const host = document.createElement('div');
  document.body.append(host);
  const app: App = createApp(component);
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

function qa(root: ParentNode, hook: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-sp-test="${hook}"]`));
}

async function setInput(el: Element | null, value: string): Promise<void> {
  if (!el) throw new Error('missing input');
  const input = el as HTMLInputElement | HTMLTextAreaElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
}

async function click(el: Element | null): Promise<void> {
  if (!el) throw new Error('missing clickable');
  (el as HTMLElement).click();
  await flush();
}

describe('设置 · 头像背景库（0.2.5）', () => {
  it('渲染随机头像与背景网格；空库显示空态不崩', async () => {
    const { host, unmount } = await mountPage(AvatarsPage);
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('avatars');
    expect(qa(host, 'avatars-item')).toHaveLength(2);
    expect(qa(host, 'backgrounds-item')).toHaveLength(1);
    expect(q(host, 'avatars-grid')).not.toBeNull();
    expect(q(host, 'backgrounds-grid')).not.toBeNull();
    expect(q(host, 'avatars-add-input')).not.toBeNull();
    expect(q(host, 'backgrounds-add-input')).not.toBeNull();

    unmount();
    state.appState = makeState();
    state.appState.assets.randomAvatars = [];
    state.appState.assets.backgrounds = [];
    const second = await mountPage(AvatarsPage);
    expect(q(second.host, 'avatars-empty')).not.toBeNull();
    expect(q(second.host, 'backgrounds-empty')).not.toBeNull();
    expect(q(second.host, 'avatars-grid')).toBeNull();
    expect(q(second.host, 'backgrounds-add')).not.toBeNull();
  });

  it('随机头像批量添加：有效新增、库内 / 输入内重复跳过、坏 URL 忽略；重挂载仍在', async () => {
    const { host, unmount } = await mountPage(AvatarsPage);
    await setInput(
      q(host, 'avatars-add-input'),
      [
        'https://example.test/av-c.png',
        'https://example.test/av-a.png',
        'https://example.test/av-c.png',
        'not-a-url',
        'javascript:alert(1)',
        'https://example.test/av-d.png',
      ].join('\n'),
    );
    await click(q(host, 'avatars-add'));

    expect(currentState().assets.randomAvatars).toEqual([
      'https://example.test/av-a.png',
      'https://example.test/av-b.png',
      'https://example.test/av-c.png',
      'https://example.test/av-d.png',
    ]);
    expect(state.saves).toBe(1);
    const notice = q(host, 'settings-notice')?.textContent ?? '';
    expect(notice).toContain('已添加 2 个随机头像');
    expect(notice).toContain('跳过重复 2 个');
    expect(notice).toContain('忽略无效 2 个');
    expect((q(host, 'avatars-add-input') as HTMLTextAreaElement).value).toBe('');
    expect(qa(host, 'avatars-item')).toHaveLength(4);

    // data:image 也是合法链接。
    await setInput(q(host, 'avatars-add-input'), 'data:image/png;base64,iVBORw0KGgo=');
    await click(q(host, 'avatars-add'));
    expect(currentState().assets.randomAvatars).toHaveLength(5);
    expect(currentState().assets.randomAvatars[4]).toBe('data:image/png;base64,iVBORw0KGgo=');
    expect(state.saves).toBe(2);

    unmount();
    const second = await mountPage(AvatarsPage);
    expect(qa(second.host, 'avatars-item')).toHaveLength(5);
  });

  it('空输入 / 纯重复 / 纯坏 URL 不写 state 也不保存，并给出提示', async () => {
    const { host } = await mountPage(AvatarsPage);
    await click(q(host, 'avatars-add'));
    expect(q(host, 'settings-notice')?.textContent).toContain('请先粘贴');
    expect(state.saves).toBe(0);

    await setInput(q(host, 'avatars-add-input'), 'https://example.test/av-a.png');
    await click(q(host, 'avatars-add'));
    expect(currentState().assets.randomAvatars).toHaveLength(2);
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('没有新增随机头像');
    expect(q(host, 'settings-notice')?.textContent).toContain('跳过重复 1 个');
    // 未新增时保留输入，方便修正。
    expect((q(host, 'avatars-add-input') as HTMLTextAreaElement).value).toBe('https://example.test/av-a.png');

    await setInput(q(host, 'avatars-add-input'), 'ftp://example.test/x.png\nhello world');
    await click(q(host, 'avatars-add'));
    expect(currentState().assets.randomAvatars).toHaveLength(2);
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('忽略无效 3 个');
    expect(q(host, 'settings-notice')?.className).toContain('settings-notice--error');
  });

  it('随机头像：两步删除、保存按钮、预览；重挂载后删除仍在', async () => {
    const { host, unmount } = await mountPage(AvatarsPage);

    await click(q(host, 'avatars-preview'));
    expect(q(host, 'image-preview')).not.toBeNull();
    expect(q(host, 'image-preview')?.querySelector('img')?.getAttribute('src')).toBe('https://example.test/av-a.png');
    await click(q(host, 'image-preview-close'));
    expect(q(host, 'image-preview')).toBeNull();

    await click(q(host, 'avatars-remove'));
    expect(currentState().assets.randomAvatars).toHaveLength(2);
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('确认删除');
    expect(q(host, 'avatars-remove')?.textContent).toContain('确认删除');

    await click(q(host, 'avatars-remove'));
    expect(currentState().assets.randomAvatars).toEqual(['https://example.test/av-b.png']);
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已删除一个随机头像');
    expect(qa(host, 'avatars-item')).toHaveLength(1);

    await click(q(host, 'avatars-save'));
    expect(state.saves).toBe(2);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存随机头像库（1 个）');

    unmount();
    const second = await mountPage(AvatarsPage);
    expect(qa(second.host, 'avatars-item')).toHaveLength(1);
    expect(second.host.querySelector('[data-sp-test="avatars-grid"] img')?.getAttribute('src')).toBe(
      'https://example.test/av-b.png',
    );
  });

  it('背景：批量添加、两步删除、保存；重挂载后仍在', async () => {
    const { host, unmount } = await mountPage(AvatarsPage);

    await setInput(
      q(host, 'backgrounds-add-input'),
      [
        'https://example.test/bg-b.png',
        'https://example.test/bg-b.png',
        'https://example.test/bg-a.png',
        'bad-url',
      ].join('\n'),
    );
    await click(q(host, 'backgrounds-add'));
    expect(currentState().assets.backgrounds).toEqual([
      'https://example.test/bg-a.png',
      'https://example.test/bg-b.png',
    ]);
    expect(state.saves).toBe(1);
    const notice = q(host, 'settings-notice')?.textContent ?? '';
    expect(notice).toContain('已添加 1 个背景');
    expect(notice).toContain('跳过重复 2 个');
    expect(notice).toContain('忽略无效 1 个');
    expect(qa(host, 'backgrounds-item')).toHaveLength(2);

    await click(q(host, 'backgrounds-remove'));
    expect(currentState().assets.backgrounds).toHaveLength(2);
    await click(q(host, 'backgrounds-remove'));
    expect(currentState().assets.backgrounds).toEqual(['https://example.test/bg-b.png']);
    expect(state.saves).toBe(2);

    await click(q(host, 'backgrounds-save'));
    expect(state.saves).toBe(3);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存背景库（1 张）');

    unmount();
    const second = await mountPage(AvatarsPage);
    expect(qa(second.host, 'backgrounds-item')).toHaveLength(1);
    expect(second.host.querySelector('[data-sp-test="backgrounds-grid"] img')?.getAttribute('src')).toBe(
      'https://example.test/bg-b.png',
    );
  });

  it('没有角色卡状态时显示空态，不抛错', async () => {
    state.appState = null;
    const { host } = await mountPage(AvatarsPage);
    expect(q(host, 'avatars-state-empty')).not.toBeNull();
    expect(q(host, 'avatars-add')).toBeNull();
  });
});

describe('设置 · 音乐库（0.2.5）', () => {
  it('渲染曲目列表并添加歌曲；校验失败不写 state；重挂载后仍在', async () => {
    const { host, unmount } = await mountPage(MusicPage);
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('music');
    expect(qa(host, 'music-row')).toHaveLength(2);
    expect(q(host, 'settings-subpage')?.textContent).toContain('vkeys.cn 公共接口');
    expect(q(host, 'music-title-input')).not.toBeNull();
    expect(q(host, 'music-artist-input')).not.toBeNull();
    expect(q(host, 'music-url-input')).not.toBeNull();

    await setInput(q(host, 'music-title-input'), '曲目三');
    await setInput(q(host, 'music-artist-input'), '歌手三');
    await setInput(q(host, 'music-url-input'), 'https://example.test/m3.mp3');
    await click(q(host, 'music-add'));

    expect(currentState().assets.music).toHaveLength(3);
    expect(currentState().assets.music[2]).toEqual({
      title: '曲目三',
      artist: '歌手三',
      url: 'https://example.test/m3.mp3',
    });
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已添加「曲目三」');
    expect((q(host, 'music-title-input') as HTMLInputElement).value).toBe('');
    expect((q(host, 'music-url-input') as HTMLInputElement).value).toBe('');
    expect(qa(host, 'music-row')).toHaveLength(3);

    // 校验：缺名称 / 缺链接 / 危险协议。
    await click(q(host, 'music-add'));
    expect(q(host, 'settings-notice')?.textContent).toContain('请填写歌曲名称');
    await setInput(q(host, 'music-title-input'), '坏歌');
    await click(q(host, 'music-add'));
    expect(q(host, 'settings-notice')?.textContent).toContain('请填写音频链接');
    await setInput(q(host, 'music-url-input'), 'javascript:alert(1)');
    await click(q(host, 'music-add'));
    expect(q(host, 'settings-notice')?.textContent).toContain('格式不正确');
    expect(currentState().assets.music).toHaveLength(3);
    expect(state.saves).toBe(1);

    unmount();
    const second = await mountPage(MusicPage);
    const rows = qa(second.host, 'music-row');
    expect(rows).toHaveLength(3);
    expect(rows[2]!.textContent).toContain('曲目三');
    expect(rows[2]!.textContent).toContain('歌手三');
  });

  it('行内编辑歌曲：music-save 与 music-edit-save 都能提交；重挂载后仍在', async () => {
    const { host, unmount } = await mountPage(MusicPage);

    await click(qa(host, 'music-edit')[0]!);
    expect((q(host, 'music-edit-title') as HTMLInputElement).value).toBe('曲目一');
    expect((q(host, 'music-edit-artist') as HTMLInputElement).value).toBe('歌手一');
    expect((q(host, 'music-edit-url') as HTMLInputElement).value).toBe('https://example.test/m1.mp3');

    await setInput(q(host, 'music-edit-title'), '曲目一·改');
    await setInput(q(host, 'music-edit-artist'), '新歌手');
    await setInput(q(host, 'music-edit-url'), 'https://example.test/m1-new.mp3');
    await click(q(host, 'music-save'));

    expect(currentState().assets.music[0]).toEqual({
      title: '曲目一·改',
      artist: '新歌手',
      url: 'https://example.test/m1-new.mp3',
    });
    expect(state.saves).toBe(1);
    expect(q(host, 'music-edit-title')).toBeNull();
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存曲目');
    expect(qa(host, 'music-row')[0]!.textContent).toContain('曲目一·改');

    // 用行内「保存修改」再改一次。
    await click(qa(host, 'music-edit')[0]!);
    await setInput(q(host, 'music-edit-title'), '曲目一·再改');
    await click(q(host, 'music-edit-save'));
    expect(currentState().assets.music[0]!.title).toBe('曲目一·再改');
    expect(state.saves).toBe(2);
    expect(q(host, 'music-edit-title')).toBeNull();

    // 编辑校验失败：保留编辑状态、不写 state。
    await click(qa(host, 'music-edit')[0]!);
    await setInput(q(host, 'music-edit-title'), '');
    await click(q(host, 'music-save'));
    expect(q(host, 'settings-notice')?.textContent).toContain('请填写歌曲名称');
    expect(currentState().assets.music[0]!.title).toBe('曲目一·再改');
    expect(state.saves).toBe(2);
    expect(q(host, 'music-edit-title')).not.toBeNull();
    await click(q(host, 'music-edit-cancel'));
    expect(q(host, 'music-edit-title')).toBeNull();

    unmount();
    const second = await mountPage(MusicPage);
    expect(qa(second.host, 'music-row')[0]!.textContent).toContain('曲目一·再改');
    expect(qa(second.host, 'music-row')[0]!.textContent).toContain('新歌手');
  });

  it('上移 / 下移排序，边界按钮不生效；重挂载后顺序仍在', async () => {
    const { host, unmount } = await mountPage(MusicPage);
    const titles = (): string[] => currentState().assets.music.map(song => song.title ?? '');

    await click(qa(host, 'music-move-down')[0]!);
    expect(titles()).toEqual(['曲目二', '曲目一']);
    expect(state.saves).toBe(1);
    expect(qa(host, 'music-row')[0]!.textContent).toContain('曲目二');
    expect(qa(host, 'music-row')[1]!.textContent).toContain('曲目一');

    // 边界：第一行上移 / 最后一行下移都是 no-op。
    await click(qa(host, 'music-move-up')[0]!);
    await click(qa(host, 'music-move-down')[1]!);
    expect(titles()).toEqual(['曲目二', '曲目一']);
    expect(state.saves).toBe(1);

    unmount();
    const second = await mountPage(MusicPage);
    expect(qa(second.host, 'music-row')[0]!.textContent).toContain('曲目二');
    expect(qa(second.host, 'music-row')[1]!.textContent).toContain('曲目一');

    await click(qa(second.host, 'music-move-up')[1]!);
    expect(titles()).toEqual(['曲目一', '曲目二']);
    expect(state.saves).toBe(2);
    expect(qa(second.host, 'music-row')[0]!.textContent).toContain('曲目一');
  });

  it('两步删除歌曲；重挂载后仍在', async () => {
    const { host, unmount } = await mountPage(MusicPage);

    await click(qa(host, 'music-remove')[0]!);
    expect(currentState().assets.music).toHaveLength(2);
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('确认');
    expect(qa(host, 'music-remove')[0]!.textContent).toContain('确认');

    await click(qa(host, 'music-remove')[0]!);
    expect(currentState().assets.music).toHaveLength(1);
    expect(currentState().assets.music[0]!.title).toBe('曲目二');
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已删除曲目「曲目一」');
    expect(qa(host, 'music-row')).toHaveLength(1);

    unmount();
    const second = await mountPage(MusicPage);
    expect(qa(second.host, 'music-row')).toHaveLength(1);
    expect(qa(second.host, 'music-row')[0]!.textContent).toContain('曲目二');
  });

  it('音乐库为空时显示空态；保存按钮可确认保存；仍可添加歌曲', async () => {
    state.appState = makeState();
    state.appState.assets.music = [];
    const { host } = await mountPage(MusicPage);
    expect(q(host, 'music-empty')).not.toBeNull();
    expect(qa(host, 'music-row')).toHaveLength(0);

    await click(q(host, 'music-save'));
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存音乐库（0 首）');

    await setInput(q(host, 'music-title-input'), '第一首');
    await setInput(q(host, 'music-url-input'), 'https://example.test/first.mp3');
    await click(q(host, 'music-add'));
    expect(currentState().assets.music).toHaveLength(1);
    expect(q(host, 'music-empty')).toBeNull();
    expect(qa(host, 'music-row')).toHaveLength(1);
  });

  it('填好添加表单后直接点「保存音乐库」也会先提交添加', async () => {
    const { host } = await mountPage(MusicPage);
    await setInput(q(host, 'music-title-input'), '保存即添加');
    await setInput(q(host, 'music-url-input'), 'https://example.test/save-add.mp3');
    await click(q(host, 'music-save'));
    expect(currentState().assets.music).toHaveLength(3);
    expect(currentState().assets.music[2]!.title).toBe('保存即添加');
    expect(state.saves).toBe(1);
    expect((q(host, 'music-title-input') as HTMLInputElement).value).toBe('');
  });

  it('没有角色卡状态时显示空态，不抛错', async () => {
    state.appState = null;
    const { host } = await mountPage(MusicPage);
    expect(q(host, 'music-state-empty')).not.toBeNull();
    expect(q(host, 'music-add')).toBeNull();
  });
});
