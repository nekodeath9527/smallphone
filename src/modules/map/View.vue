<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { goHome, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import {
  ancestorsOfPlace,
  buildMapGrid,
  buildMapViewModel,
  charactersAtPlace,
  characterLocationKey,
  checkInMapPlace,
  clearMapSnapshot,
  createInitialMapState,
  eventsAtPlace,
  findMapPlace,
  flattenMapPlaces,
  glyphForMapNode,
  normalizeMapState,
  searchMapPlaces,
  setMapNote,
  toggleMapExplored,
  toggleMapFavorite,
  type MapCharacter,
  type MapPlaceNode,
  type MapSearchResult,
  type MapState,
} from './view-model';

type PanelKind = 'map' | 'search' | 'characters';

const model = computed(() => buildMapViewModel(phoneStore.state));

/** 当前下钻路径（地点 key 栈）；空 = 根地图，末位 = 已进入的子地图父地点。 */
const stack = ref<string[]>([]);
const selectedKey = ref<string | null>(null);
const panel = ref<PanelKind>('map');
const query = ref('');
const noteDraft = ref('');
const toast = ref('');
const broken = ref<Record<string, boolean>>({});
const refreshing = ref(false);
const searchInput = ref<HTMLInputElement | null>(null);

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;

function showToast(message: string): void {
  toast.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
    toastTimer = null;
  }, 2200);
}

function commit(transform: (state: MapState) => MapState): void {
  if (!phoneStore.state) return;
  const current = normalizeMapState(getModuleState<unknown>(phoneStore.state, 'map', undefined));
  const next = transform(current);
  setModuleState(phoneStore.state, 'map', next);
  scheduleSave();
}

const currentParent = computed<MapPlaceNode | null>(() => {
  const key = stack.value.length > 0 ? stack.value[stack.value.length - 1]! : '';
  return key ? findMapPlace(model.value, key) : null;
});
const gridNodes = computed<MapPlaceNode[]>(() => (currentParent.value ? currentParent.value.children : model.value.places));
const gridCells = computed(() =>
  buildMapGrid(gridNodes.value).map((node, index) => ({
    index,
    key: node ? node.key : `empty-${index}`,
    node,
  })),
);
const headerTitle = computed(() => (currentParent.value ? `${currentParent.value.name}地图` : model.value.mapName));
const subtitle = computed(() => [model.value.date, model.value.time].filter(Boolean).join(' '));
const myLocationNode = computed<MapPlaceNode | null>(() => (model.value.myLocation ? findMapPlace(model.value, model.value.myLocation) : null));
const parentChars = computed<MapCharacter[]>(() => (currentParent.value ? charactersAtPlace(model.value, currentParent.value) : []));

const selectedNode = computed<MapPlaceNode | null>(() => (selectedKey.value ? findMapPlace(model.value, selectedKey.value) : null));
const selectedChars = computed<MapCharacter[]>(() => (selectedNode.value ? charactersAtPlace(model.value, selectedNode.value) : []));
const selectedMainChars = computed(() => selectedChars.value.filter(char => char.role !== 'other'));
const selectedOtherChars = computed(() => selectedChars.value.filter(char => char.role === 'other'));
const selectedEvents = computed(() => (selectedNode.value ? eventsAtPlace(model.value, selectedNode.value) : []));
const selectedFavorite = computed(() => Boolean(selectedNode.value && model.value.favorites.includes(selectedNode.value.key)));
const selectedExplored = computed(() => Boolean(selectedNode.value && model.value.explored.includes(selectedNode.value.key)));
const selectedIsMyLocation = computed(() => Boolean(selectedNode.value && model.value.myLocation === selectedNode.value.key));
const savedNote = computed(() => (selectedNode.value ? model.value.notes[selectedNode.value.key]?.text ?? '' : ''));
const searchResults = computed<MapSearchResult[]>(() => searchMapPlaces(model.value, query.value));

function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : '?';
}

function markBroken(key: string): void {
  if (broken.value[key]) return;
  broken.value = { ...broken.value, [key]: true };
}

function charAvatarKey(char: MapCharacter): string {
  return `char:${char.name}`;
}

function openDetail(key: string, ancestors?: string[]): void {
  const node = findMapPlace(model.value, key);
  if (!node) return;
  if (ancestors) stack.value = [...ancestors];
  selectedKey.value = key;
  noteDraft.value = model.value.notes[key]?.text ?? '';
}

function closeDetail(): void {
  selectedKey.value = null;
  noteDraft.value = '';
}

function openNode(node: MapPlaceNode): void {
  if (node.children.length > 0) {
    selectedKey.value = null;
    panel.value = 'map';
    stack.value = [...stack.value, node.key];
    return;
  }
  openDetail(node.key);
}

function onBack(): void {
  if (panel.value !== 'map') {
    panel.value = 'map';
    return;
  }
  if (selectedKey.value) {
    closeDetail();
    return;
  }
  if (stack.value.length > 0) {
    stack.value = stack.value.slice(0, -1);
    return;
  }
  goHome();
}

function toggleSearch(): void {
  if (panel.value === 'search') {
    panel.value = 'map';
    return;
  }
  panel.value = 'search';
  query.value = '';
  void nextTick(() => searchInput.value?.focus());
}

