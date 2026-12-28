import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const bundleDir = join(root, 'dist', 'integration', '.snail-vibecoding');

const EXPECTED_CHAINS = [
  '01-onboarding',
  '02-requirement-analysis',
  '03-technical-design',
  '04-prototype-design',
  '05-development',
  '06-testing',
  '07-delivery',
  '08-review',
];

const RED_LINE_KEYWORDS = ['禁止幻觉', '禁止幻读', '禁止丢失上下文', '禁止跳出流程', '禁止代码腐化'];

function runScript(name) {
  execFileSync(process.execPath, [join(root, 'scripts', name)], { cwd: root, stdio: 'pipe' });
}

function isDir(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function listDirs(path) {
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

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

function extractMarkdownBlock(markdown, heading) {
  const start = markdown.indexOf(heading);
  assert.ok(start >= 0, `未找到章节：${heading}`);
  const match = markdown.slice(start).match(/```markdown\n([\s\S]*?)```/);
  assert.ok(match, `章节 ${heading} 后未找到 markdown 代码块`);
  return match[1];
}

test('集成包构建成功且结构完整', () => {
  runScript('build-integration.mjs');

  assert.ok(existsSync(join(bundleDir, 'README.md')), '缺少集成包入口 README.md');
  for (const dir of ['rules', 'chains', 'pipelines', 'skills', 'templates']) {
    assert.ok(isDir(join(bundleDir, dir)), `缺少目录：${dir}/`);
  }

  assert.deepEqual(listDirs(join(bundleDir, 'chains')), EXPECTED_CHAINS, '八条环节目录不完整');
  assert.ok(existsSync(join(bundleDir, 'rules', 'red-lines.md')), '缺少 rules/red-lines.md');
  assert.ok(existsSync(join(bundleDir, 'pipelines', 'full-rd.md')), '缺少 pipelines/full-rd.md');
  assert.ok(existsSync(join(bundleDir, 'pipelines', 'checklist.md')), '缺少 pipelines/checklist.md');
  assert.ok(existsSync(join(bundleDir, 'pipelines', 'templates', '交接卡.md')), '缺少 pipelines/templates/交接卡.md');

  // 01 链路已细化的内容必须随包分发
  const onboarding = join(bundleDir, 'chains', '01-onboarding');
  assert.ok(existsSync(join(onboarding, 'checklist.md')), '缺少 1A 门禁检查清单');
  assert.ok(existsSync(join(onboarding, 'module-onboarding.md')), '缺少 1B 链路定义');
  assert.ok(existsSync(join(onboarding, 'checklist-module.md')), '缺少 1B 门禁检查清单');
  assert.deepEqual(
    readdirSync(join(onboarding, 'templates')).sort(),
    ['模块功能熟悉.md', '项目概览.md'],
    '01 产出物模板不完整',
  );
  assert.ok(existsSync(join(bundleDir, 'templates', '00-索引.md')), '缺少全局索引模板');
});

test('1B 模块/功能熟悉内容随集成包分发', () => {
  const chain = readFileSync(join(bundleDir, 'chains', '01-onboarding', 'module-onboarding.md'), 'utf8');
  assert.ok(chain.includes('details/'), '1B 链路未声明明细文档目录');

  const template = readFileSync(
    join(bundleDir, 'chains', '01-onboarding', 'templates', '模块功能熟悉.md'),
    'utf8',
  );
  assert.ok(template.includes('不列依据'), '1B 模板缺少不列依据规则');
  assert.ok(!template.includes('| 依据 |'), '1B 模板不应包含依据列');
  assert.ok(template.includes('mermaid'), '1B 模板缺少 Mermaid 图示要求');

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求目录索引'), '索引模板缺少需求目录索引');
});

test('02 需求分析内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '02-requirement-analysis');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 02 链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 02 门禁清单');
  assert.ok(existsSync(join(chainDir, 'templates', '需求分析.md')), '缺少 02 需求分析模板');

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  assert.ok(chain.includes('02-requirement-analysis/'), '02 链路未声明产出目录');
  assert.ok(chain.includes('关键决策对话确认'), '02 链路缺少关键决策对话确认');
  assert.ok(chain.includes('业务流程'), '02 链路缺少业务流程要求');
  assert.ok(chain.includes('交互过程'), '02 链路缺少交互过程要求');
  assert.ok(chain.includes('会话总结'), '02 链路缺少会话总结要求');
  assert.ok(chain.includes('产出物路径'), '02 链路缺少产出物路径要求');
  assert.ok(chain.includes('弹出确认'), '02 链路缺少弹出确认要求');
  assert.ok(chain.includes('需求分析闭环'), '02 链路缺少闭环要求');

  const template = readFileSync(join(chainDir, 'templates', '需求分析.md'), 'utf8');
  assert.ok(template.includes('功能用例点'), '02 模板缺少功能用例点');
  assert.ok(template.includes('需求粒度'), '02 模板缺少需求粒度');
  assert.ok(template.includes('关键决策确认与最终确认'), '02 模板缺少人 + AI 审核确认');
  assert.ok(template.includes('业务流程'), '02 模板缺少业务流程');
  assert.ok(template.includes('交互过程'), '02 模板缺少交互过程');
  assert.ok(template.includes('flowchart'), '02 模板缺少业务流程图');
  assert.ok(template.includes('sequenceDiagram'), '02 模板缺少交互时序图');
  assert.ok(template.includes('关键决策确认记录'), '02 模板缺少关键决策确认记录');
  assert.ok(template.includes('本次需求分析是否完成'), '02 模板缺少完成确认');
  assert.ok(template.includes('会话总结摘要'), '02 模板缺少会话总结');
  assert.ok(template.includes('产出物路径（全部）'), '02 模板缺少产出物路径');
  assert.ok(template.includes('未完成内容与返工记录'), '02 模板缺少未完成返工记录');
  assert.ok(template.includes('需求分析闭环'), '02 模板缺少闭环字段');

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求目录索引'), '索引模板缺少 2.2 需求分析文档');
});

