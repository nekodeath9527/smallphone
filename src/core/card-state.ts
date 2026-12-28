/**
 * 小手机 · 角色卡级状态（data.extensions.smallphone）
 *
 * 职责边界：
 * - 只负责“角色卡里的小手机数据”：当前状态读取、首次内置素材迁移、保存。
 * - 不读写任何旧消息：不读 phone_message_store、聊天楼层、未读/红点、时间等运行态。
 * - 旧 `tavern_helper.variables` 只读，绝不回写；新数据只写 `smallphone` 命名空间。
 * - 不发网络请求（保存统一经 platform/tavern 的 persistCardExtension）。
 *
 * 首次迁移规则（来自真实角色卡 1-20.png）：
 * - `phone_data.user` -> profile.user（roleCode 固定 00 / 数字 0）
 * - `phone_data.characters` -> profile.contacts（原数组顺序分配 roleCode 01..）
 * - `phone_data.groups` -> profile.groups（id 不变；otherMembers 原样保留字符串或数组）
 * - `phone_data.{backgrounds,randomAvatars,music,fonts,map}` -> assets.*
 * - `phone_stickers` 为主、`phone_sticker_library` 补充去重 -> assets.stickers
 */

import type {
  PhoneAssets,
  PhoneContact,
  PhoneFont,
  PhoneGroup,
  PhoneImageGenOverride,
  PhoneMap,
  PhoneMusic,
  PhoneProfile,
  PhoneSticker,
  PhoneUser,
  SmallPhoneCardState,
} from '../shared/types';
import {
  getActiveCharacter,
  onTavernEvent,
  persistCardExtension,
  type TavernCharacter,
  type TavernCharacterData,
} from '../platform/tavern';

/** 新插件在角色卡里的命名空间：data.extensions.smallphone */
export const SMALLPHONE_EXTENSION_KEY = 'smallphone';

const LEGACY_VARIABLES_PATH = 'data.extensions.tavern_helper.variables';

/**
 * 旧酒馆助手变量来源（只读）。
 * 首次加载且角色卡里还没有 `smallphone` 时，只读取以下三个 key 作为内置素材。
 */
export const LEGACY_VARIABLE_SOURCE = {
  extension: 'tavern_helper',
  variables: 'variables',
  phoneData: 'phone_data',
  stickers: 'phone_stickers',
  stickerLibrary: 'phone_sticker_library',
  paths: {
    variables: LEGACY_VARIABLES_PATH,
    phoneData: `${LEGACY_VARIABLES_PATH}.phone_data`,
    stickers: `${LEGACY_VARIABLES_PATH}.phone_stickers`,
    stickerLibrary: `${LEGACY_VARIABLES_PATH}.phone_sticker_library`,
  },
} as const;

/** 角色码：00 预留给“我”，联系人从 01 开始按原数组顺序编号。存储为数字，展示时再补零/转十六进制。 */
export const USER_ROLE_CODE = 0;
export const FIRST_CONTACT_ROLE_CODE = 1;

/** 旧数据没有 roleCode，迁移时在 user 上额外补 `roleCode: 0`（shared 的 PhoneUser 未声明该字段）。 */
export type CardUser = PhoneUser & { roleCode: number };
export type CardContact = PhoneContact;
export type CardGroup = PhoneGroup;

export interface CardProfile extends Omit<PhoneProfile, 'user'> {
  user: CardUser;
}

/**
 * 小手机角色卡状态。与 shared 的 SmallPhoneCardState 兼容（不改变其定义），
 * 仅把 user 收紧为带 roleCode 的 CardUser，并把 groups 明确为 CardGroup。
 */
export interface CardState extends Omit<SmallPhoneCardState, 'profile'> {
  profile: CardProfile;
  assets: PhoneAssets;
  modules: Record<string, unknown>;
  settings: {
    enabledModules: Record<string, boolean>;
    /** 0.2.5 表情包库的可选扩展（旧版独立存的表情包角色库/开关）。 */
    stickerLibrary?: {
      injectEnabled?: boolean;
      charOnly?: Record<string, boolean>;
      byCharacter?: Record<string, PhoneSticker[]>;
    };
    /** 0.2.5 角色图片库的注入开关（旧版角色变量）。 */
    characterImages?: { injectEnabled?: boolean };
    /** 0.2.5 自动回复开关（旧版聊天变量/世界书条目的本地镜像）。 */
    autoReply?: {
      enabledApps?: Record<string, boolean>;
      insertApps?: Record<string, boolean>;
    };
    [key: string]: unknown;
  };
  updatedAt: number;
}

