<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { goHome, openConversation, phoneStore, scheduleSave } from '../../app/store';
import { getModuleState, setModuleState } from '../../core/card-state';
import { generateMapSnapshot } from './generation';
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
  mapCharacterInitial,
  normalizeMapState,
  resolveMapCharacterAvatar,
  resolveMapChatTarget,
  searchMapPlaces,
  setMapMyLocation,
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
// ----- 1.0.0 外部 AI 刷新地图（旧 V6.19 的 AI 刷新能力） -----
/** 「AI 刷新」生成中标记；生成中禁用按钮防重复点击。 */
const aiGenerating = ref(false);
/** AI 刷新的结果 / 错误提示条（与 toast 同位置，但停留更久方便读错误）。 */
const aiNotice = ref('');
let aiNoticeTimer: ReturnType<typeof setTimeout> | null = null;
const searchInput = ref<HTMLInputElement | null>(null);
/** 正在查看的人物详情（旧版人物弹层：头像 / 姓名 / 位置 / 状态 / 发消息）。 */
const selectedCharacter = ref<MapCharacter | null>(null);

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
/** 人物详情里「发消息」是否可用（有同名私聊联系人才可用，否则提示——不留死按钮）。 */
const characterChatTarget = computed(() =>
  selectedCharacter.value ? resolveMapChatTarget(phoneStore.state, selectedCharacter.value.name) : '',
);
const characterAvatar = computed(() =>
  selectedCharacter.value
    ? resolveMapCharacterAvatar(phoneStore.state, selectedCharacter.value.name, selectedCharacter.value.avatar)
    : '',
);

function initialOf(name: string): string {
  return mapCharacterInitial(name);
}

function markBroken(key: string): void {
  if (broken.value[key]) return;
  broken.value = { ...broken.value, [key]: true };
}

function charAvatarKey(char: MapCharacter): string {
  return `char:${char.name}`;
}

/** 人物头像：AI 自带 → 用户头像 → 联系人头像 → randomAvatars 稳定 hash（与旧版一致）。 */
function avatarOf(char: MapCharacter): string {
  return resolveMapCharacterAvatar(phoneStore.state, char.name, char.avatar);
}

function openDetail(key: string, ancestors?: string[]): void {
  const node = findMapPlace(model.value, key);
  if (!node) return;
  if (ancestors) stack.value = [...ancestors];
  selectedCharacter.value = null;
  selectedKey.value = key;
  noteDraft.value = model.value.notes[key]?.text ?? '';
}

function closeDetail(): void {
  selectedKey.value = null;
  noteDraft.value = '';
}

/** 打开人物详情弹层（旧版 M(name, {location, status})）。 */
function openCharacter(char: MapCharacter): void {
  selectedCharacter.value = { ...char };
}

function closeCharacter(): void {
  selectedCharacter.value = null;
}

/** 人物弹层「发消息」：有同名私聊就跳过去，没有就明确提示，不留死入口。 */
function messageCharacter(): void {
  const char = selectedCharacter.value;
  if (!char) return;
  const target = characterChatTarget.value;
  if (!target) {
    showToast(`「${char.name}」还没有私聊记录`);
    return;
  }
  closeCharacter();
  openConversation(target);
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
  if (selectedCharacter.value) {
    closeCharacter();
    return;
  }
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

/**
 * 点人物（格子上的头像 marker / 人物列表 / 地点详情里的人物）→ 打开人物详情弹层。
 * 旧版就是人物弹层（头像 / 姓名 / 位置 / 状态 / 发消息），不是跳到地点详情。
 */
function goToCharacter(char: MapCharacter): void {
  openCharacter(char);
}

/** 人物弹层的「去看看这里」：定位到该人物所在地点的详情（保留原始人物弹层体验，另给一条定位路径）。 */
function locateCharacterPlace(): void {
  const char = selectedCharacter.value;
  if (!char) return;
  const key = characterLocationKey(model.value, char);
  if (!key) {
    showToast('这位人物当前还没有标注位置');
    return;
  }
  closeCharacter();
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

/** 「前往」（旧版只有按钮 + console.info）：新版把这里设为“我的位置”，不伪造角色移动。 */
function travelTo(): void {
  const node = selectedNode.value;
  if (!node) return;
  const already = model.value.myLocation === node.key;
  commit(state => setMapMyLocation(state, node.key));
  showToast(already ? `已经在「${node.name}」了` : `已前往「${node.name}」，设为我的位置`);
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
  closeCharacter();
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
  if (selectedCharacter.value && !model.value.characters.some(char => char.name === selectedCharacter.value?.name)) {
    closeCharacter();
  }
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    refreshing.value = false;
    refreshTimer = null;
    showToast(`已重新读取${model.value.sourceLabel}（本地）`);
  }, 380);
}

