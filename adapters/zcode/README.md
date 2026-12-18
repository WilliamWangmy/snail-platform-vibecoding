# ZCode 适配器

> 状态：**已实现**（结构校验通过；本地目录 marketplace / GitHub 仓库 marketplace / 手动拷贝等插件安装方式已于 2026-12-18 由用户验证通过；插件内行为仍需按验收指南人工确认）

## 产物

`outDir = dist/plugins/zcode/`，插件目录名与 manifest name 一致：

```text
dist/plugins/zcode/snail-vibecoding/
├── .zcode-plugin/plugin.json       # manifest：name/version/description/skills/commands
├── README.md                       # 插件说明（生成）
├── skills/
│   ├── project-onboarding/         # 1A 项目概览
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、产出物模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           └── 项目概览.md
│   ├── module-onboarding/          # 1B 模块 / 业务功能熟悉
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、产出物模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           └── 模块功能熟悉.md
│   ├── requirement-analysis/       # 02 需求分析
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、产出物模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           └── 需求分析.md
│   ├── technical-design/           # 03 技术方案设计
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、产出物模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           └── 技术方案.md
│   ├── prototype-design/           # 04 需求原型设计（HTML 或 Vue 工程 + 静态 mock 数据 + 原型 README）
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、产出物模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           ├── 原型说明.md
│   │           └── HTML原型.html
│   ├── development/                # 05 代码开发（代码即产出物，不产出文档）
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单（无模板）
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       └── checklist.md
│   ├── testing/                    # 06 测试
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、产出物模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           └── 测试用例.md
│   ├── delivery/                   # 07 交付（唯一新写交付方案并引用 02/03/05/06）
│   │   ├── SKILL.md                # 技能入口（生成）
│   │   └── references/             # 红线、链路说明、门禁清单、交付方案模板
│   │       ├── red-lines.md
│   │       ├── chain-readme.md
│   │       ├── checklist.md
│   │       └── templates/
│   │           ├── 00-索引.md
│   │           └── 交付方案.md
│   └── gate-review/                # 08 审核
│       ├── SKILL.md                # 技能入口（生成）
│       └── references/             # 红线、链路说明、通用清单、审核记录模板、01/02/03/04/05/06/07 专属清单、03 技术方案 / 05 代码开发 / 07 交付审核专项清单
│           ├── red-lines.md
│           ├── chain-readme.md
│           ├── checklist.md
│           ├── checklists/
│           │   ├── 01-onboarding.md
│           │   ├── 01-module-onboarding.md
│           │   ├── 02-requirement-analysis.md
│           │   ├── 03-technical-design.md
│           │   ├── 03-technical-design-review.md
│           │   ├── 04-prototype-design.md
│           │   ├── 05-development.md
│           │   ├── 05-development-review.md
│           │   ├── 06-testing.md
│           │   ├── 07-delivery.md
│           │   └── 07-delivery-review.md
│           └── templates/
│               ├── 00-索引.md
│               └── 审核记录.md
└── commands/
    ├── snail-onboarding.md         # /snail-onboarding 命令（生成）
    ├── snail-module.md             # /snail-module 命令（生成）
    ├── snail-requirement.md        # /snail-requirement 命令（生成）
    ├── snail-design.md             # /snail-design 命令（生成）
    ├── snail-prototype.md          # /snail-prototype 命令（生成）
    ├── snail-develop.md            # /snail-develop 命令（生成）
    ├── snail-test.md               # /snail-test 命令（生成）
    ├── snail-deliver.md            # /snail-deliver 命令（生成）
    └── snail-review.md             # /snail-review 命令（生成）
```

## 内容映射