export type CardStateSource = 'smallphone' | 'legacy' | 'empty';

/** loadCardState 的返回结构：isNew=true 表示还没有持久化过 smallphone，需要调用方决定何时 saveCardState。 */
export interface LoadedCardState {
  state: CardState;
  isNew: boolean;
  source: CardStateSource;
}

/** card-state 层错误（结构无效、数据损坏保护等）。保存失败会透传 TavernAdapterError。 */
export class CardStateError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'CardStateError';
  }
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 字符串原样保留；缺失/类型不对用 fallback（不把对象 String 成 "[object Object]"）。 */
function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

/** 旧变量偶尔是 JSON 字符串（例如序列化保存过），容错解析；不是 JSON 就原样返回。 */
function parseJsonValue(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed) return value;
  if (!/^[\[{]/.test(trimmed)) return value;
  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function toRecord(value: unknown): UnknownRecord {
  const parsed = parseJsonValue(value);
  return isRecord(parsed) ? parsed : {};
}

function toArray(value: unknown): unknown[] {
  const parsed = parseJsonValue(value);
  return Array.isArray(parsed) ? parsed : [];
}

/** 深拷贝 JSON 值，保证新状态不引用旧变量里的对象/数组（修改新状态不会污染旧数据）。 */
function cloneJsonValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(item => cloneJsonValue(item)) as unknown as T;
  }
  if (isRecord(value)) {
    const copy: UnknownRecord = {};
    for (const [key, item] of Object.entries(value)) {
      copy[key] = cloneJsonValue(item);
    }
    return copy as T;
  }
  return value;
}

/**
 * 读取角色卡里旧的 `data.extensions.tavern_helper.variables`（只读）。
 * 支持 objects 与 JSON 字符串两种保存形态；缺失/异常时返回空对象，不抛错。
 */
export function readLegacyVariables(
  character?: TavernCharacter | null,
): UnknownRecord {
  if (!character || typeof character !== 'object') return {};
  const data = character.data;
  if (!isRecord(data)) return {};
  const extensions = data.extensions;
  if (!isRecord(extensions)) return {};
  const tavernHelper = extensions[LEGACY_VARIABLE_SOURCE.extension];
  if (!isRecord(tavernHelper)) return {};
  const variables = parseJsonValue(tavernHelper[LEGACY_VARIABLE_SOURCE.variables]);
  return isRecord(variables) ? variables : {};
}

function readSmallPhoneSlot(character?: TavernCharacter | null): unknown {
  if (!character || typeof character !== 'object') return undefined;
  const data = character.data;
  if (!isRecord(data)) return undefined;
  const extensions = data.extensions;
  if (!isRecord(extensions)) return undefined;
  return extensions[SMALLPHONE_EXTENSION_KEY];
}

/** 结构守卫：只检查新插件状态必须存在的骨架（schemaVersion: 1），未知扩展字段允许存在。 */
export function isSmallPhoneState(value: unknown): value is CardState {
  if (!isRecord(value)) return false;
  if (value.schemaVersion !== 1) return false;

  const profile = value.profile;
  if (!isRecord(profile)) return false;
  if (!isRecord(profile.user)) return false;
  if (!Array.isArray(profile.contacts) || !Array.isArray(profile.groups)) return false;

  const assets = value.assets;
  if (!isRecord(assets)) return false;
  if (!Array.isArray(assets.backgrounds)) return false;
  if (!Array.isArray(assets.randomAvatars)) return false;
  if (!Array.isArray(assets.music)) return false;
  if (!Array.isArray(assets.fonts)) return false;
  if (!Array.isArray(assets.stickers)) return false;
  if (!isRecord(assets.map)) return false;

  if (!isRecord(value.modules)) return false;

  const settings = value.settings;
  if (!isRecord(settings) || !isRecord(settings.enabledModules)) return false;

  if (typeof value.updatedAt !== 'number' || !Number.isFinite(value.updatedAt)) return false;

  return true;
}