/** 展示 AI 刷新的结果 / 错误（组件卸载安全：只改响应式值与 timer）。 */
function showAiNotice(message: string): void {
  aiNotice.value = message;
  if (aiNoticeTimer) clearTimeout(aiNoticeTimer);
  aiNoticeTimer = setTimeout(() => {
    aiNotice.value = '';
    aiNoticeTimer = null;
  }, 5200);
}

/** 地图页「AI 刷新」：调外部 AI 生成当前全量快照并 ingest（type map）。 */
async function onGenerateMap(): Promise<void> {
  if (aiGenerating.value) return;
  aiGenerating.value = true;
  try {
    const result = await generateMapSnapshot();
    showAiNotice(result.message);
  } catch (error) {
    showAiNotice(error instanceof Error ? error.message : String(error));
  } finally {
    aiGenerating.value = false;
  }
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

/** 格子上的头像 marker 位置（沿用旧版 E(index,total) 的百分比布局）。 */
function markerStyle(index: number, total: number): Record<string, string> {
  if (total <= 1) return { left: '50%', top: '15%' };
  if (total === 2) return index === 0 ? { left: '30%', top: '15%' } : { left: '70%', top: '15%' };
  const spots = [
    { left: '50%', top: '8%' },
    { left: '25%', top: '25%' },
    { left: '75%', top: '25%' },
    { left: '35%', top: '40%' },
    { left: '65%', top: '40%' },
  ];
  return spots[index % spots.length]!;
}

watch(
  model,
  next => {
    if (selectedKey.value && !findMapPlace(next, selectedKey.value)) {
      closeDetail();
    }
    if (selectedCharacter.value && !next.characters.some(char => char.name === selectedCharacter.value?.name)) {
      closeCharacter();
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
    selectedCharacter.value = null;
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
  if (aiNoticeTimer) clearTimeout(aiNoticeTimer);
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
        <button
          type="button"
          class="map-head-btn map-head-btn--ai"
          data-sp-test="map-generate"
          aria-label="AI 刷新地图"
          :title="aiGenerating ? '正在请求外部 AI…' : '调外部 AI 重新生成地图快照（需先在设置 → API 配置里配置）'"
          :disabled="aiGenerating"
          @click="onGenerateMap"
        >
          <svg :class="{ spin: aiGenerating }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /><circle cx="12" cy="12" r="3.2" /></svg>
        </button>
      </div>
    </header>
    <!-- AI 刷新结果 / 错误提示条（贴在头部下方，停留更久方便读错误）。 -->
    <div v-if="aiNotice" class="map-ai-notice" data-sp-test="map-generate-notice" role="status">{{ aiNotice }}</div>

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
         输入关键词查找地点、人物、状态、事件和子地点。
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
              v-if="avatarOf(char) && !broken[charAvatarKey(char)]"
              :src="avatarOf(char)"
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
              <!-- 人物 marker：叠在格子上（旧版 character-marker + fa-map-marker pin），点开人物详情 -->
              <div v-if="charactersAtPlace(model, cell.node).length > 0" class="cell-markers">
                <button
                  v-for="(char, charIndex) in charactersAtPlace(model, cell.node).slice(0, 3)"
                  :key="char.name"
                  type="button"
                  class="cell-marker"
                  :style="markerStyle(charIndex, charactersAtPlace(model, cell.node).length)"
                  :data-sp-test="`map-cell-marker-${cell.index}-${charIndex}`"
                  :data-character-name="char.name"
                  :aria-label="`查看人物 ${char.name}`"
                  :title="`${char.name}${char.status ? ` · ${char.status}` : ''}`"
                  @click.stop="goToCharacter(char)"
                >
                  <img
                    v-if="avatarOf(char) && !broken[charAvatarKey(char)]"
                    :src="avatarOf(char)"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                    @error="markBroken(charAvatarKey(char))"
                  />
                  <span v-else class="cell-marker-initial">{{ initialOf(char.name) }}</span>
                  <span class="cell-marker-pin" aria-hidden="true">📍</span>
                </button>
                <span
                  v-if="charactersAtPlace(model, cell.node).length > 3"
                  class="cell-marker-more"
                  :aria-label="`另有 ${charactersAtPlace(model, cell.node).length - 3} 人`"
                >+{{ charactersAtPlace(model, cell.node).length - 3 }}</span>
              </div>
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
            <h3 class="detail-heading">所在位置</h3>
            <div class="detail-box detail-loc" data-sp-test="map-detail-location">
              <span>📍 {{ selectedNode.path }}</span>
              <span v-if="selectedNode.position !== null" class="detail-loc-pos">第 {{ selectedNode.position }} 格</span>
              <span v-if="selectedIsMyLocation" class="detail-loc-me">我的位置</span>
            </div>
          </section>

          <section class="detail-block">
            <h3 class="detail-heading">人物</h3>
            <template v-if="selectedMainChars.length > 0 || selectedOtherChars.length > 0 || selectedNode.otherCharacters">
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
                      v-if="avatarOf(char) && !broken[charAvatarKey(char)]"
                      :src="avatarOf(char)"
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
              <div class="char-group-label">其他人物</div>
              <!-- 旧版：「其他人物」按 AI 的 otherCharacters 原文整段显示（截图 115），无则「无其他人物」 -->
              <div
                v-if="selectedNode.otherCharacters || selectedOtherChars.length > 0"
                class="other-chars"
                data-sp-test="map-detail-other-characters"
              >
                <span v-if="selectedNode.otherCharacters" class="other-chars-text">👥 {{ selectedNode.otherCharacters }}</span>
                <button
                  v-for="char in selectedOtherChars"
                  :key="char.name"
                  type="button"
                  class="other-char-chip"
                  data-sp-test="map-detail-other-chars"
                  @click="goToCharacter(char)"
                >👥 {{ char.name }}</button>
              </div>
              <p v-else class="detail-muted">无其他人物</p>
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
            class="sheet-action sheet-action--goto"
            :disabled="selectedIsMyLocation"
            data-sp-test="map-detail-travel"
            @click="travelTo"
          >{{ selectedIsMyLocation ? '🚶 已在此处' : '🚶 前往' }}</button>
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

    <!-- 人物详情弹层（旧版 character-detail-popup：头像 / 姓名 / 位置 / 状态 / 发消息） -->
    <div v-if="selectedCharacter" class="map-mask" data-sp-test="map-character-detail" @click.self="closeCharacter">
      <section class="map-sheet map-sheet--char" role="dialog" aria-modal="true" :aria-label="`${selectedCharacter.name} 人物详情`">
        <button type="button" class="sheet-close sheet-close--float" data-sp-test="map-character-detail-close" aria-label="关闭人物详情" @click="closeCharacter">✕</button>
        <header class="char-detail-head">
          <span class="char-avatar char-avatar--big">
            <img
              v-if="characterAvatar && !broken[charAvatarKey(selectedCharacter)]"
              :src="characterAvatar"
              alt=""
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              @error="markBroken(charAvatarKey(selectedCharacter))"
            />
            <span v-else class="char-initial char-initial--big">{{ initialOf(selectedCharacter.name) }}</span>
          </span>
          <div class="char-detail-id">
            <h2 class="char-detail-name" data-sp-test="map-character-detail-name">{{ selectedCharacter.name }}</h2>
            <div class="char-detail-loc" data-sp-test="map-character-detail-location">
              <span aria-hidden="true">📍</span>
              <span>{{ selectedCharacter.location || '位置未标注' }}</span>
            </div>
          </div>
        </header>
        <div class="sheet-body">
          <p class="char-detail-status" data-sp-test="map-character-detail-status">
            {{ selectedCharacter.status || '暂无状态更新' }}
          </p>
          <div v-if="selectedCharacter.emotion || selectedCharacter.event" class="char-detail-extra">
            <span v-if="selectedCharacter.emotion" class="char-tag">{{ selectedCharacter.emotion }}</span>
            <span v-if="selectedCharacter.event" class="char-detail-event">事件：{{ selectedCharacter.event }}</span>
          </div>
        </div>
        <footer class="char-detail-actions">
          <button
            type="button"
            class="sheet-action"
            data-sp-test="map-character-locate"
            @click="locateCharacterPlace"
          >去看所在地点</button>
          <button
            type="button"
            class="sheet-action sheet-action--primary"
            data-sp-test="map-character-message"
            @click="messageCharacter"
          >发消息</button>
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

/* AI 刷新按钮与结果提示条 */
.map-head-btn--ai { color: #7a5cc4; border-color: rgba(146, 120, 220, 0.45); }
.map-head-btn--ai:hover { background: #f4f0ff; }
.map-ai-notice {
  flex: none;
  margin: 4px 12px 0;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(122, 92, 196, 0.35);
  color: #584391;
  font-size: 12px;
  line-height: 1.5;
  box-shadow: 0 1px 4px rgba(88, 67, 145, 0.12);
}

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
/* ---------- 格子上的角色头像 marker（旧版 character-marker + pin） ---------- */
.cell-markers {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.cell-marker {
  position: absolute;
  width: 22px;
  height: 22px;
  margin: -11px 0 0 -11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1.5px solid #ffffff;
  border-radius: 50%;
  background: linear-gradient(150deg, #a9c6ff 0%, #7da2f5 100%);
  box-shadow: 0 1px 5px rgba(60, 100, 160, 0.35);
  pointer-events: auto;
  cursor: pointer;
  appearance: none;
  overflow: visible;
}
.cell-marker img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  display: block;
}
.cell-marker-initial { font-size: 10px; font-weight: 700; color: #ffffff; line-height: 1; }
.cell-marker-pin {
  position: absolute;
  bottom: -7px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 8px;
  line-height: 1;
  pointer-events: none;
}
.cell-marker-more {
  position: absolute;
  right: 4px;
  bottom: 4px;
  padding: 0 4px;
  border-radius: 999px;
  background: rgba(77, 126, 196, 0.9);
  color: #ffffff;
  font-size: 8.5px;
  font-weight: 700;
  line-height: 1.5;
  pointer-events: none;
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
.other-chars { align-items: center; }
.other-chars-text {
  padding: 4px 8px;
  border: 1px solid #d9e9fa;
  border-radius: 8px;
  background: #f4f9ff;
  color: #5b789e;
  font-size: 11.5px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}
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
  grid-template-columns: 1fr 1fr 1.15fr 1fr;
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
.sheet-action--goto { border-color: #b9d6f5; color: #4171b0; }
.sheet-action--primary {
  border: none;
  background: linear-gradient(135deg, #6f9ee3 0%, #5b8bd6 100%);
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(74, 118, 186, 0.26);
}
.sheet-action--primary:active { background: linear-gradient(135deg, #6593d6 0%, #527fc9 100%); }
.sheet-action:disabled { opacity: 0.72; cursor: default; }

/* ---------- 地点详情「所在位置」 ---------- */
.detail-loc {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #4b78b6;
}
.detail-loc-pos { font-size: 10.5px; font-weight: 500; color: #8da1bb; }
.detail-loc-me {
  padding: 0 6px;
  border-radius: 999px;
  background: #e7f2ff;
  border: 1px solid #9fc2ee;
  color: #3568ab;
  font-size: 10px;
  font-weight: 700;
}

/* ---------- 人物详情弹层 ---------- */
.map-sheet--char {
  position: relative;
  max-width: 340px;
}
.sheet-close--float {
  position: absolute;
  top: 9px;
  right: 9px;
  z-index: 2;
}
.char-detail-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 16px 40px 10px 16px;
}
.char-avatar--big {
  width: 54px;
  height: 54px;
  border-width: 2px;
  box-shadow: 0 3px 10px rgba(60, 100, 160, 0.28);
}
.char-initial--big { font-size: 20px; }
.char-detail-id { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.char-detail-name {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.35;
  color: #35577f;
  overflow-wrap: anywhere;
}
.char-detail-loc {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 11px;
  line-height: 1.45;
  color: #6f93bf;
  overflow-wrap: anywhere;
}
.char-detail-status {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid #d9e9fa;
  border-radius: 10px;
  background: #ffffff;
  font-size: 12.5px;
  line-height: 1.7;
  color: #4d6482;
  overflow-wrap: anywhere;
}
.char-detail-extra {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 7px;
}
.char-detail-event { font-size: 11px; line-height: 1.5; color: #8a7a5a; overflow-wrap: anywhere; }
.char-detail-actions {
  flex: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 9px 12px 11px;
  border-top: 1px solid rgba(143, 184, 237, 0.22);
  background: rgba(255, 255, 255, 0.82);
}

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
