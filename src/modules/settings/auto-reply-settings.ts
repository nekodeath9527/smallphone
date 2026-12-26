/**
 * 小手机 2 · 自动回复设置模型
 *
 * 旧版把 4 个「主动发消息」应用开关与 4 个「文中插入手机内容」开关存在聊天变量里，
 * 并在主世界书维护 `[auto_message:…]主动发消息指令` / `[phone_insert:…]文中插入手机内容格式`
 * 两条条目。新版把开关放到角色卡 `state.settings.autoReply = { enabledApps, insertApps }`，
 * 世界书条目通过 `worldbook.ts` 显式同步。
 *
 * 本文件只做纯数据/文本构建（不直接访问 Vue / DOM / 世界书 API），方便测试与复用。
 */

export type AutoReplyAppKey = 'private_chat' | 'group_chat' | 'dynamic' | 'live_list';
export type AutoReplyInsertKey = 'msg' | 'add' | 'dyn' | 'apps';

export interface AutoReplyAppMeta {
  key: AutoReplyAppKey;
  name: string;
  desc: string;
}

export interface AutoReplyInsertMeta {
  key: AutoReplyInsertKey;
  name: string;
  desc: string;
}

export const AUTO_REPLY_APP_KEYS: readonly AutoReplyAppKey[] = ['private_chat', 'group_chat', 'dynamic', 'live_list'];
export const AUTO_REPLY_INSERT_KEYS: readonly AutoReplyInsertKey[] = ['msg', 'add', 'dyn', 'apps'];

export const AUTO_REPLY_APPS: readonly AutoReplyAppMeta[] = [
  { key: 'private_chat', name: '私聊', desc: '角色主动给 {{user}} 发送私聊消息' },
  { key: 'group_chat', name: '群聊', desc: '角色在群聊中主动发消息（需要 group 字段）' },
  { key: 'dynamic', name: '动态', desc: '角色发布个人动态' },
  { key: 'live_list', name: '直播列表', desc: '角色开启直播' },
];

export const AUTO_REPLY_INSERTS: readonly AutoReplyInsertMeta[] = [
  { key: 'msg', name: '文中插入消息', desc: '在正文中插入 <msg> 手机消息' },
  { key: 'add', name: '文中加好友', desc: '在正文中插入 <add> 新增好友' },
  { key: 'dyn', name: '文中动态与评论', desc: '在正文中插入 <dyn>/<dcm> 动态与评论' },
  { key: 'apps', name: '文中插入全部手机应用', desc: '论坛、日记、地图、邮件、日历、直播、通话、搜索等' },
];

export interface AutoReplySettings {
  enabledApps: Record<AutoReplyAppKey, boolean>;
  insertApps: Record<AutoReplyInsertKey, boolean>;
}

/** 旧版聊天变量里的开关形态（仅用于读取兼容，不写回聊天变量）。 */
export interface LegacyAutoReplyVariables {
  settings?: Record<string, unknown>;
  phoneInsertSettings?: Record<string, unknown>;
}

type AnyRecord = Record<string, any>;

function asRecord(value: unknown): AnyRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : null;
}

/** 默认：4 个主动发消息应用关闭（旧版默认），4 个文中插入开关全部开启（旧版默认）。 */
export function defaultAutoReplySettings(): AutoReplySettings {
  return {
    enabledApps: { private_chat: false, group_chat: false, dynamic: false, live_list: false },
    insertApps: { msg: true, add: true, dyn: true, apps: true },
  };
}

/**
 * 容错归一化：接受 `{enabledApps, insertApps}`，也接受旧聊天变量里的
 * `{settings, phoneInsertSettings}`（若直接传入旧结构）。
 */
export function normalizeAutoReplySettings(input: unknown): AutoReplySettings {
  const defaults = defaultAutoReplySettings();
  const raw = asRecord(input);
  if (!raw) return defaults;

  const appSource = asRecord(raw.enabledApps) ?? asRecord(raw.settings) ?? null;
  const insertSource = asRecord(raw.insertApps) ?? asRecord(raw.phoneInsertSettings) ?? null;

  for (const key of AUTO_REPLY_APP_KEYS) {
    const value = appSource?.[key];
    if (typeof value === 'boolean') defaults.enabledApps[key] = value;
  }
  for (const key of AUTO_REPLY_INSERT_KEYS) {
    const value = insertSource?.[key];
    if (typeof value === 'boolean') defaults.insertApps[key] = value;
  }
  return defaults;
}

