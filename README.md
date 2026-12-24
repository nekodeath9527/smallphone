# 小手机（SillyTavern 原生扩展）

版本：`0.2.0`（旧版应用完整迁移 + 语音/图片消息 + 日历 AI 日程 + 旧美化兼容增强）

> 0.1.1 基线的多聊预发送、未读红点、18 位编号、消息删除/搜索/去聊天、聊天日历、设置详情、重新生成清理、拖动记忆与 Esc 均保留；
> 本版把论坛、动态、直播、相机、日记、辅助功能、邮箱、浏览器、地图、电话、音乐从占位/简化页升级为可实际使用的模块。

## 开发

```bash
npm install --registry=https://registry.npmmirror.com
npm run typecheck
npm test            # 35 files / 589 passed（0.2.0）
npm run build       # dist/index.js ≈ 1.42 MB（gzip ≈ 359 kB）、dist/index.css ≈ 305 kB（gzip ≈ 49 kB）
```

构建产物在 `dist/index.js`、`dist/index.css`，由根目录的 `manifest.json` 加载。
新增运行时依赖只有 `yaml`（用于兼容旧 `phone_module` 的 YAML；JSON 内容同样支持）。

如 Windows 上 esbuild 在系统临时目录清理失败（`Access is denied`），把 `TEMP`/`TMP` 指向可写目录后再 `npm run build` 即可。

## 代码边界

- `src/platform/`：唯一允许调用 SillyTavern 网络/全局 API 的地方。
- `src/core/`：角色卡状态、App 内容块解析（`app-content.ts`）、消息编号/解析/派生等。
- `src/app/`：手机壳、应用入口、模块注册、旧美化兼容、App 内容捕获与提示注入。
- `src/modules/<id>/`：每个功能一个文件夹，自带 view-model、状态、界面、ingest；对外只暴露 `index.ts`，模块间不深引内部。
- `src/shared/`：跨模块纯类型、用户显示名解析等。

## 数据

- 新数据只进当前角色卡的 `data.extensions.smallphone`，每张卡一份；模块状态在 `state.modules.<id>`。
- 首次加载只读迁移卡内既有 `tavern_helper.variables.phone_data`、`phone_stickers`、`phone_sticker_library` 作为内置素材（联系人/群/头像/背景/字体/音乐/表情/地图）。
- 不读、不迁旧消息数据；旧变量、旧正则、旧脚本原样保留、不自动修改。
- 所有演示内容都是**本地演示数据**，不访问外部论坛/邮箱/直播/地图/音乐服务器，不连接外部 AI API；AI 内容由酒馆主 AI 写入 `phone_module` 内容块，见下。

## 角色卡美化与旧外观兼容（0.2.0 增强）

- 主文档挂载（非 Shadow DOM），所有自带样式限定 `.phone-wrapper` / `.sp-`。
- 外壳按旧 V6.19：`.phone-container` 360×600、8px `#363636` 边框、36 圆角、旧阴影、整机 `phoneBg`；旧 `.status-bar` 24px 半透明深色状态栏别名、`.status-bar-left/right`、`.status-time`、旧灰半透明关闭/拖动按钮、`.phone-charm`（仅外侧装饰、`pointer-events:none`）；非首页手势条 `.home-indicator-area/.home-indicator`。
- 首页旧类名同时存在：`.app-home-screen`、`.widget-container`、`.widget.widget-clock/.widget-weather`、`.app-grid`、`.app-block > .icon-container`、`.bottom-bar > .app`、`.time/.date/.temp/.condition`；自绘图标保留并带旧 `fa-*` 钩子；点击首页时钟可开日期/星期弹层。
- 旧美化字段：`phoneBg`（整机）、`chatListBg`、联系人与群 `chatBg`、头像/表情包、`user.font`（`--phone-user-font`，新增别名 `--phone-font-family`）、`user.avatar`；`onlineStyle` 仅作聊天风格文本，不当作 CSS；原卡无 `user.theme/phone_bg`，不虚构。
- 旧 `phone_chat_custom_css`：`localStorage` 键 `{enabled,cssText}`，启用时才注入 `style#smallphone-legacy-chat-css`；已带 `.phone-wrapper/.phone-container/.chat-detail/#smallphone-root` 的规则原样保留，裸规则自动作用域到 `.phone-wrapper .phone-container .chat-detail.chat-custom-css-enabled`，`@keyframes/@font-face` 等不动。
- 旧聊天 DOM 双 class：`.message.received/.message.sent`、`.message-wrapper`、`.message-content`、`.message-time`、`.message-sender-name`、`.quote-card`、`.avatar-wrapper/.avatar`、`.chat-detail .header-left/.header-info/.header-avatar/.header-text/.header-status/.status-dot/.header-icons/.header-icon`、`.input-field/.send-btn/.more-btn/.function-bar/.function-item/.sticker-picker/.emoji-picker-container` 等；保留原 `.msg-*`/`.chat-*` 与 data-sp-test。
- 会话列表旧类名：`.app-chat-container/.chat-list-view/.nav-bar/.chat-list/.chat-list-item/.chat-avatar/.chat-info/.chat-right/.unread-badge/.bottom-tabs/.bottom-tab(.active)/...`。
- 旧 12 个 `--chat-*` 变量默认值定义在 `.chat-detail`，气泡/时间/引用按变量消费；旧 `.phone-wrapper .chat-detail .msg-bubble` 验收式仍生效。
- 原卡 12 条 `regex_scripts` 是酒馆正文/提示词处理（`00` 是正文校园状态面板，不是手机状态栏），**不复制进手机**；旧 `00/02/03/10/11` 是否渲染仍由酒馆负责，本次审计未发现需要改写卡内正则的理由。

