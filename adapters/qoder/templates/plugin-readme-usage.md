### 产物结构

```text
dist/plugins/qoder/
├── snail-vibecoding-<版本>.zip          # Qoder CN 桌面端「导入插件」直接选择此 ZIP
└── snail-vibecoding/                    # 插件目录（源码 / 校验用）
    ├── .qoder-plugin/plugin.json
    ├── skills/
    │   └── <skill-name>/SKILL.md + references/
    ├── commands/
    │   └── snail-*.md
    └── README.md
```

ZIP 根目录直接包含 `.qoder-plugin/plugin.json`、`skills/` 与 `commands/`（符合 Qoder CN 插件包结构）。

### Qoder CN 桌面端安装

1. `npm run build:plugin`，确认 `dist/plugins/qoder/snail-vibecoding-<版本>.zip` 已生成；
2. 打开 Qoder CN → **扩展 → 插件 → 添加插件**；
3. 选择 **导入插件**，选择或拖拽单个插件 ZIP：`snail-vibecoding-<版本>.zip`（**不能投递文件夹，也不要一次提交多个安装包**）；
4. 安装前核对包内组件：10 个技能、10 个命令、无外部依赖 / MCP / Hooks；如出现权限说明由使用者本人确认（本插件不申请 Qoder SDK 访问）；
5. 安装完成后在 **已安装** 中确认插件处于启用状态；
6. 新开会话，在 `/` 面板或技能列表中确认插件提供的 10 个技能与 10 个命令。

> Qoder CN 桌面端导入插件只接受 ZIP 包，因此以生成的 `snail-vibecoding-<版本>.zip` 为安装包；`snail-vibecoding/` 目录用于查看 / 校验插件内容。

### 备用方式：仅手动拷贝技能（不含命令）

不使用插件时，可把 `snail-vibecoding/skills/*` 拷贝到：

- 项目级：`<目标项目>/.qoder/skills/`
- 用户级：`~/.qoder-cn/skills/`（Windows：`%USERPROFILE%\.qoder-cn\skills\`）
- 或跨工具目录：`<目标项目>/.agents/skills/`（Qoder CN 也会自动发现）

拷贝后新开会话或在技能设置中确认。此方式只安装 10 个技能，不包含 10 个快捷命令。

### 使用方式

插件技能与命令可从 `/` 面板选择（以面板显示名称为准，可能带 `snail-vibecoding:` 命名空间），技能也可按 `description` 自动触发：

- **完整研发串行流水线（Qoder CN 桌面端为 L2 半自动 / L3 人工任务卡兜底）**：输入 `/snail-pipeline <需求描述或需求编号>`；按 `pipeline` 技能 `references/host-profile.md` 先在设置中一次性创建流水线总控 / 阶段 / 评审智能体（或 Agent Team），总控通过对话委派阶段与评审并把待确认事项带回当前对话；不保证原会话恢复、每轮独立评审或严格串行，能力不足时降级任务卡；**不虚构 L1 自动执行**；
- 熟悉整个项目：要求“按项目熟悉链路熟悉项目”，或选择 `project-onboarding` 技能；
- 熟悉模块 / 业务功能：选择 `module-onboarding` 技能，说明模块 / 业务功能名称；
- 分析需求：选择 `requirement-analysis` 技能，给出需求 ID 或需求描述；
- 设计技术方案：选择 `technical-design` 技能；
- 设计需求原型：选择 `prototype-design` 技能；
- 实现代码：选择 `development` 技能（代码即产出物，不产出文档）；
- 测试：选择 `testing` 技能（默认仅产出测试用例，授权 AI 执行需人提供环境 / 账号权限 / 操作边界）；
- 交付：选择 `delivery` 技能（先过提交前门禁并生成《交付方案》，人确认方案后再确认 `仅提交` / `提交并部署`）；
- 审核上游产出物：**新开会话**，选择 `gate-review` 技能并给出被审文档 / 原型目录 / 代码范围 / 交付方案路径，或直接输入 `/snail-review 技术方案 REQ-20261214-01`（审核类型 + 需求编号，自动按固定路径定位；也支持 `/snail-review 需求分析|需求原型|测试|交付 REQ-...` 与 `/snail-review 代码 REQ-... <基线..目标>`）。

> Qoder 命令定义仅有 `description` 必填字段、没有 `$ARGUMENTS` 占位符；命令正文中已说明参数来自本次调用后附加的文本，未提供时 AI 会先向人询问。
