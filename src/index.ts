/**
 * 小手机 2 · SillyTavern 原生扩展入口（0.1.0）
 *
 * 只做启动装配与生命周期：
 * 1. 等 SillyTavern.getContext 可用（不依赖 TavernHelper / JS-Slash-Runner）；
 * 2. 在 document.body 创建 host -> attachShadow({ mode: 'open' })；
 * 3. 把 src/styles.css?inline 的文本注入 shadow root，并把 Vue App 挂载到 shadow 内；
 *    同时 `import './styles.css'` 让构建产出 manifest 需要的 dist/index.css；
 * 4. `void initializeStore()` 读当前角色卡状态；
 * 5. 注册消息捕获（只解析 assistant 楼层）与预发送短编号还原（capture 阶段）；
 * 6. pagehide 时 unmount、取消事件、停 store、移除 host。
 */
// 必须排在最前面：Vue 的运行时代码里保留了 process.env.NODE_ENV 判断，
// 而酒馆页面没有 process 全局；这个副作用模块先于 Vue 求值补上 shim。
import './app/shell/env-shim';
import { createApp, watch, type App as VueApp, type WatchStopHandle } from 'vue';
import App from './app/App.vue';
import './styles.css';
import stylesText from './styles.css?inline';
import {
  initializeStore,
  phoneStore,
  reloadForCharacter,
  saveNow,
  stopStore,
} from './app/store';
import {
  getActiveChatId,
  getActiveCharacter,
  isTavernAvailable,
  onTavernEvent,
  type TavernUnsubscribe,
} from './platform/tavern';import { setupPreSendRestore } from './modules/messages/service';
import { rescanPhoneMessagesV02, setupMessageCaptureV02 } from './modules/messages/v02';
import { disposePhonePrompt, installPhonePrompt } from './modules/prompts';
import { installAutoReplyGeneration } from './app/auto-reply';
import { applyLegacyBeautify, installLegacyBeautify, uninstallLegacyBeautify } from './app/beautify';
import { readHistoryReadCount } from './app/display-settings';
import { setupAppContentCapture, teardownAppContentCapture } from './app/app-content-capture';
import { disposePhoneAppsPrompt, installPhoneAppsPrompt } from './app/app-prompt';
import { installChatBodyRender } from './app/chat-body-render';
import { installPhoneBlockStripper } from './app/prompt-stripper';
import { disposeContextInjection, installContextInjection } from './app/context-inject';

const HOST_ID = 'smallphone-root';
const WAIT_INTERVAL_MS = 100;

interface SmallPhoneGlobal {
  __smallphone2Dispose?: () => void;
}

const globalScope = globalThis as typeof globalThis & SmallPhoneGlobal;

let disposed = false;
let teardown: (() => void) | null = null;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** 等 SillyTavern.getContext 可用；页面卸载/被清理时立刻放弃。 */
async function waitForTavern(): Promise<boolean> {
  while (!disposed) {
    if (isTavernAvailable()) return true;
    await sleep(WAIT_INTERVAL_MS);
  }
  return false;
}

async function waitForBody(): Promise<void> {
  if (typeof document === 'undefined' || document.body) return;
  await new Promise<void>(resolve => {
    const onReady = (): void => resolve();
    document.addEventListener('DOMContentLoaded', onReady, { once: true });
  });
}

/** 清理一切：UI、事件订阅、消息捕获、预发送监听、store、host。幂等。 */
function dispose(): void {
  if (disposed) return;
  disposed = true;
  if (typeof window !== 'undefined') window.removeEventListener('pagehide', handlePageHide);
  const run = teardown;
  teardown = null;
  try {
    run?.();
  } catch (error) {
    console.error('[小手机] 清理失败：', error);
  }
  if (globalScope.__smallphone2Dispose === dispose) delete globalScope.__smallphone2Dispose;
}

function handlePageHide(): void {
  dispose();
}

