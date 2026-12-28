---
version: 1.0
order: 5
name: prototype-design
chain: 04-prototype-design
summary: "需求原型设计（04）：以 02 需求分析 + 03 技术方案或简单需求描述为输入，按复杂度与选型规则产出单个 HTML（单页、零构建可直接打开）或 Vue 工程（优先沿用项目 Vue 栈，无则 Vue 3 + Vite）；全部使用静态 mock 数据模拟后端（不发起真实网络请求、不接真实后端）；仅 H 类关键决策在会话中以对话方式提供问题 + 2~4 选项 / 思路 + 建议并允许用户输入；R / D 类由 AI 按规则或自主决定；完成 checklist 10 项内部自检（不留痕）、S6 最终确认并登记需求索引 04 行"
description: "按 snail-vibecoding 需求原型设计链路为指定需求设计 HTML 或 Vue 原型：以 02 需求分析 + 03 技术方案（或简单需求描述）为输入，基于 03 技术方案与项目源码 / 配置核实技术栈与 03 未写清细节（技术栈不脱离 03 与项目既有技术栈，不擅自引入未约定依赖）；按复杂度与选型规则用 HTML（单页、零构建可直接打开）或 Vue 工程（沿用项目 Vue 栈；仅 03 与项目均无约定并经人确认时才用 Vue 3 + Vite）实现页面 / 交互 / 状态原型，全部使用静态 mock 数据模拟后端（不发起真实网络请求、不接真实后端）；仅 H 类关键决策（原型范围、核心页面 / 主流程 / 关键交互方向、偏离 02 / 03、超出简单需求范围等）必须在会话中以对话方式提供问题、2~4 个选项 / 思路 + 建议并允许用户自己输入；R / D 类由 AI 按规则或自主决定、不询问人；产出 `04-prototype-design/<需求ID>-<需求名称>/`（一个 HTML 文件或一个 Vue 工程 + 原型目录 README），完成 checklist 10 项内部自检（不留痕）、S6 会话总结与最终确认并登记需求索引 04 行。当用户要求做需求原型、页面原型、Demo（HTML / Vue）或编码前确认页面交互方向时使用。"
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
  - from: chains/04-prototype-design/README.md
    to: chain-readme.md
  - from: chains/04-prototype-design/checklist.md
    to: checklist.md
  - from: chains/04-prototype-design/templates/原型说明.md
    to: templates/原型说明.md
  - from: chains/04-prototype-design/templates/HTML原型.html
    to: templates/HTML原型.html
  - from: chains/08-review/checklist.md
    to: checklists/08-review-general.md
  - from: rules/common-defects.md
    to: common-defects.md
  - from: templates/00-索引.md
    to: templates/00-索引.md
  - from: templates/需求目录README.md
    to: templates/需求目录README.md
---

# 需求原型设计（04 需求原型设计链路 · snail-vibecoding）

## 执行前必读（按顺序）

> 产出物内容与版式遵循 `references/document-style.md`：只写本链路最终交付内容，不写过程 / 候选方案对比 / 备选方案 / 未选方案；代码用围栏代码块、引用用引用块、复杂非对比内容少用表格。

1. `references/red-lines.md` —— 五条红线，强制生效，不得跳过。
2. `references/chain-readme.md` —— 本链路目标、标准 / 轻量模式与准入、HTML / Vue 选型、静态 mock 规范、H 类关键决策、S0~S6 与门禁（完整规则唯一说明，须完整读取）。
3. `references/checklist.md` —— 10 项门禁清单（AI 内部自检，不留痕）；**自检同源**：同时对照 `references/checklists/08-review-general.md`（08 通用 10 项 + 下一个链路视角，本链路看 05 代码开发视角）。
4. `references/templates/原型说明.md`、`references/templates/HTML原型.html` —— 原型目录 README 模板与 HTML 起步骨架。
5. `references/decision-boundary.md` 与 `references/parallel-agents.md` —— 决策边界与并行约定（独立只读子任务可并行，主 Agent 合并复核；关键决策与最终确认保持串行）。
> 宿主子 Agent 工具与能力检测见 `references/host-profile.md`（若存在）：动手前先列内部执行要点（执行步骤 / 并行拆分与文件所有权 / 验证顺序 / 风险，不落文档、不留痕、简单单步任务可简化）；宿主支持时显式调用可用子 Agent 并行执行独立子任务，不支持 / 嵌套受限时按拆分顺序执行并如实说明。
> 运行摘要：S6 / 最终回复按 `references/run-summary.md` 输出轻量运行摘要（不写入产出物、不记录完整过程日志、不作为门禁证据；流水线写入交接卡 §4）。
6. `references/common-defects.md` —— 高频缺陷反模式（写前与自检前对照第 4 节排查；不替代链路规则与清单）。

