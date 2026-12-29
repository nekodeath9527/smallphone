// @vitest-environment happy-dom
/**
 * 提示词模块界面测试（V0.2）：真实挂载 View.vue ——
 * 世界书回流说明 + 条目全文只读预览 + 复制。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import PromptsView from '../src/modules/prompts/View.vue';
import type { CardState } from '../src/core/card-state';
import { CONTEXT_INJECT_KEY } from '../src/app/context-inject';

let app: VueApp | null = null;

function freshCard(): CardState {
  const state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'c1', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 }],
      groups: [{ id: 'g1', name: '高二(3)班', avatar: '', mainMembers: [], otherMembers: [] }],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {
      messages: {
        records: [{
          id: '000226122421050001',
          kind: 'private',
          conversationName: '奈奈',
          chatCode: '0001',
          seq: '01',
          perspective: '00',
          v20: true,
          sender: '奈奈',
          text: '晚上好',
          time: '21:05',
          dateTime: '2026-12-24 21:05:00',
          floor: 1,
        }],
      },
      chats: {
        entries: {
          '0001': { chatCode: '0001', kind: 'private', name: '奈奈', perspective: '00', members: ['00', '01'], createdAt: 1 },
        },
      },
    },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
  phoneStore.state = state;
  return state;
}

async function mountView(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  app = createApp(PromptsView);
  app.mount(container);
  await nextTick();
  return container;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

describe('提示词界面（V0.2 · 世界书回流预览）', () => {
  beforeEach(() => {
    stopStore();
    document.body.innerHTML = '';
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    if (app) {
      app.unmount();
      app = null;
    }
    phoneStore.state = null;
    document.body.innerHTML = '';
    vi.useRealTimers();
  });

  it('页面说明指向插件注入；预览包含注入全文（写法说明 / 联系人 / 最近消息，无编号）', async () => {
    freshCard();
    const root = await mountView();
    expect(q(root, 'prompts-v02-note').textContent).toContain(CONTEXT_INJECT_KEY);
    expect(q(root, 'prompts-v02-note').textContent).toContain('不再写进世界书');
    expect(q(root, 'prompts-v02-note').textContent).toContain('自动删除');
    const preview = q(root, 'prompts-v02-preview').textContent ?? '';
    expect(preview).toContain('【小手机2 · 手机消息写法】');
    expect(preview).toContain('<phone_message>');
    expect(preview).toContain('奈奈');
    expect(preview).not.toContain('000226122421050001');
    // 旧版退役的两个注入 key 不再出现在文案里（V1.9 的 setExtensionPrompt 是正常机制）。
    expect(q(root, 'prompts-v02-note').textContent).not.toContain('smallphone_apps');
    expect(q(root, 'prompts-v02-note').textContent).not.toContain('「smallphone」');
  });

  it('字数统计显示 / 上限；超限时有裁剪提示', async () => {
    freshCard();
    const root = await mountView();
    expect(q(root, 'prompt-main-count').textContent).toMatch(/\/ 4000 字/);
    // 把上限压小 → 超限提示出现（经响应式代理写入）。
    (phoneStore.state!.settings as any).worldbookSync = { maxChars: 500 };
    await nextTick();
    expect(root.textContent).toContain('超限');
  });

  it('复制按钮调用剪贴板写入条目全文', async () => {
    freshCard();
    const writeText = vi.fn(async (_text: string) => {});
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const root = await mountView();
    q(root, 'prompt-copy').click();
    await nextTick();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(String(writeText.mock.calls[0]![0])).toContain('【小手机2 · 手机消息写法】');
  });
});
