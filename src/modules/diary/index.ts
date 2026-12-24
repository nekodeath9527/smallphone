import type { PhoneModule } from '../types';
import DiaryView from './View.vue';
import { ingestDiaryContent } from './ingest';

const diaryModule: PhoneModule = {
  id: 'diary',
  title: '日记',
  icon: '📔',
  order: 90,
  component: DiaryView,
  ingest: ingestDiaryContent,
};

export default diaryModule;
export { ingestDiaryContent };
export * from './view-model';
