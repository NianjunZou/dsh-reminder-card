# dsh-reminder-card

在 DSH 窗口里常驻一张提醒卡：**一句座右铭 + 动手前该过的四个阶段**。

- 单独成行，放在会话标题栏下方、消息区上方：挂在 `conversation.hero.frame`（包住会话滚动区的那一层，
  官方鲸鱼装饰也用它），包装层是 `display: contents`，不改动滚动区布局，也不再占标题栏的宽度。
- 一行座右铭，点击在原地展开「调研 → 设计 → 编码 → 测试」四步，一步一行（阶段名 + 一句短话，悬停看完整原话），再点收起；
  展开状态记在插件自己的键下。整条只用灰阶，不借红色等告警色。
- **空白首页不显示**：新会话的首页（`hero`）上面没有标题栏和标签栏，提醒条会孤零零贴在窗口顶端，所以不显示；
  发出第一条消息、会话有了标题栏后才出现，并按你上次的选择折叠或展开。
- **输入提醒**：草稿 ≥ 60 字时，输入框下方的 ambient 条出现一行轻提示（目标 / 最坏结果 / 先验哪个假设），清空或发送即消失。
- 不读会话 / 工作区数据；停用即移除节点、样式表、监听与槽位注册。

## 座右铭

> 君子慎始，差若毫厘，谬以千里。——《礼记 · 经解》

改文案见 `client/client.js` 顶部的 `QUOTE` / `ATTRIB` / `TIPS`。

## 安装（开发态）

```bash
cd ~/.dsh/profiles/desktop
# package.json 的 dependencies 加 link:，dsh.profile.bundles 加一项
pnpm install --no-frozen-lockfile --config.confirmModulesPurge=false
# 重启 DSH
```

## 停用

从 `dsh.profile.bundles` 移除 `dsh-reminder-card` 后重启；宿主数据不受影响。

## 变更

- **0.2.0（2026-11-22）**：提醒从标题栏（`conversation.session.header.actions`）移到标题栏下方单独一行
  （`conversation.hero.frame`），点开在原地展开四步流程，不再弹浮层；空白首页不显示。
