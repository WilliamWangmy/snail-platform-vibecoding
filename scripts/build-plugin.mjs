#!/usr/bin/env node
/**
 * 生成各工具插件包：dist/plugins/<tool>/
 *
 * 机制：
 * - 扫描 adapters/<tool>/index.mjs；存在即调用其 build({ coreDir, outDir, log })
 * - 以下划线开头的目录（如 adapters/_shared）为适配器共享资源，不作为工具适配器
 * - 未提供 index.mjs 的适配器视为未实现，跳过并提示（不伪造产物）
 * - 产物目录构建前整体清空；产物为生成物，禁止手工修改
 */
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const coreDir = join(rootDir, 'core');
const adaptersDir = join(rootDir, 'adapters');
const pluginsOutRoot = join(rootDir, 'dist', 'plugins');

function log(message) {
  console.log(`[build:plugin] ${message}`);
}

async function listAdapters() {
  if (!existsSync(adaptersDir)) {
    return [];
  }
  return readdirSync(adaptersDir)
    .filter((name) => !name.startsWith('_'))
    .filter((name) => statSync(join(adaptersDir, name)).isDirectory())
    .sort();
}

async function buildAdapter(tool) {
  const adapterDir = join(adaptersDir, tool);
  const entryFile = join(adapterDir, 'index.mjs');

  if (!existsSync(entryFile)) {
    log(`- ${tool}: 未实现（缺少 index.mjs），跳过`);
    return { tool, status: 'skipped' };
  }

  const outDir = join(pluginsOutRoot, tool);
  if (existsSync(outDir)) {
    rmSync(outDir, { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });

  const { build } = await import(pathToFileURL(entryFile).href);
  if (typeof build !== 'function') {
    throw new Error(`adapters/${tool}/index.mjs 未导出 build 函数`);
  }

  await build({ coreDir, outDir, log: (message) => log(`  [${tool}] ${message}`) });
  log(`- ${tool}: 完成 → ${outDir}`);
  return { tool, status: 'built' };
}

async function main() {
  if (!existsSync(coreDir)) {
    throw new Error(`核心内容目录不存在：${coreDir}`);
  }

  const adapters = await listAdapters();
  if (adapters.length === 0) {
    log('未找到任何适配器（adapters/ 为空）');
    return;
  }

  mkdirSync(pluginsOutRoot, { recursive: true });

  const results = [];
  let failed = 0;

  for (const tool of adapters) {
    try {
      results.push(await buildAdapter(tool));
    } catch (error) {
      failed += 1;
      console.error(`[build:plugin] - ${tool}: 失败 —— ${error.message}`);
      results.push({ tool, status: 'failed' });
    }
  }

  const summary = results.map((r) => `${r.tool}=${r.status}`).join(', ');
  log(`汇总：${summary}`);
  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`[build:plugin] 失败：${error.message}`);
  process.exitCode = 1;
});
