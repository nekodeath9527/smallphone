import { describe, expect, it } from 'vitest';
import { parseLegacyPhoneModuleBlocks } from '../src/core/app-content';
import {
  APP_CARD_PREFS_KEY,
  buildAppCard,
  buildAppCards,
  countCardsByType,
  isCardOpen,
  readCardPrefs,
  writeCardPref,
} from '../src/modules/message-manager/card-view';
import { collectRecentAssistantTexts } from '../src/modules/message-manager/view-model';

/**
 * 正文卡片（旧版 `ab-card` 折叠卡）+ 最近楼层取块。
 */

function block(type: string, body: string, attrs = '') {
  const text = `<phone_module type="${type}"${attrs}>${body}</phone_module>`;
  const parsed = parseLegacyPhoneModuleBlocks(text);
  expect(parsed).toHaveLength(1);
  return parsed[0]!;
}

describe('正文卡片 · 标题与副标题', () => {
  it('标题与旧版 kinds 表一致', () => {
    expect(buildAppCard(block('forum', '{"nearby":[]}')).title).toBe('论坛');
    expect(buildAppCard(block('forumPost', '{"title":"x"}')).title).toBe('帖子详情');
    expect(buildAppCard(block('liveList', '{"rooms":[]}')).title).toBe('直播广场');
    expect(buildAppCard(block('live', '{"streamer":"月月"}')).title).toBe('直播间');
    expect(buildAppCard(block('dynamic', '{"posts":[]}')).title).toBe('动态');
    expect(buildAppCard(block('dynamicHome', '{"name":"月月"}')).title).toBe('个人主页');
    expect(buildAppCard(block('diary', '{"content":"今天"}')).title).toBe('日记');
    expect(buildAppCard(block('email', '{"emails":[]}')).title).toBe('邮箱');
    expect(buildAppCard(block('browser', '{"query":"x"}')).title).toBe('搜索');
    expect(buildAppCard(block('map', '{"mapName":"海临市"}')).title).toBe('地图');
    expect(buildAppCard(block('calendar', '{"events":[]}')).title).toBe('日历');
    expect(buildAppCard(block('call', '{"name":"奈奈"}')).title).toBe('通话');
    expect(buildAppCard(block('listenTogether', '{"name":"奈奈"}')).title).toBe('一起听');
    expect(buildAppCard(block('camera', '{"image":"夜景"}')).title).toBe('相机');
  });

  it('未收录的 type 用原 type 当标题（不崩）', () => {
    // 注意：parsePhoneAppBlocks 会把 type 规范成小写，所以标题也是小写形式。
    expect(buildAppCard(block('unknownKind', '{"a":1}')).title).toBe('unknownkind');
  });

  it('副标题取日期/时间或主播/作者', () => {
    expect(buildAppCard(block('forum', '{"date":"2025年9月5日","time":"21:30"}')).subtitle).toBe('2025年9月5日');
    expect(buildAppCard(block('live', '{"streamer":"胡月月","roomTitle":"电台"}')).subtitle).toBe('胡月月');
    expect(buildAppCard(block('forumPost', '{"author":"张鹏","content":"正文"}')).subtitle).toBe('张鹏');
    expect(buildAppCard(block('dynamicHome', '{"name":"月月","signature":"随便写写"}')).subtitle).toBe('月月');
  });
});

describe('正文卡片 · 摘要 / 字段 / 计数', () => {
  it('摘要按类型取正文/预览并截断', () => {
    const long = '很'.repeat(200);
    const card = buildAppCard(block('diary', JSON.stringify({ content: long })));
    expect(card.summary.length).toBeLessThanOrEqual(81);
    expect(card.summary.endsWith('…')).toBe(true);

    expect(buildAppCard(block('email', '{"emails":[],"preview":"邮件预览"}')).summary).toBe('邮件预览');
    expect(buildAppCard(block('map', '{"description":"海边的城市"}')).summary).toBe('海边的城市');
  });

  it('计数用旧版列表口径（论坛看四个板块、动态看 posts、直播看 rooms）', () => {
    expect(buildAppCard(block('forum', '{"nearby":[{"title":"a"},{"title":"b"}],"discover":[{"title":"c"}]}')).countLabel).toBe('2 条');
    expect(buildAppCard(block('dynamic', '{"posts":[{},{},{}]}')).countLabel).toBe('3 条');
    expect(buildAppCard(block('liveList', '{"rooms":[{}]}')).countLabel).toBe('1 条');
    expect(buildAppCard(block('forum', '{"nearby":[]}')).countLabel).toBe('');
  });

  it('字段行只列标量，跳过对象与数组，最多 6 条', () => {
    const card = buildAppCard(block('forum', JSON.stringify({
      date: '2025年9月5日',
      time: '21:30',
      title: '标题',
      author: '作者',
      nearby: [{ title: 'x' }],
      views: 12,
      likes: 3,
      hot: 99,
      extra1: 'a',
      extra2: 'b',
    })));
    expect(card.fields.length).toBeLessThanOrEqual(6);
    expect(card.fields.some(field => field.label === '日期')).toBe(true);
    expect(card.fields.some(field => field.label === 'nearby')).toBe(false);
    // 数字/布尔也会显示，布尔转「是/否」
    expect(card.fields.some(field => field.value === '12')).toBe(true);
  });

  it('解析失败的块显示错误而不是崩', () => {
    const parsed = parseLegacyPhoneModuleBlocks('<phone_module type="forum">不是合法 JSON 也不是合法 YAML: [</phone_module>');
    expect(parsed).toHaveLength(1);
    const card = buildAppCard(parsed[0]!);
    expect(card.error).not.toBeNull();
    expect(card.title).toBe('论坛');
  });

  it('buildAppCards 保持顺序，countCardsByType 归类统计', () => {
    const cards = buildAppCards([
      block('forum', '{"nearby":[]}'),
      block('dynamic', '{"posts":[]}'),
      block('forum', '{"discover":[]}'),
    ]);
    expect(cards).toHaveLength(3);
    const counts = countCardsByType(cards);
    expect(counts[0]).toEqual({ type: 'forum', title: '论坛', count: 2 });
    expect(counts[1]).toEqual({ type: 'dynamic', title: '动态', count: 1 });
  });
});

