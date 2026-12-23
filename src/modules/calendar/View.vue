<script setup lang="ts">
import { computed, ref } from 'vue';
import { phoneStore } from '../../app/store';
import {
  buildCalendarViewModel,
  defaultSelectedForMonth,
  monthOfDate,
  toDateKey,
  type CalendarDayCell,
  type CalendarKind,
} from './view-model';

const now = new Date();
const viewYear = ref(now.getFullYear());
const viewMonth = ref(now.getMonth() + 1);
const selectedDate = ref(toDateKey(now));
const kindFilter = ref<CalendarKind>('all');

const kindChips: Array<{ value: CalendarKind; label: string; dot: string }> = [
  { value: 'all', label: '全部', dot: '#5b7cfa' },
  { value: 'private', label: '私聊', dot: '#f472b6' },
  { value: 'group', label: '群聊', dot: '#34d399' },
];

const model = computed(() =>
  buildCalendarViewModel(phoneStore.state?.modules?.messages, {
    today: new Date(),
    viewYear: viewYear.value,
    viewMonth: viewMonth.value,
    selectedDate: selectedDate.value,
    kind: kindFilter.value,
  }),
);

function shiftMonth(delta: number): void {
  let year = viewYear.value;
  let month = viewMonth.value + delta;
  if (month < 1) { month = 12; year -= 1; }
  if (month > 12) { month = 1; year += 1; }
  viewYear.value = year;
  viewMonth.value = month;
  selectedDate.value = defaultSelectedForMonth(year, month, new Date());
}

function selectCell(cell: CalendarDayCell): void {
  selectedDate.value = cell.date;
  const parsed = monthOfDate(cell.date);
  if (parsed && (parsed.year !== viewYear.value || parsed.month !== viewMonth.value)) {
    viewYear.value = parsed.year;
    viewMonth.value = parsed.month;
  }
}

function chipStyle(value: CalendarKind): Record<string, string> {
  const active = kindFilter.value === value;
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '4px 11px',
    borderRadius: '999px',
    border: active ? '1px solid #5b7cfa' : '1px solid #e2e8f0',
    background: active ? '#eef3ff' : '#ffffff',
    color: active ? '#4f6ef0' : '#64748b',
    fontSize: '11.5px',
    fontWeight: '600',
    lineHeight: '1.6',
    cursor: 'pointer',
    fontFamily: 'inherit',
  };
}

function cellStyle(cell: CalendarDayCell): Record<string, string> {
  const base: Record<string, string> = {
    height: '46px',
    padding: '0',
    borderRadius: '11px',
    border: '1px solid transparent',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    fontFamily: 'inherit',
    fontSize: '13px',
    lineHeight: '1.2',
    cursor: 'pointer',
    boxSizing: 'border-box',
  };
  if (cell.isSelected) {
    return {
      ...base,
      background: '#5b7cfa',
      color: '#ffffff',
      fontWeight: '700',
      boxShadow: '0 3px 9px rgba(91,124,250,.35)',
    };
  }
  if (!cell.inMonth) {
    return { ...base, color: '#cbd5e1', fontWeight: '400' };
  }
  if (cell.isToday) {
    return { ...base, color: '#4f6ef0', fontWeight: '700', border: '1px solid #bcd0ff', background: '#f3f7ff' };
  }
  return { ...base, color: '#334155', fontWeight: '500' };
}

