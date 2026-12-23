/**
 * 小手机 2 · 消息模块服务（业务编排 + 酒馆事件接线）
 *
 * 职责：
 * 1. 持久数据：`phoneStore.state.modules.messages = { records: StoredMessage[] }`
 *    - 只收录 AI 楼层按新格式写出的手机消息；按 18 位编号去重、按 id 稳定排序。
 *    - 用户楼层（包括“我发出的手机消息”展开文本）永远不进总账。
 * 2. 捕获：`captureAssistantMessageText()` 由入口在 AI 消息完成/渲染事件里调用；
 *    启动/切换聊天时可回扫最近 N 条非 user 消息恢复。
 * 3. 预发送：手机发送按钮 -> outbox（仅内存）+ 酒馆输入栏填 18 位编号；
 *    用户点酒馆发送 / 按回车时（capture 阶段）把编号展开成可读文本。
 *    临时队列与本地气泡都不写入 phoneStore / 角色卡。
 * 4. 只读选择器：会话列表、会话消息、引用目标、本地气泡。
 *
 * 本文件不修改聊天消息内容，也不读写旧消息格式。
 */
import { reactive } from 'vue';
import { phoneStore, scheduleSave } from '../../app/store';
import type { ConversationKind } from '../../shared/types';
import { getContext, onTavernEvent, type TavernUnsubscribe } from '../../platform/tavern';
import {
  encodeMessageId,
  deriveMessageIds,
  parsePhoneMessages,
  type ParsedPhoneMessage,
} from './core';

// ============================================================================
// 持久数据 schema
// ============================================================================

/** 一条已入库的手机消息。字段来自 parsePhoneMessages 的解析结果。 */
export interface StoredMessage {
  /** 18 位消息编号（全大写），同时是唯一键。 */
  id: string;
  kind: ConversationKind;
  /** 私聊=对方网名；群聊=群名。 */
  conversationName: string;
  /** 发言人网名；私聊固定为对方网名。 */
  sender: string;
  /** 原始正文（保留 @编号 / @网名 token）。 */
  text: string;
  quotedId: string | null;
  quotedIds: string[];
  quotedSender: string | null;
  mentions: string[];
  mentionedNames: string[];
  /** 'YYYY-MM-DD HH:mm:ss'（编号里的时间）。 */
  dateTime: string;
  /** 'HH:mm'，秒非 0 时 'HH:mm:ss'。 */
  time: string;
  floor: number;
  roleCode: number;
}

/** `state.modules.messages` 的形状。 */
export interface MessagesModuleState {
  records: StoredMessage[];
}

export interface CaptureResult {
  /** 本次文本里解析出的有效消息数。 */
  parsed: number;
  /** 新增的条数。 */
  added: number;
  /** 按 id 更新（含补全引用主人）的条数。 */
  updated: number;
}

export interface RescanResult extends CaptureResult {
  /** 实际检查的 assistant 消息数。 */
  scanned: number;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function compareById(left: StoredMessage, right: StoredMessage): number {
  if (left.id < right.id) return -1;
  if (left.id > right.id) return 1;
  return 0;
}

/** 把任意来源（缺少些可选字段）的持久记录规范成 StoredMessage；结构不对返回 null。 */
function normalizeStoredMessage(value: unknown): StoredMessage | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string' || value.id === '') return null;
  if (value.kind !== 'private' && value.kind !== 'group') return null;
  if (typeof value.conversationName !== 'string' || typeof value.sender !== 'string') return null;
  if (typeof value.text !== 'string') return null;
  if (typeof value.dateTime !== 'string' || typeof value.time !== 'string') return null;
  if (typeof value.floor !== 'number' || !Number.isFinite(value.floor)) return null;
  if (typeof value.roleCode !== 'number' || !Number.isFinite(value.roleCode)) return null;
  return {
    id: value.id,
    kind: value.kind,
    conversationName: value.conversationName,
    sender: value.sender,
    text: value.text,
    quotedId: typeof value.quotedId === 'string' ? value.quotedId : null,
    quotedIds: stringArray(value.quotedIds),
    quotedSender: typeof value.quotedSender === 'string' ? value.quotedSender : null,
    mentions: stringArray(value.mentions),
    mentionedNames: stringArray(value.mentionedNames),
    dateTime: value.dateTime,
    time: value.time,
    floor: value.floor,
    roleCode: value.roleCode,
  };
}

