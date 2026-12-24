import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '06-testing');
const readmePath = join(chainDir, 'README.md');
const templatePath = join(chainDir, 'templates', '测试用例.md');
const checklistPath = join(chainDir, 'checklist.md');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('06 链路文档声明输出位置、索引、准入与模式', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'docs/snail-vibecoding/<需求编号>/06-testing/',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '一个需求或子需求一份文档',
    '标准模式',
    '轻量模式',
    '输入准入',
    '02 需求分析',
    '03 技术方案',
    '05 代码',
    '测试用例已交付（待人工执行）',
    '授权 AI 执行',
    'S0',
    'S5',
    'S6',
    'checklist.md',
    'templates/测试用例.md',
  ]) {
    assert.ok(content.includes(keyword), `06 链路文档缺少：${keyword}`);
  }
});

test('06 链路文档包含三类测试用例与并发压力适用性规则', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '需求实现核对',
    '需求 ↔ 技术方案 ↔ 代码行为',
    '业务流转与代码缺陷',
    '业务是否正常闭环',
    '代码是否有 bug',
    '并发 / 压力测试',
    '并发数',
    'TPS',
    '响应时间',
    '错误率',
    '指标缺失',
    '不得自行编造阈值',
    '不适用',
    'FR → UC → TC',
    '03 第 8.4 节',
    '质量属性 → TC',
    '覆盖统计',
  ]) {
    assert.ok(content.includes(keyword), `06 链路文档缺少测试设计要求：${keyword}`);
  }
});

test('06 链路文档包含三种执行方式、授权与安全规则', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '本地自动化验证（R 类',
    '不询问执行模式',
    '仅产出测试用例（人自行执行）',
    '不访问测试环境',
    '不索要账号密码',
    '不执行任何测试',
    '不访问环境',
    '授权 AI 执行',
    '测试环境',
    '账号权限',
    '数据与操作',
    '时间窗口',
    '生产环境默认禁止破坏性操作',
    '不得写入测试文档',
    '索引',
    '代码库',
    '日志或截图',
    '脱敏',
    '最小权限',
    '不得伪造通过',
    '争议',
    '暂停',
    '退回 05 修复',
    '退回 03',
    '退回 02',
    '不修改被审代码',
    '回归',
  ]) {
    assert.ok(content.includes(keyword), `06 链路文档缺少执行/安全规则：${keyword}`);
  }
  assert.ok(!content.includes('仅产出测试用例（默认）'), '06 链路文档不应再将人工执行标为默认');
});

test('06 链路文档包含争议点关键决策确认、审核与最终确认闭环', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '关键决策对话确认',
    '2~4 个选项或思路',
    '允许用户自己输入',
    'AI 不得代答',
    '不得自行假设',
    '第 12.1 节',
    '第 12.2 节',
    '第 12.2 节',
    '关键决策确认记录',
    'H 类关键决策',
    'S6 会话总结',
    '全部产出物路径',
    '本次测试是否完成？',
    '弹出确认',
    '未完成内容与返工记录',
    '测试闭环',
    '阻塞 06',
    '阻塞 07',
    '下游准入',
  ]) {
    assert.ok(content.includes(keyword), `06 链路文档缺少确认闭环要求：${keyword}`);
  }
});

test('06 链路文档包含五条红线落地与 08 衔接', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '防幻觉',
    '防幻读',
    '防丢上下文',
    '防跳门禁',
    '防代码腐化',
    '06 ↔ 08',
    '07 交付',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `06 链路文档缺少：${keyword}`);
  }
});

test('06 测试用例模板包含元信息、12 节结构与三类测试用例', () => {
  assert.ok(existsSync(templatePath), '缺少 06 测试用例模板');
  const content = readNormalized(templatePath);
  for (const keyword of [
    '文档元信息',
    '变更记录',
    '需求 ID',
    '关联 02 需求文档',
    '关联 03 技术方案文档',
    '关联 05 代码范围',
    '输入模式',
    '执行模式',
    '测试依据与范围',
    '测试策略与执行方式',
    '测试环境、测试数据与授权范围',
    '测试用例',
    '需求实现核对用例',
    '业务流转与代码缺陷用例',
    '并发 / 压力测试用例',
    '用例覆盖对照',
    'FR / UC 覆盖对照',
    '03 第 8.4 节验证映射对照',
    '测试执行记录与结果',
    '缺陷清单与退回处理',
    '需求闭环结论与遗留条件',
    '风险、假设与待确认',
    '变更影响',
    '12. 关键决策确认与最终确认',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '本次测试是否完成',
    '未完成内容与返工记录',
  ]) {
    assert.ok(content.includes(keyword), `06 模板缺少：${keyword}`);
  }
});

