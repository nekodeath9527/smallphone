/**
 * 小手机 2 · 群聊视图模型（纯函数，无 Vue / DOM / 酒馆 API 依赖）
 *
 * 旧版 V6.19 群聊有两处关键语义，新版必须对齐：
 *
 * 1. **重要成员（mainMembers）**：群配置里的 `mainMembers` 是「重要人物」名单。
 *    旧版头部显示「N 位重要成员」，并按「我在不在 mainMembers 里」决定能不能发言：
 *    不在群里时输入框禁用、`+` 隐藏、placeholder 变成
 *    「你不在该群聊中，只能刷新查看」，强行发送会提示「你不在该群聊中，无法发言」。
 * 2. **群成员排版**：群聊每条消息都要显示发言人网名；我方显示「我」（或用户昵称）。
 *    旧版对「同一个人连发多条」还会归并成一条标题（`speaker67` + `groupAppends`），
 *    避免每行都重复网名。
 *
 * 这里只做纯数据推导；UI 与存储分别由 ChatDetail.vue / service.ts 负责。
 */
import type { ConversationKind } from '../../../shared/types';

/** 群配置里能读到的成员字段形状（数组或自由文本都接受，与 card-state 的 mapMembers 一致）。 */
type MembersValue = string | readonly string[] | null | undefined;

/** 群聊的可发言状态与成员统计。 */
export interface GroupSpeakingState {
  /** 群是否登记在角色卡里（未登记时按「能发言」处理，避免把 AI 新写的群锁死）。 */
  registered: boolean;
  /** 重要成员人数（旧版头部「N 位重要成员」）。 */
  mainMemberCount: number;
  /** 其他成员（自由文本时按非空算 1 组，不强行拆词）。 */
  otherMemberLabel: string;
  /** 我在不在重要成员里。 */
  isMainMember: boolean;
  /** 能否发言：未登记 → true；已登记 → 我在 mainMembers 里。 */
  canSpeak: boolean;
  /** 输入框 placeholder（与旧版文案一致）。 */
  inputPlaceholder: string;
  /** 头部状态文案。 */
  statusLabel: string;
  /** 不能发言时的提示（旧版 toast 文案）。 */
  blockedHint: string;
}

/** 把 `string | string[]` 形式的成员字段规范成数组（自由文本整体算一项）。 */
export function normalizeMembers(value: MembersValue): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === 'string')
      .map(item => item.trim())
      .filter(item => item !== '');
  }
  if (typeof value === 'string') {
    const text = value.trim();
    return text === '' ? [] : [text];
  }
  return [];
}

/** 用户在这个群里的各种显示名（姓名 / 昵称 / 酒馆 name1）。 */
export interface GroupUserNames {
  name?: string;
  nickname?: string;
  tavernName?: string;
}

function userNameCandidates(user: GroupUserNames): string[] {
  const list = [user.nickname, user.name, user.tavernName, '我']
    .filter((item): item is string => typeof item === 'string')
    .map(item => item.trim())
    .filter(item => item !== '');
  return [...new Set(list)];
}

export interface GroupSpeakingInput {
  /** 群是否登记在 profile.groups（未登记 = AI 写的新群）。 */
  registered: boolean;
  /** 重要成员（旧卡 mainMembers）。 */
  mainMembers?: MembersValue;
  /** 其他成员（旧卡 otherMembers，常是「3班的其他学生和老师」这种自由文本）。 */
  otherMembers?: MembersValue;
  /** 当前用户的各种名字。 */
  user?: GroupUserNames;
}

/**
 * 计算群聊的可发言状态。
 *
 * 与旧版一致的判定：用户是否在 `mainMembers` 里（用姓名/昵称/`我` 任一匹配）。
 * 与旧版**有意不同**的一处：旧版群配置缺失时会把输入框也锁死（`mainMembers` 空数组 →
 * 永远不在群里），新版对「未登记群」和「没有 mainMembers 的群」按可发言处理——
 * 否则 AI 新写的群 / 没填重要成员的群会变成只能看不能回，比旧版更难用。
 */
export function buildGroupSpeakingState(input: GroupSpeakingInput): GroupSpeakingState {
  const mainMembers = normalizeMembers(input.mainMembers);
  const otherMembers = normalizeMembers(input.otherMembers);
  const candidates = userNameCandidates(input.user ?? {});
  const isMainMember = mainMembers.some(member => candidates.includes(member));

  // 没有登记、或者没有填重要成员：视为可以发言（见上方注释）。
  const canSpeak = !input.registered || mainMembers.length === 0 || isMainMember;

  const otherCount = otherMembers.length;
  const otherMemberLabel = otherCount === 0
    ? ''
    : otherMembers.length === 1 && !/[,，、]/.test(otherMembers[0]!)
      ? `其他成员：${otherMembers[0]}`
      : `其他成员 ${otherCount} 组`;

  const statusLabel = mainMembers.length > 0
    ? `${mainMembers.length} 位重要成员`
    : input.registered
      ? '群聊'
      : '群聊 · 未登记';

  return {
    registered: input.registered,
    mainMemberCount: mainMembers.length,
    otherMemberLabel,
    isMainMember,
    canSpeak,
    inputPlaceholder: canSpeak ? '发送消息…' : '你不在该群聊中，只能查看',
    statusLabel,
    blockedHint: '你不在该群聊中，无法发言',
  };
}

