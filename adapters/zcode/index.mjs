#!/usr/bin/env node
/**
 * ZCode 适配器：把 core/ 内容转换为可安装的 ZCode 插件。
 *
 * 产物结构（outDir = dist/plugins/zcode）：
 *   snail-vibecoding/                 <- 插件目录，目录名与 manifest name 必须一致
 *   ├── .zcode-plugin/plugin.json
 *   ├── skills/
 *   │   ├── project-onboarding/       <- 1A 项目概览
 *   │   │   ├── SKILL.md
 *   │   │   └── references/           <- 红线、链路说明、门禁清单、产出物模板
 *   │   ├── module-onboarding/        <- 1B 模块 / 业务功能熟悉
 *   │   │   ├── SKILL.md
 *   │   │   └── references/
 *   │   ├── requirement-analysis/    <- 02 需求分析
 *   │   │   ├── SKILL.md
 *   │   │   └── references/
 *   │   ├── technical-design/        <- 03 技术方案设计
 *   │   │   ├── SKILL.md
 *   │   │   └── references/
 *   │   ├── prototype-design/         <- 04 需求原型设计
 *   │   │   ├── SKILL.md
 *   │   │   └── references/           <- 红线、链路说明、门禁清单、原型说明模板、HTML 原型起步模板
 *   │   ├── development/             <- 05 代码开发
 *   │   │   ├── SKILL.md
 *   │   │   └── references/           <- 红线、链路说明、门禁清单（不产出文档）
 *   │   ├── testing/                 <- 06 测试
 *   │   │   ├── SKILL.md
 *   │   │   └── references/           <- 红线、链路说明、门禁清单、产出物模板
 *   │   ├── delivery/               <- 07 交付
 *   │   │   ├── SKILL.md
 *   │   │   └── references/           <- 红线、链路说明、门禁清单、交付方案模板
 *   │   └── gate-review/             <- 08 审核
 *   │       ├── SKILL.md
 *   │       └── references/           <- 红线、链路说明、通用清单、审核记录模板、01/02/03/04/05/06/07 专属清单、03 技术方案 / 05 代码开发 / 07 交付审核专项清单
 *   ├── commands/
 *   │   ├── snail-onboarding.md
 *   │   ├── snail-module.md
 *   │   ├── snail-requirement.md
 *   │   ├── snail-design.md
 *   │   ├── snail-prototype.md
 *   │   ├── snail-develop.md
 *   │   ├── snail-test.md
 *   │   ├── snail-deliver.md
 *   │   └── snail-review.md
 *   └── README.md
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const adapterRoot = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(adapterRoot, '..', '..');

const PLUGIN_NAME = 'snail-vibecoding';
const PLUGIN_DESCRIPTION =
  '人机协同研发平台：五条红线、独立链路工作流与产出物模板，提供项目概览、模块/业务功能熟悉、需求分析、技术方案设计、需求原型设计、代码开发、测试、交付与独立审核（文档、原型、代码与交付方案）。';

/**
 * 技能定义：每个技能独立目录，references 全部来自 core/（唯一事实源）。
 * from 为相对 core/ 的路径，to 为相对技能 references/ 的路径。
 */
