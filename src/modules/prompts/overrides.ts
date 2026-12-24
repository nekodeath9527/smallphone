/**
 * 小手机 2 · 自定义提示词覆盖（本地持久化，不写世界书）
 *
 * 旧版 V6.19 把两条提示词写进**角色主世界书**（`[phone_insert:…]文中插入手机内容格式` +
 * `[phone_insert_note]文中插入手机内容提示`），自定义内容存角色变量 `phone_prompt_overrides`。
 * 新版只用 SillyTavern 原生 `setExtensionPrompt` 注入，不碰世界书，因此等价能力改为：
 *
 * - 提示词正文可编辑，存角色卡 `state.modules.prompts.{mainText,noteText,updatedAt}`；
 * - 注入时**优先用用户编辑过的版本**，没编辑则用 `buildPhonePrompt` / 默认 note 自动生成；
 * - 「恢复默认」= 清空这两个字段（不是写入一份默认副本，这样默认内容随版本升级而更新）。
 *
 * 与旧版的关键差异（有意为之）：
 * - 没有「世界书已添加/未添加」徽标、「从世界书读取」、「移除条目」——新版不写世界书；
 * - 没有 `abImportBook` 的 force / auto 分支——没有世界书可覆盖，也就不存在「导入手机格式会
 *   被自定义覆盖」的问题：自定义永远优先，只有用户点「恢复默认」才回到默认内容。
 *
 * 本文件是纯函数：只读写传入的 state 对象，不 import Vue / DOM / 酒馆 API，
 * 因此可以在 vitest 里直接跑（同一份 state 交给 buildEffectivePrompt / inject 使用）。
 */
import type { CardState } from '../../core/card-state';

/** `state.modules` 下提示词模块的命名空间。 */
export const PROMPTS_MODULE_KEY = 'prompts';

/** 提示词模块在角色卡里持久化的状态（旧字段全部保留，新字段全部可选）。 */
export interface PromptsModuleState {
  /** 可引用编号条数（默认 20）。 */
  referenceLimit?: number;
  /** 自定义主提示词（正文插入格式）。空字符串 / 缺省 = 用自动生成的默认内容。 */
  mainText?: string;
  /** 自定义附加约束提示词（note）。空字符串 / 缺省 = 用内置默认 note。 */
  noteText?: string;
  /** 最近一次保存自定义内容的墙上时间（ms）。 */
  updatedAt?: number;
}

/** 读取结果（一定是字符串，便于 UI 直接绑定）。 */
export interface PromptOverrides {
  mainText: string;
  noteText: string;
  /** 0 表示没有保存过。 */
  updatedAt: number;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** 取 `state.modules.prompts`（不存在 / 类型不对时返回 null，不创建）。 */
export function readPromptsSlot(state: CardState | null | undefined): UnknownRecord | null {
  if (!state) return null;
  const modules: unknown = state.modules;
  if (!isRecord(modules)) return null;
  const slot = modules[PROMPTS_MODULE_KEY];
  return isRecord(slot) ? slot : null;
}

/** 取（必要时创建）`state.modules.prompts`；state 不可用时返回 null。 */
function ensurePromptsSlot(state: CardState | null | undefined): UnknownRecord | null {
  if (!state || typeof state !== 'object') return null;
  if (!isRecord(state.modules)) {
    // 结构守卫要求 modules 是对象；这里只在确实缺失时补一个空对象。
    (state as { modules: UnknownRecord }).modules = {};
  }
  const modules = state.modules as UnknownRecord;
  const existing = modules[PROMPTS_MODULE_KEY];
  if (isRecord(existing)) return existing;
  const created: UnknownRecord = {};
  modules[PROMPTS_MODULE_KEY] = created;
  return created;
}

/**
 * 读取自定义提示词。缺失 / 类型不对一律当空字符串（= 用默认生成），不抛错。
 */
export function readPromptOverrides(state: CardState | null | undefined): PromptOverrides {
  const slot = readPromptsSlot(state);
  if (slot === null) return { mainText: '', noteText: '', updatedAt: 0 };
  const updatedAt = slot.updatedAt;
  return {
    mainText: asText(slot.mainText),
    noteText: asText(slot.noteText),
    updatedAt: typeof updatedAt === 'number' && Number.isFinite(updatedAt) && updatedAt > 0
      ? Math.floor(updatedAt)
      : 0,
  };
}

/** 是否有任意一条自定义内容（只有空白不算自定义）。 */
export function hasPromptOverrides(state: CardState | null | undefined): boolean {
  const overrides = readPromptOverrides(state);
  return overrides.mainText.trim() !== '' || overrides.noteText.trim() !== '';
}

/**
 * 保存自定义提示词：
 * - `mainText` / `noteText` 传字符串则覆盖，传 `undefined` 保持原值；
 * - 传空白字符串等价于「这一条恢复默认」（会被清成空串）；
 * - 保留同一 slot 里的其它字段（`referenceLimit` 等），不重建对象。
 *
 * @returns 写入后的完整覆盖内容；state 不可用时返回 null。
 */
export function writePromptOverrides(
  state: CardState | null | undefined,
  patch: { mainText?: string; noteText?: string },
  now: number = Date.now(),
): PromptOverrides | null {
  const slot = ensurePromptsSlot(state);
  if (slot === null) return null;
  if (patch.mainText !== undefined) slot.mainText = asText(patch.mainText);
  if (patch.noteText !== undefined) slot.noteText = asText(patch.noteText);
  slot.updatedAt = Number.isFinite(now) && now > 0 ? Math.floor(now) : Date.now();
  return readPromptOverrides(state);
}

/**
 * 恢复默认：清空自定义正文（保留 `referenceLimit` 等其它设置）。
 * @returns 是否真的删掉了内容（本来就是默认时返回 false，调用方可以据此跳过保存）。
 */
export function clearPromptOverrides(state: CardState | null | undefined): boolean {
  const slot = readPromptsSlot(state);
  if (slot === null) return false;
  const had = asText(slot.mainText) !== '' || asText(slot.noteText) !== '';
  delete slot.mainText;
  delete slot.noteText;
  delete slot.updatedAt;
  return had;
}
