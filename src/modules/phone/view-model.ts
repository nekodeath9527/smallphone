/**
 * 电话模块视图模型（纯 TS）。
 *
 * - 联系人：角色卡 `profile.contacts` + AI/用户新增联系人（state.contacts）合并去重。
 * - 群聊：角色卡 `profile.groups` 只读展示（不丢旧数据）。
 * - 本地模拟通话：拨号中 → 接通计时 → 挂断；不调用任何真实电话/Asterisk/网络 API。
 * - 通话结束写入 state.history；收藏、联系人备注、AI 通话对白均落在 state.modules.phone。
 */
import type { AiContentSource } from '../types';

export interface PhoneExtraContact {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  email: string;
  phone: string;
  source: 'ai' | 'user';
  /** 0.2.1：AI ingest 写入的来源凭证（只由 ingest 根据上下文写入；旧数据缺省 undefined）。 */
  sourceRef?: AiContentSource;
  createdAt?: number;
}

export type CallDirection = 'outgoing' | 'incoming' | 'missed' | 'unknown';
export type CallStatus = 'connected' | 'cancelled' | 'missed' | 'declined' | 'unknown';

export interface CallRecord {
  id: string;
  contactId: string;
  contactName: string;
  number: string;
  direction: CallDirection;
  status: CallStatus;
  startedAt: number;
  endedAt: number;
  /** 秒；0 表示未接通或 AI 未记录。 */
  duration: number;
  note: string;
  emotion: string;
  source: 'local' | 'ai';
  /** 0.2.1：AI ingest 写入的来源凭证（旧数据缺省 undefined，不推断）。 */
  sourceRef?: AiContentSource;
  createdAt?: number;
}

export interface CallDialogue {
  id: string;
  name: string;
  thought: string;
  content: string;
  timestamp: number;
  /** 0.2.1：AI ingest 写入的来源凭证（旧数据缺省 undefined，不推断）。 */
  sourceRef?: AiContentSource;
}

export interface ActiveCall {
  id: string;
  contactId: string | null;
  contactName: string;
  number: string;
  avatar: string;
  initial: string;
  tint: string;
  phase: 'dialing' | 'connected';
  startedAt: number;
  connectedAt: number | null;
  muted: boolean;
  speakerOn: boolean;
  note: string;
  emotion: string;
}

export interface PhoneState {
  schemaVersion: 1;
  contacts: PhoneExtraContact[];
  favorites: string[];
  notes: Record<string, string>;
  history: CallRecord[];
  activeCall: ActiveCall | null;
  dialogues: CallDialogue[];
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface PhoneContactRow {
  key: string;
  id: string;
  name: string;
  nickname: string;
  displayName: string;
  avatar: string;
  initial: string;
  tint: string;
  email: string;
  phone: string;
  roleLabel: string;
  meta: string;
  favorite: boolean;
  note: string;
  source: 'card' | 'ai' | 'user';
  sourceLabel: string;
}

export interface GroupRow {
  key: string;
  id: string;
  name: string;
  description: string;
  members: string[];
  avatar: string;
  initial: string;
  tint: string;
}

export interface PhoneCallTarget {
  contactId: string | null;
  name: string;
  number: string;
  avatar: string;
  initial: string;
  tint: string;
}

export interface PhoneNewContactInput {
  name?: string;
  nickname?: string;
  phone?: string;
  email?: string;
  avatar?: string;
}

export interface PhoneViewModel {
  contacts: PhoneContactRow[];
  groups: GroupRow[];
  favoriteContacts: PhoneContactRow[];
  favoriteIds: string[];
  history: CallRecord[];
  dialogues: CallDialogue[];
  activeCall: ActiveCall | null;
  notes: Record<string, string>;
  totalContacts: number;
  totalHistory: number;
  hasData: boolean;
}

type UnknownRecord = Record<string, unknown>;

const TINTS = ['#5b8fe0', '#e08aa6', '#d1a05a', '#4fa98a', '#7d8fe8', '#9d7fe0', '#d97b6c', '#3d9bb5'];
const HASH_LIMIT = 120;
const HISTORY_LIMIT = 200;
const DIALOGUE_LIMIT = 60;
const EXTRA_CONTACT_LIMIT = 80;
/** 模拟拨号后多久“接通”（毫秒）。 */
export const PHONE_DIALING_MS = 2000;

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

function tintOf(seed: string): string {
  return TINTS[hashOf(seed) % TINTS.length]!;
}

function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : '?';
}