test('03 技术方案设计内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '03-technical-design');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 03 链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 03 门禁清单');
  assert.ok(existsSync(join(chainDir, 'templates', '技术方案.md')), '缺少 03 技术方案模板');

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  for (const keyword of [
    '03-technical-design/',
    '输入准入',
    '最终技术选型',
    '官方文档',
    '开源项目',
    '成熟',
    '依据编号',
    'SRC',
    'DOC',
    'OSS',
    'HUMAN',
    '不得凭空捏造',
    '质量属性',
    '功能完整性',
    '可用性',
    '可靠性',
    '安全性',
    '关键决策对话确认',
    '选项',
    '输入',
    '最终确认',
    '本次技术方案设计是否完成',
    '弹出确认',
    '未完成',
    '技术方案闭环',
    '02 技术确认回填',
    '下游准入',
  ]) {
    assert.ok(chain.includes(keyword), `03 链路缺少：${keyword}`);
  }

  const template = readFileSync(join(chainDir, 'templates', '技术方案.md'), 'utf8');
  for (const keyword of [
    '技术方案',
    '最终技术选型与依据',
    '依据清单',
    '质量属性设计',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '未完成内容与返工记录',
    '本次技术方案设计是否完成',
    '不得凭空捏造',
  ]) {
    assert.ok(template.includes(keyword), `03 模板缺少：${keyword}`);
  }

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求目录索引'), '索引模板缺少 2.4 技术方案设计文档');
});

test('04 需求原型设计内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '04-prototype-design');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 04 需求原型设计链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 04 门禁清单');
  assert.deepEqual(
    readdirSync(join(chainDir, 'templates')).sort(),
    ['HTML原型.html', '原型说明.md'].sort(),
    '04 产出物模板不完整',
  );

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  for (const keyword of [
    '04-prototype-design/',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '需求原型设计',
    'HTML',
    'Vue',
    '静态 mock 数据',
    '不发起真实网络请求',
    '不接真实后端',
    '标准模式',
    '轻量模式',
    '输入准入',
    '02 需求分析',
    '03 技术方案',
    '项目源码',
    'package.json',
    '技术栈',
    '不得脱离 03 技术方案与项目既有技术栈',
    '未写清楚',
    '退回 03',
    '简单需求',
    '超范围',
    '阻塞 04',
    '关键决策对话确认',
    '会话提问',
    '问题',
    '选项',
    '用户直接输入',
    '不得代答',
    '本次需求原型设计是否完成',
    '弹出确认',
    '未完成',
    '需求索引',
    'templates/原型说明.md',
    'templates/HTML原型.html',
    'checklist.md',
  ]) {
    assert.ok(chain.includes(keyword), `04 链路缺少：${keyword}`);
  }

  const checklist = readFileSync(join(chainDir, 'checklist.md'), 'utf8');
  const rows = [...checklist.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '04 门禁检查项不是 10 项');
  for (const keyword of [
    '输入准入',
    '形态选型',
    'HTML 形态规范',
    'Vue 形态规范',
    '静态 mock 数据规范',
    '关键决策对话确认',
    '问题',
    '选项',
    '用户自己输入',
    '不得代答',
    '本次需求原型设计是否完成',
    '阻塞 04',
    '需求索引',
  ]) {
    assert.ok(checklist.includes(keyword), `04 门禁清单缺少：${keyword}`);
  }

  const template = readFileSync(join(chainDir, 'templates', '原型说明.md'), 'utf8');
  for (const keyword of [
    '文档元信息',
    '原型形态',
    '形态选型理由',
    '静态 mock',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '本次需求原型设计是否完成',
    '未完成内容与返工记录',
    '需求原型设计闭环',
    '变更记录',
  ]) {
    assert.ok(template.includes(keyword), `04 原型说明模板缺少：${keyword}`);
  }

  const html = readFileSync(join(chainDir, 'templates', 'HTML原型.html'), 'utf8');
  for (const keyword of ['<!DOCTYPE html>', 'MOCK_DATA', '静态 mock', '禁止发起真实网络请求']) {
    assert.ok(html.includes(keyword), `04 HTML 模板缺少：${keyword}`);
  }

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  for (const keyword of ['需求目录索引', '需求编号', '需求描述', '目录结构']) {
    assert.ok(index.includes(keyword), `索引模板缺少需求目录索引内容：${keyword}`);
  }
});

