/**
 * 辅助功能 · 人物生成纯模型（无 Vue / DOM / 酒馆依赖）。
 *
 * 新版没有外部 AI：表单 → 本地把已知信息整理成结构化人物草稿（不假装 AI 编写/补全）；
 * 草稿历史保存在 `state.modules.utility.drafts`；点击「加入手机通讯录」时才把草稿写入
 * `state.profile.contacts`（追加到末尾，自动分配最小未用 roleCode 01–FF，不改旧联系人与旧 roleCode）。
 * AI 写入的 `plot_characters` / `utility` 内容块只进入草稿历史，不直接触碰联系人。
 */
import { stableContentHash } from '../../core/app-content';
import { getModuleState, setModuleState, type CardState } from '../../core/card-state';

export const ROLE_CODE_MIN = 1;
export const ROLE_CODE_MAX = 255;
export const UTILITY_DRAFTS_LIMIT = 50;
export const UTILITY_APPLIED_HASH_LIMIT = 300;
export const MAX_UTILITY_FIELD = 500;
export const MAX_UTILITY_TEXT = 2000;
/** 旧版「一键填待定」写入的占位文本。 */
export const PENDING_FILL = '待定';

export type UtilityOrigin = 'local' | 'ai';

export interface CharacterForm {
  overallRequirement: string;
  name: string;
  nickname: string;
  identity: string;
  impression: string;
  hairColor: string;
  hairStyle: string;
  bangs: string;
  eyeColor: string;
  skinTone: string;
  height: string;
  build: string;
  traits: string;
  mbti: string;
  keywords: string;
  flaw: string;
  contradiction: string;
  experience: string;
  relType: string;
  relStatus: string;
  relNotes: string;
  otherRelations: string;
  email: string;
  onlineStyle: string;
  traitsTags: string;
  traitsNatural: string;
}

/** 旧版表单字段（顺序/名称参照 V6.19 人物生成页）。 */
export const CHARACTER_FORM_FIELDS: Array<{ key: keyof CharacterForm; label: string; placeholder: string; multiline?: boolean }> = [
  { key: 'overallRequirement', label: '整体要求（可选）', placeholder: '对该人物整体风格/定位的要求（如：更阴郁、更强反差）', multiline: true },
  { key: 'name', label: '真实姓名', placeholder: '可留空，将显示为「未命名角色」' },
  { key: 'nickname', label: '网名/昵称', placeholder: '可留空，如：微光' },
  { key: 'identity', label: '身份', placeholder: '一句话概括身份/定位，如：急诊科实习医生' },
  { key: 'impression', label: '整体印象', placeholder: '外貌整体印象（1-2 句）', multiline: true },
  { key: 'hairColor', label: '发色', placeholder: '如：黑 / 栗 / 银灰' },
  { key: 'hairStyle', label: '发型', placeholder: '如：长直 / 短碎 / 狼尾' },
  { key: 'bangs', label: '刘海', placeholder: '如：无 / 齐刘海 / 八字' },
  { key: 'eyeColor', label: '瞳色', placeholder: '如：深棕 / 琥珀 / 灰蓝' },
  { key: 'skinTone', label: '肤色', placeholder: '如：冷白 / 小麦色' },
  { key: 'height', label: '身高/比例', placeholder: '如：165cm / 偏高挑' },
  { key: 'build', label: '体型', placeholder: '如：纤细 / 匀称 / 健美' },
  { key: 'traits', label: '显著特征（每行一条）', placeholder: '如：右眼下泪痣\n如：说话时习惯性偏头', multiline: true },
  { key: 'mbti', label: 'MBTI', placeholder: '如：INTJ / ENFP / unknown' },
  { key: 'keywords', label: '性格关键词（用逗号分隔）', placeholder: '如：冷静, 敏感, 嘴硬心软' },
  { key: 'flaw', label: '核心弱点', placeholder: '一句话描述，如：习惯把求助当作添麻烦' },
  { key: 'contradiction', label: '内在矛盾（可选）', placeholder: '一句话描述，如：渴望被需要却害怕依赖' },
  { key: 'experience', label: '关键经历（每行一条）', placeholder: '经历 1（含影响：它如何塑造了此人）\n经历 2（可选）', multiline: true },
  { key: 'relType', label: '与 {{user}} 的关系类型', placeholder: '如：同事 / 网友 / 同学' },
  { key: 'relStatus', label: '与 {{user}} 的状态', placeholder: '如：暧昧 / 疏远 / 互相试探' },
  { key: 'relNotes', label: '与 {{user}} 的备注', placeholder: '互动方式、雷点、称呼习惯（1-2 句）' },
  { key: 'otherRelations', label: '其他关键关系（可选，每行一条）', placeholder: '格式：角色名 | 关系类型 | 当前状态 | 备注', multiline: true },
  { key: 'email', label: '邮箱（可选）', placeholder: '如：weiguang@example.com' },
  { key: 'onlineStyle', label: '网络聊天风格 onlineStyle', placeholder: '描述用词/语气/表情包倾向等', multiline: true },
  { key: 'traitsTags', label: '绘图 traitsTags（可选）', placeholder: '如：black hair, long hair, blue eyes', multiline: true },
  { key: 'traitsNatural', label: '绘图 traitsNatural（可选）', placeholder: '如：黑色长发扎马尾，有刘海，蓝眼睛', multiline: true },
];

export function emptyCharacterForm(): CharacterForm {
  return {
    overallRequirement: '', name: '', nickname: '', identity: '', impression: '',
    hairColor: '', hairStyle: '', bangs: '', eyeColor: '', skinTone: '', height: '', build: '', traits: '',
    mbti: '', keywords: '', flaw: '', contradiction: '', experience: '',
    relType: '', relStatus: '', relNotes: '', otherRelations: '',
    email: '', onlineStyle: '', traitsTags: '', traitsNatural: '',
  };
}

/**
 * 「一键填『待定』」的字段集合（旧版 CharacterGenerator 的 `p()` 就是遍历整个 reactive 表单，
 * 把每个空字符串字段填成 `待定`）。这里按顺序列出 24 个可填字段：
 * 姓名 / 网名 / 邮箱 / 绘图 tags / 绘图自然语言描述 这 5 项旧版也会填，
 * 但姓名与网名填成「待定」会让草稿占位名变成「待定」、且生成的提示词里带上占位姓名，
 * 因此新版把「姓名 / 网名」排除在占位之外（留空即由本地草稿用「未命名角色」占位）。
 * 「邮箱」旧版填「待定」会写出一个无效邮箱，新版同样排除。
 */
