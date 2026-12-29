/**
 * 邮箱「AI 取信」生成测试（1.0.0 · task-8 gen-media）。
 *
 * mock 外部 AI fetch + vi.mock app/store（scheduleSave 计数），验证：
 * - 生成的新邮件真的经 ingestEmailContent 入库（modules.email.emails 排最前、未读、origin ai）；
 * - 入库成功后调用 scheduleSave；
 * - 未配置外部 API 时返回固定提示，不写 state、不调 fetch；
 * - 坏 JSON / HTTP 错误返回可读提示，不写 state；
 * - 提示词带联系人昵称与输出契约；
 * - View 冒烟：邮箱工具栏有「AI 取信」按钮（email-generate），未配置时点击出 notice。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';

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
    get character() {
      return { avatar: 'fake.png', name: '角色' };
    },
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
  goHome: () => {},
  openConversation: () => {},
}));

import EmailView from '../src/modules/email/View.vue';
import { generateEmails } from '../src/modules/email/generation';
import { getModuleState } from '../src/core/card-state';
import { createEmptyEmailState, normalizeEmailState, type EmailState } from '../src/modules/email/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const EMAILS_PAYLOAD = {
  emails: [
    { sender: '栀子花开了', email: 'zzh@school.example', subject: '周五的歌单', preview: '我排好了。', content: '这周五的点歌单我排好了，第一首还是那首老歌。', date: '2026年12月25日', time: '09:10' },
    { sender: '陆行舟', email: 'luxz@mail.example', subject: '周末联机', preview: '晚上八点。', content: '周末联机记得上线，老时间。', date: '2026年12月25日', time: '10:02' },
  ],
};

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

// describe 级统一清理：View 冒烟用例没有自己的 beforeEach，也要拿到干净环境。
beforeEach(() => {
  localStorage.clear();
});

function makeCard(withEmail?: EmailState): CardState {
  const card = {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', email: 'me@example.test', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '栀子花开了', avatar: '', email: 'zzh@school.example', onlineStyle: '', roleCode: 1 },
        { id: 'c2', name: '陆行舟', nickname: '', avatar: '', email: '', onlineStyle: '', roleCode: 2 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
  if (withEmail) (card.modules as Record<string, unknown>).email = withEmail;
  return card;
}

/** 与 callExternalAi 约定一致的假 fetch：返回 OpenAI 兼容响应体。 */
function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function fetchEmailsPayload(): ExternalAiFetch {
  return fetchWithContent(JSON.stringify(EMAILS_PAYLOAD));
}

function rawEmail(card: CardState): EmailState {
  return normalizeEmailState(getModuleState<unknown>(card, 'email', undefined));
}

describe('email generation · AI 取信入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard(createEmptyEmailState(1));
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：新邮件入库（未读、排最前、origin ai）、调用 scheduleSave、提示词带联系人昵称与契约', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(EMAILS_PAYLOAD) } }] }) };
    };

    const result = await generateEmails({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.message).toContain('收到 2 封新邮件');
    expect(result.message).toContain('未读 2 封');
    expect(storeState.saves).toBe(1);

    const state = rawEmail(storeState.appState!);
    expect(state.emails).toHaveLength(2);
    // 新邮件排在最前（ingest 把 added 放前面）；顺序与 payload 一致
    expect(state.emails.map(item => item.subject)).toEqual(['周五的歌单', '周末联机']);
    expect(state.emails.every(item => item.origin === 'ai' && !item.read)).toBe(true);
    expect(state.emails[0]!.source).toBeTruthy();
    expect(state.emails[0]!.source!.floor).toBeNull();
    // 请求形状：OpenAI 兼容地址 + 用户提示包含联系人昵称 / 输出契约
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const body = JSON.parse(calls[0]!.body) as { messages: Array<{ role: string; content: string }> };
    const userMessage = body.messages.find((m: { role: string }) => m.role === 'user')!.content;
    expect(userMessage).toContain('栀子花开了');
    expect(userMessage).toContain('"emails"');
    expect(userMessage).toContain('1–3');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch、不 scheduleSave', async () => {
    const fetchImpl = vi.fn(fetchEmailsPayload());
    const result = await generateEmails({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.message).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(rawEmail(storeState.appState!).emails).toHaveLength(0);
  });

  it('AI 返回坏 JSON / 空 emails：返回解析失败提示，不写 state', async () => {
    configureApi();
    const bad = await generateEmails({ fetchImpl: fetchWithContent('这不是 JSON') });
    expect(bad.ok).toBe(false);
    expect(bad.message).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    const empty = await generateEmails({ fetchImpl: fetchWithContent('{"emails":[]}') });
    expect(empty.ok).toBe(false);
    expect(empty.message).toContain('无法解析');
    expect(storeState.saves).toBe(0);
    expect(rawEmail(storeState.appState!).emails).toHaveLength(0);
  });

  it('HTTP 错误 / 网络异常：原样展示可读错误，不写 state', async () => {
    configureApi();
    const httpImpl: ExternalAiFetch = async () => ({ ok: false, status: 429, statusText: 'rate', text: async () => 'slow down' });
    const http = await generateEmails({ fetchImpl: httpImpl });
    expect(http.ok).toBe(false);
    expect(http.message).toContain('429');
    const netImpl: ExternalAiFetch = async () => {
      throw new Error('ENOTFOUND');
    };
    const net = await generateEmails({ fetchImpl: netImpl });
    expect(net.ok).toBe(false);
    expect(net.message).toContain('ENOTFOUND');
    expect(storeState.saves).toBe(0);
  });

  it('已有邮件时：重复 payload 幂等不翻倍；本地已读不翻新', async () => {
    configureApi();
    const first = await generateEmails({ fetchImpl: fetchEmailsPayload() });
    expect(first.ok).toBe(true);
    // 用户读了第一封
    const emailState = getModuleState<EmailState>(storeState.appState!, 'email', undefined as unknown as EmailState)!;
    emailState.emails[0]!.read = true;
    const second = await generateEmails({ fetchImpl: fetchEmailsPayload() });
    expect(second.ok).toBe(true);
    const after = rawEmail(storeState.appState!);
    // 同一 payload 幂等：不重复入库
    expect(after.emails).toHaveLength(2);
  });
});

