<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { phoneStore } from '../../app/store';
import { buildContactRows, buildGroupRows, type ContactRow } from './view-model';

// 只读：联系人与群聊来自 state.profile；点击联系人只切换本组件的通话占位提示。
const contacts = computed(() => buildContactRows(phoneStore.state?.profile?.contacts));
const groups = computed(() => buildGroupRows(phoneStore.state?.profile?.groups));
const dataReady = computed(() => phoneStore.state !== null);

const broken = ref<Record<string, boolean>>({});
const selectedKey = ref<string | null>(null);
const selected = computed(() => contacts.value.find(row => row.key === selectedKey.value) ?? null);

function markBroken(key: string): void {
  if (broken.value[key]) return;
  broken.value = { ...broken.value, [key]: true };
}

function selectContact(row: ContactRow): void {
  selectedKey.value = row.key;
}

function closeCall(): void {
  selectedKey.value = null;
}

// 切换角色卡后，旧卡片的选中状态不应残留。
watch(contacts, next => {
  if (selectedKey.value && !next.some(row => row.key === selectedKey.value)) {
    selectedKey.value = null;
  }
});
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
        <span>角色卡联系人</span>
        <span>联系人 {{ contacts.length }} · 群聊 {{ groups.length }}</span>
      </div>

      <section
        v-if="selected"
        aria-live="polite"
        style="display:flex;align-items:center;gap:11px;padding:12px 12px 12px 13px;border:1px solid #fde68a;border-radius:16px;background:linear-gradient(135deg,#fffbeb 0%,#ffffff 80%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"
      >
        <span style="flex:0 0 auto;width:40px;height:40px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fef3c7;">
          <img
            v-if="selected.avatar && !broken[selected.key]"
            :src="selected.avatar"
            alt=""
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
            style="width:100%;height:100%;object-fit:cover;display:block;"
            @error="markBroken(selected.key)"
          />
          <span
            v-else
            :style="{ background: selected.tint }"
            style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:15px;font-weight:700;"
          >{{ selected.initial }}</span>
        </span>
        <div style="min-width:0;flex:1 1 auto;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#b45309;">通话</div>
          <div style="font-size:15px;font-weight:700;line-height:1.4;color:#0f172a;overflow-wrap:anywhere;">{{ selected.displayName }}</div>
          <div style="margin-top:2px;font-size:13px;font-weight:600;line-height:1.5;color:#92400e;">0.1 alpha 暂未接入通话</div>
        </div>
        <button
          type="button"
          aria-label="关闭通话提示"
          style="box-sizing:border-box;flex:0 0 auto;width:26px;height:26px;display:flex;align-items:center;justify-content:center;border:1px solid #fde68a;border-radius:999px;background:#ffffff;color:#92400e;font-size:12px;line-height:1;cursor:pointer;appearance:none;font-family:inherit;padding:0;"
          @click="closeCall"
        >✕</button>
      </section>

      <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
        <span>联系人</span>
        <span>{{ contacts.length }} 位</span>
      </div>

      <div v-if="contacts.length > 0" style="display:flex;flex-direction:column;gap:8px;">
        <button
          v-for="row in contacts"
          :key="row.key"
          type="button"
          :aria-pressed="selectedKey === row.key"
          :aria-label="`${row.displayName}：查看通话提示`"
          style="box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;text-align:left;cursor:pointer;font:inherit;color:inherit;appearance:none;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
          :style="selectedKey === row.key ? 'background:#eef2ff;border-color:#c7d2fe;' : ''"
          @click="selectContact(row)"
        >
          <span style="flex:0 0 auto;width:44px;height:44px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#e2e8f0;">
            <img
              v-if="row.avatar && !broken[row.key]"
              :src="row.avatar"
              alt=""
              loading="lazy"
              decoding="async"
              referrerpolicy="no-referrer"
              style="width:100%;height:100%;object-fit:cover;display:block;"
              @error="markBroken(row.key)"
            />
            <span
              v-else
              :style="{ background: row.tint }"
              style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:16px;font-weight:700;"
            >{{ row.initial }}</span>
          </span>
          <span style="min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px;">
            <span style="font-size:15px;font-weight:600;line-height:1.4;color:#0f172a;overflow-wrap:anywhere;">{{ row.displayName }}</span>
            <span v-if="row.meta" style="font-size:11px;line-height:1.4;color:#94a3b8;overflow-wrap:anywhere;">{{ row.meta }}</span>
          </span>
          <span
            style="flex:0 0 auto;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:#f1f5f9;font-size:14px;"
            aria-hidden="true"
          >📞</span>
        </button>
      </div>
      <div
        v-else
        style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:24px 16px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:26px;line-height:1.2;" aria-hidden="true">📞</span>
        <div style="font-size:14px;font-weight:600;color:#0f172a;">暂无联系人</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          {{ dataReady ? '这张角色卡还没有内置联系人。' : '角色卡数据还没有读取完成，稍后再看看。' }}
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
        <span>群聊</span>
        <span>{{ groups.length }} 个</span>
      </div>

      <div v-if="groups.length > 0" style="display:flex;flex-direction:column;gap:8px;">
        <article
          v-for="group in groups"
          :key="group.key"
          style="display:flex;flex-direction:column;gap:8px;padding:11px 12px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="flex:0 0 auto;width:40px;height:40px;border-radius:12px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#e2e8f0;">
              <img
                v-if="group.avatar && !broken[group.key]"
                :src="group.avatar"
                alt=""
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                style="width:100%;height:100%;object-fit:cover;display:block;"
                @error="markBroken(group.key)"
              />
              <span
                v-else
                :style="{ background: group.tint }"
                style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:15px;font-weight:700;"
              >{{ group.initial }}</span>
            </span>
            <div style="min-width:0;flex:1 1 auto;">
              <div style="font-size:15px;font-weight:600;line-height:1.4;color:#0f172a;overflow-wrap:anywhere;">{{ group.name }}</div>
              <div
                v-if="group.description"
                style="margin-top:2px;font-size:12px;line-height:1.5;color:#64748b;overflow-wrap:anywhere;"
              >{{ group.description }}</div>
            </div>
            <span
              style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#f1f5f9;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;"
            >群聊</span>
          </div>
          <div
            v-if="group.members.length > 0"
            style="padding-top:8px;border-top:1px dashed #e2e8f0;font-size:11px;line-height:1.6;color:#64748b;overflow-wrap:anywhere;"
          >
            <span style="font-weight:700;color:#94a3b8;">成员</span>
            {{ group.members.join('、') }}
          </div>
        </article>
      </div>
      <div
        v-else
        style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:24px 16px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:26px;line-height:1.2;" aria-hidden="true">👥</span>
        <div style="font-size:14px;font-weight:600;color:#0f172a;">暂无群聊</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          {{ dataReady ? '这张角色卡还没有内置群聊。' : '角色卡数据还没有读取完成，稍后再看看。' }}
        </div>
      </div>

      <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
        以上为角色卡内置联系人与群聊，当前版本只读展示。
      </p>
    </div>
  </div>
</template>
