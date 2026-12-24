import type { PhoneModule } from '../types';
import DiaryView from './View.vue';
import { ingestDiaryContent, resetDiarySource } from './ingest';

const diaryModule: PhoneModule = {
  id: 'diary',
  title: '日记',
  icon: '📔',
  order: 90,
  component: DiaryView,
  ingest: ingestDiaryContent,
  resetSource: resetDiarySource,
};

export default diaryModule;
export { ingestDiaryContent, resetDiarySource };
export * from './view-model';
