/**
 * 小手机 2 · 世界书适配层
 *
 * 只通过原生 `SillyTavern.getContext()` 暴露的世界书 API 工作：
 * - `loadWorldInfo(name)`：读取整本世界书（原始 SillyTavern 数据，`entries` 是 uid -> entry）。
 * - `saveWorldInfo(name, data, true)`：立即保存整本世界书（第三个参数 `true` 表示不等防抖）。
 * - `getWorldInfoNames()`：列出世界书名称。
 *
 * 可选增强：`TavernHelper`（`getCurrentCharPrimaryLorebook` / `getCharLorebooks` /
 * `getLorebooks`）用于读取“当前角色的主世界书”和世界书名称列表。没有安装也不影响读写。
 *
 * 注意：**不要**依赖旧版 JS-Slash-Runner 的全局 `getWorldbook` / `updateWorldbookWith`
 * （该环境不存在）。所有函数都做容错：失败时返回 `{ ok: false, error }`，不抛未捕获错误。
 *
 * 原生世界书条目的关键字段（已在真实 SillyTavern 1.18 上核对）：
 * - 标题：`comment`；内容：`content`；停用：`disable`（true 表示禁用）。
 * - 策略：`constant`（true=永久，否则为关键词/选择性）、`selective`、`key`。
 * - 位置：`position` 数字（0 角色定义前 / 1 角色定义后 / 2 作者注释前 / 3 作者注释后 /
 *   4 指定深度 / 5 示例前 / 6 示例后）、`role`（0 system / 1 user / 2 assistant）、
 *   `depth`、`order`。
 *
 * 页面只编辑常用字段；其余未知字段保存在 `entry.raw` 里，写回时原样保留。
 */

export type WorldbookStrategyType = 'constant' | 'selective';
export type WorldbookRole = 'system' | 'user' | 'assistant';
export type WorldbookPositionType =
  | 'before_character_definition'
  | 'after_character_definition'
  | 'before_author_note'
  | 'after_author_note'
  | 'at_depth'
  | 'before_example_messages'
  | 'after_example_messages';

/** 归一化后的世界书条目（页面/测试使用的友好结构）。 */
export interface WorldbookEntry {
  uid: number;
  /** 条目标题（旧版叫 name，原生字段是 comment）。 */
  name: string;
  content: string;
  enabled: boolean;
  strategyType: WorldbookStrategyType;
  /** 关键词（selective / 关键词策略下生效）。 */
  keys: string[];
  positionType: WorldbookPositionType;
  role: WorldbookRole;
  depth: number;
  order: number;
  /** 原始条目（保留未知字段，保存时合并回去）。 */
  raw: Record<string, unknown>;
}

/** 写入条目时允许只提供要改的字段（uid 缺省/负数表示新建）。 */
export interface WorldbookEntryDraft {
  uid?: number;
  name?: string;
  content?: string;
  enabled?: boolean;
  strategyType?: WorldbookStrategyType;
  keys?: string[];
  positionType?: WorldbookPositionType;
  role?: WorldbookRole;
  depth?: number;
  order?: number;
}

export interface WorldbookReadResult {
  ok: boolean;
  name: string;
  entries: WorldbookEntry[];
  error?: string;
}

export interface WorldbookSaveResult {
  ok: boolean;
  error?: string;
  /** 保存后的条目（供调用方直接刷新界面）。 */
  entries?: WorldbookEntry[];
  /** 本次删除的条目数量（`deleteWorldbookEntries` / removeUids 使用）。 */
  removedCount?: number;
}

export interface WorldbookSaveOptions {
  /** 额外要删除的条目 uid（与 upsert 在同一次读取-保存里完成）。 */
  removeUids?: Array<number | string>;
}

export const WORLDBOOK_POSITION_OPTIONS: ReadonlyArray<{ value: WorldbookPositionType; label: string }> = [
  { value: 'before_character_definition', label: '角色定义前' },
  { value: 'after_character_definition', label: '角色定义后' },
  { value: 'before_example_messages', label: '示例前' },
  { value: 'after_example_messages', label: '示例后' },
  { value: 'before_author_note', label: '作者注释前' },
  { value: 'after_author_note', label: '作者注释后' },
  { value: 'at_depth', label: '指定深度' },
];

