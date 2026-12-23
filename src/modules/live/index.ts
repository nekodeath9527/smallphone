import type { PhoneModule } from '../types';
import LiveView from './View.vue';

const liveModule: PhoneModule = {
  id: 'live',
  title: '直播',
  icon: '📺',
  order: 60,
  component: LiveView,
};

export default liveModule;
