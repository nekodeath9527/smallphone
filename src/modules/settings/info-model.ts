/**
 * 「新版不调外部 API」类设置子页的只读信息模型（纯函数，不依赖 Vue / DOM）。
 *
 * 这些页对应旧版 8 API 配置 / 9 绘图配置 / 10 预设配置 / 11 世界书管理 /
 * 12 插入世界书提示词 / 13 自动回复。旧版全部依赖酒馆之外的东西：
 * - 8/9/13 依赖**外部 AI API / 绘图 API**（自填 URL + Key，直接 fetch）；
 * - 10 依赖**外部 AI 的预填充提示词**（每视图一条预设）；
 * - 11/12/13 依赖**酒馆助手世界书 API**（`getWorldbook` / `createWorldbookEntries`）
 *   与聊天变量写入。
 *
 * 新版是既定架构边界：**只由酒馆自己的当前模型生成内容，不 fetch 任何外部端点，
 * 不写世界书、不写聊天变量**。所以这些页不做假输入框 / 假保存按钮，只如实展示
 * 当前实际生效的配置来源，并给出去哪改的入口。这里负责把这些「实际生效的数据」
 * 从角色卡读出来。
 */
import { asArray, asRecord, nonEmpty, num, readAssets, readModule, readProfile, str } from './state-read';

/** 新版所有子页统一引用的架构说明（UI 与测试共用同一份文案，避免两处漂移）。 */
export const NO_EXTERNAL_API_NOTE =
  '新版不调用任何外部 AI / 绘图 API：内容全部由酒馆当前模型写出，插件只负责解析与展示。';

export const NO_WORLDBOOK_NOTE =
  '新版不读写世界书、不写聊天变量：提示词只用酒馆原生 setExtensionPrompt 注入。';

/** 提示词注入的固定参数（`src/modules/prompts/inject.ts` / `src/app/app-prompt.ts` 的常量）。 */
export const PROMPT_INJECTION_FACTS = {
  mainKey: 'smallphone',
  appsKey: 'smallphone_apps',
  position: 'IN_CHAT（插在对话末尾附近）',
  depth: 5,
  role: 'SYSTEM（旁白，不当成角色发言）',
} as const;

export interface InfoRow {
  key: string;
  label: string;
  value: string;
  /** 备注（灰色小字）。 */
  hint?: string;
}

/* -------------------------------------------------------------------------- */
/* 8 · API 配置                                                               */
/* -------------------------------------------------------------------------- */

export interface ApiInfoView {
  /** 新版实际的生成入口描述（只有一条）。 */
  generationEntry: string;
  /** 外部 API 调用数（恒为 0，用于 UI 上的「0 处」证据）。 */
  externalApiCalls: number;
  /** 提示词注入是否开启（`settings.enabledModules.prompts !== false`）。 */
  promptInjectionEnabled: boolean;
  /** 可引用编号上限（`state.modules.prompts.referenceLimit`，默认 20）。 */
  referenceLimit: number;
  /** 角色卡数据规模（提示词就是把这些喂给酒馆模型）。 */
  contactCount: number;
  groupCount: number;
  messageCount: number;
  rows: InfoRow[];
}

