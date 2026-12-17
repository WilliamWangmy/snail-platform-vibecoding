# scripts/ —— 构建与转换脚本

零依赖 Node.js 脚本（Node >= 18）。

## 脚本

| 脚本 | 作用 | 产物 |
| --- | --- | --- |
| `build-integration.mjs` | 复制 `core/` 内容生成项目直连集成包 | `dist/integration/.snail-vibecoding/` |
| `build-plugin.mjs` | 调用 `adapters/<tool>/index.mjs` 生成各工具插件包 | `dist/plugins/<tool>/` |
| `build-github.mjs` | 生成并同步 GitHub 安装分发产物（支持 `--out`、`--index-only`、`--commit`、`--timestamp`、`--repo-url`） | 仓库根 `marketplace.json`、`.agents/plugins/marketplace.json`、`plugins/`、`deepseek-harness/index.json` |

## 使用

```bash
npm run build              # 构建全部（集成包 + 插件包，输出 dist/）
npm run build:integration  # 只构建集成包
npm run build:plugin       # 只构建插件包
npm run build:github       # 生成 GitHub 安装分发产物并同步入库（会先构建插件）
```

## 约定

- 脚本只读 `core/` 与 `adapters/`，默认只写 `dist/`；`dist/` 已在 `.gitignore` 中。`build-github.mjs` 例外：按 GitHub 安装分发需要写入并入库 `plugins/`、根 `marketplace.json`、`.agents/plugins/marketplace.json`、`deepseek-harness/index.json`（均为生成物，禁止手工修改）。
- 产物为生成物：禁止手工修改；需要变更时改 `core/` / `adapters/` 后重新构建。
- 构建应为可复现的：不写入时间戳、绝对路径等易变信息。
- `build-plugin.mjs` 跳过以下划线开头的适配器目录（如 `adapters/_shared/` 共享内容），只将其余 `adapters/<tool>/` 视为工具适配器。
- `build-github.mjs` 的 Deepseek Harness 索引需要 40 位 commit SHA（默认取 `GITHUB_SHA` / 当前 `HEAD`，可通过 `--commit` 指定）；推送到 GitHub 后由 `.github/workflows/update-dsh-index.yml` 自动更新为包含插件文件的 commit。
