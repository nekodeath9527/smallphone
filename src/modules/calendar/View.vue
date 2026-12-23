<script setup lang="ts">
// 0.1 alpha 占位页：只提供独立模块入口。0.1 没有日历素材，不编造日程，也不读写日历数据。
</script>

<template>
  <div
    style="height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:#f5f7fb;color:#0f172a;font-family:system-ui,-apple-system,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;"
  >
    <div style="flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 14px 20px;display:flex;flex-direction:column;gap:10px;">
      <section
        style="display:flex;flex-direction:column;gap:8px;padding:18px 16px;border:1px dashed #a7f3d0;border-radius:18px;background:linear-gradient(135deg,#ecfdf5 0%,#ffffff 78%);box-shadow:0 1px 2px rgba(15,23,42,0.04);"
      >
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#047857;">0.1 alpha · 功能占位</span>
          <span
            style="flex:0 0 auto;padding:2px 7px;border-radius:999px;background:#ffffff;border:1px solid #a7f3d0;color:#64748b;font-size:10px;font-weight:700;white-space:nowrap;"
          >入口已就绪</span>
        </div>
        <h3 style="margin:2px 0 0;font-size:18px;font-weight:700;line-height:1.45;color:#0f172a;">本模块将在 0.1.0 后续版本迁移</h3>
        <p style="margin:0;font-size:13px;line-height:1.7;color:#475569;overflow-wrap:anywhere;">
          当前版本先完成独立模块入口。日历与日程管理功能尚未迁移，0.1 也没有可展示的日历数据；这个页面不会编造日程，也不会读取或写入日历数据。
        </p>
      </section>

      <section
        style="display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid #e6eaf3;border-radius:14px;background:#ffffff;box-shadow:0 1px 2px rgba(15,23,42,0.04);"
      >
        <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#64748b;">当前状态</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">模块入口</span>
          <span style="font-weight:600;color:#0f172a;">已就绪</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">业务功能</span>
          <span style="font-weight:600;color:#0f172a;">待迁移</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;line-height:1.7;">
          <span style="color:#94a3b8;">数据读写</span>
          <span style="font-weight:600;color:#0f172a;">未启用</span>
        </div>
      </section>

      <p style="margin:2px 2px 0;font-size:11px;line-height:1.6;color:#94a3b8;">
        0.1 alpha 先保证各模块有独立、稳定的入口；完整功能与数据会在后续版本逐步接入。
      </p>
    </div>
  </div>
</template>