function toggleCharacters(): void {
  panel.value = panel.value === 'characters' ? 'map' : 'characters';
}

function openSearchResult(result: MapSearchResult): void {
  panel.value = 'map';
  openDetail(result.key, result.ancestors);
}

function goToCharacter(char: MapCharacter): void {
  const key = characterLocationKey(model.value, char);
  if (!key) {
    showToast('这位人物当前还没有标注位置');
    return;
  }
  panel.value = 'map';
  openDetail(key, ancestorsOfPlace(model.value, key));
}

function toggleFavorite(): void {
  const node = selectedNode.value;
  if (!node) return;
  const wasFavorite = model.value.favorites.includes(node.key);
  commit(state => toggleMapFavorite(state, node.key));
  showToast(wasFavorite ? '已取消收藏' : '已收藏地点');
}

function toggleExplored(): void {
  const node = selectedNode.value;
  if (!node) return;
  const wasExplored = model.value.explored.includes(node.key);
  commit(state => toggleMapExplored(state, node.key));
  showToast(wasExplored ? '已取消探索标记' : '已标记为已探索');
}

function checkIn(): void {
  const node = selectedNode.value;
  if (!node) return;
  commit(state => checkInMapPlace(state, node.key));
  showToast(`已在「${node.name}」签到`);
}

function saveNote(): void {
  const node = selectedNode.value;
  if (!node) return;
  const body = noteDraft.value.trim();
  commit(state => setMapNote(state, node.key, body));
  noteDraft.value = body;
  showToast(body ? '笔记已保存' : '已清除笔记');
}

function clearNote(): void {
  const node = selectedNode.value;
  if (!node) return;
  noteDraft.value = '';
  commit(state => setMapNote(state, node.key, ''));
  showToast('已清除笔记');
}

function resetToCard(): void {
  commit(state => clearMapSnapshot(state));
  closeDetail();
  stack.value = [];
  panel.value = 'map';
  showToast('已切回角色卡内置地图，收藏与笔记仍保留');
}

function onRefresh(): void {
  if (refreshing.value) return;
  refreshing.value = true;
  broken.value = {};
  // 清理失效的下钻 / 详情选择，确保重新读取后的界面状态一致。
  stack.value = stack.value.filter(key => findMapPlace(model.value, key) !== null);
  if (selectedKey.value && !findMapPlace(model.value, selectedKey.value)) closeDetail();
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    refreshing.value = false;
    refreshTimer = null;
    showToast(`已重新读取${model.value.sourceLabel}（本地）`);
  }, 380);
}

function nodeGlyph(node: MapPlaceNode): string {
  return glyphForMapNode(node);
}

function placeCharacterNames(node: MapPlaceNode): string {
  return charactersAtPlace(model.value, node)
    .slice(0, 2)
    .map(char => char.name)
    .join('、');
}

watch(
  model,
  next => {
    if (selectedKey.value && !findMapPlace(next, selectedKey.value)) {
      closeDetail();
    }
    if (stack.value.some(key => !findMapPlace(next, key))) {
      stack.value = [];
      closeDetail();
    }
    if (panel.value === 'map' && next.places.length === 0) return;
  },
  { deep: false },
);

watch(
  () => phoneStore.state,
  () => {
    stack.value = [];
    selectedKey.value = null;
    panel.value = 'map';
    query.value = '';
    noteDraft.value = '';
    broken.value = {};
  },
);

onMounted(() => {
  if (!phoneStore.state) return;
  if (getModuleState<unknown>(phoneStore.state, 'map', undefined) === undefined) {
    setModuleState(phoneStore.state, 'map', createInitialMapState());
    scheduleSave();
  }
});

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer);
  if (refreshTimer) clearTimeout(refreshTimer);
});

// 供模板/调试引用的纯函数（避免未使用告警）。
const allPlaceCount = computed(() => flattenMapPlaces(model.value.places).length);
</script>

