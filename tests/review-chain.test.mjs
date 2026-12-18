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
const technicalChecklistPath = join(chainDir, 'checklist-technical-design.md');
const codeChecklistPath = join(chainDir, 'checklist-code-development.md');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('08 审核链路声明输出位置、索引、独立会话与反向更新', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'docs/snail-vibecoding/<需求编号>/08-review/',
    '<需求ID>-<审核类型>-第N轮.md',
    '父 / 子需求共用父需求编号目录',
    'REQ-20261215-01-01-需求分析审核-第1轮.md',
    'REQ-20261215-01-需求分析审核-第1轮.md',
    'docs/snail-vibecoding/<需求编号>/README.md',
    '需求编号与需求描述',
    '新建第 N+1 轮',
    '01-onboarding/<对象>-项目熟悉审核-第N轮.md',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
    '一轮审核只产出一份审核记录文档',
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

test('08 审核链路包含关键决策对话确认与人最终确认', () => {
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
    assert.ok(content.includes(keyword), `08 链路文档缺少关键决策确认机制：${keyword}`);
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
    '一轮审核只产出一份审核记录文档',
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

test('08 审核记录模板包含关键决策确认、反向更新与最终确认区块', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '关键决策确认记录',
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
    '04 需求原型设计',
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
    'H 类关键决策闭环',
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

test('全局索引模板为简化需求目录索引', () => {
  const content = readNormalized(indexPath);
  for (const keyword of ['目录结构', '需求目录索引', '需求编号', '需求描述', '子需求不单独登记']) {
    assert.ok(content.includes(keyword), `索引模板缺少需求目录索引字段：${keyword}`);
  }
  for (const forbidden of ['2.0 需求目录索引', '2.2 需求分析文档', '2.3 审核记录', '2.4 技术方案设计文档', '2.5 测试用例 / 测试结果', '2.6 需求原型', '2.7 交付方案 / 交付记录', '02-requirement-analysis/', '03-technical-design/', '04-prototype-design/', '06-testing/', '07-delivery/', '08-review/']) {
    assert.ok(!content.includes(forbidden), `索引模板不应维护链路明细：${forbidden}`);
  }
});


test('08 第二部分技术方案审核包含全栈技术开发视角与四维要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '第二部分：技术方案审核（03）',
    '全栈技术开发',
    '04 需求原型设计 / 05 代码开发',
    '事实',
    '业务',
    '可靠',
    '安全',
    '源码',
    '官方文档',
    '成熟开源项目',
    '凭空捏造',
    '现有项目',
    '可实现',
    '稳定运行',
    '数据流程',
    '安全漏洞',
    'SQL 注入',
    '流入编码',
    'checklist-technical-design.md',
    '独立审核（08）',
    '方案版本',
    '11.2',
    '不覆盖',
    '带条件',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少技术方案审核要求：${keyword}`);
  }
});

test('08 技术方案审核专项清单存在并覆盖四维与流入编码', () => {
  assert.ok(existsSync(technicalChecklistPath), '缺少 03 技术方案审核专项清单');
  const content = readNormalized(technicalChecklistPath);
  const headings = [...content.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
  for (const heading of headings) {
    assert.ok(heading.length > 0, '专项清单章节标题为空');
  }
  for (const keyword of [
    '事实',
    '业务',
    '可靠',
    '安全',
    '流入编码',
    '源码',
    '官方文档',
    '成熟开源项目',
    '不得凭空捏造',
    '悬空编号',
    '现有项目',
    '技术栈',
    '可实现',
    '稳定运行',
    '数据流程',
    '数据不丢失',
    '不重复',
    '迁移',
    '回滚',
    '质量属性',
    '安全漏洞',
    'SQL 注入',
    'XSS',
    'CSRF',
    'SSRF',
    '敏感数据',
    '密钥',
    '审计日志',
    '独立新会话',
    '不执行',
    '不向 03 正文第 12.1 / 12.2 回填',
    '11.2',
    '带条件',
  ]) {
    assert.ok(content.includes(keyword), `03 技术方案审核专项清单缺少：${keyword}`);
  }
  assert.ok(content.includes('F1'), '专项清单缺少事实维度检查项');
  assert.ok(content.includes('B1'), '专项清单缺少业务维度检查项');
  assert.ok(content.includes('R1'), '专项清单缺少可靠维度检查项');
  assert.ok(content.includes('S1'), '专项清单缺少安全维度检查项');
  assert.ok(content.includes('C1'), '专项清单缺少流入编码维度检查项');
});

test('03 模板与 08 模板包含技术方案审核衔接字段', () => {
  const technicalTemplate = readNormalized(
    join(root, 'core', 'chains', '03-technical-design', 'templates', '技术方案.md'),
  );
  for (const keyword of ['方案版本', '独立审核（08）', '审核记录', '不覆盖第 12.1 / 12.2']) {
    assert.ok(technicalTemplate.includes(keyword), `03 模板缺少 08 衔接字段：${keyword}`);
  }
  const reviewTemplate = readNormalized(templatePath);
  for (const keyword of ['checklist-technical-design.md', '独立审核（08）', '11.2', '不覆盖 03']) {
    assert.ok(reviewTemplate.includes(keyword), `08 模板缺少技术方案审核说明：${keyword}`);
  }
});

test('08 审核清单引用技术方案审核专项清单并明确 03 口径', () => {
  const content = readNormalized(checklistPath);
  for (const keyword of [
    'checklist-technical-design.md',
    '全栈技术开发',
    '事实',
    '业务',
    '可靠',
    '安全',
    '流入编码',
    '仅作判定标准',
    '不覆盖',
    '11.2',
    'SQL 注入',
  ]) {
    assert.ok(content.includes(keyword), `08 通用清单缺少技术方案审核口径：${keyword}`);
  }
});

test('08 第三部分代码开发审核包含 06 测试视角、两种输入模式与不修改代码约束', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '第三部分：代码开发审核（05）',
    '06 测试',
    'checklist-code-development.md',
    '05 专属清单',
    '业务',
    '质量',
    '安全',
    '业务是否闭环',
    '可读性',
    '稳定性',
    '内存泄漏',
    'SQL 注入',
    '事实与准入',
    '需求与方案覆盖',
    '代码质量与防腐化',
    '06 测试视角与验证',
    '流转与放行',
    '技术方案模式',
    '轻量需求模式',
    '基线 commit',
    '目标 commit',
    '05 会话交付说明',
    '不修改被审代码',
    '不覆盖 05 链路内确认',
    '需求索引',
    '不修改代码',
    '重新独立审核',
    '06 / 07',
    '通过（带条件）',
    '当前代码基线一致',
    '文件 / 符号 / 行号',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少代码开发审核要求：${keyword}`);
  }
});

test('08 代码开发审核专项清单存在并覆盖事实、一致、质量、可靠、安全、测试与放行', () => {
  assert.ok(existsSync(codeChecklistPath), '缺少 05 代码开发审核专项清单');
  const content = readNormalized(codeChecklistPath);
  const headings = [...content.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
  for (const heading of headings) {
    assert.ok(heading.length > 0, '代码开发审核专项清单章节标题为空');
  }
  for (const keyword of [
    '事实与准入',
    '需求与方案覆盖',
    '代码质量与防腐化',
    '可靠',
    '安全',
    '业务闭环',
    '可读性',
    '稳定性',
    '内存泄漏',
    '资源泄漏',
    '06 测试视角',
    '流转与放行',
    '技术方案模式',
    '轻量需求模式',
    '基线 commit',
    '目标 commit',
    '05 会话交付说明',
    '未编造',
    '注释',
    '本次新增 / 修改的代码',
    '未改动的既有代码',
    '不得补注释',
    '同域兄弟文件',
    '2 处及以上',
    '影响清单',
    'SQL 注入',
    'XSS',
    'CSRF',
    'SSRF',
    '敏感数据',
    '密钥',
    '迁移',
    '回滚',
    '验证矩阵',
    '不得只跑少量纯逻辑单测',
    '独立新会话',
    '不执行',
    '不修改被审代码',
    '文件 / 符号 / 行号',
    '带条件',
  ]) {
    assert.ok(content.includes(keyword), `05 代码开发审核专项清单缺少：${keyword}`);
  }
  assert.ok(content.includes('F1'), '专项清单缺少事实与准入检查项');
  assert.ok(content.includes('B1'), '专项清单缺少需求与方案覆盖检查项');
  assert.ok(content.includes('Q1'), '专项清单缺少代码质量检查项');
  assert.ok(content.includes('R1'), '专项清单缺少可靠检查项');
  assert.ok(content.includes('S1'), '专项清单缺少安全检查项');
  assert.ok(content.includes('T1'), '专项清单缺少 06 测试视角检查项');
  assert.ok(content.includes('C1'), '专项清单缺少流转与放行检查项');
});

test('08 第四部分需求原型审核包含 05 代码开发视角与不修改约束', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '第四部分：需求原型审核（04）',
    '05 代码开发',
    '04 专属清单',
    '原型 README',
    '静态 mock',
    '不修改原型文件',
    '不覆盖 04 链路内确认',
    '需求索引',
    '被审原型 README 版本',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少需求原型审核要求：${keyword}`);
  }
  const checklist = readNormalized(checklistPath);
  for (const keyword of ['需求原型审核（04）专项检查', '05 代码开发', '静态 mock', '不修改原型文件', '需求索引']) {
    assert.ok(checklist.includes(keyword), `08 通用清单缺少需求原型审核口径：${keyword}`);
  }
  const template = readNormalized(templatePath);
  for (const keyword of [
    '原型产出物',
    '被审原型范围（需求原型审核）',
    '04 链路内确认结果（需求原型审核）',
    '需求原型审核记录登记',
    '不修改原型文件',
    '04 专属 10 项清单',
  ]) {
    assert.ok(template.includes(keyword), `08 审核记录模板缺少需求原型审核字段：${keyword}`);
  }
});

test('08 审核记录模板包含代码开发审核字段与定位例外', () => {
  const content = readNormalized(templatePath);
  for (const keyword of [
    '被审对象类型',
    '审核维度',
    '代码任务',
    '基线 commit',
    '目标 commit',
    '05 链路内确认结果',
    '验证命令与结果',
    'checklist-code-development.md',
    '05 代码开发审核专项',
    '业务 / 质量 / 安全',
    '内存泄漏',
    'SQL 注入',
    '不修改被审代码',
    '代码开发审核不修改代码与文档',
    '文件 / 符号 / 行号',
    '不覆盖 05',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `08 模板缺少代码开发审核字段或约束：${keyword}`);
  }
});

test('08 通用清单包含代码开发审核口径并引用专项清单', () => {
  const content = readNormalized(checklistPath);
  for (const keyword of [
    'checklist-code-development.md',
    '05 专属清单',
    '06 测试',
    '代码开发审核',
    '事实与准入',
    '需求与方案覆盖',
    '代码质量与防腐化',
    '06 测试视角与验证',
    '流转与放行',
    '不修改代码',
    '不覆盖 05 链路内确认',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `08 通用清单缺少代码开发审核口径：${keyword}`);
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


test('08 第五部分交付审核包含上线 / 验收视角与不修改交付方案约束', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '第五部分：交付审核（07）',
    '上线运行 / 验收',
    'checklist-delivery.md',
    '07 专属清单',
    '交付方案',
    '引用文档',
    '适用性判定',
    '两段确认',
    '生产验证',
    '回滚',
    '不修改交付方案',
    '不覆盖 07 链路内确认',
    '需求索引',
    '重新独立审核',
  ]) {
    assert.ok(content.includes(keyword), `08 链路文档缺少交付审核要求：${keyword}`);
  }
  const deliveryChecklistPath = join(root, 'core', 'chains', '08-review', 'checklist-delivery.md');
  assert.ok(existsSync(deliveryChecklistPath), '缺少 07 交付审核专项清单');
  const deliveryChecklist = readNormalized(deliveryChecklistPath);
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
    '回滚脚本',
    '生产验证',
    '不修改交付方案',
    '需求索引',
  ]) {
    assert.ok(deliveryChecklist.includes(keyword), `07 交付审核专项清单缺少：${keyword}`);
  }
  const template = readNormalized(templatePath);
  for (const keyword of [
    '交付方案',
    '被审交付方案范围（交付审核）',
    '07 链路内确认结果（交付审核）',
    'checklist-delivery.md',
    '不修改交付方案',
    '不覆盖 07',
    '需求索引',
  ]) {
    assert.ok(template.includes(keyword), `08 审核记录模板缺少交付审核字段：${keyword}`);
  }
});
