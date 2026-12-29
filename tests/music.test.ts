import { describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { ingestMusic, resetMusicSource } from '../src/modules/music/ingest';
import {
  FALLBACK_DURATION_SECONDS,
  buildInviteCandidates,
  buildMusicViewModel,
  createInitialMusicState,
  cyclePlayMode,
  endListenTogether,
  formatMusicTime,
  isUsableAudioUrl,
  mergeMusicTracks,
  nextTrackId,
  normalizeMusicState,
  parseMusicDuration,
  parseMusicTrack,
  playModeLabel,
  prevTrackId,
  progressPercent,
  readCardMusicTracks,
  searchMusicTracks,
  setMusicCurrentTrack,
  setMusicPlayMode,
  setMusicProgress,
  setMusicVolume,
  startListenTogether,
  toggleMusicFavorite,
  type MusicState,
  type MusicTrack,
} from '../src/modules/music/view-model';
import type { PhoneAppIngestContext } from '../src/modules/types';

const CARD_MUSIC = [
  { url: 'https://files.catbox.moe/aaa111.mp3', artist: '落日飞车,Michael Seyer', title: 'Jellyfish' },
  { url: 'https://files.catbox.moe/bbb222.mp3', artist: 'keshi', title: 'LIMBO' },
  { url: 'https://files.catbox.moe/ccc333.mp3', artist: 'MyGO!!!!!', title: '春日影' },
  { url: 'https://files.catbox.moe/ddd444.mp3', artist: 'RADWIMPS', title: '前前前世 (movie ver.)' },
  { url: 'https://files.catbox.moe/eee555.mp3', artist: '『ユイカ』', title: '17さいのうた。' },
  // 坏项：缺 url、非对象、缺 title。
  { artist: 'no url' },
  null,
  'garbage',
  { url: 'https://files.catbox.moe/fff666.mp3', artist: '无名', title: '' },
];

const CONTACTS = [
  { id: 'xmn', name: '汐绵奈', nickname: '奈奈', avatar: '', email: 'xmn@example.com', roleCode: 1 },
  { id: 'myl', name: '沐遇露', nickname: '林深见露', avatar: '', email: 'myl@example.com', roleCode: 2 },
];

function makeCard(moduleState?: unknown, music: unknown = CARD_MUSIC): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '我', nickname: '', avatar: '' },
      contacts: CONTACTS as never,
      groups: [],
    },
    assets: { backgrounds: [], randomAvatars: [], music: music as never, fonts: [], stickers: [], map: {} },
    modules: moduleState === undefined ? {} : { music: moduleState },
    settings: { enabledModules: {} },
    updatedAt: 1000,
  } as unknown as CardState;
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

