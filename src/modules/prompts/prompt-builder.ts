/**
 * 小手机 2 · 提示词生成（纯函数，不依赖 Vue 响应式 / DOM / 酒馆 API）
 *
 * 职责：把当前角色卡状态渲染成一段中文提示词，告诉 AI：
 * 1. 手机里的私聊 / 群聊该怎么写 —— **只写 `<HH:mm> <正文>`（群聊多写一个发言人网名）**，
 *    编号由插件在 capture 阶段用 `deriveMessageIds` 按「楼层 + 日期 + 角色码」自动生成，
 *    AI 绝对不能自己写编号 / 算编号；
 * 2. 引用已有消息时写 `@<18位编号>`，且只能从本提示词给出的「可引用编号」里整段照抄；
 * 3. 只写新发生、还没出现过的手机消息，不复述旧消息；普通剧情正文照常写。
 * 4. **必须复述规则（V6.19 核心）**：本轮用户消息里已经存在的手机聊天记录
 *    （`<chat_history>` 块，或按本提示词格式写好的「时间 正文」行）必须在本次回复里
 *    原样复述一遍，否则小手机收不到这些记录 —— 新版「用户楼层不入库」，
 *    所以复述是这些记录进入手机的唯一途径。
 *
 * 输出必须精炼：默认硬上限 1200 字（含编号列表），超出时按
 * 「先丢最旧的可引用编号 → 再压缩单条摘要 → 再压缩联系人 / 群列表 →
 *  风格段先降到保底条数、最后才整段去掉 → 极端情况硬截断」的顺序收敛，
 * 保证不会把上下文塞爆，同时不会因为固定说明变长就把「线上聊天风格」整段挤没。
 *
 * 数据来源（只读）：
 * - 联系人 / 群：`profile.contacts[].nickname|name`、`profile.groups[].name`
 * - 线上聊天风格：`profile.contacts[].onlineStyle`（旧卡「网聊风格」文字，仅提示词语义，不用于 UI 样式）
 * - 可引用编号：`modules.messages.records`（StoredMessage 形状，容错读取，不 import 消息模块内部）
 */
import type { CardState } from '../../core/card-state';
import type { ConversationKind } from '../../shared/types';

/** 提示词默认硬上限（字符数，含编号列表）。 */
export const DEFAULT_PROMPT_MAX_CHARS = 1200;
/** 「可引用编号」默认条数。 */
export const DEFAULT_REFERENCE_LIMIT = 20;
/** 单条摘要默认最多字符数。 */
export const DEFAULT_SUMMARY_CHARS = 40;
/** 单个联系人的「线上聊天风格」最多写进提示词的字符数。 */
export const MAX_ONLINE_STYLE_CHARS = 80;
/**
 * 压缩时「线上聊天风格」段的保底条数：
 * 联系人/群列表可以先被压到 0，但风格段至少保留前面这么多个（只有实在放不下才继续砍）。
 * 这段文字直接影响 AI 说话语气，比列表长度更值得占用 token。
 */
export const MIN_ONLINE_STYLE_ENTRIES = 1;
/** 摘要长度压缩阶梯（只在提示词仍超限时才逐级降）。 */
export const SUMMARY_SHRINK_STEPS = [32, 24, 16, 8] as const;

/** 摘要截断后追加的省略号。 */
export const SUMMARY_ELLIPSIS = '…';

export interface BuildPhonePromptOptions {
  /** 「可引用编号」最多给多少条（默认 20；<=0 表示不限制，仍受 maxChars 约束）。 */
  referenceLimit?: number;
  /** 提示词硬上限字符数（默认 1200）。 */
  maxChars?: number;
  /** 单条消息摘要最多字符数（默认 40）。 */
  summaryChars?: number;
}

/** 从已入库消息里取出的「可引用」条目（只保留提示词需要的字段）。 */
export interface ReferencableMessage {
  /** 18 位消息编号。 */
  id: string;
  kind: ConversationKind;
  /** 私聊=对方网名；群聊=群名。 */
  conversationName: string;
  /** 发言人网名（私聊就是对方）。 */
  sender: string;
  /** 'HH:mm'（秒非 0 时 'HH:mm:ss'）。 */
  time: string;
  /** 原始正文。 */
  text: string;
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

/** 编号形状：18 位大写十六进制，与 messages/core 的 encodeMessageId 一致（这里只做形状校验，不反解）。 */
const MESSAGE_ID_SHAPE_RE = /^[0-9A-F]{18}$/;

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(Math.max(Math.floor(value), min), max);
}

