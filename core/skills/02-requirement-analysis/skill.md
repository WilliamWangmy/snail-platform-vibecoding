---
version: 1.0
order: 3
name: requirement-analysis
chain: 02-requirement-analysis
summary: "需求分析（02）：核对现状、拆解功能/非功能需求与业务规则、按实际需求梳理业务流程与交互过程，在会话中确认阻塞项，产出需求基线与功能用例点"
description: "按 snail-vibecoding 需求分析链路分析需求：核对现状、拆解功能/非功能需求与业务规则、按实际需求梳理业务流程与交互过程、在会话中确认业务阻塞项与待确认业务，产出可验收的需求基线与功能用例点。当用户要求分析需求、拆需求、写需求文档或准备技术方案输入时使用。"
references:
  - from: rules/red-lines.md
    to: red-lines.md
  - from: rules/parallel-agents.md
    to: parallel-agents.md
  - from: rules/run-summary.md
    to: run-summary.md
  - from: rules/decision-boundary.md
    to: decision-boundary.md
  - from: rules/document-style.md
    to: document-style.md
  - from: chains/02-requirement-analysis/README.md
    to: chain-readme.md
  - from: chains/02-requirement-analysis/checklist.md
    to: checklist.md
  - from: chains/02-requirement-analysis/templates/需求分析.md
    to: templates/需求分析.md
  - from: chains/08-review/checklist.md
    to: checklists/08-review-general.md
  - from: rules/common-defects.md
    to: common-defects.md
  - from: templates/00-索引.md
    to: templates/00-索引.md
  - from: templates/需求目录README.md
    to: templates/需求目录README.md
---

# 需求分析（snail-vibecoding）

## 执行前必读（按顺序）

> 产出物内容与版式遵循 `references/document-style.md`：只写本链路最终交付内容，不写过程 / 候选方案对比 / 备选方案 / 未选方案；代码用围栏代码块、引用用引用块、复杂非对比内容少用表格。

1. `references/red-lines.md` —— 五条红线，强制生效，不得跳过。
2. `references/chain-readme.md` —— 本链路目标、需求粒度、H 类关键决策对话确认、业务流程与交互过程、S0~S6 步骤、确认角色与门禁（完整规则唯一说明，须完整读取）。
3. `references/checklist.md` —— 10 项门禁清单（AI 内部自检，不留痕）；**自检同源**：同时对照 `references/checklists/08-review-general.md`（08 通用 10 项 + 下一个链路视角，本链路看 03 技术方案设计视角）。
4. `references/decision-boundary.md` —— R / D / H 决策边界与自检不留痕规则。
5. `references/parallel-agents.md` —— 并行子 Agent 约定（互不影响的独立只读子任务可并行，主 Agent 合并复核并对结果负责；门禁、H 类决策确认、内部自检汇总与最终确认保持串行；工具不支持时按拆分顺序执行并如实说明）。
> 宿主子 Agent 工具与能力检测见 `references/host-profile.md`（若存在）：动手前先列内部执行要点（执行步骤 / 并行拆分与文件所有权 / 验证顺序 / 风险，不落文档、不留痕、简单单步任务可简化）；宿主支持时显式调用可用子 Agent 并行执行独立子任务，不支持 / 嵌套受限时按拆分顺序执行并如实说明。
> 运行摘要：S6 / 最终回复按 `references/run-summary.md` 输出轻量运行摘要（不写入产出物、不记录完整过程日志、不作为门禁证据；流水线写入交接卡 §4）。
6. `references/templates/需求分析.md` —— 产出物模板与版式；索引模板 `references/templates/00-索引.md`、`references/templates/需求目录README.md`。
7. `references/common-defects.md` —— 高频缺陷反模式（写前与自检前对照第 2 节排查；不替代链路规则与清单）。

