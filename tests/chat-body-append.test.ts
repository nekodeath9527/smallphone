import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  appendChatHistoryToLastMessage,
  buildChatHistoryInner,
  buildTailWrapper,
  mergeTailAppend,
} from '../src/app/chat-body-append';
import { parseChatBodyBlocks } from '../src/app/chat-body-format';

/** 1.2.0 · 尾部追加：把生成的回复以 <chat_history> 追加到最后一楼（旧版 abTail 对应）。 */

describe('chat-body-append · 构造尾部块', () => {
  it('私聊：生成合法 <chat_history>，可被正文解析器解析为 messages', () => {
    const inner = buildChatHistoryInner({
      kind: 'private',
      target: '奈奈',
      messages: [
        { sender: '奈奈', time: '21:35', text: '我已经到楼下啦' },
        { sender: '奈奈', time: '21:36', text: '带伞了吗？"别忘了"' },
      ],
      nowMs: new Date(2026, 11, 25, 21, 36).getTime(),
    });
    expect(inner).toContain("<chat_history target='奈奈' type=\"private\">");
    expect(inner).toContain('date: "2026年12月25日"');
    expect(inner).toContain('time: "21:36"');
    const blocks = parseChatBodyBlocks(buildTailWrapper(inner));
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.kind).toBe('chat_history');
    expect(blocks[0]!.appended).toBe(true);
    expect(blocks[0]!.target).toBe('奈奈');
    expect(blocks[0]!.messages).toHaveLength(2);
    expect(blocks[0]!.messages[0]).toMatchObject({ text: '我已经到楼下啦', time: '21:35', me: false });
    expect(blocks[0]!.messages[1]!.text).toBe('带伞了吗？"别忘了"');
  });

  it('群聊：每条带 name（发言人），解析后 sender 正确', () => {
    const inner = buildChatHistoryInner({
      kind: 'group',
      target: '高二(3)班',
      messages: [
        { sender: '柑橘味泡泡', time: '21:40', text: '今晚一起去操场吗？' },
        { sender: '奈奈', time: '21:41', text: '好啊，等我一下' },
      ],
    });
    expect(inner).toContain("<chat_history target='高二(3)班' type=\"group\">");
    expect(inner).toContain('name: "柑橘味泡泡"');
    const blocks = parseChatBodyBlocks(buildTailWrapper(inner));
    expect(blocks[0]!.type).toBe('group');
    expect(blocks[0]!.messages.map(message => message.sender)).toEqual(['柑橘味泡泡', '奈奈']);
    expect(blocks[0]!.messages[1]!.text).toBe('好啊，等我一下');
  });

  it('正文里的换行/引号用 JSON 转义，不破坏 YAML', () => {
    const inner = buildChatHistoryInner({
      kind: 'private',
      target: '奈奈',
      messages: [{ sender: '奈奈', time: '21:40', text: '第一行\n第二行 "引号" \\ 反斜杠' }],
    });
    const blocks = parseChatBodyBlocks(buildTailWrapper(inner));
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.data).not.toBeNull();
    expect(blocks[0]!.messages[0]!.text).toBe('第一行\n第二行 "引号" \\ 反斜杠');
  });
});

