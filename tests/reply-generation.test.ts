/**
 * 聊天详情页「AI 回复」（reply-generation）测试：
 * - 私聊：有 / 无我方气泡的 prompt 措辞、JSON 契约响应入库（unread、无 source 字段、scheduleSave 一次）；
 * - 群聊：`群聊：群名\nHH:mm 发言人 正文` 组块、发言人白名单（未知跳过 / 全部未知报错 / sender 缺省兜底）；
 * - 坏 JSON / 未配置 / HTTP 错误的可读错误；
 * - ChatDetail 冒烟：按钮存在、点击后 notice 出现（mock 全局 fetch）。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

const hoisted = vi.hoisted(() => {
  const tavernListeners = new Map<string, Array<(...args: unknown[]) => void>>();
  return {
    tavernListeners,
    scheduleSaveMock: vi.fn(),
    onTavernEventMock: vi.fn((name: string, listener: (...args: unknown[]) => void) => {
      const list = tavernListeners.get(name) ?? [];
      list.push(listener);
      tavernListeners.set(name, list);
      return () => {
        const current = tavernListeners.get(name) ?? [];
        const index = current.indexOf(listener);
        if (index >= 0) current.splice(index, 1);
      };
    }),
    getContextMock: vi.fn(() => ({
      getWorldInfoPrompt: async () => ({ worldInfoString: '角色住在海边', worldInfoDepth: [{ entries: ['邻居是医生'] }] }),
      chatId: 'chat-reply-1',
      chat: [{ mes: '剧情正文，无手机内容', is_user: false }],
      eventSource: { on: () => {}, removeListener: () => {} },
      eventTypes: { GENERATION_ENDED: 'generation_ended' },
    })),
  };
});

vi.mock('../src/app/store', () => ({
  phoneStore: { state: null, character: null, ready: true, activeModule: null, activeConversation: null },
  scheduleSave: hoisted.scheduleSaveMock,
  saveNow: vi.fn(async () => true),
  stopStore: vi.fn(),
}));

vi.mock('../src/platform/tavern', () => ({
  onTavernEvent: hoisted.onTavernEventMock,
  getContext: hoisted.getContextMock,
  getActiveChatId: vi.fn(() => 'chat-reply-1'),
  getTavernEvents: vi.fn(() => ({ GENERATION_ENDED: 'generation_ended' })),
  getTavernEventSource: vi.fn(() => ({ on: () => {}, removeListener: () => {} })),
  isTavernAvailable: vi.fn(() => true),
  getActiveCharacter: vi.fn(() => null),
  TAVERN_EVENT_NAMES: { CHAT_CHANGED: 'chat_id_changed', GENERATION_ENDED: 'generation_ended' },
}));

import { phoneStore, scheduleSave } from '../src/app/store';
import { reactive } from 'vue';
import ChatDetail from '../src/modules/messages/ui/ChatDetail.vue';
import { generateChatReply } from '../src/modules/messages/reply-generation';
import { displaySettings } from '../src/app/display-settings';
import { parseChatBodyBlocks } from '../src/app/chat-body-format';
import {
  getConversationRecords,
  getLocalOutgoingBubbles,
  resetTransientMessages,
  type ConversationSummary,
  type LocalOutgoingBubble,
  type StoredMessage,
} from '../src/modules/messages/service';
import type { ExternalAiFetch } from '../src/platform/external-ai';
import type { CardState } from '../src/core/card-state';

type UnknownRecord = Record<string, unknown>;

interface ContactSeed {
  name: string;
  nickname: string;
  roleCode: number;
  onlineStyle?: string;
}

interface GroupSeed {
  name: string;
  mainMembers?: string[] | string;
  otherMembers?: string[] | string;
  description?: string;
}

function makeState(options: { contacts?: ContactSeed[]; groups?: GroupSeed[] } = {}): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u', name: '{{user}}', nickname: '深', avatar: '', roleCode: 0 },
      contacts: (options.contacts ?? []).map(contact => ({
        id: `contact-${contact.nickname}`,
        name: contact.name,
        nickname: contact.nickname,
        avatar: '',
        roleCode: contact.roleCode,
        ...(contact.onlineStyle ? { onlineStyle: contact.onlineStyle } : {}),
        chatBg: '',
        dynamicBg: '',
      })),
      groups: (options.groups ?? []).map((group, index) => ({
        id: `group-${index}`,
        name: group.name,
        avatar: '',
        ...(group.mainMembers !== undefined ? { mainMembers: group.mainMembers } : {}),
        ...(group.otherMembers !== undefined ? { otherMembers: group.otherMembers } : {}),
        ...(group.description ? { description: group.description } : {}),
      })),
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { messages: { records: [] as StoredMessage[] } },
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function recordsOf(state: CardState): StoredMessage[] {
  const modules = state.modules as UnknownRecord;
  const messages = modules.messages as UnknownRecord;
  return messages.records as StoredMessage[];
}

let records: StoredMessage[];

function seedRecord(overrides: Partial<StoredMessage>): void {
  records.push({
    id: '000125090502100001',
    kind: 'private',
    conversationName: '奈奈',
    sender: '奈奈',
    text: '刚才那家店关了',
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    dateTime: '2025-09-05 02:10:00',
    time: '02:10',
    floor: 1,
    roleCode: 1,
    messageType: 'text',
    media: null,
    ...overrides,
  } as StoredMessage);
}

function pushBubble(input: { kind: 'private' | 'group'; conversationName: string; text: string; createdAt: number; status?: LocalOutgoingBubble['status'] }): void {
  bubblesList.push({
    id: `bubble-${bubblesList.length + 1}`,
    kind: input.kind,
    conversationName: input.conversationName,
    text: input.text,
    createdAt: input.createdAt,
    status: input.status ?? 'pending',
  });
}

// service 里 localOutgoingBubbles 是模块级 reactive 数组；直接 import 它来造气泡。
import { localOutgoingBubbles as bubblesList } from '../src/modules/messages/service';

/** 外部 AI 配置写进旧 localStorage 键（external-ai 直接读）。 */
function installApiConfig(view: string): void {
  localStorage.setItem('phone_api_config', JSON.stringify({
    enableSecondApi: false,
    primary: { url: 'https://api.example.test', key: 'sk-test', model: 'demo-model', apiFormat: 'openai', temperature: 1, streaming: false },
    secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
    viewApiMap: { [view]: 'primary' },
  }));
}

