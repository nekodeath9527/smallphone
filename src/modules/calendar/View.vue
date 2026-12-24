<script setup lang="ts">
/**
 * 日历视图（旧 V6.19 浅色主题）：月历 + 聊天记录 + 四色日程层 + 本地新建/编辑/删除。
 * 1.0.0 补充（与旧版 V6.19 日历生成对应）：日程卡新增「AI 生成日程」，
 *   走「设置 → API 配置」的外部 AI 生成 2–5 条日程并经 ingestCalendarContent 入库。
 */
import { computed, onBeforeUnmount, reactive, ref } from 'vue';
import { phoneStore, scheduleSave } from '../../app/store';
import { setModuleState } from '../../core/card-state';
import { generateCalendarEvents } from './generation';
import {
  buildCalendarListViewModel,
  buildCalendarViewModel,
  calendarEventFilterOptions,
  monthOfDate,
  parseDateKey,
  toDateKey,
  type CalendarDayCell,
  type CalendarEventView,
  type CalendarKind,
} from './view-model';
import {
  CALENDAR_EVENT_META,
  CALENDAR_EVENT_TYPES,
  addCalendarEvent,
  countCalendarEventsByType,
  deleteCalendarEvent,
  listCalendarEvents,
  updateCalendarEvent,
  type CalendarEventInput,
  type CalendarEventType,
  type CalendarState,
} from './event-model';

const now = new Date();
const viewYear = ref(now.getFullYear());
const viewMonth = ref(now.getMonth() + 1);
const selectedDate = ref(toDateKey(now));
const kindFilter = ref<CalendarKind>('all');
const eventTypeFilter = ref<CalendarEventType[]>([...CALENDAR_EVENT_TYPES]);
const eventFilters = calendarEventFilterOptions();
/** 旧版右上「列表/月历」切换：默认月历视图。 */
const viewMode = ref<'calendar' | 'list'>('calendar');

const kindChips: Array<{ value: CalendarKind; label: string; dot: string }> = [
  { value: 'all', label: '全部', dot: '#5b7cfa' },
  { value: 'private', label: '私聊', dot: '#f472b6' },
  { value: 'group', label: '群聊', dot: '#34d399' },
];

const calendarState = computed<unknown>(() => phoneStore.state?.modules?.calendar);
const model = computed(() =>
  buildCalendarViewModel(phoneStore.state?.modules?.messages, {
    today: new Date(),
    viewYear: viewYear.value,
    viewMonth: viewMonth.value,
    selectedDate: selectedDate.value,
    kind: kindFilter.value,
    calendarState: calendarState.value,
    eventTypes: eventTypeFilter.value,
  }),
);

const allEventCounts = computed(() => countCalendarEventsByType(listCalendarEvents(calendarState.value)));

const listModel = computed(() => buildCalendarListViewModel(calendarState.value, {
  today: new Date(),
  eventTypes: eventTypeFilter.value,
}));

const weekdayLabels = ['日', '一', '二', '三', '四', '五', '六'];
const selectedScheduleTitle = computed(() => {
  const parsed = parseDateKey(selectedDate.value);
  if (!parsed) return '当日日程';
  const weekday = weekdayLabels[new Date(parsed.year, parsed.month - 1, parsed.day).getDay()] ?? '';
  return `${parsed.month}月${parsed.day}日 周${weekday}的日程`;
});

function shiftMonth(delta: number): void {
  let year = viewYear.value;
  let month = viewMonth.value + delta;
  if (month < 1) { month = 12; year -= 1; }
  if (month > 12) { month = 1; year += 1; }
  viewYear.value = year;
  viewMonth.value = month;
  // 换月后优先落在今天（若在本月），否则 1 号；与聊天日历行为保持一致。
  const today = new Date();
  selectedDate.value = (today.getFullYear() === year && today.getMonth() + 1 === month)
    ? toDateKey(today)
    : `${year}-${String(month).padStart(2, '0')}-01`;
}

function selectCell(cell: CalendarDayCell): void {
  selectedDate.value = cell.date;
  const parsed = monthOfDate(cell.date);
  if (parsed && (parsed.year !== viewYear.value || parsed.month !== viewMonth.value)) {
    viewYear.value = parsed.year;
    viewMonth.value = parsed.month;
  }
  deletingId.value = null;
}

function goToday(): void {
  const today = new Date();
  viewYear.value = today.getFullYear();
  viewMonth.value = today.getMonth() + 1;
  selectedDate.value = toDateKey(today);
  deletingId.value = null;
}

function isEventTypeOn(type: CalendarEventType): boolean {
  return eventTypeFilter.value.includes(type);
}

function toggleEventType(type: CalendarEventType): void {
  const set = new Set(eventTypeFilter.value);
  if (set.has(type)) set.delete(type);
  else set.add(type);
  eventTypeFilter.value = CALENDAR_EVENT_TYPES.filter(item => set.has(item));
}

function chipStyle(value: CalendarKind): Record<string, string> {
  const active = kindFilter.value === value;
  return {
    border: active ? '1px solid #6c8cd5' : '1px solid #e3eaf5',
    background: active ? '#eef3ff' : '#ffffff',
    color: active ? '#4f6ef0' : '#64748b',
  };
}

function eventChipStyle(type: CalendarEventType): Record<string, string> {
  const meta = CALENDAR_EVENT_META[type];
  const active = isEventTypeOn(type);
  return {
    border: active ? `1px solid ${meta.color}` : '1px solid #e3eaf5',
    background: active ? meta.soft : '#ffffff',
    color: active ? meta.ink : '#94a3b8',
  };
}

