/**
 * 电话 · 通话 AI 对白（1.1.0 task-13 call-music）测试。
 *
 * mock 外部 AI fetch / store，验证：
 * - prompt 措辞（旧版同款）：接通 =「{用户名}向{对方}发起语音通话，按照格式要求生成语音通话内容」；
 *   用户说话 =「正在与{对方}进行语音通话，{用户名}说：{text}\n请按照格式要求生成{对方}的通话回复」；
 * - 响应 {thought, content} 校验：成功入库 dialogues（{name,thought,content}+sourceRef floor null
 *   + blockHash=stableContentHash(JSON.stringify(payload))）+ appliedHashes + scheduleSave 一次；
 * - 幂等：同一载荷重复生成 → applied=false，不再 scheduleSave；
 * - 未配置外部 API / HTTP 错误 / 坏 JSON / 空 content+thought → 可读 error，不动 state；
 * - 无用户文本（generateCallReply('','')）→ 可读 error，不调 fetch；
 * - View 冒烟：通话界面输入框 + 发送按钮存在；点击成功 → 对白出现在通话界面；
 *   未配置 → 输入框旁固定提示；挂断不受影响。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

const { storeState, hoisted } = await vi.hoisted(async () => {
  const { reactive } = await import('vue');
  // phoneStore 必须是 Vue reactive：View 的 computed 依赖它刷新对白列表。
  const store = reactive({ state: null as unknown });
  return {
    hoisted: { scheduleSaveMock: vi.fn() },
    storeState: {
      store,
      saves: 0,
      get appState() {
        return store.state as CardState | null;
      },
      set appState(value: CardState | null) {
        store.state = value;
      },
    },
  };
});

vi.mock('../src/app/store', () => ({
  phoneStore: {
    get state() {
      return storeState.appState;
    },
    set state(value: CardState | null) {
      storeState.appState = value;
    },
  },
  scheduleSave: hoisted.scheduleSaveMock,
  saveNow: async () => true,
  goHome: () => {},
  stopStore: () => {},
}));

import { phoneStore, scheduleSave } from '../src/app/store';
import { stableContentHash } from '../src/core/app-content';
import {
  CALL_NOT_CONFIGURED_ERROR,
  buildCallGreetingPrompt,
  buildCallReplyPromptExternal,
  generateCallGreeting,
  generateCallReply,
  parseCallDialoguePayload,
} from '../src/modules/phone/call-dialogue';
import { ingestPhoneCall } from '../src/modules/phone/ingest';
import PhoneView from '../src/modules/phone/View.vue';
import {
  advancePhoneCall,
  contactTarget,
  createInitialPhoneState,
  normalizePhoneState,
  startPhoneCall,
  type PhoneState,
} from '../src/modules/phone/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';
import type { CardState } from '../src/core/card-state';

type UnknownRecord = Record<string, unknown>;

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: 'a@example.test', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: 'b@example.test', roleCode: 2 },
];

function makeCard(phoneModule?: Partial<PhoneState>): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '小明', avatar: '', roleCode: 0 },
      contacts: CONTACTS as never,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { phone: { ...createInitialPhoneState(1000), ...phoneModule } },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as CardState;
}

/** 外部 AI 配置写进旧 localStorage 键（external-ai 直接读）。 */
function installApiConfig(view: string = 'voiceCall'): void {
  localStorage.setItem('phone_api_config', JSON.stringify({
    enableSecondApi: false,
    primary: { url: 'https://api.example.test', key: 'sk-test', model: 'demo-model', apiFormat: 'openai', temperature: 1, streaming: false },
    secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
    viewApiMap: { [view]: 'primary' },
  }));
}

function makeAiFetch(content: unknown): ExternalAiFetch {
  const text = '```json\n' + JSON.stringify(content) + '\n```';
  return vi.fn(async () => ({
    ok: true,
    status: 200,
    statusText: 'OK',
    text: async () => JSON.stringify({ choices: [{ message: { content: text } }] }),
  })) as unknown as ExternalAiFetch;
}

function bodyOf(fetchImpl: ExternalAiFetch): string {
  const call = (fetchImpl as unknown as { mock: { calls: Array<[string, { body?: string }]> } }).mock.calls[0];
  return call?.[1]?.body ?? '';
}

function userMessageOf(body: string): string {
  const parsed = JSON.parse(body) as { messages: Array<{ role: string; content: string }> };
  return parsed.messages.filter(item => item.role === 'user').map(item => item.content).join('\n---\n');
}

