/**
 * V0.2 §6 尾部追加全链路（尾部追加 → 回扫 → 删除 → 重生成对账 → 卡片折叠识别）。
 * 用真实 store（非 mock）：phoneStore.state 为响应式角色卡状态；酒馆上下文用 SillyTavern.getContext 最小 mock。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';
import {
  getConversationRecords,
  ingestAutoReplyMessages,
  linkAppendedMessagesToFloor,
} from '../src/modules/messages/service';
import {
  appendPhoneMessageBlockToLastMessage,
  buildPhoneMessageBlock,
  resolveAppendTargetFloor,
} from '../src/app/chat-body-append';
import {
  deleteMessageV02Full,
  ingestPhoneMessagesV02,
  rescanPhoneMessagesV02,
} from '../src/modules/messages/v02';
import { parseChatBodyBlocks } from '../src/app/chat-body-format';
import { buildChatBodyCard, markTailAppendedBlocks } from '../src/app/chat-body-render';

interface MockContext {
  chat: Array<Record<string, unknown>>;
  chatId: string;
  saveChat: () => Promise<void>;
  saves: number;
}

let mock: MockContext;

function recordsOf(): Array<Record<string, any>> {
  const state = phoneStore.state;
  const records = state?.modules && (state.modules as any).messages?.records;
  return Array.isArray(records) ? records : [];
}

/** 模拟一次「AI 回复生成 + 尾部追加」：入库 → 拼块 → 追加正文 → 回填来源。 */
async function generateAndAppend(text: string, floor: number, nowMs: number) {
  const ingest = ingestAutoReplyMessages(text, { date: nowMs, floor, tailAppended: true });
  const block = buildPhoneMessageBlock({
    kind: 'private',
    chatCode: ingest.messages[0]?.chatCode ?? '',
    messages: ingest.messages,
  });
  const appendResult = await appendPhoneMessageBlockToLastMessage({ block, expectedFloor: floor });
  if (appendResult.ok) linkAppendedMessagesToFloor(ingest.messages.map(message => message.id), appendResult.floor ?? floor);
  return { ingest, block, appendResult };
}

