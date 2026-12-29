import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

/**
 * 设置 · 角色数据（0.2.5 真正可编辑版）：
 * 列表 / 新增 / 编辑 / 两步删除；角色码只读、新角色最小未用；群聊重要人物用户固定第一。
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

import CharactersPage from '../src/modules/settings/ui/CharactersPage.vue';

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
      contacts: [
        {
          id: 'c1',
          name: '角色甲',
          nickname: '阿甲',
          avatar: 'https://example.test/a1.png',
          email: 'a@example.test',
          chatBg: '',
          dynamicBg: '',
          onlineStyle: '温和',
          roleCode: 1,
        },
        {
          id: 'c2',
          name: '角色乙',
          nickname: '阿乙',
          avatar: '',
          email: '',
          chatBg: '',
          dynamicBg: '',
          onlineStyle: '',
          roleCode: 5,
        },
      ],
      groups: [
        {
          id: 'g1',
          name: '测试群',
          avatar: '',
          mainMembers: ['{{user}}', '角色甲'],
          otherMembers: '其他群友',
          description: '群简介',
          chatBg: '',
        },
      ],
    },
    assets: {
      backgrounds: ['https://example.test/bg-a.png', 'https://example.test/bg-b.png'],
      randomAvatars: ['https://example.test/av-a.png', 'https://example.test/av-b.png'],
      fonts: [],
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
});

async function flush(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function mountPage() {
  const host = document.createElement('div');
  document.body.append(host);
  const app: App = createApp(CharactersPage);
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
  if (!el) throw new Error('missing input');
  const input = el as HTMLInputElement | HTMLTextAreaElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await flush();
}

async function setCheckbox(el: Element | null, checked: boolean): Promise<void> {
  if (!el) throw new Error('missing checkbox');
  const box = el as HTMLInputElement;
  box.checked = checked;
  box.dispatchEvent(new Event('change', { bubbles: true }));
  await flush();
}

async function click(el: Element | null): Promise<void> {
  if (!el) throw new Error('missing clickable');
  (el as HTMLElement).click();
  await flush();
}

describe('设置 · 角色数据（0.2.5）', () => {
  it('列表渲染角色与群聊；空列表显示空态与添加按钮', async () => {
    const { host, unmount } = await mountPage();
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('characters');
    const contacts = host.querySelectorAll('[data-sp-test="characters-contact"]');
    expect(contacts.length).toBe(2);
    expect(byAttr(host, 'characters-contact', 'data-character-id', 'c1')?.textContent).toContain('角色甲');
    expect(byAttr(host, 'characters-contact', 'data-character-id', 'c1')?.textContent).toContain('阿甲');
    expect(byAttr(host, 'characters-contact', 'data-character-id', 'c1')?.textContent).toContain('角色码 01');
    expect(byAttr(host, 'characters-contact', 'data-character-id', 'c2')?.textContent).toContain('角色码 05');
    const groups = host.querySelectorAll('[data-sp-test="characters-group"]');
    expect(groups.length).toBe(1);
    expect(groups[0]!.textContent).toContain('测试群');
    expect(groups[0]!.textContent).toContain('2 位重要成员');

    unmount();
    state.appState = makeState();
    state.appState.profile.contacts = [];
    state.appState.profile.groups = [];
    const second = await mountPage();
    expect(q(second.host, 'characters-empty')).not.toBeNull();
    expect(q(second.host, 'groups-empty')).not.toBeNull();
    expect(q(second.host, 'characters-add-contact')).not.toBeNull();
    expect(q(second.host, 'characters-add-group')).not.toBeNull();
  });

  it('添加角色：默认字段、时间戳 id、最小未用角色码（跳过已用）并进入编辑', async () => {
    const { host } = await mountPage();
    await click(q(host, 'characters-add-contact'));

    expect(currentState().profile.contacts).toHaveLength(3);
    const created = currentState().profile.contacts[2]!;
    expect(created.roleCode).toBe(2); // 已用 1、5 → 取 2
    expect(created.id.startsWith('contact-')).toBe(true);
    expect(created.name).toBe('新角色');
    expect(created.nickname).toBe('新朋友');
    expect(created.avatar).toBe('https://example.test/av-a.png');
    expect(created.chatBg).toBe('https://example.test/bg-a.png');
    expect(created.dynamicBg).toBe('https://example.test/bg-a.png');
    expect(created.email).toBe('');
    expect(created.onlineStyle).toBe('');
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已新增角色');

    // 自动进入编辑视图，角色码只读显示 02。
    expect((q(host, 'character-name') as HTMLInputElement).value).toBe('新角色');
    expect(q(host, 'character-role-code')?.textContent).toContain('02');
    expect((q(host, 'character-avatar') as HTMLInputElement).value).toBe('https://example.test/av-a.png');

    // 返回列表，再添加一个角色：取最小未用 03，默认名避让为「新角色2」。
    await click(q(host, 'character-back'));
    expect(q(host, 'characters-add-contact')).not.toBeNull();
    await click(q(host, 'characters-add-contact'));
    expect(currentState().profile.contacts).toHaveLength(4);
    const second = currentState().profile.contacts[3]!;
    expect(second.roleCode).toBe(3);
    expect(second.name).toBe('新角色2');
    expect(second.id).not.toBe(created.id);
    expect(state.saves).toBe(2);
  });

  it('已用角色码为 02/03 时，新角色分配 01（00 永远留给用户）', async () => {
    state.appState = makeState();
    state.appState.profile.contacts = [
      { ...state.appState.profile.contacts[0]!, roleCode: 2 },
      { ...state.appState.profile.contacts[1]!, roleCode: 3 },
    ];
    const { host } = await mountPage();
    await click(q(host, 'characters-add-contact'));
    expect(currentState().profile.contacts[2]!.roleCode).toBe(1);
    const allCodes = currentState().profile.contacts.map(contact => contact.roleCode);
    expect(allCodes).toEqual([2, 3, 1]);
    expect(allCodes).not.toContain(0);
  });

  it('编辑角色：全部字段保存写回、角色码不变、群聊重要人物同步改名；重挂载仍在', async () => {
    const { host, unmount } = await mountPage();
    await click(byAttr(host, 'characters-contact', 'data-character-id', 'c1'));
    expect((q(host, 'character-name') as HTMLInputElement).value).toBe('角色甲');
    expect((q(host, 'character-nickname') as HTMLInputElement).value).toBe('阿甲');
    expect((q(host, 'character-id') as HTMLInputElement).value).toBe('c1');
    expect((q(host, 'character-email') as HTMLInputElement).value).toBe('a@example.test');
    expect((q(host, 'character-online-style') as HTMLTextAreaElement).value).toBe('温和');
    expect((q(host, 'character-chat-bg') as HTMLInputElement).value).toBe('');
    expect((q(host, 'character-dynamic-bg') as HTMLInputElement).value).toBe('');

    await setInput(q(host, 'character-name'), '角色丙');
    await setInput(q(host, 'character-nickname'), '丙丙');
    await setInput(q(host, 'character-id'), 'c3');
    await setInput(q(host, 'character-email'), 'c@example.test');
    await setInput(q(host, 'character-avatar'), 'https://example.test/c.png');
    await setInput(q(host, 'character-chat-bg'), 'https://example.test/bg-b.png');
    await setInput(q(host, 'character-dynamic-bg'), 'https://example.test/bg-a.png');
    await setInput(q(host, 'character-online-style'), '活泼开朗，喜欢发表情包');
    await click(q(host, 'character-save'));

    const contact = currentState().profile.contacts[0]!;
    expect(contact.name).toBe('角色丙');
    expect(contact.nickname).toBe('丙丙');
    expect(contact.id).toBe('c3');
    expect(contact.email).toBe('c@example.test');
    expect(contact.avatar).toBe('https://example.test/c.png');
    expect(contact.chatBg).toBe('https://example.test/bg-b.png');
    expect(contact.dynamicBg).toBe('https://example.test/bg-a.png');
    expect(contact.onlineStyle).toBe('活泼开朗，喜欢发表情包');
    expect(contact.roleCode).toBe(1);
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存角色');
    // 改名同步到群聊重要人物。
    expect(currentState().profile.groups[0]!.mainMembers).toEqual(['{{user}}', '角色丙']);

    unmount();
    const second = await mountPage();
    const row = byAttr(second.host, 'characters-contact', 'data-character-id', 'c3');
    expect(row).not.toBeNull();
    expect(row!.textContent).toContain('角色丙');
    expect(row!.textContent).toContain('丙丙');
    expect(byAttr(second.host, 'characters-contact', 'data-character-id', 'c1')).toBeNull();
    await click(row);
    expect((q(second.host, 'character-name') as HTMLInputElement).value).toBe('角色丙');
    expect((q(second.host, 'character-email') as HTMLInputElement).value).toBe('c@example.test');
    expect((q(second.host, 'character-online-style') as HTMLTextAreaElement).value).toBe('活泼开朗，喜欢发表情包');
  });

  it('角色校验：重名、重 ID、空姓名都阻止保存并提示错误', async () => {
    const { host } = await mountPage();
    await click(byAttr(host, 'characters-contact', 'data-character-id', 'c1'));

    await setInput(q(host, 'character-name'), '角色乙');
    await click(q(host, 'character-save'));
    expect(q(host, 'settings-notice')?.textContent).toContain('已有同名角色');
    expect(currentState().profile.contacts[0]!.name).toBe('角色甲');
    expect(state.saves).toBe(0);

    await setInput(q(host, 'character-name'), '角色甲');
    await setInput(q(host, 'character-id'), 'c2');
    await click(q(host, 'character-save'));
    expect(q(host, 'settings-notice')?.textContent).toContain('已被其他角色使用');
    expect(currentState().profile.contacts[0]!.id).toBe('c1');
    expect(state.saves).toBe(0);

    await setInput(q(host, 'character-id'), 'c1');
    await setInput(q(host, 'character-name'), '   ');
    await click(q(host, 'character-save'));
    expect(q(host, 'settings-notice')?.textContent).toContain('不能为空');
    expect(currentState().profile.contacts[0]!.name).toBe('角色甲');
    expect(state.saves).toBe(0);

    // 修正后可以正常保存。
    await setInput(q(host, 'character-name'), '角色甲改');
    await click(q(host, 'character-save'));
    expect(currentState().profile.contacts[0]!.name).toBe('角色甲改');
    expect(state.saves).toBe(1);
  });

  it('角色头像 / 背景可从库中选择并保存', async () => {
    const { host } = await mountPage();
    await click(byAttr(host, 'characters-contact', 'data-character-id', 'c2'));
    await click(q(host, 'character-avatar-option'));
    expect((q(host, 'character-avatar') as HTMLInputElement).value).toBe('https://example.test/av-a.png');
    await click(byAttr(host, 'character-bg-option', 'data-field', 'chatBg'));
    expect((q(host, 'character-chat-bg') as HTMLInputElement).value).toBe('https://example.test/bg-a.png');
    await click(byAttr(host, 'character-bg-option', 'data-field', 'dynamicBg'));
    expect((q(host, 'character-dynamic-bg') as HTMLInputElement).value).toBe('https://example.test/bg-a.png');
    await click(q(host, 'character-save'));
    const contact = currentState().profile.contacts[1]!;
    expect(contact.avatar).toBe('https://example.test/av-a.png');
    expect(contact.chatBg).toBe('https://example.test/bg-a.png');
    expect(contact.dynamicBg).toBe('https://example.test/bg-a.png');
    expect(state.saves).toBe(1);
  });

  it('删除角色：两步确认；从群聊重要人物移除；重挂载后不再出现', async () => {
    const { host, unmount } = await mountPage();
    await click(byAttr(host, 'characters-contact', 'data-character-id', 'c1'));

    await click(q(host, 'character-delete'));
    expect(currentState().profile.contacts).toHaveLength(2);
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('确认删除');
    expect(q(host, 'character-delete')?.textContent).toContain('确认删除角色');

    await click(q(host, 'character-delete'));
    expect(currentState().profile.contacts.map(contact => contact.id)).toEqual(['c2']);
    expect(currentState().profile.groups[0]!.mainMembers).toEqual(['{{user}}']);
    expect(state.saves).toBe(1);
    expect(q(host, 'characters-list')).not.toBeNull();
    expect(q(host, 'settings-notice')?.textContent).toContain('已删除角色');

    unmount();
    const second = await mountPage();
    expect(second.host.querySelectorAll('[data-sp-test="characters-contact"]').length).toBe(1);
    expect(byAttr(second.host, 'characters-contact', 'data-character-id', 'c1')).toBeNull();
  });

  it('添加群聊：用户固定第一、勾选联系人、编辑全部字段保存；重挂载仍在', async () => {
    const { host, unmount } = await mountPage();
    await click(q(host, 'characters-add-group'));

    expect(currentState().profile.groups).toHaveLength(2);
    const created = currentState().profile.groups[1]!;
    expect(created.id.startsWith('group-')).toBe(true);
    expect(created.name).toBe('新群聊');
    expect(created.avatar).toBe('https://example.test/av-a.png');
    expect(created.chatBg).toBe('https://example.test/bg-a.png');
    expect(created.mainMembers).toEqual(['{{user}}']);
    expect(created.otherMembers).toBe('');
    expect(created.description).toBe('');
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已新增群聊');

    const userBox = byAttr(host, 'group-main-member', 'data-member', '{{user}}') as HTMLInputElement;
    expect(userBox).not.toBeNull();
    expect(userBox.checked).toBe(true);
    expect(userBox.disabled).toBe(true);
    const members = Array.from(host.querySelectorAll<HTMLElement>('[data-sp-test="group-main-member"]')).map(
      el => el.getAttribute('data-member'),
    );
    expect(members[0]).toBe('{{user}}');
    expect(members).toContain('角色甲');
    expect(members).toContain('角色乙');

    await setCheckbox(byAttr(host, 'group-main-member', 'data-member', '角色甲'), true);
    await click(q(host, 'group-save'));
    expect(currentState().profile.groups[1]!.mainMembers).toEqual(['{{user}}', '角色甲']);
    expect(state.saves).toBe(2);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存群聊');

    await setInput(q(host, 'group-name'), '学习小组');
    await setInput(q(host, 'group-avatar'), 'https://example.test/g.png');
    await setInput(q(host, 'group-other-members'), '群友一、群友二');
    await setInput(q(host, 'group-description'), '一起学习的小组');
    await setInput(q(host, 'group-chat-bg'), 'https://example.test/bg-b.png');
    await click(q(host, 'group-save'));
    const group = currentState().profile.groups[1]!;
    expect(group.name).toBe('学习小组');
    expect(group.avatar).toBe('https://example.test/g.png');
    expect(group.otherMembers).toBe('群友一、群友二');
    expect(group.description).toBe('一起学习的小组');
    expect(group.chatBg).toBe('https://example.test/bg-b.png');
    expect(group.mainMembers).toEqual(['{{user}}', '角色甲']);
    expect(state.saves).toBe(3);

    // 取消勾选联系人后，用户仍固定第一。
    await setCheckbox(byAttr(host, 'group-main-member', 'data-member', '角色甲'), false);
    await click(q(host, 'group-save'));
    expect(currentState().profile.groups[1]!.mainMembers).toEqual(['{{user}}']);
    expect(state.saves).toBe(4);

    unmount();
    const second = await mountPage();
    const row = second.host.querySelectorAll('[data-sp-test="characters-group"]')[1]!;
    expect(row.textContent).toContain('学习小组');
    expect(row.textContent).toContain('1 位重要成员');
  });

  it('已有群聊：旧版字符串 mainMembers 可编辑；规范化为用户第一的数组；其他成员数组兼容', async () => {
    state.appState = makeState();
    const legacy = state.appState.profile.groups[0]!;
    legacy.mainMembers = '角色甲、{{user}}';
    legacy.otherMembers = ['群友一', '群友二'];

    const { host } = await mountPage();
    await click(byAttr(host, 'characters-group', 'data-group-id', 'g1'));

    const members = Array.from(host.querySelectorAll<HTMLElement>('[data-sp-test="group-main-member"]')).map(
      el => el.getAttribute('data-member'),
    );
    expect(members).toEqual(['{{user}}', '角色甲', '角色乙']);
    const userBox = byAttr(host, 'group-main-member', 'data-member', '{{user}}') as HTMLInputElement;
    expect(userBox.checked).toBe(true);
    expect(userBox.disabled).toBe(true);
    expect((byAttr(host, 'group-main-member', 'data-member', '角色甲') as HTMLInputElement).checked).toBe(true);
    expect((byAttr(host, 'group-main-member', 'data-member', '角色乙') as HTMLInputElement).checked).toBe(false);
    expect((q(host, 'group-other-members') as HTMLInputElement).value).toBe('群友一、群友二');

    await setCheckbox(byAttr(host, 'group-main-member', 'data-member', '角色甲'), false);
    await click(q(host, 'group-save'));
    expect(currentState().profile.groups[0]!.mainMembers).toEqual(['{{user}}']);
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存群聊');

    await setInput(q(host, 'group-other-members'), '新群友');
    await click(q(host, 'group-save'));
    expect(currentState().profile.groups[0]!.otherMembers).toBe('新群友');
    expect(state.saves).toBe(2);
  });

  it('群聊校验：空群名与重名都阻止保存', async () => {
    const { host } = await mountPage();
    await click(byAttr(host, 'characters-group', 'data-group-id', 'g1'));

    await setInput(q(host, 'group-name'), '   ');
    await click(q(host, 'group-save'));
    expect(q(host, 'settings-notice')?.textContent).toContain('不能为空');
    expect(currentState().profile.groups[0]!.name).toBe('测试群');
    expect(state.saves).toBe(0);

    await click(q(host, 'group-back'));
    await click(q(host, 'characters-add-group')); // 新群聊，自动保存 1 次
    await setInput(q(host, 'group-name'), '测试群');
    await click(q(host, 'group-save'));
    expect(q(host, 'settings-notice')?.textContent).toContain('已有同名群聊');
    expect(currentState().profile.groups[1]!.name).toBe('新群聊');
    expect(state.saves).toBe(1);
  });

  it('删除群聊：两步确认；重挂载后仍在；空态正常', async () => {
    const { host, unmount } = await mountPage();
    await click(byAttr(host, 'characters-group', 'data-group-id', 'g1'));
    await click(q(host, 'group-delete'));
    expect(currentState().profile.groups).toHaveLength(1);
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice')?.textContent).toContain('确认删除');
    await click(q(host, 'group-delete'));
    expect(currentState().profile.groups).toHaveLength(0);
    expect(state.saves).toBe(1);
    expect(q(host, 'groups-empty')).not.toBeNull();
    expect(q(host, 'settings-notice')?.textContent).toContain('已删除群聊');

    unmount();
    const second = await mountPage();
    expect(q(second.host, 'groups-empty')).not.toBeNull();
    expect(second.host.querySelectorAll('[data-sp-test="characters-group"]').length).toBe(0);
  });

  it('characters-save 在列表与编辑视图都能保存；新增角色时用户姓名为真实姓名', async () => {
    state.appState = makeState();
    state.appState.profile.user.name = '林知夏';
    const { host } = await mountPage();

    await click(q(host, 'characters-add-contact'));
    expect(state.saves).toBe(1);
    expect(q(host, 'character-name')).not.toBeNull();
    await setInput(q(host, 'character-nickname'), '临时昵称');
    await click(q(host, 'characters-save'));
    expect(currentState().profile.contacts[2]!.nickname).toBe('临时昵称');
    expect(state.saves).toBe(2);

    await click(q(host, 'character-back'));
    await click(q(host, 'characters-add-group'));
    expect(currentState().profile.groups[1]!.mainMembers).toEqual(['林知夏']);
    const userBox = byAttr(host, 'group-main-member', 'data-member', '林知夏') as HTMLInputElement;
    expect(userBox.checked).toBe(true);
    expect(userBox.disabled).toBe(true);

    await click(q(host, 'group-back'));
    await click(q(host, 'characters-save'));
    // 1 添加角色 + 1 编辑视图 characters-save + 1 添加群聊 + 1 列表 characters-save
    expect(state.saves).toBe(4);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存到角色卡');
  });

  it('没有角色卡状态时显示空态，不抛错', async () => {
    state.appState = null;
    const { host } = await mountPage();
    expect(q(host, 'characters-state-empty')).not.toBeNull();
    expect(q(host, 'characters-add-contact')).toBeNull();
    expect(host.querySelectorAll('input, textarea, select').length).toBe(0);
  });
});
