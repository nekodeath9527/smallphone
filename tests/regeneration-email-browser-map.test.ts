import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ingestPhoneAppContentFromText,
  resetAppContentCaptureState,
} from '../src/app/app-content-capture';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import { phoneModules } from '../src/modules/registry';
import {
  archiveEmail,
  createDemoEmailState,
  createEmptyEmailState,
  markAllEmailsRead,
  normalizeEmailRecord,
  sendEmail,
  setEmailRead,
  toggleEmailStar,
  unarchiveEmail,
  type EmailState,
} from '../src/modules/email/view-model';
import {
  DEMO_BROWSER_RESULTS,
  applyLocalSearch,
  localSearchBrowser,
  normalizeBrowserResult,
  toggleBrowserBookmark,
  type BrowserState,
} from '../src/modules/browser/view-model';
import {
  buildMapViewModel,
  createInitialMapState,
  setMapNote,
  type MapSnapshot,
  type MapState,
} from '../src/modules/map/view-model';
import { createDemoBrowserState } from './fixtures/browser-demo';

const PLAIN_TEXT = '这一段是重新生成后的纯剧情正文，不再包含任何手机应用内容块。';

function fakeState(): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as CardState;
}

function appBlock(type: string, payload: unknown): string {
  return `<phone_${snakeType(type)}>${JSON.stringify(payload)}</phone_${snakeType(type)}>`;
}

function withBlocks(...blocks: string[]): string {
  return ['普通剧情正文。', ...blocks].join('\n\n');
}

function mail(id: string, title: string, overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id,
    sender: { name: `发件人 ${id}`, email: `${id}@example.test` },
    date: '2026年12月24日',
    time: '10:00',
    title,
    preview: `${title}预览`,
    content: `${title}正文`,
    read: false,
    starred: false,
    ...overrides,
  };
}

function page(id: string, title: string, url: string, overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    title,
    url,
    source: 'AI 校园报',
    preview: `${title}预览`,
    content: `${title}正文`,
    ...overrides,
  };
}

function readEmail(): EmailState {
  return (phoneStore.state!.modules as Record<string, EmailState>).email!;
}

function readBrowser(): BrowserState {
  return (phoneStore.state!.modules as Record<string, BrowserState>).browser!;
}

function readMap(): MapState {
  return (phoneStore.state!.modules as Record<string, MapState>).map!;
}

beforeEach(() => {
  phoneStore.state = fakeState();
  phoneStore.character = null;
  resetAppContentCaptureState();
});

afterEach(() => {
  phoneStore.state = null;
  stopStore();
});

function snakeType(value: string): string {
  return value.replace(/([A-Z])/g, '_$1').toLowerCase();
}

