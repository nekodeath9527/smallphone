<script setup lang="ts">
/**
 * 本地场景画面：纯内联 SVG + CSS 渐变 / 滤镜 / 颗粒，不加载任何外部图片。
 * 取景框、相册缩略图、详情大图都复用这个组件，因此成片和取景框完全一致。
 *
 * - zoom：真实缩放场景层（0.5x 广角 / 1x / 2x / 5x 特写）
 * - lens：front 时镜像（scaleX(-1)）
 * - filter：真实 CSS filter + 色调叠加 / 颗粒（黑白、暖阳、清冷、胶片、原图）
 */
import { computed } from 'vue';
import {
  coerceCameraFilter,
  coerceCameraLens,
  coerceCameraScene,
  coerceCameraZoom,
  filterCss,
  filterTint,
  getSceneMeta,
  zoomScale,
  type CameraFilter,
  type CameraLens,
  type CameraPalette,
  type CameraSceneId,
} from './view-model';

const props = withDefaults(
  defineProps<{
    scene?: string;
    zoom?: number;
    filter?: string;
    lens?: string;
    palette?: Partial<CameraPalette> | null;
    raw?: boolean;
  }>(),
  { scene: 'campus-dusk', zoom: 1, filter: 'original', lens: 'rear', palette: null, raw: false },
);

const uid = `sa${Math.random().toString(36).slice(2, 9)}`;
const gid = (name: string): string => `${uid}-${name}`;
const url = (name: string): string => `url(#${uid}-${name})`;
const hex = /^#[0-9a-fA-F]{3,8}$/;

const sceneId = computed<CameraSceneId>(() => coerceCameraScene(props.scene));
const activeFilter = computed<CameraFilter>(() => coerceCameraFilter(props.filter));
const activeLens = computed<CameraLens>(() => coerceCameraLens(props.lens));
const activeZoom = computed(() => coerceCameraZoom(props.zoom, 1));

const palette = computed<CameraPalette>(() => {
  const base = getSceneMeta(sceneId.value).palette;
  const custom = props.palette;
  if (!custom || typeof custom !== 'object') return base;
  const pick = (key: keyof CameraPalette): string => {
    const value = (custom as Record<string, unknown>)[key];
    return typeof value === 'string' && hex.test(value) ? value : base[key];
  };
  return { skyTop: pick('skyTop'), skyBottom: pick('skyBottom'), accent: pick('accent'), glow: pick('glow'), ground: pick('ground') };
});

const rootStyle = computed<Record<string, string>>(() => ({
  background: `radial-gradient(120% 90% at 50% 42%, ${palette.value.skyBottom} 0%, ${palette.value.skyTop} 62%, ${palette.value.ground} 100%)`,
}));

const layerStyle = computed<Record<string, string>>(() => ({
  filter: filterCss(activeFilter.value),
  transform: `scaleX(${activeLens.value === 'front' ? -1 : 1}) scale(${zoomScale(activeZoom.value)})`,
}));

const tint = computed(() => filterTint(activeFilter.value));
const tintStyle = computed<Record<string, string> | null>(() => (tint.value
  ? { background: tint.value.background, mixBlendMode: tint.value.mix }
  : null));

// ---- 程序化生成的书脊 / 窗灯，减少手写坐标 ----
interface BookSpine { x: number; y: number; w: number; h: number; color: string; opacity: number }
const BOOK_COLORS = ['#c46a4d', '#d9a659', '#6d907b', '#8a70aa', '#e0c18a', '#b75660', '#4f7f9a', '#a5794c', '#df8e6b', '#638a68', '#caa46e'];
function buildBooks(xStart: number, xEnd: number, shelfTops: number[]): BookSpine[] {
  const out: BookSpine[] = [];
  let seed = 11;
  const rand = (): number => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (const shelf of shelfTops) {
    let x = xStart;
    while (x < xEnd - 4) {
      const w = 5 + Math.floor(rand() * 5);
      if (x + w > xEnd) break;
      const h = 22 + Math.floor(rand() * 14);
      out.push({
        x,
        y: shelf - h,
        w: w - 1,
        h,
        color: BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)]!,
        opacity: 0.62 + rand() * 0.35,
      });
      x += w;
    }
  }
  return out;
}
const leftBooks: BookSpine[] = buildBooks(16, 106, [96, 144, 192, 240, 288]);
const rightBooks: BookSpine[] = buildBooks(256, 346, [96, 144, 192, 240, 288]);
const lowerBooks: BookSpine[] = buildBooks(28, 100, [382]);

const campusLit: Array<[number, number, number]> = [
  [56, 236, 0.85], [74, 236, 0.45], [92, 236, 0.9], [110, 236, 0.35], [128, 236, 0.72],
  [226, 236, 0.7], [244, 236, 0.92], [262, 236, 0.42],
  [56, 262, 0.38], [74, 262, 0.86], [92, 262, 0.56], [110, 262, 0.92], [128, 262, 0.32],
  [226, 262, 0.5], [244, 262, 0.82], [262, 262, 0.36],
  [56, 288, 0.8], [74, 288, 0.46], [92, 288, 0.9], [110, 288, 0.58],
  [226, 288, 0.74], [244, 288, 0.4], [262, 288, 0.86],
  [164, 224, 0.8], [190, 224, 0.62],
  [164, 252, 0.5], [190, 252, 0.82],
  [164, 280, 0.86], [190, 280, 0.5],
  [164, 308, 0.6], [190, 308, 0.84],
];

