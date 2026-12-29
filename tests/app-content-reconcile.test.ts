import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ingestPhoneAppContentFromText,
  resetAppContentCaptureState,
  appContentFloorKey,
  APP_CONTENT_RESCAN_LIMIT,
} from '../src/app/app-content-capture';
import { phoneModules } from '../src/modules/registry';
import { phoneStore, stopStore } from '../src/app/store';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngest, PhoneAppResetSource } from '../src/modules/types';

function fakeState(): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '我', nickname: '我', avatar: '', roleCode: 0 }, contacts: [], groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as CardState;
}

interface FakeModuleState {
  appliedHashes: string[];
  items: Array<{ hash: string; title: string; floor: number | null; chatId: string }>;
}

const forumModule = phoneModules.find(module => module.id === 'forum')!;
let originalIngest: PhoneAppIngest | undefined;
let originalReset: PhoneAppResetSource | undefined;
let ingestCalls: Array<{ title: string; hash: string; floor: number | null; chatId: string }> = [];
let resetCalls: Array<{ chatId: string; floor: number; blockHashes: string[] }> = [];

function forumState(): FakeModuleState | undefined {
  return (phoneStore.state!.modules as Record<string, FakeModuleState | undefined>).forum;
}

function block(type: string, payload: Record<string, unknown>): string {
  return `<phone_${snakeType(type)}>${JSON.stringify(payload)}</phone_${snakeType(type)}>`;
}

beforeEach(() => {
  originalIngest = forumModule.ingest;
  originalReset = forumModule.resetSource;
  ingestCalls = [];
  resetCalls = [];
  forumModule.ingest = (state, data, ctx) => {
    const title = String((data as { title?: unknown }).title ?? '');
    if (ctx.type === 'forum' || ctx.type === 'dynamic') {
      ingestCalls.push({ title, hash: ctx.blockHash, floor: ctx.floor, chatId: ctx.chatId });
      const modules = state.modules as Record<string, unknown>;
      const current = (modules.forum as FakeModuleState | undefined) ?? { appliedHashes: [], items: [] };
      modules.forum = {
        appliedHashes: [...current.appliedHashes, ctx.blockHash],
        items: [...current.items, { hash: ctx.blockHash, title, floor: ctx.floor, chatId: ctx.chatId }],
      };
      return true;
    }
    return false;
  };
  forumModule.resetSource = (state, scope) => {
    resetCalls.push({ chatId: scope.chatId, floor: scope.floor, blockHashes: [...scope.blockHashes] });
    const modules = state.modules as Record<string, unknown>;
    const current = modules.forum as FakeModuleState | undefined;
    if (!current) return;
    modules.forum = {
      ...current,
      items: current.items.filter(item => !scope.blockHashes.includes(item.hash)),
    };
  };
  phoneStore.state = fakeState();
  phoneStore.character = null;
  resetAppContentCaptureState();
});

afterEach(() => {
  forumModule.ingest = originalIngest;
  forumModule.resetSource = originalReset;
  phoneStore.state = null;
  stopStore();
});

function snakeType(value: string): string {
  return value.replace(/([A-Z])/g, '_$1').toLowerCase();
}

