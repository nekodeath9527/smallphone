/**
 * 「角色数据」子页的读写模型（纯函数，不依赖 Vue / DOM）。
 *
 * 对齐旧版 V6.19：
 * - 角色（`profile.contacts`）：头像 / 姓名 / 网名 / 内部ID / 邮箱 / 聊天背景 / 动态背景 /
 *   线上聊天风格；角色码只读。
 * - 群聊（`profile.groups`）：头像 / 群名 / 重要人物（用户固定第一）/ 其他成员 / 群简介 /
 *   聊天背景。
 *
 * 所有写函数都就地修改 `state` 并返回 `{ ok, error?, changed? }`，由页面决定何时
 * `scheduleSave()`。读取函数对缺失 / 坏类型数据一律容错，不抛错。
 */
import type { CardState } from '../../core/card-state';
import { asArray, asRecord, str } from './state-read';
import { formatRoleCode } from './view-model';

/** 00 预留给「我」；联系人角色码 01–FF。 */
export const USER_ROLE_CODE = 0;
export const FIRST_CONTACT_ROLE_CODE = 1;
export const MAX_ROLE_CODE = 0xff;

interface ProfileContext {
  profile: Record<string, unknown>;
  user: Record<string, unknown>;
  contacts: unknown[];
  groups: unknown[];
}

function ensureProfile(state: CardState | null | undefined): ProfileContext | null {
  if (!state || typeof state !== 'object') return null;
  const root = state as unknown as Record<string, unknown>;
  let profile = root.profile;
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    profile = {};
    root.profile = profile;
  }
  const record = profile as Record<string, unknown>;
  if (!record.user || typeof record.user !== 'object' || Array.isArray(record.user)) record.user = {};
  if (!Array.isArray(record.contacts)) record.contacts = [];
  if (!Array.isArray(record.groups)) record.groups = [];
  return {
    profile: record,
    user: record.user as Record<string, unknown>,
    contacts: record.contacts as unknown[],
    groups: record.groups as unknown[],
  };
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function trimmed(value: unknown): string {
  return text(value).trim();
}

function firstAsset(state: unknown, key: 'randomAvatars' | 'backgrounds'): string {
  const assets = asRecord(asRecord(state).assets);
  const found = asArray(assets[key]).find(item => typeof item === 'string' && item.trim() !== '');
  return typeof found === 'string' ? found : '';
}

/** 用户姓名（群聊「重要人物」里固定第一）；`{{user}}` 原样保留。 */
export function readUserName(state: unknown): string {
  const user = asRecord(asRecord(asRecord(state).profile).user);
  const name = trimmed(user.name);
  return name || '{{user}}';
}