| `core/` 内容 | 插件产物 |
| --- | --- |
| `rules/red-lines.md` | 十个技能的 `references/red-lines.md` |
| `chains/01-onboarding/README.md` | `project-onboarding/references/chain-readme.md` |
| `chains/01-onboarding/module-onboarding.md` | `module-onboarding/references/chain-readme.md` |
| `chains/01-onboarding/checklist.md` | `project-onboarding/references/checklist.md` |
| `chains/01-onboarding/checklist-module.md` | `module-onboarding/references/checklist.md` |
| `chains/01-onboarding/templates/项目概览.md` | `project-onboarding/references/templates/项目概览.md` |
| `chains/01-onboarding/templates/模块功能熟悉.md` | `module-onboarding/references/templates/模块功能熟悉.md` |
| `chains/02-requirement-analysis/README.md` | `requirement-analysis/references/chain-readme.md` |
| `chains/02-requirement-analysis/checklist.md` | `requirement-analysis/references/checklist.md` |
| `chains/02-requirement-analysis/templates/需求分析.md` | `requirement-analysis/references/templates/需求分析.md` |
| `chains/03-technical-design/README.md` | `technical-design/references/chain-readme.md` |
| `chains/03-technical-design/checklist.md` | `technical-design/references/checklist.md` |
| `chains/03-technical-design/templates/技术方案.md` | `technical-design/references/templates/技术方案.md` |
| `chains/04-prototype-design/README.md` | `prototype-design/references/chain-readme.md` |
| `chains/04-prototype-design/checklist.md` | `prototype-design/references/checklist.md` |
| `chains/04-prototype-design/templates/原型说明.md` | `prototype-design/references/templates/原型说明.md` |
| `chains/04-prototype-design/templates/HTML原型.html` | `prototype-design/references/templates/HTML原型.html` |
| `chains/05-development/README.md` | `development/references/chain-readme.md` |
| `chains/05-development/checklist.md` | `development/references/checklist.md` |
| `chains/06-testing/README.md` | `testing/references/chain-readme.md` |
| `chains/06-testing/checklist.md` | `testing/references/checklist.md` |
| `chains/06-testing/templates/测试用例.md` | `testing/references/templates/测试用例.md` |
| `chains/07-delivery/README.md` | `delivery/references/chain-readme.md` |
| `chains/07-delivery/checklist.md` | `delivery/references/checklist.md` |
| `chains/07-delivery/templates/交付方案.md` | `delivery/references/templates/交付方案.md` |
| `chains/08-review/README.md` | `gate-review/references/chain-readme.md` |
| `chains/08-review/checklist.md` | `gate-review/references/checklist.md` |
| `chains/08-review/templates/审核记录.md` | `gate-review/references/templates/审核记录.md` |
| `chains/01-onboarding/checklist.md` | `gate-review/references/checklists/01-onboarding.md` |
| `chains/01-onboarding/checklist-module.md` | `gate-review/references/checklists/01-module-onboarding.md` |
| `chains/02-requirement-analysis/checklist.md` | `gate-review/references/checklists/02-requirement-analysis.md` |
| `chains/03-technical-design/checklist.md` | `gate-review/references/checklists/03-technical-design.md` |
| `chains/08-review/checklist-technical-design.md` | `gate-review/references/checklists/03-technical-design-review.md` |
| `chains/04-prototype-design/checklist.md` | `gate-review/references/checklists/04-prototype-design.md` |
| `chains/05-development/checklist.md` | `gate-review/references/checklists/05-development.md` |
| `chains/08-review/checklist-code-development.md` | `gate-review/references/checklists/05-development-review.md` |
| `chains/06-testing/checklist.md` | `gate-review/references/checklists/06-testing.md` |
| `chains/07-delivery/checklist.md` | `gate-review/references/checklists/07-delivery.md` |
| `chains/08-review/checklist-delivery.md` | `gate-review/references/checklists/07-delivery-review.md` |
| `templates/00-索引.md` | 八个产出文档 / 原型 / 交付技能的 `references/templates/00-索引.md` |
| `core/skills/<链路>/*.md` | 十个技能的定义（名称 / 描述 / 引用映射 / 正文），由 `adapters/_shared/content.mjs` 渲染为十个 `SKILL.md` |
| `core/skills/commands/*.md` | 九个 `commands/snail-*.md`（ZCode 格式：description / argument-hint / skills frontmatter + 正文） |
| `adapters/_shared/templates/plugin-readme.md` + `adapters/zcode/templates/plugin-readme-usage.md` | 插件 `README.md`（公共约束与 ZCode 安装 / 使用说明） |

## 本地安装（验证用）

