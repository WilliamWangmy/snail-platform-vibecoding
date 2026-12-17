---
command: snail-onboarding
skill: project-onboarding
summary: "快捷触发项目概览，参数为熟悉范围"
description: "按 snail-vibecoding 项目熟悉链路熟悉当前项目"
argument-hint: "[熟悉范围，例如：整个项目]"
---

使用 `{{SKILL_NAME}}` 技能执行项目熟悉链路。

范围：$ARGUMENTS

要求：

1. 先读取技能内的 `references/red-lines.md` 与 `references/chain-readme.md`；
2. 按 S0 步骤与用户确认范围后再开始；
3. 按 S0~S4 浅层执行，只产出一份《项目概览》，写入目标项目 `docs/snail-vibecoding/01-onboarding/项目概览.md`，并更新 `docs/snail-vibecoding/README.md`（01 项目熟悉为项目级产出，不放入需求编号目录）；
4. 按 `references/checklist.md` 自检，门禁未全部通过前不得声称完成。

并行子 Agent 执行约定见 `references/parallel-agents.md`（互不影响的独立子任务优先用多个子 Agent 并行，主 Agent 合并复核并统一产出；门禁与人工确认保持串行；工具不支持时如实说明）。