> 本技能只列执行要点与硬边界；完整细则、S0~S6 步骤与门禁判定以 `chain-readme.md`、`checklist.md`、模板为准，二者冲突时以链路 README / 清单为准。

## 产出位置（目标项目内）

- 正文：`docs/snail-vibecoding/<需求编号>/02-requirement-analysis/<需求ID>-<需求名称>.md`（一个需求或子需求一份文档；父 / 子需求共用父需求编号目录，子需求不新建文件夹，ID / 文档名带 `-01/-02`）。
- 需求索引 `docs/snail-vibecoding/<需求编号>/README.md`（父 / 子共用一份，按父 / 子分别登记 02 行）与全局索引 `docs/snail-vibecoding/README.md`（只按需求目录一行登记需求编号与需求描述，子需求不单列）同步维护；禁止写入 `.snail-vibecoding/`。

## 执行要点（硬边界）

- **S0 与需求粒度**：确认原始需求、来源、提出人、类型、优先级、目标版本与范围；按判定规则确定单需求（单一目标、FR ≤ 8、预计 ≤ 700 行）或父 / 子需求拆分；原始需求原文冻结，后续变更只追加变更记录与变更影响，不改写原文；父 / 子共享内容引用不复制副本，父需求阻塞项至少由一个子文档承接或标注仅父级。
- **现状与 FR**：现状以源码 / 配置核实并标「核实方式」，正文不写代码位置 / 行号、不粘贴源码；**3.5「现状与字段核实清单」强制**记录文件 / 类 / 实体 / 表 / 字段 / 接口 / 配置项 / 文档章节级来源与核实结论，所有字段 / 表结构 / 数据范围结论与 10.2 假设逐项回源核实，无法核实标 `[待确认]` 并按 H 类提问；每条 FR 必填来源、复用判定与技术确认状态（技术确认由架构 / 技术负责人在 03 前完成，不要求业务方确认）；负向结论写明检索范围与关键词；写前对照 `common-defects.md` 第 2 节反模式。
- **业务流程、交互过程与用例点**：按实际需求输出业务流程（`flowchart`）、交互过程（`sequenceDiagram`）、状态流转（`stateDiagram-v2`），不适用写明原因、不得凭空编造；产出功能用例点与 FR 覆盖对照，每个 FR 至少 1 个用例点，覆盖主流程与异常分支；只做需求层描述，不做 UI / 接口设计。
- **验收标准可测试化（强制）**：每条 FR / 验收标准写清**前置条件 / 操作或输入 / 预期结果**（Given-When-Then 或等价格式），可被 03 映射验证点、06 直接展开测试用例；禁止「正常 / 合理 / 友好」等不可验证表述；与用例点、业务流程 / 交互过程一致；**每条 FR 的 AC 须覆盖主流程及适用的非法 / 空 / 重复输入、未授权 / 越权、状态冲突 / 并发、依赖失败 / 异常回退维度，不适用写明原因、不得留白**。
- **决策边界与关键决策对话确认**：按 `references/decision-boundary.md` 区分 R / D / H；仅 H 类关键决策（范围、业务规则中需业务裁决的歧义 / 冲突 / 取舍、优先级、验收标准、关键假设、需求冲突、业务阻塞项、下游条件等）在会话中逐项提问（2~4 个选项或思路 + 建议），记录第 12.1 节；R / D 类由 AI 按规则或自主决定，不询问人、不逐项留痕（影响较大的 D 类在 12.2「AI 自主决策摘要」简要列出）。原始需求 / 上游文档 / 源码已唯一明确写出的业务规则属 R 类：标「源已明确」并引用依据，不逐条问人；只有歧义 / 冲突 / 取舍才走 H。全部 02 阻塞项与待确认业务必须闭环，不得残留未闭环项、`Open` 或业务 `[待确认]`；下游待决项经人确认为带条件项并写明 owner 与截止时间；AI 不得代答、自行假设或默认选择。
- **AI 内部自检（不留痕）**：按 `references/checklist.md` 10 项逐项内部自检，并对照 `references/checklists/08-review-general.md`（08 通用 10 项 + 03 技术方案设计视角）同一判定标准自检，发现问题直接修复；不把自检结果写入正文第 12 节、不要求人逐项确认；自检不留痕不等于免检；唯一正式审核留痕是 08 审核链路《审核记录》（如项目要求）。
- **链路内评审 / S0 消费者验收（流水线模式）**：产出 / 自检后按 02 清单 + 08 通用 10 项 + 03 技术方案设计视角 + `common-defects.md` 02 反模式完成链路内评审并修复阻断项，结论写入 12.2「链路内评审结论」；阶段返回 `inChainReview` / `evidenceIndex` / `independentReview`；下游 03 S0 消费者验收不通过按 `BLOCKED` 退回本阶段修复；08 需求分析审核默认不设（仅项目 / 人指定 / 完整链配置启用）。
- **S6 会话总结与最终确认**：产出物成文、H 类决策闭环且内部自检通过后，在当前会话总结需求（含 AI 自主决策摘要）、列出全部产出物路径并请人确认，随后弹出确认「本次需求分析是否完成？」（`确认完成 / 确认完成（带条件）/ 未完成`）；确认完成 → 写入 12.2（会话总结摘要、AI 自主决策摘要、产出物路径、完成确认、最终确认结论、确认人 / 日期），状态置 `已通过` 或 `已通过（带条件）`，同步索引，**需求分析闭环**；未完成 → 请人输入未完成内容，记录 12.2「未完成内容与返工记录」，返回修改后重新执行 S6，直至确认完成；AI 不得自判完成、代选或跳过确认。
- **版式与索引**：遵循 `references/document-style.md`；表格一行一项、禁止 `<br>` 堆叠；生成正文时删除模板说明块；索引与文档头、12.2 一致；产出物废弃须标记「已废弃」并指向替代。

