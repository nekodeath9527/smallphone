import type { PhoneModule } from '../types';
import CalendarView from './View.vue';
import { ingestCalendarContent, resetCalendarSource } from './ingest';

const calendarModule: PhoneModule = {
  id: 'calendar',
  title: '日历',
  icon: '📅',
  order: 80,
  component: CalendarView,
  ingest: ingestCalendarContent,
  resetSource: resetCalendarSource,
};

export default calendarModule;
export { ingestCalendarContent, resetCalendarSource };
export { createInitialCalendarState } from './event-model';
export * from './event-model';
export * from './view-model';