## 消息格式与编号（0.1.1 基线 + 0.2.0 媒体）

- 18 位编号：`楼层(4 位十六进制) + YYMMDDHHMMSS(12 位十进制) + 角色码(2 位十六进制)`；`00`=我，`01–FF`=角色。
- AI 只写 `HH:mm 正文`（私聊）/`HH:mm 发言人 正文`（群聊）；引用用 `@编号`。插件派生编号，用户楼层不入库。
- **语音/图片（0.2.0）**：标记写在正文开头（可带前置 @编号）：
  - 语音：`[语音 8秒] 怎么还不睡`、`[语音] 文字`、`[语音 8秒](https://…/a.mp3) 文字`；
  - 图片：`[图片：海边的夕阳]`、`[图片：描述](https://…/a.jpg)`、`[图片] 描述`、`[图片]`；
  - 服务记录保留整行原文并解析 `messageType/media`（`voice`/`image`/`text`）；纯文本行为完全不变。
  - URL 只允许 `http(s)`、`data:image/(png|jpeg|jpg|gif|webp|avif|bmp);base64`、`data:audio/...;base64`；拒绝 `javascript:`、SVG data、超长/带引号注入；坏 URL 入站丢弃并保留文字/图片描述占位，出站行内提示。
- 加号面板「语音」「图片」可用：真实 MediaRecorder 优先，无权限/不支持/授权 2.5s 超时自动回退计时模拟；图片描述必填、URL 可选，空 URL 显示渐变占位、加载失败显示“图片加载失败”占位，不裂图；语音条可用 WebAudio 提示音+计时模拟或 audio URL，失败回退原生 `<audio>`；已入库消息可本机编辑（标记已编辑，不改酒馆正文）。
- 预发送：输入栏写 `(18位编号)`，多个为 `(编号1)(编号2)`，手打文字保留另起一行；酒馆发送/回车展开成多条 `【我发出的手机消息】`；待发送可撤回，队列写 sessionStorage，刷新可恢复；状态 pending → expanded → sent（收到 MESSAGE_SENT）。

## 应用内容块：让主 AI 写入各 App（0.2.0 新格式）

主 AI 回复末尾可追加一个或多个块（YAML 或 JSON；新提示词推荐 JSON）：

```text
<phone_module type="forum">
{"pinned":[],"nearby":[{"title":"…","author":"月月","content":"…","views":12,"likes":3,"comments":[{"name":"张鹏","time":"21:10","c":"好可爱！"}]}]}
</phone_module>
```

- 提示词注入分两个 key：`smallphone`（聊天消息写法/可引用编号，仍受 1200 字预算限制）与 `smallphone_apps`（应用内容块写法，独立约 1.6k 字；关闭提示词模块时一起清空）。
- `src/core/app-content.ts` 用 `yaml` 解析旧 YAML/新 JSON，输出 `{type,attrs,data,hash}`；支持 `phone_module` 与别名 `phone_app`，先 JSON 后 YAML，坏块只计数不抛错。
- `src/app/app-content-capture.ts` 在 `MESSAGE_RECEIVED` / `GENERATION_ENDED` / `CHARACTER_MESSAGE_RENDERED` / `CHAT_CHANGED` 回扫最近 30 条助手消息；去重指纹（chatId+floor+type+blockHash）存 `modules['app-content']`，刷新不重复；每个模块的 `ingest` 幂等标记在 `appliedHashes`。
- 支持类型与模块：`forum`/`forumPost`/`forumComment`/`forumReply` → 论坛；`dynamic`/`dyn`/`dynamicHome`/`dynamicReply`/`dcm` → 动态；`liveList`/`live` → 直播；`camera` → 相机；`calendar` → 日历 AI 日程；`diary` → 日记；`plot_characters`/`utility` → 辅助功能（只进草稿历史，**不自动加联系人**）；`email` → 邮箱；`browser` → 浏览器；`map` → 地图（全量快照）；`call` → 电话（记录/联系人/对白）；`music` → 音乐。
- 公开推荐格式见 `src/app/app-prompt.ts`；旧 `phone_module`（含旧 YAML 四数组 calendar/旧 sender 对象 email 等）兼容，但旧聊天里已有的 `phone_module` 不在迁移承诺内（按新卡最好；0.2.0 回扫只消费当前最近 30 条并落本机 state）。

