import type { PhoneModule } from '../types';
import { ingestMap, resetMapSource } from './ingest';
import MapView from './View.vue';

// 旧版地图是整屏浅蓝页面：自画返回 / 标题（跟随 AI mapName）/ 刷新，chrome 设为 none。
const mapModule: PhoneModule = {
  id: 'map',
  title: '地图',
  icon: '🗺️',
  order: 40,
  chrome: 'none',
  component: MapView,
  ingest: ingestMap,
  resetSource: resetMapSource,
};

export default mapModule;
export { ingestMap, resetMapSource };
export * from './view-model';
