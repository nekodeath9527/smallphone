// @vitest-environment happy-dom
/**
 * V1.3.x 待办：消息管理显示 / 删除「用户本机保存」的预发送消息（outgoing-store）。
 *
 * 覆盖：
 *  - view-model：总账 + 当前角色本机用户消息合并、同编号以总账为准去重、搜索（编号/会话/正文/「我」）、
 *    私聊/群聊筛选、只看未读排除本机、分页/加载更多、计数（总账 / 本机用户消息）；
 *  - UI：本机徽标 + 「我」+ 本机保存说明 + 计数文案；单条两步删除只调 removeSentUserMessage
 *    （localStorage 同步、records/正文/角色卡不动、不进撤销快照）；批量删除（纯本机 / 与总账混合）
 *    与本机删除后的状态清理；原有总账记录删除 + 撤销不回归；空态与「仅本机消息」。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import MessageManagerView from '../src/modules/message-manager/View.vue';
import {
  buildMessageManagerViewModel,
  type MessageManagerLocalMessage,
} from '../src/modules/message-manager/view-model';
import {
  SENT_USER_STORAGE_KEY,
  getSentUserMessagesForCharacter,
  resetSentUserMessages,
  saveSentUserMessage,
  sentUserMessages,
  type SentUserMessage,
} from '../src/modules/messages/outgoing-store';
import { getPendingUndo } from '../src/modules/messages/service';

// ---------------------------------------------------------------------------
// 夹具：18 位旧编号（删除走 deleteStoredMessage + 撤销快照）、20 位新编号、本机 20 位编号
// ---------------------------------------------------------------------------

/** 旧 18 位编号：0001 26-12-26 10:00:00 role 01。 */
const REC_1 = '000126122610000001';
/** 旧 18 位编号：0002 26-12-26 10:10:00 role 01。 */
const REC_2 = '000226122610100001';
/** 旧 18 位编号：0003 26-12-26 10:20:00 role 01。 */
const REC_3 = '000326122610200001';
/** 本机 20 位编号：0001 26-12-26 10:30:00 00 01（私聊）。 */
const LOCAL_1 = '00012612261030000001';
/** 本机 20 位编号：0002 26-12-26 10:40:00 00 01（群聊）。 */
const LOCAL_2 = '00022612261040000001';
/** 本机 20 位编号：0003 26-12-26 10:50:00 00 01（另一个角色）。 */
const LOCAL_B = '00032612261050000001';

interface RawRecord {
  id: string;
  kind: 'private' | 'group';
  conversationName: string;
  sender: string;
  text: string;
  dateTime: string;
  time: string;
  floor: number;
  roleCode: number;
  quotedId: null;
  quotedIds: string[];
  quotedSender: null;
  mentions: string[];
  mentionedNames: string[];
  unread?: boolean;
}

function makeRecord(partial: Partial<RawRecord> & Pick<RawRecord, 'id' | 'text'>): RawRecord {
  return {
    kind: 'private',
    conversationName: '奈奈',
    sender: '奈奈',
    dateTime: '2026-12-26 10:00:00',
    time: '10:00',
    floor: 1,
    roleCode: 1,
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    ...partial,
  };
}

function state(records: unknown[]): unknown {
  return { records, ignoredIds: [] };
}

/** view-model 单测用的本机用户消息（与 SentUserMessage 同形状）。 */
function localView(
  partial: Partial<MessageManagerLocalMessage> & Pick<MessageManagerLocalMessage, 'id' | 'text'>,
): MessageManagerLocalMessage {
  return {
    kind: 'private',
    conversationName: '遇露',
    time: '10:30',
    dateTime: '2026-12-26 10:30:00',
    createdAt: 1_796_000_000_000,
    avatar: 'char-a.png',
    ...partial,
  };
}

interface SaveLocalInput {
  id: string;
  kind?: 'private' | 'group';
  conversationName?: string;
  text: string;
  time: string;
  dateTime: string;
  avatar?: string;
}

/** 通过真实 outgoing-store 保存一条本机用户消息（写 localStorage）。 */
function saveLocalMsg(input: SaveLocalInput): SentUserMessage {
  return saveSentUserMessage({
    id: input.id,
    chatCode: '0001',
    kind: input.kind ?? 'private',
    conversationName: input.conversationName ?? '遇露',
    text: input.text,
    time: input.time,
    dateTime: input.dateTime,
    floor: 3,
    createdAt: new Date(input.dateTime.replace(' ', 'T')).getTime(),
    avatar: input.avatar ?? 'char-a.png',
    chatId: 'chat-1',
  });
}

function setState(records: unknown[]): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'a', name: '遇露', nickname: '遇露', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { messages: { records, ignoredIds: [], createdAt: 0, updatedAt: 0 } },
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

interface MessagesModuleFixture {
  records: Array<Record<string, unknown>>;
  ignoredIds: string[];
  lastDeleted?: { at: number; records: Array<Record<string, unknown>>; ignoredIds: string[] };
}

function messagesModule(): MessagesModuleFixture {
  return (phoneStore.state as unknown as { modules: { messages: MessagesModuleFixture } }).modules.messages;
}

