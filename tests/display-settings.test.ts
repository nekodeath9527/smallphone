import { beforeEach, describe, expect, it } from 'vitest';
import {
  DISPLAY_SETTINGS_DEFAULTS,
  DISPLAY_SETTINGS_KEY,
  displaySettings,
  loadDisplaySettings,
  normalizeDisplaySettings,
  persistDisplaySettings,
  readHistoryReadCount,
  reloadDisplaySettings,
  updateDisplaySetting,
} from '../src/app/display-settings';

describe('显示设置（旧键 phone_display_settings）', () => {
  beforeEach(() => {
    localStorage.clear();
    reloadDisplaySettings();
  });

  it('没有旧数据时使用默认值：初始化显示手机、历史 100 层、其余关闭', () => {
    expect(loadDisplaySettings()).toEqual(DISPLAY_SETTINGS_DEFAULTS);
    expect(displaySettings.showOnInit).toBe(true);
    expect(displaySettings.showFloatingButton).toBe(true);
    expect(displaySettings.historyReadCount).toBe(100);
    expect(displaySettings.dateVariableBinding).toBeNull();
  });

  it('读取旧版保存的 JSON：缺字段用默认值，0 层表示全部', () => {
    localStorage.setItem(
      DISPLAY_SETTINGS_KEY,
      JSON.stringify({
        showOnInit: false,
        showFloatingButton: false,
        controlsInNotchArea: true,
        historyReadCount: 0,
        useDateTimeVariables: true,
        dateVariableBinding: { type: 'chat', path: 'date' },
        timeVariableBinding: { type: 'global', path: 'time' },
        unknownField: 'ignored',
      }),
    );
    const loaded = loadDisplaySettings();
    expect(loaded.showOnInit).toBe(false);
    expect(loaded.showFloatingButton).toBe(false);
    expect(loaded.controlsInNotchArea).toBe(true);
    expect(loaded.historyReadCount).toBe(0);
    expect(loaded.useDateTimeVariables).toBe(true);
    expect(loaded.dateVariableBinding).toEqual({ type: 'chat', path: 'date' });
    expect(loaded.timeVariableBinding).toEqual({ type: 'global', path: 'time' });
    expect(loaded.appendToLastMessage).toBe(false);
    expect('unknownField' in loaded).toBe(false);
    expect(readHistoryReadCount()).toBe(0);
  });

  it('旧数据损坏 / 非对象时安全回退到默认', () => {
    localStorage.setItem(DISPLAY_SETTINGS_KEY, '{bad json');
    expect(loadDisplaySettings()).toEqual(DISPLAY_SETTINGS_DEFAULTS);
    expect(normalizeDisplaySettings(null)).toEqual(DISPLAY_SETTINGS_DEFAULTS);
    expect(normalizeDisplaySettings('x')).toEqual(DISPLAY_SETTINGS_DEFAULTS);
    expect(normalizeDisplaySettings({ historyReadCount: -5 }).historyReadCount).toBe(100);
    expect(normalizeDisplaySettings({ dateVariableBinding: { type: 'nope', path: 'x' } }).dateVariableBinding).toBeNull();
  });

  it('改动会立刻写回 localStorage 旧键，重新读取仍然存在', () => {
    expect(updateDisplaySetting('controlsInNotchArea', true)).toBe(true);
    expect(updateDisplaySetting('historyReadCount', 42)).toBe(true);
    expect(updateDisplaySetting('controlsInNotchArea', true)).toBe(false);
    const raw = JSON.parse(localStorage.getItem(DISPLAY_SETTINGS_KEY) ?? '{}');
    expect(raw.controlsInNotchArea).toBe(true);
    expect(raw.historyReadCount).toBe(42);
    expect(raw.showOnInit).toBe(true);

    reloadDisplaySettings();
    expect(displaySettings.controlsInNotchArea).toBe(true);
    expect(displaySettings.historyReadCount).toBe(42);
  });

  it('时间变量绑定可保存、可回读；清空路径即取消绑定', () => {
    updateDisplaySetting('useDateTimeVariables', true);
    updateDisplaySetting('dateVariableBinding', { type: 'message', path: 'date' });
    updateDisplaySetting('timeVariableBinding', { type: 'character', path: 'clock.time' });
    reloadDisplaySettings();
    expect(displaySettings.useDateTimeVariables).toBe(true);
    expect(displaySettings.dateVariableBinding).toEqual({ type: 'message', path: 'date' });
    expect(displaySettings.timeVariableBinding).toEqual({ type: 'character', path: 'clock.time' });
    updateDisplaySetting('dateVariableBinding', null);
    persistDisplaySettings();
    expect(loadDisplaySettings().dateVariableBinding).toBeNull();
  });

});

it('升级关闭旧尾部追加，保留其他设置和升级后的手动选择', () => {
  localStorage.setItem(DISPLAY_SETTINGS_KEY, JSON.stringify({ chatAppendToLastMessage: true, appendToLastMessage: true, historyReadCount: 42 }));
  expect(reloadDisplaySettings()).toMatchObject({ chatAppendToLastMessage: false, appendToLastMessage: false, historyReadCount: 42 });
  updateDisplaySetting('chatAppendToLastMessage', true);
  expect(loadDisplaySettings().chatAppendToLastMessage).toBe(true);
});
