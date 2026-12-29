// @vitest-environment happy-dom
/**
 * 音乐组件级冒烟测试（真实挂载 View.vue）。
 *
 * 覆盖 0.2.4 新增的界面能力：
 * - 一键静音 / 恢复（按钮文案、aria-pressed、持久化的 volume/mutedVolume）；
 * - 歌单里移除曲目 → 进入「已移除」页签 → 恢复；
 * - 一起听候选人合并电话模块新增的联系人。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import MusicView from '../src/modules/music/View.vue';
import {
  createInitialMusicState,
  normalizeMusicState,
  readCardMusicTracks,
  type MusicState,
} from '../src/modules/music/view-model';

let app: VueApp | null = null;

const CARD_MUSIC = [
  { url: 'https://files.catbox.moe/aaa111.mp3', artist: 'Cat & Calmell', title: 'dramatic' },
  { url: 'https://files.catbox.moe/bbb222.mp3', artist: '8bite,Dyrox', title: 'frozen heart' },
  { url: 'https://files.catbox.moe/ccc333.mp3', artist: 'Cafuné', title: 'Tek It' },
];

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: '[EMAIL_1bd15e21]', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: '[EMAIL_8fbfbe3e]', roleCode: 2 },
];

function freshCard(musicModule?: Partial<MusicState>, phoneContacts: unknown[] = []): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: CONTACTS as never,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: CARD_MUSIC as never, fonts: [], stickers: [], map: {} },
    modules: {
      music: { ...createInitialMusicState(1000), ...musicModule },
      ...(phoneContacts.length > 0 ? { phone: { contacts: phoneContacts } } : {}),
    },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as typeof phoneStore.state;
}

async function mountView(): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  app = createApp(MusicView);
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

function musicModule(): MusicState {
  return normalizeMusicState((phoneStore.state!.modules as unknown as { music: MusicState }).music);
}

describe('music UI: 静音 / 歌单移除恢复 / 一起听候选人', () => {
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

  it('mutes with one click, then restores the previous volume', async () => {
    freshCard({ volume: 0.6 });
    const root = await mountView();
    const btn = q<HTMLButtonElement>(root, 'music-mute');
    expect(btn.getAttribute('aria-pressed')).toBe('false');

    btn.click();
    await nextTick();
    expect(musicModule().volume).toBe(0);
    expect(musicModule().mutedVolume).toBe(0.6);
    expect(q(root, 'music-mute').getAttribute('aria-pressed')).toBe('true');
    expect(q(root, 'music-mute').textContent).toContain('🔇');

    q<HTMLButtonElement>(root, 'music-mute').click();
    await nextTick();
    expect(musicModule().volume).toBe(0.6);
    expect(musicModule().mutedVolume).toBe(0);
    expect(q(root, 'music-mute').getAttribute('aria-pressed')).toBe('false');
    expect(q(root, 'music-toast').textContent).toContain('已恢复音量');
  });

  it('opens the volume panel and shows the live percentage', async () => {
    freshCard({ volume: 0.7 });
    const root = await mountView();
    expect(root.querySelector('[data-sp-test="music-volume-panel"]')).toBeFalsy();
    q<HTMLButtonElement>(root, 'music-volume-toggle').click();
    await nextTick();
    expect(q(root, 'music-volume-panel')).toBeTruthy();
    expect(q(root, 'music-volume-value').textContent).toContain('70%');

    const range = q<HTMLInputElement>(root, 'music-volume');
    range.value = '0.25';
    range.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(musicModule().volume).toBe(0.25);
    expect(q(root, 'music-volume-value').textContent).toContain('25%');
  });

  it('removes a track from the queue, shows it under 已移除, and restores it', async () => {
    freshCard();
    const root = await mountView();
    expect(q(root, 'music-track-title').textContent).toContain('dramatic');

    q<HTMLButtonElement>(root, 'music-queue-toggle').click();
    await nextTick();
    const queue = q(root, 'music-queue-list');
    expect(queue.querySelectorAll('[data-track-id]')).toHaveLength(3);

    // 移除第二首（frozen heart）
    q<HTMLButtonElement>(root, 'music-queue-remove-1').click();
    await nextTick();
    expect(musicModule().removed).toHaveLength(1);
    const afterRemove = q(root, 'music-queue-list');
    expect(afterRemove.querySelectorAll('[data-track-id]')).toHaveLength(2);
    expect(afterRemove.textContent).not.toContain('frozen heart');
    // assets.music 没动
    expect((phoneStore.state!.assets.music as unknown[]).length).toBe(3);

    // 切到「已移除」页签，恢复它
    q<HTMLButtonElement>(root, 'music-queue-tab-removed').click();
    await nextTick();
    expect(q(root, 'music-queue-list').textContent).toContain('frozen heart');
    q<HTMLButtonElement>(root, 'music-queue-restore-0').click();
    await nextTick();
    expect(musicModule().removed).toEqual([]);
    // 已经没有已移除的曲目 → 页签消失、回到全部
    expect(root.querySelector('[data-sp-test="music-queue-tab-removed"]')).toBeFalsy();
    expect(q(root, 'music-queue-list').querySelectorAll('[data-track-id]')).toHaveLength(3);
  });

  it('removing the current track picks the next one and stops playback', async () => {
    freshCard();
    const tracks = readCardMusicTracks(phoneStore.state);
    freshCard({ currentTrackId: tracks[0]!.id, progress: 12 });
    const root = await mountView();
    expect(q(root, 'music-track-title').textContent).toContain('dramatic');

    q<HTMLButtonElement>(root, 'music-queue-toggle').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'music-queue-remove-0').click();
    await nextTick();
    await nextTick();

    expect(musicModule().currentTrackId).not.toBe(tracks[0]!.id);
    expect(q(root, 'music-track-title').textContent).toContain('frozen heart');
    expect(q(root, 'music-toast').textContent).toContain('已从歌单移除');
  });

  it('lists extra phone contacts in the listen-together sheet', async () => {
    freshCard({}, [{ id: 'user-1', name: '新同学', nickname: '小新', avatar: '', phone: '13800000001', source: 'user' }]);
    const root = await mountView();
    q<HTMLButtonElement>(root, 'music-invite-toggle').click();
    await nextTick();
    const list = q(root, 'music-invite-list');
    expect(list.textContent).toContain('汐绵奈');
    expect(list.textContent).toContain('沐遇露');
    expect(list.textContent).toContain('新同学');
    expect(list.textContent).toContain('小新');
  });

  it('starts and ends listen-together from the sheet', async () => {
    freshCard();
    const root = await mountView();
    q<HTMLButtonElement>(root, 'music-invite-toggle').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'music-invite-item-1').click();
    await nextTick();
    expect(musicModule().listenTogether).toMatchObject({ partnerId: 'myl', partnerName: '沐遇露' });
    expect(q(root, 'music-listen-chip').textContent).toContain('沐遇露');

    q<HTMLButtonElement>(root, 'music-invite-toggle').click();
    await nextTick();
    q<HTMLButtonElement>(root, 'music-listen-end').click();
    await nextTick();
    expect(musicModule().listenTogether).toBeNull();
  });

  it('shows an explicit empty state instead of an endless 加载中', async () => {
    freshCard();
    (phoneStore.state!.assets as unknown as { music: unknown[] }).music = [];
    const root = await mountView();
    expect(q(root, 'music-empty').textContent).toContain('暂无音乐');
    expect(q(root, 'music-empty').textContent).not.toContain('加载中');
    expect(root.querySelector('[data-sp-test="music-track-title"]')).toBeFalsy();
  });
});
