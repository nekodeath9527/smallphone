import type { PhoneModule } from '../types';
import { ingestMusic, resetMusicSource } from './ingest';
import MusicView from './View.vue';

// 旧版音乐是深色全屏播放器（唱片 / 进度 / 控制 / 歌单 / 搜索），自画状态栏留白与返回，chrome 设为 none。
const musicModule: PhoneModule = {
  id: 'music',
  title: '音乐',
  icon: '🎵',
  order: 50,
  chrome: 'none',
  component: MusicView,
  ingest: ingestMusic,
  resetSource: resetMusicSource,
};

export default musicModule;

export { resetMusicSource };
