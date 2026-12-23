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

/** 读取保存的拖动位置；没有/损坏/权限异常都回退 (0, 0)。 */
export function loadPhonePosition(storage: StorageLike | null | undefined): PhonePosition {
  if (!storage) return { x: 0, y: 0 };
  try {
    const raw = storage.getItem(PHONE_POSITION_KEY);
    if (typeof raw !== 'string' || raw.trim() === '') return { x: 0, y: 0 };
    const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown } | null;
    if (typeof parsed !== 'object' || parsed === null) return { x: 0, y: 0 };
    return normalizeOffset(parsed.x, parsed.y);
  } catch {
    return { x: 0, y: 0 };
  }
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
