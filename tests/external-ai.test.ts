import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildChatCompletionsUrl,
  buildGeminiGenerateUrl,
  callExternalAi,
  extractAiText,
  extractJsonPayload,
  getExternalAiFormatGuide,
  isExternalAiConfigured,
  readExternalAiConfig,
  type ExternalAiFetch,
} from '../src/platform/external-ai';

/** 外部 AI 适配层（1.0.0 手机内部生成的地基）：旧键配置读取、URL 规范化、调用与 JSON 提取。 */

const CONFIG = {
  version: 2,
  enableSecondApi: true,
  primary: { url: 'https://api.example.test', key: 'sk-p', model: 'model-p', apiFormat: 'openai', streaming: false, temperature: 0.7 },
  secondary: { url: 'https://gemini.example.test', key: 'g-key', model: 'model-s', apiFormat: 'gemini', streaming: false, temperature: 1 },
  viewApiMap: { forum: 'secondary', data: 'primary' },
};

function saveConfig(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(CONFIG));
}

function openAiResponse(content: unknown): { ok: true; status: 200; text: () => Promise<string> } {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { role: 'assistant', content: typeof content === 'string' ? content : JSON.stringify(content) } }] }),
  };
}

describe('platform/external-ai · 配置读取', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('没有配置时返回空配置，isExternalAiConfigured 为 false', () => {
    const config = readExternalAiConfig();
    expect(config.primary.url).toBe('');
    expect(config.enableSecondApi).toBe(false);
    expect(config.viewApiMap).toEqual({});
    expect(isExternalAiConfigured('forum')).toBe(false);
  });

  it('读取旧键并归一化：主/副 API、视图映射、温度夹取', () => {
    saveConfig();
    const config = readExternalAiConfig();
    expect(config.enableSecondApi).toBe(true);
    expect(config.primary.url).toBe('https://api.example.test');
    expect(config.primary.temperature).toBe(0.7);
    expect(config.secondary.apiFormat).toBe('gemini');
    expect(config.viewApiMap.forum).toBe('secondary');
    expect(config.viewApiMap.data).toBe('primary');
    expect(isExternalAiConfigured('forum')).toBe(true);
  });

  it('损坏的 JSON 回退空配置，未知视图映射当 primary', () => {
    localStorage.setItem('phone_api_config', '{bad');
    expect(readExternalAiConfig().primary.url).toBe('');
    localStorage.setItem('phone_api_config', JSON.stringify({ ...CONFIG, viewApiMap: { forum: 'weird' } }));
    expect(readExternalAiConfig().viewApiMap.forum).toBe('primary');
  });
});

describe('platform/external-ai · URL 规范化', () => {
  it('OpenAI：补 /v1 与 /chat/completions，已带的不重复', () => {
    expect(buildChatCompletionsUrl('https://api.test')).toBe('https://api.test/v1/chat/completions');
    expect(buildChatCompletionsUrl('https://api.test/v1')).toBe('https://api.test/v1/chat/completions');
    expect(buildChatCompletionsUrl('https://api.test/v1/chat/completions')).toBe('https://api.test/v1/chat/completions');
    expect(buildChatCompletionsUrl('https://api.test/v2/')).toBe('https://api.test/v2/chat/completions');
    expect(buildChatCompletionsUrl('')).toBe('');
  });

  it('Gemini：补 /v1beta/models/{model}:generateContent 与 key', () => {
    expect(buildGeminiGenerateUrl('https://g.test', 'm1', 'k1')).toBe('https://g.test/v1beta/models/m1:generateContent?key=k1');
    expect(buildGeminiGenerateUrl('https://g.test/v1beta', 'm1', 'k1')).toBe('https://g.test/v1beta/models/m1:generateContent?key=k1');
    expect(buildGeminiGenerateUrl('https://g.test/v1beta/models', 'm1', 'k1')).toBe('https://g.test/v1beta/models/m1:generateContent?key=k1');
  });
});

