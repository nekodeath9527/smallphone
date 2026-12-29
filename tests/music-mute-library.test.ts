/**
 * 音乐 · 一键静音 / 移除与恢复曲目 / 一起听候选人合并（0.2.4 新增能力）。
 *
 * 对齐旧版 V6.19 音乐页：
 * - 音量键是「静音 / 取消静音」（旧 store 里 `Z(v)` 直接改 volume，UI 上是音量状态切换）；
 * - 「邀请一起听」联系人列表来自 `phone_data.characters`（= 新版电话模块联系人）；
 * - 旧版没有「移除歌曲」，新版曲库由卡 + AI 合并，需要能隐藏并恢复。
 */
import { describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { ingestMusic } from '../src/modules/music/ingest';
import {
  DEFAULT_MUSIC_VOLUME,
  buildInviteCandidates,
  buildMusicViewModel,
  createInitialMusicState,
  normalizeMusicState,
  readCardMusicTracks,
  removeMusicTrack,
  restoreMusicTrack,
  setMusicVolume,
  toggleMusicFavorite,
  toggleMusicMute,
  type MusicState,
} from '../src/modules/music/view-model';
import type { PhoneAppIngestContext } from '../src/modules/types';

const CARD_MUSIC = [
  { url: 'https://files.catbox.moe/aaa111.mp3', artist: 'Cat & Calmell', title: 'dramatic' },
  { url: 'https://files.catbox.moe/bbb222.mp3', artist: '8bite,Dyrox', title: 'frozen heart' },
  { url: 'https://files.catbox.moe/ccc333.mp3', artist: 'Cafuné', title: 'Tek It' },
];

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: '[EMAIL_1bd15e21]', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: '[EMAIL_8fbfbe3e]', roleCode: 2 },
];

function makeCard(moduleState?: unknown, extra: {
  music?: unknown;
  contacts?: unknown;
  phoneContacts?: unknown;
} = {}): CardState {
  const card = {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '我', nickname: '', avatar: '', roleCode: 0 },
      contacts: (extra.contacts ?? CONTACTS) as never,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: (extra.music ?? CARD_MUSIC) as never, fonts: [], stickers: [], map: {} },
    modules: moduleState === undefined ? {} : { music: moduleState },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as CardState;
  if (extra.phoneContacts !== undefined) {
    (card.modules as Record<string, unknown>).phone = { contacts: extra.phoneContacts };
  }
  return card;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'music',
    attrs: {},
    chatId: 'chat-1',
    floor: 4,
    messageHash: 'msg-hash',
    blockHash: 'music-block-1',
    timestamp: 1_766_530_000_000,
    ...overrides,
  };
}

function musicState(card: CardState): MusicState {
  return normalizeMusicState(card.modules.music);
}

describe('音乐 · 一键静音 / 恢复音量', () => {
  it('toggles between muted (0) and the previous volume, and persists mutedVolume', () => {
    let state = createInitialMusicState(100);
    expect(state.volume).toBe(DEFAULT_MUSIC_VOLUME);

    state = toggleMusicMute(state, 200);
    expect(state.volume).toBe(0);
    expect(state.mutedVolume).toBe(DEFAULT_MUSIC_VOLUME);

    state = toggleMusicMute(state, 300);
    expect(state.volume).toBe(DEFAULT_MUSIC_VOLUME);
    expect(state.mutedVolume).toBe(0);

    // 自定义音量 → 静音 → 恢复原值
    state = setMusicVolume(state, 0.35, 400);
    state = toggleMusicMute(state, 500);
    expect(state.volume).toBe(0);
    expect(state.mutedVolume).toBe(0.35);
    expect(toggleMusicMute(state, 600).volume).toBe(0.35);
  });

  it('restores to the default volume when there is no remembered level', () => {
    // 静音但没记 mutedVolume（例如旧存档或手工把音量拖到 0）
    const silent = normalizeMusicState({ volume: 0 }, 100);
    expect(silent.volume).toBe(0);
    expect(silent.mutedVolume).toBe(0);
    const restored = toggleMusicMute(silent, 200);
    expect(restored.volume).toBe(DEFAULT_MUSIC_VOLUME);
    expect(restored.mutedVolume).toBe(0);
  });

  it('dragging the slider above 0 clears the mute memory; view model reports muted', () => {
    let state = toggleMusicMute(createInitialMusicState(100), 200);
    expect(buildMusicViewModel(makeCard(state)).muted).toBe(true);
    state = setMusicVolume(state, 0.5, 300);
    expect(state.mutedVolume).toBe(0);
    expect(buildMusicViewModel(makeCard(state)).muted).toBe(false);
    // 静音且没有记忆 → 也算静音态
    expect(buildMusicViewModel(makeCard({ volume: 0, mutedVolume: 0 })).muted).toBe(true);
  });

  it('mutedVolume clamps to 0..1 and survives a JSON round-trip (refresh)', () => {
    const normalized = normalizeMusicState({ volume: 0, mutedVolume: 8 }, 100);
    expect(normalized.mutedVolume).toBe(1);
    expect(normalizeMusicState({ volume: 0, mutedVolume: -3 }, 100).mutedVolume).toBe(0);
    expect(normalizeMusicState({ mutedVolume: 'bad' }, 100).mutedVolume).toBe(0);

    const state = toggleMusicMute(setMusicVolume(createInitialMusicState(100), 0.45, 200), 300);
    const reloaded = normalizeMusicState(JSON.parse(JSON.stringify(state)), 400);
    expect(reloaded.volume).toBe(0);
    expect(reloaded.mutedVolume).toBe(0.45);
    expect(toggleMusicMute(reloaded, 500).volume).toBe(0.45);
  });
});

