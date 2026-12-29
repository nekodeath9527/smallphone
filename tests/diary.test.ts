import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import DiaryView from '../src/modules/diary/View.vue';
import {
  DIARY_SPAN_CLASSES,
  addDiaryEntry,
  buildDiaryPrompt,
  countDiaryEntriesByCharacter,
  createInitialDiaryState,
  deleteDiaryEntry,
  deriveDiaryCharacters,
  diaryDateLabel,
  diaryPlainText,
  diarySummary,
  diaryTodayKey,
  getDiaryEntry,
  listDiaryEntries,
  normalizeDiaryDate,
  normalizeDiaryEntry,
  normalizeDiaryState,
  parseDiaryContent,
  plainTextToDiaryHtml,
  sanitizeDiaryContent,
  updateDiaryEntry,
  type DiaryEntry,
  type DiaryState,
} from '../src/modules/diary/view-model';
import { collectDiaryCandidates, ingestDiaryContent } from '../src/modules/diary/ingest';

/** 本地时间 2026-12-24 20:15:00（只用于数值比较/固定 now）。 */
const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();
const TODAY = '2026-12-24';

/** 旧 V6.19 日记块的 YAML 形状（含 7 类样式中的 highlight / censored 与纪念品）。 */
const OLD_DIARY = {
  date: '2026年12月23日',
  weather: '🌙 晴 / 8℃',
  content: '<p>内容：</p><p>今天在图书馆三楼坐了一整个晚自习。<span class="highlight">书页上的字忽然变得很温暖。</span></p><p>回教室的路上<span class="censored">忘了是谁先说</span>了那句「明天也一起看吧」。</p>',
  collection: { name: '旧书里的铅笔书签', desc: '一枚夹在《雨天的书》里的手写书签，字迹被时间磨得发浅。' },
};

function makeCard(): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'diary',
    attrs: { character: '沐遇露', timestamp: String(T0) },
    chatId: 'chat-1',
    floor: 7,
    messageHash: 'msg-1',
    blockHash: 'diary-hash-1',
    timestamp: T0,
    ...overrides,
  };
}

function diaryOf(card: CardState): DiaryState {
  return card.modules.diary as DiaryState;
}

