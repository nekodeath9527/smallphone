<script setup lang="ts">
/**
 * 设置 · 地图数据（可编辑）
 *
 * 编辑 `state.assets.map`：地图名 / 地区（≤9）/ 每个地区的子地点（≤9）。
 * - position 1–9 且唯一：新增自动取最小未用；手动改位撞位时与占用者互换；
 * - 上移/下移交换相邻节点的 position 与顺序（地图 App 按 position 摆放）；
 * - 图标可手输 emoji / fa-* 类名，也可从常用图标快捷选择；
 * - 删除为「点一次变确认、再点一次删除」的两步确认（不用 window.confirm）。
 *
 * 所有编辑先改本页草稿，点「保存」时整体写回 state 并 `scheduleSave()`；校验失败不写 state。
 */
import { computed, reactive, ref, watch } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { iconGlyph } from '../map-model';
import {
  MAP_DISTRICT_LIMIT,
  MAP_ICON_CHOICES,
  MAP_SUB_LOCATION_LIMIT,
  POSITION_CHOICES,
  addDistrict,
  addSubLocation,
  moveDistrict,
  moveSubLocation,
  readMapDraft,
  removeDistrictAt,
  removeSubLocationAt,
  setDistrictPosition,
  setSubLocationPosition,
  writeMapDraft,
  type MapDraft,
} from '../map-editor';

interface Notice {
  text: string;
  error: boolean;
}

const draft = reactive<MapDraft>(readMapDraft(phoneStore.state));
const notice = ref<Notice | null>(null);
const pendingDelete = ref<string | null>(null);

const stateAvailable = computed(() => Boolean(phoneStore.state));
const atDistrictLimit = computed(() => draft.districts.length >= MAP_DISTRICT_LIMIT);
const overDistrictLimit = computed(() => draft.districts.length > MAP_DISTRICT_LIMIT);
const subLocationCount = computed(() =>
  draft.districts.reduce((total, district) => total + district.subLocations.length, 0),
);
const noticeText = computed(() => {
  if (!stateAvailable.value) return '还没有读取到角色卡状态，稍后再试。';
  return notice.value?.text ?? '';
});
const noticeIsError = computed(() => !stateAvailable.value || notice.value?.error === true);

function setNotice(text: string, error = false): void {
  notice.value = { text, error };
}

function isDistrictPending(index: number): boolean {
  return pendingDelete.value === `district:${index}`;
}

function isSubPending(districtIndex: number, subIndex: number): boolean {
  return pendingDelete.value === `sub:${districtIndex}:${subIndex}`;
}

function resetDraft(): void {
  const next = readMapDraft(phoneStore.state);
  draft.name = next.name;
  draft.districts = next.districts;
  draft.raw = next.raw;
  pendingDelete.value = null;
}

// ---------------------------------------------------------------------------
// 地区
// ---------------------------------------------------------------------------

function onAddDistrict(): void {
  const result = addDistrict(draft);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  pendingDelete.value = null;
  setNotice(result.message, false);
}

function onMoveDistrict(index: number, direction: -1 | 1): void {
  if (!moveDistrict(draft, index, direction)) return;
  pendingDelete.value = null;
  setNotice(`已${direction < 0 ? '上移' : '下移'}地区（位置已同步交换），记得点「保存」写入角色卡。`);
}

function onDistrictPosition(index: number, event: Event): void {
  const target = event.target as HTMLSelectElement | null;
  const position = Number(target?.value ?? 0);
  if (!setDistrictPosition(draft, index, position)) {
    setNotice('地区位置必须在 1–9 之间。', true);
    return;
  }
  pendingDelete.value = null;
  setNotice('已调整地区位置；若目标位置已被占用，会与占用者互换，位置保持 1–9 内唯一。记得点「保存」。');
}

function onPickDistrictIcon(index: number, icon: string): void {
  const district = draft.districts[index];
  if (!district) return;
  district.icon = icon;
  setNotice(`已把地区图标设为「${icon}」，记得点「保存」。`);
}

