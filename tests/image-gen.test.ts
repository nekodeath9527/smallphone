import { beforeEach, describe, expect, it } from 'vitest';
import {
  composeImagePrompt,
  extractFirstImageFromZip,
  generateImage,
} from '../src/platform/image-gen';

/** 真实绘图适配层（1.1.0）：提示词组装、NovelAI ZIP 解包、三种格式生图调用。 */

const CONFIG = {
  apiFormat: 'novelai' as const,
  promptComposeMode: 'tags' as const,
  novelai: {
    url: 'https://image.novelai.test', key: 'pst-test', model: 'nai-diffusion-3',
    promptPrefix: 'masterpiece', promptSuffix: 'best quality', negativePrompt: 'lowres',
    width: 832, height: 1216, steps: 23, cfg: 5, sampler: 'k_euler', scheduler: 'karras',
    seed: 42, ucPreset: 0, qualityToggle: true, autoSmea: false, decrisper: false,
    sm: false, smDyn: false, cfgRescale: 0, varietyBoost: false,
    characterReferenceEnabled: false, characterReferenceStyleAware: true, characterReferenceFidelity: 0.8,
  },
  openai: { url: 'https://openai.image.test', key: 'sk-img', model: 'img-model', promptPrefix: '', promptSuffix: '', aspectRatio: 'auto' as const },
  gemini: { url: 'https://gemini.image.test', key: 'g-img', model: 'gemini-img', promptPrefix: '', promptSuffix: '', aspectRatio: 'auto' as const, imageSize: 'auto' as const },
};

const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);

/** 构造一个最小 ZIP（stored/无压缩），内含一个 .png 条目，供 NovelAI 解包测试。 */
function buildZipWithPng(bytes: Uint8Array): ArrayBuffer {
  const name = 'image_0.png';
  const encoder = new TextEncoder();
  const nameBytes = encoder.encode(name);
  const crc = 0; // 解析器不校验 CRC
  const localHeader = new Uint8Array(30 + nameBytes.length);
  const lv = new DataView(localHeader.buffer);
  lv.setUint32(0, 0x04034b50, true);
  lv.setUint16(26, nameBytes.length, true);
  lv.setUint16(28, 0, true);
  localHeader.set(nameBytes, 30);
  const centralHeader = new Uint8Array(46 + nameBytes.length);
  const cv = new DataView(centralHeader.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(10, 0, true); // stored
  cv.setUint32(20, bytes.length, true); // compSize
  cv.setUint16(28, nameBytes.length, true);
  cv.setUint16(30, 0, true); // extra
  cv.setUint16(32, 0, true); // comment
  cv.setUint32(42, 0, true); // local header offset
  centralHeader.set(nameBytes, 46);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(10, 1, true);
  ev.setUint32(16, 30 + nameBytes.length + bytes.length, true); // cd offset
  const total = localHeader.length + bytes.length + centralHeader.length + eocd.length;
  const out = new Uint8Array(total);
  let offset = 0;
  out.set(localHeader, offset); offset += localHeader.length;
  out.set(bytes, offset); offset += bytes.length;
  out.set(centralHeader, offset); offset += centralHeader.length;
  out.set(eocd, offset);
  void crc;
  return out.buffer;
}

function okFetch(body: (url: string, init?: { body?: string }) => unknown): {
  calls: Array<{ url: string; headers: Record<string, string>; body: unknown }>;
  fetch: Parameters<typeof generateImage>[1] extends infer O ? (O extends { fetchImpl?: infer F } ? F : never) : never;
} {
  const calls: Array<{ url: string; headers: Record<string, string>; body: unknown }> = [];
  const fetch = (async (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => {
    calls.push({ url, headers: init?.headers ?? {}, body: init?.body ? JSON.parse(init.body) : null });
    return { ok: true, status: 200, text: async () => (typeof body(url, init) === 'string' ? String(body(url, init)) : JSON.stringify(body(url, init))), arrayBuffer: async () => buildZipWithPng(PNG_BYTES) };
  }) as never;
  return { calls, fetch };
}

describe('platform/image-gen · 提示词组装', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
  });

  it('tags 模式用逗号拼接前缀/提示词/后缀', () => {
    expect(composeImagePrompt(CONFIG, 'a girl, school', 'novelai')).toBe('masterpiece, a girl, school, best quality');
  });

  it('natural 模式用空格拼接', () => {
    const natural = { ...CONFIG, promptComposeMode: 'natural' as const };
    expect(composeImagePrompt(natural, 'a quiet rooftop', 'novelai')).toBe('masterpiece a quiet rooftop best quality');
  });

  it('空前缀/后缀不产生多余分隔符', () => {
    const bare = { ...CONFIG, novelai: { ...CONFIG.novelai, promptPrefix: '', promptSuffix: '' } };
    expect(composeImagePrompt(bare, 'rooftop', 'novelai')).toBe('rooftop');
  });
});

