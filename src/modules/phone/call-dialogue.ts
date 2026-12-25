/**
 * 电话 · 通话 AI 对白（1.1.0 task-13 call-music）。
 *
 * 与旧 V6.19 一致（legacy-pretty-clean.mjs L5388 le 函数 / L40110 触发 UI）：
 * - 接通时（无用户输入）：`{用户名}向{对方}发起语音通话，按照格式要求生成语音通话内容`；
 * - 通话中用户说一句话：`正在与{对方}进行语音通话，{用户名}说：{text}\n请按照格式要求生成{对方}的通话回复`；
 * - 响应契约 `{ thought（对方内心想法）, content（对方说的话） }`；旧版把它写进
 *   与对方的私聊消息流并更新通话界面，这里按 1.1.0 数据约定直接落
 *   `state.modules.phone.dialogues`（View 的通话界面 / 通话记录详情都会回放对白）。
 *
 * 与 1.1.0 数据约定的其它模块生成一致（手机内部生成不挂楼层）：
 * `sourceRef = { chatId: '', floor: null, blockHash: stableContentHash(JSON.stringify(payload)) }`，
 * 同一载荷幂等（appliedHashes 命中 → added:false，不重复入库）；成功统一 `scheduleSave()` 一次。
 * 失败（未配置 / HTTP 错误 / 坏 JSON / 无有效对白）不动 state，返回可读 error。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { stableContentHash } from '../../core/app-content';
import { setModuleState } from '../../core/card-state';
import {
  callExternalAi,
  extractJsonPayload,
  isExternalAiConfigured,
  type ExternalAiFetch,
} from '../../platform/external-ai';
import type { PhoneUser } from '../../shared/types';
import { resolvePhoneUserDisplayName } from '../../shared/user-name';
import {
  normalizePhoneState,
  readPhoneState,
  type CallDialogue,
  type PhoneState,
} from './view-model';

/** 旧版视图 key（FORMAT_GUIDE_KEYS 之一）：决定主/副 API 与「通话」格式指导。 */
export const CALL_DIALOGUE_VIEW = 'voiceCall';

export const CALL_NOT_CONFIGURED_ERROR =
  '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。';
export const CALL_PARSE_ERROR =
  'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。';

export interface CallDialogueOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 覆盖提示词里的用户名；缺省按角色卡 profile.user 解析（{{user}} 宏替换成「我」）。 */
  userName?: string;
}

export interface CallDialogueResult {
  ok: boolean;
  /** true = 本次新入库了一条对白；false = AI 返回与已有对白相同（幂等跳过）。 */
  applied: boolean;
  /** 非错误情形的说明（如「与最新一条对白相同，未重复写入」）。 */
  skipped?: string;
  /** 失败原因（可读，直接展示给用户）。 */
  error?: string;
}

/** 解析出的通话对白载荷（写库前先算 blockHash，形状与 AI ingest 的对白条目一致）。 */
export interface CallDialoguePayload {
  name: string;
  thought: string;
  content: string;
}

function asTrimmedText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** 提示词里的「我」：旧版 V6.19 用 `用户{user.name}`；新版同款，缺省「我」。 */
function resolveUserName(): string {
  const state = phoneStore.state as unknown as { profile?: { user?: Partial<PhoneUser> } } | null;
  const user = state?.profile?.user ?? null;
  const name = resolvePhoneUserDisplayName(user);
  return name ? `用户${name}` : '用户我';
}

/** 接通第一句的 user prompt（旧版同款措辞）。 */
export function buildCallGreetingPrompt(contactName: string, userName?: string): string {
  const target = contactName.trim() || '对方';
  const me = (userName ?? '').trim() || resolveUserName();
  return `${me}向${target}发起语音通话，按照格式要求生成语音通话内容`;
}

/** 用户说话后的 user prompt（旧版同款措辞）。 */
export function buildCallReplyPromptExternal(contactName: string, userText: string, userName?: string): string {
  const target = contactName.trim() || '对方';
  const me = (userName ?? '').trim() || resolveUserName();
  const said = userText.trim();
  return `正在与${target}进行语音通话，${me}说：${said}\n请按照格式要求生成${target}的通话回复`;
}

/**
 * 从 AI 响应里提取 `{thought, content}`；无 content / thought 且无法解析时返回 null。
 * content 与 thought 都会压成多行文本（content 支持旧版「一行一句」逐行播放）。
 */
export function parseCallDialoguePayload(text: string): CallDialoguePayload | null {
  const parsed = extractJsonPayload(text);
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const record = parsed as Record<string, unknown>;
  const content = asTrimmedText(record.content);
  const thought = asTrimmedText(record.thought);
  if (content === '' && thought === '') return null;
  return { name: '', thought, content };
}

