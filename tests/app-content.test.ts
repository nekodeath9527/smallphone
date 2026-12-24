import { describe, expect, it } from 'vitest';
import {
  parsePhoneAppAttributes,
  parsePhoneAppBlocks,
  stableContentHash,
  toStringList,
} from '../src/core/app-content';

describe('phone app content parser', () => {
  it('extracts a JSON phone_module block with attributes', () => {
    const text = [
      '剧情结束。',
      '<phone_module type="forum" character="月月" timestamp="1766500000000">',
      '{"pinned":[{"title":"二中中秋日祭","author":"官方公告"}],"nearby":[]}',
      '</phone_module>',
      '后面的正文。',
    ].join('\n');
    const blocks = parsePhoneAppBlocks(text);
    expect(blocks).toHaveLength(1);
    const block = blocks[0]!;
    expect(block.tag).toBe('phone_module');
    expect(block.type).toBe('forum');
    expect(block.attrs).toEqual({ type: 'forum', character: '月月', timestamp: '1766500000000' });
    expect(block.data).toEqual({ pinned: [{ title: '二中中秋日祭', author: '官方公告' }], nearby: [] });
    expect(block.error).toBeNull();
    expect(block.hash).toMatch(/^[0-9a-f]{8}$/);
  });

  it('parses the legacy YAML payload with code fences', () => {
    const text = [
      '<phone_module type="dynamic">',
      '```yaml',
      'posts:',
      '  - name: 月月',
      '    content: 晚自习的空档看到了橘粉色的晚霞，今天也辛苦啦。',
      '    likes: 12',
      '    comments:',
      '      - name: 张鹏',
      '        c: 好漂亮',
      '```',
      '</phone_module>',
    ].join('\n');
    const [block] = parsePhoneAppBlocks(text);
    expect(block?.data).toMatchObject({ posts: [{ name: '月月', likes: 12, comments: [{ name: '张鹏', c: '好漂亮' }] }] });
  });

  it('accepts the phone_app alias, single quotes and unquoted attributes', () => {
    const text = `<phone_app type='email' character=月月>{"emails":[{"sender":"胡月月","subject":"晚安"}]}</phone_app>`;
    const blocks = parsePhoneAppBlocks(text);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]!.tag).toBe('phone_app');
    expect(blocks[0]!.type).toBe('email');
    expect(blocks[0]!.attrs.character).toBe('月月');
    expect(blocks[0]!.data?.emails).toHaveLength(1);
  });

  it('keeps malformed or missing-type blocks as invalid entries without throwing', () => {
    const text = [
      '<phone_module type="calendar">{not valid json or yaml: [</phone_module>',
      '<phone_module>{"a":1}</phone_module>',
      '<phone_module type="forum">[]</phone_module>',
      '<phone_module type="forum">{"unclosed":true}',
    ].join('\n');
    const blocks = parsePhoneAppBlocks(text);
    expect(blocks).toHaveLength(3);
    expect(blocks.every(block => block.data === null)).toBe(true);
    expect(blocks[0]!.error).toBeTruthy();
    expect(blocks[1]!.error).toMatch(/type/i);
    expect(blocks[2]!.error).toMatch(/object/i);
  });

  it('ignores plain prose and incomplete fragments', () => {
    expect(parsePhoneAppBlocks('没有内容块')).toEqual([]);
    expect(parsePhoneAppBlocks('文字提到 <phone_module type="forum"> 但没有闭合')).toEqual([]);
    expect(parsePhoneAppBlocks('')).toEqual([]);
  });

  it('hashes the same normalized content to the same fingerprint', () => {
    const a = '<phone_module type="forum">{"a":1,"b":2}</phone_module>';
    const b = '<phone_module type="forum">  {\n "a":1,\n "b":2\n}  </phone_module>';
    expect(parsePhoneAppBlocks(a)[0]!.hash).toBe(parsePhoneAppBlocks(b)[0]!.hash);
    expect(stableContentHash('x')).toBe(stableContentHash('x'));
    expect(stableContentHash('x')).not.toBe(stableContentHash('y'));
  });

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

  it('accepts a JSON fence inside the block', () => {
    const text = '<phone_module type="map">```json\n{"mapName":"海滨市·二中周边","locations":[]}\n```</phone_module>';
    const [block] = parsePhoneAppBlocks(text);
    expect(block?.data?.mapName).toBe('海滨市·二中周边');
  });
});
