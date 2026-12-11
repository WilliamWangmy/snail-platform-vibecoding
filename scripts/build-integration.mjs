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

const CONTENT_DIRS = ['rules', 'chains', 'skills', 'templates'];

const ENTRY_README = `# .snail-vibecoding

> 本目录由 snail-platform-vibecoding 的 \`scripts/build-integration.mjs\` 生成，**请勿手工修改**。
> 修改请回到平台仓库的 \`core/\` 目录进行。

## 这是什么

人机协同研发平台的项目内集成包：包含常驻规则、八条环节定义、AI 技能与产出物模板。

## 如何被 AI 加载

在目标项目根目录的 \`AGENTS.md\`（或对应工具的规则入口）中加入：

\`\`\`markdown
## 人机协同研发平台（.snail-vibecoding）

执行任何开发任务前，先阅读 \`.snail-vibecoding/README.md\`，并遵守：
1. \`rules/red-lines.md\` 的五条红线（强制）；
2. \`chains/\` 中当前环节的输入、产出物与门禁要求（各环节独立使用，无需按序执行）；
3. \`templates/\` 与各环节 \`templates/\` 的产出物模板。
\`\`\`

## 目录

- \`rules/\` —— 角色分工与五条红线
- \`chains/\` —— 八条环节的独立定义（01-onboarding ~ 08-review）
- \`skills/\` —— AI 技能与提示词资产
- \`templates/\` —— 跨链路通用模板

## 使用方式

八条环节**独立使用**：按当前任务所属环节阅读对应 \`chains/<环节>/README.md\`，不要求按序走完全部环节；产出物是否交给其他环节使用，由人决定。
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
