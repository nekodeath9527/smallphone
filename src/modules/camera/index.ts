import type { PhoneModule } from '../types';
import CameraView from './View.vue';

const cameraModule: PhoneModule = {
  id: 'camera',
  title: '相机',
  icon: '📷',
  order: 70,
  component: CameraView,
};

export default cameraModule;