const SKILLS = [
  {
    name: 'project-onboarding',
    description:
      '按 snail-vibecoding 项目熟悉链路快速了解整个项目：产出一份项目概览文档（项目描述、技术栈、项目模块、启动方式），让新手能看懂并启动项目。当用户要求熟悉整个项目、了解技术栈、看顶层模块划分或确认启动方式时使用。',
    template: 'SKILL.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/01-onboarding/README.md', to: 'chain-readme.md' },
      { from: 'chains/01-onboarding/checklist.md', to: 'checklist.md' },
      { from: 'chains/01-onboarding/templates/项目概览.md', to: 'templates/项目概览.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'module-onboarding',
    description:
      '按 snail-vibecoding 模块/业务功能熟悉链路梳理指定对象：定位入口，追调用链与数据流，梳理接口、数据、业务规则与边界风险，产出一份《模块/功能熟悉》文档。当用户要求梳理/熟悉某个具体模块或业务功能（如 auth、订单履约）时使用；熟悉整个项目或技术栈请使用 project-onboarding。',
    template: 'SKILL-module.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/01-onboarding/module-onboarding.md', to: 'chain-readme.md' },
      { from: 'chains/01-onboarding/checklist-module.md', to: 'checklist.md' },
      { from: 'chains/01-onboarding/templates/模块功能熟悉.md', to: 'templates/模块功能熟悉.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'requirement-analysis',
    description:
      '按 snail-vibecoding 需求分析链路分析需求：核对现状、拆解功能/非功能需求与业务规则、按实际需求梳理业务流程与交互过程、在会话中确认业务阻塞项与待确认业务，产出可验收的需求基线与功能用例点。当用户要求分析需求、拆需求、写需求文档或准备技术方案输入时使用。',
    template: 'SKILL-requirement.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/02-requirement-analysis/README.md', to: 'chain-readme.md' },
      { from: 'chains/02-requirement-analysis/checklist.md', to: 'checklist.md' },
      { from: 'chains/02-requirement-analysis/templates/需求分析.md', to: 'templates/需求分析.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'technical-design',
    description:
      '按 snail-vibecoding 技术方案设计链路为指定需求编写技术方案：先校验 02 需求输入准入，再依据官方文档、成熟开源项目与项目源码调研技术，结合项目技术栈和业务产出技术方案；关键结论标注依据编号（源码/官方文档/开源项目/人确认）并在依据清单可回溯；以对话式提问由人拍板技术决策；覆盖功能完整性、可用性、可靠性、安全性等质量属性；最后总结技术方案与产出物路径，由人最终确认是否完成并可回填 02 技术确认。当用户要求做技术方案、技术设计、技术选型或准备需求原型设计 / 代码开发输入时使用。',
    template: 'SKILL-technical-design.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/03-technical-design/README.md', to: 'chain-readme.md' },
      { from: 'chains/03-technical-design/checklist.md', to: 'checklist.md' },
      { from: 'chains/03-technical-design/templates/技术方案.md', to: 'templates/技术方案.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'prototype-design',
    description:
      '按 snail-vibecoding 需求原型设计链路为指定需求设计 HTML 或 Vue 原型：以 02 需求分析 + 03 技术方案（或简单需求描述）为输入，基于 03 技术方案与项目源码 / 配置核实技术栈与 03 未写清细节（技术栈不脱离 03 与项目既有技术栈，不擅自引入未约定依赖）；按复杂度与选型规则用 HTML（单页、零构建可直接打开）或 Vue 工程（沿用项目 Vue 栈；仅 03 与项目均无约定并经人确认时才用 Vue 3 + Vite）实现页面 / 交互 / 状态原型，全部使用静态 mock 数据模拟后端（不发起真实网络请求、不接真实后端）；原型设计过程中凡涉及需要用户确认的地方必须在会话中以对话方式提供问题、2~4 个选项 / 思路 + 建议并允许用户自己输入，人确认后再继续；产出 `04-prototype-design/<需求ID>-<需求名称>/`（一个 HTML 文件或一个 Vue 工程 + 原型目录 README），完成 10 项审核确认、S6 会话总结与最终确认并登记索引 2.6。当用户要求做需求原型、页面原型、Demo（HTML / Vue）或编码前确认页面交互方向时使用。',
    template: 'SKILL-prototype.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/04-prototype-design/README.md', to: 'chain-readme.md' },
      { from: 'chains/04-prototype-design/checklist.md', to: 'checklist.md' },
      { from: 'chains/04-prototype-design/templates/原型说明.md', to: 'templates/原型说明.md' },
      { from: 'chains/04-prototype-design/templates/HTML原型.html', to: 'templates/HTML原型.html' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'development',
    description:
      '按 snail-vibecoding 代码开发链路实现需求代码：支持完整 03 技术方案或简单需求描述两种输入，先核对准入与现状并确认实现方案，再按项目编码规范（无规范按通用规范）编码；共享契约改动先全仓检索并形成影响清单交人确认；多语言注释完善精简（每个类/方法/函数/字段，不得只有文件头注释）；同域重复逻辑 2 处及以上提取复用；按受影响端验证矩阵真实自测（后端编译/测试、前端 typecheck/lint、迁移检查，不得只跑少量纯逻辑单测）；完成人 + AI 代码审核确认与最终确认闭环；代码即产出物，不产出任何文档；项目要求或人指定时可按 08 第三部分独立代码审核。当用户要求按技术方案实现代码、开发功能或写需求代码时使用。',
    template: 'SKILL-development.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/05-development/README.md', to: 'chain-readme.md' },
      { from: 'chains/05-development/checklist.md', to: 'checklist.md' },
    ],
  },
  {
    name: 'testing',
    description:
      '按 snail-vibecoding 测试链路为指定需求设计并执行测试：以 02 需求分析、03 技术方案（父 / 子多文档逐份校验）与 05 代码产出物（代码即产出物、无 05 文档；按代码范围 + 05 会话交付说明 + 08 审核记录如要求）为输入（轻量模式可用 02 或人确认的验收标准 + 05 轻量需求会话确认），先校验准入与版本 / commit / 工作区锚定，再展开三类测试用例——需求实现核对（需求 ↔ 技术方案 ↔ 代码行为）、业务流转与代码缺陷（bug、业务流转正常、业务闭环）、并发 / 压力测试（有并发 / 性能要求时必测，指标缺失须请人确认；三类均含优先级与统计一致）；支持父 / 子测试文档（父文档共享 / 跨端 / 汇总与关联追溯，子文档覆盖各自 FR / UC 并独立完成审核确认，分别登记索引 2.5）；支持「仅产出测试用例（人自行执行，用例经确认交付即 06 完成）」与「授权 AI 执行（人提供环境 / 账号密码 / 操作边界后按用例执行并记录真实结果、缺陷与回归）」两种模式；编写与执行中的争议点以对话方式请人确认；S2 成文登记索引待审核、S6 确认后更新最终状态，产出 06-testing 文档（12 节含第 9 节关联测试文档与追溯）。当用户要求编写测试用例、执行测试、验证需求实现或准备 07 交付时使用。',
    template: 'SKILL-testing.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/06-testing/README.md', to: 'chain-readme.md' },
      { from: 'chains/06-testing/checklist.md', to: 'checklist.md' },
      { from: 'chains/06-testing/templates/测试用例.md', to: 'templates/测试用例.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'delivery',
    description:
      '按 snail-vibecoding 交付链路执行交付：先做 S0 提交前门禁（标准需求 02 需求分析 + 03 技术方案 + 05 代码 + 06 测试用例，简单需求 05 代码 + 06 测试用例，必需产出物齐全且全部通过、06 逐项测试 + 整体测试通过、代码 = 已测试 / 已审核代码；不满足输出《交付拦截清单》并停止，不执行 git / 不生成交付方案 / 不登记索引）；通过后 AI 基于代码、需求、技术方案与测试用例汇总引用编写唯一新写交付物《交付方案》（含引用文档、变更摘要、适用性判定、按需的执行脚本 / 备份 / 部署环境 / 回滚方案 / 生产验证等），人先确认交付方案再确认执行范围（仅提交 / 提交并部署）；执行脚本 / 备份 / 部署环境 / 回滚方案 / 生产验证按需求适用性判定，不适用写原因、不强制（仅提交不要求部署 / 回滚 / 脚本）；提交规范与 MR/PR、默认不自动合并、按需打包 / 部署 / 生产验证 / 回滚、凭据不落盘；S5 10 项人 + AI 审核确认、S6 会话总结与最终确认并登记索引 2.7。当用户要求提交代码、创建 MR/PR、编写交付方案、打包部署或交付上线时使用。',
    template: 'SKILL-delivery.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/07-delivery/README.md', to: 'chain-readme.md' },
      { from: 'chains/07-delivery/checklist.md', to: 'checklist.md' },
      { from: 'chains/07-delivery/templates/交付方案.md', to: 'templates/交付方案.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
    ],
  },
  {
    name: 'gate-review',
    description:
      '按 snail-vibecoding 审核链路对上游产出物（文档、04 需求原型产出物、05 代码开发代码变更或 07 交付方案）执行人 + AI 独立审核：必须站在下一个链路（下游）视角（03 技术方案审核站在 04/05 全栈技术开发视角，04 需求原型审核站在 05 代码开发视角，05 代码开发审核站在 06 测试视角，按业务 / 质量 / 安全三个核心维度，07 交付审核站在上线 / 验收视角），结合项目源码、配置、官方文档、需求方案、原型文件 / 静态 mock 数据、代码 diff、测试、交付方案与执行证据 / 业务，按所属链路专属清单、专项清单、下一个链路视角与 08 通用清单在独立新会话中逐项核查，无法判定或发现问题时对话式向人提供选项/思路，产出审核记录；文档审核在人最终确认通过后反向更新输入文档，需求原型审核 / 代码开发审核 / 交付审核不修改原型 / 代码 / 交付方案与文档、不覆盖链路内确认，人确认通过后更新审核记录并登记索引 2.3。当用户要求审核已产出文档、审核需求原型、审核代码变更、审核交付方案、复核门禁或准备下游输入时使用。',
    template: 'SKILL-review.md',
    references: [
      { from: 'rules/red-lines.md', to: 'red-lines.md' },
      { from: 'chains/08-review/README.md', to: 'chain-readme.md' },
      { from: 'chains/08-review/checklist.md', to: 'checklist.md' },
      { from: 'chains/08-review/templates/审核记录.md', to: 'templates/审核记录.md' },
      { from: 'templates/00-索引.md', to: 'templates/00-索引.md' },
      { from: 'chains/01-onboarding/checklist.md', to: 'checklists/01-onboarding.md' },
      { from: 'chains/01-onboarding/checklist-module.md', to: 'checklists/01-module-onboarding.md' },
      { from: 'chains/02-requirement-analysis/checklist.md', to: 'checklists/02-requirement-analysis.md' },
      { from: 'chains/03-technical-design/checklist.md', to: 'checklists/03-technical-design.md' },
      { from: 'chains/08-review/checklist-technical-design.md', to: 'checklists/03-technical-design-review.md' },
      { from: 'chains/04-prototype-design/checklist.md', to: 'checklists/04-prototype-design.md' },
      { from: 'chains/05-development/checklist.md', to: 'checklists/05-development.md' },
      { from: 'chains/08-review/checklist-code-development.md', to: 'checklists/05-development-review.md' },
      { from: 'chains/06-testing/checklist.md', to: 'checklists/06-testing.md' },
      { from: 'chains/07-delivery/checklist.md', to: 'checklists/07-delivery.md' },
      { from: 'chains/08-review/checklist-delivery.md', to: 'checklists/07-delivery-review.md' },
    ],
  },
];