function mapUser(raw: unknown): CardUser {
  const record = toRecord(raw);
  const user: CardUser = {
    id: nonEmptyString(record.id) ?? 'user',
    // 默认姓名保留 {{user}} 模板，由酒馆/上层按当前用户名替换；不把它当固定文字。
    name: asString(record.name, '{{user}}'),
    nickname: asString(record.nickname),
    avatar: asString(record.avatar),
    email: asString(record.email),
    bio: asString(record.bio),
    state: asString(record.state),
    phoneBg: asString(record.phoneBg),
    chatListBg: asString(record.chatListBg),
    font: asString(record.font),
    roleCode: USER_ROLE_CODE,
  };
  const imageGen = mapImageGen(record.imageGen);
  if (imageGen) user.imageGen = imageGen;
  return user;
}

/** 旧版人物绘图提示词覆盖：只保留已知的 5 个可编辑字段 + updatedAt，其余忽略。 */
function mapImageGen(raw: unknown): PhoneImageGenOverride | null {
  if (!isRecord(raw)) return null;
  const out: PhoneImageGenOverride = {};
  if (typeof raw.traitsOverrideEnabled === 'boolean') out.traitsOverrideEnabled = raw.traitsOverrideEnabled;
  if (typeof raw.traitsTags === 'string') out.traitsTags = raw.traitsTags;
  if (typeof raw.traitsNatural === 'string') out.traitsNatural = raw.traitsNatural;
  if (typeof raw.referenceImageEnabled === 'boolean') out.referenceImageEnabled = raw.referenceImageEnabled;
  if (typeof raw.referenceImage === 'string') out.referenceImage = raw.referenceImage;
  if (typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)) out.updatedAt = raw.updatedAt;
  return Object.keys(out).length > 0 ? out : null;
}

function mapContacts(raw: unknown): CardContact[] {
  const contacts: CardContact[] = [];
  for (const item of toArray(raw)) {
    if (!isRecord(item)) continue;
    // roleCode 以“原数组顺序”为准；旧数据没有该字段，不写入旧对象，只写入新副本。
    const index = contacts.length;
    const contact: CardContact = {
      id: nonEmptyString(item.id) ?? `legacy-contact-${index + 1}`,
      name: asString(item.name),
      nickname: asString(item.nickname),
      avatar: asString(item.avatar),
      email: asString(item.email),
      chatBg: asString(item.chatBg),
      dynamicBg: asString(item.dynamicBg),
      onlineStyle: asString(item.onlineStyle),
      roleCode: FIRST_CONTACT_ROLE_CODE + index,
    };
    const imageGen = mapImageGen(item.imageGen);
    if (imageGen) contact.imageGen = imageGen;
    contacts.push(contact);
  }
  return contacts;
}

/**
 * 群成员：真实旧卡里 mainMembers 是姓名数组、otherMembers 是自由文本字符串；
 * 两者都原样保留（数组时过滤非字符串项），不把 "爸爸和妈妈" 强制拆成数组。
 */
function mapMembers(value: unknown): string | string[] {
  const parsed = parseJsonValue(value);
  if (typeof parsed === 'string') return parsed;
  if (Array.isArray(parsed)) {
    return parsed.filter((member): member is string => typeof member === 'string' && member !== '');
  }
  if (parsed === null || parsed === undefined) return [];
  if (typeof parsed === 'number' || typeof parsed === 'boolean') return String(parsed);
  return [];
}

function mapGroups(raw: unknown): CardGroup[] {
  const groups: CardGroup[] = [];
  for (const item of toArray(raw)) {
    if (!isRecord(item)) continue;
    const index = groups.length;
    groups.push({
      id: nonEmptyString(item.id) ?? `legacy-group-${index + 1}`,
      name: asString(item.name),
      avatar: asString(item.avatar),
      mainMembers: mapMembers(item.mainMembers),
      otherMembers: mapMembers(item.otherMembers),
      description: asString(item.description),
      chatBg: asString(item.chatBg),
    });
  }
  return groups;
}

