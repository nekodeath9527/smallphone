/**
 * 消息模块 · 语音 / 图片（+ 本地编辑）新能力测试。
 * 覆盖：解析 / 群聊 / 编号派生 / 纯文本回归 / URL 安全 / 出站预发送 /
 *       入库 + 未读 / 重新生成清理 / 删除 / 消息管理兼容 / 旧记录归一 / 编辑持久化。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import {
  composeImageMessage,
  composeVoiceMessage,
  deriveMessageIds,
  formatPhoneMessages,
  isSafeImageUrl,
  isSafeAudioUrl,
  isValidMessageId,
  mediaContentOf,
  parseMediaBody,
  parsePhoneMessages,
  type ParsedPhoneMessage,
} from '../src/modules/messages/core';
import {
  captureAssistantMessageText,
  deleteStoredMessage,
  editStoredMessage,
  expandOutboxTextareaIfNeeded,
  getConversationRecords,
  getMessageRecords,
  getTotalUnreadCount,
  getUnreadCount,
  hasOutboxEntry,
  localOutgoingBubbles,
  markConversationRead,
  OUTBOX_STORAGE_KEY,
  resetTransientMessages,
  restoreTransientMessagesFromStorage,
  sendPhoneMessage,
  setActiveConversation,
} from '../src/modules/messages/service';
import { buildMessageManagerViewModel } from '../src/modules/message-manager/view-model';

const DATE = '2025-09-05';
const PHONE_LINE = (id: string, time: string, body: string) => `${id} ${time} ${body}`;
const NANA_ID = '000225090522100001'; // floor 2 / 2025-09-05 22:10:00 / role 01
const NANA_2211 = '000225090522110001';

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'a', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 },
        { id: 'b', name: '林深见露', nickname: '林深见露', avatar: '', roleCode: 2 },
      ],
      groups: [{ id: 'g', name: '高二(3)班', avatar: '', mainMembers: [], otherMembers: [] }],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

function capture(text: string, extra: { floor?: number; sourceChatId?: string; date?: string } = {}) {
  return captureAssistantMessageText(text, {
    floor: 2,
    date: DATE,
    sourceChatId: 'chat-A',
    ...extra,
  });
}

function mountTextarea(): HTMLTextAreaElement {
  document.body.innerHTML = '<textarea id="send_textarea"></textarea>';
  return document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
}

function recordById(id: string) {
  const record = getMessageRecords().find(item => item.id === id);
  if (!record) throw new Error(`record ${id} not found`);
  return record;
}

/** 模拟 AI 只写 HH:mm 的真实入口：先 deriveMessageIds 补编号，再交解析器。 */
function parseAi(
  text: string,
  roleCodeForSender: (sender: string) => number = sender => (sender === '张鹏' ? 0x11 : 1),
): ParsedPhoneMessage[] {
  const derived = deriveMessageIds(text, { floor: 2, date: DATE, roleCodeForSender });
  return parsePhoneMessages(derived.text);
}

beforeEach(() => {
  stopStore();
  resetTransientMessages();
  setActiveConversation(null);
  freshCard();
});

afterEach(() => {
  setActiveConversation(null);
  phoneStore.state = null;
  resetTransientMessages();
  document.body.innerHTML = '';
});

// ---------------------------------------------------------------------------
// 1. 入站解析
// ---------------------------------------------------------------------------

describe('入站解析 · 语音消息', () => {
  it('私聊语音：`HH:mm [语音 8秒] 转写` → voice 类型、时长、转写；text 保留整行原文', () => {
    const messages = parseAi('私聊：奈奈\n21:34 [语音 8秒] 怎么还不睡');
    expect(messages).toHaveLength(1);
    const message = messages[0]!;
    expect(message.id).toBe('000225090521340001');
    expect(message.kind).toBe('private');
    expect(message.sender).toBe('奈奈');
    expect(message.time).toBe('21:34');
    expect(message.messageType).toBe('voice');
    expect(message.media).toEqual({ type: 'voice', durationSec: 8 });
    expect(message.text).toBe('[语音 8秒] 怎么还不睡');
    expect(mediaContentOf(message.text)).toBe('怎么还不睡');
    // 旧的引用 / 提及字段仍存在且默认值不变。
    expect(message.quotedId).toBeNull();
    expect(message.mentions).toEqual([]);
  });

  it('群聊语音：发言人照常取第一个词，正文是 `[语音 …]`', () => {
    const messages = parseAi('群聊：高二(3)班\n22:05 张鹏 [语音 8秒] 快来听\n22:06 月月 [语音 3s] 来了');
    expect(messages).toHaveLength(2);
    expect(messages[0]!.sender).toBe('张鹏');
    expect(messages[0]!.messageType).toBe('voice');
    expect(messages[0]!.media).toEqual({ type: 'voice', durationSec: 8 });
    expect(mediaContentOf(messages[0]!.text)).toBe('快来听');
    expect(messages[1]!.sender).toBe('月月');
    expect(messages[1]!.media).toEqual({ type: 'voice', durationSec: 3 });
  });

  it('容错写法：省略时长 / 全角冒号 / 可选音频地址 / 无转写', () => {
    const messages = parseAi(
      [
        '私聊：奈奈',
        '21:34 [语音] 只有转写',
        '21:35 [语音：12秒] 全角冒号',
        '21:36 [语音 4s](https://cdn.example.com/@u/a.mp3) 带音频',
        '21:37 [语音 5秒]',
      ].join('\n'),
    );
    expect(messages.map(message => message.messageType)).toEqual(['voice', 'voice', 'voice', 'voice']);
    expect(messages[0]!.media).toEqual({ type: 'voice', durationSec: 0 });
    expect(messages[1]!.media).toEqual({ type: 'voice', durationSec: 12 });
    expect(messages[2]!.media).toEqual({
      type: 'voice',
      durationSec: 4,
      audioUrl: 'https://cdn.example.com/@u/a.mp3',
    });
    // 音频 URL 里的 @ 不应被当成普通 @网名 提及。
    expect(messages[2]!.mentions).toEqual([]);
    expect(mediaContentOf(messages[2]!.text)).toBe('带音频');
    expect(mediaContentOf(messages[3]!.text)).toBe('');
  });

  it('私聊里重复写了对方网名 + 语音标记也能识别并去掉网名；普通纯文本开头的网名仍保留', () => {
    const prefixed = parseAi('私聊：奈奈\n21:34 奈奈 [语音 8秒] 怎么还不睡')[0]!;
    expect(prefixed.messageType).toBe('voice');
    expect(prefixed.text).toBe('[语音 8秒] 怎么还不睡');
    expect(mediaContentOf(prefixed.text)).toBe('怎么还不睡');
    expect(prefixed.sender).toBe('奈奈');

    const plain = parseAi('私聊：奈奈\n21:34 奈奈 今天也要加油')[0]!;
    expect(plain.messageType).toBe('text');
    expect(plain.media).toBeNull();
    expect(plain.text).toBe('奈奈 今天也要加油');
  });
});

