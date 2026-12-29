// @vitest-environment happy-dom
/**
 * 设置页 · 上下文注入（V1.11：注入全文不含编号）：预览 / 保存参数 / 状态区。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import WorldbookSyncPage from '../src/modules/settings/ui/WorldbookSyncPage.vue';
import type { CardState } from '../src/core/card-state';

let app: VueApp | null = null;

function makeState(): CardState {
  const state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'c1', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {
      messages: {
        records: [{
          id: '000226122421050001', kind: 'private', conversationName: '奈奈', chatCode: '0001',
          seq: '01', perspective: '00', v20: true, sender: '奈奈', text: '晚上好',
          time: '21:05', dateTime: '2026-12-24 21:05:00', floor: 1,
        }],
      },
    },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
  phoneStore.state = state;
  return state;
}

async function mount(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  app = createApp(WorldbookSyncPage);
  app.mount(container);
  await nextTick();
  return container;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

function setInput(el: HTMLInputElement, value: string): void {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('设置页 · 世界书回流', () => {
  beforeEach(() => {
    stopStore();
    document.body.innerHTML = '';
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    if (app) { app.unmount(); app = null; }
    phoneStore.state = null;
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('默认草稿回填 + 条目预览 + 状态区', async () => {
    makeState();
    const root = await mount();
    expect((q<HTMLInputElement>(root, 'wbs-floor-window')).value).toBe('50');
    expect((q<HTMLInputElement>(root, 'wbs-max-chars')).value).toBe('4000');
    expect((q<HTMLInputElement>(root, 'wbs-reference-limit')).value).toBe('20');
    const preview = q(root, 'wbs-preview').textContent ?? '';
    expect(preview).toContain('【小手机2 · 手机消息写法】');
    expect(preview).toContain('奈奈');
    expect(preview).not.toContain('000226122421050001');
    expect(q(root, 'wbs-status-time').textContent).toBe('尚未注入');
  });

  it('保存设置：写 state.settings.worldbookSync 并触发保存', async () => {
    makeState();
    const root = await mount();
    setInput(q<HTMLInputElement>(root, 'wbs-floor-window'), '30');
    setInput(q<HTMLInputElement>(root, 'wbs-max-chars'), '3000');
    setInput(q<HTMLInputElement>(root, 'wbs-reference-limit'), '12');
    await nextTick();
    q(root, 'wbs-save').click();
    await nextTick();
    const saved = (phoneStore.state!.settings as any).worldbookSync;
    expect(saved.floorWindow).toBe(30);
    expect(saved.maxChars).toBe(3000);
    expect(saved.referenceLimit).toBe(12);
    expect(q(root, 'settings-notice').textContent).toContain('已保存');
    // 预览随草稿变短（最近消息条数受 12 限制）。
    expect(q(root, 'wbs-preview-chars').textContent).toContain('/ 3000');
  });

  it('恢复默认草稿', async () => {
    makeState();
    const root = await mount();
    setInput(q<HTMLInputElement>(root, 'wbs-depth'), '33');
    await nextTick();
    q(root, 'wbs-reset-draft').click();
    await nextTick();
    expect((q<HTMLInputElement>(root, 'wbs-depth')).value).toBe('4');
  });
});