test('05 代码开发内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '05-development');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 05 代码开发链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 05 代码开发门禁清单');
  assert.ok(!existsSync(join(chainDir, 'templates')), '05 代码开发不产出文档，不应分发模板');

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  for (const keyword of [
    '代码即产出物',
    '不产出任何文档',
    '技术方案模式',
    '轻量需求模式',
    '简单需求',
    '03 下游准入',
    '阻塞 05',
    '代码上下文关联与影响确认（强制）',
    '前后业务',
    '调用方 / 被调用方',
    '相邻逻辑',
    '暂停开发',
    '不得靠猜测',
    '全仓检索调用方 / 实现方 / 前后端消费者',
    '影响清单',
    '多语言覆盖',
    '事件处理',
    'computed',
    'composable',
    '不得只有文件头注释',
    '同域兄弟文件',
    '2 处及以上',
    '验证矩阵',
    '受影响端',
    '迁移脚本',
    'typecheck / lint',
    '不得只跑少量纯逻辑单测',
    '旧模板的 `05-development/` 行',
    '项目编码规范',
    '通用编码规范',
    '注释',
    '改动范围与注释边界（强制）',
    '本次新增的方法 / 函数',
    '未改动的既有代码',
    '关键参数',
    '可读性',
    '复用性',
    '可靠性',
    '安全性',
    '本次代码开发是否完成',
    '弹出确认',
    '未完成',
    '第三部分：代码开发审核（05）',
    '不修改代码',
    '不覆盖 05 链路内 S5 自检与 S6 最终确认',
  ]) {
    assert.ok(chain.includes(keyword), `05 链路缺少：${keyword}`);
  }

  const checklist = readFileSync(join(chainDir, 'checklist.md'), 'utf8');
  for (const keyword of ['输入模式', '上下文关联与影响确认', '用户自己输入', '索引口径', '不得只有文件头注释', '改动范围与注释边界（强制）', '同域兄弟文件', '影响清单', '验证矩阵', '受影响端', '迁移脚本', '不得只跑少量纯逻辑单测', '注释', '编码规范', '可读性', '复用性', '可靠性', '安全性', '最终确认', '本次代码开发是否完成', '不产出任何文档', '08 代码开发审核（05）衔接', '不覆盖 05 链路内 S5 自检与 S6 最终确认']) {
    assert.ok(checklist.includes(keyword), `05 门禁清单缺少：${keyword}`);
  }

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求编号') && index.includes('需求描述'), '索引模板缺少需求目录索引字段');
});

test('06 测试内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '06-testing');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 06 测试链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 06 测试门禁清单');
  assert.ok(existsSync(join(chainDir, 'templates', '测试用例.md')), '缺少 06 测试用例模板');

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  for (const keyword of [
    '06-testing/',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '标准模式',
    '轻量模式',
    '输入准入',
    '需求实现核对',
    '业务流转与代码缺陷',
    '业务闭环',
    '并发 / 压力测试',
    '压力测试',
    '指标',
    '仅产出测试用例',
    '测试用例已交付（待人工执行）',
    '授权 AI 执行',
    '账号密码',
    '不得写入',
    '争议点',
    '关键决策对话确认',
    '会话提问',
    '选项',
    '用户自己输入',
    '缺陷',
    '退回 05',
    'S0',
    'S5',
    'S6',
    '本次测试是否完成',
    '弹出确认',
    '未完成',
    '测试闭环',
    '需求索引',
    'templates/测试用例.md',
    'checklist.md',
    '父 / 子需求与多文档规则',
    '05 代码产出物输入口径（05 无文档）',
    '不得要求 05 补写文档',
    '第 9 节',
    'S5 内部自检与 S6 完成判定分离',
  ]) {
    assert.ok(chain.includes(keyword), `06 链路缺少：${keyword}`);
  }

  const template = readFileSync(join(chainDir, 'templates', '测试用例.md'), 'utf8');
  for (const keyword of [
    '文档元信息',
    '需求粒度',
    '父 / 子测试文档',
    '测试依据与范围',
    '测试策略与执行方式',
    '测试环境、测试数据与授权范围',
    '需求实现核对用例',
    '业务流转与代码缺陷用例',
    '并发 / 压力测试用例',
    '用例覆盖对照',
    'FR / UC 覆盖对照',
    '测试执行记录与结果',
    '缺陷清单与退回处理',
    '需求闭环结论与遗留条件',
    '关联测试文档与追溯',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '本次测试是否完成',
    '未完成内容与返工记录',
    '测试用例已交付（待人工执行）',
    '授权 AI 执行',
    '不得写入本文档',
    '优先级',
    'AI 内部自检（不留痕）',
  ]) {
    assert.ok(template.includes(keyword), `06 模板缺少：${keyword}`);
  }

  const checklist = readFileSync(join(chainDir, 'checklist.md'), 'utf8');
  for (const keyword of [
    '输入准入',
    '执行方式与授权范围',
    '需求实现核对',
    '业务流转与业务闭环',
    '代码缺陷与异常边界',
    '并发 / 压力测试',
    '用例可执行性与覆盖对照',
    '争议点关键决策确认',
    '执行真实性与缺陷处置',
    '下游准入',
    '测试用例已交付（待人工执行）',
    '本次测试是否完成',
  ]) {
    assert.ok(checklist.includes(keyword), `06 门禁清单缺少：${keyword}`);
  }

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求编号') && index.includes('需求描述'), '索引模板缺少需求目录索引字段');
});