export const WORLDBOOK_ROLE_OPTIONS: ReadonlyArray<{ value: WorldbookRole; label: string }> = [
  { value: 'system', label: '系统 system' },
  { value: 'user', label: '用户 user' },
  { value: 'assistant', label: '助手 assistant' },
];

const POSITION_CODE_TO_TYPE: Record<number, WorldbookPositionType> = {
  0: 'before_character_definition',
  1: 'after_character_definition',
  2: 'before_author_note',
  3: 'after_author_note',
  4: 'at_depth',
  5: 'before_example_messages',
  6: 'after_example_messages',
};

const POSITION_TYPE_TO_CODE: Record<WorldbookPositionType, number> = {
  before_character_definition: 0,
  after_character_definition: 1,
  before_author_note: 2,
  after_author_note: 3,
  at_depth: 4,
  before_example_messages: 5,
  after_example_messages: 6,
};

const ROLE_CODE_TO_NAME: Record<number, WorldbookRole> = { 0: 'system', 1: 'user', 2: 'assistant' };
const ROLE_NAME_TO_CODE: Record<WorldbookRole, number> = { system: 0, user: 1, assistant: 2 };

const POSITION_TYPES: ReadonlySet<string> = new Set(WORLDBOOK_POSITION_OPTIONS.map(item => item.value));

type AnyRecord = Record<string, any>;

function asRecord(value: unknown): AnyRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : null;
}

function errorText(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  const text = String(error ?? '');
  return text || '未知错误';
}

function getNativeContext(): AnyRecord | null {
  try {
    const sillyTavern = (globalThis as any).SillyTavern;
    if (!sillyTavern || typeof sillyTavern.getContext !== 'function') return null;
    return asRecord(sillyTavern.getContext());
  } catch {
    return null;
  }
}

function getTavernHelper(): AnyRecord | null {
  try {
    return asRecord((globalThis as any).TavernHelper);
  } catch {
    return null;
  }
}

/** 原生世界书读取接口是否可用（只读判断，不抛错）。 */
export function isWorldbookAvailable(): boolean {
  const context = getNativeContext();
  return !!context && typeof context.loadWorldInfo === 'function';
}

/** 原生世界书写入接口是否可用（只读判断，不抛错）。 */
export function canSaveWorldbook(): boolean {
  const context = getNativeContext();
  return !!context && typeof context.saveWorldInfo === 'function';
}

