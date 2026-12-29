/**
 * 邮箱 · 旧版 V6.19 功能对齐测试（补齐项）。
 *
 * 只覆盖本轮新增/补齐的能力，不改既有 tests/email.test.ts：
 * - 附件「不下载」的如实文案 + 复制附件信息（旧版是假 toast「下载成功」）
 * - 收件箱「全部标为已读」
 * - 归档页签独立搜索（旧版归档页不存在）
 * - 详情头像按联系人匹配（旧版按 sender.name 匹配联系人头像）
 * - 「向主 AI 请求新邮件」提示词（旧版走独立 AI API；新版只复制文本）
 * - 四个页签都能点开（F7）
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick, type App } from 'vue';
import EmailView from '../src/modules/email/View.vue';
import { phoneStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import {
  EMAIL_ATTACHMENT_NOTICE,
  buildEmailAiRequest,
  createDemoEmailState,
  createEmailUiState,
  findEmailContactAvatar,
  markAllEmailsRead,
  normalizeEmailRecord,
  normalizeEmailState,
  selectArchiveEmails,
  selectEmailContacts,
  selectEmailStats,
  switchEmailTab,
  type EmailState,
} from '../src/modules/email/view-model';

const PROFILE = {
  user: { id: 'user', name: '老猫', nickname: '老猫', email: 'me@example.test', avatar: 'me.png' },
  contacts: [
    { id: 'myl', name: '沐遇露', nickname: '遇露', email: 'mylu@example.com', avatar: 'myl.png' },
    { id: 'hyy', name: '胡月月', nickname: '月月', email: 'hyy@example.com', avatar: '' },
  ],
  groups: [],
};

function makeCard(emailState?: unknown): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { ...PROFILE.user, bio: '', state: '', phoneBg: '', chatListBg: '', font: '', roleCode: 0 },
      contacts: PROFILE.contacts.map(contact => ({
        ...contact,
        chatBg: '',
        dynamicBg: '',
        onlineStyle: '',
        roleCode: 1,
      })),
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: emailState === undefined ? {} : { email: emailState },
    settings: { enabledModules: {} },
    updatedAt: 1,
  } as unknown as CardState;
}

function readState(card: CardState): EmailState {
  return normalizeEmailState((card.modules as Record<string, unknown>).email);
}

// ---------------------------------------------------------------------------
// 附件：只展示、不下载（旧版假 toast 的如实替代）
// ---------------------------------------------------------------------------

describe('email 补齐 · 附件不下载的如实口径', () => {
  it('固定文案明确说明不下载真实文件，且不出现「下载成功」式假反馈', () => {
    expect(EMAIL_ATTACHMENT_NOTICE).toBe('当前版本不下载真实附件：只展示文件名、大小与说明。');
    expect(EMAIL_ATTACHMENT_NOTICE).toContain('不下载');
    expect(EMAIL_ATTACHMENT_NOTICE).not.toContain('下载成功');
  });
});

// ---------------------------------------------------------------------------
// 全部标为已读
// ---------------------------------------------------------------------------

describe('email 补齐 · 全部标为已读', () => {
  it('只标记未归档的未读来信，返回改动条数；已读/已发送/已归档不受影响', () => {
    const base = createDemoEmailState(1000);
    const stats = selectEmailStats(base);
    expect(stats.unread).toBe(1);

    const result = markAllEmailsRead(base, 5000);
    expect(result.changed).toBe(1);
    expect(result.state.updatedAt).toBe(5000);
    expect(selectEmailStats(result.state).unread).toBe(0);
    // 全部来信都已读；星标数与总数不变。
    const after = selectEmailStats(result.state);
    expect(after.starred).toBe(stats.starred);
    expect(after.total).toBe(stats.total);
    // 只有本次真正被改的邮件带 localTouched，供同层重生成时 pin；本来就已读的不动。
    for (const email of result.state.emails) {
      if (email.direction === 'incoming') expect(email.read).toBe(true);
    }
    expect(result.state.emails.find(item => item.id === 'mail-fixture-bookstore')!.localTouched).toBe(true);
    expect(result.state.emails.find(item => item.id === 'mail-fixture-photo')!.localTouched).toBeUndefined();

    // 再跑一次：没有可改的，返回原 state 引用与 0。
    const again = markAllEmailsRead(result.state, 6000);
    expect(again.changed).toBe(0);
    expect(again.state).toBe(result.state);

    // 已归档的未读邮件不参与「全部标为已读」。
    const archivedUnread = normalizeEmailRecord(
      { id: 'arc-unread', sender: { name: '月月', email: 'hyy@example.com' }, date: '2026年12月23日', time: '10:00', title: '归档未读', content: '正文', read: false, archived: true },
      { defaultOrigin: 'ai' },
    )!;
    const withArchived: EmailState = { ...base, emails: [...base.emails, archivedUnread] };
    const partial = markAllEmailsRead(withArchived, 7000);
    expect(partial.changed).toBe(1);
    expect(partial.state.emails.find(item => item.id === 'arc-unread')!.read).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 归档页签独立搜索
// ---------------------------------------------------------------------------

describe('email 补齐 · 归档页签搜索', () => {
  const seed: unknown = {
    schemaVersion: 1,
    emails: [
      { id: 'a1', sender: '沐遇露', email: 'mylu@example.com', date: '2026年12月23日', time: '09:00', subject: '旧书店', content: '旧书', archived: true },
      { id: 'a2', sender: '胡月月', email: 'hyy@example.com', date: '2026年12月23日', time: '09:10', subject: '摄影展', content: '照片', archived: true },
      { id: 'a3', sender: '张鹏', email: 'zhangpeng@example.test', date: '2026年12月23日', time: '09:20', subject: '篮球', content: '球场', archived: false },
    ],
    settings: { signature: '', autoRead: true, pageSize: 10 },
    appliedHashes: [],
    createdAt: 1,
    updatedAt: 1,
  };

  it('按主题/发件人/正文过滤归档，且不把未归档邮件带进来', () => {
    const state = normalizeEmailState(seed);
    expect(selectArchiveEmails(state).map(item => item.id)).toEqual(['a2', 'a1']);
    expect(selectArchiveEmails(state, '旧书').map(item => item.id)).toEqual(['a1']);
    expect(selectArchiveEmails(state, '月月').map(item => item.id)).toEqual(['a2']);
    expect(selectArchiveEmails(state, '球场')).toEqual([]);
    expect(selectArchiveEmails(state, '   ').map(item => item.id)).toEqual(['a2', 'a1']);
  });

  it('归档搜索词与收件箱搜索词互不影响，切页签都保留', () => {
    const ui = createEmailUiState();
    expect(ui.archiveQuery).toBe('');
    const typed = { ...ui, query: '书店', archiveQuery: '摄影' };
    const contacts = switchEmailTab(typed, 'contacts');
    expect(contacts.query).toBe('书店');
    expect(contacts.archiveQuery).toBe('摄影');
    const archive = switchEmailTab(contacts, 'archive');
    expect(archive.archiveQuery).toBe('摄影');
    expect(archive.query).toBe('书店');
    const back = switchEmailTab(archive, 'inbox');
    expect(back.tab).toBe('inbox');
    expect(back.query).toBe('书店');
    expect(back.archiveQuery).toBe('摄影');
  });
});

// ---------------------------------------------------------------------------
// 详情头像按联系人匹配（旧版 sender.name → 联系人头像）
// ---------------------------------------------------------------------------

describe('email 补齐 · 详情头像按联系人匹配', () => {
  it('按邮箱优先、其次姓名/昵称匹配角色卡联系人头像；匹配不到返回空串（首字兜底）', () => {
    const state = normalizeEmailState(createDemoEmailState(1000));
    const rows = selectEmailContacts(state, makeCard(state).profile);
    const bookstore = state.emails.find(item => item.id === 'mail-fixture-bookstore')!;
    // 沐遇露 在角色卡里邮箱不同但姓名相同 → 用姓名匹配到 myl.png。
    expect(findEmailContactAvatar(rows, bookstore)).toBe('myl.png');

    const byMail = normalizeEmailRecord(
      { id: 'm1', sender: '改名的人', email: 'mylu@example.com', date: '2026年12月23日', time: '08:00', subject: '换名', content: '正文' },
      { defaultOrigin: 'ai' },
    )!;
    expect(findEmailContactAvatar(rows, byMail)).toBe('myl.png');

    const unknown = normalizeEmailRecord(
      { id: 'm2', sender: '陌生人', email: '[EMAIL_ffffffff]', date: '2026年12月23日', time: '08:05', subject: '陌生', content: '正文' },
      { defaultOrigin: 'ai' },
    )!;
    expect(findEmailContactAvatar(rows, unknown)).toBe('');

    // 联系人有邮箱但没头像 → 空串（不伪造默认图）。
    const noAvatar = normalizeEmailRecord(
      { id: 'm3', sender: '胡月月', email: 'hyy@example.com', date: '2026年12月23日', time: '08:10', subject: '无头像', content: '正文' },
      { defaultOrigin: 'ai' },
    )!;
    expect(findEmailContactAvatar(rows, noAvatar)).toBe('');

    // 已发送邮件按收件人匹配。
    const sent = normalizeEmailRecord(
      { id: 's1', direction: 'sent', sender: '老猫', email: 'me@example.test', to: '沐遇露 <mylu@example.com>', date: '2026年12月23日', time: '08:20', subject: '我发的', content: '正文' },
      { defaultOrigin: 'local' },
    )!;
    expect(findEmailContactAvatar(rows, sent)).toBe('myl.png');

    expect(findEmailContactAvatar([], bookstore)).toBe('');
    expect(findEmailContactAvatar(undefined as unknown as [], bookstore)).toBe('');
  });
});

// ---------------------------------------------------------------------------
// 「向主 AI 请求新邮件」提示词
// ---------------------------------------------------------------------------

describe('email 补齐 · 主 AI 请求提示词', () => {
  it('刷新请求只描述动作与块格式，不假装已经收到邮件', () => {
    const text = buildEmailAiRequest('refresh', { user: '老猫' });
    expect(text).toContain('老猫');
    expect(text).toContain('刷新了小手机邮箱');
    expect(text).toContain('<phone_email>');
    expect(text).toContain('不要代码围栏');
    expect(text).not.toContain('已收到');
    expect(text).not.toContain('下载成功');
  });

  it('写信请求带上收件人/主题/正文/签名与回复对象', () => {
    const text = buildEmailAiRequest('compose', {
      user: '老猫',
      to: '沐遇露 <mylu@example.com>',
      subject: '周末书店',
      body: '周六见。',
      replyTo: '周末书店的计划',
      signature: '老猫 · 来自小手机',
    });
    expect(text).toContain('给 沐遇露 <mylu@example.com> 发了一封邮件');
    expect(text).toContain('《周末书店》');
    expect(text).toContain('这是对邮件《周末书店的计划》的回复');
    expect(text).toContain('周六见。');
    expect(text).toContain('—— 老猫 · 来自小手机');
    expect(text).toContain('<phone_email>');
  });

  it('缺字段时用占位文本兜底，不抛错', () => {
    const text = buildEmailAiRequest('compose');
    expect(text).toContain('（收件人）');
    expect(text).toContain('《（无主题）》');
    expect(buildEmailAiRequest('refresh')).toContain('我（我）刷新了小手机邮箱');
  });
});

// ---------------------------------------------------------------------------
// 组件层：附件文案 / 全部已读 / 归档搜索 / 四个页签
// ---------------------------------------------------------------------------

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

function click(root: HTMLElement, selector: string): void {
  const el = root.querySelector(selector) as HTMLElement | null;
  if (!el) throw new Error(`找不到元素：${selector}`);
  el.click();
}

function setValue(root: HTMLElement, selector: string, value: string): void {
  const el = root.querySelector(selector) as HTMLInputElement | HTMLTextAreaElement | null;
  if (!el) throw new Error(`找不到输入框：${selector}`);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/** 复制是 async handler，需要把微任务队列（含 clipboard 桩）彻底冲干净再断言 toast。 */
