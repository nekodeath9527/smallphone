import type { PhoneModule } from '../types';
import DynamicView from './View.vue';
import { ingestDynamic, resetDynamicSource } from './ingest';

const dynamicModule: PhoneModule = {
  id: 'dynamic',
  title: '动态',
  icon: '✨',
  order: 30,
  // 旧动态界面自带顶部返回 / 标题 / 底部导航（首页 · 发现 · + · 通知 · 我的），不使用共享 header。
  chrome: 'none',
  component: DynamicView,
  ingest: ingestDynamic,
  resetSource: resetDynamicSource,
};

export default dynamicModule;
