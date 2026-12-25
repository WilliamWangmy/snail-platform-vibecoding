# Qoder CN 适配器

> 状态：**已实现**（结构校验与桌面端导入 ZIP 结构校验通过；桌面端导入 ZIP / 手动拷贝等插件安装方式已于 2026-12-18 由用户验证通过；运行行为仍需按验收指南人工确认）
> 当前适配目标为 **Qoder CN 桌面端**（不使用 Qoder IDE 国际版，也不使用 CLI）。

## 官方规范依据

- Qoder CN 插件文档：<https://docs.qoder.cn/qoder/plugins.md>
- Qoder CN Skills 文档：<https://docs.qoder.cn/user-guide/skills.md>
- Qoder CN 内置 `plugin-creator` 技能（插件目录结构与 manifest 规范）

核实要点（2026-12-17）：

- **Qoder CN 桌面端导入插件只接受单个 ZIP 包，不支持直接投递文件夹**；入口为 **扩展 → 插件 → 添加插件 → 导入插件**，ZIP 根目录直接包含 `.qoder-plugin/plugin.json` 与组件目录（`skills/`、`commands/` 等）；
- 插件 manifest 位于 `.qoder-plugin/plugin.json`（**不得放在插件根目录下的其他位置**），仅 `name` 必填，可选 `version`、`displayName`、`description`、`author`、`license`、`keywords` 等；
- 技能 `SKILL.md` frontmatter 必填 `name`（小写字母 / 数字 / 连字符，≤64 字符）与 `description`（≤1024 字符），支持 `references/` 等辅助文件渐进加载；
- 命令为 `commands/*.md`，frontmatter 必填 `description`（`name` 可选，仅作显示名）；**官方文档无 `$ARGUMENTS` 占位符**，命令后附加文本作为补充内容交给模型；
- Qoder CN 桌面端 Skills 路径：用户级 `~/.qoder-cn/skills/{skill-name}/SKILL.md`，项目级 `.qoder/skills/{skill-name}/SKILL.md`，同时自动发现 `.agents/skills`。

## 产物

`outDir = dist/plugins/qoder/`：

```text
dist/plugins/qoder/
├── snail-vibecoding-<版本>.zip        # 桌面端「导入插件」直接选择此 ZIP（根目录含 .qoder-plugin/plugin.json）
└── snail-vibecoding/                  # 插件目录（源码 / 结构校验用）
    ├── .qoder-plugin/plugin.json      # manifest：name/version/displayName/description/...
    ├── README.md                      # 插件说明（生成）
    ├── skills/
    │   ├── project-onboarding/        # 1A 项目概览
    │   │   ├── SKILL.md
    │   │   └── references/
    │   ├── module-onboarding/         # 1B 模块 / 业务功能熟悉
    │   ├── requirement-analysis/      # 02 需求分析
    │   ├── technical-design/          # 03 技术方案设计
    │   ├── prototype-design/          # 04 需求原型设计
    │   ├── development/               # 05 代码开发
    │   ├── testing/                   # 06 测试
    │   ├── delivery/                  # 07 交付
    │   └── gate-review/               # 08 审核
    └── commands/
        ├── snail-onboarding.md
        ├── snail-module.md
        ├── snail-requirement.md
        ├── snail-design.md
        ├── snail-prototype.md
        ├── snail-develop.md
        ├── snail-test.md
        ├── snail-deliver.md
        └── snail-review.md
```

ZIP 包含 `.qoder-plugin/plugin.json`、`skills/`、`commands/`（不含 README 与额外文件），条目使用 UTF-8 文件名、固定时间戳，构建可复现。

## 内容映射

与 ZCode 适配器同源：技能 / 命令定义来自 `core/skills/`，由 `adapters/_shared/content.mjs` 渲染为 Qoder 格式：

| `core/` 内容 | 插件产物 |
| --- | --- |
| `rules/red-lines.md` | 十个技能的 `references/red-lines.md` |
| `chains/<链路>/README.md`（01 含 module-onboarding.md） | 对应技能的 `references/chain-readme.md` |
| `chains/<链路>/checklist*.md` | 对应技能的 `references/checklist.md` |
| `chains/<链路>/templates/*` | 对应技能的 `references/templates/*`（05 无模板） |
| `chains/08-review/checklist-*.md` | `gate-review/references/checklists/*` |
| `templates/00-索引.md` | 产出文档类技能的 `references/templates/00-索引.md` |
| `core/skills/<链路>/*.md` | 十个技能的定义（名称 / 描述 / 引用映射 / 正文），渲染为十个 `SKILL.md` |
| `core/skills/commands/*.md` | 九个 `commands/snail-*.md`（经 Qoder 格式转换：仅保留 `description` frontmatter、替换 `$ARGUMENTS` 为附加文本说明、技能引用写为 `snail-vibecoding:<skill>`） |
| `adapters/_shared/zip.mjs` | `snail-vibecoding-<版本>.zip` 桌面端导入包 |

