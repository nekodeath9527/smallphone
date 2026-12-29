/**
 * 辅助功能「AI 生成人物设定」测试（1.0.0 task-9 gen-life）。
 *
 * mock 外部 AI fetch、phoneStore 与世界书 API（SillyTavern.getContext / TavernHelper），验证：
 * - 生成的人物走现有草稿路径填充草稿历史与预览（origin=local，不绕过确认）；
 * - 入库成功后调用 scheduleSave；
 * - 提示词 view=plotCharacters 且包含联系人与输出契约；
 * - 未配置外部 API：固定提示，不写 state；
 * - 坏 JSON / 无有效人物：可读错误，不写 state；
 * - 「同时写入世界书」：无主世界书 → 可读提示不写；有主世界书 → saveWorldbookEntries
 *   收到 constant 条目（`<人物|{name}>{name}` 标题 + `<plot_characters>` YAML、
 *   before_character_definition、order 120）；写入失败 → 不假装成功。
 * - View 冒烟：按钮 data-sp-test="utility-generate-ai" + 复选框 "utility-generate-worldbook"。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const { storeState } = vi.hoisted(() => ({
  storeState: {
    saves: 0,
    appState: null as CardState | null,
  },
}));

vi.mock('../src/app/store', () => ({
  phoneStore: {
    get state() {
      return storeState.appState;
    },
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
}));

import {
  generatePlotCharacters,
  writePlotCharactersToWorldbook,
} from '../src/modules/utility/generation';
import UtilityView from '../src/modules/utility/View.vue';
import { getModuleState } from '../src/core/card-state';
import type { UtilityState } from '../src/modules/utility/view-model';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const CHARACTERS_PAYLOAD = {
  characters: [
    {
      name: '江野',
      nickname: '夜航',
      gender: '男',
      age: '17',
      identity: '隔壁班的转学生，天文社成员',
      appearance: '高瘦，黑发微卷，右手腕上有旧手表。',
      personality: '表面散漫，实则观察力极强。',
      background: '随父亲工作调动转学；曾在省天文竞赛拿过奖。',
      relation: '{{user}} 的同班同学，正在互相试探',
    },
    {
      name: '苏栗',
      nickname: '栗子',
      gender: '女',
      age: '16',
      identity: '学校广播站主播',
      appearance: '圆脸，短发，总是戴耳机。',
      personality: '开朗健谈，怕黑。',
      background: '从小跟祖母长大；梦想是当配音演员。',
      relation: '{{user}} 的广播站搭档',
    },
  ],
};

function configureApi(): void {
  localStorage.setItem('phone_api_config', JSON.stringify(API_CONFIG));
}

function makeCard(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u1', name: '我', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: 'contact-1', nickname: '林小满', avatar: '', roleCode: 0 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function utilityOf(card: CardState): UtilityState {
  return getModuleState<UtilityState>(card, 'utility', { schemaVersion: 1, drafts: [], appliedHashes: [], createdAt: 0, updatedAt: 0 });
}

// ---------------------------------------------------------------------------
// 世界书假服务（与 settings-worldbook 测试同一形状）
// ---------------------------------------------------------------------------
interface FakeEntry {
  uid: number;
  displayIndex: number;
  comment: string;
  content: string;
  disable: boolean;
  constant: boolean;
  selective: boolean;
  key: string[];
  position: number;
  role: number | null;
  depth: number;
  order: number;
  [key: string]: unknown;
}

let fakeBooks: Record<string, { entries: Record<string, FakeEntry> }> = {};
let fakePrimary = '';
let saveCalls: Array<{ name: string; data: { entries: Record<string, FakeEntry> }; immediately: unknown }> = [];
let failSave = false;
let worldbookInstalled = false;

function installWorldbook(options: { primary?: string; books?: Record<string, { entries: Record<string, FakeEntry> }>; failSave?: boolean } = {}): void {
  fakeBooks = options.books ?? { '主世界书': { entries: {} } };
  fakePrimary = options.primary ?? '';
  failSave = options.failSave ?? false;
  saveCalls = [];
  worldbookInstalled = true;
  const context = {
    loadWorldInfo: vi.fn(async (name: string) => {
      if (!(name in fakeBooks)) return { entries: {} };
      return { entries: JSON.parse(JSON.stringify(fakeBooks[name]!.entries)) };
    }),
    saveWorldInfo: vi.fn(async (name: string, data: { entries: Record<string, FakeEntry> }, immediately?: boolean) => {
      saveCalls.push({ name, data: JSON.parse(JSON.stringify(data)), immediately });
      if (failSave) throw new Error('disk full');
      fakeBooks[name] = { entries: JSON.parse(JSON.stringify(data?.entries ?? {})) };
    }),
    getWorldInfoNames: vi.fn(async () => Object.keys(fakeBooks)),
  };
  (globalThis as Record<string, unknown>).SillyTavern = { getContext: () => context };
  (globalThis as Record<string, unknown>).TavernHelper = {
    getCurrentCharPrimaryLorebook: () => fakePrimary,
    getCharLorebooks: () => ({ primary: fakePrimary, additional: [] }),
    getLorebooks: () => Object.keys(fakeBooks),
  };
}

function removeWorldbook(): void {
  delete (globalThis as Record<string, unknown>).SillyTavern;
  delete (globalThis as Record<string, unknown>).TavernHelper;
  fakeBooks = {};
  fakePrimary = '';
  saveCalls = [];
  failSave = false;
  worldbookInstalled = false;
}

describe('utility generation · AI 生成人物设定（草稿路径）', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
    removeWorldbook();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
    removeWorldbook();
  });

  it('生成成功：两个人物经现有草稿路径填充草稿历史并选中，scheduleSave 被调用', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(CHARACTERS_PAYLOAD) } }] }) };
    };

    const result = await generatePlotCharacters({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.characters).toHaveLength(2);
    expect(storeState.saves).toBe(1);

    const state = utilityOf(storeState.appState!);
    expect(state.drafts).toHaveLength(2);
    expect(state.drafts.map(draft => draft.name)).toEqual(expect.arrayContaining(['江野', '苏栗']));
    // 走现有草稿路径：origin=local，选中最后生成的人物做预览；不绕过确认（contacts 未被改写）。
    expect(state.drafts.every(draft => draft.origin === 'local')).toBe(true);
    expect(state.selectedDraftId).toBeTruthy();
    expect((storeState.appState!.profile as { contacts: unknown[] }).contacts).toHaveLength(1);
    // 提示词：view=plotCharacters 的主 API + 联系人 + 输出契约。
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const userMessage = JSON.parse(calls[0]!.body).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain('林小满');
    expect(userMessage).toContain('"characters"');
    expect(userMessage).toContain('1 到 3');
  });

  it('未配置外部 API：返回固定提示，不写 state', async () => {
    const fetchImpl = vi.fn(fetchWithContent('{}'));
    const result = await generatePlotCharacters({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(utilityOf(storeState.appState!).drafts).toHaveLength(0);
  });

  it('AI 返回坏 JSON / 无有效人物：返回可读错误，不写 state', async () => {
    configureApi();
    const badJson = await generatePlotCharacters({ fetchImpl: fetchWithContent('不是 JSON') });
    expect(badJson.ok).toBe(false);
    expect(badJson.error).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');

    const noCharacter = await generatePlotCharacters({ fetchImpl: fetchWithContent(JSON.stringify({ characters: [{ nickname: '无姓名' }] })) });
    expect(noCharacter.ok).toBe(false);
    expect(noCharacter.error).toContain('没有有效人物');
    expect(storeState.saves).toBe(0);
    expect(utilityOf(storeState.appState!).drafts).toHaveLength(0);
  });

  it('HTTP 错误：原样返回可读错误，不写 state', async () => {
    configureApi();
    const fetchImpl: ExternalAiFetch = async () => ({ ok: false, status: 429, statusText: 'busy', text: async () => 'rate limited' });
    const result = await generatePlotCharacters({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('外部 API 返回 429');
    expect(storeState.saves).toBe(0);
  });
});

describe('utility generation · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
    removeWorldbook();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
    removeWorldbook();
  });

  function captureBodies(): { fetchImpl: ExternalAiFetch; bodies: string[] } {
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(CHARACTERS_PAYLOAD) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无已有草稿：提示词带当前时间，以当前剧情时间为基准', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    const result = await generatePlotCharacters({ fetchImpl, now: FIXED_NOW });
    expect(result.ok).toBe(true);
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前时间 2026-12-26 15:00；目前没有上一批人物草稿，以当前剧情时间为基准');
    expect(user).toContain('人物设定不要早于当前时间');
  });

  it('已有草稿：提示词携带上一批草稿时间，并要求新人物设定晚于它', async () => {
    configureApi();
    await generatePlotCharacters({ fetchImpl: captureBodies().fetchImpl, now: FIXED_NOW });
    const later = new Date(2026, 11, 26, 16, 0, 0).getTime();
    const second = captureBodies();
    const result = await generatePlotCharacters({ fetchImpl: second.fetchImpl, now: later });
    expect(result.ok).toBe(true);
    const user = userOf(second.bodies[0]!);
    expect(user).toContain('当前时间 2026-12-26 16:00；已有最新人物草稿的时间是 2026-12-26 15:00');
    expect(user).toContain('必须晚于上一批草稿的时间（2026-12-26 15:00），不要早于它');
  });
});

describe('utility generation · 同时写入世界书（constant 条目，与旧版一致）', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
    removeWorldbook();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
    removeWorldbook();
  });

  it('无主世界书：返回可读提示，不写世界书', async () => {
    installWorldbook({ primary: '' });
    const result = await writePlotCharactersToWorldbook(CHARACTERS_PAYLOAD.characters);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('未找到当前角色绑定的主世界书');
    expect(saveCalls).toHaveLength(0);
  });

  it('有主世界书：saveWorldbookEntries 收到 constant 条目（标题/位置/order/内容），并写盘', async () => {
    installWorldbook({ primary: '主世界书' });
    const result = await writePlotCharactersToWorldbook([CHARACTERS_PAYLOAD.characters[0]!]);
    expect(result.ok).toBe(true);
    expect(result.bookName).toBe('主世界书');
    expect(result.written).toBe(1);
    expect(saveCalls).toHaveLength(1);
    expect(saveCalls[0]!.name).toBe('主世界书');
    expect(saveCalls[0]!.immediately).toBe(true);
    const entries = Object.values(saveCalls[0]!.data.entries);
    expect(entries).toHaveLength(1);
    const entry = entries[0]!;
    expect(entry.comment).toBe('<人物|江野>江野');
    expect(entry.constant).toBe(true);
    expect(entry.disable).toBe(false);
    expect(entry.position).toBe(0); // before_character_definition
    expect(entry.order).toBe(120);
    expect(entry.key).toEqual(['江野']);
    expect(entry.content).toContain('<plot_characters>');
    expect(entry.content).toContain('plot_characters_output:');
    expect(entry.content).toContain('name: "江野"');
    expect(entry.content).toContain('relation: "{{user}} 的同班同学');
    expect(entry.content).toContain('</plot_characters>');
  });

  it('同名条目已存在：更新原条目（同 uid），不重复创建', async () => {
    installWorldbook({
      primary: '主世界书',
      books: {
        '主世界书': {
          entries: {
            '3': {
              uid: 3,
              displayIndex: 1,
              comment: '<人物|江野>江野',
              content: '旧内容',
              disable: false,
              constant: false,
              selective: true,
              key: ['旧关键词'],
              position: 0,
              role: 0,
              depth: 0,
              order: 100,
            },
          },
        },
      },
    });
    const result = await writePlotCharactersToWorldbook([CHARACTERS_PAYLOAD.characters[0]!]);
    expect(result.ok).toBe(true);
    expect(saveCalls).toHaveLength(1);
    const entries = Object.values(saveCalls[0]!.data.entries);
    expect(entries).toHaveLength(1);
    const entry = entries[0]!;
    expect(entry.uid).toBe(3);
    expect(entry.comment).toBe('<人物|江野>江野');
    expect(entry.constant).toBe(true);
    expect(entry.order).toBe(120);
    expect(entry.content).not.toContain('旧内容');
  });

  it('世界书保存失败：返回可读错误，不假装成功', async () => {
    installWorldbook({ primary: '主世界书', failSave: true });
    const result = await writePlotCharactersToWorldbook([CHARACTERS_PAYLOAD.characters[0]!]);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('保存世界书「主世界书」失败');
  });
});

describe('utility generation · View 冒烟（AI 生成按钮 + 世界书复选框）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  async function openGenerator(): Promise<void> {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(UtilityView);
    app.mount(host);
    await nextTick();
    await nextTick();
    const entry = host.querySelector('[data-sp-test="utility-entry"]') as HTMLButtonElement | null;
    expect(entry).toBeTruthy();
    entry!.click();
    await nextTick();
    await nextTick();
  }

  it('人物生成页渲染 AI 生成按钮与「同时写入世界书」复选框；本地生成按钮保留', async () => {
    await openGenerator();
    const ai = host!.querySelector('[data-sp-test="utility-generate-ai"]') as HTMLButtonElement | null;
    expect(ai).toBeTruthy();
    expect(ai!.textContent).toContain('AI 生成人物设定');
    expect(ai!.disabled).toBe(false);
    const checkbox = host!.querySelector('[data-sp-test="utility-generate-worldbook-input"]') as HTMLInputElement | null;
    expect(checkbox).toBeTruthy();
    expect(checkbox!.checked).toBe(false);
    const local = host!.querySelector('[data-sp-test="utility-generate"]') as HTMLButtonElement | null;
    expect(local).toBeTruthy();
    expect(host!.querySelector('[data-sp-test="utility-generate-notice"]')).toBeNull();
  });
});
