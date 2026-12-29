// 提示词模块测试：纯函数生成 + 酒馆注入接线（全部离线，不发网络请求）。
// 环境：happy-dom（vite.config.ts 的 test.environment 默认值）。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { phoneStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import {
  DEFAULT_PROMPT_MAX_CHARS,
  buildPhonePrompt,
  contactDisplayNames,
  contactOnlineStyles,
  groupDisplayNames,
  listReferencableMessages,
  summarizeMessageText,
  MAX_ONLINE_STYLE_CHARS,
} from '../src/modules/prompts/prompt-builder';
import {
  PHONE_PROMPT_DEPTH,
  PHONE_PROMPT_KEY,
  PHONE_PROMPT_POSITION,
  PHONE_PROMPT_ROLE,
  disposePhonePrompt,
  installPhonePrompt,
  isPromptInjectionEnabled,
  refreshPhonePrompt,
  resetInjectedPromptCache,
} from '../src/modules/prompts/inject';

// ---------------------------------------------------------------------------
// 测试夹具：一张最小的角色卡状态 + 已入库消息
// ---------------------------------------------------------------------------

interface RecordFixture {
  id: string;
  kind?: 'private' | 'group';
  conversationName?: string;
  sender?: string;
  time?: string;
  text?: string;
}

function makeRecord(raw: RecordFixture) {
  return {
    id: raw.id,
    kind: raw.kind ?? 'private',
    conversationName: raw.conversationName ?? '奈奈',
    sender: raw.sender ?? raw.conversationName ?? '奈奈',
    text: raw.text ?? '晚上好',
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    dateTime: '2026-12-23 23:31:00',
    time: raw.time ?? '23:31',
    floor: 1,
    roleCode: 1,
  };
}

function makeState(options: {
  contacts?: Array<{ nickname?: string; name?: string; onlineStyle?: string }>;
  groups?: Array<{ name: string }>;
  records?: RecordFixture[];
  promptsEnabled?: boolean;
} = {}): CardState {
  const contacts = options.contacts ?? [{ nickname: '奈奈' }, { nickname: '月月' }];
  const groups = options.groups ?? [{ name: '高二(3)班' }];
  const records = options.records ?? [];
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: contacts.map((contact, index) => ({
        id: `c${index + 1}`,
        name: contact.name ?? contact.nickname ?? `联系人${index + 1}`,
        nickname: contact.nickname ?? contact.name ?? '',
        avatar: '',
        roleCode: index + 1,
        ...(contact.onlineStyle !== undefined ? { onlineStyle: contact.onlineStyle } : {}),
      })),
      groups: groups.map((group, index) => ({
        id: `g${index + 1}`,
        name: group.name,
        avatar: '',
        mainMembers: [],
        otherMembers: [],
      })),
    },
    assets: {
      backgrounds: [],
      randomAvatars: [],
      music: [],
      fonts: [],
      stickers: [],
      map: {},
    },
    modules: {
      messages: { records: records.map(makeRecord) },
    },
    settings: {
      enabledModules: options.promptsEnabled === false ? { prompts: false } : {},
    },
    updatedAt: 1,
  } as unknown as CardState;
}

/** 最近 N 条可引用编号（构造 use 用）。 */
function makeRecordFixtures(count: number): RecordFixture[] {
  const list: RecordFixture[] = [];
  for (let index = 0; index < count; index += 1) {
    const minute = String(index % 60).padStart(2, '0');
    // 楼层递增，保证按 id 排序 = 时间顺序。
    const floorHex = (index + 1).toString(16).toUpperCase().padStart(4, '0');
    list.push({
      id: `${floorHex}2612232331${minute}01`,
      time: `23:${minute}`,
      text: `第 ${index + 1} 条测试消息`,
    });
  }
  return list;
}

