# adapters/ —— 工具适配层

每个子目录对应一个 AI 工具，负责把 `core/` 的内容转换为该工具可安装 / 可识别的产物。

## 适配器约定

```
adapters/<tool>/
├── README.md      # 目标工具的插件规范、内容映射关系、实现状态
└── index.mjs      # 转换入口（可选；未提供视为未实现）
```

`index.mjs` 需要导出一个异步函数：

```js
export async function build({ coreDir, outDir, log }) {
  // 将 coreDir 中的内容转换为 outDir 下的工具插件产物
}
```

- `coreDir`：`core/` 的绝对路径（只读，禁止修改）
- `outDir`：`dist/plugins/<tool>/`（构建前会被清空）
- 转换结果必须可安装 / 可被目标工具识别；禁止手工修改生成产物。

## 当前适配器

| 工具 | 状态 | 产物 |
| --- | --- | --- |
| `zcode` | ✅ 已实现（结构校验通过；全部插件安装方式已于 2026-12-18 由用户验证通过；插件内行为待人工验收） | `dist/plugins/zcode/snail-vibecoding/`（10 个技能 + 10 个命令 + 本地 marketplace + pipeline 技能 host-profile） |
| `deepseek-harness` | ✅ 已实现（结构校验 + 插件入口功能测试通过；全部插件安装方式已于 2026-12-18 由用户验证通过；插件内行为待人工验收） | `dist/plugins/deepseek-harness/snail-vibecoding/`（DSH 本地目录插件：`package.json` + `cordis.patch.yml` + `index.js` + 10 个技能 + `locale/` + `icon.svg`（pipeline 技能含 host-profile）；支持 DSH Desktop Add plugin / `dsh plugin add <目录>` 与 GitHub 插件索引） |
| `qoder`（Qoder CN） | ✅ 已实现（结构校验通过；全部插件安装方式已于 2026-12-18 由用户验证通过；插件内行为待人工验收） | `dist/plugins/qoder/snail-vibecoding-<版本>.zip`（Qoder CN 桌面端导入插件 ZIP）+ `snail-vibecoding/`（`.qoder-plugin/plugin.json` + 10 个技能 + 10 个命令 + pipeline host-profile） |
| `codex` | ✅ 已实现（结构校验通过；全部插件安装方式已于 2026-12-18 由用户验证通过；插件内行为待人工验收） | `dist/plugins/codex/`（`.agents/plugins/marketplace.json` + `marketplace-personal.json` + `plugins/snail-vibecoding/`，含双 manifest + 10 个技能 + pipeline host-profile） |

共享定义：`adapters/_shared/` 维护读取 `core/skills/` 的加载与渲染逻辑、工具格式转换、插件 README 公共模板与 ZIP 生成器；技能与命令定义统一在 `core/skills/`（唯一事实源），各适配器只提供自己的 manifest 生成逻辑与安装 / 使用说明片段。以下划线开头的目录不作为工具适配器（构建脚本自动跳过）。

> GitHub 安装分发：`npm run build:github`（`scripts/build-github.mjs`）会把各适配器产物同步到入库目录 `plugins/{zcode,codex,deepseek-harness,qoder}/`，并生成根 `marketplace.json`、`.agents/plugins/marketplace.json` 与 `deepseek-harness/index.json`；详见 [GitHub 安装指南](../docs/03-GitHub安装指南.md)。

> 目标工具若要求产物目录名与 manifest 名称一致（如 ZCode / Qoder CN / Codex），适配器应在 `outDir` 下创建对应子目录；构建脚本与测试按适配器 README 声明的布局校验。各适配器 README 记录官方规范来源，实现前必须先核实，不得臆测目录结构与字段。
