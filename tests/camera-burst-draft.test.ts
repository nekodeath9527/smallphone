import { describe, expect, it } from 'vitest';
import type { CardState } from '../src/core/card-state';
import { getModuleState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import { ingestCamera } from '../src/modules/camera/ingest';
import {
  CAMERA_BURST_COUNTS,
  CAMERA_DESCRIPTION_MAX,
  CAMERA_DRAFT_CHARACTER_LIMIT,
  burstLabel,
  cameraDraftLabel,
  clearCameraDraftCharacters,
  coerceCameraBurstCount,
  createInitialCameraState,
  cycleCameraBurstCount,
  getMediaById,
  getSceneMeta,
  isCameraBurstCount,
  isCameraDraftEmpty,
  listAlbumItems,
  normalizeCameraDraft,
  normalizeCameraState,
  pressCameraShutter,
  resetCameraDraft,
  setCameraBurstCount,
  setCameraDraftDescription,
  setCameraMode,
  takePhoto,
  toggleCameraDraftCharacter,
  type CameraState,
} from '../src/modules/camera/view-model';

const T0 = 1_800_000_000_000;
const SECOND = 1000;

describe('camera · 连拍档位（旧版模式区的等价能力）', () => {
  it('CAMERA_BURST_COUNTS 是 1/3/5/10；默认单张', () => {
    expect(CAMERA_BURST_COUNTS).toEqual([1, 3, 5, 10]);
    const state = createInitialCameraState(T0);
    expect(state.burstCount).toBe(1);
    expect(isCameraBurstCount(1)).toBe(true);
    expect(isCameraBurstCount(3)).toBe(true);
    expect(isCameraBurstCount(5)).toBe(true);
    expect(isCameraBurstCount(10)).toBe(true);
    expect(isCameraBurstCount(2)).toBe(false);
    expect(isCameraBurstCount('3')).toBe(false);
  });

  it('coerceCameraBurstCount 容错：数字字符串 / 非法值 / 缺失', () => {
    expect(coerceCameraBurstCount(3)).toBe(3);
    expect(coerceCameraBurstCount('5')).toBe(5);
    expect(coerceCameraBurstCount('10')).toBe(10);
    expect(coerceCameraBurstCount(2)).toBe(1);
    expect(coerceCameraBurstCount('abc')).toBe(1);
    expect(coerceCameraBurstCount(null)).toBe(1);
    expect(coerceCameraBurstCount(undefined, 3)).toBe(3);
    expect(coerceCameraBurstCount(99, 5)).toBe(5);
  });

  it('burstLabel 输出中文档位文案', () => {
    expect(burstLabel(1)).toBe('单张');
    expect(burstLabel(3)).toBe('3 连拍');
    expect(burstLabel(5)).toBe('5 连拍');
    expect(burstLabel(10)).toBe('10 连拍');
    expect(burstLabel('bad')).toBe('单张');
  });

  it('setCameraBurstCount 写入合法档位；非法值 / 重复设置保持原档位', () => {
    let state = createInitialCameraState(T0);
    state = setCameraBurstCount(state, 3, T0 + 1);
    expect(state.burstCount).toBe(3);
    // 相机动作每次都归一化（返回新对象），无副作用以内容相等判定。
    const same = setCameraBurstCount(state, 3, T0 + 2);
    expect(same.burstCount).toBe(3);
    expect(same.photos).toEqual(state.photos);
    expect(setCameraBurstCount(state, 2 as never, T0 + 3).burstCount).toBe(3);

    const restored = normalizeCameraState(JSON.parse(JSON.stringify(state)), T0 + 4);
    expect(restored.burstCount).toBe(3);
    const broken = normalizeCameraState({ burstCount: 'bad' }, T0 + 5);
    expect(broken.burstCount).toBe(1);
  });

  it('cycleCameraBurstCount 在 1 → 3 → 5 → 10 → 1 循环', () => {
    let state = createInitialCameraState(T0);
    const seen: number[] = [];
    for (let index = 0; index < 5; index += 1) {
      state = cycleCameraBurstCount(state, T0 + index);
      seen.push(state.burstCount);
    }
    expect(seen).toEqual([3, 5, 10, 1, 3]);
  });
});

describe('camera · 连拍拍照', () => {
  it('单张档位按快门只拍 1 张，captured=1', () => {
    const state = createInitialCameraState(T0);
    const result = pressCameraShutter(state, T0);
    expect(result.action).toBe('photo');
    expect(result.captured).toBe(1);
    expect(result.state.photos).toHaveLength(1);
  });

  it('3 / 5 / 10 连拍各拍出对应张数，id 唯一、最新在前、captured 正确', () => {
    for (const count of [3, 5, 10] as const) {
      let state = setCameraBurstCount(createInitialCameraState(T0), count, T0);
      const result = pressCameraShutter(state, T0 + SECOND);
      expect(result.action).toBe('photo');
      expect(result.captured).toBe(count);
      expect(result.state.photos).toHaveLength(count);
      expect(new Set(result.state.photos.map(item => item.id)).size).toBe(count);

      // 最新一张在最前（createdAt 最大）。
      const createdAts = result.state.photos.map(item => item.createdAt);
      expect(createdAts[0]).toBe(Math.max(...createdAts));
      expect(createdAts.at(-1)).toBe(Math.min(...createdAts));

      // 每张都标出连拍序号，方便回看。
      const captions = result.state.photos.map(item => item.caption);
      expect(captions.some(text => text.includes(`连拍 ${count}/${count}`))).toBe(true);
      expect(captions.some(text => text.includes('连拍 1/'))).toBe(true);
    }
  });

  it('连拍不改变档位；连续两次连拍累加张数', () => {
    let state = setCameraBurstCount(createInitialCameraState(T0), 3, T0);
    state = pressCameraShutter(state, T0 + SECOND).state;
    expect(state.burstCount).toBe(3);
    expect(state.photos).toHaveLength(3);
    state = pressCameraShutter(state, T0 + 2 * SECOND).state;
    expect(state.burstCount).toBe(3);
    expect(state.photos).toHaveLength(6);
    expect(listAlbumItems(state)).toHaveLength(6);
  });

  it('视频模式仍按快门录制，连拍档位不生效（captured=0）', () => {
    let state = setCameraBurstCount(createInitialCameraState(T0), 5, T0);
    state = setCameraMode(state, 'video', T0);
    const started = pressCameraShutter(state, T0 + SECOND);
    expect(started.action).toBe('video-start');
    expect(started.captured).toBe(0);
    expect(started.state.photos).toHaveLength(0);

    const stopped = pressCameraShutter(started.state, T0 + 4 * SECOND);
    expect(stopped.action).toBe('video-stop');
    expect(stopped.captured).toBe(0);
    expect(stopped.state.videos).toHaveLength(1);
  });

  it('连拍档位跨 refresh 保留', () => {
    let state = setCameraBurstCount(createInitialCameraState(T0), 10, T0);
    state = pressCameraShutter(state, T0 + SECOND).state;
    const restored = normalizeCameraState(JSON.parse(JSON.stringify(state)), T0 + 10 * SECOND);
    expect(restored.burstCount).toBe(10);
    expect(restored.photos).toHaveLength(10);
  });
});

describe('camera · 拍摄描述草稿', () => {
  it('默认草稿为空；normalizeCameraDraft 容错坏数据', () => {
    const state = createInitialCameraState(T0);
    expect(state.draft).toEqual({ description: '', characters: [] });
    expect(isCameraDraftEmpty(state.draft)).toBe(true);

    expect(normalizeCameraDraft(null)).toEqual({ description: '', characters: [] });
    expect(normalizeCameraDraft('bad')).toEqual({ description: '', characters: [] });
    expect(normalizeCameraDraft({ description: '  晚霞  ' })).toEqual({ description: '晚霞', characters: [] });
    expect(normalizeCameraDraft({ characters: ['青', '青', '', 42, '舟'] })).toEqual({
      description: '',
      characters: ['青', '舟'],
    });
  });

  it('描述截断到上限；人物去重并限量', () => {
    const long = '字'.repeat(CAMERA_DESCRIPTION_MAX + 50);
    expect(Array.from(setCameraDraftDescription(createInitialCameraState(T0), long, T0).draft.description)).toHaveLength(CAMERA_DESCRIPTION_MAX);

    let state = createInitialCameraState(T0);
    for (let index = 0; index < CAMERA_DRAFT_CHARACTER_LIMIT + 4; index += 1) {
      state = toggleCameraDraftCharacter(state, `角色${index}`, T0 + index);
    }
    expect(state.draft.characters).toHaveLength(CAMERA_DRAFT_CHARACTER_LIMIT);
  });

  it('setCameraDraftDescription 写入 / 清空；重复设置保持原描述', () => {
    let state = createInitialCameraState(T0);
    state = setCameraDraftDescription(state, '  校园暮色下的天台  ', T0 + 1);
    expect(state.draft.description).toBe('校园暮色下的天台');
    const same = setCameraDraftDescription(state, '校园暮色下的天台', T0 + 2);
    expect(same.draft.description).toBe('校园暮色下的天台');
    expect(same.photos).toEqual(state.photos);
    state = setCameraDraftDescription(state, '', T0 + 3);
    expect(state.draft.description).toBe('');
    expect(isCameraDraftEmpty(state.draft)).toBe(true);
  });

  it('toggleCameraDraftCharacter 可反复切换；清空人物保留描述', () => {
    let state = setCameraDraftDescription(createInitialCameraState(T0), '一起看海', T0);
    state = toggleCameraDraftCharacter(state, '青', T0 + 1);
    state = toggleCameraDraftCharacter(state, '舟', T0 + 2);
    expect(state.draft.characters).toEqual(['青', '舟']);

    state = toggleCameraDraftCharacter(state, '青', T0 + 3);
    expect(state.draft.characters).toEqual(['舟']);

    state = clearCameraDraftCharacters(state, T0 + 4);
    expect(state.draft.characters).toEqual([]);
    expect(state.draft.description).toBe('一起看海');

    // 空白名字不写入（保持原人物列表）。
    expect(toggleCameraDraftCharacter(state, '   ', T0 + 5).draft.characters).toEqual([]);
  });

  it('resetCameraDraft 清空描述与人物；空草稿保持空', () => {
    let state = setCameraDraftDescription(createInitialCameraState(T0), '某个画面', T0);
    state = toggleCameraDraftCharacter(state, '青', T0 + 1);
    const reset = resetCameraDraft(state, T0 + 2);
    expect(reset.draft).toEqual({ description: '', characters: [] });
    expect(resetCameraDraft(reset, T0 + 3).draft).toEqual({ description: '', characters: [] });
  });

  it('草稿跨 refresh 保留；坏草稿回落为空', () => {
    let state = setCameraDraftDescription(createInitialCameraState(T0), '傍晚的操场', T0);
    state = toggleCameraDraftCharacter(state, '林深见露', T0 + 1);
    const restored = normalizeCameraState(JSON.parse(JSON.stringify(state)), T0 + 2);
    expect(restored.draft).toEqual({ description: '傍晚的操场', characters: ['林深见露'] });

    // characters 不是数组 → 回落空列表；description 非字符串 → 按模块既有规则转文本（42 → '42'）。
    const broken = normalizeCameraState({ draft: { description: 42, characters: 'oops' } }, T0 + 3);
    expect(broken.draft.characters).toEqual([]);
    expect(broken.draft.description).toBe('42');
    const empty = normalizeCameraState({ draft: { description: null, characters: [] } }, T0 + 4);
    expect(empty.draft).toEqual({ description: '', characters: [] });
  });

  it('cameraDraftLabel 拼接人物与描述', () => {
    expect(cameraDraftLabel({ description: '', characters: [] })).toBe('');
    expect(cameraDraftLabel({ description: '看海', characters: [] })).toBe('看海');
    expect(cameraDraftLabel({ description: '', characters: ['青', '舟'] })).toBe('青、舟');
    expect(cameraDraftLabel({ description: '看海', characters: ['青'] })).toBe('青 · 看海');
    expect(cameraDraftLabel(null)).toBe('');
  });
});

describe('camera · 拍摄描述影响成片', () => {
  it('有描述时用它当配文，并按描述推断场景', () => {
    let state = setCameraDraftDescription(createInitialCameraState(T0), '图书馆三楼看书的下午', T0);
    state = takePhoto(state, T0 + SECOND);
    const photo = state.photos[0]!;
    expect(photo.caption).toBe('图书馆三楼看书的下午');
    expect(photo.scene).toBe('library');
    expect(photo.sceneName).toBe(getSceneMeta('library').name);
    expect(photo.palette).toEqual(getSceneMeta('library').palette);
  });

  it('有描述时描述优先于当前选中场景（旧版 image 描述驱动画面）', () => {
    let state = createInitialCameraState(T0);
    state = { ...state, settings: { ...state.settings, scene: 'classroom' } };
    state = setCameraDraftDescription(state, '天台上抬头看城市的夜景', T0 + 1);
    state = takePhoto(state, T0 + SECOND);
    expect(state.photos[0]!.scene).toBe('rooftop');
  });

  it('无描述时仍用当前场景与默认配文', () => {
    const state = takePhoto(createInitialCameraState(T0), T0 + SECOND);
    const photo = state.photos[0]!;
    expect(photo.scene).toBe('campus-dusk');
    expect(photo.caption).toContain(getSceneMeta('campus-dusk').name);
  });

  it('选中的人物会记录到成片上；没选人不写 characters 字段', () => {
    let state = toggleCameraDraftCharacter(createInitialCameraState(T0), '青', T0);
    state = toggleCameraDraftCharacter(state, '舟', T0 + 1);
    state = takePhoto(state, T0 + SECOND);
    expect(state.photos[0]!.characters).toEqual(['青', '舟']);

    const plain = takePhoto(createInitialCameraState(T0), T0 + SECOND);
    expect(plain.photos[0]!.characters).toBeUndefined();
  });

  it('连拍时每张都带描述与人物', () => {
    let state = setCameraBurstCount(createInitialCameraState(T0), 3, T0);
    state = setCameraDraftDescription(state, '天台夜色下的合影', T0 + 1);
    state = toggleCameraDraftCharacter(state, '青', T0 + 2);
    const result = pressCameraShutter(state, T0 + SECOND);
    expect(result.captured).toBe(3);
    for (const photo of result.state.photos) {
      expect(photo.caption).toContain('天台夜色下的合影');
      expect(photo.scene).toBe('rooftop');
      expect(photo.characters).toEqual(['青']);
    }
  });

  it('成片上的 characters 跨 refresh 保留且去重', () => {
    let state = setCameraDraftDescription(createInitialCameraState(T0), '教室午后', T0);
    state = toggleCameraDraftCharacter(state, '青', T0 + 1);
    state = takePhoto(state, T0 + SECOND);
    const photo = state.photos[0]!;
    const raw = JSON.parse(JSON.stringify(state)) as Record<string, unknown>;
    (raw.photos as Array<Record<string, unknown>>)[0]!.characters = ['青', '青', '', 42, '舟'];
    const restored = normalizeCameraState(raw, T0 + 3);
    expect(getMediaById(restored, photo.id)!.characters).toEqual(['青', '舟']);
  });
});

describe('camera · AI 块的画面人物（characters）兼容', () => {
  function makeCard(): CardState {
    return { modules: {}, profile: {}, assets: {}, settings: { enabledModules: {} }, updatedAt: 0 } as unknown as CardState;
  }

  function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
    return {
      type: 'camera',
      attrs: {},
      chatId: 'chat-1',
      floor: 7,
      messageHash: 'msg-hash-1',
      blockHash: 'block-hash-1',
      timestamp: T0,
      ...overrides,
    };
  }

  it('characters 数组写入成片；逗号 / 顿号分隔字符串也接受', () => {
    const card = makeCard();
    ingestCamera(card, {
      image: '天台夜色下的合影',
      date: '2026年12月24日',
      time: '20:15',
      characters: ['青', '舟'],
    }, ctx({ blockHash: 'ai-chars-1' }));
    const state = normalizeCameraState(getModuleState<unknown>(card, 'camera', undefined));
    expect(state.photos[0]!.characters).toEqual(['青', '舟']);

    const card2 = makeCard();
    ingestCamera(card2, {
      image: '教室里的下午',
      people: '青，舟、晚风',
    }, ctx({ blockHash: 'ai-chars-2' }));
    const state2 = normalizeCameraState(getModuleState<unknown>(card2, 'camera', undefined));
    expect(state2.photos[0]!.characters).toEqual(['青', '舟', '晚风']);
  });

  it('没有人物字段时不写 characters；坏值忽略', () => {
    const card = makeCard();
    ingestCamera(card, { image: '安静的操场' }, ctx({ blockHash: 'ai-chars-3' }));
    const state = normalizeCameraState(getModuleState<unknown>(card, 'camera', undefined));
    expect(state.photos[0]!.characters).toBeUndefined();

    const card2 = makeCard();
    ingestCamera(card2, { image: '图书馆的角落', characters: { bad: true } }, ctx({ blockHash: 'ai-chars-4' }));
    const state2 = normalizeCameraState(getModuleState<unknown>(card2, 'camera', undefined));
    expect(state2.photos[0]!.characters).toBeUndefined();
  });
});
