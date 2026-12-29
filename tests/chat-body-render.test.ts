import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  chatBodyTitle,
  moduleBrief,
  parseChatBodyBlocks,
  renderChatBodyText,
} from '../src/app/chat-body-format';
import {
  buildChatBodyCard,
  hydrateChatBody,
  invalidateChatBodyRender,
  scanChatBody,
} from '../src/app/chat-body-render';
import { resetTavernRegexEngineForTests, setTavernRegexEngineForTests } from '../src/app/tavern-regex';
import {
  CHAT_BODY_RULE_IDS,
  writeDisabledChatBodyRuleIds,
} from '../src/app/chat-body-rules';

/**
 * 1.2.0 · 酒馆正文渲染：AI 输出的手机内容块 + 尾部追加块 + 纯文本聊天，
 * 覆盖所有小模块的通用卡片渲染。
 */

const FORUM_JSON = JSON.stringify({
  pinned: [{ title: '期末复习资料共享帖', author: '奈奈', content: '图书馆三楼已上传复习提纲。', likes: 12, time: '21:30', comments: [{ name: '林深见露', time: '21:32', c: '太及时了！' }] }],
  nearby: [{ title: '后门猫咖来了两只小猫', author: '林深见露', content: '都很亲人，穿校服打八折。', likes: 8 }],
  discover: [],
  trending: [],
});

const SAMPLE_RAW = [
  '剧情正文：放学后的校园很安静。',
  '',
  `<phone_module type="forum">${FORUM_JSON}</phone_module>`,
  '',
  '私聊：奈奈',
  '21:32 你今天怎么回得这么慢？',
  '21:33 是不是又在图书馆睡着了 [表情：偷笑]',
  '',
  '群聊：高二(3)班',
  '21:34 柑橘味泡泡 今晚一起去操场吗？',
  '',
  '<chat_history target="奈奈" type="private">',
  'date: "2026-12-25"',
  'time: "21:35"',
  'messages:',
  '  - t: text',
  '    time: "21:35"',
  '    c: "我已经到楼下啦"',
  '  - t: text',
  '    me: true',
  '    time: "21:36"',
  '    c: "马上来"',
  '</chat_history>',
  '',
  '<send_message>这段是隐藏的旧版生成指令</send_message>',
  '',
  '```text',
  '<phone_module type="forum">{"pinned":[]}</phone_module>',
  '```',
  '',
  '<abphone_tail_7f3c91>',
  '私聊：奈奈',
  '21:40 这句是尾部追加的回复',
  '</abphone_tail_7f3c91>',
].join('\n');

