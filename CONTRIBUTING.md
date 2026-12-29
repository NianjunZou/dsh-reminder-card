# Contributing to `dsh-reminder-card`

感谢参与 `dsh-reminder-card` 开发。请遵循以下简洁校验流程。

## 本地开发环境

- Node.js `>=22.19`（Pure ESM，零运行时 npm 依赖）
- 目标宿主：DeepSeek Harness `>=0.3.0-rc.1 <0.5.0-0`
- 本地链接到 DSH：在 DSH「插件 → 添加插件」选择本仓库根目录并启用即可（请勿手工修改 profile 的 `package.json`）。

## 提交前门禁（Definition of Done）

```sh
npm run check
npm test
npm pack --dry-run --ignore-scripts
```

- 契约、槽位绑定、防泄漏、相对链接与语法校验由 [scripts/check.mjs](scripts/check.mjs) 与 `test/*.test.js` 自动守卫。
- 变更行为或文案时，请按 [docs/STANDARDS.md](docs/STANDARDS.md) 同步更新对应文档与 [CHANGELOG.md](CHANGELOG.md)。

## 提交信息规范

采用 Conventional Commits：`<type>(<scope>): <imperative summary>`。
