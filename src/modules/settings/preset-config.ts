/**
 * 小手机 2 · 预设配置 / 自动填充管理模型（纯数据，不依赖 Vue / DOM）
 *
 * 沿用旧版 localStorage 键，保证旧数据可读、新编辑可存：
 * - `phone_presets`：提示词预设 `{ presets: [{id,name,blocks,createdAt,updatedAt}], activePresetId }`
 * - `phone_autofill_presets`：自动填充预设 `{ presets: [{id,name,formatGuide,historyConfig,...}], activePresetId }`
 * - `phone_other_settings`：当前生效的自动填充设置 `{ formatGuide, formatGuideDrawing?, historyConfig, updatedAt }`
 *
 * 内置默认项（`builtin_default` / `builtin_autofill_default`）不落盘、不可改名/删除/覆盖。
 * 旧默认文本体积很大，这里只给空白/中性默认；旧数据存在时原样读出，不破坏。
 */

export const PRESET_STORAGE_KEY = 'phone_presets';
export const AUTOFILL_PRESET_STORAGE_KEY = 'phone_autofill_presets';
export const OTHER_SETTINGS_STORAGE_KEY = 'phone_other_settings';

export const BUILTIN_PRESET_ID = 'builtin_default';
export const BUILTIN_AUTOFILL_PRESET_ID = 'builtin_autofill_default';

export type PromptBlockRole = 'system' | 'user' | 'assistant';

export interface PromptBlockDef {
  id: string;
  name: string;
  role: PromptBlockRole;
  placeholder: string;
}

export interface PromptBlock {
  id: string;
  name: string;
  role: PromptBlockRole;
  content: string;
  placeholder: string;
  fixed?: boolean;
}

export interface PromptPreset {
  id: string;
  name: string;
  blocks: PromptBlock[];
  createdAt: number;
  updatedAt: number;
  /** 仅内置项为 true（不写入 localStorage）。 */
  builtin?: boolean;
}

export interface PresetLoadResult {
  presets: PromptPreset[];
  activePresetId: string;
  error?: string;
}

export interface PresetSaveResult {
  ok: boolean;
  error?: string;
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** 旧版固定 8 个提示词块（顺序与旧版一致）。 */
export const PROMPT_BLOCK_DEFS: readonly PromptBlockDef[] = [
  { id: 'char-description', name: '角色描述', role: 'system', placeholder: '此处将自动填充酒馆角色卡描述' },
  { id: 'persona-description', name: '用户设定', role: 'system', placeholder: '此处将自动填充酒馆用户设定描述' },
  { id: 'worldbook-before', name: '前置世界书', role: 'system', placeholder: '此处将自动填充前置世界书内容' },
  { id: 'history', name: '对话历史', role: 'system', placeholder: '此处将自动填充对话历史' },
  { id: 'worldbook-after', name: '后置世界书', role: 'system', placeholder: '此处将自动填充后置世界书内容' },
  { id: 'character', name: '角色指导', role: 'system', placeholder: '此处将自动填充角色指导内容' },
  { id: 'format', name: '格式指导', role: 'system', placeholder: '此处将自动填充格式指导内容' },
  { id: 'input', name: '用户输入', role: 'user', placeholder: '此处将自动填充用户输入' },
];

export const PROMPT_BLOCK_ROLES: ReadonlyArray<{ value: PromptBlockRole; label: string }> = [
  { value: 'system', label: '系统 system' },
  { value: 'user', label: '用户 user' },
  { value: 'assistant', label: '助手 assistant' },
];

// ---------------------------------------------------------------------------
// 通用小工具
// ---------------------------------------------------------------------------

type AnyRecord = Record<string, any>;

function asRecord(value: unknown): AnyRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : null;
}

