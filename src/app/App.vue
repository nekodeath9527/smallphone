<script setup lang="ts">
import { watch } from 'vue';
import { phoneStore } from './store';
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
</script>

<template>
  <PhoneShell v-if="phoneStore.visible" />
  <PhoneFab v-else />
</template>
