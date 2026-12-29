import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import BrowserView from '../src/modules/browser/View.vue';
import { ingestBrowserContent } from '../src/modules/browser/ingest';
import { ingestPhoneAppContentFromText } from '../src/app/app-content-capture';
import {
  BROWSER_HISTORY_LIMIT,
  BROWSER_QUICK_LINKS,
  DEMO_BROWSER_RESULTS,
  applyLocalSearch,
  browserBackFromDetail,
  browserBackToResults,
  browserCloseNewTab,
  browserGoHome,
  browserOpenBookmarks,
  browserOpenNewTab,
  browserOpenRelatedResult,
  browserOpenResult,
  browserShowResults,
  browserSwitchToCurrentTab,
  clearBrowserBookmarks,
  clearBrowserHistory,
  createBrowserUiState,
  createInitialBrowserState,
  findBrowserBookmark,
  getAllBrowserResults,
  getBrowserAddress,
  getBrowserTabTitle,
  getRelatedBrowserResults,
  isBrowserBookmarked,
  localSearchBrowser,
  normalizeBrowserResult,
  normalizeBrowserState,
  parseBrowserContent,
  recordBrowserSearch,
  removeBrowserBookmark,
  selectRecentSearches,
  toggleBrowserBookmark,
  type BrowserResultRecord,
  type BrowserState,
} from '../src/modules/browser/view-model';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import { phoneStore } from '../src/app/store';
import { DEMO_BROWSER_FIXTURE, createDemoBrowserState } from './fixtures/browser-demo';

function makeCard(browserState?: unknown): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '老猫', nickname: '老猫', avatar: '', email: 'me@example.test', bio: '', state: '', phoneBg: '', chatListBg: '', font: '', roleCode: 0 },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: browserState === undefined ? {} : { browser: browserState },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
}

function makeCtx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'browser',
    attrs: {},
    chatId: 'chat-1',
    floor: 3,
    messageHash: 'message-hash',
    blockHash: 'browser-block-1',
    timestamp: 1766500000000,
    ...overrides,
  };
}

const readState = (state: CardState): BrowserState => (state.modules as Record<string, BrowserState>).browser!;
const idsOf = (items: BrowserResultRecord[]): string[] => items.map(item => item.id);

