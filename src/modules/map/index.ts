import type { PhoneModule } from '../types';
import MapView from './View.vue';

const mapModule: PhoneModule = {
  id: 'map',
  title: '地图',
  icon: '🗺️',
  order: 40,
  component: MapView,
};

export default mapModule;
