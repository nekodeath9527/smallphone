/**
 * 小手机 2 · 手机内置正则管理（1.6.0）
 *
 * 旧版「手机正则」按钮可以逐条开关 32 条内建规则（其中 16 条显示规则、16 条发送转换）。
 * 新版不把规则导入酒馆全局/角色正则，全部由插件内部完成；本文件提供与旧版同款的
 * 「小手机内置规则」清单与开关，在「设置 → 正则管理」里管理。
 *
 * 边界：
 * - 只影响小手机自己的正文显示规则（酒馆正则 → 小手机规则 → 卡片渲染）；
 * - 不写酒馆 extensionSettings.regex / 角色 regex_scripts；
 * - 关闭显示规则只恢复显示原文，不删除楼层原文，不影响消息入库；
 * - 仅本浏览器保存，所有角色共用（与旧版 abstract.phone.localRules.64 相同）；
 *   首次没有新键时兼容读取旧键里已关闭的规则 id。
 */
import type { ChatBodyBlock } from './chat-body-format';
import { normalizeChatBodyType } from './chat-body-format';

export type ChatBodyRuleGroup = 'app' | 'text';

export interface ChatBodyRuleDef {
  id: string;
  /** 旧版面板同款短名（去掉「AB手机…-」前缀）。 */
  label: string;
  group: ChatBodyRuleGroup;
  /** 补充说明（新版新增规则用）。 */
  note?: string;
}

/** 旧版 13 条应用卡片规则 id + 3 条正文规则 id（保持原 id，兼容旧开关）。 */
export const CHAT_BODY_RULE_IDS = {
  forum: 'b26ad087-b131-4659-9205-47cb6f630001',
  forumPost: 'b26ad087-b131-4659-9205-47cb6f630002',
  diary: 'b26ad087-b131-4659-9205-47cb6f630003',
  email: 'b26ad087-b131-4659-9205-47cb6f630004',
  browser: 'b26ad087-b131-4659-9205-47cb6f630005',
  map: 'b26ad087-b131-4659-9205-47cb6f630006',
  calendar: 'b26ad087-b131-4659-9205-47cb6f630007',
  call: 'b26ad087-b131-4659-9205-47cb6f630008',
  dynamicHome: 'b26ad087-b131-4659-9205-47cb6f630009',
  dynamic: 'b26ad087-b131-4659-9205-47cb6f630010',
  liveList: 'b26ad087-b131-4659-9205-47cb6f630011',
  live: 'b26ad087-b131-4659-9205-47cb6f630012',
  listenTogether: 'b26ad087-b131-4659-9205-47cb6f630013',
  chatHistory: 'c775c889-f7ab-4f67-8f12-8d4c103e95b1',
  plainChat: 'c775c889-f7ab-4f67-8f12-8d4c103e95b2',
  hideCommand: 'c775c889-f7ab-4f67-8f12-8d4c103e95b3',
  /** 以下为 V0.2 新协议 / 新模块新增的规则（旧版 32 条里没有）。 */
  music: 'smallphone-v02-rule-music',
  camera: 'smallphone-v02-rule-camera',
  utility: 'smallphone-v02-rule-utility',
  plotCharacters: 'smallphone-v02-rule-plot-characters',
  shortTags: 'smallphone-v02-rule-short-tags',
  otherModule: 'smallphone-v02-rule-other-module',
} as const;

export const CHAT_BODY_RULE_GROUPS: ReadonlyArray<{ id: ChatBodyRuleGroup; title: string; hint: string }> = [
  { id: 'app', title: '应用卡片', hint: '把手机模块块渲染成对应的应用卡片；关闭后保留原标签文本。' },
  { id: 'text', title: '正文与提示词', hint: '聊天记录 / 纯文本聊天 / 旧短标签 / 隐藏生成指令。' },
];

export const CHAT_BODY_RULES: readonly ChatBodyRuleDef[] = [
  { id: CHAT_BODY_RULE_IDS.forum, label: '论坛', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.forumPost, label: '帖子详情', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.diary, label: '日记', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.email, label: '邮箱', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.browser, label: '搜索', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.map, label: '地图', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.calendar, label: '日历', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.call, label: '通话', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.dynamicHome, label: '个人主页', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.dynamic, label: '动态', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.liveList, label: '直播广场', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.live, label: '直播间', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.listenTogether, label: '一起听', group: 'app' },
  { id: CHAT_BODY_RULE_IDS.music, label: '音乐', group: 'app', note: 'V0.2 新模块' },
  { id: CHAT_BODY_RULE_IDS.camera, label: '相机', group: 'app', note: 'V0.2 新模块' },
  { id: CHAT_BODY_RULE_IDS.utility, label: '辅助功能', group: 'app', note: 'V0.2 新模块' },
  { id: CHAT_BODY_RULE_IDS.plotCharacters, label: '人物生成', group: 'app', note: 'V0.2 新模块' },
  { id: CHAT_BODY_RULE_IDS.otherModule, label: '其他 phone_* 模块', group: 'app', note: '未归类的手机模块卡' },
  { id: CHAT_BODY_RULE_IDS.chatHistory, label: '聊天记录', group: 'text', note: '旧 chat_history + 新 phone_message' },
  { id: CHAT_BODY_RULE_IDS.plainChat, label: '正文短消息', group: 'text', note: '纯文本「私聊：/群聊：」块' },
  { id: CHAT_BODY_RULE_IDS.hideCommand, label: '隐藏生成指令', group: 'text', note: 'send_message 块不显示' },
  { id: CHAT_BODY_RULE_IDS.shortTags, label: '旧版短标签', group: 'text', note: 'msg / dyn / dcm / add / add_friend' },
];

