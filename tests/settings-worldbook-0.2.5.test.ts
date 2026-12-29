import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App, type Component } from 'vue';
import WorldbookPage from '../src/modules/settings/ui/WorldbookPage.vue';
import PromptsInsertPage from '../src/modules/settings/ui/PromptsInsertPage.vue';
import {
  DEFAULT_PHONE_INSERT_MAIN_NAME,
  PHONE_INSERT_NOTE_NAME,
  applyEntryTag,
  buildEntryTag,
  deleteWorldbookEntries,
  findPromptInsertEntries,
  getCurrentPrimaryWorldbook,
  isWorldbookAvailable,
  listWorldbooks,
  parseEntryTag,
  readWorldbook,
  saveWorldbook,
  saveWorldbookEntries,
  stripEntryTag,
} from '../src/platform/worldbook';
import {
  DEFAULT_PHONE_INSERT_NOTE_CONTENT,
  buildPhoneInsertMainContent,
} from '../src/modules/settings/auto-reply-settings';

// ---------------------------------------------------------------------------
// 假的世界书服务：模拟原生 SillyTavern.getContext() 的 loadWorldInfo / saveWorldInfo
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
    customField: `keep-${uid}`,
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
      if (failSave) throw new Error('disk full');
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

async function mount(component: Component): Promise<{ host: HTMLElement; app: App }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(component);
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

function qa(root: ParentNode, hook: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`[data-sp-test="${hook}"]`));
}

