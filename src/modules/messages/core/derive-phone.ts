/**
 * 小手机 2 · V0.2 消息编号派生与正文写回（纯逻辑）
 *
 * 对应《V0.2-标签协议与世界书注入要求.md》§2.2–§2.5：
 *
 * - AI 只写 `<phone_message>` 块（头行 + `序号:正文` 行），永不写编号；
 * - 插件在捕获阶段解析块，按「楼层 + 头行时间 + 聊天编号」派生 20 位编号，
 *   同块同分钟多条按行序秒 +1 顺延（满 60 条顺延到下一分钟）；
 * - `私聊:新` / `群聊:新` 在自动编号阶段分配实际聊天编号，并把正文头行里的「新」
 *   替换成实际编号（写回正文后编号固定，后续扫描以正文为准、不再重算）；
 * - 新联系人（角色码 01–FF 首个未占用）/ 新群由调用方的 registerNew 回调登记进角色卡；
 * - 18 位旧编号（含角色码 2 位）废弃：新管线不识别、不生成。
 *
 * 本文件不写状态（registerNew 回调除外），保持可单测；调用方（service.ts）负责入库与 scheduleSave。
 */
import {
  blockTimeWithSequence,
  encodePhoneId,
  decodeMessageId20,
  encodeMessageId20,
  extractPhoneBlocks,
  parsePhoneMessageBlock,
  type ParsedPhoneMessageBlockData,
  type ParsedPhoneMessageHeader,
  type PhoneTagBlock,
} from './phone-protocol';
import { contactNameBySeq } from './chat-registry';

/** 一条派生完成的手机消息（入库用）。 */
export interface DerivedMessage20 {
  /** 20 位编号（全大写）。 */
  id: string;
  /** 聊天编号（4 位大写 hex）。 */
  chatCode: string;
  /** 'private' | 'group' | 'peek'。 */
  kind: 'private' | 'group' | 'peek';
  /** 会话名：私聊=对方网名；群聊=群名；偷看=「主视角网名,对方网名」。 */
  conversationName: string;
  /** 发送者序号（2 位 hex）。 */
  seq: string;
  /** 发送者网名（00=我 → null；其余按解析器解析，解析不到 → null）。 */
  senderName: string | null;
  /** 正文（原样，含 [标记] 与 @引用/@提及）。 */
  text: string;
  /** 'YYYY-MM-DD HH:mm:ss'。 */
  dateTime: string;
  /** 展示时间（秒 0 → HH:mm，否则 HH:mm:ss）。 */
  time: string;
  /** 块内行序（1 开始，与 parsed.rows 顺序一致）。 */
  rowLine: number;
  /** 头行时间（原样 HH:mm）。 */
  headerTime: string;
  /** 主视角序号。 */
  perspective: string;
  /** 行首已写回的编号（正文固定编号阶段读回）；首次派生为 null。 */
  fixedId: string | null;
}

export interface DerivePhoneBlocksOptions {
  /** 这段文本所在的酒馆楼层（1 开始）。 */
  clock?: (offset: number) => Date | undefined;
  floor: number;
  /** 楼层日期（'YYYY-MM-DD' / Date；编号时间 = 头行时间 + 该日期）。 */
  date: string | Date;
  /**
   * 新聊天登记回调（写角色卡联系人 / 群 / chats 注册表），返回分配到的聊天编号（4 位 hex）
   * 以及（私聊新人物）分配到的角色码；返回 null 表示登记失败（该块按无效处理，不入库、不改写正文）。
   */
  registerNew?: (input: { kind: 'private' | 'group'; name: string; memberSeqs: string[] }) =>
    | string
    | { chatCode: string; roleCode?: string | null }
    | null;
  /** 聊天编号 -> 会话名（查 chats 注册表）；查不到返回 null。 */
  resolveChatName?: (chatCode: string, kind: 'private' | 'group' | 'peek') => string | null;
  /** 会话名 -> 聊天编号（查 chats 注册表；查不到返回 null）。V1.11：头行写名字时用。 */
  resolveChatCodeByName?: (kind: 'private' | 'group', name: string) => string | null;
  /** 名字 -> 发送者序号（联系人网名/姓名；查不到返回 null）。V1.11：消息行写名字时用。 */
  resolveSenderSeqByName?: (name: string) => string | null;
  /** 序号 -> 网名解析（角色卡联系人 / 群成员等）；查不到返回 null。 */
  resolveSenderName?: (seq: string) => string | null;
  /** 收集解析问题（无效头行、登记失败、编号重复等）。 */
  onIssue?: (issue: { code: string; message: string; raw: string }) => void;
}

