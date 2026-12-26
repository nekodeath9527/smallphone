/**
 * 辅助功能 · 人物生成「AI 生成人物设定」（旧版 V6.19 fetchCharacterGeneration 的对应能力，1.0.0 task-9）。
 *
 * 与旧版一致：走「设置 → API 配置」自填的外部 AI（view `plotCharacters`），
 * 格式指导取「设置 → 预设配置 → 自动填充」的 `phone_other_settings.formatGuide[plotCharacters]`。
 *
 * 旧版口径：
 * - 生成结果先进现有草稿/预览（走本模块 normalizeCharacterDraft → generateLocalCharacterDraft
 *   的同一确认路径），不绕过「预览 → 加入手机通讯录」的人工确认；
 * - 可选「写入世界书」：往当前角色绑定的主世界书写 constant 条目——
 *   标题 `<人物|{name}>{name}`、内容 `<plot_characters>YAML</plot_characters>`、
 *   position before_character_definition、order 120；已有同名条目时更新而不是重复创建。
 */
import { phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { callExternalAi, extractJsonPayload, isExternalAiConfigured, type ExternalAiFetch } from '../../platform/external-ai';
import {
  getCurrentPrimaryWorldbook,
  readWorldbook,
  saveWorldbookEntries,
  type WorldbookEntryDraft,
} from '../../platform/worldbook';
import {
  generateLocalCharacterDraft,
  normalizeUtilityState,
  type CharacterDraft,
} from './view-model';

export interface PlotCharacterPayload {
  name: string;
  nickname: string;
  gender?: string;
  age?: string;
  identity?: string;
  appearance?: string;
  personality?: string;
  background?: string;
  relation?: string;
}

export interface UtilityGenerationResult {
  ok: boolean;
  /** 成功时返回解析出的人物（提示与写世界书用）。 */
  characters?: PlotCharacterPayload[];
  error?: string;
}

export interface UtilityWorldbookResult {
  ok: boolean;
  /** 成功时返回写入/更新的世界书名称。 */
  bookName?: string;
  /** 实际写入的条目数（同名去重后）。 */
  written?: number;
  error?: string;
}

export interface UtilityGenerationOptions {
  /** 注入 fetch（测试用）；缺省 globalThis.fetch。 */
  fetchImpl?: ExternalAiFetch;
  /** 覆盖当前时间（测试用）；缺省 Date.now()。 */
  now?: number;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as UnknownRecord) : {};
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function formatDateTime(ms: number): string {
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

interface ExistingDraftTimeInfo {
  at: number;
  label: string;
}

/** 上一版数据时间：已有最新人物草稿的创建/更新时间；没有草稿返回 null。 */
function readExistingDraftTime(): ExistingDraftTimeInfo | null {
  const raw = phoneStore.state ? (phoneStore.state.modules as UnknownRecord | undefined)?.utility : undefined;
  const utility = normalizeUtilityState(raw);
  let latest: ExistingDraftTimeInfo | null = null;
  for (const draft of utility.drafts) {
    const created = typeof draft.createdAt === 'number' && Number.isFinite(draft.createdAt) && draft.createdAt > 0 ? draft.createdAt : 0;
    const updated = typeof draft.updatedAt === 'number' && Number.isFinite(draft.updatedAt) && draft.updatedAt > 0 ? draft.updatedAt : 0;
    const at = Math.max(created, updated);
    if (at <= 0) continue;
    if (latest === null || at > latest.at) latest = { at, label: formatDateTime(at) };
  }
  return latest;
}

/** 当前联系人昵称列表（供 AI 参考避免撞名）；只读，不改 state。 */
function contactNames(): string[] {
  const card = phoneStore.state as unknown as { profile?: { contacts?: unknown } } | null;
  const contacts = Array.isArray(card?.profile?.contacts) ? (card!.profile!.contacts as unknown[]) : [];
  const names: string[] = [];
  for (const raw of contacts) {
    const record = asRecord(raw);
    const name = textOf(record.nickname) || textOf(record.name);
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

/** 把表单里已填的关键信息带给 AI（不强制）；空表单则说明可自由发挥。 */
function knownInfoText(): string {
  const utility = normalizeUtilityState(phoneStore.state ? (phoneStore.state.modules as UnknownRecord | undefined)?.utility : undefined);
  const draft: CharacterDraft | null = utility.drafts[0] ?? null;
  if (!draft) return '目前没有已填写的设定，请按剧情自由发挥。';
  const parts = [
    draft.name && `姓名：${draft.name}`,
    draft.nickname && `网名：${draft.nickname}`,
    draft.identity && `身份：${draft.identity}`,
    draft.personality.keywords.length > 0 && `性格关键词：${draft.personality.keywords.join('、')}`,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join('；') : '目前没有已填写的设定，请按剧情自由发挥。';
}

/** 构造用户提示：当前时间 + 上一批草稿时间 / 晚于它 + 生成 1–3 个剧情人物 + 严格输出契约。 */
function buildUserPrompt(contacts: string[], previous: ExistingDraftTimeInfo | null, now: number): string {
  const contactText = contacts.length > 0
    ? `现有手机联系人（避免重名）：${contacts.join('、')}`
    : '现有手机联系人：暂无。';
  const nowLabel = formatDateTime(now);
  const timeRule = previous !== null
    ? `当前时间 ${nowLabel}；已有最新人物草稿的时间是 ${previous.label}。本次生成的新人物设定属于当前剧情，必须晚于上一批草稿的时间（${previous.label}），不要早于它。`
    : `当前时间 ${nowLabel}；目前没有上一批人物草稿，以当前剧情时间为基准，人物设定不要早于当前时间。`;
  return [
    '你是剧情人物设定生成器。请根据当前剧情生成 1 到 3 个丰满立体的剧情人物（新配角即可，不要照抄现有联系人）。',
    timeRule,
    contactText,
    `已知信息：${knownInfoText()}`,
    '要求：',
    '- 只输出一个 JSON 对象，不要输出 Markdown 围栏以外的任何解释或多余文本。',
    '- JSON 结构：{"characters":[{"name":"真实姓名","nickname":"网名/昵称","gender":"性别","age":"年龄","identity":"一句话身份","appearance":"外貌（1-2 句）","personality":"性格（1-2 句）","background":"关键经历/背景（1-3 句）","relation":"与 {{user}} 的关系（类型+现状）"}]}。',
    '- characters 数组必须有 1 到 3 条；每个字段都是字符串；name 必填。',
  ].join('\n');
}

/** 从 AI 回复里解析出人物数组；解析不出任何有效人物返回 []。 */
function parseCharacters(payload: unknown): PlotCharacterPayload[] {
  const root = asRecord(payload);
  const list = Array.isArray(root.characters) ? root.characters : [];
  const out: PlotCharacterPayload[] = [];
  for (const raw of list) {
    const record = asRecord(raw);
    const name = textOf(record.name);
    if (name === '') continue;
    out.push({
      name,
      nickname: textOf(record.nickname) || name,
      gender: textOf(record.gender),
      age: textOf(record.age),
      identity: textOf(record.identity),
      appearance: textOf(record.appearance),
      personality: textOf(record.personality),
      background: textOf(record.background),
      relation: textOf(record.relation),
    });
  }
  return out;
}

/** AI 人物字段 → 通用 appearance/personality 文本（塞进本地草稿的对应槽位）。 */
function appearanceText(character: PlotCharacterPayload): string {
  const parts = [character.appearance].filter(item => item && item.trim() !== '');
  return parts.join('；');
}

function personalityText(character: PlotCharacterPayload): string {
  const parts = [character.personality].filter(item => item && item.trim() !== '');
  return parts.join('；');
}

/**
 * 「AI 生成人物设定」：调外部 AI 生成 1–3 个人物，并把每个解析成功的人物
 * 经本模块现有草稿路径（normalizeCharacterDraft → generateLocalCharacterDraft）填入草稿历史并选中预览。
 * 绝不直接改 profile.contacts——加入通讯录仍由用户在预览里确认。
 */
export async function generatePlotCharacters(options: UtilityGenerationOptions = {}): Promise<UtilityGenerationResult> {
  const state = phoneStore.state;
  if (!state) return { ok: false, error: '手机尚未加载完成，请稍后再试。' };
  if (!isExternalAiConfigured('plotCharacters')) {
    return { ok: false, error: '未配置外部 API：请到「设置 → API 配置」填写地址、密钥与模型并保存后再试。' };
  }
  const now = typeof options.now === 'number' && Number.isFinite(options.now) ? options.now : Date.now();
  const result = await callExternalAi({
    view: 'plotCharacters',
    user: buildUserPrompt(contactNames(), readExistingDraftTime(), now),
    timeoutMs: 45_000,
    fetchImpl: options.fetchImpl,
  });
  if (!result.ok) return { ok: false, error: result.error ?? '外部 AI 请求失败。' };
  const payload = extractJsonPayload(result.text);
  if (!payload) {
    return { ok: false, error: 'AI 返回的内容无法解析，请重试或调整「设置 → 预设配置 → 自动填充」里的格式指导。' };
  }
  const characters = parseCharacters(payload);
  if (characters.length === 0) {
    return { ok: false, error: 'AI 返回的内容里没有有效人物，请重试。' };
  }

  // 走现有草稿/预览路径：每个 AI 人物经 normalizeCharacterDraft 校验后本地生成草稿
  // （origin='local'，与本地「生成草稿」一致——加入通讯录仍由用户在预览里确认）。
  let lastState: unknown = state.modules?.utility;
  let savedNames = 0;
  for (const character of characters) {
    const hasAppearance = appearanceText(character) !== '';
    const hasPersonality = personalityText(character) !== '';
    const generation = generateLocalCharacterDraft(lastState, {
      name: character.name,
      nickname: character.nickname,
      identity: character.identity,
      impression: hasAppearance ? appearanceText(character) : '',
      overallRequirement: hasPersonality ? personalityText(character) : '',
    }, now);
    if (!generation.draft) continue;
    lastState = generation.state;
    savedNames += 1;
  }
  if (savedNames === 0) {
    return { ok: false, error: 'AI 返回的人物缺少姓名/网名，无法写入草稿，请重试。' };
  }
  setModuleState(state, 'utility', normalizeUtilityState(lastState, now));
  scheduleSave();
  return { ok: true, characters };
}

/** 人物设定 → 简单 YAML（旧版用 js-yaml stringify；这里按计划用简单手拼 key: value 行）。 */
function characterToYaml(character: PlotCharacterPayload): string {
  const lines = characterToPlotBody(character).map((item, index) => (index === 0 ? `- ${item}` : `  ${item}`));
  return ['plot_characters_output:', '  plot_characters:', ...lines].join('\n');
}

function characterToPlotBody(character: PlotCharacterPayload): string[] {
  const lines = [
    `name: ${JSON.stringify(character.name)}`,
    `nickname: ${JSON.stringify(character.nickname)}`,
    character.gender ? `gender: ${JSON.stringify(character.gender)}` : '',
    character.age ? `age: ${JSON.stringify(character.age)}` : '',
    character.identity ? `identity: ${JSON.stringify(character.identity)}` : '',
    character.appearance ? `appearance: ${JSON.stringify(character.appearance)}` : '',
    character.personality ? `personality: ${JSON.stringify(character.personality)}` : '',
    character.background ? `background: ${JSON.stringify(character.background)}` : '',
    character.relation ? `relation: ${JSON.stringify(character.relation)}` : '',
  ];
  return lines.filter(item => item !== '');
}

/** 旧版标题规则：`<人物|{name}>{name}`。 */
function worldbookEntryName(name: string): string {
  const trimmed = name.trim();
  return `<人物|${trimmed}>${trimmed}`;
}

/**
 * 可选「同时写入世界书」：往当前角色绑定的主世界书写 constant 条目。
 * - 每个人物一条：标题 `<人物|{name}>{name}`、内容 `<plot_characters>YAML</plot_characters>`、
 *   position before_character_definition、order 120（与旧版一致）；
 * - 同名条目（旧版标题或裸名字）视为已存在 → 更新而不是重复创建；
 * - 无主世界书 / 读取或保存失败都返回 `{ ok:false, error }`，绝不假装成功。
 */
export async function writePlotCharactersToWorldbook(characters: PlotCharacterPayload[]): Promise<UtilityWorldbookResult> {
  const bookName = await getCurrentPrimaryWorldbook();
  if (bookName === '') {
    return { ok: false, error: '未找到当前角色绑定的主世界书：请先在酒馆里给角色绑定世界书，再勾选「同时写入世界书」。' };
  }
  // 只读现有条目拿名字做去重；读取失败时也不阻断写入（saveWorldbookEntries 自己会再读一次）。
  const existing = await readWorldbook(bookName);
  const knownNames = new Set<string>();
  if (existing.ok) {
    for (const entry of existing.entries) {
      const name = entry.name.trim();
      if (name !== '') knownNames.add(name);
    }
  }

  const drafts: WorldbookEntryDraft[] = [];
  for (const character of characters) {
    const name = character.name.trim();
    if (name === '') continue;
    const title = worldbookEntryName(name);
    const bare = knownNames.has(name);
    const tagged = knownNames.has(title);
    if (bare || tagged) {
      // 已有条目：更新原条目（保留 uid），避免重复创建。
      const target = existing.ok
        ? existing.entries.find(entry => entry.name.trim() === (bare ? name : title))
        : null;
      drafts.push({
        uid: target?.uid,
        name: title,
        content: `<plot_characters>\n${characterToYaml(character)}\n</plot_characters>`,
        enabled: true,
        strategyType: 'constant',
        keys: [name],
        positionType: 'before_character_definition',
        order: 120,
      });
      continue;
    }
    drafts.push({
      name: title,
      content: `<plot_characters>\n${characterToYaml(character)}\n</plot_characters>`,
      enabled: true,
      strategyType: 'constant',
      keys: [name],
      positionType: 'before_character_definition',
      order: 120,
    });
  }
  if (drafts.length === 0) {
    return { ok: false, error: '没有可写入世界书的人物（缺少姓名）。' };
  }
  const saved = await saveWorldbookEntries(bookName, drafts);
  if (!saved.ok) {
    return { ok: false, error: saved.error ?? '写入世界书失败，请稍后再试。' };
  }
  return { ok: true, bookName, written: drafts.length };
}