export const PENDING_FILL_KEYS: ReadonlyArray<keyof CharacterForm> = [
  'identity', 'impression', 'hairColor', 'hairStyle', 'bangs', 'eyeColor', 'skinTone', 'height', 'build', 'traits',
  'mbti', 'keywords', 'flaw', 'contradiction', 'experience', 'relType', 'relStatus', 'relNotes', 'otherRelations',
  'onlineStyle', 'traitsTags', 'traitsNatural',
];

/** 纯函数：把空字段填成「待定」，只填空、不覆盖已填内容；返回新表单与本次填了哪些字段。 */
export function fillUnknownAsPending(formInput: unknown): { form: CharacterForm; filled: Array<keyof CharacterForm> } {
  const form = normalizeCharacterForm(formInput);
  const filled: Array<keyof CharacterForm> = [];
  for (const key of PENDING_FILL_KEYS) {
    if (form[key].trim()) continue;
    form[key] = PENDING_FILL;
    filled.push(key);
  }
  return { form, filled };
}

export interface CharacterDraftAppearance {
  impression: string;
  common: {
    hairColor: string;
    hairStyle: string;
    bangs: string;
    eyeColor: string;
    skinTone: string;
    height: string;
    build: string;
  };
  traits: string[];
}

export interface CharacterDraftPersonality {
  mbti: string;
  keywords: string[];
  flaw: string;
  contradiction: string;
}

export interface CharacterRelationship {
  with: string;
  type: string;
  status: string;
  notes: string;
}

export interface CharacterDraft {
  id: string;
  name: string;
  nickname: string;
  identity: string;
  overallRequirement: string;
  appearance: CharacterDraftAppearance;
  personality: CharacterDraftPersonality;
  experience: string[];
  relationships: CharacterRelationship[];
  email: string;
  onlineStyle: string;
  imageGen: { traitsTags: string; traitsNatural: string };
  createdAt: number;
  updatedAt: number;
  origin: UtilityOrigin;
  addedContactId?: string;
  addedAt?: number;
  source?: { chatId?: string; floor?: number | null; messageHash?: string; blockHash?: string };
}

export interface UtilityState {
  schemaVersion: 1;
  drafts: CharacterDraft[];
  selectedDraftId?: string;
  appliedHashes: string[];
  createdAt: number;
  updatedAt: number;
}

export interface UtilityDraftResult {
  state: UtilityState;
  draft: CharacterDraft | null;
  error: string | null;
}

export interface ContactRecord {
  id: string;
  name: string;
  nickname: string;
  avatar: string;
  roleCode: number;
  [key: string]: unknown;
}

export interface AppendContactResult {
  /** 已有联系人保持原对象/原顺序；新联系人追加在末尾。 */
  contacts: unknown[];
  contact: ContactRecord | null;
  error: string | null;
  /** 已有同名/同网名联系人，未重复添加。 */
  already: boolean;
  /** 已有联系人被补上了哪些缺失字段（旧版「只补空字段」语义）；没有改动为空数组。 */
  filled: string[];
}

export interface AddDraftToPhoneResult {
  state: CardState;
  draft: CharacterDraft | null;
  contact: ContactRecord | null;
  error: string | null;
  added: boolean;
  already: boolean;
  /** 已有联系人被补上的缺失字段（旧版只补空字段，不覆盖已有值）。 */
  filled: string[];
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textOf(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? '是' : '否';
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join('、');
  if (isRecord(value)) {
    for (const key of ['name', 'title', 'c', 'content', 'text', 'label', 'value', 'desc', 'description']) {
      const hit = textOf(value[key]);
      if (hit) return hit;
    }
  }
  return '';
}

function pickText(record: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) {
      const value = textOf(record[key]);
      if (value) return value;
    }
  }
  return '';
}

function clip(value: string, max: number): string {
  const chars = Array.from(value);
  return chars.length > max ? chars.slice(0, max).join('') : value;
}

function finiteNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && /^\d{10,}$/.test(value.trim())) {
    const num = Number(value.trim());
    return Number.isFinite(num) ? num : undefined;
  }
  return undefined;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function newId(prefix: string): string {
  try {
    const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    const uuid = cryptoObj?.randomUUID?.();
    if (uuid) return `${prefix}-${uuid}`;
  } catch {
    // fallthrough
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 多行/多值 → 字符串数组。 */
export function splitLines(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap(item => splitLines(item));
  }
  if (typeof value !== 'string') {
    const text = textOf(value);
    return text ? [text] : [];
  }
  return value
    .split(/\r?\n+/)
    .map(line => line.replace(/^\s*[-*•·]\s*/, '').trim())
    .filter(Boolean);
}

/** 关键词：逗号/顿号/分号/换行 分隔，去重，最多 10 个。 */
export function splitKeywords(value: unknown): string[] {
  const raw = Array.isArray(value) ? value.map(textOf).filter(Boolean) : (typeof value === 'string' ? value.split(/[,，、;；\n]+/) : []);
  const out: string[] = [];
  for (const item of raw) {
    const text = clip(item.trim(), 30);
    if (text && !out.includes(text)) out.push(text);
    if (out.length >= 10) break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// normalize
// ---------------------------------------------------------------------------

export function normalizeCharacterForm(raw: unknown): CharacterForm {
  const base = emptyCharacterForm();
  if (!isRecord(raw)) return base;
  for (const key of Object.keys(base) as Array<keyof CharacterForm>) {
    const value = raw[key];
    if (typeof value === 'string') base[key] = clip(value, key === 'overallRequirement' || key === 'experience' || key === 'otherRelations' || key === 'onlineStyle' || key === 'traitsNatural' ? MAX_UTILITY_TEXT : MAX_UTILITY_FIELD);
  }
  return base;
}

function normalizeRelationships(raw: unknown): CharacterRelationship[] {
  const list: CharacterRelationship[] = [];
  const push = (item: CharacterRelationship) => {
    if (!item.with && !item.type && !item.status && !item.notes) return;
    list.push({
      with: clip(item.with, 80),
      type: clip(item.type, 80),
      status: clip(item.status, 120),
      notes: clip(item.notes, 500),
    });
  };
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string') {
        if (item.trim()) push({ with: '', type: '', status: '', notes: item.trim() });
        continue;
      }
      if (!isRecord(item)) continue;
      push({
        with: textOf(item.with ?? item.name ?? item.who ?? item.target ?? item.person ?? item.character),
        type: textOf(item.type ?? item.relation ?? item.relationType ?? item.relation_type ?? item.relationship),
        status: textOf(item.status ?? item.state ?? item.current ?? ''),
        notes: textOf(item.notes ?? item.note ?? item.desc ?? item.description ?? item.content ?? item.c),
      });
    }
  } else if (typeof raw === 'string') {
    for (const line of splitLines(raw)) push({ with: '', type: '', status: '', notes: line });
  } else if (isRecord(raw)) {
    // 旧版可能把关系写成 {'{{user}}': {...}} 的映射
    for (const [who, value] of Object.entries(raw)) {
      if (typeof value === 'string') push({ with: who, type: '', status: '', notes: value });
      else if (isRecord(value)) {
        push({
          with: textOf(value.with ?? value.name) || who,
          type: textOf(value.type ?? value.relation ?? value.relationship),
          status: textOf(value.status ?? value.state),
          notes: textOf(value.notes ?? value.note ?? value.desc ?? value.description ?? value.content),
        });
      }
    }
  }
  return list;
}

