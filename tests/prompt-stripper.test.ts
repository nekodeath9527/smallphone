/**
 * V0.2 提示词隐藏测试（§3）：phone_* 块从发给 AI 的提示词里剥掉，其余内容不动。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  __test,
  getStripperStats,
  installPhoneBlockStripper,
  resetStripperStats,
  teardownPhoneBlockStripper,
} from '../src/app/prompt-stripper';

beforeEach(() => {
  resetStripperStats();
});

afterEach(() => {
  teardownPhoneBlockStripper();
  delete (globalThis as any).SillyTavern;
});

describe('文本补全剥离（GENERATE_AFTER_COMBINE_PROMPTS）', () => {
  it('整块移除 phone_ 块（含未知标签），其余内容一个字不动', () => {
    const prompt = [
      '系统提示',
      '剧情历史',
      '<phone_message>私聊:0001 时间:21:34\n01:你好</phone_message>',
      '更多剧情',
      '<phone_forum>{"pinned":[]}</phone_forum>',
      '<phone_unknown_x>未知块</phone_unknown_x>',
      '结尾',
    ].join('\n');
    const eventData = { prompt };
    __test.handleTextPrompt(eventData);
    expect(eventData.prompt).not.toContain('<phone_message>');
    expect(eventData.prompt).not.toContain('<phone_forum>');
    expect(eventData.prompt).not.toContain('<phone_unknown_x>');
    expect(eventData.prompt).toContain('系统提示');
    expect(eventData.prompt).toContain('剧情历史');
    expect(eventData.prompt).toContain('更多剧情');
    expect(eventData.prompt).toContain('结尾');
    expect(getStripperStats().strippedWithBlocks).toBe(1);
  });

  it('没有块时恒等；无 phone_ 前缀的标签不剥', () => {
    const prompt = '剧情 <div>html</div> <phone>不是块</phone>';
    const eventData = { prompt };
    __test.handleTextPrompt(eventData);
    expect(eventData.prompt).toBe(prompt);
  });

  it('代码围栏里的块保留（示例/文档不被误剥）', () => {
    const prompt = '说明：\n```\n<phone_message>示例</phone_message>\n```\n<phone_message>真块</phone_message>';
    const eventData = { prompt };
    __test.handleTextPrompt(eventData);
    expect(eventData.prompt).toContain('```\n<phone_message>示例</phone_message>\n```');
    expect(eventData.prompt).not.toMatch(/<phone_message>真块/);
  });

  it('空 prompt / 非字符串安全跳过', () => {
    expect(() => __test.handleTextPrompt({ prompt: '' })).not.toThrow();
    expect(() => __test.handleTextPrompt(undefined as never)).not.toThrow();
  });
});

describe('聊天补全剥离（CHAT_COMPLETION_PROMPT_READY）', () => {
  it('每条消息内容去块；原数组对象被原地替换', () => {
    const chat = [
      { role: 'system', content: '系统' },
      { role: 'user', content: '你好' },
      { role: 'assistant', content: '剧情\n<phone_message>私聊:0001 时间:21:34\n01:嗨</phone_message>\n结尾' },
      { role: 'assistant', content: '没有块的消息' },
    ];
    const eventData = { chat };
    __test.handleChatPrompt(eventData);
    expect(eventData.chat[2]!.content).not.toContain('<phone_message>');
    expect(eventData.chat[2]!.content).toContain('剧情');
    expect(eventData.chat[2]!.content).toContain('结尾');
    expect(eventData.chat[1]!.content).toBe('你好');
    expect(eventData.chat[0]!.content).toBe('系统');
    expect(getStripperStats().chatStrips).toBe(1);
    expect(getStripperStats().strippedWithBlocks).toBe(1);
  });

  it('content 数组（{type:"text",text}）格式也剥', () => {
    const chat = [
      {
        role: 'assistant',
        content: [
          { type: 'text', text: '前段\n<phone_forum>{"a":1}</phone_forum>\n后段' },
        ],
      },
    ];
    const eventData = { chat };
    __test.handleChatPrompt(eventData);
    const content = eventData.chat[0]!.content as Array<{ type: string; text: string }>;
    expect(content[0]!.text).not.toContain('<phone_forum>');
    expect(content[0]!.text).toContain('前段');
    expect(content[0]!.text).toContain('后段');
  });

  it('没有块时不动数组', () => {
    const chat = [{ role: 'user', content: '普通消息' }];
    const eventData = { chat };
    __test.handleChatPrompt(eventData);
    expect(eventData.chat).toEqual([{ role: 'user', content: '普通消息' }]);
    expect(getStripperStats().strippedWithBlocks).toBe(0);
  });
});

describe('安装 / 卸载', () => {
  it('install 订阅事件、teardown 取消（不再剥离）', async () => {
    const handlers = new Map<string, (...args: unknown[]) => void>();
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        eventSource: {
          on: (name: string, handler: (...args: unknown[]) => void) => {
            handlers.set(name, handler);
            return {};
          },
          removeListener: (name: string) => {
            handlers.delete(name);
          },
        },
        eventTypes: {
          GENERATE_AFTER_COMBINE_PROMPTS: 'generate_after_combine_prompts',
          CHAT_COMPLETION_PROMPT_READY: 'chat_completion_prompt_ready',
        },
      }),
    };
    const dispose = installPhoneBlockStripper();
    expect(handlers.size).toBe(2);
    // 触发文本补全事件。
    const eventData = { prompt: '剧情\n<phone_message>块</phone_message>\n结尾' };
    handlers.get('generate_after_combine_prompts')!(eventData);
    expect((eventData as { prompt: string }).prompt).not.toContain('<phone_message>');
    // 卸载后再触发：处理器已移除。
    dispose();
    expect(handlers.size).toBe(0);
  });

  it('install 幂等（重复调用不叠加监听）', () => {
    const handlers = new Map<string, (...args: unknown[]) => void>();
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        eventSource: {
          on: (name: string, handler: (...args: unknown[]) => void) => {
            handlers.set(name, handler);
            return {};
          },
          removeListener: (name: string) => {
            handlers.delete(name);
          },
        },
        eventTypes: {},
      }),
    };
    installPhoneBlockStripper();
    installPhoneBlockStripper();
    installPhoneBlockStripper();
    expect(handlers.size).toBe(2);
    teardownPhoneBlockStripper();
    expect(handlers.size).toBe(0);
  });
});