function systemMessageOf(body: string): string {
  const parsed = JSON.parse(body) as { messages: Array<{ role: string; content: string }> };
  return parsed.messages.filter(item => item.role === 'system').map(item => item.content).join('\n---\n');
}

function phoneOf(card: CardState): PhoneState {
  return normalizePhoneState((card.modules as UnknownRecord).phone);
}

function callTarget() {
  return contactTarget({
    key: 'card-1-myl', id: 'myl', name: '沐遇露', nickname: '林深见露', displayName: '沐遇露',
    avatar: '', initial: '沐', tint: '#5b8fe0', email: 'b@example.test', phone: '13800000000',
    roleLabel: '02', meta: '', favorite: false, note: '', source: 'card', sourceLabel: '角色卡',
  });
}

function connectedCard(): CardState {
  const dialed = startPhoneCall(createInitialPhoneState(1000), callTarget(), Date.now() - 5000);
  return makeCard(advancePhoneCall(dialed, Date.now()));
}

beforeEach(() => {
  localStorage.clear();
  hoisted.scheduleSaveMock.mockClear();
  storeState.saves = 0;
});

afterEach(() => {
  storeState.appState = null;
});

describe('call-dialogue · prompt 措辞（旧版同款）', () => {
  it('接通 prompt：「{用户名}向{对方}发起语音通话，按照格式要求生成语音通话内容」', () => {
    expect(buildCallGreetingPrompt('沐遇露', '用户小明')).toBe('用户小明向沐遇露发起语音通话，按照格式要求生成语音通话内容');
    expect(buildCallGreetingPrompt('沐遇露')).toContain('向沐遇露发起语音通话');
  });

  it('用户说话 prompt：「正在与{对方}进行语音通话，{用户名}说：{text}\\n请按照格式要求生成{对方}的通话回复」', () => {
    expect(buildCallReplyPromptExternal('沐遇露', '你到家了吗？', '用户小明'))
      .toBe('正在与沐遇露进行语音通话，用户小明说：你到家了吗？\n请按照格式要求生成沐遇露的通话回复');
  });
});

describe('parseCallDialoguePayload', () => {
  it('从裸 JSON / 围栏 JSON 提取 {thought, content}；content+thought 都空 → null', () => {
    expect(parseCallDialoguePayload('{"thought":"（有点意外）","content":"喂？\\n怎么想起打给我了"}')).toEqual({
      name: '',
      thought: '（有点意外）',
      content: '喂？\n怎么想起打给我了',
    });
    const fenced = parseCallDialoguePayload('```json\n{"thought":"","content":"嗯"}\n```');
    expect(fenced).toEqual({ name: '', thought: '', content: '嗯' });
    expect(parseCallDialoguePayload('{"thought":"  ","content":"  "}')).toBeNull();
    expect(parseCallDialoguePayload('这不是 JSON')).toBeNull();
  });
});