function normalizeAppearance(raw: UnknownRecord, fallback: UnknownRecord): CharacterDraftAppearance {
  const appearance = isRecord(raw.appearance) ? raw.appearance : {};
  const commonSource: UnknownRecord = isRecord(appearance.common)
    ? appearance.common
    : (isRecord(raw.common) ? raw.common : { ...fallback, ...appearance });
  const common = {
    hairColor: clip(pickText(commonSource, ['hairColor', 'hair_color', 'hair']), 120),
    hairStyle: clip(pickText(commonSource, ['hairStyle', 'hair_style', 'hairstyle']), 120),
    bangs: clip(pickText(commonSource, ['bangs', 'fringe']), 120),
    eyeColor: clip(pickText(commonSource, ['eyeColor', 'eye_color', 'eyes']), 120),
    skinTone: clip(pickText(commonSource, ['skinTone', 'skin_tone', 'skin']), 120),
    height: clip(pickText(commonSource, ['height', 'stature']), 120),
    build: clip(pickText(commonSource, ['build', 'body', 'figure']), 120),
  };
  const traitsRaw = appearance.traits ?? raw.traits ?? raw.features ?? raw.appearanceTraits ?? raw.appearance_traits;
  const traits = (Array.isArray(traitsRaw) ? traitsRaw.map(textOf) : (typeof traitsRaw === 'string' ? traitsRaw.split(/\r?\n|;|；/) : []))
    .map(item => clip(item.trim(), 160))
    .filter(Boolean)
    .slice(0, 12);
  const impression = clip(pickText(appearance, ['impression', 'overall', 'summary']) || pickText(raw, ['impression', 'appearanceImpression', 'appearance_impression']), 500);
  return { impression, common, traits };
}

function normalizePersonality(raw: UnknownRecord): CharacterDraftPersonality {
  const personality = isRecord(raw.personality) ? raw.personality : {};
  const keywordsRaw = personality.keywords ?? personality.traits ?? raw.keywords ?? raw.personalityKeywords ?? raw.personality_keywords;
  return {
    mbti: clip(textOf(personality.mbti ?? raw.mbti), 16),
    keywords: splitKeywords(keywordsRaw),
    flaw: clip(textOf(personality.flaw ?? personality.weakness ?? personality.weak_point ?? raw.flaw ?? raw.weakness), 300),
    contradiction: clip(textOf(personality.contradiction ?? personality.conflict ?? raw.contradiction ?? raw.conflict), 300),
  };
}

export interface NormalizeDraftOptions {
  id?: string;
  origin?: UtilityOrigin;
  now?: number;
  source?: CharacterDraft['source'];
}

/**
 * 任意原始人物（旧 plot_characters / phone_data_characters / 本地表单草稿 / 本地 state 项）→ CharacterDraft。
 * 姓名与网名都缺失时返回 null（坏数据不进入草稿历史）。
 */
export function normalizeCharacterDraft(raw: unknown, options: NormalizeDraftOptions = {}): CharacterDraft | null {
  if (!isRecord(raw)) return null;
  const now = finiteNumber(options.now) ?? Date.now();
  let name = clip(textOf(raw.name ?? raw.realName ?? raw.real_name), 80);
  let nickname = clip(textOf(raw.nickname ?? raw.nickName ?? raw.nick_name ?? raw.screenName ?? raw.screen_name), 80);
  if (!name && nickname) name = nickname;
  if (!nickname && name) nickname = name;
  if (!name && !nickname) return null;

  const appearance = normalizeAppearance(raw, raw);
  const personality = normalizePersonality(raw);
  const experience = (Array.isArray(raw.experience)
    ? splitLines(raw.experience)
    : splitLines(raw.experience ?? raw.experiences ?? raw.backstory ?? raw.background))
    .map(item => clip(item, 600))
    .filter(Boolean)
    .slice(0, 20);
  const relationships = normalizeRelationships(raw.relationships ?? raw.relations ?? raw.relationship);

  const imageGenRaw = isRecord(raw.imageGen) ? raw.imageGen : (isRecord(raw.image_gen) ? raw.image_gen : {});
  const origin: UtilityOrigin = options.origin ?? (raw.origin === 'local' ? 'local' : 'ai');
  const rawId = options.id ?? (typeof raw.id === 'string' || typeof raw.id === 'number' ? String(raw.id).trim() : '');
  const id = rawId || `util-draft-${stableContentHash(`${name}|${nickname}|${textOf(raw.identity)}`)}`;
  const createdAt = finiteNumber(raw.createdAt) ?? (finiteNumber(raw.created_at) ?? now);
  const updatedAt = finiteNumber(raw.updatedAt) ?? createdAt;
  const addedContactId = typeof raw.addedContactId === 'string' && raw.addedContactId.trim() ? raw.addedContactId.trim() : undefined;
  const addedAt = finiteNumber(raw.addedAt);
  const source = options.source ?? (isRecord(raw.source) ? {
    chatId: typeof raw.source.chatId === 'string' ? raw.source.chatId : undefined,
    floor: typeof raw.source.floor === 'number' ? raw.source.floor : (raw.source.floor === null ? null : undefined),
    messageHash: typeof raw.source.messageHash === 'string' ? raw.source.messageHash : undefined,
    blockHash: typeof raw.source.blockHash === 'string' ? raw.source.blockHash : undefined,
  } : undefined);

  return {
    id,
    name,
    nickname,
    identity: clip(pickText(raw, ['identity', 'title', 'role', 'occupation', 'position']), 200),
    overallRequirement: clip(pickText(raw, ['overallRequirement', 'overall_requirement', 'requirement', 'overall']), MAX_UTILITY_TEXT),
    appearance,
    personality,
    experience,
    relationships,
    email: clip(textOf(raw.email ?? raw.mail), 120),
    onlineStyle: clip(textOf(raw.onlineStyle ?? raw.online_style ?? raw.chatStyle ?? raw.chat_style), MAX_UTILITY_TEXT),
    imageGen: {
      traitsTags: clip(textOf(imageGenRaw.traitsTags ?? imageGenRaw.traits_tags ?? raw.traitsTags ?? raw.traits_tags), 600),
      traitsNatural: clip(textOf(imageGenRaw.traitsNatural ?? imageGenRaw.traits_natural ?? raw.traitsNatural ?? raw.traits_natural), 600),
    },
    createdAt,
    updatedAt,
    origin,
    ...(addedContactId ? { addedContactId } : {}),
    ...(addedAt !== undefined ? { addedAt } : {}),
    ...(source ? { source } : {}),
  };
}

