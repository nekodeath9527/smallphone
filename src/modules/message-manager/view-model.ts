/**
 * 消息管理（只读总账 + 当前角色本机用户消息）的视图模型。
 *
 * 数据源：
 *  - `state.modules.messages.records`（task-3 的 StoredMessage[]，按 id 升序稳定排序）；
 *  - 当前角色本机保存的用户预发送消息（outgoing-store，只在本机 localStorage，不进总账/角色卡）。
 *
 * 合并规则（与 ChatDetail 一致）：
 *  - 总账记录与本机副本同编号时以总账为准（只显示 records 那条，避免 AI 转写/复述后重复）；
 *  - 本机消息不算未读（`unread` 恒为 false，「只看未读」时排除）；
 *  - 搜索范围：编号 / 会话名 / 正文 / 发言人（本机消息的发言人为「我」）。
 *
 * 本文件只读取并整理为显示行；不修改 records，也不改本机存储（删除由 View 调 removeSentUserMessage）。
 */

export interface MessageManagerRow {
  key: string;
  id: string;
  kindLabel: string;
  conversation: string;
  sender: string;
  timeLabel: string;
  summary: string;
  fullText: string;
  unread: boolean;
  /** true = 当前角色本机保存的用户预发送消息（不进总账；删除只移除本机副本）。 */
  local: boolean;
}

export type MessageManagerKindFilter = 'all' | 'private' | 'group';

export interface MessageManagerFilters {
  /** 搜索内容/会话/发言人/消息编号，忽略大小写与首尾空白。 */
  query?: string;
  kind?: MessageManagerKindFilter;
  unreadOnly?: boolean;
}

/**
 * 视图模型需要的最小「本机用户消息」形状（`SentUserMessage` 满足）。
 * 只读取展示所需字段；`avatar` 归属由调用方先通过 `getSentUserMessagesForCharacter` 过滤。
 */
export interface MessageManagerLocalMessage {
  id: string;
  kind?: 'private' | 'group' | string;
  conversationName?: string;
  text?: string;
  time?: string;
  dateTime?: string;
  createdAt?: number;
  avatar?: string;
}

export interface MessageManagerViewModel {
  /** 总账里的全部记录数（不受筛选影响；不含本机用户消息）。 */
  total: number;
  /** 当前角色本机保存、且与总账去重后的用户消息数（不含在 total 里；不受筛选影响）。 */
  localTotal: number;
  /** 总账 + 本机用户消息（去重后）的总条数，即列表可显示的基数。 */
  combinedTotal: number;
  /** 符合当前搜索/筛选条件的条数（未截断前，含本机用户消息；「只看未读」时不含本机）。 */
  matched: number;
  /** 匹配的总账记录数。 */
  matchedRecords: number;
  /** 匹配的本机用户消息数。 */
  matchedLocal: number;
  rows: MessageManagerRow[];
  hasMore: boolean;
  readable: boolean;
  /** 是否启用了任一搜索/筛选条件。 */
  filtered: boolean;
}

/**
 * 「正文卡片」数据源：从当前聊天最近的 assistant 楼层里抽出手机内容块。
 *
 * 旧版是直接改写酒馆正文 HTML 注入 `<details>` 折叠卡；新版不改正文，改为在手机里
 * 单独看这些块（见 `card-view.ts`）。这里只负责从聊天楼层取值，不解析内容。
 */
export interface AppBlockSource {
  /** 楼层（1 开始）。 */
  floor: number;
  /** 该楼层的原始正文。 */
  text: string;
}

/**
 * 从聊天记录里取最近 `limit` 层的 assistant 正文（跳过用户/系统楼层）。
 * `chat` 是酒馆 `getContext().chat` 的形状（`{ mes, is_user }`）。
 */
export function collectRecentAssistantTexts(chat: unknown, limit = 30): AppBlockSource[] {
  if (!Array.isArray(chat) || chat.length === 0) return [];
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 30;
  const out: AppBlockSource[] = [];
  for (let index = chat.length - 1; index >= 0 && out.length < safeLimit; index -= 1) {
    const item: unknown = chat[index];
    if (typeof item !== 'object' || item === null) continue;
    const record = item as { mes?: unknown; is_user?: unknown; is_system?: unknown };
    if (record.is_user === true || record.is_system === true) continue;
    if (typeof record.mes !== 'string' || record.mes.trim() === '') continue;
    out.push({ floor: index + 1, text: record.mes });
  }
  return out.reverse();
}

