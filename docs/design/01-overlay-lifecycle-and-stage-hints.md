---
id: reminder-card-design-01-lifecycle
title: '专题一：阅读条与输入提示的槽位挂载及可逆生命周期'
status: active
version: 0.2.1
updated: 2026-12-29
---

# 专题一：阅读条与输入提示的槽位挂载及可逆生命周期

> 返回 [主设计文档](../DESIGN.md) ｜ [文档总目录](../README.md)

**涉及源码**：[client/client.js](../../client/client.js)、[src/index.js](../../src/index.js)

---

## 1. 槽位挂载与渲染行为

| 组件 | 槽位与注册标识 | 触发与显示规则 |
|---|---|---|
| **`ReminderFrame`** | `conversation.hero.frame` · `id: 'dsh-reminder-card'` | `props.hero === true` 时仅渲染 `[null, props.children]`；进入会话后在滚动体上方渲染座右铭条，点击切换四阶段清单展开状态（窄屏 `<=560px` 自动收拢为 2 列网格）。 |
| **`DraftHint`** | `conversation.composer.dock` · `id: 'dsh-reminder-card-draft-hint'` · `order: 20` | 读取宿主传入 `useInput(s => s?.draft?.length ?? 0)`；长度 `< 60` 返回 `null`，`>= 60` 显示单行开工三件事轻提示。 |

---

## 2. 偏好持久化与生命周期清理

1. **偏好存储（`dsh-reminder-card:v1`）**：仅存放 `{ expanded: boolean }`，读取异常视作 `{}`，写入受阻时静默退化为内存会话态。
2. **样式幂等与全量清除**：`installStyles()` 通过 `STYLE_ID = 'dsh-reminder-card-styles'` 保证单份 `<style>` 注入；全部三个 `ctx.effect`（样式表、`hero.frame`、`composer.dock`）在停用时逆序执行 disposer，彻底撤回槽位注册并移除样式节点，任一槽位缺失时仅 `console.warn` 并返回空清理函数。
