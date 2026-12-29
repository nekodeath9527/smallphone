/**
 * 小手机 2 · 酒馆正文渲染（1.2.0）
 *
 * 目标（用户 2026-12-25 20:07）：给酒馆正文里 AI 输出的手机内容块和尾部追加块做「正则渲染」，
 * 覆盖所有小模块；并继续支持在小手机里发消息后生成回复。
 *
 * 实现方式（1.5.0 起严格「酒馆正则先、插件正则最低优先级」）：
 * 1. 先调用酒馆自己的正则引擎跑完展示层正则（见 tavern-regex.ts）；插件不向酒馆全局/
 *    角色正则设置导入任何规则；
 * 2. 插件只解析**酒馆正则处理后的文本**：1.7.0 先应用用户在「正则管理」里添加的小手机自定义
 *    显示正则（custom-regex.ts，按列表顺序；仍排在酒馆正则之后），再用内置规则切出
 *    phone_* / 旧 phone_module / chat_history / 纯文本聊天 / 旧短标签 / 尾部追加块（跳过代码围栏）；
 * 3. 把块替换成带 `data-sp-block-index` 的占位节点（并附一份纯文本兜底），再交给酒馆原生
 *    `messageFormatting` 渲染其余 Markdown（此时临时挂起酒馆正则，避免同一规则重复执行）；
 * 4. 用 `hydrateChatBody` 把占位节点替换成可折叠的手机卡片（全模块通用字段渲染）。
 *
 * 不往酒馆全局正则里安装任何规则，也不改写楼层原文；只动 `.mes_text` 的显示 DOM，
 * 原文始终可以通过 `chat[id].mes` 与重新渲染恢复。
 */
import { stableContentHash } from '../core/app-content';
import { readCardPrefs } from '../modules/message-manager/card-view';
import { getContext } from '../platform/tavern';
import { phoneStore } from './store';
import { contactNameBySeq, listChatEntries } from '../modules/messages/core/chat-registry';
import { resolvePhoneUserDisplayName } from '../shared/user-name';
import {
  appendModuleBodyCustom,
  appendPhoneMessageBody,
  phoneMessageCardSummary,
} from './chat-body-cards-v2';
import {
  CHAT_BODY_FIELD_LABELS,
  CHAT_BODY_TITLES,
  chatBodyIcon,
  chatBodyTitle,
  moduleBrief,
  normalizeChatBodyType,
  parseChatBodyBlocks,
  renderChatBodyText,
  shortBlockText,
  type ChatBodyBlock,
  type ChatBodyMessage,
} from './chat-body-format';
import {
  applyTavernDisplayRegex,
  canSuppressTavernRegex,
  withTavernRegexSuppressed,
} from './tavern-regex';
import { filterEnabledChatBodyBlocks } from './chat-body-rules';
import { applyCustomDisplayRegex, readCustomRegexRules } from './custom-regex';

interface ChatBodyMessageLike {
  mes?: unknown;
  name?: unknown;
  is_system?: unknown;
  is_user?: unknown;
}

interface ChatBodyContextLike {
  chat?: unknown;
  chatId?: unknown;
  extensionSettings?: unknown;
  messageFormatting?: (
    mes: string,
    chName: string,
    isSystem: boolean,
    isUser: boolean,
    messageId: number,
  ) => string;
}

interface RenderOptions {
  prefs?: Record<string, boolean>;
  doc?: Document;
}

const TRACKED = new Map<HTMLElement, { rawHash: string; originalHtml: string }>();
/** 渲染/接管失败的 raw 指纹：同一原文不反复重试，避免 DOM 观察器 -> 重渲染死循环。 */
let FAILED = new WeakMap<HTMLElement, string>();

/**
 * 内置正则开关变化后调用：把已接管的正文恢复成酒馆原始渲染并清掉缓存，
 * 下一次 scanChatBody 会按新规则重新渲染（否则 rawHash 未变会被当成已渲染跳过）。
 */
