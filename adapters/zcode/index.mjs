#!/usr/bin/env node
/**
 * ZCode 适配器：把 core/ 内容转换为可安装的 ZCode 插件。
 *
 * 产物结构（outDir = dist/plugins/zcode）：
 *   snail-vibecoding/                 <- 插件目录，目录名与 manifest name 必须一致
 *   ├── .zcode-plugin/plugin.json
 *   ├── skills/<skill>/SKILL.md + references/...
 *   ├── commands/snail-*.md
 *   └── README.md
 *
 * 技能 / 命令模板与内容定义位于 adapters/_shared/，由各工具适配器共享。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PLUGIN_DESCRIPTION,
  PLUGIN_NAME,
  buildPluginReadme,
  readPluginVersion,
  readText,
  writeCommands,
  writeSkills,
} from '../_shared/content.mjs';

const adapterRoot = dirname(fileURLToPath(import.meta.url));

export async function build({ coreDir, outDir, log }) {
  const version = readPluginVersion();

  // 插件目录名必须与 manifest name 一致
  const pluginDir = join(outDir, PLUGIN_NAME);
  const manifestDir = join(pluginDir, '.zcode-plugin');

  mkdirSync(manifestDir, { recursive: true });

  // 1. manifest
  const manifest = {
    name: PLUGIN_NAME,
    version,
    description: PLUGIN_DESCRIPTION,
    author: { name: 'snail-platform-vibecoding' },
    license: 'MIT',
    skills: 'skills',
    commands: 'commands',
  };
  writeFileSync(join(manifestDir, 'plugin.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  log(`manifest：${PLUGIN_NAME}@${version}`);

  // 2. 技能：复制 core/ 引用内容，再渲染工具格式的 SKILL.md
  writeSkills({ coreDir, pluginDir, skillsDir: 'skills', version, log });

  // 3. 命令：每个命令绑定一个技能
  writeCommands({ pluginDir, mode: 'zcode', version, log });

  // 4. 插件说明
  writeFileSync(
    join(pluginDir, 'README.md'),
    buildPluginReadme({
      version,
      adapterPath: 'zcode',
      usageText: readText(join(adapterRoot, 'templates', 'plugin-readme-usage.md')),
      includeCommands: true,
    }),
  );

  log(`插件目录：${pluginDir}`);
}
