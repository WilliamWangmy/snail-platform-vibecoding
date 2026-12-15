---
description: 按 snail-vibecoding 审核链路在独立新会话中审核指定上游产出物
argument-hint: "[被审文档路径或名称，例如：docs/snail-vibecoding/02-requirement-analysis/REQ-20261214-01-订单导出.md]"
skills: {{SKILL_NAME}}
---

使用 `{{SKILL_NAME}}` 技能执行审核链路。

被审产出物：$ARGUMENTS

要求：

1. **先确认本会话不是生成 / 修改该产出物的同一会话**；若是，停止并提示用户新开会话后再执行审核；
2. 读取技能内 `references/red-lines.md`、`references/chain-readme.md` 与 `references/checklist.md`，并按所属链路读取 `references/checklists/` 下对应的专属清单；
3. 按 S0~S6 执行：受理与独立性确认 → 合并审核项 → 回源码 / 配置 / 文档逐项核查 → 无法判定或发现问题时以对话方式向人提供选项 / 思路并请人确认 → 生成单份 `docs/snail-vibecoding/08-review/审核记录.md`；
4. 审核记录**只写审核不通过项**，按章节模式记录（每个有问题的文档 `1、xxx文档` / `2、yyy文档`，其下 `1.1、审核不通过项的描述` → `原因：` → `修订：`），不使用多表格；通过项不逐项展开；每条不通过项需含原因（关联检查项 + 文档位置 + 具体问题）与修订（文档位置 + 期望修改）；
5. 只有人最终确认「确认通过」后，才反向更新输入文档：标记审核通过并写入确认的修改内容，版本递增、更新变更记录与全局索引；驳回时不得修改输入文档，保留修改备注并退回上游返工。