describe('chat-body-append · 合并尾部包装', () => {
  it('原文没有尾部包装：在末尾追加一个 <abphone_tail_7f3c91>', () => {
    const raw = '普通剧情正文。';
    const next = mergeTailAppend(raw, '<chat_history target=\'奈奈\' type="private">\nmessages: []\n</chat_history>');
    expect(next.startsWith('普通剧情正文。\n\n<abphone_tail_7f3c91>')).toBe(true);
    expect(next.endsWith('</abphone_tail_7f3c91>')).toBe(true);
    expect(next.match(/<abphone_tail_7f3c91>/g)).toHaveLength(1);
  });

  it('已有尾部包装：合并进同一个包装，不重复标签', () => {
    const inner1 = buildChatHistoryInner({ kind: 'private', target: '奈奈', messages: [{ sender: '奈奈', time: '21:35', text: '第一条' }] });
    const inner2 = buildChatHistoryInner({ kind: 'private', target: '奈奈', messages: [{ sender: '奈奈', time: '21:40', text: '第二条' }] });
    const first = mergeTailAppend('正文。', inner1);
    const second = mergeTailAppend(first, inner2);
    expect(second.match(/<abphone_tail_7f3c91>/g)).toHaveLength(1);
    expect(second.match(/<\/abphone_tail_7f3c91>/g)).toHaveLength(1);
    const blocks = parseChatBodyBlocks(second);
    expect(blocks).toHaveLength(2);
    expect(blocks.every(block => block.appended)).toBe(true);
    expect(blocks[0]!.messages[0]!.text).toBe('第一条');
    expect(blocks[1]!.messages[0]!.text).toBe('第二条');
  });
});

describe('chat-body-append · 写入最后一楼', () => {
  afterEach(() => {
    delete (globalThis as any).SillyTavern;
    delete (globalThis as any).TavernHelper;
    document.body.innerHTML = '';
  });

  it('优先使用 TavernHelper.setChatMessages：带 message_id 与完整新正文', async () => {
    const chat = [
      { mes: '开场白', is_system: false },
      { mes: '上一楼剧情正文。', is_system: false },
    ];
    (globalThis as any).SillyTavern = { getContext: () => ({ chat }) };
    const setChatMessages = vi.fn(async () => {});
    (globalThis as any).TavernHelper = { setChatMessages };
    const result = await appendChatHistoryToLastMessage({
      kind: 'private',
      target: '奈奈',
      messages: [{ sender: '奈奈', time: '21:40', text: '尾部追加回复' }],
    });
    expect(result.ok).toBe(true);
    expect(result.appended).toBe(true);
    expect(result.messageId).toBe(1);
    expect(setChatMessages).toHaveBeenCalledTimes(1);
    const payload = (setChatMessages.mock.calls[0] as unknown[])[0] as Array<{ message_id: number; message: string }>;
    expect(payload[0]!.message_id).toBe(1);
    expect(payload[0]!.message).toContain('上一楼剧情正文。');
    expect(payload[0]!.message).toContain('<abphone_tail_7f3c91>');
    expect(payload[0]!.message).toContain('尾部追加回复');
    expect(chat[1]!.mes).toBe('上一楼剧情正文。'); // 交给 TavernHelper 持久化，不直接改内存
  });

  it('没有 TavernHelper：退回改 chat[id].mes + saveChat，并保留原正文', async () => {
    const chat = [{ mes: '上一楼剧情正文。', is_system: false }];
    const saveChat = vi.fn(async () => {});
    (globalThis as any).SillyTavern = { getContext: () => ({ chat, saveChat }) };
    const result = await appendChatHistoryToLastMessage({
      kind: 'group',
      target: '高二(3)班',
      messages: [{ sender: '奈奈', time: '21:41', text: '群聊回复' }],
    });
    expect(result.ok).toBe(true);
    expect(chat[0]!.mes).toContain('上一楼剧情正文。');
    expect(chat[0]!.mes).toContain('<chat_history');
    expect(chat[0]!.mes).toContain('群聊回复');
    expect(saveChat).toHaveBeenCalledTimes(1);
    const blocks = parseChatBodyBlocks(chat[0]!.mes);
    expect(blocks[0]!.kind).toBe('chat_history');
    expect(blocks[0]!.appended).toBe(true);
  });

  it('没有可追加楼层 / 上下文不可用时返回可读 error', async () => {
    (globalThis as any).SillyTavern = { getContext: () => ({ chat: [] }) };
    const empty = await appendChatHistoryToLastMessage({ kind: 'private', target: '奈奈', messages: [] });
    expect(empty.ok).toBe(false);
    expect(empty.error).toContain('没有可追加');
  });
});
