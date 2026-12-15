# snail-platform-vibecoding

面向 AI 辅助编程的**人机协同研发平台**：一套工具无关的规则、流程与资产，可**直接集成进任意项目**，也可**转换为 ZCode / Deepseek Harness 等工具的插件**安装使用。

> 核心原则：**人驱动 AI、人 + AI 共同审核** —— 人负责目标设定、上下文供给、关键决策、最终把关；AI 负责信息整理、方案生成、代码产出、测试验证、交付上线。
>
> 项目熟悉链路例外：人此时是项目新手，不具备内容审核能力，由 **AI 依据实际代码自审**，人只确认熟悉范围。

## 这是什么

平台内容全部维护在 `core/`（工具无关的唯一事实源）：

| 内容 | 说明 |
| --- | --- |
| **规则** | 五条红线：防幻觉、防幻读、防丢上下文、防跳门禁、防代码腐化（[权威定义](core/rules/red-lines.md)） |
| **链路** | 项目熟悉、需求分析、技术方案设计、Demo 设计、代码开发、测试、交付、审核 —— **各环节独立使用**，审核作为门禁横切各环节 |
| **技能** | 按链路组织的 AI 技能与提示词资产 |
| **模板** | 各链路产出物的标准模板 |

平台**不是**运行时系统：不记录链路状态、不代替 CI / 发布工具，只提供一套让 AI "按流程、有依据、不跑偏"地工作的规则与资产。

