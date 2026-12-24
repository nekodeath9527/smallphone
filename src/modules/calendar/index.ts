import type { PhoneModule } from '../types';
import CalendarView from './View.vue';
import { ingestCalendarContent } from './ingest';

const calendarModule: PhoneModule = {
  id: 'calendar',
  title: '日历',
  icon: '📅',
  order: 80,
  component: CalendarView,
  ingest: ingestCalendarContent,
};

export default calendarModule;
export { ingestCalendarContent };
export { createInitialCalendarState } from './event-model';
export * from './event-model';
export * from './view-model';
