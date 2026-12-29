/**
 * 小手机 2 · 显示设置（旧版「设置 → 其他设置 → 显示设置 / 时间设置」的同一份偏好）。
 *
 * 旧版把这份数据存在 localStorage 的 `phone_display_settings` 里（不随角色卡走），
 * 这里沿用同一个键，旧用户已有的设置能直接读出来。
 *
 * 能真实生效的项：
 * - showOnInit：启动/切卡就绪后自动打开手机；关闭则只留悬浮入口；
 * - showFloatingButton：悬浮入口的展示方式（关闭后收成小圆点，避免新版只剩它一个入口时打不开）；
 * - controlsInNotchArea：关闭 / 拖动按钮移进手机顶部刘海区域；
 * - historyReadCount：启动 / 切聊天回扫最近 N 层（0 = 全部，默认 100）。
 *
 * 旧版里「追加到最后楼层 / 模拟生成开始结束事件」会写酒馆楼层；新版架构**从不修改
 * 酒馆正文/楼层**，因此这两项只按旧键保存（兼容旧配置、可查看/修改），不会产生假效果；
 * 「使用日期/时间变量」的绑定也按旧键保存，当前时钟仍跟随本机，UI 如实说明。
 */
import { reactive } from 'vue';

export const DISPLAY_SETTINGS_KEY = 'phone_display_settings';

/** 旧版变量绑定：chat=聊天变量，message=楼层变量，character=角色变量，global=全局变量。 */
export type DisplayVariableType = 'chat' | 'message' | 'character' | 'global';

export interface DisplayVariableBinding {
  type: DisplayVariableType;
  path: string;
}

export interface DisplaySettings {
  showOnInit: boolean;
  showFloatingButton: boolean;
  appendToLastMessage: boolean;
  chatAppendToLastMessage: boolean;
  historyReadCount: number;
  emitGenerationEnded: boolean;
  controlsInNotchArea: boolean;
  useDateTimeVariables: boolean;
  dateVariableBinding: DisplayVariableBinding | null;
  timeVariableBinding: DisplayVariableBinding | null;
}

/**
 * 字段默认值。前 9 项沿用旧版默认（除 showFloatingButton 外）：
 * 旧版默认不显示悬浮按钮，因为旧版还有酒馆助手脚本库里的「显示/隐藏手机」按钮；
 * 新版只有一个悬浮入口，因此默认显示，避免新用户关掉手机后找不到入口。
 */
export const DISPLAY_SETTINGS_DEFAULTS: Readonly<DisplaySettings> = {
  showOnInit: true,
  showFloatingButton: true,
  appendToLastMessage: false,
  chatAppendToLastMessage: false,
  historyReadCount: 100,
  emitGenerationEnded: false,
  controlsInNotchArea: false,
  useDateTimeVariables: false,
  dateVariableBinding: null,
  timeVariableBinding: null,
};

function storageOrNull(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeBinding(value: unknown): DisplayVariableBinding | null {
  const record = asRecord(value);
  const type = record.type;
  const path = typeof record.path === 'string' ? record.path.trim() : '';
  if (path === '') return null;
  if (type !== 'chat' && type !== 'message' && type !== 'character' && type !== 'global') return null;
  return { type, path };
}

/** 把旧版/损坏的数据整理成完整对象；未知字段忽略，缺省字段回默认。 */
export function normalizeDisplaySettings(raw: unknown): DisplaySettings {
  const record = asRecord(raw);
  const history = Number(record.historyReadCount);
  const historyReadCount =
    Number.isFinite(history) && history >= 0 ? Math.floor(history) : DISPLAY_SETTINGS_DEFAULTS.historyReadCount;
  return {
    showOnInit: bool(record.showOnInit, DISPLAY_SETTINGS_DEFAULTS.showOnInit),
    showFloatingButton: bool(record.showFloatingButton, DISPLAY_SETTINGS_DEFAULTS.showFloatingButton),
    appendToLastMessage: bool(record.appendToLastMessage, DISPLAY_SETTINGS_DEFAULTS.appendToLastMessage),
    chatAppendToLastMessage: bool(record.chatAppendToLastMessage, DISPLAY_SETTINGS_DEFAULTS.chatAppendToLastMessage),
    historyReadCount,
    emitGenerationEnded: bool(record.emitGenerationEnded, DISPLAY_SETTINGS_DEFAULTS.emitGenerationEnded),
    controlsInNotchArea: bool(record.controlsInNotchArea, DISPLAY_SETTINGS_DEFAULTS.controlsInNotchArea),
    useDateTimeVariables: bool(record.useDateTimeVariables, DISPLAY_SETTINGS_DEFAULTS.useDateTimeVariables),
    dateVariableBinding: normalizeBinding(record.dateVariableBinding),
    timeVariableBinding: normalizeBinding(record.timeVariableBinding),
  };
}

/** 从 localStorage 读取旧键；读不到/损坏时返回默认值。 */
export function loadDisplaySettings(storage: Storage | null = storageOrNull()): DisplaySettings {
  if (!storage) return { ...DISPLAY_SETTINGS_DEFAULTS };
  try {
    const raw = storage.getItem(DISPLAY_SETTINGS_KEY);
    if (!raw) return { ...DISPLAY_SETTINGS_DEFAULTS };
    const saved = JSON.parse(raw);
    const settings = normalizeDisplaySettings(saved);
    if (saved?.tailPreferenceVersion !== 2) {
      settings.appendToLastMessage = false;
      settings.chatAppendToLastMessage = false;
    }
    return settings;
  } catch {
    return { ...DISPLAY_SETTINGS_DEFAULTS };
  }
}

/**
 * 全局响应式副本：入口 / App / PhoneShell 与设置页共用同一份。
 * 纯浏览器环境里模块加载时读取一次；测试可在 localStorage 准备后调用 `reloadDisplaySettings()`。
 */
export const displaySettings = reactive<DisplaySettings>(loadDisplaySettings());

/** 重新从 localStorage 读取（QA / 测试或需要人工同步时用）。 */
export function reloadDisplaySettings(): DisplaySettings {
  Object.assign(displaySettings, loadDisplaySettings());
  return displaySettings;
}

/** 写入 localStorage（失败时只保留内存值，不抛错）。 */
export function persistDisplaySettings(): boolean {
  const storage = storageOrNull();
  if (!storage) return false;
  try {
    storage.setItem(DISPLAY_SETTINGS_KEY, JSON.stringify({ ...displaySettings, tailPreferenceVersion: 2 }));
    return true;
  } catch {
    return false;
  }
}

/** 更新一项并立刻保存；值没有变化时返回 false。 */
export function updateDisplaySetting<K extends keyof DisplaySettings>(
  key: K,
  value: DisplaySettings[K],
): boolean {
  if (displaySettings[key] === value) return false;
  displaySettings[key] = value;
  persistDisplaySettings();
  return true;
}

/**
 * 启动 / 切聊天回扫要读多少层（旧版历史楼层读取数量）：
 * 0 表示全部；非法值回退 100。调用方把 0 映射成「不限」。
 */
export function readHistoryReadCount(storage: Storage | null = storageOrNull()): number {
  return loadDisplaySettings(storage).historyReadCount;
}