function toStoredMessage(parsed: ParsedPhoneMessage): StoredMessage {
  return {
    id: parsed.id,
    kind: parsed.kind,
    conversationName: parsed.conversationName,
    sender: parsed.sender,
    text: parsed.text,
    quotedId: parsed.quotedId,
    quotedIds: [...parsed.quotedIds],
    quotedSender: parsed.quotedSender,
    mentions: [...parsed.mentions],
    mentionedNames: [...parsed.mentionedNames],
    dateTime: parsed.dateTime,
    time: parsed.time,
    floor: parsed.floor,
    roleCode: parsed.roleCode,
  };
}

function sameStringArray(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function sameStoredMessage(left: StoredMessage, right: StoredMessage): boolean {
  return (
    left.id === right.id &&
    left.kind === right.kind &&
    left.conversationName === right.conversationName &&
    left.sender === right.sender &&
    left.text === right.text &&
    left.quotedId === right.quotedId &&
    left.quotedSender === right.quotedSender &&
    left.dateTime === right.dateTime &&
    left.time === right.time &&
    left.floor === right.floor &&
    left.roleCode === right.roleCode &&
    sameStringArray(left.quotedIds, right.quotedIds) &&
    sameStringArray(left.mentions, right.mentions) &&
    sameStringArray(left.mentionedNames, right.mentionedNames)
  );
}

/** 只读取当前角色卡的 records 原始数组（不创建、不写入）。 */
function readRawRecords(): unknown[] {
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return [];
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) return [];
  return messages.records;
}

/** 确保 `state.modules.messages` 存在且形状正确；必要时在内存里初始化空数组。 */
function ensureMessagesState(): MessagesModuleState | null {
  const state = phoneStore.state;
  if (!state) return null;
  if (!isRecord(state.modules)) state.modules = {};
  const modules = state.modules as Record<string, unknown>;
  const current = modules.messages;
  if (isRecord(current) && Array.isArray(current.records)) {
    return current as unknown as MessagesModuleState;
  }
  const created: MessagesModuleState = { records: [] };
  modules.messages = created;
  return created;
}

// ============================================================================
// 只读选择器（UI 直接用，不改状态）
// ============================================================================

/** 返回去重、按 id 升序排列的已入库消息（归一化副本）。 */
export function getMessageRecords(): StoredMessage[] {
  const raw = readRawRecords();
  if (raw.length === 0) return [];
  const byId = new Map<string, StoredMessage>();
  for (const item of raw) {
    const record = normalizeStoredMessage(item);
    if (record !== null) byId.set(record.id, record);
  }
  return [...byId.values()].sort(compareById);
}

/** 找一条已入库消息（用于引用条）。跨会话按编号查找。 */
export function findMessageRecord(id: string): StoredMessage | undefined {
  return getMessageRecords().find(record => record.id === id);
}

/** 当前会话的已入库消息（保持 records 的 id 顺序）。 */
export function getConversationRecords(kind: ConversationKind, conversationName: string): StoredMessage[] {
  return getMessageRecords().filter(
    record => record.kind === kind && record.conversationName === conversationName,
  );
}

export function conversationKey(kind: ConversationKind, name: string): string {
  return `${kind}:${name}`;
}

/** 聊天列表里的一项：由 profile.contacts / profile.groups 生成。 */
export interface ConversationSummary {
  key: string;
  kind: ConversationKind;
  /** 用于匹配 records.conversationName：私聊=contact.nickname（为空时回退 name）；群聊=group.name。 */
  name: string;
  /** 展示名。 */
  title: string;
  avatar: string;
  latest: StoredMessage | null;
  messageCount: number;
}

