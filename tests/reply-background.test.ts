import { expect, it, vi, afterEach } from 'vitest';
import { readReplyBackground } from '../src/platform/reply-background';

afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });

it('沿用楼层、角色过滤和标签过滤，读取主书和附加书的手机标签', async () => {
  localStorage.setItem('phone_other_settings', JSON.stringify({ formatGuide: 'test', historyConfig: {
    includeUser: false, includeSystem: false, maxMessages: 1,
    tagFilters: [{ mode: 'remove', startTag: '<x>', endTag: '</x>', enabled: true }],
  } }));
  const scan = vi.fn(async () => ({ worldInfoString: '常驻背景' }));
  const host = {
    chat: [{mes:'旧楼'}, {mes:'剧情<x>过滤掉</x>'}, {mes:'用户楼',is_user:true}, {mes:'系统楼',is_system:true}],
    getWorldInfoPrompt: scan,
    loadWorldInfo: async (name: string) => ({ entries: {
      0: { uid: 0, comment: '<人物|小白>', content: name + '设定', disable: true },
      1: { uid: 1, comment: '<页面|群聊>', content: '其他页面', disable: true },
    }}),
  };
  vi.stubGlobal('SillyTavern', { getContext: () => host });
  vi.stubGlobal('TavernHelper', { getCharLorebooks: () => ({ primary: '主书', additional: ['副书'] }) });
  const prompt = await readReplyBackground(['你好'], '私聊', ['小白']);
  expect(scan).toHaveBeenCalledWith(['你好','剧情'], 8192, true);
  for (const text of ['主书设定','副书设定','常驻背景','剧情']) expect(prompt).toContain(text);
  expect(prompt).not.toMatch(/其他页面|过滤掉|用户楼|系统楼|旧楼/);
});
