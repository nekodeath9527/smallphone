import type { PhoneModule } from '../types';
import DynamicView from './View.vue';

const dynamicModule: PhoneModule = {
  id: 'dynamic',
  title: '动态',
  icon: '✨',
  order: 30,
  component: DynamicView,
};

export default dynamicModule;
