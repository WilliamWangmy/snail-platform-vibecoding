import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '03-technical-design');
const readmePath = join(chainDir, 'README.md');
const templatePath = join(chainDir, 'templates', '技术方案.md');
const checklistPath = join(chainDir, 'checklist.md');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('03 链路文档声明输出位置、索引、输入准入与下游准入', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'docs/snail-vibecoding/<需求编号>/03-technical-design/',
    'docs/snail-vibecoding/<需求编号>/README.md',
    '需求编号与需求描述',
    '需求索引',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '一个需求或子需求一份方案文档',
    'S0',
    'S5',
    'S6',
    '输入准入',
    '下游准入',
    '技术方案闭环',
    'checklist.md',
    'templates/技术方案.md',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少：${keyword}`);
  }
});

test('03 链路文档包含需求锚定、父子方案与 02 技术确认回填', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '02 需求分析交付物',
    '第 12.2 节',
    '第 12.1 节',
    '12.2',
    '不得改需求',
    '退回 02',
    '复用判定',
    '技术确认',
    '回填',
    '版本递增',
    '父方案',
    '子方案',
    '不复制',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少输入/回填机制：${keyword}`);
  }
});

test('03 链路文档包含父子方案共享、子方案独立门禁与版本追踪', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '父方案维护共享内容',
    '子方案独立门禁',
    '见父方案 12.1 #N',
    '子方案第 9.1 节',
    '悬空编号',
    '输入基线版本',
    '回填后版本',
    '不视为版本不一致',
    '索引同步',
    '需求索引',
    '03 附加条件',
    '继承上游条件',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少父子/版本/条件规则：${keyword}`);
  }
});

test('03 链路文档包含最终技术选型、成熟稳定评估与不写候选对比要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '最终技术选型',
    '官方文档',
    '开源项目',
    '成熟',
    '稳定',
    '复用现有',
    'license',
    '维护状态',
    '版本',
    '不写候选方案对比',
    '备选方案',
    '未采用方案',
    'document-style.md',
    '围栏代码块',
    '引用块',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少最终技术选型 / 内容版式要求：${keyword}`);
  }
  assert.ok(!content.includes('至少比较 2 个'), '03 链路文档不应再要求至少比较 2 个候选方案');
});

test('03 链路文档包含依据编号、依据清单与不得凭空捏造要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '不得凭空捏造',
    '禁止编造',
    'SRC',
    'DOC',
    'OSS',
    'HUMAN',
    '依据编号',
    '依据清单',
    '[待确认]',
    '检索范围',
    '不写代码行号',
    '无法核实',
    '不得出现悬空依据编号',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少依据/防幻觉要求：${keyword}`);
  }
});

test('03 链路文档包含人 + AI 协同、关键决策确认与最终确认闭环', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'H 类关键决策',
    '架构 / 技术负责人',
    '会话中',
    '会话提问',
    '选项',
    '输入',
    '不得代答',
    '本次技术方案设计是否完成',
    '确认完成 / 确认完成（带条件）/ 未完成',
    '会话总结',
    '产出物路径',
    '弹出确认',
    '未完成内容与返工记录',
    '12.1',
    '12.2',
    '12.2',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少人机协同/确认机制：${keyword}`);
  }
});