export function invalidateChatBodyRender(): void {
  for (const [element, state] of Array.from(TRACKED.entries())) {
    try {
      if (element.isConnected) element.innerHTML = state.originalHtml;
    } catch {
      // 元素可能已经被酒馆移除/替换。
    }
  }
  TRACKED.clear();
  FAILED = new WeakMap<HTMLElement, string>();
}

function createEl(doc: Document, tag: string, className?: string): HTMLElement {
  const el = doc.createElement(tag);
  if (className) el.className = className;
  return el;
}

function scalarText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (typeof value === 'boolean') return value ? '是' : '否';
  return '';
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value as Record<string, unknown>).length === 0;
  return false;
}

function appendScalarRow(doc: Document, parent: HTMLElement, label: string, value: unknown): void {
  const text = scalarText(value);
  if (text === '') return;
  const row = createEl(doc, 'div', 'sp-chat-row');
  const key = createEl(doc, 'span', 'sp-chat-label');
  key.textContent = label;
  const val = createEl(doc, 'span', 'sp-chat-value');
  val.textContent = text;
  row.append(key, val);
  parent.append(row);
}

/** 内容类键：通用渲染里不写「正文：」标签，直接作为正文段落展示。 */
const GENERIC_BODY_KEYS = new Set(['content', 'c', 'text', '正文', '内容', 'body']);
/** 时间类键：渲染成小字元信息，不带标签。 */
const GENERIC_META_KEYS = new Set(['time', 'date', '时间', '日期']);

function appendBodyRow(doc: Document, parent: HTMLElement, value: unknown): void {
  const text = scalarText(value);
  if (text === '') return;
  const node = createEl(doc, 'div', 'sp-chat-body-line');
  node.textContent = text;
  parent.append(node);
}

function appendMetaLine(doc: Document, parent: HTMLElement, value: unknown): void {
  const text = scalarText(value);
  if (text === '') return;
  const node = createEl(doc, 'div', 'sp-chat-meta-inline');
  node.textContent = text;
  parent.append(node);
}

function appendGenericFields(doc: Document, parent: HTMLElement, data: Record<string, unknown>, depth: number): void {
  for (const [key, value] of Object.entries(data)) {
    if (isEmptyValue(value)) continue;
    const label = CHAT_BODY_FIELD_LABELS[key] ?? key;
    // 内容类键：整段正文直接展示（去掉「正文 / 内容」标签）。
    if (GENERIC_BODY_KEYS.has(key) && (typeof value === 'string' || typeof value === 'number')) {
      appendBodyRow(doc, parent, value);
      continue;
    }
    // 时间类键：渲染成不带标签的小字元信息。
    if (GENERIC_META_KEYS.has(key) && (typeof value === 'string' || typeof value === 'number')) {
      appendMetaLine(doc, parent, value);
      continue;
    }
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      appendScalarRow(doc, parent, label, value);
      continue;
    }
    if (Array.isArray(value)) {
      if (value.every(item => typeof item !== 'object' || item === null)) {
        const joined = value.map(item => scalarText(item)).filter(Boolean).join('、');
        appendScalarRow(doc, parent, label, joined);
        continue;
      }
      const section = createEl(doc, 'div', 'sp-chat-section');
      const heading = createEl(doc, 'div', 'sp-chat-section-title');
      heading.textContent = `${label}（${value.length}）`;
      section.append(heading);
      value.forEach((item, index) => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          const itemBox = createEl(doc, 'div', 'sp-chat-item');
          if (value.length > 1) {
            const indexLabel = createEl(doc, 'span', 'sp-chat-item-index');
            indexLabel.textContent = String(index + 1);
            itemBox.append(indexLabel);
          }
          if (depth >= 4) {
            const pre = createEl(doc, 'pre', 'sp-chat-pre');
            pre.textContent = JSON.stringify(item);
            itemBox.append(pre);
          } else {
            appendGenericFields(doc, itemBox, item as Record<string, unknown>, depth + 1);
          }
          section.append(itemBox);
        } else {
          const row = createEl(doc, 'div', 'sp-chat-item sp-chat-item--plain');
          row.textContent = scalarText(item);
          section.append(row);
        }
      });
      parent.append(section);
      continue;
    }
    if (typeof value === 'object') {
      const section = createEl(doc, 'div', 'sp-chat-section');
      const heading = createEl(doc, 'div', 'sp-chat-section-title');
      heading.textContent = label;
      section.append(heading);
      if (depth >= 4) {
        const pre = createEl(doc, 'pre', 'sp-chat-pre');
        pre.textContent = JSON.stringify(value);
        section.append(pre);
      } else {
        appendGenericFields(doc, section, value as Record<string, unknown>, depth + 1);
      }
      parent.append(section);
    }
  }
}

