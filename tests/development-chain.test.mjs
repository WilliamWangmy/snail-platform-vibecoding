import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chainDir = join(root, 'core', 'chains', '05-development');
const readmePath = join(chainDir, 'README.md');
const checklistPath = join(chainDir, 'checklist.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('05 链路文档声明代码即产出物、不产出文档且无模板', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '05-development/',
    '代码即产出物',
    '不产出任何文档',
    '不产出 `05-development/` 文档',
    '不更新需求索引与全局索引',
    '需求索引',
    '不写入 `.snail-vibecoding/`',
    '不落状态文件',
    '无产出物模板',
    '技术方案模式',
    '轻量需求模式',
    'S0',
    'S5',
    'S6',
    'checklist.md',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少：${keyword}`);
  }
  assert.ok(!existsSync(join(chainDir, 'templates')), '05 代码开发不产出文档，不应存在 templates 目录');
});

test('05 链路文档包含技术方案模式准入与 03 衔接', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '输入准入',
    '03 下游准入',
    '已通过（带条件）',
    '第 12.2 节',
    '第 12.1 节',
    '02 技术确认',
    '阻塞 05',
    '独立审核（08）',
    '代码基线 commit',
    '同时提供 03 技术方案与需求描述时',
    '以 03 技术方案为准',
    '不修改 02 / 03 / 04 文档',
    '退回 03',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少技术方案输入要求：${keyword}`);
  }
});

test('05 链路文档包含轻量需求模式与超范围升级处理', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '简单需求',
    '单一目标',
    '少量文件',
    '不新增模块',
    '对外接口契约',
    '数据模型',
    '不引入新依赖',
    '超出简单需求范围',
    '转 03 技术方案设计链路',
    '拆分需求',
    '人明确确认',
    '记录人确认理由',
    '不得自行扩大范围',
    '待确认',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少轻量需求要求：${keyword}`);
  }
});

test('05 链路文档包含注释、编码规范与四项代码质量要求', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '改动范围与注释边界（强制）',
    '注释完善（强制）',
    '本次新增的方法 / 函数必须有精简注释',
    '本次修改的方法 / 函数',
    '未改动的既有代码',
    '关键参数',
    '精简',
    '不啰嗦',
    '复述代码字面',
    '过期注释',
    '项目编码规范',
    '通用编码规范',
    '可读性',
    '复用性',
    '可靠性',
    '安全性',
    'SQL 注入',
    'XSS',
    'CSRF',
    'SSRF',
    '密钥',
    '敏感数据',
    '重复逻辑',
    '模块边界',
    '事务',
    '幂等',
    '回滚',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少代码质量要求：${keyword}`);
  }
});

test('05 链路文档包含代码上下文关联、影响确认与暂停提问规则', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '代码上下文关联与影响确认（强制）',
    '修改任何代码（包括单行修改）前',
    '当前文件前后逻辑',
    '调用方 / 被调用方',
    '上下游业务链路',
    '前后业务',
    '相邻逻辑',
    '暂停修改',
    '以提问方式向人说明改动点、上下文关联与影响',
    '给出 2~4 个选项或思路 + AI 建议',
    '允许用户自己输入方案 / 说明',
    '影响范围不明确、处理方式不明确，或人未指明如何进行时，必须暂停开发',
    '不得靠猜测、默认假设或自行决定继续',
    '修改完成后复核上下文一致性',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少上下文关联要求：${keyword}`);
  }
});

test('05 链路文档包含多语言注释要求与反例', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '多语言覆盖',
    'Java 类 / 接口 / 枚举 / record',
    'Vue 页面函数',
    '事件处理',
    'computed',
    'composable',
    '类型 / 字段 / 关键参数',
    '校验注解',
    '@NotBlank',
    '构造器 / 构造函数',
    '不得只有文件头注释而类内方法 / 函数 / 事件处理无注释',
    '反例',
    'Java `record` 字段只有校验注解无注释',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少多语言注释要求：${keyword}`);
  }
});