> 本技能只列执行要点与硬边界；完整细则以 `chain-readme.md`、`checklist.md`、模板为准。

## 产出位置（目标项目内）

- 产出物：`docs/snail-vibecoding/<需求编号>/04-prototype-design/<需求ID>-<需求名称>/`（一个 HTML 文件或一个 Vue 工程 + 静态 mock 数据 + 原型目录 `README.md`；父 / 子需求共用父需求编号目录，子需求不新建文件夹，目录名 / ID 带 `-01/-02`）。
  - HTML 形态：`index.html`（HTML 原型，默认单文件自包含，零构建零安装、可直接打开；可附 `mock-data.js` / `assets/`）。
  - Vue 形态：完整 Vue 工程（`package.json`、入口、`src/`、`mock/` 等，可安装 / 启动 / 构建）。
  - 原型目录 `README.md` 按模板记录元信息、输入版本、选型理由、运行方式、页面 / 交互 / mock 映射、已知限制、12.1 关键决策确认、12.2 最终确认与变更记录；**不得写入** `.snail-vibecoding/`，不修改 02 / 03 文档与 05 代码；需求索引 `docs/snail-vibecoding/<需求编号>/README.md` 同步 04 行，全局索引只登记需求编号与需求描述。

## 需求编号直达定位（命令 + 需求编号）

- `/snail-prototype REQ-20261215-01` 等命令 + 需求编号直接驱动：输入按固定路径 `docs/snail-vibecoding/<需求目录编号>/02-requirement-analysis/<需求ID>-*.md`、`03-technical-design/<需求ID>-*.md` 读取，输出定位 `docs/snail-vibecoding/<需求目录编号>/04-prototype-design/<需求ID>-<需求名称>/`；**不递归遍历 `docs/`、不全文搜索编号、不先读索引找路径**；子需求取父需求编号目录、前缀保留子需求 ID；命中 0 个停止并输出期望路径，命中多个列出候选请人选择。

## 执行要点（硬边界）

