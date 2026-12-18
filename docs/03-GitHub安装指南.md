# 03 · GitHub 安装指南（桌面端）

> - 2026-12-17 新增完整研发串行流水线（v0.16.0）并同步 GitHub 分发产物：插件描述更新、10 技能 / 10 命令、Qoder CN ZIP 更新为 `snail-vibecoding-0.16.0.zip`。
> 用途：说明如何直接通过 GitHub 仓库安装 snail-vibecoding 平台插件（桌面端，当前不含各工具 CLI）。
> 状态：已生效（对应插件版本 `1.2.0`（2026-12-18 产出物文档内容与版式规范，并保留决策边界与审核留痕、命令 + 需求编号直达定位）；GitHub 分发产物由脚本生成并入库，见第六节；各工具 GitHub 安装方式已于 2026-12-18 由用户验证通过）。
> **变更记录**：
> - 2026-12-17 新建：核实四款桌面端工具的 GitHub 安装支持，新增 GitHub 分发产物（`plugins/`、根 `marketplace.json`、`.agents/plugins/marketplace.json`、`deepseek-harness/index.json`）、构建脚本 `scripts/build-github.mjs` 与 GitHub Actions 索引更新流程
> - 2026-12-17 插件品牌焕新为 **SnailFlow · 蜗牛智研**，同步索引标题 / 描述、marketplace 展示名与下载示例版本 `0.15.5`
> - 2026-12-17 `core/skills/` 定版并重建插件与 GitHub 分发产物；下载示例版本更新为 `0.15.6`
> - 2026-12-17 `core/templates/` 模板资产收口并重建插件与 GitHub 分发产物；下载示例版本更新为 `0.15.7`
> - 2026-12-17 产出物目录与命名规则调整并重建插件与 GitHub 分发产物；下载示例版本更新为 `0.15.8`
> - 2026-12-17 并行子 Agent 执行约定落地并重建插件与 GitHub 分发产物；下载示例版本更新为 `0.15.9`
> - 2026-12-18 更新 Codex 桌面端 GitHub 仓库 marketplace 安装步骤：按桌面端实际入口 Plugins → Add → Add plugin marketplace，Source 填仓库 URL、Git ref 填 `main`、Sparse paths 分两行填 `.agents/plugins` 与 `plugins/codex`（实测安装成功）；补充 GitHub 网络连接重置时改用本地仓库目录作为 Source 的备用方式
> - 2026-12-18 明确 Deepseek Harness GitHub 安装只能通过自定义插件索引的完整 `deepseek-harness/index.json` URL（Discover → 添加索引源）；`Plugins → Add plugin` 弹窗不接受 raw 地址或仓库子目录，并修正“Git 仓库地址作为索引源”的错误说明
> - 2026-12-18 用户实测通过：Deepseek Harness 桌面端按第三节自定义插件索引方式从 GitHub 安装 `snail-vibecoding` 成功
> - 2026-12-18 用户确认：ZCode / Deepseek Harness / Qoder CN / Codex 的插件安装方式（含本指南 GitHub 安装方式）均已验证通过；插件内行为仍待按验收指南人工确认
> - 2026-12-18 项目大版本定版：项目 / 插件版本升级至 `1.0.0`，重新生成并同步 GitHub 分发产物（Qoder CN ZIP 为 `snail-vibecoding-1.0.0.zip`）
> - 2026-12-18 修复 GitHub Actions Verify 跨平台构建失败：项目 / 插件版本升级至 `1.0.1`，插件构建统一 LF 换行并新增 `.gitattributes`，重新生成并同步 GitHub 分发产物（Qoder CN ZIP 为 `snail-vibecoding-1.0.1.zip`）
> - 2026-12-18 父子需求目录规则调整：项目 / 插件版本升级至 `1.0.2`（父 / 子需求共用父需求编号目录、子需求不新建文件夹，需求 ID / 文档文件名以 `-01/-02` 标识），重新生成并同步 GitHub 分发产物（Qoder CN ZIP 为 `snail-vibecoding-1.0.2.zip`）
> - 2026-12-18 命令 + 需求编号直达定位：项目 / 插件版本升级至 `1.0.3`（03~08 链路支持命令 + 需求编号按固定路径直接定位目标文档），重新生成并同步 GitHub 分发产物（Qoder CN ZIP 为 `snail-vibecoding-1.0.3.zip`）
> - 2026-12-18 决策边界与审核留痕：项目 / 插件版本升级至 `1.1.0`（R / D / H 决策边界、自检不留痕、08 唯一正式审核留痕），重新生成并同步 GitHub 分发产物（Qoder CN ZIP 为 `snail-vibecoding-1.1.0.zip`）
> - 2026-12-18 产出物文档内容与版式规范：项目 / 插件版本升级至 `1.2.0`（只写最终内容、不写过程 / 候选对比 / 未选方案；代码围栏、引用块、少用非对比表格），重新生成并同步 GitHub 分发产物（Qoder CN ZIP 为 `snail-vibecoding-1.2.0.zip`）

