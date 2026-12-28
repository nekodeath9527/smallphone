/**
 * 1.7.0 · 小手机自定义显示正则
 * - 校验 / 存取 / 顺序执行 / 错误跳过；
 * - scanChatBody 集成：酒馆正则之后、插件卡片解析之前生效；
 * - 只改显示，不改楼层原文；纯剧情正文不被普通替换影响。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  CUSTOM_REGEX_STORAGE_KEY,
  applyCustomDisplayRegex,
  clearCustomRegexRules,
  createCustomRegexRule,
  normalizeCustomRegexFlags,
  readCustomRegexRules,
  validateCustomRegexRule,
  writeCustomRegexRules,
  type CustomDisplayRegexRule,
} from '../src/app/custom-regex';
import { invalidateChatBodyRender, scanChatBody } from '../src/app/chat-body-render';
import { writeDisabledChatBodyRuleIds } from '../src/app/chat-body-rules';
import { resetTavernRegexEngineForTests, setTavernRegexEngineForTests } from '../src/app/tavern-regex';

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  writeDisabledChatBodyRuleIds([]);
  setTavernRegexEngineForTests(null);
  invalidateChatBodyRender();
});

afterEach(() => {
  clearCustomRegexRules();
  localStorage.clear();
  delete (globalThis as any).SillyTavern;
  invalidateChatBodyRender();
  resetTavernRegexEngineForTests();
});

function rule(partial: Partial<CustomDisplayRegexRule>): CustomDisplayRegexRule {
  return createCustomRegexRule({
    name: '测试规则',
    pattern: '晚霞',
    flags: 'g',
    replacement: '[晚霞]',
    enabled: true,
    ...partial,
  });
}

describe('自定义显示正则 · 校验与存取', () => {
  it('空匹配 / 非法语法 / 非法标志 / 重复标志都返回可读错误；合法规则返回 null', () => {
    expect(validateCustomRegexRule({ pattern: '', flags: 'g' })).toContain('不能为空');
    expect(validateCustomRegexRule({ pattern: '(', flags: 'g' })).toBeTruthy();
    expect(validateCustomRegexRule({ pattern: 'abc', flags: 'z' })).toContain('标志只能包含');
    expect(validateCustomRegexRule({ pattern: 'abc', flags: 'gg' })).toContain('重复');
    expect(validateCustomRegexRule({ pattern: '晚霞\\d+', flags: 'gi' })).toBeNull();
    expect(normalizeCustomRegexFlags('ggimsyXz')).toBe('gimsy');
  });

  it('写读往返；坏 JSON / 非数组视为空；坏条目被丢弃；未知标志被清理', () => {
    expect(readCustomRegexRules()).toEqual([]);
    localStorage.setItem(CUSTOM_REGEX_STORAGE_KEY, '{not json');
    expect(readCustomRegexRules()).toEqual([]);
    localStorage.setItem(CUSTOM_REGEX_STORAGE_KEY, '{"a":1}');
    expect(readCustomRegexRules()).toEqual([]);
    localStorage.setItem(CUSTOM_REGEX_STORAGE_KEY, JSON.stringify([
      { id: 'ok', name: '晚霞', pattern: '晚霞', flags: 'gz', replacement: '[晚霞]', enabled: true },
      { id: 'bad', name: '坏', pattern: 123, flags: 'g', replacement: '', enabled: true },
    ]));
    const loaded = readCustomRegexRules();
    expect(loaded).toEqual([{ id: 'ok', name: '晚霞', pattern: '晚霞', flags: 'g', replacement: '[晚霞]', enabled: true }]);

    const ok = writeCustomRegexRules([rule({ id: 'r1', name: '规则一' }), rule({ id: 'r2', pattern: '晚霞', flags: 'gi', replacement: 'X', enabled: false })]);
    expect(ok).toBe(true);
    expect(JSON.parse(localStorage.getItem(CUSTOM_REGEX_STORAGE_KEY) ?? '[]')).toHaveLength(2);
    expect(readCustomRegexRules()).toEqual([
      { id: 'r1', name: '规则一', pattern: '晚霞', flags: 'g', replacement: '[晚霞]', enabled: true },
      { id: 'r2', name: '测试规则', pattern: '晚霞', flags: 'gi', replacement: 'X', enabled: false },
    ]);
    expect(clearCustomRegexRules()).toBe(true);
    expect(readCustomRegexRules()).toEqual([]);
  });
});

describe('自定义显示正则 · 执行', () => {
  it('按列表顺序依次执行；禁用规则跳过；语法错误跳过并报错但不阻断其他规则', () => {
    const rules = [
      rule({ id: 'a', name: '先改', pattern: '晚霞', replacement: '落日', flags: 'g' }),
      rule({ id: 'skip', name: '禁用', pattern: '落日', replacement: '不该出现', flags: 'g', enabled: false }),
      rule({ id: 'bad', name: '坏规则', pattern: '(', replacement: 'x', flags: 'g' }),
      rule({ id: 'b', name: '后改', pattern: '落日', replacement: '[落日]', flags: 'g' }),
    ];
    const result = applyCustomDisplayRegex('晚霞真好看，晚霞', rules);
    expect(result.text).toBe('[落日]真好看，[落日]');
    expect(result.applied).toBe(2);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({ id: 'bad', name: '坏规则' });
  });

  it('不加 g 只替换第一处；g 替换全部；i 忽略大小写；$1 分组替换可用', () => {
    expect(applyCustomDisplayRegex('晚霞晚霞', [rule({ pattern: '晚霞', replacement: 'X', flags: '' })]).text).toBe('X晚霞');
    expect(applyCustomDisplayRegex('晚霞晚霞', [rule({ pattern: '晚霞', replacement: 'X', flags: 'g' })]).text).toBe('XX');
    expect(applyCustomDisplayRegex('Hello hello', [rule({ pattern: 'hello', replacement: 'hi', flags: 'gi' })]).text).toBe('hi hi');
    expect(applyCustomDisplayRegex('20级', [rule({ pattern: '(\\d+)级', replacement: '$1 年级', flags: 'g' })]).text).toBe('20 年级');
  });
});

describe('自定义显示正则 · 正文渲染集成', () => {
  const RAW = '剧情开头。\n<phone_message>\n私聊:0001 主视角:00 时间:20:00\n00012601012000000001 01:晚霞真好看\n</phone_message>\n剧情结尾。';

  function setupChat(mes: string[]): any[] {
    const chat = mes.map(text => ({ mes: text, is_system: false, is_user: false, name: '奈奈' }));
    (globalThis as any).SillyTavern = {
      getContext: () => ({ chat, messageFormatting: (text: string) => text }),
    };
    document.body.innerHTML = chat
      .map((_, index) => `<div class="mes" mesid="${index}"><div class="mes_text"></div></div>`)
      .join('');
    document.body.innerHTML = `<div id="chat">${document.body.innerHTML}</div>`;
    return chat;
  }

  it('自定义规则改 phone_message 卡片内文字，原文不变；纯剧情正文不被普通替换影响', async () => {
    writeCustomRegexRules([
      rule({ id: 'r1', name: '晚霞改字', pattern: '晚霞真好看', replacement: '自定义规则改的晚霞', flags: 'g' }),
    ]);
    const chat = setupChat([RAW, '纯剧情里也写了晚霞真好看，但没有手机块。']);
    const before = chat[0]!.mes;
    expect(await scanChatBody(document)).toBe(1);
    const first = document.querySelector('#chat .mes[mesid="0"] .mes_text')!;
    expect(first.querySelectorAll('[data-sp-chat-card]').length).toBe(1);
    expect(first.textContent).toContain('自定义规则改的晚霞');
    expect(first.textContent).not.toContain('晚霞真好看');
    expect(chat[0]!.mes).toBe(before);

    // 纯剧情消息（没有手机块）：DOM 不被插件接管/替换，原文里的「晚霞真好看」保持原样。
    const second = document.querySelector('#chat .mes[mesid="1"] .mes_text')!;
    expect(second.textContent).toBe('');
    expect(document.querySelectorAll('#chat .mes[mesid="1"] [data-sp-chat-card]').length).toBe(0);
    expect(chat[1]!.mes).toContain('晚霞真好看');
  });

  it('自定义规则可以把普通文本改造成手机块；关闭规则后（invalidate + 重扫）恢复默认', async () => {
    writeCustomRegexRules([
      rule({ id: 'r1', name: '造手机块', pattern: '\\{\\{phone\\}\\}', replacement: '<phone_message>\n私聊:0001 主视角:00 时间:20:00\n00012601012000000001 01:由自定义规则生成\n</phone_message>', flags: 'g' }),
    ]);
    setupChat(['开头 {{phone}} 结尾']);
    expect(await scanChatBody(document)).toBe(1);
    expect(document.querySelectorAll('#chat .mes_text [data-sp-chat-card]').length).toBe(1);
    expect(document.querySelector('#chat .mes_text')!.textContent).toContain('由自定义规则生成');

    // 停用规则并清缓存：不再有手机块，插件恢复默认渲染（DOM 由酒馆 messageFormatting 负责）。
    writeCustomRegexRules([rule({ id: 'r1', pattern: '\\{\\{phone\\}\\}', replacement: 'x', flags: 'g', enabled: false })]);
    invalidateChatBodyRender();
    expect(await scanChatBody(document)).toBe(0);
    expect(document.querySelectorAll('#chat .mes_text [data-sp-chat-card]').length).toBe(0);
  });
});