describe('platform/external-ai · callExternalAi', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('未配置时返回可读错误，不发起请求', async () => {
    let called = 0;
    const fetchImpl: ExternalAiFetch = async () => {
      called += 1;
      return openAiResponse('x');
    };
    const result = await callExternalAi({ view: 'forum', user: 'hi', fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('未配置 API');
    expect(called).toBe(0);
  });

  it('OpenAI 成功：POST chat/completions 带系统提示与格式指导，返回文本', async () => {
    saveConfig();
    localStorage.setItem('phone_other_settings', JSON.stringify({ formatGuide: { data: '论坛格式指导。', historyConfig: {} } }));
    let captured: { url: string; init?: { headers?: Record<string, string>; body?: string } } | null = null;
    const fetchImpl: ExternalAiFetch = async (url, init) => {
      captured = { url, init };
      return openAiResponse('{"pinned":[]}');
    };
    // 'data' 视图映射到主 API（OpenAI 格式）。
    const result = await callExternalAi({ view: 'data', user: '生成数据', system: '额外系统提示。', fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.text).toBe('{"pinned":[]}');
    expect(result.profile).toBe('primary');
    expect(result.model).toBe('model-p');
    expect(captured!.url).toBe('https://api.example.test/v1/chat/completions');
    const body = JSON.parse(captured!.init!.body!);
    expect(body.model).toBe('model-p');
    expect(body.stream).toBe(false);
    const systemText = body.messages.find((m: { role: string }) => m.role === 'system').content;
    expect(systemText).toContain('论坛格式指导。');
    expect(systemText).toContain('额外系统提示。');
  });

  it('副 API 未启用时走主 API', async () => {
    localStorage.setItem('phone_api_config', JSON.stringify({ ...CONFIG, enableSecondApi: false }));
    let usedUrl = '';
    const fetchImpl: ExternalAiFetch = async (url) => {
      usedUrl = url;
      return openAiResponse('ok');
    };
    const result = await callExternalAi({ view: 'forum', user: 'x', fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.profile).toBe('primary');
    expect(usedUrl).toBe('https://api.example.test/v1/chat/completions');
  });

  it('Gemini：POST generateContent 且从 candidates 提取文本', async () => {
    saveConfig();
    let captured: { url: string; body?: string } | null = null;
    const fetchImpl: ExternalAiFetch = async (url, init) => {
      captured = { url, body: init?.body };
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ candidates: [{ content: { parts: [{ text: '你好' }, { text: '世界' }] } }] }),
      };
    };
    const result = await callExternalAi({ view: 'forum', user: '生成', fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.text).toBe('你好世界');
    expect(captured!.url).toContain('/v1beta/models/model-s:generateContent?key=g-key');
    const body = JSON.parse(captured!.body!);
    expect(body.generationConfig.temperature).toBe(1);
    expect(body.contents[0].parts[0].text).toBe('生成');
  });

  it('HTTP 错误带状态与响应摘要；空回复报错', async () => {
    saveConfig();
    const fail: ExternalAiFetch = async () => ({ ok: false, status: 502, statusText: 'Bad Gateway', text: async () => 'upstream down' });
    const bad = await callExternalAi({ view: 'forum', user: 'x', fetchImpl: fail });
    expect(bad.ok).toBe(false);
    expect(bad.error).toContain('502');
    expect(bad.error).toContain('upstream down');
    const empty: ExternalAiFetch = async () => openAiResponse('');
    const blank = await callExternalAi({ view: 'forum', user: 'x', fetchImpl: empty });
    expect(blank.ok).toBe(false);
    expect(blank.error).toContain('空回复');
  });

  it('未配置模型时提示去设置页', async () => {
    localStorage.setItem('phone_api_config', JSON.stringify({ primary: { url: 'https://a.test', key: 'k', model: '' } }));
    const result = await callExternalAi({ view: 'forum', user: 'x', fetchImpl: async () => openAiResponse('x') });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('模型');
  });
});

describe('platform/external-ai · extractAiText / extractJsonPayload', () => {
  it('OpenAI 与 Gemini 两种响应体都能提取', () => {
    expect(extractAiText(JSON.stringify({ choices: [{ message: { content: 'A' } }] }), 'openai')).toBe('A');
    expect(extractAiText('not json', 'openai')).toBe('');
    expect(extractAiText(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'B' }] } }] }), 'gemini')).toBe('B');
  });

  it('extractJsonPayload：裸 JSON / 围栏 / 平衡大括号 / 失败为 null', () => {
    expect(extractJsonPayload('{"a":1}')).toEqual({ a: 1 });
    expect(extractJsonPayload('前言\n```json\n{"a":{"b":2}}\n```\n后记')).toEqual({ a: { b: 2 } });
    expect(extractJsonPayload('说明 {"a":"包含}花括号"} 结束')).toEqual({ a: '包含}花括号' });
    expect(extractJsonPayload('完全没有 JSON')).toBeNull();
    expect(extractJsonPayload('')).toBeNull();
  });

  it('getExternalAiFormatGuide 读取旧键；异常返回空串', () => {
    localStorage.setItem('phone_other_settings', JSON.stringify({ formatGuide: { forum: '指引内容' } }));
    expect(getExternalAiFormatGuide('forum')).toBe('指引内容');
    expect(getExternalAiFormatGuide('diary')).toBe('');
    localStorage.setItem('phone_other_settings', '{bad');
    expect(getExternalAiFormatGuide('forum')).toBe('');
  });
});
