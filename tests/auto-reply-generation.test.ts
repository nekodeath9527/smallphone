/**
 * 自动回复（手机内部生成消息）测试：mock 外部 fetch / store / tavern，
 * 断言消息入库（无 source 字段、unread）、dynamic / live ingest 生效、
 * 未配置 / 坏 JSON / disabled 的前置分支与 GENERATION_ENDED 延迟触发。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// ---- vi.hoisted：mock 工厂里要用的状态必须在提升阶段创建 ----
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
      chatId: 'chat-auto-1',
      chat: [{ mes: '剧情正文，无手机内容', is_user: false }],
      eventSource: { on: () => {}, removeListener: () => {} },
      eventTypes: { GENERATION_ENDED: 'generation_ended' },
    })),
  };
});

// ---- 模块 mock（必须在 import 被测模块之前）----
vi.mock('../src/app/store', () => ({
  phoneStore: { state: null, character: null, ready: true, activeModule: null, activeConversation: null },
  scheduleSave: hoisted.scheduleSaveMock,
  saveNow: vi.fn(async () => true),
  stopStore: vi.fn(),
}));

vi.mock('../src/platform/tavern', () => ({
  onTavernEvent: hoisted.onTavernEventMock,
  getContext: hoisted.getContextMock,
  getActiveChatId: vi.fn(() => 'chat-auto-1'),
  getTavernEvents: vi.fn(() => ({ GENERATION_ENDED: 'generation_ended' })),
  getTavernEventSource: vi.fn(() => ({ on: () => {}, removeListener: () => {} })),
  isTavernAvailable: vi.fn(() => true),
  getActiveCharacter: vi.fn(() => null),
  TAVERN_EVENT_NAMES: { CHAT_CHANGED: 'chat_id_changed', GENERATION_ENDED: 'generation_ended' },
}));

import { phoneStore, scheduleSave } from '../src/app/store';
import {
  installAutoReplyGeneration,
  parseAutoReplyPayload,
  resetAutoReplyRunMemory,
  runAutoReplyGeneration,
  uninstallAutoReplyGeneration,
} from '../src/app/auto-reply';
import { ingestAutoReplyMessages } from '../src/modules/messages/service';
import type { ExternalAiFetch } from '../src/platform/external-ai';
import type { CardState } from '../src/core/card-state';
import type { StoredMessage } from '../src/modules/messages/service';

type UnknownRecord = Record<string, unknown>;

interface ContactSeed {
  name: string;
  nickname: string;
  roleCode: number;
  onlineStyle?: string;
}

function makeState(options: { contacts?: ContactSeed[]; groups?: string[]; enabledApps?: UnknownRecord } = {}): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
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
      groups: (options.groups ?? []).map((name, index) => ({
        id: `group-${index}`,
        name,
        avatar: '',
        mainMembers: [],
        otherMembers: [],
      })),
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { messages: { records: [] as StoredMessage[] } },
    settings: {
      enabledModules: {},
      autoReply: {
        enabledApps: {
          private_chat: false,
          group_chat: false,
          dynamic: false,
          live_list: false,
          ...(options.enabledApps ?? {}),
        },
        insertApps: { msg: true, add: true, dyn: true, apps: true },
      },
    },
    updatedAt: 0,
  } as unknown as CardState;
}

/** 外部 AI 配置写进旧 localStorage 键（external-ai 直接读）。 */
function installApiConfig(storage: Storage, view: string = 'privateChat'): void {
  storage.setItem('phone_api_config', JSON.stringify({
    enableSecondApi: false,
    primary: { url: 'https://api.example.test', key: 'sk-test', model: 'demo-model', apiFormat: 'openai', temperature: 1, streaming: false },
    secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
    viewApiMap: { [view]: 'primary' },
  }));
}

function makeAiFetch(payload: unknown, options: { wrap?: boolean } = {}): ExternalAiFetch {
  const text = options.wrap === false
    ? String(payload)
    : '```json\n' + JSON.stringify(payload) + '\n```';
  return vi.fn(async () => ({
    ok: true,
    status: 200,
    statusText: 'OK',
    text: async () => JSON.stringify({ choices: [{ message: { content: text } }] }),
  })) as unknown as ExternalAiFetch;
}

function recordsOf(state: CardState): StoredMessage[] {
  const modules = state.modules as UnknownRecord;
  const messages = modules.messages as UnknownRecord;
  return messages.records as StoredMessage[];
}

const ALL_APPS = { private_chat: true, group_chat: true, dynamic: true, live_list: true };

