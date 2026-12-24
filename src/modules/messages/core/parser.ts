/**
 * 小手机 2 · 私聊 / 群聊文本格式解析器（纯逻辑）
 *
 * 私聊：
 *   私聊：遇露
 *   000125090521340001 21:34 我也投浅蓝色一票
 *   000125090521360001 21:36 @000125090521340001 我也觉得
 *
 * 群聊：
 *   群聊：高二(3)班
 *   000725090522050003 22:05 张鹏 周末有人去书店吗？ @月月
 *   000725090522070002 22:07 月月 @000725090522050003 我去
 *
 * 规则：
 * - 一行一条消息：`18位编号 时间 [群聊发言人] 正文`。时间从编号解出并校验（HH:mm 或 HH:mm:ss）。
 * - 私聊不写发言人，`sender` 固定为对方网名；群聊必须写发言人网名（第一个空白前的词）。
 * - `@18位编号` 是引用，解析到 `quotedId` / `quotedIds`；
 *   `@网名` 是普通提及，解析到 `mentions`（去重、保持出现顺序）。
 * - 被引用消息的主人如果能确定（同一段文本里出现过，或调用方提供 `resolveSender`），
 *   放到 `quotedSender`；`mentionedNames` 是“普通 @网名 + 所有引用主人”的去重并集。
 * - 不在任何 `私聊：` / `群聊：` 块里的普通文本、空行、Markdown 代码围栏等都原样忽略，不报错。
 * - 看起来像消息行但无效的行（编号非法、显示时间与编号不一致、群聊缺发言人或正文等）会被跳过；
 *   如需排查，可传 `onIssue` 收集原因。普通正文不会触发 `onIssue`。
 * - 正文 `text` 保留原始写法（包含 @ 引用/提及 token 与语音/图片标记），因此可直接交给格式化器还原。
 * - 语音 / 图片：正文开头可写 `[语音 8秒] 转写` / `[图片：描述](url)`（见 media.ts）。
 *   此时 `messageType` 为 `'voice' | 'image'`，`media` 为结构化信息；`text` 仍是整行原始正文。
 *   普通纯文本消息的 `messageType` 恒为 `'text'`、`media` 恒为 `null`，原有行为完全不变。
 *   私聊行里若先写了一遍对方网名再跟语音/图片标记（`21:34 奈奈 [语音 8秒] 你好`），
 *   网名会被去掉；普通纯文本正文开头的网名照旧保留。
 */
import type { ConversationKind } from '../../../shared/types';
import { decodeMessageId, type DecodedMessageId } from './message-id';
import { parseMediaBody, type PhoneMedia, type PhoneMessageType } from './media';

/** 解析中发现的问题（只针对“看起来像手机消息但无效”的行，普通正文不会产生）。 */
export type PhoneMessageParseIssueCode =
  | 'invalid-header'
  | 'message-outside-block'
  | 'invalid-id'
  | 'time-mismatch'
  | 'invalid-format'
  | 'invalid-speaker'
  | 'invalid-quote'
  | 'invalid-media-url';

/** 一条解析问题。 */
export interface PhoneMessageParseIssue {
  /** 源文本行号（从 1 开始）。 */
  line: number;
  code: PhoneMessageParseIssueCode;
  /** 人类可读的说明。 */
  message: string;
  /** 原始行（未 trim）。 */
  raw: string;
}

/** 解析选项。 */
export interface ParsePhoneMessagesOptions {
  /**
   * 可选：按消息编号查原消息的发言人网名，用于解析 `@编号` 的主人。
   * 先查本次文本里已经出现的消息，查不到再调用它；查不到返回 null / undefined 即可。
   */
  resolveSender?: (messageId: string) => string | null | undefined;
  /**
   * 可选：收集“看起来像消息但无效”的行。普通正文、空行、代码围栏不会触发。
   * 该回调抛出的异常不会被捕获。
   */
  onIssue?: (issue: PhoneMessageParseIssue) => void;
}

