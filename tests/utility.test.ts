import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import UtilityView from '../src/modules/utility/View.vue';
import type { CardState } from '../src/core/card-state';
import type { PhoneAppIngestContext } from '../src/modules/types';
import {
  CHARACTER_FORM_FIELDS,
  ROLE_CODE_MAX,
  ROLE_CODE_MIN,
  UTILITY_DRAFTS_LIMIT,
  addDraftToPhoneState,
  appendDraftContact,
  buildCharacterGenerationPrompt,
  createInitialUtilityState,
  deleteCharacterDraft,
  draftDisplayName,
  draftFieldsFromForm,
  emptyCharacterForm,
  findNextRoleCode,
  formatRoleCode,
  formFromDraft,
  generateLocalCharacterDraft,
  getCharacterDraft,
  isDraftInContacts,
  listCharacterDrafts,
  normalizeCharacterDraft,
  normalizeCharacterForm,
  normalizeUtilityState,
  selectCharacterDraft,
  serializeDraftSetting,
  splitKeywords,
  splitLines,
  updateCharacterDraft,
  usedRoleCodes,
  type CharacterDraft,
  type CharacterForm,
  type UtilityState,
} from '../src/modules/utility/view-model';
import { extractPlotCharactersPayload, ingestUtilityContent, mapPayloadToDrafts } from '../src/modules/utility/ingest';

const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();

/** 旧版人物生成的完整示例（research-life.md 的字段口径）。 */
const PLOT = {
  id: 'char_7f3a91c2',
  name: '沈知微',
  nickname: '微光',
  identity: '市立医院急诊科实习医生，兼职独立乐队主唱',
  appearance: {
    impression: '清瘦而安静，站在人群里不显眼，拿起麦克风却像换了一个人。',
    common: {
      hairColor: '冷调深棕，发尾有一点旧染的灰蓝',
      hairStyle: '及肩层次短发，常随手别到耳后',
      bangs: '侧分长刘海，露出一侧眉骨',
      eyeColor: '浅琥珀色',
      skinTone: '偏冷的瓷白',
      height: '168cm，肩线偏窄',
      build: '清瘦匀称',
    },
    traits: ['左腕戴一条磨旧的黑色发绳', '思考时会无意识用指节敲桌面'],
  },
  personality: {
    mbti: 'INFJ',
    keywords: ['冷静', '敏感', '嘴硬心软'],
    flaw: '习惯把求助当作给别人添麻烦',
    contradiction: '渴望被需要，却害怕真正依赖谁',
  },
  experience: [
    '大学时乐队鼓手突然退出，她顶着压力接主唱位置，从此学会在舞台上藏住紧张。',
    '实习第一年在急诊经历一次抢救失败，之后对「来不及」格外敏感。',
    '三年前和{{user}}在大学读书会认识，对方的一句「你唱得比你以为的好」让她记了很久。',
  ],
  relationships: [
    { with: '{{user}}', type: '读书会同好，后来是朋友', status: '疏远过一阵，最近因为音乐节重新联系', notes: '她嘴硬，很少主动道谢；被认真夸时会转移话题。雷点是被人替她做决定。' },
    { with: '周予安', type: '乐队鼓手', status: '搭档，互相拌嘴', notes: '排练时她负责定调，他负责拆台。' },
    { with: '林主任', type: '急诊科带教', status: '严厉但护短', notes: '嘴上嫌她毛躁，排班时总把最难的班留给她。' },
  ],
};

const PHONE = {
  id: 'char_7f3a91c2',
  name: '沈知微',
  nickname: '微光',
  email: 'weiguang@example.com',
  onlineStyle: '短句为主，少用感叹号；认真时句子突然变长，偶尔发冷幽默。',
  imageGen: {
    traitsTags: 'long hair, ash-brown hair, blue highlights, uneven bangs, amber eyes, slender, 168cm, adult, doctor, band singer',
    traitsNatural: '冷调深棕色及肩层次短发，发尾有旧染灰蓝，侧分长刘海，浅琥珀色眼睛，瓷白肤色，清瘦高挑，成年女性，急诊医生兼乐队主唱',
  },
};

const FLAT = {
  schemaVersion: 1,
  plot_characters: [PLOT],
  phone_data_characters: [PHONE],
};

