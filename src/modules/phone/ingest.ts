/**
 * 电话 AI 内容块 ingest：`<phone_module type="call">`。
 *
 * 旧版同一个 `call` 类型有两种载荷：
 * 1. 通话记录 / 联系人：`{ calls: [...] }`、`{ records: [...] }`、`{ contacts: [...] }` 等
 * 2. 通话中对白：`{ name, thought, content }`（旧版用来传 AI 的通话内容）
 * 两种都兼容：前者合并进联系人 / 通话历史，后者存进 state.dialogues，
 * 并在联系人详情、通话界面、通话记录页里展示（不作为已拨出的本地通话记录）。
 *
 * 幂等：同一 blockHash 只应用一次；重复调用不会重复追加联系人 / 记录 / 对白。
 *
 * 来源：每次 ingest 都把真实上下文 { chatId, floor, blockHash } 写到新建/更新的
 * 联系人、通话记录、对白上（`sourceRef`），不信任 AI payload 里的来源字段；
 * 同一聊天同一楼层重新生成时由 `resetPhoneSource` 按 `sourceRef` 清除上一版 AI 数据。
 */
import { getModuleState, setModuleState, type CardState } from '../../core/card-state';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  createInitialPhoneState,
  normalizePhoneState,
  type CallDialogue,
  type CallDirection,
  type CallRecord,
  type CallStatus,
  type PhoneExtraContact,
  type PhoneState,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

const HASH_LIMIT = 120;

const RECORD_DIRECT_KEYS = [
  'calls', 'records', 'history', 'callHistory', 'call_history', 'callRecords', 'call_records', 'callLogs', 'logs', 'log',
  'contacts', 'contact', 'people', 'friends', 'addressBook', 'dialogues', 'callDialogues',
  'name', 'contactName', 'character', 'thought', 'content', 'duration', 'status', 'direction',
  'startedAt', 'callTime', 'endedAt', 'number', 'phone', 'note', 'emotion', 'time', 'date', 'timestamp',
];
const NESTED_KEYS = ['data', 'result', 'call', 'payload', 'phone', 'phone_module', 'phoneModule', 'output', 'body', 'snapshot', 'tools'];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function pick(item: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const value = text(item[key]);
    if (value) return value;
  }
  return '';
}

function tryParseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!/^[\[{]/.test(trimmed)) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function finiteOr(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  return Number.isFinite(num) ? num : fallback;
}

function hashOf(input: string): number {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function hashString(input: string): string {
  return hashOf(input).toString(16).padStart(8, '0');
}

function toList(value: unknown): unknown[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value;
  return [value];
}

/** 从任意 AI 数据里找出 call 数据本体（容错嵌套与 JSON 字符串）。 */
export function extractCallPayload(raw: unknown, depth = 0): UnknownRecord | null {
  if (depth > 5) return null;
  const parsed = tryParseJson(raw);
  if (!isRecord(parsed)) return null;
  if (RECORD_DIRECT_KEYS.some(key => key in parsed)) return parsed;
  for (const key of NESTED_KEYS) {
    if (!(key in parsed)) continue;
    const candidate = extractCallPayload(parsed[key], depth + 1);
    if (candidate) return candidate;
  }
  return null;
}

/** 解析时长：秒数、`mm:ss`、`hh:mm:ss`、`1分30秒`、`5秒` 等。无法识别返回 null。 */
export function parseCallDuration(raw: unknown): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return Number.isFinite(raw) ? 0 : null;
    // 数字默认按秒；超过 1 小时（3600）的数字视为毫秒（部分旧工具会输出毫秒时长）。
    return Math.round(raw > 3600 ? raw / 1000 : raw);
  }
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value) return null;
  if (/^\d+(?:\.\d+)?$/.test(value)) return parseCallDuration(Number(value));
  const clock = value.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (clock) {
    if (clock[3] !== undefined) {
      return Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
    }
    return Number(clock[1]) * 60 + Number(clock[2]);
  }
  if (/^\d{1,2}:\d{2}:\d{2}$/.test(value)) {
    const parts = value.split(':').map(Number);
    return parts[0]! * 3600 + parts[1]! * 60 + parts[2]!;
  }
  let total = 0;
  let matched = false;
  for (const match of value.matchAll(/(\d+(?:\.\d+)?)\s*(小时|时|分钟|分|秒)/g)) {
    matched = true;
    const amount = Number(match[1]);
    const unit = match[2]!;
    if (unit.includes('时')) total += amount * 3600;
    else if (unit.includes('分')) total += amount * 60;
    else total += amount;
  }
  if (matched) return Math.round(total);
  return null;
}

