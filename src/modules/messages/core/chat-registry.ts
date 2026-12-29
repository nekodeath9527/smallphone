/**
 * 小手机 2 · 聊天注册表（V0.2 §2.2 / §2.4 / §9.2）
 *
 * 每个聊天界面（私聊、群聊各算一个）首次创建时由插件分配一个 4 位十六进制聊天编号
 * （0001–FFFF，0000 保留不分配）。一个编号唯一对应一个聊天；分配后不变、不回收复用。
 * 新人物（新联系人）分配角色码 01–FF 的首个未占用值；新群登记进角色卡 profile.groups，
 * 照旧按「新朋友 / 未登记」展示（写进 profile 后由现有 UI 自然呈现）。
 *
 * 存储位置：`state.modules.chats`（角色卡 smallphone 命名空间内，随卡保存）。
 */
import type { CardState } from '../../../core/card-state';

/** 聊天编号边界（0000 保留）。 */
export const CHAT_CODE_MIN = 1;
export const CHAT_CODE_MAX = 0xffff;

/** 一条聊天注册记录。 */
export interface ChatRegistryEntry {
  /** 4 位大写十六进制聊天编号。 */
  chatCode: string;
  /** 'private' | 'group'。 */
  kind: 'private' | 'group';
  /** 会话名：私聊=对方网名；群聊=群名。 */
  name: string;
  /** 主视角序号（'00' 或其他参与者序号；偷看聊天里是旁观者不写 00）。 */
  perspective: string;
  /** 参与者序号列表（含主视角与 00；群聊=成员表）。 */
  members: string[];
  /** 首次登记时间（毫秒）。 */
  createdAt: number;
}

/** `state.modules.chats` 的形状。 */
export interface ChatsModuleState {
  /** 聊天编号 -> 注册记录（以编号为键保证唯一）。 */
  entries: Record<string, ChatRegistryEntry>;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pad4(value: number): string {
  return value.toString(16).toUpperCase().padStart(4, '0');
}

/** 序号的规范写法（2 位大写十六进制）；非法返回 null。 */
export function normalizeSeq(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!/^[0-9A-Fa-f]{1,2}$/.test(value.trim())) return null;
  const num = parseInt(value.trim(), 16);
  if (Number.isNaN(num) || num < 0 || num > 0xff) return null;
  return num.toString(16).toUpperCase().padStart(2, '0');
}

/** 聊天编号的规范写法（4 位大写十六进制）；'新'/'new' 返回 null（由分配逻辑处理）；0000 无效。 */
export function normalizeChatCode(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed === '' || trimmed === '新' || trimmed.toLowerCase() === 'new') return null;
  if (!/^[0-9A-Fa-f]{1,4}$/.test(trimmed)) return null;
  const num = parseInt(trimmed, 16);
  if (!Number.isInteger(num) || num < CHAT_CODE_MIN || num > CHAT_CODE_MAX) return null;
  return pad4(num);
}

function readChatsState(state: CardState): ChatsModuleState | null {
  const modules: unknown = state?.modules;
  if (!isRecord(modules)) return null;
  const chats = modules.chats;
  if (chats === undefined || chats === null) return null;
  if (!isRecord(chats) || !isRecord(chats.entries)) return null;
  return chats as unknown as ChatsModuleState;
}

/** 读取（或初始化）chats 模块状态；状态不可写时返回 null。 */
export function ensureChatsState(state: CardState): ChatsModuleState | null {
  if (!isRecord(state?.modules)) return null;
  const modules = state.modules as UnknownRecord;
  const existing = modules.chats;
  if (isRecord(existing) && isRecord(existing.entries)) {
    return existing as unknown as ChatsModuleState;
  }
  const created: ChatsModuleState = { entries: {} };
  modules.chats = created;
  return created;
}

/** 当前已分配的聊天编号集合。 */
export function listChatEntries(state: CardState | null | undefined): ChatRegistryEntry[] {
  const chats = readChatsState(state as CardState);
  if (!chats) return [];
  return Object.values(chats.entries).filter(entry => isRecord(entry) && typeof entry.chatCode === 'string');
}

/** 按编号查聊天注册记录。 */
export function findChatEntry(state: CardState | null | undefined, chatCode: string): ChatRegistryEntry | null {
  const normalized = normalizeChatCode(chatCode);
  if (normalized === null) return null;
  const chats = readChatsState(state as CardState);
  const entry = chats?.entries?.[normalized];
  return isRecord(entry) ? (entry as ChatRegistryEntry) : null;
}

/** 按会话查聊天注册记录（私聊=对方网名；群聊=群名）。 */
export function findChatEntryByName(
  state: CardState | null | undefined,
  kind: 'private' | 'group',
  name: string,
): ChatRegistryEntry | null {
  const target = String(name ?? '').trim();
  if (target === '') return null;
  for (const entry of listChatEntries(state)) {
    if (entry.kind === kind && entry.name === target) return entry;
  }
  return null;
}

