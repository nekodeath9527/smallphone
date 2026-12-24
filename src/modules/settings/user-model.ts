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
export type UserEditableKey = UserTextFieldKey | 'bio' | UserBgFieldKey | 'font';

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
    'name', 'nickname', 'id', 'email', 'state', 'bio', 'phoneBg', 'chatListBg', 'font',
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