function appendErrorBody(doc: Document, parent: HTMLElement, block: ChatBodyBlock): void {
  const note = createEl(doc, 'div', 'sp-chat-error');
  note.textContent = block.error ? `内容块格式未能解析：${block.error}` : '内容块没有可展示的数据。';
  parent.append(note);
  if (block.body.trim() !== '') {
    const pre = createEl(doc, 'pre', 'sp-chat-pre');
    pre.textContent = block.body.trim();
    parent.append(pre);
  }
}

function appendModuleBody(doc: Document, parent: HTMLElement, block: ChatBodyBlock): void {
  if (!block.data) {
    appendErrorBody(doc, parent, block);
    return;
  }
  // V0.2：按模块类型走定制排版（论坛/动态/直播/邮件/日历/日记/浏览器/地图/人物/音乐/通话…）；
  // 没有定制排版的类型或数据形状不符时回退到通用字段渲染（不丢信息）。
  const custom = appendModuleBodyCustom(doc, parent, block);
  if (!custom) appendGenericFields(doc, parent, block.data, 0);
}

function messageTypeLabel(message: ChatBodyMessage): string {
  const kind = (message.kind || 'text').toLowerCase();
  if (kind === 'text') return '';
  return `[${kind === 'voice' ? '语音' : kind === 'sticker' ? '表情' : kind === 'image' ? '图片' : kind === 'quote' ? '引用' : kind === 'transfer' ? '转账' : kind === 'file' ? '文件' : kind === 'location' ? '位置' : kind === 'link' ? '链接' : kind === 'call-ended' ? '通话' : kind === 'song-change' ? '切歌' : kind}]`;
}

function appendThreadBody(doc: Document, parent: HTMLElement, block: ChatBodyBlock): void {
  if (block.messages.length === 0) {
    if (block.body.trim() !== '') {
      const pre = createEl(doc, 'pre', 'sp-chat-pre');
      pre.textContent = block.body.trim();
      parent.append(pre);
    } else {
      const empty = createEl(doc, 'div', 'sp-chat-empty');
      empty.textContent = '这条手机消息没有可显示的正文。';
      parent.append(empty);
    }
    return;
  }
  const thread = createEl(doc, 'div', 'sp-chat-thread');
  for (const message of block.messages) {
    const row = createEl(doc, 'div', `sp-chat-msg${message.me ? ' sp-chat-msg--me' : ' sp-chat-msg--other'}`);
    const meta = createEl(doc, 'div', 'sp-chat-msg-meta');
    const sender = createEl(doc, 'span', 'sp-chat-msg-sender');
    sender.textContent = message.me ? '我' : message.sender || block.target || '对方';
    const time = createEl(doc, 'span', 'sp-chat-msg-time');
    time.textContent = message.time;
    meta.append(sender, time);
    const bubble = createEl(doc, 'div', 'sp-chat-bubble');
    const kindLabel = messageTypeLabel(message);
    if (kindLabel !== '') {
      const chip = createEl(doc, 'span', 'sp-chat-kind');
      chip.textContent = kindLabel;
      bubble.append(chip);
    }
    const text = createEl(doc, 'span', 'sp-chat-msg-text');
    text.textContent = message.text || '（无文字）';
    bubble.append(text);
    row.append(meta, bubble);
    thread.append(row);
  }
  parent.append(thread);
}

