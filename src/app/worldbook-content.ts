/**
 * 小手机 2 · V0.2 世界书条目内容生成（纯函数）
 *
 * 对应《V0.2-标签协议与世界书注入要求.md》§4（静默回流）：
 * - 一个固定条目（条目名固定「小手机2数据」），constant 常驻；全部内容由插件生成；
 * - 内容 = 手机消息写法说明（精炼版）+ 联系人表 + 群聊表 + 各模块数据摘要（楼层窗口内）
 *   + 最近消息列表（最近 N 条，只用名字与时间）+ 每个活跃聊天「最后一条消息时间」；
 *   **全文不出现任何消息编号**：会话和发言人都用名字（用户要求：不让 AI 输出编号，
 *   注入格式里也不给编号，AI 无从抄写）；
 * - 楼层窗口：模块数据只收录最近 X 楼来源的数据（X 可配置默认 50；0=不限制）；
 *   没有楼层归属的数据（地图快照、本地手动创建的内容）始终包含；
 * - 兜底字数上限（默认 4000）：先砍最旧的模块摘要 → 再砍最旧的最近消息 → 再压摘要长度；
 * - 写作原则（§4.1 硬性）：只写「要什么 + 格式 + 中性占位示例」；禁止项只写 AI 真的会犯
 *   且与格式直接相关的事；绝不出现格式里没有要求过的想象性禁令；不写与手机无关的剧情指令。
 */
import type { CardState } from '../core/card-state';
import { listChatEntries } from '../modules/messages/core/chat-registry';
import { resolvePhoneUserDisplayName } from '../shared/user-name';

/** 世界书条目名（固定）。 */
export const WORLDBOOK_ENTRY_NAME = '小手机2数据';
/** 角色没有任何世界书时自动创建并绑定的书名（固定）。 */
export const WORLDBOOK_BOOK_NAME = '小手机2世界书';

/** 楼层窗口默认值（最近 X 楼；0=不限制）。 */
export const DEFAULT_FLOOR_WINDOW = 50;
/** 兜底字数上限默认值。 */
export const DEFAULT_MAX_CHARS = 4000;
/** 可引用编号默认条数。 */
export const DEFAULT_REFERENCE_LIMIT = 20;
/** 每个模块摘要默认最多行数。 */
export const DEFAULT_MODULE_ROWS = 8;

/** 世界书回流设置（存 `state.settings.worldbookSync`；缺字段用默认值）。 */
export interface WorldbookSyncSettings {
  /** 是否启用静默回流（默认 true）。 */
  enabled: boolean;
  /** 条目位置：at_depth（默认 4）/ after_character_definition / before_character_definition。 */
  positionType: 'at_depth' | 'after_character_definition' | 'before_character_definition';
  /** at_depth 时的深度。 */
  depth: number;
  /** 条目 order。 */
  order: number;
  /** 楼层窗口 X（0=不限制）。 */
  floorWindow: number;
  /** 条目字数上限。 */
  maxChars: number;
  /** 可引用编号条数 N。 */
  referenceLimit: number;
}

const DEFAULT_SETTINGS: WorldbookSyncSettings = {
  enabled: true,
  positionType: 'at_depth',
  depth: 4,
  order: 100,
  floorWindow: DEFAULT_FLOOR_WINDOW,
  maxChars: DEFAULT_MAX_CHARS,
  referenceLimit: DEFAULT_REFERENCE_LIMIT,
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(Math.max(Math.floor(value), min), max);
}

/** 读取（合并默认值）世界书回流设置。 */
export function readWorldbookSyncSettings(state: CardState | null | undefined): WorldbookSyncSettings {
  const raw: unknown = state?.settings && isRecord(state.settings) ? (state.settings as UnknownRecord).worldbookSync : undefined;
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS };
  return {
    enabled: raw.enabled === false ? false : true,
    positionType: raw.positionType === 'after_character_definition' || raw.positionType === 'before_character_definition'
      ? raw.positionType
      : 'at_depth',
    depth: clampInt(raw.depth, DEFAULT_SETTINGS.depth, 0, 100),
    order: clampInt(raw.order, DEFAULT_SETTINGS.order, 0, 100000),
    // 楼层窗口：0=不限制是合法值；负数/非法回退默认。
    floorWindow: typeof raw.floorWindow === 'number' && Number.isFinite(raw.floorWindow)
      ? raw.floorWindow < 0
        ? DEFAULT_FLOOR_WINDOW
        : Math.min(Math.floor(raw.floorWindow), 100000)
      : DEFAULT_FLOOR_WINDOW,
    maxChars: clampInt(raw.maxChars, DEFAULT_MAX_CHARS, 500, 20000),
    referenceLimit: clampInt(raw.referenceLimit, DEFAULT_REFERENCE_LIMIT, 0, 100),
  };
}

