/**
 * 「地图数据」可编辑模型（纯函数，不依赖 Vue / DOM）。
 *
 * 编辑 `state.assets.map`（旧版 `phone_data.map` 的迁移结果）：
 * ```
 * {
 *   name: '旧城',
 *   districts: [{
 *     position: 1, name: '学校', icon: 'fa-school', description?: '…',
 *     subLocations: [{ position: 1, name: '图书馆', icon: 'fa-book' }],
 *   }],
 * }
 * ```
 * 约束：地区 ≤ 9、每个地区的子地点 ≤ 9；`position` 是 1–9 的唯一格位。
 * - 新增时自动分配 1–9 中的最小未用位置；
 * - 上移/下移交换相邻节点的 position 与顺序（地图 App 按 position 摆放，所以必须换位置）；
 * - 手动改 position 若撞位则与占用者互换，随后按 position 排序，保证数组顺序与地图格位一致。
 *
 * 未在页面编辑的字段（例如 `events` / `characters` / `date` / `time`）通过 `raw` 原样保留。
 */
import type { CardState } from '../../core/card-state';
import { asArray, asRecord, nonEmpty, num, readAssets, str } from './state-read';

export const MAP_DISTRICT_LIMIT = 9;
export const MAP_SUB_LOCATION_LIMIT = 9;
export const POSITION_CHOICES: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const NEW_DISTRICT_NAME = '新地区';
export const NEW_DISTRICT_ICON = 'fa-map-marker-alt';
export const NEW_SUBLOCATION_NAME = '新地点';
export const NEW_SUBLOCATION_ICON = 'fa-location-dot';

/** 常用图标快捷选择（emoji 直接显示；也支持在输入框手写 emoji 或 fa-* 类名）。 */
export const MAP_ICON_CHOICES: ReadonlyArray<{ icon: string; label: string }> = [
  { icon: '📍', label: '定位' },
  { icon: '🏠', label: '家' },
  { icon: '🏫', label: '学校' },
  { icon: '🏬', label: '商场' },
  { icon: '🏪', label: '小店' },
  { icon: '🌳', label: '公园' },
  { icon: '🌊', label: '水边' },
  { icon: '⛰️', label: '山' },
  { icon: '⭐', label: '地标' },
  { icon: '❤️', label: '特别的地方' },
  { icon: '📖', label: '图书馆' },
  { icon: '🏥', label: '医院' },
  { icon: '☕', label: '咖啡店' },
  { icon: '🍽️', label: '餐厅' },
  { icon: '💼', label: '公司' },
  { icon: '🏙️', label: '城市' },
  { icon: '🎡', label: '游乐场' },
  { icon: '🚉', label: '车站' },
];

export interface MapDraftNode {
  /** 1–9 的唯一格位（读取坏数据时会被补成唯一值；新增时取最小未用）。 */
  position: number;
  name: string;
  icon: string;
  description: string;
  subLocations: MapDraftNode[];
  /** 原始节点里未编辑的字段，保存时保留。 */
  raw?: Record<string, unknown>;
}

export interface MapDraft {
  name: string;
  districts: MapDraftNode[];
  /** 原始 assets.map 里未编辑的字段，保存时保留。 */
  raw?: Record<string, unknown>;
}

export interface MapEditResult {
  ok: boolean;
  message: string;
  position?: number;
  index?: number;
}

export interface MapSaveResult {
  ok: boolean;
  changed: boolean;
  message: string;
  errors: string[];
}

/** 地区列表的候选键名（与 map-model / 地图 App 的顺序一致，districts 优先）。 */
const PLACE_KEYS = ['districts', 'areas', 'regions', 'places', 'locations'] as const;
/** 子地点列表的候选键名（与地图 App 的 SUB_KEYS 对齐）。 */
const SUB_KEYS = [
  'subLocations', 'subPlaces', 'children', 'locations', 'places',
  'spots', 'items', 'areas', '子地点',
] as const;

function firstArray(record: Record<string, unknown>, keys: readonly string[]): unknown[] {
  for (const key of keys) {
    const value = record[key];
    if (Array.isArray(value)) return value;
  }
  return [];
}

/** 把任意数字收敛成 1–9 的整数；非法返回 0（交给自动分配）。 */
function cleanPosition(value: unknown): number {
  const parsed = Math.floor(num(value, 0));
  return parsed >= 1 && parsed <= 9 ? parsed : 0;
}

/**
 * 让一组节点拥有 1–9 内唯一的 position：保留先出现的合法值，其余补最小未用；
 * 超过 9 个时多出来的节点位置也置为 9（并在校验里报超限，保存会被阻止）。
 * 返回后按 position 升序排序（稳定排序，超限节点保持相对顺序）。
 */