function cellClass(cell: CalendarDayCell): string[] {
  return [
    'calv-cell',
    cell.isSelected ? 'is-selected' : '',
    cell.isToday ? 'is-today' : '',
    cell.inMonth ? '' : 'is-out',
    cell.hasEvent ? 'has-event' : '',
  ];
}

/** 旧版右上按钮：月历视图显示「列表」图标，列表视图显示「月历」图标。 */
function toggleViewMode(): void {
  viewMode.value = viewMode.value === 'calendar' ? 'list' : 'calendar';
}

/**
 * 旧版「创建时不管选什么类型都填 start/end」：切到非世界类型时，空的开始/结束时间补默认值；
 * 切到世界类型清空时间（world 落库时丢弃时间）。已填的时间不覆盖。
 */
function selectFormType(type: CalendarEventType): void {
  eventForm.type = type;
  if (type === 'world') {
    eventForm.startTime = '';
    eventForm.endTime = '';
    return;
  }
  if (!eventForm.startTime) eventForm.startTime = DEFAULT_START_TIME;
  if (!eventForm.endTime) eventForm.endTime = DEFAULT_END_TIME;
}

// ---------------------------------------------------------------------------
// 本地日程动作
// ---------------------------------------------------------------------------

interface EventFormState {
  type: CalendarEventType;
  date: string;
  title: string;
  startTime: string;
  endTime: string;
  time: string;
  location: string;
  participants: string;
  character: string;
  description: string;
  thought: string;
  state: string;
  emotion: string;
  notes: string;
}

/**
 * 旧版新建表单默认 `09:00 / 10:00`（`A={type:'user',...,startTime:'09:00',endTime:'10:00'}`）。
 * 世界事件按「全天」展示、不填时间；角色事件旧版也允许只填 time，因此默认同样给区间。
 * 编辑时由 `openEditEvent` 覆盖成事件真实时间。
 */
const DEFAULT_START_TIME = '09:00';
const DEFAULT_END_TIME = '10:00';

function blankForm(type: CalendarEventType, date: string): EventFormState {
  const withTime = type !== 'world';
  return {
    type,
    date,
    title: '',
    startTime: withTime ? DEFAULT_START_TIME : '',
    endTime: withTime ? DEFAULT_END_TIME : '',
    time: '',
    location: '',
    participants: '',
    character: '',
    description: '',
    thought: '',
    state: '',
    emotion: '',
    notes: '',
  };
}

const eventFormOpen = ref(false);
const eventForm = reactive<EventFormState>(blankForm('user', selectedDate.value));
const editingEventId = ref<string | null>(null);
const formError = ref('');
const deletingId = ref<string | null>(null);
const feedback = ref('');
let feedbackTimer: ReturnType<typeof setTimeout> | null = null;

function showFeedback(message: string): void {
  feedback.value = message;
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { feedback.value = ''; feedbackTimer = null; }, 2200);
}

function persist(next: CalendarState): void {
  if (!phoneStore.state) return;
  setModuleState(phoneStore.state, 'calendar', next);
  scheduleSave();
}

function openCreateEvent(): void {
  Object.assign(eventForm, blankForm('user', selectedDate.value));
  editingEventId.value = null;
  formError.value = '';
  eventFormOpen.value = true;
}

function parseRange(text: string): { start: string; end: string } | null {
  const match = /^(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})$/.exec(text.trim());
  return match ? { start: match[1]!, end: match[2]! } : null;
}

function openEditEvent(event: CalendarEventView): void {
  let start = event.startTime;
  let end = event.endTime;
  if (!start && !end && event.time) {
    const range = parseRange(event.time);
    if (range) { start = range.start; end = range.end; }
    else start = event.time;
  }
  Object.assign(eventForm, {
    type: event.type,
    date: event.date,
    title: event.title,
    startTime: start,
    endTime: end,
    time: event.time,
    location: event.location,
    participants: event.participants,
    character: event.character,
    description: event.description,
    thought: event.thought,
    state: event.state,
    emotion: event.emotion,
    notes: event.notes,
  } satisfies EventFormState);
  editingEventId.value = event.id;
  formError.value = '';
  deletingId.value = null;
  eventFormOpen.value = true;
}

function closeEventForm(): void {
  eventFormOpen.value = false;
  editingEventId.value = null;
  formError.value = '';
}

function submitEvent(): void {
  if (!phoneStore.state) {
    formError.value = '角色卡尚未就绪，请稍后再试';
    return;
  }
  const payload: CalendarEventInput = {
    type: eventForm.type,
    date: eventForm.date,
    title: eventForm.title,
    startTime: eventForm.startTime,
    endTime: eventForm.endTime,
    time: eventForm.time,
    location: eventForm.location,
    participants: eventForm.participants,
    character: eventForm.character,
    description: eventForm.description,
    thought: eventForm.thought,
    state: eventForm.state,
    emotion: eventForm.emotion,
    notes: eventForm.notes,
  };
  const result = editingEventId.value
    ? updateCalendarEvent(calendarState.value, editingEventId.value, payload)
    : addCalendarEvent(calendarState.value, payload);
  if (result.error || !result.event) {
    formError.value = result.error || '保存失败，请检查填写内容';
    return;
  }
  persist(result.state);
  const date = result.event.date;
  selectedDate.value = date;
  const parsed = monthOfDate(date);
  if (parsed) { viewYear.value = parsed.year; viewMonth.value = parsed.month; }
  showFeedback(editingEventId.value ? '日程已更新' : '日程已创建');
  closeEventForm();
}

function requestDeleteEvent(event: CalendarEventView): void {
  deletingId.value = event.id;
}

function cancelDeleteEvent(): void {
  deletingId.value = null;
}

