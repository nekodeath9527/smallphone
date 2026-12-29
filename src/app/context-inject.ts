/**
 * 小手机 2 · 上下文注入（V1.9.0）
 *
 * V1.8.x 及更早版本把手机状态写进角色世界书的固定条目「小手机2数据」（静默回流）；
 * V1.9.0 起废除世界书写入，改为插件直接把同一份内容经酒馆原生
 * `setExtensionPrompt` 注入提示词——效果等同一条常驻世界书条目，但内容由插件全权控制：
 * - 内容仍由 `buildWorldbookEntryContent` 生成（写法说明 + 联系人表 + 群聊表 + 各模块摘要 +
 *   可引用编号 + 最后消息时间），只反映当前聊天的数据；
 * - 注入 key 固定 `smallphone2_data`；位置 IN_CHAT（聊天末尾附近按深度插入）、role=SYSTEM、
 *   scan=false——参数依据见 `modules/prompts/inject.ts` 文件头的酒馆源码核对；
 * - 深度 / 楼层窗口 / 字数上限 / 可引用条数沿用 `settings.worldbookSync`（设置页改名
 *   「上下文注入」）；数据与聊天绑死：切聊天即按新聊天数据重算注入内容，读不到就注入空态；
 * - 安装时尽力删除旧版本留在角色主世界书里的「小手机2数据」条目（V1.9.0 已不再维护它，
 *   避免旧内容继续被 AI 读到）；删除失败只记日志，不影响使用。
 *
 * 刷新时机：状态 updatedAt / chatId 变化（watch）+ MESSAGE_RECEIVED / MESSAGE_SENT /
 * GENERATION_ENDED / CHARACTER_MESSAGE_RENDERED / CHAT_CHANGED 事件兜底。
 */