function assignUniquePositions<T extends { position: number }>(nodes: T[]): void {
  const used = new Set<number>();
  for (const node of nodes) {
    if (node.position >= 1 && node.position <= 9 && !used.has(node.position)) {
      used.add(node.position);
    } else {
      node.position = 0;
    }
  }
  for (const node of nodes) {
    if (node.position !== 0) continue;
    const available = nextAvailablePosition(used);
    if (available === null) {
      node.position = MAP_DISTRICT_LIMIT;
    } else {
      node.position = available;
      used.add(available);
    }
  }
  nodes.sort((a, b) => a.position - b.position);
}

export function nextAvailablePosition(used: Iterable<number>): number | null {
  const taken = new Set<number>();
  for (const raw of used) {
    const position = cleanPosition(raw);
    if (position !== 0) taken.add(position);
  }
  for (let position = 1; position <= 9; position += 1) {
    if (!taken.has(position)) return position;
  }
  return null;
}

function usedPositions(nodes: Array<{ position: number }>): number[] {
  return nodes.map(node => node.position);
}

function readNodes(
  rawList: unknown[],
  fallbackName: string,
  readChildren: boolean,
): MapDraftNode[] {
  const nodes: MapDraftNode[] = [];
  for (const rawItem of rawList) {
    const record = asRecord(rawItem);
    const raw = typeof rawItem === 'object' && rawItem !== null && !Array.isArray(rawItem)
      ? { ...(rawItem as Record<string, unknown>) }
      : undefined;
    const name = nonEmpty(record.name ?? record.title ?? record.label)
      || (typeof rawItem === 'string' ? nonEmpty(rawItem) : '')
      || fallbackName;
    const childrenRaw = readChildren ? firstArray(record, SUB_KEYS) : [];
    const node: MapDraftNode = {
      position: cleanPosition(record.position ?? record.index ?? record.idx),
      name,
      icon: str(record.icon ?? record.emoji).trim(),
      description: nonEmpty(record.description ?? record.desc ?? record.intro ?? record.summary),
      subLocations: readChildren ? readNodes(childrenRaw, '未命名地点', false) : [],
      raw,
    };
    if (readChildren) assignUniquePositions(node.subLocations);
    nodes.push(node);
  }
  assignUniquePositions(nodes);
  return nodes;
}

/** 读取 `assets.map` 为可编辑草稿（任何异常都退化成空地图）。 */
export function readMapDraft(state: unknown): MapDraft {
  const rawMap = asRecord(readAssets(state).map);
  const districtsRaw = firstArray(rawMap, PLACE_KEYS);
  const districts = readNodes(districtsRaw, '未命名地区', true);
  return {
    name: nonEmpty(rawMap.mapName ?? rawMap.name ?? rawMap.title),
    districts,
    raw: { ...rawMap },
  };
}

export function createDistrictDraft(
  position: number,
  name = NEW_DISTRICT_NAME,
  icon = NEW_DISTRICT_ICON,
): MapDraftNode {
  return {
    position: cleanPosition(position) || 1,
    name,
    icon,
    description: '',
    subLocations: [],
  };
}

export function createSubLocationDraft(
  position: number,
  name = NEW_SUBLOCATION_NAME,
  icon = NEW_SUBLOCATION_ICON,
): MapDraftNode {
  return { position: cleanPosition(position) || 1, name, icon, description: '', subLocations: [] };
}

function sortedInsert<T extends { position: number }>(nodes: T[], node: T): T[] {
  const next = [...nodes, node];
  next.sort((a, b) => a.position - b.position);
  return next;
}

/** 新增地区：上限 9；位置自动取 1–9 内最小未用；默认名/图标按约定。 */
export function addDistrict(draft: MapDraft): MapEditResult {
  if (draft.districts.length >= MAP_DISTRICT_LIMIT) {
    return {
      ok: false,
      message: `最多只能有 ${MAP_DISTRICT_LIMIT} 个地区，请先删除一个再添加。`,
    };
  }
  const position = nextAvailablePosition(usedPositions(draft.districts));
  if (position === null) {
    return { ok: false, message: `最多只能有 ${MAP_DISTRICT_LIMIT} 个地区，请先删除一个再添加。` };
  }
  const node = createDistrictDraft(position);
  draft.districts = sortedInsert(draft.districts, node);
  return {
    ok: true,
    message: `已添加地区「${NEW_DISTRICT_NAME}」（位置 ${position}），记得点「保存」。`,
    position,
    index: draft.districts.indexOf(node),
  };
}