describe('generateCallGreeting · 接通第一句', () => {
  it('成功：prompt 措辞 + dialogues 入库（sourceRef floor null / blockHash 幂等指纹）+ scheduleSave 一次', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();
    const fetchImpl = makeAiFetch({ thought: '（他怎么突然打来了……）', content: '喂？\n你怎么想起给我打电话了？' });
    const result = await generateCallGreeting('沐遇露', { fetchImpl });

    expect(result).toMatchObject({ ok: true, applied: true });
    const user = userMessageOf(bodyOf(fetchImpl));
    expect(user).toContain('向沐遇露发起语音通话，按照格式要求生成语音通话内容');

    const state = phoneOf(card);
    expect(state.dialogues).toHaveLength(1);
    const dialogue = state.dialogues[0]!;
    expect(dialogue).toMatchObject({
      name: '沐遇露',
      thought: '（他怎么突然打来了……）',
      content: '喂？\n你怎么想起给我打电话了？',
    });
    expect(dialogue.sourceRef).toEqual({
      chatId: '',
      floor: null,
      blockHash: stableContentHash(JSON.stringify({ name: '沐遇露', thought: '（他怎么突然打来了……）', content: '喂？\n你怎么想起给我打电话了？' })),
    });
    expect(state.appliedHashes).toContain(dialogue.sourceRef!.blockHash);
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('幂等：同一载荷重复生成 → applied=false、不新增对白、不再 scheduleSave', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();
    const fetchImpl = makeAiFetch({ thought: '（嗯）', content: '喂？' });
    expect((await generateCallGreeting('沐遇露', { fetchImpl })).applied).toBe(true);
    const second = await generateCallGreeting('沐遇露', { fetchImpl });
    expect(second).toMatchObject({ ok: true, applied: false });
    expect(phoneOf(card).dialogues).toHaveLength(1);
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('未配置外部 API → 固定提示，不发请求', async () => {
    phoneStore.state = connectedCard();
    const fetchImpl = makeAiFetch({ thought: '', content: '喂？' });
    const result = await generateCallGreeting('沐遇露', { fetchImpl });
    expect(result).toMatchObject({ ok: false, applied: false, error: CALL_NOT_CONFIGURED_ERROR });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(scheduleSave).not.toHaveBeenCalled();
  });

  it('HTTP 错误 / 坏 JSON → 透传可读错误，不动 state', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();

    const httpFail: ExternalAiFetch = vi.fn(async () => ({
      ok: false, status: 502, statusText: 'Bad Gateway', text: async () => 'boom',
    })) as unknown as ExternalAiFetch;
    const failed = await generateCallGreeting('沐遇露', { fetchImpl: httpFail });
    expect(failed.ok).toBe(false);
    expect(failed.error).toContain('502');

    const badJson: ExternalAiFetch = vi.fn(async () => ({
      ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: '不是 JSON' } }] }),
    })) as unknown as ExternalAiFetch;
    const bad = await generateCallGreeting('沐遇露', { fetchImpl: badJson });
    expect(bad.ok).toBe(false);
    expect(bad.error).toContain('无法解析');

    expect(phoneOf(card).dialogues).toHaveLength(0);
    expect(scheduleSave).not.toHaveBeenCalled();
  });

  it('state 未加载 →「手机尚未加载完成。」', async () => {
    phoneStore.state = null;
    const result = await generateCallGreeting('沐遇露', { fetchImpl: makeAiFetch({ thought: '', content: '喂' }) });
    expect(result).toEqual({ ok: false, applied: false, error: '手机尚未加载完成。' });
  });
});