function uniqueNames(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const names: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const name = item.trim();
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

/**
 * 列出可用世界书名称。依次尝试 context.getWorldInfoNames()、TavernHelper.getLorebooks()、
 * 全局 `world_names`，合并去重；任何一步失败都忽略。
 */
export async function listWorldbooks(): Promise<string[]> {
  const names: string[] = [];
  const add = (value: unknown) => {
    for (const name of uniqueNames(value)) {
      if (!names.includes(name)) names.push(name);
    }
  };

  const context = getNativeContext();
  if (context && typeof context.getWorldInfoNames === 'function') {
    try {
      add(await context.getWorldInfoNames());
    } catch {
      // 忽略：继续尝试其他来源。
    }
  }

  const helper = getTavernHelper();
  if (helper && typeof helper.getLorebooks === 'function') {
    try {
      add(await helper.getLorebooks());
    } catch {
      // 忽略：TavernHelper 是可选增强。
    }
  }

  try {
    add((globalThis as any).world_names);
  } catch {
    // 忽略。
  }

  return names;
}

/**
 * 获取当前角色绑定的主世界书名称。
 * 优先 TavernHelper.getCurrentCharPrimaryLorebook() / getCharLorebooks().primary，
 * 再兜底读取角色卡扩展字段 `data.extensions.world`。未绑定或不可用时返回空字符串。
 */
export async function getCurrentPrimaryWorldbook(): Promise<string> {
  const helper = getTavernHelper();
  if (helper) {
    try {
      if (typeof helper.getCurrentCharPrimaryLorebook === 'function') {
        const primary = await helper.getCurrentCharPrimaryLorebook();
        if (typeof primary === 'string' && primary.trim()) return primary.trim();
      }
    } catch {
      // 忽略：继续尝试其他方式。
    }
    try {
      if (typeof helper.getCharLorebooks === 'function') {
        const lorebooks = await helper.getCharLorebooks({ type: 'current' });
        const primary = asRecord(lorebooks)?.primary;
        if (typeof primary === 'string' && primary.trim()) return primary.trim();
      }
    } catch {
      // 忽略。
    }
    try {
      if (typeof helper.getCharLorebooks === 'function') {
        const lorebooks = await helper.getCharLorebooks();
        const primary = asRecord(lorebooks)?.primary;
        if (typeof primary === 'string' && primary.trim()) return primary.trim();
      }
    } catch {
      // 忽略。
    }
  }

  try {
    const context = getNativeContext();
    const characters = context?.characters;
    const rawId = context?.characterId;
    const index = typeof rawId === 'number' ? rawId : Number(rawId);
    if (Array.isArray(characters) && Number.isInteger(index) && characters[index]) {
      const world = characters[index]?.data?.extensions?.world;
      if (typeof world === 'string' && world.trim()) return world.trim();
    }
  } catch {
    // 忽略。
  }

  return '';
}

/** 读取原始世界书对象（不归一化）。失败返回 error 说明。 */
async function loadRawWorldbook(name: string): Promise<{ raw: AnyRecord | null; error?: string }> {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return { raw: null, error: '还没有选择世界书。' };

  const context = getNativeContext();
  if (!context || typeof context.loadWorldInfo !== 'function') {
    return {
      raw: null,
      error: '无法连接酒馆世界书接口（SillyTavern.getContext().loadWorldInfo 不可用）。',
    };
  }

  try {
    const raw = await context.loadWorldInfo(trimmed);
    const record = asRecord(raw);
    if (!record) return { raw: null, error: `没有读取到世界书「${trimmed}」。` };
    return { raw: record };
  } catch (error) {
    return { raw: null, error: `读取世界书「${trimmed}」失败：${errorText(error)}` };
  }
}

/**
 * 创建一本空世界书（服务端 /api/worldinfo/edit 对不存在的书名直接建文件）。
 * 已存在时等效于一次空写（保留原数据不可取——这里只建空书；调用方应只对确认不存在的书名调用）。
 */
export async function createWorldbook(name: string): Promise<{ ok: boolean; error?: string }> {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return { ok: false, error: '世界书名不能为空。' };
  const context = getNativeContext();
  if (!context || typeof context.saveWorldInfo !== 'function') {
  return { ok: false, error: '无法连接酒馆世界书接口（saveWorldInfo 不可用），尚未创建。' };
  }
  try {
    await context.saveWorldInfo(trimmed, { entries: {} }, true);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `创建世界书「${trimmed}」失败：${errorText(error)}` };
  }
}

/** 把 raw.entries（对象或数组）统一成 [{ key, value }]。 */
function collectRawEntries(raw: AnyRecord | null): Array<{ key: string; value: AnyRecord }> {
  const entries = raw?.entries;
  const out: Array<{ key: string; value: AnyRecord }> = [];
  if (Array.isArray(entries)) {
    entries.forEach((item, index) => {
      const record = asRecord(item);
      if (record) out.push({ key: String(record.uid ?? index), value: record });
    });
    return out;
  }
  const record = asRecord(entries);
  if (record) {
    for (const [key, value] of Object.entries(record)) {
      const entry = asRecord(value);
      if (entry) out.push({ key, value: entry });
    }
  }
  return out;
}

