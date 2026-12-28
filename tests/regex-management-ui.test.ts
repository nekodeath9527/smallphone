import { beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import SettingsApp from '../src/modules/settings/ui/SettingsApp.vue';
import {
  CHAT_BODY_RULE_IDS,
  CHAT_BODY_RULE_STORAGE_KEY,
} from '../src/app/chat-body-rules';

async function settle(): Promise<void> {
  await nextTick();
  await Promise.resolve();
  await new Promise(resolve => setTimeout(resolve, 0));
  await nextTick();
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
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
    expect(q(host, 'regex-priority')?.textContent).toContain('酒馆正则 → 小手机内置规则 → 卡片渲染');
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
