import { describe, expect, it } from 'vitest';
import { buildMessageManagerViewModel } from '../src/modules/message-manager/view-model';

interface Rec {
  id: string;
  kind: 'private' | 'group';
  conversationName: string;
  sender: string;
  text: string;
  dateTime: string;
  time: string;
  unread?: boolean;
}

const RECORDS: Rec[] = [
  { id: '000226122323310001', kind: 'private', conversationName: '奈奈', sender: '奈奈', text: '晚上好，晚霞我也看到了。', dateTime: '2026-12-23 23:31:00', time: '23:31' },
  { id: '000226122323320001', kind: 'private', conversationName: '奈奈', sender: '奈奈', text: '谢谢你分享。', dateTime: '2026-12-23 23:32:00', time: '23:32', unread: true },
  { id: '000226122423530003', kind: 'group', conversationName: '高二(3)班', sender: 'みっげつ', text: '有人周五去唱歌吗？@林深见露', dateTime: '2026-12-24 23:53:00', time: '23:53' },
  { id: '000226122423540002', kind: 'group', conversationName: '高二(3)班', sender: '林深见露', text: '晚安啦 @奈奈', dateTime: '2026-12-24 23:54:00', time: '23:54', unread: true },
  { id: '000226122423580002', kind: 'private', conversationName: '林深见露', sender: '林深见露', text: 'Hello World，明天见。', dateTime: '2026-12-24 23:58:00', time: '23:58' },
];

function state(records: unknown[] = RECORDS): unknown {
  return { records, ignoredIds: [] };
}

describe('message manager view model · search & filters', () => {
  it('lists every record newest-first when no filter is active', () => {
    const model = buildMessageManagerViewModel(state());
    expect(model.readable).toBe(true);
    expect(model.filtered).toBe(false);
    expect(model.total).toBe(5);
    expect(model.matched).toBe(5);
    expect(model.hasMore).toBe(false);
    expect(model.rows.map(row => row.id)).toEqual([
      '000226122423580002', '000226122423540002', '000226122423530003', '000226122323320001', '000226122323310001',
    ]);
    expect(model.rows.map(row => row.unread)).toEqual([false, true, false, true, false]);
    expect(model.rows[0]!.timeLabel).toBe('2026-12-24 23:58');
  });

  it('searches message text, ignoring case and surrounding whitespace', () => {
    expect(buildMessageManagerViewModel(state(), 50, { query: '晚霞' }).matched).toBe(1);
    expect(buildMessageManagerViewModel(state(), 50, { query: '  hello world  ' }).rows.map(row => row.id)).toEqual(['000226122423580002']);
    expect(buildMessageManagerViewModel(state(), 50, { query: '   ' }).filtered).toBe(false);
  });

  it('searches conversation names and senders', () => {
    expect(buildMessageManagerViewModel(state(), 50, { query: '高二' }).rows.map(row => row.id)).toEqual(['000226122423540002', '000226122423530003']);
    // 林深见露 既是群聊发言人，也是私聊会话名。
    expect(buildMessageManagerViewModel(state(), 50, { query: '林深见露' }).rows.map(row => row.id)).toEqual(['000226122423580002', '000226122423540002', '000226122423530003']);
  });

  it('searches by message id fragment', () => {
    const model = buildMessageManagerViewModel(state(), 50, { query: '000226122323320001' });
    expect(model.rows.map(row => row.id)).toEqual(['000226122323320001']);
    expect(model.matched).toBe(1);
  });

  it('filters by private / group conversation kind', () => {
    expect(buildMessageManagerViewModel(state(), 50, { kind: 'private' }).rows.map(row => row.id)).toEqual([
      '000226122423580002', '000226122323320001', '000226122323310001',
    ]);
    expect(buildMessageManagerViewModel(state(), 50, { kind: 'group' }).matched).toBe(2);
    expect(buildMessageManagerViewModel(state(), 50, { kind: 'all' }).filtered).toBe(false);
  });

  it('filters unread only and combines it with other filters', () => {
    const unread = buildMessageManagerViewModel(state(), 50, { unreadOnly: true });
    expect(unread.filtered).toBe(true);
    expect(unread.rows.map(row => row.id)).toEqual(['000226122423540002', '000226122323320001']);
    expect(unread.total).toBe(5);

    expect(buildMessageManagerViewModel(state(), 50, { unreadOnly: true, kind: 'group' }).rows.map(row => row.id)).toEqual(['000226122423540002']);
    expect(buildMessageManagerViewModel(state(), 50, { query: '唱歌', kind: 'group' }).rows.map(row => row.id)).toEqual(['000226122423530003']);
    expect(buildMessageManagerViewModel(state(), 50, { query: '晚霞', kind: 'group' }).matched).toBe(0);
  });

  it('reports no matches cleanly while keeping total', () => {
    const none = buildMessageManagerViewModel(state(), 50, { query: '不存在的内容xyz' });
    expect(none.filtered).toBe(true);
    expect(none.total).toBe(5);
    expect(none.matched).toBe(0);
    expect(none.rows).toEqual([]);
    expect(none.hasMore).toBe(false);
    expect(none.readable).toBe(true);
  });

  it('applies the limit after filtering and sets hasMore from matched records', () => {
    const limited = buildMessageManagerViewModel(state(), 2);
    expect(limited.matched).toBe(5);
    expect(limited.rows).toHaveLength(2);
    expect(limited.hasMore).toBe(true);

    const filteredLimited = buildMessageManagerViewModel(state(), 2, { query: '晚安' });
    expect(filteredLimited.matched).toBe(1);
    expect(filteredLimited.rows).toHaveLength(1);
    expect(filteredLimited.hasMore).toBe(false);
  });

  it('handles empty / malformed module state safely', () => {
    const empty = buildMessageManagerViewModel({ records: [] }, 50, { query: 'x' });
    expect(empty).toMatchObject({ readable: true, total: 0, matched: 0, rows: [], hasMore: false, filtered: true });

    const broken = buildMessageManagerViewModel('bad-state');
    expect(broken.readable).toBe(false);
    expect(broken.rows).toEqual([]);
    expect(broken.total).toBe(0);
  });
});