function readLegacyLocalStorage(): unknown {
  try {
    if (typeof localStorage === 'undefined') return null;
    const text = localStorage.getItem('phone_autoreply_settings');
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * 从角色卡 state 读取自动回复设置。
 * 优先 `state.settings.autoReply`；缺失时兜底读旧本机键 `phone_autoreply_settings`（只读兼容），
 * 最后回落到默认值。任何坏数据都不抛错。
 */
export function readAutoReplySettings(state: unknown): AutoReplySettings {
  const root = asRecord(state);
  const settingsBag = asRecord(root?.settings);
  const stored = settingsBag?.autoReply;
  if (stored !== undefined && stored !== null) return normalizeAutoReplySettings(stored);
  return normalizeAutoReplySettings(readLegacyLocalStorage());
}

/**
 * 写入 `state.settings.autoReply`（不直接调用 store 的 scheduleSave，由页面负责）。
 * state 不存在或结构异常时返回 `{ ok: false, error }`，不抛错。
 */
export function writeAutoReplySettings(
  state: unknown,
  settings: AutoReplySettings,
): { ok: boolean; error?: string; settings?: AutoReplySettings } {
  const root = asRecord(state);
  if (!root) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  if (!asRecord(root.settings)) root.settings = { enabledModules: {} };
  const settingsBag = root.settings as AnyRecord;
  const normalized = normalizeAutoReplySettings(settings);
  settingsBag.autoReply = normalized;
  return { ok: true, settings: normalized };
}

/**
 * 1.2.0 · 「手机内发消息后自动生成对方回复」开关。
 *
 * 单独存 `state.settings.chatReplyOnSend`（不塞进 AutoReplySettings，避免破坏旧结构/旧测试）。
 * 缺省视为开启：配置了外部 API 的用户发完消息就能直接收到回复；不配置时不会发起任何请求。
 */
export function readChatReplyOnSend(state: unknown): boolean {
  const root = asRecord(state);
  const settingsBag = asRecord(root?.settings);
  return settingsBag?.chatReplyOnSend !== false;
}

export function writeChatReplyOnSend(
  state: unknown,
  enabled: boolean,
): { ok: boolean; error?: string; enabled?: boolean } {
  const root = asRecord(state);
  if (!root) return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  if (!asRecord(root.settings)) root.settings = { enabledModules: {} };
  const settingsBag = root.settings as AnyRecord;
  settingsBag.chatReplyOnSend = enabled === true;
  return { ok: true, enabled: settingsBag.chatReplyOnSend === true };
}

/** 从设置中取出当前打开的键（按旧版固定顺序）。 */
export function enabledAutoReplyApps(settings: AutoReplySettings): AutoReplyAppKey[] {
  return AUTO_REPLY_APP_KEYS.filter(key => settings.enabledApps[key] === true);
}

export function enabledAutoReplyInserts(settings: AutoReplySettings): AutoReplyInsertKey[] {
  return AUTO_REPLY_INSERT_KEYS.filter(key => settings.insertApps[key] === true);
}

// ---------------------------------------------------------------------------
// 旧世界书条目名约定
// ---------------------------------------------------------------------------

export const AUTO_MESSAGE_ENTRY_PATTERN = /^\[auto_message(?::([^\]]+))?\]主动发消息指令$/;
export const PHONE_INSERT_ENTRY_PATTERN = /^\[phone_insert(?::([^\]]+))?\]文中插入手机内容格式$/;

/** `[auto_message]主动发消息指令`（未开启任何应用时）或 `[auto_message:private_chat,...]主动发消息指令`。 */
export function buildAutoMessageEntryName(enabledApps: AutoReplyAppKey[]): string {
  const keys = AUTO_REPLY_APP_KEYS.filter(key => enabledApps.includes(key));
  return keys.length > 0
    ? `[auto_message:${keys.join(',')}]主动发消息指令`
    : '[auto_message]主动发消息指令';
}

/** `[phone_insert]文中插入手机内容格式`（未开启任何插入项时）或 `[phone_insert:msg,...]文中插入手机内容格式`。 */
export function buildPhoneInsertEntryName(insertApps: AutoReplyInsertKey[]): string {
  const keys = AUTO_REPLY_INSERT_KEYS.filter(key => insertApps.includes(key));
  return keys.length > 0
    ? `[phone_insert:${keys.join(',')}]文中插入手机内容格式`
    : '[phone_insert]文中插入手机内容格式';
}