describe('email · 同层重生成对账', () => {
  it('同层内容变更：旧 AI 邮件被撤销、新 AI 邮件写入；来源取自捕获上下文且跨层互不影响', () => {
    phoneStore.state!.modules.email = createEmptyEmailState(1);
    const v1 = withBlocks(
      appBlock('email', {
        date: '2026年12月24日',
        time: '21:00',
        emails: [mail('e-old-1', '旧邮件一'), mail('e-old-2', '旧邮件二')],
      }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-e', floor: 2 });
    expect(first).toMatchObject({ applied: 1, appliedTypes: ['email'], reset: 0 });
    let es = readEmail();
    expect(es.emails.map(item => item.id).sort()).toEqual(['e-old-1', 'e-old-2']);
    for (const item of es.emails) {
      expect(item.origin).toBe('ai');
      expect(item.source).toMatchObject({ chatId: 'chat-e', floor: 2 });
      expect(item.source?.blockHash).toBeTruthy();
    }
    const oldSourceHash = es.emails[0]!.source!.blockHash;

    // 同聊天另一楼层：重生成楼层 2 时不能被误删。
    const other = ingestPhoneAppContentFromText(
      withBlocks(appBlock('email', { date: '2026年12月24日', emails: [mail('e-floor-3', '其他楼层的邮件')] })),
      { chatId: 'chat-e', floor: 3 },
    );
    expect(other.applied).toBe(1);

    const v2 = withBlocks(appBlock('email', { date: '2026年12月24日', emails: [mail('e-new', '重生成后的新邮件')] }));
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-e', floor: 2 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    es = readEmail();
    expect(es.emails.map(item => item.id).sort()).toEqual(['e-floor-3', 'e-new']);
    const newMail = es.emails.find(item => item.id === 'e-new')!;
    expect(newMail.source).toMatchObject({ chatId: 'chat-e', floor: 2 });
    expect(newMail.source?.blockHash).not.toBe(oldSourceHash);
    expect(es.emails.some(item => item.id === 'e-old-1' || item.id === 'e-old-2')).toBe(false);

    // 重复回扫幂等。
    const before = JSON.stringify(es);
    const again = ingestPhoneAppContentFromText(v2, { chatId: 'chat-e', floor: 2 });
    expect(again).toMatchObject({ applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(readEmail())).toBe(before);
  });

  it('本地已读/星标/归档 pin、本地发件、demo 与无来源旧数据在块删除后保留；AI 联系人种子被清理', () => {
    const initial = createDemoEmailState(1000);
    const legacy = normalizeEmailRecord({
      id: 'legacy-ai',
      sender: { name: '旧来源', email: 'legacy@example.test' },
      date: '2026年12月20日',
      time: '10:00',
      title: '无来源旧 AI 邮件',
      content: '旧数据',
    })!;
    expect(legacy.origin).toBe('ai');
    expect(legacy.source).toBeUndefined();
    phoneStore.state!.modules.email = {
      ...initial,
      emails: [...initial.emails, legacy],
      contacts: [{ name: '旧联系人', email: 'legacy-contact@example.test' }],
    };

    const v1 = withBlocks(
      appBlock('email', {
        date: '2026年12月24日',
        emails: [mail('e-touch', '需要保留的互动邮件'), mail('e-plain', '未互动的旧邮件')],
        contacts: [{ name: 'AI 临时联系人', email: 'temp-ai@example.test' }],
      }),
    );
    ingestPhoneAppContentFromText(v1, { chatId: 'chat-e', floor: 2 });
    let es = readEmail();
    expect(es.emails).toHaveLength(7); // 4 fixture + 1 legacy + 2 AI
    expect(es.contacts.find(item => item.email === 'temp-ai@example.test')?.source).toMatchObject({ chatId: 'chat-e', floor: 2 });

    // 本地互动：已读 → 星标 → 归档 → 取消归档，全部标记 localTouched。
    es = setEmailRead(es, 'e-touch', true, 6000);
    es = toggleEmailStar(es, 'e-touch', 6001);
    es = archiveEmail(es, 'e-touch', 6002);
    es = unarchiveEmail(es, 'e-touch', 6003);
    expect(es.emails.find(item => item.id === 'e-touch')).toMatchObject({
      read: true,
      starred: true,
      archived: false,
      localTouched: true,
    });
    const sent = sendEmail(
      es,
      { to: '张鹏 <zp@example.test>', subject: '本地发出的邮件', body: '周六见' },
      { now: 7000, me: { name: '老猫', email: 'me@example.test' } },
    );
    expect(sent.ok).toBe(true);
    if (!sent.ok) throw new Error('sendEmail failed');
    es = sent.state;
    phoneStore.state!.modules.email = es;
    const sentId = sent.email.id;

    // 同层重生成：未互动 AI 邮件与 AI 联系人被清；互动邮件 pin；本地/演示/无来源旧数据保留。
    const v2 = withBlocks(appBlock('email', { date: '2026年12月24日', emails: [mail('e-new', '重生成后的新邮件')] }));
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-e', floor: 2 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    es = readEmail();
    const ids = es.emails.map(item => item.id);
    expect(ids).not.toContain('e-plain');
    expect(ids).toContain('e-new');
    expect(ids).toContain('e-touch');
    expect(ids).toContain('legacy-ai');
    expect(ids).toContain(sentId);
    expect(es.emails.filter(item => item.id.startsWith('mail-fixture-'))).toHaveLength(4);
    expect(es.emails).toHaveLength(8); // 4 demo + legacy + pinned + sent + new
    const pinned = es.emails.find(item => item.id === 'e-touch')!;
    expect(pinned).toMatchObject({ origin: 'ai', read: true, starred: true, archived: false, localTouched: true });
    expect(pinned.source).toBeUndefined();
    expect(es.emails.find(item => item.id === sentId)?.origin).toBe('local');
    expect(es.contacts.map(item => item.email)).toEqual(['legacy-contact@example.test']);

    // 纯文本删除块：清掉当前层 AI 邮件，pin / 本地 / 演示 / 无来源旧数据保留。
    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-e', floor: 2 });
    expect(cleared.reset).toBe(1);
    es = readEmail();
    const idsAfter = es.emails.map(item => item.id);
    expect(idsAfter).not.toContain('e-new');
    expect(idsAfter).toContain('e-touch');
    expect(idsAfter).toContain('legacy-ai');
    expect(idsAfter).toContain(sentId);
    expect(es.emails.filter(item => item.id.startsWith('mail-fixture-'))).toHaveLength(4);
    expect(es.emails.find(item => item.id === 'e-touch')).toMatchObject({ read: true, starred: true, localTouched: true });
    expect(es.emails.find(item => item.id === sentId)?.origin).toBe('local');
    expect(es.emails).toHaveLength(7); // 4 demo + legacy + pinned + sent

    const before = JSON.stringify(es);
    const again = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-e', floor: 2 });
    expect(again).toMatchObject({ blocks: 0, reset: 0 });
    expect(JSON.stringify(readEmail())).toBe(before);
  });

  it('AI payload 自带的 origin/source/localTouched 不可信：强制 AI 来源并写入真实来源，重生成时仍被撤销', () => {
    phoneStore.state!.modules.email = createEmptyEmailState(1);
    const forged = mail('e-forged', '伪造来源的邮件', {
      origin: 'local',
      localTouched: true,
      source: { chatId: 'evil-chat', floor: 99, blockHash: 'forged-hash' },
    });
    const v1 = withBlocks(appBlock('email', { date: '2026年12月24日', emails: [forged] }));
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-e', floor: 5 });
    expect(first.applied).toBe(1);
    let es = readEmail();
    const record = es.emails[0]!;
    expect(record.origin).toBe('ai');
    expect(record.localTouched).not.toBe(true);
    expect(record.source).toMatchObject({ chatId: 'chat-e', floor: 5 });
    expect(record.source?.blockHash).not.toBe('forged-hash');

    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-e', floor: 5 });
    expect(cleared.reset).toBe(1);
    es = readEmail();
    expect(es.emails).toHaveLength(0);
  });

  it('同层两个同类型 email 块：各自保留；重生成一起对账，纯文本后全部清空', () => {
    phoneStore.state!.modules.email = createEmptyEmailState(1);
    const v1 = withBlocks(
      appBlock('email', { date: '2026年12月24日', emails: [mail('multi-old-a', '旧多块 A')] }),
      appBlock('email', { date: '2026年12月24日', emails: [mail('multi-old-b', '旧多块 B')] }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-multi', floor: 4 });
    expect(first).toMatchObject({ blocks: 2, applied: 2, reset: 0 });
    let es = readEmail();
    expect(es.emails.map(item => item.id).sort()).toEqual(['multi-old-a', 'multi-old-b']);
    expect(new Set(es.emails.map(item => item.source?.blockHash)).size).toBe(2);
    for (const item of es.emails) expect(item.source).toMatchObject({ chatId: 'chat-multi', floor: 4 });

    const v2 = withBlocks(
      appBlock('email', { date: '2026年12月25日', emails: [mail('multi-new-a', '新多块 A')] }),
      appBlock('email', { date: '2026年12月25日', emails: [mail('multi-new-b', '新多块 B')] }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-multi', floor: 4 });
    expect(second).toMatchObject({ reset: 2, applied: 2 });
    es = readEmail();
    expect(es.emails.map(item => item.id).sort()).toEqual(['multi-new-a', 'multi-new-b']);
    expect(es.appliedHashes).toHaveLength(2);

    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-multi', floor: 4 });
    expect(cleared.reset).toBe(2);
    expect(readEmail().emails).toHaveLength(0);
  });

  it('markAllEmailsRead 只为实际改动的邮件标记 localTouched', () => {
    const base = createEmptyEmailState(1);
    const es: EmailState = {
      ...base,
      emails: [
        normalizeEmailRecord({ id: 'ai-unread', sender: '甲', subject: '未读', content: 'x', date: '2026年12月23日', time: '10:00', read: false })!,
        normalizeEmailRecord({ id: 'ai-read', sender: '乙', subject: '已读', content: 'x', date: '2026年12月23日', time: '10:01', read: true })!,
      ],
    };
    const marked = markAllEmailsRead(es, 5000);
    expect(marked.changed).toBe(1);
    expect(marked.state.emails.find(item => item.id === 'ai-unread')).toMatchObject({ read: true, localTouched: true });
    expect(marked.state.emails.find(item => item.id === 'ai-read')?.localTouched).toBeUndefined();
  });
});

describe('browser · 同层重生成对账', () => {
  it('同层内容变更：旧 AI 结果与旧 AI 搜索消失、新内容写入真实来源；重复回扫幂等', () => {
    const v1 = withBlocks(
      appBlock('browser', {
        date: '2026年12月24日',
        time: '21:00',
        query: '秋日祭',
        results: [
          page('old-1', '旧结果一', 'https://ai.example.test/old-1'),
          page('old-2', '旧结果二', 'https://ai.example.test/old-2'),
        ],
      }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-b', floor: 3 });
    expect(first).toMatchObject({ applied: 1, appliedTypes: ['browser'], reset: 0 });
    let bs = readBrowser();
    expect(bs.results.map(item => item.title).sort()).toEqual(['旧结果一', '旧结果二']);
    for (const result of bs.results) {
      expect(result.origin).toBe('ai');
      expect(result.source).toBe('AI 校园报'); // source 仍是站点名，不被 provenance 污染
      expect(result.sourceMeta).toMatchObject({ chatId: 'chat-b', floor: 3 });
      expect(result.aiSource).toEqual(result.sourceMeta);
      expect(result.sourceMeta?.blockHash).toBeTruthy();
    }
    const oldHash = bs.results[0]!.sourceMeta!.blockHash;
    expect(bs.searches).toHaveLength(1);
    expect(bs.searches[0]).toMatchObject({ query: '秋日祭', source: 'ai', sourceRef: { chatId: 'chat-b', floor: 3, blockHash: oldHash } });
    expect(bs.searches[0]!.resultIds).toEqual(bs.results.map(item => item.id));

    const v2 = withBlocks(
      appBlock('browser', {
        date: '2026年12月24日',
        query: '新学园祭',
        results: [page('new-1', '新结果一', 'https://ai.example.test/new-1')],
      }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-b', floor: 3 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    bs = readBrowser();
    expect(bs.results.map(item => item.title)).toEqual(['新结果一']);
    expect(bs.results[0]!.sourceMeta).toMatchObject({ chatId: 'chat-b', floor: 3 });
    expect(bs.results[0]!.sourceMeta?.blockHash).not.toBe(oldHash);
    expect(bs.searches.map(item => item.query)).toEqual(['新学园祭']);
    expect(bs.searches[0]).toMatchObject({ source: 'ai', sourceRef: { chatId: 'chat-b', floor: 3 } });
    expect(bs.searches[0]!.sourceRef?.blockHash).toBe(bs.results[0]!.sourceMeta?.blockHash);

    const before = JSON.stringify(bs);
    const again = ingestPhoneAppContentFromText(v2, { chatId: 'chat-b', floor: 3 });
    expect(again).toMatchObject({ applied: 0, skipped: 1, reset: 0 });
    expect(JSON.stringify(readBrowser())).toBe(before);
  });

  it('本地收藏书签、本地搜索、demo 结果与无来源旧数据保留；其它搜索的 resultIds 剔除被删结果', () => {
    const legacyResult = normalizeBrowserResult(
      {
        id: 'legacy-web',
        title: '无来源旧页面',
        url: 'https://legacy.example.test/a',
        content: '旧页面正文内容',
        source: '旧站',
      },
      { origin: 'ai', savedAt: 1000 },
    )!;
    expect(legacyResult.origin).toBe('ai');
    expect(legacyResult.sourceMeta).toBeUndefined();
    const initial = createDemoBrowserState(1000);
    phoneStore.state!.modules.browser = {
      ...initial,
      results: [...initial.results, legacyResult],
      searches: [
        {
          id: 'legacy-search',
          query: '旧查询',
          normalizedQuery: '旧查询',
          resultIds: ['legacy-web'],
          at: 999,
          date: '2026年12月20日',
          time: '10:00',
          source: 'ai',
        },
      ],
    };

    const v1 = withBlocks(
      appBlock('browser', {
        date: '2026年12月24日',
        time: '21:00',
        query: '秋日祭',
        results: [page('old-1', '古树猫咖旧页面', 'https://ai.example.test/old-1', { preview: '猫咖与古树的旧页面' })],
      }),
    );
    ingestPhoneAppContentFromText(v1, { chatId: 'chat-b', floor: 3 });
    let bs = readBrowser();
    const oldRecord = bs.results.find(item => item.url === 'https://ai.example.test/old-1')!;
    expect(oldRecord).toBeTruthy();
    const oldId = oldRecord.id;

    // 本地收藏：快照进 bookmarks。
    bs = toggleBrowserBookmark(bs, oldRecord, 5000);
    expect(bs.bookmarks.map(item => item.id)).toEqual([oldId]);

    // 本地搜索（source local，无 sourceRef）：命中的结果包含待删除 AI 结果与显式 seed 的夹具结果。
    const local = applyLocalSearch(bs, '猫咖', 5100);
    bs = local.state;
    const localSearch = bs.searches.find(item => item.normalizedQuery === '猫咖')!;
    expect(localSearch).toMatchObject({ source: 'local' });
    expect(localSearch.sourceRef).toBeUndefined();
    expect(localSearch.resultIds).toContain(oldId);
    expect(localSearch.resultIds.some(id => id.startsWith('browser-fixture'))).toBe(true);
    phoneStore.state!.modules.browser = bs;

    const v2 = withBlocks(
      appBlock('browser', {
        date: '2026年12月24日',
        time: '22:00',
        query: '新学园祭',
        results: [page('new-1', '新学园祭页面', 'https://ai.example.test/new-1')],
      }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-b', floor: 3 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    bs = readBrowser();
    expect(bs.results.map(item => item.id)).not.toContain(oldId);
    expect(bs.results.some(item => item.title === '新学园祭页面')).toBe(true);
    expect(bs.results.find(item => item.id === 'legacy-web')).toBeTruthy();
    // 收藏快照不随原结果删除而消失。
    expect(bs.bookmarks).toHaveLength(1);
    expect(bs.bookmarks[0]).toMatchObject({ id: oldId, title: '古树猫咖旧页面' });
    // 本地搜索保留，失效 resultId 被剔除，夹具 ids 保留。
    const keptLocal = bs.searches.find(item => item.normalizedQuery === '猫咖')!;
    expect(keptLocal).toMatchObject({ source: 'local' });
    expect(keptLocal.sourceRef).toBeUndefined();
    expect(keptLocal.resultIds).not.toContain(oldId);
    expect(keptLocal.resultIds.some(id => id.startsWith('browser-fixture'))).toBe(true);
    // 无来源旧搜索保留；被删的旧 AI 搜索消失；新 AI 搜索带 sourceRef。
    expect(bs.searches.find(item => item.id === 'legacy-search')).toMatchObject({ source: 'ai', resultIds: ['legacy-web'] });
    expect(bs.searches.some(item => item.query === '秋日祭')).toBe(false);
    expect(bs.searches.find(item => item.query === '新学园祭')).toMatchObject({ source: 'ai', sourceRef: { chatId: 'chat-b', floor: 3 } });
    // 0.2.5：运行时不再内置演示索引；旧常量已清空，夹具结果只来自显式 seed 的 state.results。
    expect(DEMO_BROWSER_RESULTS).toEqual([]);
    expect(localSearchBrowser(bs, '后门猫咖').some(item => item.origin === 'demo')).toBe(false);
    expect(localSearchBrowser(createDemoBrowserState(1000), '后门猫咖').some(item => item.origin === 'ai')).toBe(true);

    // 纯文本删除块：清掉当前层 AI，保留本地/无来源数据。
    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-b', floor: 3 });
    expect(cleared.reset).toBe(1);
    bs = readBrowser();
    expect(bs.results.map(item => item.id)).toEqual([...initial.results.map(item => item.id), 'legacy-web']);
    expect(bs.searches).toHaveLength(2);
    expect(bs.searches.map(item => item.normalizedQuery)).toEqual(expect.arrayContaining(['猫咖', '旧查询']));
    expect(bs.searches.find(item => item.normalizedQuery === '猫咖')?.source).toBe('local');
    expect(bs.searches.find(item => item.id === 'legacy-search')?.resultIds).toEqual(['legacy-web']);
    expect(bs.bookmarks.map(item => item.id)).toEqual([oldId]);

    const before = JSON.stringify(bs);
    const again = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-b', floor: 3 });
    expect(again).toMatchObject({ blocks: 0, reset: 0 });
    expect(JSON.stringify(readBrowser())).toBe(before);
  });

  it('同层两个同类型 browser 块：各自结果与搜索保留；重生成一并替换，纯文本后全部清空', () => {
    const v1 = withBlocks(
      appBlock('browser', {
        date: '2026年12月24日',
        query: '多块查询 A',
        results: [page('multi-old-a', '旧多块 A', 'https://ai.example.test/multi-old-a')],
      }),
      appBlock('browser', {
        date: '2026年12月24日',
        query: '多块查询 B',
        results: [page('multi-old-b', '旧多块 B', 'https://ai.example.test/multi-old-b')],
      }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-multi', floor: 6 });
    expect(first).toMatchObject({ blocks: 2, applied: 2, reset: 0 });
    let bs = readBrowser();
    expect(bs.results.map(item => item.title).sort()).toEqual(['旧多块 A', '旧多块 B']);
    expect(bs.searches.map(item => item.query).sort()).toEqual(['多块查询 A', '多块查询 B']);
    expect(new Set(bs.results.map(item => item.sourceMeta?.blockHash)).size).toBe(2);
    for (const result of bs.results) expect(result.sourceMeta).toMatchObject({ chatId: 'chat-multi', floor: 6 });
    for (const search of bs.searches) expect(search.sourceRef).toMatchObject({ chatId: 'chat-multi', floor: 6 });

    const v2 = withBlocks(
      appBlock('browser', {
        date: '2026年12月25日',
        query: '新多块查询 A',
        results: [page('multi-new-a', '新多块 A', 'https://ai.example.test/multi-new-a')],
      }),
      appBlock('browser', {
        date: '2026年12月25日',
        query: '新多块查询 B',
        results: [page('multi-new-b', '新多块 B', 'https://ai.example.test/multi-new-b')],
      }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-multi', floor: 6 });
    expect(second).toMatchObject({ reset: 2, applied: 2 });
    bs = readBrowser();
    expect(bs.results.map(item => item.title).sort()).toEqual(['新多块 A', '新多块 B']);
    expect(bs.searches.map(item => item.query).sort()).toEqual(['新多块查询 A', '新多块查询 B']);

    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-multi', floor: 6 });
    expect(cleared.reset).toBe(2);
    bs = readBrowser();
    expect(bs.results).toEqual([]);
    expect(bs.searches).toEqual([]);
  });

  it('AI payload 伪造的 origin/sourceMeta/aiSource 被忽略：source 仍为站点名，真实来源由捕获上下文写入并按它撤销', () => {
    const v1 = withBlocks(
      appBlock('browser', {
        date: '2026年12月24日',
        query: '伪造查询',
        results: [
          {
            title: '伪造来源页面',
            url: 'https://ai.example.test/forged',
            source: '真实站点名',
            content: '页面正文',
            origin: 'demo',
            sourceMeta: { chatId: 'evil', floor: 99, blockHash: 'forged-hash' },
            aiSource: { chatId: 'evil', floor: 99, blockHash: 'forged-hash' },
          },
        ],
      }),
    );
    ingestPhoneAppContentFromText(v1, { chatId: 'chat-b', floor: 7 });
    let bs = readBrowser();
    const record = bs.results[0]!;
    expect(record.origin).toBe('ai');
    expect(record.source).toBe('真实站点名');
    expect(record.sourceMeta).toMatchObject({ chatId: 'chat-b', floor: 7 });
    expect(record.sourceMeta?.blockHash).not.toBe('forged-hash');
    expect(record.aiSource).toEqual(record.sourceMeta);
    expect(bs.searches[0]!.sourceRef).toMatchObject({ chatId: 'chat-b', floor: 7 });
    expect(bs.searches[0]!.sourceRef?.blockHash).not.toBe('forged-hash');

    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-b', floor: 7 });
    expect(cleared.reset).toBe(1);
    bs = readBrowser();
    expect(bs.results).toHaveLength(0);
    expect(bs.searches).toHaveLength(0);
  });
});

describe('map · 同层重生成对账', () => {
  it('同层内容变更替换 AI 快照并写真实来源；本地收藏/探索/笔记/位置保留；纯文本清空快照', () => {
    phoneStore.state!.modules.map = {
      ...createInitialMapState(1000),
      favorites: ['旧地点', '新地点'],
      explored: ['旧地点'],
      notes: { 旧地点: { text: '奶茶店排队', updatedAt: 900 } },
      myLocation: '旧地点',
    };
    const v1 = withBlocks(
      appBlock('map', {
        mapName: '旧地图',
        date: '2026年12月24日',
        time: '08:00',
        locations: { 旧地点: { description: '旧描述', status: '旧状态' } },
        characters: { 旧角色: { location: '旧地点', status: '旧状态' } },
        events: [{ title: '旧事件', description: '旧', time: '09:00' }],
      }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-m', floor: 4 });
    expect(first).toMatchObject({ applied: 1, appliedTypes: ['map'], reset: 0 });
    let ms = readMap();
    expect(ms.snapshot?.mapName).toBe('旧地图');
    expect(ms.snapshot?.source).toBe('ai');
    expect(ms.snapshot?.sourceMeta).toMatchObject({ chatId: 'chat-m', floor: 4 });
    expect(ms.snapshot?.aiSource).toEqual(ms.snapshot?.sourceMeta);
    expect(ms.snapshot?.places.map(place => place.name)).toEqual(['旧地点']);
    expect(ms.snapshot?.characters.map(char => char.name)).toEqual(['旧角色']);
    const oldHash = ms.snapshot!.sourceMeta!.blockHash;
    expect(ms.favorites).toEqual(['旧地点', '新地点']);
    expect(ms.explored).toEqual(['旧地点']);
    expect(ms.notes['旧地点']).toEqual({ text: '奶茶店排队', updatedAt: 900 });
    expect(ms.myLocation).toBe('旧地点');

    const v2 = withBlocks(
      appBlock('map', {
        mapName: '新地图',
        date: '2026年12月25日',
        time: '09:00',
        locations: { 新地点: { description: '新描述', status: '新状态' } },
        characters: { 新角色: { location: '新地点', status: '新状态' } },
        events: [{ title: '新事件', description: '新', time: '10:00' }],
      }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-m', floor: 4 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    ms = readMap();
    expect(ms.snapshot?.mapName).toBe('新地图');
    expect(ms.snapshot?.places.map(place => place.name)).toEqual(['新地点']);
    expect(ms.snapshot?.characters.map(char => char.name)).toEqual(['新角色']);
    expect(ms.snapshot?.sourceMeta).toMatchObject({ chatId: 'chat-m', floor: 4 });
    expect(ms.snapshot?.sourceMeta?.blockHash).not.toBe(oldHash);
    expect(ms.snapshot?.aiSource).toEqual(ms.snapshot?.sourceMeta);
    expect(ms.favorites).toEqual(['旧地点', '新地点']);
    expect(ms.explored).toEqual(['旧地点']);
    expect(ms.notes['旧地点']).toEqual({ text: '奶茶店排队', updatedAt: 900 });
    expect(ms.myLocation).toBe('旧地点');

    // 纯文本删除块：snapshot 清空回到卡内/空地图；本地字段全部保留。
    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-m', floor: 4 });
    expect(cleared.reset).toBe(1);
    ms = readMap();
    expect(ms.snapshot).toBeNull();
    expect(ms.favorites).toEqual(['旧地点', '新地点']);
    expect(ms.explored).toEqual(['旧地点']);
    expect(ms.notes['旧地点']).toEqual({ text: '奶茶店排队', updatedAt: 900 });
    expect(ms.myLocation).toBe('旧地点');
    const model = buildMapViewModel(phoneStore.state);
    expect(model.hasSnapshot).toBe(false);
    expect(model.favorites).toEqual(['旧地点', '新地点']);
    expect(model.myLocation).toBe('旧地点');

    const before = JSON.stringify(ms);
    const again = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-m', floor: 4 });
    expect(again).toMatchObject({ blocks: 0, reset: 0 });
    expect(JSON.stringify(readMap())).toBe(before);
  });

  it('同层两个 map 块按顺序重放：新全量快照 + 局部合并生效，旧内容整体消失', () => {
    const v1 = withBlocks(
      appBlock('map', {
        mapName: '双块地图',
        locations: { 甲地: { description: '甲', status: '甲状态' } },
        characters: { 甲角色: { location: '甲地', status: '在甲地' } },
      }),
      appBlock('map', {
        mapName: '双块地图·改',
        characters: { 乙角色: { location: '甲地', status: '在乙处' } },
      }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-multi', floor: 5 });
    expect(first).toMatchObject({ blocks: 2, applied: 2, reset: 0 });
    let ms = readMap();
    expect(ms.snapshot?.mapName).toBe('双块地图·改');
    expect(ms.snapshot?.places.map(place => place.name)).toEqual(['甲地']);
    expect(ms.snapshot?.characters.map(char => char.name).sort()).toEqual(['乙角色', '甲角色'].sort());
    expect(ms.snapshot?.sourceMeta).toMatchObject({ chatId: 'chat-multi', floor: 5 });
    expect(ms.snapshot?.aiSource).toEqual(ms.snapshot?.sourceMeta);
    const oldHash = ms.snapshot!.sourceMeta!.blockHash;

    const v2 = withBlocks(
      appBlock('map', {
        mapName: '双块新地图',
        locations: { 乙地: { description: '乙', status: '乙状态' } },
        characters: { 丙角色: { location: '乙地', status: '在乙地' } },
      }),
      appBlock('map', {
        mapName: '双块新地图·终',
        characters: { 丁角色: { location: '乙地', status: '在丁处' } },
      }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-multi', floor: 5 });
    expect(second).toMatchObject({ reset: 2, applied: 2 });
    ms = readMap();
    expect(ms.snapshot?.mapName).toBe('双块新地图·终');
    expect(ms.snapshot?.places.map(place => place.name)).toEqual(['乙地']);
    expect(ms.snapshot?.characters.map(char => char.name).sort()).toEqual(['丁角色', '丙角色'].sort());
    expect(ms.snapshot?.characters.some(char => char.name === '甲角色' || char.name === '乙角色')).toBe(false);
    expect(ms.snapshot?.sourceMeta).toMatchObject({ chatId: 'chat-multi', floor: 5 });
    expect(ms.snapshot?.sourceMeta?.blockHash).not.toBe(oldHash);

    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-multi', floor: 5 });
    expect(cleared.reset).toBe(2);
    ms = readMap();
    expect(ms.snapshot).toBeNull();
    expect(ms.appliedHashes).toEqual([]);
  });

  it('无来源旧地图快照不被撤销：同层纯文本重置时保留旧 snapshot 与本地字段', () => {
    const v1 = withBlocks(appBlock('map', { mapName: '旧版无来源地图', locations: { 旧地点: { description: '旧' } } }));
    ingestPhoneAppContentFromText(v1, { chatId: 'chat-m', floor: 8 });
    let ms = readMap();
    expect(ms.snapshot?.sourceMeta).toMatchObject({ chatId: 'chat-m', floor: 8 });
    // 模拟 0.2.0 迁移来的无来源快照（保留展示字段 source:'ai'）。
    const legacySnapshot: MapSnapshot = { ...ms.snapshot! };
    delete legacySnapshot.sourceMeta;
    delete legacySnapshot.aiSource;
    phoneStore.state!.modules.map = {
      ...ms,
      snapshot: legacySnapshot,
      favorites: ['旧地点'],
      explored: ['旧地点'],
      notes: { 旧地点: { text: '旧笔记', updatedAt: 1 } },
      myLocation: '旧地点',
    };
    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-m', floor: 8 });
    expect(cleared.reset).toBe(1);
    ms = readMap();
    expect(ms.snapshot?.mapName).toBe('旧版无来源地图');
    expect(ms.snapshot?.source).toBe('ai');
    expect(ms.snapshot?.sourceMeta).toBeUndefined();
    expect(ms.snapshot?.aiSource).toBeUndefined();
    expect(ms.favorites).toEqual(['旧地点']);
    expect(ms.explored).toEqual(['旧地点']);
    expect(ms.notes['旧地点']).toEqual({ text: '旧笔记', updatedAt: 1 });
    expect(ms.myLocation).toBe('旧地点');
  });

  it('本地地图互动（收藏/已探索/笔记/我的位置）在快照重生成后仍可保留', () => {
    const v1 = withBlocks(appBlock('map', { mapName: '地图一', locations: { 图书馆: { description: '安静' } } }));
    ingestPhoneAppContentFromText(v1, { chatId: 'chat-interact', floor: 10 });
    let ms = readMap();
    ms = { ...ms, favorites: ['图书馆'], explored: ['图书馆'], myLocation: '图书馆' };
    ms = setMapNote(ms, '图书馆', '靠窗第三排有阳光', 2000);
    phoneStore.state!.modules.map = ms;

    const v2 = withBlocks(appBlock('map', { mapName: '地图二', locations: { 图书馆: { description: '重新装修了' } } }));
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-interact', floor: 10 });
    expect(second).toMatchObject({ reset: 1, applied: 1 });
    ms = readMap();
    expect(ms.snapshot?.mapName).toBe('地图二');
    expect(ms.snapshot?.places[0]?.description).toBe('重新装修了');
    expect(ms.favorites).toEqual(['图书馆']);
    expect(ms.explored).toEqual(['图书馆']);
    expect(ms.myLocation).toBe('图书馆');
    expect(ms.notes['图书馆']?.text).toBe('靠窗第三排有阳光');
  });
});

describe('多模块同层混合对账', () => {
  it('同一层的 email + browser + map 块在重生成/纯文本时一起对账，本地互动跨模块各自保留', () => {
    phoneStore.state!.modules.email = createEmptyEmailState(1);
    const v1 = withBlocks(
      appBlock('email', { date: '2026年12月24日', emails: [mail('mix-mail-old', '混合旧邮件'), mail('mix-mail-local', '混合本地互动邮件')] }),
      appBlock('browser', {
        date: '2026年12月24日',
        query: '混合旧查询',
        results: [page('mix-old', '混合旧网页', 'https://ai.example.test/mix-old')],
      }),
      appBlock('map', { mapName: '混合旧地图', locations: { 混合旧地点: { description: '旧' } } }),
    );
    const first = ingestPhoneAppContentFromText(v1, { chatId: 'chat-all', floor: 9 });
    expect(first).toMatchObject({ blocks: 3, applied: 3 });
    expect(first.appliedTypes).toEqual(['email', 'browser', 'map']);

    // 本地互动：邮件标星；网页收藏；地图写笔记。
    let es = readEmail();
    es = toggleEmailStar(es, 'mix-mail-local', 3000);
    phoneStore.state!.modules.email = es;
    let bs = readBrowser();
    const oldPage = bs.results[0]!;
    bs = toggleBrowserBookmark(bs, oldPage, 3001);
    phoneStore.state!.modules.browser = bs;
    let ms = readMap();
    ms = setMapNote(ms, '混合旧地点', '本地笔记', 3002);
    phoneStore.state!.modules.map = ms;

    const v2 = withBlocks(
      appBlock('email', { date: '2026年12月25日', emails: [mail('mix-mail-new', '混合新邮件')] }),
      appBlock('browser', {
        date: '2026年12月25日',
        query: '混合新查询',
        results: [page('mix-new', '混合新网页', 'https://ai.example.test/mix-new')],
      }),
      appBlock('map', { mapName: '混合新地图', locations: { 混合新地点: { description: '新' } } }),
    );
    const second = ingestPhoneAppContentFromText(v2, { chatId: 'chat-all', floor: 9 });
    expect(second).toMatchObject({ reset: 3, applied: 3 });
    es = readEmail();
    expect(es.emails.map(item => item.id)).toEqual(['mix-mail-new', 'mix-mail-local']);
    expect(es.emails.find(item => item.id === 'mix-mail-local')).toMatchObject({ starred: true, localTouched: true });
    expect(es.emails.find(item => item.id === 'mix-mail-local')?.source).toBeUndefined();
    bs = readBrowser();
    expect(bs.results.map(item => item.title)).toEqual(['混合新网页']);
    expect(bs.searches.map(item => item.query)).toEqual(['混合新查询']);
    expect(bs.bookmarks[0]).toMatchObject({ title: '混合旧网页' });
    ms = readMap();
    expect(ms.snapshot?.mapName).toBe('混合新地图');
    expect(ms.snapshot?.places.map(place => place.name)).toEqual(['混合新地点']);
    expect(ms.notes['混合旧地点']?.text).toBe('本地笔记');

    const cleared = ingestPhoneAppContentFromText(PLAIN_TEXT, { chatId: 'chat-all', floor: 9 });
    expect(cleared).toMatchObject({ blocks: 0, reset: 3 });
    es = readEmail();
    expect(es.emails.map(item => item.id)).toEqual(['mix-mail-local']);
    bs = readBrowser();
    expect(bs.results).toEqual([]);
    expect(bs.searches).toEqual([]);
    expect(bs.bookmarks[0]).toMatchObject({ title: '混合旧网页' });
    ms = readMap();
    expect(ms.snapshot).toBeNull();
    expect(ms.notes['混合旧地点']?.text).toBe('本地笔记');
  });

  it('email / browser / map 三个 default 模块都在 registry 里挂载了 resetSource', () => {
    for (const id of ['email', 'browser', 'map'] as const) {
      const found = phoneModules.find(module => module.id === id);
      expect(found, `缺少模块 ${id}`).toBeTruthy();
      expect(typeof found?.resetSource, `${id}.resetSource`).toBe('function');
      expect(typeof found?.ingest, `${id}.ingest`).toBe('function');
    }
  });

  it('楼层未知（floor null）时仍写入来源元数据，且重复回扫只做旧版指纹去重、不触发 reset', () => {
    phoneStore.state!.modules.email = createEmptyEmailState(1);
    const text = withBlocks(
      appBlock('email', { date: '2026年12月24日', emails: [mail('null-mail', '未知楼层邮件')] }),
      appBlock('browser', {
        date: '2026年12月24日',
        query: '未知楼层查询',
        results: [page('null-page', '未知楼层网页', 'https://ai.example.test/null-page')],
      }),
      appBlock('map', { mapName: '未知楼层地图', locations: { 未知地点: { description: '未知' } } }),
    );
    const first = ingestPhoneAppContentFromText(text, { chatId: 'chat-null' });
    expect(first).toMatchObject({ blocks: 3, applied: 3, reset: 0 });
    const es = readEmail();
    expect(es.emails[0]!.source).toMatchObject({ chatId: 'chat-null', floor: null });
    const bs = readBrowser();
    expect(bs.results[0]!.sourceMeta).toMatchObject({ chatId: 'chat-null', floor: null });
    expect(bs.searches[0]!.sourceRef).toMatchObject({ chatId: 'chat-null', floor: null });
    const ms = readMap();
    expect(ms.snapshot?.sourceMeta).toMatchObject({ chatId: 'chat-null', floor: null });

    const before = JSON.stringify({ email: es, browser: bs, map: ms });
    const again = ingestPhoneAppContentFromText(text, { chatId: 'chat-null' });
    expect(again).toMatchObject({ blocks: 3, applied: 0, skipped: 3, reset: 0 });
    expect(JSON.stringify({ email: readEmail(), browser: readBrowser(), map: readMap() })).toBe(before);
  });
});
