import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '01-onboarding');
const templatesDir = join(chainDir, 'templates');
const moduleChainPath = join(chainDir, 'module-onboarding.md');
const moduleChecklistPath = join(chainDir, 'checklist-module.md');
const moduleTemplatePath = join(templatesDir, '模块功能熟悉.md');

const EXPECTED_TEMPLATES = ['模块功能熟悉.md', '项目概览.md'];

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('01 链路文档声明输出位置与索引约定', () => {
  const readme = readFileSync(join(chainDir, 'README.md'), 'utf8');
  assert.ok(readme.includes('docs/snail-vibecoding/01-onboarding/'), '未声明正文输出目录');
  assert.ok(readme.includes('docs/snail-vibecoding/README.md'), '未声明全局索引位置');
  assert.ok(readme.includes('不得写入 `.snail-vibecoding/`'), '未声明禁止写入集成包目录');
  assert.ok(readme.includes('checklist.md'), '未引用门禁检查清单');
  assert.ok(readme.includes('只产出一份正文文档'), '未声明只产出一份文档');
  assert.ok(readme.includes('项目级产出'), '未声明 01 为项目级产出');
  assert.ok(readme.includes('不放入需求编号目录'), '未声明 01 不放入需求编号目录');
});

test('1A 与 1B 产出物模板齐全', () => {
  const files = readdirSync(templatesDir).sort();
  assert.deepEqual(files, EXPECTED_TEMPLATES, '模板文件缺失或命名不一致');
});

test('1A 模板包含文档元信息与变更记录', () => {
  const content = readFileSync(join(templatesDir, '项目概览.md'), 'utf8');
  assert.ok(content.includes('文档元信息'), '缺少文档元信息块');
  assert.ok(content.includes('变更记录'), '缺少变更记录');
});

test('1A 项目概览模板覆盖四要素', () => {
  const content = readFileSync(join(templatesDir, '项目概览.md'), 'utf8');
  for (const keyword of ['项目描述', '技术栈', '项目模块', '启动方式']) {
    assert.ok(content.includes(keyword), `项目概览模板缺少要素：${keyword}`);
  }
});

test('1A 项目概览模板不列证据来源', () => {
  const content = readFileSync(join(templatesDir, '项目概览.md'), 'utf8');
  assert.ok(content.includes('不列证据来源'), '缺少"不列证据来源"规则');
  assert.ok(!content.includes('| 依据 |'), '不应包含依据列');
  assert.ok(!content.includes('证据汇总'), '不应包含证据汇总');
  assert.ok(!content.includes('## 附录'), '不应包含证据附录');
  assert.ok(content.includes('[待确认]'), '缺少不确定项标注规则');
});

test('1A 门禁清单包含 6 项且覆盖索引与安全', () => {
  const content = readFileSync(join(chainDir, 'checklist.md'), 'utf8');
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows, [1, 2, 3, 4, 5, 6], '门禁检查项不是 6 项');
  for (const keyword of ['索引', '安全', '边界', '四要素']) {
    assert.ok(content.includes(keyword), `门禁清单缺少检查维度：${keyword}`);
  }
});

test('1A 门禁由 AI 依据实际代码自审', () => {
  const readme = readFileSync(join(chainDir, 'README.md'), 'utf8');
  const checklist = readFileSync(join(chainDir, 'checklist.md'), 'utf8');

  assert.ok(readme.includes('AI 内部自检（不留痕）'), '链路文档未声明 AI 内部自检（不留痕）');
  assert.ok(readme.includes('实际代码'), '链路文档未要求依据实际代码');
  assert.ok(checklist.includes('AI 内部自检（不留痕）'), '检查清单未声明 AI 内部自检（不留痕）');
  assert.ok(checklist.includes('实际代码'), '检查清单未要求依据实际代码');
  assert.ok(!checklist.includes('人 + AI 共同复核'), '不应再要求人工复核');
});

test('1A 模板要求目录树逐行展开', () => {
  const content = readFileSync(join(templatesDir, '项目概览.md'), 'utf8');
  assert.ok(content.includes('逐个目录成行'), '缺少目录树逐行展开规则');
  assert.ok(content.includes('禁止把多个目录塞进一行注释'), '缺少禁止一行罗列目录的规则');
});

test('1A 链路文档链接到 1B', () => {
  const readme = readFileSync(join(chainDir, 'README.md'), 'utf8');
  assert.ok(readme.includes('module-onboarding.md'), '1A 未链接 1B 链路定义');
  assert.ok(readme.includes('checklist-module.md'), '1A 未链接 1B 门禁清单');
  assert.ok(readme.includes('templates/模块功能熟悉.md'), '1A 未链接 1B 模板');
});

