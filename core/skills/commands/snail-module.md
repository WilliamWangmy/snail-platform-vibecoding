---
command: snail-module
skill: module-onboarding
summary: "快捷触发模块 / 业务功能熟悉，参数为对象名称"
description: "按 snail-vibecoding 模块/业务功能熟悉链路梳理指定对象"
argument-hint: "[模块或业务功能名称，例如：auth / 订单业务]"
---

使用 `{{SKILL_NAME}}` 技能执行模块 / 业务功能熟悉。

对象：$ARGUMENTS

要求：

1. 先读取技能内的 `references/red-lines.md` 与 `references/chain-readme.md`；
2. 按 S0 步骤与用户确认对象类型（模块 / 业务功能）与范围后再开始；
3. 按 S0~S5 执行，产出 `docs/snail-vibecoding/01-onboarding/details/<对象>.md`，并更新 `docs/snail-vibecoding/README.md`（01 项目熟悉为项目级产出，不放入需求编号目录）；
4. 产物必须分节：含业务全景图、主链路时序图与关键决策图，规则 / 风险按主题拆表；正文不列依据，AI 依据实际代码自审；
5. 按 `references/checklist.md` 自检，门禁未全部通过前不得声称完成。

并行子 Agent 执行约定见 `references/parallel-agents.md`（互不影响的独立子任务优先用多个子 Agent 并行，主 Agent 合并复核并统一产出；门禁与人工确认保持串行；工具不支持时如实说明）。