## 0.2.0 迁移的旧应用

| 模块 | 主要能力 |
| --- | --- |
| 论坛 | 附近/发现/热搜切换、搜索/空态、置顶、点赞、发帖（校验/板块/分类）、帖子详情浏览/评论/楼中楼回复/删除自己的帖与评论；ingest 列表/详情/评论合并，AI 帖用户帖保护；旧 Bug 楼中楼展示修正。 |
| 动态 | 底栏 首页/发现/＋发布/通知/我的 全部真实页面（修 F6，`我的` 进个人主页非手机首页）；首页流、点赞/评论/回复、发布（文字/图片 URL 校验/渐变占位/心情）、删除、发现搜索与热门/关注筛选、通知（未读/已读/全部已读/跳转）、本人/他人主页（`dynamicBg`）、关注/粉丝/获赞、编辑签名；ingest dynamic/home/reply。 |
| 直播 | 深色广场（推荐/直播中/游戏/音乐/聊天筛选）；4 间本地演示房；直播间内容 1/N 轮播、关注/粉丝、点赞/心形动画、弹幕发送、醒目留言金额+文字、贡献榜、内心想法、返回/进入状态；本地持久化；ingest liveList/live 合并，保留用户互动。 |
| 相机 | 深色全屏相机：闪光/RAW/镜头/场景/变焦 .5x–5x/5 模式/5 滤镜真实影响预览与成片；本地 SVG 场景（不打外部图/不调真实摄像头）；照片连拍、视频录制计时与停止、相册网格/列表/详情、配文编辑、删除/清空/录制离开确认；ingest camera；**纯本地模拟，不产真实媒体文件**。 |
| 日历 | 保留聊天日历 v1（消息统计不变）；新增四色 AI 日程层（世界/大型/个人/角色）、日历事件点、选中日日程卡、详情/参与人/思考/情绪、本地新建/编辑/删除、翻月/选日/今天；ingest calendar 四数组/events，同层重生成替换 AI 事件、保留手动。 |
| 日记 | 按角色选择（来自联系人）、倒序列表/详情、本地撰写/编辑/删除、天气/纪念品；富文本段落白名单净化（`censored` 可点开/盖回，script/img 等清除）；「生成最新日记」是本地撰写（不是假 AI），可复制主 AI 提示词；ingest diary（attrs.character/多角色）。 |
| 辅助功能 | 人物生成工作台：26 字段、本地整理草稿（不伪装 AI）、预览/编辑/复制设定/复制主 AI 提示词、历史草稿、加入手机通讯录（自动分配最小未用角色码 01–FF、唯一 id、首字头像，重复点击不重复，满 255 拒绝）；ingest plot_characters/utility 只进草稿。 |
| 邮箱 | 修复 F7：收件箱/联系人/归档/设置四页签真实独立；4 封演示+未读/星标/已发送筛选、搜索、分页、详情自动已读/标未读/星标、归档/取消/删除二次确认、回复预填、写信（联系人 chips/自由输入/校验/签名）进本机已发送、联系人聚合、归档列表、签名/自动已读/每页条数设置；ingest 旧 sender 对象/新扁平。 |
| 浏览器 | 修复旧死入口：首页/收藏/关闭/新标签页/结果详情全部可用；本地索引 7 条+AI 已保存页面优先搜索、历史去重最多 20、结果/详情（来源/作者/时间/URL/正文/配图占位/相关）、收藏快照/取消/清空确认；无联网/无 iframe/无外部图。 |
| 地图 | 旧浅蓝 3×3 网格；标题优先级 AI `mapName`>卡内>地图（修 F8）；地区/子地图/子地点逐级进入、详情人物/状态/事件/位置、搜索、人物面板、刷新（本地重读）、用回内置地图；收藏/已探索/签到/笔记持久化；ingest map 全量快照替换坐标但保留用户标记。 |
| 电话 | 联系人合并/搜索/详情/收藏/备注/新建；拨号盘；本地模拟通话（拨号中 2s→接通→计时→挂断，免提/静音/备注/情绪），明确“不真实拨出”；通话记录历史/删除/清空确认； ingest call 记录/联系人/对白两种形状。 |
| 音乐 | 深色全屏黑胶播放器：进度/时间/上一首/播放暂停/下一首/列表循环-单曲-随机/音量/喜欢/搜索/队列/一起听；卡内 25 首；音频不可达自动“模拟播放”并标注；刷新保留曲目/进度/模式/喜欢/一起听；ingest music 无 URL 按曲名+歌手匹配内置曲库。 |