describe('buildPhonePrompt · 手机消息写法', () => {
  it('包含私聊 / 群聊块首行格式与 <HH:mm> 时间写法', () => {
    const prompt = buildPhonePrompt(makeState());
    // 示例只用中性占位，不能把任何具体角色名 / 群名 / QA 测试消息写进提示词。
    expect(prompt).toContain('私聊：对方网名');
    expect(prompt).toContain('群聊：群聊名称');
    expect(prompt).not.toContain('私聊：奈奈');
    expect(prompt).not.toContain('我也投浅蓝色一票');
    expect(prompt).not.toContain('周末有人去书店吗');
    expect(prompt).not.toContain('22:05 张鹏');
    expect(prompt).not.toContain('22:07 月月');
    // 私聊行：`HH:mm 正文`（示例里没有 18 位编号）
    expect(prompt).toMatch(/^\d{2}:\d{2} /m);
    // 群聊行：`HH:mm 发言人 正文`
    expect(prompt).toMatch(/^\d{2}:\d{2} \S+ /m);
  });

  it('明确要求 AI 不要自己写编号（编号由插件生成）', () => {
    const prompt = buildPhonePrompt(makeState());
    expect(prompt).toContain('绝对不要写 18 位编号');
    expect(prompt).toContain('编号由插件');
    expect(prompt).toContain('不需要计算');
  });

  it('说明引用规则：@18位编号、只能从可引用列表照抄、不凭空编号', () => {
    const prompt = buildPhonePrompt(makeState());
    expect(prompt).toContain('@18位编号');
    expect(prompt).toContain('可引用编号');
    expect(prompt).toContain('不要自己编');
    // 普通 @网名 也允许
    expect(prompt).toContain('@网名');
  });

  it('要求只写新的手机消息、不复述旧消息', () => {
    const prompt = buildPhonePrompt(makeState());
    expect(prompt).toContain('只写这次新发生');
    expect(prompt).toContain('不要复述');
  });

  it('列出可用联系人网名与群名', () => {
    const state = makeState({
      contacts: [{ nickname: '奈奈' }, { nickname: '月月' }, { name: '张鹏' }],
      groups: [{ name: '高二(3)班' }, { name: '家人群' }],
    });
    const prompt = buildPhonePrompt(state);
    expect(prompt).toContain('可用私聊对象');
    expect(prompt).toContain('奈奈');
    expect(prompt).toContain('月月');
    expect(prompt).toContain('张鹏');
    expect(prompt).toContain('高二(3)班');
    expect(prompt).toContain('家人群');
  });

  it('联系人/群为空时给出「暂无」而不是空列表', () => {
    const prompt = buildPhonePrompt(makeState({ contacts: [], groups: [] }));
    expect(prompt).toContain('可用私聊对象（网名）：暂无');
    expect(prompt).toContain('可用群聊：暂无');
  });
});