describe('chat-body-format · 解析', () => {
  it('解析 phone_module、纯文本私聊/群聊、chat_history、隐藏指令与尾部追加块', () => {
    const blocks = parseChatBodyBlocks(SAMPLE_RAW);
    const kinds = blocks.map(block => `${block.kind}:${block.type}`);
    expect(kinds).toContain('module:forum');
    expect(kinds).toContain('chat:private');
    expect(kinds).toContain('chat:group');
    expect(kinds).toContain('chat_history:private');
    expect(kinds).toContain('hidden:send_message');
    // 代码围栏里的示例不参与解析
    expect(kinds.filter(kind => kind === 'module:forum')).toHaveLength(1);

    const moduleBlock = blocks.find(block => block.kind === 'module')!;
    expect(moduleBlock.data?.pinned).toHaveLength(1);
    expect(moduleBlock.appended).toBe(false);

    const privateChat = blocks.find(block => block.kind === 'chat' && block.type === 'private')!;
    expect(privateChat.target).toBe('奈奈');
    expect(privateChat.messages).toHaveLength(2);
    expect(privateChat.messages[0]).toMatchObject({ sender: '奈奈', time: '21:32', text: '你今天怎么回得这么慢？', me: false });
    expect(privateChat.messages[1]!.text).toContain('[表情：偷笑]');

    const groupChat = blocks.find(block => block.kind === 'chat' && block.type === 'group')!;
    expect(groupChat.target).toBe('高二(3)班');
    expect(groupChat.messages[0]).toMatchObject({ sender: '柑橘味泡泡', text: '今晚一起去操场吗？' });

    const history = blocks.find(block => block.kind === 'chat_history')!;
    expect(history.target).toBe('奈奈');
    expect(history.messages).toHaveLength(2);
    expect(history.messages[0]).toMatchObject({ text: '我已经到楼下啦', me: false, time: '21:35' });
    expect(history.messages[1]!.me).toBe(true);

    const tailChat = blocks.filter(block => block.kind === 'chat').at(-1)!;
    expect(tailChat.appended).toBe(true);
    expect(tailChat.target).toBe('奈奈');
    expect(tailChat.messages[0]!.text).toBe('这句是尾部追加的回复');
  });

  it('没有手机块的普通正文返回空数组', () => {
    expect(parseChatBodyBlocks('普通剧情，没有任何手机内容。')).toEqual([]);
    expect(parseChatBodyBlocks('')).toEqual([]);
  });

  it('所有小模块类型都能解析并生成非空摘要', () => {
    const samples: Array<[string, Record<string, unknown>]> = [
      ['forum', { pinned: [{ title: '置顶帖', author: '奈奈', content: '内容' }] }],
      ['forumPost', { title: '帖子详情标题', author: '奈奈', content: '帖子正文' }],
      ['forumComment', { content: '这是一条论坛评论' }],
      ['dynamic', { posts: [{ name: '奈奈', content: '今天的晚霞很好看', likes: 3 }] }],
      ['dynamicHome', { name: '奈奈', signature: '喜欢晚风和诗集', posts: [{ content: '动态' }] }],
      ['dynamicReply', { content: '这条动态下回复的内容' }],
      ['liveList', { rooms: [{ streamer: '奈奈', title: '睡前电台', desc: '聊聊今天' }] }],
      ['live', { streamer: '奈奈', title: '晚自习后的闲聊', roomDesc: '来听一会儿' }],
      ['email', { emails: [{ sender: '奈奈', subject: '周末去书店吗', preview: '周六下午三点', content: '正文' }] }],
      ['map', { mapName: '海临市区块', locations: [{ name: '海临二中', description: '主舞台' }] }],
      ['calendar', { events: [{ date: '2026-12-25', title: '秋日祭筹备会', description: '学生会室' }] }],
      ['diary', { character: '奈奈', date: '2026-12-25', weather: '晴', content: '今天的晚霞很好看。' }],
      ['browser', { query: '秋日祭 活动', results: [{ title: '海临市秋日祭指南', source: '校园网', preview: '本周五开始' }] }],
      ['plot_characters', { characters: [{ name: '程小舟', identity: '转学生', appearance: '短发', personality: '安静' }] }],
      ['call', { calls: [{ name: '奈奈', time: '21:40', duration: '01:20', direction: 'incoming', summary: '聊了聊周末' }] }],
      ['music', { songs: [{ title: '晴天', artist: '周杰伦' }] }],
      ['camera', { date: '2026-12-25', time: '21:40', image: '天台的晚风，吹起窗帘。' }],
      ['listenTogether', { name: '奈奈', track: '晴天', thought: '一起听歌真好啊' }],
    ];
    for (const [type, data] of samples) {
      const raw = `<phone_module type="${type}">${JSON.stringify(data)}</phone_module>`;
      const blocks = parseChatBodyBlocks(raw);
      expect(blocks, `parse ${type}`).toHaveLength(1);
      expect(blocks[0]!.kind).toBe('module');
      expect(blocks[0]!.error, `no error ${type}`).toBeNull();
      const brief = moduleBrief(type, blocks[0]!.data);
      expect(brief, `brief ${type}`).not.toBe('');
      expect(chatBodyTitle(type), `title ${type}`).not.toBe(type);
      const card = buildChatBodyCard(blocks[0]!);
      expect(card.dataset.spChatCard).toBe('module');
      expect(card.querySelector('.sp-chat-title')?.textContent, `card title ${type}`).not.toBe('');
      expect(card.querySelector('.sp-chat-body')?.textContent?.trim(), `card body ${type}`).not.toBe('');
    }
  });

  it('旧 YAML 格式与旧延用 type（liveList / forumPost）也兼容', () => {
    const yamlRaw = '<phone_module type="liveList">\nrooms:\n  - streamer: 奈奈\n    title: 睡前电台\n    viewers: 12\n</phone_module>';
    const blocks = parseChatBodyBlocks(yamlRaw);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.data?.rooms).toBeTruthy();
    expect(moduleBrief('liveList', blocks[0]!.data)).toContain('睡前电台');
    expect(chatBodyTitle('liveList')).toBe('直播广场');
  });
});