export function buildApiInfoView(state: unknown): ApiInfoView {
  const profile = readProfile(state);
  const prompts = readModule(state, 'prompts');
  const messages = readModule(state, 'messages');
  const settings = asRecord(asRecord(state).settings);
  const toggles = asRecord(settings.enabledModules);
  const contactCount = asArray(profile.contacts).length;
  const groupCount = asArray(profile.groups).length;
  const messageCount = asArray(messages.records).length;
  const referenceLimit = num(prompts.referenceLimit, 20);
  const promptInjectionEnabled = toggles.prompts !== false;
  return {
    generationEntry: '酒馆当前使用的模型与预设（由 SillyTavern 自己管理）',
    externalApiCalls: 0,
    promptInjectionEnabled,
    referenceLimit: referenceLimit > 0 ? Math.floor(referenceLimit) : 20,
    contactCount,
    groupCount,
    messageCount,
    rows: [
      {
        key: 'entry',
        label: '生成入口',
        value: '酒馆当前模型',
        hint: '插件不发请求、不保存 Key；模型 / 温度 / 上下文全部在酒馆里设置',
      },
      {
        key: 'prompt',
        label: '提示词注入',
        value: promptInjectionEnabled ? '已开启' : '已关闭',
        hint: `固定 key ${PROMPT_INJECTION_FACTS.mainKey} · ${PROMPT_INJECTION_FACTS.position} · depth ${PROMPT_INJECTION_FACTS.depth}`,
      },
      { key: 'reference', label: '可引用编号上限', value: `${referenceLimit > 0 ? Math.floor(referenceLimit) : 20} 条` },
      { key: 'contacts', label: '联系人', value: `${contactCount} 个` },
      { key: 'groups', label: '群聊', value: `${groupCount} 个` },
      { key: 'messages', label: '已入库消息', value: `${messageCount} 条` },
      {
        key: 'external',
        label: '外部 API 调用',
        value: '0 处',
        hint: '旧版的主/副 API、逐视图模型选择在新版没有对应实现（也不需要）',
      },
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* 9 · 绘图配置                                                               */
/* -------------------------------------------------------------------------- */

export interface ImageGenInfoView {
  externalImageApiCalls: number;
  backgroundCount: number;
  randomAvatarCount: number;
  stickerCount: number;
  /** 相机模块本地「拍摄」的照片数（本地 Canvas 矢量插画，不是 AI 生图）。 */
  cameraPhotoCount: number;
  /** 直播模块里带封面的房间数（封面 URL 来自 AI 内容块 / 角色卡，不是生图接口）。 */
  liveCoverCount: number;
  rows: InfoRow[];
}

export function buildImageGenInfoView(state: unknown): ImageGenInfoView {
  const assets = readAssets(state);
  const photos = asArray(readModule(state, 'camera').photos);
  const rooms = asArray(readModule(state, 'live').rooms);
  const backgroundCount = asArray(assets.backgrounds).filter(item => typeof item === 'string' && item !== '').length;
  const randomAvatarCount = asArray(assets.randomAvatars).filter(item => typeof item === 'string' && item !== '').length;
  const stickerCount = asArray(assets.stickers).filter(item => asRecord(item).url !== undefined).length;
  const liveCoverCount = rooms.filter(room => nonEmpty(asRecord(room).cover) !== '').length;
  return {
    externalImageApiCalls: 0,
    backgroundCount,
    randomAvatarCount,
    stickerCount,
    cameraPhotoCount: photos.length,
    liveCoverCount,
    rows: [
      {
        key: 'source',
        label: '图片来源',
        value: '角色卡自带素材 + AI 内容块里的图片地址',
        hint: '旧版的 NovelAI / OpenAI / Gemini 生图地址与密钥在新版没有对应实现',
      },
      { key: 'avatars', label: '随机头像（角色卡）', value: `${randomAvatarCount} 张` },
      { key: 'backgrounds', label: '背景（角色卡）', value: `${backgroundCount} 张` },
      { key: 'stickers', label: '表情包（角色卡）', value: `${stickerCount} 个` },
      {
        key: 'camera',
        label: '相机照片',
        value: `${photos.length} 张`,
        hint: '相机是本地矢量插画（SceneArt）+ 配文，不调用任何生图接口',
      },
      {
        key: 'live',
        label: '直播封面',
        value: `${liveCoverCount} 间有封面`,
        hint: '封面地址来自 AI 内容块或角色卡，插件不会去生成',
      },
      { key: 'external', label: '外部绘图 API 调用', value: '0 处' },
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* 10 · 预设配置                                                              */
/* -------------------------------------------------------------------------- */

export interface PresetInfoView {
  hasCustomMain: boolean;
  hasCustomNote: boolean;
  mainChars: number;
  noteChars: number;
  referenceLimit: number;
  /** 自定义内容的保存时间（0 = 没保存过）。 */
  updatedAt: number;
  rows: InfoRow[];
}

export function buildPresetInfoView(state: unknown): PresetInfoView {
  const prompts = readModule(state, 'prompts');
  const mainText = str(prompts.mainText);
  const noteText = str(prompts.noteText);
  const referenceLimit = num(prompts.referenceLimit, 20);
  const updatedAt = num(prompts.updatedAt, 0);
  const hasCustomMain = mainText.trim() !== '';
  const hasCustomNote = noteText.trim() !== '';
  return {
    hasCustomMain,
    hasCustomNote,
    mainChars: Array.from(mainText).length,
    noteChars: Array.from(noteText).length,
    referenceLimit: referenceLimit > 0 ? Math.floor(referenceLimit) : 20,
    updatedAt,
    rows: [
      {
        key: 'main',
        label: '主提示词',
        value: hasCustomMain ? `自定义（${Array.from(mainText).length} 字）` : '内置自动生成',
        hint: '旧版「预设下拉 + 提示词块」在新版合并为「提示词」模块里的两段文本',
      },
      {
        key: 'note',
        label: '附加约束',
        value: hasCustomNote ? `自定义（${Array.from(noteText).length} 字）` : '内置默认',
      },
      { key: 'reference', label: '可引用编号上限', value: `${referenceLimit > 0 ? Math.floor(referenceLimit) : 20} 条` },
      {
        key: 'updated',
        label: '上次保存',
        value: updatedAt > 0 ? new Date(updatedAt).toLocaleString() : '从未自定义',
      },
      {
        key: 'preset',
        label: '多套预设',
        value: '新版不支持多套',
        hint: '每张角色卡只有一套提示词（自定义优先，清空即回默认），不写外部存储',
      },
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* 11 · 世界书管理 / 12 · 插入世界书提示词                                     */
/* -------------------------------------------------------------------------- */

export interface WorldbookInfoView {
  promptInjectionEnabled: boolean;
  /** 是否自定义过提示词（等价旧版「已写入世界书条目」的可见状态）。 */
  hasCustomPrompt: boolean;
  mainKey: string;
  appsKey: string;
  position: string;
  depth: number;
  role: string;
  rows: InfoRow[];
}

export function buildWorldbookInfoView(state: unknown): WorldbookInfoView {
  const settings = asRecord(asRecord(state).settings);
  const toggles = asRecord(settings.enabledModules);
  const prompts = readModule(state, 'prompts');
  const hasCustomPrompt = str(prompts.mainText).trim() !== '' || str(prompts.noteText).trim() !== '';
  return {
    promptInjectionEnabled: toggles.prompts !== false,
    hasCustomPrompt,
    mainKey: PROMPT_INJECTION_FACTS.mainKey,
    appsKey: PROMPT_INJECTION_FACTS.appsKey,
    position: PROMPT_INJECTION_FACTS.position,
    depth: PROMPT_INJECTION_FACTS.depth,
    role: PROMPT_INJECTION_FACTS.role,
    rows: [
      {
        key: 'enabled',
        label: '提示词注入',
        value: toggles.prompts !== false ? '已开启' : '已关闭',
        hint: '与「提示词」模块里那个开关是同一个（settings.enabledModules.prompts）',
      },
      { key: 'key', label: '注入 key', value: `${PROMPT_INJECTION_FACTS.mainKey}（正文格式）+ ${PROMPT_INJECTION_FACTS.appsKey}（应用内容块）` },
      { key: 'position', label: '注入位置', value: PROMPT_INJECTION_FACTS.position },
      { key: 'depth', label: 'depth', value: String(PROMPT_INJECTION_FACTS.depth) },
      { key: 'role', label: '角色', value: PROMPT_INJECTION_FACTS.role },
      { key: 'custom', label: '自定义提示词', value: hasCustomPrompt ? '有（用你编辑的版本）' : '无（用内置生成）' },
      {
        key: 'worldbook',
        label: '世界书条目',
        value: '新版不写世界书',
        hint: '旧版往主世界书写 [phone_insert:…] / [phone_insert_note] 两条条目；新版不再改动你的世界书',
      },
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* 13 · 自动回复                                                              */
/* -------------------------------------------------------------------------- */

export interface AutoReplyConversationRow {
  name: string;
  kind: string;
  count: number;
}

export interface AutoReplyInfoView {
  /** 新版消息总账条数（唯一「自动产生内容」的去处）。 */
  messageCount: number;
  conversationCount: number;
  recent: AutoReplyConversationRow[];
  /** 旧版会写世界书 [auto_message] 条目；新版恒为 false。 */
  worldbookEntry: false;
  rows: InfoRow[];
}

/**
 * 自动回复现状：新版**没有**「角色主动发消息」的触发器（旧版靠
 * `[auto_message:…]` 世界书条目 + 每轮 AI 思考块），手机消息仍然只来自
 * AI 在正文里按格式写出的内容。这里展示真实入库情况，说明差异。
 */
export function buildAutoReplyInfoView(state: unknown): AutoReplyInfoView {
  const records = asArray(readModule(state, 'messages').records);
  const counter = new Map<string, AutoReplyConversationRow>();
  for (const item of records) {
    const record = asRecord(item);
    const name = nonEmpty(record.conversationName);
    if (name === '') continue;
    const kind = str(record.kind) === 'group' ? '群聊' : '私聊';
    const existing = counter.get(`${kind}\u0000${name}`);
    if (existing) existing.count += 1;
    else counter.set(`${kind}\u0000${name}`, { name, kind, count: 1 });
  }
  const all = [...counter.values()].sort((left, right) => right.count - left.count);
  return {
    messageCount: records.length,
    conversationCount: all.length,
    recent: all.slice(0, 6),
    worldbookEntry: false,
    rows: [
      {
        key: 'trigger',
        label: '主动发消息',
        value: '由 AI 按正文格式写出',
        hint: '旧版用世界书条目 [auto_message:…] 让角色主动发；新版没有触发器，也不会替你发',
      },
      {
        key: 'insert',
        label: '文中插入手机内容',
        value: '始终开启（提示词里已说明格式）',
        hint: '旧版可勾选 msg / add / dyn / apps 四类；新版这四类都写在同一个提示词里',
      },
      { key: 'messages', label: '已入库消息', value: `${records.length} 条` },
      { key: 'conversations', label: '涉及会话', value: `${all.length} 个` },
      { key: 'worldbook', label: '世界书条目', value: '不写世界书', hint: NO_WORLDBOOK_NOTE },
      { key: 'external', label: '外部 API 调用', value: '0 处' },
    ],
  };
}