describe('buildPhonePrompt · 线上聊天风格 onlineStyle（旧卡提示词语义）', () => {
  it('把联系人的 onlineStyle 写进提示词，并标明这是线上聊天风格而不是 CSS 样式', () => {
    const prompt = buildPhonePrompt(makeState({
      contacts: [
        { nickname: '奈奈', onlineStyle: '短句为主，少用感叹号；认真时句子突然变长。' },
        { nickname: '月月', onlineStyle: '爱用波浪号和颜文字，偶尔发冷幽默。' },
      ],
    }));
    expect(prompt).toContain('角色线上聊天风格');
    expect(prompt).toContain('- 奈奈：短句为主，少用感叹号；认真时句子突然变长。');
    expect(prompt).toContain('- 月月：爱用波浪号和颜文字，偶尔发冷幽默。');
    expect(prompt).not.toContain('<style');
    expect(prompt).not.toContain('status-dot');
  });

  it('联系人没有 onlineStyle 时不输出该段，默认夹具提示词不受影响', () => {
    const prompt = buildPhonePrompt(makeState());
    expect(prompt).not.toContain('角色线上聊天风格');
  });

  it('contactOnlineStyles 只取有风格的联系人、保持顺序、按名字去重，并限制数量', () => {
    const state = makeState({
      contacts: [
        { nickname: '奈奈', onlineStyle: '风格A' },
        { nickname: '无风格的人' },
        { nickname: '奈奈', onlineStyle: '重复的名字不重复输出' },
        { nickname: '月月', onlineStyle: '风格B' },
      ],
    });
    expect(contactOnlineStyles(state)).toEqual([
      { name: '奈奈', style: '风格A' },
      { name: '月月', style: '风格B' },
    ]);
    expect(contactOnlineStyles(state, 1)).toEqual([{ name: '奈奈', style: '风格A' }]);
    expect(contactOnlineStyles(state, 0)).toEqual([]);
    expect(contactOnlineStyles(null)).toEqual([]);
  });

  it('超长 onlineStyle 会截断并保持单条上限，整段提示词仍不超过 maxChars', () => {
    const longStyle = '句'.repeat(200);
    const state = makeState({
      contacts: [{ nickname: '奈奈', onlineStyle: longStyle }],
      records: makeRecordFixtures(20),
    });
    const prompt = buildPhonePrompt(state);
    expect(prompt.length).toBeLessThanOrEqual(DEFAULT_PROMPT_MAX_CHARS);
    expect(prompt).toContain(`${'句'.repeat(MAX_ONLINE_STYLE_CHARS)}…`);
    expect(prompt).not.toContain('句'.repeat(MAX_ONLINE_STYLE_CHARS + 1));
  });
});

describe('buildPhonePrompt · 可引用编号列表', () => {
  it('包含编号、网名、时间、正文摘要', () => {
    const state = makeState({
      records: [{ id: '000226122323310001', time: '23:31', text: '晚上好' }],
    });
    const prompt = buildPhonePrompt(state);
    expect(prompt).toContain('000226122323310001');
    expect(prompt).toContain('奈奈');
    expect(prompt).toContain('23:31');
    expect(prompt).toContain('晚上好');
  });

  it('默认按最近 20 条截取，且新消息保留、旧消息丢弃', () => {
    const state = makeState({ records: makeRecordFixtures(30) });
    const refs = listReferencableMessages(state, 20);
    expect(refs).toHaveLength(20);
    const fixtures = makeRecordFixtures(30);
    // 第 1 条（最旧）应被丢掉，第 30 条（最新）必须保留
    const oldest = fixtures[0]!.id;
    const newest = fixtures[29]!.id;
    expect(refs[refs.length - 1]!.id).toBe(newest);
    const prompt = buildPhonePrompt(state);
    expect(prompt).not.toContain(oldest);
    expect(prompt).toContain(newest);
  });

  it('referenceLimit 可配置', () => {
    const state = makeState({ records: makeRecordFixtures(10) });
    expect(listReferencableMessages(state, 3)).toHaveLength(3);
    expect(listReferencableMessages(state, 0)).toHaveLength(10);
  });

  it('没有历史消息时说明「暂无历史消息可引用」', () => {
    const prompt = buildPhonePrompt(makeState({ records: [] }));
    expect(prompt).toContain('暂无历史消息可引用');
    expect(prompt).toContain('不要写 @编号');
  });

  it('非法编号的脏记录被忽略，不会污染列表', () => {
    const state = makeState({
      records: [
        { id: 'not-an-id', text: '脏数据' },
        { id: '000226122323310001', time: '23:31', text: '正常消息' },
      ],
    });
    const refs = listReferencableMessages(state);
    expect(refs).toHaveLength(1);
    expect(refs[0]!.id).toBe('000226122323310001');
  });

  it('摘要压掉 18 位引用编号并限制在 40 字以内', () => {
    const longText = `@000226122323310001 ${'很长'.repeat(60)}`;
    const summary = summarizeMessageText(longText, 40);
    expect(summary.length).toBeLessThanOrEqual(41);
    expect(summary.endsWith('…')).toBe(true);
    expect(summary).not.toContain('000226122323310001');

    const shortSummary = summarizeMessageText('短消息');
    expect(shortSummary).toBe('短消息');
  });
});

