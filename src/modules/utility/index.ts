import type { PhoneModule } from '../types';
import UtilityView from './View.vue';

const utilityModule: PhoneModule = {
  id: 'utility',
  title: '辅助功能',
  icon: '🎛️',
  order: 100,
  component: UtilityView,
};

export default utilityModule;
