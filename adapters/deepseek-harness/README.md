# Deepseek Harness 适配器

> 状态：**已实现**（结构校验与插件入口功能测试通过；本地目录插件 / GitHub 插件索引 / 手动拷贝技能等插件安装方式已于 2026-12-18 由用户验证通过；会话内实际加载技能与行为仍需按验收指南人工确认）

## 官方规范依据

- 打包与安装插件（bundle / profile / 本地目录安装）：<https://deepseek-harness.github.io/deepseek-harness/develop/basic/publish>
- Skills 子系统参考（技能发现、provider 契约）：<https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/skills.md>
- 插件市场指南：<https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market>
- Deepseek Harness 仓库：<https://github.com/deepseek-ai/deepseek-harness>
- 本机 Deepseek Harness 0.3.0-rc.3 内置文档（`dsh-doc` 的 `host-plugin.md` / `plugin-development.md`）及内置 `@deepseek-ai/dsh-skill-office`、`@deepseek-ai/dsh-skill-badge` 插件实现

核实要点（2026-12-17）：

- DSH 插件（bundle）是普通 npm 包目录：`package.json` 声明 `dsh.bundle.patch`（指向 `cordis.patch.yml`），`cordis.patch.yml` 是顶层 YAML 数组，通过 `- insert:` 插入插件行，行内 `name` 必须等于真实包名；
- 本地目录可直接安装：DSH Desktop **Plugins → Add plugin** 选择插件目录即可（当前安装范围以桌面端为准，不包含 CLI 流程）；
- 技能通过 `ctx.skills.registerProvider(...)` 在插件 `apply(ctx)` 中同步注册：`inject = ['skills']`，provider 提供 `name`、`list(options)` 与 `get(candidate, options)`；内置 `dsh-skill-office` / `dsh-skill-badge` 均采用同一模式；
- 以 `link:` 方式加载的本地插件**不能导入任何 `@deepseek-ai/*`**（宿主包在 app.asar 内），因此入口 `index.js` 只使用 Node.js 内置模块，并自行解析 `SKILL.md` frontmatter；
- 插件展示元数据来自 `locale/*.json` 的 `meta.title` / `meta.description` 与导出的图标 `./icon`；
- 技能来源也支持文件系统根（`.dsh/skills`、`.agents/skills`、用户级目录），优先级为 100~500；本插件提供的技能标记 `source: 'bundled'`、`rank: 600`，项目 / 用户目录下的同名技能会覆盖插件内置技能。

## 产物

`outDir = dist/plugins/deepseek-harness/`：

```text
dist/plugins/deepseek-harness/
├── README.md                           # 产物根说明（生成）
└── snail-vibecoding/                   # 本地目录插件（DSH 中选择此目录安装）
    ├── package.json                    # name / version / dsh.bundle.patch / exports / icon / files
    ├── cordis.patch.yml                # 插入 Host 插件行：id/name = snail-vibecoding
    ├── index.js                        # 导出 name / inject: ['skills'] / apply(ctx)，注册技能提供者
    ├── icon.svg                        # 插件图标（DSH 插件管理展示）
    ├── locale/
    │   ├── en.json                     # meta.title / meta.description（英文）
    │   └── zh.json                     # meta.title / meta.description（中文）
    ├── skills/
    │   ├── project-onboarding/         # 1A 项目概览
    │   │   ├── SKILL.md
    │   │   └── references/
    │   ├── module-onboarding/          # 1B 模块 / 业务功能熟悉
    │   ├── requirement-analysis/       # 02 需求分析
    │   ├── technical-design/           # 03 技术方案设计
    │   ├── prototype-design/           # 04 需求原型设计
    │   ├── development/                # 05 代码开发
    │   ├── testing/                    # 06 测试
    │   ├── delivery/                   # 07 交付
    │   └── gate-review/                # 08 审核
    └── README.md                       # 插件说明 / 安装使用（生成，同时作为插件详情）
```

## 内容映射

