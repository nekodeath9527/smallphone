/**
 * 小手机 2 · 手机 App 内容捕获
 *
 * 在 AI 楼层到达 / 重新生成 / 切聊天回扫时，把 <phone_module> / <phone_app> 块
 * 解析后交给对应模块的 ingest 入口。与消息捕获相互独立；不解析 user 楼层。
 * 去重指纹持久化在 `state.modules['app-content']`，刷新后不会重复导入。
 */
import { phoneStore, scheduleSave } from './store';
import { parsePhoneAppBlocks, stableContentHash } from '../core/app-content';
import { getActiveCharacter, getContext, isTavernAvailable, onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';
import { setModuleState } from '../core/card-state';
import { phoneModules } from '../modules/registry';

type UnknownRecord = Record<string, unknown>;

interface AppContentCaptureState {
  /** 已消费的块指纹（最多保留最近 800 条）。 */
  processed: string[];
  lastAppliedAt?: number;
  lastTypes?: string[];
}

export interface AppContentIngestResult {
  blocks: number;
  applied: number;
  skipped: number;
  invalid: number;
  unhandled: number;
  /** 本轮实际消费的块类型。 */
  appliedTypes: string[];
  errors: string[];
}

const APP_CONTENT_STATE_KEY = 'app-content';
const PROCESSED_LIMIT = 800;
export const APP_CONTENT_RESCAN_LIMIT = 30;

function freshResult(): AppContentIngestResult {
  return { blocks: 0, applied: 0, skipped: 0, invalid: 0, unhandled: 0, appliedTypes: [], errors: [] };
}

function readCaptureState(): AppContentCaptureState {
  const modules = phoneStore.state?.modules;
  const raw = modules && typeof modules === 'object' ? (modules as UnknownRecord)[APP_CONTENT_STATE_KEY] : undefined;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { processed: [] };
  const source = raw as UnknownRecord;
  return {
    processed: Array.isArray(source.processed) ? source.processed.filter((item): item is string => typeof item === 'string') : [],
    lastAppliedAt: typeof source.lastAppliedAt === 'number' ? source.lastAppliedAt : undefined,
    lastTypes: Array.isArray(source.lastTypes) ? source.lastTypes.filter((item): item is string => typeof item === 'string') : undefined,
  };
}

function writeCaptureState(next: AppContentCaptureState): void {
  if (!phoneStore.state) return;
  setModuleState(phoneStore.state, APP_CONTENT_STATE_KEY, next);
}

function contextChatId(): string {
  try {
    const context = getContext() as UnknownRecord;
    const candidates = [context.chatId, context.chat_id, context.chatFilename];
    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim() !== '') return candidate.trim();
    }
  } catch {
    // 酒馆未就绪时使用角色卡兜底。
  }
  return getActiveCharacter()?.avatar ?? '';
}

interface AssistantMessageLike extends UnknownRecord {
  mes: string;
  is_user?: unknown;
  is_system?: unknown;
}

function isAssistantMessage(value: unknown): value is AssistantMessageLike {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    && (value as UnknownRecord).is_user !== true
    && (value as UnknownRecord).is_system !== true
    && typeof (value as UnknownRecord).mes === 'string'
    && String((value as UnknownRecord).mes).trim() !== '';
}

function readChat(): unknown[] {
  try {
    const chat = (getContext() as UnknownRecord).chat;
    return Array.isArray(chat) ? chat : [];
  } catch {
    return [];
  }
}

/** 消费一段 AI 正文中的所有手机 App 块（纯函数式地接收文本，便于单测与手动补发）。 */
export function ingestPhoneAppContentFromText(
  text: string,
  options: { chatId?: string; floor?: number | null } = {},
): AppContentIngestResult {
  const result = freshResult();
  if (!phoneStore.state) return result;
  const blocks = parsePhoneAppBlocks(text);
  result.blocks = blocks.length;
  if (blocks.length === 0) return result;

  const chatId = options.chatId ?? contextChatId();
  const floor = typeof options.floor === 'number' && Number.isFinite(options.floor) ? Math.floor(options.floor) : null;
  const messageHash = stableContentHash(text);
  const capture = readCaptureState();
  const processed = new Set(capture.processed);
  const appliedTypes: string[] = [];
  let changed = false;

  for (const block of blocks) {
    if (!block.data) {
      result.invalid += 1;
      if (block.error) result.errors.push(`${block.type || '?'}: ${block.error}`);
      continue;
    }
    const fingerprint = `${chatId}|${floor ?? 'x'}|${block.type}|${block.hash}`;
    if (processed.has(fingerprint)) {
      result.skipped += 1;
      continue;
    }
    const timestampAttr = Number(block.attrs.timestamp);
    const context = {
      type: block.type,
      attrs: block.attrs,
      chatId,
      floor,
      messageHash,
      blockHash: block.hash,
      timestamp: Number.isFinite(timestampAttr) && timestampAttr > 1_000_000_000_000 ? timestampAttr : Date.now(),
    };
    let accepted = false;
    for (const module of phoneModules) {
      if (typeof module.ingest !== 'function') continue;
      try {
        accepted = module.ingest(phoneStore.state, block.data, context) === true;
      } catch (error) {
        result.errors.push(`${block.type}: ${error instanceof Error ? error.message : String(error)}`);
        accepted = false;
      }
      if (accepted) break;
    }
    if (!accepted) {
      result.unhandled += 1;
      continue;
    }
    result.applied += 1;
    appliedTypes.push(block.type);
    processed.add(fingerprint);
    changed = true;
  }

  if (changed) {
    writeCaptureState({
      processed: [...processed].slice(-PROCESSED_LIMIT),
      lastAppliedAt: Date.now(),
      lastTypes: appliedTypes,
    });
    result.appliedTypes = appliedTypes;
    scheduleSave();
  }
  return result;
}