import { watch, type WatchStopHandle } from 'vue';
import { phoneStore } from './store';
import { getContext, getActiveChatId, isTavernAvailable, onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';
import { buildWorldbookEntryContent, readWorldbookSyncSettings, WORLDBOOK_ENTRY_NAME } from './worldbook-content';
import { getSentUserMessagesForChat } from '../modules/messages/outgoing-store';
import {
  EXTENSION_PROMPT_ROLES,
  EXTENSION_PROMPT_TYPES,
  resolveSetExtensionPrompt,
  type SetExtensionPromptFn,
} from '../platform/extension-prompt';
import {
  deleteWorldbookEntries,
  findEntryByName,
  findPromptInsertEntries,
  getCurrentPrimaryWorldbook,
  isWorldbookAvailable,
  canSaveWorldbook,
  readWorldbook,
} from '../platform/worldbook';
import { isAutoMessageEntryName } from '../modules/settings/auto-reply-settings';

/** 注入 key（全插件唯一）。 */
export const CONTEXT_INJECT_KEY = 'smallphone2_data';
/** 注入位置：聊天末尾附近按深度插入（in-chat）。 */
export const CONTEXT_INJECT_POSITION = EXTENSION_PROMPT_TYPES.IN_CHAT;
/** 注入角色：system（旁白说明，不会被当成 user/角色发言）。 */
export const CONTEXT_INJECT_ROLE = EXTENSION_PROMPT_ROLES.SYSTEM;
/** 不让世界书扫描这段注入文本（避免编号/网名误触发关键词条目）。 */
export const CONTEXT_INJECT_SCAN = false;

/** 一次注入的结果（供设置页/测试展示）。 */
export interface ContextInjectResult {
  ok: boolean;
  /** 是否真的调用了 setExtensionPrompt 写入新内容。 */
  injected: boolean;
  reason?: 'disabled' | 'no-api' | 'unchanged' | 'ok';
  error?: string;
  /** 本次注入内容的字符数（未注入时为上次注入的字数）。 */
  chars?: number;
}

export interface ContextInjectStatus {
  lastInjectedAt?: number;
  lastInjectedChars?: number;
  /** 上一次注入内容对应的酒馆聊天 id。 */
  lastInjectedChatId?: string;
  lastError?: string;
}

let stopWatch: WatchStopHandle | null = null;
let eventUnsubscribers: TavernUnsubscribe[] = [];
let installed = false;
let lastInjected = '';
let lastInjectedChatId = '';
let lastInjectedAt = 0;
let lastInjectedChars = 0;
let lastError = '';
let warnedMissingApi = false;
let cleanupAttempted = false;

/** 当前聊天楼层总数（拿不到时 0）。 */
function currentChatFloorCount(): number {
  try {
    const context = getContext() as unknown as { chat?: unknown };
    return Array.isArray(context.chat) ? context.chat.length : 0;
  } catch {
    return 0;
  }
}

/** 计算当前应当注入的全文（与旧世界书条目同一生成函数）。 */
function buildInjectContent(): string {
  const state = phoneStore.state;
  if (!state) return '';
  const settings = readWorldbookSyncSettings(state);
  return buildWorldbookEntryContent(state, {
    chatFloorCount: currentChatFloorCount(),
    settings,
    userMessages: getSentUserMessagesForChat(phoneStore.character?.avatar ?? ''),
  });
}

/** 按当前状态重算并写入酒馆；返回是否真的调用了 setExtensionPrompt。 */
function applyInject(setPrompt: SetExtensionPromptFn): ContextInjectResult {
  const settings = readWorldbookSyncSettings(phoneStore.state);
  const chatId = getActiveChatId();
  // 关闭 / 没有状态：清空注入值（只有此前确实注入过才写空，避免无意义空写）。
  if (!settings.enabled || !phoneStore.state) {
    if (lastInjected !== '') {
      setPrompt(CONTEXT_INJECT_KEY, '', CONTEXT_INJECT_POSITION, Math.max(0, settings.depth), CONTEXT_INJECT_SCAN, CONTEXT_INJECT_ROLE);
      lastInjected = '';
      lastInjectedChatId = '';
    }
    return { ok: true, injected: false, reason: 'disabled', chars: lastInjectedChars };
  }

  const content = buildInjectContent();
  const chars = Array.from(content).length;
  if (content === lastInjected && chatId === lastInjectedChatId) {
    return { ok: true, injected: false, reason: 'unchanged', chars };
  }
  setPrompt(
    CONTEXT_INJECT_KEY,
    content,
    CONTEXT_INJECT_POSITION,
    Math.max(0, Math.floor(settings.depth)),
    CONTEXT_INJECT_SCAN,
    CONTEXT_INJECT_ROLE,
  );
  lastInjected = content;
  lastInjectedChatId = chatId;
  lastInjectedAt = Date.now();
  lastInjectedChars = chars;
  lastError = '';
  return { ok: true, injected: true, reason: 'ok', chars };
}

/**
 * 立即按当前状态刷新一次注入（保存成功后 / 事件兜底 / 设置页「立即注入」按钮都走这里）。
 * 酒馆没有 setExtensionPrompt 时静默降级（warn 一次），不抛错。
 */
export function requestContextInject(): ContextInjectResult {
  const setPrompt = resolveSetExtensionPrompt();
  if (!setPrompt) {
    if (!warnedMissingApi) {
      warnedMissingApi = true;
      console.warn('[小手机] 酒馆没有提供 setExtensionPrompt，上下文注入已跳过（手机界面仍可正常使用）。');
    }
    lastError = '酒馆没有提供 setExtensionPrompt。';
    return { ok: false, injected: false, reason: 'no-api', error: lastError };
  }
  try {
    return applyInject(setPrompt);
  } catch (error) {
    lastError = error instanceof Error ? error.message : String(error);
    console.warn('[小手机] 刷新上下文注入失败：', error);
    return { ok: false, injected: false, reason: 'ok', error: lastError };
  }
}

/** 注入状态（设置页展示用；运行时信息，不持久化）。 */
export function getContextInjectStatus(): ContextInjectStatus {
  return {
    lastInjectedAt: lastInjectedAt > 0 ? lastInjectedAt : undefined,
    lastInjectedChars: lastInjectedChars > 0 ? lastInjectedChars : undefined,
    lastInjectedChatId: lastInjectedChatId !== '' ? lastInjectedChatId : undefined,
    lastError: lastError !== '' ? lastError : undefined,
  };
}

/**
 * 尽力清理旧版本写进角色主世界书的插件条目（每次会话只尝试一次）：
 * - 「小手机2数据」（V1.8.x 的世界书回流条目，V1.9.0 起改为直接注入）；
 * - 「插入世界书提示词」两条（[phone_insert:…]文中插入手机内容格式 / [phone_insert_note]）
 *   与 [auto_message:…] 主动发消息指令——V1.11.0 起插件不再往世界书写条目，
 *   这些旧条目里的旧编号格式还会教坏 AI，一并清掉。
 * 失败静默（console 记录）：不影响注入，也不抛错。
 */
export async function cleanupLegacyWorldbookEntry(): Promise<void> {
  if (cleanupAttempted) return;
  cleanupAttempted = true;
  try {
    if (!isWorldbookAvailable() || !canSaveWorldbook()) return;
    const bookName = await getCurrentPrimaryWorldbook();
    if (!bookName) return;
    const read = await readWorldbook(bookName);
    if (!read.ok) return;
    const targets: Array<{ uid: number; name: string }> = [];
    const dataEntry = findEntryByName(read.entries, WORLDBOOK_ENTRY_NAME);
    if (dataEntry) targets.push({ uid: dataEntry.uid, name: dataEntry.name });
    const promptInsert = findPromptInsertEntries(read.entries);
    if (promptInsert.main) targets.push({ uid: promptInsert.main.uid, name: promptInsert.main.name });
    if (promptInsert.note) targets.push({ uid: promptInsert.note.uid, name: promptInsert.note.name });
    const autoMessage = read.entries.find(entry => isAutoMessageEntryName(entry.name));
    if (autoMessage) targets.push({ uid: autoMessage.uid, name: autoMessage.name });
    if (targets.length === 0) return;
    await deleteWorldbookEntries(bookName, targets.map(target => target.uid));
    console.info(
      `[小手机] 已清理旧版写进世界书的插件条目（${targets.map(target => `「${target.name}」`).join('、')}）；插件不再往世界书写条目。`,
    );
  } catch (error) {
    console.warn('[小手机] 清理旧世界书条目失败（不影响注入）：', error);
  }
}

function stopWatchers(): void {
  if (stopWatch !== null) {
    try {
      stopWatch();
    } catch {
      // ignore
    }
    stopWatch = null;
  }
  for (const off of eventUnsubscribers.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
}

/**
 * 安装上下文注入：立即注入一次，并在状态/事件变化时刷新。
 * 幂等；酒馆没有 setExtensionPrompt 时静默降级。
 */
export function installContextInjection(): () => void {
  disposeContextInjection();
  installed = true;
  // 旧版世界书条目清理（尽力而为，不阻塞注入）。
  void cleanupLegacyWorldbookEntry();
  const setPrompt = resolveSetExtensionPrompt();
  if (!setPrompt) {
    if (!warnedMissingApi) {
      warnedMissingApi = true;
      console.warn('[小手机] 酒馆没有提供 setExtensionPrompt，上下文注入已跳过（手机界面仍可正常使用）。');
    }
    return disposeContextInjection;
  }
  try {
    stopWatch = watch(
      () => [
        phoneStore.state?.updatedAt,
        phoneStore.chatId,
        phoneStore.ready,
        phoneStore.state?.settings?.worldbookSync,
      ] as const,
      () => {
        try {
          requestContextInject();
        } catch {
          // watch 内异常不外抛。
        }
      },
      { flush: 'post' },
    );
  } catch {
    stopWatch = null;
  }
  if (isTavernAvailable()) {
    for (const eventName of ['MESSAGE_RECEIVED', 'MESSAGE_SENT', 'GENERATION_ENDED', 'CHARACTER_MESSAGE_RENDERED', 'CHAT_CHANGED']) {
      try {
        eventUnsubscribers.push(onTavernEvent(eventName, () => {
          try {
            requestContextInject();
          } catch {
            // ignore
          }
        }));
      } catch {
        // 事件源不可用：watch 已覆盖主要刷新。
      }
    }
  }
  requestContextInject();
  return disposeContextInjection;
}

/** 卸载：清空注入值并取消所有监听。幂等，不抛错。 */
export function disposeContextInjection(): void {
  installed = false;
  stopWatchers();
  const setPrompt = resolveSetExtensionPrompt();
  if (setPrompt && lastInjected !== '') {
    try {
      setPrompt(CONTEXT_INJECT_KEY, '', CONTEXT_INJECT_POSITION, 4, CONTEXT_INJECT_SCAN, CONTEXT_INJECT_ROLE);
    } catch {
      // ignore
    }
  }
  lastInjected = '';
  lastInjectedChatId = '';
  lastInjectedAt = 0;
  lastInjectedChars = 0;
}

/** 只供测试 / 排查：最近一次注入的文本（未注入时为 ''）。 */
export function getLastInjectedContent(): string {
  return lastInjected;
}

/** 只供测试：重置模块内部缓存（不触碰酒馆）。 */
export function resetContextInjectCache(): void {
  lastInjected = '';
  lastInjectedChatId = '';
  lastInjectedAt = 0;
  lastInjectedChars = 0;
  lastError = '';
  warnedMissingApi = false;
  cleanupAttempted = false;
}

// 保留 installed 引用，避免未来加诊断时误删。
void installed;
