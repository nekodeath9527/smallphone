/**
 * 小手机 2 · 生效提示词（主提示词 + 附加约束，含自定义覆盖与超限截断）
 *
 * 旧版 V6.19 的「提示词」是两条世界书条目：
 * 1. `[phone_insert:…]文中插入手机内容格式`（正文插入格式）→ 新版的「主提示词」；
 * 2. `[phone_insert_note]文中插入手机内容提示`（附加约束）→ 新版的「附加约束提示词（note）」。
 * 新版不写世界书，两条正文都改成角色卡本地状态（见 overrides.ts），并合并成**一段**文本
 * 经 `setExtensionPrompt` 注入（只有一个 key `smallphone`，避免占用两份 depth 名额）。
 *
 * 取值优先级（两条各自独立判断）：
 *   state.modules.prompts.mainText 非空白 → 用自定义；否则 buildPhonePrompt() 自动生成
 *   state.modules.prompts.noteText 非空白 → 用自定义；否则 DEFAULT_NOTE_TEXT
 *
 * 长度约束（沿用既有 1200 字上限的思路，两条各自封顶，互不挤占）：
 * - 主提示词：`DEFAULT_PROMPT_MAX_CHARS`（1200），沿用 buildPhonePrompt 的收敛逻辑；
 * - 附加约束：`DEFAULT_NOTE_MAX_CHARS`（400）；
 * - 用户自定义内容超限时**按上限截断**而不是整段丢弃（截断后加省略号），
 *   同时通过 `truncated` 标记让 UI 明确提示「已截断」，不静默爆上下文。
 */
import type { CardState } from '../../core/card-state';
import {
  DEFAULT_PROMPT_MAX_CHARS,
  buildPhonePrompt,
  type BuildPhonePromptOptions,
} from './prompt-builder';
import { readPromptOverrides, type PromptOverrides } from './overrides';

/** 附加约束提示词默认硬上限（字符数）。 */
export const DEFAULT_NOTE_MAX_CHARS = 400;

/**
 * 合并后注入全文的硬上限（字符数）= 主提示词 1200 + 附加约束 400（分隔符计入其中）。
 *
 * 为什么不是单一 1200：旧版是两条独立的提示词（主 + note），新版合并成一个注入 key，
 * 必须给两条各自的上限与总上限，才能既保持主提示词原有的 1200 约束，
 * 又保证「必须复述」这条附加约束不会被主提示词挤掉。
 * 总上限是硬保证：任何情况下注入文本都不会超过这个长度。
 */
export const DEFAULT_TOTAL_PROMPT_MAX_CHARS =
  DEFAULT_PROMPT_MAX_CHARS + DEFAULT_NOTE_MAX_CHARS;

/** 主提示词与附加约束之间的分隔（空行，避免两段粘成一句）。 */
export const SECTION_SEPARATOR = '\n\n';

/** 截断时追加的省略号（与 prompt-builder 的摘要省略号一致）。 */
export const TRUNCATE_ELLIPSIS = '…';

/**
 * 默认附加约束提示词（对应旧版 `[phone_insert_note]文中插入手机内容提示`）。
 *
 * 必须包含 V6.19 的「必须复述」规则：本轮用户消息里已有的手机聊天记录要原样复述一次，
 * 否则新版（用户楼层不入库）收不到这些记录。
 */
export const DEFAULT_NOTE_TEXT = [
  '【附加约束】',
  '1. 按上面的手机消息格式随剧情主动穿插，不代替 {{user}} 发言或替 {{user}} 做决定；群名只用「可用群聊」里逐字一致的，不虚构新群。',
  '2. 【必须复述】本轮用户消息里已有的手机记录（<chat_history> 块，或按上面格式写好的「HH:mm 正文」行）必须在这条回复里原样复述一次：用户楼层不入库，不复述小手机里就看不到。',
  '3. 已入库的历史消息不要重发；同一条用户消息只复述一次，不要既复述又重写一遍。',
].join('\n');

/** 一段提示词的生效结果。 */
export interface EffectiveSection {
  /** 实际会写进注入文本的内容（已按上限截断）。 */
  text: string;
  /** 是否来自用户自定义（false = 自动生成 / 内置默认）。 */
  custom: boolean;
  /** 原文长度（截断前）。 */
  rawLength: number;
  /** 是否因为超限被截断。 */
  truncated: boolean;
  /** 这段的长度上限。 */
  maxChars: number;
}

