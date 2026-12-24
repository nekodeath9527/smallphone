import type { PhoneModule } from '../types';
import MessagesApp from './ui/MessagesApp.vue';

const messagesModule: PhoneModule = {
  id: 'messages',
  title: '消息',
  icon: '💬',
  order: 10,
  component: MessagesApp,
  chrome: 'none',
};

export default messagesModule;

/** 对其它模块公开的消息总账能力（消息管理用它删除记录）。 */
export { deleteStoredMessage, deleteStoredMessages } from './service';
export type { DeleteStoredMessageResult, DeleteStoredMessagesResult } from './service';
