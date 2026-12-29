/**
 * V0.2 服务层测试：编号写回正文、入库幂等、同层对账、正文直删。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  setupMessageCaptureV02,
  buildNumberedFloorText,
  deleteMessageV02,
  finishDeleteV02,
  ingestPhoneMessagesV02,
} from '../src/modules/messages/v02';
import { getConversationRecords, getMessageRecords } from '../src/modules/messages/service';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';

// ---------------------------------------------------------------------------
// 酒馆上下文 mock
// ---------------------------------------------------------------------------

interface MockTavern {
  chat: Array<{ mes: string; is_user?: boolean; is_system?: boolean; send_date?: string }>;
  chatId: string;
  saves: number;
}

let mock: MockTavern;

beforeEach(() => {
  mock = { chat: [], chatId: 'test-chat.jsonl', saves: 0 };
  (globalThis as any).SillyTavern = {
    getContext: () => mock,
  };
  const state = createInitialCardState(null, 1_700_000_000_000);
  phoneStore.state = state as CardState;
  phoneStore.character = { avatar: 'test.png', name: '测试' } as never;
  phoneStore.ready = true;
});

afterEach(() => {
  delete (globalThis as any).SillyTavern;
  phoneStore.state = null;
  phoneStore.character = null;
});

function recordsOf(state: CardState | null): Array<Record<string, unknown>> {
  const records = state?.modules && (state.modules as any).messages?.records;
  return Array.isArray(records) ? records : [];
}

describe('buildNumberedFloorText（编号写回正文）', () => {
  it('头行「新」替换成实际编号；每行行首加 20 位编号', () => {
    const raw = [
      '剧情开头。',
      '<phone_message>',
      '私聊:新 主视角:00 时间:21:34',
      '名字:遇露',
      '01:你好',
      '00:这是我发的',
      '</phone_message>',
      '剧情结尾。',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 2, date: '2025-09-05', dryRun: true });
    expect(result.floorTextDirty).toBe(true);
    expect(result.nextFloorText).not.toBeNull();
    const next = result.nextFloorText!;
    expect(next).toContain('私聊:0001');
    expect(next).not.toContain('私聊:新');
    expect(next).toMatch(/000220250905213400000001 01:你好/);
    expect(next).toMatch(/000220250905213401000000 00:这是我发的/);
    expect(next).toContain('剧情开头。');
    expect(next).toContain('剧情结尾。');
    expect(next).toContain('名字:遇露');
  });

  it('纯剧情正文不产生改写', () => {
    const result = ingestPhoneMessagesV02('没有手机块的正文。', { floor: 1, date: '2025-09-05', dryRun: true });
    expect(result.floorTextDirty).toBe(false);
    expect(result.nextFloorText).toBeNull();
  });

  it('已有编号的行不再重复写编号（幂等）', () => {
    const raw = [
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:34',
      '00012509052134000001 01:已带编号',
      '02:没带编号',
      '</phone_message>',
    ].join('\n');
    const numbered = buildNumberedFloorText(raw, [
      {
        block: { raw, start: 0, end: raw.length },
        rewrittenRaw: null,
        messages: [
          { rowLine: 1, id: '00012509052134000001' },
          { rowLine: 2, id: '00012509052134010002' },
        ],
      },
    ]);
    expect(numbered).not.toBeNull();
    expect(numbered!.match(/00012509052134000001 01:已带编号/g)).toHaveLength(1);
    expect(numbered).toContain('00012509052134010002 02:没带编号');
  });
});

describe('ingestPhoneMessagesV02（入库）', () => {
  it('私聊块入库：v20 记录、聊天注册表登记、未读', () => {
    const raw = [
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:34',
      '01:你好',
      '01:在吗',
      '</phone_message>',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 1, date: '2025-09-05' });
    expect(result.added).toBe(2);
    const records = recordsOf(phoneStore.state);
    expect(records).toHaveLength(2);
    const first = records[0] as any;
    expect(first.id).toBe('000120250905213400000001');
    expect(first.v20).toBe(true);
    expect(first.chatCode).toBe('0001');
    expect(first.seq).toBe('01');
    expect(first.kind).toBe('private');
    expect(first.sender).toBe('序号01'); // 没有联系人时的兜底名
    expect(first.unread).toBe(true);
    expect(first.sourceFloor).toBe(1);
    // 聊天注册表：编号 0001 -> private 会话。
    const chats = (phoneStore.state!.modules as any).chats;
    expect(chats.entries['0001'].kind).toBe('private');
  });

  it('重复捕获幂等：不重复入库、正文编号固定后 fixedFromText=true', () => {
    const raw = [
      '<phone_message>',
      '私聊:0003 主视角:00 时间:09:00',
      '01:早安',
      '</phone_message>',
    ].join('\n');
    const first = ingestPhoneMessagesV02(raw, { floor: 1, date: '2025-09-05' });
    expect(first.added).toBe(1);
    // 第二次用「已写回编号」的正文重复捕获。
    const numbered = first.nextFloorText ?? raw;
    const second = ingestPhoneMessagesV02(numbered, { floor: 1, date: '2025-09-05' });
    expect(second.added).toBe(0);
    expect(second.updated).toBeLessThanOrEqual(1);
    expect(recordsOf(phoneStore.state)).toHaveLength(1);
    const record = recordsOf(phoneStore.state)[0] as any;
    expect(record.fixedFromText).toBe(true);
  });

  it('同楼层重新生成对账：旧版本消息被替换', () => {
    const v1 = [
      '<phone_message>',
      '私聊:0005 主视角:00 时间:10:00',
      '01:第一版',
      '</phone_message>',
    ].join('\n');
    const v2 = [
      '<phone_message>',
      '私聊:0005 主视角:00 时间:11:30',
      '01:第二版换了时间',
      '</phone_message>',
    ].join('\n');
    ingestPhoneMessagesV02(v1, { floor: 2, date: '2025-09-05' });
    expect(recordsOf(phoneStore.state)).toHaveLength(1);
    const second = ingestPhoneMessagesV02(v2, { floor: 2, date: '2025-09-05' });
    expect(second.removed).toBe(1);
    expect(second.added).toBe(1);
    const records = recordsOf(phoneStore.state);
    expect(records).toHaveLength(1);
    expect((records[0] as any).text).toBe('第二版换了时间');
  });

  it('新聊天：联系人自动登记（角色码 01 起）、头行替换', () => {
    const raw = [
      '<phone_message>',
      '私聊:新 主视角:00 时间:12:00',
      '名字:遇露',
      '01:初次见面',
      '</phone_message>',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 1, date: '2026-01-02' });
    expect(result.added).toBe(1);
    const contacts = phoneStore.state!.profile.contacts as any[];
    expect(contacts).toHaveLength(1);
    expect(contacts[0]!.nickname).toBe('遇露');
    expect(contacts[0]!.roleCode).toBe(1);
    const record = recordsOf(phoneStore.state)[0] as any;
    expect(record.sender).toBe('遇露');
    expect(record.conversationName).toBe('遇露');
    expect(record.chatCode).toBe('0001');
  });

  it('新私聊：AI 写的占位序号重映射到新人物实际分配的角色码（正文序号同步改写）', () => {
    const state = phoneStore.state!;
    for (let code = 1; code <= 4; code += 1) {
      (state.profile.contacts as any[]).push({ id: `c${code}`, name: `旧人${code}`, nickname: `旧人${code}`, roleCode: code, avatar: '', chatBg: '', dynamicBg: '' });
    }
    const raw = [
      '<phone_message>',
      '私聊:新 主视角:00 时间:12:00',
      '名字:遇露',
      '01:你好呀',
      '00:刚下课',
      '01:晚上聊',
      '</phone_message>',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 1, date: '2026-01-02' });
    expect(result.added).toBe(3);
    const contacts = state.profile.contacts as any[];
    expect(contacts.find(c => c.nickname === '遇露')!.roleCode).toBe(5);
    const records = recordsOf(state) as any[];
    expect(records.map(r => r.seq)).toEqual(['05', '00', '05']);
    expect(records[0].sender).toBe('遇露');
    expect(records[2].sender).toBe('遇露');
    // 写回正文：序号从 01 改成 05（与角色码一致，后续扫描自洽）。
    expect(result.nextFloorText).toContain('05:你好呀');
    expect(result.nextFloorText).toContain('05:晚上聊');
    expect(result.nextFloorText).not.toContain('01:你好呀');
    // 用写回后的正文再次捕获：序号仍解析为 05、sender 遇露，不再重算/不重复入库。
    const second = ingestPhoneMessagesV02(result.nextFloorText!, { floor: 1, date: '2026-01-02' });
    expect(second.added).toBe(0);
    expect((recordsOf(state)[0] as any).seq).toBe('05');
    expect((recordsOf(state)[0] as any).sender).toBe('遇露');
  });

  it('新群：群+成员登记；成员网名反解', () => {
    // 先登记两个联系人。
    (phoneStore.state!.profile.contacts as any[]).push(
      { id: 'c1', name: '老猫', nickname: '老猫', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
      { id: 'c2', name: '遇露', nickname: '遇露', roleCode: 2, avatar: '', chatBg: '', dynamicBg: '' },
    );
    const raw = [
      '<phone_message>',
      '群聊:新 主视角:00 时间:08:05',
      '群名:摄影社',
      '成员:01,02',
      '01:大家好',
      '</phone_message>',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 3, date: '2026-01-02' });
    expect(result.added).toBe(1);
    const groups = phoneStore.state!.profile.groups as any[];
    expect(groups).toHaveLength(1);
    expect(groups[0]!.name).toBe('摄影社');
    expect(groups[0]!.mainMembers).toContain('老猫');
    const record = recordsOf(phoneStore.state)[0] as any;
    expect(record.sender).toBe('老猫');
    expect(record.kind).toBe('group');
  });

  it('偷看消息：kind=peek、不计未读', () => {
    const raw = [
      '<phone_message>',
      '私聊:000C 主视角:03 时间:23:59',
      '01:她说什么',
      '03:他说这个',
      '</phone_message>',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 1, date: '2025-09-05' });
    expect(result.added).toBe(2);
    for (const record of recordsOf(phoneStore.state)) {
      expect((record as any).kind).toBe('peek');
      expect((record as any).unread).toBeUndefined();
    }
  });

  it('V0.2 记录能被 getMessageRecords / getConversationRecords 读出（roleCode 由 seq 推出；偷看 kind 归一）', () => {
    // 先有 05 号联系人遇露（否则私聊会话名回退成聊天编号）。
    (phoneStore.state!.profile.contacts as any[]).push({ id: 'c5', name: '遇露', nickname: '遇露', roleCode: 5, avatar: '', chatBg: '', dynamicBg: '' });
    // 普通私聊 + 偷看
    const raw = [
      '<phone_message>',
      '私聊:0007 主视角:00 时间:21:34',
      '05:你好呀',
      '00:刚下课',
      '</phone_message>',
      '<phone_message>',
      '私聊:000C 主视角:03 时间:23:59',
      '01:她说什么',
      '03:他说这个',
      '</phone_message>',
    ].join('\n');
    ingestPhoneMessagesV02(raw, { floor: 2, date: '2026-01-02' });
    // 归一化读取（旧 normalizeStoredMessage 要求 roleCode → 曾把 20 位记录全丢掉）。
    const all = getMessageRecords();
    expect(all).toHaveLength(4);
    const chat = getConversationRecords('private', '遇露');
    expect(chat).toHaveLength(2);
    expect(chat[0]!.roleCode).toBe(0x05);
    expect(chat[0]!.seq).toBe('05');
    expect(chat[0]!.chatCode).toBe('0007');
    expect(chat[0]!.v20).toBe(true);
    expect(chat[1]!.roleCode).toBe(0);
    // 偷看记录 kind='peek' 归一为 private（会话名「主视角,对方」由 UI 按逗号识别；无联系人时用「序号NN」）。
    const peek = getConversationRecords('private', '序号03,序号01');
    expect(peek.length).toBe(2);
    expect(peek[0]!.kind).toBe('private');
  });

  it('坏块（缺时间/坏编号）不入库也不崩', () => {
    const issues: string[] = [];
    const raw = [
      '<phone_message>私聊:0001 主视角:00</phone_message>',
      '<phone_message>私聊:0001 时间:25:99</phone_message>',
    ].join('\n');
    const result = ingestPhoneMessagesV02(raw, { floor: 1, date: '2025-09-05', onIssue: i => issues.push(i.code) });
    expect(result.added).toBe(0);
    expect(issues.length).toBeGreaterThanOrEqual(2);
  });
});

describe('删除 = 直接删楼层正文（§2.7）', () => {
  it('正文有编号行：先改正文成功，再同步总账；顺序固定', async () => {
    const raw = [
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:34',
      '01:第一条',
      '01:第二条要删',
      '</phone_message>',
    ].join('\n');
    const capture = ingestPhoneMessagesV02(raw, { floor: 1, date: '2025-09-05' });
    // 把写回编号后的正文放进 mock 楼层。
    mock.chat.push({ mes: capture.nextFloorText ?? raw, is_user: false, send_date: '2025-09-05T21:34:00' });
    const records = recordsOf(phoneStore.state);
    expect(records).toHaveLength(2);
    const targetId = (records[1] as any).id as string;

    const pending = deleteMessageV02(targetId);
    expect(pending.ok).toBe(true);
    expect(pending.pendingFloor).toBeDefined();
    // 正文还没写回前总账未动。
    expect(recordsOf(phoneStore.state)).toHaveLength(2);

    // 写回楼层（模拟 writeFloorMessage 的直接路径：改 chat[id].mes）。
    mock.chat[0]!.mes = pending.pendingFloor!.nextText;
    const finished = await finishDeleteV02(pending.pendingFloor!, targetId);
    expect(finished.ok).toBe(true);
    expect(finished.floorUpdated).toBe(true);
    expect(finished.removed).toBe(1);
    // 正文里那行没了。
    expect(mock.chat[0]!.mes).not.toContain(targetId);
    expect(mock.chat[0]!.mes).toContain('01:第一条');
    // 总账同步少了 1 条。
    expect(recordsOf(phoneStore.state)).toHaveLength(1);
  });

  it('正文里没有编号行 → 删除失败、总账不动', async () => {
    const raw = [
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:34',
      '01:没有编号的块',
      '</phone_message>',
    ].join('\n');
    mock.chat.push({ mes: raw, is_user: false, send_date: '2025-09-05T21:34:00' });
    ingestPhoneMessagesV02(raw, { floor: 1, date: '2025-09-05' });
    const records = recordsOf(phoneStore.state);
    const targetId = (records[0] as any).id as string;
    const pending = deleteMessageV02(targetId);
    expect(pending.ok).toBe(false);
    expect(pending.error).toContain('编号行');
    expect(recordsOf(phoneStore.state)).toHaveLength(1);
  });

  it('编号无效 / 楼层不存在 → 失败', () => {
    expect(deleteMessageV02('zzz').ok).toBe(false);
    expect(deleteMessageV02('00012509052134000001').ok).toBe(false); // 没有楼层
  });
});

it('时间栏按位置生效，同小时顺延一秒，删除中间层保留后续记录', () => {
  const handlers = new Map<string, () => void>();
  Object.assign(mock, { eventSource: { on: (key:string, fn:()=>void) => handlers.set(key, fn), off() {} },
    eventTypes: { MESSAGE_DELETED: 'deleted' } });
  const block = (body:string) => '<phone_message>\n私聊:0001 主视角:00 时间:18:55\n01:' + body + '\n</phone_message>';
  mock.chat.push({mes:'开场'}, {mes:'【时间：2026-02-03 03时】'+block('a')+block('b')+'【时间：2026-02-03 05时】'+block('c')}, {mes:block('d')});
  const stop = setupMessageCaptureV02();
  try {
    ingestPhoneMessagesV02(mock.chat[1]!.mes, {floor:2});
    ingestPhoneMessagesV02(mock.chat[2]!.mes, {floor:3});
    expect(recordsOf(phoneStore.state).map(r=>r.time)).toEqual(['03:00','03:00:01','05:00','05:00:01']);
    mock.chat.splice(1,1);
    handlers.get('deleted')!();
    expect(recordsOf(phoneStore.state)).toMatchObject([{text:'d',floor:2,sourceFloor:2}]);
    mock.chat.pop();
    handlers.get('deleted')!();
    expect(recordsOf(phoneStore.state)).toHaveLength(0);
  } finally { stop(); }
});
