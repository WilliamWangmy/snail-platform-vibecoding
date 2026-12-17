# core/templates/ —— 跨链路通用模板

> 状态：✅ 可用（跨链路通用模板：全局索引 `00-索引.md`、需求索引 `需求目录README.md`）

存放**跨链路通用**的产出物模板；**链路专属模板**放在 `core/chains/<链路>/templates/` 内，不复制到本目录。

## 当前模板

| 模板 | 用途 | 落位与使用方 |
| --- | --- | --- |
| `00-索引.md` | 目标项目全局文档索引：项目信息、需求目录索引、文档地图、2.1~2.7 各链路索引表与维护规则 | 目标项目 `docs/snail-vibecoding/README.md`；由 01 项目熟悉链路首次创建，01~08 各链路按模板维护方式同步更新 |
| `需求目录README.md` | 需求编号目录入口与需求级索引：需求编号、需求名称、需求描述、各链路产出物链接、审核记录、交付包与变更记录 | 目标项目 `docs/snail-vibecoding/<需求编号>/README.md`；由首个产出该需求链路产出物的链路创建（通常为 02），后续链路同步更新；与全局索引两级并存、内容一致 |

## 各链路专属模板索引

| 链路 | 模板位置 | 说明 |
| --- | --- | --- |
| 01 项目熟悉 | `core/chains/01-onboarding/templates/` | `项目概览.md`、`模块功能熟悉.md` |
| 02 需求分析 | `core/chains/02-requirement-analysis/templates/` | `需求分析.md` |
| 03 技术方案设计 | `core/chains/03-technical-design/templates/` | `技术方案.md` |
| 04 需求原型设计 | `core/chains/04-prototype-design/templates/` | `原型说明.md`、`HTML原型.html` |
| 05 代码开发 | 无模板 | 代码即产出物，不产出文档、不更新索引 |
| 06 测试 | `core/chains/06-testing/templates/` | `测试用例.md` |
| 07 交付 | `core/chains/07-delivery/templates/` | `交付方案.md` |
| 08 审核 | `core/chains/08-review/templates/` | `审核记录.md`（按轮生成 `<需求编号>-<审核类型>-第N轮.md`） |

## 约定

- 模板使用 Markdown，含占位符与填写说明；模板本身也是“事实”，产出物依据模板生成，字段不得随意增删；确需调整时修改模板并记录变更。
- **跨链路通用模板准入标准**（满足全部条件才抽取到本目录）：
  1. 至少 2 条链路需要产出**同一种完整产物或结构块**，且字段语义一致；
  2. 抽取后可作为唯一事实源，由相关链路文档 / 模板显式引用，不产生第二份重复副本；
  3. 抽取时同步更新受影响链路模板、技能引用、适配器产物与测试；
  4. 不满足以上条件时，模板保留在对应链路 `templates/` 目录，不强行通用化。
- 本目录内容随 `scripts/build-integration.mjs` 复制到集成包 `.snail-vibecoding/templates/`；技能引用本目录模板时在 `core/skills/<链路>/*.md` 的 `references` 中声明映射。
