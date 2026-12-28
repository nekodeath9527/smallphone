import { beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import SettingsApp from '../src/modules/settings/ui/SettingsApp.vue';
import {
  CHAT_BODY_RULE_IDS,
  CHAT_BODY_RULE_STORAGE_KEY,
} from '../src/app/chat-body-rules';
import { CUSTOM_REGEX_STORAGE_KEY } from '../src/app/custom-regex';

async function settle(): Promise<void> {
  await nextTick();
  await Promise.resolve();
  await new Promise(resolve => setTimeout(resolve, 0));
  await nextTick();
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

async function setInput(el: HTMLElement | null, value: string): Promise<void> {
  if (!el) throw new Error('setInput: element not found');
  const input = el as HTMLInputElement | HTMLTextAreaElement;
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
});

describe('设置 → 正则管理（1.6.0）', () => {
  it('从设置菜单打开，列出内置规则；取消勾选 → 保存写插件 localStorage → 恢复默认再保存', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(SettingsApp);
    app.mount(host);
    await settle();

    q(host, 'settings-row-regex')!.click();
    await settle();
    expect(q(host, 'settings-title')?.textContent).toBe('正则管理');
    expect(q(host, 'settings-subpage')?.getAttribute('data-settings-page')).toBe('regex');
    expect(q(host, 'regex-count')?.textContent).toContain('关闭 0 条');
    expect(q(host, 'regex-priority')?.textContent).toContain('酒馆正则 → 小手机自定义正则 → 小手机内置规则 → 卡片渲染');
    expect(q(host, 'regex-legacy-note')?.textContent).toContain('16 条输入规则');

    const forumBox = q(host, `regex-rule-${CHAT_BODY_RULE_IDS.forum}`) as HTMLInputElement;
    expect(forumBox).not.toBeNull();
    expect(forumBox.checked).toBe(true);
    forumBox.checked = false;
    forumBox.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(q(host, 'regex-count')?.textContent).toContain('关闭 1 条');

    q(host, 'regex-save')!.click();
    await settle();
    expect(JSON.parse(localStorage.getItem(CHAT_BODY_RULE_STORAGE_KEY) ?? '[]')).toEqual([CHAT_BODY_RULE_IDS.forum]);
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存');

    q(host, 'regex-reset')!.click();
    await nextTick();
    expect(q(host, 'regex-count')?.textContent).toContain('关闭 0 条');
    q(host, 'regex-save')!.click();
    await settle();
    expect(JSON.parse(localStorage.getItem(CHAT_BODY_RULE_STORAGE_KEY) ?? '[]')).toEqual([]);

    app.unmount();
    host.remove();
  });

  it('进入页面时读取已保存的开关；取消改动恢复为已保存值', async () => {
    localStorage.setItem(CHAT_BODY_RULE_STORAGE_KEY, JSON.stringify([CHAT_BODY_RULE_IDS.email]));
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(SettingsApp);
    app.mount(host);
    await settle();
    q(host, 'settings-row-regex')!.click();
    await settle();

    const emailBox = q(host, `regex-rule-${CHAT_BODY_RULE_IDS.email}`) as HTMLInputElement;
    expect(emailBox.checked).toBe(false);
    expect(q(host, 'regex-count')?.textContent).toContain('关闭 1 条');

    const forumBox = q(host, `regex-rule-${CHAT_BODY_RULE_IDS.forum}`) as HTMLInputElement;
    forumBox.checked = false;
    forumBox.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect(q(host, 'regex-count')?.textContent).toContain('关闭 2 条');

    q(host, 'regex-reload')!.click();
    await nextTick();
    expect(q(host, 'regex-count')?.textContent).toContain('关闭 1 条');
    expect((q(host, `regex-rule-${CHAT_BODY_RULE_IDS.forum}`) as HTMLInputElement).checked).toBe(true);
    expect((q(host, `regex-rule-${CHAT_BODY_RULE_IDS.email}`) as HTMLInputElement).checked).toBe(false);

    app.unmount();
    host.remove();
  });
});