async function flush(): Promise<void> {
  for (let round = 0; round < 4; round += 1) {
    await Promise.resolve();
    await nextTick();
  }
}

beforeEach(() => {
  // happy-dom 没有真实剪贴板：显式桩掉，断言复制内容而不是依赖宿主能力。
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(async () => undefined) },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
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

describe('email 补齐 · View 交互', () => {
  it('详情附件只展示信息并给出不下载文案；可复制附件信息', async () => {
    const el = mountEmail(createDemoEmailState(1000));
    await nextTick();
    click(el, '[data-sp-test="email-item-0"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-attachment"]')).not.toBeNull();
    const notice = el.querySelector('[data-sp-test="email-attachment-notice"]');
    expect(notice?.textContent).toContain('不下载真实附件');
    const copyBtn = el.querySelector('[data-sp-test="email-attachment-copy"]') as HTMLButtonElement | null;
    expect(copyBtn).not.toBeNull();
    copyBtn!.click();
    await flush();
    const clipboard = navigator.clipboard.writeText as unknown as ReturnType<typeof vi.fn>;
    expect(clipboard).toHaveBeenCalledTimes(1);
    const copied = clipboard.mock.calls[0]![0] as string;
    expect(copied).toContain('想买的书单.txt');
    expect(copied).toContain('2 KB');
    expect(copied).toContain('不下载');
    expect(copied).not.toContain('下载成功');
    expect(el.querySelector('[data-sp-test="email-toast"]')?.textContent).toContain('不下载真实文件');
  });

  it('收件箱「全部标为已读」把未读清零并持久化；没有未读时按钮禁用', async () => {
    const el = mountEmail(createDemoEmailState(1000));
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-unread-badge"]')?.textContent).toContain('1');
    const button = el.querySelector('[data-sp-test="email-mark-all-read"]') as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    button.click();
    await nextTick();
    const stored = (phoneStore.state?.modules as Record<string, EmailState>).email;
    expect(stored.emails.filter(item => item.direction === 'incoming' && !item.read)).toHaveLength(0);
    expect(el.querySelector('[data-sp-test="email-unread-badge"]')).toBeNull();
    expect(el.querySelector('[data-sp-test="email-toast"]')?.textContent).toContain('标为已读');
    expect((el.querySelector('[data-sp-test="email-mark-all-read"]') as HTMLButtonElement).disabled).toBe(true);
  });

  it('归档页签自带搜索框，能过滤归档邮件并清空', async () => {
    const el = mountEmail({
      schemaVersion: 1,
      emails: [
        { id: 'a1', sender: '沐遇露', email: 'mylu@example.com', date: '2026年12月23日', time: '09:00', subject: '旧书店', content: '旧书', archived: true },
        { id: 'a2', sender: '胡月月', email: 'hyy@example.com', date: '2026年12月23日', time: '09:10', subject: '摄影展', content: '照片', archived: true },
      ],
      settings: { signature: '', autoRead: true, pageSize: 10 },
      appliedHashes: [],
      createdAt: 1,
      updatedAt: 1,
    });
    await nextTick();
    click(el, '[data-sp-test="email-tab-archive"]');
    await nextTick();
    expect(el.querySelectorAll('[data-sp-test^="email-archive-item-"]')).toHaveLength(2);
    setValue(el, '[data-sp-test="email-archive-search"]', '摄影');
    await nextTick();
    expect(el.querySelectorAll('[data-sp-test^="email-archive-item-"]')).toHaveLength(1);
    expect(el.textContent).toContain('摄影展');
    expect(el.textContent).not.toContain('旧书店');

    // 收件箱搜索词不受影响（这里收件箱本来是空的，验证归档搜索没串过去）。
    click(el, '[data-sp-test="email-tab-inbox"]');
    await nextTick();
    expect((el.querySelector('[data-sp-test="email-search"]') as HTMLInputElement).value).toBe('');

    // 清空归档搜索后恢复两条。
    click(el, '[data-sp-test="email-tab-archive"]');
    await nextTick();
    expect((el.querySelector('[data-sp-test="email-archive-search"]') as HTMLInputElement).value).toBe('摄影');
    click(el, '[data-sp-test="email-archive-search-clear"]');
    await nextTick();
    expect(el.querySelectorAll('[data-sp-test^="email-archive-item-"]')).toHaveLength(2);
  });

  it('四个页签全部可点开，各有真实内容（F7 回归）', async () => {
    const el = mountEmail(createDemoEmailState(1000));
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).not.toBeNull();

    click(el, '[data-sp-test="email-tab-contacts"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-contacts"]')).not.toBeNull();
    expect(el.querySelectorAll('[data-sp-test^="email-contact-"]').length).toBeGreaterThan(0);

    click(el, '[data-sp-test="email-tab-archive"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-archive"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-archive-search"]')).not.toBeNull();

    click(el, '[data-sp-test="email-tab-settings"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-settings"]')).not.toBeNull();
    expect(el.querySelector('[data-sp-test="email-setting-signature"]')).not.toBeNull();

    click(el, '[data-sp-test="email-tab-inbox"]');
    await nextTick();
    expect(el.querySelector('[data-sp-test="email-page-inbox"]')).not.toBeNull();
    // 四页签切换全程没有回到手机首页。
    expect(phoneStore.activeModule).toBe('email');
  });

  it('详情头像优先用联系人头像，匹配不到时用首字兜底', async () => {
    const el = mountEmail(createDemoEmailState(1000));
    await nextTick();
    click(el, '[data-sp-test="email-item-0"]');
    await nextTick();
    const head = el.querySelector('.em-detail-head .em-avatar') as HTMLElement;
    const img = head.querySelector('img');
    expect(img).not.toBeNull();
    expect(img!.getAttribute('src')).toBe('myl.png');

    // 没有匹配联系人（张鹏不在角色卡里）→ 首字，不出现 img。
    click(el, '[data-sp-test="email-detail-back"]');
    await nextTick();
    const items = el.querySelectorAll('[data-sp-test^="email-item-"]');
    const target = Array.from(items).find(item => (item.textContent ?? '').includes('张鹏'));
    expect(target).toBeTruthy();
    (target as HTMLElement).click();
    await nextTick();
    const head2 = el.querySelector('.em-detail-head .em-avatar') as HTMLElement;
    expect(head2.querySelector('img')).toBeNull();
    expect(head2.textContent?.trim()).toBe('张');
  });

  it('收件箱「向主 AI 请求新邮件」复制请求文案，不改任何本地邮件数据', async () => {
    const el = mountEmail(createDemoEmailState(1000));
    await nextTick();
    const before = JSON.stringify((phoneStore.state?.modules as Record<string, EmailState>).email.emails);
    click(el, '[data-sp-test="email-ai-refresh"]');
    await flush();
    const clipboard = navigator.clipboard.writeText as unknown as ReturnType<typeof vi.fn>;
    expect(clipboard).toHaveBeenCalledTimes(1);
    expect(clipboard.mock.calls[0]![0] as string).toContain('<phone_email>');
    expect(el.querySelector('[data-sp-test="email-toast"]')?.textContent).toContain('已复制');
    // 只是复制文本：邮件数据一个字节都没变，也没有凭空多出邮件。
    expect(JSON.stringify((phoneStore.state?.modules as Record<string, EmailState>).email.emails)).toBe(before);
  });

  it('写信框的「复制主 AI 请求」带上当前填写内容', async () => {
    const el = mountEmail(createDemoEmailState(1000));
    await nextTick();
    click(el, '[data-sp-test="email-compose-open"]');
    await nextTick();
    setValue(el, '[data-sp-test="email-composer-to"]', '沐遇露 <mylu@example.com>');
    setValue(el, '[data-sp-test="email-composer-subject"]', '周末计划');
    setValue(el, '[data-sp-test="email-composer-body"]', '周六见。');
    await nextTick();
    click(el, '[data-sp-test="email-composer-ai"]');
    await flush();
    const clipped = (navigator.clipboard.writeText as unknown as ReturnType<typeof vi.fn>).mock.calls[0]![0] as string;
    expect(clipped).toContain('给 沐遇露 <mylu@example.com> 发了一封邮件');
    expect(clipped).toContain('《周末计划》');
    expect(clipped).toContain('周六见。');
    // 复制不会替用户发送：composer 还开着，也没有写「已发送」记录。
    expect(el.querySelector('[data-sp-test="email-composer"]')).not.toBeNull();
    expect((phoneStore.state?.modules as Record<string, EmailState>).email.emails.some(item => item.direction === 'sent')).toBe(false);
  });
});