describe('platform/image-gen · NovelAI ZIP 解包', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
  });

  it('从 ZIP 中提取第一张图片并转 data URL', async () => {
    const { calls, fetch } = okFetch(() => 'raw');
    const result = await generateImage('a girl', { format: 'novelai', fetchImpl: fetch });
    expect(result.ok).toBe(true);
    expect(result.dataUrl.startsWith('data:image/')).toBe(true);
    expect(result.format).toBe('novelai');
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://image.novelai.test/ai/generate-image');
    expect(calls[0]!.headers.Authorization).toBe('Bearer pst-test');
    const body = calls[0]!.body as { input: string; model: string; parameters: Record<string, unknown> };
    expect(body.input).toContain('a girl');
    expect(body.model).toBe('nai-diffusion-3');
    expect(body.parameters.width).toBe(832);
    expect(body.parameters.negative_prompt).toBe('lowres');
    expect(body.parameters.seed).toBe(42);
  });

  it('seed=-1 时随机；负提示词与质量开关进入参数', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify({ ...CONFIG, novelai: { ...CONFIG.novelai, seed: -1 } }));
    const { calls, fetch } = okFetch(() => 'raw');
    const result = await generateImage('x', { format: 'novelai', fetchImpl: fetch });
    expect(result.ok).toBe(true);
    const body = calls[0]!.body as { parameters: { seed: number; qualityToggle: boolean } };
    expect(body.parameters.seed).toBeGreaterThanOrEqual(0);
    expect(body.parameters.qualityToggle).toBe(true);
  });
});

describe('platform/image-gen · OpenAI 兼容生图', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
  });

  it('POST images/generations，b64_json → data URL', async () => {
    const { calls, fetch } = okFetch(() => ({ data: [{ b64_json: 'AAAA' }] }));
    const result = await generateImage('rooftop', { format: 'openai', fetchImpl: fetch });
    expect(result.ok).toBe(true);
    expect(result.dataUrl).toBe('data:image/png;base64,AAAA');
    expect(calls[0]!.url).toBe('https://openai.image.test/v1/images/generations');
    expect(calls[0]!.body).toMatchObject({ model: 'img-model', n: 1, response_format: 'b64_json' });
  });

  it('返回 url 时直接透传', async () => {
    const { fetch } = okFetch(() => ({ data: [{ url: 'https://cdn.test/img.png' }] }));
    const result = await generateImage('x', { format: 'openai', fetchImpl: fetch });
    expect(result.ok).toBe(true);
    expect(result.dataUrl).toBe('https://cdn.test/img.png');
  });
});

describe('platform/image-gen · Gemini 生图', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
  });

  it('responseModalities=IMAGE，从 inlineData 提取', async () => {
    const { calls, fetch } = okFetch(() => ({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'BBBB' } }] } }] }));
    const result = await generateImage('rooftop', { format: 'gemini', fetchImpl: fetch });
    expect(result.ok).toBe(true);
    expect(result.dataUrl).toBe('data:image/png;base64,BBBB');
    expect(calls[0]!.url).toContain('/v1beta/models/gemini-img:generateContent');
    const body = calls[0]!.body as { generationConfig: { responseModalities: string[] } };
    expect(body.generationConfig.responseModalities).toContain('IMAGE');
  });
});

describe('platform/image-gen · 失败路径', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('未配置时返回可读错误，不发请求', async () => {
    let called = 0;
    const fetch = (async () => { called += 1; return { ok: true, status: 200, text: async () => '' }; }) as never;
    const result = await generateImage('x', { fetchImpl: fetch });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('未配置绘图');
    expect(called).toBe(0);
  });

  it('HTTP 错误带状态码与响应摘要', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
    const fetch = (async () => ({ ok: false, status: 401, text: async () => 'invalid token' })) as never;
    const result = await generateImage('x', { format: 'novelai', fetchImpl: fetch });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('401');
    expect(result.error).toContain('invalid token');
  });

  it('ZIP 里没有图片时报错', async () => {
    localStorage.setItem('phone_novelai_config', JSON.stringify(CONFIG));
    const fetch = (async () => ({ ok: true, status: 200, arrayBuffer: async () => buildZipWithPng(new Uint8Array(0)) })) as never;
    const result = await generateImage('x', { format: 'novelai', fetchImpl: fetch });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('未找到图片');
  });
});
