// 提示词自定义覆盖（本地持久化，不写世界书）：旧版 V6.19「提示词管理」的等价能力。
// 覆盖：自定义持久化 / 恢复默认 / 超限截断 / 必须复述规则 / 注入使用自定义版本。
// 环境：happy-dom（vite.config.ts 的 test.environment 默认值）。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { phoneStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import {
  DEFAULT_PROMPT_MAX_CHARS,
  buildPhonePrompt,
  getPromptSignature,
  readPromptTextsFromState,
} from '../src/modules/prompts/prompt-builder';
import {
  DEFAULT_TOTAL_PROMPT_MAX_CHARS,
  DEFAULT_NOTE_MAX_CHARS,
  DEFAULT_NOTE_TEXT,
  SECTION_SEPARATOR,
  buildEffectivePrompt,
  buildInjectedPromptText,
  clampPromptText,
} from '../src/modules/prompts/effective-prompt';
import {
  PROMPTS_MODULE_KEY,
  clearPromptOverrides,
  hasPromptOverrides,
  readPromptOverrides,
  readPromptsSlot,
  writePromptOverrides,
} from '../src/modules/prompts/overrides';
import {
  PHONE_PROMPT_KEY,
  disposePhonePrompt,
  getLastInjectedPrompt,
  installPhonePrompt,
  refreshPhonePrompt,
  resetInjectedPromptCache,
} from '../src/modules/prompts/inject';

// ---------------------------------------------------------------------------
// 夹具
// ---------------------------------------------------------------------------

function makeRecord(raw: { id: string; time?: string; text?: string }) {
  return {
    id: raw.id,
    kind: 'private' as const,
    conversationName: '奈奈',
    sender: '奈奈',
    text: raw.text ?? '晚上好',
    quotedId: null,
    quotedIds: [],
    quotedSender: null,
    mentions: [],
    mentionedNames: [],
    dateTime: '2026-12-24 21:05:00',
    time: raw.time ?? '21:05',
    floor: 1,
    roleCode: 1,
  };
}

function makeState(options: { records?: Array<{ id: string; time?: string; text?: string }> } = {}): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 },
        { id: 'c2', name: '月月', nickname: '月月', avatar: '', roleCode: 2 },
      ],
      groups: [{ id: 'g1', name: '高二(3)班', avatar: '', mainMembers: [], otherMembers: [] }],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { messages: { records: (options.records ?? []).map(makeRecord) } },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
}

// ---------------------------------------------------------------------------
// 1. 自定义提示词持久化
// ---------------------------------------------------------------------------