describe('music view model · 曲库合并 / 初始 / 坏数据', () => {
  it('empty card yields empty state safe defaults; initial state fields are complete', () => {
    const model = buildMusicViewModel(makeCard(undefined, []));
    expect(model.tracks).toEqual([]);
    expect(model.currentTrack).toBeNull();
    expect(model.currentIndex).toBe(-1);
    expect(model.currentTrackId).toBe('');
    expect(model.isEmpty).toBe(true);
    expect(model.total).toBe(0);
    expect(model.playMode).toBe('sequence');
    expect(model.playModeLabel).toBe('列表循环');
    expect(model.volume).toBe(0.7);
    expect(model.progress).toBe(0);
    expect(model.listenTogether).toBeNull();

    const initial = createInitialMusicState(123);
    expect(initial.schemaVersion).toBe(1);
    expect(initial.tracks).toEqual([]);
    expect(initial.currentTrackId).toBe('');
    expect(initial.playMode).toBe('sequence');
    expect(initial.favorites).toEqual([]);
    expect(initial.appliedHashes).toEqual([]);
    expect(initial.createdAt).toBe(123);
    expect(normalizeMusicState(initial).updatedAt).toBe(123);
  });

  it('reads card tracks (url/title/artist), skips bad entries, and keeps deterministic ids', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    expect(tracks).toHaveLength(6);
    expect(tracks.map(track => track.title)).toEqual([
      'Jellyfish', 'LIMBO', '春日影', '前前前世 (movie ver.)', '17さいのうた。', '未命名曲目',
    ]);
    expect(tracks[0]).toMatchObject({ artist: '落日飞车,Michael Seyer', url: 'https://files.catbox.moe/aaa111.mp3', source: 'card', duration: 0 });
    expect(tracks[5]!.title).toBe('未命名曲目');
    expect(new Set(tracks.map(track => track.id)).size).toBe(6);
    // 同样的输入再读一遍 id 稳定
    expect(readCardMusicTracks(card).map(track => track.id)).toEqual(tracks.map(track => track.id));
    // 非数组 / 空卡安全兜底
    expect(readCardMusicTracks(null)).toEqual([]);
    expect(readCardMusicTracks({ assets: { music: 'bad' } })).toEqual([]);
    expect(readCardMusicTracks([{ title: 'A', artist: 'B', url: '' }])).toHaveLength(1);
  });

  it('merges card tracks with added tracks, deduping by url and title+artist (card wins)', () => {
    const card = makeCard();
    const cardTracks = readCardMusicTracks(card);
    const added: MusicTrack[] = [];
    // 与卡内 url 相同 → 跳过
    added.push(parseMusicTrack({ title: 'Jellyfish', artist: '落日飞车,Michael Seyer', url: 'https://files.catbox.moe/aaa111.mp3', source: 'ai' })!);
    // 与卡内 title+artist 相同但没 url → 跳过（用卡内 url）
    added.push(parseMusicTrack({ title: 'LIMBO', artist: 'keshi' }, 'ai')!);
    // 新歌
    added.push(parseMusicTrack({ title: '新歌', artist: '新歌手', url: 'https://files.catbox.moe/newtrack.mp3' }, 'ai')!);
    // 新歌重复（无 url，同 title+artist）→ 只留一条
    added.push(parseMusicTrack({ title: '新歌', artist: '新歌手' }, 'ai')!);
    const merged = mergeMusicTracks(cardTracks, added);
    expect(merged).toHaveLength(cardTracks.length + 1);
    expect(merged.at(-1)).toMatchObject({ title: '新歌', artist: '新歌手', url: 'https://files.catbox.moe/newtrack.mp3', source: 'ai' });
    expect(merged.find(track => track.title === 'LIMBO')!.url).toBe('https://files.catbox.moe/bbb222.mp3');
  });

  it('builds view model with saved current track / progress / favorite / mode / listenTogether', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    card.modules.music = normalizeMusicState({
      tracks: [{ title: 'AI 新歌', artist: 'AI 歌手', url: 'https://example.com/new.mp3', source: 'ai' }],
      currentTrackId: tracks[2]!.id,
      progress: 42.5,
      playMode: 'single',
      volume: 0.35,
      favorites: [tracks[0]!.id, 'missing-id'],
      listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 500 },
    }, 2000);
    const model = buildMusicViewModel(card);
    expect(model.total).toBe(7);
    expect(model.addedCount).toBe(1);
    expect(model.currentTrack!.title).toBe('春日影');
    expect(model.currentIndex).toBe(2);
    expect(model.currentTrackId).toBe(tracks[2]!.id);
    expect(model.progress).toBe(42.5);
    expect(model.playMode).toBe('single');
    expect(model.playModeLabel).toBe('单曲循环');
    expect(model.volume).toBe(0.35);
    expect(model.favoriteIds).toEqual([tracks[0]!.id, 'missing-id']);
    expect(model.favoriteTracks.map(track => track.title)).toEqual(['Jellyfish']);
    expect(model.listenTogether).toMatchObject({ partnerId: 'myl', partnerName: '沐遇露' });
  });

  it('falls back to the first track when currentTrackId is missing/unknown, progress 0', () => {
    const card = makeCard({ currentTrackId: 'unknown-id', progress: 99 });
    const model = buildMusicViewModel(card);
    expect(model.currentTrack!.title).toBe('Jellyfish');
    expect(model.currentIndex).toBe(0);
    expect(model.currentTrackId).toBe(model.tracks[0]!.id);
    expect(model.progress).toBe(0);
  });

  it('normalizes corrupt state: bad volume/progress/favorites/tracks/playMode/listenTogether', () => {
    const state = normalizeMusicState({
      tracks: [null, 'junk', { title: '', url: '' }, { title: 'Only Title' }, { id: 'dup', title: 'Dup', artist: 'A', url: 'https://x/a.mp3' }, { id: 'dup', title: 'Dup2', artist: 'B', url: '' }],
      currentTrackId: 42,
      progress: -50,
      playMode: 'weird',
      volume: 8,
      favorites: ['a', 1, 'a', null, 'b'],
      appliedHashes: [1, 'h', 'h'],
      listenTogether: { partnerName: '' },
      createdAt: 'bad',
      updatedAt: 'bad',
    }, 5000);
    expect(state.playMode).toBe('sequence');
    expect(state.volume).toBe(1);
    expect(state.progress).toBe(0);
    expect(state.favorites).toEqual(['a', 'b']);
    expect(state.appliedHashes).toEqual(['h']);
    expect(state.tracks.map(track => track.title)).toEqual(['Only Title', 'Dup']);
    expect(state.tracks[0]).toMatchObject({ title: 'Only Title', artist: '未知歌手', url: '', source: 'ai' });
    expect(state.currentTrackId).toBe('');
    expect(state.listenTogether).toBeNull();
    expect(state.updatedAt).toBe(5000);

    const low = normalizeMusicState({ volume: -3, progress: 12 });
    expect(low.volume).toBe(0);
    expect(low.progress).toBe(12);
    expect(normalizeMusicState('garbage').playMode).toBe('sequence');
  });
});