function uniqueId(base: string, existing: Set<string>): string {
  if (!existing.has(base)) return base;
  let suffix = 2;
  while (existing.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

function uniqueName(base: string, existing: Set<string>): string {
  if (!existing.has(base)) return base;
  let suffix = 2;
  while (existing.has(`${base}${suffix}`)) suffix += 1;
  return `${base}${suffix}`;
}

/* --------------------------------------------------------------------------
 * 只读列表
 * ------------------------------------------------------------------------ */

export interface ContactRow {
  index: number;
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  roleLabel: string;
}

export function listContactRows(state: unknown): ContactRow[] {
  const contacts = asArray(asRecord(asRecord(state).profile).contacts);
  const rows: ContactRow[] = [];
  contacts.forEach((item, index) => {
    const record = asRecord(item);
    rows.push({
      index,
      id: str(record.id),
      name: str(record.name),
      nickname: str(record.nickname),
      avatar: str(record.avatar),
      roleLabel: formatRoleCode(record.roleCode),
    });
  });
  return rows;
}

/** 把 `mainMembers`（数组或旧版自由文本）拆成去重后的姓名列表。 */
export function normalizeMemberList(value: unknown): string[] {
  let parts: string[] = [];
  if (Array.isArray(value)) {
    parts = value.filter((item): item is string => typeof item === 'string');
  } else if (typeof value === 'string') {
    parts = value.split(/[,，、;；\n]+/);
  }
  const result: string[] = [];
  for (const part of parts) {
    const name = part.trim();
    if (name !== '' && !result.includes(name)) result.push(name);
  }
  return result;
}

/** 重要人物：用户固定第一，其余去重保留。 */
export function withUserFirst(members: readonly unknown[], userMember: string): string[] {
  const result: string[] = [userMember];
  for (const raw of members) {
    if (typeof raw !== 'string') continue;
    const name = raw.trim();
    if (name !== '' && !result.includes(name)) result.push(name);
  }
  return result;
}

export interface GroupRow {
  index: number;
  id: string;
  name: string;
  avatar: string;
  mainCount: number;
  memberLabel: string;
}

export function listGroupRows(state: unknown): GroupRow[] {
  const groups = asArray(asRecord(asRecord(state).profile).groups);
  const rows: GroupRow[] = [];
  groups.forEach((item, index) => {
    const record = asRecord(item);
    const mainCount = normalizeMemberList(record.mainMembers).length;
    rows.push({
      index,
      id: str(record.id),
      name: str(record.name),
      avatar: str(record.avatar),
      mainCount,
      memberLabel: mainCount > 0 ? `${mainCount} 位重要成员` : '暂无重要成员',
    });
  });
  return rows;
}

/* --------------------------------------------------------------------------
 * 角色（联系人）
 * ------------------------------------------------------------------------ */

export function nextRoleCode(contacts: unknown): number | null {
  const used = new Set<number>();
  for (const item of asArray(contacts)) {
    const numeric = Number(asRecord(item).roleCode);
    if (Number.isInteger(numeric) && numeric >= FIRST_CONTACT_ROLE_CODE && numeric <= MAX_ROLE_CODE) {
      used.add(numeric);
    }
  }
  for (let code = FIRST_CONTACT_ROLE_CODE; code <= MAX_ROLE_CODE; code += 1) {
    if (!used.has(code)) return code;
  }
  return null;
}

export interface ContactDraft {
  index: number;
  name: string;
  nickname: string;
  id: string;
  email: string;
  avatar: string;
  chatBg: string;
  dynamicBg: string;
  onlineStyle: string;
  roleCode: number;
  roleLabel: string;
}

export const CONTACT_EDITABLE_KEYS = [
  'name', 'nickname', 'id', 'email', 'avatar', 'chatBg', 'dynamicBg', 'onlineStyle',
] as const;

export type ContactEditableKey = (typeof CONTACT_EDITABLE_KEYS)[number];

export function createContactDraft(state: unknown, index: number): ContactDraft | null {
  const item = asArray(asRecord(asRecord(state).profile).contacts)[index];
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const record = asRecord(item);
  const numeric = Number(record.roleCode);
  return {
    index,
    name: str(record.name),
    nickname: str(record.nickname),
    id: str(record.id),
    email: str(record.email),
    avatar: str(record.avatar),
    chatBg: str(record.chatBg),
    dynamicBg: str(record.dynamicBg),
    onlineStyle: str(record.onlineStyle),
    roleCode: Number.isFinite(numeric) ? numeric : USER_ROLE_CODE,
    roleLabel: formatRoleCode(record.roleCode),
  };
}

export interface AddContactResult {
  ok: boolean;
  error?: string;
  index?: number;
  contact?: Record<string, unknown>;
}

/**
 * 新增一个默认角色：最小未用角色码（01–FF，00 留给用户）、时间戳 id、中性默认名、
 * 头像 / 背景取库首项或留空。
 */
export function addContact(state: CardState | null | undefined, now = Date.now()): AddContactResult {
  const ctx = ensureProfile(state);
  if (!ctx) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  const roleCode = nextRoleCode(ctx.contacts);
  if (roleCode === null) {
    return { ok: false, error: '角色码已用尽（01–FF 共 255 个），无法再添加角色。' };
  }
  const ids = new Set(ctx.contacts.map(item => str(asRecord(item).id)));
  const names = new Set(ctx.contacts.map(item => str(asRecord(item).name)));
  const avatar = firstAsset(state, 'randomAvatars');
  const bg = firstAsset(state, 'backgrounds');
  const contact: Record<string, unknown> = {
    id: uniqueId(`contact-${now}`, ids),
    name: uniqueName('新角色', names),
    nickname: '新朋友',
    avatar,
    email: '',
    chatBg: bg,
    dynamicBg: bg,
    onlineStyle: '',
    roleCode,
  };
  ctx.contacts.push(contact);
  return { ok: true, index: ctx.contacts.length - 1, contact };
}

export interface EditResult {
  ok: boolean;
  error?: string;
  /** 真正发生变化的字段名。 */
  changed: string[];
}

/** 角色改名时，把群聊「重要人物」里的旧姓名同步成新姓名。 */
function renameMemberInGroups(groups: unknown[], oldName: string, newName: string): void {
  if (oldName === '' || oldName === newName) return;
  for (const raw of groups) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const group = raw as Record<string, unknown>;
    const members = normalizeMemberList(group.mainMembers);
    if (!members.includes(oldName)) continue;
    if (Array.isArray(group.mainMembers)) {
      group.mainMembers = withUserFirst(
        members.map(name => (name === oldName ? newName : name)),
        members[0] === oldName ? newName : (members[0] ?? ''),
      );
    } else if (typeof group.mainMembers === 'string') {
      group.mainMembers = members.map(name => (name === oldName ? newName : name)).join('、');
    }
  }
}

/** 删除角色时，把群聊「重要人物」里只剩该角色的姓名移除（用户/其他角色同名时保留）。 */
function removeMemberFromGroups(groups: unknown[], name: string, keep: boolean): void {
  if (name === '' || keep) return;
  for (const raw of groups) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const group = raw as Record<string, unknown>;
    const members = normalizeMemberList(group.mainMembers);
    if (!members.includes(name)) continue;
    const next = members.filter(member => member !== name);
    if (Array.isArray(group.mainMembers)) group.mainMembers = next;
    else if (typeof group.mainMembers === 'string') group.mainMembers = next.join('、');
  }
}