/** 解析毫秒时间戳：支持数字（秒/毫秒）、数字字符串、常见日期时间字符串。 */
export function parseCallTimestamp(raw: unknown): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return null;
    if (raw > 1e11) return Math.round(raw);
    if (raw > 1e8) return Math.round(raw * 1000);
    return Math.round(raw);
  }
  if (typeof raw !== 'string') return null;
  let value = raw.trim();
  if (!value) return null;
  if (/^\d{10,13}$/.test(value)) return parseCallTimestamp(Number(value));
  value = value.replace(/年/g, '-').replace(/月/g, '-').replace(/日/g, ' ').replace(/时/g, ':').replace(/点/g, ':').replace(/分/g, ':').replace(/秒/g, '').trim();
  value = value.replace(/\s+/g, ' ').replace(/:\s*$/, '');
  const direct = Date.parse(value);
  if (Number.isFinite(direct)) return direct;
  // 中文日期 "2026-12-24 08:30" 已替换为可解析格式；ISO 风格再试一次。
  const iso = value.replace(' ', 'T');
  const isoParsed = Date.parse(iso);
  if (Number.isFinite(isoParsed)) return isoParsed;
  return null;
}

function normalizeDirection(raw: unknown, fallback: CallDirection = 'outgoing'): CallDirection {
  if (typeof raw !== 'string') return fallback;
  const value = raw.trim().toLowerCase();
  if (!value) return fallback;
  if (/(incoming|inbound|呼入|来电|接入|被叫)/.test(value)) return 'incoming';
  if (/(outgoing|outbound|呼出|拨打|主叫|去电)/.test(value)) return 'outgoing';
  if (/(missed|未接)/.test(value)) return 'missed';
  return fallback;
}

function normalizeStatus(raw: unknown, duration: number | null, direction: CallDirection): CallStatus {
  if (typeof raw === 'string') {
    const value = raw.trim().toLowerCase();
    if (value) {
      // 先判否定状态，避免「未接通」被「接通」误命中。
      if (/(declined|rejected|拒接|已拒绝|拒绝)/.test(value)) return 'declined';
      if (/(missed|未接来电|未接听)/.test(value)) return 'missed';
      if (/(cancel|cancelled|canceled|取消|未接通|未拨通|挂断未接|失败|failed|error)/.test(value)) return 'cancelled';
      if (/(connected|completed|answered|success|接通|已接通|成功|完成)/.test(value)) return 'connected';
      if (/(unknown|未知)/.test(value)) return 'unknown';
    }
  }
  if (typeof raw === 'boolean') return raw ? 'connected' : 'missed';
  if (duration !== null && duration > 0) return 'connected';
  if (direction === 'incoming' || direction === 'missed') return 'missed';
  return 'unknown';
}

function contactNameOf(record: UnknownRecord): string {
  const contact = record.contact;
  if (isRecord(contact)) {
    const nested = pick(contact, ['name', 'nickname', 'displayName', 'title', 'character', '姓名']);
    if (nested) return nested;
  }
  const contactName = pick(record, ['contactName', 'contact_name', 'name', 'character', 'target', 'caller', 'peer', 'who', '联系人', '姓名']);
  if (contactName) return contactName;
  const contactText = typeof contact === 'string' ? contact.trim() : '';
  return contactText;
}

function recordLooksDialogue(record: UnknownRecord): boolean {
  const hasThought = text(record.thought) !== '';
  if (!hasThought) return false;
  const callish = ['duration', 'status', 'direction', 'startedAt', 'callTime', 'endedAt', 'records', 'calls'].some(key => key in record);
  return !callish;
}

function recordLooksCallish(record: UnknownRecord): boolean {
  return ['duration', 'status', 'direction', 'startedAt', 'callTime', 'endedAt', 'time', 'date', 'timestamp', 'number', 'phone', 'note', 'emotion']
    .some(key => key in record);
}

function payloadHasStructuredLists(payload: UnknownRecord): boolean {
  return ['calls', 'records', 'history', 'callHistory', 'call_history', 'callRecords', 'call_records', 'callLogs', 'logs', 'log', 'contacts', 'contact', 'people', 'friends', 'addressBook', 'dialogues', 'callDialogues']
    .some(key => key in payload);
}

