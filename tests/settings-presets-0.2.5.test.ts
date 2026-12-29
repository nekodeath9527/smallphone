import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import PresetPage from '../src/modules/settings/ui/PresetPage.vue';
import {
  AUTOFILL_PRESET_STORAGE_KEY,
  BUILTIN_AUTOFILL_PRESET_ID,
  BUILTIN_PRESET_ID,
  FORMAT_GUIDE_FIELDS,
  FORMAT_GUIDE_KEYS,
  OTHER_SETTINGS_STORAGE_KEY,
  PRESET_STORAGE_KEY,
  PROMPT_BLOCK_DEFS,
  buildPresetExport,
  createDefaultFormatGuide,
  defaultAutoFillPreset,
  defaultPreset,
  loadAutoFill,
  loadAutoFillPresets,
  loadOtherSettings,
  loadPresets,
  normalizeFormatGuide,
  normalizeHistoryConfig,
  parseImportedPreset,
  saveAutoFill,
  saveOtherSettings,
  savePresets,
  type AutoFillPreset,
  type PromptPreset,
} from '../src/modules/settings/preset-config';

// ---------------------------------------------------------------------------
// 工具
// ---------------------------------------------------------------------------

const mounted: Array<{ app: App; host: HTMLElement }> = [];

async function settle(rounds = 2): Promise<void> {
  for (let index = 0; index < rounds; index += 1) {
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  await nextTick();
}

async function mountPage(): Promise<{ host: HTMLElement; app: App }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(PresetPage);
  app.mount(host);
  await settle();
  mounted.push({ app, host });
  return { host, app };
}

