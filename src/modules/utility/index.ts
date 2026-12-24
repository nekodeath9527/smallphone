import type { PhoneModule } from '../types';
import UtilityView from './View.vue';
import { ingestUtilityContent } from './ingest';

const utilityModule: PhoneModule = {
  id: 'utility',
  title: '辅助功能',
  icon: '🎛️',
  order: 100,
  component: UtilityView,
  ingest: ingestUtilityContent,
};

export default utilityModule;
export { ingestUtilityContent };
export * from './view-model';
