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
import { readHistoryReadCount } from '../../app/display-settings';
import type { ConversationKind } from '../../shared/types';
import type { CardState } from '../../core/card-state';
import { getContext, onTavernEvent, type TavernUnsubscribe } from '../../platform/tavern';
import {
  encodeMessageId,
  deriveMessageIds,
  isSafeAudioUrl,
  isValidMessageId,
  parsePhoneMessages,
  resolveMessageMeta,
  type ParsedPhoneMessage,
  type PhoneMedia,
  type PhoneMessageType,
} from './core';
import {
  decodeMessageId20,
  encodeMessageId20,
  isValidMessageId20,
} from './core/phone-protocol';
import { getSentUserMessagesForChat, saveSentUserMessage } from './outgoing-store';
import { contactSeqByName, upsertChatEntry } from './core/chat-registry';
import {
  findConflicts,
  planConflictResolution,
  summarizeConflicts,
  type ConflictGroup,
  type ConflictSummary,
} from './core/conflicts';

/** 任意一代消息编号是否有效（旧 18 位 = 历史数据；新 20 位 = V0.2 协议）。 */
export function isValidAnyMessageId(id: unknown): id is string {
  if (typeof id !== 'string') return false;
  return isValidMessageId(id) || isValidMessageId20(id);
}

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
  /**
   * 消息类型：'text' 普通文本 / 'voice' 语音 / 'image' 图片。
   * 0.1.1 之前的旧记录没有这两个字段；读取时按正文标记推断，普通文本视为 'text'。
   */
  messageType: PhoneMessageType;
  /** 语音（时长/可选音频地址）或图片（可选 URL）；普通文本为 null。 */
  media: PhoneMedia | null;
  /** 用户在本机编辑过这条消息的时间（毫秒时间戳）；没编辑过则没有。本地编辑不改酒馆正文。 */
  editedAt?: number;
  /** 第一次被本机编辑前的原始正文；重新捕获同一 AI 楼层时用于判断是否保留本机编辑。 */
  originalText?: string;
  /** 新消息到达时用户没在对应聊天页里看它 → 未读（打开该聊天后清除）。 */
  unread?: boolean;
  /**
   * 这条手机消息是从哪个酒馆聊天、哪一层助手楼层的正文里解析出来的。
   * 用于「重新生成/编辑 AI 回复」时，把同一楼层旧版本解析出的手机消息替换掉，
   * 避免旧版本残留在总账里。0.1.1 之前的记录没有这两个字段。
   */
  sourceChatId?: string;
  sourceFloor?: number;
  /** V0.2：20 位编号消息的聊天编号（4 位 hex）。旧 18 位记录没有。 */
  chatCode?: string;
  /** V0.2：发送者序号（2 位 hex；00=我）。旧 18 位记录没有。 */
  seq?: string;
  /** V0.2：主视角序号（2 位 hex）。 */
  perspective?: string;
  /** V0.2：true = 20 位新协议记录。 */
  v20?: true;
  /** V0.2：编号是从正文行首读回的（写回后固定）。 */
  fixedFromText?: boolean;
  /**
   * V0.2 §6：这条消息是手机内部生成、直接追加到最后一楼正文的 `<phone_message>` 块里的。
   * 正文卡片的「尾部追加」徽标 / 默认折叠靠它识别（格式本身不再有尾包装）。
   */
  tailAppended?: boolean;
}

/** `state.modules.messages` 的形状。 */
export interface MessagesModuleState {
  records: StoredMessage[];
  /**
   * 用户在消息管理里主动删除的消息编号（墓碑）。刷新/回扫/重新捕获同一 AI 楼层时，
   * 这些编号会被跳过，不会“复活”。只存编号，通常很少。
   */
  ignoredIds?: string[];
  /**
   * 最近一次删除的批次（「撤销删除」用，相当于一次性回收站）：
   * - 只保留一份，下一次删除会整体替换；超过 {@link UNDO_WINDOW_MS} 视为过期；
   * - 超过 {@link MAX_UNDO_RECORDS} 条的大批量删除不保存（避免角色卡体积失控）；
   * - 结构不对/过期时按“没有可撤销的删除”处理，不影响消息本身。
   */
  lastDeleted?: DeletedBatch;
}

/** 「撤销删除」保存的最近一次删除批次。 */
export interface DeletedBatch {
  /** 删除发生的时间（毫秒时间戳），用于判断是否过期。 */
  at: number;
  /** 被删除记录的深拷贝（原样恢复，含未读/编辑标记/来源）。 */
  records: StoredMessage[];
  /** 本次删除新增的墓碑编号（撤销时只清这些，不动更早的墓碑）。 */
  ignoredIds: string[];
}

/** 「撤销删除」最多保存多少条记录；更大的批量删除不支持撤销。 */
export const MAX_UNDO_RECORDS = 100;
/** 「撤销删除」的有效期（毫秒，30 分钟）。 */
export const UNDO_WINDOW_MS = 30 * 60 * 1000;

export interface CaptureResult {
  /** 本次文本里解析出的有效消息数。 */
  parsed: number;
  /** 新增的条数。 */
  added: number;
  /** 按 id 更新（含补全引用主人）的条数。 */
  updated: number;
  /** 因所属 AI 楼层重新生成/改写而被替换掉的旧版本条数。 */
  removed?: number;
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

function sameMedia(left: PhoneMedia | null | undefined, right: PhoneMedia | null | undefined): boolean {
  if (left === null || left === undefined || right === null || right === undefined) {
    return (left ?? null) === (right ?? null);
  }
  if (left.type !== right.type) return false;
  if (left.type === 'voice' && right.type === 'voice') {
    return left.durationSec === right.durationSec && (left.audioUrl ?? '') === (right.audioUrl ?? '');
  }
  if (left.type === 'image' && right.type === 'image') {
    return (left.url ?? '') === (right.url ?? '');
  }
  return false;
}

/** 把任意来源（缺少些可选字段）的持久记录规范成 StoredMessage；结构不对返回 null。 */
function normalizeStoredMessage(value: unknown): StoredMessage | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string' || value.id === '') return null;
  // V0.2：偷看块记录 kind='peek'（会话名「主视角,对方」）；与旧版一致归为 private，
  // UI 按会话名里的逗号识别偷看。其余记录只接受 private / group。
  if (value.kind !== 'private' && value.kind !== 'group' && value.kind !== 'peek') return null;
  const kind: ConversationKind = value.kind === 'group' ? 'group' : 'private';
  if (typeof value.conversationName !== 'string' || typeof value.sender !== 'string') return null;
  if (typeof value.text !== 'string') return null;
  if (typeof value.dateTime !== 'string' || typeof value.time !== 'string') return null;
  if (typeof value.floor !== 'number' || !Number.isFinite(value.floor)) return null;
  const seq = typeof value.seq === 'string' ? value.seq : '';
  // V0.2 的 20 位记录没有 roleCode：由 seq（2 位 hex 序号）推出；旧记录必须有 roleCode。
  let roleCode: number;
  if (typeof value.roleCode === 'number' && Number.isFinite(value.roleCode)) {
    roleCode = value.roleCode;
  } else if (/^[0-9A-Fa-f]{1,2}$/.test(seq)) {
    roleCode = parseInt(seq, 16);
  } else {
    return null;
  }
  const meta = resolveMessageMeta(value.text, value.messageType, value.media);
  return {
    id: value.id,
    kind,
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
    roleCode,
    messageType: meta.messageType,
    media: meta.media,
    ...(typeof value.editedAt === 'number' && Number.isFinite(value.editedAt) && value.editedAt > 0
      ? { editedAt: value.editedAt }
      : {}),
    ...(typeof value.originalText === 'string' && value.editedAt !== undefined ? { originalText: value.originalText } : {}),
    ...(value.unread === true ? { unread: true as const } : {}),
    ...(typeof value.sourceChatId === 'string' ? { sourceChatId: value.sourceChatId } : {}),
    ...(typeof value.sourceFloor === 'number' && Number.isFinite(value.sourceFloor)
      ? { sourceFloor: value.sourceFloor }
      : {}),
    // V0.2 字段原样保留（20 位编号、序号、聊天编号、主视角、来源固定标记）。
    ...(typeof value.chatCode === 'string' ? { chatCode: value.chatCode } : {}),
    ...(seq !== '' ? { seq } : {}),
    ...(typeof value.perspective === 'string' ? { perspective: value.perspective } : {}),
    ...(value.v20 === true ? { v20: true as const } : {}),
    ...(value.fixedFromText === true ? { fixedFromText: true as const } : {}),
    ...(value.tailAppended === true ? { tailAppended: true as const } : {}),
  };
}

interface SourceLocation {
  sourceChatId?: string;
  sourceFloor?: number;
}

function toStoredMessage(parsed: ParsedPhoneMessage, unread = false, source: SourceLocation = {}): StoredMessage {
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
    messageType: parsed.messageType,
    media: parsed.media === null ? null : { ...parsed.media },
    ...(unread ? { unread: true as const } : {}),
    ...(typeof source.sourceChatId === 'string' ? { sourceChatId: source.sourceChatId } : {}),
    ...(typeof source.sourceFloor === 'number' && Number.isFinite(source.sourceFloor)
      ? { sourceFloor: source.sourceFloor }
      : {}),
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
    (left.messageType ?? 'text') === (right.messageType ?? 'text') &&
    sameMedia(left.media ?? null, right.media ?? null) &&
    (left.editedAt ?? 0) === (right.editedAt ?? 0) &&
    (left.originalText ?? '') === (right.originalText ?? '') &&
    Boolean(left.unread) === Boolean(right.unread) &&
    left.sourceChatId === right.sourceChatId &&
    left.sourceFloor === right.sourceFloor &&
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
  /**
   * 这个会话只出现在已入库消息里，角色卡的 profile 里没有登记它
   * （AI 写了新的私聊对象/新群，或从旧卡导入的消息）：
   * 仍然列出来，保证未读能点开清掉；UI 上会标「未登记」。
   */
  unregistered?: boolean;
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

  // 兜底：消息里出现、但联系人/群列表里没有的会话也要能点开（否则未读角标永远清不掉）。
  const knownKeys = new Set<string>();
  for (const item of privates) knownKeys.add(item.key);
  for (const item of groups) knownKeys.add(item.key);
  const extraKeys = new Set<string>();
  for (const record of records) {
    const name = record.conversationName;
    if (typeof name !== 'string' || name.trim() === '') continue;
    const key = conversationKey(record.kind, name);
    if (knownKeys.has(key) || extraKeys.has(key)) continue;
    extraKeys.add(key);
    const summary: ConversationSummary = {
      key,
      kind: record.kind,
      name,
      title: name,
      avatar: '',
      latest: latestByKey.get(key) ?? null,
      messageCount: countByKey.get(key) ?? 0,
      unregistered: true,
    };
    if (record.kind === 'group') groups.push(summary);
    else privates.push(summary);
  }

  return { private: privates, group: groups };
}

