import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pipelineDir = join(root, 'core', 'pipelines');

function read(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('流水线协议、清单与任务卡模板齐全', () => {
  for (const file of [
    'full-rd.md',
    'checklist.md',
    'templates/交接卡.md',
    'templates/阶段任务卡.md',
    'templates/评审任务卡.md',
    'templates/返工任务卡.md',
    'templates/人工门禁提问卡.md',
  ]) {
    assert.ok(existsSync(join(pipelineDir, file)), `缺少流水线文件：core/pipelines/${file}`);
  }
  for (const [file, keywords] of [
    ['templates/阶段任务卡.md', ['阶段产出 Agent', 'WAITING_HUMAN', 'STAGE_DONE', 'BLOCKED', '写入范围', '不得将阶段文档状态置为', '不传其他阶段对话历史']],
    ['templates/评审任务卡.md', ['独立评审 Agent', '独立上下文', '只读评审', '独立 AI 评审（流水线模式）', 'REVIEW_DONE', '不得伪造人确认', '不修改历史轮次']],
    ['templates/返工任务卡.md', ['返工任务卡', '审核记录', '逐项修复', '不得修改审核记录', '不可恢复', '新阶段 Agent']],
    ['templates/人工门禁提问卡.md', ['需要你决策', '阶段验收', '测试模式', '第一段：交付方案确认', '第二段：执行范围确认', '生产 / 破坏性操作逐项确认', '最终确认', '不得代答']],
  ]) {
    const content = read(join(pipelineDir, file));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${file} 缺少：${keyword}`);
    }
  }
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    '02 需求分析',
    '08 需求分析审核',
    '03 技术方案设计',
    '08 技术方案审核',
    '05 代码开发',
    '08 代码开发审核',
    '06 测试',
    '07 交付',
    '总控 Agent',
    '独立评审 Agent',
    '独立上下文',
    '每轮评审使用',
    '全新独立评审 Agent',
    'WAITING_HUMAN',
    '不代答',
    'STAGE_DONE',
    'REVIEW_DONE',
    'BLOCKED',
    '00-pipeline/交接卡.md',
    '05 段',
    'L1',
    'L2',
    'L3',
    'host-profile.md',
    '不伪造',
    '不得冒充',
    '流水线模式规则授权',
    '独立 AI 评审（流水线模式）',
    '原阶段 Agent',
    '不可恢复',
    '写入边界',
    '凭据',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  const rows = [...checklist.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]));
  assert.ok(rows.length >= 10, `流水线门禁清单项不足：${rows.length}`);
  assert.deepEqual(rows, rows.map((_, index) => index + 1), '流水线门禁清单编号不连续');
  for (const keyword of [
    '角色与会话隔离',
    '输入准入与锚点',
    '阶段顺序',
    '写入边界',
    '独立评审',
    '评审结论与返工',
    '人工决策与阶段验收',
    '交接卡与 05 交接摘要',
    '能力检测与降级',
    '红线、安全与边界',
    '断点恢复与异常',
  ]) {
    assert.ok(checklist.includes(keyword), `流水线门禁清单缺少：${keyword}`);
  }

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of [
    '原始需求锚点',
    '能力模式',
    'L1',
    'L2',
    'L3',
    '02 需求分析',
    '03 技术方案设计',
    '05 代码开发',
    '06 测试',
    '07 交付',
    '验证矩阵命令与真实结果',
    'H 类关键决策',
    '人工门禁确认',
    '评审记录',
    '不是状态库',
    '凭据',
  ]) {
    assert.ok(handoff.includes(keyword), `流水线交接卡模板缺少：${keyword}`);
  }
});

test('pipeline 技能与 snail-pipeline 命令定义完整', () => {
  const skillPath = join(root, 'core', 'skills', 'pipeline', 'skill.md');
  const commandPath = join(root, 'core', 'skills', 'commands', 'snail-pipeline.md');
  assert.ok(existsSync(skillPath), '缺少 core/skills/pipeline/skill.md');
  assert.ok(existsSync(commandPath), '缺少 core/skills/commands/snail-pipeline.md');

  const skill = read(skillPath);
  assert.match(skill, /^name: pipeline$/m, 'pipeline 技能 name 不正确');
  assert.match(skill, /^order: 10$/m, 'pipeline 技能 order 应为 10');
  assert.match(skill, /^chain: pipeline$/m, 'pipeline 技能 chain 不正确');
  for (const keyword of [
    '总控 Agent',
    '不要'] ) {
    assert.ok(skill.includes(keyword), `pipeline 技能缺少：${keyword}`);
  }
  for (const keyword of [
    'L1',
    'L2',
    'L3',
    'WAITING_HUMAN',
    'STAGE_DONE',
    'REVIEW_DONE',
    'BLOCKED',
    '独立评审 Agent',
    '全新独立评审 Agent',
    '原阶段 Agent',
    '00-pipeline/交接卡.md',
    '05 段',
    'host-profile.md',
    '不可恢复',
    '不得代答',
    '不得伪造',
    '凭据',
    '04 需求原型',
    '阶段任务卡.md',
    '评审任务卡.md',
    '返工任务卡.md',
    '人工门禁提问卡.md',
    '异常处理',
  ]) {
    assert.ok(skill.includes(keyword), `pipeline 技能缺少：${keyword}`);
  }

  const command = read(commandPath);
  for (const keyword of [
    'command: snail-pipeline',
    'skill: pipeline',
    '总控 Agent',
    'L1',
    'L2',
    'L3',
    'WAITING_HUMAN',
    '独立评审 Agent',
    '00-pipeline/交接卡.md',
    '05 段',
    'resume',
    'rework',
    '不得代答',
    '不得虚构',
    '交付拦截清单',
  ]) {
    assert.ok(command.includes(keyword), `snail-pipeline 命令缺少：${keyword}`);
  }
});

test('02/03/05/06/07/08 链路、技能与命令包含流水线模式挂钩', () => {
  const chainKeywords = [
    ['02-requirement-analysis', ['流水线模式', '阶段 Agent', 'WAITING_HUMAN', 'STAGE_DONE', '不写技术方案']],
    ['03-technical-design', ['流水线模式', '阶段 Agent', 'WAITING_HUMAN', 'STAGE_DONE', '不改需求']],
    ['05-development', ['流水线模式', '阶段 Agent', 'WAITING_HUMAN', 'STAGE_DONE', '交接摘要', '不产出任何 05 文档']],
    ['06-testing', ['流水线模式', '阶段 Agent', 'WAITING_HUMAN', 'STAGE_DONE', '交接卡 05 段']],
    ['07-delivery', ['流水线模式', '阶段 Agent', 'WAITING_HUMAN', 'STAGE_DONE', '交付拦截清单', '两段人工确认']],
    ['08-review', ['流水线独立评审模式', '独立 AI 评审（流水线模式）', '全新独立评审 Agent', '不要求人对审核记录二次确认', '不得伪造人确认']],
  ];
  for (const [chain, keywords] of chainKeywords) {
    const readme = read(join(root, 'core', 'chains', chain, 'README.md'));
    for (const keyword of keywords) {
      assert.ok(readme.includes(keyword), `${chain} 链路文档缺少流水线模式要求：${keyword}`);
    }
  }

  const skillFiles = [
    ['02-requirement-analysis', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['03-technical-design', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['05-development', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE', '交接卡 05 段']],
    ['06-testing', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['07-delivery', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['08-review', ['流水线独立评审模式', '独立 AI 评审（流水线模式）', '不再要求人对审核记录二次确认']],
  ];
  for (const [chain, keywords] of skillFiles) {
    const content = read(join(root, 'core', 'skills', chain, 'skill.md'));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${chain} 技能缺少流水线模式要求：${keyword}`);
    }
  }

  const commandFiles = [
    ['snail-requirement', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['snail-design', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['snail-develop', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE', '交接卡 05 段']],
    ['snail-test', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['snail-deliver', ['流水线模式', 'WAITING_HUMAN', 'STAGE_DONE']],
    ['snail-review', ['流水线独立评审模式', '独立 AI 评审（流水线模式）']],
  ];
  for (const [command, keywords] of commandFiles) {
    const content = read(join(root, 'core', 'skills', 'commands', `${command}.md`));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${command} 命令缺少流水线模式要求：${keyword}`);
    }
  }
});

test('四工具适配器 host-profile 存在且包含各自能力映射与降级说明', () => {
  const profiles = {
    zcode: ['L1', 'Agent', 'SendMessage', 'AskUserQuestion', '不能', 'L3', '自动继续', '标准调用序列', '阶段任务卡', '评审任务卡', '返工任务卡', '人工门禁提问卡', '结束本轮等待用户回复'],
    'deepseek-harness': ['L1', 'subagent', 'send_message', 'ask_user_question', 'wait_agent', 'L3', '标准调用序列', '阶段任务卡', '评审任务卡', '返工任务卡', '人工门禁提问卡', 'subagent_oar'],
    codex: ['L1', 'spawn_agent', 'send_input', 'resume_agent', 'request_user_input', 'L3', '显式要求', '标准调用序列', '阶段任务卡', '评审任务卡', '返工任务卡', '人工门禁提问卡', '降级 L3'],
    qoder: ['L2', 'L3', 'Agent Team', '待确认事项', '不承诺', '一次性', '降级', 'qoder-agents', '允许指派', '标准操作序列', '阶段任务卡', '评审任务卡', '返工任务卡', '人工门禁提问卡', 'L3 任务卡'],
  };
  for (const [tool, keywords] of Object.entries(profiles)) {
    const path = join(root, 'adapters', tool, 'templates', 'host-profile.md');
    assert.ok(existsSync(path), `缺少 ${tool} host-profile 模板`);
    const content = read(path);
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少：${keyword}`);
    }
  }
  const qoderAgents = [
    'pipeline-leader.md',
    'stage-02.md',
    'stage-03.md',
    'stage-05.md',
    'stage-06.md',
    'stage-07.md',
    'review-08.md',
  ];
  for (const file of qoderAgents) {
    const path = join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', file);
    assert.ok(existsSync(path), `缺少 Qoder 智能体模板：${file}`);
    const content = read(path);
    assert.match(content, /^name: /m, `${file} 缺少 name frontmatter`);
    assert.match(content, /^description: /m, `${file} 缺少 description frontmatter`);
  }
});

test('四工具独立链路精简 host-profile 存在且包含子 Agent 工具、显式调用与降级说明', () => {
  const profiles = {
    zcode: ['独立链路', '`Agent`', '不能再派生', '显式调用', '顺序执行'],
    'deepseek-harness': ['独立链路', '`subagent`', 'maxDepth', '显式调用', '顺序执行'],
    codex: ['独立链路', '`spawn_agent`', '显式要求', 'max_depth', '顺序执行'],
    qoder: ['独立链路', 'L2', '委派', 'L3', '顺序执行'],
  };
  for (const [tool, keywords] of Object.entries(profiles)) {
    const path = join(root, 'adapters', tool, 'templates', 'host-profile-standalone.md');
    assert.ok(existsSync(path), `缺少 ${tool} 独立链路 host-profile 模板`);
    const content = read(path);
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${tool} 独立链路 host-profile 缺少：${keyword}`);
    }
  }
});

test('平台文档与入口包含完整流水线说明', () => {
  const designPath = join(root, 'docs', '05-完整研发串行链路设计.md');
  assert.ok(existsSync(designPath), '缺少 docs/05-完整研发串行链路设计.md');
  const design = read(designPath);
  for (const keyword of ['L1', 'L2', 'L3', 'ZCode', 'Deepseek Harness', 'Qoder CN', 'Codex', '交接卡', '流水线独立评审模式']) {
    assert.ok(design.includes(keyword), `流水线设计文档缺少：${keyword}`);
  }
  const agents = read(join(root, 'AGENTS.md'));
  for (const keyword of ['完整研发串行流水线', 'pipeline', 'core/pipelines/full-rd.md', '交接卡', 'L1', 'L2', 'L3']) {
    assert.ok(agents.includes(keyword), `AGENTS.md 缺少流水线说明：${keyword}`);
  }
  const skillsReadme = read(join(root, 'core', 'skills', 'README.md'));
  assert.ok(skillsReadme.includes('pipeline'), 'core/skills/README.md 未登记 pipeline 技能');
  assert.ok(skillsReadme.includes('snail-pipeline'), 'core/skills/README.md 未登记 snail-pipeline 命令');
});

test('流水线阶段内并行执行管控齐备', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    '### 3.3 阶段内并行执行管控',
    '阶段与阶段之间、阶段与评审之间、评审轮次之间严格串行',
    '阶段内独立只读并行',
    '互不重叠文件 / 模块并行写入',
    '总控侧只读并行',
    '并行只读任务结果',
    '主 Agent 负责合并复核',
    '事实抽查',
    '不得虚构并行',
    'parallel: 有阶段内并行时说明拆分 / 合并复核 / 降级结果',
    '阶段内并行执行（流水线模式）',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少阶段内并行规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of [
    '并行执行管控',
    '阶段与阶段 / 阶段与评审 / 评审轮次之间严格串行',
    '并行只读任务结果',
    '`parallel` 字段',
    '不得虚构并行',
  ]) {
    assert.ok(checklist.includes(keyword), `流水线门禁清单缺少并行规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of [
    '总控侧并行只读任务结果（如有）',
    '阶段内并行执行（按需）',
    '不得并发写同一文件 / 共享契约',
    '合并复核',
    'parallel: <有阶段内并行时说明拆分 / 合并复核 / 降级结果',
    '不得虚构并行',
  ]) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少并行规则：${keyword}`);
  }

  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of [
    '阶段内并行只读核查（按需）',
    '不得并行运行阶段 Agent',
    'parallel: <有并行只读核查时说明拆分 / 合并复核 / 降级结果',
    '不得虚构并行',
  ]) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少并行规则：${keyword}`);
  }

  const reworkCard = read(join(pipelineDir, 'templates', '返工任务卡.md'));
  for (const keyword of [
    '返工阶段如需并行',
    'parallel: <有并行时说明拆分 / 合并复核 / 降级结果',
  ]) {
    assert.ok(reworkCard.includes(keyword), `返工任务卡缺少并行规则：${keyword}`);
  }

  const skill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  for (const keyword of [
    '第 3.3 节',
    '阶段内并行执行管控',
    '并行只读任务结果',
    '互不重叠文件',
    '合并复核',
    'parallel',
    '不得虚构并行',
  ]) {
    assert.ok(skill.includes(keyword), `pipeline 技能缺少并行规则：${keyword}`);
  }

  const command = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of [
    '并行执行管控（阶段内并行）',
    '并行只读任务结果',
    'parallel',
    '不得虚构并行',
  ]) {
    assert.ok(command.includes(keyword), `snail-pipeline 命令缺少并行规则：${keyword}`);
  }

  const hostProfiles = {
    zcode: ['阶段内并行只读任务', '并行只读任务结果', 'parallel', '不得虚构并行'],
    'deepseek-harness': ['阶段内并行只读任务', '并行只读任务结果', 'parallel', '不得虚构并行'],
    codex: ['阶段内并行只读任务', '并行只读任务结果', 'parallel', '不得虚构并行'],
    qoder: ['阶段内并行只读任务', '并行只读任务结果', 'parallel', '不得虚构并行'],
  };
  for (const [tool, keywords] of Object.entries(hostProfiles)) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少并行能力映射：${keyword}`);
    }
  }

  const design = read(join(root, 'docs', '05-完整研发串行链路设计.md'));
  for (const keyword of ['阶段内并行执行管控', '并行只读任务结果', 'parallel', '不得虚构并行']) {
    assert.ok(design.includes(keyword), `流水线设计文档缺少并行规则：${keyword}`);
  }
});

test('P0 效率优化机制齐备（批量提问 / 确认回填 / 05 条件确认 / 评审分级收敛 / 自检同源）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    '批量提问',
    'questions[]',
    '确认回填',
    '窄授权',
    '05 编码前实现方案确认',
    '条件触发',
    '阻断',
    '条件',
    '建议',
    '复审收敛',
    '连续 2 轮不通过',
    '自检同源',
    '同一判定标准',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 P0 优化规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['批量提问', 'questions: [', '05 编码前实现方案确认', '自检同源']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 P0 优化规则：${keyword}`);
  }

  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['阻断', '条件', '建议', '复审收敛', 'questions: [', '自检同源', '连续 2 轮不通过']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 P0 优化规则：${keyword}`);
  }

  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['批量', '确认回填', 'questions[]', '不得合并为单题', '窄授权']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 P0 优化规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of ['效率优化机制落实', '批量', '确认回填', '自检同源', '阻断', '连续 2 轮']) {
    assert.ok(checklist.includes(keyword), `流水线门禁清单缺少 P0 优化检查：${keyword}`);
  }

  for (const file of ['README.md', 'checklist.md', 'templates/审核记录.md']) {
    const content = read(join(root, 'core', 'chains', '08-review', file));
    for (const keyword of ['阻断', '建议', '自检同源']) {
      assert.ok(content.includes(keyword), `08-review/${file} 缺少评审分级 / 自检同源规则：${keyword}`);
    }
  }
  const reviewReadme = read(join(root, 'core', 'chains', '08-review', 'README.md'));
  for (const keyword of ['复审收敛', '连续 2 轮', '批量']) {
    assert.ok(reviewReadme.includes(keyword), `08-review/README.md 缺少 P0 优化规则：${keyword}`);
  }

  for (const [chain, keyword] of [
    ['02-requirement-analysis', 'questions[]'],
    ['03-technical-design', 'questions[]'],
    ['05-development', 'questions[]'],
    ['06-testing', 'questions[]'],
    ['07-delivery', 'questions[]'],
  ]) {
    const content = read(join(root, 'core', 'chains', chain, 'README.md'));
    assert.ok(content.includes(keyword), `${chain} README 缺少流水线批量提问规则`);
    assert.ok(content.includes('确认') && content.includes('总控'), `${chain} README 缺少流水线确认回填规则`);
  }

  for (const [chain, ref] of [
    ['03-technical-design', 'checklist-technical-design.md'],
    ['05-development', 'checklist-code-development.md'],
    ['07-delivery', 'checklist-delivery.md'],
  ]) {
    const content = read(join(root, 'core', 'chains', chain, 'README.md'));
    assert.ok(content.includes(ref), `${chain} README 缺少 08 专项清单同源自检引用：${ref}`);
  }

  const skillRefs = [
    ['03-technical-design', '03-technical-design-review.md'],
    ['05-development', '05-development-review.md'],
    ['07-delivery', '07-delivery-review.md'],
  ];
  for (const [chain, ref] of skillRefs) {
    const content = read(join(root, 'core', 'skills', chain, 'skill.md'));
    assert.ok(content.includes(ref), `${chain} 技能缺少 08 专项审核清单同源自检引用：${ref}`);
  }

  const hostProfileFiles = ['zcode', 'deepseek-harness', 'codex', 'qoder'];
  for (const tool of hostProfileFiles) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of ['questions[]', '批量', '确认字段']) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少 P0 优化调用说明：${keyword}`);
    }
  }

  const qoderLeader = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'pipeline-leader.md'));
  const qoderStage05 = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'stage-05.md'));
  const qoderReview = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'review-08.md'));
  assert.ok(qoderLeader.includes('窄授权'), 'Qoder 总控模板缺少确认回填窄授权');
  assert.ok(qoderStage05.includes('编码前实现方案确认不再单独停顿'), 'Qoder 05 模板缺少条件确认规则');
  assert.ok(qoderReview.includes('阻断') && qoderReview.includes('连续 2 轮不通过'), 'Qoder 评审模板缺少分级收敛规则');
});

