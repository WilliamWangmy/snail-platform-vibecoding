#!/usr/bin/env node
/**
 * 流水线强制机械校验脚本（零依赖、只读、不落状态库）
 *
 * 用途：每阶段内部自检前、每轮独立评审核查前与 07 提交前门禁前必须运行并处置
 * ERROR / WARN，快速发现文档结构、命名、依据编号与依据统计、AC 全链唯一键与 02→03/06/07 覆盖、
 * 02 父子共享规则复制、状态 / 版本 / 需求索引 / 12.2 最终确认同步、07 与 06 状态一致、
 * 文档状态与最新审核结论冲突、编号重复、审核记录元信息（含审核覆盖摘要）、
 * 审核轮次连续、交接卡轻量确认单与 05 判定依据等机械问题；
 * 输出仅为线索，不替代源码核实、链路查证、自检、评审或人确认，也不得写入产出物冒充审核记录。
 *
 * 用法：
 *   node .snail-vibecoding/pipelines/tools/validate.mjs <项目根目录> <需求目录编号> [--json]
 *   node validate.mjs <需求目录绝对或相对路径> [--json]
 * 选项：
 *   --json   以 JSON 输出结果
 *   --help   显示帮助
 *
 * 退出码：0 = 无 ERROR；1 = 存在 ERROR；2 = 参数或运行错误。
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';

const DOC_CHAIN_DIRS = [
  '02-requirement-analysis',
  '03-technical-design',
  '06-testing',
  '07-delivery',
];

const EVIDENCE_TYPES = ['SRC', 'DOC', 'OSS', 'HUMAN'];

function printHelp() {
  console.log(`用法：
  node validate.mjs <项目根目录> <需求目录编号> [--json]
  node validate.mjs <需求目录路径> [--json]

说明：
  只读校验目标需求目录下的固定链路产物（02 / 03 / 04 / 06 / 07 / 08 与 00-pipeline）；
  检查文档结构、<br> 表格、依据编号闭合与依据统计、AC 全链唯一键与 02→03/06/07 覆盖、
  02 父子共享规则复制、状态 / 版本 / 需求索引 / 12.2 最终确认同步、07 与 06 状态一致、
  文档状态与最新审核结论冲突、TC / BUG 编号重复、审核记录元信息（含审核覆盖摘要）与轮次连续、
  交接卡轻量确认单与 05 判定依据等机械问题。
  每阶段内部自检前、每轮独立评审核查前、07 提交前门禁前必须运行并处置 ERROR / WARN。
  输出仅为辅助线索，不替代源码核实、自检、评审或人确认。`);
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
  return { positional, json };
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
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files.sort();
}

function resolveRequirementDir(positional) {
  if (positional.length === 0) {
    throw new Error('缺少路径参数；使用 --help 查看用法');
  }

  if (positional.length >= 2) {
    const projectRoot = resolve(positional[0]);
    const reqId = positional[1];
    if (!isDir(projectRoot)) {
      throw new Error(`项目根目录不存在：${projectRoot}`);
    }
    const reqDir = join(projectRoot, 'docs', 'snail-vibecoding', reqId);
    return { requirementId: reqId, requirementDir: reqDir, projectRoot };
  }

  const target = resolve(positional[0]);
  if (!isDir(target)) {
    throw new Error(`需求目录不存在：${target}`);
  }
  if (basename(target) === 'snail-vibecoding') {
    throw new Error('请提供需求目录（如 docs/snail-vibecoding/<需求编号>）或同时提供项目根目录与需求目录编号');
  }
  return { requirementId: basename(target), requirementDir: target, projectRoot: null };
}

function firstLines(text, count = 100) {
  return text.split('\n').slice(0, count).join('\n');
}

function getStatusHead(text) {
  const head = firstLines(text, 120);
  const match = head.match(/\|\s*状态\s*\|\s*[`"]?([^`"|\n]+)/);
  if (match) return match[1].trim();
  const simple = head.match(/^[>\s-]*状态[：:]\s*[`"]?([^`"\n]+)/m);
  return simple ? simple[1].trim() : '';
}

/**
 * 提取指定编号章节正文（如 8.4 / 2.3），直到下一个同级或更高级标题。
 * 用于校验 02 AC 在 03 §8.4 与 07 §2.3 中的覆盖映射。
 */
