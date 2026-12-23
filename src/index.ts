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
import { createApp, type App as VueApp } from 'vue';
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
  getActiveCharacter,
  isTavernAvailable,
  onTavernEvent,
  type TavernUnsubscribe,
} from './platform/tavern';
import {
  rescanRecentAssistantMessages,
  setupMessageCapture,
  setupPreSendRestore,
} from './modules/messages/service';
import { disposePhonePrompt, installPhonePrompt } from './modules/prompts';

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

  // ---- host + shadow root ----
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('data-smallphone', 'host');
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });

  // 把同一份 styles.css 注入 shadow：manifest 的全局 index.css 进不了 shadow DOM，
  // 所以手机 UI 的样式必须由这里带进来（所有规则均 .sp- 前缀）。
  const styleElement = document.createElement('style');
  styleElement.setAttribute('data-sp-inline-style', '');
  styleElement.textContent = stylesText;
  shadow.appendChild(styleElement);

  const mountPoint = document.createElement('div');
  mountPoint.setAttribute('data-sp-mount', '');
  shadow.appendChild(mountPoint);

  // ---- mount Vue ----
  const app: VueApp<Element> = createApp(App);
  app.config.errorHandler = (error: unknown) => {
    console.error('[小手机] 界面错误：', error);
  };
  app.mount(mountPoint);

  // ---- 消息事件接线（只由入口调用 capture；user 楼层不解析） ----
  let stopCapture: (() => void) | null = null;
  let stopPreSend: (() => void) | null = null;
  let stopPrompt: (() => void) | null = null;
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
      if (activeAvatar === currentAvatar) return;
      void reloadForCharacter(active)
        .then(() => {
          if (!disposed) rescanRecentAssistantMessages();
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

    rescanRecentAssistantMessages();
    stopCapture = setupMessageCapture();

    // 提示词注入：手机消息格式说明 + 可引用编号。不打开「提示词」页也生效；
    // 模块关闭时 install 内部会自动把注入清空。
    try {
      stopPrompt = installPhonePrompt();
    } catch (error) {
      console.warn('[小手机] 安装提示词注入失败：', error);
    }
  };

  stopPreSend = setupPreSendRestore();

  void initializeStore()
    .then(() => {
      startMessageWiring();
    })
    .catch((error: unknown) => {
      console.error('[小手机] 初始化角色卡状态失败：', error);
      // 即便 store 初始化抛错，也尽量接上捕获（capture 自身会在 state 为空时安全跳过）。
      startMessageWiring();
    });

  teardown = () => {
    stopCapture?.();
    stopCapture = null;
    stopPreSend?.();
    stopPreSend = null;
    try {
      disposePhonePrompt();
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
