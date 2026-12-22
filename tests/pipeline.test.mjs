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
