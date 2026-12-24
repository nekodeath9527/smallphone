/**
 * 相机「AI 生成画面」（旧版 V6.19 相机 AI 生成 date/time/image 的对应能力，1.0.0 task-9）。
 *
 * 与旧版一致：拍摄描述面板里的描述走「设置 → API 配置」自填的外部 AI（view `camera`），
 * 把简短的拍摄描述扩写成完整的画面文本（日期 / 时间 / 画面细节），格式指导取
 * 「设置 → 预设配置 → 自动填充」的 `phone_other_settings.formatGuide[camera]`。
 *
 * 与旧版差异：新版没有外部绘图 API，也不下载图片——生成结果只写回本地草稿
 * `draft.description`（下次按快门成为配文与场景推断依据），绝不 ingest、不动相册。
 */
import { phoneStore } from '../../app/store';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import {
  CAMERA_DESCRIPTION_MAX,
  cleanCameraText,
  normalizeCameraState,
} from './view-model';

export interface CameraSceneResult {
  ok: boolean;
  /** 成功时返回写回草稿的画面文本。 */
  description?: string;
  error?: string;
}

export interface CameraSceneOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
}

type UnknownRecord = Record<string, unknown>;

/** 联系人昵称列表（优先 nickname），供 AI 把画面里的人写成真人；只读，不改 state。 */
function contactNames(): string[] {
  const card = phoneStore.state as unknown as { profile?: { contacts?: unknown } } | null;
  const contacts = Array.isArray(card?.profile?.contacts) ? (card!.profile!.contacts as unknown[]) : [];
  const names: string[] = [];
  for (const raw of contacts) {
    const record = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as UnknownRecord) : {};
    const name = typeof record.nickname === 'string' && record.nickname.trim() !== ''
      ? record.nickname.trim()
      : typeof record.name === 'string' ? record.name.trim() : '';
    if (name) names.push(name);
  }
  return names;
}

/** 构造用户提示：把拍摄描述扩写成画面文本 + 严格输出契约。 */
function buildUserPrompt(description: string, characters: string[], contacts: string[]): string {
  const now = new Date();
  const dateText = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const contactText = contacts.length > 0
    ? `可用人物名（优先从这里选）：${contacts.join('、')}`
    : '可用人物名：没有联系人，画面里不要写具体人名。';
  const peopleText = characters.length > 0
    ? `拍摄者已选中画面人物：${characters.join('、')}（画面要写到这些人）。`
    : '';
  return [
    `你是手机相机的画面描述器。请把下面这条拍摄描述扩写成一段可直接当照片配文的画面文本，要包含日期（${dateText}）、时间（${hh}:${mm}）与画面细节（光线、场景、人物动作）。`,
    peopleText,
    contactText,
    '拍摄描述：',
    description,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"date":"' + dateText + '","time":"' + `${hh}:${mm}` + '","image":"扩写后的画面文本（60 字以内，一段话）"}。',
    '- image 为纯文本，不要 HTML/Markdown；人物只能用上面给出的人物名或「我」。',
  ].filter(item => item !== '').join('\n');
}

/**
 * 相机「AI 生成画面」：把草稿描述扩写成画面文本并写回 draft.description（本地，不 ingest）。
 * 无草稿描述时返回可读提示；失败不写 state。
 */
export async function generateCameraScene(options: CameraSceneOptions = {}): Promise<CameraSceneResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };
  const draft = normalizeCameraState(state.modules?.camera).draft;
  if (draft.description.trim() === '') {
    return { ok: false, error: '请先填写拍摄描述，再点「AI 生成画面」。' };
  }
  if (!isExternalAiConfigured('camera')) {
    return { ok: false, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' };
  }
  const result = await callExternalAi({
    view: 'camera',
    user: buildUserPrompt(draft.description.trim(), draft.characters, contactNames()),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。' };
  }
  const record = payload as UnknownRecord;
  const image = typeof record.image === 'string' ? record.image : (typeof record.description === 'string' ? record.description : '');
  const description = cleanCameraText(image, CAMERA_DESCRIPTION_MAX);
  if (description === '') {
    return { ok: false, error: 'AI 返回的画面文本为空，请重试。' };
  }
  return { ok: true, description };
}