---

## 一、支持情况总览

| 工具 | 桌面端是否支持通过 GitHub 安装 | GitHub 安装方式 | 本仓库产物入口 |
| --- | --- | --- | --- |
| ZCode | ✅ 支持 | **GitHub 仓库作为本地 marketplace**：添加 GitHub 仓库 `WilliamWangmy/snail-platform-vibecoding`（根目录 `marketplace.json` 的 `source` 指向仓库内插件目录） | 根 `marketplace.json` → `plugins/zcode/snail-vibecoding/` |
| Deepseek Harness | ✅ 支持 | **GitHub 插件索引**：桌面端 Discover 添加索引源 URL（`deepseek-harness/index.json`），索引内 `source` 指向 GitHub 仓库 commit + 插件目录 | `deepseek-harness/index.json` → `plugins/deepseek-harness/snail-vibecoding/` |
| Qoder CN | ❌ 桌面端不支持直接 GitHub / Git URL 安装插件 | 桌面端插件导入只接受**本地 ZIP**；从 GitHub 下载 `plugins/qoder/snail-vibecoding-<版本>.zip` 后通过「导入插件」安装 | `plugins/qoder/snail-vibecoding-<版本>.zip` |
| Codex | ✅ 支持（桌面端 `Add plugin marketplace`） | **GitHub 仓库作为本地 marketplace**：Plugins → Add → Add plugin marketplace，Source 填仓库 URL `https://github.com/WilliamWangmy/snail-platform-vibecoding`，Git ref 填 `main`，Sparse paths 分两行填 `.agents/plugins` 与 `plugins/codex`（根目录 `.agents/plugins/marketplace.json` 指向仓库内插件目录） | `.agents/plugins/marketplace.json` → `plugins/codex/snail-vibecoding/` |

> 说明：Deepseek Harness 索引地址为 HTTPS `raw.githubusercontent.com`，要求仓库**公开可见**（DSH 索引源不允许携带凭据）。仓库为私有时请改用 [桌面端平台插件安装指南](02-平台插件安装指南.md) 的本地目录方式。
>
> 验证状态：2026-12-18 用户确认四款工具的全部插件安装方式（含本指南 GitHub 安装方式）均已验证通过；插件内行为仍需按 [集成与插件生效验收指南](01-集成与插件生效验收.md) 人工确认。

---

## 二、ZCode（GitHub 仓库 marketplace）

1. 执行 `npm run build:plugin`（仅本地构建；使用 GitHub 安装时无需构建仓库，仓库已包含 `plugins/` 分发产物）。
2. 打开 ZCode 桌面端 → **Plugin Marketplace → Add → Add Plugin Marketplace**。
3. 输入 GitHub 仓库：`WilliamWangmy/snail-platform-vibecoding`（或粘贴仓库 URL）。
4. 确认非官方市场风险提示后完成添加。
5. 在 **Personal → `snail-platform-dev` → `snail-vibecoding` → Install**，确认启用。
6. 在目标项目中新建任务，输入 `/snail-requirement REQ-20261214-01 订单导出` 或要求“按需求分析链路分析订单导出需求”进行验证。

> 本仓库根 `marketplace.json` 的插件 `source` 为 `./plugins/zcode/snail-vibecoding`，本地把仓库根目录作为 marketplace 添加与通过 GitHub 添加行为一致。

---

## 三、Deepseek Harness（GitHub 插件索引）

