<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { openConversation, phoneStore } from '../../app/store';
import {
  MAX_UNDO_RECORDS,
  MIN_SCAN_FLOORS,
  UNDO_WINDOW_MS,
  deleteStoredMessage,
  deleteStoredMessages,
  getPendingUndo,
  getSentUserMessagesForCharacter,
  listMessageConflicts,
  removeSentUserMessage,
  resolveMessageConflict,
  scanAssistantMessagesForPhone,
  undoLastDeletedMessages,
  type ConflictGroup,
} from '../messages';
import { buildMessageManagerViewModel, collectRecentAssistantTexts, type MessageManagerRow } from './view-model';
import { parseLegacyPhoneModuleBlocks, parsePhoneAppBlocks } from '../../core/app-content';
import {
  buildAppCards,
  countCardsByType,
  isCardOpen,
  readCardPrefs,
  writeCardPref,
  type AppCard,
} from './card-view';
import { getContext } from '../../platform/tavern';

const searchQuery = ref('');
const kindFilter = ref<'all' | 'private' | 'group'>('all');
const unreadOnly = ref(false);
/** 当前最多显示多少条（初始 50；「加载更多」每次 +50）。 */
const visibleLimit = ref(50);
/** 勾选待批量删除的消息编号集合。 */
const selectedIds = ref<Set<string>>(new Set());
/** 批量删除两步确认：第一次点「批量删除」只进入待确认态。 */
const pendingBatchDelete = ref(false);
const batchNotice = ref<string | null>(null);
/** 本机用户消息删除成功提示（明确「只移除本机副本」；本机删除不进撤销快照）。 */
const localNotice = ref<string | null>(null);
/** 「撤销删除」提示：成功/失败文案，以及撤销本身的两步确认状态。 */
const undoNotice = ref<string | null>(null);
const pendingUndo = ref(false);

/**
 * 可撤销的最近一次删除（没有则 null）。`phoneStore.state` 变化会重算，
 * 所以删完立刻出现、撤销后立刻消失。
 */
const undoAvailable = computed(() => {
  return getPendingUndo();
});
const undoWindowMinutes = Math.round(UNDO_WINDOW_MS / 60000);

const kindOptions: Array<{ value: 'all' | 'private' | 'group'; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'private', label: '私聊' },
  { value: 'group', label: '群聊' },
];

/** 当前角色本机保存的用户预发送消息（localStorage；avatar 为空时取全部，与 worldbook-sync 用法一致）。 */
const localMessages = computed(() => getSentUserMessagesForCharacter(phoneStore.character?.avatar ?? ''));

// 读取 state.modules.messages.records + 当前角色本机用户消息；删除本机消息走 removeSentUserMessage。
const model = computed(() =>
  buildMessageManagerViewModel(
    phoneStore.state?.modules?.messages,
    visibleLimit.value,
    {
      query: searchQuery.value,
      kind: kindFilter.value,
      unreadOnly: unreadOnly.value,
    },
    localMessages.value,
  ),
);

const selectableRows = computed(() => model.value.rows.filter(row => row.id !== ''));
const selectedCount = computed(() => selectedIds.value.size);
const selectedLocalCount = computed(
  () => model.value.rows.filter(row => row.local && selectedIds.value.has(row.id)).length,
);
const allVisibleSelected = computed(
  () => selectableRows.value.length > 0 && selectableRows.value.every(row => selectedIds.value.has(row.id)),
);

// 搜索/筛选/只看未读变化后，之前勾选但已不可见的记录不能继续被「批量删除」误删：直接清空选择。
watch([searchQuery, kindFilter, unreadOnly], () => {
  selectedIds.value = new Set();
  pendingBatchDelete.value = false;
  batchNotice.value = null;
  localNotice.value = null;
  pendingUndo.value = false;
  visibleLimit.value = 50;
});

function resetFilters(): void {
  searchQuery.value = '';
  kindFilter.value = 'all';
  unreadOnly.value = false;
  clearSelection();
}

function clearSelection(): void {
  selectedIds.value = new Set();
  pendingBatchDelete.value = false;
  batchNotice.value = null;
  localNotice.value = null;
  pendingUndo.value = false;
}

