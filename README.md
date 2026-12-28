# SnailFlow · 蜗牛智研（snail-platform-vibecoding）

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)](#环境要求)
[![Skills](https://img.shields.io/badge/skills-10-blue)](#核心特性)
[![Tools](https://img.shields.io/badge/tools-ZCode%20%7C%20Deepseek%20Harness%20%7C%20Qoder%20CN%20%7C%20Codex-blueviolet)](#支持的桌面端工具)

面向 AI 编程的**人机协同研发平台**：一套工具无关的规则、流程、技能与模板资产，可直接集成进任意项目，也可转换为 **ZCode / Deepseek Harness / Qoder CN / Codex** 桌面端插件使用。

平台内置**完整研发串行流水线**：人只需输入需求并做关键决策与阶段验收，AI 自动编排各阶段 Agent，默认以「链路内评审 → 下游 S0 消费者验收」完成门禁，仅高风险 / 复杂 / Demo / 项目或人指定时条件启用 08 独立评审，将需求分析 → 技术方案 → 代码开发 → 测试 → 交付串成端到端研发闭环；支持轻量链、`change` 增量变更、小改动优先路由、质量左移、高风险 AI 初判 + 人确认与模型分层 / 最小必读集。

> 核心原则：**人驱动 AI、关键决策人拍板 + 最终确认、AI 按规则执行与内部自检** —— 人负责目标设定、上下文供给、H 类关键决策与最终把关；AI 负责信息整理、方案生成、代码产出、测试验证与交付执行；R 类规则执行、D 类非关键事项由 AI 自主决定，自检不留痕，唯一正式审核留痕是 08 审核链路《审核记录》。
>
> 平台**不是**运行时系统：不记录流转状态、不替代 CI / 发布工具，而是提供一套让 AI “按流程、有依据、不跑偏”的规则与技能资产。

## 目录

- [核心特性](#核心特性)
- [工作流总览](#工作流总览)
- [快速开始](#快速开始)
- [支持的桌面端工具](#支持的桌面端工具)
- [使用方法](#使用方法)
- [仓库结构](#仓库结构)
- [开发与测试](#开发与测试)
- [文档导航](#文档导航)
- [贡献指南](#贡献指南)
- [许可证](#许可证)
- [当前状态与限制](#当前状态与限制)

## 核心特性

- **五条红线**：防幻觉、防幻读、防丢失上下文、防跳门禁、防代码腐化，贯穿所有链路与技能（[权威定义](core/rules/red-lines.md)）。
- **决策边界与审核留痕**：R 类规则执行、D 类 AI 自主决策、H 类关键决策人拍板；各链路清单仅作 AI 内部自检依据、**自检不留痕**，唯一正式审核留痕是 08 审核链路《审核记录》（[决策边界规则](core/rules/decision-boundary.md)）。
- **产出物内容与版式**：产出物只写本链路最终交付内容，不写过程 / 候选方案对比 / 备选方案 / 未采用方案；代码 / 命令 / 配置用带语言标注的围栏代码块，引用用引用块，复杂非对比内容少用表格（[文档内容与版式规范](core/rules/document-style.md)）。
- **8 条独立研发链路**：项目熟悉、需求分析、技术方案设计、需求原型设计、代码开发、测试、交付、独立审核；既可按需单独使用，也可按需串联。
- **完整研发串行流水线**：`pipeline` 技能 / `/snail-pipeline` 自动编排 02 需求分析 → 03 技术方案设计 → 05 代码开发 → 06 测试 → 07 交付（轻量链 05 → 06 → 07；每阶段默认链路内评审 + 下游 S0 消费者验收；03 / 05 命中高风险 / 复杂 / Demo / 项目或人指定时条件增加 08 技术方案审核 / 08 代码开发审核；完整链可按配置启用 08 需求分析审核 / 08 技术方案审核 / 08 代码开发审核 / 08 测试审核 / 08 交付审核）；启用 08 时每轮评审使用全新独立评审 Agent，不通过回到原阶段 Agent 返工，未启用 08 时不伪造审核记录；支持 `change` 增量变更与小改动优先路由、高风险 AI 初判 + 人确认、模型分层与最小必读集、收尾运行摘要（首轮通过率 / 返工原因 / 缺陷逃逸 / 可选阶段耗时），人只做决策、阶段验收与交付确认。
- **门禁与可追溯产出物**：清单式门禁、按轮审核记录、H 类关键决策确认、需求目录 / 全局两级索引、07 交付包；关键结论必须回到源码 / 文档 / 官方文档 / 人确认。
- **10 个可安装技能 + 命令**：`project-onboarding`、`module-onboarding`、`requirement-analysis`、`technical-design`、`prototype-design`、`development`、`testing`、`delivery`、`gate-review`、`pipeline`，以及对应 `/snail-*` 命令（ZCode / Qoder CN）。
- **四工具桌面端适配**：同一份 `core/` 唯一事实源自动生成 ZCode、Deepseek Harness、Qoder CN、Codex 插件产物；按宿主能力适配 L1 完整自动 / L2 半自动 / L3 人工任务卡并如实降级。
- **工具无关 + 零依赖构建**：核心内容为 Markdown + YAML frontmatter；构建脚本仅使用 Node.js 内置模块，自动校验结构、红线、引用与产物一致性。

## 工作流总览

### 八条独立链路

| 链路 | 作用 | 主要产出 |
| --- | --- | --- |
| 01 项目熟悉 | 快速了解项目或指定模块 / 业务功能 | `项目概览.md` / 模块功能熟悉文档（Mermaid 图 + 规则拆表） |
| 02 需求分析 | 核对现状、拆解功能 / 非功能需求与业务规则，确认阻塞项 | 需求基线、业务流程 / 交互 / 状态图、功能用例点 |
| 03 技术方案设计 | 内部核实官方文档 / 开源项目 / 源码并完成选型评估，文档只写最终方案与依据 | 技术方案、依据清单、质量属性设计、实施任务 |
| 04 需求原型设计 | 以 HTML 或 Vue + 静态 mock 数据做页面 / 交互 / 状态原型 | 原型目录（入口 + 静态 mock + 原型 README） |
| 05 代码开发 | 按技术方案或简单需求实现代码，完成自测与影响确认 | 功能代码 + 必要测试代码（**代码即产出物，不产出文档**） |
| 06 测试 | 展开需求实现核对、业务流转与代码缺陷、并发 / 压力用例 | 测试用例与测试结果文档（支持父 / 子文档） |
| 07 交付 | 提交前门禁、交付方案、提交 / MR、按需打包 / 部署 / 回滚 | 交付方案与执行记录 + 交付包复制件 |
| 08 独立审核 | 独立新会话站在下一个链路视角审核上游产出物 | 按轮审核记录（只写不通过项，不修改历史轮次） |

### 完整串行流水线

```text
02 需求分析 → 03 技术方案设计 → 05 代码开发 → 06 测试 → 07 交付
（每阶段：链路内评审 → 下游 S0 消费者验收 → 人工确认 / 证据判定）
```

- 默认不包含 04 需求原型（可按配置插入 03 与 05 之间）；03 / 05 命中高风险 / 复杂 / Demo / 项目或人指定时条件增加 08 技术方案审核 / 08 代码开发审核；完整链可按配置启用 08 需求分析审核 / 08 技术方案审核 / 08 代码开发审核 / 08 测试审核 / 08 交付审核。
- 每阶段独立阶段 Agent，默认由阶段 Agent 完成链路内评审并修复阻断项；启用 08 时每轮评审使用全新独立评审 Agent，评审不通过回原阶段 Agent 返工并新建下一轮审核记录；下游 S0 消费者验收不通过返回 BLOCKED 并退回上游修复后重新验收。
- 总控 Agent 维护 `docs/snail-vibecoding/<需求编号>/00-pipeline/交接卡.md`（最小交接物，不是状态库）；05 结构化交接摘要由总控写入交接卡 05 段；阶段返回 `inChainReview` / `evidenceIndex` / `independentReview`，未启用 08 时不生成审核记录。
- 详细协议、人工门禁与四工具映射见 [完整研发串行链路设计](docs/05-完整研发串行链路设计.md) 与 [`core/pipelines/full-rd.md`](core/pipelines/full-rd.md)。

### 产出物目录

```text
docs/snail-vibecoding/
├── README.md                         # 需求目录索引（需求编号、需求描述）
├── 01-onboarding/                    # 01 项目熟悉（项目级）
└── <需求编号>/                        # 需求目录编号：单需求为其编号，父子需求集为父需求编号
    ├── README.md                     # 需求级索引（父 / 子需求共用一份，含子需求清单）
    ├── 00-pipeline/交接卡.md          # 流水线模式交接卡（可选）
    ├── 02-requirement-analysis/      # 父需求与子需求文档同目录（子需求文件名带 -01/-02）
    ├── 03-technical-design/
    ├── 04-prototype-design/
    ├── 06-testing/
    ├── 07-delivery/
    └── 08-review/                    # <需求ID>-<审核类型>-第N轮.md（子需求 ID 带 -01/-02）
```

**父 / 子需求共用父需求编号目录**：拆分为父 / 子需求后，子需求不新建需求编号文件夹、不新建独立需求 README，所有链路产出物与父需求同放在父需求编号目录的对应链路文件夹中，仅在需求 ID / 文档文件名上以 `-01`、`-02` 等顺序后缀标识（如 `REQ-20261215-01-01-<子名称>.md`）；**全局索引只做需求目录索引**：简述目录结构并只记录每个需求的需求编号与需求描述（按需求目录一行登记，单需求 / 父需求，子需求不单列），不写具体文件夹 / 文件名称，不记录各环节产出物明细 / 状态 / 审核信息；各环节产出物明细与父 / 子行在需求编号目录的 `README.md` 中维护。审核按轮分文件（复审新建第 N+1 轮、不修改历史轮次，父 / 子同目录、轮次独立）；05 代码只变更目标项目源码，不产出文档、不更新索引；07 交付包将最终确认通过版本（如项目要求 08 审核须审核通过）的文档类产出物复制到 `07-delivery/` 并重命名 `<需求ID>-<链路名>`（子需求 ID 带 `-01/-02`；05 代码不复制）。

## 快速开始

### 环境要求

- **Node.js >= 18**（仅构建 / 测试时需要，零第三方依赖）
- 目标项目 AI 工具支持读取 `AGENTS.md`，或使用已适配的桌面端插件

```bash
git clone https://github.com/WilliamWangmy/snail-platform-vibecoding.git
cd snail-platform-vibecoding
npm install   # 无需安装依赖，可省略
```

### 方式一：项目直连集成

1. 构建集成包：

   ```bash
   npm run build:integration
   ```

   产物：`dist/integration/.snail-vibecoding/`（`rules/ chains/ pipelines/ skills/ templates/` + 入口 `README.md`）。

2. 将 `.snail-vibecoding/` 整个目录拷贝到目标项目**根目录**。

3. 在目标项目的 `AGENTS.md`（或对应工具的规则入口）中追加：

   ```markdown
   ## 人机协同研发平台（.snail-vibecoding）

   执行任何开发任务前，先阅读 `.snail-vibecoding/README.md`，并遵守：
   1. `rules/red-lines.md` 的五条红线（强制）、`rules/decision-boundary.md` 的 R / D / H 决策边界及审核留痕规则、`rules/document-style.md` 的产出物内容与版式规范；
   2. `chains/` 中当前环节的输入、产出物与门禁要求（各环节独立使用，无需按序执行）；
   3. `pipelines/` 的完整研发串行流水线协议（人只输入需求、AI 自动编排、人只做审核与决策时遵循）；
   4. `templates/` 与各环节 `templates/` 的产出物模板。
   ```

4. 验证：向 AI 提一个任务，确认其先确认当前链路 → 回源码 / 文档核实 → 按门禁清单自检。升级时重新构建并覆盖 `.snail-vibecoding/`；该目录为生成物，**不要手工修改**。

### 方式二：桌面端插件安装

`npm run build:plugin` 将 `core/` 转换为各工具插件包到 `dist/plugins/<tool>/`；`npm run build:github` 生成并同步入库的 GitHub 安装分发产物（`plugins/`、根 `marketplace.json`、`.agents/plugins/marketplace.json`、`deepseek-harness/index.json`）。

| 工具 | 安装方式 | 产物 |
| --- | --- | --- |
| **ZCode** | 本地目录 marketplace / GitHub 仓库 marketplace / 手动拷贝技能与命令 | `plugins/zcode/snail-vibecoding/`（10 技能 + 10 命令） |
| **Deepseek Harness** | 本地目录插件（Plugins → Add plugin）/ GitHub 插件索引 / 手动拷贝技能 | `plugins/deepseek-harness/snail-vibecoding/` |
| **Qoder CN** | 桌面端导入 ZIP（扩展 → 插件 → 添加插件 → 导入插件）/ 手动拷贝 | `plugins/qoder/snail-vibecoding-<版本>.zip` |
| **Codex** | 项目级 / 个人级本地 marketplace / GitHub marketplace 导入 / 手动拷贝技能 | `plugins/codex/`（插件目录 + marketplace 模板） |

完整安装步骤、验证、更新与卸载见：

- [桌面端平台插件安装指南](docs/02-平台插件安装指南.md)
- [GitHub 安装指南](docs/03-GitHub安装指南.md)

> Qoder CN 使用流水线前需一次性在 **设置 → 智能体** 按插件 `skills/pipeline/references/qoder-agents/` 中的 7 个模板创建角色智能体并开启「允许指派」，详见 [Qoder CN 适配说明](adapters/qoder/README.md)。

## 支持的桌面端工具

| 工具 | 流水线能力等级 | 说明 |
| --- | --- | --- |
| **ZCode** | L1 完整自动 | 使用 `Agent` / `SendMessage` / `AskUserQuestion` 编排独立阶段 / 评审 Agent，返工可回原阶段 Agent；需关闭“Agent 问题 5 分钟自动继续” |
| **Deepseek Harness** | L1 完整自动（需桌面端冒烟验证） | 使用 `subagent` / `send_message` / `ask_user_question` / `wait_agent` |
| **Codex** | L1 完整自动（需目标桌面版本实测） | 显式要求 `spawn_agent` / `send_input` / `resume_agent` / `request_user_input`；不可用时降级 L3 |
| **Qoder CN** | L2 半自动 + L3 人工兜底 | 自定义智能体 / Agent Team 对话委派；不承诺原会话恢复、每轮独立评审或严格串行 |

各工具详细能力映射、标准调用序列与降级方式见插件内 `pipeline` 技能的 `references/host-profile.md`（完整版）；独立链路技能（01~08）随插件附带精简版 `references/host-profile.md`，用于执行前检测宿主子 Agent 工具、显式调用可用子 Agent 并在不支持 / 嵌套受限时如实降级，详见 [完整研发串行链路设计](docs/05-完整研发串行链路设计.md)。

## 使用方法

### 触发完整流水线

在已安装插件的 AI 工具中：

- **ZCode**：`/snail-pipeline <需求描述或需求编号>`
- **Qoder CN**：`/snail-pipeline <需求描述或需求编号>`（按 `host-profile.md` 先在设置中创建角色智能体）
- **Deepseek Harness**：`/pipeline <需求描述或需求编号>`
- **Codex**：`$pipeline <需求描述或需求编号>`（或要求“按 pipeline 技能执行完整研发串行流水线”）

支持子指令：`resume <需求编号>`、`status <需求编号>`、`next <需求编号>`、`rework <需求编号>`。

### 按环节独立使用

| 场景 | ZCode / Qoder CN 命令 | Deepseek Harness / Codex 技能 |
| --- | --- | --- |
| 熟悉整个项目 | `/snail-onboarding 整个项目` | `project-onboarding` |
| 熟悉模块 / 业务功能 | `/snail-module auth` | `module-onboarding` |
| 分析需求 | `/snail-requirement REQ-20261214-01 订单导出` | `requirement-analysis` |
| 设计技术方案 | `/snail-design REQ-20261214-01 订单导出` | `technical-design` |
| 设计需求原型 | `/snail-prototype REQ-20261214-01 订单导出` | `prototype-design` |
| 实现代码 | `/snail-develop REQ-20261214-01`（自动定位 03 方案；也支持 03 路径或简单需求） | `development` |
| 设计 / 执行测试 | `/snail-test REQ-20261214-01` | `testing` |
| 交付 | `/snail-deliver REQ-20261214-01` | `delivery` |
| 独立审核 | `/snail-review <审核类型> <需求编号>`（如 `/snail-review 技术方案 REQ-20261214-01`；**新会话**） | `gate-review`（**新会话**） |

> **命令 + 需求编号直达定位**：03 技术方案、04 需求原型、05 代码开发、06 测试、07 交付、08 审核均支持命令 + 需求编号（及审核类型）直接驱动，按固定路径规则 `docs/snail-vibecoding/<需求目录编号>/<链路目录>/<需求ID>-*.md`（04 为 `<需求ID>-*/`、08 审核记录 `<需求ID>-<审核类型>-第N轮.md`）直接定位文档，**不递归遍历 `docs/`、不全文搜索需求编号、不先读索引找路径**；子需求目录取父需求编号目录、ID / 文件名保留 `-01/-02`，`<需求名称>` 自动继承命中的上游文档文件名；命中 0 个停止并输出期望路径，命中多个列出候选请人选择。
>
> 08 审核必须在独立新会话执行；各链路也可以在流水线模式下自动派发独立阶段 / 评审 Agent。

## 仓库结构

```text
.
├── core/                        # 工具无关的唯一事实源
│   ├── rules/                   # 五条红线、决策边界、文档内容与版式规范、并行子 Agent 约定
│   ├── chains/                  # 01~08 八条链路定义、清单与模板
│   ├── pipelines/               # 完整研发串行流水线协议、清单与任务卡模板
│   ├── skills/                  # 10 个技能定义 + 10 个命令模板
│   └── templates/               # 跨链路通用模板（全局索引、需求索引）
├── adapters/                    # 工具适配层：zcode / deepseek-harness / qoder / codex + _shared
├── scripts/                     # 零依赖 Node.js 构建脚本
├── tests/                       # node:test 自动化验收测试
├── docs/                        # 平台设计、安装、验收与流水线文档
├── plugins/                     # GitHub 安装分发产物（生成并入库，禁止手改）
├── marketplace.json             # ZCode marketplace（生成）
├── .agents/plugins/             # Codex 仓库级 marketplace（生成）
├── deepseek-harness/index.json  # Deepseek Harness 插件索引（生成）
├── AGENTS.md                    # 本仓库 AI 常驻工作规则
└── package.json
```

## 开发与测试

### 常用命令

```bash
npm run build              # 构建集成包 + 各工具插件（输出 dist/）
npm run build:integration  # 仅构建项目集成包
npm run build:plugin       # 仅构建各工具插件
npm run build:github       # 构建并同步 GitHub 分发产物（plugins/、marketplace、DSH 索引）
npm test                   # 运行自动化验收测试
```

### 自动化测试

`npm test` 基于 Node.js 内置 `node:test`，覆盖：

- 集成包结构、红线完整性、目标项目接线与构建可复现性；
- `core/skills/` 的 10 个技能 / 10 个命令、引用映射与各适配器渲染一致性；
- 01~08 链路、模板与门禁清单，以及流水线协议 / 清单 / 任务卡模板 / `pipeline` 技能；
- ZCode、Deepseek Harness、Qoder CN、Codex 四个适配器产物与 `host-profile.md`（全部技能：独立链路精简版 + `pipeline` 完整版）；
- GitHub 分发产物（`marketplace.json`、`plugins/`、`deepseek-harness/index.json`、Qoder CN ZIP）与当前构建一致。

自动化测试只证明“包内容与接线正确”；全部插件安装方式已于 2026-12-18 由用户验证通过，真实桌面端加载与行为需按 [集成与插件生效验收指南](docs/01-集成与插件生效验收.md) 人工验证。

### 修改与构建约定

- **唯一事实源是 `core/` 与 `adapters/`**：禁止手工修改 `dist/`、`plugins/`、根 `marketplace.json`、`.agents/plugins/marketplace.json` 与 `deepseek-harness/index.json`；修改后执行 `npm run build` / `npm run build:github` 并运行 `npm test`。
- 新增工具适配：在 `adapters/<tool>/` 添加 `README.md` 与导出 `build({ coreDir, outDir, log })` 的 `index.mjs`，复用 `adapters/_shared/content.mjs`，并在 `tests/plugin.test.mjs` 增加结构校验；具体规范见 [`adapters/README.md`](adapters/README.md)。
- 修改核心规则 / 模板 / 技能后，同步更新相关链路文档、适配器产物与测试；废弃内容须显式标记并说明替代项。

### 版本号迭代规则

项目 / 插件版本号（`package.json`、`marketplace.json` 与生成 manifest 保持同步）按 `主版本.次版本.修订号` 迭代：

| 位 | 含义 | 规则 | 示例 |
| --- | --- | --- | --- |
| 第一位 | 项目版本迭代 | 整个项目定版 / 大版本迭代时递增 | `1.12.1 → 2.12.1` |
| 第二位 | 链路迭代 | 新增链路 / 编排能力或链路级迭代时递增 | 新增测试链路：`0.11.x → 0.12.0` |
| 第三位 | 同一链路迭代 | 同一链路内重复修改 / 修复，只递增第三位 | 编码链路修改：`0.11.0 → 0.11.1` |

- 同一链路连续小改不递增第二位；只有新增 / 替换链路或编排能力时才递增第二位；项目整体定版才递增第一位。
- 链路文档自身的链路版本（如 05 链路 `v1.1`）与项目 / 插件版本独立记录，按各链路变更记录维护。
- 插件内容变更后按上述规则提升版本号，ZCode 才会将其识别为可更新版本。

## 文档导航

- 平台设计：[项目定位与总体设计](docs/00-项目定位与总体设计.md)
- 流水线：[完整研发串行链路设计](docs/05-完整研发串行链路设计.md)
- 链路衔接：[链路间衔接与门禁交接设计](docs/04-链路间衔接与门禁交接设计.md)
- 安装：[桌面端平台插件安装指南](docs/02-平台插件安装指南.md) · [GitHub 安装指南](docs/03-GitHub安装指南.md)
- 验收：[集成与插件生效验收指南](docs/01-集成与插件生效验收.md)
- 适配器：[adapters/README.md](adapters/README.md)
- 链路定义：[项目熟悉](core/chains/01-onboarding/README.md) · [需求分析](core/chains/02-requirement-analysis/README.md) · [技术方案](core/chains/03-technical-design/README.md) · [需求原型](core/chains/04-prototype-design/README.md) · [代码开发](core/chains/05-development/README.md) · [测试](core/chains/06-testing/README.md) · [交付](core/chains/07-delivery/README.md) · [审核](core/chains/08-review/README.md)
- 规则：[五条红线](core/rules/red-lines.md) · [决策边界与审核留痕](core/rules/decision-boundary.md) · [产出物内容与版式规范](core/rules/document-style.md) · [并行子 Agent 约定](core/rules/parallel-agents.md) · [链路运行摘要约定](core/rules/run-summary.md) · [AGENTS.md](AGENTS.md)
- 技能与模板：[core/skills/README.md](core/skills/README.md) · [core/templates/README.md](core/templates/README.md)

## 贡献指南

欢迎通过 Issue 反馈问题、提出需求，或通过 Pull Request 贡献改进：

1. 开始前先阅读 [`AGENTS.md`](AGENTS.md) 与 [`core/rules/red-lines.md`](core/rules/red-lines.md)，遵循五条红线与链路门禁约定；
2. 只修改 `core/`、`adapters/`、`scripts/`、`tests/` 与文档等源文件，不手工修改生成产物；
3. 修改后执行 `npm run build`、`npm run build:github`（如涉及插件内容 / 版本 / 分发产物）与 `npm test`，确保全部通过；
4. 提交 PR 时说明变更动机、影响范围、测试结果与文档更新；涉及链路 / 规则 / 模板变更时同步更新对应链路文档、技能、适配器与测试；
5. 不要在仓库中提交账号、Token、密钥或任何敏感信息。

## 许可证

本项目采用 [MIT License](LICENSE) 开源，Copyright (c) 2026 William.Wangmy。

## 当前状态与限制

- **当前版本**：`1.4.10`（2026-12-28 链路运行摘要与只读汇总：新增 `core/rules/run-summary.md` 统一全链路运行摘要字段与口径（需求 ID / 链路与档位、阶段与耗时、返工次数与原因分类、首轮评审通过率、人工交互（含 H 类问题数）、并行执行（子 Agent 调用与降级）、缺陷与逃逸、机械校验、结果反馈），流水线写入交接卡 §4、独立链路在最终回复输出，不写入产出物、不记录完整过程日志、不作为门禁证据、不建状态库；新增零依赖只读汇总脚本 `core/pipelines/tools/metrics.mjs`（项目集成 `.snail-vibecoding/pipelines/tools/metrics.mjs`、插件 `pipeline` 技能 `references/tools/metrics.mjs`），扫描需求目录已有产物与交接卡 §4 输出统计（支持 `--json`），不修改文件；同步 01~08 链路文档 / 清单 / 技能 / 流水线协议 / 交接卡模板 / 命令 / 平台文档与自动化测试并重新生成分发产物；此前 `1.4.9`（2026-12-28 全链路提速提质：全链路并行规则新增内部执行要点（执行步骤 / 并行拆分与文件所有权 / 验证顺序 / 风险，不落文档、不留痕、不作为门禁证据，简单单步任务可简化）与宿主子 Agent 能力检测 / 显式调用约定（支持时显式调用可用子 Agent 并行执行独立子任务，不支持 / 嵌套受限 / 调用失败时按拆分顺序执行并如实说明）；四工具为全部技能分发精简版 `references/host-profile.md`（独立链路子 Agent 工具映射、调用步骤与降级方式，`pipeline` 技能保留完整版），补齐各链路文档 / 清单 / 技能引用；同步平台文档 / 测试并重新生成分发产物）；此前 `1.4.8`（2026-12-25 第三批宿主与度量优化：四工具 host-profile 新增模型分层与最小必读集（强模型用于阶段产出 / 08 独立评审 / 高风险复核，快 / 低成本模型用于并行只读证据与机械线索整理；宿主不支持模型选择时如实记录不得声称已分层；阶段 / 评审任务卡按最小必读集只派发当前阶段必需规则与输入，contextIndex / evidenceIndex 仅作线索须回源核实）；交接卡 §4 与最终回复运行摘要显式记录档位与改动路由、链路内评审与 08 独立审核首轮通过率、返工次数与原因分类（新增契约缺口）、缺陷逃逸数与来源阶段、validate 结果及可选阶段耗时（未记录写未记录，不伪造）；S0 新增小改动优先路由（新需求满足简单需求条件优先建议轻量链、既有需求小范围变更优先建议 `change` 增量模式仅重跑受影响阶段、影响不明 / 高风险 / 公共契约默认标准链或完整链；路由建议附依据并经 H 类人确认，不得擅自降档或缩小范围）；同步协议 / 清单 / 模板 / 技能命令 / 四工具 host-profile / Qoder 智能体模板 / 平台文档与自动化测试并重新生成分发产物；此前 `1.4.7`（2026-12-25 第二批流程提速：标准链默认 02→03→05→06→07、轻量链默认 05→06→07，每阶段默认链路内评审 + 下游 S0 消费者验收，取消常规 08 独立评审阶段；03 / 05 命中高风险 / 复杂 / Demo / 项目或人指定时条件必选 08 技术方案审核 / 08 代码开发审核，02 / 04 / 06 / 07 默认不设，完整链可按配置逐阶段启用 08 需求分析审核 / 08 技术方案审核 / 08 代码开发审核 / 08 测试审核 / 08 交付审核；阶段返回新增 `inChainReview` / `evidenceIndex` / `independentReview`，交接卡与阶段 12.2 新增链路内评审结论与 08 触发 / 派发记录；下游 S0 逐项验收上游可消费性并支持 BLOCKED 退回；未启用 08 时不得伪造审核记录；同步协议 / 清单 / 模板 / 技能命令 / 四工具 host-profile / Qoder 智能体模板 / 02~08 链路文档与模板 / 决策边界 / 红线 / 平台文档与自动化测试并重新生成分发产物）；此前 v1.4.6 第一批质量左移与效率优化：02 模板新增 3.5 现状与字段核实清单 + 10.2 假设来源 / 核实状态；03 模板新增 6.3.1 接口字段级契约 + 8.5 05 编码就绪矩阵 + 9.1 依据统计；02 / 04 / 06 自检同源对照 08 通用 10 项与下一个链路视角；新增 `core/rules/common-defects.md` 高频缺陷反模式清单并纳入 02~08 checklist / 技能 / 阶段任务卡；`validate.mjs` 修复围栏与轻量确认单误报并新增父子共享规则复制、状态 / 版本 / 索引 / 12.2 同步、依据统计、按需求 ID 匹配的 AC 覆盖检查；同步文档 / 测试并重新生成分发产物；此前 v1.4.5 高风险变更 AI 初判 + 人确认硬约束：任意阶段 AI 按清单初判并标记高风险（记录命中项 / 依据 / 发现阶段，存疑一律按高风险处理并请人确认）；流水线 S0 由总控将高风险初判随档位确认一并请人确认，执行中首次发现须暂停并返回 `WAITING_HUMAN` 由总控请人确认风险等级 / 档位 / 强化范围，人未明确确认前不得推进；独立使用按 H 类请人确认；交接卡新增 §0.2 高风险变更确认记录；降级 / 取消标记须人确认；轻量链不得承接；阶段 / 评审返回新增 `highRisk`，评审核对高风险标记与人确认记录、缺失判阻断不通过；同步规则 / 协议 / 清单 / 模板 / 02~08 链路文档 / 技能命令 / 四工具 host-profile / 平台文档与自动化测试并重新生成分发产物；此前 v1.4.4 一致性收口与可审计强化：修复 v1.4.3 规则漂移并统一四工具 host-profile / Qoder 智能体 / 模板口径；交接卡 05 / 06 段与 06 文档 12.2 记录 AI 按证据判定完成依据清单；08 审核记录元信息新增审核覆盖摘要；validate.mjs 扩展 02→03§8.4 / 07§2.3 AC 覆盖、07 与 06 状态一致、文档状态与最新审核结论冲突、审核覆盖摘要与交接卡检查；新增验证器测试与语义一致性回归测试；重新生成各工具插件与 GitHub 分发产物；此前 v1.4.3 决策与人介入第三批：流水线模式下 05 / 06 完成由总控按证据自判，不再向人弹完成确认题；06 阶段最终确认即测试通过确认、07 不重复确认；02 / 03 / 05 的 H 类判据收窄——源已明确的业务规则、模块内部接口与数据结构、按影响清单判定的共享内部适配归 D 类；同步规则、链路文档、清单、模板、技能 / 命令与自动化测试，重新生成各工具插件与 GitHub 分发产物）；此前 v1.4.2 质量强化第二批：AC 维度覆盖强制（非法 / 空 / 重复输入、未授权 / 越权、状态冲突 / 并发、依赖失败 / 异常回退）、06 每条 AC 至少关联一个 TC 与负向用例、自动化真实断言、覆盖率 / 安全 / 依赖扫描要求、回归最小集与旧证据作废、07 拦截与上线缺陷回流 06 补齐回归用例、05 对已确认 04 原型逐项对齐并纳入 traceability、validate.mjs 机械化强制（每阶段 / 每轮 / 07 前必跑并处置 ERROR / WARN，新增 AC 唯一键格式与重复、06 对 AC 的提及、审核轮次连续校验）；此前 v1.4.1 链路一致性优化第一批：06 三种执行方式与自动化优先统一（本地自动化验证 R 类免授权、人工模式 A 取消默认、06 阶段最终确认即测试通过唯一确认、模式 A 人工回填即确认、07 不重复确认）、AC 全链唯一键 `FR-xx/AC-xx`、04 需求原型纳入流水线、06 缺陷回 05 修复新 commit 须先重走 08 审核、03 架构图 / ER 图按变化条件强制；此前 v1.4.0 流水线效率与产出质量优化 P2：① 代码质量闭环——05 返回 `traceability`（需求 / 验收标准 → 变更文件 / 符号 → 自动化测试 / 验证证据）、新增 / 修改逻辑自动化测试强制要求或无法自动化补偿确认、08 代码审核允许非破坏性本地验证命令复核并抽跑关键命令、02 验收标准可测试化与 03 验收标准验证映射、07 新增 2.3 需求验收对照表；② 人工成本与返工——06 自动化优先、轻量链需求确认单（交接卡 §0.1）、返工往返上限与影响范围规则；③ 轻量度量——流水线收尾运行摘要（交接卡 §4 + 最终回复，无状态库）；④ 高风险变更强化门禁（交接卡风险等级标记、02 / 03 / 05 / 06 / 08 强化核查、轻量链不得承接）；⑤ 上下文与规则加载——08 按审核类型聚焦阅读、交接卡关键上下文索引（contextIndex）、可选复用 01 项目熟悉文档线索；⑥ 增量变更模式 `change <需求编号> <变更描述>`（变更影响分析 → 受影响阶段清单人确认 → 仅重跑受影响阶段，交接卡 §5）；同步协议 / 清单 / 模板 / 技能 / 命令 / 链路文档 / 四工具 host-profile / Qoder 智能体模板与自动化测试）；01~08 八条链路、完整研发串行流水线（`pipeline` / `/snail-pipeline`）、10 个技能与 10 个命令模板均已定版可用。
- **适配状态**：ZCode、Deepseek Harness、Qoder CN、Codex 桌面端适配器已实现并通过结构与产物校验；全部插件安装方式已于 2026-12-18 由用户验证通过；真实桌面端加载与行为需按验收指南人工确认。
- **能力边界**：Qoder CN 桌面端仅提供 L2 半自动 / L3 人工任务卡；ZCode / Deepseek Harness / Codex 的 L1 自动编排以当前宿主实际暴露的工具为准，不可用时必须如实降级。
- **安全边界**：测试环境、账号权限与生产发布凭据须由人授权或提供，不得写入文档 / 交接卡 / 仓库 / 日志 / 截图；宿主权限审批无法绕过。
- 完整待决项、变更记录与设计依据见 [项目定位与总体设计](docs/00-项目定位与总体设计.md) 与各链路 / 流水线文档。