test('07 交付链路内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '07-delivery');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 07 交付链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 07 交付门禁清单');
  assert.ok(existsSync(join(chainDir, 'templates', '交付方案.md')), '缺少 07 交付方案模板');

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  for (const keyword of [
    '07-delivery/',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '标准需求',
    '简单需求',
    '02 需求分析',
    '03 技术方案',
    '05 代码',
    '06 测试用例',
    '最小交付维度 = 代码 + 测试',
    '提交前门禁',
    '交付拦截清单',
    '不执行任何 git 操作',
    '不生成正式交付方案',
    '不登记索引',
    '逐项测试用例',
    '整体测试结论',
    '唯一新写交付物',
    '交付方案',
    '引用对应的文档',
    '执行脚本',
    '备份',
    '回滚脚本',
    '部署环境',
    'Docker',
    'K8s',
    'Jenkins',
    '回滚方案',
    '生产验证',
    '适用性判定',
    '按需适用',
    '不适用',
    '仅提交',
    '提交并部署',
    '两段人工确认',
    '最终通过 / 最终通过（带条件）/ 驳回',
    '本次交付是否完成',
    '弹出确认',
    '未完成',
    '交付闭环',
    '需求索引',
    'checklist.md',
    'templates/交付方案.md',
  ]) {
    assert.ok(chain.includes(keyword), `07 链路缺少：${keyword}`);
  }

  const template = readFileSync(join(chainDir, 'templates', '交付方案.md'), 'utf8');
  for (const keyword of [
    '文档元信息',
    '需求等级',
    '引用文档与交付产出物校验',
    '交付范围与变更摘要',
    '适用性判定表',
    '部署环境（按需）',
    '执行脚本（按需）',
    '回滚方案（按需）',
    '生产验证（按需）',
    '12.1.1 交付方案确认',
    '12.1.2 执行范围确认',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '本次交付是否完成',
    '未完成内容与返工记录',
    '交付闭环',
  ]) {
    assert.ok(template.includes(keyword), `07 交付方案模板缺少：${keyword}`);
  }

  const checklist = readFileSync(join(chainDir, 'checklist.md'), 'utf8');
  const rows = [...checklist.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '07 门禁检查项不是 10 项');
  for (const keyword of ['需求等级判定', '提交前产出物齐全', '唯一新写交付物', '两段确认', '按需', '仅提交', '提交并部署', '需求索引', '阻塞 07', '不执行任何 git 操作']) {
    assert.ok(checklist.includes(keyword), `07 门禁清单缺少：${keyword}`);
  }

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求编号') && index.includes('需求描述'), '索引模板缺少需求目录索引字段');
});

test('08 审核链路内容随集成包分发', () => {
  const chainDir = join(bundleDir, 'chains', '08-review');
  assert.ok(existsSync(join(chainDir, 'README.md')), '缺少 08 审核链路文档');
  assert.ok(existsSync(join(chainDir, 'checklist.md')), '缺少 08 通用门禁清单');
  assert.ok(existsSync(join(chainDir, 'templates', '审核记录.md')), '缺少 08 审核记录模板');
  assert.ok(
    existsSync(join(chainDir, 'checklist-technical-design.md')),
    '缺少 03 技术方案审核专项清单',
  );
  assert.ok(
    existsSync(join(chainDir, 'checklist-code-development.md')),
    '缺少 05 代码开发审核专项清单',
  );
  assert.ok(
    existsSync(join(chainDir, 'checklist-delivery.md')),
    '缺少 07 交付审核专项清单',
  );

  const chain = readFileSync(join(chainDir, 'README.md'), 'utf8');
  assert.ok(chain.includes('08-review/'), '08 链路未声明审核记录目录');
  assert.ok(chain.includes('独立新会话'), '08 链路缺少独立新会话约束');
  assert.ok(chain.includes('下一个链路'), '08 链路缺少下一个链路视角要求');
  assert.ok(chain.includes('官方文档'), '08 链路缺少官方文档依据要求');
  assert.ok(chain.includes('反向更新'), '08 链路缺少反向更新规则');
  for (const keyword of ['第二部分：技术方案审核（03）', '全栈技术开发', '事实', '业务', '可靠', '安全', 'SQL 注入']) {
    assert.ok(chain.includes(keyword), `08 链路缺少技术方案审核要求：${keyword}`);
  }
  for (const keyword of ['第三部分：代码开发审核（05）', '06 测试', 'checklist-code-development.md', '05 专属清单', '业务', '质量', '安全', '业务是否闭环', '可读性', '稳定性', '内存泄漏', 'SQL 注入', '事实与准入', '需求与方案覆盖', '代码质量与防腐化', '06 测试视角与验证', '流转与放行', '技术方案模式', '轻量需求模式', '不修改被审代码', '需求索引']) {
    assert.ok(chain.includes(keyword), `08 链路缺少代码开发审核要求：${keyword}`);
  }

  const technicalChecklist = readFileSync(
    join(chainDir, 'checklist-technical-design.md'),
    'utf8',
  );
  for (const keyword of ['事实', '业务', '可靠', '安全', '流入编码', 'SQL 注入']) {
    assert.ok(technicalChecklist.includes(keyword), `03 技术方案审核专项清单缺少：${keyword}`);
  }

  const codeChecklist = readFileSync(
    join(chainDir, 'checklist-code-development.md'),
    'utf8',
  );
  for (const keyword of ['事实与准入', '需求与方案覆盖', '代码质量与防腐化', '可靠', '安全', '业务闭环', '可读性', '稳定性', '内存泄漏', '06 测试视角', '流转与放行', 'SQL 注入', 'XSS', 'CSRF', 'SSRF', '验证矩阵', '不得只跑少量纯逻辑单测', '独立新会话']) {
    assert.ok(codeChecklist.includes(keyword), `05 代码开发审核专项清单缺少：${keyword}`);
  }

  const template = readFileSync(join(chainDir, 'templates', '审核记录.md'), 'utf8');
  assert.ok(template.includes('审核不通过项'), '08 模板缺少审核不通过项');
  assert.ok(template.includes('下一个链路（审核视角）'), '08 模板缺少下一个链路视角');
  assert.ok(template.includes('审核依据'), '08 模板缺少审核依据');
  assert.ok(template.includes('原因：'), '08 模板缺少原因');
  assert.ok(template.includes('修订：'), '08 模板缺少修订');
  assert.ok(template.includes('不使用多表格'), '08 模板缺少不使用多表格要求');
  assert.ok(template.includes('关键决策确认记录'), '08 模板缺少关键决策确认记录');
  assert.ok(template.includes('被审对象类型'), '08 模板缺少被审对象类型');
  assert.ok(template.includes('代码任务'), '08 模板缺少代码任务字段');
  assert.ok(template.includes('05 链路内确认结果'), '08 模板缺少 05 链路内确认结果');
  assert.ok(template.includes('checklist-code-development.md'), '08 模板缺少代码开发审核专项清单说明');
  assert.ok(!/\|\s*-{3,}\s*\|/.test(template), '08 模板不应使用表格');

  const index = readFileSync(join(bundleDir, 'templates', '00-索引.md'), 'utf8');
  assert.ok(index.includes('需求目录索引') && !index.includes('2.3 审核记录'), '索引模板不应维护审核记录表');
});

