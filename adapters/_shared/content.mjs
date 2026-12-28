/**
 * 各工具适配器共享的内容加载与渲染工具。
 *
 * 所有适配器都从 core/（唯一事实源）读取规则、链路、清单、模板，以及 core/skills/ 下的
 * 技能定义与命令模板；本模块只负责读取校验并渲染为目标工具格式，避免多工具副本漂移。
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const sharedRoot = dirname(fileURLToPath(import.meta.url));
const adaptersRoot = resolve(sharedRoot, '..');
const repoRoot = resolve(adaptersRoot, '..');
const sharedTemplatesRoot = join(sharedRoot, 'templates');
const defaultCoreDir = join(repoRoot, 'core');

export const PLUGIN_NAME = 'snail-vibecoding';
export const PLUGIN_DISPLAY_NAME = 'SnailFlow · 蜗牛智研';
export const PLUGIN_TITLE_EN = 'SnailFlow';
export const PLUGIN_TITLE_ZH = '蜗牛智研';
export const PLUGIN_DESCRIPTION =
  '蜗牛智研（SnailFlow）是面向 AI 编程的工具无关人机协同研发平台，适配 ZCode、Deepseek Harness、Qoder CN、Codex 桌面端：内置 10 个可安装技能，覆盖项目熟悉、需求分析、技术方案设计、需求原型设计、代码开发、测试、交付与独立审核 8 条链路，并提供完整研发串行流水线（标准链：需求分析 → 技术方案 → 代码开发 → 测试 → 交付；轻量链：代码开发 → 测试 → 交付；支持 change 增量变更、小改动优先路由与 05 Demo 项目 / 链接的布局及 UI 样式输入）。以五条红线与 R/D/H 决策边界约束 AI，自检不留痕；质量左移（现状核实、字段级契约、编码就绪矩阵、高频缺陷反模式、自检同源、验收标准可测试化、自动化测试与需求追溯），并以 validate.mjs 机械校验兜底。每阶段默认链路内评审 + 下游 S0 消费者验收，仅高风险 / 复杂 / Demo / 项目或人指定时条件启用 08 独立评审（唯一正式审核留痕，每轮全新独立 Agent，按阻断 / 条件 / 建议分级并复审收敛）；高风险变更 AI 初判 + 人确认；支持阶段内并行子 Agent、模型分层、最小必读集、关键上下文与证据索引、L1 / L2 / L3 宿主自适应，并在收尾输出运行摘要（首轮通过率 / 返工原因 / 缺陷逃逸 / 可选阶段耗时），人只负责关键决策、阶段验收与交付确认。';
export const PLUGIN_DESCRIPTION_EN =
  'SnailFlow is a tool-agnostic human–AI R&D workflow platform for AI coding tools, with desktop plugins for ZCode, Deepseek Harness, Qoder CN, and Codex. It ships 10 installable skills across eight chains—project onboarding, requirements analysis, technical design, prototype design, development, testing, delivery, and independent review—plus a full serial pipeline (standard: requirements → technical design → development → testing → delivery; lightweight: development → testing → delivery; supporting change-delta mode, small-change routing, and Demo project/link input for layout and UI styling in development). Five guardrails and an R/D/H decision boundary keep AI grounded, with untracked self-checks; quality is shifted left through source verification, field-level contracts, coding-readiness matrices, common-defect anti-patterns, same-source checks, testable acceptance criteria, automated tests, and requirement traceability, backed by validate.mjs mechanical checks. Every stage runs an in-chain review plus downstream S0 consumer acceptance; independent 08 review—the only formal audit trail—is triggered conditionally for high-risk, complex, demo, project-required, or human-specified work (a fresh isolated reviewer per round, with blocking / conditional / suggestion findings and re-review convergence). High-risk changes require AI initial screening and human confirmation. Parallel sub-agents within a stage, model tiering, minimal required reading, key context and evidence indexes, and L1 / L2 / L3 host adaptation are built in, with an end-of-run summary (first-pass rate, rework reasons, defect escapes, optional stage timings), so humans focus on key decisions, stage acceptance, and delivery approval.';

/** 解析 frontmatter 中的标量值（支持双引号 JSON 字符串、单引号字符串与普通文本）。 */
function parseScalar(rawValue, label) {
  const value = rawValue.trim();
  if (value.startsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      throw new Error(`${label} frontmatter 双引号字符串解析失败：${value}`);
    }
  }
  if (value.startsWith("'")) {
    if (!value.endsWith("'") || value.length < 2) {
      throw new Error(`${label} frontmatter 单引号字符串格式不正确：${value}`);
    }
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

/**
 * 解析简单 YAML frontmatter（仅支持本平台使用的标量键值与对象列表）。
 * 返回 { data, body }，body 去掉 frontmatter 后紧跟的一个空行并保证以换行结尾。
 */
function parseFrontmatter(markdown, label = '文档') {
  const normalized = String(markdown).replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`${label} 缺少 YAML frontmatter`);
  }

  const data = {};
  let listKey = null;
  let listItem = null;

  for (const rawLine of match[1].split('\n')) {
    const line = rawLine.trimEnd();
    if (!line.trim()) continue;

    if (/^\s+-\s+/.test(line)) {
      if (!listKey) {
        throw new Error(`${label} frontmatter 列表项缺少所属字段`);
      }
      const content = line.replace(/^\s+-\s+/, '');
      const separator = content.indexOf(':');
      if (separator < 1) {
        throw new Error(`${label} frontmatter 列表项格式不正确：${line.trim()}`);
      }
      const key = content.slice(0, separator).trim();
      listItem = { [key]: parseScalar(content.slice(separator + 1), label) };
      data[listKey].push(listItem);
      continue;
    }

    if (/^\s+/.test(line) && listItem) {
      const separator = line.indexOf(':');
      if (separator < 1) {
        throw new Error(`${label} frontmatter 列表项格式不正确：${line.trim()}`);
      }
      const key = line.slice(0, separator).trim();
      listItem[key] = parseScalar(line.slice(separator + 1), label);
      continue;
    }

    const separator = line.indexOf(':');
    if (separator < 1) {
      throw new Error(`${label} frontmatter 行格式不正确：${line.trim()}`);
    }
    const key = line.slice(0, separator).trim();
    const rawValue = line.slice(separator + 1).trim();
    listKey = null;
    listItem = null;
    if (rawValue === '') {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = parseScalar(rawValue, label);
    }
  }

  let body = match[2];
  if (body.startsWith('\n')) body = body.slice(1);
  if (!body.endsWith('\n')) body += '\n';
  return { data, body };
}

