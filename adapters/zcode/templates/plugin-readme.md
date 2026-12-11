# {{PLUGIN_NAME}}

{{PLUGIN_DESCRIPTION}}

版本：`{{VERSION}}`

## 组件

| 组件 | 名称 | 说明 |
| --- | --- | --- |
| 技能 | `{{SKILL_NAME}}` | 项目熟悉链路（第一阶段）：产出一份《项目概览》（项目描述、技术栈、项目模块、启动方式） |
| 命令 | `/snail-onboarding` | 快捷触发项目熟悉链路，参数为熟悉范围 |

## 使用方式

1. 在 ZCode 中安装本插件；
2. 在目标项目中输入 `/snail-onboarding 整个项目`，或直接要求"按项目熟悉链路熟悉项目"；
3. AI 将产出物写入目标项目 `docs/snail-vibecoding/01-onboarding/`，并维护 `docs/snail-vibecoding/README.md` 索引。

## 硬性约束

- 五条红线强制生效（见插件内 `references/red-lines.md`）。
- 产出物不写入项目内 `.snail-vibecoding/` 目录。
- 门禁清单未通过前，不得声称链路完成。

> 本插件由 snail-platform-vibecoding 的 `adapters/zcode` 从 `core/` 内容自动生成，请勿手工修改生成产物。
