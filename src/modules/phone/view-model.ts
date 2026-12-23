/**
 * 电话模块的只读视图模型：把角色卡里的联系人与群聊整理成界面行。
 * 只读，不修改 state；对缺字段 / 旧数据形态做容错。
 */

export interface ContactRow {
  key: string;
  id: string;
  displayName: string;
  meta: string;
  avatar: string;
  initial: string;
  tint: string;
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

type UnknownRecord = Record<string, unknown>;

const TINTS = ['#4f46e5', '#be185d', '#b45309', '#047857', '#1d4ed8', '#6d28d9', '#b91c1c', '#0f766e'];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function hashOf(input: string): number {
  let hash = 0;
  for (let index = 0; index < input.length; index++) {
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

/** 角色码按 0.1 的规则展示为两位大写十六进制（00 留给「我」，联系人从 01 起）。 */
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

/** 群成员里的 `{{user}}` 模板只用于界面展示时显示成「我」，不改动原数据。 */
function displayMember(name: string): string {
  return name.replace(/\{\{\s*user\s*\}\}/gi, '我');
}

export function buildContactRows(raw: unknown): ContactRow[] {
  if (!Array.isArray(raw)) return [];
  const rows: ContactRow[] = [];

  for (let index = 0; index < raw.length; index++) {
    const entry: unknown = raw[index];
    if (!isRecord(entry)) continue;

    const id = text(entry.id) || `contact-${index + 1}`;
    const nickname = text(entry.nickname);
    const name = text(entry.name);
    const displayName = nickname || name || '未命名联系人';
    const roleLabel = roleLabelOf(entry.roleCode);

    const metaParts: string[] = [];
    if (name && name !== displayName) metaParts.push(name);
    if (roleLabel) metaParts.push(`角色码 ${roleLabel}`);

    rows.push({
      key: `c-${index}-${id}`,
      id,
      displayName,
      meta: metaParts.join(' · '),
      avatar: text(entry.avatar),
      initial: initialOf(displayName),
      tint: tintOf(id || displayName),
    });
  }

  return rows;
}

export function buildGroupRows(raw: unknown): GroupRow[] {
  if (!Array.isArray(raw)) return [];
  const rows: GroupRow[] = [];

  for (let index = 0; index < raw.length; index++) {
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
