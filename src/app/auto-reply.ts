import { readReplyBackground } from '../platform/reply-background';
/**
 * 小手机 2 · 自动回复执行（手机内部生成消息；旧版 V6.19 的「自动消息」能力）
 *
 * 与旧脚本 V6.19 一致的行为（新版消息格式重实现）：
 * - 订阅酒馆 GENERATION_ENDED，延迟 1200ms 触发（给消息 / App 内容捕获让路）；
 * - 读 `state.settings.autoReply.enabledApps` 决定本轮要生成哪些 App 的内容
 *   （私聊 / 群聊 / 动态 / 直播列表）；全部关闭时静默结束；
 * - 只调一次外部 AI（按开关合并成一个 prompt，输出 JSON），私聊/群聊用视图
 *   `privateChat`/`groupChat`，动态用 `dynamic`，直播列表用 `liveList`；
 * - 未配置外部 API（「设置 → API 配置」）时静默 console.info 一次，不打扰；
 * - 解析失败 / 结构非法返回 `ran:true, error`（调用方决定是否提示）；
 * - 防重跑：按 chatId + 聊天层数 + 末条 assistant 消息指纹记忆，同一条 AI 楼层
 *   （MESSAGE_RECEIVED / GENERATION_ENDED / CHARACTER_MESSAGE_RENDERED 等多次触发）只跑一次。
 */
import { phoneStore, scheduleSave } from './store';
import {
  callExternalAi,
  isExternalAiConfigured,
  extractJsonPayload,
  type ExternalAiFetch,
} from '../platform/external-ai';
import { getContext, getTavernEvents, isTavernAvailable, onTavernEvent, type TavernUnsubscribe } from '../platform/tavern';
import { getPhoneModule } from '../modules/registry';
import { stableContentHash } from '../core/app-content';
import { ingestAutoReplyMessages } from '../modules/messages/service';
import { getSentUserMessagesForChat } from '../modules/messages/outgoing-store';
import { readAutoReplySettings, enabledAutoReplyApps } from '../modules/settings/auto-reply-settings';
import type { AutoReplyAppKey } from '../modules/settings/auto-reply-settings';
import type { PhoneAppIngestContext } from '../modules/types';

/** GENERATION_ENDED 之后给消息 / App 内容捕获让路的延迟（毫秒）。 */
export const AUTO_REPLY_DELAY_MS = 1200;
/** 防重跑记忆最多保留多少条（同聊天多楼层轮转）。 */
const RUN_MEMORY_LIMIT = 60;
/** AI 单次生成的条数上限（自动回复少量条数，避免一次刷屏）。 */
const AUTO_REPLY_MAX_ITEMS = 3;
/** 外部 AI 超时（毫秒）。 */
const AUTO_REPLY_TIMEOUT_MS = 45_000;

