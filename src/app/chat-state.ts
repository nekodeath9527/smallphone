/**
 * 小手机 · 聊天级状态（chat_metadata.smallphone）
 *
 * 消息总账（records / ignoredIds / lastDeleted）只属于某一个酒馆聊天：
 * - 读：当前 `context.chatMetadata.smallphone`（聊天文件头，随聊天文件保存）；
 * - 写：更新当前 chatMetadata 后调用酒馆自己的 `saveMetadata()` / `saveChat()`；
 * - 不再写入角色卡的 `data.extensions.smallphone`（角色卡只保留 profile/assets/其他模块）。
 *
 * 旧版把 messages 写在角色卡里。升级后的首次加载会把它归档到本机 localStorage
 * （`smallphone_legacy_messages_v1`，按角色 avatar 分组），再按「sourceChatId 匹配
 * 或编号出现在当前聊天正文里」把记录迁移到对应聊天的 chatMetadata。
 * 这样：
 * - 新开聊天没有可匹配的记录 → 不会读到旧聊天内容；
 * - 以后重新打开旧聊天 → 仍可从归档里把旧记录迁回它的聊天文件；
 * - 归档只是升级过渡备份，不参与显示；迁完某个角色后该角色的归档条目会被移除。
 */
import { getActiveChatId, getContext } from '../platform/tavern';

/** 聊天文件头里属于小手机的命名空间：chat_metadata.smallphone */
export const CHAT_STATE_KEY = 'smallphone';
export const CHAT_STATE_SCHEMA_VERSION = 1 as const;

