# Codex 适配器

> 状态：**已实现**（结构校验通过；项目级 / 个人级 marketplace、GitHub marketplace 与手动拷贝等插件安装方式已于 2026-12-18 由用户验证通过；使用行为仍需按验收指南人工确认）
> 当前适配目标为 **Codex 桌面端**（不使用 CLI），插件以本地 marketplace 方式安装。

## 官方规范依据

- OpenAI 插件打包（Plugins Build）：<https://developers.openai.com/plugins/build/plugins>
- Codex Skills：<https://developers.openai.com/codex/skills>
- Codex Custom Prompts：<https://developers.openai.com/codex/custom-prompts>
- Agent Skills 规范：<https://agentskills.io/specification>

核实要点（2026-12-17）：

- 可移植插件清单为插件根目录 `plugin.json`（声明 `https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`），`skills/` 目录自动发现；`.codex-plugin/plugin.json` 作为 Codex 兼容 manifest（仅放 `plugin.json` 本身，其他组件放插件根）；
- 技能为 `skills/<name>/SKILL.md`，YAML frontmatter 必填 `name` 与 `description`，可选 `scripts/`、`references/`、`assets/`；Codex 也支持项目级 `.agents/skills/` 和用户级 `~/.agents/skills/`；
- **Codex 桌面端不支持直接把单个插件目录作为安装源**：本地插件通过本地 marketplace 发现，且桌面端没有热加载，变更后需重启应用；
- 项目级 / 仓库级本地 marketplace：`<repo>/.agents/plugins/marketplace.json` + `<repo>/plugins/<plugin>/`，`source.path` 相对仓库根（`./plugins/snail-vibecoding`）；
- 个人级本地 marketplace：`~/.agents/plugins/marketplace.json` + `~/.codex/plugins/<plugin>/`，`source.path` 相对家目录（`./.codex/plugins/snail-vibecoding`）；
- 插件条目需含 `source`、`policy.installation`（如 `AVAILABLE`）、`policy.authentication`（如 `ON_INSTALL`）、`category`；`source.path` 必须以 `./` 开头且保持在 marketplace 根内；
- 自定义提示词 `~/.codex/prompts/` 仅个人级、不能随仓库分发，故本适配器不生成提示词。

## 产物

`outDir = dist/plugins/codex/`：

```text
dist/plugins/codex/
├── README.md                              # 桌面端安装说明（生成）
├── .agents/plugins/marketplace.json       # 项目级 marketplace（source: ./plugins/snail-vibecoding）
├── marketplace-personal.json              # 个人级 marketplace 模板（source: ./.codex/plugins/snail-vibecoding）
└── plugins/snail-vibecoding/              # 插件目录（与 manifest name 一致）
    ├── plugin.json                        # 可移植 Agent Plugins manifest
    ├── .codex-plugin/plugin.json          # Codex 兼容 manifest（skills: "./skills/"）
    ├── skills/
    │   ├── project-onboarding/            # 1A 项目概览
    │   │   ├── SKILL.md
    │   │   └── references/
    │   ├── module-onboarding/             # 1B 模块 / 业务功能熟悉
    │   ├── requirement-analysis/          # 02 需求分析
    │   ├── technical-design/              # 03 技术方案设计
    │   ├── prototype-design/              # 04 需求原型设计
    │   ├── development/                   # 05 代码开发
    │   ├── testing/                       # 06 测试
    │   ├── delivery/                      # 07 交付
    │   └── gate-review/                   # 08 审核
    └── README.md                          # 插件说明（生成）
```

## 内容映射

与 ZCode 适配器同源：技能定义来自 `core/skills/`，由 `adapters/_shared/content.mjs` 渲染为 Codex 插件格式：

| `core/` 内容 | 插件产物 |
| --- | --- |
| `rules/red-lines.md` | 十个技能的 `references/red-lines.md` |
| `chains/<链路>/README.md`（01 含 module-onboarding.md） | 对应技能的 `references/chain-readme.md` |
| `chains/<链路>/checklist*.md` | 对应技能的 `references/checklist.md` |
| `chains/<链路>/templates/*` | 对应技能的 `references/templates/*`（05 无模板） |
| `chains/08-review/checklist-*.md` | `gate-review/references/checklists/*` |
| `templates/00-索引.md` | 产出文档类技能的 `references/templates/00-索引.md` |
| `core/skills/<链路>/*.md` | 十个技能的定义（名称 / 描述 / 引用映射 / 正文），渲染为十个技能的 `SKILL.md` |

