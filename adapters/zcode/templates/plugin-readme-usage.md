### ZCode 安装

1. `npm run build:plugin`，确认 `dist/plugins/zcode/snail-vibecoding/` 已生成；
2. ZCode → **Plugin Marketplace → Add → Add Plugin Marketplace**，粘贴本仓库根目录；
3. **Personal → snail-platform-dev → snail-vibecoding → Install**；
4. 在目标项目中新建任务后，使用下方命令或技能触发各环节。

### 使用方式

1. 在 ZCode 中安装本插件；
1. **完整研发串行流水线（推荐入口）**：输入 `/snail-pipeline <需求描述或需求编号>`，人只输入需求与做决策 / 阶段验收，总控 Agent 自动按 02 → 08 需求分析审核 → 03 → 08 技术方案审核 → 05 → 08 代码开发审核 → 06 → 07 编排独立阶段 / 评审 Agent（支持 `resume / status / next / rework <需求编号>`）；能力映射见 `pipeline` 技能的 `references/host-profile.md`；
2. 熟悉整个项目：输入 `/snail-onboarding 整个项目`，或要求"按项目熟悉链路熟悉项目"；
3. 熟悉单个模块 / 业务功能：输入 `/snail-module auth`，或要求"梳理熟悉一下 auth 功能模块"；
4. 分析需求：输入 `/snail-requirement REQ-20261214-01 订单导出`，或要求"分析一下订单导出需求"；
5. 设计技术方案：输入 `/snail-design REQ-20261214-01 订单导出`，或要求"为订单导出需求写技术方案"；
6. 设计需求原型：输入 `/snail-prototype REQ-20261214-01 订单导出`（或直接给简单需求描述），或要求"先做一个需求原型"；简单需求 / 单页面用 HTML，复杂页面用 Vue 工程，均用静态 mock 数据模拟后端；仅 H 类关键决策在会话中对话提问（问题 + 选项 + 允许输入）；R / D 类由 AI 按规则或自主决定；产出原型目录（HTML 或 Vue 工程 + 原型 README）；
7. 实现代码：输入 `/snail-develop REQ-20261214-01`（自动按固定路径定位 03 技术方案；也支持 03 方案路径或直接给简单需求描述），或要求"按技术方案实现这个需求"；**代码即产出物，不产出任何文档**；
8. 编写测试用例 / 执行测试：输入 `/snail-test REQ-20261214-01`（或自然语言"为订单导出需求编写测试用例"）；默认仅产出测试用例由人自行执行，人在会话中明确授权并提供测试环境 / 账号权限 / 操作边界后 AI 才按用例执行测试；
9. 交付：输入 `/snail-deliver REQ-20261214-01`（或要求"交付 / 提交并创建 MR / 部署这个需求"）；先过 S0 提交前门禁（标准需求 02 + 03 + 05 + 06；简单需求 05 + 06），通过后生成《交付方案》由人确认，再确认执行范围 `仅提交` / `提交并部署`；
10. 审核上游产出物：**新开一个任务/会话**（不得与产出该文档 / 原型 / 代码 / 交付方案的会话相同），输入 `/snail-review 需求分析 REQ-20261214-01`、`/snail-review 技术方案 REQ-20261214-01`、`/snail-review 需求原型 REQ-20261214-01`、`/snail-review 测试 REQ-20261214-01`、`/snail-review 交付 REQ-20261214-01` 或 `/snail-review 代码 REQ-20261214-01 <基线 commit..目标 commit>`（也可给被审文档路径）；
11. AI 将 01 产出写入项目级 `docs/snail-vibecoding/01-onboarding/`，其余链路产出物统一写入需求目录 `docs/snail-vibecoding/<需求编号>/` 下对应环节文件夹（`02-requirement-analysis/`、`03-technical-design/`、`04-prototype-design/`、`06-testing/`、`07-delivery/`、`08-review/`），并维护需求索引 `docs/snail-vibecoding/<需求编号>/README.md`（记录需求编号、需求名称、需求描述、子需求清单及各链路产出物链接）；全局索引 `docs/snail-vibecoding/README.md` 只记录需求编号与需求描述（按需求目录一行，子需求不单列），不维护各链路明细；**父 / 子需求集共用父需求编号目录，子需求不新建需求编号文件夹、不新建独立需求 README，需求 ID / 文档文件名以 `-01`、`-02` 后缀区分**；04 产出为单个 HTML 或 Vue 工程 + 静态 mock 数据 + 原型目录 `README.md`；05 代码开发只变更目标项目源码，不产出文档、不更新索引（代码开发审核记录由 08 写入 `08-review/<需求ID>-代码开发审核-第N轮.md` 并登记需求索引 `docs/snail-vibecoding/<需求编号>/README.md` 第 3 节审核记录）；07 产出为交付方案 `07-delivery/<需求ID>-<需求名称>.md` 及 `07-delivery/` 下按 `<需求ID>-<链路名>` 复制的最终确认通过版本（如项目要求 08 审核须审核通过）交付包（需求方案 / 技术方案 / 需求原型 / 测试用例 / 交付方案；05 代码不复制；子需求 ID / 复制件名带 `-01/-02`），并登记需求索引 `docs/snail-vibecoding/<需求编号>/README.md` 07 行与第 4 节交付包。
