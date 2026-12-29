import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

// 给 AutoReplyPage 的 store 用可控假状态（state.settings 跨挂载保留，模拟角色卡）。
const { storeState } = vi.hoisted(() => ({
  storeState: {
    saves: 0,
    appState: { settings: {} } as { settings: Record<string, any> },
  },
}));

vi.mock('../src/app/store', () => ({
  phoneStore: {
    get state() {
      return storeState.appState;
    },
    get character() {
      return { avatar: 'fake.png', name: '角色' };
    },
    saving: false,
    saveError: null,
    activeModule: null,
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
}));

import AutoReplyPage from '../src/modules/settings/ui/AutoReplyPage.vue';
import {
  AUTO_REPLY_APP_KEYS,
  AUTO_REPLY_APPS,
  AUTO_REPLY_INSERT_KEYS,
  AUTO_REPLY_INSERTS,
  buildAutoMessageContent,
  buildAutoMessageEntryName,
  buildPhoneInsertEntryName,
  buildPhoneInsertMainContent,
  defaultAutoReplySettings,
  enabledAutoReplyApps,
  enabledAutoReplyInserts,
  normalizeAutoReplySettings,
  parseAutoMessageApps,
  parsePhoneInsertKeys,
  readAutoReplySettings,
  writeAutoReplySettings,
  type AutoReplySettings,
} from '../src/modules/settings/auto-reply-settings';
import {
  DEFAULT_PHONE_INSERT_MAIN_NAME,
  PHONE_INSERT_NOTE_NAME,
} from '../src/platform/worldbook';

// ---------------------------------------------------------------------------
// 假的世界书服务（原生 SillyTavern 上下文）
// ---------------------------------------------------------------------------

interface FakeEntry {
  uid: number;
  displayIndex: number;
  comment: string;
  content: string;
  disable: boolean;
  constant: boolean;
  selective: boolean;
  key: string[];
  position: number;
  role: number | null;
  depth: number;
  order: number;
  [key: string]: any;
}

interface FakeBook {
  entries: Record<string, FakeEntry>;
}

let fakeBooks: Record<string, FakeBook> = {};
let fakeLorebooks: string[] = [];
let fakePrimary = '';
let loadCalls: string[] = [];
let saveCalls: Array<{ name: string; data: FakeBook; immediately: unknown }> = [];
let failSave = false;

function rawEntry(uid: number, comment: string, patch: Partial<FakeEntry> = {}): FakeEntry {
  return {
    uid,
    displayIndex: uid,
    comment,
    content: `content-${uid}`,
    disable: false,
    constant: true,
    selective: false,
    key: [],
    position: 1,
    role: 0,
    depth: 0,
    order: 100,
    ...patch,
  };
}

function installFakeWorldbook(
  books: Record<string, FakeBook>,
  options: { primary?: string; lorebooks?: string[] } = {},
): void {
  fakeBooks = JSON.parse(JSON.stringify(books));
  fakeLorebooks = options.lorebooks ?? Object.keys(fakeBooks);
  fakePrimary = options.primary ?? '';
  loadCalls = [];
  saveCalls = [];
  failSave = false;

  const context = {
    loadWorldInfo: vi.fn(async (name: string) => {
      loadCalls.push(name);
      if (!(name in fakeBooks)) return { entries: {} };
      return { entries: JSON.parse(JSON.stringify(fakeBooks[name]!.entries)) };
    }),
    saveWorldInfo: vi.fn(async (name: string, data: any, immediately?: boolean) => {
      saveCalls.push({ name, data: JSON.parse(JSON.stringify(data)), immediately });
      if (failSave) throw new Error('boom-save');
      fakeBooks[name] = { entries: JSON.parse(JSON.stringify(data?.entries ?? {})) };
    }),
    getWorldInfoNames: vi.fn(async () => [...fakeLorebooks]),
  };

  (globalThis as any).SillyTavern = { getContext: () => context };
  (globalThis as any).TavernHelper = {
    getCurrentCharPrimaryLorebook: () => fakePrimary,
    getCharLorebooks: () => ({ primary: fakePrimary, additional: [] }),
    getLorebooks: () => [...fakeLorebooks],
  };
}

function removeFakeWorldbook(): void {
  delete (globalThis as any).SillyTavern;
  delete (globalThis as any).TavernHelper;
  fakeBooks = {};
  fakeLorebooks = [];
  fakePrimary = '';
  loadCalls = [];
  saveCalls = [];
}

// ---------------------------------------------------------------------------
// 挂载 / DOM 工具
// ---------------------------------------------------------------------------

const mounted: Array<{ app: App; host: HTMLElement }> = [];

async function settle(rounds = 3): Promise<void> {
  for (let index = 0; index < rounds; index += 1) {
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  await nextTick();
}

async function mountPage(): Promise<{ host: HTMLElement; app: App }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(AutoReplyPage);
  app.mount(host);
  await settle();
  const record = { app, host };
  mounted.push(record);
  return record;
}

function release(record: { app: App; host: HTMLElement }): void {
  record.app.unmount();
  record.host.remove();
  const index = mounted.indexOf(record);
  if (index >= 0) mounted.splice(index, 1);
}

function unmountAll(): void {
  for (const record of mounted.splice(0)) {
    record.app.unmount();
    record.host.remove();
  }
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

function setChecked(el: HTMLElement | null, checked: boolean): void {
  if (!el) throw new Error('checkbox not found');
  (el as HTMLInputElement).checked = checked;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function setSelect(el: HTMLElement | null, value: string): void {
  if (!el) throw new Error('select not found');
  (el as HTMLSelectElement).value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function isChecked(root: ParentNode, hook: string): boolean {
  return (q(root, hook) as HTMLInputElement | null)?.checked === true;
}

beforeEach(() => {
  localStorage.clear();
  storeState.saves = 0;
  storeState.appState = { settings: {} };
});

afterEach(() => {
  unmountAll();
  removeFakeWorldbook();
  localStorage.clear();
  failSave = false;
});

// ---------------------------------------------------------------------------
// 纯模型
// ---------------------------------------------------------------------------

describe('auto-reply-settings 模型', () => {
  it('默认开关：4 个应用关闭、4 个文中插入开启；元数据 8 项与 hooks 对应', () => {
    expect(AUTO_REPLY_APP_KEYS).toEqual(['private_chat', 'group_chat', 'dynamic', 'live_list']);
    expect(AUTO_REPLY_INSERT_KEYS).toEqual(['msg', 'add', 'dyn', 'apps']);
    expect(AUTO_REPLY_APPS.map(app => app.key)).toEqual([...AUTO_REPLY_APP_KEYS]);
    expect(AUTO_REPLY_INSERTS.map(item => item.key)).toEqual([...AUTO_REPLY_INSERT_KEYS]);

    const defaults = defaultAutoReplySettings();
    expect(defaults).toEqual({
      enabledApps: { private_chat: false, group_chat: false, dynamic: false, live_list: false },
      insertApps: { msg: true, add: true, dyn: true, apps: true },
    });
    expect(enabledAutoReplyApps(defaults)).toEqual([]);
    expect(enabledAutoReplyInserts(defaults)).toEqual(['msg', 'add', 'dyn', 'apps']);
  });

  it('容错归一化：接受 {enabledApps,insertApps} 与旧版 {settings,phoneInsertSettings}，坏值回默认', () => {
    const normalized = normalizeAutoReplySettings({
      enabledApps: { private_chat: true, dynamic: 'yes', live_list: false },
      insertApps: { msg: false, add: 1, apps: true },
    });
    expect(normalized.enabledApps).toEqual({ private_chat: true, group_chat: false, dynamic: false, live_list: false });
    expect(normalized.insertApps).toEqual({ msg: false, add: true, dyn: true, apps: true });

    const legacy = normalizeAutoReplySettings({
      settings: { private_chat: true, group_chat: true },
      phoneInsertSettings: { msg: false, dyn: false },
    });
    expect(legacy.enabledApps).toEqual({ private_chat: true, group_chat: true, dynamic: false, live_list: false });
    expect(legacy.insertApps).toEqual({ msg: false, add: true, dyn: false, apps: true });

    for (const bad of [null, undefined, 42, 'text', [], { enabledApps: 'x', insertApps: null }]) {
      expect(normalizeAutoReplySettings(bad)).toEqual(defaultAutoReplySettings());
    }
  });

  it('state 读写：写 state.settings.autoReply 并保留其他设置；坏 state 返回错误不抛错；旧本机键只读兜底', () => {
    const state: any = { settings: { enabledModules: { forum: false }, other: 'keep' } };
    const next: AutoReplySettings = {
      enabledApps: { private_chat: true, group_chat: false, dynamic: true, live_list: false },
      insertApps: { msg: false, add: true, dyn: true, apps: true },
    };
    const written = writeAutoReplySettings(state, next);
    expect(written.ok).toBe(true);
    expect(state.settings.enabledModules).toEqual({ forum: false });
    expect(state.settings.other).toBe('keep');
    expect(state.settings.autoReply).toEqual(next);
    expect(readAutoReplySettings(state)).toEqual(next);

    // state 没有 autoReply 时读旧本机键（只读兜底）；state 有值时以 state 为准。
    const stateWithout: any = { settings: {} };
    localStorage.setItem('phone_autoreply_settings', JSON.stringify({ enabledApps: { private_chat: true }, insertApps: { apps: false } }));
    const fallback = readAutoReplySettings(stateWithout);
    expect(fallback.enabledApps.private_chat).toBe(true);
    expect(fallback.insertApps.apps).toBe(false);
    expect(readAutoReplySettings(state).enabledApps.group_chat).toBe(false);
    // state 为 null 时也只读兜底旧本机键；清掉本机键后才回默认。
    expect(readAutoReplySettings(null)).toEqual(fallback);
    localStorage.clear();
    expect(readAutoReplySettings(null)).toEqual(defaultAutoReplySettings());

    expect(writeAutoReplySettings(null, next).ok).toBe(false);
    expect(writeAutoReplySettings(undefined, next).ok).toBe(false);
  });

  it('旧条目名与内容构建：按开启项生成 [auto_message:…] / [phone_insert:…]；默认文本中性无演示人名', () => {
    expect(buildAutoMessageEntryName([])).toBe('[auto_message]主动发消息指令');
    expect(buildAutoMessageEntryName(['dynamic', 'private_chat'])).toBe('[auto_message:private_chat,dynamic]主动发消息指令');
    expect(buildAutoMessageEntryName(['live_list', 'group_chat', 'private_chat', 'dynamic'])).toBe(
      '[auto_message:private_chat,group_chat,dynamic,live_list]主动发消息指令',
    );
    expect(parseAutoMessageApps('[auto_message:private_chat,dynamic]主动发消息指令')).toEqual(['private_chat', 'dynamic']);
    expect(parseAutoMessageApps('[auto_message]主动发消息指令')).toEqual([]);
    expect(parseAutoMessageApps('其他条目')).toBeNull();

    expect(buildPhoneInsertEntryName([])).toBe('[phone_insert]文中插入手机内容格式');
    expect(buildPhoneInsertEntryName(['apps', 'msg'])).toBe('[phone_insert:msg,apps]文中插入手机内容格式');
    expect(buildPhoneInsertEntryName(['msg', 'add', 'dyn', 'apps'])).toBe(DEFAULT_PHONE_INSERT_MAIN_NAME);
    expect(parsePhoneInsertKeys('[phone_insert:msg,apps]文中插入手机内容格式')).toEqual(['msg', 'apps']);
    expect(parsePhoneInsertKeys('[phone_insert_note]文中插入手机内容提示')).toBeNull();

    // 主动发消息内容：只列出开启的应用。
    expect(buildAutoMessageContent([])).toBe('');
    const autoContent = buildAutoMessageContent(['private_chat', 'dynamic']);
    expect(autoContent).toContain('private_chat');
    expect(autoContent).toContain('dynamic');
    expect(autoContent).toContain('<send_message>');
    expect(autoContent).toContain('发私聊给 {{user}}');
    expect(autoContent).not.toContain('group_chat');
    expect(autoContent).not.toContain('live_list');

    // 文中插入内容：按开启项裁剪。
    expect(buildPhoneInsertMainContent([])).toBe('');
    const msgOnly = buildPhoneInsertMainContent(['msg']);
    expect(msgOnly).toContain('<msg_format>');
    expect(msgOnly).toContain('<msg>');
    expect(msgOnly).not.toContain('【文中加好友：<add>】');
    const full = buildPhoneInsertMainContent();
    expect(full).toContain('【文中加好友：<add>】');
    expect(full).toContain('【文中动态与评论：<dyn>/<dcm>】');
    expect(full).toContain('【手机原生卡片】');

    // 默认文本是中性占位，不含旧演示/测试人名。
    for (const name of ['张三', '李四', '老猫', '沐遇露', '汐绵奈', '海临二中', '转校生']) {
      expect(autoContent).not.toContain(name);
      expect(full).not.toContain(name);
    }
  });
});

// ---------------------------------------------------------------------------
// 页面：保存 + 重载
// ---------------------------------------------------------------------------

describe('自动回复页面 · 开关持久化', () => {
  it('渲染 8 个开关与状态；编辑 → 保存写 state.settings.autoReply + scheduleSave → 重载仍在', async () => {
    installFakeWorldbook({ 主世界书: { entries: {} } }, { primary: '主世界书', lorebooks: ['主世界书'] });
    const first = await mountPage();

    expect(q(first.host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('auto-reply');
    const status = q(first.host, 'autoreply-status')!;
    expect(status.getAttribute('data-worldbook')).toBe('主世界书');
    expect(status.getAttribute('data-auto-message')).toBe('0');
    expect(status.getAttribute('data-phone-insert')).toBe('0');
    expect(status.textContent).toContain('主动发消息条目 未添加');
    expect(status.textContent).toContain('文中插入条目 未添加');

    for (const key of AUTO_REPLY_APP_KEYS) expect(q(first.host, `autoreply-toggle-${key}`), key).not.toBeNull();
    for (const key of AUTO_REPLY_INSERT_KEYS) expect(q(first.host, `autoreply-toggle-${key}`), key).not.toBeNull();

    // 默认值
    expect(isChecked(first.host, 'autoreply-toggle-private_chat')).toBe(false);
    expect(isChecked(first.host, 'autoreply-toggle-group_chat')).toBe(false);
    expect(isChecked(first.host, 'autoreply-toggle-dynamic')).toBe(false);
    expect(isChecked(first.host, 'autoreply-toggle-live_list')).toBe(false);
    expect(isChecked(first.host, 'autoreply-toggle-msg')).toBe(true);
    expect(isChecked(first.host, 'autoreply-toggle-add')).toBe(true);
    expect(isChecked(first.host, 'autoreply-toggle-dyn')).toBe(true);
    expect(isChecked(first.host, 'autoreply-toggle-apps')).toBe(true);
    expect(q(first.host, 'autoreply-save')).not.toBeNull();
    expect(q(first.host, 'autoreply-sync-worldbook')).not.toBeNull();

    // 编辑但未保存：state 不应变化。
    setChecked(q(first.host, 'autoreply-toggle-private_chat'), true);
    setChecked(q(first.host, 'autoreply-toggle-group_chat'), true);
    setChecked(q(first.host, 'autoreply-toggle-msg'), false);
    setChecked(q(first.host, 'autoreply-toggle-dyn'), false);
    await nextTick();
    expect(storeState.appState.settings.autoReply).toBeUndefined();
    expect(q(first.host, 'autoreply-status')?.textContent).toContain('有未保存修改');

    q(first.host, 'autoreply-save')!.click();
    await settle();

    expect(storeState.appState.settings.autoReply).toEqual({
      enabledApps: { private_chat: true, group_chat: true, dynamic: false, live_list: false },
      insertApps: { msg: false, add: true, dyn: false, apps: true },
    });
    expect(storeState.saves).toBe(1);
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已保存自动回复设置');
    expect(q(first.host, 'autoreply-status')?.textContent).not.toContain('有未保存修改');

    // 重载（重新挂载）：从 state 读回，8 个开关保持。
    release(first);
    const second = await mountPage();
    expect(isChecked(second.host, 'autoreply-toggle-private_chat')).toBe(true);
    expect(isChecked(second.host, 'autoreply-toggle-group_chat')).toBe(true);
    expect(isChecked(second.host, 'autoreply-toggle-dynamic')).toBe(false);
    expect(isChecked(second.host, 'autoreply-toggle-live_list')).toBe(false);
    expect(isChecked(second.host, 'autoreply-toggle-msg')).toBe(false);
    expect(isChecked(second.host, 'autoreply-toggle-add')).toBe(true);
    expect(isChecked(second.host, 'autoreply-toggle-dyn')).toBe(false);
    expect(isChecked(second.host, 'autoreply-toggle-apps')).toBe(true);
    expect(storeState.saves).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 页面：同步世界书
// ---------------------------------------------------------------------------

describe('自动回复页面 · 同步世界书', () => {
  it('按旧条目名更新：创建 [auto_message:…] 指令、重命名/启用 [phone_insert:…] 并保留原内容；状态刷新', async () => {
    installFakeWorldbook(
      {
        主世界书: {
          entries: {
            '20': rawEntry(20, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', {
              content: 'CUSTOM_BODY_AUTOREPLY_MARK',
              position: 1,
              role: 0,
              order: 105,
            }),
            '21': rawEntry(21, '无关条目', { content: '不要动我' }),
          },
        },
      },
      { primary: '主世界书', lorebooks: ['主世界书'] },
    );

    const first = await mountPage();
    let status = q(first.host, 'autoreply-status')!;
    expect(status.getAttribute('data-worldbook')).toBe('主世界书');
    expect(status.getAttribute('data-auto-message')).toBe('0');
    expect(status.getAttribute('data-phone-insert')).toBe('1');
    expect(status.textContent).toContain('主动发消息条目 未添加');
    expect(status.textContent).toContain('文中插入条目 已添加');

    // 开启私聊 + 动态；关闭文中消息 + 文中动态。
    setChecked(q(first.host, 'autoreply-toggle-private_chat'), true);
    setChecked(q(first.host, 'autoreply-toggle-dynamic'), true);
    setChecked(q(first.host, 'autoreply-toggle-msg'), false);
    setChecked(q(first.host, 'autoreply-toggle-dyn'), false);
    await nextTick();

    q(first.host, 'autoreply-sync-worldbook')!.click();
    await settle();

    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('主世界书');
    expect(saveCalls[0]!.immediately).toBe(true);

    const book = fakeBooks['主世界书']!.entries;
    expect(Object.keys(book).sort()).toEqual(['20', '21', '22']);

    const autoEntry = Object.values(book).find(entry => entry.comment.startsWith('[auto_message'))!;
    expect(autoEntry).toBeTruthy();
    expect(autoEntry.uid).toBe(22);
    expect(autoEntry.comment).toBe('[auto_message:private_chat,dynamic]主动发消息指令');
    expect(autoEntry.content).toContain('private_chat');
    expect(autoEntry.content).toContain('dynamic');
    expect(autoEntry.content).toContain('发私聊给 {{user}}');
    expect(autoEntry.content).not.toContain('group_chat');
    expect(autoEntry.content).not.toContain('live_list');
    expect(autoEntry).toMatchObject({
      disable: false,
      constant: true,
      selective: false,
      position: 4,
      role: 0,
      depth: 0,
      order: 100,
    });

    const insertEntry = book['20']!;
    expect(insertEntry.comment).toBe('[phone_insert:add,apps]文中插入手机内容格式');
    // 已有正文提示词内容必须保留（不能被自动回复同步覆盖）。
    expect(insertEntry.content).toBe('CUSTOM_BODY_AUTOREPLY_MARK');
    expect(insertEntry).toMatchObject({ disable: false, constant: true, selective: false, position: 1, role: 0, order: 105 });
    expect(book['21']!.content).toBe('不要动我');

    // 同步时顺带保存开关到角色卡。
    expect(storeState.appState.settings.autoReply).toEqual({
      enabledApps: { private_chat: true, group_chat: false, dynamic: true, live_list: false },
      insertApps: { msg: false, add: true, dyn: false, apps: true },
    });
    expect(storeState.saves).toBe(1);
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已同步世界书');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已创建主动发消息条目');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('文中插入条目已按开关重命名并启用');

    status = q(first.host, 'autoreply-status')!;
    expect(status.getAttribute('data-auto-message')).toBe('1');
    expect(status.getAttribute('data-phone-insert')).toBe('1');
    expect(first.host.textContent).toContain('[auto_message:private_chat,dynamic]主动发消息指令');
    expect(first.host.textContent).toContain('[phone_insert:add,apps]文中插入手机内容格式');

    // 关闭所有主动发消息应用 → 再次同步会移除旧的 auto_message 条目，其余不动。
    setChecked(q(first.host, 'autoreply-toggle-private_chat'), false);
    setChecked(q(first.host, 'autoreply-toggle-dynamic'), false);
    await nextTick();
    q(first.host, 'autoreply-sync-worldbook')!.click();
    await settle();

    expect(saveCalls).toHaveLength(2);
    expect(saveCalls[1]!.immediately).toBe(true);
    const afterRemove = fakeBooks['主世界书']!.entries;
    expect(Object.values(afterRemove).some(entry => entry.comment.startsWith('[auto_message'))).toBe(false);
    expect(afterRemove['20']!.content).toBe('CUSTOM_BODY_AUTOREPLY_MARK');
    expect(afterRemove['21']!.content).toBe('不要动我');
    expect(q(first.host, 'autoreply-status')!.getAttribute('data-auto-message')).toBe('0');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已移除旧的主动发消息条目');

    // 关闭所有文中插入项：不覆盖已有正文提示词，也不做无意义写入。
    setChecked(q(first.host, 'autoreply-toggle-add'), false);
    setChecked(q(first.host, 'autoreply-toggle-apps'), false);
    await nextTick();
    q(first.host, 'autoreply-sync-worldbook')!.click();
    await settle();
    expect(saveCalls).toHaveLength(2);
    expect(fakeBooks['主世界书']!.entries['20']!.content).toBe('CUSTOM_BODY_AUTOREPLY_MARK');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('保持不变');

    // 重载后开关仍为保存值。
    release(first);
    const second = await mountPage();
    expect(isChecked(second.host, 'autoreply-toggle-private_chat')).toBe(false);
    expect(isChecked(second.host, 'autoreply-toggle-add')).toBe(false);
    expect(isChecked(second.host, 'autoreply-toggle-apps')).toBe(false);
    expect(q(second.host, 'autoreply-status')!.getAttribute('data-auto-message')).toBe('0');
    expect(q(second.host, 'autoreply-status')!.getAttribute('data-phone-insert')).toBe('1');
  });

  it('主世界书无条目时默认仍是主世界书；手选非主世界书后才显示状态并同步到该书；未绑定 / 无 API 时清晰报错', async () => {
    // 1) 主世界书为空，测试世界书已有 phone_insert 条目 → 默认仍只显示主世界书（未添加），不自动切到测试书。
    installFakeWorldbook(
      {
        空书: { entries: {} },
        小手机测试世界书: {
          entries: {
            '31': rawEntry(31, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', {
              content: 'TEST_BOOK_BODY',
              position: 1,
              order: 105,
            }),
          },
        },
      },
      { primary: '空书', lorebooks: ['空书', '小手机测试世界书'] },
    );
    let page = await mountPage();
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-worldbook')).toBe('空书');
    expect(q(page.host, 'autoreply-current')?.textContent).toBe('空书');
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-phone-insert')).toBe('0');
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-auto-message')).toBe('0');
    expect(q(page.host, 'autoreply-non-primary')).toBeNull();
    expect(q(page.host, 'autoreply-status')?.textContent).toContain('文中插入条目 未添加');
    // 未自动显示测试书里的条目名。
    expect(page.host.textContent).not.toContain('[phone_insert:msg,add,dyn,apps]');

    // 下拉仍列出所有世界书 + 主世界书；手选非主世界书后才显示其状态与「非主世界书」提示。
    const select = q(page.host, 'autoreply-worldbook-select') as HTMLSelectElement;
    expect(Array.from(select.options).map(option => option.value)).toEqual(['', '空书', '小手机测试世界书']);
    expect(select.value).toBe('空书');
    setSelect(select, '小手机测试世界书');
    await settle();
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-worldbook')).toBe('小手机测试世界书');
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-phone-insert')).toBe('1');
    expect(q(page.host, 'autoreply-status')?.textContent).toContain('文中插入条目 已添加');
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-auto-message')).toBe('0');
    expect(q(page.host, 'autoreply-non-primary')?.textContent).toContain('正在查看非主世界书：小手机测试世界书');
    expect(q(page.host, 'autoreply-non-primary')?.textContent).toContain('非当前角色主世界书，保存只写这本');

    setChecked(q(page.host, 'autoreply-toggle-private_chat'), true);
    await nextTick();
    q(page.host, 'autoreply-sync-worldbook')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('小手机测试世界书');
    expect(Object.values(fakeBooks['小手机测试世界书']!.entries).some(entry => entry.comment === '[auto_message:private_chat]主动发消息指令')).toBe(true);
    expect(fakeBooks['小手机测试世界书']!.entries['31']!.content).toBe('TEST_BOOK_BODY');
    expect(fakeBooks['空书']!.entries).toEqual({});
    release(page);

    // 2b) 未绑定主世界书，但列表里有其他书 → 默认空态不自动选；手选后才显示状态。
    installFakeWorldbook(
      {
        其他书: {
          entries: {
            '41': rawEntry(41, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', { content: '其他书正文' }),
          },
        },
      },
      { primary: '', lorebooks: ['其他书'] },
    );
    page = await mountPage();
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-worldbook')).toBe('');
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-phone-insert')).toBe('0');
    expect(q(page.host, 'autoreply-status')?.textContent).toContain('未绑定主世界书');
    expect(q(page.host, 'autoreply-non-primary')).toBeNull();
    const unboundSelect = q(page.host, 'autoreply-worldbook-select') as HTMLSelectElement;
    expect(Array.from(unboundSelect.options).map(option => option.value)).toEqual(['', '其他书']);
    expect(unboundSelect.value).toBe('');
    setSelect(unboundSelect, '其他书');
    await settle();
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-worldbook')).toBe('其他书');
    expect(q(page.host, 'autoreply-status')!.getAttribute('data-phone-insert')).toBe('1');
    expect(q(page.host, 'autoreply-status')?.textContent).toContain('文中插入条目 已添加');
    expect(q(page.host, 'autoreply-non-primary')?.textContent).toContain('正在查看非主世界书：其他书');
    expect(saveCalls).toHaveLength(0);
    release(page);

    // 2) API 可用但未绑定且无世界书。
    installFakeWorldbook({}, { primary: '', lorebooks: [] });
    page = await mountPage();
    expect(q(page.host, 'autoreply-status')?.textContent).toContain('未绑定主世界书');
    q(page.host, 'autoreply-sync-worldbook')!.click();
    await settle();
    expect(q(page.host, 'settings-notice')?.textContent).toContain('没有绑定世界书');
    expect(q(page.host, 'settings-notice')?.textContent).toContain('无法同步');
    expect(saveCalls).toHaveLength(0);
    // 开关仍可保存到角色卡。
    setChecked(q(page.host, 'autoreply-toggle-dynamic'), true);
    await nextTick();
    q(page.host, 'autoreply-save')!.click();
    await settle();
    expect(storeState.appState.settings.autoReply.enabledApps.dynamic).toBe(true);
    release(page);

    // 3) API 不可用：仍可保存开关；同步给出明确错误。
    removeFakeWorldbook();
    storeState.appState = { settings: {} };
    page = await mountPage();
    expect(q(page.host, 'autoreply-status')?.textContent).toContain('未连接酒馆世界书接口');
    setChecked(q(page.host, 'autoreply-toggle-live_list'), true);
    await nextTick();
    q(page.host, 'autoreply-save')!.click();
    await settle();
    expect(storeState.appState.settings.autoReply.enabledApps.live_list).toBe(true);
    q(page.host, 'autoreply-sync-worldbook')!.click();
    await settle();
    expect(q(page.host, 'settings-notice')?.textContent).toContain('无法同步');
    expect(saveCalls).toHaveLength(0);
  });

  it('同步写入失败：明确报错、不崩；恢复后可重试成功', async () => {
    installFakeWorldbook({ 主世界书: { entries: {} } }, { primary: '主世界书', lorebooks: ['主世界书'] });
    const { host } = await mountPage();
    failSave = true;
    setChecked(q(host, 'autoreply-toggle-private_chat'), true);
    await nextTick();

    q(host, 'autoreply-sync-worldbook')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('保存世界书');
    expect(q(host, 'settings-notice')?.textContent).toContain('失败');
    expect(q(host, 'settings-notice')?.textContent).toContain('boom-save');
    expect(fakeBooks['主世界书']!.entries).toEqual({});
    expect(q(host, 'autoreply-status')!.getAttribute('data-auto-message')).toBe('0');

    failSave = false;
    q(host, 'autoreply-sync-worldbook')!.click();
    await settle();
    expect(saveCalls).toHaveLength(2);
    expect(saveCalls[1]!.immediately).toBe(true);
    const savedAuto = Object.values(fakeBooks['主世界书']!.entries).find(entry => entry.comment.startsWith('[auto_message'));
    expect(savedAuto?.comment).toBe('[auto_message:private_chat]主动发消息指令');
    expect(q(host, 'autoreply-status')!.getAttribute('data-auto-message')).toBe('1');
    expect(q(host, 'settings-notice')?.textContent).toContain('已同步世界书');
  });
});
