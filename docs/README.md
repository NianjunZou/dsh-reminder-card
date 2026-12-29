---
id: dsh-reminder-card-docs-index
title: 'dsh-reminder-card 设计文档总目录'
status: active
version: 0.2.1
target_host: 'DeepSeek Harness >=0.3.0-rc.1 <0.5.0-0'
updated: 2026-12-29
---

# `dsh-reminder-card` 设计文档体系

本目录是 `dsh-reminder-card` 的**唯一权威技术文档真源**，参照 **Google Engineering Design Doc** 与 **Apache Hadoop Specification** 范式组织，保持轻量简洁。

---

## 文档地图

| 文档 | 角色定位 | 适用读者 |
|---|---|---|
| [AGENTS.md](../AGENTS.md) | 工程协作红线、常用命令与 AI 代理检索路由 | AI Agent / 协作者 |
| [DESIGN.md](DESIGN.md) | **主设计文档**：背景目标、非目标、系统架构、RFC 2119 核心不变量、安全边界、ADR、兼容性与验收策略 | 架构师 / 研发 / 审稿人 |
| [design/01-overlay-lifecycle-and-stage-hints.md](design/01-overlay-lifecycle-and-stage-hints.md) | **专题一**：`conversation.hero.frame` 阅读条、`conversation.composer.dock` 草稿提示与可逆生命周期 | 研发 / 前端评审 |
| [CONTRACTS.md](CONTRACTS.md) | **外部契约真源**：DSH 宿主槽位与样式令牌契约 | 研发 / 升级维护者 |
| [STANDARDS.md](STANDARDS.md) | **研发与迭代规范**：DSH 插件合规基线、文档/反 Slop 约束与 DoR/DoD 门禁 | 维护者 / AI Agent |
| [DETAIL.md](DETAIL.md) / [DETAIL.zh.md](DETAIL.zh.md) | DSH 插件管理器详情页元信息（由 `locale/en.json` 与 `locale/zh.json` 引用） | 终端用户 |