describe('buildPhonePrompt · 长度控制', () => {
  it('默认不超过 1200 字', () => {
    const contacts = Array.from({ length: 60 }, (_, index) => ({ nickname: `联系人${index + 1}` }));
    const groups = Array.from({ length: 60 }, (_, index) => ({ name: `群聊${index + 1}` }));
    const state = makeState({ contacts, groups, records: makeRecordFixtures(50) });
    const prompt = buildPhonePrompt(state);
    expect(prompt.length).toBeLessThanOrEqual(DEFAULT_PROMPT_MAX_CHARS);
  });

  it('超长时优先丢最旧的可引用编号，保留最新的', () => {
    const fixtures = makeRecordFixtures(20);
    const state = makeState({ records: fixtures });
    // 放大上限，先确认 20 条编号都进得去
    const full = buildPhonePrompt(state, { maxChars: 5000 });
    expect(full).toContain(fixtures[0]!.id);
    expect(full).toContain(fixtures[19]!.id);

    // 找一个「放得下固定说明 + 少量编号、但放不下全部 20 条」的上限：
    // 此时应当保留最新编号、丢掉最旧编号（而不是把内容硬切一半）。
    const newest = fixtures[19]!.id;
    const oldest = fixtures[0]!.id;
    let found = false;
    for (let maxChars = 300; maxChars <= full.length; maxChars += 10) {
      const tight = buildPhonePrompt(state, { maxChars });
      expect(tight.length).toBeLessThanOrEqual(maxChars);
      if (!tight.includes(newest)) continue;
      // 编号列表按「先丢最旧」收敛：最新在、最旧不在。
      expect(tight).not.toContain(oldest);
      found = true;
      break;
    }
    expect(found).toBe(true);
  });

  it('maxChars 很小时仍然不超限（硬截断兜底）', () => {
    const state = makeState({ records: makeRecordFixtures(20) });
    const prompt = buildPhonePrompt(state, { maxChars: 200 });
    expect(prompt.length).toBeLessThanOrEqual(200);
  });
});

describe('纯函数辅助导出', () => {
  it('contactDisplayNames 昵称优先、去重、保持顺序', () => {
    const state = makeState({
      contacts: [{ nickname: '奈奈' }, { name: '张鹏' }, { nickname: '奈奈' }],
    });
    expect(contactDisplayNames(state)).toEqual(['奈奈', '张鹏']);
  });

  it('groupDisplayNames 去重、保持顺序', () => {
    const state = makeState({ groups: [{ name: 'A群' }, { name: 'B群' }, { name: 'A群' }] });
    expect(groupDisplayNames(state)).toEqual(['A群', 'B群']);
  });

  it('state 为 null 时也能安全生成提示词', () => {
    const prompt = buildPhonePrompt(null);
    expect(prompt).toContain('小手机');
    expect(prompt).toContain('暂无历史消息可引用');
    expect(prompt.length).toBeLessThanOrEqual(DEFAULT_PROMPT_MAX_CHARS);
  });
});

// ---------------------------------------------------------------------------
// 酒馆注入
// ---------------------------------------------------------------------------

type PromptCall = [string, string, number, number, boolean?, number?];

function installTavernStub(): { calls: PromptCall[]; setExtensionPrompt: (...args: unknown[]) => void } {
  const calls: PromptCall[] = [];
  const setExtensionPrompt = (...args: unknown[]): void => {
    calls.push(args as PromptCall);
  };
  (globalThis as any).SillyTavern = {
    getContext: () => ({ setExtensionPrompt }),
  };
  return { calls, setExtensionPrompt };
}

function removeTavernStub(): void {
  delete (globalThis as any).SillyTavern;
}

