/**
 * 小手机 2 · 小手机自定义显示正则（1.7.0）
 *
 * 「设置 → 正则管理」里除内置规则开关外，还允许用户添加自己的显示正则。
 * 约束（延续 V1.5 的「插件正则最低优先级、不导入全局」）：
 * - 只在「酒馆自己的展示正则执行完之后」运行（chat-body-render.ts），
 *   结果只用于小手机正文显示；不改楼层原文、不改消息总账、不改世界书；
 * - 不写酒馆 extensionSettings.regex / 角色 regex_scripts，不调用任何酒馆正则保存接口；
 * - 规则存在本浏览器 localStorage（smallphone_custom_display_regex_v1），所有角色共用；
 * - 只影响能解析出「小手机正文块」的消息显示（也可把普通文本改造成手机块）；
 *   普通剧情正文不单独改写。自定义规则把手机块改成普通文字或删光后，
 *   插件按原有逻辑不接管该消息显示（不会对纯剧情正文做全局替换）。
 * - 规则按列表顺序依次执行；禁用或语法错误的规则跳过（错误会在设置页显示）。
 */

export const CUSTOM_REGEX_STORAGE_KEY = 'smallphone_custom_display_regex_v1';
/** 最多保存多少条自定义规则（防止 localStorage 被写满 / 单次渲染规则爆炸）。 */
export const CUSTOM_REGEX_MAX_RULES = 80;
export const CUSTOM_REGEX_MAX_PATTERN_LENGTH = 2000;
export const CUSTOM_REGEX_MAX_REPLACEMENT_LENGTH = 20000;
export const CUSTOM_REGEX_ALLOWED_FLAGS = 'gimsuy';

export interface CustomDisplayRegexRule {
  id: string;
  /** 规则名称（仅界面显示）。 */
  name: string;
  /** RegExp 的 source（不含首尾斜杠）。 */
  pattern: string;
  /** 标志：g i m s u y 的组合（默认 g）。 */
  flags: string;
  /** 替换文本，支持 JS 的 $1 / $& 等占位。 */
  replacement: string;
  /** 关闭后保存但暂不执行。 */
  enabled: boolean;
}

export interface CustomRegexApplyError {
  id: string;
  name: string;
  message: string;
}

export interface CustomRegexApplyResult {
  /** 应用完所有启用规则后的文本。 */
  text: string;
  /** 实际改变了文本的规则条数。 */
  applied: number;
  /** 被跳过的语法错误规则。 */
  errors: CustomRegexApplyError[];
}

let memoryRules: CustomDisplayRegexRule[] | null = null;
let idCounter = 0;

function storageSafe(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 只保留允许的标志并去重（g默认值由 UI 负责；这里不做额外添加）。 */
export function normalizeCustomRegexFlags(flags: unknown): string {
  if (typeof flags !== 'string') return '';
  const out: string[] = [];
  for (const char of flags.trim()) {
    if (CUSTOM_REGEX_ALLOWED_FLAGS.includes(char) && !out.includes(char)) out.push(char);
  }
  return out.join('');
}

/** 生成规则 id（测试/普通浏览器都可用）。 */
export function newCustomRegexId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `custom-${crypto.randomUUID()}`;
    }
  } catch {
    // 忽略，用自增兜底。
  }
  idCounter += 1;
  return `custom-${Date.now()}-${idCounter}`;
}

export function createCustomRegexRule(
  input: Partial<Omit<CustomDisplayRegexRule, 'id'>> & { id?: string } = {},
): CustomDisplayRegexRule {
  return {
    id: typeof input.id === 'string' && input.id !== '' ? input.id : newCustomRegexId(),
    name: typeof input.name === 'string' ? input.name : '新规则',
    pattern: typeof input.pattern === 'string' ? input.pattern : '',
    flags: typeof input.flags === 'string' ? normalizeCustomRegexFlags(input.flags) : 'g',
    replacement: typeof input.replacement === 'string' ? input.replacement : '',
    enabled: input.enabled !== false,
  };
}

/**
 * 校验并用 RegExp 编译一条规则；返回可读错误或 null。
 * 空匹配、超长、非法标志/语法都会返回错误（不会抛）。
 */