export interface ConversationLists {
  private: ConversationSummary[];
  group: ConversationSummary[];
}

/** 从当前角色卡的联系人 / 群聊生成会话列表，并附上最近一条消息。 */
export function listConversations(): ConversationLists {
  const profile = phoneStore.state?.profile;
  const records = getMessageRecords();

  const latestByKey = new Map<string, StoredMessage>();
  const countByKey = new Map<string, number>();
  for (const record of records) {
    const key = conversationKey(record.kind, record.conversationName);
    latestByKey.set(key, record);
    countByKey.set(key, (countByKey.get(key) ?? 0) + 1);
  }

  const privates: ConversationSummary[] = [];
  for (const contact of profile?.contacts ?? []) {
    if (!contact || typeof contact !== 'object') continue;
    const name = typeof contact.nickname === 'string' && contact.nickname !== ''
      ? contact.nickname
      : (typeof contact.name === 'string' ? contact.name : '');
    const key = conversationKey('private', name);
    privates.push({
      key,
      kind: 'private',
      name,
      title: (typeof contact.nickname === 'string' && contact.nickname) || contact.name || '未命名联系人',
      avatar: typeof contact.avatar === 'string' ? contact.avatar : '',
      latest: latestByKey.get(key) ?? null,
      messageCount: countByKey.get(key) ?? 0,
    });
  }

  const groups: ConversationSummary[] = [];
  for (const group of profile?.groups ?? []) {
    if (!group || typeof group !== 'object') continue;
    const name = typeof group.name === 'string' ? group.name : '';
    const key = conversationKey('group', name);
    groups.push({
      key,
      kind: 'group',
      name,
      title: name || '未命名群聊',
      avatar: typeof group.avatar === 'string' ? group.avatar : '',
      latest: latestByKey.get(key) ?? null,
      messageCount: countByKey.get(key) ?? 0,
    });
  }

  return { private: privates, group: groups };
}

// ============================================================================
// AI 楼层捕获
// ============================================================================

function emptyCapture(): CaptureResult {
  return { parsed: 0, added: 0, updated: 0 };
}

/** 发言人网名 -> 角色编码。联系人用自己的 roleCode；其余名字用稳定的哈希码（10–FF）。 */
function roleCodeForSender(sender: string, _kind: ConversationKind, _conversationName: string): number {
  const contacts = phoneStore.state?.profile?.contacts ?? [];
  for (const contact of contacts) {
    if (!contact || typeof contact !== 'object') continue;
    const names = [contact.nickname, contact.name].filter(
      (value): value is string => typeof value === 'string' && value.trim() !== '',
    );
    if (names.includes(sender)) {
      const code = Number(contact.roleCode);
      if (Number.isInteger(code) && code >= 0 && code <= 0xff) return code;
    }
  }
  // 非内置联系人（路人、群里的其他人）：稳定哈希到 0x10–0xFF，保证同一网名长期同码。
  let hash = 0x811c9dc5;
  for (const char of sender) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return 0x10 + (hash % 0xf0);
}

export interface CaptureTextOptions {
  /** 这段文本所在的酒馆楼层（1 开始）；缺省按聊天长度 + 1。 */
  floor?: number;
  /** 消息所属日期（'YYYY-MM-DD' 或 Date）；缺省用今天。 */
  date?: string | Date;
}

/**
 * 解析一段 AI 消息文本，把其中新格式的手机消息合入 `state.modules.messages`。
 * - 只应由入口在 assistant 消息生成完/收到时调用；user 楼层不要调用。
 * - AI 只写 `HH:mm`，不写编号：这里先用 deriveMessageIds 按「楼层 + 日期 + 角色码」补编号，
 *   再交给解析器；已经带 18 位编号的行原样保留。
 * - 按 id 去重：重复捕获只更新同一条；按 id 稳定排序。
 * - 只有内容有变化才 scheduleSave。
 */