1. 确保本仓库公开可访问，索引地址为：

   ```text
   https://raw.githubusercontent.com/WilliamWangmy/snail-platform-vibecoding/main/deepseek-harness/index.json
   ```

2. 打开 Deepseek Harness 桌面端 → **设置 → 插件 → 实验性插件**，开启 **自定义插件索引 / Custom plugin indexes**。
3. 进入插件页的 **发现 / Discover** 标签 → **添加索引源 / Add index source**，粘贴上述索引 URL。
4. 在发现列表中找到 `snail-vibecoding`（蜗牛智研），点击安装并核对来源确认框中的 Git 仓库、commit 与目录：`plugins/deepseek-harness/snail-vibecoding`。
5. 重启 Deepseek Harness 或新开会话，在 `/` 面板确认 10 个技能，输入 `/requirement-analysis REQ-20261214-01 订单导出` 验证。

> 2026-12-18 实测：按上述自定义插件索引方式从 GitHub 安装 `snail-vibecoding` 已通过。

> 索引中的 `source.commit` 由 `.github/workflows/update-dsh-index.yml` 在插件变更推送后自动更新为包含 `plugins/deepseek-harness` 的 commit。
>
> 注意区分两种入口：GitHub 安装必须走上述 **发现 / Discover → 添加索引源**，索引地址必须是完整的 `https://raw.githubusercontent.com/WilliamWangmy/snail-platform-vibecoding/main/deepseek-harness/index.json`；不要只在仓库根地址后填 `/main`，也不要把该地址填入 **Plugins → Add plugin** 弹窗。`Add plugin` 只接受 npm 包名、仓库根含 `package.json` 的 Git 仓库 / tarball 或本地插件目录，而本仓库是 monorepo，Deepseek Harness 插件位于 `plugins/deepseek-harness/snail-vibecoding/` 子目录（仓库根没有 `dsh.bundle`）；在 `Add plugin` 填 raw 地址或仓库根 URL 会报 `无法识别这个包名或地址：a URL must point at a git repository or a tarball` 或无法识别为插件。本地离线安装请改用 [桌面端平台插件安装指南](02-平台插件安装指南.md) 第三节方式 A 的本地目录。

---

## 四、Qoder CN（GitHub 下载 ZIP 后桌面端导入）

Qoder CN 桌面端插件导入只接受单个 ZIP，不支持 GitHub / Git URL 直接安装（当前不使用 CLI）。通过 GitHub 安装的步骤如下：

1. 在 GitHub 仓库 `WilliamWangmy/snail-platform-vibecoding` 中下载最新版本插件包：`plugins/qoder/snail-vibecoding-<版本>.zip`（例如 `snail-vibecoding-1.2.0.zip`）。
2. 打开 Qoder CN → **扩展 → 插件 → 添加插件 → 导入插件**。
3. 选择下载的 ZIP（不能投递文件夹，也不能一次提交多个安装包）。
4. 核对包内 10 个技能 / 10 个命令，安装并在 **已安装** 中确认启用。
5. 新开会话，在 `/` 面板确认插件提供的技能 / 命令可用。

> 也可不使用插件，直接把 GitHub 仓库中的 `plugins/qoder/snail-vibecoding/skills/*` 与 `commands/*.md` 拷贝到项目 `.qoder/skills/`、`.qoder/commands/` 或用户级 `~/.qoder-cn/skills/`、`~/.qoder-cn/commands/`（参考 [桌面端平台插件安装指南](02-平台插件安装指南.md) 第四节）。

---

## 五、Codex（GitHub 仓库 marketplace）

Codex 桌面端通过 **Plugins → Add → Add plugin marketplace**（弹窗标题 `Add plugin marketplace`）把本仓库添加为插件市场：

1. 打开 Codex 桌面端 → **Plugins** → 右上角 **Add** → **Add plugin marketplace**。
2. 按以下内容填写：
   - **Source**：`https://github.com/WilliamWangmy/snail-platform-vibecoding`
   - **Git ref**：`main`
   - **Sparse paths**：分两行填写
     ```text
     .agents/plugins
     plugins/codex
     ```
