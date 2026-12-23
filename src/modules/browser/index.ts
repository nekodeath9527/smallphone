import type { PhoneModule } from '../types';
import BrowserView from './View.vue';

const browserModule: PhoneModule = {
  id: 'browser',
  title: '浏览器',
  icon: '🌐',
  order: 150,
  component: BrowserView,
};

export default browserModule;
