### 产物结构

```text
dist/plugins/deepseek-harness/
├── README.md
└── snail-vibecoding/                    # Deepseek Harness 本地目录插件（安装时选择此目录）
    ├── package.json                     # 声明 dsh.bundle.patch 与导出资源
    ├── cordis.patch.yml                 # 插入 snail-vibecoding Host 插件行
    ├── index.js                         # 通过 ctx.skills.registerProvider 注册 skills/
    ├── icon.svg
    ├── locale/en.json, zh.json          # 插件管理界面标题 / 描述
    ├── skills/<skill-name>/SKILL.md + references/
    └── README.md
```

Deepseek Harness 桌面端支持以**本地目录插件**（bundle）安装：`package.json` 声明 `dsh.bundle.patch`，`cordis.patch.yml` 插入插件行，`index.js` 在 `apply(ctx)` 中调用 `ctx.skills.registerProvider(...)` 把插件内置 `skills/` 目录的 10 个技能注册到 DSH 技能目录。

### Deepseek Harness 桌面端安装

1. `npm run build:plugin`，确认 `dist/plugins/deepseek-harness/snail-vibecoding/` 已生成；
2. 打开 Deepseek Harness Desktop → **Plugins → Add plugin**；
3. 选择插件目录：`<本仓库>/dist/plugins/deepseek-harness/snail-vibecoding`（包含 `package.json` 与 `cordis.patch.yml` 的目录，**选择 `snail-vibecoding` 这一层**）；
4. 在插件列表中确认 **SnailFlow · 蜗牛智研** 已安装并启用；
5. 新开会话，在 `/` 面板确认 10 个技能已加载。

### 备用方式：仅手动拷贝技能（不使用插件）

把 `snail-vibecoding/skills/*` 拷贝到目标项目 `<目标项目>/.agents/skills/`（跨工具通用）或 `<目标项目>/.dsh/skills/`（Harness 原生），也可拷贝到用户级 `~/.agents/skills/` 或 `~/.dsh/skills/`；不要同时维护同名副本。

### 使用方式

插件注册的 10 个技能可自动触发（模型按 `description` 选择），也可在对话框输入 `/` 选择或直接输入 `/skill-name` 手动调用：

- **完整研发串行流水线**：`/pipeline <需求描述或需求编号>`（输入需求后由总控 Agent 按 L1 自动编排阶段 / 评审子 Agent；工具映射与限制见 `pipeline` 技能 `references/host-profile.md`；支持 `resume / status / next / rework <需求编号>`）；
- 熟悉整个项目：`/project-onboarding 整个项目`；
- 熟悉模块 / 业务功能：`/module-onboarding auth`；
- 分析需求：`/requirement-analysis REQ-20261214-01 订单导出`；
- 设计技术方案：`/technical-design REQ-20261214-01 订单导出`；
- 设计需求原型：`/prototype-design REQ-20261214-01 订单导出`；
- 实现代码：`/development docs/snail-vibecoding/REQ-20261214-01/03-technical-design/REQ-20261214-01-订单导出.md`；
- 编写测试用例 / 执行测试：`/testing REQ-20261214-01 订单导出`；
- 交付：`/delivery REQ-20261214-01 订单导出`；
- 审核上游产出物：**新开会话**，输入 `/gate-review docs/snail-vibecoding/REQ-20261214-01/02-requirement-analysis/REQ-20261214-01-订单导出.md` 或 `/gate-review 代码 REQ-20261214-01 <基线 commit..目标 commit>`。