describe('音乐 · 从歌单移除 / 恢复', () => {
  it('hides a removed card track from the playlist without touching assets.music', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    const target = tracks[1]!;
    expect(buildMusicViewModel(card).total).toBe(3);

    card.modules.music = removeMusicTrack(createInitialMusicState(100), target.id, 200);
    const model = buildMusicViewModel(card);
    expect(model.total).toBe(2);
    expect(model.tracks.map(track => track.title)).toEqual(['dramatic', 'Tek It']);
    expect(model.removed).toEqual([target.id]);
    expect(model.removedTracks.map(track => track.title)).toEqual(['frozen heart']);
    // assets.music 没动
    expect((card.assets.music as unknown[]).length).toBe(3);
    expect(readCardMusicTracks(card)).toHaveLength(3);
  });

  it('removing the current track clears currentTrackId/progress and picks the first remaining', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    const current = tracks[0]!;
    let state = normalizeMusicState({ currentTrackId: current.id, progress: 42 }, 100);
    expect(buildMusicViewModel(makeCard(state)).currentTrack!.title).toBe('dramatic');

    state = removeMusicTrack(state, current.id, 200);
    expect(state.currentTrackId).toBe('');
    expect(state.progress).toBe(0);
    const model = buildMusicViewModel(makeCard(state));
    expect(model.currentTrack!.title).toBe('frozen heart');
    expect(model.progress).toBe(0);
  });

  it('removing a non-current track keeps playback position; repeated remove is idempotent', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    let state = normalizeMusicState({ currentTrackId: tracks[0]!.id, progress: 33.3 }, 100);
    const removing = tracks[2]!;

    state = removeMusicTrack(state, removing.id, 200);
    expect(state.currentTrackId).toBe(tracks[0]!.id);
    expect(state.progress).toBe(33.3);
    expect(state.updatedAt).toBe(200);

    const again = removeMusicTrack(state, removing.id, 300);
    expect(again).toEqual(state);
    // 空 id 不动作
    expect(removeMusicTrack(state, '   ', 400)).toEqual(state);
  });

  it('restores a removed track back into the playlist', () => {
    const card = makeCard();
    const target = readCardMusicTracks(card)[1]!;
    let state = removeMusicTrack(createInitialMusicState(100), target.id, 200);
    expect(buildMusicViewModel(makeCard(state)).total).toBe(2);

    state = restoreMusicTrack(state, target.id, 300);
    expect(state.removed).toEqual([]);
    expect(buildMusicViewModel(makeCard(state)).total).toBe(3);
    // 恢复不存在的 id 是 no-op
    expect(restoreMusicTrack(state, 'nope', 400)).toEqual(state);
    expect(restoreMusicTrack(state, '', 400)).toEqual(state);
  });

  it('removed tracks stay hidden across ingest of new songs and keep favorites intact', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    const removedId = tracks[0]!.id;
    let state = removeMusicTrack(toggleMusicFavorite(createInitialMusicState(100), tracks[2]!.id, 150), removedId, 200);
    card.modules.music = state;

    ingestMusic(card, { songs: [{ title: '新歌', artist: 'A', url: 'https://example.com/new.mp3' }] }, ctx({ blockHash: 'add-1' }));
    const after = buildMusicViewModel(card);
    expect(after.tracks.map(track => track.title)).toEqual(['frozen heart', 'Tek It', '新歌']);
    expect(after.removed).toEqual([removedId]);
    expect(after.favoriteTracks.map(track => track.title)).toEqual(['Tek It']);
    expect(musicState(card).currentTrackId).not.toBe(removedId);
  });

  it('a removed AI track is not re-added by a later AI block', () => {
    const card = makeCard(undefined, { music: [] });
    ingestMusic(card, { songs: [{ title: '会被移除的歌', artist: 'A', url: 'https://example.com/gone.mp3' }] }, ctx({ blockHash: 'seed-1' }));
    let state = musicState(card);
    expect(state.tracks).toHaveLength(1);
    const aiTrackId = state.tracks[0]!.id;

    state = removeMusicTrack(state, aiTrackId, 200);
    card.modules.music = state;
    expect(buildMusicViewModel(card).total).toBe(0);

    // 新块写回同一首歌 → 用户意图优先，不再出现
    ingestMusic(card, { songs: [{ title: '会被移除的歌', artist: 'A', url: 'https://example.com/gone.mp3' }] }, ctx({ blockHash: 'seed-2' }));
    expect(buildMusicViewModel(card).total).toBe(0);
    expect(musicState(card).removed).toEqual([aiTrackId]);
  });

  it('normalize keeps valid removed ids, drops bad values, caps the list', () => {
    const normalized = normalizeMusicState({ removed: ['a', 7, 'a', null, '  ', 'b'] }, 100);
    expect(normalized.removed).toEqual(['a', 'b']);
    expect(normalizeMusicState({ removed: 'bad' }, 100).removed).toEqual([]);

    const many = Array.from({ length: 260 }, (_, index) => `id-${index}`);
    const capped = normalizeMusicState({ removed: many }, 100).removed;
    expect(capped).toHaveLength(200);
    expect(capped.at(-1)).toBe('id-259');
  });
});

