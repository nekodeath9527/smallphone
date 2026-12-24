<script setup lang="ts">
import { computed, watch } from 'vue';
import { openPhone, phoneStore } from './store';
import { displaySettings } from './display-settings';
import { resetLocalBubbles } from '../modules/messages/service';
import PhoneFab from './shell/PhoneFab.vue';
import PhoneShell from './shell/PhoneShell.vue';

// 角色卡 / 聊天状态被整体替换时，旧卡上未保存的本地气泡不再显示。
// （内存 outbox 不在这里清：若酒馆输入栏里还留着旧编号，仍应能展开后再发送。）
watch(
  () => phoneStore.state,
  (next, previous) => {
    if (next !== previous) resetLocalBubbles();
  },
);

// 旧版「初始化时显示手机」：状态就绪后自动打开一次；之后用户关闭就保持关闭。
// 只在本次页面加载里自动打开一次，切卡 / 保存刷新不会反复弹出打扰。
let autoOpened = false;
watch(
  () => phoneStore.ready && phoneStore.state !== null,
  ready => {
    if (!ready || autoOpened || !displaySettings.showOnInit) return;
    autoOpened = true;
    openPhone();
  },
  { immediate: true },
);

/**
 * 旧版「显示悬浮手机按钮」：新版原生扩展没有酒馆助手的脚本库按钮，悬浮入口是
 * 唯一的重新打开入口。关闭时不彻底消失，而是收缩成小圆点，避免关掉手机后打不开。
 */
const floatingCompact = computed(() => !displaySettings.showFloatingButton);
</script>

<template>
  <PhoneShell v-if="phoneStore.visible" />
  <PhoneFab v-else :compact="floatingCompact" />
</template>
