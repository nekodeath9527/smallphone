<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    src?: string;
    name?: string;
    size?: 'sm' | 'md' | 'lg';
  }>(),
  { src: '', name: '', size: 'md' },
);

const broken = ref(false);
const loaded = ref(false);
watch(
  () => props.src,
  () => {
    broken.value = false;
    loaded.value = false;
  },
);

const showImage = computed(() => props.src !== '' && !broken.value);
/** 图片没加载成功（加载中/失败/地址为空）时先显示首字，避免头像是一片空白。 */
const showInitial = computed(() => !showImage.value || !loaded.value);
const initial = computed(() => {
  const chars = Array.from((props.name ?? '').trim());
  return chars[0] ?? '?';
});
const colorIndex = computed(() => {
  let hash = 0;
  for (const char of props.name ?? '') {
    hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  }
  return hash % 6;
});
</script>

<template>
  <span class="sp-avatar avatar-wrapper" :class="['sp-avatar--' + size, 'sp-avatar--c' + colorIndex]" aria-hidden="true">
    <span v-if="showInitial" class="sp-avatar-initial">{{ initial }}</span>
    <img
      v-if="showImage"
      v-show="loaded"
      class="sp-avatar-img avatar"
      :src="src"
      alt=""
      loading="lazy"
      draggable="false"
      @load="loaded = true"
      @error="broken = true"
    />
  </span>
</template>