// ---------------------------------------------------------------------------
// 基础工具
// ---------------------------------------------------------------------------

function asString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function firstString(record: UnknownRecord | null, keys: readonly string[]): string {
  if (!record) return '';
  for (const key of keys) {
    const text = asString(record[key]);
    if (text !== '') return text;
  }
  return '';
}

/** 摘要截断（按码点，避免切碎 emoji）。 */
function clip(text: string, limit: number): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length <= limit ? flat : `${chars.slice(0, limit).join('')}…`;
}

/** 对象或数组统一成条目数组。 */
function collectEntries(value: unknown): Array<{ key: string; entry: UnknownRecord }> {
  if (Array.isArray(value)) {
    return value
      .filter(item => isRecord(item))
      .map((item, index) => ({ key: String(index), entry: item as UnknownRecord }));
  }
  if (isRecord(value)) {
    return Object.entries(value)
      .filter(([, item]) => isRecord(item))
      .map(([key, item]) => ({ key, entry: item as UnknownRecord }));
  }
  return [];
}

/** 条目来源楼层（source/sourceRef/aiSource/sourceMeta 里任意一个带 floor 的）。 */
function entryFloor(entry: UnknownRecord): number | null {
  for (const key of ['source', 'sourceRef', 'aiSource', 'sourceMeta']) {
    const candidate = entry[key];
    if (isRecord(candidate) && typeof candidate.floor === 'number' && Number.isFinite(candidate.floor)) {
      return Math.trunc(candidate.floor);
    }
  }
  return null;
}

/** 楼层窗口过滤：null（无楼层归属）始终包含；有楼层时要求 floor >= minFloor。 */
function inFloorWindow(floor: number | null, minFloor: number): boolean {
  if (floor === null) return true;
  if (minFloor <= 1) return true;
  return floor >= minFloor;
}

// ---------------------------------------------------------------------------
// 写法说明（精炼版；遵守 §4.1 写作原则）
// ---------------------------------------------------------------------------

export const FORMAT_GUIDE_V02 = [
  '【小手机2 · 手机消息写法】',
  '正文首行必须单独写【时间：YYYY-MM-DD HH时】，填剧情日期和24小时制整点，例如【时间：2026-06-01 15时】。剧情跨小时或跨日时，在变化处先补一行新时间栏，再继续正文和手机模块。',
  '需要表现手机聊天时，在回复正文里写 <phone_message> 块（可与剧情混排，一次可多块，每个会话一块）：',
  '<phone_message>',
  '私聊:<对方网名>',
  '<发言人名字>:[YYYY-MM-DD HH:mm:ss]<正文>',
  '</phone_message>',
  '- 头行写 私聊:<对方网名> 或 群聊:<群名>（群名必须与下面「群聊表」逐字一致）。联系人表、群聊表里没有的名字直接写，插件会自动登记为新联系人 / 新群。',
  '- 每条消息一行，格式：<发言人名字>:[YYYY-MM-DD HH:mm:ss]<正文>。时间精确到秒、按剧情先后递增，日期填剧情日期。用户本人（00 号）发出的消息行以 00 开头；群聊每行开头写发言人网名。名字用网名，没有网名用姓名。',
  '- 转写规则（必须执行）：用户楼层里「【用户发出的手机消息】」下面的内容是用户发出的手机消息，必须原样转写成 <phone_message> 块——头行与消息行逐字照抄（含行首编号与 00 行首），禁止改写、增删内容。',
  '- 提及他人使用 @网名。',
  '- 语音/图片/转账等标记写在正文最前：[语音 8秒] 文字稿 / [图片：描述] / [转账 12.34] 备注 / [位置 A $ B $ 距离] / [通话 03:21] 备注 等。',
  '- 其它手机应用内容按 JSON 写进对应标签（内容只写本次新增，不复述旧内容）：<phone_forum> 论坛、<phone_dynamic> 动态、<phone_live_list> 直播广场、<phone_live> 直播间、<phone_calendar> 日程、<phone_diary> 日记、<phone_email> 邮件、<phone_browser> 搜索、<phone_map> 地图快照、<phone_plot_characters> 人物、<phone_music> 音乐、<phone_call> 通话、<phone_listen_together> 一起听。',
].join('\n');

