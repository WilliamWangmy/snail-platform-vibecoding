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
 * 技能 / 命令定义位于 core/skills/（唯一事实源），经 adapters/_shared/content.mjs 渲染。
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

  // 2. 技能：复制 core/ 引用内容，再渲染工具格式的 SKILL.md；全部技能附带独立链路精简宿主能力映射，pipeline 覆盖为完整版
  writeSkills({
    coreDir,
    pluginDir,
    skillsDir: 'skills',
    log,
    extraFiles: [
      {
        skill: '*',
        from: join(adapterRoot, 'templates', 'host-profile-standalone.md'),
        to: 'host-profile.md',
      },
      {
        skill: 'pipeline',
        from: join(adapterRoot, 'templates', 'host-profile.md'),
        to: 'host-profile.md',
      },
    ],
  });

  // 3. 命令：每个命令绑定一个技能
  writeCommands({ coreDir, pluginDir, mode: 'zcode', version, log });

  // 4. 插件说明
  writeFileSync(
    join(pluginDir, 'README.md'),
    buildPluginReadme({
      version,
      adapterPath: 'zcode',
      usageText: readText(join(adapterRoot, 'templates', 'plugin-readme-usage.md')),
      includeCommands: true,
      coreDir,
    }),
  );

  log(`插件目录：${pluginDir}`);
}
