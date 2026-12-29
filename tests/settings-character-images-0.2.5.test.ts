import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import CharacterImagesPage from '../src/modules/settings/ui/CharacterImagesPage.vue';
import { buildCharacterImageLibrary } from '../src/modules/settings/character-images';
import {
  applyImageBatch,
  parseImageBatch,
  readCharacterImagesDraft,
  writeCharacterImagesDraft,
} from '../src/modules/settings/character-images-editor';

/**
 * 角色图片库（0.2.5 可编辑）：三页签 chat / live / common（__common__）、
 * 增删改、批量、角色选择/新增角色桶、注入开关、buildCharacterImageLibrary 读回、坏数据/空态。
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

interface FixtureOptions {
  rawModule?: unknown;
  chat?: unknown;
  live?: unknown;
  common?: unknown;
  settingsImages?: unknown;
  contacts?: Array<Record<string, unknown>>;
}

const DEFAULT_CONTACTS = [
  { id: 'c1', name: '林夏', nickname: '夏夏', avatar: '', roleCode: 1 },
  { id: 'c2', name: '周舟', nickname: '舟舟', avatar: '', roleCode: 2 },
];

function makeState(options: FixtureOptions = {}): any {
  const characterImages = options.rawModule !== undefined
    ? options.rawModule
    : {
        chat: options.chat ?? { 林夏: [{ name: '聊天一', url: 'https://example.test/chat1.jpg' }] },
        live: options.live ?? { 周舟: [{ name: '直播一', url: 'https://example.test/live1.jpg' }] },
        common: options.common ?? { __common__: [{ name: '通用一', url: 'https://example.test/common1.jpg' }] },
      };
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: options.contacts ?? DEFAULT_CONTACTS.map(contact => ({ ...contact })),
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { characterImages },
    settings: {
      enabledModules: {},
      ...(options.settingsImages !== undefined ? { characterImages: options.settingsImages } : {}),
    },
    updatedAt: 0,
  };
}

async function flush(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function mount(): Promise<{ host: HTMLElement; app: ReturnType<typeof createApp> }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(CharacterImagesPage);
  app.mount(host);
  await flush();
  return { host, app };
}

async function close(mounted: { host: HTMLElement; app: ReturnType<typeof createApp> }): Promise<void> {
  mounted.app.unmount();
  mounted.host.remove();
}

function q(root: ParentNode, hook: string): HTMLElement {
  const el = root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
  if (!el) throw new Error(`missing data-sp-test="${hook}"`);
  return el;
}

function qa(root: ParentNode, hook: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`[data-sp-test="${hook}"]`)];
}

function exists(root: ParentNode, hook: string): boolean {
  return root.querySelector(`[data-sp-test="${hook}"]`) !== null;
}

async function click(el: Element | null): Promise<void> {
  if (!el) throw new Error('click target missing');
  (el as HTMLElement).click();
  await flush();
}

function setInput(el: Element | null, value: string): void {
  if (!el) throw new Error('input target missing');
  (el as HTMLInputElement).value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function setSelect(el: Element | null, value: string): void {
  if (!el) throw new Error('select target missing');
  (el as HTMLSelectElement).value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function setChecked(el: Element | null, checked: boolean): void {
  if (!el) throw new Error('checkbox target missing');
  (el as HTMLInputElement).checked = checked;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function changeInput(el: Element | null, value: string): void {
  if (!el) throw new Error('change input missing');
  (el as HTMLInputElement).value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

beforeEach(() => {
  state.saves = 0;
  state.appState = makeState();
  try {
    localStorage.clear();
  } catch {
    // 忽略
  }
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('角色图片库 · 纯函数', () => {
  it('批量解析：跳过无效行与重名；追加/替换与空名错误', () => {
    const parsed = parseImageBatch([
      'https://example.test/a.jpg 聊天一',
      'https://example.test/b.jpg 聊天一',
      '坏行',
      'https://example.test/c.jpg',
    ].join('\n'));
    expect(parsed.items).toEqual([
      { name: '聊天一', url: 'https://example.test/a.jpg' },
      { name: '未命名图片', url: 'https://example.test/c.jpg' },
    ]);
    expect(parsed.duplicates).toBe(1);
    expect(parsed.invalid).toBe(1);

    const draft = readCharacterImagesDraft(makeState({ chat: {}, live: {}, common: {} }));
    const appended = applyImageBatch(draft, 'chat', '林夏', 'https://example.test/a.jpg 聊天一\nhttps://example.test/b.jpg 聊天二', 'append');
    expect(appended.ok).toBe(true);
    expect(appended.added).toBe(2);
    expect(draft.chat['林夏']).toHaveLength(2);

    const duplicate = applyImageBatch(draft, 'chat', '林夏', 'https://example.test/a.jpg 聊天一', 'append');
    expect(duplicate.ok).toBe(true);
    expect(duplicate.added).toBe(0);
    expect(duplicate.changed).toBe(false);

    const replaced = applyImageBatch(draft, 'chat', '林夏', 'https://example.test/r.jpg 替换', 'replace');
    expect(replaced.added).toBe(1);
    expect(draft.chat['林夏']).toEqual([{ name: '替换', url: 'https://example.test/r.jpg' }]);

    expect(applyImageBatch(draft, 'chat', '', 'https://example.test/x.jpg x', 'append').ok).toBe(false);
    expect(applyImageBatch(draft, 'chat', '林夏', '坏行', 'append').ok).toBe(false);
  });

  it('读写容错：坏结构不崩；没有改动不写 state', () => {
    const broken = makeState({
      rawModule: {
        chat: 'oops',
        live: { 林夏: [{ url: 'https://example.test/ok.jpg', name: 123 }, null, { name: '无链接' }], 周舟: 'bad' },
        common: null,
        __common__: 'bad',
      },
      settingsImages: 'oops',
    });
    const draft = readCharacterImagesDraft(broken);
    expect(draft.chat).toEqual({});
    expect(draft.live).toEqual({
      林夏: [{ name: '未命名图片', url: 'https://example.test/ok.jpg' }],
      周舟: [],
    });
    expect(draft.common).toEqual({});
    expect(draft.injectEnabled).toBe(false);

    const result = writeCharacterImagesDraft(broken, draft);
    expect(result.ok).toBe(true);
    expect(result.changed).toBe(false);
    expect(readCharacterImagesDraft(null)).toEqual({ chat: {}, live: {}, common: {}, injectEnabled: false });
  });
});

describe('角色图片库 · 页签与计数', () => {
  it('三页签、总计数、角色选择与按角色分组展示', async () => {
    const mounted = await mount();
    const host = mounted.host;

    expect(q(host, 'settings-subpage').getAttribute('data-settings-page')).toBe('character-images');
    expect(q(host, 'image-tab-chat')).not.toBeNull();
    expect(q(host, 'image-tab-live')).not.toBeNull();
    expect(q(host, 'image-tab-common')).not.toBeNull();
    expect(q(host, 'image-tab-chat').getAttribute('aria-selected')).toBe('true');
    expect(q(host, 'image-total').textContent).toContain('3');
    expect(q(host, 'image-char-select')).not.toBeNull();
    expect((q(host, 'image-char-select') as HTMLSelectElement).value).toBe('林夏');
    expect(qa(host, 'image-item')).toHaveLength(1);
    expect(qa(host, 'image-item')[0]!.dataset.name).toBe('聊天一');
    // 分组按钮列出全部联系人（即使没有图）
    expect(qa(host, 'image-char-group').map(el => el.dataset.character)).toEqual(['林夏', '周舟']);

    await click(q(host, 'image-tab-live'));
    expect(q(host, 'image-tab-live').getAttribute('aria-selected')).toBe('true');
    expect((q(host, 'image-char-select') as HTMLSelectElement).value).toBe('周舟');
    expect(qa(host, 'image-item')[0]!.dataset.name).toBe('直播一');
    expect(q(host, 'image-tab-total').textContent).toContain('1');
    expect(q(host, 'image-total').textContent).toContain('3');

    await click(q(host, 'image-tab-common'));
    expect((q(host, 'image-char-select') as HTMLSelectElement).value).toBe('__common__');
    expect(qa(host, 'image-item')[0]!.dataset.name).toBe('通用一');
    expect(q(host, 'settings-subpage').textContent).toContain('通用库');

    // 手动选角色：林夏在直播库里没有图 → 空态
    await click(q(host, 'image-tab-live'));
    setSelect(q(host, 'image-char-select'), '林夏');
    await flush();
    expect(qa(host, 'image-char-group').find(el => el.dataset.character === '林夏')!.getAttribute('aria-pressed')).toBe('true');
    expect(q(host, 'image-empty')).not.toBeNull();
    await close(mounted);
  });
});

describe('角色图片库 · 聊天图片', () => {
  it('添加、重名拦截、改名、两步删除、保存后 buildCharacterImageLibrary 与重载都能读回', async () => {
    let mounted = await mount();
    let host = mounted.host;

    setInput(q(host, 'image-url-input'), 'https://example.test/chat2.jpg');
    setInput(q(host, 'image-name-input'), '聊天二');
    await click(q(host, 'image-add'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['聊天一', '聊天二']);
    expect(q(host, 'settings-notice').textContent).toContain('已添加');

    // 重名拦截
    setInput(q(host, 'image-url-input'), 'https://example.test/other.jpg');
    setInput(q(host, 'image-name-input'), '聊天二');
    await click(q(host, 'image-add'));
    expect(qa(host, 'image-item')).toHaveLength(2);
    expect(q(host, 'settings-notice').textContent).toContain('重名');

    // 改名（change 提交）
    changeInput(qa(host, 'image-item-name')[1]!, '改名聊天图');
    await flush();
    expect(qa(host, 'image-item')[1]!.dataset.name).toBe('改名聊天图');

    // 两步删除
    const removeButtons = qa(host, 'image-remove');
    await click(removeButtons[0]!);
    expect(qa(host, 'image-item')).toHaveLength(2);
    expect(removeButtons[0]!.textContent).toContain('确认删除');
    await click(removeButtons[0]!);
    expect(qa(host, 'image-item')).toHaveLength(1);
    expect(state.saves).toBe(0); // 保存前不写 state

    await click(q(host, 'image-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.modules.characterImages.chat).toEqual({
      林夏: [{ name: '改名聊天图', url: 'https://example.test/chat2.jpg' }],
    });
    expect(q(host, 'settings-notice').textContent).toContain('已保存');
    const view = buildCharacterImageLibrary(state.appState);
    expect(view.chat).toEqual([
      { character: '林夏', label: '林夏', images: [{ name: '改名聊天图', url: 'https://example.test/chat2.jpg' }] },
    ]);
    expect(view.total).toBe(3);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(qa(host, 'image-item')).toHaveLength(1);
    expect(qa(host, 'image-item')[0]!.dataset.name).toBe('改名聊天图');
    expect((qa(host, 'image-item-name')[0] as HTMLInputElement).value).toBe('改名聊天图');
    await close(mounted);
  });

  it('空态、批量追加/替换与无效行提示；保存后重载仍在', async () => {
    state.appState = makeState({ chat: {}, live: {}, common: {} });
    const mounted = await mount();
    const host = mounted.host;

    expect(q(host, 'image-empty')).not.toBeNull();
    expect((q(host, 'image-char-select') as HTMLSelectElement).value).toBe('林夏');

    const batch = q(host, 'image-batch-text') as HTMLTextAreaElement;
    batch.value = '坏行';
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'image-batch-apply'));
    expect(q(host, 'settings-notice').textContent).toContain('没有解析到');
    expect(qa(host, 'image-item')).toHaveLength(0);

    batch.value = [
      'https://example.test/a.jpg 图片甲',
      'https://example.test/b.jpg 图片乙',
      'https://example.test/c.jpg 图片甲',
      '这不是链接 坏行',
    ].join('\n');
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'image-batch-apply'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['图片甲', '图片乙']);
    expect(q(host, 'settings-notice').textContent).toContain('已追加 2');
    expect(q(host, 'settings-notice').textContent).toContain('跳过 1');
    expect(q(host, 'settings-notice').textContent).toContain('忽略 1');

    // 再来一条重名的追加：没有新增，提示
    batch.value = 'https://example.test/x.jpg 图片甲';
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'image-batch-apply'));
    expect(qa(host, 'image-item')).toHaveLength(2);
    expect(q(host, 'settings-notice').textContent).toContain('没有新增');

    setSelect(q(host, 'image-batch-mode'), 'replace');
    batch.value = 'https://example.test/r.jpg 替换图';
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'image-batch-apply'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['替换图']);

    await click(q(host, 'image-save'));
    expect(state.appState.modules.characterImages.chat).toEqual({
      林夏: [{ name: '替换图', url: 'https://example.test/r.jpg' }],
    });
    expect(buildCharacterImageLibrary(state.appState).chat[0]!.images).toEqual([
      { name: '替换图', url: 'https://example.test/r.jpg' },
    ]);
    await close(mounted);
  });
});

describe('角色图片库 · 直播 / 通用 / 角色桶', () => {
  it('直播页选择已有角色添加与批量导入、保存与 build 读回', async () => {
    let mounted = await mount();
    let host = mounted.host;

    await click(q(host, 'image-tab-live'));
    setSelect(q(host, 'image-char-select'), '林夏');
    await flush();
    expect(q(host, 'image-empty')).not.toBeNull();

    setInput(q(host, 'image-url-input'), 'https://example.test/l0.jpg');
    setInput(q(host, 'image-name-input'), '直播零');
    await click(q(host, 'image-add'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['直播零']);

    const batch = q(host, 'image-batch-text') as HTMLTextAreaElement;
    batch.value = [
      'https://example.test/l2.jpg 直播二',
      'https://example.test/l3.jpg 直播三',
      '这不是链接 坏行',
      'https://example.test/l4.jpg 直播二',
    ].join('\n');
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'image-batch-apply'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['直播零', '直播二', '直播三']);

    await click(q(host, 'image-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.modules.characterImages.live['林夏']).toEqual([
      { name: '直播零', url: 'https://example.test/l0.jpg' },
      { name: '直播二', url: 'https://example.test/l2.jpg' },
      { name: '直播三', url: 'https://example.test/l3.jpg' },
    ]);
    // 原直播桶（周舟）也还在，保存不是整库覆盖掉其它角色
    expect(state.appState.modules.characterImages.live['周舟']).toEqual([
      { name: '直播一', url: 'https://example.test/live1.jpg' },
    ]);
    const view = buildCharacterImageLibrary(state.appState);
    expect(view.total).toBe(6);
    expect(view.live.find(entry => entry.character === '林夏')!.images).toHaveLength(3);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    await click(q(host, 'image-tab-live'));
    setSelect(q(host, 'image-char-select'), '林夏');
    await flush();
    expect(qa(host, 'image-item')).toHaveLength(3);
    await close(mounted);
  });

  it('通用库使用 common.__common__；批量添加保存后 build 读回', async () => {
    let mounted = await mount();
    let host = mounted.host;

    await click(q(host, 'image-tab-common'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['通用一']);
    setInput(q(host, 'image-url-input'), 'https://example.test/common2.jpg');
    setInput(q(host, 'image-name-input'), '通用二');
    await click(q(host, 'image-add'));
    await click(q(host, 'image-save'));
    expect(state.saves).toBe(1);
    const common = state.appState.modules.characterImages.common;
    expect(Object.keys(common)).toEqual(['__common__']);
    expect(common.__common__).toEqual([
      { name: '通用一', url: 'https://example.test/common1.jpg' },
      { name: '通用二', url: 'https://example.test/common2.jpg' },
    ]);
    const view = buildCharacterImageLibrary(state.appState);
    expect(view.common).toHaveLength(1);
    expect(view.common[0]!.character).toBe('__common__');
    expect(view.common[0]!.images).toHaveLength(2);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    await click(q(host, 'image-tab-common'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['通用一', '通用二']);
    await close(mounted);
  });

  it('兼容旧版根 __common__：读得到，编辑保存后收进 common 且 build 仍能读回', async () => {
    state.appState = makeState({
      rawModule: {
        chat: {},
        live: {},
        __common__: [{ name: '旧通用', url: 'https://example.test/old-common.jpg' }],
      },
    });
    const mounted = await mount();
    const host = mounted.host;

    await click(q(host, 'image-tab-common'));
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['旧通用']);
    setInput(q(host, 'image-url-input'), 'https://example.test/new-common.jpg');
    setInput(q(host, 'image-name-input'), '新通用');
    await click(q(host, 'image-add'));
    await click(q(host, 'image-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.modules.characterImages.__common__).toBeUndefined();
    expect(state.appState.modules.characterImages.common.__common__).toEqual([
      { name: '旧通用', url: 'https://example.test/old-common.jpg' },
      { name: '新通用', url: 'https://example.test/new-common.jpg' },
    ]);
    const view = buildCharacterImageLibrary(state.appState);
    expect(view.common).toHaveLength(1);
    expect(view.common[0]!.images.map(image => image.name)).toEqual(['旧通用', '新通用']);
    await close(mounted);
  });

  it('添加角色桶、选择角色、保存后重载仍可选到并 build 读回', async () => {
    let mounted = await mount();
    let host = mounted.host;

    setInput(q(host, 'image-new-char'), '新角色甲');
    await click(q(host, 'image-add-char'));
    expect((q(host, 'image-char-select') as HTMLSelectElement).value).toBe('新角色甲');
    expect(qa(host, 'image-char-group').map(el => el.dataset.character)).toContain('新角色甲');
    expect(q(host, 'image-empty')).not.toBeNull();

    // 空白名称被拦截
    setInput(q(host, 'image-new-char'), '   ');
    await click(q(host, 'image-add-char'));
    expect(q(host, 'settings-notice').textContent).toContain('角色名');

    setInput(q(host, 'image-url-input'), 'https://example.test/new-char.jpg');
    setInput(q(host, 'image-name-input'), '新角色图');
    await click(q(host, 'image-add'));
    await click(q(host, 'image-save'));
    expect(state.appState.modules.characterImages.chat['新角色甲']).toEqual([
      { name: '新角色图', url: 'https://example.test/new-char.jpg' },
    ]);
    const view = buildCharacterImageLibrary(state.appState);
    expect(view.chat.find(entry => entry.character === '新角色甲')!.images).toHaveLength(1);
    expect(view.total).toBe(4);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(qa(host, 'image-char-group').map(el => el.dataset.character)).toContain('新角色甲');
    setSelect(q(host, 'image-char-select'), '新角色甲');
    await flush();
    expect(qa(host, 'image-item').map(el => el.dataset.name)).toEqual(['新角色图']);
    await close(mounted);
  });
});

describe('角色图片库 · 注入开关 / 坏数据 / 无状态', () => {
  it('注入开关：保存到 settings.characterImages，重载读回，关闭后再保存', async () => {
    let mounted = await mount();
    let host = mounted.host;
    const box = q(host, 'image-inject-enabled') as HTMLInputElement;
    expect(box.checked).toBe(false);
    setChecked(box, true);
    await flush();
    expect(state.appState.settings.characterImages).toBeUndefined();
    await click(q(host, 'image-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.settings.characterImages).toEqual({ injectEnabled: true });
    // 图片数据也随保存一并规整写入，build 仍能读回
    expect(buildCharacterImageLibrary(state.appState).total).toBe(3);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect((q(host, 'image-inject-enabled') as HTMLInputElement).checked).toBe(true);
    setChecked(q(host, 'image-inject-enabled'), false);
    await flush();
    await click(q(host, 'image-save'));
    expect(state.saves).toBe(2);
    expect(state.appState.settings.characterImages).toEqual({ injectEnabled: false });
    await close(mounted);
  });

  it('坏数据不崩：归一化后可继续添加保存；重名旧数据给出警告', async () => {
    state.appState = makeState({
      rawModule: {
        chat: {
          林夏: [
            { name: '同名图', url: 'https://example.test/x1.jpg' },
            { name: '同名图', url: 'https://example.test/x2.jpg' },
          ],
        },
        live: { 林夏: [{ url: 'https://example.test/ok.jpg', name: 123 }, null, { name: '无链接' }] },
        common: null,
      },
      settingsImages: 'oops',
    });
    const mounted = await mount();
    const host = mounted.host;

    expect(qa(host, 'image-item')).toHaveLength(2);
    expect(q(host, 'image-duplicate-warning').textContent).toContain('同名图');

    await click(q(host, 'image-tab-common'));
    // common 为 null、无根 __common__ → 通用库只有固定 __common__ 空分组
    expect(q(host, 'image-empty')).not.toBeNull();
    setInput(q(host, 'image-url-input'), 'https://example.test/c.jpg');
    setInput(q(host, 'image-name-input'), '坏数据后新增');
    await click(q(host, 'image-add'));
    await click(q(host, 'image-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.modules.characterImages.common.__common__).toEqual([
      { name: '坏数据后新增', url: 'https://example.test/c.jpg' },
    ]);
    expect(state.appState.modules.characterImages.live['林夏']).toEqual([
      { name: '未命名图片', url: 'https://example.test/ok.jpg' },
    ]);
    expect(state.appState.settings.characterImages).toEqual({ injectEnabled: false });
    // chat 2 + live 1 + common 1
    expect(buildCharacterImageLibrary(state.appState).total).toBe(4);
    await close(mounted);
  });

  it('没有角色卡状态：提示、不崩、保存不触发 scheduleSave', async () => {
    state.appState = null;
    const mounted = await mount();
    const host = mounted.host;
    expect(q(host, 'settings-subpage')).not.toBeNull();
    expect(q(host, 'settings-notice').textContent).toContain('角色卡状态');
    expect(q(host, 'image-empty')).not.toBeNull();
    await click(q(host, 'image-save'));
    expect(state.saves).toBe(0);
    await click(q(host, 'image-tab-common'));
    expect(q(host, 'settings-notice').textContent).toContain('角色卡状态');
    await close(mounted);
  });
});