const RULE_BY_ID = new Map(CHAT_BODY_RULES.map(rule => [rule.id, rule]));
export const CHAT_BODY_RULE_STORAGE_KEY = 'smallphone_chat_body_disabled_rules_v1';
export const LEGACY_CHAT_BODY_RULE_STORAGE_KEY = 'abstract.phone.localRules.64';
/** 旧版「发送和编辑时转换」16 条输入规则：V0.2 新消息协议不再使用，不在本面板里伪装成可开关。 */
export const RETIRED_LEGACY_INPUT_RULE_COUNT = 16;

/** localStorage 不可用时的进程内兜底（只在本页生命周期内有效）。 */
let memoryDisabled: string[] | null = null;

function parseDisabledList(raw: string | null): string[] | null {
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && RULE_BY_ID.has(id));
  } catch {
    return [];
  }
}

/** 当前被关闭的规则 id 集合（新键优先；没有新键时兼容旧版键）。 */
export function readDisabledChatBodyRuleIds(): Set<string> {
  try {
    if (typeof localStorage !== 'undefined') {
      const current = parseDisabledList(localStorage.getItem(CHAT_BODY_RULE_STORAGE_KEY));
      if (current !== null) return new Set(current);
      const legacy = parseDisabledList(localStorage.getItem(LEGACY_CHAT_BODY_RULE_STORAGE_KEY));
      if (legacy !== null) return new Set(legacy);
    }
  } catch {
    // localStorage 被禁用：走进程内兜底。
  }
  return new Set(memoryDisabled ?? []);
}

/**
 * 保存被关闭的规则 id 列表（只写插件自己的 localStorage 键）。
 * 返回 false = localStorage 写失败，但本次页面内仍按新设置生效（内存兜底）。
 */
export function writeDisabledChatBodyRuleIds(ids: Iterable<string>): boolean {
  const list: string[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (typeof id !== 'string' || !RULE_BY_ID.has(id) || seen.has(id)) continue;
    seen.add(id);
    list.push(id);
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CHAT_BODY_RULE_STORAGE_KEY, JSON.stringify(list));
      memoryDisabled = null;
      return true;
    }
  } catch {
    // 落下面内存兜底。
  }
  memoryDisabled = list;
  return false;
}

/** 恢复默认：全部规则开启（清空关闭列表）。 */
export function resetChatBodyRuleSettings(): boolean {
  return writeDisabledChatBodyRuleIds([]);
}

/** 当前聊天的正文块应该用哪一条内置规则。 */
export function chatBodyRuleIdForBlock(block: Pick<ChatBodyBlock, 'kind' | 'type'>): string {
  if (block.kind === 'phone_message' || block.kind === 'chat_history') return CHAT_BODY_RULE_IDS.chatHistory;
  if (block.kind === 'chat') return CHAT_BODY_RULE_IDS.plainChat;
  if (block.kind === 'hidden') return CHAT_BODY_RULE_IDS.hideCommand;
  if (block.kind === 'short') return CHAT_BODY_RULE_IDS.shortTags;
  if (block.kind === 'module') {
    switch (normalizeChatBodyType(block.type)) {
      case 'forum':
      case 'forumComment':
        return CHAT_BODY_RULE_IDS.forum;
      case 'forumPost':
        return CHAT_BODY_RULE_IDS.forumPost;
      case 'diary':
        return CHAT_BODY_RULE_IDS.diary;
      case 'email':
        return CHAT_BODY_RULE_IDS.email;
      case 'browser':
        return CHAT_BODY_RULE_IDS.browser;
      case 'map':
        return CHAT_BODY_RULE_IDS.map;
      case 'calendar':
        return CHAT_BODY_RULE_IDS.calendar;
      case 'call':
        return CHAT_BODY_RULE_IDS.call;
      case 'dynamicHome':
        return CHAT_BODY_RULE_IDS.dynamicHome;
      case 'dynamic':
      case 'dynamicReply':
        return CHAT_BODY_RULE_IDS.dynamic;
      case 'liveList':
        return CHAT_BODY_RULE_IDS.liveList;
      case 'live':
        return CHAT_BODY_RULE_IDS.live;
      case 'listenTogether':
        return CHAT_BODY_RULE_IDS.listenTogether;
      case 'music':
        return CHAT_BODY_RULE_IDS.music;
      case 'camera':
        return CHAT_BODY_RULE_IDS.camera;
      case 'utility':
        return CHAT_BODY_RULE_IDS.utility;
      case 'plotCharacters':
        return CHAT_BODY_RULE_IDS.plotCharacters;
      default:
        return CHAT_BODY_RULE_IDS.otherModule;
    }
  }
  return CHAT_BODY_RULE_IDS.otherModule;
}

/** 按开关过滤正文块（关闭的规则不渲染，原文保留在正文里）。 */
export function filterEnabledChatBodyBlocks(
  blocks: readonly ChatBodyBlock[],
  disabled: ReadonlySet<string> = readDisabledChatBodyRuleIds(),
): ChatBodyBlock[] {
  if (disabled.size === 0) return [...blocks];
  return blocks.filter(block => !disabled.has(chatBodyRuleIdForBlock(block)));
}

export function isChatBodyRuleEnabled(id: string, disabled: ReadonlySet<string> = readDisabledChatBodyRuleIds()): boolean {
  return !disabled.has(id);
}

/** 按分组返回规则（设置页用）。 */
export function groupedChatBodyRules(): Array<{ id: ChatBodyRuleGroup; title: string; hint: string; rules: ChatBodyRuleDef[] }> {
  return CHAT_BODY_RULE_GROUPS.map(group => ({
    ...group,
    rules: CHAT_BODY_RULES.filter(rule => rule.group === group.id),
  }));
}
