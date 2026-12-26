import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  appendPhoneMessageBlockToLastMessage,
  buildPhoneMessageBlock,
  lastAppendableMessageId,
  mergePhoneMessageAppend,
  resolveAppendTargetFloor,
} from '../src/app/chat-body-append';
import { parseChatBodyBlocks } from '../src/app/chat-body-format';

/**
 * V0.2 §6 · 尾部追加：直接追加带 20 位编号的 `<phone_message>` 块到最后一楼正文末尾。
 * 不再用 `<abphone_tail_7f3c91>` / `<phone_append>` 尾包装，也不再用 `<chat_history>`。
 */

const ID1 = '00012612262140000001';
const ID2 = '00012612262140010001';
const ID3 = '00012612262141000002';
const GROUP_ID = '00022612262142000002';

function privateBlock(): string {
  return buildPhoneMessageBlock({
    kind: 'private',
    chatCode: '0001',
    messages: [
      { id: ID1, seq: '01', text: '我已经到楼下啦', time: '21:40' },
      { id: ID2, seq: '01', text: '带伞了吗？', time: '21:40:01' },
    ],
  });
}

describe('chat-body-append · 构造带编号的 phone_message 块', () => {
  it('私聊：头行 + 每条 20 位编号行；可被正文解析器解析成 phone_message 卡', () => {
    const block = privateBlock();
    expect(block).toBe([
      '<phone_message>',
      '私聊:0001 主视角:00 时间:21:40',
      `${ID1} 01:我已经到楼下啦`,
      `${ID2} 01:带伞了吗？`,
      '</phone_message>',
    ].join('\n'));
    // 不再有旧尾包装 / 旧 chat_history。
    expect(block).not.toContain('abphone_tail');
    expect(block).not.toContain('chat_history');

    const blocks = parseChatBodyBlocks(block);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.kind).toBe('phone_message');
    expect(blocks[0]!.appended).toBe(false); // 纯解析层不认「追加」；由记录标记识别（chat-body-render）。
    const chat = blocks[0]!.phoneChat!;
    expect(chat.kind).toBe('private');
    expect(chat.chatCode).toBe('0001');
    expect(chat.time).toBe('21:40');
    expect(chat.rows).toHaveLength(2);
    expect(chat.rows[0]).toMatchObject({ seq: '01', id: ID1, text: '我已经到楼下啦', me: false, time: '21:40' });
    // 已带编号的行：展示时间以编号里的时间为准（秒非 0 显示 HH:mm:ss）。
    expect(chat.rows[1]).toMatchObject({ seq: '01', id: ID2, text: '带伞了吗？', me: false, time: '21:40:01' });
  });

  it('群聊：群聊头行 + 发言人各自序号', () => {
    const block = buildPhoneMessageBlock({
      kind: 'group',
      chatCode: '0002',
      messages: [{ id: GROUP_ID, seq: '05', text: '今晚一起去操场吗？', time: '21:42' }],
    });
    expect(block).toContain('群聊:0002 主视角:00 时间:21:42');
    expect(block).toContain(`${GROUP_ID} 05:今晚一起去操场吗？`);
    const chat = parseChatBodyBlocks(block)[0]!.phoneChat!;
    expect(chat.kind).toBe('group');
    expect(chat.rows[0]).toMatchObject({ seq: '05', id: GROUP_ID, me: false });
  });

  it('头行时间取第一条消息；正文里的换行压成单行，避免拆成两行消息', () => {
    const block = buildPhoneMessageBlock({
      kind: 'private',
      chatCode: '0001',
      messages: [{ id: ID1, seq: '01', text: '第一行\n第二行', time: '21:40:05' }],
    });
    expect(block).toContain('时间:21:40');
    expect(block).toContain(`${ID1} 01:第一行 第二行`);
    expect(parseChatBodyBlocks(block)[0]!.phoneChat!.rows).toHaveLength(1);
  });

  it('无效编号 / 空正文 / 无效聊天编号：跳过或不生成块', () => {
    expect(buildPhoneMessageBlock({ kind: 'private', chatCode: '0000', messages: [{ id: ID1, seq: '01', text: 'x', time: '21:40' }] })).toBe('');
    expect(buildPhoneMessageBlock({ kind: 'private', chatCode: '0001', messages: [{ id: 'bad', seq: '01', text: 'x', time: '21:40' }] })).toBe('');
    expect(buildPhoneMessageBlock({ kind: 'private', chatCode: '0001', messages: [{ id: ID1, seq: '01', text: '   ', time: '21:40' }] })).toBe('');
    const mixed = buildPhoneMessageBlock({
      kind: 'private',
      chatCode: '0001',
      messages: [{ id: 'bad', seq: '01', text: 'skip', time: '21:40' }, { id: ID1, seq: '01', text: 'keep', time: '21:40' }],
    });
    expect(mixed).toContain('keep');
    expect(mixed).not.toContain('skip');
  });
});