function confirmDeleteEvent(event: CalendarEventView): void {
  if (!phoneStore.state) return;
  const result = deleteCalendarEvent(calendarState.value, event.id);
  deletingId.value = null;
  if (result.error) {
    showFeedback(result.error);
    return;
  }
  persist(result.state);
  showFeedback('已删除日程');
}

onBeforeUnmount(() => {
  if (feedbackTimer) clearTimeout(feedbackTimer);
  feedbackTimer = null;
});

// ---------------------------------------------------------------------------
// AI 生成日程（1.0.0：外部 AI 生成 2–5 条日程，与旧版日历生成对应）
// ---------------------------------------------------------------------------
const generating = ref(false);
const generateNotice = ref('');
const generateNoticeOk = ref(false);
let generateAlive = true;

async function runGenerate(): Promise<void> {
  if (generating.value) return;
  generating.value = true;
  generateNotice.value = '';
  generateNoticeOk.value = false;
  try {
    const result = await generateCalendarEvents();
    if (!generateAlive) return; // 组件可能已卸载：不碰已卸载的 DOM
    if (result.ok) {
      generateNoticeOk.value = true;
      generateNotice.value = `已通过 AI 生成 ${result.added ?? 0} 条日程`;
      showFeedback(`已通过 AI 生成 ${result.added ?? 0} 条日程`);
    } else {
      generateNoticeOk.value = false;
      generateNotice.value = result.error ?? '生成失败，请稍后再试。';
    }
  } catch (error) {
    if (!generateAlive) return;
    generateNoticeOk.value = false;
    generateNotice.value = error instanceof Error ? error.message : String(error);
  } finally {
    if (generateAlive) generating.value = false;
  }
}

onBeforeUnmount(() => {
  generateAlive = false;
});
</script>