/** 解析出的一条消息。除编号自带字段外，还带会话、发言人与引用/提及信息。 */
export interface ParsedPhoneMessage extends DecodedMessageId {
  /** 'private' = 私聊；'group' = 群聊。 */
  kind: ConversationKind;
  /** 会话对象名：私聊是对方网名，群聊是群名。 */
  conversationName: string;
  /** 发言人网名；私聊固定为对方网名，群聊为行内写出的发言人。 */
  sender: string;
  /** 消息正文（原始写法，含 @ 编号 / @网名 token；已去掉首尾空白）。 */
  text: string;
  /** 被引用的消息编号：正文中第一个有效的 `@18位编号`；没有则为 null。 */
  quotedId: string | null;
  /** 正文中所有有效的 `@18位编号`（去重，按出现顺序）。 */
  quotedIds: string[];
  /** 第一条被引用消息的主人网名（同一段文本内或 resolveSender 能确定时）；否则 null。 */
  quotedSender: string | null;
  /** 普通 `@网名` 列表（去重，按出现顺序；不包含被引用消息主人）。 */
  mentions: string[];
  /** 最终被 @ 的网名：`mentions` + 所有能确定的引用主人（去重，先普通提及后引用主人）。 */
  mentionedNames: string[];
  /** 消息类型：'text'=普通文本；'voice'=语音；'image'=图片。 */
  messageType: PhoneMessageType;
  /** 语音 / 图片的结构化信息；普通文本为 null。 */
  media: PhoneMedia | null;
  /** 源文本行号（从 1 开始）。 */
  line: number;
}

/** 一段由 `私聊：` / `群聊：` 标题开始的块（只包含至少有一条有效消息的块）。 */
export interface ParsedPhoneMessageBlock {
  kind: ConversationKind;
  /** 私聊对方网名 / 群聊群名。 */
  conversationName: string;
  messages: ParsedPhoneMessage[];
  /** 块标题所在行号（从 1 开始）。 */
  startLine: number;
}

interface RawPhoneMessage {
  kind: ConversationKind;
  conversationName: string;
  sender: string;
  text: string;
  decoded: DecodedMessageId;
  line: number;
  raw: string;
}

interface RawPhoneBlock {
  kind: ConversationKind;
  conversationName: string;
  startLine: number;
  messages: RawPhoneMessage[];
}

interface MessageBodyAnalysis {
  quotedId: string | null;
  quotedIds: string[];
  quotedSender: string | null;
  mentions: string[];
  mentionedNames: string[];
}

/** 会话标题：`私聊：遇露` / `群聊：高二(3)班`，容忍全角/半角冒号与前后空白。 */
const HEADER_RE = /^(私聊|群聊)\s*[:：]\s*(.*)$/;

/**
 * 「偷看」标题：旧版用 `<chat_history type="peek" target="A,B">` 表示「我看到了 A 和 B 之间的对话」。
 * 新版消息是纯文本一行，因此用标题 `偷看：A,B` 表达同一件事：
 * - 会话名保存为 `A,B`（原样保留，逗号分隔），kind 记为 `private`；
 * - `listPeekConversations()` 据此把这些会话列进「偷看」页签。
 * 只接受恰好两方（`A,B`），因为「偷看」的语义就是旁观两个人聊天。
 */
const PEEK_HEADER_RE = /^偷看\s*[:：]\s*(.*)$/;

/**
 * 消息行：`<18位编号> <HH:mm[:ss]> <剩余内容>`。
 * 编号先宽松捕获为 18 位字母数字（后续 decode 严格校验），
 * 这样小写/非法字符的编号也能报告成 invalid-id 而不是被当成普通正文。
 */
const MESSAGE_LINE_RE =
  /^([0-9A-Za-z]{18})\s+(\d{1,2})\s*[:：]\s*(\d{2})(?:\s*[:：]\s*(\d{2}))?\s+(\S.*)$/;

/** 行首看起来像编号的 token（用于决定是否把一行当作“消息候选”）。 */
const ID_CANDIDATE_RE = /^[0-9A-Za-z]{18}$/;

/** `@18位编号`：大小写都先捕获，交给 decode 判断是否有效。 */
const QUOTE_TOKEN_RE = /@([0-9A-Fa-f]{18})(?![0-9A-Fa-f])/g;