/** 真实来源只由 ingest 上下文构造，绝不复用 AI payload 自带的 sourceRef。 */
function sourceRefOf(context: PhoneAppIngestContext): AiContentSource {
  return { chatId: context.chatId, floor: context.floor ?? null, blockHash: context.blockHash };
}

function contactFromRaw(raw: unknown, now: number, sourceRef: AiContentSource): PhoneExtraContact | null {
  if (typeof raw === 'string') {
    const value = raw.trim();
    if (!value) return null;
    const isPhone = /^[+\d][\d\s-]{3,}$/.test(value);
    return {
      id: `ai-contact-${hashString(value)}`,
      name: isPhone ? value : value,
      nickname: '',
      avatar: '',
      email: '',
      phone: isPhone ? value : '',
      source: 'ai',
      sourceRef: { ...sourceRef },
      createdAt: now,
    };
  }
  if (!isRecord(raw)) return null;
  const name = pick(raw, ['name', 'title', 'character', 'displayName', '姓名']);
  const nickname = pick(raw, ['nickname', 'nick', 'alias', '昵称']);
  const phone = pick(raw, ['phone', 'number', 'mobile', 'tel', 'telephone', '号码', '电话']);
  const email = pick(raw, ['email', 'mail', '邮箱']);
  if (!name && !nickname && !phone && !email) return null;
  const id = pick(raw, ['id', 'contactId']);
  return {
    id: id || `ai-contact-${hashString(`${name}|${nickname}|${phone}|${email}`)}`,
    name: name || nickname || phone || email,
    nickname,
    avatar: pick(raw, ['avatar', 'avatarUrl', 'image', '头像']),
    email,
    phone,
    source: 'ai',
    sourceRef: { ...sourceRef },
    createdAt: now,
  };
}

function dialogueFromRaw(raw: unknown, fallbackTimestamp: number, sourceRef: AiContentSource, canName = true): CallDialogue | null {
  if (typeof raw === 'string') {
    const content = raw.trim();
    if (!content) return null;
    return {
      id: `dialogue-${hashString(`||${content}|${fallbackTimestamp}`)}`,
      name: canName ? '未知联系人' : '',
      thought: '',
      content,
      timestamp: fallbackTimestamp,
      sourceRef: { ...sourceRef },
    };
  }
  if (!isRecord(raw)) return null;
  const name = pick(raw, ['name', 'contactName', 'contact', 'character', 'target', '谁', '姓名', '联系人']);
  const thought = pick(raw, ['thought', 'inner', '内心']);
  const content = pick(raw, ['content', 'c', 'text', 'message', 'dialogue', 'reply', 'speech']);
  if (!name && !content && !thought) return null;
  const timestamp = parseCallTimestamp(raw.timestamp ?? raw.startedAt ?? raw.time ?? raw.date) ?? fallbackTimestamp;
  return {
    id: pick(raw, ['id']) || `dialogue-${hashString(`${name}|${thought}|${content}|${timestamp}`)}`,
    name: name || '未知联系人',
    thought: thought.slice(0, 800),
    content: content.slice(0, 800),
    timestamp,
    sourceRef: { ...sourceRef },
  };
}

