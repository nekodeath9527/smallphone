/**
 * 小手机 2 · 扩展消息类型（旧版 V6.19 的 12 种消息体，纯逻辑）
 *
 * 旧版用结构化字段 `t: 'transfer' | 'recalled' | 'file' | ...` 表示消息体；新版消息是
 * 「18 位编号 时间 [群聊发言人] 正文」的纯文本一行，所以这里沿用语音 / 图片的做法：
 * 用**正文开头的方括号标记**表达同一种消息体，时间、发言人、编号、引用、@ 规则不变。
 *
 * 标记一览（与旧版消息类型一一对应）：
 *   text              普通文本（无标记）
 *   voice             由 media.ts 解析（`[语音 8秒]`）
 *   image             由 media.ts 解析（`[图片：描述]`）
 *   sticker           `[表情：名称]`（旧版 type=sticker，卡内表情包库按名称取图）
 *   transfer          `[转账 12.34]` / `[转账 12.34] 备注`（旧版 amt + note）
 *   transferAccepted  `[已收款 12.34]`（旧版 type=transfer-accepted）
 *   transferRejected  `[已退回 12.34]`（旧版 type=transfer-rejected）
 *   recalled          `[撤回]` / `[撤回：原文]`（旧版 orig）
 *   file              `[文件 书单.txt $ 2 KB]` / `[文件 书单.txt $ 2 KB] 说明`
 *   link              `[链接 标题](https://…)` / `[链接 标题] 摘要`
 *   news              `[新闻 标题] 摘要`
 *   location          `[位置 我的位置 $ 对方位置 $ 距离]`
 *   poke              `[戳一戳]`（旧版 poke）
 *   listenTogether    `[一起听]` / `[一起听 歌名]`
 *   listenAccepted    `[接受一起听]`
 *   listenRejected    `[拒绝一起听]`
 *   call              `[通话 03:21]` / `[通话 03:21] 备注`（旧版 call-ended / duration）
 *   songChange        `[切歌 歌名 — 歌手]`
 *
 * 约定：
 * - 标记必须位于正文开头，允许前面带 `@18位编号` 引用 token（格式化器补引用时的写法）；
 * - 标记里用 `$` 分隔多个字段，避免和中文标点/备注冲突；
 * - `text` 始终保留整行原文，因此消息管理、搜索、提示词都能看到标记；
 * - 解析永不抛错、不修改入参；识别不了的按普通文本处理。
 */

/** 扩展消息类型（与旧版 `abMsgTypeLabel` 的键一一对应，text/voice/image 由 media.ts 负责）。 */
export type PhoneMessageKind =
  | 'text'
  | 'sticker'
  | 'transfer'
  | 'transfer-accepted'
  | 'transfer-rejected'
  | 'recalled'
  | 'file'
  | 'link'
  | 'news'
  | 'location'
  | 'poke'
  | 'listen-together'
  | 'listen-accepted'
  | 'listen-rejected'
  | 'call'
  | 'song-change';

/** 每种消息类型在界面上的中文名（旧版 `abMsgTypeLabel` 同款文案）。 */
export const MESSAGE_KIND_LABELS: Readonly<Record<PhoneMessageKind, string>> = {
  text: '文字',
  sticker: '表情',
  transfer: '转账',
  'transfer-accepted': '已收款',
  'transfer-rejected': '已退回',
  recalled: '撤回',
  file: '文件',
  link: '链接',
  news: '新闻',
  location: '位置',
  poke: '戳一戳',
  'listen-together': '一起听',
  'listen-accepted': '接受一起听',
  'listen-rejected': '拒绝一起听',
  call: '通话',
  'song-change': '切歌',
};

/** 转账 / 收款 / 退回 / 通话 / 一起听这类「系统事件」气泡，界面上用居中窄条而不是左右气泡。 */
const CENTERED_KINDS: ReadonlySet<PhoneMessageKind> = new Set<PhoneMessageKind>([
  'transfer-accepted',
  'transfer-rejected',
  'recalled',
  'poke',
  'listen-accepted',
  'listen-rejected',
  'call',
  'song-change',
]);

