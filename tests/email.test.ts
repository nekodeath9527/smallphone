import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import { stringify as yamlStringify } from 'yaml';
import EmailView from '../src/modules/email/View.vue';
import { ingestEmailContent } from '../src/modules/email/ingest';
import { ingestPhoneAppContentFromText } from '../src/app/app-content-capture';
import {
  archiveEmail,
  buildReplyDraft,
  createDemoEmailState,
  createEmptyEmailState,
  createInitialEmailState,
  createEmailUiState,
  deleteEmail,
  getEmailById,
  getEmailSendError,
  markAllEmailsRead,
  normalizeEmailRecord,
  normalizeEmailState,
  openEmailRecord,
  selectArchiveEmails,
  selectContactThread,
  selectEmailContacts,
  selectEmailStats,
  selectInboxEmails,
  sendEmail,
  setEmailRead,
  switchEmailTab,
  toggleEmailStar,
  unarchiveEmail,
  updateEmailSettings,
  type EmailState,
} from '../src/modules/email/view-model';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import { phoneStore } from '../src/app/store';

const PROFILE = {
  user: { id: 'user', name: '老猫', nickname: '老猫', email: 'me@example.test', avatar: '' },
  contacts: [
    { id: 'myl', name: '沐遇露', nickname: '遇露', email: 'mylu@example.com', avatar: '' },
    { id: 'hyy', name: '胡月月', nickname: '月月', email: 'hyy@example.com', avatar: '' },
    { id: 'jpp', name: '橘泡泡', nickname: '柑橘味泡泡', email: 'jpp@example.com', avatar: '' },
  ],
  groups: [],
};

function makeCard(emailState?: unknown): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '老猫', nickname: '老猫', avatar: '', email: 'me@example.test', bio: '', state: '', phoneBg: '', chatListBg: '', font: '', roleCode: 0 },
      contacts: [],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: emailState === undefined ? {} : { email: emailState },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
}

function makeCtx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'email',
    attrs: {},
    chatId: 'chat-1',
    floor: 3,
    messageHash: 'message-hash',
    blockHash: 'block-hash-1',
    timestamp: 1766500000000,
    ...overrides,
  };
}

const readState = (state: CardState): EmailState => (state.modules as Record<string, EmailState>).email!;

describe('email · normalize / demo', () => {
  it('运行时初始状态为空邮箱：createInitialEmailState / normalize(undefined) 都不播种演示邮件', () => {
    const fresh = createInitialEmailState(1000);
    expect(fresh.emails).toEqual([]);
    expect(fresh.emails.filter(item => item.origin === 'demo')).toHaveLength(0);
    expect(selectEmailStats(fresh)).toMatchObject({ inbox: 0, unread: 0, starred: 0, archived: 0, sent: 0 });
    expect(fresh.settings).toMatchObject({ signature: '', autoRead: true, pageSize: 10 });
    expect(JSON.stringify(fresh)).not.toMatch(/沐遇露|胡月月|张鹏|摄影社|秋日祭|海临二中/);

    const fallback = normalizeEmailState(undefined, 1000);
    expect(fallback.emails).toEqual([]);
    expect(fallback.emails).toEqual(fresh.emails);
  });

  it('显式演示夹具 createDemoEmailState：4 封、1 未读、1 星标，并带真实附件信息', () => {
    const state = createDemoEmailState(1000);
    expect(state.emails).toHaveLength(4);
    // 测试夹具本身不是旧 demo 数据（origin ai / mail-fixture-*），可正常通过 normalize。
    expect(state.emails.every(item => item.origin === 'ai')).toBe(true);
    expect(normalizeEmailState(state).emails).toHaveLength(4);
    expect(selectEmailStats(state)).toMatchObject({ inbox: 4, unread: 1, starred: 1, archived: 0, sent: 0 });
    const bookstore = state.emails.find(item => item.subject === '周末书店的计划');
    expect(bookstore?.sender).toBe('沐遇露');
    expect(bookstore?.read).toBe(false);
    expect(bookstore?.starred).toBe(true);
    expect(bookstore?.attachment).toMatchObject({ name: '想买的书单.txt', size: '2 KB' });
    expect(state.settings).toMatchObject({ signature: '', autoRead: true, pageSize: 10 });
    // 初始按时间倒序：20:48 > 20:15 > 18:30 > 17:05
    expect(selectInboxEmails(state).items.map(item => item.time)).toEqual(['20:48', '20:15', '18:30', '17:05']);
  });

  it('normalize 旧对象 sender:{name,email}+title 与新扁平 sender/email/subject 都映射为扁平记录', () => {
    const old = normalizeEmailRecord({
      id: 'm1',
      sender: { name: '张沐遇露', email: 'zml@example.test' },
      date: '2026年12月23日',
      time: '21:10',
      title: '旧格式邮件',
      preview: '旧预览',
      read: false,
      starred: true,
      content: '第一行\n第二行',
      attachment: { name: 'a.txt', size: '1 KB', desc: '说明' },
    });
    expect(old).toMatchObject({
      id: 'm1',
      sender: '张沐遇露',
      senderEmail: 'zml@example.test',
      subject: '旧格式邮件',
      preview: '旧预览',
      read: false,
      starred: true,
      content: '第一行\n第二行',
      attachment: { name: 'a.txt', size: '1 KB', desc: '说明' },
    });
    expect(old?.timestamp).toBeGreaterThan(0);

    const flat = normalizeEmailRecord({
      sender: '胡月月',
      email: 'yueyue@example.test',
      subject: '新格式邮件',
      preview: '新预览',
      content: '正文',
      time: '21:20',
      read: 'false',
      starred: 'true',
      attachment: { name: 'b.txt', size: '3 KB' },
    }, { fallbackDate: '2026年12月23日' });
    expect(flat).toMatchObject({
      sender: '胡月月',
      senderEmail: 'yueyue@example.test',
      subject: '新格式邮件',
      preview: '新预览',
      content: '正文',
      time: '21:20',
      date: '2026年12月23日',
      read: false,
      starred: true,
      attachment: { name: 'b.txt', size: '3 KB', desc: '' },
    });
    expect(flat?.id).toMatch(/^mail-/);
  });

  it('坏数据兜底：非对象/坏 schema 回退空邮箱；合法空 emails 保留为空；坏邮件项被跳过', () => {
    expect(normalizeEmailState('坏数据').emails).toEqual([]);
    expect(normalizeEmailState({ schemaVersion: 9, emails: [] }).emails).toEqual([]);
    expect(normalizeEmailState({ schemaVersion: 1, emails: 'nope' }).emails).toEqual([]);

    const empty = normalizeEmailState({ schemaVersion: 1, emails: [] });
    expect(empty.emails).toEqual([]);
    expect(normalizeEmailState({ schemaVersion: 1, emails: [] }).settings).toMatchObject({ autoRead: true, pageSize: 10 });

    const mixed = normalizeEmailState({
      schemaVersion: 1,
      emails: [null, 'bad', 42, { subject: '只有主题' }, { sender: { name: '张鹏' }, content: '有正文' }],
    });
    expect(mixed.emails.length).toBe(2);
    expect(mixed.emails.map(item => item.subject)).toContain('只有主题');
    // 缺字段：主题补默认、附件 null、read/starred 默认 false
    const onlySubject = mixed.emails.find(item => item.subject === '只有主题');
    expect(onlySubject).toMatchObject({ sender: '', read: false, starred: false, archived: false, attachment: null });
    expect(onlySubject?.preview).toBe('');
    expect(normalizeEmailRecord(null)).toBeNull();
    expect(normalizeEmailRecord({})).toBeNull();
  });

  it('附件字符串 / 数组 / 缺名 / null 都安全归一', () => {
    expect(normalizeEmailRecord({ subject: 'a', attachment: '书单.txt' })?.attachment).toEqual({ name: '书单.txt', size: '', desc: '' });
    expect(normalizeEmailRecord({ subject: 'a', attachment: null })?.attachment).toBeNull();
    expect(normalizeEmailRecord({ subject: 'a', attachment: [] })?.attachment).toBeNull();
    expect(normalizeEmailRecord({ subject: 'a', attachment: [{ name: 'x.pdf', size: '9 MB' }] })?.attachment).toMatchObject({ name: 'x.pdf', size: '9 MB' });
    expect(normalizeEmailRecord({ subject: 'a', attachment: { size: '2 KB' } })?.attachment).toMatchObject({ name: '附件', size: '2 KB' });
    expect(normalizeEmailRecord({ subject: 'a', size: '2 KB', attachmentName: '清单.csv' })?.attachment).toMatchObject({ name: '清单.csv', size: '2 KB' });
  });
});

