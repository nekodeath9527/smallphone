/**
 * 1.5.0 · 插件正则最低优先级（酒馆正则先执行、插件正则后执行；不导入全局正则）。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scanChatBody } from '../src/app/chat-body-render';
import {
  applyTavernDisplayRegex,
  resetTavernRegexEngineForTests,
  setTavernRegexEngineForTests,
  withTavernRegexSuppressed,
  type TavernRegexEngine,
} from '../src/app/tavern-regex';

const PLACEMENT = { USER_INPUT: 1, AI_OUTPUT: 2, SLASH_COMMAND: 3 };

interface FakeEngineOptions {
  transform?: (raw: string) => string;
  onCall?: (raw: string, placement: number, params: unknown) => void;
}

function fakeEngine(options: FakeEngineOptions = {}): TavernRegexEngine {
  return {
    regex_placement: PLACEMENT,
    getRegexedString(raw, placement, params) {
      options.onCall?.(raw, placement, params);
      return options.transform ? options.transform(raw) : raw;
    },
  };
}

interface ScanHarness {
  chat: Array<Record<string, unknown>>;
  extensionSettings: { regex: unknown[]; disabledExtensions: string[]; [key: string]: unknown };
  formattingCalls: Array<{ text: string; regexSuppressed: boolean }>;
  order: string[];
}

function installScanHarness(raw: string, transform?: (raw: string) => string): ScanHarness {
  const order: string[] = [];
  const formattingCalls: Array<{ text: string; regexSuppressed: boolean }> = [];
  const extensionSettings = { regex: [] as unknown[], disabledExtensions: [] as string[] };
  const chat: Array<Record<string, unknown>> = [{ mes: raw, is_system: false, is_user: false, name: '奈奈' }];
  setTavernRegexEngineForTests(fakeEngine({
    transform: transform
      ? value => {
          order.push('tavern-regex');
          return transform(value);
        }
      : value => {
          order.push('tavern-regex');
          return value;
        },
  }));
  (globalThis as any).SillyTavern = {
    getContext: () => ({
      chat,
      extensionSettings,
      messageFormatting: (text: string) => {
        order.push('plugin-after-regex');
        formattingCalls.push({ text, regexSuppressed: extensionSettings.disabledExtensions.includes('regex') });
        return `<div class="fake-format">${text}</div>`;
      },
    }),
  };
  document.body.innerHTML = '<div id="chat"><div class="mes" mesid="0"><div class="mes_text"></div></div></div>';
  return { chat, extensionSettings, formattingCalls, order };
}

describe('正文展示 · 酒馆正则先执行，插件正则最低优先级', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    resetTavernRegexEngineForTests();
    delete (globalThis as any).SillyTavern;
    document.body.innerHTML = '';
  });

  it('酒馆正则先改 phone_message 内外的文本，插件再按处理后的内容渲染卡片', async () => {
    const raw = '前文旧词\n\n<phone_message>\n私聊:0001 主视角:00 时间:21:34\n01:旧词 你好\n</phone_message>\n\n后文旧词';
    const harness = installScanHarness(raw, text => text.replaceAll('旧词', '新词'));
    expect(await scanChatBody(document)).toBe(1);

    // 顺序：酒馆正则 → 插件 Markdown/卡片（插件正则解析在两者之间，用的是酒馆正则的输出）。
    expect(harness.order).toEqual(['tavern-regex', 'plugin-after-regex']);
    // messageFormatting 收到的是插件占位文本，而不是原始 phone 标签；周围文本已是酒馆正则的结果。
    expect(harness.formattingCalls).toHaveLength(1);
    expect(harness.formattingCalls[0]!.text).toContain('前文新词');
    expect(harness.formattingCalls[0]!.text).toContain('后文新词');
    expect(harness.formattingCalls[0]!.text).toContain('data-sp-chat-slot="phone_message"');
    expect(harness.formattingCalls[0]!.text).not.toContain('<phone_message>');
    // 第二次 messageFormatting 期间临时挂起酒馆正则，避免同一规则执行两遍。
    expect(harness.formattingCalls[0]!.regexSuppressed).toBe(true);
    expect(harness.extensionSettings.disabledExtensions).toEqual([]);

    const textEl = document.querySelector('#chat .mes_text')!;
    expect(textEl.querySelectorAll('[data-sp-chat-card]')).toHaveLength(1);
    const card = textEl.querySelector('[data-sp-chat-card]')!;
    expect(card.textContent).toContain('新词 你好');
    expect(card.textContent).not.toContain('旧词');
    expect(textEl.textContent).toContain('前文新词');
    expect(textEl.textContent).toContain('后文新词');
  });

  it('酒馆正则先改 phone_forum 的 JSON 内容，插件再按处理后的 JSON 渲染模块卡', async () => {
    const raw = '<phone_forum>{"pinned":[{"title":"旧标题","content":"旧内容","likes":12}],"nearby":[]}</phone_forum>';
    const harness = installScanHarness(raw, text => text.replaceAll('旧标题', '新标题').replaceAll('旧内容', '新内容'));
    expect(await scanChatBody(document)).toBe(1);

    expect(harness.order).toEqual(['tavern-regex', 'plugin-after-regex']);
    const card = document.querySelector('#chat [data-sp-chat-card]')!;
    expect(card.textContent).toContain('新标题');
    expect(card.textContent).toContain('新内容');
    expect(card.textContent).not.toContain('旧标题');
  });

  it('酒馆正则删掉手机块后，插件不会把它渲染成卡片（酒馆规则优先）', async () => {
    const raw = '剧情开头\n<phone_message>\n私聊:0001 主视角:00 时间:21:34\n01:这条会被酒馆正则删掉\n</phone_message>\n剧情结尾';
    const harness = installScanHarness(raw, text => text.replace(/<phone_message>[\s\S]*?<\/phone_message>\s*/g, ''));
    document.querySelector('#chat .mes_text')!.innerHTML = '<p>剧情开头剧情结尾</p>';
    expect(await scanChatBody(document)).toBe(0);
    expect(harness.order).toEqual(['tavern-regex']);
    expect(harness.formattingCalls).toHaveLength(0);
    expect(document.querySelectorAll('[data-sp-chat-card]')).toHaveLength(0);
    expect(document.querySelector('#chat .mes_text')!.innerHTML).toBe('<p>剧情开头剧情结尾</p>');
  });

  it('酒馆正则把普通文本改成手机块后，插件会渲染它（插件规则确实排在酒馆之后）', async () => {
    const raw = '普通开头\n{{phone-here}}\n普通结尾';
    const phoneBlock = '<phone_message>\n私聊:0001 主视角:00 时间:22:00\n01:由酒馆正则生成的手机块\n</phone_message>';
    const harness = installScanHarness(raw, text => text.replace('{{phone-here}}', phoneBlock));
    expect(await scanChatBody(document)).toBe(1);
    expect(harness.order).toEqual(['tavern-regex', 'plugin-after-regex']);
    const card = document.querySelector('#chat [data-sp-chat-card]')!;
    expect(card.textContent).toContain('由酒馆正则生成的手机块');
  });

  it('不向全局正则 / 角色正则导入任何规则，也不改动已有规则', async () => {
    const raw = '<phone_message>\n私聊:0001 主视角:00 时间:21:34\n01:你好\n</phone_message>';
    const harness = installScanHarness(raw, text => text.replace('你好', '您好'));
    const existingRule = { id: 'user-rule', scriptName: '用户自己的规则', findRegex: '/a/g', replaceString: 'b' };
    harness.extensionSettings.regex.push(existingRule);
    const scopedRules = [{ id: 'card-rule', scriptName: '原卡规则' }];
    const character = { avatar: '1.png', data: { extensions: { regex_scripts: scopedRules } } };
    const context = (globalThis as any).SillyTavern.getContext;
    (globalThis as any).SillyTavern.getContext = () => ({
      ...context(),
      characters: [character],
      characterId: 0,
    });
    const keysBefore = Object.keys(harness.extensionSettings).sort();

    expect(await scanChatBody(document)).toBe(1);
    // 全局规则列表：仍是原数组、原长度、原对象（插件没有 import / push / 覆盖）。
    expect(harness.extensionSettings.regex).toEqual([existingRule]);
    expect(harness.extensionSettings.regex).toHaveLength(1);
    expect(harness.extensionSettings.regex[0]).toBe(existingRule);
    // 角色自带 regex_scripts 原样保留，不读改。
    expect(character.data.extensions.regex_scripts).toBe(scopedRules);
    expect(scopedRules).toEqual([{ id: 'card-rule', scriptName: '原卡规则' }]);
    // 没有新增任何全局正则键（只保留原有键），临时挂起标记已还原。
    expect(Object.keys(harness.extensionSettings).sort()).toEqual(keysBefore);
    expect(harness.extensionSettings.disabledExtensions).toEqual([]);
  });
});