async function bootstrap(): Promise<void> {
  await waitForBody();
  const ready = await waitForTavern();
  if (!ready || disposed || typeof document === 'undefined' || !document.body) return;

  // 上一次脚本求值遗留的 host（扩展热重载 / 重复加载）先清掉。
  document.getElementById(HOST_ID)?.remove();

  // ---- host（挂到主文档，不再用 Shadow DOM） ----
  // 旧版小手机就在主文档里，角色卡里保留的美化 / 旧聊天自定义 CSS 都是按
  // `.phone-wrapper .phone-container .chat-detail` 这类选择器写的；挂主文档才能继续生效。
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('data-smallphone', 'host');
  document.body.appendChild(host);

  // 把同一份 styles.css 注入主文档 head（manifest 的 index.css 也会加载，这里保证
  // 即使只求值 index.js 时样式也在；规则都限定在 .phone-wrapper / .sp- 下）。
  const styleElement = document.createElement('style');
  styleElement.id = 'smallphone-styles';
  styleElement.setAttribute('data-sp-inline-style', '');
  styleElement.textContent = stylesText;
  document.head.appendChild(styleElement);

  const mountPoint = document.createElement('div');
  mountPoint.setAttribute('data-sp-mount', '');
  mountPoint.className = 'smallphone-mount';
  host.appendChild(mountPoint);

  // ---- mount Vue ----
  const app: VueApp<Element> = createApp(App);
  app.config.errorHandler = (error: unknown) => {
    console.error('[小手机] 界面错误：', error);
  };
  app.mount(mountPoint);

  // ---- 消息事件接线（只由入口调用 capture；user 楼层不解析） ----
  let stopCapture: (() => void) | null = null;
  let stopCaptureV02: (() => void) | null = null;
  let stopAppContent: (() => void) | null = null;
  let stopAutoReply: (() => void) | null = null;
  let stopPreSend: (() => void) | null = null;
  let stopPrompt: (() => void) | null = null;
  let stopChatBodyRender: (() => void) | null = null;
  let stopPromptStripper: (() => void) | null = null;
  let stopContextInject: (() => void) | null = null;
  let stopBeautifyWatch: WatchStopHandle | null = null;
  const eventUnsubscribers: TavernUnsubscribe[] = [];

  const startMessageWiring = (): void => {
    if (disposed) return;

    // 兜底同步：如果启动时没有选中角色卡，store.initializeStore 会提前返回、不会注册
    // 它自己的 CHAT_CHANGED / CHARACTER_EDITED 监听。此后即使恢复/切换了角色卡，
    // phoneStore.character 也会停在旧值（或 null）。
    //
    // 这里对比 live 角色与 phoneStore.character：
    // - store 自己已经处理过切换 -> 两者 avatar 相同，直接跳过（不重复 reload、不丢未保存改动）；
    // - store 没有监听/没同步 -> 由我们 reloadForCharacter() 并回扫新聊天。
    //
    // 注意：这两个监听必须在 setupMessageCapture() 之前注册。这样 CHAT_CHANGED 时
    // 先同步好新角色卡状态，后面的 capture 回扫才会把新聊天的消息写进新卡而不是旧卡。
    const syncIfStoreMissed = (): void => {
      if (disposed) return;
      const active = getActiveCharacter();
      const activeAvatar = active?.avatar ?? null;
      const currentAvatar = phoneStore.character?.avatar ?? null;
      const activeChatId = getActiveChatId();
      const currentChatId = phoneStore.chatId ?? '';
      // 同一张卡的新聊天：avatar 没变，但 chatId 变了，也必须重新读新聊天的消息。
      if (activeAvatar === currentAvatar && activeChatId === currentChatId) return;
      void reloadForCharacter(active, activeChatId)
        .then(() => {
          if (!disposed) void rescanPhoneMessagesV02(readHistoryReadCount());
        })
        .catch((error: unknown) => {
          console.warn('[小手机] 缺少角色卡状态时重新加载失败：', error);
        });
    };
    for (const eventName of ['CHAT_CHANGED', 'CHARACTER_EDITED']) {
      try {
        eventUnsubscribers.push(onTavernEvent(eventName, syncIfStoreMissed));
      } catch (error) {
        console.warn(`[小手机] 无法订阅酒馆事件 ${eventName}：`, error);
      }
    }

    // V0.2 管线（§6：旧纯文本 18 位管线停止解析）：
    // phone_message 块 → 20 位编号派生 + 编号写回正文 + 新聊天登记。
    try {
      stopCaptureV02 = setupMessageCaptureV02();
      // 启动回扫：把当前聊天里还没编号的 phone_message 块补编号并写回正文。
      void rescanPhoneMessagesV02(readHistoryReadCount());
    } catch (error) {
      console.warn('[小手机] 安装 V0.2 消息捕获失败：', error);
    }
    // 手机 App 内容块（论坛/动态/日历/…）走独立捕获；与消息捕获互不影响。
    stopAppContent = setupAppContentCapture();
    // 1.0.0 自动回复：GENERATION_ENDED 后由外部 AI 主动生成私聊/群聊/动态/直播（旧版同款能力）。
    // 必须在 App 内容捕获之后订阅，保证主楼层的块先入库；内部自带延迟与防重跑。
    try {
      stopAutoReply = installAutoReplyGeneration();
    } catch (error) {
      console.warn('[小手机] 安装自动回复生成失败：', error);
    }

    // 提示词注入：V0.2 §4.7 —— 两个 setExtensionPrompt key（smallphone / smallphone_apps）
    // 已退役；V1.9.0 起全插件只保留一个注入点（smallphone2_data，context-inject.ts 直接注入）。
    // 启动时清理一次旧实例可能残留的注入值（1.2.0 及以前版本写入的 key）。
    try {
      disposePhonePrompt();
      disposePhoneAppsPrompt();
    } catch (error) {
      console.warn('[小手机] 清理退役提示词注入失败：', error);
    }

    // 1.2.0 酒馆正文渲染 / 1.5.0 正则优先级：把 AI 正文里的 phone_* / 聊天记录 / 尾部追加块
    // 渲染成手机卡片。插件不向酒馆全局/角色正则导入任何规则；先由酒馆自己的正则执行完，
    // 插件正则（正文切块/卡片）再执行——插件正则最低优先级。不改楼层原文。
    try {
      stopChatBodyRender = installChatBodyRender();
    } catch (error) {
      console.warn('[小手机] 安装正文渲染失败：', error);
    }

    // V0.2 §3 提示词隐藏：在所有酒馆正则之后（最低优先级）剥掉发给 AI 的 phone_* 块。
    // 必须最后安装（酒馆按订阅顺序 emit，本插件内部自己的顺序里它排最末）。
    try {
      stopPromptStripper = installPhoneBlockStripper();
    } catch (error) {
      console.warn('[小手机] 安装提示词隐藏失败：', error);
    }

    // V1.9.0 上下文注入：GENERATION_ENDED / CHAT_CHANGED / 新消息事件兜底刷新
    // （保存防抖路径已在 saveNow 成功后刷新；这里兜底 AI 楼层写入后的数据变化）。
    try {
      stopContextInject = installContextInjection();
    } catch (error) {
      console.warn('[小手机] 安装上下文注入失败：', error);
    }
  };

  stopPreSend = setupPreSendRestore();

  void initializeStore()
    .then(() => {
      installLegacyBeautify();
      applyLegacyBeautify();
      // 状态可能晚于第一次 beautify 才填好（首次保存 / 异步初始化）；字体与旧 CSS 随状态刷新。
      stopBeautifyWatch = watch(
        () => [phoneStore.state, phoneStore.state?.profile.user?.font] as const,
        () => applyLegacyBeautify(),
        { flush: 'post' },
      );
      startMessageWiring();
    })
    .catch((error: unknown) => {
      console.error('[小手机] 初始化角色卡状态失败：', error);
      try {
        installLegacyBeautify();
      } catch {
        // 美化兼容失败不影响主流程
      }
      // 即便 store 初始化抛错，也尽量接上捕获（capture 自身会在 state 为空时安全跳过）。
      startMessageWiring();
    });

  teardown = () => {
    stopCapture?.();
    stopCapture = null;
    stopCaptureV02?.();
    stopCaptureV02 = null;
    stopAppContent?.();
    stopAppContent = null;
    stopAutoReply?.();
    stopAutoReply = null;
    stopChatBodyRender?.();
    stopChatBodyRender = null;
    stopPromptStripper?.();
    stopPromptStripper = null;
    stopContextInject?.();
    stopContextInject = null;
    try {
      disposeContextInjection();
    } catch (error) {
      console.warn('[小手机] 卸载上下文注入失败：', error);
    }
    teardownAppContentCapture();
    stopPreSend?.();
    stopPreSend = null;
    stopBeautifyWatch?.();
    stopBeautifyWatch = null;
    try {
      disposePhonePrompt();
      disposePhoneAppsPrompt();
      stopPrompt = null;
    } catch (error) {
      console.warn('[小手机] 卸载提示词注入失败：', error);
    }
    for (const off of eventUnsubscribers.splice(0)) {
      try {
        off();
      } catch (error) {
        console.warn('[小手机] 取消酒馆事件订阅失败：', error);
      }
    }
    try {
      app.unmount();
    } catch (error) {
      console.warn('[小手机] 卸载 Vue 界面失败：', error);
    }
    // 页面关闭前尽量把防抖中的改动刷进角色卡（异步，不阻塞卸载）。
    try {
      void saveNow();
    } catch (error) {
      console.warn('[小手机] 页面关闭前保存失败：', error);
    }
    stopStore();
    try {
      uninstallLegacyBeautify();
    } catch {
      // ignore
    }
    styleElement.remove();
    host.remove();
  };
}

// ---- 浏览器环境才启动；方便在非浏览器里被安全 import ----
if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  // 扩展脚本被重复求值时，先让旧实例清理（避免两个手机壳 / 双份监听）。
  try {
    globalScope.__smallphone2Dispose?.();
  } catch (error) {
    console.warn('[小手机] 清理旧实例失败：', error);
  }
  globalScope.__smallphone2Dispose = dispose;
  window.addEventListener('pagehide', handlePageHide);
  void bootstrap();
}
