<script setup lang="ts">
import { computed } from 'vue';
import { phoneStore, scheduleSave } from '../../../app/store';
import { PHONE_MODULE_META } from '../../../app/shell/module-meta';
import type { ModuleId } from '../../../shared/types';
import { SMALLPHONE_VERSION } from '../version';

const toggles = computed<Record<string, boolean>>(
  () => phoneStore.state?.settings?.enabledModules ?? {},
);

const enabledCount = computed(
  () => PHONE_MODULE_META.filter(meta => toggles.value[meta.id] !== false).length,
);

const stats = computed(() => {
  const state = phoneStore.state;
  return [
    { key: 'contacts', label: '联系人', icon: '👤', value: state?.profile.contacts.length ?? 0 },
    { key: 'groups', label: '群聊', icon: '👥', value: state?.profile.groups.length ?? 0 },
    { key: 'stickers', label: '表情', icon: '🖼️', value: state?.assets.stickers.length ?? 0 },
    { key: 'backgrounds', label: '背景', icon: '🌄', value: state?.assets.backgrounds.length ?? 0 },
    { key: 'fonts', label: '字体', icon: '🔤', value: state?.assets.fonts.length ?? 0 },
    { key: 'music', label: '音乐', icon: '🎵', value: state?.assets.music.length ?? 0 },
  ];
});

function isEnabled(id: ModuleId): boolean {
  return toggles.value[id] !== false;
}

/** 修改 settings.enabledModules[id] 并 scheduleSave；首页立即响应。 */
function setEnabled(id: ModuleId, event: Event): void {
  const state = phoneStore.state;
  if (!state) return;
  const input = event.target as HTMLInputElement | null;
  const enabled = input?.checked ?? false;
  if (!state.settings || typeof state.settings !== 'object') {
    state.settings = { enabledModules: {} };
  }
  if (!state.settings.enabledModules || typeof state.settings.enabledModules !== 'object') {
    state.settings.enabledModules = {};
  }
  state.settings.enabledModules[id] = enabled;
  scheduleSave();
}
</script>

<template>
  <div class="sp-settings" data-sp-test="settings-app">
    <section class="sp-settings-section" aria-label="模块开关">
      <h3 class="sp-settings-heading">模块开关</h3>
      <p class="sp-settings-desc">
        已开启 {{ enabledCount }} / {{ PHONE_MODULE_META.length }} 个模块。关闭后首页不再显示该模块，修改会自动保存到当前角色卡。
      </p>
      <div class="sp-toggle-list" data-sp-test="module-toggles" role="group" aria-label="模块开关列表">
        <label
          v-for="meta in PHONE_MODULE_META"
          :key="meta.id"
          class="sp-toggle-row"
          :data-module-id="meta.id"
        >
          <span class="sp-toggle-icon" aria-hidden="true">{{ meta.icon }}</span>
          <span class="sp-toggle-label">{{ meta.title }}</span>
          <input
            type="checkbox"
            class="sp-toggle-input"
            :data-sp-test="'toggle-' + meta.id"
            :data-module-id="meta.id"
            :checked="isEnabled(meta.id)"
            :aria-label="'在首页显示' + meta.title"
            @change="setEnabled(meta.id, $event)"
          />
        </label>
      </div>
      <p class="sp-settings-hint">如果关闭了「设置」，可在首页底部点「重新打开设置」返回本页。</p>
    </section>

    <section class="sp-settings-section" aria-label="角色卡内置数据统计">
      <h3 class="sp-settings-heading">角色卡内置数据</h3>
      <p class="sp-settings-desc">
        旧卡内置角色 / 表情 / 美化素材的只读统计；只展示，不会在这里修改或上传。
      </p>
      <div class="sp-stat-grid" data-sp-test="builtin-stats">
        <div
          v-for="stat in stats"
          :key="stat.key"
          class="sp-stat"
          :data-sp-test="'stat-' + stat.key"
          :data-stat-key="stat.key"
        >
          <span class="sp-stat-icon" aria-hidden="true">{{ stat.icon }}</span>
          <span class="sp-stat-value">{{ stat.value }}</span>
          <span class="sp-stat-label">{{ stat.label }}</span>
        </div>
      </div>
    </section>

    <footer class="sp-settings-footer">
      <p class="sp-version" data-sp-test="version" :data-version="SMALLPHONE_VERSION">小手机 {{ SMALLPHONE_VERSION }}</p>
      <p class="sp-settings-foot-note">
        只有 AI 楼层写出的手机消息会入库；我发出的手机消息只在预发送时展开，不进入消息总账。
      </p>
    </footer>
  </div>
</template>