<template>
  <div class="sp-map" data-sp-test="map-app">
    <header class="map-header">
      <button
        type="button"
        class="map-head-btn map-head-back"
        data-sp-test="map-back"
        :aria-label="stack.length > 0 || selectedKey ? '返回上一级' : '返回首页'"
        title="返回"
        @click="onBack"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
      </button>
      <h1 class="map-title" data-sp-test="map-title" :title="headerTitle">{{ headerTitle }}</h1>
      <div class="map-head-actions">
        <button
          type="button"
          class="map-head-btn"
          :class="{ active: panel === 'search' }"
          data-sp-test="map-search-toggle"
          aria-label="搜索地点"
          :aria-pressed="panel === 'search'"
          title="搜索地点"
          @click="toggleSearch"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        </button>
        <button
          type="button"
          class="map-head-btn"
          :class="{ active: panel === 'characters' }"
          data-sp-test="map-characters-toggle"
          aria-label="查看人物位置"
          :aria-pressed="panel === 'characters'"
          title="人物位置"
          @click="toggleCharacters"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M2.8 19c.4-3.2 2.8-5 6.2-5s5.8 1.8 6.2 5" /><path d="M16 5.2a3.2 3.2 0 0 1 0 6.2M17.4 14.4c2.2.5 3.6 2 4 4.6" /></svg>
        </button>
        <button
          type="button"
          class="map-head-btn"
          data-sp-test="map-refresh"
          aria-label="重新读取本地地图数据"
          title="刷新（本地）"
          :disabled="refreshing"
          @click="onRefresh"
        >
          <svg :class="{ spin: refreshing }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.5-4.4L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.5 4.4L20 16" /><path d="M20 20v-4h-4" /></svg>
        </button>
      </div>
    </header>

    <!-- 搜索面板 -->
    <div v-if="panel === 'search'" class="map-body" data-sp-test="map-search-panel">
      <div class="search-box">
        <span class="search-icon" aria-hidden="true">🔍</span>
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          class="search-input"
          data-sp-test="map-search-input"
          aria-label="搜索地点"
          placeholder="搜索地点、人物、状态或事件…"
          autocomplete="off"
        />
        <button v-if="query" type="button" class="search-clear" data-sp-test="map-search-clear" aria-label="清空搜索" @click="query = ''">✕</button>
      </div>
      <div v-if="!query.trim()" class="panel-hint" data-sp-test="map-search-hint">
        输入关键词查找地点，例如「图书馆」「沐遇露」；人物、状态、事件和子地点也可以搜索。
      </div>
      <div v-else-if="searchResults.length === 0" class="panel-empty" data-sp-test="map-search-empty">
        <span aria-hidden="true">🔎</span>
        <div>没有找到与「{{ query.trim() }}」相关的地点</div>
        <small>换个关键词试试，或清空搜索返回地图。</small>
      </div>
      <div v-else class="result-list">
        <button
          v-for="(result, index) in searchResults"
          :key="result.key"
          type="button"
          class="result-row"
          :data-sp-test="`map-search-result-${index}`"
          :data-place-key="result.key"
          @click="openSearchResult(result)"
        >
          <span class="result-glyph" aria-hidden="true">{{ result.hasChildren ? '🏫' : result.kind === 'subPlace' ? '↳' : '📍' }}</span>
          <span class="result-info">
            <strong>{{ result.name }}</strong>
            <small>{{ result.path }}</small>
            <small v-if="result.status" class="result-status">{{ result.status }}</small>
          </span>
          <span class="result-go" aria-hidden="true">{{ result.hasChildren ? '详情' : '查看' }} ›</span>
        </button>
      </div>
    </div>

    <!-- 人物位置面板 -->
    <div v-else-if="panel === 'characters'" class="map-body" data-sp-test="map-characters-panel">
      <div class="panel-heading">
        <span>人物位置</span>
        <small>{{ model.characters.length }} 位</small>
      </div>
      <div v-if="model.characters.length === 0" class="panel-empty" data-sp-test="map-characters-empty">
        <span aria-hidden="true">👥</span>
        <div>暂无人物位置信息</div>
        <small>AI 写入 characters 后，这里会显示每个人所在的地点、状态与情绪。</small>
      </div>
      <div v-else class="result-list">
        <button
          v-for="(char, index) in model.characters"
          :key="char.name"
          type="button"
          class="char-result"
          :data-sp-test="`map-character-${index}`"
          :data-character-name="char.name"
          @click="goToCharacter(char)"
        >
          <span class="char-avatar">
            <img
              v-if="char.avatar && !broken[charAvatarKey(char)]"
              :src="char.avatar"
              alt=""
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              @error="markBroken(charAvatarKey(char))"
            />
            <span v-else class="char-initial">{{ initialOf(char.name) }}</span>
          </span>
          <span class="char-info">
            <span class="char-name-row">
              <strong>{{ char.name }}</strong>
              <em v-if="char.emotion" class="char-tag">{{ char.emotion }}</em>
            </span>
            <small class="char-loc">{{ char.location || '位置未标注' }}</small>
            <small v-if="char.status" class="char-status">{{ char.status }}</small>
            <small v-if="char.event" class="char-event">事件：{{ char.event }}</small>
          </span>
          <span class="result-go" aria-hidden="true">{{ characterLocationKey(model, char) ? '查看 ›' : '›' }}</span>
        </button>
      </div>
    </div>

    <!-- 地图主视图 / 子地图 -->
    <div v-else class="map-body" data-sp-test="map-body" :data-level="stack.length">
      <div v-if="currentParent" class="submap-bar">
        <button type="button" class="submap-detail-btn" data-sp-test="map-parent-detail" @click="openDetail(currentParent.key)">
          <span aria-hidden="true">ℹ️</span> {{ currentParent.name }} 详情
        </button>
        <span v-if="parentChars.length" class="submap-hint">👥 {{ parentChars.length }} 人</span>
        <span v-if="currentParent.status" class="submap-status">{{ currentParent.status }}</span>
      </div>

      <template v-if="!model.isEmpty && gridNodes.length > 0">
        <div class="map-meta" data-sp-test="map-meta">
          <div class="map-meta-row">
            <span class="meta-pill" :class="model.source === 'ai' ? 'meta-pill-ai' : 'meta-pill-card'" data-sp-test="map-source">{{ model.sourceLabel }}</span>
            <span v-if="subtitle && !currentParent" class="meta-time">{{ subtitle }}</span>
            <span class="meta-spacer"></span>
            <span class="meta-stat">已探索 {{ model.exploredCount }}/{{ model.totalPlaces }}</span>
            <span class="meta-stat">★ {{ model.favoriteCount }}</span>
          </div>
          <div v-if="model.myLocation || model.hasSnapshot" class="map-meta-sub">
            <span v-if="model.myLocation" class="meta-my-loc" data-sp-test="map-my-location">
              📍 我在：{{ myLocationNode ? myLocationNode.name : model.myLocation }}
            </span>
            <button
              v-if="model.hasSnapshot"
              type="button"
              class="meta-reset"
              data-sp-test="map-reset-card"
              @click="resetToCard"
            >用回内置地图</button>
          </div>
        </div>

        <div class="map-grid" data-sp-test="map-grid">
          <template v-for="cell in gridCells" :key="cell.key">
            <div v-if="cell.node" class="map-cell map-cell--filled" :data-place-key="cell.node.key">
              <button
                type="button"
                class="map-cell-btn"
                :data-sp-test="`map-cell-${cell.index}`"
                :aria-label="`查看 ${cell.node.name}${cell.node.children.length > 0 ? '（进入子地点）' : ''}`"
                @click="openNode(cell.node)"
              >
                <span class="cell-badges" aria-hidden="true">
                  <span v-if="model.myLocation === cell.node.key" class="cell-badge cell-badge-loc" title="我的位置">📍</span>
                  <span v-if="model.favorites.includes(cell.node.key)" class="cell-badge cell-badge-fav" title="已收藏">★</span>
                  <span v-if="model.explored.includes(cell.node.key)" class="cell-badge cell-badge-done" title="已探索">✓</span>
                </span>
                <span class="cell-icon" aria-hidden="true">{{ nodeGlyph(cell.node) }}</span>
                <span class="cell-name">{{ cell.node.name }}</span>
                <span v-if="placeCharacterNames(cell.node)" class="cell-chars">{{ placeCharacterNames(cell.node) }}</span>
                <span v-if="cell.node.children.length > 0" class="cell-sub">子地点 {{ cell.node.children.length }} · 进入 ›</span>
                <span v-else-if="model.notes[cell.node.key]" class="cell-note" aria-hidden="true">📝</span>
              </button>
            </div>
            <div v-else class="map-cell map-cell--empty" data-sp-test="map-empty-cell" aria-hidden="true">
              <span class="empty-q">?</span>
              <span class="empty-label">暂时留空</span>
            </div>
          </template>
        </div>

        <p class="map-foot">
          点击地点查看人物、状态与事件；子地点可继续进入。收藏、已探索、签到与笔记会保存在角色卡里。
          <span v-if="allPlaceCount > 9" class="map-foot-count">共 {{ allPlaceCount }} 个地点</span>
        </p>
      </template>

      <div v-else class="map-empty" data-sp-test="map-empty">
        <div class="map-empty-icon" aria-hidden="true">🗺️</div>
        <div class="map-empty-title">暂无地图数据</div>
        <p class="map-empty-text">{{ model.emptyMessage }}</p>
        <p class="map-empty-hint">剧情里 AI 写入 &lt;phone_module type="map"&gt; 后，这里会自动显示地图地点。</p>
        <div class="map-empty-actions">
          <button type="button" class="empty-btn" data-sp-test="map-empty-refresh" @click="onRefresh">重新读取</button>
          <button v-if="model.hasSnapshot" type="button" class="empty-btn" data-sp-test="map-empty-reset" @click="resetToCard">用回内置地图</button>
        </div>
      </div>
    </div>

    <!-- 地点详情弹层 -->
    <div v-if="selectedNode" class="map-mask" data-sp-test="map-detail" @click.self="closeDetail">
      <section class="map-sheet" role="dialog" aria-modal="true" :aria-label="`${selectedNode.name} 详情`">
        <header class="sheet-head">
          <div class="sheet-head-text">
            <div class="sheet-eyebrow">{{ selectedNode.path }}</div>
            <h2 class="sheet-title" data-sp-test="map-detail-title">{{ selectedNode.name }}</h2>
          </div>
          <button type="button" class="sheet-close" data-sp-test="map-detail-close" aria-label="关闭地点详情" @click="closeDetail">✕</button>
        </header>

        <div class="sheet-body">
          <p v-if="selectedNode.description" class="sheet-desc" data-sp-test="map-detail-description">{{ selectedNode.description }}</p>

          <section class="detail-block">
            <h3 class="detail-heading">人物</h3>
            <template v-if="selectedMainChars.length > 0 || selectedOtherChars.length > 0">
              <template v-if="selectedMainChars.length > 0">
                <div class="char-group-label">主要人物</div>
                <button
                  v-for="(char, index) in selectedMainChars"
                  :key="char.name"
                  type="button"
                  class="char-row"
                  :data-sp-test="`map-detail-char-${index}`"
                  @click="goToCharacter(char)"
                >
                  <span class="char-avatar char-avatar--detail">
                    <img
                      v-if="char.avatar && !broken[charAvatarKey(char)]"
                      :src="char.avatar"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      referrerpolicy="no-referrer"
                      @error="markBroken(charAvatarKey(char))"
                    />
                    <span v-else class="char-initial">{{ initialOf(char.name) }}</span>
                  </span>
                  <span class="char-row-text">
                    <span class="char-name-row">
                      <strong>{{ char.name }}</strong>
                      <em v-if="char.emotion" class="char-tag">{{ char.emotion }}</em>
                    </span>
                    <small v-if="char.status" class="char-status">{{ char.status }}</small>
                    <small v-if="char.event" class="char-event">事件：{{ char.event }}</small>
                  </span>
                </button>
              </template>
              <template v-if="selectedOtherChars.length > 0">
                <div class="char-group-label">其他人物</div>
                <div class="other-chars" data-sp-test="map-detail-other-chars">
                  <button
                    v-for="char in selectedOtherChars"
                    :key="char.name"
                    type="button"
                    class="other-char-chip"
                    @click="goToCharacter(char)"
                  >👥 {{ char.name }}</button>
                </div>
              </template>
            </template>
            <p v-else class="detail-muted">当前没有人物在此地点</p>
          </section>

          <section class="detail-block">
            <h3 class="detail-heading">当前位置状态</h3>
            <p v-if="selectedNode.status" class="detail-box" data-sp-test="map-detail-status">{{ selectedNode.status }}</p>
            <p v-else class="detail-muted">暂无状态更新</p>
          </section>

          <section class="detail-block">
            <h3 class="detail-heading">重要事件</h3>
            <ul v-if="selectedEvents.length > 0" class="event-list" data-sp-test="map-detail-events">
              <li v-for="(event, index) in selectedEvents" :key="`${event.title}-${index}`" class="event-item">
                <div class="event-title">
                  <strong>{{ event.title }}</strong>
                  <span v-if="event.time" class="event-time">{{ event.time }}</span>
                </div>
                <p v-if="event.description" class="event-desc">{{ event.description }}</p>
              </li>
            </ul>
            <p v-else class="detail-muted">暂无事件</p>
          </section>

          <section class="detail-block">
            <h3 class="detail-heading">我的笔记</h3>
            <div v-if="savedNote" class="saved-note" data-sp-test="map-note-saved">📝 {{ savedNote }}</div>
            <textarea
              v-model="noteDraft"
              class="note-input"
              data-sp-test="map-note-input"
              aria-label="地点笔记"
              placeholder="记录这里发生的事、想见的人，或此刻的心情…"
              maxlength="500"
              rows="3"
            ></textarea>
            <div class="note-actions">
              <button type="button" class="note-btn note-btn--primary" data-sp-test="map-note-save" @click="saveNote">保存笔记</button>
              <button v-if="savedNote || noteDraft" type="button" class="note-btn" data-sp-test="map-note-clear" @click="clearNote">清除</button>
              <span class="note-count">{{ noteDraft.length }}/500</span>
            </div>
          </section>
        </div>

        <footer class="sheet-actions">
          <button
            type="button"
            class="sheet-action"
            :class="{ 'is-on': selectedFavorite }"
            :aria-pressed="selectedFavorite"
            data-sp-test="map-detail-favorite"
            @click="toggleFavorite"
          >{{ selectedFavorite ? '★ 已收藏' : '☆ 收藏' }}</button>
          <button
            type="button"
            class="sheet-action"
            :class="{ 'is-on': selectedExplored }"
            :aria-pressed="selectedExplored"
            data-sp-test="map-detail-explore"
            @click="toggleExplored"
          >{{ selectedExplored ? '✓ 已探索' : '○ 标记已探索' }}</button>
          <button
            type="button"
            class="sheet-action sheet-action--primary"
            :disabled="selectedIsMyLocation"
            data-sp-test="map-detail-checkin"
            @click="checkIn"
          >{{ selectedIsMyLocation ? '📍 已签到' : '📍 签到' }}</button>
        </footer>
      </section>
    </div>

    <div v-if="toast" class="map-toast" role="status" aria-live="polite" data-sp-test="map-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.sp-map {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: #3f5068;
  font-family: system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  background: linear-gradient(180deg, #e8f4fd 0%, #f0f7fc 58%, #e9f3fc 100%);
}
.sp-map button {
  font-family: inherit;
}

