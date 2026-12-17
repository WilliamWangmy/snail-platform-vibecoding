# plugins —— GitHub 安装分发产物（生成物）

本目录由 `npm run build:github`（`scripts/build-github.mjs`）从 `core/` 与 `adapters/` 生成，**请勿手工修改**。

- `zcode/snail-vibecoding/`：ZCode 桌面端插件（配合根目录 `marketplace.json`）
- `codex/snail-vibecoding/`：Codex 桌面端插件（配合根目录 `.agents/plugins/marketplace.json`）
- `deepseek-harness/snail-vibecoding/`：Deepseek Harness 本地目录插件（由根目录 `deepseek-harness/index.json` 索引）
- `qoder/snail-vibecoding-<版本>.zip`：Qoder CN 桌面端导入 ZIP（下载后通过「扩展 → 插件 → 添加插件 → 导入插件」安装）

修改平台内容请改 `core/` 或 `adapters/`，然后执行 `npm run build:github` 并提交更新。
