/**
 * 0.2.1 端到端：live / camera / music 同楼层重新生成对账。
 *
 * 通过共享捕获器 `ingestPhoneAppContentFromText` 驱动真实模块注册表：
 *   - 同一 chatId + floor 的正文变化（重新生成 / 编辑 / 删除块 / 改成纯文本）→ 旧 AI 数据撤销，新块重新 ingest；
 *   - 本地互动（直播点赞 / 关注 / 自己发的弹幕与 SC、相机改配文、音乐收藏 / 当前播放）pin；
 *   - 本地快门、自建曲目、无来源旧 AI 数据、其它楼层 / 其它聊天 / floor 为 null 的数据不受影响；
 *   - 同层多个同类型块全部生效，重生成时全部对账。
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ingestPhoneAppContentFromText, resetAppContentCaptureState } from '../src/app/app-content-capture';
import { phoneStore, stopStore } from '../src/app/store';
import { parsePhoneAppBlocks } from '../src/core/app-content';
import type { CardState } from '../src/core/card-state';
import liveModule from '../src/modules/live';
import { resetLiveSource } from '../src/modules/live/ingest';
import {
  createInitialLiveState,
  mergeLiveListData,
  normalizeLiveState,
  sendLiveBarrage,
  sendLiveSuperchat,
  toggleLiveFollow,
  toggleLiveLike,
  type LiveState,
} from '../src/modules/live/view-model';
import cameraModule from '../src/modules/camera';
import { resetCameraSource } from '../src/modules/camera/ingest';
import {
  createInitialCameraState,
  normalizeCameraState,
  openAlbum,
  openAlbumItem,
  setMediaCaption,
  takePhoto,
  type CameraState,
} from '../src/modules/camera/view-model';
import musicModule from '../src/modules/music';
import { resetMusicSource } from '../src/modules/music/ingest';
import {
  createInitialMusicState,
  normalizeMusicState,
  setMusicCurrentTrack,
  setMusicPlayMode,
  setMusicVolume,
  startListenTogether,
  toggleMusicFavorite,
  type MusicState,
} from '../src/modules/music/view-model';

const CHAT = 'chat-e2e';
const T1 = 1_800_000_000_000;

function fakeState(): CardState {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [],
      groups: [],
    },
    assets: {
      backgrounds: [],
      randomAvatars: [],
      fonts: [],
      stickers: [],
      map: {},
      music: [
        { url: 'https://files.catbox.moe/card001.mp3', artist: '卡内歌手', title: '卡内曲一' },
        { url: 'https://files.catbox.moe/card002.mp3', artist: '卡内歌手', title: '卡内曲二' },
      ],
    },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

/** 构造一条 <phone_module> 内容块（JSON 正文）。 */
function mod(type: string, data: unknown): string {
  return `<phone_${snakeType(type)}>${JSON.stringify(data)}</phone_${snakeType(type)}>`;
}

/** 一条带手机内容块的助手楼层正文。 */
function message(...parts: string[]): string {
  return ['旁白：夜里的小手机又亮了起来。', ...parts].join('\n');
}

function ingest(text: string, floor: number | null, chatId = CHAT) {
  const result = ingestPhoneAppContentFromText(
    text,
    floor === null ? { chatId } : { chatId, floor },
  );
  // 只检查本任务三个模块相关的错误（其它并行模块不在此文件断言范围内）。
  expect(result.errors.filter(error => /live|camera|music/.test(error))).toEqual([]);
  return result;
}

function blockHashes(text: string, type: string): string[] {
  return parsePhoneAppBlocks(text).filter(block => block.type.toLowerCase() === type.toLowerCase()).map(block => block.hash);
}

function blockHash(text: string, type: string, index = 0): string {
  const hash = blockHashes(text, type)[index];
  if (!hash) throw new Error(`test setup: 没有第 ${index + 1} 个 ${type} 块`);
  return hash;
}

function currentLive(): LiveState {
  return normalizeLiveState(phoneStore.state!.modules.live);
}

function storedLive(): LiveState {
  return phoneStore.state!.modules.live as LiveState;
}

function currentCamera(): CameraState {
  return normalizeCameraState(phoneStore.state!.modules.camera);
}

function storedCamera(): CameraState {
  return phoneStore.state!.modules.camera as CameraState;
}

function currentMusic(): MusicState {
  return normalizeMusicState(phoneStore.state!.modules.music);
}

function storedMusic(): MusicState {
  return phoneStore.state!.modules.music as MusicState;
}

function titles(items: Array<{ title: string }>): string[] {
  return items.map(item => item.title);
}

beforeEach(() => {
  stopStore();
  phoneStore.state = fakeState();
  phoneStore.character = null;
  resetAppContentCaptureState();
});

afterEach(() => {
  phoneStore.state = null;
  stopStore();
});

function snakeType(value: string): string {
  return value.replace(/([A-Z])/g, '_$1').toLowerCase();
}

