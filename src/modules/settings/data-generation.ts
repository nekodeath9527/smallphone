/**
 * 「用户数据」子页 · AI 生成数据（1.1.0 · task-15）
 *
 * 对齐旧版 V6.19 UserSettings 的「AI 生成数据」（legacy L46220 G 函数生成 + L46079 Y 合并函数），
 * 但比旧版安全：
 * - 生成：view 'data'（格式指导自动取「设置 → 预设配置 → 自动填充」的 `formatGuide.data`），
 *   输出契约是**单个 JSON 对象** {user, characters, groups, randomAvatars, backgrounds, music, map, fonts}；
 *   人物名必须中性虚拟、禁止编造真实人名。
 * - 合并：`mergeGeneratedData` 按姓名安全合并 —— 同名（姓名或网名相同）联系人 / 同名群聊
 *   只补空缺字段（保留本地 avatar / roleCode / id / email / onlineStyle 等已有值）；新名字追加
 *   （联系人 roleCode 用最小未用码 01–FF，id 生成 `contact-…`）；素材按 URL / 名称去重追加；
 *   本地地图已有数据（districts 非空）时保留本地；user 只补空字段。**绝不删除本地条目**。
 *
 * 分层：本文件是纯数据层（除只读 phoneStore 外不碰 Vue / DOM，不做保存）。
 * UserPage 负责预览（对克隆 state 先跑一遍 merge）与确认后的真实合并 + scheduleSave()。
 */
import { phoneStore } from '../../app/store';
import type { CardState } from '../../core/card-state';
import {
  callExternalAi,
  extractJsonPayload,
  isExternalAiConfigured,
  type ExternalAiFetch,
} from '../../platform/external-ai';
import { normalizeMemberList, nextRoleCode, readUserName, withUserFirst } from './character-editor';
import { isSafeAudioUrl, isValidImageUrl } from './library-editor';
import { isSafeFontUrl } from './user-model';
import { asArray, asRecord, str } from './state-read';

/** 旧版视图 key：FORMAT_GUIDE_KEYS 之一（「数据」）。 */
export const DATA_GENERATION_VIEW = 'data';

export const DATA_GENERATION_NOT_CONFIGURED_NOTICE =
  '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
export const DATA_GENERATION_PARSE_FAILED_NOTICE =
  'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';
export const DATA_GENERATION_EMPTY_NOTICE =
  'AI 返回的数据为空或结构不合法，没有可合并的内容。';

const SYSTEM_HINT =
  '你是小手机 App 的手机数据生成器，为离线手机生成贴合当前剧情的虚拟数据。'
  + '只输出一个 JSON 对象，不要输出任何解释文字。人物名必须使用中性虚拟网名，禁止编造真实人名。';

const GENERATION_TIMEOUT_MS = 45_000;

/** user 上允许由 AI 补空的可编辑字段（与 user-model 的可编辑字段一致）。 */
const USER_FIELDS = [
  'name', 'id', 'nickname', 'email', 'bio', 'state', 'phoneBg', 'chatListBg', 'font', 'avatar',
] as const;

export type GeneratedUserKey = (typeof USER_FIELDS)[number];

/** 同名联系人允许「本地为空时补全」的字段；id / roleCode / imageGen 永远保留本地。 */
const CONTACT_FILL_FIELDS = ['nickname', 'email', 'avatar', 'chatBg', 'dynamicBg', 'onlineStyle'] as const;

/* --------------------------------------------------------------------------
 * 生成结果的规范化形状（AI 的原始 JSON 一律先整理成这里，再进入合并）
 * ------------------------------------------------------------------------ */

export interface GeneratedUserPatch {
  name: string;
  id: string;
  nickname: string;
  email: string;
  bio: string;
  state: string;
  phoneBg: string;
  chatListBg: string;
  font: string;
  avatar: string;
}

export interface GeneratedContact {
  name: string;
  nickname: string;
  avatar: string;
  email: string;
  chatBg: string;
  dynamicBg: string;
  onlineStyle: string;
}

export interface GeneratedGroup {
  name: string;
  avatar: string;
  mainMembers: string[];
  otherMembers: string;
  description: string;
  chatBg: string;
}

export interface GeneratedMusic {
  url: string;
  title: string;
  artist: string;
}

export interface GeneratedFont {
  name: string;
  url: string;
}

