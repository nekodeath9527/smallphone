/**
 * 小手机 2 · 手机 App 内容捕获
 *
 * 在 AI 楼层到达 / 重新生成 / 切聊天回扫时，把 <phone_module> / <phone_app> 块
 * 解析后交给对应模块的 ingest 入口。与消息捕获相互独立；不解析 user 楼层。
 * 去重指纹持久化在 `state.modules['app-content']`，刷新后不会重复导入。
 *
 * 0.2.1 起增加「楼层账本」`floors`：记录每个 chatId+floor 上一次消费的块类型与 blockHash。
 * 同一聊天同一楼层的完整正文发生变化（重新生成 / 编辑，含改成纯文本或换掉块类型）时：
 *   1. 调用各模块的 resetSource 清除上一版本写入的 AI 数据（只清带同来源标记的 AI 项）；
 *   2. 从各模块 appliedHashes 移除旧块哈希（仍属于其它楼层的哈希除外），并清掉该层 processed 指纹；
 *   3. 再把当前正文里的全部有效块重新 ingest。
 * 这样重新生成后的 App 数据只对应最新版本，不会残留旧版本帖子 / 邮件 / 曲目等。
 */
import { encodePhoneId } from '../modules/messages/core/phone-protocol';
import { previousHour, storyHour } from './story-clock';
import { displaySettings } from './display-settings';
import { phoneStore, scheduleSave } from './store';
import { readHistoryReadCount } from './display-settings';
import { parsePhoneAppBlocks, stableContentHash } from '../core/app-content';
import { getActiveCharacter, getContext, isTavernAvailable, onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';
import { setModuleState } from '../core/card-state';
import { phoneModules } from '../modules/registry';
import type { PhoneAppSourceScope } from '../modules/types';

type UnknownRecord = Record<string, unknown>;

/** 楼层账本里记录的一个已消费内容块。 */
export interface AppContentBlockRef {
  timestamp?: number;
  id?: string;
  type: string;
  hash: string;
}

/** 同一 chatId+floor 上一次被消费的完整内容块集合。 */
export interface AppContentFloorRecord {
  chatId: string;
  floor: number;
  /** 上一次完整助手正文的稳定指纹；从旧 processed 推导出的历史记录为空字符串。 */
  messageHash: string;
  blocks: AppContentBlockRef[];
  updatedAt: number;
}

interface AppContentCaptureState {
  /** 已消费的块指纹（最多保留最近 800 条）。 */
  processed: string[];
  /** chatId+floor -> 上一次消费的块集合（最多保留最近 FLOOR_LIMIT 个楼层）。 */
  floors: Record<string, AppContentFloorRecord>;
  lastAppliedAt?: number;
  lastTypes?: string[];
}

export interface AppContentIngestResult {
  blocks: number;
  applied: number;
  skipped: number;
  invalid: number;
  unhandled: number;
  /** 本轮因同楼层重新生成/编辑而撤销的旧版本块数量。 */
  reset: number;
  /** 本轮实际消费的块类型。 */
  appliedTypes: string[];
  errors: string[];
}

const APP_CONTENT_STATE_KEY = 'app-content';
const PROCESSED_LIMIT = 800;
export const APP_CONTENT_RESCAN_LIMIT = 30;
/** 最多保留多少个楼层的账本记录（按最近更新时间淘汰）。 */
export const APP_CONTENT_FLOOR_LIMIT = 120;
const FLOOR_KEY_SEPARATOR = '\u0001';

function freshResult(): AppContentIngestResult {
  return { blocks: 0, applied: 0, skipped: 0, invalid: 0, unhandled: 0, reset: 0, appliedTypes: [], errors: [] };
}

export function appContentFloorKey(chatId: string, floor: number): string {
  return `${chatId}${FLOOR_KEY_SEPARATOR}${floor}`;
}

/** 与 processed 指纹保持一致的格式：chatId|floor|type|hash（floor 未知时用 x）。 */
function blockFingerprint(chatId: string, floor: number | null, type: string, hash: string): string {
  return `${chatId}|${floor ?? 'x'}|${type}|${hash}`;
}

function floorFingerprintPrefix(chatId: string, floor: number): string {
  return `${chatId}|${floor}|`;
}

function isBlockRef(value: unknown): value is AppContentBlockRef {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as UnknownRecord;
  return typeof record.type === 'string' && typeof record.hash === 'string';
}

function normalizeFloorRecord(raw: unknown): AppContentFloorRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as UnknownRecord;
  if (typeof record.chatId !== 'string' || typeof record.floor !== 'number' || !Number.isFinite(record.floor)) return null;
  if (typeof record.messageHash !== 'string') return null;
  const blocks = Array.isArray(record.blocks) ? record.blocks.filter(isBlockRef).map(block => ({ type: block.type, hash: block.hash, ...(typeof block.timestamp === "number" ? {timestamp:block.timestamp, id:block.id} : {}) })) : [];
  return {
    chatId: record.chatId,
    floor: Math.floor(record.floor),
    messageHash: record.messageHash,
    blocks,
    updatedAt: typeof record.updatedAt === 'number' && Number.isFinite(record.updatedAt) ? record.updatedAt : 0,
  };
}