## 流水线模式（由 `/snail-pipeline` 总控派发时）

- 以独立阶段 Agent 运行，读取红线、本链路 Rule / 清单 / 模板、`00-pipeline/交接卡.md`、原始需求锚点与声明输入；只写 02 目录、需求索引与全局索引需求行，不写 03 / 04 / 05 / 06 / 07 / 08 目录、代码或技术方案 / 接口设计；不直接写交接卡。
- 需要人决策时**一次性收齐本阶段已知 H 类问题**，返回结构化 `WAITING_HUMAN`（`questions[]` 批量：问题 + 背景 / 影响 + 2~4 选项或思路 + 建议），由总控向人提问并一次回传答复；答复回填第 12.1 节，AI 不得代答、默认选择或把跳过当许可。
- AI 完成 checklist 10 项内部自检（不留痕）；阶段最终确认由总控统一阶段验收提问获取，转来答复由本 Agent 如实写入第 12.2 节并更新状态 / 索引，或由总控按流水线协议第 9 节窄授权直接回填确认字段与状态 / 索引（原样记录人答复、不改正文）；未获人最终确认前不得置 `已通过`。
- 完成后返回 `STAGE_DONE`（摘要、产出路径 / 版本 / commit、changedPaths、`parallel`、自检完成说明、条件）；评审不通过或人驳回时按审核记录 / 总控转来理由逐项返工、更新版本与变更记录；原始需求原文冻结。
- **父 / 子需求合并编排**：父需求与全部子需求文档由同一个阶段 Agent 一次产出（子需求文件带 `-01/-02` 同放父需求编号目录，范围不重叠、引用不复制）；同一轮评审由同一个独立评审 Agent 覆盖父与全部子需求并逐需求 ID 建立审核记录，不按子需求重复启动阶段 / 评审 Agent。

- 用户要求熟悉整个项目时改用 `project-onboarding`；要求梳理具体模块 / 业务功能时改用 `module-onboarding`。
