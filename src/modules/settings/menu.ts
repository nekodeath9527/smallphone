/**
 * 设置页「菜单 → 子页」的目录模型（纯数据，不依赖 Vue / DOM）。
 *
 * 对齐依据：旧版 V6.19 `MainMenu` 的 15 个 `module-card`（用户数据 / 角色数据 /
 * 头像背景库 / 音乐库 / 表情包库 / 角色图片库 / 地图数据 / API 配置 / 绘图配置 /
 * 预设配置 / 世界书管理 / 插入世界书提示词 / 自动回复 / 聊天气泡 / 其他设置），
 * 外加新版自己的「模块开关」。
 *
 * `kind` 表示新版实际能做到什么：
 * - editable：本机可编辑并写角色卡 `phoneStore.state`（或沿用旧 localStorage 键）；
 * - readonly：只读展示角色卡 / 本机模块里的真实数据；
 * - info：新版不调外部 API 的诚实说明页（展示当前实际生效的数据来源，没有假保存按钮）；
 * - entry：只做入口说明，真正的功能在别的模块（提示词）。
 */

export type SettingsPageId =
  | 'user'
  | 'characters'
  | 'avatars'
  | 'music'
  | 'stickers'
  | 'character-images'
  | 'map'
  | 'api'
  | 'imagegen'
  | 'preset'
  | 'worldbook'
  | 'worldbook-sync'
  | 'prompts-insert'
  | 'auto-reply'
  | 'chat-css'
  | 'regex'
  | 'other'
  | 'modules';

export type SettingsPageKind = 'editable' | 'readonly' | 'info' | 'entry' | 'builtin';
export type SettingsMenuGroup = 'data' | 'prompt' | 'display' | 'app';

export interface SettingsPageMeta {
  id: SettingsPageId;
  /** 子页标题（旧版同款文案）。 */
  title: string;
  /** 菜单行图标（emoji，避免依赖 FontAwesome）。 */
  icon: string;
  /** 菜单行图标底色 tone（复用 styles.css 里的 settings-row-icon--*）。 */
  tone: 'pink' | 'orange' | 'yellow' | 'green' | 'cyan' | 'purple' | 'blue';
  kind: SettingsPageKind;
  group: SettingsMenuGroup;
  /** 菜单行右侧的「本页能做什么」标记。 */
  badge: string;
}

export const SETTINGS_MENU_GROUPS: ReadonlyArray<{ id: SettingsMenuGroup; title: string }> = [
  { id: 'data', title: '手机数据（角色卡，可编辑）' },
  { id: 'prompt', title: '提示词与生成' },
  { id: 'display', title: '外观与显示' },
  { id: 'app', title: '应用开关' },
];

/** 旧版 15 项按原顺序排列，最后补新版「模块开关」。 */
export const SETTINGS_PAGES: readonly SettingsPageMeta[] = [
  { id: 'user', title: '用户数据', icon: '👤', tone: 'pink', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'characters', title: '角色数据', icon: '👥', tone: 'orange', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'avatars', title: '头像背景库', icon: '🖼️', tone: 'yellow', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'music', title: '音乐库', icon: '🎵', tone: 'green', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'stickers', title: '表情包库', icon: '😊', tone: 'cyan', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'character-images', title: '角色图片库', icon: '🖼️', tone: 'purple', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'map', title: '地图数据', icon: '🗺️', tone: 'blue', kind: 'editable', group: 'data', badge: '可编辑' },
  { id: 'api', title: 'API 配置', icon: '🔌', tone: 'pink', kind: 'editable', group: 'prompt', badge: '可编辑' },
  { id: 'imagegen', title: '绘图配置', icon: '🎨', tone: 'orange', kind: 'editable', group: 'prompt', badge: '可编辑' },
  { id: 'preset', title: '预设配置', icon: '🎚️', tone: 'yellow', kind: 'editable', group: 'prompt', badge: '可编辑' },
  { id: 'worldbook', title: '世界书管理', icon: '📚', tone: 'green', kind: 'editable', group: 'prompt', badge: '可编辑' },
  { id: 'worldbook-sync', title: '上下文注入', icon: '💉', tone: 'blue', kind: 'editable', group: 'prompt', badge: 'V1.9' },
  { id: 'prompts-insert', title: '插入世界书提示词', icon: '📜', tone: 'cyan', kind: 'editable', group: 'prompt', badge: '可编辑' },
  { id: 'auto-reply', title: '自动回复', icon: '🤖', tone: 'purple', kind: 'editable', group: 'prompt', badge: '可编辑' },
  { id: 'chat-css', title: '聊天气泡', icon: '💬', tone: 'blue', kind: 'editable', group: 'display', badge: '可编辑' },
  { id: 'regex', title: '正则管理', icon: '🧩', tone: 'cyan', kind: 'editable', group: 'display', badge: '可编辑' },
  { id: 'other', title: '其他设置', icon: '⚙️', tone: 'pink', kind: 'editable', group: 'display', badge: '可编辑' },
  { id: 'modules', title: '模块开关', icon: '📱', tone: 'orange', kind: 'builtin', group: 'app', badge: '可编辑' },
];

export function findSettingsPage(id: string): SettingsPageMeta | null {
  return SETTINGS_PAGES.find(page => page.id === id) ?? null;
}

/** 按分组切分菜单（保持 SETTINGS_PAGES 的原顺序）。 */
export function groupSettingsPages(): Array<{ id: SettingsMenuGroup; title: string; pages: SettingsPageMeta[] }> {
  return SETTINGS_MENU_GROUPS.map(group => ({
    id: group.id,
    title: group.title,
    pages: SETTINGS_PAGES.filter(page => page.group === group.id),
  }));
}

/** 旧版 15 项（不含新版「模块开关」）。 */
export const LEGACY_PAGE_IDS: readonly SettingsPageId[] = SETTINGS_PAGES
  .filter(page => page.id !== 'modules')
  .map(page => page.id);
