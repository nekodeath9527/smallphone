import { describe, expect, it } from 'vitest';
import {
  readChatReplyOnSend,
  writeChatReplyOnSend,
} from '../src/modules/settings/auto-reply-settings';

/** 1.2.0 · 手机内发消息后自动回复开关（state.settings.chatReplyOnSend，缺省开启）。 */
describe('chatReplyOnSend 开关', () => {
  it('缺省开启：state 为空 / 无该字段都返回 true', () => {
    expect(readChatReplyOnSend(null)).toBe(true);
    expect(readChatReplyOnSend(undefined)).toBe(true);
    expect(readChatReplyOnSend({})).toBe(true);
    expect(readChatReplyOnSend({ settings: {} })).toBe(true);
    expect(readChatReplyOnSend({ settings: { chatReplyOnSend: 'no' } })).toBe(true);
  });

  it('显式 false 才关闭', () => {
    expect(readChatReplyOnSend({ settings: { chatReplyOnSend: false } })).toBe(false);
    expect(readChatReplyOnSend({ settings: { chatReplyOnSend: true } })).toBe(true);
  });

  it('写入只改 chatReplyOnSend，保留其它设置与 autoReply', () => {
    const state: any = { settings: { enabledModules: { forum: false }, autoReply: { enabledApps: {}, insertApps: {} } } };
    const written = writeChatReplyOnSend(state, false);
    expect(written.ok).toBe(true);
    expect(written.enabled).toBe(false);
    expect(state.settings.chatReplyOnSend).toBe(false);
    expect(state.settings.enabledModules).toEqual({ forum: false });
    expect(state.settings.autoReply).toEqual({ enabledApps: {}, insertApps: {} });
    expect(readChatReplyOnSend(state)).toBe(false);
    writeChatReplyOnSend(state, true);
    expect(state.settings.chatReplyOnSend).toBe(true);
  });

  it('state 无效时返回可读错误、不抛异常', () => {
    for (const bad of [null, undefined, 0, 'x']) {
      const result = writeChatReplyOnSend(bad, true);
      expect(result.ok).toBe(false);
      expect(result.error).toBeTruthy();
    }
  });
});
