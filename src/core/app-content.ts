/**
 * 小手机 2 · 手机 App 内容块（AI 回复 -> 各应用）
 *
 * V0.2（§1 / §6）：标签协议改为 `phone_` 前缀 + 模块名，类型由标签名表达，
 * 内容为 JSON；旧 `<phone_module type="…">` / `<phone_app>` 停止解析与生成
 * （§6 不做兼容、不迁移——显示层渲染旧楼层用 parseLegacyPhoneModuleBlocks 单独保留）。
 *
 * 标签 -> 模块类型映射（type 字符串与各模块 ingest 的 normalizeType 约定一致）：
 *   phone_forum → forum            phone_forum_post → forumPost     phone_forum_comment → forumComment
 *   phone_dynamic → dynamic        phone_dynamic_home → dynamicHome phone_dynamic_reply → dynamicReply
 *   phone_live_list → liveList     phone_live → live                phone_music → music
 *   phone_call → call              phone_listen_together → listenTogether
 *   phone_calendar → calendar      phone_diary → diary              phone_email → email
 *   phone_browser → browser        phone_map → map                  phone_plot_characters → plotCharacters
 * （phone_message 由消息管线处理，不进本文件；未知 phone_* 标签捕获忽略、不报错、不猜类型。）
 */
import { parse as parseYaml } from 'yaml';
import { extractPhoneBlocks, type PhoneTagBlock } from '../modules/messages/core/phone-protocol';

export type PhoneAppTag = 'phone_module' | 'phone_app';

/** 新协议标签 -> 模块类型。 */
export const PHONE_TAG_TYPE_MAP: Readonly<Record<string, string>> = {
  phone_forum: 'forum',
  phone_forum_post: 'forumPost',
  phone_forum_comment: 'forumComment',
  phone_forum_reply: 'forumReply',
  phone_dynamic: 'dynamic',
  phone_dynamic_home: 'dynamicHome',
  phone_dynamic_reply: 'dynamicReply',
  phone_dyn: 'dyn',
  phone_dcm: 'dcm',
  phone_live_list: 'liveList',
  phone_live: 'live',
  phone_music: 'music',
  phone_call: 'call',
  phone_listen_together: 'listenTogether',
  phone_calendar: 'calendar',
  phone_diary: 'diary',
  phone_email: 'email',
  phone_browser: 'browser',
  phone_map: 'map',
  phone_plot_characters: 'plot_characters',
  phone_camera: 'camera',
};

export interface ParsedPhoneAppBlock {
  /** 标签名：V0.2 新标签（phone_forum 等）或旧标签（phone_module / phone_app，仅显示层）。 */
  tag: string;
  /** 数据类型，例如 forum / forumPost / dynamic / live / calendar… */
  type: string;
  /** 标签上的其它属性（character / timestamp / …），原始字符串。新协议标签无属性。 */
  attrs: Record<string, string>;
  /** 解析后的对象（JSON 对象；解析失败时为 null）。 */
  data: Record<string, unknown> | null;
  /** 解析失败原因（data 为 null 时供日志/调试）。 */
  error: string | null;
  /** 稳定的内容指纹，用于避免同一楼层的同一块被重复应用。 */
  hash: string;
  /** 原始块（含标签）用于调试。 */
  raw: string;
}

type UnknownRecord = Record<string, unknown>;