function storedLocalIds(): string[] {
  try {
    const raw = localStorage.getItem(SENT_USER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ id?: unknown }>;
    return Array.isArray(parsed) ? parsed.map(item => String(item.id ?? '')) : [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// view-model 单测
// ---------------------------------------------------------------------------

describe('消息管理 view-model · 本机用户消息合并', () => {
  it('把当前角色的本机用户消息与总账记录按时间倒序合并，本机行标记为「我」/本机/非未读', () => {
    const records = [
      makeRecord({ id: REC_1, text: '早上好', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: REC_2, text: '在吗', dateTime: '2026-12-26 10:10:00', time: '10:10', unread: true }),
    ];
    const locals = [
      localView({ id: LOCAL_1, kind: 'private', conversationName: '遇露', text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' }),
      localView({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '我带了相机', time: '10:40', dateTime: '2026-12-26 10:40:00' }),
    ];
    const model = buildMessageManagerViewModel(state(records), 50, {}, locals);

    expect(model.readable).toBe(true);
    expect(model.filtered).toBe(false);
    expect(model.total).toBe(2);
    expect(model.localTotal).toBe(2);
    expect(model.combinedTotal).toBe(4);
    expect(model.matched).toBe(4);
    expect(model.matchedRecords).toBe(2);
    expect(model.matchedLocal).toBe(2);
    expect(model.rows.map(row => row.id)).toEqual([LOCAL_2, LOCAL_1, REC_2, REC_1]);

    const localRow = model.rows[0]!;
    expect(localRow.local).toBe(true);
    expect(localRow.sender).toBe('我');
    expect(localRow.unread).toBe(false);
    expect(localRow.kindLabel).toBe('群聊');
    expect(localRow.conversation).toBe('摄影社');
    expect(localRow.timeLabel).toBe('2026-12-26 10:40');
    expect(localRow.summary).toBe('我带了相机');
    expect(localRow.fullText).toBe('我带了相机');

    expect(model.rows[2]!.local).toBe(false);
    expect(model.rows[2]!.unread).toBe(true);
    expect(model.rows[3]!.local).toBe(false);
  });

  it('同 20 位编号以 records 为准去重（AI 转写/复述不重复），重复的本机条目只留第一条', () => {
    const shared = LOCAL_1;
    const records = [
      makeRecord({
        id: shared, text: '转写：刚出门，马上到', sender: '我', roleCode: 0,
        conversationName: '遇露', dateTime: '2026-12-26 10:30:00', time: '10:30',
      }),
    ];
    const locals = [
      localView({ id: shared, text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' }),
      localView({ id: LOCAL_2, text: '只出现一次', time: '10:40', dateTime: '2026-12-26 10:40:00' }),
      localView({ id: LOCAL_2, text: '重复的本机条目', time: '10:40', dateTime: '2026-12-26 10:40:00' }),
    ];
    const model = buildMessageManagerViewModel(state(records), 50, {}, locals);

    expect(model.total).toBe(1);
    expect(model.localTotal).toBe(1);
    expect(model.combinedTotal).toBe(2);
    expect(model.rows.map(row => row.id)).toEqual([LOCAL_2, shared]);
    expect(model.rows[0]!.local).toBe(true);
    expect(model.rows[0]!.summary).toBe('只出现一次');
    const sharedRow = model.rows[1]!;
    expect(sharedRow.local).toBe(false);
    expect(sharedRow.sender).toBe('我');
    expect(sharedRow.summary).toBe('转写：刚出门，马上到');

    // 搜索同编号也只命中总账那条；localTotal 已去掉被总账覆盖的副本。
    const found = buildMessageManagerViewModel(state(records), 50, { query: shared }, locals);
    expect(found.rows).toHaveLength(1);
    expect(found.rows[0]!.local).toBe(false);
    expect(found.matchedRecords).toBe(1);
    expect(found.matchedLocal).toBe(0);
    expect(found.localTotal).toBe(1);
  });

  it('搜索「我」/编号/会话/正文都能命中本机用户消息；总账记录仍按原范围命中', () => {
    const records = [makeRecord({ id: REC_1, text: '晚上好', dateTime: '2026-12-26 10:00:00', time: '10:00' })];
    const locals = [
      localView({ id: LOCAL_1, kind: 'private', conversationName: '遇露', text: '明天一起去书店吧', time: '10:30', dateTime: '2026-12-26 10:30:00' }),
      localView({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '周末外拍', time: '10:40', dateTime: '2026-12-26 10:40:00' }),
    ];

    // 搜索「我」：本机消息发言人固定为「我」，两条都命中；总账里没有含「我」的记录。
    const byMe = buildMessageManagerViewModel(state(records), 50, { query: '我' }, locals);
    expect(byMe.rows.map(row => row.id)).toEqual([LOCAL_2, LOCAL_1]);
    expect(byMe.matched).toBe(2);
    expect(byMe.matchedRecords).toBe(0);
    expect(byMe.matchedLocal).toBe(2);
    expect(byMe.filtered).toBe(true);
    // 首尾空白忽略
    expect(buildMessageManagerViewModel(state(records), 50, { query: ' 我 ' }, locals).matched).toBe(2);

    // 编号片段（本机 20 位编号里的 10:30 → 1030；总账 REC_1 的编号是 10:00:00，不含 1030）
    expect(buildMessageManagerViewModel(state(records), 50, { query: '1030' }, locals).rows.map(row => row.id)).toEqual([LOCAL_1]);
    // 会话名
    expect(buildMessageManagerViewModel(state(records), 50, { query: '摄影社' }, locals).rows.map(row => row.id)).toEqual([LOCAL_2]);
    // 正文
    expect(buildMessageManagerViewModel(state(records), 50, { query: '书店' }, locals).rows.map(row => row.id)).toEqual([LOCAL_1]);
    // 总账正文/会话仍能搜到（且不会误带本机消息）
    expect(buildMessageManagerViewModel(state(records), 50, { query: '晚上好' }, locals).rows.map(row => row.id)).toEqual([REC_1]);
    expect(buildMessageManagerViewModel(state(records), 50, { query: '奈奈' }, locals).rows.map(row => row.id)).toEqual([REC_1]);
    // 不存在的关键词：total/localTotal 保留，matched 为 0
    const none = buildMessageManagerViewModel(state(records), 50, { query: '不存在的内容xyz' }, locals);
    expect(none).toMatchObject({ total: 1, localTotal: 2, combinedTotal: 3, matched: 0, matchedRecords: 0, matchedLocal: 0, rows: [], hasMore: false, filtered: true });
  });

  it('私聊/群聊筛选包含本机消息；「只看未读」只筛总账未读记录，排除全部本机消息', () => {
    const records = [
      makeRecord({ id: REC_1, text: '早上好', kind: 'private', conversationName: '奈奈', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: REC_2, text: '在吗', kind: 'private', conversationName: '遇露', dateTime: '2026-12-26 10:10:00', time: '10:10', unread: true }),
      makeRecord({ id: REC_3, text: '周末外拍', kind: 'group', conversationName: '摄影社', dateTime: '2026-12-26 10:20:00', time: '10:20', unread: true }),
    ];
    const locals = [
      localView({ id: LOCAL_1, kind: 'private', conversationName: '遇露', text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' }),
      localView({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '我带了相机', time: '10:40', dateTime: '2026-12-26 10:40:00' }),
    ];

    const privateModel = buildMessageManagerViewModel(state(records), 50, { kind: 'private' }, locals);
    expect(privateModel.rows.map(row => row.id)).toEqual([LOCAL_1, REC_2, REC_1]);
    expect(privateModel.matchedRecords).toBe(2);
    expect(privateModel.matchedLocal).toBe(1);
    expect(privateModel.total).toBe(3);
    expect(privateModel.localTotal).toBe(2);

    const groupModel = buildMessageManagerViewModel(state(records), 50, { kind: 'group' }, locals);
    expect(groupModel.rows.map(row => row.id)).toEqual([LOCAL_2, REC_3]);
    expect(groupModel.matchedRecords).toBe(1);
    expect(groupModel.matchedLocal).toBe(1);

    // 只看未读：本机消息 unread=false → 全部排除（即使正文/发言人含「我」）。
    const unreadModel = buildMessageManagerViewModel(state(records), 50, { unreadOnly: true }, locals);
    expect(unreadModel.rows.map(row => row.id)).toEqual([REC_3, REC_2]);
    expect(unreadModel.rows.every(row => !row.local)).toBe(true);
    expect(unreadModel.matched).toBe(2);
    expect(unreadModel.matchedRecords).toBe(2);
    expect(unreadModel.matchedLocal).toBe(0);
    expect(unreadModel.total).toBe(3);
    expect(unreadModel.localTotal).toBe(2);
    expect(unreadModel.combinedTotal).toBe(5);

    // 只看未读 + 群聊 + 搜索「我」：本机群消息也被排除 → 空结果
    const combo = buildMessageManagerViewModel(state(records), 50, { unreadOnly: true, kind: 'group', query: '我' }, locals);
    expect(combo.rows).toEqual([]);
    expect(combo.matched).toBe(0);
    // 群聊 + 搜索「我」（不带只看未读）→ 命中本机群消息
    expect(buildMessageManagerViewModel(state(records), 50, { kind: 'group', query: '我' }, locals).rows.map(row => row.id)).toEqual([LOCAL_2]);
  });

  it('limit/加载更多作用在合并后的列表上，hasMore 与 matched 含本机消息，total 只算总账', () => {
    const records = [
      makeRecord({ id: REC_1, text: 'r1', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: REC_2, text: 'r2', dateTime: '2026-12-26 10:20:00', time: '10:20' }),
      makeRecord({ id: REC_3, text: 'r3', dateTime: '2026-12-26 10:40:00', time: '10:40' }),
    ];
    const locals = [
      localView({ id: LOCAL_1, text: 'l1', time: '10:10', dateTime: '2026-12-26 10:10:00' }),
      localView({ id: LOCAL_2, text: 'l2', time: '10:30', dateTime: '2026-12-26 10:30:00' }),
    ];

    const page1 = buildMessageManagerViewModel(state(records), 2, {}, locals);
    expect(page1.matched).toBe(5);
    expect(page1.rows.map(row => row.id)).toEqual([REC_3, LOCAL_2]);
    expect(page1.hasMore).toBe(true);
    expect([page1.total, page1.localTotal, page1.combinedTotal]).toEqual([3, 2, 5]);

    const page2 = buildMessageManagerViewModel(state(records), 4, {}, locals);
    expect(page2.rows.map(row => row.id)).toEqual([REC_3, LOCAL_2, REC_2, LOCAL_1]);
    expect(page2.hasMore).toBe(true);
    expect(page2.rows.map(row => row.local)).toEqual([false, true, false, true]);

    const all = buildMessageManagerViewModel(state(records), 5, {}, locals);
    expect(all.rows.map(row => row.id)).toEqual([REC_3, LOCAL_2, REC_2, LOCAL_1, REC_1]);
    expect(all.hasMore).toBe(false);

    // 筛选后仍按合并列表匹配数判断 hasMore（本机消息被过滤掉时不占名额）
    const onlyLocalQuery = buildMessageManagerViewModel(state(records), 1, { query: 'l' }, locals);
    expect(onlyLocalQuery.matched).toBe(2);
    expect(onlyLocalQuery.matchedLocal).toBe(2);
    expect(onlyLocalQuery.matchedRecords).toBe(0);
    expect(onlyLocalQuery.rows).toHaveLength(1);
    expect(onlyLocalQuery.rows[0]!.local).toBe(true);
    expect(onlyLocalQuery.hasMore).toBe(true);
  });

  it('仅本机消息、空态、坏状态与损坏的本机条目都能安全处理', () => {
    const locals = [localView({ id: LOCAL_1, text: '只有本机消息', time: '10:30', dateTime: '2026-12-26 10:30:00' })];

    // 总账为空但本机有消息：仍可读、可显示；total 仍为 0，本机单独计数。
    const localOnly = buildMessageManagerViewModel({ records: [] }, 50, {}, locals);
    expect(localOnly).toMatchObject({
      readable: true, total: 0, localTotal: 1, combinedTotal: 1,
      matched: 1, matchedRecords: 0, matchedLocal: 1, hasMore: false, filtered: false,
    });
    expect(localOnly.rows).toHaveLength(1);
    expect(localOnly.rows[0]!.local).toBe(true);

    // moduleState 尚未加载（null）时也能显示本机消息。
    const nullState = buildMessageManagerViewModel(null, 50, {}, locals);
    expect(nullState.readable).toBe(true);
    expect(nullState.rows).toHaveLength(1);

    // 总账和本机都为空。
    const empty = buildMessageManagerViewModel({ records: [] }, 50, { query: 'x' }, []);
    expect(empty).toMatchObject({
      readable: true, total: 0, localTotal: 0, combinedTotal: 0,
      matched: 0, matchedRecords: 0, matchedLocal: 0, rows: [], hasMore: false, filtered: true,
    });

    // 总账格式无法识别：沿用原语义 readable=false；不列出本机消息，也不改任何数据。
    const broken = buildMessageManagerViewModel('bad-state', 50, {}, locals);
    expect(broken.readable).toBe(false);
    expect(broken.rows).toEqual([]);
    expect(broken.total).toBe(0);
    expect(broken.localTotal).toBe(0);
    expect(broken.combinedTotal).toBe(0);

    // 损坏的本机条目（非对象 / 空编号等）被忽略，不影响其它好的条目。
    const junk = [
      null,
      'oops',
      { text: '没有编号' },
      { id: '', text: '空编号' },
      localView({ id: LOCAL_2, text: '好的条目', time: '10:40', dateTime: '2026-12-26 10:40:00' }),
    ] as unknown as MessageManagerLocalMessage[];
    const safe = buildMessageManagerViewModel({ records: [] }, 50, {}, junk);
    expect(safe.localTotal).toBe(1);
    expect(safe.rows.map(row => row.id)).toEqual([LOCAL_2]);
  });

  it('本机消息缺 dateTime 时按 createdAt / 编号兜底排序与时间标签', () => {
    const createdAt = new Date(2026, 11, 26, 10, 30, 0).getTime();
    const locals = [
      localView({ id: LOCAL_1, text: '有 dateTime', time: '10:20', dateTime: '2026-12-26 10:20:00' }),
      localView({ id: LOCAL_2, text: '只有 createdAt', time: '', dateTime: '', createdAt }),
    ];
    const model = buildMessageManagerViewModel({ records: [] }, 50, {}, locals);
    expect(model.rows.map(row => row.id)).toEqual([LOCAL_2, LOCAL_1]);
    expect(model.rows[0]!.timeLabel).toBe('2026-12-26 10:30');
    expect(model.rows[1]!.timeLabel).toBe('2026-12-26 10:20');
  });
});

describe('outgoing-store → view-model 对接（按角色 avatar 归属）', () => {
  it('getSentUserMessagesForCharacter 只取当前角色的本机消息；avatar 为空时取全部', () => {
    saveLocalMsg({ id: LOCAL_1, text: 'char-a 第一条', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    saveLocalMsg({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: 'char-a 第二条', time: '10:40', dateTime: '2026-12-26 10:40:00' });
    saveLocalMsg({ id: LOCAL_B, text: 'char-b 的消息', time: '10:50', dateTime: '2026-12-26 10:50:00', avatar: 'char-b.png' });

    expect(getSentUserMessagesForCharacter('char-a.png').map(item => item.id)).toEqual([LOCAL_1, LOCAL_2]);
    expect(getSentUserMessagesForCharacter('char-b.png').map(item => item.id)).toEqual([LOCAL_B]);
    expect(getSentUserMessagesForCharacter('')).toHaveLength(3);

    const forA = buildMessageManagerViewModel({ records: [] }, 50, {}, getSentUserMessagesForCharacter('char-a.png'));
    expect(forA.localTotal).toBe(2);
    expect(forA.rows.map(row => row.id)).toEqual([LOCAL_2, LOCAL_1]);
    expect(forA.rows.every(row => row.local)).toBe(true);
    expect(sentUserMessages).toHaveLength(3);
  });
});

// ---------------------------------------------------------------------------
// 消息管理 UI（真实挂载 View.vue + 真实 outgoing-store / messages 服务）
// ---------------------------------------------------------------------------

let app: VueApp | null = null;

async function mountView(): Promise<HTMLElement> {
  const host = document.createElement('div');
  document.body.appendChild(host);
  app = createApp(MessageManagerView);
  app.mount(host);
  await nextTick();
  await nextTick();
  return host;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

function check(el: HTMLInputElement, checked: boolean): void {
  el.checked = checked;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function articleIds(root: ParentNode): string[] {
  return [...root.querySelectorAll<HTMLElement>('article')].map(el => el.getAttribute('data-message-id') ?? '');
}

function selectBox(root: ParentNode, id: string): HTMLInputElement {
  const el = root.querySelector<HTMLInputElement>(`[data-sp-test="mm-select"][data-message-id="${id}"]`);
  if (!el) throw new Error(`missing select checkbox for ${id}`);
  return el;
}

function deleteButton(root: ParentNode, id: string): HTMLButtonElement {
  const el = root.querySelector<HTMLButtonElement>(`[data-sp-test="delete-message"][data-message-id="${id}"]`);
  if (!el) throw new Error(`missing delete button for ${id}`);
  return el;
}

beforeEach(() => {
  stopStore();
  document.body.innerHTML = '';
  try {
    localStorage.clear();
  } catch {
    // ignore
  }
  resetSentUserMessages();
  phoneStore.character = { avatar: 'char-a.png', name: '测试角色', data: { extensions: {} } } as never;
});

afterEach(() => {
  if (app) {
    app.unmount();
    app = null;
  }
  stopStore();
  phoneStore.character = null;
  phoneStore.state = null;
  resetSentUserMessages();
  try {
    localStorage.clear();
  } catch {
    // ignore
  }
  document.body.innerHTML = '';
});

describe('消息管理 UI · 本机用户消息的显示、徽标与计数', () => {
  it('显示当前角色的本机用户消息（本机徽标/我/说明/计数），同编号以 records 为准去重', async () => {
    const SHARED = '00042612261025000001';
    setState([
      makeRecord({ id: REC_1, kind: 'private', conversationName: '奈奈', sender: '奈奈', text: '早上好', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: SHARED, kind: 'private', conversationName: '遇露', sender: '我', text: '转写：刚出门，马上到', dateTime: '2026-12-26 10:25:00', time: '10:25', floor: 2, roleCode: 0 }),
    ]);
    saveLocalMsg({ id: LOCAL_1, kind: 'private', conversationName: '遇露', text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    saveLocalMsg({ id: SHARED, kind: 'private', conversationName: '遇露', text: '刚出门，马上到（本机副本）', time: '10:25', dateTime: '2026-12-26 10:25:00' });
    saveLocalMsg({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '我带了相机', time: '10:40', dateTime: '2026-12-26 10:40:00' });
    saveLocalMsg({ id: LOCAL_B, kind: 'private', conversationName: '奈奈', text: '别的角色的本机消息', time: '10:50', dateTime: '2026-12-26 10:50:00', avatar: 'char-b.png' });

    const root = await mountView();

    // 总账 2 条（含 1 条转写）+ 本机 2 条（SHARED 被总账去重；char-b 不属于当前角色）→ 4 条。
    expect(articleIds(root)).toEqual([LOCAL_2, LOCAL_1, SHARED, REC_1]);
    expect(root.querySelectorAll('[data-sp-test="mm-local-row"]')).toHaveLength(2);
    expect(root.querySelectorAll('[data-sp-test="message-manager-row"]')).toHaveLength(2);

    const localRows = [...root.querySelectorAll<HTMLElement>('[data-sp-test="mm-local-row"]')];
    for (const row of localRows) {
      expect(row.getAttribute('data-local')).toBe('1');
      expect(row.getAttribute('data-message-id')).toBeTruthy();
      expect(row.querySelector('[data-sp-test="mm-local-badge"]')?.textContent).toContain('本机');
      expect(row.querySelector('[data-sp-test="mm-local-sender"]')?.textContent).toContain('我');
      expect(row.querySelector('[data-sp-test="mm-unread-tag"]')).toBeFalsy();
    }
    // SHARED：只显示总账那条（records 为准），不带本机徽标；本机副本文字不出现。
    const sharedArticle = root.querySelector<HTMLElement>(`article[data-message-id="${SHARED}"]`);
    expect(sharedArticle?.getAttribute('data-sp-test')).toBe('message-manager-row');
    expect(sharedArticle?.getAttribute('data-local')).toBe('0');
    expect(sharedArticle?.textContent).toContain('转写：刚出门，马上到');
    expect(sharedArticle?.textContent).not.toContain('本机副本');
    expect(sharedArticle?.querySelector('[data-sp-test="mm-local-badge"]')).toBeFalsy();
    // 别的角色的本机消息不显示。
    expect(root.textContent).not.toContain('别的角色的本机消息');

    // 计数：总账 2 · 本机用户消息 2；总账数字只算总账。
    expect(q(root, 'mm-total').textContent).toContain('2');
    expect(q(root, 'mm-total-count').textContent).toContain('总账 2 条');
    expect(q(root, 'mm-local-count').textContent).toContain('本机用户消息 2 条');
    expect(q(root, 'mm-local-count').textContent).toContain('不计入总账');
    const count = q(root, 'mm-count').textContent ?? '';
    expect(count).toContain('显示 4 / 4');
    expect(count).toContain('总账 2');
    expect(count).toContain('本机用户消息 2');

    // 本机保存说明：徽标/说明/只移除本机副本/不算未读。
    const note = q(root, 'mm-local-note').textContent ?? '';
    expect(note).toContain('只移除本机副本');
    expect(note).toContain('不计入总账');
    expect(note).toContain('不算未读');
    expect(note).toContain('不写入消息总账和角色卡');

    // 本机消息没有进入总账、也没有被写进角色卡状态。
    expect(messagesModule().records.map(record => record.id)).toEqual([REC_1, SHARED]);
    expect(sentUserMessages).toHaveLength(4);
    expect(storedLocalIds()).toHaveLength(4);
    expect((phoneStore.character as unknown as { data: { extensions: Record<string, unknown> } }).data.extensions.smallphone).toBeUndefined();
  });

  it('搜索（编号/会话/正文/「我」）、私聊/群聊与「只看未读」对本机用户消息生效', async () => {
    setState([
      makeRecord({ id: REC_1, kind: 'private', conversationName: '奈奈', sender: '奈奈', text: '早上好', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: REC_2, kind: 'private', conversationName: '遇露', sender: '遇露', text: '在吗', dateTime: '2026-12-26 10:10:00', time: '10:10', unread: true }),
      makeRecord({ id: REC_3, kind: 'group', conversationName: '摄影社', sender: '张鹏', text: '周末外拍', dateTime: '2026-12-26 10:20:00', time: '10:20', unread: true }),
    ]);
    saveLocalMsg({ id: LOCAL_1, kind: 'private', conversationName: '遇露', text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    saveLocalMsg({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '我带了相机', time: '10:40', dateTime: '2026-12-26 10:40:00' });

    const root = await mountView();
    expect(articleIds(root)).toEqual([LOCAL_2, LOCAL_1, REC_3, REC_2, REC_1]);

    const search = q<HTMLInputElement>(root, 'mm-search');
    const searchFor = async (value: string): Promise<void> => {
      search.value = value;
      search.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
    };

    // 搜索「我」：命中本机消息（发言人固定为「我」）；总账里没有含「我」的记录。
    await searchFor('我');
    expect(articleIds(root)).toEqual([LOCAL_2, LOCAL_1]);
    expect(q(root, 'mm-count').textContent).toContain('匹配 2 条');
    expect(q(root, 'mm-count').textContent).toContain('总账 0');
    expect(q(root, 'mm-count').textContent).toContain('本机用户消息 2');
    // 编号片段
    await searchFor('1030');
    expect(articleIds(root)).toEqual([LOCAL_1]);
    // 会话名（本机群聊 + 总账群聊都命中）
    await searchFor('摄影社');
    expect(articleIds(root)).toEqual([LOCAL_2, REC_3]);
    // 正文
    await searchFor('相机');
    expect(articleIds(root)).toEqual([LOCAL_2]);
    // 总账正文仍能搜到
    await searchFor('早上好');
    expect(articleIds(root)).toEqual([REC_1]);
    await searchFor('');
    expect(articleIds(root)).toEqual([LOCAL_2, LOCAL_1, REC_3, REC_2, REC_1]);

    // 群聊筛选包含本机群消息
    q<HTMLButtonElement>(root, 'mm-kind-group').click();
    await nextTick();
    expect(articleIds(root)).toEqual([LOCAL_2, REC_3]);
    // 私聊筛选包含本机私聊
    q<HTMLButtonElement>(root, 'mm-kind-private').click();
    await nextTick();
    expect(articleIds(root)).toEqual([LOCAL_1, REC_2, REC_1]);

    // 切回全部后「只看未读」：本机消息不算未读，全部排除。
    q<HTMLButtonElement>(root, 'mm-kind-all').click();
    await nextTick();
    check(q<HTMLInputElement>(root, 'mm-unread-only'), true);
    await nextTick();
    expect(articleIds(root)).toEqual([REC_3, REC_2]);
    expect(root.querySelectorAll('[data-sp-test="mm-local-row"]')).toHaveLength(0);

    // 只看未读 + 群聊 + 搜「我」：本机群消息也被排除 → 空结果，空态说明「只看未读」不含本机。
    q<HTMLButtonElement>(root, 'mm-kind-group').click();
    await nextTick();
    await searchFor('我');
    expect(articleIds(root)).toEqual([]);
    expect(root.textContent).toContain('没有符合条件的消息');
    expect(root.textContent).toContain('只看未读');
    expect(root.textContent).toContain('不包含本机用户消息');
  });

  it('合并后的列表按时间倒序分页：加载更多把更早的总账记录与本机用户消息一起显示', async () => {
    const records = Array.from({ length: 55 }, (_, index) => {
      const floor = (index + 1).toString(16).toUpperCase().padStart(4, '0');
      const second = String(index).padStart(2, '0');
      const isPrivate = index % 2 === 0;
      return makeRecord({
        id: `${floor}2612241200${second}01`,
        kind: isPrivate ? 'private' : 'group',
        conversationName: isPrivate ? '奈奈' : '摄影社',
        sender: isPrivate ? '奈奈' : '张鹏',
        text: `历史消息 ${index}`,
        dateTime: `2026-12-24 12:00:${second}`,
        time: '12:00',
        floor: index + 1,
      });
    });
    setState(records);
    // 本机消息比全部总账记录都新 → 排在最上面，第一页就应出现。
    const NEWEST_LOCAL = '00042612241259000001';
    saveLocalMsg({ id: NEWEST_LOCAL, text: '最新的一条本机消息', time: '12:59', dateTime: '2026-12-24 12:59:00' });

    const root = await mountView();
    expect(root.querySelectorAll('article')).toHaveLength(50);
    expect(articleIds(root)[0]).toBe(NEWEST_LOCAL);
    expect(q(root, 'mm-count').textContent).toContain('显示 50 / 56');
    expect(q(root, 'mm-count').textContent).toContain('总账 55');
    expect(q(root, 'mm-count').textContent).toContain('本机用户消息 1');
    expect(q(root, 'mm-load-more').textContent).toContain('再显示 50 条');

    q<HTMLButtonElement>(root, 'mm-load-more').click();
    await nextTick();
    expect(root.querySelectorAll('article')).toHaveLength(56);
    expect(articleIds(root)[0]).toBe(NEWEST_LOCAL);
    expect(articleIds(root)[55]).toBe(records[0]!.id);
    expect(root.querySelector('[data-sp-test="mm-load-more"]')).toBeFalsy();
    expect(q(root, 'mm-count').textContent).toContain('显示 56 / 56');
  });
});

describe('消息管理 UI · 本机用户消息删除', () => {
  it('单条删除两步确认：只调 removeSentUserMessage，只移除本机副本（localStorage 同步），records/角色卡不变且不进撤销快照', async () => {
    setState([
      makeRecord({ id: REC_1, text: '早上好', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: REC_2, text: '在吗', dateTime: '2026-12-26 10:10:00', time: '10:10' }),
    ]);
    saveLocalMsg({ id: LOCAL_1, kind: 'private', conversationName: '遇露', text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    saveLocalMsg({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '我带了相机', time: '10:40', dateTime: '2026-12-26 10:40:00' });

    const root = await mountView();
    const recordsBefore = JSON.stringify(messagesModule().records);
    expect(storedLocalIds()).toEqual([LOCAL_1, LOCAL_2]);

    // 先勾选这条本机消息，验证删除后勾选状态被清理。
    check(selectBox(root, LOCAL_1), true);
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 1 条');

    // 第一次点击「删除」：只进入确认态，不删本机、不删总账。
    deleteButton(root, LOCAL_1).click();
    await nextTick();
    expect(sentUserMessages.map(item => item.id)).toEqual([LOCAL_1, LOCAL_2]);
    expect(storedLocalIds()).toEqual([LOCAL_1, LOCAL_2]);
    expect(messagesModule().records).toHaveLength(2);
    expect(deleteButton(root, LOCAL_1).textContent).toContain('确认删除');
    const hint = q(root, 'delete-hint').textContent ?? '';
    expect(hint).toContain('只移除本机副本');
    expect(hint).toContain('不改聊天正文');
    expect(hint).toContain('不能恢复');
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).toBeFalsy();

    // 再点一次「确认删除」：真正删除。
    deleteButton(root, LOCAL_1).click();
    await nextTick();

    // 1) 本机副本即时移除：内存 + localStorage 同步；另一条本机消息保留。
    expect(sentUserMessages.map(item => item.id)).toEqual([LOCAL_2]);
    expect(storedLocalIds()).toEqual([LOCAL_2]);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toContain(LOCAL_2);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).not.toContain(LOCAL_1);
    expect(articleIds(root)).toEqual([LOCAL_2, REC_2, REC_1]);
    expect(root.querySelector(`[data-sp-test="mm-local-row"][data-message-id="${LOCAL_1}"]`)).toBeFalsy();

    // 2) 只移除本机副本：总账 records 内容/条数一字不动；无墓碑、无撤销快照、无「可撤销」条。
    expect(JSON.stringify(messagesModule().records)).toBe(recordsBefore);
    expect(messagesModule().records).toHaveLength(2);
    expect(messagesModule().ignoredIds).toEqual([]);
    expect(messagesModule().lastDeleted).toBeUndefined();
    expect(getPendingUndo()).toBeNull();
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).toBeFalsy();
    // 3) 角色卡对象未被改动。
    expect((phoneStore.character as unknown as { data: { extensions: Record<string, unknown> } }).data.extensions.smallphone).toBeUndefined();

    // 4) 提示明确「只移除本机副本」；确认态/勾选/错误等 UI 状态清理干净。
    const notice = q(root, 'mm-local-notice').textContent ?? '';
    expect(notice).toContain(LOCAL_1);
    expect(notice).toContain('只移除本机副本');
    expect(notice).toContain('不进撤销快照');
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 0 条');
    expect(root.querySelector('[data-sp-test="mm-batch-delete"]')).toBeFalsy();
    expect(root.querySelector('[data-sp-test="delete-hint"]')).toBeFalsy();
    expect(root.querySelector('[data-sp-test="delete-error"]')).toBeFalsy();
    expect(root.querySelector('[data-sp-test="mm-batch-notice"]')).toBeFalsy();

    // 5) 计数即时更新：总账 2 · 本机 1。
    expect(q(root, 'mm-count').textContent).toContain('显示 3 / 3');
    expect(q(root, 'mm-count').textContent).toContain('总账 2');
    expect(q(root, 'mm-local-count').textContent).toContain('本机用户消息 1 条');
    expect(q(root, 'mm-total').textContent).toContain('2');
    expect(root.querySelectorAll('[data-sp-test="mm-local-row"]')).toHaveLength(1);
  });

  it('批量删除勾选的本机用户消息：两步确认、可取消、只移除本机副本，不进撤销快照', async () => {
    setState([makeRecord({ id: REC_1, text: '早上好', dateTime: '2026-12-26 10:00:00', time: '10:00' })]);
    saveLocalMsg({ id: LOCAL_1, text: '刚出门，马上到', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    saveLocalMsg({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '我带了相机', time: '10:40', dateTime: '2026-12-26 10:40:00' });

    const root = await mountView();
    check(selectBox(root, LOCAL_1), true);
    check(selectBox(root, LOCAL_2), true);
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 2 条');

    // 第一次点击只进入待确认；取消不删。
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    expect(q(root, 'mm-batch-hint').textContent).toContain('确认删除 2 条');
    expect(q(root, 'mm-batch-hint').textContent).toContain('只移除本机副本');
    expect(sentUserMessages).toHaveLength(2);
    expect(messagesModule().records).toHaveLength(1);
    q<HTMLButtonElement>(root, 'mm-batch-cancel').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="mm-batch-hint"]')).toBeFalsy();
    expect(sentUserMessages).toHaveLength(2);

    // 再点两次：真正删除。
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();

    // 两条本机消息都从内存 + localStorage 移除（最后一条移除后键也清掉）。
    expect(sentUserMessages).toHaveLength(0);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toBeNull();
    expect(storedLocalIds()).toEqual([]);
    expect(root.querySelectorAll('[data-sp-test="mm-local-row"]')).toHaveLength(0);
    expect(articleIds(root)).toEqual([REC_1]);
    // 总账一条不动，也不产生墓碑 / 撤销快照。
    expect(messagesModule().records).toHaveLength(1);
    expect(messagesModule().ignoredIds).toEqual([]);
    expect(messagesModule().lastDeleted).toBeUndefined();
    expect(getPendingUndo()).toBeNull();
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).toBeFalsy();
    // 提示明确「只移除本机副本」，选择/待确认状态清理干净。
    const notice = q(root, 'mm-local-notice').textContent ?? '';
    expect(notice).toContain('已移除本机用户消息 2 条');
    expect(notice).toContain('只移除本机副本');
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 0 条');
    expect(root.querySelector('[data-sp-test="mm-batch-delete"]')).toBeFalsy();
    expect(root.querySelector('[data-sp-test="mm-batch-hint"]')).toBeFalsy();
    expect(q(root, 'mm-local-count').textContent).toContain('本机用户消息 0 条');
    expect(q(root, 'mm-count').textContent).toContain('显示 1 / 1');
  });

  it('混合批量删除：总账记录走原删除/撤销快照，本机消息只移除本机副本；撤销只恢复总账记录', async () => {
    setState([
      makeRecord({ id: REC_1, text: '总账一', dateTime: '2026-12-26 10:00:00', time: '10:00' }),
      makeRecord({ id: REC_2, text: '总账二', dateTime: '2026-12-26 10:10:00', time: '10:10' }),
    ]);
    saveLocalMsg({ id: LOCAL_1, text: '本机一', time: '10:30', dateTime: '2026-12-26 10:30:00' });
    saveLocalMsg({ id: LOCAL_2, kind: 'group', conversationName: '摄影社', text: '本机二', time: '10:40', dateTime: '2026-12-26 10:40:00' });

    const root = await mountView();
    check(selectBox(root, REC_1), true);
    check(selectBox(root, LOCAL_1), true);
    check(selectBox(root, LOCAL_2), true);
    await nextTick();
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 3 条');

    // 第一次点击：待确认，什么都不删。
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();
    expect(messagesModule().records).toHaveLength(2);
    expect(sentUserMessages).toHaveLength(2);
    expect(q(root, 'mm-batch-hint').textContent).toContain('其中 2 条本机用户消息只移除本机副本');

    // 第二次点击：真正删除。
    q<HTMLButtonElement>(root, 'mm-batch-delete').click();
    await nextTick();

    // 总账记录：只删勾选的 REC_1（旧 18 位 → deleteStoredMessages → 墓碑 + 撤销快照）。
    expect(messagesModule().records.map(record => record.id)).toEqual([REC_2]);
    expect(messagesModule().ignoredIds).toEqual([REC_1]);
    expect(messagesModule().lastDeleted?.ignoredIds).toEqual([REC_1]);
    expect((messagesModule().lastDeleted?.records ?? []).map(record => record.id)).toEqual([REC_1]);
    // 本机消息：两条都移除，但不进撤销快照（快照里只有 1 条总账记录）。
    expect(sentUserMessages).toHaveLength(0);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toBeNull();
    expect(getPendingUndo()).toEqual(expect.objectContaining({ count: 1 }));

    // 撤销条只对应总账记录；本机删除提示明确「只移除本机副本」。
    expect(q(root, 'mm-undo-count').textContent).toContain('最近删除了 1 条消息');
    const notice = q(root, 'mm-local-notice').textContent ?? '';
    expect(notice).toContain('已移除本机用户消息 2 条');
    expect(notice).toContain('只移除本机副本');
    expect(q(root, 'mm-selected-count').textContent).toContain('已选 0 条');
    expect(root.querySelector('[data-sp-test="mm-batch-delete"]')).toBeFalsy();
    expect(articleIds(root)).toEqual([REC_2]);

    // 撤销两步确认：只恢复总账记录 REC_1，本机消息不会复活、localStorage 也不会回填。
    q<HTMLButtonElement>(root, 'mm-undo-delete').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'mm-undo-delete').click();
    await nextTick();
    expect(messagesModule().records.map(record => record.id).sort()).toEqual([REC_1, REC_2].sort());
    expect(messagesModule().ignoredIds).toEqual([]);
    expect(messagesModule().lastDeleted).toBeUndefined();
    expect(sentUserMessages).toHaveLength(0);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toBeNull();
    expect(root.querySelectorAll('[data-sp-test="mm-local-row"]')).toHaveLength(0);
    expect(articleIds(root)).toEqual([REC_2, REC_1]);
    expect(q(root, 'mm-undo-notice').textContent).toContain('已恢复 1 条消息');
  });

  it('本机消息在列表里时，单条总账记录仍走原删除（两步确认 + 撤销快照），不影响本机副本', async () => {
    setState([makeRecord({ id: REC_1, text: '总账记录', dateTime: '2026-12-26 10:00:00', time: '10:00' })]);
    saveLocalMsg({ id: LOCAL_1, text: '本机副本', time: '10:30', dateTime: '2026-12-26 10:30:00' });

    const root = await mountView();
    // 第一次点击：只进入确认态。
    deleteButton(root, REC_1).click();
    await nextTick();
    expect(messagesModule().records).toHaveLength(1);
    expect(q(root, 'delete-hint').textContent).not.toContain('只移除本机副本');
    // 第二次点击：走 deleteStoredMessage，写墓碑 + 撤销快照。
    deleteButton(root, REC_1).click();
    await nextTick();
    expect(messagesModule().records).toHaveLength(0);
    expect(messagesModule().ignoredIds).toEqual([REC_1]);
    expect(messagesModule().lastDeleted?.ignoredIds).toEqual([REC_1]);
    expect(getPendingUndo()).toEqual(expect.objectContaining({ count: 1 }));
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).not.toBeNull();
    // 本机副本不受影响。
    expect(sentUserMessages.map(item => item.id)).toEqual([LOCAL_1]);
    expect(storedLocalIds()).toEqual([LOCAL_1]);
    expect(articleIds(root)).toEqual([LOCAL_1]);
    expect(root.querySelector('[data-sp-test="mm-local-badge"]')).not.toBeNull();
  });
});

describe('消息管理 UI · 空态 / 仅本机消息', () => {
  it('总账为空但已有本机用户消息时仍显示列表，并讲清「总账 0 条 · 本机用户消息 1 条」', async () => {
    setState([]);
    saveLocalMsg({ id: LOCAL_1, text: '只有本机保存的消息', time: '10:30', dateTime: '2026-12-26 10:30:00' });

    const root = await mountView();
    expect(root.querySelectorAll('article')).toHaveLength(1);
    expect(root.querySelector('[data-sp-test="mm-local-row"]')).not.toBeNull();
    expect(q(root, 'mm-total').textContent).toContain('0');
    expect(q(root, 'mm-total-count').textContent).toContain('总账 0 条');
    expect(q(root, 'mm-local-count').textContent).toContain('本机用户消息 1 条');
    const count = q(root, 'mm-count').textContent ?? '';
    expect(count).toContain('显示 1 / 1');
    expect(count).toContain('总账 0');
    expect(count).toContain('本机用户消息 1');
    expect(q(root, 'mm-ledger-empty').textContent).toContain('不计入总账');
    // 仍保留扫描入口；不再显示「暂无消息记录」空态。
    expect(q(root, 'mm-scan-panel')).not.toBeNull();
    expect(root.querySelector('[data-sp-test="mm-empty-count"]')).toBeFalsy();
    expect(root.textContent).not.toContain('暂无消息记录');
  });

  it('总账和本机都为 0 时显示空态，并写清「总账 0 条 · 本机用户消息 0 条」', async () => {
    setState([]);
    const root = await mountView();
    expect(root.querySelectorAll('article')).toHaveLength(0);
    const emptyCount = q(root, 'mm-empty-count').textContent ?? '';
    expect(emptyCount).toContain('总账 0 条');
    expect(emptyCount).toContain('本机用户消息 0 条');
    expect(root.textContent).toContain('暂无消息记录');
    expect(root.querySelector('[data-sp-test="mm-scan-open-empty"]')).not.toBeNull();
  });

  it('只有本机消息时删掉最后一条：回到空态，并保留「只移除本机副本」提示', async () => {
    setState([]);
    saveLocalMsg({ id: LOCAL_1, text: '最后一条本机消息', time: '10:30', dateTime: '2026-12-26 10:30:00' });

    const root = await mountView();
    deleteButton(root, LOCAL_1).click();
    await nextTick();
    deleteButton(root, LOCAL_1).click();
    await nextTick();

    expect(sentUserMessages).toHaveLength(0);
    expect(localStorage.getItem(SENT_USER_STORAGE_KEY)).toBeNull();
    expect(root.querySelectorAll('article')).toHaveLength(0);
    const emptyCount = q(root, 'mm-empty-count').textContent ?? '';
    expect(emptyCount).toContain('总账 0 条');
    expect(emptyCount).toContain('本机用户消息 0 条');
    expect(q(root, 'mm-local-notice').textContent).toContain('只移除本机副本');
    expect(root.querySelector('[data-sp-test="mm-undo-bar"]')).toBeFalsy();
    expect(root.querySelector('[data-sp-test="delete-error"]')).toBeFalsy();
  });
});