function cloneJson<T>(value: T): T {
  if (Array.isArray(value)) return value.map(item => cloneJson(item)) as unknown as T;
  if (value && typeof value === 'object') {
    const out: AnyRecord = {};
    for (const [key, item] of Object.entries(value as AnyRecord)) out[key] = cloneJson(item);
    return out as T;
  }
  return value;
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function readJson(storage: StorageLike | null, key: string): unknown {
  if (!storage) return null;
  try {
    const text = storage.getItem(key);
    if (typeof text !== 'string' || text.trim() === '') return null;
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function writeText(storage: StorageLike | null, key: string, value: unknown): PresetSaveResult {
  if (!storage) return { ok: false, error: '浏览器存储不可用，本次修改只在当前页面生效。' };
  try {
    storage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: `写入本机存储失败：${error instanceof Error ? error.message : String(error)}` };
  }
}

function unixNow(): number {
  return Date.now();
}

function isBuiltinPresetId(id: unknown): boolean {
  return String(id) === BUILTIN_PRESET_ID;
}

function isBuiltinAutofillId(id: unknown): boolean {
  return String(id) === BUILTIN_AUTOFILL_PRESET_ID;
}

// ---------------------------------------------------------------------------
// 提示词块
// ---------------------------------------------------------------------------

const PROMPT_BLOCK_DEF_MAP: ReadonlyMap<string, PromptBlockDef> = new Map(PROMPT_BLOCK_DEFS.map(def => [def.id, def]));

export function createDefaultBlocks(): PromptBlock[] {
  return PROMPT_BLOCK_DEFS.map(def => ({
    id: def.id,
    name: def.name,
    role: def.role,
    content: '',
    placeholder: def.placeholder,
    fixed: true,
  }));
}

/** 内置默认预设（8 个空内容块；不落盘、不可改名/删除/覆盖）。 */
export function defaultPreset(): PromptPreset {
  return {
    id: BUILTIN_PRESET_ID,
    name: '默认预设',
    blocks: createDefaultBlocks(),
    createdAt: 0,
    updatedAt: 0,
    builtin: true,
  };
}

function normalizeRole(value: unknown, fallback: PromptBlockRole): PromptBlockRole {
  return value === 'system' || value === 'user' || value === 'assistant' ? value : fallback;
}

/**
 * 归一化提示词块列表：
 * - 8 个固定块一定存在（缺失补空块，放末尾，不改变已有顺序）；
 * - 旧版自定义块（如 `custom_*`）保留在末尾，不丢数据；
 * - 坏数据回落到默认 8 块。
 */
export function normalizePromptBlocks(input: unknown): PromptBlock[] {
  const source = Array.isArray(input) ? input : [];
  const blocks: PromptBlock[] = [];
  const seen = new Set<string>();

  source.forEach((item, index) => {
    const raw = asRecord(item);
    if (!raw) return;
    const rawId = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `custom_${index}`;
    if (seen.has(rawId)) return;
    seen.add(rawId);
    const def = PROMPT_BLOCK_DEF_MAP.get(rawId);
    blocks.push({
      id: rawId,
      name:
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name
          : def?.name ?? `提示词块 ${index + 1}`,
      role: normalizeRole(raw.role, def?.role ?? 'system'),
      content: typeof raw.content === 'string' ? raw.content : '',
      placeholder: typeof raw.placeholder === 'string' ? raw.placeholder : def?.placeholder ?? '输入提示词内容…',
      fixed: !!def,
    });
  });

  for (const def of PROMPT_BLOCK_DEFS) {
    if (seen.has(def.id)) continue;
    seen.add(def.id);
    blocks.push({
      id: def.id,
      name: def.name,
      role: def.role,
      content: '',
      placeholder: def.placeholder,
      fixed: true,
    });
  }

  return blocks.length > 0 ? blocks : createDefaultBlocks();
}

function normalizePromptPreset(input: unknown, index: number): PromptPreset | null {
  const raw = asRecord(input);
  if (!raw) return null;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `preset_${index}`;
  if (isBuiltinPresetId(id)) return null;
  const now = unixNow();
  const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : createdAt;
  return {
    id,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : `未命名预设 ${index + 1}`,
    blocks: normalizePromptBlocks(raw.blocks),
    createdAt,
    updatedAt,
  };
}

function normalizeStoredPresets(raw: unknown): PromptPreset[] {
  const list = Array.isArray(raw) ? raw : [];
  const out: PromptPreset[] = [];
  const seen = new Set<string>();
  list.forEach((item, index) => {
    const preset = normalizePromptPreset(item, index);
    if (!preset || seen.has(preset.id)) return;
    seen.add(preset.id);
    out.push(preset);
  });
  return out;
}

// ---------------------------------------------------------------------------
// 预设配置（phone_presets）
// ---------------------------------------------------------------------------

/** 读取 `phone_presets`；内置默认预设总是排在第一位；坏数据不崩。 */
export function loadPresets(storage?: StorageLike | null): PresetLoadResult {
  const store = resolveStorage(storage);
  const raw = readJson(store, PRESET_STORAGE_KEY);
  const record = asRecord(raw);
  const custom = normalizeStoredPresets(record?.presets);
  const presets = [defaultPreset(), ...custom];
  const storedActive = typeof record?.activePresetId === 'string' ? record.activePresetId : '';
  const activePresetId = presets.some(preset => preset.id === storedActive) ? storedActive : BUILTIN_PRESET_ID;
  return { presets, activePresetId };
}

/**
 * 保存 `phone_presets`（只写非内置预设 + activePresetId）。
 * 接受 `(presets, activePresetId)` 或 `({presets, activePresetId})`。
 */
export function savePresets(
  presets: PromptPreset[] | { presets?: PromptPreset[]; activePresetId?: string | null },
  activePresetId?: string | null,
  storage?: StorageLike | null,
): PresetSaveResult {
  const store = resolveStorage(storage);
  const list = Array.isArray(presets) ? presets : Array.isArray(presets?.presets) ? presets.presets : [];
  const active = Array.isArray(presets) ? activePresetId : presets?.activePresetId ?? null;
  const cleaned = list
    .filter(preset => preset && typeof preset === 'object' && typeof preset.id === 'string' && preset.id.trim())
    .filter(preset => !isBuiltinPresetId(preset.id))
    .map(preset => ({
      id: preset.id,
      name: preset.name,
      blocks: normalizePromptBlocks(preset.blocks),
      createdAt: typeof preset.createdAt === 'number' ? preset.createdAt : unixNow(),
      updatedAt: typeof preset.updatedAt === 'number' ? preset.updatedAt : unixNow(),
    }));
  const activeId = typeof active === 'string' && active.trim() ? active : BUILTIN_PRESET_ID;
  return writeText(store, PRESET_STORAGE_KEY, { presets: cleaned, activePresetId: activeId });
}

/** 旧版导出格式：`{ name, blocks, exportedAt, version }`。 */
export function buildPresetExport(preset: Pick<PromptPreset, 'name' | 'blocks'>): {
  name: string;
  blocks: PromptBlock[];
  exportedAt: number;
  version: string;
} {
  return {
    name: String(preset.name ?? ''),
    blocks: cloneJson(preset.blocks ?? []),
    exportedAt: unixNow(),
    version: 'preset-only-1.0',
  };
}

export interface ImportedPresetResult {
  ok: boolean;
  preset?: PromptPreset;
  error?: string;
}

/**
 * 解析导入的预设 JSON（支持旧版导出 `{name, blocks, ...}`，也支持 `{preset:{...}}` / `{data:{...}}`）。
 * 返回一个新 id 的预设草稿；不写存储。
 */
export function parseImportedPreset(text: string, now = unixNow()): ImportedPresetResult {
  const source = String(text ?? '').trim();
  if (!source) return { ok: false, error: '请先粘贴要导入的预设 JSON。' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    return { ok: false, error: '导入失败：不是合法的 JSON。' };
  }
  const root = asRecord(parsed);
  if (!root) return { ok: false, error: '导入失败：JSON 顶层必须是对象。' };
  const payload = asRecord(root.preset) ?? asRecord(root.data) ?? root;
  if (!Array.isArray(payload.blocks)) {
    return { ok: false, error: '导入失败：缺少 blocks 提示词块数组。' };
  }
  const name =
    (typeof root.name === 'string' && root.name.trim()) ||
    (typeof payload.name === 'string' && payload.name.trim()) ||
    '导入的预设';
  return {
    ok: true,
    preset: {
      id: `preset_import_${now}`,
      name,
      blocks: normalizePromptBlocks(payload.blocks),
      createdAt: now,
      updatedAt: now,
    },
  };
}

// ---------------------------------------------------------------------------
// 自动填充：格式指导 20 项
// ---------------------------------------------------------------------------

export const FORMAT_GUIDE_KEYS = [
  'data',
  'plotCharacters',
  'privateChat',
  'groupChat',
  'voiceCall',
  'dynamic',
  'dynamicHome',
  'dynamicReply',
  'browser',
  'forum',
  'forumPost',
  'forumComment',
  'liveList',
  'live',
  'map',
  'email',
  'diary',
  'calendar',
  'listenTogether',
  'camera',
] as const;

export type FormatGuideKey = (typeof FORMAT_GUIDE_KEYS)[number];

export interface FormatGuideField {
  key: FormatGuideKey;
  label: string;
  desc: string;
}

export const FORMAT_GUIDE_FIELDS: readonly FormatGuideField[] = [
  { key: 'data', label: '数据', desc: '描述 phone_data 的输出格式规范（将用于 AI 生成/更新用户与角色数据）' },
  { key: 'plotCharacters', label: '人物生成', desc: '描述“剧情人物生成”的输出格式规范（建议使用 <plot_characters> 标签，只输出结构化 YAML）' },
  { key: 'privateChat', label: '私聊', desc: '描述私聊界面的输出格式规范' },
  { key: 'groupChat', label: '群聊', desc: '描述群聊界面的输出格式规范' },
  { key: 'voiceCall', label: '通话', desc: '描述通话界面的输出格式规范' },
  { key: 'dynamic', label: '动态', desc: '描述动态界面的输出格式规范' },
  { key: 'dynamicHome', label: '动态主页', desc: '描述动态主页界面的输出格式规范' },
  { key: 'dynamicReply', label: '动态回复', desc: '描述“动态回复（仅生成后续评论）”的输出格式规范（建议使用 <dynamic_reply> 标签，仅输出新增评论列表）' },
  { key: 'browser', label: '浏览器', desc: '描述浏览器界面的输出格式规范' },
  { key: 'forum', label: '论坛', desc: '描述论坛列表界面的输出格式规范' },
  { key: 'forumPost', label: '论坛帖子', desc: '描述论坛帖子界面的输出格式规范' },
  { key: 'forumComment', label: '论坛评论', desc: '描述“论坛评论（仅生成后续评论）”的输出格式规范（建议使用 <forum_comment> 标签，仅输出新增评论列表）' },
  { key: 'liveList', label: '直播列表', desc: '描述直播列表界面的输出格式规范' },
  { key: 'live', label: '直播', desc: '描述直播界面的输出格式规范' },
  { key: 'map', label: '地图', desc: '描述地图界面的输出格式规范' },
  { key: 'email', label: '邮件', desc: '描述邮件界面的输出格式规范' },
  { key: 'diary', label: '日记', desc: '描述日记界面的输出格式规范，包含日期、天气、内容、收集品等字段' },
  { key: 'calendar', label: '日历', desc: '描述日历界面的输出格式规范' },
  { key: 'listenTogether', label: '一起听', desc: '描述一起听界面的输出格式规范' },
  { key: 'camera', label: '相机', desc: '描述相机界面的输出格式规范，包含日期、时间、配图描述、绘图提示词等字段' },
];

export type FormatGuide = { [K in FormatGuideKey]: string } & Record<string, string>;

export function createDefaultFormatGuide(): FormatGuide {
  const guide = {} as AnyRecord;
  for (const key of FORMAT_GUIDE_KEYS) guide[key] = '';
  return guide as FormatGuide;
}

/** 合并默认 20 项与已存值（保留旧值里的额外字符串键，不丢数据）。 */
export function normalizeFormatGuide(input: unknown): FormatGuide {
  const guide = createDefaultFormatGuide() as AnyRecord;
  const raw = asRecord(input);
  if (raw) {
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === 'string') guide[key] = value;
    }
  }
  return guide as FormatGuide;
}