/** 取最后一次写入的提示词文本。 */
function lastValue(calls: PromptCall[]): string {
  const last = calls[calls.length - 1];
  return last ? last[1] : '';
}

describe('installPhonePrompt · 酒馆注入', () => {
  beforeEach(() => {
    resetInjectedPromptCache();
    phoneStore.state = makeState({ records: [{ id: '000226122323310001', time: '23:31', text: '晚上好' }] });
  });

  afterEach(() => {
    disposePhonePrompt();
    resetInjectedPromptCache();
    phoneStore.state = null;
    removeTavernStub();
    vi.restoreAllMocks();
  });

  it('启用时用固定 key + in-chat/depth 4/system 注入', () => {
    const stub = installTavernStub();
    installPhonePrompt();

    expect(stub.calls.length).toBeGreaterThan(0);
    const [key, value, position, depth, scan, role] = stub.calls[stub.calls.length - 1]!;
    expect(key).toBe(PHONE_PROMPT_KEY);
    expect(value).toContain('000226122323310001');
    expect(value).toContain('私聊：');
    expect(position).toBe(1); // extension_prompt_types.IN_CHAT
    expect(depth).toBe(4);
    expect(scan).toBe(false);
    expect(role).toBe(0); // extension_prompt_roles.SYSTEM
    // 常量与源码一致
    expect(PHONE_PROMPT_POSITION).toBe(1);
    expect(PHONE_PROMPT_DEPTH).toBe(4);
    expect(PHONE_PROMPT_ROLE).toBe(0);
  });

  it('prompts 模块关闭时不注入（setExtensionPrompt 不被调用）', () => {
    const stub = installTavernStub();
    phoneStore.state = makeState({ records: [], promptsEnabled: false });

    expect(isPromptInjectionEnabled()).toBe(false);
    installPhonePrompt();

    expect(stub.calls).toHaveLength(0);
  });

  it('从启用到关闭时用空值清空注入', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    expect(lastValue(stub.calls)).not.toBe('');

    // 用户关掉开关
    phoneStore.state!.settings.enabledModules.prompts = false;
    refreshPhonePrompt();

    const last = stub.calls[stub.calls.length - 1]!;
    expect(last[0]).toBe(PHONE_PROMPT_KEY);
    expect(last[1]).toBe('');
    expect(last[2]).toBe(1);
    expect(last[3]).toBe(4);
  });

  it('disposePhonePrompt 清空注入值并取消监听', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    const callsBeforeDispose = stub.calls.length;

    disposePhonePrompt();

    expect(stub.calls.length).toBe(callsBeforeDispose + 1);
    expect(lastValue(stub.calls)).toBe('');

    // 再调用一次幂等：不应再写第二次空值
    disposePhonePrompt();
    expect(stub.calls.length).toBe(callsBeforeDispose + 1);
  });

  it('没有 setExtensionPrompt 时不抛错，且 dispose 也安全', () => {
    removeTavernStub();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(() => installPhonePrompt()).not.toThrow();
    expect(() => refreshPhonePrompt()).not.toThrow();
    expect(() => disposePhonePrompt()).not.toThrow();
    // 只 warn 一次
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('install 幂等：重复调用不叠加注入次数', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    const first = stub.calls.length;
    installPhonePrompt();
    // 内容没变，第二次不会写入
    expect(stub.calls.length).toBe(first);
  });

  it('referenceLimit 选项会限制可引用编号条数', () => {
    const stub = installTavernStub();
    phoneStore.state = makeState({ records: makeRecordFixtures(30) });
    installPhonePrompt({ referenceLimit: 3 });

    const value = lastValue(stub.calls);
    const ids = makeRecordFixtures(30);
    expect(value).toContain(ids[29]!.id);
    expect(value).not.toContain(ids[0]!.id);
    expect(value).not.toContain(ids[26]!.id);
  });
});
