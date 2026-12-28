---
version: 1.0
order: 1
name: project-onboarding
chain: 01-onboarding
summary: "项目熟悉（1A）：产出一份《项目概览》（项目描述、技术栈、项目模块、启动方式）"
description: "按 snail-vibecoding 项目熟悉链路快速了解整个项目：产出一份项目概览文档（项目描述、技术栈、项目模块、启动方式），让新手能看懂并启动项目。当用户要求熟悉整个项目、了解技术栈、看顶层模块划分或确认启动方式时使用。"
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
  - from: chains/01-onboarding/README.md
    to: chain-readme.md
  - from: chains/01-onboarding/checklist.md
    to: checklist.md
  - from: chains/01-onboarding/templates/项目概览.md
    to: templates/项目概览.md
  - from: templates/00-索引.md
    to: templates/00-索引.md
---

# 项目熟悉链路（snail-vibecoding）

## 执行前必读（按顺序）

> 产出物文档内容与版式统一遵循 `references/document-style.md`：只写本链路最终交付内容，不写过程 / 候选方案对比 / 备选方案 / 未选方案；代码用围栏代码块、引用用引用块、复杂非对比少用表格。

1. `references/red-lines.md` —— 五条红线，强制生效，不得跳过。
2. `references/chain-readme.md` —— 本链路的目标、输入、S0~S4 步骤、产出物与门禁。
3. `references/checklist.md` —— 产出后逐项自检的门禁清单。

> 并行子 Agent 执行：见 `references/parallel-agents.md`（互不影响的独立子任务优先用多个子 Agent 并行，主 Agent 合并复核并统一产出；门禁、H 类关键决策对话确认、内部自检汇总与最终确认保持串行；工具不支持时按拆分顺序执行并如实说明）。
> 宿主子 Agent 工具与能力检测见 `references/host-profile.md`（若存在）：动手前先列内部执行要点（执行步骤 / 并行拆分与文件所有权 / 验证顺序 / 风险，不落文档、不留痕、简单单步任务可简化）；宿主支持时显式调用可用子 Agent 并行执行独立子任务，不支持 / 嵌套受限时按拆分顺序执行并如实说明。
> 运行摘要：S6 / 最终回复按 `references/run-summary.md` 输出轻量运行摘要（不写入产出物、不记录完整过程日志、不作为门禁证据；流水线写入交接卡 §4）。

## 产出位置（目标项目内）

- 正文：`docs/snail-vibecoding/01-onboarding/项目概览.md`（**只产出一份文档**）
- 索引：`docs/snail-vibecoding/README.md`（首次创建使用 `references/templates/00-索引.md`）
- 01 项目熟悉为项目级产出，不放入需求编号目录；需求类产出（02~08）按 `docs/snail-vibecoding/<需求编号>/` 分目录管理
- **禁止写入**项目内 `.snail-vibecoding/` 目录（生成物，升级会覆盖）

## 产出物模板

- `references/templates/项目概览.md`（项目描述、技术栈、项目模块、启动方式）

## 硬性要求

- S0 必须先与人确认熟悉范围与排除项，再开始扫描。
- 只做浅层扫描：读 README、包管理文件、顶层目录、入口、启动/构建脚本与配置样例，不逐文件读源码、不追踪调用链。
- 只产出一份《项目概览》，四要素齐全；不要额外拆分架构、规范、资产、风险文档。
- 版式清晰：表格一行只写一项，命令与多步操作使用代码块或子列表；目录树逐行展开（`├──` / `└──`），禁止把多个目录塞进一行注释。
- 不列证据来源：正文与附录都不写来源引用；无法确认标 `[待确认]`，禁止编造。
- 启动方式必须实际验证或如实记录阻碍；门禁清单未全部通过前，不得声称链路完成；AI 不得自行宣布审核通过。
- 用户要求梳理某个具体模块或业务功能时，改用 `module-onboarding` 技能（本技能只做项目级概览）。
