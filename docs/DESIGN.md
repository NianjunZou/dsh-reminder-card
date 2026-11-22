# 设计记录：dsh-reminder-card

## 目标

把原本的 macOS 常驻卡片（`桌面提醒.app`）搬进 DSH 窗口内：一句座右铭 + 动手前该过的四个阶段。

## 边界

| 项 | 结论 |
| --- | --- |
| 挂载点 | `conversation.session.header.actions`（`kind: list`, `scope: session`，无 occupant）——紧跟会话标题，不与窗口控件抢位置 |
| 读取宿主数据 | 无。不碰 session / workspace / selection |
| 自有存储 | `localStorage['dsh-reminder-card:v1']`，只放卡片位置与展开状态 |
| 清理 | 样式表节点、槽位注册、指针监听全部由 `ctx.effect` 的 disposer 移除 |
| 失败策略 | 槽位缺失或改名时 `console.warn` 后 fail open，不影响 web boot |
| 与 .app 关系 | 并存。插件管 DSH 窗口内，.app 管系统级浮窗 |

## 为什么不是 shell.overlay

三个约束互相拉扯：**常驻**（跨会话一直在）、**显眼**（在视线高度）、**不挡**（不盖内容）。

- `shell.overlay`：docs 说是 badge / toast / status pill 的 click-through 层，420px 大卡不属于它；
- `conversation.composer.dock`（试过）：输入框下方 ambient 条，实测落在最底部状态栏，和 tok/s 抢位置，太不显眼；
- `conversation.session.header.utilities`（试过）：右对齐，直接顶到窗口控件上，挤占标题栏右侧；
- `conversation.session.header.actions`（采用）：文档写明是「Title-adjacent」，紧跟标题、在控件左侧，视线高度且不挡。

视觉上也按产品自己的配方来：

- 标题栏里那枚用 `--dsw-alias-label-primary` + 2px `--dsw-alias-brand-primary` 竖线 + 宋体，把权重提上来；hover 走 `--dsw-alias-interactive-bg-hover`；
- 浮层抄 `stat-dialog.module.css`（`--dsw-specific-menu`、`--dsw-menu-backdrop-filter`、`--dsw-elevation-prominent`、`--dsw-radius-lg`、12/18 字号行高）；
- 没有任何颜色字面量，全部走 `--dsw-alias-*` 语义 token。

## 声明面

`exports.inject = ['slots']` —— 只有这一个服务，无可选服务、无包到达边、无 peer 依赖。
`client/client.js` 用 `require` 只取平台种子（`react`、`react/jsx-runtime`）。

## 版本证据

```
Runtime: DSH desktop 0.2.1-rc.3（/Applications/DeepSeek Harness.app）
Web source: ~/deepseek-harness
Requested ref: dsh-v0.2.1-alpha.5 (本地最新 tag)
Resolved commit: 1517a4dbca
```

源码 checkout 落后于运行版本（rc.3 > alpha.5），`conversation.composer.dock` 的存在性与 register 选项
按 alpha.5 的 slot catalog 对齐，实际渲染必须在运行窗口里看一眼 —— **当前状态：verification-gap，待 live 验证**。
（本机 GUI 走 401 授权，Playwright 无法直接附着，live lane 只能靠用户在窗口里确认。）

## 时机（v0.1 的两处提醒）

| 时机 | 信号 | 行为 | 退让 |
| --- | --- | --- | --- |
| 会话开局 | `useChat(s => s.legacy.nodes.length) === 0` | 浮层自动展开，四点直接可读 | 敲第一个字即收起，不写偏好 |
| 正在输入 | `useInput(s => s.draft.length) >= 60` | composer dock 出现一行轻提示 | 清空 / 发送即消失 |

两条都只读宿主快照、不写宿主数据；`useChat` 形状不匹配时返回 -1，开局提醒自动不生效（fail open），不影响其余功能。

## 已知修复

- **会话切换后展开态丢失**：`expanded` 被记忆，但 header per-Session 重挂载后 anchor 为 null，
  面板不渲染、点一次反而变成「收起」——改为 mount/resize 时重新测量锚点（`reposition`）。
- **updater 里有副作用**：`setOpen(updater)` 内部调 `setAnchor` / 写 localStorage，StrictMode 下会双跑；
  改为先算后设。
- **标题栏拖拽区吞点击**：`.drc-pill` / `.drc-panel` 显式 `-webkit-app-region: no-drag`。

## 验证

- 静态 lane：三条（身份三元耦合 / 声明面 / 无本机路径与凭证）。
- contract lane：`test/contract.test.js` 用假 `ctx` 跑真实 factory——注册的 slot 名、id 与 order，
  cleanup 撤注册与样式，槽缺失时 fail open。
- live lane：本机 GUI 走 401，Playwright 无法附着 → **verification-gap**，只能由窗口肉眼确认。

## 待确认

- 卡片在 `shell.overlay` 层的 z-index 与实际遮挡关系（是否压住命令面板、对话框）。
- 缩放到小窗口时 420px 宽是否需要自适应。
