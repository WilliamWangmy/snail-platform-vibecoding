#!/usr/bin/env node
/**
 * 链路运行度量只读汇总脚本（零依赖、只读、不落状态库）
 *
 * 用途：扫描目标项目 `docs/snail-vibecoding/` 下需求目录已有产物（02 / 03 / 04 / 06 / 07 / 08）
 * 与 `00-pipeline/交接卡.md` §4「流水线运行摘要」，输出轻量运行度量摘要，为后续链路优化提供线索。
 * 仅读取已有文件，不修改任何文件、不生成状态库、不记录过程日志；输出仅为线索，不替代人工核对与产物 / 审核记录。
 * 交接卡 §4 字段可能为 AI 或人填写，建议结合 02~08 产物、08 审核记录、git 日志等交叉验证。
 *
 * 用法：
 *   node metrics.mjs [项目根目录或 docs/snail-vibecoding 路径] [--json]
 *   node metrics.mjs --help
 * 选项：
 *   --json   以 JSON 输出汇总结果
 *   --help   显示帮助
 *
 * 退出码：0 = 正常完成；2 = 参数或路径错误。
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const CHAIN_DIRS = {
  '02': '02-requirement-analysis',
  '03': '03-technical-design',
  '04': '04-prototype-design',
  '06': '06-testing',
  '07': '07-delivery',
  '08': '08-review',
};

const REVIEW_TYPES = [
  '需求分析审核',
  '技术方案审核',
  '需求原型审核',
  '代码开发审核',
  '测试审核',
  '交付审核',
  '项目熟悉审核',
];

const HANDOFF_FIELDS = [
  '档位与改动路由',
  'Agent 调用 / 人工交互',
  '并行执行',
  '首轮评审通过率',
  '返工次数 / 原因分类',
  '缺陷逃逸',
  '机械校验',
  '阶段耗时（可选）',
  '结果反馈',
];

function printHelp() {
  console.log(`用法：
  node metrics.mjs [项目根目录或 docs/snail-vibecoding 路径] [--json]
  node metrics.mjs --help

说明：
  只读扫描 docs/snail-vibecoding/ 下需求目录已有产物（02 / 03 / 04 / 06 / 07 / 08 与
  00-pipeline/交接卡.md §4「流水线运行摘要」），输出轻量运行度量摘要与 --json 结构化结果。
  仅读取已有文件，不修改任何文件、不落状态库、不记录完整过程日志；
  输出仅为优化线索，不替代人工核对、产物与审核记录；未记录字段如实显示「未记录」。
  指标口径与字段定义见 core/rules/run-summary.md。`);
}

function parseArgs(argv) {
  const positional = [];
  let json = false;
  for (const arg of argv) {
    if (arg === '--json') {
      json = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    } else if (arg.startsWith('-')) {
      throw new Error(`不支持的参数：${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length > 1) {
    throw new Error('最多提供一个路径参数');
  }
  return { target: positional[0], json };
}

function normalizeText(text) {
  return text.replace(/\r\n/g, '\n');
}

function readText(path) {
  return normalizeText(readFileSync(path, 'utf8'));
}

function isDir(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function listMarkdownFiles(dir) {
  if (!isDir(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => join(dir, entry.name))
    .sort();
}

/** 解析目标路径：支持项目根目录（含 docs/snail-vibecoding）或直接给 docs/snail-vibecoding 路径。 */
function resolveDocsRoot(target) {
  if (!target) {
    const fallback = resolve(process.cwd(), 'docs', 'snail-vibecoding');
    if (!isDir(fallback)) {
      throw new Error(`未找到需求文档目录：${fallback}（请先传入项目根目录或 docs/snail-vibecoding 路径）`);
    }
    return fallback;
  }
  const absolute = resolve(target);
  if (!isDir(absolute)) {
    throw new Error(`路径不存在或不是目录：${absolute}`);
  }
  const nested = join(absolute, 'docs', 'snail-vibecoding');
  if (isDir(nested)) return nested;
  if (basename(absolute) === 'snail-vibecoding' || hasRequirementDirs(absolute)) return absolute;
  throw new Error(
    `未找到需求文档目录：请传入项目根目录（含 docs/snail-vibecoding）或 docs/snail-vibecoding 路径（当前：${absolute}）`,
  );
}

