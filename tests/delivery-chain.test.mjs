import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '07-delivery');
const readmePath = join(chainDir, 'README.md');
const checklistPath = join(chainDir, 'checklist.md');
const templatesDir = join(chainDir, 'templates');
const templatePath = join(templatesDir, '交付方案.md');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('07 交付链路文件与模板齐全', () => {
  assert.ok(existsSync(readmePath), '缺少 07 链路 README.md');
  assert.ok(existsSync(checklistPath), '缺少 07 门禁清单 checklist.md');
  assert.deepEqual(
    readdirSync(templatesDir).sort(),
    ['交付方案.md'].sort(),
    '07 模板文件缺失或命名不一致',
  );
});

test('07 链路文档声明需求等级、必需产出物与提交前门禁', () => {
  const content = readNormalized(readmePath);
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
    '08 审核',
    '04 需求原型',
    'S0',
    '提交前门禁',
    '必需产出物',
    '交付拦截清单',
    '不执行任何 git 操作',
    '不生成正式交付方案',
    '不登记索引',
    '逐项测试用例',
    '整体测试结论',
    '已测试 / 已审核代码',
    '已通过（带条件）',
    '默认按标准需求',
    '超出简单范围',
    '阻塞 07',
  ]) {
    assert.ok(content.includes(keyword), `07 链路文档缺少：${keyword}`);
  }
});

test('07 链路文档包含唯一新写交付方案、引用文档与必须内容', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '唯一新写交付物',
    '交付方案',
    '引用对应的文档',
    '只引用、不复制、不改写',
    '交付包复制与重命名',
    '<需求ID>-需求方案.md',
    '<需求ID>-技术方案.md',
    '<需求ID>-需求原型/',
    '<需求ID>-测试用例.md',
    '<需求ID>-交付方案.md',
    '共用父需求编号目录',
    '子需求不新建',
    '05 代码不复制',
    '需求索引',
    '2.0 需求目录索引',
    '基于代码',
    '变更摘要',
    '执行脚本',
    '备份',
    '回滚脚本',
    '部署环境',
    'Docker',
    'K8s',
    'Jenkins',
    '回滚方案',
    '生产验证',
    '适用性判定表',
    '按需适用',
    '不适用',
    '仅提交',
    '提交并部署',
    '不要求部署环境',
    '无脚本需求不要求执行脚本',
    '如需备份',
    '缺少回滚脚本不得执行',
  ]) {
    assert.ok(content.includes(keyword), `07 链路文档缺少交付方案要求：${keyword}`);
  }
});

test('07 链路文档包含两段确认、提交规范与安全约束', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '两段人工确认',
    '交付方案确认',
    '执行范围确认',
    '确认通过 / 驳回 / 待确认',
    '确认通过前不得执行任何 git / 部署操作',
    '不得代选',
    '选择提交并部署但',
    '不直接推送受保护分支、不 force push',
    '默认不自动合并',
    'GitLab MR/PR',
    '凭据',
    '不得写入',
    '账号密码',
    'Token',
    '密钥',
    'kubeconfig',
    '破坏性操作',
    '逐项再次向人确认',
  ]) {
    assert.ok(content.includes(keyword), `07 链路文档缺少确认/安全要求：${keyword}`);
  }
});

test('07 链路文档包含关键决策确认、10 项审核与最终确认闭环', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '关键决策对话确认',
    '2~4 个选项或思路',
    'AI 建议',
    '允许用户直接输入',
    'AI 不得代答',
    '会话中',
    '第 12.1 节',
    '第 12.2 节',
    '第 12.2 节',
    '10 项',
    'H 类关键决策',
    'S5',
    'S6',
    '会话总结',
    '全部产出物路径',
    '本次交付是否完成？',
    '弹出确认',
    '未完成内容与返工记录',
    '交付闭环',
    '下游准入',
    '2.7 交付方案 / 交付记录',
    '已提交并创建 MR（转交现有交付链路）',
    '已交付（带条件）',
    '已回滚',
    '不通过（待修复）',
  ]) {
    assert.ok(content.includes(keyword), `07 链路文档缺少确认闭环要求：${keyword}`);
  }
});

test('07 链路文档包含五条红线落地与 05 / 06 / 08 衔接', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '防幻觉',
    '防幻读',
    '防丢上下文',
    '防跳门禁',
    '防代码腐化',
    '05 → 07',
    '06 → 07',
    '07 → 08',
    '08 → 07',
    '05 会话交付说明',
    '不修改业务代码',
    '退回 05',
    'checklist.md',
    'templates/交付方案.md',
  ]) {
    assert.ok(content.includes(keyword), `07 链路文档缺少红线或衔接：${keyword}`);
  }
});

