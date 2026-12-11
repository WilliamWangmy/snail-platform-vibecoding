# scripts/ —— 构建与转换脚本

零依赖 Node.js 脚本（Node >= 18）。

## 脚本

| 脚本 | 作用 | 产物 |
| --- | --- | --- |
| `build-integration.mjs` | 复制 `core/` 内容生成项目直连集成包 | `dist/integration/.snail-vibecoding/` |
| `build-plugin.mjs` | 调用 `adapters/<tool>/index.mjs` 生成各工具插件包 | `dist/plugins/<tool>/` |

## 使用

```bash
npm run build              # 构建全部
npm run build:integration  # 只构建集成包
npm run build:plugin       # 只构建插件包
```

## 约定

- 脚本只读 `core/` 与 `adapters/`，只写 `dist/`；`dist/` 已在 `.gitignore` 中。
- 产物为生成物：禁止手工修改；需要变更时改 `core/` / `adapters/` 后重新构建。
- 构建应为可复现的：不写入时间戳、绝对路径等易变信息。
