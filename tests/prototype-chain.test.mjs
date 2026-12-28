import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '04-prototype-design');
const readmePath = join(chainDir, 'README.md');
const checklistPath = join(chainDir, 'checklist.md');
const templatesDir = join(chainDir, 'templates');
const indexPath = join(root, 'core', 'templates', '00-索引.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('04 需求原型设计链路文件与模板齐全', () => {
  assert.ok(existsSync(readmePath), '缺少 04 链路 README.md');
  assert.ok(existsSync(checklistPath), '缺少 04 门禁清单 checklist.md');
  assert.deepEqual(
    readdirSync(templatesDir).sort(),
    ['HTML原型.html', '原型说明.md'].sort(),
    '04 模板文件缺失或命名不一致',
  );
});

test('04 链路文档声明定位、输入模式、HTML / Vue 形态与输出位置', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '04-prototype-design/',
    'docs/snail-vibecoding/<需求编号>/README.md',
    '需求编号与需求描述',
    '需求索引',
    'docs/snail-vibecoding/README.md',
    '不得写入 `.snail-vibecoding/`',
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
    '简单需求',
    '项目源码',
    'package.json',
    '技术栈',
    '不得脱离 03 技术方案与项目既有技术栈',
    '未写清楚',
    '退回 03',
    '超范围',
    '阻塞 04',
    '本次需求原型设计是否完成',
    '弹出确认',
    '未完成',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `04 链路文档缺少：${keyword}`);
  }
});

test('04 链路文档包含关键决策对话确认强制规则（问题、选项、允许输入）', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '关键决策对话确认',
    '会话提问',
    '问题',
    '2~4 个选项',
    '建议',
    '允许用户直接输入',
    '用户自己输入',
    '不得代答',
    '自行假设',
    '默认选择',
    '[待确认]',
    '保持暂停',
    '关键决策确认记录',
    'Closed / Open',
    '未闭环',
  ]) {
    assert.ok(content.includes(keyword), `04 链路缺少关键决策确认要求：${keyword}`);
  }
});

test('04 链路文档包含 HTML / Vue 规范与静态 mock 边界', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    'index.html',
    '零构建、零安装',
    'Vue 3 + Vite',
    'npm install',
    'npm run dev',
    'npm run build',
    'mock-data.js',
    'src/mock/',
    '脱敏假数据',
    '不发起真实网络请求',
    '不接真实后端',
    '不做真实鉴权',
    '原型形态选型规则',
    '一个页面 HTML 能清晰表达',
    'HTML 完成难度大时用',
  ]) {
    assert.ok(content.includes(keyword), `04 链路缺少形态或 mock 要求：${keyword}`);
  }
});

test('04 门禁清单包含 10 项并覆盖关键维度', () => {
  const content = readNormalized(checklistPath);
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '门禁检查项不是 10 项');
  for (const keyword of [
    '输入准入',
    '原型形态选型',
    'HTML 形态规范',
    'Vue 形态规范',
    '静态 mock 数据规范',
    '页面、交互与原型质量',
    '技术栈与源码核实',
    '不得脱离 03 技术方案与项目既有技术栈',
    '关键决策对话确认',
    '问题',
    '选项',
    '用户自己输入',
    '不得代答',
    '本次需求原型设计是否完成',
    '阻塞 04',
    '需求索引',
  ]) {
    assert.ok(content.includes(keyword), `04 门禁清单缺少：${keyword}`);
  }
});

test('04 原型说明模板覆盖元信息、映射、关键决策确认与最终确认', () => {
  const content = readNormalized(join(templatesDir, '原型说明.md'));
  for (const keyword of [
    '文档元信息',
    '原型形态',
    '形态选型理由',
    '运行方式',
    '技术栈与依据',
    '2.3 技术栈与项目源码核实记录',
    '项目源码 / 配置核实',
    '静态 mock',
    '页面、交互与需求映射',
    '关键决策确认记录',
    '问题',
    '选项',
    '人答复',
    '回填位置',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    '最终确认结论',
    '本次需求原型设计是否完成',
    '未完成内容与返工记录',
    '需求原型设计闭环',
    '变更记录',
  ]) {
    assert.ok(content.includes(keyword), `04 原型说明模板缺少：${keyword}`);
  }
});

test('04 HTML 原型模板为可直接打开的静态页面骨架', () => {
  const content = readNormalized(join(templatesDir, 'HTML原型.html'));
  for (const keyword of ['<!DOCTYPE html>', 'MOCK_DATA', '静态 mock', '禁止发起真实网络请求', 'renderList']) {
    assert.ok(content.includes(keyword), `04 HTML 模板缺少：${keyword}`);
  }
  assert.ok(!/https?:\/\//.test(content), 'HTML 模板不应依赖外部在线资源');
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


test('04 链路与 08 需求原型审核、03 / 05 链路衔接完整', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '04 → 05',
    '04 → 06',
    '04 → 08',
    '05 代码开发',
    '需求原型设计闭环',
    '五条红线',
    '防幻觉',
    '防幻读',
    '防丢失上下文',
    '防跳门禁',
    '防代码腐化',
  ]) {
    assert.ok(content.includes(keyword), `04 链路衔接或红线缺少：${keyword}`);
  }
  const review = readNormalized(join(root, 'core', 'chains', '08-review', 'README.md'));
  for (const keyword of ['第四部分：需求原型审核（04）', '05 代码开发', '04 专属清单', '不修改原型文件', '需求索引']) {
    assert.ok(review.includes(keyword), `08 审核链路缺少需求原型审核：${keyword}`);
  }
});