// ---------------------------------------------------------------------------
// 自动填充：历史配置
// ---------------------------------------------------------------------------

export interface HistoryConfig {
  maxMessages: number;
  includeSystem: boolean;
  includeUser: boolean;
  /** 旧版标签过滤规则；本页不做编辑，但原样保留。 */
  tagFilters: unknown[];
  [key: string]: unknown;
}

export function createDefaultHistoryConfig(): HistoryConfig {
  return { maxMessages: 100, includeSystem: false, includeUser: true, tagFilters: [] };
}

export function normalizeHistoryConfig(input: unknown): HistoryConfig {
  const raw = asRecord(input);
  const defaults = createDefaultHistoryConfig();
  if (!raw) return defaults;
  const numericMax = typeof raw.maxMessages === 'number' ? raw.maxMessages : Number(raw.maxMessages);
  const maxMessages = Number.isFinite(numericMax) && numericMax >= 0 ? Math.floor(numericMax) : defaults.maxMessages;
  return {
    ...raw,
    maxMessages,
    includeSystem: typeof raw.includeSystem === 'boolean' ? raw.includeSystem : defaults.includeSystem,
    includeUser: typeof raw.includeUser === 'boolean' ? raw.includeUser : defaults.includeUser,
    tagFilters: Array.isArray(raw.tagFilters) ? cloneJson(raw.tagFilters) : [],
  } as HistoryConfig;
}

