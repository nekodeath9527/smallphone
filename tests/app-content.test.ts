/**
 * V0.2 手机 App 内容块解析测试：
 * - parsePhoneAppBlocks：新协议 phone_* 标签（JSON 为主，YAML 容错），旧标签不再解析；
 * - parseLegacyPhoneModuleBlocks：显示层专用，旧 phone_module / phone_app 只读兼容。
 */
import { describe, expect, it } from 'vitest';
import {
  parsePhoneAppAttributes,
  parsePhoneAppBlocks,
  parseLegacyPhoneModuleBlocks,
  stableContentHash,
  toStringList,
} from '../src/core/app-content';

describe('phone app content parser · V0.2 新协议（parsePhoneAppBlocks）', () => {
  it('解析 <phone_forum> JSON 块，type 由标签名映射，无属性', () => {
    const text = [
      '剧情结束。',
      '<phone_forum>',
      '{"pinned":[{"title":"二中中秋日祭","author":"官方公告"}],"nearby":[]}',
      '</phone_forum>',
      '后面的正文。',
    ].join('\n');
    const blocks = parsePhoneAppBlocks(text);
    expect(blocks).toHaveLength(1);
    const block = blocks[0]!;
    expect(block.tag).toBe('phone_forum');
    expect(block.type).toBe('forum');
    expect(block.attrs).toEqual({});
    expect(block.data).toEqual({ pinned: [{ title: '二中中秋日祭', author: '官方公告' }], nearby: [] });
    expect(block.error).toBeNull();
    expect(block.hash).toMatch(/^[0-9a-f]{8}$/);
  });

  it('映射表：forum_post/forum_comment/forum_reply/dynamic_home/live_list/plot_characters 等全部按规范映射', () => {
    const cases: Array<[string, string]> = [
      ['phone_forum_post', 'forumPost'],
      ['phone_forum_comment', 'forumComment'],
      ['phone_forum_reply', 'forumReply'],
      ['phone_dynamic', 'dynamic'],
      ['phone_dynamic_home', 'dynamicHome'],
      ['phone_dynamic_reply', 'dynamicReply'],
      ['phone_live_list', 'liveList'],
      ['phone_live', 'live'],
      ['phone_music', 'music'],
      ['phone_call', 'call'],
      ['phone_listen_together', 'listenTogether'],
      ['phone_calendar', 'calendar'],
      ['phone_diary', 'diary'],
      ['phone_email', 'email'],
      ['phone_browser', 'browser'],
      ['phone_map', 'map'],
      ['phone_plot_characters', 'plot_characters'],
      ['phone_camera', 'camera'],
    ];
    for (const [tag, expected] of cases) {
      const block = parsePhoneAppBlocks(`<${tag}>{"ok":1}</${tag}>`)[0]!;
      expect(block.tag, tag).toBe(tag);
      expect(block.type, tag).toBe(expected);
      expect(block.data).toEqual({ ok: 1 });
    }
  });

  it('YAML 内容容错解析（新协议教 JSON；AI 偶发 YAML 不丢数据）', () => {
    const text = [
      '<phone_dynamic>',
      '```yaml',
      'posts:',
      '  - name: 月月',
      '    content: 晚自习的空档看到了橘粉色的晚霞，今天也辛苦啦。',
      '    likes: 12',
      '    comments:',
      '      - name: 张鹏',
      '        c: 好漂亮',
      '```',
      '</phone_dynamic>',
    ].join('\n');
    const [block] = parsePhoneAppBlocks(text);
    expect(block?.data).toMatchObject({ posts: [{ name: '月月', likes: 12, comments: [{ name: '张鹏', c: '好漂亮' }] }] });
  });

  it('未知 phone_* 标签：data=null、error=null（捕获忽略，不猜类型）', () => {
    const blocks = parsePhoneAppBlocks('<phone_zzz>{"x":1}</phone_zzz>');
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.type).toBe('');
    expect(blocks[0]!.data).toBeNull();
    expect(blocks[0]!.error).toBeNull();
  });

  it('坏块保留为 invalid 条目；未闭合残片与 phone_message 不进本解析器', () => {
    const text = [
      '<phone_calendar>{not valid json or yaml: [</phone_calendar>',
      '<phone_forum>[]</phone_forum>',
      '<phone_forum>{"unclosed":true}',
      '<phone_message>私聊:0001 时间:21:34</phone_message>',
    ].join('\n');
    const blocks = parsePhoneAppBlocks(text);
    // 只认闭合标签：未闭合残片与 phone_message 都不出现。
    expect(blocks).toHaveLength(2);
    expect(blocks.every(block => block.data === null)).toBe(true);
    expect(blocks[0]!.error).toBeTruthy();
    expect(blocks[1]!.error).toMatch(/object/i);
  });

  it('忽略普通正文与未闭合残片；旧 phone_module 不再解析（§6）', () => {
    expect(parsePhoneAppBlocks('没有内容块')).toEqual([]);
    expect(parsePhoneAppBlocks('文字提到 <phone_forum> 但没有闭合')).toEqual([]);
    expect(parsePhoneAppBlocks('<phone_module type="forum">{"a":1}</phone_module>')).toEqual([]);
    expect(parsePhoneAppBlocks("'<phone_app type=\\'email\\'>{\"emails\":[]}</phone_app>'".replace(/'/g, ''))).toEqual([]);
    expect(parsePhoneAppBlocks('')).toEqual([]);
  });

  it('hashes the same normalized content to the same fingerprint', () => {
    const a = '<phone_forum>{"a":1,"b":2}</phone_forum>';
    const b = '<phone_forum>  {\n "a":1,\n "b":2\n}  </phone_forum>';
    expect(parsePhoneAppBlocks(a)[0]!.hash).toBe(parsePhoneAppBlocks(b)[0]!.hash);
    expect(stableContentHash('x')).toBe(stableContentHash('x'));
    expect(stableContentHash('x')).not.toBe(stableContentHash('y'));
  });

  it('accepts a JSON fence inside the block', () => {
    const text = '<phone_map>```json\n{"mapName":"海滨市·二中周边","locations":[]}\n```</phone_map>';
    const [block] = parsePhoneAppBlocks(text);
    expect(block?.data?.mapName).toBe('海滨市·二中周边');
  });
});

describe('legacy parser · 旧格式显示兼容（parseLegacyPhoneModuleBlocks，仅显示层使用）', () => {
  it('旧 phone_module JSON 带属性（type 由属性表达）', () => {
    const text = [
      '剧情结束。',
      '<phone_module type="forum" character="月月" timestamp="1766500000000">',
      '{"pinned":[{"title":"二中中秋日祭","author":"官方公告"}],"nearby":[]}',
      '</phone_module>',
      '后面的正文。',
    ].join('\n');
    const blocks = parseLegacyPhoneModuleBlocks(text);
    expect(blocks).toHaveLength(1);
    const block = blocks[0]!;
    expect(block.tag).toBe('phone_module');
    expect(block.type).toBe('forum');
    expect(block.attrs).toEqual({ type: 'forum', character: '月月', timestamp: '1766500000000' });
    expect(block.data).toEqual({ pinned: [{ title: '二中中秋日祭', author: '官方公告' }], nearby: [] });
  });

  it('旧 YAML + 代码围栏兼容', () => {
    const text = [
      '<phone_module type="dynamic">',
      '```yaml',
      'posts:',
      '  - name: 月月',
      '    content: 晚自习的空档看到了橘粉色的晚霞。',
      '```',
      '</phone_module>',
    ].join('\n');
    const [block] = parseLegacyPhoneModuleBlocks(text);
    expect(block?.data).toMatchObject({ posts: [{ name: '月月' }] });
  });

  it('phone_app 别名、单引号与无引号属性', () => {
    const text = `<phone_app type='email' character=月月>{"emails":[{"sender":"胡月月","subject":"晚安"}]}</phone_app>`;
    const blocks = parseLegacyPhoneModuleBlocks(text);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.tag).toBe('phone_app');
    expect(blocks[0]!.type).toBe('email');
    expect(blocks[0]!.attrs.character).toBe('月月');
    expect(blocks[0]!.data?.emails).toHaveLength(1);
  });

  it('坏块：missing type / 缺 type / 根不是对象 / 未闭合', () => {
    const text = [
      '<phone_module type="calendar">{not valid json or yaml: [</phone_module>',
      '<phone_module>{"a":1}</phone_module>',
      '<phone_module type="forum">[]</phone_module>',
      '<phone_module type="forum">{"unclosed":true}',
    ].join('\n');
    const blocks = parseLegacyPhoneModuleBlocks(text);
    expect(blocks).toHaveLength(3);
    expect(blocks.every(block => block.data === null)).toBe(true);
    expect(blocks[0]!.error).toBeTruthy();
    expect(blocks[1]!.error).toMatch(/type/i);
    expect(blocks[2]!.error).toMatch(/object/i);
  });
});

describe('shared helpers', () => {
  it('extracts attributes regardless of order and lowercases keys', () => {
    expect(parsePhoneAppAttributes(' Character="月月" TYPE=forum data-x=\'1\'')).toEqual({
      character: '月月', type: 'forum', 'data-x': '1',
    });
  });

  it('normalizes mixed string/object lists and drops empties', () => {
    expect(toStringList(['月月', ' ', { name: '张鹏' }, { title: '标题' }, { c: '正文' }, null, 12])).toEqual([
      '月月', '张鹏', '标题', '正文',
    ]);
    expect(toStringList({ name: '单人' })).toEqual(['单人']);
    expect(toStringList(undefined)).toEqual([]);
  });
});