function makeToken(): string {
  try {
    const cryptoApi = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID();
  } catch {
    // 忽略，走回退。
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function roleLabelOf(value: unknown): string {
  const numeric =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(numeric) || numeric < 0) return '';
  const int = Math.trunc(numeric);
  if (int > 0xff) return '';
  return int.toString(16).toUpperCase().padStart(2, '0');
}

/** 群成员里的 `{{user}}` 只做展示替换，不改原数据。 */
function displayMember(name: string): string {
  return name.replace(/\{\{\s*user\s*\}\}/gi, '我');
}

function membersOf(value: unknown): string[] {
  if (typeof value === 'string') {
    const single = value.trim();
    return single ? [single] : [];
  }
  if (!Array.isArray(value)) return [];
  const members: string[] = [];
  for (const item of value) {
    const name = text(item);
    if (name) members.push(name);
  }
  return members;
}

// ---------------------------------------------------------------------------
// 视图模型
// ---------------------------------------------------------------------------

/** 只接受结构完整的来源凭证；缺字段/类型不对时返回 undefined（旧数据不推断来源）。 */
function normalizeSourceRef(raw: unknown): AiContentSource | undefined {
  if (!isRecord(raw)) return undefined;
  if (typeof raw.chatId !== 'string' || typeof raw.blockHash !== 'string') return undefined;
  if (raw.floor === null) return { chatId: raw.chatId, floor: null, blockHash: raw.blockHash };
  if (typeof raw.floor === 'number' && Number.isFinite(raw.floor)) {
    return { chatId: raw.chatId, floor: Math.floor(raw.floor), blockHash: raw.blockHash };
  }
  return undefined;
}

function normalizeExtraContact(raw: unknown): PhoneExtraContact | null {
  if (!isRecord(raw)) return null;
  const name = pick(raw, ['name', 'title', 'character', 'displayName', '姓名']);
  const nickname = pick(raw, ['nickname', 'nick', 'alias', '昵称']);
  const phone = pick(raw, ['phone', 'number', 'mobile', 'tel', 'telephone', '号码', '电话']);
  if (!name && !nickname && !phone) return null;
  const id = pick(raw, ['id', 'contactId']) || `extra:${hashOf(`${name}|${nickname}|${phone}`).toString(16)}`;
  const sourceRef = normalizeSourceRef(raw.sourceRef);
  return {
    id,
    name: name || nickname || phone,
    nickname,
    avatar: pick(raw, ['avatar', 'avatarUrl', 'image', '头像']),
    email: pick(raw, ['email', 'mail', '邮箱']),
    phone,
    source: raw.source === 'user' ? 'user' : 'ai',
    ...(sourceRef ? { sourceRef } : {}),
    createdAt: finiteOr(raw.createdAt, 0),
  };
}

function normalizeCallRecord(raw: unknown, fallbackStamp = 0): CallRecord | null {
  if (!isRecord(raw)) return null;
  const contactName = pick(raw, ['contactName', 'contact', 'name', 'character', 'target', 'caller', 'peer', '联系人', '姓名']);
  if (!contactName) return null;
  const startedAt = finiteOr(raw.startedAt ?? raw.timestamp ?? raw.callTime ?? raw.time ?? raw.date, fallbackStamp);
  const direction: CallDirection = ['outgoing', 'incoming', 'missed', 'unknown'].includes(String(raw.direction))
    ? (raw.direction as CallDirection)
    : 'outgoing';
  const status: CallStatus = ['connected', 'cancelled', 'missed', 'declined', 'unknown'].includes(String(raw.status))
    ? (raw.status as CallStatus)
    : 'unknown';
  const duration = Math.max(0, Math.round(finiteOr(raw.duration, 0)));
  const endedAt = finiteOr(raw.endedAt, startedAt + duration * 1000);
  const id = pick(raw, ['id']) || `call-rec-${hashOf(`${contactName}|${startedAt}|${duration}|${status}`).toString(16)}`;
  const sourceRef = normalizeSourceRef(raw.sourceRef);
  return {
    id,
    contactId: pick(raw, ['contactId', 'contact_id']),
    contactName,
    number: pick(raw, ['number', 'phone', 'mobile', 'tel', '号码']),
    direction,
    status,
    startedAt,
    endedAt,
    duration,
    note: text(raw.note ?? raw.summary ?? raw.content).slice(0, 240),
    emotion: pick(raw, ['emotion', 'mood', 'feeling', '情绪']).slice(0, 40),
    source: raw.source === 'ai' ? 'ai' : 'local',
    ...(sourceRef ? { sourceRef } : {}),
    createdAt: finiteOr(raw.createdAt, fallbackStamp),
  };
}

function normalizeDialogue(raw: unknown, fallbackStamp = 0): CallDialogue | null {
  if (!isRecord(raw)) return null;
  const name = pick(raw, ['name', 'contactName', 'contact', 'character', 'target', '姓名', '联系人']);
  const content = text(raw.content ?? raw.c ?? raw.text ?? raw.message ?? raw.dialogue);
  const thought = text(raw.thought ?? raw.inner ?? raw.内心);
  if (!name && !content && !thought) return null;
  const timestamp = finiteOr(raw.timestamp ?? raw.startedAt ?? raw.time, fallbackStamp);
  const id = pick(raw, ['id']) || `dialogue-${hashOf(`${name}|${thought}|${content}|${timestamp}`).toString(16)}`;
  const sourceRef = normalizeSourceRef(raw.sourceRef);
  return {
    id,
    name: name || '未知联系人',
    thought: thought.slice(0, 800),
    content: content.slice(0, 800),
    timestamp,
    ...(sourceRef ? { sourceRef } : {}),
  };
}

const ACTIVE_PHASES = new Set(['dialing', 'connected']);

function normalizeActiveCall(raw: unknown): ActiveCall | null {
  if (!isRecord(raw)) return null;
  const phase = ACTIVE_PHASES.has(String(raw.phase)) ? (raw.phase as 'dialing' | 'connected') : 'dialing';
  const name = pick(raw, ['contactName', 'name']);
  if (!name) return null;
  const startedAt = Math.max(0, finiteOr(raw.startedAt, 0));
  const connectedAtRaw = raw.connectedAt;
  const connectedAt = typeof connectedAtRaw === 'number' && Number.isFinite(connectedAtRaw) && connectedAtRaw > 0
    ? connectedAtRaw
    : null;
  // 已经进入 connected 却没有 connectedAt 的脏数据，按 startedAt + 拨号时长修复。
  const effectiveConnectedAt = phase === 'connected' ? connectedAt ?? startedAt + PHONE_DIALING_MS : null;
  return {
    id: text(raw.id) || `call-${startedAt}`,
    contactId: text(raw.contactId) || null,
    contactName: name,
    number: text(raw.number),
    avatar: text(raw.avatar),
    initial: text(raw.initial) || initialOf(name),
    tint: text(raw.tint) || tintOf(name),
    phase,
    startedAt,
    connectedAt: effectiveConnectedAt,
    muted: raw.muted === true,
    speakerOn: raw.speakerOn === true,
    note: text(raw.note).slice(0, 200),
    emotion: text(raw.emotion).slice(0, 40),
  };
}

function normalizeHistory(raw: unknown): CallRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: CallRecord[] = [];
  for (const item of raw) {
    const record = normalizeCallRecord(item);
    if (record) out.push(record);
  }
  out.sort((a, b) => b.startedAt - a.startedAt || b.endedAt - a.endedAt);
  return out.slice(0, HISTORY_LIMIT);
}

