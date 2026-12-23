import type { PhoneMap } from '../../shared/types';

/**
 * 地图模块的只读视图模型。
 *
 * 真实角色卡（1-20.png）里的 `assets.map` 是旧 `phone_data.map` 原样：
 *   { name: '清泽市', districts: [{ position, name, icon, subLocations: [] }] }
 * 旧数据没有严格 schema，所以这里对 districts / 子地点做容错读取，绝不修改原数据。
 */

export interface MapPlace {
  key: string;
  name: string;
  description: string;
  subPlaces: string[];
}

export interface MapViewModel {
  mapName: string;
  places: MapPlace[];
}

type UnknownRecord = Record<string, unknown>;

const NAME_KEYS = ['name', 'title', 'label', 'place', 'location'] as const;
const DESC_KEYS = ['description', 'desc', 'intro', 'summary', 'note'] as const;
const SUB_KEYS = ['subLocations', 'subPlaces', 'children', 'locations', 'places', 'spots', 'items'] as const;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function pick(item: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const value = text(item[key]);
    if (value) return value;
  }
  return '';
}

function readSubPlaces(raw: unknown, depth: number): string[] {
  if (!Array.isArray(raw) || depth > 2) return [];
  const names: string[] = [];
  for (const entry of raw) {
    if (typeof entry === 'string') {
      const name = entry.trim();
      if (name) names.push(name);
      continue;
    }
    if (!isRecord(entry)) continue;
    const name = pick(entry, NAME_KEYS);
    if (name) names.push(name);
    // 真实卡的 subLocations 目前为空；兼容以后出现更深一层的子地点。
    for (const key of SUB_KEYS) {
      if (Array.isArray(entry[key])) {
        names.push(...readSubPlaces(entry[key], depth + 1));
      }
    }
  }
  return names;
}

function readDirectSubPlaces(item: UnknownRecord): string[] {
  for (const key of SUB_KEYS) {
    if (Array.isArray(item[key])) return readSubPlaces(item[key], 0);
  }
  return [];
}

function readDistrictList(map: PhoneMap | null | undefined): unknown[] {
  if (!isRecord(map)) return [];
  if (Array.isArray(map.districts)) return map.districts;
  // 真实卡使用 districts；若别的卡把地区放在别的字段里，也尽量只读展示出来。
  for (const key of ['areas', 'regions', 'places', 'locations']) {
    if (Array.isArray(map[key])) return map[key] as unknown[];
  }
  return [];
}

export function buildMapViewModel(map: PhoneMap | null | undefined): MapViewModel {
  const mapName = isRecord(map) ? text(map.name) : '';
  const places: MapPlace[] = [];

  for (const raw of readDistrictList(map)) {
    if (typeof raw === 'string') {
      const name = raw.trim();
      if (name) places.push({ key: `place-${places.length}`, name, description: '', subPlaces: [] });
      continue;
    }
    if (!isRecord(raw)) continue;

    const name = pick(raw, NAME_KEYS);
    const subPlaces = readDirectSubPlaces(raw);
    if (!name && subPlaces.length === 0) continue;

    places.push({
      key: `place-${places.length}`,
      name: name || '未命名地点',
      description: pick(raw, DESC_KEYS),
      subPlaces,
    });
  }

  return { mapName, places };
}