export function createInitialUtilityState(now: number = Date.now()): UtilityState {
  return { schemaVersion: 1, drafts: [], appliedHashes: [], createdAt: now, updatedAt: now };
}

/** 旧/新/坏 state → UtilityState；容忍 `{drafts}`、`{history}`、数组与单条草稿。 */
export function normalizeUtilityState(raw: unknown, now: number = Date.now()): UtilityState {
  const state = createInitialUtilityState(finiteNumber(now) ?? Date.now());
  if (raw === undefined || raw === null) return state;
  const candidates: unknown[] = [];
  if (Array.isArray(raw)) candidates.push(...raw);
  else if (isRecord(raw)) {
    const hashes = Array.isArray(raw.appliedHashes)
      ? raw.appliedHashes.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
      : [];
    state.appliedHashes = [...new Set(hashes)].slice(-UTILITY_APPLIED_HASH_LIMIT);
    state.createdAt = finiteNumber(raw.createdAt) ?? state.createdAt;
    state.updatedAt = finiteNumber(raw.updatedAt) ?? state.updatedAt;
    if (Array.isArray(raw.drafts)) candidates.push(...raw.drafts);
    else if (Array.isArray(raw.history)) candidates.push(...raw.history);
    else if (isRecord(raw.draft)) candidates.push(raw.draft);
    else if (raw.name !== undefined || raw.nickname !== undefined) candidates.push(raw);
  }
  const byId = new Map<string, CharacterDraft>();
  for (const candidate of candidates) {
    const draft = normalizeCharacterDraft(candidate, { now: state.createdAt });
    if (draft) byId.set(draft.id, draft);
  }
  state.drafts = [...byId.values()]
    .sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt)
    .slice(0, UTILITY_DRAFTS_LIMIT);
  const selected = isRecord(raw) && typeof raw.selectedDraftId === 'string' ? raw.selectedDraftId : '';
  state.selectedDraftId = state.drafts.some(draft => draft.id === selected) ? selected : state.drafts[0]?.id;
  return state;
}

// ---------------------------------------------------------------------------
// 表单 → 草稿（本地；确定性映射，不编造内容）
// ---------------------------------------------------------------------------

function parseOtherRelations(text: string): CharacterRelationship[] {
  const out: CharacterRelationship[] = [];
  for (const line of splitLines(text)) {
    const parts = line.split(/\s*[|｜]\s*/).map(item => item.trim());
    if (parts.length >= 2) {
      out.push({
        with: clip(parts[0] ?? '', 80),
        type: clip(parts[1] ?? '', 80),
        status: clip(parts[2] ?? '', 120),
        notes: clip(parts.slice(3).join(' | '), 500),
      });
    } else {
      out.push({ with: '', type: '', status: '', notes: clip(line, 500) });
    }
  }
  return out.filter(item => item.with || item.type || item.status || item.notes);
}

/** 由本地表单构建草稿字段（不写 state）。name/nickname 全空时给确定性占位名并明确标注为未命名。 */
export function draftFieldsFromForm(rawForm: unknown): Omit<CharacterDraft, 'id' | 'createdAt' | 'updatedAt' | 'origin'> {
  const form = normalizeCharacterForm(rawForm);
  const typedName = clip(form.name.trim(), 80);
  const typedNickname = clip(form.nickname.trim(), 80);
  const name = typedName || typedNickname || '未命名角色';
  const nickname = typedNickname || typedName || '新朋友';
  const relationships: CharacterRelationship[] = [];
  if (form.relType.trim() || form.relStatus.trim() || form.relNotes.trim()) {
    relationships.push({
      with: '{{user}}',
      type: clip(form.relType.trim(), 80),
      status: clip(form.relStatus.trim(), 120),
      notes: clip(form.relNotes.trim(), 500),
    });
  }
  relationships.push(...parseOtherRelations(form.otherRelations));

  return {
    name,
    nickname,
    identity: clip(form.identity.trim(), 200),
    overallRequirement: clip(form.overallRequirement.trim(), MAX_UTILITY_TEXT),
    appearance: {
      impression: clip(form.impression.trim(), 500),
      common: {
        hairColor: clip(form.hairColor.trim(), 120),
        hairStyle: clip(form.hairStyle.trim(), 120),
        bangs: clip(form.bangs.trim(), 120),
        eyeColor: clip(form.eyeColor.trim(), 120),
        skinTone: clip(form.skinTone.trim(), 120),
        height: clip(form.height.trim(), 120),
        build: clip(form.build.trim(), 120),
      },
      traits: splitLines(form.traits).map(item => clip(item, 160)).slice(0, 12),
    },
    personality: {
      mbti: clip(form.mbti.trim(), 16),
      keywords: splitKeywords(form.keywords),
      flaw: clip(form.flaw.trim(), 300),
      contradiction: clip(form.contradiction.trim(), 300),
    },
    experience: splitLines(form.experience).map(item => clip(item, 600)).slice(0, 20),
    relationships,
    email: clip(form.email.trim(), 120),
    onlineStyle: clip(form.onlineStyle.trim(), MAX_UTILITY_TEXT),
    imageGen: {
      traitsTags: clip(form.traitsTags.trim(), 600),
      traitsNatural: clip(form.traitsNatural.trim(), 600),
    },
  };
}

