# {{PLUGIN_NAME}}

{{PLUGIN_DESCRIPTION}}

版本：`{{VERSION}}`

## 组件

| 组件 | 名称 | 说明 |
| --- | --- | --- |
| 技能 | `project-onboarding` | 项目熟悉（1A）：产出一份《项目概览》（项目描述、技术栈、项目模块、启动方式） |
| 技能 | `module-onboarding` | 模块 / 业务功能熟悉（1B）：梳理指定对象的入口、调用链、数据与接口、业务规则，产出含图示与规则拆表的文档 |
| 命令 | `/snail-onboarding` | 快捷触发项目概览，参数为熟悉范围 |
| 命令 | `/snail-module` | 快捷触发模块 / 业务功能熟悉，参数为对象名称 |

## 使用方式

1. 在 ZCode 中安装本插件；
2. 熟悉整个项目：输入 `/snail-onboarding 整个项目`，或要求"按项目熟悉链路熟悉项目"；
3. 熟悉单个模块 / 业务功能：输入 `/snail-module auth`，或要求"梳理熟悉一下 auth 功能模块"；
4. AI 将产出物写入目标项目 `docs/snail-vibecoding/01-onboarding/`（概览或 `details/` 明细），并维护 `docs/snail-vibecoding/README.md` 索引。

## 硬性约束

- 五条红线强制生效（见插件内 `references/red-lines.md`）。
- 产出物不写入项目内 `.snail-vibecoding/` 目录。
- 1A 概览不列证据来源；1B 明细必须分节并包含业务全景图、主链路时序图与关键决策图，正文不列依据，由 AI 依据实际代码自审。
- 门禁清单未通过前，不得声称链路完成。

> 本插件由 snail-platform-vibecoding 的 `adapters/zcode` 从 `core/` 内容自动生成，请勿手工修改生成产物。