- **输入与准入（标准模式 / 轻量模式）**：标准模式逐份校验 02 需求分析（状态 `已通过 / 已通过（带条件）`、12.2 最终确认通过、12.1 闭环）与 03 技术方案（下游准入、02 技术确认回填、第 8.2 节可消费、`阻塞 04` 已明确、08 审核如要求）；轻量模式（简单需求）由人在会话中确认需求理解、范围、验收标准、形态与不接真实后端；输入冲突 / 缺失不得自行取舍，请人确认或退回 02 / 03。
- **基于 03 技术方案与项目源码**：03 未写清楚或未覆盖的页面 / 交互 / 样式 / 组件 / 数据 / 技术栈细节，必须读取项目源码 / 配置（`package.json`、锁文件、构建 / lint / tsconfig、路由 / 状态、既有页面与组件、UI 库、样式、数据模型 / 接口）核实，不得凭经验编造；**技术栈（框架 / Vue 版本 / 构建工具 / 路由 / 状态 / UI 库 / 样式 / TypeScript / 依赖）不得脱离 03 技术方案与项目既有技术栈**，不得擅自引入未约定依赖；冲突时请人裁决或退回 03。
- **形态选型**：简单需求、单页面 HTML 可满足用 HTML；多页面 / 多路由 / 复杂交互 / 组件复用 / 需工程化运行时用 Vue 工程；规则可唯一判定时直接执行，需偏离或无法判定按 H 类关键决策确认；文档只写最终选定形态与理由；非前端项目原型独立目录，不改项目工程。
- **静态 mock 数据**：全部使用静态 mock 数据模拟后端，**不得发起真实网络请求**、**不接真实后端** / 数据库 / 真实鉴权；mock 与页面分离、字段对齐 02 / 03 或人确认范围并结合源码核实，不虚构业务规则；覆盖正常并按需空 / 边界 / 异常；使用脱敏假数据，不写入真实账号密码 / Token / 密钥 / 生产数据；mock 边界写入原型 README。
- **页面 / 交互覆盖与运行验证**：映射 02 FR / 验收标准 / 用例点 / 流程 / 交互 / 状态与 03 第 8.2 节；HTML 可直接打开、资源本地可用、关键交互可用；Vue 必须真实执行安装 / 启动 / 构建并记录命令与结果；未验证项说明原因 / 影响并经人确认；不伪造验证结果。
- **决策边界与关键决策对话确认**：按 `references/decision-boundary.md` 区分 R / D / H；仅 H 类关键决策（原型范围、核心页面 / 主流程 / 关键交互方向、偏离 02 / 03、超出简单需求范围、技术栈冲突、关键 mock 口径、最终确认等）在会话中逐项提问（问题 + 背景 / 影响 + 2~4 个选项或思路 + 建议，**允许用户自己输入**），答复回填第 12.1 节；AI 不得代答、自行假设、默认选择或留 `待确认` 继续；R / D 类自主决定。
- **AI 内部自检（不留痕）与最终确认**：按 `checklist.md` 10 项内部自检，并对照 `checklists/08-review-general.md`（08 通用 10 项 + 05 代码开发视角）同一判定标准自检并修复，不写自检记录、不要求人逐项确认；S6 在当前会话总结原型（含 AI 自主决策摘要）、列出全部产出物路径请人确认，弹出确认「**本次需求原型设计是否完成？**」（`确认完成 / 确认完成（带条件）/ 未完成`）；确认完成 → 写入 12.2、置 `已通过 / 已通过（带条件）`、同步需求索引并闭环；未完成 → 请人输入未完成内容并记录返工后重走 S6；AI 不得自判完成或代选。
- **版式与衔接**：遵循 `references/document-style.md`；仅 H 类决策写入 12.1（不记录选项清单）；不越界修改 02 / 03 / 05；08 原型审核衔接按链路 README（通过后更新审核记录并登记需求索引第 3 节审核记录，不覆盖 04 链路内确认）。

## 流水线模式（/snail-pipeline 总控编排）

> 仅供流水线总控派发时使用；独立使用时上文规则不变。详见 `references/chain-readme.md`「流水线模式」与 `core/pipelines/full-rd.md` 第 6 / 7 / 9 节。

- 由总控以全新上下文派发；阶段 Agent 不直接在当前会话向人提问：H 类关键决策与阻塞争议通过 `WAITING_HUMAN`（`questions[]` 批量）返回总控统一提问，答复原样回传；人未明确答复前暂停，不得代答或先写后问。
- 阶段最终确认「本次需求原型设计是否完成？」由总控统一阶段验收提问获取；总控可按流水线窄授权将人已给出的答复原样回填原型 `README.md` 第 12.1 / 12.2 节、状态、门禁结论、需求索引 04 行与交接卡；未获人最终确认前不得置 `已通过`。
- **默认门禁**：产出 / 自检后按 04 清单 + 08 通用 10 项 + 05 代码开发视角 + 反模式完成**链路内评审**并修复阻断项，结论写入原型 `README.md` 12.2「链路内评审结论」；阶段返回 `inChainReview` / `evidenceIndex` / `independentReview`；下游 05 S0 执行**消费者验收**；**08 需求原型审核默认不设**（仅项目 / 人指定 / 完整链配置时由独立评审 Agent 执行）。
- AI 完成 S5 内部自检与链路内评审后返回 `STAGE_DONE` 结构化摘要（产出物路径、changedPaths、关键决策、已知问题 / 条件等）供交接卡记录；其余 04 规则、自检与门禁不变。

- 用户要求熟悉项目、分析需求、设计技术方案、开发代码、测试或审核产出物时，改用对应技能。
