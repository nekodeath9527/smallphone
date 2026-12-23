import type { PhoneModule } from '../types';
import CalendarView from './View.vue';

const calendarModule: PhoneModule = {
  id: 'calendar',
  title: '日历',
  icon: '📅',
  order: 80,
  component: CalendarView,
};

export default calendarModule;