function makeAiFetch(payload: unknown): ExternalAiFetch {
  const text = '```json\n' + JSON.stringify(payload) + '\n```';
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

function contentOf(body: string, role: 'system' | 'user'): string {
  const parsed = JSON.parse(body) as { messages: Array<{ role: string; content: string }> };
  return parsed.messages.filter(item => item.role === role).map(item => item.content).join('\n---\n');
}

beforeEach(() => {
  localStorage.clear();
  hoisted.tavernListeners.clear();
  hoisted.scheduleSaveMock.mockClear();
  hoisted.getContextMock.mockClear();
  resetTransientMessages();
});

afterEach(() => {
  resetTransientMessages();
  phoneStore.state = null;
});

describe('generateChatReply · 私聊', () => {
  it('有我方气泡：prompt 含「（我方）发送」与气泡文本；响应入库 + unread + 无 source 字段 + scheduleSave 一次', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01, onlineStyle: '语气软软的' }] });
    phoneStore.state = state;
    records = recordsOf(state);
    seedRecord({});
    pushBubble({ kind: 'private', conversationName: '奈奈', text: '我去接你', createdAt: new Date('2025-09-05T02:20:00').getTime() });

    installApiConfig('privateChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '嗯', time: '02:30' }] });
    const result = await generateChatReply('private', '奈奈', { fetchImpl, now: new Date('2025-09-05T02:25:00').getTime() });

    expect(result).toMatchObject({ ok: true, added: 1 });
    const user = contentOf(bodyOf(fetchImpl), 'user');
    expect(user).toContain('和奈奈的私聊');
    // V0.2：插入提示词里的每条消息都带时间。
    expect(user).toContain('（我方）发送：\n02:20 我去接你');
    expect(user).toContain('请按照格式要求生成回复内容');
    expect(user).toContain('02:10 奈奈: 刚才那家店关了'); // 最近对话上下文（每条带时间）
    expect(user).toContain('现在时间 02:25');
    expect(user).toContain('最后一条消息时间是 02:10');
    expect(user).toContain('"messages"');
    const system = contentOf(bodyOf(fetchImpl), 'system');
    expect(system).toContain('剧情正文，无手机内容');
    expect(system).toContain('角色住在海边');
    expect(system).toContain('邻居是医生');
    expect(system).toContain('角色设定（奈奈）');
    expect(system).toContain('语气软软的');
    expect(system).toContain('贴合人设与剧情');

    const stored = getConversationRecords('private', '奈奈');
    expect(stored).toHaveLength(2);
    const added = stored[1]!;
    expect(added).toMatchObject({ kind: 'private', conversationName: '奈奈', sender: '奈奈', text: '嗯', unread: true });
    expect('sourceChatId' in added).toBe(false);
    expect('sourceFloor' in added).toBe(false);
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('没有我方气泡：prompt 写「我方没有回复，让对方继续发送消息」', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01 }] });
    phoneStore.state = state;
    records = recordsOf(state);

    installApiConfig('privateChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '在忙什么', time: '9:5' }] });
    const result = await generateChatReply('private', '奈奈', { fetchImpl, now: new Date('2025-09-05T09:00:00').getTime() });

    expect(result).toMatchObject({ ok: true, added: 1 });
    const user = contentOf(bodyOf(fetchImpl), 'user');
    expect(user).toContain('我方没有回复，让对方继续发送消息');
    expect(user).not.toContain('（我方）发送：');
    // 9:5 规范成 09:05
    const stored = getConversationRecords('private', '奈奈');
    expect(stored[0]!.time).toBe('09:00');
  });

  it('AI 返回坏 JSON → 固定可读错误，不写状态、不保存', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01 }] });
    phoneStore.state = state;
    records = recordsOf(state);
    installApiConfig('privateChat');
    const fetchImpl: ExternalAiFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify({ choices: [{ message: { content: '这不是 JSON，只是聊天。' } }] }),
    })) as unknown as ExternalAiFetch;
    const result = await generateChatReply('private', '奈奈', { fetchImpl });
    expect(result).toMatchObject({
      ok: false,
      added: 0,
      error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。',
    });
    expect(getConversationRecords('private', '奈奈')).toHaveLength(0);
    expect(scheduleSave).not.toHaveBeenCalled();
  });

  it('未配置外部 API → 固定提示，不发请求', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01 }] });
    phoneStore.state = state;
    records = recordsOf(state);
    const fetchImpl = makeAiFetch({ messages: [] });
    const result = await generateChatReply('private', '奈奈', { fetchImpl });
    expect(result).toMatchObject({ ok: false, added: 0, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('HTTP 错误 → 透传可读错误', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01 }] });
    phoneStore.state = state;
    records = recordsOf(state);
    installApiConfig('privateChat');
    const fetchImpl: ExternalAiFetch = vi.fn(async () => ({
      ok: false,
      status: 500,
      statusText: 'Server Error',
      text: async () => 'boom',
    })) as unknown as ExternalAiFetch;
    const result = await generateChatReply('private', '奈奈', { fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('500');
  });

  it('state 未加载 →「手机尚未加载完成。」', async () => {
    phoneStore.state = null;
    const result = await generateChatReply('private', '奈奈', { fetchImpl: makeAiFetch({ messages: [] }) });
    expect(result).toEqual({ ok: false, added: 0, error: '手机尚未加载完成。' });
  });
});

