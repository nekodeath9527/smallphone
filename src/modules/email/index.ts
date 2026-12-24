import type { PhoneModule } from '../types';
import EmailView from './View.vue';
import { ingestEmailContent, resetEmailSource } from './ingest';

// 旧版邮箱是整屏粉红页面：自带标题、返回、悬浮写邮件与四项底栏，chrome 设为 none。
const emailModule: PhoneModule = {
  id: 'email',
  title: '邮箱',
  icon: '✉️',
  order: 140,
  chrome: 'none',
  component: EmailView,
  ingest: ingestEmailContent,
  resetSource: resetEmailSource,
};

export default emailModule;
export { ingestEmailContent, resetEmailSource };
export * from './view-model';