export interface ChatScopedState {
  schemaVersion: 1;
  modules: Record<string, unknown>;
  updatedAt: number;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 深拷贝纯 JSON 数据，避免把 Vue 响应式 Proxy / live 引用写进聊天文件头。 */
function cloneJson<T>(value: T): T {
  if (value === undefined) return value;
  try {
    return JSON.parse(JSON.stringify(value)) as T;
  } catch {
    return value;
  }
}

function normalizeChatScopedState(raw: unknown): ChatScopedState | null {
  if (!isRecord(raw)) return null;
  if (raw.schemaVersion !== CHAT_STATE_SCHEMA_VERSION) return null;
  if (!isRecord(raw.modules)) return null;
  return {
    schemaVersion: CHAT_STATE_SCHEMA_VERSION,
    modules: raw.modules,
    updatedAt: typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0,
  };
}

/** 读取当前聊天的 chatMetadata.smallphone；没有/结构不对返回 null（不抛错）。 */
export function readChatScopedState(): ChatScopedState | null {
  try {
    const context = getContext();
    const metadata = context.chatMetadata;
    if (!isRecord(metadata)) return null;
    return normalizeChatScopedState(metadata[CHAT_STATE_KEY]);
  } catch {
    return null;
  }
}

/**
 * 把聊天级状态写到当前 live chatMetadata（只改内存，不落盘）。
 * 供 beforeunload 尽力保存前同步快照，也供测试/诊断使用。
 */
export function stageChatScopedState(state: ChatScopedState): boolean {
  try {
    const context = getContext();
    const snapshot: ChatScopedState = {
      schemaVersion: CHAT_STATE_SCHEMA_VERSION,
      modules: cloneJson(state.modules),
      updatedAt: Number.isFinite(state.updatedAt) ? state.updatedAt : Date.now(),
    };
    if (typeof context.updateChatMetadata === 'function') {
      context.updateChatMetadata({ [CHAT_STATE_KEY]: snapshot }, false);
      return true;
    }
    if (isRecord(context.chatMetadata)) {
      context.chatMetadata[CHAT_STATE_KEY] = snapshot;
      return true;
    }
  } catch (error) {
    console.warn('[小手机] 无法写入聊天级状态：', error);
  }
  return false;
}

/**
 * 保存聊天级状态到当前聊天文件：更新 chatMetadata.smallphone → 调酒馆 saveMetadata/saveChat。
 * 不写角色卡；不写旧 tavern_helper 变量。
 */
export async function saveChatScopedState(state: ChatScopedState): Promise<void> {
  const context = getContext();
  const snapshot: ChatScopedState = {
    schemaVersion: CHAT_STATE_SCHEMA_VERSION,
    modules: cloneJson(state.modules),
    updatedAt: Number.isFinite(state.updatedAt) ? state.updatedAt : Date.now(),
  };

  if (typeof context.updateChatMetadata === 'function') {
    context.updateChatMetadata({ [CHAT_STATE_KEY]: snapshot }, false);
  } else if (isRecord(context.chatMetadata)) {
    context.chatMetadata[CHAT_STATE_KEY] = snapshot;
  } else {
    throw new Error('保存聊天消息失败：当前酒馆上下文没有 chatMetadata（无法定位聊天文件）。');
  }

  const save = context.saveMetadata ?? context.saveChat;
  if (typeof save !== 'function') {
    throw new Error('保存聊天消息失败：酒馆未提供 saveMetadata/saveChat 接口。');
  }
  await save.call(context);
}

/** 当前聊天 id（空字符串 = 当前没有聊天 / 非酒馆环境）。 */
export function currentChatId(): string {
  return getActiveChatId();
}

// ============================================================================
// 旧版角色卡消息：一次性归档 + 按聊天迁移
// ============================================================================

export const LEGACY_MESSAGE_ARCHIVE_KEY = 'smallphone_legacy_messages_v1';

/** V1.8.0：旧版角色卡内容模块的过渡归档键（内容数据迁聊天文件前防丢备份）。 */
export const LEGACY_CARD_CONTENT_ARCHIVE_KEY = 'smallphone_legacy_card_content_v1';

interface LegacyMessagesLike {
  records: unknown[];
  ignoredIds?: unknown;
  lastDeleted?: unknown;
  [key: string]: unknown;
}

interface LegacyArchiveEntry {
  messages: LegacyMessagesLike;
  updatedAt: number;
}

interface LegacyMessageArchive {
  version: 1;
  byAvatar: Record<string, LegacyArchiveEntry>;
}

function getLocalStorageSafe(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

/** localStorage 不可用时的进程内兜底（只在本页生命周期内有效）。 */
let memoryArchive: LegacyMessageArchive | null = null;

function emptyArchive(): LegacyMessageArchive {
  return { version: 1, byAvatar: {} };
}

function readArchive(): LegacyMessageArchive {
  const storage = getLocalStorageSafe();
  if (!storage) return memoryArchive ?? emptyArchive();
  try {
    const raw = storage.getItem(LEGACY_MESSAGE_ARCHIVE_KEY);
    if (!raw) return emptyArchive();
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || parsed.version !== 1 || !isRecord(parsed.byAvatar)) return emptyArchive();
    return parsed as unknown as LegacyMessageArchive;
  } catch {
    return memoryArchive ?? emptyArchive();
  }
}

function writeArchive(archive: LegacyMessageArchive): void {
  memoryArchive = archive;
  const storage = getLocalStorageSafe();
  if (!storage) return;
  try {
    if (Object.keys(archive.byAvatar).length === 0) storage.removeItem(LEGACY_MESSAGE_ARCHIVE_KEY);
    else storage.setItem(LEGACY_MESSAGE_ARCHIVE_KEY, JSON.stringify(archive));
  } catch {
    // 存储写满/禁用：保留进程内兜底；不影响消息主流程。
  }
}

function normalizeLegacyMessages(value: unknown): LegacyMessagesLike | null {
  if (!isRecord(value) || !Array.isArray(value.records)) return null;
  const out: LegacyMessagesLike = { records: value.records.filter(isRecord) };
  if (Array.isArray(value.ignoredIds)) out.ignoredIds = value.ignoredIds.slice();
  if (isRecord(value.lastDeleted)) out.lastDeleted = cloneJson(value.lastDeleted);
  return out;
}

function archiveKey(avatar: string): string {
  return typeof avatar === 'string' && avatar !== '' ? avatar : '__unknown__';
}

/**
 * 把旧版角色卡里的 messages 合并进本机过渡归档。
 * 同一编号以本次传入的记录为准；ignoredIds 取并集。
 */
export function archiveLegacyCardMessages(avatar: string, messages: unknown): void {
  const normalized = normalizeLegacyMessages(messages);
  if (!normalized) return;
  const key = archiveKey(avatar);
  const archive = readArchive();
  const previous = archive.byAvatar[key];
  const byId = new Map<string, unknown>();
  for (const record of previous?.messages.records ?? []) {
    if (isRecord(record) && typeof record.id === 'string') byId.set(record.id, record);
  }
  for (const record of normalized.records) {
    if (isRecord(record) && typeof record.id === 'string') byId.set(record.id, cloneJson(record));
  }
  const ignored = new Set<string>();
  for (const id of [
    ...(Array.isArray(previous?.messages.ignoredIds) ? previous!.messages.ignoredIds : []),
    ...(Array.isArray(normalized.ignoredIds) ? normalized.ignoredIds : []),
  ]) {
    if (typeof id === 'string') ignored.add(id);
  }
  const merged: LegacyMessagesLike = { records: [...byId.values()] };
  if (ignored.size > 0) merged.ignoredIds = [...ignored];
  const lastDeleted = normalized.lastDeleted ?? previous?.messages.lastDeleted;
  if (isRecord(lastDeleted)) merged.lastDeleted = lastDeleted;

  archive.byAvatar[key] = { messages: merged, updatedAt: Date.now() };
  writeArchive(archive);
}

// ============================================================================
// V1.8.0：旧版角色卡内容模块（非 messages）的过渡归档
// ============================================================================

interface LegacyCardContentArchive {
  version: 1;
  /** avatar -> { 模块名 -> 该模块最后一次从角色卡里见到的数据 } */
  byAvatar: Record<string, Record<string, unknown>>;
}

let memoryCardContentArchive: LegacyCardContentArchive | null = null;

function emptyCardContentArchive(): LegacyCardContentArchive {
  return { version: 1, byAvatar: {} };
}

function readCardContentArchive(): LegacyCardContentArchive {
  const storage = getLocalStorageSafe();
  if (!storage) return memoryCardContentArchive ?? emptyCardContentArchive();
  try {
    const raw = storage.getItem(LEGACY_CARD_CONTENT_ARCHIVE_KEY);
    if (!raw) return emptyCardContentArchive();
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || parsed.version !== 1 || !isRecord(parsed.byAvatar)) {
      return memoryCardContentArchive ?? emptyCardContentArchive();
    }
    return parsed as unknown as LegacyCardContentArchive;
  } catch {
    return memoryCardContentArchive ?? emptyCardContentArchive();
  }
}

