/**
 * 「用户数据」子页的读写模型（纯函数，不依赖 Vue / DOM）。
 *
 * 旧版 V6.19 `UserSettings` 可编辑：姓名 / 网名 / 用户ID / 邮箱 / 状态 / 个人简介 /
 * 手机屏幕背景 / 聊天列表背景 / 界面字体（从角色卡 `phone_data.fonts` 选）。
 * 新版这些字段都在 `state.profile.user` 上（`core/card-state.ts` 迁移时已写入），
 * 所以本页做成**真可编辑**：改完写回 `profile.user.*` 并 `scheduleSave()`。
 *
 * 字段名全部沿用既有 `PhoneUser` 声明，不新增/不改名；字体只存字体名（name），
 * 与 `app/beautify.ts` 的 `profile.user.font` 消费方式一致。
 *
 * 除了「用户字段」的草稿读写，这里还提供字体库的增删与 CSS 解析（纯函数）：
 * 添加/删除字体写 `assets.fonts`，删除当前字体时同时清空 `profile.user.font`。
 */
import type { CardState } from '../../core/card-state';
import { asRecord, nonEmpty, readAssets, str } from './state-read';

/** 可编辑的文本字段（顺序 = 页面显示顺序，对齐旧版）。 */
export const USER_TEXT_FIELDS = [
  { key: 'name', label: '姓名', placeholder: '例如 {{user}}', hint: '角色卡里通常写 {{user}}，由酒馆替换成当前用户名' },
  { key: 'nickname', label: '网名', placeholder: '群里/列表里显示的名字', hint: '留空时手机里统一显示「我」' },
  { key: 'id', label: '用户ID', placeholder: '内部标识，例如 user', hint: '仅本机使用；消息编号靠角色码区分，不靠它' },
  { key: 'email', label: '邮箱', placeholder: '用于邮箱 App 的「我」', hint: '邮箱 App 里「我」的地址' },
  { key: 'state', label: '状态', placeholder: '例如 在线', hint: '资料卡上的在线状态文字' },
] as const;

export type UserTextFieldKey = (typeof USER_TEXT_FIELDS)[number]['key'];

export const USER_BIO_FIELD = { key: 'bio', label: '个人简介', placeholder: '资料卡上的个性签名' } as const;
export const USER_BG_FIELDS = [
  { key: 'phoneBg', label: '手机屏幕背景', hint: '整机壁纸（首页与手机外壳都会用这张图）' },
  { key: 'chatListBg', label: '聊天列表背景', hint: '消息列表页的背景图' },
] as const;

export type UserBgFieldKey = (typeof USER_BG_FIELDS)[number]['key'];

/** 本页可写的全部字段（都是 `PhoneUser` 已经声明过的字段）。 */
export type UserEditableKey = UserTextFieldKey | 'bio' | UserBgFieldKey | 'font' | 'avatar';

export interface UserDraft {
  values: Record<UserEditableKey, string>;
  /** 角色卡里有几个字体可选。 */
  fonts: Array<{ name: string; url: string }>;
  /** 角色卡里没有 fonts 时为 true（字体下拉只显示「默认字体」）。 */
  fontsEmpty: boolean;
}

/** 只取 `PhoneUser` 里本页要编辑的字段，其余字段（头像 / roleCode）不动。 */
export function buildUserDraft(state: unknown): UserDraft {
  const user = asRecord(asRecord(asRecord(state).profile).user);
  const fonts = Array.isArray(readAssets(state).fonts)
    ? (readAssets(state).fonts as unknown[])
        .map(item => asRecord(item))
        .map(item => ({ name: str(item.name), url: str(item.url) }))
        .filter(item => item.name !== '' || item.url !== '')
    : [];
  return {
    values: {
      name: str(user.name),
      nickname: str(user.nickname),
      id: str(user.id),
      email: str(user.email),
      state: str(user.state),
      bio: str(user.bio),
      phoneBg: str(user.phoneBg),
      chatListBg: str(user.chatListBg),
      font: str(user.font),
      avatar: str(user.avatar),
    },
    fonts: fonts.map(item => ({ name: item.name || '未命名字体', url: item.url })),
    fontsEmpty: fonts.length === 0,
  };
}

export interface UserPatchResult {
  /** 真正发生变化的字段。 */
  changed: UserEditableKey[];
  /** 状态不可用（没读到角色卡）时为 false。 */
  ok: boolean;
}

function coerceText(value: unknown): string {
  return typeof value === 'string' ? value : String(value ?? '');
}