## 流水线适配（L2 半自动 / L3 人工兜底）

- 插件 `skills/pipeline/references/qoder-agents/` 附带 7 个可直接复制的智能体定义模板：`pipeline-leader.md`、`stage-02.md`、`stage-03.md`、`stage-05.md`、`stage-06.md`、`stage-07.md`、`review-08.md`；
- 在 Qoder CN **设置 → 智能体** 按模板创建 7 个本地智能体并开启「允许指派」（或复制到用户级 `~/.qoder-cn/agents/`，以当前版本实际路径为准）；团队模式可使用 **设置 → 智能体团队**（受 1 负责人 + 1~4 成员上限，VPC 版不支持）；
- 使用 `/snail-pipeline <需求描述或需求编号>`（或选择 `snail-pipeline-leader`）启动；总控通过对话委派阶段角色（仅 §1.5 条件触发时委派 08 独立评审角色），每阶段默认链路内评审 + 下游 S0 消费者验收，并回收结果与待确认事项；不保证原会话恢复、每轮独立评审或严格串行，失败 / 能力不足降级 L3 人工任务卡；
- 详细工具映射、标准操作序列、限制与降级见 `pipeline` 技能 `references/host-profile.md`。

## 桌面端安装（验证用）

> 完整桌面端安装步骤（导入 ZIP、验证、更新与卸载、备用技能拷贝）见 [桌面端平台插件安装指南](../../docs/02-平台插件安装指南.md)；Qoder CN 桌面端不支持直接 GitHub 安装，可从 GitHub 下载 `plugins/qoder/snail-vibecoding-<版本>.zip` 后导入（见 [GitHub 安装指南](../../docs/03-GitHub安装指南.md)）。

1. `npm run build:plugin`，确认 `dist/plugins/qoder/snail-vibecoding-<版本>.zip` 已生成；
2. 打开 Qoder CN → **扩展 → 插件 → 添加插件** → **导入插件**；
3. 选择或拖拽单个 ZIP：`<本仓库>/dist/plugins/qoder/snail-vibecoding-<版本>.zip`（不能投递文件夹）；
4. 核对包内组件（10 个技能 / 10 个命令 / 无外部依赖）后安装，在 **已安装** 中确认插件已启用；
5. 新开会话，在 `/` 面板确认 10 个技能与 10 个命令可用；
6. 不使用插件时，可把 `snail-vibecoding/skills/*` 拷贝到 `<目标项目>/.qoder/skills/`、`~/.qoder-cn/skills/` 或 `.agents/skills/`（仅技能，不含命令）；
7. 行为验收按 [验收指南](../../docs/01-集成与插件生效验收.md) 执行。

## 校验

`npm test` 已覆盖：

- `.qoder-plugin/plugin.json` 存在且 name / version 合法并与 `package.json` 一致，manifest 不在插件根目录；
- 十个技能与十个命令齐全、技能 frontmatter 正确、references 齐全；
- 命令仅有 `description` frontmatter 且不依赖 `$ARGUMENTS`，技能引用限定名正确；
- 桌面端导入 ZIP 存在、可解析、根目录直接含 `.qoder-plugin/plugin.json`，包含全部 10 个技能 `SKILL.md` 与 10 个命令，无多余顶层目录、无本机绝对路径；
- 产物不含本机绝对路径。

真实桌面端导入与运行属于人工步骤，验证状态记为：结构校验与 ZIP 结构校验通过；全部插件安装方式已于 2026-12-18 由用户验证通过；运行行为仍待按验收指南人工确认。

## 注意

- 插件目录名与 manifest `name` 一致（`snail-vibecoding`）。
- 版本取自仓库 `package.json`；内容变更后按根 README「版本号迭代规则」提升版本号并重新构建（ZIP 文件名随版本变化）。
- 所有内容来自 `core/` 与 `adapters/_shared/`，禁止手工修改生成产物。