3. 点击 **Add marketplace**。添加成功后，Plugins 列表出现 marketplace **`snail-platform`（SnailFlow）**。
4. 在 marketplace 中选择 **`snail-vibecoding`**，安装并确认启用。
5. 重启 Codex 桌面端或新开会话，使用 `/skills` 浏览 10 个技能，或输入 `$requirement-analysis REQ-20261214-01 订单导出` 验证（实际名称以 `/skills` 面板为准）。

> `Sparse paths` 必须同时包含 `.agents/plugins`（marketplace 清单 `marketplace.json` 所在目录）与 `plugins/codex`（插件目录），分两行填写；不要只填弹窗示例的 `plugins/codex`，否则会缺少 marketplace 清单或插件目录。若 GitHub 克隆出现 `Connection was reset` 等网络错误，可把 **Source** 改为本地仓库根目录（例如 `D:\workplace\snail-platform-vibecoding`），**Git ref** 与 **Sparse paths** 留空后重试；本地目录需包含根 `.agents/plugins/marketplace.json` 与 `plugins/codex/snail-vibecoding/`。若客户端没有该弹窗入口，可继续使用 [桌面端平台插件安装指南](02-平台插件安装指南.md) 第五节的项目级 / 个人级本地 marketplace 文件方式。

---

## 六、GitHub 分发产物与维护方式

### 1. 入库产物

```text
marketplace.json                          # ZCode marketplace（source: ./plugins/zcode/snail-vibecoding）
.agents/plugins/marketplace.json          # Codex 仓库 marketplace（source: ./plugins/codex/snail-vibecoding）
plugins/
├── zcode/snail-vibecoding/               # ZCode 插件
├── codex/snail-vibecoding/               # Codex 插件
├── codex/marketplace-personal.json       # Codex 个人级 marketplace 模板
├── deepseek-harness/snail-vibecoding/    # Deepseek Harness 本地目录插件 / Git index source 目录
├── qoder/snail-vibecoding-<版本>.zip     # Qoder CN 桌面端导入 ZIP
└── README.md
deepseek-harness/index.json               # Deepseek Harness 插件索引（format 1）
```

以上均为**生成物**，由 `npm run build:github` 从 `core/` 与 `adapters/` 生成后入库，**禁止手工修改**。

### 2. 维护流程（修改平台内容后）

1. 修改 `core/` 或 `adapters/`，按根 README「版本号迭代规则」递增 `package.json` 版本号。
2. 执行：

   ```bash
   npm run build:github
   ```

   该命令会先构建各工具插件，再同步根 `marketplace.json`、`.agents/plugins/marketplace.json`、`plugins/` 与 `deepseek-harness/index.json`。
3. 提交并推送 `main`（包含 `plugins/`、根 marketplace 文件与 `deepseek-harness/index.json`）。
4. GitHub Actions：
   - `.github/workflows/update-dsh-index.yml` 会在 `plugins/deepseek-harness/**` 或 `package.json` 变更后，把 `deepseek-harness/index.json` 的 `source.commit` 更新为本次推送的 commit（含插件文件的 commit）并自动提交；
   - `.github/workflows/verify.yml` 运行 `npm test`，其中会校验入库 GitHub 分发产物与当前构建一致。
5. 若未启用 Actions 或分支保护禁止机器人推送：推送后在本地执行下面的命令更新索引并提交：

   ```bash
   npm run build:github -- --index-only --commit "$(git rev-parse HEAD)"
   ```

   > `--commit` 必须指向包含 `plugins/deepseek-harness/snail-vibecoding/` 的 commit（40 位 SHA）；`--timestamp` 可选（默认取该 commit 时间）。

### 3. 校验范围

`npm test` 会校验：

- 根 `marketplace.json` 的 `source` 指向 `./plugins/zcode/snail-vibecoding` 且版本与 manifest 一致；
- `.agents/plugins/marketplace.json` 的 `source.path` 指向 `./plugins/codex/snail-vibecoding`；
- 入库 `plugins/{zcode,codex,deepseek-harness,qoder}` 与当前构建产物逐字节一致（不一致需重新执行 `npm run build:github`）；
- `deepseek-harness/index.json` 的 `format: 1`、插件名、版本、Git 源 URL、commit（40 位十六进制）、插件路径合法，且索引指向的插件目录存在；
- Qoder CN 导入 ZIP 已入库。