function mapStringArray(raw: unknown): string[] {
  return toArray(raw).filter((item): item is string => typeof item === 'string' && item !== '');
}

function mapMusic(raw: unknown): PhoneMusic[] {
  const list: PhoneMusic[] = [];
  for (const item of toArray(raw)) {
    if (!isRecord(item)) continue;
    const url = asString(item.url);
    if (!url) continue;
    list.push({
      url,
      artist: asString(item.artist),
      title: asString(item.title),
    });
  }
  return list;
}

function mapFonts(raw: unknown): PhoneFont[] {
  const list: PhoneFont[] = [];
  for (const item of toArray(raw)) {
    if (!isRecord(item)) continue;
    const name = asString(item.name);
    const url = asString(item.url);
    if (!name && !url) continue;
    list.push({ name, url });
  }
  return list;
}

function mapStickerArray(raw: unknown): PhoneSticker[] {
  const list: PhoneSticker[] = [];
  for (const item of toArray(raw)) {
    if (!isRecord(item)) continue;
    const name = asString(item.name);
    const url = asString(item.url);
    if (!name && !url) continue;
    list.push({ name, url });
  }
  return list;
}

/**
 * 表情来源：`phone_stickers` 优先，`phone_sticker_library` 作为补充；
 * 按 name+url 去重后合并（真实卡两份内容相同 -> 245 个）。
 */
