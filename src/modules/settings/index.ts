import type { PhoneModule } from '../types';
import SettingsApp from './ui/SettingsApp.vue';

const settingsModule: PhoneModule = {
  id: 'settings',
  title: '设置',
  icon: '⚙️',
  order: 160,
  component: SettingsApp,
  chrome: 'none',
};

export default settingsModule;
