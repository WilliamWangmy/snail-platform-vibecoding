#!/usr/bin/env node
/**
 * Deepseek Harness 适配器：把 core/ 内容转换为可安装的 DSH 本地目录插件包。
 *
 * 官方规范（见 adapters/deepseek-harness/README.md）：
 * - DSH 插件（bundle）是 npm 包目录，package.json 声明 `dsh.bundle.patch` 指向 cordis.patch.yml；
 * - cordis.patch.yml 插入一行 Host 插件，name 为包名（`snail-vibecoding`）；
 * - 入口 index.js 导出 name / inject: ['skills'] / apply(ctx)，在 apply 中调用
 *   `ctx.skills.registerProvider(...)` 注册插件内置 skills/ 目录中的 9 个技能；
 * - 本地目录插件可在 DSH Desktop 的 Plugins → Add plugin 选择插件目录安装，
 *   或执行 `dsh plugin --profile <name> add <插件目录>`（link 依赖，无需发布 npm）。
 *
 * 产物结构（outDir = dist/plugins/deepseek-harness）：
 *   snail-vibecoding/                 <- 本地目录插件根（在 DSH 中选择此目录安装）
 *   ├── package.json                  <- name / version / dsh.bundle.patch / exports / icon
 *   ├── cordis.patch.yml              <- 插入 snail-vibecoding 插件行
 *   ├── index.js                      <- 注册技能提供者（仅 Node 内置模块）
 *   ├── icon.svg
 *   ├── locale/en.json, zh.json       <- 插件管理界面标题 / 描述
 *   ├── skills/<skill>/SKILL.md + references/...
 *   └── README.md                     <- 安装与使用说明（生成）
 *   README.md                         <- 产物根说明（生成）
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
const templatesRoot = join(adapterRoot, 'templates');

export async function build({ coreDir, outDir, log }) {
  const version = readPluginVersion();
  const pluginDir = join(outDir, PLUGIN_NAME);
  const localeDir = join(pluginDir, 'locale');

  mkdirSync(localeDir, { recursive: true });

  // 1. 插件 manifest：声明 dsh.bundle.patch 与展示 / 导出资源
  const manifest = {
    name: PLUGIN_NAME,
    version,
    description: PLUGIN_DESCRIPTION,
    type: 'module',
    main: 'index.js',
    icon: './icon.svg',
    exports: {
      '.': './index.js',
      './locale/*.json': './locale/*.json',
      './icon': './icon.svg',
      './package.json': './package.json',
    },
    files: ['index.js', 'cordis.patch.yml', 'skills', 'locale', 'icon.svg', 'README.md'],
    dsh: {
      bundle: {
        patch: './cordis.patch.yml',
      },
    },
  };
  writeFileSync(join(pluginDir, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  log(`manifest：${PLUGIN_NAME}@${version}`);

  // 2. bundle patch：插入 Host 插件行（name 必须等于真实包名）
  writeFileSync(
    join(pluginDir, 'cordis.patch.yml'),
    `- insert:\n    - id: ${PLUGIN_NAME}\n      name: ${PLUGIN_NAME}\n`,
    'utf8',
  );

  // 3. 插件入口、图标与插件管理展示文案（locale）
  writeFileSync(join(pluginDir, 'index.js'), readText(join(templatesRoot, 'index.js')), 'utf8');
  writeFileSync(join(pluginDir, 'icon.svg'), readText(join(templatesRoot, 'icon.svg')), 'utf8');
  writeFileSync(join(localeDir, 'en.json'), readText(join(templatesRoot, 'locale-en.json')), 'utf8');
  writeFileSync(join(localeDir, 'zh.json'), readText(join(templatesRoot, 'locale-zh.json')), 'utf8');

  // 4. 技能：插件内置 skills/<name>/SKILL.md + references/，由 index.js 注册为技能提供者；pipeline 附带 DSH 宿主能力映射
  writeSkills({
    coreDir,
    pluginDir,
    skillsDir: 'skills',
    log,
    extraFiles: [
      {
        skill: '*',
        from: join(templatesRoot, 'host-profile-standalone.md'),
        to: 'host-profile.md',
      },
      {
        skill: 'pipeline',
        from: join(templatesRoot, 'host-profile.md'),
        to: 'host-profile.md',
      },
    ],
  });

  // 5. 插件说明（同时作为 DSH 插件详情文档）
  writeFileSync(
    join(pluginDir, 'README.md'),
    buildPluginReadme({
      version,
      adapterPath: 'deepseek-harness',
      usageText: readText(join(templatesRoot, 'plugin-readme-usage.md')),
      includeCommands: false,
      coreDir,
    }),
  );

  // 6. 产物根说明（指向插件目录）
  writeFileSync(
    join(outDir, 'README.md'),
    [
      '# Deepseek Harness 本地插件产物',
      '',
      '```text',
      'dist/plugins/deepseek-harness/',
      '├── README.md',
      '└── snail-vibecoding/              # 本地目录插件（在 DSH 中安装此目录）',
      '    ├── package.json',
      '    ├── cordis.patch.yml',
      '    ├── index.js',
      '    ├── icon.svg',
      '    ├── locale/',
      '    ├── skills/',
      '    └── README.md',
      '```',
      '',
      '在 Deepseek Harness Desktop 中：**Plugins → Add plugin** → 选择 `snail-vibecoding` 目录；',
      '或命令行：`dsh plugin --profile <profile> add "<本仓库>/dist/plugins/deepseek-harness/snail-vibecoding"`。',
      '',
      '详细说明见 `snail-vibecoding/README.md`。本产物由 `adapters/deepseek-harness` 从 `core/` 内容自动生成，请勿手工修改。',
      '',
    ].join('\n'),
    'utf8',
  );

  log(`插件目录：${pluginDir}`);
}