function recordFromRaw(
  raw: unknown,
  context: PhoneAppIngestContext,
  fallbackTimestamp: number,
): CallRecord | null {
  if (!isRecord(raw)) return null;
  const contactName = contactNameOf(raw);
  if (!contactName) return null;
  const contact = isRecord(raw.contact) ? raw.contact : {};
  const number = pick(raw, ['number', 'phone', 'mobile', 'tel', '号码', '电话']) || pick(contact, ['phone', 'number', 'mobile', 'tel']);
  const direction = normalizeDirection(raw.direction ?? raw.type ?? contact.direction, 'outgoing');

  // 时间：显式毫秒/日期 > date+time > 仅 time（用上下文时间戳的日期补全） > 上下文时间戳。
  let startedAt = parseCallTimestamp(raw.startedAt ?? raw.callTime ?? raw.beginTime ?? raw.timestamp ?? raw.dateTime ?? raw.time ?? raw.date);
  if (startedAt === null) {
    const datePart = text(raw.date);
    const timePart = text(raw.time);
    if (datePart || timePart) {
      const combined = parseCallTimestamp(`${datePart} ${timePart}`.trim());
      if (combined !== null) startedAt = combined;
      else if (timePart) {
        const clock = timePart.match(/^(\d{1,2})[:：](\d{2})$/);
        if (clock) {
          const date = new Date(fallbackTimestamp);
          date.setHours(Number(clock[1]), Number(clock[2]), 0, 0);
          startedAt = date.getTime();
        }
      }
    }
  }
  if (startedAt === null) startedAt = fallbackTimestamp;

  const parsedDuration = parseCallDuration(raw.duration ?? raw.callDuration ?? raw.length);
  const duration = parsedDuration === null ? 0 : parsedDuration;
  const status = normalizeStatus(raw.status ?? raw.state ?? raw.result ?? raw.connected, parsedDuration, direction);
  const endedAt = parseCallTimestamp(raw.endedAt ?? raw.endTime ?? raw.endTimeStamp) ?? startedAt + duration * 1000;
  const note = text(raw.note ?? raw.remarks ?? raw.remark ?? raw.summary ?? raw.content ?? raw.c ?? raw.description).slice(0, 240);
  const emotion = pick(raw, ['emotion', 'mood', 'feeling', '情绪']).slice(0, 40);
  const id = pick(raw, ['id', 'recordId', 'callId']);
  const finalId = id || `ai-call-${hashString(`${contactName}|${startedAt}|${duration}|${status}|${direction}|${number}|${note}`)}`;
  return {
    id: finalId,
    contactId: pick(raw, ['contactId', 'contact_id']) || pick(contact, ['id']),
    contactName,
    number,
    direction,
    status,
    startedAt,
    endedAt: Math.max(endedAt, startedAt),
    duration,
    note,
    emotion,
    source: 'ai',
    sourceRef: sourceRefOf(context),
    createdAt: fallbackTimestamp,
  };
}

function appendHash(hashes: string[], hash: string): string[] {
  if (!hash) return hashes;
  const next = hashes.filter(item => item !== hash);
  next.push(hash);
  return next.slice(-HASH_LIMIT);
}

/**
 * 本次 ingest 的对白里是否有属于「正在通话的那位联系人」的一条。
 * 有 → 说明 AI 回应回来了，通话界面的「对方正在思考…」可以撤掉。
 */
function wasActiveCallAnswered(name: string, number: string, dialogues: CallDialogue[]): boolean {
  const target = name.trim().toLowerCase();
  const phone = number.trim();
  if (!target && !phone) return false;
  return dialogues.some(dialogue => {
    const dialogueName = dialogue.name.trim().toLowerCase();
    if (!dialogueName) return false;
    return (target !== '' && dialogueName === target) || (phone !== '' && dialogueName === phone.toLowerCase());
  });
}

function cardContactSets(cardState: unknown): { ids: Set<string>; names: Set<string>; phones: Set<string> } {
  const ids = new Set<string>();
  const names = new Set<string>();
  const phones = new Set<string>();
  if (!isRecord(cardState)) return { ids, names, phones };
  const profile = cardState.profile;
  if (!isRecord(profile) || !Array.isArray(profile.contacts)) return { ids, names, phones };
  for (const raw of profile.contacts) {
    if (!isRecord(raw)) continue;
    const id = text(raw.id);
    const name = text(raw.name);
    const nickname = text(raw.nickname);
    const phone = text(raw.phone);
    if (id) ids.add(id);
    if (name) names.add(name.toLowerCase());
    if (nickname) names.add(nickname.toLowerCase());
    if (phone) phones.add(phone);
  }
  return { ids, names, phones };
}

