#!/usr/bin/env node
/**
 * 生成 GitHub 安装分发产物（入库目录）：
 * - marketplace.json                         ZCode 桌面端本地 / GitHub 本地目录 marketplace
 * - .agents/plugins/marketplace.json         Codex 桌面端项目级 / 仓库级 marketplace
 * - plugins/zcode/snail-vibecoding/          ZCode 插件（相对 source）
 * - plugins/codex/snail-vibecoding/          Codex 插件（相对 source）
 * - plugins/codex/marketplace-personal.json  Codex 个人级 marketplace 模板
 * - plugins/deepseek-harness/snail-vibecoding/ Deepseek Harness 本地目录插件（GitHub index source 路径）
 * - plugins/qoder/snail-vibecoding-<版本>.zip Qoder CN 桌面端导入 ZIP（GitHub 下载后导入）
 * - deepseek-harness/index.json              Deepseek Harness 插件索引（GitHub raw 地址供桌面端 Discover 添加）
 *
 * 说明：
 * - 产物由 core/ + adapters/ 经 npm run build:plugin 生成后拷贝而来，禁止手工修改；
 * - 修改平台内容后执行 `npm run build:github` 并提交生成的入库文件；
 * - Deepseek Harness 索引的 source.commit 必须指向包含 plugins/deepseek-harness 的 commit；
 *   GitHub Actions（.github/workflows/update-dsh-index.yml）会在推送后自动刷新该 commit。
 */
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLUGIN_DESCRIPTION, PLUGIN_NAME, readPluginVersion } from '../adapters/_shared/content.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distPluginsRoot = join(repoRoot, 'dist', 'plugins');
const ZCODE_MARKETPLACE_NAME = 'snail-platform-dev';
const CODEX_MARKETPLACE_NAME = 'snail-platform';
const DSH_INDEX_RELATIVE_PATH = 'plugins/deepseek-harness/snail-vibecoding';
const DEFAULT_REPO_URL = 'https://github.com/WilliamWangmy/snail-platform-vibecoding';

function log(message) {
  console.log(`[build:github] ${message}`);
}

function parseArgs(argv) {
  const options = { outDir: repoRoot, indexOnly: false, commit: undefined, timestamp: undefined, repoUrl: undefined };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--out') {
      options.outDir = resolve(argv[index + 1]);
      index += 1;
    } else if (arg === '--index-only') {
      options.indexOnly = true;
    } else if (arg === '--commit') {
      options.commit = argv[index + 1];
      index += 1;
    } else if (arg === '--timestamp') {
      options.timestamp = argv[index + 1];
      index += 1;
    } else if (arg === '--repo-url') {
      options.repoUrl = argv[index + 1];
      index += 1;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node scripts/build-github.mjs [--out <dir>] [--index-only] [--commit <40-hex>] [--timestamp <unix-seconds>] [--repo-url <https-url>]',
      );
      process.exit(0);
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  return options;
}