function hasRequirementDirs(dir) {
  return readdirSync(dir, { withFileTypes: true }).some(
    (entry) =>
      entry.isDirectory() &&
      entry.name !== '01-onboarding' &&
      !entry.name.startsWith('.') &&
      Object.values(CHAIN_DIRS).some((chain) => isDir(join(dir, entry.name, chain))),
  );
}

/** 去除 markdown 反引号包裹并判断模板占位符（以 < 开头视为未填写）。 */
function cleanValue(raw) {
  if (raw === undefined || raw === null) return null;
  let value = String(raw).trim();
  if (value.startsWith('`') && value.endsWith('`') && value.length >= 2) {
    value = value.slice(1, -1).trim();
  }
  if (!value || value.startsWith('<')) return null;
  return value;
}

/** 从文档元信息表格中读取字段值（如 `| 状态 | 已通过 |` 或引用块内 `> | 状态 | 已通过 |`）。 */
function readTableMetaField(text, field) {
  const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = text.match(new RegExp(`^(?:>\\s*)?\\|\\s*${escaped}\\s*\\|\\s*(.*?)\\s*\\|\\s*$`, 'm'));
  return match ? cleanValue(match[1]) : null;
}

/** 从 08 审核记录元信息列表读取字段（如 `- 审核类型：\`技术方案审核\`` 或引用块内 `> - 审核类型：...`）。 */
function readListMetaField(text, field) {
  const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = text.match(new RegExp(`^(?:>\\s*)?-\\s*${escaped}[：:]\\s*(.*?)\\s*$`, 'm'));
  return match ? cleanValue(match[1]) : null;
}

function increment(map, key, amount = 1) {
  const safeKey = key || '未记录';
  map[safeKey] = (map[safeKey] || 0) + amount;
}

