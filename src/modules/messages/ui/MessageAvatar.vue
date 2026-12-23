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
watch(
  () => props.src,
  () => {
    broken.value = false;
  },
);

const showImage = computed(() => props.src !== '' && !broken.value);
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
  <span class="sp-avatar" :class="['sp-avatar--' + size, 'sp-avatar--c' + colorIndex]" aria-hidden="true">
    <img
      v-if="showImage"
      class="sp-avatar-img"
      :src="src"
      alt=""
      loading="lazy"
      draggable="false"
      @error="broken = true"
    />
    <span v-else class="sp-avatar-initial">{{ initial }}</span>
  </span>
</template>