function gitOutput(args) {
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

/** 解析 GitHub 仓库 HTTPS URL（优先 --repo-url / 环境变量 / origin remote）。 */
function resolveRepoUrl(explicitUrl) {
  if (explicitUrl) return explicitUrl.replace(/\.git$/, '');
  if (process.env.GITHUB_REPO_URL) return process.env.GITHUB_REPO_URL.replace(/\.git$/, '');
  if (process.env.GITHUB_REPOSITORY) return `https://github.com/${process.env.GITHUB_REPOSITORY}`;
  const remote = gitOutput(['remote', 'get-url', 'origin']);
  if (remote) {
    const normalized = remote.replace(/\.git$/, '');
    if (normalized.startsWith('git@github.com:')) {
      return `https://github.com/${normalized.slice('git@github.com:'.length)}`;
    }
    if (normalized.startsWith('https://github.com/')) return normalized;
  }
  return DEFAULT_REPO_URL;
}

function resolveCommit(explicitCommit) {
  const commit = explicitCommit || process.env.GITHUB_SHA || gitOutput(['rev-parse', 'HEAD']);
  if (!/^[0-9a-f]{40}$/i.test(commit)) {
    throw new Error(`Deepseek Harness 索引需要 40 位 commit SHA，当前值不合法：${commit || '(空)'}`);
  }
  return commit.toLowerCase();
}

function resolveTimestamp(explicitTimestamp, commit) {
  if (explicitTimestamp !== undefined) {
    const parsed = Number(explicitTimestamp);
    if (!Number.isFinite(parsed)) throw new Error(`timestamp 不合法：${explicitTimestamp}`);
    return Math.trunc(parsed);
  }
  if (process.env.SOURCE_DATE_EPOCH) return Math.trunc(Number(process.env.SOURCE_DATE_EPOCH));
  const commitTime = gitOutput(['show', '-s', '--format=%ct', commit]);
  if (commitTime && Number.isFinite(Number(commitTime))) return Number(commitTime);
  return 0;
}

function copyDir(source, target) {
  if (!existsSync(source)) throw new Error(`缺少构建产物：${source}`);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(dirname(target), { recursive: true });
  cpSync(source, target, { recursive: true });
}

function buildDshIndex({ version, commit, timestamp, repoUrl }) {
  return {
    format: 1,
    title: {
      en: 'Snail VibeCoding',
      zh: '蜗牛人机协同研发平台',
    },
    description: {
      en: 'Rule-governed coding workflows and skills: onboarding, requirements, technical design, prototyping, development, testing, delivery, and review.',
      zh: PLUGIN_DESCRIPTION,
    },
    plugins: [
      {
        name: PLUGIN_NAME,
        title: {
          en: 'Snail VibeCoding',
          zh: '蜗牛人机协同研发平台',
        },
        description: {
          en: 'Rule-governed coding workflows and skills for onboarding, requirements, design, prototyping, development, testing, delivery, and review.',
          zh: PLUGIN_DESCRIPTION,
        },
        author: 'snail-platform-vibecoding',
        homepage: repoUrl,
        repository: {
          url: repoUrl,
          directory: DSH_INDEX_RELATIVE_PATH,
        },
        versions: [
          {
            version,
            publishTimestamp: timestamp,
            source: {
              type: 'git',
              url: repoUrl,
              commit,
              path: DSH_INDEX_RELATIVE_PATH,
            },
          },
        ],
      },
    ],
  };
}

function writeJson(filePath, value) {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const outDir = options.outDir;
  const version = readPluginVersion();
  const repoUrl = resolveRepoUrl(options.repoUrl);
  const commit = resolveCommit(options.commit);
  const timestamp = resolveTimestamp(options.timestamp, commit);

  if (!options.indexOnly) {
    // 1. 先构建各工具插件产物（dist/plugins/<tool>/）
    execFileSync(process.execPath, [join(repoRoot, 'scripts', 'build-plugin.mjs')], {
      cwd: repoRoot,
      stdio: 'pipe',
    });

    // 2. 拷贝为 GitHub 可直接访问的入库目录结构
    const pluginsOut = join(outDir, 'plugins');
    rmSync(pluginsOut, { recursive: true, force: true });
    mkdirSync(pluginsOut, { recursive: true });

    copyDir(
      join(distPluginsRoot, 'zcode', PLUGIN_NAME),
      join(pluginsOut, 'zcode', PLUGIN_NAME),
    );
    copyDir(
      join(distPluginsRoot, 'codex', 'plugins', PLUGIN_NAME),
      join(pluginsOut, 'codex', PLUGIN_NAME),
    );
    cpSync(
      join(distPluginsRoot, 'codex', 'marketplace-personal.json'),
      join(pluginsOut, 'codex', 'marketplace-personal.json'),
    );
    copyDir(
      join(distPluginsRoot, 'deepseek-harness', PLUGIN_NAME),
      join(pluginsOut, 'deepseek-harness', PLUGIN_NAME),
    );
    mkdirSync(join(pluginsOut, 'qoder'), { recursive: true });
    cpSync(
      join(distPluginsRoot, 'qoder', `${PLUGIN_NAME}-${version}.zip`),
      join(pluginsOut, 'qoder', `${PLUGIN_NAME}-${version}.zip`),
    );
    writeFileSync(
      join(pluginsOut, 'README.md'),
      [
        '# plugins —— GitHub 安装分发产物（生成物）',
        '',
        '本目录由 `npm run build:github`（`scripts/build-github.mjs`）从 `core/` 与 `adapters/` 生成，**请勿手工修改**。',
        '',
        '- `zcode/snail-vibecoding/`：ZCode 桌面端插件（配合根目录 `marketplace.json`）',
        '- `codex/snail-vibecoding/`：Codex 桌面端插件（配合根目录 `.agents/plugins/marketplace.json`）',
        '- `deepseek-harness/snail-vibecoding/`：Deepseek Harness 本地目录插件（由根目录 `deepseek-harness/index.json` 索引）',
        '- `qoder/snail-vibecoding-<版本>.zip`：Qoder CN 桌面端导入 ZIP（下载后通过「扩展 → 插件 → 添加插件 → 导入插件」安装）',
        '',
        '修改平台内容请改 `core/` 或 `adapters/`，然后执行 `npm run build:github` 并提交更新。',
        '',
      ].join('\n'),
      'utf8',
    );

    // 3. 根目录 ZCode marketplace（本地仓库目录与 GitHub 仓库共用同一相对路径）
    writeJson(join(outDir, 'marketplace.json'), {
      name: ZCODE_MARKETPLACE_NAME,
      plugins: [
        {
          name: PLUGIN_NAME,
          source: `./plugins/zcode/${PLUGIN_NAME}`,
          version,
          description: PLUGIN_DESCRIPTION,
          displayName: 'Snail VibeCoding',
          displayName_i18n: { 'zh-CN': '蜗牛人机协同研发平台' },
          description_i18n: {
            'zh-CN':
              '五条红线 + 独立链路工作流，提供项目概览、模块/业务功能熟悉、需求分析、技术方案设计、需求原型设计、代码开发、测试、交付与独立审核（文档、原型、代码与交付方案）',
          },
          category: 'developer-tools',
        },
      ],
    });

    // 4. 根目录 Codex 仓库级 marketplace（GitHub 仓库桌面端导入 / 本地复制共用）
    writeJson(join(outDir, '.agents', 'plugins', 'marketplace.json'), {
      name: CODEX_MARKETPLACE_NAME,
      interface: { displayName: 'Snail Platform' },
      plugins: [
        {
          name: PLUGIN_NAME,
          source: { source: 'local', path: `./plugins/codex/${PLUGIN_NAME}` },
          policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
          category: 'Productivity',
        },
      ],
    });

    log(`已生成 GitHub 分发目录：${outDir}`);
    log(`版本：${version}，DSH commit：${commit}`);
  }

  // 5. Deepseek Harness 插件索引（可作为 raw.githubusercontent.com 索引源 URL）
  writeJson(join(outDir, 'deepseek-harness', 'index.json'), buildDshIndex({ version, commit, timestamp, repoUrl }));
  log(`Deepseek Harness 索引：${join(outDir, 'deepseek-harness', 'index.json')}`);
  log(`索引源 URL（示例）：https://raw.githubusercontent.com/<owner>/<repo>/main/deepseek-harness/index.json`);
}

try {
  main();
} catch (error) {
  console.error(`[build:github] 失败：${error.message}`);
  process.exitCode = 1;
}