function readCaptureState(): AppContentCaptureState {
  const modules = phoneStore.state?.modules;
  const raw = modules && typeof modules === 'object' ? (modules as UnknownRecord)[APP_CONTENT_STATE_KEY] : undefined;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { processed: [], floors: {} };
  const source = raw as UnknownRecord;
  const floors: Record<string, AppContentFloorRecord> = {};
  if (source.floors && typeof source.floors === 'object' && !Array.isArray(source.floors)) {
    for (const [key, value] of Object.entries(source.floors as UnknownRecord)) {
      const record = normalizeFloorRecord(value);
      if (record) floors[key] = record;
    }
  }
  return {
    processed: Array.isArray(source.processed) ? source.processed.filter((item): item is string => typeof item === 'string') : [],
    floors,
    lastAppliedAt: typeof source.lastAppliedAt === 'number' ? source.lastAppliedAt : undefined,
    lastTypes: Array.isArray(source.lastTypes) ? source.lastTypes.filter((item): item is string => typeof item === 'string') : undefined,
  };
}

function writeCaptureState(next: AppContentCaptureState): void {
  if (!phoneStore.state) return;
  setModuleState(phoneStore.state, APP_CONTENT_STATE_KEY, next);
}

function trimFloors(floors: Record<string, AppContentFloorRecord>): Record<string, AppContentFloorRecord> {
  const entries = Object.entries(floors);
  if (entries.length <= APP_CONTENT_FLOOR_LIMIT) return floors;
  entries.sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));
  return Object.fromEntries(entries.slice(0, APP_CONTENT_FLOOR_LIMIT));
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

/** 从旧版 processed 指纹（没有 floors 账本时）推导某层上一次消费的块。 */
function deriveLegacyFloorBlocks(processed: Set<string>, chatId: string, floor: number): AppContentBlockRef[] {
  const prefix = floorFingerprintPrefix(chatId, floor);
  const blocks: AppContentBlockRef[] = [];
  for (const fingerprint of processed) {
    if (!fingerprint.startsWith(prefix)) continue;
    const rest = fingerprint.slice(prefix.length);
    const separator = rest.lastIndexOf('|');
    if (separator <= 0) continue;
    blocks.push({ type: rest.slice(0, separator), hash: rest.slice(separator + 1) });
  }
  return blocks;
}

/** 旧块哈希是否仍属于其它聊天/其它楼层（这些哈希不能从模块 appliedHashes 里移除）。 */
function hashesOwnedElsewhere(
  floors: Record<string, AppContentFloorRecord>,
  processed: Set<string>,
  currentKey: string,
  currentPrefix: string,
): Set<string> {
  const owned = new Set<string>();
  for (const [key, record] of Object.entries(floors)) {
    if (key === currentKey) continue;
    for (const block of record.blocks) owned.add(block.hash);
  }
  for (const fingerprint of processed) {
    if (fingerprint.startsWith(currentPrefix)) continue;
    const separator = fingerprint.lastIndexOf('|');
    if (separator >= 0 && separator < fingerprint.length - 1) owned.add(fingerprint.slice(separator + 1));
  }
  return owned;
}

/** 从各模块状态顶层的 appliedHashes 移除指定旧块哈希（不影响其它楼层的哈希）。 */
function stripModuleAppliedHashes(hashes: string[]): void {
  const want = new Set(hashes);
  if (want.size === 0) return;
  const modules = phoneStore.state?.modules;
  if (!modules || typeof modules !== 'object') return;
  for (const [moduleId, value] of Object.entries(modules as UnknownRecord)) {
    if (moduleId === APP_CONTENT_STATE_KEY) continue;
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
    const record = value as UnknownRecord;
    if (!Array.isArray(record.appliedHashes)) continue;
    const filtered = record.appliedHashes.filter(item => typeof item !== 'string' || !want.has(item));
    if (filtered.length !== record.appliedHashes.length) {
      setModuleState(phoneStore.state!, moduleId, { ...record, appliedHashes: filtered });
    }
  }
}