function isPlainRecord(value: unknown): value is UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/** FNV-1a 32-bit 足够做去重指纹；不用于安全用途。 */
export function stableContentHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function parsePhoneAppAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([A-Za-z_][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  for (const match of source.matchAll(re)) {
    const key = match[1]!.toLowerCase();
    attrs[key] = (match[2] ?? match[3] ?? match[4] ?? '').trim();
  }
  return attrs;
}

function stripCodeFence(body: string): string {
  const trimmed = body.trim();
  const fenced = trimmed.match(/^```(?:json|yaml|yml)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1]!.trim() : trimmed;
}

function tryJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
}

function blockFromTagBlock(tagBlock: PhoneTagBlock): ParsedPhoneAppBlock {
  const type = PHONE_TAG_TYPE_MAP[tagBlock.tag] ?? '';
  if (type === '') {
    // 未知 phone_* 标签：捕获忽略（不报错、不猜类型）；调用方按 data=null 计数。
    return {
      tag: tagBlock.tag,
      type: '',
      attrs: {},
      data: null,
      error: null, // 未知标签不是错误：静默忽略
      hash: tagBlock.hash,
      raw: tagBlock.raw,
    };
  }
  const body = stripCodeFence(tagBlock.body);
  if (!body) {
    return { tag: tagBlock.tag, type, attrs: {}, data: null, error: 'empty body', hash: tagBlock.hash, raw: tagBlock.raw };
  }
  let parsed = tryJson(body);
  if (parsed === undefined) {
    // 新协议教 JSON；AI 偶发输出 YAML 时容错解析（不丢数据、不抛错）。
    try {
      parsed = parseYaml(body);
    } catch (error) {
      return { tag: tagBlock.tag, type, attrs: {}, data: null, error: error instanceof Error ? error.message : String(error), hash: tagBlock.hash, raw: tagBlock.raw };
    }
  }
  if (!isPlainRecord(parsed)) {
    return { tag: tagBlock.tag, type, attrs: {}, data: null, error: 'root is not an object', hash: tagBlock.hash, raw: tagBlock.raw };
  }
  return { tag: tagBlock.tag, type, attrs: {}, data: parsed, error: null, hash: tagBlock.hash, raw: tagBlock.raw };
}

/**
 * V0.2 管线入口：抽取文本里的全部新协议 `phone_*` 内容块（JSON）。
 * - 只认闭合标签、跳过代码围栏；
 * - 未知 `phone_*` 标签返回 data=null、error=null（调用方静默忽略）；
 * - 旧 `<phone_module>` / `<phone_app>` 不再解析（§6）；
 * - 非法块保留在结果中（data=null 且有 error），让调用方计数/提示，但不会抛错。
 */
export function parsePhoneAppBlocks(text: string): ParsedPhoneAppBlock[] {
  const source = typeof text === 'string' ? text : '';
  if (!source || !/<phone_[a-z0-9_]+\s*>/i.test(source)) return [];
  const blocks: ParsedPhoneAppBlock[] = [];
  for (const tagBlock of extractPhoneBlocks(source)) {
    if (tagBlock.tag === 'phone_message') continue; // 消息管线处理
    blocks.push(blockFromTagBlock(tagBlock));
  }
  return blocks;
}

/**
 * 显示层专用：解析旧格式 `<phone_module type="…">` / `<phone_app>`（YAML 或 JSON）。
 * V0.2 §6 后旧格式不再入库；这里只为旧楼层正文的卡片渲染保留只读解析。
 */
export function parseLegacyPhoneModuleBlocks(text: string): ParsedPhoneAppBlock[] {
  const source = typeof text === 'string' ? text : '';
  if (!source || !/<(?:phone_module|phone_app)\b/i.test(source)) return [];
  const blocks: ParsedPhoneAppBlock[] = [];
  const re = /<(phone_module|phone_app)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  for (const match of source.matchAll(re)) {
    const tag = match[1]!.toLowerCase() as PhoneAppTag;
    const attrs = parsePhoneAppAttributes(match[2] ?? '');
    const type = (attrs.type ?? '').trim().toLowerCase();
    const raw = match[0]!;
    if (!type || !/^[a-z][a-z0-9_-]*$/.test(type)) {
      blocks.push({ tag, attrs, type, data: null, error: 'missing/invalid type', hash: stableContentHash(`${tag}|${attrs.type ?? ''}|${raw}`), raw });
      continue;
    }
    const body = stripCodeFence(match[3] ?? '');
    if (!body) {
      blocks.push({ tag, attrs, type, data: null, error: 'empty body', hash: stableContentHash(`${type}|${raw}`), raw });
      continue;
    }
    let parsed = tryJson(body);
    if (parsed === undefined) {
      try {
        parsed = parseYaml(body);
      } catch (error) {
        blocks.push({
          tag, attrs, type, data: null, error: error instanceof Error ? error.message : String(error),
          hash: stableContentHash(`${type}|${raw}`), raw,
        });
        continue;
      }
    }
    if (!isPlainRecord(parsed)) {
      blocks.push({ tag, attrs, type, data: null, error: 'root is not an object', hash: stableContentHash(`${type}|${raw}`), raw });
      continue;
    }
    let canonical: string;
    try {
      canonical = JSON.stringify(parsed);
    } catch {
      canonical = body.replace(/\s+/g, ' ').trim();
    }
    blocks.push({ tag, attrs, type, data: parsed, error: null, hash: stableContentHash(`${type}|${canonical}`), raw });
  }
  return blocks;
}

/**
 * 把旧提示词里常见的“AT 或人物列表”收敛成字符串数组：
 * 接受字符串数组、对象数组（name / title / c 等字段），忽略空值。
 */
export function toStringList(value: unknown, keys: string[] = ['name', 'title', 'c']): string[] {
  const list = Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];
  const out: string[] = [];
  for (const item of list) {
    if (typeof item === 'string') {
      const text = item.trim();
      if (text) out.push(text);
    } else if (isPlainRecord(item)) {
      for (const key of keys) {
      if (typeof item[key] === 'string' && item[key]!.trim()) {
        out.push(item[key]!.trim());
        break;
      }
      }
    }
  }
  return out;
}
