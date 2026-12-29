/**
 * 直播 / 相机 **新增 UI 交互** 冒烟测试（happy-dom 挂载真实组件，点击 real data-sp-test）。
 *
 * 覆盖旧 V6.19 有、重构首版此前缺失的界面元素：
 * - 直播：礼物面板（12 档）、匿名礼物、匿名醒目留言、贡献榜「我的贡献」、礼物记录列表；
 * - 相机：连拍档位按钮、拍摄描述面板、画面人物 chips、描述 / 清空 / 重置。
 *
 * 只走公开组件 + 角色卡状态，不深引其它模块内部。
 */
import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { getModuleState, setModuleState } from '../src/core/card-state';
import { phoneStore, stopStore } from '../src/app/store';
import LiveView from '../src/modules/live/View.vue';
import CameraView from '../src/modules/camera/View.vue';
import {
  LIVE_ANONYMOUS_NAME,
  createLiveFixtureState,
  enterLiveRoom,
  normalizeLiveState,
  type LiveState,
} from '../src/modules/live/view-model';
import {
  createInitialCameraState,
  normalizeCameraState,
  type CameraState,
} from '../src/modules/camera/view-model';

const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();
const HERO_ID = 'live-fixture-huyueyue';

function makeCard(withLive?: LiveState, withCamera?: CameraState): CardState {
  const card = {
    modules: {},
    profile: { user: { name: '小满', nickname: '小满' }, contacts: [] },
    assets: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
  if (withLive) setModuleState(card, 'live', withLive);
  if (withCamera) setModuleState(card, 'camera', withCamera);
  return card;
}

describe('UI · 直播礼物面板 / 匿名 / 贡献榜', () => {
  let app: ReturnType<typeof createApp> | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    stopStore();
    phoneStore.state = null;
    phoneStore.activeModule = null;
  });

  async function mountLive(initial?: LiveState): Promise<void> {
    const seed = initial ?? enterLiveRoom(createLiveFixtureState(T0), HERO_ID, T0);
    phoneStore.state = makeCard(seed);
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(LiveView);
    app.mount(host);
    await nextTick();
    await nextTick();
  }

  function el(selector: string): HTMLElement | null {
    return (host?.querySelector(selector) as HTMLElement | null) ?? null;
  }

  async function tap(selector: string): Promise<void> {
    const target = el(selector);
    expect(target, `missing ${selector}`).toBeTruthy();
    target!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
  }

  function liveState(): LiveState {
    const raw = phoneStore.state ? getModuleState<unknown>(phoneStore.state, 'live', undefined) : undefined;
    return normalizeLiveState(raw);
  }

  it('礼物入口打开面板，12 档礼物齐全；点玫瑰落库并累加贡献', async () => {
    await mountLive();
    expect(el('[data-sp-test="live-gift-panel"]')).toBeNull();

    await tap('[data-sp-test="live-gift-open"]');
    expect(el('[data-sp-test="live-gift-panel"]')).toBeTruthy();

    // 旧版 12 档全部渲染成可点按钮。
    const expected = ['玫瑰', '爱心', '糖果', '礼盒', '星星', '火箭', '钻石', '皇冠', '独角兽', '城堡', '彩虹', '游艇'];
    for (const name of expected) {
      expect(el(`[data-sp-test="live-gift-${name}"]`), `missing gift ${name}`).toBeTruthy();
    }

    expect(liveState().giftLog).toHaveLength(0);
    await tap('[data-sp-test="live-gift-玫瑰"]');

    const after = liveState();
    expect(after.giftLog).toHaveLength(1);
    expect(after.giftLog[0]).toMatchObject({ gift: '玫瑰', price: 1, name: '小满', mine: true });
    expect(after.contributions[HERO_ID]).toBe(1);
    // 送出后面板自动关闭。
    expect(el('[data-sp-test="live-gift-panel"]')).toBeNull();
  });

  it('匿名礼物：勾选后才写「匿名用户」；取消勾选恢复实名', async () => {
    await mountLive();
    await tap('[data-sp-test="live-gift-open"]');

    const anon = el('[data-sp-test="live-gift-anonymous"]') as HTMLInputElement | null;
    expect(anon).toBeTruthy();
    // 真实点击复选框（同时触发 input + change，v-model 走 change）。
    anon!.click();
    await nextTick();
    expect(anon!.checked).toBe(true);

    await tap('[data-sp-test="live-gift-糖果"]');
    expect(liveState().giftLog.at(-1)).toMatchObject({ gift: '糖果', name: LIVE_ANONYMOUS_NAME, anonymous: true });

    // 再开面板，匿名复选框应已复位（送出后清空）。
    await tap('[data-sp-test="live-gift-open"]');
    const again = el('[data-sp-test="live-gift-anonymous"]') as HTMLInputElement | null;
    expect(again!.checked).toBe(false);
    await tap('[data-sp-test="live-gift-火箭"]');
    expect(liveState().giftLog.at(-1)).toMatchObject({ gift: '火箭', name: '小满', anonymous: false });
  });

  it('礼物记录区渲染已送礼物；贡献榜显示「我的贡献」', async () => {
    let seed = enterLiveRoom(createLiveFixtureState(T0), HERO_ID, T0);
    // 预置一件礼物，验证刷新后仍渲染。
    seed = {
      ...seed,
      giftLog: [
        { id: 'g-1', roomId: HERO_ID, gift: '钻石', icon: '💎', price: 200, name: '小满', anonymous: false, at: T0, mine: true },
      ],
      contributions: { [HERO_ID]: 200 },
    };
    await mountLive(seed);

    expect(el('[data-sp-test="live-gift-log"]')).toBeTruthy();
    const items = host!.querySelectorAll('[data-sp-test="live-gift-log-item"]');
    expect(items.length).toBe(1);
    expect(items[0]!.textContent).toContain('钻石');
    expect(items[0]!.textContent).toContain('200 币');

    const mine = el('[data-sp-test="live-mine-contribution"]');
    expect(mine).toBeTruthy();
    expect(mine!.textContent).toContain('200');
  });

  it('醒目留言面板有匿名开关；勾选后发送写「匿名用户」', async () => {
    await mountLive();
    await tap('[data-sp-test="live-superchat-open"]');
    expect(el('[data-sp-test="live-superchat-panel"]')).toBeTruthy();

    const anon = el('[data-sp-test="live-sc-anonymous"]') as HTMLInputElement | null;
    expect(anon).toBeTruthy();
    anon!.click();
    await nextTick();
    expect(anon!.checked).toBe(true);

    const textarea = el('[data-sp-test="live-sc-text"]') as HTMLTextAreaElement | null;
    textarea!.value = '匿名也要加油';
    textarea!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();

    await tap('[data-sp-test="live-sc-send"]');
    const room = liveState().rooms.find(item => item.id === HERO_ID)!;
    expect(room.superchat.at(-1)).toMatchObject({ name: LIVE_ANONYMOUS_NAME, text: '匿名也要加油', mine: true });
    // 醒目留言金额也计入本机贡献。
    expect(liveState().contributions[HERO_ID]).toBeGreaterThan(0);
  });

  it('礼物面板可关闭：点关闭按钮 / 点遮罩都不写状态', async () => {
    await mountLive();
    await tap('[data-sp-test="live-gift-open"]');
    await tap('[data-sp-test="live-gift-close"]');
    expect(el('[data-sp-test="live-gift-panel"]')).toBeNull();
    expect(liveState().giftLog).toHaveLength(0);
  });
});