export interface GeneratedPhoneData {
  user: GeneratedUserPatch;
  characters: GeneratedContact[];
  groups: GeneratedGroup[];
  randomAvatars: string[];
  backgrounds: string[];
  music: GeneratedMusic[];
  fonts: GeneratedFont[];
  /** 规范化后的地图对象（必须有 name 或 districts 才保留）；null 表示 AI 没有生成可用地图。 */
  map: Record<string, unknown> | null;
}

/* --------------------------------------------------------------------------
 * 合并结果（同时充当 UI 预览：先对克隆 state 跑一遍即为「将要发生的改动」）
 * ------------------------------------------------------------------------ */

export interface DataMergeContactChange {
  name: string;
  action: 'add' | 'update';
}

export interface DataMergeGroupChange {
  name: string;
  action: 'add' | 'update';
}

export interface DataMergePreview {
  /** 将新增 / 更新的联系人（按生成顺序）。 */
  changedContacts: DataMergeContactChange[];
  /** 将新增 / 更新的群聊。 */
  changedGroups: DataMergeGroupChange[];
  addedAvatars: string[];
  addedBackgrounds: string[];
  addedMusic: GeneratedMusic[];
  addedFonts: GeneratedFont[];
  /** user 上真正被补全的字段名。 */
  changedUserFields: GeneratedUserKey[];
  /** 本地没有地图数据（districts 为空）时采用 AI 地图为 true。 */
  mapUpdated: boolean;
}

export interface GeneratePhoneDataOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
}

export interface MergeGeneratedDataOptions {
  /** 生成新条目 id 用的当前时间（测试可固定）；缺省 Date.now()。 */
  now?: number;
}

export interface PhoneDataGenerationResult {
  ok: boolean;
  /** 成功时的规范化生成数据（确认合并时再次交给 mergeGeneratedData）。 */
  data?: GeneratedPhoneData;
  /** 成功时的合并预览（基于克隆 state 计算过一遍，state 本身未被修改）。 */
  preview?: DataMergePreview;
  error?: string;
}

/* --------------------------------------------------------------------------
 * 内部小工具
 * ------------------------------------------------------------------------ */