/**
 * 保存角色编辑（就地修改）。`name` 必填且不能与其它角色重名；`id` 为空时保留原值，
 * 非空且与其它角色重复时报错；角色码永远不会被这里改写。
 */
export function updateContact(
  state: CardState | null | undefined,
  index: number,
  patch: Partial<Record<ContactEditableKey, unknown>>,
): EditResult {
  const ctx = ensureProfile(state);
  if (!ctx) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。', changed: [] };
  const raw = ctx.contacts[index];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '找不到要保存的角色，可能已被删除。', changed: [] };
  }
  const contact = raw as Record<string, unknown>;
  const changed: string[] = [];
  const next: Partial<Record<ContactEditableKey, string>> = {};

  if ('name' in patch) {
    const name = trimmed(patch.name);
    if (name === '') return { ok: false, error: '角色姓名不能为空。', changed: [] };
    const duplicate = ctx.contacts.some((item, itemIndex) => itemIndex !== index && trimmed(asRecord(item).name) === name);
    if (duplicate) return { ok: false, error: `已有同名角色「${name}」，请换一个姓名。`, changed: [] };
    next.name = name;
  }
  if ('id' in patch) {
    const existing = trimmed(contact.id);
    const id = trimmed(patch.id) || existing;
    const duplicate = ctx.contacts.some((item, itemIndex) => itemIndex !== index && trimmed(asRecord(item).id) === id);
    if (id !== '' && duplicate) return { ok: false, error: `内部ID「${id}」已被其他角色使用。`, changed: [] };
    if (id !== '') next.id = id;
  }
  for (const key of ['nickname', 'email', 'avatar', 'chatBg', 'dynamicBg', 'onlineStyle'] as const) {
    if (key in patch) next[key] = trimmed(patch[key]);
  }

  const oldName = trimmed(contact.name);
  let nameChanged = false;
  for (const key of CONTACT_EDITABLE_KEYS) {
    if (!(key in next)) continue;
    const value = next[key] as string;
    if (str(contact[key]) === value) continue;
    contact[key] = value;
    changed.push(key);
    if (key === 'name') nameChanged = true;
  }
  if (nameChanged) renameMemberInGroups(ctx.groups, oldName, str(contact.name));
  return { ok: true, changed };
}

export interface RemoveResult {
  ok: boolean;
  error?: string;
  removed?: { name: string; id: string };
}

export function removeContact(state: CardState | null | undefined, index: number): RemoveResult {
  const ctx = ensureProfile(state);
  if (!ctx) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  const raw = ctx.contacts[index];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '找不到要删除的角色，可能已被删除。' };
  }
  const record = asRecord(raw);
  const removed = { name: str(record.name), id: str(record.id) };
  ctx.contacts.splice(index, 1);
  const stillUsed = ctx.contacts.some(item => trimmed(asRecord(item).name) === removed.name);
  removeMemberFromGroups(ctx.groups, removed.name, removed.name === readUserName(state) || stillUsed);
  return { ok: true, removed };
}

/* --------------------------------------------------------------------------
 * 群聊
 * ------------------------------------------------------------------------ */

export interface GroupDraft {
  index: number;
  name: string;
  avatar: string;
  chatBg: string;
  description: string;
  otherMembers: string;
  mainMembers: string[];
  /** 可选的重要人物：用户（第一）+ 全部联系人 + 该群原有的未知姓名。 */
  candidates: string[];
  userMember: string;
}