describe('browser · normalize / 搜索夹具 / 本地搜索', () => {
  it('运行时不再内置演示索引 / 快速入口：初始 state 为空，搜索不返回任何演示结果', () => {
    expect(DEMO_BROWSER_RESULTS).toEqual([]);
    expect(BROWSER_QUICK_LINKS).toEqual([]);
    const state = createInitialBrowserState(1000);
    expect(state.results).toEqual([]);
    expect(getAllBrowserResults(state)).toEqual([]);
    const results = localSearchBrowser(state, '海临二中 秋日祭');
    expect(results).toEqual([]);
  });

  it('显式浏览器夹具（state.results）可被不同关键词命中；「海临二中 秋日祭」正好命中 3 条', () => {
    expect(DEMO_BROWSER_FIXTURE).toHaveLength(7);
    expect(DEMO_BROWSER_FIXTURE.every(item => item.origin === 'ai' && item.content.length > 20 && item.url.startsWith('https://'))).toBe(true);
    const state = createDemoBrowserState(1000);
    const results = localSearchBrowser(state, '海临二中 秋日祭');
    expect(results).toHaveLength(3);
    expect(idsOf(results)).toEqual(['browser-fixture-1', 'browser-fixture-2', 'browser-fixture-3']);
    expect(results[0]?.title).toContain('秋日祭活动指南');
    expect(results[1]?.title).toContain('后门猫咖');
    expect(results[2]?.title).toContain('天气');
  });

  it('显式夹具可被不同关键词命中；无结果返回空数组；空搜索返回空', () => {
    const state = createDemoBrowserState(1000);
    expect(idsOf(localSearchBrowser(state, '图书馆 新书'))).toEqual(['browser-fixture-5']);
    expect(idsOf(localSearchBrowser(state, '后门猫咖'))).toEqual(['browser-fixture-2']);
    expect(idsOf(localSearchBrowser(state, '天气'))).toEqual(['browser-fixture-3']);
    expect(idsOf(localSearchBrowser(state, '羽毛球'))).toEqual(['browser-fixture-6']);
    expect(idsOf(localSearchBrowser(state, '二手 市集'))).toEqual(['browser-fixture-4']);
    expect(idsOf(localSearchBrowser(state, '社团 招新'))).toEqual(['browser-fixture-7']);
    expect(localSearchBrowser(state, '量子物理与弦论')).toEqual([]);
    expect(localSearchBrowser(state, '   ')).toEqual([]);
    // 多词查询需要全部词元命中（AND），避免只命中一个泛词就给出一堆无关结果
    expect(localSearchBrowser(state, '海临二中 量子物理')).toEqual([]);
  });

  it('normalize 坏数据兜底：非对象 / 坏 schema → 空初始；坏结果被跳过、字符串结果可容错；外链图片不落成 img', () => {
    expect(normalizeBrowserState('坏数据').results).toEqual([]);
    expect(normalizeBrowserState({ schemaVersion: 9, results: [] }).results).toEqual([]);
    expect(normalizeBrowserState({ schemaVersion: 1, results: 'nope' }).results).toEqual([]);
    const empty = normalizeBrowserState({ schemaVersion: 1, results: [], searches: [], bookmarks: [] });
    expect(empty).toMatchObject({ results: [], searches: [], bookmarks: [], appliedHashes: [] });

    expect(normalizeBrowserResult(null)).toBeNull();
    expect(normalizeBrowserResult({})).toBeNull();
    expect(normalizeBrowserResult(42)).toBeNull();
    const fromString = normalizeBrowserResult('只有一段标题文本');
    expect(fromString?.title).toBe('只有一段标题文本');
    expect(fromString?.preview).toBe('只有一段标题文本');

    const mixed = normalizeBrowserState({ schemaVersion: 1, results: [null, 1, '坏项', { title: '仅标题' }, { url: 'https://a.test/x', preview: '只有预览' }] });
    expect(mixed.results.length).toBe(3);
    const urlOnly = mixed.results.find(item => item.url === 'https://a.test/x')!;
    expect(urlOnly).toMatchObject({ title: 'https://a.test/x', preview: '只有预览', origin: 'ai', source: 'a.test' });
    expect(urlOnly.id).toMatch(/^web-/);
    expect(mixed.results.find(item => item.title === '仅标题')?.source).toBe('本地页面');

    // 新字段 author/publishedAt/imageAlt/source；外链图片 URL 不进入 imageAlt
    const rich = normalizeBrowserResult({
      title: '有作者和时间的页面',
      url: 'https://school.example.test/page',
      source: '海临二中官网',
      author: '学生会',
      publishedAt: '2026-12-22',
      preview: '摘要',
      content: '## 小标题\n正文',
      image: 'https://evil.example.test/a.png',
      imageAlt: '操场示意图',
    });
    expect(rich).toMatchObject({ author: '学生会', publishedAt: '2026-12-22', imageAlt: '操场示意图', source: '海临二中官网' });
    expect(normalizeBrowserResult({ title: 'x', image: 'https://evil.example.test/a.png' })?.imageAlt).toBe('');
    expect(normalizeBrowserResult({ title: 'x', content: '只有正文' })?.preview).toBe('只有正文');
  });

  it('同 query 的已保存搜索结果顺序优先，之后才追加其它匹配；AI 与夹具结果都在 state.results 内', () => {
    const base = createDemoBrowserState(1000);
    const aiResult = normalizeBrowserResult(
      { title: '海临二中 秋日祭 隐藏彩蛋地图', url: 'https://ai.example.test/easter-egg', preview: 'AI 追加的彩蛋', content: '## 彩蛋\n- 图书馆门口', source: 'AI 校园报' },
      { origin: 'ai', query: '海临二中 秋日祭', savedAt: 2000, now: 2000 },
    )!;
    const state: BrowserState = { ...base, results: [aiResult, ...base.results] };
    // 未保存搜索：AI 结果与夹具结果一起命中
    const result = localSearchBrowser(state, '海临二中 秋日祭');
    expect(result.map(item => item.id)).toContain(aiResult.id);
    expect(result.every(item => item.origin === 'ai')).toBe(true);
    expect(result.length).toBe(4);
    // 保存搜索且顺序是 [fixture-3, ai]：已保存顺序优先
    const saved = recordBrowserSearch(state, '海临二中 秋日祭', ['browser-fixture-3', aiResult.id], 'ai', 3000);
    expect(idsOf(localSearchBrowser(saved, '海临二中 秋日祭')).slice(0, 2)).toEqual(['browser-fixture-3', aiResult.id]);
    // 后续匹配（fixture-1/2）追加在后
    expect(idsOf(localSearchBrowser(saved, '海临二中 秋日祭')).slice(2).sort()).toEqual(['browser-fixture-1', 'browser-fixture-2']);
  });
});

