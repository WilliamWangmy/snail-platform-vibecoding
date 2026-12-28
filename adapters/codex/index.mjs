#!/usr/bin/env node
/**
 * Codex 适配器：把 core/ 内容转换为桌面端可用的 Codex 插件与本地 marketplace。
 *
 * 官方插件规范（见 adapters/codex/README.md）：
 * - 可移植 Agent Plugins manifest：插件根目录 plugin.json（声明 agent-plugins.org schema），
 *   skills/ 目录自动发现；本适配器同时生成 .codex-plugin/plugin.json 兼容 manifest；
 * - 技能：skills/<name>/SKILL.md（YAML frontmatter name / description）+ references/；
 * - 桌面端本地 marketplace（不依赖 CLI）：
 *   - 项目级 / 仓库级：`<repo>/.agents/plugins/marketplace.json` + `<repo>/plugins/<plugin>/`，
 *     source.path 相对仓库根（`./plugins/snail-vibecoding`）；
 *   - 个人级：`~/.agents/plugins/marketplace.json` + `~/.codex/plugins/<plugin>/`，
 *     source.path 相对家目录（`./.codex/plugins/snail-vibecoding`）；
 * - 桌面端 Plugins 目录选择对应 marketplace 后安装插件。
 *
 * 产物结构（outDir = dist/plugins/codex）：
 *   .agents/plugins/marketplace.json          <- 项目级 marketplace（source: ./plugins/snail-vibecoding）
 *   marketplace-personal.json                 <- 个人级 marketplace 模板（source: ./.codex/plugins/snail-vibecoding）
 *   plugins/snail-vibecoding/
 *   ├── plugin.json
 *   ├── .codex-plugin/plugin.json
 *   ├── skills/<skill>/SKILL.md + references/...
 *   └── README.md
 *   README.md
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
  writeSkills,
} from '../_shared/content.mjs';

const adapterRoot = dirname(fileURLToPath(import.meta.url));
const MARKETPLACE_NAME = 'snail-platform';
const PLUGINS_DIR_NAME = 'plugins';

export async function build({ coreDir, outDir, log }) {
  const version = readPluginVersion();
  const pluginDir = join(outDir, PLUGINS_DIR_NAME, PLUGIN_NAME);
  const codexManifestDir = join(pluginDir, '.codex-plugin');
  const marketplaceDir = join(outDir, '.agents', 'plugins');

  mkdirSync(codexManifestDir, { recursive: true });
  mkdirSync(marketplaceDir, { recursive: true });

  // 1. 可移植 Agent Plugins manifest（根 plugin.json）
  const portableManifest = {
    $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    name: PLUGIN_NAME,
    version,
    description: PLUGIN_DESCRIPTION,
    author: { name: 'snail-platform-vibecoding' },
    license: 'MIT',
    keywords: ['vibecoding', 'workflow', 'skills', 'review'],
  };
  writeFileSync(join(pluginDir, 'plugin.json'), `${JSON.stringify(portableManifest, null, 2)}\n`, 'utf8');

  // 2. Codex 兼容 manifest（.codex-plugin/plugin.json）
  const codexManifest = {
    name: PLUGIN_NAME,
    version,
    description: PLUGIN_DESCRIPTION,
    skills: './skills/',
    author: { name: 'snail-platform-vibecoding' },
    license: 'MIT',
    keywords: ['vibecoding', 'workflow', 'skills', 'review'],
  };
  writeFileSync(
    join(codexManifestDir, 'plugin.json'),
    `${JSON.stringify(codexManifest, null, 2)}\n`,
    'utf8',
  );
  log(`manifest：${PLUGIN_NAME}@${version}`);

  // 3. 技能：插件根 skills/<name>/SKILL.md + references/；pipeline 附带 Codex 宿主能力映射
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

  // 4. 项目级 / 仓库级 marketplace（source.path 相对仓库根 dist/plugins/codex）
  const repositoryMarketplace = {
    name: MARKETPLACE_NAME,
    interface: { displayName: 'SnailFlow' },
    plugins: [
      {
        name: PLUGIN_NAME,
        source: { source: 'local', path: `./${PLUGINS_DIR_NAME}/${PLUGIN_NAME}` },
        policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
        category: 'Productivity',
      },
    ],
  };
  writeFileSync(
    join(marketplaceDir, 'marketplace.json'),
    `${JSON.stringify(repositoryMarketplace, null, 2)}\n`,
    'utf8',
  );
  log(`项目级 marketplace：${MARKETPLACE_NAME}`);

  // 5. 个人级 marketplace 模板（复制到 ~/.agents/plugins/marketplace.json 使用）
  const personalMarketplace = {
    name: MARKETPLACE_NAME,
    interface: { displayName: 'SnailFlow' },
    plugins: [
      {
        name: PLUGIN_NAME,
        source: { source: 'local', path: `./.codex/plugins/${PLUGIN_NAME}` },
        policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
        category: 'Productivity',
      },
    ],
  };
  writeFileSync(
    join(outDir, 'marketplace-personal.json'),
    `${JSON.stringify(personalMarketplace, null, 2)}\n`,
    'utf8',
  );

  // 6. 插件说明
  writeFileSync(
    join(pluginDir, 'README.md'),
    buildPluginReadme({
      version,
      adapterPath: 'codex',
      usageText: readText(join(adapterRoot, 'templates', 'plugin-readme-usage.md')),
      includeCommands: false,
      coreDir,
    }),
  );

  // 7. 产物根说明（桌面端安装指引）
  writeFileSync(
    join(outDir, 'README.md'),
    [
      '# Codex 插件产物（桌面端安装）',
      '',
      '```text',
      'dist/plugins/codex/',
      '├── .agents/plugins/marketplace.json      # 项目级 marketplace（复制到目标项目根目录）',
      '├── marketplace-personal.json             # 个人级 marketplace 模板（复制到 ~/.agents/plugins/marketplace.json）',
      '├── plugins/snail-vibecoding/             # 插件目录（plugin.json / skills / README）',
      '└── README.md',
      '```',
      '',
      '## 项目级安装（推荐）',
      '',
      '1. 把 `.agents/` 与 `plugins/` 拷贝到目标项目根目录（合并已有 `.agents/`；若已有 `.agents/plugins/marketplace.json`，把 `snail-vibecoding` 条目合并进去，不要覆盖其他条目）；',
      '2. 在 Codex 桌面端打开该目标项目并重启 / 新开会话；',
      '3. 打开 **Plugins**，选择 marketplace `snail-platform`，安装 `snail-vibecoding`。',
      '',
      '## 个人级安装（所有项目生效）',
      '',
      '1. 把 `plugins/snail-vibecoding/` 拷贝到 `%USERPROFILE%\\.codex\\plugins\\snail-vibecoding\\`；',
      '2. 把 `marketplace-personal.json` 复制为 `%USERPROFILE%\\.agents\\plugins\\marketplace.json`（若已存在则合并 `snail-vibecoding` 条目）；',
      '3. 重启 Codex 桌面端，在 **Plugins** 选择 `snail-platform` 并安装 `snail-vibecoding`。',
      '',
      '详细说明见 `plugins/snail-vibecoding/README.md`。本产物由 `adapters/codex` 从 `core/` 内容自动生成，请勿手工修改。',
      '',
    ].join('\n'),
    'utf8',
  );

  log(`插件目录：${pluginDir}`);
}