<template>
  <div class="calendar-app" data-sp-test="calendar-app">
    <div class="calv-scroll">
      <!-- 聊天层筛选：保留 0.1.1 的全部/私聊/群聊 chips 与 test id -->
      <div class="calv-filter-row" data-sp-test="cal-chips" role="group" aria-label="消息类型筛选">
        <button
          v-for="chip in kindChips"
          :key="chip.value"
          type="button"
          class="calv-chip"
          :data-sp-test="'cal-chip-' + chip.value"
          :aria-pressed="kindFilter === chip.value"
          :style="chipStyle(chip.value)"
          @click="kindFilter = chip.value"
        >
          <span aria-hidden="true" class="calv-chip-dot" :style="{ background: chip.dot }"></span>
          {{ chip.label }}
        </button>
      </div>

      <!-- 日程层筛选：世界 / 大型 / 个人 / 角色 四色 -->
      <div class="calv-filter-row calv-event-filter" data-sp-test="cal-event-chips" role="group" aria-label="日程类型筛选">
        <span class="calv-filter-caption">日程</span>
        <button
          v-for="item in eventFilters"
          :key="item.value"
          type="button"
          class="calv-chip calv-event-chip"
          :data-sp-test="'cal-event-chip-' + item.value"
          :aria-pressed="isEventTypeOn(item.value)"
          :style="eventChipStyle(item.value)"
          @click="toggleEventType(item.value)"
        >
          <span aria-hidden="true" class="calv-chip-dot" :style="{ background: item.color }"></span>
          {{ item.label }}
          <span v-if="allEventCounts[item.value] > 0" class="calv-chip-count">{{ allEventCounts[item.value] }}</span>
        </button>
      </div>

      <!-- 月历 / 列表 切换（旧版顶栏右侧按钮） -->
      <div class="calv-view-toggle-row">
        <button
          type="button"
          class="calv-view-toggle"
          data-sp-test="cal-view-toggle"
          :aria-pressed="viewMode === 'list'"
          :title="viewMode === 'calendar' ? '切换到所有日程列表' : '切换回月历'"
          @click="toggleViewMode"
        >{{ viewMode === 'calendar' ? '☰ 所有日程' : '📅 月历' }}</button>
      </div>

      <!-- 所有日程列表（旧版「所有日程」页） -->
      <section v-if="viewMode === 'list'" class="calv-card calv-list-card" data-sp-test="cal-list">
        <div class="calv-card-head">
          <h3 data-sp-test="cal-list-title">📋 {{ listModel.title }}</h3>
          <span class="calv-count-pill" data-sp-test="cal-list-count">{{ listModel.countLabel }}</span>
        </div>
        <div v-if="listModel.items.length === 0" class="calv-empty" data-sp-test="cal-list-empty">
          <span class="calv-empty-icon" aria-hidden="true">🗓️</span>
          <span>暂无日程安排</span>
          <span v-if="eventTypeFilter.length < CALENDAR_EVENT_TYPES.length" class="calv-empty-hint">已隐藏部分日程类型</span>
        </div>
        <div v-else class="calv-event-list">
          <article
            v-for="item in listModel.items"
            :key="item.id"
            class="calv-event-item"
            :data-sp-test="'cal-list-item-' + item.id"
            :data-event-type="item.type"
            :style="{ borderLeftColor: item.color }"
          >
            <div class="calv-list-item-top">
              <span class="calv-day-badge" data-sp-test="cal-list-day">{{ item.dayBadge }}</span>
              <span class="calv-type-badge" :style="{ background: item.soft, color: item.ink }">{{ item.fullTypeLabel }}</span>
              <span class="calv-event-time" data-sp-test="cal-list-time">🕐 {{ item.timeLabel }}</span>
            </div>
            <h4 class="calv-event-title" data-sp-test="cal-list-event-title">
              <span v-if="item.iconGlyph" class="calv-event-icon" aria-hidden="true">{{ item.iconGlyph }}</span>{{ item.title }}
            </h4>
            <p v-if="item.description" class="calv-event-desc">{{ item.description }}</p>
            <dl v-if="item.meta.length > 0" class="calv-meta">
              <div v-for="row in item.meta" :key="row.key" class="calv-meta-row">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value }}</dd>
              </div>
            </dl>
            <div class="calv-event-actions">
              <template v-if="deletingId === item.id">
                <span class="calv-confirm-text">删除这项日程？</span>
                <button type="button" class="calv-text-btn" data-sp-test="cal-list-delete-cancel" @click="cancelDeleteEvent">取消</button>
                <button type="button" class="calv-text-btn calv-danger" data-sp-test="cal-list-delete-confirm" @click="confirmDeleteEvent(item)">确认删除</button>
              </template>
              <template v-else>
                <button type="button" class="calv-text-btn" data-sp-test="cal-list-edit" @click="openEditEvent(item)">编辑</button>
                <button type="button" class="calv-text-btn calv-danger" data-sp-test="cal-list-delete" @click="requestDeleteEvent(item)">删除</button>
              </template>
            </div>
          </article>
        </div>
      </section>

      <!-- 月历 -->
      <section v-else class="calv-card calv-month-card">
        <div class="calv-month-nav">
          <button type="button" class="calv-nav-btn" data-sp-test="cal-prev" aria-label="上个月" title="上个月" @click="shiftMonth(-1)">‹</button>
          <div class="calv-month-title">
            <span data-sp-test="cal-title">{{ model.monthLabel }}</span>
            <button type="button" class="calv-today-btn" data-sp-test="cal-today" @click="goToday">今天</button>
          </div>
          <button type="button" class="calv-nav-btn" data-sp-test="cal-next" aria-label="下个月" title="下个月" @click="shiftMonth(1)">›</button>
        </div>

        <div class="calv-weekdays">
          <span v-for="weekday in model.weekdayLabels" :key="weekday">{{ weekday }}</span>
        </div>

        <div class="calv-grid">
          <template v-for="week in model.weeks" :key="week.key">
            <button
              v-for="cell in week.days"
              :key="cell.date"
              type="button"
              :class="cellClass(cell)"
              :data-sp-test="'cal-cell-' + cell.date"
              :data-in-month="cell.inMonth"
              :aria-label="cell.date + (cell.count > 0 ? '，' + cell.count + ' 条手机消息' : '') + (cell.eventCount > 0 ? '，' + cell.eventCount + ' 项日程' : '')"
              :aria-pressed="cell.isSelected"
              :title="cell.date + (cell.count > 0 ? ' · ' + cell.count + ' 条消息' : '') + (cell.eventCount > 0 ? ' · ' + cell.eventCount + ' 项日程' : '')"
              @click="selectCell(cell)"
            >
              <span class="calv-day-number">{{ cell.day }}</span>
              <span
                v-if="cell.count > 0"
                data-sp-test="cal-mark"
                class="calv-mark"
              >{{ cell.count }}</span>
              <span v-else class="calv-mark-placeholder"></span>
              <span v-if="cell.eventTypes.length > 0" class="calv-dots" data-sp-test="cal-event-dots" aria-hidden="true">
                <span
                  v-for="type in cell.eventTypes"
                  :key="type"
                  class="calv-dot"
                  :data-sp-test="'cal-event-dot-' + type"
                  :style="{ background: CALENDAR_EVENT_META[type].color }"
                ></span>
              </span>
              <span v-else class="calv-dots-placeholder"></span>
            </button>
          </template>
        </div>

        <div class="calv-month-foot">
          <span data-sp-test="cal-month-count">本月共 {{ model.monthMessageCount }} 条手机消息</span>
          <span v-if="model.monthEventCount > 0" data-sp-test="cal-month-event-count">· {{ model.monthEventCount }} 项日程</span>
        </div>
      </section>

      <!-- AI 生成日程（1.0.0） -->
      <div class="calv-generate-row">
        <button
          type="button"
          class="calv-generate-btn"
          data-sp-test="calendar-generate"
          :disabled="generating"
          :aria-label="generating ? '正在通过 AI 生成日程' : 'AI 生成日程'"
          :title="generating ? '正在生成…' : 'AI 生成日程（用外部 AI 生成 2–5 条日程）'"
          @click="runGenerate"
        >{{ generating ? '生成中…' : '🤖 AI 生成日程' }}</button>
      </div>
      <div
        v-if="generateNotice"
        class="calv-generate-notice"
        :class="{ ok: generateNoticeOk, error: !generateNoticeOk }"
        role="status"
        data-sp-test="calendar-generate-notice"
      >{{ generateNotice }}</div>

      <!-- 选中日日程（AI 导入 + 本地新建） -->
      <section v-if="viewMode === 'calendar'" class="calv-card" data-sp-test="cal-schedule">
        <div class="calv-card-head">
          <h3 data-sp-test="cal-schedule-title">📅 {{ selectedScheduleTitle }}</h3>
          <button type="button" class="calv-add-btn" data-sp-test="cal-add-event" aria-label="新建日程" title="新建日程" @click="openCreateEvent">＋</button>
        </div>

        <div v-if="model.selectedEvents.length === 0" class="calv-empty" data-sp-test="cal-schedule-empty">
          <span class="calv-empty-icon" aria-hidden="true">☕</span>
          <span>这一天暂无日程安排</span>
          <span v-if="eventTypeFilter.length < CALENDAR_EVENT_TYPES.length" class="calv-empty-hint">已隐藏部分日程类型</span>
        </div>
        <div v-else class="calv-event-list">
          <article
            v-for="event in model.selectedEvents"
            :key="event.id"
            class="calv-event-item"
            :data-sp-test="'cal-schedule-item-' + event.id"
            :data-event-type="event.type"
            :style="{ borderLeftColor: event.color }"
          >
            <div class="calv-event-top">
              <span class="calv-type-badge" :style="{ background: event.soft, color: event.ink }">{{ event.fullTypeLabel }}</span>
              <span class="calv-event-time" data-sp-test="cal-event-time">🕐 {{ event.timeLabel }}</span>
            </div>
            <h4 class="calv-event-title" data-sp-test="cal-event-title">
              <span v-if="event.iconGlyph" class="calv-event-icon" aria-hidden="true">{{ event.iconGlyph }}</span>{{ event.title }}
            </h4>
            <p v-if="event.description" class="calv-event-desc" data-sp-test="cal-event-desc">{{ event.description }}</p>
            <dl v-if="event.meta.length > 0" class="calv-meta">
              <div v-for="row in event.meta" :key="row.key" class="calv-meta-row">
                <dt>{{ row.label }}</dt>
                <dd :data-sp-test="'cal-event-meta-' + row.key">{{ row.value }}</dd>
              </div>
            </dl>
            <div class="calv-event-actions">
              <template v-if="deletingId === event.id">
                <span class="calv-confirm-text">删除这项日程？</span>
                <button type="button" class="calv-text-btn" data-sp-test="cal-schedule-delete-cancel" @click="cancelDeleteEvent">取消</button>
                <button type="button" class="calv-text-btn calv-danger" data-sp-test="cal-schedule-delete-confirm" @click="confirmDeleteEvent(event)">确认删除</button>
              </template>
              <template v-else>
                <button type="button" class="calv-text-btn" data-sp-test="cal-schedule-edit" @click="openEditEvent(event)">编辑</button>
                <button type="button" class="calv-text-btn calv-danger" data-sp-test="cal-schedule-delete" @click="requestDeleteEvent(event)">删除</button>
              </template>
            </div>
          </article>
        </div>
        <p class="calv-source-note">日程来自 AI 写入的 calendar 内容块或你在本机新建，只保存在当前角色卡。</p>
      </section>

      <!-- 选中日聊天记录：保留 0.1.1 全部行为与 test id -->
      <section v-if="viewMode === 'calendar'" class="calv-card" data-sp-test="cal-chat-section">
        <div class="calv-card-head">
          <h3 data-sp-test="cal-day-title">{{ model.selectedTitle }}</h3>
          <span class="calv-count-pill" data-sp-test="cal-day-count">{{ model.selectedTotal }} 条</span>
        </div>

        <div v-if="model.selectedItems.length === 0" class="calv-empty" data-sp-test="cal-empty">
          这一天没有{{ kindFilter === 'all' ? '' : kindFilter === 'private' ? '私聊' : '群聊' }}手机消息
        </div>
        <div v-else class="calv-message-list" data-sp-test="cal-events">
          <article
            v-for="item in model.selectedItems"
            :key="item.id"
            class="calv-message-item"
            data-sp-test="cal-event"
            :data-message-id="item.id"
            :data-kind="item.kind"
            :title="item.fullText"
          >
            <span class="calv-kind-badge" :class="item.kind === 'group' ? 'is-group' : 'is-private'">{{ item.kindLabel }}</span>
            <div class="calv-message-body">
              <div class="calv-message-head">
                <span class="calv-message-conv">{{ item.conversationName }}</span>
                <span v-if="item.sender && item.sender !== item.conversationName" class="calv-message-sender">· {{ item.sender }}</span>
                <span class="calv-message-time">{{ item.time }}</span>
              </div>
              <div class="calv-message-summary">{{ item.summary }}</div>
            </div>
          </article>
        </div>
      </section>

      <p class="calv-footnote">
        聊天日历按手机消息总账的发送日期聚合，蓝色数字标记是当天消息数；四色圆点是 AI/本地日程。点日期可同时查看当天日程与聊天记录。
      </p>
    </div>

    <!-- 新建 / 编辑日程弹层 -->
    <div v-if="eventFormOpen" class="calv-overlay" data-sp-test="cal-event-form" @click.self="closeEventForm">
      <div class="calv-modal" role="dialog" aria-modal="true" :aria-label="editingEventId ? '编辑日程' : '新建日程'">
        <header class="calv-modal-head">
          <span class="calv-modal-title">{{ editingEventId ? '编辑日程' : '新建日程' }}</span>
          <button type="button" class="calv-close-btn" data-sp-test="cal-event-close" aria-label="关闭" @click="closeEventForm">✕</button>
        </header>

        <div class="calv-form-body">
          <div class="calv-field">
            <label class="calv-label">类型</label>
            <div class="calv-type-options" role="group" aria-label="日程类型">
              <button
                v-for="type in CALENDAR_EVENT_TYPES"
                :key="type"
                type="button"
                class="calv-type-option"
                :class="{ active: eventForm.type === type }"
                :data-sp-test="'cal-form-type-' + type"
                :aria-pressed="eventForm.type === type"
                :style="eventForm.type === type
                  ? { background: CALENDAR_EVENT_META[type].soft, borderColor: CALENDAR_EVENT_META[type].color, color: CALENDAR_EVENT_META[type].ink }
                  : {}"
                @click="selectFormType(type)"
              >
                <span class="calv-chip-dot" :style="{ background: CALENDAR_EVENT_META[type].color }"></span>
                {{ CALENDAR_EVENT_META[type].label }}
              </button>
            </div>
          </div>

          <div class="calv-form-row">
            <div class="calv-field">
              <label class="calv-label" for="cal-form-date">日期</label>
              <input id="cal-form-date" v-model="eventForm.date" type="date" class="calv-input" data-sp-test="cal-form-date" />
            </div>
            <div class="calv-field">
              <label class="calv-label" for="cal-form-title">标题</label>
              <input id="cal-form-title" v-model="eventForm.title" type="text" class="calv-input" data-sp-test="cal-form-title" placeholder="例如：图书馆复习" maxlength="120" />
            </div>
          </div>

          <div v-if="eventForm.type !== 'world'" class="calv-form-row">
            <div class="calv-field">
              <label class="calv-label" for="cal-form-start">开始时间{{ eventForm.type === 'character' ? '（可选）' : '' }}</label>
              <input id="cal-form-start" v-model="eventForm.startTime" type="time" class="calv-input" data-sp-test="cal-form-start" />
            </div>
            <div class="calv-field">
              <label class="calv-label" for="cal-form-end">结束时间（可选）</label>
              <input id="cal-form-end" v-model="eventForm.endTime" type="time" class="calv-input" data-sp-test="cal-form-end" />
            </div>
          </div>
          <p v-else class="calv-form-hint">世界事件按「全天」展示，不需要填写时间。</p>

          <div class="calv-field">
            <label class="calv-label" for="cal-form-participants">参与人 / 备注</label>
            <input id="cal-form-participants" v-model="eventForm.participants" type="text" class="calv-input" data-sp-test="cal-form-participants" placeholder="例如：全校师生、某位角色（可选）" />
          </div>
          <div class="calv-form-row">
            <div class="calv-field">
              <label class="calv-label" for="cal-form-location">地点（可选）</label>
              <input id="cal-form-location" v-model="eventForm.location" type="text" class="calv-input" data-sp-test="cal-form-location" placeholder="例如：学校礼堂" />
            </div>
            <div class="calv-field">
              <label class="calv-label" for="cal-form-character">关联角色（可选）</label>
              <input id="cal-form-character" v-model="eventForm.character" type="text" class="calv-input" data-sp-test="cal-form-character" placeholder="角色事件可填角色名" />
            </div>
          </div>
          <div class="calv-field">
            <label class="calv-label" for="cal-form-description">描述（可选）</label>
            <textarea id="cal-form-description" v-model="eventForm.description" rows="2" class="calv-textarea" data-sp-test="cal-form-description" placeholder="这件事的简要说明"></textarea>
          </div>
          <div class="calv-field">
            <label class="calv-label" for="cal-form-notes">我的备注（可选）</label>
            <textarea id="cal-form-notes" v-model="eventForm.notes" rows="2" class="calv-textarea" data-sp-test="cal-form-notes" placeholder="补充提醒或注意事项"></textarea>
          </div>

          <details class="calv-more">
            <summary>更多字段（可选：内心 / 状态 / 情绪）</summary>
            <div class="calv-form-row">
              <div class="calv-field">
                <label class="calv-label" for="cal-form-emotion">情绪</label>
                <input id="cal-form-emotion" v-model="eventForm.emotion" type="text" class="calv-input" data-sp-test="cal-form-emotion" placeholder="如：期待、紧张" />
              </div>
              <div class="calv-field">
                <label class="calv-label" for="cal-form-thought">内心</label>
                <input id="cal-form-thought" v-model="eventForm.thought" type="text" class="calv-input" data-sp-test="cal-form-thought" placeholder="角色此刻的内心想法" />
              </div>
            </div>
            <div class="calv-field">
              <label class="calv-label" for="cal-form-state">状态</label>
              <input id="cal-form-state" v-model="eventForm.state" type="text" class="calv-input" data-sp-test="cal-form-state" placeholder="角色此刻的状态" />
            </div>
          </details>

          <p v-if="formError" class="calv-error" role="alert" data-sp-test="cal-event-error">{{ formError }}</p>
        </div>

        <footer class="calv-modal-foot">
          <button type="button" class="calv-btn calv-btn-ghost" data-sp-test="cal-event-cancel" @click="closeEventForm">取消</button>
          <button type="button" class="calv-btn calv-btn-primary" data-sp-test="cal-event-submit" @click="submitEvent">{{ editingEventId ? '保存修改' : '创建日程' }}</button>
        </footer>
      </div>
    </div>

    <div v-if="feedback" class="calv-toast" role="status" data-sp-test="cal-feedback">{{ feedback }}</div>
  </div>