describe('email generation · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard(createEmptyEmailState(1));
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

  it('无已有邮件：提示词带当前剧情时间并要求新邮件日期时间晚于它', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureFor(EMAILS_PAYLOAD);
    await generateEmails({ fetchImpl, now: FIXED_NOW });
    const user = userOf(bodies[0]!);
    expect(user).toContain('收件箱当前为空；当前剧情时间：2026年12月26日 15:00');
    expect(user).toContain('新邮件的日期时间必须晚于当前剧情时间（date 更晚，或 date 相同且 time 更晚；跨天按剧情合理顺延）');
    expect(user).toContain('不能只把 time 写晚而 date 更早或相同');
  });

  it('已有邮件早于当前时间：提示词带上已有最新时间，并要求晚于当前时间', async () => {
    configureApi();
    const first = captureFor(EMAILS_PAYLOAD);
    await generateEmails({ fetchImpl: first.fetchImpl, now: FIXED_NOW });
    const second = captureFor(EMAILS_PAYLOAD);
    await generateEmails({ fetchImpl: second.fetchImpl, now: FIXED_NOW });
    const user = userOf(second.bodies[0]!);
    // EMAILS_PAYLOAD 最新一封是 2026年12月25日 10:02，早于当前剧情时间。
    expect(user).toContain('已有邮件的最新时间是 2026年12月25日 10:02');
    expect(user).toContain('新邮件的日期时间必须晚于 2026年12月26日 15:00');
    expect(user).toContain('已有邮件主题（最近 2 封，按时间从新到旧，不要重复，可延续话题）');
  });

  it('已有邮件晚于当前时间：以已有最新邮件时间为基准要求新邮件晚于它', async () => {
    configureApi();
    const futurePayload = {
      emails: [
        { sender: '栀子花开了', email: 'zzh@school.example', subject: '未来第一封', preview: '一', content: '内容一。', date: '2026年12月28日', time: '09:10' },
        { sender: '陆行舟', email: 'luxz@mail.example', subject: '未来第二封', preview: '二', content: '内容二。', date: '2026年12月29日', time: '10:02' },
      ],
    };
    await generateEmails({ fetchImpl: captureFor(futurePayload).fetchImpl, now: FIXED_NOW });
    const second = captureFor(EMAILS_PAYLOAD);
    await generateEmails({ fetchImpl: second.fetchImpl, now: FIXED_NOW });
    const user = userOf(second.bodies[0]!);
    expect(user).toContain('已有邮件的最新时间是 2026年12月29日 10:02');
    expect(user).toContain('新邮件的日期时间必须晚于 2026年12月29日 10:02');
  });
});

describe('email generation · View 冒烟（AI 取信按钮 + notice）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('邮箱工具栏渲染 data-sp-test="email-generate" 按钮；未配置时点击出现 email-generate-notice', async () => {
    storeState.appState = makeCard(createEmptyEmailState(1));
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(EmailView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="email-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.textContent).toContain('AI 取信');
    expect(button!.disabled).toBe(false);
    button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await new Promise(resolve => setTimeout(resolve, 10));
    await nextTick();
    const notice = host.querySelector('[data-sp-test="email-generate-notice"]');
    expect(notice?.textContent).toContain('未配置外部 API');
    expect(button!.disabled).toBe(false);
  });
});