/**
 * 从 core/skills/<链路>/*.md 加载全部技能定义。
 * 每个技能定义包含工具无关的 frontmatter 元信息与技能正文，references 全部指向 core/ 内文件。
 */
function loadSkills(coreDir = defaultCoreDir) {
  const skillsRoot = join(coreDir, 'skills');
  if (!existsSync(skillsRoot)) {
    throw new Error(`缺少技能目录：${skillsRoot}`);
  }

  const files = [];
  for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'commands') continue;
    const chainDir = join(skillsRoot, entry.name);
    for (const file of readdirSync(chainDir, { withFileTypes: true })) {
      if (file.isFile() && file.name.endsWith('.md')) {
        files.push(join(chainDir, file.name));
      }
    }
  }
  if (files.length === 0) {
    throw new Error(`core/skills 下未找到技能定义：${skillsRoot}`);
  }

  const skills = files.map((file) => {
    const source = relative(skillsRoot, file).split(sep).join('/');
    const label = `core/skills/${source}`;
    const { data, body } = parseFrontmatter(readText(file), label);
    for (const field of ['version', 'order', 'name', 'chain', 'summary', 'description']) {
      if (data[field] === undefined || data[field] === '') {
        throw new Error(`${label} 缺少 frontmatter 字段：${field}`);
      }
    }
    const order = Number(data.order);
    if (!Number.isInteger(order) || order <= 0) {
      throw new Error(`${label} order 必须为正整数`);
    }
    if (!Array.isArray(data.references) || data.references.length === 0) {
      throw new Error(`${label} 缺少 references 映射`);
    }
    const references = data.references.map((ref, index) => {
      if (!ref || !ref.from || !ref.to) {
        throw new Error(`${label} references[${index}] 缺少 from / to`);
      }
      if (!existsSync(join(coreDir, ref.from))) {
        throw new Error(`${label} references.from 指向的文件不存在：${ref.from}`);
      }
      return { from: ref.from, to: ref.to };
    });
    return {
      name: data.name,
      chain: data.chain,
      version: data.version,
      order,
      summary: data.summary,
      description: data.description,
      references,
      body,
      source,
    };
  });

  const seenNames = new Set();
  for (const skill of skills) {
    if (seenNames.has(skill.name)) {
      throw new Error(`core/skills 技能名称重复：${skill.name}`);
    }
    seenNames.add(skill.name);
  }
  skills.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  return skills;
}

