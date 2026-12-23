import type { PhoneModule } from '../types';
import EmailView from './View.vue';

const emailModule: PhoneModule = {
  id: 'email',
  title: '邮箱',
  icon: '✉️',
  order: 140,
  component: EmailView,
};

export default emailModule;
