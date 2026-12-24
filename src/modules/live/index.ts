import type { PhoneModule } from '../types';
import LiveView from './View.vue';
import { ingestLive } from './ingest';

const liveModule: PhoneModule = {
  id: 'live',
  title: '直播',
  icon: '📺',
  order: 60,
  component: LiveView,
  chrome: 'none',
  ingest: ingestLive,
};

export default liveModule;

export { ingestLive };
