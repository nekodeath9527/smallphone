/**
 * 设置各子页共用的「只读状态读取」小工具（纯函数，不依赖 Vue / DOM）。
 *
 * 设置页要展示角色卡 `phoneStore.state` 里的真实数据，而角色卡数据来自旧卡迁移，
 * 结构可能缺字段 / 类型不对；这里统一做容错读取，任何异常都退化成空值而不是抛错。
 */
import type { CardState } from '../../core/card-state';

export type Loose = Record<string, unknown>;

export function asRecord(value: unknown): Loose {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Loose) : {};
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

export function nonEmpty(value: unknown): string {
  const text = str(value).trim();
  return text === '' ? '' : text;
}

export function num(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function bool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

/** 读 `state.modules.<id>`（不存在 / 类型不对返回空对象，不创建）。 */
export function readModule(state: unknown, moduleId: string): Loose {
  return asRecord(asRecord(asRecord(state).modules)[moduleId]);
}

/** 读 `state.profile`。 */
export function readProfile(state: unknown): Loose {
  return asRecord(asRecord(state).profile);
}

/** 读 `state.assets`。 */
export function readAssets(state: unknown): Loose {
  return asRecord(asRecord(state).assets);
}

/**
 * 设置根对象。
 *
 * 现状：`CardState.settings` 的类型只声明了 `enabledModules`（`core/card-state.ts` 不在本模块
 * 可改范围内），但运行时结构守卫 `isSmallPhoneState` 只要求它是对象且含 enabledModules，
 * 因此设置页可以安全地追加**可选**字段（旧卡没有时自动补默认值）。
 */
export interface SettingsRoot {
  enabledModules: Record<string, boolean>;
  [key: string]: unknown;
}

/** 取（必要时补一个空对象）`state.settings`；state 不可用时返回 null。 */
export function ensureSettings(state: CardState | null | undefined): SettingsRoot | null {
  if (!state || typeof state !== 'object') return null;
  const existing = (state as { settings?: unknown }).settings;
  const settings: SettingsRoot = typeof existing === 'object' && existing !== null && !Array.isArray(existing)
    ? (existing as SettingsRoot)
    : { enabledModules: {} };
  if (!settings.enabledModules || typeof settings.enabledModules !== 'object' || Array.isArray(settings.enabledModules)) {
    settings.enabledModules = {};
  }
  (state as { settings?: unknown }).settings = settings;
  return settings;
}

/** 只读取 `state.settings`（不创建）。 */
export function peekSettings(state: unknown): Loose {
  return asRecord(asRecord(state).settings);
}