describe('app content floor reconciliation', () => {
  it('rolls back the old blocks when the same chat+floor is regenerated with new content', () => {
    const first = ingestPhoneAppContentFromText(block('forum', { title: '第一版帖子' }), { chatId: 'chat-a', floor: 2 });
    expect(first.applied).toBe(1);
    expect(first.reset).toBe(0);
    const oldHash = ingestCalls[0]!.hash;

    const second = ingestPhoneAppContentFromText(block('forum', { title: '第二版帖子' }), { chatId: 'chat-a', floor: 2 });
    expect(second.reset).toBe(1);
    expect(second.applied).toBe(1);
    expect(resetCalls).toHaveLength(1);
    expect(resetCalls[0]).toEqual({ chatId: 'chat-a', floor: 2, blockHashes: [oldHash] });
    const state = forumState()!;
    expect(state.items.map(item => item.title)).toEqual(['第二版帖子']);
    // 旧哈希从模块 appliedHashes 移除（共享捕获器统一处理），新哈希重新写入。
    expect(state.appliedHashes).not.toContain(oldHash);
    expect(state.appliedHashes).toEqual([ingestCalls[1]!.hash]);
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    expect(capture.processed).toHaveLength(1);
    expect(capture.processed[0]).toContain('|2|forum|');
    expect(capture.floors[appContentFloorKey('chat-a', 2)].blocks).toHaveLength(1);
  });

  it('cleans up when the regenerated floor becomes plain text with no app blocks', () => {
    ingestPhoneAppContentFromText(block('forum', { title: '旧帖子' }), { chatId: 'c', floor: 4 });
    const result = ingestPhoneAppContentFromText('重新生成后只是普通剧情，没有手机内容。', { chatId: 'c', floor: 4 });
    expect(result.blocks).toBe(0);
    expect(result.reset).toBe(1);
    expect(resetCalls).toHaveLength(1);
    expect(forumState()!.items).toEqual([]);
    expect(forumState()!.appliedHashes).toEqual([]);
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    expect(capture.processed).toEqual([]);
    expect(capture.floors).toEqual({});
  });

  it('is a no-op when the same floor text is scanned again (rescan/render events)', () => {
    const text = block('forum', { title: '不变帖子' });
    ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 2 });
    const second = ingestPhoneAppContentFromText(text, { chatId: 'c', floor: 2 });
    expect(second.applied).toBe(0);
    expect(second.skipped).toBe(1);
    expect(second.reset).toBe(0);
    expect(resetCalls).toHaveLength(0);
    expect(ingestCalls).toHaveLength(1);
    expect(forumState()!.items).toHaveLength(1);
  });

  it('re-applies identical block content after it changed floor version (old hash stripped)', () => {
    // 文本改了（hash 变了）但块内容/块哈希没变：仍重新 ingest 一次，数据不重复。
    ingestPhoneAppContentFromText('第一版正文\n' + block('forum', { title: '同一块' }), { chatId: 'c', floor: 2 });
    const second = ingestPhoneAppContentFromText('第二版正文\n' + block('forum', { title: '同一块' }), { chatId: 'c', floor: 2 });
    expect(second.reset).toBe(1);
    expect(second.applied).toBe(1);
    expect(resetCalls).toHaveLength(1);
    // fake ingest 再追加一条；真实模块按数据身份合并，不会重复。
    expect(ingestCalls).toHaveLength(2);
    expect(forumState()!.appliedHashes).toEqual([ingestCalls[1]!.hash]);
  });

  it('handles a whole-floor content change that removes one type and keeps another', () => {
    const forumBlock = block('forum', { title: '要移除的帖子' });
    const dynamicBlock = block('dynamic', { title: '保留的动态' });
    ingestPhoneAppContentFromText(`${forumBlock}\n${dynamicBlock}`, { chatId: 'c', floor: 2 });
    expect(ingestCalls.map(call => call.title)).toEqual(['要移除的帖子', '保留的动态']);

    const dynamicBlock2 = block('dynamic', { title: '改写后的动态' });
    const result = ingestPhoneAppContentFromText(dynamicBlock2, { chatId: 'c', floor: 2 });
    expect(result.reset).toBe(2);
    expect(result.applied).toBe(1);
    expect(resetCalls).toHaveLength(1);
    expect(resetCalls[0]!.blockHashes).toHaveLength(2);
    expect(forumState()!.items.map(item => item.title)).toEqual(['改写后的动态']);
  });

  it('keeps blocks of another floor even when they share a block hash', () => {
    const sharedText = block('forum', { title: '跨层复用的同一块' });
    ingestPhoneAppContentFromText(sharedText, { chatId: 'c', floor: 2 });
    const sharedHash = ingestCalls[0]!.hash;
    ingestPhoneAppContentFromText(sharedText, { chatId: 'c', floor: 3 });
    // floor 3 的指纹是新的，但模块按 hash 去重（fake 这里再追加一次以便断言 appliedHashes 只有一个值）。
    expect(forumState()!.appliedHashes.filter(hash => hash === sharedHash)).toHaveLength(2);

    const oldFloor2Hash = sharedHash;
    const result = ingestPhoneAppContentFromText(block('forum', { title: 'floor2 的新版本' }), { chatId: 'c', floor: 2 });
    expect(result.reset).toBe(1);
    // sharedHash 仍归 floor 3 所有 → 不从模块 appliedHashes 移除。
    expect(forumState()!.appliedHashes).toContain(oldFloor2Hash);
    expect(resetCalls[0]!.blockHashes).toEqual([oldFloor2Hash]);
  });

  it('does not reconcile floors from another chat', () => {
    ingestPhoneAppContentFromText(block('forum', { title: '聊天A的帖子' }), { chatId: 'chat-a', floor: 2 });
    const result = ingestPhoneAppContentFromText(block('forum', { title: '聊天B的帖子' }), { chatId: 'chat-b', floor: 2 });
    expect(result.reset).toBe(0);
    expect(resetCalls).toHaveLength(0);
    expect(forumState()!.items.map(item => item.title)).toEqual(['聊天A的帖子', '聊天B的帖子']);
  });

  it('never reconciles when the floor is unknown (floor null) and keeps the legacy fingerprint behaviour', () => {
    const text = block('forum', { title: '未知楼层' });
    ingestPhoneAppContentFromText(text, { chatId: 'c' });
    const second = ingestPhoneAppContentFromText(text, { chatId: 'c' });
    expect(second.skipped).toBe(1);
    expect(resetCalls).toHaveLength(0);
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    expect(capture.floors).toEqual({});
    expect(capture.processed[0]).toContain('|x|forum|');
  });

  it('migrates legacy processed fingerprints: a changed legacy floor gets rolled back, an unchanged one only gets a ledger', () => {
    // 模拟 0.2.0 的旧状态：只有 processed 指纹，没有 floors 账本。
    const oldText = block('forum', { title: '旧版遗留帖子' });
    ingestPhoneAppContentFromText(oldText, { chatId: 'legacy', floor: 2 });
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    delete capture.floors;
    const oldHash = ingestCalls[0]!.hash;
    // 同样的正文再回扫：不触发撤销，只补账本。
    const same = ingestPhoneAppContentFromText(oldText, { chatId: 'legacy', floor: 2 });
    expect(same.reset).toBe(0);
    expect(resetCalls).toHaveLength(0);
    const captureAfterSame = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    expect(captureAfterSame.floors[appContentFloorKey('legacy', 2)].blocks).toHaveLength(1);
    // 把账本再删掉，模拟带旧指纹的楼层被重新生成成不同内容。
    delete captureAfterSame.floors;
    const changed = ingestPhoneAppContentFromText(block('forum', { title: '新版遗留帖子' }), { chatId: 'legacy', floor: 2 });
    expect(changed.reset).toBe(1);
    expect(resetCalls).toHaveLength(1);
    expect(resetCalls[0]!.blockHashes).toEqual([oldHash]);
    expect(forumState()!.items.map(item => item.title)).toEqual(['新版遗留帖子']);
  });

  it('legacy floor rewritten to plain text is cleared via derived processed ledger', () => {
    const oldText = block('forum', { title: '旧版纯文字残留' });
    ingestPhoneAppContentFromText(oldText, { chatId: 'legacy', floor: 5 });
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    delete capture.floors;
    const result = ingestPhoneAppContentFromText('改成纯文本', { chatId: 'legacy', floor: 5 });
    expect(result.reset).toBe(1);
    expect(resetCalls).toHaveLength(1);
    expect(forumState()!.items).toEqual([]);
  });

  it('records multiple blocks of the same type on one floor and re-ingests all after regeneration', () => {
    const a = block('forum', { title: '同层第一个论坛块' });
    const b = block('forum', { title: '同层第二个论坛块' });
    const first = ingestPhoneAppContentFromText(`${a}\n${b}`, { chatId: 'c', floor: 2 });
    expect(first.applied).toBe(2);
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    expect(capture.floors[appContentFloorKey('c', 2)].blocks).toHaveLength(2);
    // 只改第二块的内容：第一块 hash 仍在正文里，但 resetSource 会清整层旧数据后重放两块。
    const b2 = block('forum', { title: '同层第二个论坛块（改）' });
    const second = ingestPhoneAppContentFromText(`${a}\n${b2}`, { chatId: 'c', floor: 2 });
    expect(second.reset).toBe(2);
    expect(second.applied).toBe(2);
    expect(forumState()!.items.map(item => item.title)).toEqual(['同层第一个论坛块', '同层第二个论坛块（改）']);
  });

  it('treats invalid and unhandled blocks in a changed floor as absent without crashing', () => {
    ingestPhoneAppContentFromText(block('forum', { title: '旧帖' }), { chatId: 'c', floor: 2 });
    const result = ingestPhoneAppContentFromText(
      ['<phone_forum>{bad json</phone_forum>', '<phone_unknown_x>{"a":1}</phone_unknown_x>'].join('\n'),
      { chatId: 'c', floor: 2 },
    );
    expect(result.invalid).toBe(1);
    expect(result.unhandled).toBe(1);
    expect(result.reset).toBe(1);
    expect(forumState()!.items).toEqual([]);
  });

  it('isolates resetSource errors: other hooks and new ingests still run', () => {
    ingestPhoneAppContentFromText(block('forum', { title: '旧帖' }), { chatId: 'c', floor: 2 });
    forumModule.resetSource = () => {
      throw new Error('reset boom');
    };
    const result = ingestPhoneAppContentFromText(block('forum', { title: '新帖' }), { chatId: 'c', floor: 2 });
    expect(result.errors.some(error => error.includes('reset:forum: reset boom'))).toBe(true);
    expect(result.applied).toBe(1);
    expect(forumState()!.items.map(item => item.title)).toContain('新帖');
  });

  it('does not call any hook for a brand-new pure-text floor', () => {
    const result = ingestPhoneAppContentFromText('全新的普通剧情。', { chatId: 'c', floor: 7 });
    expect(result.blocks).toBe(0);
    expect(result.reset).toBe(0);
    expect(resetCalls).toHaveLength(0);
    const capture = (phoneStore.state!.modules as Record<string, any>)['app-content'];
    expect(capture.floors).toEqual({});
  });

  it('exports the rescan limit unchanged', () => {
    expect(APP_CONTENT_RESCAN_LIMIT).toBe(30);
  });
});
