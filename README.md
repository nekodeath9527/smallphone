# 小手机（SillyTavern 原生扩展）

版本 `1.12.0`

- **V1.12.0 重点（2026-12-30，按用户截图反馈与《用户要求文件夹\V1.12-行内时间与转写规则.md》）**
  - **消息行自带时间（精确到秒）**：`<phone_message>` 行格式改为 `<发言人名字>:[YYYY-MM-DD HH:mm:ss]<正文>`——头行不再写 `时间:`，每条消息的时间写在行首方括号里（精确到秒、按剧情递增），插件直接用行内时间派生 20 位编号（同楼层单调顺延防撞号），显示时间与编号时间一致。头行时间与旧的 `序号:正文` 行格式继续兼容（老楼层不丢）；行首编号后写名字 / 序号两种写回都认。
  - **转写规则改为必须复述**：用户楼层里「【用户发出的手机消息】」（原「我发出的」）下面的内容，AI 必须原样转写成 `<phone_message>` 块——头行与消息行逐字照抄（含行首编号与 `00:` 行首），禁止改写、增删内容；预发送展开文本恢复行首 20 位编号（`000225… 00:正文`），这是用户消息进入手机总账的唯一途径。
  - **不再保存用户消息本机副本**：酒馆 MESSAGE_SENT 只把气泡标记为已发送，不再写 `sentUserMessages` 副本——手机总账只认正文里转写的内容（小手机内的预发送气泡保留，因为酒馆发送后不会替手机保存）。聊天详情把发送后未转写的气泡按编号时间并入消息排序，不会排到 AI 回复后面。
  - **提示词去第一人称**：注入全文不再出现「我」的自称——联系人表首行改为 `00 - 用户名（用户本人）`，最近消息里用户消息的发言人用用户名，「我发出的手机消息」标记改名「用户发出的手机消息」。
  - **注入格式去掉「私聊:新」概念**：头行直接写对方网名，联系人表 / 群聊表里没有的名字由插件自动登记（`私聊:新 + 名字:` 旧写法仍兼容，解析层保留）。
  - **卡片优化**：论坛 / 动态卡兼容 AI 常写的中英文键名（作者/正文/时间/点赞/评论/replies/images/配图等，含单条动态与中英文混写），通用兜底渲染里「正文 / 内容」类键不再显示标签（整段正文直接展示）、「时间 / 日期」渲染为小字元信息，并新增键名别名（replies→评论、images→配图）。
  - 门禁：`vue-tsc --noEmit` 0；`vitest run` **132 files / 1715 passed**；`npm run build` 成功；版本 1.12.0。

- **V1.11.0 重点（2026-12-29，用户要求：删除「插入世界书提示词」、不要往世界书里插入条目、上下文注入格式去编号）**
  - **「插入世界书提示词」设置页下线**：该页维护的 `[phone_insert:…]` / `[phone_insert_note]` 旧世界书条目在新版毫无作用（提示词全部走上下文注入），且会教给 AI 旧编号格式。自动回复页「同步世界书」也不再写 `[phone_insert:…]`（只维护 `[auto_message:…]`）；上下文注入安装时会顺手清掉主世界书里旧版遗留的 `[phone_insert:…]` / `[phone_insert_note]` / `[auto_message:…]` 条目。「世界书管理」（用户手动查看/编辑自己的世界书）不受影响。
  - **注入格式去编号（格式不让 AI 输出编号）**：上下文注入全文不再出现任何消息编号——头行写名字（`私聊:对方网名 时间:HH:mm` / `群聊:群名 时间:HH:mm`），消息行写名字（`发言人名字:正文`；`我:` / `00:` 都算「我」）；联系人表只列 `网名（姓名）｜线上风格`、群聊表只列 `群名（成员:名字,…）`，编号列全部删除；「可引用编号」列表整段换成「最近消息」列表（名字+时间，每会话最多 2 条），原「可引用编号条数 N」改为「最近消息条数 N」。
  - **解析兼容**：解析器/派生器同时支持新旧块——新块按名字定位会话（注册表没有就自动登记新会话/新朋友）与发送者；旧编号块（含已写回编号的行）照常解析，老楼层不丢。插件内部仍派生 20 位编号并写回正文（行首 `编号 名字:正文`），提示词层剥掉手机块，AI 看不到编号。
  - **用户预发送展开文本去编号**：`【我发出的手机消息】\n私聊:月月 时间:HH:mm\n00:正文`（不再含 20 位编号与聊天编号；手机已自动保存，AI 不需要转写）。
  - **旧提示词链路整体退役**：`prompt-builder` / `effective-prompt` / `inject` / `overrides` / `app-prompt`（旧 `@18位编号` 格式文本，V1.9 起就不再被安装）连同其测试与孤儿 `info-model.ts` 一并删除；共享常量迁到 `platform/extension-prompt.ts`，启动清理改为 `clearLegacyPromptInjection()`（清空 `smallphone` / `smallphone_apps` 两个旧 key）。
  - 门禁：`vue-tsc --noEmit` 0；`vitest run` **132 files / 1711 passed**；`npm run build` 成功；版本 1.11.0（manifest / package / version.ts）。详见《用户要求文件夹\V1.11-删除世界书插入与格式去编号.md》。

- 剧情时间栏写作【时间：2026-06-01 15时】，在正文首行及跨小时处更新。设置中的「使用现实时间」默认关闭。
- 新消息预填为 (message:编号)。24 位编号由插件生成，使用 4 位十六进制楼层、16 位 YYYYMMDDHHmmssSS 时间和 4 位十六进制发送者角色码。会话编号另存，兼容旧消息。
- 手机内生成的回复归到酒馆末层，删除楼层会清理关联消息和应用数据。请求中点击 ■ 可中止 AI 回复。
- 私聊和群聊点击「发送」只加入预发送队列。点击右上角「AI 回复」后，按发送顺序处理本轮消息，成功后清除对应的预发送编号。
- 手机回复会将自动填充预设选取的酒馆剧情、匹配的世界书内容发给配置的外部 AI。旧脚本专用标签独立于世界书常规启用状态。
- 升级后默认关闭尾部追加，已有楼层正文保持原样。

> **1.7.0 重点（2026-12-28，用户「继续改」）**
> - **正则管理升级**：新增 `src/app/custom-regex.ts` + 扩展 `src/modules/settings/ui/RegexPage.vue`。1.6.0 的 22 条内置规则开关不变，新增「自定义显示正则」列表：添加 / 编辑 / 启用停用 / 上移下移 / 删除 / 试运行 / 清空草稿，最后统一「保存并重绘」。
> - **字段与校验**：`name / pattern（RegExp source，不用首尾 /）/ flags（g i m s u y，默认 g）/ replacement（支持 $1、$& 等）/ enabled`；存本机 localStorage `smallphone_custom_display_regex_v1`，最多 80 条。空匹配、非法语法、非法/重复标志在编辑器和保存处都有可读错误并被拦截；存量坏规则保留在列表里报错、可编辑或删除修复。
> - **执行顺序（延续 V1.5 最低优先级）**：酒馆展示正则 → 小手机自定义显示正则（按列表顺序）→ 小手机内置规则过滤 → 卡片渲染。自定义规则在 `parseChatBodyBlocks` 之前生效，只影响能解析出小手机正文块的消息显示（也可把普通文本改造成手机块）；普通剧情正文不单独替换。不改楼层原文、消息总账或世界书；不写酒馆 `extensionSettings.regex` / 角色 `regex_scripts`，不调用酒馆正则保存接口。禁用或语法错误的规则跳过；每条消息只读一次规则（一次扫描缓存）。
> - **重绘**：保存时继续 `invalidateChatBodyRender()` → `scanChatBody`；未保存的规则只在页面草稿和试运行里，不影响正文。
> - **聊天消息保存更稳**：`app/store.ts::saveNow` 在聊天文件保存失败时立即返回 false、**不再继续保存角色卡**（不会发 `__@@UNSET@@__` 哨兵删掉角色卡里仍存的旧消息备份）；聊天已切走（chatId 不一致）时整次保存取消，连角色卡也不保存（避免旧聊天状态写到新聊天上下文）。
> - **门禁**：`vue-tsc --noEmit` 0；`vitest run` **131 files / 1757 passed**（V1.6.0 = 130 / 1747；新增 `tests/custom-regex.test.ts` 6、`regex-management-ui` +3、`chat-scoped-messages` +1，共 +1 file / +10 tests）；`npm run build` → `dist/index.js` 2,405,671 B / gzip 591.44 kB，`dist/index.css` 412,785 B / gzip 64.72 kB；335 modules；版本 1.7.0（manifest / package / package-lock / version.ts fallback）。
> - **真酒馆 QA（18769 + 19269；`_work/qa-v170-regex.mjs`、`_work/qa-v170-chatflow.mjs` 及对应 result.json，截图 `测试截图_1.7.0/` 8 张）**：
>   - 初始 1.7.0 / 聊天 11 楼 / 19 卡 / 聊天文件 records 8 / 自定义规则空 / 内置关闭列表 `[]` / 酒馆 regex 0。
>   - 真 UI 添加自定义「QA晚霞改字」（`晚霞真好看` → `[QA自定义晚霞]`，g）：草稿试运行生效、未保存时 storage 为 null；点保存后 localStorage 存 1 条，19 张卡不变，消息 1 卡片文本为改后文字且不再含「晚霞真好看」，楼层原文不变，酒馆 regexCount 仍 0。
>   - 顺序验证：临时酒馆全局展示正则先把「晚霞真好看」改成「QA酒馆先改文本」，自定义第二条规则再把该文本改成 `[QA自定义在酒馆后]`；卡片最终只显示 `[QA自定义在酒馆后]`（无中间文本，也没有第一条自定义输出），原文不变，19 卡；移除酒馆临时规则后重渲染回到 `[QA自定义晚霞]`、regexCount 0。
>   - 清空自定义规则并保存：19 卡、恢复「晚霞真好看」、无自定义残留，localStorage custom 为 null、内置关闭列表 `[]`、regexCount 0、disabledExtensions []。
>   - **新聊天消息闭环**：开新聊天（空态 / 0 卡 / `chatMetadata.smallphone=null`）后注入一条 assistant `phone_message`（私聊:0001，主视角 00，序号 05:新聊天专属消息）→ 插件自动补 20 位编号 `00022612282010000001` 写回楼层；新聊天记录 1 条、`sourceChatId` = 新聊天、`sourceFloor=2`；新聊天 `.jsonl` 头部 smallphone records 1，旧聊天文件仍 8 条；**刷新**后仍在新聊天，records 1 / cards 1，消息页只显新消息、旧文案 0 泄漏；切回旧聊天 records 8 / cards 19 / 不含新聊天消息；删除测试新聊天后 final 仍旧聊天 8 条 / 19 卡 / regex 0。
>   - 控制台 0 插件 error（仅酒馆自身外部图片 `files.catbox.moe` 的 `ERR_CONNECTION_RESET` 与既有 SecurityError / deprecated / substituteParams warnings）。
> - **边界**：自定义规则仅正文显示；不支持写酒馆全局/角色/提示词正则，也没有导入/导出；无超时保护（复杂正则有卡顿风险）；纯剧情正文不被普通替换改写（除非规则把它改造成手机块）；仅 localStorage 本机所有角色共用，最多 80 条。

