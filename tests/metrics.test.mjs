import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = join(root, 'core', 'pipelines', 'tools', 'metrics.mjs');

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, 'utf8');
}

function snapshotTree(dir) {
  const entries = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        entries.push(`D:${full.slice(dir.length)}`);
        walk(full);
      } else {
        entries.push(`F:${full.slice(dir.length)}:${statSync(full).size}:${readFileSync(full, 'utf8')}`);
      }
    }
  };
  walk(dir);
  return entries.join('\n');
}

function createFixture() {
  const base = mkdtempSync(join(tmpdir(), 'snail-metrics-'));
  const projectRoot = join(base, 'project');
  const docsRoot = join(projectRoot, 'docs', 'snail-vibecoding');

  const req1 = join(docsRoot, 'REQ-20261228-01');
  write(
    join(req1, '02-requirement-analysis', 'REQ-20261228-01-订单导出.md'),
    '# 需求\n\n> | 项 | 值 |\n> | --- | --- |\n> | 状态 | 已通过 |\n',
  );
  write(
    join(req1, '06-testing', 'REQ-20261228-01-订单导出.md'),
    '# 测试\n\n> | 状态 | 已通过（带条件） |\n\n#### TC-01 导出成功\n\n#### TC-02 无权限拒绝\n\n#### BUG-01 空数据报错\n',
  );
  write(
    join(req1, '07-delivery', 'REQ-20261228-01-订单导出.md'),
    '# 交付\n\n> | 状态 | 已交付 |\n',
  );
  write(
    join(req1, '08-review', 'REQ-20261228-01-技术方案审核-第1轮.md'),
    '# 审核\n\n> - 审核类型：`技术方案审核`\n> - 审核轮次：第 1 轮\n> - 审核结论：`通过`\n',
  );
  write(
    join(req1, '08-review', 'REQ-20261228-01-技术方案审核-第2轮.md'),
    '# 审核\n\n> - 审核类型：`技术方案审核`\n> - 审核轮次：第 2 轮\n> - 审核结论：`通过（带条件）`\n',
  );
  write(
    join(req1, '00-pipeline', '交接卡.md'),
    [
      '# 交接卡',
      '',
      '## 4. 流水线运行摘要',
      '',
      '| 项 | 值 |',
      '| --- | --- |',
      '| 档位与改动路由 | `标准链；首次需求` |',
      '| Agent 调用 / 人工交互 | `阶段 5；H 类问题数 2；人工交互 4` |',
      '| 并行执行 | `子 Agent 3 次；未降级` |',
      '| 首轮评审通过率 | `链路内评审：4/5` |',
      '| 返工次数 / 原因分类 | `1 次；契约缺口` |',
      '| 缺陷逃逸 | `06 缺陷 1；逃逸 0` |',
      '| 机械校验 | `已运行；ERROR 0 / WARN 1` |',
      '| 阶段耗时（可选） | `未记录` |',
      '| 结果反馈 | `验收通过；无返工` |',
      '',
      '## 5. 变更记录',
      '',
    ].join('\n'),
  );

  const req2 = join(docsRoot, 'REQ-20261228-02');
  write(
    join(req2, '06-testing', 'REQ-20261228-02-简单调整.md'),
    '# 测试\n\n> | 状态 | 测试用例已交付（待人工执行） |\n\n#### TC-01 调整生效\n',
  );

  const req3 = join(docsRoot, 'REQ-20261228-03');
  write(
    join(req3, '00-pipeline', '交接卡.md'),
    [
      '# 交接卡',
      '',
      '## 4. 流水线运行摘要',
      '',
      '| 项 | 值 |',
      '| --- | --- |',
      '| 档位与改动路由 | `<轻量链 / 标准链 / 完整链；是否 change 增量模式>` |',
      '| 并行执行 | `<子 Agent 调用数；并行 / 串行降级及原因>` |',
      '| 结果反馈 | `<验收 / 交付确认结论；未记录写未记录>` |',
      '',
    ].join('\n'),
  );

  return { base, projectRoot, docsRoot };
}

