/**
 * 辅助功能 · 人物生成 AI 内容块 ingest。
 *
 * 消费 `<phone_module type="plot_characters">`（旧 `plot_characters_output` 结构或新扁平结构）
 * 与 `<phone_module type="utility">`（`phase` 字段 / `characters` / `results` 等旧包装）。
 * 只把结果写入 `state.modules.utility.drafts`（生成历史）；**绝不直接改 profile.contacts**。
 * 幂等：模块 appliedHashes + 同楼层替换 + 同身份 AI 草稿合并更新。
 *
 * 0.2.1：共享捕获器在同一楼层重新生成/编辑时会先调用 `resetUtilitySource` 撤销旧版本 AI 草稿，
 * 再依次 re-ingest 当前正文的全部块。同层整组替换只针对 `source.messageHash` 与当前消息不同的
 * 旧版草稿；同一条消息里的多个 utility 块（messageHash 相同）各自保留、同身份草稿按身份合并。
 */
import type { CardState } from '../../core/card-state';
import { getModuleState, setModuleState } from '../../core/card-state';
import { stableContentHash } from '../../core/app-content';
import type { PhoneAppIngestContext, PhoneAppSourceScope } from '../types';
import {
  UTILITY_APPLIED_HASH_LIMIT,
  UTILITY_DRAFTS_LIMIT,
  normalizeCharacterDraft,
  normalizeUtilityState,
  type CharacterDraft,
  type UtilityState,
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

/** 是否属于同一聊天同一楼层的 AI 草稿（origin==='local' 的本地草稿永不命中）。 */
function isSameUtilitySource(draft: CharacterDraft, chatId: string, floor: number): boolean {
  return draft.origin === 'ai'
    && draft.source?.chatId === chatId
    && draft.source?.floor === floor;
}

/**
 * 撤销同一聊天同一楼层上一版本 AI utility/plot_characters 块写入的草稿。
 * 只删 origin==='ai' 且 source 匹配的 drafts；本地草稿、其它楼层的 AI 草稿、无来源旧数据保留。
 * 绝不触碰 `profile.contacts`（已加入通讯录的联系人即使对应草稿被撤销也保留）。
 * appliedHashes 由共享捕获器统一清理。
 */
export function resetUtilitySource(state: CardState, scope: PhoneAppSourceScope): void {
  if (!isRecord(state) || !isRecord(scope)) return;
  if (typeof scope.chatId !== 'string' || typeof scope.floor !== 'number' || !Number.isFinite(scope.floor)) return;
  const raw = getModuleState<unknown>(state, 'utility', undefined);
  if (raw === undefined || raw === null) return;
  const base = normalizeUtilityState(raw);
  const drafts = base.drafts.filter(draft => !isSameUtilitySource(draft, scope.chatId, scope.floor));
  if (drafts.length === base.drafts.length) return;
  const nextSelected = base.selectedDraftId && drafts.some(draft => draft.id === base.selectedDraftId)
    ? base.selectedDraftId
    : drafts[0]?.id;
  const now = Date.now();
  const nextState: UtilityState = {
    schemaVersion: 1,
    drafts,
    appliedHashes: base.appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  };
  if (nextSelected) nextState.selectedDraftId = nextSelected;
  setModuleState(state, 'utility', nextState);
}

const PLOT_KEYS = ['plot_characters', 'plotCharacters', 'plot_characters_list', 'plotCharactersList', 'plot'];
const PHONE_KEYS = ['phone_data_characters', 'phoneDataCharacters', 'phone_data_characters_list', 'phoneCharacters'];
const NESTED_KEYS = ['plot_characters_output', 'plotCharactersOutput', 'result', 'output', 'payload', 'data', 'utility', 'content', 'character', 'info'];
const LIST_KEYS = ['characters', 'people', 'character_cards', 'drafts', 'history', 'results', 'items'];

function hasAny(node: UnknownRecord, keys: readonly string[]): boolean {
  return keys.some(key => node[key] !== undefined && node[key] !== null);
}

function looksLikePlotCharacter(node: UnknownRecord): boolean {
  const hasName = textOf(node.name) !== '' || textOf(node.nickname) !== '' || textOf(node.nickName) !== '';
  if (!hasName) return false;
  return hasAny(node, ['identity', 'appearance', 'personality', 'experience', 'relationships', 'relations', 'imageGen', 'traitsTags', 'traitsNatural', 'overallRequirement', 'overall_requirement']);
}

function looksLikePhoneCharacter(node: UnknownRecord): boolean {
  const hasName = textOf(node.name) !== '' || textOf(node.nickname) !== '' || textOf(node.nickName) !== '';
  if (!hasName) return false;
  return hasAny(node, ['email', 'onlineStyle', 'online_style', 'imageGen', 'image_gen', 'avatar', 'roleCode']);
}

/** 递归提取 plot_characters / phone_data_characters / utility 包装；只读、不写状态。 */
export function extractPlotCharactersPayload(data: unknown): { plots: UnknownRecord[]; phones: UnknownRecord[] } {
  const plots: UnknownRecord[] = [];
  const phones: UnknownRecord[] = [];
  const seenPlots = new WeakSet<object>();
  const seenPhones = new WeakSet<object>();
  const seenNodes = new WeakSet<object>();

  const addPlots = (list: unknown): void => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!isRecord(item) || seenPlots.has(item)) continue;
      seenPlots.add(item);
      plots.push(item);
    }
  };
  const addPhones = (list: unknown): void => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!isRecord(item) || seenPhones.has(item)) continue;
      seenPhones.add(item);
      phones.push(item);
    }
  };

  const visit = (node: unknown, depth: number): void => {
    if (depth > 5 || !isRecord(node) || seenNodes.has(node)) return;
    seenNodes.add(node);

    for (const key of PLOT_KEYS) addPlots(node[key]);
    for (const key of PHONE_KEYS) addPhones(node[key]);
    for (const key of LIST_KEYS) {
      const list = node[key];
      if (!Array.isArray(list)) continue;
      for (const item of list) {
        if (!isRecord(item)) continue;
        if (looksLikePlotCharacter(item)) addPlots([item]);
        else if (looksLikePhoneCharacter(item)) addPhones([item]);
        else if (textOf(item.name) || textOf(item.nickname)) addPlots([item]);
      }
    }
    for (const key of NESTED_KEYS) {
      const child = node[key];
      if (isRecord(child)) visit(child, depth + 1);
      else if (Array.isArray(child)) {
        for (const item of child) if (isRecord(item)) visit(item, depth + 1);
      }
    }
    // `plot_characters` 也可能是 `{list:[...]}` / `{characters:[...]}` 的容器。
    for (const key of PLOT_KEYS) {
      const value = node[key];
      if (isRecord(value)) visit(value, depth + 1);
    }
    // 直接单个人物：`phase` 字段场景或旧 utility 单条输出。
    const hasNestedContainer = PLOT_KEYS.some(key => node[key] !== undefined) || hasAny(node, ['phone_data_characters', 'phoneDataCharacters', 'plot_characters_output', 'plotCharactersOutput']);
    if (!hasNestedContainer && looksLikePlotCharacter(node)) addPlots([node]);
    else if (!hasNestedContainer && looksLikePhoneCharacter(node)) addPhones([node]);
  };

  visit(data, 0);
  return { plots, phones };
}

