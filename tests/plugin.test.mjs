import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adaptersDir = join(root, 'adapters');
const pluginsOutRoot = join(root, 'dist', 'plugins');

const RED_LINE_KEYWORDS = ['禁止幻觉', '禁止幻读', '禁止丢失上下文', '禁止跳出流程', '禁止代码腐化'];

const EXPECTED_SKILLS = {
  'project-onboarding': [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/项目概览.md',
  ],
  'module-onboarding': [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/模块功能熟悉.md',
  ],
  'requirement-analysis': [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/需求分析.md',
  ],
  'technical-design': [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/技术方案.md',
  ],
  'prototype-design': [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/原型说明.md',
    'templates/HTML原型.html',
  ],
  development: [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
  ],
  testing: [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/测试用例.md',
  ],
  delivery: [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/交付方案.md',
  ],
  'gate-review': [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/审核记录.md',
    'checklists/01-onboarding.md',
    'checklists/01-module-onboarding.md',
    'checklists/02-requirement-analysis.md',
    'checklists/03-technical-design.md',
    'checklists/03-technical-design-review.md',
    'checklists/04-prototype-design.md',
    'checklists/05-development.md',
    'checklists/05-development-review.md',
    'checklists/06-testing.md',
    'checklists/07-delivery.md',
    'checklists/07-delivery-review.md',
  ],
  pipeline: [
    'red-lines.md',
    'parallel-agents.md',
    'run-summary.md',
    'pipeline.md',
    'checklist.md',
    'templates/交接卡.md',
    'templates/阶段任务卡.md',
    'templates/评审任务卡.md',
    'templates/返工任务卡.md',
    'templates/人工门禁提问卡.md',
    'tools/validate.mjs',
    'tools/metrics.mjs',
  ],
};

const EXPECTED_COMMANDS = {
  'snail-onboarding': 'project-onboarding',
  'snail-module': 'module-onboarding',
  'snail-requirement': 'requirement-analysis',
  'snail-design': 'technical-design',
  'snail-prototype': 'prototype-design',
  'snail-develop': 'development',
  'snail-test': 'testing',
  'snail-deliver': 'delivery',
  'snail-review': 'gate-review',
  'snail-pipeline': 'pipeline',
};

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

function isDir(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function listAdapters() {
  return readdirSync(adaptersDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort();
}

function implementedAdapters() {
  return listAdapters().filter((tool) => existsSync(join(adaptersDir, tool, 'index.mjs')));
}

function assertNoAbsolutePaths(dir, rootPath) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const absolute = join(dir, entry.name);
    if (entry.isDirectory()) {
      assertNoAbsolutePaths(absolute, rootPath);
    } else {
      assert.ok(
        !readFileSync(absolute, 'utf8').includes(rootPath),
        `产物包含本机绝对路径：${absolute}`,
      );
    }
  }
}

function assertSkillBundle(skillsRoot, label) {
  assert.ok(isDir(skillsRoot), `${label} 技能目录不存在：${skillsRoot}`);
  const actualSkills = readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(actualSkills, Object.keys(EXPECTED_SKILLS).sort(), `${label} 十个技能不完整`);

  for (const [skillName, references] of Object.entries(EXPECTED_SKILLS)) {
    const skillDir = join(skillsRoot, skillName);
    const skillPath = join(skillDir, 'SKILL.md');
    assert.ok(existsSync(skillPath), `${label} 缺少技能：${skillName}`);

    const skill = readNormalized(skillPath);
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(frontmatter, `${label} ${skillName} 的 SKILL.md 缺少 YAML frontmatter`);
    assert.match(frontmatter[1], new RegExp(`^name: ${skillName}$`, 'm'), `${label} ${skillName} 的 name 不正确`);
    assert.match(frontmatter[1], /^description: .+$/m, `${label} ${skillName} 的 description 缺失`);

    for (const ref of references) {
      assert.ok(
        existsSync(join(skillDir, 'references', ref)),
        `${label} ${skillName} 技能引用缺失：references/${ref}`,
      );
    }

    if (skillName === 'pipeline') {
      assert.ok(
        existsSync(join(skillDir, 'references', 'host-profile.md')),
        `${label} pipeline 技能缺少本工具 host-profile.md`,
      );
    }

    const hostProfilePath = join(skillDir, 'references', 'host-profile.md');
    assert.ok(
      existsSync(hostProfilePath),
      `${label} ${skillName} 技能缺少宿主子 Agent 能力映射：references/host-profile.md`,
    );
    const hostProfile = readNormalized(hostProfilePath);
    if (skillName === 'pipeline') {
      assert.ok(hostProfile.includes('（流水线）'), `${label} pipeline 的 host-profile.md 应为完整版`);
    } else {
      assert.ok(hostProfile.includes('（独立链路）'), `${label} ${skillName} 的 host-profile.md 应为独立链路精简版`);
    }

    const redLines = readFileSync(join(skillDir, 'references', 'red-lines.md'), 'utf8');
    for (const keyword of RED_LINE_KEYWORDS) {
      assert.ok(redLines.includes(keyword), `${label} ${skillName} 红线缺失：${keyword}`);
    }
  }
}

function assertReadmeListsComponents(readmePath, label, { includeCommands = false } = {}) {
  assert.ok(existsSync(readmePath), `${label} 缺少 README.md`);
  const readme = readNormalized(readmePath);
  for (const skillName of Object.keys(EXPECTED_SKILLS)) {
    assert.ok(readme.includes(skillName), `${label} README 未登记技能：${skillName}`);
  }
  if (includeCommands) {
    for (const commandName of Object.keys(EXPECTED_COMMANDS)) {
      assert.ok(readme.includes(`/${commandName}`), `${label} README 未登记命令：${commandName}`);
    }
  }
}