// ---------------------------------------------------------------------------
// 自动填充预设（phone_autofill_presets）
// ---------------------------------------------------------------------------

export interface AutoFillPreset {
  id: string;
  name: string;
  formatGuide: FormatGuide;
  formatGuideDrawing?: unknown;
  historyConfig: HistoryConfig;
  createdAt: number;
  updatedAt: number;
  builtin?: boolean;
}

export interface AutoFillPresetLoadResult {
  presets: AutoFillPreset[];
  activePresetId: string;
}

/** 内置默认自动填充（空格式指导 + 默认历史配置；不落盘、不可改名/删除/覆盖）。 */
export function defaultAutoFillPreset(): AutoFillPreset {
  return {
    id: BUILTIN_AUTOFILL_PRESET_ID,
    name: '默认自动填充',
    formatGuide: createDefaultFormatGuide(),
    historyConfig: createDefaultHistoryConfig(),
    createdAt: 0,
    updatedAt: 0,
    builtin: true,
  };
}

function normalizeAutoFillPreset(input: unknown, index: number): AutoFillPreset | null {
  const raw = asRecord(input);
  if (!raw) return null;
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `autofill_${index}`;
  if (isBuiltinAutofillId(id)) return null;
  const now = unixNow();
  const createdAt = typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt) ? raw.createdAt : now;
  const updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : createdAt;
  return {
    id,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name : `未命名自动填充 ${index + 1}`,
    formatGuide: normalizeFormatGuide(raw.formatGuide),
    formatGuideDrawing: raw.formatGuideDrawing && typeof raw.formatGuideDrawing === 'object' ? cloneJson(raw.formatGuideDrawing) : undefined,
    historyConfig: normalizeHistoryConfig(raw.historyConfig),
    createdAt,
    updatedAt,
  };
}