describe('email · 列表 / 搜索 / 筛选 / 分页', () => {
  it('收件箱排序、搜索（主题/发件人/正文，大小写不敏感）、筛选与未读计数', () => {
    const state = createDemoEmailState(1000);
    expect(selectInboxEmails(state, { query: '书店' }).items.map(item => item.subject)).toEqual(['周末书店的计划']);
    expect(selectInboxEmails(state, { query: '沐遇露' }).items).toHaveLength(1);
    expect(selectInboxEmails(state, { query: '晚霞' }).items.map(item => item.subject)).toEqual(['摄影社秋日祭征稿']);
    expect(selectInboxEmails(state, { query: '秋日祭' }).items.length).toBeGreaterThanOrEqual(2);
    expect(selectInboxEmails(state, { query: '不存在的词' }).items).toEqual([]);

    expect(selectInboxEmails(state, { filter: 'unread' }).items.map(item => item.id)).toEqual(['mail-fixture-bookstore']);
    expect(selectInboxEmails(state, { filter: 'starred' }).items.map(item => item.id)).toEqual(['mail-fixture-bookstore']);
    expect(selectInboxEmails(state, { filter: 'sent' }).items).toEqual([]);
    expect(selectInboxEmails(state).unreadCount).toBe(1);
    expect(selectInboxEmails(state, { filter: 'unread', query: '摄影' }).items).toEqual([]);
  });

  it('分页：按 settings.pageSize 切页并夹取页码；超页返回最后一页', () => {
    const state = createDemoEmailState(1000);
    const pageSize = updateEmailSettings(state, { pageSize: 5 });
    // 4 封 + 补 3 封
    const emails = [
      ...pageSize.emails,
      normalizeEmailRecord({ id: 'extra-1', sender: '甲', subject: '补充一', content: '内容', date: '2026年12月22日', time: '10:00' })!,
      normalizeEmailRecord({ id: 'extra-2', sender: '乙', subject: '补充二', content: '内容', date: '2026年12月22日', time: '11:00' })!,
      normalizeEmailRecord({ id: 'extra-3', sender: '丙', subject: '补充三', content: '内容', date: '2026年12月22日', time: '12:00' })!,
    ];
    const seven = { ...pageSize, emails };
    const p1 = selectInboxEmails(seven, { pageSize: 5, page: 1 });
    expect(p1.total).toBe(7);
    expect(p1.items).toHaveLength(5);
    expect(p1.totalPages).toBe(2);
    const p2 = selectInboxEmails(seven, { pageSize: 5, page: 2 });
    expect(p2.items).toHaveLength(2);
    expect(selectInboxEmails(seven, { pageSize: 5, page: 99 }).page).toBe(2);
    expect(selectInboxEmails(seven, { pageSize: 5, page: -3 }).page).toBe(1);
    expect(selectInboxEmails(seven, { pageSize: 5, page: 1 }).items[0]?.id).toBe('mail-fixture-bookstore');
  });
});

