/**
 * 论坛「AI 刷新」生成测试（1.0.0 · task-7 gen-social）。
 *
 * mock 外部 AI fetch（与旧版 fetchForumDataFromAi 同一调用形状），验证：
 * - 生成的新帖真的经 ingestForum 入库（pinned/nearby/discover/trending）；
 * - 入库成功后调用 scheduleSave；
 * - 未配置外部 API 时返回固定提示，不写 state；
 * - 坏 JSON / 网络 HTTP 错误时返回可读错误，不写 state；
 * - 同一 payload 重复生成幂等（同 blockHash 去重）；
 * - 提示词带上联系人网名与已有帖子标题（供 AI 参考与去重）；
 * - View 冒烟：顶部有「AI 刷新」按钮。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';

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
    get character() {
      return { avatar: 'fake.png', name: '角色' };
    },
  },
  scheduleSave: () => {
    storeState.saves += 1;
  },
  saveNow: async () => true,
  goHome: () => {},
  openConversation: () => {},
}));

import ForumView from '../src/modules/forum/View.vue';
import { generateForumPosts } from '../src/modules/forum/generation';
import { getModuleState } from '../src/core/card-state';
import { normalizeForumState, type ForumState } from '../src/modules/forum/view-model';
import type { ExternalAiFetch } from '../src/platform/external-ai';

const API_CONFIG = {
  enableSecondApi: false,
  primary: { url: 'https://api.test/v1', key: 'k-test', model: 'test-model', apiFormat: 'openai', temperature: 1, streaming: false },
  secondary: { url: '', key: '', model: '', apiFormat: 'openai', temperature: 1, streaming: false },
  viewApiMap: {},
};

const FORUM_PAYLOAD = {
  pinned: [
    { title: '校庆志愿者招募', author: '林小满', category: '公告', content: '校庆需要志愿者，欢迎报名。', views: 120, likes: 30, time: '08:30', comments: [{ name: '陈默', time: '08:31', c: '已报名！' }] },
  ],
  nearby: [
    { title: '操场晨跑打卡', author: '匿名同学', category: '', content: '今天在操场跑了三圈。', views: 40, likes: 5, time: '07:10', comments: [] },
  ],
  discover: [
    { title: '食堂新品测评', author: '陈默', category: '美食', content: '二楼新窗口的麻辣香锅不错。', views: 66, likes: 12, time: '12:05', comments: [{ name: '林小满', time: '12:06', c: '下次一起去！' }] },
  ],
  trending: [
    { title: '期末复习资料共享', author: '匿名同学', category: '学习', content: '高数复习资料打包好了。', views: 200, likes: 88, time: '21:00', comments: [] },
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
        { id: 'c2', name: 'contact-2', nickname: '陈默', avatar: '', roleCode: 0 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

/** 与 callExternalAi 约定一致的假 fetch：返回 OpenAI 兼容响应体。 */
function fetchWithContent(content: string): ExternalAiFetch {
  return async () => ({
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ choices: [{ message: { content } }] }),
  });
}

function fetchForumPayload(): ExternalAiFetch {
  return fetchWithContent(JSON.stringify(FORUM_PAYLOAD));
}

function rawForum(card: CardState): ForumState {
  return normalizeForumState(getModuleState<unknown>(card, 'forum', undefined), { fallback: 'empty' });
}

describe('forum generation · AI 刷新入库', () => {
  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  it('生成成功：新帖按分区入库、调用 scheduleSave、提示词带联系人网名', async () => {
    configureApi();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl: ExternalAiFetch = async (input, init) => {
      calls.push({ url: input, body: init?.body ?? '' });
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(FORUM_PAYLOAD) } }] }) };
    };

    const result = await generateForumPosts({ fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.added).toBe(4);
    expect(storeState.saves).toBe(1);

    const state = rawForum(storeState.appState!);
    expect(state.boards.pinned).toHaveLength(1);
    expect(state.posts[state.boards.pinned[0]!]!.title).toBe('校庆志愿者招募');
    expect(state.boards.nearby).toHaveLength(1);
    expect(state.posts[state.boards.nearby[0]!]!.author).toBe('匿名同学');
    expect(state.boards.discover).toHaveLength(1);
    expect(state.boards.trending).toHaveLength(1);
    // 帖子与评论来自 AI ingest（带 source，无楼层 → 不会被楼层重生成清掉）
    const pinned = state.posts[state.boards.pinned[0]!]!;
    expect(pinned.source).toBeTruthy();
    expect(pinned.source!.floor).toBeNull();
    expect(pinned.comments[0]!.name).toBe('陈默');
    // 请求形状：OpenAI 兼容地址 + 用户提示包含联系人昵称与四区契约
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe('https://api.test/v1/chat/completions');
    const userMessage = JSON.parse(calls[0]!.body).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(userMessage).toContain('林小满');
    expect(userMessage).toContain('pinned');
    expect(userMessage).toContain('trending');
  });

  it('未配置外部 API：返回固定提示，不写 state、不调 fetch', async () => {
    const fetchImpl = vi.fn(fetchForumPayload());
    const result = await generateForumPosts({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。');
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'forum', undefined)).toBeUndefined();
  });

  it('AI 返回坏 JSON：返回解析失败提示，不写 state', async () => {
    configureApi();
    const result = await generateForumPosts({ fetchImpl: fetchWithContent('这不是 JSON') });
    expect(result.ok).toBe(false);
    expect(result.error).toBe('AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。');
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'forum', undefined)).toBeUndefined();
  });

  it('HTTP 错误：原样返回可读错误，不写 state', async () => {
    configureApi();
    const fetchImpl: ExternalAiFetch = async () => ({ ok: false, status: 500, statusText: 'boom', text: async () => 'server error' });
    const result = await generateForumPosts({ fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('外部 API 返回 500');
    expect(storeState.saves).toBe(0);
    expect(getModuleState<unknown>(storeState.appState!, 'forum', undefined)).toBeUndefined();
  });

  it('同一 payload 重复生成幂等：同 blockHash 第二次直接去重，帖子不翻倍', async () => {
    configureApi();
    const first = await generateForumPosts({ fetchImpl: fetchForumPayload() });
    expect(first.ok).toBe(true);
    const countAfterFirst = Object.keys(rawForum(storeState.appState!).posts).length;
    expect(countAfterFirst).toBe(4);

    const second = await generateForumPosts({ fetchImpl: fetchForumPayload() });
    expect(second.ok).toBe(true);
    const state = rawForum(storeState.appState!);
    expect(Object.keys(state.posts).length).toBe(countAfterFirst);
    expect(state.boards.pinned).toHaveLength(1);
  });

  it('第二次生成的提示词包含已有帖子标题（供 AI 避免重复）', async () => {
    configureApi();
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(FORUM_PAYLOAD) } }] }) };
    };
    await generateForumPosts({ fetchImpl });
    await generateForumPosts({ fetchImpl });
    const secondUser = JSON.parse(bodies[1]!).messages.find((m: { role: string }) => m.role === 'user').content as string;
    expect(secondUser).toContain('校庆志愿者招募');
  });
});

