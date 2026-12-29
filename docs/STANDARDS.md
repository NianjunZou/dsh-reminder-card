---
id: dsh-reminder-card-standards
title: '研发合规基线、文档规范与迭代门禁'
status: active
version: 0.2.1
target_host: 'DeepSeek Harness >=0.3.0-rc.1 <0.5.0-0'
updated: 2026-12-29
---

# 研发合规基线、文档规范与迭代门禁

> 返回 [文档总目录](README.md) ｜ 主设计文档：[DESIGN.md](DESIGN.md) ｜ 外部契约：[CONTRACTS.md](CONTRACTS.md)

---

## 1. 合规基线与文档约束

1. **零侵入客户端覆层**：维持 `exports.inject = ['slots']` 最小权限，样式只使用 `--dsw-*` 语义 token，禁用告警色与宿主数据存储键。
2. **单一真相源与反 Slop**：全局架构归 [DESIGN.md](DESIGN.md)，挂载细节归 [01-overlay-lifecycle-and-stage-hints.md](design/01-overlay-lifecycle-and-stage-hints.md)，宿主契约归 [CONTRACTS.md](CONTRACTS.md)，红线归 [AGENTS.md](../AGENTS.md)；不保留过时挂载点或未核验状态标签。
3. **防泄漏与相对链接**：禁止 `docs/archive/`、本机家目录路径、私网 IP 或凭据，相对链接由 [scripts/check.mjs](../scripts/check.mjs) 自动检验。

## 2. 交付门禁（DoD）

- 执行 `npm run check && npm test && git diff --check` 零报错。
- 文案、槽位或行为变更同步更新 [DESIGN.md](DESIGN.md)、[DETAIL.md](DETAIL.md) / [DETAIL.zh.md](DETAIL.zh.md) 与 [CHANGELOG.md](../CHANGELOG.md)。
