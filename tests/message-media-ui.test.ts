// @vitest-environment happy-dom
/**
 * ChatDetail 组件级冒烟测试（真实挂载 .vue）：
 * 入站语音 / 图片气泡渲染 → 加号面板 → 模拟录音 → 预发送展开 → 图片校验与占位 → 本机编辑。
 * 用 happy-dom 的 DOM 点击 / input 事件驱动，不依赖真实浏览器或网络。
 * （没有麦克风 API 时，语音面板自动回退到计时模拟，正是真实 QA 的无权限路径。）
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp, nextTick, type App as VueApp } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import {
  captureAssistantMessageText,
  expandOutboxTextareaIfNeeded,
  getMessageRecords,
  resetTransientMessages,
  setActiveConversation,
} from '../src/modules/messages/service';
import ChatDetail from '../src/modules/messages/ui/ChatDetail.vue';

let app: VueApp | null = null;

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'a', name: '奈奈', nickname: '奈奈', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function mountChat(): Promise<HTMLElement> {
  const container = document.createElement('div');
  container.id = 'chat-mount';
  document.body.appendChild(container);
  const conversation = {
    key: 'private:奈奈',
    kind: 'private' as const,
    name: '奈奈',
    title: '奈奈',
    avatar: '',
    latest: null,
    messageCount: 0,
  };
  app = createApp(ChatDetail, { conversation });
  app.mount(container);
  await nextTick();
  return container;
}

function q<T extends Element = HTMLElement>(root: ParentNode, testId: string): T {
  const el = root.querySelector<T>(`[data-sp-test="${testId}"]`);
  if (!el) throw new Error(`missing data-sp-test=${testId}`);
  return el;
}

function setInput(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('ChatDetail UI smoke: voice/image', () => {
  beforeEach(() => {
    stopStore();
    resetTransientMessages();
    setActiveConversation(null);
    freshCard();
    document.body.innerHTML = '<textarea id="send_textarea"></textarea>';
  });

  afterEach(() => {
    if (app) {
      app.unmount();
      app = null;
    }
    setActiveConversation(null);
    phoneStore.state = null;
    resetTransientMessages();
  });

  it('renders inbound voice/image bubbles and sends voice/image from composer', async () => {
    captureAssistantMessageText(
      '私聊：奈奈\n22:10 [语音 8秒] 怎么还不睡\n22:11 [图片：海边的夕阳](https://cdn.example.com/a.jpg)\n22:12 [图片：没有链接的图]\n22:13 普通文字',
      { floor: 2, date: '2025-09-05', sourceChatId: 'chat-A' },
    );
    const root = await mountChat();
    expect(root.querySelectorAll('[data-sp-test="message"]')).toHaveLength(4);

    const voice0 = q(root, 'voice-bubble-0');
    expect(voice0.getAttribute('data-duration')).toBe('8');
    expect(voice0.getAttribute('data-sp-test')).toBe('voice-bubble-0');
    expect(q(root, 'voice-text-0').textContent).toContain('怎么还不睡');
    expect(q(root, 'voice-duration-0').textContent).toBe('8″');

    // 图片：有 URL 渲染 img，无 URL 渲染蓝底占位卡。
    expect(q(root, 'image-bubble-0').getAttribute('data-has-url')).toBe('true');
    expect(root.querySelector('[data-sp-test="image-img-0"]')).toBeTruthy();
    expect(q(root, 'image-desc-0').textContent).toContain('海边的夕阳');
    const image1 = q(root, 'image-bubble-1');
    expect(image1.getAttribute('data-has-url')).toBe('false');
    expect(root.querySelector('[data-sp-test="image-placeholder-1"]')).toBeTruthy();
    expect(root.querySelector('[data-sp-test="image-img-1"]')).toBeFalsy();
    expect(q(root, 'image-desc-1').textContent).toContain('没有链接的图');

    // 有 URL 但图片加载失败（断网 / 坏链）：自动换成占位卡，不留下裂图。
    q(root, 'image-img-0').dispatchEvent(new Event('error'));
    await nextTick();
    expect(root.querySelector('[data-sp-test="image-img-0"]')).toBeFalsy();
    expect(root.querySelector('[data-sp-test="image-placeholder-0"]')).toBeTruthy();
    expect(q(root, 'image-placeholder-0').textContent).toContain('图片加载失败');

    // 打开加号面板 → 语音入口可用。
    q(root, 'chat-plus').click();
    await nextTick();
    expect(q(root, 'chat-tools')).toBeTruthy();
    q(root, 'chat-attach-voice').click();
    await nextTick();
    expect(q(root, 'voice-panel')).toBeTruthy();

    // 没有麦克风环境 → 点击录音自动回退为计时模拟；再点停止得到时长。
    q(root, 'voice-record-toggle').click();
    await wait(320);
    await nextTick();
    expect(root.querySelector('[data-sp-test="voice-notice"]')).toBeTruthy();
    q(root, 'voice-record-toggle').click();
    await nextTick();
    const durationInput = q<HTMLInputElement>(root, 'voice-duration-input');
    expect(Number(durationInput.value)).toBeGreaterThanOrEqual(1);
    setInput(q<HTMLTextAreaElement>(root, 'voice-transcript-input'), '刚录的语音');
    await nextTick();
    q(root, 'voice-send').click();
    await nextTick();
    await nextTick();

    const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
    expect(textarea.value).toMatch(/^\([0-9A-F]{18}\)$/);
    const localVoice = root.querySelector('[data-sp-test="voice-bubble-1"]');
    expect(localVoice).toBeTruthy();
    expect(localVoice!.getAttribute('data-duration')).toBe(String(Number(durationInput.value)));
    expect(q(root, 'voice-text-1').textContent).toContain('刚录的语音');
    expect(root.querySelector('[data-sp-test="voice-panel"]')).toBeFalsy();
    // 展开到酒馆的文案与本地气泡同一格式。
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toContain('【我发出的手机消息】\n私聊：奈奈\n[语音 ');
    expect(textarea.value).toContain('秒] 刚录的语音');
    await nextTick();
    // 轻点本地语音条播放（模拟播放条，不抛错）。
    q<HTMLButtonElement>(root, 'voice-play-1').click();
    await nextTick();
    expect(localVoice!.getAttribute('data-playing')).toBe('true');
    q<HTMLButtonElement>(root, 'voice-play-1').click();
    await nextTick();
    expect(localVoice!.getAttribute('data-playing')).toBe('false');

    // 图片面板：描述必填 + 可选 URL 校验 + 无 URL 占位卡。
    q(root, 'chat-plus').click();
    await nextTick();
    q(root, 'chat-attach-image').click();
    await nextTick();
    expect(q(root, 'image-panel')).toBeTruthy();
    q(root, 'image-send').click();
    await nextTick();
    expect(q(root, 'image-error').textContent).toContain('图片描述');
    setInput(q<HTMLInputElement>(root, 'image-desc-input'), '窗台上的猫');
    setInput(q<HTMLInputElement>(root, 'image-url-input'), 'javascript:alert(1)');
    await nextTick();
    q(root, 'image-send').click();
    await nextTick();
    expect(q(root, 'image-error').textContent).toContain('图片链接无效');
    setInput(q<HTMLInputElement>(root, 'image-url-input'), '');
    await nextTick();
    q(root, 'image-send').click();
    await nextTick();
    await nextTick();
    expect(root.querySelector('[data-sp-test="image-bubble-2"]')).toBeTruthy();
    expect(root.querySelector('[data-sp-test="image-placeholder-2"]')).toBeTruthy();
    expect(q(root, 'image-desc-2').textContent).toContain('窗台上的猫');
    expect(textarea.value).toMatch(/\([0-9A-F]{18}\)$/);

    // 消息编辑：本机编辑 → 已编辑标记 + 持久化 + 不改原始 AI 正文。
    const editButtons = root.querySelectorAll<HTMLButtonElement>('[data-sp-test="message-edit"]');
    expect(editButtons.length).toBe(4);
    editButtons[0]!.click();
    await nextTick();
    setInput(q<HTMLTextAreaElement>(root, 'message-edit-input'), '[语音 9秒] 改过的转写');
    await nextTick();
    q(root, 'message-edit-save').click();
    await nextTick();
    expect(q(root, 'voice-text-0').textContent).toContain('改过的转写');
    expect(q(root, 'voice-duration-0').textContent).toBe('9″');
    const edited = getMessageRecords().find(record => record.id === '000225090522100001')!;
    expect(edited.text).toBe('[语音 9秒] 改过的转写');
    expect(edited.editedAt).toBeGreaterThan(0);
  });

  it('麦克风授权一直不返回时自动超时回退为计时模拟，不卡在“准备中”', async () => {
    const originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
    const originalRecorder = (window as unknown as { MediaRecorder?: unknown }).MediaRecorder;
    // 模拟“浏览器有 MediaRecorder，但 getUserMedia 的授权弹窗一直没人点”的真实卡点。
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: () => new Promise(() => {}) },
    });
    (window as unknown as { MediaRecorder?: unknown }).MediaRecorder = class {};
    try {
      const root = await mountChat();
      q(root, 'chat-plus').click();
      await nextTick();
      q(root, 'chat-attach-voice').click();
      await nextTick();
      q(root, 'voice-record-toggle').click();
      await wait(300);
      await nextTick();
      // 还在等同授权：按钮显示“准备中…”，不会误让用户以为已经在录音。
      const recordButton = q<HTMLButtonElement>(root, 'voice-record-toggle');
      expect(recordButton.textContent).toContain('准备中');

      await wait(2400);
      await nextTick();
      expect(q(root, 'voice-notice').textContent).toContain('超时');
      expect(recordButton.textContent).toContain('停止录音');
      await wait(700);
      await nextTick();
      expect(root.querySelector('[data-sp-test="voice-timer"]')!.textContent).not.toBe('0:00');

      // 回退后计时可用：停止即得到时长，可继续发送。
      recordButton.click();
      await nextTick();
      expect(Number(q<HTMLInputElement>(root, 'voice-duration-input').value)).toBeGreaterThanOrEqual(1);
      setInput(q<HTMLTextAreaElement>(root, 'voice-transcript-input'), '超时也能发');
      await nextTick();
      q(root, 'voice-send').click();
      await nextTick();
      await nextTick();
      expect(root.querySelector('[data-sp-test="voice-bubble-0"]')).toBeTruthy();
      expect(q(root, 'voice-text-0').textContent).toContain('超时也能发');
    } finally {
      if (originalRecorder === undefined) {
        delete (window as unknown as { MediaRecorder?: unknown }).MediaRecorder;
      } else {
        (window as unknown as { MediaRecorder?: unknown }).MediaRecorder = originalRecorder;
      }
      if (originalMediaDevices) {
        Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices);
      } else {
        delete (navigator as unknown as { mediaDevices?: unknown }).mediaDevices;
      }
    }
  });
});