describe('music view model · 格式化 / 搜索 / 收藏', () => {
  it('formats mm:ss and computes progress percent safely', () => {
    expect(formatMusicTime(0)).toBe('00:00');
    expect(formatMusicTime(5)).toBe('00:05');
    expect(formatMusicTime(65)).toBe('01:05');
    expect(formatMusicTime(599)).toBe('09:59');
    expect(formatMusicTime(3600)).toBe('60:00');
    expect(formatMusicTime(6123.9)).toBe('102:03');
    expect(formatMusicTime(-8)).toBe('00:00');
    expect(formatMusicTime(Number.NaN)).toBe('00:00');
    expect(FALLBACK_DURATION_SECONDS).toBe(180);

    expect(progressPercent(0, 100)).toBe(0);
    expect(progressPercent(30, 120)).toBe(25);
    expect(progressPercent(130, 120)).toBe(100);
    expect(progressPercent(-5, 120)).toBe(0);
    expect(progressPercent(10, 0)).toBe(0);
    expect(progressPercent(10, Number.NaN)).toBe(0);
    expect(progressPercent(Number.NaN, 100)).toBe(0);
  });

  it('recognises usable audio urls and rejects empty/garbage/short values', () => {
    expect(isUsableAudioUrl('https://files.catbox.moe/aaa111.mp3')).toBe(true);
    expect(isUsableAudioUrl('http://example.com/a.mp3')).toBe(true);
    expect(isUsableAudioUrl('blob:https://example.com/1234-5678')).toBe(true);
    expect(isUsableAudioUrl('data:audio/mpeg;base64,AAAA')).toBe(true);
    expect(isUsableAudioUrl('/assets/song.mp3')).toBe(true);
    expect(isUsableAudioUrl('')).toBe(false);
    expect(isUsableAudioUrl('   ')).toBe(false);
    expect(isUsableAudioUrl('x')).toBe(false);
    expect(isUsableAudioUrl('bad url here')).toBe(false);
    expect(isUsableAudioUrl('javascript:alert(1)')).toBe(false);
    expect(isUsableAudioUrl('about:blank')).toBe(false);
    expect(isUsableAudioUrl('https://has space/a.mp3')).toBe(false);
  });

  it('searches local tracks by title or artist, case-insensitive; empty returns all', () => {
    const card = makeCard();
    const tracks = readCardMusicTracks(card);
    expect(searchMusicTracks(tracks, '')).toHaveLength(tracks.length);
    expect(searchMusicTracks(tracks, '   ')).toHaveLength(tracks.length);
    expect(searchMusicTracks(tracks, 'jelly').map(track => track.title)).toEqual(['Jellyfish']);
    expect(searchMusicTracks(tracks, 'MYGO').map(track => track.title)).toEqual(['春日影']);
    expect(searchMusicTracks(tracks, 'radwimps').map(track => track.title)).toEqual(['前前前世 (movie ver.)']);
    expect(searchMusicTracks(tracks, 'ユイカ')).toHaveLength(1);
    expect(searchMusicTracks(tracks, '不存在')).toEqual([]);
  });

  it('toggles favorites and keeps only existing favorites as favoriteTracks', () => {
    let state = createInitialMusicState(10);
    const tracks = readCardMusicTracks(makeCard());
    state = toggleMusicFavorite(state, tracks[1]!.id, 100);
    expect(state.favorites).toEqual([tracks[1]!.id]);
    expect(state.updatedAt).toBe(100);
    const card = makeCard(state);
    expect(buildMusicViewModel(card).favoriteTracks.map(track => track.title)).toEqual(['LIMBO']);
    state = toggleMusicFavorite(state, tracks[1]!.id, 110);
    expect(state.favorites).toEqual([]);
    expect(toggleMusicFavorite(state, '', 120).favorites).toEqual([]);
    // 收藏在 ingest 之后仍保留（键为稳定 id）
    const card2 = makeCard(state);
    ingestMusic(card2, { songs: [{ title: '新歌', artist: 'A', url: 'https://example.com/song.mp3' }] }, ctx({ blockHash: 'fav-keep' }));
    state = toggleMusicFavorite(musicState(card2), tracks[0]!.id, 130);
    card2.modules.music = state;
    expect(buildMusicViewModel(card2).favoriteTracks.map(track => track.title)).toEqual(['Jellyfish']);
  });
});