function onRemoveDistrict(index: number): void {
  const key = `district:${index}`;
  if (pendingDelete.value !== key) {
    pendingDelete.value = key;
    setNotice(`再点一次「确认删除」移除地区「${draft.districts[index]?.name ?? '这个地区'}」；尚未保存。`);
    return;
  }
  removeDistrictAt(draft, index);
  pendingDelete.value = null;
  setNotice('已删除地区，记得点「保存」写入角色卡。');
}

// ---------------------------------------------------------------------------
// 子地点
// ---------------------------------------------------------------------------

function onAddSubLocation(districtIndex: number): void {
  const result = addSubLocation(draft, districtIndex);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  pendingDelete.value = null;
  setNotice(result.message, false);
}

function onMoveSubLocation(districtIndex: number, subIndex: number, direction: -1 | 1): void {
  if (!moveSubLocation(draft, districtIndex, subIndex, direction)) return;
  pendingDelete.value = null;
  setNotice(`已${direction < 0 ? '上移' : '下移'}子地点（位置已同步交换），记得点「保存」写入角色卡。`);
}

function onSubPosition(districtIndex: number, subIndex: number, event: Event): void {
  const target = event.target as HTMLSelectElement | null;
  const position = Number(target?.value ?? 0);
  if (!setSubLocationPosition(draft, districtIndex, subIndex, position)) {
    setNotice('子地点位置必须在 1–9 之间。', true);
    return;
  }
  pendingDelete.value = null;
  setNotice('已调整子地点位置；若目标位置已被占用，会与占用者互换。记得点「保存」。');
}

function onPickSubIcon(districtIndex: number, subIndex: number, icon: string): void {
  const sub = draft.districts[districtIndex]?.subLocations[subIndex];
  if (!sub) return;
  sub.icon = icon;
  setNotice(`已把子地点图标设为「${icon}」，记得点「保存」。`);
}

function onRemoveSubLocation(districtIndex: number, subIndex: number): void {
  const key = `sub:${districtIndex}:${subIndex}`;
  if (pendingDelete.value !== key) {
    pendingDelete.value = key;
    setNotice(
      `再点一次「确认删除」移除子地点「${draft.districts[districtIndex]?.subLocations[subIndex]?.name ?? '这个子地点'}」；尚未保存。`,
    );
    return;
  }
  removeSubLocationAt(draft, districtIndex, subIndex);
  pendingDelete.value = null;
  setNotice('已删除子地点，记得点「保存」写入角色卡。');
}

// ---------------------------------------------------------------------------
// 保存
// ---------------------------------------------------------------------------

function saveMap(): void {
  if (!phoneStore.state) {
    setNotice('还没有读取到角色卡状态，稍后再试。', true);
    return;
  }
  const result = writeMapDraft(phoneStore.state, draft);
  if (!result.ok) {
    setNotice(result.message, true);
    return;
  }
  if (result.changed) scheduleSave();
  setNotice(result.message, false);
  resetDraft();
}

resetDraft();
watch(
  () => phoneStore.state,
  state => {
    if (!state) return;
    resetDraft();
    notice.value = null;
  },
);
</script>