/** 转账金额上限（元）；超出视为无效转账标记，回落成普通文本。 */
export const MAX_TRANSFER_AMOUNT = 99999999;
/** 备注 / 标题等单字段最大字符数。 */
export const MAX_KIND_FIELD_CHARS = 200;
/** 通话时长上限（秒）。 */
export const MAX_CALL_SECONDS = 24 * 3600;

/** 解析结果。`kind === 'text'` 时 `content` 等于原文。 */
export interface ParsedMessageKind {
  kind: PhoneMessageKind;
  /** 是否识别到扩展标记。 */
  matched: boolean;
  /** 去掉标记后的剩余文字（备注 / 摘要 / 转写）；没有则 ''。 */
  content: string;
  /** 转账金额（元）；非转账类为 undefined。 */
  amount?: number;
  /** 文件：名称 / 大小。 */
  fileName?: string;
  fileSize?: string;
  /** 链接 / 新闻：标题 / 来源 / 地址。 */
  title?: string;
  source?: string;
  url?: string;
  /** 位置：我的位置 / 对方位置 / 距离。 */
  myLocation?: string;
  partnerLocation?: string;
  distance?: string;
  /** 通话时长（秒）。 */
  durationSec?: number;
  /** 撤回：原文。 */
  original?: string;
  /** 一起听 / 切歌：曲名与歌手。 */
  song?: string;
  artist?: string;
}

const EMPTY: ParsedMessageKind = { kind: 'text', matched: false, content: '' };

/** 正文开头允许出现的 `@18位编号` 引用 token（与 media.ts 保持一致）。 */
const LEADING_QUOTE_RE = /^(?:@[0-9A-Fa-f]{18}(?![0-9A-Fa-f])\s*)+/;

/** 标记正文：`[类型 字段 $ 字段]` 或 `[类型：字段]`；冒号中英文都接受。 */
const MARKER_RE = /^\[([^\]\n]{1,120})\](.*)$/;

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function clip(value: string): string {
  const flat = value.replace(/\s+/g, ' ').trim();
  const chars = Array.from(flat);
  return chars.length <= MAX_KIND_FIELD_CHARS ? flat : chars.slice(0, MAX_KIND_FIELD_CHARS).join('');
}

/** 把「类型 + 剩余」按首个空格拆开：`转账 12.34` → ['转账', '12.34']。 */
function splitHead(inner: string): { head: string; rest: string } {
  const normalized = inner.replace(/^[\s:：]+/, '').replace(/：/g, ' ');
  const match = /^(\S+)\s*(.*)$/.exec(normalized);
  if (!match) return { head: '', rest: '' };
  return { head: match[1] ?? '', rest: match[2] ?? '' };
}

/** 按 `$` 拆分多字段。 */
function splitFields(value: string): string[] {
  return value.split('$').map(part => clip(part));
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.]/g, '');
  if (cleaned === '') return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0 || value > MAX_TRANSFER_AMOUNT) return null;
  return Math.round(value * 100) / 100;
}

/** `03:21` / `1:02:03` / `201秒` → 秒数；无法解析返回 null。 */
function parseDuration(raw: string): number | null {
  const value = raw.trim();
  const clock = /^(\d{1,3}):(\d{1,2})(?::(\d{1,2}))?$/.exec(value);
  if (clock) {
    const a = Number(clock[1]);
    const b = Number(clock[2]);
    const c = clock[3] === undefined ? null : Number(clock[3]);
    const total = c === null ? a * 60 + b : a * 3600 + b * 60 + c;
    return total >= 0 && total <= MAX_CALL_SECONDS ? total : null;
  }
  const seconds = /^(\d{1,6})\s*(?:秒|s|sec(?:onds?)?)?$/i.exec(value);
  if (seconds) {
    const total = Number(seconds[1]);
    return total >= 0 && total <= MAX_CALL_SECONDS ? total : null;
  }
  return null;
}