/** 从酒馆事件参数或聊天尾部找 assistant 消息并消费。参数语义同消息捕获。 */
function ingestFromEventArgs(args: unknown[]): AppContentIngestResult {
  for (const arg of args) {
    if (isAssistantMessage(arg)) {
      const index = (() => {
        const chat = readChat();
        const found = chat.lastIndexOf(arg);
        return found >= 0 ? found : null;
      })();
      return ingestPhoneAppContentFromText(arg.mes, { floor: index === null ? null : index + 1 });
    }
  }
  const chat = readChat();
  for (const arg of args) {
    let index: number | null = null;
    if (typeof arg === 'number' && Number.isInteger(arg)) index = arg;
    else if (typeof arg === 'string' && /^\d+$/.test(arg.trim())) index = Number(arg.trim());
    if (index === null || index < 0 || index >= chat.length) continue;
    const message = chat[index];
    if (isAssistantMessage(message)) return ingestPhoneAppContentFromText(message.mes, { floor: index + 1 });
  }
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const candidate = chat[index];
    if (isAssistantMessage(candidate)) return ingestPhoneAppContentFromText(candidate.mes, { floor: index + 1 });
  }
  return freshResult();
}

/** 回扫最近 N 条助手消息（启动 / 切换聊天时调用）；已处理指纹自动跳过。 */
export function rescanRecentPhoneApps(maxMessages: number = APP_CONTENT_RESCAN_LIMIT): AppContentIngestResult {
  const total = freshResult();
  if (!phoneStore.state) return total;
  const limit = Number.isFinite(maxMessages) && maxMessages > 0 ? Math.floor(maxMessages) : APP_CONTENT_RESCAN_LIMIT;
  const chat = readChat();
  let scanned = 0;
  for (let index = chat.length - 1; index >= 0 && scanned < limit; index -= 1) {
    const message = chat[index];
    if (!isAssistantMessage(message)) continue;
    scanned += 1;
    const one = ingestPhoneAppContentFromText(message.mes, { floor: index + 1 });
    total.blocks += one.blocks;
    total.applied += one.applied;
    total.skipped += one.skipped;
    total.invalid += one.invalid;
    total.unhandled += one.unhandled;
    total.appliedTypes.push(...one.appliedTypes);
    total.errors.push(...one.errors);
  }
  return total;
}

let unsubscribers: TavernUnsubscribe[] = [];

/** 订阅助手消息事件并在 CHAT_CHANGED 回扫。幂等。 */
export function setupAppContentCapture(): () => void {
  teardownAppContentCapture();
  if (!isTavernAvailable()) return teardownAppContentCapture;
  for (const eventName of ['MESSAGE_RECEIVED', 'GENERATION_ENDED', 'CHARACTER_MESSAGE_RENDERED']) {
    try {
      unsubscribers.push(onTavernEvent(eventName, (...args: unknown[]) => {
        try {
          ingestFromEventArgs(args);
        } catch (error) {
          console.warn(`[小手机] 处理 ${eventName} 的手机 App 内容失败：`, error);
        }
      }));
    } catch (error) {
      console.warn(`[小手机] 无法订阅酒馆事件 ${eventName}（手机 App 内容）：`, error);
    }
  }
  try {
    unsubscribers.push(onTavernEvent('CHAT_CHANGED', () => {
      try {
        rescanRecentPhoneApps();
      } catch (error) {
        console.warn('[小手机] 切换聊天后回扫手机 App 内容失败：', error);
      }
    }));
  } catch (error) {
    console.warn('[小手机] 无法订阅 CHAT_CHANGED（手机 App 内容）：', error);
  }
  rescanRecentPhoneApps();
  return teardownAppContentCapture;
}

export function teardownAppContentCapture(): void {
  for (const off of unsubscribers.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
}

/** 测试隔离用：清掉去重指纹，不影响任何模块内容。 */
export function resetAppContentCaptureState(): void {
  if (phoneStore.state) writeCaptureState({ processed: [] });
}