describe('email · 已读 / 星标 / 归档 / 删除', () => {
  it('打开邮件：autoRead=true 自动已读，autoRead=false 保持未读；手动切换与未读计数正确', () => {
    const state = createDemoEmailState(1000);
    const opened = openEmailRecord(state, 'mail-fixture-bookstore', { now: 5000 });
    expect(getEmailById(opened, 'mail-fixture-bookstore')?.read).toBe(true);
    expect(selectInboxEmails(opened, { filter: 'unread' }).items).toEqual([]);
    expect(selectEmailStats(opened).unread).toBe(0);

    const manualOff = updateEmailSettings(state, { autoRead: false });
    const unread = openEmailRecord(manualOff, 'mail-fixture-bookstore', { now: 5000 });
    expect(unread).toBe(manualOff);
    expect(getEmailById(unread, 'mail-fixture-bookstore')?.read).toBe(false);
    expect(selectEmailStats(unread).unread).toBe(1);

    const marked = setEmailRead(unread, 'mail-fixture-bookstore', true, 6000);
    expect(getEmailById(marked, 'mail-fixture-bookstore')?.read).toBe(true);
    const backUnread = setEmailRead(marked, 'mail-fixture-bookstore', false, 7000);
    expect(getEmailById(backUnread, 'mail-fixture-bookstore')?.read).toBe(false);
    expect(markAllEmailsRead(unread, 8000).changed).toBe(1);
    expect(markAllEmailsRead(opened, 8000).changed).toBe(0);
    // 已发送不进入未读计数
    const withSent = sendEmail(state, { to: '张鹏 <zhangpeng@example.test>', subject: '好的', body: '周六见' }, { now: 9000, me: { name: '老猫', email: 'me@example.test' } });
    expect(withSent.ok).toBe(true);
    if (withSent.ok) expect(selectEmailStats(withSent.state).unread).toBe(1);
  });

  it('星标切换持久在记录上；已读/星标/归档不会被同 id 的 AI 重发覆盖（见 ingest）', () => {
    const state = createDemoEmailState(1000);
    const toggled = toggleEmailStar(state, 'mail-fixture-notice', 2000);
    expect(getEmailById(toggled, 'mail-fixture-notice')?.starred).toBe(true);
    expect(selectInboxEmails(toggled, { filter: 'starred' }).items.map(item => item.id).sort()).toEqual(['mail-fixture-bookstore', 'mail-fixture-notice']);
    const again = toggleEmailStar(toggled, 'mail-fixture-notice', 3000);
    expect(getEmailById(again, 'mail-fixture-notice')?.starred).toBe(false);
    // 不修改入参
    expect(getEmailById(state, 'mail-fixture-notice')?.starred).toBe(false);
  });

  it('归档 / 取消归档 / 删除：归档离开收件箱进入归档列表，未读计数不含归档；删除彻底移除', () => {
    const state = createDemoEmailState(1000);
    const archived = archiveEmail(state, 'mail-fixture-bookstore', 2000);
    expect(selectInboxEmails(archived).items.map(item => item.id)).not.toContain('mail-fixture-bookstore');
    expect(selectArchiveEmails(archived).map(item => item.id)).toEqual(['mail-fixture-bookstore']);
    expect(selectEmailStats(archived)).toMatchObject({ inbox: 3, archived: 1, unread: 0, starred: 0 });
    expect(getEmailById(archived, 'mail-fixture-bookstore')?.starred).toBe(true);
    // 归档操作幂等（已归档不再变）
    expect(archiveEmail(archived, 'mail-fixture-bookstore', 2500)).toBe(archived);

    const restored = unarchiveEmail(archived, 'mail-fixture-bookstore', 3000);
    expect(selectArchiveEmails(restored)).toEqual([]);
    expect(selectInboxEmails(restored).items.map(item => item.id)).toContain('mail-fixture-bookstore');
    expect(unarchiveEmail(restored, 'mail-fixture-bookstore', 3500)).toBe(restored);

    const deleted = deleteEmail(archived, 'mail-fixture-bookstore', 4000);
    expect(getEmailById(deleted, 'mail-fixture-bookstore')).toBeNull();
    expect(selectArchiveEmails(deleted)).toEqual([]);
    expect(deleteEmail(deleted, 'not-exist', 5000)).toBe(deleted);
    expect(selectArchiveEmails(state, '秋日祭').map(item => item.id)).toEqual([]);
  });
});