export function createInitialPhoneState(now: number = Date.now()): PhoneState {
  const stamp = Number.isFinite(now) ? now : Date.now();
  return {
    schemaVersion: 1,
    contacts: [],
    favorites: [],
    notes: {},
    history: [],
    activeCall: null,
    dialogues: [],
    appliedHashes: [],
    createdAt: stamp,
    updatedAt: stamp,
  };
}

export function normalizePhoneState(raw: unknown, now: number = Date.now()): PhoneState {
  const fallback = createInitialPhoneState(now);
  if (!isRecord(raw)) return fallback;
  const extras: PhoneExtraContact[] = [];
  if (Array.isArray(raw.contacts)) {
    for (const item of raw.contacts) {
      const contact = normalizeExtraContact(item);
      if (contact && !extras.some(existing => existing.id === contact.id)) extras.push(contact);
      if (extras.length >= EXTRA_CONTACT_LIMIT) break;
    }
  }
  const favorites: string[] = [];
  if (Array.isArray(raw.favorites)) {
    for (const item of raw.favorites) {
      if (typeof item !== 'string') continue;
      const id = item.trim();
      if (id && !favorites.includes(id)) favorites.push(id);
    }
  }
  const notes: Record<string, string> = {};
  if (isRecord(raw.notes)) {
    for (const [key, value] of Object.entries(raw.notes)) {
      const body = text(value); // 字符串或数字都可
      if (key.trim() && body) notes[key] = body.slice(0, 500);
    }
  }
  const dialogues: CallDialogue[] = [];
  if (Array.isArray(raw.dialogues)) {
    for (const item of raw.dialogues) {
      const dialogue = normalizeDialogue(item);
      if (dialogue && !dialogues.some(existing => existing.id === dialogue.id)) dialogues.push(dialogue);
    }
  }
  dialogues.sort((a, b) => b.timestamp - a.timestamp);
  const hashes: string[] = [];
  if (Array.isArray(raw.appliedHashes)) {
    for (const item of raw.appliedHashes) {
      if (typeof item !== 'string') continue;
      const hash = item.trim();
      if (hash && !hashes.includes(hash)) hashes.push(hash);
    }
  }
  const stamp = finiteOr(raw.updatedAt, fallback.updatedAt);
  return {
    schemaVersion: 1,
    contacts: extras,
    favorites,
    notes,
    history: normalizeHistory(raw.history),
    activeCall: normalizeActiveCall(raw.activeCall),
    dialogues: dialogues.slice(0, DIALOGUE_LIMIT),
    appliedHashes: hashes.slice(-HASH_LIMIT),
    createdAt: finiteOr(raw.createdAt, fallback.createdAt),
    updatedAt: stamp,
  };
}