> **1.6.0 重点（2026-12-28，用户要求：新聊天不能读到旧聊天消息、消息保存从角色卡改到聊天文件、小手机里加正则管理）**
> - **消息总账改存聊天文件**：新增 `src/app/chat-state.ts`，在 `chat_metadata.smallphone.modules.messages` 里保存 `records / ignoredIds / lastDeleted`；写的时候先 `context.updateChatMetadata`，再调用酒馆自己的 `saveMetadata()` / `saveChat()`（落进 `.jsonl` 聊天文件头）。不碰旧 `tavern_helper.variables`。
> - **角色卡不再保存消息**：`core/card-state.ts::saveCardState` 新增 `persistState` / `unsetModuleKeys` 选项；`app/store.ts::saveNow` 先保存当前聊天的消息到聊天文件，再用去掉 `modules.messages` 的角色卡快照保存角色卡，网络请求里 `modules.messages = __@@UNSET@@__`（哨兵）让服务端真正删除旧版误存进卡里的消息 key。`beforeunload` 的 keepalive 角色卡体同样不含消息。
> - **新聊天不读旧聊天**：`store.ts` 新增 `phoneStore.chatId`，初始化 / 切换时从当前聊天文件头重新挂消息；同一张卡换聊天（`CHAT_CHANGED`，avatar 不变）也会 reload。修复了真实酒馆中插件比角色先就绪时监听漏注册的问题：`onActiveCharacterChange` 现在在 `initializeStore` 一开始就注册；`index.ts::syncIfStoreMissed` 同时比较 avatar 与 chatId，保证 store 漏掉时也会 reload。
> - **旧版角色卡消息迁移**：升级后首次加载把旧 `modules.messages` 先归档到本机 localStorage（`smallphone_legacy_messages_v1`，仅过渡备份），再按 `sourceChatId` 或「记录编号出现在当前聊天正文里」把属于当前聊天的记录迁进该聊天文件；新聊天匹配不到旧记录 → 空总账；之后打开旧聊天仍可从归档取回。归档不作为界面数据源。
> - **并发保护**：`saveNow` 若发现当前 `chatId` 已切走（`phoneStore.chatId !== getActiveChatId()`）会取消本次消息保存并返回 false，避免把旧聊天消息写进新聊天文件；角色卡保存仍按角色级数据处理。
> - **正则管理**：新增 `src/app/chat-body-rules.ts` + `src/modules/settings/ui/RegexPage.vue`，设置页新增 `设置 → 正则管理`。按旧版「手机正则」面板同款分组列出 22 条小手机内置显示规则（13 条应用卡片 + 5 条 V0.2 新模块 + 4 条正文规则），可逐条开关 / 恢复默认 / 保存并重绘；保存位置为 localStorage `smallphone_chat_body_disabled_rules_v1`，首次没有新键时兼容读取旧版 `abstract.phone.localRules.64` 已关闭的显示规则 id。关闭规则只过滤插件正文块（酒馆正则处理后的文本、插件渲染前），不写酒馆全局/角色正则、不改楼层原文、不影响消息入库。旧版 16 条「发送和编辑时转换」输入规则在新 V0.2 协议中已不使用，页面如实说明，不提供假开关。
> - **重绘**：`chat-body-render.ts` 新增 `invalidateChatBodyRender()`（恢复已接管正文并清缓存），正则开关保存后先 invalidate 再 `scanChatBody`；否则 rawHash 未变会被「已渲染」跳过。
> - **门禁**：`vue-tsc --noEmit` 0；`vitest run` **130 files / 1747 passed**（V1.5.0 为 127 / 1734；新增 3 files / +13 tests：`chat-scoped-messages` 4、`chat-body-rules` 6、`regex-management-ui` 2，`chat-body-render` +1，`save-sentinel` 改为验证 messages 只走聊天文件）；`npm run build` → `dist/index.js` 2,388.10 kB / gzip 587.04 kB，`dist/index.css` 410.36 kB / gzip 64.36 kB；版本 1.6.0（manifest / package / package-lock / version.ts fallback）。
> - **真酒馆 QA（18769 + 19269；`_work/qa-v160.mjs`、`qa-v160-result.json`，截图 `测试截图_1.6.0/` 6 张）**：1.6.0 加载后旧聊天 8 条记录从角色卡迁入聊天文件（卡片 19 张、`chat_metadata.smallphone.modules.messages.records=8`；角色卡 PNG 的 `modules` 已无 `messages` key）；设置 → 正则管理显示 22 条；关闭「论坛」→ 保存并重绘后卡片 19 → 17、`forumCards=0`、localStorage 记下规则 id、酒馆 `extensionSettings.regex` 仍为 0 条；恢复默认 → 19 张；开新聊天 → `chatMetadata.smallphone=null`、新聊天文件头无 `smallphone`、消息页 8 个会话全「暂无消息」、点入 0 条消息（旧文案 0 泄漏），`cards=0`；切回旧聊天 → `records=8`、19 张卡、旧文案恢复；删掉测试新聊天后旧聊天正常。控制台 0 插件错误（只有 5 条酒馆自身外部图片 `files.catbox.moe` 的 `ERR_CONNECTION_RESET`、酒馆 SecurityError/deprecated warning）。详见《验收记录.md》V1.6.0。
> - **已知边界**：消息落聊天文件依赖酒馆 `context.chatMetadata` + `saveMetadata/saveChat`（SillyTavern 1.18 已核对）；旧版无该能力时不回退到写角色卡（避免把旧消息再带回新聊天），保存会报可读错误。其他模块（forum/dynamic/…、chat registry）仍是角色卡级，不在本次「消息总账」迁移范围。正则管理只覆盖小手机内置显示规则；旧版 16 条输入转换规则与酒馆自己的全局/角色正则不在此页（酒馆正则仍在酒馆正则设置里管理）。localStorage 归档只用于升级迁移，跨设备不迁移；普通消息本身随聊天文件可跨设备。

> **1.5.0 重点（2026-12-28，用户要求：小手机正则不要导入全局、直接由插件完成、插件正则最低优先级）**
> - **不导入全局**：插件不写酒馆 `extensionSettings.regex`、不写角色 `regex_scripts`、不调用 `saveScriptsByType`；原卡/用户自己的正则原样保留。全部小手机正文处理由插件自己的 `app/chat-body-format.ts` + `chat-body-render.ts` 完成，提示词隐藏由 `app/prompt-stripper.ts` 完成。
> - **酒馆正则先执行**：新增 `app/tavern-regex.ts`。正文展示先调用酒馆自己的 `scripts/extensions/regex/engine.js` → `getRegexedString(raw, placement, { isMarkdown:true, depth, characterOverride })`，参数与酒馆 `messageFormatting` 的展示阶段一致（AI_OUTPUT / USER_INPUT / narrator 的 SLASH_COMMAND；depth 跳过系统消息计算），让全局 / 角色 / 预设展示正则先跑完。
> - **插件正则最低优先级**：`scanChatBody` 只解析**酒馆正则处理后的文本**，再切手机块、插占位、调用酒馆 `messageFormatting` 做 Markdown/消毒并 hydrate 卡片。也就是说：酒馆正则先改（包括改 `phone_message` / `phone_forum` 内部文字、删掉块、甚至从普通文本生成手机块），插件再处理；插件不会抢在酒馆前面保护手机块。
> - **不重复执行酒馆规则**：第二次 `messageFormatting` 只做 Markdown 时，同步临时在 `extensionSettings.disabledExtensions` 里放入 `'regex'`，`finally` 立即还原（不落盘、不改规则列表）。酒馆引擎不可用/旧环境时退回直接解析原文的旧路径，不阻断手机功能。
> - **提示词仍是插件最后一步**：`app/prompt-stripper.ts` 继续订阅 `GENERATE_AFTER_COMBINE_PROMPTS` 与 `CHAT_COMPLETION_PROMPT_READY`（都在酒馆全部正则之后），在发给 AI 前剥掉 `<phone_*>`；`index.ts` 中它是插件内最后安装的正则相关步骤。
> - **测试**：新增 `tests/regex-priority.test.ts` 8 条（酒馆先改消息/模块 JSON、删块、造块；不写全局/角色正则；placement/depth 与酒馆一致；临时挂起还原）；`chat-body-render.test.ts` 更新为异步扫描。`vue-tsc --noEmit` 0；`vitest run` **127 files / 1734 passed**（同时把两条依赖真实日期的生成测试固定到 `Date.now` 的测试时钟，避免跨日误报）。
> - **真酒馆 QA（18769 + 19269）**：重载后现有 11 层 / 19 张卡片正常；临时全局展示正则 `晚霞真好看|图书馆三楼靠窗的座位热不热 → 酒馆正则先改的晚霞与标题` 后重渲染，正文 13 张卡片与周围正文都显示改后文字、楼层原文不变、无 `<phone_` 标签泄漏；`晚霞 → [晚霞]` 只执行一次（无 `[[晚霞]]`）；普通文本经酒馆正则生成 `<phone_message>` 后插件成功渲染卡片；移除临时规则后恢复原样，`extensionSettings.regex` 始终只有测试临时规则、插件没有新增任何规则。详见《验收记录.md》V1.5.0。
> - **已知边界**：最低优先级依赖酒馆 1.18 的 `extensionSettings.disabledExtensions` 可临时挂起与 `scripts/extensions/regex/engine.js` 可导入；不满足时退回原文解析（旧优先级行为），不会阻断。正文只影响显示 DOM、不改楼层原文；插件正则处理的是酒馆正则的输出，若酒馆规则把手机块改成无法解析的形状，插件按现有错误卡兜底。提示词隐藏的“最后一步”是相对酒馆正则与插件内部步骤而言，不保证其他第三方扩展在之后注册的处理器。