const roofLights: Array<{ x: number; y: number; c: string; o: number }> = [
  { x: 16, y: 276, c: '#ffcf7a', o: 0.75 }, { x: 42, y: 290, c: '#ffcf7a', o: 0.5 },
  { x: 52, y: 272, c: '#ff8fbd', o: 0.85 }, { x: 86, y: 286, c: '#8fe3ff', o: 0.72 },
  { x: 120, y: 262, c: '#ffcf7a', o: 0.55 }, { x: 136, y: 282, c: '#ff9edb', o: 0.7 },
  { x: 158, y: 274, c: '#8fe3ff', o: 0.5 }, { x: 190, y: 286, c: '#ffcf7a', o: 0.8 },
  { x: 212, y: 266, c: '#ff9edb', o: 0.55 }, { x: 246, y: 282, c: '#8fe3ff', o: 0.7 },
  { x: 276, y: 272, c: '#ffcf7a', o: 0.86 }, { x: 300, y: 290, c: '#ffcf7a', o: 0.5 },
  { x: 322, y: 270, c: '#ff8fbd', o: 0.7 }, { x: 344, y: 282, c: '#8fe3ff', o: 0.6 },
];
</script>

<template>
  <div
    class="scene-art"
    :data-scene="sceneId"
    :data-filter="activeFilter"
    :data-lens="activeLens"
    :data-zoom="activeZoom"
    :style="rootStyle"
    aria-hidden="true"
  >
    <div class="scene-art__layer" :style="layerStyle">
      <svg class="scene-art__svg" viewBox="0 0 360 420" preserveAspectRatio="xMidYMid slice" focusable="false">
        <!-- ================= 校园暮色 ================= -->
        <g v-if="sceneId === 'campus-dusk'">
          <defs>
            <linearGradient :id="gid('cd-sky')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#141134" /><stop offset="34%" stop-color="#3a2352" />
              <stop offset="62%" stop-color="#8a3f5c" /><stop offset="82%" stop-color="#d86c58" />
              <stop offset="100%" stop-color="#f6a76c" />
            </linearGradient>
            <radialGradient :id="gid('cd-sun')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff2cf" stop-opacity="0.96" />
              <stop offset="42%" stop-color="#ffb066" stop-opacity="0.5" />
              <stop offset="100%" stop-color="#ffb066" stop-opacity="0" />
            </radialGradient>
            <linearGradient :id="gid('cd-ground')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2a2038" /><stop offset="100%" stop-color="#08070f" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="420" :fill="url('cd-sky')" />
          <circle cx="44" cy="38" r="1.5" fill="#fff" opacity="0.75" />
          <circle cx="96" cy="60" r="1.1" fill="#fff" opacity="0.55" />
          <circle cx="160" cy="86" r="1" fill="#fff" opacity="0.45" />
          <circle cx="232" cy="26" r="1.3" fill="#fff" opacity="0.6" />
          <circle cx="306" cy="48" r="1.4" fill="#fff" opacity="0.65" />
          <circle cx="330" cy="104" r="1.1" fill="#fff" opacity="0.5" />
          <circle cx="70" cy="128" r="0.9" fill="#ffe6c4" opacity="0.5" />
          <circle cx="250" cy="272" r="118" :fill="url('cd-sun')" />
          <circle cx="250" cy="272" r="30" fill="#ffe7bd" />
          <ellipse cx="88" cy="182" rx="64" ry="9" fill="#f3a58e" opacity="0.34" />
          <ellipse cx="118" cy="197" rx="42" ry="6" fill="#ffc2a6" opacity="0.24" />
          <ellipse cx="292" cy="152" rx="50" ry="7" fill="#ffb28e" opacity="0.3" />
          <ellipse cx="58" cy="142" rx="38" ry="5" fill="#d28da0" opacity="0.22" />
          <path d="M148 148q6-6 12 0M160 148q6-6 12 0M196 122q5-5 10 0M206 122q5-5 10 0" fill="none" stroke="#2a1a2e" stroke-width="2" stroke-linecap="round" opacity="0.75" />
          <path d="M0 304Q46 272 108 288T210 284T302 270T360 288L360 420L0 420Z" fill="#2b2244" opacity="0.82" />
          <!-- 教学楼 -->
          <rect x="42" y="220" width="244" height="128" fill="#181327" />
          <rect x="42" y="216" width="244" height="8" fill="#221a36" />
          <rect x="156" y="150" width="54" height="198" fill="#1a1430" />
          <rect x="156" y="150" width="4" height="198" fill="#2b2145" />
          <rect x="206" y="150" width="4" height="198" fill="#100c20" />
          <path d="M150 152L183 114L216 152Z" fill="#100d1e" />
          <rect x="181" y="86" width="4" height="30" fill="#100d1e" />
          <circle cx="183" cy="190" r="14" fill="#ffe3a8" opacity="0.94" />
          <circle cx="183" cy="190" r="14" fill="none" stroke="#7d5643" stroke-width="2.4" />
          <path d="M183 190v-8M183 190l6 4" fill="none" stroke="#493225" stroke-width="2.2" stroke-linecap="round" />
          <!-- 亮灯的窗 -->
          <rect v-for="(w, i) in campusLit" :key="'cw' + i" :x="w[0]" :y="w[1]" width="11" height="14" rx="1" fill="#ffcf89" :opacity="w[2]" />
          <rect x="158" y="222" width="0" height="0" />
          <rect x="126" y="328" width="6" height="20" fill="#3a2d48" />
          <rect x="44" y="346" width="240" height="3" fill="#0f0c1b" />
          <rect x="176" y="318" width="22" height="30" rx="3" fill="#0d0a17" />
          <rect x="170" y="314" width="34" height="5" rx="2" fill="#3a2f4d" />
          <!-- 前景树与路灯 -->
          <rect x="24" y="336" width="7" height="76" fill="#0a0813" />
          <circle cx="28" cy="322" r="28" fill="#0d0a17" /><circle cx="10" cy="346" r="20" fill="#0d0a17" /><circle cx="46" cy="344" r="18" fill="#0c0915" />
          <rect x="328" y="334" width="7" height="80" fill="#0a0813" />
          <circle cx="332" cy="318" r="27" fill="#0d0a17" /><circle cx="350" cy="342" r="19" fill="#0c0915" /><circle cx="312" cy="344" r="17" fill="#0d0a17" />
          <rect x="0" y="336" width="360" height="84" :fill="url('cd-ground')" />
          <path d="M150 420L174 342L200 342L236 420Z" fill="#2b2238" opacity="0.82" />
          <path d="M164 408L178 350M216 408L198 350" stroke="#433658" stroke-width="1.4" opacity="0.55" />
          <rect x="66" y="352" width="3" height="40" fill="#0a0813" />
          <circle cx="67.5" cy="350" r="5" fill="#ffd38f" />
          <circle cx="67.5" cy="350" r="22" fill="#ffb35c" opacity="0.16" />
          <rect x="300" y="352" width="3" height="40" fill="#0a0813" />
          <circle cx="301.5" cy="350" r="5" fill="#ffd38f" />
          <circle cx="301.5" cy="350" r="22" fill="#ffb35c" opacity="0.16" />
          <path d="M8 420q5-16 8-2q4-14 7-1M332 420q5-16 8-2q4-14 7-1M342 420q3-10 5-1" fill="#06050c" />
        </g>

        <!-- ================= 教室 ================= -->
        <g v-else-if="sceneId === 'classroom'">
          <defs>
            <linearGradient :id="gid('cr-wall')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2a1c1e" /><stop offset="55%" stop-color="#4a2e26" /><stop offset="100%" stop-color="#231715" />
            </linearGradient>
            <linearGradient :id="gid('cr-sky')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffb27a" /><stop offset="55%" stop-color="#ffd6a2" /><stop offset="100%" stop-color="#ffe9c5" />
            </linearGradient>
            <radialGradient :id="gid('cr-lamp')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffe0a6" stop-opacity="0.75" /><stop offset="100%" stop-color="#ffe0a6" stop-opacity="0" />
            </radialGradient>
            <clipPath :id="gid('cr-winL')"><rect x="20" y="60" width="116" height="196" /></clipPath>
            <clipPath :id="gid('cr-winR')"><rect x="240" y="60" width="104" height="190" /></clipPath>
            <linearGradient :id="gid('cr-floor')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2a1a17" /><stop offset="100%" stop-color="#120c0c" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="420" :fill="url('cr-wall')" />
          <!-- 窗与窗外的晚霞 -->
          <g :clip-path="url('cr-winL')">
            <rect x="20" y="60" width="116" height="196" :fill="url('cr-sky')" />
            <circle cx="90" cy="178" r="22" fill="#ffe3ae" opacity="0.9" />
            <circle cx="42" cy="238" r="30" fill="#3a2622" /><circle cx="72" cy="226" r="22" fill="#3a2622" /><circle cx="24" cy="252" r="16" fill="#2e1e1c" />
            <path d="M88 200h56v56H88z" fill="#c58b62" opacity="0.32" />
          </g>
          <rect x="20" y="60" width="116" height="196" fill="none" stroke="#1a1214" stroke-width="9" />
          <path d="M78 60v196M20 136h116M20 214h116" stroke="#1a1214" stroke-width="5" />
          <g :clip-path="url('cr-winR')">
            <rect x="240" y="60" width="104" height="190" :fill="url('cr-sky')" />
            <circle cx="318" cy="190" r="20" fill="#ffe3ae" opacity="0.85" />
            <circle cx="262" cy="234" r="28" fill="#3a2622" /><circle cx="296" cy="244" r="20" fill="#3a2622" />
          </g>
          <rect x="240" y="60" width="104" height="190" fill="none" stroke="#1a1214" stroke-width="9" />
          <path d="M292 60v190M240 140h104M240 208h104" stroke="#1a1214" stroke-width="5" />
          <!-- 黑板、时钟 -->
          <rect x="146" y="94" width="98" height="106" rx="4" fill="#1d3b36" stroke="#6d4c37" stroke-width="5" />
          <path d="M158 114h38M158 128h62M170 146h48" stroke="#ece4cf" stroke-width="2.4" stroke-linecap="round" opacity="0.5" />
          <circle cx="216" cy="152" r="9" fill="none" stroke="#ece4cf" stroke-width="2" opacity="0.55" />
          <path d="M216 143v-5M216 161v5M207 152h-5M225 152h5M210 146l-3-3M222 158l3 3M222 146l3-3M210 158l-3 3" stroke="#ece4cf" stroke-width="1.8" stroke-linecap="round" opacity="0.5" />
          <path d="M182 178c-5-6-13-1-9 5 2 3 6 5 9 8 3-3 7-5 9-8 4-6-4-11-9-5z" fill="#f0b3a0" opacity="0.62" />
          <rect x="162" y="202" width="66" height="5" rx="2" fill="#6d4c37" />
          <circle cx="195" cy="72" r="12" fill="#f3e7d0" stroke="#6d4c37" stroke-width="3" />
          <path d="M195 72v-6M195 72l4 3" stroke="#493225" stroke-width="2" stroke-linecap="round" />
          <!-- 吊灯与光束 -->
          <path d="M106 0v76M264 0v58" stroke="#1a1214" stroke-width="2.4" />
          <circle cx="106" cy="84" r="11" fill="#ffd38a" /><circle cx="106" cy="84" r="48" :fill="url('cr-lamp')" />
          <circle cx="264" cy="66" r="9" fill="#ffd38a" /><circle cx="264" cy="66" r="40" :fill="url('cr-lamp')" />
          <path d="M20 60h116L226 420H64Z" fill="#ffd7a0" opacity="0.1" />
          <path d="M240 60h104L316 420H210Z" fill="#ffd7a0" opacity="0.08" />
          <!-- 地面与课桌椅 -->
          <rect x="0" y="322" width="360" height="98" :fill="url('cr-floor')" />
          <path d="M0 356h360M0 386h360" stroke="#3a2420" stroke-width="1.4" opacity="0.6" />
          <!-- 讲台 -->
          <rect x="132" y="300" width="100" height="54" rx="4" fill="#2b1a16" />
          <rect x="126" y="296" width="112" height="8" rx="3" fill="#7a4f39" />
          <rect x="165" y="284" width="34" height="12" rx="2" fill="#e7d7b8" />
          <path d="M182 284v12" stroke="#b6a586" stroke-width="1.4" />
          <!-- 后排课桌 -->
          <g fill="#4a3029">
            <rect x="48" y="312" width="50" height="7" rx="2" fill="#9a6d50" /><rect x="54" y="319" width="4" height="22" fill="#3a2620" /><rect x="88" y="319" width="4" height="22" fill="#3a2620" />
            <rect x="248" y="312" width="50" height="7" rx="2" fill="#9a6d50" /><rect x="254" y="319" width="4" height="22" fill="#3a2620" /><rect x="288" y="319" width="4" height="22" fill="#3a2620" />
          </g>
          <!-- 前排课桌（左右） -->
          <g>
            <rect x="24" y="352" width="92" height="11" rx="3" fill="#a97a5c" />
            <rect x="32" y="363" width="5" height="48" fill="#3d2822" /><rect x="102" y="363" width="5" height="48" fill="#3d2822" />
            <rect x="46" y="326" width="32" height="28" rx="8" fill="#583a30" />
            <rect x="244" y="352" width="92" height="11" rx="3" fill="#a97a5c" />
            <rect x="252" y="363" width="5" height="48" fill="#3d2822" /><rect x="322" y="363" width="5" height="48" fill="#3d2822" />
            <rect x="266" y="326" width="32" height="28" rx="8" fill="#583a30" />
          </g>
          <g fill="#ffe1ac">
            <circle cx="120" cy="140" r="1.6" opacity="0.5" /><circle cx="146" cy="192" r="1.2" opacity="0.4" /><circle cx="222" cy="124" r="1.5" opacity="0.45" />
            <circle cx="284" cy="160" r="1.4" opacity="0.45" /><circle cx="186" cy="232" r="1.3" opacity="0.35" /><circle cx="64" cy="176" r="1.2" opacity="0.4" />
            <circle cx="308" cy="272" r="1.5" opacity="0.35" /><circle cx="240" cy="280" r="1.2" opacity="0.3" />
          </g>
        </g>

        <!-- ================= 操场 ================= -->
        <g v-else-if="sceneId === 'playground'">
          <defs>
            <linearGradient :id="gid('pg-sky')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0c1f38" /><stop offset="48%" stop-color="#27567a" />
              <stop offset="78%" stop-color="#d98b63" /><stop offset="100%" stop-color="#f8c28a" />
            </linearGradient>
            <radialGradient :id="gid('pg-sun')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffe4b5" stop-opacity="0.95" /><stop offset="100%" stop-color="#ffb06a" stop-opacity="0" />
            </radialGradient>
            <radialGradient :id="gid('pg-lamp')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff4c8" stop-opacity="0.9" /><stop offset="100%" stop-color="#fff4c8" stop-opacity="0" />
            </radialGradient>
            <linearGradient :id="gid('pg-ground')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#12251f" /><stop offset="100%" stop-color="#060d0c" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="420" :fill="url('pg-sky')" />
          <circle cx="64" cy="248" r="72" :fill="url('pg-sun')" />
          <circle cx="64" cy="248" r="24" fill="#ffddb0" />
          <ellipse cx="252" cy="112" rx="70" ry="8" fill="#e8b29a" opacity="0.28" />
          <ellipse cx="110" cy="74" rx="52" ry="6" fill="#9fb4cc" opacity="0.22" />
          <path d="M0 284Q60 260 120 274T240 268T360 280L360 330L0 330Z" fill="#153040" opacity="0.9" />
          <!-- 远处教学楼 -->
          <rect x="252" y="240" width="98" height="52" fill="#0e2231" />
          <rect x="280" y="222" width="38" height="70" fill="#0d1f2d" />
          <path d="M276 224L299 204L322 224Z" fill="#0b1a26" />
          <g fill="#ffcf85">
            <rect x="260" y="250" width="6" height="8" opacity="0.75" /><rect x="274" y="250" width="6" height="8" opacity="0.4" /><rect x="288" y="250" width="6" height="8" opacity="0.8" />
            <rect x="302" y="250" width="6" height="8" opacity="0.5" /><rect x="316" y="250" width="6" height="8" opacity="0.7" /><rect x="330" y="250" width="6" height="8" opacity="0.35" />
            <rect x="260" y="268" width="6" height="8" opacity="0.4" /><rect x="274" y="268" width="6" height="8" opacity="0.75" /><rect x="316" y="268" width="6" height="8" opacity="0.6" />
            <rect x="330" y="268" width="6" height="8" opacity="0.8" />
          </g>
          <!-- 树线 -->
          <g fill="#0c2322">
            <circle cx="18" cy="284" r="24" /><circle cx="46" cy="278" r="20" /><circle cx="72" cy="288" r="16" />
            <circle cx="154" cy="280" r="20" /><circle cx="180" cy="286" r="15" /><circle cx="226" cy="284" r="18" />
          </g>
          <!-- 照明灯杆 -->
          <path d="M322 286V154M304 154h36" stroke="#0a1a22" stroke-width="4" fill="none" />
          <circle cx="322" cy="154" r="44" :fill="url('pg-lamp')" />
          <rect x="302" y="144" width="10" height="8" rx="2" fill="#fff3c4" /><rect x="316" y="144" width="10" height="8" rx="2" fill="#fff3c4" /><rect x="330" y="144" width="10" height="8" rx="2" fill="#fff3c4" />
          <!-- 跑道与球场 -->
          <ellipse cx="180" cy="348" rx="196" ry="108" fill="#a94b3c" />
          <ellipse cx="180" cy="348" rx="188" ry="101" fill="none" stroke="#ffe8d2" stroke-width="1.4" opacity="0.5" />
          <ellipse cx="180" cy="348" rx="176" ry="91" fill="none" stroke="#ffe8d2" stroke-width="1.2" opacity="0.38" />
          <ellipse cx="180" cy="348" rx="164" ry="82" fill="#18523e" />
          <ellipse cx="180" cy="348" rx="148" ry="70" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.35" />
          <circle cx="180" cy="348" r="35" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.35" />
          <path d="M180 266v164" stroke="#fff" stroke-width="1.4" opacity="0.28" />
          <!-- 球门 -->
          <g fill="none" stroke="#f5f1e2" stroke-width="4" stroke-linecap="round">
            <path d="M262 320v42M328 320v42M262 320h66" />
          </g>
          <g fill="none" stroke="#f5f1e2" stroke-width="1" opacity="0.42">
            <path d="M274 320v42M286 320v42M298 320v42M310 320v42M262 334h66M262 348h66" />
          </g>
          <rect x="0" y="392" width="360" height="28" :fill="url('pg-ground')" />
          <g fill="#071310">
            <circle cx="-6" cy="412" r="62" /><circle cx="30" cy="404" r="40" /><circle cx="362" cy="416" r="56" /><circle cx="334" cy="408" r="36" />
          </g>
          <circle cx="262" cy="392" r="4" fill="#f3e6c8" opacity="0.85" />
        </g>

        <!-- ================= 图书馆 ================= -->
        <g v-else-if="sceneId === 'library'">
          <defs>
            <linearGradient :id="gid('lb-wall')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#1b110d" /><stop offset="60%" stop-color="#432819" /><stop offset="100%" stop-color="#21130e" />
            </linearGradient>
            <linearGradient :id="gid('lb-night')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0a1630" /><stop offset="60%" stop-color="#203a66" /><stop offset="100%" stop-color="#40608c" />
            </linearGradient>
            <radialGradient :id="gid('lb-lamp')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffd58c" stop-opacity="0.8" /><stop offset="100%" stop-color="#ffd58c" stop-opacity="0" />
            </radialGradient>
            <radialGradient :id="gid('lb-table')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffcf86" stop-opacity="0.42" /><stop offset="100%" stop-color="#ffcf86" stop-opacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="360" height="420" :fill="url('lb-wall')" />
          <!-- 拱窗 -->
          <path d="M138 300V190Q138 122 180 112Q222 122 222 190V300Z" :fill="url('lb-night')" />
          <circle cx="204" cy="162" r="9" fill="#f6eccb" />
          <circle cx="62" cy="62" r="30" fill="#ffd58c" opacity="0.05" />
          <circle cx="52" cy="42" r="1.2" fill="#fff" opacity="0.65" /><circle cx="68" cy="70" r="1" fill="#fff" opacity="0.5" /><circle cx="214" cy="140" r="1" fill="#fff" opacity="0.6" />
          <path d="M138 300V190Q138 122 180 112Q222 122 222 190V300" fill="none" stroke="#5c3a26" stroke-width="6" />
          <path d="M180 114v186M138 200h84" stroke="#5c3a26" stroke-width="4" />
          <rect x="126" y="296" width="108" height="9" rx="2" fill="#5c3a26" />
          <path d="M124 110Q146 160 132 302L124 302V108Z" fill="#6b322c" opacity="0.92" />
          <path d="M236 110Q214 160 228 302L236 302V108Z" fill="#6b322c" opacity="0.92" />
          <!-- 左右书架 -->
          <rect x="6" y="46" width="108" height="290" rx="3" fill="#2a1811" stroke="#5a3825" stroke-width="4" />
          <rect x="246" y="46" width="108" height="290" rx="3" fill="#2a1811" stroke="#5a3825" stroke-width="4" />
          <path d="M6 96h108M6 144h108M6 192h108M6 240h108M6 288h108M246 96h108M246 144h108M246 192h108M246 240h108M246 288h108" stroke="#5a3825" stroke-width="5" />
          <rect v-for="(b, i) in leftBooks" :key="'lb' + i" :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="1" :fill="b.color" :opacity="b.opacity" />
          <rect v-for="(b, i) in rightBooks" :key="'rb' + i" :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="1" :fill="b.color" :opacity="b.opacity" />
          <rect x="6" y="330" width="108" height="16" fill="#3a2418" /><rect x="246" y="330" width="108" height="16" fill="#3a2418" />
          <path d="M0 420V344L118 330V420ZM360 420V344L242 330V420Z" fill="#1c110c" />
          <!-- 吊灯 -->
          <path d="M180 0v86" stroke="#17100c" stroke-width="2.4" />
          <path d="M162 96Q180 76 198 96Z" fill="#ffd18a" /><circle cx="180" cy="100" r="46" :fill="url('lb-lamp')" />
          <!-- 地面 -->
          <rect x="0" y="330" width="360" height="90" fill="#170e0a" />
          <path d="M0 360h360M0 392h360M120 330l-40 90M240 330l40 90" stroke="#3a2418" stroke-width="1.4" opacity="0.7" />
          <!-- 阅览桌 -->
          <circle cx="180" cy="370" r="110" :fill="url('lb-table')" />
          <rect x="78" y="360" width="204" height="13" rx="4" fill="#6c432d" />
          <rect x="88" y="373" width="7" height="47" fill="#3a2419" /><rect x="266" y="373" width="7" height="47" fill="#3a2419" />
          <!-- 摊开的书 -->
          <path d="M144 350Q162 340 180 350Q198 340 216 350L216 360Q198 351 180 360Q162 351 144 360Z" fill="#f3e5c4" />
          <path d="M180 350v10" stroke="#b9a37d" stroke-width="1.6" />
          <path d="M150 351q12-5 25 0M185 351q13-5 25 0" fill="none" stroke="#9c8865" stroke-width="1.2" opacity="0.7" />
          <!-- 绿罩台灯 -->
          <path d="M112 360V338" stroke="#b98b3a" stroke-width="3" />
          <ellipse cx="112" cy="361" rx="12" ry="3.4" fill="#b98b3a" />
          <path d="M96 338Q112 318 128 338Z" fill="#2f8b68" />
          <circle cx="112" cy="344" r="32" :fill="url('lb-lamp')" />
          <!-- 书堆 -->
          <rect x="232" y="350" width="38" height="8" rx="2" fill="#b75660" /><rect x="236" y="342" width="32" height="8" rx="2" fill="#d9a659" /><rect x="234" y="334" width="28" height="8" rx="2" fill="#5b8b7a" />
          <!-- 近景书脊 -->
          <rect v-for="(b, i) in lowerBooks" :key="'low' + i" :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="1" :fill="b.color" :opacity="b.opacity * 0.8" />
          <g fill="#ffe0a6">
            <circle cx="138" cy="140" r="1.4" opacity="0.45" /><circle cx="206" cy="200" r="1.2" opacity="0.4" /><circle cx="170" cy="256" r="1.5" opacity="0.32" />
            <circle cx="238" cy="152" r="1.1" opacity="0.35" /><circle cx="112" cy="208" r="1.2" opacity="0.35" />
          </g>
        </g>

        <!-- ================= 天台夜色 ================= -->
        <g v-else>
          <defs>
            <linearGradient :id="gid('rf-sky')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#040615" /><stop offset="42%" stop-color="#0c1736" />
              <stop offset="78%" stop-color="#25214f" /><stop offset="100%" stop-color="#3b2c66" />
            </linearGradient>
            <radialGradient :id="gid('rf-moon')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fff6da" stop-opacity="0.92" /><stop offset="38%" stop-color="#bfd1ff" stop-opacity="0.35" /><stop offset="100%" stop-color="#bfd1ff" stop-opacity="0" />
            </radialGradient>
            <radialGradient :id="gid('rf-neon')" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ff8fcf" stop-opacity="0.32" /><stop offset="100%" stop-color="#ff8fcf" stop-opacity="0" />
            </radialGradient>
            <linearGradient :id="gid('rf-fg')" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#101327" /><stop offset="100%" stop-color="#04060f" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="360" height="420" :fill="url('rf-sky')" />
          <g fill="#fff">
            <circle cx="28" cy="30" r="1.3" opacity="0.8" /><circle cx="72" cy="56" r="1" opacity="0.6" /><circle cx="112" cy="24" r="1.4" opacity="0.85" />
            <circle cx="152" cy="68" r="0.9" opacity="0.5" /><circle cx="200" cy="36" r="1.2" opacity="0.7" /><circle cx="228" cy="104" r="1" opacity="0.6" />
            <circle cx="346" cy="40" r="1.3" opacity="0.75" /><circle cx="312" cy="140" r="0.9" opacity="0.5" /><circle cx="60" cy="120" r="1" opacity="0.55" />
            <circle cx="16" cy="164" r="1.2" opacity="0.5" /><circle cx="132" cy="132" r="0.8" opacity="0.45" /><circle cx="190" cy="158" r="1.1" opacity="0.55" />
            <circle cx="262" cy="34" r="0.9" opacity="0.55" /><circle cx="336" cy="192" r="1" opacity="0.45" /><circle cx="96" cy="96" r="0.8" opacity="0.4" />
          </g>
          <circle cx="284" cy="88" r="66" :fill="url('rf-moon')" />
          <circle cx="284" cy="88" r="26" fill="#fff4d8" />
          <circle cx="274" cy="78" r="5" fill="#e8dcb8" opacity="0.55" /><circle cx="294" cy="100" r="3.4" fill="#e8dcb8" opacity="0.5" /><circle cx="292" cy="76" r="2.2" fill="#e8dcb8" opacity="0.45" />
          <path d="M40 100L72 112" stroke="#ffe8c0" stroke-width="2" stroke-linecap="round" opacity="0.75" />
          <path d="M72 112l8 2" stroke="#ffe8c0" stroke-width="1.4" stroke-linecap="round" opacity="0.4" />
          <!-- 串灯 -->
          <path d="M0 78Q92 126 180 92T360 78" fill="none" stroke="#1a1e3c" stroke-width="2" />
          <g>
            <circle cx="26" cy="96" r="4" fill="#ffd58a" /><circle cx="26" cy="96" r="11" fill="#ffd58a" opacity="0.16" />
            <circle cx="72" cy="112" r="4" fill="#ff9edb" /><circle cx="72" cy="112" r="11" fill="#ff9edb" opacity="0.16" />
            <circle cx="118" cy="111" r="4" fill="#8fe3ff" /><circle cx="118" cy="111" r="11" fill="#8fe3ff" opacity="0.16" />
            <circle cx="164" cy="100" r="4" fill="#ffd58a" /><circle cx="164" cy="100" r="11" fill="#ffd58a" opacity="0.16" />
            <circle cx="220" cy="93" r="4" fill="#ff9edb" /><circle cx="220" cy="93" r="11" fill="#ff9edb" opacity="0.16" />
            <circle cx="268" cy="92" r="4" fill="#8fe3ff" /><circle cx="268" cy="92" r="11" fill="#8fe3ff" opacity="0.16" />
            <circle cx="314" cy="88" r="4" fill="#ffd58a" /><circle cx="314" cy="88" r="11" fill="#ffd58a" opacity="0.16" />
            <circle cx="350" cy="82" r="4" fill="#ff9edb" /><circle cx="350" cy="82" r="11" fill="#ff9edb" opacity="0.16" />
          </g>
          <!-- 城市天际线 -->
          <g fill="#0a1026">
            <rect x="-6" y="262" width="34" height="88" /><rect x="32" y="240" width="30" height="110" /><rect x="66" y="268" width="42" height="82" />
            <rect x="112" y="232" width="32" height="118" /><rect x="148" y="260" width="44" height="90" /><rect x="196" y="244" width="30" height="106" />
            <rect x="230" y="270" width="40" height="80" /><rect x="274" y="232" width="30" height="118" /><rect x="308" y="258" width="58" height="92" />
          </g>
          <g fill="#080d1f">
            <rect x="-6" y="300" width="72" height="60" /><rect x="84" y="292" width="70" height="68" /><rect x="176" y="286" width="66" height="74" /><rect x="258" y="296" width="110" height="64" />
          </g>
          <g v-for="(w, i) in roofLights" :key="'rl' + i">
            <rect :x="w.x" :y="w.y" width="3" height="4" :fill="w.c" :opacity="w.o" />
          </g>
          <rect x="58" y="286" width="24" height="3" rx="1.5" fill="#ff7fc2" opacity="0.9" />
          <circle cx="70" cy="288" r="20" fill="#ff8fcf" opacity="0.18" />
          <rect x="286" y="276" width="26" height="3" rx="1.5" fill="#7fe5ff" opacity="0.9" />
          <rect x="170" y="272" width="18" height="3" rx="1.5" fill="#ffd277" opacity="0.9" />
          <path d="M134 232v-22M290 232v-18M322 258v-16" stroke="#0a1026" stroke-width="2" />
          <circle cx="134" cy="208" r="2" fill="#ff6b8a" /><circle cx="290" cy="212" r="2" fill="#ff6b8a" />
          <!-- 天台栏杆与前景 -->
          <rect x="0" y="326" width="360" height="94" :fill="url('rf-fg')" />
          <rect x="0" y="326" width="360" height="5" fill="#232644" />
          <rect x="0" y="360" width="360" height="3" fill="#1a1c36" />
          <path d="M22 326v94M96 326v94M170 326v94M244 326v94M318 326v94" stroke="#1c1f3a" stroke-width="4" />
          <rect x="0" y="366" width="360" height="54" fill="#080b18" opacity="0.86" />
          <!-- 水箱与空调外机 -->
          <rect x="18" y="286" width="56" height="42" rx="4" fill="#0c1025" />
          <rect x="14" y="280" width="64" height="9" rx="3" fill="#151a35" />
          <path d="M28 328v18M64 328v18" stroke="#0c1025" stroke-width="4" />
          <rect x="292" y="304" width="44" height="24" rx="3" fill="#0d1128" />
          <circle cx="306" cy="316" r="7" fill="none" stroke="#1c2140" stroke-width="2" /><circle cx="322" cy="316" r="7" fill="none" stroke="#1c2140" stroke-width="2" />
          <path d="M16 420q6-12 10-2q5-12 9-1M200 420q7-14 11-2q5-12 9-1" fill="#03050c" />
        </g>
      </svg>
    </div>

    <!-- 滤镜叠加色 / 颗粒 / 暗角 -->
    <div v-if="tintStyle" class="scene-art__tint" :style="tintStyle"></div>
    <div v-if="activeFilter === 'film'" class="scene-art__grain"></div>
    <div v-if="activeFilter === 'mono'" class="scene-art__grain scene-art__grain--strong"></div>
    <div class="scene-art__vignette"></div>
    <div v-if="raw" class="scene-art__raw" aria-hidden="true">RAW</div>
  </div>