/**
 * 按会话名找到会话摘要（用于从消息管理/其它页面跳进某个聊天）。
 * 先按会话的真实 name 匹配（私聊=联系人昵称，群聊=群名），再兼容展示标题。
 */
export function resolveConversationByName(name: string | null | undefined): ConversationSummary | null {
  if (typeof name !== 'string' || name.trim() === '') return null;
  const target = name.trim();
  const lists = listConversations();
  return (
    lists.private.find(item => item.name === target || item.title === target) ??
    lists.group.find(item => item.name === target || item.title === target) ??
    null
  );
}

// ============================================================================
// 偷看（旧版 type="peek" 的 <chat_history>）
// ============================================================================

/**
 * 「偷看」会话：旧版用 `<chat_history type="peek" target="A,B">` 表示「我看到了 A 和 B 之间的对话」。
 *
 * 新版消息是纯文本一行，因此约定用**会话标题**表达偷看：
 *   `偷看：A,B`（A、B 为对话双方网名，逗号分隔；群聊写 `偷看：群名`）
 * 下面这行消息会被解析成 `kind: 'private'`、`conversationName: 'A,B'`，
 * 因此在偷看视图里按 name 里是否含 `,`（或 roleCode 标记）区分「外人对话」。
 */
export const PEEK_HEADER_PREFIX = '偷看：';

/** 一个偷看会话（旧版「偷看」页签的列表项）。 */
export interface PeekConversation {
  /** 复合键。 */
  key: string;
  /** 会话名（私聊是 'A,B'，群聊是群名）。 */
  name: string;
  /** 展示标题：私聊 `A ⇄ B`，群聊 `群名`。 */
  title: string;
  kind: ConversationKind;
  /** 最近一条消息。 */
  latest: StoredMessage | null;
  /** 未读条数。 */
  unread: number;
}

/**
 * 列出偷看会话：只看**消息总账里已经出现**、且会话名不是我的联系人的私聊，
 * 或者被显式标成偷看的群聊。判定尽量保守，避免把普通会话误当成偷看：
 * - 私聊会话名形如 `A,B`（含逗号且两侧非空）→ 偷看；
 * - 群聊不判偷看（旧版也是 `type="peek"` 才进偷看视图），这里只保留私聊那一类。
 *
 * 数据来源是已入库消息，所以不需要再读酒馆楼层，也不会重复消费。
 */
export function listPeekConversations(): PeekConversation[] {
  const records = getMessageRecords();
  const byKey = new Map<string, PeekConversation>();
  for (const record of records) {
    if (record.kind !== 'private') continue;
    const name = record.conversationName;
    if (typeof name !== 'string') continue;
    const parts = name.split(/[,，]/).map(part => part.trim()).filter(part => part !== '');
    if (parts.length !== 2) continue;
    const key = `peek:${name}`;
    const existing = byKey.get(key);
    if (existing === undefined) {
      byKey.set(key, {
        key,
        name,
        title: `${parts[0]} ⇄ ${parts[1]}`,
        kind: 'private',
        latest: record,
        unread: record.unread === true ? 1 : 0,
      });
      continue;
    }
    existing.latest = record;
    if (record.unread === true) existing.unread += 1;
  }
  return [...byKey.values()].sort((left, right) => {
    if (left.unread !== right.unread) return right.unread - left.unread;
    return (right.latest?.id ?? '').localeCompare(left.latest?.id ?? '');
  });
}

/** 偷看会话未读总数（用于「偷看」入口上的角标）。 */
export function getPeekUnreadCount(): number {
  return listPeekConversations().reduce((sum, item) => sum + item.unread, 0);
}

// ============================================================================
// 新朋友（旧版「新朋友」：有私聊记录但不在联系人里的角色 → 加好友）
// ============================================================================

/** 一个「新朋友」候选（有私聊消息、但角色卡联系人里没有）。 */
export interface NewFriendCandidate {
  /** 会话名（= 对方网名）。 */
  name: string;
  /** 最近一条消息。 */
  latest: StoredMessage | null;
  /** 未读条数。 */
  unread: number;
  /** 已经添加过（联系人里已有同名/同昵称）。 */
  added: boolean;
}

/**
 * 列出「新朋友」候选：私聊消息里出现过、但 profile.contacts 里没有登记的名字。
 * 已经是联系人的不算；偷看会话（`A,B` 这种双人对话）也不算。
 */
export function listNewFriendCandidates(): NewFriendCandidate[] {
  const contacts = phoneStore.state?.profile?.contacts ?? [];
  const known = new Set<string>();
  for (const contact of contacts) {
    if (!contact || typeof contact !== 'object') continue;
    if (typeof contact.name === 'string' && contact.name.trim() !== '') known.add(contact.name.trim());
    if (typeof contact.nickname === 'string' && contact.nickname.trim() !== '') known.add(contact.nickname.trim());
  }

  const byName = new Map<string, NewFriendCandidate>();
  for (const record of getMessageRecords()) {
    if (record.kind !== 'private') continue;
    const name = record.conversationName;
    if (typeof name !== 'string' || name.trim() === '') continue;
    if (name.split(/[,，]/).length === 2) continue; // 偷看会话不是「新朋友」
    const existing = byName.get(name);
    if (existing === undefined) {
      byName.set(name, {
        name,
        latest: record,
        unread: record.unread === true ? 1 : 0,
        added: known.has(name),
      });
      continue;
    }
    existing.latest = record;
    if (record.unread === true) existing.unread += 1;
  }
  return [...byName.values()]
    .filter(item => !item.added)
    .sort((left, right) => {
      if (left.unread !== right.unread) return right.unread - left.unread;
      return (right.latest?.id ?? '').localeCompare(left.latest?.id ?? '');
    });
}

export interface AddNewFriendResult {
  ok: boolean;
  error?: string;
  /** 添加后的联系人网名。 */
  name?: string;
}

/** 角色码分配：从 01 开始找第一个没被占用的码（旧版「加好友」同规则）。 */
function nextFreeRoleCode(): number {
  const used = new Set<number>();
  for (const contact of phoneStore.state?.profile?.contacts ?? []) {
    const code = Number((contact as { roleCode?: unknown } | null)?.roleCode);
    if (Number.isInteger(code) && code > 0) used.add(code);
  }
  for (let code = 1; code <= 0xff; code += 1) {
    if (!used.has(code)) return code;
  }
  return 0xff;
}

/**
 * 「加好友」：把一个新朋友写进角色卡联系人（旧版 `AddNewFriendModal` 的同款动作）。
 * - 网名必填；姓名可空（空则用网名）；
 * - 自动分配最小未用角色码 01–FF；
 * - 重复添加（同名/同昵称已存在）直接失败，不产生重复联系人；
 * - 头像可空（UI 用首字圆兜底）。
 */
