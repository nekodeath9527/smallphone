<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { openConversation, phoneStore } from '../../app/store';
import { deleteStoredMessage, deleteStoredMessages } from '../messages';
import { buildMessageManagerViewModel, type MessageManagerRow } from './view-model';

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

const kindOptions: Array<{ value: 'all' | 'private' | 'group'; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'private', label: '私聊' },
  { value: 'group', label: '群聊' },
];

// 读取 state.modules.messages.records；删除走 messages 模块公开的 deleteStoredMessage。
const model = computed(() =>
  buildMessageManagerViewModel(phoneStore.state?.modules?.messages, visibleLimit.value, {
    query: searchQuery.value,
    kind: kindFilter.value,
    unreadOnly: unreadOnly.value,
  }),
);

const selectableRows = computed(() => model.value.rows.filter(row => row.id !== ''));
const selectedCount = computed(() => selectedIds.value.size);
const allVisibleSelected = computed(
  () => selectableRows.value.length > 0 && selectableRows.value.every(row => selectedIds.value.has(row.id)),
);

// 搜索/筛选/只看未读变化后，之前勾选但已不可见的记录不能继续被「批量删除」误删：直接清空选择。
watch([searchQuery, kindFilter, unreadOnly], () => {
  selectedIds.value = new Set();
  pendingBatchDelete.value = false;
  batchNotice.value = null;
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
}

function toggleSelect(id: string): void {
  if (!id) return;
  const next = new Set(selectedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  selectedIds.value = next;
  pendingBatchDelete.value = false;
  batchNotice.value = null;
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
}

function loadMore(): void {
  if (!model.value.hasMore) return;
  visibleLimit.value += 50;
  batchNotice.value = null;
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

/** 两步确认：第一次点「删除」变成「确认删除」，再点一次才真正删除。 */
function askOrDelete(row: MessageManagerRow): void {
  if (!row.id) return;
  deleteError.value = null;
  if (pendingDeleteId.value !== row.id) {
    pendingDeleteId.value = row.id;
    return;
  }
  const result = deleteStoredMessage(row.id);
  pendingDeleteId.value = null;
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

/** 批量删除：第一次点击进入确认态（不删）；再点一次才真正删除已勾选记录。 */
function askBatchDelete(): void {
  if (selectedIds.value.size === 0) return;
  batchNotice.value = null;
  if (!pendingBatchDelete.value) {
    pendingBatchDelete.value = true;
    return;
  }
  const ids = [...selectedIds.value];
  const result = deleteStoredMessages(ids);
  pendingBatchDelete.value = false;
  if (result.ok) {
    const failedIds = new Set(result.failed.map(item => item.id));
    selectedIds.value = new Set([...selectedIds.value].filter(id => failedIds.has(id)));
    batchNotice.value = result.failed.length > 0
      ? `已删除 ${result.deleted.length} 条；有 ${result.failed.length} 条未能删除（可能已不存在）。`
      : null;
    deleteError.value = null;
    return;
  }
  batchNotice.value = result.error ?? '批量删除失败，请稍后重试。';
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
  if (current.total === 0) return '';
  if (current.filtered) {
    return `筛选后匹配 ${current.matched} 条，显示 ${current.rows.length} 条（总账 ${current.total} 条）`;
  }
  if (current.rows.length === current.total) return '按时间倒序显示全部记录';
  if (current.hasMore) return `按时间倒序显示最近 ${current.rows.length} 条`;
  return `按时间倒序显示 ${current.rows.length} 条可读记录`;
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
      <template v-if="model.readable && model.total > 0">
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
            <span style="font-size:30px;font-weight:700;line-height:1.15;color:#0f172a;">{{ model.total }}</span>
            <span style="font-size:12px;font-weight:600;color:#64748b;">条记录</span>
          </div>
          <div style="font-size:12px;line-height:1.55;color:#64748b;">{{ rangeLabel }}</div>
          <div style="margin-top:4px;font-size:11px;line-height:1.6;color:#94a3b8;">
            点记录右侧「删除」再点「确认删除」可从手机总账移除这条；不会改动酒馆聊天正文，刷新/重扫也不会再出现。
          </div>
          <div v-if="deleteError" role="alert" data-sp-test="delete-error" style="margin-top:4px;padding:5px 9px;border-radius:9px;background:#fef2f2;color:#b91c1c;font-size:11px;line-height:1.5;">
            ⚠️ {{ deleteError }}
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
            <label style="margin-left:auto;display:inline-flex;align-items:center;gap:4px;font-size:11px;line-height:1.6;color:#64748b;cursor:pointer;">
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
              :title="pendingBatchDelete ? '再点一次确认删除（只删手机总账，不影响酒馆聊天）' : '批量删除已勾选的消息'"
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
            勾选当前显示的多条记录可一次删除；只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。
          </div>
          <div
            v-if="pendingBatchDelete"
            data-sp-test="mm-batch-hint"
            role="status"
            style="padding:4px 8px;border-radius:9px;background:#fff7ed;border:1px dashed #fdba74;font-size:10.5px;line-height:1.55;color:#b45309;"
          >再点一次「确认删除 {{ selectedCount }} 条」才会生效；未勾选的消息不受影响。</div>
          <div
            v-if="batchNotice"
            data-sp-test="mm-batch-notice"
            role="alert"
            style="padding:4px 8px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;font-size:10.5px;line-height:1.55;color:#b91c1c;"
          >⚠️ {{ batchNotice }}</div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
          <span>最近消息</span>
          <span data-sp-test="mm-count">{{ model.filtered ? ('匹配 ' + model.matched + ' · 显示 ' + model.rows.length + ' / 总账 ' + model.total) : ('显示 ' + model.rows.length + ' / ' + model.total) }} 条</span>
        </div>

        <div
          v-if="model.rows.length === 0"
          style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:24px 16px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
          >
            <span style="font-size:26px;line-height:1.2;" aria-hidden="true">{{ model.filtered ? '🔎' : '🗂️' }}</span>
            <div style="font-size:14px;font-weight:600;color:#0f172a;">{{ model.filtered ? '没有符合条件的消息' : '暂无可读记录' }}</div>
            <div style="font-size:12px;line-height:1.6;color:#64748b;">{{ model.filtered ? '换个关键词或筛选条件试试；搜索范围为内容、会话名、发言人和消息编号。' : '记录格式无法识别时不会显示，也不会被本页修改。' }}</div>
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
            :title="row.fullText"
            style="display:flex;flex-direction:column;gap:6px;padding:11px 12px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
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
                v-if="row.unread"
                data-sp-test="mm-unread-tag"
                style="flex:0 0 auto;padding:2px 6px;border-radius:999px;background:#fee2e2;color:#dc2626;font-size:10px;font-weight:700;line-height:1.5;white-space:nowrap;"
              >未读</span>
              <span style="min-width:0;font-size:13px;font-weight:600;line-height:1.45;color:#0f172a;overflow-wrap:anywhere;">{{ row.conversation }}</span>
              <span
                v-if="row.sender && row.sender !== row.conversation"
                style="min-width:0;font-size:11px;line-height:1.45;color:#94a3b8;overflow-wrap:anywhere;"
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
                :aria-label="(pendingDeleteId === row.id ? '确认删除消息 ' : '删除消息 ') + row.id"
                :title="pendingDeleteId === row.id ? '再点一次确认删除（只删手机总账，不影响酒馆聊天）' : '从手机消息总账删除这条'"
                :style="deleteButtonStyle(row)"
                @click="askOrDelete(row)"
              >{{ pendingDeleteId === row.id ? '确认删除' : '删除' }}</button>
            </div>
            <div style="font-size:13px;line-height:1.65;color:#334155;overflow-wrap:anywhere;">{{ row.summary }}</div>
            <div v-if="pendingDeleteId === row.id" data-sp-test="delete-hint" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;border-top:1px dashed #fecaca;font-size:10.5px;line-height:1.5;color:#b45309;">
              <span>再点一次「确认删除」：只删手机总账，酒馆聊天正文不动，刷新/重扫不会复活。</span>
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
          显示已入库的消息；最新消息排在最上方，当前显示 {{ model.rows.length }} / {{ model.total }} 条，更早的记录可用「加载更多」继续查看。删除只影响手机总账。
        </p>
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
      </div>

      <div
        v-else
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🗂️</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">暂无消息记录</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          消息总账里还没有已入库的记录。收到并保存消息后会自动出现。
        </div>
      </div>
    </div>
  </div>
</template>
