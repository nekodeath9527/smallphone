/**
 * 日历「AI 生成日程」（旧版 V6.19 日历生成能力的对应实现，1.0.0 task-9 gen-life）。
 *
 * 与旧版一致：日历的「生成」走「设置 → API 配置」自填的外部 AI（view `calendar`），
 * 视图按 viewApiMap 选主/副 API，格式指导取「设置 → 预设配置 → 自动填充」的
 * `phone_other_settings.formatGuide[calendar]`。
 *
 * 生成内容与 AI 内容块走同一条 ingest 路（ingestCalendarContent + stableContentHash），
 * 手动生成不带楼层（floor: null），不会被楼层重生成清掉（旧版「手动生成内容持久保留」）。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestCalendarContent } from './ingest';
import { toDateKey } from './view-model';

export interface CalendarGenerationResult {
  ok: boolean;
  /** 本次入库的事件条数（成功时返回）。 */
  added?: number;
  error?: string;
}

export interface CalendarGenerationOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
}

type UnknownRecord = Record<string, unknown>;

/** 当前联系人昵称列表（优先 nickname），供 AI 把角色事件挂在真人上；只读，不改 state。 */
function contactNames(): string[] {
  const card = phoneStore.state as unknown as { profile?: { contacts?: unknown } } | null;
  const contacts = Array.isArray(card?.profile?.contacts) ? (card!.profile!.contacts as unknown[]) : [];
  const names: string[] = [];
  for (const raw of contacts) {
    const record = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as UnknownRecord) : {};
    const name = typeof record.nickname === 'string' && record.nickname.trim() !== ''
      ? record.nickname.trim()
      : typeof record.name === 'string' ? record.name.trim() : '';
    if (name) names.push(name);
  }
  return names;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** YYYY-MM-DD / YYYY年M月D日 → 本地日期键；非法返回空串。 */