export function isAutoMessageEntryName(name: unknown): boolean {
  return AUTO_MESSAGE_ENTRY_PATTERN.test(String(name ?? ''));
}

export function isPhoneInsertEntryName(name: unknown): boolean {
  return PHONE_INSERT_ENTRY_PATTERN.test(String(name ?? ''));
}

/** 解析 `[auto_message:…]` 里的应用键；不是该条目名返回 null。 */
export function parseAutoMessageApps(name: unknown): AutoReplyAppKey[] | null {
  const matched = AUTO_MESSAGE_ENTRY_PATTERN.exec(String(name ?? ''));
  if (!matched) return null;
  const keys = String(matched[1] ?? '')
    .split(',')
    .map(key => key.trim())
    .filter(Boolean);
  return AUTO_REPLY_APP_KEYS.filter(key => keys.includes(key));
}

/** 解析 `[phone_insert:…]` 里的插入键；不是该条目名返回 null。 */
export function parsePhoneInsertKeys(name: unknown): AutoReplyInsertKey[] | null {
  const matched = PHONE_INSERT_ENTRY_PATTERN.exec(String(name ?? ''));
  if (!matched) return null;
  const keys = String(matched[1] ?? '')
    .split(',')
    .map(key => key.trim())
    .filter(Boolean);
  return AUTO_REPLY_INSERT_KEYS.filter(key => keys.includes(key));
}

// ---------------------------------------------------------------------------
// 默认文本（中性占位，不含任何测试/演示人名）
// ---------------------------------------------------------------------------

const APP_ACTION_TEXT: Record<AutoReplyAppKey, string> = {
  private_chat: '发私聊给 {{user}}',
  group_chat: '发送群聊消息',
  dynamic: '发布个人动态',
  live_list: '开启直播',
};

const APP_DESC_TEXT: Record<AutoReplyAppKey, string> = {
  private_chat: '私聊消息',
  group_chat: '群聊消息（需要 group 字段指定群名）',
  dynamic: '发布个人动态',
  live_list: '开启直播',
};

/**
 * 旧版 `[auto_message:…]主动发消息指令` 条目的中性默认内容。
 * 只列出当前开启的应用；没有开启任何应用时返回空字符串（此时不应创建条目）。
 */
export function buildAutoMessageContent(enabledApps: AutoReplyAppKey[]): string {
  const apps = AUTO_REPLY_APP_KEYS.filter(key => enabledApps.includes(key));
  if (apps.length === 0) return '';
  const hasGroup = apps.includes('group_chat');

  const lines: string[] = [
    '【主动发消息】',
    '当你认为角色需要主动联系 {{user}} 时，在正文末尾追加如下内容（不要输出代码围栏、不要输出额外解释）。',
    '<send_message>',
    'app: 应用类型',
    'sender: 发送者姓名（不可为 {{user}}）',
    'receiver: 接收者姓名（必须为 {{user}}）',
    'reason: 发消息原因',
    'content: 一句话消息大意',
  ];
  if (hasGroup) lines.push('group: 群聊名称（仅 group_chat 需要）');
  lines.push('</send_message>', '', '可用的应用类型：');
  for (const app of apps) {
    lines.push(`- ${app}: ${APP_DESC_TEXT[app]}（${APP_ACTION_TEXT[app]}）`);
  }
  lines.push(
    '',
    '注意：',
    '- sender 必须是已添加角色的真实姓名（不是网名）。',
    '- 只使用上面列出的可用应用类型；禁止代替 {{user}} 发送消息。',
    '- 仅当需要主动触发手机消息时输出；正文已有对应手机卡片时不要重复触发。',
  );
  return lines.join('\n');
}

/**
 * 旧版 `[phone_insert:…]文中插入手机内容格式` 条目的中性默认内容。
 * 只包含当前开启的插入项；没有开启任何插入项时返回空字符串。
 */
