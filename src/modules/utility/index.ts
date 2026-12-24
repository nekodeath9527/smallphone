import type { PhoneModule } from '../types';
import UtilityView from './View.vue';
import { ingestUtilityContent, resetUtilitySource } from './ingest';

const utilityModule: PhoneModule = {
  id: 'utility',
  title: '辅助功能',
  icon: '🎛️',
  order: 100,
  component: UtilityView,
  ingest: ingestUtilityContent,
  resetSource: resetUtilitySource,
};

export default utilityModule;
export { ingestUtilityContent, resetUtilitySource };
export * from './view-model';