describe('generateChatReply · 群聊', () => {
  function groupState(): CardState {
    return makeState({
      groups: [{ name: '高二(3)班', mainMembers: ['张鹏', '月月'], otherMembers: '其他同学', description: '班级群' }],
    });
  }

  it('响应带 sender：组块「群聊：群名\\nHH:mm 发言人 正文」，入库发言人为该成员', async () => {
    const state = groupState();
    phoneStore.state = state;
    records = recordsOf(state);
    installApiConfig('groupChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '好', sender: '张鹏', time: '02:30' }] });
    const result = await generateChatReply('group', '高二(3)班', { fetchImpl, now: new Date('2025-09-05T02:25:00').getTime() });

    expect(result).toMatchObject({ ok: true, added: 1 });
    const user = contentOf(bodyOf(fetchImpl), 'user');
    expect(user).toContain('群聊"高二(3)班"中');
    expect(user).toContain('我方没有发言，让群成员继续聊天');
    expect(user).toContain('请按照格式要求生成群聊消息');
    expect(user).toContain('群成员（发言人只能从这里选）：张鹏、月月');
    expect(user).toContain('其他成员：其他同学');
    const system = contentOf(bodyOf(fetchImpl), 'system');
    expect(system).toContain('群聊设定（高二(3)班）');
    expect(system).toContain('班级群');
    const stored = getConversationRecords('group', '高二(3)班');
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ kind: 'group', conversationName: '高二(3)班', sender: '张鹏', text: '好', unread: true });
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('未知发言人跳过：名单成员的消息入库，路人的跳过', async () => {
    const state = groupState();
    phoneStore.state = state;
    records = recordsOf(state);
    installApiConfig('groupChat');
    const fetchImpl = makeAiFetch({
      messages: [
        { t: 'text', c: '你们好吵', sender: '路人甲', time: '02:31' },
        { t: 'text', c: '快睡吧', sender: '月月', time: '02:32' },
      ],
    });
    const result = await generateChatReply('group', '高二(3)班', { fetchImpl });
    expect(result).toMatchObject({ ok: true, added: 1 });
    const stored = getConversationRecords('group', '高二(3)班');
    expect(stored.map(record => record.sender)).toEqual(['月月']);
  });

  it('全部发言人未知 → 报错「AI 返回的发言人不在群成员里」', async () => {
    const state = groupState();
    phoneStore.state = state;
    records = recordsOf(state);
    installApiConfig('groupChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '嗨', sender: '路人甲', time: '02:31' }] });
    const result = await generateChatReply('group', '高二(3)班', { fetchImpl });
    expect(result).toMatchObject({ ok: false, added: 0, error: 'AI 返回的发言人不在群成员里。' });
    expect(getConversationRecords('group', '高二(3)班')).toHaveLength(0);
  });

  it('sender 缺省时用群主第一个 mainMember；自由文本 mainMembers 不做白名单校验', async () => {
    const state = makeState({
      groups: [
        { name: '群A', mainMembers: ['张鹏', '月月'] },
        { name: '群B', mainMembers: '3班的其他老师和同学' },
      ],
    });
    phoneStore.state = state;
    records = recordsOf(state);
    installApiConfig('groupChat');

    const fetchA = makeAiFetch({ messages: [{ t: 'text', c: '来了', time: '02:31' }] });
    const resultA = await generateChatReply('group', '群A', { fetchImpl: fetchA });
    expect(resultA).toMatchObject({ ok: true, added: 1 });
    expect(getConversationRecords('group', '群A')[0]!.sender).toBe('张鹏');

    const fetchB = makeAiFetch({ messages: [{ t: 'text', c: '明白了', sender: '王老师', time: '02:32' }] });
    const resultB = await generateChatReply('group', '群B', { fetchImpl: fetchB });
    expect(resultB).toMatchObject({ ok: true, added: 1 });
    expect(getConversationRecords('group', '群B')[0]!.sender).toBe('王老师');
  });

  it('已入库消息里出现过的发言人也算白名单成员', async () => {
    const state = groupState();
    phoneStore.state = state;
    records = recordsOf(state);
    seedRecord({ kind: 'group', conversationName: '高二(3)班', sender: '王老师', text: '同学们好', time: '02:00', dateTime: '2025-09-05 02:00:00' });
    installApiConfig('groupChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '大家好', sender: '王老师', time: '02:31' }] });
    const result = await generateChatReply('group', '高二(3)班', { fetchImpl });
    expect(result).toMatchObject({ ok: true, added: 1 });
    expect(getConversationRecords('group', '高二(3)班')[1]!.sender).toBe('王老师');
  });
});

// ---------------------------------------------------------------------------
// ChatDetail 冒烟：按钮存在、点击后 notice 出现（mock 全局 fetch）
// ---------------------------------------------------------------------------

const ui = vi.hoisted(() => ({
  records: [] as StoredMessage[],
  contacts: [] as Array<Record<string, unknown>>,
  groups: [] as Array<Record<string, unknown>>,
  /** 真实 phoneStore.state 是 reactive 的；mock 也要 reactive，ChatDetail 的 computed 才能追踪入库。 */
  reactiveState: null as unknown,
}));

function uiState(): CardState {
  if (ui.reactiveState === null) {
    ui.reactiveState = reactive({
      schemaVersion: 1,
      profile: {
        user: { id: 'u', name: '林深', nickname: '深', avatar: '', roleCode: 0 },
        contacts: ui.contacts,
        groups: ui.groups,
      },
      assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
      modules: { messages: { records: ui.records } },
      settings: { enabledModules: {} },
      updatedAt: 0,
    });
  }
  return ui.reactiveState as CardState;
}

function privateConversation(): ConversationSummary {
  return {
    key: 'private:奈奈',
    kind: 'private',
    name: '奈奈',
    title: '奈奈',
    avatar: '',
    latest: null,
    messageCount: 0,
    unregistered: false,
  } as unknown as ConversationSummary;
}

function groupConversation(name: string): ConversationSummary {
  return {
    key: `group:${name}`,
    kind: 'group',
    name,
    title: name,
    avatar: '',
    latest: null,
    messageCount: 0,
    unregistered: false,
  } as unknown as ConversationSummary;
}

async function mountChat(conversation: ConversationSummary): Promise<{ root: HTMLElement; app: App }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(ChatDetail, { conversation });
  app.mount(host);
  await nextTick();
  await nextTick();
  return { root: host, app };
}

function q(root: ParentNode, hook: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
}

async function flushMicrotasks(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 0));
  await nextTick();
}

