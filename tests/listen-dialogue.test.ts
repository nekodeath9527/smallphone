/**
 * 音乐 · 一起听 AI 对白（1.1.0 task-13 call-music）测试。
 *
 * mock 外部 AI fetch / store，验证：
 * - 无一起听对象（state.listenTogether 为空）→ {ok:false, error:'先邀请一起听/设置一起听对象'}，不调 fetch；
 * - 成功：prompt 措辞（旧版同款「正在和{对方}一起听歌…请按照格式要求生成回复内容」）+ extraInfo
 *   【一起听状态】歌单/当前播放；响应 {messages:[{t,c,time}]} 组「私聊：{partner}」块 →
 *   ingestAutoReplyMessages 入库到 messages.records（unread、无 source 字段）+ scheduleSave 一次；
 * - t 允许 text / song-change 等（[切歌 歌名 $ 歌手] 标记原样入库）；
 * - 未配置外部 API / 坏 JSON / 空消息数组 → 可读 error，不动 state；
 * - View 冒烟：一起听面板有 data-sp-test="listen-ai-reply" 按钮（AI 对白）+ notice；
 *   无 partner 点击 → 提示「先邀请一起听/设置一起听对象」。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';

const hoisted = vi.hoisted(() => ({
  scheduleSaveMock: vi.fn(),
  tavernListeners: new Map<string, Array<(...args: unknown[]) => void>>(),
  onTavernEventMock: vi.fn(() => () => {}),
  getContextMock: vi.fn(() => ({
    chatId: 'chat-listen-1',
    chat: [{ mes: '剧情正文，无手机内容', is_user: false }],
    eventSource: { on: () => {}, removeListener: () => {} },
    eventTypes: { GENERATION_ENDED: 'generation_ended' },
  })),
}));

vi.mock('../src/app/store', () => ({
  phoneStore: { state: null, character: null, ready: true, activeModule: null, activeConversation: null },
  scheduleSave: hoisted.scheduleSaveMock,
  saveNow: vi.fn(async () => true),
  stopStore: vi.fn(),
}));

vi.mock('../src/platform/tavern', () => ({
  getActiveChatId: () => '',
  onTavernEvent: hoisted.onTavernEventMock,
  getContext: hoisted.getContextMock,
  getTavernEvents: vi.fn(() => ({ GENERATION_ENDED: 'generation_ended' })),
  getTavernEventSource: vi.fn(() => ({ on: () => {}, removeListener: () => {} })),
  isTavernAvailable: vi.fn(() => true),
  getActiveCharacter: vi.fn(() => null),
  TAVERN_EVENT_NAMES: { CHAT_CHANGED: 'chat_id_changed', GENERATION_ENDED: 'generation_ended' },
}));

import { phoneStore, scheduleSave } from '../src/app/store';
import {
  LISTEN_NOT_CONFIGURED_ERROR,
  LISTEN_NO_PARTNER_ERROR,
  buildListenTogetherExtraInfo,
  buildListenTogetherPrompt,
  generateListenTogetherReply,
  parseListenTogetherMessages,
} from '../src/modules/music/listen-dialogue';
import MusicView from '../src/modules/music/View.vue';
import { startListenTogether, type MusicState } from '../src/modules/music/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';
import type { CardState } from '../src/core/card-state';
import type { StoredMessage } from '../src/modules/messages/service';

type UnknownRecord = Record<string, unknown>;

const CARD_MUSIC = [
  { url: 'https://files.catbox.moe/aaa111.mp3', artist: 'Aimer', title: '春番之月' },
  { url: 'https://files.catbox.moe/bbb222.mp3', artist: 'keshi', title: 'blue' },
];

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: 'a@example.test', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: 'b@example.test', roleCode: 2 },
];

function makeCard(musicModule?: Partial<MusicState>): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '小明', avatar: '', roleCode: 0 },
      contacts: CONTACTS as never,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: CARD_MUSIC as never, fonts: [], stickers: [], map: {} },
    modules: { music: { ...createInitialMusicState(1000), ...musicModule } },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as CardState;
}

function createInitialMusicState(now: number): MusicState {
  return {
    schemaVersion: 1,
    tracks: [],
    currentTrackId: '',
    progress: 0,
    playMode: 'sequence',
    volume: 0.7,
    favorites: [],
    appliedHashes: [],
    listenTogether: null,
    mutedVolume: 0,
    removed: [],
    createdAt: now,
    updatedAt: now,
  };
}

function installApiConfig(view: string = 'listenTogether'): void {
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

function messagesOf(body: string): Array<{ role: string; content: string }> {
  return (JSON.parse(body) as { messages: Array<{ role: string; content: string }> }).messages;
}

function systemMessageOf(body: string): string {
  return messagesOf(body).filter(item => item.role === 'system').map(item => item.content).join('\n---\n');
}

function userMessageOf(body: string): string {
  return messagesOf(body).filter(item => item.role === 'user').map(item => item.content).join('\n---\n');
}

function recordsOf(state: CardState): StoredMessage[] {
  const modules = state.modules as UnknownRecord;
  const messages = modules.messages as UnknownRecord;
  return (messages?.records ?? []) as StoredMessage[];
}

const NOW = new Date('2026-12-25T20:30:00').getTime();

beforeEach(() => {
  localStorage.clear();
  hoisted.scheduleSaveMock.mockClear();
});

afterEach(() => {
  phoneStore.state = null;
});

describe('buildListenTogetherPrompt / extraInfo', () => {
  it('无消息记录：旧版同款「暂无新消息」；有记录：列出消息记录', () => {
    const empty = buildListenTogetherPrompt('沐遇露', [], new Date(NOW));
    expect(empty).toContain('我正在和沐遇露一起听歌，暂无新消息，请按照格式要求生成回复内容');
    const withLines = buildListenTogetherPrompt('沐遇露', ['20:10 这首好听得停不下来'], new Date(NOW));
    expect(withLines).toContain('我正在和沐遇露一起听歌');
    expect(withLines).toContain('消息记录：\n20:10 这首好听得停不下来');
    expect(withLines).toContain('请按照格式要求生成回复内容');
    expect(withLines).toContain('"messages"');
  });

  it('extraInfo：歌单行 + 当前播放标 (正在播放) + 播放总时长', () => {
    const tracks = [
      { id: 't1', title: '春番之月', artist: 'Aimer', url: '', duration: 0, cover: '', source: 'card' as const },
      { id: 't2', title: 'blue', artist: 'keshi', url: '', duration: 0, cover: '', source: 'card' as const },
    ];
    const info = buildListenTogetherExtraInfo(tracks, 1, 2, 200);
    expect(info).toContain('【一起听状态】');
    expect(info).toContain('1. 春番之月 - Aimer');
    expect(info).toContain('2. blue - keshi (正在播放)');
    expect(info).toContain('当前播放: blue - keshi');
    expect(info).toContain('播放总时长: 3分20秒');
    expect(info).toContain('已播放完成: 2首');
  });
});

describe('parseListenTogetherMessages', () => {
  it('提取 messages（兼容 listen_together 嵌套 / 围栏）；t 校验；坏条目跳过', () => {
    const items = parseListenTogetherMessages('```json\n{"messages":[{"t":"text","c":"这首歌好听得停不下来","time":"20:31"},{"t":"song-change","c":"[切歌 blue $ keshi]","time":"20:32"}]}\n```');
    expect(items).toEqual([
      { time: '20:31', text: '这首歌好听得停不下来' },
      { time: '20:32', text: '[切歌 blue $ keshi]' },
    ]);
    const nested = parseListenTogetherMessages('{"listen_together":{"messages":[{"t":"text","c":"嗯","time":"9:5"}]}}');
    expect(nested).toEqual([{ time: '09:05', text: '嗯' }]);
    expect(parseListenTogetherMessages('{"messages":[{"t":"who-knows","c":"x","time":"20:31"}]}')).toEqual([]);
    expect(parseListenTogetherMessages('{"messages":[{"t":"text","c":"","time":"20:31"}]}')).toEqual([]);
    expect(parseListenTogetherMessages('{"messages":[{"t":"text","c":"缺时间"}]}')).toEqual([]);
    expect(parseListenTogetherMessages('完全不是 JSON')).toBeNull();
    expect(parseListenTogetherMessages('{"other":1}')).toBeNull();
  });
});

describe('generateListenTogetherReply', () => {
  it('无一起听对象 →「先邀请一起听/设置一起听对象」，不调 fetch', async () => {
    phoneStore.state = makeCard();
    const fetchImpl = makeAiFetch({ messages: [] });
    const result = await generateListenTogetherReply({ fetchImpl, now: NOW });
    expect(result).toEqual({ ok: false, added: 0, error: LISTEN_NO_PARTNER_ERROR });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('未配置外部 API → 固定提示，不发请求', async () => {
    const card = makeCard({ listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 1000 } });
    phoneStore.state = card;
    const fetchImpl = makeAiFetch({ messages: [] });
    const result = await generateListenTogetherReply({ fetchImpl, now: NOW });
    expect(result).toEqual({ ok: false, added: 0, error: LISTEN_NOT_CONFIGURED_ERROR });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('成功：prompt + extraInfo；「私聊：{partner}」块经 ingestAutoReplyMessages 入库 + scheduleSave 一次', async () => {
    const card = makeCard({ listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 1000 } });
    phoneStore.state = card;
    installApiConfig();
    const fetchImpl = makeAiFetch({
      messages: [
        { t: 'text', c: '这首歌好听得停不下来！', time: '20:31' },
        { t: 'song-change', c: '[切歌 blue $ keshi]', time: '20:32' },
      ],
    });
    const result = await generateListenTogetherReply({ fetchImpl, now: NOW });

    expect(result).toMatchObject({ ok: true, added: 2 });
    const user = userMessageOf(bodyOf(fetchImpl));
    expect(user).toContain('我正在和沐遇露一起听歌，暂无新消息，请按照格式要求生成回复内容');
    const system = systemMessageOf(bodyOf(fetchImpl));
    expect(system).toContain('【一起听状态】');
    expect(system).toContain('春番之月 - Aimer');
    expect(system).toContain('(正在播放)');

    const records = recordsOf(card);
    expect(records).toHaveLength(2);
    expect(records.every(record => record.kind === 'private' && record.conversationName === '沐遇露')).toBe(true);
    expect(records.every(record => record.sender === '沐遇露')).toBe(true);
    expect(records.map(record => record.text)).toEqual(['这首歌好听得停不下来！', '[切歌 blue $ keshi]']);
    expect(records.every(record => record.unread === true)).toBe(true);
    expect(records.every(record => !('sourceChatId' in record) && !('sourceFloor' in record))).toBe(true);
    expect(scheduleSave).toHaveBeenCalledTimes(1);
  });

  it('坏 JSON / HTTP 错误 → 可读 error，不写 messages、不 scheduleSave', async () => {
    const card = makeCard({ listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 1000 } });
    phoneStore.state = card;
    installApiConfig();

    const badJson: ExternalAiFetch = vi.fn(async () => ({
      ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: '不是 JSON，只是歌词。' } }] }),
    })) as unknown as ExternalAiFetch;
    const bad = await generateListenTogetherReply({ fetchImpl: badJson, now: NOW });
    expect(bad.ok).toBe(false);
    expect(bad.error).toContain('无法解析');

    const httpFail: ExternalAiFetch = vi.fn(async () => ({
      ok: false, status: 500, statusText: 'Server Error', text: async () => 'boom',
    })) as unknown as ExternalAiFetch;
    const failed = await generateListenTogetherReply({ fetchImpl: httpFail, now: NOW });
    expect(failed.ok).toBe(false);
    expect(failed.error).toContain('500');

    expect(recordsOf(card)).toHaveLength(0);
    expect(scheduleSave).not.toHaveBeenCalled();
  });

  it('state 未加载 →「手机尚未加载完成。」', async () => {
    phoneStore.state = null;
    const result = await generateListenTogetherReply({ fetchImpl: makeAiFetch({ messages: [] }) });
    expect(result).toEqual({ ok: false, added: 0, error: '手机尚未加载完成。' });
  });
});

// ---------------------------------------------------------------------------
// View 冒烟：一起听面板的「AI 对白」按钮 + notice
// ---------------------------------------------------------------------------

let uiApp: App | null = null;
let uiHost: HTMLDivElement | null = null;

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

async function mountMusic(withPartner: boolean): Promise<HTMLElement> {
  let card = makeCard();
  if (withPartner) {
    const started = startListenTogether(
      (card.modules as UnknownRecord).music as MusicState,
      { partnerId: 'myl', partnerName: '沐遇露' },
      1000,
    );
    card = makeCard(started);
  }
  phoneStore.state = card;
  uiHost = document.createElement('div');
  document.body.appendChild(uiHost);
  uiApp = createApp(MusicView);
  uiApp.mount(uiHost);
  await nextTick();
  await nextTick();
  // 打开一起听面板
  q<HTMLButtonElement>(uiHost, 'music-invite-toggle')!.click();
  await nextTick();
  await nextTick();
  return uiHost;
}

describe('music View · 一起听 AI 对白按钮', () => {
  afterEach(() => {
    uiApp?.unmount();
    uiHost?.remove();
    uiApp = null;
    uiHost = null;
  });

  it('面板里有 data-sp-test="listen-ai-reply" 按钮（AI 对白）+ notice 初始不存在', async () => {
    const root = await mountMusic(true);
    const button = q<HTMLButtonElement>(root, 'listen-ai-reply');
    expect(button).not.toBeNull();
    expect(button!.textContent).toContain('AI 对白');
    expect(button!.disabled).toBe(false);
    expect(q(root, 'listen-ai-reply-notice')).toBeNull();
  });

  it('无 partner 点击 → 红色 notice「先邀请一起听/设置一起听对象」，不发请求', async () => {
    localStorage.clear();
    const root = await mountMusic(false);
    const fetchSpy = vi.fn();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    try {
      q<HTMLButtonElement>(root, 'listen-ai-reply')!.click();
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }
    const notice = q(root, 'listen-ai-reply-notice');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('error');
    expect(notice!.textContent).toContain('先邀请一起听/设置一起听对象');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('有 partner + 成功：绿色 notice「已生成 N 条对白」+ 消息入库 records', async () => {
    installApiConfig();
    const root = await mountMusic(true);
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ choices: [{ message: { content: '{"messages":[{"t":"text","c":"这首歌好听得停不下来！","time":"20:31"}]}' } }] }),
    })) as unknown as typeof fetch;
    try {
      q<HTMLButtonElement>(root, 'listen-ai-reply')!.click();
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }
    const notice = q(root, 'listen-ai-reply-notice');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('ok');
    expect(notice!.textContent).toContain('已生成 1 条对白');
    const card = phoneStore.state as CardState;
    expect(recordsOf(card)).toHaveLength(1);
    expect(recordsOf(card)[0]!.conversationName).toBe('沐遇露');
    // 生成入库本身只 save 一次；View 挂载/时钟持久化也会 save，这里 ≥1。
    expect(vi.mocked(scheduleSave).mock.calls.length).toBeGreaterThanOrEqual(1);
  });

  it('AI 失败：红色 notice 显示错误', async () => {
    installApiConfig();
    const root = await mountMusic(true);
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({
      ok: false, status: 504, statusText: 'Gateway Timeout', text: async () => 'timeout',
    })) as unknown as typeof fetch;
    try {
      q<HTMLButtonElement>(root, 'listen-ai-reply')!.click();
      await flushAsync();
    } finally {
      globalThis.fetch = originalFetch;
    }
    const notice = q(root, 'listen-ai-reply-notice');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('error');
    expect(notice!.textContent).toContain('504');
  });
});