function readCardContacts(cardState: unknown): unknown[] {
  if (!isRecord(cardState)) return [];
  const profile = cardState.profile;
  if (!isRecord(profile) || !Array.isArray(profile.contacts)) return [];
  return profile.contacts;
}

function readCardGroups(cardState: unknown): unknown[] {
  if (!isRecord(cardState)) return [];
  const profile = cardState.profile;
  if (!isRecord(profile) || !Array.isArray(profile.groups)) return [];
  return profile.groups;
}

function readModulePhoneRaw(cardState: unknown): unknown {
  if (!isRecord(cardState) || !isRecord(cardState.modules)) return undefined;
  return cardState.modules.phone;
}

function resolvePhoneInputs(cardState: unknown, moduleRaw?: unknown): { card: unknown; module: unknown } {
  if (isRecord(cardState) && ('profile' in cardState || 'modules' in cardState || 'assets' in cardState)) {
    return { card: cardState, module: moduleRaw !== undefined ? moduleRaw : readModulePhoneRaw(cardState) };
  }
  return { card: cardState, module: moduleRaw };
}

function toContactRow(
  entry: UnknownRecord,
  index: number,
  source: 'card' | 'ai' | 'user',
  state: PhoneState,
): PhoneContactRow {
  const id = text(entry.id) || `${source}-${index + 1}`;
  const name = text(entry.name);
  const nickname = text(entry.nickname);
  const displayName = name || nickname || text(entry.phone) || '未命名联系人';
  const email = text(entry.email);
  const phone = pick(entry, ['phone', 'number', 'mobile', 'tel']);
  const roleLabel = roleLabelOf(entry.roleCode);
  const metaParts = [nickname && nickname !== displayName ? nickname : '', email || phone].filter(Boolean);
  return {
    key: `${source}-${index}-${id}`,
    id,
    name,
    nickname,
    displayName,
    avatar: text(entry.avatar),
    initial: initialOf(displayName),
    tint: tintOf(id || displayName),
    email,
    phone,
    roleLabel,
    meta: metaParts.join(' · '),
    favorite: state.favorites.includes(id),
    note: state.notes[id] ?? '',
    source,
    sourceLabel: source === 'card' ? '角色卡' : source === 'ai' ? 'AI 新增' : '自建',
  };
}

