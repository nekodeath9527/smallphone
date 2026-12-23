import type { ModuleId } from '../../shared/types';
import type { PhoneModule } from '../../modules/types';

/** 首页 / 设置页共用的模块元数据（id、标题、图标、顺序）。 */
export type PhoneModuleMeta = Pick<PhoneModule, 'id' | 'title' | 'icon' | 'order'>;

/**
 * 16 个模块的唯一元数据来源。
 * 注册表把它与各模块的默认导出（组件）合并；设置页只读这份列表，
 * 因此 settings 不需要反向 import registry，避免循环依赖。
 */
export const PHONE_MODULE_META: readonly PhoneModuleMeta[] = [
  { id: 'messages', title: '消息', icon: '💬', order: 10 },
  { id: 'forum', title: '论坛', icon: '🗣️', order: 20 },
  { id: 'dynamic', title: '动态', icon: '✨', order: 30 },
  { id: 'map', title: '地图', icon: '🗺️', order: 40 },
  { id: 'music', title: '音乐', icon: '🎵', order: 50 },
  { id: 'live', title: '直播', icon: '📺', order: 60 },
  { id: 'camera', title: '相机', icon: '📷', order: 70 },
  { id: 'calendar', title: '日历', icon: '📅', order: 80 },
  { id: 'diary', title: '日记', icon: '📔', order: 90 },
  { id: 'utility', title: '辅助功能', icon: '🎛️', order: 100 },
  { id: 'message-manager', title: '消息管理', icon: '🗂️', order: 110 },
  { id: 'prompts', title: '提示词', icon: '📜', order: 120 },
  { id: 'phone', title: '电话', icon: '📞', order: 130 },
  { id: 'email', title: '邮箱', icon: '✉️', order: 140 },
  { id: 'browser', title: '浏览器', icon: '🌐', order: 150 },
  { id: 'settings', title: '设置', icon: '⚙️', order: 160 },
];

/** 按固定顺序返回模块 id 列表。 */
export const PHONE_MODULE_IDS: readonly ModuleId[] = PHONE_MODULE_META.map(meta => meta.id);
