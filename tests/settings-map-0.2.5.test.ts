import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, nextTick } from 'vue';
import MapPage from '../src/modules/settings/ui/MapPage.vue';
import { buildMapView } from '../src/modules/settings/map-model';
import {
  addDistrict,
  nextAvailablePosition,
  readMapDraft,
  validateMapDraft,
  writeMapDraft,
} from '../src/modules/settings/map-editor';

/**
 * 地图数据（0.2.5 可编辑）：assets.map 的地图名 / 地区 / 子地点，
 * 1–9 唯一位置、自动最小未用、上移下移、图标、两步删除、上限 9、保存重载、坏数据/空态。
 */

const { state } = vi.hoisted(() => ({
  state: {
    saves: 0,
    appState: null as any,
  },
}));

vi.mock('../src/app/store', async () => {
  const actual = await vi.importActual<typeof import('../src/app/store')>('../src/app/store');
  return {
    ...actual,
    phoneStore: {
      get state() {
        return state.appState;
      },
      activeModule: null,
      visible: true,
      ready: true,
      error: null,
      saveError: null,
    },
    scheduleSave: () => {
      state.saves += 1;
    },
    goHome: () => {},
    openModule: () => {},
    openConversation: () => {},
    saveNow: () => {},
  };
});

function defaultMap(): any {
  return {
    name: '旧城',
    districts: [
      {
        position: 1,
        name: '学校',
        icon: 'fa-school',
        description: '上课的地方',
        subLocations: [
          { position: 1, name: '图书馆', icon: 'fa-book' },
          { position: 2, name: '操场', icon: '🌳' },
        ],
      },
      { position: 3, name: '商场', icon: '🏬', subLocations: [] },
    ],
  };
}

function makeState(map: any = defaultMap()): any {
  return {
    schemaVersion: 1,
    profile: {
      user: { id: 'user', name: '{{user}}', nickname: '我', avatar: '', roleCode: 0 },
      contacts: [{ id: 'c1', name: '林夏', nickname: '夏夏', avatar: '', roleCode: 1 }],
      groups: [],
    },
    assets: {
      backgrounds: [],
      randomAvatars: [],
      music: [],
      fonts: [],
      stickers: [],
      map,
    },
    modules: {},
    settings: { enabledModules: {} },
    updatedAt: 0,
  };
}

async function flush(): Promise<void> {
  await nextTick();
  await nextTick();
}

async function mount(): Promise<{ host: HTMLElement; app: ReturnType<typeof createApp> }> {
  const host = document.createElement('div');
  document.body.append(host);
  const app = createApp(MapPage);
  app.mount(host);
  await flush();
  return { host, app };
}

async function close(mounted: { host: HTMLElement; app: ReturnType<typeof createApp> }): Promise<void> {
  mounted.app.unmount();
  mounted.host.remove();
}

function q(root: ParentNode, hook: string): HTMLElement {
  const el = root.querySelector<HTMLElement>(`[data-sp-test="${hook}"]`);
  if (!el) throw new Error(`missing data-sp-test="${hook}"`);
  return el;
}

function qa(root: ParentNode, hook: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`[data-sp-test="${hook}"]`)];
}

function exists(root: ParentNode, hook: string): boolean {
  return root.querySelector(`[data-sp-test="${hook}"]`) !== null;
}

async function click(el: Element | null): Promise<void> {
  if (!el) throw new Error('click target missing');
  (el as HTMLElement).click();
  await flush();
}