test('并行子 Agent 执行约定覆盖规则、各链路与技能命令', () => {
  const readText = (path) => readFileSync(path, 'utf8');
  const rulePath = join(root, 'core', 'rules', 'parallel-agents.md');
  assert.ok(existsSync(rulePath), '缺少 core/rules/parallel-agents.md');
  const rule = readText(rulePath);
  for (const keyword of [
    '主 Agent 负责制',
    '只并行真正独立的任务',
    '按 Agent 能力诚实执行',
    '不得虚构并行',
    '合并复核',
    '强顺序与人工确认保持串行',
    '可并行与不可并行清单',
    '内部执行要点',
    '不落文档',
    '宿主能力映射',
    '显式调用',
    '宿主能力检测与调用约定',
  ]) {
    assert.ok(rule.includes(keyword), `并行规则缺少：${keyword}`);
  }

  const runSummaryRulePath = join(root, 'core', 'rules', 'run-summary.md');
  assert.ok(existsSync(runSummaryRulePath), '缺少 core/rules/run-summary.md');
  const runSummaryRule = readText(runSummaryRulePath);
  for (const keyword of [
    '运行摘要',
    '不建状态库',
    '不记录完整过程日志',
    '不作为门禁证据',
    '并行执行',
    '结果反馈',
    'metrics.mjs',
  ]) {
    assert.ok(runSummaryRule.includes(keyword), `运行摘要规则缺少：${keyword}`);
  }
  assert.ok(
    existsSync(join(root, 'core', 'pipelines', 'tools', 'metrics.mjs')),
    '缺少只读汇总脚本 core/pipelines/tools/metrics.mjs',
  );

  const chainDocs = [
    join(root, 'core', 'chains', '01-onboarding', 'README.md'),
    join(root, 'core', 'chains', '01-onboarding', 'module-onboarding.md'),
    join(root, 'core', 'chains', '02-requirement-analysis', 'README.md'),
    join(root, 'core', 'chains', '03-technical-design', 'README.md'),
    join(root, 'core', 'chains', '04-prototype-design', 'README.md'),
    join(root, 'core', 'chains', '05-development', 'README.md'),
    join(root, 'core', 'chains', '06-testing', 'README.md'),
    join(root, 'core', 'chains', '07-delivery', 'README.md'),
    join(root, 'core', 'chains', '08-review', 'README.md'),
  ];
  for (const file of chainDocs) {
    const content = readText(file);
    assert.ok(content.includes('## 并行子 Agent 执行'), `${file} 缺少并行子 Agent 执行章节`);
    assert.ok(content.includes('core/rules/parallel-agents.md'), `${file} 未引用并行规则`);
    assert.ok(content.includes('执行要点（内部'), `${file} 缺少内部执行要点约定`);
    assert.ok(content.includes('host-profile.md'), `${file} 未引用宿主子 Agent 能力映射`);
    assert.ok(content.includes('**运行摘要（轻量度量，不落文档）**'), `${file} 缺少运行摘要约定`);
    assert.ok(content.includes('core/rules/run-summary.md'), `${file} 未引用运行摘要规则`);
  }

  const moduleOnboarding = readText(join(root, 'core', 'chains', '01-onboarding', 'module-onboarding.md'));
  for (const keyword of ['前端梳理子 Agent', '后端梳理子 Agent', '数据库表梳理子 Agent', '合并规则', '不并行']) {
    assert.ok(moduleOnboarding.includes(keyword), `1B 并行梳理示例缺少：${keyword}`);
  }
  const onboardingReviews = readText(join(root, 'core', 'chains', '08-review', 'README.md'));
  for (const keyword of ['事实 / 业务 / 可靠 / 安全', '业务 / 质量 / 安全', '只返回逐项判定', '不直接写审核记录', '人最终确认']) {
    assert.ok(onboardingReviews.includes(keyword), `08 并行审核约定缺少：${keyword}`);
  }

  const checklists = [
    'core/chains/01-onboarding/checklist.md',
    'core/chains/01-onboarding/checklist-module.md',
    'core/chains/02-requirement-analysis/checklist.md',
    'core/chains/03-technical-design/checklist.md',
    'core/chains/04-prototype-design/checklist.md',
    'core/chains/05-development/checklist.md',
    'core/chains/06-testing/checklist.md',
    'core/chains/07-delivery/checklist.md',
    'core/chains/08-review/checklist.md',
    'core/chains/08-review/checklist-technical-design.md',
    'core/chains/08-review/checklist-code-development.md',
    'core/chains/08-review/checklist-delivery.md',
  ];
  for (const rel of checklists) {
    const content = readText(join(root, rel));
    assert.ok(content.includes('## 并行执行检查'), `${rel} 缺少并行执行检查`);
    assert.ok(content.includes('core/rules/parallel-agents.md'), `${rel} 未引用并行规则`);
    assert.ok(content.includes('内部执行要点'), `${rel} 缺少内部执行要点检查`);
    assert.ok(content.includes('host-profile.md'), `${rel} 未引用宿主子 Agent 能力映射`);
    assert.ok(content.includes('## 运行摘要检查'), `${rel} 缺少运行摘要检查`);
    assert.ok(content.includes('core/rules/run-summary.md'), `${rel} 未引用运行摘要规则`);
  }

  const buildIntegration = readFileSync(join(root, 'scripts', 'build-integration.mjs'), 'utf8');
  assert.ok(buildIntegration.includes("['rules', 'chains', 'pipelines', 'skills', 'templates']"), '集成包应复制 rules / pipelines 目录');
});