## 0.1.1 基线能力（保留）

- 未读角标（FAB/首页/会话/未读标签，打开清除、全部已读）；AI 重新生成/编辑清理旧消息（`sourceChatId+sourceFloor`）；消息管理两步删除+墓碑、搜索/筛选、去聊天；设置子项展开；日历聊天层；拖动位置记忆+Esc；提示词可预览/复制/关闭注入。

## 测试

- `npm run typecheck`（vue-tsc）通过。
- `npm test -- --run`：**35 files / 589 passed**（0.2.0 最终；含新增 `app-content*`、`app-prompt`、`user-name`、`legacy-ui-compat`、`legacy-chat-dom`、`message-media*`、`forum`、`dynamic`、`live`、`camera`、`calendar-ai`、`diary`、`utility`、`email`、`browser`、`map`、`music`、`phone` 等；旧 15 文件 239 条全部继续通过）。
- 0.2.0 真酒馆 QA（隔离 SillyTavern 18769 + 无头 Edge 19269 + 原卡 `1-20.png`）：首页/论坛/动态/直播/相机/日历/日记/辅助功能/消息语音图片/邮箱/浏览器/地图/电话/音乐/设置+旧自定义 CSS 实际点击与模拟 AI 内容块入库，截图在 `交付文件夹/V0.1-重构首版/测试截图_0.2.0/`，结果与限制见《验收记录.md》《模拟试玩与痛点记录.md》。
- 无外部 API 的模拟 AI：按新格式自写助手楼层，经 `TavernHelper.createChatMessages` 走真实事件/捕获链路；一次回复含语音/图片+13 个应用内容块全部生效并落角色卡（状态与 UI 已核验）。

## 安装与发布

在酒馆「扩展 → 安装扩展」填：

```text
https://github.com/nekodeath9527/smallphone
```

- GitHub `main` = 可安装成品：`manifest.json`（`0.2.0`）、`README.md`、`dist/index.js`、`dist/index.css`。
- GitHub `source` = 完整源码（src/tests/tools/配置/package-lock/dist/manifest/README）；不包含令牌、`.smallphone-qa`、`node_modules`。
- 本地发布流程：

```bash
npm run build
node tools/build-delivery.mjs        # 更新交付插件目录、发布仓库源、本地 bare 仓库
```

手动安装 zip 与交付文档在 `交付文件夹/V0.1-重构首版/`。发布仓库源 `发布仓库源` 的 origin 指向 GitHub；本机 `github.com` DNS 异常时，可用 Git 的 `-c http.curloptResolve=github.com:443:<可达IP>`（仅命令行，不改 hosts/配置）。
本地只读仓库服务：`node tools/serve-plugin-repo.mjs --port 11551`（旧隧道非必需）。

## 已知边界（0.2.0）

- 所有应用均本地离线；没有外部发帖/邮件/直播/地图/音乐/API 调用，演示数据与 AI 内容只在本机角色卡；不迁移旧消息/旧运行数据。
- 相机是本地模拟拍照/视频（SVG 场景+元数据，无真实相机/视频文件）；电话是模拟通话；直播无真实音视频流/打赏扣款；音乐依赖卡内外链 URL，不可达时明确模拟播放；邮箱发送只写本机已发送；浏览器不联网；人物生成不调 AI、不写世界书；日历/日记的手动新建与 AI ingest 都保留，AI 不会自动刷新生成。
- “生成最新日记/生成草稿”按本地真实能力实现，UI 明示不调 AI，并提供复制主 AI 提示词入口；没有假 API 调用或空按钮。
- 旧版边界同 0.1.1：`onlineStyle` 是提示词聊天风格，不是 CSS 状态栏；原卡 12 条正则不属于手机 UI，未复制；旧 `phone_drag_position` 键未迁移（新键 `smallphone_phone_drag_position`）。
- 极旧 `phone_module` 块里的某些无结构纯文本字段可能只展示为占位/忽略；未逐条覆盖的旧字段以 `ingest.ts` 容错为准。