function unmountAll(): void {
  for (const { app, host } of mounted.splice(0)) {
    app.unmount();
    host.remove();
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

function storedPresets(): { presets: PromptPreset[]; activePresetId: string } {
  return JSON.parse(localStorage.getItem(PRESET_STORAGE_KEY) ?? '{"presets":[],"activePresetId":null}');
}

function storedAutoFillPresets(): { presets: AutoFillPreset[]; activePresetId: string } {
  return JSON.parse(localStorage.getItem(AUTOFILL_PRESET_STORAGE_KEY) ?? '{"presets":[],"activePresetId":null}');
}

function storedOther(): any {
  return JSON.parse(localStorage.getItem(OTHER_SETTINGS_STORAGE_KEY) ?? '{}');
}

function blockOrder(host: ParentNode): string[] {
  return Array.from(host.querySelectorAll<HTMLElement>('[data-sp-test^="preset-block-"]'))
    .filter(el => el.getAttribute('data-sp-test') === `preset-block-${el.getAttribute('data-block-id')}`)
    .map(el => el.getAttribute('data-block-id')!);
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  unmountAll();
  localStorage.clear();
});

// ---------------------------------------------------------------------------
// 纯模型
// ---------------------------------------------------------------------------

describe('预设配置模型（phone_presets）', () => {
  it('空存储返回内置默认预设：8 个固定 block，内置不可落盘', () => {
    const loaded = loadPresets();
    expect(loaded.activePresetId).toBe(BUILTIN_PRESET_ID);
    expect(loaded.presets).toHaveLength(1);
    expect(loaded.presets[0]!.id).toBe(BUILTIN_PRESET_ID);
    expect(loaded.presets[0]!.blocks.map(block => block.id)).toEqual(PROMPT_BLOCK_DEFS.map(def => def.id));
    expect(loaded.presets[0]!.blocks).toHaveLength(8);
    expect(loaded.presets[0]!.blocks.find(block => block.id === 'input')!.role).toBe('user');
    expect(defaultPreset().builtin).toBe(true);

    // 即使把内置预设传给 savePresets，也不会写入 localStorage。
    const result = savePresets([defaultPreset()], BUILTIN_PRESET_ID);
    expect(result.ok).toBe(true);
    expect(storedPresets().presets).toEqual([]);
    expect(storedPresets().activePresetId).toBe(BUILTIN_PRESET_ID);
  });

  it('预设保存后重读一致；坏数据不崩；缺少固定 block 时补齐、旧自定义 block 保留', () => {
    const custom: PromptPreset = {
      id: 'preset_a',
      name: '我的预设',
      blocks: defaultPreset().blocks.map(block =>
        block.id === 'format' ? { ...block, content: '格式内容', role: 'user' as const } : block,
      ),
      createdAt: 1,
      updatedAt: 2,
    };
    expect(savePresets([custom], 'preset_a').ok).toBe(true);
    const reloaded = loadPresets();
    expect(reloaded.activePresetId).toBe('preset_a');
    expect(reloaded.presets.map(preset => preset.id)).toEqual([BUILTIN_PRESET_ID, 'preset_a']);
    expect(reloaded.presets[1]!.blocks.find(block => block.id === 'format')!.content).toBe('格式内容');
    expect(reloaded.presets[1]!.blocks.find(block => block.id === 'format')!.role).toBe('user');

    // 旧数据：缺 block + custom_* 自定义 block + 旧 role 值。
    localStorage.setItem(
      PRESET_STORAGE_KEY,
      JSON.stringify({
        presets: [
          {
            id: 'legacy_preset',
            name: '旧预设',
            blocks: [
              { id: 'format', content: '旧格式指导', role: 'weird' },
              { id: 'custom_1767', name: '自定义块', role: 'user', content: '自定义内容' },
            ],
          },
        ],
        activePresetId: 'legacy_preset',
      }),
    );
    const legacy = loadPresets();
    const preset = legacy.presets.find(item => item.id === 'legacy_preset')!;
    expect(preset.blocks).toHaveLength(9); // 8 固定 + 1 旧自定义
    expect(preset.blocks.find(block => block.id === 'format')!.content).toBe('旧格式指导');
    expect(preset.blocks.find(block => block.id === 'format')!.role).toBe('system');
    expect(preset.blocks.find(block => block.id === 'custom_1767')!.name).toBe('自定义块');
    expect(preset.blocks.map(block => block.id)).toContain('input');

    // 坏 JSON 不抛错。
    localStorage.setItem(PRESET_STORAGE_KEY, '{broken json');
    const broken = loadPresets();
    expect(broken.presets).toHaveLength(1);
    expect(broken.activePresetId).toBe(BUILTIN_PRESET_ID);

    // 未知 activePresetId 回落到内置。
    localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify({ presets: [], activePresetId: 'missing' }));
    expect(loadPresets().activePresetId).toBe(BUILTIN_PRESET_ID);
  });

  it('导入导出格式兼容：旧导出 JSON / 嵌套 preset / 坏 JSON', () => {
    const exported = buildPresetExport({
      name: '导出预设',
      blocks: defaultPreset().blocks.map(block =>
        block.id === 'character' ? { ...block, content: '角色指导内容' } : block,
      ),
    });
    expect(exported.version).toBe('preset-only-1.0');
    expect(exported.blocks).toHaveLength(8);

    const parsed = parseImportedPreset(JSON.stringify(exported), 123456);
    expect(parsed.ok).toBe(true);
    expect(parsed.preset!.id).toBe('preset_import_123456');
    expect(parsed.preset!.name).toBe('导出预设');
    expect(parsed.preset!.blocks.find(block => block.id === 'character')!.content).toBe('角色指导内容');

    const nested = parseImportedPreset(JSON.stringify({ preset: { name: '嵌套', blocks: [{ id: 'format', content: 'x' }] } }));
    expect(nested.ok).toBe(true);
    expect(nested.preset!.name).toBe('嵌套');
    expect(nested.preset!.blocks).toHaveLength(8);

    expect(parseImportedPreset('not json').ok).toBe(false);
    expect(parseImportedPreset('[]').ok).toBe(false);
    expect(parseImportedPreset('{"name":"缺 blocks"}').ok).toBe(false);
    expect(parseImportedPreset('   ').ok).toBe(false);
  });
});

