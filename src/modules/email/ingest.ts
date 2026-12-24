/**
 * 邮箱 · AI 内容块 ingest（`<phone_module type="email">` / JSON 或 YAML 均可）。
 *
 * 兼容：
 * - 旧版：`{ date, time, emails: [{ id, sender:{name,email}, date, time, title, preview,
 *   read, starred, content, attachment:{name,size,desc}|null }] }`
 * - 新版扁平：`{ emails: [{ sender, email, subject, preview, content, time, read, starred, attachment? }] }`
 * - 可能夹带的 `contacts` / `archive` / `settings` 字段（尽量合并）。
 * 幂等：同一 blockHash 只应用一次；已存在邮件按 id / 身份键合并，保留用户本地已读/星标/归档。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { AiContentSource, PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  EMAIL_APPLIED_HASH_LIMIT,
  EMAIL_SIGNATURE_MAX_LENGTH,
  createInitialEmailState,
  isValidEmailState,
  normalizeContactSeeds,
  normalizeEmailKey,
  normalizeEmailPageSize,
  normalizeEmailRecord,
  normalizeEmailSettings,
  normalizeEmailState,
  type EmailContactSeed,
  type EmailRecord,
  type EmailSettings,
  type EmailState,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

const NESTED_KEYS = ['email', 'mail', 'emails', 'data', 'payload', 'result', 'content', 'output', 'phone_module', 'phoneModule', 'inbox', 'mailbox'];
const ITEM_KEYS = ['emails', 'mails', 'mailList', 'mail_list', 'mailbox', 'inbox', 'messages', 'items', 'list'];

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function firstText(...values: unknown[]): string {
  for (const value of values) {
    const t = text(value);
    if (t) return t;
  }
  return '';
}

function tryJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!/^[\[{]/.test(trimmed)) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function looksLikeSingleEmail(record: UnknownRecord): boolean {
  if (ITEM_KEYS.some(key => Array.isArray(record[key]))) return false;
  return (
    'subject' in record ||
    'title' in record ||
    ('sender' in record && ('content' in record || 'body' in record || 'preview' in record || 'email' in record))
  );
}

/** 从任意 AI 数据里找出 email 数据本体，容错嵌套与 JSON 字符串。 */
export function extractEmailPayload(raw: unknown, depth = 0): UnknownRecord | null {
  if (depth > 5) return null;
  const parsed = tryJson(raw);
  if (!isRecord(parsed)) return null;
  if (ITEM_KEYS.some(key => Array.isArray(parsed[key])) || looksLikeSingleEmail(parsed)) return parsed;
  for (const key of NESTED_KEYS) {
    if (!(key in parsed)) continue;
    const candidate = parsed[key];
    if (Array.isArray(candidate)) {
      if (key === 'email' || key === 'emails' || key === 'mail' || key === 'mails') return { emails: candidate };
      continue;
    }
    const found = extractEmailPayload(candidate, depth + 1);
    if (found) {
      // 外层可能有 date/time 兜底
      const merged: UnknownRecord = { ...found };
      for (const meta of ['date', 'time', 'settings', 'contacts', 'archive']) {
        if (!(meta in merged) && meta in parsed) merged[meta] = parsed[meta];
      }
      return merged;
    }
  }
  return null;
}

function extractItems(root: UnknownRecord): unknown[] {
  for (const key of ITEM_KEYS) {
    const value = root[key];
    if (Array.isArray(value)) return value;
  }
  if (isRecord(root.email) && (('subject' in root.email) || ('title' in root.email) || ('sender' in root.email))) return [root.email];
  if (looksLikeSingleEmail(root)) return [root];
  return [];
}

function extractArchiveRefs(root: UnknownRecord, data: UnknownRecord): unknown[] {
  for (const source of [root, data]) {
    for (const key of ['archive', 'archived', 'archivedEmails', 'archived_emails', 'archivedIds', 'archived_ids', 'archiveList', 'archive_list']) {
      if (Array.isArray(source[key])) return source[key] as unknown[];
    }
  }
  return [];
}