function setInput(el: Element | null, value: string): void {
  if (!el) throw new Error('input target missing');
  (el as HTMLInputElement).value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function setSelect(el: Element | null, value: string): void {
  if (!el) throw new Error('select target missing');
  (el as HTMLSelectElement).value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function namesOf(root: ParentNode, hook: string): Array<string | undefined> {
  return qa(root, hook).map(el => el.dataset.name);
}

function positionsOf(root: ParentNode, hook: string): Array<string | undefined> {
  return qa(root, hook).map(el => el.dataset.position);
}

function iconPicker(root: ParentNode, hook: string, icon: string, districtIndex = 0): HTMLElement | null {
  return qa(root, hook).find(
    el => el.dataset.icon === icon && (el.dataset.districtIndex === undefined || el.dataset.districtIndex === String(districtIndex)),
  ) ?? null;
}

beforeEach(() => {
  state.saves = 0;
  state.appState = makeState();
  try {
    localStorage.clear();
  } catch {
    // 忽略
  }
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('地图数据 · 纯函数', () => {
  it('位置分配：最小未用、唯一、1–9；读取时排序并保留未知字段', () => {
    expect(nextAvailablePosition([])).toBe(1);
    expect(nextAvailablePosition([1, 3])).toBe(2);
    expect(nextAvailablePosition([2, 3])).toBe(1);
    expect(nextAvailablePosition([1, 2, 3, 4, 5, 6, 7, 8, 9])).toBeNull();

    const stateLike = makeState({
      name: '旧城',
      districts: [
        { position: 2, name: '乙', icon: '🏬', events: [{ title: '活动' }], custom: 'keep-me' },
        { position: 1, name: '甲', icon: '🏫', subLocations: [{ position: 9, name: '角落', icon: '⭐' }] },
      ],
    });
    const draft = readMapDraft(stateLike);
    expect(draft.name).toBe('旧城');
    expect(draft.districts.map(node => node.name)).toEqual(['甲', '乙']);
    expect(draft.districts.map(node => node.position)).toEqual([1, 2]);

    const result = writeMapDraft(stateLike, draft);
    expect(result.ok).toBe(true);
    const saved = stateLike.assets.map;
    expect(saved.districts.map((node: any) => node.name)).toEqual(['甲', '乙']);
    expect(saved.districts[1].events).toEqual([{ title: '活动' }]);
    expect(saved.districts[1].custom).toBe('keep-me');
    expect(saved.districts[0].subLocations).toEqual([{ position: 9, name: '角落', icon: '⭐' }]);
  });

  it('校验：上限、空名、非法/重复位置都报错；非法草稿不写 state', () => {
    const bad = readMapDraft(makeState({
      name: '坏地图',
      districts: [
        { position: 1, name: '甲', icon: '', subLocations: [] },
        { position: 1, name: '', icon: '', subLocations: [] },
      ],
    }));
    // 读取时重复位置已被归一化为 1、2，所以手动制造坏草稿
    bad.districts[1]!.position = 1;
    bad.districts[1]!.name = '';
    const errors = validateMapDraft(bad).join(' ');
    expect(errors).toContain('重复');
    expect(errors).toContain('缺少名称');

    const ten = { name: '十区', districts: Array.from({ length: 10 }, (_, i) => ({ position: i + 1, name: `区${i + 1}`, icon: '📍', subLocations: [] })) };
    const manyDraft = readMapDraft(makeState(ten));
    expect(manyDraft.districts).toHaveLength(10);
    expect(validateMapDraft(manyDraft).join(' ')).toContain('最多只能有 9 个');

    const stateLike = makeState(defaultMap());
    const before = JSON.stringify(stateLike.assets.map);
    const failed = writeMapDraft(stateLike, bad);
    expect(failed.ok).toBe(false);
    expect(failed.errors.length).toBeGreaterThan(0);
    expect(JSON.stringify(stateLike.assets.map)).toBe(before);
  });
});

describe('地图数据 · 展示与编辑保存', () => {
  it('展示已有地图名/地区/子地点/图标/位置', async () => {
    const mounted = await mount();
    const host = mounted.host;

    expect(q(host, 'settings-subpage').getAttribute('data-settings-page')).toBe('map');
    expect((q(host, 'map-name') as HTMLInputElement).value).toBe('旧城');
    expect(namesOf(host, 'map-district')).toEqual(['学校', '商场']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '3']);
    expect((qa(host, 'map-district-name')[0] as HTMLInputElement).value).toBe('学校');
    expect((qa(host, 'map-district-icon')[0] as HTMLInputElement).value).toBe('fa-school');
    expect((qa(host, 'map-district-desc')[0] as HTMLInputElement).value).toBe('上课的地方');
    expect((qa(host, 'map-district-position')[0] as HTMLSelectElement).value).toBe('1');

    expect(namesOf(host, 'map-sublocation')).toEqual(['图书馆', '操场']);
    expect(positionsOf(host, 'map-sublocation')).toEqual(['1', '2']);
    expect((qa(host, 'map-sublocation-name')[0] as HTMLInputElement).value).toBe('图书馆');
    expect((qa(host, 'map-sublocation-icon')[0] as HTMLInputElement).value).toBe('fa-book');
    expect((qa(host, 'map-sublocation-icon')[1] as HTMLInputElement).value).toBe('🌳');
    await close(mounted);
  });

  it('改地图名/地区名/图标/描述/位置/子地点 → 保存 → state、buildMapView 与重载一致', async () => {
    let mounted = await mount();
    let host = mounted.host;

    setInput(q(host, 'map-name'), '新城市');
    setInput(qa(host, 'map-district-name')[0]!, '新学校');
    setInput(qa(host, 'map-district-icon')[0]!, 'fa-house');
    setInput(qa(host, 'map-district-desc')[0]!, '新描述');
    setSelect(qa(host, 'map-district-position')[1]!, '2'); // 商场 3 → 2（未占用）
    setInput(qa(host, 'map-sublocation-name')[0]!, '新图书馆');
    setInput(qa(host, 'map-sublocation-icon')[0]!, '📚');
    await flush();
    expect(state.saves).toBe(0);

    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(q(host, 'settings-notice').textContent).toContain('已保存');
    const saved = state.appState.assets.map;
    expect(saved.name).toBe('新城市');
    expect(saved.mapName).toBeUndefined();
    expect(saved.areas).toBeUndefined();
    expect(saved.districts).toHaveLength(2);
    expect(saved.districts[0]).toMatchObject({
      position: 1, name: '新学校', icon: 'fa-house', description: '新描述',
    });
    expect(saved.districts[0].subLocations[0]).toMatchObject({ position: 1, name: '新图书馆', icon: '📚' });
    expect(saved.districts[1]).toMatchObject({ position: 2, name: '商场', icon: '🏬' });

    const view = buildMapView(state.appState);
    expect(view.name).toBe('新城市');
    expect(view.districtCount).toBe(2);
    expect(view.subLocationCount).toBe(2);
    expect(view.overDistrictLimit).toBe(false);
    expect(view.districts[0]!.name).toBe('新学校');
    expect(view.districts[0]!.children[0]!.name).toBe('新图书馆');
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect((q(host, 'map-name') as HTMLInputElement).value).toBe('新城市');
    expect(namesOf(host, 'map-district')).toEqual(['新学校', '商场']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '2']);
    expect((qa(host, 'map-district-icon')[0] as HTMLInputElement).value).toBe('fa-house');
    expect((qa(host, 'map-district-desc')[0] as HTMLInputElement).value).toBe('新描述');
    expect((qa(host, 'map-sublocation-name')[0] as HTMLInputElement).value).toBe('新图书馆');
    expect((qa(host, 'map-sublocation-icon')[0] as HTMLInputElement).value).toBe('📚');
    await close(mounted);
  });

  it('空名称阻止保存；未保存前 state 不变', async () => {
    const mounted = await mount();
    const host = mounted.host;
    setInput(qa(host, 'map-district-name')[0]!, '   ');
    await flush();
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice').textContent).toContain('缺少名称');
    expect(q(host, 'settings-notice').textContent).toContain('⚠️');
    expect(state.appState.assets.map.name).toBe('旧城');
    expect(state.appState.assets.map.districts[0].name).toBe('学校');
    await close(mounted);
  });
});

describe('地图数据 · 地区增删排序与位置', () => {
  it('空地图也能添加：默认名/图标、位置 1、保存后重载仍在', async () => {
    state.appState = makeState({});
    let mounted = await mount();
    let host = mounted.host;

    expect(q(host, 'map-empty')).not.toBeNull();
    await click(q(host, 'map-add-district'));
    expect(qa(host, 'map-district')).toHaveLength(1);
    expect(namesOf(host, 'map-district')).toEqual(['新地区']);
    expect(positionsOf(host, 'map-district')).toEqual(['1']);
    expect((qa(host, 'map-district-icon')[0] as HTMLInputElement).value).toBe('fa-map-marker-alt');
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map).toEqual({
      name: '',
      districts: [{ position: 1, name: '新地区', icon: 'fa-map-marker-alt', subLocations: [] }],
    });
    const view = buildMapView(state.appState);
    expect(view.districtCount).toBe(1);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(qa(host, 'map-district')).toHaveLength(1);
    expect(namesOf(host, 'map-district')).toEqual(['新地区']);
    await close(mounted);
  });

  it('添加地区自动取最小未用位置并保持按位置排序；默认字段正确；保存后重载', async () => {
    let mounted = await mount();
    let host = mounted.host;

    // 现有位置 1、3 → 新地区应得 2，并排在两者之间
    await click(q(host, 'map-add-district'));
    expect(namesOf(host, 'map-district')).toEqual(['学校', '新地区', '商场']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '2', '3']);
    const newIndex = 1;
    expect((qa(host, 'map-district-name')[newIndex] as HTMLInputElement).value).toBe('新地区');
    expect((qa(host, 'map-district-icon')[newIndex] as HTMLInputElement).value).toBe('fa-map-marker-alt');
    expect((qa(host, 'map-district-position')[newIndex] as HTMLSelectElement).value).toBe('2');

    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    const saved = state.appState.assets.map;
    expect(saved.districts.map((node: any) => [node.position, node.name])).toEqual([
      [1, '学校'], [2, '新地区'], [3, '商场'],
    ]);
    expect(saved.districts[1]).toEqual({
      position: 2, name: '新地区', icon: 'fa-map-marker-alt', subLocations: [],
    });
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(namesOf(host, 'map-district')).toEqual(['学校', '新地区', '商场']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '2', '3']);
    await close(mounted);
  });

  it('手动改地区位置：撞位与占用者互换，位置保持 1–9 唯一；保存后重载', async () => {
    let mounted = await mount();
    let host = mounted.host;

    // 学校(1) 改成 3，撞上商场(3) → 商场变 1、学校变 3，按位置排序
    setSelect(qa(host, 'map-district-position')[0]!, '3');
    await flush();
    expect(namesOf(host, 'map-district')).toEqual(['商场', '学校']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '3']);

    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    const saved = state.appState.assets.map;
    expect(saved.districts.map((node: any) => [node.name, node.position])).toEqual([['商场', 1], ['学校', 3]]);
    expect(new Set(saved.districts.map((node: any) => node.position)).size).toBe(2);
    expect(buildMapView(state.appState).districts.map(node => node.position)).toEqual([1, 3]);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(namesOf(host, 'map-district')).toEqual(['商场', '学校']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '3']);
    await close(mounted);
  });

  it('上移/下移交换顺序与 position；两步删除地区；保存后重载', async () => {
    let mounted = await mount();
    let host = mounted.host;

    // 学校(1) ↓ → 商场(1)、学校(3)
    await click(qa(host, 'map-district-down')[0]!);
    expect(namesOf(host, 'map-district')).toEqual(['商场', '学校']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '3']);
    expect(q(host, 'settings-notice').textContent).toContain('下移');
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map.districts.map((node: any) => node.name)).toEqual(['商场', '学校']);
    expect(state.appState.assets.map.districts.map((node: any) => node.position)).toEqual([1, 3]);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(namesOf(host, 'map-district')).toEqual(['商场', '学校']);
    // 学校(3) ↑ → 学校(1)、商场(3)
    await click(qa(host, 'map-district-up')[1]!);
    expect(namesOf(host, 'map-district')).toEqual(['学校', '商场']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '3']);
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(2);
    expect(state.appState.assets.map.districts.map((node: any) => node.name)).toEqual(['学校', '商场']);
    expect(state.appState.assets.map.districts.map((node: any) => node.position)).toEqual([1, 3]);

    // 两步删除：第一次只变确认态
    const removeButtons = qa(host, 'map-district-remove');
    await click(removeButtons[0]!);
    expect(qa(host, 'map-district')).toHaveLength(2);
    expect(removeButtons[0]!.textContent).toContain('确认删除');
    expect(state.saves).toBe(2);
    await click(removeButtons[0]!);
    expect(qa(host, 'map-district')).toHaveLength(1);
    expect(namesOf(host, 'map-district')).toEqual(['商场']);
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(3);
    expect(state.appState.assets.map.districts).toHaveLength(1);
    expect(state.appState.assets.map.districts[0]).toMatchObject({ position: 3, name: '商场' });
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(qa(host, 'map-district')).toHaveLength(1);
    expect(namesOf(host, 'map-district')).toEqual(['商场']);
    await close(mounted);
  });

  it('上限 9：已有 9 个地区时添加被阻止；超过 9 个时保存被阻止，删到 9 个后可保存', async () => {
    state.appState = makeState({
      name: '九区',
      districts: Array.from({ length: 9 }, (_, i) => ({
        position: i + 1, name: `区${i + 1}`, icon: '📍', subLocations: [],
      })),
    });
    const mounted = await mount();
    const host = mounted.host;
    expect(q(host, 'map-limit-warning')).not.toBeNull();
    await click(q(host, 'map-add-district'));
    expect(qa(host, 'map-district')).toHaveLength(9);
    expect(q(host, 'settings-notice').textContent).toContain('最多');
    expect(state.saves).toBe(0);
    await close(mounted);

    // 旧数据里有 10 个地区（第 10 个位置越界）：读取归一后提示超限，保存被阻止
    state.appState = makeState({
      name: '超限地图',
      districts: Array.from({ length: 10 }, (_, i) => ({
        position: i + 1, name: `区${i + 1}`, icon: '📍', subLocations: [],
      })),
    });
    const over = await mount();
    const h = over.host;
    expect(qa(h, 'map-district')).toHaveLength(10);
    expect(q(h, 'map-limit-warning').textContent).toContain('超过上限');
    await click(q(h, 'map-save'));
    expect(state.saves).toBe(0);
    expect(q(h, 'settings-notice').textContent).toContain('最多只能有 9 个');
    expect(state.appState.assets.map.districts).toHaveLength(10);

    // 删掉最后（重复位置 9 的）那个 → 9 个合法位置 → 可以保存
    const removeButtons = qa(h, 'map-district-remove');
    await click(removeButtons[9]!);
    expect(qa(h, 'map-district')).toHaveLength(10);
    await click(removeButtons[9]!);
    expect(qa(h, 'map-district')).toHaveLength(9);
    await click(q(h, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map.districts).toHaveLength(9);
    expect(state.appState.assets.map.districts.map((node: any) => node.position)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(buildMapView(state.appState).overDistrictLimit).toBe(false);
    await close(over);
  });
});

