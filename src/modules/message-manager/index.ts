import type { PhoneModule } from '../types';
import MessageManagerView from './View.vue';

const messageManagerModule: PhoneModule = {
  id: 'message-manager',
  title: '消息管理',
  icon: '🗂️',
  order: 110,
  component: MessageManagerView,
};

export default messageManagerModule;