function extractSection(text, number) {
  const lines = text.split('\n');
  const startIndex = lines.findIndex((line) => {
    const match = line.match(/^(#{2,4})\s*(\d+(?:\.\d+)*)\.?(?:\s|$)/);
    return Boolean(match) && match[2] === number;
  });
  if (startIndex < 0) return '';
  const level = lines[startIndex].match(/^(#+)/)[1].length;
  let endIndex = lines.length;
  for (let index = startIndex + 1; index < lines.length; index += 1) {
    const heading = lines[index].match(/^(#{1,6})\s+/);
    if (heading && heading[1].length <= level) {
      endIndex = index;
      break;
    }
  }
  return lines.slice(startIndex, endIndex).join('\n');
}

/**
 * 从审核记录元信息读取审核结论（通过 / 通过（带条件） / 不通过 / 驳回 / 待确认）。
 */
function getReviewConclusion(text) {
  const head = firstLines(text, 100);
  const line = head.match(/^>\s*-\s*审核结论[：:]\s*(.+)$/m);
  if (!line) return '';
  const raw = line[1].replace(/`/g, '').trim();
  const match = raw.match(/^(通过（带条件）|通过|不通过|驳回|待确认)/);
  return match ? match[1] : '';
}

function getMetaValue(text, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = firstLines(text, 160).match(new RegExp(`^[>\\s]*\\|\\s*${escaped}\\s*\\|\\s*([^|\\n]+)`, 'm'));
  return match ? match[1].replace(/`/g, '').trim() : '';
}

function parseDocRequirementId(fileName, requirementId) {
  const escaped = requirementId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = fileName.match(new RegExp(`^${escaped}(-\\d+)?-`));
  if (!match) return requirementId;
  return match[1] ? `${requirementId}${match[1]}` : requirementId;
}

function getLatestChangeVersion(text) {
  const lines = firstLines(text, 200).split('\n');
  let inSection = false;
  let latest = '';
  for (const line of lines) {
    if (!inSection) {
      if (/^\s*(?:>\s*)?\*\*变更记录\*\*/.test(line)) inSection = true;
      continue;
    }
    const match = line.match(/^[>\s]*\|\s*(v\d+)\s*\|/);
    if (match) {
      latest = match[1];
      continue;
    }
    if (latest && !/^[>\s]*\|/.test(line) && line.replace(/^[>\s]*/, '').trim()) break;
  }
  return latest;
}

function getDocVersion(text) {
  const schemeVersion = getMetaValue(text, '方案版本');
  if (/^v\d+$/.test(schemeVersion)) return schemeVersion;
  return getLatestChangeVersion(text);
}

function getFinalConfirmState(text) {
  const values = [];
  const meta = getMetaValue(text, '人最终确认');
  if (meta) values.push(meta);
  const section = extractSection(text, '12.2');
  if (section) {
    for (const line of section.split('\n')) {
      const match = line.match(/^[>\s]*\|\s*(?:完成确认|最终确认结论|最终确认)\s*\|\s*([^|\n]+)/);
      if (match) values.push(match[1].replace(/`/g, '').trim());
    }
  }
  return values;
}

function extractRuleDefinitions(text) {
  const map = new Map();
  for (const line of text.split('\n')) {
    const match = line.match(/^[>\s]*\|\s*(R-\d+)\s*\|\s*([^|]*)/);
    if (match) map.set(match[1], line.trim());
  }
  return map;
}

function extractSectionRows(section) {
  return section
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[>\s]*\|/.test(line))
    .filter((line) => !/^[>\s]*\|\s*:?-{3,}/.test(line))
    .filter((line) => !/^[>\s]*\|\s*(规则 ID|数据对象|字段|角色|专属项|项|检查项)\s*\|/.test(line))
    .filter((line) => line.replace(/^[>\s]*/, '').replace(/\|/g, '').trim().length > 8);
}

function analyzeRequirement(requirementId, requirementDir) {
  const findings = [];
  const add = (level, code, filePath, message) => {
    findings.push({
      level,
      code,
      file: filePath ? relative(requirementDir, filePath).split('\\').join('/') : '',
      message,
    });
  };

  if (!isDir(requirementDir)) {
    add('ERROR', 'REQ_DIR_MISSING', '', `需求目录不存在：${requirementDir}`);
    return findings;
  }

  const readmePath = join(requirementDir, 'README.md');
  let readmeText = '';
  if (!existsSync(readmePath)) {
    add('WARN', 'README_MISSING', readmePath, '未找到需求目录 README.md（06 首次产出时需创建 / 更新）');
  } else {
    readmeText = readText(readmePath);
    if (!readmeText.includes(requirementId)) {
      add('WARN', 'README_ID_MISSING', readmePath, `需求索引 README.md 未出现需求目录编号：${requirementId}`);
    }
  }

  const handoffPath = join(requirementDir, '00-pipeline', '交接卡.md');
  if (existsSync(handoffPath)) {
    const handoff = readText(handoffPath);
    if (!handoff.includes('流水线配置') && !handoff.includes('流水线档位')) {
      add('WARN', 'HANDOFF_CONFIG_MISSING', handoffPath, '交接卡未记录流水线配置 / 档位');
    }
    if (!handoff.includes('原始需求锚点') && !handoff.includes('需求描述')) {
      add('WARN', 'HANDOFF_ANCHOR_MISSING', handoffPath, '交接卡未记录原始需求锚点');
    }
    const configMatch = handoff.match(/^\|\s*流水线配置\s*\|\s*([^\n|]+)/m);
    const tierText = configMatch ? configMatch[1].replace(/[`"]/g, '').trim() : '';
    const isLightChain = tierText.startsWith('轻量链');
    if (isLightChain) {
      const lightSection = extractSection(handoff, '0.1');
      const hasLightSheet =
        lightSection &&
        !/不适用（非轻量链）/.test(lightSection) &&
        /轻量需求确认单|需求目标/.test(lightSection);
      if (!hasLightSheet) {
        add('WARN', 'HANDOFF_LIGHT_SHEET_MISSING', handoffPath, '轻量链交接卡未填写 §0.1 轻量需求确认单（非轻量链不应触发）');
      }
    }
    if (handoff.includes('05 代码开发')) {
      const hasTraceability = handoff.includes('traceability');
      const hasJudgment = handoff.includes('判定依据') || handoff.includes('AI 按证据判定完成依据清单');
      if (!hasTraceability || !hasJudgment) {
        add(
          'WARN',
          'HANDOFF_05_EVIDENCE_MISSING',
          handoffPath,
          `交接卡 05 段缺少${!hasTraceability ? ' traceability' : ''}${!hasJudgment ? ' AI 按证据判定完成依据清单 / 判定依据' : ''}`,
        );
      }
    }
  }

  // 05 代码开发不产出文档
  const devDir = join(requirementDir, '05-development');
  if (isDir(devDir)) {
    const devDocs = listMarkdownFiles(devDir);
    if (devDocs.length > 0) {
      add('ERROR', 'DEV_DOC_FORBIDDEN', devDocs[0], '05 代码开发不产出文档，但存在 05-development/ 下的 Markdown 文件');
    }
  }

  // 02 的 AC 全链唯一键（FR-xx/AC-yy）与 03 / 06 / 07 覆盖线索
  const requirementAcs = new Map();
  const testDocs = [];
  const techDocs = [];
  const deliveryDocs = [];
  const docsByChain = new Map();
  const allDocs = [];

  for (const chainDir of DOC_CHAIN_DIRS) {
    const dirPath = join(requirementDir, chainDir);
    for (const filePath of listMarkdownFiles(dirPath)) {
      const text = readText(filePath);
      const fileName = basename(filePath);
      const reqDocId = parseDocRequirementId(fileName, requirementId);

      if (!fileName.startsWith(`${requirementId}-`)) {
        add('WARN', 'DOC_NAME_PREFIX', filePath, `文档文件名未以需求目录编号开头：${requirementId}-`);
      }

      if (!/^#{2,3}\s*12\.1\b/m.test(text)) {
        add('ERROR', 'DOC_SECTION_12_1', filePath, '缺少 12.1 关键决策确认记录章节');
      }
      if (!/^#{2,3}\s*12\.2\b/m.test(text)) {
        add('ERROR', 'DOC_SECTION_12_2', filePath, '缺少 12.2 会话总结与最终确认章节');
      }

      const status = getStatusHead(text);
      if (!status) {
        add('WARN', 'DOC_STATUS_MISSING', filePath, '文档头未识别到状态字段');
      }
      if (!docsByChain.has(chainDir)) docsByChain.set(chainDir, []);
      docsByChain.get(chainDir).push({ filePath, text, status, fileName, reqDocId });
      allDocs.push({ chainDir, filePath, text, status, fileName, reqDocId });

      // 表格禁止 <br> 堆叠
      const lines = text.split('\n');
      lines.forEach((line, index) => {
        if (/^\s*\|/.test(line) && /<br\s*\/?>/i.test(line)) {
          add('ERROR', 'TABLE_BR_FORBIDDEN', filePath, `第 ${index + 1} 行表格单元格使用 <br>；禁止用 <br> 堆叠条目`);
        }
      });

      // 围栏代码块缺少语言标注（仅检查开启围栏，忽略闭合围栏）
      let inFence = false;
      lines.forEach((line, index) => {
        const fence = line.match(/^\s*```(.*)$/);
        if (!fence) return;
        if (!inFence) {
          inFence = true;
          if (!fence[1].trim()) {
            add('WARN', 'FENCE_LANGUAGE_MISSING', filePath, `第 ${index + 1} 行围栏代码块缺少语言标注`);
          }
        } else {
          inFence = false;
        }
      });

      // 已通过文档残留 [待确认]
      if (text.includes('[待确认]')) {
        if (/已通过|已交付/.test(status)) {
          add('ERROR', 'PENDING_MARKER_ON_PASSED', filePath, `状态为「${status}」但文档仍残留 [待确认]`);
        } else {
          add('WARN', 'PENDING_MARKER', filePath, '文档存在 [待确认]，定稿前须闭环');
        }
      }

      // 03 依据编号闭合
      if (chainDir === '03-technical-design') {
        const start9 = text.search(/^## 9\./m);
        let section9 = '';
        if (start9 >= 0) {
          const afterStart = text.slice(start9 + 1);
          const nextMatch = afterStart.match(/^## /m);
          const end = nextMatch ? start9 + 1 + nextMatch.index : text.length;
          section9 = text.slice(start9, end);
        }
        const defined = new Set();
        const duplicate = new Set();
        for (const line of section9.split('\n')) {
          const match = line.match(/^\|\s*((?:SRC|DOC|OSS|HUMAN)-\d+)\s*\|/);
          if (!match) continue;
          if (defined.has(match[1])) duplicate.add(match[1]);
          defined.add(match[1]);
        }
        for (const id of duplicate) {
          add('ERROR', 'EVIDENCE_DUPLICATE', filePath, `依据编号重复定义：${id}`);
        }
        if (!section9) {
          add('WARN', 'EVIDENCE_SECTION_MISSING', filePath, '未找到第 9 节依据清单');
        }
        const typeCounts = { SRC: 0, DOC: 0, OSS: 0, HUMAN: 0 };
        for (const id of defined) {
          const type = id.split('-')[0];
          if (type in typeCounts) typeCounts[type] += 1;
        }
        const statsLine = text.match(/\*\*依据统计\*\*[：:][^\n]*/);
        if (!statsLine) {
          add('WARN', 'EVIDENCE_COUNT_MISSING', filePath, '缺少「依据统计」行（须写明共 N 条及 SRC / DOC / OSS / HUMAN 分布并与 9.1 实际定义一致）');
        } else {
          const statsText = statsLine[0];
          const totalMatch = statsText.match(/共\s*`?(\d+)`?\s*条/);
          if (!totalMatch) {
            add('WARN', 'EVIDENCE_COUNT_UNPARSABLE', filePath, '「依据统计」未写清共 N 条');
          } else if (Number(totalMatch[1]) !== defined.size) {
            add(
              'WARN',
              'EVIDENCE_COUNT_MISMATCH',
              filePath,
              `依据统计总数 ${totalMatch[1]} 与第 9.1 节实际定义 ${defined.size} 条不一致`,
            );
          }
          for (const type of EVIDENCE_TYPES) {
            const match = statsText.match(new RegExp(type + '\\s*`?(\\d+)`?'));
            if (match && Number(match[1]) !== typeCounts[type]) {
              add(
                'WARN',
                'EVIDENCE_COUNT_MISMATCH',
                filePath,
                `依据统计 ${type} 数量 ${match[1]} 与第 9.1 节实际定义 ${typeCounts[type]} 条不一致`,
              );
            }
          }
        }
        const bodyWithoutSection9 = section9 ? text.replace(section9, '') : text;
        const refPattern = new RegExp(`\\b(?:${EVIDENCE_TYPES.join('|')})-\\d+\\b`, 'g');
        const referenced = new Set(bodyWithoutSection9.match(refPattern) || []);
        for (const id of referenced) {
          if (!defined.has(id)) {
            add('ERROR', 'EVIDENCE_DANGLING', filePath, `正文引用的依据编号在第 9 节无定义（悬空）：${id}`);
          }
        }
      }

      // 06 TC / BUG 编号重复检查
      if (chainDir === '06-testing') {
        testDocs.push({ filePath, text, status });
        for (const [prefix, code] of [['TC', 'TC_DUPLICATE'], ['BUG', 'BUG_DUPLICATE']]) {
          const ids = [...text.matchAll(new RegExp(`^####\\s+(${prefix}-[A-Za-z0-9-]+)`, 'gm'))].map((m) => m[1]);
          const seen = new Set();
          for (const id of ids) {
            if (seen.has(id)) add('ERROR', code, filePath, `${prefix} 编号重复：${id}`);
            seen.add(id);
          }
        }
      }

      if (chainDir === '03-technical-design') {
        techDocs.push({ filePath, text, status });
      }

      if (chainDir === '07-delivery') {
        deliveryDocs.push({ filePath, text, status });
      }

      // 02 验收标准表的 AC 全链唯一键格式与重复提示（仅检查表格首列）
      if (chainDir === '02-requirement-analysis') {
        for (const line of text.split('\n')) {
          const firstCell = line.match(/^\|\s*`?([^|`]+?)`?\s*\|/);
          if (!firstCell) continue;
          const value = firstCell[1].trim();
          if (/^AC-\d+$/.test(value)) {
            add('WARN', 'AC_ID_FORMAT', filePath, `验收标准编号「${value}」缺 FR 前缀；全链唯一键应为 FR-xx/AC-yy`);
            continue;
          }
          if (!/^FR-\d+\/AC-\d+$/.test(value)) continue;
          if (requirementAcs.has(value)) {
            add('WARN', 'AC_DUPLICATE', filePath, `AC 全链唯一键在表格首列重复出现：${value}（如为多处引用请核对，验收标准表只应定义一次）`);
          } else {
            requirementAcs.set(value, { filePath, reqDocId });
          }
        }
      }
    }
  }

  // 02 AC 在 03 §8.4 / 06 / 07 §2.3 中的覆盖映射（未出现仅提示核对覆盖说明与经人确认的例外）
  for (const [acId, acInfo] of requirementAcs) {
    const acWhere = relative(requirementDir, acInfo.filePath).split('\\').join('/');
    const pickDocs = (docs) => {
      const matched = docs.filter((doc) => doc.reqDocId === acInfo.reqDocId);
      return matched.length > 0 ? matched : docs;
    };
    if (testDocs.length > 0) {
      const candidates = pickDocs(testDocs);
      const covered = candidates.some((doc) => doc.text.includes(acId));
      if (!covered) {
        add(
          'WARN',
          'AC_TC_REF_MISSING',
          candidates[0].filePath,
          `02 的 AC「${acId}」（${acWhere}）未在对应 06 测试文档中出现；请核对 06 第 5 节覆盖说明，或写明经人确认的不覆盖依据`,
        );
      }
    }
    if (techDocs.length > 0) {
      const candidates = pickDocs(techDocs);
      const covered = candidates.some((doc) => extractSection(doc.text, '8.4').includes(acId));
      if (!covered) {
        add('WARN', 'AC_03_REF_MISSING', candidates[0].filePath, `02 的 AC「${acId}」（${acWhere}）未在对应 03 技术方案（§8.4 验证映射）中出现；请核对覆盖说明或经人确认的例外`);
      }
    }
    if (deliveryDocs.length > 0) {
      const candidates = pickDocs(deliveryDocs);
      const covered = candidates.some((doc) => extractSection(doc.text, '2.3').includes(acId));
      if (!covered) {
        add('WARN', 'AC_07_REF_MISSING', candidates[0].filePath, `02 的 AC「${acId}」（${acWhere}）未在对应 07 交付方案（§2.3 需求验收对照表）中出现；请核对覆盖说明或经人确认的例外`);
      }
    }
  }

  // 02 父子共享规则 / 共享章节复制检查（子文档应引用父文档，不复制副本）
  const req02Docs = allDocs.filter((doc) => doc.chainDir === '02-requirement-analysis');
  const parent02Docs = req02Docs.filter((doc) => doc.reqDocId === requirementId);
  const child02Docs = req02Docs.filter(
    (doc) => doc.reqDocId !== requirementId && doc.reqDocId.startsWith(`${requirementId}-`),
  );
  if (parent02Docs.length > 0 && child02Docs.length > 0) {
    const parentRules = new Map();
    for (const doc of parent02Docs) {
      for (const [id, line] of extractRuleDefinitions(doc.text)) parentRules.set(id, line);
    }
    for (const child of child02Docs) {
      const childRules = extractRuleDefinitions(child.text);
      const dupIds = [...childRules.keys()].filter((id) => parentRules.has(id));
      if (dupIds.length > 0) {
        add(
          'WARN',
          'RULE_SHARED_DUPLICATE',
          child.filePath,
          `子需求重复定义了父需求共享规则编号：${dupIds.join('、')}；共享规则应引用父文档不复制`,
        );
      }
      for (const sectionNo of ['6.2', '6.3']) {
        for (const parent of parent02Docs) {
          const parentRows = new Set(extractSectionRows(extractSection(parent.text, sectionNo)));
          if (parentRows.size === 0) continue;
          const childRows = new Set(extractSectionRows(extractSection(child.text, sectionNo)));
          if (childRows.size === 0) continue;
          const sharedRows = [...childRows].filter((row) => parentRows.has(row));
          if (sharedRows.length >= 2 && sharedRows.length / Math.min(parentRows.size, childRows.size) >= 0.5) {
            add(
              'WARN',
              'SHARED_SECTION_COPY',
              child.filePath,
              `子需求 ${sectionNo} 节与父需求 ${sectionNo} 节存在 ${sharedRows.length} 行相同规则内容；共享规则应引用父文档不复制`,
            );
            break;
          }
        }
      }
    }
  }

  // 文档状态 / 版本 / 需求索引同步检查
  for (const doc of allDocs) {
    if (/已通过|已交付/.test(doc.status)) {
      const finals = getFinalConfirmState(doc.text);
      const conflict = finals.find((value) => /^(待确认|未完成|驳回|未闭环)/.test(value));
      if (conflict) {
        add(
          'WARN',
          'STATUS_FINAL_CONFIRM_CONFLICT',
          doc.filePath,
          `文档状态为「${doc.status}」，但最终确认字段为「${conflict}」；请同步 12.2 与文档头状态`,
        );
      }
    }
    if (doc.chainDir === '03-technical-design') {
      const schemeVersion = getMetaValue(doc.text, '方案版本');
      const changeVersion = getLatestChangeVersion(doc.text);
      if (/^v\d+$/.test(schemeVersion) && changeVersion && schemeVersion !== changeVersion) {
        add(
          'WARN',
          'VERSION_CHANGE_LOG_MISMATCH',
          doc.filePath,
          `文档头方案版本「${schemeVersion}」与变更记录最新版本「${changeVersion}」不一致`,
        );
      }
    }
    if (readmeText && doc.chainDir !== '07-delivery') {
      const readmeLines = readmeText.split('\n').filter((line) => line.includes(doc.fileName));
      if (readmeLines.length > 0) {
        if (doc.status && !readmeLines.some((line) => line.includes(doc.status))) {
          add(
            'WARN',
            'README_STATUS_MISMATCH',
            doc.filePath,
            `文档状态「${doc.status}」未在需求索引 README 对应行体现；请同步索引或文档状态`,
          );
        }
        const version = getDocVersion(doc.text);
        if (version && !readmeLines.some((line) => line.includes(version))) {
          add(
            'WARN',
            'README_VERSION_MISMATCH',
            doc.filePath,
            `文档版本「${version}」未在需求索引 README 对应行体现；请同步索引或文档版本`,
          );
        }
      }
    }
  }

  // 07 存在时校验 06 状态（不得缺失、草稿 / 待审核 / 待人工执行 / 待修复）
  if (deliveryDocs.length > 0) {
    if (testDocs.length === 0) {
      add('ERROR', 'DELIVERY_06_MISSING', deliveryDocs[0].filePath, '07 交付方案存在但缺少 06 测试文档，无法确认测试通过');
    } else {
      for (const doc of testDocs) {
        if (!/已通过/.test(doc.status)) {
          add('ERROR', 'DELIVERY_06_STATUS_INVALID', doc.filePath, `07 交付方案存在但 06 测试状态为「${doc.status || '未识别'}」，须为 已通过 / 已通过（带条件）`);
        }
      }
    }
  }

  // 04 原型目录（仅检查 README 结构）
  const protoDir = join(requirementDir, '04-prototype-design');
  for (const filePath of listMarkdownFiles(protoDir)) {
    const text = readText(filePath);
    if (!/^#{2,3}\s*12\.1\b/m.test(text)) {
      add('WARN', 'PROTO_SECTION_12_1', filePath, '原型 README 缺少 12.1 关键决策确认记录章节');
    }
    if (!/^#{2,3}\s*12\.2\b/m.test(text)) {
      add('WARN', 'PROTO_SECTION_12_2', filePath, '原型 README 缺少 12.2 最终确认章节');
    }
  }

  // 08 审核记录检查
  const reviewDir = join(requirementDir, '08-review');
  const reviewRounds = new Map();
  const latestReviewByType = new Map();
  const reviewEntries = [];
  for (const filePath of listMarkdownFiles(reviewDir)) {
    const text = readText(filePath);
    const head = firstLines(text, 100);
    const isPipelineReview = /独立\s*AI\s*评审（流水线模式）/.test(head);
    if (!/-第\d+轮\.md$/.test(basename(filePath))) {
      add('WARN', 'REVIEW_NAME_ROUND', filePath, '审核记录文件名应含「-第N轮.md」');
    } else {
      const roundMatch = basename(filePath).match(/^(.*)-第(\d+)轮\.md$/);
      if (roundMatch) {
        if (!reviewRounds.has(roundMatch[1])) reviewRounds.set(roundMatch[1], []);
        const entry = { round: Number(roundMatch[2]), filePath, conclusion: getReviewConclusion(text), typePrefix: roundMatch[1] };
        reviewRounds.get(roundMatch[1]).push(entry);
        reviewEntries.push(entry);
      }
    }
    const metaFields = [
      ['审核方式', /审核方式/],
      ['审核会话独立性', /审核会话独立性|审核独立性/],
      ['状态', /状态/],
      ['审核结论', /审核结论/],
    ];
    if (isPipelineReview) metaFields.push(['审核覆盖摘要', /审核覆盖摘要/]);
    for (const [label, regex] of metaFields) {
      if (!regex.test(head)) {
        add('ERROR', 'REVIEW_META_MISSING', filePath, `审核记录元信息缺少「${label}」`);
      }
    }
    const lines = text.split('\n');
    lines.forEach((line, index) => {
      if (/^\s*\|/.test(line) && /^\s*\|?\s*:?-{3,}/.test(lines[index + 1] || '')) {
        add('WARN', 'REVIEW_TABLE_USED', filePath, `第 ${index + 1} 行使用表格；审核记录应使用章节模式、不使用多表格`);
      }
      if (/^\s*\|/.test(line) && /<br\s*\/?>/i.test(line)) {
        add('ERROR', 'TABLE_BR_FORBIDDEN', filePath, `第 ${index + 1} 行表格单元格使用 <br>`);
      }
    });
  }

  // 同类型审核记录轮次应从第 1 轮起连续（提示核对是否缺失审核记录）
  for (const [typePrefix, entries] of reviewRounds) {
    const rounds = entries.map((entry) => entry.round);
    const maxRound = Math.max(...rounds);
    const missing = [];
    for (let round = 1; round <= maxRound; round += 1) {
      if (!rounds.includes(round)) missing.push(round);
    }
    if (missing.length > 0) {
      add(
        'WARN',
        'REVIEW_ROUND_GAP',
        entries[0].filePath,
        `${typePrefix} 审核记录轮次不连续，缺第 ${missing.join('、')} 轮或第 1 轮未从 1 开始`,
      );
    }
  }

  // 文档状态与最新审核结论冲突（最新审核不通过 / 驳回但文档状态为已通过）
  const reviewTypeTargets = [
    { keyword: '需求分析审核', chain: '02-requirement-analysis' },
    { keyword: '技术方案审核', chain: '03-technical-design' },
    { keyword: '测试审核', chain: '06-testing' },
    { keyword: '交付审核', chain: '07-delivery' },
  ];
  for (const review of reviewEntries) {
    const target = reviewTypeTargets.find((item) => review.typePrefix.includes(item.keyword));
    if (!target) continue;
    const current = latestReviewByType.get(target.chain);
    if (!current || review.round > current.round) latestReviewByType.set(target.chain, review);
  }
  for (const [chain, review] of latestReviewByType) {
    if (!['不通过', '驳回'].includes(review.conclusion)) continue;
    for (const doc of docsByChain.get(chain) || []) {
      if (/已通过/.test(doc.status)) {
        add(
          'ERROR',
          'STATUS_REVIEW_CONFLICT',
          doc.filePath,
          `文档状态为「${doc.status}」，但最新审核记录（${relative(requirementDir, review.filePath).split('\\').join('/')}）结论为「${review.conclusion}」`,
        );
      }
    }
  }

  return findings;
}

function summarize(findings) {
  return findings.reduce(
    (acc, item) => {
      if (item.level === 'ERROR') acc.error += 1;
      else if (item.level === 'WARN') acc.warn += 1;
      else acc.info += 1;
      return acc;
    },
    { error: 0, warn: 0, info: 0 },
  );
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`[validate] ${error.message}`);
    process.exitCode = 2;
    return;
  }

  let target;
  try {
    target = resolveRequirementDir(args.positional);
  } catch (error) {
    console.error(`[validate] ${error.message}`);
    process.exitCode = 2;
    return;
  }

  const findings = analyzeRequirement(target.requirementId, target.requirementDir);
  const summary = summarize(findings);
  const ok = summary.error === 0;

  if (args.json) {
    console.log(
      JSON.stringify(
        {
          ok,
          requirementId: target.requirementId,
          requirementDir: target.requirementDir,
          summary,
          findings,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(
      `[validate] 需求目录：${target.requirementDir}（${target.requirementId}）`,
    );
    for (const item of findings) {
      const where = item.file ? `${item.file}: ` : '';
      console.log(`[${item.level}] ${item.code} ${where}${item.message}`);
    }
    console.log(
      `[validate] 完成：ERROR ${summary.error} / WARN ${summary.warn} / INFO ${summary.info}${ok ? '（通过）' : '（存在问题）'}`,
    );
  }

  if (!ok) process.exitCode = 1;
}

main();