function shortTagTitle(type: string): string {
  const normalized = normalizeChatBodyType(type);
  const map: Record<string, string> = {
    msg: '文中手机消息',
    dyn: '文中动态',
    dcm: '动态评论',
    add: '文中新朋友',
    add_friend: '文中新朋友',
  };
  return map[normalized] ?? CHAT_BODY_TITLES[type] ?? type;
}

/** 正文卡里把序号 / 聊天编号解析成网名用的只读状态读取器（V0.2）。 */
function cardStateReader() {
  const state = phoneStore.state;
  return {
    resolveSeqName: (seq: string) => (state ? contactNameBySeq(state, seq) : null),
    resolveChat: (chatCode: string) => {
      if (!state) return null;
      const entry = listChatEntries(state).find(item => item.chatCode === chatCode);
      return entry
        ? { kind: entry.kind, name: entry.name, perspective: entry.perspective, members: entry.members }
        : null;
    },
    userName: resolvePhoneUserDisplayName(
      state?.profile?.user as { nickname?: string; name?: string } | undefined,
    ),
  };
}

/**
 * 正文卡片默认展开状态（V0.2.1，观感对齐小手机脚本）：
 * - 正文里的卡片（不在尾部追加包装里）默认**展开**；
 * - 尾部追加包装（<abphone_tail_7f3c91> / <phone_append>）里的卡片默认**折叠**；
 * - 用户在 ab-phone-v4-expand 里显式设置过的类型按用户偏好（true 展开 / false 收起）；
 *   追加的聊天卡沿用旧版 batchPrivate / batchGroup 偏好键。
 */
export function resolveCardOpen(
  block: ChatBodyBlock,
  prefs: Record<string, boolean>,
  normalizedType: string = normalizeChatBodyType(block.type),
): boolean {
  if (block.appended && (block.kind === 'chat_history' || block.kind === 'chat' || block.kind === 'phone_message')) {
    const batchKey = block.type === 'group' ? 'batchGroup' : 'batchPrivate';
    if (typeof prefs[batchKey] === 'boolean') return prefs[batchKey]!;
  }
  if (typeof prefs[block.type] === 'boolean') return prefs[block.type]!;
  if (typeof prefs[normalizedType] === 'boolean') return prefs[normalizedType]!;
  return !block.appended;
}