> **1.4.0 重点（2026-12-26，按交接待办 + V0.2 §6/§5）**
> - **尾部追加改格式（V0.2 §6）**：手机内部生成的聊天回复（AI 回复按钮 / 发消息后自动回复）在开启「聊天追加到最后楼层」时，**直接往最后一楼正文末尾追加一个带 20 位编号的标准 `<phone_message>` 块**；不再生成 `<abphone_tail_7f3c91>` / `<phone_append>` 尾包装，也不再生成 `<chat_history>`。
>   - 块格式：头行 `私聊:0001 主视角:00 时间:HH:mm` + 每条 `20位编号 序号:正文`（如 `000C2612262211000001 05:回复内容`）；编号里的楼层 = 实际追加到的助手楼层；聊天编号/发送者序号都来自聊天注册表与联系人角色码。
>   - `reply-generation.ts` 入库前先用 `resolveAppendTargetFloor()` 定位最后一楼助手楼层，以 `{ floor, tailAppended: true }` 入库；追加成功后 `linkAppendedMessagesToFloor()` 给记录补 `sourceChatId/sourceFloor`；通知文案「已生成 N 条回复，已追加到最后一楼正文」。
>   - 回扫/刷新以行首 20 位编号为准（`fixedFromText`），不重算、不重复；正文行时间按编号解码（含秒）；空块清理：删掉块内最后一条消息时，空壳 `<phone_message>` 一并移除。
>   - 整层重新生成/编辑后不再有手机块时，按来源对账把该层旧版本记录（含尾部追加记录）移除（`ingestPhoneMessagesV02` 纯剧情楼层也会对账；需有 chatId）。
>   - 正文卡片的「尾部追加」识别：记录上的 `tailAppended` 标记 + 块内固定编号（`markTailAppendedBlocks`）→ 默认折叠 + 「尾部追加」徽标（观感与上一版一致）；旧楼层里的 `<abphone_tail_7f3c91>` / `<chat_history>` 仍只读显示兼容。
> - **修复：内部生成的联系人消息不再被当成「我」**：`ingestAutoReplyMessages` 原来给所有内部消息写 `seq='00' / roleCode=0` → 聊天详情按「我」靠右显示；现在发送者序号取联系人自己的角色码（找不到用稳定哈希 10–FF），`00` 只留给用户本人。自定义回复 / 自动回复 / 一起听对白 / 群聊消息都正确显示为对方（左气泡）。
> - **消息管理显示 / 删除用户本机消息**（V1.3.1 待办）：列表合并总账 records + 当前角色本机保存的用户预发送消息（`smallphone_sent_user_messages_v1`，按 avatar 归属）；同 20 位编号以总账为准去重；本机消息带「本机」徽标 + 发言人「· 我」，不算未读（「只看未读」排除），支持搜索（编号/会话/正文/「我」）、私聊/群聊筛选、加载更多；计数区分「总账 N 条」「本机用户消息 M 条（不计入总账）」。
>   - 删除本机消息：两步确认，只调 `removeSentUserMessage` 移除本机副本（localStorage 同步），**不改楼层正文、消息总账和角色卡**，不进撤销快照、不可恢复；批量删除把本机与总账分开处理。
>   - 文案修正：总账记录删除说明改准确（V0.2 二十位记录先从楼层正文删编号行再移出总账；旧 18 位历史记录只删总账）。
> - **§5 其余 App 生成提示词带上上一版时间**（V1.3.0/V1.3.1 待办）：forum / dynamic / live / email / calendar / diary / browser / map / utility / camera / phone 电话对白 共 11 个生成入口：提示词带「已有数据最新时间 + 最近若干条 + 当前时间」，并明确要求新内容时间晚于基准（日期+时间型同时约束日期与时间，跨天顺延）；无已有数据时以当前时间为基准；各 generation 增加可选 `now?: number`（测试用）；输出 JSON 契约不变。`settings/data-generation` 无时间语义，不适用；`camera/image-gen` 绘图提示词不在范围。
> - **门禁**：`vue-tsc --noEmit` 0；`vitest run` **126 files / 1726 passed**（+2 files / +61 tests；新增 `tail-append-v02` 7、`sent-user-message-manager` 18，重写 `chat-body-append`，§5 新增 29 等）；build `index.js` 2,364.67 kB / gzip 580.90 kB，`index.css` 409.60 kB / gzip 64.25 kB；版本 1.4.0。
> - **真酒馆 QA（18769 + 19269；截图 `测试截图_1.4.0/`）**：AI 回复 → 最后一楼追加带编号 `<phone_message>`（无尾包装）→ 记录 `seq=05` / `tailAppended` / `sourceFloor=12` → 聊天气泡为遇露左气泡 → 正文卡默认折叠 + 「尾部追加」→ 世界书含新编号 → 刷新仍在；消息管理两步删除 → 先删正文编号行再删总账 → 删最后一条后空壳块清理、刷新不复活；整层重生成后 2 条尾部追加记录被对账移除；发消息真实发出 → 自动回复 2 条 + 追加 + 本机消息保存 → 消息管理显示/搜索/「只看未读」排除/两步删除本机副本；动态 AI 刷新提示词核对带上一版时间与「晚于」规则。详见《验收记录.md》V1.4.0。
> - **已知边界**：尾部追加只由 `generateChatReply`（AI 回复 / 发消息后自动回复）在 `chatAppendToLastMessage` 开启时发生；`GENERATION_ENDED` 的 auto-reply（app/auto-reply）仍只入库不追楼层；尾部追加卡片的折叠识别依赖记录 `tailAppended`（记录丢失而正文块还在时按普通正文卡展开）；本机消息只在本机浏览器、不随角色卡导出/换设备同步，删本机副本不可撤销；live/map/utility/电话对白的输出契约没有时间字段，落库时间仍由当前时间决定。

> **1.3.2 重点（2026-12-26，用户要求：正文里的小卡片默认展开、追加在尾部的默认折叠，效果跟小手机脚本一样）**
> - `chat-body-render.ts` 新增 `resolveCardOpen(block, prefs)`：
>   - 正文里的卡片（不在尾部追加包装内）默认 **展开**（`<phone_message>` 气泡卡、各 `phone_*` 模块卡、旧 `phone_module` 兼容卡、纯文本聊天卡、chat_history 卡全部）；
>   - 尾部追加包装（`<abphone_tail_7f3c91>` / `<phone_append>`，即 `block.appended`）里的卡片默认 **折叠**；
>   - `ab-phone-v4-expand` 显式偏好优先（`true` 展开 / `false` 收起）；追加的聊天卡沿用旧版 `batchPrivate` / `batchGroup` 偏好键。
> - 设置 → 其他设置 →「正文卡片 · 默认展开」：复选框默认反映新默认（正文类勾选、追加类不勾选）；勾选/取消只写被切换的那一项（true=强制展开 / false=强制收起），未碰过的类型继续跟随默认。
> - 门禁：`vue-tsc` 0；`vitest run` **1665 passed**；build index.js 2,328.39 kB / gzip 570.53 kB，index.css 409.60 kB / gzip 64.25 kB。
> - 真酒馆 QA：现有 16 张正文卡全展开；新注入一层（正文 phone_message + 正文 forum + `<abphone_tail_7f3c91>` 内 chat_history）→ 前两张 `open=true`、尾部那张 `open=false` 且带「尾部追加」徽标；控制台 0 错误（截图 `19-default-open-body-closed-tail.png`）。

> **1.3.1 重点（2026-12-26，用户补充要求）**
> - **「带时间」= 插入提示词里的每条消息都带时间**：
>   - 世界书条目「可引用编号」行：`20位编号 序号 时间 摘要`（每条都带 HH:mm / HH:mm:ss）；
>   - 世界书「各模块摘要」每条加时间标签：`[HH:mm] …` / `[YYYY-MM-DD] …`（论坛/动态/直播/邮箱/日历/日记/浏览器/地图/电话/人物…）；
>   - 内部 AI 提示词：`reply-generation` 的最近对话上下文改为 `HH:mm 发言人: 正文`、我方气泡 `HH:mm 正文`；`auto-reply` 新增「最近消息（每条都带时间）」上下文（每会话最近 3 条，含本机保存的用户消息）；`listen-dialogue` 原本就带时间；论坛/直播/邮箱的「已有内容」列表也带时间；
>   - 世界书「每个聊天最后一条消息时间」+ 内部 AI 的 last-time 基准都包含本机保存的用户预发送消息。
> - **用户预发送消息由手机自己保存一份**（`modules/messages/outgoing-store.ts`，localStorage `smallphone_sent_user_messages_v1`）：
>   - 预发送消息在酒馆真正发出（`MESSAGE_SENT`，0 基用户楼层下标）后：手机保存副本，**不写消息总账 records / 角色卡数据**（用户楼层永不入库、不读 user 楼层、不再依赖 AI 转写）；
>   - 副本格式与正文输出 `<phone_message>` 块一致：头行 `私聊:聊天编号 主视角:00 时间:HH:mm` + `20位编号 00:正文`（`block` 字段存整块文本，`parsePhoneMessageBlock` 可解析）；带 `time/dateTime/floor/avatar/chatId`；
>   - 手机聊天里显示为右侧气泡（`已发送 · 小手机本机保存（不写入总账/角色卡）`），刷新/切聊天后仍在；与 records 同编号去重（以 records 为准）；
>   - 世界书回流把本机保存的用户消息带时间写进「可引用编号」「最后消息时间」（`userMessages` 选项）；`MESSAGE_SENT` 保存后立刻触发一次回流；
>   - 写法说明改为：用户楼层里「【我发出的手机消息】」是用户自己发的，手机已自动保存，不要在回复里重复输出成 `<phone_message>` 块（删除原来的「必须转写」规则）。
> - **QA 中发现并修复的 V0.2 关键 bug**：`normalizeStoredMessage` 曾拒绝 20 位记录（缺 `roleCode`、偷看 `kind='peek'`）→ `getMessageRecords()/getConversationRecords()` 读不到任何 V0.2 记录 → 聊天详情/未读/会话列表「暂无消息」都看不到记录（消息管理直读原始数组所以正常）。已修：`roleCode` 由 `seq` 推出；`peek` 归一为 `private`（会话名含逗号）；保留 `chatCode/seq/perspective/v20/fixedFromText` 字段。
> - **聊天详情**：`seq 00`/`roleCode 0` 的「我」记录也按右侧气泡显示（`.msg-row--out-record`，头像在右）；records 与本机保存的用户消息按时间合并排序。
> - 门禁：`vue-tsc` 0；`vitest run` **1665 passed**（新增 sent-user-messages 9 + sent-user-message-ui 2 + normalize 回归 1）；build index.js 2,327.66 kB / gzip 570.58 kB，index.css 409.60 kB / gzip 64.25 kB。
> - 真酒馆 QA：发消息→`(20位编号)`→展开→模拟用户楼层+MESSAGE_SENT→手机保存副本（block 同 `<phone_message>`、floor 9、avatar 1-20.png）→records 仍 7 条不变→世界书含 `00092612261030130001 00 10:30:13 QA补充：我十分钟后到`→刷新后气泡仍在（本机保存）→聊天详情可见 6 条 records + 1 条本机用户消息（「我」记录靠右）。截图 `15/16/17`。

