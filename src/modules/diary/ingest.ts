/**
 * 日记 · AI 内容块 ingest。
 *
 * 消费 `<phone_module type="diary">`（旧 YAML / 新 JSON 均可）。作者：块属性 `character`
 * 或数据里的 `character / name`。幂等：`appliedHashes` + 同楼层同聊天的整组替换 + 内容指纹合并。
 * 仅写 `state.modules.diary`，绝不写回聊天楼层 / 旧变量。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { PhoneAppIngestContext } from '../types';
import {
  DIARY_APPLIED_HASH_LIMIT,
  normalizeDiaryEntry,
  normalizeDiaryState,
  type DiaryEntry,
  type DiaryEntrySource,
  type DiaryState,
} from './view-model';

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textOf(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

interface DiaryCandidate {
  raw: UnknownRecord;
  /** 容器级兜底作者（例如 `{character:'x', diaries:[...]}` 或 map 的 key）。 */
  fallbackCharacter: string;
}

/** 从块对象里收集日记候选（纯数据；不解析正文/不写状态）。 */
export function collectDiaryCandidates(data: UnknownRecord, ctx: PhoneAppIngestContext): DiaryCandidate[] {
  if (!isRecord(data)) return [];
  const rootCharacter = textOf(ctx.attrs.character) || textOf(data.character) || textOf(data.name) || textOf(data.author) || textOf(ctx.attrs.name);
  const out: DiaryCandidate[] = [];
  const entryRecord = isRecord(data.entry) ? data.entry : null;
  const payloadRecord = isRecord(data.payload) ? data.payload : null;

  const pushList = (list: unknown[], fallback = '') => {
    for (const item of list) {
      if (isRecord(item)) out.push({ raw: item, fallbackCharacter: fallback || rootCharacter });
      else if (typeof item === 'string' && item.trim()) out.push({ raw: { content: item }, fallbackCharacter: fallback || rootCharacter });
    }
  };

  // `{diary: {...}}` / `{diary: [...]}`
  if (isRecord(data.diary)) {
    out.push({ raw: data.diary, fallbackCharacter: textOf(data.diary.character) || textOf(data.diary.name) || rootCharacter });
  } else if (Array.isArray(data.diary)) {
    pushList(data.diary);
  }
  // `{entries:[...]}` / `{diaries:[...]}` / `{diaryEntries:[...]}` / `{list:[...]}`
  for (const key of ['entries', 'diaries', 'diaryEntries', 'diary_entries', 'list']) {
    const value = data[key];
    if (Array.isArray(value)) pushList(value);
  }
  // `{diaries: {'角色名': [...] | {...}}}`（按角色分组的旧式 bundle）
  if (isRecord(data.diaries)) {
    for (const [character, value] of Object.entries(data.diaries)) {
      if (Array.isArray(value)) pushList(value, character);
      else if (isRecord(value)) out.push({ raw: value, fallbackCharacter: textOf(value.character) || character });
    }
  }
  // 单条：根上直接有正文/日期/collection，或带 phase 的 utility 风格单条。
  if (out.length === 0) {
    const hasSingleShape = ['content', 'html', 'body', 'text'].some(key => data[key] !== undefined && data[key] !== null);
    if (hasSingleShape) {
      out.push({
        raw: data,
        fallbackCharacter: rootCharacter || textOf(entryRecord?.character) || textOf(data.character) || '',
      });
    } else if (entryRecord) {
      out.push({ raw: entryRecord, fallbackCharacter: rootCharacter || textOf(entryRecord.character) });
    } else if (payloadRecord) {
      if (Array.isArray(payloadRecord.entries)) pushList(payloadRecord.entries, textOf(payloadRecord.character) || rootCharacter);
      else if (isRecord(payloadRecord.diary)) out.push({ raw: payloadRecord.diary, fallbackCharacter: rootCharacter });
      else if (['content', 'html', 'body', 'text'].some(key => payloadRecord[key] !== undefined)) {
        out.push({ raw: payloadRecord, fallbackCharacter: textOf(payloadRecord.character) || rootCharacter });
      }
    }
  }
  return out;
}

interface IngestDiaryResult {
  consumed: boolean;
  applied: boolean;
  added: number;
  updated: number;
  removed: number;
  skipped: number;
  state: DiaryState | null;
}