</template>

<style scoped>
.scene-art {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #0b0c16;
  isolation: isolate;
}
.scene-art__layer {
  position: absolute;
  inset: 0;
  transform-origin: 50% 50%;
  transition: transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1), filter 0.22s ease;
  will-change: transform, filter;
  backface-visibility: hidden;
}
.scene-art__svg {
  display: block;
  width: 100%;
  height: 100%;
}
.scene-art__tint {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}
.scene-art__grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  opacity: 0.55;
  mix-blend-mode: overlay;
  background-image:
    radial-gradient(rgba(255, 255, 255, 0.55) 0.5px, transparent 0.8px),
    radial-gradient(rgba(0, 0, 0, 0.55) 0.5px, transparent 0.8px);
  background-size: 3px 3px, 4px 4px;
  background-position: 0 0, 1px 2px;
}
.scene-art__grain--strong {
  opacity: 0.32;
}
.scene-art__vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  background:
    radial-gradient(120% 95% at 50% 48%, transparent 52%, rgba(0, 0, 0, 0.42) 100%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.22) 0%, transparent 16%, transparent 80%, rgba(0, 0, 0, 0.34) 100%);
}
.scene-art__raw {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 5;
  padding: 2px 6px;
  border-radius: 5px;
  border: 1px solid rgba(255, 255, 255, 0.36);
  background: rgba(0, 0, 0, 0.42);
  color: #fff;
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 0.6px;
  line-height: 1.4;
}
</style>