/** 命令定义：每个命令绑定一个技能。 */
const COMMANDS = [
  { file: 'snail-onboarding.md', template: 'command.md', skill: 'project-onboarding' },
  { file: 'snail-module.md', template: 'command-module.md', skill: 'module-onboarding' },
  { file: 'snail-requirement.md', template: 'command-requirement.md', skill: 'requirement-analysis' },
  { file: 'snail-design.md', template: 'command-design.md', skill: 'technical-design' },
  { file: 'snail-prototype.md', template: 'command-prototype.md', skill: 'prototype-design' },
  { file: 'snail-develop.md', template: 'command-develop.md', skill: 'development' },
  { file: 'snail-test.md', template: 'command-test.md', skill: 'testing' },
  { file: 'snail-deliver.md', template: 'command-deliver.md', skill: 'delivery' },
  { file: 'snail-review.md', template: 'command-review.md', skill: 'gate-review' },
];

function readText(path) {
  return readFileSync(path, 'utf8');
}

function render(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in values)) {
      throw new Error(`模板占位符未提供值：${match}`);
    }
    return values[key];
  });
}

function copyRequired(source, target) {
  if (!existsSync(source)) {
    throw new Error(`缺少核心内容：${source}`);
  }
  cpSync(source, target, { recursive: true });
}

