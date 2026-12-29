# `@pianner/dsh-reminder-card`

在 DeepSeek Harness（`>=0.3.0-rc.1 <0.5.0-0`）对话窗口内常驻一条轻量工程提醒条：**一句座右铭 + 动手前四阶段要点**。

- **独立成行不占标题栏**：通过 `conversation.hero.frame` 以 `display: contents` 包裹会话滚动区，在标题栏下方、消息区上方独立显示单行座右铭，点击原地展开「调研 → 设计 → 编码 → 测试」四步要点；展开偏好保存在 `dsh-reminder-card:v1`。
- **空白首页自动隐身**：新建会话的空白首页（`hero === true`）隐藏提醒条且保持子节点位置不变，避免离开首页时重挂载滚动区与输入框草稿。
- **输入长草稿轻提示**：通过 `conversation.composer.dock` 在草稿达到 60 字符时展示单行提示，发送或清空即消失。
- **零宿主数据读写**：仅依赖 `slots` 服务，停用即彻底卸载样式与槽位注册。

## 座右铭

> 君子慎始，差若毫厘，谬以千里。——《礼记 · 经解》

文案定义位于 [client/client.js](client/client.js) 顶部的 `QUOTE` / `ATTRIB` / `TIPS`。

## 安装与验证

- **安装**：在 DSH「插件 → 添加插件」搜索安装 `@pianner/dsh-reminder-card`，或选择本仓库根目录（[GitHub](https://github.com/NianjunZou/dsh-reminder-card)）直接安装并启用即可，无需手工修改 profile 文件。
- **停用**：在 DSH 插件管理器停用或移除 `@pianner/dsh-reminder-card`，宿主数据不受影响。
- **版本与发布频道**：正式版（如 `0.2.2`）仅发布至 npm `latest` 频道，DSH 插件页默认自动识别并提示更新；仅在发布 `-rc.*` / `-beta.*` 预发布或提前适配下一代 DSH 时按需使用 `--tag next`（用户可在 DSH 插件页「版本信息」勾选「显示预发布版本」安装），正式版不常驻重复的 `next` 标签。
- **本地验证**：

```sh
npm run check
npm test
npm pack --dry-run --ignore-scripts
```

## 文档导航

- 代理工程协作指南：[AGENTS.md](AGENTS.md)
- 插件边界契约：[PLUGIN-CONTRACT.md](PLUGIN-CONTRACT.md)
- 贡献指南：[CONTRIBUTING.md](CONTRIBUTING.md)
- 安全策略：[SECURITY.md](SECURITY.md)
- 设计文档总目录：[docs/README.md](docs/README.md)
  - 主设计文档：[docs/DESIGN.md](docs/DESIGN.md)
  - 专题一（槽位生命周期与阶段提示）：[docs/design/01-overlay-lifecycle-and-stage-hints.md](docs/design/01-overlay-lifecycle-and-stage-hints.md)
  - 外部契约真源：[docs/CONTRACTS.md](docs/CONTRACTS.md)
  - 研发合规基线：[docs/STANDARDS.md](docs/STANDARDS.md)
- 插件详情页：[docs/DETAIL.md](docs/DETAIL.md) / [docs/DETAIL.zh.md](docs/DETAIL.zh.md)
- 变更日志：[CHANGELOG.md](CHANGELOG.md)

## License

MIT — 见 [LICENSE](LICENSE)。