function normalizeStoredAutoFillPresets(raw: unknown): AutoFillPreset[] {
  const list = Array.isArray(raw) ? raw : [];
  const out: AutoFillPreset[] = [];
  const seen = new Set<string>();
  list.forEach((item, index) => {
    const preset = normalizeAutoFillPreset(item, index);
    if (!preset || seen.has(preset.id)) return;
    seen.add(preset.id);
    out.push(preset);
  });
  return out;
}

/** 读取 `phone_autofill_presets`；内置默认总是第一位；坏数据不崩。 */
export function loadAutoFillPresets(storage?: StorageLike | null): AutoFillPresetLoadResult {
  const store = resolveStorage(storage);
  const record = asRecord(readJson(store, AUTOFILL_PRESET_STORAGE_KEY));
  const custom = normalizeStoredAutoFillPresets(record?.presets);
  const presets = [defaultAutoFillPreset(), ...custom];
  const storedActive = typeof record?.activePresetId === 'string' ? record.activePresetId : '';
  const activePresetId = presets.some(preset => preset.id === storedActive) ? storedActive : BUILTIN_AUTOFILL_PRESET_ID;
  return { presets, activePresetId };
}

/** 保存 `phone_autofill_presets`（只写非内置预设 + activePresetId）。接受数组或 `{presets, activePresetId}`。 */
export function saveAutoFillPresets(
  presets: AutoFillPreset[] | { presets?: AutoFillPreset[]; activePresetId?: string | null },
  activePresetId?: string | null,
  storage?: StorageLike | null,
): PresetSaveResult {
  const store = resolveStorage(storage);
  const list = Array.isArray(presets) ? presets : Array.isArray(presets?.presets) ? presets.presets : [];
  const active = Array.isArray(presets) ? activePresetId : presets?.activePresetId ?? null;
  const cleaned = list
    .filter(preset => preset && typeof preset === 'object' && typeof preset.id === 'string' && preset.id.trim())
    .filter(preset => !isBuiltinAutofillId(preset.id))
    .map(preset => {
      const out: AnyRecord = {
        id: preset.id,
        name: preset.name,
        formatGuide: normalizeFormatGuide(preset.formatGuide),
        historyConfig: normalizeHistoryConfig(preset.historyConfig),
        createdAt: typeof preset.createdAt === 'number' ? preset.createdAt : unixNow(),
        updatedAt: typeof preset.updatedAt === 'number' ? preset.updatedAt : unixNow(),
      };
      if (preset.formatGuideDrawing && typeof preset.formatGuideDrawing === 'object') {
        out.formatGuideDrawing = cloneJson(preset.formatGuideDrawing);
      }
      return out;
    });
  const activeId = typeof active === 'string' && active.trim() ? active : BUILTIN_AUTOFILL_PRESET_ID;
  return writeText(store, AUTOFILL_PRESET_STORAGE_KEY, { presets: cleaned, activePresetId: activeId });
}