export interface DerivedPhoneBlock {
  /** 原始块（含 start/end，供写回与渲染定位）。 */
  block: PhoneTagBlock;
  /** 解析结果。 */
  parsed: ParsedPhoneMessageBlockData;
  /** 派生出的消息（行序与 parsed.rows 一致）。 */
  messages: DerivedMessage20[];
  /** 处理后要写回正文的块整文（新聊天编号替换后）；无变化时为 null。 */
  rewrittenRaw: string | null;
}

export interface DerivePhoneBlocksResult {
  /** 全部 phone_message 块（含解析失败的）。 */
  blocks: DerivedPhoneBlock[];
  /** 全部派生消息（按出现顺序）。 */
  messages: DerivedMessage20[];
  /** 有多少块被改写（新聊天编号替换）。 */
  rewritten: number;
}

const HEADER_NEW_WORD_RE = /^(\s*)(私聊|群聊)(\s*[:：])\s*(?:新|new)/im;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function dateOnlyOf(parts: { year: number; month: number; day: number }): string {
  return `${parts.year}-${pad2(parts.month)}-${pad2(parts.day)}`;
}

/** 偷看会话名：`主视角网名,对方网名`（偷看页签按含逗号识别）。 */
function peekConversationName(
  perspectiveSeq: string,
  otherSeq: string,
  resolveName: (seq: string) => string | null,
): string {
  const first = resolveName(perspectiveSeq) ?? `序号${perspectiveSeq}`;
  const second = resolveName(otherSeq) ?? `序号${otherSeq}`;
  return `${first},${second}`;
}

/** 已有聊天的会话名解析：注册表优先；私聊再用对方序号反解；最后回退编号本身。 */
function resolveKnownConversationName(
  header: ParsedPhoneMessageHeader,
  rows: Array<{ seq: string }>,
  chatCode: string,
  options: DerivePhoneBlocksOptions,
): string {
  const registryName = options.resolveChatName?.(chatCode, header.kind);
  if (registryName !== null && registryName !== undefined && registryName.trim() !== '') return registryName.trim();
  if (header.kind === 'private') {
    // 私聊：对方 = 第一个非主视角（通常非 00）的序号。
    const otherSeq = rows.find(row => row.seq !== header.perspective)?.seq ?? null;
    const name = otherSeq !== null ? (options.resolveSenderName?.(otherSeq) ?? null) : null;
    if (name !== null && name.trim() !== '') return name.trim();
  }
  return chatCode;
}

/**
 * 解析一段 AI 楼层正文里的全部 `<phone_message>` 块并派生 20 位编号。
 * 纯函数式：不写状态（registerNew 回调除外），便于单测与手动补发。
 */