function makeCard(contacts: unknown[] = [], backgrounds: string[] = []): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts, groups: [] },
    assets: { backgrounds, randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function ctx(overrides: Partial<PhoneAppIngestContext> = {}): PhoneAppIngestContext {
  return {
    type: 'plot_characters',
    attrs: {},
    chatId: 'chat-1',
    floor: 7,
    messageHash: 'msg-1',
    blockHash: 'plot-hash-1',
    timestamp: T0,
    ...overrides,
  };
}

function utilityOf(card: CardState): UtilityState {
  return card.modules.utility as UtilityState;
}

function filledForm(overrides: Partial<CharacterForm> = {}): CharacterForm {
  return {
    ...emptyCharacterForm(),
    overallRequirement: '更阴郁、更强反差',
    name: '沈知微',
    nickname: '微光',
    identity: '市立医院急诊科实习医生，兼职独立乐队主唱',
    impression: '清瘦而安静，站在人群里不显眼，拿起麦克风却像换了一个人。',
    hairColor: '冷调深棕，发尾有一点旧染的灰蓝',
    hairStyle: '及肩层次短发，常随手别到耳后',
    bangs: '侧分长刘海，露出一侧眉骨',
    eyeColor: '浅琥珀色',
    skinTone: '偏冷的瓷白',
    height: '168cm，肩线偏窄',
    build: '清瘦匀称',
    traits: '左腕戴一条磨旧的黑色发绳\n思考时会无意识用指节敲桌面',
    mbti: 'INFJ',
    keywords: '冷静, 敏感, 嘴硬心软',
    flaw: '习惯把求助当作给别人添麻烦',
    contradiction: '渴望被需要，却害怕真正依赖谁',
    experience: '大学时乐队鼓手突然退出，她顶着压力接主唱位置。\n实习第一年在急诊经历一次抢救失败。\n三年前和{{user}}在大学读书会认识。',
    relType: '读书会同好，后来是朋友',
    relStatus: '疏远过一阵，最近因为音乐节重新联系',
    relNotes: '她嘴硬，很少主动道谢；被认真夸时会转移话题。',
    otherRelations: '周予安 | 乐队鼓手 | 搭档，互相拌嘴 | 排练时她负责定调，他负责拆台。\n林主任 | 急诊科带教 | 严厉但护短 | 嘴上嫌她毛躁，排班时总把最难的班留给她。',
    email: 'weiguang@example.com',
    onlineStyle: '短句为主，少用感叹号；认真时句子突然变长，偶尔发冷幽默。',
    traitsTags: 'long hair, ash-brown hair, blue highlights, uneven bangs, amber eyes, slender, 168cm, adult, doctor, band singer',
    traitsNatural: '冷调深棕色及肩层次短发，发尾有旧染灰蓝，侧分长刘海，浅琥珀色眼睛，瓷白肤色，清瘦高挑，成年女性，急诊医生兼乐队主唱',
    ...overrides,
  };
}

function draftOf(overrides: Partial<CharacterForm> = {}, now = T0): CharacterDraft {
  return generateLocalCharacterDraft(undefined, filledForm(overrides), now).draft!;
}

// ---------------------------------------------------------------------------
// forms → draft fields
// ---------------------------------------------------------------------------
describe('utility · form fields and deterministic local mapping', () => {
  it('exposes 26 form fields, empty defaults and line/keyword splitters', () => {
    expect(CHARACTER_FORM_FIELDS).toHaveLength(26);
    expect(new Set(CHARACTER_FORM_FIELDS.map(field => field.key)).size).toBe(26);
    const keys = CHARACTER_FORM_FIELDS.map(field => field.key);
    for (const expected of ['overallRequirement', 'name', 'nickname', 'identity', 'impression', 'traits', 'mbti', 'keywords', 'experience', 'relType', 'otherRelations', 'email', 'onlineStyle', 'traitsTags', 'traitsNatural']) {
      expect(keys).toContain(expected);
    }
    expect(CHARACTER_FORM_FIELDS.every(field => field.label.length > 0 && field.placeholder.length > 0)).toBe(true);
    expect(CHARACTER_FORM_FIELDS.find(field => field.key === 'traits')!.multiline).toBe(true);
    expect(CHARACTER_FORM_FIELDS.find(field => field.key === 'name')!.multiline).toBeUndefined();

    const empty = emptyCharacterForm();
    expect(Object.keys(empty).sort()).toEqual([...keys].sort());
    expect(Object.values(empty).every(value => value === '')).toBe(true);
    // 每次都是全新对象，互不共享。
    expect(emptyCharacterForm()).not.toBe(empty);

    expect(splitLines('  a\n- b\n\n• c ')).toEqual(['a', 'b', 'c']);
    expect(splitLines(['x\ny', 'z'])).toEqual(['x', 'y', 'z']);
    expect(splitLines('   ')).toEqual([]);
    expect(splitLines(7)).toEqual(['7']);
    expect(splitKeywords('冷静, 敏感，嘴硬心软; 冷静\n新词')).toEqual(['冷静', '敏感', '嘴硬心软', '新词']);
    expect(splitKeywords(['a', 'b', 'a'])).toEqual(['a', 'b']);
    expect(splitKeywords('')).toEqual([]);
    expect(splitKeywords(Array.from({ length: 12 }, (_, index) => `k${index}`))).toHaveLength(10);
  });

  it('normalizes a raw form (strings only, trims nothing, clips long text, drops unknown keys)', () => {
    expect(normalizeCharacterForm(null)).toEqual(emptyCharacterForm());
    expect(normalizeCharacterForm('oops')).toEqual(emptyCharacterForm());
    const raw = {
      name: ' 沈知微 ',
      nickname: '微光',
      identity: 42,
      overallRequirement: '要'.repeat(2500),
      email: 'a@b.c',
      evil: 'should be dropped',
      traits: ['not', 'a', 'string'],
    };
    const form = normalizeCharacterForm(raw);
    expect(form.name).toBe(' 沈知微 ');
    expect(form.nickname).toBe('微光');
    expect(form.email).toBe('a@b.c');
    expect(form.identity).toBe('');
    expect(form.traits).toBe('');
    expect(Array.from(form.overallRequirement)).toHaveLength(2000);
    expect('evil' in form).toBe(false);
    expect(Object.keys(form).sort()).toEqual(Object.keys(emptyCharacterForm()).sort());
  });

  it('maps filled fields into a structured draft (no AI invention, relationships from {{user}} + other lines)', () => {
    const fields = draftFieldsFromForm(filledForm());
    const form = filledForm();
    expect(fields).toMatchObject({
      name: '沈知微', nickname: '微光', identity: form.identity, overallRequirement: form.overallRequirement,
      email: 'weiguang@example.com', onlineStyle: form.onlineStyle,
      imageGen: { traitsTags: form.traitsTags, traitsNatural: form.traitsNatural },
      appearance: {
        impression: form.impression,
        common: {
          hairColor: form.hairColor, hairStyle: form.hairStyle, bangs: form.bangs, eyeColor: form.eyeColor,
          skinTone: form.skinTone, height: form.height, build: form.build,
        },
        traits: ['左腕戴一条磨旧的黑色发绳', '思考时会无意识用指节敲桌面'],
      },
      personality: { mbti: 'INFJ', keywords: ['冷静', '敏感', '嘴硬心软'], flaw: form.flaw, contradiction: form.contradiction },
    });
    expect(fields.experience).toEqual([
      '大学时乐队鼓手突然退出，她顶着压力接主唱位置。',
      '实习第一年在急诊经历一次抢救失败。',
      '三年前和{{user}}在大学读书会认识。',
    ]);
    expect(fields.relationships).toEqual([
      { with: '{{user}}', type: '读书会同好，后来是朋友', status: '疏远过一阵，最近因为音乐节重新联系', notes: '她嘴硬，很少主动道谢；被认真夸时会转移话题。' },
      { with: '周予安', type: '乐队鼓手', status: '搭档，互相拌嘴', notes: '排练时她负责定调，他负责拆台。' },
      { with: '林主任', type: '急诊科带教', status: '严厉但护短', notes: '嘴上嫌她毛躁，排班时总把最难的班留给她。' },
    ]);

    // 没有任何关系字段时 relationships 为空；其它未填字段保持空，不编造。
    const sparse = draftFieldsFromForm(filledForm({
      relType: '', relStatus: '', relNotes: '', otherRelations: '', traits: '', keywords: '', experience: '',
      impression: '', mbti: '', flaw: '', contradiction: '', hairColor: '',
    }));
    expect(sparse.relationships).toEqual([]);
    expect(sparse.experience).toEqual([]);
    expect(sparse.personality).toEqual({ mbti: '', keywords: [], flaw: '', contradiction: '' });
    expect(sparse.appearance.traits).toEqual([]);
    expect(sparse.appearance.common.hairColor).toBe('');
    expect(sparse.appearance.impression).toBe('');

    // 只有自由文本的关系行：放进 notes，不假装有类型/状态。
    const free = draftFieldsFromForm(filledForm({ relType: '', relStatus: '', relNotes: '', otherRelations: '与学姐关系微妙，互相试探' }));
    expect(free.relationships).toEqual([{ with: '', type: '', status: '', notes: '与学姐关系微妙，互相试探' }]);

    // 只填 relType（{{user}} 的关系）也会生成一条。
    const userOnly = draftFieldsFromForm(filledForm({ relType: '同事', relStatus: '', relNotes: '', otherRelations: '' }));
    expect(userOnly.relationships).toEqual([{ with: '{{user}}', type: '同事', status: '', notes: '' }]);
  });

  it('round-trips draft → form and handles the deterministic placeholder for an empty form', () => {
    const filled = filledForm();
    expect(formFromDraft(draftOf())).toEqual(filled);
    expect(formFromDraft(null)).toEqual(emptyCharacterForm());
    expect(formFromDraft(undefined)).toEqual(emptyCharacterForm());

    const emptyDraft = draftOf({ ...emptyCharacterForm() });
    expect(emptyDraft).toMatchObject({
      name: '未命名角色', nickname: '新朋友', identity: '', overallRequirement: '',
      appearance: { impression: '', common: { hairColor: '', hairStyle: '', bangs: '', eyeColor: '', skinTone: '', height: '', build: '' }, traits: [] },
      personality: { mbti: '', keywords: [], flaw: '', contradiction: '' },
      experience: [], relationships: [], email: '', onlineStyle: '', imageGen: { traitsTags: '', traitsNatural: '' },
    });
    expect(draftDisplayName(emptyDraft)).toBe('未命名角色');
    // 占位名回填表单时还原为空字段（用户可继续编辑，而不是被占位名绑住）。
    expect(formFromDraft(emptyDraft)).toEqual(emptyCharacterForm());
    expect(draftDisplayName(null)).toBe('未命名角色');
    expect(draftDisplayName({ name: '  ', nickname: '微光' } as CharacterDraft)).toBe('微光');
    expect(draftDisplayName({ name: '沈知微', nickname: '微光' } as CharacterDraft)).toBe('沈知微');

    // 只填姓名或只填网名都不会得到空名草稿。
    const onlyNick = draftOf({ ...emptyCharacterForm(), nickname: '只有网名' });
    expect(onlyNick.name).toBe('只有网名');
    expect(onlyNick.nickname).toBe('只有网名');
    const onlyName = draftOf({ ...emptyCharacterForm(), name: '只有名字' });
    expect(onlyName.name).toBe('只有名字');
    expect(onlyName.nickname).toBe('只有名字');
  });
});

// ---------------------------------------------------------------------------
// normalize draft / state
// ---------------------------------------------------------------------------
describe('utility · draft and state normalization', () => {
  it('normalizes raw character drafts with aliases and rejects nameless/invalid input', () => {
    expect(normalizeCharacterDraft(null)).toBeNull();
    expect(normalizeCharacterDraft('oops')).toBeNull();
    expect(normalizeCharacterDraft([])).toBeNull();
    expect(normalizeCharacterDraft({})).toBeNull();
    expect(normalizeCharacterDraft({ name: '   ', nickname: '  ' })).toBeNull();
    expect(normalizeCharacterDraft({ identity: '只有身份' })).toBeNull();

    const aliased = normalizeCharacterDraft({
      realName: '顾青', screenName: '阿青', title: '独立乐队吉他手', overall: '更冷一点',
      hairColor: '银灰', eyeColor: '浅蓝', traits: '左耳钉\n琴茧', keywords: '冷淡, 专注', weakness: '怕生',
      experiences: ['高中组过乐队', '大学退学做巡演'], relations: [{ name: '{{user}}', relation: '朋友', state: '熟络', desc: '互相吐槽' }],
      mail: 'guqing@example.com', chatStyle: '短句，偶尔发冷笑话', traitsTags: 'silver hair, blue eyes', traitsNatural: '银灰色短发，浅蓝眼睛',
      createdAt: T0 - 1000, origin: 'local',
    })!;
    expect(aliased).toMatchObject({
      name: '顾青', nickname: '阿青', identity: '独立乐队吉他手', overallRequirement: '更冷一点',
      appearance: {
        common: { hairColor: '银灰', eyeColor: '浅蓝' },
        traits: ['左耳钉', '琴茧'],
      },
      personality: { keywords: ['冷淡', '专注'], flaw: '怕生' },
      experience: ['高中组过乐队', '大学退学做巡演'],
      relationships: [{ with: '{{user}}', type: '朋友', status: '熟络', notes: '互相吐槽' }],
      email: 'guqing@example.com', onlineStyle: '短句，偶尔发冷笑话',
      imageGen: { traitsTags: 'silver hair, blue eyes', traitsNatural: '银灰色短发，浅蓝眼睛' },
      origin: 'local', createdAt: T0 - 1000,
    });
    expect(aliased.nickname).toBe('阿青');

    // 只有昵称 → name 也用昵称；只有姓名 → nickname 也用姓名。
    expect(normalizeCharacterDraft({ nickname: '只有昵称' })).toMatchObject({ name: '只有昵称', nickname: '只有昵称' });
    expect(normalizeCharacterDraft({ name: '只有名字' })).toMatchObject({ name: '只有名字', nickname: '只有名字' });
    // 缺省 origin = ai，id 稳定生成。
    const first = normalizeCharacterDraft({ name: '只有名字' })!;
    expect(first.origin).toBe('ai');
    expect(first.id).toMatch(/^util-draft-/);
    expect(normalizeCharacterDraft({ name: '只有名字' })!.id).toBe(first.id);
    // 关系映射对象写法（旧版可能把关系写成 {角色: {...}}）。
    const mapped = normalizeCharacterDraft({ name: '甲', relationships: { '{{user}}': { type: '同桌', status: '暧昧', notes: '互相借笔记' } } })!;
    expect(mapped.relationships).toEqual([{ with: '{{user}}', type: '同桌', status: '暧昧', notes: '互相借笔记' }]);
  });

  it('normalizes utility state from drafts/history/single shapes, dedupes, sorts, caps and filters hashes', () => {
    const state = normalizeUtilityState({
      drafts: [
        { id: 'a', name: '甲', createdAt: 200, updatedAt: 200 },
        { id: 'b', name: '乙', createdAt: 100, updatedAt: 100 },
        { id: 'a', name: '甲改', createdAt: 300, updatedAt: 300 },
        { name: '' },
        null,
      ],
      appliedHashes: ['h1', 'h1', '', 3, 'h2'],
      selectedDraftId: 'b',
      createdAt: 50,
      updatedAt: 900,
    }, T0);
    expect(state.drafts.map(draft => [draft.id, draft.name])).toEqual([['a', '甲改'], ['b', '乙']]);
    expect(state.selectedDraftId).toBe('b');
    expect(state.appliedHashes).toEqual(['h1', 'h2']);
    expect(state.createdAt).toBe(50);
    expect(state.updatedAt).toBe(900);

    // 非法 selectedDraftId → 回落到第一篇。
    expect(normalizeUtilityState({ drafts: [{ id: 'x', name: '甲' }], selectedDraftId: 'nope' }, T0).selectedDraftId).toBe('x');

    const fromArray = normalizeUtilityState([{ id: 'x', name: '数组草稿', createdAt: T0 - 10 }], T0);
    expect(fromArray.drafts).toHaveLength(1);
    expect(fromArray.drafts[0]).toMatchObject({ id: 'x', name: '数组草稿', nickname: '数组草稿' });

    const fromSingleDraft = normalizeUtilityState({ draft: { name: '单条草稿' } }, T0);
    expect(fromSingleDraft.drafts.map(draft => draft.name)).toEqual(['单条草稿']);
    const fromHistory = normalizeUtilityState({ history: [{ name: '历史草稿' }] }, T0);
    expect(fromHistory.drafts.map(draft => draft.name)).toEqual(['历史草稿']);
    const fromBare = normalizeUtilityState({ name: '裸草稿', nickname: '裸' }, T0);
    expect(fromBare.drafts.map(draft => draft.name)).toEqual(['裸草稿']);
    expect(fromBare.selectedDraftId).toBe(fromBare.drafts[0]!.id);

    const emptyInit = createInitialUtilityState(T0);
    expect(normalizeUtilityState(null, T0)).toMatchObject(emptyInit);
    expect(normalizeUtilityState('oops', T0)).toMatchObject(emptyInit);
    expect(normalizeUtilityState({ drafts: 'oops', appliedHashes: 'x' }, T0)).toMatchObject(emptyInit);
    expect(normalizeUtilityState({ drafts: [null, 'x', { name: '  ' }] }, T0).drafts).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// local draft actions
// ---------------------------------------------------------------------------
describe('utility · local draft history actions', () => {
  it('generates a local draft into history, selects it, and keeps history newest-first', () => {
    const first = generateLocalCharacterDraft(undefined, filledForm(), T0);
    expect(first.error).toBeNull();
    expect(first.draft).toMatchObject({ name: '沈知微', nickname: '微光', origin: 'local', createdAt: T0, updatedAt: T0 });
    expect(first.draft!.id).toMatch(/^util-draft-/);
    expect(first.state.drafts).toHaveLength(1);
    expect(first.state.drafts[0]!.id).toBe(first.draft!.id);
    expect(first.state.selectedDraftId).toBe(first.draft!.id);
    expect(first.state.appliedHashes).toEqual([]);
    expect(first.state.createdAt).toBe(T0);
    expect(first.state.updatedAt).toBe(T0);

    const second = generateLocalCharacterDraft(first.state, filledForm({ name: '顾青', nickname: '阿青' }), T0 + 10);
    expect(second.error).toBeNull();
    expect(second.draft!.id).not.toBe(first.draft!.id);
    expect(second.state.drafts.map(draft => draft.name)).toEqual(['顾青', '沈知微']);
    expect(second.state.selectedDraftId).toBe(second.draft!.id);
    expect(second.state.updatedAt).toBe(T0 + 10);
    // 输入 state 未被就地修改。
    expect(first.state.drafts.map(draft => draft.name)).toEqual(['沈知微']);

    expect(listCharacterDrafts(second.state).map(draft => draft.name)).toEqual(['顾青', '沈知微']);
    expect(getCharacterDraft(second.state, first.draft!.id)).toMatchObject({ name: '沈知微', origin: 'local' });
    expect(getCharacterDraft(second.state, 'nope')).toBeNull();
    expect(getCharacterDraft(second.state, '')).toBeNull();
    expect(listCharacterDrafts(undefined)).toEqual([]);

    // 同表单再点一次生成：新增一张草稿（不覆盖历史）；历史封顶 50 张。
    let state: UtilityState = createInitialUtilityState(T0 - 100);
    for (let index = 0; index < UTILITY_DRAFTS_LIMIT + 5; index += 1) {
      state = generateLocalCharacterDraft(state, filledForm({ name: `角色${index}`, nickname: `昵称${index}` }), T0 + index * 10).state;
    }
    expect(UTILITY_DRAFTS_LIMIT).toBe(50);
    expect(state.drafts).toHaveLength(50);
    expect(state.drafts[0]!.name).toBe('角色54');
    expect(state.drafts[49]!.name).toBe('角色5');
    expect(state.drafts.some(draft => draft.name === '角色0')).toBe(false);
    expect(state.selectedDraftId).toBe(state.drafts[0]!.id);
  });

  it('updates a draft keeping identity metadata, and sets/normalizes edited fields', () => {
    const base = generateLocalCharacterDraft(undefined, filledForm(), T0);
    const id = base.draft!.id;
    const updated = updateCharacterDraft(base.state, id, filledForm({
      name: '沈知微', nickname: '微光2', identity: '新身份', email: 'new@example.com', traits: '只留一条特征',
    }), T0 + 1000);
    expect(updated.error).toBeNull();
    expect(updated.draft).toMatchObject({
      id, name: '沈知微', nickname: '微光2', identity: '新身份', email: 'new@example.com', origin: 'local',
      createdAt: T0, updatedAt: T0 + 1000, appearance: { traits: ['只留一条特征'] },
    });
    expect(updated.state.drafts).toHaveLength(1);
    expect(updated.state.selectedDraftId).toBe(id);
    expect(updated.state.updatedAt).toBe(T0 + 1000);
    // 输入 state 未被就地修改。
    expect(base.state.drafts[0]!.identity).not.toBe('新身份');
    expect(base.draft!.identity).not.toBe('新身份');

    const cleared = updateCharacterDraft(updated.state, id, emptyCharacterForm(), T0 + 2000);
    expect(cleared.error).toBeNull();
    expect(cleared.draft).toMatchObject({ id, name: '未命名角色', nickname: '新朋友', identity: '', createdAt: T0, updatedAt: T0 + 2000 });
    expect(cleared.state.drafts).toHaveLength(1);

    const missing = updateCharacterDraft(base.state, 'no-such-id', filledForm(), T0 + 3000);
    expect(missing.error).toBe('草稿不存在或已被删除');
    expect(missing.draft).toBeNull();
    expect(missing.state.drafts).toEqual(base.state.drafts);
  });

  it('selects and deletes drafts, keeping selection valid and refusing unknown ids', () => {
    const first = generateLocalCharacterDraft(undefined, filledForm({ name: '甲', nickname: '甲甲' }), T0);
    const second = generateLocalCharacterDraft(first.state, filledForm({ name: '乙', nickname: '乙乙' }), T0 + 10);
    const firstId = first.draft!.id;
    const secondId = second.draft!.id;

    expect(second.state.selectedDraftId).toBe(secondId);
    const picked = selectCharacterDraft(second.state, firstId, T0 + 20);
    expect(picked.error).toBeNull();
    expect(picked.draft).toMatchObject({ id: firstId, name: '甲' });
    expect(picked.state.selectedDraftId).toBe(firstId);
    expect(picked.state.updatedAt).toBe(T0 + 20);
    // 原 state 的选中项不受影响。
    expect(second.state.selectedDraftId).toBe(secondId);

    const badPick = selectCharacterDraft(second.state, 'nope', T0 + 25);
    expect(badPick.error).toBe('草稿不存在或已被删除');
    expect(badPick.draft).toBeNull();
    expect(badPick.state.selectedDraftId).toBe(secondId);

    const removed = deleteCharacterDraft(picked.state, firstId, T0 + 30);
    expect(removed.error).toBeNull();
    expect(removed.draft).toMatchObject({ id: firstId, name: '甲' });
    expect(removed.state.drafts.map(draft => draft.name)).toEqual(['乙']);
    expect(removed.state.selectedDraftId).toBe(secondId);
    expect(removed.state.updatedAt).toBe(T0 + 30);
    expect(picked.state.drafts).toHaveLength(2);

    const removedLast = deleteCharacterDraft(removed.state, secondId, T0 + 40);
    expect(removedLast.error).toBeNull();
    expect(removedLast.state.drafts).toEqual([]);
    expect(removedLast.state.selectedDraftId).toBeUndefined();

    const missing = deleteCharacterDraft(removedLast.state, 'nope', T0 + 50);
    expect(missing.error).toBe('草稿不存在或已被删除');
    expect(missing.draft).toBeNull();
    expect(missing.state.drafts).toEqual([]);
  });

  it('serializes a draft to readable setting text and builds a copyable main-AI prompt', () => {
    const draft = draftOf();
    const text = serializeDraftSetting(draft);
    expect(text).toContain('【人物设定】沈知微（网名：微光）');
    expect(text).toContain('身份：市立医院急诊科实习医生，兼职独立乐队主唱');
    expect(text).toContain('整体要求：更阴郁、更强反差');
    expect(text).toContain('整体印象：清瘦而安静');
    expect(text).toContain('发色：冷调深棕');
    expect(text).toContain('瞳色：浅琥珀色');
    expect(text).toContain('显著特征：左腕戴一条磨旧的黑色发绳；思考时会无意识用指节敲桌面');
    expect(text).toContain('MBTI：INFJ');
    expect(text).toContain('关键词：冷静、敏感、嘴硬心软');
    expect(text).toContain('核心弱点：习惯把求助当作给别人添麻烦');
    expect(text).toContain('内在矛盾：渴望被需要，却害怕真正依赖谁');
    expect(text).toContain('经历：\n1. 大学时乐队鼓手突然退出');
    expect(text).toContain('3. 三年前和{{user}}在大学读书会认识。');
    expect(text).toContain('- 与 {{user}}：读书会同好，后来是朋友；疏远过一阵，最近因为音乐节重新联系');
    expect(text).toContain('- 与 周予安：乐队鼓手；搭档，互相拌嘴');
    expect(text).toContain('- 与 林主任：急诊科带教；严厉但护短');
    expect(text).toContain('邮箱：weiguang@example.com');
    expect(text).toContain('网络聊天风格：短句为主');
    expect(text).toContain('绘图 traitsTags：long hair');
    expect(text).toContain('绘图 traitsNatural：冷调深棕色');

    const emptyText = serializeDraftSetting(draftOf({ ...emptyCharacterForm() }));
    expect(emptyText).toBe('【人物设定】未命名角色（网名：新朋友）');

    // 提示词只包含已填写的 known 字段，并给出旧 plot_characters 规范与新内容块。
    const sparsePrompt = buildCharacterGenerationPrompt({ name: '沈知微', nickname: '微光', identity: '医生' });
    expect(sparsePrompt).toContain('<phone_plot_characters>');
    expect(sparsePrompt).toContain('</phone_plot_characters>');
    expect(sparsePrompt).toContain('experience 至少 3 条');
    expect(sparsePrompt).toContain('relationships 至少 3 条');
    expect(sparsePrompt).toContain('{{user}}');
    expect(sparsePrompt).toContain('"phone_data_characters"');
    expect(sparsePrompt).toContain('生成历史');
    const knownBlock = /```json\n([\s\S]*?)\n```/.exec(sparsePrompt);
    expect(knownBlock).not.toBeNull();
    expect(JSON.parse(knownBlock![1]!)).toEqual({ 真实姓名: '沈知微', '网名/昵称': '微光', 身份: '医生' });

    const fullPrompt = buildCharacterGenerationPrompt(filledForm());
    const fullKnown = JSON.parse(/```json\n([\s\S]*?)\n```/.exec(fullPrompt)![1]!) as Record<string, unknown>;
    expect(fullKnown['显著特征']).toEqual(['左腕戴一条磨旧的黑色发绳', '思考时会无意识用指节敲桌面']);
    expect(fullKnown['性格关键词']).toEqual(['冷静', '敏感', '嘴硬心软']);
    expect(fullKnown['关键经历']).toHaveLength(3);
    expect(fullKnown['与{{user}}的关系']).toEqual({
      type: '读书会同好，后来是朋友', status: '疏远过一阵，最近因为音乐节重新联系', notes: '她嘴硬，很少主动道谢；被认真夸时会转移话题。',
    });
    expect(fullKnown['其他关键关系']).toHaveLength(2);
    expect(fullKnown['邮箱']).toBe('weiguang@example.com');
    expect(fullKnown['绘图 traitsTags']).toBe(filledForm().traitsTags);
  });
});

// ---------------------------------------------------------------------------
// contacts: roleCode, ids, dup/full, idempotent add
// ---------------------------------------------------------------------------
describe('utility · phone contacts', () => {
  it('computes used role codes 01–FF, picks the smallest unused code and formats labels', () => {
    expect(ROLE_CODE_MIN).toBe(1);
    expect(ROLE_CODE_MAX).toBe(255);
    const contacts = [
      { roleCode: 1 }, { roleCode: 2 }, { roleCode: 4 }, { roleCode: 0 }, { roleCode: 256 }, { roleCode: -1 },
      { roleCode: '5' }, { roleCode: Number.NaN }, null, 'x', { name: 'no code' },
    ];
    expect([...usedRoleCodes(contacts)].sort((a, b) => a - b)).toEqual([1, 2, 4]);
    expect(findNextRoleCode(contacts)).toBe(3);
    expect(findNextRoleCode([])).toBe(1);
    expect(findNextRoleCode(null)).toBe(1);
    expect(findNextRoleCode({})).toBe(1);
    expect(findNextRoleCode([{ roleCode: 255 }, { roleCode: 10 }])).toBe(1);
    expect(findNextRoleCode(Array.from({ length: 254 }, (_, index) => ({ roleCode: index + 1 })))).toBe(255);
    const full = Array.from({ length: 255 }, (_, index) => ({ roleCode: index + 1 }));
    expect(usedRoleCodes(full).size).toBe(255);
    expect(findNextRoleCode(full)).toBeNull();

    expect(formatRoleCode(1)).toBe('01');
    expect(formatRoleCode(10)).toBe('0A');
    expect(formatRoleCode(15)).toBe('0F');
    expect(formatRoleCode(255)).toBe('FF');
    expect(formatRoleCode(0)).toBe('00');
    expect(formatRoleCode(-5)).toBe('00');
    expect(formatRoleCode(300)).toBe('FF');
    expect(formatRoleCode(15.7)).toBe('0F');
  });

  it('appends a new contact with unique id, default empty avatar (initial fallback), optional fields and backgrounds', () => {
    const draft = draftOf();
    const draftSnapshot = JSON.stringify(draft);
    const result = appendDraftContact([], draft, { backgrounds: ['bg-a.png', 'bg-b.png'], now: T0 });
    expect(result.error).toBeNull();
    expect(result.already).toBe(false);
    expect(result.contact).toMatchObject({
      name: '沈知微', nickname: '微光', avatar: '', roleCode: 1,
      email: 'weiguang@example.com', onlineStyle: filledForm().onlineStyle,
    });
    expect(result.contact!.id).toMatch(/^char-/);
    expect(result.contact!.id.length).toBeGreaterThan(5);
    expect(['bg-a.png', 'bg-b.png']).toContain(result.contact!.chatBg);
    expect(['bg-a.png', 'bg-b.png']).toContain(result.contact!.dynamicBg);
    expect(result.contacts).toHaveLength(1);
    expect(result.contacts[0]).toBe(result.contact);
    expect(JSON.stringify(draft)).toBe(draftSnapshot);

    // 没有背景池 / 没有可选字段时不会凭空产生键。
    const minimal = appendDraftContact([], draftOf({ name: '顾青', nickname: '阿青', email: '', onlineStyle: '' }), { now: T0 });
    expect(minimal.contact).toMatchObject({ name: '顾青', nickname: '阿青', avatar: '', roleCode: 1 });
    expect('email' in minimal.contact!).toBe(false);
    expect('onlineStyle' in minimal.contact!).toBe(false);
    expect('chatBg' in minimal.contact!).toBe(false);
    expect('dynamicBg' in minimal.contact!).toBe(false);

    // 空表单草稿：占位名 + 占位昵称也能加入，头像为空由 UI 首字兜底。
    const placeholder = appendDraftContact([], draftOf({ ...emptyCharacterForm() }), { now: T0 });
    expect(placeholder.contact).toMatchObject({ name: '未命名角色', nickname: '新朋友', avatar: '', roleCode: 1 });

    // 连续追加两张：roleCode 递增不重复，id 唯一，旧联系人对象不会被改。
    const first = appendDraftContact([], draftOf({ name: '甲', nickname: '甲甲' }), { now: T0 });
    const second = appendDraftContact(first.contacts, draftOf({ name: '乙', nickname: '乙乙' }), { now: T0 });
    expect(second.contacts).toHaveLength(2);
    expect([first.contact!.roleCode, second.contact!.roleCode]).toEqual([1, 2]);
    expect(second.contact!.id).not.toBe(first.contact!.id);
    expect(second.contacts[0]).toBe(first.contact);
  });

  it('does not duplicate an existing name/nickname contact and keeps old fields untouched', () => {
    const old = { id: 'old-1', name: '沈知微', nickname: '小沈', avatar: 'old.png', roleCode: 7, email: 'keep@example.com', onlineStyle: '旧风格', extra: 'keep-me' };
    const byName = appendDraftContact([old], draftOf(), { now: T0 });
    expect(byName.already).toBe(true);
    expect(byName.error).toBeNull();
    expect(byName.contact).toMatchObject({ id: 'old-1', roleCode: 7, email: 'keep@example.com', onlineStyle: '旧风格', avatar: 'old.png' });
    expect(byName.contacts).toHaveLength(1);
    expect(byName.contacts[0]).toBe(old);

    const byNickname = appendDraftContact([{ id: 'old-2', name: '别的名字', nickname: '微光', roleCode: 9 }], draftOf(), { now: T0 });
    expect(byNickname.already).toBe(true);
    expect(byNickname.contact).toMatchObject({ id: 'old-2', roleCode: 9 });
    expect(byNickname.contacts).toHaveLength(1);

    // 已有联系人以昵称匹配草稿的姓名 / 姓名匹配草稿的昵称，也算重复。
    expect(appendDraftContact([{ id: 'x', name: '微光', nickname: '沈知微', roleCode: 3 }], draftOf(), { now: T0 }).already).toBe(true);
    // 不相关的人 → 正常追加。
    const fresh = appendDraftContact([{ id: 'other', name: '其他角色', nickname: '别人', roleCode: 3 }], draftOf(), { now: T0 });
    expect(fresh.already).toBe(false);
    expect(fresh.contacts).toHaveLength(2);
    expect(fresh.contact!.roleCode).toBe(1);
  });

  it('tolerates malformed contacts arrays and refuses to exceed 255 role codes', () => {
    const messy: unknown[] = [
      { id: 'c1', name: '旧人', nickname: '旧', roleCode: 1 },
      'bad-entry',
      null,
      42,
      { id: 'c2', name: '旧人二', roleCode: 3 },
    ];
    const result = appendDraftContact(messy, draftOf({ name: '新人', nickname: '新新', email: '', onlineStyle: '' }), { now: T0 });
    expect(result.error).toBeNull();
    expect(result.already).toBe(false);
    expect(result.contacts).toHaveLength(6);
    expect(result.contacts.slice(0, 5)).toEqual(messy);
    expect(result.contacts[1]).toBe('bad-entry');
    expect(result.contacts[2]).toBeNull();
    expect(result.contacts[5]).toMatchObject({ name: '新人', nickname: '新新', roleCode: 2, avatar: '' });

    expect(appendDraftContact('oops', draftOf(), { now: T0 }).contacts).toHaveLength(1);
    expect(appendDraftContact(undefined, draftOf(), { now: T0 }).contacts).toHaveLength(1);

    const full = Array.from({ length: 255 }, (_, index) => ({ id: `c-${index + 1}`, name: `联系人${index + 1}`, nickname: '', roleCode: index + 1 }));
    const denied = appendDraftContact(full, draftOf(), { now: T0 });
    expect(denied.already).toBe(false);
    expect(denied.contact).toBeNull();
    expect(denied.error).toContain('已用尽');
    expect(denied.error).toContain('255');
    expect(denied.contacts).toHaveLength(255);
    expect(denied.contacts).toEqual(full);
  });

  it('adds the draft into state.profile.contacts, persists utility metadata and is idempotent on repeat clicks', () => {
    const old = { id: 'old-1', name: '旧联系人', nickname: '旧', avatar: 'old.png', roleCode: 1 };
    const card = makeCard([old], ['bg-a.png', 'bg-b.png']);
    const generated = generateLocalCharacterDraft(undefined, filledForm(), T0 - 1000);
    card.modules.utility = generated.state;
    const draftId = generated.draft!.id;

    const result = addDraftToPhoneState(card, draftId, T0 + 100);
    expect(result.error).toBeNull();
    expect(result.added).toBe(true);
    expect(result.already).toBe(false);
    expect(result.contact).toMatchObject({ name: '沈知微', nickname: '微光', avatar: '', roleCode: 2, email: 'weiguang@example.com' });
    expect(result.contact!.id).toMatch(/^char-/);
    expect(result.contact!.id).not.toBe('old-1');

    const contacts = card.profile.contacts as unknown as Array<Record<string, unknown>>;
    expect(contacts).toHaveLength(2);
    expect(contacts[0]).toBe(old);
    expect(contacts[0]).toMatchObject({ id: 'old-1', name: '旧联系人', avatar: 'old.png', roleCode: 1 });
    expect(contacts[1]).toMatchObject({ id: result.contact!.id, name: '沈知微', nickname: '微光', roleCode: 2, avatar: '' });
    expect(['bg-a.png', 'bg-b.png']).toContain(contacts[1]!.chatBg);

    let state = utilityOf(card);
    expect(state.selectedDraftId).toBe(draftId);
    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]).toMatchObject({ addedContactId: result.contact!.id, addedAt: T0 + 100, updatedAt: T0 + 100 });
    expect(state.updatedAt).toBe(T0 + 100);
    expect(isDraftInContacts(state.drafts[0]!, contacts)).toBe(true);

    // 重复点击：不新增联系人、不覆盖旧字段、不重置首次加入时间。
    const again = addDraftToPhoneState(card, draftId, T0 + 200);
    expect(again.error).toBeNull();
    expect(again.added).toBe(false);
    expect(again.already).toBe(true);
    expect(again.contact).toMatchObject({ id: result.contact!.id, roleCode: 2 });
    expect(card.profile.contacts).toHaveLength(2);
    state = utilityOf(card);
    expect(state.drafts[0]).toMatchObject({ addedContactId: result.contact!.id, addedAt: T0 + 100 });
    expect(state.updatedAt).toBe(T0 + 200);
    expect(card.profile.contacts[1]).toBe(contacts[1]);
  });

  it('merges into an existing same-name contact instead of adding, and reports missing drafts / full contacts', () => {
    const existing = { id: 'existing', name: '沈知微', nickname: '小沈', avatar: 'old.png', roleCode: 7, email: 'old@example.com', onlineStyle: '旧风格' };
    const card = makeCard([existing]);
    const generated = generateLocalCharacterDraft(undefined, filledForm(), T0 - 100);
    card.modules.utility = generated.state;

    const merged = addDraftToPhoneState(card, generated.draft!.id, T0 + 100);
    expect(merged.error).toBeNull();
    expect(merged.added).toBe(false);
    expect(merged.already).toBe(true);
    expect(merged.contact).toMatchObject({ id: 'existing', roleCode: 7, email: 'old@example.com', onlineStyle: '旧风格' });
    expect(card.profile.contacts).toHaveLength(1);
    expect(card.profile.contacts[0]).toBe(existing);
    expect(utilityOf(card).drafts[0]).toMatchObject({ addedContactId: 'existing', addedAt: T0 + 100 });
    expect(utilityOf(card).selectedDraftId).toBe(generated.draft!.id);
    expect(isDraftInContacts(utilityOf(card).drafts[0]!, card.profile.contacts)).toBe(true);

    // 草稿不存在。
    const emptyCard = makeCard();
    const missing = addDraftToPhoneState(emptyCard, 'no-such-draft', T0);
    expect(missing.error).toBe('草稿不存在或已被删除');
    expect(missing.added).toBe(false);
    expect(missing.already).toBe(false);
    expect(missing.contact).toBeNull();
    expect(emptyCard.profile.contacts).toHaveLength(0);

    // 角色码用尽：报错、不写入联系人、不把草稿标记为已加入。
    const full = Array.from({ length: 255 }, (_, index) => ({ id: `c-${index + 1}`, name: `联系人${index + 1}`, nickname: '', roleCode: index + 1 }));
    const fullCard = makeCard(full);
    fullCard.modules.utility = generated.state;
    const denied = addDraftToPhoneState(fullCard, generated.draft!.id, T0 + 300);
    expect(denied.error).toContain('255');
    expect(denied.added).toBe(false);
    expect(denied.already).toBe(false);
    expect(denied.contact).toBeNull();
    expect(fullCard.profile.contacts).toHaveLength(255);
    expect(utilityOf(fullCard).drafts[0]!.addedContactId).toBeUndefined();
    expect(isDraftInContacts(utilityOf(fullCard).drafts[0]!, fullCard.profile.contacts)).toBe(false);

    // 坏 contacts（非数组）时容错为可追加，不抛错。
    const broken = makeCard();
    (broken.profile as unknown as { contacts: unknown }).contacts = { broken: true };
    broken.modules.utility = generated.state;
    const recovered = addDraftToPhoneState(broken, generated.draft!.id, T0 + 400);
    expect(recovered.error).toBeNull();
    expect(recovered.added).toBe(true);
    expect(broken.profile.contacts).toHaveLength(1);
    expect(broken.profile.contacts[0]).toMatchObject({ name: '沈知微', roleCode: 1 });
  });

  it('checks contact membership by addedContactId, name or nickname and survives bad contact lists', () => {
    const draft = draftOf();
    expect(isDraftInContacts(draft, undefined)).toBe(false);
    expect(isDraftInContacts(draft, 'oops')).toBe(false);
    expect(isDraftInContacts(draft, [null, 7, {}])).toBe(false);
    expect(isDraftInContacts(draft, [])).toBe(false);
    expect(isDraftInContacts(draft, [{ id: 'x', name: '其他角色', nickname: '别人' }])).toBe(false);
    expect(isDraftInContacts(draft, [{ id: 'x', name: '沈知微' }])).toBe(true);
    expect(isDraftInContacts(draft, [{ id: 'x', nickname: '微光' }])).toBe(true);
    expect(isDraftInContacts({ ...draft, addedContactId: 'target' }, [{ id: 'target', name: '改过名的联系人' }])).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// ingest
// ---------------------------------------------------------------------------
describe('utility · ingest (plot_characters / utility, legacy fields, idempotency)', () => {
  it('extracts plot/phone payloads from flat, wrapped, camelCase, single-node and characters shapes', () => {
    const flat = extractPlotCharactersPayload(FLAT);
    expect(flat.plots).toHaveLength(1);
    expect(flat.phones).toHaveLength(1);
    expect(flat.plots[0]).toBe(PLOT);
    expect(flat.phones[0]).toBe(PHONE);

    const legacy = extractPlotCharactersPayload({ plot_characters_output: { plot_characters: [PLOT], phone_data_characters: [PHONE] } });
    expect(legacy.plots).toHaveLength(1);
    expect(legacy.phones).toHaveLength(1);

    const camel = extractPlotCharactersPayload({ plotCharactersOutput: { plotCharacters: [PLOT], phoneDataCharacters: [PHONE] } });
    expect(camel.plots).toHaveLength(1);
    expect(camel.phones).toHaveLength(1);

    const utilityBlock = extractPlotCharactersPayload({ phase: 'character-gen', characters: [{ ...PLOT, email: 'a@b.c', onlineStyle: '风格', imageGen: { traitsTags: 't', traitsNatural: 'n' } }] });
    expect(utilityBlock.plots).toHaveLength(1);
    expect(utilityBlock.phones).toHaveLength(0);

    const nested = extractPlotCharactersPayload({ utility: { results: [PLOT] } });
    expect(nested.plots).toHaveLength(1);

    const singlePlot = extractPlotCharactersPayload({ name: '沈知微', nickname: '微光', identity: '医生', overallRequirement: '更冷' });
    expect(singlePlot.plots).toHaveLength(1);
    expect(singlePlot.phones).toHaveLength(0);

    const singlePhone = extractPlotCharactersPayload({ name: '沈知微', nickname: '微光', email: 'a@b.c' });
    expect(singlePhone.plots).toHaveLength(0);
    expect(singlePhone.phones).toHaveLength(1);

    // 坏数据 / 只有名字：不猜测、不抛错。
    expect(extractPlotCharactersPayload(null)).toEqual({ plots: [], phones: [] });
    expect(extractPlotCharactersPayload('oops')).toEqual({ plots: [], phones: [] });
    expect(extractPlotCharactersPayload({ plot_characters: 'oops', phone_data_characters: 42 })).toEqual({ plots: [], phones: [] });
    expect(extractPlotCharactersPayload({ name: '只有名字' })).toEqual({ plots: [], phones: [] });
    expect(extractPlotCharactersPayload({ plot_characters: [null, 'x', 7] })).toEqual({ plots: [], phones: [] });
    // 空的 plot 记录可能被抽出，但映射阶段会丢弃，不会成为草稿。
    expect(mapPayloadToDrafts(extractPlotCharactersPayload({ plot_characters: [null, 'x', {}] }), ctx())).toEqual([]);
  });

  it('maps plot + phone payloads into aligned drafts, merges phone fields and dedupes identities', () => {
    const payload = extractPlotCharactersPayload(FLAT);
    const drafts = mapPayloadToDrafts(payload, ctx());
    expect(drafts).toHaveLength(1);
    const draft = drafts[0]!;
    expect(draft).toMatchObject({
      name: '沈知微', nickname: '微光', identity: PLOT.identity,
      email: 'weiguang@example.com', onlineStyle: PHONE.onlineStyle, imageGen: PHONE.imageGen,
      origin: 'ai', createdAt: T0,
      source: { chatId: 'chat-1', floor: 7, messageHash: 'msg-1', blockHash: 'plot-hash-1' },
    });
    expect(draft.id).toMatch(/^util-draft-ai-/);
    expect(draft.appearance.common).toEqual(PLOT.appearance.common);
    expect(draft.appearance.traits).toEqual(PLOT.appearance.traits);
    expect(draft.personality).toEqual(PLOT.personality);
    expect(draft.experience).toEqual(PLOT.experience);
    expect(draft.relationships).toEqual(PLOT.relationships);

    // 只有 phone_data_characters 也能成草稿；同块同身份去重。
    const phoneOnly = mapPayloadToDrafts({ plots: [], phones: [PHONE, PHONE] }, ctx());
    expect(phoneOnly).toHaveLength(1);
    expect(phoneOnly[0]).toMatchObject({
      name: '沈知微', nickname: '微光', email: 'weiguang@example.com', onlineStyle: PHONE.onlineStyle, imageGen: PHONE.imageGen, origin: 'ai',
    });
    expect(phoneOnly[0]!.appearance.traits).toEqual([]);
    expect(phoneOnly[0]!.relationships).toEqual([]);

    // 重复的 plot 只留一份（第一份拿到对齐的 phone 字段）。
    const duplicated = mapPayloadToDrafts({ plots: [PLOT, PLOT], phones: [PHONE] }, ctx());
    expect(duplicated).toHaveLength(1);
    expect(duplicated[0]!.email).toBe('weiguang@example.com');

    // 没有 plot/phone 的坏 payload → 空。
    expect(mapPayloadToDrafts({ plots: [], phones: [] }, ctx())).toEqual([]);
    expect(mapPayloadToDrafts(extractPlotCharactersPayload({ plot_characters: [null, { name: '' }] }), ctx())).toEqual([]);
  });

  it('ingests a flat plot_characters block into utility.drafts only, idempotently and without touching contacts', () => {
    const card = makeCard();
    expect(ingestUtilityContent(card, FLAT, ctx())).toBe(true);
    const state = utilityOf(card);
    expect(state.drafts).toHaveLength(1);
    expect(state.appliedHashes).toEqual(['plot-hash-1']);
    expect(card.profile.contacts).toHaveLength(0);

    const draft = state.drafts[0]!;
    expect(draft).toMatchObject({
      name: '沈知微', nickname: '微光', identity: PLOT.identity,
      email: 'weiguang@example.com', onlineStyle: PHONE.onlineStyle, imageGen: PHONE.imageGen,
      origin: 'ai', createdAt: T0,
      source: { chatId: 'chat-1', floor: 7, messageHash: 'msg-1', blockHash: 'plot-hash-1' },
    });
    expect(draft.appearance.impression).toBe(PLOT.appearance.impression);
    expect(draft.appearance.common).toEqual(PLOT.appearance.common);
    expect(draft.appearance.traits).toEqual(PLOT.appearance.traits);
    expect(draft.personality).toEqual(PLOT.personality);
    expect(draft.experience).toEqual(PLOT.experience);
    expect(draft.relationships).toEqual(PLOT.relationships);
    expect(draft.id).toMatch(/^util-draft-ai-/);
    expect(state.selectedDraftId).toBe(draft.id);
    expect(isDraftInContacts(draft, card.profile.contacts)).toBe(false);

    // 同 blockHash 重扫：完全幂等。
    const snapshot = JSON.stringify(state);
    expect(ingestUtilityContent(card, FLAT, ctx())).toBe(true);
    expect(JSON.stringify(utilityOf(card))).toBe(snapshot);
    expect(utilityOf(card).drafts).toHaveLength(1);
    expect(utilityOf(card).appliedHashes).toEqual(['plot-hash-1']);
  });

  it('ingests legacy plot_characters_output and utility-wrapped blocks using old fields', () => {
    const legacy = { plot_characters_output: { plot_characters: [PLOT], phone_data_characters: [PHONE] } };
    const card = makeCard();
    expect(ingestUtilityContent(card, legacy, ctx({ blockHash: 'legacy-hash' }))).toBe(true);
    const legacyDraft = utilityOf(card).drafts[0]!;
    expect(legacyDraft).toMatchObject({
      name: '沈知微', nickname: '微光', identity: PLOT.identity, email: 'weiguang@example.com',
      onlineStyle: PHONE.onlineStyle, imageGen: PHONE.imageGen, origin: 'ai',
    });
    expect(legacyDraft.relationships.map(item => item.with)).toEqual(['{{user}}', '周予安', '林主任']);
    expect(legacyDraft.relationships[0]).toMatchObject({ type: '读书会同好，后来是朋友', status: '疏远过一阵，最近因为音乐节重新联系' });

    // camelCase 旧根 + plot_characters_output 别名。
    const camelCard = makeCard();
    expect(ingestUtilityContent(camelCard, { plotCharactersOutput: { plotCharacters: [PLOT], phoneDataCharacters: [PHONE] } }, ctx({ type: 'plot_characters_output', blockHash: 'camel-hash' }))).toBe(true);
    expect(utilityOf(camelCard).drafts[0]).toMatchObject({ name: '沈知微', email: 'weiguang@example.com', imageGen: PHONE.imageGen });

    // type="utility" 包装：characters 里是带 phone 字段的完整人物。
    const utilCard = makeCard();
    const utilBlock = {
      phase: 'character-gen',
      characters: [{ ...PLOT, email: 'a@b.c', onlineStyle: '随性短句，偶尔冷幽默', imageGen: { traitsTags: 'tag, list', traitsNatural: '自然语言描述' } }],
    };
    expect(ingestUtilityContent(utilCard, utilBlock, ctx({ type: 'utility', blockHash: 'util-hash-1' }))).toBe(true);
    const utilDraft = utilityOf(utilCard).drafts[0]!;
    expect(utilDraft).toMatchObject({
      name: '沈知微', nickname: '微光', identity: PLOT.identity, email: 'a@b.c', onlineStyle: '随性短句，偶尔冷幽默',
      imageGen: { traitsTags: 'tag, list', traitsNatural: '自然语言描述' }, origin: 'ai',
      source: { chatId: 'chat-1', floor: 7, blockHash: 'util-hash-1' },
    });
    expect(utilDraft.appearance.traits).toEqual(PLOT.appearance.traits);
    expect(utilCard.profile.contacts).toHaveLength(0);
  });

  it('merges duplicate AI drafts across floors keeping id/createdAt/addedContact metadata; regenerating a floor replaces only AI drafts', () => {
    const card = makeCard();
    expect(ingestUtilityContent(card, FLAT, ctx())).toBe(true);
    const first = utilityOf(card).drafts[0]!;
    const added = addDraftToPhoneState(card, first.id, T0 + 100);
    expect(added.added).toBe(true);
    const contactId = added.contact!.id;
    expect(added.contact!.roleCode).toBe(1);

    // 另一个楼层出现同一身份（name|nickname）的更新版：折叠为一条，保留原 id/createdAt/已加入标记。
    const modified = { plot_characters: [{ ...PLOT, identity: '更新后的身份' }], phone_data_characters: [PHONE] };
    expect(ingestUtilityContent(card, modified, ctx({ floor: 8, blockHash: 'plot-hash-8', messageHash: 'msg-8' }))).toBe(true);
    let state = utilityOf(card);
    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]).toMatchObject({
      id: first.id, identity: '更新后的身份', addedContactId: contactId, addedAt: T0 + 100, createdAt: T0,
      origin: 'ai', source: { floor: 8, blockHash: 'plot-hash-8' },
    });
    expect(state.appliedHashes).toEqual(['plot-hash-1', 'plot-hash-8']);
    expect(card.profile.contacts).toHaveLength(1);
    expect((card.profile.contacts as unknown as Array<Record<string, unknown>>)[0]!.id).toBe(contactId);

    // 本地草稿保留；同聊天同楼层的新块（重新生成）只替换该楼层的 AI 草稿。
    const local = generateLocalCharacterDraft(state, filledForm({ name: '我的手写角色', nickname: '手写' }), T0 + 200);
    card.modules.utility = local.state;
    expect(ingestUtilityContent(card, { plot_characters: [{ ...PLOT, name: '顾青', nickname: '阿青' }] }, ctx({ floor: 8, blockHash: 'plot-hash-9' }))).toBe(true);
    state = utilityOf(card);
    expect(state.drafts).toHaveLength(2);
    expect(state.drafts.filter(draft => draft.origin === 'local').map(draft => draft.name)).toEqual(['我的手写角色']);
    expect(state.drafts.filter(draft => draft.origin === 'ai').map(draft => draft.name)).toEqual(['顾青']);
    expect(state.drafts.some(draft => draft.name === '沈知微')).toBe(false);
    expect(state.drafts.find(draft => draft.name === '我的手写角色')).toMatchObject({ origin: 'local', createdAt: T0 + 200 });
    expect(state.appliedHashes).toEqual(['plot-hash-1', 'plot-hash-8', 'plot-hash-9']);
    // ingest 永远只写 utility 草稿，不动联系人。
    expect(card.profile.contacts).toHaveLength(1);
    expect(state.drafts.find(draft => draft.name === '顾青')!.addedContactId).toBeUndefined();
  });

  it('ignores other block types and tolerates malformed plot payloads without touching existing drafts', () => {
    const card = makeCard();
    for (const type of ['calendar', 'diary', 'forum', 'camera', '']) {
      expect(ingestUtilityContent(card, FLAT, ctx({ type, blockHash: `other-${type}` }))).toBe(false);
    }
    expect(card.modules.utility).toBeUndefined();

    const seeded = generateLocalCharacterDraft(undefined, filledForm({ name: '我的本地草稿', nickname: '本地' }), T0 - 500);
    card.modules.utility = seeded.state;

    const badPayloads: Array<Record<string, unknown>> = [
      { plot_characters: 'oops' },
      { plot_characters: [null, 'bad', {}, { name: '   ', nickname: '' }, { nickname: '   ' }] },
      { utility: { characters: [null, { name: '' }] } },
      { plot_characters_output: { plot_characters: null } },
      { phase: 'character-gen', characters: 'oops' },
    ];
    badPayloads.forEach((payload, index) => {
      expect(ingestUtilityContent(card, payload, ctx({ blockHash: `bad-${index}` }))).toBe(true);
    });

    let state = utilityOf(card);
    expect(state.drafts.map(draft => draft.name)).toEqual(['我的本地草稿']);
    expect(state.drafts[0]).toMatchObject({ origin: 'local' });
    expect(state.drafts[0]!.addedContactId).toBeUndefined();
    expect(state.appliedHashes).toEqual(['bad-0', 'bad-1', 'bad-2', 'bad-3', 'bad-4']);
    expect(card.profile.contacts).toHaveLength(0);

    // 坏块之后正常块仍可入库；
    expect(ingestUtilityContent(card, FLAT, ctx({ blockHash: 'plot-hash-ok' }))).toBe(true);
    state = utilityOf(card);
    expect(state.drafts.map(draft => draft.name).sort()).toEqual(['我的本地草稿', '沈知微'].sort());
    expect(state.drafts.find(draft => draft.name === '沈知微')).toMatchObject({ origin: 'ai', email: 'weiguang@example.com' });
    expect(state.appliedHashes).toEqual(['bad-0', 'bad-1', 'bad-2', 'bad-3', 'bad-4', 'plot-hash-ok']);
  });
});

// ---------------------------------------------------------------------------
// View smoke test（真实 DOM：入口 → 表单 → 生成 → 预览 → 加入通讯录 → 编辑 → 删除草稿）
// ---------------------------------------------------------------------------
async function setInputValue(element: Element | null, value: string): Promise<void> {
  expect(element).not.toBeNull();
  const field = element as HTMLInputElement | HTMLTextAreaElement;
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}

describe('utility · View smoke', () => {
  afterEach(() => {
    phoneStore.state = null;
    stopStore();
    document.body.innerHTML = '';
  });

  it('walks the real UI: menu entry → form → local draft → preview → contacts → repeat click → edit → delete', async () => {
    phoneStore.state = makeCard();
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(UtilityView);
    try {
      app.mount(host);
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-app"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-home"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-history-empty"]')).not.toBeNull();
      // 首页是「辅助功能 → 人物生成」入口，一进不是表单。
      expect(host.querySelector('[data-sp-test="utility-name"]')).toBeNull();

      const entry = host.querySelector('[data-sp-test="utility-entry"]') as HTMLButtonElement | null;
      expect(entry).not.toBeNull();
      entry!.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-section-basic"]')).not.toBeNull();
      // 26 个字段都渲染了对应输入控件，关键输入有 test hook。
      expect(host.querySelectorAll('[data-sp-test^="utility-"]').length).toBeGreaterThan(26);
      for (const key of ['utility-name', 'utility-nickname', 'utility-identity', 'utility-impression', 'utility-mbti', 'utility-keywords', 'utility-experience', 'utility-email', 'utility-onlineStyle']) {
        expect(host.querySelector(`[data-sp-test="${key}"]`)).not.toBeNull();
      }

      // 空表单直接生成：占位名草稿，不报错、不假装调用 AI。
      (host.querySelector('[data-sp-test="utility-generate"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-preview"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-preview-name"]')!.textContent).toContain('未命名角色');
      expect(host.querySelector('[data-sp-test="utility-preview-origin"]')!.textContent).toContain('本地草稿');
      expect(host.querySelector('[data-sp-test="utility-feedback"]')!.textContent).toContain('本地整理');
      expect(host.querySelector('[data-sp-test="utility-role-code-preview"]')!.textContent).toContain('01');
      expect(phoneStore.state!.profile.contacts).toHaveLength(0);
      // 空占位草稿删除后重新填写（避免把「未命名角色」加进通讯录）。
      (host.querySelector('[data-sp-test="utility-delete-draft"]') as HTMLButtonElement).click();
      await nextTick();
      (host.querySelector('[data-sp-test="utility-delete-draft-confirm"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(0);

      await setInputValue(host.querySelector('[data-sp-test="utility-name"]'), '沈知微');
      await setInputValue(host.querySelector('[data-sp-test="utility-nickname"]'), '微光');
      await setInputValue(host.querySelector('[data-sp-test="utility-identity"]'), '市立医院急诊科实习医生');
      await setInputValue(host.querySelector('[data-sp-test="utility-keywords"]'), '冷静, 敏感, 嘴硬心软');
      await setInputValue(host.querySelector('[data-sp-test="utility-email"]'), 'weiguang@example.com');
      (host.querySelector('[data-sp-test="utility-generate"]') as HTMLButtonElement).click();
      await nextTick();

      expect(host.querySelector('[data-sp-test="utility-preview"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-preview-name"]')!.textContent).toContain('沈知微');
      expect(host.querySelector('[data-sp-test="utility-preview-identity"]')!.textContent).toBe('市立医院急诊科实习医生');
      expect(host.querySelector('[data-sp-test="utility-preview-personality"]')!.textContent).toContain('关键词：冷静、敏感、嘴硬心软');
      expect(host.querySelector('[data-sp-test="utility-preview-email"]')!.textContent).toBe('weiguang@example.com');
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(1);
      expect(host.querySelector('[data-sp-test="utility-history-count"]')!.textContent).toContain('1');
      expect(phoneStore.state!.profile.contacts).toHaveLength(0);

      // 加入手机通讯录：写入 profile.contacts，分配 01，首字头像由空 avatar + UI 兜底。
      (host.querySelector('[data-sp-test="utility-save-contact"]') as HTMLButtonElement).click();
      await nextTick();
      const contacts = phoneStore.state!.profile.contacts;
      expect(contacts).toHaveLength(1);
      expect(contacts[0]).toMatchObject({ name: '沈知微', nickname: '微光', avatar: '', roleCode: 1, email: 'weiguang@example.com' });
      expect(contacts[0]!.id).toMatch(/^char-/);
      expect(host.querySelector('[data-sp-test="utility-contact-status"]')!.textContent).toContain('已在手机通讯录中');
      expect(host.querySelector('[data-sp-test="utility-role-code-preview"]')!.textContent).toContain('01');
      expect(host.querySelector('[data-sp-test="utility-preview-saved"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-feedback"]')!.textContent).toContain('已加入手机通讯录');

      // 重复点击：不重复添加联系人，草稿仍只有一张。
      (host.querySelector('[data-sp-test="utility-save-contact"]') as HTMLButtonElement).click();
      await nextTick();
      expect(phoneStore.state!.profile.contacts).toHaveLength(1);
      expect(phoneStore.state!.profile.contacts[0]).toBe(contacts[0]);
      expect(host.querySelector('[data-sp-test="utility-feedback"]')!.textContent).toContain('没有重复添加');
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(1);

      // 编辑草稿：回填表单，保存后预览更新，id 不变、联系人不变。
      (host.querySelector('[data-sp-test="utility-edit-draft"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-edit-banner"]')).not.toBeNull();
      const identityField = host.querySelector('[data-sp-test="utility-identity"]') as HTMLInputElement;
      expect(identityField.value).toBe('市立医院急诊科实习医生');
      await setInputValue(identityField, '独立乐队主唱');
      (host.querySelector('[data-sp-test="utility-generate"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-edit-banner"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="utility-preview-identity"]')!.textContent).toBe('独立乐队主唱');
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(1);
      expect(phoneStore.state!.profile.contacts).toHaveLength(1);
      expect(phoneStore.state!.profile.contacts[0]).toBe(contacts[0]);
      const utilityState = phoneStore.state!.modules.utility as UtilityState;
      expect(utilityState.drafts).toHaveLength(1);
      expect(utilityState.drafts[0]).toMatchObject({ identity: '独立乐队主唱', addedContactId: contacts[0]!.id });

      // 历史草稿删除：应用内二次确认；草稿被删，联系人保留。
      const historyDelete = host.querySelector('[data-sp-test="utility-history-delete"]') as HTMLButtonElement;
      historyDelete.click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-history-delete-confirm"]')).not.toBeNull();
      // 取消不删。
      (host.querySelector('[data-sp-test="utility-history-delete-cancel"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(1);
      (host.querySelector('[data-sp-test="utility-history-delete"]') as HTMLButtonElement).click();
      await nextTick();
      (host.querySelector('[data-sp-test="utility-history-delete-confirm"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(0);
      expect(host.querySelector('[data-sp-test="utility-empty-draft"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-history-empty"]')).not.toBeNull();
      expect(phoneStore.state!.profile.contacts).toHaveLength(1);
      expect((phoneStore.state!.modules.utility as UtilityState).drafts).toEqual([]);
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('renders history in the menu and copies the prompt/setting without claiming an AI call', async () => {
    const card = makeCard();
    const seeded = generateLocalCharacterDraft(undefined, filledForm(), T0 - 1000);
    card.modules.utility = seeded.state;
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(UtilityView);
    try {
      app.mount(host);
      await nextTick();
      // 菜单页也能看到历史草稿，并可点开进入生成页预览。
      expect(host.querySelectorAll('[data-sp-test="utility-history-open"]')).toHaveLength(1);
      expect(host.querySelector('[data-sp-test="utility-home-stats"]')!.textContent).toContain('通讯录 0 人');
      expect(host.textContent ?? '').toContain('不会假装生成');
      (host.querySelector('[data-sp-test="utility-history-open"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-preview"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-preview-name"]')!.textContent).toContain('沈知微');
      expect(host.querySelector('[data-sp-test="utility-preview-origin"]')!.textContent).toContain('本地草稿');
      expect(host.querySelector('[data-sp-test="utility-copy-prompt"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-copy-setting"]')).not.toBeNull();
      // 只展示真实能力说明，不出现「AI 已生成」之类的假口径。
      const text = host.textContent ?? '';
      expect(text).toContain('本地草稿 · 不调用 AI');
      expect(text).toContain('不会补写、不会调用 AI');
      expect(text).not.toContain('AI 已生成');
      expect(text).not.toContain('已为你生成');
      // 无联系人时预览强调「尚未加入」，不会误报已加入。
      expect(host.querySelector('[data-sp-test="utility-contact-status"]')!.textContent).toContain('尚未加入手机通讯录');
      expect(host.querySelector('[data-sp-test="utility-save-error"]')).toBeNull();
      // 返回辅助功能菜单。
      (host.querySelector('[data-sp-test="utility-back"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-home"]')).not.toBeNull();
    } finally {
      app.unmount();
      host.remove();
    }
  });
});