export function removeDistrictAt(draft: MapDraft, index: number): boolean {
  if (!Number.isInteger(index) || index < 0 || index >= draft.districts.length) return false;
  draft.districts.splice(index, 1);
  return true;
}

/** 交换 position 和数组位置；direction -1 上移、1 下移。 */
function swapNodes<T extends { position: number }>(nodes: T[], index: number, target: number): void {
  const first = nodes[index]!;
  const second = nodes[target]!;
  const position = first.position;
  first.position = second.position;
  second.position = position;
  nodes[index] = second;
  nodes[target] = first;
}

export function moveDistrict(draft: MapDraft, index: number, direction: -1 | 1): boolean {
  const target = index + direction;
  if (!Number.isInteger(index) || target < 0 || target >= draft.districts.length) return false;
  swapNodes(draft.districts, index, target);
  draft.districts.sort((a, b) => a.position - b.position);
  return true;
}

/** 手动设置地区位置：撞位则互换；随后按 position 排序。 */
export function setDistrictPosition(draft: MapDraft, index: number, rawPosition: number): boolean {
  const node = draft.districts[index];
  const position = cleanPosition(rawPosition);
  if (!node || position === 0) return false;
  if (node.position === position) return true;
  const occupied = draft.districts.find(other => other !== node && other.position === position);
  if (occupied) occupied.position = node.position;
  node.position = position;
  draft.districts.sort((a, b) => a.position - b.position);
  return true;
}

/** 新增子地点：每个地区上限 9；位置取该地区内最小未用。 */
export function addSubLocation(draft: MapDraft, districtIndex: number): MapEditResult {
  const district = draft.districts[districtIndex];
  if (!district) return { ok: false, message: '找不到要添加子地点的地区。' };
  if (district.subLocations.length >= MAP_SUB_LOCATION_LIMIT) {
    return {
      ok: false,
      message: `每个地区最多只能有 ${MAP_SUB_LOCATION_LIMIT} 个子地点，请先删除一个再添加。`,
    };
  }
  const position = nextAvailablePosition(usedPositions(district.subLocations));
  if (position === null) {
    return {
      ok: false,
      message: `每个地区最多只能有 ${MAP_SUB_LOCATION_LIMIT} 个子地点，请先删除一个再添加。`,
    };
  }
  const node = createSubLocationDraft(position);
  district.subLocations = sortedInsert(district.subLocations, node);
  return {
    ok: true,
    message: `已添加子地点「${NEW_SUBLOCATION_NAME}」（位置 ${position}），记得点「保存」。`,
    position,
    index: district.subLocations.indexOf(node),
  };
}

export function removeSubLocationAt(
  draft: MapDraft,
  districtIndex: number,
  subIndex: number,
): boolean {
  const district = draft.districts[districtIndex];
  if (!district || !Number.isInteger(subIndex) || subIndex < 0 || subIndex >= district.subLocations.length) {
    return false;
  }
  district.subLocations.splice(subIndex, 1);
  return true;
}

export function moveSubLocation(
  draft: MapDraft,
  districtIndex: number,
  subIndex: number,
  direction: -1 | 1,
): boolean {
  const district = draft.districts[districtIndex];
  const target = subIndex + direction;
  if (!district || target < 0 || target >= district.subLocations.length) return false;
  swapNodes(district.subLocations, subIndex, target);
  district.subLocations.sort((a, b) => a.position - b.position);
  return true;
}

/** 手动设置子地点位置：撞位则与该地区内占用者互换；随后排序。 */
export function setSubLocationPosition(
  draft: MapDraft,
  districtIndex: number,
  subIndex: number,
  rawPosition: number,
): boolean {
  const district = draft.districts[districtIndex];
  const node = district?.subLocations[subIndex];
  const position = cleanPosition(rawPosition);
  if (!district || !node || position === 0) return false;
  if (node.position === position) return true;
  const occupied = district.subLocations.find(other => other !== node && other.position === position);
  if (occupied) occupied.position = node.position;
  node.position = position;
  district.subLocations.sort((a, b) => a.position - b.position);
  return true;
}

