import type { PhoneUser } from './types';

/**
 * 手机里“我”的显示名。
 * 角色卡常用 `{{user}}` 宏；直接展示会变成 `{{user}}` / `{{{user}}}` 这类原始占位符。
 * 优先用 `user.nickname`；否则把名字里的 `{{user}}` 宏替换成“我”；仍为空则回退“我”。
 */
export function resolvePhoneUserDisplayName(user: Partial<PhoneUser> | null | undefined): string {
  if (!user || typeof user !== 'object') return '我';
  const nickname = typeof user.nickname === 'string' ? user.nickname.trim() : '';
  if (nickname && !/^\{\{[^{}]+\}\}$/.test(nickname)) return nickname;
  const rawName = typeof user.name === 'string' ? user.name.trim() : '';
  if (rawName) {
    const replaced = rawName.replace(/\{\{\s*(?:user|char)\s*\}\}/gi, '我').trim();
    if (replaced) return replaced;
  }
  return '我';
}
