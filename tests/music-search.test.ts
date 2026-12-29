/**
 * 联网曲库搜索测试（1.0.0 task-9 · music-search）。
 *
 * mock fetch（旧版 vkeys.cn 请求形状），验证：
 * - 两步取链：`?word=` 搜候选 → 逐个 `?id=` 取直链 → 验证可达 → 最多留 3 条；
 * - URL 与旧版一致（api.vkeys.cn/v2/music/netease，word/id 编码）；
 * - 解析字段兜底（song/name/title、singer/artist）；
 * - 失败不抛错：无结果 / HTTP 失败 / 全部候选不可用 / 空关键词都返回 { ok:false, error }；
 * - addSearchItemToLibrary 走 library-editor 校验，写进 assets.music；
 * - MusicPage 冒烟：搜索区按钮 / 输入框 / 结果渲染与「添加」入库。
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import type { CardState } from '../src/core/card-state';

import { addSearchItemToLibrary, searchNetease } from '../src/modules/settings/music-search';
import MusicPageComponent from '../src/modules/settings/ui/MusicPage.vue';
import MusicPage from '../src/modules/settings/ui/MusicPage.vue';

const SEARCH_URL = 'https://api.vkeys.cn/v2/music/netease';

interface RecordedRequest {
  url: string;
  init: RequestInit | undefined;
}

function jsonResponse(body: unknown, ok = true): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: async () => body,
  } as unknown as Response;
}

/** 两步全通的假 fetch：搜索返回 2 个候选，直链返回 URL，HEAD 探测成功。 */
function makeHappyFetch(): { fetchImpl: typeof fetch; requests: RecordedRequest[] } {
  const requests: RecordedRequest[] = [];
  const impl = (async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    requests.push({ url, init });
    if (url.startsWith(`${SEARCH_URL}?word=`)) {
      return jsonResponse({ data: [
        { id: 101, song: '晴天', singer: '周杰伦', cover: 'https://img.test/a.jpg' },
        { id: '102', name: '稻香', artist: '周杰伦' },
      ] });
    }
    if (url.startsWith(`${SEARCH_URL}?id=`)) {
      return jsonResponse({ data: { url: 'https://audio.test/song.mp3' } });
    }
    return jsonResponse({ ok: true });
  }) as unknown as typeof fetch;
  return { fetchImpl: impl, requests };
}