test('五条红线完整存在', () => {
  const redLines = readFileSync(join(bundleDir, 'rules', 'red-lines.md'), 'utf8');
  for (const keyword of RED_LINE_KEYWORDS) {
    assert.ok(redLines.includes(keyword), `红线缺失：${keyword}`);
  }
  assert.match(redLines, /## 4\. 禁止跳出流程/, '红线 4 的标题被改动');
});

test('入口 README 提供可用的 AI 加载引导', () => {
  const entry = readFileSync(join(bundleDir, 'README.md'), 'utf8');
  const snippet = extractMarkdownBlock(entry, '## 如何被 AI 加载');

  assert.ok(snippet.includes('.snail-vibecoding/README.md'), '引导块未引用集成包入口');
  assert.ok(snippet.includes('rules/red-lines.md'), '引导块未引用五条红线');
  assert.ok(snippet.includes('chains/'), '引导块未引用环节定义');
});

test('模拟目标项目接入：拷贝 + AGENTS.md 接线后引用全部有效', (t) => {
  const target = mkdtempSync(join(tmpdir(), 'snail-target-'));
  t.after(() => rmSync(target, { recursive: true, force: true }));

  // 1. 按文档步骤拷贝集成包
  cpSync(bundleDir, join(target, '.snail-vibecoding'), { recursive: true });

  // 2. 使用集成包自带引导，写入目标项目 AGENTS.md
  const entry = readFileSync(join(target, '.snail-vibecoding', 'README.md'), 'utf8');
  const snippet = extractMarkdownBlock(entry, '## 如何被 AI 加载');
  writeFileSync(join(target, 'AGENTS.md'), snippet, 'utf8');

  // 3. 校验接线
  const agents = readFileSync(join(target, 'AGENTS.md'), 'utf8');
  assert.ok(agents.includes('.snail-vibecoding/README.md'), 'AGENTS.md 未指向集成包入口');
  assert.ok(existsSync(join(target, '.snail-vibecoding', 'README.md')), '入口 README 不存在');

  // 4. 引导块中所有被引用的包内路径必须真实存在
  const refs = [...snippet.matchAll(/`([^`]+)`/g)]
    .map((match) => match[1])
    .filter((ref) => /^(rules|chains|pipelines|skills|templates)\//.test(ref));

  assert.ok(refs.length > 0, '引导块中没有任何包内路径引用');
  for (const ref of refs) {
    assert.ok(existsSync(join(target, '.snail-vibecoding', ref)), `引导引用不存在：${ref}`);
  }
});

test('构建可复现：连续两次构建产物完全一致', () => {
  runScript('build-integration.mjs');
  const first = hashTree(bundleDir);

  runScript('build-integration.mjs');
  const second = hashTree(bundleDir);

  assert.equal(first, second, '两次构建产物不一致，构建不可复现');
});

test('产物不含绝对路径等环境相关信息', () => {
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const absolute = join(current, entry.name);
      if (entry.isDirectory()) {
        walk(absolute);
      } else {
        const content = readFileSync(absolute, 'utf8');
        assert.ok(!content.includes(root), `产物包含本机绝对路径：${absolute}`);
      }
    }
  };
  walk(bundleDir);
});

const CORE_SKILL_DEFINITIONS = [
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

test('core/skills 技能与命令定义完整并随集成包分发', () => {
  runScript('build-integration.mjs');

  const sourceRoot = join(root, 'core', 'skills');
  const sourceChains = listDirs(sourceRoot).filter((name) => name !== 'commands');
  assert.deepEqual(sourceChains, [...EXPECTED_CHAINS, 'pipeline'].sort(), 'core/skills 链路目录不完整');

  for (const [chain, file, name] of CORE_SKILL_DEFINITIONS) {
    const sourcePath = join(sourceRoot, chain, file);
    assert.ok(existsSync(sourcePath), `缺少技能定义：core/skills/${chain}/${file}`);

    const raw = readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
    const match = raw.match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]+)$/);
    assert.ok(match, `技能定义缺少 frontmatter：${chain}/${file}`);
    const frontmatter = match[1];

    assert.match(frontmatter, /^version: \d+\.\d+$/m, `${name} 缺少 version`);
    assert.match(frontmatter, /^order: \d+$/m, `${name} 缺少 order`);
    assert.match(frontmatter, new RegExp(`^name: ${name}$`, 'm'), `${name} 的 name 不正确`);
    assert.match(frontmatter, new RegExp(`^chain: ${chain}$`, 'm'), `${name} 的 chain 不正确`);
    assert.match(frontmatter, /^summary: .+$/m, `${name} 缺少 summary`);
    assert.match(frontmatter, /^description: .+$/m, `${name} 缺少 description`);
    assert.match(frontmatter, /^references:\n(?:  - from: .+\n    to: .+)/m, `${name} 缺少 references 映射`);
    assert.ok(frontmatter.includes('rules/run-summary.md'), `${name} 缺少运行摘要规则引用 rules/run-summary.md`);

    const froms = [...frontmatter.matchAll(/^  - from: (.+)$/gm)].map((item) => item[1].trim());
    assert.ok(froms.length > 0, `${name} references 为空`);
    for (const from of froms) {
      assert.ok(existsSync(join(root, 'core', from)), `${name} references.from 不存在：${from}`);
    }
    assert.ok(match[2].startsWith('# '), `${name} 缺少 Markdown 标题正文`);

    const bundlePath = join(bundleDir, 'skills', chain, file);
    assert.ok(existsSync(bundlePath), `集成包缺少技能定义：skills/${chain}/${file}`);
    assert.equal(
      readFileSync(bundlePath, 'utf8'),
      readFileSync(sourcePath, 'utf8'),
      `集成包技能定义与 core 不一致：${chain}/${file}`,
    );
  }

  const commandsRoot = join(sourceRoot, 'commands');
  const commandFiles = readdirSync(commandsRoot)
    .filter((name) => name.endsWith('.md'))
    .sort();
  assert.equal(commandFiles.length, 10, 'core/skills/commands 应有 10 个命令模板');
  for (const file of commandFiles) {
    const sourcePath = join(commandsRoot, file);
    const raw = readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
    const match = raw.match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]+)$/);
    assert.ok(match, `命令模板缺少 frontmatter：${file}`);
    const frontmatter = match[1];
    const command = frontmatter.match(/^command: (.+)$/m)?.[1];
    assert.equal(`${command}.md`, file, `命令 command 字段与文件名不一致：${file}`);
    assert.match(frontmatter, /^skill: .+$/m, `${file} 缺少 skill`);
    assert.match(frontmatter, /^summary: .+$/m, `${file} 缺少 summary`);
    assert.match(frontmatter, /^description: .+$/m, `${file} 缺少 description`);
    assert.match(frontmatter, /^argument-hint: .+$/m, `${file} 缺少 argument-hint`);
    assert.ok(existsSync(join(bundleDir, 'skills', 'commands', file)), `集成包缺少命令模板：${file}`);
  }

  assert.ok(
    !existsSync(join(root, 'adapters', '_shared', 'templates', 'skills')),
    '旧的 adapters/_shared/templates/skills 副本应已移除',
  );
  assert.ok(
    !existsSync(join(root, 'adapters', '_shared', 'templates', 'commands')),
    '旧的 adapters/_shared/templates/commands 副本应已移除',
  );
});

const CHAIN_TEMPLATE_FILES = {
  '01-onboarding': ['项目概览.md', '模块功能熟悉.md'],
  '02-requirement-analysis': ['需求分析.md'],
  '03-technical-design': ['技术方案.md'],
  '04-prototype-design': ['原型说明.md', 'HTML原型.html'],
  '06-testing': ['测试用例.md'],
  '07-delivery': ['交付方案.md'],
  '08-review': ['审核记录.md'],
};

test('跨链路通用模板与链路专属模板齐备并随集成包分发', () => {
  runScript('build-integration.mjs');

  const templatesRoot = join(root, 'core', 'templates');
  const readme = readFileSync(join(templatesRoot, 'README.md'), 'utf8');
  assert.ok(readme.includes('✅ 可用'), 'core/templates/README.md 状态应为可用');
  assert.ok(readme.includes('跨链路通用模板准入标准'), 'core/templates/README.md 缺少跨链路通用模板准入标准');
  assert.ok(readme.includes('各链路专属模板索引'), 'core/templates/README.md 缺少链路专属模板索引');
  assert.ok(readme.includes('需求目录README.md'), 'core/templates/README.md 缺少需求目录README.md 模板说明');
  const requirementTemplate = readFileSync(join(templatesRoot, '需求目录README.md'), 'utf8');
  for (const keyword of ['需求编号', '需求名称', '需求描述', '子需求清单', '共用父需求编号目录', '子需求不新建需求编号文件夹', '-01', '-02', '<需求ID>-需求方案.md', '<需求ID>-技术方案.md', '<需求ID>-需求原型/', '<需求ID>-测试用例.md', '<需求ID>-交付方案.md']) {
    assert.ok(requirementTemplate.includes(keyword), `需求目录README.md 缺少：${keyword}`);
  }

  const index = readFileSync(join(templatesRoot, '00-索引.md'), 'utf8');
  for (const keyword of ['目录结构', '需求目录索引', '需求编号', '需求描述', '子需求不单独登记']) {
    assert.ok(index.includes(keyword), `全局索引模板缺少规则：${keyword}`);
  }
  for (const forbidden of ['### 2.0', '### 2.1', '### 2.2', '### 2.3', '### 2.4', '### 2.5', '### 2.6', '### 2.7', '02-requirement-analysis/', '03-technical-design/', '04-prototype-design/', '06-testing/', '07-delivery/', '08-review/']) {
    assert.ok(!index.includes(forbidden), `全局索引模板不应包含旧索引结构：${forbidden}`);
  }

  const coreTemplates = readdirSync(templatesRoot).sort();
  const bundleTemplates = readdirSync(join(bundleDir, 'templates')).sort();
  assert.deepEqual(bundleTemplates, coreTemplates, '集成包 templates/ 与 core/templates/ 文件清单不一致');
  for (const name of coreTemplates) {
    assert.equal(
      readFileSync(join(bundleDir, 'templates', name), 'utf8'),
      readFileSync(join(templatesRoot, name), 'utf8'),
      `集成包 templates/${name} 与 core/templates/${name} 内容不一致`,
    );
  }

  for (const [chain, files] of Object.entries(CHAIN_TEMPLATE_FILES)) {
    for (const file of files) {
      assert.ok(
        existsSync(join(root, 'core', 'chains', chain, 'templates', file)),
        `缺少链路专属模板：core/chains/${chain}/templates/${file}`,
      );
      assert.ok(
        existsSync(join(bundleDir, 'chains', chain, 'templates', file)),
        `集成包缺少链路专属模板：chains/${chain}/templates/${file}`,
      );
    }
  }
  assert.ok(
    !existsSync(join(root, 'core', 'chains', '05-development', 'templates')),
    '05 代码开发不应有模板目录（代码即产出物）',
  );
});

test('03~08 链路支持命令 + 需求编号按固定路径直达定位', () => {
  const chainGuide = readFileSync(join(root, 'core', 'chains', 'README.md'), 'utf8');
  for (const keyword of [
    '需求编号直达定位（命令 + 需求编号）',
    '不递归遍历',
    '不全文搜索需求编号',
    '不先读需求索引 / 全局索引找路径',
    '02-requirement-analysis/<需求ID>-*.md',
    '03-technical-design/<需求ID>-*.md',
    '04-prototype-design/<需求ID>-*/README.md',
    '06-testing/<需求ID>-*.md',
    '07-delivery/<需求ID>-*.md',
    '08-review/<需求ID>-<审核类型>-第N轮.md',
    '父需求目录',
  ]) {
    assert.ok(chainGuide.includes(keyword), `core/chains/README.md 缺少需求编号直达定位规则：${keyword}`);
  }

  const chainPaths = {
    '03-technical-design': ['02-requirement-analysis/<需求ID>-*.md', '03-technical-design/<需求ID>-<需求名称>.md'],
    '04-prototype-design': ['02-requirement-analysis/<需求ID>-*.md', '03-technical-design/<需求ID>-*.md', '04-prototype-design/<需求ID>-<需求名称>/'],
    '05-development': ['03-technical-design/<需求ID>-*.md'],
    '06-testing': ['02-requirement-analysis/<需求ID>-*.md', '03-technical-design/<需求ID>-*.md', '06-testing/<需求ID>-<需求名称>.md'],
    '07-delivery': ['02-requirement-analysis/<需求ID>-*.md', '03-technical-design/<需求ID>-*.md', '06-testing/<需求ID>-*.md', '07-delivery/<需求ID>-<需求名称>.md'],
    '08-review': ['02-requirement-analysis/<需求ID>-*.md', '03-technical-design/<需求ID>-*.md', '04-prototype-design/<需求ID>-*/', '06-testing/<需求ID>-*.md', '07-delivery/<需求ID>-*.md', '08-review/<需求ID>-<审核类型>-第N轮.md'],
  };
  for (const [chain, patterns] of Object.entries(chainPaths)) {
    const readme = readFileSync(join(root, 'core', 'chains', chain, 'README.md'), 'utf8');
    for (const keyword of ['需求编号直达定位', '不递归遍历', '不全文搜索编号', ...patterns]) {
      assert.ok(readme.includes(keyword), `${chain} 链路 README 缺少需求编号直达定位规则：${keyword}`);
    }
    const skill = readFileSync(join(root, 'core', 'skills', chain, 'skill.md'), 'utf8');
    for (const keyword of ['需求编号直达定位', '不递归遍历', '不全文搜索编号', ...patterns]) {
      assert.ok(skill.includes(keyword), `${chain} 技能缺少需求编号直达定位规则：${keyword}`);
    }
  }

  const commandNames = ['snail-design', 'snail-prototype', 'snail-develop', 'snail-test', 'snail-deliver', 'snail-review'];
  for (const commandName of commandNames) {
    const command = readFileSync(join(root, 'core', 'skills', 'commands', `${commandName}.md`), 'utf8');
    for (const keyword of ['入口直达', '需求编号', '不递归遍历', '不全文搜索编号', '不先读索引找路径', '<需求ID>-*.md']) {
      assert.ok(command.includes(keyword), `${commandName} 命令缺少需求编号直达定位规则：${keyword}`);
    }
  }

  const pluginReadme = readFileSync(join(root, 'adapters', '_shared', 'templates', 'plugin-readme.md'), 'utf8');
  for (const keyword of ['命令 + 需求编号直达定位', '不递归遍历 `docs/`', '/snail-review <审核类型> <需求编号>', '<需求ID>-<审核类型>-第N轮.md']) {
    assert.ok(pluginReadme.includes(keyword), `插件 README 模板缺少需求编号直达定位说明：${keyword}`);
  }
});