function normalizePositionType(value: unknown): WorldbookPositionType {
  if (typeof value === 'number' && POSITION_CODE_TO_TYPE[value]) return POSITION_CODE_TO_TYPE[value]!;
  if (typeof value === 'string') {
    if (POSITION_TYPES.has(value)) return value as WorldbookPositionType;
    const numeric = Number(value);
    if (Number.isFinite(numeric) && POSITION_CODE_TO_TYPE[numeric]) return POSITION_CODE_TO_TYPE[numeric]!;
  }
  return 'after_character_definition';
}

function normalizeRole(value: unknown): WorldbookRole {
  if (typeof value === 'string' && (value === 'system' || value === 'user' || value === 'assistant')) {
    return value;
  }
  if (typeof value === 'number' && ROLE_CODE_TO_NAME[value]) return ROLE_CODE_TO_NAME[value]!;
  return 'system';
}

function numberOr(value: unknown, fallback: number): number {
  const numeric = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  return Number.isFinite(numeric) ? numeric : fallback;
}

/**
 * 归一化一条世界书条目。同时兼容：
 * - 原生 SillyTavern 原始条目（comment / disable / constant / position 数字 / role 数字）；
 * - TavernHelper 风格的条目（name / enabled / strategy.type / position 对象）；
 * - 缺字段 / 坏数据的兜底（不抛错）。
 */
export function normalizeWorldbookEntry(input: unknown, fallbackUid = 0): WorldbookEntry {
  const raw = asRecord(input) ?? {};
  const rawUid = Number(raw.uid);
  const uid = Number.isFinite(rawUid) ? rawUid : fallbackUid;

  const nestedPosition = asRecord(raw.position);
  const nestedStrategy = asRecord(raw.strategy);

  const name =
    typeof raw.comment === 'string'
      ? raw.comment
      : typeof raw.name === 'string'
        ? raw.name
        : '';
  const content = typeof raw.content === 'string' ? raw.content : '';
  const enabled = raw.disable === true ? false : raw.enabled === false ? false : true;

  let strategyType: WorldbookStrategyType = 'selective';
  const strategyName = nestedStrategy?.type;
  if (strategyName === 'constant' || strategyName === 'selective') {
    strategyType = strategyName;
  } else if (raw.constant === true) {
    strategyType = 'constant';
  } else if (raw.constant === false || raw.selective === true) {
    strategyType = 'selective';
  }

  const rawKeys = nestedStrategy?.keys ?? raw.key ?? raw.keys;
  const keys = Array.isArray(rawKeys) ? rawKeys.filter((key): key is string => typeof key === 'string') : [];

  let positionType: WorldbookPositionType = 'after_character_definition';
  if (nestedPosition && nestedPosition.type !== undefined) {
    positionType = normalizePositionType(nestedPosition.type);
  } else if (raw.position !== undefined) {
    positionType = normalizePositionType(raw.position);
  }

  const roleSource = nestedPosition?.role !== undefined ? nestedPosition.role : raw.role;
  const role = normalizeRole(roleSource);

  const depth = numberOr(nestedPosition?.depth !== undefined ? nestedPosition.depth : raw.depth, 0);
  const order = numberOr(nestedPosition?.order !== undefined ? nestedPosition.order : raw.order, 100);

  return {
    uid,
    name,
    content,
    enabled,
    strategyType,
    keys,
    positionType,
    role,
    depth,
    order,
    raw: { ...raw },
  };
}

/**
 * 新建原生条目时补齐的默认字段（与真实 SillyTavern 1.18 世界书条目的字段集对齐，
 * 避免旧版/原生提示词注入读到 undefined 字段）。已有条目以 raw 中的原值为准。
 */