describe('browser · 搜索历史 / 地址 / UI 状态机', () => {
  it('applyLocalSearch：记录历史并持久化 resultIds；相同 query 去重置顶；无结果也记 query；最多 20 条', () => {
    let state = createDemoBrowserState(1000);
    const first = applyLocalSearch(state, '海临二中 秋日祭', 1111);
    expect(first.results).toHaveLength(3);
    expect(first.search).toMatchObject({ query: '海临二中 秋日祭', normalizedQuery: '海临二中 秋日祭', source: 'local', at: 1111 });
    expect(first.search?.resultIds).toEqual(['browser-fixture-1', 'browser-fixture-2', 'browser-fixture-3']);
    expect(first.state.searches).toHaveLength(1);
    state = first.state;

    const second = applyLocalSearch(state, '后门猫咖', 2222);
    expect(second.state.searches.map(item => item.query)).toEqual(['后门猫咖', '海临二中 秋日祭']);
    state = second.state;

    // 同 query（带多余大小写/空格）去重置顶，不新增
    const again = applyLocalSearch(state, '  海临二中   秋日祭 ', 3333);
    expect(again.state.searches).toHaveLength(2);
    expect(again.state.searches[0]?.normalizedQuery).toBe('海临二中 秋日祭');
    expect(again.state.searches[0]?.at).toBe(3333);
    state = again.state;

    const none = applyLocalSearch(state, '量子物理', 4444);
    expect(none.results).toEqual([]);
    expect(none.search).toMatchObject({ query: '量子物理', resultIds: [], source: 'local' });
    expect(none.state.searches[0]?.query).toBe('量子物理');
    state = none.state;

    for (let i = 0; i < 25; i += 1) {
      state = applyLocalSearch(state, `测试查询 ${i}`, 5000 + i).state;
    }
    expect(state.searches.length).toBe(BROWSER_HISTORY_LIMIT);
    expect(state.searches[0]?.query).toBe('测试查询 24');
    expect(state.searches[BROWSER_HISTORY_LIMIT - 1]?.query).toBe('测试查询 5');
    // 空 query 不改 state
    expect(applyLocalSearch(state, '   ', 9999).state).toBe(state);
    expect(selectRecentSearches(state, 5).map(item => item.query)).toEqual(['测试查询 24', '测试查询 23', '测试查询 22', '测试查询 21', '测试查询 20']);
  });

  it('地址栏 / 标签标题 / 返回行为：首页、结果、详情、收藏、新标签页、关闭', () => {
    const home = createBrowserUiState();
    expect(home.current.page).toBe('home');
    expect(getBrowserAddress(home)).toBe('search://homepage');
    expect(getBrowserTabTitle(home)).toBe('搜索');

    const results = browserShowResults(home, '海临二中 秋日祭');
    expect(results.activeTab).toBe('current');
    expect(results.current).toMatchObject({ page: 'results', query: '海临二中 秋日祭', result: null });
    expect(getBrowserAddress(results)).toBe('search://results?q=海临二中 秋日祭');
    expect(getBrowserTabTitle(results)).toBe('海临二中 秋日祭 - 搜索结果');

    const demo = DEMO_BROWSER_FIXTURE[0]!;
    const detail = browserOpenResult(results, demo);
    expect(detail.current).toMatchObject({ page: 'detail', query: '海临二中 秋日祭', result: demo, returnPage: 'results' });
    expect(getBrowserAddress(detail)).toBe(demo.url);
    expect(getBrowserTabTitle(detail)).toBe(demo.title);

    // 相关结果跳转：保留来源与 query，返回仍回结果页
    const related = DEMO_BROWSER_FIXTURE[1]!;
    const switched = browserOpenRelatedResult(detail, related);
    expect(switched.current).toMatchObject({ page: 'detail', result: related, query: '海临二中 秋日祭', returnPage: 'results' });
    const back = browserBackFromDetail(switched);
    expect(back.current).toMatchObject({ page: 'results', query: '海临二中 秋日祭', result: null });
    expect(getBrowserAddress(back)).toBe('search://results?q=海临二中 秋日祭');
    expect(browserBackToResults(switched).current.page).toBe('results');
    // 非详情时「结果」按钮不变状态（不会凭空跳页）
    expect(browserBackToResults(results)).toBe(results);

    // 收藏页 → 打开收藏 → 返回收藏
    const bookmarks = browserOpenBookmarks(back);
    expect(bookmarks.current).toMatchObject({ page: 'bookmarks', query: '' });
    expect(getBrowserAddress(bookmarks)).toBe('search://bookmarks');
    expect(getBrowserTabTitle(bookmarks)).toBe('收藏');
    const bookmarkDetail = browserOpenResult(bookmarks, demo);
    expect(bookmarkDetail.current.returnPage).toBe('bookmarks');
    expect(browserBackFromDetail(bookmarkDetail).current.page).toBe('bookmarks');

    // 新标签页：可打开、切回原标签、再切回新标签、关闭；当前页状态保留
    const opened = browserOpenNewTab(detail);
    expect(opened).toMatchObject({ activeTab: 'new', newTabOpen: true });
    expect(getBrowserAddress(opened)).toBe('search://newtab');
    // 当前标签标题仍是之前页面的
    expect(getBrowserTabTitle(opened)).toBe(demo.title);
    const toCurrent = browserSwitchToCurrentTab(opened);
    expect(toCurrent).toMatchObject({ activeTab: 'current', newTabOpen: true });
    expect(toCurrent.current).toMatchObject({ page: 'detail', result: demo });
    expect(getBrowserAddress(toCurrent)).toBe(demo.url);
    const toNewAgain = browserOpenNewTab(toCurrent);
    expect(toNewAgain.activeTab).toBe('new');
    const closedTab = browserCloseNewTab(toNewAgain);
    expect(closedTab).toMatchObject({ activeTab: 'current', newTabOpen: false });
    expect(closedTab.current.page).toBe('detail');
    expect(getBrowserAddress(closedTab)).toBe(demo.url);

    // 首页 / 底栏关闭：回首页并关闭新标签页
    const fromNew = browserOpenNewTab(results);
    const homeAgain = browserGoHome(fromNew);
    expect(homeAgain).toMatchObject({ activeTab: 'current', newTabOpen: false });
    expect(homeAgain.current).toMatchObject({ page: 'home', query: '', result: null });
    expect(getBrowserAddress(homeAgain)).toBe('search://homepage');
  });
});