test('metrics.mjs 提供只读汇总帮助并支持 --json', (t) => {
  const help = execFileSync(process.execPath, [scriptPath, '--help'], { encoding: 'utf8' });
  for (const keyword of ['metrics.mjs', '只读', '--json', '不落状态库', '不替代人工核对']) {
    assert.ok(help.includes(keyword), `metrics.mjs 帮助缺少：${keyword}`);
  }

  const { base, projectRoot, docsRoot } = createFixture();
  t.after(() => rmSync(base, { recursive: true, force: true }));

  const before = snapshotTree(docsRoot);
  const output = execFileSync(process.execPath, [scriptPath, projectRoot, '--json'], {
    encoding: 'utf8',
  });
  const result = JSON.parse(output);

  assert.equal(result.tool, 'metrics.mjs');
  assert.equal(result.mode, 'readonly');
  assert.equal(result.docsRoot, docsRoot);
  assert.equal(result.aggregate.totalRequirements, 3);
  assert.equal(result.aggregate.requirementsWithHandoff, 2);
  assert.deepEqual(result.aggregate.chainCoverage, {
    '02': 1,
    '03': 0,
    '04': 0,
    '06': 2,
    '07': 1,
    '08': 1,
  });
  assert.equal(result.aggregate.statuses['02']['已通过'], 1);
  assert.equal(result.aggregate.statuses['06']['已通过（带条件）'], 1);
  assert.equal(result.aggregate.statuses['06']['测试用例已交付（待人工执行）'], 1);
  assert.equal(result.aggregate.statuses['07']['已交付'], 1);
  assert.equal(result.aggregate.totalTestCases, 3);
  assert.equal(result.aggregate.totalBugs, 1);
  assert.equal(result.aggregate.totalReviewRounds, 2);
  assert.deepEqual(result.aggregate.reviewByType['技术方案审核'], { rounds: 2, requirements: 1 });
  assert.equal(result.aggregate.reviewConclusions['通过'], 1);
  assert.equal(result.aggregate.reviewConclusions['通过（带条件）'], 1);
  assert.equal(result.aggregate.tiers['标准链'], 1);
  assert.equal(result.aggregate.tiers['未记录'], 1);
  assert.equal(result.aggregate.resultFeedback['验收通过；无返工'], 1);

  const req1 = result.requirements.find((item) => item.id === 'REQ-20261228-01');
  assert.ok(req1, '缺少 REQ-20261228-01');
  assert.equal(req1.testCases, 2);
  assert.equal(req1.bugs, 1);
  assert.equal(req1.handoff.filled, true);
  assert.equal(req1.handoff.fields['档位与改动路由'], '标准链；首次需求');
  assert.equal(req1.handoff.fields['并行执行'], '子 Agent 3 次；未降级');
  assert.equal(req1.handoff.fields['结果反馈'], '验收通过；无返工');
  assert.deepEqual(req1.reviews.byType['技术方案审核'], {
    rounds: 2,
    latestRound: 2,
    latestConclusion: '通过（带条件）',
  });

  const req2 = result.requirements.find((item) => item.id === 'REQ-20261228-02');
  assert.equal(req2.handoff, null, '独立链路无交接卡时应为 null');
  assert.equal(req2.testCases, 1);

  const req3 = result.requirements.find((item) => item.id === 'REQ-20261228-03');
  assert.equal(req3.handoff.filled, false, '模板占位符不应视为已填写');
  assert.equal(req3.handoff.fields['档位与改动路由'], null);
  assert.equal(req3.handoff.fields['并行执行'], null);

  // 只读：运行前后目录内容完全一致
  const after = snapshotTree(docsRoot);
  assert.equal(after, before, 'metrics.mjs 不应修改或新增任何文件');

  // 直接传 docs/snail-vibecoding 路径同样可用
  const direct = JSON.parse(
    execFileSync(process.execPath, [scriptPath, docsRoot, '--json'], { encoding: 'utf8' }),
  );
  assert.equal(direct.docsRoot, docsRoot);
  assert.equal(direct.aggregate.totalRequirements, 3);

  // 人类可读输出
  const human = execFileSync(process.execPath, [scriptPath, projectRoot], { encoding: 'utf8' });
  for (const keyword of ['链路运行度量只读汇总', '总体', '按需求', 'REQ-20261228-01', '未发现 00-pipeline/交接卡.md', '交叉核对']) {
    assert.ok(human.includes(keyword), `metrics.mjs 文本输出缺少：${keyword}`);
  }
});

test('metrics.mjs 对缺失路径与非法参数返回错误退出码', () => {
  assert.throws(
    () => execFileSync(process.execPath, [scriptPath, join(root, '__no_such_docs_dir__')], { stdio: 'pipe' }),
    (error) => error.status === 2,
  );
  assert.throws(
    () => execFileSync(process.execPath, [scriptPath, '--unknown'], { stdio: 'pipe' }),
    (error) => error.status === 2,
  );
});
