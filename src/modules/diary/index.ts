import type { PhoneModule } from '../types';
import DiaryView from './View.vue';

const diaryModule: PhoneModule = {
  id: 'diary',
  title: '日记',
  icon: '📔',
  order: 90,
  component: DiaryView,
};

export default diaryModule;
