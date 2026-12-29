/**
 * 辅助功能 · 旧版 V6.19 人物生成功能对齐测试（补齐项）。
 *
 * 只覆盖本轮新增/补齐的能力，不改既有 tests/utility.test.ts：
 * - 「一键填待定」纯函数化：只填空、不覆盖已填；姓名/网名/邮箱保持留空（旧版会填坏这两个）
 * - 已有同名联系人「只补空字段」（旧版 phone_data.characters 合并语义）
 * - 旧版硬性规格自检（experience≥3 / relationships≥3 / 含 {{user}}）只提示不阻止
 * - 角色码 01–FF 分配、首字头像兜底、重复点击不重复、满 255 拒绝
 */
import { afterEach, describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import { phoneStore, stopStore } from '../src/app/store';
import UtilityView from '../src/modules/utility/View.vue';
import type { CardState } from '../src/core/card-state';
import {
  CHARACTER_FORM_FIELDS,
  PENDING_FILL,
  PENDING_FILL_KEYS,
  ROLE_CODE_MAX,
  addDraftToPhoneState,
  appendDraftContact,
  checkDraftCompleteness,
  emptyCharacterForm,
  fillUnknownAsPending,
  findNextRoleCode,
  formatRoleCode,
  generateLocalCharacterDraft,
  normalizeCharacterForm,
  usedRoleCodes,
  type CharacterDraft,
  type CharacterForm,
  type UtilityState,
} from '../src/modules/utility/view-model';

const T0 = new Date(2026, 11, 24, 20, 15, 0, 0).getTime();

function makeCard(contacts: unknown[] = []): CardState {
  return {
    schemaVersion: 1,
    profile: { user: { id: 'u', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 }, contacts, groups: [] },
    assets: { backgrounds: [], randomAvatars: [], music: [], fonts: [], stickers: [], map: {} },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  } as unknown as CardState;
}

function filledForm(overrides: Partial<CharacterForm> = {}): CharacterForm {
  return {
    ...emptyCharacterForm(),
    name: '沈知微',
    nickname: '微光',
    identity: '急诊科实习医生',
    impression: '清瘦而安静。',
    hairColor: '冷调深棕',
    hairStyle: '及肩短发',
    bangs: '侧分',
    eyeColor: '浅琥珀色',
    skinTone: '瓷白',
    height: '168cm',
    build: '清瘦',
    traits: '左腕戴发绳',
    mbti: 'INFJ',
    keywords: '冷静, 敏感',
    flaw: '把求助当添麻烦',
    contradiction: '渴望被需要却害怕依赖',
    experience: '经历一\n经历二\n经历三',
    relType: '朋友',
    relStatus: '疏远后重逢',
    relNotes: '嘴硬',
    otherRelations: '周予安 | 乐队鼓手 | 搭档 | 拌嘴\n林主任 | 带教 | 严厉 | 护短',
    email: 'weiguang@example.com',
    onlineStyle: '短句为主',
    traitsTags: 'long hair, amber eyes',
    traitsNatural: '冷调深棕长发',
    ...overrides,
  };
}

function draftOf(overrides: Partial<CharacterForm> = {}, now = T0): CharacterDraft {
  return generateLocalCharacterDraft(undefined, filledForm(overrides), now).draft!;
}

// ---------------------------------------------------------------------------
// 一键填「待定」
// ---------------------------------------------------------------------------

describe('utility 补齐 · 一键填「待定」', () => {
  it('只填空字段、不覆盖已填内容，并如实报告填了哪些字段', () => {
    const form = { ...emptyCharacterForm(), identity: '已有身份', mbti: 'INTJ' };
    const result = fillUnknownAsPending(form);
    expect(result.form.identity).toBe('已有身份');
    expect(result.form.mbti).toBe('INTJ');
    expect(result.form.hairColor).toBe(PENDING_FILL);
    expect(result.filled).not.toContain('identity');
    expect(result.filled).not.toContain('mbti');
    expect(result.filled).toContain('hairColor');
    expect(result.filled).toHaveLength(PENDING_FILL_KEYS.length - 2);
    // 入参不被修改（纯函数）。
    expect(form.hairColor).toBe('');
    expect(PENDING_FILL).toBe('待定');
  });

  it('姓名 / 网名 / 邮箱不在占位范围内，避免把占位文本当成真实数据', () => {
    expect(PENDING_FILL_KEYS).not.toContain('name');
    expect(PENDING_FILL_KEYS).not.toContain('nickname');
    expect(PENDING_FILL_KEYS).not.toContain('email');
    expect(PENDING_FILL_KEYS).not.toContain('overallRequirement');
    const result = fillUnknownAsPending(emptyCharacterForm());
    expect(result.form.name).toBe('');
    expect(result.form.nickname).toBe('');
    expect(result.form.email).toBe('');
    expect(result.form.overallRequirement).toBe('');
    // 全部键都在真实表单字段里，没有拼错的键。
    const keys = new Set(CHARACTER_FORM_FIELDS.map(field => field.key));
    for (const key of PENDING_FILL_KEYS) expect(keys.has(key)).toBe(true);
  });

  it('已全部填写时不改任何字段；坏输入按空表单处理', () => {
    const full = fillUnknownAsPending(emptyCharacterForm());
    const again = fillUnknownAsPending(full.form);
    expect(again.filled).toEqual([]);
    expect(again.form).toEqual(normalizeCharacterForm(full.form));

    const broken = fillUnknownAsPending(null);
    expect(broken.filled).toHaveLength(PENDING_FILL_KEYS.length);
    expect(broken.form.hairColor).toBe(PENDING_FILL);
  });

  it('填完「待定」后的草稿把所有占位如实保留为文本，不冒充已补全', () => {
    const { form } = fillUnknownAsPending({ ...emptyCharacterForm(), name: '沈知微', nickname: '微光' });
    const generated = generateLocalCharacterDraft(undefined, form, T0);
    expect(generated.draft).not.toBeNull();
    expect(generated.draft!.identity).toBe(PENDING_FILL);
    expect(generated.draft!.appearance.common.hairColor).toBe(PENDING_FILL);
    expect(generated.draft!.personality.mbti).toBe(PENDING_FILL);
    // 姓名没被占位覆盖。
    expect(generated.draft!.name).toBe('沈知微');
  });
});

// ---------------------------------------------------------------------------
// 已有联系人「只补空字段」
// ---------------------------------------------------------------------------

describe('utility 补齐 · 已有联系人只补空字段', () => {
  it('同名的已有联系人只补空的 email / onlineStyle，不覆盖已有值、不动 avatar/roleCode/顺序', () => {
    const existing = {
      id: 'existing',
      name: '沈知微',
      nickname: '小沈',
      avatar: 'old.png',
      roleCode: 7,
      email: '',
      onlineStyle: '',
      extra: 'keep-me',
    };
    const draft = draftOf();
    const result = appendDraftContact([existing], draft, { now: T0 });
    expect(result.already).toBe(true);
    expect(result.error).toBeNull();
    expect(result.filled).toEqual(['邮箱', '网络聊天风格']);
    expect(result.contacts).toHaveLength(1);
    const filled = result.contacts[0] as Record<string, unknown>;
    expect(filled).toMatchObject({
      id: 'existing',
      name: '沈知微',
      nickname: '小沈',
      avatar: 'old.png',
      roleCode: 7,
      email: 'weiguang@example.com',
      onlineStyle: '短句为主',
      extra: 'keep-me',
    });
    // 原对象没被原地改写。
    expect(existing.email).toBe('');
    expect(existing.onlineStyle).toBe('');
  });

  it('已有值一律不覆盖；没有可补字段时保持原对象引用', () => {
    const existing = {
      id: 'existing',
      name: '沈知微',
      nickname: '小沈',
      avatar: 'old.png',
      roleCode: 7,
      email: '[EMAIL_OLD]',
      onlineStyle: '旧风格',
    };
    const result = appendDraftContact([existing], draftOf(), { now: T0 });
    expect(result.already).toBe(true);
    expect(result.filled).toEqual([]);
    expect(result.contacts[0]).toBe(existing);
    expect(result.contact).toMatchObject({ email: '[EMAIL_OLD]', onlineStyle: '旧风格', roleCode: 7 });
  });

  it('只补一半：有邮箱缺风格时只报「网络聊天风格」', () => {
    const existing = { id: 'e', name: '沈知微', nickname: '', avatar: '', roleCode: 3, email: '[EMAIL_KEEP]' };
    const result = appendDraftContact([existing], draftOf(), { now: T0 });
    expect(result.filled).toEqual(['网络聊天风格']);
    expect(result.contacts[0]).toMatchObject({ email: '[EMAIL_KEEP]', onlineStyle: '短句为主', roleCode: 3 });
  });

  it('imageGen 默认不动；显式 fillImageGen 时才逐键补空', () => {
    const existing = {
      id: 'e',
      name: '沈知微',
      nickname: '',
      avatar: '',
      roleCode: 3,
      email: '[EMAIL_KEEP]',
      onlineStyle: '旧风格',
      imageGen: { traitsTags: 'keep-tag' },
    };
    const off = appendDraftContact([existing], draftOf(), { now: T0 });
    expect(off.filled).toEqual([]);
    expect(off.contacts[0]).toBe(existing);

    const on = appendDraftContact([existing], draftOf(), { now: T0, fillImageGen: true });
    expect(on.filled).toEqual(['绘图描述']);
    expect((on.contacts[0] as Record<string, unknown>).imageGen).toEqual({
      traitsTags: 'keep-tag',
      traitsNatural: '冷调深棕长发',
    });
  });

  it('state 级：补空后写回 contacts 并持久化草稿的 addedContactId', () => {
    const existing = { id: 'existing', name: '沈知微', nickname: '小沈', avatar: '', roleCode: 5 };
    const card = makeCard([existing]);
    const generated = generateLocalCharacterDraft(undefined, filledForm(), T0 - 100);
    card.modules.utility = generated.state;

    const result = addDraftToPhoneState(card, generated.draft!.id, T0 + 100);
    expect(result.added).toBe(false);
    expect(result.already).toBe(true);
    expect(result.filled).toEqual(['邮箱', '网络聊天风格']);
    expect(card.profile.contacts).toHaveLength(1);
    expect(card.profile.contacts[0]).toMatchObject({
      id: 'existing',
      name: '沈知微',
      roleCode: 5,
      email: 'weiguang@example.com',
      onlineStyle: '短句为主',
    });
    const state = card.modules.utility as UtilityState;
    expect(state.drafts[0]).toMatchObject({ addedContactId: 'existing', addedAt: T0 + 100 });
  });

  it('state 级：无可补时完全不改 contacts 数组（保持原引用）', () => {
    const existing = {
      id: 'existing', name: '沈知微', nickname: '小沈', avatar: '', roleCode: 5,
      email: '[EMAIL_KEEP]', onlineStyle: '旧风格',
    };
    const card = makeCard([existing]);
    const generated = generateLocalCharacterDraft(undefined, filledForm(), T0 - 100);
    card.modules.utility = generated.state;
    const before = card.profile.contacts;

    const result = addDraftToPhoneState(card, generated.draft!.id, T0 + 100);
    expect(result.filled).toEqual([]);
    expect(card.profile.contacts).toBe(before);
    expect(card.profile.contacts[0]).toBe(existing);
  });
});

// ---------------------------------------------------------------------------
// 旧版硬性规格自检
// ---------------------------------------------------------------------------

describe('utility 补齐 · 硬性规格自检（只提示不阻止）', () => {
  it('完整草稿无提示', () => {
    expect(checkDraftCompleteness(draftOf())).toEqual([]);
  });

  it('经历不足 3 条 / 关系不足 3 条 / 缺 {{user}} 分别报出', () => {
    const sparse = draftOf({ experience: '只有一条', relType: '', relStatus: '', relNotes: '', otherRelations: '' });
    const keys = checkDraftCompleteness(sparse).map(issue => issue.key);
    expect(keys).toContain('experience');
    expect(keys).toContain('relationships');
    expect(keys).toContain('user-relation');

    // 条数够但没有 {{user}}：只报缺 user 关系。
    const noUser = draftOf({
      relType: '',
      relStatus: '',
      relNotes: '',
      otherRelations: '周予安 | 鼓手 | 搭档 | 拌嘴\n林主任 | 带教 | 严厉 | 护短\n橘泡泡 | 同学 | 同桌 | 借笔记',
    });
    const noUserKeys = checkDraftCompleteness(noUser).map(issue => issue.key);
    expect(noUserKeys).not.toContain('relationships');
    expect(noUserKeys).toEqual(['user-relation']);
    expect(checkDraftCompleteness(noUser)[0]!.label).toContain('{{user}}');

    // 只有 2 条其他关系且没有 {{user}}：条数与 user 关系都报。
    const twoOthers = draftOf({ relType: '', relStatus: '', relNotes: '' });
    expect(checkDraftCompleteness(twoOthers).map(issue => issue.key)).toEqual(['relationships', 'user-relation']);
  });

  it('坏输入不抛错', () => {
    expect(checkDraftCompleteness(null)).toEqual([]);
    expect(checkDraftCompleteness(undefined)).toEqual([]);
  });

  it('自检不阻止保存草稿或加入通讯录', () => {
    const card = makeCard();
    const sparse = generateLocalCharacterDraft(undefined, { name: '只有名字', nickname: '名字' }, T0);
    expect(sparse.draft).not.toBeNull();
    card.modules.utility = sparse.state;
    const added = addDraftToPhoneState(card, sparse.draft!.id, T0 + 10);
    expect(added.added).toBe(true);
    expect(added.contact).toMatchObject({ name: '只有名字', roleCode: 1, avatar: '' });
  });
});

// ---------------------------------------------------------------------------
// 角色码 / 唯一 id / 满 255
// ---------------------------------------------------------------------------

describe('utility 补齐 · 角色码与唯一 id', () => {
  it('连续加入 3 位自动分配最小未用码（01/02/03），id 全不重复', () => {
    const card = makeCard();
    const ids: string[] = [];
    for (let index = 0; index < 3; index += 1) {
      const generated = generateLocalCharacterDraft(undefined, filledForm({ name: `角色${index}`, nickname: `网名${index}` }), T0 + index);
      card.modules.utility = generated.state;
      const added = addDraftToPhoneState(card, generated.draft!.id, T0 + 100 + index);
      expect(added.added).toBe(true);
      expect(added.contact!.roleCode).toBe(index + 1);
      ids.push(added.contact!.id);
    }
    expect(new Set(ids).size).toBe(3);
    expect(usedRoleCodes(card.profile.contacts).size).toBe(3);
    expect(findNextRoleCode(card.profile.contacts)).toBe(4);
    expect(formatRoleCode(3)).toBe('03');
  });

  it('中间有空位时补最小未用码（已有的不动）', () => {
    const card = makeCard([
      { id: 'c1', name: '甲', nickname: '', avatar: '', roleCode: 1 },
      { id: 'c3', name: '丙', nickname: '', avatar: '', roleCode: 3 },
    ]);
    const generated = generateLocalCharacterDraft(undefined, filledForm(), T0);
    card.modules.utility = generated.state;
    const added = addDraftToPhoneState(card, generated.draft!.id, T0 + 10);
    expect(added.contact!.roleCode).toBe(2);
    expect(card.profile.contacts.map(contact => (contact as { roleCode: number }).roleCode)).toEqual([1, 3, 2]);
  });

  it('满 255 时拒绝且不改联系人、不标记草稿已加入', () => {
    const full = Array.from({ length: ROLE_CODE_MAX }, (_, index) => ({
      id: `c-${index + 1}`, name: `联系人${index + 1}`, nickname: '', avatar: '', roleCode: index + 1,
    }));
    const card = makeCard(full);
    const generated = generateLocalCharacterDraft(undefined, filledForm(), T0);
    card.modules.utility = generated.state;
    const denied = addDraftToPhoneState(card, generated.draft!.id, T0 + 10);
    expect(denied.error).toContain('255');
    expect(denied.added).toBe(false);
    expect(denied.contact).toBeNull();
    expect(denied.filled).toEqual([]);
    expect(card.profile.contacts).toHaveLength(ROLE_CODE_MAX);
    expect((card.modules.utility as UtilityState).drafts[0]!.addedContactId).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 组件层
// ---------------------------------------------------------------------------

describe('utility 补齐 · View 交互', () => {
  afterEach(() => {
    phoneStore.state = null;
    stopStore();
    document.body.innerHTML = '';
  });

  it('「空字段填待定」只填空、不覆盖已填，并如实提示数量', async () => {
    phoneStore.state = makeCard();
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(UtilityView);
    try {
      app.mount(host);
      await nextTick();
      (host.querySelector('[data-sp-test="utility-entry"]') as HTMLButtonElement).click();
      await nextTick();

      const identity = host.querySelector('[data-sp-test="utility-identity"]') as HTMLInputElement;
      identity.value = '已有身份';
      identity.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();

      (host.querySelector('[data-sp-test="utility-fill-pending"]') as HTMLButtonElement).click();
      await nextTick();
      expect((host.querySelector('[data-sp-test="utility-identity"]') as HTMLInputElement).value).toBe('已有身份');
      expect((host.querySelector('[data-sp-test="utility-hairColor"]') as HTMLInputElement).value).toBe('待定');
      expect((host.querySelector('[data-sp-test="utility-name"]') as HTMLInputElement).value).toBe('');
      const feedback = host.querySelector('[data-sp-test="utility-feedback"]')!.textContent ?? '';
      expect(feedback).toContain('空字段填为「待定」');
      expect(feedback).toContain('姓名/网名/邮箱保持留空');
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('预览里如实标出未达旧版规格的项，但「加入手机通讯录」仍然可用', async () => {
    phoneStore.state = makeCard();
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(UtilityView);
    try {
      app.mount(host);
      await nextTick();
      (host.querySelector('[data-sp-test="utility-entry"]') as HTMLButtonElement).click();
      await nextTick();
      const name = host.querySelector('[data-sp-test="utility-name"]') as HTMLInputElement;
      name.value = '稀疏角色';
      name.dispatchEvent(new Event('input', { bubbles: true }));
      await nextTick();
      (host.querySelector('[data-sp-test="utility-generate"]') as HTMLButtonElement).click();
      await nextTick();

      expect(host.querySelector('[data-sp-test="utility-completeness"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-completeness-experience"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-completeness-relationships"]')).not.toBeNull();
      expect(host.querySelector('[data-sp-test="utility-completeness-user-relation"]')).not.toBeNull();
      expect(host.textContent).toContain('只提示，不阻止保存');

      (host.querySelector('[data-sp-test="utility-save-contact"]') as HTMLButtonElement).click();
      await nextTick();
      expect(phoneStore.state!.profile.contacts).toHaveLength(1);
      expect(phoneStore.state!.profile.contacts[0]).toMatchObject({ name: '稀疏角色', roleCode: 1, avatar: '' });
    } finally {
      app.unmount();
      host.remove();
    }
  });

  it('完整草稿不显示规格提示；重复点击加入通讯录时提示「仅补空」', async () => {
    const card = makeCard([{ id: 'existing', name: '沈知微', nickname: '小沈', avatar: '', roleCode: 4 }]);
    const seeded = generateLocalCharacterDraft(undefined, filledForm(), T0 - 500);
    card.modules.utility = seeded.state;
    phoneStore.state = card;
    phoneStore.character = null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp(UtilityView);
    try {
      app.mount(host);
      await nextTick();
      (host.querySelector('[data-sp-test="utility-history-open"]') as HTMLButtonElement).click();
      await nextTick();
      expect(host.querySelector('[data-sp-test="utility-completeness"]')).toBeNull();
      expect(host.querySelector('[data-sp-test="utility-preview-name"]')!.textContent).toContain('沈知微');

      (host.querySelector('[data-sp-test="utility-save-contact"]') as HTMLButtonElement).click();
      await nextTick();
      expect(phoneStore.state!.profile.contacts).toHaveLength(1);
      expect(phoneStore.state!.profile.contacts[0]).toMatchObject({ id: 'existing', roleCode: 4, email: 'weiguang@example.com' });
      const feedback = host.querySelector('[data-sp-test="utility-feedback"]')!.textContent ?? '';
      expect(feedback).toContain('没有重复添加');
      expect(feedback).toContain('仅补空了');
      expect(feedback).toContain('邮箱');
    } finally {
      app.unmount();
      host.remove();
    }
  });
});