/** 完整生效提示词。 */
export interface EffectivePrompt {
  main: EffectiveSection;
  note: EffectiveSection;
  /** 合并后实际注入的全文（`main` + 空行 + `note`）。 */
  text: string;
  /** 主提示词或附加约束任一被截断。 */
  truncated: boolean;
}

/** 按码点截断，避免切碎 emoji / 代理对；超限时补省略号。 */
export function clampPromptText(
  raw: string,
  maxChars: number,
  ellipsis: string = TRUNCATE_ELLIPSIS,
): { text: string; truncated: boolean; rawLength: number } {
  const source = typeof raw === 'string' ? raw : '';
  const chars = Array.from(source);
  const limit = Number.isFinite(maxChars) ? Math.max(Math.floor(maxChars), 1) : chars.length;
  if (chars.length <= limit) return { text: source, truncated: false, rawLength: chars.length };
  // 留出省略号的位置，保证截断后总长仍不超过上限。
  const ellipsisChars = Array.from(ellipsis);
  const bodyLength = Math.max(limit - ellipsisChars.length, 0);
  return {
    text: chars.slice(0, bodyLength).join('') + ellipsis,
    truncated: true,
    rawLength: chars.length,
  };
}

/** 空白（含纯换行）视为「没有自定义」。 */
function hasContent(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function toSection(
  raw: string,
  maxChars: number,
  custom: boolean,
): EffectiveSection {
  const clamped = clampPromptText(raw, maxChars);
  return {
    text: clamped.text,
    custom,
    rawLength: clamped.rawLength,
    truncated: clamped.truncated,
    maxChars,
  };
}

/**
 * 计算生效提示词（纯函数）。
 *
 * @param state 当前角色卡状态（可为空）。
 * @param options 生成默认主提示词时的参数（可引用条数 / 字数上限 / 摘要长度）。
 * @param overrides 显式传入的自定义内容；省略时从 state 读取（便于 UI 预览未保存的编辑）。
 */
export function buildEffectivePrompt(
  state: CardState | null | undefined,
  options: BuildPhonePromptOptions = {},
  overrides?: PromptOverrides,
): EffectivePrompt {
  const saved = overrides ?? readPromptOverrides(state);
  const mainMax = DEFAULT_PROMPT_MAX_CHARS;
  const noteMax = DEFAULT_NOTE_MAX_CHARS;

  const customMain = hasContent(saved.mainText);
  // 自定义主提示词原样使用（再统一按上限截断）；默认内容交给 buildPhonePrompt 自己收敛。
  const mainRaw = customMain
    ? saved.mainText
    : buildPhonePrompt(state, { ...options, maxChars: mainMax });

  const customNote = hasContent(saved.noteText);
  const noteRaw = customNote ? saved.noteText : DEFAULT_NOTE_TEXT;

  const main = toSection(mainRaw, mainMax, customMain);
  const note = toSection(noteRaw, noteMax, customNote);

  let text = note.text.trim() === ''
    ? main.text
    : `${main.text}${SECTION_SEPARATOR}${note.text}`;

  // 总上限兜底：两条都写满时 1200 + 2 + 400 = 1602 会超过 1600，需要再收敛 2 个字，
  // 所以这里按「先保证附加约束完整、再截主提示词」的顺序收敛，确保复述规则永远在。
  const totalMax = DEFAULT_TOTAL_PROMPT_MAX_CHARS;
  let totalTruncated = false;
  if (Array.from(text).length > totalMax) {
    const noteChars = Array.from(note.text);
    const budget = Math.max(totalMax - noteChars.length - SECTION_SEPARATOR.length, 1);
    const clampedMain = clampPromptText(main.text, budget);
    main.text = clampedMain.text;
    totalTruncated = true;
    text = noteChars.length === 0
      ? main.text
      : `${main.text}${SECTION_SEPARATOR}${note.text}`;
  }

  return { main, note, text, truncated: main.truncated || note.truncated || totalTruncated };
}

/**
 * 只取要注入的全文（inject.ts 用）。
 * 酒馆注入需要一个字符串，所以这里直接返回合并结果。
 */
export function buildInjectedPromptText(
  state: CardState | null | undefined,
  options: BuildPhonePromptOptions = {},
): string {
  return buildEffectivePrompt(state, options).text;
}
