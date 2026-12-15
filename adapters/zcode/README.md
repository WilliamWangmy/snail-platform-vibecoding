# ZCode 适配器

> 状态：**已实现**（结构校验通过；真实安装需在 ZCode 界面完成）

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
│   └── requirement-analysis/       # 02 需求分析
│       ├── SKILL.md                # 技能入口（生成）
│       └── references/             # 红线、链路说明、门禁清单、产出物模板
│           ├── red-lines.md
│           ├── chain-readme.md
│           ├── checklist.md
│           └── templates/
│               ├── 00-索引.md
│               └── 需求分析.md
└── commands/
    ├── snail-onboarding.md         # /snail-onboarding 命令（生成）
    ├── snail-module.md             # /snail-module 命令（生成）
    └── snail-requirement.md        # /snail-requirement 命令（生成）
```

## 内容映射

| `core/` 内容 | 插件产物 |
| --- | --- |
| `rules/red-lines.md` | 两个技能的 `references/red-lines.md` |
| `chains/01-onboarding/README.md` | `project-onboarding/references/chain-readme.md` |
| `chains/01-onboarding/module-onboarding.md` | `module-onboarding/references/chain-readme.md` |
| `chains/01-onboarding/checklist.md` | `project-onboarding/references/checklist.md` |
| `chains/01-onboarding/checklist-module.md` | `module-onboarding/references/checklist.md` |
| `chains/01-onboarding/templates/项目概览.md` | `project-onboarding/references/templates/项目概览.md` |
| `chains/01-onboarding/templates/模块功能熟悉.md` | `module-onboarding/references/templates/模块功能熟悉.md` |
| `chains/02-requirement-analysis/README.md` | `requirement-analysis/references/chain-readme.md` |
| `chains/02-requirement-analysis/checklist.md` | `requirement-analysis/references/checklist.md` |
| `chains/02-requirement-analysis/templates/需求分析.md` | `requirement-analysis/references/templates/需求分析.md` |
| `templates/00-索引.md` | 三个技能的 `references/templates/00-索引.md` |
| `adapters/zcode/templates/*` | 三个 `SKILL.md`、三个命令、插件 README |

## 本地安装（验证用）

1. `npm run build:plugin`
2. 打开 ZCode → **Plugin Marketplace → Add → Add Plugin Marketplace**
3. 粘贴本仓库根目录（根目录 `marketplace.json` 已登记插件）
4. **Personal → snail-platform-dev → snail-vibecoding → Install**
5. 在目标项目新建任务：
   - 熟悉整个项目：`/snail-onboarding 整个项目`
   - 熟悉模块 / 业务功能：`/snail-module auth`
   - 分析需求：`/snail-requirement REQ-20261214-01 订单导出`

## 校验

`npm test` 已覆盖：manifest 字段合法、目录名与 name 一致、三个技能与三个命令存在、声明组件存在、技能 frontmatter 正确、references 齐全、命令绑定技能、marketplace 条目与版本一致、产物无绝对路径。

真实安装与运行属于人工 UI 步骤，安装前状态记为"结构校验通过，安装未验证"；安装后可用验收指南中的行为用例复核。

## 注意

- 插件目录名必须与 manifest `name` 一致，因此产物位于 `outDir/snail-vibecoding/`。
- 插件版本取自仓库 `package.json` 的 `version`；内容变更后需提升版本号，ZCode 才会将其识别为可更新版本。
- 插件内容全部来自 `core/` 或本适配器模板，禁止手工修改生成产物。
