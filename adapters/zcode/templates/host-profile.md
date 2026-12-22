# ZCode 宿主能力映射（流水线）

> 本文件由 ZCode 适配器生成，随 `pipeline` 技能分发；描述当前工具可用于流水线编排的宿主工具、限制与降级方式。以当前 ZCode 版本实际可用工具为准；不可用时必须降级并告知使用者，不得虚构自动执行。

## 模式

- **默认等级：L1 完整自动**（需宿主实际暴露下列工具；已在本仓库验证环境确认子 Agent 创建、加载技能与 `SendMessage` 续聊可用）。
- 任一必需能力不可用（如 `Agent` / `SendMessage` / `AskUserQuestion` 缺失或调用失败）→ 降级 **L3 人工任务卡**，输出当前阶段任务卡 / 返工卡，让人新开会话或回原会话粘贴；不得冒充 L1。

## 工具映射

| 流水线能力 | ZCode 工具 / 做法 | 注意事项 |
| --- | --- | --- |
| 新建独立阶段 Agent | `Agent`（`subagent_type: general-purpose`），prompt 传入角色任务卡、必读文件路径、锚点与返回协议 | 子 Agent 为全新独立上下文；不传其他阶段对话 |
| 新建独立评审 Agent | 每轮重新调用 `Agent`（`subagent_type: general-purpose`，只读约束写入 prompt；如 `Explore` 工具足够可只用只读代理） | **不得**用侧边会话 / 分叉（会继承上下文）；不得复用上一轮评审 Agent |
| 返工回原阶段 Agent | `SendMessage` 向原阶段 Agent ID 发送审核记录路径 / 返工要求 | 当前宿主实测可保留上下文；版本依赖：若工具不可用或 Agent 已不可恢复，则按文件新建 Agent 等价返工并说明 |
| 向人提问并回传 | 总控使用 `AskUserQuestion`（问题 + 2~4 选项 + 建议）；把答复用 `SendMessage` 回传同一子 Agent | 子 Agent 默认不能直接向用户提问（`AskUserQuestion` 对子 Agent 默认拒绝），必须返回 `WAITING_HUMAN` 由总控代问 |
| 等待完成 / 结构化返回 | 子 Agent 完成后返回文本；总控按 `STAGE_DONE` / `REVIEW_DONE` / `WAITING_HUMAN` / `BLOCKED` 解析 | 未返回结构化内容时要求补充，不猜测 |
| 阶段内并行只读任务 | 总控可另行启动多个独立子 Agent（如 `Explore`）并行只读调研，由总控汇总后作为「并行只读任务结果」（注明来源 / 范围 / 证据 / 拆分说明）随阶段任务卡传入，由阶段 Agent 回源核对后使用；总控不写阶段产出物 | **子 Agent 不能再派生子 Agent（官方限制）**；阶段 Agent 不能自行嵌套并行，需嵌套场景由总控拆分只读任务或按拆分顺序串行；互不重叠文件 / 模块并行实现仅当所属链路明确允许、文件所有权明确且宿主支持时使用，否则串行；共享文件 / 共享契约 / 编号统计 / 门禁 / 人工确认保持串行；宿主不支持 / 调用失败时如实串行，不得虚构并行 |
| 技能加载 | 子 Agent 可调用 `Skill` 工具加载 `snail-vibecoding:<skill>`（若宿主允许 skills）；否则总控在任务卡中给出对应规则文件路径，由子 Agent 直接读取 | 官方文档建议检查子 Agent 工具设置是否允许 skills |

## 配置与安全注意事项

- **必须关闭“Agent 问题 5 分钟自动继续”**（或等效自动继续设置），否则人工门禁与决策问题可能在无人答复时被自动继续；门禁一律等待人明确答复。
- 子 Agent 权限继承：写文件 / 执行命令可能触发宿主权限确认，属于安全边界；流水线不得绕过；可在项目内配置合适的权限模式。
- 评审 Agent 只读约束：ZCode 无内置只读校验，评审任务卡必须明确“只读、不改被审对象”，总控校验 `REVIEW_DONE` 的 changedPaths 仅允许审核记录 / 授权索引字段。
- 总控不以聊天记忆作为事实源；只读取产物、审核记录、交接卡与索引；不直接写阶段产出物。