describe('自动填充模型（phone_other_settings + phone_autofill_presets）', () => {
  it('20 项格式指导键固定；默认值为空字符串；历史配置默认 maxMessages=100 / 不包含 system / 包含 user', () => {
    expect(FORMAT_GUIDE_KEYS).toHaveLength(20);
    expect(FORMAT_GUIDE_FIELDS.map(field => field.key)).toEqual([...FORMAT_GUIDE_KEYS]);
    const guide = createDefaultFormatGuide();
    expect(Object.keys(guide)).toHaveLength(20);
    for (const key of FORMAT_GUIDE_KEYS) expect(guide[key]).toBe('');
    expect(normalizeHistoryConfig(null)).toEqual({ maxMessages: 100, includeSystem: false, includeUser: true, tagFilters: [] });
    expect(defaultAutoFillPreset().id).toBe(BUILTIN_AUTOFILL_PRESET_ID);
  });

  it('formatGuide 合并旧值并保留额外键；historyConfig 容错；坏数据回落', () => {
    const guide = normalizeFormatGuide({ dynamic: '旧动态', extraKey: '额外', bad: 12 });
    expect(guide.dynamic).toBe('旧动态');
    expect(guide.extraKey).toBe('额外');
    expect(guide.camera).toBe('');
    expect((guide as any).bad).toBeUndefined();

    expect(normalizeHistoryConfig({ maxMessages: '12', includeSystem: true, tagFilters: [{ name: 'x' }] })).toEqual({
      maxMessages: 12,
      includeSystem: true,
      includeUser: true,
      tagFilters: [{ name: 'x' }],
    });
    expect(normalizeHistoryConfig({ maxMessages: -5, includeUser: false }).maxMessages).toBe(100);
    expect(normalizeHistoryConfig({ maxMessages: -5, includeUser: false }).includeUser).toBe(false);
  });

  it('旧 phone_other_settings 读出；缺失时从 phone_presets 的当前预设兜底；保存保留 formatGuideDrawing', () => {
    localStorage.setItem(OTHER_SETTINGS_STORAGE_KEY, JSON.stringify({
      formatGuide: { dynamic: '已有动态', camera: '已有相机' },
      historyConfig: { maxMessages: 20, includeSystem: true, includeUser: false, tagFilters: [{ name: '思考', start: '<think>', end: '</think>' }] },
      formatGuideDrawing: { tags: { dynamic: '绘图标签版' } },
      updatedAt: 999,
      unknownField: 'keep-me',
    }));
    const other = loadOtherSettings();
    expect(other.formatGuide.dynamic).toBe('已有动态');
    expect(other.formatGuide.camera).toBe('已有相机');
    expect(other.historyConfig.maxMessages).toBe(20);
    expect(other.historyConfig.includeSystem).toBe(true);
    expect(other.historyConfig.includeUser).toBe(false);
    expect(other.historyConfig.tagFilters).toHaveLength(1);

    const saved = saveOtherSettings({ ...createDefaultFormatGuide(), dynamic: '更新的动态' }, normalizeHistoryConfig({ maxMessages: 5 }), undefined);
    expect(saved.ok).toBe(true);
    const raw = storedOther();
    expect(raw.formatGuide.dynamic).toBe('更新的动态');
    expect(raw.historyConfig.maxMessages).toBe(5);
    expect(raw.formatGuideDrawing).toEqual({ tags: { dynamic: '绘图标签版' } });
    expect(raw.unknownField).toBe('keep-me');

    // phone_other_settings 不存在时，从 phone_presets 的 activePreset 读格式指导。
    localStorage.clear();
    localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify({
      presets: [{
        id: 'legacy',
        name: '旧预设',
        blocks: [],
        formatGuide: { dynamic: '来自旧预设的格式指导' },
        historyConfig: { maxMessages: 33, includeSystem: false, includeUser: true, tagFilters: [] },
      }],
      activePresetId: 'legacy',
    }));
    const fallback = loadOtherSettings();
    expect(fallback.formatGuide.dynamic).toBe('来自旧预设的格式指导');
    expect(fallback.historyConfig.maxMessages).toBe(33);
  });

  it('自动填充预设单独保存 / 读取；loadAutoFill 组合读取；saveAutoFill 同时写两个旧键', () => {
    const preset: AutoFillPreset = {
      id: 'autofill_a',
      name: '我的自动填充',
      formatGuide: { ...createDefaultFormatGuide(), dynamic: '动态指导' },
      historyConfig: normalizeHistoryConfig({ maxMessages: 8, includeSystem: true }),
      createdAt: 10,
      updatedAt: 20,
    };
    const saveResult = saveAutoFill(
      {
        presets: [defaultAutoFillPreset(), preset],
        activePresetId: 'autofill_a',
        formatGuide: { ...createDefaultFormatGuide(), dynamic: '当前生效动态' },
        historyConfig: normalizeHistoryConfig({ maxMessages: 9 }),
      },
    );
    expect(saveResult.ok).toBe(true);

    const autoStore = storedAutoFillPresets();
    expect(autoStore.activePresetId).toBe('autofill_a');
    expect(autoStore.presets.map(item => item.id)).toEqual(['autofill_a']);
    expect(autoStore.presets[0]!.formatGuide.dynamic).toBe('动态指导');
    expect(storedOther().formatGuide.dynamic).toBe('当前生效动态');
    expect(storedOther().historyConfig.maxMessages).toBe(9);

    const loaded = loadAutoFill();
    expect(loaded.activePresetId).toBe('autofill_a');
    expect(loaded.presets.map(item => item.id)).toEqual([BUILTIN_AUTOFILL_PRESET_ID, 'autofill_a']);
    expect(loaded.formatGuide.dynamic).toBe('当前生效动态');
    expect(loaded.historyConfig.maxMessages).toBe(9);

    // 坏数据不崩。
    localStorage.setItem(AUTOFILL_PRESET_STORAGE_KEY, '{"presets":"oops","activePresetId":42}');
    const broken = loadAutoFillPresets();
    expect(broken.presets).toHaveLength(1);
    expect(broken.activePresetId).toBe(BUILTIN_AUTOFILL_PRESET_ID);
  });
});

