# 小手机（SillyTavern 原生扩展）

版本：`0.1.1`（V0.1 重构：旧版外观 + 多聊预发送修复）

## 开发

```bash
npm install --registry=https://registry.npmmirror.com
npm run typecheck
npm test
npm run build
```

构建产物在 `dist/index.js`、`dist/index.css`，由根目录的 `manifest.json` 加载。

## 代码边界

- `src/platform/`：唯一允许调用 SillyTavern / 网络的地方。
- `src/core/`：存储初始化、消息业务编排、事件总线、公共工具。
- `src/modules/<id>/`：每个功能一个文件夹，自带模型/状态/界面/测试。
  对外只暴露 `index.ts`；其它模块不得绕过 `index.ts` 深入内部文件。
- `src/app/`：手机壳、应用入口与模块注册。
- `src/shared/`：跨模块的纯类型与常量。

## 数据

- 新数据只进当前角色卡的 `data.extensions.smallphone`，每张卡一份。
- 首次加载只读迁移卡里既有的 `tavern_helper.variables.phone_data` 与
  `phone_stickers` / `phone_sticker_library` 作为内置素材。
- 不读、不迁旧聊天数据。
- 旧变量、旧美化正则、旧脚本保持原样；不自动修改。

## 消息编号与格式

- 18 位消息编号：`楼层(4位十六进制) + YYMMDDHHMMSS(12位十进制) + 角色码(2位十六进制)`。
- `00` = 我，`01–FF` = 角色。
- 私聊块顶部只写一次对方网名，下面逐条；群聊每条带发言人网名。
- `@18位编号` 表示引用/回复，同时算 @ 原消息主人。
- 用户预发送时只把 18 位编号写进酒馆输入栏，点击发送后由插件查临时队列还原；
  用户楼层消息不进入手机消息总账。

## 旧版外观与角色卡美化兼容（0.1.1）

- 手机界面挂在主文档（不再使用 Shadow DOM），复刻旧版的 iOS 风手机壳、首页小组件 +
  应用网格 + Dock、消息列表/聊天详情、设置卡片列表；所有自带样式限定在
  `.phone-wrapper` / `.sp-` 下。
- 角色卡美化继续生效：`phoneBg` 首页壁纸、`chatListBg` 列表背景、联系人与群的
  `chatBg` 聊天背景、头像、表情包、`user.font`（按 `phone_data.fonts` 地址加载字体）；
  `src/app/beautify.ts` 负责注入字体与恢复旧版聊天自定义 CSS
  （localStorage `phone_chat_custom_css`，作用域 `.chat-detail.chat-custom-css-enabled`）。
- 旧版美化的状态栏等角色卡正则属于酒馆聊天正文，不归手机管，保持原样。

## 多聊天预发送（0.1.1）

- 每个预发送编码在酒馆输入栏里写成 `(18位编号)`；连续从多个聊天发送时追加为
  `(编号1)(编号2)(编号3)`。用户手打的文字保留，新编码另起一行追加。
- 点酒馆发送 / 回车时，按顺序把每个编码展开成完整的「我发出的手机消息」文本，
  多条之间空一行；不在临时队列里的括号内容原样不动；用户楼层仍不入总账。
- 预发送队列写入 sessionStorage（`smallphone_outbox_v1`）：Tavern 会在刷新后恢复
  输入栏草稿，如果草稿里还有 `(编号)`，刷新后队列与「待发送」气泡也会恢复并继续可展开；
  展开后清空缓存，关标签页自动失效。
- 撤回：待发送气泡旁「撤回」调用 `recallOutgoingMessage(id)`，仅移除该条的 `(编号)`/队列/气泡；已展开或已发送的不可撤回。
- 本地气泡状态：待发送 → 已展开到酒馆（点酒馆发送键/回车并把编号展开时）→ 已发送到酒馆（收到酒馆 MESSAGE_SENT 事件、用户楼层真正发出后）；未真正发出时不会误报“已发送”。

## 未读提醒（0.1.1 · 模拟试玩后补）

- 新捕获的 AI 手机消息若不在当前打开的聊天里 → 记录 `unread: true` 并随角色卡保存；
  打开该聊天即清除并保存；同一消息重复回扫不会把已读变回未读。
- 角标：收起的 FAB「📱 小手机」红标、首页「消息」图标红标、会话卡片蓝色数字角标（>99 显示 99+）。
- 提示词规则新增：同一天后发消息的 HH:mm 不早于前一条，避免时间回写导致排序插到旧消息前。

## 重新生成 / 编辑 AI 回复时的旧消息清理（0.1.1 · 模拟试玩后补）

- 每条记录带 `sourceChatId` 与 `sourceFloor`（来自哪个酒馆聊天、哪一层助手消息）。
- 同一聊天同一楼层被重新生成/编辑后再次捕获：先移除该来源楼层里新文本已不存在的旧编号，再合并新消息；
  重新生成成纯剧情（没有手机消息）时同样清空该楼层旧手机消息；其它聊天/楼层不受影响。