/**
 * 普通 `@网名`：
 * - 不在 ASCII 字母/数字/下划线后面，避免把邮箱 `test@example.com` 误当提及；
 * - 网名到空白或常见中英文标点、括号、引号、波浪号、省略号为止。
 */
const MENTION_RE =
  /(?<![A-Za-z0-9_])@([^\s@，。！？、；：,.!?;:()（）\[\]【】<>《》"“”'‘’~～…]+)/g;

function parseInternal(text: string, options: ParsePhoneMessagesOptions): { blocks: ParsedPhoneMessageBlock[] } {
  if (typeof text !== 'string') {
    return { blocks: [] };
  }

  const report = (line: number, code: PhoneMessageParseIssueCode, message: string, raw: string): void => {
    options.onIssue?.({ line, code, message, raw });
  };

  const lines = text.split(/\r\n|\r|\n/);
  const rawBlocks: RawPhoneBlock[] = [];
  let context: { kind: ConversationKind; conversationName: string; startLine: number; peek?: boolean } | null = null;
  let currentBlock: RawPhoneBlock | null = null;

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index]!;
    const line = index + 1;
    const trimmed = raw.trim();
    if (trimmed === '') {
      continue;
    }

    const header = HEADER_RE.exec(trimmed);
    if (header !== null) {
      const conversationName = header[2]!.trim();
      currentBlock = null;
      if (conversationName === '') {
        context = null;
        report(line, 'invalid-header', '会话标题缺少名称（应为“私聊：对方网名”或“群聊：群名”）', raw);
        continue;
      }
      context = {
        kind: header[1] === '私聊' ? 'private' : 'group',
        conversationName,
        startLine: line,
      };
      continue;
    }

    // 「偷看：A,B」：旁观两人对话，会话名保留 `A,B`（偷看页签据此识别）。
    const peekHeader = PEEK_HEADER_RE.exec(trimmed);
    if (peekHeader !== null) {
      const raw = peekHeader[1]!.trim();
      const parts = raw.split(/[,，]/).map(part => part.trim()).filter(part => part !== '');
      currentBlock = null;
      if (parts.length !== 2) {
        context = null;
        report(line, 'invalid-header', '「偷看」标题要写恰好两个人，例如“偷看：老猫,遇露”', raw);
        continue;
      }
      context = {
        kind: 'private',
        conversationName: parts.join(','),
        startLine: line,
        peek: true,
      };
      continue;
    }

    const firstToken = trimmed.split(/\s+/, 1)[0] ?? '';
    if (!ID_CANDIDATE_RE.test(firstToken)) {
      // 不是手机消息行：普通正文、叙述、分隔线、代码围栏等，原样忽略。
      continue;
    }

    if (context === null) {
      report(line, 'message-outside-block', '消息行前缺少“私聊：/群聊：”会话标题', raw);
      continue;
    }

    const messageMatch = MESSAGE_LINE_RE.exec(trimmed);
    if (messageMatch === null) {
      report(line, 'invalid-format', '消息行应为“18位编号 HH:mm [发言人] 正文”', raw);
      continue;
    }

    const id = messageMatch[1]!;
    const decoded = decodeMessageId(id);
    if (decoded === null) {
      report(line, 'invalid-id', `消息编号无效：${id}`, raw);
      continue;
    }

    const hour = Number(messageMatch[2]);
    const minute = Number(messageMatch[3]);
    const second = messageMatch[4] === undefined ? 0 : Number(messageMatch[4]);
    if (hour !== decoded.hour || minute !== decoded.minute || second !== decoded.second) {
      report(
        line,
        'time-mismatch',
        `显示时间 ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')} 与编号中的时间 ${decoded.dateTime} 不一致`,
        raw,
      );
      continue;
    }

    const remainder = messageMatch[5]!.trim();
    let sender: string;
    let body: string;

    if (context.kind === 'group') {
      // 群聊：第一个空白前的词是发言人网名，其后整段是正文。
      const speakerMatch = /^(\S+)\s+(\S.*)$/.exec(remainder);
      if (speakerMatch === null || speakerMatch[1]!.startsWith('@')) {
        report(line, 'invalid-speaker', '群聊消息缺少发言人：应为“编号 时间 发言人网名 正文”', raw);
        continue;
      }
      sender = speakerMatch[1]!;
      body = speakerMatch[2]!.trim();
    } else if (context.peek === true) {
      // 偷看：两人对话，每行要写发言人（与群聊同样的前缀写法，但不要求是群成员）。
      const speakerMatch = /^(\S+)\s+(\S.*)$/.exec(remainder);
      if (speakerMatch === null || speakerMatch[1]!.startsWith('@')) {
        report(line, 'invalid-speaker', '偷看消息缺少发言人：应为“编号 时间 发言人 正文”', raw);
        continue;
      }
      // 说话人写在正文前缀里（`22:14 老猫 正文`）；名字原样保留，不要求只能是两方之一。
      sender = speakerMatch[1]!;
      body = speakerMatch[2]!.trim();
    } else {
      // 私聊：不写发言人，默认对方发给我；整段都是正文。
      sender = context.conversationName;
      body = remainder;
      // 兼容：私聊行里重复写了对方网名 + 语音/图片标记（`21:34 奈奈 [语音 8秒] 你好`）。
      // 只有网名后面紧跟媒体标记时才去掉；普通纯文本开头的网名原样保留（旧行为）。
      if (body.startsWith(context.conversationName)) {
        const afterName = body.slice(context.conversationName.length);
        if (/^\s*(?:[:：]\s*)?\[(?:语音|图片)/.test(afterName)) {
          body = afterName.replace(/^\s*(?:[:：]\s*)?/, '').trim();
        }
      }
    }

    const rawMessage: RawPhoneMessage = {
      kind: context.kind,
      conversationName: context.conversationName,
      sender,
      text: body,
      decoded,
      line,
      raw,
    };

    if (currentBlock === null) {
      currentBlock = {
        kind: context.kind,
        conversationName: context.conversationName,
        startLine: context.startLine,
        messages: [],
      };
      rawBlocks.push(currentBlock);
    }
    currentBlock.messages.push(rawMessage);
  }

  // ---- 第二遍：先收集整段文本里 编号 → 发言人，再解析引用与 @ ----
  const senderById = new Map<string, string>();
  for (const rawBlock of rawBlocks) {
    for (const rawMessage of rawBlock.messages) {
      if (!senderById.has(rawMessage.decoded.id)) {
        senderById.set(rawMessage.decoded.id, rawMessage.sender);
      }
    }
  }

  const resolverCache = new Map<string, string | null>();
  const resolveOwner = (messageId: string): string | null => {
    const fromText = senderById.get(messageId);
    if (fromText !== undefined) {
      return fromText;
    }
    if (resolverCache.has(messageId)) {
      return resolverCache.get(messageId) ?? null;
    }
    const fromResolver = options.resolveSender?.(messageId);
    const owner = typeof fromResolver === 'string' && fromResolver.trim() !== '' ? fromResolver.trim() : null;
    resolverCache.set(messageId, owner);
    return owner;
  };

  const analyzeBody = (rawMessage: RawPhoneMessage): MessageBodyAnalysis => {
    const { text: body, line, raw } = rawMessage;

    // 1) 先找出所有 @18位编号（有效的进 quotedIds；无效的只报告、不当作网名）。
    const quotedIds: string[] = [];
    const seenQuoteIds = new Set<string>();
    let masked = body.replace(QUOTE_TOKEN_RE, (whole: string, id: string): string => {
      if (decodeMessageId(id) === null) {
        report(line, 'invalid-quote', `@ 后的消息编号无效，已忽略该引用：${id}`, raw);
      } else if (!seenQuoteIds.has(id)) {
        seenQuoteIds.add(id);
        quotedIds.push(id);
      }
      // 用等长空格遮住，避免它又被当成普通 @网名。
      return ' '.repeat(whole.length);
    });

    // 1.5) 语音 / 图片标记里的 URL 可能带 `@`（例如 CDN 路径），先用等长空格遮住，
    //      避免把 URL 里的 @ 片段误当成普通 @网名 提及。
    const mediaInfo = parseMediaBody(body);
    const mediaUrl =
      mediaInfo.media === null
        ? ''
        : mediaInfo.media.type === 'voice'
          ? mediaInfo.media.audioUrl ?? ''
          : mediaInfo.media.url ?? '';
    if (mediaUrl !== '' && masked.includes(mediaUrl)) {
      masked = masked.replace(mediaUrl, ' '.repeat(mediaUrl.length));
    }

    // 2) 普通 @网名（去重、按出现顺序）。
    const mentions: string[] = [];
    const seenMentions = new Set<string>();
    for (const match of masked.matchAll(MENTION_RE)) {
      const name = match[1]!;
      if (seenMentions.has(name)) {
        continue;
      }
      seenMentions.add(name);
      mentions.push(name);
    }

    // 3) 引用主人 + 最终被 @ 的网名并集。
    const ownerByQuoteId = new Map<string, string>();
    for (const quotedId of quotedIds) {
      const owner = resolveOwner(quotedId);
      if (owner !== null) {
        ownerByQuoteId.set(quotedId, owner);
      }
    }
    const quotedId = quotedIds[0] ?? null;
    const quotedSender = quotedId === null ? null : (ownerByQuoteId.get(quotedId) ?? null);

    const mentionedNames = [...mentions];
    const seenMentionedNames = new Set<string>(mentionedNames);
    for (const quoted of quotedIds) {
      const owner = ownerByQuoteId.get(quoted);
      if (owner !== undefined && !seenMentionedNames.has(owner)) {
        seenMentionedNames.add(owner);
        mentionedNames.push(owner);
      }
    }

    return { quotedId, quotedIds, quotedSender, mentions, mentionedNames };
  };

  const blocks: ParsedPhoneMessageBlock[] = [];
  for (const rawBlock of rawBlocks) {
    const block: ParsedPhoneMessageBlock = {
      kind: rawBlock.kind,
      conversationName: rawBlock.conversationName,
      messages: [],
      startLine: rawBlock.startLine,
    };
    for (const rawMessage of rawBlock.messages) {
      const analysis = analyzeBody(rawMessage);
      const mediaInfo = parseMediaBody(rawMessage.text);
      if (mediaInfo.rejectedUrl !== undefined) {
        report(
          rawMessage.line,
          'invalid-media-url',
          `语音/图片链接不安全或无效，已丢弃该链接（不会加载）：${mediaInfo.rejectedUrl}`,
          rawMessage.raw,
        );
      }
      block.messages.push({
        ...rawMessage.decoded,
        kind: rawMessage.kind,
        conversationName: rawMessage.conversationName,
        sender: rawMessage.sender,
        text: rawMessage.text,
        quotedId: analysis.quotedId,
        quotedIds: analysis.quotedIds,
        quotedSender: analysis.quotedSender,
        mentions: analysis.mentions,
        mentionedNames: analysis.mentionedNames,
        messageType: mediaInfo.messageType,
        media: mediaInfo.media,
        line: rawMessage.line,
      });
    }
    blocks.push(block);
  }

  return { blocks };
}

/**
 * 解析一段可能包含多个私聊 / 群聊块、夹杂普通正文的文本，按出现顺序返回全部消息。
 * 永不因文本内容抛错；无效的“疑似消息行”被跳过（可传 `onIssue` 查看）。
 */
export function parsePhoneMessages(text: string, options: ParsePhoneMessagesOptions = {}): ParsedPhoneMessage[] {
  const { blocks } = parseInternal(text, options);
  const messages: ParsedPhoneMessage[] = [];
  for (const block of blocks) {
    for (const message of block.messages) {
      messages.push(message);
    }
  }
  return messages;
}

/**
 * 与 `parsePhoneMessages` 相同，但按 `私聊：` / `群聊：` 块分组返回。
 * 只返回至少包含一条有效消息的块；没有有效消息的标题会被忽略。
 */
export function parsePhoneMessageBlocks(
  text: string,
  options: ParsePhoneMessagesOptions = {},
): ParsedPhoneMessageBlock[] {
  return parseInternal(text, options).blocks;
}