> **1.3.0 重点（V0.2 · 按《V0.2-标签协议与世界书注入要求.md》重构）**
> - **标签协议**（`modules/messages/core/phone-protocol.ts` + `core/app-content.ts`）：
>   - AI 正文里的手机内容改为 `<phone_*>…</phone_*>` 块：`<phone_message>`（行格式）+ 各模块 JSON 标签（`phone_forum` / `phone_forum_post` / `phone_forum_comment` / `phone_dynamic` / `phone_dynamic_home` / `phone_dynamic_reply` / `phone_live_list` / `phone_live` / `phone_music` / `phone_call` / `phone_listen_together` / `phone_calendar` / `phone_diary` / `phone_email` / `phone_browser` / `phone_map` / `phone_plot_characters`；辅助映射 `phone_camera` / `phone_forum_reply` / `phone_dyn` / `phone_dcm`）。
>   - 只认闭合标签；代码围栏内的标签不处理；未知 `phone_*` 标签：捕获忽略、提示词隐藏照常剥、不报错不猜类型。
>   - 旧 `<phone_module type=…>` / `<phone_app>` **停止解析入库与生成**（§6）；旧楼层正文仍按只读显示兼容渲染成卡片（`parseLegacyPhoneModuleBlocks`）。
> - **`<phone_message>` 块**：头行 `私聊:<聊天编号|新> 主视角:<序号> 时间:HH:mm` + `序号:正文` 行；`私聊:新` 需 `名字:<网名>`，`群聊:新` 需 `群名:<群名>`（可选 `成员:<序号,…>`）；主视角非 00 且 00 不在参与者里 = 偷看。
> - **聊天注册表**（`modules/messages/core/chat-registry.ts`）：每个聊天首次创建时分配 4 位 hex 聊天编号（0001 起、0000 保留、不回收）；新人物分配 01–FF 首个未占用角色码并登记联系人，新群登记进 `profile.groups`；`私聊:新` 块内非 00 行自动重映射到新人物角色码并改写正文序号。
> - **20 位消息编号**（`FFFF` 楼层 + `YYMMDDHHMMSS` + `CCCC` 聊天编号）：插件自动派生并**写回楼层正文**（行首 `20位编号 序号:正文`；同块同分钟按行序秒 +1 顺延，满 60 顺延下一分钟）；`私聊:新` 的「新」写回实际编号；写回后编号固定，后续扫描以正文编号为准不再重算（AI 复述用户消息时沿用原编号）。
> - **预发送**（§2.6）：手机内发消息 → 预发送码 `(20位编号)` → 展开为纯文本 `【我发出的手机消息】` + `私聊:0001 主视角:00 时间:HH:mm` + `20位编号 00:正文`（行首编号）；AI 转写复述 `phone_message` 块时沿用原 20 位编号 → 入库；用户楼层本身永不入库。
> - **删除 = 直接删楼层正文**（§2.7）：消息管理删除 20 位消息时先改楼层正文（删掉该编号行）→ 成功后才移出总账 → 即时保存；正文写回失败不动总账。编号行优先取 `record.sourceFloor`（转写用户的记录：编号里的楼层是用户楼层，编号行在 AI 转写楼层）。墓碑（ignoredIds）废弃；旧 18 位历史记录仍走旧只读/墓碑路径。
> - **提示词隐藏**（`app/prompt-stripper.ts`）：订阅 `GENERATE_AFTER_COMBINE_PROMPTS`（文本补全）与 `CHAT_COMPLETION_PROMPT_READY`（聊天补全）——两者都在酒馆全部正则之后 → 最后一步剥掉所有 `<phone_*>` 块（未知标签也剥、围栏内不剥）；不影响正文 DOM 渲染。
> - **世界书静默回流**（`app/worldbook-content.ts` + `app/worldbook-sync.ts`）：固定条目「小手机2数据」（constant）写进角色主世界书；无世界书时自动创建「小手机2世界书」并绑为角色主书（merge-attributes 写 `data.extensions.world`）；已有世界书只 upsert 自己这一条。内容 = 写法说明（精炼版，遵循 §4.1 写作原则）+ 联系人表（`序号 - 网名（线上风格）`）+ 群聊表（`聊天编号 群名（成员:…）`）+ 各模块摘要（楼层窗口默认 50 楼；0=不限；无楼层归属始终包含）+ 可引用编号（`20位编号 序号 时间 摘要`，默认 20 条）+ 每个聊天最后消息时间。兜底字数 4000：先砍最旧模块段 → 再砍最旧引用 → 再压行长度 → 硬截断。指纹没变不写；条目被删按名自动重建；保存成功后与防抖同节奏同步 + `GENERATION_ENDED`/`CHAT_CHANGED` 兜底。两个 `setExtensionPrompt` key（smallphone / smallphone_apps）**退役**，启动时清理残留，全插件只剩世界书一个注入点。
> - **保存层哨兵协议**（§8）：`saveCardState` 对比上次持久化快照，被删除的普通对象键在网络请求里写成 `__@@UNSET@@__`（服务端 `processUnsetSentinels` 真正删除），内存/live 对象保持干净；`beforeunload` 在存在未保存改动时拦截并 keepalive 尽力补发最后一次保存（§7）；删除类操作即时 `saveNow`。
> - **内部 AI 同规则**（§5）：`ingestAutoReplyMessages` 改为 V0.2 入库（20 位编号 + 聊天编号 + 时间强制晚于该会话最后一条，不满足自动顺延分钟）；auto-reply 提示词新增「各聊天最后一条消息时间」；reply-generation 原本已有 last-time 规则。
> - **正文定制卡片**（`app/chat-body-cards-v2.ts`）：`<phone_message>` → 聊天气泡卡（主视角靠右、序号→网名解析、语音/图片/转账等标记徽标、`@20位编号` 引用小条、按行序秒顺延显示时间）；`phone_forum(_post/_comment)` → 帖子卡（板块、作者、正文、互动数、评论楼中楼）；`phone_dynamic(_home/_reply)` → 动态流卡；`phone_live_list`/`phone_live` → 直播间卡（弹幕/排行/SC）；`phone_email` → 邮件卡（未读点/星标）；`phone_calendar`/`phone_diary`/`phone_browser`/`phone_map`/`phone_plot_characters`/`phone_music`/`phone_call`/`phone_listen_together`/`phone_camera` → 各自原生排版；未定制类型回退通用字段渲染；深色模式同步。
> - **设置页**：设置 → 世界书回流（`WorldbookSyncPage.vue`）：启用开关、条目位置/depth/order、楼层窗口 X、字数上限、可引用条数 N、条目全文预览（与写入同源）、同步状态/指纹/上次错误、立即同步。提示词页（`modules/prompts/View.vue`）改为 V0.2 世界书条目只读预览 + 复制。
> - **质量门禁**：`vue-tsc --noEmit` 0；`vitest run` → **122 files / 1653 passed**（新增 V0.2 测试 ~150 条并迁移旧测试）；`npm run build` → index.js 2,315.02 kB / gzip 566.44 kB，index.css 409.51 kB / gzip 64.23 kB；版本 1.3.0。
> - **真酒馆 QA（Tavern 18769 + Edge 19269，隔离数据 `.smallphone-qa`）**：注入含 phone_message ×2（私聊:新 / 群聊:新）/ 10 个 phone_* 模块块 / 未知 phone_zzz 的 AI 楼层 → 20 位编号写回（`私聊:0001` / `群聊:0002`，4 行编号，`05:` 序号重映射）；4 条记录、聊天注册表 2 个、联系人 05-遇露、摄影社群落卡；13 张卡片（含 2 张气泡卡 4 气泡、语音徽标、论坛帖、头像等）；世界书条目 1525 字含 05-遇露 / 0002 摄影社 / 可引用编号 / 最后时间；提示词隐藏两路均剥；删除（正文行消失+总账-1+即时保存）；预发送 `(20位)` → 展开纯文本行 → 模拟用户楼层不入账 → AI 转写沿用原 20 位编号入库 + 回复 05 遇露；删除转写消息（AI 楼层行删、用户楼层原文保留）；设置页/提示词页/preview/立即同步（fingerprint-unchanged）逐项通过。截图 `测试截图_1.3.0/`。
> - 已知边界：QA 酒馆没有可用外部 API，`Generate()` 在提示词阶段卡住，所以「点击酒馆发送后 ST 真发用户楼层」这一步用 `TavernHelper.createChatMessages([{role:'user',…}])` 模拟（与真实发送同一条 user 楼层存盘/读取路径）；所有手机内/外部 AI 生成链路仍走既有 mock/单测；§5「各 App 生成提示词携带上一版数据时间」只在 auto-reply / reply-generation 落地，其余 App 生成提示词待下一轮补齐。

> **1.2.0 重点**：用户要求「给酒馆正文里 AI 输出的消息和尾部追加的消息做正则渲染（包括所有的小模块），以及在小手机里发消息回复」。
> - **酒馆正文渲染** `app/chat-body-render.ts` + `app/chat-body-format.ts`：
>   - 覆盖所有小模块：`<phone_module>`/`<phone_app>` 全部类型（论坛 / 帖子详情 / 论坛评论 / 动态 / 个人主页 / 动态回复 / 直播广场 / 直播间 / 邮箱 / 地图 / 日历 / 日记 / 浏览器 / 人物生成 / 通话 / 音乐 / 一起听 / 相机 / 辅助功能…）都渲染成可折叠的「手机卡片」，通用字段渲染（键值行 / 数组条目 / 嵌套对象 / 评论），不再显示原始 JSON/YAML；
>   - 正文里的纯文本聊天块（`私聊：网名` / `群聊：群名` + `HH:mm …` 行）渲染成聊天气泡卡（私聊/群聊，群聊显示发言人）；
>   - 旧 `<chat_history target type>`（YAML）渲染成聊天气泡卡，`me: true` 我方靠右；
>   - 旧短标签 `<msg>/<dyn>/<dcm>/<add>/<add_friend>` 也渲染，`<send_message>` 隐藏；
>   - **尾部追加块** `<abphone_tail_7f3c91>…</abphone_tail_7f3c91>` / `<phone_append>…</phone_append>` 里的块渲染并带「尾部追加」徽标；标记本身不显示；
>   - 代码围栏里的示例不渲染；不改楼层原文（只改 `.mes_text` 显示 DOM，原文 `chat[id].mes` 不变）；不往酒馆全局/角色正则里安装任何规则，不污染用户正则设置；支持折叠偏好 `ab-phone-v4-expand`（旧键沿用）；**1.5.0 起先让酒馆正则执行完，插件再解析其结果（最低优先级）**；
>   - 用 MutationObserver 监听聊天 DOM（切聊天 / 新消息 / 编辑 / 滑动 / 重新渲染都会自动重渲染），卸载时恢复原显示。
> - **在小手机里发消息 → 自动回复**：聊天页发消息成功后（文本 / 语音 / 图片 / 转账 / 文件 / 位置 / 链接 / 图库 / 一起听邀请都算），约 0.8 秒防抖后自动调用外部 AI 生成对方回复（私聊 / 群聊；群发言人仍走白名单），直接进手机消息总账并带未读；开关「设置 → 自动回复 → 发消息后自动生成回复」存 `state.settings.chatReplyOnSend`，**默认开启**；关闭后仍可用「AI 回复」按钮手动生成；未配置 API 时只提示一次、不发请求。
> - **尾部追加（旧版兼容）**：当「其他设置 → 聊天追加到最后楼层（AI 回复写进正文尾部并渲染）」开启时，AI 回复/发消息自动回复成功后还会把同一份回复以 `<chat_history>` 包在 `<abphone_tail_7f3c91>` 里追加到最后一楼正文末尾（旧版 `abTail` 语义；已有尾部包装会合并，不重复标签）；随后正文渲染显示成带「尾部追加」徽标的聊天卡。**默认关闭**（只存手机）；开启后才写正文。
> - **数据保存仍与原版不同**：手机消息总账 / 各 App 数据全部在角色卡 `data.extensions.smallphone`（不写旧 `phone_data` / `phone_message_store` 聊天变量）；尾部追加只是「聊天正文显示/主剧情可见」的旧版兼容输出，不写回手机数据、不被消息捕获重复入库（`<chat_history>` 不是新版消息格式）。
> - **质量门禁**：`npx vue-tsc --noEmit` exit 0；`npx vitest run` → **113 files / 1552 passed**（新增 chat-body 24 条（render 16 + append 8）+ reply-on-send 4 条 + 自动回复 UI 2 条等）；`npm run build` 通过（315 modules；`dist/index.js` 2,236.94 kB / gzip 547.17 kB，`index.css` 403.33 kB / gzip 62.89 kB）。
> - **真酒馆 QA**：注入真实 AI 楼层（论坛/动态/邮箱/日历/日记 + 私聊/群聊 + chat_history + 尾部追加）→ 9 张卡片全部渲染、尾部徽标 1 个；手机内发消息 → 自动回复 2 条（`✅ 已自动生成 2 条回复`）；开启「聊天追加到最后楼层」后 → 最后一楼尾部追加 2 条 `chat_history` 并渲染成带「尾部追加」徽标的卡片。截图 `测试截图_1.2.0/`。
> - 边界：正文渲染只作用于当前打开聊天的 `.mes_text` 显示；不改写楼层原文；主剧情仍由酒馆当前模型生成；外部 AI 配置只存本机；未配置时不发请求。