function defaultRawEntryFields(): AnyRecord {
  return {
    selectiveLogic: 0,
    keysecondary: [],
    scanDepth: null,
    vectorized: false,
    useProbability: true,
    probability: 100,
    excludeRecursion: false,
    preventRecursion: false,
    delayUntilRecursion: false,
    sticky: null,
    cooldown: null,
    delay: null,
    addMemo: true,
    matchPersonaDescription: false,
    matchCharacterDescription: false,
    matchCharacterPersonality: false,
    matchCharacterDepthPrompt: false,
    matchScenario: false,
    matchCreatorNotes: false,
    group: '',
    groupOverride: false,
    groupWeight: 100,
    caseSensitive: null,
    matchWholeWords: null,
    useGroupScoring: null,
    automationId: '',
    ignoreBudget: false,
    outletName: '',
    triggers: [],
    characterFilter: { isExclude: false, names: [], tags: [] },
  };
}

/** 归一化条目 -> 原生 SillyTavern 条目（保留 raw 里的未知字段）。 */
export function toRawWorldbookEntry(entry: WorldbookEntry): AnyRecord {
  const raw = asRecord(entry.raw) ?? {};
  const uid = Number.isFinite(entry.uid) ? entry.uid : 0;
  return {
    ...defaultRawEntryFields(),
    ...raw,
    uid,
    comment: entry.name,
    content: entry.content,
    disable: !entry.enabled,
    constant: entry.strategyType === 'constant',
    selective: entry.strategyType === 'selective',
    key: Array.isArray(entry.keys) ? [...entry.keys] : [],
    position: POSITION_TYPE_TO_CODE[entry.positionType] ?? 1,
    role: ROLE_NAME_TO_CODE[entry.role] ?? 0,
    depth: numberOr(entry.depth, 0),
    order: numberOr(entry.order, 100),
  };
}

function entriesFromRaw(raw: AnyRecord | null): WorldbookEntry[] {
  return collectRawEntries(raw).map(({ key, value }, index) => {
    const keyNumber = Number(key);
    return normalizeWorldbookEntry(value, Number.isFinite(keyNumber) ? keyNumber : index);
  });
}

/** 读取整本世界书并归一化条目。 */
export async function readWorldbook(name: string): Promise<WorldbookReadResult> {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return { ok: false, name: '', entries: [], error: '还没有选择世界书。' };
  const { raw, error } = await loadRawWorldbook(trimmed);
  if (!raw) return { ok: false, name: trimmed, entries: [], error };
  return { ok: true, name: trimmed, entries: entriesFromRaw(raw) };
}

function mergeDraftWithBase(draft: WorldbookEntryDraft, base: WorldbookEntry | null, uid: number): WorldbookEntry {
  const fallback = base ?? normalizeWorldbookEntry({}, uid);
  return {
    uid,
    name: draft.name !== undefined ? draft.name : fallback.name,
    content: draft.content !== undefined ? draft.content : fallback.content,
    enabled: draft.enabled !== undefined ? draft.enabled : fallback.enabled,
    strategyType: draft.strategyType !== undefined ? draft.strategyType : fallback.strategyType,
    keys: draft.keys !== undefined ? draft.keys.filter(key => typeof key === 'string') : fallback.keys,
    positionType: draft.positionType !== undefined ? draft.positionType : fallback.positionType,
    role: draft.role !== undefined ? draft.role : fallback.role,
    depth: draft.depth !== undefined ? numberOr(draft.depth, fallback.depth) : fallback.depth,
    order: draft.order !== undefined ? numberOr(draft.order, fallback.order) : fallback.order,
    raw: fallback.raw,
  };
}

async function writeRawWorldbook(name: string, raw: AnyRecord): Promise<{ ok: boolean; error?: string }> {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return { ok: false, error: '还没有选择世界书，无法保存。' };
  const context = getNativeContext();
  if (!context || typeof context.saveWorldInfo !== 'function') {
    return {
      ok: false,
      error: '无法连接酒馆世界书接口（SillyTavern.getContext().saveWorldInfo 不可用），尚未保存。',
    };
  }
  try {
    await context.saveWorldInfo(trimmed, raw, true);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `保存世界书「${trimmed}」失败：${errorText(error)}` };
  }
}