test('06 测试用例模板包含模式 A/B 口径、凭据与真实执行要求', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '仅产出测试用例（人自行执行）',
    '测试用例已交付（待人工执行）',
    '授权 AI 执行',
    '不得写成已通过',
    '不得写入本文档',
    '账号密码',
    'Token',
    '密钥',
    '不得伪造',
    '预期结果必须可回溯',
    '不适用',
    '未执行（人自行测试）',
    '阻塞 06 / 阻塞 07 / 阻塞上线 / 可后续',
    '关键决策确认记录',
  ]) {
    assert.ok(content.includes(keyword), `06 模板缺少要求：${keyword}`);
  }
  assert.ok(content.includes('### 4.1 需求实现核对用例'), '06 模板缺少需求实现核对用例表');
  assert.ok(content.includes('### 4.2 业务流转与代码缺陷用例'), '06 模板缺少业务流转与代码缺陷用例表');
  assert.ok(content.includes('### 4.3 并发 / 压力测试用例'), '06 模板缺少并发 / 压力测试用例表');
});

test('06 门禁清单包含 10 项并覆盖关键维度', () => {
  assert.ok(existsSync(checklistPath), '缺少 06 门禁清单');
  const content = readNormalized(checklistPath);
  for (const keyword of [
    '输入准入与版本锚定',
    '输入模式、执行方式与授权范围',
    '需求实现核对用例',
    '业务流转与业务闭环用例',
    '代码缺陷与异常边界用例',
    '并发 / 压力测试适用性与用例',
    '用例可执行性与覆盖对照',
    '争议点关键决策确认闭环',
    '测试执行真实性与缺陷处置',
    '门禁闭环、索引与下游准入',
    '阻塞级别定义',
    '阻塞 06',
    '阻塞 07',
    '测试用例已交付（待人工执行）',
    '本次测试是否完成',
    '下游准入',
    '关键决策对话确认',
    '不得自行假设',
    '不得伪造',
    '账号密码',
  ]) {
    assert.ok(content.includes(keyword), `06 门禁清单缺少：${keyword}`);
  }
  const rows = content.match(/^\| \d+ \|/gm) ?? [];
  assert.equal(rows.length, 10, '06 门禁清单应包含 10 项检查项');
});

test('全局索引模板为简化需求目录索引', () => {
  const content = readNormalized(indexPath);
  for (const keyword of ['目录结构', '需求目录索引', '需求编号', '需求描述', '子需求不单独登记']) {
    assert.ok(content.includes(keyword), `索引模板缺少需求目录索引字段：${keyword}`);
  }
  for (const forbidden of ['2.0 需求目录索引', '2.2 需求分析文档', '2.3 审核记录', '2.4 技术方案设计文档', '2.5 测试用例 / 测试结果', '2.6 需求原型', '2.7 交付方案 / 交付记录', '02-requirement-analysis/', '03-technical-design/', '04-prototype-design/', '06-testing/', '07-delivery/', '08-review/']) {
    assert.ok(!content.includes(forbidden), `索引模板不应维护链路明细：${forbidden}`);
  }
});


test('06 链路将 05 代码作为唯一产出物且不要求 05 文档', () => {
  const readme = readNormalized(readmePath);
  const template = readNormalized(templatePath);
  const checklist = readNormalized(checklistPath);
  for (const [name, content] of [['06 链路文档', readme], ['06 测试用例模板', template], ['06 门禁清单', checklist]]) {
    for (const forbidden of [
      '关联 02 / 03 / 05 文档',
      '05 文档与代码',
      '05 轻量需求确认方案',
      '05 会话交付摘要',
    ]) {
      assert.ok(!content.includes(forbidden), `${name}仍将 05 代码产出物写成文档：${forbidden}`);
    }
  }
  assert.ok(readme.includes('代码是唯一产出物，05 不产出任何文档'), '06 链路文档未声明 05 代码是唯一产出物');
  assert.ok(readme.includes('05 代码范围'), '06 链路文档未以代码范围描述 05 输入');
  assert.ok(readme.includes('docs/snail-vibecoding/<需求编号>/README.md'), '06 链路文档未声明需求索引路径');
  assert.ok(template.includes('05 轻量需求会话确认（会话内确认，不落文档）'), '06 模板未说明 05 轻量需求会话确认不落文档');
  assert.ok(template.includes('关联 05 代码范围'), '06 模板未以代码范围登记 05 输入');
});