export function buildPhoneViewModel(cardState: unknown, moduleRaw?: unknown): PhoneViewModel {
  const { card, module } = resolvePhoneInputs(cardState, moduleRaw);
  const state = normalizePhoneState(module);
  const rows: PhoneContactRow[] = [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  let cardIndex = 0;
  for (const raw of readCardContacts(card)) {
    if (!isRecord(raw)) continue;
    const row = toContactRow(raw, cardIndex, 'card', state);
    cardIndex += 1;
    if (row.id && seenIds.has(row.id)) continue;
    rows.push(row);
    seenIds.add(row.id);
    if (row.name) seenNames.add(row.name.toLowerCase());
  }
  for (let index = 0; index < state.contacts.length; index += 1) {
    const extra = state.contacts[index]!;
    if (seenIds.has(extra.id)) continue;
    if (extra.name && seenNames.has(extra.name.toLowerCase())) continue;
    if (extra.phone && rows.some(row => row.phone && row.phone === extra.phone)) continue;
    const row = toContactRow(extra as unknown as UnknownRecord, index, extra.source, state);
    rows.push(row);
    seenIds.add(row.id);
    if (row.name) seenNames.add(row.name.toLowerCase());
  }
  const groups = buildGroupRows(readCardGroups(card));
  const favoriteContacts = rows.filter(row => row.favorite);
  return {
    contacts: rows,
    groups,
    favoriteContacts,
    favoriteIds: state.favorites,
    history: state.history,
    dialogues: state.dialogues,
    activeCall: state.activeCall,
    notes: state.notes,
    totalContacts: rows.length,
    totalHistory: state.history.length,
    hasData: cardState !== null && cardState !== undefined,
  };
}

export function searchPhoneContacts(contacts: PhoneContactRow[], query: string): PhoneContactRow[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return contacts;
  return contacts.filter(row =>
    [row.name, row.nickname, row.displayName, row.email, row.phone, row.roleLabel, row.id]
      .some(value => value.toLowerCase().includes(keyword)),
  );
}

// ---------------------------------------------------------------------------
// 旧导出兼容：群聊行 / 简单联系人行
// ---------------------------------------------------------------------------

export function buildGroupRows(raw: unknown): GroupRow[] {
  if (!Array.isArray(raw)) return [];
  const rows: GroupRow[] = [];
  for (let index = 0; index < raw.length; index += 1) {
    const entry: unknown = raw[index];
    if (!isRecord(entry)) continue;
    const id = text(entry.id) || `group-${index + 1}`;
    const name = text(entry.name) || '未命名群聊';
    const mainMembers = membersOf(entry.mainMembers).map(displayMember);
    const otherMembers = membersOf(entry.otherMembers).map(displayMember);
    rows.push({
      key: `g-${index}-${id}`,
      id,
      name,
      description: text(entry.description),
      members: [...mainMembers, ...otherMembers],
      avatar: text(entry.avatar),
      initial: initialOf(name),
      tint: tintOf(`group:${id || name}`),
    });
  }
  return rows;
}

/** 旧接口兼容：只从联系人原始数组构建行（不含模块状态）。 */
export function buildContactRows(raw: unknown): PhoneContactRow[] {
  return buildPhoneViewModel({ profile: { contacts: raw, groups: [] }, modules: {} }).contacts;
}

// ---------------------------------------------------------------------------
// 拨号解析 & 状态机（纯函数）
// ---------------------------------------------------------------------------

export function resolveDialTarget(contacts: PhoneContactRow[], input: string): PhoneCallTarget | null {
  const raw = input.trim();
  if (!raw) return null;
  const keyword = raw.toLowerCase();
  let hit = contacts.find(row => row.phone && row.phone.toLowerCase() === keyword);
  if (!hit) {
    hit = contacts.find(row =>
      row.id.toLowerCase() === keyword ||
      row.name.toLowerCase() === keyword ||
      row.nickname.toLowerCase() === keyword ||
      row.displayName.toLowerCase() === keyword ||
      row.email.toLowerCase() === keyword,
    );
  }
  if (hit) {
    return {
      contactId: hit.id,
      name: hit.displayName,
      number: hit.phone,
      avatar: hit.avatar,
      initial: hit.initial,
      tint: hit.tint,
    };
  }
  return { contactId: null, name: raw, number: raw, avatar: '', initial: initialOf(raw), tint: tintOf(raw) };
}

export function contactTarget(row: PhoneContactRow): PhoneCallTarget {
  return {
    contactId: row.id,
    name: row.displayName,
    number: row.phone,
    avatar: row.avatar,
    initial: row.initial,
    tint: row.tint,
  };
}

function stampOf(now: number | undefined, previous: number): number {
  const value = typeof now === 'number' && Number.isFinite(now) ? now : Date.now();
  return value >= previous ? value : previous;
}

/** 发起模拟通话：进入“拨号中”状态，不写历史；已有一通进行中的通话时不重复开启。 */
export function startPhoneCall(state: PhoneState, target: PhoneCallTarget, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  if (current.activeCall) return current;
  const stamp = stampOf(now, current.updatedAt);
  const name = target.name.trim() || target.number.trim() || '未知号码';
  const activeCall: ActiveCall = {
    id: `call-${makeToken()}`,
    contactId: target.contactId || null,
    contactName: name,
    number: target.number.trim(),
    avatar: target.avatar,
    initial: target.initial || initialOf(name),
    tint: target.tint || tintOf(name),
    phase: 'dialing',
    startedAt: stamp,
    connectedAt: null,
    muted: false,
    speakerOn: false,
    note: '',
    emotion: '',
  };
  return { ...current, activeCall, updatedAt: stamp };
}

/** 时间推进：拨号满 PHONE_DIALING_MS 后自动接通（connectedAt 取 startedAt + 拨号时长，计时更准确）。 */
export function advancePhoneCall(state: PhoneState, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  const active = current.activeCall;
  if (!active || active.phase !== 'dialing') return current;
  const stamp = typeof now === 'number' && Number.isFinite(now) ? now : Date.now();
  if (stamp - active.startedAt < PHONE_DIALING_MS) return current;
  return {
    ...current,
    activeCall: { ...active, phase: 'connected', connectedAt: active.startedAt + PHONE_DIALING_MS },
    updatedAt: stampOf(stamp, current.updatedAt),
  };
}

export function toggleCallMute(state: PhoneState, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  if (!current.activeCall) return current;
  return {
    ...current,
    activeCall: { ...current.activeCall, muted: !current.activeCall.muted },
    updatedAt: stampOf(now, current.updatedAt),
  };
}

export function toggleCallSpeaker(state: PhoneState, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  if (!current.activeCall) return current;
  return {
    ...current,
    activeCall: { ...current.activeCall, speakerOn: !current.activeCall.speakerOn },
    updatedAt: stampOf(now, current.updatedAt),
  };
}

export function setCallNote(state: PhoneState, note: string, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  if (!current.activeCall) return current;
  const value = String(note ?? '').slice(0, 200);
  if (current.activeCall.note === value) return current;
  return {
    ...current,
    activeCall: { ...current.activeCall, note: value },
    updatedAt: stampOf(now, current.updatedAt),
  };
}

export function setCallEmotion(state: PhoneState, emotion: string, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  if (!current.activeCall) return current;
  const value = String(emotion ?? '').trim().slice(0, 40);
  if (current.activeCall.emotion === value) return current;
  return {
    ...current,
    activeCall: { ...current.activeCall, emotion: value },
    updatedAt: stampOf(now, current.updatedAt),
  };
}

export interface EndCallOptions {
  reason?: 'hangup' | 'cancel' | 'decline';
}

/** 挂断/取消：写入一条通话记录并清空 activeCall。 */
export function endPhoneCall(state: PhoneState, now?: number, options: EndCallOptions = {}): PhoneState {
  const current = normalizePhoneState(state);
  const active = current.activeCall;
  if (!active) return current;
  const stamp = Math.max(stampOf(now, current.updatedAt), active.startedAt);
  const connected = active.phase === 'connected' && active.connectedAt !== null;
  const duration = connected ? Math.max(0, Math.floor((stamp - (active.connectedAt ?? stamp)) / 1000)) : 0;
  const status: CallStatus = connected ? 'connected' : options.reason === 'decline' ? 'declined' : 'cancelled';
  const record: CallRecord = {
    id: `rec-${makeToken()}`,
    contactId: active.contactId ?? '',
    contactName: active.contactName,
    number: active.number,
    direction: 'outgoing',
    status,
    startedAt: active.startedAt,
    endedAt: stamp,
    duration,
    note: active.note.trim().slice(0, 200),
    emotion: active.emotion.trim().slice(0, 40),
    source: 'local',
    createdAt: stamp,
  };
  const history = [...current.history, record].sort((a, b) => b.startedAt - a.startedAt).slice(0, HISTORY_LIMIT);
  return { ...current, history, activeCall: null, updatedAt: stamp };
}

export function callElapsedSeconds(call: ActiveCall | null | undefined, now: number): number {
  if (!call || call.phase !== 'connected' || call.connectedAt === null) return 0;
  if (!Number.isFinite(now)) return 0;
  return Math.max(0, Math.floor((now - call.connectedAt) / 1000));
}

export function deletePhoneCallRecord(state: PhoneState, recordId: string, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  const id = recordId.trim();
  if (!id) return current;
  const history = current.history.filter(record => record.id !== id);
  if (history.length === current.history.length) return current;
  return { ...current, history, updatedAt: stampOf(now, current.updatedAt) };
}

export function clearPhoneHistory(state: PhoneState, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  if (current.history.length === 0) return current;
  return { ...current, history: [], updatedAt: stampOf(now, current.updatedAt) };
}

export function togglePhoneFavorite(state: PhoneState, contactId: string, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  const id = contactId.trim();
  if (!id) return current;
  const favorites = current.favorites.includes(id)
    ? current.favorites.filter(item => item !== id)
    : [...current.favorites, id];
  return { ...current, favorites, updatedAt: stampOf(now, current.updatedAt) };
}

export function setPhoneContactNote(state: PhoneState, contactId: string, note: string, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  const id = contactId.trim();
  if (!id) return current;
  const notes = { ...current.notes };
  const body = String(note ?? '').trim().slice(0, 500);
  if (body) notes[id] = body;
  else delete notes[id];
  return { ...current, notes, updatedAt: stampOf(now, current.updatedAt) };
}

export interface AddContactResult {
  state: PhoneState;
  contact?: PhoneExtraContact;
  error?: string;
}

/** 新建本地联系人；显示名优先 name，其次 nickname / phone。 */
export function addPhoneContact(state: PhoneState, input: PhoneNewContactInput, now?: number): AddContactResult {
  const current = normalizePhoneState(state);
  const name = text(input.name);
  const nickname = text(input.nickname);
  const phone = text(input.phone);
  const email = text(input.email);
  if (!name && !nickname && !phone) {
    return { state: current, error: '请至少填写姓名或号码' };
  }
  if (phone && current.contacts.some(contact => contact.phone === phone)) {
    return { state: current, error: '这个号码已经在联系人里了' };
  }
  const stamp = stampOf(now, current.updatedAt);
  const contact: PhoneExtraContact = {
    id: `user-${makeToken()}`,
    name: name || nickname || phone,
    nickname,
    avatar: text(input.avatar),
    email,
    phone,
    source: 'user',
    createdAt: stamp,
  };
  return {
    state: { ...current, contacts: [...current.contacts, contact].slice(-EXTRA_CONTACT_LIMIT), updatedAt: stamp },
    contact,
  };
}

/** 只允许删除 AI / 自建联系人；角色卡内置联系人不动。 */
export function removePhoneContact(state: PhoneState, contactId: string, now?: number): PhoneState {
  const current = normalizePhoneState(state);
  const id = contactId.trim();
  if (!id || !current.contacts.some(contact => contact.id === id)) return current;
  const contacts = current.contacts.filter(contact => contact.id !== id);
  const favorites = current.favorites.filter(item => item !== id);
  const notes = { ...current.notes };
  delete notes[id];
  return { ...current, contacts, favorites, notes, updatedAt: stampOf(now, current.updatedAt) };
}

/** 仅把来自 AI 的对话记录（不写本地通话记录）写入用于消费对白的接口，便于测试/扩展。 */
export function readPhoneState(cardState: unknown): PhoneState {
  return normalizePhoneState(readModulePhoneRaw(cardState));
}

// ---------------------------------------------------------------------------
// 格式化 & 标签
// ---------------------------------------------------------------------------

export function formatCallTimer(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function formatCallDuration(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  if (safe < 60) return `${safe}秒`;
  if (safe < 3600) return `${Math.floor(safe / 60)}分${String(safe % 60).padStart(2, '0')}秒`;
  return `${Math.floor(safe / 3600)}小时${String(Math.floor((safe % 3600) / 60)).padStart(2, '0')}分`;
}

export function formatCallDateTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '时间未知';
  try {
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) return '时间未知';
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${month}月${day}日 ${hh}:${mm}`;
  } catch {
    return '时间未知';
  }
}

export function formatCallRecordDuration(record: Pick<CallRecord, 'duration' | 'status' | 'source'>): string {
  if (record.duration > 0) return formatCallDuration(record.duration);
  if (record.status === 'connected') return record.source === 'ai' ? '时长未记录' : '0秒';
  return '未接通';
}

export function callStatusLabel(status: CallStatus): string {
  switch (status) {
    case 'connected':
      return '已接通';
    case 'cancelled':
      return '未接通';
    case 'missed':
      return '未接来电';
    case 'declined':
      return '已拒接';
    default:
      return '已记录';
  }
}

export function callDirectionLabel(direction: CallDirection): string {
  switch (direction) {
    case 'outgoing':
      return '呼出';
    case 'incoming':
      return '呼入';
    case 'missed':
      return '未接';
    default:
      return '通话';
  }
}

export function callDirectionGlyph(direction: CallDirection): string {
  switch (direction) {
    case 'outgoing':
      return '↗';
    case 'incoming':
      return '↙';
    case 'missed':
      return '✕';
    default:
      return '•';
  }
}