describe('chat-body-format · 占位节点与兜底文本', () => {
  it('把块替换成占位节点，隐藏 send_message 与尾部标记，保留代码围栏', () => {
    const blocks = parseChatBodyBlocks(SAMPLE_RAW);
    const { text } = renderChatBodyText(SAMPLE_RAW, blocks);
    expect(text).toContain('data-sp-chat-slot="module"');
    expect(text).toContain('data-sp-chat-slot="chat"');
    expect(text).toContain('data-sp-chat-slot="chat_history"');
    const hiddenPlaceholders = [...text.matchAll(/data-sp-chat-slot="hidden"/g)];
    expect(hiddenPlaceholders).toHaveLength(0);
    expect(text).not.toContain('这段是隐藏的旧版生成指令');
    expect(text).not.toContain('<abphone_tail_7f3c91>');
    // 唯一的 <phone_module type="forum"> 是代码围栏里的示例（应原样保留给 Markdown）
    expect([...text.matchAll(/<phone_module type="forum">/g)]).toHaveLength(1);
    // 代码围栏内的示例保持原样（交给 Markdown 渲染成代码）
    expect(text).toContain('```text');
    expect(text).toContain('<phone_module type="forum">{"pinned":[]}</phone_module>');
    // 每个占位节点都带可配对的 index
    const indices = [...text.matchAll(/data-sp-block-index="(\d+)"/g)].map(match => Number(match[1]));
    expect(new Set(indices).size).toBe(indices.length);
  });

  it('普通正文原样返回', () => {
    expect(renderChatBodyText('纯剧情，没有块。', []).text).toBe('纯剧情，没有块。');
  });
});

