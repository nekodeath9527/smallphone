import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { phoneStore, stopStore } from '../src/app/store';
import { resetTransientMessages, resolveConversationByName } from '../src/modules/messages/service';

function freshCard(): void {
  phoneStore.state = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '', avatar: '', roleCode: 0 },
      contacts: [
        { id: 'a', name: '汐绵奈', nickname: '奈奈', avatar: 'https://example.test/a.jpg', roleCode: 1 },
        { id: 'b', name: '林深见露', nickname: '', avatar: '', roleCode: 2 },
      ],
      groups: [
        { id: 'g1', name: '高二(3)班', avatar: 'https://example.test/g.jpg', mainMembers: [], otherMembers: '' },
      ],
    },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as typeof phoneStore.state;
}

describe('resolveConversationByName (message manager → chat jump)', () => {
  beforeEach(() => {
    resetTransientMessages();
    freshCard();
  });
  afterEach(() => {
    stopStore();
    phoneStore.state = null;
  });

  it('finds private chats by nickname or title', () => {
    const byNickname = resolveConversationByName('奈奈');
    expect(byNickname).toMatchObject({ kind: 'private', name: '奈奈', title: '奈奈' });
    expect(byNickname?.avatar).toBe('https://example.test/a.jpg');
    // 昵称为空时 name 回退到本名。
    expect(resolveConversationByName('林深见露')).toMatchObject({ kind: 'private', name: '林深见露', title: '林深见露' });
  });

  it('finds group chats and rejects unknown / empty names', () => {
    expect(resolveConversationByName('高二(3)班')).toMatchObject({ kind: 'group', name: '高二(3)班' });
    expect(resolveConversationByName('不存在的聊天')).toBeNull();
    expect(resolveConversationByName('')).toBeNull();
    expect(resolveConversationByName(null)).toBeNull();
    expect(resolveConversationByName(undefined)).toBeNull();
  });

  it('returns null safely when no card state is loaded', () => {
    phoneStore.state = null;
    expect(resolveConversationByName('奈奈')).toBeNull();
  });
});