/** 秒数 → `mm:ss` / `h:mm:ss`。 */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/** 金额展示：`¥12.34`；整数金额不补小数。 */
export function formatAmount(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return Number.isInteger(value) ? `¥${value}` : `¥${value.toFixed(2)}`;
}

/** 补齐 `content` 后的解析结果构造器（content 统一按字段长度裁剪）。 */
function at<T extends Omit<ParsedMessageKind, 'content'>>(base: T, content: string): T & ParsedMessageKind {
  return { ...base, content: clip(content) };
}

/**
 * 解析一条消息正文里的扩展标记。
 * 普通文本原样返回（`kind: 'text'`、`matched: false`、`content` 为原文），不改变任何既有语义。
 */
export function parseMessageKind(body: unknown): ParsedMessageKind {
  const raw = text(body);
  if (raw === '') return { ...EMPTY };
  const leading = LEADING_QUOTE_RE.exec(raw)?.[0] ?? '';
  const rest = leading === '' ? raw : raw.slice(leading.length);
  if (!rest.startsWith('[')) return { kind: 'text', matched: false, content: raw };

  const marker = MARKER_RE.exec(rest);
  if (!marker) return { kind: 'text', matched: false, content: raw };
  const inner = marker[1] ?? '';
  const tail = (marker[2] ?? '').trim();
  const { head, rest: value } = splitHead(inner);
  if (head === '') return { kind: 'text', matched: false, content: raw };

  // ---- 转账 / 收款 / 退回 ----
  if (head === '转账') {
    const fields = splitFields(value);
    const amount = parseAmount(fields[0] ?? '');
    if (amount === null) return { kind: 'text', matched: false, content: raw };
    const note = [fields.slice(1).filter(Boolean).join(' '), tail].filter(Boolean).join(' ');
    return at({ kind: 'transfer', matched: true, amount }, note);
  }
  if (head === '已收款' || head === '收款') {
    const amount = parseAmount(splitFields(value)[0] ?? '');
    if (amount === null) return { kind: 'text', matched: false, content: raw };
    return at({ kind: 'transfer-accepted', matched: true, amount }, tail);
  }
  if (head === '已退回' || head === '退回') {
    const amount = parseAmount(splitFields(value)[0] ?? '');
    if (amount === null) return { kind: 'text', matched: false, content: raw };
    return at({ kind: 'transfer-rejected', matched: true, amount }, tail);
  }

  // ---- 撤回 ----
  if (head === '撤回' || head === '已撤回') {
    const original = clip([value, tail].filter(Boolean).join(' '));
    return at({ kind: 'recalled', matched: true, original }, '');
  }

  // ---- 文件 ----
  if (head === '文件') {
    const fields = splitFields(value);
    const fileName = fields[0] ?? '';
    if (fileName === '') return { kind: 'text', matched: false, content: raw };
    const fileSize = fields[1] ?? '';
    const description = [fields.slice(2).filter(Boolean).join(' '), tail].filter(Boolean).join(' ');
    return at({ kind: 'file', matched: true, fileName, fileSize }, description);
  }

  // ---- 链接 / 新闻 ----
  if (head === '链接' || head === '新闻') {
    const fields = splitFields(value);
    let title = fields[0] ?? '';
    if (title === '') return { kind: 'text', matched: false, content: raw };
    const source = head === '新闻' ? fields[1] ?? '' : '';
    // 链接可能紧跟在标题后面写在标记**内部**：`[链接 标题](url)`；
    // 也可能写在标记**之后**的尾部：`[链接 标题] 摘要 (url)`。两处都认。
    let url = '';
    const inlineUrl = /\(([^)\s]+)\)\s*$/.exec(title);
    if (inlineUrl) {
      url = inlineUrl[1] ?? '';
      title = title.slice(0, inlineUrl.index).trim();
    }
    let body = tail;
    // 最常见的写法：URL 紧贴在标记**外**的右括号后：`[链接 标题](url) 摘要`。
    const leadingUrl = /^\s*[（(]\s*([^()\s]+)\s*[)）]/.exec(tail);
    if (url === '' && leadingUrl) {
      url = leadingUrl[1] ?? '';
      body = tail.slice(leadingUrl.index + leadingUrl[0].length).trim();
    }
    const trailingUrl = /\(([^)\s]+)\)\s*$/.exec(body);
    if (url === '' && trailingUrl) {
      url = trailingUrl[1] ?? '';
      body = body.slice(0, trailingUrl.index).trim();
    }
    const extra = [
      fields.slice(head === '新闻' ? 2 : 1).filter(Boolean).join(' '),
      head === '新闻' ? '' : body,
    ].filter(Boolean).join(' ');
    // 新闻的正文写在标记后的尾部；链接的尾部只当摘要（URL 已单独取出）。
    const content = head === '新闻' ? clip([extra, body].filter(Boolean).join(' ')) : clip(extra);
    return at({ kind: head === '新闻' ? 'news' : 'link', matched: true, title, source, url }, content);
  }

  // ---- 位置 ----
  if (head === '位置') {
    const fields = splitFields(value);
    if (fields.every(part => part === '')) return { kind: 'text', matched: false, content: raw };
    return at(
      {
        kind: 'location',
        matched: true,
        myLocation: fields[0] ?? '',
        partnerLocation: fields[1] ?? '',
        distance: fields[2] ?? '',
      },
      tail,
    );
  }

  // ---- 戳一戳 ----
  if (head === '戳一戳' || head === '戳了戳') {
    return at({ kind: 'poke', matched: true }, [value, tail].filter(Boolean).join(' '));
  }

  // ---- 一起听系列 ----
  if (head === '一起听') {
    return at({ kind: 'listen-together', matched: true, song: clip(value) }, tail);
  }
  if (head === '接受一起听' || head === '已接受一起听') {
    return at({ kind: 'listen-accepted', matched: true }, [value, tail].filter(Boolean).join(' '));
  }
  if (head === '拒绝一起听' || head === '已拒绝一起听') {
    return at({ kind: 'listen-rejected', matched: true }, [value, tail].filter(Boolean).join(' '));
  }

  // ---- 通话 ----
  if (head === '通话' || head === '通话结束') {
    const fields = splitFields(value);
    const first = fields[0] ?? '';
    const durationSec = parseDuration(first);
    if (durationSec === null) {
      // 没写时长也允许：`[通话] 备注`
      const note = clip([value, tail].filter(Boolean).join(' '));
      return at({ kind: 'call', matched: true, durationSec: 0 }, note);
    }
    const note = [fields.slice(1).filter(Boolean).join(' '), tail].filter(Boolean).join(' ');
    return at({ kind: 'call', matched: true, durationSec }, note);
  }

  // ---- 切歌 ----
  if (head === '切歌') {
    const fields = splitFields(value);
    const song = fields[0] ?? '';
    if (song === '') return { kind: 'text', matched: false, content: raw };
    return at({ kind: 'song-change', matched: true, song, artist: fields[1] ?? '' }, tail);
  }

  return { kind: 'text', matched: false, content: raw };
}