describe('入站解析 · 图片消息', () => {
  it('图片描述 + URL：`[图片：描述](https://...)` → image 类型与合法 URL', () => {
    const message = parseAi(
      '私聊：奈奈\n21:35 [图片：海边的夕阳](https://cdn.example.com/sunset.jpg)',
    )[0]!;
    expect(message.messageType).toBe('image');
    expect(message.media).toEqual({ type: 'image', url: 'https://cdn.example.com/sunset.jpg' });
    expect(message.text).toBe('[图片：海边的夕阳](https://cdn.example.com/sunset.jpg)');
    expect(mediaContentOf(message.text)).toBe('海边的夕阳');
    expect(message.mentions).toEqual([]);
  });

  it('无 URL 的图片：`[图片：描述]`、`[图片] 描述`、`[图片]` 都识别为 image，URL 为空（走占位卡）', () => {
    const messages = parseAi(
      ['私聊：奈奈', '21:35 [图片：海边的夕阳]', '21:36 [图片] 窗台上的猫', '21:37 [图片]'].join('\n'),
    );
    expect(messages.map(message => message.messageType)).toEqual(['image', 'image', 'image']);
    expect(messages.map(message => mediaContentOf(message.text))).toEqual(['海边的夕阳', '窗台上的猫', '']);
    for (const message of messages) {
      expect(message.media).toEqual({ type: 'image' });
    }
  });

  it('群聊图片：发言人 + 描述 + 可选 URL；也兼容描述后置 URL', () => {
    const messages = parseAi(
      [
        '群聊：高二(3)班',
        '22:05 张鹏 [图片：校门口的晚霞](https://cdn.example.com/a.png)',
        '22:06 月月 [图片] 奶茶 (https://cdn.example.com/b.jpg)',
      ].join('\n'),
    );
    expect(messages[0]!.sender).toBe('张鹏');
    expect(messages[0]!.messageType).toBe('image');
    expect(messages[0]!.media).toEqual({ type: 'image', url: 'https://cdn.example.com/a.png' });
    expect(messages[1]!.sender).toBe('月月');
    expect(messages[1]!.media).toEqual({ type: 'image', url: 'https://cdn.example.com/b.jpg' });
    expect(mediaContentOf(messages[1]!.text)).toBe('奶茶');
  });

  it('data:image 栅格数据 URL 合法；描述里的 @ 仍能解析为提及，但 URL 里的 @ 不会误成提及', () => {
    const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const dataMessage = parseAi(`私聊：奈奈\n21:35 [图片：像素](${dataUrl})`)[0]!;
    expect(dataMessage.messageType).toBe('image');
    expect(dataMessage.media).toEqual({ type: 'image', url: dataUrl });

    const mentionMessage = parseAi(
      '群聊：高二(3)班\n22:05 张鹏 [图片：@月月 看这张](https://cdn.example.com/@shots/a.png)',
    )[0]!;
    expect(mentionMessage.messageType).toBe('image');
    expect(mentionMessage.mentions).toEqual(['月月']);
    expect(mentionMessage.mentionedNames).toEqual(['月月']);
  });
});

