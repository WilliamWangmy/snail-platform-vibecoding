### 产物结构

```text
dist/plugins/codex/
├── .agents/plugins/marketplace.json      # 项目级 marketplace（source: ./plugins/snail-vibecoding）
├── marketplace-personal.json             # 个人级 marketplace 模板（source: ./.codex/plugins/snail-vibecoding）
├── plugins/
│   └── snail-vibecoding/                 # 插件目录（plugin.json + .codex-plugin/plugin.json + skills/ + README.md）
└── README.md
```

### Codex 桌面端安装

Codex 桌面端通过本地 marketplace 发现并安装插件（插件安装源只来自已配置的 marketplace，不支持直接把单个插件目录作为安装源）：

#### 方式 A：项目级 marketplace（推荐）

1. `npm run build:plugin`，确认 `dist/plugins/codex/` 已生成；
2. 把 `dist/plugins/codex/.agents/` 与 `dist/plugins/codex/plugins/` 拷贝到目标项目根目录（得到 `<目标项目>/.agents/plugins/marketplace.json` 与 `<目标项目>/plugins/snail-vibecoding/`）；
3. 若目标项目已有 `.agents/plugins/marketplace.json`，把 `snail-platform` 市场中的 `snail-vibecoding` 条目合并进去，不要覆盖其他插件条目；
4. 在 Codex 桌面端打开该目标项目，重启应用或新开会话；
5. 打开 **Plugins**，选择 marketplace `snail-platform`，安装并启用 `snail-vibecoding`。

#### 方式 B：个人级 marketplace（所有项目生效）

1. 把 `dist/plugins/codex/plugins/snail-vibecoding/` 拷贝到 `%USERPROFILE%\.codex\plugins\snail-vibecoding\`（macOS / Linux：`~/.codex/plugins/snail-vibecoding/`）；
2. 把 `dist/plugins/codex/marketplace-personal.json` 复制为 `%USERPROFILE%\.agents\plugins\marketplace.json`（macOS / Linux：`~/.agents/plugins/marketplace.json`）；若文件已存在，只合并 `snail-vibecoding` 条目，不要覆盖其他条目；
3. 重启 Codex 桌面端；
4. 打开 **Plugins**，选择 marketplace `snail-platform`，安装并启用 `snail-vibecoding`。

#### 方式 C：仅手动拷贝技能（备用）

不使用 marketplace 时，可把 `plugins/snail-vibecoding/skills/*` 拷贝到 `<目标项目>/.agents/skills/`（项目级）或 `~/.agents/skills/`（用户级），新开会话后按技能名调用。

### 使用方式

Codex 通过 `description` 自动匹配技能，也可在输入框输入 `$skill-name` 显式调用，或使用 `/skills` 浏览。插件安装后的技能可能以 `snail-vibecoding:<skill-name>` 命名空间呈现，具体以 `/skills` 面板显示为准；直接拷贝到 `.agents/skills/` 时使用裸技能名：

- **完整研发串行流水线**：`$pipeline <需求描述或需求编号>`，或自然语言输入“按 snail-vibecoding pipeline 技能执行完整研发串行流水线”；提示词会显式要求派生子 Agent；宿主工具映射、版本实测要求与 L3 降级说明见 `pipeline` 技能 `references/host-profile.md`；
- 熟悉整个项目：`$project-onboarding 整个项目`；
- 熟悉模块 / 业务功能：`$module-onboarding auth`；
- 分析需求：`$requirement-analysis REQ-20261214-01 订单导出`；
- 设计技术方案：`$technical-design REQ-20261214-01 订单导出`；
- 设计需求原型：`$prototype-design REQ-20261214-01 订单导出`；
- 实现代码：`$development docs/snail-vibecoding/REQ-20261214-01/03-technical-design/REQ-20261214-01-订单导出.md`；
- 编写测试用例 / 执行测试：`$testing REQ-20261214-01 订单导出`；
- 交付：`$delivery REQ-20261214-01 订单导出`；
- 审核上游产出物：**新开会话**，输入 `$gate-review docs/snail-vibecoding/REQ-20261214-01/02-requirement-analysis/REQ-20261214-01-订单导出.md` 或 `$gate-review 代码 REQ-20261214-01 <基线 commit..目标 commit>`。
