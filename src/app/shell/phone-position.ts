/**
 * 手机拖动位置：旧版会把拖过的偏移记在 localStorage（phone_drag_position）。
 * 这里保存相对默认位置（右上角）的像素偏移 {x, y}，并做边界限制，避免拖丢。
 */

export interface PhonePosition {
  x: number;
  y: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem?(key: string, value: string): void;
}

export const PHONE_POSITION_KEY = 'smallphone_phone_drag_position';
/** 旧版 V6.19 存拖动位置用的 localStorage 键（同样是 {x,y} JSON）；0.2.2 起读取时做一次性迁移。 */
export const LEGACY_PHONE_POSITION_KEY = 'phone_drag_position';
const MAX_OFFSET = 2400;

/** 把偏移限制在合理范围且取整；非数字回退 0。 */
export function normalizeOffset(x: unknown, y: unknown): PhonePosition {
  const nx = Number(x);
  const ny = Number(y);
  const clamp = (value: number): number =>
    Math.round(Math.min(MAX_OFFSET, Math.max(-MAX_OFFSET, Number.isFinite(value) ? value : 0)));
  return { x: clamp(nx), y: clamp(ny) };
}

/**
 * 按视口限制拖动偏移：保证手机至少留约 120px 在屏幕内，不会被拖到完全看不见。
 * 默认手机靠右（宽 384），所以允许的正向偏移更小。
 */
export function clampOffsetToViewport(
  pos: PhonePosition,
  viewport: { width: number; height: number },
  phoneWidth = 384,
): PhonePosition {
  const vw = Number.isFinite(viewport.width) && viewport.width > 0 ? viewport.width : 1280;
  const vh = Number.isFinite(viewport.height) && viewport.height > 0 ? viewport.height : 800;
  const keep = 120;
  const minX = -(vw - keep);
  const maxX = Math.max(0, phoneWidth - keep);
  const minY = -(vh - keep);
  const maxY = Math.max(0, vh - keep);
  const base = normalizeOffset(pos.x, pos.y);
  return {
    x: Math.min(maxX, Math.max(minX, base.x)),
    y: Math.min(maxY, Math.max(minY, base.y)),
  };
}

function parseStoredPosition(raw: unknown): PhonePosition | null {
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  try {
    const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown } | null;
    if (typeof parsed !== 'object' || parsed === null) return null;
    return normalizeOffset(parsed.x, parsed.y);
  } catch {
    return null;
  }
}

/**
 * 读取保存的拖动位置；没有/损坏/权限异常都回退 (0, 0)。
 * 0.2.2 起兼容旧版 `phone_drag_position`：新键没有/损坏时读旧键，并把读到的偏移写成新键（旧键原样保留）。
 * 新键存在且有效时始终优先，不会用旧值覆盖新值。
 */
export function loadPhonePosition(storage: StorageLike | null | undefined): PhonePosition {
  if (!storage) return { x: 0, y: 0 };
  let rawNew: string | null = null;
  try {
    rawNew = storage.getItem(PHONE_POSITION_KEY);
  } catch {
    return { x: 0, y: 0 };
  }
  const fromNew = parseStoredPosition(rawNew);
  if (fromNew !== null) return fromNew;
  let rawLegacy: string | null = null;
  try {
    rawLegacy = storage.getItem(LEGACY_PHONE_POSITION_KEY);
  } catch {
    return { x: 0, y: 0 };
  }
  const fromLegacy = parseStoredPosition(rawLegacy);
  if (fromLegacy === null) return { x: 0, y: 0 };
  // 一次性把旧版位置迁到新键；保存失败（隐私模式/配额）不影响本次返回旧值。
  savePhonePosition(storage, fromLegacy);
  return fromLegacy;
}

/** 保存拖动位置；存储不可用时静默忽略（不影响当前拖动）。 */
export function savePhonePosition(storage: StorageLike | null | undefined, pos: PhonePosition): void {
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    const clean = normalizeOffset(pos.x, pos.y);
    storage.setItem(PHONE_POSITION_KEY, JSON.stringify({ x: clean.x, y: clean.y }));
  } catch {
    // 忽略隐私模式/配额等异常
  }
}