describe('纯文本回归（原有行为完全不变）', () => {
  it('普通文本的 messageType 为 text、media 为 null，@提及 / @编号 / 引用主人照旧', () => {
    const messages = parsePhoneMessages(
      [
        '私聊：奈奈',
        '000125090521340001 21:34 我也投浅蓝色一票',
        '000125090521360001 21:36 @000125090521340001 我也觉得 @月月',
      ].join('\n'),
    );
    expect(messages.map(message => message.messageType)).toEqual(['text', 'text']);
    expect(messages.map(message => message.media)).toEqual([null, null]);
    expect(messages[1]!.quotedId).toBe('000125090521340001');
    expect(messages[1]!.quotedSender).toBe('奈奈');
    expect(messages[1]!.mentions).toEqual(['月月']);
    expect(messages[1]!.mentionedNames).toEqual(['月月', '奈奈']);
    expect(messages[1]!.text).toBe('@000125090521340001 我也觉得 @月月');
  });

  it('只是以 [ 开头但不是语音/图片标记的普通文本仍是 text（例如 [语音识别] / [图片说明]）', () => {
    const messages = parseAi(
      ['私聊：奈奈', '21:40 [语音识别] 这个功能好用吗', '21:41 [图片说明] 这是文字'].join('\n'),
    );
    expect(messages.map(message => message.messageType)).toEqual(['text', 'text']);
    expect(messages.map(message => message.media)).toEqual([null, null]);
    expect(messages[0]!.text).toBe('[语音识别] 这个功能好用吗');
  });
});

// ---------------------------------------------------------------------------
// 2. 编号派生 / 格式化 / URL 安全 / 出站构造
// ---------------------------------------------------------------------------

describe('deriveMessageIds 与语音/图片兼容', () => {
  it('AI 只写 HH:mm 的语音/图片行能补 18 位编号并解析；同一分钟多条编号唯一', () => {
    const aiText = [
      '私聊：奈奈',
      '22:10 [语音 8秒] 怎么还不睡',
      '22:10 [图片：窗外的月亮](https://cdn.example.com/moon.jpg)',
      '22:10 晚安',
      '群聊：高二(3)班',
      '22:11 张鹏 [语音 5秒] 明天见',
    ].join('\n');
    const derived = deriveMessageIds(aiText, {
      floor: 2,
      date: DATE,
      roleCodeForSender: sender => (sender === '张鹏' ? 0x11 : 1),
    });
    expect(derived.skippedLines).toEqual([]);
    expect(derived.ids).toHaveLength(4);
    const ids = derived.ids.map(item => item.id);
    expect(new Set(ids).size).toBe(4);
    expect(ids.every(isValidMessageId)).toBe(true);
    expect(ids[0]).toBe(NANA_ID);
    // 同一分钟、同一角色：秒数顺延保证唯一，仍落在 22:10 附近。
    expect(ids[1]).toBe('000225090522100101');
    expect(ids[2]).toBe('000225090522100201');
    expect(ids[3]!.startsWith('00022509052211')).toBe(true);

    const messages = parsePhoneMessages(derived.text);
    expect(messages.map(message => message.messageType)).toEqual(['voice', 'image', 'text', 'voice']);
    expect(messages.map(message => message.time)).toEqual(['22:10', '22:10:01', '22:10:02', '22:11']);
    expect(messages[1]!.media).toEqual({ type: 'image', url: 'https://cdn.example.com/moon.jpg' });
    expect(messages[3]!.sender).toBe('张鹏');
    expect(mediaContentOf(messages[3]!.text)).toBe('明天见');
  });

  it('parse → format → parse：语音/图片核心字段可还原；引用 token 补在标记前也能识别媒体类型', () => {
    const original = [
      '私聊：奈奈',
      `${PHONE_LINE('000225090522100001', '22:10', '[语音 8秒] 怎么还不睡')}`,
      `${PHONE_LINE(NANA_2211, '22:11', '[图片：海边的夕阳](https://cdn.example.com/a.jpg)')}`,
    ].join('\n');
    const parsed = parsePhoneMessages(original);
    const formatted = formatPhoneMessages(parsed);
    expect(formatted).toBe(original);
    const again = parsePhoneMessages(formatted);
    expect(again.map(message => [message.messageType, message.media, message.text])).toEqual(
      parsed.map(message => [message.messageType, message.media, message.text]),
    );

    // 引用一个不存在于正文里的编号：格式化器把 @编号 补在正文最前面。
    const quoted = formatPhoneMessages([
      {
        kind: 'private',
        conversationName: '奈奈',
        text: '[语音 8秒] 怎么还不睡',
        id: '000225090522100001',
        quotedId: '000225090522110001',
      },
    ]);
    expect(quoted).toContain('@000225090522110001 [语音 8秒] 怎么还不睡');
    const reparsed = parsePhoneMessages(quoted)[0]!;
    expect(reparsed.messageType).toBe('voice');
    expect(reparsed.media).toEqual({ type: 'voice', durationSec: 8 });
    expect(reparsed.quotedId).toBe('000225090522110001');
    expect(mediaContentOf(reparsed.text)).toBe('怎么还不睡');
  });
});