export function validateCustomRegexRule(rule: Pick<CustomDisplayRegexRule, 'pattern' | 'flags'>): string | null {
  const pattern = typeof rule.pattern === 'string' ? rule.pattern : '';
  const flags = typeof rule.flags === 'string' ? rule.flags.trim() : '';
  if (pattern === '') return '匹配正则不能为空';
  if (pattern.length > CUSTOM_REGEX_MAX_PATTERN_LENGTH) {
    return `匹配正则太长（最多 ${CUSTOM_REGEX_MAX_PATTERN_LENGTH} 个字符）`;
  }
  for (const char of flags) {
    if (!CUSTOM_REGEX_ALLOWED_FLAGS.includes(char)) return `标志只能包含 ${CUSTOM_REGEX_ALLOWED_FLAGS}（当前有 ${char}）`;
  }
  if (new Set(flags).size !== flags.length) return '标志里有重复字符';
  try {
    new RegExp(pattern, flags);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

function normalizeStoredRule(raw: unknown, index: number): CustomDisplayRegexRule | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.pattern !== 'string') return null;
  // 存量坏数据：pattern 为空或语法错误的也保留在列表里（让界面能显示并修复），不直接丢。
  const name = typeof raw.name === 'string' && raw.name.trim() !== '' ? raw.name.trim() : `未命名规则 ${index + 1}`;
  return {
    id: typeof raw.id === 'string' && raw.id !== '' ? raw.id : newCustomRegexId(),
    name,
    pattern: raw.pattern,
    flags: normalizeCustomRegexFlags(raw.flags),
    replacement: typeof raw.replacement === 'string' ? raw.replacement : '',
    enabled: raw.enabled !== false,
  };
}

/**
 * 读取本机保存的自定义规则（不抛错）。
 * 没有保存过 / localStorage 不可用 → 返回空数组（或进程内兜底）。
 */
export function readCustomRegexRules(): CustomDisplayRegexRule[] {
  const storage = storageSafe();
  if (storage) {
    try {
      const raw = storage.getItem(CUSTOM_REGEX_STORAGE_KEY);
      if (raw === null) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed
        .slice(0, CUSTOM_REGEX_MAX_RULES)
        .map((item, index) => normalizeStoredRule(item, index))
        .filter((item): item is CustomDisplayRegexRule => item !== null);
    } catch {
      // 坏 JSON 视为没有规则；继续尝试进程内兜底。
    }
  }
  return memoryRules ? memoryRules.map(rule => ({ ...rule })) : [];
}

/**
 * 保存自定义规则（只写插件自己的 localStorage 键）。
 * 返回 false = localStorage 写失败，本次页面内仍按内存兜底生效。
 */
export function writeCustomRegexRules(rules: readonly CustomDisplayRegexRule[]): boolean {
  const clean = rules.slice(0, CUSTOM_REGEX_MAX_RULES).map((rule, index) => ({
    id: typeof rule.id === 'string' && rule.id !== '' ? rule.id : newCustomRegexId(),
    name: typeof rule.name === 'string' && rule.name.trim() !== '' ? rule.name.trim() : `未命名规则 ${index + 1}`,
    pattern: typeof rule.pattern === 'string' ? rule.pattern : '',
    flags: normalizeCustomRegexFlags(rule.flags),
    replacement: typeof rule.replacement === 'string' ? rule.replacement.slice(0, CUSTOM_REGEX_MAX_REPLACEMENT_LENGTH) : '',
    enabled: rule.enabled !== false,
  }));
  memoryRules = clean.map(rule => ({ ...rule }));
  const storage = storageSafe();
  if (!storage) return false;
  try {
    if (clean.length === 0) storage.removeItem(CUSTOM_REGEX_STORAGE_KEY);
    else storage.setItem(CUSTOM_REGEX_STORAGE_KEY, JSON.stringify(clean));
    memoryRules = null;
    return true;
  } catch {
    return false;
  }
}

/** 恢复默认：清空全部自定义规则（内置规则开关由 chat-body-rules 单独管理）。 */
export function clearCustomRegexRules(): boolean {
  memoryRules = null;
  const storage = storageSafe();
  if (!storage) return false;
  try {
    storage.removeItem(CUSTOM_REGEX_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * 在小手机正文解析前应用自定义显示正则。
 * - 只执行 `enabled` 的规则；按列表顺序依次 replace；
 * - 语法错误规则跳过并写入 errors，不阻断其他规则；
 * - 每次调用重新编译（规则数量少），g/y 标志的 lastIndex 每轮 use 前归零。
 */
export function applyCustomDisplayRegex(
  text: string,
  rules: readonly CustomDisplayRegexRule[] = readCustomRegexRules(),
): CustomRegexApplyResult {
  let out = typeof text === 'string' ? text : '';
  let applied = 0;
  const errors: CustomRegexApplyError[] = [];
  for (let index = 0; index < rules.length; index += 1) {
    const rule = rules[index]!;
    if (rule.enabled === false) continue;
    const invalid = validateCustomRegexRule(rule);
    if (invalid !== null) {
      errors.push({ id: rule.id, name: rule.name || `规则 ${index + 1}`, message: invalid });
      continue;
    }
    try {
      const regex = new RegExp(rule.pattern, normalizeCustomRegexFlags(rule.flags));
      const before = out;
      out = out.replace(regex, rule.replacement);
      if (out !== before) applied += 1;
      regex.lastIndex = 0;
    } catch (error) {
      errors.push({
        id: rule.id,
        name: rule.name || `规则 ${index + 1}`,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return { text: out, applied, errors };
}
