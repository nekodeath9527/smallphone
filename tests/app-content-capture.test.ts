import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ingestPhoneAppContentFromText,
  resetAppContentCaptureState,
} from '../src/app/app-content-capture';
import { phoneModules } from '../src/modules/registry';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngest } from '../src/modules/types';

function fakeState(): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as CardState;
}

const forumModule = phoneModules.find(module => module.id === 'forum')!;
let originalIngest: PhoneAppIngest | undefined;
let calls: Array<{
  type: string;
  data: Record<string, unknown>;
  floor: number | null;
  hash: string;
  attrs: Record<string, string>;
  timestamp: number;
}> = [];

beforeEach(() => {
  originalIngest = forumModule.ingest;
  calls = [];
  forumModule.ingest = (state, data, ctx) => {
    if (ctx.type !== 'forum') return false;
    calls.push({ type: ctx.type, data, floor: ctx.floor, hash: ctx.blockHash, attrs: ctx.attrs, timestamp: ctx.timestamp });
    const modules = state.modules as Record<string, unknown>;
    const current = (modules.forum as { posts?: unknown[] } | undefined) ?? {};
    modules.forum = { ...current, posts: [...(Array.isArray(current.posts) ? current.posts : []), { title: String(data.title ?? '') }] };
    return true;
  };
  phoneStore.state = fakeState();
  phoneStore.character = null;
  resetAppContentCaptureState();
});

afterEach(() => {
  forumModule.ingest = originalIngest;
  phoneStore.state = null;
  stopStore();
});

describe('app content capture', () => {
  it('dispatches a parsed block to the owning module and persists a processed fingerprint', () => {
    const result = ingestPhoneAppContentFromText(
      '<phone_module type="forum" timestamp="1766500000000">{"title":"二中后门的猫咖开张了","author":"月月"}</phone_module>',
      { chatId: 'chat-a', floor: 3 },
    );
    expect(result.blocks).toBe(1);
    expect(result.applied).toBe(1);
    expect(result.appliedTypes).toEqual(['forum']);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ type: 'forum', floor: 3 });
    expect(calls[0]!.data.title).toBe('二中后门的猫咖开张了');
    const modules = phoneStore.state!.modules as Record<string, { processed?: string[] }>;
    expect(modules['app-content']!.processed).toHaveLength(1);
  });

  it('is idempotent for the same floor/chat/block even when called again', () => {
    const text = '<phone_module type="forum">{"title":"重复不应该入库"}</phone_module>';
    const first = ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 2 });
    const second = ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 2 });
    expect(first.applied).toBe(1);
    expect(second.applied).toBe(0);
    expect(second.skipped).toBe(1);
    expect(calls).toHaveLength(1);
    expect((phoneStore.state!.modules.forum as { posts: unknown[] }).posts).toHaveLength(1);
  });

  it('treats identical content in another floor or chat as a new block', () => {
    const text = '<phone_module type="forum">{"title":"同一内容不同楼层"}</phone_module>';
    ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 2 });
    ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 3 });
    ingestPhoneAppContentFromText(text, { chatId: 'd', floor: 2 });
    expect(calls).toHaveLength(3);
    expect((phoneStore.state!.modules['app-content'] as { processed: string[] }).processed).toHaveLength(3);
  });

  it('counts invalid and unhandled blocks without crashing or marking handled', () => {
    const text = [
      '<phone_module type="forum">{bad: [}</phone_module>',
      '<phone_module type="unknown-application">{"x":1}</phone_module>',
      '<phone_module type="forum">{"title":"正常帖子"}</phone_module>',
    ].join('\n');
    const result = ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 1 });
    expect(result.blocks).toBe(3);
    expect(result.invalid).toBe(1);
    expect(result.unhandled).toBe(1);
    expect(result.applied).toBe(1);
    expect(calls).toHaveLength(1);
    // Only the handled fingerprint is retained, so an unhandled type could be handled later.
    expect((phoneStore.state!.modules['app-content'] as { processed: string[] }).processed).toHaveLength(1);
  });

  it('returns an empty result without state or blocks', () => {
    const noStateResult = ingestPhoneAppContentFromText('<phone_module type="forum">{"title":"x"}</phone_module>', { chatId: 'c' });
    // phoneStore.state exists in this test; assert the normal no-block path instead.
    expect(noStateResult.applied).toBe(1);
    const empty = ingestPhoneAppContentFromText('普通正文，没有手机应用内容。', { chatId: 'c' });
    expect(empty).toMatchObject({ blocks: 0, applied: 0, invalid: 0 });
    phoneStore.state = null;
    const missing = ingestPhoneAppContentFromText('<phone_module type="forum">{"title":"x"}</phone_module>', { chatId: 'c' });
    expect(missing).toMatchObject({ applied: 0, blocks: 0 });
  });

  it('passes attributes and timestamp through the ingest context', () => {
    ingestPhoneAppContentFromText(
      '<phone_module type="forum" character="月月" timestamp="1766500000000">{"title":"带属性"}</phone_module>',
      { chatId: 'x', floor: 9 },
    );
    expect(calls).toHaveLength(1);
    expect(calls[0]!.attrs.character).toBe('月月');
    expect(calls[0]!.timestamp).toBe(1766500000000);
    expect(calls[0]!.floor).toBe(9);
  });
});