// ---------------------------------------------------------------------------
// 预设配置页面
// ---------------------------------------------------------------------------

describe('预设配置页面', () => {
  it('渲染两个 tab、内置默认预设、8 个块与主要 hooks', async () => {
    const { host } = await mountPage();
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('preset');
    expect(q(host, 'preset-tab-config')).not.toBeNull();
    expect(q(host, 'preset-tab-autofill')).not.toBeNull();
    expect(q(host, 'preset-tab-config')?.getAttribute('aria-selected')).toBe('true');
    expect((q(host, 'preset-select') as HTMLSelectElement).value).toBe(BUILTIN_PRESET_ID);
    expect(qa(host, 'preset-block-down').length).toBe(8);
    expect(q(host, 'preset-block-format-content')).not.toBeNull();
    expect(q(host, 'preset-block-input-role')).not.toBeNull();
    expect(q(host, 'preset-block-input-role')?.querySelector('option[value="user"]')).not.toBeNull();
    expect(q(host, 'preset-save')).not.toBeNull();
    expect(q(host, 'preset-new')).not.toBeNull();
    expect(q(host, 'preset-export')).not.toBeNull();
    expect(q(host, 'preset-import')).not.toBeNull();

    q(host, 'preset-tab-autofill')!.click();
    await nextTick();
    expect(q(host, 'preset-tab-autofill')?.getAttribute('aria-selected')).toBe('true');
    expect(host.querySelectorAll('[data-sp-test^="autofill-guide-"]').length).toBe(20);
    expect(q(host, 'autofill-guide-dynamic')).not.toBeNull();
    expect(q(host, 'autofill-guide-camera')).not.toBeNull();
    expect(q(host, 'autofill-history-max')).not.toBeNull();
    expect(q(host, 'autofill-history-system')).not.toBeNull();
    expect(q(host, 'autofill-history-user')).not.toBeNull();
    expect(q(host, 'autofill-save-all')).not.toBeNull();
  });

  it('新建预设 → 重命名 → 编辑内容/角色 → 上下移 → 保存 → 重载仍在', async () => {
    const { host, app } = await mountPage();

    q(host, 'preset-new')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已新建预设');
    const select = q(host, 'preset-select') as HTMLSelectElement;
    expect(select.value).not.toBe(BUILTIN_PRESET_ID);
    expect(select.options.length).toBe(2);
    expect(select.options[0]!.textContent).toContain('内置');
    expect(select.options[1]!.textContent).toContain('新预设 1');

    setInput(q(host, 'preset-name-input'), '夜聊预设');
    q(host, 'preset-rename')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('重命名');
    expect(Array.from(select.options).some(option => option.textContent?.includes('夜聊预设'))).toBe(true);

    setInput(q(host, 'preset-block-format-content'), '新的格式指导内容');
    setSelect(q(host, 'preset-block-format-role'), 'user');
    // 把第一个块（角色描述）下移一位。
    qa(host, 'preset-block-down')[0]!.click();
    await nextTick();
    const orderAfterMove = blockOrder(host);
    expect(orderAfterMove[0]).toBe('persona-description');
    expect(orderAfterMove[1]).toBe('char-description');
    // 新建预设基于内置草稿，移动后第 1 个块的「上移」应禁用。
    expect((qa(host, 'preset-block-up')[0] as HTMLButtonElement).disabled).toBe(true);

    q(host, 'preset-save')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存预设');

    const persisted = storedPresets();
    const newId = select.value;
    expect(persisted.activePresetId).toBe(newId);
    const savedPreset = persisted.presets.find(preset => preset.id === newId)!;
    expect(savedPreset.name).toBe('夜聊预设');
    expect(savedPreset.blocks).toHaveLength(8);
    expect(savedPreset.blocks.find(block => block.id === 'format')!.content).toBe('新的格式指导内容');
    expect(savedPreset.blocks.find(block => block.id === 'format')!.role).toBe('user');
    expect(savedPreset.blocks.map(block => block.id).slice(0, 2)).toEqual(['persona-description', 'char-description']);
    // 内置预设没有被覆盖。
    expect(loadPresets().presets[0]!.blocks.find(block => block.id === 'format')!.content).toBe('');

    app.unmount();
    host.remove();
    mounted.pop();

    // 重新挂载：active 持久化，编辑内容仍在。
    const second = await mountPage();
    expect((q(second.host, 'preset-select') as HTMLSelectElement).value).toBe(newId);
    expect((q(second.host, 'preset-block-format-content') as HTMLTextAreaElement).value).toBe('新的格式指导内容');
    expect((q(second.host, 'preset-block-format-role') as HTMLSelectElement).value).toBe('user');
    expect(blockOrder(second.host).slice(0, 2)).toEqual(['persona-description', 'char-description']);
  });

  it('内置默认预设不可保存覆盖 / 重命名 / 删除', async () => {
    const { host } = await mountPage();
    setInput(q(host, 'preset-block-format-content'), '试图覆盖内置');
    q(host, 'preset-save')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('内置默认预设不可直接覆盖');
    expect(loadPresets().presets[0]!.blocks.find(block => block.id === 'format')!.content).toBe('');
    expect(localStorage.getItem(PRESET_STORAGE_KEY)).toBeNull();

    setInput(q(host, 'preset-name-input'), '想改名');
    q(host, 'preset-rename')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('不可重命名');
    expect(loadPresets().presets[0]!.name).toBe('默认预设');

    q(host, 'preset-delete')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('内置默认预设不可删除');
    expect(loadPresets().presets).toHaveLength(1);
  });

  it('删除采用两步确认；删除当前预设后回到内置默认', async () => {
    const { host } = await mountPage();
    q(host, 'preset-new')!.click();
    await settle();
    const customId = (q(host, 'preset-select') as HTMLSelectElement).value;
    expect(customId).not.toBe(BUILTIN_PRESET_ID);
    expect(storedPresets().presets).toHaveLength(1);

    q(host, 'preset-delete')!.click();
    await nextTick();
    expect(q(host, 'preset-delete')?.textContent).toContain('确认删除');
    expect(q(host, 'settings-notice')?.textContent).toContain('再点一次');
    expect(storedPresets().presets).toHaveLength(1);

    q(host, 'preset-delete')!.click();
    await settle();
    expect(storedPresets().presets).toHaveLength(0);
    expect((q(host, 'preset-select') as HTMLSelectElement).value).toBe(BUILTIN_PRESET_ID);
    expect(q(host, 'settings-notice')?.textContent).toContain('已删除预设');
  });

  it('导出显示 JSON；导入为新预设并保存；非法 JSON 提示错误且不改数据', async () => {
    const { host } = await mountPage();
    q(host, 'preset-new')!.click();
    await settle();
    setInput(q(host, 'preset-block-character-content'), '导出用角色指导');
    q(host, 'preset-export')!.click();
    await settle();
    const output = q(host, 'preset-export-output') as HTMLTextAreaElement;
    expect(output).not.toBeNull();
    const exported = JSON.parse(output.value);
    expect(exported.version).toBe('preset-only-1.0');
    expect(exported.blocks).toHaveLength(8);
    expect(exported.blocks.find((block: any) => block.id === 'character').content).toBe('导出用角色指导');
    expect(q(host, 'settings-notice')?.textContent).toContain('已生成当前预设 JSON');

    const beforeCount = storedPresets().presets.length;
    setInput(q(host, 'preset-import-text'), '{bad json');
    q(host, 'preset-import')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('导入失败');
    expect(storedPresets().presets).toHaveLength(beforeCount);

    setInput(
      q(host, 'preset-import-text'),
      JSON.stringify({
        name: '导入的预设',
        blocks: [
          { id: 'format', content: '导入的格式指导', role: 'user' },
          { id: 'custom_x', name: '自定义', role: 'system', content: '自定义内容' },
        ],
      }),
    );
    q(host, 'preset-import')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已导入预设');
    const select = q(host, 'preset-select') as HTMLSelectElement;
    expect(Array.from(select.options).some(option => option.textContent?.includes('导入的预设'))).toBe(true);
    expect((q(host, 'preset-block-format-content') as HTMLTextAreaElement).value).toBe('导入的格式指导');
    expect((q(host, 'preset-block-format-role') as HTMLSelectElement).value).toBe('user');
    expect((q(host, 'preset-block-custom_x-content') as HTMLTextAreaElement).value).toBe('自定义内容');

    const importedId = select.value;
    const imported = storedPresets().presets.find(preset => preset.id === importedId)!;
    expect(imported.name).toBe('导入的预设');
    expect(imported.blocks).toHaveLength(9);
    expect(imported.blocks.find(block => block.id === 'format')!.content).toBe('导入的格式指导');
    expect(loadPresets().activePresetId).toBe(importedId);
  });
});

