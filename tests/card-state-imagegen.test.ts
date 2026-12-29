import { describe, expect, it } from 'vitest';
import { createInitialCardState } from '../src/core/card-state';

/** 0.2.5：旧版绘图配置里的按人物 imageGen 覆盖，迁移进新状态时不再丢失。 */
describe('card-state · 旧人物绘图覆盖迁移（0.2.5）', () => {
  it('保留 user.imageGen 与 contacts[].imageGen 的已知字段', () => {
    const character: any = {
      avatar: 'demo.png',
      data: {
        extensions: {
          tavern_helper: {
            variables: {
              phone_data: {
                user: {
                  name: '我',
                  imageGen: { traitsOverrideEnabled: true, traitsTags: 'long hair', traitsNatural: '黑色长发', referenceImageEnabled: false, referenceImage: '' },
                },
                characters: [
                  {
                    id: 'c1', name: '甲', nickname: '甲甲', roleCode: 1,
                    imageGen: { traitsOverrideEnabled: true, traitsTags: '', traitsNatural: '短发', referenceImageEnabled: true, referenceImage: 'data:image/png;base64,AAA', updatedAt: 123, ignored: 'x' },
                  },
                  { id: 'c2', name: '乙', nickname: '乙乙' },
                ],
                groups: [],
                randomAvatars: [], backgrounds: [], music: [], fonts: [],
                map: { name: '城', districts: [] },
              },
            },
          },
        },
      },
    };
    const state = createInitialCardState(character, 1000);
    expect(state.profile.user.imageGen).toEqual({
      traitsOverrideEnabled: true, traitsTags: 'long hair', traitsNatural: '黑色长发', referenceImageEnabled: false, referenceImage: '',
    });
    expect(state.profile.contacts[0]!.imageGen).toEqual({
      traitsOverrideEnabled: true, traitsTags: '', traitsNatural: '短发', referenceImageEnabled: true, referenceImage: 'data:image/png;base64,AAA', updatedAt: 123,
    });
    expect('ignored' in (state.profile.contacts[0]!.imageGen as any)).toBe(false);
    expect(state.profile.contacts[1]!.imageGen).toBeUndefined();
  });

  it('旧卡没有 imageGen / imageGen 结构不对时保持 undefined，不抛错', () => {
    const character: any = {
      avatar: 'demo.png',
      data: { extensions: { tavern_helper: { variables: { phone_data: { user: { name: '我', imageGen: 'bad' }, characters: [{ name: '甲', imageGen: null }] } } } } },
    };
    const state = createInitialCardState(character, 1000);
    expect(state.profile.user.imageGen).toBeUndefined();
    expect(state.profile.contacts[0]!.imageGen).toBeUndefined();
  });
});
