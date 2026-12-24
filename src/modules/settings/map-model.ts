/**
 * 「地图数据」子页的只读模型（纯函数，不依赖 Vue / DOM）。
 *
 * 旧版 V6.19 `MapSettings` 可编辑 `phone_data.map`：
 * - `map.name` 地图名；
 * - `map.districts[]` 地区，上限 9 个，每项 `{ position(1-9), name, icon, subLocations[] }`；
 * - 每个地区的 `subLocations[]` 子地点同样上限 9 个，每项 `{ position, name, icon }`；
 * - 支持上移/下移排序、删除确认、图标选择。
 *
 * 新版把同一份数据迁到 `assets.map`（`core/card-state.ts` 原样 clone，不改结构），
 * 地图模块只读消费它。本页因此是**只读展示**：显示真实地图名 / 地区 / 子地点 /
 * 图标 / 位置编号 / 上限占位情况。
 *
 * 注意：这里**不 import `modules/map`**（`tests/architecture.test.ts` 禁止模块之间
 * 深层 import）。解析按旧版 `phone_data.map` 的字段名就地容错实现，兼容
 * districts / areas / regions / places / locations 几种键名。
 */
import { asArray, asRecord, nonEmpty, num, readAssets, str } from './state-read';

/** 旧版硬上限：地区 9 个、每个地区的子地点 9 个。 */
export const MAP_DISTRICT_LIMIT = 9;
export const MAP_SUB_LOCATION_LIMIT = 9;

export interface SettingsMapNode {
  name: string;
  /** 旧版 1-9 的格子位置；没有/非法时为 null。 */
  position: number | null;
  /** 图标名（FontAwesome 类名或 emoji）；空串表示没写。 */
  icon: string;
  description: string;
  children: SettingsMapNode[];
}

export interface SettingsMapView {
  /** 地图名（`assets.map.name` / `mapName` / `title`）。 */
  name: string;
  /** 是否真读到地图对象（没读到 / 空对象时 false，用于空数据兜底提示）。 */
  hasMap: boolean;
  districts: SettingsMapNode[];
  /** 地区总数（不受 9 个上限限制，超出时也要如实显示）。 */
  districtCount: number;
  /** 子地点总数（全部地区的 children 之和）。 */
  subLocationCount: number;
  /** 地区是否超过旧版上限（> 9）。 */
  overDistrictLimit: boolean;
}

function toNode(raw: unknown): SettingsMapNode {
  const record = asRecord(raw);
  const rawPosition = num(record.position ?? record.index ?? record.idx, 0);
  return {
    name: nonEmpty(record.name) || '未命名地点',
    position: rawPosition >= 1 && rawPosition <= 99 ? Math.floor(rawPosition) : null,
    icon: str(record.icon ?? record.emoji),
    description: nonEmpty(record.description ?? record.desc),
    children: asArray(
      record.subLocations ?? record.subPlaces ?? record.children ?? record.locations ?? record.places,
    ).map(toNode),
  };
}

function countChildren(nodes: SettingsMapNode[]): number {
  return nodes.reduce((total, node) => total + node.children.length + countChildren(node.children), 0);
}

/** 地区列表的候选键名（旧版 = districts；新版地图 App 也认后几种）。 */
const PLACE_KEYS = ['districts', 'areas', 'regions', 'places', 'locations'] as const;

function readPlaceList(rawMap: unknown): unknown[] {
  const record = asRecord(rawMap);
  for (const key of PLACE_KEYS) {
    const value = record[key];
    if (Array.isArray(value)) return value;
  }
  return [];
}

/** 读取地图数据（只读，任何异常都退化成空地图）。 */
export function buildMapView(state: unknown): SettingsMapView {
  const assets = readAssets(state);
  const rawMap = assets.map;
  const hasMap = Object.keys(asRecord(rawMap)).length > 0;
  const record = asRecord(rawMap);
  const name = hasMap ? nonEmpty(record.mapName ?? record.name ?? record.title) : '';
  const districts = hasMap ? readPlaceList(rawMap).map(toNode) : [];
  const districtCount = districts.length;
  return {
    name: name || '未命名地图',
    hasMap,
    districts,
    districtCount,
    subLocationCount: countChildren(districts),
    overDistrictLimit: districtCount > MAP_DISTRICT_LIMIT,
  };
}

/** 图标展示：emoji 直接用；`fa-*` 类名转成可读文字（新版界面不加载 FontAwesome）。 */
const ICON_GLYPHS: Record<string, string> = {
  'fa-map-marker-alt': '📍',
  'fa-location-dot': '📍',
  'fa-map-pin': '📌',
  'fa-map-marker': '📍',
  'fa-house': '🏠',
  'fa-home': '🏠',
  'fa-school': '🏫',
  'fa-store': '🏬',
  'fa-shop': '🏪',
  'fa-tree': '🌳',
  'fa-water': '🌊',
  'fa-mountain': '⛰️',
  'fa-star': '⭐',
  'fa-heart': '❤️',
  'fa-book': '📖',
  'fa-hospital': '🏥',
  'fa-bed': '🛏️',
  'fa-utensils': '🍽️',
  'fa-mug-hot': '☕',
  'fa-briefcase': '💼',
  'fa-city': '🏙️',
};

export function iconGlyph(icon: string): string {
  const value = icon.trim();
  if (value === '') return '';
  if (ICON_GLYPHS[value]) return ICON_GLYPHS[value]!;
  const normalized = value.startsWith('fa-') ? value : `fa-${value}`;
  if (ICON_GLYPHS[normalized]) return ICON_GLYPHS[normalized]!;
  // 不是 fa-* 的短文本（多半是 emoji）原样显示；过长的类名退化成占位。
  if (!/^fa[- ]/.test(value) && Array.from(value).length <= 4) return value;
  return '•';
}