describe('music-search · searchNetease（vkeys.cn 两步取链）', () => {
  it('搜索 + 取链 + 验证可用：返回前 3 条；URL 与旧版一致', async () => {
    const { fetchImpl, requests } = makeHappyFetch();
    const result = await searchNetease('晴天', { fetchImpl });
    expect(result.ok).toBe(true);
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toEqual({
      title: '晴天',
      artist: '周杰伦',
      url: 'https://audio.test/song.mp3',
      cover: 'https://img.test/a.jpg',
      source: '网易云',
    });
    expect(result.items[1]).toEqual({
      title: '稻香',
      artist: '周杰伦',
      url: 'https://audio.test/song.mp3',
      cover: '',
      source: '网易云',
    });
    // 请求形状：word 先、id 后，全部指向 vkeys.cn。
    expect(requests[0]!.url).toBe(`${SEARCH_URL}?word=${encodeURIComponent('晴天')}`);
    expect(requests[1]!.url).toBe(`${SEARCH_URL}?id=101`);
    expect(requests[3]!.url).toBe(`${SEARCH_URL}?id=102`);
  });

  it('最多留 3 条可用结果（旧版 RESULT_LIMIT）', async () => {
    const requests: RecordedRequest[] = [];
    const impl = (async (input: unknown, init?: RequestInit) => {
      const url = String(input);
      requests.push({ url, init });
      if (url.startsWith(`${SEARCH_URL}?word=`)) {
        return jsonResponse({ data: [1, 2, 3, 4, 5, 6].map(id => ({ id, song: `歌${id}`, singer: '歌手' })) });
      }
      if (url.startsWith(`${SEARCH_URL}?id=`)) {
        return jsonResponse({ data: { url: 'https://audio.test/x.mp3' } });
      }
      return jsonResponse({ ok: true });
    }) as unknown as typeof fetch;
    const result = await searchNetease('合集', { fetchImpl: impl });
    expect(result.ok).toBe(true);
    expect(result.items).toHaveLength(3);
    // 拿满 3 条结果后就停（旧版 RESULT_LIMIT），不再继续取链。
    const detailRequests = requests.filter(request => request.url.includes('?id='));
    expect(detailRequests).toHaveLength(3);
  });

  it('链接不可达的候选被跳过：可用候选不足时不假装成功', async () => {
    const impl = (async (input: unknown) => {
      const url = String(input);
      if (url.startsWith(`${SEARCH_URL}?word=`)) {
        return jsonResponse({ data: [{ id: 1, song: '可达', singer: 'A' }, { id: 2, song: '不可达', singer: 'B' }] });
      }
      if (url.startsWith(`${SEARCH_URL}?id=1`)) {
        return jsonResponse({ data: { url: 'https://audio.test/ok.mp3' } });
      }
      if (url.startsWith(`${SEARCH_URL}?id=2`)) {
        return jsonResponse({ data: { url: 'https://audio.test/dead.mp3' } });
      }
      // HEAD 探测：id=1 的链接可达，id=2 的不可达。
      if (url === 'https://audio.test/ok.mp3') return jsonResponse({ ok: true });
      return jsonResponse({ ok: false }, false);
    }) as unknown as typeof fetch;
    const result = await searchNetease('测试', { fetchImpl: impl });
    expect(result.ok).toBe(true);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]!.title).toBe('可达');
  });

  it('无结果 / HTTP 失败 / 空关键词：返回 { ok:false, error }，不抛错', async () => {
    const empty = await searchNetease('不存在', {
      fetchImpl: (async () => jsonResponse({ data: [] })) as unknown as typeof fetch,
    });
    expect(empty.ok).toBe(false);
    expect(empty.items).toEqual([]);
    expect(empty.error).toContain('没有搜索到结果');

    const httpFail = await searchNetease('网络坏了', {
      fetchImpl: (async () => jsonResponse({ data: [] }, false)) as unknown as typeof fetch,
    });
    expect(httpFail.ok).toBe(false);
    expect(httpFail.error).toContain('曲库接口返回');
    expect(httpFail.error).toContain('500');

    const noWord = await searchNetease('   ', { fetchImpl: makeHappyFetch().fetchImpl });
    expect(noWord.ok).toBe(false);
    expect(noWord.error).toContain('请输入搜索关键词');

    const thrown = await searchNetease('boom', {
      fetchImpl: (async () => { throw new Error('network down'); }) as unknown as typeof fetch,
    });
    expect(thrown.ok).toBe(false);
    expect(thrown.error).toContain('联网请求失败');
  });

  it('全部候选取不到直链时给可读错误', async () => {
    const impl = (async (input: unknown) => {
      const url = String(input);
      if (url.startsWith(`${SEARCH_URL}?word=`)) {
        return jsonResponse({ data: [{ id: 9, song: '只有搜索' }] });
      }
      return jsonResponse({ data: {} });
    }) as unknown as typeof fetch;
    const result = await searchNetease('取不到', { fetchImpl: impl });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('可用的音频链接');
  });
});

describe('music-search · addSearchItemToLibrary（写进 assets.music）', () => {
  function makeCard(): CardState {
    return {
      schemaVersion: 1,
      profile: { user: { name: '我', nickname: '我', roleCode: 0 }, contacts: [], groups: [] },
      assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
      modules: {},
      settings: { enabledModules: {} },
      updatedAt: 0,
    } as unknown as CardState;
  }

  it('添加成功：title/artist/url 写进 assets.music', () => {
    const card = makeCard();
    const result = addSearchItemToLibrary(card, {
      title: '晴天',
      artist: '周杰伦',
      url: 'https://audio.test/song.mp3',
      cover: '',
      source: '网易云',
    });
    expect(result.ok).toBe(true);
    expect(card.assets?.music).toEqual([{ title: '晴天', artist: '周杰伦', url: 'https://audio.test/song.mp3' }]);
  });

  it('无 state / 坏 URL：返回 { ok:false, error }，不写 state', () => {
    const failed = addSearchItemToLibrary(null, { title: 'x', artist: '', url: '', cover: '', source: '' });
    expect(failed.ok).toBe(false);
    expect(failed.error).toContain('还没有读取到角色卡状态');

    const badUrl = addSearchItemToLibrary(makeCard(), { title: '坏歌', artist: '', url: 'javascript:alert(1)', cover: '', source: '' });
    expect(badUrl.ok).toBe(false);
    expect(badUrl.error).toContain('格式不正确');
  });
});