describe('地图数据 · 子地点与图标', () => {
  it('添加子地点取最小未用位置、默认名/图标；保存后重载', async () => {
    state.appState = makeState({
      name: '城',
      districts: [{
        position: 1, name: '学校', icon: 'fa-school',
        subLocations: [{ position: 2, name: '操场', icon: '🌳' }],
      }],
    });
    let mounted = await mount();
    let host = mounted.host;
    await click(q(host, 'map-add-sublocation'));
    expect(namesOf(host, 'map-sublocation')).toEqual(['新地点', '操场']);
    expect(positionsOf(host, 'map-sublocation')).toEqual(['1', '2']);
    expect((qa(host, 'map-sublocation-icon')[0] as HTMLInputElement).value).toBe('fa-location-dot');
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map.districts[0].subLocations).toEqual([
      { position: 1, name: '新地点', icon: 'fa-location-dot' },
      { position: 2, name: '操场', icon: '🌳' },
    ]);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(namesOf(host, 'map-sublocation')).toEqual(['新地点', '操场']);
    await close(mounted);
  });

  it('子地点改位撞位互换、上移/下移、两步删除，保存后重载', async () => {
    let mounted = await mount();
    let host = mounted.host;

    // 图书馆(1) 改成 2，撞上操场(2) → 操场 1、图书馆 2
    setSelect(qa(host, 'map-sublocation-position')[0]!, '2');
    await flush();
    expect(namesOf(host, 'map-sublocation')).toEqual(['操场', '图书馆']);
    expect(positionsOf(host, 'map-sublocation')).toEqual(['1', '2']);

    // 操场(1) ↓ → 图书馆(1)、操场(2)
    await click(qa(host, 'map-sublocation-down')[0]!);
    expect(namesOf(host, 'map-sublocation')).toEqual(['图书馆', '操场']);
    expect(positionsOf(host, 'map-sublocation')).toEqual(['1', '2']);

    // 操场(2) ↑ → 操场(1)、图书馆(2)
    await click(qa(host, 'map-sublocation-up')[1]!);
    expect(namesOf(host, 'map-sublocation')).toEqual(['操场', '图书馆']);
    expect(positionsOf(host, 'map-sublocation')).toEqual(['1', '2']);

    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map.districts[0].subLocations).toEqual([
      { position: 1, name: '操场', icon: '🌳' },
      { position: 2, name: '图书馆', icon: 'fa-book' },
    ]);
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect(namesOf(host, 'map-sublocation')).toEqual(['操场', '图书馆']);

    // 两步删除子地点
    const removeButtons = qa(host, 'map-sublocation-remove');
    await click(removeButtons[0]!);
    expect(qa(host, 'map-sublocation')).toHaveLength(2);
    expect(removeButtons[0]!.textContent).toContain('确认删除');
    await click(removeButtons[0]!);
    expect(qa(host, 'map-sublocation')).toHaveLength(1);
    expect(namesOf(host, 'map-sublocation')).toEqual(['图书馆']);
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(2);
    expect(state.appState.assets.map.districts[0].subLocations).toEqual([
      { position: 2, name: '图书馆', icon: 'fa-book' },
    ]);
    await close(mounted);
  });

  it('子地点上限 9：第 10 个添加被阻止并提示；保存不触发', async () => {
    state.appState = makeState({
      name: '满子地点',
      districts: [{
        position: 1, name: '大楼', icon: '🏬',
        subLocations: Array.from({ length: 9 }, (_, i) => ({
          position: i + 1, name: `房间${i + 1}`, icon: '📍',
        })),
      }],
    });
    const mounted = await mount();
    const host = mounted.host;
    expect(q(host, 'map-sublocation-limit-warning')).not.toBeNull();
    await click(q(host, 'map-add-sublocation'));
    expect(qa(host, 'map-sublocation')).toHaveLength(9);
    expect(q(host, 'settings-notice').textContent).toContain('最多只能有 9 个子地点');
    expect(q(host, 'settings-notice').textContent).toContain('⚠️');
    expect(state.saves).toBe(0);
    await close(mounted);
  });

  it('图标快捷选择与 emoji 手输都写入图标字段，保存后重载', async () => {
    let mounted = await mount();
    let host = mounted.host;

    const districtPick = iconPicker(host, 'map-district-icon-pick', '🏫');
    expect(districtPick).not.toBeNull();
    await click(districtPick);
    expect((qa(host, 'map-district-icon')[0] as HTMLInputElement).value).toBe('🏫');

    const subPick = iconPicker(host, 'map-sublocation-icon-pick', '📖');
    expect(subPick).not.toBeNull();
    await click(subPick);
    expect((qa(host, 'map-sublocation-icon')[0] as HTMLInputElement).value).toBe('📖');

    // 手输 emoji（地区 2）
    setInput(qa(host, 'map-district-icon')[1]!, '🌊');
    await flush();
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map.districts[0].icon).toBe('🏫');
    expect(state.appState.assets.map.districts[0].subLocations[0].icon).toBe('📖');
    expect(state.appState.assets.map.districts[1].icon).toBe('🌊');
    await close(mounted);

    mounted = await mount();
    host = mounted.host;
    expect((qa(host, 'map-district-icon')[0] as HTMLInputElement).value).toBe('🏫');
    expect((qa(host, 'map-sublocation-icon')[0] as HTMLInputElement).value).toBe('📖');
    expect((qa(host, 'map-district-icon')[1] as HTMLInputElement).value).toBe('🌊');
    await close(mounted);
  });
});

