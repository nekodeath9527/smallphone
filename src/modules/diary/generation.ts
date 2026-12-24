/**
 * 日记「AI 生成日记」（旧版 V6.19 日记生成能力的对应实现，1.0.0 task-9 gen-life）。
 *
 * 与旧版一致：日记的「生成」走「设置 → API 配置」自填的外部 AI（view `diary`），
 * 让 AI 选一个联系人（或用户本人）以第一人称写今天日记；格式指导取
 * 「设置 → 预设配置 → 自动填充」的 `phone_other_settings.formatGuide[diary]`。
 *
 * 生成内容与 AI 内容块走同一条 ingest 路（ingestDiaryContent + stableContentHash），
 * 手动生成不带楼层（floor: null），不会被楼层重生成清掉（旧版「手动生成内容持久保留」）。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { stableContentHash } from '../../core/app-content';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import type { PhoneAppIngestContext } from '../types';
import { ingestDiaryContent } from './ingest';
import { diaryTodayKey } from './view-model';

export interface DiaryGenerationResult {
  ok: boolean;
  /** 成功时返回作者角色名（提示用）。 */
  character?: string;
  error?: string;
}

export interface DiaryGenerationOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
}

type UnknownRecord = Record<string, unknown>;

/** 当前联系人昵称列表（优先 nickname）+「我」，供 AI 选作者；只读，不改 state。 */
function contactNames(): string[] {
  const card = phoneStore.state as unknown as { profile?: { contacts?: unknown } } | null;
  const contacts = Array.isArray(card?.profile?.contacts) ? (card!.profile!.contacts as unknown[]) : [];
  const names: string[] = ['我'];
  for (const raw of contacts) {
    const record = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as UnknownRecord) : {};
    const name = typeof record.nickname === 'string' && record.nickname.trim() !== ''
      ? record.nickname.trim()
      : typeof record.name === 'string' ? record.name.trim() : '';
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

/** 构造用户提示：选一个联系人写今天日记 + 严格输出契约。 */
function buildUserPrompt(contacts: string[], today: string): string {
  return [
    `你是手机日记的作者。请从以下人物里选一个（优先非「我」的联系人），以 TA 的第一人称写一篇 ${today} 的日记，内容只写今天已经发生的事：${contacts.join('、')}。`,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"character":"作者名（必须来自上面给出的人物）","date":"' + today + '","weather":"☀️ 晴 / 18℃ 这类一行天气","content":"日记正文，可用\\n分段，纯文本，300 字以内","collection":{"name":"可选的纪念品名称","desc":"纪念品描述"} }。',
    '- content 为纯文本分段（不要 HTML 标签）；没有值得记录的纪念品就省略 collection。',
    '- character 只能用上面给出的人物名；日期必须是 ' + today + '。',
  ].join('\n');
}

/**
 * 日记「AI 生成日记」：调外部 AI 写一篇今天日记，经 ingestDiaryContent 入库并 scheduleSave。
 * 失败（未配置 / 网络 / 解析 / 缺作者或缺正文）不写 state，错误文案直接可展示。
 */
export async function generateDiaryEntry(options: DiaryGenerationOptions = {}): Promise<DiaryGenerationResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };
  if (!isExternalAiConfigured('diary')) {
    return { ok: false, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' };
  }
  const today = diaryTodayKey();
  const result = await callExternalAi({
    view: 'diary',
    user: buildUserPrompt(contactNames(), today),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  const payload = extractJsonPayload(result.text);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。' };
  }
  const payloadRecord = payload as UnknownRecord;
  const character = typeof payloadRecord.character === 'string' ? payloadRecord.character.trim() : '';
  const content = typeof payloadRecord.content === 'string' ? payloadRecord.content.trim() : '';
  if (character === '' || content === '') {
    return { ok: false, error: 'AI 返回的日记缺少作者或正文，请重试。' };
  }
  // 与 AI 内容块同一条入库路：同 blockHash 幂等去重；手动生成不带楼层，持久保留。
  const context: PhoneAppIngestContext = {
    type: 'diary',
    attrs: {},
    chatId: '',
    floor: null,
    messageHash: '',
    blockHash: stableContentHash(JSON.stringify(payload)),
    timestamp: Date.now(),
  };
  const consumed = ingestDiaryContent(state, payloadRecord, context);
  if (!consumed) return { ok: false, error: 'AI 返回的内容不是日记格式，请重试。' };
  scheduleSave();
  return { ok: true, character };
}