/**
 * 把一条通话对白写进 phone 模块状态（纯写库函数，UI 与测试共用）：
 * - dialogues 追加 {name, thought, content, timestamp, sourceRef}（origin 'ai'）；
 * - floor null / chatId 空 = 手机内部生成，不挂酒馆楼层、不会被重生成清掉；
 * - blockHash = stableContentHash(JSON.stringify(payload))：同一载荷幂等；
 * - 成功 scheduleSave() 一次。返回 applied=false 表示与已有对白重复（幂等跳过）。
 */
export function attachCallDialogue(state: NonNullable<typeof phoneStore.state>, payload: CallDialoguePayload, now: number = Date.now()): boolean {
  const name = payload.name.trim();
  const thought = payload.thought.trim();
  const content = payload.content.trim();
  if (thought === '' && content === '') return false;
  const current: PhoneState = readPhoneState(state);
  const blockHash = stableContentHash(JSON.stringify(payload));
  if (current.appliedHashes.includes(blockHash)) return false;
  const sourceRef = { chatId: '', floor: null, blockHash };
  // 时间戳保证单调递增（同一毫秒内的两条对白也能保持「最新在前」的排序语义）。
  const latest = current.dialogues[0];
  const stamp = latest && now <= latest.timestamp ? latest.timestamp + 1 : now;
  const dialogue: CallDialogue = {
    id: `dialogue-call-${stamp.toString(36)}-${blockHash}`,
    name: name || current.activeCall?.contactName || '未知联系人',
    thought: thought.slice(0, 800),
    content: content.slice(0, 800),
    timestamp: stamp,
    sourceRef,
  };
  const next = normalizePhoneState({
    ...current,
    dialogues: [...current.dialogues, dialogue],
    appliedHashes: [...current.appliedHashes, blockHash],
    updatedAt: now,
  }, now);
  setModuleState(state, 'phone', next);
  scheduleSave();
  return true;
}

async function runCallDialogue(
  contactName: string,
  userText: string,
  options: CallDialogueOptions,
): Promise<CallDialogueResult> {
  if (!phoneStore.state) return { ok: false, applied: false, error: '手机尚未加载完成。' };
  const name = typeof contactName === 'string' ? contactName.trim() : '';
  if (name === '') {
    return { ok: false, applied: false, error: '当前通话没有联系人，无法生成对白。' };
  }
  if (!isExternalAiConfigured(CALL_DIALOGUE_VIEW)) {
    return { ok: false, applied: false, error: CALL_NOT_CONFIGURED_ERROR };
  }
  const me = (options.userName ?? '').trim() || resolveUserName();
  const user = userText === ''
    ? buildCallGreetingPrompt(name, me)
    : buildCallReplyPromptExternal(name, userText, me);
  const result = await callExternalAi({
    view: CALL_DIALOGUE_VIEW,
    user,
    system: [
      `你正在扮演「${name}」，与用户进行一通语音电话。`,
      '贴合人设与剧情；content 只写「对方」在电话里说的话（可多行，一行一句），不要写用户（我）的台词。',
      '严格输出契约：只输出一个 JSON 对象，不要输出解释文字，形状为 {"thought":"（对方此刻的内心想法）","content":"第一行\\n第二行"}；两个字段都是字符串，thought 可以为空字符串，content 不能为空。',
    ].join('\n'),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) {
    return { ok: false, applied: false, error: result.error ?? '外部 AI 请求失败。' };
  }
  const payload = parseCallDialoguePayload(result.text);
  if (payload === null) {
    return { ok: false, applied: false, error: CALL_PARSE_ERROR };
  }
  const full: CallDialoguePayload = { name, thought: payload.thought, content: payload.content };
  const applied = attachCallDialogue(phoneStore.state, full);
  if (!applied) {
    return { ok: true, applied: false, skipped: 'AI 返回的对白与最新一条相同，未重复写入。' };
  }
  return { ok: true, applied: true };
}

/** 接通后自动生成第一句通话对白（无用户输入；旧版「发起语音通话」语义）。 */
export async function generateCallGreeting(contactName: string, options: CallDialogueOptions = {}): Promise<CallDialogueResult> {
  return runCallDialogue(contactName, '', options);
}

/** 通话中用户说了一句话 → 生成对方的回复对白（旧版「通话回复」语义）。 */
export async function generateCallReply(contactName: string, userText: string, options: CallDialogueOptions = {}): Promise<CallDialogueResult> {
  const said = typeof userText === 'string' ? userText.trim() : '';
  if (said === '') {
    return { ok: false, applied: false, error: '请先输入你想说的话，再让 AI 生成对方回应。' };
  }
  return runCallDialogue(contactName, said, options);
}