function extractIncomingSettings(root: UnknownRecord, data: UnknownRecord): UnknownRecord | null {
  for (const source of [root, data]) {
    for (const key of ['settings', 'mailSettings', 'mail_settings', 'emailSettings', 'email_settings', 'preferences', 'prefs']) {
      if (isRecord(source[key])) return source[key] as UnknownRecord;
    }
  }
  return null;
}

function mergeIncomingSettings(current: EmailSettings, raw: UnknownRecord | null): EmailSettings {
  if (!raw) return current;
  const patch = { ...current };
  let touched = false;
  if ('signature' in raw || 'sign' in raw || 'signatureText' in raw) {
    patch.signature = firstText(raw.signature, raw.sign, raw.signatureText).slice(0, EMAIL_SIGNATURE_MAX_LENGTH);
    touched = true;
  }
  if ('autoRead' in raw || 'auto_read' in raw || 'autoMarkRead' in raw) {
    patch.autoRead = normalizeEmailSettings({ autoRead: raw.autoRead ?? raw.auto_read ?? raw.autoMarkRead }).autoRead;
    touched = true;
  }
  if ('pageSize' in raw || 'page_size' in raw || 'perPage' in raw || 'per_page' in raw) {
    const value = raw.pageSize ?? raw.page_size ?? raw.perPage ?? raw.per_page;
    // 合法性由 normalize 决定；非法值保留旧值，避免 AI 乱写把设置打坏。
    const numeric = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
    if ([5, 10, 20].includes(numeric)) {
      patch.pageSize = normalizeEmailPageSize(numeric);
      touched = true;
    }
  }
  return touched ? normalizeEmailSettings(patch) : current;
}

function emailIdentityKey(record: EmailRecord): string {
  return [
    record.direction,
    normalizeEmailKey(record.senderEmail || record.sender),
    normalizeEmailKey(record.toEmail || record.toName),
    record.date,
    record.time,
    record.subject.trim().toLowerCase(),
  ].join('|');
}

/** 真实来源只取自捕获上下文；AI payload 自带的 origin/source 字段一律不可信。 */
function sourceFromContext(ctx: PhoneAppIngestContext): AiContentSource {
  return {
    chatId: typeof ctx.chatId === 'string' ? ctx.chatId : '',
    floor: typeof ctx.floor === 'number' && Number.isFinite(ctx.floor) ? Math.trunc(ctx.floor) : null,
    blockHash: typeof ctx.blockHash === 'string' ? ctx.blockHash : '',
  };
}

function sourceMatchesScope(source: AiContentSource | undefined, scope: PhoneAppSourceScope): boolean {
  return !!source
    && source.chatId === scope.chatId
    && source.floor !== null
    && source.floor === scope.floor;
}

/** AI 记录强制归为 origin:'ai' 并写入真实来源；payload 里的 localTouched 也不能伪造 pin。 */
function stampAiRecord(record: EmailRecord, source: AiContentSource): EmailRecord {
  const next: EmailRecord = { ...record, origin: 'ai', source: { ...source } };
  delete next.localTouched;
  return next;
}

