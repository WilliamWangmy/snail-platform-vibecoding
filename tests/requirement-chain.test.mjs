import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '02-requirement-analysis');
const readmePath = join(chainDir, 'README.md');
const templatePath = join(chainDir, 'templates', '需求分析.md');
const checklistPath = join(chainDir, 'checklist.md');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('02 链路文档声明输出位置、索引、门禁与下游准入', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'docs/snail-vibecoding/<需求编号>/02-requirement-analysis/',
    'docs/snail-vibecoding/<需求编号>/README.md',
    '需求编号与需求描述',
    '需求编号',
    '需求名称',
    '需求描述',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '一个需求或子需求一份文档',
    'S0',
    'S5',
    '业务确认',
    '技术确认',
    '下游准入',
    'checklist.md',
    'templates/需求分析.md',
  ]) {
    assert.ok(content.includes(keyword), `02 链路文档缺少：${keyword}`);
  }
});

test('02 链路文档包含需求粒度与父/子拆分机制', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '需求粒度',
    '父需求',
    '子需求',
    '拆分',
    '不重复子文档',
    '子需求不新建需求编号文件夹与独立需求 README',
    '父需求编号目录',
    '-01',
    '-02',
    '需求编号与需求描述',
    '子需求不单列',
  ]) {
    assert.ok(content.includes(keyword), `02 链路文档缺少拆分机制：${keyword}`);
  }
});

test('父 / 子需求共用父需求编号目录规则贯穿模板与各链路', () => {
  const requirementTemplate = readNormalized(templatePath);
  for (const keyword of ['子需求不新建', '父需求编号目录', '-01', '-02', '父 / 子需求共用父需求编号目录']) {
    assert.ok(requirementTemplate.includes(keyword), `02 模板缺少父 / 子目录规则：${keyword}`);
  }
  const sharedDocs = [
    ['core', 'chains', '03-technical-design', 'README.md'],
    ['core', 'chains', '04-prototype-design', 'README.md'],
    ['core', 'chains', '06-testing', 'README.md'],
    ['core', 'chains', '07-delivery', 'README.md'],
    ['core', 'chains', '08-review', 'README.md'],
    ['core', 'templates', '需求目录README.md'],
  ];
  for (const parts of sharedDocs) {
    const content = readNormalized(join(root, ...parts));
    for (const keyword of ['子需求不新建', '父需求编号目录', '-01/-02']) {
      assert.ok(content.includes(keyword), `${parts.join('/')} 缺少父 / 子目录规则：${keyword}`);
    }
  }
});

test('02 模板包含需求基线与功能用例点要素', () => {
  assert.ok(existsSync(templatePath), '缺少 02 需求分析模板');
  const content = readNormalized(templatePath);
  for (const keyword of [
    '文档元信息',
    '变更记录',
    '需求 ID',
    '需求粒度',
    '原始需求',
    '功能需求',
    '业务规则',
    '非功能需求',
    '影响与依赖',
    '功能用例点',
    '变更影响',
    '风险',
  ]) {
    assert.ok(content.includes(keyword), `02 模板缺少：${keyword}`);
  }
});

test('02 模板包含红线规避字段', () => {
  const content = readNormalized(templatePath);
  for (const keyword of ['来源', '复用判定', '确认状态', '核实方式', '检索范围', '技术确认', '[待确认]']) {
    assert.ok(content.includes(keyword), `02 模板缺少红线字段：${keyword}`);
  }
  assert.ok(!content.includes('| 依据 |'), '02 模板不应包含依据列');
  assert.ok(!content.includes('path:line'), '02 模板不应要求代码位置');
});

test('02 模板包含 Mermaid 业务流程图、交互时序图与状态图', () => {
  const content = readNormalized(templatePath);
  const blocks = [...content.matchAll(/```mermaid\n([\s\S]*?)```/g)].map((match) => match[1]);
  assert.ok(blocks.some((block) => block.includes('flowchart')), '缺少业务流程图（flowchart）');
  assert.ok(blocks.some((block) => block.includes('sequenceDiagram')), '缺少交互时序图（sequenceDiagram）');
  assert.ok(blocks.some((block) => block.includes('stateDiagram-v2')), '缺少状态流转图（stateDiagram-v2）');
});

test('02 模板包含业务流程与交互过程（按实际需求输出）', () => {
  const content = readNormalized(templatePath);
  for (const keyword of ['业务流程', '交互过程', '不适用（原因）', '关联 FR', '状态流转']) {
    assert.ok(content.includes(keyword), `02 模板缺少业务流程/交互过程要素：${keyword}`);
  }
  assert.ok(content.includes('按实际需求输出'), '02 模板未声明按实际需求输出业务流程与交互过程');
  assert.ok(content.includes('不得凭空编造'), '02 模板未禁止编造业务流程/交互过程');
});

test('02 模板包含关键决策确认记录与阻塞项闭环', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '关键决策确认记录',
    '会话提问',
    '最终拍板结论',
    '人答复',
    '人确认的最终结论',
    '回填位置',
    '闭环状态',
    '未闭环',
    '本次需求分析是否完成',
    '确认完成',
  ]) {
    assert.ok(content.includes(keyword), `02 模板缺少关键决策确认要素：${keyword}`);
  }
});