describe('chat-body-append · 直接追加（无尾包装）', () => {
  it('原文没有尾部块：在末尾另起一段追加；解析出 1 个 phone_message 块，原正文保留', () => {
    const raw = '普通剧情正文。';
    const next = mergePhoneMessageAppend(raw, privateBlock());
    expect(next.startsWith('普通剧情正文。\n\n<phone_message>')).toBe(true);
    expect(next.endsWith('</phone_message>')).toBe(true);
    expect(next).not.toContain('abphone_tail');
    expect(next).not.toContain('chat_history');
    const blocks = parseChatBodyBlocks(next);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.kind).toBe('phone_message');
    expect(blocks[0]!.phoneChat!.rows.map(row => row.text)).toEqual(['我已经到楼下啦', '带伞了吗？']);
  });

  it('连续两次追加：两个独立的 phone_message 块，不合并进尾包装、不重复标签', () => {
    const first = mergePhoneMessageAppend('正文。', privateBlock());
    const block2 = buildPhoneMessageBlock({
      kind: 'private',
      chatCode: '0001',
      messages: [{ id: ID3, seq: '01', text: '第二条追加', time: '21:41' }],
    });
    const second = mergePhoneMessageAppend(first, block2);
    expect(second.match(/<phone_message>/g)).toHaveLength(2);
    expect(second.match(/<\/phone_message>/g)).toHaveLength(2);
    expect(second).not.toContain('abphone_tail');
    const blocks = parseChatBodyBlocks(second);
    expect(blocks).toHaveLength(2);
    expect(blocks.every(block => block.kind === 'phone_message')).toBe(true);
    expect(blocks[0]!.phoneChat!.rows).toHaveLength(2);
    expect(blocks[1]!.phoneChat!.rows[0]!.text).toBe('第二条追加');
  });

  it('lastAppendableMessageId 跳过末尾的用户楼层，定位最后一楼助手消息', () => {
    const chat = [
      { mes: '开场白', is_system: false },
      { mes: 'AI 正文', is_system: false, is_user: false },
      { mes: '用户刚发的话', is_user: true },
    ];
    expect(lastAppendableMessageId(chat)).toBe(1);
    expect(lastAppendableMessageId([{ mes: 'x', is_user: true }])).toBe(-1);
  });
});