> **1.1.0 重点**：用户要求「继续完善：绘图就是配置个绘图 API + 提示词；主要实现原版的小手机内的发消息后 AI 生成回复；别忘了数据的保存是和原版不一样的」。
> - **聊天 AI 回复** `messages/reply-generation.ts`：聊天页「AI 回复」按钮（私聊+群聊都显示）——收集我方气泡（pending/expanded/sent）+ 最近上下文 → 外部 AI（view `privateChat`/`groupChat`，格式指导自动带）→ 回复按新版格式入库（unread、**不挂楼层**、幂等去重、群聊发言人白名单）；与旧版 `fetchPrivateChatDataFromAi` 同机制，数据存角色卡 `modules.messages.records`；默认不写酒馆楼层（1.2.0 起可在「其他设置 → 聊天追加到最后楼层」开启尾部追加，见上）。
> - **真实绘图** `platform/image-gen.ts`：NovelAI（ZIP 解包）/ OpenAI（images/generations b64_json）/ Gemini（responseModalities IMAGE）三格式；前缀/后缀按配置组装；12 单测。绘图配置页「生成测试图」（prompt+预览）；相机「AI 生图」——画面描述生成真实照片（`imageDataUrl`）持久化进相册（幂等、`source='ai'`）。
> - **电话对白** `phone/call-dialogue.ts`：通话接通自动生成第一句；通话中用户说话 → AI 生成 {thought, content} 回复，逐条入库 `phone.dialogues`（floor null 幂等）。
> - **一起听对白** `music/listen-dialogue.ts`：一起听面板「AI 对白」→ 旧版同款 prompt（歌单/当前播放 extraInfo）→ 回复入与对方的私聊消息流。
> - **用户数据 AI 生成** `settings/data-generation.ts`：用户数据页「AI 生成数据」→ 按姓名安全合并（同名保留本地值只补空、新名追加 roleCode、素材去重、**绝不删除本地条目**——比旧版整体替换更安全）+ 两步确认。
> - **QA**：真酒馆实测聊天回复（2 条入库+幂等去重）、绘图测试生图（data URL 预览）、相机 AI 生图（照片 `imageDataUrl` 持久化 `source='ai'`）；单测新增 ~85 条；`npx vitest run` → **110 files / 1522 passed**；build 313 modules（index.js 2,198.84 kB / gzip 537.27 kB）。
> - 边界：生图走用户自配的绘图 API（未配置时按钮提示不假装成功）；聊天回复/电话对白只存手机（不进酒馆正文，与新版边界一致）；相机本地快门仍为 SceneArt。
> - 数据保存说明：全部写 `data.extensions.smallphone`（profile/assets/modules/settings），与旧版 `phone_data` 聊天变量 / `phone_message_store` / 楼层 `<chat_history>` 完全不同；升级不迁移旧聊天变量（0.1.0 起既有边界）。

> **1.0.0 重点**：用户要求「继续做未完成的小手机内部生成消息之类的，这些都跟小手机脚本一致」，并「以人类的视角玩酒馆找痛点」。
> - **外部 AI 适配层** `platform/external-ai.ts`（旧版 `callAiWithPreset` 的一致实现）：OpenAI 兼容 / Gemini 双格式、主/副 API 按 20 个视图映射（`viewApiMap`）、格式指导自动读「预设配置 → 自动填充」旧键 `phone_other_settings.formatGuide[view]`、超时/HTTP/空回复可读报错、`extractJsonPayload` 解析围栏/裸 JSON、可注入 fetch 供测试。
> - **自动回复（手机内部生成消息）** `app/auto-reply.ts`：酒馆 GENERATION_ENDED 后延迟 1.2s，按 `settings.autoReply.enabledApps` 合并一次外部 AI 调用，生成私聊/群聊消息（复用消息解析/编号/排序，unread，不挂楼层不被重生成清掉）、动态、直播间；自动回复页新增「立即生成」按钮；防重跑。
> - **各 App AI 生成/刷新**（均走 external-ai；手动生成 floor=null 持久保留、blockHash 幂等去重）：论坛「AI 刷新」/ 动态「AI 刷新」/ 直播广场「AI 刷新」/ 邮箱「AI 取信」（未读角标联动）/ 地图「AI 刷新」（全量快照，保留收藏笔记）/ 日历「AI 生成日程」/ 日记「AI 生成日记」/ 辅助功能「AI 生成人物设定」（可勾选写入主世界书 `<人物|名>名` 条目，与旧版同格式）/ 相机「AI 生成画面」（扩写拍摄描述）/ 浏览器搜索框直接走 AI（本地命中合并显示）。
> - **联网曲库搜索**：设置 → 音乐库新增「联网搜索」（vkeys.cn 公共接口，与旧版同款两步取链+可达性验证），可注入 fetch。
> - **人类视角试玩**：真酒馆全 App 点击走查（首页/消息/论坛详情点赞/动态/直播弹幕/邮箱详情/地图/日历/日记/相机/辅助/浏览器/设置 16 页），痛点复核 4 项均为 QA 脚本选择器误报，产品无阻断问题。
> - **QA**：external-ai 14 条 + 自动回复 13 条 + 四组 App 生成 82 条 + 联网曲库 9 条；真酒馆配 OpenAI 兼容 mock（`_work/mock-openai.mjs`）实测全部生成路径（论坛 5 帖、动态 3 条、直播 2 间、邮件 4 封、地图 4 地点、日历 3 条、日记 1 篇、浏览器 4 结果、自动回复 2 消息+1 动态+1 直播间）；截图 `测试截图_1.0.0/`。
> - **质量门禁**：`npx vue-tsc --noEmit` exit 0；`npx vitest run` → **103 files / 1443 passed**；`npm run build` 通过（307 modules；`dist/index.js` 2,133.71 kB / gzip 518.33 kB，`index.css` 394.20 kB / gzip 61.30 kB）。
> - 边界：外部 AI 配置只保存本机；「获取模型 / 各 App 生成刷新 / 联网曲库」会真实联网；主剧情仍由酒馆当前模型负责；旧版「绘图生图 / 一起听对白 / 通话对白」未接（绘图配置可保存，接真实生图属下一轮）；相机生成只写本地草稿。

> **0.2.5 重点**：用户要求「把旧小手机脚本设置里所有可设置的部分都做到小手机2扩展里」，并清掉酒馆测试时发现的测试消息残留。
> - **设置页全部可编辑**：用户数据 / 角色数据 / 头像背景库 / 音乐库 / 表情包库 / 角色图片库 / 地图数据从只读改为真增删改+保存；API 配置 / 绘图配置 / 预设配置（含自动填充）/ 世界书管理 / 插入世界书提示词 / 自动回复从「说明页」改为真实表单/世界书读写；其他设置补全显示设置与时间变量绑定。
> - **保留旧键兼容**：`phone_api_config`、`phone_novelai_config`、`phone_presets`、`phone_autofill_presets`、`phone_other_settings`、`phone_display_settings`、`phone_chat_custom_css`；数据写角色卡 `data.extensions.smallphone`。
> - **清理测试残留**：提示词示例不再含 QA 测试消息/人名/编号；论坛/动态/直播/邮箱/浏览器不再默认播种演示内容（新卡空态）；旧 `*-demo-*` 持久化数据会安全剔除；脚本里其余 QA 人名占位改为中性文案。
> - **质量门禁**：`npx vue-tsc --noEmit` exit 0；`npx vitest run` → **90 files / 1334 passed**；`npm run build` 通过（`dist/index.js` 2,048.77 kB / gzip 491.36 kB，`index.css` 387.10 kB / gzip 60.13 kB）。
> - 真实酒馆 QA：设置 16 个子页、各页编辑+刷新持久化、世界书读写/清理、显示设置生效、新卡各 App 空态、提示词无测试示例；截图 42 张在 `交付文件夹\V0.1-重构首版\测试截图_0.2.5\`。
> - 边界：API/绘图/预设/自动填充配置已真实保存，供后续本机生成动作读取；**主剧情仍由酒馆当前模型生成**，未接真实外部聊天/绘图调用。世界书/自动回复为兼容管理，不改新版主提示词注入方式。详见末尾「0.2.5 更新」。

> **0.2.4 重点**：按用户要求「把小手机脚本的功能拆成十几个部分、一部分一部分对比完成」——
> 旧版 V6.19 的每一项功能都在小手机 2 里有对应实现（对照清单见 `小手机2\对比清单-小手机脚本vs小手机2.md`）：
> - **消息类型对齐**：旧版 12 种消息体 → 新版 `core/message-kinds.ts` 14 种方括号标记（转账 / 已收款 / 已退回 / 撤回 / 文件 / 链接 / 新闻 / 位置 / 戳一戳 / 一起听 / 接受·拒绝一起听 / 通话 / 切歌），`MessageKindCard.vue` 渲染，提示词第 8 条说明写法；
> - **更多功能面板 10 项**：表情包 / Emoji / 语音 / 图片 / **图库** / 转账 / 文件 / 位置 / 链接 / **一起听**；
> - **会话列表**：新增第 3 个页签「偷看」（`偷看：A,B` 标题解析，双头像、发言人分开显示）、「新朋友 → 加好友」弹窗（写角色卡联系人，自动分配角色码 01–FF）、右上角「角色数据」入口；
> - **群聊**：头部「N 位重要成员」、不在 `mainMembers` 里不能发言（输入框禁用 + 说明条）、同一人连发只显示一次名字、重要人物多选纯函数；
> - **消息管理**：新增「统一旧消息」扫描（最近 N 层 / 不限范围 / 最小 10 层、跳过用户楼层并计数）、冲突检测与「按顺序排序」（同会话同楼层同秒 → 逐秒顺延并重算编号）、新增「正文卡片」视图（把 `<phone_module>` 列成可折叠卡片，折叠偏好沿用 `ab-phone-v4-expand`）；
> - **设置页**：菜单 → 子页（旧版 15 项 + 模块开关）——用户数据可编辑（写 `profile.user`） / 角色数据、头像背景库、音乐库、表情包库、角色图片库、地图数据只读 / API·绘图·预设·世界书·自动回复为「新版不调外部 API、不写世界书」的诚实说明页 / 聊天气泡可编辑（沿用 `phone_chat_custom_css`）/ 其他设置（18 项正文卡片默认展开）；
> - **提示词**：可编辑并持久化到 `state.modules.prompts`（自定义优先、恢复默认、超限截断 1200/400/1600），补 V6.19 核心「必须复述」规则（主提示词 + note 各 1 条，按新版语义）；
> - **12 个 App 逐项核对**：论坛/动态（刷新、跟评收起、发帖进详情、转发收藏、主页三页签、私信分享、历史只读，F6 修复）、直播/相机（12 档礼物、匿名、贡献榜、连拍、拍摄描述、画面人物 chips）、日历/日记（列表视图、has-event、事件图标、角色条拖拽）、邮箱/辅助功能（附件如实提示、全部已读、归档搜索、补空字段）、浏览器/地图（分享给联系人、人物详情弹层、格子 marker、前往）、电话/音乐（送话对白、静音/曲库等）。
> - 质量门禁：`npx vue-tsc --noEmit` exit 0；`npx vitest run` → **75 files / 1137 passed**（0.2.3 的 45/700 全保留）。
> - 明确边界：新版仍不调用任何外部 AI/绘图 API、不写世界书、不读旧聊天变量；旧版依赖外部 API 的「生成/刷新」一律改为诚实说明或本地能力。详见 `README` 末尾「0.2.4 已知边界」。

> 0.1.1 基线的多聊预发送、未读红点、18 位编号、消息删除/搜索/去聊天、聊天日历、设置详情、重新生成清理、拖动记忆与 Esc 均保留；
> 本版把论坛、动态、直播、相机、日记、辅助功能、邮箱、浏览器、地图、电话、音乐从占位/简化页升级为可实际使用的模块。
> **0.2.1 重点**：AI 回复在同一楼层重新生成/编辑（包括改成纯文本、换块、删块）后，旧版本写入各 App 的帖子、评论、直播、照片、日程、日记、邮件、搜索结果、地图、通话、音乐、草稿会按来源对账清除，不再和新版本叠在一起；用户本地内容与本地互动（点赞/自己的评论/已读星标/收藏/mine 弹幕等）优先保留。旧卡联系人的 `onlineStyle` 重新进入提示词。
> **0.2.2 重点**：消息管理支持「加载更多」查看超过 50 条的总账，并支持多选/全选当前显示后两步确认批量删除（仍写墓碑，不复活）；语音面板按用户澄清改成旧版同款纯计时模拟——不请求麦克风、不创建 MediaRecorder、不产生真实录音，填时长/转写即可发送；旧版 `phone_drag_position` 拖动位置键会自动迁移到新键。

## 开发

```bash
npm install --registry=https://registry.npmmirror.com
npm run typecheck
npm test            # 113 files / 1552 passed（1.2.0）
npm run build       # dist/index.js ≈ 2.24 MB（gzip ≈ 547 kB）、dist/index.css ≈ 403 kB（gzip ≈ 63 kB）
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
- 旧美化字段：`phoneBg`（整机）、`chatListBg`、联系人与群 `chatBg`、头像/表情包、`user.font`（`--phone-user-font`，新增别名 `--phone-font-family`）、`user.avatar`；`onlineStyle` 是「线上聊天风格」文字，0.2.1 起写进 `smallphone` 提示词（不当作 CSS/在线状态点）；原卡无 `user.theme/phone_bg`，不虚构。
- 旧 `phone_chat_custom_css`：`localStorage` 键 `{enabled,cssText}`，启用时才注入 `style#smallphone-legacy-chat-css`；已带 `.phone-wrapper/.phone-container/.chat-detail/#smallphone-root` 的规则原样保留，裸规则自动作用域到 `.phone-wrapper .phone-container .chat-detail.chat-custom-css-enabled`，`@keyframes/@font-face` 等不动。
- 旧聊天 DOM 双 class：`.message.received/.message.sent`、`.message-wrapper`、`.message-content`、`.message-time`、`.message-sender-name`、`.quote-card`、`.avatar-wrapper/.avatar`、`.chat-detail .header-left/.header-info/.header-avatar/.header-text/.header-status/.status-dot/.header-icons/.header-icon`、`.input-field/.send-btn/.more-btn/.function-bar/.function-item/.sticker-picker/.emoji-picker-container` 等；保留原 `.msg-*`/`.chat-*` 与 data-sp-test。
- 会话列表旧类名：`.app-chat-container/.chat-list-view/.nav-bar/.chat-list/.chat-list-item/.chat-avatar/.chat-info/.chat-right/.unread-badge/.bottom-tabs/.bottom-tab(.active)/...`。
- 旧 12 个 `--chat-*` 变量默认值定义在 `.chat-detail`，气泡/时间/引用按变量消费；旧 `.phone-wrapper .chat-detail .msg-bubble` 验收式仍生效。
- 原卡 12 条 `regex_scripts` 是酒馆正文/提示词处理（`00` 是正文校园状态面板，不是手机状态栏），**不复制进手机、不导入全局**；旧 `00/02/03/10/11` 是否渲染仍由酒馆负责，1.5.0 起插件的手机正文解析排在它们之后。