| `core/` 内容 / 模板 | 插件产物 |
| --- | --- |
| `rules/red-lines.md` | 十个技能的 `references/red-lines.md` |
| `chains/<链路>/README.md`（01 含 module-onboarding.md） | 对应技能的 `references/chain-readme.md` |
| `chains/<链路>/checklist*.md` | 对应技能的 `references/checklist.md` |
| `chains/<链路>/templates/*` | 对应技能的 `references/templates/*`（05 无模板） |
| `chains/08-review/checklist-*.md` | `gate-review/references/checklists/*` |
| `templates/00-索引.md` | 产出文档类技能的 `references/templates/00-索引.md` |
| `core/skills/<链路>/*.md` | 十个技能的定义（名称 / 描述 / 引用映射 / 正文），由 `adapters/_shared/content.mjs` 渲染为十个技能的 `SKILL.md` |
| `adapters/deepseek-harness/templates/index.js` | 插件入口 `index.js`（技能提供者，自包含、仅 Node 内置模块） |
| `adapters/deepseek-harness/templates/icon.svg` | `icon.svg` |
| `adapters/deepseek-harness/templates/locale-en.json` / `locale-zh.json` | `locale/en.json` / `locale/zh.json` |
| `adapters/deepseek-harness/templates/plugin-readme-usage.md` + `adapters/_shared/templates/plugin-readme.md` | 插件 `README.md` |

## 本地安装（验证用）

> 完整桌面端安装步骤（DSH Desktop Plugins → Add plugin、手动拷贝、验证、更新与卸载）见 [桌面端平台插件安装指南](../../docs/02-平台插件安装指南.md)；GitHub 安装方式（**设置 → 插件 → 实验性插件 → 自定义插件索引 → 发现 / Discover → 添加索引源**，填完整 URL `https://raw.githubusercontent.com/WilliamWangmy/snail-platform-vibecoding/main/deepseek-harness/index.json`）见 [GitHub 安装指南](../../docs/03-GitHub安装指南.md)。
>
> 注意：`Plugins → Add plugin` 弹窗只接受 npm 包名、仓库根含 `package.json` 的 Git 仓库 / tarball 或本地插件目录，**不接受** raw 仓库地址或 monorepo 子目录；本仓库插件在 `plugins/deepseek-harness/snail-vibecoding/` 子目录，GitHub 安装必须走插件索引，本地离线安装使用本地目录。

1. `npm run build:plugin`
2. **Deepseek Harness 桌面端（推荐）**：打开 Deepseek Harness 桌面端 → **Plugins → Add plugin** → 选择 `<本仓库>/dist/plugins/deepseek-harness/snail-vibecoding` → 确认插件已启用；
3. 新开会话，在 `/` 面板确认 10 个技能；输入 `/requirement-analysis REQ-20261214-01 订单导出` 或要求“按需求分析链路分析需求”；
4. 不使用插件时，也可把 `snail-vibecoding/skills/*` 拷贝到目标项目 `.agents/skills/`、`.dsh/skills/` 或用户级 `~/.agents/skills/` / `~/.dsh/skills/` 使用（同一技能只保留一份，不要多处同名）；
5. 行为验收按 [验收指南](../../docs/01-集成与插件生效验收.md) 中的五条红线用例执行。

## 校验

`npm test` 已覆盖：

- 插件结构：`package.json` 的 `name` / `version` / `private` / `type` / `main` / `exports` / `files` / `dsh.bundle.patch` 合法；不声明 `@deepseek-ai/*` 依赖；
- `cordis.patch.yml` 含 `- insert:` 且行 `id` / `name` 均为 `snail-vibecoding`；
- 入口 `index.js` 导出 `apply` / `inject = ['skills']`、调用 `registerProvider`、不导入 `@deepseek-ai/*`；
- `locale/en.json`、`locale/zh.json` 含 `meta.title` / `meta.description`，`icon.svg` 存在；
- 10 个技能目录与 `SKILL.md` frontmatter、`references/` 齐全，红线完整，产物不含本机绝对路径；
- 功能测试：以模拟 Cordis `ctx` 调用 `apply`，验证 provider 返回 9 个候选（`source: bundled`、`rank: 600`、`resourceBase` / `locator` / `path` 合法），且 `get()` 能返回去掉 frontmatter 的技能正文。

真实桌面端安装与运行仍属人工步骤，验证状态记为：

- 已完成：结构校验、插件入口功能测试、全部插件安装方式（本地目录插件、GitHub 插件索引（发现 / Discover → 添加索引源）、手动拷贝技能；2026-12-18 用户验证通过）；
- 未验证：会话内实际加载技能与行为（需新开会话按验收指南人工确认）。

## 注意

- 插件目录名与包名一致（`snail-vibecoding`）；`cordis.patch.yml` 的 `name` 必须与 `package.json` 的 `name` 完全一致。
- 版本取自仓库 `package.json`；内容变更后按根 README「版本号迭代规则」提升版本号并重新构建。
- 所有内容来自 `core/` 与 `adapters/_shared/`、`adapters/deepseek-harness/templates/`，禁止手工修改生成产物。