/** 构造一张正文卡片的 DOM（导出供测试与渲染器使用）。 */
export function buildChatBodyCard(block: ChatBodyBlock, options: RenderOptions = {}): HTMLDetailsElement {
  const doc = options.doc ?? document;
  const prefs = options.prefs ?? {};
  const details = createEl(doc, 'details', 'sp-chat-card') as HTMLDetailsElement;
  details.dataset.spChatCard = block.kind;
  if (block.kind === 'module') details.dataset.spType = block.type;
  if (block.kind === 'chat' || block.kind === 'chat_history') details.dataset.spChatMode = block.type;
  if (block.kind === 'phone_message') details.dataset.spChatMode = block.type;
  if (block.appended) details.dataset.spTail = '1';

  let label = '';
  let brief = '';
  let icon = '📱';
  if (block.kind === 'phone_message') {
    const summary = phoneMessageCardSummary(block, cardStateReader());
    icon = summary.icon;
    label = summary.label;
    brief = summary.brief;
  } else if (block.kind === 'module') {
    icon = chatBodyIcon(block.type);
    label = chatBodyTitle(block.type);
    brief = moduleBrief(block.type, block.data);
  } else if (block.kind === 'chat' || block.kind === 'chat_history') {
    icon = block.type === 'group' ? '👥' : block.type === 'peek' ? '👀' : '💬';
    const typeName = block.type === 'group' ? '群聊' : block.type === 'peek' ? '角色对话' : '私聊';
    label = `${typeName}${block.target ? ` · ${block.target}` : ''}`;
    brief = block.messages.length > 0 ? `${block.messages.length} 条消息` : '';
  } else {
    icon = '💬';
    label = shortTagTitle(block.type);
    brief = shortBlockText(block).replace(/\s+/g, ' ').slice(0, 40);
  }

  if (label === '') label = '手机内容';
  const normalizedType = normalizeChatBodyType(block.type);
  // 默认展开规则（观感对齐小手机脚本）：正文里的卡片默认展开；尾部追加包装里的卡片默认折叠；
  // 用户在 ab-phone-v4-expand 里显式设置过的类型按用户偏好（true 展开 / false 收起）。
  details.open = resolveCardOpen(block, prefs, normalizedType);

  const summary = createEl(doc, 'summary', 'sp-chat-summary');
  const iconEl = createEl(doc, 'span', 'sp-chat-icon');
  iconEl.textContent = icon;
  const titleEl = createEl(doc, 'span', 'sp-chat-title');
  titleEl.textContent = label;
  summary.append(iconEl, titleEl);
  if (brief !== '') {
    const briefEl = createEl(doc, 'span', 'sp-chat-brief');
    briefEl.textContent = brief;
    summary.append(briefEl);
  }
  if (block.kind === 'module' && !block.data) {
    const errBadge = createEl(doc, 'span', 'sp-chat-badge sp-chat-badge--warn');
    errBadge.textContent = '格式未解析';
    summary.append(errBadge);
  }
  if (block.appended) {
    const badge = createEl(doc, 'span', 'sp-chat-badge sp-chat-badge--tail');
    badge.textContent = '尾部追加';
    summary.append(badge);
  }
  details.append(summary);

  const body = createEl(doc, 'div', 'sp-chat-body');
  if (block.kind === 'phone_message') {
    appendPhoneMessageBody(doc, body, block, cardStateReader());
  } else if (block.kind === 'chat' || block.kind === 'chat_history') {
    appendThreadBody(doc, body, block);
  } else if (block.kind === 'module') {
    appendModuleBody(doc, body, block);
  } else {
    const text = shortBlockText(block);
    if (text !== '' && block.data) {
      appendGenericFields(doc, body, block.data, 0);
    }
    if (text !== '' && !block.data) {
      const pre = createEl(doc, 'pre', 'sp-chat-pre');
      pre.textContent = text;
      body.append(pre);
    }
    if (block.data && block.body.trim() !== '' && Object.keys(block.data).length === 0) {
      const pre = createEl(doc, 'pre', 'sp-chat-pre');
      pre.textContent = block.body.trim();
      body.append(pre);
    }
    if (text === '' && !block.data) {
      const empty = createEl(doc, 'div', 'sp-chat-empty');
      empty.textContent = '这条手机消息没有可显示的正文。';
      body.append(empty);
    }
  }
  details.append(body);
  return details;
}

/**
 * V0.2 §6：尾部追加现在直接是一个带 20 位编号的 `<phone_message>` 块（没有尾包装标签）。
 * 用总账记录上的 `tailAppended` 标记 + 块内行首编号来识别：只要块里有一行固定编号属于
 * 尾部追加记录，整张卡就按「尾部追加」处理（默认折叠 + 「尾部追加」徽标），
 * 观感与旧版尾包装里的卡片一致。返回被标记的块数。
 */