describe('地图数据 · 坏数据 / 无状态', () => {
  it('离奇 map 结构不崩：读成可编辑空/兜底节点后可继续添加并保存', async () => {
    state.appState = makeState({
      name: 123,
      districts: 'oops',
      areas: [
        { position: 'x', name: 5, icon: 6, subLocations: 'bad' },
        '旧字符串地点',
      ],
    });
    const mounted = await mount();
    const host = mounted.host;
    expect((q(host, 'map-name') as HTMLInputElement).value).toBe('');
    expect(qa(host, 'map-district')).toHaveLength(2);
    expect(namesOf(host, 'map-district')).toEqual(['未命名地区', '旧字符串地点']);
    expect(positionsOf(host, 'map-district')).toEqual(['1', '2']);

    setInput(q(host, 'map-name'), '修好的城市');
    await click(q(host, 'map-add-district'));
    expect(qa(host, 'map-district')).toHaveLength(3);
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    const saved = state.appState.assets.map;
    expect(saved.name).toBe('修好的城市');
    expect(saved.areas).toBeUndefined();
    expect(saved.districts).toHaveLength(3);
    expect(saved.districts.map((node: any) => node.position)).toEqual([1, 2, 3]);
    expect(saved.districts[2].name).toBe('新地区');
    expect(buildMapView(state.appState).districtCount).toBe(3);
    await close(mounted);
  });

  it('map 为 null 时是空地图；可添加保存', async () => {
    state.appState = makeState(null);
    const mounted = await mount();
    const host = mounted.host;
    expect(q(host, 'map-empty')).not.toBeNull();
    expect(qa(host, 'map-district')).toHaveLength(0);
    await click(q(host, 'map-add-district'));
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(1);
    expect(state.appState.assets.map.districts).toHaveLength(1);
    expect(state.appState.assets.map.districts[0].position).toBe(1);
    await close(mounted);
  });

  it('没有角色卡状态：提示、不崩、操作不触发 scheduleSave', async () => {
    state.appState = null;
    const mounted = await mount();
    const host = mounted.host;
    expect(q(host, 'settings-subpage')).not.toBeNull();
    expect(q(host, 'settings-notice').textContent).toContain('角色卡状态');
    await click(q(host, 'map-add-district'));
    await click(q(host, 'map-save'));
    expect(state.saves).toBe(0);
    expect(q(host, 'settings-notice').textContent).toContain('角色卡状态');
    expect(exists(host, 'map-save')).toBe(true);
    await close(mounted);
  });
});