// ---------------------------------------------------------------------------
// 自动填充：当前生效设置（phone_other_settings）
// ---------------------------------------------------------------------------

export interface OtherSettingsLoadResult {
  formatGuide: FormatGuide;
  historyConfig: HistoryConfig;
  formatGuideDrawing?: unknown;
  updatedAt: number;
  /** `phone_other_settings` 原始对象（保存时保留未知字段）。 */
  raw: AnyRecord;
  error?: string;
}

/**
 * 读取 `phone_other_settings`。若该键不存在，按旧版逻辑尝试从 `phone_presets`
 * 的 activePresetId 对应预设中取 formatGuide / historyConfig（旧数据迁移兜底）。
 * 坏数据回落到默认值，并返回 error 文本（调用方可不展示）。
 */
export function loadOtherSettings(storage?: StorageLike | null): OtherSettingsLoadResult {
  const store = resolveStorage(storage);
  let raw = asRecord(readJson(store, OTHER_SETTINGS_STORAGE_KEY));
  let error: string | undefined;
  if (!raw) {
    raw = {};
    // 旧数据兜底：phone_other_settings 还没写过时，用 phone_presets 里当前预设的格式指导。
    const legacy = asRecord(readJson(store, PRESET_STORAGE_KEY));
    if (legacy) {
      const legacyList = Array.isArray(legacy.presets) ? legacy.presets : [];
      const active = legacyList.find((item: unknown) => asRecord(item)?.id === legacy.activePresetId);
      const activeRecord = asRecord(active);
      if (activeRecord) {
        if (asRecord(activeRecord.formatGuide)) raw.formatGuide = activeRecord.formatGuide;
        if (asRecord(activeRecord.historyConfig)) raw.historyConfig = activeRecord.historyConfig;
        if (activeRecord.formatGuideDrawing && typeof activeRecord.formatGuideDrawing === 'object') {
          raw.formatGuideDrawing = activeRecord.formatGuideDrawing;
        }
      }
    }
  }

  return {
    formatGuide: normalizeFormatGuide(raw.formatGuide),
    historyConfig: normalizeHistoryConfig(raw.historyConfig),
    formatGuideDrawing: raw.formatGuideDrawing && typeof raw.formatGuideDrawing === 'object' ? cloneJson(raw.formatGuideDrawing) : undefined,
    updatedAt: typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0,
    raw,
    error,
  };
}