// ---------------------------------------------------------------------------
// 自动填充页面
// ---------------------------------------------------------------------------

describe('自动填充管理页面', () => {
  it('编辑格式指导 + 历史配置 → 保存全部 → 本地旧键生效 → 重载仍在（保留旧 formatGuideDrawing）', async () => {
    localStorage.setItem(OTHER_SETTINGS_STORAGE_KEY, JSON.stringify({
      formatGuide: { dynamic: '旧动态指导', extraKey: '保留我' },
      formatGuideDrawing: { tags: { dynamic: '绘图标签版' } },
      updatedAt: 111,
    }));

    const { host, app } = await mountPage();
    q(host, 'preset-tab-autofill')!.click();
    await nextTick();

    expect((q(host, 'autofill-guide-dynamic') as HTMLTextAreaElement).value).toBe('旧动态指导');
    setInput(q(host, 'autofill-guide-dynamic'), '新的动态格式指导');
    setInput(q(host, 'autofill-guide-camera'), '新的相机格式指导');
    setInput(q(host, 'autofill-history-max'), '42');
    setChecked(q(host, 'autofill-history-system'), true);
    setChecked(q(host, 'autofill-history-user'), false);

    q(host, 'autofill-save-all')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已把当前格式指导');

    const raw = storedOther();
    expect(raw.formatGuide.dynamic).toBe('新的动态格式指导');
    expect(raw.formatGuide.camera).toBe('新的相机格式指导');
    expect(raw.formatGuide.extraKey).toBe('保留我');
    expect(raw.formatGuideDrawing).toEqual({ tags: { dynamic: '绘图标签版' } });
    expect(raw.historyConfig).toEqual({ maxMessages: 42, includeSystem: true, includeUser: false, tagFilters: [] });
    expect(raw.updatedAt).toBeGreaterThan(111);

    // 只写本机设置，没有擅自新建预设；内置 auto-fill 不落盘。
    expect(storedAutoFillPresets().presets).toEqual([]);
    expect(storedAutoFillPresets().activePresetId).toBe(BUILTIN_AUTOFILL_PRESET_ID);

    app.unmount();
    host.remove();
    mounted.pop();

    const second = await mountPage();
    q(second.host, 'preset-tab-autofill')!.click();
    await nextTick();
    expect((q(second.host, 'autofill-guide-dynamic') as HTMLTextAreaElement).value).toBe('新的动态格式指导');
    expect((q(second.host, 'autofill-guide-camera') as HTMLTextAreaElement).value).toBe('新的相机格式指导');
    expect((q(second.host, 'autofill-history-max') as HTMLInputElement).value).toBe('42');
    expect((q(second.host, 'autofill-history-system') as HTMLInputElement).checked).toBe(true);
    expect((q(second.host, 'autofill-history-user') as HTMLInputElement).checked).toBe(false);
    expect((q(second.host, 'autofill-select') as HTMLSelectElement).value).toBe(BUILTIN_AUTOFILL_PRESET_ID);
  });

  it('新建自动填充 → 编辑 → 保存更新 → 重命名 → 重载仍在；内置默认不可覆盖/删除；可两步删除自定义', async () => {
    const { host, app } = await mountPage();
    q(host, 'preset-tab-autofill')!.click();
    await nextTick();

    // 内置默认直接保存更新 → 报错且不写预设。
    setInput(q(host, 'autofill-guide-dynamic'), '内置草稿修改');
    q(host, 'autofill-save')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('内置默认自动填充不可直接覆盖');
    expect(storedAutoFillPresets().presets).toEqual([]);
    expect(storedOther().formatGuide?.dynamic ?? '').toBe('');

    setInput(q(host, 'autofill-new-name'), '我的自动填充');
    q(host, 'autofill-new')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已新建自动填充');
    const select = q(host, 'autofill-select') as HTMLSelectElement;
    const customId = select.value;
    expect(customId).not.toBe(BUILTIN_AUTOFILL_PRESET_ID);
    expect(storedAutoFillPresets().activePresetId).toBe(customId);
    expect(storedAutoFillPresets().presets).toHaveLength(1);
    // 新建时把当前编辑（内置草稿修改）复制进新预设。
    expect(storedAutoFillPresets().presets[0]!.formatGuide.dynamic).toBe('内置草稿修改');

    setInput(q(host, 'autofill-guide-dynamic'), '自定义动态指导');
    setInput(q(host, 'autofill-guide-diary'), '自定义日记指导');
    setInput(q(host, 'autofill-history-max'), '7');
    setChecked(q(host, 'autofill-history-system'), true);
    setChecked(q(host, 'autofill-history-user'), false);
    q(host, 'autofill-save')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存到本机');

    const saved = storedAutoFillPresets().presets.find(preset => preset.id === customId)!;
    expect(saved.name).toBe('我的自动填充');
    expect(saved.formatGuide.dynamic).toBe('自定义动态指导');
    expect(saved.formatGuide.diary).toBe('自定义日记指导');
    expect(saved.historyConfig).toEqual({ maxMessages: 7, includeSystem: true, includeUser: false, tagFilters: [] });
    expect(storedOther().formatGuide.dynamic).toBe('自定义动态指导');
    expect(storedOther().historyConfig.maxMessages).toBe(7);

    setInput(q(host, 'autofill-name-input'), '改名的自动填充');
    q(host, 'autofill-rename')!.click();
    await nextTick();
    expect(q(host, 'settings-notice')?.textContent).toContain('重命名');
    expect(storedAutoFillPresets().presets[0]!.name).toBe('改名的自动填充');

    app.unmount();
    host.remove();
    mounted.pop();

    const second = await mountPage();
    q(second.host, 'preset-tab-autofill')!.click();
    await nextTick();
    expect((q(second.host, 'autofill-select') as HTMLSelectElement).value).toBe(customId);
    expect((q(second.host, 'autofill-guide-dynamic') as HTMLTextAreaElement).value).toBe('自定义动态指导');
    expect((q(second.host, 'autofill-guide-diary') as HTMLTextAreaElement).value).toBe('自定义日记指导');
    expect((q(second.host, 'autofill-history-max') as HTMLInputElement).value).toBe('7');
    expect((q(second.host, 'autofill-history-system') as HTMLInputElement).checked).toBe(true);
    expect((q(second.host, 'autofill-history-user') as HTMLInputElement).checked).toBe(false);

    // 切到内置：看到内置默认；不可删除。
    setSelect(q(second.host, 'autofill-select'), BUILTIN_AUTOFILL_PRESET_ID);
    await settle();
    expect((q(second.host, 'autofill-guide-dynamic') as HTMLTextAreaElement).value).toBe('');
    expect((q(second.host, 'autofill-history-max') as HTMLInputElement).value).toBe('100');
    q(second.host, 'autofill-delete')!.click();
    await nextTick();
    expect(q(second.host, 'settings-notice')?.textContent).toContain('内置默认自动填充不可删除');
    expect(storedAutoFillPresets().presets).toHaveLength(1);

    // 切回自定义：两步删除。
    setSelect(q(second.host, 'autofill-select'), customId);
    await settle();
    q(second.host, 'autofill-delete')!.click();
    await nextTick();
    expect(q(second.host, 'autofill-delete')?.textContent).toContain('确认删除');
    expect(storedAutoFillPresets().presets).toHaveLength(1);
    q(second.host, 'autofill-delete')!.click();
    await settle();
    expect(storedAutoFillPresets().presets).toEqual([]);
    expect(storedAutoFillPresets().activePresetId).toBe(BUILTIN_AUTOFILL_PRESET_ID);
    expect((q(second.host, 'autofill-select') as HTMLSelectElement).value).toBe(BUILTIN_AUTOFILL_PRESET_ID);
    expect(q(second.host, 'settings-notice')?.textContent).toContain('已删除自动填充');
  });

  it('坏数据不崩：非法 JSON / 错类型 / 数值坏值', async () => {
    localStorage.setItem(PRESET_STORAGE_KEY, 'not-json');
    localStorage.setItem(AUTOFILL_PRESET_STORAGE_KEY, '{"presets":"oops"}');
    localStorage.setItem(
      OTHER_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        formatGuide: { dynamic: 123, camera: '保留的相机' },
        historyConfig: { maxMessages: 'oops', includeSystem: 'yes', includeUser: false, tagFilters: 'bad' },
      }),
    );

    const { host } = await mountPage();
    expect(q(host, 'preset-select')).not.toBeNull();
    expect((q(host, 'preset-select') as HTMLSelectElement).value).toBe(BUILTIN_PRESET_ID);
    expect((q(host, 'preset-block-format-content') as HTMLTextAreaElement).value).toBe('');

    q(host, 'preset-tab-autofill')!.click();
    await nextTick();
    expect((q(host, 'autofill-guide-dynamic') as HTMLTextAreaElement).value).toBe('');
    expect((q(host, 'autofill-guide-camera') as HTMLTextAreaElement).value).toBe('保留的相机');
    expect((q(host, 'autofill-history-max') as HTMLInputElement).value).toBe('100');
    expect((q(host, 'autofill-history-system') as HTMLInputElement).checked).toBe(false);
    expect((q(host, 'autofill-history-user') as HTMLInputElement).checked).toBe(false);
    expect((q(host, 'autofill-select') as HTMLSelectElement).options.length).toBe(1);
    expect(q(host, 'settings-notice')).toBeNull();
  });
});
