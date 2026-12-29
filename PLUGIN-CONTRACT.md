# Plugin Contract — `dsh-reminder-card`

本契约定义 `dsh-reminder-card` 对 DeepSeek Harness（DSH `>=0.3.0-rc.1 <0.5.0-0`）的宿主/客户端接入边界、存储归属与停用可逆性保证。

## 1. 宿主依赖与数据归属

| 能力 / 数据 | 归属方 | 插件访问方式 |
|---|---|---|
| 槽位挂载 | DSH Client（`inject = ['slots']`） | 仅挂载 `conversation.hero.frame`（阅读条）与 `conversation.composer.dock`（草稿提示），不占用标题栏宽度 |
| Host 入口 | DSH Host（[src/index.js](src/index.js)） | 仅导出 `name` 与空 `apply()` 供 Bundle 注册，不注册服务或工具 |
| 宿主会话与工作区数据 | DSH Host | **零读取、零写入**（草稿提示仅被动读取当前控件传入的 `useInput` 长度） |
| 展开状态偏好 | 插件私有存储 | 仅读写 `localStorage['dsh-reminder-card:v1']` 的 `{ expanded }` 布尔标志 |

## 2. 生命周期与停用无残留保证

1. **Fail-Open 挂载**：任一目标槽位缺失或拒绝注册时记录告警并跳过，绝不阻断宿主 web boot。
2. **停用无残留**：停用或卸载立即撤回两个槽位注册并删除 `<style id="dsh-reminder-card-styles">` 节点，对 DSH 原生会话布局与数据无任何残留影响。