export function ingestPhoneCall(
  cardState: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
): boolean {
  if (!context || context.type !== 'call') return false;
  if (!isRecord(cardState)) return false;

  const fallbackNow = typeof Date.now === 'function' ? Date.now() : 0;
  const now = typeof context.timestamp === 'number' && Number.isFinite(context.timestamp) && context.timestamp > 0
    ? context.timestamp
    : fallbackNow;

  const current: PhoneState = normalizePhoneState(getModuleState<unknown>(cardState, 'phone', undefined), now);
  const hash = typeof context.blockHash === 'string' ? context.blockHash : '';
  if (hash && current.appliedHashes.includes(hash)) return true;

  let next: PhoneState = { ...current };
  const sourceRef = sourceRefOf(context);
  try {
    const payload = extractCallPayload(data);
    if (payload) {
      const baseCard = cardContactSets(cardState);
      const extras: PhoneExtraContact[] = current.contacts.map(contact => ({ ...contact }));
      const existingIds = new Set<string>([...baseCard.ids, ...extras.map(contact => contact.id)]);
      const existingNames = new Set<string>([...baseCard.names, ...extras.map(contact => contact.name.toLowerCase())]);
      const existingPhones = new Set<string>([...baseCard.phones, ...extras.filter(contact => contact.phone).map(contact => contact.phone)]);

      const addContact = (rawContact: unknown): void => {
        const contact = contactFromRaw(rawContact, now, sourceRef);
        if (!contact || extras.length >= 80) return;
        if (existingIds.has(contact.id)) return;
        if (contact.name && existingNames.has(contact.name.toLowerCase())) return;
        if (contact.phone && existingPhones.has(contact.phone)) return;
        extras.push(contact);
        existingIds.add(contact.id);
        if (contact.name) existingNames.add(contact.name.toLowerCase());
        if (contact.phone) existingPhones.add(contact.phone);
      };

      // --- 联系人 ---
      for (const key of ['contacts', 'people', 'friends', 'addressBook', 'address_book', 'phoneContacts', 'newContacts']) {
        if (payload[key] === undefined || payload[key] === null) continue;
        for (const item of toList(payload[key])) addContact(item);
      }
      if (payload.contact !== undefined && payload.contact !== null) {
        for (const item of toList(payload.contact)) addContact(item);
      }

      // --- 通话记录 / 对白 ---
      const records: CallRecord[] = current.history.map(record => ({ ...record }));
      const recordIds = new Set(records.map(record => record.id));
      const dialogues: CallDialogue[] = current.dialogues.map(dialogue => ({ ...dialogue }));
      const dialogueIds = new Set(dialogues.map(dialogue => dialogue.id));

      const addDialogue = (rawDialogue: unknown, canName = true): void => {
        const dialogue = dialogueFromRaw(rawDialogue, now, sourceRef, canName);
        if (!dialogue || dialogueIds.has(dialogue.id)) return;
        dialogues.push(dialogue);
        dialogueIds.add(dialogue.id);
      };
      const addRecord = (rawRecord: unknown): void => {
        const record = recordFromRaw(rawRecord, context, now);
        if (!record || recordIds.has(record.id)) return;
        records.push(record);
        recordIds.add(record.id);
      };

      let sawRecordArray = false;
      for (const key of ['calls', 'records', 'history', 'callHistory', 'call_history', 'callRecords', 'call_records', 'callLogs', 'call_logs', 'logs', 'log']) {
        if (!Array.isArray(payload[key]) && !isRecord(payload[key])) continue;
        sawRecordArray = true;
        for (const item of toList(payload[key])) {
          if (!isRecord(item)) continue;
          if (recordLooksDialogue(item)) addDialogue(item);
          else addRecord(item);
        }
      }
      for (const key of ['dialogues', 'callDialogues', 'call_dialogues', 'conversations']) {
        if (payload[key] === undefined || payload[key] === null) continue;
        for (const item of toList(payload[key])) addDialogue(item);
      }
      if (isRecord(payload.call)) {
        sawRecordArray = true;
        if (recordLooksDialogue(payload.call)) addDialogue(payload.call);
        else addRecord(payload.call);
      }

      // --- 单一对象：旧对白 {name, thought, content} 或单条记录 / 单个联系人 ---
      if (!payloadHasStructuredLists(payload)) {
        const hasContactFields = ['phone', 'number', 'mobile', 'tel', 'email', 'nickname'].some(key => key in payload);
        const name = contactNameOf(payload);
        const isDialogue = recordLooksDialogue(payload) || (text(payload.content) !== '' && !recordLooksCallish(payload));
        if (isDialogue && name) {
          addDialogue(payload);
        } else if (name && recordLooksCallish(payload)) {
          addRecord(payload);
        }
        if (hasContactFields) addContact(payload);
      } else if (!sawRecordArray) {
        // 只有 contacts 字段且顶层带通话信息时也当一条记录处理。
        const name = contactNameOf(payload);
        if (name && recordLooksCallish(payload) && !recordLooksDialogue(payload)) addRecord(payload);
      }

      // 记录：按开始时间倒序、上限 200；联系人保留；对白按时间倒序、上限 60。
      records.sort((a, b) => b.startedAt - a.startedAt || b.endedAt - a.endedAt);
      dialogues.sort((a, b) => b.timestamp - a.timestamp);
      // 有对白进来且当前正在与同一位联系人通话、我方刚说完在等回复 → 清掉等待态
      //（旧版「对方正在思考...」在拿到新 content 时消失）。不改动 activeCall 其它字段。
      const active = current.activeCall;
      const activeCall = active
        && active.waitingReply === true
        && active.phase === 'connected'
        && wasActiveCallAnswered(active.contactName, active.number, dialogues)
        ? { ...active, waitingReply: false }
        : active;
      next = {
        ...current,
        contacts: extras.slice(-80),
        history: records.slice(0, 200),
        dialogues: dialogues.slice(0, 60),
        activeCall: activeCall ?? null,
        updatedAt: Math.max(current.updatedAt, now),
      };
    }
  } catch {
    // 坏数据不抛错，保留现有状态；下面仍会记录 hash。
    next = { ...current };
  }

  next = {
    ...next,
    schemaVersion: 1,
    appliedHashes: appendHash(current.appliedHashes, hash),
    updatedAt: Math.max(current.updatedAt, now),
  };
  setModuleState(cardState, 'phone', next);
  return true;
}