/** 草稿 → 表单（编辑时回填；otherRelations 用 `with | type | status | notes` 行格式）。 */
export function formFromDraft(draft: CharacterDraft | null | undefined): CharacterForm {
  const form = emptyCharacterForm();
  if (!draft) return form;
  const userRel = draft.relationships.find(item => item.with === '{{user}}' || item.with === 'user');
  const others = draft.relationships.filter(item => item !== userRel);
  form.overallRequirement = draft.overallRequirement;
  form.name = draft.name === '未命名角色' ? '' : draft.name;
  form.nickname = draft.nickname === '新朋友' && draft.name === '未命名角色' ? '' : draft.nickname;
  form.identity = draft.identity;
  form.impression = draft.appearance.impression;
  form.hairColor = draft.appearance.common.hairColor;
  form.hairStyle = draft.appearance.common.hairStyle;
  form.bangs = draft.appearance.common.bangs;
  form.eyeColor = draft.appearance.common.eyeColor;
  form.skinTone = draft.appearance.common.skinTone;
  form.height = draft.appearance.common.height;
  form.build = draft.appearance.common.build;
  form.traits = draft.appearance.traits.join('\n');
  form.mbti = draft.personality.mbti;
  form.keywords = draft.personality.keywords.join(', ');
  form.flaw = draft.personality.flaw;
  form.contradiction = draft.personality.contradiction;
  form.experience = draft.experience.join('\n');
  form.relType = userRel?.type ?? '';
  form.relStatus = userRel?.status ?? '';
  form.relNotes = userRel?.notes ?? '';
  form.otherRelations = others
    .map(item => [item.with, item.type, item.status, item.notes].filter((part, index) => part || index < 3).join(' | '))
    .join('\n');
  form.email = draft.email;
  form.onlineStyle = draft.onlineStyle;
  form.traitsTags = draft.imageGen.traitsTags;
  form.traitsNatural = draft.imageGen.traitsNatural;
  return form;
}

function capDrafts(drafts: CharacterDraft[]): CharacterDraft[] {
  return drafts.slice().sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt).slice(0, UTILITY_DRAFTS_LIMIT);
}

function cloneDraft(draft: CharacterDraft): CharacterDraft {
  return {
    ...draft,
    appearance: {
      ...draft.appearance,
      common: { ...draft.appearance.common },
      traits: [...draft.appearance.traits],
    },
    personality: { ...draft.personality, keywords: [...draft.personality.keywords] },
    experience: [...draft.experience],
    relationships: draft.relationships.map(item => ({ ...item })),
    imageGen: { ...draft.imageGen },
    ...(draft.source ? { source: { ...draft.source } } : {}),
  };
}

/** 本地"生成"：只把表单整理成人物草稿并写入历史；不调用任何 AI、不编造未填字段。 */
export function generateLocalCharacterDraft(
  stateInput: unknown,
  formInput: unknown,
  now: number = Date.now(),
): UtilityDraftResult {
  const base = normalizeUtilityState(stateInput, now);
  const fields = draftFieldsFromForm(formInput);
  const draft: CharacterDraft = {
    id: newId('util-draft'),
    ...fields,
    createdAt: now,
    updatedAt: now,
    origin: 'local',
  };
  base.drafts = capDrafts([draft, ...base.drafts.map(cloneDraft)]);
  if (!base.drafts.some(item => item.id === draft.id)) base.drafts = capDrafts([draft, ...base.drafts]);
  base.selectedDraftId = draft.id;
  base.updatedAt = now;
  return { state: base, draft: cloneDraft(draft), error: null };
}

/** 编辑草稿（保留 id/createdAt/origin/addedContactId）；用于预览后修改字段再保存。 */
export function updateCharacterDraft(
  stateInput: unknown,
  draftId: string,
  formInput: unknown,
  now: number = Date.now(),
): UtilityDraftResult {
  const base = normalizeUtilityState(stateInput, now);
  const index = base.drafts.findIndex(draft => draft.id === draftId);
  if (index < 0) return { state: base, draft: null, error: '草稿不存在或已被删除' };
  const existing = base.drafts[index]!;
  if (!draftId) return { state: base, draft: null, error: '草稿不存在或已被删除' };
  const fields = draftFieldsFromForm(formInput);
  const next: CharacterDraft = {
    ...existing,
    ...fields,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: now,
    origin: existing.origin,
    ...(existing.addedContactId ? { addedContactId: existing.addedContactId } : {}),
    ...(existing.addedAt !== undefined ? { addedAt: existing.addedAt } : {}),
    ...(existing.source ? { source: existing.source } : {}),
  };
  base.drafts[index] = next;
  base.selectedDraftId = next.id;
  base.updatedAt = now;
  return { state: base, draft: cloneDraft(next), error: null };
}

export function deleteCharacterDraft(
  stateInput: unknown,
  draftId: string,
  now: number = Date.now(),
): UtilityDraftResult {
  const base = normalizeUtilityState(stateInput, now);
  const index = base.drafts.findIndex(draft => draft.id === draftId);
  if (index < 0) return { state: base, draft: null, error: '草稿不存在或已被删除' };
  const [removed] = base.drafts.splice(index, 1);
  if (base.selectedDraftId === draftId) base.selectedDraftId = base.drafts[0]?.id;
  base.updatedAt = now;
  return { state: base, draft: removed ? cloneDraft(removed) : null, error: null };
}

export function selectCharacterDraft(stateInput: unknown, draftId: string, now: number = Date.now()): UtilityDraftResult {
  const base = normalizeUtilityState(stateInput, now);
  const found = base.drafts.find(draft => draft.id === draftId) ?? null;
  if (!found) return { state: base, draft: null, error: '草稿不存在或已被删除' };
  base.selectedDraftId = draftId;
  base.updatedAt = now;
  return { state: base, draft: cloneDraft(found), error: null };
}

export function listCharacterDrafts(stateInput: unknown): CharacterDraft[] {
  return normalizeUtilityState(stateInput).drafts.map(cloneDraft);
}

export function getCharacterDraft(stateInput: unknown, draftId: string): CharacterDraft | null {
  if (!draftId) return null;
  const found = normalizeUtilityState(stateInput).drafts.find(draft => draft.id === draftId);
  return found ? cloneDraft(found) : null;
}

export function draftDisplayName(draft: Pick<CharacterDraft, 'name' | 'nickname'> | null | undefined): string {
  if (!draft) return '未命名角色';
  return draft.name.trim() || draft.nickname.trim() || '未命名角色';
}

/**
 * 旧版人物生成的硬性要求自检（`formatGuide.plotCharacters`）：
 * experience ≥ 3 条、relationships ≥ 3 条、且必须包含一条 `with: "{{user}}"`。
 * 旧版只在提示词里要求、不做本地校验；新版在预览里如实标出还缺什么，
 * **不阻止**保存草稿或加入通讯录（本地整理不该假装「不合格就不能用」）。
 */