function setInput(el: HTMLElement | null, value: string): void {
  if (!el) throw new Error('input not found');
  (el as HTMLInputElement | HTMLTextAreaElement).value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function setSelect(el: HTMLElement | null, value: string): void {
  if (!el) throw new Error('select not found');
  (el as HTMLSelectElement).value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function setChecked(el: HTMLElement | null, checked: boolean): void {
  if (!el) throw new Error('checkbox not found');
  (el as HTMLInputElement).checked = checked;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function text(el: HTMLElement | null): string {
  return el?.textContent ?? '';
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  unmountAll();
  removeFakeWorldbook();
  localStorage.clear();
  failSave = false;
});

// ---------------------------------------------------------------------------
// worldbook.ts 纯逻辑
// ---------------------------------------------------------------------------

describe('worldbook.ts：原生世界书读写适配', () => {
  it('读取当前角色主世界书并归一化原生条目（comment/disable/constant/position/role/depth/order）', async () => {
    installFakeWorldbook(
      {
        主世界书: {
          entries: {
            '1': rawEntry(1, '<前置>世界观', {
              content: '世界内容',
              position: 0,
              role: null as any,
              depth: 4,
              order: 90,
              constant: false,
              selective: true,
              key: ['世界', '设定'],
            }),
            '7': rawEntry(7, '角色条目', { disable: true, position: 4, role: 2, depth: 3, order: 12 }),
          },
        },
      },
      { primary: '主世界书', lorebooks: ['主世界书', '其他书'] },
    );

    expect(isWorldbookAvailable()).toBe(true);
    expect(await getCurrentPrimaryWorldbook()).toBe('主世界书');
    expect(await listWorldbooks()).toEqual(['主世界书', '其他书']);

    const result = await readWorldbook('主世界书');
    expect(result.ok).toBe(true);
    expect(result.entries).toHaveLength(2);
    expect(result.entries[0]).toMatchObject({
      uid: 1,
      name: '<前置>世界观',
      content: '世界内容',
      enabled: true,
      strategyType: 'selective',
      keys: ['世界', '设定'],
      positionType: 'before_character_definition',
      role: 'system',
      depth: 4,
      order: 90,
    });
    expect(result.entries[0]!.raw.customField).toBe('keep-1');
    expect(result.entries[1]).toMatchObject({
      uid: 7,
      enabled: false,
      positionType: 'at_depth',
      role: 'assistant',
      depth: 3,
      order: 12,
    });
  });

  it('saveWorldbookEntries：更新 / 新建 / 删除一次完成，调用 saveWorldInfo(name,data,true) 并保留未知字段', async () => {
    installFakeWorldbook(
      {
        主世界书: {
          entries: {
            '1': rawEntry(1, '第一条', { content: '旧1' }),
            '2': rawEntry(2, '第二条', { content: '旧2' }),
          },
        },
      },
      { primary: '主世界书' },
    );

    const result = await saveWorldbookEntries(
      '主世界书',
      [
        {
          uid: 1,
          name: '<后置>第一条',
          content: '新1',
          enabled: false,
          strategyType: 'selective',
          keys: ['k1', 'k2'],
          positionType: 'at_depth',
          role: 'assistant',
          depth: 3,
          order: 9,
        },
        {
          uid: -1,
          name: '新增条目',
          content: '新增内容',
          enabled: true,
          strategyType: 'constant',
          positionType: 'after_character_definition',
          role: 'system',
          depth: 0,
          order: 50,
        },
      ],
      { removeUids: [2] },
    );

    expect(result.ok).toBe(true);
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('主世界书');
    expect(saveCalls[0]!.immediately).toBe(true);

    const saved = fakeBooks['主世界书']!.entries;
    expect(Object.keys(saved)).toEqual(['1', '3']);
    expect(saved['2']).toBeUndefined();

    const first = saved['1']!;
    expect(first).toMatchObject({
      comment: '<后置>第一条',
      content: '新1',
      disable: true,
      constant: false,
      selective: true,
      key: ['k1', 'k2'],
      position: 4,
      role: 2,
      depth: 3,
      order: 9,
    });
    expect(first.customField).toBe('keep-1');

    const created = saved['3']!;
    expect(created).toMatchObject({
      uid: 3,
      comment: '新增条目',
      content: '新增内容',
      disable: false,
      constant: true,
      selective: false,
      position: 1,
      role: 0,
      depth: 0,
      order: 50,
    });
  });

  it('saveWorldbook（整批 upsert）与 deleteWorldbookEntries 不误伤未涉及条目', async () => {
    installFakeWorldbook(
      {
        主世界书: {
          entries: {
            '1': rawEntry(1, '第一条', { content: '旧1' }),
            '2': rawEntry(2, '第二条', { content: '旧2' }),
          },
        },
      },
      { primary: '主世界书' },
    );
    const read = await readWorldbook('主世界书');
    const edited = read.entries.map(entry =>
      entry.uid === 1 ? { ...entry, content: '整批新1', order: 5 } : entry,
    );
    const savedAll = await saveWorldbook('主世界书', edited);
    expect(savedAll.ok).toBe(true);
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.immediately).toBe(true);
    expect(fakeBooks['主世界书']!.entries['1']!.content).toBe('整批新1');
    expect(fakeBooks['主世界书']!.entries['1']!.order).toBe(5);
    expect(fakeBooks['主世界书']!.entries['2']!.content).toBe('旧2');

    const deleted = await deleteWorldbookEntries('主世界书', [2]);
    expect(deleted.ok).toBe(true);
    expect(deleted.removedCount).toBe(1);
    expect(Object.keys(fakeBooks['主世界书']!.entries)).toEqual(['1']);
  });

  it('API 不可用 / 坏数据：返回失败结果不抛未捕获错误', async () => {
    removeFakeWorldbook();
    expect(isWorldbookAvailable()).toBe(false);
    expect(await listWorldbooks()).toEqual([]);
    expect(await getCurrentPrimaryWorldbook()).toBe('');

    const readResult = await readWorldbook('任意世界书');
    expect(readResult.ok).toBe(false);
    expect(readResult.error).toContain('无法连接酒馆世界书接口');
    expect(readResult.entries).toEqual([]);

    const saved = await saveWorldbookEntries('任意世界书', [{ name: 'a', content: 'b' }], { removeUids: [1] });
    expect(saved.ok).toBe(false);
    expect(saved.error).toContain('无法连接酒馆世界书接口');
    expect(saveCalls).toHaveLength(0);

    // entries 为数组、缺字段、含 null：容错归一化。
    installFakeWorldbook(
      {
        arr: {
          entries: [
            { uid: 3, comment: '数组条目' },
            null as any,
            { uid: 4 },
          ] as any,
        },
      },
      { primary: 'arr' },
    );
    const arrResult = await readWorldbook('arr');
    expect(arrResult.ok).toBe(true);
    expect(arrResult.entries).toHaveLength(2);
    expect(arrResult.entries[0]).toMatchObject({
      uid: 3,
      name: '数组条目',
      content: '',
      enabled: true,
      strategyType: 'selective',
      positionType: 'after_character_definition',
      role: 'system',
      depth: 0,
      order: 100,
    });
    expect(arrResult.entries[1]!.name).toBe('');
  });

  it('标签解析 / 生成 / 清除 与旧版约定一致', () => {
    expect(parseEntryTag('普通标题')).toBeNull();
    expect(parseEntryTag('<前置>世界观')).toMatchObject({ type: 'before', characterNames: [], pageName: '', variablePath: '' });
    expect(parseEntryTag('<后置>世界观')).toMatchObject({ type: 'after' });
    expect(parseEntryTag('<人物|甲, 乙、丙>标题')).toMatchObject({
      type: 'character',
      characterNames: ['甲', '乙', '丙'],
    });
    expect(parseEntryTag('<人物|甲,乙|好感度|0-50>标题')).toMatchObject({
      type: 'character',
      characterNames: ['甲', '乙'],
      variablePath: '好感度',
      range: '0-50',
    });
    expect(parseEntryTag('<页面|私聊|变量|>标题')).toMatchObject({ type: 'page', pageName: '私聊', variablePath: '变量' });

    expect(buildEntryTag({ type: 'before' })).toBe('<前置>');
    expect(buildEntryTag({ type: 'after' })).toBe('<后置>');
    expect(buildEntryTag({ type: 'character', characterNames: '甲，乙、丙' })).toBe('<人物|甲,乙,丙>');
    expect(buildEntryTag({ type: 'character', characterNames: '' })).toBe('');
    expect(buildEntryTag({ type: 'page', pageName: ' 私聊 ' })).toBe('<页面|私聊>');
    expect(buildEntryTag({ type: 'page', pageName: '   ' })).toBe('');
    expect(buildEntryTag({ type: 'remove' })).toBe('');

    expect(applyEntryTag('世界观', { type: 'before' })).toBe('<前置>世界观');
    expect(applyEntryTag('<前置>世界观', { type: 'after' })).toBe('<后置>世界观');
    expect(applyEntryTag('<前置>世界观', { type: 'character', characterNames: '甲,乙' })).toBe('<人物|甲,乙>世界观');
    expect(applyEntryTag('世界观', { type: 'page', pageName: '动态' })).toBe('<页面|动态>世界观');
    expect(applyEntryTag('<人物|甲>世界观', { type: 'remove' })).toBe('世界观');
    expect(applyEntryTag('<前置>世界观', { type: 'none' })).toBe('世界观');
    expect(stripEntryTag('<后置>标题')).toBe('标题');
    expect(stripEntryTag('无标签')).toBe('无标签');
  });

  it('按旧条目名查找两条插入世界书提示词', async () => {
    installFakeWorldbook(
      {
        书: {
          entries: {
            '1': rawEntry(1, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', { content: '正文' }),
            '2': rawEntry(2, '[phone_insert_note]文中插入手机内容提示', { content: '附加' }),
            '3': rawEntry(3, '其他'),
          },
        },
      },
      { primary: '书' },
    );
    const read = await readWorldbook('书');
    const found = findPromptInsertEntries(read.entries);
    expect(found.main?.uid).toBe(1);
    expect(found.note?.uid).toBe(2);
    expect(DEFAULT_PHONE_INSERT_MAIN_NAME).toBe('[phone_insert:msg,add,dyn,apps]文中插入手机内容格式');
    expect(PHONE_INSERT_NOTE_NAME).toBe('[phone_insert_note]文中插入手机内容提示');
  });
});

// ---------------------------------------------------------------------------
// 世界书管理页面
// ---------------------------------------------------------------------------

describe('世界书管理页面', () => {
  function seedMainBook(): void {
    installFakeWorldbook(
      {
        主世界书: {
          entries: {
            '1': rawEntry(1, '<前置>世界观', { content: '旧世界观内容', order: 105 }),
            '2': rawEntry(2, '人物条目', { content: '旧人物内容', constant: false, selective: true, position: 0, role: 1 }),
          },
        },
        其他世界书: {
          entries: {
            '5': rawEntry(5, '其他条目', { content: '其他内容' }),
          },
        },
      },
      { primary: '主世界书', lorebooks: ['主世界书', '其他世界书'] },
    );
  }

  it('真读当前角色主世界书并列出条目；编辑常用字段 → 保存调用 saveWorldInfo(name,data,true) → 刷新 / 重载仍在', async () => {
    seedMainBook();
    const first = await mount(WorldbookPage);

    expect(q(first.host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('worldbook');
    expect(text(q(first.host, 'worldbook-current'))).toBe('主世界书');
    expect(text(q(first.host, 'worldbook-primary'))).toBe('主世界书');
    expect(qa(first.host, 'worldbook-entry').length).toBe(2);
    expect(qa(first.host, 'worldbook-entry')[0]!.getAttribute('data-uid')).toBe('1');
    expect((q(first.host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('<前置>世界观');
    expect((q(first.host, 'worldbook-entry-content') as HTMLTextAreaElement).value).toBe('旧世界观内容');

    setInput(q(first.host, 'worldbook-entry-title'), '<后置>新世界观');
    setInput(q(first.host, 'worldbook-entry-content'), '新的世界观内容');
    setChecked(q(first.host, 'worldbook-entry-enabled'), false);
    setSelect(q(first.host, 'worldbook-entry-strategy'), 'selective');
    setSelect(q(first.host, 'worldbook-entry-position'), 'at_depth');
    setSelect(q(first.host, 'worldbook-entry-role'), 'user');
    setInput(q(first.host, 'worldbook-entry-depth'), '3');
    setInput(q(first.host, 'worldbook-entry-order'), '12');
    setInput(q(first.host, 'worldbook-entry-keys'), '甲，乙, 丙');
    await nextTick();
    expect(q(first.host, 'worldbook-dirty')).not.toBeNull();

    q(first.host, 'worldbook-entry-save')!.click();
    await settle();

    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('主世界书');
    expect(saveCalls[0]!.immediately).toBe(true);
    const stored = fakeBooks['主世界书']!.entries['1']!;
    expect(stored).toMatchObject({
      uid: 1,
      comment: '<后置>新世界观',
      content: '新的世界观内容',
      disable: true,
      constant: false,
      selective: true,
      key: ['甲', '乙', '丙'],
      position: 4,
      role: 1,
      depth: 3,
      order: 12,
    });
    expect(stored.customField).toBe('keep-1');
    // 未编辑的条目原样保留。
    expect(fakeBooks['主世界书']!.entries['2']!.comment).toBe('人物条目');
    expect(fakeBooks['主世界书']!.entries['2']!.content).toBe('旧人物内容');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已保存条目');
    // 保存后会重新读取：界面显示已持久化的值。
    expect((q(first.host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('<后置>新世界观');
    expect((q(first.host, 'worldbook-entry-enabled') as HTMLInputElement).checked).toBe(false);

    // 刷新（丢弃未保存修改，重新读取保存后的值）。
    setInput(q(first.host, 'worldbook-entry-content'), '未保存草稿');
    await nextTick();
    const loadsBeforeRefresh = loadCalls.length;
    q(first.host, 'worldbook-refresh')!.click();
    await settle();
    expect(loadCalls.length).toBeGreaterThan(loadsBeforeRefresh);
    expect((q(first.host, 'worldbook-entry-content') as HTMLTextAreaElement).value).toBe('新的世界观内容');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已刷新世界书');

    // 重新挂载（模拟刷新页面）：从世界书重新读出，编辑仍在。
    release(first);
    const second = await mount(WorldbookPage);
    expect((q(second.host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('<后置>新世界观');
    expect((q(second.host, 'worldbook-entry-content') as HTMLTextAreaElement).value).toBe('新的世界观内容');
    expect((q(second.host, 'worldbook-entry-enabled') as HTMLInputElement).checked).toBe(false);
    expect((q(second.host, 'worldbook-entry-strategy') as HTMLSelectElement).value).toBe('selective');
    expect((q(second.host, 'worldbook-entry-position') as HTMLSelectElement).value).toBe('at_depth');
    expect((q(second.host, 'worldbook-entry-role') as HTMLSelectElement).value).toBe('user');
    expect((q(second.host, 'worldbook-entry-depth') as HTMLInputElement).value).toBe('3');
    expect((q(second.host, 'worldbook-entry-order') as HTMLInputElement).value).toBe('12');
    expect((q(second.host, 'worldbook-entry-keys') as HTMLInputElement).value).toBe('甲, 乙, 丙');
  });

  it('标签快捷写 / 清除、切换世界书、批量启用禁用与批量加标签', async () => {
    seedMainBook();
    const { host } = await mount(WorldbookPage);

    // 标签快捷按钮
    setInput(q(host, 'worldbook-tag-character-names'), '甲, 乙');
    q(host, 'worldbook-tag-character')!.click();
    await nextTick();
    expect((q(host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('<人物|甲,乙>世界观');

    setInput(q(host, 'worldbook-tag-page-name'), '私聊');
    q(host, 'worldbook-tag-page')!.click();
    await nextTick();
    expect((q(host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('<页面|私聊>世界观');

    q(host, 'worldbook-tag-after')!.click();
    await nextTick();
    expect((q(host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('<后置>世界观');

    q(host, 'worldbook-tag-clear')!.click();
    await nextTick();
    expect((q(host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('世界观');
    expect((q(host, 'worldbook-entry-content') as HTMLTextAreaElement).value).toBe('旧世界观内容');

    // 切换世界书
    setSelect(q(host, 'worldbook-select'), '其他世界书');
    await settle();
    expect(text(q(host, 'worldbook-current'))).toBe('其他世界书');
    expect(qa(host, 'worldbook-entry').length).toBe(1);
    expect((q(host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('其他条目');

    setSelect(q(host, 'worldbook-select'), '主世界书');
    await settle();
    expect(qa(host, 'worldbook-entry').length).toBe(2);

    // 批量：勾选两条 → 加 <后置> 标签 + 启用 → 保存
    const boxes = qa(host, 'worldbook-entry-select');
    setChecked(boxes[0]!, true);
    setChecked(boxes[1]!, true);
    await nextTick();
    setSelect(q(host, 'worldbook-batch-tag'), 'after');
    setSelect(q(host, 'worldbook-batch-enabled'), 'enable');
    q(host, 'worldbook-batch-apply')!.click();
    await settle();

    let book = fakeBooks['主世界书']!.entries;
    expect(book['1']!.comment.startsWith('<后置>')).toBe(true);
    expect(book['2']!.comment.startsWith('<后置>')).toBe(true);
    expect(book['1']!.disable).toBe(false);
    expect(book['2']!.disable).toBe(false);
    expect(q(host, 'settings-notice')?.textContent).toContain('已批量更新 2 条');
    expect(saveCalls.at(-1)!.immediately).toBe(true);

    // 批量禁用
    q(host, 'worldbook-batch-disable')!.click();
    await settle();
    book = fakeBooks['主世界书']!.entries;
    expect(book['1']!.disable).toBe(true);
    expect(book['2']!.disable).toBe(true);
    expect(q(host, 'settings-notice')?.textContent).toContain('已批量禁用 2 条');

    // 批量启用
    q(host, 'worldbook-batch-enable')!.click();
    await settle();
    book = fakeBooks['主世界书']!.entries;
    expect(book['1']!.disable).toBe(false);
    expect(book['2']!.disable).toBe(false);

    // 批量清除标签
    setSelect(q(host, 'worldbook-batch-tag'), 'remove');
    setSelect(q(host, 'worldbook-batch-enabled'), 'keep');
    q(host, 'worldbook-batch-apply')!.click();
    await settle();
    book = fakeBooks['主世界书']!.entries;
    expect(book['1']!.comment).not.toContain('<');
    expect(book['2']!.comment).not.toContain('<');
  });

  it('保存全部：按当前列表写回世界书；保存失败有明确提示且不崩', async () => {
    seedMainBook();
    const { host } = await mount(WorldbookPage);

    setInput(q(host, 'worldbook-entry-content'), '保存全部用内容');
    q(host, 'worldbook-save-all')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.immediately).toBe(true);
    expect(fakeBooks['主世界书']!.entries['1']!.content).toBe('保存全部用内容');
    expect(fakeBooks['主世界书']!.entries['2']!.content).toBe('旧人物内容');
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存全部 2 条');

    // 保存失败：错误提示包含原因，原数据未变。
    failSave = true;
    setInput(q(host, 'worldbook-entry-content'), '这次会失败');
    q(host, 'worldbook-entry-save')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('保存世界书');
    expect(q(host, 'settings-notice')?.textContent).toContain('disk full');
    expect(fakeBooks['主世界书']!.entries['1']!.content).toBe('保存全部用内容');

    // 恢复后再次保存可用。
    failSave = false;
    q(host, 'worldbook-entry-save')!.click();
    await settle();
    expect(fakeBooks['主世界书']!.entries['1']!.content).toBe('这次会失败');
  });

  it('空态：未绑定 / 无 API 不崩溃；主世界书为空时默认仍只显示主世界书空态，手选非主世界书后才显示', async () => {
    // 1) API 不可用
    removeFakeWorldbook();
    let page = await mount(WorldbookPage);
    expect(text(q(page.host, 'worldbook-empty'))).toContain('无法连接酒馆世界书接口');
    expect(qa(page.host, 'worldbook-entry').length).toBe(0);
    release(page);

    // 2) 未绑定且没有任何世界书
    installFakeWorldbook({}, { primary: '', lorebooks: [] });
    page = await mount(WorldbookPage);
    expect(text(q(page.host, 'worldbook-empty'))).toContain('没有绑定主世界书');
    expect(q(page.host, 'worldbook-empty')?.textContent).toContain('手动输入');
    release(page);

    // 2b) 未绑定主世界书，但列表里有其他世界书 → 默认空态，不自动选；下拉可手选
    installFakeWorldbook(
      { 小手机测试世界书: { entries: { '9': rawEntry(9, '测试条目', { content: '测试内容' }) } } },
      { primary: '', lorebooks: ['小手机测试世界书'] },
    );
    page = await mount(WorldbookPage);
    expect(text(q(page.host, 'worldbook-primary'))).toBe('未绑定');
    expect(text(q(page.host, 'worldbook-current'))).toBe('—');
    expect(qa(page.host, 'worldbook-entry').length).toBe(0);
    expect(q(page.host, 'worldbook-empty')?.textContent).toContain('没有绑定主世界书');
    expect((q(page.host, 'worldbook-select') as HTMLSelectElement).value).toBe('');
    expect(q(page.host, 'worldbook-non-primary')).toBeNull();
    setSelect(q(page.host, 'worldbook-select'), '小手机测试世界书');
    await settle();
    expect(qa(page.host, 'worldbook-entry').length).toBe(1);
    expect(q(page.host, 'worldbook-non-primary')?.textContent).toContain('正在查看非主世界书：小手机测试世界书');
    release(page);

    // 3) 主世界书存在但为空，另一本有内容 → 默认只显示主世界书空态，不自动切到有内容书
    installFakeWorldbook(
      {
        空书: { entries: {} },
        有内容书: { entries: { '5': rawEntry(5, '备用条目', { content: '备用内容' }) } },
      },
      { primary: '空书', lorebooks: ['空书', '有内容书'] },
    );
    page = await mount(WorldbookPage);
    expect(text(q(page.host, 'worldbook-primary'))).toBe('空书');
    expect(text(q(page.host, 'worldbook-current'))).toBe('空书');
    expect(q(page.host, 'worldbook-empty')?.textContent).toContain('当前角色主世界书「空书」里还没有条目');
    expect(qa(page.host, 'worldbook-entry').length).toBe(0);
    expect(q(page.host, 'worldbook-non-primary')).toBeNull();

    // 下拉仍列出所有世界书 + 主世界书，供手动选择。
    const select = q(page.host, 'worldbook-select') as HTMLSelectElement;
    expect(Array.from(select.options).map(option => option.value)).toEqual(['', '空书', '有内容书']);
    expect(select.value).toBe('空书');

    // 手动选择非主世界书后才显示其条目与「非主世界书」提示。
    setSelect(select, '有内容书');
    await settle();
    expect(text(q(page.host, 'worldbook-current'))).toBe('有内容书');
    expect(qa(page.host, 'worldbook-entry').length).toBe(1);
    expect((q(page.host, 'worldbook-entry-title') as HTMLInputElement).value).toBe('备用条目');
    expect(q(page.host, 'worldbook-non-primary')?.textContent).toContain('正在查看非主世界书：有内容书');
    expect(q(page.host, 'worldbook-non-primary')?.textContent).toContain('非当前角色主世界书，保存只写这本');
    expect(q(page.host, 'worldbook-non-primary')?.getAttribute('data-non-primary')).toBe('1');

    // 保存写入当前显示的世界书（有内容书）。
    setInput(q(page.host, 'worldbook-entry-content'), '备用内容已修改');
    q(page.host, 'worldbook-entry-save')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('有内容书');
    expect(fakeBooks['有内容书']!.entries['5']!.content).toBe('备用内容已修改');
    expect(fakeBooks['空书']!.entries).toEqual({});

    // 刷新仍保留手选的非主世界书；再手动切回主世界书 → 空态 + 提示消失。
    q(page.host, 'worldbook-refresh')!.click();
    await settle();
    expect(text(q(page.host, 'worldbook-current'))).toBe('有内容书');
    setSelect(q(page.host, 'worldbook-select'), '空书');
    await settle();
    expect(text(q(page.host, 'worldbook-current'))).toBe('空书');
    expect(qa(page.host, 'worldbook-entry').length).toBe(0);
    expect(q(page.host, 'worldbook-non-primary')).toBeNull();
  });

  it('手动输入世界书名称加载；未知名称给出错误而不是假装成功', async () => {
    seedMainBook();
    const { host } = await mount(WorldbookPage);
    setInput(q(host, 'worldbook-name'), '其他世界书');
    q(host, 'worldbook-load')!.click();
    await settle();
    expect(text(q(host, 'worldbook-current'))).toBe('其他世界书');
    expect(qa(host, 'worldbook-entry').length).toBe(1);
    expect(q(host, 'settings-notice')?.textContent).toContain('已加载世界书「其他世界书」');

    setInput(q(host, 'worldbook-name'), '不存在的书');
    q(host, 'worldbook-load')!.click();
    await settle();
    // 原生 loadWorldInfo 对未知名称返回空书时，显示空态（不抛错、不假装有内容）。
    expect(qa(host, 'worldbook-entry').length).toBe(0);
    expect(q(host, 'worldbook-empty')).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 插入世界书提示词页面
// ---------------------------------------------------------------------------

describe('插入世界书提示词页面', () => {
  function seedPromptBook(): void {
    installFakeWorldbook(
      {
        主世界书: {
          entries: {
            '11': rawEntry(11, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', {
              content: '旧正文插入提示',
              position: 1,
              role: 0,
              depth: 0,
              order: 105,
            }),
            '12': rawEntry(12, '[phone_insert_note]文中插入手机内容提示', {
              content: '旧附加约束',
              position: 4,
              role: 0,
              depth: 0,
              order: 104,
            }),
            '13': rawEntry(13, '无关条目', { content: '不要动我' }),
          },
        },
      },
      { primary: '主世界书', lorebooks: ['主世界书'] },
    );
  }

  it('读取当前世界书两条条目；编辑正文与附加约束 → 保存更新（调用 saveWorldInfo(...true)）→ 重载仍在', async () => {
    seedPromptBook();
    const first = await mount(PromptsInsertPage);

    expect(q(first.host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('prompts-insert');
    const status = q(first.host, 'promptinsert-status')!;
    expect(status.getAttribute('data-worldbook')).toBe('主世界书');
    expect(status.getAttribute('data-main')).toBe('1');
    expect(status.getAttribute('data-note')).toBe('1');
    expect(status.textContent).toContain('已添加');
    expect((q(first.host, 'promptinsert-main-content') as HTMLTextAreaElement).value).toBe('旧正文插入提示');
    expect((q(first.host, 'promptinsert-note-content') as HTMLTextAreaElement).value).toBe('旧附加约束');

    setInput(q(first.host, 'promptinsert-main-content'), '新的正文插入提示');
    setInput(q(first.host, 'promptinsert-note-content'), '新的附加约束');
    await nextTick();
    q(first.host, 'promptinsert-save')!.click();
    await settle();

    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('主世界书');
    expect(saveCalls[0]!.immediately).toBe(true);
    const book = fakeBooks['主世界书']!.entries;
    // 更新已有条目，不新建、不丢名称。
    expect(Object.keys(book)).toEqual(['11', '12', '13']);
    expect(book['11']!.comment).toBe('[phone_insert:msg,add,dyn,apps]文中插入手机内容格式');
    expect(book['11']!.content).toBe('新的正文插入提示');
    expect(book['11']!.disable).toBe(false);
    expect(book['11']!.constant).toBe(true);
    expect(book['11']!.position).toBe(1);
    expect(book['11']!.order).toBe(105);
    expect(book['12']!.comment).toBe('[phone_insert_note]文中插入手机内容提示');
    expect(book['12']!.content).toBe('新的附加约束');
    expect(book['12']!.position).toBe(4);
    expect(book['12']!.order).toBe(104);
    expect(book['13']!.content).toBe('不要动我');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('已保存到世界书');
    expect(q(first.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('1');

    // 重新读取（丢弃未保存修改）
    setInput(q(first.host, 'promptinsert-main-content'), '未保存的草稿');
    await nextTick();
    q(first.host, 'promptinsert-read')!.click();
    await settle();
    expect((q(first.host, 'promptinsert-main-content') as HTMLTextAreaElement).value).toBe('新的正文插入提示');
    expect(q(first.host, 'settings-notice')?.textContent).toContain('重新读取');

    // 重载（重新挂载组件）后仍在。
    release(first);
    const second = await mount(PromptsInsertPage);
    expect((q(second.host, 'promptinsert-main-content') as HTMLTextAreaElement).value).toBe('新的正文插入提示');
    expect((q(second.host, 'promptinsert-note-content') as HTMLTextAreaElement).value).toBe('新的附加约束');
    expect(q(second.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('1');
    expect(q(second.host, 'promptinsert-status')!.getAttribute('data-note')).toBe('1');
  });

  it('恢复默认只填入中性默认文本（不含演示人名）；移除采用两步确认并保留编辑内容；再次保存可重建', async () => {
    seedPromptBook();
    const { host } = await mount(PromptsInsertPage);

    setInput(q(host, 'promptinsert-main-content'), '会被默认覆盖');
    q(host, 'promptinsert-reset')!.click();
    await nextTick();
    const defaultMain = (q(host, 'promptinsert-main-content') as HTMLTextAreaElement).value;
    const defaultNote = (q(host, 'promptinsert-note-content') as HTMLTextAreaElement).value;
    expect(defaultMain).toBe(buildPhoneInsertMainContent());
    expect(defaultNote).toBe(DEFAULT_PHONE_INSERT_NOTE_CONTENT);
    expect(defaultMain).toContain('<msg_format>');
    expect(defaultMain).toContain('<msg>');
    expect(defaultNote).toContain('<additional_constraints>');
    // 默认文本是中性占位，不含旧演示/测试人名。
    for (const name of ['张三', '李四', '老猫', '沐遇露', '汐绵奈', '海临二中', '转校生']) {
      expect(defaultMain).not.toContain(name);
      expect(defaultNote).not.toContain(name);
    }
    // 未点保存前不写入世界书。
    expect(saveCalls).toHaveLength(0);
    expect(fakeBooks['主世界书']!.entries['11']!.content).toBe('旧正文插入提示');
    expect(q(host, 'settings-notice')?.textContent).toContain('点「保存并写入世界书」后生效');

    // 移除：第一次点击是确认状态，不删。
    q(host, 'promptinsert-remove')!.click();
    await nextTick();
    expect(q(host, 'promptinsert-remove')?.textContent).toContain('确认移除');
    expect(q(host, 'settings-notice')?.textContent).toContain('再点一次');
    expect(Object.keys(fakeBooks['主世界书']!.entries)).toEqual(['11', '12', '13']);

    q(host, 'promptinsert-remove')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.immediately).toBe(true);
    expect(Object.keys(fakeBooks['主世界书']!.entries)).toEqual(['13']);
    expect(fakeBooks['主世界书']!.entries['13']!.content).toBe('不要动我');
    expect(q(host, 'promptinsert-status')!.getAttribute('data-main')).toBe('0');
    expect(q(host, 'promptinsert-status')!.getAttribute('data-note')).toBe('0');
    expect(q(host, 'promptinsert-status')?.textContent).toContain('未添加');
    expect(q(host, 'settings-notice')?.textContent).toContain('已从世界书');
    // 编辑内容保留（默认文本仍在编辑框里）。
    expect((q(host, 'promptinsert-main-content') as HTMLTextAreaElement).value).toBe(defaultMain);

    // 再次保存 → 不存在则按旧版默认名称创建两条。
    q(host, 'promptinsert-save')!.click();
    await settle();
    const recreated = fakeBooks['主世界书']!.entries;
    expect(Object.keys(recreated)).toHaveLength(3);
    const mainEntry = Object.values(recreated).find(entry => entry.comment === DEFAULT_PHONE_INSERT_MAIN_NAME);
    const noteEntry = Object.values(recreated).find(entry => entry.comment === PHONE_INSERT_NOTE_NAME);
    expect(mainEntry).toBeTruthy();
    expect(noteEntry).toBeTruthy();
    expect(mainEntry!.content).toBe(defaultMain);
    expect(noteEntry!.content).toBe(defaultNote);
    expect(mainEntry!.constant).toBe(true);
    expect(mainEntry!.position).toBe(1);
    expect(mainEntry!.order).toBe(105);
    expect(noteEntry!.constant).toBe(true);
    expect(noteEntry!.position).toBe(4);
    expect(noteEntry!.order).toBe(104);
    expect(q(host, 'promptinsert-status')!.getAttribute('data-main')).toBe('1');
    expect(q(host, 'promptinsert-status')!.getAttribute('data-note')).toBe('1');
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存到世界书');
  });

  it('主世界书为空时默认仍显示主世界书（预填默认文本）；手选非主世界书才显示其条目并提示；保存只写当前手选书', async () => {
    installFakeWorldbook(
      {
        空书: { entries: {} },
        小手机测试世界书: {
          entries: {
            '21': rawEntry(21, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', { content: '测试书里的正文提示' }),
            '22': rawEntry(22, '[phone_insert_note]文中插入手机内容提示', { content: '测试书里的附加约束' }),
          },
        },
      },
      { primary: '空书', lorebooks: ['空书', '小手机测试世界书'] },
    );

    // 主世界书为空 → 默认只显示主世界书（未添加），不自动显示「小手机测试世界书」的条目。
    let page = await mount(PromptsInsertPage);
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-worldbook')).toBe('空书');
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('0');
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-note')).toBe('0');
    expect(text(q(page.host, 'promptinsert-current'))).toBe('空书');
    expect(q(page.host, 'promptinsert-primary-empty')?.textContent).toContain('当前主世界书「空书」里还没有这两条提示词');
    expect(q(page.host, 'promptinsert-non-primary')).toBeNull();
    const prefilledMainOnPrimary = (q(page.host, 'promptinsert-main-content') as HTMLTextAreaElement).value;
    // 主世界书空时不显示测试书里的内容，只预填中性默认文本。
    expect(prefilledMainOnPrimary).toBe(buildPhoneInsertMainContent());
    expect(prefilledMainOnPrimary).not.toContain('测试书里的正文提示');
    expect((q(page.host, 'promptinsert-note-content') as HTMLTextAreaElement).value).not.toContain('测试书里的附加约束');

    // 下拉仍列出所有世界书 + 主世界书；手选非主世界书后才显示其条目与提示。
    const select = q(page.host, 'promptinsert-worldbook-select') as HTMLSelectElement;
    expect(Array.from(select.options).map(option => option.value)).toEqual(['', '空书', '小手机测试世界书']);
    expect(select.value).toBe('空书');
    setSelect(select, '小手机测试世界书');
    await settle();
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-worldbook')).toBe('小手机测试世界书');
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('1');
    expect((q(page.host, 'promptinsert-main-content') as HTMLTextAreaElement).value).toBe('测试书里的正文提示');
    expect((q(page.host, 'promptinsert-note-content') as HTMLTextAreaElement).value).toBe('测试书里的附加约束');
    expect(q(page.host, 'promptinsert-non-primary')?.textContent).toContain('正在查看非主世界书：小手机测试世界书');
    expect(q(page.host, 'promptinsert-non-primary')?.textContent).toContain('非当前角色主世界书，保存只写这本');
    expect(q(page.host, 'promptinsert-primary-empty')).toBeNull();
    // 保存只写当前手选的非主世界书。
    setInput(q(page.host, 'promptinsert-main-content'), '手选后修改的正文');
    q(page.host, 'promptinsert-save')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('小手机测试世界书');
    expect(fakeBooks['小手机测试世界书']!.entries['21']!.content).toBe('手选后修改的正文');
    expect(fakeBooks['空书']!.entries).toEqual({});
    release(page);

    // 只有主世界书且为空：预填默认文本，保存创建两条到主世界书。
    installFakeWorldbook({ 空书: { entries: {} } }, { primary: '空书', lorebooks: ['空书'] });
    page = await mount(PromptsInsertPage);
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-worldbook')).toBe('空书');
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('0');
    const prefilledMain = (q(page.host, 'promptinsert-main-content') as HTMLTextAreaElement).value;
    const prefilledNote = (q(page.host, 'promptinsert-note-content') as HTMLTextAreaElement).value;
    expect(prefilledMain).toBe(buildPhoneInsertMainContent());
    expect(prefilledNote).toBe(DEFAULT_PHONE_INSERT_NOTE_CONTENT);
    expect(q(page.host, 'promptinsert-non-primary')).toBeNull();
    expect(q(page.host, 'promptinsert-primary-empty')).not.toBeNull();

    q(page.host, 'promptinsert-save')!.click();
    await settle();
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('空书');
    expect(saveCalls[0]!.immediately).toBe(true);
    const savedEntries = Object.values(fakeBooks['空书']!.entries);
    expect(savedEntries).toHaveLength(2);
    expect(savedEntries.map(entry => entry.comment).sort()).toEqual(
      [DEFAULT_PHONE_INSERT_MAIN_NAME, PHONE_INSERT_NOTE_NAME].sort(),
    );
    const savedMain = savedEntries.find(entry => entry.comment === DEFAULT_PHONE_INSERT_MAIN_NAME)!;
    expect(savedMain.content).toBe(prefilledMain);
    expect(savedMain.disable).toBe(false);
    expect(savedMain.constant).toBe(true);
    expect(savedMain.position).toBe(1);
    expect(savedMain.role).toBe(0);
    expect(savedMain.order).toBe(105);
    const savedNote = savedEntries.find(entry => entry.comment === PHONE_INSERT_NOTE_NAME)!;
    expect(savedNote.content).toBe(prefilledNote);
    expect(savedNote.position).toBe(4);
    expect(savedNote.order).toBe(104);
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('1');
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-note')).toBe('1');
  });

  it('无 API / 未绑定：显示清晰空态，不抛错，不假装写入', async () => {
    removeFakeWorldbook();
    let page = await mount(PromptsInsertPage);
    expect(q(page.host, 'promptinsert-empty')?.textContent).toContain('无法连接酒馆世界书接口');
    expect(q(page.host, 'promptinsert-main-content')).toBeNull();
    expect(saveCalls).toHaveLength(0);
    q(page.host, 'promptinsert-read')!.click();
    await settle();
    expect(q(page.host, 'settings-notice')?.textContent).toContain('无法读取');
    release(page);

    installFakeWorldbook({}, { primary: '', lorebooks: [] });
    page = await mount(PromptsInsertPage);
    expect(q(page.host, 'promptinsert-empty')?.textContent).toContain('没有绑定主世界书');
    expect(q(page.host, 'promptinsert-empty')?.textContent).toContain('未绑定时不会写入');
    expect(saveCalls).toHaveLength(0);
    release(page);

    // 未绑定主世界书但列表里有其他书：默认空态不自动选；用户可手动选择后看到条目（并提示非主世界书）。
    installFakeWorldbook(
      {
        其他书: {
          entries: {
            '31': rawEntry(31, '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式', { content: '书里的正文' }),
            '32': rawEntry(32, '[phone_insert_note]文中插入手机内容提示', { content: '书里的附加约束' }),
          },
        },
      },
      { primary: '', lorebooks: ['其他书'] },
    );
    page = await mount(PromptsInsertPage);
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-worldbook')).toBe('');
    expect(q(page.host, 'promptinsert-main-content')).toBeNull();
    expect(q(page.host, 'promptinsert-empty')?.textContent).toContain('没有绑定主世界书');
    expect(q(page.host, 'promptinsert-non-primary')).toBeNull();
    const select = q(page.host, 'promptinsert-worldbook-select') as HTMLSelectElement;
    expect(select).not.toBeNull();
    expect(Array.from(select.options).map(option => option.value)).toEqual(['', '其他书']);
    setSelect(select, '其他书');
    await settle();
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-worldbook')).toBe('其他书');
    expect(q(page.host, 'promptinsert-status')!.getAttribute('data-main')).toBe('1');
    expect((q(page.host, 'promptinsert-main-content') as HTMLTextAreaElement).value).toBe('书里的正文');
    expect(q(page.host, 'promptinsert-non-primary')?.textContent).toContain('正在查看非主世界书：其他书');
    expect(saveCalls).toHaveLength(0);
  });
});