test('P1 优化机制齐备（三档流水线 / 父子合并编排 / 一页速览 / 证据包 / 强制机械校验）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    '### 1.1 三档流水线配置',
    '轻量链',
    '标准链',
    '完整链',
    '简单需求',
    '05 代码开发（轻量需求模式）',
    '08 代码开发审核',
    '06 测试（轻量模式）',
    '07 交付（简单需求最小交付集）',
    '档位升级',
    '### 4.4 父 / 子需求合并编排',
    '同一个阶段 Agent 在一次任务内',
    '同一个独立评审 Agent',
    '一页速览',
    '变更概要',
    '关键决策与条件',
    '未决项',
    '证据包',
    '仅对将引用或写入产出物的关键事实回源核对',
    '3.4 强制机械校验',
    'validate.mjs',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 P1 优化规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['流水线档位与配置', '轻量链', '父 / 子需求合并编排', '一页速览', '证据包']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 P1 优化规则：${keyword}`);
  }

  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['轻量链', '父 / 子需求合并编排', 'validate.mjs', '分别新建对应审核记录文件']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 P1 优化规则：${keyword}`);
  }

  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['流水线档位确认', '一页速览', '变更概要', '关键决策与条件', '风险', '未决项', '建议']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 P1 优化规则：${keyword}`);
  }

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of ['轻量链', '档位判定依据', '父 / 子需求合并编排']) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少 P1 优化规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of ['轻量档位', '父子合并', '一页速览', '机械校验', 'validate.mjs']) {
    assert.ok(checklist.includes(keyword), `流水线门禁清单缺少 P1 优化检查：${keyword}`);
  }

  const skill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  for (const keyword of ['轻量链', '完整链', '父 / 子需求合并编排', '一页速览', 'validate.mjs', 'tools/validate.mjs']) {
    assert.ok(skill.includes(keyword), `pipeline 技能缺少 P1 优化规则：${keyword}`);
  }

  const command = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of ['轻量链', '完整链', '父 / 子需求合并编排', '一页速览', 'validate.mjs']) {
    assert.ok(command.includes(keyword), `snail-pipeline 命令缺少 P1 优化规则：${keyword}`);
  }

  for (const [chain, keyword] of [
    ['02-requirement-analysis', '父 / 子需求合并编排'],
    ['03-technical-design', '父 / 子需求合并编排'],
    ['05-development', '轻量链'],
    ['05-development', '父 / 子需求合并编排'],
    ['06-testing', '轻量链'],
    ['06-testing', '父 / 子需求合并编排'],
    ['07-delivery', '轻量链'],
    ['07-delivery', '父 / 子需求合并编排'],
    ['08-review', '轻量链'],
    ['08-review', '父 / 子需求合并编排'],
  ]) {
    const content = read(join(root, 'core', 'chains', chain, 'README.md'));
    assert.ok(content.includes(keyword), `${chain} README 缺少 P1 规则：${keyword}`);
  }

  for (const [tool, profile] of [
    ['zcode', ['流水线档位', '一页速览', 'validate.mjs']],
    ['deepseek-harness', ['流水线档位', '一页速览', 'validate.mjs']],
    ['codex', ['流水线档位', '一页速览', 'validate.mjs']],
    ['qoder', ['流水线档位', '一页速览', 'validate.mjs']],
  ]) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of profile) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少 P1 调用说明：${keyword}`);
    }
  }

  const qoderLeader = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'pipeline-leader.md'));
  const qoderStage05 = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'stage-05.md'));
  const qoderStage07 = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'stage-07.md'));
  const qoderReview = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'review-08.md'));
  for (const keyword of ['轻量链', '标准链', '完整链', '父 / 子需求合并编排', '一页速览']) {
    assert.ok(qoderLeader.includes(keyword), `Qoder 总控模板缺少 P1 规则：${keyword}`);
  }
  assert.ok(qoderStage05.includes('轻量需求模式'), 'Qoder 05 模板缺少轻量链说明');
  assert.ok(qoderStage07.includes('简单需求最小交付集'), 'Qoder 07 模板缺少简单需求最小交付集说明');
  assert.ok(qoderReview.includes('轻量链') && qoderReview.includes('父 / 子需求合并编排'), 'Qoder 评审模板缺少 P1 规则');

  assert.ok(existsSync(join(root, 'core', 'pipelines', 'tools', 'validate.mjs')), '缺少流水线机械校验脚本');
});