export function markTailAppendedBlocks(blocks: ChatBodyBlock[]): number {
  const state = phoneStore.state;
  if (!state) return 0;
  const modules = (state as unknown as { modules?: unknown }).modules;
  const messages = modules && typeof modules === 'object' ? (modules as { messages?: unknown }).messages : null;
  const records = messages && typeof messages === 'object' && Array.isArray((messages as { records?: unknown }).records)
    ? ((messages as { records: unknown[] }).records)
    : [];
  const tailIds = new Set<string>();
  for (const raw of records) {
    if (!raw || typeof raw !== 'object') continue;
    const record = raw as { id?: unknown; tailAppended?: unknown };
    if (record.tailAppended === true && typeof record.id === 'string') tailIds.add(record.id);
  }
  if (tailIds.size === 0) return 0;
  let marked = 0;
  for (const block of blocks) {
    if (block.kind !== 'phone_message' || block.appended || !block.phoneChat) continue;
    const hit = block.phoneChat.rows.some(row => row.id !== '' && tailIds.has(row.id));
    if (hit) {
      block.appended = true;
      marked += 1;
    }
  }
  return marked;
}

/**
 * 把 `.mes_text` 里的占位节点替换成卡片。返回替换数量。
 * 占位节点由 `renderChatBodyText` 生成，带 block.index；按 index 对应回数据。
 */
export function hydrateChatBody(
  container: HTMLElement,
  blocks: ChatBodyBlock[],
  prefs: Record<string, boolean> = {},
): number {
  // 尾部追加的 phone_message 块靠总账记录标记 + 行首编号识别（见 markTailAppendedBlocks）。
  markTailAppendedBlocks(blocks);
  const byIndex = new Map<number, ChatBodyBlock>();
  for (const block of blocks) byIndex.set(block.index, block);
  const slots = Array.from(container.querySelectorAll<HTMLElement>('[data-sp-chat-slot][data-sp-block-index]'));
  let count = 0;
  for (const slot of slots) {
    const index = Number(slot.getAttribute('data-sp-block-index'));
    const block = byIndex.get(index);
    if (!block) continue;
    const doc = slot.ownerDocument ?? document;
    const card = buildChatBodyCard(block, { prefs, doc });
    slot.replaceWith(card);
    count += 1;
  }
  return count;
}

function getChatBodyContext(): ChatBodyContextLike | null {
  try {
    return getContext() as unknown as ChatBodyContextLike;
  } catch {
    return null;
  }
}

function readPrefsSafe(): Record<string, boolean> {
  try {
    return readCardPrefs(typeof localStorage === 'undefined' ? null : localStorage);
  } catch {
    return {};
  }
}

interface TavernFormatResult {
  html: string | null;
  /** 本次调用期间酒馆正则是否处于挂起状态（避免第二次 messageFormatting 重复跑规则）。 */
  regexSuspended: boolean;
}

/**
 * 调用酒馆原生 `messageFormatting` 做 Markdown / 消毒。
 * - `suspendRegex=true`：文本里的酒馆正则已经跑过（post-regex），临时挂起以防止二次执行；
 * - `suspendRegex=false`：没有酒馆正则引擎可用，沿旧路径让 messageFormatting 自己跑一遍。
 */
function formatThroughTavern(
  context: ChatBodyContextLike,
  text: string,
  message: ChatBodyMessageLike,
  id: number,
  suspendRegex: boolean,
): TavernFormatResult {
  const formatting = context.messageFormatting;
  if (typeof formatting !== 'function') return { html: null, regexSuspended: false };
  const name = typeof message.name === 'string' ? message.name : '';
  const isUser = message.is_user === true;
  const call = (): string => formatting.call(context, text, name, false, isUser, id);
  if (!suspendRegex) {
    const html = call();
    return { html: typeof html === 'string' ? html : null, regexSuspended: false };
  }
  try {
    const result = withTavernRegexSuppressed(context, call);
    return { html: typeof result.value === 'string' ? result.value : null, regexSuspended: result.suppressed };
  } catch (error) {
    console.warn('[小手机] 酒馆 Markdown 渲染失败：', error);
    return { html: null, regexSuspended: false };
  }
}

