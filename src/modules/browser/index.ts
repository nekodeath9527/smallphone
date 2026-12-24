import type { PhoneModule } from '../types';
import BrowserView from './View.vue';
import { ingestBrowserContent } from './ingest';

// 旧版浏览器是整屏白色 / 浅蓝页面：自带标签页、地址栏、内容与底栏（首页/结果/收藏/关闭），chrome 设为 none。
const browserModule: PhoneModule = {
  id: 'browser',
  title: '浏览器',
  icon: '🌐',
  order: 150,
  chrome: 'none',
  component: BrowserView,
  ingest: ingestBrowserContent,
};

export default browserModule;
export { ingestBrowserContent };
export * from './view-model';