/**
 * 分配下一个未占用的聊天编号（0001 起首个空位；跳过 0000 保留值）。
 * 已全满（FFFF 个聊天）返回 null。
 */
export function nextFreeChatCode(state: CardState | null | undefined): string | null {
  const chats = readChatsState(state as CardState);
  const used = new Set<string>();
  if (chats) {
    for (const code of Object.keys(chats.entries)) {
      if (/^[0-9A-Fa-f]{1,4}$/.test(code)) used.add(pad4(parseInt(code, 16)));
    }
  }
  for (let code = CHAT_CODE_MIN; code <= CHAT_CODE_MAX; code += 1) {
    const hex = pad4(code);
    if (!used.has(hex)) return hex;
  }
  return null;
}

export interface UpsertChatEntryInput {
  kind: 'private' | 'group';
  name: string;
  /** 已知编号（规范 4 位 hex）则复用；缺省分配新编号。 */
  chatCode?: string;
  perspective?: string;
  members?: string[];
  now?: number;
}

export interface UpsertChatEntryResult {
  ok: boolean;
  error?: string;
  entry?: ChatRegistryEntry;
  /** 是否新建了注册记录（false = 复用已有）。 */
  created: boolean;
}

/**
 * 登记或更新一个聊天：
 * - 编号已存在 → 原样返回该记录（编号唯一对应聊天，永不改绑）；
 * - 名字已注册（同 kind）→ 原样返回（不重复注册）；
 * - 否则分配新编号并登记；perspective/members 缺省 ['00']。
 */
export function upsertChatEntry(state: CardState, input: UpsertChatEntryInput): UpsertChatEntryResult {
  const chats = ensureChatsState(state);
  if (!chats) return { ok: false, error: '角色卡状态不可写（modules 缺失）。', created: false };

  const name = String(input.name ?? '').trim();
  if (name === '') return { ok: false, error: '会话名不能为空。', created: false };
  if (input.kind !== 'private' && input.kind !== 'group') {
    return { ok: false, error: '会话类型无效。', created: false };
  }

  // 编号已注册：唯一对应一个聊天，直接返回。
  if (input.chatCode !== undefined) {
    const normalized = normalizeChatCode(input.chatCode);
    if (normalized === null) return { ok: false, error: `聊天编号无效：${input.chatCode}`, created: false };
    const existing = chats.entries[normalized];
    if (isRecord(existing)) return { ok: true, entry: existing as ChatRegistryEntry, created: false };
  }

  // 同名已注册：复用。
  const byName = findChatEntryByName(state, input.kind, name);
  if (byName !== null) return { ok: true, entry: byName, created: false };

  let chatCode: string;
  if (input.chatCode !== undefined) {
    // 调用方指定了编号但还没注册（如把正文里的旧编号补登记）。
    chatCode = normalizeChatCode(input.chatCode)!;
  } else {
    const next = nextFreeChatCode(state);
    if (next === null) return { ok: false, error: '聊天编号已用尽（0001–FFFF）。', created: false };
    chatCode = next;
  }

  const members = Array.isArray(input.members)
    ? [...new Set(input.members.map(seq => normalizeSeq(seq)).filter((seq): seq is string => seq !== null))]
    : [];
  if (!members.includes('00')) members.unshift('00');
  const perspectiveRaw = normalizeSeq(input.perspective ?? '00') ?? '00';
  if (!members.includes(perspectiveRaw)) members.push(perspectiveRaw);

  const entry: ChatRegistryEntry = {
    chatCode,
    kind: input.kind,
    name,
    perspective: perspectiveRaw,
    members,
    createdAt: typeof input.now === 'number' && Number.isFinite(input.now) ? input.now : Date.now(),
  };
  chats.entries[chatCode] = entry;
  return { ok: true, entry, created: true };
}

/**
 * 角色码分配：01–FF 首个未占用（与 messages/service 的 nextFreeRoleCode 同规则，
 * 这里复制一份避免循环依赖：chats 模块不 import messages 模块内部）。
 */
export function nextFreeContactRoleCode(state: CardState | null | undefined): number {
  const used = new Set<number>();
  const contacts: unknown = state?.profile?.contacts;
  if (Array.isArray(contacts)) {
    for (const contact of contacts) {
      if (!isRecord(contact)) continue;
      const code = Number(contact.roleCode);
      if (Number.isInteger(code) && code > 0) used.add(code);
    }
  }
  for (let code = 1; code <= 0xff; code += 1) {
    if (!used.has(code)) return code;
  }
  return 0xff;
}

/** 联系人网名 -> 序号（2 位 hex）；找不到返回 null。 */
export function contactSeqByName(state: CardState | null | undefined, name: string): string | null {
  const target = String(name ?? '').trim();
  if (target === '') return null;
  const contacts: unknown = state?.profile?.contacts;
  if (!Array.isArray(contacts)) return null;
  for (const contact of contacts) {
    if (!isRecord(contact)) continue;
    const names = [contact.nickname, contact.name].filter(
      (value): value is string => typeof value === 'string' && value.trim() !== '',
    );
    if (names.includes(target)) {
      const code = Number(contact.roleCode);
      if (Number.isInteger(code) && code >= 0 && code <= 0xff) {
        return code.toString(16).toUpperCase().padStart(2, '0');
      }
    }
  }
  return null;
}

