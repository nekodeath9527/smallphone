// @vitest-environment happy-dom
/**
 * ChatDetail 组件级冒烟测试（真实挂载 .vue）：
 * 入站语音 / 图片气泡渲染 → 加号面板 → 旧版同款纯计时模拟 → 预发送展开 → 图片校验与占位 → 本机编辑。
 * 用 happy-dom 的 DOM 点击 / input 事件驱动，不依赖真实浏览器或网络。
 * （语音面板不请求麦克风权限、不创建 MediaRecorder、不生成 blob；即使浏览器提供这些 API 也一样。）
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

  it('对方表情按名称显示图片，找不到则保留原文', async () => {
    phoneStore.state!.assets.stickers.push({name:'挥手.gif',url:'https://example.test/wave.gif'});
    captureAssistantMessageText('私聊：奈奈\n22:10 [表情:挥手]\n22:11 [表情：缺失]', {floor:2,date:'2025-09-05',sourceChatId:'chat-A'});
    const root = await mountChat();
    expect(root.querySelector('img.msg-sticker')?.getAttribute('src')).toBe('https://example.test/wave.gif');
    expect(root.textContent).toContain('[表情：缺失]');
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

    // 旧版同款纯计时模拟：点击开始立即进入计时（不请求麦克风），再点停止得到自动填入的时长。
    q(root, 'voice-record-toggle').click();
    await nextTick();
    expect(q(root, 'voice-hint').textContent).toContain('计时模拟中');
    expect(q<HTMLButtonElement>(root, 'voice-record-toggle').textContent).toContain('停止录音');
    expect(q<HTMLButtonElement>(root, 'voice-record-toggle').getAttribute('aria-label')).toBe('停止计时模拟');
    expect(root.querySelector('[data-sp-test="voice-notice"]')).toBeFalsy();
    await wait(320);
    await nextTick();
    q(root, 'voice-record-toggle').click();
    await nextTick();
    const durationInput = q<HTMLInputElement>(root, 'voice-duration-input');
    expect(Number(durationInput.value)).toBeGreaterThanOrEqual(1);
    expect(q(root, 'voice-hint').textContent).toContain('录音完成，可发送');
    expect(q(root, 'voice-timer').textContent).not.toBe('0:00');
    setInput(q<HTMLTextAreaElement>(root, 'voice-transcript-input'), '刚录的语音');
    await nextTick();
    q(root, 'voice-send').click();
    await nextTick();
    await nextTick();

    const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
    expect(textarea.value).toMatch(/^\(message:[0-9A-F]{24}\)$/);
    const localVoice = root.querySelector('[data-sp-test="voice-bubble-1"]');
    expect(localVoice).toBeTruthy();
    expect(localVoice!.getAttribute('data-duration')).toBe(String(Number(durationInput.value)));
    // 纯计时模拟发送：本地气泡不带 audioUrl / blob。
    expect(localVoice!.getAttribute('data-has-audio')).toBe('false');
    expect(q(root, 'voice-text-1').textContent).toContain('刚录的语音');
    expect(root.querySelector('[data-sp-test="voice-panel"]')).toBeFalsy();
    // 展开到酒馆的文案与本地气泡同一格式（V0.2 行格式：20位编号 00:正文）。
    expect(expandOutboxTextareaIfNeeded(textarea)).toBe(true);
    expect(textarea.value).toContain('【我发出的手机消息】');
    expect(textarea.value).toMatch(/私聊:[0-9A-F]{4} 主视角:00 时间:\d{2}:\d{2}/);
    expect(textarea.value).toContain('00:[语音 ');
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
    expect(textarea.value).toMatch(/\(message:[0-9A-F]{24}\)$/);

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

  it('即使浏览器提供 MediaRecorder/getUserMedia，也只做计时模拟，绝不请求麦克风权限或生成 blob', async () => {
    const originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
    const originalRecorder = (window as unknown as { MediaRecorder?: unknown }).MediaRecorder;
    const originalCreateObjectURL = (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
    let getUserMediaCalls = 0;
    let recorderConstructed = 0;
    let createObjectURLCalls = 0;
    // 模拟“浏览器确实有 MediaRecorder / getUserMedia”的完整能力环境：旧实现会立刻请求权限。
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: () => {
          getUserMediaCalls += 1;
          return new Promise(() => {});
        },
      },
    });
    (window as unknown as { MediaRecorder?: unknown }).MediaRecorder = class {
      constructor() {
        recorderConstructed += 1;
      }
      start(): void {}
      stop(): void {}
    };
    (URL as unknown as { createObjectURL?: unknown }).createObjectURL = () => {
      createObjectURLCalls += 1;
      return 'blob:should-not-be-created';
    };
    try {
      const root = await mountChat();
      q(root, 'chat-plus').click();
      await nextTick();
      q(root, 'chat-attach-voice').click();
      await nextTick();
      const recordButton = q<HTMLButtonElement>(root, 'voice-record-toggle');
      expect(recordButton.getAttribute('aria-label')).toBe('开始计时模拟');
      expect(q(root, 'voice-hint').textContent).toContain('旧版同款计时模拟');
      expect(q(root, 'voice-timer').textContent).toBe('0:00');

      recordButton.click();
      await nextTick();
      // 点击开始立即进入计时模拟：不等待任何授权、不出现“准备中/回退提示”。
      expect(getUserMediaCalls).toBe(0);
      expect(recorderConstructed).toBe(0);
      expect(recordButton.textContent).toContain('停止录音');
      expect(recordButton.getAttribute('aria-label')).toBe('停止计时模拟');
      expect(q(root, 'voice-hint').textContent).toContain('计时模拟中');
      expect(root.querySelector('[data-sp-test="voice-notice"]')).toBeFalsy();

      await wait(1200);
      await nextTick();
      expect(q(root, 'voice-timer').textContent).not.toBe('0:00');
      expect(getUserMediaCalls).toBe(0);
      expect(recorderConstructed).toBe(0);
      expect(createObjectURLCalls).toBe(0);

      // 停止即自动填入秒数，可手填转写并发送纯文字语音条。
      recordButton.click();
      await nextTick();
      expect(recordButton.textContent).toContain('重新录音');
      expect(q(root, 'voice-hint').textContent).toContain('录音完成，可发送');
      expect(Number(q<HTMLInputElement>(root, 'voice-duration-input').value)).toBeGreaterThanOrEqual(1);
      setInput(q<HTMLTextAreaElement>(root, 'voice-transcript-input'), '纯计时模拟也能发');
      await nextTick();
      q(root, 'voice-send').click();
      await nextTick();
      await nextTick();
      expect(root.querySelector('[data-sp-test="voice-panel"]')).toBeFalsy();
      const localVoice = q(root, 'voice-bubble-0');
      expect(localVoice.getAttribute('data-has-audio')).toBe('false');
      expect(q(root, 'voice-text-0').textContent).toContain('纯计时模拟也能发');
      const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea')!;
      expect(textarea.value).toMatch(/^\(message:[0-9A-F]{24}\)$/);
      expect(textarea.value).not.toContain('blob:');
      // 整段流程下来：没有请求麦克风、没有 new MediaRecorder、没有创建 blob URL。
      expect(getUserMediaCalls).toBe(0);
      expect(recorderConstructed).toBe(0);
      expect(createObjectURLCalls).toBe(0);
    } finally {
      if (originalRecorder === undefined) {
        delete (window as unknown as { MediaRecorder?: unknown }).MediaRecorder;
      } else {
        (window as unknown as { MediaRecorder?: unknown }).MediaRecorder = originalRecorder;
      }
      if (originalCreateObjectURL === undefined) {
        delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
      } else {
        (URL as unknown as { createObjectURL?: unknown }).createObjectURL = originalCreateObjectURL;
      }
      if (originalMediaDevices) {
        Object.defineProperty(navigator, 'mediaDevices', originalMediaDevices);
      } else {
        delete (navigator as unknown as { mediaDevices?: unknown }).mediaDevices;
      }
    }
  });

  it('取消或关闭语音面板会清掉计时 timer，并把状态和草稿归零', async () => {
    const root = await mountChat();
    const openVoice = async (): Promise<void> => {
      if (!root.querySelector('[data-sp-test="chat-tools"]')) {
        q(root, 'chat-plus').click();
        await nextTick();
      }
      q(root, 'chat-attach-voice').click();
      await nextTick();
      expect(q(root, 'voice-panel')).toBeTruthy();
    };

    // 1) 取消按钮：计时停止、重新打开面板时状态归零。
    await openVoice();
    q(root, 'voice-record-toggle').click();
    await nextTick();
    expect(q(root, 'voice-hint').textContent).toContain('计时模拟中');
    await wait(1200);
    await nextTick();
    expect(q(root, 'voice-timer').textContent).not.toBe('0:00');
    q(root, 'voice-cancel').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="voice-panel"]')).toBeFalsy();
    await wait(700);
    await openVoice();
    expect(q(root, 'voice-timer').textContent).toBe('0:00');
    expect(q(root, 'voice-record-toggle').textContent).toContain('开始录音');
    expect(q<HTMLButtonElement>(root, 'voice-record-toggle').getAttribute('aria-label')).toBe('开始计时模拟');
    expect(q(root, 'voice-hint').textContent).toContain('旧版同款计时模拟');
    expect(Number(q<HTMLInputElement>(root, 'voice-duration-input').value)).toBe(0);

    // 2) 面板右上角 × 关闭：同样清掉 timer 并归零，不会带着上次计时继续走。
    q(root, 'voice-record-toggle').click();
    await wait(700);
    await nextTick();
    expect(q(root, 'voice-timer').textContent).not.toBe('0:00');
    q(root, 'voice-panel-close').click();
    await nextTick();
    expect(root.querySelector('[data-sp-test="voice-panel"]')).toBeFalsy();
    await wait(700);
    await openVoice();
    expect(q(root, 'voice-timer').textContent).toBe('0:00');
    expect(q(root, 'voice-record-toggle').textContent).toContain('开始录音');
    expect(q(root, 'voice-hint').textContent).toContain('旧版同款计时模拟');
  });
});
