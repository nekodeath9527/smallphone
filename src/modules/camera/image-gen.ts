/**
 * 相机「AI 生图」（1.1.0 task-12 cam-img）。
 *
 * 与旧 V6.19 相机外部绘图一致：把拍摄描述（草稿）交给「设置 → 绘图配置」
 * （platform/image-gen 读取旧键 phone_novelai_config）生成一张真实图片，
 * 并把成片（data URL）按相册既有形状（CameraPhoto）直接加入相册。
 *
 * 与本地快门 / AI ingest 的差异：成片不是本地场景还原，而是真实位图；
 * 记录带 imageDataUrl（SceneArt 之外的 <img> 展示）。
 *
 * 幂等：blockHash = stableContentHash(dataUrl)。同一张图重复生图 → 不重复入库
 * （返回 {ok:true, added:false}）；重生成 / 回扫不受 appliedHashes 影响以外的逻辑。
 * 失败（未配置 / HTTP 错误 / 无草稿）：{ok:false, error}，不动相册、不 scheduleSave。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { stableContentHash } from '../../core/app-content';
import { getModuleState, setModuleState } from '../../core/card-state';
import { generateImage, type ImageGenFetch } from '../../platform/image-gen';
import {
  CAMERA_CAPTION_MAX,
  CAMERA_DESCRIPTION_MAX,
  cleanCameraText,
  createCameraId,
  getSceneMeta,
  inferSceneFromText,
  normalizeCameraState,
  type CameraPhoto,
  type CameraSourceMeta,
  type CameraState,
} from './view-model';

const CAMERA_MODULE_KEY = 'camera';
/** 生图提示词固定后缀（与 plan task-12 一致）。 */
const IMAGE_PROMPT_SUFFIX = '，手机拍照风格，贴合剧情';

export interface CameraImageResult {
  ok: boolean;
  /** 成功且新入库为 true；成功但同一张图已在相册（幂等跳过）为 false。 */
  added?: boolean;
  error?: string;
}

export interface CameraImageOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ImageGenFetch;
  /** 覆盖提示词的画面文本（缺省用拍摄描述草稿）。 */
  promptOverride?: string;
}

/**
 * 相机「AI 生图」：草稿描述（或 promptOverride）→ 真实绘图 → 真实照片入相册。
 * 成功写 state（camera 模块）+ scheduleSave 一次；失败不动相册。
 */
export async function generateCameraImage(options: CameraImageOptions = {}): Promise<CameraImageResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };

  const current: CameraState = normalizeCameraState(getModuleState(state, CAMERA_MODULE_KEY, undefined));
  const description = cleanCameraText(options.promptOverride ?? current.draft.description, CAMERA_DESCRIPTION_MAX);
  if (description.trim() === '') {
    return { ok: false, error: '请先填写拍摄描述或用「AI 生成画面」扩写' };
  }

  // 画面人物（拍摄描述面板选中）写进提示词，让绘图贴合「这张是谁的镜头」。
  const charactersText = current.draft.characters.length > 0
    ? `（画面人物：${current.draft.characters.join('、')}）`
    : '';
  const result = await generateImage(`${description}${charactersText}${IMAGE_PROMPT_SUFFIX}`, {
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '生成失败，请稍后再试。' };

  const dataUrl = result.dataUrl.trim();
  if (!/^data:image\//i.test(dataUrl)) {
    return { ok: false, error: '绘图 API 返回的不是图片数据，请稍后再试。' };
  }

  // 幂等：同一张图（同 dataUrl 指纹）已在相册 → 不重复入库。
  const blockHash = stableContentHash(dataUrl);
  if (current.appliedHashes.includes(blockHash)) return { ok: true, added: false };

  const now = Date.now();
  const scene = inferSceneFromText(description);
  const sceneMeta = getSceneMeta(scene);
  const caption = cleanCameraText(description, CAMERA_CAPTION_MAX) || 'AI 生成画面';
  const sourceMeta: CameraSourceMeta = { chatId: '', floor: null, blockHash };
  const photo: CameraPhoto = {
    id: createCameraId('photo', now),
    kind: 'photo',
    // 正在录制视频时生图：成片仍是照片，不干扰录制。
    mode: current.settings.mode === 'video' ? 'photo' : current.settings.mode,
    zoom: current.settings.zoom,
    filter: current.settings.filter,
    lens: current.settings.lens,
    caption,
    createdAt: now,
    scene: sceneMeta.id,
    sceneName: sceneMeta.name,
    palette: { ...sceneMeta.palette },
    raw: current.settings.raw,
    // 来源如实标 AI；不挂酒馆楼层（floor null / chatId 空），不会被重生成撤销。
    source: 'ai',
    sourceMeta,
    imageDataUrl: dataUrl,
    ...(current.draft.characters.length > 0 ? { characters: [...current.draft.characters] } : {}),
  };
  const next = normalizeCameraState({
    ...current,
    photos: [photo, ...current.photos],
    appliedHashes: [...current.appliedHashes, blockHash],
    updatedAt: now,
  }, now);
  setModuleState(state, CAMERA_MODULE_KEY, next);
  scheduleSave();
  return { ok: true, added: true };
}