function makeEntry(overrides: Partial<DiaryEntry> = {}): DiaryEntry {
  return {
    id: 'e1', character: '沐遇露', date: '2026-12-24', dateLabel: '2026年12月24日',
    weather: '☀️ 晴 / 18℃', title: '', content: '<p>今天天气很好。</p>',
    createdAt: 100, updatedAt: 100, origin: 'local',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// dates / text safety
// ---------------------------------------------------------------------------
describe('diary · dates and safe rich text', () => {
  it('normalizes Chinese / slash / timestamp dates and formats labels and today keys', () => {
    expect(normalizeDiaryDate('2026-12-23')).toBe('2026-12-23');
    expect(normalizeDiaryDate('2026/12/5')).toBe('2026-12-05');
    expect(normalizeDiaryDate('2026.12.05')).toBe('2026-12-05');
    expect(normalizeDiaryDate('2026年12月23日')).toBe('2026-12-23');
    expect(normalizeDiaryDate('2026年12月23日 星期三')).toBe('2026-12-23');
    expect(normalizeDiaryDate('2026-02-30')).toBe('');
    expect(normalizeDiaryDate('2026-13-01')).toBe('');
    expect(normalizeDiaryDate('某一天')).toBe('');
    expect(normalizeDiaryDate(null)).toBe('');
    expect(normalizeDiaryDate(new Date(2026, 11, 23).getTime())).toBe('2026-12-23');

    expect(diaryDateLabel('2026-12-23')).toBe('2026年12月23日');
    expect(diaryDateLabel('2026-01-05')).toBe('2026年1月5日');
    expect(diaryDateLabel('2026年12月23日')).toBe('2026年12月23日');
    expect(diaryDateLabel('某一天')).toBe('某一天');
    expect(diaryDateLabel(null)).toBe('');

    expect(diaryTodayKey(new Date(2026, 11, 24, 23, 59, 59))).toBe(TODAY);
    expect(diaryTodayKey(new Date(2025, 0, 1, 0, 0, 0))).toBe('2025-01-01');
    expect(diaryTodayKey(new Date('invalid'))).toBe('');
  });

  it('keeps the seven whitelisted span styles in sanitized HTML', () => {
    expect(DIARY_SPAN_CLASSES).toEqual(['strikethrough', 'highlight', 'underline', 'emphasis', 'handwritten', 'messy', 'censored']);
    for (const cls of DIARY_SPAN_CLASSES) {
      const input = `<p>前<span class="${cls}">中</span>后</p>`;
      expect(sanitizeDiaryContent(input)).toBe(input);
    }
    const mixed = '<p>内容：</p><p>今天<span class="highlight">很开心</span>，<span class="censored">秘密</span>。<span class="underline">重点</span></p>';
    expect(sanitizeDiaryContent(mixed)).toBe(mixed);
    const runs = parseDiaryContent(mixed).flatMap(paragraph => paragraph.runs);
    expect(runs.filter(run => run.style).map(run => [run.style, run.text])).toEqual([
      ['highlight', '很开心'], ['censored', '秘密'], ['underline', '重点'],
    ]);
    expect(parseDiaryContent(mixed).map(paragraph => paragraph.runs.map(run => run.text).join(''))).toEqual(['内容：', '今天很开心，秘密。重点']);
  });

  it('strips scripts, event handlers, links, images and unknown span classes', () => {
    const dirty = [
      '<p onclick="alert(1)">正常</p>',
      '<script>alert("x")</script>',
      '<img src=x onerror=alert(1)>',
      '<a href="javascript:alert(1)">链接</a>',
      '<span class="highlight" onclick="x()">高亮</span>',
      '<span class="evil">普通</span>',
      '<iframe src="https://evil.test"></iframe>',
    ].join('');
    const clean = sanitizeDiaryContent(dirty);
    expect(clean).toContain('正常');
    expect(clean).toContain('链接');
    expect(clean).toContain('<span class="highlight">高亮</span>');
    expect(clean).toContain('普通');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<iframe');
    expect(clean).not.toContain('<img');
    expect(clean).not.toContain('<a ');
    expect(clean).not.toContain('href');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('evil');
    expect(clean.match(/<span/g)).toHaveLength(1);
    expect(clean).toBe('<p>正常</p><p>链接<span class="highlight">高亮</span>普通</p>');
  });

  it('converts plain text to safe paragraphs and builds plain text / 40-char summaries', () => {
    expect(sanitizeDiaryContent('第一段\n第二段')).toBe('<p>第一段</p><p>第二段</p>');
    expect(plainTextToDiaryHtml('第一段\n\n第二段')).toBe('<p>第一段</p><p>第二段</p>');
    expect(plainTextToDiaryHtml('<p>带标签的文本</p>')).toBe('<p>带标签的文本</p>');
    expect(sanitizeDiaryContent('   ')).toBe('');
    expect(sanitizeDiaryContent(null)).toBe('');
    expect(sanitizeDiaryContent('<script>alert(1)</script>')).toBe('');
    expect(parseDiaryContent('')).toEqual([]);
    expect(parseDiaryContent(123)).toEqual([]);

    expect(diaryPlainText('<p>内容：</p><p>今天<span class="highlight">很开心</span>。</p>')).toBe('内容：\n今天很开心。');
    expect(diaryPlainText('<p>a</p><p>b</p>', ' ')).toBe('a b');
    expect(diarySummary('<p>短句</p>')).toBe('短句');
    expect(diarySummary('<p>a</p><p>b</p>')).toBe('a b');
    expect(diarySummary('')).toBe('（无正文）');
    expect(diarySummary('<p>   </p>')).toBe('（无正文）');
    const long = '字'.repeat(45);
    const summary = diarySummary(`<p>${long}</p>`);
    expect(summary).toBe(`${'字'.repeat(40)}...`);
    expect(Array.from(summary.replace(/\.\.\.$/, ''))).toHaveLength(40);
  });
});

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------
describe('diary · entry/state normalization', () => {
  it('normalizes a legacy diary entry and tolerates missing optional fields', () => {
    const entry = normalizeDiaryEntry(OLD_DIARY, { character: '沐遇露', now: T0 })!;
    expect(entry).toMatchObject({
      character: '沐遇露', date: '2026-12-23', dateLabel: '2026年12月23日', weather: '🌙 晴 / 8℃',
      title: '', origin: 'ai', createdAt: T0, updatedAt: T0,
    });
    expect(entry.id).toMatch(/^diary-/);
    expect(entry.content).toBe(OLD_DIARY.content);
    expect(entry.collection).toEqual(OLD_DIARY.collection);
    expect(entry.source).toBeUndefined();

    const withoutCollection = normalizeDiaryEntry({
      character: '沐遇露', date: '2026-12-24', content: '<p>今天没有收集纪念品。</p>', createdAt: T0 - 5000,
    }, { now: T0 })!;
    expect('collection' in withoutCollection).toBe(false);
    expect(withoutCollection.weather).toBe('');
    expect(withoutCollection.title).toBe('');
    expect(withoutCollection.date).toBe('2026-12-24');
    expect(withoutCollection.createdAt).toBe(T0 - 5000);
    expect(withoutCollection.updatedAt).toBe(T0 - 5000);

    // 字段别名：name/body/dateLabel/weatherText/timestamp/collectionName/collectionDesc。
    const tolerant = normalizeDiaryEntry({
      name: '沐遇露', body: '纯文本正文\n第二行', dateLabel: '2026年12月23日', weatherText: '☀️ 晴 / 15℃',
      timestamp: '1766490000000', collectionName: '旧书签', collectionDesc: '夹在书里的一枚书签。', title: '图书馆',
    }, { now: T0 })!;
    expect(tolerant).toMatchObject({
      character: '沐遇露', date: '2026-12-23', dateLabel: '2026年12月23日', weather: '☀️ 晴 / 15℃', title: '图书馆',
      content: '<p>纯文本正文</p><p>第二行</p>', collection: { name: '旧书签', desc: '夹在书里的一枚书签。' },
      createdAt: 1766490000000, origin: 'ai',
    });

    const local = normalizeDiaryEntry({ character: '奈奈', content: '<p>本地手写</p>', origin: 'local', date: '坏日期' }, { now: T0 })!;
    expect(local.origin).toBe('local');
    expect(local.date).toBe('');
    expect(local.dateLabel).toBe('坏日期');
    const noDate = normalizeDiaryEntry({ character: '奈奈', content: '<p>没有日期</p>' }, { now: T0 })!;
    expect(noDate.date).toBe('');
    expect(noDate.dateLabel).toBe('日期未注明');
    // 传入的 character 选项优先于原始字段。
    expect(normalizeDiaryEntry({ character: '数据里的名字', content: '<p>x</p>' }, { character: '外部作者' })!.character).toBe('外部作者');
  });

  it('drops malformed diary entries without throwing', () => {
    expect(normalizeDiaryEntry(null)).toBeNull();
    expect(normalizeDiaryEntry('not-an-entry')).toBeNull();
    expect(normalizeDiaryEntry([])).toBeNull();
    expect(normalizeDiaryEntry({ content: '<p>没有作者</p>', date: '2026-12-24' })).toBeNull();
    expect(normalizeDiaryEntry({ character: '沐遇露', date: '2026-12-24' })).toBeNull();
    expect(normalizeDiaryEntry({ character: '沐遇露', content: '<p>   </p>', date: '2026-12-24' })).toBeNull();
    expect(normalizeDiaryEntry({ character: '沐遇露', content: '<script>alert(1)</script>', date: '2026-12-24' })).toBeNull();
    expect(normalizeDiaryEntry({ character: '   ', content: '<p>正文</p>' })).toBeNull();
  });

  it('normalizes diary state from entries/arrays/old shapes, dedupes by id and filters hashes', () => {
    const state = normalizeDiaryState({
      entries: [
        { id: 'a', character: '沐遇露', content: '<p>旧版本</p>', date: '2026-12-24', createdAt: T0 - 700 },
        { id: 'b', character: '林深见露', content: '<p>第二篇</p>', date: '2026-12-23', createdAt: T0 - 900 },
        { id: 'a', character: '沐遇露', content: '<p>覆盖后的版本</p>', date: '2026-12-24', createdAt: T0 - 600 },
        null,
        { character: '无正文', date: '2026-12-24' },
      ],
      appliedHashes: ['h1', 'h1', '', 3, 'h2'],
      createdAt: 50, updatedAt: 900,
    }, T0);
    expect(state.entries.map(entry => entry.id)).toEqual(['a', 'b']);
    expect(state.entries[0]).toMatchObject({ character: '沐遇露', content: '<p>覆盖后的版本</p>', createdAt: T0 - 600, dateLabel: '2026年12月24日' });
    expect(state.entries[1]).toMatchObject({ id: 'b', character: '林深见露', createdAt: T0 - 900 });
    expect(state.appliedHashes).toEqual(['h1', 'h2']);
    expect(state.createdAt).toBe(50);
    expect(state.updatedAt).toBe(900);

    const arrayState = normalizeDiaryState([{ character: '奈奈', content: '<p>数组 state</p>', createdAt: T0 - 1000 }], T0);
    expect(arrayState.entries).toHaveLength(1);
    expect(arrayState.entries[0]).toMatchObject({ character: '奈奈', content: '<p>数组 state</p>' });

    const single = normalizeDiaryState({ character: '沐遇露', content: '<p>单条 state</p>', date: '2026-12-24' }, T0);
    expect(single.entries).toHaveLength(1);
    expect(single.entries[0]).toMatchObject({ character: '沐遇露', date: '2026-12-24', content: '<p>单条 state</p>' });

    const oldDiaryShape = normalizeDiaryState({ character: '沐遇露', diary: [{ content: '<p>旧 diary 数组</p>', date: '2026-12-23' }] }, T0);
    expect(oldDiaryShape.entries).toHaveLength(1);
    expect(oldDiaryShape.entries[0]).toMatchObject({ character: '沐遇露', content: '<p>旧 diary 数组</p>' });

    expect(normalizeDiaryState(null, T0)).toEqual(createInitialDiaryState(T0));
    expect(normalizeDiaryState('oops', T0)).toEqual(createInitialDiaryState(T0));
    expect(normalizeDiaryState({ entries: 'oops', appliedHashes: 'x', content: 0 }, T0)).toEqual(createInitialDiaryState(T0));
  });
});

// ---------------------------------------------------------------------------
// selectors
// ---------------------------------------------------------------------------
describe('diary · characters, grouping and detail views', () => {
  const ENTRIES = [
    { id: 'e1', character: '沐遇露', date: '2026-12-24', content: '<p>第一篇</p><p>今天<span class="highlight">很开心</span>。</p>', createdAt: T0 - 500, origin: 'ai' as const },
    { id: 'e2', character: '沐遇露', date: '2026-12-23', content: '<p>第二篇</p>', createdAt: T0 - 600, origin: 'ai' as const },
    { id: 'e3', character: '林深见露', date: '2026-12-24', content: '<p>第三篇</p>', createdAt: T0 - 700, origin: 'ai' as const },
    { id: 'e4', character: '奈奈', date: '2026-12-24', content: '<p>第四篇</p>', createdAt: T0 - 800, origin: 'ai' as const },
    { id: 'e5', character: '小满', date: '2026-12-24', content: '<p>第五篇</p>', createdAt: T0 - 900, origin: 'ai' as const },
  ];
  const STATE = normalizeDiaryState({ entries: ENTRIES }, T0);

  it('derives character chips from contacts first, then extra authors by newest entry, with counts and avatars', () => {
    const profile = {
      contacts: [
        { id: 'c1', name: '沐遇露', avatar: 'avatar-mu.png' },
        { id: 'c2', name: '林深见露', nickname: '露露', avatar: '' },
        { id: 'c1', name: '沐遇露', avatar: 'duplicate.png' },
        { name: '' },
        null,
        'bad-contact',
        { nickname: '仅网名' },
      ],
    };
    const characters = deriveDiaryCharacters(profile, STATE);
    expect(characters.map(character => character.name)).toEqual(['沐遇露', '林深见露', '仅网名', '奈奈', '小满']);
    expect(characters.map(character => character.count)).toEqual([2, 1, 0, 1, 1]);
    expect(characters[0]).toMatchObject({ id: 'c1', name: '沐遇露', avatar: 'avatar-mu.png', count: 2 });
    expect(characters[1]).toMatchObject({ id: 'c2', name: '林深见露', avatar: '', count: 1 });
    expect(characters[2]).toMatchObject({ id: 'diary-contact-6', name: '仅网名', avatar: '', count: 0 });
    expect(characters[3]).toMatchObject({ id: 'diary-char-奈奈', avatar: '', count: 1 });
    expect(characters[4]).toMatchObject({ id: 'diary-char-小满', avatar: '', count: 1 });
    expect(countDiaryEntriesByCharacter(STATE)).toEqual({ 沐遇露: 2, 林深见露: 1, 奈奈: 1, 小满: 1 });
  });

  it('handles empty profiles / gutsy contacts and builds the list from entries alone', () => {
    expect(deriveDiaryCharacters(null, undefined)).toEqual([]);
    expect(deriveDiaryCharacters({ contacts: null }, undefined)).toEqual([]);
    expect(deriveDiaryCharacters({ contacts: 'oops' }, undefined)).toEqual([]);
    expect(deriveDiaryCharacters({ contacts: [null, 7, { name: '   ' }] }, null)).toEqual([]);
    expect(deriveDiaryCharacters({ contacts: [] }, STATE).map(character => character.name)).toEqual(['沐遇露', '林深见露', '奈奈', '小满']);
    expect(countDiaryEntriesByCharacter(undefined)).toEqual({});
  });

  it('lists entries per character newest first and resolves details by id', () => {
    const mu = listDiaryEntries(STATE, '沐遇露');
    expect(mu.map(entry => entry.id)).toEqual(['e1', 'e2']);
    expect(mu[0]).toMatchObject({ character: '沐遇露', dateLabel: '2026年12月24日', dayBadge: '24', monthBadge: '12月', summary: '第一篇 今天很开心。' });
    expect(mu[0]!.paragraphs.map(paragraph => paragraph.runs.map(run => run.text).join(''))).toEqual(['第一篇', '今天很开心。']);
    expect(mu[0]!.plainText).toBe('第一篇\n今天很开心。');
    expect(mu[0]!.paragraphs[1]!.runs[1]).toEqual({ text: '很开心', style: 'highlight' });
    expect(mu[1]).toMatchObject({ dayBadge: '23', monthBadge: '12月', summary: '第二篇' });

    expect(listDiaryEntries(STATE, '林深见露').map(entry => entry.id)).toEqual(['e3']);
    expect(listDiaryEntries(STATE, '不存在').map(entry => entry.id)).toEqual([]);
    expect(listDiaryEntries(STATE).map(entry => entry.id)).toEqual(['e1', 'e2', 'e3', 'e4', 'e5']);
    expect(listDiaryEntries(undefined, '沐遇露')).toEqual([]);
    expect(listDiaryEntries({ entries: 'oops' })).toEqual([]);

    const detail = getDiaryEntry(STATE, 'e2')!;
    expect(detail).toMatchObject({ id: 'e2', character: '沐遇露', content: '<p>第二篇</p>', summary: '第二篇' });
    expect(getDiaryEntry(STATE, 'nope')).toBeNull();
    expect(getDiaryEntry(STATE, '')).toBeNull();
    expect(getDiaryEntry(undefined, 'e1')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// local actions
// ---------------------------------------------------------------------------
describe('diary · local create / edit / delete', () => {
  it('adds a local entry: plain text becomes paragraphs, collection and weather are saved', () => {
    const empty = createInitialDiaryState(T0 - 1000);
    const result = addDiaryEntry(empty, {
      character: '沐遇露', date: '2026-12-24', weather: '☀️ 晴 / 18℃', title: '天文台的夜晚',
      content: '第一段：今天去了天文台。\n第二段：风有点凉。', collectionName: '星图明信片', collectionDesc: '在一楼纪念品店买的。',
    }, T0);
    expect(result.error).toBeNull();
    expect(result.entry).toMatchObject({
      character: '沐遇露', date: '2026-12-24', dateLabel: '2026年12月24日', weather: '☀️ 晴 / 18℃', title: '天文台的夜晚',
      content: '<p>第一段：今天去了天文台。</p><p>第二段：风有点凉。</p>',
      collection: { name: '星图明信片', desc: '在一楼纪念品店买的。' },
      origin: 'local', createdAt: T0, updatedAt: T0, summary: '第一段：今天去了天文台。 第二段：风有点凉。',
    });
    expect(result.entry!.id).toMatch(/^diary-/);
    expect(result.state.entries).toHaveLength(1);
    expect(result.state.updatedAt).toBe(T0);
    expect(empty.entries).toEqual([]);

    // 带白名单样式的富文本会保留；script 会被清掉。
    const rich = addDiaryEntry(result.state, {
      character: '沐遇露', date: '2026-12-25', content: '<p>今天<span class="emphasis">很特别</span>。</p><script>alert(1)</script>',
    }, T0 + 1000);
    expect(rich.error).toBeNull();
    expect(rich.entry!.content).toBe('<p>今天<span class="emphasis">很特别</span>。</p>');
    expect(rich.state.entries).toHaveLength(2);

    // 没有填纪念品 / 标题 / 天气时不会凭空产生字段。
    const plain = addDiaryEntry(createInitialDiaryState(T0 - 10), { character: '林深见露', date: '2026-12-24', content: '只写一句。' }, T0);
    expect(plain.entry!.collection).toBeUndefined();
    expect('collection' in plain.entry!).toBe(false);
    expect(plain.entry!.weather).toBe('');
    expect(plain.entry!.title).toBe('');
    expect(plain.entry!.content).toBe('<p>只写一句。</p>');
  });

  it('validates new entries and leaves the state unchanged on error', () => {
    const base = createInitialDiaryState(T0 - 1000);
    const noCharacter = addDiaryEntry(base, { character: '   ', date: '2026-12-24', content: 'x' }, T0);
    expect(noCharacter.error).toBe('请选择角色');
    expect(noCharacter.entry).toBeNull();
    expect(noCharacter.state.entries).toEqual([]);

    const badDate = addDiaryEntry(base, { character: '沐遇露', date: '2026-02-30', content: 'x' }, T0);
    expect(badDate.error).toBe('请选择有效的日期');
    expect(badDate.entry).toBeNull();

    const emptyContent = addDiaryEntry(base, { character: '沐遇露', date: '2026-12-24', content: '   ' }, T0);
    expect(emptyContent.error).toBe('请填写日记内容');
    expect(emptyContent.entry).toBeNull();

    const scriptOnly = addDiaryEntry(base, { character: '沐遇露', date: '2026-12-24', content: '<script>alert(1)</script>' }, T0);
    expect(scriptOnly.error).toBe('请填写日记内容');
    expect(scriptOnly.state.entries).toEqual([]);

    const missing = addDiaryEntry(base, { date: '2026-12-24', content: 'x' }, T0);
    expect(missing.error).toBe('请选择角色');
    expect(base.entries).toEqual([]);
  });

  it('edits an entry, preserving id/createdAt/origin and old rich text when content is not touched', () => {
    const created = addDiaryEntry(createInitialDiaryState(T0 - 1000), {
      character: '沐遇露', date: '2026-12-24', weather: '☀️ 晴', title: '旧标题',
      content: '<p>今天<span class="highlight">很开心</span>。</p>', collectionName: '旧书签', collectionDesc: '旧描述',
    }, T0);
    const base = created.state;
    const id = created.entry!.id;
    const snapshot = JSON.stringify(base);

    const edited = updateDiaryEntry(base, id, {
      title: '新标题', weather: '🌧 雨 / 12℃', date: '2026-12-25', content: '改后的正文\n第二段', collectionName: '明信片', collectionDesc: '',
    }, T0 + 1000);
    expect(edited.error).toBeNull();
    expect(edited.entry).toMatchObject({
      id, character: '沐遇露', date: '2026-12-25', dateLabel: '2026年12月25日', weather: '🌧 雨 / 12℃', title: '新标题',
      content: '<p>改后的正文</p><p>第二段</p>', collection: { name: '明信片', desc: '' },
      origin: 'local', createdAt: T0, updatedAt: T0 + 1000,
    });
    expect(edited.state.entries).toHaveLength(1);
    expect(edited.state.updatedAt).toBe(T0 + 1000);
    expect(JSON.stringify(base)).toBe(snapshot);
    expect(base.entries[0]!.title).toBe('旧标题');

    // 不动 content（甚至不传该字段）时，旧版 span 样式保留。
    const weatherOnly = updateDiaryEntry(edited.state, id, { weather: '❄️ 雪 / -2℃' }, T0 + 2000);
    expect(weatherOnly.error).toBeNull();
    expect(weatherOnly.entry!.weather).toBe('❄️ 雪 / -2℃');
    expect(weatherOnly.entry!.content).toBe('<p>改后的正文</p><p>第二段</p>');
    expect(weatherOnly.entry!.updatedAt).toBe(T0 + 2000);

    const styled = addDiaryEntry(createInitialDiaryState(T0 - 10), {
      character: '沐遇露', date: '2026-12-23', content: '<p>今天<span class="highlight">很开心</span>，<span class="censored">秘密</span>。</p>',
    }, T0);
    const untouched = updateDiaryEntry(styled.state, styled.entry!.id, { title: '只改标题' }, T0 + 5);
    expect(untouched.entry!.content).toBe('<p>今天<span class="highlight">很开心</span>，<span class="censored">秘密</span>。</p>');
    expect(untouched.entry!.plainText).toBe('今天很开心，秘密。');
  });

  it('can clear a collection and rejects invalid edits without touching the state', () => {
    const created = addDiaryEntry(createInitialDiaryState(T0 - 10), {
      character: '沐遇露', date: '2026-12-24', content: '正文', collectionName: '书签', collectionDesc: '旧书签',
    }, T0);
    const id = created.entry!.id;

    const cleared = updateDiaryEntry(created.state, id, { collectionName: '', collectionDesc: '' }, T0 + 1);
    expect(cleared.error).toBeNull();
    expect(cleared.entry!.collection).toBeUndefined();
    expect('collection' in cleared.entry!).toBe(false);

    const missing = updateDiaryEntry(created.state, 'no-such-id', { title: 'x' }, T0);
    expect(missing.error).toBe('日记不存在或已被删除');
    expect(missing.entry).toBeNull();

    const emptyContent = updateDiaryEntry(created.state, id, { content: '   ' }, T0);
    expect(emptyContent.error).toBe('请填写日记内容');
    const badDate = updateDiaryEntry(created.state, id, { date: '2026-02-30' }, T0);
    expect(badDate.error).toBe('请选择有效的日期');
    const emptyCharacter = updateDiaryEntry(created.state, id, { character: '  ' }, T0);
    expect(emptyCharacter.error).toBe('请选择角色');

    for (const result of [missing, emptyContent, badDate, emptyCharacter]) {
      expect(result.state.entries).toEqual(created.state.entries);
    }
    expect(created.state.entries[0]!.content).toBe('<p>正文</p>');
  });

  it('deletes an entry without mutating the original state and reports missing ids', () => {
    const one = addDiaryEntry(createInitialDiaryState(T0 - 1000), { character: '沐遇露', date: '2026-12-24', content: '第一篇' }, T0);
    const two = addDiaryEntry(one.state, { character: '沐遇露', date: '2026-12-23', content: '第二篇' }, T0 + 1000);
    const snapshot = JSON.stringify(two.state);
    const target = two.entry!.id;

    const deleted = deleteDiaryEntry(two.state, target, T0 + 2000);
    expect(deleted.error).toBeNull();
    expect(deleted.entry).toMatchObject({ id: target, content: '<p>第二篇</p>' });
    expect(deleted.state.entries.map(entry => entry.id)).toEqual([one.entry!.id]);
    expect(deleted.state.entries[0]!.content).toBe('<p>第一篇</p>');
    expect(deleted.state.updatedAt).toBe(T0 + 2000);
    expect(JSON.stringify(two.state)).toBe(snapshot);

    const missing = deleteDiaryEntry(two.state, 'no-such-id', T0 + 3000);
    expect(missing.error).toBe('日记不存在或已被删除');
    expect(missing.entry).toBeNull();
    expect(missing.state.entries).toHaveLength(2);
  });

  it('builds a copyable main-AI prompt that names the character, date and diary schema', () => {
    const prompt = buildDiaryPrompt('沐遇露', '2026-12-24');
    expect(prompt).toContain('沐遇露');
    expect(prompt).toContain('2026年12月24日');
    expect(prompt).toContain('<phone_diary>');
    expect(prompt).toContain('</phone_diary>');
    expect(prompt).toContain('"character":"沐遇露"');
    expect(prompt).toContain('"date":"2026-12-24"');
    expect(prompt).toContain('"content":"<p>内容：</p><p>……</p>"');
    expect(prompt).toContain('collection');
    expect(prompt).toContain('酒馆主 AI');
    expect(prompt).toContain('自动导入');

    const fallback = buildDiaryPrompt('   ');
    expect(fallback).toContain('角色名');
    expect(fallback).toContain('YYYY-MM-DD');
    expect(fallback).toContain('今天');
  });
});

// ---------------------------------------------------------------------------
// ingest
// ---------------------------------------------------------------------------
describe('diary · ingest (legacy YAML / JSON / idempotency / bad data)', () => {
  it('collects diary candidates from all supported container shapes', () => {
    const bare = ctx({ attrs: {} });
    expect(collectDiaryCandidates({ entries: [{ content: '<p>1</p>', character: '甲' }] }, bare)).toHaveLength(1);
    expect(collectDiaryCandidates({ diaries: [{ content: '<p>1</p>' }, { content: '<p>2</p>' }] }, ctx())).toHaveLength(2);
    expect(collectDiaryCandidates({ diaryEntries: [{ name: '甲', content: '<p>1</p>' }] }, bare)).toHaveLength(1);

    const singleRecord = collectDiaryCandidates({ character: '林深见露', diary: { content: '<p>单篇</p>', date: '2026-12-23' } }, bare);
    expect(singleRecord).toHaveLength(1);
    expect(singleRecord[0]!.fallbackCharacter).toBe('林深见露');

    const grouped = collectDiaryCandidates({
      diaries: {
        沐遇露: [{ content: '<p>甲1</p>' }, { content: '<p>甲2</p>' }],
        林深见露: { content: '<p>乙1</p>', character: '林深见露' },
      },
    }, bare);
    expect(grouped).toHaveLength(3);
    expect(grouped.map(item => item.fallbackCharacter)).toEqual(['沐遇露', '沐遇露', '林深见露']);

    expect(collectDiaryCandidates({ entry: { character: '奈奈', content: '<p>entry</p>' } }, bare)).toHaveLength(1);
    expect(collectDiaryCandidates({ payload: { entries: [{ character: '小满', content: '<p>payload</p>' }] } }, bare)).toHaveLength(1);
    expect(collectDiaryCandidates({ content: '<p>根单条</p>', character: '阿露' }, bare)).toHaveLength(1);
    // 根没有 character 时用块属性 character 兜底。
    const fromAttrs = collectDiaryCandidates({ content: '<p>用属性作者</p>' }, ctx());
    expect(fromAttrs).toHaveLength(1);
    expect(fromAttrs[0]!.fallbackCharacter).toBe('沐遇露');

    expect(collectDiaryCandidates({ entries: 'oops', diary: 'nope' }, bare)).toEqual([]);
    expect(collectDiaryCandidates(null as unknown as Record<string, unknown>, ctx())).toEqual([]);
  });

  it('ingests a legacy diary block (attrs.character + YAML shape) with sanitized HTML, collection and source', () => {
    const card = makeCard();
    expect(ingestDiaryContent(card, OLD_DIARY, ctx())).toBe(true);
    const state = diaryOf(card);
    expect(state.schemaVersion).toBe(1);
    expect(state.entries).toHaveLength(1);
    expect(state.appliedHashes).toEqual(['diary-hash-1']);

    const entry = state.entries[0]!;
    expect(entry).toMatchObject({
      character: '沐遇露', date: '2026-12-23', dateLabel: '2026年12月23日', weather: '🌙 晴 / 8℃',
      content: OLD_DIARY.content, collection: OLD_DIARY.collection, origin: 'ai', createdAt: T0,
      source: { chatId: 'chat-1', floor: 7, messageHash: 'msg-1', blockHash: 'diary-hash-1' },
    });
    expect(entry.id).toMatch(/^diary-ai-/);

    const view = getDiaryEntry(state, entry.id)!;
    expect(view.paragraphs.map(paragraph => paragraph.runs.map(run => run.text).join(''))).toEqual([
      '内容：',
      '今天在图书馆三楼坐了一整个晚自习。书页上的字忽然变得很温暖。',
      '回教室的路上忘了是谁先说了那句「明天也一起看吧」。',
    ]);
    expect(view.paragraphs.flatMap(paragraph => paragraph.runs).filter(run => run.style).map(run => run.style)).toEqual(['highlight', 'censored']);
    expect(view.dayBadge).toBe('23');
    expect(view.monthBadge).toBe('12月');
    expect(view.summary.startsWith('内容： 今天在图书馆三楼坐了一整个晚自习。')).toBe(true);
  });

  it('ingests JSON entries for multiple characters, with per-entry characters and data.character fallback', () => {
    const card = makeCard();
    const multi = {
      entries: [
        { character: '沐遇露', date: '2026-12-23', weather: '☀️ 晴', content: '<p>第一篇</p>', timestamp: 1000 },
        { name: '林深见露', date: '2026-12-24', content: '<p>第二篇</p>', collection: { name: '明信片', desc: '展会买的明信片。' } },
      ],
    };
    expect(ingestDiaryContent(card, multi, ctx({ attrs: {}, blockHash: 'diary-hash-multi' }))).toBe(true);
    let state = diaryOf(card);
    expect(state.entries).toHaveLength(2);
    expect(state.entries.map(entry => entry.character).sort()).toEqual(['沐遇露', '林深见露'].sort());
    const mu = state.entries.find(entry => entry.character === '沐遇露')!;
    expect(mu).toMatchObject({ date: '2026-12-23', createdAt: T0, source: { floor: 7, blockHash: 'diary-hash-multi' } });
    const lin = state.entries.find(entry => entry.character === '林深见露')!;
    expect(lin).toMatchObject({ date: '2026-12-24', dateLabel: '2026年12月24日', collection: { name: '明信片', desc: '展会买的明信片。' } });
    expect(state.appliedHashes).toEqual(['diary-hash-multi']);

    // 根 data.character + 单条正文（新 JSON 单篇）与 entry/payload 容器也能入库。
    const single = makeCard();
    expect(ingestDiaryContent(single, { character: '沐遇露', date: '2026-12-24', content: '<p>单篇 JSON</p>' }, ctx({ attrs: {}, blockHash: 'diary-hash-single' }))).toBe(true);
    expect(diaryOf(single).entries.map(entry => [entry.character, entry.content])).toEqual([['沐遇露', '<p>单篇 JSON</p>']]);

    const nested = makeCard();
    expect(ingestDiaryContent(nested, { payload: { entries: [{ character: '小满', date: '2026-12-24', content: '<p>嵌套 payload</p>' }] } }, ctx({ attrs: {}, blockHash: 'diary-hash-nested' }))).toBe(true);
    expect(diaryOf(nested).entries.map(entry => entry.character)).toEqual(['小满']);
    const entryShape = makeCard();
    expect(ingestDiaryContent(entryShape, { entry: { character: '奈奈', date: '2026-12-24', content: '<p>entry 容器</p>' } }, ctx({ attrs: {}, blockHash: 'diary-hash-entry' }))).toBe(true);
    expect(diaryOf(entryShape).entries.map(entry => entry.character)).toEqual(['奈奈']);
  });

  it('is idempotent for the same blockHash and merges identical content across floors without duplicating', () => {
    const card = makeCard();
    expect(ingestDiaryContent(card, OLD_DIARY, ctx())).toBe(true);
    const first = diaryOf(card);
    expect(first.entries).toHaveLength(1);
    const snapshot = JSON.stringify(first);

    expect(ingestDiaryContent(card, OLD_DIARY, ctx())).toBe(true);
    expect(JSON.stringify(diaryOf(card))).toBe(snapshot);
    expect(diaryOf(card).entries).toHaveLength(1);
    expect(diaryOf(card).appliedHashes).toEqual(['diary-hash-1']);

    const originalId = first.entries[0]!.id;
    expect(ingestDiaryContent(card, OLD_DIARY, ctx({ floor: 8, blockHash: 'diary-hash-8', messageHash: 'msg-8' }))).toBe(true);
    const second = diaryOf(card);
    expect(second.entries).toHaveLength(1);
    expect(second.entries[0]!.id).toBe(originalId);
    expect(second.entries[0]!.createdAt).toBe(T0);
    expect(second.entries[0]!.source?.floor).toBe(8);
    expect(second.appliedHashes).toEqual(['diary-hash-1', 'diary-hash-8']);
  });

  it('preserves local entries, replaces only the same-floor AI group and ignores AI copies of local content', () => {
    const card = makeCard();
    const manual = addDiaryEntry(createInitialDiaryState(T0 - 1000), {
      character: '沐遇露', date: '2026-12-24', content: '<p>手写日记</p>', title: '我写的',
    }, T0 - 500);
    card.modules.diary = manual.state;
    const manualId = manual.entry!.id;

    expect(ingestDiaryContent(card, OLD_DIARY, ctx())).toBe(true);
    let state = diaryOf(card);
    expect(state.entries).toHaveLength(2);
    expect(state.entries.find(entry => entry.id === manualId)).toMatchObject({ origin: 'local', title: '我写的', content: '<p>手写日记</p>' });
    expect(state.entries.find(entry => entry.id !== manualId)).toMatchObject({ origin: 'ai', date: '2026-12-23' });

    // 同聊天、同楼层、新消息指纹 + 新 blockHash（重新生成）：旧的 AI 日记被新块替换，本地日记保留。
    const regenerated = { date: '2026年12月24日', weather: '☁️ 多云', content: '<p>新的 AI 日记</p>' };
    expect(ingestDiaryContent(card, regenerated, ctx({ blockHash: 'diary-hash-2', messageHash: 'msg-2' }))).toBe(true);
    state = diaryOf(card);
    expect(state.entries).toHaveLength(2);
    expect(state.entries.find(entry => entry.id === manualId)).toMatchObject({ origin: 'local', content: '<p>手写日记</p>' });
    expect(state.entries.find(entry => entry.origin === 'ai')).toMatchObject({ origin: 'ai', date: '2026-12-24', content: '<p>新的 AI 日记</p>', source: { blockHash: 'diary-hash-2' } });
    expect(state.entries.some(entry => entry.content.includes('晚自习'))).toBe(false);
    expect(state.appliedHashes).toEqual(['diary-hash-1', 'diary-hash-2']);

    // 与本地日记内容完全相同的 AI 块：不会产生重复副本。
    expect(ingestDiaryContent(card, { character: '沐遇露', date: '2026-12-24', content: '<p>手写日记</p>' }, ctx({ floor: 9, blockHash: 'diary-hash-3', attrs: {} }))).toBe(true);
    state = diaryOf(card);
    expect(state.entries).toHaveLength(2);
    expect(state.entries.filter(entry => entry.origin === 'local')).toHaveLength(1);
    expect(state.entries.filter(entry => entry.content === '<p>手写日记</p>')).toHaveLength(1);
    expect(state.appliedHashes).toEqual(['diary-hash-1', 'diary-hash-2', 'diary-hash-3']);
  });

  it('ignores non-diary block types', () => {
    const card = makeCard();
    for (const type of ['calendar', 'plot_characters', 'forum', '']) {
      expect(ingestDiaryContent(card, OLD_DIARY, ctx({ type, blockHash: `other-${type}` }))).toBe(false);
    }
    expect(card.modules.diary).toBeUndefined();
  });

  it('tolerates malformed blocks (bad content / missing author / wrong types) and can still import later valid blocks', () => {
    const card = makeCard();
    const bad = {
      entries: [
        null,
        'not-a-record',
        { character: '沐遇露', date: '2026-12-24', content: '<script>alert(1)</script>' },
        { character: '', date: '2026-12-24', content: '<p>没有作者</p>' },
        { character: '沐遇露', date: '2026-02-30', content: '   ' },
        { content: '<p>缺少作者</p>', date: '2026-12-24' },
      ],
    };
    expect(ingestDiaryContent(card, bad, ctx({ attrs: {}, blockHash: 'bad-1' }))).toBe(true);
    // 结构坏但类型对的块同样被消费并记录 hash，不追加任何东西。
    expect(ingestDiaryContent(card, { entries: 'oops', diary: 42 }, ctx({ attrs: {}, blockHash: 'bad-3' }))).toBe(true);
    let state = diaryOf(card);
    expect(state.entries).toEqual([]);
    expect(state.appliedHashes).toEqual(['bad-1', 'bad-3']);

    // 坏块不会污染后续正常导入。
    const good = makeCard();
    good.modules.diary = state;
    expect(ingestDiaryContent(good, OLD_DIARY, ctx({ blockHash: 'good-1' }))).toBe(true);
    state = diaryOf(good);
    expect(state.entries).toHaveLength(1);
    expect(state.entries[0]).toMatchObject({ character: '沐遇露', origin: 'ai', date: '2026-12-23' });
    expect(state.appliedHashes).toEqual(['bad-1', 'bad-3', 'good-1']);
  });

  it('ingests sanitized HTML only: dangerous scripts/handlers never reach the stored content', () => {
    const card = makeCard();
    const dirty = {
      character: '沐遇露', date: '2026-12-24',
      content: '<p onclick="steal()">正常<span class="strikethrough" onmouseover="x()">删除线</span></p><script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:alert(3)">别点</a>',
    };
    expect(ingestDiaryContent(card, dirty, ctx({ attrs: {}, blockHash: 'dirty-1' }))).toBe(true);
    const entry = diaryOf(card).entries[0]!;
    expect(entry.content).toBe('<p>正常<span class="strikethrough">删除线</span></p><p>别点</p>');
    expect(entry.content).not.toContain('script');
    expect(entry.content).not.toContain('onclick');
    expect(entry.content).not.toContain('onerror');
    expect(entry.content).not.toContain('<img');
    expect(entry.content).not.toContain('<a ');
    expect(listDiaryEntries(diaryOf(card), '沐遇露')[0]!.paragraphs.map(paragraph => paragraph.runs.map(run => run.text).join(''))).toEqual(['正常删除线', '别点']);
  });
});

// ---------------------------------------------------------------------------
// View smoke test（真实 DOM：角色切换 → 列表 → 详情/涂黑 → 编辑 → 删除 → 本地新建）
// ---------------------------------------------------------------------------
async function enterField(element: Element | null, value: string): Promise<void> {
  expect(element).not.toBeNull();
  const field = element as HTMLInputElement | HTMLTextAreaElement;
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}

describe('diary · View smoke', () => {
  afterEach(() => {
    phoneStore.state = null;
    stopStore();
    document.body.innerHTML = '';
  });

  it('walks the real UI: role switch → list → detail/censored → edit → delete → local new entry', async () => {
    const NOW = Date.now();
    const contactOf = (id: string, name: string, roleCode: number) => ({ id, name, nickname: name, avatar: '', roleCode });
    const card = makeCard();
    card.profile.contacts = [contactOf('c1', '沐遇露', 1), contactOf('c2', '林深见露', 2), contactOf('c3', '奈奈', 3)] as CardState['profile']['contacts'];
    const seeded = normalizeDiaryState({
      entries: [
        {
          id: 'e1', character: '沐遇露', date: '2026-12-24', weather: '☀️ 晴 / 18℃', title: '第一篇',
          content: '<p>内容：</p><p>今天<span class="highlight">很开心</span>，<span class="censored">这是秘密</span>。</p>',
          createdAt: NOW - 5000,
        },
        { id: 'e2', character: '沐遇露', date: '2026-12-23', weather: '🌙 晴 / 8℃', content: '<p>昨天在图书馆。</p>', createdAt: NOW - 6000 },
        { id: 'e3', character: '林深见露', date: '2026-12-24', content: '<p>林深见露写下的内容。</p>', createdAt: NOW - 7000 },
        { id: 'e4', character: '奈奈', date: '2026-12-24', content: '<p>奈奈写下的内容。</p>', createdAt: NOW - 8000 },
      ],
    }, NOW);
    card.modules.diary = seeded;
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(DiaryView);
    try {
      app.mount(host);
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-app"]')).not.toBeNull();

      // 角色卡：联系人顺序；默认选中第一个；角标 count 正确。
      const roleButtons = Array.from(host.querySelectorAll('[data-sp-test="diary-characters"] [role="option"]'));
      expect(roleButtons).toHaveLength(3);
      expect(roleButtons.map(el => el.getAttribute('data-character-name'))).toEqual(['沐遇露', '林深见露', '奈奈']);
      expect(host.querySelector('[data-sp-test="diary-character-沐遇露"]')!.getAttribute('aria-selected')).toBe('true');
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('沐遇露的日记');
      expect(host.querySelector('[data-sp-test="diary-list-count"]')!.textContent).toContain('共 2 篇');
      let items = Array.from(host.querySelectorAll('[data-sp-test="diary-item"]'));
      expect(items).toHaveLength(2);
      expect(items[0]!.textContent).toContain('第一篇');
      expect(items[0]!.textContent).toContain('☀️ 晴 / 18℃');
      expect(items[0]!.textContent).toContain('内容： 今天很开心，这是秘密。');

      // 切换角色：列表/篇数随之变化；没有日记的角色仍能选中（这里 3 位都有）。
      (host.querySelector('[data-sp-test="diary-character-林深见露"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('林深见露的日记');
      expect(host.querySelector('[data-sp-test="diary-list-count"]')!.textContent).toContain('共 1 篇');
      expect(host.querySelectorAll('[data-sp-test="diary-item"]')).toHaveLength(1);
      expect(host.querySelector('[data-sp-test="diary-empty"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="diary-item"]')!.textContent).toContain('林深见露写下的内容。');
      (host.querySelector('[data-sp-test="diary-character-沐遇露"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-count"]')!.textContent).toContain('共 2 篇');

      // 打开第一篇详情：日期 / 天气 / 标题 / 富文本 / 涂黑可揭开再盖回。
      (host.querySelectorAll('[data-sp-test="diary-item"]')[0] as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-detail"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-detail"]')!.getAttribute('data-diary-id')).toBe('e1');
      expect(host.querySelector('[data-sp-test="diary-detail-date"]')!.textContent).toBe('2026年12月24日');
      expect(host.querySelector('[data-sp-test="diary-detail-weather"]')!.textContent).toBe('☀️ 晴 / 18℃');
      expect(host.querySelector('[data-sp-test="diary-detail-title"]')!.textContent).toBe('第一篇');
      expect(host.querySelector('[data-sp-test="diary-detail-content"]')!.textContent).toContain('今天很开心，这是秘密。');
      expect(host.querySelector('[data-sp-test="diary-collection"]')).toBeNull();
      const censored = host.querySelector('[data-sp-test="diary-censored"]') as HTMLElement;
      expect(censored.textContent).toBe('这是秘密');
      expect(censored.classList.contains('is-revealed')).toBe(false);
      censored.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-censored"]')!.classList.contains('is-revealed')).toBe(true);
      (host.querySelector('[data-sp-test="diary-censored"]') as HTMLElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-censored"]')!.classList.contains('is-revealed')).toBe(false);

      // 返回列表再打开，涂黑恢复盖住；编辑只改标题/天气时旧版 span 样式保留。
      (host.querySelector('[data-sp-test="diary-detail-back"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list"]')).not.toBeNull();
      (host.querySelectorAll('[data-sp-test="diary-item"]')[0] as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-censored"]')!.classList.contains('is-revealed')).toBe(false);
      (host.querySelector('[data-sp-test="diary-edit"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-form"]')).not.toBeNull();
      expect((host.querySelector('[data-sp-test="diary-form-title"]') as HTMLInputElement).value).toBe('第一篇');
      expect((host.querySelector('[data-sp-test="diary-form-weather"]') as HTMLInputElement).value).toBe('☀️ 晴 / 18℃');
      expect((host.querySelector('[data-sp-test="diary-form-character"]') as HTMLSelectElement).value).toBe('沐遇露');
      await enterField(host.querySelector('[data-sp-test="diary-form-title"]'), '改过的标题');
      await enterField(host.querySelector('[data-sp-test="diary-form-weather"]'), '🌧 雨 / 12℃');
      (host.querySelector('[data-sp-test="diary-form-save"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-form"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="diary-detail-title"]')!.textContent).toBe('改过的标题');
      expect(host.querySelector('[data-sp-test="diary-detail-weather"]')!.textContent).toBe('🌧 雨 / 12℃');
      expect(host.querySelector('[data-sp-test="diary-detail-content"]')!.textContent).toContain('今天很开心，这是秘密。');
      let state = phoneStore.state!.modules.diary as DiaryState;
      let entry = state.entries.find(item => item.id === 'e1')!;
      expect(entry).toMatchObject({ title: '改过的标题', weather: '🌧 雨 / 12℃', origin: 'ai', date: '2026-12-24' });
      expect(entry.content).toContain('<span class="highlight">很开心</span>');
      expect(entry.content).toContain('<span class="censored">这是秘密</span>');

      // 删除：行内二次确认，取消不删，确认后列表与状态同步减少。
      (host.querySelector('[data-sp-test="diary-delete"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-delete-confirm"]')).not.toBeNull();
      (host.querySelector('[data-sp-test="diary-delete-cancel"]') as HTMLButtonElement).click();
      await nextTick();
      expect((phoneStore.state!.modules.diary as DiaryState).entries).toHaveLength(4);
      (host.querySelector('[data-sp-test="diary-delete"]') as HTMLButtonElement).click();
      await nextTick();
      (host.querySelector('[data-sp-test="diary-delete-confirm-btn"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-detail"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="diary-list-count"]')!.textContent).toContain('共 1 篇');
      expect(host.querySelectorAll('[data-sp-test="diary-item"]')).toHaveLength(1);
      expect(host.querySelector('[data-sp-test="diary-item"]')!.textContent).toContain('昨天在图书馆。');
      state = phoneStore.state!.modules.diary as DiaryState;
      expect(state.entries.map(item => item.id).sort()).toEqual(['e2', 'e3', 'e4']);

      // 「生成最新日记」：不是空白假按钮——打开本地撰写表单，保存后写入 state 并自动打开详情。
      expect(host.querySelector('[data-sp-test="diary-generate-latest"]')).not.toBeNull();
      (host.querySelector('[data-sp-test="diary-generate-latest"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-form"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-ai-note"]')!.textContent).toContain('本地撰写 · 不调用外部 AI');
      expect(host.querySelector('[data-sp-test="diary-ai-note"]')!.textContent).toContain('不调用外部 AI');
      expect((host.querySelector('[data-sp-test="diary-form-character"]') as HTMLSelectElement).value).toBe('沐遇露');
      // 空正文直接保存：行内校验错误，不新增。
      (host.querySelector('[data-sp-test="diary-form-save"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-form-error"]')!.textContent).toBe('请填写日记内容');
      expect((phoneStore.state!.modules.diary as DiaryState).entries).toHaveLength(3);
      await enterField(host.querySelector('[data-sp-test="diary-form-content"]'), '本地写的第一段\n本地写的第二段');
      await enterField(host.querySelector('[data-sp-test="diary-form-weather"]'), '☁️ 多云 / 15℃');
      await enterField(host.querySelector('[data-sp-test="diary-form-title"]'), '本地新日记');
      await enterField(host.querySelector('[data-sp-test="diary-form-collection-name"]'), '电影票根');
      await enterField(host.querySelector('[data-sp-test="diary-form-collection-desc"]'), '看完电影留下的');
      (host.querySelector('[data-sp-test="diary-form-save"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-form"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="diary-detail"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-detail-title"]')!.textContent).toBe('本地新日记');
      expect(host.querySelector('[data-sp-test="diary-detail-weather"]')!.textContent).toBe('☁️ 多云 / 15℃');
      expect(host.querySelector('[data-sp-test="diary-detail-content"]')!.textContent).toContain('本地写的第一段');
      expect(host.querySelector('[data-sp-test="diary-detail-content"]')!.textContent).toContain('本地写的第二段');
      expect(host.querySelector('[data-sp-test="diary-collection-name"]')!.textContent).toBe('电影票根');
      expect(host.querySelector('[data-sp-test="diary-collection-desc"]')!.textContent).toBe('看完电影留下的');

      state = phoneStore.state!.modules.diary as DiaryState;
      expect(state.entries).toHaveLength(4);
      const local = state.entries.find(item => item.origin === 'local')!;
      expect(local).toMatchObject({
        character: '沐遇露', title: '本地新日记', weather: '☁️ 多云 / 15℃', origin: 'local',
        content: '<p>本地写的第一段</p><p>本地写的第二段</p>',
        collection: { name: '电影票根', desc: '看完电影留下的' },
      });
      expect(local.id).toMatch(/^diary-/);
      expect(host.querySelector('[data-sp-test="diary-detail"]')!.getAttribute('data-diary-id')).toBe(local.id);
      // 其它角色的日记不受影响。
      expect(state.entries.filter(item => item.character === '林深见露')).toHaveLength(1);
      expect(state.entries.filter(item => item.character === '奈奈')).toHaveLength(1);

      // 返回列表：本地新日记最新，排在最前；角色角标与篇数同步。
      (host.querySelector('[data-sp-test="diary-detail-back"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-count"]')!.textContent).toContain('共 2 篇');
      const listed = Array.from(host.querySelectorAll('[data-sp-test="diary-item"]'));
      expect(listed).toHaveLength(2);
      expect(listed[0]!.textContent).toContain('本地新日记');
      expect(listed[0]!.textContent).toContain('☁️ 多云 / 15℃');
      expect(listed[1]!.textContent).toContain('昨天在图书馆。');
      expect(host.querySelector('[data-sp-test="diary-character-沐遇露"]')!.textContent).toContain('2');
      expect(host.querySelector('[data-sp-test="diary-character-林深见露"]')!.textContent).toContain('1');
      // 底部仍有「复制给主 AI 的提示词」真实入口，不伪装已调用 AI。
      expect(host.querySelector('[data-sp-test="diary-copy-prompt"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-new"]')).not.toBeNull();
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('shows the empty states when there are no characters or no entries, without fake generation', async () => {
    const noCharacters = makeCard();
    noCharacters.profile.contacts = [];
    phoneStore.state = noCharacters;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(DiaryView);
    try {
      app.mount(host);
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-no-characters"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-no-characters"]')!.textContent).toContain('暂无角色');
      expect(host.querySelector('[data-sp-test="diary-generate-latest"]')).toBeNull();

      // 有一个联系人但没有日记：显示「该角色暂无日记」；生成按钮仍真实存在，点开是本地撰写表单。
      const empty = makeCard();
      empty.profile.contacts = [{ id: 'c1', name: '沐遇露', nickname: '沐遇露', avatar: '', roleCode: 1 }] as CardState['profile']['contacts'];
      phoneStore.state = empty;
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-empty"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-empty"]')!.textContent).toContain('该角色暂无日记');
      expect(host.querySelector('[data-sp-test="diary-list-count"]')!.textContent).toContain('共 0 篇');
      const gen = host.querySelector('[data-sp-test="diary-generate-latest"]') as HTMLButtonElement | null;
      expect(gen).not.toBeNull();
      gen!.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-form"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-ai-note"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="diary-form-copy-prompt"]')).not.toBeNull();
    } finally {
      app.unmount();
      host.remove();
    }
  });
});