describe('自定义提示词 · 持久化（state.modules.prompts）', () => {
  it('默认没有任何自定义内容', () => {
    const state = makeState();
    expect(readPromptOverrides(state)).toEqual({ mainText: '', noteText: '', updatedAt: 0 });
    expect(hasPromptOverrides(state)).toBe(false);
    expect(readPromptsSlot(state)).toBeNull();
  });

  it('写入后能读回 mainText / noteText / updatedAt，并落在 modules.prompts 下', () => {
    const state = makeState();
    const written = writePromptOverrides(
      state,
      { mainText: '自定义主提示词', noteText: '自定义约束' },
      1_700_000_000_000,
    );
    expect(written).toEqual({ mainText: '自定义主提示词', noteText: '自定义约束', updatedAt: 1_700_000_000_000 });
    const slot = readPromptsSlot(state);
    expect(slot).not.toBeNull();
    expect((state.modules as Record<string, unknown>)[PROMPTS_MODULE_KEY]).toBe(slot);
    expect(readPromptOverrides(state)).toEqual({
      mainText: '自定义主提示词',
      noteText: '自定义约束',
      updatedAt: 1_700_000_000_000,
    });
    expect(hasPromptOverrides(state)).toBe(true);
    // 顺手同步给 prompt-builder 的只读读取（注入签名用）。
    expect(readPromptTextsFromState(state)).toEqual({ mainText: '自定义主提示词', noteText: '自定义约束' });
  });

  it('只写一条时另一条保持原值；patch 省略的字段不动', () => {
    const state = makeState();
    writePromptOverrides(state, { mainText: 'A', noteText: 'B' }, 1000);
    writePromptOverrides(state, { mainText: 'A2' }, 2000);
    expect(readPromptOverrides(state)).toMatchObject({ mainText: 'A2', noteText: 'B', updatedAt: 2000 });
    writePromptOverrides(state, { noteText: 'B2' }, 3000);
    expect(readPromptOverrides(state)).toMatchObject({ mainText: 'A2', noteText: 'B2', updatedAt: 3000 });
  });

  it('传空白字符串等价于这一条恢复默认（不留下「空白自定义」）', () => {
    const state = makeState();
    writePromptOverrides(state, { mainText: 'A', noteText: 'B' }, 1000);
    writePromptOverrides(state, { mainText: '   ', noteText: '\n\n' }, 2000);
    expect(readPromptOverrides(state)).toMatchObject({ mainText: '   ', noteText: '\n\n' });
    // 空白不算自定义 -> 生效提示词回落到默认内容。
    const effective = buildEffectivePrompt(state);
    expect(effective.main.custom).toBe(false);
    expect(effective.note.custom).toBe(false);
    expect(hasPromptOverrides(state)).toBe(false);
  });

  it('保留同一 slot 里的其它设置（referenceLimit 不被覆盖）', () => {
    const state = makeState();
    (state.modules as Record<string, unknown>)[PROMPTS_MODULE_KEY] = { referenceLimit: 5 };
    writePromptOverrides(state, { mainText: '自定义' }, 1000);
    const slot = readPromptsSlot(state)!;
    expect(slot.referenceLimit).toBe(5);
    expect(slot.mainText).toBe('自定义');
    expect(buildPhonePrompt(state).length).toBeGreaterThan(0);
  });

  it('state 不可用 / 字段类型不对时安全降级，不抛错', () => {
    for (const bad of [null, undefined]) {
      expect(readPromptOverrides(bad as CardState | null)).toEqual({ mainText: '', noteText: '', updatedAt: 0 });
      expect(hasPromptOverrides(bad as CardState | null)).toBe(false);
      expect(writePromptOverrides(bad as CardState | null, { mainText: 'x' })).toBeNull();
      expect(clearPromptOverrides(bad as CardState | null)).toBe(false);
      expect(readPromptsSlot(bad as CardState | null)).toBeNull();
    }
    // slot 是数组 / 字符串等异常形状时视为没有自定义。
    const state = makeState();
    (state.modules as Record<string, unknown>)[PROMPTS_MODULE_KEY] = 'oops';
    expect(readPromptOverrides(state)).toEqual({ mainText: '', noteText: '', updatedAt: 0 });
    expect(readPromptsSlot(state)).toBeNull();
    // mainText 是数字时当空串，updatedAt 非法时当 0。
    (state.modules as Record<string, unknown>)[PROMPTS_MODULE_KEY] = { mainText: 42, noteText: null, updatedAt: 'x' };
    expect(readPromptOverrides(state)).toEqual({ mainText: '', noteText: '', updatedAt: 0 });
  });
});

// ---------------------------------------------------------------------------
// 2. 恢复默认
// ---------------------------------------------------------------------------

