import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addNewFriend,
  getPeekUnreadCount,
  listNewFriendCandidates,
  listPeekConversations,
} from '../src/modules/messages/service';

/**
 * 偷看会话 / 新朋友 / 加好友（旧版「偷看」页签 + 「加好友」弹窗的能力对齐）。
 */

const { state } = vi.hoisted(() => ({
  state: {
    contacts: [] as Array<Record<string, unknown>>,
    records: [] as Array<Record<string, unknown>>,
    saves: 0,
  },
}));

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  return {
    ...actual,
    phoneStore: {
      state: {
        profile: {
          user: { name: '我', nickname: '我' },
          get contacts() {
            return state.contacts;
          },
          groups: [],
        },
        modules: {
          messages: {
            get records() {
              return state.records;
            },
          },
        },
        settings: {},
        assets: {},
      },
      activeModule: 'messages',
      visible: true,
      ready: true,
      error: null,
      saveError: null,
    },
    scheduleSave: () => {
      state.saves += 1;
    },
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

vi.mock('../src/platform/tavern', async () => {
  const actual = await vi.importActual<typeof import('../src/platform/tavern')>('../src/platform/tavern');
  return {
    ...actual,
    getContext: () => ({ chat: [], chatId: 'chat-1' }),
    onTavernEvent: () => () => {},
    isTavernAvailable: () => false,
  };
});

function record(id: string, conversationName: string, options: { kind?: string; unread?: boolean; text?: string } = {}) {
  return {
    id,
    kind: options.kind ?? 'private',
    conversationName,
    sender: conversationName.split(',')[0] ?? conversationName,
    text: options.text ?? '好久不见',
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    dateTime: '2025-09-05 21:32:00',
    time: '21:32',
    floor: 2,
    roleCode: 1,
    messageType: 'text',
    media: null,
    ...(options.unread === true ? { unread: true } : {}),
  };
}

beforeEach(() => {
  state.contacts.length = 0;
  state.records.length = 0;
  state.saves = 0;
});

describe('偷看会话（旧版 type="peek"）', () => {
  it('会话名含逗号（A,B）的私聊算偷看会话，标题是 A ⇄ B', () => {
    state.records.push(record('000125090521320001', '老猫,遇露'));
    const list = listPeekConversations();
    expect(list).toHaveLength(1);
    expect(list[0]!.title).toBe('老猫 ⇄ 遇露');
    expect(list[0]!.kind).toBe('private');
  });

  it('普通单人名私聊不算偷看', () => {
    state.records.push(record('000125090521320002', '奈奈'));
    expect(listPeekConversations()).toHaveLength(0);
  });

  it('群聊不算偷看（旧版也只有 private 与 group 里的 peek 标记才进）', () => {
    state.records.push(record('000125090521320003', '高二(3)班', { kind: 'group' }));
    expect(listPeekConversations()).toHaveLength(0);
  });

  it('同一偷看会话多条消息合并成一项，按最新编号排序', () => {
    state.records.push(
      record('000125090521320001', '老猫,遇露'),
      record('000125090521320002', '老猫,遇露'),
      record('000125090521330001', '张鹏,月月'),
    );
    const list = listPeekConversations();
    expect(list).toHaveLength(2);
    expect(list[0]!.name).toBe('张鹏,月月');
    expect(list[1]!.name).toBe('老猫,遇露');
  });

  it('未读优先排序，并有偷看未读总数', () => {
    state.records.push(
      record('000125090521320001', '老猫,遇露'),
      record('000125090521330001', '张鹏,月月', { unread: true }),
    );
    const list = listPeekConversations();
    expect(list[0]!.name).toBe('张鹏,月月');
    expect(getPeekUnreadCount()).toBe(1);
  });

  it('三段的会话名（A,B,C）不算偷看', () => {
    state.records.push(record('000125090521320001', 'A,B,C'));
    expect(listPeekConversations()).toHaveLength(0);
  });
});

describe('新朋友（旧版「新朋友」页签）', () => {
  it('私聊里有消息、联系人里没有的名字进候选', () => {
    state.contacts.push({ name: '奈奈', nickname: '奈奈', roleCode: 1 });
    state.records.push(
      record('000125090521320001', '奈奈'),
      record('000125090521320002', '转校生·阿澈'),
    );
    const list = listNewFriendCandidates();
    expect(list.map(item => item.name)).toEqual(['转校生·阿澈']);
    expect(list[0]!.added).toBe(false);
  });

  it('偷看会话不进入新朋友', () => {
    state.records.push(record('000125090521320001', '老猫,遇露'));
    expect(listNewFriendCandidates()).toHaveLength(0);
  });

  it('联系人用昵称匹配也算已添加', () => {
    state.contacts.push({ name: '阿澈', nickname: '转校生' });
    state.records.push(record('000125090521320001', '转校生'));
    expect(listNewFriendCandidates()).toHaveLength(0);
  });

  it('群聊不进入新朋友', () => {
    state.records.push(record('000125090521320001', '摄影社', { kind: 'group' }));
    expect(listNewFriendCandidates()).toHaveLength(0);
  });
});

describe('加好友', () => {
  it('正常添加：分配最小未用角色码 01', () => {
    const result = addNewFriend({ nickname: '转校生·阿澈' });
    expect(result.ok).toBe(true);
    expect(state.contacts).toHaveLength(1);
    expect(state.contacts[0]!.nickname).toBe('转校生·阿澈');
    expect(state.contacts[0]!.name).toBe('转校生·阿澈');
    expect(state.contacts[0]!.roleCode).toBe(1);
    expect(state.saves).toBe(1);
  });

  it('角色码跳过已占用的号', () => {
    state.contacts.push(
      { name: 'A', nickname: 'A', roleCode: 1 },
      { name: 'B', nickname: 'B', roleCode: 2 },
      { name: 'C', nickname: 'C', roleCode: 4 },
    );
    addNewFriend({ nickname: 'D' });
    expect(state.contacts[3]!.roleCode).toBe(3);
  });

  it('网名必填', () => {
    expect(addNewFriend({ nickname: '  ' }).ok).toBe(false);
    expect(state.contacts).toHaveLength(0);
  });

  it('重复添加被拒绝', () => {
    state.contacts.push({ name: '奈奈', nickname: '奈奈', roleCode: 1 });
    const result = addNewFriend({ nickname: '奈奈' });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('已经在联系人里');
    expect(state.contacts).toHaveLength(1);
  });

  it('姓名可空（回退网名）与可填', () => {
    addNewFriend({ nickname: '小A' });
    addNewFriend({ nickname: '小B', name: '真名B', onlineStyle: '短句' });
    expect(state.contacts[0]!.name).toBe('小A');
    expect(state.contacts[1]!.name).toBe('真名B');
    expect(state.contacts[1]!.onlineStyle).toBe('短句');
  });

  it('添加后该名字不再出现在新朋友候选里', () => {
    state.records.push(record('000125090521320001', '转校生·阿澈'));
    expect(listNewFriendCandidates()).toHaveLength(1);
    addNewFriend({ nickname: '转校生·阿澈' });
    expect(listNewFriendCandidates()).toHaveLength(0);
  });
});
