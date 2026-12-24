/**
 * 小手机 2 · 手机 App 内容块（AI 回复 -> 各应用）
 *
 * 旧 V6.19 把 ` <phone_module type="forum">YAML</phone_module> ` 追加在 AI 正文末尾，
 * 由各应用消费。新版沿用同一个标签，同时接受 JSON（新提示词推荐）与 YAML（旧内容/旧提示词）。
 * 这里只负责“从文本里安全地抽出数据”，不依赖 Vue / 酒馆；具体怎么合并由各模块的 ingest 入口决定。
 */
import { parse as parseYaml } from 'yaml';

export type PhoneAppTag = 'phone_module' | 'phone_app';

export interface ParsedPhoneAppBlock {
  /** 标签名：phone_module（旧版）或 phone_app（别名）。 */
  tag: PhoneAppTag;
  /** 数据类型，例如 forum / dynamic / live / calendar… */
  type: string;
  /** 标签上的其它属性（character / timestamp / …），原始字符串。 */
  attrs: Record<string, string>;
  /** 解析后的对象（YAML 映射 / JSON 对象）；解析失败时为 null。 */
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

/**
 * 抽取文本里的手机应用内容块。
 * - 仅接受闭合标签，避免把正文里提到标签的残片当数据；
 * - 支持 JSON 和 YAML；也容忍 YAML 外围的 ```yaml 围栏；
 * - 非法块会保留在结果中（data=null），让调用方计数/提示，但不会抛错。
 */
export function parsePhoneAppBlocks(text: string): ParsedPhoneAppBlock[] {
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
    // 先把可解析对象重新序列化，忽略纯排版差异（换行/键间空格），让同样的内容得到同一指纹。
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
