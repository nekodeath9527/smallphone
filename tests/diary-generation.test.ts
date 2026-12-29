/**
 * 日记「AI 生成日记」测试（1.0.0 task-9 gen-life）。
 *
 * mock 外部 AI fetch 与 phoneStore，验证：
 * - 生成日记真的经 ingestDiaryContent 入库（作者/日期/天气/正文/纪念品）；
 * - 入库成功后调用 scheduleSave；
 * - 提示词带今天日期与联系人昵称（含「我」）；
 * - 未配置外部 API：返回固定提示，不写 state；
 * - 缺作者或缺正文 / 坏 JSON / HTTP 错误：返回可读错误，不写 state；
 * - 同一 payload 重复生成幂等（同 blockHash 去重）；
 * - View 冒烟：按钮 data-sp-test="diary-generate" + "-generate-notice"。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const { storeState } = vi.hoisted(() => ({
  storeState: {
    saves: 0,
    appState: null as CardState | null,
  },
}));

vi.mock('../src/app/store', () => ({
  phoneStore: {
    get state() {
      return storeState.appState;
    },
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
}));

import { generateDiaryEntry } from '../src/modules/diary/generation';
import DiaryView from '../src/modules/diary/View.vue';
import { getModuleState } from '../src/core/card-state';
import type { DiaryState } from '../src/modules/diary/view-model';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const DIARY_PAYLOAD = {
  character: '林小满',
  date: todayKey(),
  weather: '☀️ 晴 / 18℃',
  content: '今天把复习计划排好了。\n傍晚和陈默在操场走了两圈。',
  collection: { name: '图书馆的旧书签', desc: '夹在借来的书里，字迹很淡。' },
};

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

function makeCard(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '林小满', avatar: '', roleCode: 0 },
        { id: 'c2', name: 'contact-2', nickname: '陈默', avatar: '', roleCode: 0 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function diaryOf(card: CardState): DiaryState {
  return getModuleState<DiaryState>(card, 'diary', { schemaVersion: 1, entries: [], appliedHashes: [], createdAt: 0, updatedAt: 0 });
}

describe('diary generation · AI 生成日记入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：日记经 ingest 入库（作者/日期/天气/正文/纪念品）、调用 scheduleSave', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(DIARY_PAYLOAD) } }] }) };
    };

    const result = await generateDiaryEntry({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.character).toBe('林小满');
    expect(storeState.saves).toBe(1);

    const state = diaryOf(storeState.appState!);
    expect(state.entries).toHaveLength(1);
    const entry = state.entries[0]!;
    expect(entry.character).toBe('林小满');
    expect(entry.date).toBe(todayKey());
    expect(entry.weather).toBe('☀️ 晴 / 18℃');
    expect(entry.content).toContain('复习计划');
    expect(entry.collection?.name).toBe('图书馆的旧书签');
    expect(entry.origin).toBe('ai');
    expect(entry.source?.floor).toBeNull();
    // 请求形状：view=diary 的主 API + 用户提示包含今天日期与联系人昵称。
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const userMessage = JSON.parse(calls[0]!.body).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain(todayKey());
    expect(userMessage).toContain('林小满');
    expect(userMessage).toContain('我');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch', async () => {
    const fetchImpl = vi.fn(fetchWithContent('{}'));
    const result = await generateDiaryEntry({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(diaryOf(storeState.appState!).entries).toHaveLength(0);
  });

  it('AI 返回缺作者或缺正文：返回可读错误，不写 state', async () => {
    configureApi();
    const missingCharacter = await generateDiaryEntry({ fetchImpl: fetchWithContent(JSON.stringify({ date: todayKey(), content: '有正文' })) });
    expect(missingCharacter.ok).toBe(false);
    expect(missingCharacter.error).toContain('缺少作者或正文');

    const missingContent = await generateDiaryEntry({ fetchImpl: fetchWithContent(JSON.stringify({ character: '林小满', date: todayKey() })) });
    expect(missingContent.ok).toBe(false);
    expect(missingContent.error).toContain('缺少作者或正文');
    expect(storeState.saves).toBe(0);
    expect(diaryOf(storeState.appState!).entries).toHaveLength(0);
  });

  it('AI 返回坏 JSON：返回解析失败提示，不写 state', async () => {
    configureApi();
    const result = await generateDiaryEntry({ fetchImpl: fetchWithContent('完全不是 JSON') });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    expect(storeState.saves).toBe(0);
  });

  it('HTTP 错误：原样返回可读错误，不写 state', async () => {
    configureApi();
    const fetchImpl: ExternalAiFetch = async () => ({ ok: false, status: 502, statusText: 'bad', text: async () => 'gateway' });
    const result = await generateDiaryEntry({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('外部 API 返回 502');
    expect(storeState.saves).toBe(0);
  });

  it('同一 payload 重复生成幂等：同 blockHash 第二次去重，日记不翻倍', async () => {
    configureApi();
    const first = await generateDiaryEntry({ fetchImpl: fetchWithContent(JSON.stringify(DIARY_PAYLOAD)) });
    expect(first.ok).toBe(true);
    expect(diaryOf(storeState.appState!).entries).toHaveLength(1);
    const second = await generateDiaryEntry({ fetchImpl: fetchWithContent(JSON.stringify(DIARY_PAYLOAD)) });
    expect(second.ok).toBe(true);
    expect(diaryOf(storeState.appState!).entries).toHaveLength(1);
  });
});

describe('diary generation · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  function captureFor(payload: unknown): { fetchImpl: ExternalAiFetch; bodies: string[] } {
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(payload) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无已有日记：提示词带当前日期，新日记 date 为今天', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureFor({ ...DIARY_PAYLOAD, date: '2026-12-26' });
    const result = await generateDiaryEntry({ fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('日记里目前还没有日记，当前日期是 2026-12-26。新日记的 date 必须是今天（2026-12-26）');
    expect(user).toContain('写一篇 2026-12-26 的日记');
    expect(user).toContain('"date":"2026-12-26"');
  });

  it('已有今天的日记：新日记日期必须晚于最新日期并顺延到次日', async () => {
    configureApi();
    await generateDiaryEntry({ fetchImpl: captureFor({ ...DIARY_PAYLOAD, date: '2026-12-26' }).fetchImpl, now: FIXED_NOW });
    const second = captureFor({ ...DIARY_PAYLOAD, date: '2026-12-27' });
    const result = await generateDiaryEntry({ fetchImpl: second.fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(second.bodies[0]!);
    expect(user).toContain('已有最新日记日期是 2026-12-26，当前日期是 2026-12-26');
    expect(user).toContain('新日记的 date 必须晚于已有最新日记日期');
    expect(user).toContain('本次写 2026-12-27');
    expect(user).toContain('已有日记（最近 1 篇，按日期从新到旧）：林小满（2026-12-26）');
    expect(user).toContain('"date":"2026-12-27"');
    expect(user).toContain('日期必须是 2026-12-27');
  });

  it('已有日记早于今天：新日记日期必须晚于已有最新日期且不早于今天', async () => {
    configureApi();
    (storeState.appState!.modules as Record<string, unknown>).diary = {
      entries: [{ character: '陈默', date: '2026-12-24', content: '旧日记' }],
    };
    const { fetchImpl, bodies } = captureFor({ ...DIARY_PAYLOAD, date: '2026-12-26' });
    const result = await generateDiaryEntry({ fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('已有最新日记日期是 2026-12-24，当前日期是 2026-12-26');
    expect(user).toContain('本次写 2026-12-26');
    expect(user).toContain('日期必须是 2026-12-26');
  });
});

describe('diary generation · View 冒烟（AI 生成按钮）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('有联系人时渲染 data-sp-test="diary-generate" 按钮与 "-generate-notice" 容器', async () => {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(DiaryView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="diary-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('AI 生成日记');
    expect(button!.disabled).toBe(false);
    expect(host.querySelector('[data-sp-test="diary-generate-notice"]')).toBeNull();
  });
});