/** 是否是「居中窄条」气泡（系统事件类）。 */
export function isCenteredKind(kind: PhoneMessageKind): boolean {
  return CENTERED_KINDS.has(kind);
}

/** 消息类型中文名；未识别的按「消息」。 */
export function messageKindLabel(kind: PhoneMessageKind | string): string {
  const label = MESSAGE_KIND_LABELS[kind as PhoneMessageKind];
  return label ?? '消息';
}

// ---------------------------------------------------------------------------
// 出站（用户发出的手机消息）写法
// ---------------------------------------------------------------------------

export interface ComposeTransferInput {
  /** 金额（元）；必须 > 0。 */
  amount?: number | string | null;
  /** 备注（可选）。 */
  note?: string | null;
}

export interface ComposeTransferResult {
  ok: boolean;
  error?: string;
  /** 可直接交给 `sendPhoneMessage` 的正文：`[转账 12.34] 备注`。 */
  text?: string;
  amount?: number;
}

/** 转账消息：校验金额与备注，生成 `[转账 12.34]` / `[转账 12.34] 备注`。 */
export function composeTransferMessage(input: ComposeTransferInput = {}): ComposeTransferResult {
  const raw = input.amount;
  const numeric =
    typeof raw === 'number'
      ? raw
      : typeof raw === 'string' && raw.trim() !== ''
        ? Number(raw.trim().replace(/[^\d.]/g, ''))
        : Number.NaN;
  if (!Number.isFinite(numeric)) return { ok: false, error: '请填写转账金额。' };
  if (numeric <= 0) return { ok: false, error: '转账金额必须大于 0。' };
  if (numeric > MAX_TRANSFER_AMOUNT) return { ok: false, error: `转账金额不能超过 ${MAX_TRANSFER_AMOUNT} 元。` };
  const amount = Math.round(numeric * 100) / 100;
  const note = clip(text(input.note)).replace(/\[/g, '［').replace(/\]/g, '］');
  const text_ = note === '' ? `[转账 ${amount}]` : `[转账 ${amount}] ${note}`;
  return { ok: true, text: text_, amount };
}