<template>
  <section class="settings-section sp-map" data-sp-test="settings-subpage" data-settings-page="map">
    <div
      v-if="noticeText"
      class="settings-notice"
      :class="{ 'settings-notice--error': noticeIsError }"
      data-sp-test="settings-notice"
      role="status"
    >{{ noticeIsError ? '⚠️' : '✅' }} {{ noticeText }}</div>

    <div class="settings-card sp-card">
      <label class="settings-field">
        <span class="settings-field-label">地图名称</span>
        <input
          v-model="draft.name"
          class="settings-input"
          type="text"
          placeholder="例如 我的城市"
          data-sp-test="map-name"
          aria-label="地图名称"
        />
      </label>
      <p class="settings-field-hint">写入 <code>assets.map.name</code>；地图 App 会把它当作地图标题。</p>
    </div>

    <div class="sp-head-row">
      <div class="settings-detail-subtitle">地区（{{ draft.districts.length }} / {{ MAP_DISTRICT_LIMIT }}）</div>
      <span class="sp-count" data-sp-test="map-district-count">{{ draft.districts.length }} / {{ MAP_DISTRICT_LIMIT }}</span>
    </div>
    <p v-if="atDistrictLimit" class="settings-warn" data-sp-test="map-limit-warning">
      ⚠️ 地区数量已达上限 {{ MAP_DISTRICT_LIMIT }} 个；要再加需先删除一个。{{ overDistrictLimit ? '当前超过上限，保存前请先删到 9 个以内。' : '' }}
    </p>
    <p v-if="stateAvailable && draft.districts.length === 0" class="settings-empty-line" data-sp-test="map-empty">
      地图里还没有地区。空地图也可以直接点「添加地区」开始编辑。
    </p>

    <div
      v-for="(district, di) in draft.districts"
      :key="'district-' + di"
      class="sp-map-node"
      data-sp-test="map-district"
      :data-index="di"
      :data-name="district.name"
      :data-position="district.position"
    >
      <div class="sp-node-head">
        <span class="sp-node-glyph" aria-hidden="true">{{ iconGlyph(district.icon) || '📍' }}</span>
        <span class="sp-node-index">地区 {{ di + 1 }} · 位置 {{ district.position }}</span>
        <span class="sp-node-actions">
          <button
            type="button"
            class="sp-mini-btn"
            :disabled="di === 0"
            data-sp-test="map-district-up"
            :data-index="di"
            @click="onMoveDistrict(di, -1)"
          >↑ 上移</button>
          <button
            type="button"
            class="sp-mini-btn"
            :disabled="di === draft.districts.length - 1"
            data-sp-test="map-district-down"
            :data-index="di"
            @click="onMoveDistrict(di, 1)"
          >↓ 下移</button>
          <button
            type="button"
            class="sp-mini-btn sp-danger-btn"
            :class="{ 'sp-confirm': isDistrictPending(di) }"
            data-sp-test="map-district-remove"
            :data-index="di"
            @click="onRemoveDistrict(di)"
          >{{ isDistrictPending(di) ? '确认删除？' : '删除' }}</button>
        </span>
      </div>

      <div class="sp-grid2">
        <label class="settings-field">
          <span class="settings-field-label">地区名称</span>
          <input
            v-model="district.name"
            class="settings-input"
            type="text"
            data-sp-test="map-district-name"
            :data-index="di"
            :aria-label="'地区名称 ' + (di + 1)"
          />
        </label>
        <label class="settings-field">
          <span class="settings-field-label">位置（1–9）</span>
          <select
            class="settings-input"
            :value="district.position"
            data-sp-test="map-district-position"
            :data-index="di"
            :aria-label="'地区位置 ' + (di + 1)"
            @change="onDistrictPosition(di, $event)"
          >
            <option v-for="p in POSITION_CHOICES" :key="p" :value="p">{{ p }}</option>
          </select>
        </label>
      </div>

      <label class="settings-field">
        <span class="settings-field-label">图标（emoji 或 FontAwesome 类名，如 fa-school）</span>
        <div class="sp-icon-row">
          <input
            v-model="district.icon"
            class="settings-input sp-grow"
            type="text"
            placeholder="📍 或 fa-school"
            data-sp-test="map-district-icon"
            :data-index="di"
            :aria-label="'地区图标 ' + (di + 1)"
          />
          <span class="sp-preview" :title="district.icon || '未设置'" data-sp-test="map-district-icon-preview">{{ iconGlyph(district.icon) || '📍' }}</span>
        </div>
      </label>
      <div class="sp-quick-icons" role="group" aria-label="常用地区图标">
        <button
          v-for="choice in MAP_ICON_CHOICES"
          :key="'d-icon-' + choice.icon"
          type="button"
          class="sp-icon-btn"
          :class="{ 'sp-icon-btn--active': district.icon === choice.icon }"
          :title="choice.label"
          :aria-label="choice.label"
          :aria-pressed="district.icon === choice.icon"
          data-sp-test="map-district-icon-pick"
          :data-index="di"
          :data-icon="choice.icon"
          @click="onPickDistrictIcon(di, choice.icon)"
        >{{ choice.icon }}</button>
      </div>

      <label class="settings-field">
        <span class="settings-field-label">描述（可选）</span>
        <input
          v-model="district.description"
          class="settings-input"
          type="text"
          placeholder="一句话描述这个地区"
          data-sp-test="map-district-desc"
          :data-index="di"
          :aria-label="'地区描述 ' + (di + 1)"
        />
      </label>

      <div class="sp-sub-head">
        <span class="settings-detail-subtitle">子地点（{{ district.subLocations.length }} / {{ MAP_SUB_LOCATION_LIMIT }}）</span>
        <button
          type="button"
          class="settings-btn settings-btn--ghost sp-small-btn"
          data-sp-test="map-add-sublocation"
          :data-district-index="di"
          @click="onAddSubLocation(di)"
        >＋ 添加子地点</button>
      </div>
      <p v-if="district.subLocations.length >= MAP_SUB_LOCATION_LIMIT" class="settings-warn" data-sp-test="map-sublocation-limit-warning">
        ⚠️ 每个地区最多 {{ MAP_SUB_LOCATION_LIMIT }} 个子地点；要再加需先删一个。
      </p>
      <p v-if="district.subLocations.length === 0" class="settings-empty-line">这个地区还没有子地点。</p>

      <div
        v-for="(sub, si) in district.subLocations"
        :key="'sub-' + di + '-' + si"
        class="sp-sub-node"
        data-sp-test="map-sublocation"
        :data-district-index="di"
        :data-index="si"
        :data-name="sub.name"
        :data-position="sub.position"
      >
        <div class="sp-node-head">
          <span class="sp-node-glyph" aria-hidden="true">{{ iconGlyph(sub.icon) || '•' }}</span>
          <span class="sp-node-index">子地点 {{ si + 1 }} · 位置 {{ sub.position }}</span>
          <span class="sp-node-actions">
            <button
              type="button"
              class="sp-mini-btn"
              :disabled="si === 0"
              data-sp-test="map-sublocation-up"
              :data-district-index="di"
              :data-index="si"
              @click="onMoveSubLocation(di, si, -1)"
            >↑</button>
            <button
              type="button"
              class="sp-mini-btn"
              :disabled="si === district.subLocations.length - 1"
              data-sp-test="map-sublocation-down"
              :data-district-index="di"
              :data-index="si"
              @click="onMoveSubLocation(di, si, 1)"
            >↓</button>
            <button
              type="button"
              class="sp-mini-btn sp-danger-btn"
              :class="{ 'sp-confirm': isSubPending(di, si) }"
              data-sp-test="map-sublocation-remove"
              :data-district-index="di"
              :data-index="si"
              @click="onRemoveSubLocation(di, si)"
            >{{ isSubPending(di, si) ? '确认删除？' : '删除' }}</button>
          </span>
        </div>

        <div class="sp-grid2">
          <label class="settings-field">
            <span class="settings-field-label">子地点名称</span>
            <input
              v-model="sub.name"
              class="settings-input"
              type="text"
              data-sp-test="map-sublocation-name"
              :data-district-index="di"
              :data-index="si"
              :aria-label="'子地点名称 ' + (si + 1)"
            />
          </label>
          <label class="settings-field">
            <span class="settings-field-label">位置（1–9）</span>
            <select
              class="settings-input"
              :value="sub.position"
              data-sp-test="map-sublocation-position"
              :data-district-index="di"
              :data-index="si"
              :aria-label="'子地点位置 ' + (si + 1)"
              @change="onSubPosition(di, si, $event)"
            >
              <option v-for="p in POSITION_CHOICES" :key="p" :value="p">{{ p }}</option>
            </select>
          </label>
        </div>

        <label class="settings-field">
          <span class="settings-field-label">图标（emoji 或 fa-* 类名）</span>
          <div class="sp-icon-row">
            <input
              v-model="sub.icon"
              class="settings-input sp-grow"
              type="text"
              placeholder="📍 或 fa-location-dot"
              data-sp-test="map-sublocation-icon"
              :data-district-index="di"
              :data-index="si"
              :aria-label="'子地点图标 ' + (si + 1)"
            />
            <span class="sp-preview" :title="sub.icon || '未设置'">{{ iconGlyph(sub.icon) || '📍' }}</span>
          </div>
        </label>
        <div class="sp-quick-icons" role="group" aria-label="常用子地点图标">
          <button
            v-for="choice in MAP_ICON_CHOICES"
            :key="'s-icon-' + choice.icon"
            type="button"
            class="sp-icon-btn"
            :class="{ 'sp-icon-btn--active': sub.icon === choice.icon }"
            :title="choice.label"
            :aria-label="choice.label"
            :aria-pressed="sub.icon === choice.icon"
            data-sp-test="map-sublocation-icon-pick"
            :data-district-index="di"
            :data-index="si"
            :data-icon="choice.icon"
            @click="onPickSubIcon(di, si, choice.icon)"
          >{{ choice.icon }}</button>
        </div>
      </div>
    </div>

    <div class="settings-actions sp-add-row">
      <button type="button" class="settings-btn settings-btn--ghost" data-sp-test="map-add-district" @click="onAddDistrict">＋ 添加地区</button>
    </div>

    <div class="settings-actions sp-save-row">
      <button type="button" class="settings-btn" data-sp-test="map-save" @click="saveMap">保存地图数据</button>
    </div>
    <p class="settings-tip">
      保存写入 <code>assets.map</code>（<code>name</code> / <code>districts[].position,name,icon,description,subLocations</code>）。
      位置 1–9 且唯一，地区上限 9、每个地区的子地点上限 9；上移/下移会交换 position。
      未编辑的字段（如 events / characters）保存时尽量原样保留。当前子地点合计 {{ subLocationCount }} 个。
    </p>
  </section>