describe('browser · 收藏夹', () => {
  it('收藏 / 取消收藏 / 去重 / 快照保留；清空历史不影响收藏；按 URL 或对象移除', () => {
    let state = createDemoBrowserState(1000);
    const a = DEMO_BROWSER_FIXTURE[0]!;
    const b = DEMO_BROWSER_FIXTURE[1]!;
    expect(isBrowserBookmarked(state, a)).toBe(false);

    state = toggleBrowserBookmark(state, a, 2000);
    expect(state.bookmarks).toHaveLength(1);
    expect(state.bookmarks[0]).toMatchObject({ id: a.id, title: a.title, url: a.url, origin: 'ai', savedAt: 2000 });
    expect(isBrowserBookmarked(state, a)).toBe(true);
    expect(findBrowserBookmark(state, a.url)?.title).toBe(a.title);
    // 同 URL 重复添加只留一条；新收藏置顶
    state = toggleBrowserBookmark(state, { ...b }, 3000);
    expect(state.bookmarks.map(item => item.id)).toEqual([b.id, a.id]);
    // toggle 已收藏 = 取消收藏（同 URL 标题不同也算同一收藏）
    const addedAgain = toggleBrowserBookmark(state, { ...b, title: '改标题快照' }, 3500);
    expect(addedAgain.bookmarks.map(item => item.id)).toEqual([a.id]);
    expect(isBrowserBookmarked(addedAgain, b)).toBe(false);
    state = toggleBrowserBookmark(addedAgain, b, 4000);
    expect(state.bookmarks.map(item => item.id)).toEqual([b.id, a.id]);

    // 归一化 / 重载后收藏快照的来源标记仍保留
    expect(normalizeBrowserState(state, 4500).bookmarks.find(item => item.id === a.id)?.origin).toBe('ai');

    // 清空 / 搜索历史不影响收藏
    const clearedHistory = clearBrowserHistory({ ...state, searches: [{ id: 's', query: '秋日祭', normalizedQuery: '秋日祭', resultIds: [], at: 1, date: '', time: '', source: 'local' }] }, 5000);
    expect(clearedHistory.searches).toEqual([]);
    expect(clearedHistory.bookmarks.map(item => item.id)).toEqual([b.id, a.id]);

    // 取消收藏（对象 / URL / 标题兜底）
    const removed = removeBrowserBookmark(state, a, 6000);
    expect(removed.bookmarks.map(item => item.id)).toEqual([b.id]);
    expect(removeBrowserBookmark(removed, 'https://not-exist.test/', 6500)).toBe(removed);
    const removedByUrl = removeBrowserBookmark(removed, b.url.toUpperCase(), 7000);
    expect(removedByUrl.bookmarks).toEqual([]);
    expect(clearBrowserBookmarks(removedByUrl, 8000)).toBe(removedByUrl);
    const cleared = clearBrowserBookmarks(state, 8000);
    expect(cleared.bookmarks).toEqual([]);
    expect(cleared.updatedAt).toBe(8000);
    // 原 state 未被修改（纯函数）
    expect(state.bookmarks).toHaveLength(2);
  });

  it('相关结果：排除当前页、无重复、同 query 结果优先，最多 limit 条', () => {
    let state = createDemoBrowserState(1000);
    state = applyLocalSearch(state, '海临二中 秋日祭', 2000).state;
    const current = DEMO_BROWSER_FIXTURE[0]!;
    const related = getRelatedBrowserResults(state, current, '海临二中 秋日祭', 3);
    expect(related).toHaveLength(3);
    expect(related.map(item => item.id)).not.toContain(current.id);
    expect(new Set(related.map(item => item.id)).size).toBe(3);
    expect(related.slice(0, 2).map(item => item.id)).toEqual(['browser-fixture-2', 'browser-fixture-3']);
    expect(getRelatedBrowserResults(state, current, '海临二中 秋日祭', 1)).toHaveLength(1);
    // 无 query 时也能给出「更多结果」
    expect(getRelatedBrowserResults(state, current, '', 2)).toHaveLength(2);
  });
});

describe('browser · 正文安全解析', () => {
  it('parseBrowserContent：标题 / 段落 / 列表 / 引用；去掉粗体标记；HTML/脚本只作为文本块，不产出 HTML', () => {
    const content = [
      '## 秋日祭活动指南',
      '',
      '本周五**放学后**开始。',
      '',
      '- 17:30 各班布置摊位',
      '- 18:30 体育馆音乐会',
      '',
      '> 雨天顺延',
      '',
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(2)>',
    ].join('\n');
    const blocks = parseBrowserContent(content);
    expect(blocks).toEqual([
      { type: 'heading', text: '秋日祭活动指南', level: 2 },
      { type: 'paragraph', text: '本周五放学后开始。' },
      { type: 'list', text: '17:30 各班布置摊位\n18:30 体育馆音乐会' },
      { type: 'quote', text: '雨天顺延' },
      { type: 'paragraph', text: '<script>alert(1)</script>\n<img src=x onerror=alert(2)>' },
    ]);
    expect(blocks.some(block => 'html' in block)).toBe(false);
    expect(parseBrowserContent('')).toEqual([]);
    expect(parseBrowserContent('# 一级\n### 三级\n普通')).toEqual([
      { type: 'heading', text: '一级', level: 1 },
      { type: 'heading', text: '三级', level: 3 },
      { type: 'paragraph', text: '普通' },
    ]);
  });
});

