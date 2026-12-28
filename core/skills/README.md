# core/skills/ —— AI 技能与提示词资产

> 状态：✅ 可用（10 个技能定义 + 10 个命令模板；工具无关格式，唯一事实源）

存放与工具无关的技能定义与命令提示词模板，按链路组织。各工具适配器（`adapters/*`）通过 `adapters/_shared/content.mjs` 读取本目录的元信息与正文，再渲染为各工具的 `SKILL.md` 与命令格式；**禁止在适配器或集成产物中维护第二份技能副本**。

## 目录结构

```text
skills/
├── README.md
├── 01-onboarding/
│   ├── project-onboarding.md       # 1A 项目概览
│   └── module-onboarding.md        # 1B 模块 / 业务功能熟悉
├── 02-requirement-analysis/skill.md
├── 03-technical-design/skill.md
├── 04-prototype-design/skill.md
├── 05-development/skill.md
├── 06-testing/skill.md
├── 07-delivery/skill.md
├── 08-review/skill.md
├── pipeline/skill.md                # 完整研发串行流水线总控（L1 / L2 / L3 适配）
└── commands/
    ├── snail-onboarding.md
    ├── snail-module.md
    ├── snail-requirement.md
    ├── snail-design.md
    ├── snail-prototype.md
    ├── snail-develop.md
    ├── snail-test.md
    ├── snail-deliver.md
    ├── snail-review.md
    └── snail-pipeline.md            # 完整研发串行流水线入口
```

## 技能定义格式

每个技能使用 Markdown + YAML frontmatter，不绑定任何具体工具的插件字段：

```markdown
---
version: 1.0
order: 1
name: project-onboarding
chain: 01-onboarding
summary: "用于插件 README 组件表的一句话说明"
description: "用于技能发现的触发描述（目标任务与适用场景）"
references:
  - from: rules/red-lines.md          # 相对 core/ 的路径（唯一事实源）
    to: red-lines.md                  # 相对技能 references/ 的产物路径
---

# 技能正文
```

字段约定：

- `version`：技能资产版本（独立于插件版本）；
- `order`：技能顺序（正整数，对应插件 README 与命令顺序）；
- `name`：技能名（kebab-case，各适配器技能目录名，唯一）；
- `chain`：所属链路目录（`01-onboarding` ~ `08-review`）；
- `summary`：组件表摘要；`description`：技能发现描述；
- `references`：技能引用的 `core/` 内容与产物路径映射，`from` 必须指向 `core/` 中真实存在的文件；
- 正文不得包含工具专属的 frontmatter 或占位符（工具格式由适配器渲染生成）。
- 所有技能统一引用 `rules/parallel-agents.md`（产物 `references/parallel-agents.md`），执行独立子任务时遵循并行子 Agent 执行约定（动手前形成内部执行要点、按宿主能力映射检测并显式调用可用子 Agent，不支持时串行并如实说明）；各链路文档提供本链路可并行拆分示例。
- 所有技能统一引用 `rules/run-summary.md`（产物 `references/run-summary.md`），S6 / 最终回复按统一字段输出轻量运行摘要（不写入产出物、不记录完整过程日志、不作为门禁证据；流水线写入交接卡 §4）；`pipeline` 技能另引用只读汇总脚本 `pipelines/tools/metrics.mjs`（产物 `references/tools/metrics.mjs`）。

## 命令模板格式

```markdown
---
command: snail-requirement
skill: requirement-analysis
summary: "用于插件 README 组件表的说明"
description: "命令描述"
argument-hint: "[参数提示]"
---

正文（可使用 `{{SKILL_NAME}}` 占位符，由适配器渲染时替换为绑定技能名）
```

约定：

- `command` 必须与文件名一致（不含 `.md`）；`skill` 必须为已定义技能；
- 命令按绑定技能的 `order` 排序；
- ZCode 的 `skills:` / `argument-hint` frontmatter、Qoder 的 `description` 精简与 `$ARGUMENTS` / 限定名转换、各工具安装说明均由适配器生成，不在本目录维护多份副本。

## 与构建产物的关系

- `npm run build:integration` 将 `core/skills/` 原样复制到 `.snail-vibecoding/skills/`；
- `npm run build:plugin` 由 `adapters/_shared/content.mjs` 读取本目录，渲染十个技能的 `SKILL.md` 与命令文件；各适配器另为全部技能补充精简版宿主子 Agent 能力映射 `references/host-profile.md`（来自 `adapters/<tool>/templates/host-profile-standalone.md`），并为 `pipeline` 技能覆盖为完整版 `references/host-profile.md`（来自 `adapters/<tool>/templates/host-profile.md`）；
- `npm run build:github` 基于上述插件产物同步入库的 GitHub 分发目录；
- 修改本目录后依次执行构建并运行 `npm test` 校验；废弃技能须显式标记并记录替代项，不得静默删除。