// ---------------------------------------------------------------------------
// 联系人表 / 群聊表
// ---------------------------------------------------------------------------

/** 联系人行：第一行是用户本人（00），其余 `网名（姓名）｜线上风格`。编号不给 AI 看；AI 用名字对会话。 */
export function contactTableLines(state: CardState): string[] {
  const lines: string[] = [];
  const user = state.profile?.user;
  const userName = resolvePhoneUserDisplayName(isRecord(user) ? user as never : null);
  lines.push(`00 - ${userName}（用户本人）`);
  const contacts: unknown = state.profile?.contacts;
  if (Array.isArray(contacts)) {
    for (const raw of contacts) {
      if (!isRecord(raw)) continue;
      const seq = typeof raw.roleCode === 'number' && Number.isFinite(raw.roleCode)
        ? Math.max(0, Math.trunc(raw.roleCode)).toString(16).toUpperCase().padStart(2, '0')
        : '';
      if (seq === '' || seq === '00') continue;
      const nickname = asString(raw.nickname);
      const name = asString(raw.name);
      const display = nickname !== '' ? nickname : name;
      if (display === '') continue;
      const style = asString(raw.onlineStyle);
      const styleText = style !== '' ? `（${clip(style, 40)}）` : '';
      // 有网名且和姓名不同时才补姓名，节省字数。
      const nameSuffix = nickname !== '' && name !== '' && name !== nickname ? `（${name}）` : '';
      lines.push(`${display}${nameSuffix}${styleText}`);
    }
  }
  return lines;
}

/** 群聊行：`群名（成员:名字列表）`。 */
export function groupTableLines(state: CardState): string[] {
  const lines: string[] = [];
  const entries = listChatEntries(state).filter(entry => entry.kind === 'group');
  for (const entry of entries) {
    const memberNames = entry.members
      .filter(seq => seq !== '00')
      .map(seq => seqToName(state, seq))
      .filter(name => name !== '' && !name.startsWith('序号'));
    const memberText = memberNames.length > 0 ? memberNames.join('、') : '-';
    lines.push(`${entry.name}（成员:${memberText}）`);
  }
  return lines;
}

/** 联系人序号 -> 网名（00=我）。 */
function seqToName(state: CardState, seq: string): string {
  if (seq === '00') {
    const user = state.profile?.user;
    return resolvePhoneUserDisplayName(isRecord(user) ? user as never : null);
  }
  const contacts: unknown = state.profile?.contacts;
  if (Array.isArray(contacts)) {
    for (const raw of contacts) {
      if (!isRecord(raw)) continue;
      const code = typeof raw.roleCode === 'number' && Number.isFinite(raw.roleCode) ? Math.trunc(raw.roleCode) : -1;
      if (code.toString(16).toUpperCase().padStart(2, '0') !== seq) continue;
      const nickname = asString(raw.nickname);
      const name = asString(raw.name);
      if (nickname !== '' || name !== '') return nickname !== '' ? nickname : name;
    }
  }
  return `序号${seq}`;
}

// ---------------------------------------------------------------------------
// 各模块数据摘要
// ---------------------------------------------------------------------------

export interface ModuleSection {
  /** 模块标题（摘要段的标题）。 */
  title: string;
  /** 摘要行（已按楼层窗口与行数上限过滤）。 */
  lines: string[];
  /** 排序用：段内条目的最大来源楼层（无楼层归属 → 0，视为最旧优先砍）。 */
  maxFloor: number;
}