describe('generateCallReply · 用户说话后的回复', () => {
  it('成功：prompt 带我方的话；对白入库为同一位联系人的一条新对白', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();
    const fetchImpl = makeAiFetch({ thought: '（路上堵车吧）', content: '还没到呢，快了。' });
    const result = await generateCallReply('沐遇露', '你到家了吗？', { fetchImpl });

    expect(result).toMatchObject({ ok: true, applied: true });
    const user = userMessageOf(bodyOf(fetchImpl));
    expect(user).toContain('正在与沐遇露进行语音通话，用户小明说：你到家了吗？');
    expect(user).toContain('请按照格式要求生成沐遇露的通话回复');

    const state = phoneOf(card);
    expect(state.dialogues).toHaveLength(1);
    expect(state.dialogues[0]!.name).toBe('沐遇露');
    expect(state.dialogues[0]!.content).toBe('还没到呢，快了。');
    expect(state.activeCall).not.toBeNull();
  });

  it('已有一句对白时追加第二条（对白按时间倒序、最新在前，共 2 条）', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();
    await generateCallGreeting('沐遇露', { fetchImpl: makeAiFetch({ thought: '', content: '喂？' }) });
    const second = await generateCallReply('沐遇露', '是我，小明', { fetchImpl: makeAiFetch({ thought: '（是小明！）', content: '小明？你怎么打来了' }) });
    expect(second).toMatchObject({ ok: true, applied: true });
    const state = phoneOf(card);
    expect(state.dialogues).toHaveLength(2);
    expect(state.dialogues[0]!.content).toBe('小明？你怎么打来了');
  });

  it('空 userText → 可读 error，不调 fetch', async () => {
    phoneStore.state = connectedCard();
    installApiConfig();
    const fetchImpl = makeAiFetch({ thought: '', content: '嗯' });
    const result = await generateCallReply('沐遇露', '   ', { fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('请先输入你想说的话');
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('call-dialogue · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  it('无上一句对白：system 提示词带当前时间基准，user 措辞保持旧契约', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();
    const fetchImpl = makeAiFetch({ thought: '', content: '喂？' });
    const result = await generateCallGreeting('沐遇露', { fetchImpl, now: FIXED_NOW });
    expect(result).toMatchObject({ ok: true, applied: true });
    const sys = systemMessageOf(bodyOf(fetchImpl));
    expect(sys).toContain('时间规则：没有上一句对白；以当前时间 2026-12-26 15:00 为基准，新对白发生在当前时间。');
    expect(userMessageOf(bodyOf(fetchImpl))).toContain('向沐遇露发起语音通话，按照格式要求生成语音通话内容');
  });

  it('已有上一句对白：system 提示词携带上一句时间并要求新对白晚于它', async () => {
    const card = connectedCard();
    const old = new Date(2026, 11, 26, 14, 0, 0).getTime();
    ((card.modules as UnknownRecord).phone as PhoneState).dialogues = [
      { id: 'old-dialogue', name: '沐遇露', thought: '', content: '上次通话', timestamp: old },
    ];
    phoneStore.state = card;
    installApiConfig();
    const fetchImpl = makeAiFetch({ thought: '', content: '喂？' });
    const result = await generateCallGreeting('沐遇露', { fetchImpl, now: FIXED_NOW });
    expect(result).toMatchObject({ ok: true, applied: true });
    const sys = systemMessageOf(bodyOf(fetchImpl));
    expect(sys).toContain('上一句对白时间是 2026-12-26 14:00');
    expect(sys).toContain('新对白必须发生在它之后（当前时间 2026-12-26 15:00）');
    const state = phoneOf(card);
    const latest = state.dialogues[0]!;
    expect(latest.content).toBe('喂？');
    expect(latest.timestamp).toBe(FIXED_NOW);
  });

  it('接听后回复：携带刚生成那一句的时间；新对白时间戳晚于上一句', async () => {
    const card = connectedCard();
    phoneStore.state = card;
    installApiConfig();
    await generateCallGreeting('沐遇露', { fetchImpl: makeAiFetch({ thought: '', content: '喂？' }), now: FIXED_NOW });
    const replyFetch = makeAiFetch({ thought: '（在呢）', content: '在呢。' });
    const later = FIXED_NOW + 60_000;
    const result = await generateCallReply('沐遇露', '在吗', { fetchImpl: replyFetch, now: later });
    expect(result).toMatchObject({ ok: true, applied: true });
    const sys = systemMessageOf(bodyOf(replyFetch));
    expect(sys).toContain('上一句对白时间是 2026-12-26 15:00');
    expect(sys).toContain('新对白必须发生在它之后（当前时间 2026-12-26 15:01）');
    const state = phoneOf(card);
    expect(state.dialogues).toHaveLength(2);
    expect(state.dialogues[0]!.content).toBe('在呢。');
    expect(state.dialogues[0]!.timestamp).toBeGreaterThan(state.dialogues[1]!.timestamp);
    // user 措辞仍然是旧版同款
    expect(userMessageOf(bodyOf(replyFetch))).toContain('正在与沐遇露进行语音通话，用户小明说：在吗');
  });
});

describe('attachCallDialogue · 与 AI ingest 的对白形状一致', () => {
  it('AI ingest 写入的同款对白 {name,thought,content} 可读回且 floor null', () => {
    const card = connectedCard();
    ingestPhoneCall(card, { name: '沐遇露', thought: '（嗯？）', content: '你好呀' }, {
      type: 'call', attrs: {}, chatId: '', floor: null, messageHash: '',
      blockHash: 'ingest-block-1', timestamp: 1_766_530_000_000,
    });
    const state = phoneOf(card);
    expect(state.dialogues[0]).toMatchObject({ name: '沐遇露', thought: '（嗯？）', content: '你好呀' });
    expect(state.dialogues[0]!.sourceRef!.floor).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// View 冒烟：通话界面输入框 + 发送按钮 + 固定提示 + 挂断不受影响
// ---------------------------------------------------------------------------

const ui = vi.hoisted(() => ({
  appState: null as unknown,
}));

let app: App | null = null;
let host: HTMLDivElement | null = null;

function q<T extends Element = HTMLElement>(root: ParentNode, hook: string): T | null {
  return root.querySelector<T>(`[data-sp-test="${hook}"]`);
}

async function flushAsync(rounds = 6): Promise<void> {
  for (let index = 0; index < rounds; index += 1) {
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  await nextTick();
}

/** 造一张已接通、且已有一条 AI 对白的卡：挂载时的自动问候会因「已有对白」跳过，
 *  测试就能专注走「输入框发送」链路，不被挂载时的 greeting 抢占 loading。 */
function seededCallCard(): CardState {
  const dialed = startPhoneCall(createInitialPhoneState(1000), callTarget(), Date.now() - 5000);
  const withCall = advancePhoneCall(dialed, Date.now());
  return makeCard({
    ...withCall,
    dialogues: [{
      id: 'd-seed', name: '沐遇露', thought: '（嗯？）',
      content: '喂？', timestamp: 1_766_530_000_000,
    }],
  } as Partial<PhoneState>);
}

describe('phone View · 通话 AI 对白接线', () => {
  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    storeState.appState = null;
  });

  async function mountCard(card: CardState): Promise<HTMLElement> {
    storeState.appState = card;
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(PhoneView);
    app.mount(host);
    await nextTick();
    await nextTick();
    return host;
  }

  it('接通后输入框 + 发送按钮存在；未配置 API 时输入框旁有固定提示且挂断可用', async () => {
    localStorage.clear();
    const root = await mountCard(connectedCard());
    const tip = q(root, 'phone-call-ai-config-tip');
    expect(tip).not.toBeNull();
    expect(tip!.textContent).toContain('未配置外部 API');
    // 未配置时隐藏输入框（提示固定在输入框位置），挂断仍可用
    expect(q(root, 'phone-call-ai-input')).toBeNull();
    q<HTMLButtonElement>(root, 'phone-call-hangup')!.click();
    await nextTick();
    const modules = (storeState.appState as CardState).modules as UnknownRecord;
    const phone = modules.phone as UnknownRecord;
    expect(phone.activeCall).toBeNull();
  });

  it('已配置：点击发送 → 对白出现在通话界面（AI 通话对白区），入库 dialogues', async () => {
    installApiConfig();
    const root = await mountCard(seededCallCard());
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"thought":"（惊喜）","content":"喂？小明！"}' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    try {
      const input = q<HTMLInputElement>(root, 'phone-call-ai-input');
      expect(input).not.toBeNull();
      input!.value = '是我，小明';
      input!.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      q<HTMLButtonElement>(root, 'phone-call-ai-send')!.click();
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }
    const card = storeState.appState as CardState;
    const state = phoneOf(card);
    expect(state.dialogues).toHaveLength(2);
    expect(state.dialogues[0]!.content).toBe('喂？小明！');
    // 新对白会从第一行开始逐行出现（首行延迟 0.5s）——轮询到首行出现再断言。
    let lines: HTMLElement | null = null;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
      await nextTick();
      lines = q(root, 'phone-call-lines');
      if (lines && lines.textContent!.includes('喂？小明！')) break;
    }
    expect(lines).not.toBeNull();
    expect(lines!.textContent).toContain('喂？小明！');
    expect(fetchSpy.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(vi.mocked(scheduleSave).mock.calls.length).toBeGreaterThanOrEqual(1);
  }, 20000);

  it('已配置但未输入就点发送 → 可读错误提示', async () => {
    installApiConfig();
    const root = await mountCard(seededCallCard());
    const fetchSpy = vi.fn(async () => ({
      ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: '{"thought":"","content":"喂" }' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    try {
      q<HTMLButtonElement>(root, 'phone-call-ai-send')!.click();
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }
    const error = q(root, 'phone-call-ai-error');
    expect(error).not.toBeNull();
    expect(error!.textContent).toContain('请先输入你想说的话');
  }, 20000);

  it('AI 失败：红色错误出现；挂断仍完成并写通话记录（不阻断挂断）', async () => {
    installApiConfig();
    const root = await mountCard(seededCallCard());
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: false, status: 500, statusText: 'Server Error', text: async () => 'boom',
    })) as unknown as typeof fetch;
    try {
      const input = q<HTMLInputElement>(root, 'phone-call-ai-input');
      input!.value = '在吗';
      input!.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      q<HTMLButtonElement>(root, 'phone-call-ai-send')!.click();
      await flushAsync();
      const error = q(root, 'phone-call-ai-error');
      expect(error).not.toBeNull();
      expect(error!.textContent).toContain('500');
    } finally {
      globalThis.fetch = originalFetch;
    }
    q<HTMLButtonElement>(root, 'phone-call-hangup')!.click();
    await nextTick();
    const card = storeState.appState as CardState;
    const state = phoneOf(card);
    expect(state.activeCall).toBeNull();
    expect(state.history).toHaveLength(1);
    expect(state.history[0]!.contactName).toBe('沐遇露');
  }, 20000);
});