/** 群聊里一条待展示的消息（只保留排版需要的字段）。 */
export interface GroupMessageLike {
  /** 发言人网名。 */
  sender: string;
  /** 是否是我发的。 */
  mine: boolean;
  /** 消息编号（做稳定 key）。 */
  id?: string;
}

/** 群聊排版的一行：同一发言人连发时只保留第一行的名字。 */
export interface GroupMessageRow<T extends GroupMessageLike> {
  message: T;
  /** 这一行是否需要显示发言人名字。 */
  showSender: boolean;
  /** 发言人展示名（我方用「我」/昵称）。 */
  displaySender: string;
}

/**
 * 群聊排版：同一个人连发多条时，只在第一条上显示名字（旧版 `speaker67` +
 * `groupAppends` 的可见效果：同一个人同方向连续消息共用一条标题）。
 *
 * 与旧版有一处细微差别：旧版把「追加块」合并成同一条气泡；新版保留每条独立气泡
 * （消息编号、时间、引用都能单独点），只做「名字只显示一次」。这样既对齐视觉，
 * 又不会因为合并而丢失单条消息的可操作性。
 */
export function layoutGroupMessages<T extends GroupMessageLike>(
  messages: readonly T[],
  options: { mineLabel?: string } = {},
): GroupMessageRow<T>[] {
  const mineLabel = typeof options.mineLabel === 'string' && options.mineLabel.trim() !== ''
    ? options.mineLabel.trim()
    : '我';
  const rows: GroupMessageRow<T>[] = [];
  let previousSender = '';
  for (const message of messages) {
    const sender = typeof message.sender === 'string' ? message.sender.trim() : '';
    const displaySender = message.mine ? mineLabel : (sender === '' ? '群成员' : sender);
    // 「我」和同名角色要分开判：否则我自己的连发会被当成对方连发。
    const key = `${message.mine ? 'me' : 'other'}\u0001${displaySender}`;
    rows.push({ message, showSender: key !== previousSender, displaySender });
    previousSender = key;
  }
  return rows;
}

/** 群成员编辑页的一行候选（旧版「重要人物」多选：用户固定首位 + 全部联系人）。 */
export interface GroupMemberCandidate {
  name: string;
  /** 是否已在重要成员里。 */
  selected: boolean;
  /** 是否是「我」（旧版固定首位且不可取消）。 */
  isSelf: boolean;
}

/**
 * 生成「重要人物」候选列表：我固定第一位且始终选中（旧版 `mainMembers.unshift(用户名)`），
 * 其余按联系人顺序排列，已选中的标 `selected`。
 */
export function buildGroupMemberCandidates(input: {
  mainMembers?: MembersValue;
  contactNames: readonly string[];
  user?: GroupUserNames;
}): GroupMemberCandidate[] {
  const selected = new Set(normalizeMembers(input.mainMembers));
  const candidates = userNameCandidates(input.user ?? {});
  // 用第一个候选名（优先昵称）作为「我」的展示名。
  const selfName = candidates[0] ?? '我';

  const rows: GroupMemberCandidate[] = [{ name: selfName, selected: true, isSelf: true }];
  const seen = new Set<string>([selfName]);
  for (const raw of input.contactNames) {
    const name = typeof raw === 'string' ? raw.trim() : '';
    if (name === '' || seen.has(name)) continue;
    seen.add(name);
    rows.push({ name, selected: selected.has(name), isSelf: false });
  }
  return rows;
}

/**
 * 切换重要成员：返回新的名单。
 * 「我」永远保留在首位（旧版语义），其余按传入顺序增删。
 */
export function toggleGroupMember(
  current: MembersValue,
  name: string,
  user?: GroupUserNames,
): string[] {
  const selfName = userNameCandidates(user ?? {})[0] ?? '我';
  const target = typeof name === 'string' ? name.trim() : '';
  if (target === '' || target === selfName) return [selfName, ...normalizeMembers(current).filter(item => item !== selfName)];

  const list = normalizeMembers(current).filter(item => item !== selfName);
  const index = list.indexOf(target);
  if (index >= 0) list.splice(index, 1);
  else list.push(target);
  return [selfName, ...list];
}

/** 群聊会话的展示用成员摘要（旧版「N 位重要成员」+「其他成员」）。 */
export function groupMembersSummary(input: GroupSpeakingInput): string {
  const state = buildGroupSpeakingState(input);
  const parts = [state.statusLabel];
  if (state.otherMemberLabel !== '') parts.push(state.otherMemberLabel);
  return parts.join(' · ');
}

/** 是不是群聊（供调用方做类型收窄，避免各处重复写 `kind === 'group'`）。 */
export function isGroupConversation(kind: ConversationKind | null | undefined): boolean {
  return kind === 'group';
}