beforeEach(() => {
  const chat: Array<Record<string, unknown>> = [];
  mock = {
    chat,
    chatId: 'chat-tail-1',
    saves: 0,
    saveChat: async () => {
      mock.saves += 1;
    },
  };
  (globalThis as any).SillyTavern = { getContext: () => mock };
  (globalThis as any).TavernHelper = undefined;
  const state = createInitialCardState(null, 1_700_000_000_000);
  (state.profile.contacts as any[]).push({ id: 'c1', name: '奈奈', nickname: '奈奈', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' });
  phoneStore.state = state as CardState;
  phoneStore.character = null; // 不触发真实保存请求（saveNow 直接返回 false）
});

afterEach(() => {
  delete (globalThis as any).SillyTavern;
  delete (globalThis as any).TavernHelper;
  phoneStore.state = null;
  phoneStore.character = null;
  document.body.innerHTML = '';
});

describe('尾部追加 → 回扫 → 删除（V0.2 §6）', () => {
  it('追加成功：正文带编号 phone_message 块；回扫幂等不重算；删除先删正文编号行再删总账；不复活', async () => {
    mock.chat.push({ mes: '剧情开头。', is_system: false });
    const nowMs = new Date(2026, 11, 26, 21, 35).getTime();
    const { ingest, appendResult } = await generateAndAppend('私聊：奈奈\n21:40 你到哪了\n21:41 我在楼下', 1, nowMs);
    expect(appendResult).toMatchObject({ ok: true, appended: true, floor: 1 });
    expect(ingest.added).toBe(2);
    const mes = mock.chat[0]!.mes as string;
    expect(mes).toContain('剧情开头。\n\n<phone_message>');
    expect(mes).not.toContain('abphone_tail');
    expect(mes).not.toContain('<chat_history');

    // 记录：seq 是联系人角色码 01（不是 00=我），来源楼层回填，尾部追加标记。
    let records = recordsOf();
    expect(records).toHaveLength(2);
    expect(records.map(record => record.seq)).toEqual(['01', '01']);
    expect(records.map(record => record.roleCode)).toEqual([1, 1]);
    expect(records.every(record => record.tailAppended === true && record.fixedFromText === true)).toBe(true);
    expect(records.every(record => record.sourceFloor === 1 && record.sourceChatId === 'chat-tail-1')).toBe(true);
    const ids = records.map(record => record.id as string);
    for (const id of ids) expect(mes).toContain(id);

    // 回扫（例如刷新 / 切聊天）：以正文编号为准，不新增、不删除、不改写编号。
    const scan = ingestPhoneMessagesV02(mes, { floor: 1, date: new Date(2026, 11, 26), sourceChatId: 'chat-tail-1' });
    expect(scan.parsed).toBe(2);
    expect(scan.added).toBe(0);
    expect(scan.removed).toBe(0);
    expect(scan.floorTextDirty).toBe(false);
    expect(scan.nextFloorText).toBeNull();
    expect(recordsOf().map(record => record.id)).toEqual(ids);
    expect(recordsOf().every(record => record.tailAppended === true)).toBe(true);

    // 整串回扫（启动 / CHAT_CHANGED）也不产生重复。
    const rescanned = await rescanPhoneMessagesV02(30);
    expect(rescanned.added).toBe(0);
    expect(rescanned.removed).toBe(0);
    expect(recordsOf()).toHaveLength(2);
    expect(mock.chat[0]!.mes).toBe(mes);

    // 卡片识别：尾部追加块靠记录标记 → 默认折叠 + 尾部追加徽标（没有尾包装）。
    const blocks = parseChatBodyBlocks(mes);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.kind).toBe('phone_message');
    expect(blocks[0]!.appended).toBe(false);
    expect(markTailAppendedBlocks(blocks)).toBe(1);
    expect(blocks[0]!.appended).toBe(true);
    const card = buildChatBodyCard(blocks[0]!, { prefs: {} });
    expect(card.open).toBe(false);
    expect(card.dataset.spTail).toBe('1');
    expect(card.textContent).toContain('尾部追加');
    expect(card.textContent).toContain('你到哪了');
    // 聊天类偏好 batchPrivate=true 时展开（与旧版追加聊天一致）。
    expect(buildChatBodyCard(blocks[0]!, { prefs: { batchPrivate: true } }).open).toBe(true);

    // 删除第一条：正文编号行删掉（先正文），总账再移除（即时保存；character=null → saveNow 直接 false 不影响结果）。
    const firstId = ids[0]!;
    mock.saves = 0;
    const del = await deleteMessageV02Full(firstId);
    expect(del).toMatchObject({ ok: true, floorUpdated: true, removed: 1 });
    const after = mock.chat[0]!.mes as string;
    expect(after).not.toContain(firstId);
    expect(after).toContain(ids[1]!);
    expect(after).toContain('<phone_message>'); // 还有一条：块保留
    expect(recordsOf().map(record => record.id)).toEqual([ids[1]!]);
    expect(mock.saves).toBe(1); // 退回 saveChat 写回正文

    // 再回扫：被删的那条不会复活（正文即真相，无墓碑）。
    const scanAfterDelete = ingestPhoneMessagesV02(after, { floor: 1, date: new Date(2026, 11, 26), sourceChatId: 'chat-tail-1' });
    expect(scanAfterDelete.added).toBe(0);
    expect(recordsOf()).toHaveLength(1);
    expect(recordsOf()[0]!.id).toBe(ids[1]);

    // 删除第二条：总账清空；正文里不再有编号行。
    const del2 = await deleteMessageV02Full(ids[1]!);
    expect(del2).toMatchObject({ ok: true, removed: 1 });
    expect(recordsOf()).toHaveLength(0);
    const finalText = mock.chat[0]!.mes as string;
    expect(finalText).not.toContain(ids[1]!);
    // 块内最后一条也删掉后：空壳 `<phone_message>` 块一并移除，不留「0 条消息」空卡片；原剧情保留。
    expect(finalText).not.toContain('<phone_message>');
    expect(finalText).not.toContain('</phone_message>');
    expect(finalText).toContain('剧情开头。');
  });

  it('删除后再回扫不复活；删除失败（楼层正文没有编号行）不动总账', async () => {
    mock.chat.push({ mes: '正文。', is_system: false });
    const nowMs = new Date(2026, 11, 26, 22, 0).getTime();
    const { ingest } = await generateAndAppend('私聊：奈奈\n22:05 晚安', 1, nowMs);
    const id = ingest.messages[0]!.id;
    // 模拟正文里的编号行被手动改掉 → 删除应失败且总账不动。
    mock.chat[0]!.mes = '正文。';
    mock.saves = 0;
    const failed = await deleteMessageV02Full(id);
    expect(failed.ok).toBe(false);
    expect(failed.error).toContain('没有找到这条消息的编号行');
    expect(recordsOf()).toHaveLength(1);
    expect(mock.saves).toBe(0);
  });

  it('楼层整层重新生成后不再有手机块：按来源对账移除旧的尾部追加记录（不再残留）', async () => {
    mock.chat.push({ mes: '剧情开头。', is_system: false });
    const nowMs = new Date(2026, 11, 26, 22, 10).getTime();
    const { ingest } = await generateAndAppend('私聊：奈奈\n22:15 我回来了\n22:16 你吃饭了吗', 1, nowMs);
    expect(ingest.added).toBe(2);
    // 重新生成：整层正文被替换成纯剧情，不含手机块。
    mock.chat[0]!.mes = '重新生成后的剧情正文。';
    const scan = ingestPhoneMessagesV02(mock.chat[0]!.mes as string, {
      floor: 1,
      date: new Date(2026, 11, 26),
      sourceChatId: 'chat-tail-1',
    });
    expect(scan.removed).toBe(2);
    expect(recordsOf()).toHaveLength(0);
    // 回扫同样清理。
  });

  it('楼层重新生成后还有其它 phone_message 块：旧的追加记录被对账移除、新块入库', async () => {
    mock.chat.push({ mes: '剧情开头。', is_system: false });
    const nowMs = new Date(2026, 11, 26, 22, 20).getTime();
    const { ingest } = await generateAndAppend('私聊：奈奈\n22:25 追加的回复', 1, nowMs);
    const appendedId = ingest.messages[0]!.id;
    const regenerated = [
      '重新生成的正文。',
      '<phone_message>',
      '私聊:0001 主视角:00 时间:22:30',
      '01:重新生成后的消息',
      '</phone_message>',
    ].join('\n');
    mock.chat[0]!.mes = regenerated;
    const scan = ingestPhoneMessagesV02(regenerated, { floor: 1, date: new Date(2026, 11, 26), sourceChatId: 'chat-tail-1' });
    expect(scan.removed).toBe(1);
    expect(scan.added).toBe(1);
    const records = recordsOf();
    expect(records).toHaveLength(1);
    expect(records[0]!.id).not.toBe(appendedId);
    expect(records[0]!.text).toBe('重新生成后的消息');
    expect(records[0]!.tailAppended).toBeUndefined();
  });

  it('连续两次尾部追加：同一楼末尾两个独立编号块；第二次编号不与第一次冲突、时间顺延', async () => {
    mock.chat.push({ mes: '剧情开头。', is_system: false });
    const nowMs = new Date(2026, 11, 26, 22, 40).getTime();
    const first = await generateAndAppend('私聊：奈奈\n22:45 第一条', 1, nowMs);
    const second = await generateAndAppend('私聊：奈奈\n22:45 第二条', 1, nowMs + 60_000);
    expect(first.appendResult.ok).toBe(true);
    expect(second.appendResult.ok).toBe(true);
    const mes = mock.chat[0]!.mes as string;
    expect(mes.match(/<phone_message>/g)).toHaveLength(2);
    expect(mes.match(/<\/phone_message>/g)).toHaveLength(2);
    const records = recordsOf();
    expect(records).toHaveLength(2);
    expect(records[0]!.id).not.toBe(records[1]!.id);
    // 第二次时间必须晚于第一次（顺延规则）。
    expect(records[1]!.dateTime > records[0]!.dateTime).toBe(true);
    expect(records.every(record => record.sourceFloor === 1 && record.tailAppended === true)).toBe(true);
    // 回扫后两条仍在、id 不变，不会因同秒冲突丢消息。
    const scan = ingestPhoneMessagesV02(mes, { floor: 1, date: new Date(2026, 11, 26), sourceChatId: 'chat-tail-1' });
    expect(scan.added).toBe(0);
    expect(scan.removed).toBe(0);
    expect(recordsOf().map(record => record.id)).toEqual(records.map(record => record.id));
    const blocks = parseChatBodyBlocks(mes);
    expect(blocks).toHaveLength(2);
    expect(markTailAppendedBlocks(blocks)).toBe(2);
  });

  it('内部生成但未追加（无来源）→ 后来出现在楼层正文里：首次回扫补上来源楼层（之后可删、可对账）', async () => {
    mock.chat.push({ mes: '正文。', is_system: false });
    const nowMs = new Date(2026, 11, 26, 23, 0).getTime();
    // 先模拟普通自动回复（不入正文、无来源）。
    const ingest = ingestAutoReplyMessages('私聊：奈奈\n23:05 没有追加的回复', { date: nowMs });
    expect(ingest.added).toBe(1);
    const id = ingest.messages[0]!.id;
    expect(recordsOf()[0]!.sourceFloor).toBeUndefined();
    // 假设它后来以带编号块出现在楼层 1 正文（例如外部补写）。
    const block = buildPhoneMessageBlock({
      kind: 'private',
      chatCode: ingest.messages[0]!.chatCode,
      messages: ingest.messages,
    });
    mock.chat[0]!.mes = `正文。\n\n${block}`;
    const scan = ingestPhoneMessagesV02(mock.chat[0]!.mes as string, { floor: 1, date: new Date(2026, 11, 26), sourceChatId: 'chat-tail-1' });
    expect(scan.added).toBe(0);
    expect(scan.removed).toBe(0);
    const records = recordsOf();
    expect(records).toHaveLength(1);
    expect(records[0]!.sourceFloor).toBe(1);
    expect(records[0]!.sourceChatId).toBe('chat-tail-1');
    expect(records[0]!.fixedFromText).toBe(true);
    // 现在能按正文编号行删除。
    const del = await deleteMessageV02Full(id);
    expect(del).toMatchObject({ ok: true, floorUpdated: true, removed: 1 });
  });

  it('resolveAppendTargetFloor 与追加目标一致（末尾是用户楼层时追加到上一楼助手消息）', async () => {
    mock.chat.push({ mes: 'AI 一楼正文。', is_system: false }, { mes: '用户刚发的话', is_user: true });
    expect(resolveAppendTargetFloor()).toBe(1);
    const nowMs = new Date(2026, 11, 26, 23, 10).getTime();
    const ingest = ingestAutoReplyMessages('私聊：奈奈\n23:15 追加到上一楼', { date: nowMs, floor: 1, tailAppended: true });
    const block = buildPhoneMessageBlock({ kind: 'private', chatCode: ingest.messages[0]!.chatCode, messages: ingest.messages });
    const result = await appendPhoneMessageBlockToLastMessage({ block, expectedFloor: 1 });
    expect(result).toMatchObject({ ok: true, floor: 1, messageId: 0 });
    expect(mock.chat[0]!.mes as string).toContain(ingest.messages[0]!.id);
    expect(mock.chat[1]!.mes).toBe('用户刚发的话');
  });
});