export function captureAssistantMessageText(text: string, options: CaptureTextOptions = {}): CaptureResult {
  if (typeof text !== 'string' || text.trim() === '') return emptyCapture();
  if (!phoneStore.state) return emptyCapture();

  // 先基于现有有效记录建索引，供 @编号 解析 quotedSender；此时还不写状态。
  const byId = new Map<string, StoredMessage>();
  for (const item of readRawRecords()) {
    const record = normalizeStoredMessage(item);
    if (record !== null) byId.set(record.id, record);
  }

  const floor = Number.isInteger(options.floor)
    ? Math.min(Math.max(Number(options.floor), 1), 0xffff)
    : Math.min(readChat().length + 1, 0xffff);
  const date = options.date ?? new Date();
  const derived = deriveMessageIds(text, { floor, date, roleCodeForSender });

  const parsed = parsePhoneMessages(derived.text, {
    resolveSender: id => byId.get(id)?.sender ?? null,
  });
  if (parsed.length === 0) return emptyCapture();

  const messagesState = ensureMessagesState();
  if (!messagesState) return emptyCapture();

  let added = 0;
  let updated = 0;

  for (const item of parsed) {
    const incoming = toStoredMessage(item);
    const existing = byId.get(incoming.id);
    if (existing === undefined) {
      byId.set(incoming.id, incoming);
      added += 1;
      continue;
    }
    const merged: StoredMessage = {
      ...existing,
      ...incoming,
      quotedIds: [...incoming.quotedIds],
      mentions: [...incoming.mentions],
      mentionedNames: [...incoming.mentionedNames],
      // 同样的 id 再次捕获时：新的解析结果优先；本次没能确定的引用主人保留旧值。
      quotedSender: incoming.quotedId !== null
        ? (incoming.quotedSender ?? existing.quotedSender)
        : null,
    };
    if (!sameStoredMessage(existing, merged)) {
      byId.set(incoming.id, merged);
      updated += 1;
    }
  }

  // 被引用的原消息如果后到，把已有消息里缺失的 quotedSender 补全（只补 null）。
  for (const [id, record] of byId) {
    if (record.quotedId === null || record.quotedSender !== null) continue;
    const target = byId.get(record.quotedId);
    if (target !== undefined && target.sender !== '') {
      byId.set(id, { ...record, quotedSender: target.sender });
      updated += 1;
    }
  }

  if (added === 0 && updated === 0) {
    return { parsed: parsed.length, added: 0, updated: 0 };
  }

  messagesState.records = [...byId.values()].sort(compareById);
  scheduleSave();
  return { parsed: parsed.length, added, updated };
}

interface ChatMessageLike {
  mes: string;
  is_user?: unknown;
  is_system?: unknown;
  send_date?: unknown;
}

/** 是否是可以解析的 AI 楼层：非 user、非 system、有正文。 */
function isAssistantChatMessage(value: unknown): value is ChatMessageLike {
  if (!isRecord(value)) return false;
  if (value.is_user === true || value.is_system === true) return false;
  return typeof value.mes === 'string' && value.mes.trim() !== '';
}

function readChat(): unknown[] {
  try {
    const context = getContext();
    return Array.isArray(context.chat) ? context.chat : [];
  } catch {
    return [];
  }
}

/** 启动 / 切换聊天后回扫最近 N 条非 user 消息进行恢复（只解析新格式，普通正文自然忽略）。 */
export const RESCAN_LIMIT = 30;

export function rescanRecentAssistantMessages(maxMessages: number = RESCAN_LIMIT): RescanResult {
  const result: RescanResult = { scanned: 0, parsed: 0, added: 0, updated: 0 };
  if (!phoneStore.state) return result;
  const chat = readChat();
  if (chat.length === 0) return result;

  const limit = Number.isFinite(maxMessages) && maxMessages > 0 ? Math.floor(maxMessages) : RESCAN_LIMIT;
  const picked: ChatMessageLike[] = [];
  const pickedIndexes: number[] = [];
  for (let index = chat.length - 1; index >= 0 && picked.length < limit; index -= 1) {
    const message = chat[index];
    if (isAssistantChatMessage(message)) {
      picked.push(message);
      pickedIndexes.push(index);
    }
  }
  picked.reverse();
  pickedIndexes.reverse();

  for (let position = 0; position < picked.length; position += 1) {
    const message = picked[position]!;
    result.scanned += 1;
    const captured = captureAssistantMessageText(message.mes, {
      floor: pickedIndexes[position]! + 1,
      date: chatMessageDate(message),
    });
    result.parsed += captured.parsed;
    result.added += captured.added;
    result.updated += captured.updated;
  }
  return result;
}

