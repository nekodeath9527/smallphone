/**
 * 小手机 2 · 模块注册表
 *
 * 每个模块目录默认导出自己的 PhoneModule（id/title/icon/order/component）。
 * 这里按 `../app/shell/module-meta.ts` 中的固定元数据（id/title/icon/order）
 * 建立最终的 `phoneModules`，确保首页 16 个入口的标题、图标、顺序稳定；
 * 组件取各模块默认导出的 component（也容错默认导出直接是组件的情况）。
 */
import { h, type Component } from 'vue';
import type { ModuleId } from '../shared/types';
import type { PhoneAppIngest, PhoneAppResetSource, PhoneModule } from './types';
import { PHONE_MODULE_META } from '../app/shell/module-meta';
import messages from './messages';
import forum from './forum';
import dynamic from './dynamic';
import map from './map';
import music from './music';
import live from './live';
import camera from './camera';
import calendar from './calendar';
import diary from './diary';
import utility from './utility';
import messageManager from './message-manager';
import prompts from './prompts';
import phone from './phone';
import email from './email';
import browser from './browser';
import settings from './settings';

/** 各模块的默认导出（约定为 PhoneModule；这里按 unknown 收，运行时做容错）。 */
const MODULE_DEFAULTS: Record<ModuleId, unknown> = {
  messages,
  forum,
  dynamic,
  map,
  music,
  live,
  camera,
  calendar,
  diary,
  utility,
  'message-manager': messageManager,
  prompts,
  phone,
  email,
  browser,
  settings,
};

function isRenderable(value: unknown): boolean {
  return (typeof value === 'object' && value !== null) || typeof value === 'function';
}

function resolveComponent(moduleId: ModuleId, value: unknown): Component {
  if (isRenderable(value)) {
    const candidate = value as { component?: unknown };
    if (isRenderable(candidate.component)) return candidate.component as Component;
    // 容错：万一某个模块默认导出的是裸组件，也照样能渲染。
    return value as Component;
  }
  console.error(`[小手机] 模块「${moduleId}」没有可渲染的默认导出。`);
  return {
    name: `SpMissingModule-${moduleId}`,
    render: () => h('div', { class: 'sp-placeholder' }, `模块「${moduleId}」尚未实现。`),
  };
}

/** 最终注册的 16 个模块，按 order 升序。 */
export const phoneModules: PhoneModule[] = PHONE_MODULE_META
  .map(meta => ({
    ...meta,
    component: resolveComponent(meta.id, MODULE_DEFAULTS[meta.id]),
    chrome: (MODULE_DEFAULTS[meta.id] as { chrome?: 'default' | 'none' } | null)?.chrome,
    ingest: (MODULE_DEFAULTS[meta.id] as { ingest?: PhoneAppIngest } | null)?.ingest,
    resetSource: (MODULE_DEFAULTS[meta.id] as { resetSource?: PhoneAppResetSource } | null)?.resetSource,
  }))
  .sort((left, right) => left.order - right.order);

/** 按 id 取已注册模块（找不到返回 undefined）。 */
export function getPhoneModule(moduleId: ModuleId | null | undefined): PhoneModule | undefined {
  if (!moduleId) return undefined;
  return phoneModules.find(module => module.id === moduleId);
}