test('02 模板明确主流程用编号列表且禁止 <br> 堆叠', () => {
  const content = readNormalized(templatePath);
  for (const keyword of ['主流程', '编号列表', '独立表格', '禁止用 `<br>`']) {
    assert.ok(content.includes(keyword), `02 模板缺少版式要求：${keyword}`);
  }
});

test('02 模板包含技术约束与待 03 决策', () => {
  const content = readNormalized(templatePath);
  for (const keyword of ['7.3 技术约束与待 03 决策', '待 03 确认']) {
    assert.ok(content.includes(keyword), `02 模板缺少技术约束分离：${keyword}`);
  }
});

test('02 模板说明生成正文时删除', () => {
  const content = readNormalized(templatePath);
  assert.ok(content.includes('生成正文时删除'), '模板说明未标注生成时删除');
});

test('02 模板包含会话总结、产出物路径确认与未完成返工', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '会话总结摘要',
    '产出物路径（全部）',
    '产出物路径确认',
    '确认完成 / 确认完成（带条件）/ 未完成',
    '未完成内容与返工记录',
    '人输入的未完成内容',
    '重新确认结果',
    '需求分析闭环',
    '当前会话',
  ]) {
    assert.ok(content.includes(keyword), `02 模板缺少会话总结/闭环要素：${keyword}`);
  }
});

test('02 链路文档包含会话总结、产出物路径与闭环确认', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'S6',
    '会话总结',
    '产出物路径',
    '弹出确认',
    '本次需求分析是否完成',
    '确认完成 / 确认完成（带条件）/ 未完成',
    '需求分析闭环',
    '未完成的内容',
    '未完成内容与返工记录',
    '返回',
  ]) {
    assert.ok(content.includes(keyword), `02 链路文档缺少会话总结/闭环机制：${keyword}`);
  }
});

test('02 模板包含人 + AI 审核确认与最终确认', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '关键决策确认与最终确认',
    '仅 H 类关键决策',
    'AI 自主决策摘要',
    '不要求人逐项确认',
    '人最终确认',
    '最终通过 / 最终通过（带条件）/ 驳回',
    '最终通过 / 最终通过（带条件）/ 驳回',
    '下游使用许可',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
  ]) {
    assert.ok(content.includes(keyword), `02 模板缺少人 + AI 审核字段：${keyword}`);
  }
});

test('02 链路文档包含关键决策对话确认与最终完成确认', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '关键决策对话确认',
    '会话中',
    '选项或思路',
    '人答复',
    '闭环',
    '所有 H 类关键决策与 02 阻塞项必须在会话中闭环',
    '本次需求分析是否完成',
    '12.1',
    '12.2',
    '不得代答',
  ]) {
    assert.ok(content.includes(keyword), `02 链路文档缺少关键决策确认机制：${keyword}`);
  }
});

test('02 链路文档包含业务流程与交互过程产出要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of ['业务流程', '交互过程', 'flowchart', 'sequenceDiagram', 'stateDiagram-v2', '不适用（原因）', '按实际需求']) {
    assert.ok(content.includes(keyword), `02 链路文档缺少业务流程/交互过程要求：${keyword}`);
  }
});

test('02 门禁清单包含 10 项并覆盖关键维度', () => {
  assert.ok(existsSync(checklistPath), '缺少 02 门禁检查清单');
  const content = readNormalized(checklistPath);
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '门禁检查项不是 10 项');
  for (const keyword of [
    '原始需求',
    '范围',
    '现状',
    '验收标准',
    '业务规则',
    '非功能',
    '影响',
    '用例点',
    '越界',
    '门禁',
    '20%',
    '下游准入',
    '检索范围',
    '技术确认',
    '不复制副本',
    '仅父级',
    '混合项',
    '备注列',
    'H 类关键决策',
    '确认通过',
    '驳回',
    '最终确认',
    '第 12',
    '关键决策对话确认',
    '逐项提问',
    '业务流程',
    '交互过程',
    'flowchart',
    'sequenceDiagram',
    '是否完成',
    '会话总结',
    '产出物路径',
    '弹出确认',
    '未完成内容与返工记录',
    '需求分析闭环',
  ]) {
    assert.ok(content.includes(keyword), `门禁清单缺少：${keyword}`);
  }
});

test('02 门禁清单包含阻塞级别与条件通过', () => {
  const content = readNormalized(checklistPath);
  for (const keyword of ['阻塞 02', '阻塞 03', '阻塞上线', '已通过（带条件）']) {
    assert.ok(content.includes(keyword), `门禁清单缺少阻塞/条件通过：${keyword}`);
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


test('02 链路文档包含五条红线落地机制', () => {
  const content = readNormalized(readmePath);
  for (const keyword of ['防幻觉', '防幻读', '防丢上下文', '防跳门禁', '防代码腐化']) {
    assert.ok(content.includes(keyword), `02 链路文档缺少红线：${keyword}`);
  }
  for (const keyword of ['复用判定', '原始需求原文', '人确认', '下游准入', '自检不留痕', '检索范围', '已通过（带条件）', 'H 类关键决策', '最终确认']) {
    assert.ok(content.includes(keyword), `02 链路文档缺少机制：${keyword}`);
  }
});