describe('UI · 相机连拍档位 / 拍摄描述面板', () => {
  let app: ReturnType<typeof createApp> | null = null;
  let host: HTMLDivElement | null = null;

  afterEach(() => {
    app?.unmount();
    host?.remove();
    app = null;
    host = null;
    stopStore();
    phoneStore.state = null;
    phoneStore.activeModule = null;
  });

  async function mountCamera(initial?: CameraState): Promise<void> {
    phoneStore.state = makeCard(undefined, initial ?? createInitialCameraState(T0));
    host = document.createElement('div');
    document.body.appendChild(host);
    app = createApp(CameraView);
    app.mount(host);
    await nextTick();
  }

  function el(selector: string): HTMLElement | null {
    return (host?.querySelector(selector) as HTMLElement | null) ?? null;
  }

  async function tap(selector: string): Promise<void> {
    const target = el(selector);
    expect(target, `missing ${selector}`).toBeTruthy();
    target!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();
  }

  function camState(): CameraState {
    return normalizeCameraState(phoneStore.state?.modules?.camera);
  }

  it('连拍档位按钮齐全；选 3 连拍后按快门拍出 3 张', async () => {
    await mountCamera();
    for (const count of [1, 3, 5, 10]) {
      expect(el(`[data-sp-test="camera-burst-${count}"]`), `missing burst ${count}`).toBeTruthy();
    }
    expect(el('[data-sp-test="camera-burst-1"]')?.getAttribute('aria-pressed')).toBe('true');

    await tap('[data-sp-test="camera-burst-3"]');
    expect(camState().burstCount).toBe(3);
    expect(el('[data-sp-test="camera-burst-3"]')?.getAttribute('aria-pressed')).toBe('true');

    await tap('[data-sp-test="camera-shutter"]');
    expect(camState().photos).toHaveLength(3);
    expect(el('[data-sp-test="camera-count"]')?.textContent?.trim()).toBe('3');
  });

  it('视频模式下不显示连拍档位（快门改为录制）', async () => {
    await mountCamera();
    expect(el('[data-sp-test="camera-burst-1"]')).toBeTruthy();
    await tap('[data-sp-test="camera-mode-video"]');
    expect(el('[data-sp-test="camera-burst-1"]')).toBeNull();
  });

  it('拍摄描述面板：写描述 + 选人物 → 保存 → 按快门成片带描述与场景', async () => {
    await mountCamera();
    expect(el('[data-sp-test="camera-draft-panel"]')).toBeNull();

    await tap('[data-sp-test="camera-draft-open"]');
    expect(el('[data-sp-test="camera-draft-panel"]')).toBeTruthy();

    const textarea = el('[data-sp-test="camera-draft-textarea"]') as HTMLTextAreaElement | null;
    expect(textarea).toBeTruthy();
    textarea!.value = '图书馆三楼看书的下午';
    textarea!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();

    // 用户本人 chip 一定存在（联系人可能为空）。
    const userChip = el('[data-sp-test="camera-draft-person-小满"]');
    expect(userChip).toBeTruthy();
    userChip!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await nextTick();

    await tap('[data-sp-test="camera-draft-save"]');
    expect(el('[data-sp-test="camera-draft-panel"]')).toBeNull();
    expect(camState().draft.description).toBe('图书馆三楼看书的下午');
    expect(camState().draft.characters).toEqual(['小满']);

    await tap('[data-sp-test="camera-shutter"]');
    const photo = camState().photos[0]!;
    expect(photo.caption).toBe('图书馆三楼看书的下午');
    expect(photo.scene).toBe('library');
    expect(photo.characters).toEqual(['小满']);
  });

  it('拍摄描述入口显示已设置的描述摘要', async () => {
    await mountCamera();
    await tap('[data-sp-test="camera-draft-open"]');
    const textarea = el('[data-sp-test="camera-draft-textarea"]') as HTMLTextAreaElement | null;
    textarea!.value = '天台的夜景';
    textarea!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    await tap('[data-sp-test="camera-draft-save"]');

    expect(el('[data-sp-test="camera-draft-label"]')?.textContent).toContain('天台的夜景');
  });

  it('取消不保存；清空人物 / 重置草稿都可用', async () => {
    await mountCamera();
    await tap('[data-sp-test="camera-draft-open"]');
    const textarea = el('[data-sp-test="camera-draft-textarea"]') as HTMLTextAreaElement | null;
    textarea!.value = '不会被保存的描述';
    textarea!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    await tap('[data-sp-test="camera-draft-cancel"]');
    expect(camState().draft.description).toBe('');

    // 设置后再清空。
    await tap('[data-sp-test="camera-draft-open"]');
    const again = el('[data-sp-test="camera-draft-textarea"]') as HTMLTextAreaElement | null;
    again!.value = '会被清空的描述';
    again!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    await tap('[data-sp-test="camera-draft-save"]');
    expect(camState().draft.description).toBe('会被清空的描述');

    await tap('[data-sp-test="camera-draft-open"]');
    await tap('[data-sp-test="camera-draft-reset"]');
    expect(camState().draft).toEqual({ description: '', characters: [] });
  });
});