export interface DraftCompletenessIssue {
  key: 'experience' | 'relationships' | 'user-relation';
  label: string;
}

export function checkDraftCompleteness(draft: Pick<CharacterDraft, 'experience' | 'relationships'> | null | undefined): DraftCompletenessIssue[] {
  if (!draft) return [];
  const issues: DraftCompletenessIssue[] = [];
  if (draft.experience.filter(item => item.trim() !== '').length < 3) {
    issues.push({ key: 'experience', label: '关键经历还不足 3 条' });
  }
  // 只算「写明了对方是谁」的关系（旧版每项都要求 with）；没有 with 的自由文本行不算一条关系。
  const relationships = draft.relationships.filter(item => item.with.trim() !== '');
  if (relationships.length < 3) {
    issues.push({ key: 'relationships', label: '关系还不足 3 条' });
  }
  const hasUser = relationships.some(item => /^\{\{\s*user\s*\}\}$/i.test(item.with.trim()) || item.with.trim().toLowerCase() === 'user');
  if (!hasUser) {
    issues.push({ key: 'user-relation', label: '缺少一条与 {{user}} 的关系' });
  }
  return issues;
}

// ---------------------------------------------------------------------------
// 通讯录
// ---------------------------------------------------------------------------

/** 旧联系人里已占用的合法 roleCode（01–FF）；缺失/越界不算占用。 */
export function usedRoleCodes(contacts: unknown): Set<number> {
  const used = new Set<number>();
  if (!Array.isArray(contacts)) return used;
  for (const contact of contacts) {
    if (!isRecord(contact)) continue;
    const code = contact.roleCode;
    if (typeof code === 'number' && Number.isInteger(code) && code >= ROLE_CODE_MIN && code <= ROLE_CODE_MAX) used.add(code);
  }
  return used;
}

/** 最小未用 roleCode（01–FF）；全满返回 null（00 预留给「我」）。 */
export function findNextRoleCode(contacts: unknown): number | null {
  const used = usedRoleCodes(contacts);
  for (let code = ROLE_CODE_MIN; code <= ROLE_CODE_MAX; code += 1) {
    if (!used.has(code)) return code;
  }
  return null;
}

export function formatRoleCode(code: number): string {
  // 与手机/设置模块一致：角色码以两位十六进制展示（01–FF）。
  const clamped = Math.max(0, Math.min(ROLE_CODE_MAX, Math.trunc(Number.isFinite(code) ? code : 0)));
  return clamped.toString(16).toUpperCase().padStart(2, '0');
}

function deterministicBackground(pool: unknown, seed: string, offset: number): string {
  if (!Array.isArray(pool)) return '';
  const urls = pool.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
  if (urls.length === 0) return '';
  let sum = offset;
  for (const codePoint of seed) sum += codePoint.codePointAt(0) ?? 0;
  return urls[Math.abs(sum) % urls.length] ?? '';
}

function normalizedContactRecord(raw: UnknownRecord): ContactRecord {
  return { ...raw, id: typeof raw.id === 'string' ? raw.id : '', name: typeof raw.name === 'string' ? raw.name : '', nickname: typeof raw.nickname === 'string' ? raw.nickname : '', avatar: typeof raw.avatar === 'string' ? raw.avatar : '', roleCode: typeof raw.roleCode === 'number' && Number.isFinite(raw.roleCode) ? raw.roleCode : 0 };
}