describe('music view model · 播放队列 / 循环随机 / 状态更新', () => {
  const tracks: MusicTrack[] = ['A', 'B', 'C', 'D'].map((name, index) => ({
    id: `t-${name}`, title: name, artist: '歌手', url: `https://example.com/${name.toLowerCase()}.mp3`, duration: 0, cover: '', source: 'ai',
  }));

  it('cycles play modes sequence → single → shuffle → sequence with labels', () => {
    expect(cyclePlayMode('sequence')).toBe('single');
    expect(cyclePlayMode('single')).toBe('shuffle');
    expect(cyclePlayMode('shuffle')).toBe('sequence');
    expect(playModeLabel('sequence')).toBe('列表循环');
    expect(playModeLabel('single')).toBe('单曲循环');
    expect(playModeLabel('shuffle')).toBe('随机播放');
  });

  it('nextTrackId: sequence wraps, single repeats only on auto, manual next still advances', () => {
    expect(nextTrackId([], null, 'sequence')).toBeNull();
    expect(nextTrackId(tracks, 't-A', 'sequence')).toBe('t-B');
    expect(nextTrackId(tracks, 't-D', 'sequence')).toBe('t-A');
    expect(nextTrackId(tracks, null, 'sequence')).toBe('t-A');
    expect(nextTrackId(tracks, 'missing', 'sequence')).toBe('t-A');
    // 单曲循环：自动播完重播当前
    expect(nextTrackId(tracks, 't-B', 'single', { auto: true })).toBe('t-B');
    // 手动下一首：单曲模式下也切到下一首
    expect(nextTrackId(tracks, 't-B', 'single')).toBe('t-C');
    expect(nextTrackId(tracks, 't-B', 'single', { auto: false })).toBe('t-C');
    // 单曲自动但没有当前曲目 → 回退到第一首
    expect(nextTrackId(tracks, null, 'single', { auto: true })).toBe('t-A');
  });

  it('nextTrackId / prevTrackId: shuffle is deterministic with injected rng and avoids repeating current', () => {
    expect(nextTrackId(tracks, 't-A', 'shuffle', { random: () => 0 })).toBe('t-B');
    expect(nextTrackId(tracks, 't-A', 'shuffle', { random: () => 0.1 })).toBe('t-B');
    expect(nextTrackId(tracks, 't-A', 'shuffle', { random: () => 0.5 })).toBe('t-C');
    expect(nextTrackId(tracks, 't-A', 'shuffle', { random: () => 0.99 })).toBe('t-D');
    expect(nextTrackId(tracks, 't-C', 'shuffle', { random: () => 0.5 })).toBe('t-D');
    // 只有一首歌时随机返回自己
    expect(nextTrackId([tracks[0]!], 't-A', 'shuffle', { random: () => 0.5 })).toBe('t-A');
    // 异常 rng 也有兜底
    expect(nextTrackId(tracks, 't-A', 'shuffle', { random: () => Number.NaN })).toBe('t-B');

    expect(prevTrackId(tracks, 't-A', 'sequence')).toBe('t-D');
    expect(prevTrackId(tracks, 't-B', 'sequence')).toBe('t-A');
    expect(prevTrackId(tracks, 't-A', 'single')).toBe('t-D');
    expect(prevTrackId(tracks, null, 'sequence')).toBe('t-D');
    expect(prevTrackId([], null, 'shuffle')).toBeNull();
    expect(prevTrackId(tracks, 't-A', 'shuffle', { random: () => 0 })).toBe('t-B');
    expect(prevTrackId(tracks, 't-B', 'shuffle', { random: () => 0.999 })).toBe('t-D');
  });

  it('pure state updaters clamp values and keep updatedAt monotonic', () => {
    let state = createInitialMusicState(100);
    state = setMusicCurrentTrack(state, 't-B', 12.34, 200);
    expect(state.currentTrackId).toBe('t-B');
    expect(state.progress).toBe(12.34);
    expect(state.updatedAt).toBe(200);
    // 同曲目同进度 → 原样返回（值相等）
    expect(setMusicCurrentTrack(state, 't-B', 12.34, 250)).toEqual(state);
    expect(setMusicCurrentTrack(state, '', 5).currentTrackId).toBe('t-B');
    expect(setMusicCurrentTrack(state, 't-C').progress).toBe(0);

    state = setMusicProgress(state, 33.333, 300);
    expect(state.progress).toBe(33.3);
    state = setMusicProgress(state, -9, 310);
    expect(state.progress).toBe(0);
    expect(setMusicProgress(state, Number.NaN, 320).progress).toBe(0);

    state = setMusicVolume(state, 0.456, 330);
    expect(state.volume).toBe(0.46);
    expect(setMusicVolume(state, 3, 340).volume).toBe(1);
    expect(setMusicVolume(state, -1, 350).volume).toBe(0);
    expect(setMusicVolume(state, Number.NaN, 360).volume).toBe(0);

    state = setMusicPlayMode(state, 'shuffle', 370);
    expect(state.playMode).toBe('shuffle');
    expect(setMusicPlayMode(state, 'bogus' as never, 380).playMode).toBe('sequence');
    // 旧 updatedAt 不会被更早的 now 回退
    expect(setMusicPlayMode(state, 'single', 10).updatedAt).toBe(370);
  });

  it('starts / ends listen-together and lists invite candidates from card contacts', () => {
    let state = createInitialMusicState(100);
    state = startListenTogether(state, { partnerId: 'myl', partnerName: '  沐遇露 ', avatar: 'a.jpg' }, 200);
    expect(state.listenTogether).toMatchObject({ partnerId: 'myl', partnerName: '沐遇露', avatar: 'a.jpg', startedAt: 200 });
    expect(startListenTogether(state, { partnerName: '   ' }, 300).listenTogether!.partnerName).toBe('沐遇露');
    state = endListenTogether(state, 400);
    expect(state.listenTogether).toBeNull();
    expect(state.updatedAt).toBe(400);
    expect(endListenTogether(state, 500)).toEqual(state);

    const candidates = buildInviteCandidates(makeCard());
    expect(candidates.map(candidate => candidate.name)).toEqual(['汐绵奈', '沐遇露']);
    expect(candidates[1]).toMatchObject({ id: 'myl', name: '沐遇露', nickname: '林深见露', initial: '沐' });
    expect(buildInviteCandidates(null)).toEqual([]);
    expect(buildInviteCandidates({ profile: { contacts: 'bad' } })).toEqual([]);
  });

  it('parses music durations from numbers, clock strings and Chinese units', () => {
    expect(parseMusicDuration(125)).toBe(125);
    expect(parseMusicDuration(5000)).toBe(5);
    expect(parseMusicDuration(0)).toBe(0);
    expect(parseMusicDuration('03:45')).toBe(225);
    expect(parseMusicDuration('01:02:03')).toBe(3723);
    expect(parseMusicDuration('3分20秒')).toBe(200);
    expect(parseMusicDuration('5秒')).toBe(5);
    expect(parseMusicDuration('')).toBe(0);
    expect(parseMusicDuration('abc')).toBe(0);
    expect(parseMusicDuration(null)).toBe(0);
    expect(parseMusicTrack({ song: '晴天', singer: '周杰伦', url: 'https://example.com/q.mp3', duration: '04:29' }, 'ai'))
      .toMatchObject({ title: '晴天', artist: '周杰伦', duration: 269, source: 'ai' });
    expect(parseMusicTrack('', 'ai')).toBeNull();
    expect(parseMusicTrack({}, 'ai')).toBeNull();
    expect(parseMusicTrack(null, 'ai')).toBeNull();
  });
});