describe('chat-body-append · 写入最后一楼', () => {
  afterEach(() => {
    delete (globalThis as any).SillyTavern;
    delete (globalThis as any).TavernHelper;
    document.body.innerHTML = '';
  });

  it('优先使用 TavernHelper.setChatMessages：追加到最后一楼，带编号、无尾包装', async () => {
    const chat = [
      { mes: '开场白', is_system: false },
      { mes: '上一楼剧情正文。', is_system: false },
    ];
    (globalThis as any).SillyTavern = { getContext: () => ({ chat }) };
    const setChatMessages = vi.fn(async () => {});
    (globalThis as any).TavernHelper = { setChatMessages };
    const result = await appendPhoneMessageBlockToLastMessage({ block: privateBlock(), expectedFloor: 2 });
    expect(result).toMatchObject({ ok: true, appended: true, messageId: 1, floor: 2 });
    expect(setChatMessages).toHaveBeenCalledTimes(1);
    const payload = (setChatMessages.mock.calls[0] as unknown[])[0] as Array<{ message_id: number; message: string }>;
    expect(payload[0]!.message_id).toBe(1);
    expect(payload[0]!.message).toContain('上一楼剧情正文。');
    expect(payload[0]!.message).toContain(`<phone_message>\n私聊:0001 主视角:00 时间:21:40`);
    expect(payload[0]!.message).toContain(`${ID1} 01:我已经到楼下啦`);
    expect(payload[0]!.message).not.toContain('abphone_tail');
    expect(payload[0]!.message).not.toContain('<chat_history');
    // 解析：正文里原内容 + 追加的 phone_message 块。
    const blocks = parseChatBodyBlocks(payload[0]!.message);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.kind).toBe('phone_message');
    expect(blocks[0]!.phoneChat!.rows.map(row => row.id)).toEqual([ID1, ID2]);
    expect(chat[1]!.mes).toBe('上一楼剧情正文。'); // 交给 TavernHelper 持久化，不直接改内存
  });

  it('没有 TavernHelper：退回改 chat[id].mes + saveChat，并保留原正文', async () => {
    const chat = [{ mes: '上一楼剧情正文。', is_system: false }];
    const saveChat = vi.fn(async () => {});
    (globalThis as any).SillyTavern = { getContext: () => ({ chat, saveChat }) };
    const result = await appendPhoneMessageBlockToLastMessage({ block: privateBlock() });
    expect(result).toMatchObject({ ok: true, appended: true, messageId: 0, floor: 1 });
    expect(chat[0]!.mes).toContain('上一楼剧情正文。');
    expect(chat[0]!.mes).toContain('<phone_message>');
    expect(chat[0]!.mes).not.toContain('abphone_tail');
    expect(saveChat).toHaveBeenCalledTimes(1);
    const blocks = parseChatBodyBlocks(chat[0]!.mes);
    expect(blocks[0]!.kind).toBe('phone_message');
    expect(blocks[0]!.phoneChat!.rows).toHaveLength(2);
  });

  it('目标楼层与入库编号楼层不一致：拒绝追加，不写正文', async () => {
    const chat = [{ mes: '上一楼剧情正文。', is_system: false }, { mes: '又新了一楼。', is_system: false }];
    (globalThis as any).SillyTavern = { getContext: () => ({ chat }) };
    const setChatMessages = vi.fn(async () => {});
    (globalThis as any).TavernHelper = { setChatMessages };
    const result = await appendPhoneMessageBlockToLastMessage({ block: privateBlock(), expectedFloor: 1 });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('楼层已变化');
    expect(setChatMessages).not.toHaveBeenCalled();
  });

  it('没有可追加楼层 / 最后一楼为空 / 块无效：返回可读 error', async () => {
    (globalThis as any).SillyTavern = { getContext: () => ({ chat: [] }) };
    const empty = await appendPhoneMessageBlockToLastMessage({ block: privateBlock() });
    expect(empty.ok).toBe(false);
    expect(empty.error).toContain('没有可追加');

    (globalThis as any).SillyTavern = { getContext: () => ({ chat: [{ mes: '   ', is_system: false }] }) };
    const blank = await appendPhoneMessageBlockToLastMessage({ block: privateBlock() });
    expect(blank.ok).toBe(false);
    expect(blank.error).toContain('没有可追加的正文');

    const badBlock = await appendPhoneMessageBlockToLastMessage({ block: '普通文本' });
    expect(badBlock.ok).toBe(false);
    expect(badBlock.error).toContain('没有可追加的手机消息块');
  });

  it('resolveAppendTargetFloor：按最后一楼助手消息返回楼层（没有可追加楼层返回 null）', () => {
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        chat: [
          { mes: 'AI 第一楼', is_system: false },
          { mes: '用户楼层', is_user: true },
          { mes: 'AI 第二楼', is_system: false },
          { mes: '用户刚发', is_user: true },
        ],
      }),
    };
    expect(resolveAppendTargetFloor()).toBe(3);
    (globalThis as any).SillyTavern = { getContext: () => ({ chat: [{ mes: '开场', is_system: true }] }) };
    expect(resolveAppendTargetFloor()).toBeNull();
    delete (globalThis as any).SillyTavern;
    expect(resolveAppendTargetFloor()).toBeNull();
  });
});