test('P2 优化机制齐备（代码质量闭环 / 自动化优先 / 轻量确认单 / 度量 / 高风险 / 上下文 / 增量变更）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    'traceability',
    'contextIndex',
    '自动化测试',
    '只读验证命令授权',
    '非破坏性本地验证命令',
    '自动化优先',
    '轻量需求确认单',
    '### 5.2 返工往返上限与影响范围',
    '连续 2 次往返',
    '### 6.3 流水线收尾摘要',
    '首轮评审通过率',
    '缺陷逃逸',
    '### 1.3 高风险变更强化门禁',
    '高风险变更',
    '轻量链不得承接高风险变更',
    '按审核类型聚焦阅读',
    '关键上下文索引',
    '01-onboarding',
    '### 1.4 变更需求模式',
    'change',
    '受影响阶段清单',
    '变更记录与受影响范围',
    '增量变更模式（delta pipeline）',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 P2 优化规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['traceability', 'contextIndex', '自动化测试', '高风险变更强化', '01 项目概览']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 P2 优化规则：${keyword}`);
  }

  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['只读验证命令授权', 'traceability', '按本次审核类型聚焦阅读', '关键上下文索引', '高风险变更强化']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 P2 优化规则：${keyword}`);
  }

  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['轻量需求确认单', '高风险变更', '自动化优先', '可验证验收标准']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 P2 优化规则：${keyword}`);
  }

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of [
    '关键上下文索引',
    '轻量链需求确认单',
    '风险等级 / 高风险变更',
    '流水线运行摘要',
    '变更记录与受影响范围',
    'traceability',
    '自动化测试与补偿',
  ]) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少 P2 优化规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of [
    '返工往返上限',
    '流水线收尾摘要与度量',
    '高风险变更强化',
    '增量变更模式',
    '上下文索引与 01 线索',
  ]) {
    assert.ok(checklist.includes(keyword), `流水线门禁清单缺少 P2 优化检查：${keyword}`);
  }

  const expectations = [
    ['core/chains/02-requirement-analysis/README.md', ['验收标准可测试化', '高风险变更强化']],
    ['core/chains/03-technical-design/README.md', ['验收标准验证映射', '高风险变更强化']],
    ['core/chains/05-development/README.md', ['traceability', '自动化测试要求', '高风险变更强化']],
    ['core/chains/06-testing/README.md', ['自动化优先', '高风险变更强化']],
    ['core/chains/07-delivery/README.md', ['需求验收对照表', 'traceability']],
    ['core/chains/08-review/README.md', ['按审核类型聚焦阅读', '只读验证命令授权', '高风险变更强化']],
    ['core/chains/08-review/checklist-code-development.md', ['B6', '只读验证命令授权', '高风险变更强化', 'traceability']],
    ['core/chains/02-requirement-analysis/templates/需求分析.md', ['前置条件 / 操作或输入 / 预期结果']],
    ['core/chains/03-technical-design/templates/技术方案.md', ['关联 FR / UC']],
    ['core/chains/06-testing/templates/测试用例.md', ['自动化优先', '自动化可行性']],
    ['core/chains/07-delivery/templates/交付方案.md', ['2.3 需求验收对照表']],
  ];
  for (const [file, keywords] of expectations) {
    const content = read(join(root, file));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${file} 缺少 P2 优化规则：${keyword}`);
    }
  }

  const pipelineSkill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  for (const keyword of ['轻量需求确认单', '变更需求模式', '高风险变更强化', '流水线收尾摘要', '关键上下文索引', 'change <需求编号>']) {
    assert.ok(pipelineSkill.includes(keyword), `pipeline 技能缺少 P2 优化规则：${keyword}`);
  }
  const pipelineCommand = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of ['轻量需求确认单', '变更需求模式', '流水线收尾摘要', '关键上下文索引', '高风险变更', 'change <需求编号>']) {
    assert.ok(pipelineCommand.includes(keyword), `snail-pipeline 命令缺少 P2 优化规则：${keyword}`);
  }
  const reviewSkill = read(join(root, 'core', 'skills', '08-review', 'skill.md'));
  for (const keyword of ['按审核类型聚焦阅读', '只读验证命令授权', 'traceability', '高风险变更']) {
    assert.ok(reviewSkill.includes(keyword), `08 审核技能缺少 P2 优化规则：${keyword}`);
  }
  const devSkill = read(join(root, 'core', 'skills', '05-development', 'skill.md'));
  const testSkill = read(join(root, 'core', 'skills', '06-testing', 'skill.md'));
  for (const keyword of ['traceability', '自动化测试与追溯', '高风险变更']) {
    assert.ok(devSkill.includes(keyword), `05 开发技能缺少 P2 优化规则：${keyword}`);
  }
  for (const keyword of ['自动化优先', '高风险变更强化']) {
    assert.ok(testSkill.includes(keyword), `06 测试技能缺少 P2 优化规则：${keyword}`);
  }
});

