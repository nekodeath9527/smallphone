import type { PhoneModule } from '../types';
import ForumView from './View.vue';

const forumModule: PhoneModule = {
  id: 'forum',
  title: '论坛',
  icon: '🗣️',
  order: 20,
  component: ForumView,
};

export default forumModule;