describe('tavern-regex · 与酒馆 messageFormatting 同参数', () => {
  afterEach(() => {
    resetTavernRegexEngineForTests();
  });

  it('AI 输出 / 用户输入 / narrator 的 placement 与 depth 和酒馆一致', async () => {
    const calls: Array<{ raw: string; placement: number; params: any }> = [];
    setTavernRegexEngineForTests(fakeEngine({
      onCall: (raw, placement, params) => calls.push({ raw, placement, params }),
    }));
    const chat = [
      { mes: '系统', is_system: true },
      { mes: 'AI', is_system: false, name: '奈奈' },
      { mes: '用户', is_system: false, is_user: true, name: '我' },
      { mes: '旁白', is_system: false, name: '旁白', extra: { type: 'narrator' } },
    ];

    await applyTavernDisplayRegex('AI正文', chat[1], chat, 1);
    await applyTavernDisplayRegex('用户正文', chat[2], chat, 2);
    await applyTavernDisplayRegex('旁白正文', chat[3], chat, 3);

    expect(calls).toHaveLength(3);
    expect(calls[0]).toMatchObject({ raw: 'AI正文', placement: PLACEMENT.AI_OUTPUT, params: { characterOverride: '奈奈', isMarkdown: true, depth: 2 } });
    expect(calls[1]).toMatchObject({ raw: '用户正文', placement: PLACEMENT.USER_INPUT, params: { characterOverride: '我', isMarkdown: true, depth: 1 } });
    expect(calls[2]).toMatchObject({ raw: '旁白正文', placement: PLACEMENT.SLASH_COMMAND, params: { characterOverride: '旁白', isMarkdown: true, depth: 0 } });
  });

  it('withTavernRegexSuppressed 同步挂起并还原，回调抛错也还原', () => {
    const context = { extensionSettings: { disabledExtensions: [] as string[] } };
    const result = withTavernRegexSuppressed(context, () => context.extensionSettings.disabledExtensions.includes('regex'));
    expect(result.value).toBe(true);
    expect(result.suppressed).toBe(true);
    expect(context.extensionSettings.disabledExtensions).toEqual([]);

    expect(() => withTavernRegexSuppressed(context, () => {
      throw new Error('boom');
    })).toThrow('boom');
    expect(context.extensionSettings.disabledExtensions).toEqual([]);
  });

  it('酒馆已禁用 regex 时不重复 push，也不移除用户原有标记', () => {
    const context = { extensionSettings: { disabledExtensions: ['regex', 'other'] } };
    const result = withTavernRegexSuppressed(context, () => 'ok');
    expect(result).toEqual({ value: 'ok', suppressed: true });
    expect(context.extensionSettings.disabledExtensions).toEqual(['regex', 'other']);
  });
});
