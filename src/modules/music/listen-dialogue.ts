/**
 * 音乐 · 一起听 AI 对白（1.1.0 task-13 call-music）。
 *
 * 与旧 V6.19 一致（legacy-pretty-clean.mjs L5470 fetchListenTogetherDataFromAi）：
 * - partner 取一起听状态（state.modules.music.listenTogether.partnerName）；没有 → 可读错误；
 * - user prompt：有消息记录 `{我}正在和{对方}一起听歌\n消息记录：\n…\n请按照格式要求生成回复内容`，
 *   无记录 `{我}正在和{对方}一起听歌，暂无新消息，请按照格式要求生成回复内容`；
 * - extraInfo【一起听状态】：歌单（每行 `序号. 歌名 - 歌手`，当前播放标「(正在播放)」）+
 *   当前播放 + 播放总时长 + 已播放完成数；
 * - 响应为 message 同款 `{messages:[{t,c,time}]}`（t 允许 text / song-change / voice / …），
 *   旧版写进与对方的私聊消息流。
 *
 * 1.1.0 数据约定：不写酒馆楼层 —— 组块 `私聊：{partnerName}\n{HH:mm} {c}` 后经
 * messages 公共 index 的 ingestAutoReplyMessages 入库（unread、无 source 字段），
 * 统一 scheduleSave() 一次；失败不动 state。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import {
  callExternalAi,
  extractJsonPayload,
  isExternalAiConfigured,
  type ExternalAiFetch,
} from '../../platform/external-ai';
import { ingestAutoReplyMessages } from '../messages';
import { buildMusicViewModel, readMusicState } from './view-model';
import type { MusicTrack } from './view-model';

/** 旧版视图 key（FORMAT_GUIDE_KEYS 之一）：决定主/副 API 与「一起听」格式指导。 */
export const LISTEN_TOGETHER_VIEW = 'listenTogether';

export const LISTEN_NOT_CONFIGURED_ERROR =
  '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
export const LISTEN_PARSE_ERROR =
  'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';
export const LISTEN_NO_PARTNER_ERROR = '先邀请一起听/设置一起听对象';

export interface ListenTogetherOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
}

export interface ListenTogetherResult {
  ok: boolean;
  /** 本次实际入库的消息条数。 */
  added: number;
  /** 非错误情形的说明（如 AI 返回与已有消息重复）。 */
  skipped?: string;
  /** 失败原因（可读，直接展示给用户）。 */
  error?: string;
}