/**
 * 读取某个视图的格式指导（旧版 `AutoFill` 的等价读取；供 `platform/external-ai.ts` 使用）。
 * 没配置 / 未知视图时返回空串；异常时返回空串，不抛错。
 */
export function readAutoFillFormatGuide(view: string, storage?: StorageLike | null): string {
  if (typeof view !== 'string' || view.trim() === '') return '';
  try {
    const guide = loadOtherSettings(storage).formatGuide;
    const value = (guide as Record<string, unknown>)[view];
    return typeof value === 'string' ? value : '';
  } catch {
    return '';
  }
}

/** 保存 `phone_other_settings`（保留 formatGuideDrawing 等未知字段）。 */
export function saveOtherSettings(
  formatGuide: FormatGuide,
  historyConfig: HistoryConfig,
  storage?: StorageLike | null,
): PresetSaveResult {
  const store = resolveStorage(storage);
  const existing = asRecord(readJson(store, OTHER_SETTINGS_STORAGE_KEY)) ?? {};
  const next = {
    ...existing,
    formatGuide: normalizeFormatGuide(formatGuide),
    historyConfig: normalizeHistoryConfig(historyConfig),
    updatedAt: unixNow(),
  };
  return writeText(store, OTHER_SETTINGS_STORAGE_KEY, next);
}

// ---------------------------------------------------------------------------
// 自动填充：组合读写（页面用）
// ---------------------------------------------------------------------------

export interface AutoFillLoadResult extends AutoFillPresetLoadResult {
  formatGuide: FormatGuide;
  historyConfig: HistoryConfig;
  formatGuideDrawing?: unknown;
  updatedAt: number;
}

export interface AutoFillSaveInput {
  presets: AutoFillPreset[];
  activePresetId: string;
  formatGuide: FormatGuide;
  historyConfig: HistoryConfig;
}

/** 一次性读取自动填充预设 + 当前生效设置。 */
export function loadAutoFill(storage?: StorageLike | null): AutoFillLoadResult {
  const presetResult = loadAutoFillPresets(storage);
  const other = loadOtherSettings(storage);
  return {
    ...presetResult,
    formatGuide: other.formatGuide,
    historyConfig: other.historyConfig,
    formatGuideDrawing: other.formatGuideDrawing,
    updatedAt: other.updatedAt,
  };
}

/** 一次性保存自动填充预设 + 当前生效设置（两个旧键一起写）。 */
export function saveAutoFill(input: AutoFillSaveInput, storage?: StorageLike | null): PresetSaveResult {
  const otherResult = saveOtherSettings(input.formatGuide, input.historyConfig, storage);
  if (!otherResult.ok) return otherResult;
  return saveAutoFillPresets(input.presets, input.activePresetId, storage);
}

export { isBuiltinPresetId, isBuiltinAutofillId };
