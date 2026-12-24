/**
 * 小手机 2 · 预发送时间推算（纯逻辑，无 Vue / DOM / 酒馆 API 依赖）
 *
 * 旧版 V6.19（`abDraft.nextSlot()`）的规则，新版必须对齐：
 * - 以「目标接收人 + 私聊/群聊」为范围，看输入栏里已经排队的括号编码；
 * - 取其中最大的时间作为基准；
 * - 新消息时间 = max(请求时间, 基准 + 1 秒)；
 * - 因此同一分钟连发会依次变成 `22:16:00` / `22:16:01` / `22:16:02`，
 *   `22:16:59` 之后再发变成 `22:17:00`（跨分），`23:59:59` 之后变成次日 `00:00:00`（跨日）。
 *
 * 新版还有一个额外约束：编号（18 位）是唯一键，所以推算出的时间还必须保证生成的编号
 * 在「总账 + 本地气泡 + 已排队编码」里都没被占用；这里只负责算时间候选，
 * 编号层面的避让由 service 层 `createOutgoingMessageId` 继续处理。
 */

/** 时间槽：日期 + 时分秒（本地时区）。 */
export interface MessageSlot {
  /** 毫秒时间戳（本地时区解释）。 */
  ms: number;
  /** 'YYYY-MM-DD HH:mm:ss'。 */
  dateTime: string;
  /** 'HH:mm:ss'。 */
  time: string;
  /** 'HH:mm'（秒为 0 时用它，与编号显示规则一致）。 */
  shortTime: string;
  /** 'YYYY年M月D日'（旧版日期写法）。 */
  dateText: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 把毫秒时间戳规范成时间槽。 */
export function slotOf(ms: number): MessageSlot {
  const date = new Date(ms);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  return {
    ms,
    dateTime: `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
    time: `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
    shortTime: second === 0 ? `${pad2(hour)}:${pad2(minute)}` : `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
    dateText: `${year}年${month}月${day}日`,
  };
}

/** 一条已排队消息的时间信息（从 18 位编号或已解析记录里取）。 */
export interface QueuedSlot {
  /** 会话名（私聊=对方网名，群聊=群名）。 */
  conversationName: string;
  /** 'private' | 'group'。 */
  kind: string;
  /** 毫秒时间戳。 */
  ms: number;
}

/**
 * 计算下一条消息应该用的时间。
 *
 * @param requested 用户点「发送」时的本机时间（默认现在）。
 * @param queued 输入栏里已经排队的消息（只取同会话同类型的）。
 * @param conversationName 目标会话名。
 * @param kind 'private' | 'group'。
 */
export function nextMessageSlot(
  requested: number,
  queued: readonly QueuedSlot[],
  conversationName: string,
  kind: string,
): MessageSlot {
  const base = Number.isFinite(requested) ? requested : Date.now();
  let latest = Number.NEGATIVE_INFINITY;
  for (const item of queued) {
    if (item === null || typeof item !== 'object') continue;
    if (item.conversationName !== conversationName) continue;
    if (item.kind !== kind) continue;
    if (!Number.isFinite(item.ms)) continue;
    if (item.ms > latest) latest = item.ms;
  }
  // 同一秒内连发：基准 + 1 秒；基准为未来时间时用基准。
  const next = Number.isFinite(latest) ? Math.max(base, latest + 1000) : base;
  return slotOf(next);
}

/** 连续 n 条预发送的时间槽（用于一次性展开多条时的顺延）。 */
export function nextMessageSlots(
  requested: number,
  queued: readonly QueuedSlot[],
  conversationName: string,
  kind: string,
  count: number,
): MessageSlot[] {
  const total = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  const slots: MessageSlot[] = [];
  const working = [...queued];
  let cursor = requested;
  for (let index = 0; index < total; index += 1) {
    const slot = nextMessageSlot(cursor, working, conversationName, kind);
    slots.push(slot);
    working.push({ conversationName, kind, ms: slot.ms });
    cursor = slot.ms;
  }
  return slots;
}