function parseDateKey(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = /^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(value.trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** HH:mm / H：m 或 "HH:mm - HH:mm" → 首个两位 HH:mm；非法返回空串。 */
function normalizeHm(value: unknown): string {
  if (typeof value !== 'string') return '';
  const match = /(\d{1,2})\s*[:：]\s*(\d{1,2})/.exec(value.trim());
  if (!match) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return '';
  return `${pad2(hour)}:${pad2(minute)}`;
}

interface EventTimeInfo {
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  /** 排序用毫秒时间（date + startTime；全天事件取当天 00:00）。 */
  at: number;
  /** 提示词展示用：有开始时间写「YYYY-MM-DD HH:mm」，全天写「YYYY-MM-DD（全天）」。 */
  label: string;
  /** 该事件这一行的时间描述（列表展示用）。 */
  timeLabel: string;
}

function eventTimeInfo(record: UnknownRecord): EventTimeInfo | null {
  const date = parseDateKey(record.date);
  if (date === '') return null;
  const startTime = normalizeHm(record.startTime) || normalizeHm(record.time);
  const endTime = startTime !== '' ? normalizeHm(record.endTime) : '';
  const title = typeof record.title === 'string' ? record.title.trim() : '';
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  const [hour, minute] = (startTime || '00:00').split(':').map(Number) as [number, number];
  const at = new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
  if (!Number.isFinite(at)) return null;
  const timeLabel = startTime !== '' ? (endTime !== '' ? `${startTime}-${endTime}` : startTime) : '全天';
  const label = startTime !== '' ? `${date} ${startTime}` : `${date}（全天）`;
  return { date, startTime, endTime, title, at, label, timeLabel };
}

/** 已有日程：最近若干条（新→旧）与最新一条时间（上一版数据时间）。 */
function readExistingEvents(): { recent: EventTimeInfo[]; latest: EventTimeInfo | null } {
  const calendar = (phoneStore.state as unknown as { modules?: { calendar?: { events?: unknown } } } | null)?.modules?.calendar;
  const rawEvents = calendar?.events;
  const events: unknown[] = Array.isArray(rawEvents) ? rawEvents : [];
  const rows: EventTimeInfo[] = [];
  for (const raw of events) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const info = eventTimeInfo(raw as UnknownRecord);
    if (info) rows.push(info);
  }
  rows.sort((left, right) => right.at - left.at);
  return { recent: rows.slice(0, 5), latest: rows[0] ?? null };
}

/** 构造用户提示：当前时间 + 已有最新日程时间 / 晚于它 + 联系人昵称 + 严格输出契约（events 2–5 条）。 */
function buildUserPrompt(
  contacts: string[],
  today: string,
  nowText: string,
  existing: { recent: EventTimeInfo[]; latest: EventTimeInfo | null },
  now: number,
): string {
  const latest = existing.latest;
  const nowLabel = `${today} ${nowText}`;
  // 新日程基准：已有最新日程（date+startTime）与当前时间取更晚者；已有最新为全天事件时须排到更晚的日期。
  const latestLaterThanNow = latest !== null && latest.at > now;
  let timeRule: string;
  if (latest === null) {
    timeRule = `日历里目前还没有日程；当前时间 ${nowLabel}。新日程必须晚于当前时间：date 更晚，或 date 相同且 startTime 更晚（world 全天事件请安排在明天或更晚的日期）；跨天按剧情合理顺延。`;
  } else if (latestLaterThanNow && latest.startTime === '') {
    timeRule = `已有最新日程时间是 ${latest.label}，当前时间 ${nowLabel}。新日程的 date 必须晚于 ${latest.date}（已有最新日程为全天事件，不能同日），跨天按剧情合理顺延。`;
  } else {
    const baselineLabel = latestLaterThanNow ? latest.label : nowLabel;
    timeRule = `已有最新日程时间是 ${latest.label}，当前时间 ${nowLabel}。新日程必须晚于 ${baselineLabel}：date 更晚，或 date 相同且 startTime 更晚（world 全天事件只写更晚的 date）；跨天按剧情合理顺延。`;
  }
  const existingText = existing.recent.length > 0
    ? `已有日程（最近 ${existing.recent.length} 条，按时间从新到旧，不要重复）：${existing.recent.map(item => `[${item.date} ${item.timeLabel}] ${item.title || '未命名日程'}`).join('；')}`
    : '';
  const contactText = contacts.length > 0
    ? `可用角色名（联系人昵称，角色事件请从这里选）：${contacts.join('、')}`
    : '可用角色名：没有联系人，角色事件请用「我」或与剧情相关的中性称呼。';
  return [
    `你是手机日历的日程生成器。请根据当前剧情，为角色卡的日历生成 2 到 5 条日程，覆盖 world（世界事件）、major（大型事件）、user（个人/用户事件）、character（角色事件）四种类型中的至少两种。`,
    `今天是 ${today}，当前时间 ${nowText}；日程应围绕当前剧情时间及其后几天展开。`,
    timeRule,
    existingText,
    contactText,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"events":[{"type":"world|major|user|character","date":"YYYY-MM-DD","title":"标题","description":"一句话描述","startTime":"HH:MM（可选）","endTime":"HH:MM（可选）","location":"地点（可选）","participants":"参与人（可选）","character":"关联角色（仅 character 类型）"}]}。',
    '- events 数组必须有 2 到 5 条；date 用 YYYY-MM-DD；world 类型不写时间（全天）；其余类型的 startTime/endTime 用两位 24 小时制 HH:MM。',
    '- 新日程的日期与时间必须晚于上面时间规则给出的基准，不能早于已有最新日程或当前时间。',
    '- 角色事件（type=character）的 character 字段只能用上面给出的联系人昵称或「我」。',
  ].filter(line => line !== '').join('\n');
}

/**
 * 日历「AI 生成日程」：调外部 AI 生成 2–5 条日程，经 ingestCalendarContent 入库并 scheduleSave。
 * 失败（未配置 / 网络 / 解析 / 空事件）不写 state，错误文案直接可展示。
 */
export async function generateCalendarEvents(options: CalendarGenerationOptions = {}): Promise<CalendarGenerationResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };
  if (!isExternalAiConfigured('calendar')) {
    return { ok: false, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' };
  }
  const now = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const nowDate = new Date(now);
  const today = toDateKey(nowDate);
  const nowText = `${pad2(nowDate.getHours())}:${pad2(nowDate.getMinutes())}`;
  const existing = readExistingEvents();
  const result = await callExternalAi({
    view: 'calendar',
    user: buildUserPrompt(contactNames(), today, nowText, existing, now),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。' };
  }
  const payloadRecord = payload as UnknownRecord;
  // 与 AI 内容块同一条入库路：同 blockHash 幂等去重；手动生成不带楼层，持久保留。
  const context: PhoneAppIngestContext = {
    type: 'calendar',
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: now,
  };
  const consumed = ingestCalendarContent(state, payloadRecord, context);
  if (!consumed) return { ok: false, error: 'AI 返回的内容不是日历格式，请重试。' };
  const events = Array.isArray(payloadRecord.events) ? payloadRecord.events : [];
  const added = events.filter(item => item && typeof item === 'object' && !Array.isArray(item)).length;
  scheduleSave();
  return { ok: true, added };
}
