---
id: dsh-reminder-card-design
title: 'dsh-reminder-card 系统设计文档'
status: active
version: 0.2.1
target_host: 'DeepSeek Harness >=0.3.0-rc.1 <0.5.0-0'
updated: 2026-12-29
---

# `dsh-reminder-card` 系统设计文档

> **文档规范声明**：本文档参照 Google Engineering Design Doc 与 Apache Hadoop Specification 结构编写。文中 **MUST / MUST NOT / SHOULD / MAY** 遵循 RFC 2119 规范语义。核心挂载与生命周期细节见 [专题一](design/01-overlay-lifecycle-and-stage-hints.md)。

---

## 1. 背景与定位（Context & Scope）

`dsh-reminder-card` 将“开工前先审视问题与阶段”的工程提醒条嵌入 DeepSeek Harness 对话视图，在不挤占会话标题栏宽度、不读写任何宿主业务数据的前提下，提供常驻座右铭、可原地展开的四阶段检查清单以及长草稿轻提示。

### 1.1 目标（Goals）
- **G1 — 零标题栏占用**：通过 `conversation.hero.frame` 在会话标题栏下方独立成行渲染提醒条，绝不与标题或窗口按钮竞争水平空间。
- **G2 — 首页隐身且草稿不丢失**：空白首页（`hero === true`）不显示提醒条，同时保持包装结构与 `props.children` 索引恒定，进入对话时不触发滚动区和输入框重挂载。
- **G3 — 零宿主侵入与可逆卸载**：仅依赖 `slots` 服务，所有样式与槽位由 `ctx.effect` 托管并在停用时全量清除。

### 1.2 非目标（Non-Goals）
- **NG1 — 不接入后端或读写宿主状态**：不读取会话列表、工作区路径或消息正文，不注册 Host 服务或工具。
- **NG2 — 不渲染阻断式浮层或告警红点**：仅使用中性灰阶语义 token，不使用 `--dsw-alias-state-error-*` 等告警色。

---

## 2. 系统全景架构与模块拓扑

### 2.1 系统架构图

```mermaid
flowchart LR
  subgraph HOST["DSH Web Client Host (>=0.3.0-rc.1)"]
    SLOTS["ctx.slots (conversation.hero.frame / conversation.composer.dock)"]
    TOKENS["CSS Tokens (--dsw-alias-* / --dsh-chat-content-width)"]
  end

  subgraph PLUGIN["dsh-reminder-card (Client-Only ESM)"]
    HOSTENTRY["src/index.js<br/>Bundle 登记入口 (name + empty apply)"]
    CLIENT["client/client.js<br/>installStyles · ReminderFrame · DraftHint"]
    PREF["localStorage['dsh-reminder-card:v1']<br/>{ expanded: boolean }"]
  end

  HOSTENTRY -.Bundle 装配.-> CLIENT
  SLOTS <--> CLIENT
  TOKENS -.主题继承.-> CLIENT
  CLIENT <--> PREF
```

### 2.2 模块职责映射表

| 模块文件 | 职责边界 | 所属专题 |
|---|---|---|
| [src/index.js](../src/index.js) | 导出具名 `name = 'dsh-reminder-card'` 与空 `apply()`，供 DSH Bundle 加载器登记插件行。 | 总览 |
| [client/client.js](../client/client.js) | `inject = ['slots']`；注入唯一 `<style id="dsh-reminder-card-styles">`、挂载 `ReminderFrame`（`conversation.hero.frame`）与 `DraftHint`（`conversation.composer.dock`），持久化展开开关至 `dsh-reminder-card:v1`。 | [专题一](design/01-overlay-lifecycle-and-stage-hints.md) |

---

## 3. 核心系统不变量（Core Invariants）

