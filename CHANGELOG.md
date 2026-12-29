# Changelog

## 0.2.2 - 2026-12-30

- 将发布包名规范为作用域包 `@pianner/dsh-reminder-card` 并配置公开 npm 发布源（`publishConfig`）。

## 0.2.1 - 2026-12-29

- 补齐标准根治理文档、`docs/` 分层设计文档与 `scripts/check.mjs` 自动化门禁，对齐实际挂载槽位（`conversation.hero.frame` 与 `conversation.composer.dock`）及 DSH `0.4.x` 兼容范围。
- 更新高对比度圆角卡片配色图标（`icon.svg`）并完善开源发布元信息（`package.json`）。

## 0.2.0 - 2026-11-22

- 提醒条从标题栏（`conversation.session.header.actions`）迁移至 `conversation.hero.frame`，在标题栏下方独立成行并支持原地展开/收起四步流程；空白首页（`hero === true`）隐藏提醒条，保留 `conversation.composer.dock` 草稿提示（≥ 60 字触发）。

## 0.1.0 - 2026-11-01

- 初始版本：提供座右铭提醒条、四阶段研发要点及输入草稿轻提示。
