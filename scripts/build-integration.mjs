#!/usr/bin/env node
/**
 * 生成"项目直连集成"包：dist/integration/.snail-vibecoding/
 *
 * 规则：
 * - 只从 core/ 读取内容（唯一事实源）
 * - 产物目录构建前整体清空；产物为生成物，禁止手工修改
 * - 不写入时间戳等易变信息，保证相同输入产生相同产物（可复现）
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const coreDir = join(rootDir, 'core');
const outRoot = join(rootDir, 'dist', 'integration');
const outDir = join(outRoot, '.snail-vibecoding');

const CONTENT_DIRS = ['rules', 'chains', 'pipelines', 'skills', 'templates'];

const ENTRY_README = `# .snail-vibecoding

> 本目录由 snail-platform-vibecoding 的 \`scripts/build-integration.mjs\` 生成，**请勿手工修改**。
> 修改请回到平台仓库的 \`core/\` 目录进行。

## 这是什么

人机协同研发平台的项目内集成包：包含常驻规则、八条环节定义、流水线编排协议、AI 技能与产出物模板。

## 如何被 AI 加载

在目标项目根目录的 \`AGENTS.md\`（或对应工具的规则入口）中加入：

\`\`\`markdown
## 人机协同研发平台（.snail-vibecoding）

执行任何开发任务前，先阅读 \`.snail-vibecoding/README.md\`，并遵守：
1. \`rules/red-lines.md\` 的五条红线（强制）；
2. \`chains/\` 中当前环节的输入、产出物与门禁要求（各环节独立使用，无需按序执行）；
3. \`pipelines/\` 的完整研发串行流水线协议（人只输入需求、AI 自动编排，人只做审核与决策时遵循）；
4. \`templates/\` 与各环节 \`templates/\` 的产出物模板。
\`\`\`

## 目录

- \`rules/\` —— 角色分工与五条红线
- \`chains/\` —— 八条环节的独立定义（01-onboarding ~ 08-review）
- \`pipelines/\` —— 完整研发串行流水线协议与交接卡模板（人只输入需求 → AI 自动编排 → 人只做审核与决策）
- \`skills/\` —— AI 技能与提示词资产
- \`templates/\` —— 跨链路通用模板

## 使用方式

八条环节仍可**独立使用**：按当前任务所属环节阅读对应 \`chains/<环节>/README.md\`，不要求按序走完全部环节；产出物是否交给其他环节使用，由人决定。

需要人只输入需求、由 AI 自动跑完整链路（标准链 需求分析 → 技术方案 → 代码开发 → 测试 → 交付；轻量链 代码开发 → 测试 → 交付；支持 change 增量与小改动优先路由）时，使用流水线模式：总控 Agent 按 \`pipelines/full-rd.md\` 编排独立阶段 Agent，每阶段默认链路内评审 + 下游 S0 消费者验收，仅高风险 / 复杂 / Demo / 项目或人指定时条件启用 08 独立评审，高风险变更 AI 初判 + 人确认；人只回答决策题并做阶段验收（详见 \`pipelines/full-rd.md\` 与 \`skills/pipeline/\`）。
`;

function log(message) {
  console.log(`[build:integration] ${message}`);
}

function assertCoreExists() {
  if (!existsSync(coreDir)) {
    throw new Error(`核心内容目录不存在：${coreDir}`);
  }
}

function copyContent() {
  for (const dir of CONTENT_DIRS) {
    const src = join(coreDir, dir);
    if (!existsSync(src) || !statSync(src).isDirectory()) {
      log(`跳过（不存在）：core/${dir}`);
      continue;
    }
    cpSync(src, join(outDir, dir), { recursive: true });
    log(`已复制：core/${dir}`);
  }
}

function main() {
  assertCoreExists();

  if (existsSync(outRoot)) {
    rmSync(outRoot, { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });

  copyContent();
  writeFileSync(join(outDir, 'README.md'), ENTRY_README, 'utf8');

  const entries = readdirSync(outDir).sort();
  log(`完成 → ${outDir}`);
  log(`产物：${entries.join(', ')}`);
}

try {
  main();
} catch (error) {
  console.error(`[build:integration] 失败：${error.message}`);
  process.exitCode = 1;
}