export interface AutoReplyRunResult {
  /** 是否真的执行到生成流程（前置检查失败时为 false）。 */
  ran: boolean;
  /** 前置检查失败的原因：no-state / disabled / not-configured。 */
  reason?: 'no-state' | 'disabled' | 'not-configured';
  /** 生成并入库的消息条数（私聊 + 群聊）。 */
  addedMessages: number;
  /** 是否写入了动态。 */
  wroteDynamic: boolean;
  /** 是否写入了直播列表。 */
  wroteLive: boolean;
  /** AI 调用 / 解析失败时的可读错误（`AI 返回的内容无法解析。` / result.error）。 */
  error?: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

// ============================================================================
// 防重跑记忆
// ============================================================================

interface RunMemory {
  lastChatId: string;
  lastChatLength: number;
  lastMessageHash: string;
}

const runMemories = new Map<string, RunMemory>();

function readChatId(): string {
  try {
    const context = getContext() as unknown as { chatId?: unknown; getCurrentChatId?: () => unknown };
    const fromState = context.chatId;
    if (typeof fromState === 'string') return fromState;
    if (typeof context.getCurrentChatId === 'function') {
      const value = context.getCurrentChatId();
      if (typeof value === 'string') return value;
    }
  } catch {
    // 酒馆上下文不可用（如单元测试）：视为无聊天 id。
  }
  return '';
}

interface AssistantMessageLike {
  mes: string;
  is_user?: unknown;
  is_system?: unknown;
}

function isAssistantMessage(value: unknown): value is AssistantMessageLike {
  return isRecord(value)
    && value.is_user !== true
    && value.is_system !== true
    && typeof value.mes === 'string'
    && String(value.mes).trim() !== '';
}

function readChat(): unknown[] {
  try {
    const chat = (getContext() as unknown as { chat?: unknown }).chat;
    return Array.isArray(chat) ? chat : [];
  } catch {
    return [];
  }
}

/** 末条 assistant 消息的稳定指纹（同一楼层重新生成后指纹会变）。 */
function lastAssistantFingerprint(chat: unknown[]): string {
  for (let index = chat.length - 1; index >= 0; index -= 1) {
    const message = chat[index];
    if (isAssistantMessage(message)) return stableContentHash(String(message.mes));
  }
  return '';
}

function shouldSkipForRepeat(chatId: string, chatLength: number, messageHash: string): boolean {
  if (runMemories.size > RUN_MEMORY_LIMIT * 2) {
    for (const key of runMemories.keys()) {
      runMemories.delete(key);
      if (runMemories.size <= RUN_MEMORY_LIMIT) break;
    }
  }
  const memory = runMemories.get(chatId);
  if (
    memory &&
    memory.lastChatLength === chatLength &&
    memory.lastMessageHash === messageHash
  ) {
    return true;
  }
  return false;
}

function rememberRun(chatId: string, chatLength: number, messageHash: string): void {
  runMemories.set(chatId, { lastChatId: chatId, lastChatLength: chatLength, lastMessageHash: messageHash });
}

/** 测试 / 极端情况下用：清空防重跑记忆。 */
export function resetAutoReplyRunMemory(): void {
  runMemories.clear();
}

// ============================================================================
// 提示词构建
// ============================================================================

interface ContactBrief {
  name: string;
  nickname: string;
  onlineStyle: string;
  roleCode: number;
}

function collectContacts(): ContactBrief[] {
  const briefs: ContactBrief[] = [];
  const contacts = phoneStore.state?.profile?.contacts;
  if (!Array.isArray(contacts)) return briefs;
  for (const contact of contacts) {
    if (!isRecord(contact)) continue;
    const name = str(contact.name);
    const nickname = str(contact.nickname);
    const displayName = nickname !== '' ? nickname : name;
    if (displayName === '') continue;
    const roleCode = typeof contact.roleCode === 'number' && Number.isFinite(contact.roleCode)
      ? Math.floor(contact.roleCode)
      : 0;
    briefs.push({ name, nickname, onlineStyle: str(contact.onlineStyle), roleCode });
  }
  return briefs;
}

function collectGroupNames(): string[] {
  const names: string[] = [];
  const groups = phoneStore.state?.profile?.groups;
  if (!Array.isArray(groups)) return names;
  for (const group of groups) {
    if (!isRecord(group)) continue;
    const name = str(group.name);
    if (name === '') continue;
    if (names.includes(name)) continue;
    names.push(name);
  }
  return names;
}

/**
 * V0.2 §5：每个会话最后一条消息时间（`私聊 网名 最后 HH:mm` / `群聊 群名 最后 HH:mm`）。
 * 从消息总账 + 本机保存的用户预发送消息里取最近一条；没有消息的会话不列。
 */
function collectLastMessageTimes(): string[] {
  const modules: unknown = phoneStore.state?.modules;
  const messages = isRecord(modules) ? modules.messages : undefined;
  const records = isRecord(messages) && Array.isArray(messages.records) ? messages.records : [];
  const latest = new Map<string, { label: string; time: string; dateTime: string; id: string }>();
  const consider = (kindLabel: string, name: string, time: string, id: string, dateTime: string): void => {
    if (id === '' || name === '' || time === '') return;
    const key = `${kindLabel}:${name}`;
    const existing = latest.get(key);
    if (existing === undefined || dateTime > existing.dateTime || (dateTime === existing.dateTime && id > existing.id)) {
      latest.set(key, { label: `${kindLabel} ${name}`, time, dateTime, id });
    }
  };
  for (const raw of records) {
    if (!isRecord(raw)) continue;
    const kindLabel = raw.kind === 'group' ? '群聊' : raw.kind === 'peek' ? '偷看' : '私聊';
    consider(kindLabel, str(raw.conversationName), str(raw.time), str(raw.id), str(raw.dateTime));
  }
  for (const msg of getSentUserMessagesForChat(phoneStore.character?.avatar ?? '')) {
    consider(msg.kind === 'group' ? '群聊' : '私聊', msg.conversationName, msg.time.slice(0, 5), msg.id, msg.dateTime);
  }
  return [...latest.values()].map(item => `${item.label} 最后 ${item.time}`);
}

/**
 * V0.2 §5：最近消息（每条都带时间）。每个会话取最近 3 条（总账 + 本机保存的用户消息），
 * 格式：`- 私聊 网名｜21:34 遇露：正文`。给自动回复提供带时间的对话上下文。
 */
function collectRecentMessagesWithTime(): string[] {
  const modules: unknown = phoneStore.state?.modules;
  const messages = isRecord(modules) ? modules.messages : undefined;
  const records = isRecord(messages) && Array.isArray(messages.records) ? messages.records : [];
  interface RecentLine { kindLabel: string; name: string; dateTime: string; id: string; time: string; sender: string; text: string }
  const all: RecentLine[] = [];
  for (const raw of records) {
    if (!isRecord(raw)) continue;
    const text = str(raw.text);
    const name = str(raw.conversationName);
    const time = str(raw.time);
    if (text === '' || name === '' || time === '') continue;
    all.push({
      kindLabel: raw.kind === 'group' ? '群聊' : raw.kind === 'peek' ? '偷看' : '私聊',
      name,
      dateTime: str(raw.dateTime),
      id: str(raw.id),
      time,
      sender: str(raw.sender) || '对方',
      text,
    });
  }
  for (const msg of getSentUserMessagesForChat(phoneStore.character?.avatar ?? '')) {
    if (msg.text.trim() === '') continue;
    all.push({
      kindLabel: msg.kind === 'group' ? '群聊' : '私聊',
      name: msg.conversationName,
      dateTime: msg.dateTime,
      id: msg.id,
      time: msg.time.slice(0, 5),
      sender: '我',
      text: msg.text,
    });
  }
  const groups = new Map<string, RecentLine[]>();
  for (const line of all) {
    const key = `${line.kindLabel}:${line.name}`;
    const bucket = groups.get(key) ?? [];
    bucket.push(line);
    groups.set(key, bucket);
  }
  const out: string[] = [];
  for (const bucket of groups.values()) {
    bucket.sort((left, right) => (left.dateTime < right.dateTime ? -1 : left.dateTime > right.dateTime ? 1 : left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
    for (const line of bucket.slice(-3)) {
      const text = line.text.replace(/\s+/g, ' ').trim();
      const clipped = text.length > 36 ? `${text.slice(0, 36)}…` : text;
      out.push(`- ${line.kindLabel} ${line.name}｜${line.time} ${line.sender}：${clipped}`);
    }
  }
  return out;
}

interface PromptPlan {
  keys: AutoReplyAppKey[];
  user: string;
  system: string;
}

/** 各启用 App 对应的外部 AI 视图（与 plan 的「共享基建」约定一致）。 */
export function autoReplyViewForKey(key: AutoReplyAppKey): 'privateChat' | 'groupChat' | 'dynamic' | 'liveList' {
  switch (key) {
    case 'group_chat': return 'groupChat';
    case 'dynamic': return 'dynamic';
    case 'live_list': return 'liveList';
    default: return 'privateChat';
  }
}

/**
 * 本轮生成用的外部 AI 视图：一次调用对应一个 view（决定主/副 API 与格式指导）。
 * 自动回复大多由私聊消息触发；没有私聊开关时退回第一个启用项。
 */
export function autoReplyViewForKeys(keys: AutoReplyAppKey[]): 'privateChat' | 'groupChat' | 'dynamic' | 'liveList' {
  if (keys.includes('private_chat')) return 'privateChat';
  return keys.length > 0 ? autoReplyViewForKey(keys[0]!) : 'privateChat';
}

function buildAutoReplyPrompt(keys: AutoReplyAppKey[]): PromptPlan | null {
  const state = phoneStore.state;
  if (!state) return null;
  const contacts = collectContacts();
  const groupNames = collectGroupNames();

  const parts: string[] = [
    '你负责帮手机 App 生成「角色主动发来的内容」（自动回复/主动消息）。请根据最近的剧情让角色们自然地更新手机内容。',
    '严格输出一个 JSON 对象，不要输出 Markdown 代码围栏以外的解释文字。',
    `只输出 1-${AUTO_REPLY_MAX_ITEMS} 条，宁少勿多；内容必须贴合角色线上聊天风格与当前剧情。`,
  ];

  if (contacts.length > 0) {
    const lines = contacts.map(contact => {
      const style = contact.onlineStyle !== '' ? `（线上风格：${contact.onlineStyle}）` : '';
      const nickPart = contact.nickname !== '' && contact.nickname !== contact.name ? `，姓名：${contact.name}` : '';
      return `- 网名：${contact.nickname !== '' ? contact.nickname : contact.name}${nickPart}${style}`;
    });
    parts.push(`可用的联系人（sender/conversation/name 只能使用下面的网名或姓名，禁止出现其他人）：\n${lines.join('\n')}`);
  } else {
    parts.push('当前角色卡没有登记联系人：如需生成私聊/群聊，请返回空数组。');
  }
  if (groupNames.length > 0) {
    parts.push(`可用的群聊（group 字段必须逐字使用下面的群名，禁止虚构新群）：\n${groupNames.map(name => `- ${name}`).join('\n')}`);
  } else {
    parts.push('当前没有登记群聊：group_chat 必须返回空数组（输出里不要有 group 项）。');
  }
  parts.push('禁止写「我」/用户本人发出的消息，只写角色发来的内容。时间 time 用当前时间附近的 HH:mm（24 小时制）。');

  // V0.2 §5：内部 AI 同规则——提示词必须携带上一条消息时间，要求新时间晚于它。
  const lastTimes = collectLastMessageTimes();
  if (lastTimes.length > 0) {
    parts.push(`各聊天最后一条消息时间（新消息的 time 必须晚于对应聊天的最后时间）：\n${lastTimes.map(item => `- ${item}`).join('\n')}`);
  }
  // 每条消息都带时间：最近消息上下文（每会话最近 3 条）。
  const recentMessages = collectRecentMessagesWithTime();
  if (recentMessages.length > 0) {
    parts.push(`最近消息（每条都带时间；新消息的 time 必须晚于同一聊天的最后一条）：\n${recentMessages.join('\n')}`);
  }

  const sections: string[] = [];
  if (keys.includes('private_chat')) {
    sections.push(
      '- 私聊消息：{"app":"private_chat","conversation":"对方网名","sender":"网名或姓名","text":"正文","time":"HH:mm"}',
    );
  }
  if (keys.includes('group_chat')) {
    sections.push(
      '- 群聊消息：{"app":"group_chat","group":"群名","sender":"发言人网名","text":"正文","time":"HH:mm"}',
    );
  }
  if (keys.includes('dynamic')) {
    sections.push(
      '- 朋友圈动态：{"app":"dynamic","name":"发布者昵称","content":"动态正文","time":"HH:mm"}（不要输出图片 URL；imageDesc 可选配图文字描述）',
    );
  }
  if (keys.includes('live_list')) {
    sections.push(
      '- 直播间：{"app":"live_list","name":"主播名","title":"直播间标题","roomDesc":"直播间简介","status":"live","viewers":数字}',
    );
  }

  const outputKeys: string[] = [];
  if (keys.includes('private_chat')) outputKeys.push('private_chat');
  if (keys.includes('group_chat')) outputKeys.push('group_chat');
  if (keys.includes('dynamic')) outputKeys.push('dynamic');
  if (keys.includes('live_list')) outputKeys.push('live_list');

  parts.push(
    `输出格式：{"messages":[…]}，messages 里每一项只能是：\n${sections.join('\n')}`,
  );
  parts.push(`"app" 字段只能取：${outputKeys.join(' / ')}；messages 数组最多 ${AUTO_REPLY_MAX_ITEMS} 条。`);
  parts.push('示例（仅供参考，不要照抄内容）：{"messages":[{"app":"private_chat","conversation":"网名","sender":"网名","text":"…","time":"21:34"}]}');

  const system = [
    '你是剧情续写助手；只输出 JSON；不要 Markdown 围栏以外的解释；',
    '内容要贴合角色线上风格（可附上联系人的 onlineStyle）。',
  ].join('');

  return { keys, user: parts.join('\n\n'), system };
}

// ============================================================================
// AI 输出解析
// ============================================================================

export interface AutoReplyItem {
  app: string;
  conversation: string;
  group: string;
  sender: string;
  text: string;
  time: string;
  content: string;
  name: string;
  title: string;
  roomDesc: string;
  status: string;
  viewers: number;
}

function asIsoTime(value: unknown): string {
  const raw = str(value);
  if (raw === '') return '';
  const match = /(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(raw);
  if (!match) return '';
  const hour = Math.min(23, Number(match[1]));
  const minute = Math.min(59, Number(match[2]));
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** 把 AI 输出解析成条目；结构非法返回 null。 */
export function parseAutoReplyPayload(text: string): AutoReplyItem[] | null {
  const payload = extractJsonPayload(text);
  if (!isRecord(payload)) return null;
  const rawMessages = payload.messages;
  if (!Array.isArray(rawMessages)) return null;
  const items: AutoReplyItem[] = [];
  for (const raw of rawMessages) {
    if (!isRecord(raw)) continue;
    const app = str(raw.app).toLowerCase().replace(/[\s_-]+/g, '');
    // 直播状态：status 字符串优先；兼容 ended 布尔（true=已结束）。
    const statusText = raw.status !== undefined && raw.status !== null
      ? str(raw.status)
      : raw.ended === true
        ? 'ended'
        : raw.ended === false
          ? 'live'
          : '';
    items.push({
      app,
      conversation: str(raw.conversation ?? raw.contact),
      group: str(raw.group ?? raw.groupName),
      sender: str(raw.sender ?? raw.speaker ?? raw.name),
      text: str(raw.text ?? raw.message ?? raw.content),
      time: asIsoTime(raw.time),
      content: str(raw.content ?? raw.text),
      name: str(raw.name ?? raw.author ?? raw.nickname),
      title: str(raw.title ?? raw.roomTitle ?? raw.room_title),
      roomDesc: str(raw.roomDesc ?? raw.room_desc ?? raw.desc ?? raw.description),
      status: statusText.toLowerCase(),
      viewers: typeof raw.viewers === 'number' && Number.isFinite(raw.viewers) ? Math.max(0, Math.floor(raw.viewers)) : 0,
    });
  }
  return items;
}

/** 已登记的私聊网名/姓名（供校验 sender/conversation）。 */
function knownPrivateNames(): Set<string> {
  const names = new Set<string>();
  for (const contact of collectContacts()) {
    if (contact.nickname !== '') names.add(contact.nickname);
    if (contact.name !== '') names.add(contact.name);
  }
  return names;
}

function knownGroupNames(): Set<string> {
  return new Set(collectGroupNames());
}

function pickTime(item: AutoReplyItem, fallback: string): string {
  return item.time !== '' ? item.time : fallback;
}

/** 解析出的条目按输出契约分桶；不认识的 app 忽略。 */
export interface AutoReplyBuckets {
  privateItems: AutoReplyItem[];
  groupItems: AutoReplyItem[];
  dynamicItems: AutoReplyItem[];
  liveItems: AutoReplyItem[];
}

function bucketItems(items: AutoReplyItem[], keys: AutoReplyAppKey[]): AutoReplyBuckets {
  const buckets: AutoReplyBuckets = { privateItems: [], groupItems: [], dynamicItems: [], liveItems: [] };
  for (const item of items) {
    if (item.app === 'privatechat' && keys.includes('private_chat')) buckets.privateItems.push(item);
    else if (item.app === 'groupchat' && keys.includes('group_chat')) buckets.groupItems.push(item);
    else if (item.app === 'dynamic' && keys.includes('dynamic')) buckets.dynamicItems.push(item);
    else if (item.app === 'livelist' && keys.includes('live_list')) buckets.liveItems.push(item);
  }
  return buckets;
}

function isNonEmpty(value: string): boolean {
  return value.trim() !== '';
}

// ============================================================================
// 生成主流程
// ============================================================================

/** 把动态条目转成 dynamic ingest 认识的 payload（形状读 src/modules/dynamic/ingest.ts）。 */
function buildDynamicPayload(items: AutoReplyItem[]): { posts: Array<{ name: string; content: string; time: string; imageDesc?: string }> } {
  const posts: Array<{ name: string; content: string; time: string; imageDesc?: string }> = [];
  for (const item of items) {
    const name = item.name !== '' ? item.name : item.sender;
    const content = item.content !== '' ? item.content : item.text;
    if (name === '' || content === '') continue;
    posts.push({
      name,
      content,
      time: item.time !== '' ? item.time : new Date().toTimeString().slice(0, 5),
    });
  }
  return { posts };
}

/** 把直播条目转成 live ingest 认识的 payload（形状读 src/modules/live/ingest.ts）。 */
function buildLivePayload(items: AutoReplyItem[]): { rooms: Array<Record<string, unknown>> } {
  const rooms: Array<Record<string, unknown>> = [];
  for (const item of items) {
    const name = item.name !== '' ? item.name : item.sender;
    if (name === '') continue;
    const room: Record<string, unknown> = {
      streamer: name,
      title: item.title !== '' ? item.title : `${name}的直播间`,
    };
    if (isNonEmpty(item.roomDesc)) room.roomDesc = item.roomDesc;
    if (isNonEmpty(item.status)) room.status = item.status;
    if (item.viewers > 0) room.viewers = item.viewers;
    rooms.push(room);
  }
  return { rooms };
}

/** 手机内部生成块的 ingest 上下文：不挂楼层（floor=null），同内容幂等。 */
function buildIngestContext(type: string, payload: UnknownRecord): PhoneAppIngestContext {
  return {
    type,
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: Date.now(),
  };
}

/**
 * 执行一轮自动回复生成（旧版 V6.19 的「自动消息」）：
 * - 前置检查不通过时返回 `{ran:false, reason}`；
 * - 通过时按启用 App 合并成一个外部 AI 调用，解析结果按 App 分发入库；
 * - 私聊/群聊复用消息模块的解析/编号/排序入库（不写 source 字段），动态/直播走各模块 ingest；
 * - 只有实际写入了内容才 scheduleSave 一次。
 */
export async function runAutoReplyGeneration(options: {
  fetchImpl?: ExternalAiFetch;
  now?: number;
} = {}): Promise<AutoReplyRunResult> {
  const state = phoneStore.state;
  if (!state) return { ran: false, reason: 'no-state', addedMessages: 0, wroteDynamic: false, wroteLive: false };

  const settings = readAutoReplySettings(state);
  const keys = enabledAutoReplyApps(settings);
  if (keys.length === 0) {
    return { ran: false, reason: 'disabled', addedMessages: 0, wroteDynamic: false, wroteLive: false };
  }

  const view = autoReplyViewForKeys(keys);
  if (!isExternalAiConfigured(view)) {
    console.info('[小手机] 自动回复未启用：尚未配置外部 API（设置 → API 配置）。');
    return { ran: false, reason: 'not-configured', addedMessages: 0, wroteDynamic: false, wroteLive: false };
  }

  const plan = buildAutoReplyPrompt(keys);
  if (!plan) {
    return { ran: false, reason: 'no-state', addedMessages: 0, wroteDynamic: false, wroteLive: false };
  }

  const result: AutoReplyRunResult = { ran: true, addedMessages: 0, wroteDynamic: false, wroteLive: false };

  // 一次调用覆盖所有启用 App（view 决定主/副 API 与格式指导）。
  const chat = readChatId();
  const background = await readReplyBackground([]);
  const chatChanged = () => state !== phoneStore.state || chat !== readChatId();
  if (chatChanged()) return { ...result, error: '聊天已切换。' };
  const ai = await callExternalAi({
    view,
    user: plan.user,
    system: [background, plan.system].filter(Boolean).join('\n\n'),
    timeoutMs: AUTO_REPLY_TIMEOUT_MS,
    fetchImpl: options.fetchImpl,
  });
  if (chatChanged()) return { ...result, error: '聊天已切换。' };
  if (!ai.ok) {
    result.error = ai.error ?? '外部 AI 请求失败。';
    return result;
  }

  const items = parseAutoReplyPayload(ai.text);
  if (items === null) {
    result.error = 'AI 返回的内容无法解析。';
    return result;
  }

  const now = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const clock = new Date(now).toTimeString().slice(0, 5);
  const buckets = bucketItems(items, keys);
  const privateNames = knownPrivateNames();
  const groupNames = knownGroupNames();
  let changed = false;

  // ---- 私聊 / 群聊：拼成新版消息文本后复用消息模块的解析/编号/排序入库 ----
  const chatLines: string[] = [];
  for (const item of buckets.privateItems.slice(0, AUTO_REPLY_MAX_ITEMS)) {
    if (item.conversation === '' || item.text === '') continue;
    // 名字必须来自角色卡联系人；AI 虚构的对象直接跳过，不产生「未登记」会话。
    if (!privateNames.has(item.conversation) || (item.sender !== '' && !privateNames.has(item.sender))) continue;
    chatLines.push(`私聊：${item.conversation}`, `${pickTime(item, clock)} ${item.text}`);
  }
  for (const item of buckets.groupItems.slice(0, AUTO_REPLY_MAX_ITEMS)) {
    if (item.group === '' || item.sender === '' || item.text === '') continue;
    // 群名必须来自角色卡；发言人可以是联系人，也可以是群里其他成员（不做强校验）。
    if (!groupNames.has(item.group)) continue;
    chatLines.push(`群聊：${item.group}`, `${pickTime(item, clock)} ${item.sender} ${item.text}`);
  }

  if (chatLines.length > 0) {
    // 复用消息模块的 ingestAutoReplyMessages：解析 + 编号推导（deriveMessageIds）+ 去重排序，
    // unread=true、不写 sourceChatId/sourceFloor（不挂楼层），且函数内部不 scheduleSave。
    const added = ingestAutoReplyMessages(chatLines.join('\n'), { date: now });
    if (added.added > 0) {
      result.addedMessages = added.added;
      changed = true;
    }
  }

  // ---- 动态 / 直播：直接调模块 ingest（手机内部生成不挂楼层，不会被重生成清掉） ----
  if (buckets.dynamicItems.length > 0) {
    const payload = buildDynamicPayload(buckets.dynamicItems.slice(0, AUTO_REPLY_MAX_ITEMS));
    if (payload.posts.length > 0) {
      const module = getPhoneModule('dynamic');
      const ingest = module?.ingest;
      if (module && typeof ingest === 'function' && state) {
        try {
          const accepted = ingest(state, payload as unknown as Record<string, unknown>, buildIngestContext('dynamic', payload));
          if (accepted) {
            result.wroteDynamic = true;
            changed = true;
          }
        } catch (error) {
          console.warn('[小手机] 自动回复写入动态失败：', error);
        }
      }
    }
  }

  if (buckets.liveItems.length > 0) {
    const payload = buildLivePayload(buckets.liveItems.slice(0, AUTO_REPLY_MAX_ITEMS));
    if (payload.rooms.length > 0) {
      const module = getPhoneModule('live');
      const ingest = module?.ingest;
      if (module && typeof ingest === 'function' && state) {
        try {
          const accepted = ingest(state, payload as unknown as Record<string, unknown>, buildIngestContext('liveList', payload));
          if (accepted) {
            result.wroteLive = true;
            changed = true;
          }
        } catch (error) {
          console.warn('[小手机] 自动回复写入直播列表失败：', error);
        }
      }
    }
  }

  // 统一保存一次（消息入库与模块 ingest 都只改内存，不各自落盘）。
  if (changed) scheduleSave();
  return result;
}

// ============================================================================
// GENERATION_ENDED 订阅
// ============================================================================

let autoReplyUnsubscribers: TavernUnsubscribe[] = [];
let autoReplyTimers = new Set<ReturnType<typeof setTimeout>>();

function clearAutoReplyTimers(): void {
  for (const timer of autoReplyTimers) {
    clearTimeout(timer);
  }
  autoReplyTimers.clear();
}

/** GENERATION_ENDED 触发的一轮（延迟执行，带防重跑）。 */
function scheduleAutoReplyRun(): void {
  if (!isTavernAvailable()) return;
  const chatId = readChatId();
  const chat = readChat();
  const chatLength = chat.length;
  const messageHash = lastAssistantFingerprint(chat);
  if (shouldSkipForRepeat(chatId, chatLength, messageHash)) return;
  rememberRun(chatId, chatLength, messageHash);
  const timer = setTimeout(() => {
    autoReplyTimers.delete(timer);
    try {
      void runAutoReplyGeneration();
    } catch (error) {
      console.warn('[小手机] 自动回复生成失败：', error);
    }
  }, AUTO_REPLY_DELAY_MS);
  autoReplyTimers.add(timer);
}

/**
 * 订阅 GENERATION_ENDED（与 app-content-capture 同款接线）并延迟执行自动回复。
 * 返回幂等的清理函数：取消订阅并丢弃还没触发的延迟任务。
 */
export function installAutoReplyGeneration(): () => void {
  uninstallAutoReplyGeneration();
  try {
    const eventName = getTavernEvents().GENERATION_ENDED ?? 'GENERATION_ENDED';
    autoReplyUnsubscribers.push(onTavernEvent(eventName, scheduleAutoReplyRun));
  } catch (error) {
    console.warn('[小手机] 无法订阅酒馆事件 GENERATION_ENDED（自动回复）：', error);
  }
  return uninstallAutoReplyGeneration;
}

/** 取消自动回复的事件订阅与延迟任务（幂等）。 */
export function uninstallAutoReplyGeneration(): void {
  for (const off of autoReplyUnsubscribers.splice(0)) {
    try {
      off();
    } catch (error) {
      console.warn('[小手机] 取消自动回复事件订阅失败：', error);
    }
  }
  clearAutoReplyTimers();
}
