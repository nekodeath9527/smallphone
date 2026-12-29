/**
 * 日历「AI 生成日程」测试（1.0.0 task-9 gen-life）。
 *
 * mock 外部 AI fetch 与 phoneStore，验证：
 * - 生成的事件真的经 ingestCalendarContent 入库（world/major/user/character 类型）；
 * - 入库成功后调用 scheduleSave；
 * - 提示词带今天日期与联系人昵称，view 为 calendar；
 * - 未配置外部 API：返回固定提示，不写 state；
 * - 坏 JSON / 空事件 / HTTP 错误：返回可读错误，不写 state；
 * - 同一 payload 重复生成幂等（同 blockHash 去重）；
 * - View 冒烟：按钮 data-sp-test="calendar-generate" + "-generate-notice"。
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
  goHome: () => {},
}));

import { generateCalendarEvents } from '../src/modules/calendar/generation';
import CalendarView from '../src/modules/calendar/View.vue';
import { getModuleState } from '../src/core/card-state';
import type { CalendarState } from '../src/modules/calendar/event-model';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const EVENTS_PAYLOAD = {
  events: [
    { type: 'world', date: '2026-12-25', title: '全市初雪', description: '今晨全市落雪，气温骤降。' },
    { type: 'major', date: '2026-12-26', title: '期末动员大会', description: '全校师生参加。', startTime: '09:00', endTime: '10:30', location: '大礼堂' },
    { type: 'user', date: '2026-12-25', title: '去图书馆还书', startTime: '15:00', endTime: '16:00' },
    { type: 'character', date: '2026-12-27', title: '和林小满一起自习', time: '19:00 - 21:00', character: '林小满' },
  ],
};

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

function calendarOf(card: CardState): CalendarState {
  return getModuleState<CalendarState>(card, 'calendar', { schemaVersion: 1, events: [], appliedHashes: [], createdAt: 0, updatedAt: 0 });
}

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

describe('calendar generation · AI 生成日程入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：四类事件经 ingest 入库、调用 scheduleSave、提示词带今天日期与联系人', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(EVENTS_PAYLOAD) } }] }) };
    };

    const result = await generateCalendarEvents({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.added).toBe(4);
    expect(storeState.saves).toBe(1);

    const state = calendarOf(storeState.appState!);
    expect(state.events).toHaveLength(4);
    expect(state.events.map(event => event.type)).toEqual(expect.arrayContaining(['world', 'major', 'user', 'character']));
    const characterEvent = state.events.find(event => event.type === 'character');
    expect(characterEvent?.character).toBe('林小满');
    // 请求形状：view=calendar 的主 API + 用户提示包含今天日期与联系人昵称。
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const body = JSON.parse(calls[0]!.body);
    const userMessage = body.messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain(todayKey());
    expect(userMessage).toContain('林小满');
    expect(userMessage).toContain('"events"');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch', async () => {
    const fetchImpl = vi.fn(fetchWithContent('{}'));
    const result = await generateCalendarEvents({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(calendarOf(storeState.appState!).events).toHaveLength(0);
  });

  it('AI 返回坏 JSON：返回解析失败提示，不写 state', async () => {
    configureApi();
    const result = await generateCalendarEvents({ fetchImpl: fetchWithContent('这不是 JSON') });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    expect(storeState.saves).toBe(0);
  });

  it('AI 返回空事件数组：入库成功（0 条），提示生成 0 条', async () => {
    configureApi();
    const result = await generateCalendarEvents({ fetchImpl: fetchWithContent(JSON.stringify({ events: [] })) });
    expect(result.ok).toBe(true);
    expect(result.added).toBe(0);
    expect(calendarOf(storeState.appState!).events).toHaveLength(0);
  });

  it('HTTP 错误：原样返回可读错误，不写 state', async () => {
    configureApi();
    const fetchImpl: ExternalAiFetch = async () => ({ ok: false, status: 500, statusText: 'boom', text: async () => 'server error' });
    const result = await generateCalendarEvents({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('外部 API 返回 500');
    expect(storeState.saves).toBe(0);
  });

  it('同一 payload 重复生成幂等：同 blockHash 第二次去重，事件不翻倍', async () => {
    configureApi();
    const first = await generateCalendarEvents({ fetchImpl: fetchWithContent(JSON.stringify(EVENTS_PAYLOAD)) });
    expect(first.ok).toBe(true);
    expect(calendarOf(storeState.appState!).events).toHaveLength(4);
    const second = await generateCalendarEvents({ fetchImpl: fetchWithContent(JSON.stringify(EVENTS_PAYLOAD)) });
    expect(second.ok).toBe(true);
    expect(calendarOf(storeState.appState!).events).toHaveLength(4);
  });
});

describe('calendar generation · §5 时间上下文', () => {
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

  it('无已有日程：提示词带当前日期时间并要求新日程晚于当前时间', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureFor(EVENTS_PAYLOAD);
    await generateCalendarEvents({ fetchImpl, now: FIXED_NOW });
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前时间 15:00');
    expect(user).toContain('日历里目前还没有日程；当前时间 2026-12-26 15:00。新日程必须晚于当前时间');
    expect(user).toContain('world 全天事件请安排在明天或更晚的日期');
  });

  it('已有日程：提示词携带最新日程（date + startTime）并要求新日程晚于它', async () => {
    configureApi();
    const first = captureFor(EVENTS_PAYLOAD);
    await generateCalendarEvents({ fetchImpl: first.fetchImpl, now: FIXED_NOW });
    const second = captureFor(EVENTS_PAYLOAD);
    await generateCalendarEvents({ fetchImpl: second.fetchImpl, now: FIXED_NOW });
    const user = userOf(second.bodies[0]!);
    // EVENTS_PAYLOAD 最新一条是 2026-12-27 19:00（角色事件 time='19:00 - 21:00'）。
    expect(user).toContain('已有最新日程时间是 2026-12-27 19:00');
    expect(user).toContain('新日程必须晚于 2026-12-27 19:00：date 更晚，或 date 相同且 startTime 更晚');
    expect(user).toContain('已有日程（最近 4 条，按时间从新到旧，不要重复）');
    expect(user).toContain('[2026-12-27 19:00-21:00] 和林小满一起自习');
    expect(user).toContain('新日程的日期与时间必须晚于上面时间规则给出的基准');
  });

  it('已有最新日程是未来全天事件：新日程的 date 必须晚于该日期', async () => {
    configureApi();
    const allDayPayload = {
      events: [{ type: 'world', date: '2026-12-28', title: '全市初雪', description: '今晨全市落雪。' }],
    };
    await generateCalendarEvents({ fetchImpl: captureFor(allDayPayload).fetchImpl, now: FIXED_NOW });
    const second = captureFor(EVENTS_PAYLOAD);
    await generateCalendarEvents({ fetchImpl: second.fetchImpl, now: FIXED_NOW });
    const user = userOf(second.bodies[0]!);
    expect(user).toContain('已有最新日程时间是 2026-12-28（全天）');
    expect(user).toContain('新日程的 date 必须晚于 2026-12-28（已有最新日程为全天事件，不能同日）');
  });
});

describe('calendar generation · View 冒烟（AI 生成按钮）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('渲染 data-sp-test="calendar-generate" 按钮与 "-generate-notice" 容器', async () => {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(CalendarView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="calendar-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('AI 生成日程');
    expect(button!.disabled).toBe(false);
    expect(host.querySelector('[data-sp-test="calendar-generate-notice"]')).toBeNull();
  });
});