test('07 交付方案模板包含元信息、12 节结构与两段确认', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '文档元信息',
    '需求等级',
    '交付方案确认',
    '执行范围',
    '变更记录',
    '引用文档与交付产出物校验',
    '引用文档清单',
    '交付产出物齐全与通过校验',
    '逐项与整体测试通过确认',
    '交付范围与变更摘要',
    '交付方式、授权与适用性判定',
    '适用性判定表',
    '部署环境（按需）',
    '执行脚本（按需）',
    '前置备份',
    '回滚脚本',
    '回滚方案（按需）',
    '生产验证（按需）',
    '执行顺序与检查点',
    '执行结果记录',
    '交付结论与遗留条件',
    '风险、假设与变更记录',
    '12.1 交付关键决策确认记录',
    '12.1.1 交付方案确认',
    '12.1.2 执行范围确认',
    '12.1.3 其他关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '本次交付是否完成',
    '未完成内容与返工记录',
    '交付闭环',
    '不适用',
    '仅提交',
    '提交并部署',
  ]) {
    assert.ok(content.includes(keyword), `07 交付方案模板缺少：${keyword}`);
  }
  const sections = [...content.matchAll(/^## (\d+)\./gm)].map((match) => Number(match[1]));
  assert.deepEqual(sections, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], '07 模板顶层章节应为连续 1~12 节');
});

test('07 交付方案模板包含按需适用、备份、回滚与生产验证口径', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '按需',
    '不适用（原因）',
    '仅提交',
    '不适用（仅提交',
    '无脚本需求',
    '如需备份',
    '先备份',
    '回滚脚本',
    '回滚点',
    '生产验证',
    '健康检查',
    '版本 / 镜像一致性',
    '业务冒烟',
    '日志',
    '失败处置',
    '凭据',
    '不得写明文凭据',
    '不得伪造',
  ]) {
    assert.ok(content.includes(keyword), `07 模板缺少按需要求：${keyword}`);
  }
});

test('07 门禁清单包含 10 项并覆盖必查 / 按需与关键维度', () => {
  const content = readNormalized(checklistPath);
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '07 门禁检查项不是 10 项');
  for (const keyword of [
    '需求等级判定',
    '提交前产出物齐全',
    '逐项与整体测试通过',
    '唯一新写交付物',
    '引用文档一致性',
    '交付方案确认',
    '执行范围确认',
    '两段确认',
    '提交规范与 MR/PR',
    '执行脚本与前置备份',
    '按需',
    '部署环境与授权边界',
    '回滚方案',
    '打包、部署更新、生产验证',
    '关键决策确认',
    '索引登记',
    '最终确认闭环',
    '阻塞 07',
    '阻塞上线',
    '不执行任何 git 操作',
    '不生成正式交付方案',
    '不登记索引',
    '仅提交',
    '提交并部署',
    '缺少回滚脚本',
    '不得写入',
    '账号密码',
    '不得伪造',
  ]) {
    assert.ok(content.includes(keyword), `07 门禁清单缺少：${keyword}`);
  }
});

test('全局索引模板登记 2.7 交付方案 / 交付记录与 07 行', () => {
  const content = readNormalized(indexPath);
  for (const keyword of [
    '2.7 交付方案 / 交付记录',
    '07-delivery/<需求ID>-<需求名称>.md',
    '2.0 需求目录索引',
    '<需求ID>-需求方案.md',
    '<需求ID>-技术方案.md',
    '<需求ID>-测试用例.md',
    '<需求ID>-交付方案.md',
    '交付包复制与重命名',
    '需求等级',
    '标准需求 / 简单需求',
    '交付方案确认',
    '执行范围',
    '待确认 / 仅提交 / 提交并部署',
    '已提交并创建 MR（转交现有交付链路）',
    '已交付（带条件）',
    '已回滚',
    '需要交付方案',
    '07 交付链路在交付方案成文',
  ]) {
    assert.ok(content.includes(keyword), `索引模板缺少 07 交付登记：${keyword}`);
  }
});

test('08 审核链路包含第五部分交付审核（07）与专项清单', () => {
  const review = readNormalized(join(root, 'core', 'chains', '08-review', 'README.md'));
  for (const keyword of [
    '第五部分：交付审核（07）',
    '上线运行 / 验收',
    'checklist-delivery.md',
    '07 专属清单',
    '不修改交付方案',
    '不覆盖 07 链路内确认',
    '2.3 审核记录',
    '第二部分：技术方案审核（03）',
  ]) {
    assert.ok(review.includes(keyword), `08 审核链路缺少交付审核要求：${keyword}`);
  }
  const reviewChecklistPath = join(root, 'core', 'chains', '08-review', 'checklist-delivery.md');
  assert.ok(existsSync(reviewChecklistPath), '缺少 07 交付审核专项清单');
  const reviewChecklist = readNormalized(reviewChecklistPath);
  for (const keyword of [
    '事实与准入',
    '交付方案与引用',
    '两段确认与提交 / MR',
    '执行证据、生产验证与回滚',
    '记录、索引与上线 / 验收',
    '独立新会话',
    '逐项测试',
    '整体测试',
    '按需适用',
    '不适用',
    '引用文档',
    '备份',
    '回滚',
    '生产验证',
    '不修改交付方案',
    '2.3 审核记录',
  ]) {
    assert.ok(reviewChecklist.includes(keyword), `07 交付审核专项清单缺少：${keyword}`);
  }
});
