# Codex 宿主能力映射（流水线）

> 本文件由 Codex 适配器生成，随 `pipeline` 技能分发；描述当前工具可用于流水线编排的宿主工具、限制与降级方式。Codex 桌面端不同版本可能暴露不同协作工具集合，必须在当前桌面版本实测；不可用时降级并告知使用者，不得虚构自动执行。

## 模式

- **默认等级：L1 完整自动（以当前桌面版本实测为准）**。官方文档 / 源码提供隔离子 Agent、续聊、等待与根线程提问能力；若当前桌面版本未暴露 `spawn_agent` 等同级工具，自动降级 **L3 人工任务卡**。
- 入口触发：Codex 插件仅分发技能，使用 `$pipeline`（或面板显示名）或自然语言明确要求“使用 snail-vibecoding pipeline 技能执行完整流水线”；提示词中必须**显式要求**派生子 Agent（Codex 只在被明确要求时派生子 Agent）。

## 工具映射

| 流水线能力 | Codex 工具 / 做法 | 注意事项 |
| --- | --- | --- |
| 新建独立阶段 Agent | `spawn_agent`（给独立任务 prompt；不传入其他阶段对话） | 每阶段独立；角色、必读、可写、返回协议写入 prompt |
| 新建独立评审 Agent | 每轮新调用 `spawn_agent` | 不复用上一轮；不继承产出 Agent 对话；只读约束写入 prompt |
| 返工回原阶段 Agent | `send_input` 向原 Agent ID 发送审核记录 / 返工要求；必要时 `resume_agent` 恢复已关闭 Agent；`wait` 等待结果；`close_agent` 关闭 | 若 Agent 不可恢复，按文件新建 Agent 等价返工并说明；默认嵌套深度 1、并发线程有上限 |
| 向人提问并回传 | 根线程（总控）使用 `request_user_input`（问题 + 2~3 选项，推荐项在前）；子 Agent 在最终结果中返回问题，由总控提问、再用 `send_input` 回传 | `request_user_input` 通常仅根线程可用，子 Agent 不得直接调用；不把跳过 / 超时视为许可 |
| 等待结果 / 控制 | `wait`（等待多个 Agent 达到最终状态）、`close_agent` | 按结构化返回解析；超时按 `BLOCKED` 或请人处理 |
| 阶段内并行只读任务 | 由总控 `spawn_agent` 并行多个独立只读任务，汇总为「并行只读任务结果」（注明来源 / 范围 / 证据 / 拆分说明）随阶段任务卡传入，由阶段 Agent 回源核对后使用（总控不写阶段产出物）；所属链路明确允许且文件所有权明确时可按互不重叠文件 / 模块并行；不建议并行写同一文件 | 子 Agent 嵌套受 `max_depth` 限制（默认 1），通常阶段 Agent 不能再派生并行，需嵌套时由总控拆分只读任务或按拆分顺序串行；共享文件 / 共享契约 / 编号统计 / 门禁 / 人工确认保持串行；宿主不支持 / 调用失败时如实串行，不得虚构并行 |
| 技能 / 角色定义 | 使用插件技能 + prompt 注入角色；可选由用户自行在 Codex 自定义 agent 配置中定义角色（不作为插件依赖） | 技能 / prompt 必须显式要求子 Agent 与独立评审 |

## 配置与安全注意事项

- **版本实测要求**：目标桌面版本必须确认 `spawn_agent` / `send_input` / `resume_agent`（或 `collaboration` 命名空间等价工具）与 `request_user_input` 实际可用；不可用则降级 L3，不假装自动编排。
- 子 Agent 继承当前沙箱与审批策略；文件 / 命令权限弹窗属于安全边界，不得绕过；生产 / 破坏性操作由人确认。
- 评审 Agent 只读：任务卡明确只读；总控校验 changedPaths 仅允许审核记录 / 授权索引字段。
- 总控不以聊天记忆作为事实源；只读取产物、审核记录、交接卡与索引；不直接写阶段产出物。

## 标准调用序列（L1，需目标桌面版本确认工具存在）

1. **S0**：读取协议 / 清单 / 本文件 / 交接卡；确认当前会话实际暴露 `spawn_agent`、`send_input`、`resume_agent`、`wait`、`close_agent` 与根线程 `request_user_input`（若你的版本使用 `collaboration` 命名空间或 `spawn_agents_on_csv` 等不同名称，以实际工具为准并记录；不可用则直接降级 L3 任务卡，不假装自动）；
2. **派发阶段 Agent**：按 `references/templates/阶段任务卡.md` 组装 prompt，调用 `spawn_agent`（prompt 内显式写明“你是阶段 Agent… 按返回协议输出”）；如有阶段内独立只读调研需求，总控可在派发前用 `spawn_agent` 并行多个只读任务，汇总为「并行只读任务结果」随任务卡传入（阶段 Agent 回源核对后使用）；记录返回的 agent id；
3. **等待并解析**：调用 `wait` 等待该 agent 达到最终状态；解析 `STAGE_DONE` / `WAITING_HUMAN` / `BLOCKED`；
   - `WAITING_HUMAN` → 根线程调用 `request_user_input`（问题 + 2~3 选项，推荐项在前）；把答复用 `send_input` 发回原 agent（必要时 `resume_agent` 恢复已关闭 agent）；不把跳过 / 超时视为许可；
   - `STAGE_DONE` → 校验 changedPaths 与写入边界；
4. **派发独立评审 Agent（02 / 03 / 05）**：按 `references/templates/评审任务卡.md` 组装 prompt，新调用 `spawn_agent`（不得复用、不得继承产出对话）；
5. **评审处理**：
   - `WAITING_HUMAN` → 根线程 `request_user_input` 后 `send_input` 回传评审 agent；
   - `REVIEW_DONE` 不通过 → 按 `references/templates/返工任务卡.md` 组装 prompt，`send_input` 发回原阶段 agent（若已关闭先 `resume_agent`；不可恢复则新 `spawn_agent` + 文件并注明）；修复后新 `spawn_agent` 做第 N+1 轮；
   - 通过 / 通过（带条件）→ 进入人工阶段验收；
6. **人工阶段验收（H 类关键决策与最终确认）**：按 `references/templates/人工门禁提问卡.md` 用根线程 `request_user_input` 请人确认；答复用 `send_input` 回传阶段 agent 写入文档第 12.1 / 12.2 节与状态 / 索引；驳回则回原 agent 返工并重新评审；
7. **06 / 07**：按提问卡询问测试模式 / 授权 / 测试通过、07 两段确认 / 生产操作 / 最终确认，均用根线程 `request_user_input`，不得合并或代答；
8. **收尾**：更新交接卡（含 05 摘要）并核对一致性；不再需要的 agent 调用 `close_agent`；阶段内并行只读任务由根线程 `spawn_agent` 后汇总，有并行时核对 `STAGE_DONE` / `REVIEW_DONE` 的 `parallel` 字段或摘要中的拆分 / 合并复核 / 降级说明与并行结果来源并记入交接卡（需要时）；不并行写同一文件，门禁与人工确认保持串行。

> 版本差异提醒：Codex 桌面端部分版本曾出现协作工具未暴露的回归；若当前版本调用失败，按 L3 任务卡模式执行并把实际降级情况告知使用者，不得虚构子 Agent / 独立评审结果。