test('v1.4.3 / v1.4.4 语义一致性回归（05 / 06 证据判定、审核覆盖摘要与判定依据可审计）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    'reviewCoverage',
    '审核覆盖摘要',
    '判定依据记录（可审计）',
    'AI 按证据判定完成依据清单',
    '02 → 03 §8.4',
    '07 存在时校验 06 状态',
    '文档状态与最新审核记录结论是否矛盾',
    '交接卡轻量链档位是否附 §0.1',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 v1.4.4 规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['judgmentBasis', '05 / 06 等待总控依据证据判定', '不得将阶段文档状态置为']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 v1.4.4 规则：${keyword}`);
  }
  assert.ok(!stageCard.includes('随阶段验收一并确认'), '阶段任务卡不应保留 05 随阶段验收确认旧口径');

  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['reviewCoverage', '审核覆盖摘要', '02→03 / 02→06 / 02→07 覆盖']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 v1.4.4 规则：${keyword}`);
  }

  const reworkCard = read(join(pipelineDir, 'templates', '返工任务卡.md'));
  for (const keyword of ['02 / 03 / 04 阶段验收确认仍只能由总控向人提问获取', '05 / 06 完成由总控按第 9 节第 10 条依据证据判定', 'judgmentBasis']) {
    assert.ok(reworkCard.includes(keyword), `返工任务卡缺少 v1.4.4 规则：${keyword}`);
  }
  assert.ok(!reworkCard.includes('人的阶段验收确认仍只能由总控提问获取'), '返工任务卡不应保留旧阶段验收口径');

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of ['AI 按证据判定完成依据清单', 'traceability']) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少 v1.4.4 规则：${keyword}`);
  }

  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['02 / 03 / 04 阶段验收', '不询问模式', 'AI 按证据判定完成（流水线模式）']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 v1.4.4 规则：${keyword}`);
  }
  for (const forbidden of ['05 阶段验收', '确认测试是否通过']) {
    assert.ok(!gateCard.includes(forbidden), `人工门禁提问卡不应保留旧口径：${forbidden}`);
  }

  const design = read(join(root, 'docs', '00-项目定位与总体设计.md'));
  for (const keyword of ['流水线模式下 05 / 06 完成由总控按证据判定', '本地自动化验证（R 类 · 免授权）']) {
    assert.ok(design.includes(keyword), `docs/00 缺少 v1.4.4 一致性表述：${keyword}`);
  }
  for (const forbidden of ['S6/最终确认由人确认']) {
    assert.ok(!design.includes(forbidden), `docs/00 不应保留旧口径：${forbidden}`);
  }

  const profiles = {
    zcode: ['02 / 03 / 04', '05 / 06', '不向人弹', '审核覆盖摘要', '强制运行'],
    'deepseek-harness': ['02 / 03 / 04', '05 / 06', '不向人弹', '审核覆盖摘要', '强制运行'],
    codex: ['02 / 03 / 04', '05 / 06', '不向人弹', '审核覆盖摘要', '强制运行'],
    qoder: ['02 / 03 / 04', '05 / 06', '不向人弹', '审核覆盖摘要', '强制运行'],
  };
  for (const [tool, keywords] of Object.entries(profiles)) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少 v1.4.4 语义：${keyword}`);
    }
    for (const forbidden of ['编码是否通过', '确认测试是否通过', '05 阶段验收', '测试模式 / 授权 / 测试通过', '可选运行 `validate.mjs`', '测试后请人确认测试通过']) {
      assert.ok(!content.includes(forbidden), `${tool} host-profile 不应保留旧口径：${forbidden}`);
    }
  }

  const qoderLeader = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'pipeline-leader.md'));
  const qoderStage05 = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'stage-05.md'));
  const qoderStage06 = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'stage-06.md'));
  const qoderReview = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'review-08.md'));
  for (const keyword of ['02 / 03 / 04', '05 / 06', '不向人弹完成确认题', 'AI 按证据判定完成依据清单', '强制运行']) {
    assert.ok(qoderLeader.includes(keyword), `Qoder 总控模板缺少 v1.4.4 语义：${keyword}`);
  }
  assert.ok(!qoderLeader.includes('编码是否通过') && !qoderLeader.includes('确认测试是否通过') && !qoderLeader.includes('05 阶段验收'), 'Qoder 总控模板不应保留旧口径');
  for (const keyword of ['AI 按证据判定完成依据清单', '第 9 节第 10 条']) {
    assert.ok(qoderStage05.includes(keyword), `Qoder 05 模板缺少 v1.4.4 语义：${keyword}`);
  }
  assert.ok(!qoderStage05.includes('随 S6 阶段验收一并确认') && !qoderStage05.includes('未获总控转来的人“编码是否通过”确认前'), 'Qoder 05 模板不应保留旧口径');
  for (const keyword of ['模式 A 仅产出测试用例', '不询问模式', 'AI 按证据判定完成（流水线模式）', 'AI 按证据判定完成依据清单']) {
    assert.ok(qoderStage06.includes(keyword), `Qoder 06 模板缺少 v1.4.4 语义：${keyword}`);
  }
  assert.ok(!qoderStage06.includes('阶段最终确认（含模式 A 人执行完成确认）由总控提问获取'), 'Qoder 06 模板不应保留旧口径');
  for (const keyword of ['审核覆盖摘要', '强制运行']) {
    assert.ok(qoderReview.includes(keyword), `Qoder 评审模板缺少 v1.4.4 语义：${keyword}`);
  }

  for (const file of ['README.md', 'checklist.md', 'templates/审核记录.md', 'checklist-code-development.md']) {
    const content = read(join(root, 'core', 'chains', '08-review', file));
    assert.ok(content.includes('审核覆盖摘要'), `08-review/${file} 缺少审核覆盖摘要要求`);
  }
});

test('v1.4.5 高风险变更 AI 初判 + 人确认硬约束（协议 / 模板 / 链路 / 技能与适配器一致）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    '判定职责（AI 初判 + 人确认，硬约束）',
    '判定存疑时一律按高风险处理并请人确认',
    '人确认风险等级与档位',
    '交接卡 §0.2',
    '人未明确确认前不得进入后续阶段或按普通变更放行',
    '降级 / 取消必须人确认',
    'highRisk:',
    '缺少人确认记录或未执行强化门禁的判阻断不通过',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const decision = read(join(root, 'core', 'rules', 'decision-boundary.md'));
  for (const keyword of ['高风险变更的等级确认、降级 / 取消', '高风险变更判定与确认（全链路）', '判定存疑一律按高风险处理并请人确认']) {
    assert.ok(decision.includes(keyword), `决策边界缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of ['AI 初判 + 人确认硬约束', '交接卡 §0.2', '人未明确确认前未推进', '高风险标记降级 / 取消已经人确认']) {
    assert.ok(checklist.includes(keyword), `流水线清单缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of ['## 0.2 高风险变更确认记录', 'AI 初判', '人确认', '档位与强化范围', '降级 / 取消记录']) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['高风险变更初判（AI 按清单）', '高风险变更发现确认', '确认降级 / 取消高风险标记', '交接卡 §0.2']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['高风险变更强化（命中即适用，AI 初判 + 人确认）', '人未明确确认前不得继续', 'highRisk:']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['交接卡 §0.2', '缺少人确认记录', 'highRisk:', '判阻断不通过']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const chainDocs = [
    ['core/chains/02-requirement-analysis/README.md', 'AI 初判 + 人确认'],
    ['core/chains/02-requirement-analysis/checklist.md', 'AI 初判并标记'],
    ['core/chains/03-technical-design/README.md', 'AI 初判 + 人确认'],
    ['core/chains/03-technical-design/checklist.md', 'AI 初判并标记'],
    ['core/chains/04-prototype-design/README.md', 'AI 初判 + 人确认'],
    ['core/chains/04-prototype-design/checklist.md', '高风险变更由 AI 初判并标记'],
    ['core/chains/05-development/README.md', 'AI 初判 + 人确认'],
    ['core/chains/05-development/checklist.md', 'AI 初判 + 人确认'],
    ['core/chains/06-testing/README.md', 'AI 初判 + 人确认'],
    ['core/chains/06-testing/checklist.md', 'AI 初判 + 人确认'],
    ['core/chains/07-delivery/README.md', 'AI 初判 + 人确认'],
    ['core/chains/07-delivery/checklist.md', 'AI 按清单初判并标记高风险变更'],
    ['core/chains/08-review/README.md', '缺少人确认记录'],
    ['core/chains/08-review/checklist.md', '缺少人确认记录'],
    ['core/chains/08-review/checklist-code-development.md', '缺少人确认记录'],
  ];
  for (const [file, keyword] of chainDocs) {
    assert.ok(read(join(root, file)).includes(keyword), `${file} 缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const skillChecks = [
    ['core/skills/pipeline/skill.md', ['交接卡 §0.2', '人未明确确认前不得推进', '降级 / 取消标记须人确认']],
    ['core/skills/commands/snail-pipeline.md', ['随档位确认一并请人确认风险等级 / 档位 / 强化范围', '交接卡 §0.2', '人未明确确认前不得推进']],
    ['core/skills/05-development/skill.md', ['AI 初判 + 人确认', 'WAITING_HUMAN', '轻量链不得承接高风险变更']],
    ['core/skills/06-testing/skill.md', ['AI 初判 + 人确认', 'WAITING_HUMAN', '轻量链不得承接高风险变更']],
    ['core/skills/08-review/skill.md', ['缺少人确认记录', '判阻断不通过']],
  ];
  for (const [file, keywords] of skillChecks) {
    const content = read(join(root, file));
    for (const keyword of keywords) {
      assert.ok(content.includes(keyword), `${file} 缺少 v1.4.5 高风险规则：${keyword}`);
    }
  }

  for (const tool of ['zcode', 'deepseek-harness', 'codex', 'qoder']) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of ['AI 初判并请人确认高风险变更', '交接卡 §0.2', '降级 / 取消须人确认']) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少 v1.4.5 高风险规则：${keyword}`);
    }
  }
  const qoderLeader = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'pipeline-leader.md'));
  const qoderReview = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'review-08.md'));
  for (const keyword of ['AI 按清单初判并标记高风险变更', '交接卡 §0.2', '降级 / 取消标记须人确认']) {
    assert.ok(qoderLeader.includes(keyword), `Qoder 总控模板缺少 v1.4.5 高风险规则：${keyword}`);
  }
  for (const keyword of ['交接卡 §0.2', '缺少人确认记录', '判阻断不通过']) {
    assert.ok(qoderReview.includes(keyword), `Qoder 评审模板缺少 v1.4.5 高风险规则：${keyword}`);
  }

  const design = read(join(root, 'docs', '00-项目定位与总体设计.md'));
  const design05 = read(join(root, 'docs', '05-完整研发串行链路设计.md'));
  assert.ok(design.includes('高风险变更判定与确认机制'), 'docs/00 缺少高风险变更判定与确认机制');
  assert.ok(design05.includes('高风险变更（AI 初判 + 人确认，硬约束）'), 'docs/05 缺少高风险变更 AI 初判 + 人确认硬约束');
});

test('v1.4.6 质量左移与第一批优化（02 核实清单 / 03 编码就绪 / 02·04·06 自检同源 / 反模式清单）', () => {
  const commonDefects = read(join(root, 'core', 'rules', 'common-defects.md'));
  for (const keyword of [
    '## 1. 通用反模式（全链路）',
    '## 2. 02 需求分析反模式',
    '## 3. 03 技术方案反模式',
    '## 4. 04 需求原型反模式',
    '## 5. 05 代码开发反模式',
    '## 6. 06 测试反模式',
    '## 7. 07 交付反模式',
    '## 8. 08 审核反模式',
    '## 9. 使用方式',
  ]) {
    assert.ok(commonDefects.includes(keyword), `common-defects.md 缺少章节：${keyword}`);
  }

  const reqTemplate = read(join(root, 'core', 'chains', '02-requirement-analysis', 'templates', '需求分析.md'));
  for (const keyword of ['### 3.5 现状与字段核实清单（强制）', '核实结论', '核实状态', '写前反模式核对', 'common-defects.md']) {
    assert.ok(reqTemplate.includes(keyword), `02 模板缺少 v1.4.6 质量左移要求：${keyword}`);
  }
  const reqChecklist = read(join(root, 'core', 'chains', '02-requirement-analysis', 'checklist.md'));
  for (const keyword of ['3.5「现状与字段核实清单」', '所有字段 / 表结构 / 数据范围结论', '自检同源', '08-review-general.md', 'common-defects.md']) {
    assert.ok(reqChecklist.includes(keyword), `02 清单缺少 v1.4.6 要求：${keyword}`);
  }
  const reqReadme = read(join(root, 'core', 'chains', '02-requirement-analysis', 'README.md'));
  for (const keyword of ['3.5「现状与字段核实清单」', '自检同源', '08-review-general.md', 'common-defects.md']) {
    assert.ok(reqReadme.includes(keyword), `02 README 缺少 v1.4.6 要求：${keyword}`);
  }

  const techTemplate = read(join(root, 'core', 'chains', '03-technical-design', 'templates', '技术方案.md'));
  for (const keyword of [
    '#### 6.3.1 接口字段级契约（强制）',
    '### 8.5 05 编码就绪矩阵（强制）',
    '**依据统计**',
    '05 不得再问',
    'common-defects.md',
  ]) {
    assert.ok(techTemplate.includes(keyword), `03 模板缺少 v1.4.6 质量左移要求：${keyword}`);
  }
  const techChecklist = read(join(root, 'core', 'chains', '03-technical-design', 'checklist.md'));
  for (const keyword of ['6.3.1 接口字段级契约', '8.5「05 编码就绪矩阵」', 'common-defects.md']) {
    assert.ok(techChecklist.includes(keyword), `03 清单缺少 v1.4.6 要求：${keyword}`);
  }
  const techReadme = read(join(root, 'core', 'chains', '03-technical-design', 'README.md'));
  for (const keyword of ['接口字段级契约（强制）', '8.5「05 编码就绪矩阵」', '9.1 依据统计强制', 'common-defects.md']) {
    assert.ok(techReadme.includes(keyword), `03 README 缺少 v1.4.6 要求：${keyword}`);
  }

  for (const [chain, keyword] of [
    ['04-prototype-design', '08-review-general.md'],
    ['06-testing', '08-review-general.md'],
  ]) {
    const checklist = read(join(root, 'core', 'chains', chain, 'checklist.md'));
    const readme = read(join(root, 'core', 'chains', chain, 'README.md'));
    for (const content of [checklist, readme]) {
      assert.ok(content.includes('自检同源'), `${chain} 缺少自检同源`);
      assert.ok(content.includes(keyword), `${chain} 缺少 08 通用清单引用：${keyword}`);
      assert.ok(content.includes('common-defects.md'), `${chain} 缺少反模式清单引用`);
    }
  }
  for (const chain of ['02-requirement-analysis', '03-technical-design', '04-prototype-design', '05-development', '06-testing', '07-delivery', '08-review']) {
    const checklist = read(join(root, 'core', 'chains', chain, 'checklist.md'));
    assert.ok(checklist.includes('common-defects.md'), `${chain} checklist 缺少高频缺陷反模式引用`);
    const skill = read(join(root, 'core', 'skills', chain, 'skill.md'));
    assert.ok(skill.includes('rules/common-defects.md'), `${chain} 技能缺少 common-defects 引用`);
  }
  for (const chain of ['02-requirement-analysis', '04-prototype-design', '06-testing']) {
    const skill = read(join(root, 'core', 'skills', chain, 'skill.md'));
    assert.ok(skill.includes('chains/08-review/checklist.md'), `${chain} 技能缺少 08 通用清单引用`);
    assert.ok(skill.includes('08-review-general.md'), `${chain} 技能缺少自检同源说明`);
  }
  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  assert.ok(stageCard.includes('common-defects.md'), '阶段任务卡缺少高频缺陷反模式必读项');
});

test('v1.4.7 第二批流程提速（链路内评审 / 下游 S0 消费者验收 / 条件 08 / 证据索引）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of [
    '### 1.5 链路内评审、下游 S0 消费者验收与条件 08 独立审核',
    '链路内评审（默认必选，替代常规 08 阶段）',
    '下游 S0 消费者验收（默认必选）',
    '条件 08 独立审核（默认不设 08 阶段）',
    'inChainReview:',
    'evidenceIndex:',
    'independentReview:',
    '未命中触发且未配置 08 时跳过本步',
    '不得伪造审核记录',
    '02 → 03 → 05 → 06 → 07',
    '05 代码开发（轻量需求模式） → 06 测试（轻量模式） → 07 交付（简单需求最小交付集）',
  ]) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 v1.4.7 规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of ['链路内评审与下游 S0 消费者验收', '条件 08 独立审核与证据索引', 'inChainReview', 'independentReview']) {
    assert.ok(checklist.includes(keyword), `流水线清单缺少 v1.4.7 规则：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['链路内评审（默认必选，替代常规 08 阶段）', 'inChainReview', 'evidenceIndex', 'independentReview', '消费者验收']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 v1.4.7 规则：${keyword}`);
  }
  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['仅在 §1.5 条件触发', 'evidenceIndex', '未启用 08', '触发独立审核原因']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 v1.4.7 规则：${keyword}`);
  }
  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of ['08 独立审核配置与触发记录', '链路内评审结论', 'evidenceIndex', '下游 S0 消费者验收', '08 独立审核触发 / 派发记录']) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少 v1.4.7 规则：${keyword}`);
  }
  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['08 独立审核配置', '默认不设 08 阶段', '链路内评审结论', '下游 S0 消费者验收']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 v1.4.7 规则：${keyword}`);
  }

  for (const chain of ['02-requirement-analysis', '03-technical-design', '04-prototype-design', '05-development', '06-testing', '07-delivery']) {
    const readme = read(join(root, 'core', 'chains', chain, 'README.md'));
    const checklistFile = read(join(root, 'core', 'chains', chain, 'checklist.md'));
    const skill = read(join(root, 'core', 'skills', chain, 'skill.md'));
    for (const content of [readme, checklistFile, skill]) {
      assert.ok(content.includes('链路内评审'), `${chain} 缺少链路内评审规则`);
    }
    assert.ok(readme.includes('消费者验收'), `${chain} README 缺少下游 S0 消费者验收`);
  }
  const reviewReadme = read(join(root, 'core', 'chains', '08-review', 'README.md'));
  assert.ok(reviewReadme.includes('默认不设 08 阶段'), '08 跳线缺少默认不设 08 说明');
  assert.ok(reviewReadme.includes('条件启用'), '08 跳线缺少条件启用说明');

  for (const [file, keyword] of [
    ['core/chains/02-requirement-analysis/templates/需求分析.md', '链路内评审结论'],
    ['core/chains/03-technical-design/templates/技术方案.md', '链路内评审结论'],
    ['core/chains/04-prototype-design/templates/原型说明.md', '链路内评审结论'],
    ['core/chains/06-testing/templates/测试用例.md', '链路内评审结论'],
    ['core/chains/07-delivery/templates/交付方案.md', '链路内评审结论'],
  ]) {
    assert.ok(read(join(root, file)).includes(keyword), `${file} 缺少 12.2 链路内评审结论字段`);
  }

  const pipelineSkill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  for (const keyword of ['链路内评审', 'inChainReview', 'evidenceIndex', 'independentReview', '默认不设 08']) {
    assert.ok(pipelineSkill.includes(keyword), `pipeline 技能缺少 v1.4.7 规则：${keyword}`);
  }
  const pipelineCommand = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of ['链路内评审', 'inChainReview', 'evidenceIndex', 'independentReview', '默认不设 08']) {
    assert.ok(pipelineCommand.includes(keyword), `snail-pipeline 命令缺少 v1.4.7 规则：${keyword}`);
  }

  for (const tool of ['zcode', 'deepseek-harness', 'codex', 'qoder']) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of ['08 独立审核配置', 'inChainReview', 'evidenceIndex', '消费者验收', '默认不设 08']) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少 v1.4.7 规则：${keyword}`);
    }
  }
  const qoderLeader = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'pipeline-leader.md'));
  const qoderReview = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'review-08.md'));
  assert.ok(qoderLeader.includes('链路内评审') && qoderLeader.includes('08 独立审核配置'), 'Qoder 总控模板缺少 v1.4.7 规则');
  assert.ok(qoderReview.includes('默认不设 08') && qoderReview.includes('evidenceIndex'), 'Qoder 评审模板缺少 v1.4.7 规则');

  const decision = read(join(root, 'core', 'rules', 'decision-boundary.md'));
  assert.ok(decision.includes('链路内评审是默认门禁'), '决策边界缺少链路内评审默认门禁说明');
  assert.ok(decision.includes('下游 S0 消费者验收'), '决策边界缺少下游 S0 消费者验收说明');
  const redLines = read(join(root, 'core', 'rules', 'red-lines.md'));
  assert.ok(redLines.includes('链路内评审') && redLines.includes('下游 S0 消费者验收'), '红线缺少 v1.4.7 门禁说明');
  const design = read(join(root, 'docs', '00-项目定位与总体设计.md'));
  const design05 = read(join(root, 'docs', '05-完整研发串行链路设计.md'));
  assert.ok(design.includes('默认链路内评审替代常规 08 阶段'), 'docs/00 缺少 v1.4.7 说明');
  assert.ok(design05.includes('默认链路内评审替代常规 08 阶段'), 'docs/05 缺少 v1.4.7 说明');
});

test('v1.4.8 第三批宿主与度量优化（模型分层 / 最小必读集 / 运行摘要指标 / 小改动优先路由）', () => {
  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of ['小改动优先路由', '模型分层', '最小必读集', '首轮评审通过率', '缺陷逃逸', '阶段耗时（可选）', '档位与改动路由', '契约缺口']) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少 v1.4.8 规则：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of ['小改动优先路由', '模型分层与最小必读集', '首轮评审通过率', '缺陷逃逸', '阶段耗时']) {
    assert.ok(checklist.includes(keyword), `流水线清单缺少 v1.4.8 规则：${keyword}`);
  }

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of ['档位与改动路由', '首轮评审通过率', '缺陷逃逸', '阶段耗时（可选）', '链路内评审：一次通过阶段数']) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少 v1.4.8 运行摘要字段：${keyword}`);
  }

  const stageCard = read(join(pipelineDir, 'templates', '阶段任务卡.md'));
  for (const keyword of ['最小必读集', '不加载其他链路文档', 'change 增量模式']) {
    assert.ok(stageCard.includes(keyword), `阶段任务卡缺少 v1.4.8 规则：${keyword}`);
  }
  const reviewCard = read(join(pipelineDir, 'templates', '评审任务卡.md'));
  for (const keyword of ['最小必读集', 'evidenceIndex', '回源核实']) {
    assert.ok(reviewCard.includes(keyword), `评审任务卡缺少 v1.4.8 规则：${keyword}`);
  }
  const gateCard = read(join(pipelineDir, 'templates', '人工门禁提问卡.md'));
  for (const keyword of ['改动路由建议', '小改动优先路由', 'change 增量模式']) {
    assert.ok(gateCard.includes(keyword), `人工门禁提问卡缺少 v1.4.8 路由规则：${keyword}`);
  }

  for (const tool of ['zcode', 'deepseek-harness', 'codex', 'qoder']) {
    const content = read(join(root, 'adapters', tool, 'templates', 'host-profile.md'));
    for (const keyword of ['模型分层与最小必读集', '快 / 低成本模型', '不得声称已分层', '不加载其他链路文档', '小改动优先路由']) {
      assert.ok(content.includes(keyword), `${tool} host-profile 缺少 v1.4.8 规则：${keyword}`);
    }
  }
  const qoderLeader = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'pipeline-leader.md'));
  assert.ok(qoderLeader.includes('小改动路由预检') && qoderLeader.includes('模型分层'), 'Qoder 总控模板缺少 v1.4.8 规则');
  const qoderReview = read(join(root, 'adapters', 'qoder', 'templates', 'qoder-agents', 'review-08.md'));
  assert.ok(qoderReview.includes('最小必读集'), 'Qoder 评审模板缺少最小必读集要求');

  const pipelineSkill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  for (const keyword of ['小改动优先路由预检', 'change', '模型分层', '最小必读集', '首轮评审通过率', '缺陷逃逸', '阶段耗时']) {
    assert.ok(pipelineSkill.includes(keyword), `pipeline 技能缺少 v1.4.8 规则：${keyword}`);
  }
  const pipelineCommand = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of ['小改动路由预检', 'change', '增量模式', '模型分层', '最小必读集', '首轮评审通过率', '缺陷逃逸', '阶段耗时']) {
    assert.ok(pipelineCommand.includes(keyword), `snail-pipeline 命令缺少 v1.4.8 规则：${keyword}`);
  }

  const pkg = JSON.parse(read(join(root, 'package.json')));
  assert.strictEqual(pkg.version, '1.4.10', 'package.json 版本应为 1.4.10');
  const design = read(join(root, 'docs', '00-项目定位与总体设计.md'));
  const design05 = read(join(root, 'docs', '05-完整研发串行链路设计.md'));
  const readme = read(join(root, 'README.md'));
  assert.ok(design.includes('第三批宿主与度量优化（插件 v1.4.8）'), 'docs/00 缺少 v1.4.8 说明');
  assert.ok(design05.includes('第三批宿主与度量优化（插件 v1.4.8）'), 'docs/05 缺少 v1.4.8 说明');
  assert.ok(readme.includes('第三批宿主与度量优化'), 'README 缺少 v1.4.8 说明');
});

