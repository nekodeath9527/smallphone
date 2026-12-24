/**
 * 日历 · AI 内容块 ingest。
 *
 * 消费 `<phone_module type="calendar">`（旧 YAML / 新 JSON 均可，核心解析器已统一成对象）。
 * 兼容：旧四数组快照、`{calendar:{...}}` 包装、`{events:[...]}`、`{schedule:[...]}`。
 * 幂等：模块自身记录 `appliedHashes`（与 capture 层的 processed 指纹互为兜底）。
 * 合并：同一聊天同一楼层的 AI 日程整组替换；跨楼层的同身份事件按 `type|date|title|character`
 * 合并更新；本地手动日程（origin=manual）永不被覆盖，同身份时 AI 副本被忽略。
 *
 * 0.2.1：共享捕获器在同一楼层重新生成/编辑时会先调用 `resetCalendarSource` 撤销旧版本 AI 数据，
 * 再依次 re-ingest 当前正文的全部块。为了不让同层后面的块把前面块当成「上一版本」删掉，
 * 同层整组替换只针对 `source.messageHash` 与当前消息不同的旧版事件；同一条消息里的多个
 * calendar 块（messageHash 相同）按身份合并、各自保留。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  APPLIED_HASH_LIMIT,
  CALENDAR_EVENT_TYPES,
  normalizeCalendarEvent,
  normalizeCalendarState,
  normalizeEventDate,
  normalizeEventType,
  type CalendarEvent,
  type CalendarEventType,
  type CalendarState,
} from './event-model';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textOf(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

const LEGACY_ARRAYS: ReadonlyArray<{ keys: readonly string[]; type: CalendarEventType }> = [
  { keys: ['worldEvents', 'world_events', 'world'], type: 'world' },
  { keys: ['majorEvents', 'major_events', 'major'], type: 'major' },
  { keys: ['userEvents', 'user_events', 'user'], type: 'user' },
  { keys: ['characterEvents', 'character_events', 'character'], type: 'character' },
];

/** 事件身份：同类型+同日期+同标题（角色事件再加关联角色）视为同一件事。 */
function identityKey(event: Pick<CalendarEvent, 'type' | 'date' | 'title' | 'character'>): string {
  const title = event.title.replace(/\s+/g, '').toLowerCase();
  return `${event.type}|${event.date}|${title}|${event.type === 'character' ? event.character.replace(/\s+/g, '') : ''}`;
}

interface ExtractedCalendarPayload {
  root: UnknownRecord;
  events: CalendarEvent[];
}

/** 是否属于同一聊天同一楼层的 AI 日程（本地手建 origin=manual 永不命中）。 */
function isSameCalendarSource(event: CalendarEvent, chatId: string, floor: number): boolean {
  return event.origin === 'ai'
    && event.source?.chatId === chatId
    && event.source?.floor === floor;
}

/**
 * 撤销同一聊天同一楼层上一版本 AI calendar 块写入的日程（只删 origin==='ai' 且 source 匹配的事件）。
 * 本地手动日程、其它楼层/聊天的 AI 日程、无来源的旧数据都保留；appliedHashes 由共享捕获器统一清理。
 */
export function resetCalendarSource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!isRecord(state) || !isRecord(scope)) return;
  if (typeof scope.chatId !== 'string' || typeof scope.floor !== 'number' || !Number.isFinite(scope.floor)) return;
  const raw = getModuleState<unknown>(state, 'calendar', undefined);
  if (raw === undefined || raw === null) return;
  const base = normalizeCalendarState(raw);
  const events = base.events.filter(event => !isSameCalendarSource(event, scope.chatId, scope.floor));
  if (events.length === base.events.length) return;
  const now = Date.now();
  setModuleState(state, 'calendar', {
    schemaVersion: 1,
    events,
    appliedHashes: base.appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  });
}

function unwrapRoot(data: UnknownRecord): UnknownRecord {
  const hasContent = (value: unknown): boolean => {
    if (!isRecord(value)) return false;
    if (Array.isArray(value.events) || Array.isArray(value.schedule)) return true;
    return LEGACY_ARRAYS.some(group => group.keys.some(key => Array.isArray(value[key])));
  };
  for (const key of ['calendar', 'data', 'payload', 'result']) {
    const candidate = data[key];
    if (hasContent(candidate)) return candidate as UnknownRecord;
  }
  return data;
}

