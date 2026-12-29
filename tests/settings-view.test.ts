import { describe, expect, it } from 'vitest';
import {
  buildContactRows,
  buildGroupRows,
  buildLibrary,
  buildUserFields,
  formatRoleCode,
} from '../src/modules/settings/view-model';

const STATE = {
  profile: {
    user: {
      id: 'user', name: '{{user}}', nickname: '老猫', email: 'user@example.com', bio: '', state: '在线',
      font: 'LXGW WenKai', roleCode: 0, avatar: 'https://example.test/me.png',
    },
    contacts: [
      { id: 'xmn', name: '汐绵奈', nickname: '奈奈', roleCode: 1, avatar: 'https://example.test/a.jpg' },
      { id: 'myl', name: '沐遇露', nickname: '林深见露', roleCode: 2, avatar: '' },
      { id: 'bad', name: '', nickname: '', roleCode: 9 },
      null,
    ],
    groups: [
      { id: 'g1', name: '高二(3)班', avatar: 'https://example.test/g.jpg', mainMembers: ['{{user}}', '沐遇露', '胡月月'], otherMembers: '3班的其他老师和同学' },
      { id: 'g2', name: '相亲相爱一家人', avatar: '', mainMembers: ['{{user}}', '汐绵奈'], otherMembers: ['爸爸', '妈妈'] },
      { id: 'bad', name: '' },
    ],
  },
  assets: {
    randomAvatars: ['https://example.test/r1.png', 'https://example.test/r2.png', '', 123],
    backgrounds: ['https://example.test/bg1.jpg', null, 'https://example.test/bg2.jpg'],
    fonts: [{ name: 'LXGW WenKai', url: 'https://example.test/f1.css' }, { name: 'linja waso', url: 'https://example.test/f2.css' }, {}],
    music: [{ title: 'dramatic', artist: 'Cat & Calmell', url: 'https://example.test/1.mp3' }, { title: '', artist: '', url: 'https://example.test/2.mp3' }, null],
    stickers: [{ name: '小猫撒花', url: 'https://example.test/s1.gif' }, { name: '委屈哭泣', url: 'https://example.test/s2.gif' }, {}],
  },
};

describe('settings detail view model', () => {
  it('formats role codes as two-digit uppercase hex (00 reserved for me)', () => {
    expect(formatRoleCode(0)).toBe('00');
    expect(formatRoleCode(1)).toBe('01');
    expect(formatRoleCode(255)).toBe('FF');
    expect(formatRoleCode(0x1a)).toBe('1A');
    expect(formatRoleCode(256)).toBe('--');
    expect(formatRoleCode(-1)).toBe('--');
    expect(formatRoleCode('abc')).toBe('--');
    expect(formatRoleCode(undefined)).toBe('--');
  });

  it('builds user fields from the card, with friendly fallbacks', () => {
    const fields = buildUserFields(STATE);
    expect(fields.map(field => field.key)).toEqual(['name', 'nickname', 'email', 'state', 'bio', 'roleCode', 'font', 'avatar']);
    const byKey = Object.fromEntries(fields.map(field => [field.key, field.value]));
    expect(byKey.name).toBe('{{user}}');
    expect(byKey.nickname).toBe('老猫');
    expect(byKey.email).toBe('user@example.com');
    expect(byKey.state).toBe('在线');
    expect(byKey.bio).toBe('—');
    expect(byKey.roleCode).toContain('00');
    expect(byKey.font).toBe('LXGW WenKai');
    expect(byKey.avatar).toBe('https://example.test/me.png');

    // 空卡：每一行都有兜底值，不出现 undefined。
    for (const field of buildUserFields(null)) {
      expect(field.value).not.toContain('undefined');
      expect(field.value.length).toBeGreaterThan(0);
    }
    expect(buildUserFields(null).find(field => field.key === 'font')!.value).toBe('默认字体');
  });

  it('lists contacts with IDs, role labels and avatars, skipping malformed rows', () => {
    const rows = buildContactRows(STATE);
    expect(rows.map(row => [row.id, row.nickname, row.roleLabel, row.avatar !== ''])).toEqual([
      ['xmn', '奈奈', '01', true],
      ['myl', '林深见露', '02', false],
    ]);
  });

  it('lists groups and describes members without altering the original strings/arrays', () => {
    const rows = buildGroupRows(STATE);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ id: 'g1', name: '高二(3)班' });
    expect(rows[0]!.membersLabel).toContain('主要成员 3 位：{{user}}、沐遇露、胡月月');
    expect(rows[0]!.membersLabel).toContain('其他成员：3班的其他老师和同学');
    expect(rows[1]!.membersLabel).toContain('其他成员：爸爸、妈妈');
  });

  it('builds the library: avatars/backgrounds/fonts/music/stickers with safe labels', () => {
    const library = buildLibrary(STATE);
    expect(library.avatars.map(item => item.label)).toEqual(['随机头像 1', '随机头像 2']);
    expect(library.backgrounds.map(item => item.url)).toEqual(['https://example.test/bg1.jpg', 'https://example.test/bg2.jpg']);
    expect(library.fonts.map(item => item.name)).toEqual(['LXGW WenKai', 'linja waso']);
    expect(library.music.map(item => [item.title, item.artist])).toEqual([
      ['dramatic', 'Cat & Calmell'],
      ['未命名曲目', ''],
    ]);
    expect(library.stickers.map(item => item.name)).toEqual(['小猫撒花', '委屈哭泣']);
  });

  it('handles missing or malformed state without throwing', () => {
    for (const bad of [null, undefined, 42, 'text', [], { profile: 'x', assets: 7 }]) {
      expect(buildContactRows(bad)).toEqual([]);
      expect(buildGroupRows(bad)).toEqual([]);
      const library = buildLibrary(bad);
      expect(library.avatars).toEqual([]);
      expect(library.backgrounds).toEqual([]);
      expect(library.fonts).toEqual([]);
      expect(library.music).toEqual([]);
      expect(library.stickers).toEqual([]);
      expect(buildUserFields(bad)).toHaveLength(8);
    }
  });
});
