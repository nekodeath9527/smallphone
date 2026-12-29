import { beforeEach, describe, expect, it } from 'vitest';
import {
  appendPrefillCode,
  expandOutboxTextareaIfNeeded,
  formatPrefillCode,
  getOutboxSize,
  hasOutboxEntry,
  localOutgoingBubbles,
  markExpandedBubblesSent,
  OUTBOX_STORAGE_KEY,
  recallOutgoingMessage,
  resetLocalBubbles,
  resetTransientMessages,
  restoreTransientMessagesFromStorage,
  sendPhoneMessage,
  setupPreSendRestore,
  teardownPreSendRestore,
} from '../src/modules/messages/service';

const ID1 = '000126122423500001';
const ID2 = '000126122423510002';

function mountTextarea(value = ''): HTMLTextAreaElement {
  document.body.innerHTML = '<textarea id="send_textarea"></textarea><button id="send_but">send</button>';
  const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
  textarea.value = value;
  return textarea;
}

describe('prefill code formatting', () => {
  it('wraps one code in parentheses', () => {
    expect(formatPrefillCode(ID1)).toBe(`(message:${ID1})`);
  });

  it('appends multiple codes back to back', () => {
    expect(appendPrefillCode('', ID1)).toBe(`(message:${ID1})`);
    expect(appendPrefillCode(`(message:${ID1})`, ID2)).toBe(`(message:${ID1})(message:${ID2})`);
    expect(appendPrefillCode(`(message:${ID1})(message:${ID2})`, ID1)).toBe(`(message:${ID1})(message:${ID2})(message:${ID1})`);
  });

  it('keeps typed text and appends the code on a new line', () => {
    expect(appendPrefillCode('我自己写的', ID1)).toBe(`我自己写的\n(message:${ID1})`);
  });
});