/** 校验草稿：上限、空名称、position 1–9 且唯一。返回中文错误列表（空数组 = 可保存）。 */
export function validateMapDraft(draft: MapDraft): string[] {
  const errors: string[] = [];
  if (draft.districts.length > MAP_DISTRICT_LIMIT) {
    errors.push(`地区最多只能有 ${MAP_DISTRICT_LIMIT} 个，当前有 ${draft.districts.length} 个，请先删除多余的地区再保存。`);
  }
  const districtPositions = new Set<number>();
  draft.districts.forEach((district, index) => {
    const label = `第 ${index + 1} 个地区`;
    if (district.name.trim() === '') errors.push(`${label}缺少名称。`);
    if (!Number.isInteger(district.position) || district.position < 1 || district.position > 9) {
      errors.push(`${label}的位置必须在 1–9 之间。`);
    } else if (districtPositions.has(district.position)) {
      errors.push(`地区位置 ${district.position} 重复，位置必须 1–9 内唯一。`);
    } else {
      districtPositions.add(district.position);
    }
    if (district.subLocations.length > MAP_SUB_LOCATION_LIMIT) {
      errors.push(`${label}最多只能有 ${MAP_SUB_LOCATION_LIMIT} 个子地点，请先删除多余项再保存。`);
    }
    const subPositions = new Set<number>();
    district.subLocations.forEach((sub, subIndex) => {
      const subLabel = `${label}的第 ${subIndex + 1} 个子地点`;
      if (sub.name.trim() === '') errors.push(`${subLabel}缺少名称。`);
      if (!Number.isInteger(sub.position) || sub.position < 1 || sub.position > 9) {
        errors.push(`${subLabel}位置必须在 1–9 之间。`);
      } else if (subPositions.has(sub.position)) {
        errors.push(`${label}的子地点位置 ${sub.position} 重复，位置必须 1–9 内唯一。`);
      } else {
        subPositions.add(sub.position);
      }
    });
  });
  return errors;
}

function serializeNode(node: MapDraftNode, includeChildren: boolean): Record<string, unknown> {
  const base: Record<string, unknown> = { ...(node.raw ?? {}) };
  base.name = node.name.trim();
  base.position = node.position;
  base.icon = node.icon.trim();
  delete base.emoji;
  for (const key of ['description', 'desc', 'intro', 'summary', 'note']) delete base[key];
  const description = node.description.trim();
  if (description !== '') base.description = description;
  if (includeChildren) {
    for (const key of SUB_KEYS) {
      if (key !== 'subLocations') delete base[key];
    }
    base.subLocations = node.subLocations.map(sub => serializeNode(sub, false));
  }
  return base;
}

function serializeMap(draft: MapDraft): Record<string, unknown> {
  const base: Record<string, unknown> = { ...(draft.raw ?? {}) };
  delete base.mapName;
  delete base.title;
  for (const key of PLACE_KEYS) {
    if (key !== 'districts') delete base[key];
  }
  base.name = draft.name.trim();
  base.districts = draft.districts.map(district => serializeNode(district, true));
  return base;
}

/**
 * 保存草稿到 `state.assets.map`：
 * - 先校验（上限/空名/位置唯一），失败时不改 state；
 * - 保留 `assets.map` 里未编辑的字段（连同每个节点的 events/characters 等）；
 * - 只写规范字段 `name` / `districts`，旧别名（mapName/areas/…）被规整掉。
 */
export function writeMapDraft(state: CardState | null | undefined, draft: MapDraft): MapSaveResult {
  if (!state || typeof state !== 'object') {
    return {
      ok: false,
      changed: false,
      message: '还没有读取到角色卡状态，稍后再试。',
      errors: [],
    };
  }
  const errors = validateMapDraft(draft);
  if (errors.length > 0) {
    return { ok: false, changed: false, message: errors.join(' '), errors };
  }
  const stateRecord = state as unknown as Record<string, unknown>;
  const assets = asRecord(stateRecord.assets);
  stateRecord.assets = assets;
  const next = serializeMap(draft);
  const before = asRecord(assets.map);
  const changed = JSON.stringify(before) !== JSON.stringify(next);
  if (!changed) {
    return { ok: true, changed: false, message: '没有改动，无需保存。', errors: [] };
  }
  assets.map = next;
  const subCount = draft.districts.reduce((sum, district) => sum + district.subLocations.length, 0);
  return {
    ok: true,
    changed: true,
    message: `已保存地图数据（${draft.districts.length} 个地区 / ${subCount} 个子地点）。`,
    errors: [],
  };
}

/** 校验失败时给出可直接放进页面的提示（与 validateMapDraft 同一来源）。 */
export function validateMapForSave(draft: MapDraft): string {
  return validateMapDraft(draft).join(' ');
}

/** 图标预览兜底：优先 emoji/短文本；空图标用定位符号。 */
export function mapIconPreview(icon: string, fallback = '📍'): string {
  const value = str(icon).trim();
  if (value === '') return fallback;
  if (/^fa[- ]/.test(value)) return fallback;
  if (Array.from(value).length <= 4) return value;
  return fallback;
}