describe('ChatDetail · AI 回复按钮', () => {
  beforeEach(() => {
    ui.records.length = 0;
    ui.contacts.length = 0;
    ui.groups.length = 0;
    localStorage.setItem('phone_api_config', JSON.stringify({
      enableSecondApi: false,
      primary: { url: 'https://api.example.test', key: 'sk-test', model: 'demo-model', apiFormat: 'openai', temperature: 1, streaming: false },
      secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
      viewApiMap: {},
    }));
  });

  it('按钮存在；点击成功后出现绿色 notice、消息列表出现新消息', async () => {
    const state = uiState();
    phoneStore.state = state;
    ui.contacts.push({ id: 'c1', name: '沐遇露', nickname: '奈奈', avatar: '', roleCode: 1, chatBg: '', dynamicBg: '' });
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify({ choices: [{ message: { content: '```json\n{"messages":[{"t":"text","c":"嗯","time":"02:30"}]}\n```' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { root, app } = await mountChat(privateConversation());
    try {
      const button = q(root, 'chat-ai-reply');
      expect(button).not.toBeNull();
      button!.click();
      await flushMicrotasks();
      const notice = q(root, 'chat-ai-reply-notice');
      expect(notice?.textContent).toContain('已生成 1 条回复');
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(root.querySelectorAll('[data-sp-test="message"]')).toHaveLength(1);
      expect(root.querySelector('[data-sp-test="message"]')?.getAttribute('data-sender')).toBe('奈奈');
      // 生成入库本身只 save 一次（generateChatReply 的逻辑测试断言）；UI 里新消息
      // 未读被自动已读（markConversationRead）还会再 save 一次，所以这里 ≥1。
      expect(vi.mocked(scheduleSave).mock.calls.length).toBeGreaterThanOrEqual(1);
    } finally {
      globalThis.fetch = originalFetch;
      app.unmount();
      document.querySelectorAll('[data-sp-test="chat"]').forEach(node => node.remove());
    }
  });

  it('群聊不可发言（不在重要成员里）按钮仍显示且能生成群消息', async () => {
    const state = uiState();
    phoneStore.state = state;
    ui.groups.push({ id: 'g1', name: '摄影社', avatar: '', mainMembers: ['张鹏'], otherMembers: '' });
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"messages":[{"t":"text","c":"收到","sender":"张鹏","time":"02:31"}]}' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { root, app } = await mountChat(groupConversation('摄影社'));
    try {
      expect(q(root, 'message-send')).toBeNull(); // 不可发言：发送按钮隐藏
      const button = q(root, 'chat-ai-reply');
      expect(button).not.toBeNull(); // 但 AI 回复按钮仍在
      button!.click();
      await flushMicrotasks();
      expect(q(root, 'chat-ai-reply-notice')?.textContent).toContain('已生成 1 条回复');
      const messages = root.querySelectorAll<HTMLElement>('[data-sp-test="message"]');
      expect(messages).toHaveLength(1);
      expect(messages[0]!.getAttribute('data-sender')).toBe('张鹏');
    } finally {
      globalThis.fetch = originalFetch;
      app.unmount();
      document.querySelectorAll('[data-sp-test="chat"]').forEach(node => node.remove());
    }
  });

  it('未配置外部 API：点击后出现红色 notice，不发请求', async () => {
    const state = uiState();
    phoneStore.state = state;
    ui.contacts.push({ id: 'c1', name: '沐遇露', nickname: '奈奈', avatar: '', roleCode: 1, chatBg: '', dynamicBg: '' });
    localStorage.clear();
    const fetchSpy = vi.fn();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { root, app } = await mountChat(privateConversation());
    try {
      q(root, 'chat-ai-reply')!.click();
      await flushMicrotasks();
      const notice = q(root, 'chat-ai-reply-notice');
      expect(notice?.textContent).toContain('未配置外部 API');
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      globalThis.fetch = originalFetch;
      app.unmount();
      document.querySelectorAll('[data-sp-test="chat"]').forEach(node => node.remove());
    }
  });
});

describe('ChatDetail · 1.2.0 发消息后自动回复', () => {
  beforeEach(() => {
    // 上一个测试的 ingest 会替换 state.modules.messages.records 数组；重置缓存的 reactive state，
    // 让每个用例从干净的 records（ui.records）开始。
    ui.reactiveState = null;
    ui.records.length = 0;
    ui.contacts.length = 0;
    ui.groups.length = 0;
    localStorage.clear();
    localStorage.setItem('phone_api_config', JSON.stringify({
      enableSecondApi: false,
      primary: { url: 'https://api.example.test', key: 'sk-test', model: 'demo-model', apiFormat: 'openai', temperature: 1, streaming: false },
      secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
      viewApiMap: {},
    }));
  });

  afterEach(() => {
    document.querySelectorAll('#send_textarea').forEach(node => node.remove());
    document.querySelectorAll('[data-sp-test="chat"]').forEach(node => node.remove());
  });

  /** 给 ChatDetail 的发送逻辑准备一个酒馆输入栏（sendPhoneMessage 会往里写预发送编号）。 */
  function ensureSendTextarea(): HTMLTextAreaElement {
    let textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea');
    if (!textarea) {
      textarea = document.createElement('textarea');
      textarea.id = 'send_textarea';
      document.body.append(textarea);
    }
    return textarea;
  }

  async function typeAndSend(root: HTMLElement, text: string): Promise<void> {
    const input = q(root, 'message-input') as HTMLTextAreaElement;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    if (setter) setter.call(input, text);
    else input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    q(root, 'message-send')!.click();
    await nextTick();
  }

  it('旧开关开启时仍只预发送，手动回复后按发送先后显示', async () => {
    const state = uiState();
    (state.settings as Record<string, unknown>).chatReplyOnSend = true;
    phoneStore.state = state;
    ui.contacts.push({ id: 'c1', name: '沐遇露', nickname: '奈奈', avatar: '', roleCode: 1, chatBg: '', dynamicBg: '' });
    ensureSendTextarea();
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"messages":[{"t":"text","c":"收到啦","time":"02:30"}]}' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { root, app } = await mountChat(privateConversation());
    try {
      await typeAndSend(root, '在吗？');
      await typeAndSend(root, '第二条');
      await new Promise(resolve => setTimeout(resolve, 1200));
      await nextTick();
      expect(fetchSpy).not.toHaveBeenCalled();
      const draft = document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
      expect(draft.value).toMatch(/\(message:[0-9A-F]{24}\)/);
      draft.value += '保留草稿';
      q(root, 'chat-ai-reply')!.click();
      await flushMicrotasks();
      expect(draft.value.trim()).toBe('保留草稿');
      const text = root.textContent ?? '';
      expect(text.indexOf('在吗？')).toBeGreaterThanOrEqual(0);
      expect(text.indexOf('第二条')).toBeGreaterThan(text.indexOf('在吗？'));
      expect(text.indexOf('收到啦')).toBeGreaterThan(text.indexOf('第二条'));
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const records = getConversationRecords('private', '奈奈');
      expect(records.some(record => record.text === '收到啦')).toBe(true);
    } finally {
      globalThis.fetch = originalFetch;
      app.unmount();
    }
  });

  it('关闭「发消息后自动回复」开关后不发请求；手动按钮仍可生成', async () => {
    const state = uiState();
    (state.settings as unknown as Record<string, unknown>).chatReplyOnSend = false;
    phoneStore.state = state;
    ui.contacts.push({ id: 'c1', name: '沐遇露', nickname: '奈奈', avatar: '', roleCode: 1, chatBg: '', dynamicBg: '' });
    ensureSendTextarea();
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"messages":[{"t":"text","c":"手动回复","time":"02:30"}]}' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { root, app } = await mountChat(privateConversation());
    try {
      await typeAndSend(root, '在吗？');
      await new Promise(resolve => setTimeout(resolve, 1100));
      expect(fetchSpy).not.toHaveBeenCalled();
      q(root, 'chat-ai-reply')!.click();
      await flushMicrotasks();
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(q(root, 'chat-ai-reply-notice')?.textContent).toContain('已生成 1 条回复');
    } finally {
      globalThis.fetch = originalFetch;
      app.unmount();
    }
  });
});

describe('generateChatReply · V0.2 §6 尾部追加直接写带编号的 phone_message 块', () => {
  function setChat(messages: Array<Record<string, unknown>>): void {
    hoisted.getContextMock.mockReturnValue({
      chatId: 'chat-reply-1',
      chat: messages,
      eventSource: { on: () => {}, removeListener: () => {} },
      eventTypes: { GENERATION_ENDED: 'generation_ended' },
    } as any);
  }

  afterEach(() => {
    displaySettings.chatAppendToLastMessage = false;
  });

  it('开启：最后一楼末尾直接追加带 20 位编号的 phone_message 块；编号=总账编号、来源楼层回填、无尾包装', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01 }] });
    phoneStore.state = state;
    records = recordsOf(state);
    seedRecord({});
    const chat: Array<Record<string, unknown>> = [{ mes: '上一楼剧情正文。', is_system: false }];
    setChat(chat);
    displaySettings.chatAppendToLastMessage = true;
    installApiConfig('privateChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '嗯', time: '02:30' }, { t: 'text', c: '那我在楼下等你', time: '02:31' }] });
    const result = await generateChatReply('private', '奈奈', { fetchImpl, now: new Date('2025-09-05T02:25:00').getTime() });

    expect(result).toMatchObject({ ok: true, added: 2, appended: true });
    const mes = chat[0]!.mes as string;
    expect(mes.startsWith('上一楼剧情正文。\n\n<phone_message>')).toBe(true);
    expect(mes).not.toContain('abphone_tail');
    expect(mes).not.toContain('chat_history');
    const blocks = parseChatBodyBlocks(mes);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.kind).toBe('phone_message');
    const phoneChat = blocks[0]!.phoneChat!;
    expect(phoneChat.kind).toBe('private');
    expect(phoneChat.chatCode).toBe('0001');
    expect(phoneChat.rows).toHaveLength(2);
    expect(phoneChat.rows.map(row => row.text)).toEqual(['嗯', '那我在楼下等你']);
    // 联系人发言不能被当成「我」：seq 不是 00、me=false。
    expect(phoneChat.rows.map(row => row.seq)).toEqual(['01', '01']);
    expect(phoneChat.rows.every(row => row.me === false)).toBe(true);

    const added = getConversationRecords('private', '奈奈').filter(record => record.v20 === true);
    expect(added).toHaveLength(2);
    // 正文行首编号 = 总账记录编号（后续回扫以正文编号为准，不再重算）。
    expect(phoneChat.rows.map(row => row.id)).toEqual(added.map(record => record.id));
    expect(added.map(record => record.seq)).toEqual(['01', '01']);
    expect(added.map(record => record.roleCode)).toEqual([1, 1]);
    for (const record of added) {
      expect(record.sourceChatId).toBe('chat-reply-1');
      expect(record.sourceFloor).toBe(1);
      expect(record.tailAppended).toBe(true);
      expect(record.fixedFromText).toBe(true);
    }
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('群聊：追加块是群聊头行 + 发言人序号；同样带编号、无尾包装', async () => {
    const state = makeState({
      contacts: [
        { name: '张鹏', nickname: '张鹏', roleCode: 0x02 },
        { name: '沐遇露', nickname: '奈奈', roleCode: 0x01 },
      ],
      groups: [{ name: '摄影社', mainMembers: ['张鹏', '奈奈'] }],
    });
    (state.modules as UnknownRecord).chats = { entries: {} };
    phoneStore.state = state;
    records = recordsOf(state);
    const chat: Array<Record<string, unknown>> = [{ mes: '社团活动正文。', is_system: false }];
    setChat(chat);
    displaySettings.chatAppendToLastMessage = true;
    installApiConfig('groupChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '今晚拍夜景吗？', sender: '张鹏', time: '02:30' }, { t: 'text', c: '好啊', sender: '奈奈', time: '02:31' }] });
    const result = await generateChatReply('group', '摄影社', { fetchImpl, now: new Date('2025-09-05T02:25:00').getTime() });
    expect(result).toMatchObject({ ok: true, added: 2, appended: true });
    const mes = chat[0]!.mes as string;
    expect(mes).toContain('</phone_message>');
    const blocks = parseChatBodyBlocks(mes);
    expect(blocks).toHaveLength(1);
    const phoneChat = blocks[0]!.phoneChat!;
    expect(phoneChat.kind).toBe('group');
    expect(phoneChat.rows.map(row => row.seq)).toEqual(['02', '01']);
    expect(phoneChat.rows.map(row => row.me)).toEqual([false, false]);
    const added = getConversationRecords('group', '摄影社');
    expect(added).toHaveLength(2);
    expect(added.map(record => record.seq)).toEqual(['02', '01']);
    expect(phoneChat.rows.map(row => row.id)).toEqual(added.map(record => record.id));
  });

  it('未开启：最后一楼正文保持原样，不追加也不改楼层', async () => {
    const state = makeState({ contacts: [{ name: '沐遇露', nickname: '奈奈', roleCode: 0x01 }] });
    phoneStore.state = state;
    records = recordsOf(state);
    const chat: Array<Record<string, unknown>> = [{ mes: '上一楼剧情正文。', is_system: false }];
    setChat(chat);
    installApiConfig('privateChat');
    const fetchImpl = makeAiFetch({ messages: [{ t: 'text', c: '嗯', time: '02:30' }] });
    const result = await generateChatReply('private', '奈奈', { fetchImpl, now: new Date('2025-09-05T02:25:00').getTime() });
    expect(result).toMatchObject({ ok: true, added: 1 });
    expect(result.appended).toBeUndefined();
    expect(chat[0]!.mes).toBe('上一楼剧情正文。');
    const added = getConversationRecords('private', '奈奈');
    expect(added).toHaveLength(1);
    expect(added[0]!.seq).toBe('01');
    expect(added[0]!.tailAppended).toBeUndefined();
    expect('sourceFloor' in added[0]!).toBe(false);
  });
});

it('中止会取消网络请求，即使模型迟到返回也不入库', async () => {
  const state = makeState({contacts:[{ name:'沐遇露',nickname:'奈奈',roleCode:1 }]});
  phoneStore.state = state;
  records = recordsOf(state);
  installApiConfig('privateChat');
  const request = new AbortController();
  let aborted = false;
  const mock = makeAiFetch({messages:[{t:'text',c:'迟到的消息',time:'10:00'}]});
  const result = await generateChatReply('private','奈奈',{signal:request.signal, fetchImpl:async (url,init)=>{
    request.abort();
    aborted = !!init?.signal?.aborted;
    return mock(url,init);
  }});
  expect(aborted).toBe(true);
  expect(result.added).toBe(0);
  expect(getConversationRecords('private','奈奈')).toHaveLength(0);
});
