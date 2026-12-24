import type { PhoneModule } from '../types';
import ForumView from './View.vue';
import { ingestForum, resetForumSource } from './ingest';

const forumModule: PhoneModule = {
  id: 'forum',
  title: '论坛',
  icon: '🗣️',
  order: 20,
  // 旧论坛自己画顶部导航（返回 / 论坛 / 帖子详情）与右下角悬浮“发表新帖”，不使用共享 header。
  chrome: 'none',
  component: ForumView,
  ingest: ingestForum,
  resetSource: resetForumSource,
};

export default forumModule;