function readChainDocs(requirementDir) {
  const result = {};
  for (const [key, dirName] of Object.entries(CHAIN_DIRS)) {
    if (key === '08') continue;
    const files = listMarkdownFiles(join(requirementDir, dirName));
    const statuses = [];
    let testCases = 0;
    let bugs = 0;
    for (const file of files) {
      const text = readText(file);
      const status = readTableMetaField(text, '状态');
      statuses.push(status || '未记录');
      if (key === '06') {
        testCases += (text.match(/^#{3,4}\s+TC-/gm) || []).length;
        bugs += (text.match(/^#{3,4}\s+BUG-/gm) || []).length;
      }
    }
    result[key] = {
      dir: dirName,
      files: files.length,
      statuses,
      ...(key === '06' ? { testCases, bugs } : {}),
    };
  }
  return result;
}

function readReviews(requirementDir) {
  const reviewDir = join(requirementDir, CHAIN_DIRS['08']);
  const files = listMarkdownFiles(reviewDir).filter((file) => /-第\d+轮\.md$/.test(file));
  const byType = {};
  const conclusions = {};
  let total = 0;
  for (const file of files) {
    total += 1;
    const text = readText(file);
    const fileName = basename(file);
    const roundMatch = fileName.match(/第(\d+)轮\.md$/);
    const round = roundMatch ? Number(roundMatch[1]) : null;
    let type = readListMetaField(text, '审核类型');
    if (!type) {
      const prefix = fileName.replace(/-第\d+轮\.md$/, '');
      type = REVIEW_TYPES.find((item) => prefix.includes(item)) || '未记录';
    }
    const conclusion = readListMetaField(text, '审核结论') || '未记录';
    increment(conclusions, conclusion);
    if (!byType[type]) byType[type] = { rounds: 0, latestRound: 0, latestConclusion: '未记录' };
    byType[type].rounds += 1;
    if (round !== null && round >= byType[type].latestRound) {
      byType[type].latestRound = round;
      byType[type].latestConclusion = conclusion;
    }
  }
  return { total, byType, conclusions };
}

/** 解析交接卡 §4 运行摘要表格（只读；占位符视为未记录）。 */
function readHandoff(requirementDir) {
  const handoffPath = join(requirementDir, '00-pipeline', '交接卡.md');
  if (!existsSync(handoffPath)) return null;
  const lines = readText(handoffPath).split('\n');
  const startIdx = lines.findIndex((line) => /^##\s*4\.\s*流水线运行摘要/.test(line));
  let scope = lines;
  if (startIdx >= 0) {
    let endIdx = lines.length;
    for (let index = startIdx + 1; index < lines.length; index += 1) {
      if (/^##\s/.test(lines[index]) || /^---\s*$/.test(lines[index])) {
        endIdx = index;
        break;
      }
    }
    scope = lines.slice(startIdx, endIdx);
  }
  const fields = {};
  for (const line of scope) {
    const match = line.match(/^\|\s*(.+?)\s*\|\s*(.*?)\s*\|\s*$/);
    if (!match) continue;
    const key = match[1].trim();
    if (key === '项' || /^-+$/.test(key) || !HANDOFF_FIELDS.includes(key)) continue;
    fields[key] = cleanValue(match[2]);
  }
  const hasAnyValue = Object.values(fields).some((value) => value !== null);
  return {
    path: '00-pipeline/交接卡.md',
    fields,
    filled: hasAnyValue,
  };
}

function summarizeRequirement(requirementDir) {
  const id = basename(requirementDir);
  const chains = readChainDocs(requirementDir);
  const reviews = readReviews(requirementDir);
  const handoff = readHandoff(requirementDir);
  const testSummary = chains['06'];
  return {
    id,
    chains,
    testCases: testSummary ? testSummary.testCases : 0,
    bugs: testSummary ? testSummary.bugs : 0,
    reviews,
    handoff,
  };
}

function buildAggregate(requirements) {
  const chainCoverage = {};
  for (const key of Object.keys(CHAIN_DIRS)) chainCoverage[key] = 0;
  const statuses = { '02': {}, '03': {}, '06': {}, '07': {} };
  const reviewByType = {};
  const reviewConclusions = {};
  const tiers = {};
  const resultFeedback = {};
  let totalTestCases = 0;
  let totalBugs = 0;
  let totalReviewRounds = 0;
  let requirementsWithHandoff = 0;

  for (const req of requirements) {
    for (const key of Object.keys(CHAIN_DIRS)) {
      if (key === '08') {
        if (req.reviews.total > 0) chainCoverage[key] += 1;
        continue;
      }
      const chain = req.chains[key];
      if (chain && chain.files > 0) chainCoverage[key] += 1;
      if (statuses[key] && chain) {
        for (const status of chain.statuses) increment(statuses[key], status);
      }
    }
    totalTestCases += req.testCases;
    totalBugs += req.bugs;
    totalReviewRounds += req.reviews.total;
    for (const [type, info] of Object.entries(req.reviews.byType)) {
      if (!reviewByType[type]) reviewByType[type] = { rounds: 0, requirements: 0 };
      reviewByType[type].rounds += info.rounds;
      reviewByType[type].requirements += 1;
    }
    for (const [conclusion, count] of Object.entries(req.reviews.conclusions)) {
      increment(reviewConclusions, conclusion, count);
    }
    if (req.handoff) {
      requirementsWithHandoff += 1;
      const tierRaw = req.handoff.fields['档位与改动路由'];
      let tier = '未记录';
      if (tierRaw) {
        tier = ['轻量链', '完整链', '标准链'].find((name) => tierRaw.includes(name)) || '未记录';
      }
      increment(tiers, tier);
      increment(resultFeedback, req.handoff.fields['结果反馈'] || '未记录');
    }
  }

  return {
    totalRequirements: requirements.length,
    requirementsWithHandoff,
    chainCoverage,
    statuses,
    totalTestCases,
    totalBugs,
    totalReviewRounds,
    reviewByType,
    reviewConclusions,
    tiers,
    resultFeedback,
  };
}

function formatValue(value) {
  return value === null || value === undefined || value === '' ? '未记录' : String(value);
}

function formatMap(map) {
  const entries = Object.entries(map);
  if (entries.length === 0) return '未记录';
  return entries.map(([key, value]) => `${key} ${value}`).join('；');
}

function printHuman(result) {
  console.log('链路运行度量只读汇总（基于已有产物与交接卡 §4，不落状态库）');
  console.log(`扫描目录：${result.docsRoot}`);
  console.log(`需求目录数：${result.aggregate.totalRequirements}（含交接卡运行摘要：${result.aggregate.requirementsWithHandoff}）`);
  console.log('');
  console.log('== 总体 ==');
  console.log(`链路产物覆盖：${Object.entries(result.aggregate.chainCoverage).map(([key, value]) => `${key}=${value}`).join(' ')}`);
  console.log(`02 状态：${formatMap(result.aggregate.statuses['02'])}`);
  console.log(`03 状态：${formatMap(result.aggregate.statuses['03'])}`);
  console.log(`06 状态：${formatMap(result.aggregate.statuses['06'])}`);
  console.log(`07 状态：${formatMap(result.aggregate.statuses['07'])}`);
  console.log(`06 用例 / 缺陷合计：TC ${result.aggregate.totalTestCases} / BUG ${result.aggregate.totalBugs}`);
  const reviewTypeRounds = Object.fromEntries(
    Object.entries(result.aggregate.reviewByType).map(([type, info]) => [type, info.rounds]),
  );
  console.log(`08 审核记录：${result.aggregate.totalReviewRounds} 轮（${formatMap(reviewTypeRounds)}）`);
  console.log(`08 审核结论：${formatMap(result.aggregate.reviewConclusions)}`);
  console.log(`交接卡档位分布：${formatMap(result.aggregate.tiers)}`);
  console.log(`结果反馈：${formatMap(result.aggregate.resultFeedback)}`);
  console.log('');
  console.log('== 按需求 ==');
  for (const req of result.requirements) {
    const statusParts = [];
    for (const key of ['02', '03', '06', '07']) {
      const chain = req.chains[key];
      if (chain && chain.files > 0) statusParts.push(`${key}(${chain.files}份/${chain.statuses.join(',')})`);
    }
    const reviewPart = req.reviews.total > 0 ? `08(${req.reviews.total}轮)` : '08(未发现记录)';
    console.log(`- ${req.id}: ${statusParts.join(' ') || '无链路文档'} ${reviewPart} TC=${req.testCases} BUG=${req.bugs}`);
    if (req.handoff && req.handoff.filled) {
      const fields = req.handoff.fields;
      console.log(
        `  运行摘要: ${HANDOFF_FIELDS.map((field) => `${field}=${formatValue(fields[field])}`).join(' | ')}`,
      );
    } else if (req.handoff) {
      console.log('  运行摘要: 交接卡 §4 未填写');
    } else {
      console.log('  运行摘要: 未发现 00-pipeline/交接卡.md（独立链路在最终回复输出，无落盘文件）');
    }
  }
  console.log('');
  console.log('说明：交接卡 §4 为自填摘要，建议结合 02~08 产物、08 审核记录、git 日志交叉核对；未记录字段不等于没有发生。');
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`[metrics] 参数错误：${error.message}`);
    process.exit(2);
  }
  let docsRoot;
  try {
    docsRoot = resolveDocsRoot(options.target);
  } catch (error) {
    console.error(`[metrics] ${error.message}`);
    process.exit(2);
  }

  const requirementDirs = readdirSync(docsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== '01-onboarding' && !entry.name.startsWith('.'))
    .map((entry) => join(docsRoot, entry.name))
    .filter((dir) => Object.values(CHAIN_DIRS).some((chain) => isDir(join(dir, chain))) || isDir(join(dir, '00-pipeline')))
    .sort();

  const requirements = requirementDirs.map(summarizeRequirement);
  const result = {
    tool: 'metrics.mjs',
    mode: 'readonly',
    docsRoot,
    requirements,
    aggregate: buildAggregate(requirements),
    notes: [
      '只读扫描已有产物与交接卡 §4，不修改文件、不落状态库、不记录完整过程日志',
      '交接卡 §4 字段为自填摘要，建议结合 02~08 产物、08 审核记录、git 日志交叉核对',
      '未记录字段不等于没有发生；指标用于评估优化效果，不作考核',
    ],
  };

  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHuman(result);
  }
}

main();
