/**
 * 小手机 2 · V0.2 世界书静默回流编排（§4）
 *
 * - 一个固定条目「小手机2数据」（constant 常驻）写在角色主世界书里；位置/深度/楼层窗口/
 *   字数上限/可引用条数由 `state.settings.worldbookSync` 控制（默认值见 worldbook-content.ts）；
 * - 卡里一本世界书都没有时：自动创建固定名字的世界书「小手机2世界书」并绑为该角色主世界书
 *   （写 `data.extensions.world`），再写条目；已有世界书时只追加/更新自己这一个条目，
 *   其余条目一律不碰；
 * - 静默更新：与保存防抖同节奏（saveNow 成功后 sync）；条目内容指纹没变就不写；
 *   条目被用户删掉按名自动重建；
 * - 全部失败都可读地记进 `state.modules['worldbook-sync'].lastError`，不影响主流程。
 */
import { phoneStore } from './store';
import { getContext, isTavernAvailable, onTavernEvent } from '../platform/tavern';
import {
  canSaveWorldbook,
  findEntryByName,
  isWorldbookAvailable,
  readWorldbook,
  saveWorldbookEntries,
  type WorldbookEntry,
} from '../platform/worldbook';
import {
  buildWorldbookEntryContent,
  readWorldbookSyncSettings,
  WORLDBOOK_BOOK_NAME,
  WORLDBOOK_ENTRY_NAME,
  type WorldbookSyncSettings,
} from './worldbook-content';
import { stableContentHash } from '../core/app-content';
import { getSentUserMessagesForCharacter } from '../modules/messages/outgoing-store';
import type { CardState } from '../core/card-state';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 同步状态（持久化，供 UI 显示/诊断）。 */
export interface WorldbookSyncState {
  /** 上一次写入内容的指纹（没变就不写）。 */
  fingerprint: string;
  updatedAt?: number;
  /** 上一次同步用的世界书名。 */
  bookName?: string;
  /** 上一次同步失败的可读原因（成功/跳过时清空）。 */
  lastError?: string;
}

function readSyncState(state: CardState): WorldbookSyncState {
  const modules: unknown = state.modules;
  const raw = isRecord(modules) ? modules['worldbook-sync'] : undefined;
  if (!isRecord(raw)) return { fingerprint: '' };
  return {
    fingerprint: typeof raw.fingerprint === 'string' ? raw.fingerprint : '',
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : undefined,
    bookName: typeof raw.bookName === 'string' ? raw.bookName : undefined,
    lastError: typeof raw.lastError === 'string' ? raw.lastError : undefined,
  };
}

function writeSyncState(state: CardState, next: WorldbookSyncState): void {
  if (!isRecord(state.modules)) state.modules = {};
  (state.modules as UnknownRecord)['worldbook-sync'] = next;
}

// ---------------------------------------------------------------------------
// 角色绑书（data.extensions.world）
// ---------------------------------------------------------------------------

async function readBoundBookName(): Promise<string> {
  try {
    const context = getContext() as UnknownRecord;
    const characterId = context.characterId;
    const characters = context.characters;
    if (Array.isArray(characters) && characterId !== undefined && characterId !== null) {
      const index = typeof characterId === 'number' ? characterId : Number(characterId);
      const character = Number.isInteger(index) ? characters[index] : undefined;
      const world = isRecord(character) && isRecord(character.data)
        ? (character.data as UnknownRecord).extensions
        : undefined;
      if (isRecord(world) && typeof world.world === 'string' && world.world.trim() !== '') {
        return world.world.trim();
      }
    }
  } catch {
    // 酒馆未就绪。
  }
  // 兜底：TavernHelper / 扩展字段（platform/worldbook 的实现）。
  const { getCurrentPrimaryWorldbook } = await import('../platform/worldbook');
  return getCurrentPrimaryWorldbook();
}