/**
 * 把草稿写回 `state.profile.user`（就地修改，返回变化字段）。
 * - 只写既有字段，不改其它字段（头像、roleCode 等保持原样）；
 * - 文本字段用 `String(value ?? '')`，不会写 undefined；
 * - 没有变化时不写（`changed` 为空，调用方可以跳过保存）。
 */
export function applyUserPatch(
  state: CardState | null | undefined,
  patch: Partial<Record<UserEditableKey, unknown>>,
): UserPatchResult {
  const result: UserPatchResult = { changed: [], ok: false };
  if (!state || typeof state !== 'object') return result;
  const profile = (state as { profile?: unknown }).profile;
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return result;
  const record = profile as Record<string, unknown>;
  const existing = record.user;
  const user = existing && typeof existing === 'object' && !Array.isArray(existing)
    ? (existing as Record<string, unknown>)
    : {};
  record.user = user;
  result.ok = true;

  const keys: UserEditableKey[] = [
    'name', 'nickname', 'id', 'email', 'state', 'bio', 'phoneBg', 'chatListBg', 'font', 'avatar',
  ];
  for (const key of keys) {
    if (!(key in patch)) continue;
    const next = coerceText(patch[key]).trim();
    const current = coerceText(user[key]);
    if (next === current) continue;
    user[key] = next;
    result.changed.push(key);
  }
  // 用户ID 不允许为空（消息列表/资料卡的兜底依赖它）；清空时回落到 'user'。
  if (result.changed.includes('id') && nonEmpty(user.id) === '') {
    const fallback = 'user';
    if (user.id !== fallback) {
      user.id = fallback;
    }
  }
  return result;
}

/** 字体是否存在（用于给下拉加「（当前使用）」标记）。 */
export function hasFont(draft: UserDraft, name: string): boolean {
  if (name === '') return false;
  return draft.fonts.some(font => font.name === name);
}

/* --------------------------------------------------------------------------
 * 字体库管理（写 `assets.fonts`，必要时清 `profile.user.font`）
 * ------------------------------------------------------------------------ */

export interface ParsedFontCss {
  name: string;
  url: string;
}

function ensureAssetsRecord(state: unknown): Record<string, unknown> {
  const root = state as Record<string, unknown>;
  const existing = root.assets;
  if (!existing || typeof existing !== 'object' || Array.isArray(existing)) {
    const created: Record<string, unknown> = {};
    root.assets = created;
    return created;
  }
  return existing as Record<string, unknown>;
}