test('05 链路文档包含复用判据与同域重复提取规则', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '复用与防重复检查',
    '同域兄弟文件',
    '同模块页面',
    '同层 service',
    '同域工具类',
    '2 处及以上',
    '共享工具 / composable / support 类',
    '状态标签',
    '时间格式化',
    '登录守卫',
    '`trim` / `safeMessage`',
    '禁止复制粘贴',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少复用判据：${keyword}`);
  }
});

test('05 链路文档包含共享改动影响清单与确认闭环', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '共享改动先出影响清单',
    '共享接口、公共类型 / DTO、全局配置、白名单、脱敏名单、公共组件',
    '全仓检索调用方 / 实现方 / 前后端消费者',
    '影响清单',
    '改动点、影响文件 / 模块 / 端、影响类型、是否改变对外行为 / 语义、拟处理方式与回归点',
    '人未答复或答复不明确时保持暂停',
    '不得先按假设改代码再补问',
    'S6 会话总结必须复述影响清单、H 类人确认结果与未决影响',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少影响清单要求：${keyword}`);
  }
});

test('05 链路文档包含受影响端验证矩阵', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '验证矩阵（受影响端全量验证）',
    '不得只跑少量纯逻辑单测或只验证单个模块',
    '后端（Java / Maven 等）',
    '受影响模块编译',
    '管理端（Vue / TS 等）',
    'typecheck / lint',
    '移动端（uni-app / Vue / TS 等）',
    '数据库迁移',
    '迁移脚本语法 / 可执行性检查',
    '共享改动（接口 / 类型 / 配置 / 白名单 / 脱敏名单 / 公共组件）',
    '逐项真实报告命令与结果',
    '未执行项必须说明原因、影响与风险',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少验证矩阵要求：${keyword}`);
  }
});

test('05 链路文档包含索引口径说明', () => {
  const content = readNormalized(readmePath);
  for (const keyword of ['索引口径', '旧模板的 `05-development/` 行', '不影响 05 交付', '不登记 05 文档']) {
    assert.ok(content.includes(keyword), `05 链路文档缺少索引口径说明：${keyword}`);
  }
});

test('05 链路文档包含关键决策确认、人 + AI 审核与最终确认闭环', () => {
  const content = readNormalized(readmePath);
  for (const keyword of [
    '关键决策对话确认',
    '选项',
    '输入',
    '不得代答',
    'H 类关键决策',
    '不要求人逐项确认',
    '本次代码开发是否完成',
    '确认完成 / 确认完成（带条件）/ 未完成',
    '弹出确认',
    '会话总结',
    '未完成',
    '返工',
    'AI 按证据判定完成（流水线模式）',
    'AI 不得代选或跳过确认',
    '第三部分：代码开发审核（05）',
    '项目要求或人指定',
    '独立新会话',
    '不修改代码',
    '不覆盖 05 链路内 S5 自检与 S6 最终确认',
    '默认不执行 Git 提交',
    '不产出文档',
  ]) {
    assert.ok(content.includes(keyword), `05 链路文档缺少确认闭环要求：${keyword}`);
  }
});

test('05 链路文档包含五条红线落地机制与下游准入', () => {
  const content = readNormalized(readmePath);
  for (const keyword of ['防幻觉', '防幻读', '防丢上下文', '防跳门禁', '防代码腐化', '下游准入', '05 阻塞项', '继承上游条件']) {
    assert.ok(content.includes(keyword), `05 链路文档缺少红线 / 门禁要求：${keyword}`);
  }
});

test('05 门禁清单包含 10 项且覆盖注释、规范、质量与最终确认', () => {
  assert.ok(existsSync(checklistPath), '缺少 05 门禁检查清单');
  const content = readNormalized(checklistPath);
  const rows = [...content.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.deepEqual(rows.slice(0, 10), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], '门禁检查项不是 10 项');
  for (const keyword of [
    '改动范围与注释边界（强制）',
    '只修改技术方案 / 本次需求实现必需改动的代码',
    '与本次需求 / 技术实现无关的既有代码',
    '注释只针对本次新增 / 修改的代码',
    '未改动的既有代码行 / 方法 / 函数 / 类 / 字段不得补注释',
    '不得为满足注释要求扩大 diff',
    '纯注释 / 纯格式化 / 重构 hunk',
    '复用提取仅限本次新增 / 修改涉及的逻辑',
    '不产出任何文档',
    '输入模式',
    '技术方案模式',
    '轻量需求模式',
    '03 下游准入',
    '阻塞 05',
    '上下文关联与影响确认',
    '前后业务',
    '调用方 / 被调用方',
    '相邻逻辑',
    '暂停开发',
    '猜测',
    '用户自己输入',
    '处理方式未指明',
    '索引口径',
    '旧模板',
    '不影响 05 交付',
    '不登记 05 文档',
    '覆盖所有语言与改动文件',
    'Vue 页面函数',
    '事件处理',
    'computed',
    'composable',
    '不得只有文件头注释',
    '反例',
    '复用要求',
    '同域兄弟文件',
    '2 处及以上',
    '状态标签',
    '时间格式化',
    '登录守卫',
    'safeMessage',
    '全仓检索调用方 / 实现方 / 前后端消费者',
    '影响清单',
    '不得先按假设改代码再补问',
    '共享改动影响清单中命中 H 类的事项未确认',
    '验证矩阵',
    '受影响端',
    '迁移脚本',
    'typecheck / lint',
    '不得只跑少量纯逻辑单测',
    '未执行项说明原因 / 影响 / 风险',
    '注释',
    '本次新增的方法 / 函数',
    '关键参数',
    '每行改动代码',
    '项目编码规范',
    '通用规范',
    '可读性',
    '复用性',
    '可靠性',
    '安全性',
    'SQL 注入',
    '敏感数据',
    '验证真实性',
    '会话总结',
    '本次代码开发是否完成',
    '弹出确认',
    '确认完成 / 确认完成（带条件）/ 未完成',
    '未完成',
    '返工',
    '20%',
    '05 阻塞项',
    '阻塞 06',
    '阻塞 07 / 阻塞上线',
    '08 代码开发审核（05）衔接',
    '第三部分：代码开发审核（05）',
    '不覆盖 05 链路内 S5 自检与 S6 最终确认',
    '被审 commit 与当前代码基线一致',
  ]) {
    assert.ok(content.includes(keyword), `05 门禁清单缺少：${keyword}`);
  }
});

test('05 链路与门禁清单包含改动范围与注释边界规则', () => {
  const readme = readNormalized(readmePath);
  const checklist = readNormalized(checklistPath);
  for (const keyword of [
    '改动范围与注释边界（强制）',
    '只改技术方案 / 本次需求实现必需改动的代码',
    '与本次需求和技术实现无关的既有代码',
    '不得补注释、格式化、重排或顺手重构',
    '注释只针对本次新增或修改的代码',
    '未改动的既有代码行即使缺少注释',
    '不得为满足注释要求扩大 diff',
    '纯注释 hunk',
    '复用提取仅限本次新增 / 修改涉及的重复逻辑',
    '未改动既有代码不补注释、不格式化、不顺手重构',
  ]) {
    assert.ok(readme.includes(keyword), `05 链路文档缺少改动边界规则：${keyword}`);
  }
  for (const keyword of [
    '改动范围与注释边界（强制）',
    '注释完善与改动边界',
    '未改动的既有代码行 / 方法 / 函数 / 类 / 字段 / 文件头保持原样',
    '不得为满足注释要求修改与本次需求无关的代码',
    '纯注释 / 纯格式化 / 重构 hunk',
    '复用提取仅限本次新增 / 修改涉及的逻辑',
  ]) {
    assert.ok(checklist.includes(keyword), `05 门禁清单缺少改动边界规则：${keyword}`);
  }
});

test('05 链路与门禁清单包含 Demo（项目 / 链接）布局与 UI 样式输入规则', () => {
  const readme = readNormalized(readmePath);
  const checklist = readNormalized(checklistPath);
  for (const keyword of [
    'Demo 输入（可选，仅布局与 UI 样式）',
    'Demo 项目',
    'Demo 链接',
    '前端页面布局与 UI 样式',
    '以 Demo 为准',
    '仅限布局与 UI 样式',
    '业务逻辑',
    '功能流程',
    '接口与数据模型',
    '权限 / 安全',
    '不得照搬 Demo',
    'mock / 假数据',
    '示例文案',
    '无关代码或依赖',
    '无法访问',
    '不得凭想象或描述编造',
    '按 H 类关键决策',
    '不修改 Demo 工程',
    '逐页核对布局与 UI 样式',
    'Demo 对齐情况',
    'Demo 布局与 UI 样式落地（提供 Demo 时，强制）',
    'S3 逐页核对',
  ]) {
    assert.ok(readme.includes(keyword), `05 链路文档缺少 Demo 输入规则：${keyword}`);
  }
  for (const keyword of [
    'Demo 布局与 UI 样式（提供 Demo 时，强制）',
    'Demo 项目',
    'Demo 链接',
    '仅限布局与 UI 样式',
    '模式',
    '不照搬 Demo 业务逻辑 / mock 数据',
    '无法访问',
    '逐页核对',
    'Demo 对齐情况',
    '05 阻塞项',
  ]) {
    assert.ok(checklist.includes(keyword), `05 门禁清单缺少 Demo 输入规则：${keyword}`);
  }
});