export function derivePhoneMessageBlocks(text: string, options: DerivePhoneBlocksOptions): DerivePhoneBlocksResult {
  const result: DerivePhoneBlocksResult = { blocks: [], messages: [], rewritten: 0 };
  const source = typeof text === 'string' ? text : '';
  if (!source.includes('<phone_message')) return result;

  const blocks = extractPhoneBlocks(source).filter(block => block.tag === 'phone_message');
  const usedIds = new Set<string>();

  let lastStamp = -Infinity;
  let lastHour: number | undefined;
  for (const block of blocks) {
    const parsed = parsePhoneMessageBlock(block.body);
    const derived: DerivedPhoneBlock = { block, parsed, messages: [], rewrittenRaw: null };

    if (parsed.header === null || parsed.headerError !== null) {
      options.onIssue?.({
        code: 'invalid-header',
        message: parsed.headerError ?? 'phone_message 块缺少有效头行',
        raw: block.body,
      });
      result.blocks.push(derived);
      continue;
    }

    const header = parsed.header;
    let chatCode = header.chatCode;
    let conversationName = '';
    let rewriteRaw: string | null = null;
    /** `私聊:新` 分配到的角色码：块内非 00 的行都归属这个新人物（AI 不知道新码，写的占位序号要重映射）。 */
    let newContactRoleCode: string | null = null;

    /** 头行写的是名字（`私聊:月月`）：按名字查/登记会话，正文不重写。 */
    const nameBased = !header.isNew && header.chatCode === '' && header.nameToken !== '';
    if (header.isNew) {
      const newName = header.kind === 'group' ? header.newGroupName : header.newName;
      if (newName === null || newName.trim() === '') {
        options.onIssue?.({
          code: 'new-chat-missing-name',
          message: '新聊天头行缺少名字/群名（例：私聊:新 … 名字:<网名>）',
          raw: header.raw,
        });
        result.blocks.push(derived);
        continue;
      }
      conversationName = newName.trim();
      const assigned = options.registerNew?.({
        kind: header.kind === 'group' ? 'group' : 'private',
        name: conversationName,
        memberSeqs: header.newMembers,
      });
      if (assigned === null || assigned === undefined) {
        options.onIssue?.({
          code: 'register-failed',
          message: `新聊天「${conversationName}」登记失败（编号分配不可用）`,
          raw: header.raw,
        });
        result.blocks.push(derived);
        continue;
      }
      chatCode = typeof assigned === 'string' ? assigned : assigned.chatCode;
      if (header.kind === 'private' && typeof assigned === 'object' && typeof assigned.roleCode === 'string' && assigned.roleCode !== '') {
        newContactRoleCode = assigned.roleCode;
      }
      // 头行「私聊:新」→「私聊:<实际编号>」；其余部分（名字/群名/成员/主视角/时间）原样保留。
      rewriteRaw = block.raw.replace(HEADER_NEW_WORD_RE, (_m, lead: string, word: string, colon: string) => `${lead}${word}${colon}${chatCode}`);
      if (rewriteRaw !== block.raw) result.rewritten += 1;
      else rewriteRaw = null;
    } else if (nameBased) {
      const chatName = header.nameToken.trim();
      const known = options.resolveChatCodeByName?.(header.kind === 'group' ? 'group' : 'private', chatName) ?? null;
      if (known !== null && known !== '') {
        chatCode = known;
        conversationName = options.resolveChatName?.(known, header.kind) ?? chatName;
      } else {
        // 名字没注册过：按新聊天登记（登记后不重写正文头行——名字保持名字，编号只进数据库）。
        const assigned = options.registerNew?.({
          kind: header.kind === 'group' ? 'group' : 'private',
          name: chatName,
          memberSeqs: [],
        });
        if (assigned === null || assigned === undefined) {
          options.onIssue?.({
            code: 'register-failed',
            message: `聊天「${chatName}」登记失败（编号分配不可用）`,
            raw: header.raw,
          });
          result.blocks.push(derived);
          continue;
        }
        chatCode = typeof assigned === 'string' ? assigned : assigned.chatCode;
        if (header.kind === 'private' && typeof assigned === 'object' && typeof assigned.roleCode === 'string' && assigned.roleCode !== '') {
          newContactRoleCode = assigned.roleCode;
        }
      }
      conversationName = conversationName !== '' ? conversationName : chatName;
    } else if (header.kind === 'peek') {
      const otherSeq = parsed.rows.find(row => row.seq !== header.perspective)?.seq ?? header.perspective;
      conversationName = peekConversationName(header.perspective, otherSeq, seq => options.resolveSenderName?.(seq) ?? null);
    } else {
      conversationName = resolveKnownConversationName(header, parsed.rows, chatCode, options);
    }

    // ---- 派生每条消息的 20 位编号（同块同分钟按行序顺延秒） ----
    for (let index = 0; index < parsed.rows.length; index += 1) {
      const row = parsed.rows[index]!;
      // 名字行（`月月:正文` / `20位编号 月月:正文`）：先按名字解析序号；解析不到时
      // 私聊默认对方（=头行名字），群聊用稳定哈希码（与 service.ts 的 internalSenderSeq 同规则）。
      let nameSeq: string | null = null;
      if (row.seq === '' && row.senderName !== null && row.senderName !== '') {
        const rawName = row.senderName.trim();
        if (rawName === '我' || rawName === '我的名字') {
          nameSeq = header.perspective === '00' ? '00' : (options.resolveSenderSeqByName?.(rawName) ?? '00');
        } else {
          nameSeq = options.resolveSenderSeqByName?.(rawName) ?? null;
          if (nameSeq === null) {
            // 名字不在联系人里：私聊 = 头行对方（新人物则用分配到的角色码）；
            // 群聊 / 偷看 = 名字哈希到 10–FF（同一名字长期同码）。
            if (nameBased && header.kind === 'private' && newContactRoleCode !== null && rawName === header.nameToken.trim()) {
              nameSeq = newContactRoleCode;
            } else if (!nameBased && header.kind === 'private' && rawName === conversationName) {
              nameSeq = options.resolveSenderSeqByName?.(conversationName) ?? null;
            }
            if (nameSeq === null) {
              let hash = 0x811c9dc5;
              for (const char of rawName) {
                hash ^= char.codePointAt(0) ?? 0;
                hash = Math.imul(hash, 0x01000193) >>> 0;
              }
              nameSeq = (0x10 + (hash % 0xf0)).toString(16).toUpperCase().padStart(2, '0');
            }
          }
        }
      }
      // 新私聊：AI 不知道新人物会分到哪个角色码 → 块内非 00 的行统一重映射到分配到的角色码，
      // 正文里写的序号也同步改写（写回后自洽，后续扫描序号一致）。
      let effectiveSeq = row.seq !== '' ? row.seq : (nameSeq ?? '00');
      // 只有「序号行」才需要正文重映射（名字行保持名字，插件内部对号即可）。
      const seqRowNeedingRemap = row.seq !== '' && newContactRoleCode !== null && row.seq !== '00' && row.seq !== newContactRoleCode;
      if (newContactRoleCode !== null && row.seq !== '00' && row.seq !== newContactRoleCode) {
        effectiveSeq = newContactRoleCode;
        if (rewriteRaw !== null && seqRowNeedingRemap) {
          rewriteRaw = rewriteRaw
            .split('\n')
            .map(line => {
              if (line.trim() !== row.raw) return line;
              return line.replace(
                new RegExp(`^(\\s*)${row.seq}(\\s*[:：])`),
                (_m, lead: string, colon: string) => `${lead}${effectiveSeq}${colon}`,
              );
            })
            .join('\n');
        }
      }
      let dateTime = '';
      let displayTime = '';
      let id = '';
      let messageChatCode = chatCode;

      if (row.fixedId !== null) {
        // V0.2 §2.5：正文行首已有 20 位编号 → 编号固定，以正文为准、不再重算。
        // （如用户预发送消息被 AI 转写复述时沿用原编号；时间 / 聊天编号也从该编号解出。）
        const decoded = decodeMessageId20(row.fixedId);
        if (decoded !== null) {
          id = decoded.id;
          dateTime = decoded.dateTime;
          displayTime = decoded.time;
          messageChatCode = decoded.chatHex || chatCode;
        }
      }
      if (id === '') {
        // V1.12：行内自带 [YYYY-MM-DD HH:mm:ss] 的行直接用行内时间编码（精确到秒，
        // 与显示一致）；没有行内时间的行回退「头行时间 + 行序顺延秒」+ 故事时钟。
        let stampMs: number | null = null;
        if (row.datetime !== null) {
          const parsed = Date.parse(row.datetime.replace(' ', 'T'));
          if (Number.isFinite(parsed)) stampMs = parsed;
        }
        if (stampMs === null) {
          let parts;
          try {
            parts = blockTimeWithSequence(header.time, index, options.date);
          } catch (error) {
            options.onIssue?.({
              code: 'invalid-time',
              message: error instanceof Error ? error.message : String(error),
              raw: row.raw,
            });
            continue;
          }
          const dateOnly = dateOnlyOf(parts);
          const clock = `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`;
          dateTime = `${dateOnly} ${clock}`;
          displayTime = parts.second === 0 ? `${pad2(parts.hour)}:${pad2(parts.minute)}` : clock;
          try {
            const clock = options.clock?.(block.start);
            if (clock && lastHour !== undefined && clock.getTime() < lastHour) lastStamp = -Infinity;
            lastHour = clock?.getTime();
            stampMs = Math.max(clock?.getTime() ?? Date.parse(dateTime.replace(' ', 'T')), lastStamp + 1000);
          } catch (error) {
            options.onIssue?.({
              code: 'invalid-time',
              message: error instanceof Error ? error.message : String(error),
              raw: row.raw,
            });
            continue;
          }
        } else {
          // 行内时间也保持同楼层单调递增（同一秒撞号顺延 1 秒）。
          const clock = options.clock?.(block.start);
          if (clock && lastHour !== undefined && clock.getTime() < lastHour) lastStamp = -Infinity;
          lastHour = clock?.getTime();
        }
        try {
          const stamp = new Date(Math.max(stampMs, lastStamp + 1000));
          id = encodePhoneId(stamp, options.floor, parseInt(effectiveSeq,16));
          const decoded = decodeMessageId20(id)!;
          dateTime = decoded.dateTime;
          displayTime = decoded.time;
        } catch (error) {
          options.onIssue?.({
            code: 'id-encode-failed',
            message: error instanceof Error ? error.message : String(error),
            raw: row.raw,
          });
          continue;
        }
      }
      if (usedIds.has(id)) {
        options.onIssue?.({
          code: 'duplicate-id',
          message: `同一楼层的 20 位编号重复（${id}）；该行跳过`,
          raw: row.raw,
        });
        continue;
      }
      lastStamp = Date.parse(dateTime.replace(' ', 'T'));
      usedIds.add(id);

      derived.messages.push({
        id,
        chatCode: messageChatCode,
        kind: header.kind,
        conversationName,
        seq: effectiveSeq,
        senderName: row.senderName ?? (effectiveSeq === '00' ? null : (options.resolveSenderName?.(effectiveSeq) ?? contactNameBySeq(null, effectiveSeq))),
        text: row.text,
        dateTime,
        time: displayTime,
        rowLine: row.line,
        headerTime: header.time,
        perspective: header.perspective,
        fixedId: row.fixedId,
      });
    }

    if (rewriteRaw !== null) derived.rewrittenRaw = rewriteRaw;
    result.blocks.push(derived);
    result.messages.push(...derived.messages);
  }

  return result;
}

/** decode 可用性占位（供调用方/测试引用，保持与 message-id.ts 的容错约定一致）。 */
export function isValidMessage20(id: string): boolean {
  return decodeMessageId20(id) !== null;
}

export type { PhoneTagBlock, ParsedPhoneMessageHeader };