/**
 * 写入/更新若干条目（一次读取 + 一次 `saveWorldInfo(name, data, true)`）。
 * - draft.uid 命中已有条目则合并更新；uid 缺省或负数则新建（自动分配未用 uid）；
 * - 传入 `options.removeUids` 可同时移除条目；
 * - 未在 drafts 中出现的已有条目原样保留，未知字段原样保留。
 */
export async function saveWorldbookEntries(
  name: string,
  drafts: WorldbookEntryDraft[],
  options: WorldbookSaveOptions = {},
): Promise<WorldbookSaveResult> {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return { ok: false, error: '还没有选择世界书，无法保存。' };

  const context = getNativeContext();
  if (!context || typeof context.saveWorldInfo !== 'function') {
    return {
      ok: false,
      error: '无法连接酒馆世界书接口（SillyTavern.getContext().saveWorldInfo 不可用），尚未保存。',
    };
  }

  const { raw, error } = await loadRawWorldbook(trimmed);
  if (!raw) return { ok: false, error: error ?? `没有读取到世界书「${trimmed}」。` };

  const existing = collectRawEntries(raw);
  const existingEntries = entriesFromRaw(raw);

  const nextEntries: AnyRecord = {};
  let maxUid = -1;
  let maxDisplayIndex = -1;
  for (const { key, value } of existing) {
    const rawUid = Number(value.uid);
    const numericKey = Number(key);
    const uid = Number.isFinite(rawUid) ? rawUid : Number.isFinite(numericKey) ? numericKey : 0;
    nextEntries[String(uid)] = value;
    if (uid > maxUid) maxUid = uid;
    const displayIndex = Number(value.displayIndex);
    if (Number.isFinite(displayIndex) && displayIndex > maxDisplayIndex) maxDisplayIndex = displayIndex;
  }

  const removeSet = new Set((options.removeUids ?? []).map(value => String(value)));
  let removedCount = 0;
  for (const key of Object.keys(nextEntries)) {
    const entryUid = nextEntries[key]?.uid;
    if (removeSet.has(key) || removeSet.has(String(entryUid))) {
      delete nextEntries[key];
      removedCount += 1;
    }
  }

  for (const draft of drafts) {
    const draftUid = typeof draft.uid === 'number' && Number.isFinite(draft.uid) ? draft.uid : -1;
    let uid: number;
    let base: WorldbookEntry | null = null;
    let isNew = false;

    if (draftUid >= 0 && nextEntries[String(draftUid)]) {
      uid = draftUid;
      base = existingEntries.find(entry => entry.uid === uid) ?? normalizeWorldbookEntry(nextEntries[String(uid)], uid);
    } else if (draftUid >= 0) {
      // 调用方明确给了 uid 但当前书里没有（例如刚被别处删掉）：按该 uid 重建。
      uid = draftUid;
      isNew = true;
    } else {
      maxUid += 1;
      uid = maxUid;
      isNew = true;
    }

    const merged = mergeDraftWithBase({ ...draft, uid }, base, uid);
    const rawEntry = toRawWorldbookEntry(merged);
    if (isNew) {
      // 原生酒馆世界书编辑器按 displayIndex 排序条目；新建条目给它一个递增的显示序号。
      maxDisplayIndex += 1;
      rawEntry.displayIndex = maxDisplayIndex;
    }
    nextEntries[String(uid)] = rawEntry;
    if (uid > maxUid) maxUid = uid;
  }

  const nextRaw: AnyRecord = { ...raw, entries: nextEntries };
  const written = await writeRawWorldbook(trimmed, nextRaw);
  if (!written.ok) return { ok: false, error: written.error };

  return {
    ok: true,
    entries: entriesFromRaw(nextRaw),
    removedCount,
  };
}

/** 保存单条（更新或新建），保留其他条目与未知字段。 */
export async function saveWorldbookEntry(name: string, entry: WorldbookEntry | WorldbookEntryDraft): Promise<WorldbookSaveResult> {
  const draft: WorldbookEntryDraft = {
    uid: entry.uid,
    name: entry.name,
    content: entry.content,
    enabled: entry.enabled,
    strategyType: entry.strategyType,
    keys: entry.keys ? [...entry.keys] : undefined,
    positionType: entry.positionType,
    role: entry.role,
    depth: entry.depth,
    order: entry.order,
  };
  return saveWorldbookEntries(name, [draft]);
}