function toggleSelect(id: string): void {
  if (!id) return;
  const next = new Set(selectedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selectedIds.value = next;
  pendingBatchDelete.value = false;
  batchNotice.value = null;
  localNotice.value = null;
}

function toggleSelectAllVisible(): void {
  const next = new Set(selectedIds.value);
  if (allVisibleSelected.value) {
    for (const row of selectableRows.value) next.delete(row.id);
  } else {
    for (const row of selectableRows.value) next.add(row.id);
  }
  selectedIds.value = next;
  pendingBatchDelete.value = false;
  batchNotice.value = null;
  localNotice.value = null;
}

function loadMore(): void {
  if (!model.value.hasMore) return;
  visibleLimit.value += 50;
  batchNotice.value = null;
  localNotice.value = null;
  pendingBatchDelete.value = false;
}

function chipStyle(active: boolean): Record<string, string> {
  return {
    padding: '3px 11px',
    borderRadius: '999px',
    border: active ? '1px solid #6366f1' : '1px solid #e2e8f0',
    background: active ? '#6366f1' : '#ffffff',
    color: active ? '#ffffff' : '#64748b',
    fontSize: '11px',
    fontWeight: '600',
    lineHeight: '1.6',
    cursor: 'pointer',
    fontFamily: 'inherit',
  };
}

const pendingDeleteId = ref<string | null>(null);
const deleteError = ref<string | null>(null);

/** V0.2 二十位编号消息：删除 = 直接删楼层正文（先正文成功再同步总账）。 */
function isV02MessageId(id: string): boolean {
  return /^[0-9A-F]{20}$/.test(id);
}

/** 两步确认：第一次点「删除」变成「确认删除」，再点一次才真正删除。 */
async function askOrDelete(row: MessageManagerRow): Promise<void> {
  if (!row.id) return;
  deleteError.value = null;
  localNotice.value = null;
  if (pendingDeleteId.value !== row.id) {
    pendingDeleteId.value = row.id;
    return;
  }
  if (row.local) {
    // 本机用户消息：只调 removeSentUserMessage 移除本机副本（同步写 localStorage），
    // 不改 records / 楼层正文 / 角色卡，也不写撤销快照（本机删除不可撤销）。
    const removed = removeSentUserMessage(row.id);
    pendingDeleteId.value = null;
    pendingUndo.value = false;
    undoNotice.value = null;
    pendingBatchDelete.value = false;
    batchNotice.value = null;
    if (selectedIds.value.has(row.id)) {
      const next = new Set(selectedIds.value);
      next.delete(row.id);
      selectedIds.value = next;
    }
    if (!removed) {
      deleteError.value = '这条本机用户消息已不存在（可能已在别处移除）。';
      return;
    }
    localNotice.value =
      `已移除本机用户消息 ${row.id}：只移除本机副本，不改聊天正文、消息总账和角色卡；` +
      '本机删除不进撤销快照，不能恢复。';
    return;
  }
  let result: { ok: boolean; error?: string };
  if (isV02MessageId(row.id)) {
    // V0.2：正文直删（先改楼层正文，成功后才移出总账；即时保存）。
    const { deleteMessageV02Full } = await import('../messages/v02');
    result = await deleteMessageV02Full(row.id);
  } else {
    result = deleteStoredMessage(row.id);
  }
  pendingDeleteId.value = null;
  pendingUndo.value = false;
  undoNotice.value = null;
  if (!result.ok) {
    deleteError.value = result.error ?? '删除失败，请稍后重试。';
    return;
  }
  if (selectedIds.value.has(row.id)) {
    const next = new Set(selectedIds.value);
    next.delete(row.id);
    selectedIds.value = next;
  }
  pendingBatchDelete.value = false;
  batchNotice.value = null;
}

function cancelDelete(): void {
  pendingDeleteId.value = null;
}

/** 撤销最近一次删除：第一次点击进入待确认态，再点一次才真的恢复（与删除一致的两步确认）。 */
function askUndo(): void {
  if (!undoAvailable.value) return;
  undoNotice.value = null;
  localNotice.value = null;
  if (!pendingUndo.value) {
    pendingUndo.value = true;
    return;
  }
  pendingUndo.value = false;
  const result = undoLastDeletedMessages();
  if (result.ok) {
    deleteError.value = null;
    batchNotice.value = null;
    const skipped = result.skipped > 0 ? `；有 ${result.skipped} 条已在总账里，跳过` : '';
    undoNotice.value = `已恢复 ${result.restored} 条消息${skipped}。`;
    return;
  }
  deleteError.value = result.error ?? '撤销失败，请稍后重试。';
}

function cancelUndo(): void {
  pendingUndo.value = false;
}

/**
 * 批量删除：第一次点击进入确认态（不删）；再点一次才真正删除已勾选记录。
 * 勾选里的本机用户消息与总账记录分开处理：本机消息只走 removeSentUserMessage，
 * 不进 v02 / 旧记录删除，也不写进 records 的撤销快照。
 */
async function askBatchDelete(): Promise<void> {
  if (selectedIds.value.size === 0) return;
  batchNotice.value = null;
  localNotice.value = null;
  deleteError.value = null;
  if (!pendingBatchDelete.value) {
    pendingBatchDelete.value = true;
    return;
  }
  const ids = [...selectedIds.value];
  // 以当前显示行的 local 标记为准：同编号被总账去重时只显示总账行，勾选的也是总账记录。
  const localRowIds = new Set(model.value.rows.filter(row => row.local).map(row => row.id));
  const localIds = ids.filter(id => localRowIds.has(id));
  const recordIds = ids.filter(id => !localRowIds.has(id));
  const v02Ids = recordIds.filter(id => isV02MessageId(id));
  const legacyIds = recordIds.filter(id => !isV02MessageId(id));
  const deleted: string[] = [];
  const failed: Array<{ id: string; error: string }> = [];
  if (v02Ids.length > 0) {
    const { deleteMessagesV02Full } = await import('../messages/v02');
    const v02 = await deleteMessagesV02Full(v02Ids);
    deleted.push(...v02.deleted);
    failed.push(...v02.failed);
  }
  if (legacyIds.length > 0) {
    const legacy = deleteStoredMessages(legacyIds);
    deleted.push(...legacy.deleted);
    failed.push(...legacy.failed);
  }
  const removedLocal: string[] = [];
  for (const id of localIds) {
    if (removeSentUserMessage(id)) removedLocal.push(id);
    else failed.push({ id, error: '这条本机用户消息已不存在（可能已在别处移除）。' });
  }
  pendingBatchDelete.value = false;
  pendingUndo.value = false;
  undoNotice.value = null;
  if (deleted.length > 0 || removedLocal.length > 0) {
    const failedIds = new Set(failed.map(item => item.id));
    selectedIds.value = new Set([...selectedIds.value].filter(id => failedIds.has(id)));
    deleteError.value = null;
    if (removedLocal.length > 0) {
      localNotice.value =
        `已移除本机用户消息 ${removedLocal.length} 条：只移除本机副本，不改聊天正文、消息总账和角色卡；` +
        '本机删除不进撤销快照，不能恢复。';
    }
    if (failed.length > 0) {
      const removedParts: string[] = [];
      if (deleted.length > 0) removedParts.push(`已删除 ${deleted.length} 条总账记录`);
      if (removedLocal.length > 0) removedParts.push(`已移除 ${removedLocal.length} 条本机用户消息`);
      batchNotice.value =
        `${removedParts.join('，')}；有 ${failed.length} 条未能删除（可能已不存在）。`;
    } else {
      batchNotice.value = null;
    }
    return;
  }
  batchNotice.value = failed[0]?.error ?? '批量删除失败，请稍后重试。';
}

function cancelBatchDelete(): void {
  pendingBatchDelete.value = false;
  batchNotice.value = null;
}

/** 跳到对应聊天（由 messages 模块读取 store.activeConversation 后打开该会话）。 */
function openChat(row: MessageManagerRow): void {
  if (!row.conversation || row.conversation === '未命名会话') return;
  openConversation(row.conversation);
}

// ---------------------------------------------------------------------------
// 统一旧消息扫描（旧版「统一旧消息」+ 范围弹窗：最近 N 层 / 不限范围，最小 10 层）
// ---------------------------------------------------------------------------

const scanOpen = ref(false);
const scanMode = ref<'recent' | 'all'>('recent');
const scanCount = ref(50);
const scanNotice = ref<string | null>(null);
const scanError = ref<string | null>(null);
/** 最近一次扫描结果（给用户看「扫描了哪些楼层、新增多少条、跳过多少用户楼层」）。 */
const lastScan = ref<{
  start: number;
  end: number;
  floorCount: number;
  added: number;
  updated: number;
  skippedUser: number;
  unlimited: boolean;
} | null>(null);

function openScanPanel(): void {
  scanOpen.value = true;
  scanError.value = null;
  scanNotice.value = null;
}

function closeScanPanel(): void {
  scanOpen.value = false;
}

function runScan(): void {
  scanError.value = null;
  scanNotice.value = null;
  const count = Math.max(MIN_SCAN_FLOORS, Math.floor(Number(scanCount.value) || 0));
  scanCount.value = count;
  const result = scanAssistantMessagesForPhone({ mode: scanMode.value, count });
  if (result.empty) {
    scanError.value = '当前聊天还没有楼层，先聊几句再回来扫描。';
    return;
  }
  lastScan.value = {
    start: result.start,
    end: result.end,
    floorCount: result.floorCount,
    added: result.added,
    updated: result.updated,
    skippedUser: result.skippedUser,
    unlimited: result.unlimited,
  };
  scanNotice.value =
    `已检测 ${result.start}–${result.end} 层（共 ${result.floorCount} 层）：新增 ${result.added} 条，更新 ${result.updated} 条` +
    (result.skippedUser > 0 ? `；已跳过 ${result.skippedUser} 层用户消息（不读取、不保存）` : '') +
    '。';
  scanOpen.value = false;
  clearSelection();
}

// ---------------------------------------------------------------------------
// 冲突检测与排序（旧版「冲突详情 → 按顺序排序 +1 秒」；新版按编号唯一键重排）
// ---------------------------------------------------------------------------

/** 总账里的冲突组；`phoneStore.state` 变化会重算，所以删/改后自动更新。 */
const conflicts = computed<ConflictGroup[]>(() => {
  // 依赖 model.total 让状态变化时重算（records 变化 → total 变化）。
  void model.value.total;
  return listMessageConflicts();
});
const conflictMessageCount = computed(() => conflicts.value.reduce((sum, group) => sum + group.ids.length, 0));

const conflictOpenKey = ref<string | null>(null);
/** 用户在冲突弹窗里调整后的顺序（按组 key 保存）。 */
const conflictOrder = ref<Record<string, string[]>>({});
const conflictNotice = ref<string | null>(null);
const conflictError = ref<string | null>(null);

const activeConflict = computed<ConflictGroup | null>(
  () => conflicts.value.find(group => group.key === conflictOpenKey.value) ?? null,
);

function conflictOrderOf(group: ConflictGroup): string[] {
  const saved = conflictOrder.value[group.key];
  if (saved === undefined) return group.ids.slice();
  // 组内容变化后，保存的顺序可能缺项/多项：以当前组为准过滤，再补上缺的。
  const kept = saved.filter(id => group.ids.includes(id));
  return [...kept, ...group.ids.filter(id => !kept.includes(id))];
}

function openConflict(group: ConflictGroup): void {
  conflictOpenKey.value = group.key;
  conflictError.value = null;
  conflictNotice.value = null;
}

function closeConflict(): void {
  conflictOpenKey.value = null;
}

/** 把某条消息在组内上移 / 下移一位。 */
function moveConflictMessage(id: string, delta: -1 | 1): void {
  const group = activeConflict.value;
  if (!group) return;
  const order = conflictOrderOf(group).slice();
  const from = order.indexOf(id);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= order.length) return;
  const [moved] = order.splice(from, 1);
  order.splice(to, 0, moved!);
  conflictOrder.value = { ...conflictOrder.value, [group.key]: order };
  conflictError.value = null;
}