/**
 * 从酒馆事件参数里找 assistant 消息文本并捕获。
 * - MESSAGE_RECEIVED / CHARACTER_MESSAGE_RENDERED：参数是 (messageId, type)。
 * - GENERATION_ENDED：参数是 chat.length（新长度，不是下标）——越界时回退到最后一条 assistant 消息。
 * - 也兼容直接传入 message 对象。
 */
function captureFromEventArgs(args: unknown[]): CaptureResult | null {
  for (const arg of args) {
    if (isAssistantChatMessage(arg)) return captureAssistantMessageText(arg.mes);
  }

  const chat = readChat();

  for (const arg of args) {
    let index: number | null = null;
    if (typeof arg === 'number' && Number.isInteger(arg)) index = arg;
    else if (typeof arg === 'string' && /^\d+$/.test(arg.trim())) index = Number(arg.trim());
    if (index === null || index < 0 || index >= chat.length) continue;
    const message = chat[index];
    if (isAssistantChatMessage(message)) {
      return captureAssistantMessageText(message.mes, {
        floor: index + 1,
        date: chatMessageDate(message),
      });
    }
  }

  // 没有可用的下标参数：回退到最后一条 assistant 消息（GENERATION_ENDED 等）。
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const candidate = chat[index];
    if (isAssistantChatMessage(candidate)) {
      return captureAssistantMessageText(candidate.mes, {
        floor: index + 1,
        date: chatMessageDate(candidate),
      });
    }
  }
  return null;
}