function relationKey(draft: Pick<CharacterDraft, 'name' | 'nickname'>): string {
  return `${draft.name.trim().toLowerCase()}|${draft.nickname.trim().toLowerCase()}`;
}

/** 把抽出的 plot/phone 数据映射为草稿（不写 state）。 */
export function mapPayloadToDrafts(
  payload: { plots: UnknownRecord[]; phones: UnknownRecord[] },
  ctx: PhoneAppIngestContext,
): CharacterDraft[] {
  const usedPhones = new Set<number>();
  const now = Date.now();
  const drafts: CharacterDraft[] = [];
  const source = { chatId: ctx.chatId, floor: ctx.floor, messageHash: ctx.messageHash, blockHash: ctx.blockHash };

  const pickPhone = (plot: UnknownRecord): UnknownRecord | null => {
    const plotId = textOf(plot.id);
    const plotName = textOf(plot.name);
    const plotNick = textOf(plot.nickname || plot.nickName);
    let index = -1;
    if (plotId) index = payload.phones.findIndex((phone, i) => !usedPhones.has(i) && textOf(phone.id) === plotId);
    if (index < 0 && (plotName || plotNick)) {
      index = payload.phones.findIndex((phone, i) => {
        if (usedPhones.has(i)) return false;
        const pn = textOf(phone.name);
        const pk = textOf(phone.nickname || phone.nickName);
        return Boolean((pn && (pn === plotName || pn === plotNick || pn === plotNick)) || (pk && (pk === plotName || pk === plotNick)));
      });
    }
    if (index < 0) index = payload.phones.findIndex((_, i) => !usedPhones.has(i));
    if (index < 0) return null;
    usedPhones.add(index);
    return payload.phones[index] ?? null;
  };

  const mergePhone = (plot: UnknownRecord, phone: UnknownRecord | null): UnknownRecord => {
    if (!phone) return plot;
    const merged: UnknownRecord = { ...plot };
    for (const key of ['email', 'onlineStyle', 'online_style', 'imageGen', 'image_gen', 'traitsTags', 'traitsNatural']) {
      if (merged[key] === undefined && phone[key] !== undefined) merged[key] = phone[key];
    }
    if (!textOf(merged.name) && textOf(phone.name)) merged.name = phone.name;
    if (!textOf(merged.nickname) && textOf(phone.nickname || phone.nickName)) merged.nickname = phone.nickname || phone.nickName;
    return merged;
  };

  const pushDraft = (raw: UnknownRecord, index: number): void => {
    const draft = normalizeCharacterDraft(raw, {
      origin: 'ai',
      now: (ctx.timestamp || now) + index,
      source,
      id: `util-draft-ai-${stableContentHash(`${ctx.blockHash}|${index}|${textOf(raw.name)}|${textOf(raw.nickname)}`)}`,
    });
    if (!draft) return;
    draft.createdAt = (ctx.timestamp || now) + index;
    draft.updatedAt = now;
    draft.origin = 'ai';
    draft.source = { ...source };
    drafts.push(draft);
  };

  payload.plots.forEach((plot, index) => {
    pushDraft(mergePhone(plot, pickPhone(plot)), index);
  });
  payload.phones.forEach((phone, phoneIndex) => {
    if (usedPhones.has(phoneIndex)) return;
    usedPhones.add(phoneIndex);
    pushDraft(phone, payload.plots.length + phoneIndex);
  });

  // 同一块内同身份去重。
  const unique: CharacterDraft[] = [];
  const seen = new Set<string>();
  for (const draft of drafts) {
    const key = relationKey(draft);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(draft);
  }
  return unique;
}