/** 把书名绑为当前角色主世界书（merge-attributes 写 data.extensions.world）。 */
async function bindPrimaryBook(bookName: string): Promise<boolean> {
  try {
    const context = getContext() as UnknownRecord;
    const characterId = context.characterId;
    const characters = context.characters;
    if (!Array.isArray(characters) || characterId === undefined || characterId === null) return false;
    const index = typeof characterId === 'number' ? characterId : Number(characterId);
    if (!Number.isInteger(index) || index < 0 || index >= characters.length) return false;
    const character = characters[index] as UnknownRecord;
    const avatar = character?.avatar;
    if (typeof avatar !== 'string' || avatar.trim() === '') return false;

    // 服务端深合并：只写 data.extensions.world，其余不动。
    const headers = typeof context.getRequestHeaders === 'function' ? context.getRequestHeaders() : { 'Content-Type': 'application/json' };
    const response = await (globalThis as unknown as { fetch: typeof fetch }).fetch('/api/characters/merge-attributes', {
      method: 'POST',
      headers,
      body: JSON.stringify({ avatar, data: { extensions: { world: bookName } } }),
    });
    if (!response || !response.ok) return false;
    // 同步 live 内存对象，酒馆 UI 无需刷新即可读到。
    const data = isRecord(character.data) ? character.data : {};
    const extensions = isRecord(data.extensions) ? data.extensions : {};
    extensions.world = bookName;
    data.extensions = extensions;
    character.data = data;
    return true;
  } catch (error) {
    console.warn('[小手机] 绑定主世界书失败：', error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// 条目写入
// ---------------------------------------------------------------------------

/** 当前聊天楼层总数（拿不到时 0）。 */
function currentChatFloorCount(): number {
  try {
    const context = getContext() as UnknownRecord;
    return Array.isArray(context.chat) ? context.chat.length : 0;
  } catch {
    return 0;
  }
}

function constantEntryDraft(settings: WorldbookSyncSettings, content: string, existing: WorldbookEntry | null): {
  uid?: number;
  name: string;
  content: string;
  enabled: boolean;
  strategyType: 'constant' | 'selective';
  positionType: WorldbookSyncSettings['positionType'];
  role: 'system' | 'user' | 'assistant';
  depth: number;
  order: number;
} {
  return {
    ...(existing !== null && existing.uid >= 0 ? { uid: existing.uid } : {}),
    name: WORLDBOOK_ENTRY_NAME,
    content,
    enabled: true,
    strategyType: 'constant',
    positionType: settings.positionType,
    role: 'system',
    depth: settings.depth,
    order: settings.order,
  };
}

export interface SyncWorldbookEntryResult {
  ok: boolean;
  /** 是否真的写入了世界书（指纹没变 / 未启用时为 false）。 */
  wrote: boolean;
  reason?: 'disabled' | 'no-api' | 'no-book' | 'fingerprint-unchanged' | 'error';
  error?: string;
  bookName?: string;
}

/**
 * 执行一次世界书条目静默同步：
 * 1. 读设置（未启用 → 跳过）；
 * 2. 确定主世界书（没有 → 创建固定名书并绑定）；
 * 3. 生成条目全文 → 指纹比对（没变 → 跳过）；
 * 4. 找到固定名条目（被删 → 重建）→ upsert（其余条目不动）。
 */
export async function syncWorldbookEntry(): Promise<SyncWorldbookEntryResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, wrote: false, reason: 'no-book' };
  const settings = readWorldbookSyncSettings(state);
  if (!settings.enabled) {
    return { ok: true, wrote: false, reason: 'disabled' };
  }
  if (!isWorldbookAvailable() || !canSaveWorldbook()) {
    return { ok: false, wrote: false, reason: 'no-api', error: '酒馆世界书接口不可用（loadWorldInfo/saveWorldInfo）。' };
  }

  // 1) 主世界书：无 → 创建固定名书并绑定。
  let bookName = await readBoundBookName();
  if (bookName === '') {
    const created = await createAndBindBook();
    if (!created.ok) {
      rememberError(state, created.error ?? '创建主世界书失败。');
      return { ok: false, wrote: false, reason: 'no-book', error: created.error };
    }
    bookName = WORLDBOOK_BOOK_NAME;
  }

  // 2) 内容 + 指纹。
  const content = buildWorldbookEntryContent(state, {
    chatFloorCount: currentChatFloorCount(),
    settings,
    // 手机本机保存的用户预发送消息（不写总账；带时间进可引用编号/最后时间）。
    userMessages: getSentUserMessagesForCharacter(phoneStore.character?.avatar ?? ''),
  });
  const fingerprint = stableContentHash(`${bookName}\u0000${content}`);
  const syncState = readSyncState(state);
  const bookChanged = syncState.bookName !== bookName;

  // 3) 读条目（被删 → 按名自动重建，跳过指纹短路）。
  let existing: WorldbookEntry | null = null;
  let readError: string | null = null;
  try {
    const read = await readWorldbook(bookName);
    if (read.ok) existing = findEntryByName(read.entries, WORLDBOOK_ENTRY_NAME);
    else readError = read.error ?? null;
  } catch (error) {
    readError = error instanceof Error ? error.message : String(error);
  }
  if (readError !== null) {
    rememberError(state, `读取世界书「${bookName}」失败：${readError}`);
    return { ok: false, wrote: false, reason: 'error', error: readError, bookName };
  }

  if (existing !== null && syncState.fingerprint === fingerprint && !bookChanged) {
    return { ok: true, wrote: false, reason: 'fingerprint-unchanged', bookName };
  }

  // 4) upsert（只动自己这一个条目）。
  try {
    const save = await saveWorldbookEntries(bookName, [constantEntryDraft(settings, content, existing)]);
    if (!save.ok) {
      rememberError(state, save.error ?? '保存世界书条目失败。');
      return { ok: false, wrote: false, reason: 'error', error: save.error, bookName };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    rememberError(state, `保存世界书条目失败：${message}`);
    return { ok: false, wrote: false, reason: 'error', error: message, bookName };
  }

  writeSyncState(state, { fingerprint, updatedAt: Date.now(), bookName });
  // 注意：这里不 scheduleSave —— 同步簿记（fingerprint/bookName）随下一次自然保存落盘；
  // 否则会形成 保存→回流→再保存 的循环。丢一次簿记的代价只是下次多写一遍条目。
  return { ok: true, wrote: true, bookName };
}

function rememberError(state: CardState, error: string): void {
  const syncState = readSyncState(state);
  writeSyncState(state, { ...syncState, lastError: error });
  console.warn('[小手机] 世界书回流：', error);
}

/** 创建固定名世界书并绑为当前角色主书。 */
async function createAndBindBook(): Promise<{ ok: boolean; error?: string }> {
  try {
    const { createWorldbook, saveWorldbookEntries } = await import('../platform/worldbook');
    // 先建空书（服务端对不存在的书名直接建文件），再写条目骨架。
    const created = await createWorldbook(WORLDBOOK_BOOK_NAME);
    if (!created.ok) return { ok: false, error: created.error };
    const save = await saveWorldbookEntries(WORLDBOOK_BOOK_NAME, [
      constantEntryDraft(readWorldbookSyncSettings(phoneStore.state), '（同步中…）', null),
    ]);
    if (!save.ok) return { ok: false, error: save.error };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  const bound = await bindPrimaryBook(WORLDBOOK_BOOK_NAME);
  if (!bound) return { ok: false, error: '无法把新世界书绑定为角色主书（merge-attributes 失败）。' };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 节流接线
// ---------------------------------------------------------------------------

let syncing = false;
let pendingAgain = false;

/**
 * 触发一次同步（防并发；进行中再来一次会在完成后补跑）。
 * 调用时机：saveNow 成功后（与保存防抖同节奏）、GENERATION_ENDED / CHAT_CHANGED。
 */
export async function requestWorldbookSync(): Promise<SyncWorldbookEntryResult> {
  if (syncing) {
    pendingAgain = true;
    return { ok: true, wrote: false, reason: 'fingerprint-unchanged' };
  }
  syncing = true;
  try {
    const result = await syncWorldbookEntry();
    return result;
  } finally {
    syncing = false;
    if (pendingAgain) {
      pendingAgain = false;
      setTimeout(() => {
      void requestWorldbookSync();
      }, 50);
    }
  }
}

/** 只读同步状态（UI 展示用）。 */
export function getWorldbookSyncStatus(): WorldbookSyncState {
  const state = phoneStore.state;
  return state ? readSyncState(state) : { fingerprint: '' };
}

/** 测试/诊断：清空同步状态（下次强制写）。 */
export function resetWorldbookSyncState(): void {
  const state = phoneStore.state;
  if (state) writeSyncState(state, { fingerprint: '' });
}

// ---------------------------------------------------------------------------
// 事件接线（GENERATION_ENDED / CHAT_CHANGED 兜底触发）
// ---------------------------------------------------------------------------

let syncEventUnsubs: Array<() => void> = [];

/**
 * 订阅 GENERATION_ENDED / CHAT_CHANGED 并延迟触发世界书同步（给消息/应用捕获让路 1.5s）。
 * 返回幂等的清理函数。事件源不可用时静默跳过。
 */
export function installWorldbookSyncEvents(): () => void {
  uninstallWorldbookSyncEvents();
  if (!isTavernAvailable()) return uninstallWorldbookSyncEvents;
  for (const eventName of ['GENERATION_ENDED', 'CHAT_CHANGED']) {
    try {
      syncEventUnsubs.push(onTavernEvent(eventName, () => {
        setTimeout(() => {
          void requestWorldbookSync();
        }, 1500);
      }));
    } catch {
      // 事件名不可用：跳过。
    }
  }
  return uninstallWorldbookSyncEvents;
}

/** 取消事件订阅（幂等）。 */
export function uninstallWorldbookSyncEvents(): void {
  for (const off of syncEventUnsubs.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
}
