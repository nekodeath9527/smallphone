import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import StickersPage from '../src/modules/settings/ui/StickersPage.vue';
import {
  addStickerTo,
  mergeStickerBatch,
  parseStickerBatch,
  readStickerDraft,
  writeStickerDraft,
} from '../src/modules/settings/sticker-editor';

/**
 * 表情包库（0.2.5 可编辑）：通用 assets.stickers / 角色 settings.stickerLibrary。
 * 覆盖：通用增删改批、角色库、charOnly、injectEnabled、复制、重名、两步删除、保存重载、坏数据/空态。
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
  stickers?: unknown;
  stickerLibrary?: unknown;
  contacts?: Array<Record<string, unknown>>;
}

const DEFAULT_CONTACTS = [
  { id: 'c1', name: '林夏', nickname: '夏夏', avatar: '', roleCode: 1 },
  { id: 'c2', name: '周舟', nickname: '舟舟', avatar: '', roleCode: 2 },
];

function makeState(options: FixtureOptions = {}): any {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: options.contacts ?? DEFAULT_CONTACTS.map(contact => ({ ...contact })),
      groups: [],
    },
    assets: {
      backgrounds: [],
      randomAvatars: [],
      music: [],
      fonts: [],
      stickers: options.stickers ?? [{ name: '小猫撒花', url: 'https://example.test/s1.gif' }],
      map: {},
    },
    modules: {},
    settings: {
      enabledModules: {},
      ...(options.stickerLibrary !== undefined ? { stickerLibrary: options.stickerLibrary } : {}),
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
  const app = createApp(StickersPage);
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

describe('表情包库 · 纯函数', () => {
  it('批量解析：跳过无效行与重名；追加/替换语义正确', () => {
    const parsed = parseStickerBatch([
      'https://example.test/a.gif 开心',
      'https://example.test/b.gif 开心',
      '这不是链接 坏行',
      'https://example.test/c.gif',
    ].join('\n'));
    expect(parsed.items).toEqual([
      { name: '开心', url: 'https://example.test/a.gif' },
      { name: '未命名表情包', url: 'https://example.test/c.gif' },
    ]);
    expect(parsed.duplicates).toBe(1);
    expect(parsed.invalid).toBe(1);

    const existing = [{ name: '小猫撒花', url: 'https://example.test/s1.gif' }];
    const appended = mergeStickerBatch(existing, 'https://example.test/a.gif 开心\nhttps://example.test/s1.gif 小猫撒花', 'append');
    expect(appended.items.map(item => item.name)).toEqual(['小猫撒花', '开心']);
    expect(appended.added).toBe(1);
    expect(appended.skipped).toBe(1);
    expect(existing).toHaveLength(1); // 不修改入参

    const replaced = mergeStickerBatch(existing, 'https://example.test/b.gif 难过', 'replace');
    expect(replaced.items).toEqual([{ name: '难过', url: 'https://example.test/b.gif' }]);
    expect(replaced.changed).toBe(true);
  });

  it('读写容错：坏数据不崩、没有改动不写 state', () => {
    const stateLike = makeState({
      stickers: [null, 42, { name: '缺链接' }, 'https://example.test/plain.gif', { name: '好图', url: 'https://example.test/good.gif' }],
      stickerLibrary: { injectEnabled: 'yes', charOnly: 'oops', byCharacter: { 林夏: 'bad', 周舟: [{ name: '舟图', url: 'https://example.test/z.gif' }] } },
    });
    const draft = readStickerDraft(stateLike);
    expect(draft.common).toEqual([
      { name: '未命名表情包', url: 'https://example.test/plain.gif' },
      { name: '好图', url: 'https://example.test/good.gif' },
    ]);
    expect(draft.byCharacter).toEqual({
      林夏: [],
      周舟: [{ name: '舟图', url: 'https://example.test/z.gif' }],
    });
    expect(draft.injectEnabled).toBe(false);
    expect(draft.charOnly).toEqual({});

    const unchanged = writeStickerDraft(stateLike, draft);
    expect(unchanged.ok).toBe(true);
    expect(unchanged.changed).toBe(false);

    const target = [{ name: 'a', url: 'https://example.test/a.gif' }];
    expect(addStickerTo(target, 'bad url', 'x').ok).toBe(false);
    expect(addStickerTo(target, 'https://example.test/x.gif', 'a').ok).toBe(false);
    expect(target).toHaveLength(1);
  });
});

describe('表情包库 · 通用表情包', () => {
  it('展示、添加、重名拦截、改名、两步删除、保存后重载仍在', async () => {
    let mounted = await mount();
    let host = mounted.host;

    expect(q(host, 'settings-subpage').getAttribute('data-settings-page')).toBe('stickers');
    expect(q(host, 'stickers-add-url')).not.toBeNull();
    expect(q(host, 'stickers-add-name')).not.toBeNull();
    expect(q(host, 'stickers-batch-text')).not.toBeNull();
    expect(q(host, 'sticker-inject-enabled')).not.toBeNull();
    expect(qa(host, 'sticker-item')).toHaveLength(1);
    expect(q(host, 'sticker-item').dataset.name).toBe('小猫撒花');
    // 角色页签列出了联系人，未配置角色表情包时给空态
    await click(q(host, 'sticker-tab-character'));
    expect(q(host, 'sticker-char-tab').dataset.character).toBe('林夏');
    expect(q(host, 'sticker-char-empty')).not.toBeNull();

    await click(q(host, 'sticker-tab-common'));
    setInput(q(host, 'stickers-add-url'), 'https://example.test/new.gif');
    setInput(q(host, 'stickers-add-name'), '新表情');
    await click(q(host, 'stickers-add'));
    expect(qa(host, 'sticker-item')).toHaveLength(2);
    expect(q(host, 'settings-notice').textContent).toContain('已添加');

    // 重名拦截
    setInput(q(host, 'stickers-add-url'), 'https://example.test/other.gif');
    setInput(q(host, 'stickers-add-name'), '新表情');
    await click(q(host, 'stickers-add'));
    expect(qa(host, 'sticker-item')).toHaveLength(2);
    expect(q(host, 'settings-notice').textContent).toContain('重名');

    // 编辑名称（change 提交）
    changeInput(qa(host, 'sticker-name-input')[1]!, '改名后的表情');
    await flush();
    expect(qa(host, 'sticker-item')[1]!.dataset.name).toBe('改名后的表情');

    // 删除：第一次只进入确认态，不删；第二次才删
    const removeButtons = qa(host, 'stickers-remove');
    await click(removeButtons[0]!);
    expect(qa(host, 'sticker-item')).toHaveLength(2);
    expect(removeButtons[0]!.textContent).toContain('确认删除');
    await click(removeButtons[0]!);
    expect(qa(host, 'sticker-item')).toHaveLength(1);
    expect(state.saves).toBe(0); // 未保存前不写 state

    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.stickers).toEqual([
      { name: '改名后的表情', url: 'https://example.test/new.gif' },
    ]);
    expect(q(host, 'settings-notice').textContent).toContain('已保存');

    await close(mounted);
    mounted = await mount();
    host = mounted.host;
    expect(qa(host, 'sticker-item')).toHaveLength(1);
    expect((qa(host, 'sticker-name-input')[0] as HTMLInputElement).value).toBe('改名后的表情');
    await close(mounted);
  });

  it('批量导入：追加跳过重名/坏行，替换模式生效，保存后重载仍在', async () => {
    const mounted = await mount();
    const host = mounted.host;

    const textarea = q(host, 'stickers-batch-text') as HTMLTextAreaElement;
    textarea.value = [
      'https://example.test/b1.gif 开心',
      'https://example.test/b2.gif 难过',
      'https://example.test/b3.gif 开心',
      '这不是链接 坏行',
      'https://example.test/b4.gif',
    ].join('\n');
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'stickers-batch-apply'));

    expect(qa(host, 'sticker-item').map(el => el.dataset.name)).toEqual([
      '小猫撒花', '开心', '难过', '未命名表情包',
    ]);
    expect(q(host, 'settings-notice').textContent).toContain('已追加 3');
    expect(q(host, 'settings-notice').textContent).toContain('跳过 1');
    expect(q(host, 'settings-notice').textContent).toContain('忽略 1');
    expect((q(host, 'stickers-batch-text') as HTMLTextAreaElement).value).toBe('');

    // 全是无效行：报错且不改草稿
    textarea.value = '这不是链接 坏行';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'stickers-batch-apply'));
    expect(q(host, 'settings-notice').textContent).toContain('没有解析到');
    expect(qa(host, 'sticker-item')).toHaveLength(4);

    // 替换模式
    setSelect(q(host, 'sticker-batch-mode'), 'replace');
    textarea.value = 'https://example.test/r1.gif 替换一\nhttps://example.test/r2.gif 替换二';
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(host, 'stickers-batch-apply'));
    expect(qa(host, 'sticker-item').map(el => el.dataset.name)).toEqual(['替换一', '替换二']);

    await click(q(host, 'stickers-save'));
    expect(state.appState.assets.stickers).toEqual([
      { name: '替换一', url: 'https://example.test/r1.gif' },
      { name: '替换二', url: 'https://example.test/r2.gif' },
    ]);
    await close(mounted);

    const again = await mount();
    expect(qa(again.host, 'sticker-item').map(el => el.dataset.name)).toEqual(['替换一', '替换二']);
    await close(again);
  });
});

describe('表情包库 · 角色表情包 / charOnly / 复制', () => {
  it('角色页签、添加、从通用库复制、charOnly、两步删除、保存后重载仍在', async () => {
    let mounted = await mount();
    let host = mounted.host;

    await click(q(host, 'sticker-tab-character'));
    expect(qa(host, 'sticker-char-tab').map(el => el.dataset.character)).toEqual(['林夏', '周舟']);
    await click(qa(host, 'sticker-char-tab')[0]!);
    expect(q(host, 'sticker-char-only')).not.toBeNull();
    expect((q(host, 'sticker-char-only') as HTMLInputElement).checked).toBe(false);

    setInput(q(host, 'sticker-char-add-url'), 'https://example.test/lin1.gif');
    setInput(q(host, 'sticker-char-add-name'), '林夏专属');
    await click(q(host, 'sticker-char-add'));
    expect(qa(host, 'sticker-char-item')).toHaveLength(1);

    // 从通用库复制（同名再点一次不会重复复制）
    await click(qa(host, 'sticker-char-copy')[0]!);
    expect(qa(host, 'sticker-char-item').map(el => el.dataset.name)).toEqual(['林夏专属', '小猫撒花']);
    await click(qa(host, 'sticker-char-copy')[0]!);
    expect(qa(host, 'sticker-char-item')).toHaveLength(2);
    expect(q(host, 'settings-notice').textContent).toContain('未重复复制');

    // 打开 charOnly
    setChecked(q(host, 'sticker-char-only'), true);
    await flush();
    expect((q(host, 'sticker-char-only') as HTMLInputElement).checked).toBe(true);

    // 切换角色：开关互不影响
    await click(qa(host, 'sticker-char-tab')[1]!);
    expect((q(host, 'sticker-char-only') as HTMLInputElement).checked).toBe(false);
    await click(qa(host, 'sticker-char-tab')[0]!);

    // 保存前 state 不应被改
    expect(state.appState.settings.stickerLibrary).toBeUndefined();
    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.settings.stickerLibrary.injectEnabled).toBe(false);
    expect(state.appState.settings.stickerLibrary.charOnly).toEqual({ 林夏: true });
    expect(state.appState.settings.stickerLibrary.byCharacter).toEqual({
      林夏: [
        { name: '林夏专属', url: 'https://example.test/lin1.gif' },
        { name: '小猫撒花', url: 'https://example.test/s1.gif' },
      ],
    });

    // 删除角色表情包两步确认
    const removeButtons = qa(host, 'sticker-char-remove');
    await click(removeButtons[0]!);
    expect(qa(host, 'sticker-char-item')).toHaveLength(2);
    await click(removeButtons[0]!);
    expect(qa(host, 'sticker-char-item')).toHaveLength(1);
    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(2);
    expect(state.appState.settings.stickerLibrary.byCharacter['林夏']).toEqual([
      { name: '小猫撒花', url: 'https://example.test/s1.gif' },
    ]);
    await close(mounted);

    // 重载：读到角色表情包 + charOnly 勾选状态
    mounted = await mount();
    host = mounted.host;
    await click(q(host, 'sticker-tab-character'));
    await click(qa(host, 'sticker-char-tab')[0]!);
    expect((q(host, 'sticker-char-only') as HTMLInputElement).checked).toBe(true);
    expect(qa(host, 'sticker-char-item').map(el => el.dataset.name)).toEqual(['小猫撒花']);
    await close(mounted);
  });

  it('角色批量导入 / 替换 / 空联系人提示', async () => {
    state.appState = makeState({ contacts: [] });
    const mounted = await mount();
    const host = mounted.host;
    await click(q(host, 'sticker-tab-character'));
    expect(exists(host, 'sticker-char-tab')).toBe(false);
    expect(q(host, 'sticker-char-empty').textContent).toContain('还没有联系人');
    await close(mounted);

    state.appState = makeState();
    const second = await mount();
    const h = second.host;
    await click(q(h, 'sticker-tab-character'));
    await click(qa(h, 'sticker-char-tab')[1]!); // 周舟
    const batch = q(h, 'sticker-char-batch-text') as HTMLTextAreaElement;
    batch.value = [
      'https://example.test/z1.gif 舟一',
      'https://example.test/z2.gif 舟二',
      'https://example.test/z3.gif 舟一',
      '坏行',
    ].join('\n');
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(h, 'sticker-char-batch-apply'));
    expect(qa(h, 'sticker-char-item').map(el => el.dataset.name)).toEqual(['舟一', '舟二']);
    expect(q(h, 'settings-notice').textContent).toContain('已追加 2');
    expect(q(h, 'settings-notice').textContent).toContain('跳过 1');
    expect(q(h, 'settings-notice').textContent).toContain('忽略 1');

    // 替换为 1 个
    setSelect(q(h, 'sticker-char-batch-mode'), 'replace');
    batch.value = 'https://example.test/z4.gif 舟三';
    batch.dispatchEvent(new Event('input', { bubbles: true }));
    await flush();
    await click(q(h, 'sticker-char-batch-apply'));
    expect(qa(h, 'sticker-char-item').map(el => el.dataset.name)).toEqual(['舟三']);
    await click(q(h, 'stickers-save'));
    expect(state.appState.settings.stickerLibrary.byCharacter).toEqual({
      周舟: [{ name: '舟三', url: 'https://example.test/z4.gif' }],
    });
    await close(second);
  });
});

describe('表情包库 · 注入开关 / 坏数据 / 无状态', () => {
  it('injectEnabled 开关：切换、保存、重载读回、关闭后再保存', async () => {
    let mounted = await mount();
    let host = mounted.host;
    const box = q(host, 'sticker-inject-enabled') as HTMLInputElement;
    expect(box.checked).toBe(false);
    setChecked(box, true);
    await flush();
    expect(state.appState.settings.stickerLibrary).toBeUndefined();
    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.settings.stickerLibrary.injectEnabled).toBe(true);
    expect(state.appState.settings.stickerLibrary.byCharacter).toEqual({});
    expect(state.appState.settings.stickerLibrary.charOnly).toEqual({});
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect((q(host, 'sticker-inject-enabled') as HTMLInputElement).checked).toBe(true);
    setChecked(q(host, 'sticker-inject-enabled'), false);
    await flush();
    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(2);
    expect(state.appState.settings.stickerLibrary.injectEnabled).toBe(false);
    await close(mounted);
  });

  it('坏数据不崩：离奇 stickers / stickerLibrary 归一化后可继续编辑保存', async () => {
    state.appState = makeState({
      stickers: [null, 42, { name: '缺链接' }, 'https://example.test/plain.gif', { name: '好图', url: 'https://example.test/good.gif' }],
      stickerLibrary: {
        injectEnabled: 'yes',
        charOnly: 'oops',
        byCharacter: { 林夏: 'bad', 周舟: [{ name: '', url: 'https://example.test/z.gif' }, { name: '无链接' }] },
      },
    });
    const mounted = await mount();
    const host = mounted.host;
    expect(qa(host, 'sticker-item')).toHaveLength(2);
    await click(q(host, 'sticker-tab-character'));
    await click(qa(host, 'sticker-char-tab')[1]!); // 周舟
    expect(qa(host, 'sticker-char-item')).toHaveLength(1);
    expect(qa(host, 'sticker-char-item')[0]!.dataset.name).toBe('未命名表情包');

    await click(q(host, 'sticker-tab-common'));
    setInput(q(host, 'stickers-add-url'), '');
    setInput(q(host, 'stickers-add-name'), '');
    await click(q(host, 'stickers-add'));
    expect(q(host, 'settings-notice').textContent).toContain('URL');
    setInput(q(host, 'stickers-add-url'), 'https://example.test/after.gif');
    setInput(q(host, 'stickers-add-name'), '坏数据后新增');
    await click(q(host, 'stickers-add'));
    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.stickers.map((item: any) => item.name)).toEqual([
      '未命名表情包', '好图', '坏数据后新增',
    ]);
    expect(state.appState.settings.stickerLibrary.injectEnabled).toBe(false);
    expect(state.appState.settings.stickerLibrary.charOnly).toEqual({});
    await close(mounted);
  });

  it('没有角色卡状态：显示提示、不崩、保存不触发 scheduleSave', async () => {
    state.appState = null;
    const mounted = await mount();
    const host = mounted.host;
    expect(q(host, 'settings-subpage')).not.toBeNull();
    expect(q(host, 'settings-notice').textContent).toContain('角色卡状态');
    setInput(q(host, 'stickers-add-url'), 'https://example.test/x.gif');
    setInput(q(host, 'stickers-add-name'), '无状态');
    await click(q(host, 'stickers-add'));
    await click(q(host, 'stickers-save'));
    expect(state.saves).toBe(0);
    await click(q(host, 'sticker-tab-character'));
    expect(q(host, 'settings-notice').textContent).toContain('角色卡状态');
    await close(mounted);
  });
});