/** 保存页面上的完整条目列表（逐条 upsert；不会删除列表外的既有条目）。 */
export async function saveWorldbook(name: string, entries: WorldbookEntry[]): Promise<WorldbookSaveResult> {
  const drafts: WorldbookEntryDraft[] = (Array.isArray(entries) ? entries : []).map(entry => ({
    uid: entry.uid,
    name: entry.name,
    content: entry.content,
    enabled: entry.enabled,
    strategyType: entry.strategyType,
    keys: [...entry.keys],
    positionType: entry.positionType,
    role: entry.role,
    depth: entry.depth,
    order: entry.order,
  }));
  return saveWorldbookEntries(name, drafts);
}

/** 按 uid 删除条目（一次读取 + 一次保存）。 */
export async function deleteWorldbookEntries(
  name: string,
  uids: Array<number | string>,
): Promise<WorldbookSaveResult> {
  const result = await saveWorldbookEntries(name, [], { removeUids: uids });
  return { ...result, removedCount: result.removedCount ?? 0 };
}

/** 找条目：按精确标题。 */
export function findEntryByName(entries: WorldbookEntry[], name: string): WorldbookEntry | null {
  const list = Array.isArray(entries) ? entries : [];
  return list.find(entry => entry.name === name) ?? null;
}

/** 找条目：按标题前缀。 */
export function findEntryByPrefix(entries: WorldbookEntry[], prefix: string): WorldbookEntry | null {
  const list = Array.isArray(entries) ? entries : [];
  return list.find(entry => entry.name.startsWith(prefix)) ?? null;
}

// ---------------------------------------------------------------------------
// 插入世界书提示词 / 自动回复：旧条目名约定
// ---------------------------------------------------------------------------

export const PHONE_INSERT_NOTE_NAME = '[phone_insert_note]文中插入手机内容提示';
export const DEFAULT_PHONE_INSERT_MAIN_NAME = '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式';
/** 旧版正文插入格式条目：`[phone_insert:任意键]文中插入手机内容格式` 或 `[phone_insert]...`。 */
export const PHONE_INSERT_MAIN_PATTERN = /^\[phone_insert(?::[^\]]+)?\]文中插入手机内容格式$/;

export function isPhoneInsertMainEntryName(name: unknown): boolean {
  return PHONE_INSERT_MAIN_PATTERN.test(String(name ?? ''));
}

/** 在当前世界书条目里找两条“插入世界书提示词”条目（正文格式 + 附加约束）。 */
export function findPromptInsertEntries(entries: WorldbookEntry[]): {
  main: WorldbookEntry | null;
  note: WorldbookEntry | null;
} {
  const list = Array.isArray(entries) ? entries : [];
  return {
    main: list.find(entry => isPhoneInsertMainEntryName(entry.name)) ?? null,
    note: list.find(entry => entry.name === PHONE_INSERT_NOTE_NAME) ?? null,
  };
}

// ---------------------------------------------------------------------------
// 条目标题标签：<前置> / <后置> / <人物|名,名> / <页面|名>
// ---------------------------------------------------------------------------

export type EntryTagType = 'before' | 'after' | 'character' | 'page';

export interface ParsedEntryTag {
  type: EntryTagType;
  /** 原始标签文本，如 `<前置>`、`<人物|甲,乙>`。 */
  raw: string;
  startIndex: number;
  endIndex: number;
  characterNames: string[];
  pageName: string;
  variablePath: string;
  range: string;
}

export interface EntryTagDraft {
  type: EntryTagType | 'none' | 'remove';
  /** 人物名（多个用逗号/顿号分隔）。 */
  characterNames?: string;
  pageName?: string;
  variablePath?: string;
  range?: string;
}

const ENTRY_TAG_PATTERN = /<(前置|后置|人物|页面)(?:\|([^>]*))?>/;