/** 旧记录 + 新来的同一封邮件：内容用新的，用户本地状态（已读/星标/归档）保留。 */
function mergeEmailRecord(old: EmailRecord, incoming: EmailRecord): EmailRecord {
  const keepLocalOrigin = old.origin === 'local';
  const localTouched = old.localTouched === true || incoming.localTouched === true;
  const merged: EmailRecord = {
    ...old,
    ...incoming,
    id: old.id,
    // 本地用户状态优先；新来的只对新建记录生效。
    read: old.read,
    starred: old.starred,
    archived: old.archived,
    // 本地手动发出的邮件保留 local 标记；其它继承 incoming.origin。
    origin: keepLocalOrigin ? 'local' : incoming.origin,
    sender: incoming.sender || old.sender,
    senderEmail: incoming.senderEmail || old.senderEmail,
    toName: incoming.toName || old.toName,
    toEmail: incoming.toEmail || old.toEmail,
    subject: incoming.subject || old.subject,
    preview: incoming.preview || old.preview,
    content: incoming.content || old.content,
    date: incoming.date || old.date,
    time: incoming.time || old.time,
    timestamp: incoming.timestamp || old.timestamp,
    attachment: incoming.attachment ?? old.attachment,
    inReplyTo: incoming.inReplyTo || old.inReplyTo,
  };
  if (keepLocalOrigin) {
    if (old.source) merged.source = old.source;
    else delete merged.source;
  } else if (incoming.source) {
    merged.source = incoming.source;
  } else {
    delete merged.source;
  }
  if (localTouched) merged.localTouched = true;
  else delete merged.localTouched;
  return merged;
}