test('1B 链路文档声明输出位置、索引与门禁', () => {
  assert.ok(existsSync(moduleChainPath), '缺少 1B 链路文档');
  const readme = readFileSync(moduleChainPath, 'utf8');
  assert.ok(readme.includes('docs/snail-vibecoding/01-onboarding/details/'), '未声明明细文档输出目录');
  assert.ok(readme.includes('docs/snail-vibecoding/README.md'), '未声明全局索引位置');
  assert.ok(readme.includes('不得写入 `.snail-vibecoding/`'), '未声明禁止写入集成包目录');
  assert.ok(readme.includes('checklist-module.md'), '未引用 1B 门禁检查清单');
  assert.ok(readme.includes('一个对象一份'), '未声明一个对象一份文档');
  assert.ok(readme.includes('不列依据'), '未声明不列依据规则');
  assert.ok(!readme.includes('path:line'), '1B 链路不应要求代码位置');
  for (const keyword of ['业务全景图', '时序图', '决策', 'Mermaid']) {
    assert.ok(readme.includes(keyword), `1B 链路缺少图示/版式要求：${keyword}`);
  }
});

test('1B 模板覆盖模块/功能熟悉要素', () => {
  assert.ok(existsSync(moduleTemplatePath), '缺少 1B 产出物模板');
  const content = readFileSync(moduleTemplatePath, 'utf8');
  for (const keyword of [
    '对象概述',
    '入口与触发方式',
    '代码结构',
    '核心流程',
    '数据与状态',
    '接口与依赖',
    '边界与风险',
    '关键文件',
  ]) {
    assert.ok(content.includes(keyword), `1B 模板缺少要素：${keyword}`);
  }
  assert.ok(content.includes('文档元信息'), '缺少文档元信息块');
  assert.ok(content.includes('变更记录'), '缺少变更记录');
  assert.ok(content.includes('不列依据'), '缺少不列依据规则');
  assert.ok(content.includes('[待确认]'), '缺少不确定项标注规则');
  for (const keyword of ['业务全景图', '时序图', '决策', 'mermaid', '拆表']) {
    assert.ok(content.includes(keyword), `1B 模板缺少图示/版式要求：${keyword}`);
  }
});

test('1B 模板不列依据与代码位置', () => {
  const content = readFileSync(moduleTemplatePath, 'utf8');
  assert.ok(!content.includes('| 依据 |'), '模板不应包含依据列');
  assert.ok(!content.includes('`path:line`'), '模板不应要求代码位置');
  assert.ok(!content.includes('路径缩写'), '模板不应要求路径缩写表');
  assert.ok(content.includes('不列依据'), '模板未声明不列依据');
});

test('1B 模板包含 Mermaid 全景图、时序图与状态图', () => {
  const content = readNormalized(moduleTemplatePath);
  const blocks = [...content.matchAll(/```mermaid\n([\s\S]*?)```/g)].map((match) => match[1]);
  assert.ok(blocks.some((block) => block.includes('flowchart')), '缺少业务全景图 / 决策图（flowchart）');
  assert.ok(blocks.some((block) => block.includes('sequenceDiagram')), '缺少主链路时序图（sequenceDiagram）');
  assert.ok(blocks.some((block) => block.includes('stateDiagram-v2')), '缺少状态流转图（stateDiagram-v2）');
});

test('1B 门禁清单包含 8 项且覆盖范围、链路、数据与安全', () => {
  assert.ok(existsSync(moduleChecklistPath), '缺少 1B 门禁检查清单');
  const content = readFileSync(moduleChecklistPath, 'utf8');
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows, [1, 2, 3, 4, 5, 6, 7, 8], '门禁检查项不是 8 项');
  for (const keyword of ['范围', '入口', '链路', '数据', '规则', '索引', '安全', '图示', '全景图', '时序图', '决策', '拆表', '不写代码位置']) {
    assert.ok(content.includes(keyword), `门禁清单缺少检查维度：${keyword}`);
  }
});

test('1B 门禁由 AI 内部自检（不留痕）技术事实并抽查 30%', () => {
  const readme = readFileSync(moduleChainPath, 'utf8');
  const checklist = readFileSync(moduleChecklistPath, 'utf8');
  for (const content of [readme, checklist]) {
    assert.ok(content.includes('AI 内部自检（不留痕）'), '未声明 AI 内部自检（不留痕）');
    assert.ok(content.includes('30%'), '未声明 30% 抽查要求');
  }
  assert.ok(readme.includes('人确认业务语义'), '未声明人确认业务语义');
});

test('全局索引模板为需求目录索引且不写具体文件夹 / 文件名称', () => {
  const indexPath = join(root, 'core', 'templates', '00-索引.md');
  assert.ok(existsSync(indexPath), '缺少全局索引模板');
  const content = readFileSync(indexPath, 'utf8');
  for (const keyword of ['docs/snail-vibecoding/', '目录结构', '需求目录索引', '需求编号', '需求描述']) {
    assert.ok(content.includes(keyword), `需求目录索引模板缺少：${keyword}`);
  }
  for (const forbidden of ['01-onboarding/', '02-requirement-analysis/', '08-review/', '2.0 需求目录索引', '2.5 测试用例 / 测试结果']) {
    assert.ok(!content.includes(forbidden), `需求目录索引模板不应包含旧索引结构：${forbidden}`);
  }
});

