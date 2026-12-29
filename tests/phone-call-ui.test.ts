// @vitest-environment happy-dom
/**
 * 电话组件级冒烟测试（真实挂载 View.vue）。
 *
 * 覆盖 0.2.4 新增的界面能力：
 * - 通话记录行可点 → 详情页（时间/时长/对白回放/再拨/删除）；
 * - 通话界面逐行播放 AI 对白 + 「对方正在说话…」；
 * - 「我说话」弹窗 → 记录我方发言 + 出现「对方正在思考…」+ 可取消等待；
 * - 挂断把我说的话汇总进记录备注。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import PhoneView from '../src/modules/phone/View.vue';
import {
  advancePhoneCall,
  contactTarget,
  createInitialPhoneState,
  sayInCall,
  startPhoneCall,
  type PhoneState,
} from '../src/modules/phone/view-model';

let app: VueApp | null = null;

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: 'a@example.test', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: 'b@example.test', roleCode: 2 },
];

function freshCard(phoneModule?: Partial<PhoneState>): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: CONTACTS as never,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: { phone: { ...createInitialPhoneState(1000), ...phoneModule } },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as typeof phoneStore.state;
}

async function mountView(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  app = createApp(PhoneView);
  app.mount(container);
  await nextTick();
  await nextTick();
  return container;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

function phoneModule(): PhoneState {
  return (phoneStore.state!.modules as unknown as { phone: PhoneState }).phone;
}

function connectedDialing(): ReturnType<typeof startPhoneCall> {
  const target = contactTarget({
    key: 'card-1-myl', id: 'myl', name: '沐遇露', nickname: '林深见露', displayName: '沐遇露',
    avatar: '', initial: '沐', tint: '#5b8fe0', email: 'b@example.test', phone: '',
    roleLabel: '02', meta: '', favorite: false, note: '', source: 'card', sourceLabel: '角色卡',
  });
  return startPhoneCall(createInitialPhoneState(1000), target, Date.now() - 5000);
}

describe('phone UI: 通话记录详情 / 对白逐行播放 / 请讲话', () => {
  beforeEach(() => {
    stopStore();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    if (app) {
      app.unmount();
      app = null;
    }
    phoneStore.state = null;
    document.body.innerHTML = '';
  });

  it('opens a call record detail with time/duration/dialogue and can go back or redial', async () => {
    freshCard({
      history: [{
        id: 'rec-1', contactId: 'myl', contactName: '沐遇露', number: '13800000000',
        direction: 'outgoing', status: 'connected', startedAt: new Date(2026, 11, 24, 8, 30).getTime(),
        endedAt: new Date(2026, 11, 24, 8, 33).getTime(), duration: 185,
        note: '约好周六去书店', emotion: '开心', source: 'local',
      }],
      dialogues: [{
        id: 'd-1', name: '沐遇露', thought: '（他怎么突然打来了……）',
        content: '喂？\n你怎么想起给我打电话了？', timestamp: 1_766_530_000_000,
      }],
    });
    const root = await mountView();
    q<HTMLButtonElement>(root, 'phone-tab-history').click();
    await nextTick();
    expect(q(root, 'phone-history-list').textContent).toContain('沐遇露');

    q<HTMLButtonElement>(root, 'phone-history-open-0').click();
    await nextTick();
    expect(q(root, 'phone-title').textContent).toContain('通话详情');
    expect(q(root, 'phone-call-detail-name').textContent).toContain('沐遇露');
    expect(q(root, 'phone-call-detail-time').textContent).toContain('12月24日 08:30');
    expect(q(root, 'phone-call-detail-duration').textContent).toContain('3分05秒');
    expect(q(root, 'phone-call-detail-note').textContent).toContain('约好周六去书店');
    const dialogue = q(root, 'phone-call-detail-dialogue');
    expect(dialogue.textContent).toContain('你怎么想起给我打电话了？');
    expect(dialogue.textContent).toContain('（他怎么突然打来了……）');

    // 再拨：回到通话界面且呼叫同一个人
    q<HTMLButtonElement>(root, 'phone-call-detail-redial').click();
    await nextTick();
    expect(q(root, 'phone-call-screen')).toBeTruthy();
    expect(q(root, 'phone-call-name').textContent).toContain('沐遇露');
    expect(phoneModule().activeCall).not.toBeNull();

    // 返回记录列表
    q<HTMLButtonElement>(root, 'phone-call-hangup').click();
    await nextTick();
    expect(q(root, 'phone-title').textContent).toContain('电话');
  });

  it('shows 通话详情 without a dialogue section when only a record exists', async () => {
    freshCard({
      history: [{
        id: 'rec-2', contactId: '', contactName: '陌生号码', number: '13900000000',
        direction: 'incoming', status: 'missed', startedAt: 1_766_540_000_000,
        endedAt: 1_766_540_000_000, duration: 0, note: '', emotion: '', source: 'ai',
      }],
    });
    const root = await mountView();
    q<HTMLButtonElement>(root, 'phone-tab-history').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'phone-history-open-0').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="phone-call-detail-dialogue"]')).toBeFalsy();
    expect(q(root, 'phone-call-detail-no-dialogue')).toBeTruthy();
    expect(q(root, 'phone-call-detail-duration').textContent).toContain('未接通');
  });

  it('deleting from the detail page removes the record and returns to history', async () => {
    freshCard({
      history: [
        { id: 'rec-3', contactId: 'myl', contactName: '沐遇露', number: '', direction: 'outgoing', status: 'connected', startedAt: 2000, endedAt: 5000, duration: 3, note: '', emotion: '', source: 'local' },
        { id: 'rec-4', contactId: 'xmn', contactName: '汐绵奈', number: '', direction: 'outgoing', status: 'connected', startedAt: 1000, endedAt: 3000, duration: 2, note: '', emotion: '', source: 'local' },
      ],
    });
    const root = await mountView();
    q<HTMLButtonElement>(root, 'phone-tab-history').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'phone-history-open-0').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'phone-call-detail-delete').click();
    await nextTick();
    expect(phoneModule().history.map(record => record.id)).toEqual(['rec-4']);
    expect(q(root, 'phone-title').textContent).toContain('电话');
    expect(q(root, 'phone-history-list').textContent).toContain('汐绵奈');
  });

  it('plays AI dialogue line by line and exposes typing + thought areas', async () => {
    const call = connectedDialing();
    const advanced = advancePhoneCall({ ...call, dialogues: [], activeCall: call.activeCall }, Date.now());
    freshCard({
      activeCall: advanced.activeCall,
      dialogues: [{
        id: 'd-live', name: '沐遇露', thought: '（他怎么突然打来了……）',
        content: '喂？\n……你怎么想起给我打电话了？\n周六书店的事吗？', timestamp: 1_766_530_000_000,
      }],
    });
    const root = await mountView();
    expect(q(root, 'phone-call-screen')).toBeTruthy();
    expect(q(root, 'phone-call-status').textContent).toContain('通话中');

    const lines = q(root, 'phone-call-lines');
    // 挂载时对白刚开始播放：第一条尚未出现或刚出现，不应一次全出
    expect(Number(lines.getAttribute('data-visible-count'))).toBeLessThan(3);
    expect(q(root, 'phone-call-typing')).toBeTruthy();
    // 内心想法单独一块
    expect(q(root, 'phone-call-thought').textContent).toContain('（他怎么突然打来了……）');
    // 逐行节点都带 data-sp-test，方便 QA
    expect(root.querySelectorAll('[data-sp-test^="phone-call-line-"]').length)
      .toBe(Number(lines.getAttribute('data-visible-count')));
  });

  it('records what I say, shows the waiting state, and folds it into the hangup note', async () => {
    const call = connectedDialing();
    freshCard({ activeCall: advancePhoneCall(call, Date.now()).activeCall, dialogues: [] });
    const root = await mountView();

    q<HTMLButtonElement>(root, 'phone-call-say').click();
    await nextTick();
    const modal = q(root, 'phone-say-modal');
    expect(modal.textContent).toContain('请讲话');

    // 空输入报错
    q<HTMLButtonElement>(root, 'phone-say-submit').click();
    await nextTick();
    expect(q(root, 'phone-say-error').textContent).toContain('输入');

    const input = q<HTMLTextAreaElement>(root, 'phone-say-input');
    input.value = '你到家了吗？';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    q<HTMLButtonElement>(root, 'phone-say-submit').click();
    await nextTick();
    await nextTick();

    expect(root.querySelector('[data-sp-test="phone-say-modal"]')).toBeFalsy();
    expect(phoneModule().activeCall!.saidLines).toEqual(['你到家了吗？']);
    expect(phoneModule().activeCall!.waitingReply).toBe(true);
    const said = q(root, 'phone-call-said');
    expect(said.textContent).toContain('你到家了吗？');
    expect(q(root, 'phone-call-waiting').textContent).toContain('对方正在思考');

    // 取消等待
    q<HTMLButtonElement>(root, 'phone-call-waiting-cancel').click();
    await nextTick();
    expect(phoneModule().activeCall!.waitingReply).toBe(false);
    expect(root.querySelector('[data-sp-test="phone-call-waiting"]')).toBeFalsy();

    // 挂断 → 备注自动汇总我说的话
    q<HTMLButtonElement>(root, 'phone-call-hangup').click();
    await nextTick();
    expect(phoneModule().activeCall).toBeNull();
    expect(phoneModule().history[0]!.note).toContain('我说：你到家了吗？');
  });

  it('cancelling the say modal keeps the call unchanged', async () => {
    const call = connectedDialing();
    freshCard({ activeCall: advancePhoneCall(call, Date.now()).activeCall, dialogues: [] });
    const root = await mountView();
    const before = JSON.stringify(phoneModule().activeCall);
    q<HTMLButtonElement>(root, 'phone-call-say').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'phone-say-cancel').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="phone-say-modal"]')).toBeFalsy();
    expect(JSON.stringify(phoneModule().activeCall)).toBe(before);
  });

  it('a call persisted as waiting opens the call screen with the waiting state on mount', async () => {
    const call = connectedDialing();
    const advanced = advancePhoneCall(call, Date.now());
    const waiting = sayInCall(advanced, '喂，你在吗？', Date.now());
    freshCard({ activeCall: waiting.activeCall, dialogues: [] });
    const root = await mountView();
    expect(q(root, 'phone-call-screen')).toBeTruthy();
    expect(q(root, 'phone-call-waiting').textContent).toContain('对方正在思考');
    expect(q(root, 'phone-call-said').textContent).toContain('喂，你在吗？');
  });

  it('clearing history needs a second confirmation and can be cancelled', async () => {
    freshCard({
      history: [
        { id: 'rec-a', contactId: 'myl', contactName: '沐遇露', number: '', direction: 'outgoing', status: 'connected', startedAt: 3000, endedAt: 6000, duration: 3, note: '', emotion: '', source: 'local' },
        { id: 'rec-b', contactId: 'xmn', contactName: '汐绵奈', number: '', direction: 'outgoing', status: 'cancelled', startedAt: 1000, endedAt: 1500, duration: 0, note: '', emotion: '', source: 'local' },
      ],
    });
    const root = await mountView();
    q<HTMLButtonElement>(root, 'phone-tab-history').click();
    await nextTick();
    expect(root.querySelectorAll('[data-record-id]')).toHaveLength(2);

    // 第一次点击只进入确认态，不清空
    q<HTMLButtonElement>(root, 'phone-history-clear').click();
    await nextTick();
    expect(q(root, 'phone-history-clear-confirm-bar').textContent).toContain('确认清空全部 2 条');
    expect(phoneModule().history).toHaveLength(2);

    // 取消
    q<HTMLButtonElement>(root, 'phone-history-clear-cancel').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="phone-history-clear-confirm-bar"]')).toBeFalsy();
    expect(phoneModule().history).toHaveLength(2);

    // 再确认 → 真的清空
    q<HTMLButtonElement>(root, 'phone-history-clear').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'phone-history-clear-confirm').click();
    await nextTick();
    expect(phoneModule().history).toEqual([]);
    expect(q(root, 'phone-history-empty').textContent).toContain('暂无通话记录');
  });

  it('deleting one record keeps the others and the list count in sync', async () => {
    freshCard({
      history: [
        { id: 'rec-x', contactId: 'myl', contactName: '沐遇露', number: '', direction: 'outgoing', status: 'connected', startedAt: 3000, endedAt: 6000, duration: 3, note: '', emotion: '', source: 'local' },
        { id: 'rec-y', contactId: 'xmn', contactName: '汐绵奈', number: '', direction: 'outgoing', status: 'connected', startedAt: 1000, endedAt: 4000, duration: 3, note: '', emotion: '', source: 'local' },
      ],
    });
    const root = await mountView();
    q<HTMLButtonElement>(root, 'phone-tab-history').click();
    await nextTick();
    expect(q(root, 'phone-tab-history').textContent).toContain('2');

    q<HTMLButtonElement>(root, 'phone-history-delete-0').click();
    await nextTick();
    expect(phoneModule().history.map(record => record.id)).toEqual(['rec-y']);
    expect(q(root, 'phone-tab-history').textContent).toContain('1');
    expect(q(root, 'phone-history-list').textContent).toContain('汐绵奈');
  });

  it('search filters the merged contact list (card + AI + self-created)', async () => {
    freshCard({
      contacts: [
        { id: 'ai-1', name: '转学生', nickname: '小转', avatar: '', email: '[EMAIL_e3bb4b8e]', phone: '13800000001', source: 'ai', createdAt: 100 },
        { id: 'user-1', name: '手建朋友', nickname: '', avatar: '', email: '', phone: '13900000002', source: 'user', createdAt: 200 },
      ],
    });
    const root = await mountView();
    const rows = root.querySelectorAll('[data-contact-id]');
    expect(rows).toHaveLength(4); // 汐绵奈 / 沐遇露 / 转学生 / 手建朋友

    const search = q<HTMLInputElement>(root, 'phone-search');
    search.value = '小转';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(root.querySelectorAll('[data-contact-id]')).toHaveLength(1);
    expect(q(root, 'phone-contact-list').textContent).toContain('转学生');

    // 按号码也能搜到
    search.value = '13900000002';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(q(root, 'phone-contact-list').textContent).toContain('手建朋友');

    // 搜不到 → 空态 + 清空按钮
    search.value = '查无此人';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(q(root, 'phone-contacts-empty').textContent).toContain('没有找到匹配的联系人');
    q<HTMLButtonElement>(root, 'phone-search-empty-clear').click();
    await nextTick();
    expect(root.querySelectorAll('[data-contact-id]')).toHaveLength(4);
  });
});
