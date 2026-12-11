# ZCode 适配器

> 状态：**已实现**（结构校验通过；真实安装需在 ZCode 界面完成）

## 产物

`outDir = dist/plugins/zcode/`，插件目录名与 manifest name 一致：

```
dist/plugins/zcode/snail-vibecoding/
├── .zcode-plugin/plugin.json       # manifest：name/version/description/skills/commands
├── README.md                       # 插件说明（生成）
├── skills/
│   └── project-onboarding/
│       ├── SKILL.md                # 技能入口（生成）
│       └── references/             # 红线、链路说明、门禁清单、产出物模板
│           ├── red-lines.md
│           ├── chain-readme.md
│           ├── checklist.md
│           └── templates/
│               ├── 00-索引.md
│               └── 项目概览.md
└── commands/
    └── snail-onboarding.md         # /snail-onboarding 命令（生成）
```

## 内容映射

| `core/` 内容 | 插件产物 |
| --- | --- |
| `rules/red-lines.md` | `skills/project-onboarding/references/red-lines.md` |
| `chains/01-onboarding/README.md` | `skills/project-onboarding/references/chain-readme.md` |
| `chains/01-onboarding/checklist.md` | `skills/project-onboarding/references/checklist.md` |
| `chains/01-onboarding/templates/*` | `skills/project-onboarding/references/templates/*` |
| `templates/00-索引.md` | `skills/project-onboarding/references/templates/00-索引.md` |
| `adapters/zcode/templates/*` | `SKILL.md`、命令、插件 README |

## 本地安装（验证用）

1. `npm run build:plugin`
2. 打开 ZCode → **Plugin Marketplace → Add → Add Plugin Marketplace**
3. 粘贴本仓库根目录（根目录 `marketplace.json` 已登记插件）
4. **Personal → snail-platform-dev → snail-vibecoding → Install**
5. 在目标项目新建任务，输入 `/snail-onboarding 整个项目`，或要求"按项目熟悉链路熟悉项目"

## 校验

`npm test` 已覆盖：manifest 字段合法、目录名与 name 一致、声明组件存在、技能 frontmatter 正确、references 齐全、命令绑定技能、marketplace 条目与版本一致、产物无绝对路径。

真实安装与运行属于人工 UI 步骤，安装前状态记为"结构校验通过，安装未验证"；安装后可用验收指南中的行为用例复核。

## 注意

- 插件目录名必须与 manifest `name` 一致，因此产物位于 `outDir/snail-vibecoding/`。
- 插件版本取自仓库 `package.json` 的 `version`；内容变更后需提升版本号，ZCode 才会将其识别为可更新版本。
- 插件内容全部来自 `core/` 或本适配器模板，禁止手工修改生成产物。
