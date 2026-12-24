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

/** 构造用户提示：今天日期 + 联系人昵称 + 严格输出契约（events 2–5 条）。 */
function buildUserPrompt(contacts: string[], today: string): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const contactText = contacts.length > 0
    ? `可用角色名（联系人昵称，角色事件请从这里选）：${contacts.join('、')}`
    : '可用角色名：没有联系人，角色事件请用「我」或与剧情相关的中性称呼。';
  return [
    `你是手机日历的日程生成器。请根据当前剧情，为角色卡的日历生成 2 到 5 条日程，覆盖 world（世界事件）、major（大型事件）、user（个人/用户事件）、character（角色事件）四种类型中的至少两种。`,
    `今天是 ${today}，当前时间 ${hh}:${mm}；日程应围绕今天到未来一周的剧情展开。`,
    contactText,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"events":[{"type":"world|major|user|character","date":"YYYY-MM-DD","title":"标题","description":"一句话描述","startTime":"HH:MM（可选）","endTime":"HH:MM（可选）","location":"地点（可选）","participants":"参与人（可选）","character":"关联角色（仅 character 类型）"}]}。',
    '- events 数组必须有 2 到 5 条；date 用 YYYY-MM-DD；world 类型不写时间（全天）。',
    '- 角色事件（type=character）的 character 字段只能用上面给出的联系人昵称或「我」。',
  ].join('\n');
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
  const today = toDateKey(new Date());
  const result = await callExternalAi({
    view: 'calendar',
    user: buildUserPrompt(contactNames(), today),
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
    timestamp: Date.now(),
  };
  const consumed = ingestCalendarContent(state, payloadRecord, context);
  if (!consumed) return { ok: false, error: 'AI 返回的内容不是日历格式，请重试。' };
  const events = Array.isArray(payloadRecord.events) ? payloadRecord.events : [];
  const added = events.filter(item => item && typeof item === 'object' && !Array.isArray(item)).length;
  scheduleSave();
  return { ok: true, added };
}