describe('forum generation · §5 时间上下文', () => {
  const FIXED_NOW = new Date(2026, 11, 26, 15, 0, 0).getTime();

  beforeEach(() => {
    localStorage.clear();
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    localStorage.clear();
    storeState.appState = null;
  });

  function captureBodies(): { fetchImpl: ExternalAiFetch; bodies: string[] } {
    const bodies: string[] = [];
    const fetchImpl: ExternalAiFetch = async (_input, init) => {
      bodies.push(init?.body ?? '');
      return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify(FORUM_PAYLOAD) } }] }) };
    };
    return { fetchImpl, bodies };
  }

  function userOf(body: string): string {
    return JSON.parse(body).messages.find((m: { role: string }) => m.role === 'user').content as string;
  }

  it('无已有帖子：提示词带当前时间并要求新帖晚于当前时间', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    await generateForumPosts({ fetchImpl, now: FIXED_NOW });
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前时间 2026-12-26 15:00');
    expect(user).toContain('论坛里目前还没有帖子，新帖的 time 必须晚于 15:00');
    expect(user).toContain('评论的 time 必须晚于所属帖子的 time');
  });

  it('已有帖子：提示词携带最新帖子时间（日期 + HH:mm）并要求新帖晚于它', async () => {
    configureApi();
    const { fetchImpl, bodies } = captureBodies();
    // ingest 落库仍取 Date.now()；把系统时钟固定到同一测试日，避免测试随真实日期漂移。
    const nowSpy = vi.spyOn(Date, 'now').mockReturnValue(FIXED_NOW);
    try {
      await generateForumPosts({ fetchImpl, now: FIXED_NOW });
      await generateForumPosts({ fetchImpl, now: FIXED_NOW });
    } finally {
      nowSpy.mockRestore();
    }
    const second = userOf(bodies[1]!);
    // FORUM_PAYLOAD 最新一条是 21:00，落库时 createdAt 为 2026-12-26 15:00。
    expect(second).toContain('已有最新帖子时间是 2026-12-26 21:00');
    expect(second).toContain('新帖的 time 必须晚于 21:00');
    expect(second).toContain('按剧情合理顺延');
    expect(second).toContain('不要生成与它们相同/相近的标题');
  });

  it('已有帖子早于今天：跨天后基准为当前时间，提示词仍带上上一版时间', async () => {
    configureApi();
    (storeState.appState!.modules as Record<string, unknown>).forum = {
      posts: {
        old: {
          title: '跨夜旧帖',
          time: '23:50',
          date: '2026-12-25',
          createdAt: new Date(2026, 11, 25, 23, 50, 0).getTime(),
        },
      },
    };
    const later = new Date(2026, 11, 26, 0, 10, 0).getTime();
    const { fetchImpl, bodies } = captureBodies();
    await generateForumPosts({ fetchImpl, now: later });
    const user = userOf(bodies[0]!);
    expect(user).toContain('当前时间 2026-12-26 00:10');
    expect(user).toContain('已有最新帖子时间是 2026-12-25 23:50');
    expect(user).toContain('新帖的 time 必须晚于 00:10');
  });
});

describe('forum generation · View 冒烟（AI 刷新按钮存在）', () => {
  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
  });

  it('列表页头部渲染 data-sp-test="forum-generate" 按钮与可访问名', async () => {
    storeState.appState = makeCard();
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(ForumView);
    app.mount(host);
    await nextTick();
    await nextTick();

    const button = host.querySelector('[data-sp-test="forum-generate"]') as HTMLButtonElement | null;
    expect(button).toBeTruthy();
    expect(button!.getAttribute('aria-label')).toBe('AI 刷新论坛');
    expect(button!.textContent).toContain('AI 刷新');
    expect(button!.disabled).toBe(false);
  });
});