describe('正文卡片 · 折叠偏好（沿用旧版 localStorage 键）', () => {
  function fakeStorage(initial: Record<string, string> = {}): {
    data: Record<string, string>;
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  } {
    const data = { ...initial };
    return {
      data,
      getItem: key => (key in data ? data[key]! : null),
      setItem: (key, value) => {
        data[key] = value;
      },
    };
  }

  it('键名与旧版一致', () => {
    expect(APP_CARD_PREFS_KEY).toBe('ab-phone-v4-expand');
  });

  it('没有偏好时默认全部收起', () => {
    const prefs = readCardPrefs(fakeStorage());
    expect(prefs).toEqual({});
    expect(isCardOpen(prefs, 'forum')).toBe(false);
  });

  it('写入后能读回，并只改指定类型', () => {
    const storage = fakeStorage();
    writeCardPref(storage, 'forum', true);
    writeCardPref(storage, 'diary', true);
    const prefs = readCardPrefs(storage);
    expect(isCardOpen(prefs, 'forum')).toBe(true);
    expect(isCardOpen(prefs, 'diary')).toBe(true);
    expect(isCardOpen(prefs, 'email')).toBe(false);
    expect(JSON.parse(storage.data[APP_CARD_PREFS_KEY]!)).toEqual({ forum: true, diary: true });
  });

  it('取消展开会写 false', () => {
    const storage = fakeStorage({ [APP_CARD_PREFS_KEY]: JSON.stringify({ forum: true }) });
    writeCardPref(storage, 'forum', false);
    expect(isCardOpen(readCardPrefs(storage), 'forum')).toBe(false);
  });

  it('坏数据/无存储安全兜底', () => {
    expect(readCardPrefs(null)).toEqual({});
    expect(readCardPrefs(fakeStorage({ [APP_CARD_PREFS_KEY]: '不是 JSON' }))).toEqual({});
    expect(readCardPrefs(fakeStorage({ [APP_CARD_PREFS_KEY]: '[1,2]' }))).toEqual({});
    expect(readCardPrefs(fakeStorage({ [APP_CARD_PREFS_KEY]: '{"forum":"yes"}' }))).toEqual({});
  });

  it('存储抛错时不崩', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readCardPrefs(broken)).toEqual({});
    expect(() => writeCardPref(broken, 'forum', true)).not.toThrow();
  });
});

describe('collectRecentAssistantTexts · 最近楼层取块', () => {
  it('跳过用户与系统楼层，楼层号从 1 开始', () => {
    const chat = [
      { mes: '用户消息', is_user: true },
      { mes: 'AI 第一层', is_user: false, is_system: false },
      { mes: '系统提示', is_user: false, is_system: true },
      { mes: 'AI 第二层', is_user: false, is_system: false },
    ];
    const rows = collectRecentAssistantTexts(chat, 10);
    expect(rows).toEqual([
      { floor: 2, text: 'AI 第一层' },
      { floor: 4, text: 'AI 第二层' },
    ]);
  });

  it('限制最近 N 层且保持时间正序', () => {
    const chat = Array.from({ length: 5 }, (_, index) => ({ mes: `AI ${index + 1}`, is_user: false }));
    const rows = collectRecentAssistantTexts(chat, 2);
    expect(rows.map(row => row.floor)).toEqual([4, 5]);
  });

  it('空/非法输入返回空数组', () => {
    expect(collectRecentAssistantTexts(null)).toEqual([]);
    expect(collectRecentAssistantTexts([])).toEqual([]);
    expect(collectRecentAssistantTexts('nope' as unknown as unknown[])).toEqual([]);
    expect(collectRecentAssistantTexts([{ mes: '' }, null, 42], 5)).toEqual([]);
  });
});