/**
 * 从 core/skills/commands/*.md 加载全部命令模板。
 * 命令按绑定技能的 order 排序，保证各适配器命令顺序一致。
 */
function loadCommands(coreDir = defaultCoreDir) {
  const skills = loadSkills(coreDir);
  const skillOrder = new Map(skills.map((skill) => [skill.name, skill.order]));
  const commandsRoot = join(coreDir, 'skills', 'commands');
  if (!existsSync(commandsRoot)) {
    throw new Error(`缺少命令模板目录：${commandsRoot}`);
  }
  const files = readdirSync(commandsRoot)
    .filter((name) => name.endsWith('.md'))
    .sort();
  if (files.length === 0) {
    throw new Error(`core/skills/commands 下未找到命令模板：${commandsRoot}`);
  }

  const commands = files.map((file) => {
    const label = `core/skills/commands/${file}`;
    const { data, body } = parseFrontmatter(readText(join(commandsRoot, file)), label);
    for (const field of ['command', 'skill', 'summary', 'description', 'argument-hint']) {
      if (data[field] === undefined || data[field] === '') {
        throw new Error(`${label} 缺少 frontmatter 字段：${field}`);
      }
    }
    if (`${data.command}.md` !== file) {
      throw new Error(`${label} 的 command 字段必须与文件名一致：${data.command}`);
    }
    if (!skillOrder.has(data.skill)) {
      throw new Error(`${label} 绑定了不存在的技能：${data.skill}`);
    }
    return {
      command: data.command,
      file,
      skill: data.skill,
      summary: data.summary,
      description: data.description,
      argumentHint: data['argument-hint'],
      body,
      source: `commands/${file}`,
    };
  });

  commands.sort(
    (a, b) => skillOrder.get(a.skill) - skillOrder.get(b.skill) || a.file.localeCompare(b.file),
  );
  return commands;
}

/**
 * 读取 UTF-8 文本并统一换行为 LF。
 * 生成产物必须与平台无关（Windows / Linux 检出换行不同），否则 Qoder ZIP 等二进制产物会因
 * 工作区 CRLF 与 LF 差异出现内容不一致，导致 CI 校验失败。
 */
export function readText(path) {
  if (!existsSync(path)) {
    throw new Error(`缺少文件：${path}`);
  }
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

/** 渲染 {{KEY}} 占位符，缺值立即报错。 */
function render(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in values)) {
      throw new Error(`模板占位符未提供值：${match}`);
    }
    return values[key];
  });
}

/**
 * 复制必需的核心内容（文件或目录），缺失立即报错。
 * 核心内容均为 UTF-8 文本，复制时统一转为 LF，保证跨平台产物逐字节可复现。
 */
function copyRequired(source, target) {
  if (!existsSync(source)) {
    throw new Error(`缺少核心内容：${source}`);
  }
  if (statSync(source).isDirectory()) {
    mkdirSync(target, { recursive: true });
    for (const entry of readdirSync(source, { withFileTypes: true })) {
      copyRequired(join(source, entry.name), join(target, entry.name));
    }
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, readText(source), 'utf8');
}

/** 读取仓库 package.json 版本号（各工具产物共用）。 */
export function readPluginVersion() {
  return JSON.parse(readText(join(repoRoot, 'package.json'))).version;
}

/** 渲染单个技能的 SKILL.md（所有工具共用 Agent Skills 格式）。 */
function renderSkill(skill) {
  return `---\nname: ${skill.name}\ndescription: ${skill.description}\n---\n\n${skill.body}`;
}

/**
 * 在 pluginDir 下生成全部技能的 SKILL.md 与 references/。
 * skillsDir 相对 pluginDir（ZCode / Qoder CN / Codex 为 skills，Deepseek Harness 为 skills）。
 */
export function writeSkills({
  coreDir = defaultCoreDir,
  pluginDir,
  skillsDir = 'skills',
  log,
  extraFiles = [],
}) {
  const skills = loadSkills(coreDir);
  for (const skill of skills) {
    const skillDir = join(pluginDir, skillsDir, skill.name);
    const refsDir = join(skillDir, 'references');
    mkdirSync(join(refsDir, 'templates'), { recursive: true });

    for (const ref of skill.references) {
      copyRequired(join(coreDir, ref.from), join(refsDir, ref.to));
    }

    writeFileSync(join(skillDir, 'SKILL.md'), renderSkill(skill), 'utf8');
    log?.(`技能：${skill.name}`);
  }

  // 适配器专属补充文件（如各工具的 host-profile.md），不进入 core 唯一事实源；
  // skill: '*' 先写入全部技能（独立链路精简版能力映射），指定技能的条目随后写入并覆盖（如 pipeline 使用完整 host-profile.md）
  const orderedExtraFiles = [
    ...extraFiles.filter((extra) => extra.skill === '*'),
    ...extraFiles.filter((extra) => extra.skill !== '*'),
  ];
  for (const extra of orderedExtraFiles) {
    if (extra.skill === '*') {
      for (const skill of skills) {
        const target = join(pluginDir, skillsDir, skill.name, 'references', extra.to);
        mkdirSync(dirname(target), { recursive: true });
        copyRequired(extra.from, target);
      }
      continue;
    }
    const target = join(pluginDir, skillsDir, extra.skill, 'references', extra.to);
    mkdirSync(dirname(target), { recursive: true });
    copyRequired(extra.from, target);
  }
}

