/**
 * 1.6.0 · 小手机内置正则管理（设置 → 正则管理）
 * - 默认全部开启；开关只写插件自己的 localStorage 键；
 * - 兼容旧版 `abstract.phone.localRules.64` 已关闭的显示规则 id；
 * - 关闭规则后对应正文块不渲染（过滤），其他块不受影响。
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { parseChatBodyBlocks } from '../src/app/chat-body-format';
import {
  CHAT_BODY_RULES,
  CHAT_BODY_RULE_IDS,
  CHAT_BODY_RULE_STORAGE_KEY,
  LEGACY_CHAT_BODY_RULE_STORAGE_KEY,
  chatBodyRuleIdForBlock,
  filterEnabledChatBodyBlocks,
  readDisabledChatBodyRuleIds,
  resetChatBodyRuleSettings,
  writeDisabledChatBodyRuleIds,
} from '../src/app/chat-body-rules';

const SAMPLE = [
  '<phone_forum>{"posts":[{"title":"帖子"}]}</phone_forum>',
  '<phone_message>私聊:0001 主视角:00 时间:10:00\n00012601011000000001 01:你好</phone_message>',
  '私聊：甲\n10:00 纯文本消息',
  '<send_message>隐藏指令</send_message>',
  '<msg>旧短标签</msg>',
].join('\n\n');

beforeEach(() => {
  localStorage.clear();
});

describe('小手机内置正则清单与开关', () => {
  it('默认全部开启；清单 id 唯一且覆盖旧版 16 条显示规则 id', () => {
    expect(readDisabledChatBodyRuleIds().size).toBe(0);
    expect(new Set(CHAT_BODY_RULES.map(rule => rule.id)).size).toBe(CHAT_BODY_RULES.length);
    expect(CHAT_BODY_RULES.length).toBeGreaterThanOrEqual(16);
    expect(CHAT_BODY_RULES.some(rule => rule.id === CHAT_BODY_RULE_IDS.forum)).toBe(true);
    expect(CHAT_BODY_RULES.some(rule => rule.id === CHAT_BODY_RULE_IDS.chatHistory)).toBe(true);
    expect(CHAT_BODY_RULES.some(rule => rule.id === CHAT_BODY_RULE_IDS.hideCommand)).toBe(true);
  });

  it('写入/读取只保存插件自己的键；未知 id 被忽略；恢复默认清空关闭列表', () => {
    const ok = writeDisabledChatBodyRuleIds([CHAT_BODY_RULE_IDS.forum, 'unknown-id', CHAT_BODY_RULE_IDS.forum]);
    expect(ok).toBe(true);
    expect(JSON.parse(localStorage.getItem(CHAT_BODY_RULE_STORAGE_KEY) ?? '[]')).toEqual([CHAT_BODY_RULE_IDS.forum]);
    expect([...readDisabledChatBodyRuleIds()]).toEqual([CHAT_BODY_RULE_IDS.forum]);

    expect(resetChatBodyRuleSettings()).toBe(true);
    expect(JSON.parse(localStorage.getItem(CHAT_BODY_RULE_STORAGE_KEY) ?? '[]')).toEqual([]);
    expect(readDisabledChatBodyRuleIds().size).toBe(0);
  });

  it('没有新键时兼容读取旧版 abstract.phone.localRules.64 里已关闭的显示规则', () => {
    localStorage.setItem(LEGACY_CHAT_BODY_RULE_STORAGE_KEY, JSON.stringify([CHAT_BODY_RULE_IDS.forum, 'legacy-input-id']));
    expect([...readDisabledChatBodyRuleIds()]).toEqual([CHAT_BODY_RULE_IDS.forum]);
    // 保存新键后以新键为准。
    writeDisabledChatBodyRuleIds([CHAT_BODY_RULE_IDS.email]);
    expect([...readDisabledChatBodyRuleIds()]).toEqual([CHAT_BODY_RULE_IDS.email]);
  });
});

describe('按开关过滤正文块', () => {
  it('块到内置规则的映射：新旧协议都归到旧版同款显示规则', () => {
    expect(chatBodyRuleIdForBlock({ kind: 'module', type: 'forum' })).toBe(CHAT_BODY_RULE_IDS.forum);
    expect(chatBodyRuleIdForBlock({ kind: 'module', type: 'forumPost' })).toBe(CHAT_BODY_RULE_IDS.forumPost);
    expect(chatBodyRuleIdForBlock({ kind: 'module', type: 'dynamicHome' })).toBe(CHAT_BODY_RULE_IDS.dynamicHome);
    expect(chatBodyRuleIdForBlock({ kind: 'module', type: 'plotCharacters' })).toBe(CHAT_BODY_RULE_IDS.plotCharacters);
    expect(chatBodyRuleIdForBlock({ kind: 'phone_message', type: 'private' })).toBe(CHAT_BODY_RULE_IDS.chatHistory);
    expect(chatBodyRuleIdForBlock({ kind: 'chat_history', type: 'private' })).toBe(CHAT_BODY_RULE_IDS.chatHistory);
    expect(chatBodyRuleIdForBlock({ kind: 'chat', type: 'private' })).toBe(CHAT_BODY_RULE_IDS.plainChat);
    expect(chatBodyRuleIdForBlock({ kind: 'hidden', type: 'send_message' })).toBe(CHAT_BODY_RULE_IDS.hideCommand);
    expect(chatBodyRuleIdForBlock({ kind: 'short', type: 'msg' })).toBe(CHAT_BODY_RULE_IDS.shortTags);
    expect(chatBodyRuleIdForBlock({ kind: 'module', type: 'somethingUnknown' })).toBe(CHAT_BODY_RULE_IDS.otherModule);
  });

  it('关闭「论坛」只移除论坛卡；关闭「聊天记录」移除 phone_message；其余块保留', () => {
    const blocks = parseChatBodyBlocks(SAMPLE);
    const kinds = blocks.map(block => `${block.kind}:${block.type}`);
    expect(kinds).toContain('module:forum');
    expect(kinds).toContain('phone_message:private');
    expect(kinds).toContain('chat:private');
    expect(kinds).toContain('hidden:send_message');
    expect(kinds).toContain('short:msg');

    const noForum = filterEnabledChatBodyBlocks(blocks, new Set([CHAT_BODY_RULE_IDS.forum]));
    expect(noForum.map(block => `${block.kind}:${block.type}`)).not.toContain('module:forum');
    expect(noForum.some(block => block.kind === 'phone_message')).toBe(true);
    expect(noForum.some(block => block.kind === 'chat')).toBe(true);

    const noChat = filterEnabledChatBodyBlocks(blocks, new Set([CHAT_BODY_RULE_IDS.chatHistory]));
    expect(noChat.some(block => block.kind === 'phone_message' || block.kind === 'chat_history')).toBe(false);
    expect(noChat.some(block => block.kind === 'module')).toBe(true);
    expect(noChat.some(block => block.kind === 'chat')).toBe(true);
  });

  it('关闭「隐藏生成指令」后 send_message 块不再被当作隐藏块过滤（原文保留交给正文处理）', () => {
    const blocks = parseChatBodyBlocks(SAMPLE);
    const filtered = filterEnabledChatBodyBlocks(blocks, new Set([CHAT_BODY_RULE_IDS.hideCommand]));
    expect(filtered.some(block => block.kind === 'hidden')).toBe(false);
    expect(filtered.length).toBe(blocks.length - 1);
  });
});
