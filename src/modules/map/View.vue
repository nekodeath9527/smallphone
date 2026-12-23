<script setup lang="ts">
import { computed } from 'vue';
import { phoneStore } from '../../app/store';
import { buildMapViewModel } from './view-model';

// 只读：不改 phoneStore.state（地图素材是旧 phone_data.map 的原样副本）。
const model = computed(() => buildMapViewModel(phoneStore.state?.assets?.map ?? null));
const mapName = computed(() => model.value.mapName);
const places = computed(() => model.value.places);
const dataReady = computed(() => phoneStore.state !== null);
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <section
        v-if="mapName"
        style="display:flex;flex-direction:column;gap:3px;padding:14px 15px;border:1px solid #e0e7ff;border-radius:16px;background:linear-gradient(135deg,#eef2ff 0%,#fdf2f8 100%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"
      >
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">内置地图</span>
          <span
            style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.82);border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;"
          >只读</span>
        </div>
        <div style="font-size:22px;font-weight:700;line-height:1.35;letter-spacing:0.02em;color:#0f172a;overflow-wrap:anywhere;">{{ mapName }}</div>
        <div style="font-size:12px;line-height:1.5;color:#64748b;">
          {{ places.length > 0 ? `共 ${places.length} 个地区` : '地图已读取，暂无地点条目' }}
        </div>
      </section>

      <template v-if="places.length > 0">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
          <span>地区</span>
          <span>共 {{ places.length }} 个</span>
        </div>

        <article
          v-for="place in places"
          :key="place.key"
          style="display:flex;flex-direction:column;gap:8px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:flex-start;gap:9px;">
            <span style="flex:0 0 auto;font-size:17px;line-height:1.3;" aria-hidden="true">📍</span>
            <div style="min-width:0;flex:1 1 auto;">
              <div style="font-size:15px;font-weight:600;line-height:1.45;color:#0f172a;overflow-wrap:anywhere;">{{ place.name }}</div>
              <div
                v-if="place.description"
                style="margin-top:4px;font-size:12px;line-height:1.55;color:#64748b;overflow-wrap:anywhere;"
              >{{ place.description }}</div>
            </div>
          </div>

          <div v-if="place.subPlaces.length > 0" style="margin-left:26px;padding-top:8px;border-top:1px dashed #e2e8f0;">
            <div style="margin-bottom:6px;font-size:11px;font-weight:700;letter-spacing:0.06em;color:#94a3b8;">子地点</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <span
                v-for="(sub, index) in place.subPlaces"
                :key="`${place.key}-sub-${index}`"
                style="display:inline-block;max-width:100%;padding:3px 8px;border-radius:999px;background:#f1f5f9;color:#475569;font-size:12px;line-height:1.4;overflow-wrap:anywhere;"
              >{{ sub }}</span>
            </div>
          </div>
        </article>

        <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">以上为角色卡内置地图素材，当前版本只读展示。</p>
      </template>

      <div
        v-else
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🗺️</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">暂无地图数据</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          {{ dataReady ? '这张角色卡还没有内置地图地点。' : '角色卡数据还没有读取完成，稍后再看看。' }}
        </div>
      </div>
    </div>
  </div>
</template>
