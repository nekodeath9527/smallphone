import type { PhoneModule } from '../types';
import MessagesApp from './ui/MessagesApp.vue';

const messagesModule: PhoneModule = {
  id: 'messages',
  title: '消息',
  icon: '💬',
  order: 10,
  component: MessagesApp,
};

export default messagesModule;
