import type { PhoneModule } from '../types';
import { ingestPhoneCall, resetPhoneSource } from './ingest';
import PhoneView from './View.vue';

// 旧版电话是浅蓝整屏页面：自画返回/标题/分段标签，通话界面全屏，chrome 设为 none。
const phoneModule: PhoneModule = {
  id: 'phone',
  title: '电话',
  icon: '📞',
  order: 130,
  chrome: 'none',
  component: PhoneView,
  ingest: ingestPhoneCall,
  resetSource: resetPhoneSource,
};

export default phoneModule;