describe('email · 写邮件 / 回复 / 签名', () => {
  it('写邮件校验：收件人、主题、正文必填；失败返回 error 且 state 不变', () => {
    const state = createDemoEmailState(1000);
    expect(getEmailSendError({ to: '', subject: '主题', body: '正文' })).toBe('请填写收件人');
    expect(getEmailSendError({ to: 'a@b.test', subject: '   ', body: '正文' })).toBe('请填写邮件主题');
    expect(getEmailSendError({ to: 'a@b.test', subject: '主题', body: '  ' })).toBe('请填写邮件正文');
    expect(getEmailSendError({ to: 'a@b.test', subject: '主题', body: '正文' })).toBe('');

    const r1 = sendEmail(state, { to: '', subject: '主题', body: '正文' }, { now: 9000 });
    expect(r1).toMatchObject({ ok: false, error: '请填写收件人' });
    if (!r1.ok) expect(r1.state).toBe(state);
    const r2 = sendEmail(state, { to: 'a@b.test', subject: '', body: '正文' }, { now: 9000 });
    expect(r2).toMatchObject({ ok: false, error: '请填写邮件主题' });
    const r3 = sendEmail(state, { to: 'a@b.test', subject: '主题', body: ' ' }, { now: 9000 });
    expect(r3).toMatchObject({ ok: false, error: '请填写邮件正文' });
  });

  it('发送成功：写入「已发送」本地记录（持久化于 state），预览取正文首行，签名附在正文末尾', () => {
    const base = updateEmailSettings(createDemoEmailState(1000), { signature: '老猫 · 来自小手机' });
    const result = sendEmail(
      base,
      { to: '胡月月 <yueyue@example.test>', subject: '周六书店见面', body: '周六下午三点见。\n我会早点到。', inReplyTo: 'mail-fixture-bookstore' },
      { now: 1766500000000, me: { name: '老猫', email: 'me@example.test' }, contacts: selectEmailContacts(base, PROFILE) },
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const sent = result.email;
    expect(sent).toMatchObject({
      direction: 'sent',
      sender: '老猫',
      senderEmail: 'me@example.test',
      toName: '胡月月',
      toEmail: 'yueyue@example.test',
      subject: '周六书店见面',
      preview: '周六下午三点见。',
      read: true,
      archived: false,
      origin: 'local',
      inReplyTo: 'mail-fixture-bookstore',
    });
    expect(sent.content).toBe('周六下午三点见。\n我会早点到。\n\n—— 老猫 · 来自小手机');
    expect(sent.id).toMatch(/^mail-sent-/);
    expect(result.state.emails[0]?.id).toBe(sent.id);
    expect(selectInboxEmails(result.state, { filter: 'sent' }).items.map(item => item.id)).toEqual([sent.id]);
    // 原始 state 未被修改
    expect(base.emails.find(item => item.id === sent.id)).toBeUndefined();
    // 收件人只写名字也能从联系人里解析出邮箱
    const byName = sendEmail(base, { to: '胡月月', subject: '再约', body: '明天见' }, {
      now: 1766500001000,
      me: { name: '老猫', email: 'me@example.test' },
      contacts: selectEmailContacts(base, PROFILE),
    });
    expect(byName.ok).toBe(true);
    if (byName.ok) expect(byName.email).toMatchObject({ toName: '胡月月', toEmail: 'hyy@example.com' });
    // 无签名时正文不带附加段
    const plain = sendEmail(createDemoEmailState(1000), { to: '自由输入的人', subject: '你好', body: '你好呀' }, { now: 1766500002000 });
    expect(plain.ok).toBe(true);
    if (plain.ok) {
      expect(plain.email.toName).toBe('自由输入的人');
      expect(plain.email.toEmail).toBe('');
      expect(plain.email.content).toBe('你好呀');
    }
  });

  it('回复预填：收件人=原发件人，主题加「回复：」前缀（不重复加），并带 inReplyTo', () => {
    const state = createDemoEmailState(1000);
    const original = getEmailById(state, 'mail-fixture-bookstore')!;
    const draft = buildReplyDraft(original);
    expect(draft).toEqual({
      to: '沐遇露 <mylu@example.test>',
      subject: '回复：周末书店的计划',
      inReplyTo: 'mail-fixture-bookstore',
    });
    const already = { ...original, subject: '回复：周末书店的计划' };
    expect(buildReplyDraft(already).subject).toBe('回复：周末书店的计划');
    const re = { ...original, subject: 'Re: 周末书店的计划' };
    expect(buildReplyDraft(re).subject).toBe('Re: 周末书店的计划');
    const sent = { ...original, direction: 'sent' as const, toName: '胡月月', toEmail: 'yueyue@example.test', subject: '约书店' };
    expect(buildReplyDraft(sent)).toMatchObject({ to: '胡月月 <yueyue@example.test>', subject: '回复：约书店', inReplyTo: original.id });
  });

  it('设置持久化：signature / autoRead / pageSize 更新；非法 pageSize 回退 10；未变化返回原引用', () => {
    const state = createDemoEmailState(1000);
    const signed = updateEmailSettings(state, { signature: '  老猫 · 来自小手机  ', pageSize: 5, autoRead: false }, 2000);
    expect(signed.settings).toEqual({ signature: '老猫 · 来自小手机', autoRead: false, pageSize: 5 });
    expect(signed.updatedAt).toBe(2000);
    expect(updateEmailSettings(signed, { signature: '老猫 · 来自小手机' }, 3000)).toBe(signed);
    const badSize = updateEmailSettings(signed, { pageSize: 999 }, 4000);
    expect(badSize.settings.pageSize).toBe(10);
    expect(normalizeEmailState(signed).settings).toEqual({ signature: '老猫 · 来自小手机', autoRead: false, pageSize: 5 });
    // 过长签名截断
    const long = updateEmailSettings(state, { signature: 'x'.repeat(500) }, 5000);
    expect(long.settings.signature.length).toBe(200);
  });
});

describe('email · 联系人聚合', () => {
  it('卡内联系人 + AI 邮箱联系人 + 邮件往来合并去重，点联系人看往来', () => {
    const base = createEmptyEmailState(1000);
    const withMail: EmailState = {
      ...base,
      contacts: [{ name: '胡月月', email: 'yueyue@example.test' }],
      emails: [
        normalizeEmailRecord({ id: 'in-1', sender: { name: '沐遇露', email: 'mylu@example.test' }, subject: '来自演示邮箱', content: '你好', date: '2026年12月23日', time: '20:48', read: false })!,
        normalizeEmailRecord({ id: 'in-2', sender: { name: '海临二中教务处', email: 'notice@school.example.test' }, subject: '通知', content: '周知', date: '2026年12月23日', time: '18:30', read: true })!,
        normalizeEmailRecord({ id: 'sent-1', direction: 'sent', sender: '老猫', senderEmail: 'me@example.test', to: '胡月月', toEmail: 'hyy@example.com', subject: '摄影社征稿', content: '我会投稿', date: '2026年12月23日', time: '20:30', read: true })!,
      ],
    };
    const contacts = selectEmailContacts(withMail, PROFILE);
    // 我（老猫 / me@example.test）不进入联系人
    expect(contacts.some(item => item.name === '老猫' || item.email === 'me@example.test')).toBe(false);
    // 沐遇露 按姓名合并（邮箱不同）成一个联系人，两个邮箱都保留，往来 1 封
    const myl = contacts.filter(item => item.name === '沐遇露');
    expect(myl).toHaveLength(1);
    expect(myl[0]?.emails).toEqual(['mylu@example.com', 'mylu@example.test']);
    expect(myl[0]).toMatchObject({ mailCount: 1, incomingCount: 1, sentCount: 0, source: 'merged' });
    // 胡月月 卡内联系人 + AI 联系人种子 + 发出邮件合并；往来 1 封
    const hyy = contacts.filter(item => item.name === '胡月月');
    expect(hyy).toHaveLength(1);
    expect(hyy[0]?.emails).toEqual(['hyy@example.com', 'yueyue@example.test']);
    expect(hyy[0]).toMatchObject({ mailCount: 1, incomingCount: 0, sentCount: 1 });
    // 邮件往来里只有邮件的人成为联系人
    const notice = contacts.find(item => item.name === '海临二中教务处');
    expect(notice).toMatchObject({ email: 'notice@school.example.test', mailCount: 1, incomingCount: 1, sentCount: 0, source: 'email' });
    // 卡内无往来联系人仍保留
    expect(contacts.find(item => item.name === '橘泡泡')).toMatchObject({ mailCount: 0, source: 'card' });
    // 每封邮件只计入对应联系人，不重复
    expect(contacts.reduce((sum, item) => sum + item.mailCount, 0)).toBe(3);

    // 联系人往来：沐遇露的收到邮件
    const threadMyl = selectContactThread(withMail, myl[0]!);
    expect(threadMyl.map(item => item.id)).toEqual(['in-1']);
    // 胡月月的发出邮件（别名邮箱也能匹配）
    const threadHyy = selectContactThread(withMail, hyy[0]!);
    expect(threadHyy.map(item => item.id)).toEqual(['sent-1']);
  });
});

describe('email · ingest', () => {
  it('旧 YAML/JSON 结构（sender 对象 + title + id + attachment）：映射正确并落 state.modules.email', () => {
    const state = makeCard(createEmptyEmailState(1));
    const data: Record<string, unknown> = {
      date: '2026年12月23日',
      time: '21:10',
      emails: [
        {
          id: 'legacy-mail-1',
          sender: { name: '张沐遇露', email: 'zml@example.test' },
          date: '2026年12月23日',
          time: '21:10',
          title: '旧格式邮件',
          preview: '旧预览',
          read: false,
          starred: true,
          content: '第一行\n第二行',
          attachment: { name: 'a.txt', size: '1 KB', desc: '说明' },
        },
        {
          sender: { name: '张鹏', email: 'zhangpeng@example.test' },
          time: '21:05',
          title: '没有 id 的邮件',
          content: '正文',
        },
      ],
    };
    const ok = ingestEmailContent(state, data, makeCtx({ blockHash: 'bh-old' }));
    expect(ok).toBe(true);
    const next = readState(state);
    expect(next.emails).toHaveLength(2);
    const legacy = next.emails.find(item => item.id === 'legacy-mail-1')!;
    expect(legacy).toMatchObject({
      sender: '张沐遇露',
      senderEmail: 'zml@example.test',
      subject: '旧格式邮件',
      preview: '旧预览',
      read: false,
      starred: true,
      archived: false,
      attachment: { name: 'a.txt', size: '1 KB', desc: '说明' },
      origin: 'ai',
    });
    expect(legacy.timestamp).toBeGreaterThan(0);
    const noId = next.emails.find(item => item.subject === '没有 id 的邮件')!;
    expect(noId.sender).toBe('张鹏');
    expect(noId.id).toMatch(/^mail-/);
    // id 由身份稳定生成，两次 normalize 相同
    expect(normalizeEmailRecord((data.emails as Record<string, unknown>[])[1], { fallbackDate: '2026年12月23日' })?.id).toBe(noId.id);
    expect(next.appliedHashes).toContain('bh-old');
  });

  it('新扁平结构（sender 字符串 + email + subject + 根 date 兜底）与嵌套包装也能消费', () => {
    const state = makeCard(createEmptyEmailState(1));
    const data: Record<string, unknown> = {
      date: '2026年12月24日',
      emails: [
        { sender: '胡月月', email: 'yueyue@example.test', subject: '新格式', preview: '预览', content: '正文', time: '08:15', read: false, starred: false },
        { sender: '胡月月 <second@example.test>', email: 'ignored@example.test', subject: '带尖括号的发件人', content: '正文二', time: '08:20' },
      ],
    };
    expect(ingestEmailContent(state, { email: { emails: data.emails, date: data.date } }, makeCtx({ blockHash: 'bh-new' }))).toBe(true);
    const next = readState(state);
    expect(next.emails).toHaveLength(2);
    const first = next.emails.find(item => item.subject === '新格式')!;
    expect(first).toMatchObject({ sender: '胡月月', senderEmail: 'yueyue@example.test', preview: '预览', date: '2026年12月24日', time: '08:15', origin: 'ai' });
    const second = next.emails.find(item => item.subject === '带尖括号的发件人')!;
    expect(second).toMatchObject({ sender: '胡月月', senderEmail: 'second@example.test' });
    expect(second.date).toBe('2026年12月24日');
    // 只有 browser 类型不消费
    expect(ingestEmailContent(state, data, makeCtx({ type: 'browser', blockHash: 'bh-browser' }))).toBe(false);
  });

  it('幂等：同 blockHash 重复 ingest 不重复；同 id 新块重发按身份合并，保留本地已读/星标/归档', () => {
    const state = makeCard(createEmptyEmailState(1));
    const payload: Record<string, unknown> = {
      date: '2026年12月23日',
      emails: [
        { id: 'ing-1', sender: { name: '张沐遇露', email: 'zml@example.test' }, date: '2026年12月23日', time: '21:10', title: '旧标题', content: '旧正文', read: false, starred: false },
        { id: 'ing-2', sender: { name: '张鹏', email: 'zhangpeng@example.test' }, date: '2026年12月23日', time: '21:05', title: '第二封', content: '正文二', read: false, starred: true },
      ],
    };
    const ctx = makeCtx({ blockHash: 'bh-1' });
    ingestEmailContent(state, payload, ctx);
    expect(readState(state).emails).toHaveLength(2);
    ingestEmailContent(state, payload, ctx);
    expect(readState(state).emails).toHaveLength(2);
    expect(readState(state).appliedHashes.filter(item => item === 'bh-1')).toHaveLength(1);

    // 用户本地操作：标记已读、加星标、归档第二封
    const first = readState(state);
    const afterLocal = archiveEmail(toggleEmailStar(setEmailRead(first, 'ing-1', true, 6000), 'ing-1', 6001), 'ing-2', 6002);
    // 手动写回（模拟已持久化 state）
    state.modules.email = afterLocal;

    // 新块（新 hash）重发同 id：read=false/starred=false 且正文更新 → 不覆盖本地 read/starred/archived
    const updated: Record<string, unknown> = {
      date: '2026年12月23日',
      emails: [
        { id: 'ing-1', sender: { name: '张沐遇露', email: 'zml@example.test' }, date: '2026年12月23日', time: '21:10', title: '新标题', preview: '新预览', content: '新正文', read: false, starred: false, attachment: { name: 'new.pdf', size: '1 MB' } },
      ],
    };
    ingestEmailContent(state, updated, makeCtx({ blockHash: 'bh-2' }));
    const merged = readState(state).emails;
    expect(merged).toHaveLength(2);
    const one = merged.find(item => item.id === 'ing-1')!;
    expect(one).toMatchObject({
      subject: '新标题',
      preview: '新预览',
      content: '新正文',
      read: true,
      starred: true,
      archived: false,
      attachment: { name: 'new.pdf', size: '1 MB', desc: '' },
    });
    expect(merged.find(item => item.id === 'ing-2')?.archived).toBe(true);
    expect(readState(state).appliedHashes).toEqual(expect.arrayContaining(['bh-1', 'bh-2']));
  });

  it('archive / contacts / settings 字段尽量合并；坏块不抛错且不破坏已有数据', () => {
    const state = makeCard(createEmptyEmailState(1));
    const base = readState(state);
    const seeded: EmailState = {
      ...base,
      emails: [
        normalizeEmailRecord({ id: 'arc-1', sender: { name: '张鹏', email: 'zp@example.test' }, date: '2026年12月23日', time: '10:00', title: '待归档', content: '正文' })!,
        normalizeEmailRecord({ id: 'arc-2', sender: { name: '胡月月', email: 'hyy@example.test' }, date: '2026年12月23日', time: '10:05', title: '另一封', content: '正文' })!,
      ],
    };
    state.modules.email = seeded;
    const data: Record<string, unknown> = {
      date: '2026年12月23日',
      emails: [],
      archive: ['arc-1'],
      contacts: [{ name: '新朋友', email: 'newfriend@example.test' }, '张鹏 <zp2@example.test>'],
      settings: { signature: '张鹏的签名', autoRead: false, pageSize: 5 },
    };
    expect(ingestEmailContent(state, data, makeCtx({ blockHash: 'bh-meta' }))).toBe(true);
    const next = readState(state);
    expect(next.emails.find(item => item.id === 'arc-1')?.archived).toBe(true);
    expect(next.emails.find(item => item.id === 'arc-2')?.archived).toBe(false);
    expect(next.contacts).toEqual([
      { name: '新朋友', email: 'newfriend@example.test', source: { chatId: 'chat-1', floor: 3, blockHash: 'bh-meta' } },
      { name: '张鹏', email: 'zp2@example.test', source: { chatId: 'chat-1', floor: 3, blockHash: 'bh-meta' } },
    ]);
    expect(next.settings).toEqual({ signature: '张鹏的签名', autoRead: false, pageSize: 5 });
    // 非法 pageSize 不覆盖旧值
    ingestEmailContent(state, { emails: [], settings: { pageSize: 999 } }, makeCtx({ blockHash: 'bh-bad-size' }));
    expect(readState(state).settings.pageSize).toBe(5);

    // 坏块：不抛错；已处理 hash 被记录，旧数据还在
    let threw = false;
    try {
      ingestEmailContent(state, { emails: 'broken', items: [null, 1, 'x'] }, makeCtx({ blockHash: 'bh-broken' }));
    } catch {
      threw = true;
    }
    expect(threw).toBe(false);
    expect(readState(state).emails.length).toBe(2);
    expect(readState(state).appliedHashes).toContain('bh-broken');
  });

  it('整链路：主 AI 文本里的 <phone_email> YAML / JSON 经 capture 解析并交给 email ingest（含同层去重）', () => {
    phoneStore.state = makeCard(createEmptyEmailState(1));
    phoneStore.ready = true;
    phoneStore.activeModule = 'email';
    const yaml = yamlStringify({
      date: '2026年12月23日',
      time: '22:00',
      emails: [
        {
          id: 'cap-1',
          sender: { name: '张沐遇露', email: 'zml@example.test' },
          date: '2026年12月23日',
          time: '22:00',
          title: 'YAML 来信',
          preview: 'YAML 预览',
          read: false,
          starred: true,
          content: 'YAML 正文第一行\n第二行',
        },
      ],
    });
    const yamlText = `普通剧情正文。\n\n<phone_email>\n${yaml}\n</phone_email>`;
    const first = ingestPhoneAppContentFromText(yamlText, { chatId: 'chat-yaml', floor: 2 });
    expect(first.applied).toBe(1);
    expect(first.appliedTypes).toContain('email');
    let draft = (phoneStore.state!.modules as Record<string, EmailState>).email!;
    expect(draft.emails).toHaveLength(1);
    expect(draft.emails[0]).toMatchObject({
      id: 'cap-1',
      sender: '张沐遇露',
      senderEmail: 'zml@example.test',
      subject: 'YAML 来信',
      preview: 'YAML 预览',
      content: 'YAML 正文第一行\n第二行',
      read: false,
      starred: true,
      origin: 'ai',
    });
    expect(draft.appliedHashes).toHaveLength(1);

    // 同 chat + 同楼层重复扫描：capture 指纹跳过，不重复合并
    const again = ingestPhoneAppContentFromText(yamlText, { chatId: 'chat-yaml', floor: 2 });
    expect(again.applied).toBe(0);
    expect(again.skipped).toBe(1);
    expect((phoneStore.state!.modules as Record<string, EmailState>).email!.emails).toHaveLength(1);

    // JSON 新版扁平结构
    const jsonText = `<phone_email>${JSON.stringify({
      date: '2026年12月24日',
      emails: [{ sender: '胡月月', email: 'yueyue@example.test', subject: 'JSON 来信', preview: 'JSON 预览', content: 'JSON 正文', time: '08:30', read: false, starred: false }],
    })}</phone_email>`;
    const second = ingestPhoneAppContentFromText(jsonText, { chatId: 'chat-json', floor: 4 });
    expect(second.applied).toBe(1);
    expect(second.appliedTypes).toContain('email');
    draft = (phoneStore.state!.modules as Record<string, EmailState>).email!;
    expect(draft.emails).toHaveLength(2);
    expect(draft.emails.find(item => item.subject === 'JSON 来信')).toMatchObject({
      sender: '胡月月',
      senderEmail: 'yueyue@example.test',
      time: '08:30',
      origin: 'ai',
    });
    expect(draft.appliedHashes).toHaveLength(2);
    expect((phoneStore.state!.modules as Record<string, unknown>)['app-content']).toBeTruthy();
  });
});

describe('email · F7 导航与组件交互', () => {
  it('switchEmailTab：四个页签互相独立，清掉详情/联系人子弹层，保留收件箱搜索词', () => {
    const base = createEmailUiState();
    expect(base.tab).toBe('inbox');
    const inInbox = { ...base, query: '秋日祭', filter: 'unread' as const, detailId: 'mail-fixture-bookstore', contactKey: 'x', confirmDeleteId: 'y', page: 2 };
    const contacts = switchEmailTab(inInbox, 'contacts');
    expect(contacts).toMatchObject({ tab: 'contacts', detailId: null, contactKey: null, confirmDeleteId: null, page: 1, query: '秋日祭', filter: 'unread' });
    const archive = switchEmailTab(contacts, 'archive');
    expect(archive.tab).toBe('archive');
    const settings = switchEmailTab(archive, 'settings');
    expect(settings.tab).toBe('settings');
    const back = switchEmailTab(settings, 'inbox');
    expect(back).toMatchObject({ tab: 'inbox', detailId: null, page: 1 });
  });
});

let mountApp: App | null = null;
let mountEl: HTMLElement | null = null;

function mountEmail(emailState: unknown): HTMLElement {
  phoneStore.state = makeCard(emailState);
  phoneStore.activeModule = 'email';
  phoneStore.ready = true;
  mountEl = document.createElement('div');
  document.body.appendChild(mountEl);
  mountApp = createApp(EmailView);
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

describe('email · View 组件（F7 真实切页 / 写信校验与发送）', () => {
  it('F7：点击底栏 联系人 / 归档 / 设置 / 收件箱，各自显示独立页面，不返回手机首页', async () => {
    const state = createDemoEmailState(1000);
    const el = mountEmail(state);
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).not.toBeNull();
    expect(phoneStore.activeModule).toBe('email');

    click('[data-sp-test="email-tab-contacts"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-contacts"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).toBeNull();
    expect(el.querySelector('[data-sp-test="email-tab-contacts"]')?.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('[data-sp-test="email-contact-0"]')).not.toBeNull();
    expect(phoneStore.activeModule).toBe('email');

    click('[data-sp-test="email-tab-archive"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-archive"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-archive-empty"]')).not.toBeNull();

    click('[data-sp-test="email-tab-settings"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-settings"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-setting-signature"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-setting-autoread"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-setting-pagesize"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-account-email"]')?.textContent).toContain('me@example.test');
    expect(phoneStore.activeModule).toBe('email');

    click('[data-sp-test="email-tab-inbox"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-item-0"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-unread-badge"]')?.textContent).toContain('1');

    // 返回手机首页入口：底栏不是返回；顶部返回按钮才回手机首页
    click('[data-sp-test="module-back"]');
    await nextTick();
    expect(phoneStore.activeModule).toBeNull();
  });

  it('详情已读 / 星标 / 归档 / 删除确认 / 搜索筛选 + 写信校验与发送', async () => {
    const state = createDemoEmailState(1000);
    const el = mountEmail(state);
    await nextTick();

    // 打开第一封未读邮件 → 自动已读；详情页出现；unread 计数归零
    click('[data-sp-test="email-item-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-detail"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-detail-subject"]')?.textContent).toContain('周末书店的计划');
    expect(el.querySelector('[data-sp-test="email-star"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('[data-sp-test="email-attachment"]')?.textContent).toContain('想买的书单.txt');
    const stored = (phoneStore.state?.modules as Record<string, EmailState>)?.email;
    expect(stored?.emails.find(item => item.id === 'mail-fixture-bookstore')?.read).toBe(true);

    // 星标切换
    click('[data-sp-test="email-star"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-star"]')?.getAttribute('aria-pressed')).toBe('false');

    // 点回复 → compose 预填收件人/主题
    click('[data-sp-test="email-reply"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-composer"]')).not.toBeNull();
    expect((el.querySelector('[data-sp-test="email-composer-to"]') as HTMLInputElement).value).toBe('沐遇露 <mylu@example.test>');
    expect((el.querySelector('[data-sp-test="email-composer-subject"]') as HTMLInputElement).value).toBe('回复：周末书店的计划');

    // 清空主题点发送 → 校验错误
    setValue(el.querySelector('[data-sp-test="email-composer-subject"]') as HTMLInputElement, '');
    click('[data-sp-test="email-composer-send"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-composer-error"]')?.textContent).toContain('请填写邮件主题');
    expect(el.querySelector('[data-sp-test="email-composer"]')).not.toBeNull();

    // 填好发出去 → composer 关闭、进入已发送列表、持久化
    setValue(el.querySelector('[data-sp-test="email-composer-subject"]') as HTMLInputElement, '回复：周末书店的计划');
    setValue(el.querySelector('[data-sp-test="email-composer-body"]') as HTMLTextAreaElement, '好的，周六见。');
    click('[data-sp-test="email-composer-send"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-composer"]')).toBeNull();
    const afterSend = (phoneStore.state?.modules as Record<string, EmailState>)?.email;
    const sent = afterSend?.emails.find(item => item.direction === 'sent');
    expect(sent).toMatchObject({ subject: '回复：周末书店的计划', toEmail: 'mylu@example.test', content: '好的，周六见。', inReplyTo: 'mail-fixture-bookstore' });
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).not.toBeNull();
    expect(el.textContent).toContain('已发送');
    expect(el.textContent).toContain('回复：周末书店的计划');

    // 切回收件箱全部：搜索 + 打开归档 + 删除二次确认
    click('[data-sp-test="email-filter-all"]');
    await nextTick();
    setValue(el.querySelector('[data-sp-test="email-search"]') as HTMLInputElement, '晚霞');
    await nextTick();
    expect(el.querySelectorAll('[data-sp-test^="email-item-"]').length).toBe(1);
    expect(el.textContent).toContain('摄影社秋日祭征稿');
    click('[data-sp-test="email-search-clear"]');
    await nextTick();

    click('[data-sp-test="email-item-0"]');
    await nextTick();
    click('[data-sp-test="email-archive"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-detail"]')).toBeNull();
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).not.toBeNull();
    const archived = (phoneStore.state?.modules as Record<string, EmailState>)?.email?.emails.filter(item => item.archived);
    expect(archived?.some(item => item.id === 'mail-fixture-bookstore')).toBe(true);

    // 去归档里删除（二次确认）
    click('[data-sp-test="email-tab-archive"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-archive"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-archive-item-0"]')).not.toBeNull();
    click('[data-sp-test="email-archive-delete-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-delete-dialog"]')).not.toBeNull();
    click('[data-sp-test="email-delete-cancel"]');
    await nextTick();
    expect((phoneStore.state?.modules as Record<string, EmailState>)?.email?.emails.some(item => item.id === 'mail-fixture-bookstore')).toBe(true);
    click('[data-sp-test="email-archive-delete-0"]');
    await nextTick();
    click('[data-sp-test="email-delete-confirm"]');
    await nextTick();
    expect((phoneStore.state?.modules as Record<string, EmailState>)?.email?.emails.some(item => item.id === 'mail-fixture-bookstore')).toBe(false);
    expect(el.querySelector('[data-sp-test="email-archive-empty"]')).not.toBeNull();

    // 设置签名后写信框显示签名预览
    click('[data-sp-test="email-tab-settings"]');
    await nextTick();
    setValue(el.querySelector('[data-sp-test="email-setting-signature"]') as HTMLTextAreaElement, '老猫 · 来自小手机');
    click('[data-sp-test="email-setting-save"]');
    await nextTick();
    const signed = (phoneStore.state?.modules as Record<string, EmailState>)?.email;
    expect(signed?.settings.signature).toBe('老猫 · 来自小手机');
    click('[data-sp-test="email-tab-inbox"]');
    await nextTick();
    click('[data-sp-test="email-compose-open"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-signature-preview"]')?.textContent).toContain('老猫 · 来自小手机');
  });
});
