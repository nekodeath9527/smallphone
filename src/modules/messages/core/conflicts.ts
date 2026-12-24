/**
 * 小手机 2 · 消息冲突检测与排序（纯逻辑，无 Vue / DOM / 酒馆 API 依赖）
 *
 * 旧版 V6.19「消息管理」的两个关键能力：
 * 1. **冲突检测**：同一个人、同一楼层、同一秒的多条消息共享同一个 18 位编号，
 *    在总账里会互相覆盖；旧版把它们列出来提示用户处理。
 * 2. **冲突排序**：按用户给定顺序重排，把第二条起的时间顺延 1 秒（必要时继续 +1 秒）
 *    直到不再冲突，并重算编号，保证每条都有独立编号。
 *
 * 新版编号规则相同（4 位楼层 + YYMMDDHHMMSS + 2 位角色码），所以这两个能力
 * 可以原样对齐；这里只做纯数据变换，写状态/写酒馆由 service 层负责。
 */
import { decodeMessageId, encodeMessageId } from './message-id';

/** 一条参与冲突检测的最小信息（只依赖编号与时间，不依赖存储结构）。 */
export interface ConflictCandidate {
  /** 18 位消息编号（唯一键）。 */
  id: string;
  /** 会话名（私聊=对方网名；群聊=群名）。 */
  conversationName: string;
  /** 发言人网名。 */
  sender: string;
  /** 'private' | 'group'。 */
  kind?: string;
  /** 'YYYY-MM-DD HH:mm:ss'。 */
  dateTime?: string;
  /** 排序用序号：越大越新（同编号冲突时按它决定原始先后）。 */
  order?: number;
}