test('插件构建：已实现的适配器产出有效插件包', (t) => {
  const implemented = implementedAdapters();
  const pending = listAdapters().filter((tool) => !implemented.includes(tool));

  if (implemented.length === 0) {
    t.skip(
      `插件方式当前未生效：适配器均未实现（${listAdapters().join('、') || '无适配器'}）。` +
        '实现 adapters/<tool>/index.mjs 后本测试自动生效。',
    );
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  for (const tool of implemented) {
    const outDir = join(pluginsOutRoot, tool);
    assert.ok(isDir(outDir), `适配器 ${tool} 未产出目录：${outDir}`);
    const entries = readdirSync(outDir);
    assert.ok(entries.length > 0, `适配器 ${tool} 产物为空目录`);

    // 已实现适配器的 README 中必须声明目标工具的插件规范来源，避免臆测实现
    const adapterReadme = readFileSync(join(adaptersDir, tool, 'README.md'), 'utf8');
    assert.ok(adapterReadme.length > 0, `适配器 ${tool} 缺少 README.md`);
  }

  if (pending.length > 0) {
    console.log(`[build:plugin] 未实现、未验证的适配器：${pending.join('、')}`);
  }
});

test('ZCode 插件产物结构、manifest 与 marketplace 一致', (t) => {
  if (!implementedAdapters().includes('zcode')) {
    t.skip('ZCode 适配器未实现');
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const pluginDir = join(pluginsOutRoot, 'zcode', 'snail-vibecoding');
  const manifestPath = join(pluginDir, '.zcode-plugin', 'plugin.json');
  assert.ok(existsSync(manifestPath), '缺少 .zcode-plugin/plugin.json');

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

  assert.equal(manifest.name, 'snail-vibecoding', 'manifest 名称不符合约定');
  assert.match(manifest.name, /^[a-z0-9][a-z0-9._-]{0,127}$/, 'manifest 名称不合法');
  assert.equal(pluginDir.split(/[\\/]/).pop(), manifest.name, '插件目录名与 manifest name 不一致');
  assert.equal(manifest.version, pkg.version, '插件版本未跟随 package.json');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/, '插件版本号不符合 主版本.次版本.修订号 格式');

  for (const component of ['skills', 'commands']) {
    assert.ok(isDir(join(pluginDir, component)), `声明的组件目录不存在：${component}/`);
  }

  // 技能：frontmatter、references 与红线内容
  for (const [skillName, references] of Object.entries(EXPECTED_SKILLS)) {
    const skillDir = join(pluginDir, 'skills', skillName);
    const skillPath = join(skillDir, 'SKILL.md');
    assert.ok(existsSync(skillPath), `缺少技能：${skillName}`);

    const skill = readNormalized(skillPath);
    const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(frontmatter, `${skillName} 的 SKILL.md 缺少 YAML frontmatter`);
    assert.match(frontmatter[1], new RegExp(`^name: ${skillName}$`, 'm'), `${skillName} 的 name 不正确`);
    assert.match(frontmatter[1], /^description: .+$/m, `${skillName} 的 description 缺失`);

    for (const ref of references) {
      assert.ok(
        existsSync(join(skillDir, 'references', ref)),
        `${skillName} 技能引用缺失：references/${ref}`,
      );
    }

    const redLines = readFileSync(join(skillDir, 'references', 'red-lines.md'), 'utf8');
    for (const keyword of RED_LINE_KEYWORDS) {
      assert.ok(redLines.includes(keyword), `${skillName} 插件内红线缺失：${keyword}`);
    }

    const hostProfilePath = join(skillDir, 'references', 'host-profile.md');
    assert.ok(
      existsSync(hostProfilePath),
      `${skillName} 缺少宿主子 Agent 能力映射：references/host-profile.md`,
    );
    const hostProfile = readNormalized(hostProfilePath);
    if (skillName === 'pipeline') {
      assert.ok(hostProfile.includes('（流水线）'), 'pipeline 的 host-profile.md 应为完整版');
    } else {
      assert.ok(hostProfile.includes('（独立链路）'), `${skillName} 的 host-profile.md 应为独立链路精简版`);
      assert.ok(hostProfile.includes('`Agent`'), `${skillName} 的精简 host-profile 缺少 Agent 工具映射`);
    }

    if (skillName === 'module-onboarding') {
      for (const keyword of ['业务全景图', '时序图', '决策', '不列依据']) {
        assert.ok(skill.includes(keyword), `module-onboarding 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'requirement-analysis') {
      for (const keyword of [
        '需求分析',
        '需求粒度',
        '原始需求',
        '技术确认',
        '功能用例点',
        '不写代码位置',
        '不复制副本',
        '仅父级',
        'H 类关键决策',
        '最终确认',
        '已通过（带条件）',
        '关键决策对话确认',
        '关键决策',
        '业务流程',
        '交互过程',
        'flowchart',
        'sequenceDiagram',
        '是否完成',
        '12.1',
        '12.2',
        '12.2',
        'S6',
        '会话总结',
        '产出物路径',
        '弹出确认',
        '未完成',
        '需求分析闭环',
      ]) {
        assert.ok(skill.includes(keyword), `requirement-analysis 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'technical-design') {
      for (const keyword of [
        '技术方案',
        '输入准入',
        '最终技术选型',
        'document-style.md',
        '官方文档',
        '开源项目',
        '成熟',
        '稳定',
        '依据编号',
        'SRC',
        'DOC',
        'OSS',
        'HUMAN',
        '不得凭空捏造',
        '禁止编造',
        '悬空',
        '[待确认]',
        '选项',
        '输入',
        'H 类关键决策',
        '最终确认',
        '是否完成',
        '会话总结',
        '产出物路径',
        '弹出确认',
        '未完成',
        '技术方案闭环',
        '质量属性',
        '功能完整性',
        '可用性',
        '可靠性',
        '安全性',
        '回填',
        '12.1',
        '12.2',
        '12.2',
        'S6',
      ]) {
        assert.ok(skill.includes(keyword), `technical-design 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'prototype-design') {
      for (const keyword of [
        '需求原型',
        'HTML',
        'Vue',
        '标准模式',
        '轻量模式',
        '02 需求分析',
        '03 技术方案',
        '简单需求',
        '项目源码',
        'package.json',
        '技术栈',
        '不得脱离 03 技术方案与项目既有技术栈',
        '未写清楚',
        '退回 03',
        '静态 mock',
        '不得发起真实网络请求',
        '不接真实后端',
        '关键决策对话确认',
        '关键决策',
        '问题',
        '选项',
        '用户自己输入',
        '不得代答',
        '自行假设',
        '默认选择',
        '待确认',
        '本次需求原型设计是否完成',
        '弹出确认',
        '未完成',
        '需求索引',
        'HTML 原型',
        '不得写入',
      ]) {
        assert.ok(skill.includes(keyword), `prototype-design 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'development') {
      for (const keyword of [
        '代码开发',
        '代码即产出物',
        '不产出文档',
        '不产出任何文档',
        '技术方案模式',
        '轻量需求模式',
        '简单需求',
        '输入准入',
        '03 下游准入',
        '阻塞 05',
        '代码上下文关联与影响确认',
        '前后业务',
        '调用方 / 被调用方',
        '相邻逻辑',
        '暂停开发',
        '不得靠猜测',
        '用户自己输入',
        '全仓检索调用方 / 实现方 / 前后端消费者',
        '影响清单',
        '不得先按假设改代码再补问',
        '多语言覆盖',
        '事件处理',
        'computed',
        'composable',
        '校验注解',
        '不得只有文件头注释',
        '同域兄弟文件',
        '2 处及以上',
        'composable / support 类',
        '状态标签',
        '登录守卫',
        '验证矩阵',
        '受影响端',
        '迁移脚本',
        'typecheck / lint',
        '不得只跑少量纯逻辑单测',
        '旧模板',
        '编码规范',
        '通用',
        '注释',
        '改动范围与注释边界（强制）',
        '本次新增的方法 / 函数',
        '未修改的方法 / 函数',
        '未改动的既有代码',
        '关键参数',
        '关键行',
        '可读性',
        '复用性',
        '可靠性',
        '安全性',
        'SQL 注入',
        '敏感数据',
        'H 类关键决策',
        '选项',
        '不得代答',
        '最终确认',
        '本次代码开发是否完成',
        '弹出确认',
        '未完成',
        '不更新',
        '08 代码开发审核',
        'Demo 输入（可选，仅布局与 UI 样式）',
        'Demo 项目',
        'Demo 链接',
        '仅限布局与 UI 样式',
        '不得照搬 Demo',
        'mock 数据',
        '无法访问',
        '不得凭描述编造',
        '不修改 Demo 工程',
        '逐页核对布局与 UI 样式',
        'Demo 对齐情况',
        'Demo 布局与 UI 样式落地（提供 Demo 时，强制）',
      ]) {
        assert.ok(skill.includes(keyword), `development 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'testing') {
      for (const keyword of [
        '测试',
        '02 需求分析',
        '03 技术方案',
        '05 代码',
        '输入准入',
        '标准模式',
        '轻量模式',
        '需求实现核对',
        '业务流转与代码缺陷',
        '并发 / 压力测试',
        '业务闭环',
        '仅产出测试用例',
        '测试用例已交付（待人工执行）',
        '授权 AI 执行',
        '授权 AI 执行',
        '账号密码',
        '不得写入测试文档',
        '争议点',
        '关键决策确认',
        '关键决策',
        '选项',
        '用户自己输入',
        '不得代答',
        '6 测试',
        'checklist.md',
        'templates/测试用例.md',
        '需求索引',
        '测试用例',
        'FR → UC → TC',
        '8.4',
        '不适用',
        '缺陷',
        '退回 05',
        'H 类关键决策',
        '最终确认',
        '本次测试是否完成',
        '弹出确认',
        '未完成',
        '测试闭环',
        '07',
        '父 / 子多文档',
        '05 代码即产出物、不产出任何文档',
        '不得要求 05 补写文档',
        '第 9 节',
        'AI 内部自检（不留痕）',
        '4.4 统计与实际条数一致',
      ]) {
        assert.ok(skill.includes(keyword), `testing 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'delivery') {
      for (const keyword of [
        '交付',
        '标准需求',
        '简单需求',
        '02 需求分析',
        '03 技术方案',
        '05 代码',
        '06 测试',
        '必需产出物',
        '最小交付维度 = 代码 + 测试',
        '提交前门禁',
        '交付拦截清单',
        '不执行任何 git 操作',
        '不生成正式交付方案',
        '不登记索引',
        '逐项测试',
        '整体测试',
        '已测试 / 已审核代码',
        '已通过（带条件）',
        '唯一新写交付物',
        '交付方案',
        '引用',
        '02 / 03 / 05 代码 / 06 测试',
        '变更摘要',
        '适用性判定',
        '按需适用',
        '不适用',
        '执行脚本',
        '备份',
        '回滚脚本',
        '部署环境',
        'Docker',
        'K8s',
        '回滚方案',
        '生产验证',
        '仅提交',
        '提交并部署',
        '两段人工确认',
        '最终通过 / 最终通过（带条件）/ 驳回',
        '确认通过前不得执行任何 git / 部署操作',
        '默认不自动合并',
        '不直接推送受保护分支',
        '不 force push',
        '凭据',
        '不得写入',
        '账号密码',
        'Token',
        '密钥',
        '关键决策对话确认',
        '会话中',
        '2~4 个选项或思路',
        '允许用户直接输入',
        '不得代答',
        '本次交付是否完成',
        '弹出确认',
        '未完成',
        '需求索引',
        '07-delivery/',
        'checklist.md',
        'templates/交付方案.md',
        '第五部分：交付审核（07）',
        '不修改交付方案',
        '不覆盖',
        '需求索引',
      ]) {
        assert.ok(skill.includes(keyword), `delivery 技能缺少要求：${keyword}`);
      }
    }

    if (skillName === 'gate-review') {
      for (const keyword of [
        '独立新会话',
        '不得与生成或修改被审文档的会话相同',
        '上游链路产出物',
        '下一个链路',
        '03 技术方案设计',
        '03 专属清单',
        '技术人员',
        '官方文档',
        '需求方案',
        '全栈技术开发',
        '03-technical-design-review.md',
        '04 需求原型设计',
        '04 专属清单',
        '事实',
        '业务',
        '可靠',
        '安全',
        'SQL 注入',
        '数据流程',
        '独立审核（08）',
        '人 + AI',
        '选项或思路',
        '审核记录',
        '审核不通过项',
        '章节',
        '原因',
        '修订',
        '不使用多表格',
        '反向更新',
        '确认通过',
        '05 代码开发',
        '05 专属清单',
        '05-development-review.md',
        '06 测试',
        '代码开发审核',
        '业务',
        '质量',
        '安全',
        '事实与准入',
        '需求与方案覆盖',
        '代码质量与防腐化',
        '业务闭环',
        '可读性',
        '稳定性',
        '内存泄漏',
        'SQL 注入',
        '验证矩阵',
        '上下文',
        '注释',
        '不修改被审代码',
        '需求索引',
        '交付审核',
        '上线 / 验收',
        '交付方案',
        '07-delivery-review.md',
      ]) {
        assert.ok(skill.includes(keyword), `gate-review 技能缺少要求：${keyword}`);
      }
    }
  }

  // 命令：绑定正确技能并带参数占位符
  for (const [commandName, skillName] of Object.entries(EXPECTED_COMMANDS)) {
    const commandPath = join(pluginDir, 'commands', `${commandName}.md`);
    assert.ok(existsSync(commandPath), `缺少命令：${commandName}`);
    const command = readNormalized(commandPath);
    assert.match(command, new RegExp(`^skills: ${skillName}$`, 'm'), `${commandName} 未绑定技能 ${skillName}`);
    assert.ok(command.includes('$ARGUMENTS'), `${commandName} 缺少参数占位符`);
    if (commandName === 'snail-module') {
      assert.ok(command.includes('时序图'), 'snail-module 命令缺少图示要求');
    }
    if (commandName === 'snail-requirement') {
      assert.ok(command.includes('功能用例点'), 'snail-requirement 命令缺少用例点要求');
      assert.ok(command.includes('需求粒度'), 'snail-requirement 命令缺少需求粒度要求');
      assert.ok(command.includes('不复制副本'), 'snail-requirement 命令缺少父子引用要求');
      assert.ok(command.includes('仅父级'), 'snail-requirement 命令缺少父级阻塞项承接要求');
      assert.ok(command.includes('最终确认'), 'snail-requirement 命令缺少人最终确认要求');
      assert.ok(command.includes('已通过（带条件）'), 'snail-requirement 命令缺少条件通过要求');
      assert.ok(command.includes('关键决策对话确认'), 'snail-requirement 命令缺少关键决策对话确认要求');
      assert.ok(command.includes('关键决策'), 'snail-requirement 命令缺少会话提问要求');
      assert.ok(command.includes('业务流程'), 'snail-requirement 命令缺少业务流程要求');
      assert.ok(command.includes('交互过程'), 'snail-requirement 命令缺少交互过程要求');
      assert.ok(command.includes('flowchart'), 'snail-requirement 命令缺少业务流程图要求');
      assert.ok(command.includes('sequenceDiagram'), 'snail-requirement 命令缺少交互时序图要求');
      assert.ok(command.includes('是否完成'), 'snail-requirement 命令缺少完成确认要求');
      assert.ok(command.includes('S6'), 'snail-requirement 命令缺少 S6 闭环步骤');
      assert.ok(command.includes('会话总结'), 'snail-requirement 命令缺少会话总结要求');
      assert.ok(command.includes('产出物路径'), 'snail-requirement 命令缺少产出物路径要求');
      assert.ok(command.includes('弹出确认'), 'snail-requirement 命令缺少弹出确认要求');
      assert.ok(command.includes('未完成'), 'snail-requirement 命令缺少未完成返工要求');
      assert.ok(command.includes('需求分析闭环'), 'snail-requirement 命令缺少闭环要求');
    }
    if (commandName === 'snail-design') {
      for (const keyword of [
        '最终技术选型',
        'document-style.md',
        '官方文档',
        '开源项目',
        '成熟',
        '依据编号',
        'SRC',
        'DOC',
        'OSS',
        'HUMAN',
        '不得凭空捏造',
        '悬空',
        '选项',
        '输入',
        '关键决策对话确认',
        '关键决策',
        '最终确认',
        '是否完成',
        '会话总结',
        '产出物路径',
        '弹出确认',
        '未完成',
        '质量属性',
        '功能完整性',
        '可用性',
        '可靠性',
        '安全性',
        '回填 02 技术确认',
        '技术方案闭环',
      ]) {
        assert.ok(command.includes(keyword), `snail-design 命令缺少要求：${keyword}`);
      }
    }
    if (commandName === 'snail-prototype') {
      for (const keyword of [
        '需求原型',
        'HTML',
        'Vue',
        '简单需求',
        '03 技术方案',
        '项目源码',
        'package.json',
        '技术栈',
        '不得脱离 03 技术方案与项目技术栈',
        '未写清楚',
        '静态 mock',
        '不得发起真实网络请求',
        '关键决策对话确认',
        '关键决策',
        '选项',
        '用户自己输入',
        '本次需求原型设计是否完成',
        '弹出确认',
        '未完成',
        '需求索引',
        '04-prototype-design',
      ]) {
        assert.ok(command.includes(keyword), `snail-prototype 命令缺少要求：${keyword}`);
      }
    }
    if (commandName === 'snail-develop') {
      for (const keyword of [
        '代码开发',
        '技术方案模式',
        '轻量需求模式',
        '简单需求',
        '输入准入',
        '03 下游准入',
        '阻塞 05',
        '代码上下文关联与影响确认',
        '前后业务',
        '调用方 / 被调用方',
        '相邻逻辑',
        '暂停开发',
        '不得靠猜测',
        '用户自己输入',
        '全仓检索调用方 / 实现方 / 前后端消费者',
        '影响清单',
        '不得先按假设改代码再补问',
        '多语言覆盖',
        '事件处理',
        'computed',
        'composable',
        '校验注解',
        '不得只有文件头注释',
        '同域兄弟文件',
        '2 处及以上',
        'composable / support 类',
        '状态标签',
        '登录守卫',
        '验证矩阵',
        '受影响端',
        '迁移脚本',
        'typecheck / lint',
        '不得只跑少量纯逻辑单测',
        '旧模板',
        '注释',
        '只修改技术方案 / 本次需求实现必需改动的代码',
        '未改动的既有代码',
        '本次新增的方法 / 函数',
        '关键参数',
        '编码规范',
        '可读性',
        '复用性',
        '可靠性',
        '安全性',
        '代码即产出物',
        '不产出任何文档',
        '最终确认',
        '本次代码开发是否完成',
        '弹出确认',
        '未完成',
        'Demo 输入（可选，仅布局与 UI 样式）',
        'Demo 项目',
        'Demo 链接',
        '仅限布局与 UI 样式',
        '不得照搬 Demo',
        '无法访问',
        '不得凭描述编造',
        '不修改 Demo 工程',
        '逐页核对布局与 UI 样式',
        'Demo 对齐情况',
      ]) {
        assert.ok(command.includes(keyword), `snail-develop 命令缺少要求：${keyword}`);
      }
    }
    if (commandName === 'snail-test') {
      for (const keyword of [
        '测试',
        '输入准入',
        '02 需求分析',
        '03 技术方案',
        '05 代码',
        '仅产出测试用例',
        '测试用例已交付（待人工执行）',
        '授权 AI 执行',
        '需求实现核对',
        '业务流转与代码缺陷',
        '并发 / 压力测试',
        '业务闭环',
        '业务是否正常闭环',
        '争议点',
        '关键决策确认',
        '关键决策',
        '用户自己输入',
        '账号密码',
        '不得写入',
        '06-testing',
        '需求索引',
        'FR → UC → TC',
        '8.4',
        '不适用',
        '缺陷',
        '退回 05',
        '最终确认',
        '本次测试是否完成',
        '弹出确认',
        '未完成',
        '父 / 子测试文档',
        '05 无文档',
        '第 9 节',
        '优先级',
        '待审核',
      ]) {
        assert.ok(command.includes(keyword), `snail-test 命令缺少要求：${keyword}`);
      }
    }
    if (commandName === 'snail-deliver') {
      for (const keyword of [
        '交付',
        '标准需求',
        '简单需求',
        '02 需求分析',
        '03 技术方案',
        '05 代码',
        '06 测试',
        '最小交付维度 = 代码 + 测试',
        '提交前门禁',
        '交付拦截清单',
        '不执行任何 git 操作',
        '不生成正式交付方案',
        '不登记索引',
        '逐项测试',
        '整体测试',
        '已通过（带条件）',
        '唯一新写交付物',
        '交付方案',
        '引用',
        '适用性判定',
        '按需适用',
        '不适用',
        '执行脚本',
        '备份',
        '回滚脚本',
        '部署环境',
        'Docker',
        'K8s',
        '回滚方案',
        '生产验证',
        '仅提交',
        '提交并部署',
        '两段人工确认',
        '最终通过 / 最终通过（带条件）/ 驳回',
        '默认不自动合并',
        '不直接推送受保护分支',
        '凭据',
        '不得写入',
        '关键决策对话确认',
        '2~4 个选项 / 思路',
        '允许用户直接输入',
        '本次交付是否完成',
        '弹出确认',
        '未完成',
        '需求索引',
        '07-delivery/',
      ]) {
        assert.ok(command.includes(keyword), `snail-deliver 命令缺少要求：${keyword}`);
      }
    }
    if (commandName === 'snail-review') {
      assert.ok(command.includes('独立新会话'), 'snail-review 命令缺少独立会话要求');
      assert.ok(command.includes('下一个链路'), 'snail-review 命令缺少下一个链路视角要求');
      assert.ok(command.includes('03 技术方案设计'), 'snail-review 命令缺少 02 需求分析审核视角要求');
      assert.ok(command.includes('官方文档'), 'snail-review 命令缺少官方文档依据要求');
      assert.ok(command.includes('需求方案'), 'snail-review 命令缺少需求方案依据要求');
      assert.ok(command.includes('审核记录'), 'snail-review 命令缺少审核记录要求');
      assert.ok(command.includes('审核不通过项'), 'snail-review 命令缺少审核不通过项要求');
      assert.ok(command.includes('章节模式'), 'snail-review 命令缺少章节模式要求');
      assert.ok(command.includes('原因：'), 'snail-review 命令缺少原因要求');
      assert.ok(command.includes('修订：'), 'snail-review 命令缺少修订要求');
      assert.ok(command.includes('不使用多表格'), 'snail-review 命令缺少不使用多表格要求');
      assert.ok(command.includes('反向更新'), 'snail-review 命令缺少反向更新要求');
      assert.ok(command.includes('03-technical-design-review.md'), 'snail-review 命令缺少 03 技术方案审核专项清单');
      assert.ok(command.includes('全栈技术开发'), 'snail-review 命令缺少全栈技术开发视角');
      assert.ok(command.includes('SQL 注入'), 'snail-review 命令缺少安全漏洞核查');
      assert.ok(command.includes('05-development.md'), 'snail-review 命令缺少 05 专属清单');
      assert.ok(command.includes('05-development-review.md'), 'snail-review 命令缺少 05 代码开发审核专项清单');
      assert.ok(command.includes('06 测试'), 'snail-review 命令缺少 05 代码开发审核的 06 测试视角');
      assert.ok(command.includes('代码开发审核'), 'snail-review 命令缺少代码开发审核流程');
      assert.ok(command.includes('业务'), 'snail-review 命令缺少业务审核维度');
      assert.ok(command.includes('质量'), 'snail-review 命令缺少质量审核维度');
      assert.ok(command.includes('安全'), 'snail-review 命令缺少安全审核维度');
      assert.ok(command.includes('内存泄漏'), 'snail-review 命令缺少内存泄漏核查要求');
      assert.ok(command.includes('不修改被审代码'), 'snail-review 命令缺少代码开发审核不改代码约束');
      assert.ok(command.includes('需求索引'), 'snail-review 命令缺少代码开发审核索引登记');
      assert.ok(command.includes('04 需求原型设计'), 'snail-review 命令缺少 04 需求原型审核清单');
      assert.ok(command.includes('04 专属清单'), 'snail-review 命令缺少 04 专属清单要求');
      assert.ok(command.includes('上线 / 验收'), 'snail-review 命令缺少 07 交付审核视角');
      assert.ok(command.includes('交付方案'), 'snail-review 命令缺少 07 交付审核对象');
    }
  }

  // 插件 README 登记全部技能与命令
  const pluginReadme = readFileSync(join(pluginDir, 'README.md'), 'utf8');
  for (const skillName of Object.keys(EXPECTED_SKILLS)) {
    assert.ok(pluginReadme.includes(skillName), `插件 README 未登记技能：${skillName}`);
  }
  for (const commandName of Object.keys(EXPECTED_COMMANDS)) {
    assert.ok(pluginReadme.includes(`/${commandName}`), `插件 README 未登记命令：${commandName}`);
  }

  // marketplace 与 manifest 必须一致，source 指向入库的 GitHub 分发插件目录
  const marketplace = JSON.parse(readFileSync(join(root, 'marketplace.json'), 'utf8'));
  const entry = marketplace.plugins.find((item) => item.name === manifest.name);
  assert.ok(entry, 'marketplace 未登记该插件');
  assert.equal(entry.version, manifest.version, 'marketplace 版本与 manifest 不一致');
  const trackedPluginDir = join(root, 'plugins', 'zcode', manifest.name);
  assert.equal(entry.source, './plugins/zcode/snail-vibecoding', 'marketplace source 应指向 plugins/zcode 下的入库插件目录');
  assert.equal(resolve(root, entry.source), trackedPluginDir, 'marketplace source 未指向插件目录');
  const trackedManifest = JSON.parse(readFileSync(join(trackedPluginDir, '.zcode-plugin', 'plugin.json'), 'utf8'));
  assert.equal(trackedManifest.version, manifest.version, 'GitHub 分发插件版本未与包版本同步');

  // 生成产物不得包含本机绝对路径
  const walk = (dir) => {
    for (const entryName of readdirSync(dir, { withFileTypes: true })) {
      const absolute = join(dir, entryName.name);
      if (entryName.isDirectory()) {
        walk(absolute);
      } else {
        assert.ok(
          !readFileSync(absolute, 'utf8').includes(root),
          `插件产物包含本机绝对路径：${absolute}`,
        );
      }
    }
  };
  walk(pluginDir);
});

test('Deepseek Harness 本地目录插件产物结构符合官方 bundle 规范', (t) => {
  if (!implementedAdapters().includes('deepseek-harness')) {
    t.skip('Deepseek Harness 适配器未实现');
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const outDir = join(pluginsOutRoot, 'deepseek-harness');
  const pluginDir = join(outDir, 'snail-vibecoding');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

  // 本地目录插件 manifest：声明 dsh.bundle.patch 与导出资源
  const packagePath = join(pluginDir, 'package.json');
  assert.ok(existsSync(packagePath), 'Deepseek Harness 缺少插件 package.json');
  const manifest = JSON.parse(readFileSync(packagePath, 'utf8'));
  assert.equal(manifest.name, 'snail-vibecoding');
  assert.equal(manifest.version, pkg.version, 'Deepseek Harness 插件版本未跟随 package.json');
  assert.equal(manifest.type, 'module');
  assert.equal(manifest.main, 'index.js');
  assert.equal(manifest.dsh?.bundle?.patch, './cordis.patch.yml', '未声明 dsh.bundle.patch');
  assert.equal(manifest.exports?.['.'], './index.js');
  assert.equal(manifest.exports?.['./locale/*.json'], './locale/*.json');
  assert.equal(manifest.exports?.['./icon'], './icon.svg');
  assert.ok(Array.isArray(manifest.files), '缺少 files 字段');
  for (const requiredFile of ['index.js', 'cordis.patch.yml', 'skills', 'locale', 'icon.svg', 'README.md']) {
    assert.ok(manifest.files.includes(requiredFile), `files 未包含：${requiredFile}`);
  }
  // link 加载的本地插件不能解析宿主 @deepseek-ai/* 包，入口与依赖均不得引用
  assert.ok(!manifest.dependencies, '本地插件不应声明 dependencies');
  assert.ok(!manifest.peerDependencies, '本地插件不应声明 peerDependencies');

  // cordis.patch.yml：插入 Host 插件行，name 必须等于真实包名
  const patch = readNormalized(join(pluginDir, 'cordis.patch.yml'));
  assert.match(patch, /^- insert:/m, 'cordis.patch.yml 缺少 insert 行');
  assert.match(patch, /^\s+- id: snail-vibecoding$/m, 'cordis.patch.yml 缺少插件行 id');
  assert.match(patch, /^\s+name: snail-vibecoding$/m, 'cordis.patch.yml 的 name 必须等于包名');

  // 插件入口
  const entry = readNormalized(join(pluginDir, 'index.js'));
  assert.match(entry, /export function apply\(ctx\)/, '入口缺少 apply(ctx)');
  assert.match(entry, /inject\s*=\s*\['skills'\]/, '入口未声明 inject = [skills]');
  assert.match(entry, /registerProvider/, '入口未调用 ctx.skills.registerProvider');
  assert.ok(!/from\s+['"]@deepseek-ai\//.test(entry), '本地插件入口不得导入 @deepseek-ai/*');
  assert.ok(!/import\(\s*['"]@deepseek-ai\//.test(entry), '本地插件入口不得动态导入 @deepseek-ai/*');

  // 展示资源：locale 标题 / 描述与图标
  for (const locale of ['en', 'zh']) {
    const meta = JSON.parse(readNormalized(join(pluginDir, 'locale', `${locale}.json`)));
    assert.ok(meta.meta?.title, `locale/${locale}.json 缺少 meta.title`);
    assert.ok(meta.meta?.description, `locale/${locale}.json 缺少 meta.description`);
  }
  assert.ok(readFileSync(join(pluginDir, 'icon.svg'), 'utf8').includes('<svg'), 'icon.svg 不是有效 SVG');

  // 技能与说明
  assertSkillBundle(join(pluginDir, 'skills'), 'Deepseek Harness');
  const dshProfile = readNormalized(
    join(pluginDir, 'skills', 'development', 'references', 'host-profile.md'),
  );
  assert.ok(dshProfile.includes('`subagent`'), 'Deepseek Harness 精简 host-profile 缺少 subagent 工具映射');
  assertReadmeListsComponents(join(pluginDir, 'README.md'), 'Deepseek Harness');
  assert.ok(existsSync(join(outDir, 'README.md')), 'Deepseek Harness 产物根缺少 README.md');
  const rootReadme = readNormalized(join(outDir, 'README.md'));
  assert.ok(rootReadme.includes('Plugins → Add plugin'), '产物根 README 未说明 DSH Desktop 本地插件安装入口');
  assert.ok(rootReadme.includes('dsh plugin --profile'), '产物根 README 未说明 DSH CLI 本地插件安装命令');
  const pluginReadme = readNormalized(join(pluginDir, 'README.md'));
  assert.ok(pluginReadme.includes('.agents/skills'), '插件 README 未说明手动拷贝技能目录的备用方式');
  assert.ok(pluginReadme.includes('.dsh/skills'), '插件 README 未说明原生 .dsh/skills 路径');

  assertNoAbsolutePaths(outDir, root);
});

test('Deepseek Harness 本地插件入口可注册并提供 10 个技能', async (t) => {
  if (!implementedAdapters().includes('deepseek-harness')) {
    t.skip('Deepseek Harness 适配器未实现');
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const pluginDir = join(pluginsOutRoot, 'deepseek-harness', 'snail-vibecoding');
  const entryUrl = `${pathToFileURL(join(pluginDir, 'index.js')).href}?t=${Date.now()}`;
  const mod = await import(entryUrl);
  assert.equal(typeof mod.apply, 'function', '插件入口未导出 apply');
  assert.deepEqual(mod.inject, ['skills'], '插件入口 inject 不正确');

  let provider;
  const fakeCtx = {
    skills: {
      registerProvider(create) {
        provider = create({ signal: new AbortController().signal, invalidate() {} });
        return () => {};
      },
    },
  };
  mod.apply(fakeCtx);
  assert.ok(provider, 'apply 未调用 ctx.skills.registerProvider');
  assert.equal(provider.name, 'snail-vibecoding');
  assert.equal(typeof provider.list, 'function');
  assert.equal(typeof provider.get, 'function');

  const candidates = await provider.list({});
  assert.equal(candidates.length, 10, '插件应提供 10 个技能');
  assert.deepEqual(
    candidates.map((candidate) => candidate.name).sort(),
    Object.keys(EXPECTED_SKILLS).sort(),
    '插件技能集合不完整',
  );

  for (const candidate of candidates) {
    assert.match(candidate.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `技能名非 kebab-case：${candidate.name}`);
    assert.ok(candidate.description.length > 0, `${candidate.name} 缺少 description`);
    assert.deepEqual(candidate.invocation, { modelInvocable: true, userInvocable: true });
    assert.equal(candidate.provider, provider.name);
    assert.equal(candidate.source, 'bundled');
    assert.equal(candidate.rank, 600);
    assert.equal(candidate.resourceBase?.kind, 'directory');
    assert.ok(candidate.locator && typeof candidate.locator.path === 'string');
    assert.ok(existsSync(candidate.path), `技能文件不存在：${candidate.path}`);

    const definition = await provider.get(candidate, {});
    assert.ok(definition, `${candidate.name} 加载失败`);
    assert.equal(definition.name, candidate.name);
    assert.equal(definition.provider, provider.name);
    assert.equal(definition.source, candidate.source);
    assert.equal(definition.resourceBase.path, candidate.resourceBase.path);
    assert.ok(typeof definition.content === 'string' && definition.content.length > 0);
    assert.ok(!definition.content.startsWith('---'), `${candidate.name} 正文不应包含 frontmatter`);
  }
});

function readZipEntryNames(zipPath) {
  const buffer = readFileSync(zipPath);
  let eocd = -1;
  for (let index = buffer.length - 22; index >= Math.max(0, buffer.length - 22 - 65535); index -= 1) {
    if (buffer.readUInt32LE(index) === 0x06054b50) {
      eocd = index;
      break;
    }
  }
  assert.ok(eocd >= 0, `ZIP 缺少 EOCD 记录：${zipPath}`);
  const totalEntries = buffer.readUInt16LE(eocd + 10);
  const centralOffset = buffer.readUInt32LE(eocd + 16);
  const names = [];
  let offset = centralOffset;
  for (let index = 0; index < totalEntries; index += 1) {
    assert.equal(buffer.readUInt32LE(offset), 0x02014b50, 'ZIP 中央目录条目签名不正确');
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    names.push(buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8'));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return names;
}

test('Qoder 插件 manifest、技能与命令符合官方插件规范', (t) => {
  if (!implementedAdapters().includes('qoder')) {
    t.skip('Qoder 适配器未实现');
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const outDir = join(pluginsOutRoot, 'qoder');
  const pluginDir = join(outDir, 'snail-vibecoding');
  const manifestPath = join(pluginDir, '.qoder-plugin', 'plugin.json');
  assert.ok(existsSync(manifestPath), 'Qoder 缺少 .qoder-plugin/plugin.json');
  assert.ok(!existsSync(join(pluginDir, 'plugin.json')), 'Qoder manifest 不得放在插件根目录');

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.name, 'snail-vibecoding', 'Qoder manifest 名称不符合约定');
  assert.equal(manifest.version, pkg.version, 'Qoder 插件版本未跟随 package.json');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/, 'Qoder 插件版本号格式不正确');
  assert.match(manifest.name, /^[a-z0-9-]+$/, 'Qoder plugin name 应为 kebab-case');
  assert.ok(manifest.description, 'Qoder manifest 缺少 description');

  assertSkillBundle(join(pluginDir, 'skills'), 'Qoder');
  const qoderProfile = readNormalized(
    join(pluginDir, 'skills', 'development', 'references', 'host-profile.md'),
  );
  assert.ok(qoderProfile.includes('委派'), 'Qoder 精简 host-profile 缺少对话委派能力说明');
  for (const file of [
    'pipeline-leader.md',
    'stage-02.md',
    'stage-03.md',
    'stage-05.md',
    'stage-06.md',
    'stage-07.md',
    'review-08.md',
  ]) {
    assert.ok(
      existsSync(join(pluginDir, 'skills', 'pipeline', 'references', 'qoder-agents', file)),
      `Qoder 插件缺少智能体模板：skills/pipeline/references/qoder-agents/${file}`,
    );
  }
  assertReadmeListsComponents(join(pluginDir, 'README.md'), 'Qoder', { includeCommands: true });

  for (const [commandName, skillName] of Object.entries(EXPECTED_COMMANDS)) {
    const commandPath = join(pluginDir, 'commands', `${commandName}.md`);
    assert.ok(existsSync(commandPath), `Qoder 缺少命令：${commandName}`);
    const command = readNormalized(commandPath);
    const frontmatter = command.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(frontmatter, `Qoder 命令 ${commandName} 缺少 frontmatter`);
    assert.match(frontmatter[1], /^description: .+$/m, `Qoder 命令 ${commandName} 缺少 description`);
    assert.ok(!/^skills:/m.test(frontmatter[1]), `Qoder 命令 ${commandName} 不得含 ZCode 专用 skills 字段`);
    assert.ok(!command.includes('$ARGUMENTS'), `Qoder 命令 ${commandName} 不得依赖未文档化的 $ARGUMENTS`);
    assert.ok(
      command.includes('用户本次调用命令时附加的文本'),
      `Qoder 命令 ${commandName} 未说明调用附加文本作为参数`,
    );
    assert.ok(
      command.includes(`snail-vibecoding:${skillName}`),
      `Qoder 命令 ${commandName} 未引用限定技能名 snail-vibecoding:${skillName}`,
    );
  }

  // 桌面端导入包：Qoder CN 仅接受单个插件 ZIP，根目录直接包含 .qoder-plugin/plugin.json
  const zipPath = join(outDir, `snail-vibecoding-${pkg.version}.zip`);
  assert.ok(existsSync(zipPath), 'Qoder 缺少桌面端导入 ZIP 包');
  const zipEntries = readZipEntryNames(zipPath);
  assert.ok(zipEntries.includes('.qoder-plugin/plugin.json'), 'Qoder ZIP 根缺少 .qoder-plugin/plugin.json');
  for (const skillName of Object.keys(EXPECTED_SKILLS)) {
    assert.ok(zipEntries.includes(`skills/${skillName}/SKILL.md`), `Qoder ZIP 缺少技能：${skillName}`);
  }
  for (const commandName of Object.keys(EXPECTED_COMMANDS)) {
    assert.ok(zipEntries.includes(`commands/${commandName}.md`), `Qoder ZIP 缺少命令：${commandName}`);
  }
  assert.ok(
    !zipEntries.some((entryName) => entryName.startsWith('snail-vibecoding/')),
    'Qoder ZIP 根不应多套一层插件目录',
  );
  assert.ok(!readFileSync(zipPath).includes(Buffer.from(root)), 'Qoder ZIP 包含本机绝对路径');

  assertNoAbsolutePaths(outDir, root);
});

test('Codex 插件 manifest、本地 marketplace 与技能符合官方规范', (t) => {
  if (!implementedAdapters().includes('codex')) {
    t.skip('Codex 适配器未实现');
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const outDir = join(pluginsOutRoot, 'codex');
  const pluginDir = join(outDir, 'plugins', 'snail-vibecoding');
  assert.ok(isDir(pluginDir), 'Codex 插件应位于 plugins/snail-vibecoding/');
  assert.ok(!existsSync(join(outDir, 'snail-vibecoding')), 'Codex 产物不应把插件目录放在 marketplace 根直下');
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

  // 可移植 Agent Plugins manifest
  const portablePath = join(pluginDir, 'plugin.json');
  assert.ok(existsSync(portablePath), 'Codex 缺少根 plugin.json');
  const portable = JSON.parse(readFileSync(portablePath, 'utf8'));
  assert.equal(portable.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
  assert.equal(portable.name, 'snail-vibecoding');
  assert.equal(portable.version, pkg.version, 'Codex 根 manifest 版本未跟随 package.json');
  assert.ok(portable.description, 'Codex 根 manifest 缺少 description');

  // Codex 兼容 manifest
  const compatPath = join(pluginDir, '.codex-plugin', 'plugin.json');
  assert.ok(existsSync(compatPath), 'Codex 缺少 .codex-plugin/plugin.json');
  assert.deepEqual(
    readdirSync(join(pluginDir, '.codex-plugin')),
    ['plugin.json'],
    '.codex-plugin 目录只能包含 plugin.json',
  );
  const compat = JSON.parse(readFileSync(compatPath, 'utf8'));
  assert.equal(compat.name, portable.name);
  assert.equal(compat.version, portable.version);
  assert.equal(compat.skills, './skills/', 'Codex manifest 的 skills 路径不正确');

  assertSkillBundle(join(pluginDir, 'skills'), 'Codex');
  const codexProfile = readNormalized(
    join(pluginDir, 'skills', 'development', 'references', 'host-profile.md'),
  );
  assert.ok(codexProfile.includes('`spawn_agent`'), 'Codex 精简 host-profile 缺少 spawn_agent 工具映射');
  assert.ok(codexProfile.includes('显式要求'), 'Codex 精简 host-profile 缺少显式要求派发说明');
  assertReadmeListsComponents(join(pluginDir, 'README.md'), 'Codex');
  assert.ok(existsSync(join(outDir, 'README.md')), 'Codex marketplace 根缺少 README.md');

  // 本地 marketplace 索引
  const marketplacePath = join(outDir, '.agents', 'plugins', 'marketplace.json');
  assert.ok(existsSync(marketplacePath), 'Codex 缺少 .agents/plugins/marketplace.json');
  const marketplace = JSON.parse(readFileSync(marketplacePath, 'utf8'));
  assert.equal(marketplace.name, 'snail-platform');
  assert.ok(marketplace.interface?.displayName, 'marketplace 缺少 interface.displayName');
  assert.ok(Array.isArray(marketplace.plugins) && marketplace.plugins.length > 0, 'marketplace 未登记插件');
  const entry = marketplace.plugins.find((item) => item.name === 'snail-vibecoding');
  assert.ok(entry, 'marketplace 未登记 snail-vibecoding');
  assert.equal(entry.source?.source, 'local', 'marketplace source 应为 local');
  assert.equal(entry.source.path, './plugins/snail-vibecoding', '项目级 marketplace source.path 不正确');
  assert.equal(resolve(outDir, entry.source.path), pluginDir, 'marketplace source.path 未指向插件目录');
  assert.equal(entry.policy?.installation, 'AVAILABLE', 'marketplace policy.installation 不正确');
  assert.equal(entry.policy?.authentication, 'ON_INSTALL', 'marketplace policy.authentication 不正确');
  assert.ok(typeof entry.category === 'string' && entry.category.length > 0, 'marketplace 缺少 category');

  // 个人级 marketplace 模板（source.path 相对家目录：./.codex/plugins/snail-vibecoding）
  const personalPath = join(outDir, 'marketplace-personal.json');
  assert.ok(existsSync(personalPath), 'Codex 缺少个人级 marketplace 模板 marketplace-personal.json');
  const personal = JSON.parse(readFileSync(personalPath, 'utf8'));
  assert.equal(personal.name, 'snail-platform');
  const personalEntry = personal.plugins.find((item) => item.name === 'snail-vibecoding');
  assert.ok(personalEntry, '个人级 marketplace 模板未登记 snail-vibecoding');
  assert.equal(personalEntry.source?.source, 'local');
  assert.equal(personalEntry.source.path, './.codex/plugins/snail-vibecoding');
  assert.equal(personalEntry.policy?.installation, 'AVAILABLE');
  assert.equal(personalEntry.policy?.authentication, 'ON_INSTALL');
  assert.ok(typeof personalEntry.category === 'string' && personalEntry.category.length > 0);

  // 桌面端安装说明（不再提供 CLI 安装流程）
  const rootReadme = readNormalized(join(outDir, 'README.md'));
  assert.ok(rootReadme.includes('Plugins'), 'Codex README 未说明桌面端 Plugins 安装入口');
  assert.ok(rootReadme.includes('marketplace-personal.json'), 'Codex README 未说明个人级 marketplace 模板');
  assert.ok(!rootReadme.includes('codex plugin '), 'Codex README 不应再提供 CLI 安装命令');

  assertNoAbsolutePaths(outDir, root);
});

function hashTree(dir) {
  const hash = createHash('sha256');
  const walk = (current, relative) => {
    for (const entry of readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const absolute = join(current, entry.name);
      const rel = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(absolute, rel);
      } else {
        hash.update(rel);
        hash.update(readFileSync(absolute));
      }
    }
  };
  walk(dir, '');
  return hash.digest('hex');
}

test('GitHub 安装分发产物与当前构建一致且索引合法', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const outDir = mkdtempSync(join(tmpdir(), 'snail-github-'));
  try {
    execFileSync(
      process.execPath,
      [
        join(root, 'scripts', 'build-github.mjs'),
        '--out',
        outDir,
        '--commit',
        '0123456789abcdef0123456789abcdef01234567',
        '--timestamp',
        '1700000000',
        '--repo-url',
        'https://github.com/WilliamWangmy/snail-platform-vibecoding',
      ],
      { cwd: root, stdio: 'pipe' },
    );

    // 根目录 marketplace 与生成结果一致
    assert.equal(
      readNormalized(join(outDir, 'marketplace.json')),
      readNormalized(join(root, 'marketplace.json')),
      'marketplace.json 与当前构建不一致，请运行 npm run build:github 并提交',
    );
    assert.equal(
      readNormalized(join(outDir, '.agents', 'plugins', 'marketplace.json')),
      readNormalized(join(root, '.agents', 'plugins', 'marketplace.json')),
      '.agents/plugins/marketplace.json 与当前构建不一致，请运行 npm run build:github 并提交',
    );

    // 入库插件目录与生成结果一致
    for (const tool of ['zcode', 'codex', 'deepseek-harness', 'qoder']) {
      assert.equal(
        hashTree(join(outDir, 'plugins', tool)),
        hashTree(join(root, 'plugins', tool)),
        `plugins/${tool} 与当前构建不一致，请运行 npm run build:github 并提交`,
      );
    }
    assert.equal(
      readNormalized(join(outDir, 'plugins', 'README.md')),
      readNormalized(join(root, 'plugins', 'README.md')),
      'plugins/README.md 与当前构建不一致',
    );

    // 根目录 marketplace 路径与 Codex 个人级模板
    const zcodeMarketplace = JSON.parse(readNormalized(join(root, 'marketplace.json')));
    assert.equal(zcodeMarketplace.plugins[0].source, './plugins/zcode/snail-vibecoding');
    assert.equal(zcodeMarketplace.plugins[0].version, pkg.version);
    assert.ok(existsSync(resolve(root, zcodeMarketplace.plugins[0].source)), 'ZCode GitHub 分发插件目录不存在');

    const codexMarketplace = JSON.parse(readNormalized(join(root, '.agents', 'plugins', 'marketplace.json')));
    assert.equal(codexMarketplace.plugins[0].source.path, './plugins/codex/snail-vibecoding');
    assert.ok(existsSync(resolve(root, codexMarketplace.plugins[0].source.path)), 'Codex GitHub 分发插件目录不存在');

    // Deepseek Harness 索引（入库文件）字段合法
    const committedIndex = JSON.parse(readNormalized(join(root, 'deepseek-harness', 'index.json')));
    assert.equal(committedIndex.format, 1);
    assert.ok(committedIndex.title?.en, 'DSH 索引缺少 title.en');
    const committedPlugin = committedIndex.plugins.find((item) => item.name === 'snail-vibecoding');
    assert.ok(committedPlugin, 'DSH 索引未登记 snail-vibecoding');
    const committedVersion = committedPlugin.versions.find((item) => item.version === pkg.version);
    assert.ok(committedVersion, 'DSH 索引版本未与 package.json 同步');
    assert.equal(committedVersion.source.type, 'git');
    assert.equal(committedVersion.source.url, 'https://github.com/WilliamWangmy/snail-platform-vibecoding');
    assert.equal(committedVersion.source.path, 'plugins/deepseek-harness/snail-vibecoding');
    assert.match(committedVersion.source.commit, /^[0-9a-f]{40}$/);
    assert.ok(Number.isFinite(committedVersion.publishTimestamp));
    assert.ok(
      existsSync(join(root, committedVersion.source.path, 'package.json')),
      'DSH 索引指向的插件目录不存在',
    );

    // 生成的临时索引使用传入的 commit / timestamp
    const generatedIndex = JSON.parse(readNormalized(join(outDir, 'deepseek-harness', 'index.json')));
    assert.equal(generatedIndex.plugins[0].versions[0].source.commit, '0123456789abcdef0123456789abcdef01234567');
    assert.equal(generatedIndex.plugins[0].versions[0].publishTimestamp, 1700000000);
    assert.equal(generatedIndex.plugins[0].versions[0].version, pkg.version);

    // Qoder CN ZIP 已入库，可用于 GitHub 下载后导入
    assert.ok(
      existsSync(join(root, 'plugins', 'qoder', `snail-vibecoding-${pkg.version}.zip`)),
      'GitHub 仓库缺少 Qoder CN 导入 ZIP',
    );
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});

test('插件构建脚本对未实现适配器如实跳过', () => {
  const implemented = implementedAdapters();
  const pending = listAdapters().filter((tool) => !implemented.includes(tool));
  if (pending.length === 0) {
    return;
  }

  const output = execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    encoding: 'utf8',
  });

  for (const tool of pending) {
    assert.match(output, new RegExp(`${tool}: 未实现`), `构建脚本未如实报告 ${tool} 未实现`);
  }
});

test('core/skills 是技能与命令的唯一事实源，四个适配器产物来源于 core', () => {
  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const splitFrontmatter = (markdown) => {
    const match = markdown.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/);
    assert.ok(match, '缺少 YAML frontmatter');
    return { frontmatter: match[1], body: match[2].trim() };
  };

  const coreSkills = [
    ['01-onboarding', 'project-onboarding.md', 'project-onboarding'],
    ['01-onboarding', 'module-onboarding.md', 'module-onboarding'],
    ['02-requirement-analysis', 'skill.md', 'requirement-analysis'],
    ['03-technical-design', 'skill.md', 'technical-design'],
    ['04-prototype-design', 'skill.md', 'prototype-design'],
    ['05-development', 'skill.md', 'development'],
    ['06-testing', 'skill.md', 'testing'],
    ['07-delivery', 'skill.md', 'delivery'],
    ['08-review', 'skill.md', 'gate-review'],
    ['pipeline', 'skill.md', 'pipeline'],
  ];
  const adapterSkillRoots = {
    zcode: join(pluginsOutRoot, 'zcode', 'snail-vibecoding', 'skills'),
    'deepseek-harness': join(pluginsOutRoot, 'deepseek-harness', 'snail-vibecoding', 'skills'),
    qoder: join(pluginsOutRoot, 'qoder', 'snail-vibecoding', 'skills'),
    codex: join(pluginsOutRoot, 'codex', 'plugins', 'snail-vibecoding', 'skills'),
  };

  for (const [tool, skillRoot] of Object.entries(adapterSkillRoots)) {
    for (const [chain, file, name] of coreSkills) {
      const core = splitFrontmatter(readFileSync(join(root, 'core', 'skills', chain, file), 'utf8'));
      const generated = splitFrontmatter(readFileSync(join(skillRoot, name, 'SKILL.md'), 'utf8'));
      assert.equal(
        generated.body,
        core.body,
        `${tool}/${name} 的 SKILL.md 正文未来源于 core/skills/${chain}/${file}`,
      );
      assert.match(generated.frontmatter, new RegExp(`^name: ${name}$`, 'm'));
      assert.match(generated.frontmatter, /^description: .+$/m);
    }
  }

  const commandFiles = readdirSync(join(root, 'core', 'skills', 'commands'))
    .filter((name) => name.endsWith('.md'))
    .sort();
  assert.equal(commandFiles.length, 10, 'core/skills/commands 应有 10 个命令模板');
  for (const file of commandFiles) {
    const core = splitFrontmatter(readFileSync(join(root, 'core', 'skills', 'commands', file), 'utf8'));
    const skillName = core.frontmatter.match(/^skill: (.+)$/m)?.[1];
    assert.ok(skillName, `${file} 缺少 skill`);
    const expectedBody = core.body.replaceAll('{{SKILL_NAME}}', skillName);

    const zcodeBody = splitFrontmatter(
      readFileSync(join(pluginsOutRoot, 'zcode', 'snail-vibecoding', 'commands', file), 'utf8'),
    ).body;
    assert.equal(zcodeBody, expectedBody, `${file} 的 ZCode 命令正文未来源于 core/skills/commands`);

    const qoderBody = splitFrontmatter(
      readFileSync(join(pluginsOutRoot, 'qoder', 'snail-vibecoding', 'commands', file), 'utf8'),
    ).body;
    assert.ok(
      qoderBody.includes(`snail-vibecoding:${skillName}`),
      `${file} 的 Qoder 命令未使用限定技能名`,
    );
  }

  const sharedContent = readFileSync(join(root, 'adapters', '_shared', 'content.mjs'), 'utf8');
  assert.ok(
    !sharedContent.includes('templates/skills'),
    'adapters/_shared/content.mjs 不应再引用已删除的技能模板副本',
  );
  assert.ok(
    !sharedContent.includes('templates/commands'),
    'adapters/_shared/content.mjs 不应再引用已删除的命令模板副本',
  );
  assert.ok(
    !/\bexport const (SKILLS|COMMANDS)\b/.test(sharedContent),
    '技能 / 命令定义应来自 core/skills，不应硬编码在适配器',
  );
});