/** 从块对象里抽事件（只做纯数据转换；来源/幂等由 ingest 处理）。 */
export function extractCalendarEvents(data: UnknownRecord, ctx: PhoneAppIngestContext): CalendarEvent[] {
  if (!isRecord(data)) return [];
  const root = unwrapRoot(data);
  const anchor = normalizeEventDate(
    root.date ?? root.dateKey ?? root.date_key ?? root.generatedFor ?? root.generated_for ?? root.today ?? root.currentDate
      ?? ctx.attrs.date ?? ctx.attrs.datekey,
  ) || undefined;
  const now = Date.now();
  const events: CalendarEvent[] = [];
  const push = (raw: unknown, fallbackType?: CalendarEventType, indexHint = 0) => {
    let record: UnknownRecord | null = null;
    if (isRecord(raw)) record = raw;
    else if (typeof raw === 'string' && raw.trim()) record = { title: raw.trim() };
    if (!record) return;
    const event = normalizeCalendarEvent(record, {
      fallbackType: fallbackType ?? normalizeEventType(record.type),
      fallbackDate: anchor,
      origin: 'ai',
      now,
    });
    if (!event) return;
    // 旧事件 id 可能重复/缺失：重新生成稳定且互不冲突的 id；跨楼层同身份会在合并时保留旧 id。
    const uniqueSeed = `${identityKey(event)}|${ctx.blockHash}|${indexHint}`;
    event.id = `cal-ai-${stableContentHash(uniqueSeed)}`;
    event.createdAt = ctx.timestamp || now;
    event.updatedAt = now;
    event.origin = 'ai';
    event.source = {
      chatId: ctx.chatId,
      floor: ctx.floor,
      messageHash: ctx.messageHash,
      blockHash: ctx.blockHash,
    };
    events.push(event);
  };

  let index = 0;
  for (const group of LEGACY_ARRAYS) {
    for (const key of group.keys) {
      const list = root[key];
      if (!Array.isArray(list)) continue;
      for (const item of list) push(item, group.type, index++);
      break;
    }
  }
  if (Array.isArray(root.events)) {
    for (const item of root.events) {
      const record = isRecord(item) ? item : null;
      const type = record ? normalizeEventType(record.type ?? record.kind ?? record.category ?? record.eventType) : null;
      if (!type && record) push(item, undefined, index++);
      else push(item, type ?? undefined, index++);
    }
  }
  if (Array.isArray(root.schedule)) {
    for (const item of root.schedule) {
      const record = isRecord(item) ? item : null;
      const type = record ? normalizeEventType(record.type ?? record.kind ?? record.category) : null;
      push(item, type ?? 'user', index++);
    }
  }
  return events;
}

export interface IngestCalendarResult {
  consumed: boolean;
  applied: boolean;
  added: number;
  updated: number;
  removed: number;
  skipped: number;
  state: CalendarState | null;
}

/**
 * 合并一次 AI calendar 块进 `state.modules.calendar`。
 * 返回 true 表示已消费（类型匹配）；同一 blockHash 重复调用不会二次改 state。
 */
export function ingestCalendarContent(
  state: CardState,
  data: Record<string, unknown>,
  ctx: PhoneAppIngestContext,
): boolean {
  if (ctx.type !== 'calendar') return false;
  const base = normalizeCalendarState(getModuleState<unknown>(state, 'calendar', undefined));
  if (base.appliedHashes.includes(ctx.blockHash)) return true;
  if (!isRecord(data)) return true;

  const incoming = extractCalendarEvents(data, ctx);
  const now = Date.now();
  let added = 0;
  let updated = 0;
  let removed = 0;

  // 先剔除同一聊天同一楼层上一版本消息（messageHash 不同）的 AI 事件（重新生成时替换旧组）；
  // floor 未知（null）时不整组替换，避免误删其它历史层的日程。
  // 同一条消息里的多个 calendar 块 messageHash 相同，彼此不替换、各自保留（身份相同的会合并）。
  let kept = base.events;
  if (ctx.floor !== null && ctx.floor !== undefined) {
    kept = base.events.filter(event => {
      const sameSource = isSameCalendarSource(event, ctx.chatId, ctx.floor as number);
      const fromEarlierMessage = sameSource && event.source?.messageHash !== ctx.messageHash;
      if (fromEarlierMessage) removed += 1;
      return !fromEarlierMessage;
    });
  }

  const manualKeys = new Set<string>();
  for (const event of kept) if (event.origin === 'manual') manualKeys.add(identityKey(event));

  // 去重后的 incoming（同身份只留第一条）。
  const incomingByIdentity = new Map<string, CalendarEvent>();
  for (const event of incoming) {
    const key = identityKey(event);
    if (manualKeys.has(key)) continue;
    if (!incomingByIdentity.has(key)) incomingByIdentity.set(key, event);
  }

  const replacedKeys = new Set<string>();
  const next: CalendarEvent[] = [];
  for (const existing of kept) {
    if (existing.origin !== 'ai') {
      next.push(existing);
      continue;
    }
    const key = identityKey(existing);
    const inc = incomingByIdentity.get(key);
    if (!inc) {
      next.push(existing);
      continue;
    }
    if (replacedKeys.has(key)) continue; // 跨楼层已有同身份副本 → 折叠为一条
    const merged: CalendarEvent = {
      ...inc,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: now,
      origin: 'ai',
    };
    next.push(merged);
    replacedKeys.add(key);
    updated += 1;
  }

  for (const [key, event] of incomingByIdentity) {
    const existingIndex = next.findIndex(item => identityKey(item) === key);
    if (existingIndex >= 0) {
      // 同块内重复或与刚合并的结果相同 → 不重复添加。
      continue;
    }
    if (manualKeys.has(key)) continue;
    // 防止 id 与已有事件（例如手动事件）碰撞。
    if (next.some(item => item.id === event.id)) {
      event.id = `cal-ai-${stableContentHash(`${event.id}|${ctx.blockHash}|${key}`)}`;
    }
    next.push(event);
    added += 1;
  }

  next.sort((left, right) => {
    if (left.date !== right.date) return left.date < right.date ? -1 : 1;
    return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
  });

  const appliedHashes = [...new Set([...base.appliedHashes, ctx.blockHash])].slice(-APPLIED_HASH_LIMIT);
  const nextState: CalendarState = {
    schemaVersion: 1,
    events: next,
    appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  };
  setModuleState(state, 'calendar', nextState);
  return true;
}