export async function build({ coreDir, outDir, log }) {
  const pkg = JSON.parse(readText(join(repoRoot, 'package.json')));
  const version = pkg.version;

  // 插件目录名必须与 manifest name 一致
  const pluginDir = join(outDir, PLUGIN_NAME);
  const manifestDir = join(pluginDir, '.zcode-plugin');
  const commandsDir = join(pluginDir, 'commands');
  const templatesRoot = join(adapterRoot, 'templates');

  mkdirSync(manifestDir, { recursive: true });
  mkdirSync(commandsDir, { recursive: true });

  // 1. manifest
  const manifest = {
    name: PLUGIN_NAME,
    version,
    description: PLUGIN_DESCRIPTION,
    author: { name: 'snail-platform-vibecoding' },
    license: 'MIT',
    skills: 'skills',
    commands: 'commands',
  };
  writeFileSync(join(manifestDir, 'plugin.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  log(`manifest：${PLUGIN_NAME}@${version}`);

  // 2. 技能：复制 core/ 引用内容，再渲染工具格式的 SKILL.md
  for (const skill of SKILLS) {
    const skillDir = join(pluginDir, 'skills', skill.name);
    const refsDir = join(skillDir, 'references');
    mkdirSync(join(refsDir, 'templates'), { recursive: true });

    for (const ref of skill.references) {
      copyRequired(join(coreDir, ref.from), join(refsDir, ref.to));
    }

    writeFileSync(
      join(skillDir, 'SKILL.md'),
      render(readText(join(templatesRoot, skill.template)), {
        PLUGIN_NAME,
        PLUGIN_DESCRIPTION,
        VERSION: version,
        SKILL_NAME: skill.name,
        SKILL_DESCRIPTION: skill.description,
      }),
    );
    log(`技能：${skill.name}`);
  }

  // 3. 命令：每个命令绑定一个技能
  for (const command of COMMANDS) {
    writeFileSync(
      join(commandsDir, command.file),
      render(readText(join(templatesRoot, command.template)), {
        PLUGIN_NAME,
        PLUGIN_DESCRIPTION,
        VERSION: version,
        SKILL_NAME: command.skill,
      }),
    );
    log(`命令：/${command.file.replace(/\.md$/, '')}`);
  }

  // 4. 插件说明
  writeFileSync(
    join(pluginDir, 'README.md'),
    render(readText(join(templatesRoot, 'plugin-readme.md')), {
      PLUGIN_NAME,
      PLUGIN_DESCRIPTION,
      VERSION: version,
    }),
  );

  log(`插件目录：${pluginDir}`);
}
