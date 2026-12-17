# core/skills/ —— AI 技能与提示词资产

> 状态：待设计（目录骨架）

存放与工具无关的技能定义与提示词资产，按链路组织：

```
skills/
├── 01-onboarding/
├── 02-requirement-analysis/
├── 03-technical-design/
├── 04-prototype-design/
├── 05-development/
├── 06-testing/
├── 07-delivery/
└── 08-review/
```

约定：

- 技能以 Markdown 描述（目标、适用场景、输入、步骤、输出、约束），不绑定具体工具的 frontmatter 格式。
- 提示词资产标注适用链路、版本与依据；废弃即标记，不静默删除。
- 工具特有格式（如 SKILL.md frontmatter）由 `adapters/` 转换生成。