/** 序号 -> 联系人网名（昵称优先）；找不到返回 null。 */
export function contactNameBySeq(state: CardState | null | undefined, seq: string): string | null {
  const normalized = normalizeSeq(seq);
  if (normalized === null || normalized === '00') return null;
  const code = parseInt(normalized, 16);
  const contacts: unknown = state?.profile?.contacts;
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
}

/** 群聊成员表：mainMembers（姓名数组或文本）+ otherMembers 里能对上联系人的序号列表。 */
export function groupMemberSeqs(state: CardState | null | undefined, groupName: string): string[] {
  const target = String(groupName ?? '').trim();
  const groups: unknown = state?.profile?.groups;
  if (!Array.isArray(groups)) return [];
  for (const group of groups) {
    if (!isRecord(group)) continue;
    if (String(group.name ?? '').trim() !== target) continue;
    const seqs: string[] = [];
    const pushName = (value: unknown): void => {
      if (typeof value !== 'string') return;
      const seq = contactSeqByName(state, value);
      if (seq !== null && !seqs.includes(seq)) seqs.push(seq);
    };
    const main = group.mainMembers;
    if (Array.isArray(main)) main.forEach(pushName);
    else if (typeof main === 'string' && main.trim() !== '') pushName(main);
    const other = group.otherMembers;
    if (Array.isArray(other)) other.forEach(pushName);
    else if (typeof other === 'string' && other.trim() !== '') {
      // 自由文本成员（如「爸爸和妈妈」）：按名字拆不出来的不猜，忽略。
      pushName(other);
    }
    return seqs;
  }
  return [];
}

/**
 * 新建聊天（AI 写 `私聊:新` / `群聊:新`）时的一站式登记：
 * - 新人物：分配角色码 01–FF 首个未占用并写进 profile.contacts（照旧按「新朋友 / 未登记」展示）；
 * - 新群：写进 profile.groups（mainMembers 由 members 序号反解的网名组成）；
 * - 同时分配聊天编号并写 chats 注册表。
 */
export function registerNewChat(
  state: CardState,
  input: {
    kind: 'private' | 'group';
    /** 私聊网名 / 群名。 */
    name: string;
    /** 群聊成员序号列表（只能是已有序号）；私聊忽略。 */
    memberSeqs?: string[];
    now?: number;
  },
): UpsertChatEntryResult {
  const name = String(input.name ?? '').trim();
  if (name === '') return { ok: false, error: '会话名不能为空。', created: false };

  const now = typeof input.now === 'number' && Number.isFinite(input.now) ? input.now : Date.now();

  if (input.kind === 'private') {
    // 新人物：已存在则复用；不存在则分配角色码并登记联系人。
    const existingSeq = contactSeqByName(state, name);
    if (existingSeq === null) {
      const contacts: unknown = state.profile.contacts;
      if (!Array.isArray(contacts)) return { ok: false, error: '联系人列表不可写。', created: false };
      if (contacts.length >= 0xff) return { ok: false, error: '联系人数量已达上限（255 个角色码）。', created: false };
      const roleCode = nextFreeContactRoleCode(state);
      const contact: UnknownRecord = {
        id: `contact-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        nickname: name,
        roleCode,
        avatar: '',
        chatBg: '',
        dynamicBg: '',
      };
      (contacts as UnknownRecord[]).push(contact);
    }
    const seq = contactSeqByName(state, name);
    return upsertChatEntry(state, { kind: 'private', name, members: seq !== null ? ['00', seq] : ['00'], now });
  }

  // 新群：已存在则复用；不存在则登记群（成员=序号反解的网名）。
  const groups: unknown = state.profile.groups;
  if (!Array.isArray(groups)) return { ok: false, error: '群聊列表不可写。', created: false };
  let exists = false;
  for (const group of groups) {
    if (isRecord(group) && String(group.name ?? '').trim() === name) {
      exists = true;
      break;
    }
  }
  if (!exists) {
    const memberNames: string[] = [];
    for (const seq of input.memberSeqs ?? []) {
      const normalized = normalizeSeq(seq);
      // V1.11：成员可以是序号（旧格式，反解为网名）或名字（新格式，直接用）。
      const memberName = normalized !== null && normalized !== '00'
        ? contactNameBySeq(state, normalized)
        : (normalized === null ? String(seq).trim() : null);
      if (memberName !== null && !memberNames.includes(memberName)) memberNames.push(memberName);
    }
    const group: UnknownRecord = {
      id: `group-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      avatar: '',
      mainMembers: memberNames,
      otherMembers: '',
      description: '',
      chatBg: '',
    };
    (groups as UnknownRecord[]).push(group);
  }
  return upsertChatEntry(state, { kind: 'group', name, members: input.memberSeqs ?? [], now });
}
