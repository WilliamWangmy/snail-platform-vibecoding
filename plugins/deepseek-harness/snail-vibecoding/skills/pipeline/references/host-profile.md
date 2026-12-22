# Deepseek Harness 宿主能力映射（流水线）

> 本文件由 Deepseek Harness 适配器生成，随 `pipeline` 技能分发；描述当前工具可用于流水线编排的宿主工具、限制与降级方式。以当前 DSH 版本实际暴露的工具为准；不可用时必须降级并告知使用者，不得虚构自动执行。

## 模式

- **默认等级：L1 完整自动**（官方文档提供下表工具；桌面端实际调用前需按验收步骤做一次冒烟验证）。
- 任一必需能力不可用或调用失败 → 降级 **L3 人工任务卡**并说明；不得冒充 L1。

## 工具映射

| 流水线能力 | Deepseek Harness 工具 / 做法 | 注意事项 |
| --- | --- | --- |
| 新建独立阶段 Agent | `subagent`（使用新生/独立上下文；避免 fork 继承父对话） | 传入角色任务卡、必读文件路径、锚点与返回协议；不传其他阶段对话 |
| 新建独立评审 Agent | 每轮新调用 `subagent`（独立全新上下文，禁止使用继承父上下文的 fork 模式） | 不复用上一轮；只给被审对象、清单、依据路径 |
| 返工回原阶段 Agent | `send_message` 向原阶段 Agent 发送审核记录 / 返工要求（本地子 Agent 有持久 Session，可冷恢复）；`list_agents` 查看；`wait_agent` 等待 | 外部 one-shot 子 Agent（如 `subagent_oar` 调用 Codex / Claude）**不接受后续消息**，不能用于需续聊的阶段 / 评审 |
| 向人提问并回传 | 总控使用 `ask_user_question`（选项含建议、支持自定义输入）；子 Agent 需要决策时返回 `WAITING_HUMAN` 由总控代问 | 用户跳过 / 空选择不等于许可，不得据此推进；提问为阻塞式优先，避免 timed 导致门禁自动继续 |
| 等待结果 / 控制 | `wait_agent`、`interrupt_agent`、`list_agents` | 按结构化返回解析；超时 / 中断按 `BLOCKED` 或请人处理 |
| 阶段内并行只读任务 | 总控可使用 `subagent` 并行独立只读任务，或由 `workflow` 编排脚本执行受控并行，汇总为「并行只读任务结果」（注明来源 / 范围 / 证据 / 拆分说明）随阶段任务卡传入（总控不写阶段产出物）；阶段 Agent 在宿主支持且所属链路允许时也可并行阶段内独立只读子任务，所属链路明确允许且文件所有权明确时可按互不重叠文件 / 模块并行；主 Agent 汇总复核并对结果负责 | 子 Agent 树受 `maxDepth` 与并发上限限制；共享文件 / 共享契约 / 编号统计 / 门禁 / 人工确认保持串行；宿主不支持 / 嵌套受限 / 调用失败时按拆分顺序串行并如实说明，不得虚构并行 |
| 技能与插件 | DSH 插件通过 `ctx.skills.registerProvider` 注册本插件技能；总控 / 子 Agent 使用技能或直接读取规则文件 | 技能触发依赖宿主模型；可在任务卡中指定必读文件路径兜底 |

## 配置与安全注意事项

- 子 Agent 工具 / 权限按宿主配置与项目授权；流水线不得绕过宿主审批；生产 / 破坏性操作由人确认。
- 评审 Agent 只读：任务卡明确只读，并由总控校验 changedPaths 仅允许审核记录 / 授权索引字段。
- `ask_user_question` 若被跳过不得视为许可；阶段验收与 07 两段确认必须取得人明确答复。
- 总控不以聊天记忆作为事实源；只读取产物、审核记录、交接卡与索引；不直接写阶段产出物。

## 标准调用序列（L1）

1. **S0**：读取协议 / 清单 / 本文件 / 交接卡；确认 `subagent`、`send_message`、`ask_user_question`、`wait_agent` 可用；初始化或恢复交接卡；
2. **派发阶段 Agent**：按 `references/templates/阶段任务卡.md` 组装 prompt，调用 `subagent`（使用 spawn / 全新独立上下文，**不要用 fork 继承父对话**）；如有阶段内独立只读调研需求且阶段 Agent 无法嵌套 / 不便并行，总控可先用 `subagent` 或 `workflow` 并行只读收集，汇总为「并行只读任务结果」随任务卡传入（阶段 Agent 回源核对后使用）；记录返回的子 Agent 名称 / 会话 ID；
3. **等待并解析**：调用 `wait_agent` 等待完成消息；按 `STAGE_DONE` / `WAITING_HUMAN` / `BLOCKED` 解析；
   - `WAITING_HUMAN` → 总控调用 `ask_user_question`（2~4 选项 + 建议 + 允许直接输入），将答复用 `send_message` 发回同一子 Agent；用户跳过 / 空选择不等于许可，保持暂停；
   - `STAGE_DONE` → 校验 changedPaths 与写入边界；
4. **派发独立评审 Agent（02 / 03 / 05）**：按 `references/templates/评审任务卡.md` 组装 prompt，新调用 `subagent`（全新独立上下文，禁止 fork）；给被审对象、清单、下一个链路视角、依据路径；
5. **评审结果处理**：
   - `WAITING_HUMAN` → `ask_user_question` 后 `send_message` 回传评审子 Agent；
   - `REVIEW_DONE` 不通过 → 按 `references/templates/返工任务卡.md` 组装 prompt，用 `send_message` 发回**原阶段子 Agent**（本地子 Agent 持久 Session 可冷恢复；若已不可恢复则新 `subagent` + 文件并注明）；等待修复完成后新起 `subagent` 做第 N+1 轮；
   - 通过 / 通过（带条件）→ 进入人工阶段验收；
6. **人工阶段验收（H 类关键决策与最终确认）**：按 `references/templates/人工门禁提问卡.md` 调用 `ask_user_question` 请人确认；将答复用 `send_message` 回传阶段子 Agent 写入文档第 12.1 / 12.2 节与状态 / 索引；驳回则回原 Agent 返工并重新评审；
7. **06 / 07**：按提问卡询问测试模式 / 授权 / 测试通过、07 两段确认 / 生产操作 / 最终确认；均通过 `ask_user_question` 获取，不得合并或代答；
8. **收尾**：总控更新交接卡（含 05 摘要）并核对一致性；不得用外部 one-shot `subagent_oar`（Codex / Claude）作为需续聊的阶段或评审 Agent；阶段内并行只读任务可用 `subagent` / `workflow`，总控或主 Agent 汇总复核并在 `STAGE_DONE` / `REVIEW_DONE` 的 `parallel` 字段或摘要说明拆分 / 合并 / 降级结果，有并行时总控核对并记入交接卡（需要时），门禁与人工确认保持串行。