function applyConflictResolution(): void {
  const group = activeConflict.value;
  if (!group) return;
  conflictError.value = null;
  conflictNotice.value = null;
  const result = resolveMessageConflict(group.key, conflictOrderOf(group));
  if (!result.ok) {
    conflictError.value = result.error ?? '排序失败。';
    return;
  }
  conflictOpenKey.value = null;
  delete conflictOrder.value[group.key];
  conflictNotice.value = `已按顺序重排 ${result.changed} 条消息，冲突已解决。`;
  clearSelection();
}

/** 冲突弹窗里的一行：编号 + 发言 + 时间。 */
function conflictRowLabel(id: string): string {
  const row = model.value.rows.find(item => item.id === id);
  return row ? `${row.sender || row.conversation} · ${row.summary}` : id;
}

// ---------------------------------------------------------------------------
// 正文卡片（旧版在酒馆正文里把 <phone_module> 渲染成可折叠卡；新版在手机里看）
// ---------------------------------------------------------------------------

/** 顶部分段：消息总账 / 正文卡片。 */
const activeView = ref<'messages' | 'cards'>('messages');

/** 卡片折叠偏好的本机副本（读一次 localStorage，切换时写回）。 */
const cardPrefs = ref<Record<string, boolean>>({});
/** 「重新读取」用的自增计数（触发 appCards 重算）。 */
const reloadTick = ref(0);

function prefsStorage(): Storage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/** 当前聊天里的手机内容块 → 卡片。 */
const appCards = computed<AppCard[]>(() => {
  // 依赖 model.total / reloadTick：切换聊天、新增消息或点「重新读取」时重算。
  void model.value.total;
  void reloadTick.value;
  let chat: unknown = [];
  try {
    chat = (getContext() as unknown as { chat?: unknown }).chat ?? [];
  } catch {
    chat = [];
  }
  const rows = collectRecentAssistantTexts(chat, 30);
  const blocks = rows.flatMap(row => [...parsePhoneAppBlocks(row.text), ...parseLegacyPhoneModuleBlocks(row.text)]);
  return buildAppCards(blocks);
});

const cardTypeSummary = computed(() => {
  const counts = countCardsByType(appCards.value);
  return counts.map(item => `${item.title} ${item.count}`).join(' · ');
});

/**
 * 卡片展开/收起：直接用 `<details>` 自己的 `open` 状态写偏好，
 * 不要「取反当前偏好」——`open` 是绑定属性，取反会和 DOM 实际状态错位。
 *
 * 注意：浏览器在首次渲染时也会触发一次 `toggle`，所以这里要区分「用户操作」
 * 与「初始同步」——只在 DOM 的 open 与已存偏好不一致（即真的被人点了）时才写。
 */
function onCardToggle(type: string, event: Event): void {
  const target = event.target as HTMLDetailsElement | null;
  if (target === null) return;
  const open = target.open === true;
  if (isCardOpen(cardPrefs.value, type) === open) return;
  cardPrefs.value = writeCardPref(prefsStorage(), type, open);
}

/**
 * 把已存偏好应用到所有已渲染的卡片上。
 * `:open` 绑定在 v-for 里首次挂载时可能被浏览器的默认值覆盖，
 * 所以在挂载后 / 重算后显式同步一次（幂等，不会触发 toggle 写偏好）。
 */
const cardsRootRef = ref<HTMLElement | null>(null);

function syncCardOpenState(): void {
  const root = cardsRootRef.value;
  if (root === null) return;
  for (const el of root.querySelectorAll<HTMLDetailsElement>('[data-sp-test="mm-card"]')) {
    const type = el.getAttribute('data-card-type') ?? '';
    const shouldOpen = isCardOpen(cardPrefs.value, type);
    if (el.open !== shouldOpen) el.open = shouldOpen;
  }
}

onMounted(() => {
  cardPrefs.value = readCardPrefs(prefsStorage());
  void nextTick(syncCardOpenState);
});

watch(appCards, () => {
  void nextTick(syncCardOpenState);
});

function reloadCards(): void {
  cardPrefs.value = readCardPrefs(prefsStorage());
  // 触发一次重算（聊天内容可能刚被 AI 更新）。
  reloadTick.value += 1;
}

const openChatStyle: Record<string, string> = {
  flex: '0 0 auto',
  padding: '3px 9px',
  borderRadius: '9px',
  border: '1px solid #c7d5ff',
  background: '#f3f7ff',
  color: '#4f6ef0',
  fontSize: '10.5px',
  fontWeight: '600',
  lineHeight: '1.5',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontFamily: 'inherit',
};

function deleteButtonStyle(row: MessageManagerRow): Record<string, string> {
  const confirming = pendingDeleteId.value === row.id;
  return {
    flex: '0 0 auto',
    marginLeft: '2px',
    padding: '3px 9px',
    borderRadius: '9px',
    border: confirming ? '1px solid #ef4444' : '1px solid #e2e8f0',
    background: confirming ? '#ef4444' : '#ffffff',
    color: confirming ? '#ffffff' : '#64748b',
    fontSize: '10.5px',
    fontWeight: '600',
    lineHeight: '1.5',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  };
}