interface SummarizeContext {
  state: CardState;
  minFloor: number;
  maxRows: number;
}

function moduleRecord(state: CardState, moduleId: string): UnknownRecord | null {
  const modules: unknown = state.modules;
  if (!isRecord(modules)) return null;
  const value = modules[moduleId];
  return isRecord(value) ? value : null;
}

/** 毫秒时间戳 → HH:mm（无效返回空串）。 */
function hmFromTimestamp(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** 条目时间标签：优先 `time`/`startTime`（HH:mm），其次 `date`，再次 createdAt/timestamp/startedAt/updatedAt。 */
function entryTimeLabel(entry: UnknownRecord): string {
  const time = asString(entry.time) || asString(entry.startTime);
  if (time !== '') return time;
  const date = asString(entry.date);
  if (date !== '') return date;
  for (const key of ['createdAt', 'timestamp', 'startedAt', 'updatedAt']) {
    const label = hmFromTimestamp(entry[key]);
    if (label !== '') return label;
  }
  return '';
}

function summarizeEntries(
  ctx: SummarizeContext,
  moduleId: string,
  render: (entry: UnknownRecord) => string | null,
): ModuleSection | null {
  const record = moduleRecord(ctx.state, moduleId);
  if (!record) return null;
  const lines: string[] = [];
  let maxFloor = 0;
  for (const container of ['posts', 'entries', 'emails', 'results', 'events', 'rooms', 'tracks', 'songs', 'drafts', 'calls', 'records', 'items']) {
    const raw = record[container];
    if (raw === undefined) continue;
    for (const { entry } of collectEntries(raw)) {
      const floor = entryFloor(entry);
      if (!inFloorWindow(floor, ctx.minFloor)) continue;
      if (floor !== null && floor > maxFloor) maxFloor = floor;
      if (lines.length >= ctx.maxRows) continue;
      const line = render(entry);
      if (line !== null && line !== '') {
        // V0.2：每条摘要都带时间标签（`[HH:mm] …` / `[YYYY-MM-DD] …`）；顺手去掉正文里混入的 HTML 标签。
        const label = entryTimeLabel(entry);
        const clean = line.replace(/<\/?(?:p|br|div|span|b|i|em|strong|u|s|a|img|ul|ol|li|h[1-6])(?:\s[^>]*)?\/?>/gi, '').trim();
        lines.push(label !== '' ? `[${label}] ${clean}` : clean);
      }
    }
  }
  if (lines.length === 0) return null;
  return { title: moduleIdTitle(moduleId), lines, maxFloor };
}

function moduleIdTitle(moduleId: string): string {
  const titles: Record<string, string> = {
    forum: '论坛',
    dynamic: '动态',
    live: '直播',
    email: '邮箱',
    calendar: '日历',
    diary: '日记',
    browser: '浏览器',
    map: '地图',
    music: '音乐',
    phone: '电话',
    utility: '人物设定',
    camera: '相册',
  };
  return titles[moduleId] ?? moduleId;
}

/** 各模块摘要（forum/dynamic/live/email/calendar/diary/browser/map/music/phone/utility）。 */
export function moduleSummarySections(state: CardState, minFloor: number, maxRows: number): ModuleSection[] {
  const ctx: SummarizeContext = { state, minFloor, maxRows };
  const sections: Array<ModuleSection | null> = [
    summarizeEntries(ctx, 'forum', entry => {
      const title = firstString(entry, ['title']);
      const author = firstString(entry, ['author', 'name']);
      if (title === '') return null;
      return author !== '' ? `《${clip(title, 24)}》 ${author}` : `《${clip(title, 24)}》`;
    }),
    summarizeEntries(ctx, 'dynamic', entry => {
      const name = firstString(entry, ['name']);
      const content = firstString(entry, ['content', 'text', 'c']);
      if (content === '' && name === '') return null;
      return name !== '' ? `${name}：${clip(content, 30)}` : clip(content, 30);
    }),
    summarizeEntries(ctx, 'live', entry => {
      const title = firstString(entry, ['title', 'roomTitle']);
      const streamer = firstString(entry, ['streamer', 'name']);
      if (title === '' && streamer === '') return null;
      return streamer !== '' ? `${streamer}《${clip(title, 20)}》` : `《${clip(title, 20)}》`;
    }),
    summarizeEntries(ctx, 'email', entry => {
      const subject = firstString(entry, ['subject']);
      const sender = firstString(entry, ['sender', 'name', 'email']);
      if (subject === '' && sender === '') return null;
      return sender !== '' ? `${sender} 寄的「${clip(subject, 20)}」` : `「${clip(subject, 20)}」`;
    }),
    summarizeEntries(ctx, 'calendar', entry => {
      const title = firstString(entry, ['title']);
      const date = firstString(entry, ['date']);
      const time = firstString(entry, ['time', 'startTime']);
      if (title === '') return null;
      // 有 time/startTime 时时间标签是 [HH:mm]（行内带日期）；否则标签是 [YYYY-MM-DD]，行内不再重复日期。
      if (time !== '') return date !== '' ? `${date} ${clip(title, 20)}` : clip(title, 20);
      return clip(title, 20);
    }),
    summarizeEntries(ctx, 'diary', entry => {
      const character = firstString(entry, ['character', 'name']);
      const summary = firstString(entry, ['summary', 'content']);
      if (character === '' && summary === '') return null;
      // 时间标签（[YYYY-MM-DD] 或 [HH:mm]）由 summarizeEntries 统一加在行首。
      return character !== '' ? `${character}：${clip(summary, 24)}` : clip(summary, 24);
    }),
    summarizeEntries(ctx, 'browser', entry => {
      const query = firstString(entry, ['query', 'title']);
      if (query === '') return null;
      return `搜过「${clip(query, 20)}」`;
    }),
    summarizeEntries(ctx, 'map', entry => {
      const name = firstString(entry, ['name']);
      if (name === '') return null;
      return `地点「${clip(name, 16)}」`;
    }),
    summarizeEntries(ctx, 'music', entry => {
      const title = firstString(entry, ['title', 'name']);
      const artist = firstString(entry, ['artist']);
      if (title === '') return null;
      return artist !== '' ? `《${clip(title, 20)}》${artist}` : `《${clip(title, 20)}》`;
    }),
    summarizeEntries(ctx, 'phone', entry => {
      const name = firstString(entry, ['name']);
      const note = firstString(entry, ['note', 'summary']);
      if (name === '') return null;
      return note !== '' ? `${name}（${clip(note, 20)}）` : name;
    }),
    summarizeEntries(ctx, 'utility', entry => {
      const name = firstString(entry, ['name', 'nickname']);
      const identity = firstString(entry, ['identity']);
      if (name === '') return null;
      return identity !== '' ? `${name}：${clip(identity, 20)}` : name;
    }),
  ];
  return sections.filter((section): section is ModuleSection => section !== null);
}

// ---------------------------------------------------------------------------
// 最近消息上下文 + 活跃聊天时间（不给编号，用名字）
// ---------------------------------------------------------------------------

/** 本机保存的用户预发送消息（结构兼容 SentUserMessage；世界书回流用）。 */
export interface WorldbookUserMessage {
  id: string;
  chatCode: string;
  kind: 'private' | 'group';
  conversationName: string;
  text: string;
  time: string;
  dateTime: string;
}

/**
 * 最近消息（按时间取最近 limit 条；每会话最多 2 条，避免单个长会话占满列表）：
 * `- 私聊 月月｜21:34 月月：正文摘要`——只给名字与时间，不给编号。
 */
export function referenceLines(
  state: CardState,
  limit: number,
  userMessages: readonly WorldbookUserMessage[] = [],
): string[] {
  if (limit <= 0) return [];
  const modules: unknown = state.modules;
  const messages = isRecord(modules) ? modules.messages : undefined;
  const records = isRecord(messages) && Array.isArray(messages.records) ? messages.records : [];
  interface Line { kind: string; name: string; time: string; sender: string; text: string; dateTime: string; id: string }
  const all: Line[] = [];
  for (const raw of records) {
    if (!isRecord(raw)) continue;
    const time = asString(raw.time);
    const text = asString(raw.text);
    const name = asString(raw.conversationName);
    if (time === '' || text === '' || name === '') continue;
    all.push({
      kind: raw.kind === 'group' ? '群聊' : raw.kind === 'peek' ? '偷看' : '私聊',
      name,
      time,
      sender: asString(raw.sender) || (raw.kind === 'group' ? '' : name),
      text,
      dateTime: asString(raw.dateTime) || time,
      id: asString(raw.id),
    });
  }
  // 本机旧版保存的用户预发送消息（1.12 起不再新增；仍在的按用户本人名字展示）。
  const userName = resolvePhoneUserDisplayName(isRecord(state.profile?.user) ? state.profile?.user as never : null);
  for (const msg of userMessages) {
    const time = asString(msg.time);
    const text = asString(msg.text);
    if (time === '' || text === '' || msg.conversationName === '') continue;
    all.push({
      kind: msg.kind === 'group' ? '群聊' : '私聊',
      name: msg.conversationName,
      time,
      sender: userName,
      text,
      dateTime: msg.dateTime || time,
      id: msg.id,
    });
  }
  all.sort((left, right) => (left.dateTime < right.dateTime ? -1 : left.dateTime > right.dateTime ? 1 : left.id < right.id ? -1 : 1));
  // 每个会话最多 2 条：从最新往回取（保最新的），再还原成时间正序。
  const perChat = new Map<string, number>();
  const picked: Array<{ kind: string; name: string; time: string; sender: string; text: string }> = [];
  for (let index = all.length - 1; index >= 0; index -= 1) {
    const line = all[index]!;
    const key = `${line.kind}:${line.name}`;
    const count = perChat.get(key) ?? 0;
    if (count >= 2) continue;
    perChat.set(key, count + 1);
    picked.push(line);
  }
  picked.reverse();
  const lines: string[] = [];
  for (const line of picked) {
    const senderText = line.sender !== '' ? `${line.sender}：` : '';
    lines.push(`- ${line.kind} ${line.name}｜${line.time} ${senderText}${clip(line.text, 30)}`);
  }
  return lines.slice(Math.max(lines.length - limit, 0));
}

/** 每个活跃聊天的最后一条消息时间：`私聊/群聊 会话名 最后 HH:mm`（总账 + 本机保存的用户消息）。 */
export function lastMessageTimeLines(
  state: CardState,
  userMessages: readonly WorldbookUserMessage[] = [],
): string[] {
  const modules: unknown = state.modules;
  const messages = isRecord(modules) ? modules.messages : undefined;
  const records = isRecord(messages) && Array.isArray(messages.records) ? messages.records : [];
  const latest = new Map<string, { kind: string; name: string; chatCode: string; time: string; id: string; dateTime: string }>();
  const consider = (kind: string, name: string, chatCode: string, time: string, id: string, dateTime: string): void => {
    if (name === '' || time === '') return;
    const key = `${kind}:${name}`;
    const existing = latest.get(key);
    if (existing === undefined || dateTime > existing.dateTime || (dateTime === existing.dateTime && id > existing.id)) {
      latest.set(key, { kind, name, chatCode, time, id, dateTime });
    }
  };
  for (const raw of records) {
    if (!isRecord(raw)) continue;
    const kind = raw.kind === 'group' ? '群聊' : raw.kind === 'peek' ? '偷看' : '私聊';
    consider(kind, asString(raw.conversationName), asString(raw.chatCode), asString(raw.time), asString(raw.id), asString(raw.dateTime));
  }
  for (const msg of userMessages) {
    consider(msg.kind === 'group' ? '群聊' : '私聊', asString(msg.conversationName), asString(msg.chatCode), asString(msg.time), asString(msg.id), asString(msg.dateTime));
  }
  const lines: string[] = [];
  for (const entry of latest.values()) {
    lines.push(`${entry.kind} ${entry.name} 最后 ${entry.time}`);
  }
  lines.sort((left, right) => left.localeCompare(right, 'zh-Hans-CN'));
  return lines;
}

// ---------------------------------------------------------------------------
// 组装 + 裁剪
// ---------------------------------------------------------------------------

export interface BuildWorldbookEntryOptions {
  /** 当前聊天楼层总数（用于楼层窗口计算；0=未知，视为不限）。 */
  chatFloorCount: number;
  settings: WorldbookSyncSettings;
  /** 手机本机保存的用户预发送消息（不进总账，但也是对话里的消息：带时间进可引用编号/最后时间）。 */
  userMessages?: readonly WorldbookUserMessage[];
}

/** 群聊表头（正文第一处出现，供 AI 对齐格式）。 */
const CONTACT_TABLE_HEADER = '【联系人表（00=用户本人；网名｜姓名｜线上风格）】';
/** 群聊表头。 */
const GROUP_TABLE_HEADER = '【群聊表（群名 成员）】';

/**
 * 生成世界书条目全文（§4.3 结构 + §4.6 裁剪）。
 * 纯函数：不读酒馆、不写状态；楼层窗口的「当前楼层」由调用方传入。
 */
export function buildWorldbookEntryContent(state: CardState, options: BuildWorldbookEntryOptions): string {
  const settings = options.settings;
  const userMessages = options.userMessages ?? [];
  const maxChars = settings.maxChars;
  const minFloor = settings.floorWindow > 0 && options.chatFloorCount > 0
    ? Math.max(options.chatFloorCount - settings.floorWindow + 1, 1)
    : 1;

  const header = FORMAT_GUIDE_V02;
  const contactLines = contactTableLines(state);
  const groupLines = groupTableLines(state);

  const compose = (
    sections: ModuleSection[],
    references: string[],
    compress: boolean,
  ): string => {
    const parts: string[] = [header];
    parts.push('');
    parts.push(CONTACT_TABLE_HEADER);
    parts.push(...contactLines);
    if (groupLines.length > 0) {
      parts.push('');
      parts.push(GROUP_TABLE_HEADER);
      parts.push(...groupLines);
    }
    if (sections.length > 0) {
      parts.push('');
      parts.push('【各模块最新内容（只读快照；新内容用对应标签写入）】');
      for (const section of sections) {
      parts.push(`- ${section.title}：`);
        for (const line of section.lines) {
          parts.push(compress ? `  ${clip(line, 18)}` : `  ${line}`);
        }
      }
    }
    parts.push('');
    if (references.length > 0) {
      parts.push('【最近消息（回忆用；新消息时间必须晚于对应聊天的最后一条）】');
      for (const reference of references) {
        parts.push(compress ? clip(reference, 40) : reference);
      }
    } else {
      parts.push('【最近消息】暂无。');
    }
    const lastTimes = lastMessageTimeLines(state, userMessages);
    if (lastTimes.length > 0) {
      parts.push('');
      parts.push('【每个聊天最后一条消息时间（新消息时间必须晚于它）】');
      parts.push(...lastTimes);
    }
    return parts.join('\n');
  };

  // ---- 裁剪（§4.6：先砍最旧的模块摘要 → 再砍最旧的最近消息 → 再压摘要长度） ----
  let sections = moduleSummarySections(state, minFloor, DEFAULT_MODULE_ROWS);
  const allReferences = referenceLines(state, settings.referenceLimit, userMessages);
  let references = allReferences;
  let text = compose(sections, references, false);

  // 1) 砍最旧的模块段（maxFloor 小的先砍；无楼层归属的视为最旧）。
  while (Array.from(text).length > maxChars && sections.length > 0) {
    sections = [...sections].sort((left, right) => left.maxFloor - right.maxFloor).slice(1);
    text = compose(sections, references, false);
  }

  // 2) 砍最旧的可引用编号（保留最新的一半，逐级递减）。
  while (Array.from(text).length > maxChars && references.length > 0) {
    const keep = Math.max(Math.floor(references.length / 2), 0);
    references = keep === references.length ? references.slice(1) : references.slice(references.length - keep);
    text = compose(sections, references, false);
  }

  // 3) 压缩摘要长度（每行截到 18 字）。
  if (Array.from(text).length > maxChars) {
    text = compose(sections, references, true);
  }

  // 4) 极端情况硬截断（保证绝不超上限）。
  const chars = Array.from(text);
  if (chars.length > maxChars) {
    text = `${chars.slice(0, maxChars).join('')}…`;
  }
  return text;
}
