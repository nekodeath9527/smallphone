// @vitest-environment happy-dom
/**
 * 提示词模块界面测试（真实挂载 View.vue）：
 * 编辑并保存自定义提示词 / 恢复默认 / 超限提示 / 填入默认内容 / 注入开关。
 * 旧版 V6.19「提示词管理页」的等价交互（不写世界书，写角色卡本地状态）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import PromptsView from '../src/modules/prompts/View.vue';
import type { CardState } from '../src/core/card-state';
import {
  DEFAULT_NOTE_MAX_CHARS,
  DEFAULT_NOTE_TEXT,
} from '../src/modules/prompts/effective-prompt';
import {
  PROMPTS_MODULE_KEY,
  readPromptOverrides,
  readPromptsSlot,
} from '../src/modules/prompts/overrides';
import { DEFAULT_PROMPT_MAX_CHARS } from '../src/modules/prompts/prompt-builder';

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
          sender: '奈奈',
          text: '晚上好',
          quotedId: null,
          quotedIds: [],
          quotedSender: null,
          mentions: [],
          mentionedNames: [],
          dateTime: '2026-12-24 21:05:00',
          time: '21:05',
          floor: 1,
          roleCode: 1,
        }],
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

function typeInto(el: HTMLTextAreaElement, value: string): void {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('提示词界面：编辑 / 保存 / 恢复默认', () => {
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

  it('默认态：两条编辑框为空，徽标是「默认提示词」，预览含自动生成内容与附加约束', async () => {
    freshCard();
    const root = await mountView();

    expect((q<HTMLTextAreaElement>(root, 'prompt-main-input')).value).toBe('');
    expect((q<HTMLTextAreaElement>(root, 'prompt-note-input')).value).toBe('');
    expect(q(root, 'prompt-mode-badge').textContent).toBe('默认提示词');

    const preview = root.querySelector('[data-smallphone-prompt-preview]')!.textContent ?? '';
    expect(preview).toContain('000226122421050001');
    expect(preview).toContain(DEFAULT_NOTE_TEXT);
  });

  it('编辑后点「保存」把两条正文写进 state.modules.prompts 并更新徽标', async () => {
    const state = freshCard();
    const root = await mountView();

    typeInto(q<HTMLTextAreaElement>(root, 'prompt-main-input'), '我的主提示词');
    typeInto(q<HTMLTextAreaElement>(root, 'prompt-note-input'), '我的附加约束');
    await nextTick();
    expect(q(root, 'prompt-dirty').textContent).toContain('有未保存的修改');

    q<HTMLButtonElement>(root, 'prompt-save').click();
    await nextTick();

    const saved = readPromptOverrides(state);
    expect(saved.mainText).toBe('我的主提示词');
    expect(saved.noteText).toBe('我的附加约束');
    expect(saved.updatedAt).toBeGreaterThan(0);
    expect(readPromptsSlot(state)).not.toBeNull();
    expect(q(root, 'prompt-mode-badge').textContent).toBe('自定义提示词');
    expect(q(root, 'prompt-notice').textContent).toContain('已保存自定义提示词');
    // 未保存提示消失。
    expect(root.querySelector('[data-sp-test="prompt-dirty"]')).toBeFalsy();
  });

  it('「恢复默认」清空自定义并回到自动生成内容', async () => {
    const state = freshCard();
    const root = await mountView();
    typeInto(q<HTMLTextAreaElement>(root, 'prompt-main-input'), '别用这个');
    await nextTick();
    q<HTMLButtonElement>(root, 'prompt-save').click();
    await nextTick();
    expect(readPromptOverrides(state).mainText).toBe('别用这个');

    q<HTMLButtonElement>(root, 'prompt-restore-default').click();
    await nextTick();

    expect(readPromptOverrides(state).mainText).toBe('');
    expect(readPromptOverrides(state).noteText).toBe('');
    expect((q<HTMLTextAreaElement>(root, 'prompt-main-input')).value).toBe('');
    expect(q(root, 'prompt-notice').textContent).toContain('已恢复默认提示词');
    expect(q(root, 'prompt-mode-badge').textContent).toBe('默认提示词');
    const preview = root.querySelector('[data-smallphone-prompt-preview]')!.textContent ?? '';
    expect(preview).not.toContain('别用这个');
    expect(preview).toContain('000226122421050001');
  });

  it('本来就是默认时点「恢复默认」只提示，不写脏数据', async () => {
    const state = freshCard();
    const root = await mountView();
    q<HTMLButtonElement>(root, 'prompt-restore-default').click();
    await nextTick();
    expect(q(root, 'prompt-notice').textContent).toContain('当前已经是默认提示词');
    expect(readPromptsSlot(state)).toBeNull();
  });

  it('「填入默认内容」把默认正文填进编辑框（含必须复述规则），不自动保存', async () => {
    const state = freshCard();
    const root = await mountView();
    q<HTMLButtonElement>(root, 'prompt-fill-default').click();
    await nextTick();

    const main = q<HTMLTextAreaElement>(root, 'prompt-main-input').value;
    const note = q<HTMLTextAreaElement>(root, 'prompt-note-input').value;
    expect(main).toContain('【必须复述】');
    expect(note).toBe(DEFAULT_NOTE_TEXT);
    // 只填草稿，未点保存前不落盘。
    expect(readPromptOverrides(state).mainText).toBe('');
    expect(q(root, 'prompt-dirty')).toBeTruthy();
  });

  it('超限时显示警告并按上限计数，预览（注入全文）被截断', async () => {
    freshCard();
    const root = await mountView();

    typeInto(q<HTMLTextAreaElement>(root, 'prompt-main-input'), '超'.repeat(DEFAULT_PROMPT_MAX_CHARS + 50));
    typeInto(q<HTMLTextAreaElement>(root, 'prompt-note-input'), '约'.repeat(DEFAULT_NOTE_MAX_CHARS + 20));
    await nextTick();

    expect(q(root, 'prompt-main-count').textContent).toContain(`/ ${DEFAULT_PROMPT_MAX_CHARS}`);
    expect(q(root, 'prompt-note-count').textContent).toContain(`/ ${DEFAULT_NOTE_MAX_CHARS}`);
    expect(q(root, 'prompt-over-limit').textContent).toContain('按上限截断');

    const preview = root.querySelector('[data-smallphone-prompt-preview]')!.textContent ?? '';
    // 预览是「注入后会怎样」：主 1200 + 约束 400 + 分隔，不会爆到 1600 以上太多。
    expect(preview.length).toBeLessThanOrEqual(DEFAULT_PROMPT_MAX_CHARS + DEFAULT_NOTE_MAX_CHARS + 4);
    expect(preview).toContain('…');
  });

  it('切换注入开关写 settings.enabledModules.prompts', async () => {
    const state = freshCard();
    const root = await mountView();
    expect(state.settings.enabledModules.prompts).toBeUndefined();

    q<HTMLButtonElement>(root, 'prompt-inject-toggle').click();
    await nextTick();
    expect(state.settings.enabledModules.prompts).toBe(false);

    q<HTMLButtonElement>(root, 'prompt-inject-toggle').click();
    await nextTick();
    expect(state.settings.enabledModules.prompts).toBe(true);
  });

  it('已有自定义内容时打开页面会预填编辑框（重新进入不丢）', async () => {
    const state = freshCard();
    (state.modules as Record<string, unknown>)[PROMPTS_MODULE_KEY] = {
      mainText: '上次保存的主提示词',
      noteText: '上次保存的约束',
      updatedAt: 1000,
    };
    const root = await mountView();
    expect((q<HTMLTextAreaElement>(root, 'prompt-main-input')).value).toBe('上次保存的主提示词');
    expect((q<HTMLTextAreaElement>(root, 'prompt-note-input')).value).toBe('上次保存的约束');
    expect(q(root, 'prompt-mode-badge').textContent).toBe('自定义提示词');
    expect((root.querySelector('[data-smallphone-prompt-preview]')!.textContent ?? '')).toContain('上次保存的主提示词');
  });
});