> ZCode 的本地目录插件方式是**本地目录 marketplace**：`marketplace.json` 的 `source` 指向本地插件目录，在 ZCode 中添加该 marketplace 目录后安装（官方 `plugin-creator` 本地测试同款流程）；本仓库根 `marketplace.json` 的 `source` 指向入库分发目录 `plugins/zcode/snail-vibecoding/`，既可粘贴仓库根目录（本地）也可直接添加 GitHub 仓库 `WilliamWangmy/snail-platform-vibecoding`（GitHub 安装，见 [GitHub 安装指南](../../docs/03-GitHub安装指南.md)）。该方式已由用户验证支持。
>
> 完整安装步骤（本地 marketplace 添加、验证、更新与卸载）见 [平台插件安装指南](../../docs/02-平台插件安装指南.md)。

1. `npm run build:plugin`
2. 打开 ZCode → **Plugin Marketplace → Add → Add Plugin Marketplace**
3. 粘贴本仓库根目录（根目录 `marketplace.json` 已登记插件）
4. **Personal → snail-platform-dev → snail-vibecoding → Install**
5. 在目标项目新建任务：
   - 熟悉整个项目：`/snail-onboarding 整个项目`
   - 熟悉模块 / 业务功能：`/snail-module auth`
   - 分析需求：`/snail-requirement REQ-20261214-01 订单导出`
   - 设计技术方案：`/snail-design REQ-20261214-01 订单导出`
   - 设计需求原型：`/snail-prototype REQ-20261214-01 订单导出`（或简单需求描述；HTML 或 Vue + 静态 mock 数据）
   - 实现代码：`/snail-develop docs/snail-vibecoding/REQ-20261214-01/03-technical-design/REQ-20261214-01-订单导出.md`（或直接给简单需求描述；代码即产出物，不产出文档）
   - 设计并执行测试：`/snail-test REQ-20261214-01 订单导出`（默认仅产出测试用例由人自行执行；人明确授权并提供环境 / 账号权限 / 操作边界后 AI 才执行测试）
   - 交付：`/snail-deliver REQ-20261214-01 订单导出`（先过提交前门禁并生成《交付方案》，人确认方案后再确认 `仅提交` / `提交并部署`，按需提交 / MR / 打包 / 部署 / 生产验证 / 回滚并登记索引 2.7）
   - 审核上游产出物：**新开任务/会话**后输入 `/snail-review docs/snail-vibecoding/REQ-20261214-01/02-requirement-analysis/REQ-20261214-01-订单导出.md`、`/snail-review docs/snail-vibecoding/REQ-20261214-01/03-technical-design/REQ-20261214-01-订单导出.md`、`/snail-review docs/snail-vibecoding/REQ-20261214-01/04-prototype-design/REQ-20261214-01-订单导出/`、`/snail-review docs/snail-vibecoding/REQ-20261214-01/06-testing/REQ-20261214-01-订单导出.md`、`/snail-review docs/snail-vibecoding/REQ-20261214-01/07-delivery/REQ-20261214-01-订单导出.md` 或 `/snail-review 代码 REQ-20261214-01 <基线 commit..目标 commit>`

## 校验

`npm test` 已覆盖：manifest 字段合法、目录名与 name 一致、十个技能与十个命令存在、声明组件存在、技能 frontmatter 正确、references 齐全、命令绑定技能、marketplace 条目与版本一致、产物无绝对路径。

真实安装与运行属于人工 UI 步骤；各插件安装方式已于 2026-12-18 由用户验证通过，插件内行为仍按验收指南中的行为用例复核。

## 注意

- 插件目录名必须与 manifest `name` 一致，因此产物位于 `outDir/snail-vibecoding/`。
- 技能入口模板、命令模板与内容定义已提取到 `adapters/_shared/`，与其他工具适配器共用；本目录 `templates/` 只保留 ZCode 专属的安装 / 使用说明片段。
- 插件版本取自仓库 `package.json` 的 `version`，并同步到 `marketplace.json`；内容变更后需按根 README「版本号迭代规则」提升版本号（同一链路重复修改递增第三位，如 `0.11.0 → 0.11.1`；链路迭代递增第二位，如 `0.12.0`；项目版本迭代递增第一位），ZCode 才会将其识别为可更新版本。
- 插件内容全部来自 `core/` 与 `adapters/_shared/`，禁止手工修改生成产物。