## 消息格式与编号（0.1.1 基线 + 0.2.0 媒体）

- 18 位编号：`楼层(4 位十六进制) + YYMMDDHHMMSS(12 位十进制) + 角色码(2 位十六进制)`；`00`=我，`01–FF`=角色。
- AI 只写 `HH:mm 正文`（私聊）/`HH:mm 发言人 正文`（群聊）；引用用 `@编号`。插件派生编号，用户楼层不入库。
- **语音/图片（0.2.0）**：标记写在正文开头（可带前置 @编号）：
  - 语音：`[语音 8秒] 怎么还不睡`、`[语音] 文字`、`[语音 8秒](https://…/a.mp3) 文字`；
  - 图片：`[图片：海边的夕阳]`、`[图片：描述](https://…/a.jpg)`、`[图片] 描述`、`[图片]`；
  - 服务记录保留整行原文并解析 `messageType/media`（`voice`/`image`/`text`）；纯文本行为完全不变。
  - URL 只允许 `http(s)`、`data:image/(png|jpeg|jpg|gif|webp|avif|bmp);base64`、`data:audio/...;base64`；拒绝 `javascript:`、SVG data、超长/带引号注入；坏 URL 入站丢弃并保留文字/图片描述占位，出站行内提示。
- 加号面板「语音」「图片」可用：**0.2.2 起语音按旧版做纯计时模拟**——点击立即开始计时，不请求麦克风权限、不创建 MediaRecorder、不产生本地录音音频；停止后自动填秒数，可改时长/写转文字稿后发送 `[语音 N秒] 转写`。AI 若在入站语音里给了合法 `http(s)/data:audio` URL，仍会尝试真实回放，失败则模拟播放条兜底。图片描述必填、URL 可选，空 URL 显示渐变占位、加载失败显示“图片加载失败”占位，不裂图；已入库消息可本机编辑（标记已编辑，不改酒馆正文）。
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
- **0.2.1 楼层账本与重生成对账**：`modules['app-content'].floors` 记录每个 chatId+floor 上一次消费的 `{type,hash}`。同一楼层正文发生变化（重新生成、编辑、swipe，或改成纯文本/换类型/删块）时：捕获器先调用各模块 `resetSource(state,{chatId,floor,blockHashes})` 撤销上一版本写入的 AI 数据，再把旧块哈希从各模块 `appliedHashes` 中移除（仍被其它楼层占用的哈希保留）、清掉该层 `processed` 指纹，最后按顺序重新 ingest 当前正文里的全部块；同一楼层同类多块也可全部保留。`floor` 未知（null）或 0.2.0 旧数据没有来源标记时保守不清，只做原有幂等合并。
- 各模块 AI 新建/更新的条目带**由 ingest 写入**的来源凭证（`AiContentSource{chatId,floor,blockHash}`，不采信 AI payload 里自带的 origin/source/isOwn）：forum/dynamic 的 `source`、live 的 `aiSource/aiDetailSource` 与 AI 条目 `source`、camera 既有 `sourceMeta`、email `source`+`localTouched`、browser `sourceMeta`/`sourceRef`、map `sourceMeta`、phone `sourceRef`、music `sourceRef`、calendar/diary/utility 既有 `source`。用户本地创建内容（手建帖/评论/日程/日记/草稿/本地邮件/快门照片/自定义曲目等）无 AI 来源，不会被清理。
- 本地互动保护（pin）：被本地点赞或有本人评论的 AI 帖、已读/星标/归档过的 AI 邮件、有 liked/followed/mine 互动的 AI 直播间、改过配文的 AI 照片、被收藏或正在播放的 AI 曲目、被收藏/备注/本地通话引用的 AI 联系人等会转为本地保留（清来源标记，不再受该层对账删除）；只清理其中来自旧版本的 AI 子项（如 AI 评论）。详见 `tests/regeneration-*.test.ts` 与 `tests/app-content-reconcile.test.ts` 的 5 个新测试文件。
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

## 0.2.1 的提示词：onlineStyle 线上聊天风格

- 旧卡 `profile.contacts[].onlineStyle`（如「常用表情包」「较文艺，高好感才逐渐开始使用表情包」）是旧版交给 AI 的网聊语气提示，不是 UI 样式。0.2.1 在 `smallphone` 提示词里加入「角色线上聊天风格」段：`- 网名：风格`，每条最多 80 字；与联系人/群列表的压缩同步（联系人列表被截断时风格只保留已展示联系人）。
- 实机原卡注入值已验证：`extensionPrompts.smallphone.value` 中出现 5 位联系人的风格原文；`onlineStyle` 仍不映射到状态点或 CSS。

## 0.2.2 更新：消息管理批量清理 / 语音模拟 / 拖动位置迁移

- **消息管理加载更多**：`buildMessageManagerViewModel` 的 limit 由 UI 的 `visibleLimit` 控制（初始 50，「加载更多」每次 +50）；页脚与计数显示「当前显示 X / 总账 Y」，超过 50 条不再看不到更早记录。
- **批量删除**：每条记录前有复选框；工具栏支持「全选当前显示 / 清空选择 / 批量删除」。批量删除是两步确认（第一次只进入确认态，第二次才删），可取消；筛选/搜索/只看未读变化会清空选择，避免误删已隐藏记录。批量删除走新公开 API `deleteStoredMessages(ids)`：去重、非法/不存在编号记入 failed、成功编号全部写 `ignoredIds` 墓碑（刷新/回扫/重捕获不复活），只有实际删除才 `scheduleSave` 一次。单条删除保留原有两步确认与行为。
- **语音面板（用户澄清：麦克风不需要真实音频）**：移除 `getUserMedia`/`MediaRecorder`/授权等待/blob 录音链路；状态简化为 idle → 计时模拟 → done。录音按钮 aria/title/hint 改为旧版模拟语义；取消、关闭、切换面板都会清 timer 并把计时/时长/转写归零。真实音频回放只保留 AI 入站音频 URL 路径，用户发送的模拟语音不带 audioUrl。
- **旧版拖动位置迁移**：`loadPhonePosition` 在新键 `smallphone_phone_drag_position` 缺失或损坏时读取旧版 `phone_drag_position`（同为 `{x,y}` JSON），读到旧值后一次性写入新键（旧键保留）。新键有效时始终优先，不会被旧值覆盖；存储异常仍安全回退 (0,0)。

## 0.2.3 更新：未登记会话可见 / 撤销删除 / 壁纸可读性

- **未登记会话（AI 写了角色卡里没有的私聊/群聊）**：`listConversations()` 除 `profile.contacts` / `profile.groups` 外，还会把消息总账里出现、但角色卡没登记的会话列出来（`unregistered: true`）。会话列表右侧与聊天头部显示「未登记」小标签，点开可以正常看历史/发消息/清未读，消息管理「去聊天」也能跳进去。修的是「AI 引入新角色或新群后，未读角标一直涨、列表里却找不到那个聊天、角标永远清不掉」。
- **撤销删除**：删除 / 批量删除会把本次删掉的记录连同墓碑快照写进 `state.modules.messages.lastDeleted`（只保留最近一次、最多 100 条、30 分钟内有效）。消息管理顶部出现 sticky 的「最近删除了 N 条消息 · 撤销删除」条（滚动时也看得见），两步确认后把记录原样放回总账（未读、本机编辑、来源楼层等字段一并恢复）、只清这批编号的墓碑、按编号重新排序；状态写入角色卡，刷新后仍能撤销。超过上限/过期时提示不可撤销，墓碑与总账都不动。
- **壁纸下的会话卡片可读性**：角色卡 `chatListBg` 壁纸里常有白色气泡/光斑，会透过半透明会话卡片落到预览文字上；卡片改为不透明白底（壁纸只在卡片之间的缝隙露出），预览不再被白斑遮住。

## 0.1.1 基线能力（保留）

- 未读角标（FAB/首页/会话/未读标签，打开清除、全部已读）；AI 重新生成/编辑清理旧消息（`sourceChatId+sourceFloor`）；消息管理两步删除+墓碑、搜索/筛选、去聊天；设置子项展开；日历聊天层；拖动位置记忆+Esc；提示词可预览/复制/关闭注入。