function uniqueContactId(existing: readonly UnknownRecord[]): string {
  const used = new Set(existing.map(contact => String(contact.id ?? '')));
  for (let attempt = 0; attempt < 8; attempt += 1) {
    let id = '';
    try {
      const cryptoObj = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
      const uuid = cryptoObj?.randomUUID?.();
      if (uuid) id = `char-${uuid}`;
    } catch {
      // fallthrough
    }
    if (!id) id = `char-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    if (!used.has(id)) return id;
  }
  return `char-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * 旧版「同名/同网名角色已存在时只补缺失字段」的合并语义：
 * 只补**空**的 email / onlineStyle（不覆盖已有值，不动 avatar / roleCode / 顺序）。
 * 旧版还会逐键合并 `imageGen`；这里默认不动 imageGen（保持「既有联系人对象不被改写」的既有约定），
 * 需要时由调用方显式传 `fillImageGen: true` 打开。
 * 返回补了哪些字段（供 UI 如实提示）；无需补时返回 null（调用方保持原对象引用）。
 */
function fillExistingContact(
  existing: UnknownRecord,
  draft: CharacterDraft,
  options: { fillImageGen?: boolean } = {},
): { contact: UnknownRecord; filled: string[] } | null {
  const filled: string[] = [];
  const next: UnknownRecord = { ...existing };
  const email = draft.email.trim();
  if (email && !textOf(next.email)) {
    next.email = email;
    filled.push('邮箱');
  }
  const onlineStyle = draft.onlineStyle.trim();
  if (onlineStyle && !textOf(next.onlineStyle)) {
    next.onlineStyle = onlineStyle;
    filled.push('网络聊天风格');
  }
  if (options.fillImageGen === true) {
    const traitsTags = draft.imageGen.traitsTags.trim();
    const traitsNatural = draft.imageGen.traitsNatural.trim();
    if (traitsTags || traitsNatural) {
      const current = isRecord(next.imageGen) ? next.imageGen : {};
      const merged: UnknownRecord = { ...current };
      let touched = false;
      if (traitsTags && !textOf(current.traitsTags)) {
        merged.traitsTags = traitsTags;
        touched = true;
      }
      if (traitsNatural && !textOf(current.traitsNatural)) {
        merged.traitsNatural = traitsNatural;
        touched = true;
      }
      if (touched) {
        next.imageGen = merged;
        filled.push('绘图描述');
      }
    }
  }
  return filled.length > 0 ? { contact: next, filled } : null;
}

/**
 * 纯函数：把草稿追加进联系人数组。
 * - 已有联系人保持顺序、id、roleCode、avatar；新联系人只 append 到末尾；
 * - 同名/同网名已存在 → `already: true`，不重复添加；仅按旧版语义补**空**的
 *   email / onlineStyle（已有值一律不覆盖，无可补时返回同一对象引用）；
 * - roleCode 分配 01–FF 中最小未用值，满 255 个返回错误且不修改；
 * - 新 id 唯一；avatar 留空（UI 首字兜底）；email/onlineStyle 可选写入。
 */
export function appendDraftContact(
  contactsInput: unknown,
  draft: CharacterDraft,
  options: { backgrounds?: unknown; now?: number; fillImageGen?: boolean } = {},
): AppendContactResult {
  // 保留数组里无法识别的旧项（不静默丢弃用户数据），只对合法对象做查重/分配。
  const rawList: unknown[] = Array.isArray(contactsInput) ? contactsInput : [];
  const existingRaw = rawList.filter(isRecord);
  const existing = existingRaw.map(normalizedContactRecord);
  const name = draft.name.trim() || draft.nickname.trim() || '未命名角色';
  const nickname = draft.nickname.trim() || name;
  // 用下标而不是对象引用定位：normalizedContactRecord 是副本，引用比较永远不相等。
  const matchedIndex = existing.findIndex(contact => {
    const n = contact.name.trim();
    const nick = contact.nickname.trim();
    return (n && (n === name || n === nickname)) || (nick && (nick === name || nick === nickname));
  });
  if (matchedIndex >= 0) {
    const matched = existing[matchedIndex]!;
    const raw = existingRaw[matchedIndex];
    const patched = raw ? fillExistingContact(raw, draft, { fillImageGen: options.fillImageGen }) : null;
    if (!patched || !raw) {
      // 无可补字段：原引用、原顺序返回，界面据此提示「没有重复添加」。
      return { contacts: [...rawList], contact: matched, error: null, already: true, filled: [] };
    }
    const contacts = rawList.slice();
    const rawIndex = rawList.indexOf(raw);
    if (rawIndex >= 0) contacts[rawIndex] = patched.contact;
    return {
      contacts,
      contact: normalizedContactRecord(patched.contact),
      error: null,
      already: true,
      filled: patched.filled,
    };
  }
  const roleCode = findNextRoleCode(existingRaw);
  if (roleCode === null) {
    return {
      contacts: [...rawList],
      contact: null,
      error: '手机通讯录角色码已用尽（01–FF 共 255 个联系人；00 预留给「我」），无法再加入新联系人。',
      already: false,
      filled: [],
    };
  }
  const id = uniqueContactId(existingRaw);
  const contact: ContactRecord = {
    id,
    name,
    nickname,
    avatar: '',
    roleCode,
  };
  if (draft.email.trim()) contact.email = draft.email.trim();
  if (draft.onlineStyle.trim()) contact.onlineStyle = draft.onlineStyle.trim();
  const chatBg = deterministicBackground(options.backgrounds, name, 0);
  const dynamicBg = deterministicBackground(options.backgrounds, name, 1);
  if (chatBg) contact.chatBg = chatBg;
  if (dynamicBg) contact.dynamicBg = dynamicBg;
  return { contacts: [...rawList, contact], contact, error: null, already: false, filled: [] };
}

/**
 * state 级动作：把指定草稿加入 `state.profile.contacts`，并把结果记回 `modules.utility`。
 * 成功追加后 `draft.addedContactId/addedAt` 被标记；重复点击（同人已在通讯录）不会重复添加。
 * 调用方负责随后 `scheduleSave()`（UI 用；本函数不触碰 phoneStore / 网络）。
 */
export function addDraftToPhoneState(state: CardState, draftId: string, now: number = Date.now()): AddDraftToPhoneResult {
  const utility = normalizeUtilityState(getModuleState<unknown>(state, 'utility', undefined), now);
  const index = utility.drafts.findIndex(draft => draft.id === draftId);
  if (index < 0) {
    return { state, draft: null, contact: null, error: '草稿不存在或已被删除', added: false, already: false, filled: [] };
  }
  const draft = utility.drafts[index]!;
  const contactsRaw = Array.isArray(state.profile?.contacts) ? state.profile.contacts : [];
  const backgrounds = state.assets?.backgrounds;
  const appended = appendDraftContact(contactsRaw, draft, { backgrounds, now });
  utility.selectedDraftId = draftId;

  if (appended.error) {
    return { state, draft: cloneDraft(draft), contact: null, error: appended.error, added: false, already: false, filled: [] };
  }
  if (appended.already) {
    const alreadyContact = appended.contact;
    // 旧版「只补缺失字段」：有补到东西才把补丁写回联系人数组（无补时保持原对象引用）。
    if (appended.filled.length > 0) {
      (state.profile as { contacts: unknown[] }).contacts = appended.contacts;
    }
    if (alreadyContact && alreadyContact.id && !draft.addedContactId) {
      draft.addedContactId = alreadyContact.id;
      draft.addedAt = now;
      draft.updatedAt = now;
      utility.drafts[index] = draft;
    }
    utility.updatedAt = now;
    setModuleState(state, 'utility', utility);
    return {
      state,
      draft: cloneDraft(draft),
      contact: alreadyContact,
      error: null,
      added: false,
      already: true,
      filled: appended.filled,
    };
  }

  // 成功：仅追加到末尾；旧联系人对象/顺序/roleCode 原样保留。
  (state.profile as { contacts: unknown[] }).contacts = appended.contacts;
  if (appended.contact) {
    draft.addedContactId = appended.contact.id;
    draft.addedAt = now;
    draft.updatedAt = now;
    utility.drafts[index] = draft;
  }
  utility.updatedAt = now;
  setModuleState(state, 'utility', utility);
  return {
    state,
    draft: cloneDraft(draft),
    contact: appended.contact,
    error: null,
    added: true,
    already: false,
    filled: [],
  };
}

// ---------------------------------------------------------------------------
// 复制辅助
// ---------------------------------------------------------------------------

/** 人物设定的可读文本（用于「复制设定」）。 */
export function serializeDraftSetting(draft: CharacterDraft): string {
  const a = draft.appearance;
  const c = a.common;
  const rel = draft.relationships.map(item => {
    const who = item.with || '（未注明对象）';
    return `- 与 ${who}：${[item.type, item.status, item.notes].filter(Boolean).join('；')}`;
  });
  const lines = [
    `【人物设定】${draftDisplayName(draft)}${draft.nickname && draft.nickname !== draft.name ? `（网名：${draft.nickname}）` : ''}`,
    draft.identity ? `身份：${draft.identity}` : '',
    draft.overallRequirement ? `整体要求：${draft.overallRequirement}` : '',
    a.impression ? `整体印象：${a.impression}` : '',
    [c.hairColor && `发色：${c.hairColor}`, c.hairStyle && `发型：${c.hairStyle}`, c.bangs && `刘海：${c.bangs}`, c.eyeColor && `瞳色：${c.eyeColor}`, c.skinTone && `肤色：${c.skinTone}`, c.height && `身高/比例：${c.height}`, c.build && `体型：${c.build}`].filter(Boolean).join('；') ? `外貌：${[c.hairColor && `发色：${c.hairColor}`, c.hairStyle && `发型：${c.hairStyle}`, c.bangs && `刘海：${c.bangs}`, c.eyeColor && `瞳色：${c.eyeColor}`, c.skinTone && `肤色：${c.skinTone}`, c.height && `身高/比例：${c.height}`, c.build && `体型：${c.build}`].filter(Boolean).join('；')}` : '',
    a.traits.length ? `显著特征：${a.traits.join('；')}` : '',
    [draft.personality.mbti && `MBTI：${draft.personality.mbti}`, draft.personality.keywords.length && `关键词：${draft.personality.keywords.join('、')}`, draft.personality.flaw && `核心弱点：${draft.personality.flaw}`, draft.personality.contradiction && `内在矛盾：${draft.personality.contradiction}`].filter(Boolean).join('；') ? `性格：${[draft.personality.mbti && `MBTI：${draft.personality.mbti}`, draft.personality.keywords.length && `关键词：${draft.personality.keywords.join('、')}`, draft.personality.flaw && `核心弱点：${draft.personality.flaw}`, draft.personality.contradiction && `内在矛盾：${draft.personality.contradiction}`].filter(Boolean).join('；')}` : '',
    draft.experience.length ? `经历：\n${draft.experience.map((item, index) => `${index + 1}. ${item}`).join('\n')}` : '',
    rel.length ? `关系：\n${rel.join('\n')}` : '',
    draft.email ? `邮箱：${draft.email}` : '',
    draft.onlineStyle ? `网络聊天风格：${draft.onlineStyle}` : '',
    draft.imageGen.traitsTags ? `绘图 traitsTags：${draft.imageGen.traitsTags}` : '',
    draft.imageGen.traitsNatural ? `绘图 traitsNatural：${draft.imageGen.traitsNatural}` : '',
  ];
  return lines.filter(Boolean).join('\n');
}

/** 复制给酒馆主 AI 的人物生成提示词（旧 plotCharacters 规则 + 新可解析内容块）。 */
export function buildCharacterGenerationPrompt(formInput: unknown): string {
  const form = normalizeCharacterForm(formInput);
  const known: Record<string, unknown> = {};
  const put = (key: string, value: string) => { if (value.trim()) known[key] = value.trim(); };
  put('整体要求', form.overallRequirement);
  put('真实姓名', form.name);
  put('网名/昵称', form.nickname);
  put('身份', form.identity);
  put('整体印象', form.impression);
  put('发色', form.hairColor);
  put('发型', form.hairStyle);
  put('刘海', form.bangs);
  put('瞳色', form.eyeColor);
  put('肤色', form.skinTone);
  put('身高/比例', form.height);
  put('体型', form.build);
  if (form.traits.trim()) known['显著特征'] = splitLines(form.traits);
  put('MBTI', form.mbti);
  if (form.keywords.trim()) known['性格关键词'] = splitKeywords(form.keywords);
  put('核心弱点', form.flaw);
  put('内在矛盾', form.contradiction);
  if (form.experience.trim()) known['关键经历'] = splitLines(form.experience);
  if (form.relType.trim() || form.relStatus.trim() || form.relNotes.trim()) {
    known['与{{user}}的关系'] = { type: form.relType.trim(), status: form.relStatus.trim(), notes: form.relNotes.trim() };
  }
  if (form.otherRelations.trim()) known['其他关键关系'] = splitLines(form.otherRelations);
  put('邮箱', form.email);
  put('网络聊天风格', form.onlineStyle);
  put('绘图 traitsTags', form.traitsTags);
  put('绘图 traitsNatural', form.traitsNatural);

  return [
    '请为剧情生成一个丰满立体的剧情人物。可以补全未填写的设定；不要输出解释文字。',
    '以下是已知信息（未填写的字段可自行发挥）：',
    '```json',
    JSON.stringify(known, null, 2),
    '```',
    '只输出一个内容块（不要代码围栏）：',
    '<phone_module type="plot_characters" version="1">',
    '{"schemaVersion":1,"plot_characters":[{"id":"char_xxxxxxxx","name":"真实姓名","nickname":"网名","identity":"一句话身份","appearance":{"impression":"整体印象","common":{"hairColor":"","hairStyle":"","bangs":"","eyeColor":"","skinTone":"","height":"","build":""},"traits":["显著特征"]},"personality":{"mbti":"","keywords":["关键词"],"flaw":"核心弱点","contradiction":"内在矛盾"},"experience":["经历1（含影响）","经历2","经历3"],"relationships":[{"with":"{{user}}","type":"关系类型","status":"当前状态","notes":"互动方式/雷点/称呼"} ,{"with":"其他角色","type":"","status":"","notes":""},{"with":"第三方","type":"","status":"","notes":""}]}],"phone_data_characters":[{"id":"char_xxxxxxxx","name":"真实姓名","nickname":"网名","email":"可选","onlineStyle":"网络聊天风格","imageGen":{"traitsTags":"英文 tag, 逗号分隔","traitsNatural":"外貌自然语言描述"}}]}',
    '</phone_module>',
    '硬性要求：experience 至少 3 条；relationships 至少 3 条且必须包含与 {{user}} 的一条；若 known 中 name/nickname 为占位则不要照抄；plot_characters 与 phone_data_characters 的 id/name/nickname 一一对应。',
    '把以上内容发给酒馆主 AI；它回复中的 plot_characters 内容块会自动出现在本页「生成历史」，确认后可加入手机通讯录（不会自动写入）。',
  ].join('\n');
}

/** 测试/调试用：检查某个草稿是否已加入通讯录（按 addedContactId 或姓名匹配）。 */
export function isDraftInContacts(draft: CharacterDraft, contacts: unknown): boolean {
  if (!Array.isArray(contacts)) return false;
  if (draft.addedContactId && contacts.some(contact => isRecord(contact) && contact.id === draft.addedContactId)) return true;
  const candidates = [draft.name.trim(), draft.nickname.trim()].filter(Boolean);
  if (candidates.length === 0) return false;
  return contacts.some(contact => isRecord(contact) && candidates.some(name => (
    (textOf(contact.name) !== '' && textOf(contact.name) === name)
    || (textOf(contact.nickname) !== '' && textOf(contact.nickname) === name)
  )));
}
