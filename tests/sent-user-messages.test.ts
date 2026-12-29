/**
 * V0.2 补充测试（2026-12-26）：
 * 1) 用户预发送消息：发送后手机自己保存一份副本（<phone_message> 同格式、20 位编号），
 *    不写总账 records / 角色卡数据；刷新后仍在；MESSAGE_SENT 接线；
 * 2) 插入提示词里的每条消息都带时间（世界书可引用编号/最后时间/模块摘要；内部 AI 上下文）。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';
import {
  buildSentUserMessageBlock,
  getSentUserMessagesForCharacter,
  getSentUserMessagesForConversation,
  loadSentUserMessages,
  removeSentUserMessage,
  resetSentUserMessages,
  saveSentUserMessage,
  SENT_USER_STORAGE_KEY,
  sentUserMessages,
} from '../src/modules/messages/outgoing-store';
import {
  expandOutboxTextareaIfNeeded,
  localOutgoingBubbles,
  markExpandedBubblesSent,
  resetTransientMessages,
  sendPhoneMessage,
} from '../src/modules/messages/service';
import { parsePhoneMessageBlock } from '../src/modules/messages/core/phone-protocol';
import { setupMessageCaptureV02, teardownMessageCaptureV02 } from '../src/modules/messages/v02';
import {
  buildWorldbookEntryContent,
  DEFAULT_FLOOR_WINDOW,
  DEFAULT_MAX_CHARS,
  DEFAULT_REFERENCE_LIMIT,
  lastMessageTimeLines,
  moduleSummarySections,
  readWorldbookSyncSettings,
  referenceLines,
  type WorldbookSyncSettings,
} from '../src/app/worldbook-content';

const DEFAULTS: WorldbookSyncSettings = {
  enabled: true,
  positionType: 'at_depth',
  depth: 4,
  order: 100,
  floorWindow: DEFAULT_FLOOR_WINDOW,
  maxChars: DEFAULT_MAX_CHARS,
  referenceLimit: DEFAULT_REFERENCE_LIMIT,
};

let chat: Array<Record<string, unknown>>;
let handlers: Map<string, Array<(...args: unknown[]) => void>>;

function makeState(): CardState {
  const state = createInitialCardState(null, 1_700_000_000_000);
  (state.profile.contacts as any[]).push(
    { id: 'c1', name: '奈奈', nickname: '奈奈', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
    { id: 'c2', name: '遇露', nickname: '遇露', roleCode: 2, avatar: '', chatBg: '', dynamicBg: '' },
  );
  return state;
}

function emit(name: string, ...args: unknown[]): void {
  for (const fn of handlers.get(name) ?? []) fn(...args);
}

function mountTextarea(): HTMLTextAreaElement {
  document.body.innerHTML = '<textarea id="send_textarea"></textarea>';
  return document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
}

beforeEach(() => {
  chat = [];
  handlers = new Map();
  localStorage.clear();
  resetSentUserMessages();
  resetTransientMessages();
  phoneStore.state = makeState();
  phoneStore.character = { avatar: 'char-a.png', name: '测试', data: { extensions: {} } } as never;
  (globalThis as any).SillyTavern = {
    getContext: () => ({
      chat,
      chatId: 'chat-1',
      characterId: 0,
      characters: [{ avatar: 'char-a.png', name: '测试', data: { extensions: {} } }],
      eventSource: {
        on: (name: string, fn: (...args: unknown[]) => void) => {
          const list = handlers.get(name) ?? [];
          list.push(fn);
          handlers.set(name, list);
          return {};
        },
        removeListener: (name: string, fn: (...args: unknown[]) => void) => {
          const list = handlers.get(name) ?? [];
          handlers.set(name, list.filter(item => item !== fn));
        },
      },
      eventTypes: { MESSAGE_SENT: 'message_sent', MESSAGE_RECEIVED: 'message_received', CHAT_CHANGED: 'chat_id_changed', GENERATION_ENDED: 'generation_ended', CHARACTER_MESSAGE_RENDERED: 'character_message_rendered' },
      getRequestHeaders: () => ({ 'Content-Type': 'application/json' }),
    }),
  };
});

afterEach(() => {
  teardownMessageCaptureV02();
  resetTransientMessages();
  resetSentUserMessages();
  delete (globalThis as any).SillyTavern;
  phoneStore.state = null;
  phoneStore.character = null;
  document.body.innerHTML = '';
});

describe('用户预发送消息的本机保存（outgoing-store）', () => {
  it('saveSentUserMessage：同 <phone_message> 块格式、20 位编号、幂等、持久化到 localStorage', () => {
    const msg = saveSentUserMessage({
      id: '00012612261030000001',
      chatCode: '0001',
      kind: 'private',
      conversationName: '遇露',
      text: '明天一起去书店吧',
      time: '10:30',
      dateTime: '2026-12-26 10:30:00',
      floor: 3,
      createdAt: 1_700_000_000_000,
      avatar: 'char-a.png',
      chatId: 'chat-1',
    });
    // 与正文输出同格式的 <phone_message> 块（V1.11：头行写会话名，全文无编号）。
    expect(msg.block).toBe([
      '<phone_message>',
      '私聊:遇露 时间:10:30',
      '00:明天一起去书店吧',
      '</phone_message>',
    ].join('\n'));
    const parsed = parsePhoneMessageBlock(msg.block.replace(/^<phone_message>\n/, '').replace(/\n<\/phone_message>$/, ''));
    expect(parsed.headerError).toBeNull();
    expect(parsed.header!.nameToken).toBe('遇露');
    expect(parsed.header!.time).toBe('10:30');
    expect(parsed.rows[0]!.seq).toBe('00');
    expect(parsed.rows[0]!.text).toBe('明天一起去书店吧');
    expect(parsed.rows[0]!.fixedId).toBeNull();

    // 幂等：同编号只留一条。
    saveSentUserMessage({ id: msg.id, chatCode: '0001', kind: 'private', conversationName: '遇露', text: '改过了', time: '10:30', dateTime: '2026-12-26 10:30:00', floor: 3, createdAt: 1_700_000_000_000, avatar: 'char-a.png', chatId: 'chat-1' });
    expect(sentUserMessages.filter(item => item.id === msg.id)).toHaveLength(1);
    expect(sentUserMessages[0]!.text).toBe('改过了');

    // 持久化到 localStorage；清空内存后可读回。
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toContain(msg.id);
    sentUserMessages.splice(0, sentUserMessages.length);
    loadSentUserMessages();
    expect(sentUserMessages).toHaveLength(1);
    expect(sentUserMessages[0]!.id).toBe(msg.id);
    expect(sentUserMessages[0]!.text).toBe('改过了');

    // 按会话 / 角色过滤。
    expect(getSentUserMessagesForConversation('private', '遇露')).toHaveLength(1);
    expect(getSentUserMessagesForConversation('private', '奈奈')).toHaveLength(0);
    expect(getSentUserMessagesForCharacter('char-a.png')).toHaveLength(1);
    expect(getSentUserMessagesForCharacter('char-b.png')).toHaveLength(0);
    // 删除。
    expect(removeSentUserMessage(msg.id)).toBe(true);
    expect(sentUserMessages).toHaveLength(0);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toBeNull();
  });

  it('buildSentUserMessageBlock：群聊头行 + 时间截到 HH:mm', () => {
    const block = buildSentUserMessageBlock({ id: '00012612261030000002', chatCode: '0002', kind: 'group', conversationName: '摄影社', text: '大家好', time: '10:30:05' });
    expect(block).toContain('群聊:摄影社 时间:10:30');
    expect(block).toContain('00:大家好');
  });
});

describe('发送后手机自己保存一份（markExpandedBubblesSent + MESSAGE_SENT）', () => {
  it('预发送→展开→MESSAGE_SENT：保存副本、不写总账、20 位编号沿用、floor 取用户楼层', () => {
    const textarea = mountTextarea();
    const sent = sendPhoneMessage('private', '遇露', '明天一起去书店吧');
    expect(sent.ok).toBe(true);
    expect(sent.id).toMatch(/^[0-9A-F]{24}$/);
    expect(textarea.value).toBe(`(message:${sent.id})`);
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toContain('【我发出的手机消息】');
    expect(textarea.value).toContain('00:明天一起去书店吧');
    expect(textarea.value).not.toContain(sent.id!);
    expect(localOutgoingBubbles[0]!.status).toBe('expanded');

    // 模拟酒馆把用户楼层放进 chat，并发出 MESSAGE_SENT(下标)。
    chat.push({ mes: textarea.value, is_user: true, send_date: '2026-12-26T10:30:00' });
    const count = markExpandedBubblesSent(chat.length - 1);
    expect(count).toBe(1);
    expect(localOutgoingBubbles[0]!.status).toBe('sent');

    // 手机保存的副本：同 20 位编号、seq 00、带时间、floor=用户楼层。
    const saved = getSentUserMessagesForConversation('private', '遇露');
    expect(saved).toHaveLength(1);
    expect(saved[0]!.id).toBe(sent.id);
    expect(saved[0]!.text).toBe('明天一起去书店吧');
    expect(saved[0]!.floor).toBe(chat.length);
    expect(saved[0]!.time).toMatch(/^\d{2}:\d{2}(:\d{2})?$/);
    expect(saved[0]!.dateTime).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    expect(saved[0]!.block).toContain('00:明天一起去书店吧');
    expect(saved[0]!.block).not.toContain(sent.id!);
    expect(saved[0]!.avatar).toBe('char-a.png');

    // 不写总账 records（角色卡数据里没有这条用户消息）。
    const records = (phoneStore.state!.modules as any).messages?.records ?? [];
    expect(records).toHaveLength(0);
  });

  it('setupMessageCaptureV02 订阅 MESSAGE_SENT：事件触发时保存副本（无需读取 user 楼层）', () => {
    const textarea = mountTextarea();
    const sent = sendPhoneMessage('private', '奈奈', '晚上一起吃饭吗');
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    chat.push({ mes: textarea.value, is_user: true });
    setupMessageCaptureV02();
    emit('message_sent', chat.length - 1);
    const saved = getSentUserMessagesForConversation('private', '奈奈');
    expect(saved).toHaveLength(1);
    expect(saved[0]!.id).toBe(sent.id);
    expect(saved[0]!.text).toBe('晚上一起吃饭吗');
    expect(saved[0]!.floor).toBe(chat.length);
    // 未展开 / 未发送的气泡不保存。
    sendPhoneMessage('private', '奈奈', '还在输入框里');
    expect(getSentUserMessagesForConversation('private', '奈奈')).toHaveLength(1);
  });

  it('刷新后从 localStorage 读回（loadSentUserMessages）', () => {
    const textarea = mountTextarea();
    sendPhoneMessage('private', '遇露', '刷新后还在吗');
    expandOutboxTextareaIfNeeded(textarea);
    chat.push({ mes: textarea.value, is_user: true });
    markExpandedBubblesSent(chat.length - 1);
    expect(sentUserMessages).toHaveLength(1);

    // 模拟刷新：内存清空，再 load。
    sentUserMessages.splice(0, sentUserMessages.length);
    expect(sentUserMessages).toHaveLength(0);
    loadSentUserMessages();
    expect(sentUserMessages).toHaveLength(1);
    expect(sentUserMessages[0]!.text).toBe('刷新后还在吗');
  });
});

describe('插入提示词里的每条消息都带时间', () => {
  it('世界书：最近消息 + 最后消息时间都包含本机保存的用户消息（带时间、不含编号）', () => {
    const state = phoneStore.state!;
    (state.modules as any).messages = {
      records: [
        { id: '00012612261020000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '02', sender: '遇露', text: '你到了吗', time: '10:20', dateTime: '2026-12-26 10:20:00', floor: 1 },
      ],
    };
    const userMessages = [{
      id: '00012612261030000001', chatCode: '0001', kind: 'private' as const, conversationName: '遇露',
      text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00',
    }];
    const refs = referenceLines(state, 20, userMessages);
    expect(refs.join('\n')).toContain('私聊 遇露｜10:30 我：刚出门，马上到');
    // 每条最近消息行都带时间且不含编号。
    for (const ref of refs) {
      expect(ref).toMatch(/\d{2}:\d{2}/);
      expect(ref).not.toMatch(/[0-9A-F]{18,24}/);
    }
    const last = lastMessageTimeLines(state, userMessages);
    expect(last).toContain('私聊 遇露 最后 10:30');
    const content = buildWorldbookEntryContent(state, { chatFloorCount: 2, settings: DEFAULTS, userMessages });
    expect(content).toContain('私聊 遇露｜10:30 我：刚出门，马上到');
    expect(content).toContain('私聊 遇露 最后 10:30');
    expect(content).not.toContain('00012612261030000001');
    // 用户消息不进 records。
    expect((state.modules as any).messages.records).toHaveLength(1);
  });

  it('世界书：模块摘要每条带时间标签（[HH:mm] / [YYYY-MM-DD]）', () => {
    const state = phoneStore.state!;
    (state.modules as any).forum = {
      posts: [{ id: 'p1', title: '图书馆座位热不热', author: '遇露', time: '21:30', date: '2026-12-26', source: { chatId: 'c', floor: 1, blockHash: 'h' } }],
    };
    (state.modules as any).dynamic = {
      posts: [{ id: 'd1', name: '遇露', content: '晚霞真好看', time: '21:32', date: '2026-12-26', source: { chatId: 'c', floor: 1, blockHash: 'h' } }],
    };
    (state.modules as any).email = {
      emails: [{ id: 'e1', sender: '遇露', subject: '周末去书店吗', time: '21:20', date: '2026-12-26', source: { chatId: 'c', floor: 1, blockHash: 'h' } }],
    };
    (state.modules as any).calendar = {
      events: [{ id: 'c1', title: '秋日祭筹备会', date: '2026-12-26', time: '16:30', source: { chatId: 'c', floor: 1, blockHash: 'h' } }],
    };
    (state.modules as any).diary = {
      entries: [{ id: 'y1', character: '遇露', date: '2026-12-26', content: '今天很开心', source: { chatId: 'c', floor: 1, blockHash: 'h' } }],
    };
    const sections = moduleSummarySections(state, 1, 10);
    const byTitle = new Map(sections.map(section => [section.title, section.lines.join('\n')]));
    expect(byTitle.get('论坛')).toContain('[21:30]');
    expect(byTitle.get('论坛')).toContain('图书馆座位热不热');
    expect(byTitle.get('动态')).toContain('[21:32]');
    expect(byTitle.get('邮箱')).toContain('[21:20]');
    expect(byTitle.get('日历')).toContain('[16:30]');
    expect(byTitle.get('日记')).toContain('[2026-12-26]');
  });

  it('写法说明：不再要求 AI 转写用户消息；提示不要重复输出用户自己发的消息', () => {
    const content = buildWorldbookEntryContent(phoneStore.state!, { chatFloorCount: 1, settings: DEFAULTS });
    expect(content).not.toContain('必须在回复里转写成');
    expect(content).toContain('手机已自动保存');
    expect(content).toContain('不要在回复里重复输出');
  });

  it('内部 AI（自动回复）提示词：最近消息每条带时间 + 最后时间含用户消息', async () => {
    const state = phoneStore.state!;
    state.settings.autoReply = { enabledApps: { private_chat: true, group_chat: true, dynamic: true, live_list: true } };
    (state.modules as any).messages = {
      records: [{
        id: '00012612261020000001', kind: 'private', conversationName: '遇露', sender: '遇露',
        text: '你到了吗', quotedId: null, quotedIds: [], quotedSender: null, mentions: [], mentionedNames: [],
        dateTime: '2026-12-26 10:20:00', time: '10:20', floor: 1, roleCode: 1, messageType: 'text', media: null,
        chatCode: '0001', seq: '01', v20: true,
      }],
    };
    saveSentUserMessage({
      id: '00012612261030000001', chatCode: '0001', kind: 'private', conversationName: '遇露',
      text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00', floor: 2,
      createdAt: new Date('2026-12-26T10:30:00').getTime(), avatar: 'char-a.png', chatId: 'chat-1',
    });
    localStorage.setItem('phone_api_config', JSON.stringify({
      enableSecondApi: false,
      primary: { url: 'https://api.example.test', key: 'sk-test', model: 'demo-model', apiFormat: 'openai', temperature: 1, streaming: false },
      secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
      viewApiMap: { privateChat: 'primary', groupChat: 'primary', dynamic: 'primary', liveList: 'primary' },
    }));

    const { runAutoReplyGeneration } = await import('../src/app/auto-reply');
    const calls: Array<{ body: string }> = [];
    const fetchImpl = (async (_url: string, init?: { body?: string }) => {
      calls.push({ body: init?.body ?? '' });
      return {
        ok: true, status: 200, statusText: 'OK',
        text: async () => JSON.stringify({ choices: [{ message: { content: '{"messages":[]}' } }] }),
      };
    }) as unknown as NonNullable<Parameters<typeof runAutoReplyGeneration>[0]>['fetchImpl'];
    await runAutoReplyGeneration({ fetchImpl, now: new Date('2026-12-26T10:35:00').getTime() });
    expect(calls.length).toBeGreaterThan(0);
    const body = calls[0]!.body;
    expect(body).toContain('最近消息（每条都带时间');
    expect(body).toContain('10:20 遇露：你到了吗');
    expect(body).toContain('10:30 我：刚出门，马上到');
    expect(body).toContain('私聊 遇露 最后 10:30');
  }, 20000);
});