## 测试

- `npm run typecheck`（vue-tsc）通过。
- `npm test -- --run`：**45 files / 700 passed**（0.2.3 最终；0.2.2 的 42 文件 683 条全部继续通过，新增 `undo-delete` 8、`conversation-unknown` 6、`conversation-unregistered-ui` 2、`message-manager-ui` 撤销用例 +1，合计 +17 条）。
- 0.2.0 真酒馆 QA（隔离 SillyTavern 18769 + 无头 Edge 19269 + 原卡 `1-20.png`）：首页/论坛/动态/直播/相机/日历/日记/辅助功能/消息语音图片/邮箱/浏览器/地图/电话/音乐/设置+旧自定义 CSS 实际点击与模拟 AI 内容块入库，截图在 `交付文件夹/V0.1-重构首版/测试截图_0.2.0/`，结果与限制见《验收记录.md》《模拟试玩与痛点记录.md》。
- 0.2.1 真酒馆 QA（同隔离环境，0.2.1 成品装入 QA 扩展）：干净态 → 注入第一版 13 个 App 块回复 → 同楼层重新生成第二版（11 块，去掉 email/live 详情）→ 各 App 只剩第二版；再把同楼层改成纯文本 → 全部 AI 数据清空、`processed=0/floors=0`；本地保护场景（点赞 AI 帖 + 打开 AI 邮件）重生成后旧帖/已读邮件保留、旧 AI 评论被清、未互动的旧动态被替换。截图 21 张在 `测试截图_0.2.1/`（01–04 为 0.2.0 修复前复现，05–15 修复后，16–21 本地保护）。
- 0.2.2 真酒馆 QA（同一隔离环境）：注入 60 条手机消息 → 消息管理默认显示最近 50 条并出现「加载更多」，点后显示 60/60；勾选 2 条第一次点只出现「确认删除 2 条」提示（未删），取消后仍 60；再点两次删除 2 条 → 58 条、墓碑 2；全选当前 58 条并两次确认 → 记录 0、墓碑 60、空态正常。语音面板：点开始立即计时、按钮变「停止录音」、`voice-hint=计时模拟中…`；真实 `getUserMedia`/`MediaRecorder`/`URL.createObjectURL` spy 调用均为 0；停止→时长 1 秒→填转写→发送后本地语音气泡 `data-has-audio=false`；关闭再开面板计时归零。旧键 `phone_drag_position` 设置 `{x:-60,y:40}` 后刷新，新键被写入同值且手机 transform 为 `translate(-60px,40px)`。截图 12 张在 `测试截图_0.2.2/`（01–03 分页/选择，04–07 批量删除与空态，08–11 语音模拟，12 拖动迁移）。
- 0.2.3 真酒馆 QA（同一隔离环境，3 层长剧情注入 85+ 条消息与 11 类 App 块）：AI 写了角色卡没有的「私聊：转校生·阿澈」「群聊：摄影社」→ 首页/悬浮角标 55 与列表一致，两条会话在列表里带「未登记」标签、点开能看 2 条消息并清掉未读；未登记私聊里发送消息仍走预发送队列（输入栏 `(编号)` + 本地「待发送」气泡）。批量删除 2 条未读消息后未读 55→53、墓碑 +2，撤销条出现；两次确认后恢复 80 条、未读回到 53、墓碑回 69；刷新后撤销条仍在，再撤销成功。截图 46 张在 `测试截图_0.2.3/`（01–05 长剧情未读/会话/私聊，10–22 各模块，23–31 删除与未读一致性，32–38 未登记会话，39–47 撤销与 sticky/刷新后撤销，48–49 版本与最终状态）。
- 无外部 API 的模拟 AI：按新格式自写助手楼层，经 `TavernHelper.createChatMessages` 走真实事件/捕获链路；一次回复含语音/图片+13 个应用内容块全部生效并落角色卡（状态与 UI 已核验）。

## 安装与发布

在酒馆「扩展 → 安装扩展」填：

```text
https://github.com/nekodeath9527/smallphone
```

- GitHub `main` = 可安装成品：`manifest.json`（`0.2.3`）、`README.md`、`dist/index.js`、`dist/index.css`。
- GitHub `source` = 完整源码（src/tests/tools/配置/package-lock/dist/manifest/README）；不包含令牌、`.smallphone-qa`、`node_modules`。
- 本地发布流程：

```bash
npm run build
node tools/build-delivery.mjs        # 更新交付插件目录、发布仓库源、本地 bare 仓库
```

手动安装 zip 与交付文档在 `交付文件夹/V0.1-重构首版/`。发布仓库源 `发布仓库源` 的 origin 指向 GitHub；本机 `github.com` DNS 异常时，可用 Git 的 `-c http.curloptResolve=github.com:443:<可达IP>`（仅命令行，不改 hosts/配置）。
本地只读仓库服务：`node tools/serve-plugin-repo.mjs --port 11551`（旧隧道非必需）。

## 已知边界（0.2.3）

- 所有应用均本地离线；没有外部发帖/邮件/直播/地图/音乐/API 调用，演示数据与 AI 内容只在本机角色卡；不迁移旧消息/旧运行数据。
- 相机是本地模拟拍照/视频（SVG 场景+元数据，无真实相机/视频文件）；电话是模拟通话；直播无真实音视频流/打赏扣款；音乐依赖卡内外链 URL，不可达时明确模拟播放；邮箱发送只写本机已发送；浏览器不联网；人物生成不调 AI、不写世界书；日历/日记的手动新建与 AI ingest 都保留，AI 不会自动刷新生成。
- “生成最新日记/生成草稿”按本地真实能力实现，UI 明示不调 AI，并提供复制主 AI 提示词入口；没有假 API 调用或空按钮。
- 旧版边界同 0.1.1：`onlineStyle` 是提示词聊天风格，不是 CSS 状态栏；原卡 12 条正则不属于手机 UI，未复制、不导入全局（仍由酒馆执行，插件在其后）；旧 `phone_drag_position` 键 0.2.2 起会迁移到新键 `smallphone_phone_drag_position`。
- 极旧 `phone_module` 块里的某些无结构纯文本字段可能只展示为占位/忽略；未逐条覆盖的旧字段以 `ingest.ts` 容错为准。
- **重生成对账边界**：
  - 来源按「最后一层」归属：跨楼层再次合并同一帖子/同一房间/同一封邮件/同一首曲目/同一份地图快照时，来源更新为最新块所属楼层；之后重新生成较早楼层不会恢复较早版本，重生成较新楼层会处理该合并后的实体（不按字段拆回）。
  - 本地互动过（pin）的 AI 条目会转为本地保留；旧 AI 帖被 pin 后其中旧 AI 评论仍会被清、本地评论保留。pin 后如果后续同标题/同 id 的 AI 块再次来，会重新挂上来源。
  - 动态主页被 AI 覆写的 profile 字段（签名、粉丝数等）与 AI 覆盖的邮箱 settings 不回退；论坛/动态的本地互动判定基于点赞 `likedPostIds` 与本地评论 `isOwn`；手机收藏/备注/本地记录 pin 联系人、live 的 mine 条目与 likes/follows、camera 改过配文、music 收藏/正在播放、email 已读/星标/归档等按各自单测为准。
  - 0.2.0 旧数据：camera（`sourceMeta`）、calendar/diary/utility（已有 `source`）可被新对账清理；其它模块只有 `origin/source:'ai'` 但没有 `chatId+floor+blockHash` 的旧 AI 项不会自动删除（宁可保留也不误删用户内容）；之后被同层新块合并/重写时才会获得来源。
  - `floor` 未知（`null`）时不触发撤销，只做幂等合并；同一楼层改成纯文本时只清该层旧块；普通纯文本楼层不会触发任何模块清理。
  - browser 的本地搜索若与 AI 查询同词，既有 ingest 会覆盖该条搜索历史，撤销时只能删 AI 搜索、不能恢复被覆盖的本地历史；AI 结果被删时 bookmark 快照仍保留。map 为单一快照实体，跨层局部更新归属最新块。live 详情块被撤销时清空该房间 AI 内容字段、保留 mine 条目与列表元数据；若撤销后无任何房间，存储态为空，UI 保持空直播（0.2.5 起不再回落演示房）。camera 改配文 pin 后若同层再次用完全相同的原始内容重生成，可能并存一条新原始 AI 图；music 被收藏/正在播放的曲目 pin 后较新的同 key 内容不会覆盖它。
- **onlineStyle**：仅在 `smallphone` 提示词里作为风格文字（每条 80 字上限），不会改变已有聊天记录，也不影响 UI；`smallphone` 仍受 1200 字预算限制，风格段会随联系人列表一起被压缩。
- **消息管理**：0.2.3 起删除/批量删除后可以「撤销删除」，但只保留最近一次删除（≤100 条、30 分钟），更早的删除不可恢复，也没有独立的回收站/归档；「全选当前显示」只选当前已加载的可见行（最多每次 +50），不会隐式全选尚未加载的历史记录；筛选/搜索变化会清空选择。
- **未登记会话**：会话列表里的「未登记」项只来自消息总账，不是新的联系人/群；它不会写进 `profile.contacts` / `profile.groups`，也不会获得头像/在线状态。要让 AI 下次仍能写这个人，需要把角色加进角色卡联系人；从会话列表里删除相关消息后，该会话项会自然消失（按最后一条消息）。
- **语音**：按用户明确要求不做真实麦克风录音/本地音频；用户发送的语音只有时长+转写，旧版同款模拟。AI 入站语音若带合法音频 URL 仍会尝试播放（不是承诺项）；没有真实音频的语音条用计时/提示音模拟，不影响 UI。真实音频设备不再作为待办项。
- **拖动位置**：旧键迁移只读 `{x,y}` JSON（旧版格式）；旧键值损坏或写入新键失败时保留旧读取值/安全回退，不会清掉旧键。

## 0.2.4 已知边界（本轮对比后的诚实说明）

> 0.2.5 已更新以下 0.2.4 边界：设置页全部可编辑、世界书/自动回复可读写、演示种子已移除。本节保留作历史记录；以末尾「0.2.5 更新」为准。