## 桌面端安装（验证用）

> 完整桌面端安装步骤（项目级 / 个人级 marketplace、验证、更新与卸载）见 [桌面端平台插件安装指南](../../docs/02-平台插件安装指南.md)；GitHub 仓库 marketplace（根 `.agents/plugins/marketplace.json`，source `./plugins/codex/snail-vibecoding`）导入方式见 [GitHub 安装指南](../../docs/03-GitHub安装指南.md)：Codex 桌面端 **Plugins → Add → Add plugin marketplace**，Source 填 `https://github.com/WilliamWangmy/snail-platform-vibecoding`，Git ref 填 `main`，Sparse paths 分两行填 `.agents/plugins` 与 `plugins/codex`；GitHub 网络不可用时可将 Source 改为本地仓库根目录并留空 Git ref / Sparse paths。

**方式 A：项目级 marketplace（推荐）**

1. `npm run build:plugin`，确认 `dist/plugins/codex/` 已生成；
2. 把 `dist/plugins/codex/.agents/` 与 `dist/plugins/codex/plugins/` 拷贝到目标项目根目录（若目标项目已有 `.agents/plugins/marketplace.json`，把 `snail-vibecoding` 条目合并进去，不要覆盖其他条目）；
3. 在 Codex 桌面端打开该目标项目，重启应用或新开会话；
4. 打开 **Plugins**，选择 marketplace `snail-platform`，安装并启用 `snail-vibecoding`。

**方式 B：个人级 marketplace（所有项目生效）**

1. 把 `dist/plugins/codex/plugins/snail-vibecoding/` 拷贝到 `%USERPROFILE%\.codex\plugins\snail-vibecoding\`（macOS / Linux：`~/.codex/plugins/snail-vibecoding/`）；
2. 把 `dist/plugins/codex/marketplace-personal.json` 复制为 `%USERPROFILE%\.agents\plugins\marketplace.json`（macOS / Linux：`~/.agents/plugins/marketplace.json`）；若已存在，只合并 `snail-vibecoding` 条目；
3. 重启 Codex 桌面端；
4. 打开 **Plugins**，选择 marketplace `snail-platform`，安装并启用 `snail-vibecoding`。

**方式 C：仅手动拷贝技能（备用）**

把 `dist/plugins/codex/plugins/snail-vibecoding/skills/*` 拷贝到目标项目 `.agents/skills/`（项目级）或 `~/.agents/skills/`（用户级）。

## 校验

`npm test` 已覆盖：

- `plugin.json` 与 `.codex-plugin/plugin.json` 存在、名称 / 版本与 `package.json` 一致、`skills` 路径声明合法；
- 项目级 `.agents/plugins/marketplace.json`：名称 / `source.path` = `./plugins/snail-vibecoding` 且解析到 `plugins/snail-vibecoding/`，`policy` / `category` 齐全；
- 个人级 `marketplace-personal.json`：`source.path` = `./.codex/plugins/snail-vibecoding`，`policy` / `category` 齐全；
- 十个技能 references 齐全、产物不含本机绝对路径；
- 生成的 README 仅提供桌面端安装步骤（不包含 CLI 命令）。

真实桌面端安装与运行属于人工步骤，验证状态记为：结构校验通过；全部插件安装方式已于 2026-12-18 由用户验证通过；使用行为仍待按验收指南人工确认。

## 注意

- 插件目录名必须与 manifest `name` 一致（`snail-vibecoding`）；项目级与个人级 marketplace 的 `source.path` 基准不同（仓库根 vs 家目录）。
- 版本取自仓库 `package.json`；内容变更后按根 README「版本号迭代规则」提升版本号并重新构建。
- 所有内容来自 `core/` 与 `adapters/_shared/`，禁止手工修改生成产物。
