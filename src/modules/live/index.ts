import type { PhoneModule } from '../types';
import LiveView from './View.vue';
import { ingestLive, resetLiveSource } from './ingest';

const liveModule: PhoneModule = {
  id: 'live',
  title: '直播',
  icon: '📺',
  order: 60,
  component: LiveView,
  chrome: 'none',
  ingest: ingestLive,
  resetSource: resetLiveSource,
};

export default liveModule;

export { ingestLive, resetLiveSource };