function mergeContactSeeds(existing: EmailContactSeed[], incoming: EmailContactSeed[], source: AiContentSource): EmailContactSeed[] {
  const out = existing.slice();
  const seen = new Set(existing.map(item => (item.email ? normalizeEmailKey(item.email) : `name:${item.name.trim().toLowerCase()}`)));
  for (const seed of incoming) {
    const key = seed.email ? normalizeEmailKey(seed.email) : `name:${seed.name.trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    // 忽略 payload 伪造的来源，统一盖当前上下文来源。
    out.push({ ...seed, source: { ...source } });
  }
  return out.slice(0, 120);
}

export interface IngestEmailResult {
  consumed: boolean;
  applied: boolean;
  added: number;
  updated: number;
  archived: number;
  skipped: number;
}

/**
 * 合并一次 AI email 块进 `state.modules.email`。
 * 返回 true 表示已消费（类型匹配）；同一 blockHash 重复调用不会二次改 state。
 */
export function ingestEmailContent(
  state: CardState,
  data: Record<string, unknown>,
  ctx: PhoneAppIngestContext,
): boolean {
  if (ctx.type !== 'email') return false;
  const rawState = getModuleState<unknown>(state, 'email', undefined);
  const base: EmailState = isValidEmailState(rawState) ? normalizeEmailState(rawState) : createInitialEmailState();
  if (base.appliedHashes.includes(ctx.blockHash)) return true;
  if (!isRecord(data)) return true;

  const now = Date.now();
  const source = sourceFromContext(ctx);
  const root = extractEmailPayload(data) ?? data;
  const fallbackDate = firstText(root.date, data.date, ctx.attrs.date);
  const fallbackTime = firstText(root.time, data.time, ctx.attrs.time);
  const items = extractItems(root);

  const incoming: EmailRecord[] = [];
  for (const item of items) {
    const record = normalizeEmailRecord(item, {
      fallbackDate,
      fallbackTime,
      fallbackTimestamp: ctx.timestamp,
      defaultOrigin: 'ai',
      now,
    });
    if (record) incoming.push(stampAiRecord(record, source));
  }

  // 合并已有邮件（按 id 或身份键），新邮件去重后放前面。
  const nextEmails = base.emails.slice();
  const indexById = new Map<string, number>();
  const indexByIdentity = new Map<string, number>();
  nextEmails.forEach((email, index) => {
    indexById.set(email.id, index);
    const key = emailIdentityKey(email);
    if (!indexByIdentity.has(key)) indexByIdentity.set(key, index);
  });
  const addedRecords: EmailRecord[] = [];
  const addedKeys = new Set<string>();
  const addedIds = new Set<string>();
  let added = 0;
  let updated = 0;
  for (const record of incoming) {
    let index = indexById.get(record.id);
    if (index === undefined) index = indexByIdentity.get(emailIdentityKey(record));
    if (index !== undefined) {
      const old = nextEmails[index]!;
      nextEmails[index] = mergeEmailRecord(old, record);
      updated += 1;
      continue;
    }
    const key = emailIdentityKey(record);
    if (addedKeys.has(key) || addedIds.has(record.id)) continue;
    addedKeys.add(key);
    addedIds.add(record.id);
    addedRecords.push(record);
  }
  added = addedRecords.length;
  let emails: EmailRecord[] = [...addedRecords, ...nextEmails];

  // `archive` / `archived` 等字段：按 id / 发件人 / 主题引用已有邮件，或补入归档邮件对象。
  let archivedCount = 0;
  for (const ref of extractArchiveRefs(root, data)) {
    if (isRecord(ref)) {
      const record = normalizeEmailRecord(ref, {
        fallbackDate,
        fallbackTime,
        fallbackTimestamp: ctx.timestamp,
        defaultOrigin: 'ai',
        now,
      });
      if (!record) continue;
      const aiRecord = stampAiRecord(record, source);
      aiRecord.archived = true;
      const idx = emails.findIndex(item => item.id === aiRecord.id || emailIdentityKey(item) === emailIdentityKey(aiRecord));
      if (idx >= 0) {
        emails[idx] = mergeEmailRecord(emails[idx]!, aiRecord);
        emails[idx]!.archived = true;
        archivedCount += 1;
      } else {
        emails = [aiRecord, ...emails];
        added += 1;
        archivedCount += 1;
      }
      continue;
    }
    const refKey = text(ref);
    if (!refKey) continue;
    const matched = emails.filter(
      item =>
        item.id === refKey ||
        item.subject === refKey ||
        (item.senderEmail && normalizeEmailKey(item.senderEmail) === normalizeEmailKey(refKey)) ||
        item.sender === refKey,
    );
    for (const item of matched) {
      if (item.archived) continue;
      item.archived = true;
      archivedCount += 1;
    }
  }

  // contacts / settings 尽力合并。
  const contacts = mergeContactSeeds(
    base.contacts,
    normalizeContactSeeds(root.contacts ?? data.contacts ?? root.emailContacts ?? root.email_contacts),
    source,
  );
  const settings = mergeIncomingSettings(
    base.settings,
    extractIncomingSettings(root, data),
  );

  const appliedHashes = [...base.appliedHashes.filter(item => item !== ctx.blockHash), ctx.blockHash].slice(-EMAIL_APPLIED_HASH_LIMIT);
  const nextState: EmailState = {
    schemaVersion: 1,
    emails,
    contacts,
    settings,
    appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  };
  setModuleState(state, 'email', nextState);
  return true;
}

/**
 * 同一聊天同一楼层重新生成/编辑时，撤销上一版本 AI 写入的邮件。
 * - 只删除 origin==='ai' 且 source 匹配 chatId+floor 的邮件；
 * - 用户已本地读过/星标/归档（localTouched）的 AI 邮件 pin：清 source 保留实体；
 * - origin local/demo、无 source 的旧邮件、本地已读/星标/归档状态、settings 全部保留；
 * - 带 source 的 AI contacts 种子按来源清理；appliedHashes 由共享捕获器统一处理。
 */
export function resetEmailSource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!isRecord(state)) return;
  const rawState = getModuleState<unknown>(state, 'email', undefined);
  if (!isValidEmailState(rawState)) return;
  const current = normalizeEmailState(rawState);
  let changed = false;
  const emails: EmailRecord[] = [];
  for (const email of current.emails) {
    if (email.origin === 'ai' && sourceMatchesScope(email.source, scope)) {
      changed = true;
      if (email.localTouched === true) {
        const pinned: EmailRecord = { ...email };
        delete pinned.source;
        emails.push(pinned);
      }
      continue;
    }
    emails.push(email);
  }
  const contacts = current.contacts.filter(contact => {
    if (!sourceMatchesScope(contact.source, scope)) return true;
    changed = true;
    return false;
  });
  if (!changed) return;
  setModuleState(state, 'email', { ...current, emails, contacts, updatedAt: Date.now() });
}