/**
 * 消费一次 diary 块。返回 true 表示类型匹配（已消费，即使无有效日记）；其它类型返回 false。
 */
export function ingestDiaryContent(
  state: CardState,
  data: Record<string, unknown>,
  ctx: PhoneAppIngestContext,
): boolean {
  if (ctx.type !== 'diary') return false;
  if (!isRecord(data)) return true;
  const base = normalizeDiaryState(getModuleState<unknown>(state, 'diary', undefined));
  if (base.appliedHashes.includes(ctx.blockHash)) return true;

  const now = Date.now();
  const candidates = collectDiaryCandidates(data, ctx);
  const source: DiaryEntrySource = {
    chatId: ctx.chatId,
    floor: ctx.floor,
    messageHash: ctx.messageHash,
    blockHash: ctx.blockHash,
  };

  const incoming: DiaryEntry[] = [];
  candidates.forEach((candidate, index) => {
    const raw = candidate.raw;
    const preferredCharacter = textOf(raw.character) || textOf(raw.name) || textOf(raw.author) || candidate.fallbackCharacter;
    const entry = normalizeDiaryEntry(raw, {
      character: preferredCharacter,
      now: (ctx.timestamp || now) + index,
      origin: 'ai',
      source,
    });
    if (!entry) return;
    // 稳定 id（按块+序号）；同一内容写入的跨楼层副本会在 merge 时按内容指纹合并。
    entry.id = `diary-ai-${stableContentHash(`${ctx.blockHash}|${index}|${entry.character}|${entry.date}`)}`;
    entry.createdAt = ctx.timestamp || now;
    entry.updatedAt = now;
    entry.origin = 'ai';
    entry.source = { ...source };
    incoming.push(entry);
  });

  // 同一聊天同一楼层重新生成：用本块日记替换该楼层旧 AI 日记；floor 未知时不整组替换。
  let kept = base.entries;
  let removed = 0;
  if (incoming.length > 0 && ctx.floor !== null && ctx.floor !== undefined) {
    kept = base.entries.filter(entry => {
      const sameSource = entry.origin === 'ai'
        && entry.source?.chatId === ctx.chatId
        && entry.source?.floor === ctx.floor;
      if (sameSource) removed += 1;
      return !sameSource;
    });
  }

  const digestOf = (entry: DiaryEntry): string => {
    const datePart = entry.date || entry.dateLabel;
    return `${entry.character.trim()}|${datePart}|${stableContentHash(entry.content)}`;
  };
  const manualKeys = new Set<string>();
  for (const entry of kept) if (entry.origin === 'local') manualKeys.add(digestOf(entry));

  const incomingByKey = new Map<string, DiaryEntry>();
  for (const entry of incoming) {
    const key = digestOf(entry);
    if (manualKeys.has(key)) continue;
    if (!incomingByKey.has(key)) incomingByKey.set(key, entry);
  }

  const replacedKeys = new Set<string>();
  const next: DiaryEntry[] = [];
  let updated = 0;
  let added = 0;
  for (const existing of kept) {
    if (existing.origin !== 'ai') {
      next.push(existing);
      continue;
    }
    const key = digestOf(existing);
    const inc = incomingByKey.get(key);
    if (!inc) {
      next.push(existing);
      continue;
    }
    if (replacedKeys.has(key)) continue; // 跨楼层同内容副本 → 折叠为一条
    next.push({
      ...inc,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: now,
    });
    replacedKeys.add(key);
    updated += 1;
  }
  for (const [key, entry] of incomingByKey) {
    if (replacedKeys.has(key)) continue;
    if (next.some(item => item.id === entry.id)) {
      entry.id = `diary-ai-${stableContentHash(`${entry.id}|${ctx.blockHash}|${key}`)}`;
    }
    next.push(entry);
    added += 1;
  }
  next.sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt || (left.id < right.id ? -1 : 1));

  const appliedHashes = [...new Set([...base.appliedHashes, ctx.blockHash])].slice(-DIARY_APPLIED_HASH_LIMIT);
  const nextState: DiaryState = {
    schemaVersion: 1,
    entries: next,
    appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  };
  setModuleState(state, 'diary', nextState);
  return true;
}