type UnknownRecord = Record<string, unknown>;

const SUMMARY_LIMIT = 72;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function pick(record: UnknownRecord, keys: readonly string[]): string {
  for (const key of keys) {
    const value = text(record[key]);
    if (value) return value;
  }
  return '';
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 从 18 位编号里兜底取时间：4 位楼层 + YYMMDDHHMMSS + 2 位角色码。 */
function decodeIdTime(id: string): { dateTime: string; time: string; timeMs: number } | null {
  const match = /^[0-9A-F]{4}(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})[0-9A-F]{2}$/.exec(id);
  if (!match) return null;
  const year = 2000 + Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) return null;

  const date = new Date(year, month - 1, day, hour, minute, second);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    !Number.isFinite(date.getTime())
  ) {
    return null;
  }

  const clock = `${pad2(hour)}:${pad2(minute)}${second === 0 ? '' : `:${pad2(second)}`}`;
  return {
    dateTime: `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
    time: clock,
    timeMs: date.getTime(),
  };
}

function parseDateTimeMs(value: string): number {
  const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(value.trim());
  if (!match) return 0;
  const ms = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6] ?? '0'),
  ).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function numericMs(value: unknown): number {
  let numeric = Number.NaN;
  if (typeof value === 'number') numeric = value;
  else if (typeof value === 'string' && /^\d{10,13}$/.test(value.trim())) numeric = Number(value.trim());
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  // 10 位按秒处理；13 位按毫秒处理。
  return numeric < 1e12 ? numeric * 1000 : numeric;
}

function formatMs(ms: number): string {
  const date = new Date(ms);
  if (!Number.isFinite(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function timeFromDateTime(value: string): string {
  const match = /[ T](\d{1,2}:\d{2}(?::\d{2})?)/.exec(value);
  return match ? match[1]! : '';
}

function summarize(raw: string): { summary: string; fullText: string } {
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  if (!collapsed) return { summary: '（无正文）', fullText: '' };
  const chars = Array.from(collapsed);
  const summary = chars.length > SUMMARY_LIMIT ? `${chars.slice(0, SUMMARY_LIMIT).join('')}…` : collapsed;
  return { summary, fullText: collapsed };
}

interface PreparedRow extends MessageManagerRow {
  sortMs: number;
  order: number;
  /** 原始类型，用于私聊/群聊筛选（未识别的为空串）。 */
  kind: MessageManagerKindFilter;
}

function normalizeRecord(raw: unknown, index: number): PreparedRow | null {
  if (typeof raw === 'string') {
    const { summary, fullText } = summarize(raw);
    return {
      key: `row-${index}`,
      id: '',
      kindLabel: '',
      conversation: '未命名会话',
      sender: '',
      timeLabel: '时间未知',
      summary,
      fullText,
      unread: false,
      local: false,
      kind: 'all',
      sortMs: 0,
      order: index,
    };
  }
  if (!isRecord(raw)) return null;

  const id = pick(raw, ['id', 'messageId', 'msgId']);
  const kindRaw = pick(raw, ['kind', 'conversationKind', 'type']);
  const kindLabel = kindRaw === 'group' ? '群聊' : kindRaw === 'private' ? '私聊' : '';
  const kind: MessageManagerKindFilter = kindRaw === 'group' ? 'group' : kindRaw === 'private' ? 'private' : 'all';
  const conversation =
    pick(raw, ['conversationName', 'conversation', 'chatName', 'groupName', 'targetName', 'target']) ||
    '未命名会话';
  const sender = pick(raw, ['sender', 'senderName', 'nickname', 'speaker', 'from']);
  const body = pick(raw, ['text', 'content', 'body', 'message', 'raw']);
  const decoded = decodeIdTime(id);

  const dateTimeField = pick(raw, ['dateTime', 'datetime', 'sentDateTime', 'sentAt']).replace('T', ' ');
  const timeField = pick(raw, ['time', 'sentTime']);
  const numeric = numericMs(raw.timestamp ?? raw.createdAt ?? raw.sentAt ?? raw.at ?? raw.ts);

  let sortMs = 0;
  if (dateTimeField) sortMs = parseDateTimeMs(dateTimeField);
  if (!sortMs && numeric) sortMs = numeric;
  if (!sortMs && decoded) sortMs = decoded.timeMs;

  let timeLabel = '';
  if (dateTimeField) {
    const datePart = dateTimeField.slice(0, 10);
    const hasDate = /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(datePart);
    if (hasDate) {
      const clock = timeField || decoded?.time || timeFromDateTime(dateTimeField);
      timeLabel = clock ? `${datePart} ${clock}` : dateTimeField;
    } else {
      timeLabel = timeField && dateTimeField !== timeField ? `${dateTimeField} ${timeField}` : dateTimeField;
    }
  } else if (decoded) {
    timeLabel = `${decoded.dateTime.slice(0, 10)} ${timeField || decoded.time}`;
  } else if (numeric) {
    timeLabel = formatMs(numeric);
  } else if (timeField) {
    timeLabel = timeField;
  }
  if (!timeLabel) timeLabel = '时间未知';

  const { summary, fullText } = summarize(body);

  return {
    key: `${id || 'row'}-${index}`,
    id,
    kindLabel,
    conversation,
    sender,
    timeLabel,
    summary,
    fullText,
    unread: raw.unread === true,
    local: false,
    kind,
    sortMs,
    order: index,
  };
}

/** 把一条本机保存的用户预发送消息整理成显示行；形状不对/没有编号返回 null。 */
function normalizeLocalMessage(raw: unknown, index: number): PreparedRow | null {
  if (!isRecord(raw)) return null;
  const id = text(raw.id);
  if (!id) return null;
  const kindRaw = text(raw.kind);
  const kind: MessageManagerKindFilter = kindRaw === 'group' ? 'group' : kindRaw === 'private' ? 'private' : 'all';
  const kindLabel = kind === 'group' ? '群聊' : kind === 'private' ? '私聊' : '';
  const conversation = text(raw.conversationName) || '未命名会话';
  const body = text(raw.text);
  const decoded = decodeIdTime(id);
  const numeric = numericMs(raw.createdAt);
  const dateTimeField = text(raw.dateTime).replace('T', ' ');
  const timeField = text(raw.time);

  let sortMs = 0;
  if (dateTimeField) sortMs = parseDateTimeMs(dateTimeField);
  if (!sortMs && numeric) sortMs = numeric;
  if (!sortMs && decoded) sortMs = decoded.timeMs;

  let timeLabel = '';
  if (dateTimeField) {
    const datePart = dateTimeField.slice(0, 10);
    const hasDate = /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}$/.test(datePart);
    if (hasDate) {
      const clock = timeField || timeFromDateTime(dateTimeField) || decoded?.time || '';
      timeLabel = clock ? `${datePart} ${clock}` : dateTimeField;
    } else {
      timeLabel = timeField && dateTimeField !== timeField ? `${dateTimeField} ${timeField}` : dateTimeField;
    }
  } else if (decoded) {
    timeLabel = `${decoded.dateTime.slice(0, 10)} ${timeField || decoded.time}`;
  } else if (numeric) {
    timeLabel = formatMs(numeric);
  } else if (timeField) {
    timeLabel = timeField;
  }
  if (!timeLabel) timeLabel = '时间未知';

  const { summary, fullText } = summarize(body);
  return {
    key: `local-${id}-${index}`,
    id,
    kindLabel,
    conversation,
    // 本机用户消息的发言人固定为「我」，与聊天详情右侧气泡一致；搜索「我」也能命中。
    sender: '我',
    timeLabel,
    summary,
    fullText,
    unread: false,
    local: true,
    kind,
    sortMs,
    order: index,
  };
}

function extractRecords(moduleState: unknown): { list: unknown[]; readable: boolean } {
  if (moduleState === null || moduleState === undefined) return { list: [], readable: true };
  if (Array.isArray(moduleState)) return { list: moduleState, readable: true };
  if (!isRecord(moduleState)) return { list: [], readable: false };

  const records = moduleState.records;
  if (records === null || records === undefined) return { list: [], readable: true };
  if (Array.isArray(records)) return { list: records, readable: true };
  // 正常是数组；若旧/外部数据是「id -> 记录」的对象，也按只读列表兼容。
  if (isRecord(records)) return { list: Object.values(records), readable: true };
  return { list: [], readable: false };
}

export function buildMessageManagerViewModel(
  moduleState: unknown,
  limit = 50,
  filters: MessageManagerFilters = {},
  localMessages: readonly MessageManagerLocalMessage[] = [],
): MessageManagerViewModel {
  const { list, readable } = extractRecords(moduleState);
  const total = list.length;
  const query = typeof filters.query === 'string' ? filters.query.trim().toLowerCase() : '';
  const kindFilter: MessageManagerKindFilter =
    filters.kind === 'private' || filters.kind === 'group' ? filters.kind : 'all';
  const unreadOnly = filters.unreadOnly === true;
  const filtered = query !== '' || kindFilter !== 'all' || unreadOnly;
  if (!readable) {
    return {
      total,
      localTotal: 0,
      combinedTotal: total,
      matched: 0,
      matchedRecords: 0,
      matchedLocal: 0,
      rows: [],
      hasMore: false,
      readable: false,
      filtered,
    };
  }

  const prepared: PreparedRow[] = [];
  const recordIds = new Set<string>();
  for (let index = 0; index < list.length; index++) {
    const row = normalizeRecord(list[index], index);
    if (row) {
      prepared.push(row);
      if (row.id) recordIds.add(row.id);
    }
  }

  // 合并当前角色的本机用户消息：
  // - 同编号在总账已存在（AI 转写/复述了用户消息）→ 以 records 为准，跳过本机副本；
  // - 本机条目自身重复只留第一条；
  // - 本机消息永远不算未读。
  const localRows: PreparedRow[] = [];
  const seenLocal = new Set<string>();
  const localList: readonly unknown[] = Array.isArray(localMessages) ? localMessages : [];
  for (let index = 0; index < localList.length; index++) {
    const row = normalizeLocalMessage(localList[index], index);
    if (!row) continue;
    if (recordIds.has(row.id) || seenLocal.has(row.id)) continue;
    seenLocal.add(row.id);
    localRows.push(row);
  }
  prepared.push(...localRows);
  const localTotal = localRows.length;

  // 先按搜索词 / 会话类型 / 只看未读筛选，再排序与截断；total 始终是总账全部条数。
  const matchedRows = prepared.filter(row => {
    if (kindFilter !== 'all' && row.kind !== kindFilter) return false;
    if (unreadOnly && !row.unread) return false; // 本机用户消息 unread=false → 「只看未读」时被排除
    if (query !== '') {
      const haystack = [row.id, row.conversation, row.sender, row.fullText, row.summary].join('\n').toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
  const matchedRecords = matchedRows.filter(row => !row.local).length;
  const matchedLocal = matchedRows.length - matchedRecords;

  // 最近的消息排在最上面；时间相同或缺失时，后写入的排在前面（同一时刻总账记录排在本机消息前）。
  matchedRows.sort((left, right) => {
    if (left.sortMs !== right.sortMs) return right.sortMs - left.sortMs;
    if (left.local !== right.local) return left.local ? 1 : -1;
    return right.order - left.order;
  });

  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 50;
  const rows: MessageManagerRow[] = matchedRows.slice(0, safeLimit).map(row => ({
    key: row.key,
    id: row.id,
    kindLabel: row.kindLabel,
    conversation: row.conversation,
    sender: row.sender,
    timeLabel: row.timeLabel,
    summary: row.summary,
    fullText: row.fullText,
    unread: row.unread,
    local: row.local,
  }));

  return {
    total,
    localTotal,
    combinedTotal: total + localTotal,
    matched: matchedRows.length,
    matchedRecords,
    matchedLocal,
    rows,
    hasMore: matchedRows.length > safeLimit,
    readable: true,
    filtered,
  };
}
