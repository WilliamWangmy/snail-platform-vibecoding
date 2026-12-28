#!/usr/bin/env node
/**
 * Qoder 适配器：把 core/ 内容转换为可安装的 Qoder 插件。
 *
 * 官方插件规范（见 adapters/qoder/README.md）：
 * - manifest 位于插件根目录的 .qoder-plugin/plugin.json（仅 name 必填）；
 * - 约定目录 skills/<name>/SKILL.md 与 commands/<name>.md 自动发现；
 * - 插件内技能 / 命令以 <plugin>:<name> 限定名注册（Qoder CLI 插件约定）；
 * - 命令 frontmatter 必填 description，无 $ARGUMENTS 占位符，调用后的文本作为附加参数。
 *
 * 产物结构（outDir = dist/plugins/qoder）：
 *   snail-vibecoding/
 *   ├── .qoder-plugin/plugin.json
 *   ├── skills/<skill>/SKILL.md + references/...
 *   ├── commands/snail-*.md
 *   └── README.md
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PLUGIN_DESCRIPTION,
  PLUGIN_DISPLAY_NAME,
  PLUGIN_NAME,
  buildPluginReadme,
  readPluginVersion,
  readText,
  writeCommands,
  writeSkills,
} from '../_shared/content.mjs';
import { writeZip } from '../_shared/zip.mjs';

const adapterRoot = dirname(fileURLToPath(import.meta.url));

export async function build({ coreDir, outDir, log }) {
  const version = readPluginVersion();
  const pluginDir = join(outDir, PLUGIN_NAME);
  const manifestDir = join(pluginDir, '.qoder-plugin');

  mkdirSync(manifestDir, { recursive: true });

  // 1. manifest（仅 name 必填；其余为元信息）
  const manifest = {
    name: PLUGIN_NAME,
    version,
    displayName: PLUGIN_DISPLAY_NAME,
    description: PLUGIN_DESCRIPTION,
    author: { name: 'snail-platform-vibecoding' },
    license: 'MIT',
    keywords: ['vibecoding', 'workflow', 'skills', 'review'],
  };
  writeFileSync(join(manifestDir, 'plugin.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  log(`manifest：${PLUGIN_NAME}@${version}`);

  // 2. 技能：约定目录 skills/<name>/SKILL.md + references/；pipeline 附带 Qoder CN 宿主能力映射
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
      {
        skill: 'pipeline',
        from: join(adapterRoot, 'templates', 'qoder-agents'),
        to: 'qoder-agents',
      },
    ],
  });

  // 3. 命令：Qoder 格式（仅 description frontmatter，无 $ARGUMENTS）
  writeCommands({ coreDir, pluginDir, mode: 'qoder', version, log });

  // 4. 插件说明
  writeFileSync(
    join(pluginDir, 'README.md'),
    buildPluginReadme({
      version,
      adapterPath: 'qoder',
      usageText: readText(join(adapterRoot, 'templates', 'plugin-readme-usage.md')),
      includeCommands: true,
      coreDir,
    }),
  );

  log(`插件目录：${pluginDir}`);

  // 5. 桌面端导入包：Qoder CN 桌面端「导入插件」仅接受单个 ZIP（不支持直接投递文件夹）
  const zipPath = join(outDir, `${PLUGIN_NAME}-${version}.zip`);
  writeZip(pluginDir, ['.qoder-plugin', 'skills', 'commands'], zipPath);
  log(`桌面导入 ZIP：${zipPath}`);
}
