/**
 * 设置页「子项详情」纯函数：把角色卡里的真实数据整理成可读行，供可展开的设置项使用。
 * 只读；不修改状态、不联网、不依赖 Vue / DOM。
 */

export interface SettingsUserField {
  key: string;
  label: string;
  value: string;
}

export interface SettingsContactRow {
  id: string;
  name: string;
  nickname: string;
  roleLabel: string;
  avatar: string;
}

export interface SettingsGroupRow {
  id: string;
  name: string;
  membersLabel: string;
  avatar: string;
}

export interface SettingsLibrary {
  avatars: Array<{ url: string; label: string }>;
  backgrounds: Array<{ url: string; label: string }>;
  fonts: Array<{ name: string; url: string }>;
  music: Array<{ title: string; artist: string; url: string }>;
  stickers: Array<{ name: string; url: string }>;
}

type Loose = Record<string, unknown>;

function asRecord(value: unknown): Loose {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Loose) : {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

/** 角色码两位十六进制；非数字返回 '--'。 */
export function formatRoleCode(code: unknown): string {
  const numeric = Number(code);
  if (!Number.isInteger(numeric) || numeric < 0 || numeric > 0xff) return '--';
  return numeric.toString(16).toUpperCase().padStart(2, '0');
}

/** 用户数据：当前角色卡里 phone_data.user 的只读字段。 */
export function buildUserFields(state: unknown): SettingsUserField[] {
  const user = asRecord(asRecord(asRecord(state).profile).user);
  const role = formatRoleCode(user.roleCode ?? 0);
  return [
    { key: 'name', label: '用户名字', value: str(user.name) || '—' },
    { key: 'nickname', label: '我的昵称', value: str(user.nickname) || '未设置（提示词中写作“我”）' },
    { key: 'email', label: '邮箱', value: str(user.email) || '—' },
    { key: 'state', label: '在线状态', value: str(user.state) || '—' },
    { key: 'bio', label: '个性签名', value: str(user.bio) || '—' },
    { key: 'roleCode', label: '角色编码', value: `${role}（00 预留给“我”）` },
    { key: 'font', label: '手机字体', value: str(user.font) || '默认字体' },
    { key: 'avatar', label: '头像地址', value: str(user.avatar) || '—' },
  ];
}

/** 联系人列表（含角色码）；跳过结构不正常的项。 */
export function buildContactRows(state: unknown): SettingsContactRow[] {
  const contacts = asArray(asRecord(asRecord(state).profile).contacts);
  const rows: SettingsContactRow[] = [];
  for (const item of contacts) {
    const record = asRecord(item);
    const name = str(record.name);
    const nickname = str(record.nickname);
    if (!name && !nickname) continue;
    rows.push({
      id: str(record.id),
      name,
      nickname,
      roleLabel: formatRoleCode(record.roleCode),
      avatar: str(record.avatar),
    });
  }
  return rows;
}

/** 群聊列表；成员只显示数量 + 前几个名字，不篡改原始字符串/数组。 */
export function buildGroupRows(state: unknown): SettingsGroupRow[] {
  const groups = asArray(asRecord(asRecord(state).profile).groups);
  const rows: SettingsGroupRow[] = [];
  for (const item of groups) {
    const record = asRecord(item);
    const name = str(record.name);
    if (!name) continue;
    const main = Array.isArray(record.mainMembers) ? record.mainMembers.filter((m): m is string => typeof m === 'string') : [];
    const others = Array.isArray(record.otherMembers)
      ? record.otherMembers.filter((m): m is string => typeof m === 'string')
      : (typeof record.otherMembers === 'string' && record.otherMembers.trim() !== '' ? [record.otherMembers.trim()] : []);
    const parts: string[] = [];
    if (main.length > 0) parts.push(`主要成员 ${main.length} 位：${main.join('、')}`);
    if (others.length > 0) parts.push(`其他成员：${others.join('、')}`);
    rows.push({
      id: str(record.id),
      name,
      membersLabel: parts.join('；') || '暂无成员信息',
      avatar: str(record.avatar),
    });
  }
  return rows;
}

/** 头像背景库 / 音乐库 / 字体 / 表情包的只读清单。 */
export function buildLibrary(state: unknown): SettingsLibrary {
  const assets = asRecord(asRecord(state).assets);
  const avatars = asArray(assets.randomAvatars)
    .filter((url): url is string => typeof url === 'string' && url !== '')
    .map((url, index) => ({ url, label: `随机头像 ${index + 1}` }));
  const backgrounds = asArray(assets.backgrounds)
    .filter((url): url is string => typeof url === 'string' && url !== '')
    .map((url, index) => ({ url, label: `背景 ${index + 1}` }));
  const fonts = asArray(assets.fonts)
    .map(item => asRecord(item))
    .filter(record => str(record.name) !== '' || str(record.url) !== '')
    .map(record => ({ name: str(record.name) || '未命名字体', url: str(record.url) }));
  const music = asArray(assets.music)
    .map(item => asRecord(item))
    .filter(record => str(record.title) !== '' || str(record.url) !== '')
    .map(record => ({ title: str(record.title) || '未命名曲目', artist: str(record.artist), url: str(record.url) }));
  const stickers = asArray(assets.stickers)
    .map(item => asRecord(item))
    .filter(record => str(record.name) !== '' || str(record.url) !== '')
    .map(record => ({ name: str(record.name) || '未命名表情', url: str(record.url) }));
  return { avatars, backgrounds, fonts, music, stickers };
}