function textOf(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function uniqueId(base: string, used: Set<string>): string {
  if (!used.has(base)) return base;
  let suffix = 2;
  while (used.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

function cloneForPreview(state: unknown): unknown {
  try {
    return JSON.parse(JSON.stringify(state)) as unknown;
  } catch {
    return null;
  }
}

/* --------------------------------------------------------------------------
 * AI 原始返回 → 规范化 GeneratedPhoneData
 * ------------------------------------------------------------------------ */

/** 兼容旧版包装：{phone_data: …} / {phoneData: …} 一律展开；其余按顶层对象处理。 */
function unwrapPhoneData(payload: unknown): Record<string, unknown> {
  const record = asRecord(payload);
  for (const key of ['phone_data', 'phoneData'] as const) {
    const inner = record[key];
    if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
      return inner as Record<string, unknown>;
    }
  }
  return record;
}

function normalizeGeneratedUser(raw: unknown): GeneratedUserPatch {
  const record = asRecord(raw);
  const out = {
    name: '', id: '', nickname: '', email: '', bio: '',
    state: '', phoneBg: '', chatListBg: '', font: '', avatar: '',
  } as GeneratedUserPatch;
  for (const key of USER_FIELDS) {
    out[key] = textOf(record[key]);
  }
  // 用户侧的图片字段只接受合法图链（非法链接清空，合并时不会写入）。
  for (const key of ['avatar', 'phoneBg', 'chatListBg'] as const) {
    if (out[key] !== '' && !isValidImageUrl(out[key])) out[key] = '';
  }
  return out;
}

/** 联系人 / 群聊侧的图片字段：非法链接清空（保留条目本身）。 */
function safeImageField(value: string): string {
  return value !== '' && !isValidImageUrl(value) ? '' : value;
}

function normalizeGeneratedCharacters(raw: unknown): GeneratedContact[] {
  const out: GeneratedContact[] = [];
  const seen = new Set<string>();
  for (const item of asArray(raw)) {
    const record = asRecord(item);
    const name = textOf(record.name);
    if (name === '' || seen.has(name)) continue;
    seen.add(name);
    out.push({
      name,
      nickname: textOf(record.nickname),
      avatar: safeImageField(textOf(record.avatar)),
      email: textOf(record.email),
      chatBg: safeImageField(textOf(record.chatBg)),
      dynamicBg: safeImageField(textOf(record.dynamicBg)),
      onlineStyle: textOf(record.onlineStyle),
    });
  }
  return out;
}

function normalizeGeneratedGroups(raw: unknown): GeneratedGroup[] {
  const out: GeneratedGroup[] = [];
  const seen = new Set<string>();
  for (const item of asArray(raw)) {
    const record = asRecord(item);
    const name = textOf(record.name);
    if (name === '' || seen.has(name)) continue;
    seen.add(name);
    const otherRaw = record.otherMembers;
    out.push({
      name,
      avatar: safeImageField(textOf(record.avatar)),
      mainMembers: normalizeMemberList(record.mainMembers),
      otherMembers: Array.isArray(otherRaw)
        ? otherRaw.filter((member): member is string => typeof member === 'string' && member.trim() !== '')
          .map(member => member.trim())
          .join('、')
        : textOf(otherRaw),
      description: textOf(record.description),
      chatBg: safeImageField(textOf(record.chatBg)),
    });
  }
  return out;
}

function normalizeUrlList(raw: unknown, isValid: (url: unknown) => boolean): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of asArray(raw)) {
    if (typeof item !== 'string') continue;
    const url = item.trim();
    if (url === '' || seen.has(url) || !isValid(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

function normalizeGeneratedMusic(raw: unknown): GeneratedMusic[] {
  const out: GeneratedMusic[] = [];
  const seen = new Set<string>();
  for (const item of asArray(raw)) {
    const record = asRecord(item);
    const url = textOf(record.url);
    if (url === '' || seen.has(url) || !isSafeAudioUrl(url)) continue;
    seen.add(url);
    out.push({ url, title: textOf(record.title), artist: textOf(record.artist) });
  }
  return out;
}

function normalizeGeneratedFonts(raw: unknown): GeneratedFont[] {
  const out: GeneratedFont[] = [];
  const seen = new Set<string>();
  for (const item of asArray(raw)) {
    const record = asRecord(item);
    const name = textOf(record.name);
    const url = textOf(record.url);
    if (name === '' || url === '' || seen.has(name) || !isSafeFontUrl(url)) continue;
    seen.add(name);
    out.push({ name, url });
  }
  return out;
}

function normalizeGeneratedMap(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const record = raw as Record<string, unknown>;
  const hasName = textOf(record.name) !== '';
  const hasDistricts = Array.isArray(record.districts);
  if (!hasName && !hasDistricts) return null;
  return record;
}

/** 把 AI 原始 JSON 整理成可合并的形状（兼容 {phone_data:…} 旧包装）；无名字符 / 非法链接一律丢弃，不抛错。 */
export function normalizeGeneratedData(root: unknown): GeneratedPhoneData {
  const record = asRecord(unwrapPhoneData(root));
  return {
    user: normalizeGeneratedUser(record.user),
    characters: normalizeGeneratedCharacters(record.characters),
    groups: normalizeGeneratedGroups(record.groups),
    randomAvatars: normalizeUrlList(record.randomAvatars, isValidImageUrl),
    backgrounds: normalizeUrlList(record.backgrounds, isValidImageUrl),
    music: normalizeGeneratedMusic(record.music),
    fonts: normalizeGeneratedFonts(record.fonts),
    map: normalizeGeneratedMap(record.map),
  };
}

function hasAnyContent(data: GeneratedPhoneData): boolean {
  return data.characters.length > 0
    || data.groups.length > 0
    || data.randomAvatars.length > 0
    || data.backgrounds.length > 0
    || data.music.length > 0
    || data.fonts.length > 0
    || data.map !== null
    || USER_FIELDS.some(key => data.user[key] !== '');
}

/* --------------------------------------------------------------------------
 * 按姓名安全合并（纯函数：只就地修改传入的 state，不保存、不读全局）
 * ------------------------------------------------------------------------ */

function emptyPreview(): DataMergePreview {
  return {
    changedContacts: [],
    changedGroups: [],
    addedAvatars: [],
    addedBackgrounds: [],
    addedMusic: [],
    addedFonts: [],
    changedUserFields: [],
    mapUpdated: false,
  };
}

function ensureAssetsRecord(root: Record<string, unknown>): Record<string, unknown> {
  const existing = root.assets;
  if (!existing || typeof existing !== 'object' || Array.isArray(existing)) {
    const created: Record<string, unknown> = {};
    root.assets = created;
    return created;
  }
  return existing as Record<string, unknown>;
}

function ensureAssetArray(assets: Record<string, unknown>, key: string): unknown[] {
  if (!Array.isArray(assets[key])) assets[key] = [];
  return assets[key] as unknown[];
}

/**
 * 把 AI 生成的数据按姓名安全合并进角色卡状态（就地修改）。
 * - 同名（姓名或网名）联系人 / 同名群聊：只补本地为空的字段，已有值（含头像、角色码、id）一律保留；
 * - 新名字：追加（联系人 roleCode 取最小未用码 01–FF，id 生成 `contact-…` / `group-…`）；
 * - 素材（头像 / 背景 / 音乐 / 字体）：按 URL / 名称去重后追加；
 * - 地图：本地 districts 非空 → 保留本地；否则采用 AI 地图；
 * - user：只补空字段；
 * - **绝不删除本地已有条目**。state 不可用时返回空预览、不抛错。
 */
export function mergeGeneratedData(
  state: CardState | null | undefined,
  generated: GeneratedPhoneData,
  options: MergeGeneratedDataOptions = {},
): DataMergePreview {
  const preview = emptyPreview();
  if (!state || typeof state !== 'object' || !generated || typeof generated !== 'object') return preview;
  const root = state as unknown as Record<string, unknown>;

  let profile = root.profile;
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
    profile = {};
    root.profile = profile;
  }
  const profileRecord = profile as Record<string, unknown>;
  if (!profileRecord.user || typeof profileRecord.user !== 'object' || Array.isArray(profileRecord.user)) {
    profileRecord.user = {};
  }
  if (!Array.isArray(profileRecord.contacts)) profileRecord.contacts = [];
  if (!Array.isArray(profileRecord.groups)) profileRecord.groups = [];
  const user = profileRecord.user as Record<string, unknown>;
  const contacts = profileRecord.contacts as unknown[];
  const groups = profileRecord.groups as unknown[];

  // 1. user：只补空字段，不改已有值。
  for (const key of USER_FIELDS) {
    const next = generated.user[key];
    if (next === '' || str(user[key]).trim() !== '') continue;
    user[key] = next;
    preview.changedUserFields.push(key);
  }

  // 2. 联系人：按姓名 / 网名匹配（先到先得），同名补空、新名追加。
  const contactByKey = new Map<string, Record<string, unknown>>();
  for (const raw of contacts) {
    const record = asRecord(raw);
    for (const key of [str(record.name).trim(), str(record.nickname).trim()]) {
      if (key !== '' && !contactByKey.has(key)) contactByKey.set(key, record);
    }
  }
  const usedContactIds = new Set(contacts.map(item => str(asRecord(item).id)));
  const now = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  for (const generatedContact of generated.characters) {
    const name = generatedContact.name;
    if (name === '') continue;
    const existing = contactByKey.get(name);
    if (existing) {
      let changed = false;
      for (const field of CONTACT_FILL_FIELDS) {
        const next = generatedContact[field];
        if (next === '' || str(existing[field]).trim() !== '') continue;
        existing[field] = next;
        changed = true;
      }
      if (changed) {
        preview.changedContacts.push({ name: str(existing.name).trim() || name, action: 'update' });
      }
      continue;
    }
    const roleCode = nextRoleCode(contacts);
    if (roleCode === null) break; // 角色码（01–FF）用尽：停止新增，绝不覆盖或删除已有数据。
    const id = uniqueId(`contact-${now}`, usedContactIds);
    usedContactIds.add(id);
    const contact: Record<string, unknown> = {
      id,
      name,
      nickname: generatedContact.nickname,
      avatar: generatedContact.avatar,
      email: generatedContact.email,
      chatBg: generatedContact.chatBg,
      dynamicBg: generatedContact.dynamicBg,
      onlineStyle: generatedContact.onlineStyle,
      roleCode,
    };
    contacts.push(contact);
    for (const key of [name, generatedContact.nickname]) {
      if (key !== '' && !contactByKey.has(key)) contactByKey.set(key, contact);
    }
    preview.changedContacts.push({ name, action: 'add' });
  }

  // 3. 群聊：同名合并 mainMembers（保留原顺序 + 追加新姓名），其余只补空；新群追加。
  const userName = readUserName(state);
  const groupByName = new Map<string, Record<string, unknown>>();
  for (const raw of groups) {
    const record = asRecord(raw);
    const name = str(record.name).trim();
    if (name !== '' && !groupByName.has(name)) groupByName.set(name, record);
  }
  const usedGroupIds = new Set(groups.map(item => str(asRecord(item).id)));
  for (const generatedGroup of generated.groups) {
    const name = generatedGroup.name;
    if (name === '') continue;
    const existing = groupByName.get(name);
    if (existing) {
      let changed = false;
      const members = normalizeMemberList(existing.mainMembers);
      let membersChanged = false;
      for (const member of generatedGroup.mainMembers) {
        if (members.includes(member)) continue;
        members.push(member);
        membersChanged = true;
      }
      if (membersChanged) {
        existing.mainMembers = members;
        changed = true;
      }
      for (const field of ['avatar', 'description', 'chatBg'] as const) {
        const next = generatedGroup[field];
        if (next === '' || str(existing[field]).trim() !== '') continue;
        existing[field] = next;
        changed = true;
      }
      if (generatedGroup.otherMembers !== '' && str(existing.otherMembers).trim() === '') {
        existing.otherMembers = generatedGroup.otherMembers;
        changed = true;
      }
      if (changed) preview.changedGroups.push({ name, action: 'update' });
      continue;
    }
    const id = uniqueId(`group-${now}`, usedGroupIds);
    usedGroupIds.add(id);
    const group: Record<string, unknown> = {
      id,
      name,
      avatar: generatedGroup.avatar,
      // 与角色页新增群一致：用户固定在重要人物第一位。
      mainMembers: withUserFirst(generatedGroup.mainMembers, userName),
      otherMembers: generatedGroup.otherMembers,
      description: generatedGroup.description,
      chatBg: generatedGroup.chatBg,
    };
    groups.push(group);
    groupByName.set(name, group);
    preview.changedGroups.push({ name, action: 'add' });
  }

  // 4. 素材库：头像 / 背景 / 音乐 / 字体，全部去重追加（绝不删除已有项）。
  const assets = ensureAssetsRecord(root);
  const appendUrls = (key: 'randomAvatars' | 'backgrounds', incoming: string[], bucket: string[]): void => {
    const list = ensureAssetArray(assets, key);
    const existing = new Set(
      list
        .filter((item): item is string => typeof item === 'string' && item.trim() !== '')
        .map(item => item.trim()),
    );
    for (const url of incoming) {
      if (existing.has(url)) continue;
      existing.add(url);
      list.push(url);
      bucket.push(url);
    }
  };
  appendUrls('randomAvatars', generated.randomAvatars, preview.addedAvatars);
  appendUrls('backgrounds', generated.backgrounds, preview.addedBackgrounds);

  const musicList = ensureAssetArray(assets, 'music');
  const musicUrls = new Set(
    musicList.map(item => str(asRecord(item).url).trim()).filter(url => url !== ''),
  );
  for (const track of generated.music) {
    if (musicUrls.has(track.url)) continue;
    musicUrls.add(track.url);
    musicList.push({ url: track.url, title: track.title, artist: track.artist });
    preview.addedMusic.push({ url: track.url, title: track.title, artist: track.artist });
  }

  const fontList = ensureAssetArray(assets, 'fonts');
  const fontNames = new Set(
    fontList.map(item => str(asRecord(item).name).trim()).filter(name => name !== ''),
  );
  for (const font of generated.fonts) {
    if (font.name === '' || fontNames.has(font.name)) continue;
    fontNames.add(font.name);
    fontList.push({ name: font.name, url: font.url });
    preview.addedFonts.push({ name: font.name, url: font.url });
  }

  // 5. 地图：本地已有（districts 非空）→ 保留本地；本地为空 → AI 地图作 fallback。
  if (generated.map) {
    const localMap = asRecord(assets.map);
    const localDistricts = Array.isArray(localMap.districts) ? localMap.districts : [];
    if (localDistricts.length === 0) {
      assets.map = generated.map;
      preview.mapUpdated = true;
    }
  }

  return preview;
}

/* --------------------------------------------------------------------------
 * 生成（view 'data'）：user 提示 + 输出契约 → JSON → 规范化 + 克隆预览
 * ------------------------------------------------------------------------ */

function buildUserPrompt(state: unknown, userRequirements: string): string {
  const profile = asRecord(asRecord(state).profile);
  const user = asRecord(profile.user);
  const contactNames: string[] = [];
  for (const item of asArray(profile.contacts)) {
    const record = asRecord(item);
    const name = str(record.name).trim();
    const nickname = str(record.nickname).trim();
    const label = nickname !== '' && nickname !== name ? `${name}（网名：${nickname}）` : name;
    if (label !== '' && !contactNames.includes(label)) contactNames.push(label);
    if (contactNames.length >= 30) break;
  }
  const groupNames: string[] = [];
  for (const item of asArray(profile.groups)) {
    const name = str(asRecord(item).name).trim();
    if (name !== '' && !groupNames.includes(name)) groupNames.push(name);
    if (groupNames.length >= 20) break;
  }
  const assets = asRecord(asRecord(state).assets);
  const countOf = (key: string): number => asArray(assets[key]).length;
  const requirement = userRequirements.trim();
  return [
    '任务：为小手机生成 / 补充手机数据（用户资料、联系人、群聊、素材库）。生成结果会与本地数据按姓名安全合并：同名（姓名或网名相同）联系人与群聊只会补全空缺字段，绝不覆盖或删除本地已有内容。',
    requirement !== '' ? `用户要求：${requirement}` : '用户要求：无（请按当前剧情合理补充）',
    '现有数据（在此基础上补充，可新增人物与群聊）：',
    `- 当前用户：姓名 ${str(user.name).trim() || '（空)'}，网名 ${str(user.nickname).trim() || '（空）'}`,
    `- 现有联系人：${contactNames.length > 0 ? contactNames.join('、') : '无'}`,
    `- 现有群聊：${groupNames.length > 0 ? groupNames.join('、') : '无'}`,
    `- 素材库：头像 ${countOf('randomAvatars')} 张、背景 ${countOf('backgrounds')} 张、音乐 ${countOf('music')} 首、字体 ${countOf('fonts')} 个`,
    '输出契约：只输出一个 JSON 对象，不要输出解释文字；所有字段都可以省略（省略表示不生成该部分）。形状：',
    '{"user":{"nickname":"","email":"","bio":"","state":"","avatar":"https://…","phoneBg":"https://…","chatListBg":"https://…","font":""},"characters":[{"name":"必填","nickname":"","avatar":"https://…","email":"","onlineStyle":"聊天人设风格","chatBg":"https://…","dynamicBg":"https://…"}],"groups":[{"name":"必填","avatar":"https://…","mainMembers":["姓名"],"otherMembers":"","description":"","chatBg":"https://…"}],"randomAvatars":["https://…"],"backgrounds":["https://…"],"music":[{"url":"https://…","title":"","artist":""}],"map":{"name":"","districts":[]},"fonts":[{"name":"","url":"https://…css"}]}',
    '人物名要求：优先使用上面列出的现有联系人姓名 / 网名；新人物使用贴合剧情的中性虚拟网名，禁止编造真实人名（明星、公众人物等）。',
    '链接要求：头像 / 背景 / 音乐 / 字体必须是真实可访问的 https:// 链接（图片也可以是 data:image/…）；没有把握的字段直接省略。',
  ].join('\n');
}

/**
 * 「AI 生成数据」：外部 AI（view 'data'）按用户要求生成手机数据。
 * 成功返回规范化数据 + 合并预览（预览基于克隆 state 计算，本函数**不修改任何状态**；
 * 真正写入由调用方在用户确认后调用 mergeGeneratedData + scheduleSave）。
 * 失败（未配置 / 网络 / 坏 JSON / 结构非法）返回可读 error，不抛异常。
 */
export async function generatePhoneData(
  userRequirements: string,
  options: GeneratePhoneDataOptions = {},
): Promise<PhoneDataGenerationResult> {
  const state = phoneStore.state;
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，请先进入一张角色卡后再打开设置。' };
  }
  if (!isExternalAiConfigured(DATA_GENERATION_VIEW)) {
    return { ok: false, error: DATA_GENERATION_NOT_CONFIGURED_NOTICE };
  }
  const result = await callExternalAi({
    view: DATA_GENERATION_VIEW,
    user: buildUserPrompt(state, userRequirements),
    system: SYSTEM_HINT,
    timeoutMs: GENERATION_TIMEOUT_MS,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) {
    return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  }
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: DATA_GENERATION_PARSE_FAILED_NOTICE };
  }
  const data = normalizeGeneratedData(unwrapPhoneData(payload));
  if (!hasAnyContent(data)) {
    return { ok: false, error: DATA_GENERATION_EMPTY_NOTICE };
  }
  const previewState = cloneForPreview(state);
  const preview = mergeGeneratedData(previewState as CardState, data);
  return { ok: true, data, preview };
}
