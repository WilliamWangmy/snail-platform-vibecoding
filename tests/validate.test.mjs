import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = join(root, 'core', 'pipelines', 'tools', 'validate.mjs');

function runValidate(args) {
  try {
    const stdout = execFileSync(process.execPath, [scriptPath, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { status: 0, stdout };
  } catch (error) {
    return { status: error.status, stdout: error.stdout?.toString() ?? '', stderr: error.stderr?.toString() ?? '' };
  }
}

function createFixture() {
  const projectRoot = mkdtempSync(join(tmpdir(), 'snail-validate-'));
  const reqId = 'REQ-20261224-01';
  const reqDir = join(projectRoot, 'docs', 'snail-vibecoding', reqId);
  mkdirSync(join(reqDir, '02-requirement-analysis'), { recursive: true });
  mkdirSync(join(reqDir, '03-technical-design'), { recursive: true });
  mkdirSync(join(reqDir, '06-testing'), { recursive: true });
  mkdirSync(join(reqDir, '08-review'), { recursive: true });
  writeFileSync(join(reqDir, 'README.md'), `# ${reqId}\n\n需求编号：${reqId}\n`, 'utf8');
  writeFileSync(
    join(reqDir, '03-technical-design', `${reqId}-订单导出.md`),
    `# 订单导出 · 技术方案

> | 状态 | \`已通过\` |
> | 门禁结论 | 通过 |

## 9. 依据清单

| 编号 | 类型 | 来源 | 说明 |
| --- | --- | --- | --- |
| SRC-01 | \`SRC\` | order-service | 现有导出实现 |
| DOC-01 | \`DOC\` | 官方文档 | 框架说明 |

正文引用 [SRC-01] 与 [DOC-01]。

## 10. 风险、假设与待确认

无。

## 12. 关键决策确认与最终确认

### 12.1 关键决策确认记录

无。

### 12.2 会话总结与最终确认

完成确认：确认完成。
`,
    'utf8',
  );
  writeFileSync(
    join(reqDir, '06-testing', `${reqId}-订单导出.md`),
    `# 订单导出 · 测试用例与测试结果

> | 状态 | \`待审核\` |

#### TC-01 正常导出

- 步骤：执行导出。

### 12.1 关键决策确认记录

无。

### 12.2 会话总结与最终确认

待确认。
`,
    'utf8',
  );
  writeFileSync(
    join(reqDir, '08-review', `${reqId}-代码开发审核-第1轮.md`),
    `# ${reqId}-代码开发审核-第1轮

> - 审核方式：独立 AI 评审（流水线模式）
> - 审核会话独立性：独立新会话
> - 状态：已通过
> - 审核结论：通过
> - 审核覆盖摘要：审核项 10 / AC 覆盖 0 / 抽查 20% / 复跑命令 1 / 证据路径 08-review

## 1、代码任务

### 1.1、无审核不通过项

原因：无。

修订：无。
`,
    'utf8',
  );
  return { projectRoot, reqId, reqDir };
}

test('validate.mjs 对规范需求目录返回通过且输出 JSON 结构', () => {
  const { projectRoot, reqId } = createFixture();
  try {
    const result = runValidate([projectRoot, reqId, '--json']);
    assert.equal(result.status, 0, `应通过校验，实际输出：${result.stdout}`);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.ok, true);
    assert.equal(payload.requirementId, reqId);
    assert.equal(payload.summary.error, 0);
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('validate.mjs 识别悬空依据编号、重复 TC、05 文档与 <br> 表格等机械问题', () => {
  const { projectRoot, reqId, reqDir } = createFixture();
  try {
    const techPath = join(reqDir, '03-technical-design', `${reqId}-订单导出.md`);
    const tech = `${readFileSync(techPath, 'utf8')}\n正文补充 [DOC-99]。\n`;
    writeFileSync(techPath, tech, 'utf8');

    const testPath = join(reqDir, '06-testing', `${reqId}-订单导出.md`);
    const testDoc = readFileSync(testPath, 'utf8');
    writeFileSync(testPath, `${testDoc}\n#### TC-01 重复用例\n\n| 字段 | 值 |\n| --- | --- |\n| 步骤 | 一<br>二 |\n`, 'utf8');

    mkdirSync(join(reqDir, '05-development'), { recursive: true });
    writeFileSync(join(reqDir, '05-development', '编码报告.md'), '# 不应存在的 05 文档\n', 'utf8');

    const result = runValidate([projectRoot, reqId, '--json']);
    assert.equal(result.status, 1, '存在机械问题应返回非 0');
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.ok, false);
    const codes = new Set(payload.findings.map((item) => item.code));
    for (const code of ['EVIDENCE_DANGLING', 'TC_DUPLICATE', 'DEV_DOC_FORBIDDEN', 'TABLE_BR_FORBIDDEN']) {
      assert.ok(codes.has(code), `缺少校验项：${code}，实际：${[...codes].join(', ')}`);
    }
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('validate.mjs 提示 AC 全链唯一键格式 / 重复与 06 未提及的 AC', () => {
  const { projectRoot, reqId, reqDir } = createFixture();
  try {
    writeFileSync(
      join(reqDir, '02-requirement-analysis', `${reqId}-订单导出.md`),
      `# 订单导出 · 需求分析

> | 状态 | \`已通过\` |

## 4. 需求与验收标准

| 编号 | 内容 | 验证点 |
| --- | --- | --- |
| \`FR-01/AC-01\` | 正常导出 | 导出按钮可用 |
| \`FR-01/AC-01\` | 重复定义的验收标准 | 重复定义 |
| \`AC-02\` | 无 FR 前缀的短编号 | 兼容旧写法 |

## 12. 关键决策确认与最终确认

### 12.1 关键决策确认记录

无。

### 12.2 会话总结与最终确认

确认完成。
`,
      'utf8',
    );
    const result = runValidate([projectRoot, reqId, '--json']);
    assert.equal(result.status, 0, result.stdout);
    const payload = JSON.parse(result.stdout);
    const codes = payload.findings.map((item) => item.code);
    for (const code of ['AC_ID_FORMAT', 'AC_DUPLICATE', 'AC_TC_REF_MISSING']) {
      assert.ok(codes.includes(code), `缺少校验项：${code}，实际：${codes.join(', ')}`);
    }
    assert.equal(payload.summary.error, 0);

    const testPath = join(reqDir, '06-testing', `${reqId}-订单导出.md`);
    writeFileSync(testPath, `${readFileSync(testPath, 'utf8')}\n关联 AC：\`FR-01/AC-01\`。\n`, 'utf8');
    const covered = JSON.parse(runValidate([projectRoot, reqId, '--json']).stdout);
    assert.ok(!covered.findings.some((item) => item.code === 'AC_TC_REF_MISSING'), '06 已提及 AC 后不应再提示未覆盖');
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('validate.mjs 提示同类型审核记录轮次不连续', () => {
  const { projectRoot, reqId, reqDir } = createFixture();
  try {
    const round1 = join(reqDir, '08-review', `${reqId}-代码开发审核-第1轮.md`);
    writeFileSync(join(reqDir, '08-review', `${reqId}-代码开发审核-第3轮.md`), readFileSync(round1, 'utf8'), 'utf8');
    const result = runValidate([projectRoot, reqId, '--json']);
    assert.equal(result.status, 0, result.stdout);
    const payload = JSON.parse(result.stdout);
    const gap = payload.findings.find((item) => item.code === 'REVIEW_ROUND_GAP');
    assert.ok(gap, `缺少 REVIEW_ROUND_GAP，实际：${payload.findings.map((item) => item.code).join(', ')}`);
    assert.ok(gap.message.includes('第 2 轮'), gap.message);
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('validate.mjs 校验 02 AC 在 03 §8.4 / 07 §2.3 的覆盖与 07 存在时 06 状态', () => {
  const { projectRoot, reqId, reqDir } = createFixture();
  try {
    writeFileSync(
      join(reqDir, '02-requirement-analysis', `${reqId}-订单导出.md`),
      `# 订单导出 · 需求分析

> | 状态 | \`已通过\` |

## 4. 需求与验收标准

| 编号 | 内容 | 验证点 |
| --- | --- | --- |
| \`FR-01/AC-01\` | 正常导出 | 导出按钮可用 |

## 12. 关键决策确认与最终确认

### 12.1 关键决策确认记录

无。

### 12.2 会话总结与最终确认

确认完成。
`,
      'utf8',
    );
    mkdirSync(join(reqDir, '07-delivery'), { recursive: true });
    writeFileSync(
      join(reqDir, '07-delivery', `${reqId}-订单导出.md`),
      `# 订单导出 · 交付方案

> | 状态 | \`已通过\` |

### 2.3 需求验收对照表（必填）

待补充。

## 12. 关键决策确认与最终确认

### 12.1 关键决策确认记录

无。

### 12.2 会话总结与最终确认

确认完成。
`,
      'utf8',
    );

    let payload = JSON.parse(runValidate([projectRoot, reqId, '--json']).stdout);
    let codes = new Set(payload.findings.map((item) => item.code));
    for (const code of ['AC_03_REF_MISSING', 'AC_07_REF_MISSING', 'DELIVERY_06_STATUS_INVALID']) {
      assert.ok(codes.has(code), `缺少校验项：${code}，实际：${[...codes].join(', ')}`);
    }

    const testPath = join(reqDir, '06-testing', `${reqId}-订单导出.md`);
    writeFileSync(testPath, readFileSync(testPath, 'utf8').replace('`待审核`', '`已通过`'), 'utf8');
    const deliveryPath = join(reqDir, '07-delivery', `${reqId}-订单导出.md`);
    writeFileSync(deliveryPath, readFileSync(deliveryPath, 'utf8').replace('待补充。', '| FR-01/AC-01 | 已验证 |'), 'utf8');
    const techPath = join(reqDir, '03-technical-design', `${reqId}-订单导出.md`);
    writeFileSync(techPath, `${readFileSync(techPath, 'utf8')}\n### 8.4 功能用例点验证映射\n\n| FR-01/AC-01 | 导出验证 |\n`, 'utf8');
    payload = JSON.parse(runValidate([projectRoot, reqId, '--json']).stdout);
    codes = new Set(payload.findings.map((item) => item.code));
    assert.ok(!codes.has('DELIVERY_06_STATUS_INVALID'), '06 已通过后不应再报状态错误');
    assert.ok(!codes.has('AC_03_REF_MISSING'), '03 §8.4 已覆盖 AC 后不应再提示');
    assert.ok(!codes.has('AC_07_REF_MISSING'), '07 §2.3 已覆盖 AC 后不应再提示');
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('validate.mjs 校验状态与最新审核结论冲突、审核覆盖摘要与交接卡判定依据', () => {
  const { projectRoot, reqId, reqDir } = createFixture();
  try {
    const testPath = join(reqDir, '06-testing', `${reqId}-订单导出.md`);
    writeFileSync(testPath, readFileSync(testPath, 'utf8').replace('`待审核`', '`已通过`'), 'utf8');
    writeFileSync(
      join(reqDir, '08-review', `${reqId}-测试审核-第1轮.md`),
      `# ${reqId}-测试审核-第1轮

> - 审核方式：独立 AI 评审（流水线模式）
> - 审核会话独立性：独立新会话
> - 状态：驳回
> - 审核结论：不通过

## 1、测试文档

### 1.1、覆盖不足

原因：缺少异常用例。

修订：补齐异常用例。
`,
      'utf8',
    );
    mkdirSync(join(reqDir, '00-pipeline'), { recursive: true });
    writeFileSync(
      join(reqDir, '00-pipeline', '交接卡.md'),
      `# ${reqId} · 交接卡

## 0. 基本信息

| 项 | 值 |
| --- | --- |
| 需求编号 | ${reqId} |
| 需求描述 | 订单导出 |
| 流水线配置 | 轻量链 |

### 05 代码开发

- 当前状态：已通过
`,
      'utf8',
    );

    const payload = JSON.parse(runValidate([projectRoot, reqId, '--json']).stdout);
    const codes = new Set(payload.findings.map((item) => item.code));
    for (const code of ['STATUS_REVIEW_CONFLICT', 'REVIEW_META_MISSING', 'HANDOFF_LIGHT_SHEET_MISSING', 'HANDOFF_05_EVIDENCE_MISSING']) {
      assert.ok(codes.has(code), `缺少校验项：${code}，实际：${[...codes].join(', ')}`);
    }
    const missing = payload.findings.find((item) => item.code === 'REVIEW_META_MISSING');
    assert.ok(missing.message.includes('审核覆盖摘要'), `应提示审核覆盖摘要缺失：${missing.message}`);
  } finally {
    rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('validate.mjs 支持直接传入需求目录路径并支持 --help', () => {
  const { reqDir } = createFixture();
  try {
    const result = runValidate([reqDir, '--json']);
    assert.equal(result.status, 0, result.stdout);
    const payload = JSON.parse(result.stdout);
    assert.equal(payload.ok, true);
    const help = execFileSync(process.execPath, [scriptPath, '--help'], { encoding: 'utf8' });
    assert.ok(help.includes('用法'), '缺少帮助信息');
  } finally {
    rmSync(reqDir, { recursive: true, force: true });
  }
});