/** 撤销上一版本该楼层写入的 AI 数据：先调模块钩子，再清理旧的 appliedHashes 与 processed 指纹。 */
function rollbackFloorSource(
  chatId: string,
  floor: number,
  prior: AppContentFloorRecord,
  processed: Set<string>,
  floors: Record<string, AppContentFloorRecord>,
  result: AppContentIngestResult,
): void {
  const state = phoneStore.state!;
  const key = appContentFloorKey(chatId, floor);
  const scope: PhoneAppSourceScope = {
    chatId,
    floor,
    blockHashes: prior.blocks.map(block => block.hash),
  };
  for (const module of phoneModules) {
    if (typeof module.resetSource !== 'function') continue;
    try {
      module.resetSource(state, scope);
    } catch (error) {
      result.errors.push(`reset:${module.id}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  const prefix = floorFingerprintPrefix(chatId, floor);
  const elsewhere = hashesOwnedElsewhere(floors, processed, key, prefix);
  const strip = [...new Set(scope.blockHashes)].filter(hash => !elsewhere.has(hash));
  stripModuleAppliedHashes(strip);
  for (const fingerprint of [...processed]) {
    if (fingerprint.startsWith(prefix)) processed.delete(fingerprint);
  }
  delete floors[key];
  result.reset += prior.blocks.length;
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

  const chatId = options.chatId ?? contextChatId();
  const floor = typeof options.floor === 'number' && Number.isFinite(options.floor) ? Math.floor(options.floor) : null;
  const messageHash = stableContentHash(text);
  const capture = readCaptureState();
  const processed = new Set(capture.processed);
  const floors = capture.floors;
  const validBlocks = blocks.filter(block => block.data !== null);
  const appliedTypes: string[] = [];
  const appliedBlocks: AppContentBlockRef[] = [];
  let changed = false;
  let ledgerChanged = false;
  const floorKey = floor === null ? null : appContentFloorKey(chatId, floor);

  // 1) 同聊天同楼层重新生成/编辑：撤销上一版本的 AI 贡献，再重新消费当前正文。
  let prior: AppContentFloorRecord | undefined;
  let rolledBack = false;
  if (floor !== null && floorKey !== null) {
    prior = floors[floorKey];
    if (!prior) {
      const legacyBlocks = deriveLegacyFloorBlocks(processed, chatId, floor);
      if (legacyBlocks.length > 0) {
        prior = { chatId, floor, messageHash: '', blocks: legacyBlocks, updatedAt: 0 };
      }
    }
    if (prior) {
      let changedFromPrior: boolean;
      if (prior.messageHash !== '') {
        changedFromPrior = prior.messageHash !== messageHash;
      } else {
        // 旧版只有 processed 指纹：只要上一版还有块在当前正文里找不到，就按变更处理。
        const currentKeys = new Set(validBlocks.map(block => `${block.type}|${block.hash}`));
        changedFromPrior = prior.blocks.some(block => !currentKeys.has(`${block.type}|${block.hash}`));
      }
      if (changedFromPrior) {
        rollbackFloorSource(chatId, floor, prior, processed, floors, result);
        rolledBack = true;
        prior = undefined;
        changed = true;
        ledgerChanged = true;
      }
    }
  }

  if (blocks.length === 0) {
    if (changed) {
      writeCaptureState({
        processed: [...processed].slice(-PROCESSED_LIMIT),
        floors: trimFloors(floors),
        lastAppliedAt: capture.lastAppliedAt,
        lastTypes: capture.lastTypes,
      });
      scheduleSave();
    }
    return result;
  }

  let offset = 0;
  let hour = previousHour(floor == null ? Infinity : floor - 1);
  const times = new Map<string, number>();
  for (const record of Object.values(floors)) {
    if (record.chatId !== chatId || floor === null || record.floor >= floor) continue;
    for (const ref of record.blocks) if (ref.timestamp !== undefined)
      times.set(ref.type, Math.max(times.get(ref.type) ?? -Infinity, ref.timestamp));
  }
  let lastType: string | undefined;
  for (const block of blocks) {
    if (!block.data) {
      if (block.error === null && block.type === '') {
        // V0.2 §1.2：未知 phone_ 标签捕获忽略（不报错、不猜类型），按 unhandled 计数。
        result.unhandled += 1;
        continue;
      }
      result.invalid += 1;
      if (block.error) result.errors.push(`${block.type || '?'}: ${block.error}`);
      continue;
    }
    const start = text.indexOf(block.raw, offset);
    hour = storyHour(text.slice(offset, start)) ?? hour;
    offset = start + block.raw.length;
    const base = displaySettings.useRealTime ? Date.now() : hour?.getTime() ?? new Date(2000,0,1).getTime();
    const priorTime = times.get(block.type) ?? -Infinity;
    const timestamp = hour && base + 3600000 <= priorTime ? base : Math.max(base, priorTime + 1000);
    times.set(block.type, timestamp);
    const fingerprint = blockFingerprint(chatId, floor, block.type, block.hash);
    if (processed.has(fingerprint)) {
      result.skipped += 1;
      continue;
    }
    const context = {
      type: block.type,
      attrs: block.attrs,
      chatId,
      floor,
      messageHash,
      blockHash: block.hash,
      timestamp,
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
    const role = Number(block.data.roleCode);
    const id = floor && floor > 0 && floor <= 65535
      ? encodePhoneId(new Date(timestamp), floor, Number.isInteger(role) && role >= 0 && role <= 65535 ? role : 0)
      : undefined;
    appliedBlocks.push({ type: block.type, hash: block.hash, timestamp, id });
    processed.add(fingerprint);
    changed = true;
    ledgerChanged = true;
    lastType = block.type;
  }

  // 2) 更新楼层账本：记录当前完整正文里被接受的块（同层同类型多块全部记录）。
  if (floor !== null && floorKey !== null) {
    if (appliedBlocks.length > 0) {
      floors[floorKey] = {
        chatId,
        floor,
        messageHash,
        blocks: appliedBlocks,
        updatedAt: Date.now(),
      };
      ledgerChanged = true;
    } else if (prior && prior.messageHash === '' && !rolledBack) {
      // 旧版 processed 推导出的楼层：当前块都已处理过，补一份显式账本，后续编辑才能精确对账。
      // 以当前正文里 valid 的块为准（processed 命中但被模块 appliedHashes 挡住时也算已消费）。
      const currentBlocks = validBlocks.map(block => ({ type: block.type, hash: block.hash }));
      if (currentBlocks.length > 0) {
        floors[floorKey] = {
          chatId,
          floor,
          messageHash,
          blocks: currentBlocks,
          updatedAt: Date.now(),
        };
        ledgerChanged = true;
      }
    }
    // 重新生成后当前正文没有任何有效块：旧账本已在 rollbackFloorSource 里删除，不需要保留条目。
  }

  if (changed || ledgerChanged) {
    writeCaptureState({
      processed: [...processed].slice(-PROCESSED_LIMIT),
      floors: trimFloors(floors),
      lastAppliedAt: lastType !== undefined ? Date.now() : capture.lastAppliedAt,
      lastTypes: appliedTypes.length > 0 ? appliedTypes : capture.lastTypes,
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

/** 回扫最近 N 条助手消息（启动 / 切换聊天时调用）；已处理指纹自动跳过，同层变更会自动对账。 */
export function rescanRecentPhoneApps(maxMessages: number = APP_CONTENT_RESCAN_LIMIT): AppContentIngestResult {
  const total = freshResult();
  if (!phoneStore.state) return total;
  // 0 = 全部（旧版「历史楼层读取数量」的语义）；非法值回退默认。
  const limit = Number.isFinite(maxMessages)
    ? maxMessages === 0
      ? Number.POSITIVE_INFINITY
      : maxMessages > 0
        ? Math.floor(maxMessages)
        : APP_CONTENT_RESCAN_LIMIT
    : APP_CONTENT_RESCAN_LIMIT;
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
    total.reset += one.reset;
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
        rescanRecentPhoneApps(readHistoryReadCount());
      } catch (error) {
        console.warn('[小手机] 切换聊天后回扫手机 App 内容失败：', error);
      }
    }));
  } catch (error) {
    console.warn('[小手机] 无法订阅 CHAT_CHANGED（手机 App 内容）：', error);
  }
  rescanRecentPhoneApps(readHistoryReadCount());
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

/** 测试隔离用：清掉去重指纹与楼层账本，不影响任何模块内容。 */
export function resetAppContentCaptureState(): void {
  if (phoneStore.state) writeCaptureState({ processed: [], floors: {} });
}