test('插件描述与技能摘要对应当前最优流程（默认链路内评审 / 条件 08 / 质量左移 / 路由 / 模型分层）', () => {
  const content = read(join(root, 'adapters', '_shared', 'content.mjs'));
  for (const keyword of ['默认链路内评审', '条件启用 08 独立评审', '小改动优先路由', '模型分层', '最小必读集', '高风险变更 AI 初判 + 人确认', '质量左移']) {
    assert.ok(content.includes(keyword), `共享插件描述缺少当前最优内容：${keyword}`);
  }
  assert.ok(!content.includes('每个阶段与每轮评审使用独立 Agent'), '共享插件描述仍保留过时的每阶段独立评审表述');
  assert.ok(!content.includes('需求分析 → 需求评审 → 技术方案 → 方案评审'), '共享插件描述仍保留过时的逐阶段评审流程');

  for (const locale of ['zh', 'en']) {
    const meta = JSON.parse(read(join(root, 'adapters', 'deepseek-harness', 'templates', `locale-${locale}.json`)));
    assert.ok(meta.meta.description.includes('SnailFlow') || meta.meta.description.includes('蜗牛智研'), `${locale} locale 描述缺少产品名`);
    assert.ok(meta.meta.description.length > 200, `${locale} locale 描述过短`);
  }
  const zhLocale = JSON.parse(read(join(root, 'adapters', 'deepseek-harness', 'templates', 'locale-zh.json')));
  const enLocale = JSON.parse(read(join(root, 'adapters', 'deepseek-harness', 'templates', 'locale-en.json')));
  const contentText = read(join(root, 'adapters', '_shared', 'content.mjs'));
  const contentLines = contentText.split(String.fromCharCode(10)).map((line) => line.replace(String.fromCharCode(13), ''));
  const zhLine = contentLines.find((line) => line.startsWith('export const PLUGIN_DESCRIPTION ='));
  const enLine = contentLines.find((line) => line.startsWith('export const PLUGIN_DESCRIPTION_EN ='));
  const zhRaw = contentLines[contentLines.indexOf(zhLine) + 1].trim();
  const enRaw = contentLines[contentLines.indexOf(enLine) + 1].trim();
  const zhDescription = zhRaw.slice(1, -2);
  const enDescription = enRaw.slice(1, -2);
  assert.strictEqual(zhLocale.meta.description, zhDescription, 'DSH 中文 locale 描述应与共享插件描述一致');
  assert.strictEqual(enLocale.meta.description, enDescription, 'DSH 英文 locale 描述应与共享插件描述一致');

  const readmeTemplate = read(join(root, 'adapters', '_shared', 'templates', 'plugin-readme.md'));
  for (const keyword of ['默认执行链路内评审', '条件启用 08 独立评审', '小改动优先路由', '模型分层与最小必读集', '未启用时不得伪造审核记录']) {
    assert.ok(readmeTemplate.includes(keyword), `插件 README 模板缺少当前最优说明：${keyword}`);
  }
  assert.ok(!readmeTemplate.includes('02 需求分析 → 08 需求分析审核'), '插件 README 模板仍保留过时的逐阶段 08 流程');

  const skill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  const skillLines = skill.split(String.fromCharCode(10)).map((line) => line.replace(String.fromCharCode(13), ''));
  const descLine = skillLines.find((line) => line.startsWith('description:'));
  assert.ok(descLine, 'pipeline 技能缺少 description');
  const desc = JSON.parse(descLine.slice('description:'.length).trim());
  assert.ok(desc.length <= 1024, `pipeline 技能 description 超过 Qoder 1024 字符限制：${desc.length}`);
  const summaryLine = skillLines.find((line) => line.startsWith('summary:'));
  const summary = JSON.parse(summaryLine.slice('summary:'.length).trim());
  assert.ok(summary.includes('链路内评审') && summary.includes('小改动优先路由') && !summary.includes('05→08 代码审核'), 'pipeline 技能 summary 未更新为当前流程');

  const command = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of ['小改动优先路由', '模型分层与最小必读集', '条件增加 08', '运行摘要']) {
    assert.ok(command.includes(keyword), `snail-pipeline 命令描述缺少当前最优内容：${keyword}`);
  }
});