/** 一段 CSS 里取第一个 font-family 名（去掉引号与 !important）。 */
function firstFontFamily(value: string): string {
  const first = value.split(',')[0] ?? '';
  return first
    .replace(/!important/gi, '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
}

/**
 * 从粘贴的 CSS 中尽量解析出字体名与样式表链接。
 * - 链接：`@import url(...)` / `@import "..."`，退而求其次取 `@font-face` 的 `src: url(...)`；
 * - 名称：第一个 `font-family: ...` 声明的首个字体。
 * 解析不到的部分返回空串，由调用方继续校验；不抛错。
 */
export function parseFontCss(input: unknown): ParsedFontCss {
  const text = typeof input === 'string' ? input : '';
  if (text.trim() === '') return { name: '', url: '' };
  let url = '';
  const importMatch = /@import\s+(?:url\(\s*(?:["']([^"']+)["']|([^)'"\s]+))\s*\)|["']([^"']+)["']|([^'"\s;]+))/i.exec(text);
  if (importMatch) {
    url = importMatch[1] || importMatch[2] || importMatch[3] || importMatch[4] || '';
  }
  if (url === '') {
    const srcMatch = /src\s*:\s*[^;{}]*?url\(\s*(?:["']([^"']+)["']|([^)'"\s]+))\s*\)/i.exec(text);
    if (srcMatch) url = srcMatch[1] || srcMatch[2] || '';
  }
  let name = '';
  const familyMatch = /font-family\s*:\s*([^;}{]+)/i.exec(text);
  if (familyMatch) name = firstFontFamily(familyMatch[1] ?? '');
  return { name: name.trim(), url: url.trim() };
}

/** 用户输入的内容更像一段 CSS 而不是一个链接（用于「粘贴到链接框」的兜底）。 */
function looksLikeFontCss(text: string): boolean {
  return /@import|@font-face|font-family\s*:|[{}]/i.test(text);
}

/** 字体样式表链接：允许 http(s) / data: / blob: / 相对路径；拒绝 javascript: 等危险协议。 */
export function isSafeFontUrl(url: unknown): boolean {
  const text = typeof url === 'string' ? url.trim() : '';
  if (text === '' || /\s/.test(text)) return false;
  if (/^(?:https?:\/\/|data:|blob:|\/\/)/i.test(text)) return true;
  // 其他带协议头的（javascript: / vbscript: / file: / ftp: ...）一律拒绝。
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return false;
  return true;
}

export interface FontAddInput {
  name?: unknown;
  url?: unknown;
  /** 可选：直接粘贴的 CSS（@import / @font-face / font-family）。 */
  css?: unknown;
}

export interface FontAddResult {
  ok: boolean;
  error?: string;
  entry?: { name: string; url: string };
  /** 同名字体已存在、本次更新了链接。 */
  updated?: boolean;
  /** 同名字体、同一链接，什么都没变。 */
  unchanged?: boolean;
}

/**
 * 添加（或更新同名）字体到 `state.assets.fonts`，就地修改。
 * 名称 / 链接 / CSS 三种输入可任意组合：显式输入优先，缺失的部分由 CSS 解析补齐。
 */
export function addUserFont(state: CardState | null | undefined, input: FontAddInput): FontAddResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  }
  let name = typeof input.name === 'string' ? input.name.trim() : '';
  let url = typeof input.url === 'string' ? input.url.trim() : '';
  let css = typeof input.css === 'string' ? input.css.trim() : '';
  if (css === '' && looksLikeFontCss(url)) {
    css = url;
    url = '';
  }
  const parsed: ParsedFontCss = css !== '' ? parseFontCss(css) : { name: '', url: '' };
  if (name === '') name = parsed.name;
  if (url === '') url = parsed.url;
  if (name === '') {
    return { ok: false, error: '请填写字体名称（font-family），或粘贴包含 font-family 的 CSS。' };
  }
  if (url === '') {
    return { ok: false, error: '请填写字体 CSS 链接，或粘贴包含 @import / @font-face 的 CSS。' };
  }
  if (!isSafeFontUrl(url)) {
    return { ok: false, error: '字体链接格式不正确（仅支持 http/https、data:、blob: 或相对路径）。' };
  }

  const assets = ensureAssetsRecord(state);
  if (!Array.isArray(assets.fonts)) assets.fonts = [];
  const fonts = assets.fonts as unknown[];
  const index = fonts.findIndex(item => asRecord(item).name === name);
  if (index >= 0) {
    const existing = asRecord(fonts[index]);
    if (str(existing.url) === url) {
      return { ok: true, entry: { name, url }, unchanged: true };
    }
    fonts[index] = { ...existing, name, url };
    return { ok: true, entry: { name, url }, updated: true };
  }
  fonts.push({ name, url });
  return { ok: true, entry: { name, url } };
}

export interface FontRemoveResult {
  ok: boolean;
  error?: string;
  name?: string;
  removed?: { name: string; url: string };
  /** 删除的正是当前 `profile.user.font`，已一并清空。 */
  wasCurrent?: boolean;
}

/**
 * 按名称从 `state.assets.fonts` 删除字体（就地）。若它是当前使用的字体，
 * 同时清空 `profile.user.font`，由调用方 `scheduleSave()` + `applyLegacyBeautify()`。
 */
export function removeUserFont(state: CardState | null | undefined, fontName: unknown): FontRemoveResult {
  if (!state || typeof state !== 'object') {
    return { ok: false, error: '还没有读取到角色卡状态，稍后再试。' };
  }
  const name = typeof fontName === 'string' ? fontName.trim() : '';
  if (name === '') return { ok: false, error: '缺少要删除的字体名称。' };
  const assets = ensureAssetsRecord(state);
  const fonts = Array.isArray(assets.fonts) ? assets.fonts : [];
  const index = fonts.findIndex(item => asRecord(item).name === name);
  if (index < 0) return { ok: false, error: `字体库中没有「${name}」。` };
  const [raw] = fonts.splice(index, 1);
  const record = asRecord(raw);
  const removed = { name: str(record.name), url: str(record.url) };

  let wasCurrent = false;
  const user = asRecord(asRecord((state as unknown as Record<string, unknown>).profile).user);
  if (str(user.font).trim() === name) {
    user.font = '';
    wasCurrent = true;
  }
  return { ok: true, name, removed, wasCurrent };
}
