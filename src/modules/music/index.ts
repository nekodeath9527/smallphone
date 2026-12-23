import type { PhoneModule } from '../types';
import MusicView from './View.vue';

const musicModule: PhoneModule = {
  id: 'music',
  title: '音乐',
  icon: '🎵',
  order: 50,
  component: MusicView,
};

export default musicModule;
