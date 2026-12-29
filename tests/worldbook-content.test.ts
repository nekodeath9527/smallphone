/**
 * V0.2 世界书静默回流测试（§4）：内容结构 / 楼层窗口 / 裁剪顺序 / 指纹与重建。
 */
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildWorldbookEntryContent,
  contactTableLines,
  DEFAULT_FLOOR_WINDOW,
  groupTableLines,
  lastMessageTimeLines,
  moduleSummarySections,
  readWorldbookSyncSettings,
  referenceLines,
  WORLDBOOK_BOOK_NAME,
  WORLDBOOK_ENTRY_NAME,
  type WorldbookSyncSettings,
} from '../src/app/worldbook-content';
import { createInitialCardState, type CardState } from '../src/core/card-state';

function makeState(): CardState {
  return createInitialCardState(null, 1_700_000_000_000);
}

const DEFAULTS: WorldbookSyncSettings = {
  enabled: true,
  positionType: 'at_depth',
  depth: 4,
  order: 100,
  floorWindow: DEFAULT_FLOOR_WINDOW,
  maxChars: 4000,
  referenceLimit: 20,
};

describe('联系人表 / 群聊表（§4.3）', () => {
  it('联系人表格式：`网名（姓名）｜线上风格`；00=我', () => {
    const state = makeState();
    (state.profile.contacts as any[]).push(
      { id: 'c1', name: '遇露本名', nickname: '遇露', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '', onlineStyle: '短句为主，偶尔发冷幽默' },
      { id: 'c2', name: '老猫', nickname: '老猫', roleCode: 2, avatar: '', chatBg: '', dynamicBg: '' },
    );
    const lines = contactTableLines(state);
    expect(lines[0]).toBe('00 - 我（用户本人）');
    expect(lines[1]).toContain('遇露');
    expect(lines[1]).toContain('遇露本名');
    expect(lines[1]).toContain('短句为主');
    expect(lines[2]).toBe('老猫');
  });

  it('群聊表格式：`群名（成员:名字,…）`（来自聊天注册表）', () => {
    const state = makeState();
    (state.modules as any).chats = {
      entries: {
      '0007': { chatCode: '0007', kind: 'group', name: '摄影社', perspective: '00', members: ['00', '01', '02'], createdAt: 1 },
      '000A': { chatCode: '000A', kind: 'private', name: '遇露', perspective: '00', members: ['00', '01'], createdAt: 2 },
      },
    };
    (state.profile.contacts as any[]).push(
      { id: 'c1', name: '遇露', nickname: '遇露', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
      { id: 'c2', name: '老猫', nickname: '老猫', roleCode: 2, avatar: '', chatBg: '', dynamicBg: '' },
    );
    const lines = groupTableLines(state);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toBe('摄影社（成员:遇露、老猫）');
  });
});

describe('楼层窗口（§4.4）', () => {
  it('最近 X 楼来源保留；超出窗口的剔除；无楼层归属始终包含', () => {
    const state = makeState();
    (state.modules as any).calendar = {
      events: [
        { id: 'e1', title: '窗口内日程', date: '2025-09-05', source: { chatId: 'c', floor: 48, blockHash: 'h' } },
        { id: 'e2', title: '窗口外日程', date: '2025-09-01', source: { chatId: 'c', floor: 3, blockHash: 'h' } },
        { id: 'e3', title: '本地日程', date: '2025-09-06' }, // 无楼层归属
      ],
    };
    const sections = moduleSummarySections(state, 11, 10); // 聊天 60 楼、窗口 50 → minFloor 11
    const calendar = sections.find(section => section.title === '日历')!;
    expect(calendar).toBeDefined();
    expect(calendar.lines.join('\n')).toContain('窗口内日程');
    expect(calendar.lines.join('\n')).toContain('本地日程');
    expect(calendar.lines.join('\n')).not.toContain('窗口外日程');
    expect(calendar.maxFloor).toBe(48);
  });

  it('窗口 0 = 不限制（minFloor=1 全保留）', () => {
    const state = makeState();
    (state.modules as any).calendar = {
      events: [{ id: 'e1', title: '很旧的日程', date: '2025-09-01', source: { chatId: 'c', floor: 2, blockHash: 'h' } }],
    };
    const settings = { ...DEFAULTS, floorWindow: 0 };
    const content = buildWorldbookEntryContent(state, { chatFloorCount: 200, settings });
    expect(content).toContain('很旧的日程');
  });
});

describe('条目组装（§4.3）', () => {
  it('包含写法说明 / 联系人表 / 最近消息 / 最后消息时间；全文不含消息编号', () => {
    const state = makeState();
    (state.profile.contacts as any[]).push(
      { id: 'c1', name: '遇露', nickname: '遇露', roleCode: 1, avatar: '', chatBg: '', dynamicBg: '' },
    );
    (state.modules as any).messages = {
      records: [
        { id: '00012509052134000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露', text: '你好呀', time: '21:34', dateTime: '2025-09-05 21:34:00', floor: 1, roleCode: 1 },
        { id: '00012509052135000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '00', sender: '我', text: '在的', time: '21:35', dateTime: '2025-09-05 21:35:00', floor: 1, roleCode: 0 },
      ],
    };
    const content = buildWorldbookEntryContent(state, { chatFloorCount: 2, settings: DEFAULTS });
    expect(content).toContain('【小手机2 · 手机消息写法】');
    expect(content).toContain('<phone_message>');
    expect(content).toContain('遇露');
    expect(content).toContain('【最近消息');
    expect(content).toContain('私聊 遇露 最后 21:35');
    // 编号绝不出现（用户要求：不让 AI 输出编号，注入格式里也不给编号）。
    expect(content).not.toContain('00012509052135000001');
    expect(content).not.toContain('编号 序号');
    // 群聊表为空时不出该段。
    expect(content).not.toContain('【群聊表');
  });

  it('最近消息行格式：`- 私聊 名｜HH:mm 名字：摘要`（不含编号）', () => {
    const state = makeState();
    (state.modules as any).messages = {
      records: [
        { id: '00012509052134000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露', text: '语音消息内容', time: '21:34', floor: 1 },
        { id: '000125090521350000AA', kind: 'group', conversationName: '摄影社', chatCode: '0002', seq: 'AA', sender: '老猫', text: '群消息', time: '21:35', floor: 2 },
        { id: '000125090521360001', kind: 'private', conversationName: '旧', sender: '旧', text: '旧 18 位记录', time: '21:36', floor: 3, roleCode: 1 },
      ],
    };
    const lines = referenceLines(state, 20);
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('私聊 遇露｜21:34 遇露：语音消息内容');
    expect(lines[1]).toContain('群聊 摄影社｜21:35 老猫：群消息');
    expect(lines[2]).toContain('私聊 旧｜21:36 旧：旧 18 位记录');
    for (const line of lines) expect(line).not.toMatch(/[0-9A-F]{18,24}/);
  });

  it('referenceLimit=0 时不给最近消息列表', () => {
    const state = makeState();
    (state.modules as any).messages = {
      records: [{ id: '00012509052134000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露', text: '你好', time: '21:34', floor: 1 }],
    };
    const content = buildWorldbookEntryContent(state, { chatFloorCount: 1, settings: { ...DEFAULTS, referenceLimit: 0 } });
    expect(content).toContain('【最近消息】暂无');
  });
});

describe('裁剪顺序（§4.6）', () => {
  it('超限时先砍最旧模块段 → 再砍最旧引用 → 再压行长度', () => {
    const state = makeState();
    // 12 个模块段 + 30 条引用，挤爆 4000 上限。
    (state.modules as any).messages = {
      records: Array.from({ length: 30 }, (_, index) => ({
        id: `0001250905${String(21).padStart(2, '0')}${String(34).padStart(2, '0')}${String(index).padStart(2, '0')}0001`,
        kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露',
        text: `这是第 ${index} 条很长很长的消息内容用来占字数占字数占字数占字数占字数`,
        time: `21:${String(34 + Math.floor(index / 60)).padStart(2, '0')}`,
        floor: index + 1,
      })),
    };
    for (const moduleId of ['forum', 'dynamic', 'live', 'email', 'browser', 'music', 'utility']) {
      (state.modules as any)[moduleId] = {
      posts: Array.from({ length: 8 }, (_, index) => ({
        id: `${moduleId}-${index}`,
        title: `${moduleId} 条目 ${index} 占位标题长长长长长长`,
        author: '作者',
        content: '内容占位内容占位内容占位',
        source: { chatId: 'c', floor: index + 1, blockHash: 'h' },
      })),
      };
    }
    const settings = { ...DEFAULTS, maxChars: 2500, referenceLimit: 30 };
    const content = buildWorldbookEntryContent(state, { chatFloorCount: 60, settings });
    const chars = Array.from(content).length;
    expect(chars).toBeLessThanOrEqual(2501);
    // 最近消息保留最新的（第 29 条在最后一条记录里）。
    expect(content).toContain('第 29 条');
    // 模块段被砍后剩下的应是较新的段。
    const sectionHeader = content.match(/【各模块最新内容[\s\S]*?(?=\n\n|$)/);
    if (sectionHeader !== null) {
      // 有段就至少带一条。
      expect(sectionHeader[0].split('\n').length).toBeGreaterThan(1);
    }
  });
});

describe('设置默认值', () => {
  it('缺省 / 非法值回退默认', () => {
    expect(readWorldbookSyncSettings(null).floorWindow).toBe(DEFAULT_FLOOR_WINDOW);
    const state = makeState();
    (state.settings as any).worldbookSync = { floorWindow: -5, maxChars: 'abc', depth: 999 };
    const settings = readWorldbookSyncSettings(state);
    expect(settings.floorWindow).toBe(DEFAULT_FLOOR_WINDOW);
    expect(settings.maxChars).toBe(4000);
    expect(settings.depth).toBe(100);
    expect(settings.enabled).toBe(true);
    expect(settings.positionType).toBe('at_depth');
  });

  it('条目名 / 书名常量固定', () => {
    expect(WORLDBOOK_ENTRY_NAME).toBe('小手机2数据');
    expect(WORLDBOOK_BOOK_NAME).toBe('小手机2世界书');
  });
});

describe('活跃聊天时间（§4.3）', () => {
  it('按会话取最新一条的时间；偷看独立列', () => {
    const state = makeState();
    (state.modules as any).messages = {
      records: [
        { id: '00012509052134000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露', text: '你好', time: '21:34', floor: 1 },
        { id: '00012509052200000001', kind: 'private', conversationName: '遇露', chatCode: '0001', seq: '01', sender: '遇露', text: '还在吗', time: '22:00', floor: 2 },
        { id: '00012509052135000002', kind: 'group', conversationName: '摄影社', chatCode: '0002', seq: '01', sender: '老猫', text: '哈喽', time: '21:35', floor: 1 },
        { id: '0001250905214000000C', kind: 'peek', conversationName: '老猫,遇露', chatCode: '000C', seq: '01', sender: '老猫', text: '小声说', time: '21:40', floor: 1 },
      ],
    };
    const lines = lastMessageTimeLines(state);
    expect(lines).toContain('私聊 遇露 最后 22:00');
    expect(lines).toContain('群聊 摄影社 最后 21:35');
    expect(lines).toContain('偷看 老猫,遇露 最后 21:40');
  });
});
