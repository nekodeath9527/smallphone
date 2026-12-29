import { describe, expect, it } from 'vitest';
import {
  MAX_TRANSFER_AMOUNT,
  composeFileMessage,
  composeLinkMessage,
  composeLocationMessage,
  composeTransferMessage,
  formatAmount,
  formatDuration,
  isCenteredKind,
  messageKindLabel,
  parseMessageKind,
} from '../src/modules/messages/core/message-kinds';

describe('parseMessageKind · 普通文本', () => {
  it('没有标记时原样返回 text', () => {
    const parsed = parseMessageKind('今天好热啊');
    expect(parsed.kind).toBe('text');
    expect(parsed.matched).toBe(false);
    expect(parsed.content).toBe('今天好热啊');
  });

  it('空串/非字符串安全兜底', () => {
    expect(parseMessageKind('').kind).toBe('text');
    expect(parseMessageKind(null as unknown as string).kind).toBe('text');
    expect(parseMessageKind(42 as unknown as string).kind).toBe('text');
  });

  it('不认识的方括号内容按普通文本处理', () => {
    const parsed = parseMessageKind('[随便写点什么] 正文');
    expect(parsed.kind).toBe('text');
    expect(parsed.content).toBe('[随便写点什么] 正文');
  });
});

describe('parseMessageKind · 转账三态', () => {
  it('转账：金额 + 备注', () => {
    const parsed = parseMessageKind('[转账 12.34] 奶茶钱');
    expect(parsed.kind).toBe('transfer');
    expect(parsed.amount).toBe(12.34);
    expect(parsed.content).toBe('奶茶钱');
  });

  it('转账：只有金额', () => {
    const parsed = parseMessageKind('[转账 20]');
    expect(parsed.kind).toBe('transfer');
    expect(parsed.amount).toBe(20);
    expect(parsed.content).toBe('');
  });

  it('转账：全角冒号也认', () => {
    const parsed = parseMessageKind('[转账：8.5] 车费');
    expect(parsed.kind).toBe('transfer');
    expect(parsed.amount).toBe(8.5);
  });

  it('转账：金额非法时回落成普通文本', () => {
    expect(parseMessageKind('[转账 很多钱]').kind).toBe('text');
    expect(parseMessageKind('[转账 0]').kind).toBe('transfer');
    expect(parseMessageKind(`[转账 ${MAX_TRANSFER_AMOUNT + 1}]`).kind).toBe('text');
  });

  it('已收款 / 已退回', () => {
    expect(parseMessageKind('[已收款 12.34]').kind).toBe('transfer-accepted');
    expect(parseMessageKind('[已退回 12.34]').kind).toBe('transfer-rejected');
    expect(parseMessageKind('[已收款 12.34]').amount).toBe(12.34);
  });

  it('前言带 @18位编号 引用 token 也能识别', () => {
    const parsed = parseMessageKind('@000125090521340001 [转账 5] 还你');
    expect(parsed.kind).toBe('transfer');
    expect(parsed.amount).toBe(5);
    expect(parsed.content).toBe('还你');
  });
});

describe('parseMessageKind · 撤回 / 文件 / 链接 / 新闻 / 位置', () => {
  it('撤回：保留原文', () => {
    const parsed = parseMessageKind('[撤回] 说错话了');
    expect(parsed.kind).toBe('recalled');
    expect(parsed.original).toBe('说错话了');
  });

  it('文件：名称 + 大小 + 说明', () => {
    const parsed = parseMessageKind('[文件 书单.txt $ 2 KB] 想买的书');
    expect(parsed.kind).toBe('file');
    expect(parsed.fileName).toBe('书单.txt');
    expect(parsed.fileSize).toBe('2 KB');
    expect(parsed.content).toBe('想买的书');
  });

  it('文件：没有大小时名称仍然有效', () => {
    const parsed = parseMessageKind('[文件 笔记.md]');
    expect(parsed.kind).toBe('file');
    expect(parsed.fileName).toBe('笔记.md');
    expect(parsed.fileSize).toBe('');
  });

  it('链接：标题 + URL + 摘要', () => {
    const parsed = parseMessageKind('[链接 海临二中官网](https://example.com/a) 校园新闻');
    expect(parsed.kind).toBe('link');
    expect(parsed.title).toBe('海临二中官网');
    expect(parsed.url).toBe('https://example.com/a');
    expect(parsed.content).toBe('校园新闻');
  });

  it('新闻：标题 + 来源', () => {
    const parsed = parseMessageKind('[新闻 秋日祭开幕 $ 海临晚报] 现场很热闹');
    expect(parsed.kind).toBe('news');
    expect(parsed.title).toBe('秋日祭开幕');
    expect(parsed.source).toBe('海临晚报');
    expect(parsed.content).toBe('现场很热闹');
  });

  it('位置：三个字段可缺省', () => {
    const parsed = parseMessageKind('[位置 学校 $ 猫咖 $ 1.2km]');
    expect(parsed.kind).toBe('location');
    expect(parsed.myLocation).toBe('学校');
    expect(parsed.partnerLocation).toBe('猫咖');
    expect(parsed.distance).toBe('1.2km');

    const partial = parseMessageKind('[位置 学校]');
    expect(partial.kind).toBe('location');
    expect(partial.myLocation).toBe('学校');
    expect(partial.partnerLocation).toBe('');
  });

  it('位置：全空时回落普通文本', () => {
    expect(parseMessageKind('[位置]').kind).toBe('text');
  });
});

