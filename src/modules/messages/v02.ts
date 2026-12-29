/**
 * 小手机 2 · V0.2 管线编排（捕获 / 编号写回 / 入库）
 *
 * 职责（对应 V0.2 要求 §0–§2）：
 * 1. 解析 AI 楼层正文里的 `<phone_message>` 块 → 派生 20 位编号（derive-phone.ts）；
 * 2. **把编号写回楼层正文**（TavernHelper.setChatMessages 优先，退回 chat[id].mes + saveChat）：
 *    - 头行「私聊:新 / 群聊:新」替换成实际聊天编号；
 *    - 每条消息行就地变成「20位编号 序号:正文」（编号固定，后续扫描以正文为准）；
 * 3. 把带编号的消息合入消息总账（state.modules.messages.records，新增 StoredMessage 字段：
 *    chatCode / seq / v20 / fixedFromText）；
 * 4. 删除 = 直接删楼层正文（先正文成功，再同步总账；正文失败不动总账）。
 *
 * 旧 18 位管线的 captureAssistantMessageText 保留运行（旧楼层历史数据只读兼容），
 * 新楼层走本管线；两套数据都存 records（18 位编号与 20 位编号不冲突）。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { getContext, onTavernEvent } from '../../platform/tavern';
import type { CardState } from '../../core/card-state';
import { previousHour, storyHour } from '../../app/story-clock';
import { displaySettings } from '../../app/display-settings';
import { ingestPhoneAppContentFromText } from '../../app/app-content-capture';
import { reconcileSentFloors } from './outgoing-store';
import { markExpandedBubblesSent, pruneDeletedBubbles } from './service';
import { requestContextInject } from '../../app/context-inject';
import {
  decodeMessageId20,
  extractPhoneBlocks,
  isValidMessageId20,
  parsePhoneMessageBlock,
} from './core/phone-protocol';
import {
  derivePhoneMessageBlocks,
  type DerivedMessage20,
} from './core/derive-phone';
import {
  contactSeqByName,
  findChatEntry,
  findChatEntryByName,
  nextFreeChatCode,
  normalizeSeq,
  registerNewChat,
  upsertChatEntry,
} from './core/chat-registry';

/** 一条入库的 20 位消息（StoredMessage 的 V0.2 扩展形状，与旧 18 位记录共存）。 */
export interface StoredMessage20 {
  id: string;
  kind: 'private' | 'group' | 'peek';
  conversationName: string;
  /** 发送者网名（00=我 → user.name 的显示名；解析不到联系人时回退「序号NN」）。 */
  sender: string;
  text: string;
  dateTime: string;
  time: string;
  /** 聊天编号（4 位 hex）。 */
  chatCode: string;
  /** 发送者序号（2 位 hex）。 */
  seq: string;
  /** 主视角序号（块头行）。 */
  perspective: string;
  /** true = V0.2 新协议消息（区别于旧 18 位记录）。 */
  v20: true;
  /** 楼层（1 开始）。 */
  floor: number;
  sourceChatId?: string;
  sourceFloor?: number;
  /** 编号是从正文行首读回的（写回后固定）；首次派生为 false。 */
  fixedFromText?: boolean;
  /** V0.2 §6：手机内部生成、直接追加到最后一楼正文 `<phone_message>` 块里的消息（尾部追加）。 */
  tailAppended?: true;
  unread?: boolean;
  editedAt?: number;
  originalText?: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// ---------------------------------------------------------------------------
// 酒馆楼层读写
// ---------------------------------------------------------------------------

interface ChatMessageLike {
  mes: string;
  is_user?: unknown;
  is_system?: unknown;
  send_date?: unknown;
  [key: string]: unknown;
}

function readChat(): ChatMessageLike[] {
  try {
    const context = getContext() as UnknownRecord;
    return Array.isArray(context.chat) ? (context.chat as ChatMessageLike[]) : [];
  } catch {
    return [];
  }
}

function readChatId(): string {
  try {
    const context = getContext() as UnknownRecord;
    if (typeof context.chatId === 'string') return context.chatId;
    if (typeof context.getCurrentChatId === 'function') {
      const value = context.getCurrentChatId();
      if (typeof value === 'string') return value;
    }
  } catch {
    // 测试 / 酒馆未就绪。
  }
  return '';
}

function isAssistantMessage(message: unknown): message is ChatMessageLike {
  return isRecord(message)
    && message.is_user !== true
    && message.is_system !== true
    && typeof message.mes === 'string'
    && message.mes.trim() !== '';
}

/** 楼层 send_date -> Date（解析失败回退今天）。 */
export function floorDateOf(message: ChatMessageLike | undefined): Date {
  const raw = message?.send_date;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

/**
 * 把楼层正文写回酒馆（TavernHelper.setChatMessages 优先，退回 chat[id].mes + saveChat）。
 * 返回是否成功；失败时楼层正文保持原样。
 */
export async function writeFloorMessage(floor: number, nextText: string): Promise<boolean> {
  const chat = readChat();
  const index = floor - 1;
  if (index < 0 || index >= chat.length) return false;
  const helper = (globalThis as unknown as Record<string, any>).TavernHelper;
  try {
    if (helper && typeof helper.setChatMessages === 'function') {
      await helper.setChatMessages([{ message_id: index, message: nextText }]);
      return true;
    }
  } catch (error) {
    console.warn('[小手机] setChatMessages 写回失败，尝试直接改内存正文：', error);
  }
  try {
    const context = getContext() as UnknownRecord;
    const message = chat[index]!;
    message.mes = nextText;
    if (typeof context.saveChat === 'function') {
      await (context.saveChat as () => Promise<void>)();
    }
    return true;
  } catch (error) {
    console.warn('[小手机] 楼层正文写回失败：', error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// 编号写回（derive 结果 -> 正文行首加编号）
// ---------------------------------------------------------------------------

/**
 * 按 derive 结果构造写回正文：头行替换 + 每行行首加「20位编号 」。
 * 纯函数：输入原始正文与派生结果，输出新正文；没有任何改动时返回 null。
 */
export function buildNumberedFloorText(rawText: string, blocks: Array<{ block: { raw: string; start: number; end: number }; rewrittenRaw: string | null; messages: Array<{ rowLine: number; id: string }> }>): string | null {
  let output = rawText;
  let changed = false;
  // 从后往前替换块，保持前面的偏移量有效。
  const ordered = [...blocks].sort((a, b) => b.block.start - a.block.start);
  for (const item of ordered) {
    let nextRaw = item.rewrittenRaw ?? item.block.raw;
    if (item.messages.length > 0) {
      nextRaw = rewriteBlockRowsWithIds(nextRaw, item.messages);
    }
    if (nextRaw !== item.block.raw) {
      output = output.slice(0, item.block.start) + nextRaw + output.slice(item.block.end);
      changed = true;
    }
  }
  return changed ? output : null;
}

/** 把块内消息行就地替换成「20位编号 序号:正文」（line = 头行之后的物理行偏移）。 */
function rewriteBlockRowsWithIds(blockRaw: string, messages: Array<{ rowLine: number; id: string }>): string {
  const lines = blockRaw.split('\n');
  // rows.line 是头行之后的物理行偏移；块内实际行 = 头行物理行 + offset。
  let headerLineIndex = -1;
  for (let index = 0; index < lines.length; index += 1) {
    if (/^\s*(私聊|群聊)\s*[:：]/.test(lines[index] ?? '')) {
      headerLineIndex = index;
      break;
    }
  }
  if (headerLineIndex < 0) return blockRaw;
  const byOffset = new Map(messages.map(message => [message.rowLine, message.id]));
  for (let offset = 1; offset <= lines.length - headerLineIndex; offset += 1) {
    const id = byOffset.get(offset);
    if (id === undefined) continue;
    const index = headerLineIndex + offset;
    const line = lines[index] ?? '';
    if (line.trim() === '') continue;
    if (/^(?:[0-9A-F]{24}|[0-9A-F]{20})\s+/.test(line.trim())) continue; // 已带编号：不再写。
    lines[index] = `${id} ${line.trimStart()}`;
  }
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// 入库
// ---------------------------------------------------------------------------

function userDisplayName(state: CardState): string {
  const user: unknown = state?.profile?.user;
  if (isRecord(user)) {
    const nickname = typeof user.nickname === 'string' ? user.nickname.trim() : '';
    if (nickname !== '' && !/^\{\{[^{}]+\}\}$/.test(nickname)) return nickname;
    const name = typeof user.name === 'string' ? user.name.trim() : '';
    if (name !== '') return name.replace(/\{\{\s*(?:user|char)\s*\}\}/gi, '我').trim();
  }
  return '我';
}

function senderNameOf(state: CardState, message: DerivedMessage20): string {
  if (message.seq === '00') return userDisplayName(state);
  const resolved = message.senderName;
  if (resolved !== null && resolved.trim() !== '') return resolved.trim();
  return `序号${message.seq}`;
}

function readMessagesModule(state: CardState): UnknownRecord | null {
  const modules: unknown = state.modules;
  if (!isRecord(modules)) return null;
  const messages = modules.messages;
  if (isRecord(messages) && Array.isArray(messages.records)) return messages;
  if (messages === undefined || messages === null) {
    // 全新卡片：初始化空总账（与旧管线 ensureMessagesState 同语义）。
    (state.modules as UnknownRecord).messages = { records: [] };
    return (state.modules as UnknownRecord).messages as UnknownRecord;
  }
  return null;
}

function normalizeStoredMessage20(value: unknown): StoredMessage20 | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string' || !isValidMessageId20(value.id)) return null;
  if (value.v20 !== true) return null;
  const kind = value.kind;
  if (kind !== 'private' && kind !== 'group' && kind !== 'peek') return null;
  if (typeof value.conversationName !== 'string' || typeof value.sender !== 'string') return null;
  if (typeof value.text !== 'string') return null;
  if (typeof value.chatCode !== 'string' || typeof value.seq !== 'string') return null;
  if (typeof value.dateTime !== 'string' || typeof value.time !== 'string') return null;
  if (typeof value.floor !== 'number' || !Number.isFinite(value.floor)) return null;
  return {
    id: value.id,
    kind,
    conversationName: value.conversationName,
    sender: value.sender,
    text: value.text,
    dateTime: value.dateTime,
    time: value.time,
    chatCode: value.chatCode,
    seq: value.seq,
    perspective: typeof value.perspective === 'string' ? value.perspective : '00',
    v20: true,
    floor: value.floor,
    ...(typeof value.sourceChatId === 'string' ? { sourceChatId: value.sourceChatId } : {}),
    ...(typeof value.sourceFloor === 'number' ? { sourceFloor: value.sourceFloor } : {}),
    ...(value.fixedFromText === true ? { fixedFromText: true as const } : {}),
    ...(value.tailAppended === true ? { tailAppended: true as const } : {}),
    ...(value.unread === true ? { unread: true as const } : {}),
    ...(typeof value.editedAt === 'number' ? { editedAt: value.editedAt } : {}),
    ...(typeof value.originalText === 'string' ? { originalText: value.originalText } : {}),
  };
}

export interface IngestV02Result {
  /** 解析出的消息条数。 */
  parsed: number;
  /** 新入库条数。 */
  added: number;
  /** 更新条数（编号已存在但内容/位置变化）。 */
  updated: number;
  /** 同楼层旧版本被替换的条数（重新生成/编辑对账）。 */
  removed: number;
  /** 是否产生了正文改写（需要写回楼层）。 */
  floorTextDirty: boolean;
  /** 写回正文要用的完整文本（floorTextDirty 时有效）。 */
  nextFloorText: string | null;
}

/**
 * 捕获一段 AI 楼层正文（V0.2 管线）：
 * - 解析 phone_message 块、派生编号、登记新聊天；
 * - 把编号合入总账（幂等；同楼层旧版本对账）；
 * - 返回写回正文所需的数据（是否写回由调用方决定，测试可以 dryRun）。
 */
export function ingestPhoneMessagesV02(
  text: string,
  options: {
    floor: number;
    date?: string | Date;
    sourceChatId?: string;
    /** 只解析不入库不登记（测试）。 */
    dryRun?: boolean;
    /** 收集解析问题。 */
    onIssue?: (issue: { code: string; message: string; raw: string }) => void;
  },
): IngestV02Result {
  const empty: IngestV02Result = { parsed: 0, added: 0, updated: 0, removed: 0, floorTextDirty: false, nextFloorText: null };
  if (typeof text !== 'string') return empty;

  const state = phoneStore.state;
  const floor = Math.min(Math.max(Math.floor(options.floor), 1), 0xffff);
  const date = options.date ?? new Date();
  const sourceChatId = options.sourceChatId ?? readChatId();
  // 没有 `<phone_message>` 的纯剧情楼层：不派生/不写回编号，但仍要对账——
  // 整层重新生成/编辑后旧版本的手机消息（尤其 V0.2 §6 尾部追加到该楼的块）应从总账移除。
  // 没有 chatId（非酒馆环境/单元测试）时保持旧行为：直接跳过。
  const hasPhoneBlock = text.includes('<phone_message');
  if (!hasPhoneBlock && sourceChatId === '') return empty;

  const previous = previousHour(floor-1);
  const existingRows = state ? readMessagesModule(state)?.records : [];
  let lastTime = -Infinity;
  if (Array.isArray(existingRows)) for (const row of existingRows) {
    if (!isRecord(row) || typeof row.floor !== 'number' || row.floor >= floor ||
        typeof row.dateTime !== 'string' || (row.sourceChatId && row.sourceChatId !== sourceChatId)) continue;
    const value = Date.parse(row.dateTime.replace(' ', 'T'));
    if (Number.isFinite(value)) lastTime = Math.max(lastTime, value);
  }
  const derived = derivePhoneMessageBlocks(text, {
    clock: offset => {
      if (displaySettings.useRealTime) return new Date();
      const hour = storyHour(text.slice(0, offset)) ?? previous;
      if (hour && lastTime >= hour.getTime() && lastTime < hour.getTime()+3600000) return new Date(lastTime+1000);
      return hour;
    },
    floor,
    date,
    registerNew: options.dryRun
      ? input => {
          // dryRun：模拟分配（不写联系人/群/注册表），保证编号写回逻辑可测。
          return { chatCode: nextFreeChatCode(state) ?? '0001', roleCode: null };
        }
      : input => {
          const result = registerNewChat(state!, input);
          if (!result.ok || !result.entry) return null;
          // 私聊新人物：返回分配到的角色码（derive 会把块内非 00 行重映射到这个码）。
          const roleCode = input.kind === 'private' ? contactSeqByName(state!, input.name) : null;
          return { chatCode: result.entry.chatCode, roleCode };
        },
    resolveChatName: (chatCode, kind) => {
      if (kind === 'peek') return null;
      const entry = findChatEntry(state, chatCode);
      return entry?.name ?? null;
    },
    resolveChatCodeByName: (kind, name) => {
      const entry = findChatEntryByName(state, kind, name);
      return entry?.chatCode ?? null;
    },
    resolveSenderName: seq => {
      const normalized = normalizeSeq(seq);
      if (normalized === null) return null;
      const stateNow = phoneStore.state;
      if (!stateNow) return null;
      const code = parseInt(normalized, 16);
      const contacts: unknown = stateNow.profile.contacts;
      if (!Array.isArray(contacts)) return null;
      for (const contact of contacts) {
        if (!isRecord(contact)) continue;
        if (Number(contact.roleCode) === code) {
          const nickname = typeof contact.nickname === 'string' ? contact.nickname.trim() : '';
          const name = typeof contact.name === 'string' ? contact.name.trim() : '';
          return nickname !== '' ? nickname : (name !== '' ? name : null);
        }
      }
      return null;
    },
    resolveSenderSeqByName: name => contactSeqByName(state, name),
    onIssue: options.onIssue,
  });

  const result: IngestV02Result = {
    parsed: derived.messages.length,
    added: 0,
    updated: 0,
    removed: 0,
    floorTextDirty: false,
    nextFloorText: null,
  };

  // 写回正文（编号固定）。
  const numbered = buildNumberedFloorText(text, derived.blocks);
  if (numbered !== null) {
    result.floorTextDirty = true;
    result.nextFloorText = numbered;
  }

  if (options.dryRun || !state) return result;

  const messagesModule = readMessagesModule(state);
  if (messagesModule === null) return result;
  const records = messagesModule.records as unknown[];

  // AI 直接写了已有聊天的编号（不是「新」）：把编号 ↔ 会话名补登记进注册表（幂等），
  // 保证世界书回流与后续捕获能按编号找到会话名。
  for (const message of derived.messages) {
    const known = findChatEntry(state, message.chatCode);
    if (known === null && message.kind !== 'peek' && message.conversationName !== '') {
      const sameChat = derived.messages.filter(item => item.chatCode === message.chatCode);
      const memberSeqs = [...new Set(sameChat.map(item => item.seq))];
      if (!memberSeqs.includes('00')) memberSeqs.unshift('00');
      upsertChatEntry(state, {
        kind: message.kind === 'group' ? 'group' : 'private',
        name: message.conversationName,
        chatCode: message.chatCode,
        perspective: message.perspective,
        members: memberSeqs,
      });
    }
  }

  // 索引现有 20 位记录。
  const byId = new Map<string, StoredMessage20>();
  for (const item of records) {
    const normalized = normalizeStoredMessage20(item);
    if (normalized !== null) byId.set(normalized.id, normalized);
  }

  // 同楼层对账：sourceChatId+sourceFloor 相同、但这次正文里没有的旧记录 → 删除。
  const incomingIds = new Set(derived.messages.map(message => message.id));
  for (const [id, record] of [...byId]) {
    const ownerChat = record.sourceChatId ?? '';
    const ownerFloor = record.sourceFloor ?? record.floor;
    if (ownerChat === sourceChatId && ownerFloor === floor && !incomingIds.has(id)) {
      byId.delete(id);
      result.removed += 1;
    }
  }

  if (derived.messages.length === 0) {
    if (result.removed > 0) {
      writeBackRecords(messagesModule, byId);
      scheduleSave();
    }
    return result;
  }

  const unread = (message: DerivedMessage20): boolean => {
    // 偷看消息不挂未读（不是发给我的）；其余新消息按未读入库。
    return message.kind !== 'peek';
  };

  for (const message of derived.messages) {
    const existing = byId.get(message.id);
    const sender = senderNameOf(state, message);
    if (existing === undefined) {
      byId.set(message.id, {
        id: message.id,
        kind: message.kind,
        conversationName: message.conversationName,
        sender,
        text: message.text,
        dateTime: message.dateTime,
        time: message.time,
        chatCode: message.chatCode,
        seq: message.seq,
        perspective: message.perspective,
        v20: true,
        floor,
        ...(sourceChatId !== '' ? { sourceChatId, sourceFloor: floor } : {}),
        ...(message.fixedId !== null ? { fixedFromText: true } : {}),
        ...(unread(message) ? { unread: true } : {}),
      });
      result.added += 1;
      continue;
    }
    // 已存在：仅当正文内容变化时更新（编号固定，一般只会有 fixedFromText 标记差异）。
    const fixedNow = message.fixedId !== null;
    let touched = false;
    if (existing.text !== message.text || existing.sender !== sender || (existing.fixedFromText === true) !== fixedNow) {
      existing.text = message.text;
      existing.sender = sender;
      existing.conversationName = message.conversationName;
      if (fixedNow) existing.fixedFromText = true;
      touched = true;
    }
    // 内部生成的消息（自动回复 / AI 回复）原先没有来源；尾部追加后它们出现在楼层正文里，
    // 首次回扫/捕获时补上来源楼层，之后删除才会按「正文编号行 → 总账」走、楼层重生成也能对账。
    if (typeof existing.sourceFloor !== 'number' && sourceChatId !== '') {
      existing.sourceFloor = floor;
      existing.sourceChatId = sourceChatId;
      if (fixedNow) existing.fixedFromText = true;
      touched = true;
    }
    if (touched) result.updated += 1;
  }

  writeBackRecords(messagesModule, byId);
  scheduleSave();
  return result;
}

/** 把合并后的记录写回 messages 模块状态（20 位记录与 18 位记录共存、按 id 升序）。 */
function writeBackRecords(messagesModule: UnknownRecord, byId: Map<string, StoredMessage20>): void {
  const legacy = (messagesModule.records as unknown[]).filter(item => {
    const normalized = normalizeStoredMessage20(item);
    return normalized === null; // 旧 18 位记录原样保留。
  });
  const merged = [...legacy, ...byId.values()].sort((left, right) => {
    const leftId = isRecord(left) && typeof left.id === 'string' ? left.id : '';
    const rightId = (right as StoredMessage20).id;
    return leftId < rightId ? -1 : leftId > rightId ? 1 : 0;
  });
  messagesModule.records = merged;
}

// ---------------------------------------------------------------------------
// 删除 = 直接删楼层正文（§2.7）
// ---------------------------------------------------------------------------

export interface DeleteV02Result {
  ok: boolean;
  error?: string;
  /** 是否成功改正文（正文成功才算删除成功）。 */
  floorUpdated: boolean;
  /** 同步从总账移除的条数。 */
  removed: number;
}

/** 待完成的删除（正文删除后的下一段：写回楼层 → 同步总账）。 */
export interface PendingFloorDelete {
  floor: number;
  nextText: string;
  /** true = 该记录没有楼层正文（内部生成消息）：只删总账、即时保存。 */
  ledgerOnly?: boolean;
}

/**
 * 删除一条 20 位消息的第一段：定位并准备正文删除（不写回）。
 * - 当前聊天楼层里有编号行 → 返回 pendingFloor（楼层 + 删除该行后的完整正文）；
 * - 内部生成消息（没有 sourceFloor，无正文对应）→ ledgerOnly 只删总账；
 * - 属于其它聊天文件的历史记录 → 只读不可删；
 * - 正文里没有编号行 → 失败，不动任何数据。
 */
export function deleteMessageV02(id: string): DeleteV02Result & { pendingFloor?: PendingFloorDelete } {
  const fail = (error: string): DeleteV02Result => ({ ok: false, error, floorUpdated: false, removed: 0 });
  if (!isValidMessageId20(id)) return fail('消息编号无效。');
  const decoded = decodeMessageId20(id);
  if (decoded === null) return fail('消息编号无效。');

  const state = phoneStore.state;
  const messagesModule = state ? readMessagesModule(state) : null;
  const record = messagesModule === null
    ? null
    : (messagesModule.records as unknown[]).find(item => isRecord(item) && item.id === id) as UnknownRecord | undefined;
  if (record === undefined || record === null) return fail('没有找到这条消息（可能已经删除）。');

  const currentChatId = readChatId();
  const recordChatId = typeof record.sourceChatId === 'string' ? record.sourceChatId : '';
  const hasSourceFloor = typeof record.sourceFloor === 'number' || typeof record.sourceChatId === 'string';
  if (!hasSourceFloor) {
    // 内部生成的消息（自动回复 / AI 回复 / 一起听对白）：不挂楼层，无正文对应 → 只删总账。
    return {
      ok: true,
      floorUpdated: false,
      removed: 0,
      pendingFloor: { floor: 0, nextText: '', ledgerOnly: true },
    };
  }
  if (recordChatId !== '' && currentChatId !== '' && recordChatId !== currentChatId) {
    return fail('这条消息属于其它聊天记录的历史数据，只读不可删。');
  }

  const chat = readChat();
  // 定位楼层：优先 record.sourceFloor（编号行所在的助手楼层——转写用户消息时 id.floor 是用户楼层，
  // 而编号行在 AI 回复的转写块所在楼层）；没有则用编号里的楼层。
  const targetFloor = typeof record.sourceFloor === 'number' && Number.isFinite(record.sourceFloor) && record.sourceFloor >= 1
    ? Math.trunc(record.sourceFloor)
    : decoded.floor;
  const floorIndex = targetFloor - 1;
  if (floorIndex < 0 || floorIndex >= chat.length) return fail('该消息所在的楼层不存在（可能已被删除）。');
  const floorMessage = chat[floorIndex]!;
  if (!isAssistantMessage(floorMessage)) return fail('该消息所在楼层不是 AI 楼层，无法删除。');

  const raw = floorMessage.mes;
  // 在正文里找那一行：`<id> 序号:正文`（行首精确匹配）。
  const lines = raw.split('\n');
  let lineIndex = -1;
  for (let index = 0; index < lines.length; index += 1) {
    const line = (lines[index] ?? '').trim();
    if (line.startsWith(`${id} `) || line === id) {
      lineIndex = index;
      break;
    }
  }
  if (lineIndex < 0) return fail('楼层正文里没有找到这条消息的编号行（可能已删除或属于旧格式）。');

  const nextLines = lines.filter((_, index) => index !== lineIndex);
  return {
    ok: true,
    floorUpdated: false,
    removed: 0,
    pendingFloor: { floor: targetFloor, nextText: pruneEmptyPhoneMessageBlocks(nextLines.join('\n')) },
  };
}

/**
 * 删掉一条消息后，如果它所在的 `<phone_message>` 块已经没有消息行（典型：尾部追加块里只有这一条），
 * 把空块（头行 + 空壳标签）一并从正文移除，避免正文里残留「0 条消息」的空卡片。
 * 解析失败 / 头行无效的块不动（留给用户/渲染报错）。没有移除时原样返回。
 */
function pruneEmptyPhoneMessageBlocks(text: string): string {
  let output = text;
  let changed = false;
  for (;;) {
    let removed = false;
    for (const block of extractPhoneBlocks(output)) {
      if (block.tag !== 'phone_message') continue;
      const parsed = parsePhoneMessageBlock(block.body);
      if (parsed.header === null || parsed.headerError !== null || parsed.rows.length > 0) continue;
      output = `${output.slice(0, block.start)}${output.slice(block.end)}`;
      removed = true;
      changed = true;
      break;
    }
    if (!removed) break;
  }
  if (!changed) return text;
  return output.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * 完成两段式删除：写回正文成功后从总账移除。
 * 与 deleteMessageV02 配对使用（正文失败 → 不动总账，保持一致）。
 */
export async function finishDeleteV02(
  pending: PendingFloorDelete,
  id: string,
): Promise<DeleteV02Result> {
  let floorUpdated = false;
  if (pending.ledgerOnly !== true) {
    floorUpdated = await writeFloorMessage(pending.floor, pending.nextText);
    if (!floorUpdated) {
      return { ok: false, error: '楼层正文写回失败；手机总账未改动（保持一致）。', floorUpdated: false, removed: 0 };
    }
  }
  // 2) 正文成功 → 同步总账。
  const state = phoneStore.state;
  let removed = 0;
  if (state) {
    const messagesModule = readMessagesModule(state);
    if (messagesModule !== null) {
      const records = messagesModule.records as unknown[];
      const index = records.findIndex(item => isRecord(item) && item.id === id);
      if (index >= 0) {
        records.splice(index, 1);
        removed = 1;
        // 墓碑机制废弃：撤销快照也清掉（正文即真相）。
        if (isRecord(messagesModule) && 'lastDeleted' in messagesModule) delete messagesModule.lastDeleted;
        // 删除类操作即时保存（不走防抖，§7）。
        await saveNow();
      }
    }
  }
  return { ok: true, floorUpdated, removed };
}

/** 一站式异步删除（消息管理 UI 用）：先正文、后总账、即时保存。 */
export async function deleteMessageV02Full(id: string): Promise<DeleteV02Result> {
  const first = deleteMessageV02(id);
  if (!first.ok || first.pendingFloor === undefined) {
    return { ok: first.ok, error: first.error, floorUpdated: first.floorUpdated, removed: first.removed };
  }
  return finishDeleteV02(first.pendingFloor, id);
}

/** 批量删除 V0.2 消息（逐条走「先正文后总账」；返回成功/失败明细）。 */
export async function deleteMessagesV02Full(ids: readonly string[]): Promise<{
  ok: boolean;
  deleted: string[];
  failed: Array<{ id: string; error: string }>;
}> {
  const deleted: string[] = [];
  const failed: Array<{ id: string; error: string }> = [];
  for (const id of ids) {
    const result = await deleteMessageV02Full(id);
    if (result.ok) deleted.push(id);
    else failed.push({ id, error: result.error ?? '删除失败' });
  }
  return { ok: deleted.length > 0, deleted, failed };
}

async function saveNow(): Promise<void> {
  try {
    const { saveNow: save } = await import('../../app/store');
    await save();
  } catch (error) {
    console.warn('[小手机] 删除后立即保存失败：', error);
  }
}

// ---------------------------------------------------------------------------
// 回扫
// ---------------------------------------------------------------------------

export interface RescanV02Result {
  scanned: number;
  parsed: number;
  added: number;
  updated: number;
  removed: number;
  /** 需要写回编号的楼层数（回扫只补写、不阻塞）。 */
  floorsToRewrite: number;
}

/**
 * 回扫最近 N 条 AI 楼层（启动 / 切聊天）。已带编号的行直接按正文编号入库（不再重算）；
 * 未带编号的行派生编号并写回正文。
 */
export async function rescanPhoneMessagesV02(maxMessages: number = 30): Promise<RescanV02Result> {
  const result: RescanV02Result = { scanned: 0, parsed: 0, added: 0, updated: 0, removed: 0, floorsToRewrite: 0 };
  if (!phoneStore.state) return result;
  const chat = readChat();
  const limit = Number.isFinite(maxMessages)
    ? maxMessages === 0
      ? Number.POSITIVE_INFINITY
      : Math.max(Math.floor(maxMessages), 1)
    : 30;
  const picked: Array<{ index: number; message: ChatMessageLike }> = [];
  for (let index = chat.length - 1; index >= 0 && picked.length < limit; index -= 1) {
    const message = chat[index];
    if (isAssistantMessage(message)) picked.push({ index, message });
  }
  picked.reverse();

  for (const { index, message } of picked) {
    result.scanned += 1;
    const floor = index + 1;
    const capture = ingestPhoneMessagesV02(message.mes, {
      floor,
      date: floorDateOf(message),
    });
    result.parsed += capture.parsed;
    result.added += capture.added;
    result.updated += capture.updated;
    result.removed += capture.removed;
    if (capture.floorTextDirty && capture.nextFloorText !== null) {
      result.floorsToRewrite += 1;
      // 回扫写回编号（后台尽力而为；失败下次回扫再补）。
      await writeFloorMessage(floor, capture.nextFloorText);
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// 事件订阅（MESSAGE_RECEIVED / GENERATION_ENDED / CHARACTER_MESSAGE_RENDERED / CHAT_CHANGED）
// ---------------------------------------------------------------------------

/** 从酒馆事件参数里定位 assistant 消息楼层并捕获（V0.2）。 */
function captureFromEventArgsV02(args: unknown[]): void {
  const chat = readChat();
  for (const arg of args) {
    if (isAssistantMessage(arg)) {
      const found = chat.indexOf(arg as ChatMessageLike);
      const index = found >= 0 ? found : chat.length - 1;
      if (index >= 0) void ingestAndRewrite(index, (arg as ChatMessageLike).mes);
      return;
    }
  }
  // 数值参数：MESSAGE_RECEIVED / CHARACTER_MESSAGE_RENDERED 传的是 0 基 messageId；
  // GENERATION_ENDED 传的是新长度 chat.length（越界 → 落到最后一条 assistant 消息）。
  for (const arg of args) {
    let index: number | null = null;
    if (typeof arg === 'number' && Number.isInteger(arg)) index = arg;
    else if (typeof arg === 'string' && /^\d+$/.test(arg.trim())) index = Number(arg.trim());
    if (index === null || index < 0 || index >= chat.length) continue;
    const message = chat[index];
    if (isAssistantMessage(message)) {
      void ingestAndRewrite(index, message.mes);
      return;
    }
  }
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const candidate = chat[index];
    if (isAssistantMessage(candidate)) {
      void ingestAndRewrite(index, candidate.mes);
      return;
    }
  }
}

/** 捕获 + 编号写回楼层（事件路径的完整动作）。 */
async function ingestAndRewrite(messageIndex: number, mes: string): Promise<void> {
  try {
    const capture = ingestPhoneMessagesV02(mes, {
      floor: messageIndex + 1,
      date: floorDateOf(readChat()[messageIndex]),
    });
    if (capture.floorTextDirty && capture.nextFloorText !== null) {
      await writeFloorMessage(messageIndex + 1, capture.nextFloorText);
    }
  } catch (error) {
    console.warn('[小手机] V0.2 消息捕获失败：', error);
  }
}

let v02Unsubscribers: Array<() => void> = [];

/**
 * 安装 V0.2 消息捕获（事件订阅 + CHAT_CHANGED 回扫）。幂等。
 * 注意：必须在旧管线 setupMessageCapture 之后安装（切聊天时旧管线先同步状态）。
 */
export function setupMessageCaptureV02(): () => void {
  teardownMessageCaptureV02();
  const offs: Array<() => void> = [];
  const subscribe = (eventName: string, handler: (...args: unknown[]) => void): void => {
    try {
      offs.push(onTavernEvent(eventName, (...args: unknown[]) => {
        try {
          handler(...args);
        } catch (error) {
          console.warn(`[小手机] 处理 ${eventName}（V0.2）失败：`, error);
        }
      }));
    } catch (error) {
      console.warn(`[小手机] 无法订阅酒馆事件 ${eventName}（V0.2）：`, error);
    }
  };

  // MESSAGE_DELETED 通常只给新长度。按存活的楼层对象定位中间删除，批量截断也适用。
  let previous = readChat().slice();
  let owner = readChatId();
  const snapshot = () => { previous = readChat().slice(); owner = readChatId(); };
  for (const event of ['CHAT_CHANGED','MESSAGE_RECEIVED','MESSAGE_SENT','GENERATION_ENDED','MESSAGE_UPDATED']) subscribe(event, snapshot);
  subscribe('MESSAGE_DELETED', () => {
    const chat = readChat();
    const state = phoneStore.state;
    if (!state || !owner || owner !== readChatId() || previous.length <= chat.length) { snapshot(); return; }
    const live = new Set(chat);
    const deleted = new Set<number>();
    previous.forEach((row,i) => { if (!live.has(row)) deleted.add(i+1); });
    if (deleted.size !== previous.length - chat.length) {
      deleted.clear();
      for (let i = chat.length+1; i <= previous.length; i++) deleted.add(i);
    }
    const move = (n:number) => deleted.has(n) ? undefined : n - [...deleted].filter(d => d < n).length;
    const first = Math.min(...deleted);
    const end = previous.length;
    snapshot();
    const messages = readMessagesModule(state);
    if (messages && Array.isArray(messages.records)) {
      messages.records = messages.records.filter(row => {
        if (!isRecord(row) || (row.sourceChatId && row.sourceChatId !== owner)) return true;
        const n = row.sourceFloor ?? row.floor;
        if (typeof n !== 'number') return true;
        const next = move(n);
        if (next === undefined) return false;
        if (typeof row.sourceFloor === 'number') row.sourceFloor = next;
        row.floor = next;
        return true;
      });
    }
    reconcileSentFloors(owner, phoneStore.character?.avatar ?? '', move);
    pruneDeletedBubbles(owner, deleted);
    for (let floor = end; floor >= first; floor--) ingestPhoneAppContentFromText('', { floor });
    for (let floor = first; floor <= chat.length; floor++) {
      const row = chat[floor-1];
      if (isAssistantMessage(row)) ingestPhoneAppContentFromText(row.mes, { floor });
    }
    scheduleSave();
    void requestContextInject();
  });

  for (const eventName of ['MESSAGE_RECEIVED', 'GENERATION_ENDED', 'CHARACTER_MESSAGE_RENDERED']) {
    subscribe(eventName, (...args: unknown[]) => captureFromEventArgsV02(args));
  }
  // 用户楼层真的发出去了（MESSAGE_SENT 传 0 基用户楼层下标）：
  // 手机自己保存一份用户预发送消息副本（不写总账、不读 user 楼层）。
  subscribe('MESSAGE_SENT', (...args: unknown[]) => {
    const index = typeof args[0] === 'number' && Number.isFinite(args[0]) ? Math.floor(args[0]) : undefined;
    const saved = markExpandedBubblesSent(index);
    if (saved > 0) {
      // 用户消息带时间进注入内容的「可引用编号 / 最后消息时间」→ 立刻刷新一次注入。
      void requestContextInject();
    }
  });
  subscribe('CHAT_CHANGED', () => {
    void rescanPhoneMessagesV02(30);
  });

  v02Unsubscribers = offs;
  return teardownMessageCaptureV02;
}

/** 取消 V0.2 消息捕获（幂等）。 */
export function teardownMessageCaptureV02(): void {
  for (const off of v02Unsubscribers.splice(0)) {
    try {
      off();
    } catch {
      // ignore
    }
  }
}