describe('music-search · MusicPage 冒烟（联网搜索区）', () => {
  const { storeState } = vi.hoisted(() => ({
    storeState: { saves: 0, appState: null as CardState | null },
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

  // 静态导入页面组件（vi.mock 已在文件顶部 hoist，store 假件生效）。
  const MusicPage = MusicPageComponent;

  let app: App | null = null;
  let host: HTMLDivElement | null = null;

  function makeCard(): CardState {
    return {
      schemaVersion: 1,
      profile: { user: { name: '我', nickname: '我', roleCode: 0 }, contacts: [], groups: [] },
      assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
      modules: {},
      settings: { enabledModules: {} },
      updatedAt: 0,
    } as unknown as CardState;
  }

  async function mount(): Promise<void> {
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(MusicPage);
    app.mount(host);
    await nextTick();
    await nextTick();
  }

  function q<T extends Element = HTMLElement>(selector: string): T | null {
    return (host?.querySelector(`[data-sp-test="${selector}"]`) as T | null) ?? null;
  }

  async function setInput(selector: string, value: string): Promise<void> {
    const input = q<HTMLInputElement>(selector);
    expect(input, selector).toBeTruthy();
    input!.value = value;
    input!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
  }

  /** 让 async 搜索链路（fetch stub → 解析 → 渲染）完整落定。 */
  async function flushAsync(rounds = 6): Promise<void> {
    for (let index = 0; index < rounds; index += 1) {
      await nextTick();
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    await nextTick();
  }

  async function click(selector: string): Promise<void> {
    const button = q<HTMLButtonElement>(selector);
    expect(button, selector).toBeTruthy();
    button!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await flushAsync();
  }

  beforeEach(() => {
    storeState.saves = 0;
    storeState.appState = makeCard();
  });

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    storeState.appState = null;
  });

  it('搜索成功：结果列表渲染 title/artist + 添加按钮；点添加写进 assets.music 并 scheduleSave', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = makeHappyFetch().fetchImpl;
    try {
      await mount();
      // 页内注明 vkeys.cn 公共接口（与旧版一致）。
      expect(host!.textContent).toContain('vkeys.cn');
      await setInput('music-search-input', '晴天');
      await click('music-search-btn');
      const results = host!.querySelectorAll('[data-sp-test="music-search-item"]');
      expect(results).toHaveLength(2);
      expect(results[0]!.textContent).toContain('晴天');
      expect(results[0]!.textContent).toContain('周杰伦');

      const add = results[0]!.querySelector('[data-sp-test="music-search-add"]') as HTMLButtonElement;
      add.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      await nextTick();
      await nextTick();
    } finally {
      globalThis.fetch = originalFetch;
    }
    expect(storeState.appState!.assets?.music).toHaveLength(1);
    expect(storeState.saves).toBe(1);
    expect(q('music-search-notice')!.textContent).toContain('已添加「晴天」');
  });

  it('搜索失败：给可读提示，不写曲库', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () => jsonResponse({ data: [] }, false)) as unknown as typeof fetch;
    try {
      await mount();
      await setInput('music-search-input', '不存在');
      await click('music-search-btn');
    } finally {
      globalThis.fetch = originalFetch;
    }
    expect(q('music-search-item')).toBeNull();
    const notice = q('music-search-notice');
    expect(notice).not.toBeNull();
    expect(notice!.className).toContain('error');
    expect(notice!.textContent).toContain('曲库接口返回');
    expect(storeState.appState!.assets?.music).toHaveLength(0);
    expect(storeState.saves).toBe(0);
  });
});