function splitCharacterNames(value: string): string[] {
  return String(value ?? '')
    .split(/[,，、]/)
    .map(name => name.trim())
    .filter(Boolean);
}

/** 解析标题中的第一个旧版标签；没有返回 null。容错任意位置、含变量/范围。 */
export function parseEntryTag(name: string): ParsedEntryTag | null {
  const text = String(name ?? '');
  const matched = ENTRY_TAG_PATTERN.exec(text);
  if (!matched) return null;
  const label = matched[1];
  const payload = matched[2] ?? '';
  const parts = payload.split('|');
  const type: EntryTagType =
    label === '前置' ? 'before' : label === '后置' ? 'after' : label === '人物' ? 'character' : 'page';

  let characterNames: string[] = [];
  let pageName = '';
  let variablePath = '';
  let range = '';

  if (type === 'before' || type === 'after') {
    variablePath = String(parts[0] ?? '').trim();
    range = parts.length >= 2 ? parts.slice(1).join('|').trim() : '';
  } else if (type === 'character') {
    characterNames = splitCharacterNames(parts[0] ?? '');
    variablePath = String(parts[1] ?? '').trim();
    range = parts.length >= 3 ? parts.slice(2).join('|').trim() : '';
  } else {
    pageName = String(parts[0] ?? '').trim();
    variablePath = String(parts[1] ?? '').trim();
    range = parts.length >= 3 ? parts.slice(2).join('|').trim() : '';
  }

  const startIndex = matched.index;
  return {
    type,
    raw: matched[0],
    startIndex,
    endIndex: startIndex + matched[0].length - 1,
    characterNames,
    pageName,
    variablePath,
    range,
  };
}

/** 去掉标题里的旧版标签（保留其余文字）。 */
export function stripEntryTag(name: string): string {
  const text = String(name ?? '');
  const parsed = parseEntryTag(text);
  if (!parsed) return text;
  return `${text.slice(0, parsed.startIndex)}${text.slice(parsed.endIndex + 1)}`.trim();
}

/** 根据标签草稿生成标签文本；无有效内容时返回空字符串。 */
export function buildEntryTag(tag: EntryTagDraft): string {
  const variablePath = String(tag.variablePath ?? '').trim();
  const range = String(tag.range ?? '').trim();
  const tail: string[] = [];
  if (variablePath) {
    tail.push(variablePath);
    if (range) tail.push(range);
  }

  if (tag.type === 'none' || tag.type === 'remove') return '';
  if (tag.type === 'before' || tag.type === 'after') {
    return `<${[tag.type === 'before' ? '前置' : '后置', ...tail].join('|')}>`;
  }
  if (tag.type === 'character') {
    const names = splitCharacterNames(tag.characterNames ?? '');
    if (names.length === 0) return '';
    return `<${['人物', names.join(','), ...tail].join('|')}>`;
  }
  const pageName = String(tag.pageName ?? '').trim();
  if (!pageName) return '';
  return `<${['页面', pageName, ...tail].join('|')}>`;
}

/**
 * 把标签写到标题上（先清掉旧标签，再把新标签放在最前面）。
 * `tag.type` 为 none/remove，或标签内容无效时，只清除旧标签。
 */
export function applyEntryTag(name: string, tag: EntryTagDraft): string {
  const base = stripEntryTag(name);
  const built = buildEntryTag(tag);
  if (!built) return base;
  return `${built}${base}`;
}

/** 当前角色专用提示词可分布在主书和附加书中。 */
export async function replyBookNames(): Promise<string[]> {
  const names = new Set([await getCurrentPrimaryWorldbook()]);
  try {
    const helper = getTavernHelper();
    const books = await helper?.getCharLorebooks?.({ type: 'current' });
    for (const name of books?.additional ?? []) if (typeof name === 'string') names.add(name);
  } catch { /* 没有助手时仍可使用酒馆原生扫描和主书。 */ }
  return [...names].filter(Boolean);
}