/** 酒馆楼层的发送日期（send_date 是 ISO 字符串）；解析失败就用今天。 */
function chatMessageDate(message: ChatMessageLike | unknown): string | Date {
  const raw = isRecord(message) ? message.send_date : undefined;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

/** 捕获时订阅的酒馆事件（MESSAGE_RECEIVED 与 CHARACTER_MESSAGE_RENDERED 参数一致，按 id 去重）。 */
const CAPTURE_EVENT_NAMES = [
  'MESSAGE_RECEIVED',
  'GENERATION_ENDED',
  'CHARACTER_MESSAGE_RENDERED',
] as const;

let captureUnsubscribers: TavernUnsubscribe[] = [];

/**
 * 订阅酒馆消息事件 + CHAT_CHANGED 回扫。返回幂等的取消函数。
 * 必须在 store 初始化之后调用（这样 CHAT_CHANGED 监听排在 store 的监听之后，
 * 切换聊天时先由 store 加载新状态，再回扫新聊天的 assistant 消息）。
 */
export function setupMessageCapture(): () => void {
  teardownMessageCapture();
  const unsubscribers: TavernUnsubscribe[] = [];

  for (const eventName of CAPTURE_EVENT_NAMES) {
    try {
      unsubscribers.push(
        onTavernEvent(eventName, (...args: unknown[]) => {
          try {
            captureFromEventArgs(args);
          } catch (error) {
            console.warn(`[小手机] 处理 ${eventName} 事件失败：`, error);
          }
        }),
      );
    } catch (error) {
      console.warn(`[小手机] 无法订阅酒馆事件 ${eventName}：`, error);
    }
  }

  try {
    unsubscribers.push(
      onTavernEvent('CHAT_CHANGED', () => {
        try {
          rescanRecentAssistantMessages();
        } catch (error) {
          console.warn('[小手机] 切换聊天后回扫消息失败：', error);
        }
      }),
    );
  } catch (error) {
    console.warn('[小手机] 无法订阅酒馆事件 CHAT_CHANGED：', error);
  }

  captureUnsubscribers = unsubscribers;
  return teardownMessageCapture;
}

/** 取消消息捕获与 CHAT_CHANGED 回扫（幂等）。 */
export function teardownMessageCapture(): void {
  for (const off of captureUnsubscribers.splice(0)) {
    try {
      off();
    } catch (error) {
      console.warn('[小手机] 取消消息事件订阅失败：', error);
    }
  }
}

// ============================================================================
// 预发送（短编号）与本地未保存气泡
// ============================================================================

/** 临时预发送队列的一条记录（只在本次页面内存里，不持久化）。 */
export interface OutboxEntry {
  id: string;
  kind: ConversationKind;
  conversationName: string;
  text: string;
  createdAt: number;
}

/** 手机上立即显示的本地气泡（仅内存，不写 phoneStore / 角色卡）。 */
export interface LocalOutgoingBubble {
  id: string;
  kind: ConversationKind;
  conversationName: string;
  text: string;
  createdAt: number;
  status: 'pending' | 'expanded';
}

/** 内存 outbox：18 位编号 -> 预发送内容。 */
const outbox = new Map<string, OutboxEntry>();

/** 本地气泡列表（reactive，仅本次页面生命周期）。 */
export const localOutgoingBubbles = reactive<LocalOutgoingBubble[]>([]);

/** 当前会话的本地未保存气泡。 */
export function getLocalOutgoingBubbles(
  kind: ConversationKind,
  conversationName: string,
): LocalOutgoingBubble[] {
  return localOutgoingBubbles.filter(
    bubble => bubble.kind === kind && bubble.conversationName === conversationName,
  );
}

/** 清空界面上的本地气泡（outbox 保留，直到页面 reload 或被使用）。 */
export function resetLocalBubbles(): void {
  localOutgoingBubbles.splice(0, localOutgoingBubbles.length);
}

/** 清空全部临时状态（测试 / 极端情况下用）。 */
export function resetTransientMessages(): void {
  outbox.clear();
  resetLocalBubbles();
}

/** 只供测试/排查：某个编号是否仍在 outbox 中。 */
export function hasOutboxEntry(id: string): boolean {
  return outbox.has(id);
}

/** 只供测试/排查：当前 outbox 条数。 */
export function getOutboxSize(): number {
  return outbox.size;
}

function errorText(error: unknown): string {
  return error instanceof Error && error.message ? error.message : String(error ?? '未知错误');
}

/**
 * 生成“我”发出的手机消息编号：角色码固定 00，楼层 = 当前聊天楼层数 + 1。
 * 时间取本机当前墙上时间（与对应酒馆用户楼层的发送时刻接近）。
 *
 * 同一秒、同一楼层、同一角色码会产生相同编号；如果该编号还在内存 outbox / 本地气泡里，
 * 就把时间顺延 1 秒直到不冲突（不改变楼层与角色码），避免后发的一条覆盖前一条。
 */
export function createOutgoingMessageId(now: Date = new Date()): string {
  let chatLength = 0;
  try {
    const context = getContext();
    chatLength = Array.isArray(context.chat) ? context.chat.length : 0;
  } catch {
    chatLength = 0;
  }
  const maxFloor = 0xffff;
  const floor = Math.min(Math.max(Math.floor(chatLength) + 1, 1), maxFloor);

  let candidateTime = now.getTime();
  let id = encodeMessageId({ dateTime: new Date(candidateTime), floor, roleCode: 0 });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const inUse = outbox.has(id) || localOutgoingBubbles.some(bubble => bubble.id === id);
    if (!inUse) break;
    candidateTime += 1000;
    id = encodeMessageId({ dateTime: new Date(candidateTime), floor, roleCode: 0 });
  }
  return id;
}

/**
 * 把 outbox 条目展开成给 AI 看的可读“我发出的手机消息”文本。
 * - 私聊：`【我发出的手机消息】\n私聊：奈奈\n{text}`
 * - 群聊：`【我发出的手机消息】\n群聊：高二(3)班\n我在群里说：{text}`
 */