describe('music ingest · 歌曲合并 / 旧数据匹配卡库 / 去重 / 幂等', () => {
  it('ingests songs with title/song/artist/url/duration fields and shows them in the view model', () => {
    const card = makeCard({
      currentTrackId: 'keep-me',
      progress: 33.3,
      playMode: 'shuffle',
      volume: 0.25,
      favorites: ['fav-id'],
      listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 50 },
    });
    const payload = {
      songs: [
        { title: '新歌一', artist: '歌手A', url: 'https://example.com/new1.mp3', duration: 215 },
        { song: '新歌二', singer: '歌手B', url: 'https://example.com/new2.mp3', duration: '03:05' },
        { name: '只有名字', artist: '歌手C' },
        { title: '', artist: '无标题', url: 'https://example.com/only-url.mp3' },
        null,
        { nonsense: true },
        '纯文本歌名',
      ],
    };
    expect(ingestMusic(card, payload, ctx({ blockHash: 'music-1', timestamp: 9000 }))).toBe(true);
    const state = musicState(card);
    expect(state.tracks.map(track => track.title)).toEqual(['新歌一', '新歌二', '只有名字', '未命名曲目', '纯文本歌名']);
    expect(state.tracks[0]).toMatchObject({ artist: '歌手A', url: 'https://example.com/new1.mp3', duration: 215, source: 'ai', addedAt: 9000 });
    expect(state.tracks[1]).toMatchObject({ title: '新歌二', artist: '歌手B', duration: 185 });
    expect(state.tracks[2]).toMatchObject({ title: '只有名字', url: '', artist: '歌手C' });
    expect(state.tracks[4]).toMatchObject({ title: '纯文本歌名', artist: '未知歌手', url: '' });
    expect(state.appliedHashes).toEqual(['music-1']);
    expect(state.updatedAt).toBe(9000);
    // 播放状态 / 收藏 / 一起听全部保留
    expect(state.currentTrackId).toBe('keep-me');
    expect(state.progress).toBe(33.3);
    expect(state.playMode).toBe('shuffle');
    expect(state.volume).toBe(0.25);
    expect(state.favorites).toEqual(['fav-id']);
    expect(state.listenTogether).toMatchObject({ partnerName: '沐遇露' });

    const model = buildMusicViewModel(card);
    expect(model.total).toBe(6 + 5);
    expect(model.addedCount).toBe(5);
    expect(model.tracks.slice(6).map(track => track.title)).toEqual(['新歌一', '新歌二', '只有名字', '未命名曲目', '纯文本歌名']);
  });

  it('matches url-less legacy songs to the 25-track card library by title+artist and adds no duplicate', () => {
    const card = makeCard();
    ingestMusic(
      card,
      {
        songs: [
          { title: 'Jellyfish', artist: '落日飞车,Michael Seyer' }, // 无 url，卡内存在
          { song: '春日影', singer: 'MyGO!!!!!' }, // song/singer 别名，无 url
          { title: 'LIMBO', artist: 'keshi', duration: '03:30' }, // 仅补时长，不新增
          { title: '唯一新歌', artist: 'Nobody' }, // 无 url 且卡里没有 → 添加（将显示音频不可用）
        ],
      },
      ctx({ blockHash: 'legacy-no-url' }),
    );
    const state = musicState(card);
    expect(state.tracks).toHaveLength(1);
    expect(state.tracks[0]).toMatchObject({ title: '唯一新歌', artist: 'Nobody', url: '' });
    const model = buildMusicViewModel(card);
    expect(model.total).toBe(7);
    // 卡内 LIMBO / 春日影 / Jellyfish 仍带原 url，未被空 url 覆盖
    expect(model.tracks.find(track => track.title === 'LIMBO')!.url).toBe('https://files.catbox.moe/bbb222.mp3');
    expect(model.tracks.find(track => track.title === '春日影')!.url).toBe('https://files.catbox.moe/ccc333.mp3');
    expect(model.tracks.find(track => track.title === 'Jellyfish')!.url).toBe('https://files.catbox.moe/aaa111.mp3');
  });

  it('dedupes AI tracks by url and title+artist across payloads, enriching missing url/duration', () => {
    const card = makeCard();
    ingestMusic(
      card,
      {
        songs: [
          { title: 'AI 歌', artist: 'AI 歌手' }, // 无 url 先进
          { title: 'AI 歌', artist: 'AI 歌手', url: 'https://example.com/ai.mp3' }, // 同一首补 url
          { title: 'AI 歌', artist: 'AI 歌手', url: 'https://example.com/ai.mp3', duration: 201 }, // 补时长
        ],
      },
      ctx({ blockHash: 'dedupe-1' }),
    );
    let state = musicState(card);
    expect(state.tracks).toHaveLength(1);
    expect(state.tracks[0]).toMatchObject({ title: 'AI 歌', url: 'https://example.com/ai.mp3', duration: 201 });

    // 新块：同 url 不同标题、同 title+artist 不同 url → 都不重复添加；新歌添加。
    ingestMusic(
      card,
      {
        songs: [
          { title: '换个名字', artist: '别人', url: 'https://example.com/ai.mp3' },
          { title: 'AI 歌', artist: 'AI 歌手', url: 'https://example.com/other.mp3' },
          { title: '第二首', artist: '歌手', url: 'https://example.com/two.mp3' },
          { title: '第二首', artist: '歌手', url: 'https://example.com/two.mp3' },
        ],
      },
      ctx({ blockHash: 'dedupe-2' }),
    );
    state = musicState(card);
    expect(state.tracks.map(track => track.title)).toEqual(['AI 歌', '第二首']);
    expect(state.tracks[0]!.url).toBe('https://example.com/ai.mp3');
    expect(buildMusicViewModel(card).total).toBe(8);
  });

  it('is idempotent per blockHash (same hash leaves the saved state byte-identical)', () => {
    const card = makeCard();
    const payload = { songs: [{ title: '重复测试', artist: 'A', url: 'https://example.com/repeat.mp3' }] };
    expect(ingestMusic(card, payload, ctx({ blockHash: 'same' }))).toBe(true);
    const first = JSON.stringify(card.modules.music);
    expect(ingestMusic(card, payload, ctx({ blockHash: 'same' }))).toBe(true);
    expect(JSON.stringify(card.modules.music)).toBe(first);
    const state = musicState(card);
    expect(state.tracks).toHaveLength(1);
    expect(state.appliedHashes).toEqual(['same']);
  });

  it('accepts nested containers, plain arrays, JSON strings and keyed-by-title maps', () => {
    const card = makeCard();
    ingestMusic(card, { music: { songs: [{ title: '嵌套一', artist: 'A', url: 'https://example.com/n1.mp3' }] } }, ctx({ blockHash: 'n1' }));
    expect(musicState(card).tracks.map(track => track.title)).toEqual(['嵌套一']);

    ingestMusic(card, [{ title: '数组一', artist: 'B', url: 'https://example.com/a1.mp3' }, '数组二'] as unknown as Record<string, unknown>, ctx({ blockHash: 'n2' }));
    expect(musicState(card).tracks.map(track => track.title)).toEqual(['嵌套一', '数组一', '数组二']);

    ingestMusic(card, { result: JSON.stringify({ tracks: [{ song: 'JSON 歌', singer: 'C', url: 'https://example.com/j.mp3', duration: '02:00' }] }) }, ctx({ blockHash: 'n3' }));
    expect(musicState(card).tracks.map(track => track.title)).toContain('JSON 歌');
    expect(musicState(card).tracks.find(track => track.title === 'JSON 歌')!.duration).toBe(120);

    ingestMusic(card, { '按标题索引': { artist: 'D', url: 'https://example.com/k.mp3', duration: 90 } }, ctx({ blockHash: 'n4' }));
    const keyed = musicState(card).tracks.find(track => track.title === '按标题索引');
    expect(keyed).toMatchObject({ artist: 'D', url: 'https://example.com/k.mp3', duration: 90 });
  });

  it('ignores other block types, tolerates malformed data, and keeps playback/favorites intact', () => {
    const card = makeCard({ currentTrackId: 'x', progress: 12, volume: 0.4, favorites: ['f'], playMode: 'single' });
    expect(ingestMusic(card, { songs: [] }, ctx({ type: 'map', blockHash: 'other' }))).toBe(false);
    expect(musicState(card).currentTrackId).toBe('x');

    expect(ingestMusic(card, { garbage: true }, ctx({ blockHash: 'bad-1' }))).toBe(true);
    let state = musicState(card);
    expect(state.currentTrackId).toBe('x');
    expect(state.progress).toBe(12);
    expect(state.volume).toBe(0.4);
    expect(state.favorites).toEqual(['f']);
    expect(state.playMode).toBe('single');
    expect(state.appliedHashes).toEqual(['bad-1']);

    // 坏歌曲项不抛错；没有可识别项时只记录 hash
    expect(ingestMusic(card, { songs: [null, 7, { title: '' }, { url: '' }] }, ctx({ blockHash: 'bad-2' }))).toBe(true);
    state = musicState(card);
    expect(state.tracks).toEqual([]);
    expect(state.appliedHashes).toEqual(['bad-1', 'bad-2']);
    expect(state.currentTrackId).toBe('x');
  });

  it('keeps appliedHashes capped at 120 while keeping the latest hash', () => {
    const card = makeCard();
    for (let index = 0; index < 125; index += 1) {
      ingestMusic(card, { songs: [{ title: `歌${index}`, artist: 'A' }] }, ctx({ blockHash: `h-${index}`, floor: index }));
    }
    const state = musicState(card);
    expect(state.tracks).toHaveLength(125);
    expect(state.appliedHashes).toHaveLength(120);
    expect(state.appliedHashes[0]).toBe('h-5');
    expect(state.appliedHashes.at(-1)).toBe('h-124');
  });

  it('ingest 写入 sourceRef（只信上下文，不信 AI payload）；normalizeMusicState 保留合法来源、丢弃坏来源', () => {
    const card = makeCard(undefined, []);
    ingestMusic(card, {
      sourceRef: { chatId: 'evil', floor: 99, blockHash: 'evil' },
      songs: [{
        title: '来源标记曲',
        artist: '歌手',
        url: 'https://example.com/src.mp3',
        sourceRef: { chatId: 'evil', floor: 99, blockHash: 'evil' },
      }],
    }, ctx({ blockHash: 'src-1', floor: 4 }));
    const state = musicState(card);
    expect(state.tracks).toHaveLength(1);
    expect(state.tracks[0]!.sourceRef).toEqual({ chatId: 'chat-1', floor: 4, blockHash: 'src-1' });

    // 刷新（JSON 往返 + normalize）后来源标记仍在
    const reloaded = normalizeMusicState(JSON.parse(JSON.stringify(state)), 1000);
    expect(reloaded.tracks[0]!.sourceRef).toEqual({ chatId: 'chat-1', floor: 4, blockHash: 'src-1' });

    // 坏 sourceRef 被丢弃；无 sourceRef 的旧 AI 曲目照常保留
    const legacy = normalizeMusicState({
      tracks: [
        { id: 't-bad', title: '坏来源', artist: 'A', url: '', source: 'ai', sourceRef: { chatId: 7, floor: 'x' } },
        { id: 't-old', title: '旧曲目', artist: 'A', url: '', source: 'ai' },
      ],
    }, 1000);
    expect(legacy.tracks).toHaveLength(2);
    expect(legacy.tracks[0]!.sourceRef).toBeUndefined();
    expect(legacy.tracks[1]!.sourceRef).toBeUndefined();
  });

  it('resetMusicSource：删除同 chat+floor 的未 pin AI 曲目；favorites / currentTrackId 指向的曲目清 sourceRef 保留；卡内 / 自建 / 旧 AI / 其它楼层保留；播放状态不动', () => {
    const card = makeCard({
      currentTrackId: '',
      progress: 0,
      playMode: 'sequence',
      volume: 0.7,
      favorites: [],
      listenTogether: null,
    });
    ingestMusic(card, {
      songs: [
        { title: '待撤销歌', artist: 'A', url: 'https://example.com/drop.mp3' },
        { title: '收藏歌', artist: 'B', url: 'https://example.com/fav.mp3' },
        { title: '当前歌', artist: 'C', url: 'https://example.com/cur.mp3' },
      ],
    }, ctx({ blockHash: 'reset-music', floor: 4 }));
    let state = musicState(card);
    const drop = state.tracks.find(track => track.title === '待撤销歌')!;
    const fav = state.tracks.find(track => track.title === '收藏歌')!;
    const cur = state.tracks.find(track => track.title === '当前歌')!;
    // 无 sourceRef 的旧 AI 曲目 + 本地自建曲目（模拟旧数据 / 本地添加）
    state.tracks.push(
      { id: 'legacy-ai-track', title: '旧AI曲目', artist: '旧歌手', url: '', duration: 0, cover: '', source: 'ai' },
      { id: 'custom-track', title: '自建曲目', artist: '我', url: '', duration: 0, cover: '', source: 'custom' },
    );
    state = toggleMusicFavorite(state, fav.id);
    state = setMusicCurrentTrack(state, cur.id, 42);
    state = {
      ...state,
      playMode: 'shuffle',
      volume: 0.25,
      favorites: [...state.favorites, 'card-keep-id'],
      listenTogether: { partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 50 },
    };
    card.modules.music = state;
    // 其它楼层的 AI 歌
    ingestMusic(card, { songs: [{ title: '五层歌', artist: 'E', url: 'https://example.com/f5.mp3' }] }, ctx({ blockHash: 'floor-5-music', floor: 5 }));
    const before = musicState(card);
    const beforeHashes = [...before.appliedHashes];

    resetMusicSource(card, { chatId: 'chat-1', floor: 4, blockHashes: ['reset-music'] });
    const after = musicState(card);
    expect(after.tracks.map(track => track.title)).toEqual(['收藏歌', '当前歌', '旧AI曲目', '自建曲目', '五层歌']);
    expect(after.tracks.some(track => track.id === drop.id)).toBe(false);
    expect(after.tracks.find(track => track.id === fav.id)!.sourceRef).toBeUndefined();
    expect(after.tracks.find(track => track.id === cur.id)!.sourceRef).toBeUndefined();
    expect(after.tracks.find(track => track.id === cur.id)!.url).toBe('https://example.com/cur.mp3');
    expect(after.favorites).toEqual([fav.id, 'card-keep-id']);
    expect(after.currentTrackId).toBe(cur.id);
    expect(after.progress).toBe(42);
    expect(after.playMode).toBe('shuffle');
    expect(after.volume).toBe(0.25);
    expect(after.listenTogether).toEqual({ partnerId: 'myl', partnerName: '沐遇露', avatar: '', startedAt: 50 });
    expect(after.appliedHashes).toEqual(beforeHashes); // appliedHashes 由捕获器统一处理
    // 其它楼层曲目的来源未被清；无来源旧曲目 / 自建曲目照常保留
    expect(after.tracks.find(track => track.title === '五层歌')!.sourceRef).toEqual({ chatId: 'chat-1', floor: 5, blockHash: 'floor-5-music' });
    expect(after.tracks.find(track => track.id === 'legacy-ai-track')!.sourceRef).toBeUndefined();
    expect(after.tracks.find(track => track.id === 'custom-track')!.sourceRef).toBeUndefined();

    // 幂等：再次 reset 同层不改变数据；不匹配的 chat / floor 不删任何曲目
    const snapshot = JSON.stringify(card.modules.music);
    resetMusicSource(card, { chatId: 'chat-1', floor: 4, blockHashes: ['reset-music'] });
    expect(JSON.stringify(card.modules.music)).toBe(snapshot);
    resetMusicSource(card, { chatId: 'chat-1', floor: 9, blockHashes: ['reset-music'] });
    resetMusicSource(card, { chatId: 'chat-2', floor: 4, blockHashes: ['reset-music'] });
    expect(JSON.stringify(card.modules.music)).toBe(snapshot);

    // 再 reset 五层：五层歌无本地互动 → 删除；其余保留。
    resetMusicSource(card, { chatId: 'chat-1', floor: 5, blockHashes: ['floor-5-music'] });
    const after2 = musicState(card);
    expect(after2.tracks.some(track => track.title === '五层歌')).toBe(false);
    expect(after2.tracks.map(track => track.title)).toEqual(['收藏歌', '当前歌', '旧AI曲目', '自建曲目']);

    // 模块从未初始化时 reset 是 no-op（不创建 music 模块状态）
    const empty = makeCard();
    resetMusicSource(empty, { chatId: 'chat-1', floor: 4, blockHashes: [] });
    expect(empty.modules.music).toBeUndefined();
  });

  it('同 title+artist 命中已有 AI 曲目：保留补全逻辑并把 sourceRef 更新到当前块；收藏 pin 后再次出现会重新归属', () => {
    const card = makeCard(undefined, []);
    // 五层旧歌：无 url
    ingestMusic(card, { songs: [{ title: '反复出现的歌', artist: '歌手A' }] }, ctx({ blockHash: 'hit-1', floor: 5 }));
    let state = musicState(card);
    expect(state.tracks[0]!.sourceRef).toEqual({ chatId: 'chat-1', floor: 5, blockHash: 'hit-1' });
    // 六层同名同歌手带 url / 时长 → 不重复添加，补全缺失字段，sourceRef 更新到六层
    ingestMusic(card, { songs: [{ title: '反复出现的歌', artist: '歌手A', url: 'https://example.com/repeat.mp3', duration: 200 }] }, ctx({ blockHash: 'hit-2', floor: 6 }));
    state = musicState(card);
    expect(state.tracks).toHaveLength(1);
    expect(state.tracks[0]).toMatchObject({ url: 'https://example.com/repeat.mp3', duration: 200, source: 'ai' });
    expect(state.tracks[0]!.sourceRef).toEqual({ chatId: 'chat-1', floor: 6, blockHash: 'hit-2' });
    // 重置五层：曲目已归属六层，不受影响
    resetMusicSource(card, { chatId: 'chat-1', floor: 5, blockHashes: ['hit-1'] });
    expect(musicState(card).tracks).toHaveLength(1);
    // 重置六层：无 pin → 删除
    resetMusicSource(card, { chatId: 'chat-1', floor: 6, blockHashes: ['hit-2'] });
    expect(musicState(card).tracks).toHaveLength(0);

    // 收藏 pin 过的曲目再次被新块命中 → 重新归属；重置新楼层时因仍在收藏里而保留（只清 sourceRef）。
    const card2 = makeCard(undefined, []);
    ingestMusic(card2, { songs: [{ title: '收藏老歌', artist: '歌手B' }] }, ctx({ blockHash: 'pin-1', floor: 3 }));
    let pinState = musicState(card2);
    pinState = toggleMusicFavorite(pinState, pinState.tracks[0]!.id);
    card2.modules.music = pinState;
    resetMusicSource(card2, { chatId: 'chat-1', floor: 3, blockHashes: ['pin-1'] });
    pinState = musicState(card2);
    expect(pinState.tracks).toHaveLength(1);
    expect(pinState.tracks[0]!.sourceRef).toBeUndefined();
    ingestMusic(card2, { songs: [{ title: '收藏老歌', artist: '歌手B', url: 'https://example.com/pin.mp3' }] }, ctx({ blockHash: 'pin-2', floor: 4 }));
    pinState = musicState(card2);
    expect(pinState.tracks).toHaveLength(1);
    expect(pinState.tracks[0]!.sourceRef).toEqual({ chatId: 'chat-1', floor: 4, blockHash: 'pin-2' });
    expect(pinState.tracks[0]!.url).toBe('https://example.com/pin.mp3');
    resetMusicSource(card2, { chatId: 'chat-1', floor: 4, blockHashes: ['pin-2'] });
    pinState = musicState(card2);
    expect(pinState.tracks).toHaveLength(1);
    expect(pinState.tracks[0]!.sourceRef).toBeUndefined();
    expect(pinState.favorites).toEqual([pinState.tracks[0]!.id]);
  });
});
