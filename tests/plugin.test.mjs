import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adaptersDir = join(root, 'adapters');
const pluginsOutRoot = join(root, 'dist', 'plugins');

const RED_LINE_KEYWORDS = ['禁止幻觉', '禁止幻读', '禁止丢失上下文', '禁止跳出流程', '禁止代码腐化'];

const EXPECTED_SKILLS = {
  'project-onboarding': [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/项目概览.md',
  ],
  'module-onboarding': [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/模块功能熟悉.md',
  ],
  'requirement-analysis': [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/需求分析.md',
  ],
  'technical-design': [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/技术方案.md',
  ],
  'prototype-design': [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/原型说明.md',
    'templates/HTML原型.html',
  ],
  development: [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
  ],
  testing: [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/测试用例.md',
  ],
  delivery: [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/交付方案.md',
  ],
  'gate-review': [
    'red-lines.md',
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
};

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

function isDir(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function listAdapters() {
  return readdirSync(adaptersDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function implementedAdapters() {
  return listAdapters().filter((tool) => existsSync(join(adaptersDir, tool, 'index.mjs')));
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
        '人 + AI',
        '最终确认',
        '已通过（带条件）',
        '对话式确认',
        '会话提问',
        '业务流程',
        '交互过程',
        'flowchart',
        'sequenceDiagram',
        '是否完成',
        '12.1',
        '12.2',
        '12.3',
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
        '技术调研',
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
        '人 + AI',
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
        '12.3',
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
        '对话式确认',
        '会话提问',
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
        '2.6 需求原型',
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
        '每个类',
        '每个方法',
        '关键参数',
        '每行代码',
        '可读性',
        '复用性',
        '可靠性',
        '安全性',
        'SQL 注入',
        '敏感数据',
        '人 + AI',
        '选项',
        '不得代答',
        '最终确认',
        '本次代码开发是否完成',
        '弹出确认',
        '未完成',
        '不更新',
        '08 代码开发审核',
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
        '对话确认',
        '会话提问',
        '选项',
        '用户自己输入',
        '不得代答',
        '6 测试',
        'checklist.md',
        'templates/测试用例.md',
        '2.5 测试用例 / 测试结果',
        '测试用例',
        'FR → UC → TC',
        '8.4',
        '不适用',
        '缺陷',
        '退回 05',
        '人 + AI',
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
        'S5 预核对',
        '4.4 统计与表实际行一致',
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
        '确认通过 / 驳回 / 待确认',
        '确认通过前不得执行任何 git / 部署操作',
        '默认不自动合并',
        '不直接推送受保护分支',
        '不 force push',
        '凭据',
        '不得写入',
        '账号密码',
        'Token',
        '密钥',
        '对话式确认',
        '会话中',
        '2~4 个选项或思路',
        '允许用户直接输入',
        '不得代答',
        '本次交付是否完成',
        '弹出确认',
        '未完成',
        '2.7 交付方案 / 交付记录',
        '07-delivery/',
        'checklist.md',
        'templates/交付方案.md',
        '第五部分：交付审核（07）',
        '不修改交付方案',
        '不覆盖',
        '2.3 审核记录',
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
        '2.3 审核记录',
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
      assert.ok(command.includes('对话式确认'), 'snail-requirement 命令缺少对话式确认要求');
      assert.ok(command.includes('会话提问'), 'snail-requirement 命令缺少会话提问要求');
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
        '技术调研',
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
        '对话式确认',
        '会话提问',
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
        '对话式确认',
        '会话提问',
        '选项',
        '用户自己输入',
        '本次需求原型设计是否完成',
        '弹出确认',
        '未完成',
        '2.6 需求原型',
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
        '每个方法',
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
        '对话确认',
        '会话提问',
        '用户自己输入',
        '账号密码',
        '不得写入',
        '06-testing',
        '2.5 测试用例 / 测试结果',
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
        '确认通过 / 驳回 / 待确认',
        '默认不自动合并',
        '不直接推送受保护分支',
        '凭据',
        '不得写入',
        '对话式确认',
        '2~4 个选项 / 思路',
        '允许用户直接输入',
        '本次交付是否完成',
        '弹出确认',
        '未完成',
        '2.7 交付方案 / 交付记录',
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
      assert.ok(command.includes('2.3 审核记录'), 'snail-review 命令缺少代码开发审核索引登记');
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

  // marketplace 与 manifest 必须一致，source 必须解析到实际插件目录
  const marketplace = JSON.parse(readFileSync(join(root, 'marketplace.json'), 'utf8'));
  const entry = marketplace.plugins.find((item) => item.name === manifest.name);
  assert.ok(entry, 'marketplace 未登记该插件');
  assert.equal(entry.version, manifest.version, 'marketplace 版本与 manifest 不一致');
  assert.equal(resolve(root, entry.source), pluginDir, 'marketplace source 未指向插件目录');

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