function mapStickers(variables: UnknownRecord): PhoneSticker[] {
  const primary = mapStickerArray(variables[LEGACY_VARIABLE_SOURCE.stickers]);
  const library = mapStickerArray(variables[LEGACY_VARIABLE_SOURCE.stickerLibrary]);
  const merged: PhoneSticker[] = [];
  const seen = new Set<string>();
  for (const sticker of [...primary, ...library]) {
    const key = `${sticker.name}\u0000${sticker.url}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(sticker);
  }
  return merged;
}

function mapMap(rawMap: unknown): PhoneMap {
  const parsed = parseJsonValue(rawMap);
  if (isRecord(parsed)) return cloneJsonValue(parsed) as PhoneMap;
  return { name: '', districts: [] };
}

function mapAssets(rawPhoneData: UnknownRecord, variables: UnknownRecord): PhoneAssets {
  return {
    backgrounds: mapStringArray(rawPhoneData.backgrounds),
    randomAvatars: mapStringArray(rawPhoneData.randomAvatars),
    music: mapMusic(rawPhoneData.music),
    fonts: mapFonts(rawPhoneData.fonts),
    stickers: mapStickers(variables),
    map: mapMap(rawPhoneData.map),
  };
}

/**
 * 从角色卡旧内置素材创建全新的 schemaVersion:1 状态（纯函数，不修改 character / 旧变量）。
 * - 旧 phone_data 缺失时返回安全默认（空 contacts/groups/assets，user 为 {{user}}）。
 * - 不读取 phone_message_store、聊天记录或任何旧运行态。
 * - 传 `now` 可固定 updatedAt（测试/迁移时间可控）。
 */
export function createInitialCardState(
  character?: TavernCharacter | null,
  now: number = Date.now(),
): CardState {
  const variables = readLegacyVariables(character);
  const phoneData = toRecord(variables[LEGACY_VARIABLE_SOURCE.phoneData]);

  return {
    schemaVersion: 1,
    profile: {
      user: mapUser(phoneData.user),
      contacts: mapContacts(phoneData.characters),
      groups: mapGroups(phoneData.groups),
    },
    assets: mapAssets(phoneData, variables),
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: Number.isFinite(now) ? now : Date.now(),
  };
}

function hasLegacySeed(character?: TavernCharacter | null): boolean {
  const variables = readLegacyVariables(character);
  const phoneData = parseJsonValue(variables[LEGACY_VARIABLE_SOURCE.phoneData]);
  if (isRecord(phoneData) && Object.keys(phoneData).length > 0) return true;
  return (
    mapStickerArray(variables[LEGACY_VARIABLE_SOURCE.stickers]).length > 0 ||
    mapStickerArray(variables[LEGACY_VARIABLE_SOURCE.stickerLibrary]).length > 0
  );
}

/**
 * 读取当前 live 角色对象上的小手机状态（同步、无网络写、无内存写）：
 * - `data.extensions.smallphone` 已存在且结构有效 -> 返回该对象本身，isNew=false。
 * - 不存在（或为 null/undefined）-> 用旧内置素材生成初始状态，isNew=true；不写入角色卡。
 * - 已存在但结构无效 / schemaVersion 不是 1 -> 抛出 CardStateError，避免自动迁移覆盖未知/损坏数据。
 *
 * 首次迁移不会自动保存；调用方展示后应调用 saveCardState(character, result.state)。
 */
export function loadCardState(character?: TavernCharacter | null): LoadedCardState {
  const existing = readSmallPhoneSlot(character);
  if (existing !== undefined && existing !== null) {
    if (!isSmallPhoneState(existing)) {
      throw new CardStateError(
        '角色卡中的 data.extensions.smallphone 结构无效或版本不受支持；为避免覆盖现有数据，已停止自动迁移。',
      );
    }
    return { state: existing, isNew: false, source: 'smallphone' };
  }

  const state = createInitialCardState(character);
  return {
    state,
    isNew: true,
    source: hasLegacySeed(character) ? 'legacy' : 'empty',
  };
}

/**
 * 哨兵协议（V0.2 §8）：深合并接口（merge-attributes）删不掉对象 key——服务端 deepMerge 只会
 * 递归合并已有键。保存层统一处理：对比「上次持久化的快照」，这次快照里被删除的普通对象键
 * 在网络请求里写成哨兵 `__@@UNSET@@__`（服务端见到才真正删除）；内存里的状态保持干净值。
 * 各模块继续用自然的对象模型（delete obj.key），无需感知哨兵。
 */
export const UNSET_SENTINEL = '__@@UNSET@@__';

type UnknownRecord2 = Record<string, unknown>;

function isPlainRecord(value: unknown): value is UnknownRecord2 {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 深拷贝 JSON 值（哨兵填充用，避免改动调用方状态）。 */
function deepCloneJson<T>(value: T): T {
  if (Array.isArray(value)) return value.map(item => deepCloneJson(item)) as unknown as T;
  if (isPlainRecord(value)) {
    const copy: UnknownRecord2 = {};
    for (const [key, item] of Object.entries(value)) copy[key] = deepCloneJson(item);
    return copy as T;
  }
  return value;
}

/**
 * 在 `next`（深拷贝后）里，把「上次快照有、这次没有」的普通对象键标成哨兵。
 * 只处理普通对象路径；数组整体替换（服务端 deepMerge 对数组直接覆盖，无需哨兵）。
 */
function withUnsetSentinels(next: unknown, previous: unknown): unknown {
  const cloned = deepCloneJson(next);
  const fill = (target: unknown, prev: unknown): void => {
    if (!isPlainRecord(target) || !isPlainRecord(prev)) return;
    for (const [key, prevValue] of Object.entries(prev)) {
      if (!(key in target)) {
        target[key] = UNSET_SENTINEL;
        continue;
      }
      const nextValue = (target as UnknownRecord2)[key];
      if (isPlainRecord(prevValue) && isPlainRecord(nextValue)) {
        fill(nextValue, prevValue);
      }
    }
  };
  fill(cloned, previous);
  return cloned;
}

/** 每个角色卡上次成功持久化的快照 JSON（avatar -> json），用于哨兵 diff。 */
const lastPersistedJsonByAvatar = new Map<string, string>();

/** 测试/换卡用：清掉快照记忆（下次保存不写哨兵）。 */
export function resetPersistedSnapshot(): void {
  lastPersistedJsonByAvatar.clear();
}

/**
 * 保存角色卡状态：
 * - 先基于传入 state 生成带新 updatedAt 的快照（严格大于旧值），经 adapter POST 到
 *   `/api/characters/merge-attributes`（avatar=character.avatar）；
 * - 网络请求里对「上次保存后删除的对象键」写入 `__@@UNSET@@__` 哨兵（V0.2 §8），
 *   内存/live 对象始终写入干净状态；
 * - 保存失败：不修改传入 state.updatedAt，也不修改 character 内存中的原状态，错误原样抛出。
 * - 保存成功：更新 state.updatedAt，并让 `character.data.extensions.smallphone` 指向传入的 state
 *   （保持调用方持有的对象就是 live 内存对象），返回同一个 state。
 *
 * 注意：请求只包含 smallphone 命名空间，旧 tavern_helper.variables 原地保留不动。
 *
 * 1.6.0 起消息总账属于聊天文件（`chat_metadata.smallphone`），不再属于角色卡。
 * 调用方（app/store）可传 `persistState`（去掉 messages 的副本）和
 * `unsetModuleKeys: ['messages']`：网络请求里把旧版误存的 `modules.messages`
 * 写成 `__@@UNSET@@__` 哨兵，让服务端真正删掉；内存/live 仍保留完整 state
 * （聊天级模块由 store 单独管理）。不传选项时行为与旧版完全一致。
 */
export interface SaveCardStateOptions {
  /** 真正持久化到角色卡的快照（默认就是传入的 state）。用于排除聊天级模块。 */
  persistState?: CardState;
  /** 网络请求里强制写哨兵删除的 module key（例如旧版留下的 messages）。 */
  unsetModuleKeys?: readonly string[];
}

export async function saveCardState(
  character: TavernCharacter | null | undefined,
  state: CardState,
  options: SaveCardStateOptions = {},
): Promise<CardState> {
  if (!character || typeof character !== 'object') {
    throw new CardStateError('保存小手机数据失败：当前没有可保存的角色。');
  }
  if (!isSmallPhoneState(state)) {
    throw new CardStateError('保存小手机数据失败：状态结构无效（需要 schemaVersion: 1）。');
  }
  const persistSource = options.persistState ?? state;
  if (persistSource !== state && !isSmallPhoneState(persistSource)) {
    throw new CardStateError('保存小手机数据失败：角色卡持久化快照结构无效（需要 schemaVersion: 1）。');
  }

  const previous = Number.isFinite(state.updatedAt) ? state.updatedAt : 0;
  const now = Date.now();
  const updatedAt = now > previous ? now : previous + 1;
  const snapshot: CardState = { ...persistSource, updatedAt };

  // 哨兵 diff：上次快照有、这次没有的对象键 → 网络请求里写哨兵；内存写干净状态。
  const avatarKey = typeof character.avatar === 'string' ? character.avatar : '';
  const prevJson = avatarKey !== '' ? lastPersistedJsonByAvatar.get(avatarKey) : undefined;
  let networkPayload: unknown = snapshot;
  if (prevJson !== undefined) {
    try {
      networkPayload = withUnsetSentinels(snapshot, JSON.parse(prevJson));
    } catch {
      networkPayload = snapshot;
    }
  }

  // 旧版把 messages 存在角色卡里：用哨兵让服务端在第一次保存时删除这个 key。
  if (Array.isArray(options.unsetModuleKeys) && options.unsetModuleKeys.length > 0) {
    const payloadRecord = networkPayload as Record<string, unknown>;
    const modules = isPlainRecord(payloadRecord.modules) ? { ...payloadRecord.modules } : {};
    for (const key of options.unsetModuleKeys) {
      if (typeof key === 'string' && key !== '') modules[key] = UNSET_SENTINEL;
    }
    networkPayload = { ...payloadRecord, modules };
  }

  // 失败会在这里抛出；此前不修改调用方 state 与 live character。
  await persistCardExtension(character, networkPayload, { memoryValue: snapshot });

  // 仅成功后才更新调用方对象与 live 引用。
  state.updatedAt = updatedAt;

  // adapter 已把 live 内存指向快照（干净值）。
  // 默认（不排除模块）：改回调用方持有的 state，避免两份对象；
  // 传了 persistState（排除聊天级模块）：live 角色卡保持干净快照，避免把聊天消息又当成角色卡数据加载。
  const liveValue = options.persistState ?? state;
  const data: TavernCharacterData = isRecord(character.data) ? character.data : {};
  const extensions: Record<string, any> = isRecord(data.extensions) ? data.extensions : {};
  extensions[SMALLPHONE_EXTENSION_KEY] = liveValue;
  data.extensions = extensions;
  character.data = data;

  if (avatarKey !== '') {
    try {
      lastPersistedJsonByAvatar.set(avatarKey, JSON.stringify(snapshot));
    } catch {
      // 快照序列化失败只影响下次哨兵 diff，不阻塞保存。
    }
  }

  return state;
}

/**
 * 读取某个模块的持久状态；未设置时返回 default（不写入）。
 * 模块具体 schema 由各模块自己决定，这里不做强约束。
 */
export function getModuleState<T>(state: CardState, moduleId: string, defaultValue: T): T {
  const modules = state?.modules;
  if (!isRecord(modules)) return defaultValue;
  const value = modules[moduleId];
  return value === undefined ? defaultValue : (value as T);
}

/** 设置某个模块的持久状态（只改内存 state；持久化由调用方稍后 saveCardState）。 */
export function setModuleState<T>(state: CardState, moduleId: string, value: T): void {
  if (!isRecord(state.modules)) state.modules = {};
  state.modules[moduleId] = value;
}

export interface ActiveCharacterChangeOptions {
  /**
   * 要监听的事件 key（CHAT_CHANGED）或原始事件名（chat_id_changed）。
   * 默认：['CHAT_CHANGED', 'CHARACTER_EDITED']。
   * CHAT_CHANGED 覆盖角色切换/聊天切换（含群聊）；CHARACTER_EDITED 允许当前卡被编辑后重新 load。
   */
  events?: readonly string[];
  /** 注册后是否立即用当前角色回调一次（默认 false）。 */
  immediate?: boolean;
}

export type ActiveCharacterChangeCallback = (character: TavernCharacter | null) => void;

/**
 * 订阅角色/聊天切换（以及当前角色卡编辑）：每次事件后重新读取 live 的 getActiveCharacter()，
 * 回调拿到当前角色或 null（群聊/无角色）。返回幂等的取消函数。
 *
 * 酒馆事件源不可用时不会抛错：会尝试逐个订阅，全部失败则返回空取消函数；
 * 调用方仍可以在初始化时直接 loadCardState(getActiveCharacter()) 读取。
 */
export function onActiveCharacterChange(
  callback: ActiveCharacterChangeCallback,
  options: ActiveCharacterChangeOptions = {},
): () => void {
  if (typeof callback !== 'function') return () => {};

  const eventNames =
    Array.isArray(options.events) && options.events.length > 0
      ? options.events.filter(name => typeof name === 'string' && name !== '')
      : ['CHAT_CHANGED', 'CHARACTER_EDITED'];

  const offs: Array<() => void> = [];
  for (const eventName of eventNames) {
    try {
      offs.push(
        onTavernEvent(eventName, () => {
          let character: TavernCharacter | null = null;
          try {
            character = getActiveCharacter();
          } catch {
            character = null;
          }
          callback(character);
        }),
      );
    } catch (error) {
      // 酒馆尚未就绪/无事件源：保持静默降级，绝不让订阅失败把插件初始化弄崩。
      console.warn(`[smallphone] 无法订阅酒馆事件 ${eventName}：`, error);
    }
  }

  let disposed = false;
  const unsubscribe = () => {
    if (disposed) return;
    disposed = true;
    for (const off of offs.splice(0)) {
      try {
        off();
      } catch {
        // 取消订阅失败不影响已释放状态。
      }
    }
  };

  if (options.immediate) {
    let character: TavernCharacter | null = null;
    try {
      character = getActiveCharacter();
    } catch {
      character = null;
    }
    try {
      callback(character);
    } catch (error) {
      console.error('[smallphone] onActiveCharacterChange 立即回调失败：', error);
    }
  }

  return unsubscribe;
}