export interface ComposeFileInput {
  name?: string | null;
  size?: string | null;
  description?: string | null;
}

/** 文件消息：`[文件 名称 $ 大小] 说明`。 */
export function composeFileMessage(input: ComposeFileInput = {}): { ok: boolean; error?: string; text?: string } {
  const name = clip(text(input.name)).replace(/[[\]]/g, '');
  if (name === '') return { ok: false, error: '请填写文件名。' };
  const size = clip(text(input.size)).replace(/[[\]$]/g, '');
  const description = clip(text(input.description)).replace(/[[\]]/g, '');
  const inner = size === '' ? `[文件 ${name}]` : `[文件 ${name} $ ${size}]`;
  return { ok: true, text: description === '' ? inner : `${inner} ${description}` };
}

export interface ComposeLocationInput {
  myLocation?: string | null;
  partnerLocation?: string | null;
  distance?: string | null;
}

/** 位置消息：`[位置 我的位置 $ 对方位置 $ 距离]`；中间的空字段用 `$` 占位保持顺序。 */
export function composeLocationMessage(input: ComposeLocationInput = {}): { ok: boolean; error?: string; text?: string } {
  const mine = clip(text(input.myLocation)).replace(/[[\]$]/g, '');
  const partner = clip(text(input.partnerLocation)).replace(/[[\]$]/g, '');
  const distance = clip(text(input.distance)).replace(/[[\]$]/g, '');
  if (mine === '' && partner === '' && distance === '') return { ok: false, error: '请至少填写一个位置信息。' };
  const fields = [mine, partner, distance];
  while (fields.length > 0 && fields[fields.length - 1] === '') fields.pop();
  return { ok: true, text: `[位置 ${fields.join(' $ ')}]` };
}

export interface ComposeLinkInput {
  title?: string | null;
  url?: string | null;
  summary?: string | null;
}

/** 链接消息：`[链接 标题](url) 摘要`；没有合法 http(s) 地址时不写 URL。 */
export function composeLinkMessage(input: ComposeLinkInput = {}): { ok: boolean; error?: string; text?: string } {
  const title = clip(text(input.title)).replace(/[[\]]/g, '');
  if (title === '') return { ok: false, error: '请填写链接标题。' };
  const url = text(input.url).trim();
  const safe = /^https?:\/\/[^\s/?#"'<>`]+(?:[/?#][^\s"'<>`]*)?$/i.test(url) ? url : '';
  const summary = clip(text(input.summary)).replace(/[[\]]/g, '');
  const inner = safe === '' ? `[链接 ${title}]` : `[链接 ${title}](${safe})`;
  return { ok: true, text: summary === '' ? inner : `${inner} ${summary}` };
}

/** 语音/图片之外，旧版「更多功能」里可由本地发出的其余消息类型。 */
export type ComposableKind = 'transfer' | 'file' | 'location' | 'link';