test('06 链路包含父 / 子多文档、05 无文档输入与索引时机规则', () => {
  const readme = readNormalized(readmePath);
  for (const keyword of [
    '父 / 子需求与多文档规则（强制）',
    '父测试文档',
    '子测试文档',
    '第 9 节关联测试文档与追溯',
    '05 代码产出物输入口径（05 无文档）',
    '不得要求 05 补写文档',
    '当前工作区未提交变更',
    '05 已知问题 / 代码观察项 / 偏差',
    '父 / 子文档独立确认',
    'S5 内部自检与 S6 完成判定分离',
    '索引同步',
  ]) {
    assert.ok(readme.includes(keyword), `06 链路文档缺少新规则：${keyword}`);
  }
});

test('06 模板包含完整 12 节、用例块版式与 AI 内部自检（不留痕）口径', () => {
  const template = readNormalized(templatePath);
  for (const keyword of [
    '需求粒度',
    '父 / 子测试文档',
    '## 9. 关联测试文档与追溯',
    'AI 内部自检（不留痕）',
    'S2 成文同步更新需求索引',
    '需求索引',
    '需求编号与需求描述',
    '父 / 子多文档',
    '4.1 / 4.2 / 4.3 实际用例块及优先级逐项一致',
    '#### TC-01',
    '#### BUG-01',
    '禁止把用例步骤、预期、证据等长文本挤进表格',
    '不适用章节写一行说明，不建空表',
    '不写** 02 / 03 原文复述',
    '用例索引（可选）',
  ]) {
    assert.ok(template.includes(keyword), `06 模板缺少新规则：${keyword}`);
  }
  const sections = [...template.matchAll(/^## (\d+)\./gm)].map((match) => Number(match[1]));
  assert.deepEqual(sections, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], '06 模板顶层章节应为连续 1~12 节');
});

test('06 模板的 4.1 / 4.2 / 4.3 用例详情不使用表格，避免长文本挤入单元格', () => {
  const template = readNormalized(templatePath);
  for (const [start, end] of [
    ['### 4.1 需求实现核对用例', '### 4.2 业务流转与代码缺陷用例'],
    ['### 4.2 业务流转与代码缺陷用例', '### 4.3 并发 / 压力测试用例'],
    ['### 4.3 并发 / 压力测试用例', '### 4.4 用例统计'],
  ]) {
    const section = template.slice(template.indexOf(start), template.indexOf(end));
    assert.ok(section.includes('#### TC-'), `06 模板 ${start} 缺少用例块`);
    assert.ok(!section.split('\n').some((line) => line.trim().startsWith('|')), `06 模板 ${start} 不应使用表格承载用例详情`);
  }
});

test('06 门禁清单包含父 / 子、05 无文档、索引时机与 AI 内部自检（不留痕）规则', () => {
  const checklist = readNormalized(checklistPath);
  for (const keyword of [
    '05 无文档输入',
    '父 / 子多文档',
    '索引时机',
    'AI 内部自检（不留痕）',
    '索引最终状态',
    '05 观察项与偏差',
    '三类用例块均含优先级',
    '不挤宽表',
    '不建空表',
    '文档头 + 需求索引实际内容',
    '需求索引',
    '需求编号与需求描述',
  ]) {
    assert.ok(checklist.includes(keyword), `06 门禁清单缺少新规则：${keyword}`);
  }
});

test('全局索引模板为简化需求目录索引', () => {
  const content = readNormalized(indexPath);
  for (const keyword of ['目录结构', '需求目录索引', '需求编号', '需求描述', '子需求不单独登记']) {
    assert.ok(content.includes(keyword), `索引模板缺少需求目录索引字段：${keyword}`);
  }
  for (const forbidden of ['2.0 需求目录索引', '2.2 需求分析文档', '2.3 审核记录', '2.4 技术方案设计文档', '2.5 测试用例 / 测试结果', '2.6 需求原型', '2.7 交付方案 / 交付记录', '02-requirement-analysis/', '03-technical-design/', '04-prototype-design/', '06-testing/', '07-delivery/', '08-review/']) {
    assert.ok(!content.includes(forbidden), `索引模板不应维护链路明细：${forbidden}`);
  }
});