function hasValidScope(scope: unknown): scope is PhoneAppSourceScope {
  if (!isRecord(scope)) return false;
  return typeof scope.chatId === 'string' && typeof scope.floor === 'number' && Number.isFinite(scope.floor);
}

/** 该来源凭证是否属于被撤销的聊天+楼层（blockHash 不参与整层对账）。 */
function matchesScope(sourceRef: AiContentSource | undefined, scope: PhoneAppSourceScope): boolean {
  return !!sourceRef && sourceRef.chatId === scope.chatId && sourceRef.floor === scope.floor;
}

/** 联系人是否被本地互动保护：收藏、备注、或本地拨出的通话记录引用。 */
function isLocallyPinnedContact(current: PhoneState, contact: PhoneExtraContact): boolean {
  if (current.favorites.includes(contact.id)) return true;
  const note = current.notes[contact.id];
  if (typeof note === 'string' && note.trim() !== '') return true;
  return current.history.some(record => {
    if (record.source !== 'local') return false;
    if (record.contactId && record.contactId === contact.id) return true;
    if (contact.name && record.contactName === contact.name) return true;
    return false;
  });
}

/**
 * 撤销同一聊天同一楼层上一版本 AI 内容块写入的数据（捕获器在 ingest 前调用）。
 *
 * - 联系人（source==='ai' 且 sourceRef 匹配）：被本地互动保护时 pin（只去掉 sourceRef 保留）；
 *   否则删除。旧数据缺 sourceRef 一律保留。
 * - 通话记录（source==='ai' 且 sourceRef 匹配）：删除；本地记录 / 无 sourceRef 的旧记录保留。
 * - 对白（sourceRef 匹配）：删除；无 sourceRef 的旧对白保留。
 * 不处理 appliedHashes（由共享捕获器统一清理），不动 favorites/notes/activeCall。
 */
export function resetPhoneSource(cardState: CardState, scope: PhoneAppSourceScope): void {
  if (!isRecord(cardState) || !hasValidScope(scope)) return;
  const raw = getModuleState<unknown>(cardState, 'phone', undefined);
  if (raw === undefined || raw === null) return;
  const current = normalizePhoneState(raw);
  let changed = false;
  const contacts: PhoneExtraContact[] = [];
  for (const contact of current.contacts) {
    const owned = contact.source === 'ai' && matchesScope(contact.sourceRef, scope);
    if (!owned) {
      contacts.push(contact);
      continue;
    }
    changed = true;
    if (isLocallyPinnedContact(current, contact)) {
      // pin：只移除 AI 来源凭证，联系人本身转为本地保留。
      const { sourceRef: _pinnedSourceRef, ...pinned } = contact;
      contacts.push(pinned);
    }
  }
  const history = current.history.filter(record => {
    if (record.source === 'ai' && matchesScope(record.sourceRef, scope)) {
      changed = true;
      return false;
    }
    return true;
  });
  const dialogues = current.dialogues.filter(dialogue => {
    if (matchesScope(dialogue.sourceRef, scope)) {
      changed = true;
      return false;
    }
    return true;
  });
  if (!changed) return;
  setModuleState(cardState, 'phone', {
    ...current,
    contacts,
    history,
    dialogues,
    updatedAt: Date.now(),
  });
}

/** 初始空状态快捷导出（便于测试 / 外部显式初始化）。 */
export function emptyPhoneState(): PhoneState {
  return createInitialPhoneState(0);
}