describe('chat-body-render · 卡片 DOM', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('论坛模块卡片：标题、摘要、完整帖子内容与评论', () => {
    const block = parseChatBodyBlocks(SAMPLE_RAW).find(item => item.kind === 'module')!;
    const card = buildChatBodyCard(block);
    expect(card.tagName).toBe('DETAILS');
    expect(card.dataset.spChatCard).toBe('module');
    expect(card.dataset.spType).toBe('forum');
    expect(card.querySelector('.sp-chat-title')?.textContent).toBe('论坛');
    expect(card.querySelector('.sp-chat-brief')?.textContent).toContain('期末复习资料共享帖');
    const body = card.querySelector('.sp-chat-body')!.textContent!;
    expect(body).toContain('期末复习资料共享帖');
    expect(body).toContain('图书馆三楼已上传复习提纲');
    expect(body).toContain('林深见露');
    expect(body).toContain('太及时了');
  });

  it('纯文本私聊/群聊：按气泡渲染发件人、时间与正文', () => {
    const blocks = parseChatBodyBlocks(SAMPLE_RAW);
    const privateChat = blocks.find(block => block.kind === 'chat' && block.type === 'private')!;
    const card = buildChatBodyCard(privateChat);
    expect(card.open).toBe(true);
    expect(card.querySelector('.sp-chat-title')?.textContent).toBe('私聊 · 奈奈');
    const rows = card.querySelectorAll('.sp-chat-msg');
    expect(rows).toHaveLength(2);
    expect(rows[0]!.textContent).toContain('奈奈');
    expect(rows[0]!.textContent).toContain('21:32');
    expect(rows[0]!.textContent).toContain('你今天怎么回得这么慢？');
    expect(rows[0]!.classList.contains('sp-chat-msg--other')).toBe(true);

    const groupChat = blocks.find(block => block.kind === 'chat' && block.type === 'group')!;
    const groupCard = buildChatBodyCard(groupChat);
    expect(groupCard.querySelector('.sp-chat-title')?.textContent).toBe('群聊 · 高二(3)班');
    expect(groupCard.textContent).toContain('柑橘味泡泡');
  });

  it('chat_history：我方消息靠右（me 气泡）', () => {
    const history = parseChatBodyBlocks(SAMPLE_RAW).find(block => block.kind === 'chat_history')!;
    const card = buildChatBodyCard(history);
    const rows = card.querySelectorAll('.sp-chat-msg');
    expect(rows).toHaveLength(2);
    expect(rows[0]!.classList.contains('sp-chat-msg--other')).toBe(true);
    expect(rows[1]!.classList.contains('sp-chat-msg--me')).toBe(true);
    expect(rows[1]!.textContent).toContain('马上来');
  });

  it('尾部追加块带「尾部追加」徽标（纯文本聊天与 phone_module 都生效）', () => {
    const blocks = parseChatBodyBlocks(SAMPLE_RAW);
    const tailChat = blocks.filter(block => block.kind === 'chat').at(-1)!;
    const chatCard = buildChatBodyCard(tailChat);
    expect(chatCard.dataset.spTail).toBe('1');
    expect(chatCard.querySelector('.sp-chat-badge--tail')?.textContent).toBe('尾部追加');
    expect(chatCard.textContent).toContain('这句是尾部追加的回复');

    const tailModuleRaw = '<abphone_tail_7f3c91><phone_module type="diary">{"character":"奈奈","date":"2026-12-25","content":"尾部的日记"}</phone_module></abphone_tail_7f3c91>';
    const tailModule = parseChatBodyBlocks(tailModuleRaw)[0]!;
    expect(tailModule.appended).toBe(true);
    const moduleCard = buildChatBodyCard(tailModule);
    expect(moduleCard.dataset.spTail).toBe('1');
    expect(moduleCard.textContent).toContain('尾部的日记');
  });

  it('解析失败的模块显示可读错误 + 原始内容', () => {
    const block = parseChatBodyBlocks('<phone_module type="forum">{broken json</phone_module>')[0]!;
    expect(block.data).toBeNull();
    const card = buildChatBodyCard(block);
    expect(card.querySelector('.sp-chat-badge--warn')?.textContent).toBe('格式未解析');
    expect(card.querySelector('.sp-chat-error')?.textContent).toContain('未能解析');
    expect(card.querySelector('.sp-chat-pre')?.textContent).toContain('broken json');
  });

  it('默认展开规则：正文卡片默认展开；尾部追加默认折叠；ab-phone-v4-expand 显式偏好可覆盖', () => {
    const bodyBlock = parseChatBodyBlocks(SAMPLE_RAW).find(item => item.kind === 'module')!;
    expect(bodyBlock.appended).toBe(false);
    // 正文卡片默认展开（与小手机脚本观感一致）。
    expect(buildChatBodyCard(bodyBlock, { prefs: {} }).open).toBe(true);
    // 显式收起偏好 → 折叠。
    expect(buildChatBodyCard(bodyBlock, { prefs: { forum: false } }).open).toBe(false);
    // 尾部追加的聊天卡默认折叠。
    const tailChat = parseChatBodyBlocks(SAMPLE_RAW).filter(block => block.kind === 'chat').at(-1)!;
    expect(tailChat.appended).toBe(true);
    expect(buildChatBodyCard(tailChat, { prefs: {} }).open).toBe(false);
    // 旧版「追加私聊」偏好为 true 时展开。
    expect(buildChatBodyCard(tailChat, { prefs: { batchPrivate: true } }).open).toBe(true);
    // 尾部追加的模块卡也默认折叠。
    const tailModuleRaw = '<abphone_tail_7f3c91><phone_module type="diary">{"character":"奈奈","date":"2026-12-25","content":"尾部的日记"}</phone_module></abphone_tail_7f3c91>';
    const tailModule = parseChatBodyBlocks(tailModuleRaw)[0]!;
    expect(buildChatBodyCard(tailModule, { prefs: {} }).open).toBe(false);
    // 正文里的 phone_message 气泡卡默认展开。
    const phoneMsg = parseChatBodyBlocks('<phone_message>\n私聊:0001 时间:21:34\n01:你好\n</phone_message>')[0]!;
    expect(buildChatBodyCard(phoneMsg, { prefs: {} }).open).toBe(true);
    // 尾部追加包装里的 phone_message 也默认折叠。
    const tailPhoneRaw = '<abphone_tail_7f3c91><phone_message>\n私聊:0001 时间:21:34\n01:你好\n</phone_message></abphone_tail_7f3c91>';
    const tailPhone = parseChatBodyBlocks(tailPhoneRaw)[0]!;
    expect(tailPhone.appended).toBe(true);
    expect(buildChatBodyCard(tailPhone, { prefs: {} }).open).toBe(false);
  });

  it('hydrateChatBody 把占位节点替换为卡片，且不重复处理遗留占位', () => {
    const blocks = parseChatBodyBlocks(SAMPLE_RAW);
    const { text } = renderChatBodyText(SAMPLE_RAW, blocks);
    document.body.innerHTML = `<div id="root">${text}</div>`;
    const root = document.getElementById('root')!;
    expect(root.querySelectorAll('[data-sp-chat-slot]').length).toBeGreaterThan(0);
    const count = hydrateChatBody(root as HTMLElement, blocks);
    expect(count).toBe(blocks.filter(block => block.kind !== 'hidden').length);
    expect(root.querySelectorAll('[data-sp-chat-card]').length).toBe(count);
    expect(root.querySelectorAll('[data-sp-chat-slot]').length).toBe(0);
    // 再次 hydrate 不会重复插入
    expect(hydrateChatBody(root as HTMLElement, blocks)).toBe(0);
  });
});

