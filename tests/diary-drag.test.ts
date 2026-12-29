/**
 * 旧 V6.19「日记」补齐项的回归测试（0.2.4）。
 *
 * 旧版角色选择区是**可拖拽横向滚动**的一排角色卡（mousedown/mousemove 改 `scrollLeft`，
 * 鼠标松开结束；`is-dragging` 时换抓取光标）。0.2.3 之前只有原生 `overflow-x: auto`，
 * 桌面鼠标不能拖。这里验证补齐后的行为，并且不改动既有 `tests/diary.test.ts`。
 *
 * 断言口径：
 * - 按下 → 移动 → `scrollLeft` 跟随反向位移（旧版 `scrollLeft = start - delta`）；
 * - 位移小于 4px 阈值时不触发滚动，也不会吞掉点击（仍能切换角色）；
 * - 真正拖动后松手的 click 不会误切换角色；
 * - 鼠标移出角色条结束拖动；非左键不开始拖动。
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import DiaryView from '../src/modules/diary/View.vue';
import { normalizeDiaryState } from '../src/modules/diary/view-model';

const NOW = Date.now();

function makeCard(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'c1', name: '沐遇露', nickname: '沐遇露', avatar: '', roleCode: 1 },
        { id: 'c2', name: '林深见露', nickname: '林深见露', avatar: '', roleCode: 2 },
        { id: 'c3', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 3 },
      ],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function seededCard(): CardState {
  const card = makeCard();
  card.modules.diary = normalizeDiaryState({
    entries: [
      { id: 'e1', character: '沐遇露', date: '2026-12-24', weather: '☀️ 晴 / 18℃', content: '<p>第一篇</p>', createdAt: NOW - 1000 },
      { id: 'e2', character: '林深见露', date: '2026-12-23', content: '<p>第二篇</p>', createdAt: NOW - 2000 },
    ],
  }, NOW);
  return card;
}

function mouse(target: EventTarget, type: string, clientX: number, button = 0): MouseEvent {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, button });
  target.dispatchEvent(event);
  return event;
}

async function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp(DiaryView);
  app.mount(host);
  await nextTick();
  const list = host.querySelector('[data-sp-test="diary-characters"]') as HTMLElement;
  return { host, app, list };
}

afterEach(() => {
  phoneStore.state = null;
  stopStore();
  document.body.innerHTML = '';
});

describe('diary · draggable character strip (legacy mousedown/mousemove scroll)', () => {
  it('scrolls the character strip while dragging and marks the dragging class', async () => {
    phoneStore.state = seededCard();
    phoneStore.character = null;
    const { host, app, list } = await mount();
    try {
      expect(list).not.toBeNull();
      list.scrollLeft = 0;

      // 按下 → 移动：向左拖 60px → scrollLeft 增加 60（旧版 scrollLeft = start - delta）。
      mouse(list, 'mousedown', 200);
      await nextTick();
      expect(list.classList.contains('is-dragging')).toBe(true);
      mouse(list, 'mousemove', 140);
      await nextTick();
      expect(list.scrollLeft).toBe(60);

      // 继续拖：增量始终相对按下点，不会累积漂移。
      mouse(list, 'mousemove', 80);
      await nextTick();
      expect(list.scrollLeft).toBe(120);

      // 松开：dragging 类去掉，后续 mousemove 不再滚动。
      mouse(list, 'mouseup', 80);
      await nextTick();
      expect(list.classList.contains('is-dragging')).toBe(false);
      list.scrollLeft = 40;
      mouse(list, 'mousemove', 100);
      await nextTick();
      expect(list.scrollLeft).toBe(40);

      // 反向拖（向右）递减 scrollLeft：100 - (280-200) = 20。
      list.scrollLeft = 100;
      mouse(list, 'mousedown', 200);
      mouse(list, 'mousemove', 280);
      mouse(list, 'mouseup', 280);
      await nextTick();
      expect(list.scrollLeft).toBe(20);
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('ends the drag when the pointer leaves the strip', async () => {
    phoneStore.state = seededCard();
    phoneStore.character = null;
    const { host, app, list } = await mount();
    try {
      list.scrollLeft = 0;
      mouse(list, 'mousedown', 200);
      await nextTick();
      expect(list.classList.contains('is-dragging')).toBe(true);
      mouse(list, 'mouseleave', 200);
      await nextTick();
      expect(list.classList.contains('is-dragging')).toBe(false);
      mouse(list, 'mousemove', 120);
      await nextTick();
      expect(list.scrollLeft).toBe(0);
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('ignores non-primary buttons and returns to the idle cursor', async () => {
    phoneStore.state = seededCard();
    phoneStore.character = null;
    const { host, app, list } = await mount();
    try {
      list.scrollLeft = 0;
      mouse(list, 'mousedown', 200, 2);
      await nextTick();
      expect(list.classList.contains('is-dragging')).toBe(false);
      mouse(list, 'mousemove', 100, 2);
      await nextTick();
      expect(list.scrollLeft).toBe(0);
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('still selects a character on a plain click (no drag) and keeps the click working after a tiny jitter', async () => {
    phoneStore.state = seededCard();
    phoneStore.character = null;
    const { host, app, list } = await mount();
    try {
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('沐遇露的日记');

      // 纯点击（没有 mousedown/mousemove）：切换角色。
      const other = host.querySelector('[data-sp-test="diary-character-林深见露"]') as HTMLButtonElement;
      other.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('林深见露的日记');

      // 阈值内的轻微抖动（2px ≤ 4px）：不算拖拽，点击照常选中。
      list.scrollLeft = 0;
      mouse(list, 'mousedown', 200);
      mouse(list, 'mousemove', 202);
      mouse(list, 'mouseup', 202);
      await nextTick();
      expect(list.scrollLeft).toBe(0);
      (host.querySelector('[data-sp-test="diary-character-奈奈"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('奈奈的日记');
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('does not switch character when a real drag ends on a card (drag beats click)', async () => {
    phoneStore.state = seededCard();
    phoneStore.character = null;
    const { host, app, list } = await mount();
    try {
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('沐遇露的日记');
      list.scrollLeft = 0;

      // 从角色卡上按下、拖 80px、在同一张卡上松手 → 浏览器会补一个 click，但不应切换角色。
      const target = host.querySelector('[data-sp-test="diary-character-林深见露"]') as HTMLButtonElement;
      mouse(target, 'mousedown', 300);
      mouse(target, 'mousemove', 220);
      mouse(target, 'mouseup', 220);
      await nextTick();
      expect(list.scrollLeft).toBe(80);
      target.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('沐遇露的日记');

      // 吞掉一次之后恢复正常：下一次点击仍能切换。
      target.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('林深见露的日记');
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('keeps the strip scrollable and the character list unchanged for a single-contact card', async () => {
    const card = makeCard();
    card.profile.contacts = [{ id: 'c1', name: '沐遇露', nickname: '沐遇露', avatar: '', roleCode: 1 }] as CardState['profile']['contacts'];
    phoneStore.state = card;
    phoneStore.character = null;
    const { host, app, list } = await mount();
    try {
      const options = Array.from(list.querySelectorAll('[role="option"]'));
      expect(options).toHaveLength(1);
      mouse(list, 'mousedown', 200);
      mouse(list, 'mousemove', 140);
      mouse(list, 'mouseup', 140);
      await nextTick();
      expect(list.scrollLeft).toBe(60);
      expect(host.querySelector('[data-sp-test="diary-list-title"]')!.textContent).toBe('沐遇露的日记');
    } finally {
      app.unmount();
      host.remove();
    }
  });
});
