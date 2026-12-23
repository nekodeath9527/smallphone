# 小手机（SillyTavern 原生扩展）

版本：`0.1.0`（V0.1 重构第一段）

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