test('全链路运行摘要约定与只读汇总脚本齐备（v1.4.10）', () => {
  const summaryRulePath = join(root, 'core', 'rules', 'run-summary.md');
  assert.ok(existsSync(summaryRulePath), '缺少 core/rules/run-summary.md');
  const summaryRule = read(summaryRulePath);
  for (const keyword of [
    '运行摘要',
    '不建状态库',
    '不记录完整过程日志',
    '不写入产出物',
    '不作为门禁证据',
    '需求 ID / 链路与档位',
    '返工次数与原因分类',
    '首轮评审通过率',
    '人工交互',
    '并行执行',
    '缺陷与逃逸',
    '机械校验',
    '结果反馈',
    'metrics.mjs',
  ]) {
    assert.ok(summaryRule.includes(keyword), `运行摘要规则缺少：${keyword}`);
  }

  const protocol = read(join(pipelineDir, 'full-rd.md'));
  for (const keyword of ['core/rules/run-summary.md', '并行执行', '结果反馈', 'H 类关键决策问题数', 'metrics.mjs']) {
    assert.ok(protocol.includes(keyword), `流水线协议缺少运行摘要 / 汇总规则：${keyword}`);
  }

  const handoff = read(join(pipelineDir, 'templates', '交接卡.md'));
  for (const keyword of ['core/rules/run-summary.md', '并行执行', '结果反馈', 'H 类问题数']) {
    assert.ok(handoff.includes(keyword), `交接卡模板缺少运行摘要字段：${keyword}`);
  }

  const checklist = read(join(pipelineDir, 'checklist.md'));
  for (const keyword of ['core/rules/run-summary.md', '并行执行', '结果反馈', 'metrics.mjs']) {
    assert.ok(checklist.includes(keyword), `流水线门禁清单缺少运行摘要 / 汇总检查：${keyword}`);
  }

  const skill = read(join(root, 'core', 'skills', 'pipeline', 'skill.md'));
  for (const keyword of ['references/run-summary.md', 'tools/metrics.mjs', '并行执行', '结果反馈']) {
    assert.ok(skill.includes(keyword), `pipeline 技能缺少运行摘要 / 汇总规则：${keyword}`);
  }

  const command = read(join(root, 'core', 'skills', 'commands', 'snail-pipeline.md'));
  for (const keyword of ['references/run-summary.md', '并行执行', '结果反馈', 'tools/metrics.mjs']) {
    assert.ok(command.includes(keyword), `snail-pipeline 命令缺少运行摘要 / 汇总规则：${keyword}`);
  }

  const metricsPath = join(root, 'core', 'pipelines', 'tools', 'metrics.mjs');
  assert.ok(existsSync(metricsPath), '缺少 core/pipelines/tools/metrics.mjs');
  const metrics = read(metricsPath);
  for (const keyword of ['只读', '--json', '不落状态库', '不修改任何文件', '交接卡', '未记录']) {
    assert.ok(metrics.includes(keyword), `metrics.mjs 缺少：${keyword}`);
  }
});