function batchDeleteButtonStyle(confirming: boolean): Record<string, string> {
  return {
    flex: '0 0 auto',
    padding: '4px 12px',
    borderRadius: '999px',
    border: confirming ? '1px solid #ef4444' : '1px solid #6366f1',
    background: confirming ? '#ef4444' : '#6366f1',
    color: '#ffffff',
    fontSize: '11px',
    fontWeight: '700',
    lineHeight: '1.6',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
  };
}

function undoButtonStyle(confirming: boolean): Record<string, string> {
  return {
    flex: '0 0 auto',
    padding: '4px 12px',
    borderRadius: '999px',
    border: confirming ? '1px solid #d97706' : '1px solid #fbbf24',
    background: confirming ? '#d97706' : '#ffffff',
    color: confirming ? '#ffffff' : '#b45309',
    fontSize: '11px',
    fontWeight: '700',
    lineHeight: '1.6',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
  };
}

const ghostButtonStyle: Record<string, string> = {
  flex: '0 0 auto',
  padding: '4px 10px',
  borderRadius: '999px',
  border: '1px solid #e2e8f0',
  background: '#ffffff',
  color: '#64748b',
  fontSize: '11px',
  fontWeight: '600',
  lineHeight: '1.6',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontFamily: 'inherit',
};