describe('regeneration · live / camera / music 端到端对账', () => {
  it('同层正文变化：旧 AI 直播 / 照片 / 曲目整体替换为新版本；其它楼层与同层新块正常；重复回扫幂等', () => {
    const floor3 = message(
      mod('live', { streamer: '三层主播', roomTitle: '三层直播间', thought: '三层想法', contents: [{ dialogue: '三层内容', state: '' }] }),
      mod('camera', { image: '三层照片', createdAt: T1 + 10 }),
      mod('music', { songs: [{ title: '三层歌', artist: '三层歌手', url: 'https://example.com/f3.mp3' }] }),
    );
    const floor2v1 = message(
      mod('liveList', { rooms: [{ name: '旧主播', title: '旧直播间' }] }),
      mod('live', {
        streamer: '旧主播',
        roomTitle: '旧直播间',
        thought: '旧想法',
        contents: [{ dialogue: '旧内容', state: '旧状态' }],
        ranking: [{ name: '旧榜一', score: 10 }],
        barrage: [{ name: '旧观众', c: '旧弹幕' }],
        superchat: [{ name: '旧榜一', amount: 30, c: '旧SC' }],
      }),
      mod('camera', { photos: [{ image: '旧相机照片一', createdAt: T1 + 1 }, { image: '旧相机照片二', createdAt: T1 + 2 }] }),
      mod('music', { songs: [{ title: '旧歌', artist: '旧歌手', url: 'https://example.com/old.mp3' }] }),
    );
    const floor2v2 = message(
      mod('liveList', { rooms: [{ name: '新主播', title: '新直播间' }] }),
      mod('live', {
        streamer: '新主播',
        roomTitle: '新直播间',
        thought: '新想法',
        contents: [{ dialogue: '新内容', state: '新状态' }],
        ranking: [{ name: '新榜一', score: 20 }],
        barrage: [{ name: '新观众', c: '新弹幕' }],
        superchat: [{ name: '新榜一', amount: 50, c: '新SC' }],
      }),
      mod('camera', { photos: [{ image: '新相机照片', createdAt: T1 + 100 }] }),
      mod('music', { songs: [{ title: '新歌', artist: '新歌手', url: 'https://example.com/new.mp3' }] }),
    );

    expect(ingest(floor3, 3)).toMatchObject({ blocks: 3, applied: 3, reset: 0 });
    expect(ingest(floor2v1, 2)).toMatchObject({ blocks: 4, applied: 4, reset: 0 });

    // 第一版：三层 / 二层的 AI 数据都在，来源分别指向各自楼层与块。
    let live = currentLive();
    expect(live.rooms.map(room => room.streamer)).toEqual(['旧主播', '三层主播']);
    const oldRoom = live.rooms.find(room => room.streamer === '旧主播')!;
    expect(oldRoom.aiCreated).toBe(true);
    expect(oldRoom.aiSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(floor2v1, 'livelist') });
    expect(oldRoom.aiDetailSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(floor2v1, 'live') });
    expect(oldRoom.thought).toBe('旧想法');
    expect(oldRoom.contents.map(item => item.dialogue)).toEqual(['旧内容']);
    expect(oldRoom.ranking.map(item => item.name)).toEqual(['旧榜一']);
    expect(oldRoom.barrage.map(item => item.text)).toEqual(['旧弹幕']);
    expect(oldRoom.superchat.map(item => item.text)).toEqual(['旧SC']);
    expect(oldRoom.barrage[0]!.source).toEqual(oldRoom.aiDetailSource);
    expect(oldRoom.superchat[0]!.source).toEqual(oldRoom.aiDetailSource);

    let camera = currentCamera();
    expect(camera.photos).toHaveLength(3);
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['旧相机照片一', '旧相机照片二', '三层照片']));
    expect(camera.photos.find(photo => photo.caption === '旧相机照片一')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(floor2v1, 'camera'),
    });

    let music = currentMusic();
    expect(titles(music.tracks)).toHaveLength(2);
    expect(new Set(titles(music.tracks))).toEqual(new Set(['旧歌', '三层歌']));
    expect(music.tracks.find(track => track.title === '旧歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(floor2v1, 'music'),
    });
    expect(music.tracks.find(track => track.title === '三层歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 3,
      blockHash: blockHash(floor3, 'music'),
    });

    // 二层重新生成：旧 AI 房间 / 照片 / 曲目被撤销，新版本重新 ingest；三层完全保留。
    const regen = ingest(floor2v2, 2);
    expect(regen).toMatchObject({ blocks: 4, applied: 4, skipped: 0, reset: 4 });

    live = currentLive();
    expect(live.rooms.map(room => room.streamer)).toEqual(['新主播', '三层主播']);
    expect(live.rooms.some(room => room.streamer === '旧主播')).toBe(false);
    const newRoom = live.rooms.find(room => room.streamer === '新主播')!;
    expect(newRoom.aiSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(floor2v2, 'livelist') });
    expect(newRoom.aiDetailSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(floor2v2, 'live') });
    expect(newRoom.aiCreated).toBe(true);
    expect(newRoom.thought).toBe('新想法');
    expect(newRoom.contents.map(item => item.dialogue)).toEqual(['新内容']);
    expect(newRoom.ranking.map(item => item.name)).toEqual(['新榜一']);
    expect(newRoom.barrage.map(item => item.text)).toEqual(['新弹幕']);
    expect(newRoom.superchat.map(item => item.text)).toEqual(['新SC']);
    expect(newRoom.barrage[0]!.source).toEqual(newRoom.aiDetailSource);
    expect(newRoom.superchat[0]!.source).toEqual(newRoom.aiDetailSource);
    const threeRoom = live.rooms.find(room => room.streamer === '三层主播')!;
    expect(threeRoom.thought).toBe('三层想法');
    expect(threeRoom.contents.map(item => item.dialogue)).toEqual(['三层内容']);
    expect(threeRoom.aiDetailSource).toEqual({ chatId: CHAT, floor: 3, blockHash: blockHash(floor3, 'live') });

    camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['新相机照片', '三层照片']));
    expect(camera.photos.find(photo => photo.caption === '新相机照片')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(floor2v2, 'camera'),
    });
    expect(camera.photos.find(photo => photo.caption === '三层照片')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 3,
      blockHash: blockHash(floor3, 'camera'),
    });

    music = currentMusic();
    expect(new Set(titles(music.tracks))).toEqual(new Set(['三层歌', '新歌']));
    expect(music.tracks.find(track => track.title === '新歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(floor2v2, 'music'),
    });

    // 捕获器统一清理旧块哈希（其它楼层的哈希不能被误删），新块哈希写入模块 appliedHashes。
    const oldHashes = parsePhoneAppBlocks(floor2v1).map(block => block.hash);
    for (const moduleState of [storedLive(), storedCamera(), storedMusic()]) {
      for (const hash of oldHashes) expect(moduleState.appliedHashes).not.toContain(hash);
    }
    expect(storedLive().appliedHashes).toEqual(expect.arrayContaining([
      blockHash(floor2v2, 'livelist'),
      blockHash(floor2v2, 'live'),
      blockHash(floor3, 'live'),
    ]));
    expect(storedCamera().appliedHashes).toEqual(expect.arrayContaining([
      blockHash(floor2v2, 'camera'),
      blockHash(floor3, 'camera'),
    ]));
    expect(storedMusic().appliedHashes).toEqual(expect.arrayContaining([
      blockHash(floor2v2, 'music'),
      blockHash(floor3, 'music'),
    ]));

    // 重复回扫同一正文：完全幂等，不重复追加 / 不撤销。
    const snapshot = JSON.stringify(phoneStore.state!.modules);
    expect(ingest(floor2v2, 2)).toMatchObject({ blocks: 4, applied: 0, skipped: 4, reset: 0 });
    expect(JSON.stringify(phoneStore.state!.modules)).toBe(snapshot);
  });

  it('本地互动 pin：直播点赞 / 关注 / mine 弹幕与 SC、相机改配文、音乐收藏 / 当前播放跨重生成保留，未互动项撤销，再来一轮仍保留', () => {
    const liveDetail = (streamer: string, tag: string) => ({
      streamer,
      roomTitle: `${streamer}的直播间`,
      thought: `${tag}想法`,
      contents: [{ dialogue: `${tag}内容一`, state: '' }, { dialogue: `${tag}内容二`, state: '' }],
      ranking: [{ name: `${tag}榜一`, score: 10 }],
      barrage: [{ name: `${tag}观众`, c: `${tag}弹幕` }],
      superchat: [{ name: `${tag}榜一`, amount: 30, c: `${tag}SC` }],
    });
    const v1 = message(
      mod('liveList', { rooms: [{ name: '甲', title: '甲的直播间' }, { name: '乙', title: '乙的直播间' }] }),
      mod('live', liveDetail('甲', '甲旧')),
      mod('live', liveDetail('乙', '乙旧')),
      mod('camera', { photos: [{ image: '甲照片（待改配文）', createdAt: T1 + 1 }, { image: '乙照片（待撤销）', createdAt: T1 + 2 }] }),
      mod('music', {
        songs: [
          { title: '收藏歌', artist: '歌手A', url: 'https://example.com/fav.mp3' },
          { title: '当前歌', artist: '歌手B', url: 'https://example.com/cur.mp3' },
          { title: '待撤销歌', artist: '歌手C', url: 'https://example.com/drop.mp3' },
        ],
      }),
    );
    expect(ingest(v1, 2)).toMatchObject({ blocks: 5, applied: 5, reset: 0 });

    // 本地互动：甲 → 自己发弹幕 / 醒目留言（mine）；乙 → 点赞 + 关注；相机 → 改甲照片配文并打开相册详情；音乐 → 收藏 + 设为当前播放并调播放状态。
    let live = currentLive();
    const jia = live.rooms.find(room => room.streamer === '甲')!;
    const yi = live.rooms.find(room => room.streamer === '乙')!;
    live = sendLiveBarrage(live, jia.id, '我的弹幕', { name: '我', now: T1 + 50 });
    live = sendLiveSuperchat(live, jia.id, { amount: 50, text: '我的SC', name: '我' }, T1 + 51);
    live = toggleLiveFollow(live, yi.id, T1 + 52);
    live = toggleLiveLike(live, yi.id, T1 + 53);
    phoneStore.state!.modules.live = live;

    let camera = currentCamera();
    const edited = camera.photos.find(photo => photo.caption === '甲照片（待改配文）')!;
    const editedId = edited.id;
    camera = setMediaCaption(camera, editedId, '我改过的配文', T1 + 60);
    camera = openAlbum(camera, T1 + 61);
    camera = openAlbumItem(camera, editedId, T1 + 62);
    phoneStore.state!.modules.camera = camera;
    const cameraSettingsBefore = JSON.stringify(camera.settings);

    let music = currentMusic();
    const favTrack = music.tracks.find(track => track.title === '收藏歌')!;
    const curTrack = music.tracks.find(track => track.title === '当前歌')!;
    const favId = favTrack.id;
    const curId = curTrack.id;
    music = toggleMusicFavorite(music, favId);
    music = setMusicCurrentTrack(music, curId, 42);
    music = setMusicPlayMode(music, 'shuffle');
    music = setMusicVolume(music, 0.35);
    music = startListenTogether(music, { partnerId: 'myl', partnerName: '沐遇露', avatar: '' }, T1 + 70);
    phoneStore.state!.modules.music = music;

    const v2 = message(
      mod('liveList', { rooms: [{ name: '丙', title: '丙的直播间' }] }),
      mod('live', liveDetail('丙', '丙新')),
      mod('camera', { photos: [{ image: '丙新照片', createdAt: T1 + 200 }] }),
      mod('music', { songs: [{ title: '新歌D', artist: '歌手D', url: 'https://example.com/d.mp3' }] }),
    );
    expect(ingest(v2, 2)).toMatchObject({ blocks: 4, applied: 4, reset: 5 });

    // 直播：甲（mine）与乙（liked / followed）被 pin → 保留房间、清除来源；AI 详情被清空，甲只剩 mine 条目。
    live = currentLive();
    expect(live.rooms.map(room => room.streamer)).toEqual(['丙', '甲', '乙']);
    const jia2 = live.rooms.find(room => room.streamer === '甲')!;
    expect(jia2.aiSource).toBeUndefined();
    expect(jia2.aiDetailSource).toBeUndefined();
    expect(jia2.thought).toBe('');
    expect(jia2.contents).toEqual([]);
    expect(jia2.ranking).toEqual([]);
    expect(jia2.barrage.map(item => item.text)).toEqual(['我的弹幕']);
    expect(jia2.barrage[0]!.mine).toBe(true);
    expect(jia2.barrage[0]!.source).toBeUndefined();
    expect(jia2.superchat.map(item => item.text)).toEqual(['我的SC']);
    expect(jia2.superchat[0]!.mine).toBe(true);
    const yi2 = live.rooms.find(room => room.streamer === '乙')!;
    expect(yi2.aiSource).toBeUndefined();
    expect(yi2.aiDetailSource).toBeUndefined();
    expect(yi2.thought).toBe('');
    expect(yi2.contents).toEqual([]);
    expect(yi2.barrage).toEqual([]);
    expect(yi2.superchat).toEqual([]);
    expect(live.followedRoomIds).toEqual([yi.id]);
    expect(live.likedRoomIds).toEqual([yi.id]);
    const bing2 = live.rooms.find(room => room.streamer === '丙')!;
    expect(bing2.thought).toBe('丙新想法');
    expect(bing2.contents.map(item => item.dialogue)).toEqual(['丙新内容一', '丙新内容二']);
    expect(bing2.barrage.map(item => item.text)).toEqual(['丙新弹幕']);
    expect(bing2.aiSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(v2, 'livelist') });
    expect(bing2.aiDetailSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(v2, 'live') });

    // 相机：改过配文的照片 pin（无 sourceMeta，保留编辑后的配文）；另一张同层旧 AI 照片被撤销，新照片进入。
    camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['我改过的配文', '丙新照片']));
    const pinnedPhoto = camera.photos.find(photo => photo.id === editedId)!;
    expect(pinnedPhoto.caption).toBe('我改过的配文');
    expect(pinnedPhoto.source).toBe('ai');
    expect(pinnedPhoto.sourceMeta).toBeUndefined();
    expect(camera.albumOpen).toBe(true);
    expect(camera.editingId).toBe(editedId); // 被 pin 的照片仍在，详情不丢
    expect(JSON.stringify(camera.settings)).toBe(cameraSettingsBefore);

    // 音乐：收藏歌 / 当前歌被 pin → 清 sourceRef 保留；待撤销歌删除；播放状态整体保留；新歌 D 来源指向当前块。
    music = currentMusic();
    expect(titles(music.tracks)).toEqual(['收藏歌', '当前歌', '新歌D']);
    expect(music.tracks.find(track => track.title === '收藏歌')!.sourceRef).toBeUndefined();
    expect(music.tracks.find(track => track.title === '当前歌')!.sourceRef).toBeUndefined();
    expect(music.tracks.find(track => track.title === '新歌D')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(v2, 'music'),
    });
    expect(music.tracks.some(track => track.title === '待撤销歌')).toBe(false);
    expect(music.favorites).toEqual([favId]);
    expect(music.currentTrackId).toBe(curId);
    expect(music.progress).toBe(42);
    expect(music.playMode).toBe('shuffle');
    expect(music.volume).toBe(0.35);
    expect(music.listenTogether).toMatchObject({ partnerName: '沐遇露' });

    // 第三轮：该层改成纯文本（没有任何手机内容块）。pin 住的保留，第二轮新写的 AI 数据被撤销。
    const plain = '这一次重新生成后只有普通剧情正文，没有手机内容块。';
    expect(ingest(plain, 2)).toMatchObject({ blocks: 0, applied: 0, reset: 4 });

    live = currentLive();
    expect(live.rooms.map(room => room.streamer)).toEqual(['甲', '乙']);
    expect(live.rooms.some(room => room.streamer === '丙')).toBe(false);
    expect(live.rooms.find(room => room.streamer === '甲')!.barrage.map(item => item.text)).toEqual(['我的弹幕']);
    expect(live.rooms.find(room => room.streamer === '乙')!.contents).toEqual([]);

    camera = currentCamera();
    expect(camera.photos.map(photo => photo.caption)).toEqual(['我改过的配文']);
    expect(camera.editingId).toBe(editedId);
    expect(camera.albumOpen).toBe(true);

    music = currentMusic();
    expect(titles(music.tracks)).toEqual(['收藏歌', '当前歌']);
    expect(music.currentTrackId).toBe(curId);
    expect(music.progress).toBe(42);
    expect(music.playMode).toBe('shuffle');
    expect(music.volume).toBe(0.35);
    expect(music.favorites).toEqual([favId]);
  });

  it('删除块：整层改成纯文本时只撤销该层旧 AI 数据；同层少一个块时只撤销该块对应的模块数据；其它楼层保留', () => {
    const liveDetail = (name: string, tag: string) => ({
      streamer: name,
      roomTitle: `${name}的直播间`,
      thought: `${tag}想法`,
      contents: [{ dialogue: `${tag}内容`, state: '' }],
      barrage: [{ name: `${tag}观众`, c: `${tag}弹幕` }],
    });
    const f4 = message(
      mod('live', liveDetail('四层主播', '四层')),
      mod('camera', { image: '四层照片', createdAt: T1 + 400 }),
      mod('music', { songs: [{ title: '四层歌', artist: '四层歌手', url: 'https://example.com/f4.mp3' }] }),
    );
    const f5 = message(
      mod('live', liveDetail('五层主播', '五层')),
      mod('camera', { image: '五层照片', createdAt: T1 + 500 }),
      mod('music', { songs: [{ title: '五层歌', artist: '五层歌手', url: 'https://example.com/f5.mp3' }] }),
    );
    const f6v1 = message(
      mod('live', liveDetail('六层主播', '六层旧')),
      mod('camera', { image: '六层旧照片', createdAt: T1 + 600 }),
      mod('music', { songs: [{ title: '六层旧歌', artist: '六层歌手', url: 'https://example.com/f6old.mp3' }] }),
    );
    const f6v2 = message(
      mod('camera', { image: '六层新照片', createdAt: T1 + 700 }),
      mod('music', { songs: [{ title: '六层新歌', artist: '六层歌手', url: 'https://example.com/f6new.mp3' }] }),
    );

    expect(ingest(f5, 5)).toMatchObject({ blocks: 3, applied: 3 });
    expect(ingest(f6v1, 6)).toMatchObject({ blocks: 3, applied: 3 });
    expect(ingest(f4, 4)).toMatchObject({ blocks: 3, applied: 3 });

    // 四层正文变成纯文本：撤销四层的 3 个旧块，其它楼层保留。
    expect(ingest('四层的正文改成纯文字，不再嵌入任何手机内容。', 4)).toMatchObject({ blocks: 0, applied: 0, reset: 3 });
    let live = currentLive();
    expect(live.rooms.some(room => room.streamer === '四层主播')).toBe(false);
    expect(live.rooms.some(room => room.streamer === '五层主播')).toBe(true);
    expect(live.rooms.some(room => room.streamer === '六层主播')).toBe(true);
    let camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['五层照片', '六层旧照片']));
    let music = currentMusic();
    expect(new Set(titles(music.tracks))).toEqual(new Set(['五层歌', '六层旧歌']));

    // 四层的旧哈希已从各模块 appliedHashes 移除；五层 / 六层旧块哈希还在。
    const f4Hashes = parsePhoneAppBlocks(f4).map(block => block.hash);
    for (const moduleState of [storedLive(), storedCamera(), storedMusic()]) {
      for (const hash of f4Hashes) expect(moduleState.appliedHashes).not.toContain(hash);
    }
    expect(storedLive().appliedHashes).toEqual(expect.arrayContaining([blockHash(f5, 'live'), blockHash(f6v1, 'live')]));
    expect(storedCamera().appliedHashes).toEqual(expect.arrayContaining([blockHash(f5, 'camera'), blockHash(f6v1, 'camera')]));
    expect(storedMusic().appliedHashes).toEqual(expect.arrayContaining([blockHash(f5, 'music'), blockHash(f6v1, 'music')]));

    // 六层重新生成时删掉了 live 块、保留 camera + music：只撤销六层旧 AI 数据并重新写入两个新块。
    expect(ingest(f6v2, 6)).toMatchObject({ blocks: 2, applied: 2, reset: 3 });
    live = currentLive();
    expect(live.rooms.some(room => room.streamer === '六层主播')).toBe(false);
    expect(live.rooms.some(room => room.streamer === '五层主播')).toBe(true);
    camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['五层照片', '六层新照片']));
    music = currentMusic();
    expect(new Set(titles(music.tracks))).toEqual(new Set(['五层歌', '六层新歌']));
    expect(music.tracks.find(track => track.title === '六层新歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 6,
      blockHash: blockHash(f6v2, 'music'),
    });
    expect(camera.photos.find(photo => photo.caption === '六层新照片')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 6,
      blockHash: blockHash(f6v2, 'camera'),
    });
  });

  it('同层两个同类型块：直播详情 ×2 / 相机块 ×2 / 音乐块 ×2 都生效；payload 自带来源字段不可信；重生成时同层全部对账', () => {
    const evil = { chatId: 'evil', floor: 99, blockHash: 'evil' };
    const detail = (streamer: string, tag: string) => ({
      streamer,
      roomTitle: `${streamer}的直播间`,
      thought: `${tag}想法`,
      contents: [{ dialogue: `${tag}内容`, state: `${tag}状态` }],
      ranking: [{ name: `${tag}榜一`, score: 10 }],
      barrage: [{ name: `${tag}观众`, c: `${tag}弹幕`, source: evil }],
      superchat: [{ name: `${tag}榜一`, amount: 30, c: `${tag}SC`, source: evil }],
      aiSource: evil,
      aiDetailSource: evil,
      aiCreated: false,
    });
    const f7v1 = message(
      mod('live', detail('七层主播A', 'A')),
      mod('live', detail('七层主播B', 'B')),
      mod('camera', {
        source: evil,
        sourceMeta: evil,
        photos: [{ image: '七层相机甲', createdAt: T1 + 701, source: evil, sourceMeta: evil }],
      }),
      mod('camera', { photos: [{ image: '七层相机乙', createdAt: T1 + 702 }] }),
      mod('music', {
        sourceRef: evil,
        songs: [{ title: '七层歌甲', artist: '七层歌手甲', url: 'https://example.com/7a.mp3', sourceRef: evil }],
      }),
      mod('music', { songs: [{ title: '七层歌乙', artist: '七层歌手乙', url: 'https://example.com/7b.mp3' }] }),
    );
    expect(ingest(f7v1, 7)).toMatchObject({ blocks: 6, applied: 6, reset: 0 });

    // 两个 live 同类型块都在（各自新建一个房间），来源是 ingest 上下文而不是 payload 里的 evil。
    let live = currentLive();
    const roomA = live.rooms.find(room => room.streamer === '七层主播A')!;
    const roomB = live.rooms.find(room => room.streamer === '七层主播B')!;
    expect(roomA.contents.map(item => item.dialogue)).toEqual(['A内容']);
    expect(roomB.contents.map(item => item.dialogue)).toEqual(['B内容']);
    expect(roomA.aiCreated).toBe(true);
    expect(roomB.aiCreated).toBe(true);
    expect(roomA.aiSource).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 0) });
    expect(roomA.aiDetailSource).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 0) });
    expect(roomB.aiSource).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 1) });
    expect(roomB.aiDetailSource).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 1) });
    expect(roomA.barrage[0]!.source).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 0) });
    expect(roomA.superchat[0]!.source).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 0) });
    expect(roomB.barrage[0]!.source).toEqual({ chatId: CHAT, floor: 7, blockHash: blockHash(f7v1, 'live', 1) });

    // 两个 camera 块各生成一张照片，sourceMeta 各自指向自己的块；payload 的 source / sourceMeta 被忽略。
    let camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['七层相机甲', '七层相机乙']));
    expect(camera.photos.find(photo => photo.caption === '七层相机甲')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 7,
      blockHash: blockHash(f7v1, 'camera', 0),
    });
    expect(camera.photos.find(photo => photo.caption === '七层相机乙')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 7,
      blockHash: blockHash(f7v1, 'camera', 1),
    });
    for (const photo of camera.photos) expect(photo.sourceMeta!.chatId).not.toBe('evil');

    // 两个 music 块各生成一首歌，sourceRef 各自指向自己的块；payload 的 sourceRef 被忽略。
    let music = currentMusic();
    expect(new Set(titles(music.tracks))).toEqual(new Set(['七层歌甲', '七层歌乙']));
    expect(music.tracks.find(track => track.title === '七层歌甲')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 7,
      blockHash: blockHash(f7v1, 'music', 0),
    });
    expect(music.tracks.find(track => track.title === '七层歌乙')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 7,
      blockHash: blockHash(f7v1, 'music', 1),
    });

    // 同层重新生成（仍是每类两个块）：旧的两个房间 / 两张照片 / 两首歌全部撤销，新的全部进入。
    const f7v2 = message(
      mod('live', detail('七层新主播A', '新A')),
      mod('live', detail('七层新主播B', '新B')),
      mod('camera', { photos: [{ image: '七层新相机甲', createdAt: T1 + 801 }] }),
      mod('camera', { photos: [{ image: '七层新相机乙', createdAt: T1 + 802 }] }),
      mod('music', { songs: [{ title: '七层新歌甲', artist: '新甲', url: 'https://example.com/7na.mp3' }] }),
      mod('music', { songs: [{ title: '七层新歌乙', artist: '新乙', url: 'https://example.com/7nb.mp3' }] }),
    );
    expect(ingest(f7v2, 7)).toMatchObject({ blocks: 6, applied: 6, reset: 6 });

    live = currentLive();
    const streamers = live.rooms.map(room => room.streamer);
    expect(streamers).toEqual(expect.arrayContaining(['七层新主播A', '七层新主播B']));
    expect(streamers).not.toContain('七层主播A');
    expect(streamers).not.toContain('七层主播B');
    expect(live.rooms.find(room => room.streamer === '七层新主播A')!.contents.map(item => item.dialogue)).toEqual(['新A内容']);
    expect(live.rooms.find(room => room.streamer === '七层新主播B')!.contents.map(item => item.dialogue)).toEqual(['新B内容']);

    camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set(['七层新相机甲', '七层新相机乙']));

    music = currentMusic();
    expect(new Set(titles(music.tracks))).toEqual(new Set(['七层新歌甲', '七层新歌乙']));
    const newAhash = blockHash(f7v2, 'music', 0);
    expect(music.tracks.find(track => track.title === '七层新歌甲')!.sourceRef).toEqual({ chatId: CHAT, floor: 7, blockHash: newAhash });
  });

  it('保护旧数据与本地数据：无来源旧 AI、本地快门 / 自建曲目、其它聊天 / 楼层 / floor=null 数据保留；旧 AI 房间被就地更新后重生成仍保留', () => {
    // 预置无来源旧 AI 数据 + 本地数据（模拟 0.2.0 及本地操作）。
    let legacyLive = mergeLiveListData(createInitialLiveState(T1), { rooms: [{ name: '旧AI主播', title: '旧AI房间' }] }, T1);
    legacyLive = sendLiveBarrage(legacyLive, legacyLive.rooms[0]!.id, '旧房间本地弹幕', { name: '我', now: T1 + 1 });
    const legacyRoomId = legacyLive.rooms[0]!.id;
    phoneStore.state!.modules.live = legacyLive;

    let camSeed = createInitialCameraState(T1);
    camSeed = takePhoto(camSeed, T1 + 2);
    const shutterId = camSeed.photos[0]!.id;
    const shutterCaption = camSeed.photos[0]!.caption;
    camSeed.photos.push({
      ...camSeed.photos[0]!,
      id: 'legacy-ai-photo',
      caption: '旧AI照片（无来源）',
      source: 'ai',
      sourceMeta: undefined,
      createdAt: T1 - 5000,
    });
    phoneStore.state!.modules.camera = camSeed;

    let musSeed = createInitialMusicState(T1);
    musSeed.tracks.push(
      { id: 'legacy-ai-track', title: '旧AI曲目', artist: '旧歌手', url: '', duration: 0, cover: '', source: 'ai' },
      { id: 'custom-track', title: '自建曲目', artist: '我', url: '', duration: 0, cover: '', source: 'custom' },
    );
    musSeed = toggleMusicFavorite(musSeed, 'custom-track');
    musSeed = setMusicCurrentTrack(musSeed, 'legacy-ai-track', 12);
    musSeed = setMusicPlayMode(musSeed, 'single');
    musSeed = setMusicVolume(musSeed, 0.5);
    phoneStore.state!.modules.music = musSeed;

    // floor 2 v1：列表再次命中旧 AI 房间（只就地更新元数据，不把它变成 aiCreated）+ 新建二层房间，再各写一层新数据。
    const f2v1 = message(
      mod('liveList', { rooms: [{ name: '旧AI主播', title: '旧AI房间', roomDesc: '二层更新简介' }, { name: '二层新主播', title: '二层新直播间' }] }),
      mod('live', {
        streamer: '二层新主播',
        roomTitle: '二层新直播间',
        thought: '二层想法',
        contents: [{ dialogue: '二层内容', state: '' }],
        barrage: [{ name: '二层观众', c: '二层弹幕' }],
      }),
      mod('camera', { image: '二层新照片', createdAt: T1 + 100 }),
      mod('music', { songs: [{ title: '二层新歌', artist: '二层歌手', url: 'https://example.com/f2new.mp3' }] }),
    );
    expect(ingest(f2v1, 2)).toMatchObject({ blocks: 4, applied: 4, reset: 0 });

    // 其它聊天、同聊天其它楼层、floor=null 的块。
    const otherChat = message(
      mod('live', { streamer: '别聊天主播', roomTitle: '别聊天直播间', contents: [{ dialogue: '别聊天内容', state: '' }] }),
      mod('camera', { image: '别聊天照片', createdAt: T1 + 110 }),
      mod('music', { songs: [{ title: '别聊天歌', artist: '别聊天歌手', url: 'https://example.com/other.mp3' }] }),
    );
    expect(ingest(otherChat, 2, 'other-chat')).toMatchObject({ blocks: 3, applied: 3, reset: 0 });
    const f8 = message(
      mod('live', { streamer: '八层主播', roomTitle: '八层直播间', contents: [{ dialogue: '八层内容', state: '' }] }),
      mod('camera', { image: '八层照片', createdAt: T1 + 115 }),
      mod('music', { songs: [{ title: '八层歌', artist: '八层歌手', url: 'https://example.com/f8.mp3' }] }),
    );
    expect(ingest(f8, 8)).toMatchObject({ blocks: 3, applied: 3, reset: 0 });
    const nullFloor = message(
      mod('live', { streamer: '无楼层主播', roomTitle: '无楼层直播间', contents: [{ dialogue: '无楼层内容', state: '' }] }),
      mod('camera', { image: '无楼层照片', createdAt: T1 + 120 }),
      mod('music', { songs: [{ title: '无楼层歌', artist: '无楼层歌手', url: 'https://example.com/null.mp3' }] }),
    );
    expect(ingest(nullFloor, null)).toMatchObject({ blocks: 3, applied: 3, reset: 0 });

    // floor=null 仍会写入来源（floor: null），且重复回扫幂等。
    let live = currentLive();
    const nullRoom = live.rooms.find(room => room.streamer === '无楼层主播')!;
    expect(nullRoom.aiSource).toEqual({ chatId: CHAT, floor: null, blockHash: blockHash(nullFloor, 'live', 0) });
    expect(nullRoom.aiDetailSource).toEqual({ chatId: CHAT, floor: null, blockHash: blockHash(nullFloor, 'live', 0) });
    expect(currentCamera().photos.find(photo => photo.caption === '无楼层照片')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: null,
      blockHash: blockHash(nullFloor, 'camera', 0),
    });
    expect(currentMusic().tracks.find(track => track.title === '无楼层歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: null,
      blockHash: blockHash(nullFloor, 'music', 0),
    });
    const nullSnapshot = JSON.stringify(phoneStore.state!.modules);
    expect(ingest(nullFloor, null)).toMatchObject({ blocks: 3, applied: 0, skipped: 3, reset: 0 });
    expect(JSON.stringify(phoneStore.state!.modules)).toBe(nullSnapshot);

    // 二层 v1 后的状态：旧 AI 房间已被就地更新（仍无 aiCreated），二层新数据已有来源。
    live = currentLive();
    expect(live.rooms.map(room => room.streamer)).toEqual(['无楼层主播', '八层主播', '别聊天主播', '旧AI主播', '二层新主播']);
    const legacyUpdated = live.rooms.find(room => room.streamer === '旧AI主播')!;
    expect(legacyUpdated.id).toBe(legacyRoomId);
    expect(legacyUpdated.desc).toBe('二层更新简介');
    expect(legacyUpdated.aiCreated).toBeUndefined();
    expect(legacyUpdated.aiSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(f2v1, 'livelist') });
    expect(legacyUpdated.barrage.map(item => item.text)).toEqual(['旧房间本地弹幕']);

    // 二层 v2：换成另一个新房间 + 新照片 + 新歌。
    const f2v2 = message(
      mod('liveList', { rooms: [{ name: '二层新主播二', title: '二层新直播间二' }] }),
      mod('live', {
        streamer: '二层新主播二',
        roomTitle: '二层新直播间二',
        thought: '二层新想法二',
        contents: [{ dialogue: '二层新内容二', state: '' }],
      }),
      mod('camera', { image: '二层新照片二', createdAt: T1 + 200 }),
      mod('music', { songs: [{ title: '二层新歌二', artist: '二层歌手二', url: 'https://example.com/f2new2.mp3' }] }),
    );
    expect(ingest(f2v2, 2)).toMatchObject({ blocks: 4, applied: 4, reset: 4 });

    // 直播：只有二层新建的「二层新主播」被删；旧 AI 房间（无 aiCreated）只清来源保留；其它聊天 / 楼层 / null 楼层全保留。
    live = currentLive();
    const streamers = live.rooms.map(room => room.streamer);
    expect(new Set(streamers)).toEqual(new Set(['二层新主播二', '旧AI主播', '别聊天主播', '八层主播', '无楼层主播']));
    const legacyAfter = live.rooms.find(room => room.streamer === '旧AI主播')!;
    expect(legacyAfter.id).toBe(legacyRoomId);
    expect(legacyAfter.aiSource).toBeUndefined();
    expect(legacyAfter.aiDetailSource).toBeUndefined();
    expect(legacyAfter.origin).toBe('ai');
    expect(legacyAfter.barrage.map(item => item.text)).toEqual(['旧房间本地弹幕']);
    expect(live.rooms.some(room => room.streamer === '二层新主播')).toBe(false);
    const newRoom2 = live.rooms.find(room => room.streamer === '二层新主播二')!;
    expect(newRoom2.thought).toBe('二层新想法二');
    expect(newRoom2.contents.map(item => item.dialogue)).toEqual(['二层新内容二']);
    expect(newRoom2.aiSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(f2v2, 'livelist') });
    expect(newRoom2.aiDetailSource).toEqual({ chatId: CHAT, floor: 2, blockHash: blockHash(f2v2, 'live') });
    // 其它来源的房间原样保留
    const otherRoom = live.rooms.find(room => room.streamer === '别聊天主播')!;
    expect(otherRoom.aiSource).toEqual({ chatId: 'other-chat', floor: 2, blockHash: blockHash(otherChat, 'live') });
    expect(otherRoom.contents.map(item => item.dialogue)).toEqual(['别聊天内容']);
    const eightRoom = live.rooms.find(room => room.streamer === '八层主播')!;
    expect(eightRoom.aiSource).toEqual({ chatId: CHAT, floor: 8, blockHash: blockHash(f8, 'live') });
    const stillNullRoom = live.rooms.find(room => room.streamer === '无楼层主播')!;
    expect(stillNullRoom.contents.map(item => item.dialogue)).toEqual(['无楼层内容']);
    expect(stillNullRoom.aiSource).toEqual({ chatId: CHAT, floor: null, blockHash: blockHash(nullFloor, 'live', 0) });

    // 相机：本地快门 + 无来源旧 AI 照片 + 其它聊天 / 楼层 / null 楼层照片保留；二层旧照片被替换。
    const camera = currentCamera();
    expect(new Set(camera.photos.map(photo => photo.caption))).toEqual(new Set([
      shutterCaption,
      '旧AI照片（无来源）',
      '二层新照片二',
      '别聊天照片',
      '八层照片',
      '无楼层照片',
    ]));
    expect(camera.photos.some(photo => photo.caption === '二层新照片')).toBe(false);
    const shutterPhoto = camera.photos.find(photo => photo.id === shutterId)!;
    expect(shutterPhoto.source).toBe('shutter');
    expect(shutterPhoto.sourceMeta).toBeUndefined();
    const legacyPhoto = camera.photos.find(photo => photo.id === 'legacy-ai-photo')!;
    expect(legacyPhoto.source).toBe('ai');
    expect(legacyPhoto.sourceMeta).toBeUndefined();
    const otherPhoto = camera.photos.find(photo => photo.caption === '别聊天照片')!;
    expect(otherPhoto.sourceMeta).toEqual({ chatId: 'other-chat', floor: 2, blockHash: blockHash(otherChat, 'camera') });
    const eightPhoto = camera.photos.find(photo => photo.caption === '八层照片')!;
    expect(eightPhoto.sourceMeta).toEqual({ chatId: CHAT, floor: 8, blockHash: blockHash(f8, 'camera') });
    expect(camera.photos.find(photo => photo.caption === '无楼层照片')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: null,
      blockHash: blockHash(nullFloor, 'camera', 0),
    });
    expect(camera.photos.find(photo => photo.caption === '二层新照片二')!.sourceMeta).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(f2v2, 'camera'),
    });

    // 音乐：卡内曲库不写入 tracks；无来源旧 AI 曲目、自建曲目、其它聊天 / 楼层 / null 楼层曲目保留；二层旧歌被替换。
    const music = currentMusic();
    expect(new Set(titles(music.tracks))).toEqual(new Set([
      '旧AI曲目',
      '自建曲目',
      '二层新歌二',
      '别聊天歌',
      '八层歌',
      '无楼层歌',
    ]));
    expect(music.tracks.some(track => track.title === '二层新歌')).toBe(false);
    expect(music.tracks.find(track => track.id === 'legacy-ai-track')!.sourceRef).toBeUndefined();
    expect(music.tracks.find(track => track.id === 'custom-track')!.sourceRef).toBeUndefined();
    expect(music.tracks.find(track => track.title === '别聊天歌')!.sourceRef).toEqual({
      chatId: 'other-chat',
      floor: 2,
      blockHash: blockHash(otherChat, 'music'),
    });
    expect(music.tracks.find(track => track.title === '八层歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 8,
      blockHash: blockHash(f8, 'music'),
    });
    expect(music.tracks.find(track => track.title === '无楼层歌')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: null,
      blockHash: blockHash(nullFloor, 'music', 0),
    });
    expect(music.tracks.find(track => track.title === '二层新歌二')!.sourceRef).toEqual({
      chatId: CHAT,
      floor: 2,
      blockHash: blockHash(f2v2, 'music'),
    });
    // 本地播放状态 / 收藏 / 当前曲目保持
    expect(music.favorites).toEqual(['custom-track']);
    expect(music.currentTrackId).toBe('legacy-ai-track');
    expect(music.progress).toBe(12);
    expect(music.playMode).toBe('single');
    expect(music.volume).toBe(0.5);

    // 二层 v1 的旧哈希已从各模块 appliedHashes 移除；其它聊天 / 楼层 / null 楼层的哈希仍在。
    const f2v1Hashes = parsePhoneAppBlocks(f2v1).map(block => block.hash);
    for (const moduleState of [storedLive(), storedCamera(), storedMusic()]) {
      for (const hash of f2v1Hashes) expect(moduleState.appliedHashes).not.toContain(hash);
    }
    expect(storedLive().appliedHashes).toEqual(expect.arrayContaining([
      blockHash(otherChat, 'live'),
      blockHash(f8, 'live'),
      blockHash(nullFloor, 'live', 0),
    ]));
    const musicHashes = storedMusic().appliedHashes;
    expect(musicHashes).toEqual(expect.arrayContaining([
      blockHash(otherChat, 'music'),
      blockHash(f8, 'music'),
      blockHash(nullFloor, 'music', 0),
    ]));
  });

  it('模块入口：live / camera / music 默认导出都挂上 resetSource，同时保留 ingest', () => {
    expect(liveModule.resetSource).toBe(resetLiveSource);
    expect(cameraModule.resetSource).toBe(resetCameraSource);
    expect(musicModule.resetSource).toBe(resetMusicSource);
    expect(liveModule.ingest).toBeTypeOf('function');
    expect(cameraModule.ingest).toBeTypeOf('function');
    expect(musicModule.ingest).toBeTypeOf('function');
  });

  it('同层重新生成但部分块内容不变：先撤销再按原块重新 ingest，数据不丢也不重复；再次回扫幂等', () => {
    const liveListBlock = mod('liveList', { rooms: [{ name: '保留主播', title: '保留直播间' }] });
    const liveDetailBlock = mod('live', {
      streamer: '保留主播',
      roomTitle: '保留直播间',
      thought: '保留想法',
      contents: [{ dialogue: '保留内容', state: '' }],
      barrage: [{ name: '保留观众', c: '保留弹幕' }],
    });
    const cameraBlock = mod('camera', { image: '保留的相机照片', createdAt: T1 + 900 });
    const v1 = message(
      liveListBlock,
      liveDetailBlock,
      cameraBlock,
      mod('music', { songs: [{ title: '会被换掉的歌', artist: '歌手旧', url: 'https://example.com/old2.mp3' }] }),
    );
    const v2 = message(
      liveListBlock,
      liveDetailBlock,
      cameraBlock,
      mod('music', { songs: [{ title: '换上的新歌', artist: '歌手新', url: 'https://example.com/new2.mp3' }] }),
    );
    expect(ingest(v1, 4)).toMatchObject({ blocks: 4, applied: 4, reset: 0 });
    expect(blockHash(v1, 'live')).toBe(blockHash(v2, 'live'));
    expect(blockHash(v1, 'camera')).toBe(blockHash(v2, 'camera'));

    // 整层重新生成：捕获器先 resetSource + 清掉旧哈希，再把同一 live / camera 块按原内容重新 ingest。
    expect(ingest(v2, 4)).toMatchObject({ blocks: 4, applied: 4, reset: 4 });
    const live = currentLive();
    expect(live.rooms.map(room => room.streamer)).toEqual(['保留主播']);
    const room = live.rooms[0]!;
    expect(room.thought).toBe('保留想法');
    expect(room.contents.map(item => item.dialogue)).toEqual(['保留内容']);
    expect(room.barrage.map(item => item.text)).toEqual(['保留弹幕']);
    expect(room.aiSource).toEqual({ chatId: CHAT, floor: 4, blockHash: blockHash(v2, 'livelist') });
    expect(room.aiDetailSource).toEqual({ chatId: CHAT, floor: 4, blockHash: blockHash(v2, 'live') });
    const camera = currentCamera();
    expect(camera.photos.map(photo => photo.caption)).toEqual(['保留的相机照片']);
    expect(camera.photos[0]!.sourceMeta).toEqual({ chatId: CHAT, floor: 4, blockHash: blockHash(v2, 'camera') });
    const music = currentMusic();
    expect(titles(music.tracks)).toEqual(['换上的新歌']);

    // 再回扫一遍 v2：幂等。
    const snapshot = JSON.stringify(phoneStore.state!.modules);
    expect(ingest(v2, 4)).toMatchObject({ blocks: 4, applied: 0, skipped: 4, reset: 0 });
    expect(JSON.stringify(phoneStore.state!.modules)).toBe(snapshot);
  });
});
