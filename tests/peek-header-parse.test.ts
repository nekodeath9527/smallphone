import { describe, expect, it } from 'vitest';
import { parsePhoneMessages } from '../src/modules/messages/core';
import { listPeekConversations } from '../src/modules/messages/service';

/**
 * 「偷看：A,B」标题的解析（旧版 `<chat_history type="peek" target="A,B">` 的新版等价写法）。
 */

const PEEK_SAMPLE = [
  '偷看：老猫,遇露',
  '000225090522140001 22:14 老猫 她今天没来',
  '000225090522150001 22:15 遇露 嗯…好像请假了',
].join('\n');

describe('parsePhoneMessages · 偷看标题', () => {
  it('偷看：A,B 解析成 kind=private、会话名保留 A,B', () => {
    const parsed = parsePhoneMessages(PEEK_SAMPLE);
    expect(parsed).toHaveLength(2);
    for (const message of parsed) {
      expect(message.kind).toBe('private');
      expect(message.conversationName).toBe('老猫,遇露');
    }
    // 偷看的人称写在正文前缀里，解析时拆成发言人 + 正文（与群聊同样的写法）。
    expect(parsed[0]!.sender).toBe('老猫');
    expect(parsed[0]!.text).toBe('她今天没来');
    expect(parsed[1]!.sender).toBe('遇露');
    expect(parsed[1]!.text).toBe('嗯…好像请假了');
  });

  it('全角逗号也能识别', () => {
    const parsed = parsePhoneMessages('偷看：老猫，遇露\n000225090522140001 22:14 老猫 在吗');
    expect(parsed).toHaveLength(1);
    expect(parsed[0]!.conversationName).toBe('老猫,遇露');
  });

  it('只有一个人时报告 invalid-header 并跳过（不静默当普通私聊）', () => {
    const issues: string[] = [];
    const parsed = parsePhoneMessages('偷看：老猫\n000225090522140001 22:14 老猫 在吗', {
      onIssue: issue => issues.push(issue.code),
    });
    expect(parsed).toHaveLength(0);
    expect(issues).toContain('invalid-header');
  });

  it('三个人也不接受', () => {
    const issues: string[] = [];
    parsePhoneMessages('偷看：甲,乙,丙\n000225090522140001 22:14 甲 在吗', {
      onIssue: issue => issues.push(issue.code),
    });
    expect(issues).toContain('invalid-header');
  });

  it('偷看标题不会影响后续普通私聊标题', () => {
    const text = [PEEK_SAMPLE, '', '私聊：奈奈', '000125090522200001 22:20 你好'].join('\n');
    const parsed = parsePhoneMessages(text);
    expect(parsed).toHaveLength(3);
    expect(parsed[2]!.conversationName).toBe('奈奈');
  });
});

describe('listPeekConversations 与解析配合', () => {
  it('解析出的偷看会话能被「偷看」页签识别（标题 A ⇄ B）', () => {
    // service 层依赖 store，这里只验证「解析结果落到 messages」的形状，
    // 完整链路（含 store）由 tests/message-peek-friends.test.ts 覆盖。
    const parsed = parsePhoneMessages(PEEK_SAMPLE);
    const names = new Set(parsed.map(item => item.conversationName));
    expect([...names]).toEqual(['老猫,遇露']);
    // 用同一份判定规则确认会被 listPeekConversations 认出（两段、逗号分隔）。
    const name = [...names][0]!;
    const parts = name.split(/[,，]/).map(part => part.trim()).filter(part => part !== '');
    expect(parts).toHaveLength(2);
    expect(typeof listPeekConversations).toBe('function');
  });
});
