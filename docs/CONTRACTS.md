---
id: dsh-reminder-card-contracts
title: '外部契约真源（DSH >=0.3.0-rc.1 <0.5.0-0）'
status: active
version: 0.2.2
target_host: 'DeepSeek Harness >=0.3.0-rc.1 <0.5.0-0'
updated: 2026-12-30
---

# 外部契约真源（DSH `>=0.3.0-rc.1 <0.5.0-0`）

> 返回 [文档总目录](README.md) ｜ 主设计文档：[DESIGN.md](DESIGN.md)

---

## 1. 宿主与客户端契约

- **Host 入口（[src/index.js](../src/index.js)）**：导出 `name = 'dsh-reminder-card'` 与空 `apply()`。
- **Client 注入（[client/client.js](../client/client.js)）**：`exports.inject = ['slots']`，通过 `window.__ModuleLoader__.load({ id: '@pianner/dsh-reminder-card', factory })` 注册，依赖宿主提供 `react` 与 `react/jsx-runtime`。
- **目标槽位**：
  - `conversation.hero.frame`：接收 `{ hero?: boolean, children }` 包装会话滚动体。
  - `conversation.composer.dock`：接收 `{ useInput?: selector => number }` 渲染输入栏轻提示。
- **样式令牌**：消费 `--dsw-alias-border-l2`、`--dsw-alias-label-secondary`、`--dsw-alias-label-tertiary`、`--dsw-alias-separator-primary`、`--dsw-alias-interactive-bg-hover`、`--dsw-alias-bg-layer-1`、`--dsw-radius-sm` 与 `--dsh-chat-content-width`。