</template>

<style scoped>
.calendar-app {
  position: relative;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: linear-gradient(180deg, #e8f1fd 0%, #f2f6fd 40%, #f5f8fc 100%);
  color: #0f172a;
  font-family: inherit;
}
.calv-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 12px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.calv-filter-row { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }
.calv-event-filter { margin-top: -3px; }
.calv-filter-caption { font-size: 11px; font-weight: 700; color: #7b8ca6; letter-spacing: 0.05em; }
.calv-chip {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 11px; border-radius: 999px;
  font-size: 11.5px; font-weight: 600; line-height: 1.6; cursor: pointer; font-family: inherit;
  box-shadow: 0 1px 2px rgba(70, 100, 180, 0.06);
}
.calv-chip-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; flex: none; }
.calv-chip-count { font-size: 10px; opacity: 0.72; }
.calv-event-chip { padding: 3px 9px; font-size: 11px; }
.calv-view-toggle-row { display: flex; justify-content: flex-end; margin-top: -4px; }
.calv-view-toggle {
  border: 1px solid #dbe6fb; background: #f3f7ff; color: #4f6ef0;
  font-size: 11px; font-weight: 600; padding: 3px 11px; border-radius: 999px;
  cursor: pointer; font-family: inherit;
}
.calv-view-toggle[aria-pressed='true'] { background: #e7efff; border-color: #a9c2f7; }
.calv-card {
  border-radius: 18px; background: #ffffff;
  box-shadow: 0 2px 12px rgba(70, 100, 160, 0.08);
  padding: 12px 11px 11px;
  flex: 0 0 auto;
}
.calv-month-card { padding: 11px 9px 9px; }
.calv-month-nav { display: flex; align-items: center; justify-content: space-between; margin-bottom: 7px; padding: 0 2px; }
.calv-nav-btn {
  width: 32px; height: 32px; border-radius: 11px; border: 1px solid #e2e8f0;
  background: #f8fafc; color: #4f6ef0; font-size: 19px; line-height: 1;
  display: flex; align-items: center; justify-content: center; cursor: pointer; font-family: inherit;
}
.calv-month-title { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 700; letter-spacing: 0.3px; color: #1f2937; }
.calv-today-btn {
  border: 1px solid #dbe6fb; background: #f3f7ff; color: #4f6ef0;
  font-size: 10.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; cursor: pointer; font-family: inherit;
}
.calv-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); margin-bottom: 2px; }
.calv-weekdays span { text-align: center; font-size: 11px; color: #8b93a1; padding: 3px 0; }
.calv-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px 0; }
.calv-cell {
  height: 51px; padding: 3px 0 2px; border-radius: 11px; border: 1px solid transparent;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
  background: transparent; font-family: inherit; font-size: 13px; line-height: 1.2; cursor: pointer;
  color: #334155; font-weight: 500; box-sizing: border-box;
}
.calv-cell.is-out { color: #cbd5e1; font-weight: 400; }
.calv-cell.is-today { color: #4f6ef0; font-weight: 700; border-color: #bcd0ff; background: #f3f7ff; }
.calv-cell.is-selected { background: #5b7cfa; color: #ffffff; font-weight: 700; box-shadow: 0 3px 9px rgba(91, 124, 250, 0.35); border-color: transparent; }
.calv-day-number { display: block; height: 17px; line-height: 17px; }
.calv-mark {
  display: block; margin-top: 1px; min-width: 15px; height: 13px; border-radius: 7px;
  background: #5b7cfa; color: #ffffff; font-size: 9px; font-weight: 700; line-height: 13px;
  padding: 0 3px; box-sizing: border-box; text-align: center;
}
.calv-cell.is-selected .calv-mark { background: rgba(255, 255, 255, 0.92); color: #4f6ef0; }
.calv-mark-placeholder { display: block; height: 13px; margin-top: 1px; }
.calv-dots { display: flex; align-items: center; justify-content: center; gap: 3px; height: 8px; margin-top: 3px; }
.calv-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; flex: none; box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.65); }
.calv-dots-placeholder { display: block; height: 8px; margin-top: 3px; }
.calv-month-foot { display: flex; justify-content: center; align-items: center; gap: 5px; margin-top: 5px; font-size: 10.5px; color: #98a0ad; }
.calv-generate-row { display: flex; justify-content: flex-end; margin-top: -4px; }
.calv-generate-btn {
  border: 1px solid #dbe6fb; background: #f3f7ff; color: #4f6ef0;
  font-size: 11px; font-weight: 600; padding: 4px 12px; border-radius: 999px;
  cursor: pointer; font-family: inherit;
  transition: transform 0.12s ease, background 0.15s ease;
}
.calv-generate-btn:active { transform: scale(0.97); }
.calv-generate-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.calv-generate-notice {
  padding: 6px 10px; border-radius: 10px; font-size: 11px; line-height: 1.55;
}
.calv-generate-notice.ok { background: #e9f8ef; border: 1px solid #bfe8cd; color: #2e7d4f; }
.calv-generate-notice.error { background: #fff1f0; border: 1px solid #ffd9d5; color: #b83a3a; }
.calv-card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.calv-card-head h3 { margin: 0; font-size: 13.5px; font-weight: 700; color: #1f2937; }
.calv-add-btn {
  flex: none; width: 27px; height: 27px; border-radius: 9px; border: 1px solid #dbe6fb;
  background: #f3f7ff; color: #4f6ef0; font-size: 16px; line-height: 1; cursor: pointer; font-family: inherit;
  display: flex; align-items: center; justify-content: center;
}
.calv-count-pill { flex: none; font-size: 11px; color: #4f6ef0; background: #eef3ff; padding: 2px 9px; border-radius: 999px; font-weight: 600; }
.calv-empty { padding: 13px 8px; text-align: center; font-size: 12px; line-height: 1.6; color: #94a3b8; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.calv-empty-icon { font-size: 16px; line-height: 1; }
.calv-empty-hint { font-size: 10.5px; color: #b0bccf; }
.calv-event-list { display: flex; flex-direction: column; gap: 8px; }
.calv-event-item { border-radius: 12px; background: #f8fafc; border: 1px solid #eef1f6; border-left: 4px solid #8fb8ed; padding: 8px 10px 7px; }
.calv-list-item-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 4px; }
.calv-day-badge {
  flex: none; padding: 1px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; line-height: 1.65;
  background: #eaf1ff; color: #4f6ef0; white-space: nowrap;
}
.calv-event-icon { margin-right: 3px; }
.calv-event-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px; }
.calv-type-badge { display: inline-block; padding: 1px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; line-height: 1.65; white-space: nowrap; }
.calv-event-time { font-size: 10.5px; color: #6b7b93; white-space: nowrap; }
.calv-event-title { margin: 0; font-size: 13.5px; font-weight: 700; color: #1f2937; line-height: 1.45; overflow-wrap: anywhere; }
.calv-event-desc { margin: 3px 0 0; font-size: 12px; line-height: 1.62; color: #526079; overflow-wrap: anywhere; white-space: pre-wrap; }
.calv-meta { margin: 5px 0 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.calv-meta-row { display: flex; gap: 5px; font-size: 11px; line-height: 1.55; }
.calv-meta-row dt { flex: none; color: #8b96a8; font-weight: 600; }
.calv-meta-row dd { margin: 0; color: #5a6880; overflow-wrap: anywhere; white-space: pre-wrap; }
.calv-event-actions { display: flex; justify-content: flex-end; align-items: center; gap: 9px; margin-top: 5px; }
.calv-text-btn { border: none; background: transparent; padding: 2px 3px; font-size: 11px; font-weight: 600; color: #5b7cfa; cursor: pointer; font-family: inherit; }
.calv-text-btn.calv-danger { color: #d45b5b; }
.calv-confirm-text { margin-right: auto; font-size: 11px; color: #b45353; }
.calv-source-note { margin: 8px 2px 0; font-size: 10px; line-height: 1.55; color: #a3aebf; }
.calv-message-list { display: flex; flex-direction: column; gap: 8px; }
.calv-message-item { display: flex; align-items: flex-start; gap: 8px; padding: 9px 10px; border-radius: 12px; background: #f8fafc; border: 1px solid #eef1f6; }
.calv-kind-badge { flex: 0 0 auto; margin-top: 1px; padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; line-height: 1.5; white-space: nowrap; }
.calv-kind-badge.is-private { background: #fce7f3; color: #be185d; }
.calv-kind-badge.is-group { background: #d1fae5; color: #047857; }
.calv-message-body { flex: 1; min-width: 0; }
.calv-message-head { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
.calv-message-conv { font-size: 12px; font-weight: 700; color: #1f2937; overflow-wrap: anywhere; }
.calv-message-sender { font-size: 10.5px; color: #94a3b8; overflow-wrap: anywhere; }
.calv-message-time { margin-left: auto; flex: none; font-size: 10.5px; color: #94a3b8; white-space: nowrap; }
.calv-message-summary { margin-top: 2px; font-size: 12px; line-height: 1.6; color: #475569; overflow-wrap: anywhere; }
.calv-footnote { margin: 0 3px; font-size: 10.5px; line-height: 1.65; color: #98a0ad; }

.calv-overlay {
  position: absolute; inset: 0; z-index: 20;
  background: rgba(30, 45, 75, 0.38);
  display: flex; align-items: flex-end; justify-content: center;
  padding: 10px;
  box-sizing: border-box;
}
.calv-modal {
  width: 100%; max-height: 100%;
  background: #ffffff; border-radius: 20px;
  box-shadow: 0 16px 44px rgba(25, 45, 85, 0.26);
  display: flex; flex-direction: column; overflow: hidden;
}
.calv-modal-head { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 12px 14px 8px; border-bottom: 1px solid #eef2fa; }
.calv-modal-title { font-size: 15px; font-weight: 700; color: #1f2937; }
.calv-close-btn { width: 26px; height: 26px; border: none; border-radius: 50%; background: #f1f5fb; color: #64748b; font-size: 12px; cursor: pointer; font-family: inherit; }
.calv-form-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 10px 14px 4px; display: flex; flex-direction: column; gap: 8px; }
.calv-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 0; min-width: 0; }
.calv-form-row { display: flex; gap: 8px; align-items: flex-start; }
.calv-label { font-size: 11px; font-weight: 600; color: #6b7b93; }
.calv-input, .calv-textarea {
  width: 100%; box-sizing: border-box; border: 1px solid #e2e9f4; border-radius: 10px;
  background: #f8fafd; color: #24364a; font-size: 12.5px; line-height: 1.5; font-family: inherit;
  padding: 7px 9px; outline: none;
}
.calv-input:focus, .calv-textarea:focus { border-color: #8fb0e8; background: #ffffff; }
.calv-textarea { resize: vertical; min-height: 44px; }
.calv-type-options { display: flex; gap: 6px; flex-wrap: wrap; }
.calv-type-option {
  display: inline-flex; align-items: center; gap: 4px; border: 1px solid #e2e9f4; background: #ffffff;
  color: #64748b; padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 600;
  cursor: pointer; font-family: inherit;
}
.calv-type-option.active { font-weight: 700; }
.calv-form-hint { margin: 0; font-size: 10.5px; color: #94a3b8; line-height: 1.5; }
.calv-more { border: 1px dashed #e2e9f4; border-radius: 10px; padding: 6px 9px; }
.calv-more summary { font-size: 11px; font-weight: 600; color: #6b7b93; cursor: pointer; }
.calv-more[open] summary { margin-bottom: 6px; }
.calv-more .calv-field { margin-top: 6px; }
.calv-error { margin: 2px 0 0; padding: 6px 9px; border-radius: 8px; background: #fff1f1; color: #c04b4b; font-size: 11.5px; line-height: 1.55; }
.calv-modal-foot { flex: none; display: flex; justify-content: flex-end; gap: 8px; padding: 10px 14px 13px; border-top: 1px solid #eef2fa; background: #ffffff; }
.calv-btn { border-radius: 999px; font-size: 12.5px; font-weight: 700; padding: 8px 18px; cursor: pointer; font-family: inherit; border: 1px solid transparent; }
.calv-btn-ghost { background: #ffffff; border-color: #e2e9f4; color: #64748b; }
.calv-btn-primary { background: linear-gradient(135deg, #7f9ef0, #5b7cfa); color: #ffffff; box-shadow: 0 4px 10px rgba(91, 124, 250, 0.28); }
.calv-toast {
  position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 30;
  background: rgba(31, 45, 66, 0.9); color: #ffffff; font-size: 11.5px; padding: 6px 14px; border-radius: 999px;
  white-space: nowrap; pointer-events: none;
}
</style>