const loadMoreStyle: Record<string, string> = {
  alignSelf: 'center',
  padding: '7px 18px',
  borderRadius: '999px',
  border: '1px solid #c7d2fe',
  background: '#eef2ff',
  color: '#4f46e5',
  fontSize: '12px',
  fontWeight: '700',
  lineHeight: '1.6',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const rangeLabel = computed(() => {
  const current = model.value;
  if (current.combinedTotal === 0) return '';
  if (current.filtered) {
    return `筛选后匹配 ${current.matched} 条，显示 ${current.rows.length} 条（总账 ${current.total} 条 · 本机用户消息 ${current.localTotal} 条）`;
  }
  if (current.rows.length === current.combinedTotal) return '按时间倒序显示全部记录（总账 + 本机用户消息）';
  if (current.hasMore) {
    return `按时间倒序显示最近 ${current.rows.length} 条（总账 ${current.total} 条 · 本机用户消息 ${current.localTotal} 条）`;
  }
  return `按时间倒序显示 ${current.rows.length} 条可读记录（总账 ${current.total} 条 · 本机用户消息 ${current.localTotal} 条）`;
});

function kindStyle(label: string): string {
  if (label === '群聊') return 'background:#ecfdf5;color:#047857;';
  if (label === '私聊') return 'background:#eef2ff;color:#4f46e5;';
  return 'background:#f1f5f9;color:#64748b;';
}
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <!-- 撤销删除：最近一次删除（含批量）可以恢复，避免误删后不可挽回。 -->
      <div
        v-if="undoAvailable"
        data-sp-test="mm-undo-bar"
        :style="{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          padding: '10px 12px',
          border: '1px solid #fde68a',
          borderRadius: '14px',
          background: '#fffbeb',
          boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
          /* 删除后列表通常已经滚到下面，撤销条固定在顶部才看得见。 */
          position: 'sticky',
          top: '-14px',
          zIndex: '4',
        }"
      >
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span data-sp-test="mm-undo-count" style="font-size:12px;font-weight:600;line-height:1.6;color:#92400e;">
            最近删除了 {{ undoAvailable.count }} 条消息
          </span>
          <button
            type="button"
            data-sp-test="mm-undo-delete"
            :aria-label="pendingUndo ? ('确认恢复 ' + undoAvailable.count + ' 条消息') : '撤销最近一次删除'"
            :title="pendingUndo ? '再点一次确认恢复' : '把最近一次删除的消息放回手机总账'"
            :style="undoButtonStyle(pendingUndo)"
            @click="askUndo"
          >{{ pendingUndo ? ('确认恢复 ' + undoAvailable.count + ' 条') : '撤销删除' }}</button>
          <button
            v-if="pendingUndo"
            type="button"
            data-sp-test="mm-undo-cancel"
            :style="ghostButtonStyle"
            @click="cancelUndo"
          >取消</button>
        </div>
        <div style="font-size:10.5px;line-height:1.55;color:#a16207;">
          只保留最近一次删除（最多 {{ MAX_UNDO_RECORDS }} 条、{{ undoWindowMinutes }} 分钟内有效）；撤销只覆盖旧 18 位历史记录的删除（V0.2 二十位消息直接删楼层正文，正文即真相，不提供撤销）。本机用户消息只移除本机副本，不进撤销快照，不能恢复。
        </div>
      </div>

      <!-- 撤销结果：撤销成功后上面的撤销条会消失，所以提示放在外面单独显示。 -->
      <div
        v-if="undoNotice"
        data-sp-test="mm-undo-notice"
        role="status"
        style="position:sticky;top:-14px;z-index:3;padding:8px 11px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:11px;line-height:1.55;color:#047857;box-shadow:0 1px 2px rgba(15,23,42,0.06);"
      >✅ {{ undoNotice }}</div>

      <!-- 本机用户消息删除结果：明确「只移除本机副本」，不进撤销快照。 -->
      <div
        v-if="localNotice"
        data-sp-test="mm-local-notice"
        role="status"
        style="position:sticky;top:-14px;z-index:5;padding:8px 11px;border-radius:12px;background:#fff7ed;border:1px solid #fdba74;font-size:11px;line-height:1.55;color:#9a3412;box-shadow:0 1px 2px rgba(15,23,42,0.06);"
      >🧹 {{ localNotice }}</div>

      <template v-if="model.readable && model.combinedTotal > 0">
        <!-- 分段：消息总账 / 正文卡片（旧版在正文里折叠看，新版在手机里看同一批块） -->
        <div data-sp-test="mm-view-switch" role="tablist" aria-label="消息管理视图" style="display:flex;gap:6px;padding:4px;border-radius:12px;background:#eef2f7;">
          <button
            type="button"
            role="tab"
            data-sp-test="mm-view-messages"
            :aria-selected="activeView === 'messages'"
            :style="{
              flex: '1 1 0', padding: '6px 10px', borderRadius: '9px', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              fontSize: '11.5px', fontWeight: '700', lineHeight: '1.6',
              background: activeView === 'messages' ? '#ffffff' : 'transparent',
              color: activeView === 'messages' ? '#2563eb' : '#64748b',
              boxShadow: activeView === 'messages' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
            }"
            @click="activeView = 'messages'"
          >消息总账</button>
          <button
            type="button"
            role="tab"
            data-sp-test="mm-view-cards"
            :aria-selected="activeView === 'cards'"
            :style="{
              flex: '1 1 0', padding: '6px 10px', borderRadius: '9px', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              fontSize: '11.5px', fontWeight: '700', lineHeight: '1.6',
              background: activeView === 'cards' ? '#ffffff' : 'transparent',
              color: activeView === 'cards' ? '#2563eb' : '#64748b',
              boxShadow: activeView === 'cards' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
            }"
            @click="activeView = 'cards'"
          >正文卡片{{ appCards.length > 0 ? '（' + appCards.length + '）' : '' }}</button>
        </div>

        <!-- 正文卡片视图 -->
        <section
          v-if="activeView === 'cards'"
          ref="cardsRootRef"
          data-sp-test="mm-cards"
          style="display:flex;flex-direction:column;gap:8px;"
        >
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;">
            <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">正文卡片</span>
            <span v-if="cardTypeSummary" data-sp-test="mm-cards-summary" style="font-size:10.5px;line-height:1.6;color:#64748b;">{{ cardTypeSummary }}</span>
            <button
              type="button"
              data-sp-test="mm-cards-reload"
              title="重新读取当前聊天的手机内容块"
              style="margin-left:auto;flex:0 0 auto;padding:3px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;color:#64748b;font-size:10.5px;cursor:pointer;font-family:inherit;"
              @click="reloadCards"
            >重新读取</button>
          </div>

          <p
            v-if="appCards.length === 0"
            data-sp-test="mm-cards-empty"
            style="margin:0;padding:24px 16px;border:1px dashed #cbd5e1;border-radius:14px;background:#fff;text-align:center;font-size:12px;line-height:1.7;color:#64748b;"
          >
            当前聊天里还没有手机内容块。<br />
            AI 回复里写 <code>&lt;phone_module type="forum"&gt;…&lt;/phone_module&gt;</code> 这类块后，就会在这里出现折叠卡片。
          </p>

          <template v-else>
            <details
              v-for="card in appCards"
              :key="card.key"
              data-sp-test="mm-card"
              :data-card-type="card.type"
              :open="isCardOpen(cardPrefs, card.type)"
              style="border:1px solid #dbe7fb;border-radius:13px;background:#f8fbff;overflow:hidden;"
              @toggle="onCardToggle(card.type, $event)"
            >
              <summary
                data-sp-test="mm-card-summary"
                style="display:flex;align-items:center;gap:7px;padding:9px 12px;cursor:pointer;list-style:none;background:#eaf2fd;color:#2c5b96;font-size:12px;font-weight:700;line-height:1.5;"
              >
                <span>{{ card.title }}</span>
                <span v-if="card.subtitle" style="font-size:10.5px;font-weight:400;color:#6b86a8;">{{ card.subtitle }}</span>
                <span v-if="card.countLabel" style="margin-left:auto;font-size:10.5px;font-weight:600;color:#3f7bbf;">{{ card.countLabel }}</span>
              </summary>
              <div style="display:flex;flex-direction:column;gap:5px;padding:9px 12px 11px;">
                <p v-if="card.error" data-sp-test="mm-card-error" role="alert" style="margin:0;padding:4px 8px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;font-size:10.5px;line-height:1.5;color:#b91c1c;">
                  这块内容解析失败：{{ card.error }}
                </p>
                <p v-if="card.summary" data-sp-test="mm-card-text" style="margin:0;font-size:11.5px;line-height:1.65;color:#3d5372;overflow-wrap:anywhere;">{{ card.summary }}</p>
                <div v-for="field in card.fields" :key="field.label" style="display:flex;gap:6px;font-size:10.5px;line-height:1.55;color:#5b6f8c;">
                  <span style="flex:0 0 auto;color:#94a3b8;">{{ field.label }}</span>
                  <span style="min-width:0;overflow-wrap:anywhere;">{{ field.value }}</span>
                </div>
              </div>
            </details>
          </template>
        </section>

        <template v-if="activeView === 'messages'">
        <!-- 统一旧消息：从聊天里扫描手机消息（旧版「统一旧消息」+ 范围弹窗） -->
        <section
          data-sp-test="mm-scan-panel"
          style="display:flex;flex-direction:column;gap:7px;padding:11px 13px;border:1px solid #dbeafe;border-radius:14px;background:#f8fbff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#2563eb;">统一旧消息</span>
            <button
              type="button"
              data-sp-test="mm-scan-open"
              title="从当前聊天里扫描手机消息并补进总账"
              style="flex:0 0 auto;padding:4px 12px;border-radius:999px;border:1px solid #2563eb;background:#2563eb;color:#fff;font-size:11px;font-weight:700;line-height:1.6;cursor:pointer;font-family:inherit;"
              @click="openScanPanel"
            >扫描聊天</button>
            <button
              v-if="conflicts.length > 0"
              type="button"
              data-sp-test="mm-conflict-badge"
              :aria-label="'查看 ' + conflicts.length + ' 组冲突'"
              :title="'有 ' + conflicts.length + ' 组同秒冲突，点开处理'"
              style="flex:0 0 auto;padding:4px 11px;border-radius:999px;border:1px solid #f59e0b;background:#fffbeb;color:#b45309;font-size:11px;font-weight:700;line-height:1.6;cursor:pointer;font-family:inherit;"
              @click="openConflict(conflicts[0]!)"
            >⚠️ {{ conflicts.length }} 组冲突（{{ conflictMessageCount }} 条）</button>
            <span v-else data-sp-test="mm-conflict-none" style="flex:0 0 auto;font-size:11px;line-height:1.6;color:#94a3b8;">没有同秒冲突</span>
          </div>
          <div v-if="scanNotice" data-sp-test="mm-scan-notice" role="status" style="padding:5px 9px;border-radius:9px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:10.5px;line-height:1.55;color:#047857;">✅ {{ scanNotice }}</div>
          <div v-if="lastScan" data-sp-test="mm-scan-last" style="font-size:10.5px;line-height:1.55;color:#94a3b8;">
            上次扫描：{{ lastScan.start }}–{{ lastScan.end }} 层（共 {{ lastScan.floorCount }} 层）{{ lastScan.unlimited ? ' · 不限范围' : '' }}
          </div>
          <div style="font-size:10.5px;line-height:1.55;color:#94a3b8;">
            扫描只读取 AI 楼层里的手机消息；用户楼层不读取、不保存。同会话同楼层同秒的消息会共用编号，出现冲突时点上面的按钮按顺序重排。
          </div>
        </section>

        <!-- 冲突详情：按顺序排序（第一条不动，其余逐秒顺延） -->
        <section
          v-if="activeConflict"
          data-sp-test="mm-conflict-panel"
          role="dialog"
          style="display:flex;flex-direction:column;gap:7px;padding:11px 13px;border:1px solid #fcd34d;border-radius:14px;background:#fffbeb;box-shadow:0 1px 2px rgba(15,23,42,0.06);"
        >
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;font-weight:700;color:#92400e;">冲突详情</span>
            <span style="font-size:10.5px;line-height:1.6;color:#a16207;">{{ activeConflict.conversationName }} · 第 {{ activeConflict.floor }} 层 · {{ activeConflict.time }} · 共 {{ activeConflict.count }} 条</span>
            <button
              type="button"
              data-sp-test="mm-conflict-close"
              style="margin-left:auto;flex:0 0 auto;padding:3px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;color:#64748b;font-size:10.5px;cursor:pointer;font-family:inherit;"
              @click="closeConflict"
            >关闭</button>
          </div>
          <ol data-sp-test="mm-conflict-list" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;">
            <li
              v-for="(id, index) in conflictOrderOf(activeConflict)"
              :key="id"
              data-sp-test="mm-conflict-item"
              :data-message-id="id"
              style="font-size:11.5px;line-height:1.6;color:#475569;overflow-wrap:anywhere;"
            >
              <span style="margin-right:5px;color:#a16207;">{{ index === 0 ? '保持' : '+' + index + ' 秒' }}</span>
              <span>{{ conflictRowLabel(id) }}</span>
              <button
                type="button"
                data-sp-test="mm-conflict-up"
                :disabled="index === 0"
                :aria-label="'把这条上移'"
                style="margin-left:5px;padding:1px 6px;border:1px solid #e2e8f0;border-radius:6px;background:#fff;color:#64748b;font-size:10px;cursor:pointer;font-family:inherit;"
                @click="moveConflictMessage(id, -1)"
              >↑</button>
              <button
                type="button"
                data-sp-test="mm-conflict-down"
                :disabled="index === conflictOrderOf(activeConflict).length - 1"
                :aria-label="'把这条下移'"
                style="margin-left:3px;padding:1px 6px;border:1px solid #e2e8f0;border-radius:6px;background:#fff;color:#64748b;font-size:10px;cursor:pointer;font-family:inherit;"
                @click="moveConflictMessage(id, 1)"
              >↓</button>
            </li>
          </ol>
          <div v-if="conflictError" data-sp-test="mm-conflict-error" role="alert" style="padding:5px 9px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;font-size:10.5px;line-height:1.55;color:#b91c1c;">⚠️ {{ conflictError }}</div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button
              type="button"
              data-sp-test="mm-conflict-resolve"
              title="按上面的顺序重排：第一条不动，其余逐秒顺延"
              style="flex:0 0 auto;padding:5px 13px;border-radius:999px;border:1px solid #d97706;background:#d97706;color:#fff;font-size:11px;font-weight:700;line-height:1.6;cursor:pointer;font-family:inherit;"
              @click="applyConflictResolution"
            >按顺序排序</button>
            <span style="font-size:10.5px;line-height:1.55;color:#a16207;">排序只改手机总账里的编号与时间，不动酒馆聊天正文。</span>
          </div>
        </section>

        <div
          v-if="conflictNotice"
          data-sp-test="mm-conflict-notice"
          role="status"
          style="padding:7px 11px;border-radius:11px;background:#ecfdf5;border:1px solid #a7f3d0;font-size:11px;line-height:1.55;color:#047857;"
        >✅ {{ conflictNotice }}</div>
        <section
          style="display:flex;flex-direction:column;gap:4px;padding:13px 15px;border:1px solid #e0e7ff;border-radius:16px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 72%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">消息总账</span>
            <span
              style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.82);border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;"
            >可删除</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:6px;">
            <span data-sp-test="mm-total" style="font-size:30px;font-weight:700;line-height:1.15;color:#0f172a;">{{ model.total }}</span>
            <span style="font-size:12px;font-weight:600;color:#64748b;">条记录</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span data-sp-test="mm-total-count" style="padding:2px 8px;border-radius:999px;background:#eef2ff;border:1px solid #c7d2fe;color:#4338ca;font-size:10.5px;font-weight:700;line-height:1.6;white-space:nowrap;">总账 {{ model.total }} 条</span>
            <span data-sp-test="mm-local-count" :data-local-count="model.localTotal" style="padding:2px 8px;border-radius:999px;background:#fff7ed;border:1px solid #fdba74;color:#b45309;font-size:10.5px;font-weight:700;line-height:1.6;white-space:nowrap;">本机用户消息 {{ model.localTotal }} 条（不计入总账）</span>
          </div>
          <div style="font-size:12px;line-height:1.55;color:#64748b;">{{ rangeLabel }}</div>
          <div v-if="model.total === 0 && model.localTotal > 0" data-sp-test="mm-ledger-empty" style="margin-top:2px;padding:5px 8px;border-radius:9px;background:#fffbeb;border:1px dashed #fdba74;font-size:10.5px;line-height:1.55;color:#b45309;">
            消息总账暂无已入库记录；下面显示的是当前角色本机保存的用户消息（不计入总账，也不写角色卡）。
          </div>
          <div style="margin-top:4px;font-size:11px;line-height:1.6;color:#94a3b8;">
            点总账记录右侧「删除」再点「确认删除」：V0.2 二十位记录会先从楼层正文删掉对应编号行、再移出手机总账（旧 18 位历史记录只删总账）；删错了可在上方「撤销删除」恢复最近一次删除（只覆盖旧 18 位历史记录）。带「本机」徽标的是当前角色本机保存的用户消息：删除只移除本机副本，不改正文/总账/角色卡，也不进撤销快照。
          </div>
          <div v-if="deleteError" role="alert" data-sp-test="delete-error" style="margin-top:4px;padding:5px 9px;border-radius:9px;background:#fef2f2;color:#b91c1c;font-size:11px;line-height:1.5;">
            ⚠️ {{ deleteError }}
          </div>
        </section>

        <!-- 本机用户消息：只在本机 localStorage（按角色 avatar 归属），不进总账/角色卡、不算未读。 -->
        <section
          v-if="model.localTotal > 0"
          data-sp-test="mm-local-note"
          :data-local-count="model.localTotal"
          style="display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid #fde68a;border-radius:14px;background:#fffbeb;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
            <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">本机用户消息</span>
            <span style="padding:1px 7px;border-radius:999px;background:#ffedd5;border:1px solid #fdba74;color:#c2410c;font-size:10px;font-weight:700;line-height:1.6;white-space:nowrap;">本机 · 我</span>
            <span style="font-size:10.5px;line-height:1.6;color:#a16207;">当前角色 {{ model.localTotal }} 条 · 不计入总账 / 未读</span>
          </div>
          <div style="font-size:11px;line-height:1.6;color:#92400e;">
            你在手机里发出、已送达的用户消息由小手机自己保存一份本机副本（这台设备的浏览器 localStorage，按当前角色归属）；不写入消息总账和角色卡，也不算未读，所以「只看未读」不包含它们。
          </div>
          <div style="font-size:11px;line-height:1.6;color:#92400e;">
            带「本机」徽标的行可单条删除，也可勾选后批量删除：<strong>只移除本机副本</strong>，不改聊天正文、消息总账和角色卡，也不进「撤销删除」快照。
          </div>
        </section>

        <div data-sp-test="mm-filters" style="display:flex;flex-direction:column;gap:8px;padding:10px 11px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);">
          <input
            v-model="searchQuery"
            type="search"
            data-sp-test="mm-search"
            aria-label="搜索消息"
            placeholder="搜索：内容 / 会话 / 发言人 / 编号"
            style="width:100%;box-sizing:border-box;padding:8px 12px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;color:#0f172a;font-size:12.5px;line-height:1.5;outline:none;font-family:inherit;"
          />
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button
              v-for="option in kindOptions"
              :key="option.value"
              type="button"
              :data-sp-test="'mm-kind-' + option.value"
              :aria-pressed="kindFilter === option.value"
              :style="chipStyle(kindFilter === option.value)"
              @click="kindFilter = option.value"
            >{{ option.label }}</button>
            <label title="只看总账里未读的记录；本机用户消息不算未读，会被排除" style="margin-left:auto;display:inline-flex;align-items:center;gap:4px;font-size:11px;line-height:1.6;color:#64748b;cursor:pointer;">
              <input v-model="unreadOnly" type="checkbox" data-sp-test="mm-unread-only" style="margin:0;accent-color:#6366f1;" />
              只看未读
            </label>
            <button
              v-if="model.filtered"
              type="button"
              data-sp-test="mm-clear"
              style="padding:3px 9px;border:1px solid #e2e8f0;border-radius:999px;background:#fff;color:#64748b;font-size:11px;font-weight:600;line-height:1.6;cursor:pointer;font-family:inherit;"
              @click="resetFilters"
            >清除筛选</button>
          </div>
        </div>

        <div
          data-sp-test="mm-batch-bar"
          style="display:flex;flex-direction:column;gap:6px;padding:9px 11px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;line-height:1.6;color:#475569;cursor:pointer;">
              <input
                type="checkbox"
                data-sp-test="mm-select-all"
                :checked="allVisibleSelected"
                :disabled="selectableRows.length === 0"
                style="margin:0;accent-color:#6366f1;"
                @change="toggleSelectAllVisible"
              />
              全选当前显示
            </label>
            <span data-sp-test="mm-selected-count" style="font-size:11px;font-weight:600;line-height:1.6;color:#475569;">已选 {{ selectedCount }} 条</span>
            <button
              v-if="selectedCount > 0"
              type="button"
              data-sp-test="mm-batch-delete"
              :aria-label="pendingBatchDelete ? ('确认批量删除 ' + selectedCount + ' 条消息') : '批量删除已选消息'"
              :title="pendingBatchDelete ? '再点一次确认删除（总账记录按原逻辑删除；本机用户消息只移除本机副本）' : '批量删除已勾选的消息'"
              :style="batchDeleteButtonStyle(pendingBatchDelete)"
              @click="askBatchDelete"
            >{{ pendingBatchDelete ? ('确认删除 ' + selectedCount + ' 条') : '批量删除' }}</button>
            <button
              v-if="pendingBatchDelete"
              type="button"
              data-sp-test="mm-batch-cancel"
              :style="ghostButtonStyle"
              @click="cancelBatchDelete"
            >取消</button>
            <button
              v-if="selectedCount > 0"
              type="button"
              data-sp-test="mm-clear-selection"
              :style="ghostButtonStyle"
              @click="clearSelection"
            >清空选择</button>
          </div>
          <div style="font-size:10.5px;line-height:1.55;color:#94a3b8;">
            勾选当前显示的多条记录可一次删除：V0.2 二十位消息会从楼层正文删掉对应编号行，再移出手机总账（旧 18 位历史记录只删总账）。带「本机」徽标的用户消息与总账记录分开处理：只移除本机副本，不改聊天正文和总账，也不进撤销快照。
          </div>
          <div
            v-if="pendingBatchDelete"
            data-sp-test="mm-batch-hint"
            role="status"
            style="padding:4px 8px;border-radius:9px;background:#fff7ed;border:1px dashed #fdba74;font-size:10.5px;line-height:1.55;color:#b45309;"
          >再点一次「确认删除 {{ selectedCount }} 条」才会生效；未勾选的消息不受影响。{{ selectedLocalCount > 0 ? ('其中 ' + selectedLocalCount + ' 条本机用户消息只移除本机副本，不改正文/总账，不进撤销快照。') : '' }}</div>
          <div
            v-if="batchNotice"
            data-sp-test="mm-batch-notice"
            role="alert"
            style="padding:4px 8px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;font-size:10.5px;line-height:1.55;color:#b91c1c;"
          >⚠️ {{ batchNotice }}</div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
          <span>最近消息</span>
          <span data-sp-test="mm-count">{{ model.filtered ? ('匹配 ' + model.matched + ' 条（总账 ' + model.matchedRecords + ' · 本机用户消息 ' + model.matchedLocal + '）· 显示 ' + model.rows.length + ' / ' + model.combinedTotal + ' 条（总账 ' + model.total + ' · 本机用户消息 ' + model.localTotal + '）') : ('显示 ' + model.rows.length + ' / ' + model.combinedTotal + ' 条（总账 ' + model.total + ' · 本机用户消息 ' + model.localTotal + '）') }}</span>
        </div>

        <div
          v-if="model.rows.length === 0"
          style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:24px 16px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
          >
            <span style="font-size:26px;line-height:1.2;" aria-hidden="true">{{ model.filtered ? '🔎' : '🗂️' }}</span>
            <div style="font-size:14px;font-weight:600;color:#0f172a;">{{ model.filtered ? '没有符合条件的消息' : '暂无可读记录' }}</div>
            <div style="font-size:12px;line-height:1.6;color:#64748b;">{{ model.filtered ? '换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号（本机用户消息的发言人为「我」）。「只看未读」只筛选总账里的未读记录，不包含本机用户消息。' : '记录格式无法识别时不会显示，也不会被本页修改。' }}</div>
            <button
              v-if="model.filtered"
              type="button"
              data-sp-test="mm-clear-empty"
              style="margin-top:2px;padding:5px 14px;border:none;border-radius:10px;background:#6366f1;color:#fff;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;"
              @click="resetFilters"
            >清除筛选，查看全部</button>
          </div>

        <div v-else style="display:flex;flex-direction:column;gap:8px;">
          <article
            v-for="row in model.rows"
            :key="row.key"
            :data-sp-test="row.local ? 'mm-local-row' : 'message-manager-row'"
            :data-message-id="row.id"
            :data-local="row.local ? '1' : '0'"
            :title="row.fullText"
            :style="{
              display: 'flex', flexDirection: 'column', gap: '6px', padding: '11px 12px',
              border: row.local ? '1px solid #fde68a' : '1px solid #e6eaf3',
              borderRadius: '14px',
              background: row.local ? '#fffdf7' : '#ffffff',
              boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
            }"
          >
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <label v-if="row.id" style="flex:0 0 auto;display:inline-flex;align-items:center;cursor:pointer;">
                <input
                  type="checkbox"
                  data-sp-test="mm-select"
                  :data-message-id="row.id"
                  :checked="selectedIds.has(row.id)"
                  :aria-label="'选择消息 ' + row.id"
                  style="margin:0;accent-color:#6366f1;"
                  @change="toggleSelect(row.id)"
                />
              </label>
              <span
                v-if="row.kindLabel"
                style="flex:0 0 auto;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;line-height:1.5;white-space:nowrap;"
                :style="kindStyle(row.kindLabel)"
              >{{ row.kindLabel }}</span>
              <span
                v-if="row.local"
                data-sp-test="mm-local-badge"
                title="用户本机保存的预发送消息（只在本机 localStorage；不写入消息总账/角色卡）"
                style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#fff7ed;border:1px solid #fdba74;color:#b45309;font-size:10px;font-weight:700;line-height:1.5;white-space:nowrap;"
              >本机</span>
              <span
                v-if="row.unread"
                data-sp-test="mm-unread-tag"
                style="flex:0 0 auto;padding:2px 6px;border-radius:999px;background:#fee2e2;color:#dc2626;font-size:10px;font-weight:700;line-height:1.5;white-space:nowrap;"
              >未读</span>
              <span style="min-width:0;font-size:13px;font-weight:600;line-height:1.45;color:#0f172a;overflow-wrap:anywhere;">{{ row.conversation }}</span>
              <span
                v-if="row.sender && row.sender !== row.conversation"
                :data-sp-test="row.local ? 'mm-local-sender' : undefined"
                :style="{ minWidth: 0, fontSize: '11px', lineHeight: '1.45', color: row.local ? '#b45309' : '#94a3b8', overflowWrap: 'anywhere', fontWeight: row.local ? '700' : '400' }"
              >· {{ row.sender }}</span>
              <span style="margin-left:auto;flex:0 0 auto;font-size:11px;line-height:1.45;color:#94a3b8;white-space:nowrap;">{{ row.timeLabel }}</span>
              <button
                v-if="row.conversation && row.conversation !== '未命名会话'"
                type="button"
                data-sp-test="mm-open-chat"
                :data-conversation-name="row.conversation"
                :aria-label="'进入与' + row.conversation + '的聊天'"
                title="进入这个聊天"
                :style="openChatStyle"
                @click="openChat(row)"
              >去聊天</button>
              <button
                v-if="row.id"
                type="button"
                data-sp-test="delete-message"
                :data-message-id="row.id"
                :data-local="row.local ? '1' : '0'"
                :aria-label="(pendingDeleteId === row.id ? '确认删除消息 ' : '删除消息 ') + row.id"
                :title="row.local
                  ? (pendingDeleteId === row.id ? '再点一次确认删除（只移除本机副本，不改聊天正文、消息总账和角色卡）' : '删除这条本机用户消息（只移除本机副本，不改聊天正文与总账）')
                  : (pendingDeleteId === row.id ? '再点一次确认删除（从楼层正文删掉这一行并移出总账）' : '删除这条消息（删正文编号行 + 总账）')"
                :style="deleteButtonStyle(row)"
                @click="askOrDelete(row)"
              >{{ pendingDeleteId === row.id ? '确认删除' : '删除' }}</button>
            </div>
            <div style="font-size:13px;line-height:1.65;color:#334155;overflow-wrap:anywhere;">{{ row.summary }}</div>
            <div v-if="pendingDeleteId === row.id" data-sp-test="delete-hint" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;border-top:1px dashed #fecaca;font-size:10.5px;line-height:1.5;color:#b45309;">
              <span v-if="row.local">再点一次「确认删除」：只移除本机副本，不改聊天正文、消息总账和角色卡；本机删除不进撤销快照，不能恢复。</span>
              <span v-else>再点一次「确认删除」：会从当前楼层正文删除这一行，再移出手机总账（即时保存；正文写回失败则不动总账）。</span>
              <button type="button" data-sp-test="delete-cancel" style="flex:0 0 auto;padding:2px 8px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;color:#64748b;font-size:10.5px;cursor:pointer;" @click="cancelDelete">取消</button>
            </div>
          </article>
        </div>

        <button
          v-if="model.hasMore"
          type="button"
          data-sp-test="mm-load-more"
          :style="loadMoreStyle"
          @click="loadMore"
        >加载更多（再显示 50 条，当前已显示 {{ model.rows.length }} / 匹配 {{ model.matched }}）</button>

        <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
          显示总账已入库的消息与当前角色本机保存的用户消息；最新消息排在最上方，当前显示 {{ model.rows.length }} / {{ model.combinedTotal }} 条（总账 {{ model.total }} · 本机用户消息 {{ model.localTotal }}），更早的记录可用「加载更多」继续查看。删除总账记录只影响手机总账；删除本机用户消息只移除本机副本。
        </p>
        </template>
      </template>

      <div
        v-else-if="!model.readable"
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🗂️</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">消息记录暂不可读</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          当前消息记录的存储格式无法识别；本页不会做任何修改。
        </div>
        <div style="font-size:11px;line-height:1.6;color:#94a3b8;">
          本机用户消息不写入总账；总账格式异常时，本页也暂不列出本机用户消息，不会删除或修改任何数据。
        </div>
      </div>

      <div
        v-else
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🗂️</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">暂无消息记录</div>
        <div data-sp-test="mm-empty-count" style="font-size:11px;font-weight:600;line-height:1.6;color:#64748b;">
          总账 0 条 · 本机用户消息 {{ model.localTotal }} 条
        </div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          消息总账里还没有已入库的记录。可以从当前聊天里扫描一次，把已有的手机消息补进来。
        </div>
        <div style="font-size:11px;line-height:1.7;color:#94a3b8;">
          本机用户消息 = 你在手机里发出并已送达、只保存在这台设备浏览器里的用户副本（按当前角色归属）：不写入消息总账和角色卡，也不算未读。当前本机用户消息 {{ model.localTotal }} 条；发送并送达后会显示在这里，可单独删除。
        </div>
        <button
          type="button"
          data-sp-test="mm-scan-open-empty"
          style="margin-top:2px;padding:6px 16px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;"
          @click="openScanPanel"
        >统一旧消息</button>
      </div>

      <!-- 扫描范围弹窗（旧版范围弹窗：最近 N 层 / 不限范围，最小 10 层） -->
      <div
        v-if="scanOpen"
        data-sp-test="mm-scan-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="统一旧消息范围"
        style="position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,0.42);"
        @click.self="closeScanPanel"
      >
        <div
          style="width:100%;max-width:320px;display:flex;flex-direction:column;gap:9px;padding:15px 16px;border-radius:16px;background:#fff;box-shadow:0 12px 34px rgba(15,23,42,0.28);"
        >
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:14px;font-weight:700;color:#0f172a;">统一旧消息</span>
            <button
              type="button"
              data-sp-test="mm-scan-cancel"
              style="margin-left:auto;flex:0 0 auto;padding:3px 10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;color:#64748b;font-size:10.5px;cursor:pointer;font-family:inherit;"
              @click="closeScanPanel"
            >取消</button>
          </div>
          <div style="font-size:11px;line-height:1.6;color:#64748b;">
            从当前聊天的 AI 楼层里重新读取手机消息；用户楼层会跳过（不读取、不保存）。
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:1.6;color:#334155;cursor:pointer;">
            <input v-model="scanMode" type="radio" value="recent" data-sp-test="mm-scan-mode-recent" style="margin:0;accent-color:#2563eb;" />
            最近
            <input
              v-model.number="scanCount"
              type="number"
              :min="MIN_SCAN_FLOORS"
              data-sp-test="mm-scan-count"
              aria-label="扫描最近多少层"
              style="width:64px;padding:3px 7px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;color:#0f172a;font-size:12px;font-family:inherit;"
            />
            层（最小 {{ MIN_SCAN_FLOORS }} 层）
          </label>
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:1.6;color:#334155;cursor:pointer;">
            <input v-model="scanMode" type="radio" value="all" data-sp-test="mm-scan-mode-all" style="margin:0;accent-color:#2563eb;" />
            不限范围（从第 1 层开始）
          </label>
          <div v-if="scanError" data-sp-test="mm-scan-error" role="alert" style="padding:5px 9px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;font-size:10.5px;line-height:1.55;color:#b91c1c;">⚠️ {{ scanError }}</div>
          <button
            type="button"
            data-sp-test="mm-scan-run"
            style="padding:7px 16px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit;"
            @click="runScan"
          >开始扫描</button>
        </div>
      </div>
    </div>
  </div>
</template>