/**
 * Qoder 命令转换：去掉 ZCode 专用的 frontmatter 字段（skills / argument-hint），
 * 只保留 Qoder 官方要求的 description；Qoder 无 $ARGUMENTS 占位符，改为说明附加参数。
 */
function toQoderCommand(markdown, skillName) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error('命令模板缺少 frontmatter');
  }
  const descriptionLine = match[1]
    .split('\n')
    .map((line) => line.trimEnd())
    .find((line) => line.startsWith('description:'));
  if (!descriptionLine) {
    throw new Error('命令模板缺少 description 字段');
  }
  const body = match[2]
    .trim()
    .replace(/\$ARGUMENTS/g, '用户本次调用命令时附加的文本（未提供时先向用户询问）')
    // Qoder 插件内技能以 <plugin>:<skill> 限定名注册，命令正文引用限定名
    .replaceAll(`\`${skillName}\``, `\`${PLUGIN_NAME}:${skillName}\``);
  return `---\n${descriptionLine}\n---\n\n${body}\n`;
}

/** 渲染单个命令文件内容。mode: zcode | qoder */
function renderCommand(command, { mode, version }) {
  const renderedBody = render(command.body, {
    PLUGIN_NAME,
    PLUGIN_DESCRIPTION,
    VERSION: version,
    SKILL_NAME: command.skill,
  });
  const markdown = [
    '---',
    `description: ${command.description}`,
    `argument-hint: ${JSON.stringify(command.argumentHint)}`,
    `skills: ${command.skill}`,
    '---',
    '',
    renderedBody,
  ].join('\n');
  if (mode === 'zcode') {
    return markdown;
  }
  if (mode === 'qoder') {
    return toQoderCommand(markdown, command.skill);
  }
  throw new Error(`不支持的命令模式：${mode}`);
}

/** 写入全部命令文件到 pluginDir/commands/。 */
export function writeCommands({ coreDir = defaultCoreDir, pluginDir, mode, version, log }) {
  const commands = loadCommands(coreDir);
  mkdirSync(join(pluginDir, 'commands'), { recursive: true });
  for (const command of commands) {
    writeFileSync(
      join(pluginDir, 'commands', command.file),
      renderCommand(command, { mode, version }),
      'utf8',
    );
    log?.(`命令：/${command.file.replace(/\.md$/, '')}`);
  }
}

/** 生成插件 README 的组件表（全部技能 + 可选命令）。 */
function buildComponentTable({ includeCommands = false, coreDir = defaultCoreDir } = {}) {
  const rows = ['| 组件 | 名称 | 说明 |', '| --- | --- | --- |'];
  for (const skill of loadSkills(coreDir)) {
    rows.push(`| 技能 | \`${skill.name}\` | ${skill.summary} |`);
  }
  if (includeCommands) {
    for (const command of loadCommands(coreDir)) {
      rows.push(`| 命令 | \`/${command.file.replace(/\.md$/, '')}\` | ${command.summary} |`);
    }
  }
  return rows.join('\n');
}

/**
 * 生成插件 / 技能包 README：公共头部、组件表、硬性约束复用同一模板，
 * 各适配器只提供自己的安装与使用说明片段。
 */
export function buildPluginReadme({
  version,
  adapterPath,
  usageText,
  includeCommands = false,
  coreDir = defaultCoreDir,
}) {
  return render(readText(join(sharedTemplatesRoot, 'plugin-readme.md')), {
    PLUGIN_NAME,
    PLUGIN_DISPLAY_NAME,
    PLUGIN_DESCRIPTION,
    VERSION: version,
    COMPONENT_TABLE: buildComponentTable({ includeCommands, coreDir }),
    USAGE_SECTION: usageText.trim(),
    ADAPTER_PATH: adapterPath,
  });
}