</template>

<style scoped>
.sp-map { display: flex; flex-direction: column; gap: 8px; }
.settings-card.sp-card {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.settings-notice.settings-notice--error {
  background: #fff7ed;
  border-color: #fed7aa;
  color: #9a3412;
}
.sp-head-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 0 2px;
}
.sp-count {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  padding: 1px 7px;
  white-space: nowrap;
}
.sp-map-node {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 9px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
}
.sp-node-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.sp-node-glyph {
  flex: none;
  font-size: 15px;
  line-height: 1;
}
.sp-node-index {
  flex: 1 1 90px;
  min-width: 0;
  font-size: 10.5px;
  font-weight: 700;
  color: #64748b;
}
.sp-node-actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
}
.sp-grid2 {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.6fr);
  gap: 7px;
}
.sp-icon-row { display: flex; align-items: center; gap: 6px; }
.sp-grow { flex: 1 1 auto; min-width: 0; }
.sp-preview {
  flex: none;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #f8fafc;
  font-size: 16px;
  line-height: 1;
}
.sp-quick-icons {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
}
.sp-icon-btn {
  width: 26px;
  height: 26px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #fff;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
}
.sp-icon-btn--active { border-color: #6366f1; background: #eef2ff; }
.sp-sub-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 2px;
  padding-top: 6px;
  border-top: 1px dashed #e6eaf3;
}
.sp-sub-head .settings-detail-subtitle { margin: 0; }
.sp-small-btn { padding: 4px 9px; font-size: 10.5px; border-radius: 8px; }
.sp-sub-node {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 7px 8px;
  border: 1px solid #eef1f6;
  border-radius: 11px;
  background: #f8fafc;
}
.sp-mini-btn {
  padding: 4px 8px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #64748b;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.5;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;
}
.sp-mini-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.sp-danger-btn { color: #b91c1c; border-color: #fecaca; background: #fff7f7; }
.sp-danger-btn.sp-confirm { background: #dc2626; border-color: #dc2626; color: #fff; }
.sp-add-row { justify-content: flex-end; }
.sp-save-row { justify-content: flex-end; margin-top: 2px; }
@media (max-width: 380px) {
  .sp-grid2 { grid-template-columns: 1fr; }
}
</style>