export function formatOutgoingMessage(
  entry: Pick<OutboxEntry, 'kind' | 'conversationName' | 'text'>,
): string {
  const header = '【我发出的手机消息】';
  if (entry.kind === 'group') {
    return `${header}\n群聊：${entry.conversationName}\n我在群里说：${entry.text}`;
  }
  return `${header}\n私聊：${entry.conversationName}\n${entry.text}`;
}

/** 用原生 setter 写值并派发 input/change，让酒馆的输入状态同步（不清空、不提交）。 */
function setTextareaValue(textarea: HTMLTextAreaElement, value: string): void {
  let applied = false;
  try {
    const descriptor = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value');
    if (descriptor && typeof descriptor.set === 'function') {
      descriptor.set.call(textarea, value);
      applied = true;
    }
  } catch {
    applied = false;
  }
  if (!applied) textarea.value = value;

  let inputEvent: Event;
  try {
    inputEvent = new InputEvent('input', { bubbles: true, inputType: 'insertText', data: value });
  } catch {
    inputEvent = new Event('input', { bubbles: true });
  }
  textarea.dispatchEvent(inputEvent);
  textarea.dispatchEvent(new Event('change', { bubbles: true }));
}

export interface SendPhoneMessageResult {
  ok: boolean;
  id?: string;
  error?: string;
}

/**
 * 手机里点「发送」：
 * 1. 生成 18 位编号（角色码 00=我，楼层=chat.length+1）；
 * 2. 写入内存 outbox，并把 `#send_textarea` 的值换成该编号（派发 input/change）；
 * 3. 清空由调用方负责；本地气泡立即加入本次会话的临时列表。
 *
 * 不写 phoneStore、不写角色卡、不碰聊天记录。
 */
export function sendPhoneMessage(
  kind: ConversationKind,
  conversationName: string,
  rawText: string,
): SendPhoneMessageResult {
  const text = typeof rawText === 'string' ? rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim() : '';
  if (text === '') return { ok: false, error: '请输入消息内容。' };
  if (typeof conversationName !== 'string' || conversationName.trim() === '') {
    return { ok: false, error: '当前会话无效，请返回聊天列表重新进入。' };
  }
  if (typeof document === 'undefined') {
    return { ok: false, error: '当前环境无法访问酒馆输入栏。' };
  }
  const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea');
  if (!textarea) {
    return { ok: false, error: '找不到酒馆输入栏（#send_textarea），请确认已在酒馆聊天界面后重试。' };
  }

  let id: string;
  try {
    id = createOutgoingMessageId(new Date());
  } catch (error) {
    return { ok: false, error: `生成消息编号失败：${errorText(error)}` };
  }

  // 同一个 18 位编号在一秒内、同一楼层、同一角色码时理论上可能重复（连续快速发送）。
  // Map 会覆盖旧条目，界面上以最后一次为准；这里仍然保留旧条目对应的本地气泡。
  const createdAt = Date.now();
  outbox.set(id, { id, kind, conversationName, text, createdAt });

  // outbox 只用于临时预发送，做一个温和的上限，避免页面长时间不刷新时无限增长。
  const OUTBOX_LIMIT = 100;
  while (outbox.size > OUTBOX_LIMIT) {
    const oldest = outbox.keys().next().value as string | undefined;
    if (oldest === undefined) break;
    outbox.delete(oldest);
  }

  try {
    setTextareaValue(textarea, id);
  } catch (error) {
    outbox.delete(id);
    return { ok: false, error: `无法写入酒馆输入栏：${errorText(error)}` };
  }

  localOutgoingBubbles.push({
    id,
    kind,
    conversationName,
    text,
    createdAt,
    status: 'pending',
  });

  return { ok: true, id };
}

/**
 * 如果酒馆输入栏当前是 outbox 里的 18 位编号，就就地替换成可读的完整文本。
 * 返回是否发生了替换；不在 outbox 时完全不动输入栏（返回 false）。
 *
 * 只替换文本并派发 input/change，不阻止酒馆后续的发送。
 */