/**
 * 扫描当前打开聊天里的 `.mes_text`，必要时重渲染消息并注入卡片。
 *
 * 顺序（1.5.0 起）：
 *   messageFormatting 的展示阶段 → 酒馆正则（getRegexedString/isMarkdown）→ 插件正则解析/卡片。
 * 插件正则严格在酒馆正则**之后**执行；没有酒馆正则引擎时才退回直接解析原文。
 *
 * 返回本次重渲染的消息数（测试/调试用）；
 * 酒馆 `messageFormatting` 的 Markdown 渲染是同步的，但加载酒馆正则引擎是异步的，所以此函数返回 Promise。
 */
export async function scanChatBody(doc: Document = document): Promise<number> {
  const context = getChatBodyContext();
  if (!context || !Array.isArray(context.chat)) return 0;
  const chat = context.chat as ChatBodyMessageLike[];
  const formatting = context.messageFormatting;
  const prefs = readPrefsSafe();
  // 每条消息都读一次 localStorage 没必要：一次扫描开始读一次自定义规则。
  const customRules = readCustomRegexRules();
  const elements = Array.from(doc.querySelectorAll<HTMLElement>('#chat > .mes'));
  let rendered = 0;
  for (const mesEl of elements) {
    const id = Number(mesEl.getAttribute('mesid'));
    if (!Number.isInteger(id) || id < 0 || id >= chat.length) continue;
    const message = chat[id];
    if (!message || message.is_system === true) continue;
    const raw = typeof message.mes === 'string' ? message.mes : '';
    if (raw.trim() === '') continue;
    const textEl = mesEl.querySelector<HTMLElement>('.mes_text, .custom-mes_text');
    if (!textEl) continue;
    // 编辑态不动（酒馆会把 .mes_text 换成 textarea）。
    if (textEl.querySelector('textarea')) continue;
    const rawHash = stableContentHash(raw);
    if (FAILED.get(textEl) === rawHash) continue;
    const tracked = TRACKED.get(textEl);
    const hasCard = textEl.querySelector('[data-sp-chat-card]') !== null;
    if (tracked && tracked.rawHash === rawHash && hasCard) continue;
    if (typeof formatting !== 'function') continue;

    // 第一步：酒馆正则先跑完展示层规则；插件只解析它处理后的文本。
    // 只有在能安全阻止 messageFormatting 再跑一遍时才走此路径（酒馆 1.18+ 的 extensionSettings 可临时挂起）。
    const regexed = canSuppressTavernRegex(context)
      ? await applyTavernDisplayRegex(raw, message, chat, id)
      : { text: raw, applied: false };
    // 第二步：小手机自己的显示规则（最低优先级，都在酒馆正则之后）：
    //   2a. 用户在「正则管理」里添加的自定义显示正则（按列表顺序）；
    //   2b. 插件自己的手机块解析 + 内置规则开关过滤（关闭的规则不渲染卡片，原文保留）。
    const custom = applyCustomDisplayRegex(regexed.text, customRules);
    if (custom.errors.length > 0) {
      console.warn(
        '[小手机] 自定义显示正则被跳过：',
        custom.errors.map(item => `${item.name}：${item.message}`).join('；'),
      );
    }
    const blocks = filterEnabledChatBodyBlocks(parseChatBodyBlocks(custom.text));

    if (blocks.length === 0) {
      // 原文/酒馆正则处理后已经没有手机块：若之前由插件渲染过卡片，需要恢复成酒馆默认渲染。
      if (tracked) {
        if (hasCard) {
          const plain = formatThroughTavern(context, regexed.text, message, id, regexed.applied);
          if (plain.html !== null) textEl.innerHTML = plain.html;
        }
        TRACKED.delete(textEl);
        FAILED.delete(textEl);
      }
      continue;
    }

    try {
      let originalHtml = tracked && tracked.rawHash === rawHash ? tracked.originalHtml : textEl.innerHTML;
      // raw 已变（重生成/编辑）但酒馆还没把旧卡片 DOM 换掉时，unmount 的恢复快照取酒馆默认渲染而不是旧卡片。
      if ((!tracked || tracked.rawHash !== rawHash) && (originalHtml.includes('data-sp-chat-card') || originalHtml.includes('data-sp-chat-slot'))) {
        const plain = formatThroughTavern(context, regexed.text, message, id, regexed.applied);
        if (plain.html !== null) originalHtml = plain.html;
      }
      const { text } = renderChatBodyText(custom.text, blocks);
      const formatted = formatThroughTavern(context, text, message, id, regexed.applied);
      const html = formatted.html;
      if (html === null || html === '') continue;
      if (regexed.applied && !formatted.regexSuspended) {
        console.warn('[小手机] 酒馆正则无法临时挂起，展示层规则可能重复执行一次。');
      }
      textEl.innerHTML = html;
      const hydrated = hydrateChatBody(textEl, blocks, prefs);
      if (hydrated > 0) {
        TRACKED.set(textEl, { rawHash, originalHtml });
        FAILED.delete(textEl);
        rendered += 1;
      } else {
        FAILED.set(textEl, rawHash);
      }
    } catch (error) {
      FAILED.set(textEl, rawHash);
      console.warn('[小手机] 正文渲染失败：', error);
    }
  }
  return rendered;
}