describe('chat-body-render · scanChatBody 与酒馆 context 集成', () => {
  beforeEach(() => {
    setTavernRegexEngineForTests(null);
  });

  afterEach(() => {
    resetTavernRegexEngineForTests();
    delete (globalThis as any).SillyTavern;
    localStorage.clear();
    document.body.innerHTML = '';
  });

  it('读取 chat[id].mes → messageFormatting → 注入卡片；跳过代码块与系统消息', async () => {
    const raw = SAMPLE_RAW;
    const messages = [
      { mes: '系统消息，不该渲染 <phone_module type="forum">{}</phone_module>', is_system: true, is_user: false, name: '系统' },
      { mes: raw, is_system: false, is_user: false, name: '奈奈' },
    ];
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        chat: messages,
        messageFormatting: (text: string) => text,
      }),
    };
    document.body.innerHTML = '<div id="chat"><div class="mes" mesid="0"><div class="mes_text">系统消息</div></div><div class="mes" mesid="1"><div class="mes_text"></div></div></div>';
    const rendered = await scanChatBody(document);
    expect(rendered).toBe(1);
    const textEl = document.querySelector('#chat .mes[mesid="1"] .mes_text')!;
    expect(textEl.querySelectorAll('[data-sp-chat-card]').length).toBe(5);
    expect(textEl.textContent).toContain('期末复习资料共享帖');
    expect(textEl.textContent).toContain('这句是尾部追加的回复');
    expect(textEl.textContent).not.toContain('这段是隐藏的旧版生成指令');
    expect(textEl.textContent).toContain('剧情正文：放学后的校园很安静。');
    // 系统消息未动
    expect(document.querySelector('#chat .mes[mesid="0"] .mes_text')!.innerHTML).toBe('系统消息');
  });

  it('同一 raw 已有卡片时不重复重渲染；raw 变化后再渲染', async () => {
    let formattingCalls = 0;
    const messages = [{ mes: '私聊：奈奈\n21:30 你好呀', is_system: false, is_user: false, name: '奈奈' }];
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        chat: messages,
        messageFormatting: (text: string) => {
          formattingCalls += 1;
          return text;
        },
      }),
    };
    document.body.innerHTML = '<div id="chat"><div class="mes" mesid="0"><div class="mes_text"></div></div></div>';
    expect(await scanChatBody(document)).toBe(1);
    expect(formattingCalls).toBe(1);
    expect(await scanChatBody(document)).toBe(0);
    expect(formattingCalls).toBe(1);
    // 编辑原文（例如 regenerate/编辑楼层）后应重新渲染
    messages[0]!.mes = '私聊：奈奈\n21:31 换了一句';
    expect(await scanChatBody(document)).toBe(1);
    // 这里直接改了内存 raw 而 DOM 还留着旧卡片：额外 1 次 messageFormatting 用来生成卸载时的恢复快照。
    expect(formattingCalls).toBe(3);
    expect(document.querySelector('#chat .mes_text')!.textContent).toContain('换了一句');
  });

  it('没有手机块的普通消息不触碰（不调用 messageFormatting）', async () => {
    let formattingCalls = 0;
    (globalThis as any).SillyTavern = {
      getContext: () => ({
        chat: [{ mes: '普通剧情文本，没有手机块。', is_system: false, is_user: false, name: '奈奈' }],
        messageFormatting: () => {
          formattingCalls += 1;
          return 'x';
        },
      }),
    };
    document.body.innerHTML = '<div id="chat"><div class="mes" mesid="0"><div class="mes_text">普通剧情文本，没有手机块。</div></div></div>';
    expect(await scanChatBody(document)).toBe(0);
    expect(formattingCalls).toBe(0);
    expect(document.querySelector('#chat .mes_text')!.textContent).toBe('普通剧情文本，没有手机块。');
  });

  it('内置规则开关：关闭规则后重绘不再生成该卡片；再开启 + invalidate 可恢复', async () => {
    localStorage.clear();
    const messages = [{
      mes: '<phone_message>私聊:0001 主视角:00 时间:10:00\n00012601011000000001 01:你好</phone_message>\n\n私聊：奈奈\n21:30 你好呀',
      is_system: false,
      is_user: false,
      name: '奈奈',
    }];
    (globalThis as any).SillyTavern = {
      getContext: () => ({ chat: messages, messageFormatting: (text: string) => text }),
    };
    document.body.innerHTML = '<div id="chat"><div class="mes" mesid="0"><div class="mes_text"></div></div></div>';
    expect(await scanChatBody(document)).toBe(1);
    expect(document.querySelectorAll('#chat .mes_text [data-sp-chat-card]').length).toBe(2);

    // 关闭「正文短消息」：只有 phone_message 卡片；已接管的 DOM 必须被 invalidate 恢复后按新规则重绘。
    writeDisabledChatBodyRuleIds([CHAT_BODY_RULE_IDS.plainChat]);
    invalidateChatBodyRender();
    expect(await scanChatBody(document)).toBe(1);
    expect(document.querySelectorAll('#chat .mes_text [data-sp-chat-card]').length).toBe(1);
    expect(document.querySelector('#chat .mes_text')!.textContent).toContain('私聊：奈奈');

    // 关闭「聊天记录」后两张都不渲染；重新开启后 invalidate 能恢复两张。
    writeDisabledChatBodyRuleIds([CHAT_BODY_RULE_IDS.plainChat, CHAT_BODY_RULE_IDS.chatHistory]);
    invalidateChatBodyRender();
    expect(await scanChatBody(document)).toBe(0);
    expect(document.querySelectorAll('#chat .mes_text [data-sp-chat-card]').length).toBe(0);

    writeDisabledChatBodyRuleIds([]);
    invalidateChatBodyRender();
    expect(await scanChatBody(document)).toBe(1);
    expect(document.querySelectorAll('#chat .mes_text [data-sp-chat-card]').length).toBe(2);
  });
});
