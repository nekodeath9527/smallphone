import type { Component } from 'vue';
import type { ModuleId } from '../shared/types';
import type { CardState } from '../core/card-state';

/** 一条手机 App 内容块（AI 楼层中的 <phone_module> / <phone_app>）的上下文。 */
export interface PhoneAppIngestContext {
  /** 规范化后的块类型，例如 forum / forumPost / dynamic / live / calendar。 */
  type: string;
  /** 标签属性（character / timestamp 等），值均为字符串。 */
  attrs: Record<string, string>;
  /** 来源酒馆聊天的 chatId（没有时为空字符串）。 */
  chatId: string;
  /** 来源助手楼层（从 1 开始）；拿不到时为 null。 */
  floor: number | null;
  /** 该楼层的消息指纹；同一楼层重新生成后会变化。 */
  messageHash: string;
  /** 这一内容块的稳定指纹。 */
  blockHash: string;
  /** 酒馆传入的 timestamp 属性（毫秒）；没有则用应用时间。 */
  timestamp: number;
}

/**
 * 把一个解析成功的手机 App 内容块合并进模块持久状态。
 * 返回 true 表示已消费；返回 false 让后续模块尝试其它类型。
 * 实现必须幂等（同一楼层/同一块重复回扫不能重复追加）。
 */
export type PhoneAppIngest = (
  state: CardState,
  data: Record<string, unknown>,
  context: PhoneAppIngestContext,
) => boolean;

/** 同一聊天同一楼层重新生成/编辑时，旧版本内容块留下的来源范围。 */
export interface PhoneAppSourceScope {
  chatId: string;
  /** 来源助手楼层（从 1 开始；只有拿到明确楼层时才会触发撤销）。 */
  floor: number;
  /** 旧版本这一楼层各内容块的 blockHash；用于从模块的 appliedHashes 里移除。 */
  blockHashes: string[];
}

/**
 * 写进模块数据条目里的来源凭证（只由 ingest 根据上下文写入，不信任 AI payload 自带字段）。
 * 重新生成时按 chatId+floor 找到该楼层上一版本写入的条目；blockHash 用来定位具体块。
 */
export interface AiContentSource {
  chatId: string;
  floor: number | null;
  blockHash: string;
}

/**
 * 撤销「同一聊天同一楼层」上一版本内容块写入的 AI 数据（楼层重新生成/编辑时由共享捕获器调用）。
 * 实现必须只清除带同一来源元数据的 AI 条目，保留用户本地内容（手建、点赞、自己的评论等）。
 * 不要求在这里处理 appliedHashes：捕获器会统一移除旧块哈希，之后新版本块会重新 ingest。
 */
export type PhoneAppResetSource = (state: CardState, scope: PhoneAppSourceScope) => void;

/**
 * Every feature module exposes exactly one public entry from `src/modules/<id>/index.ts`.
 * Other modules may not import this module's internal files.
 */
export interface PhoneModule {
  id: ModuleId;
  title: string;
  /** A single emoji or short icon token keeps this independent of icon libraries. */
  icon: string;
  order: number;
  component: Component;
  /**
   * 'none' = the module draws its own old-phone header (messages / settings).
   * Omitted = the shell wraps it with the default old-style app header.
   */
  chrome?: 'default' | 'none';
  /** 可选：消费 AI 回复里的手机 App 内容块（<phone_module type="...">）。 */
  ingest?: PhoneAppIngest;
  /** 可选：同一楼层重新生成/编辑时，撤销上一版本 AI 块写入的数据。 */
  resetSource?: PhoneAppResetSource;
}