/**
 * 安装正文渲染：监听聊天 DOM 变化（酒馆换聊天 / 新消息 / 编辑 / 滑动 / 重新渲染）。
 * 返回卸载函数（恢复被我们替换过的消息显示并停止监听）。
 */
export function installChatBodyRender(): () => void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
  let disposed = false;
  let timer: number | null = null;
  let observer: MutationObserver | null = null;
  const timers: number[] = [];
  // 扫描是异步的（先加载酒馆正则引擎）：串行排队，避免同一楼层并发重渲染。
  let scanChain: Promise<unknown> = Promise.resolve();

  const runScan = (): void => {
    scanChain = scanChain
      .catch(() => undefined)
      .then(async () => {
        if (disposed) return;
        try {
          await scanChatBody(document);
        } catch (error) {
          console.warn('[小手机] 正文渲染扫描失败：', error);
        }
      });
  };

  const schedule = (delay = 60): void => {
    if (disposed) return;
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      if (disposed) return;
      runScan();
    }, delay);
  };

  try {
    observer = new MutationObserver(() => schedule(80));
    // 观察整个 body：酒馆切聊天时可能整体替换 #chat 容器，只观察 #chat 会失去监听。
    // scanChatBody 先让酒馆正则跑完，再只接管处理后仍含手机块的消息。
    const target = document.body;
    observer.observe(target, { childList: true, subtree: true });
  } catch (error) {
    console.warn('[小手机] 无法监听正文变化：', error);
  }

  // 首次挂载时酒馆可能还在异步渲染；多补几次扫描。
  for (const delay of [80, 400, 1200, 3000]) {
    timers.push(window.setTimeout(() => schedule(0), delay));
  }

  return () => {
    disposed = true;
    observer?.disconnect();
    observer = null;
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    for (const id of timers) window.clearTimeout(id);
    timers.length = 0;
    // 卸载时把被替换过的显示恢复成酒馆原始渲染（卡片 DOM 一并移除）。
    for (const [element, state] of Array.from(TRACKED.entries())) {
      try {
        if (element.isConnected && element.querySelector('[data-sp-chat-card]')) {
          element.innerHTML = state.originalHtml;
        }
      } catch {
        // 忽略：元素可能已被酒馆移除。
      }
    }
    TRACKED.clear();
  };
}

/** 测试/诊断：返回当前块摘要（不触碰 DOM）。 */
export function describeChatBodyBlocks(raw: string): Array<{ kind: string; type: string; target: string; appended: boolean }> {
  return parseChatBodyBlocks(raw).map(block => ({
    kind: block.kind,
    type: block.type,
    target: block.target,
    appended: block.appended,
  }));
}