describe('自定义提示词 · 恢复默认', () => {
  it('clearPromptOverrides 清空两条正文与 updatedAt，但保留 referenceLimit', () => {
    const state = makeState();
    (state.modules as Record<string, unknown>)[PROMPTS_MODULE_KEY] = { referenceLimit: 8 };
    writePromptOverrides(state, { mainText: '自定义', noteText: '约束' }, 1000);
    expect(clearPromptOverrides(state)).toBe(true);
    expect(readPromptOverrides(state)).toEqual({ mainText: '', noteText: '', updatedAt: 0 });
    const slot = readPromptsSlot(state)!;
    expect(slot.referenceLimit).toBe(8);
    expect('mainText' in slot).toBe(false);
    expect('noteText' in slot).toBe(false);
    expect(hasPromptOverrides(state)).toBe(false);
  });

  it('本来就是默认时 clearPromptOverrides 返回 false（调用方据此跳过保存）', () => {
    const state = makeState();
    expect(clearPromptOverrides(state)).toBe(false);
    writePromptOverrides(state, { mainText: '自定义' }, 1000);
    clearPromptOverrides(state);
    expect(clearPromptOverrides(state)).toBe(false);
  });

  it('恢复默认后生效提示词回到自动生成内容（等于 buildPhonePrompt + 内置约束）', () => {
    const state = makeState({ records: [{ id: '000226122421050001', time: '21:05' }] });
    writePromptOverrides(state, { mainText: 'CUSTOM_MAIN', noteText: 'CUSTOM_NOTE' }, 1000);
    expect(buildEffectivePrompt(state).text).toContain('CUSTOM_MAIN');
    clearPromptOverrides(state);
    const effective = buildEffectivePrompt(state);
    expect(effective.text).not.toContain('CUSTOM_MAIN');
    expect(effective.text).not.toContain('CUSTOM_NOTE');
    expect(effective.main.text).toBe(buildPhonePrompt(state));
    expect(effective.note.text).toBe(DEFAULT_NOTE_TEXT);
    expect(effective.main.custom).toBe(false);
    expect(effective.note.custom).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 3. 生效提示词 = 自定义优先
// ---------------------------------------------------------------------------

describe('生效提示词 · 自定义优先于默认生成', () => {
  it('没有自定义时用 buildPhonePrompt + 内置附加约束，中间有一个空行', () => {
    const state = makeState();
    const effective = buildEffectivePrompt(state);
    expect(effective.main.text).toBe(buildPhonePrompt(state));
    expect(effective.note.text).toBe(DEFAULT_NOTE_TEXT);
    expect(effective.text).toBe(`${buildPhonePrompt(state)}${SECTION_SEPARATOR}${DEFAULT_NOTE_TEXT}`);
    expect(effective.truncated).toBe(false);
  });

  it('只自定义主提示词时，附加约束仍用内置默认（两条独立判断）', () => {
    const state = makeState();
    writePromptOverrides(state, { mainText: '只改主提示词' }, 1000);
    const effective = buildEffectivePrompt(state);
    expect(effective.main).toMatchObject({ text: '只改主提示词', custom: true, truncated: false });
    expect(effective.note).toMatchObject({ text: DEFAULT_NOTE_TEXT, custom: false });
  });

  it('显式传入 overrides 时优先用它（UI 预览未保存草稿），不读 state', () => {
    const state = makeState();
    writePromptOverrides(state, { mainText: '已保存的', noteText: '已保存约束' }, 1000);
    const effective = buildEffectivePrompt(state, {}, { mainText: '草稿主提示词', noteText: '', updatedAt: 0 });
    expect(effective.main.text).toBe('草稿主提示词');
    expect(effective.note.text).toBe(DEFAULT_NOTE_TEXT);
  });

  it('getPromptSignature 随自定义正文变化（注入的 watch 靠它刷新）', () => {
    const state = makeState();
    const before = getPromptSignature(state);
    writePromptOverrides(state, { mainText: '第一版' }, 1000);
    const afterMain = getPromptSignature(state);
    expect(afterMain).not.toBe(before);
    writePromptOverrides(state, { mainText: '第二版' }, 2000);
    expect(getPromptSignature(state)).not.toBe(afterMain);
    // 恢复默认后签名回到和「从没自定义过」等价的状态（updatedAt 不同不影响计算）。
    clearPromptOverrides(state);
    expect(getPromptSignature(state)).toBe(before);
  });

  it('state 为 null 时也能给出默认提示词（不抛错）', () => {
    const effective = buildEffectivePrompt(null);
    expect(effective.main.text.length).toBeGreaterThan(0);
    expect(effective.note.text).toBe(DEFAULT_NOTE_TEXT);
    expect(effective.text).toContain('小手机');
  });
});

// ---------------------------------------------------------------------------
// 4. 超限截断（不静默爆上下文）
// ---------------------------------------------------------------------------

describe('生效提示词 · 长度上限与截断', () => {
  it('主提示词自定义超 1200 字时按上限截断并标记 truncated', () => {
    const state = makeState();
    const long = '甲'.repeat(DEFAULT_PROMPT_MAX_CHARS + 500);
    writePromptOverrides(state, { mainText: long }, 1000);
    const effective = buildEffectivePrompt(state);
    expect(effective.main.truncated).toBe(true);
    expect(effective.main.rawLength).toBe(long.length);
    expect(effective.main.text.length).toBe(DEFAULT_PROMPT_MAX_CHARS);
    expect(effective.main.text.endsWith('…')).toBe(true);
    expect(effective.truncated).toBe(true);
    // 截断后整段注入文本仍然受控：主 1200 + 分隔 + 约束 <= 上限之和。
    expect(effective.text.length).toBeLessThanOrEqual(DEFAULT_PROMPT_MAX_CHARS + DEFAULT_NOTE_MAX_CHARS + SECTION_SEPARATOR.length);
  });

  it('附加约束超 400 字时单独截断，主提示词不受影响', () => {
    const state = makeState();
    const longNote = '乙'.repeat(DEFAULT_NOTE_MAX_CHARS + 100);
    writePromptOverrides(state, { noteText: longNote }, 1000);
    const effective = buildEffectivePrompt(state);
    expect(effective.note.truncated).toBe(true);
    expect(effective.note.text.length).toBe(DEFAULT_NOTE_MAX_CHARS);
    expect(effective.main.truncated).toBe(false);
    expect(effective.main.text).toBe(buildPhonePrompt(state));
  });

  it('未超限的自定义内容原样输出（不截断、不加省略号）', () => {
    const state = makeState();
    writePromptOverrides(state, { mainText: '短主提示词', noteText: '短约束' }, 1000);
    const effective = buildEffectivePrompt(state);
    expect(effective.main.text).toBe('短主提示词');
    expect(effective.note.text).toBe('短约束');
    expect(effective.truncated).toBe(false);
  });

  it('clampPromptText 按码点截断，不切碎 emoji/代理对', () => {
    const emoji = '😀'.repeat(20);
    const clamped = clampPromptText(emoji, 10);
    expect(clamped.truncated).toBe(true);
    expect(Array.from(clamped.text).length).toBe(10);
    expect(clamped.text.endsWith('…')).toBe(true);

    const exact = clampPromptText('abc', 3);
    expect(exact).toMatchObject({ text: 'abc', truncated: false, rawLength: 3 });

    // 非字符串入参当空串，不抛错。
    expect(clampPromptText(null as unknown as string, 10)).toMatchObject({ text: '', truncated: false });
  });

  it('两条都写满到各自上限时，注入全文仍受总上限约束，且必须复述规则不丢', () => {
    const state = makeState();
    // 主提示词与附加约束都写到「刚好各自上限」，合并后必然超过总上限。
    const mainText = '主'.repeat(DEFAULT_PROMPT_MAX_CHARS);
    const mustRepeatTail = '【必须复述】用户楼层不入库';
    const noteText = '约'.repeat(DEFAULT_NOTE_MAX_CHARS - mustRepeatTail.length) + mustRepeatTail;
    expect(Array.from(noteText).length).toBe(DEFAULT_NOTE_MAX_CHARS);
    writePromptOverrides(state, { mainText, noteText }, 1000);
    const effective = buildEffectivePrompt(state);
    expect(effective.truncated).toBe(true);
    expect(Array.from(effective.text).length).toBeLessThanOrEqual(DEFAULT_TOTAL_PROMPT_MAX_CHARS);
    // 收敛顺序保证附加约束完整保留 —— 必须复述规则不会因为主提示词太长而消失。
    expect(effective.note.text).toBe(noteText);
    expect(effective.text).toContain('【必须复述】');
    expect(effective.text).toContain('用户楼层不入库');
  });
});

// ---------------------------------------------------------------------------
// 5. 必须复述规则（V6.19 核心）
// ---------------------------------------------------------------------------

describe('必须复述规则（用户楼层不入库，靠 AI 复述）', () => {
  it('默认主提示词包含【必须复述】段落，并按新版语义解释「不复述手机里就看不到」', () => {
    const prompt = buildPhonePrompt(makeState());
    expect(prompt).toContain('【必须复述】');
    expect(prompt).toContain('<chat_history>');
    expect(prompt).toContain('原样复述');
    expect(prompt).toContain('用户楼层不入库');
    expect(prompt).toContain('不复述手机里就看不到');
  });

  it('默认附加约束提示词也包含必须复述规则（旧版主提示词 + note 两处都写）', () => {
    expect(DEFAULT_NOTE_TEXT).toContain('【必须复述】');
    expect(DEFAULT_NOTE_TEXT).toContain('<chat_history>');
    expect(DEFAULT_NOTE_TEXT).toContain('用户楼层不入库');
    expect(DEFAULT_NOTE_TEXT).toContain('必须在这条回复里原样复述一次');
  });

  it('必须复述与「不复述旧消息」并存且不冲突（旧规则保留）', () => {
    const prompt = buildPhonePrompt(makeState());
    // 旧的第 4 条仍然在：只写新消息、不复述已入库旧消息。
    expect(prompt).toContain('只写这次新发生');
    expect(prompt).toContain('不要复述、重发已入库的旧消息');
    // 新版第 5 条指出分界：本轮用户消息里的必须复述。
    expect(prompt).toContain('本轮用户消息里已有的手机记录');
    expect(DEFAULT_NOTE_TEXT).toContain('已入库的历史消息不要重发');
  });

  it('自定义主提示词时复述规则仍由附加约束兜住（两条都在注入文本里）', () => {
    const state = makeState();
    writePromptOverrides(state, { mainText: '自定义主提示词（不含复述规则）' }, 1000);
    const text = buildInjectedPromptText(state);
    expect(text).toContain('自定义主提示词（不含复述规则）');
    expect(text).toContain('【必须复述】');
  });
});

// ---------------------------------------------------------------------------
// 6. 注入使用自定义版本
// ---------------------------------------------------------------------------

type PromptCall = [string, string, number, number, boolean?, number?];

function installTavernStub(): { calls: PromptCall[] } {
  const calls: PromptCall[] = [];
  const setExtensionPrompt = (...args: unknown[]): void => {
    calls.push(args as PromptCall);
  };
  (globalThis as any).SillyTavern = { getContext: () => ({ setExtensionPrompt }) };
  return { calls };
}

function removeTavernStub(): void {
  delete (globalThis as any).SillyTavern;
}

function lastValue(calls: PromptCall[]): string {
  const last = calls[calls.length - 1];
  return last ? last[1] : '';
}

describe('注入 · 使用自定义版本', () => {
  beforeEach(() => {
    resetInjectedPromptCache();
    phoneStore.state = makeState({ records: [{ id: '000226122421050001', time: '21:05' }] });
  });

  afterEach(() => {
    disposePhonePrompt();
    resetInjectedPromptCache();
    phoneStore.state = null;
    removeTavernStub();
    vi.restoreAllMocks();
  });

  it('没有自定义时注入自动生成内容 + 内置附加约束', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    const value = lastValue(stub.calls);
    expect(value).toContain('000226122421050001');
    expect(value).toContain(DEFAULT_NOTE_TEXT);
  });

  it('保存自定义后 refreshPhonePrompt 注入自定义全文（自定义主提示词 + 自定义约束）', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    expect(lastValue(stub.calls)).not.toContain('CUSTOM_MAIN');

    writePromptOverrides(phoneStore.state, { mainText: 'CUSTOM_MAIN 手机写法', noteText: 'CUSTOM_NOTE 约束' }, 1000);
    refreshPhonePrompt();

    const value = lastValue(stub.calls);
    expect(value).toContain('CUSTOM_MAIN 手机写法');
    expect(value).toContain('CUSTOM_NOTE 约束');
    expect(value).not.toContain(DEFAULT_NOTE_TEXT);
    // 仍然是同一个 key 与同一组注入参数。
    const last = stub.calls[stub.calls.length - 1]!;
    expect(last[0]).toBe(PHONE_PROMPT_KEY);
    expect(last[2]).toBe(1);
    expect(last[3]).toBe(4);
    expect(getLastInjectedPrompt()).toBe(value);
  });

  it('自定义内容超限时注入的是截断后的文本，不会超过上限', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    writePromptOverrides(phoneStore.state, { mainText: '长'.repeat(DEFAULT_PROMPT_MAX_CHARS + 800) }, 1000);
    refreshPhonePrompt();
    const value = lastValue(stub.calls);
    expect(value.length).toBeLessThanOrEqual(DEFAULT_PROMPT_MAX_CHARS + DEFAULT_NOTE_MAX_CHARS + SECTION_SEPARATOR.length);
    expect(value.startsWith('长')).toBe(true);
    expect(value).toContain('…');
    expect(value).toContain(DEFAULT_NOTE_TEXT);
  });

  it('恢复默认后重新注入自动生成内容（自定义不再生效）', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    writePromptOverrides(phoneStore.state, { mainText: 'CUSTOM_MAIN', noteText: 'CUSTOM_NOTE' }, 1000);
    refreshPhonePrompt();
    expect(lastValue(stub.calls)).toContain('CUSTOM_MAIN');

    clearPromptOverrides(phoneStore.state);
    refreshPhonePrompt();
    const value = lastValue(stub.calls);
    expect(value).not.toContain('CUSTOM_MAIN');
    expect(value).not.toContain('CUSTOM_NOTE');
    expect(value).toContain('000226122421050001');
    expect(value).toContain(DEFAULT_NOTE_TEXT);
  });

  it('关闭注入开关后自定义内容也不注入（空值清空）', () => {
    const stub = installTavernStub();
    installPhonePrompt();
    writePromptOverrides(phoneStore.state, { mainText: 'CUSTOM_MAIN' }, 1000);
    refreshPhonePrompt();
    expect(lastValue(stub.calls)).toContain('CUSTOM_MAIN');

    phoneStore.state!.settings.enabledModules.prompts = false;
    refreshPhonePrompt();
    expect(lastValue(stub.calls)).toBe('');
  });
});