export function addNewFriend(input: {
  nickname: string;
  name?: string;
  avatar?: string;
  onlineStyle?: string;
}): AddNewFriendResult {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  const nickname = typeof input.nickname === 'string' ? input.nickname.trim() : '';
  if (nickname === '') return { ok: false, error: '请填写网名。' };
  if (/[\r\n]/.test(nickname)) return { ok: false, error: '网名不能包含换行。' };

  if (!Array.isArray(state.profile.contacts)) state.profile.contacts = [];
  for (const contact of state.profile.contacts) {
    if (!contact || typeof contact !== 'object') continue;
    const name = typeof contact.name === 'string' ? contact.name.trim() : '';
    const nick = typeof contact.nickname === 'string' ? contact.nickname.trim() : '';
    if (name === nickname || nick === nickname) {
      return { ok: false, error: `「${nickname}」已经在联系人里了。` };
    }
  }
  if (state.profile.contacts.length >= 0xff) {
    return { ok: false, error: `联系人数量已达上限（${0xff} 个角色码）。` };
  }

  const name = typeof input.name === 'string' && input.name.trim() !== '' ? input.name.trim() : nickname;
  const avatar = typeof input.avatar === 'string' ? input.avatar.trim() : '';
  const onlineStyle = typeof input.onlineStyle === 'string' ? input.onlineStyle.trim() : '';
  state.profile.contacts.push({
    id: `contact-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    nickname,
    roleCode: nextFreeRoleCode(),
    avatar,
    ...(onlineStyle !== '' ? { onlineStyle } : {}),
    chatBg: '',
    dynamicBg: '',
  } as (typeof state.profile.contacts)[number]);
  scheduleSave();
  return { ok: true, name: nickname };
}

// ============================================================================
// AI 楼层捕获
// ============================================================================

function emptyCapture(): CaptureResult {
  return { parsed: 0, added: 0, updated: 0 };
}

// ---- 未读状态：当前正在看的聊天 + 打开聊天后清除未读 ----

let activeConversation: { kind: ConversationKind; name: string } | null = null;

/** 聊天详情页进入/离开时调用，用于判断新到消息是否算未读。 */
export function setActiveConversation(kind: ConversationKind | null, name: string | null = null): void {
  activeConversation = kind !== null && typeof name === 'string' && name !== ''
    ? { kind, name }
    : null;
}

export function getActiveConversation(): { kind: ConversationKind; name: string } | null {
  return activeConversation;
}

/** 打开某个聊天时把它里面所有未读消息标为已读（并保存到角色卡）。返回是否有改动。 */
export function markConversationRead(kind: ConversationKind, name: string): boolean {
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return false;
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) return false;
  let changed = false;
  for (const record of messages.records) {
    if (!isRecord(record)) continue;
    if (record.kind !== kind || record.conversationName !== name) continue;
    if (record.unread === true) {
      delete record.unread;
      changed = true;
    }
  }
  if (changed) scheduleSave();
  return changed;
}

/**
 * 一键全部已读：把所有聊天的未读记录标为已读并保存，返回本次清掉的条数。
 * 只改未读标记，不动消息正文/记录数量。
 */
export function markAllConversationsRead(): number {
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return 0;
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) return 0;
  let count = 0;
  for (const record of messages.records) {
    if (isRecord(record) && record.unread === true) {
      delete record.unread;
      count += 1;
    }
  }
  if (count > 0) scheduleSave();
  return count;
}

function isConversationOpen(kind: ConversationKind, name: string): boolean {
  return activeConversation !== null && activeConversation.kind === kind && activeConversation.name === name;
}

/** 已被用户在消息管理里删除的消息编号集合（墓碑，不再被捕获/复活）。 */
function readIgnoredIds(): Set<string> {
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return new Set();
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.ignoredIds)) return new Set();
  return new Set(messages.ignoredIds.filter((id): id is string => typeof id === 'string'));
}

export interface DeleteStoredMessageResult {
  ok: boolean;
  error?: string;
  id?: string;
}

/** 深拷贝一条待恢复的记录（记录只含 JSON 基础类型，JSON 往返足够且不会带上引用）。 */
function cloneMessageRecord(record: unknown): unknown {
  try {
    return JSON.parse(JSON.stringify(record));
  } catch {
    return null;
  }
}

/**
 * 把这次删掉的记录写进「回收站」快照（`state.modules.messages.lastDeleted`），供「撤销删除」恢复。
 * - 只保留最近一次删除：新的一次删除会整体替换上一次的快照；
 * - 超过 {@link MAX_UNDO_RECORDS} 条或记录拷贝失败时清空快照（宁可不提供撤销，也不存半份数据）。
 */
function rememberDeletedBatch(messages: UnknownRecord, removed: unknown[]): void {
  const valid = removed.filter(
    (item): item is UnknownRecord => isRecord(item) && typeof item.id === 'string' && item.id !== '',
  );
  if (valid.length === 0 || valid.length > MAX_UNDO_RECORDS) {
    delete messages.lastDeleted;
    return;
  }
  const records: unknown[] = [];
  const ignoredIds: string[] = [];
  for (const item of valid) {
    const copy = cloneMessageRecord(item);
    if (!isRecord(copy)) {
      delete messages.lastDeleted;
      return;
    }
    records.push(copy);
    ignoredIds.push(item.id as string);
  }
  messages.lastDeleted = { at: Date.now(), records, ignoredIds };
}

/** 读取当前可撤销的删除批次（没有/过期/形状不对都返回 null；供 UI 响应式判断用）。 */
export function getPendingUndo(): { count: number; at: number } | null {
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return null;
  const messages = modules.messages;
  if (!isRecord(messages) || !isRecord(messages.lastDeleted)) return null;
  const batch = messages.lastDeleted;
  if (!Array.isArray(batch.records) || batch.records.length === 0) return null;
  const at = typeof batch.at === 'number' && Number.isFinite(batch.at) ? batch.at : 0;
  if (at <= 0 || Date.now() - at > UNDO_WINDOW_MS) return null;
  return { count: batch.records.length, at };
}

export interface UndoDeleteResult {
  ok: boolean;
  error?: string;
  /** 实际恢复到手机总账的条数。 */
  restored: number;
  /** 已经存在或记录损坏而跳过的条数。 */
  skipped: number;
}

/**
 * 撤销最近一次「删除」/「批量删除」：把上次删掉的记录原样放回手机总账，并清掉对应的墓碑。
 * - 只影响手机总账，不动酒馆聊天正文；
 * - 记录按编号重新排序（和捕获逻辑一致）；
 * - 同一编号已经被重新捕获回来时跳过，不产生重复；
 * - 没有快照 / 已过期 / 超过上限没有保存时返回 ok:false 与原因。
 */
export function undoLastDeletedMessages(): UndoDeleteResult {
  const result: UndoDeleteResult = { ok: false, restored: 0, skipped: 0 };
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) {
    result.error = '当前没有可用的消息总账。';
    return result;
  }
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) {
    result.error = '当前没有可用的消息总账。';
    return result;
  }
  if (!isRecord(messages.lastDeleted)) {
    result.error = '没有可撤销的删除。';
    return result;
  }
  const batch = messages.lastDeleted;
  const at = typeof batch.at === 'number' && Number.isFinite(batch.at) ? batch.at : 0;
  if (at <= 0 || Date.now() - at > UNDO_WINDOW_MS) {
    delete messages.lastDeleted;
    scheduleSave();
    result.error = `撤销已过期：只保留最近 ${Math.round(UNDO_WINDOW_MS / 60000)} 分钟内的删除。`;
    return result;
  }

  const records = messages.records as unknown[];
  const restoredIds = new Set<string>();
  for (const raw of Array.isArray(batch.records) ? batch.records : []) {
    const record = normalizeStoredMessage(raw);
    if (record === null) {
      result.skipped += 1;
      continue;
    }
    if (records.some(item => isRecord(item) && item.id === record.id)) {
      result.skipped += 1;
      restoredIds.add(record.id);
      continue;
    }
    const copy = cloneMessageRecord(record);
    if (!isRecord(copy)) {
      result.skipped += 1;
      continue;
    }
    records.push(copy);
    restoredIds.add(record.id);
    result.restored += 1;
  }

  // 只清掉这次删除写进去的墓碑：更早删除的编号继续保留（防止旧消息被回扫复活）。
  if (Array.isArray(messages.ignoredIds) && restoredIds.size > 0) {
    messages.ignoredIds = (messages.ignoredIds as unknown[]).filter(
      id => !(typeof id === 'string' && restoredIds.has(id)),
    );
  }
  // 记录按编号升序，和捕获时保持一致（编号=楼层+时间+角色码）。
  const idOf = (item: unknown): string => (isRecord(item) && typeof item.id === 'string' ? item.id : '');
  records.sort((left, right) => {
    const l = idOf(left);
    const r = idOf(right);
    return l < r ? -1 : l > r ? 1 : 0;
  });

  delete messages.lastDeleted;
  if (result.restored > 0) scheduleSave();
  result.ok = result.restored > 0;
  if (!result.ok) result.error = '这些消息已经在总账里了，没有再恢复。';
  return result;
}

/**
 * 从手机消息总账里删除一条已入库的 AI 手机消息（消息管理用）：
 * - 只改手机总账，不动酒馆聊天正文、不删 AI 楼层；
 * - 记录编号进 ignoredIds 墓碑，刷新/回扫/同一楼层重新捕获都不会把它复活；
 * - 若别处引用它，引用条会按已有兜底显示“原消息未找到（编号）”。
 * - 返回是否删除成功；编号非法/不存在返回 ok:false 与原因。
 */
export function deleteStoredMessage(id: string): DeleteStoredMessageResult {
  if (typeof id !== 'string' || !isValidMessageId(id)) return { ok: false, error: '消息编号无效。' };
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return { ok: false, error: '当前没有可用的消息总账。' };
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) {
    return { ok: false, error: '当前没有可用的消息总账。' };
  }
  const index = messages.records.findIndex(record => isRecord(record) && record.id === id);
  if (index < 0) return { ok: false, error: '没有找到这条消息（可能已经删除）。' };
  const removed = messages.records[index];
  messages.records.splice(index, 1);
  if (!Array.isArray(messages.ignoredIds)) messages.ignoredIds = [];
  const ignoredIds = messages.ignoredIds as unknown[];
  if (!ignoredIds.includes(id)) ignoredIds.push(id);
  rememberDeletedBatch(messages, [removed]);
  scheduleSave();
  return { ok: true, id };
}

export interface DeleteStoredMessagesResult {
  ok: boolean;
  error?: string;
  /** 实际删除成功的编号（去重后的顺序）。 */
  deleted: string[];
  /** 非法编号 / 已不存在等未删除的编号与原因。 */
  failed: Array<{ id: string; error: string }>;
}

/**
 * 从手机消息总账里批量删除已入库消息（消息管理「批量删除」用）：
 * - 只改手机总账，不动酒馆聊天正文；
 * - 每条成功删除的编号都进 ignoredIds 墓碑（刷新/回扫/重新捕获不会复活）；
 * - 重复编号自动去重；非法编号/已不存在的编号记入 failed，不影响其它编号删除；
 * - 只有实际删除了至少一条才 scheduleSave 一次；部分失败时 ok 仍为 true，调用方可按 failed 提示。
 */
export function deleteStoredMessages(ids: unknown): DeleteStoredMessagesResult {
  const result: DeleteStoredMessagesResult = { ok: false, deleted: [], failed: [] };
  if (!Array.isArray(ids)) {
    result.error = '没有选中要删除的消息。';
    return result;
  }
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const raw of ids) {
    if (typeof raw !== 'string' || raw.trim() === '') {
      result.failed.push({ id: String(raw ?? ''), error: '消息编号无效。' });
      continue;
    }
    const id = raw.trim();
    if (!isValidMessageId(id)) {
      result.failed.push({ id, error: '消息编号无效。' });
      continue;
    }
    if (seen.has(id)) continue;
    seen.add(id);
    unique.push(id);
  }
  if (unique.length === 0) {
    result.error = result.failed[0]?.error ?? '没有选中要删除的消息。';
    return result;
  }
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) {
    result.error = '当前没有可用的消息总账。';
    return result;
  }
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) {
    result.error = '当前没有可用的消息总账。';
    return result;
  }
  const ignoredIds: unknown[] = Array.isArray(messages.ignoredIds) ? (messages.ignoredIds as unknown[]) : [];
  const removed: unknown[] = [];
  let changed = false;
  for (const id of unique) {
    const index = messages.records.findIndex(record => isRecord(record) && record.id === id);
    if (index < 0) {
      result.failed.push({ id, error: '没有找到这条消息（可能已经删除）。' });
      continue;
    }
    removed.push(messages.records[index]);
    messages.records.splice(index, 1);
    if (!ignoredIds.includes(id)) ignoredIds.push(id);
    result.deleted.push(id);
    changed = true;
  }
  if (changed) {
    if (!Array.isArray(messages.ignoredIds)) messages.ignoredIds = ignoredIds;
    rememberDeletedBatch(messages, removed);
    scheduleSave();
  }
  result.ok = result.deleted.length > 0;
  if (!result.ok) result.error = result.failed[0]?.error ?? '没有找到可删除的消息。';
  return result;
}

export interface EditStoredMessageResult {
  ok: boolean;
  error?: string;
  id?: string;
  /** 编辑后的归一化记录（便于测试 / 调用方立刻读取）。 */
  record?: StoredMessage;
}

/** 本机编辑一条已入库消息时允许的最大字符数。 */
export const MAX_EDITED_TEXT_CHARS = 2000;

/**
 * 本机编辑一条已入库的 AI 手机消息（只改手机总账里的记录，不改酒馆聊天正文）：
 * - 重新按新正文解析语音/图片类型、@引用/@提及（正文仍须符合“一行消息”规则）；
 * - 写入 editedAt（毫秒时间戳）并保留 originalText（第一次编辑前的正文），供重新捕获时识别；
 * - 只影响手机总账；别处引用它时引用条会立刻显示新摘要；
 * - 同一 AI 楼层之后回扫 / 重复捕获到原始正文时保留本机编辑；楼层被重新生成为不同内容时
 *   才按新内容覆盖并清掉编辑标记。
 * - 编号非法 / 记录不存在 / 正文为空 / 过长 / 解析不了时返回 ok:false 与原因，不改任何数据。
 */
export function editStoredMessage(id: string, rawText: string): EditStoredMessageResult {
  if (typeof id !== 'string' || !isValidMessageId(id)) return { ok: false, error: '消息编号无效。' };
  const modules: unknown = phoneStore.state?.modules;
  if (!isRecord(modules)) return { ok: false, error: '当前没有可用的消息总账。' };
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) {
    return { ok: false, error: '当前没有可用的消息总账。' };
  }
  const index = messages.records.findIndex(record => isRecord(record) && record.id === id);
  if (index < 0) return { ok: false, error: '没有找到这条消息（可能已经删除）。' };
  const rawRecord = messages.records[index];
  const current = normalizeStoredMessage(rawRecord);
  if (current === null) return { ok: false, error: '这条消息的记录无效，无法编辑。' };

  if (typeof rawText !== 'string') return { ok: false, error: '消息正文必须是文字。' };
  // 一条消息只能占一行：换行（及其两侧空白）压成单个空格；连续空白也压成一个。
  const nextText = rawText.replace(/\s*[\r\n\u2028\u2029]+\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (nextText === '') return { ok: false, error: '消息正文不能为空。' };
  if (Array.from(nextText).length > MAX_EDITED_TEXT_CHARS) {
    return { ok: false, error: `消息正文不能超过 ${MAX_EDITED_TEXT_CHARS} 字。` };
  }
  if (nextText === current.text) return { ok: true, id, record: current };

  // 复用公开解析器重新解析正文（类型、引用、提及、@ 主人）；编号 / 时间 / 发言人保持原样。
  const byId = new Map<string, StoredMessage>();
  for (const item of messages.records) {
    const record = normalizeStoredMessage(item);
    if (record !== null) byId.set(record.id, record);
  }
  const pseudoLine =
    current.kind === 'group'
      ? `群聊：${current.conversationName}\n${current.id} ${current.time} ${current.sender} ${nextText}`
      : `私聊：${current.conversationName}\n${current.id} ${current.time} ${nextText}`;
  let parsed: ParsedPhoneMessage | undefined;
  try {
    parsed = parsePhoneMessages(pseudoLine, {
      resolveSender: targetId => byId.get(targetId)?.sender ?? null,
    })[0];
  } catch {
    parsed = undefined;
  }
  if (parsed === undefined) return { ok: false, error: '修改后的正文不符合手机消息格式，请检查后重试。' };

  const editedAt = Date.now();
  const originalText = current.originalText ?? current.text;
  // 原始对象上可能没有新字段（旧记录），直接 Object.assign 写回 live state，保证响应式 + 可保存。
  Object.assign(rawRecord as object, {
    text: parsed.text,
    messageType: parsed.messageType,
    media: parsed.media === null ? null : { ...parsed.media },
    quotedId: parsed.quotedId,
    quotedIds: [...parsed.quotedIds],
    quotedSender: parsed.quotedSender,
    mentions: [...parsed.mentions],
    mentionedNames: [...parsed.mentionedNames],
    editedAt,
    originalText,
  });
  scheduleSave();
  const updated = normalizeStoredMessage(rawRecord);
  return { ok: true, id, ...(updated !== null ? { record: updated } : {}) };
}

/** 某个会话的未读数量（用于会话列表上的蓝色角标；实时响应状态变化）。 */
export function getUnreadCount(kind: ConversationKind, name: string): number {
  return getMessageRecords().filter(
    record => record.kind === kind && record.conversationName === name && record.unread === true,
  ).length;
}

/** 全部会话未读总数（用于首页「消息」图标上的红点角标）。 */
export function getTotalUnreadCount(): number {
  return getMessageRecords().filter(record => record.unread === true).length;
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
  /** 这条助手消息所在酒馆聊天的 id；缺省从当前酒馆上下文读取。 */
  sourceChatId?: string;
}

/** 当前酒馆聊天的 id（用于定位手机消息属于哪个聊天/楼层）；取不到时为空字符串。 */
export function readChatId(): string {
  try {
    const context = getContext() as unknown as { chatId?: unknown; getCurrentChatId?: () => unknown };
    const fromState = context.chatId;
    if (typeof fromState === 'string') return fromState;
    if (typeof context.getCurrentChatId === 'function') {
      const value = context.getCurrentChatId();
      if (typeof value === 'string') return value;
    }
  } catch {
    // 酒馆上下文不可用（如单元测试）：视为无聊天 id。
  }
  return '';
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
  const sourceChatId = typeof options.sourceChatId === 'string' ? options.sourceChatId : readChatId();
  const derived = deriveMessageIds(text, { floor, date, roleCodeForSender });

  const parsed = parsePhoneMessages(derived.text, {
    resolveSender: id => byId.get(id)?.sender ?? null,
  }).filter(item => !readIgnoredIds().has(item.id));

  const messagesState = ensureMessagesState();
  if (!messagesState) return emptyCapture();

  let added = 0;
  let updated = 0;
  let removed = 0;

  // 「重新生成 / 编辑 AI 回复」：同一聊天、同一楼层的助手文本变了，旧版本解析出的
  // 手机消息应整体让位给新版本，不能继续留在总账里（否则旧回复会和新回复同时出现）。
  // 只清理来源相同的记录（sourceChatId + sourceFloor）。0.1.1 之前的旧记录没有来源标记，
  // 只有在当前也拿不到聊天 id（sourceChatId 为空）时才按 floor 匹配，避免误删别的聊天的消息。
  // 其它聊天、其它楼层的记录完全不受影响。
  const incomingIds = new Set(parsed.map(item => item.id));
  for (const [id, record] of [...byId]) {
    const ownerChat = record.sourceChatId ?? '';
    const ownerFloor = record.sourceFloor ?? record.floor;
    if (ownerChat === sourceChatId && ownerFloor === floor && !incomingIds.has(id)) {
      byId.delete(id);
      removed += 1;
    }
  }

  // 新文本里没有任何手机消息（例如重新生成后改成了纯剧情）：旧版本记录已在上一步清掉，
  // 此时也要保存并返回，让界面把旧消息移除。
  if (parsed.length === 0) {
    if (removed === 0) return emptyCapture();
    messagesState.records = [...byId.values()].sort(compareById);
    scheduleSave();
    return { parsed: 0, added: 0, updated: 0, removed };
  }

  for (const item of parsed) {
    // 正在看的那个聊天里的新消息直接算已读；其它聊天的新消息标成未读。
    const incoming = toStoredMessage(
      item,
      !isConversationOpen(item.kind, item.conversationName),
      { sourceChatId, sourceFloor: floor },
    );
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
    // 同一条消息重复捕获（回扫/更新）不改变它已有的未读状态：原来已读就还是已读，
    // 原来未读就保持未读，避免刷新回扫把看过的旧消息又标成未读。
    if (existing.unread === true) merged.unread = true;
    else delete merged.unread;

    // 本机编辑过的消息：如果这次捕获到的原始正文和编辑前一样（只是回扫/重复捕获），
    // 保留本机编辑后的正文 / 类型 / 引用信息，不让回扫把编辑冲掉；AI 楼层被重新生成
    // 成了不同内容时，才按新内容覆盖并清掉编辑标记。
    const editSource = typeof existing.originalText === 'string' ? existing.originalText : null;
    if (existing.editedAt !== undefined && editSource !== null && incoming.text === editSource) {
      merged.text = existing.text;
      merged.messageType = existing.messageType;
      merged.media = existing.media;
      merged.quotedId = existing.quotedId;
      merged.quotedIds = [...existing.quotedIds];
      merged.quotedSender = existing.quotedSender;
      merged.mentions = [...existing.mentions];
      merged.mentionedNames = [...existing.mentionedNames];
      merged.editedAt = existing.editedAt;
      merged.originalText = existing.originalText;
    } else if (existing.editedAt !== undefined && incoming.text !== existing.text) {
      delete merged.editedAt;
      delete merged.originalText;
    }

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

  if (added === 0 && updated === 0 && removed === 0) {
    return { parsed: parsed.length, added: 0, updated: 0, removed: 0 };
  }

  messagesState.records = [...byId.values()].sort(compareById);
  scheduleSave();
  return { parsed: parsed.length, added, updated, removed };
}

export interface IngestAutoReplyMessagesOptions {
  pendingIds?: Set<string>;
  /** 消息只写 HH:mm，日期取这一天的本地墙上日期；缺省用当前时间。 */
  date?: number | string | Date;
  /**
   * 20 位编号里的楼层（1 开始）。缺省用当前聊天长度 + 1。
   * V0.2 §6 尾部追加：消息块直接追加到最后一楼正文，编号楼层 = 该楼层，由调用方传入。
   */
  floor?: number;
  /** 这批消息会直接追加到最后一楼正文的 `<phone_message>` 块（带编号）→ 标为尾部追加。 */
  tailAppended?: boolean;
}

/** 内部生成并入库的一条消息（供调用方拼尾部 `<phone_message>` 块 / 回写来源）。 */
export interface IngestedInternalMessage {
  /** 20 位消息编号。 */
  id: string;
  /** 4 位 hex 聊天编号。 */
  chatCode: string;
  /** 发送者序号（2 位 hex；00=我）。 */
  seq: string;
  /** 发送者网名。 */
  sender: string;
  text: string;
  /** 展示时间（HH:mm 或 HH:mm:ss）。 */
  time: string;
  type: 'private' | 'group';
  conversationName: string;
}

export interface IngestAutoReplyMessagesResult {
  /** 实际新增的条数。 */
  added: number;
  /** 本次新增的消息（按入库顺序；供尾部追加块使用）。 */
  messages: IngestedInternalMessage[];
}

/**
 * 内部生成消息的发送者序号（V0.2：seq 00 = 我；联系人消息不能标成 00，否则聊天详情会当「我」靠右显示）。
 * 优先联系人自己的 roleCode；找不到（或 roleCode 误为 0）时用与旧管线一致的稳定哈希码（10–FF）。
 */
function internalSenderSeq(state: CardState, sender: string): string {
  const direct = contactSeqByName(state, sender);
  if (direct !== null && direct !== '00') return direct;
  let hash = 0x811c9dc5;
  for (const char of sender) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return (0x10 + (hash % 0xf0)).toString(16).toUpperCase().padStart(2, '0');
}

/**
 * 尾部追加成功后，把刚入库的消息挂上来源楼层（sourceChatId / sourceFloor）。
 * 这样删除走「先删楼层正文里的编号行、再删总账」，楼层重新生成时也会按来源对账清掉。
 * 返回成功挂上来源的条数。
 */
export function linkAppendedMessagesToFloor(
  ids: readonly string[],
  floor: number,
  chatId?: string,
): number {
  const state = phoneStore.state;
  if (!state || !Array.isArray(ids) || ids.length === 0) return 0;
  const messagesModule = ensureMessagesState();
  if (!messagesModule) return 0;
  const wanted = new Set(ids);
  const sourceChatId = typeof chatId === 'string' ? chatId : readChatId();
  let linked = 0;
  for (const raw of messagesModule.records as unknown[]) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || !wanted.has(raw.id)) continue;
    let changed = false;
    if (typeof raw.sourceFloor !== 'number' || !Number.isFinite(raw.sourceFloor)) {
      raw.sourceFloor = floor;
      changed = true;
    }
    if (sourceChatId !== '' && raw.sourceChatId !== sourceChatId) {
      raw.sourceChatId = sourceChatId;
      changed = true;
    }
    if (raw.tailAppended !== true) {
      raw.tailAppended = true;
      changed = true;
    }
    if (changed) linked += 1;
  }
  return linked;
}

/** 内部生成的一条消息（解析后的结构化形态）。 */
interface InternalMessageRow {
  kind: ConversationKind;
  conversationName: string;
  sender: string;
  text: string;
  time: string;
}

const INTERNAL_HEADER_RE = /^(私聊|群聊|偷看)\s*[:：]\s*(.+?)\s*$/;
const INTERNAL_ROW_RE = /^(\d{1,2})\s*[:：]\s*(\d{2})\s+(\S.*)$/;

/** 解析内部生成文本（`私聊：名` / `群聊：群名` / `偷看：A,B` + `HH:mm [发言人 ]正文` 行）。 */
function parseInternalMessageText(text: string): InternalMessageRow[] {
  const rows: InternalMessageRow[] = [];
  let context: { kind: 'private' | 'group'; name: string; peek: boolean } | null = null;
  for (const rawLine of text.split(/\r\n|\r|\n/)) {
    const line = rawLine.trim();
    if (line === '') continue;
    const header = INTERNAL_HEADER_RE.exec(line);
    if (header !== null) {
      const name = header[2]!.trim();
      if (name === '') { context = null; continue; }
      if (header[1] === '偷看') {
        const parts = name.split(/[,，]/).map(part => part.trim()).filter(part => part !== '');
        context = parts.length === 2 ? { kind: 'private', name: parts.join(','), peek: true } : null;
        continue;
      }
      context = { kind: header[1] === '群聊' ? 'group' : 'private', name, peek: false };
      continue;
    }
    if (context === null) continue;
    const row = INTERNAL_ROW_RE.exec(line);
    if (row === null) continue;
    const hour = Number(row[1]);
    const minute = Number(row[2]);
    if (hour > 23 || minute > 59) continue;
    const rest = row[3]!.trim();
    if (rest === '') continue;
    let sender: string;
    let body: string;
    if (context.kind === 'private') {
      sender = context.name;
      body = rest;
    } else {
      const space = rest.search(/\s/);
      if (space <= 0) continue;
      sender = rest.slice(0, space);
      body = rest.slice(space + 1).trim();
      if (body === '') continue;
    }
    rows.push({
      kind: context.peek ? 'private' : context.kind,
      conversationName: context.name,
      sender,
      text: body,
      time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    });
  }
  return rows;
}

/** 现有总账里某会话最后一条消息的「当分钟数」（用于内部生成的时间顺延）；没有返回 -1。 */
function lastMinuteOfConversation(
  byKey: Map<string, { lastMinute: number; lastId: string }>,
  kind: ConversationKind,
  conversationName: string,
): number {
  const entry = byKey.get(`${kind}:${conversationName}`);
  return entry ? entry.lastMinute : -1;
}

/**
 * 内部生成消息（自动回复 / AI 回复 / 一起听对白）入库（V0.2）：
 * - 每条消息 20 位编号（楼层 + 时间 + 聊天编号）；聊天编号取会话注册表（没有则分配）；
 * - **时间强制顺延（§5）**：每条消息的时间必须晚于该会话最后一条消息（含本批前面的），
 *   不满足时自动 +1 分钟顺延；
 * - 默认不写 sourceChatId / sourceFloor（不挂楼层，不被重生成对账清掉）；
 *   V0.2 §6 尾部追加时会直接写进最后一楼正文（带编号的 `<phone_message>` 块），
 *   调用方在追加成功后用 `linkAppendedMessagesToFloor` 补上来源楼层；
 * - 一律标未读；只写内存总账，不调用 scheduleSave（调用方统一保存）。
 */
export function ingestAutoReplyMessages(
  text: string,
  options: IngestAutoReplyMessagesOptions = {},
): IngestAutoReplyMessagesResult {
  const empty: IngestAutoReplyMessagesResult = { added: 0, messages: [] };
  if (typeof text !== 'string' || text.trim() === '') return empty;
  if (!phoneStore.state) return empty;
  const state = phoneStore.state;

  const rows = parseInternalMessageText(text);
  if (rows.length === 0) return empty;

  const messagesState = ensureMessagesState();
  if (!messagesState) return empty;
  const records = messagesState.records as unknown[];

  // 会话 -> 最后消息分钟 + 已用编号集合。
  const lastByKey = new Map<string, { lastMinute: number; lastId: string }>();
  const usedIds = new Set<string>();
  for (const raw of records) {
    if (!isRecord(raw)) continue;
    const id = typeof raw.id === 'string' ? raw.id : '';
    const kind = raw.kind === 'group' ? 'group' : 'private';
    const name = typeof raw.conversationName === 'string' ? raw.conversationName : '';
    const time = typeof raw.time === 'string' ? raw.time : '';
    if (id === '' || name === '' || time === '') continue;
    const key = `${kind}:${name}`;
    const minute = Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
    const existing = lastByKey.get(key);
    if (existing === undefined || id > existing.lastId) {
      lastByKey.set(key, { lastMinute: Number.isFinite(minute) ? minute : -1, lastId: id });
    }
    if (id.length === 20) usedIds.add(id);
  }

  const rawDate: number | string | Date = options.date ?? new Date();
  const date = typeof rawDate === 'number' ? new Date(rawDate) : rawDate instanceof Date ? rawDate : new Date();
  const latest = new Map<string, string>();
  const pending = [...(options.pendingIds ?? [])].flatMap(id => {
    const entry = outbox.get(id);
    const decoded = isValidMessageId20(id) ? decodeMessageId20(id) : null;
    return entry && decoded ? [{ ...entry, dateTime: decoded.dateTime }] : [];
  });
  for (const item of [...records, ...pending, ...getSentUserMessagesForChat(phoneStore.character?.avatar ?? '')]) {
    if (!isRecord(item) || typeof item.dateTime !== 'string') continue;
    const key = String(item.kind) + ':' + String(item.conversationName);
    if (item.dateTime > (latest.get(key) ?? '')) latest.set(key, item.dateTime);
  }
  let floor = 1;
  if (typeof options.floor === 'number' && Number.isFinite(options.floor)) {
    floor = Math.min(Math.max(Math.floor(options.floor), 1), 0xffff);
  } else {
    try {
      const context = getContext();
      floor = Math.min(Math.max(Array.isArray(context.chat) ? context.chat.length + 1 : 1, 1), 0xffff);
    } catch {
      floor = 1;
    }
  }
  const tailAppended = options.tailAppended === true;

  let added = 0;
  const addedMessages: IngestedInternalMessage[] = [];
  for (const row of rows) {
    // 聊天编号（注册表分配；分配后不变）。
    const upsert = upsertChatEntry(state, {
      kind: row.kind,
      name: row.conversationName,
      perspective: '00',
      now: date.getTime(),
    });
    if (!upsert.ok || !upsert.entry) continue;
    const chatCode = upsert.entry.chatCode;

    // 时间顺延：必须晚于会话最后一条（含本批已入库的）。
    const key = `${row.kind}:${row.conversationName}`;
    const lastMinute = lastMinuteOfConversation(lastByKey, row.kind, row.conversationName);
    let minuteOfDay = Number(row.time.slice(0, 2)) * 60 + Number(row.time.slice(3, 5));
    if (minuteOfDay <= lastMinute) minuteOfDay = lastMinute + 1;
    const previous = latest.get(key);
    const stamp = new Date(date);
    stamp.setHours(0, minuteOfDay, 0, 0);
    if (previous) {
      const min = new Date(previous.replace(' ', 'T'));
      min.setMinutes(min.getMinutes() + 1, 0, 0);
      if (stamp < min) stamp.setTime(min.getTime());
    }
    const day = [stamp.getFullYear(), String(stamp.getMonth()+1).padStart(2,'0'), String(stamp.getDate()).padStart(2,'0')].join('-');
    minuteOfDay = stamp.getHours() * 60 + stamp.getMinutes();
    let hour = stamp.getHours();
    let minute = minuteOfDay % 60;
    let second = 0;

    // 编号冲突：秒 +1（满 60 顺延下一分钟）。
    let id = '';
    for (let attempt = 0; attempt < 180; attempt += 1) {
      const timeText = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
      try {
        id = encodeMessageId20({ dateTime: `${day} ${timeText}`, floor, chatCode: parseInt(chatCode, 16) });
      } catch {
        break;
      }
      if (!usedIds.has(id)) break;
      second += 1;
      if (second >= 60) { second = 0; minute += 1; if (minute >= 60) { minute = 0; hour = (hour + 1) % 24; } }
    }
    if (id === '' || usedIds.has(id)) continue;
    usedIds.add(id);

    const displayTime = second === 0
      ? `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
      : `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
    const dateTime = `${day} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
    // V0.2：发送者序号 = 发言人自己的角色码（00=我）。联系人/群成员的消息不能用 00，
    // 否则聊天详情按「seq 00 = 我」把它显示到我方右侧气泡里。
    const seq = internalSenderSeq(state, row.sender);
    const roleCode = parseInt(seq, 16);

    const record: Record<string, unknown> = {
      id,
      kind: row.kind,
      conversationName: row.conversationName,
      sender: row.sender,
      text: row.text,
      quotedId: null,
      quotedIds: [],
      quotedSender: null,
      mentions: [],
      mentionedNames: [],
      dateTime,
      time: displayTime,
      floor,
      roleCode,
      chatCode,
      seq,
      perspective: '00',
      v20: true,
      unread: true,
      ...(tailAppended ? { tailAppended: true as const, fixedFromText: true as const } : {}),
    };
    records.push(record);
    latest.set(key, dateTime);
    lastByKey.set(key, { lastMinute: hour * 60 + minute, lastId: id });
    added += 1;
    addedMessages.push({
      id,
      chatCode,
      seq,
      sender: row.sender,
      text: row.text,
      time: displayTime,
      type: row.kind === 'group' ? 'group' : 'private',
      conversationName: row.conversationName,
    });
  }

  if (added > 0) {
    // 记录按编号升序（20 位在前的旧 18 位记录保持稳定）。
    records.sort((left, right) => {
      const l = isRecord(left) && typeof left.id === 'string' ? left.id : '';
      const r = isRecord(right) && typeof right.id === 'string' ? right.id : '';
      return l < r ? -1 : l > r ? 1 : 0;
    });
  }
  return { added, messages: addedMessages };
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

  // 旧版「历史楼层读取数量」：0 = 全部；非法值回退默认 30。这里不写死上限，
  // 让设置页可以把 0 传进来表示「扫完整个聊天」。
  const limit = Number.isFinite(maxMessages)
    ? maxMessages === 0
      ? Number.POSITIVE_INFINITY
      : maxMessages > 0
        ? Math.floor(maxMessages)
        : RESCAN_LIMIT
    : RESCAN_LIMIT;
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

/** 「统一旧消息」扫描的范围（对应旧版范围弹窗）。 */
export const MIN_SCAN_FLOORS = 10;

export interface UnifiedScanOptions {
  /** 'recent' = 最近 N 层；'all' = 不限范围（从第 1 层开始）。 */
  mode?: 'recent' | 'all';
  /** 最近多少层（仅在 mode='recent' 时生效；最小 {@link MIN_SCAN_FLOORS} 层）。 */
  count?: number;
}

export interface UnifiedScanResult extends RescanResult {
  /** 实际扫描的楼层区间（1 开始，含两端）；没扫描时为 0 / -1。 */
  start: number;
  end: number;
  /** 当前聊天总层数。 */
  floorCount: number;
  /** 是否不限范围。 */
  unlimited: boolean;
  /** 因为不是 assistant 楼层而跳过的层数（用户楼层不读取、不保存）。 */
  skippedUser: number;
  /** 空聊天（没层可扫）。 */
  empty: boolean;
}

/**
 * 「统一旧消息」：按范围重扫聊天里的手机消息。
 *
 * 与 {@link rescanRecentAssistantMessages} 的区别：
 * - 支持「不限范围」（从第 1 层扫到最后一层），旧版范围弹窗的对应能力；
 * - 返回实际扫描区间、总层数、跳过的用户楼层数，供 UI 说明；
 * - 不会删除任何记录（新版的删除/撤销有独立入口，避免旧版 F1「排序后误删同层」问题）。
 */
export function scanAssistantMessagesForPhone(options: UnifiedScanOptions = {}): UnifiedScanResult {
  const result: UnifiedScanResult = {
    scanned: 0,
    parsed: 0,
    added: 0,
    updated: 0,
    start: 0,
    end: -1,
    floorCount: 0,
    unlimited: false,
    skippedUser: 0,
    empty: true,
  };
  if (!phoneStore.state) return result;
  const chat = readChat();
  if (chat.length === 0) return result;

  const mode = options.mode === 'all' ? 'all' : 'recent';
  const requested = Number.isFinite(options.count) ? Math.max(MIN_SCAN_FLOORS, Math.floor(Number(options.count))) : 50;
  result.floorCount = chat.length;
  result.unlimited = mode === 'all';
  result.start = mode === 'all' ? 1 : Math.max(1, chat.length - requested + 1);
  result.end = chat.length;
  result.empty = false;

  for (let floor = result.start; floor <= result.end; floor += 1) {
    const message = chat[floor - 1];
    if (!isAssistantChatMessage(message)) {
      // 不是 assistant 楼层（用户楼层 / 系统楼层）一律跳过：不读取、不入库。
      result.skippedUser += 1;
      continue;
    }
    result.scanned += 1;
    const captured = captureAssistantMessageText(message.mes, {
      floor,
      date: chatMessageDate(message),
    });
    result.parsed += captured.parsed;
    result.added += captured.added;
    result.updated += captured.updated;
  }
  return result;
}

/** 总账里当前的冲突组（供消息管理顶部提示 / 冲突弹窗）。 */
export function listMessageConflicts(): ConflictGroup[] {
  const candidates = getMessageRecords().map((record, index) => ({
    id: record.id,
    conversationName: record.conversationName,
    sender: record.sender,
    kind: record.kind,
    dateTime: record.dateTime,
    order: index,
  }));
  return findConflicts(candidates);
}

export interface ResolveStoredConflictResult {
  ok: boolean;
  error?: string;
  /** 实际改动的条数。 */
  changed: number;
}

/**
 * 按用户给定顺序解决一组冲突：第一条不动，其余顺延到不冲突的秒，并重算编号。
 * - 编号是全插件唯一键（会话内容靠编号定位），所以同时更新 id 与 time/dateTime；
 * - 其它会话、其它楼层的记录不受影响；
 * - 只做本地总账调整，不改酒馆聊天正文（与删除策略一致）。
 */
export function resolveMessageConflict(groupKey: string, orderedIds: readonly string[]): ResolveStoredConflictResult {
  const state = ensureMessagesState();
  if (!state) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。', changed: 0 };

  const conflicts = listMessageConflicts();
  const group = conflicts.find(item => item.key === groupKey);
  if (!group) return { ok: false, error: '这组冲突已经不存在了（可能已被重新扫描或删除）。', changed: 0 };

  const occupied = new Set<string>();
  for (const record of getMessageRecords()) {
    if (!group.ids.includes(record.id)) occupied.add(record.id);
  }

  const plan = planConflictResolution(group, orderedIds, occupied);
  if (!plan.ok) return { ok: false, error: plan.error ?? '排序失败。', changed: 0 };
  if (plan.changed.length === 0) return { ok: true, changed: 0 };

  const byNewId = new Map(plan.changed.map(item => [item.id, item]));
  const raw = readRawRecords();
  let changed = 0;
  for (const item of raw) {
    const record = normalizeStoredMessage(item);
    if (record === null) continue;
    const patch = byNewId.get(record.id);
    if (patch === undefined) continue;
    const target = item as Record<string, unknown>;
    target.id = patch.newId;
    target.dateTime = patch.dateTime;
    target.time = patch.time;
    changed += 1;
  }

  if (changed > 0) {
    // 新编号可能与已删除墓碑重复，这里同步清掉，避免刚排好的消息被当成已删除。
    const state2 = ensureMessagesState();
    if (state2) {
      const ignored = readIgnoredIds();
      for (const item of plan.changed) ignored.delete(item.newId);
      const next = [...ignored];
      if (next.length > 0) state2.ignoredIds = next;
      else delete state2.ignoredIds;
    }
    scheduleSave();
  }
  return { ok: true, changed };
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

  // 酒馆用户楼层真的发出去了：把“已展开到酒馆”的本地气泡升级成“已发送到酒馆”。
  // 只改本地气泡状态；用户楼层内容依旧不进手机总账。
  try {
    unsubscribers.push(
      onTavernEvent('MESSAGE_SENT', () => {
        try {
          markExpandedBubblesSent();
        } catch (error) {
          console.warn('[小手机] 处理消息已发送状态失败：', error);
        }
      }),
    );
  } catch (error) {
    console.warn('[小手机] 无法订阅酒馆事件 MESSAGE_SENT：', error);
  }

  try {
    unsubscribers.push(
      onTavernEvent('CHAT_CHANGED', () => {
        try {
          rescanRecentAssistantMessages(readHistoryReadCount());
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
  chatId?: string;
  id: string;
  kind: ConversationKind;
  conversationName: string;
  text: string;
  createdAt: number;
  /** 本机真实录音生成的临时音频地址（blob:），仅当次页面内可回放；不持久化、不展开给 AI。 */
  audioUrl?: string;
  /** V0.2：会话的聊天编号（4 位 hex）；展开文本用它让 AI 转写成同编号块。 */
  chatCode?: string;
  /** V0.2：发送时刻的展示时间（HH:mm），写入展开文本头行。 */
  sentTime?: string;
}

/** 手机上立即显示的本地气泡（仅内存，不写 phoneStore / 角色卡）。 */
export interface LocalOutgoingBubble {
  chatId?: string;
  id: string;
  kind: ConversationKind;
  conversationName: string;
  text: string;
  createdAt: number;
  /** 本机真实录音的临时音频地址（blob:），仅内存；刷新后回退为无音频的语音条。 */
  audioUrl?: string;
  /**
   * pending  手机里点了发送、酒馆输入栏还是 (编号)，尚未展开
   * expanded 酒馆发送键/回车时已把 (编号) 展开成完整文本，但还没收到酒馆确认发出
   * sent     已收到酒馆 MESSAGE_SENT：用户楼层真的发出去了
   */
  status: 'pending' | 'expanded' | 'sent';
}

/** 内存 outbox：18 位编号 -> 预发送内容。 */
const outbox = new Map<string, OutboxEntry>();

/**
 * 预发送队列的会话级持久化（sessionStorage，仅当前标签页；刷新不清、关标签页清空）。
 * 解决：在手机里点了发送（输入栏已有 `(编号)`）后，如果先刷新/重载页面，
 * 内存队列丢失，输入栏里的编号没法再展开。刷新后队列和待发送气泡都还在，
 * 点酒馆发送键/回车依旧能展开。
 */
export const OUTBOX_STORAGE_KEY = 'smallphone_outbox_v1';

function persistOutbox(): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (outbox.size === 0) {
      sessionStorage.removeItem(OUTBOX_STORAGE_KEY);
      return;
    }
    // 音频地址是浏览器本次会话的 blob: URL，刷新后失效，且 data:audio 可能很大：
    // 只持久化预发送正文 / 编号 / 会话，不持久化音频。
    const persisted = [...outbox.values()].map(entry => {
      const { audioUrl: _audioUrl, ...rest } = entry;
      return rest;
    });
    sessionStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // 无存储权限 / 配额满：只是不能跨刷新保留，不影响本次预发送。
  }
}function isOutboxEntryShape(value: unknown): value is OutboxEntry {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' && isValidAnyMessageId(item.id) &&
    (item.kind === 'private' || item.kind === 'group') &&
    typeof item.conversationName === 'string' && item.conversationName !== '' &&
    typeof item.text === 'string' && item.text !== '' &&
    typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
  );
}

/** 从 sessionStorage 还原上一次的预发送队列和待发送气泡（刷新后继续可用）。 */
export function restoreTransientMessagesFromStorage(): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    const raw = sessionStorage.getItem(OUTBOX_STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    outbox.clear();
    resetLocalBubbles();
    for (const item of parsed) {
      if (!isOutboxEntryShape(item)) continue;
      const entry: OutboxEntry = {
        id: item.id,
        chatId: item.chatId,
        kind: item.kind,
        conversationName: item.conversationName,
        text: item.text,
        createdAt: item.createdAt,
      };
      outbox.set(entry.id, entry);
      if (!localOutgoingBubbles.some(bubble => bubble.id === entry.id)) {
        localOutgoingBubbles.push({
          id: entry.id,
          chatId: entry.chatId,
          kind: entry.kind,
          conversationName: entry.conversationName,
          text: entry.text,
          createdAt: entry.createdAt,
          status: 'pending',
        });
      }
    }
  } catch {
    // 损坏的缓存直接忽略
  }
}

/** 本地气泡列表（reactive，仅本次页面生命周期）。 */
export const localOutgoingBubbles = reactive<LocalOutgoingBubble[]>([]);

/** 当前会话的本地未保存气泡。 */
export function getLocalOutgoingBubbles(
  kind: ConversationKind,
  conversationName: string,
): LocalOutgoingBubble[] {
  const chatId = readChatId();
  return localOutgoingBubbles.filter(
    bubble => (!bubble.chatId || bubble.chatId === chatId) && bubble.kind === kind && bubble.conversationName === conversationName,
  );
}

/**
 * 清理界面上的本地气泡：只移除已经展开/不再在预发送队列里的；
 * 仍在 outbox 里的待发送气泡保留（切卡、刷新恢复时不能把还挂在输入栏上的
 * `(编号)` 对应气泡弄丢）。
 */
export function resetLocalBubbles(): void {
  for (let index = localOutgoingBubbles.length - 1; index >= 0; index -= 1) {
    const bubble = localOutgoingBubbles[index]!;
    if (!outbox.has(bubble.id)) localOutgoingBubbles.splice(index, 1);
  }
}

/** 清空全部临时状态（测试 / 极端情况下用）。 */
export function resetTransientMessages(): void {
  outbox.clear();
  resetLocalBubbles();
  persistOutbox();
}

/** 只供测试/排查：某个编号是否仍在 outbox 中。 */
export function hasOutboxEntry(id: string): boolean {
  return outbox.has(id);
}

/** 只供测试/排查：当前 outbox 条数。 */
export function getOutboxSize(): number {
  return outbox.size;
}

/**
 * 酒馆真正发出用户楼层（MESSAGE_SENT 事件）时调用：
 * - 把所有已展开的本地气泡标成已发送；
 * - **手机自己保存一份用户预发送消息**（20 位编号 + 与正文 `<phone_message>` 块同格式的副本；
 *   不写入消息总账 records / 角色卡数据，只存本机 localStorage，见 outgoing-store.ts）；
 * - 待发送（输入栏还挂着编号）的气泡不受影响；返回本次标记的数量。
 *
 * @param userFloorIndex 酒馆 MESSAGE_SENT 传的用户楼层下标（0 基）；缺省用当前 chat 长度。
 */
export function markExpandedBubblesSent(userFloorIndex?: number, only?: Set<string>): number {
  let count = 0;
  let chatLength = 0;
  let chatId = '';
  try {
    const context = getContext() as unknown as { chat?: unknown[]; chatId?: string };
    chatLength = Array.isArray(context.chat) ? context.chat.length : 0;
    chatId = readChatId();
  } catch {
    chatLength = 0;
  }
  const avatar = phoneStore.character?.avatar ?? '';
  for (const bubble of localOutgoingBubbles) {
    if ((bubble.chatId && bubble.chatId !== chatId) || bubble.status !== 'expanded' || (only && !only.has(bubble.id))) continue;
    bubble.status = 'sent';
    count += 1;
    // 手机自己保存一份：只有 20 位编号（V0.2）才保存；旧 18 位预发送没有副本。
    if (!isValidMessageId20(bubble.id)) continue;
    const decoded = decodeMessageId20(bubble.id);
    if (decoded === null) continue;
    const floor = typeof userFloorIndex === 'number' && Number.isFinite(userFloorIndex) && userFloorIndex >= 0
      ? Math.floor(userFloorIndex) + 1
      : Math.max(chatLength, decoded.floor);
    try {
      saveSentUserMessage({
        id: bubble.id,
        chatCode: decoded.chatHex,
        kind: bubble.kind,
        conversationName: bubble.conversationName,
        text: bubble.text,
        time: decoded.time,
        dateTime: decoded.dateTime,
        floor,
        createdAt: bubble.createdAt,
        avatar,
        chatId,
      });
    } catch (error) {
      console.warn('[小手机] 保存用户预发送消息副本失败：', error);
    }
  }
  return count;
}

/** 手动回复成功后，仅消费请求开始时选中的编号。 */
export function finishPhoneBatch(ids: Set<string>): void {
  const textarea = typeof document === 'undefined' ? null : document.querySelector<HTMLTextAreaElement>('#send_textarea');
  let draft = textarea?.value ?? '';
  for (const id of ids) draft = draft.split(formatPrefillCode(id)).join('');
  if (textarea && draft !== textarea.value) setTextareaValue(textarea, draft.trim() ? draft : '');
  for (const bubble of localOutgoingBubbles) {
    if (ids.has(bubble.id) && outbox.delete(bubble.id)) bubble.status = 'expanded';
  }
  markExpandedBubblesSent(undefined, ids);
  persistOutbox();
}

export interface RecallOutgoingResult {
  ok: boolean;
  error?: string;
  id?: string;
}

/**
 * 撤回一条「还挂在酒馆输入栏里、尚未展开」的预发送消息（旧版撤回/反悔）：
 * - 从酒馆输入栏删掉它的 `(编号)`；如果输入栏里还有别人的编号/手打文字则保留，并整理多余空白；
 * - 从临时预发送队列、sessionStorage、本地待发送气泡里移除它；
 * - 已展开到输入栏（expanded）或已发送（sent）的气泡不能再这样撤回，返回 ok:false 与原因；
 * - 不会碰酒馆聊天记录、不写手机消息总账。
 */
export function recallOutgoingMessage(id: string): RecallOutgoingResult {
  if (typeof id !== 'string' || !isValidAnyMessageId(id)) return { ok: false, error: '消息编号无效。' };
  const entry = outbox.get(id);
  if (entry === undefined) {
    const bubble = localOutgoingBubbles.find(item => item.id === id);
    if (bubble) return { ok: false, error: '这条消息已经展开到酒馆输入栏了，不能在手机里撤回。' };
    return { ok: false, error: '没有找到这条待发送消息（可能已发送或页面已刷新）。' };
  }

  // 先改酒馆输入栏；改失败就整体放弃，保持队列与输入栏一致。
  try {
    if (typeof document !== 'undefined') {
      const textarea = document.querySelector<HTMLTextAreaElement>('#send_textarea');
      if (textarea && typeof textarea.value === 'string' && textarea.value.includes(formatPrefillCode(id))) {
        let next = textarea.value.split(formatPrefillCode(id)).join('');
        next = next.trim() === '' ? '' : next.replace(/\s+$/, '');
        setTextareaValue(textarea, next);
      }
    }
  } catch (error) {
    return { ok: false, error: `无法更新酒馆输入栏：${errorText(error)}` };
  }

  outbox.delete(id);
  const bubbleIndex = localOutgoingBubbles.findIndex(item => item.id === id);
  if (bubbleIndex >= 0) localOutgoingBubbles.splice(bubbleIndex, 1);
  persistOutbox();
  return { ok: true, id };
}

function errorText(error: unknown): string {
  return error instanceof Error && error.message ? error.message : String(error ?? '未知错误');
}

/**
 * 生成「我」发出的手机消息编号（V0.2 §2.6：20 位编号 = 楼层 + 时间 + 聊天编号）：
 * - 楼层 = 当前聊天楼层数 + 1（对应即将发出的用户楼层）；
 * - 聊天编号 = 会话注册表里该聊天的编号（没有则分配并登记，编号分配后不变）；
 * - 时间取本机当前墙上时间（与对应酒馆用户楼层的发送时刻接近）。
 *
 * 同一秒/同一聊天可能撞编号：顺延 1 秒直到不冲突（不改变楼层与聊天编号）。
 */
export function createOutgoingMessageId(now: Date = new Date(), conversation?: { kind: ConversationKind; name: string }): string {
  let chatLength = 0;
  try {
    const context = getContext();
    chatLength = Array.isArray(context.chat) ? context.chat.length : 0;
  } catch {
    chatLength = 0;
  }
  const maxFloor = 0xffff;
  const floor = Math.min(Math.max(Math.floor(chatLength) + 1, 1), maxFloor);

  // 会话聊天编号：注册表分配（只登记编号映射，不新建联系人/群）。
  let chatCodeNum: number | null = null;
  const state = phoneStore.state;
  if (state && conversation && conversation.name.trim() !== '') {
    const upsert = upsertChatEntry(state, {
      kind: conversation.kind === 'group' ? 'group' : 'private',
      name: conversation.name,
      perspective: '00',
    });
    if (upsert.ok && upsert.entry) {
      chatCodeNum = parseInt(upsert.entry.chatCode, 16);
    }
  }

  let candidateTime = now.getTime();
  let id: string;
  if (chatCodeNum !== null) {
    if (conversation) {
      const previous = [
        ...getConversationRecords(conversation.kind, conversation.name),
        ...getSentUserMessagesForChat(phoneStore.character?.avatar ?? '').filter(m => m.kind === conversation.kind && m.conversationName === conversation.name),
      ];
      for (const message of previous) {
        const stamp = Date.parse(message.dateTime.replace(' ', 'T'));
        if (Number.isFinite(stamp)) candidateTime = Math.max(candidateTime, stamp + 1000);
      }
    }
    id = encodeMessageId20({ dateTime: new Date(candidateTime), floor, chatCode: chatCodeNum });
    for (let attempt = 0; attempt < 120 && (outbox.has(id) || localOutgoingBubbles.some(bubble => bubble.id === id)); attempt += 1) {
      candidateTime += 1000;
      id = encodeMessageId20({ dateTime: new Date(candidateTime), floor, chatCode: chatCodeNum });
    }
    return id;
  }

  // 拿不到聊天编号（无状态/测试环境）：退回旧 18 位（角色码 00=我），保证不炸。
  id = encodeMessageId({ dateTime: new Date(candidateTime), floor, roleCode: 0 });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const inUse = outbox.has(id) || localOutgoingBubbles.some(bubble => bubble.id === id);
    if (!inUse) break;
    candidateTime += 1000;
    id = encodeMessageId({ dateTime: new Date(candidateTime), floor, roleCode: 0 });
  }
  return id;
}

/**
 * 把 outbox 条目展开成给 AI 看的可读「我发出的手机消息」文本。
 *
 * V0.2（§2.6 / §9.4）：预发送展开文本保持**纯文本**（不用标签，不会被提示词隐藏剥掉），
 * 但每条自带 20 位编号（行首 `20位编号 正文`），AI 因此能看到我发了什么，并按
 * 「复述转写（强制）」规则原样转写成 `<phone_message>` 块（头行 + 00:正文 行，沿用原编号）：
 *
 *   【我发出的手机消息】
 *   私聊:0007 主视角:00 时间:21:34
 *   00022509052134000007 00:正文
 *
 * 旧 18 位编号的挂起条目（升级前遗留）保持旧格式展开。
 */
export function formatOutgoingMessage(
  entry: Pick<OutboxEntry, 'id' | 'kind' | 'conversationName' | 'text'> & Partial<Pick<OutboxEntry, 'chatCode' | 'sentTime'>>,
): string {
  const header = '【我发出的手机消息】';
  if (isValidMessageId20(entry.id) && entry.chatCode !== undefined && entry.chatCode !== '') {
    const time = entry.sentTime ?? '';
    const head = entry.kind === 'group' ? '群聊' : '私聊';
    const lines = [header, `${head}:${entry.chatCode} 主视角:00${time !== '' ? ` 时间:${time}` : ''}`];
    lines.push(`${entry.id} 00:${entry.text}`);
    return lines.join('\n');
  }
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

export interface SendPhoneMessageOptions {
  /**
   * 可选：本机真实录音的临时音频地址（blob:）。只用于本地语音条回放；
   * 不会写进 outbox 展开文本、不会持久化、不算进消息总账。
   */
  audioUrl?: string;
}

/** 预发送编码在酒馆输入栏里的写法：一个 20 位（或旧 18 位）编号包在一对圆括号里，可连续多个。 */
export function formatPrefillCode(id: string): string {
  return `(${id})`;
}

/** 只包含一个或多个预发送编码的输入栏文本？ */
function isOnlyPrefillCodes(value: string): boolean {
  return /^\s*(?:\([0-9A-F]{20}\)\s*|\([0-9A-F]{18}\)\s*)+$/.test(value);
}

/**
 * 把新生成的预发送编码追加到酒馆输入栏：
 * - 空输入栏：`(编号)`；
 * - 输入栏里已经全是预发送编码：直接接着写，得到 `(编号1)(编号2)`；
 * - 用户自己敲了文字：另起一行追加 `(编号)`，不覆盖用户文字。
 */
export function appendPrefillCode(currentValue: string, id: string): string {
  const token = formatPrefillCode(id);
  const existing = typeof currentValue === 'string' ? currentValue : '';
  if (existing.trim() === '') return token;
  if (isOnlyPrefillCodes(existing)) return `${existing.replace(/\s+$/, '')}${token}`;
  return `${existing.replace(/\s+$/, '')}\n${token}`;
}

/**
 * 手机里点「发送」：
 * 1. 生成 18 位编号（角色码 00=我，楼层=chat.length+1）；
 * 2. 写入内存 outbox，并把 `(编号)` 追加到 `#send_textarea`（已有预发送编码时不覆盖，
 *    多个编码按 `(编号1)(编号2)` 排列；派发 input/change）；
 * 3. 清空由调用方负责；本地气泡立即加入本次会话的临时列表。
 *
 * 不写 phoneStore、不写角色卡、不碰聊天记录。
 */
export function sendPhoneMessage(
  kind: ConversationKind,
  conversationName: string,
  rawText: string,
  options: SendPhoneMessageOptions = {},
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
  let sentTime = '';
  try {
    const now = new Date();
    sentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    id = createOutgoingMessageId(now, { kind, name: conversationName });
  } catch (error) {
    return { ok: false, error: `生成消息编号失败：${errorText(error)}` };
  }

  // 同一个编号在一秒内理论上可能重复（连续快速发送）。
  // Map 会覆盖旧条目，界面上以最后一次为准；这里仍然保留旧条目对应的本地气泡。
  const createdAt = Date.now();
  // 语音/图片的正文就是规范化标记文本（`[语音 N秒] 转写` / `[图片：描述](url)`），
  // 本地气泡与展开到酒馆的文案共用同一份 text；audioUrl 只给本地气泡回放用。
  const audioUrl = isSafeAudioUrl(options.audioUrl) ? options.audioUrl.trim() : '';
  const chatCode = isValidMessageId20(id) ? decodeMessageId20(id)?.chatHex : undefined;
  outbox.set(id, {
    chatId: readChatId(),
    id,
    kind,
    conversationName,
    text,
    createdAt,
    ...(audioUrl !== '' ? { audioUrl } : {}),
    ...(chatCode !== undefined ? { chatCode } : {}),
    ...(sentTime !== '' ? { sentTime } : {}),
  });

  // outbox 只用于临时预发送，做一个温和的上限，避免页面长时间不刷新时无限增长。
  const OUTBOX_LIMIT = 100;
  while (outbox.size > OUTBOX_LIMIT) {
    const oldest = outbox.keys().next().value as string | undefined;
    if (oldest === undefined) break;
    outbox.delete(oldest);
  }
  persistOutbox();

  try {
    setTextareaValue(textarea, appendPrefillCode(textarea.value, id));
  } catch (error) {
    outbox.delete(id);
    persistOutbox();
    return { ok: false, error: `无法写入酒馆输入栏：${errorText(error)}` };
  }

  localOutgoingBubbles.push({
    chatId: readChatId(),
    id,
    kind,
    conversationName,
    text,
    createdAt,
    ...(audioUrl !== '' ? { audioUrl } : {}),
    status: 'pending',
  });

  return { ok: true, id };
}

const PREFILL_TOKEN_RE = /\(([0-9A-F]{20}|[0-9A-F]{18})\)/g;

/**
 * 把酒馆输入栏里的每个 `(18位编号)` 就地替换成对应的可读消息文本。
 *
 * - 支持一个或多个编码：`(编号1)(编号2)` → 完整消息1 + 空行 + 完整消息2；
 * - 用户自己敲的普通文字原样保留，与展开出来的消息之间用空行隔开；
 * - 不在 outbox 里的 `(内容)` 或普通文本完全不动；
 * - 被展开的编码会从 outbox 删除，对应本地气泡标记为已展开；
 * - 只替换文本并派发 input/change，不阻止酒馆后续的发送。
 *
 * 返回是否发生了替换；没有任何可展开的编码时返回 false 且不动输入栏。
 */
export function expandOutboxTextareaIfNeeded(
  textarea: HTMLTextAreaElement | null | undefined,
): boolean {
  if (!textarea || typeof textarea.value !== 'string') return false;
  const raw = textarea.value;
  if (raw.trim() === '') return false;

  const expandedEntries: OutboxEntry[] = [];
  PREFILL_TOKEN_RE.lastIndex = 0;
  const marked = raw.replace(PREFILL_TOKEN_RE, (whole: string, id: string): string => {
    const entry = outbox.get(id);
    if (!entry || (entry.chatId && entry.chatId !== readChatId())) return whole;
    // 同一个编号在输入栏里出现多次也只展开一次；后面的重复保留原样。
    if (expandedEntries.some(item => item.id === id)) return whole;
    expandedEntries.push(entry);
    return `\u0001${expandedEntries.length - 1}\u0001`;
  });
  if (expandedEntries.length === 0) return false;

  const marker = /\u0001(\d+)\u0001/g;
  let result = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = marker.exec(marked)) !== null) {
    const entry = expandedEntries[Number(match[1])]!;
    const message = formatOutgoingMessage(entry);
    const before = marked.slice(lastIndex, match.index);
    if (before === '') {
      if (result !== '') result += '\n\n';
    } else if (/^\s+$/.test(before)) {
      if (result !== '') result += '\n\n';
      else result += before;
    } else {
      result += before;
      result = `${result.replace(/\s+$/, '')}\n\n`;
    }
    result += message;
    lastIndex = marker.lastIndex;
  }
  const tail = marked.slice(lastIndex);
  if (tail !== '') {
    if (!/^\s+$/.test(tail)) {
      if (result !== '') result += '\n\n';
      result += tail.replace(/^\s+/, '');
    }
  }

  setTextareaValue(textarea, result);
  for (const entry of expandedEntries) {
    outbox.delete(entry.id);
    const bubble = localOutgoingBubbles.find(item => item.id === entry.id);
    if (bubble) bubble.status = 'expanded';
  }
  persistOutbox();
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

// 页面刷新后：从 sessionStorage 恢复预发送队列与待发送气泡（仅浏览器环境）。
if (typeof window !== 'undefined' && typeof sessionStorage !== 'undefined') {
  try {
    restoreTransientMessagesFromStorage();
  } catch {
    // 存储不可用或内容损坏：忽略，不影响正常使用。
  }
}