1. **最小声明面不变量**：`client/client.js` **MUST** 仅声明 `exports.inject = ['slots']`，**MUST NOT** 读取或写入任何宿主会话、工作区或任务状态。
2. **布局中性与树稳态不变量**：`ReminderFrame` 外层 `.drc-layer` **MUST** 使用 `display: contents`，且 `hero` 与非 `hero` 态 **MUST** 维持 `children: [props.hero === true ? null : strip, props.children]` 的固定位置，防止滚动体与输入框重挂载。
3. **中性色令牌不变量**：样式表 **MUST** 仅使用 `--dsw-*` 语义 token，**MUST NOT** 出现颜色字面量或 `state-error` 告警色。
4. **Fail-Open 与停用无残留不变量**：目标槽位缺失或注册失败时 **MUST** 仅告警跳过而不阻断 web boot；停用时 **MUST** 撤回所有槽位注册并删除注入 `<style>` 节点。

---

## 4. 核心子系统专题索引

1. **[专题一：阅读条与输入提示的槽位挂载及可逆生命周期](design/01-overlay-lifecycle-and-stage-hints.md)** — `ReminderFrame` 状态表现、`DraftHint` 触发阈值、本地偏好读写与清理矩阵。

---

## 5. 安全、隐私与风控模型（Security, Privacy & Compliance）

- **零宿主接触**：不访问 `localStorage` 宿主业务键，不请求网络，不注册任何后端路由。
- **单一私有偏好键**：仅在 `dsh-reminder-card:v1` 下读写 `{ expanded }` 布尔值，解析损坏时静默回退默认折叠态，存储受阻时安全忽略。

---

## 6. 架构决策记录（ADRs & Alternatives Considered）

| ADR | 决策 | 否决的备选方案与原因 |
|---|---|---|
| **ADR-001** | 挂载 `conversation.hero.frame`（`display: contents`）而非标题栏 `conversation.session.header.actions` | 否决 **标题栏内嵌胶囊或 `shell.overlay` 浮窗**（标题栏按钮会与会话操作抢宽度；`shell.overlay` 易遮挡对话与命令面板；`hero.frame` 独立成行且布局零侵入） |
| **ADR-002** | 空白首页返回 `[null, props.children]` 保持子节点索引不变 | 否决 **首页直接返回裸 `props.children`**（切换出首页时外层节点变化会导致 React 卸载重建滚动区并清空输入框草稿） |
| **ADR-003** | 每个槽位独立包入 `try/catch` Fail-Open 挂载 | 否决 **注册抛错向上冒泡**（DSH web boot 为全有或全无门禁，单个装饰性槽位变动不应影响整个应用启动） |

---

## 7. 兼容性、迁移与回滚设计（Compatibility, Migration & Rollback）

- **版本兼容**：`engines.dsh` 声明 `>=0.3.0-rc.1 <0.5.0-0`；仅使用稳定 `slots` 接口与主题变量，兼容 DSH `0.3.x` 与 `0.4.x`。
- **零损失回滚**：在 DSH 插件管理器停用或移除 `dsh-reminder-card` 即撤回全部 DOM 与样式，不涉及任何宿主数据迁移。

---

## 8. 测试与验收策略（Testing & Verification Strategy）

1. **静态与门禁校验（[scripts/check.mjs](../scripts/check.mjs)）**：校验 `package.json`、`cordis.patch.yml`、真实槽位挂载与清理代码特征、`README.md` 治理链接、`locale/*.json` 与 `DETAIL*.md`、图标、文档完整性、相对链接、防泄漏及 JS 语法。
2. **自动化单测（`test/*.test.js`，12 项 `node:test` 用例）**：
   - [plugin.test.js](../test/plugin.test.js)：三元身份耦合（`package.json` / `cordis.patch.yml` / `client` id）、最小声明面 `['slots']`、`display: contents` 与稳定 children 索引、单一存储键、双语元数据、无本机路径/密钥、无字面色值与四步栅格样式。
   - [contract.test.js](../test/contract.test.js)：假宿主环境下验证 `conversation.hero.frame` 与 `conversation.composer.dock` 挂载、`dispose()` 全量移除节点与样式、槽位缺失 fail-open 以及 `hero` 切换时滚动体位置不变。