export function expandOutboxTextareaIfNeeded(
  textarea: HTMLTextAreaElement | null | undefined,
): boolean {
  if (!textarea || typeof textarea.value !== 'string') return false;
  const raw = textarea.value;
  const code = raw.trim();
  if (code === '') return false;
  const entry = outbox.get(code);
  if (entry === undefined) return false;

  const expanded = formatOutgoingMessage(entry);
  setTextareaValue(textarea, expanded);
  outbox.delete(code);

  const bubble = localOutgoingBubbles.find(item => item.id === code);
  if (bubble) bubble.status = 'expanded';
  return true;
}

// ---- DOM 捕获阶段的预发送还原 ----

function closestToSelector(target: EventTarget | null, selector: string): Element | null {
  if (target === null || typeof target !== 'object') return null;
  const element = target as Element;
  if (typeof element.closest !== 'function') return null;
  try {
    return element.closest(selector);
  } catch {
    return null;
  }
}

function onDocumentClickCapture(event: MouseEvent): void {
  const button = closestToSelector(event.target, '#send_but');
  if (button === null || typeof document === 'undefined') return;
  // 注意：按钮在酒馆主文档里，不在 shadow 内；这里用 document 查输入栏。
  const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea');
  try {
    expandOutboxTextareaIfNeeded(textarea);
  } catch (error) {
    console.warn('[小手机] 展开预发送消息失败（click）：', error);
  }
}

function onDocumentKeydownCapture(event: KeyboardEvent): void {
  // 与酒馆 Enter 发送条件对齐：不带 Shift/Ctrl/Alt 的 Enter；输入法组合中不处理。
  // （酒馆的 processHotkeys 也不排除 Meta，所以这里同样不排除。）
  if (event.key !== 'Enter' || event.isComposing || event.shiftKey || event.ctrlKey || event.altKey) {
    return;
  }
  const target = event.target;
  if (target === null || typeof target !== 'object') return;
  const element = target as HTMLTextAreaElement;
  if (element.id !== 'send_textarea' || typeof element.value !== 'string') return;
  try {
    expandOutboxTextareaIfNeeded(element);
  } catch (error) {
    console.warn('[小手机] 展开预发送消息失败（Enter）：', error);
  }
}

function onDocumentSubmitCapture(event: SubmitEvent): void {
  const form = event.target as HTMLElement | null;
  if (!form || typeof form.querySelector !== 'function') return;
  const textarea = form.querySelector<HTMLTextAreaElement>('#send_textarea');
  if (!textarea) return;
  try {
    expandOutboxTextareaIfNeeded(textarea);
  } catch (error) {
    console.warn('[小手机] 展开预发送消息失败（submit）：', error);
  }
}

let preSendDispose: (() => void) | null = null;

/**
 * 在 document 的 capture 阶段拦截酒馆发送动作：
 * - `#send_but` 的 click（capture=true）；
 * - `#send_textarea` 上会触发发送的 Enter（capture=true）；
 * - 包含输入栏的 form submit（兜底）。
 * 只做“替换文本 + 派发 input/change”，从不 preventDefault / stopPropagation，不阻止发送。
 * 返回幂等的清理函数。
 */
export function setupPreSendRestore(): () => void {
  teardownPreSendRestore();
  if (typeof document === 'undefined') return () => {};

  document.addEventListener('click', onDocumentClickCapture, true);
  document.addEventListener('keydown', onDocumentKeydownCapture, true);
  document.addEventListener('submit', onDocumentSubmitCapture, true);

  preSendDispose = () => {
    document.removeEventListener('click', onDocumentClickCapture, true);
    document.removeEventListener('keydown', onDocumentKeydownCapture, true);
    document.removeEventListener('submit', onDocumentSubmitCapture, true);
    preSendDispose = null;
  };
  return preSendDispose;
}

/** 移除预发送还原监听（幂等）。 */
export function teardownPreSendRestore(): void {
  const dispose = preSendDispose;
  preSendDispose = null;
  if (dispose) dispose();
}