/** 一组冲突：同会话 + 同楼层 + 同秒。 */
export interface ConflictGroup {
  /** 分组键（会话\n楼层\n时间），用于 UI 稳定标识。 */
  key: string;
  /** 会话名。 */
  conversationName: string;
  /** 楼层（编号前 4 位十六进制解出）。 */
  floor: number;
  /** 冲突的时间（'HH:mm:ss'）。 */
  time: string;
  /** 组内消息编号（按 order 升序，即原始先后）。 */
  ids: string[];
  /** 冲突条数（>= 2）。 */
  count: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** 把编号解成可用于比较的「楼层 + 年月日时分秒」。 */
export function conflictKeyOf(candidate: ConflictCandidate): string | null {
  const decoded = decodeMessageId(candidate.id);
  if (decoded === null) return null;
  return [
    candidate.conversationName,
    decoded.floor,
    `${pad2(decoded.month)}${pad2(decoded.day)}${pad2(decoded.hour)}${pad2(decoded.minute)}${pad2(decoded.second)}`,
  ].join('\u0001');
}

/** 编号里的时间（'HH:mm:ss'）；无效编号返回 ''。 */
export function timeOfId(id: string): string {
  const decoded = decodeMessageId(id);
  if (decoded === null) return '';
  return `${pad2(decoded.hour)}:${pad2(decoded.minute)}:${pad2(decoded.second)}`;
}

/**
 * 找出所有冲突组。
 * 同会话 + 同楼层 + 同秒的消息共享同一个编号，因此「编号相同」即可判定冲突；
 * 这里额外按会话分组，避免不同会话的巧合撞号被误报（编号里含角色码，一般不会撞，但保守处理）。
 */
export function findConflicts(candidates: readonly ConflictCandidate[]): ConflictGroup[] {
  const groups = new Map<string, ConflictCandidate[]>();
  for (const candidate of candidates) {
    if (typeof candidate?.id !== 'string' || candidate.id === '') continue;
    const key = conflictKeyOf(candidate);
    if (key === null) continue;
    const list = groups.get(key);
    if (list === undefined) groups.set(key, [candidate]);
    else list.push(candidate);
  }

  const conflicts: ConflictGroup[] = [];
  for (const [key, list] of groups) {
    if (list.length < 2) continue;
    const sorted = [...list].sort((left, right) => (left.order ?? 0) - (right.order ?? 0));
    const decoded = decodeMessageId(sorted[0]!.id);
    if (decoded === null) continue;
    conflicts.push({
      key,
      conversationName: sorted[0]!.conversationName,
      floor: decoded.floor,
      time: `${pad2(decoded.hour)}:${pad2(decoded.minute)}:${pad2(decoded.second)}`,
      ids: sorted.map(item => item.id),
      count: sorted.length,
    });
  }

  // 按会话名、楼层、时间排序，保证 UI 顺序稳定。
  conflicts.sort((left, right) => {
    const byName = left.conversationName.localeCompare(right.conversationName, 'zh-CN');
    if (byName !== 0) return byName;
    if (left.floor !== right.floor) return left.floor - right.floor;
    return left.time.localeCompare(right.time);
  });
  return conflicts;
}

/** 冲突统计（给 UI 顶部提示用）。 */
export interface ConflictSummary {
  /** 冲突组数。 */
  groups: number;
  /** 涉及的消息条数。 */
  messages: number;
}

export function summarizeConflicts(conflicts: readonly ConflictGroup[]): ConflictSummary {
  let messages = 0;
  for (const group of conflicts) messages += group.ids.length;
  return { groups: conflicts.length, messages };
}

/** 排序后单条消息的新位置。 */
export interface ReorderedMessage {
  /** 原编号。 */
  id: string;
  /** 新编号（顺延后）。 */
  newId: string;
  /** 新的 'YYYY-MM-DD HH:mm:ss'。 */
  dateTime: string;
  /** 新的 'HH:mm' / 'HH:mm:ss'。 */
  time: string;
}

export interface ResolveConflictResult {
  ok: boolean;
  /** 失败原因（UI 直接展示）。 */
  error?: string;
  /** 被改变的消息（第一条保持不动，因此可能为空数组）。 */
  changed: ReorderedMessage[];
}

/** 编号里的年月日时分秒 -> 'YYYY-MM-DD HH:mm:ss'；无效返回 ''。 */
export function dateTimeOfId(id: string): string {
  const decoded = decodeMessageId(id);
  if (decoded === null) return '';
  return `${decoded.year}-${pad2(decoded.month)}-${pad2(decoded.day)} ${pad2(decoded.hour)}:${pad2(decoded.minute)}:${pad2(decoded.second)}`;
}

/**
 * 把一组冲突消息按 `orderedIds` 的顺序重排：第一条不动，之后每条在「前一条 + 1 秒」的基础上
 * 继续 +1 秒，直到该（会话, 楼层, 秒）不再被占用。返回每条的新编号与新时间。
 *
 * @param group 冲突组（来自 findConflicts）
 * @param orderedIds 用户指定的顺序；未列出的消息按原顺序追加在末尾
 * @param occupiedIds 已经占用的编号集合（通常是总账里除本组外的全部编号），用于避让
 */
export function planConflictResolution(
  group: ConflictGroup,
  orderedIds: readonly string[],
  occupiedIds: ReadonlySet<string> = new Set<string>(),
): ResolveConflictResult {
  const requested = orderedIds.filter(id => group.ids.includes(id));
  const ordered = [...requested, ...group.ids.filter(id => !requested.includes(id))];
  if (ordered.length < 2) {
    return { ok: false, error: '冲突组不足两条消息，无需排序。', changed: [] };
  }

  const first = decodeMessageId(ordered[0]!);
  if (first === null) return { ok: false, error: '冲突组的消息编号无效。', changed: [] };

  const changed: ReorderedMessage[] = [];
  let previous = { year: first.year, month: first.month, day: first.day, hour: first.hour, minute: first.minute, second: first.second };

  for (let index = 1; index < ordered.length; index += 1) {
    const id = ordered[index]!;
    const decoded = decodeMessageId(id);
    if (decoded === null) continue;

    // 从「前一条 + 1 秒」开始，逐秒避让已占用编号。
    let stamp = new Date(
      previous.year,
      previous.month - 1,
      previous.day,
      previous.hour,
      previous.minute,
      previous.second,
      0,
    ).getTime() + 1000;

    let newId = '';
    let guard = 0;
    for (;;) {
      const next = new Date(stamp);
      if (!Number.isFinite(next.getTime())) break;
      const candidateId = encodeMessageId(
        `${next.getFullYear()}-${pad2(next.getMonth() + 1)}-${pad2(next.getDate())} ${pad2(next.getHours())}:${pad2(next.getMinutes())}:${pad2(next.getSeconds())}`,
        group.floor,
        decoded.roleCode,
      );
      const takeable = !occupiedIds.has(candidateId) && candidateId !== id && !changed.some(item => item.newId === candidateId);
      if (takeable) {
        newId = candidateId;
        const dateTime = `${next.getFullYear()}-${pad2(next.getMonth() + 1)}-${pad2(next.getDate())} ${pad2(next.getHours())}:${pad2(next.getMinutes())}:${pad2(next.getSeconds())}`;
        const time = next.getSeconds() === 0
          ? `${pad2(next.getHours())}:${pad2(next.getMinutes())}`
          : `${pad2(next.getHours())}:${pad2(next.getMinutes())}:${pad2(next.getSeconds())}`;
        changed.push({ id, newId, dateTime, time });
        previous = {
          year: next.getFullYear(),
          month: next.getMonth() + 1,
          day: next.getDate(),
          hour: next.getHours(),
          minute: next.getMinutes(),
          second: next.getSeconds(),
        };
        break;
      }
      stamp += 1000;
      guard += 1;
      if (guard > 24 * 3600) {
        return { ok: false, error: '顺延时间超出一天仍未找到可用编号，已放弃排序。', changed: [] };
      }
    }
  }

  return { ok: true, changed };
}