// ---------------------------------------------------------------------------
// 只读状态读取
// ---------------------------------------------------------------------------

function readRawRecords(state: CardState | null | undefined): unknown[] {
  if (!state) return [];
  const modules: unknown = state.modules;
  if (!isRecord(modules)) return [];
  const messages = modules.messages;
  if (!isRecord(messages) || !Array.isArray(messages.records)) return [];
  return messages.records;
}

function toReferencableMessage(value: unknown): ReferencableMessage | null {
  if (!isRecord(value)) return null;
  const id = nonEmptyString(value.id);
  if (!id || !MESSAGE_ID_SHAPE_RE.test(id)) return null;
  const kind = value.kind === 'group' ? 'group' : value.kind === 'private' ? 'private' : null;
  if (kind === null) return null;
  const conversationName = nonEmptyString(value.conversationName) ?? '';
  const sender = nonEmptyString(value.sender) ?? conversationName;
  const time = nonEmptyString(value.time) ?? '';
  const text = typeof value.text === 'string' ? value.text : '';
  if (time === '' || text.trim() === '') return null;
  return { id, kind, conversationName, sender, time, text };
}

/** 联系人显示用网名（昵称优先，没有就退回姓名），去重并保持角色卡顺序。 */
export function contactDisplayNames(state: CardState | null | undefined): string[] {
  const contacts: unknown = state?.profile?.contacts;
  if (!Array.isArray(contacts)) return [];
  const names: string[] = [];
  const seen = new Set<string>();
  for (const raw of contacts) {
    if (!isRecord(raw)) continue;
    const name = nonEmptyString(raw.nickname) ?? nonEmptyString(raw.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    names.push(name);
  }
  return names;
}

/**
 * 每个联系人的「线上聊天风格」文字（旧角色卡 `onlineStyle`，例如「短句为主，偶尔发冷幽默」）。
 * 旧版把这段文字作为提示词语义交给 AI；它不是 UI 样式 / 在线状态点（不要映射到 CSS）。
 * 只读取前 maxCount 个联系人（与 shownContacts 压缩同步），每个风格截断到 MAX_ONLINE_STYLE_CHARS。
 */
export function contactOnlineStyles(
  state: CardState | null | undefined,
  maxCount: number = Number.POSITIVE_INFINITY,
): Array<{ name: string; style: string }> {
  const contacts: unknown = state?.profile?.contacts;
  if (!Array.isArray(contacts)) return [];
  const out: Array<{ name: string; style: string }> = [];
  const seen = new Set<string>();
  let index = 0;
  for (const raw of contacts) {
    if (!isRecord(raw)) continue;
    const name = nonEmptyString(raw.nickname) ?? nonEmptyString(raw.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    if (index >= maxCount) break;
    index += 1;
    const style = nonEmptyString(raw.onlineStyle);
    if (!style) continue;
    const trimmed = style.length > MAX_ONLINE_STYLE_CHARS
      ? `${style.slice(0, MAX_ONLINE_STYLE_CHARS)}${SUMMARY_ELLIPSIS}`
      : style;
    out.push({ name, style: trimmed });
  }
  return out;
}

/** 群名列表，去重并保持角色卡顺序。 */
export function groupDisplayNames(state: CardState | null | undefined): string[] {
  const groups: unknown = state?.profile?.groups;
  if (!Array.isArray(groups)) return [];
  const names: string[] = [];
  const seen = new Set<string>();
  for (const raw of groups) {
    if (!isRecord(raw)) continue;
    const name = nonEmptyString(raw.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    names.push(name);
  }
  return names;
}

/**
 * 从已入库消息里取「可引用编号」：按编号升序（编号以楼层开头，等价于时间先后），
 * 保留最近的 limit 条并按时间正序返回。limit <= 0 表示不限制。
 */
export function listReferencableMessages(
  state: CardState | null | undefined,
  limit: number = DEFAULT_REFERENCE_LIMIT,
): ReferencableMessage[] {
  const raw = readRawRecords(state);
  if (raw.length === 0) return [];

  const byId = new Map<string, ReferencableMessage>();
  for (const item of raw) {
    const record = toReferencableMessage(item);
    if (record !== null) byId.set(record.id, record);
  }
  if (byId.size === 0) return [];

  const sorted = [...byId.values()].sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
  const safeLimit = typeof limit === 'number' && Number.isFinite(limit) && limit > 0
    ? Math.floor(limit)
    : Number.POSITIVE_INFINITY;
  return sorted.slice(Math.max(sorted.length - safeLimit, 0));
}

/**
 * 读取角色卡里为提示词模块配置的「可引用编号条数」（`state.modules.prompts.referenceLimit`）。
 * 无效 / 未配置时返回 undefined，调用方回退默认 20。
 */
export function readReferenceLimitFromState(
  state: CardState | null | undefined,
): number | undefined {
  const modules: unknown = state?.modules;
  if (!isRecord(modules)) return undefined;
  const prompts = modules.prompts;
  if (!isRecord(prompts)) return undefined;
  const limit = prompts.referenceLimit;
  return typeof limit === 'number' && Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : undefined;
}

/**
 * 读取自定义提示词正文（`state.modules.prompts.{mainText,noteText}`）。
 * 只做容错读取，写回 / 恢复默认见 overrides.ts（那边负责持久化语义）。
 * 这里放在 prompt-builder 是为了让 `getPromptSignature` 能感知变化（inject 的 watch 依赖它）。
 */
export function readPromptTextsFromState(
  state: CardState | null | undefined,
): { mainText: string; noteText: string } {
  const modules: unknown = state?.modules;
  if (!isRecord(modules)) return { mainText: '', noteText: '' };
  const prompts = modules.prompts;
  if (!isRecord(prompts)) return { mainText: '', noteText: '' };
  return {
    mainText: typeof prompts.mainText === 'string' ? prompts.mainText : '',
    noteText: typeof prompts.noteText === 'string' ? prompts.noteText : '',
  };
}

/**
 * 变化指纹：状态里任何会改变提示词内容的字段变了就变。
 * 供 inject.ts 用 `watch` 驱动刷新，避免深度 watch 整个状态树。
 */
export function getPromptSignature(state: CardState | null | undefined): string {
  if (!state) return 'none';
  const enabled = state.settings?.enabledModules?.prompts !== false ? 'on' : 'off';
  const records = readRawRecords(state);
  let lastId = '';
  for (let index = records.length - 1; index >= 0; index -= 1) {
    const item: unknown = records[index];
    const candidate = isRecord(item) ? nonEmptyString(item.id) : undefined;
    if (candidate) {
      lastId = candidate;
      break;
    }
  }
  const texts = readPromptTextsFromState(state);
  return [
    enabled,
    records.length,
    lastId,
    String(readReferenceLimitFromState(state) ?? ''),
    // 自定义提示词正文：编辑 / 恢复默认后必须立即重算注入内容（最长 1200+400 字，直接比对即可）。
    texts.mainText,
    texts.noteText,
    contactDisplayNames(state).join('|'),
    groupDisplayNames(state).join('|'),
    String(state.updatedAt ?? ''),
  ].join('\u0000');
}

// ---------------------------------------------------------------------------
// 文本渲染
// ---------------------------------------------------------------------------

/** 去掉 18 位引用编号、压缩空白，得到可读摘要（引用编号本身在提示词里有单独列表）。 */
export function summarizeMessageText(text: string, maxChars: number = DEFAULT_SUMMARY_CHARS): string {
  const limit = clampInt(maxChars, DEFAULT_SUMMARY_CHARS, 1, 500);
  const plain = String(text ?? '')
    .replace(/@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain === '') return '（无正文）';
  // 按码点截断，避免切碎 emoji / 代理对。
  const chars = Array.from(plain);
  if (chars.length <= limit) return plain;
  return chars.slice(0, limit).join('') + SUMMARY_ELLIPSIS;
}

function renderNameList(label: string, names: string[], shown: number): string {
  if (names.length === 0) return `${label}：暂无`;
  const count = Math.min(Math.max(Math.floor(shown), 0), names.length);
  if (count === 0) return `${label}：共 ${names.length} 个（略）`;
  const picked = names.slice(0, count).join('、');
  if (count < names.length) return `${label}：${picked} 等 ${names.length} 个`;
  return `${label}：${picked}`;
}

/**
 * 一条「可引用编号」列表行：`编号 网名 时间 摘要`。
 * 群聊发言人可能重名，但列表只用于选编号引用，保持最省 token 的固定格式即可。
 */
function renderReferenceLine(message: ReferencableMessage, summaryChars: number): string {
  const summary = summarizeMessageText(message.text, summaryChars);
  return `${message.id} ${message.sender} ${message.time} ${summary}`;
}

/**
 * 固定格式说明（不含任何角色卡数据，长度稳定）。
 *
 * 示例只使用「对方网名 / 群聊名称 / 发言人甲 / 消息正文」这类中性占位，
 * 不写任何具体角色名、具体聊天内容或真实编号——旧版把测试/QA 消息写进示例，
 * 模型会当成剧情照抄，装到真实角色卡里就成了「测试消息残留」。
 * AI 要写什么网名、什么内容，只能来自角色卡数据和本轮剧情。
 */
const FORMAT_GUIDE = [
  '【小手机 · 手机聊天写法】',
  '需要表现手机里的聊天时，把聊天记录写进正文，插件会自动解析并入库。',
  '',
  '私聊（第一行只写一次对方网名，之后每行一条）：',
  '私聊：对方网名',
  '21:34 消息正文',
  '21:36 @可引用编号 回复正文',
  '',
  '群聊（第一行只写一次群名，每条都要写发言人网名）：',
  '群聊：群聊名称',
  '22:05 发言人甲 消息正文',
  '22:07 发言人乙 @发言人甲 回复正文',
  '',
  '规则：',
  '1. 每条消息只写「HH:mm 正文」；群聊写「HH:mm 发言人网名 正文」。绝对不要写 18 位编号，编号由插件按楼层、时间、角色自动生成，你也不需要计算。',
  '2. 回复/引用某条已有消息时写 @18位编号，编号必须从下面「可引用编号」里整段照抄；不要自己编造。示例里的“对方网名 / 群聊名称 / 发言人甲 / 发言人乙 / 消息正文 / 可引用编号”只是格式占位，不是真实对象，必须换成真实内容。',
  '3. 普通 @网名 也可以写，用来在群里叫某人；被引用消息的主人会自动算作被 @，不用重复 @。',
  '4. 只写这次新发生、还没出现过的手机消息；不要复述、重发已入库的旧消息，也不要重复旧编号。',
  '5. 【必须复述】本轮用户消息里已有的手机记录（<chat_history> 块或上面格式的行）必须这次回复里原样复述一次：用户楼层不入库，不复述手机里就看不到。',
  '6. 手机消息块可以和普通剧情正文混排，正文该写多少写多少。',
  '7. 时间按剧情先后递增：同一天里后发消息的 HH:mm 不要早于前一条（不然新消息会排到旧消息前面）。',
  '8. 语音写在正文最前：「[语音 8秒] 转文字稿」（可省时长或转写，如「[语音] 转文字稿」）；图片：「[图片：描述]」或「[图片：描述](图片链接)」，描述可省或后置（「[图片] 描述」）。没真实图片链接就只写「[图片：描述]」，别编造链接（仅支持 http(s) 或 data:image）。',
  '9. 其它消息体同样写在正文最前（只在剧情确实发生时用）：「[转账 12.34] 备注」「[已收款 12.34]」「[已退回 12.34]」「[文件 名 $ 大小] 说明」「[链接 标题](url) 摘要」「[新闻 标题 $ 来源] 摘要」「[位置 A $ B $ 距离]」「[通话 03:21] 备注」「[一起听 歌名]」「[接受一起听]」「[拒绝一起听]」「[切歌 歌名 $ 歌手]」「[撤回]」「[戳一戳]」「[表情：库内名称]」。',
].join('\n');

function composePrompt(
  state: CardState | null | undefined,
  referenceLines: string[],
  shownContacts: number,
  shownGroups: number,
  desiredStyles: number,
  useStyles: boolean,
): string {
  const contacts = contactDisplayNames(state);
  const groups = groupDisplayNames(state);

  const parts: string[] = [FORMAT_GUIDE, ''];
  parts.push(renderNameList('可用私聊对象（网名）', contacts, shownContacts));
  parts.push(renderNameList('可用群聊', groups, shownGroups));
  const styles = useStyles ? contactOnlineStyles(state, desiredStyles) : [];
  if (styles.length > 0) {
    parts.push('');
    parts.push('角色线上聊天风格（写该角色发出的手机消息时参考，不要照抄原文）：');
    for (const item of styles) parts.push(`- ${item.name}：${item.style}`);
  }
  parts.push('');

  if (referenceLines.length === 0) {
    parts.push('可引用编号：暂无历史消息可引用（本次不要写 @编号）。');
  } else {
    parts.push(`可引用编号（共 ${referenceLines.length} 条，格式：编号 网名 时间 正文摘要，可直接用 @编号 引用）：`);
    parts.push(...referenceLines);
  }

  return parts.join('\n');
}

/**
 * 生成注入给 AI 的中文手机消息提示词。
 *
 * @param state 当前角色卡状态（可为空：此时没有任何联系人和历史编号）。
 * @param options 可引用条数 / 字数上限 / 摘要长度。
 * @returns 提示词文本，长度不会超过 `maxChars`。
 */
export function buildPhonePrompt(
  state: CardState | null | undefined,
  options: BuildPhonePromptOptions = {},
): string {
  const maxChars = clampInt(options.maxChars, DEFAULT_PROMPT_MAX_CHARS, 200, 20000);
  const summaryChars = clampInt(options.summaryChars, DEFAULT_SUMMARY_CHARS, 1, 500);
  const requestedLimit = options.referenceLimit ?? DEFAULT_REFERENCE_LIMIT;
  const referenceLimit = typeof requestedLimit === 'number' && Number.isFinite(requestedLimit)
    ? Math.floor(requestedLimit)
    : DEFAULT_REFERENCE_LIMIT;

  const contacts = contactDisplayNames(state);
  const groups = groupDisplayNames(state);
  const allRefs = listReferencableMessages(state, referenceLimit);
  // 风格段的总条数上限：默认与联系人个数一致；压缩时可以降，但先只降到保底条数。
  const styleTotal = contactOnlineStyles(state, Number.POSITIVE_INFINITY).length;

  let shownContacts = contacts.length;
  let shownGroups = groups.length;
  let stylesShown = styleTotal;
  let summary = summaryChars;
  let lines = allRefs.map(message => renderReferenceLine(message, summary));
  let text = composePrompt(state, lines, shownContacts, shownGroups, stylesShown, true);

  // 收敛顺序（按「对本次回复的价值」从低到高砍）：可引用编号 → 摘要 → 列表 → 风格段。

  // 1) 先丢最旧的可引用编号（新消息对当下回复更有用）。
  while (text.length > maxChars && lines.length > 0) {
    lines = lines.slice(1);
    text = composePrompt(state, lines, shownContacts, shownGroups, stylesShown, true);
  }

  // 2) 编号丢光了还超，才压缩单条摘要长度（保留条数，信息密度更高）。
  for (const step of SUMMARY_SHRINK_STEPS) {
    if (text.length <= maxChars || step >= summary) break;
    summary = step;
    lines = allRefs.slice(Math.max(allRefs.length - lines.length, 0))
      .map(message => renderReferenceLine(message, summary));
    text = composePrompt(state, lines, shownContacts, shownGroups, stylesShown, true);
  }

  // 3) 再压缩联系人 / 群列表。
  for (const ratio of [0.5, 0.25, 0]) {
    if (text.length <= maxChars) break;
    shownContacts = Math.floor(contacts.length * ratio);
    shownGroups = Math.floor(groups.length * ratio);
    text = composePrompt(state, lines, shownContacts, shownGroups, stylesShown, true);
  }

  // 4) 最后才动风格段：先降到保底条数，实在放不下才整段去掉。
  if (text.length > maxChars && stylesShown > MIN_ONLINE_STYLE_ENTRIES) {
    stylesShown = Math.min(MIN_ONLINE_STYLE_ENTRIES, styleTotal);
    text = composePrompt(state, lines, shownContacts, shownGroups, stylesShown, true);
  }
  if (text.length > maxChars && stylesShown > 0) {
    stylesShown = 0;
    text = composePrompt(state, lines, shownContacts, shownGroups, stylesShown, false);
  }

  // 5) 极端情况（角色卡数据异常庞大）才硬截断，保证绝不超上限。
  if (text.length > maxChars) text = text.slice(0, maxChars);
  return text;
}