const navStyle: Record<string, string> = {
  width: '32px',
  height: '32px',
  borderRadius: '11px',
  border: '1px solid #e2e8f0',
  background: '#f8fafc',
  color: '#4f6ef0',
  fontSize: '19px',
  lineHeight: '1',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

function kindBadge(kind: 'private' | 'group'): Record<string, string> {
  return {
    flex: '0 0 auto',
    marginTop: '1px',
    padding: '2px 7px',
    borderRadius: '999px',
    background: kind === 'private' ? '#fce7f3' : '#d1fae5',
    color: kind === 'private' ? '#be185d' : '#047857',
    fontSize: '10px',
    fontWeight: '700',
    lineHeight: '1.5',
    whiteSpace: 'nowrap',
  };
}
</script>

<template>
  <div
    class="calendar-app"
    data-sp-test="calendar-app"
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:linear-gradient(180deg,#e8f1fd 0%,#f2f6fd 40%,#f5f8fc 100%);color:#0f172a;font-family:inherit;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:6px 12px 18px;display:flex;flex-direction:column;gap:10px;">
      <div data-sp-test="cal-chips" role="group" aria-label="消息类型筛选" style="display:flex;gap:8px;flex-wrap:wrap;">
        <button
          v-for="chip in kindChips"
          :key="chip.value"
          type="button"
          :data-sp-test="'cal-chip-' + chip.value"
          :aria-pressed="kindFilter === chip.value"
          :style="chipStyle(chip.value)"
          @click="kindFilter = chip.value"
        >
          <span aria-hidden="true" :style="{ width: '8px', height: '8px', borderRadius: '50%', background: chip.dot, display: 'inline-block' }"></span>
          {{ chip.label }}
        </button>
      </div>

      <section style="flex:0 0 auto;border-radius:18px;background:#ffffff;box-shadow:0 2px 12px rgba(70,100,160,0.08);padding:12px 9px 10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding:0 4px;">
          <button type="button" data-sp-test="cal-prev" aria-label="上个月" title="上个月" :style="navStyle" @click="shiftMonth(-1)">‹</button>
          <div data-sp-test="cal-title" style="font-size:16px;font-weight:700;letter-spacing:0.3px;color:#1f2937;">{{ model.monthLabel }}</div>
          <button type="button" data-sp-test="cal-next" aria-label="下个月" title="下个月" :style="navStyle" @click="shiftMonth(1)">›</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(7,1fr);margin-bottom:2px;">
          <div v-for="weekday in model.weekdayLabels" :key="weekday" style="text-align:center;font-size:11px;color:#8b93a1;padding:3px 0;">{{ weekday }}</div>
        </div>

        <div v-for="week in model.weeks" :key="week.key" style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px 0;">
          <button
            v-for="cell in week.days"
            :key="cell.date"
            type="button"
            :data-sp-test="'cal-cell-' + cell.date"
            :data-in-month="cell.inMonth"
            :aria-label="cell.date + (cell.count > 0 ? '，' + cell.count + ' 条手机消息' : '')"
            :aria-pressed="cell.isSelected"
            :title="cell.date + (cell.count > 0 ? ' · ' + cell.count + ' 条手机消息' : '')"
            :style="cellStyle(cell)"
            @click="selectCell(cell)"
          >
            <span>{{ cell.day }}</span>
            <span
              v-if="cell.count > 0"
              data-sp-test="cal-mark"
              :style="{
                display: 'block', marginTop: '1px', minWidth: '14px', height: '13px', borderRadius: '7px',
                background: cell.isSelected ? 'rgba(255,255,255,.92)' : '#5b7cfa',
                color: cell.isSelected ? '#4f6ef0' : '#ffffff',
                fontSize: '9px', fontWeight: '700', lineHeight: '13px', padding: '0 3px', boxSizing: 'border-box',
              }"
            >{{ cell.count }}</span>
            <span v-else style="display:block;height:13px;margin-top:1px;"></span>
          </button>
        </div>

        <div data-sp-test="cal-month-count" style="margin-top:7px;text-align:center;font-size:10.5px;color:#98a0ad;">本月共 {{ model.monthMessageCount }} 条手机消息</div>
      </section>

      <section style="flex:0 0 auto;border-radius:18px;background:#ffffff;box-shadow:0 2px 12px rgba(70,100,160,0.08);padding:12px 12px 12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <h3 data-sp-test="cal-day-title" style="margin:0;font-size:13.5px;font-weight:700;color:#1f2937;">{{ model.selectedTitle }}</h3>
          <span data-sp-test="cal-day-count" style="flex:none;font-size:11px;color:#4f6ef0;background:#eef3ff;padding:2px 9px;border-radius:999px;font-weight:600;">{{ model.selectedTotal }} 条</span>
        </div>

        <div v-if="model.selectedItems.length === 0" data-sp-test="cal-empty" style="padding:16px 8px;text-align:center;font-size:12px;line-height:1.6;color:#94a3b8;">
          这一天没有{{ kindFilter === 'all' ? '' : kindFilter === 'private' ? '私聊' : '群聊' }}手机消息
        </div>
        <div v-else data-sp-test="cal-events" style="display:flex;flex-direction:column;gap:8px;">
          <article
            v-for="item in model.selectedItems"
            :key="item.id"
            data-sp-test="cal-event"
            :data-message-id="item.id"
            :data-kind="item.kind"
            :title="item.fullText"
            style="display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border-radius:12px;background:#f8fafc;border:1px solid #eef1f6;"
          >
            <span :style="kindBadge(item.kind)">{{ item.kindLabel }}</span>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:baseline;gap:6px;">
                <span style="font-size:12px;font-weight:700;color:#1f2937;overflow-wrap:anywhere;">{{ item.conversationName }}</span>
                <span v-if="item.sender && item.sender !== item.conversationName" style="font-size:10.5px;color:#94a3b8;overflow-wrap:anywhere;">· {{ item.sender }}</span>
                <span style="margin-left:auto;flex:none;font-size:10.5px;color:#94a3b8;white-space:nowrap;">{{ item.time }}</span>
              </div>
              <div style="margin-top:2px;font-size:12px;line-height:1.6;color:#475569;overflow-wrap:anywhere;">{{ item.summary }}</div>
            </div>
          </article>
        </div>
      </section>

      <p style="margin:0 3px;font-size:10.5px;line-height:1.65;color:#98a0ad;">
        聊天日历：按手机消息总账的发送日期聚合，有消息的日期带蓝色数字标记。AI 日程/事件格式尚未定义，本版不显示日程；点日期可查看当天记录。
      </p>
    </div>
  </div>
</template>