function writeCardContentArchive(archive: LegacyCardContentArchive): void {
  memoryCardContentArchive = archive;
  const storage = getLocalStorageSafe();
  if (!storage) return;
  try {
    if (Object.keys(archive.byAvatar).length === 0) {
      storage.removeItem(LEGACY_CARD_CONTENT_ARCHIVE_KEY);
    } else {
      storage.setItem(LEGACY_CARD_CONTENT_ARCHIVE_KEY, JSON.stringify(archive));
    }
  } catch {
    // 存储写满/禁用：保留进程内兜底；不阻塞数据迁移主流程。
  }
}

/**
 * 归档角色卡里残留的旧版内容模块数据（迁聊天文件前的防丢备份；不参与显示）。
 * 同模块多次归档时以本次传入为准（视为最新）。
 */
export function archiveLegacyCardContent(avatar: string, moduleKey: string, value: unknown): void {
  if (typeof moduleKey !== 'string' || moduleKey === '' || !isRecord(value)) return;
  const key = archiveKey(avatar);
  const archive = readCardContentArchive();
  const entry = isRecord(archive.byAvatar[key]) ? archive.byAvatar[key] : {};
  entry[moduleKey] = cloneJson(value);
  archive.byAvatar[key] = entry;
  writeCardContentArchive(archive);
}

/** 测试/诊断：读取某个角色归档的内容模块（无则 null）。 */
export function peekLegacyCardContent(avatar: string, moduleKey: string): unknown {
  const key = archiveKey(avatar);
  const archive = readCardContentArchive();
  const entry = archive.byAvatar[key];
  return isRecord(entry) ? entry[moduleKey] ?? null : null;
}

/** 测试/诊断：清掉内容归档的进程内兜底（localStorage 里的归档不受影响）。 */
export function resetLegacyCardContentArchiveMemory(): void {
  memoryCardContentArchive = null;
}

function legacyRecordBelongsToChat(record: unknown, chatId: string, chatText: string): boolean {
  if (!isRecord(record)) return false;
  if (typeof record.sourceChatId === 'string' && record.sourceChatId !== '' && record.sourceChatId === chatId) {
    return true;
  }
  if (typeof record.id === 'string' && record.id !== '' && chatText.includes(record.id)) return true;
  return false;
}

/**
 * 从过渡归档里取出属于当前聊天的旧记录（取走即从归档移除）。
 * 归属判断：记录的 sourceChatId 等于当前 chatId，或记录编号出现在当前聊天正文里。
 * 当前聊天没有匹配记录时返回 null（新聊天绝不会拿到旧聊天的消息）。
 */
export function takeLegacyMessagesForChat(
  avatar: string,
  chatId: string,
  chatText: string,
): LegacyMessagesLike | null {
  if (!chatId) return null;
  const key = archiveKey(avatar);
  const archive = readArchive();
  const entry = archive.byAvatar[key];
  if (!entry) return null;
  const records = Array.isArray(entry.messages.records) ? entry.messages.records : [];
  const matched: unknown[] = [];
  const remaining: unknown[] = [];
  for (const record of records) {
    if (legacyRecordBelongsToChat(record, chatId, chatText)) matched.push(record);
    else remaining.push(record);
  }
  if (matched.length === 0) return null;

  // 迁入当前聊天：sourceChatId 一律改写为目标聊天——否则删除/对账会把它当成
  // 「属于其它聊天文件的历史记录」拒绝处理（只读不可删、楼层重生成清不掉）。
  const result: LegacyMessagesLike = {
    records: matched.map(record => {
      const copy = cloneJson(record) as Record<string, unknown>;
      copy.sourceChatId = chatId;
      return copy;
    }),
  };
  if (Array.isArray(entry.messages.ignoredIds) && entry.messages.ignoredIds.length > 0) {
    result.ignoredIds = entry.messages.ignoredIds.slice();
  }
  if (isRecord(entry.messages.lastDeleted)) result.lastDeleted = cloneJson(entry.messages.lastDeleted);

  if (remaining.length === 0) {
    delete archive.byAvatar[key];
  } else {
    archive.byAvatar[key] = {
      messages: { ...entry.messages, records: remaining },
      updatedAt: entry.updatedAt,
    };
  }
  writeArchive(archive);
  return result;
}

/** 测试/诊断：清掉进程内兜底（localStorage 里已有的归档不受影响）。 */
export function resetLegacyMessageArchiveMemory(): void {
  memoryArchive = null;
}
