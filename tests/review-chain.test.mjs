import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '08-review');
const readmePath = join(chainDir, 'README.md');
const checklistPath = join(chainDir, 'checklist.md');
const templatePath = join(chainDir, 'templates', '审核记录.md');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('08 审核链路声明输出位置、索引、独立会话与反向更新', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'docs/snail-vibecoding/08-review/',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '一次审核只产出一份审核记录文档',
    '人 + AI',
    '独立新会话',
    '上游链路产出物',
    '下一个链路',
    '技术方案设计',
    '官方文档',
    '需求方案',
    '对话式',
    '审核不通过项',
    '按章节模式',
    '原因',
    '修订',
    '不使用多表格',
    '反向更新',
    '标记审核通过',
    'S0',
    'S6',
    'checklist.md',
    'templates/审核记录.md',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少：${keyword}`);
  }
});

test('08 审核链路包含独立会话硬约束', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '不得与生成或修改被审产出物的会话相同',
    '拒绝审核',
    '提示用户新开会话',
    '审核独立性',
    '独立新会话',
    '不依赖产出会话记忆',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少独立会话约束：${keyword}`);
  }
});

test('08 审核链路包含对话式确认与人最终确认', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '无法判定',
    '选项',
    '思路',
    '人答复',
    'AI 不得代答',
    '确认通过 / 驳回',
    '人最终确认',
    'AI 不得单方宣布通过',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少对话确认机制：${keyword}`);
  }
});

test('08 审核记录模板按章节只写不通过项且不使用表格', () => {
  assert.ok(existsSync(templatePath), '缺少 08 审核记录模板');
  const content = readNormalized(templatePath);
  for (const keyword of [
    '审核记录元信息',
    '被审文档',
    '所属链路',
    '下一个链路（审核视角）',
    '审核依据',
    '审核会话独立性',
    '独立新会话',
    '状态',
    '审核结论',
    '变更记录',
    '审核不通过项',
    '一次审核只产出一份审核记录文档',
    '1、<被审文档 1 名称>',
    '1.1、<审核不通过项的描述>',
    '2、<被审文档 2 名称>',
    '原因：',
    '修订：',
    '只写审核不通过项',
    '不使用多表格',
  ]) {
    assert.ok(content.includes(keyword), `08 审核记录模板缺少：${keyword}`);
  }
  assert.ok(!/\|\s*-{3,}\s*\|/.test(content), '08 审核记录模板不应使用表格');
  assert.ok(!content.includes('通过原因'), '08 审核记录模板不应要求逐项写通过原因');
  assert.ok(!content.includes('审核结果'), '08 审核记录模板不应包含审核结果表');
});

test('08 审核记录模板包含对话确认、反向更新与最终确认区块', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '对话确认记录',
    '情形：',
    '选项 / 思路：',
    '人答复：',
    '处理结论：',
    '人最终确认与反向更新',
    '人最终确认：',
    '审核记录最终状态：',
    '输入文档审核后状态：',
    '元信息更新：',
    '正文修改：',
    '下游使用许可：',
  ]) {
    assert.ok(content.includes(keyword), `08 审核记录模板缺少区块或字段：${keyword}`);
  }
});

test('08 审核记录模板要求仅人确认通过后反向更新', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '仅在 S5 人最终确认「确认通过」后填写并执行',
    '驳回时保持输入文档原状态与原文',
    '不得改写原始需求原文',
    '不写代码位置 / 行号',
  ]) {
    assert.ok(content.includes(keyword), `08 审核记录模板缺少反向更新约束：${keyword}`);
  }
});

test('08 审核链路包含下一个链路视角要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '下一个链路',
    '下一个链路视角',
    '02 需求分析',
    '03 技术方案设计',
    '技术人员',
    '项目技术栈',
    '04 Demo 设计',
    '05 代码开发',
    '项目源码',
    '官方文档',
    '需求方案',
    '审核依据',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少下一个链路视角要求：${keyword}`);
  }
});

test('08 通用门禁清单包含 10 项并覆盖关键维度', () => {
  assert.ok(existsSync(checklistPath), '缺少 08 通用门禁检查清单');
  const content = readNormalized(checklistPath);
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '门禁检查项不是 10 项');
  for (const keyword of [
    '审核独立性',
    '输入锚定',
    '审核项完整与下游视角',
    '防幻觉',
    '防幻读',
    '范围锚定',
    '对话确认闭环',
    '审核记录质量',
    '反向更新正确',
    '安全与真实',
    '下一个链路视角',
    '02 需求分析',
    '03 技术方案设计',
    '官方文档',
    '需求方案',
  ]) {
    assert.ok(content.includes(keyword), `08 通用门禁清单缺少检查维度：${keyword}`);
  }
});

test('08 通用门禁清单声明独立会话与通过后反向更新', () => {
  const content = readNormalized(checklistPath);
  for (const keyword of [
    '独立新会话',
    '不得与产出或修改被审文档的会话相同',
    '人最终确认',
    '确认通过',
    '只写审核不通过项',
    '原因',
    '修订',
    '不使用多表格',
    '驳回',
    'AI 不得代填人确认',
  ]) {
    assert.ok(content.includes(keyword), `08 通用门禁清单缺少约束：${keyword}`);
  }
});

test('全局索引模板登记 08 审核记录与 2.3 表', () => {
  const content = readNormalized(indexPath);
  assert.ok(content.includes('08-review/'), '索引模板未登记 08-review 目录');
  assert.ok(content.includes('08-review/审核记录.md'), '索引模板未登记单份审核记录');
  assert.ok(content.includes('2.3 审核记录'), '索引模板缺少 2.3 审核记录表');
  assert.ok(content.includes('审核状态'), '索引模板缺少审核状态列');
  assert.ok(content.includes('审核结论'), '索引模板缺少审核结论列');
  assert.ok(content.includes('人最终确认'), '索引模板缺少人最终确认列');
});