export function buildPhoneInsertMainContent(insertApps: AutoReplyInsertKey[] = [...AUTO_REPLY_INSERT_KEYS]): string {
  const enabled = new Set(AUTO_REPLY_INSERT_KEYS.filter(key => insertApps.includes(key)));
  if (enabled.size === 0) return '';

  const lines: string[] = [
    '【本地手机格式】',
    '你可以在剧情叙述中插入“手机内容片段”标签。',
    '总规则：禁止代替 {{user}} 行动、编造 {{user}} 的消息；仅允许角色发送内容；{{user}} 已发送的消息只按固定格式原样复现。不要插入思考或解释，不要破坏正文连续性。',
    '手机中不存在的群聊不得出现在正文中；群聊名必须与角色与群聊信息中的“群聊列表”逐字一致，禁止虚构、改名或新建群聊。',
    '仅短标签使用 | 分隔，各项内不用 |。',
  ];

  if (enabled.has('msg')) {
    lines.push(
      '',
      '【文中消息：<msg>】',
      '格式：<msg>发送人|接收人|类型|内容|日期|时间</msg>',
      '- 发送人：角色真实姓名（不可为 {{user}}）',
      '- 私聊：接收人写 {{user}}',
      '- 群聊：接收人写 群:群名（群聊不支持 transfer）；群名必须与“群聊列表”逐字一致',
      '- 日期：X年X月X日；时间：HH:MM',
      '- 类型：text / voice / sticker / imgdesc / transfer / file',
      '- voice：语音消息的“转文字内容”',
      '示例：正文…… <msg>角色名|{{user}}|text|消息内容|2026年1月1日|14:30</msg> 正文……',
    );
  }

  if (enabled.has('add')) {
    lines.push(
      '',
      '【文中加好友：<add>】',
      '格式：<add>姓名|网名|线上聊天风格</add>',
      '- 姓名：角色真实姓名（不可为 {{user}}）',
      '- 线上聊天风格：约 20–50 字，描述线上发消息的语气与习惯',
      '示例：正文…… <add>角色名|示例网名|语气自然，常用短句，偶尔发语音</add> 正文……',
    );
  }

  if (enabled.has('dyn')) {
    lines.push(
      '',
      '【文中动态与评论：<dyn>/<dcm>】',
      '动态：<dyn>发布者|内容|配图|点赞数|转发数|评论数|日期|时间</dyn>',
      '- 发布者：优先网名，无网名用姓名（不可为 {{user}}）；配图文字描述，无配图填 null',
      '- 日期：X年X月X日；时间：HH:MM',
      '评论：<dcm>动态发布者|动态日期|动态时间|评论者|评论内容|评论时间</dcm>',
      '- 绑定规则：前三项必须与对应 dyn 完全一致；如回复某人，评论内容开头写 @对方',
    );
  }

  if (enabled.has('apps')) {
    lines.push(
      '',
      '【手机原生卡片】',
      '当剧情需要时，可在正文段落间直接写出完整手机卡片（论坛、日记、邮件、日历、地图、直播、通话、搜索等），格式为按模块的 phone_ 标签：如 <phone_forum>…</phone_forum>、<phone_diary>…</phone_diary>、<phone_email>…</phone_email>（块内为 JSON）。',
      '不要输出代码围栏或控制指令；只写角色有理由产生的内容，不替 {{user}} 决定或发言。',
    );
  }

  return ['<msg_format>', '以下是手机内容插入格式指导：', '', lines.join('\n'), '', '</msg_format>'].join('\n');
}

/** 旧版 `[phone_insert_note]文中插入手机内容提示` 条目的中性默认内容。 */
export const DEFAULT_PHONE_INSERT_NOTE_CONTENT = [
  '<additional_constraints>',
  '按正文格式随剧情主动穿插完整手机内容。列表后连续给出全部关联详情，独立事件不重复汇总；不输出格式说明，不代替 {{user}} 发言或编造 {{user}} 的消息。',
  '手机中不存在的群聊不得出现在正文的任何手机标签中；群名必须与角色与群聊信息中的“群聊列表”逐字一致，禁止虚构或新建群名。',
  '</additional_constraints>',
].join('\n');

/** 旧版正文插入格式条目的默认标题（未指定时使用）。 */
export const DEFAULT_PHONE_INSERT_MAIN_NAME = '[phone_insert:msg,add,dyn,apps]文中插入手机内容格式';

/**
 * 给“同步世界书”生成一段人类可读的操作摘要（用于提示条）。
 * 不访问世界书；由页面根据实际结果拼接。
 */
export function describeAutoReplyWorldbookTarget(
  settings: AutoReplySettings,
): { autoMessageName: string; phoneInsertName: string } {
  return {
    autoMessageName: buildAutoMessageEntryName(enabledAutoReplyApps(settings)),
    phoneInsertName: buildPhoneInsertEntryName(enabledAutoReplyInserts(settings)),
  };
}