test('03 链路文档包含高质量属性与质量落地要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '功能完整性',
    '可用性',
    '可靠性',
    '安全性',
    '性能 / 容量',
    '兼容性',
    '可运维 / 可观测性',
    '可维护 / 可测试性',
    '目标 / 指标',
    '设计措施',
    '验证方式',
    '降级 / 残留风险',
    '不适用写明原因',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少质量属性要求：${keyword}`);
  }
});

test('03 链路文档包含五条红线落地机制', () => {
  const content = readNormalized(readmePath);
  for (const keyword of ['防幻觉', '防幻读', '防丢上下文', '防跳门禁', '防代码腐化']) {
    assert.ok(content.includes(keyword), `03 链路文档缺少红线：${keyword}`);
  }
});

test('03 链路文档包含 03 阻塞项与条件通过', () => {
  const content = readNormalized(readmePath);
  for (const keyword of ['03 阻塞项', '下游待决项', '阻塞 04', '阻塞 05', '阻塞上线', '已通过（带条件）', '待审核 / 变更中']) {
    assert.ok(content.includes(keyword), `03 链路文档缺少阻塞分级：${keyword}`);
  }
});

test('03 技术方案模板包含文档元信息、12 节结构与依据清单', () => {
  assert.ok(existsSync(templatePath), '缺少 03 技术方案模板');
  const content = readNormalized(templatePath);
  for (const keyword of [
    '文档元信息',
    '变更记录',
    '方案 ID',
    '关联需求',
    '方案粒度',
    '生成正文时删除',
    '## 4. 技术选型与依据',
    '### 4.1 最终技术选型',
    '### 4.2 技术栈与关键结论',
    '最终选定',
    '选择依据',
    '成熟稳定评估',
    '文档只写最终选定并落地的方案',
    '围栏代码块',
    '引用块',
    '总体设计',
    '详细设计',
    '接口设计',
    '数据模型与数据变更',
    '质量属性设计',
    '实施拆解与下游交接',
    '依据清单',
    '02 技术确认回填',
    '关键决策确认与最终确认',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '会话总结摘要',
    '产出物路径（全部）',
    '本次技术方案设计是否完成',
    '未完成内容与返工记录',
    '不得凭空捏造',
    '不写行号',
    '悬空编号',
    '继承父方案 9.1',
    '输入基线版本',
    '回填后版本',
    '03 附加条件',
    '继承上游条件',
    '需求索引',
    '跨文档统计一致',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `03 模板缺少：${keyword}`);
  }
});

test('03 技术方案模板包含依据类型与质量属性要素', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    'SRC',
    'DOC',
    'OSS',
    'HUMAN',
    '[待确认]',
    '检索范围',
    '功能完整性',
    '可用性',
    '可靠性',
    '安全性',
    '性能 / 容量',
    '兼容性',
    '可运维 / 可观测性',
    '可维护 / 可测试性',
    '目标 / 指标（来源）',
    '设计措施',
    '验证方式',
    '降级 / 残留风险',
  ]) {
    assert.ok(content.includes(keyword), `03 模板缺少依据/质量要素：${keyword}`);
  }
});

test('03 技术方案模板包含 Mermaid 架构图、ER 图、时序图与状态图', () => {
  const content = readNormalized(templatePath);
  const blocks = [...content.matchAll(/```mermaid\n([\s\S]*?)```/g)].map((match) => match[1]);
  assert.ok(blocks.some((block) => block.includes('flowchart')), '缺少架构 / 模块图（flowchart）');
  assert.ok(blocks.some((block) => block.includes('erDiagram')), '缺少数据模型图（erDiagram）');
  assert.ok(blocks.some((block) => block.includes('sequenceDiagram')), '缺少关键流程时序图（sequenceDiagram）');
  assert.ok(blocks.some((block) => block.includes('stateDiagram-v2')), '缺少状态流转图（stateDiagram-v2）');
});

test('03 技术方案模板 12.1 / 12.2 保留关键决策与最终确认、不写自审记录', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '## 12. 关键决策确认与最终确认',
    '### 12.1 关键决策确认记录',
    '### 12.2 会话总结与最终确认',
    'AI 自主决策摘要',
    '未完成内容与返工记录',
  ]) {
    assert.ok(content.includes(keyword), `03 模板 12 节缺少：${keyword}`);
  }
  for (const forbidden of ['审核项目与逐项确认', '10 项经人逐项确认', '自审记录']) {
    assert.ok(!content.includes(forbidden), `03 模板不应包含旧自审/逐项确认结构：${forbidden}`);
  }
});
test('03 门禁清单包含 10 项并覆盖关键维度', () => {
  assert.ok(existsSync(checklistPath), '缺少 03 门禁检查清单');
  const content = readNormalized(checklistPath);
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '门禁检查项不是 10 项');
  for (const keyword of [
    '输入准入',
    '最终技术选型',
    '成熟稳定',
    '官方文档',
    '开源',
    '依据真实性',
    '功能完整性',
    '可用性',
    '可靠性',
    '安全性',
    '性能',
    '兼容',
    '依据编号',
    'SRC',
    'DOC',
    'OSS',
    'HUMAN',
    '不得凭空捏造',
    '逐项提问',
    '选项',
    '输入',
    '12.1',
    '12.2',
    '12.2',
    '会话总结',
    '产出物路径',
    '弹出确认',
    '未完成内容与返工记录',
    '技术方案闭环',
    '02 技术确认回填',
    '下游准入',
    '20%',
    '阻塞 03',
    '阻塞 04',
    '阻塞 05',
    '阻塞上线',
    '已通过（带条件）',
    '悬空编号',
    '子方案 9.1',
    '输入基线版本',
    '回填后版本',
    '03 附加条件',
    '继承上游条件',
    '需求索引',
    '跨文档统计一致',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `03 链路文档缺少父子/版本/条件规则：${keyword}`);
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


test('03 模板与链路文档补充 08 独立审核衔接字段与口径', () => {
  const template = readNormalized(templatePath);
  for (const keyword of ['方案版本', '独立审核（08）', '审核记录', '不覆盖第 12.1 / 12.2', '全栈技术开发', '事实', '业务', '可靠', '安全']) {
    assert.ok(template.includes(keyword), `03 模板缺少 08 衔接字段/口径：${keyword}`);
  }
  const readme = readNormalized(readmePath);
  for (const keyword of ['08 独立审核衔接', '独立审核（08）', '不覆盖第 12.1 / 12.2', '全栈技术开发', '事实', '业务', '可靠', '安全', 'SQL 注入']) {
    assert.ok(readme.includes(keyword), `03 链路缺少 08 衔接口径：${keyword}`);
  }
  const checklist = readNormalized(checklistPath);
  for (const keyword of ['在 08 独立审核中', '不向 03 正文第 12.1 / 12.2 回填', '独立审核（08）']) {
    assert.ok(checklist.includes(keyword), `03 门禁清单缺少 08 衔接口径：${keyword}`);
  }
});
