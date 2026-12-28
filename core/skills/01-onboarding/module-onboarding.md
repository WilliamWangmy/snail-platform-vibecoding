---
version: 1.0
order: 2
name: module-onboarding
chain: 01-onboarding
summary: "模块 / 业务功能熟悉（1B）：梳理指定对象的入口、调用链、数据与接口、业务规则，产出含图示与规则拆表的文档"
description: "按 snail-vibecoding 模块/业务功能熟悉链路梳理指定对象：定位入口，追调用链与数据流，梳理接口、数据、业务规则与边界风险，产出一份《模块/功能熟悉》文档。当用户要求梳理/熟悉某个具体模块或业务功能（如 auth、订单履约）时使用；熟悉整个项目或技术栈请使用 project-onboarding。"
references:
  - from: rules/red-lines.md
    to: red-lines.md
  - from: rules/decision-boundary.md
    to: decision-boundary.md
  - from: rules/document-style.md
    to: document-style.md
  - from: rules/parallel-agents.md
    to: parallel-agents.md
  - from: rules/run-summary.md
    to: run-summary.md
  - from: chains/01-onboarding/module-onboarding.md
    to: chain-readme.md
  - from: chains/01-onboarding/checklist-module.md
    to: checklist.md
  - from: chains/01-onboarding/templates/模块功能熟悉.md
    to: templates/模块功能熟悉.md
  - from: templates/00-索引.md
    to: templates/00-索引.md
---

# 模块 / 业务功能熟悉（snail-vibecoding）

## 执行前必读（按顺序）

> 产出物文档内容与版式统一遵循 `references/document-style.md`：只写本链路最终交付内容，不写过程 / 候选方案对比 / 备选方案 / 未选方案；代码用围栏代码块、引用用引用块、复杂非对比少用表格。

1. `references/red-lines.md` —— 五条红线，强制生效，不得跳过。
2. `references/chain-readme.md` —— 本链路的目标、对象类型、S0~S5 步骤、产出物与门禁。
3. `references/checklist.md` —— 产出后逐项自检的门禁清单。

> 并行子 Agent 执行：见 `references/parallel-agents.md`（互不影响的独立子任务优先用多个子 Agent 并行，主 Agent 合并复核并统一产出；门禁、H 类关键决策对话确认、内部自检汇总与最终确认保持串行；工具不支持时按拆分顺序执行并如实说明）。
> 宿主子 Agent 工具与能力检测见 `references/host-profile.md`（若存在）：动手前先列内部执行要点（执行步骤 / 并行拆分与文件所有权 / 验证顺序 / 风险，不落文档、不留痕、简单单步任务可简化）；宿主支持时显式调用可用子 Agent 并行执行独立子任务，不支持 / 嵌套受限时按拆分顺序执行并如实说明。
> 运行摘要：S6 / 最终回复按 `references/run-summary.md` 输出轻量运行摘要（不写入产出物、不记录完整过程日志、不作为门禁证据；流水线写入交接卡 §4）。

## 产出位置（目标项目内）

- 正文：`docs/snail-vibecoding/01-onboarding/details/<对象>.md`（**一个对象一份文档**）
- 索引：`docs/snail-vibecoding/README.md`（首次创建使用 `references/templates/00-索引.md`）
- 01 项目熟悉为项目级产出，不放入需求编号目录；需求类产出（02~08）按 `docs/snail-vibecoding/<需求编号>/` 分目录管理
- **禁止写入**项目内 `.snail-vibecoding/` 目录（生成物，升级会覆盖）

## 产出物模板

- `references/templates/模块功能熟悉.md`（分节 + 业务全景图 / 时序图 / 决策图 + 规则拆表）

## 硬性要求

- S0 必须先确认对象名称、类型（模块 / 业务功能）、包含 / 排除范围与关注点，再开始梳理。
- 正文不列依据：不写代码位置、行号、「依据」列或来源引用；事实由 AI 依据实际代码内部自检（不留痕，发现问题自行修复），无法确认标 `[待确认]`，禁止编造。
- 文档必须按模板分节，至少包含业务全景图、主链路时序图（或调用链流程图）、关键决策 / 分支图；规则 / 风险按主题拆表，禁止整段文字堆砌。
- 每张图下只写 1 行「读图说明」，不写代码位置。
- 只做事实梳理：不做需求分析、技术方案、重构建议；不改代码。
- 一个对象一份文档；已有同名文档则增量更新，不另建副本。
- 单文档建议 ≤ 600 行，超出按子模块 / 子流程拆分并登记。
- 门禁清单未全部通过前，不得声称链路完成；AI 不得自行宣布审核通过。
- 用户要熟悉整个项目、技术栈或启动方式时，改用 `project-onboarding` 技能。