describe('媒体 URL 安全校验', () => {
  it('合法：http(s) / data:image 栅格 / data:audio；拒绝 javascript:、data:image/svg+xml、ftp、引号注入等', () => {
    expect(isSafeImageUrl('https://cdn.example.com/a.jpg?x=1#y')).toBe(true);
    expect(isSafeImageUrl('http://example.com/a.png')).toBe(true);
    expect(isSafeImageUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
    expect(isSafeImageUrl('data:image/jpeg;base64,/9j/4AAQ')).toBe(true);
    expect(isSafeImageUrl('https://cdn.example.com/@shots/a.png')).toBe(true);
    expect(isSafeImageUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeImageUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isSafeImageUrl('ftp://example.com/a.png')).toBe(false);
    expect(isSafeImageUrl('https://example.com/a.png" onerror="alert(1)')).toBe(false);
    expect(isSafeImageUrl('https://example.com/a b.png')).toBe(false);
    expect(isSafeImageUrl('')).toBe(false);
    expect(isSafeImageUrl(`https://example.com/${'a'.repeat(5000)}.png`)).toBe(false);

    expect(isSafeAudioUrl('https://cdn.example.com/a.mp3')).toBe(true);
    expect(isSafeAudioUrl('data:audio/mpeg;base64,SUQzBAAAAAA=')).toBe(true);
    expect(isSafeAudioUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeAudioUrl('data:audio/svg+xml;base64,PHN2Zz4=')).toBe(false);
  });

  it('入站危险 URL 被丢弃（图片退化为占位卡）、报 invalid-media-url，且不渲染、不回写；普通括号词仍留在描述里', () => {
    const issues: Array<{ code: string; message: string }> = [];
    const derived = deriveMessageIds(
      [
        '私聊：奈奈',
        '21:34 [图片：坏图](javascript:alert(1))',
        '21:35 [图片：svg 注入](data:image/svg+xml;base64,PHN2Zz4=)',
        '21:36 [图片：普通括号]（笑）',
        '21:37 [语音 4秒] 哈哈哈 (笑)',
      ].join('\n'),
      { floor: 2, date: DATE, roleCodeForSender: () => 1 },
    );
    const messages = parsePhoneMessages(derived.text, {
      onIssue: issue => issues.push({ code: issue.code, message: issue.message }),
    });
    expect(messages).toHaveLength(4);
    expect(messages[0]!.messageType).toBe('image');
    expect(messages[0]!.media).toEqual({ type: 'image' });
    expect(mediaContentOf(messages[0]!.text)).toBe('坏图');
    expect(messages[1]!.media).toEqual({ type: 'image' });
    expect(mediaContentOf(messages[1]!.text)).toBe('svg 注入');
    expect(issues.map(issue => issue.code)).toEqual(['invalid-media-url', 'invalid-media-url']);
    expect(issues[0]!.message).toContain('javascript:alert(1)');

    // 不是 URL 的普通括号词（笑）不应被吞掉，也不应报 issue。
    expect(mediaContentOf(messages[2]!.text)).toBe('普通括号 （笑）');
    expect(mediaContentOf(messages[3]!.text)).toBe('哈哈哈 (笑)');
  });
});

describe('出站语音 / 图片正文构造（compose*）', () => {
  it('语音：`[语音 N秒] 转写`；无转写只写 `[语音 N秒]`；时长非法 / 超限给出明确错误', () => {
    expect(composeVoiceMessage({ durationSec: 8, transcript: '怎么还不睡' })).toEqual({
      ok: true,
      text: '[语音 8秒] 怎么还不睡',
      durationSec: 8,
      transcript: '怎么还不睡',
    });
    expect(composeVoiceMessage({ durationSec: 5 })).toEqual({
      ok: true,
      text: '[语音 5秒]',
      durationSec: 5,
      transcript: '',
    });
    // 字符串时长（输入框 v-model.number 空值）与换行压缩
    expect(composeVoiceMessage({ durationSec: ' 7 ', transcript: '第一行\n第二行' }).text).toBe(
      '[语音 7秒] 第一行 第二行',
    );
    expect(composeVoiceMessage({ durationSec: 0 }).ok).toBe(false);
    expect(composeVoiceMessage({ durationSec: '' }).ok).toBe(false);
    expect(composeVoiceMessage({ durationSec: 'abc' }).ok).toBe(false);
    expect(composeVoiceMessage({ durationSec: 3601 }).ok).toBe(false);
    const tooLong = composeVoiceMessage({ durationSec: 5, transcript: '字'.repeat(2001) });
    expect(tooLong.ok).toBe(false);
    expect(tooLong.error).toContain('转文字稿');
  });

  it('图片：描述必填、URL 可选且必须安全；生成的正文能被解析器还原为 image + 描述 + URL', () => {
    const withUrl = composeImageMessage({ description: '海边的夕阳', url: 'https://cdn.example.com/a.jpg' });
    expect(withUrl).toEqual({
      ok: true,
      text: '[图片：海边的夕阳](https://cdn.example.com/a.jpg)',
      description: '海边的夕阳',
      url: 'https://cdn.example.com/a.jpg',
    });
    const withoutUrl = composeImageMessage({ description: '窗台上的猫' });
    expect(withoutUrl).toEqual({
      ok: true,
      text: '[图片：窗台上的猫]',
      description: '窗台上的猫',
      url: '',
    });
    // 描述里的 `]` 换成全角，避免提前闭合标记；换行压成空格。
    const tricky = composeImageMessage({ description: '图[1]\n说明' });
    expect(tricky.text).toBe('[图片：图[1］ 说明]');
    const parsed = parseAi(`私聊：奈奈\n21:35 ${tricky.text}`)[0]!;
    expect(parsed.messageType).toBe('image');
    expect(mediaContentOf(parsed.text)).toBe('图[1］ 说明');

    expect(composeImageMessage({ description: '   ' }).ok).toBe(false);
    expect(composeImageMessage({}).error).toContain('图片描述');
    expect(composeImageMessage({ description: 'x', url: 'javascript:alert(1)' }).ok).toBe(false);
    expect(composeImageMessage({ description: 'x', url: 'data:image/svg+xml;base64,PHN2Zz4=' }).ok).toBe(false);
    expect(composeImageMessage({ description: 'x', url: 'ftp://a/b.png' }).ok).toBe(false);
    expect(composeImageMessage({ description: 'x', url: 'https://cdn.example.com/a.png' }).ok).toBe(true);
    expect(composeImageMessage({ description: 'x', url: 'data:image/png;base64,iVBORw0KGgo=' }).ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. 出站预发送 / outbox 展开
// ---------------------------------------------------------------------------

describe('语音 / 图片出站预发送（沿用 outbox，V0.2 20 位编号展开）', () => {
  it('手机本地气泡与展开到酒馆的文案都是 `[语音 8秒] 文字` / `[图片：描述](url)`，仍用 (编号) 预发送；展开文本为 V0.2 纯文本行格式', () => {
    const textarea = mountTextarea();
    const voiceText = composeVoiceMessage({ durationSec: 8, transcript: '怎么还不睡' }).text!;
    const imageText = composeImageMessage({ description: '海边的夕阳', url: 'https://cdn.example.com/a.jpg' }).text!;

    const voice = sendPhoneMessage('private', '奈奈', voiceText);
    const image = sendPhoneMessage('group', '高二(3)班', imageText);
    expect(voice.ok && image.ok).toBe(true);
    expect(textarea.value).toBe(`(message:${voice.id})(message:${image.id})`);
    expect(getUnreadCount('private', '奈奈')).toBe(0);
    expect(getTotalUnreadCount()).toBe(0);

    // V0.2：编号为 20 位（楼层 + 时间 + 聊天编号）。
    expect(voice.id).toMatch(/^[0-9A-F]{24}$/);
    expect(image.id).toMatch(/^[0-9A-F]{24}$/);
    // 本地气泡的 text 与 outbox 展开文本完全一致（同一份正文）。
    expect(localOutgoingBubbles.map(bubble => bubble.text)).toEqual([voiceText, imageText]);
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    // 展开文本：纯文本行格式（头行 + 行首 20 位编号 00:正文），AI 按转写规则沿用编号入库。
    expect(textarea.value).toContain('【我发出的手机消息】');
    expect(textarea.value).toMatch(/私聊:[0-9A-F]{4} 主视角:00 时间:\d{2}:\d{2}/);
    expect(textarea.value).toMatch(/群聊:[0-9A-F]{4} 主视角:00 时间:\d{2}:\d{2}/);
    expect(textarea.value).toContain(`${voice.id} 00:[语音 8秒] 怎么还不睡`);
    expect(textarea.value).toContain(`${image.id} 00:[图片：海边的夕阳](https://cdn.example.com/a.jpg)`);
    expect(textarea.value).not.toContain('私聊：奈奈'); // 旧格式不再使用
    expect(localOutgoingBubbles.map(bubble => bubble.status)).toEqual(['expanded', 'expanded']);
    expect(hasOutboxEntry(voice.id!) || hasOutboxEntry(image.id!)).toBe(false);
  });

  it('本机录音的 audioUrl 只留在本地气泡：不进展开文案、不写 sessionStorage、刷新后语音条仍可显示', () => {
    const textarea = mountTextarea();
    const text = composeVoiceMessage({ durationSec: 3, transcript: '刚录的' }).text!;
    const sent = sendPhoneMessage('private', '奈奈', text, { audioUrl: 'blob:https://phone.local/voice-1' });
    expect(sent.ok).toBe(true);
    expect(localOutgoingBubbles[0]!.audioUrl).toBe('blob:https://phone.local/voice-1');
    const saved = sessionStorage.getItem(OUTBOX_STORAGE_KEY);
    expect(saved).toContain('[语音 3秒] 刚录的');
    expect(saved).not.toContain('blob:');
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toContain(`${sent.id} 00:[语音 3秒] 刚录的`);
    expect(textarea.value).not.toContain('blob:');

    // 刷新恢复：气泡仍是语音正文（没有 blob 音频 → UI 回退为模拟播放条）。
    resetTransientMessages();
    sessionStorage.setItem(OUTBOX_STORAGE_KEY, saved!);
    restoreTransientMessagesFromStorage();
    expect(localOutgoingBubbles).toHaveLength(1);
    expect(localOutgoingBubbles[0]!.text).toBe('[语音 3秒] 刚录的');
    expect(localOutgoingBubbles[0]!.audioUrl).toBeUndefined();
  });

  it('不安全的 audioUrl 被忽略；空文本仍按原逻辑拒绝发送', () => {
    mountTextarea();
    const sent = sendPhoneMessage('private', '奈奈', '[语音 2秒] 测试', { audioUrl: 'javascript:alert(1)' });
    expect(sent.ok).toBe(true);
    expect(localOutgoingBubbles[0]!.audioUrl).toBeUndefined();
    expect(sendPhoneMessage('private', '奈奈', '   ').ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 4. 入库 + 未读 + 重新生成清理 + 删除 + 管理兼容
// ---------------------------------------------------------------------------

describe('服务层：语音/图片入库、未读、重新生成、删除', () => {
  const AI_V1 = [
    '私聊：奈奈',
    '22:10 [语音 8秒] 怎么还不睡',
    '22:11 [图片：海边的夕阳](https://cdn.example.com/a.jpg)',
    '22:12 普通文字',
  ].join('\n');

  it('capture 入库：两类新记录带 messageType/media/来源楼层，按编号时间排序；未读按条数统计', () => {
    const result = capture(AI_V1);
    expect(result).toEqual({ parsed: 3, added: 3, updated: 0, removed: 0 });
    const records = getConversationRecords('private', '奈奈');
    expect(records.map(record => record.id)).toEqual([
      NANA_ID,
      '000225090522110001',
      '000225090522120001',
    ]);
    const [voice, image, plain] = records;
    expect(voice!.messageType).toBe('voice');
    expect(voice!.media).toEqual({ type: 'voice', durationSec: 8 });
    expect(voice!.text).toBe('[语音 8秒] 怎么还不睡');
    expect(voice!.sender).toBe('奈奈');
    expect(voice!.time).toBe('22:10');
    expect(voice!.dateTime).toBe('2025-09-05 22:10:00');
    expect(voice!.sourceChatId).toBe('chat-A');
    expect(voice!.sourceFloor).toBe(2);

    expect(image!.messageType).toBe('image');
    expect(image!.media).toEqual({ type: 'image', url: 'https://cdn.example.com/a.jpg' });
    expect(image!.time).toBe('22:11');

    expect(plain!.messageType).toBe('text');
    expect(plain!.media).toBeNull();
    expect(plain!.text).toBe('普通文字');

    expect(getUnreadCount('private', '奈奈')).toBe(3);
    expect(getTotalUnreadCount()).toBe(3);
    expect(getUnreadCount('group', '高二(3)班')).toBe(0);

    // 重复捕获幂等：不新增、不重复标未读。
    const again = capture(AI_V1);
    expect(again).toEqual({ parsed: 3, added: 0, updated: 0, removed: 0 });
    expect(getUnreadCount('private', '奈奈')).toBe(3);

    // 打开会话后全部已读；再回扫不重新标未读。
    setActiveConversation('private', '奈奈');
    expect(markConversationRead('private', '奈奈')).toBe(true);
    expect(getUnreadCount('private', '奈奈')).toBe(0);
    capture(AI_V1);
    expect(getUnreadCount('private', '奈奈')).toBe(0);
  });

  it('正在查看的聊天里新到的语音/图片直接已读；群聊里的未读单独计数', () => {
    setActiveConversation('private', '奈奈');
    capture('私聊：奈奈\n22:10 [语音 4秒] 在吗');
    capture('群聊：高二(3)班\n22:11 张鹏 [图片：晚霞](https://cdn.example.com/a.png)');
    expect(getUnreadCount('private', '奈奈')).toBe(0);
    expect(getUnreadCount('group', '高二(3)班')).toBe(1);
    expect(getTotalUnreadCount()).toBe(1);
    const groupRecord = getConversationRecords('group', '高二(3)班')[0]!;
    expect(groupRecord.messageType).toBe('image');
    expect(groupRecord.sender).toBe('张鹏');
    expect(groupRecord.time).toBe('22:11');
    expect(groupRecord.media).toEqual({ type: 'image', url: 'https://cdn.example.com/a.png' });
  });

  it('重新生成：旧版本的语音/图片被清理，新版本媒体消息正常入库；变成纯文本时全部清掉', () => {
    capture(AI_V1);
    expect(getMessageRecords()).toHaveLength(3);

    const v2 = capture('私聊：奈奈\n22:10 [语音 5秒] 新版本语音\n22:15 [图片：新图]');
    // 22:10 的编号不变 → 更新；旧 22:11 图片 / 22:12 文本消失 → 移除；22:15 新增。
    expect(v2.removed).toBe(2);
    expect(v2.added).toBe(1);
    expect(v2.updated).toBe(1);
    const records = getConversationRecords('private', '奈奈');
    expect(records.map(record => [record.text, record.messageType, record.media])).toEqual([
      ['[语音 5秒] 新版本语音', 'voice', { type: 'voice', durationSec: 5 }],
      ['[图片：新图]', 'image', { type: 'image' }],
    ]);

    const plain = capture('这一次重新生成只是普通剧情，没有手机消息。');
    expect(plain).toEqual({ parsed: 0, added: 0, updated: 0, removed: 2 });
    expect(getMessageRecords()).toEqual([]);
  });

  it('删除语音/图片记录：进墓碑、未读减少、回扫不复活；删掉的引用仍能兜底', () => {
    const text = [
      '私聊：奈奈',
      '22:10 [语音 8秒] 怎么还不睡',
      `22:11 @${NANA_ID} [图片：引用回复](https://cdn.example.com/a.jpg)`,
    ].join('\n');
    capture(text);
    expect(getUnreadCount('private', '奈奈')).toBe(2);
    const imageId = '000225090522110001';
    const imageRecord = recordById(imageId);
    expect(imageRecord.quotedId).toBe(NANA_ID);
    expect(imageRecord.quotedSender).toBe('奈奈');

    expect(deleteStoredMessage(NANA_ID)).toEqual({ ok: true, id: NANA_ID });
    expect(getMessageRecords().map(record => record.id)).toEqual([imageId]);
    expect(getUnreadCount('private', '奈奈')).toBe(1);
    expect(getTotalUnreadCount()).toBe(1);
    expect(deleteStoredMessage(imageId).ok).toBe(true);
    expect(getMessageRecords()).toEqual([]);
    expect(getUnreadCount('private', '奈奈')).toBe(0);

    // 回扫同一楼层不复活。
    const again = capture(text);
    expect(again.added).toBe(0);
    expect(getMessageRecords()).toEqual([]);
  });

  it('消息管理兼容：语音/图片的正文仍是可读标记文本，可按「语音」「图片」或描述/转写搜索', () => {
    capture(AI_V1);
    const moduleState = (phoneStore.state as unknown as { modules: { messages: unknown } }).modules.messages;
    const all = buildMessageManagerViewModel(moduleState, 50, {});
    expect(all.total).toBe(3);
    expect(all.rows.map(row => row.fullText)).toEqual(
      expect.arrayContaining(['[语音 8秒] 怎么还不睡', '[图片：海边的夕阳](https://cdn.example.com/a.jpg)']),
    );
    const voice = buildMessageManagerViewModel(moduleState, 50, { query: '语音' });
    expect(voice.matched).toBe(1);
    expect(voice.rows[0]!.id).toBe(NANA_ID);
    const image = buildMessageManagerViewModel(moduleState, 50, { query: '海边的夕阳' });
    expect(image.matched).toBe(1);
    expect(image.rows[0]!.fullText).toContain('[图片：');
    const plain = buildMessageManagerViewModel(moduleState, 50, { query: '普通文字' });
    expect(plain.matched).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 5. 旧记录归一 / 本机编辑
// ---------------------------------------------------------------------------

describe('旧记录与半新记录归一（normalizeStoredMessage）', () => {
  it('缺 messageType/media 的旧记录按正文推断类型；普通文本仍是 text；显式 text 不被标记改类型', () => {
    const rawRecords = [
      {
        id: NANA_ID,
        kind: 'private',
        conversationName: '奈奈',
        sender: '奈奈',
        text: '[语音 6秒] 旧记录也能识别',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
        dateTime: '2025-09-05 22:10:00',
        time: '22:10',
        floor: 2,
        roleCode: 1,
      },
      {
        id: '000225090522110001',
        kind: 'private',
        conversationName: '奈奈',
        sender: '奈奈',
        text: '旧版纯文本',
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
        dateTime: '2025-09-05 22:11:00',
        time: '22:11',
        floor: 2,
        roleCode: 1,
      },
      {
        id: '000225090522120001',
        kind: 'private',
        conversationName: '奈奈',
        sender: '奈奈',
        text: '[图片：显式 text 声明](https://cdn.example.com/a.jpg)',
        messageType: 'text',
        media: null,
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
        dateTime: '2025-09-05 22:12:00',
        time: '22:12',
        floor: 2,
        roleCode: 1,
      },
      {
        id: '000225090522130001',
        kind: 'private',
        conversationName: '奈奈',
        sender: '奈奈',
        text: '[图片：坏链接归一](javascript:alert(1))',
        messageType: 'image',
        media: { type: 'image', url: 'javascript:alert(1)' },
        quotedId: null,
        quotedIds: [],
        quotedSender: null,
        mentions: [],
        mentionedNames: [],
        dateTime: '2025-09-05 22:13:00',
        time: '22:13',
        floor: 2,
        roleCode: 1,
      },
    ];
    (phoneStore.state as unknown as { modules: Record<string, unknown> }).modules.messages = { records: rawRecords };
    const records = getMessageRecords();
    expect(records.map(record => record.messageType)).toEqual(['voice', 'text', 'text', 'image']);
    expect(records[0]!.media).toEqual({ type: 'voice', durationSec: 6 });
    expect(records[1]!.media).toBeNull();
    expect(records[2]!.media).toBeNull();
    expect(records[2]!.text.startsWith('[图片：显式 text')).toBe(true);
    // 归一化时危险 URL 被丢弃。
    expect(records[3]!.media).toEqual({ type: 'image' });
  });
});

describe('本机编辑已入库消息（editStoredMessage）', () => {
  it('编辑普通消息：只改手机总账的 text/editedAt，不动酒馆正文与编号/时间；回扫时保留本机编辑', () => {
    capture('私聊：奈奈\n22:10 第一版消息\n22:12 另一条');
    expect(getMessageRecords().map(record => record.text)).toEqual(['第一版消息', '另一条']);

    const before = Date.now();
    const result = editStoredMessage(NANA_ID, '  我改过的消息  ');
    expect(result.ok).toBe(true);
    expect(result.id).toBe(NANA_ID);
    expect(result.record!.text).toBe('我改过的消息');
    expect(result.record!.editedAt).toBeGreaterThanOrEqual(before);
    expect(result.record!.originalText).toBe('第一版消息');
    expect(result.record!.messageType).toBe('text');
    expect(result.record!.id).toBe(NANA_ID);
    expect(result.record!.time).toBe('22:10');
    expect(result.record!.sender).toBe('奈奈');

    // 写回 live state（可持久化）：原始记录上已有 text/editedAt/originalText。
    const raw = (phoneStore.state as unknown as { modules: { messages: { records: Array<Record<string, unknown>> } } })
      .modules.messages.records;
    expect(raw[0]!.text).toBe('我改过的消息');
    expect(raw[0]!.editedAt).toBe(result.record!.editedAt);
    expect(raw[1]!.text).toBe('另一条');

    // 重新回扫同一个 AI 楼层（原始正文没变）：保留本机编辑，不覆盖。
    const recap = capture('私聊：奈奈\n22:10 第一版消息\n22:12 另一条');
    expect(recap.added + recap.updated + (recap.removed ?? 0)).toBe(0);
    expect(recordById(NANA_ID).text).toBe('我改过的消息');
    expect(recordById(NANA_ID).editedAt).toBe(result.record!.editedAt);

    // AI 楼层真的被重新生成为不同内容：按新内容覆盖并清掉编辑标记。
    capture('私聊：奈奈\n22:10 重新生成的新消息\n22:12 另一条');
    const regenerated = recordById(NANA_ID);
    expect(regenerated.text).toBe('重新生成的新消息');
    expect(regenerated.editedAt).toBeUndefined();
    expect(regenerated.originalText).toBeUndefined();
  });

  it('编辑语音转写 / 把普通消息改成语音或图片：类型与 media 重新解析；非法入参不改数据', () => {
    capture(
      '私聊：奈奈\n22:10 [语音 8秒] 原转写\n22:11 [图片：原图](https://cdn.example.com/a.jpg)\n22:12 普通',
    );
    // 语音改转写（保留标记）。
    const voiceEdited = editStoredMessage(NANA_ID, '[语音 8秒] 改过的转写');
    expect(voiceEdited.ok).toBe(true);
    expect(voiceEdited.record!.messageType).toBe('voice');
    expect(voiceEdited.record!.media).toEqual({ type: 'voice', durationSec: 8 });
    expect(voiceEdited.record!.text).toBe('[语音 8秒] 改过的转写');
    expect(mediaContentOf(voiceEdited.record!.text)).toBe('改过的转写');
    expect(voiceEdited.record!.editedAt).toBeGreaterThan(0);

    // 改时长与音频地址。
    const audioEdited = editStoredMessage(NANA_ID, '[语音 15秒](https://cdn.example.com/a.mp3) 新转写');
    expect(audioEdited.record!.messageType).toBe('voice');
    expect(audioEdited.record!.media).toEqual({
      type: 'voice',
      durationSec: 15,
      audioUrl: 'https://cdn.example.com/a.mp3',
    });

    // 图片换成另一张 + 新描述。
    const imageEdited = editStoredMessage('000225090522110001', '[图片：改过的图](https://cdn.example.com/b.png)');
    expect(imageEdited.record!.messageType).toBe('image');
    expect(imageEdited.record!.media).toEqual({ type: 'image', url: 'https://cdn.example.com/b.png' });
    expect(mediaContentOf(imageEdited.record!.text)).toBe('改过的图');

    // 普通消息改为语音。
    const toVoice = editStoredMessage('000225090522120001', '[语音 3秒] 刚转成语音');
    expect(toVoice.record!.messageType).toBe('voice');
    expect(toVoice.record!.media).toEqual({ type: 'voice', durationSec: 3 });

    // 危险 URL 编辑：图片类型保留，但 URL 被丢弃（不写进状态）。
    const badUrl = editStoredMessage('000225090522110001', '[图片：坏地址](javascript:alert(1))');
    expect(badUrl.ok).toBe(true);
    expect(badUrl.record!.messageType).toBe('image');
    expect(badUrl.record!.media).toEqual({ type: 'image' });
    expect(badUrl.record!.text).toBe('[图片：坏地址](javascript:alert(1))');

    // 非法入参：全部 ok:false 且数据不变。
    const snapshot = getMessageRecords();
    expect(editStoredMessage('not-an-id', 'x').ok).toBe(false);
    expect(editStoredMessage('000225090522590001', '不存在').ok).toBe(false);
    expect(editStoredMessage(NANA_ID, '   ').ok).toBe(false);
    expect(editStoredMessage(NANA_ID, '字'.repeat(2001)).ok).toBe(false);
    expect(getMessageRecords()).toEqual(snapshot);
  });

  it('编辑时新增 @编号 引用会重新解析 quotedId/quotedSender/提及；UNREAD 状态保持不变', () => {
    capture('私聊：奈奈\n22:10 第一条\n22:11 第二条');
    expect(getUnreadCount('private', '奈奈')).toBe(2);
    const result = editStoredMessage('000225090522110001', `@${NANA_ID} 回复第一条 @月月`);
    expect(result.ok).toBe(true);
    expect(result.record!.quotedId).toBe(NANA_ID);
    expect(result.record!.quotedSender).toBe('奈奈');
    expect(result.record!.mentions).toEqual(['月月']);
    expect(result.record!.mentionedNames).toEqual(['月月', '奈奈']);
    expect(result.record!.text).toBe(`@${NANA_ID} 回复第一条 @月月`);
    // 未读不受编辑影响。
    expect(getUnreadCount('private', '奈奈')).toBe(2);
    // 编辑后引用条的目标能解析到。
    expect(recordById(NANA_ID).text).toBe('第一条');
  });
});

// 供调试：确保解析结果带 line 字段且类型稳定（避免误用 any）。
describe('解析结果形状', () => {
  it('媒体消息仍带 line / floor / roleCode 等编号派生字段', () => {
    const message: ParsedPhoneMessage = parsePhoneMessages(
      `私聊：奈奈\n${NANA_ID} 22:10 [图片：海边的夕阳](https://cdn.example.com/a.jpg)`,
    )[0]!;
    expect(message.line).toBe(2);
    expect(message.floor).toBe(2);
    expect(message.roleCode).toBe(1);
    expect(message.dateTime).toBe('2025-09-05 22:10:00');
    expect(parseMediaBody(message.text).messageType).toBe('image');
  });
});
