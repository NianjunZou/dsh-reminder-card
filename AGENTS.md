---
id: dsh-reminder-card-agents-guide
title: 'AGENTS.md — dsh-reminder-card 工程协作指南'
status: active
version: 0.2.1
audience: [agent, human]
source_of_truth: true
updated: 2026-12-29
---

# AGENTS.md — `dsh-reminder-card`

> 本文档为面向 AI 编程代理与开发者的**机器优先工程边界与文档路由指南**。完整系统设计见 [docs/DESIGN.md](docs/DESIGN.md)，文档地图见 [docs/README.md](docs/README.md)。

---

## 1. 运行环境与常用命令

- **技术栈**：Pure ESM（`"type": "module"`），Node.js `>=22.19`，纯客户端单文件插件（`client/client.js` + 空 Host 入口 `src/index.js`）。
- **目标宿主**：DeepSeek Harness `>=0.3.0-rc.1 <0.5.0-0`。
- **常用命令**：
  - 完整门禁（manifest、patch、槽位与清理契约、locale/detail、图标、文档链接、防泄漏、JS 语法及全量单测）：`npm run check`
  - 仅运行单元测试：`npm test`

---

## 2. 按需文档路由（单一真相源原则）

1. **全局架构、目标/非目标、核心不变量、安全模型与 ADR**：[docs/DESIGN.md](docs/DESIGN.md)
2. **专题一：阅读条与输入提示的槽位挂载及可逆生命周期**：[docs/design/01-overlay-lifecycle-and-stage-hints.md](docs/design/01-overlay-lifecycle-and-stage-hints.md)
3. **DSH 宿主槽位与样式令牌契约**：[docs/CONTRACTS.md](docs/CONTRACTS.md)
4. **研发合规基线、文档约束与 DoR/DoD 门禁**：[docs/STANDARDS.md](docs/STANDARDS.md)
5. **宿主边界契约、安全策略与插件详情页**：[PLUGIN-CONTRACT.md](PLUGIN-CONTRACT.md)、[SECURITY.md](SECURITY.md)、[docs/DETAIL.md](docs/DETAIL.md) / [docs/DETAIL.zh.md](docs/DETAIL.zh.md)

---

## 3. 工程红线（Boundaries）

### Always（必须遵守）
- 任何代码、manifest 或文档改动收尾前 **MUST** 运行 `npm run check` 与 `npm test` 且全部通过。
- `client/client.js` 的 `exports.inject` **MUST** 保持最小声明面 `['slots']`，绝不读取或写入宿主会话/工作区数据。
- 所有副作用（样式表 `<style id="dsh-reminder-card-styles">` 与两个槽位注册）**MUST** 挂入 `ctx.effect` 并返回完整 disposer，槽位缺失时 fail-open 跳过而不阻断 web boot。
- `ReminderFrame` **MUST** 通过 `display: contents` 包装并在空白首页（`hero === true`）保持 `[null, props.children]` 的子元素索引稳定，避免离开首页时重挂载滚动区与输入框草稿。
- 所有样式 **MUST** 复用 DSH 语义 token（`--dsw-alias-*` / `--dsw-radius-*`），禁用字面色值与 `--dsw-alias-state-error-*` 告警色。

### Ask First（先确认再动）
- 修改 `package.json` 的 `engines.dsh`、或变更挂载槽位（`conversation.hero.frame` / `conversation.composer.dock`）。
- 变更存储键 `dsh-reminder-card:v1` 或扩展声明面 `exports.inject`。

### Never（绝对禁止）
- **禁止**占回 `conversation.session.header.actions` 挤占标题栏宽度，或把任何宿主业务数据写入 `localStorage`。
- **禁止**在文档中保留过时挂载点（如 `shell.overlay`）、`verification-gap` 过程态或堆砌水文；统一使用相对路径 Markdown 链接。
- **禁止**在仓库提交 `docs/archive/` 临时草稿、本机绝对家目录路径、私网 IP 或凭据令牌。

---

## 4. Git 提交与文档同步规范

- 采用 Conventional Commits：`type(scope): imperative summary`。
- 行为或契约变化 **MUST** 同步更新 [docs/DESIGN.md](docs/DESIGN.md)、[docs/design/01-overlay-lifecycle-and-stage-hints.md](docs/design/01-overlay-lifecycle-and-stage-hints.md)、[docs/CONTRACTS.md](docs/CONTRACTS.md)、[docs/DETAIL.md](docs/DETAIL.md)、[docs/DETAIL.zh.md](docs/DETAIL.zh.md) 与 [CHANGELOG.md](CHANGELOG.md)。
