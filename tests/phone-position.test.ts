import { describe, expect, it } from 'vitest';
import {
  clampOffsetToViewport,
  loadPhonePosition,
  normalizeOffset,
  PHONE_POSITION_KEY,
  savePhonePosition,
  type StorageLike,
} from '../src/app/shell/phone-position';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: key => (key in data ? data[key]! : null),
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

describe('phone drag position persistence', () => {
  it('defaults to (0, 0) when nothing / broken data is stored', () => {
    expect(loadPhonePosition(null)).toEqual({ x: 0, y: 0 });
    expect(loadPhonePosition(memoryStorage())).toEqual({ x: 0, y: 0 });
    expect(loadPhonePosition(memoryStorage({ [PHONE_POSITION_KEY]: 'not json' }))).toEqual({ x: 0, y: 0 });
    expect(loadPhonePosition(memoryStorage({ [PHONE_POSITION_KEY]: 'null' }))).toEqual({ x: 0, y: 0 });
    expect(loadPhonePosition(memoryStorage({ [PHONE_POSITION_KEY]: '{"x":"abc","y":null}' }))).toEqual({ x: 0, y: 0 });
  });

  it('saves and reloads the drag offset', () => {
    const storage = memoryStorage();
    savePhonePosition(storage, { x: 120.4, y: -40.6 });
    expect(JSON.parse(storage.data[PHONE_POSITION_KEY]!)).toEqual({ x: 120, y: -41 });
    expect(loadPhonePosition(storage)).toEqual({ x: 120, y: -41 });
  });

  it('normalizes offsets and clamps extreme stored values', () => {
    expect(normalizeOffset('30', '-12.2')).toEqual({ x: 30, y: -12 });
    expect(normalizeOffset(Infinity, NaN)).toEqual({ x: 0, y: 0 });
    expect(normalizeOffset(999999, -999999)).toEqual({ x: 2400, y: -2400 });
    const loaded = loadPhonePosition(memoryStorage({ [PHONE_POSITION_KEY]: '{"x":999999,"y":-999999}' }));
    expect(loaded).toEqual({ x: 2400, y: -2400 });
  });

  it('never throws when storage is unavailable or throws (private mode / quota)', () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(() => loadPhonePosition(broken)).not.toThrow();
    expect(loadPhonePosition(broken)).toEqual({ x: 0, y: 0 });
    expect(() => savePhonePosition(broken, { x: 10, y: 10 })).not.toThrow();
  });

  it('clamps the offset to the viewport so the phone cannot be dragged fully off-screen', () => {
    const viewport = { width: 1280, height: 800 };
    // 往左/下拖太远 → 左侧与底部仍保留最多偏移（至少留 120px 可见区域）。
    expect(clampOffsetToViewport({ x: -99999, y: 99999 }, viewport)).toEqual({ x: -1160, y: 680 });
    // 往右/上拖太远 → 靠右的默认位置只允许少量右移，向上限制在视口内。
    expect(clampOffsetToViewport({ x: 99999, y: -99999 }, viewport)).toEqual({ x: 264, y: -680 });
    // 正常范围内的偏移原样保留。
    expect(clampOffsetToViewport({ x: -200, y: 80 }, viewport)).toEqual({ x: -200, y: 80 });
    // 视口异常时使用合理默认值，不抛错。
    expect(clampOffsetToViewport({ x: 10, y: 20 }, { width: 0, height: NaN })).toEqual({ x: 10, y: 20 });
  });
});
