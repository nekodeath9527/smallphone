/**
 * V0.2 正文卡片界面测试：<phone_message> 气泡卡 + 各模块定制排版。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { parseChatBodyBlocks } from '../src/app/chat-body-format';
import { buildChatBodyCard } from '../src/app/chat-body-render';
import { phoneStore } from '../src/app/store';
import { createInitialCardState, type CardState } from '../src/core/card-state';

function makeState(): CardState {
  const state = createInitialCardState(null, 1_700_000_000_000);
  (state.profile.contacts as any[]).push(
    { id: 'c1', name: '遇露', nickname: '遇露', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
    { id: 'c2', name: '老猫', nickname: '老猫', roleCode: 2, avatar: '', chatBg: '', dynamicBg: '' },
  );
  (state.modules as any).chats = {
    entries: {
      '0007': { chatCode: '0007', kind: 'private', name: '遇露', perspective: '00', members: ['00', '01'], createdAt: 1 },
      '0002': { chatCode: '0002', kind: 'group', name: '摄影社', perspective: '00', members: ['00', '01', '02'], createdAt: 2 },
    },
  };
  return state;
}

beforeEach(() => {
  phoneStore.state = makeState();
});

afterEach(() => {
  phoneStore.state = null;
});

const PHONE_MESSAGE_RAW = [
  '剧情正文。',
  '<phone_message>',
  '私聊:0007 主视角:00 时间:21:34',
  '01:你好呀',
  '00:刚下课',
  '01:收到',
  '</phone_message>',
].join('\n');

describe('phone_message 块 → 聊天气泡卡', () => {
  it('解析出 phoneChat：3 行、主视角 00 的行 me=true、秒顺延时间', () => {
    const blocks = parseChatBodyBlocks(PHONE_MESSAGE_RAW);
    expect(blocks).toHaveLength(1);
    const block = blocks[0]!;
    expect(block.kind).toBe('phone_message');
    expect(block.phoneChat).toBeTruthy();
    const chat = block.phoneChat!;
    expect(chat.kind).toBe('private');
    expect(chat.chatCode).toBe('0007');
    expect(chat.rows).toHaveLength(3);
    expect(chat.rows[0]).toMatchObject({ seq: '01', text: '你好呀', me: false, time: '21:34' });
    expect(chat.rows[1]).toMatchObject({ seq: '00', text: '刚下课', me: true, time: '21:34:01' });
    expect(chat.rows[2]).toMatchObject({ seq: '01', text: '收到', me: false });
  });

  it('卡片 DOM：标题带联系人名、气泡方向、发言人网名', () => {
    const block = parseChatBodyBlocks(PHONE_MESSAGE_RAW)[0]!;
    const card = buildChatBodyCard(block);
    expect(card.dataset.spChatCard).toBe('phone_message');
    expect(card.open).toBe(true);
    expect(card.querySelector('.sp-chat-title')?.textContent).toBe('私聊 · 遇露');
    expect(card.querySelector('.sp-chat-brief')?.textContent).toContain('3 条消息');
    const bubbles = card.querySelectorAll('.sp-chat-msg');
    expect(bubbles).toHaveLength(3);
    expect(bubbles[0]!.classList.contains('sp-chat-msg--other')).toBe(true);
    expect(bubbles[1]!.classList.contains('sp-chat-msg--me')).toBe(true);
    expect(bubbles[0]!.querySelector('.sp-chat-msg-sender')?.textContent).toBe('遇露');
    expect(bubbles[1]!.querySelector('.sp-chat-msg-sender')?.textContent).toBe('我');
    expect(bubbles[0]!.querySelector('.sp-chat-msg-text')?.textContent).toBe('你好呀');
  });

  it('语音 / 图片 / 引用标记渲染成徽标与说明', () => {
    const raw = [
      '<phone_message>',
      '私聊:0007 主视角:00 时间:21:40',
      '01:[语音 8秒] 怎么还不睡',
      '01:[图片：窗台上的猫]',
      '00:@00012509052134000007 回复你',
      '</phone_message>',
    ].join('\n');
    const block = parseChatBodyBlocks(raw)[0]!;
    const card = buildChatBodyCard(block);
    const voices = card.querySelectorAll('.sp-chat-kind--voice');
    expect(voices).toHaveLength(1);
    expect(voices[0]!.textContent).toContain('语音 8秒');
    expect(card.textContent).toContain('怎么还不睡');
    const images = card.querySelectorAll('.sp-chat-kind--image');
    expect(images).toHaveLength(1);
    expect(card.textContent).toContain('窗台上的猫');
    const quotes = card.querySelectorAll('.sp-chat-quote-chip');
    expect(quotes).toHaveLength(1);
    expect(quotes[0]!.textContent).toContain('引用');
    expect(card.textContent).toContain('回复你');
  });

  it('群聊卡：发言人由序号反解；偷看卡标题为「偷看」', () => {
    const groupRaw = [
      '<phone_message>',
      '群聊:0002 主视角:00 时间:08:05',
      '01:大家好',
      '02:早',
      '</phone_message>',
    ].join('\n');
    const groupCard = buildChatBodyCard(parseChatBodyBlocks(groupRaw)[0]!);
    expect(groupCard.querySelector('.sp-chat-title')?.textContent).toBe('群聊 · 摄影社');
    expect(groupCard.textContent).toContain('老猫');

    const peekRaw = [
      '<phone_message>',
      '私聊:000C 主视角:03 时间:23:59',
      '01:她说什么',
      '03:他说这个',
      '</phone_message>',
    ].join('\n');
    const peekBlock = parseChatBodyBlocks(peekRaw)[0]!;
    expect(peekBlock.phoneChat!.kind).toBe('peek');
    const peekCard = buildChatBodyCard(peekBlock);
    expect(peekCard.querySelector('.sp-chat-title')?.textContent).toContain('偷看');
  });

  it('新聊天块（私聊:新）：标题用新名字，不崩', () => {
    const raw = '<phone_message>\n私聊:新 时间:12:00 名字:新朋友\n01:初次见面\n</phone_message>';
    const block = parseChatBodyBlocks(raw)[0]!;
    const card = buildChatBodyCard(block);
    expect(card.querySelector('.sp-chat-title')?.textContent).toBe('私聊 · 新朋友');
  });

  it('格式坏的 phone_message 块：错误提示而不是崩', () => {
    const raw = '<phone_message>没有头行\n01:坏</phone_message>';
    const block = parseChatBodyBlocks(raw)[0]!;
    const card = buildChatBodyCard(block);
    expect(card.textContent).toContain('未能解析');
  });
});

describe('各模块定制卡片排版', () => {
  function render(tag: string, payload: unknown): HTMLElement {
    const raw = `<${tag}>${JSON.stringify(payload)}</${tag}>`;
    const blocks = parseChatBodyBlocks(raw);
    expect(blocks, tag).toHaveLength(1);
    return buildChatBodyCard(blocks[0]!);
  }

  it('forum → 置顶/附近分区 + 帖子标题/作者/正文/互动/评论', () => {
    const card = render('phone_forum', {
      pinned: [],
      nearby: [{ title: '图书馆座位热不热', author: '老猫', content: '四点以后很舒服', likes: 3, views: 20, comments: [{ name: '遇露', time: '14:35', c: '确实' }] }],
      discover: [], trending: [],
    });
    expect(card.querySelector('.sp-chat-title')?.textContent).toBe('论坛');
    expect(card.querySelectorAll('.sp-chat-post')).toHaveLength(1);
    expect(card.textContent).toContain('图书馆座位热不热');
    expect(card.textContent).toContain('四点以后很舒服');
    expect(card.textContent).toContain('👍 3');
    expect(card.textContent).toContain('👁 20');
    expect(card.querySelectorAll('.sp-chat-comment')).toHaveLength(1);
    expect(card.textContent).toContain('遇露');
  });

  it('dynamic → 作者行 + 正文 + 配图描述 + 点赞', () => {
    const card = render('phone_dynamic', {
      posts: [{ name: '遇露', content: '晚霞真好看', image: { desc: '橘粉色晚霞' }, likes: 12, comments: [{ name: '老猫', c: '好看' }] }],
    });
    expect(card.querySelector('.sp-chat-author')?.textContent).toBe('遇露');
    expect(card.textContent).toContain('晚霞真好看');
    expect(card.textContent).toContain('橘粉色晚霞');
    expect(card.textContent).toContain('❤️ 12');
  });

  it('email → 邮件主题/发件人/预览/未读点/星标', () => {
    const card = render('phone_email', {
      emails: [{ sender: '遇露', email: 'yu@example.com', subject: '周末去书店吗', preview: '周六下午三点', content: '正文内容', read: false, starred: true, time: '21:00' }],
    });
    expect(card.textContent).toContain('周末去书店吗');
    expect(card.textContent).toContain('遇露');
    expect(card.textContent).toContain('周六下午三点');
    expect(card.querySelector('.sp-chat-dot')).toBeTruthy();
    expect(card.querySelector('.sp-chat-star')).toBeTruthy();
  });

  it('calendar / diary / browser / map / plot_characters / music / call / live 各自有定制结构', () => {
    const cal = render('phone_calendar', { events: [{ date: '2026-12-25', time: '19:00', type: 'world', title: '秋日祭', content: '操场', participants: ['遇露'] }] });
    expect(cal.textContent).toContain('2026-12-25 19:00');
    expect(cal.textContent).toContain('世界');
    expect(cal.textContent).toContain('秋日祭');

    const diary = render('phone_diary', { character: '遇露', date: '2026-12-25', weather: '晴', content: '今天的晚霞很好看。' });
    expect(diary.querySelector('.sp-chat-diary')).toBeTruthy();
    expect(diary.textContent).toContain('遇露');
    expect(diary.textContent).toContain('晴');

    const browser = render('phone_browser', { query: '秋日祭 活动', results: [{ title: '秋日祭指南', source: '校园网', preview: '本周五开始' }] });
    expect(browser.querySelector('.sp-chat-search-query')?.textContent).toContain('秋日祭 活动');
    expect(browser.textContent).toContain('秋日祭指南');

    const map = render('phone_map', { mapName: '海临市区块', locations: [{ name: '海临二中', description: '主舞台', subLocations: ['操场'], characters: [{ name: '遇露', status: '在食堂' }] }] });
    expect(map.textContent).toContain('海临市区块');
    expect(map.textContent).toContain('海临二中');
    expect(map.textContent).toContain('操场');

    const chars = render('phone_plot_characters', { characters: [{ name: '程小舟', identity: '转学生', appearance: '短发', personality: '安静' }] });
    expect(chars.textContent).toContain('程小舟');
    expect(chars.textContent).toContain('转学生');
    expect(chars.textContent).toContain('短发');

    const music = render('phone_music', { songs: [{ title: '晴天', artist: '周杰伦' }] });
    expect(music.querySelector('.sp-chat-track-title')?.textContent).toBe('晴天');
    expect(music.textContent).toContain('周杰伦');

    const call = render('phone_call', { calls: [{ name: '遇露', time: '21:40', duration: '01:20', direction: 'incoming', summary: '聊了聊周末' }] });
    expect(call.textContent).toContain('遇露');
    expect(call.textContent).toContain('来电');
    expect(call.textContent).toContain('01:20');

    const live = render('phone_live', { streamer: '遇露', roomTitle: '睡前电台', roomDesc: '聊聊今天', viewers: 120, likes: 8, contents: [{ speaker: '遇露', text: '大家晚上好' }], barrage: [{ name: '老猫', text: '来了' }] });
    expect(live.textContent).toContain('睡前电台');
    expect(live.textContent).toContain('大家晚上好');
    expect(live.textContent).toContain('弹幕');
  });

  it('旧格式 phone_module 也走定制排版（显示兼容）', () => {
    const raw = `<phone_module type="forum">${JSON.stringify({ nearby: [{ title: '旧帖', author: '老猫', content: '旧正文' }] })}</phone_module>`;
    const block = parseChatBodyBlocks(raw)[0]!;
    const card = buildChatBodyCard(block);
    expect(card.querySelectorAll('.sp-chat-post')).toHaveLength(1);
    expect(card.textContent).toContain('旧帖');
  });

  it('未定制类型回退通用字段渲染（不丢信息）', () => {
    const card = render('phone_listen_together', { name: '遇露', track: '晴天', thought: '一起听歌真好啊' });
    expect(card.textContent).toContain('遇露');
    expect(card.textContent).toContain('晴天');
  });
});
