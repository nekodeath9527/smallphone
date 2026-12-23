import type { PhoneModule } from '../types';
import PhoneView from './View.vue';

const phoneModule: PhoneModule = {
  id: 'phone',
  title: '电话',
  icon: '📞',
  order: 130,
  component: PhoneView,
};

export default phoneModule;