describe('音乐 · 一起听候选人（合并电话新增联系人）', () => {
  it('lists card contacts first, then extra phone contacts, de-duped by id and name', () => {
    const card = makeCard(undefined, {
      phoneContacts: [
        { id: 'user-1', name: '新同学', nickname: '小新', avatar: '', phone: '13800000001', source: 'user' },
        { id: 'ai-1', name: '转学生', nickname: '', avatar: '', phone: '', source: 'ai' },
        { id: 'dup-id', name: '沐遇露', source: 'ai' }, // 与角色卡同名 → 跳过
        { id: 'xmn', name: '重复 ID', source: 'ai' }, // 与角色卡同 id → 跳过
        { name: '', phone: '13900000009', source: 'ai' }, // 只有号码 → 用号码当名字
        null,
        'garbage',
      ],
    });
    const candidates = buildInviteCandidates(card);
    expect(candidates.map(item => item.name)).toEqual(['汐绵奈', '沐遇露', '新同学', '转学生', '13900000009']);
    const extra = candidates.find(item => item.name === '新同学')!;
    expect(extra).toMatchObject({ id: 'user-1', nickname: '小新', initial: '新' });
    expect(extra.tint).toMatch(/^#/);
    // 角色卡联系人优先保留原顺序与 id
    expect(candidates.slice(0, 2).map(item => item.id)).toEqual(['xmn', 'myl']);
  });

  it('still works with only card contacts / only phone contacts / no data', () => {
    expect(buildInviteCandidates(makeCard()).map(item => item.name)).toEqual(['汐绵奈', '沐遇露']);
    expect(buildInviteCandidates(makeCard(undefined, { contacts: [], phoneContacts: [{ id: 'p1', name: '只有电话联系人', source: 'user' }] })).map(item => item.name))
      .toEqual(['只有电话联系人']);
    expect(buildInviteCandidates(null)).toEqual([]);
    expect(buildInviteCandidates({})).toEqual([]);
    expect(buildInviteCandidates({ profile: { contacts: 'bad' } })).toEqual([]);
    expect(buildInviteCandidates({ modules: { phone: { contacts: 'bad' } } })).toEqual([]);
  });

  it('invite candidate list does not disturb listen-together state or tracks', () => {
    const card = makeCard({ listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 50 } }, {
      phoneContacts: [{ id: 'user-1', name: '新同学', source: 'user' }],
    });
    const model = buildMusicViewModel(card);
    expect(model.listenTogether).toMatchObject({ partnerName: '沐遇露' });
    expect(buildInviteCandidates(card).map(item => item.name)).toContain('新同学');
    expect(model.total).toBe(3);
  });
});