/* 顶部：自画旧版蓝色标题栏（状态栏 36px 留白） */
.map-header {
  flex: none;
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  padding: 40px 12px 8px;
  background: linear-gradient(180deg, #e2effc 0%, rgba(232, 244, 253, 0.98) 70%, rgba(232, 244, 253, 0.86) 100%);
  border-bottom: 1px solid rgba(143, 184, 237, 0.24);
  z-index: 5;
}
.map-title {
  margin: 0;
  min-width: 0;
  text-align: center;
  font-size: 17.5px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.4px;
  color: #3f6fa9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.map-head-actions {
  display: flex;
  align-items: center;
  gap: 5px;
}
.map-head-btn {
  box-sizing: border-box;
  flex: none;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(143, 184, 237, 0.4);
  background: rgba(255, 255, 255, 0.82);
  color: #4d7ec4;
  cursor: pointer;
  appearance: none;
  box-shadow: 0 1px 4px rgba(74, 112, 170, 0.1);
  transition: transform 0.15s ease, background 0.15s ease, color 0.15s ease;
}
.map-head-btn:hover { background: #ffffff; }
.map-head-btn:active { transform: scale(0.93); }
.map-head-btn.active { background: #5d8fd8; border-color: #5d8fd8; color: #ffffff; }
.map-head-btn:disabled { opacity: 0.65; cursor: default; }
.map-head-back {
  width: 34px;
  height: 34px;
  background: linear-gradient(150deg, #6c9de4 0%, #5485cf 100%);
  border: none;
  color: #ffffff;
  box-shadow: 0 2px 7px rgba(74, 118, 186, 0.35);
}
.map-head-back:hover { background: linear-gradient(150deg, #77a6ea 0%, #5b8bd6 100%); }
.spin { animation: map-spin 0.8s linear infinite; }
@keyframes map-spin { to { transform: rotate(360deg); } }

.map-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 12px 14px;
  scrollbar-width: thin;
  scrollbar-color: rgba(143, 184, 237, 0.5) transparent;
}

/* 信息条 */
.map-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 8px;
  padding: 0 2px;
}
.map-meta-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 11px;
  line-height: 1.4;
  color: #7e90aa;
}
.meta-pill {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.meta-pill-ai { background: #e2f0ff; color: #3f75b8; border: 1px solid rgba(108, 140, 213, 0.32); }
.meta-pill-card { background: rgba(255, 255, 255, 0.8); color: #6985ab; border: 1px solid rgba(143, 184, 237, 0.36); }
.meta-time { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta-spacer { flex: 1 1 auto; }
.meta-stat { flex: none; white-space: nowrap; font-weight: 600; color: #6c86a8; }
.map-meta-sub {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 20px;
}
.meta-my-loc {
  font-size: 11px;
  font-weight: 600;
  color: #4b7bb8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.meta-reset {
  flex: none;
  padding: 2px 8px;
  border: 1px solid rgba(143, 184, 237, 0.5);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.75);
  color: #5d84b8;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
}
.meta-reset:active { background: #eaf3fd; }

.submap-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
  padding: 6px 8px;
  border: 1px solid rgba(143, 184, 237, 0.32);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.66);
  font-size: 11px;
  color: #6c86a8;
}
.submap-detail-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border: 1px solid rgba(108, 140, 213, 0.34);
  border-radius: 999px;
  background: #ffffff;
  color: #4b78b6;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
}
.submap-detail-btn:active { background: #eaf3fd; }
.submap-hint { flex: none; color: #6c86a8; font-weight: 600; }
.submap-status { flex: 1 1 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #7e90aa; }

/* 3x3 地点网格（旧版浅蓝卡片 + 虚线留空） */
.map-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}
.map-cell {
  position: relative;
  min-width: 0;
  min-height: 100px;
  border-radius: 7px;
}
.map-cell--filled {
  background: linear-gradient(160deg, #f3f9ff 0%, #e3f1fd 55%, #d8eafb 100%);
  border: 1.5px solid #a8c7ec;
  box-shadow: 0 2px 6px rgba(86, 128, 186, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.7);
}
.map-cell-btn {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  width: 100%;
  height: 100%;
  min-height: 100px;
  padding: 7px 5px 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #3d5e8e;
  font-family: inherit;
  cursor: pointer;
  appearance: none;
  text-align: center;
}
.map-cell-btn:hover { background: rgba(255, 255, 255, 0.35); }
.map-cell-btn:active { background: rgba(108, 140, 213, 0.12); }
.cell-icon {
  display: block;
  font-size: 25px;
  line-height: 1.25;
  filter: saturate(0.9);
}
.cell-name {
  display: block;
  max-width: 100%;
  font-size: 13.5px;
  font-weight: 700;
  line-height: 1.3;
  color: #3d608f;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.cell-chars {
  display: block;
  max-width: 100%;
  font-size: 10px;
  line-height: 1.3;
  color: #6f8eb5;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cell-sub {
  display: block;
  font-size: 9.5px;
  line-height: 1.3;
  color: #7a9bc2;
  white-space: nowrap;
}
.cell-note {
  position: absolute;
  left: 6px;
  bottom: 4px;
  font-size: 10px;
  line-height: 1;
}
.cell-badges {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  display: flex;
  align-items: center;
  gap: 3px;
  pointer-events: none;
}
.cell-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 16px;
  min-width: 16px;
  padding: 0 3px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 700;
  line-height: 1;
  box-sizing: border-box;
}
.cell-badge-loc { margin-right: auto; background: #5b8fd9; color: #ffffff; box-shadow: 0 1px 3px rgba(50, 90, 150, 0.3); }
.cell-badge-fav { background: #fff4dc; color: #c88a16; border: 1px solid #f0d59c; }
.cell-badge-done { background: #e4f6eb; color: #2f8a54; border: 1px solid #b6e2c8; }
.map-cell--empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 100px;
  border: 1.5px dashed #a9c6e9;
  background: rgba(255, 255, 255, 0.3);
  color: #b3c8e2;
}
.empty-q { font-size: 22px; font-weight: 700; line-height: 1; }
.empty-label { font-size: 11px; line-height: 1.3; letter-spacing: 0.04em; }

.map-foot {
  margin: 10px 2px 0;
  font-size: 10.5px;
  line-height: 1.65;
  color: #8da1bb;
}
.map-foot-count { margin-left: 4px; font-weight: 700; color: #6c86a8; }

/* 搜索 / 人物面板 */
.search-box {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  padding: 0 10px;
  border: 1.5px solid rgba(143, 184, 237, 0.45);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 2px 8px rgba(86, 128, 186, 0.06);
}
.search-icon { flex: none; font-size: 13px; opacity: 0.75; }
.search-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 38px;
  padding: 0;
  border: none;
  background: transparent;
  color: #3f5068;
  font-family: inherit;
  font-size: 13.5px;
  outline: none;
  appearance: none;
}
.search-input::placeholder { color: #95a9c3; }
.search-clear {
  flex: none;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: #edf4fc;
  color: #6c86a8;
  font-size: 10px;
  cursor: pointer;
  appearance: none;
}
.panel-hint {
  margin: 14px 2px;
  padding: 14px 12px;
  border: 1px dashed rgba(143, 184, 237, 0.55);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  line-height: 1.7;
  color: #7e90aa;
  text-align: center;
}
.panel-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  margin-top: 18px;
  padding: 28px 16px;
  border: 1px dashed rgba(143, 184, 237, 0.55);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.62);
  text-align: center;
  color: #4d6c94;
}
.panel-empty > span:first-child { font-size: 28px; line-height: 1.2; }
.panel-empty > div { font-size: 13.5px; font-weight: 600; }
.panel-empty small { font-size: 11px; line-height: 1.6; color: #8da1bb; }
.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 2px 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #56779f;
}
.panel-heading small { font-size: 10.5px; font-weight: 600; color: #8da1bb; }
.result-list { display: flex; flex-direction: column; gap: 7px; }
.result-row,
.char-result {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid rgba(143, 184, 237, 0.36);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.86);
  font-family: inherit;
  color: #3f5068;
  text-align: left;
  cursor: pointer;
  appearance: none;
  box-shadow: 0 1px 4px rgba(86, 128, 186, 0.06);
}
.result-row:hover,
.char-result:hover { background: #ffffff; border-color: #a9c8ee; }
.result-row:active,
.char-result:active { transform: scale(0.99); }
.result-glyph {
  flex: none;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #edf5fe;
  color: #4d7ec4;
  font-size: 16px;
}
.result-info {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.result-info strong { font-size: 13.5px; font-weight: 700; line-height: 1.4; color: #3c5b85; overflow-wrap: anywhere; }
.result-info small { font-size: 10.5px; line-height: 1.4; color: #8da1bb; overflow-wrap: anywhere; }
.result-status { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.result-go { flex: none; font-size: 10.5px; font-weight: 600; color: #6f93bf; white-space: nowrap; }
.char-avatar {
  flex: none;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(150deg, #a9c6ff 0%, #7da2f5 100%);
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 1px 4px rgba(86, 128, 186, 0.18);
}
.char-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.char-avatar--detail { width: 36px; height: 36px; }
.char-initial { font-size: 13px; font-weight: 700; color: #ffffff; line-height: 1; }
.char-info,
.char-row-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.char-name-row { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; min-width: 0; }
.char-name-row strong { font-size: 13px; font-weight: 700; color: #3c5b85; line-height: 1.4; overflow-wrap: anywhere; }
.char-tag {
  flex: none;
  font-style: normal;
  padding: 1px 5px;
  border-radius: 999px;
  background: #fff1f5;
  border: 1px solid #f4d3df;
  color: #c06a86;
  font-size: 9.5px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.char-loc { font-size: 10.5px; color: #6f93bf; line-height: 1.4; overflow-wrap: anywhere; }
.char-status { font-size: 11px; line-height: 1.5; color: #5d7290; overflow-wrap: anywhere; }
.char-event { font-size: 10.5px; line-height: 1.5; color: #8a7a5a; overflow-wrap: anywhere; }

/* 空态 */
.map-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  margin: 26px 2px;
  padding: 30px 16px;
  border: 1.5px dashed #a9c6e9;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.66);
  text-align: center;
}
.map-empty-icon { font-size: 38px; line-height: 1.2; }
.map-empty-title { font-size: 15px; font-weight: 700; color: #3d608f; }
.map-empty-text { margin: 0; font-size: 12px; line-height: 1.65; color: #6c86a8; }
.map-empty-hint { margin: 0 0 4px; font-size: 10.5px; line-height: 1.6; color: #93a7c1; }
.map-empty-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.empty-btn {
  padding: 7px 14px;
  border-radius: 10px;
  border: 1px solid rgba(108, 140, 213, 0.42);
  background: #ffffff;
  color: #4b78b6;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
}
.empty-btn:active { background: #eaf3fd; }

/* 地点详情弹层 */
.map-mask {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 12px;
  background: rgba(28, 52, 84, 0.34);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}
.map-sheet {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: calc(100% - 12px);
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid rgba(143, 184, 237, 0.48);
  background: linear-gradient(180deg, #fbfdff 0%, #f3f9ff 100%);
  box-shadow: 0 16px 40px rgba(24, 52, 92, 0.28);
}
.sheet-head {
  flex: none;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding: 13px 14px 7px 16px;
}
.sheet-head-text { min-width: 0; flex: 1 1 auto; }
.sheet-eyebrow {
  font-size: 10px;
  line-height: 1.4;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: #8aa4c4;
  overflow-wrap: anywhere;
}
.sheet-title {
  margin: 2px 0 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.35;
  color: #35577f;
  overflow-wrap: anywhere;
}
.sheet-close {
  flex: none;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid rgba(143, 184, 237, 0.4);
  border-radius: 50%;
  background: #ffffff;
  color: #6c86a8;
  font-size: 11px;
  cursor: pointer;
  appearance: none;
}
.sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 2px 16px 10px;
  scrollbar-width: thin;
}
.sheet-desc {
  margin: 4px 0 2px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(232, 243, 254, 0.75);
  border: 1px solid rgba(143, 184, 237, 0.22);
  font-size: 12px;
  line-height: 1.7;
  color: #4d6482;
  overflow-wrap: anywhere;
}
.detail-block { margin-top: 4px; }
.detail-heading {
  margin: 10px 0 5px;
  padding-left: 7px;
  border-left: 3px solid #6c9de4;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 0.03em;
  color: #4b79b8;
}
.char-group-label {
  margin: 5px 0 4px;
  font-size: 10.5px;
  font-weight: 600;
  color: #8da1bb;
}
.char-row {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-bottom: 5px;
  padding: 6px 8px;
  border: 1px solid #d9e9fa;
  border-radius: 11px;
  background: #f4f9ff;
  font-family: inherit;
  text-align: left;
  color: #3f5068;
  cursor: pointer;
  appearance: none;
}
.char-row:active { background: #e9f3fd; }
.other-chars { display: flex; flex-wrap: wrap; gap: 5px; }
.other-char-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 8px;
  border: 1px solid #d9e9fa;
  border-radius: 8px;
  background: #f4f9ff;
  color: #5b789e;
  font-family: inherit;
  font-size: 11.5px;
  line-height: 1.4;
  cursor: pointer;
  appearance: none;
}
.detail-box {
  margin: 0;
  padding: 7px 9px;
  border: 1px solid #d9e9fa;
  border-radius: 9px;
  background: #ffffff;
  font-size: 12.5px;
  line-height: 1.65;
  color: #4d6482;
  overflow-wrap: anywhere;
}
.detail-muted { margin: 0; font-size: 11.5px; line-height: 1.6; color: #93a7c1; }
.event-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 5px; }
.event-item {
  padding: 7px 9px;
  border: 1px solid #d9e9fa;
  border-radius: 9px;
  background: #ffffff;
}
.event-title { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; }
.event-title strong { font-size: 12.5px; line-height: 1.5; color: #3d5e8e; }
.event-time { font-size: 10px; color: #8da1bb; }
.event-desc { margin: 2px 0 0; font-size: 11.5px; line-height: 1.6; color: #627996; overflow-wrap: anywhere; }
.saved-note {
  margin-bottom: 5px;
  padding: 6px 9px;
  border: 1px solid #f0dfb8;
  border-radius: 8px;
  background: #fffaf0;
  font-size: 11.5px;
  line-height: 1.6;
  color: #7a6336;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.note-input {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 62px;
  padding: 7px 9px;
  border: 1px solid #cbdcf2;
  border-radius: 10px;
  background: #ffffff;
  color: #3f5068;
  font-family: inherit;
  font-size: 12.5px;
  line-height: 1.55;
  resize: vertical;
  outline: none;
}
.note-input:focus { border-color: #8fb3e2; box-shadow: 0 0 0 2px rgba(143, 184, 237, 0.18); }
.note-input::placeholder { color: #a2b4cb; }
.note-actions { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
.note-btn {
  padding: 5px 11px;
  border: 1px solid rgba(108, 140, 213, 0.36);
  border-radius: 8px;
  background: #ffffff;
  color: #5d84b8;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
}
.note-btn--primary { background: #eaf3fe; border-color: #aac8ef; color: #3f6fae; }
.note-btn:active { background: #e2eefc; }
.note-count { margin-left: auto; font-size: 10px; color: #9cafc6; }
.sheet-actions {
  flex: none;
  display: grid;
  grid-template-columns: 1fr 1.15fr 1fr;
  gap: 6px;
  padding: 9px 12px 11px;
  border-top: 1px solid rgba(143, 184, 237, 0.22);
  background: rgba(255, 255, 255, 0.82);
}
.sheet-action {
  box-sizing: border-box;
  min-height: 36px;
  padding: 0 4px;
  border: 1px solid #c5dbf3;
  border-radius: 10px;
  background: #ffffff;
  color: #4f7bb5;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  appearance: none;
  white-space: nowrap;
}
.sheet-action:active { background: #eaf3fd; }
.sheet-action.is-on { background: #e7f2ff; border-color: #9fc2ee; color: #3568ab; }
.sheet-action--primary {
  border: none;
  background: linear-gradient(135deg, #6f9ee3 0%, #5b8bd6 100%);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(74, 118, 186, 0.26);
}
.sheet-action--primary:active { background: linear-gradient(135deg, #6593d6 0%, #527fc9 100%); }
.sheet-action:disabled { opacity: 0.72; cursor: default; }

.map-toast {
  position: absolute;
  left: 50%;
  bottom: 16px;
  z-index: 60;
  transform: translateX(-50%);
  max-width: calc(100% - 32px);
  padding: 8px 15px;
  border-radius: 999px;
  background: rgba(44, 72, 108, 0.92);
  color: #ffffff;
  font-size: 11.5px;
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 4px 14px rgba(25, 50, 85, 0.25);
  pointer-events: none;
}
</style>