> **当前状态**：01 项目熟悉链路与 02 需求分析链路已定版；构建链路可用，规则与八条链路的基本定义已就位；其余链路细化、技能库、产出物模板、Deepseek Harness 适配器**尚在建设中**（见文末[当前状态](#当前状态)）。

## 快速开始：方式一 · 项目直连集成

把平台内容拷贝进目标项目，目标项目中的 AI 在规则与链路约束下工作。

### 前置条件

- Node.js >= 18（仅构建时需要，零第三方依赖）
- 目标项目使用的 AI 工具支持读取 `AGENTS.md`（ZCode 等支持；否则把下方引导内容放入该工具对应的规则入口）

### 1. 构建集成包

```bash
git clone <本仓库> && cd snail-platform-vibecoding
npm run build:integration
```

产物：`dist/integration/.snail-vibecoding/`（`rules/ chains/ skills/ templates/` + 入口 `README.md`）。

### 2. 拷贝到目标项目

将 `.snail-vibecoding/` 整个目录拷贝到目标项目**根目录**。

### 3. 在目标项目接入规则入口

在目标项目的 `AGENTS.md`（或对应工具的规则入口）中追加：

```markdown
## 人机协同研发平台（.snail-vibecoding）

执行任何开发任务前，先阅读 `.snail-vibecoding/README.md`，并遵守：
1. `rules/red-lines.md` 的五条红线（强制）；
2. `chains/` 中当前环节的输入、产出物与门禁要求（各环节独立使用，无需按序执行）；
3. `templates/` 与各环节 `templates/` 的产出物模板。
```

### 4. 验证接入

向 AI 提一个任务，检查它是否做到：先确认当前所处链路 → 结论回到源码 / 文档核实（正文不列依据） → 产出后按门禁清单自检。若 AI 未加载规则，检查 `AGENTS.md` 中的引用路径是否正确。

### 升级

重新执行 `npm run build:integration`，用新产物覆盖目标项目的 `.snail-vibecoding/` 即可。该目录是生成物，**不要手工修改**；内容变更一律回到本仓库 `core/`。

## 方式二 · 插件安装（ZCode 已可用）

`npm run build:plugin` 将 `core/` 转换为各工具的插件产物，输出到 `dist/plugins/<tool>/`。

| 工具 | 状态 |
| --- | --- |
| ZCode | ✅ 已实现（结构校验通过）。产物：`dist/plugins/zcode/snail-vibecoding/`（3 个技能 + 3 个命令）；本地 marketplace：[marketplace.json](marketplace.json) |
| Deepseek Harness | ⬜ 待实现（需先确认插件规范） |

### ZCode 安装步骤

1. `npm run build:plugin`
2. 打开 ZCode → **Plugin Marketplace → Add → Add Plugin Marketplace**，粘贴本仓库根目录
3. **Personal → `snail-platform-dev` → `snail-vibecoding` → Install**
4. 在目标项目中新开任务：输入 `/snail-onboarding 整个项目` 熟悉项目，`/snail-module auth` 梳理指定模块 / 业务功能，`/snail-requirement REQ-20261214-01 订单导出` 分析需求

> 安装后的行为验收（五条红线用例）见 [验收指南](docs/01-集成与插件生效验收.md)。

## 日常使用：按环节独立使用

八条链路当前是**彼此独立的环节**，可按需单独使用，不存在强制串行编排。

| 环节 | 人做什么 | AI 做什么 | 产出物 |
| --- | --- | --- | --- |
| 项目熟悉 | 触发并说明熟悉范围 | 阅读源码与现有文档，产出项目概览或指定模块 / 业务功能的熟悉文档（含 Mermaid 图与规则拆表，不列依据） | 项目概览 / 模块与功能熟悉文档 |
| 需求分析 | 提出需求、提供上下文 | 阅读源码与文档，分析需求，拆出功能用例点 | 需求分析交付物 + 功能用例点 |
| 技术方案设计 | 确认技术栈与关键决策 | 结合技术栈与规范，产出需求的技术设计方案 | 需求技术设计方案 |
| Demo 设计 | 查看页面、确认方向 | 以 Vue + mock 数据产出页面原型 | Demo 原型 |
| 代码开发 | 关键实现决策、验收 | 按技术方案与编码规范实现功能 | 功能代码 |
| 测试 | 确认测试范围与结论 | 按功能用例点测试，完成需求闭环 | 测试结果 / 闭环记录 |
| 交付 | 决定发布 | 执行代码提交、打包、发布 | 可交付版本 |
| 审核 | 最终把关 | 按检查清单审核当前环节产出物 | 门禁结论（通过 / 驳回） |

使用规则：

- **每个环节可独立触发**，不依赖其他环节是否执行。例如：可以直接基于已有需求文档做技术方案设计，不必先跑需求分析环节。
- 环节产出物既可以独立交付，也可以作为其他环节的输入 —— 是否衔接、如何衔接**由人决定**，平台不规定固定串行路径。
- 审核门禁针对**当前环节的产出物**执行：产出物未通过门禁，不得用于后续使用。
- 门禁由常驻规则 + 检查清单（文档形式）执行，平台不保留流转记录。

> 表中先后顺序（项目熟悉 → … → 交付）仅为逻辑参考，不代表必须按序执行。各环节的细化设计与串行编排（如需）后续再定，见 [`core/chains/`](core/chains/README.md)。

## 仓库结构

```
core/                    # 工具无关的唯一事实源
├── rules/               # 角色分工、五条红线
├── chains/              # 八条链路定义（01-onboarding ~ 08-review）
├── skills/              # AI 技能与提示词资产
└── templates/           # 跨链路通用产出物模板
adapters/                # 工具适配层（zcode、deepseek-harness……）
scripts/                 # 构建与转换脚本（零依赖 Node.js）
tests/                   # 自动化验收测试（node:test）
dist/                    # 构建产物（git 忽略）
docs/                    # 平台自身设计文档
```

## 常用命令

```bash
npm run build              # 构建全部
npm run build:integration  # 只构建项目集成包
npm run build:plugin       # 只构建各工具插件包
npm test                   # 自动化验收测试
```

## 验收测试

`npm test` 验证集成包的结构、红线完整性、目标项目接线、构建可复现性；链路用例校验 01 项目熟悉与 02 需求分析的链路文档、模板与门禁清单；插件用例会构建并校验 ZCode 插件的 manifest、三个技能与三个命令的引用、命令绑定与 marketplace 一致性，未实现的 Deepseek Harness 会被如实提示。

自动化测试只能证明"包内容与接线正确"，**不能证明某个 AI 工具会自动加载规则**。真实生效验收（新会话提问、五条红线的行为用例）见 [集成与插件生效验收指南](docs/01-集成与插件生效验收.md)。

## 维护与扩展

### 修改平台内容

只改 `core/`，然后重新构建；**禁止手工修改 `dist/` 产物**，否则多副本漂移会直接违反"防幻读"红线。

### 新增工具适配

1. 新建 `adapters/<tool>/README.md`：记录目标工具的插件规范与内容映射关系；
2. 新建 `adapters/<tool>/index.mjs`：导出 `build({ coreDir, outDir, log })`；
3. 执行 `npm run build:plugin` 验证产物。

> 实现前必须先核实目标工具的官方插件规范，不得臆测目录结构与字段。

## 相关文档

- [项目定位与总体设计](docs/00-项目定位与总体设计.md)
- [集成与插件生效验收指南](docs/01-集成与插件生效验收.md)
- [项目熟悉链路（1A 概览）](core/chains/01-onboarding/README.md)
- [项目熟悉链路（1B 模块 / 业务功能）](core/chains/01-onboarding/module-onboarding.md)
- [需求分析链路](core/chains/02-requirement-analysis/README.md)
- [AI 工作规则（AGENTS.md）](AGENTS.md)
- [五条红线权威定义](core/rules/red-lines.md)

## 当前状态

| 模块 | 状态 | 说明 |
| --- | --- | --- |
| `core/rules/` | ✅ 可用 | 五条红线权威定义 |
| `core/chains/` | 🚧 部分可用 | **01 项目熟悉、02 需求分析已定版**：01 含 1A / 1B，2 份模板 + 两套门禁清单；02 含需求基线、功能用例点、父/子需求拆分、门禁分级与人 + AI 审核最终确认，1 份模板 + 10 项门禁清单；03~08 待设计 |
| `core/skills/` | ⬜ 待建设 | 目录约定已定，技能与提示词资产未填充；ZCode 技能由适配器从链路文档生成 |
| `core/templates/` | ⬜ 待建设 | 目录约定已定，模板未填充 |
| `scripts/build-integration.mjs` | ✅ 可用 | 生成 `.snail-vibecoding/` 集成包 |
| `scripts/build-plugin.mjs` | ✅ 可用 | 适配器缺失时如实跳过，不伪造产物 |
| `adapters/zcode` | ✅ 结构校验通过 | 生成 ZCode 插件（3 个技能 + 3 个命令 + 本地 marketplace）；真实安装需在 UI 完成 |
| `adapters/deepseek-harness` | ⬜ 待实现 | 需先确认 Harness 插件规范 |

## 环境要求

Node.js >= 18，无第三方依赖。