export function createGroupDraft(state: unknown, index: number): GroupDraft | null {
  const item = asArray(asRecord(asRecord(state).profile).groups)[index];
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const record = asRecord(item);
  const userMember = readUserName(state);
  const mainMembers = withUserFirst(normalizeMemberList(record.mainMembers), userMember);
  const contacts = asArray(asRecord(asRecord(state).profile).contacts)
    .map(contact => trimmed(asRecord(contact).name))
    .filter(name => name !== '');
  const candidates: string[] = [];
  for (const name of [userMember, ...contacts, ...mainMembers]) {
    if (name !== '' && !candidates.includes(name)) candidates.push(name);
  }
  let otherMembers = '';
  if (Array.isArray(record.otherMembers)) otherMembers = normalizeMemberList(record.otherMembers).join('、');
  else otherMembers = str(record.otherMembers);
  return {
    index,
    name: str(record.name),
    avatar: str(record.avatar),
    chatBg: str(record.chatBg),
    description: str(record.description),
    otherMembers,
    mainMembers,
    candidates,
    userMember,
  };
}

export interface AddGroupResult {
  ok: boolean;
  error?: string;
  index?: number;
  group?: Record<string, unknown>;
}

export function addGroup(state: CardState | null | undefined, now = Date.now()): AddGroupResult {
  const ctx = ensureProfile(state);
  if (!ctx) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  const ids = new Set(ctx.groups.map(item => str(asRecord(item).id)));
  const names = new Set(ctx.groups.map(item => str(asRecord(item).name)));
  const group: Record<string, unknown> = {
    id: uniqueId(`group-${now}`, ids),
    name: uniqueName('新群聊', names),
    avatar: firstAsset(state, 'randomAvatars'),
    mainMembers: [readUserName(state)],
    otherMembers: '',
    description: '',
    chatBg: firstAsset(state, 'backgrounds'),
  };
  ctx.groups.push(group);
  return { ok: true, index: ctx.groups.length - 1, group };
}

export const GROUP_EDITABLE_KEYS = [
  'name', 'avatar', 'chatBg', 'description', 'otherMembers', 'mainMembers',
] as const;

export type GroupEditableKey = (typeof GROUP_EDITABLE_KEYS)[number];

/**
 * 保存群聊编辑（就地修改）。群名必填且不能与其它群重名；`mainMembers` 会被规范化为
 * 「用户固定第一 + 其余去重」；`otherMembers` 以字符串保存（旧版自由文本）。
 */
export function updateGroup(
  state: CardState | null | undefined,
  index: number,
  patch: Partial<Record<GroupEditableKey, unknown>>,
): EditResult {
  const ctx = ensureProfile(state);
  if (!ctx) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。', changed: [] };
  const raw = ctx.groups[index];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '找不到要保存的群聊，可能已被删除。', changed: [] };
  }
  const group = raw as Record<string, unknown>;
  const userMember = readUserName(state);
  const changed: string[] = [];

  if ('name' in patch) {
    const name = trimmed(patch.name);
    if (name === '') return { ok: false, error: '群聊名称不能为空。', changed: [] };
    const duplicate = ctx.groups.some((item, itemIndex) => itemIndex !== index && trimmed(asRecord(item).name) === name);
    if (duplicate) return { ok: false, error: `已有同名群聊「${name}」，请换一个群名。`, changed: [] };
    if (str(group.name) !== name) {
      group.name = name;
      changed.push('name');
    }
  }
  for (const key of ['avatar', 'chatBg', 'description'] as const) {
    if (!(key in patch)) continue;
    const value = trimmed(patch[key]);
    if (str(group[key]) === value) continue;
    group[key] = value;
    changed.push(key);
  }
  if ('otherMembers' in patch) {
    const rawValue = patch.otherMembers;
    const value = Array.isArray(rawValue)
      ? normalizeMemberList(rawValue).join('、')
      : trimmed(rawValue);
    const current = Array.isArray(group.otherMembers)
      ? normalizeMemberList(group.otherMembers).join('、')
      : str(group.otherMembers);
    if (current !== value) {
      group.otherMembers = value;
      changed.push('otherMembers');
    }
  }
  if ('mainMembers' in patch) {
    const value = withUserFirst(normalizeMemberList(patch.mainMembers), userMember);
    // 旧数据可能是字符串或顺序不对的数组；保存时一律规范成「用户第一」的数组。
    const rawCurrent = group.mainMembers;
    const same = Array.isArray(rawCurrent) && JSON.stringify(rawCurrent) === JSON.stringify(value);
    if (!same) {
      group.mainMembers = value;
      changed.push('mainMembers');
    }
  }
  return { ok: true, changed };
}

export function removeGroup(state: CardState | null | undefined, index: number): RemoveResult {
  const ctx = ensureProfile(state);
  if (!ctx) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  const raw = ctx.groups[index];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '找不到要删除的群聊，可能已被删除。' };
  }
  const record = asRecord(raw);
  const removed = { name: str(record.name), id: str(record.id) };
  ctx.groups.splice(index, 1);
  return { ok: true, removed };
}