describe('browser · ingest', () => {
  it('新/旧结构 query+results 落 state：字段映射、搜索历史 source=ai、AI 结果优先命中同 query', () => {
    const state = makeCard(createInitialBrowserState(1));
    const data: Record<string, unknown> = {
      date: '2026年12月23日',
      time: '21:00',
      query: '海临二中 秋日祭',
      results: [
        {
          title: 'AI 秋日祭彩蛋地图',
          url: 'https://ai.example.test/egg',
          source: 'AI 校园报',
          author: '匿名同学',
          publishedAt: '2026-12-23',
          preview: 'AI 追加的隐藏彩蛋。',
          content: '## 彩蛋\n\n- 图书馆门口有明信片\n- 操场东侧有灯谜',
          imageAlt: '彩蛋地图示意图',
        },
        {
          title: '秋日祭临时摊位调整',
          url: 'https://ai.example.test/stalls',
          preview: '摊位顺延通知。',
          content: '## 摊位调整\n\n因下雨，部分摊位移至体育馆连廊。',
        },
      ],
    };
    expect(ingestBrowserContent(state, data, makeCtx({ blockHash: 'bh-1' }))).toBe(true);
    const next = readState(state);
    expect(next.results).toHaveLength(2);
    const egg = next.results.find(item => item.url === 'https://ai.example.test/egg')!;
    expect(egg).toMatchObject({
      title: 'AI 秋日祭彩蛋地图',
      source: 'AI 校园报',
      author: '匿名同学',
      publishedAt: '2026-12-23',
      preview: 'AI 追加的隐藏彩蛋。',
      imageAlt: '彩蛋地图示意图',
      query: '海临二中 秋日祭',
      origin: 'ai',
    });
    expect(egg.id).toMatch(/^web-/);
    expect(next.searches).toHaveLength(1);
    expect(next.searches[0]).toMatchObject({ query: '海临二中 秋日祭', normalizedQuery: '海临二中 秋日祭', source: 'ai', date: '2026年12月23日', time: '21:00' });
    expect(next.searches[0]?.resultIds).toEqual(next.results.map(item => item.id));
    expect(next.appliedHashes).toContain('bh-1');

    // 同 query 本地搜索：只命中 state.results 里已保存的两条 AI 结果（不再有内置演示索引补位）
    const hit = localSearchBrowser(next, '海临二中 秋日祭');
    expect(hit.map(item => item.origin)).toEqual(['ai', 'ai']);
    expect(hit.map(item => item.id)).toEqual(next.results.map(item => item.id));
    // 历史记录命中 query 时可取到同一批结果
    const applied = applyLocalSearch(next, '海临二中 秋日祭', 5000);
    expect(applied.results.map(item => item.id)).toEqual(hit.map(item => item.id));
    expect(applied.state.searches).toHaveLength(1); // 同一 query 去重置顶，不新增
    expect(applied.state.searches[0]?.at).toBe(5000);
  });

  it('幂等 / 合并：同 blockHash 重复不重复；同 URL 新块更新不重复；同 query 追加新结果并置顶；坏块不抛错', () => {
    const state = makeCard(createInitialBrowserState(1));
    const ctx1 = makeCtx({ blockHash: 'bh-a' });
    const page1 = { title: '第一页', url: 'https://ai.example.test/1', preview: '预览一', content: '正文一' };
    ingestBrowserContent(state, { query: '测试查询', results: [page1] }, ctx1);
    expect(readState(state).results).toHaveLength(1);
    const firstId = readState(state).results[0]!.id;

    // 同 hash 重复 → 完全幂等
    ingestBrowserContent(state, { query: '测试查询', results: [page1] }, ctx1);
    expect(readState(state).results).toHaveLength(1);
    expect(readState(state).searches).toHaveLength(1);
    expect(readState(state).appliedHashes.filter(item => item === 'bh-a')).toHaveLength(1);

    // 同 URL 新块（新 hash）内容更新：原地更新、保持 id 与搜索历史数量
    ingestBrowserContent(state, { query: '测试查询', results: [{ ...page1, title: '第一页（更新）', content: '正文一更新', author: '编辑' }] }, makeCtx({ blockHash: 'bh-b' }));
    expect(readState(state).results).toHaveLength(1);
    expect(readState(state).results[0]).toMatchObject({ id: firstId, title: '第一页（更新）', content: '正文一更新', author: '编辑' });
    expect(readState(state).searches).toHaveLength(1);
    expect(readState(state).searches[0]?.resultIds).toEqual([firstId]);

    // 同 query 新结果追加并置顶：原结果保留，不移除
    ingestBrowserContent(state, { query: '测试查询', results: [{ title: '第二页', url: 'https://ai.example.test/2', preview: '预览二', content: '正文二' }] }, makeCtx({ blockHash: 'bh-c' }));
    expect(readState(state).results).toHaveLength(2);
    const secondId = readState(state).results.find(item => item.title === '第二页')!.id;
    expect(readState(state).searches).toHaveLength(1);
    expect(readState(state).searches[0]?.resultIds).toEqual([secondId, firstId]);
    expect(readState(state).appliedHashes).toEqual(expect.arrayContaining(['bh-a', 'bh-b', 'bh-c']));
    expect(localSearchBrowser(readState(state), '测试查询').map(item => item.id)).toEqual([secondId, firstId]);

    // 空结果块仍消费并记录空搜索；不污染旧结果
    ingestBrowserContent(state, { query: '空搜索', results: [] }, makeCtx({ blockHash: 'bh-empty' }));
    expect(readState(state).results).toHaveLength(2);
    expect(readState(state).searches[0]).toMatchObject({ query: '空搜索', resultIds: [] });

    // 坏块不抛错、不计入已处理 hash（或至少不破坏旧数据）
    let threw = false;
    try {
      ingestBrowserContent(state, { query: '坏数据', results: 'not-an-array' }, makeCtx({ blockHash: 'bh-bad' }));
      ingestBrowserContent(state, { browser: { results: [null, 1, { title: '嵌套结果', url: 'https://ai.example.test/nested', content: '嵌套正文' }] } }, makeCtx({ blockHash: 'bh-nested' }));
    } catch {
      threw = true;
    }
    expect(threw).toBe(false);
    expect(readState(state).results).toHaveLength(3);
    expect(readState(state).results.some(item => item.url === 'https://ai.example.test/nested')).toBe(true);
  });

  it('别名字段 / browser_result 单页 / 包装 / 错类型不消费', () => {
    const state = makeCard(createInitialBrowserState(1));
    // browser_result 单页，无 query
    expect(ingestBrowserContent(state, {
      title: '单页 AI 结果',
      link: 'https://ai.example.test/single',
      description: '单页摘要',
      body: '## 单页正文\n\n内容',
      byline: '匿名作者',
      publishTime: '2026-12-23',
    }, makeCtx({ type: 'browser_result', blockHash: 'bh-single' }))).toBe(true);
    let next = readState(state);
    expect(next.results).toHaveLength(1);
    expect(next.results[0]).toMatchObject({
      title: '单页 AI 结果',
      url: 'https://ai.example.test/single',
      preview: '单页摘要',
      author: '匿名作者',
      publishedAt: '2026-12-23',
      content: '## 单页正文\n\n内容',
    });
    expect(next.searches).toEqual([]); // 无 query 不写搜索历史

    // 别名 browserresult / 包装 {browser:{query,results}} / 字符串 page 项
    expect(ingestBrowserContent(state, {
      browser: {
        keyword: '猫咖',
        results: [
          { title: 'AI 猫咖笔记', url: 'https://ai.example.test/cafe' },
          '只有标题的字符串结果',
        ],
      },
    }, makeCtx({ type: 'browserresult', blockHash: 'bh-alias' }))).toBe(true);
    next = readState(state);
    expect(next.results).toHaveLength(3);
    expect(next.searches).toHaveLength(1);
    expect(next.searches[0]).toMatchObject({ query: '猫咖', source: 'ai' });
    expect(next.results.find(item => item.title === 'AI 猫咖笔记')).toMatchObject({ query: '猫咖', origin: 'ai' });

    // 不负责的类型返回 false，不改 state
    const snapshot = JSON.stringify(next);
    expect(ingestBrowserContent(state, { query: '别的模块', results: [] }, makeCtx({ type: 'email', blockHash: 'bh-x' }))).toBe(false);
    expect(ingestBrowserContent(state, { query: '别的模块', results: [] }, makeCtx({ type: 'forum', blockHash: 'bh-y' }))).toBe(false);
    expect(JSON.stringify(readState(state))).toBe(snapshot);
  });

  it('整链路：<phone_browser> JSON 经 capture 解析 → browser state，同 query 本地搜索命中 AI 结果', () => {
    phoneStore.state = makeCard(createInitialBrowserState(1));
    phoneStore.ready = true;
    phoneStore.activeModule = 'browser';
    const payload = {
      query: '海临二中 秋日祭',
      results: [
        {
          title: 'AI 秋日祭彩蛋',
          url: 'https://ai.example.test/capture',
          source: 'AI 校园报',
          preview: 'capture 预览',
          content: '## 彩蛋\n\n- 图书馆门口有明信片',
        },
      ],
    };
    const text = `剧情正文。\n\n<phone_browser>${JSON.stringify(payload)}</phone_browser>`;
    const first = ingestPhoneAppContentFromText(text, { chatId: 'chat-b', floor: 2 });
    expect(first.applied).toBe(1);
    expect(first.appliedTypes).toContain('browser');
    let draft = (phoneStore.state!.modules as Record<string, BrowserState>).browser!;
    expect(draft.results).toHaveLength(1);
    expect(draft.results[0]).toMatchObject({ title: 'AI 秋日祭彩蛋', origin: 'ai', source: 'AI 校园报' });
    expect(draft.searches[0]).toMatchObject({ query: '海临二中 秋日祭', source: 'ai' });
    const hit = localSearchBrowser(draft, '海临二中 秋日祭');
    expect(hit[0]?.origin).toBe('ai');
    expect(hit[0]?.title).toBe('AI 秋日祭彩蛋');
    expect(hit).toHaveLength(1);

    // 同 chat 同楼层重复回扫 → capture 指纹跳过，不重复合并
    const again = ingestPhoneAppContentFromText(text, { chatId: 'chat-b', floor: 2 });
    expect(again.applied).toBe(0);
    expect(again.skipped).toBe(1);
    draft = (phoneStore.state!.modules as Record<string, BrowserState>).browser!;
    expect(draft.results).toHaveLength(1);
    expect(draft.searches).toHaveLength(1);
    expect((phoneStore.state!.modules as Record<string, unknown>)['app-content']).toBeTruthy();
  });
});

