<script setup lang="ts">
import { computed } from 'vue';
import { phoneStore } from '../../app/store';
import { buildMessageManagerViewModel } from './view-model';

// 只读：只读取 state.modules.messages.records，不改动、不删除任何消息。
const model = computed(() => buildMessageManagerViewModel(phoneStore.state?.modules?.messages, 50));

const rangeLabel = computed(() => {
  const current = model.value;
  if (current.total === 0) return '';
  if (current.rows.length === current.total) return '按时间倒序显示全部记录';
  if (current.hasMore) return `按时间倒序显示最近 ${current.rows.length} 条`;
  return `按时间倒序显示 ${current.rows.length} 条可读记录`;
});

function kindStyle(label: string): string {
  if (label === '群聊') return 'background:#ecfdf5;color:#047857;';
  if (label === '私聊') return 'background:#eef2ff;color:#4f46e5;';
  return 'background:#f1f5f9;color:#64748b;';
}
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <template v-if="model.readable && model.total > 0">
        <section
          style="display:flex;flex-direction:column;gap:4px;padding:13px 15px;border:1px solid #e0e7ff;border-radius:16px;background:linear-gradient(135deg,#eef2ff 0%,#ffffff 72%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"
        >
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#6366f1;">消息总账</span>
            <span
              style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.82);border:1px solid #dbe2f0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;"
            >只读</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:6px;">
            <span style="font-size:30px;font-weight:700;line-height:1.15;color:#0f172a;">{{ model.total }}</span>
            <span style="font-size:12px;font-weight:600;color:#64748b;">条记录</span>
          </div>
          <div style="font-size:12px;line-height:1.55;color:#64748b;">{{ rangeLabel }}</div>
          <div style="margin-top:4px;font-size:11px;line-height:1.6;color:#94a3b8;">
            本页为只读视图：不提供删除、编辑或归档操作，不会改动消息总账。
          </div>
        </section>

        <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0;font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">
          <span>最近消息</span>
          <span>显示 {{ model.rows.length }} / {{ model.total }} 条</span>
        </div>

        <div
          v-if="model.rows.length === 0"
          style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:24px 16px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
        >
          <span style="font-size:26px;line-height:1.2;" aria-hidden="true">🗂️</span>
          <div style="font-size:14px;font-weight:600;color:#0f172a;">暂无可读记录</div>
          <div style="font-size:12px;line-height:1.6;color:#64748b;">记录格式无法识别时不会显示，也不会被本页修改。</div>
        </div>

        <div v-else style="display:flex;flex-direction:column;gap:8px;">
          <article
            v-for="row in model.rows"
            :key="row.key"
            :title="row.fullText"
            style="display:flex;flex-direction:column;gap:6px;padding:11px 12px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
          >
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span
                v-if="row.kindLabel"
                style="flex:0 0 auto;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:700;line-height:1.5;white-space:nowrap;"
                :style="kindStyle(row.kindLabel)"
              >{{ row.kindLabel }}</span>
              <span style="min-width:0;font-size:13px;font-weight:600;line-height:1.45;color:#0f172a;overflow-wrap:anywhere;">{{ row.conversation }}</span>
              <span
                v-if="row.sender && row.sender !== row.conversation"
                style="min-width:0;font-size:11px;line-height:1.45;color:#94a3b8;overflow-wrap:anywhere;"
              >· {{ row.sender }}</span>
              <span style="margin-left:auto;flex:0 0 auto;font-size:11px;line-height:1.45;color:#94a3b8;white-space:nowrap;">{{ row.timeLabel }}</span>
            </div>
            <div style="font-size:13px;line-height:1.65;color:#334155;overflow-wrap:anywhere;">{{ row.summary }}</div>
          </article>
        </div>

        <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
          只读显示已入库的消息；最新消息排在最上方，最多显示最近 50 条。
        </p>
      </template>

      <div
        v-else-if="!model.readable"
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🗂️</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">消息记录暂不可读</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          当前消息记录的存储格式无法识别；本页不会做任何修改。
        </div>
      </div>

      <div
        v-else
        style="margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:36px 18px;border:1px dashed #cbd5e1;border-radius:16px;background:#ffffff;text-align:center;"
      >
        <span style="font-size:34px;line-height:1.2;" aria-hidden="true">🗂️</span>
        <div style="font-size:15px;font-weight:600;color:#0f172a;">暂无消息记录</div>
        <div style="font-size:12px;line-height:1.6;color:#64748b;">
          消息总账里还没有已入库的记录。本页只读，不提供删除；收到并保存消息后会自动出现。
        </div>
      </div>
    </div>
  </div>
</template>