describe('parseMessageKind · 戳一戳 / 一起听 / 通话 / 切歌', () => {
  it('戳一戳', () => {
    expect(parseMessageKind('[戳一戳]').kind).toBe('poke');
    expect(parseMessageKind('[戳了戳] 你').kind).toBe('poke');
  });

  it('一起听三态', () => {
    expect(parseMessageKind('[一起听]').kind).toBe('listen-together');
    expect(parseMessageKind('[一起听 晴天]').song).toBe('晴天');
    expect(parseMessageKind('[接受一起听]').kind).toBe('listen-accepted');
    expect(parseMessageKind('[拒绝一起听]').kind).toBe('listen-rejected');
  });

  it('通话：时长 + 备注', () => {
    const parsed = parseMessageKind('[通话 03:21] 聊了会儿');
    expect(parsed.kind).toBe('call');
    expect(parsed.durationSec).toBe(201);
    expect(parsed.content).toBe('聊了会儿');
  });

  it('通话：只写秒数 / 不写时长', () => {
    expect(parseMessageKind('[通话 201秒]').durationSec).toBe(201);
    expect(parseMessageKind('[通话]').kind).toBe('call');
    expect(parseMessageKind('[通话]').durationSec).toBe(0);
  });

  it('切歌：曲名 + 歌手', () => {
    const parsed = parseMessageKind('[切歌 晴天 $ 周杰伦]');
    expect(parsed.kind).toBe('song-change');
    expect(parsed.song).toBe('晴天');
    expect(parsed.artist).toBe('周杰伦');
  });
});

describe('messageKindLabel / isCenteredKind / 格式化', () => {
  it('中文标签与旧版一致', () => {
    expect(messageKindLabel('transfer')).toBe('转账');
    expect(messageKindLabel('transfer-accepted')).toBe('已收款');
    expect(messageKindLabel('recalled')).toBe('撤回');
    expect(messageKindLabel('song-change')).toBe('切歌');
    expect(messageKindLabel('unknown')).toBe('消息');
  });

  it('系统事件类居中显示', () => {
    expect(isCenteredKind('transfer-accepted')).toBe(true);
    expect(isCenteredKind('recalled')).toBe(true);
    expect(isCenteredKind('call')).toBe(true);
    expect(isCenteredKind('transfer')).toBe(false);
    expect(isCenteredKind('file')).toBe(false);
  });

  it('金额格式：整数不补小数', () => {
    expect(formatAmount(20)).toBe('¥20');
    expect(formatAmount(12.34)).toBe('¥12.34');
    expect(formatAmount(Number.NaN)).toBe('¥0');
  });

  it('时长格式 mm:ss / h:mm:ss', () => {
    expect(formatDuration(201)).toBe('3:21');
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});

describe('出站 composer（转账 / 文件 / 位置 / 链接）', () => {
  it('转账：正常、带备注、非法', () => {
    expect(composeTransferMessage({ amount: 12.34 }).text).toBe('[转账 12.34]');
    expect(composeTransferMessage({ amount: '8', note: '车费' }).text).toBe('[转账 8] 车费');
    expect(composeTransferMessage({ amount: 0 }).ok).toBe(false);
    expect(composeTransferMessage({ amount: 'abc' }).ok).toBe(false);
    expect(composeTransferMessage({ amount: MAX_TRANSFER_AMOUNT + 1 }).ok).toBe(false);
  });

  it('转账：备注里的方括号被转义，不破坏标记', () => {
    const result = composeTransferMessage({ amount: 1, note: '[测试]' });
    expect(result.ok).toBe(true);
    expect(parseMessageKind(result.text).kind).toBe('transfer');
    expect(parseMessageKind(result.text).amount).toBe(1);
  });

  it('文件：名称必填', () => {
    expect(composeFileMessage({ name: '' }).ok).toBe(false);
    expect(composeFileMessage({ name: '书单.txt', size: '2 KB' }).text).toBe('[文件 书单.txt $ 2 KB]');
    expect(composeFileMessage({ name: 'a.md', description: '说明' }).text).toBe('[文件 a.md] 说明');
  });

  it('位置：至少一个字段；中间空字段用 $ 占位保持语义顺序', () => {
    expect(composeLocationMessage({}).ok).toBe(false);
    const text = composeLocationMessage({ myLocation: '学校', distance: '1km' }).text ?? '';
    expect(text).toBe('[位置 学校 $  $ 1km]');
    // 关键：往返解析后 距离 仍然是距离，不会串成「对方位置」。
    const parsed = parseMessageKind(text);
    expect(parsed.myLocation).toBe('学校');
    expect(parsed.partnerLocation).toBe('');
    expect(parsed.distance).toBe('1km');
  });

  it('链接：只接受 http(s)', () => {
    const ok = composeLinkMessage({ title: '官网', url: 'https://example.com/a' });
    expect(ok.text).toBe('[链接 官网](https://example.com/a)');
    const bad = composeLinkMessage({ title: '官网', url: 'javascript:alert(1)' });
    expect(bad.text).toBe('[链接 官网]');
  });

  it('Composer 产物能被 parseMessageKind 还原（往返一致）', () => {
    const cases: Array<[string, RegExp]> = [
      [composeTransferMessage({ amount: 6.5, note: '早饭' }).text ?? '', /^\[转账 6.5\] 早饭$/],
      [composeFileMessage({ name: 'x.txt', size: '1 KB' }).text ?? '', /^\[文件 x\.txt \$ 1 KB\]$/],
      [composeLocationMessage({ myLocation: 'A', partnerLocation: 'B', distance: '3km' }).text ?? '', /^\[位置 A \$ B \$ 3km\]$/],
    ];
    for (const [text, pattern] of cases) {
      expect(text).toMatch(pattern);
      expect(parseMessageKind(text).kind).not.toBe('text');
    }
  });
});