let mountApp: App | null = null;
let mountEl: HTMLElement | null = null;

function mountBrowser(browserState: unknown): HTMLElement {
  phoneStore.state = makeCard(browserState);
  phoneStore.activeModule = 'browser';
  phoneStore.ready = true;
  mountEl = document.createElement('div');
  document.body.appendChild(mountEl);
  mountApp = createApp(BrowserView);
  mountApp.mount(mountEl);
  return mountEl;
}

function setValue(input: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function click(selector: string): void {
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) throw new Error(`找不到元素 ${selector}`);
  el.click();
}

function textOf(selector: string): string {
  const el = document.querySelector(selector);
  return el?.textContent?.trim() ?? '';
}

afterEach(() => {
  if (mountApp) {
    mountApp.unmount();
    mountApp = null;
  }
  if (mountEl) {
    mountEl.remove();
    mountEl = null;
  }
  document.body.innerHTML = '';
  phoneStore.state = null;
  phoneStore.activeModule = null;
  phoneStore.ready = false;
  phoneStore.character = null;
});

describe('browser · View 组件（首页搜索 → 结果 → 详情 → 收藏 → 关闭）', () => {
  it('底栏三项 首页/收藏/关闭 全部真实可用；搜索、详情、收藏、收藏夹清空二次确认、返回与关闭', async () => {
    const el = mountBrowser(createDemoBrowserState(1000));
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://homepage');
    expect(el.querySelector('[data-sp-test="browser-home-input"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-tab-home"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-tab-bookmarks"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-tab-close"]')).not.toBeNull();
    // 不再渲染内置演示快速入口区块
    expect(el.querySelector('[data-sp-test="browser-quick-0"]')).toBeNull();
    expect(el.querySelector('.br-quick-chips')).toBeNull();

    // 空输入 → 友好错误，不切页
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-home-error"]')?.textContent).toContain('请输入搜索内容');
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();

    // 输入「海临二中 秋日祭」→ 结果页 3 条；地址栏切换；历史持久化
    setValue(el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement, '海临二中 秋日祭');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-home-error"]')).toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://results?q=海临二中 秋日祭');
    expect(textOf('[data-sp-test="browser-results-count"]')).toContain('找到 3 个结果');
    expect(el.querySelector('[data-sp-test="browser-result-0"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test^="browser-result-"]').length).toBe(3);
    expect(textOf('[data-sp-test="browser-result-0"]')).toContain('海临二中 2026 秋日祭活动指南');
    const stored = (phoneStore.state?.modules as Record<string, BrowserState>)?.browser;
    expect(stored?.searches[0]).toMatchObject({ query: '海临二中 秋日祭', source: 'local' });
    expect(stored?.searches[0]?.resultIds).toEqual(['browser-fixture-1', 'browser-fixture-2', 'browser-fixture-3']);

    // 打开第一条结果 → 详情；地址栏 = 结果 URL；标题/正文/配图占位/相关结果
    click('[data-sp-test="browser-result-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-detail"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-detail-title"]')).toBe('海临二中 2026 秋日祭活动指南');
    expect(textOf('[data-sp-test="browser-address"]')).toBe('https://school.example.test/autumn-festival');
    expect(el.querySelector('[data-sp-test="browser-detail-body"]')?.textContent).toContain('17:30 各班布置摊位');
    expect(el.querySelector('[data-sp-test="browser-image-placeholder"]')?.textContent).toContain('操场灯会与社团摊位示意图');
    expect(el.querySelector('[data-sp-test="browser-related-0"]')).not.toBeNull();

    // 收藏 → aria-pressed / 持久化；再点取消
    click('[data-sp-test="browser-bookmark-toggle"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-bookmark-toggle"]')?.getAttribute('aria-pressed')).toBe('true');
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.bookmarks.map(item => item.id)).toEqual(['browser-fixture-1']);
    click('[data-sp-test="browser-bookmark-toggle"]');
    await nextTick();
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.bookmarks).toEqual([]);
    click('[data-sp-test="browser-bookmark-toggle"]');
    await nextTick();
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.bookmarks).toHaveLength(1);

    // 相关结果可点 → 切换详情；返回搜索结果仍保留 query 与 3 条
    click('[data-sp-test="browser-related-0"]');
    await nextTick();
    expect(textOf('[data-sp-test="browser-detail-title"]')).toBe('后门猫咖探店：三花猫的营业时间');
    click('[data-sp-test="browser-back"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-results-query"]')).toBe('海临二中 秋日祭');
    expect(el.querySelectorAll('[data-sp-test^="browser-result-"]').length).toBe(3);

    // 底栏收藏 → 收藏夹显示 1 条；打开 → 返回收藏；清空二次确认
    click('[data-sp-test="browser-tab-bookmarks"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-bookmarks"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://bookmarks');
    expect(el.querySelector('[data-sp-test="browser-bookmark-0"]')).not.toBeNull();
    click('[data-sp-test="browser-bookmark-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-detail"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-back"]')?.textContent).toContain('返回收藏');
    click('[data-sp-test="browser-back"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-bookmarks"]')).not.toBeNull();

    click('[data-sp-test="browser-bookmarks-clear"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-bookmarks-clear-confirm"]')).not.toBeNull();
    click('[data-sp-test="browser-bookmarks-clear-cancel"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-bookmarks-clear-confirm"]')).toBeNull();
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.bookmarks).toHaveLength(1);
    click('[data-sp-test="browser-bookmarks-clear"]');
    await nextTick();
    click('[data-sp-test="browser-bookmarks-clear-confirm-btn"]');
    await nextTick();
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.bookmarks).toEqual([]);
    expect(el.querySelector('[data-sp-test="browser-bookmarks-empty"]')).not.toBeNull();

    // 首页：历史建议出现，可清空历史
    click('[data-sp-test="browser-tab-home"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://homepage');
    expect(el.querySelector('[data-sp-test="browser-history-0"]')?.textContent).toContain('海临二中 秋日祭');
    click('[data-sp-test="browser-history-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    click('[data-sp-test="browser-tab-home"]');
    await nextTick();
    click('[data-sp-test="browser-history-clear"]');
    await nextTick();
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.searches).toEqual([]);
    expect(el.querySelector('[data-sp-test="browser-history-empty"]')).not.toBeNull();

    // 关闭：返回手机首页（旧浏览器「关闭」真实语义）
    expect(phoneStore.activeModule).toBe('browser');
    click('[data-sp-test="browser-tab-close"]');
    await nextTick();
    expect(phoneStore.activeModule).toBeNull();
  });

  it('新标签页：打开/切换/关闭 + 搜索框（无演示快速入口）；无结果友好；收藏按钮可打开收藏页', async () => {
    const el = mountBrowser(createDemoBrowserState(1000));
    await nextTick();

    // 打开新标签页：地址切换；搜索框、历史空态（演示快速入口已移除）
    click('[data-sp-test="browser-tab-new"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-newtab"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://newtab');
    expect(el.querySelector('[data-sp-test="browser-newtab-input"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-newtab-quick-0"]')).toBeNull();
    expect(el.querySelector('.br-quick-grid')).toBeNull();
    expect(el.querySelector('[data-sp-test="browser-newtab-history-empty"]')).not.toBeNull();

    // 空输入提示
    click('[data-sp-test="browser-newtab-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-newtab-error"]')?.textContent).toContain('请输入搜索内容');

    // 在新标签页搜索框输入「海临二中 秋日祭」→ 结果页（自动切回原标签并关闭新标签页）
    setValue(el.querySelector('[data-sp-test="browser-newtab-input"]') as HTMLInputElement, '海临二中 秋日祭');
    click('[data-sp-test="browser-newtab-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-results-count"]')).toContain('找到 3 个结果');
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://results?q=海临二中 秋日祭');

    // 再开新标签页 → 显示历史；关闭新标签页回原结果页
    click('[data-sp-test="browser-tab-new"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-newtab-history-0"]')?.textContent).toContain('海临二中 秋日祭');
    click('[data-sp-test="browser-newtab-close"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-newtab"]')).toBeNull();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-address"]')).toBe('search://results?q=海临二中 秋日祭');

    // 无结果：回首页搜一个不存在的词 → 空态 + 历史记录；「修改搜索词」回首页
    click('[data-sp-test="browser-tab-home"]');
    await nextTick();
    setValue(el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement, '量子物理与弦论');
    click('[data-sp-test="browser-search-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-empty"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="browser-empty"]')?.textContent).toContain('量子物理与弦论');
    expect(el.querySelector('[data-sp-test="browser-empty-quick-0"]')).toBeNull();
    expect(textOf('[data-sp-test="browser-results-count"]')).toContain('找到 0 个结果');
    expect((phoneStore.state?.modules as Record<string, BrowserState>)?.browser?.searches[0]).toMatchObject({ query: '量子物理与弦论', resultIds: [] });
    click('[data-sp-test="browser-empty-edit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();
    expect((el.querySelector('[data-sp-test="browser-home-input"]') as HTMLInputElement).value).toBe('量子物理与弦论');

    // 首页「新标签页」入口也可用；新标签页里的搜索框直接搜索
    click('[data-sp-test="browser-newtab-open"]');
    await nextTick();
    setValue(el.querySelector('[data-sp-test="browser-newtab-input"]') as HTMLInputElement, '图书馆 新书');
    click('[data-sp-test="browser-newtab-submit"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-results"]')).not.toBeNull();
    expect(textOf('[data-sp-test="browser-result-0"]')).toContain('图书馆新书角上架');

    // 底栏「收藏」空态 → 去搜索回首页
    click('[data-sp-test="browser-tab-bookmarks"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-bookmarks-empty"]')).not.toBeNull();
    click('[data-sp-test="browser-bookmarks-gohome"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="browser-page-home"]')).not.toBeNull();
  });
});
