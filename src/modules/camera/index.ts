import type { PhoneModule } from '../types';
import CameraView from './View.vue';
import { ingestCamera, resetCameraSource } from './ingest';

const cameraModule: PhoneModule = {
  id: 'camera',
  title: '相机',
  icon: '📷',
  order: 70,
  // 深色全屏相机：自己画顶部安全区（约 36px）与返回按钮，不渲染外壳的旧 header。
  chrome: 'none',
  component: CameraView,
  // 消费 AI 回复里的 <phone_module type="camera">（旧 date/time/image/prompt 或 photos/items 数组）。
  ingest: ingestCamera,
  resetSource: resetCameraSource,
};

export default cameraModule;

export { resetCameraSource };