describe('phone prefill outbox (multiple chats)', () => {
  beforeEach(() => {
    resetTransientMessages();
    teardownPreSendRestore();
    document.body.innerHTML = '';
  });

  it('prefills every sent chat into the Tavern textarea as separate () codes', () => {
    const textarea = mountTextarea();

    const first = sendPhoneMessage('private', '奈奈', '第一条');
    const second = sendPhoneMessage('private', '林深见露', '第二条');
    const third = sendPhoneMessage('group', '高二(3)班', '第三条');

    expect(first.ok && second.ok && third.ok).toBe(true);
    expect(first.id).not.toBe(second.id);
    expect(second.id).not.toBe(third.id);
    expect(textarea.value).toBe(`(message:${first.id})(message:${second.id})(message:${third.id})`);
    expect(getOutboxSize()).toBe(3);
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['pending', 'pending', 'pending']);
  });

  it('expands all codes on send, separated by a blank line, and keeps user text', () => {
    const textarea = mountTextarea();
    const first = sendPhoneMessage('private', '奈奈', '第一条');
    const second = sendPhoneMessage('group', '高二(3)班', '第三条');
    expect(textarea.value).toBe(`(message:${first.id})(message:${second.id})`);

    const inputEvents: string[] = [];
    textarea.addEventListener('input', () => inputEvents.push(textarea.value));

    const changed = expandOutboxTextareaIfNeeded(textarea);
    expect(changed).toBe(true);
    expect(textarea.value).toBe(
      '【我发出的手机消息】\n私聊:奈奈 时间:00:00\n00:第一条' +
        '\n\n' +
        '【我发出的手机消息】\n群聊:高二(3)班 时间:00:00\n00:第三条',
    );
    expect(getOutboxSize()).toBe(0);
    expect(hasOutboxEntry(first.id!) && hasOutboxEntry(second.id!)).toBe(false);
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['expanded', 'expanded']);
    expect(inputEvents).toEqual([textarea.value]);
  });

  it('does not touch unrelated parentheses or plain text', () => {
    const textarea = mountTextarea(`（普通括号）(${ID1}) (HELLO) 后面的话`);
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(false);
    expect(textarea.value).toBe(`（普通括号）(${ID1}) (HELLO) 后面的话`);

    const sent = sendPhoneMessage('private', '奈奈', '你好');
    expect(textarea.value).toBe(`（普通括号）(${ID1}) (HELLO) 后面的话\n(message:${sent.id})`);
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toBe(
      `（普通括号）(${ID1}) (HELLO) 后面的话\n\n【我发出的手机消息】\n私聊:奈奈 时间:00:00\n00:你好`,
    );
    expect(getOutboxSize()).toBe(0);
  });

  it('expands in capture phase when the Tavern send button is clicked', () => {
    const textarea = mountTextarea();
    const first = sendPhoneMessage('private', '奈奈', '甲');
    const second = sendPhoneMessage('private', '林深见露', '乙');
    setupPreSendRestore();

    let valueSeenByTavern = '';
    document.querySelector('#send_but')!.addEventListener('click', () => {
      valueSeenByTavern = textarea.value;
    });
    document.querySelector('#send_but')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(valueSeenByTavern).toBe(
      '【我发出的手机消息】\n私聊:奈奈 时间:00:00\n00:甲\n\n【我发出的手机消息】\n私聊:林深见露 时间:00:00\n00:乙',
    );
    expect(textarea.value).toBe(valueSeenByTavern);
    expect(getOutboxSize()).toBe(0);
    expect(localOutgoingBubbles.every(bubble => bubble.status === 'expanded')).toBe(true);
    expect(first.id).not.toBe(second.id);
  });

  it('expands in capture phase on Enter without modifiers', () => {
    const textarea = mountTextarea();
    const first = sendPhoneMessage('private', '奈奈', '甲');
    const second = sendPhoneMessage('private', '林深见露', '乙');
    setupPreSendRestore();

    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));

    expect(textarea.value).toBe(
      '【我发出的手机消息】\n私聊:奈奈 时间:00:00\n00:甲\n\n【我发出的手机消息】\n私聊:林深见露 时间:00:00\n00:乙',
    );
    expect(getOutboxSize()).toBe(0);
    expect(first.id).not.toBe(second.id);
  });

  it('leaves Shift+Enter alone so the user can insert newlines', () => {
    const textarea = mountTextarea();
    sendPhoneMessage('private', '奈奈', '甲');
    setupPreSendRestore();
    const before = textarea.value;

    textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true }));
    expect(textarea.value).toBe(before);
    expect(getOutboxSize()).toBe(1);
  });

  it('keeps the pending code when the textarea holds two codes and one was already consumed', () => {
    const textarea = mountTextarea();
    const first = sendPhoneMessage('private', '奈奈', '甲');
    const second = sendPhoneMessage('private', '林深见露', '乙');

    // Simulate Tavern having consumed the first code alone earlier; only the second remains.
    textarea.value = `(${second.id})`;
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toBe('【我发出的手机消息】\n私聊:林深见露 时间:00:00\n00:乙');
    expect(hasOutboxEntry(first.id!)).toBe(true);
    expect(hasOutboxEntry(second.id!)).toBe(false);
  });

  it('survives a page reload: pending codes and bubbles are restored from sessionStorage', () => {
    const textarea = mountTextarea();
    const first = sendPhoneMessage('private', '奈奈', '刷新前发的');
    const second = sendPhoneMessage('private', '林深见露', '刷新前第二条');
    const saved = sessionStorage.getItem(OUTBOX_STORAGE_KEY);
    expect(saved).toBeTruthy();
    expect(JSON.parse(saved!)).toHaveLength(2);

    // 模拟整页刷新：内存清空（Tavern 自己会把输入栏草稿恢复回来）。
    resetTransientMessages();
    expect(getOutboxSize()).toBe(0);
    sessionStorage.setItem(OUTBOX_STORAGE_KEY, saved!);
    restoreTransientMessagesFromStorage();
    textarea.value = `(${first.id})(${second.id})`;

    expect(getOutboxSize()).toBe(2);
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['pending', 'pending']);
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toBe(
      '【我发出的手机消息】\n私聊:奈奈 时间:00:00\n00:刷新前发的\n\n【我发出的手机消息】\n私聊:林深见露 时间:00:00\n00:刷新前第二条',
    );
    expect(sessionStorage.getItem(OUTBOX_STORAGE_KEY)).toBeNull();
  });

  it('clears persisted outbox entries when expanded, and removes the storage key when empty', () => {
    const textarea = mountTextarea();
    const only = sendPhoneMessage('private', '奈奈', '就一条');
    expect(sessionStorage.getItem(OUTBOX_STORAGE_KEY)).toContain(only.id!);
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(sessionStorage.getItem(OUTBOX_STORAGE_KEY)).toBeNull();
  });

  it('resetLocalBubbles keeps still-pending outbox bubbles (e.g. after a reload restores state)', () => {
    mountTextarea();
    sendPhoneMessage('private', '奈奈', '还挂在输入栏');
    expect(localOutgoingBubbles).toHaveLength(1);
    resetLocalBubbles();
    expect(localOutgoingBubbles).toHaveLength(1);
    expect(localOutgoingBubbles[0]!.status).toBe('pending');
    resetTransientMessages();
    expect(localOutgoingBubbles).toHaveLength(0);
  });

  it('marks expanded bubbles as sent only when Tavern confirms MESSAGE_SENT', () => {
    const textarea = mountTextarea();
    sendPhoneMessage('private', '奈奈', '真的要发出去');
    sendPhoneMessage('private', '林深见露', '另一条');
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['pending', 'pending']);

    expandOutboxTextareaIfNeeded(textarea);
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['expanded', 'expanded']);
    expect(markExpandedBubblesSent()).toBe(2);
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['sent', 'sent']);

    // 之后又预发送了一条（还在输入栏里没展开）：不能被当成已发送。
    sendPhoneMessage('private', '奈奈', '下一轮');
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['sent', 'sent', 'pending']);
    expect(markExpandedBubblesSent()).toBe(0);
    expect(localOutgoingBubbles[2]!.status).toBe('pending');
  });

  it('recalls a pending message: removes only its () code, keeps other pending codes', () => {
    const textarea = mountTextarea();
    const first = sendPhoneMessage('private', '奈奈', '发错了');
    const second = sendPhoneMessage('private', '林深见露', '这条保留');
    expect(textarea.value).toBe(`(message:${first.id})(message:${second.id})`);

    const result = recallOutgoingMessage(first.id!);
    expect(result.ok).toBe(true);
    expect(textarea.value).toBe(`(message:${second.id})`);
    expect(getOutboxSize()).toBe(1);
    expect(hasOutboxEntry(first.id!)).toBe(false);
    expect(localOutgoingBubbles.map(bubble => bubble.id)).toEqual([second.id]);
    expect(sessionStorage.getItem(OUTBOX_STORAGE_KEY)).not.toContain(first.id!);
    expect(sessionStorage.getItem(OUTBOX_STORAGE_KEY)).toContain(second.id!);

    // 剩下的那个仍可正常展开。
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toBe('【我发出的手机消息】\n私聊:林深见露 时间:00:00\n00:这条保留');
  });

  it('recalls the last pending message and cleans the textarea/storage, keeping typed text', () => {
    const textarea = mountTextarea('我自己先写的');
    const only = sendPhoneMessage('private', '奈奈', '点错了');
    expect(textarea.value).toBe(`我自己先写的\n(message:${only.id})`);
    expect(recallOutgoingMessage(only.id!).ok).toBe(true);
    expect(textarea.value).toBe('我自己先写的');
    expect(getOutboxSize()).toBe(0);
    expect(localOutgoingBubbles).toEqual([]);
    expect(sessionStorage.getItem(OUTBOX_STORAGE_KEY)).toBeNull();

    const again = sendPhoneMessage('private', '奈奈', '唯一一条');
    expect(textarea.value).toBe(`我自己先写的\n(message:${again.id})`);
    // 先把前面手打的文字去掉，只留编号时撤回 → 输入栏应清空而不是留空行。
    textarea.value = `(${again.id})`;
    expect(recallOutgoingMessage(again.id!).ok).toBe(true);
    expect(textarea.value).toBe('');
  });

  it('refuses to recall a message that was already expanded or is unknown', () => {
    const textarea = mountTextarea();
    const sent = sendPhoneMessage('private', '奈奈', '已经展开');
    expandOutboxTextareaIfNeeded(textarea);
    const refused = recallOutgoingMessage(sent.id!);
    expect(refused.ok).toBe(false);
    expect(refused.error).toContain('展开');
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['expanded']);
    expect(textarea.value).toContain('已经展开');

    const missing = recallOutgoingMessage('000126122423590000');
    expect(missing.ok).toBe(false);
    expect(missing.error).toBeTruthy();
  });
});
