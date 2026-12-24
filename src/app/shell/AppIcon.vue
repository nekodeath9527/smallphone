<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ id: string; size?: number }>();

const sizePx = computed(() => props.size ?? 26);

/**
 * 旧 V6.19 首页用 Font Awesome 类名做图标；现在仍用无外部依赖的内联 SVG，
 * 但把旧 `fa-*` 类名保留成样式钩子，旧美化/旧 CSS 若按图标名选色仍可命中。
 */
const ICON_FA_CLASS: Record<string, string> = {
  messages: 'fa-comments',
  forum: 'fa-users',
  dynamic: 'fa-rss',
  map: 'fa-map-marked-alt',
  music: 'fa-music',
  live: 'fa-video',
  camera: 'fa-camera',
  calendar: 'fa-calendar-alt',
  diary: 'fa-book',
  utility: 'fa-toolbox',
  'message-manager': 'fa-box-archive',
  prompts: 'fa-file-lines',
  phone: 'fa-phone-alt',
  email: 'fa-envelope',
  browser: 'fa-compass',
  settings: 'fa-cog',
};
const faClass = computed(() => ICON_FA_CLASS[props.id] ?? 'fa-circle');
</script>

<template>
  <svg
    class="sp-app-svg"
    :class="['fa', 'fas', faClass]"
    :width="sizePx"
    :height="sizePx"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="id === 'messages'">
      <path d="M4 4.6h16A1.9 1.9 0 0 1 21.9 6.5v8.2a1.9 1.9 0 0 1-1.9 1.9h-7.4l-4.7 3.8v-3.8H4a1.9 1.9 0 0 1-1.9-1.9V6.5A1.9 1.9 0 0 1 4 4.6z" />
      <circle cx="8.3" cy="11.4" r="1.15" fill="rgba(0,0,0,.35)" />
      <circle cx="12" cy="11.4" r="1.15" fill="rgba(0,0,0,.35)" />
      <circle cx="15.7" cy="11.4" r="1.15" fill="rgba(0,0,0,.35)" />
    </template>
    <template v-else-if="id === 'forum'">
      <circle cx="8.2" cy="8.4" r="2.9" />
      <path d="M2.7 18.4c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5v1H2.7z" />
      <circle cx="16.2" cy="9.2" r="2.3" />
      <path d="M14.7 13.6c.5-.2 1-.3 1.5-.3 2.7 0 4.9 1.8 4.9 4.3v.9h-5.4c-.1-1.9-.9-3.5-2.1-4.6.4-.2.7-.2 1.1-.3z" />
    </template>
    <template v-else-if="id === 'dynamic'">
      <circle cx="6" cy="17.6" r="2" />
      <path d="M4 10.6a9.4 9.4 0 0 1 9.4 9.4h-2.7A6.7 6.7 0 0 0 4 13.3z" />
      <path d="M4 4.8C13 4.8 19.6 11 19.8 19.6h-2.7C16.8 12.4 11.5 7.5 4 7.5z" />
    </template>
    <template v-else-if="id === 'map'">
      <path d="M12 1.9c-3.9 0-7 3-7 6.9 0 5 7 13.3 7 13.3s7-8.3 7-13.3c0-3.9-3.1-6.9-7-6.9zm0 9.5a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2z" />
    </template>
    <template v-else-if="id === 'music'">
      <path d="M9 3.1 20 1v13.1a3.7 3.7 0 1 1-2.3-3.4V5.1L11.3 6v10.2A3.7 3.7 0 1 1 9 12.8z" />
    </template>
    <template v-else-if="id === 'live'">
      <rect x="2" y="6" width="13.4" height="12" rx="2.6" />
      <path d="M16.2 10.2 22 7v10l-5.8-3.2z" />
    </template>
    <template v-else-if="id === 'camera'">
      <path d="M8.3 5.3 9.7 3.4h4.6l1.4 1.9H20a2 2 0 0 1 2 2v11.2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.3a2 2 0 0 1 2-2z" />
      <circle cx="12" cy="12.8" r="4" fill="rgba(0,0,0,.32)" />
      <circle cx="12" cy="12.8" r="2.1" foreground="rgba(255,255,255,.85)" fill="rgba(255,255,255,.82)" />
    </template>
    <template v-else-if="id === 'calendar'">
      <rect x="3" y="4.6" width="18" height="16.4" rx="2.4" />
      <path d="M7 2.4v4.2M17 2.4v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />
      <rect x="5.6" y="7.4" width="12.8" height="3.1" rx="1" fill="rgba(0,0,0,.32)" />
      <g fill="rgba(0,0,0,.32)">
        <rect x="6.4" y="12.3" width="2.6" height="2.4" rx=".5" />
        <rect x="10.7" y="12.3" width="2.6" height="2.4" rx=".5" />
        <rect x="15" y="12.3" width="2.6" height="2.4" rx=".5" />
        <rect x="6.4" y="16.1" width="2.6" height="2.4" rx=".5" />
        <rect x="10.7" y="16.1" width="2.6" height="2.4" rx=".5" />
      </g>
    </template>
    <template v-else-if="id === 'diary'">
      <path d="M5 3.2h12.2A1.8 1.8 0 0 1 19 5v15.8H6.8A1.8 1.8 0 0 1 5 19z" />
      <path d="M3.8 4.4h1.6v16h-1.6z" fill="rgba(0,0,0,.28)" />
      <g fill="rgba(0,0,0,.32)">
        <rect x="8.1" y="7.6" width="8.2" height="1.4" rx=".7" />
        <rect x="8.1" y="10.7" width="8.2" height="1.4" rx=".7" />
        <rect x="8.1" y="13.8" width="5.6" height="1.4" rx=".7" />
      </g>
    </template>
    <template v-else-if="id === 'utility'">
      <rect x="2.4" y="7.6" width="19.2" height="12.6" rx="2.4" />
      <path d="M8.2 7.6V6a2.2 2.2 0 0 1 2.2-2.2h3.2A2.2 2.2 0 0 1 15.8 6v1.6h-2.3V6.3h-3v1.3z" />
      <rect x="2.4" y="11.6" width="19.2" height="2.4" fill="rgba(0,0,0,.32)" />
      <rect x="10.4" y="11" width="3.2" height="3.6" rx=".8" fill="rgba(255,255,255,.85)" />
    </template>
    <template v-else-if="id === 'message-manager'">
      <path d="M3 5.3A1.9 1.9 0 0 1 4.9 3.4h14.2A1.9 1.9 0 0 1 21 5.3V8H3z" />
      <path d="M3.8 9.6h16.4v9.1A1.9 1.9 0 0 1 18.3 20.6H5.7a1.9 1.9 0 0 1-1.9-1.9z" />
      <rect x="8.6" y="12" width="6.8" height="1.8" rx=".9" fill="rgba(255,255,255,.85)" />
    </template>
    <template v-else-if="id === 'prompts'">
      <path d="M6 2.6h8.1l4.9 4.9v13.9H6z" />
      <path d="M14 2.8v5h4.8z" fill="rgba(0,0,0,.3)" />
      <g fill="rgba(0,0,0,.32)">
        <rect x="8.6" y="11.2" width="7" height="1.5" rx=".7" />
        <rect x="8.6" y="14.4" width="7" height="1.5" rx=".7" />
        <rect x="8.6" y="17.6" width="4.6" height="1.5" rx=".7" />
      </g>
    </template>
    <template v-else-if="id === 'phone'">
      <path d="M6.6 2.6a2.2 2.2 0 0 1 2.6.8l1.6 2.8a2.1 2.1 0 0 1-.3 2.6l-1.3 1.2c.7 1.6 2.1 3.1 3.7 3.9l1.3-1.1a2.1 2.1 0 0 1 2.6-.2l2.7 1.7c1 .7 1.2 2.1.4 3.1l-1.2 1.4c-.8 1-2.2 1.5-3.5 1.2C9 18.6 5.4 15.1 3.4 9.5 3 8.3 3.4 7 4.4 6.1z" />
    </template>
    <template v-else-if="id === 'email'">
      <rect x="2.2" y="4.8" width="19.6" height="14.4" rx="2.3" />
      <path d="M3.5 6.4 12 12.6l8.5-6.2" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
    </template>
    <template v-else-if="id === 'browser'">
      <circle cx="12" cy="12" r="9.6" />
      <path d="M15.6 8.4 13.4 13.4 8.4 15.6l2.2-5z" fill="rgba(255,255,255,.9)" />
      <circle cx="12" cy="12" r="1.2" fill="rgba(0,0,0,.35)" />
    </template>
    <template v-else-if="id === 'settings'">
      <path d="M10.3 2.3h3.4l.6 2.5c.5.15.95.35 1.4.6l2.35-1.05 2.4 2.4-1.05 2.35c.25.45.45.9.6 1.4l2.5.6v3.4l-2.5.6c-.15.5-.35.95-.6 1.4l1.05 2.35-2.4 2.4-2.35-1.05c-.45.25-.9.45-1.4.6l-.6 2.5h-3.4l-.6-2.5c-.5-.15-.95-.35-1.4-.6l-2.35 1.05-2.4-2.4 1.05-2.35c-.25-.45-.45-.9-.6-1.4l-2.5-.6v-3.4l2.5-.6c.15-.5.35-.95.6-1.4L4.15 6.75l2.4-2.4 2.35 1.05c.45-.25.9-.45 1.4-.6z" />
      <circle cx="12" cy="12" r="3.4" fill="rgba(0,0,0,.34)" />
    </template>
    <template v-else>
      <rect x="4" y="4" width="16" height="16" rx="4" />
    </template>
  </svg>
</template>