## 标准调用序列（L1）

1. **S0**：读取 `references/pipeline.md`、`references/checklist.md`、本文件与交接卡；检测工具可用性；设置 / 提醒使用者关闭“Agent 问题 5 分钟自动继续”；初始化或恢复交接卡；
2. **派发阶段 Agent**：读取 `references/templates/阶段任务卡.md`，用 `Agent`（`subagent_type: general-purpose`）发送完整 prompt（含必读规则、输入锚点、写入范围、并行边界与返回协议）；如有阶段内独立只读调研需求，可由总控在派发前并行启动多个只读子 Agent（如 `Explore`）收集，汇总为「并行只读任务结果」随任务卡传入（阶段 Agent 回源核对后使用）；如为后台执行，等待完成通知，不并行派发评审；
3. **解析阶段返回**：
   - `WAITING_HUMAN` → 用 `AskUserQuestion` 向人提问（2~4 选项 + 建议 + 允许直接输入），将答复用 `SendMessage` 发回**同一子 Agent**；若 `AskUserQuestion` 不可用，在会话中输出编号问题并结束本轮等待用户回复，不得自动继续；
   - `STAGE_DONE` → 校验 `changedPaths` 写入边界；非评审阶段按配置进入第 4 步；
   - `BLOCKED` / 无法解析 → 要求重发一次，仍失败停止并请人裁决；
4. **派发独立评审 Agent（02 / 03 / 05）**：按 `references/templates/评审任务卡.md` 组装 prompt，**重新调用 `Agent`** 启动全新子 Agent（不得复用上一轮、不得使用侧边会话 / 分叉继承上下文）；只给被审产物路径 / 版本 / commit、清单、下一个链路视角与依据；
5. **解析评审返回**：
   - `WAITING_HUMAN` → 同第 3 步代问并 `SendMessage` 回传评审子 Agent；
   - `REVIEW_DONE` 结论不通过 → 按 `references/templates/返工任务卡.md` 组装 prompt，用 `SendMessage` 发回**原阶段子 Agent**（如 Agent 已不可恢复，启动新 `Agent` 并注明按文件等价返工）；等待 `STAGE_DONE` 后重新调用 `Agent` 启动全新评审 Agent 做第 N+1 轮；
   - `REVIEW_DONE` 通过 / 通过（带条件）→ 进入第 6 步；
6. **人工阶段验收（H 类关键决策与最终确认）**：按 `references/templates/人工门禁提问卡.md` 用 `AskUserQuestion` 请人确认（确认通过 / 带条件通过 / 驳回）；将人的答复用 `SendMessage` 回传阶段子 Agent，要求其如实写入所属文档第 12.1 / 12.2 节与状态 / 索引；驳回则回阶段子 Agent 返工并重新评审；
7. **06 / 07**：06 按提问卡询问模式 A / B 与授权、测试后请人确认测试通过（缺陷回原阶段 Agent）；07 询问交付方案确认、执行范围确认、生产 / 破坏性操作逐项确认与最终确认（均通过 `AskUserQuestion`，不得把多段确认合并或代答）；
8. **收尾与交接**：总控按实际结果更新交接卡（含 05 摘要）并核对产物 / 审核记录 / 索引一致；有阶段内并行时核对 `STAGE_DONE` / `REVIEW_DONE` 的 `parallel` 字段或摘要中的拆分 / 合并复核 / 降级说明及并行结果来源，记入交接卡（需要时）；将当前阶段摘要与下一步告知使用者；不得在同一子 Agent 内切换到下一阶段。

> 说明：ZCode 不同版本的 `SendMessage` 暴露情况可能不同（官方公开文档以子 Agent 隔离 / 后台执行说明为主）；当前宿主已实测 `SendMessage` 可保留子 Agent 上下文。若在某些版本不可用，按 L3 或新 Agent + 文件等价返工，并在交接卡注明，不得假装保留原记忆。