- **不调外部 API / 不写世界书**：旧版「设置 → API 配置 / 绘图配置 / 自动回复」与「提示词 → 保存并写入世界书」在新版没有对应能力，相关子页是说明页（展示当前实际生效的数据来源），没有假保存按钮。提示词改为角色卡本地持久化（`state.modules.prompts.mainText/noteText`，可编辑/恢复默认/超限截断）。
- **设置页只读项**：角色数据、头像背景库、音乐库、表情包库、角色图片库、地图数据只是展示角色卡里的真实数据；旧版在这些页的「添加 / 删除 / 排序 / 保存 / 批量导入」未实现。角色图片库与地图数据读角色卡自身的命名空间。
- **其他设置**：只做了「正文卡片 · 默认展开」18 项（写 localStorage `ab-phone-v4-expand`）；旧版「跳到指定时间 / 追加到最后楼层 / 历史楼层数量 / 绑定日期时间变量」在新版没有对应行为（改为事实说明）。旧版的「跳转时间」弹层新版没有（首页点时钟只显示当前时间/日期）。
- **偷看**：不是独立数据表，而是从消息里会话名为 `A,B` 的私聊识别；标题必须写恰好两个人（如 `偷看：甲,乙`）。旧版基于 `<chat_history type="peek">` 的旧数据不会自动迁移。
- **正文卡片**：新版在「消息管理 → 正文卡片」里看，不改写酒馆正文（旧版会往正文注入 `<details>` 折叠卡）；只读当前聊天最近 30 条 assistant 楼层里的 `<phone_module>` / `<phone_app>` 块；字段展示为摘要 + 前 6 个标量，嵌套内容不展开。
- **消息类型**：旧版结构化 `type` 字段由 AI 直接写；新版是正文开头的方括号标记（`[转账 12.34] 备注` 等）。旧格式的历史消息不会迁移。链接/新闻不抓取网络内容；表情包只匹配角色卡内置表情。
- **群聊可发言**：旧版 mainMembers 为空会把输入框锁死；新版对「未登记群」与「空 mainMembers」按可发言处理（避免 AI 新写的群只能看不能回）。重要成员编辑的纯函数已备好，0.2.5 已在设置 → 角色数据 → 群聊补上独立的多选 UI。
- **消息冲突排序**：只改手机总账里的编号/时间，不写回酒馆正文（旧版会同步正文时间）；先按编号顺延避让，冲突组来自同会话+同楼层+同秒（编号相同）。
- **12 App**：旧版依赖外部 AI / 绘图 / 联网曲库的「生成 / 刷新 / 重新生图 / 一起听对白」在新版没有对应实现，改为本地能力或诚实说明；「相机全屏预览 / 保存到图库 / 生图」不实现（相机成片是本地 SceneArt，无真实媒体文件）。
- 其它既有边界沿用上文（语音纯计时模拟、拖动位置迁移、未登记会话等）。

---

## 0.2.5 更新（设置页全量可编辑 + 测试消息残留清理）

### A. 设置页：旧版所有可设置项都做成可编辑

- **用户数据**：头像 / 姓名 / 网名 / 用户ID / 邮箱 / 状态 / 个人简介 / 手机屏幕背景 / 聊天列表背景 / 手机字体；头像与背景可从素材库选；字体支持添加（名称+CSS 链接、粘贴 `@import`/`font-family` 自动解析）、删除、切换，保存后立即应用；写入 `profile.user`，并沿用旧 `fonts` 列表。
- **角色数据**：角色（联系人）与群聊列表、添加/编辑/删除、头像与背景、姓名/网名/ID/邮箱/聊天背景/动态背景/线上风格；群聊可改群名、其他成员、简介、聊天背景与「重要人物」多选（用户固定第一）；新角色自动分配最小未用角色码 01–FF；改名同步群聊 `mainMembers`、删除角色会从 `mainMembers` 移除。
- **头像背景库**：随机头像、背景两个库的添加（单个/批量 URL，仅 http/https/data:image）、删除（两步确认）、预览、去重；写 `assets.randomAvatars` / `assets.backgrounds`。
- **音乐库**：曲目列表；添加（歌曲名/歌手/音频链接）、行内编辑、上移/下移、删除（两步）；写 `assets.music`。说明：新版不联网搜索曲库（旧版联网搜索是独立动作，未接外部 API）。
- **表情包库**：通用表情包增删改、批量导入（每行 `URL 名称`）、重名提示、预览；角色表情包库（按联系人分组）增删改/批量/从通用库复制；每角色「仅使用该角色表情包」与「注入提示词」开关。通用写 `assets.stickers`，角色库/开关写 `settings.stickerLibrary`。
- **角色图片库**：聊天图片库 / 直播图片库 / 通用库三页签；按角色添加/编辑/删除/批量导入、选择角色、注入提示词开关；写 `modules.characterImages`（`chat/live/common`，通用库 `__common__`，兼容 `buildCharacterImageLibrary()` 读取），开关写 `settings.characterImages`。
- **地图数据**：地图名、地区（≤9）与每个地区的子地点（≤9）增删改；位置 1–9 唯一、自动最小未用、上移/下移、图标输入/常用图标快捷选；写 `assets.map`，保留未编辑字段。
- **API 配置**：主/副 API（OpenAI/Gemini 格式、URL、Key、模型、temperature 0–2、流式）、启用副 API、20 个视图的主/副 API 映射、模型列表联网获取（可注入 fetch 测试）；保存到旧键 `phone_api_config` 与 `phone_api_models*`；旧 v1 顶层配置兼容。说明：配置只保存到本机，供后续本机 AI 生成动作读取；主剧情仍由酒馆当前模型生成，本页不发起聊天请求。
- **绘图配置**：NovelAI / OpenAI（兼容）/ Gemini 三格式及全部字段（模型、前缀/后缀、负面词、宽高、步数、cfg、采样器/调度器、seed、UC、质量/高级开关、参考图、比例、分辨率）；提示词组成模式（非绘图/标签/自然语言）；模型列表刷新；恢复默认（保留 URL/Key）；人物提示词（用户+联系人，`traitsOverride`、`traitsTags/Natural`、参考图 URL/图库/上传）；保存到旧键 `phone_novelai_config`，人物覆盖写 `profile.user.imageGen` / `contacts[].imageGen`（0.2.5 迁移也保留旧 `phone_data.*.imageGen`）。未接真实绘图调用。
- **预设配置 / 自动填充**：读写旧键 `phone_presets`（内置默认 + 新建/重命名/删除/导出导入/8 个 prompt blocks 编辑/上下移）与 `phone_autofill_presets` + `phone_other_settings`（20 项格式指导、historyConfig、内置默认、新建/重命名/删除/应用）。这些数据按旧键持久化，供后续本机生成动作读取；不冒充主剧情已使用。
- **世界书管理**：用原生 `SillyTavern.getContext().loadWorldInfo/saveWorldInfo(..., true)` 真读真写当前角色主世界书（可选 `TavernHelper` 取主书/列表）；条目列表、启用、constant/selective、position/role/depth/order、标题/内容编辑、快捷标签/批量标签/批量启停；保存后重新读回确认；**默认只读主世界书，不会自动切到别的世界书**，下拉可手动切换（非主书会标出「只写这本」）；未绑定/无接口时清晰空态，不假装读写。
- **插入世界书提示词**：两条旧条目（`[phone_insert:…]文中插入手机内容格式` / `[phone_insert_note]文中插入手机内容提示`）读取、编辑、保存（存在更新/不存在创建）、移除（两步）、恢复中性默认；保存调用 `saveWorldInfo(..., true)`；默认只针对主世界书。
- **自动回复**：4 个应用开关（私聊/群聊/动态/直播列表）+ 4 个文中插入开关（msg/add/dyn/apps），保存到 `state.settings.autoReply`；「同步世界书」按旧条目名维护 `[auto_message:…]主动发消息指令` / `[phone_insert:…]文中插入手机内容格式`（关闭应用会移除 auto_message；保留原 phone_insert 内容）；默认只写主世界书；`basic_info/add_friend` 条目未做（如实说明）。
- **聊天气泡**：沿用 `phone_chat_custom_css`（启用开关、代码、作用域预览、保存/清空即保存）。
- **其他设置**：18 项正文卡片默认展开（`ab-phone-v4-expand`）；完整显示设置（`phone_display_settings`）：初始化显示手机、悬浮按钮、刘海按钮、历史楼层读取数量（0=全部，实际用于启动/切聊天回扫）、兼容旧版追加/事件开关、时间变量绑定；`showOnInit`、`showFloatingButton`（关闭后收成小圆点，避免失去唯一入口）、`controlsInNotchArea`、`historyReadCount` 已真实接线；旧版写楼层的三项只保存不生效（如实说明）；时间变量绑定保存/回读，但手机时钟仍跟随本机。
- **迁移兼容**：`profile.user/contacts[].imageGen`、`settings.stickerLibrary/characterImages/autoReply` 为 0.2.5 可选扩展字段，旧卡没有时按默认/空处理，不影响既有数据。

### B. 测试消息残留清理

- **提示词**：`src/modules/prompts/prompt-builder.ts` 的 `FORMAT_GUIDE` 不再使用旧 QA 测试消息（`私聊：奈奈` / `我也投浅蓝色一票` / `群聊：高二(3)班` / `张鹏 周末有人去书店吗` / 示例编号等）；改为中性占位（`对方网名`、`群聊名称`、`发言人甲/乙`、`消息正文`、`@可引用编号`），并明确说明占位要替换、不是角色卡对象。`prompt.test.ts` 增加「不含旧测试示例」断言。
- **演示数据播种**：`forum` / `dynamic` / `live` / `email` / `browser` 的 `createInitial*State` 与默认 `normalize*` 不再播种演示内容；新卡打开为空态（旧 `createDemo*` / fixture 只测试显式调用）。`DEMO_BROWSER_RESULTS` / `BROWSER_QUICK_LINKS` 置空，浏览器不再有内置演示索引。
- **旧持久化演示清理**：`normalize*` 会剔除 `forum-demo-*`、`dyn-demo-*`、`dyn-c-demo-*`、`dyn-notif-demo-*`、`live-demo-*` / origin demo、`mail-demo-*` / origin demo、`browser-demo-*` / origin demo，并清理引用（boards/likes/feed/notifications/searches 等）；真实 AI / 本地 / 用户数据保留。打开各 App 时会回写清理后的状态。
- **其他 QA 人名占位**：`AddFriendDialog`、`ChatDetail`、`Calendar`、`Map`、`Email`、聊天气泡预览等改为中性示例（好友、某位角色、学校名等）；`parser.ts` 的「偷看」错误示例改为「甲,乙」。
- **QA 环境清理**：旧测试聊天 84 个 `.jsonl` 移到 `_work/qa-0.2.4-backup/chats/`；旧测试世界书 `小手机测试世界书` 移到 `_work/qa-0.2.4-backup/worlds/`；smallphone 旧运行态已清空。当前 QA 卡：`messages.records=0`、世界书主书「沐浴露」为空、各 App 空态、localStorage 无测试配置。

### C. 质量/实测

- `npx vue-tsc --noEmit` → exit 0；`npx vitest run` → **90 files / 1334 passed**（新增 10 个设置页测试文件、display settings、demo cleanup、imageGen migration 等；旧测试按新行为更新）。
- `npm run build` → 294 modules；`dist/index.js` 2,048.77 kB（gzip 491.36 kB）、`dist/index.css` 387.10 kB（gzip 60.13 kB）。
- 真酒馆 QA（Tavern 18769 + Edge 19269，0.2.5 成品替换 QA 扩展）：新卡各 App 空态、无 QA 人名；设置 16 页全部打开截图；用户/角色/头像/音乐/表情包/角色图片/地图/API/绘图/预设/世界书/插入提示词/自动回复/其他设置逐项编辑→保存→刷新后仍在；`showOnInit` 关闭后刷新不弹手机、`controlsInNotchArea` 生效、`showFloatingButton` 关闭后缩成小圆点、`historyReadCount=0` 持久化；世界书两条插入提示词创建/编辑/持久化/移除、自动回复同步/关闭移除 auto_message 后清理回空；提示词页无旧测试示例。截图 42 张在 `测试截图_0.2.5/`。
- 已知边界：API/绘图/预设/自动填充是「配置可编辑并保存」，未接外部聊天/绘图调用；主剧情仍由酒馆当前模型；旧版「AI 生成数据」按钮、联网音乐搜索、世界书条目的变量/范围编辑、世界书新建/删除条目、自动回复的 basic_info/add_friend 条目未做；世界书/自动回复只管理主世界书（手动切换非主书才写所选）。旧版写楼层的显示开关、日期时间变量绑定仅保存；相机/直播/电话等仍按 0.2.3/0.2.4 的本地模拟边界。