- 0.1.1 之前没有来源标记的旧记录：仅在聊天 id 不可用时按楼层匹配；已知聊天 id 时不冒险清理，
  避免误删别的聊天的手机消息。

## 安装

在酒馆「扩展 → 安装扩展」里填插件仓库地址（GitHub，公开仓库）：

```text
https://github.com/nekodeath9527/smallphone
```

酒馆会提示这是第三方扩展，确认安装即可。之后扩展列表里点「更新」也是从
这个 GitHub 仓库拉取。

本仓库的 `main` 分支只放可直接安装的成品（`manifest.json` + `dist/`）；
完整源码在 `source` 分支，本地开发源码在 `小手机2\源码文件夹\V0.1-重构首版`。

本地开发后发布：

```bash
npm run build
node tools/build-delivery.mjs        # 更新交付目录里的发布仓库（含 dist、README）
```

发布仓库源在 `小手机2\交付文件夹\V0.1-重构首版\发布仓库源`，可把它推到
GitHub 的 `main`；也可以用 `node tools/serve-plugin-repo.mjs --port 11551`
起本机只读 Git 服务（隧道地址 `https://www.u3928660.nyat.app:10272/smallphone.git`）。

## 消息删除（0.1.1 · 模拟试玩后补）

- 消息管理页每条记录可两步确认删除（删除 → 确认删除），通过 messages 模块公开的 `deleteStoredMessage(id)`。
- 只从手机总账移除，不改酒馆聊天；编号写入 `state.modules.messages.ignoredIds` 墓碑并保存，
  回扫/刷新/同楼层重捕获都不会复活；重新生成的新消息正常入库。
- 被删消息的引用条走既有兜底：`回复 X：原消息未找到（编号）`；未读角标同步更新。

## 消息管理搜索与筛选（0.1.1 · 模拟试玩后补）

- `buildMessageManagerViewModel(state, limit, { query, kind: 'all'|'private'|'group', unreadOnly })`
  支持按正文 / 会话名 / 发言人 / 消息编号搜索（大小写不敏感）、类型与只看未读筛选；`total` 为总账条数、`matched` 为筛选后条数。
- 消息管理页提供搜索框、类型 chips、只看未读复选框、清除筛选与无匹配空态；未读记录有红色「未读」标签。

## 日历 v1 · 聊天日历（0.1.1 · 模拟试玩后补）

- `src/modules/calendar/view-model.ts` 纯函数：`buildCalendarViewModel(moduleState, { today, viewYear, viewMonth, selectedDate, kind })`
  生成 6×7 月历（周日开头、真实前后月日期、今天/选中标记、每天私聊/群聊计数与总数）、选中日当天记录（时间升序）。
- `View.vue`：全部/私聊/群聊筛选、翻月、点日期查看当天聊天记录、空态；只读真实消息总账。
- 旧版日历里的 AI 日程/事件格式尚未定义，本版不显示日程也不伪造；后续定义格式后再接日程层。

## 设置子项详情（0.1.1 · 模拟试玩后补）

- `src/modules/settings/view-model.ts` 纯函数：`buildUserFields` / `buildContactRows` / `buildGroupRows` / `buildLibrary` / `formatRoleCode`。
- 设置页用户数据、角色数据、头像背景库、音乐库、表情包库五行可点击展开/收起，只读显示角色卡真实数据（联系人 internal id / 角色码、群成员、缩略图、字体当前使用标记、完整音乐与表情清单）；模块开关逻辑不变。

## 全部已读（0.1.1 · 模拟试玩后补）

- `markAllConversationsRead()`：清掉全部记录的 unread 标记并保存，返回清除条数；只改未读，不动消息。
- 会话列表右上角在有未读时显示「全部已读」按钮（`data-sp-test="mark-all-read"`），无未读时保持相机图标。

## 消息管理「去聊天」（0.1.1 · 模拟试玩后补）

- `resolveConversationByName(name)`（messages/service 导出）按会话真实名/展示名解析出 ConversationSummary。
- 消息管理行内「去聊天」调用 `openConversation(name)` 写 store.activeConversation 并切到 messages；MessagesApp 读取/监听 activeConversation 打开对应 ChatDetail，手动选会话与返回同步维护它。

## 拖动位置与 Esc（0.1.1 · 模拟试玩后补）

- `src/app/shell/phone-position.ts`：localStorage `smallphone_phone_drag_position` 存取 {x,y} 偏移，坏数据/不可用存储回退 (0,0)，`clampOffsetToViewport` 保证至少约 120px 可见。
- PhoneShell 拖动松手保存偏移、挂载时恢复；手机打开期间按 Esc 关闭（卸载移除监听）。