/**
 * 消费 plot_characters / utility 内容块。只改 `state.modules.utility`，绝不触碰 contacts。
 * 类型不匹配返回 false。
 */
export function ingestUtilityContent(
  state: CardState,
  data: Record<string, unknown>,
  ctx: PhoneAppIngestContext,
): boolean {
  const type = String(ctx.type || '').toLowerCase();
  if (type !== 'plot_characters' && type !== 'plot_characters_output' && type !== 'utility') return false;
  if (!isRecord(data)) return true;
  const base = normalizeUtilityState(getModuleState<unknown>(state, 'utility', undefined));
  if (base.appliedHashes.includes(ctx.blockHash)) return true;

  const now = Date.now();
  const payload = extractPlotCharactersPayload(data);
  const incoming = mapPayloadToDrafts(payload, ctx);

  // 同层整组替换只针对上一版本消息（messageHash 不同）的 AI 草稿；同一条消息里的多个
  // utility 块 messageHash 相同，彼此不替换、各自保留（同身份草稿按身份合并）。
  let kept = base.drafts;
  let removed = 0;
  if (incoming.length > 0 && ctx.floor !== null && ctx.floor !== undefined) {
    kept = base.drafts.filter(draft => {
      const sameSource = isSameUtilitySource(draft, ctx.chatId, ctx.floor as number);
      const fromEarlierMessage = sameSource && draft.source?.messageHash !== ctx.messageHash;
      if (fromEarlierMessage) removed += 1;
      return !fromEarlierMessage;
    });
  }

  const incomingByKey = new Map<string, CharacterDraft>();
  for (const draft of incoming) {
    const key = relationKey(draft);
    if (!incomingByKey.has(key)) incomingByKey.set(key, draft);
  }

  const replacedKeys = new Set<string>();
  const next: CharacterDraft[] = [];
  const selectedKey = incoming[0] ? relationKey(incoming[0]) : '';
  let selectedId = '';
  let added = 0;
  let updated = 0;

  for (const existing of kept) {
    if (existing.origin !== 'ai') {
      next.push(existing);
      if (selectedKey && relationKey(existing) === selectedKey && !selectedId) selectedId = existing.id;
      continue;
    }
    const key = relationKey(existing);
    const inc = incomingByKey.get(key);
    if (!inc) {
      next.push(existing);
      if (selectedKey && key === selectedKey && !selectedId) selectedId = existing.id;
      continue;
    }
    if (replacedKeys.has(key)) continue;
    const merged: CharacterDraft = {
      ...inc,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: now,
      origin: 'ai',
      ...(existing.addedContactId ? { addedContactId: existing.addedContactId } : {}),
      ...(existing.addedAt !== undefined ? { addedAt: existing.addedAt } : {}),
    };
    next.push(merged);
    replacedKeys.add(key);
    updated += 1;
    if (key === selectedKey) selectedId = merged.id;
  }

  for (const [key, draft] of incomingByKey) {
    if (replacedKeys.has(key)) continue;
    if (next.some(item => item.id === draft.id)) {
      draft.id = `util-draft-ai-${stableContentHash(`${draft.id}|${ctx.blockHash}|${key}`)}`;
    }
    next.push(draft);
    added += 1;
    if (key === selectedKey && !selectedId) selectedId = draft.id;
  }

  const sorted = next
    .slice()
    .sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt)
    .slice(0, UTILITY_DRAFTS_LIMIT);

  const appliedHashes = [...new Set([...base.appliedHashes, ctx.blockHash])].slice(-UTILITY_APPLIED_HASH_LIMIT);
  const nextState: UtilityState = {
    schemaVersion: 1,
    drafts: sorted,
    selectedDraftId: selectedId || (sorted.some(draft => draft.id === base.selectedDraftId) ? base.selectedDraftId : sorted[0]?.id),
    appliedHashes,
    createdAt: base.createdAt || now,
    updatedAt: now,
  };
  setModuleState(state, 'utility', nextState);
  return true;
}