beforeEach(() => {
  localStorage.clear();
  hoisted.tavernListeners.clear();
  hoisted.scheduleSaveMock.mockClear();
  hoisted.getContextMock.mockClear();
  hoisted.getContextMock.mockImplementation(() => ({
    chatId: 'chat-auto-1',
    chat: [{ mes: '剧情正文，无手机内容', is_user: false }],
    eventSource: { on: () => {}, removeListener: () => {} },
    eventTypes: { GENERATION_ENDED: 'generation_ended' },
  }));
  resetAutoReplyRunMemory();
  uninstallAutoReplyGeneration();
});

afterEach(() => {
  uninstallAutoReplyGeneration();
  phoneStore.state = null;
  vi.useRealTimers();
});

describe('runAutoReplyGeneration', () => {
  it('state 缺失时返回 no-state', async () => {
    phoneStore.state = null;
    const result = await runAutoReplyGeneration({ fetchImpl: makeAiFetch({ messages: [] }) });
    expect(result).toMatchObject({ ran: false, reason: 'no-state', addedMessages: 0 });
  });

  it('全部开关关闭时返回 disabled，不调外部 AI', async () => {
    phoneStore.state = makeState();
    const fetchImpl = makeAiFetch({ messages: [] });
    const result = await runAutoReplyGeneration({ fetchImpl });
    expect(result).toMatchObject({ ran: false, reason: 'disabled' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('未配置外部 API 时返回 not-configured，不调 fetch', async () => {
    phoneStore.state = makeState({ enabledApps: ALL_APPS });
    const fetchImpl = makeAiFetch({ messages: [] });
    const result = await runAutoReplyGeneration({ fetchImpl });
    expect(result).toMatchObject({ ran: false, reason: 'not-configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('生成私聊+群聊消息入库：无 source 字段、unread=true、编号去重排序、scheduleSave 一次', async () => {
    phoneStore.state = makeState({
      contacts: [{ name: '沐遇露', nickname: '露露', roleCode: 0x01, onlineStyle: '语气软软的' }],
      groups: ['高二(3)班'],
      enabledApps: ALL_APPS,
    });
    installApiConfig(localStorage);
    const fetchImpl = makeAiFetch({
      messages: [
        { app: 'private_chat', conversation: '露露', sender: '露露', text: '在忙吗？', time: '21:30' },
        { app: 'group_chat', group: '高二(3)班', sender: '张鹏', text: '周末去书店吗', time: '21:31' },
        // 同一分钟第二条私聊：编号应顺延 1 秒，不互相覆盖
        { app: 'private_chat', conversation: '露露', sender: '露露', text: '记得回我呀', time: '21:30' },
      ],
    });
    const result = await runAutoReplyGeneration({ fetchImpl, now: new Date('2025-09-05T21:30:00').getTime() });
    expect(result).toMatchObject({ ran: true, addedMessages: 3, wroteDynamic: false, wroteLive: false });
    expect(fetchImpl).toHaveBeenCalledTimes(1);

    const records = recordsOf(phoneStore.state!);
    expect(records).toHaveLength(3);
    const byText = new Map(records.map(record => [record.text, record]));
    const first = byText.get('在忙吗？')!;
    const second = byText.get('记得回我呀')!;
    expect(first).toMatchObject({
      kind: 'private',
      conversationName: '露露',
      sender: '露露',
      unread: true,
    });
    // 手机内部生成的消息不挂楼层：没有 sourceChatId / sourceFloor。
    expect('sourceChatId' in first).toBe(false);
    expect('sourceFloor' in first).toBe(false);
    // 同一分钟的两条私聊编号不同（秒位顺延）且有序。V0.2 编号 = 楼层(4) + 时间(12) + 聊天编号(4)，共 20 位。
    expect(second.id).toHaveLength(20);
    expect(second.id).toMatch(/^[0-9A-F]{20}$/);
    expect(second.id.slice(0, 4)).toBe(first.id.slice(0, 4));
    expect(second.id.slice(16, 20)).toBe(first.id.slice(16, 20));
    expect(records.map(record => record.id)).toEqual([...records.map(record => record.id)].sort());
    const group = byText.get('周末去书店吗')!;
    expect(group).toMatchObject({ kind: 'group', conversationName: '高二(3)班', sender: '张鹏', unread: true });
    expect('sourceChatId' in group).toBe(false);
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('AI 返回的私聊对象不在联系人里时跳过（禁止虚构新会话）', async () => {
    phoneStore.state = makeState({
      contacts: [{ name: '沐遇露', nickname: '露露', roleCode: 0x01 }],
      enabledApps: ALL_APPS,
    });
    installApiConfig(localStorage);
    const fetchImpl = makeAiFetch({
      messages: [
        { app: 'private_chat', conversation: '陌生人', sender: '陌生人', text: '你好', time: '21:30' },
        { app: 'private_chat', conversation: '露露', sender: '露露', text: '晚安', time: '21:31' },
      ],
    });
    const result = await runAutoReplyGeneration({ fetchImpl, now: new Date('2025-09-05T21:30:00').getTime() });
    expect(result).toMatchObject({ ran: true, addedMessages: 1 });
    const records = recordsOf(phoneStore.state!);
    expect(records).toHaveLength(1);
    expect(records[0]!.conversationName).toBe('露露');
  });

  it('dynamic 与 live_list 分别写入对应模块（帖子与房间出现、scheduleSave）', async () => {
    phoneStore.state = makeState({
      contacts: [{ name: '沐遇露', nickname: '露露', roleCode: 0x01 }],
      groups: ['高二(3)班'],
      enabledApps: ALL_APPS,
    });
    installApiConfig(localStorage);
    const fetchImpl = makeAiFetch({
      messages: [
        { app: 'dynamic', name: '露露', content: '今天的天空很好看', time: '12:01' },
        { app: 'live_list', name: '露露', title: '周五歌回', roomDesc: '点歌台', status: 'live', viewers: 66 },
      ],
    });
    const result = await runAutoReplyGeneration({ fetchImpl, now: new Date('2025-09-05T12:00:00').getTime() });
    expect(result).toMatchObject({ ran: true, addedMessages: 0, wroteDynamic: true, wroteLive: true });
    const modules = phoneStore.state!.modules as UnknownRecord;
    const dynamic = modules.dynamic as UnknownRecord;
    expect(dynamic).toBeTruthy();
    const posts = Object.values(dynamic.posts as UnknownRecord) as Array<UnknownRecord>;
    expect(posts.some(post => post.content === '今天的天空很好看' && post.name === '露露')).toBe(true);
    const live = modules.live as UnknownRecord;
    expect(live).toBeTruthy();
    const rooms = live.rooms as Array<UnknownRecord>;
    expect(rooms.some(room => room.streamer === '露露' && room.title === '周五歌回')).toBe(true);
    expect(rooms.some(room => room.desc === '点歌台' && room.status === 'live')).toBe(true);
    // 消息入库与模块 ingest 都不各自保存：整个 run 只 scheduleSave 一次。
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('AI 返回坏 JSON 时 ran:true 且带 error，不写状态', async () => {
    phoneStore.state = makeState({
      contacts: [{ name: '沐遇露', nickname: '露露', roleCode: 0x01 }],
      enabledApps: ALL_APPS,
    });
    installApiConfig(localStorage);
    const fetchImpl: ExternalAiFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => JSON.stringify({ choices: [{ message: { content: '这不是 JSON，只是聊天记录。' } }] }),
    })) as unknown as ExternalAiFetch;
    const result = await runAutoReplyGeneration({ fetchImpl });
    expect(result).toMatchObject({ ran: true, error: 'AI 返回的内容无法解析。', addedMessages: 0 });
    expect(recordsOf(phoneStore.state!)).toHaveLength(0);
    expect(scheduleSave).not.toHaveBeenCalled();
  });

  it('外部 AI 调用失败时透传 result.error', async () => {
    phoneStore.state = makeState({
      contacts: [{ name: '沐遇露', nickname: '露露', roleCode: 0x01 }],
      enabledApps: ALL_APPS,
    });
    installApiConfig(localStorage);
    const fetchImpl: ExternalAiFetch = vi.fn(async () => ({
      ok: false,
      status: 500,
      statusText: 'Server Error',
      text: async () => 'boom',
    })) as unknown as ExternalAiFetch;
    const result = await runAutoReplyGeneration({ fetchImpl });
    expect(result.ran).toBe(true);
    expect(result.error).toContain('500');
  });
});

describe('parseAutoReplyPayload', () => {
  it('从裸 JSON / 围栏 JSON 中提取消息数组并容错非法条目', () => {
    const items = parseAutoReplyPayload(
      '```json\n{"messages":[{"app":"private_chat","conversation":"露露","text":"嗨","time":"9:5"},{"app":"who knows"}]}\n```',
    );
    expect(items).not.toBeNull();
    expect(items).toHaveLength(2);
    expect(items![0]).toMatchObject({ app: 'privatechat', conversation: '露露', text: '嗨', time: '09:05' });
    expect(items![1]!.app).toBe('whoknows');
  });

  it('缺 messages 字段时返回 null', () => {
    expect(parseAutoReplyPayload('{"other":1}')).toBeNull();
    expect(parseAutoReplyPayload('完全不是 JSON')).toBeNull();
  });
});

describe('ingestAutoReplyMessages（消息模块内部导出）', () => {
  it('多会话文本块逐条入库并按编号排序', () => {
    phoneStore.state = makeState({
      contacts: [
        { name: '沐遇露', nickname: '露露', roleCode: 0x01 },
        { name: '张鹏', nickname: '张鹏', roleCode: 0x02 },
      ],
      groups: ['高二(3)班'],
    });
    const text = [
      '私聊：露露',
      '20:00 晚上好',
      '群聊：高二(3)班',
      '20:01 张鹏 在吗？',
      '私聊：露露',
      '20:02 睡了吗',
    ].join('\n');
    const result = ingestAutoReplyMessages(text, { date: new Date('2025-09-05T20:00:00').getTime() });
    expect(result.added).toBe(3);
    // 本次新增的消息明细（尾部追加 / 来源回写用）：带 20 位编号、聊天编号、发送者序号。
    expect(result.messages).toHaveLength(3);
    expect(result.messages.map(item => item.sender)).toEqual(['露露', '张鹏', '露露']);
    expect(result.messages.map(item => item.type)).toEqual(['private', 'group', 'private']);
    for (const item of result.messages) {
      expect(item.id).toMatch(/^[0-9A-F]{20}$/);
      expect(item.chatCode).toMatch(/^[0-9A-F]{4}$/);
      expect(item.text).not.toBe('');
    }
    const records = recordsOf(phoneStore.state!);
    expect(records.map(record => record.time)).toEqual(['20:00', '20:01', '20:02']);
    expect(records.every(record => record.unread === true)).toBe(true);
    expect(records.every(record => !('sourceChatId' in record) && !('sourceFloor' in record))).toBe(true);
    // V0.2：内部生成的联系人消息必须用发送者自己的角色码（不能是 00=我），否则聊天详情会当「我」靠右显示。
    expect(records.map(record => record.seq)).toEqual(['01', '02', '01']);
    expect(records.map(record => record.roleCode)).toEqual([1, 2, 1]);
    expect(records.map(record => record.sender)).toEqual(['露露', '张鹏', '露露']);
    // scheduleSave 由 runAutoReplyGeneration 统一调用；这里没调用。
    expect(scheduleSave).not.toHaveBeenCalled();
  });

  it('空文本 / 无 state 返回 added 0', () => {
    phoneStore.state = null;
    expect(ingestAutoReplyMessages('私聊：露露\n20:00 嗨')).toEqual({ added: 0, messages: [] });
    phoneStore.state = makeState();
    expect(ingestAutoReplyMessages('  ')).toEqual({ added: 0, messages: [] });
  });
});

describe('installAutoReplyGeneration', () => {
  it('GENERATION_ENDED 触发后延迟执行 runAutoReplyGeneration（fake timers 验证 + 防重跑 + dispose）', async () => {
    vi.useFakeTimers();
    phoneStore.state = makeState({
      contacts: [{ name: '沐遇露', nickname: '露露', roleCode: 0x01 }],
      enabledApps: ALL_APPS,
    });
    installApiConfig(localStorage);
    // runAutoReplyGeneration 缺省用 globalThis.fetch；这里换成假实现观察调用。
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"messages":[]}' } }] }),
    }));
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    try {
      const dispose = installAutoReplyGeneration();
      expect(hoisted.onTavernEventMock).toHaveBeenCalledWith('generation_ended', expect.any(Function));
      // 手动触发捕获到的 GENERATION_ENDED 回调。
      const listeners = hoisted.tavernListeners.get('generation_ended') ?? [];
      expect(listeners.length).toBeGreaterThan(0);
      for (const listener of [...listeners]) listener(2);

      // 延迟 1200ms 内不执行，1200ms 后执行。
      await vi.advanceTimersByTimeAsync(600);
      expect(fetchSpy).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(700);
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      // 同一楼层重复触发不重跑（防重跑记忆）。
      for (const listener of [...(hoisted.tavernListeners.get('generation_ended') ?? [])]) listener(2);
      await vi.advanceTimersByTimeAsync(2000);
      expect(fetchSpy).toHaveBeenCalledTimes(1);

      dispose();
      // dispose 后再触发不再执行。
      for (const listener of [...(hoisted.tavernListeners.get('generation_ended') ?? [])]) listener(2);
      await vi.advanceTimersByTimeAsync(2000);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