/** 一起听响应允许的消息类型（message 同款契约；t 允许 text / song-change / voice / …）。 */
const LISTEN_MESSAGE_TYPES = new Set([
  'text', 'voice', 'sticker', 'image', 'poke', 'transfer', 'file',
  'location', 'link', 'news', 'song-change', 'listen-accepted', 'listen-rejected', 'recalled',
]);

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function asTrimmedText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** `9:5` / `09:05` / `HH:mm:ss` → `HH:mm`；非法返回空串。 */
function normalizeTime(value: unknown): string {
  const raw = asTrimmedText(value);
  const match = /^(\d{1,2})\s*[:：]\s*(\d{1,2})(?:\s*[:：]\s*(\d{2}))?$/.exec(raw);
  if (match === null) return '';
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return '';
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) return '';
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function hhmm(now: Date): string {
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/** 最近对话上下文：与 partner 的已入库私聊消息（`HH:mm 正文`，最多 8 条）。 */
function collectListenContext(partnerName: string): string[] {
  let records: Array<{ time: string; text: string }> = [];
  try {
    const mod = phoneStore.state?.modules as UnknownRecord | undefined;
    const messages = mod?.messages as UnknownRecord | undefined;
    const list = Array.isArray(messages?.records) ? (messages.records as UnknownRecord[]) : [];
    const filtered = list.filter(item =>
      item.kind === 'private'
      && item.conversationName === partnerName
      && asTrimmedText(item.text) !== '',
    );
    records = filtered.slice(-8).map(item => ({
      time: asTrimmedText(item.time),
      text: asTrimmedText(item.text),
    }));
  } catch {
    records = [];
  }
  return records.map(record => (record.time ? `${record.time} ${record.text}` : record.text));
}

/** extraInfo【一起听状态】：歌单 / 当前播放 / 播放总时长（旧版同款结构）。 */
export function buildListenTogetherExtraInfo(
  tracks: MusicTrack[],
  currentIndex: number,
  completedCount: number,
  totalPlaySeconds: number,
): string {
  const lines = tracks.slice(0, 30).map((track, index) =>
    `${index + 1}. ${track.title} - ${track.artist}${index === currentIndex ? ' (正在播放)' : ''}`);
  const current = tracks[currentIndex];
  const currentLabel = current ? `${current.title} - ${current.artist}` : '无';
  const minutes = Math.max(0, Math.floor(totalPlaySeconds / 60));
  const seconds = Math.max(0, Math.floor(totalPlaySeconds % 60));
  return [
    `【一起听状态】`,
    `歌单（共${tracks.length}首）:`,
    lines.length > 0 ? lines.join('\n') : '（歌单为空）',
    '',
    `当前播放: ${currentLabel}`,
    `播放总时长: ${minutes}分${seconds}秒`,
    `已播放完成: ${completedCount}首`,
  ].join('\n');
}

/** user prompt：旧版同款开头 + 最近对话 + 时间基准 + JSON 输出契约。 */
export function buildListenTogetherPrompt(partnerName: string, messageLines: string[], now: Date): string {
  const me = '我';
  const lines: string[] = [];
  if (messageLines.length === 0) {
    lines.push(`${me}正在和${partnerName}一起听歌，暂无新消息，请按照格式要求生成回复内容`);
  } else {
    lines.push(`${me}正在和${partnerName}一起听歌`);
    lines.push('消息记录：');
    lines.push(messageLines.join('\n'));
    lines.push('请按照格式要求生成回复内容');
  }
  lines.push(`现在时间 ${hhmm(now)}；回复时间必须晚于最后一条记录并按剧情合理顺延（没有记录时用当前时间附近）。`);
  lines.push([
    '输出要求：只输出一个 JSON 对象，不要输出解释、Markdown 围栏以外的任何多余文本。',
    'JSON 结构：{"messages":[{"t":"text","c":"正文","time":"HH:mm"},…]}。',
    'messages 为 1 到 3 条；禁止输出我方（用户）发出的消息；每条的 time 用两位 HH:mm，且必须比已有消息晚。',
    't 允许：text / song-change / voice / sticker / image / poke / transfer / file / location / link / news / listen-accepted / listen-rejected；写法与手机正文一致：切歌用 c="[切歌 歌名 $ 歌手]"，一起听邀请/应答用 c="[一起听 歌名]" / c="[接受一起听]" / c="[拒绝一起听]"，voice 用 c="…[语音 8秒] 转写"，其余类型把对应标记直接写进 c。',
  ].join('\n'));
  return lines.join('\n');
}

/** 从响应 JSON 里取 messages 数组（兼容包在 listen_together / listen-together 里的旧写法）。 */
export function parseListenTogetherMessages(text: string): Array<{ time: string; text: string }> | null {
  const parsed = extractJsonPayload(text);
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const record = parsed as UnknownRecord;
  let rawList: unknown = record.messages;
  if (!Array.isArray(rawList)) {
    const nested = asRecord(record.listen_together);
    if (Array.isArray(nested.messages)) rawList = nested.messages;
    else {
      const kebab = asRecord(record['listen-together']);
      if (Array.isArray(kebab.messages)) rawList = kebab.messages;
    }
  }
  if (!Array.isArray(rawList)) return null;
  const items: Array<{ time: string; text: string }> = [];
  for (const raw of rawList) {
    const item = asRecord(raw);
    const time = normalizeTime(item.time);
    let body = asTrimmedText(item.c);
    if (body === '') body = asTrimmedText(item.text);
    if (time === '' || body === '') continue;
    const type = asTrimmedText(item.t).toLowerCase();
    if (type !== '' && !LISTEN_MESSAGE_TYPES.has(type)) continue;
    // 单条消息只能占一行：换行压成空格（与消息总账的「一行消息」规则一致）。
    body = body.replace(/\s*[\r\n\u2028\u2029]+\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (body === '') continue;
    items.push({ time, text: body });
  }
  return items;
}

/**
 * 一起听面板「AI 对白」：生成对方在「一起听」里说的下一句话并入库到与 partner 的私聊。
 * 无一起听对象 / 未配置 / 失败：{ok:false, error}；成功 {ok:true, added}。
 */
export async function generateListenTogetherReply(options: ListenTogetherOptions = {}): Promise<ListenTogetherResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, added: 0, error: '手机尚未加载完成。' };
  const listen = readMusicState(state).listenTogether;
  const partnerName = (listen?.partnerName ?? '').trim();
  if (partnerName === '') {
    return { ok: false, added: 0, error: LISTEN_NO_PARTNER_ERROR };
  }
  if (!isExternalAiConfigured(LISTEN_TOGETHER_VIEW)) {
    return { ok: false, added: 0, error: LISTEN_NOT_CONFIGURED_ERROR };
  }

  const nowMs = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const now = new Date(nowMs);
  const messageLines = collectListenContext(partnerName);
  const musicModel = buildMusicViewModel(state);
  const currentIndex = musicModel.currentTrack ? musicModel.currentIndex : -1;
  const extraInfo = buildListenTogetherExtraInfo(musicModel.tracks, currentIndex, 0, Math.round(musicModel.progress));

  const result = await callExternalAi({
    view: LISTEN_TOGETHER_VIEW,
    user: buildListenTogetherPrompt(partnerName, messageLines, now),
    system: [
      `你正在扮演「${partnerName}」，正在和用户一起听歌、边听边聊。`,
      '贴合人设与剧情；禁止代替用户行动、禁止输出用户（我方）发出的消息；不要编造不在剧情里的人名。',
      `【一起听状态】（把要聊的歌写进回复正文）\n${extraInfo}`,
    ].join('\n'),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) {
    return { ok: false, added: 0, error: result.error ?? '外部 AI 请求失败。' };
  }

  const items = parseListenTogetherMessages(result.text);
  if (items === null || items.length === 0) {
    return { ok: false, added: 0, error: LISTEN_PARSE_ERROR };
  }

  // 组块入库：`私聊：{partnerName}\n{HH:mm} {c}`（unread、不挂楼层、不被重生成清掉）。
  const blockLines = [`私聊：${partnerName}`];
  for (const item of items) blockLines.push(`${item.time} ${item.text}`);
  const ingest = ingestAutoReplyMessages(blockLines.join('\n'), { date: nowMs });
  if (ingest.added === 0) {
    return { ok: false, added: 0, skipped: 'AI 返回的消息没有变化（可能与已有消息重复），未入库。', error: 'AI 返回的消息没有变化（可能与已有消息重复），未入库。' };
  }
  scheduleSave();
  return { ok: true, added: ingest.added };
}