describe('设置 → 正则管理 → 自定义显示正则（1.7.0）', () => {
  it('添加规则：填表 → 加入草稿 → 试运行可见 → 保存写 localStorage；重新进入页面仍能读到', async () => {
    localStorage.clear();
    let host = document.createElement('div');
    document.body.append(host);
    let app = createApp(SettingsApp);
    app.mount(host);
    await settle();
    q(host, 'settings-row-regex')!.click();
    await settle();

    expect(q(host, 'custom-rules-empty')).not.toBeNull();
    expect(q(host, 'regex-custom-count')?.textContent).toContain('共 0 条');
    q(host, 'custom-rule-add')!.click();
    await nextTick();
    expect(q(host, 'custom-rule-editor')).not.toBeNull();

    await setInput(q(host, 'custom-rule-name'), '晚霞改字');
    await setInput(q(host, 'custom-rule-pattern'), '晚霞真好看');
    await setInput(q(host, 'custom-rule-flags'), 'g');
    await setInput(q(host, 'custom-rule-replacement'), '[晚霞]');
    // 试运行：草稿里还没有规则，结果仍是原文
    expect(q(host, 'regex-test-output')?.textContent).toContain('晚霞真好看');
    q(host, 'custom-rule-apply')!.click();
    await nextTick();
    expect(q(host, 'custom-rule-editor')).toBeNull();
    expect(q(host, 'custom-rule')?.textContent).toContain('晚霞改字');
    expect(q(host, 'regex-custom-count')?.textContent).toContain('共 1 条 · 启用 1 条');
    // 试运行按草稿（未保存）执行：晚霞真好看 → [晚霞]
    const preview = q(host, 'regex-test-output')?.textContent ?? '';
    expect(preview).toContain('[晚霞]');
    expect(preview).not.toContain('晚霞真好看');
    // 尚未点保存：localStorage 里还没有
    expect(localStorage.getItem(CUSTOM_REGEX_STORAGE_KEY)).toBeNull();

    q(host, 'regex-save')!.click();
    await settle();
    const saved = JSON.parse(localStorage.getItem(CUSTOM_REGEX_STORAGE_KEY) ?? '[]');
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ name: '晚霞改字', pattern: '晚霞真好看', flags: 'g', replacement: '[晚霞]', enabled: true });
    expect(q(host, 'settings-notice')?.textContent).toContain('自定义规则 1 条');
    expect(Array.isArray(JSON.parse(localStorage.getItem(CHAT_BODY_RULE_STORAGE_KEY) ?? '[]'))).toBe(true);

    app.unmount();
    host.remove();
    // 重新挂载（模拟刷新后进入设置）：草稿从 localStorage 读回
    host = document.createElement('div');
    document.body.append(host);
    app = createApp(SettingsApp);
    app.mount(host);
    await settle();
    q(host, 'settings-row-regex')!.click();
    await settle();
    expect(q(host, 'regex-custom-count')?.textContent).toContain('共 1 条 · 启用 1 条');
    expect(q(host, 'custom-rule')?.textContent).toContain('晚霞改字');
    expect((q(host, 'custom-rule-toggle-0') as HTMLInputElement).checked).toBe(true);

    app.unmount();
    host.remove();
  });

  it('语法错误的自定义规则：编辑器显示错误并禁用「加入草稿」；保存会被拦截', async () => {
    localStorage.clear();
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(SettingsApp);
    app.mount(host);
    await settle();
    q(host, 'settings-row-regex')!.click();
    await settle();
    q(host, 'custom-rule-add')!.click();
    await nextTick();
    await setInput(q(host, 'custom-rule-pattern'), '(');
    expect(q(host, 'custom-rule-editor-error')).not.toBeNull();
    expect((q(host, 'custom-rule-apply') as HTMLButtonElement).disabled).toBe(true);
    expect(document.querySelectorAll('[data-sp-test="custom-rule"]').length).toBe(0);
    expect(localStorage.getItem(CUSTOM_REGEX_STORAGE_KEY)).toBeNull();
    app.unmount();
    host.remove();
  });

  it('保存的坏规则会在列表里直观报错；点删除后再保存可恢复', async () => {
    localStorage.clear();
    localStorage.setItem(CUSTOM_REGEX_STORAGE_KEY, JSON.stringify([
      { id: 'bad', name: '坏规则', pattern: '(', flags: 'g', replacement: '', enabled: true },
    ]));
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(SettingsApp);
    app.mount(host);
    await settle();
    q(host, 'settings-row-regex')!.click();
    await settle();
    expect(q(host, 'custom-rules-invalid')?.textContent).toContain('1 条');
    expect(q(host, 'custom-rule-error')).not.toBeNull();
    q(host, 'regex-save')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('未保存');

    q(host, 'custom-rule-delete')!.click();
    await nextTick();
    q(host, 'regex-save')!.click();
    await settle();
    expect(q(host, 'settings-notice')?.textContent).toContain('已保存');
    expect(localStorage.getItem(CUSTOM_REGEX_STORAGE_KEY)).toBeNull();
    app.unmount();
    host.remove();
  });
});
