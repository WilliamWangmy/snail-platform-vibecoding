#!/usr/bin/env node
/**
 * ZCode 适配器：把 core/ 内容转换为可安装的 ZCode 插件。
 *
 * 产物结构（outDir = dist/plugins/zcode）：
 *   snail-vibecoding/                 <- 插件目录，目录名与 manifest name 必须一致
 *   ├── .zcode-plugin/plugin.json
 *   ├── skills/project-onboarding/
 *   │   ├── SKILL.md
 *   │   └── references/              <- 红线、链路说明、门禁清单、产出物模板
 *   ├── commands/snail-onboarding.md
 *   └── README.md
 */
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const adapterRoot = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(adapterRoot, '..', '..');

const PLUGIN_NAME = 'snail-vibecoding';
const SKILL_NAME = 'project-onboarding';
const PLUGIN_DESCRIPTION =
  '人机协同研发平台：五条红线、独立链路工作流与产出物模板，首批提供项目熟悉链路。';
const SKILL_DESCRIPTION =
  '按 snail-vibecoding 项目熟悉链路快速了解当前项目：产出一份项目概览文档（项目描述、技术栈、项目模块、启动方式），让新手能看懂并启动项目。当用户要求熟悉项目、了解技术栈、看模块划分或确认启动方式时使用。';

function readText(path) {
  return readFileSync(path, 'utf8');
}

function render(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in values)) {
      throw new Error(`模板占位符未提供值：${match}`);
    }
    return values[key];
  });
}

function copyRequired(source, target) {
  if (!existsSync(source)) {
    throw new Error(`缺少核心内容：${source}`);
  }
  cpSync(source, target, { recursive: true });
}

export async function build({ coreDir, outDir, log }) {
  const pkg = JSON.parse(readText(join(repoRoot, 'package.json')));
  const version = pkg.version;

  // 插件目录名必须与 manifest name 一致
  const pluginDir = join(outDir, PLUGIN_NAME);
  const manifestDir = join(pluginDir, '.zcode-plugin');
  const skillDir = join(pluginDir, 'skills', SKILL_NAME);
  const refsDir = join(skillDir, 'references');
  const templatesDir = join(refsDir, 'templates');
  const commandsDir = join(pluginDir, 'commands');

  mkdirSync(manifestDir, { recursive: true });
  mkdirSync(templatesDir, { recursive: true });
  mkdirSync(commandsDir, { recursive: true });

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

  // 2. 技能引用内容（全部来自 core/，不手工维护副本）
  copyRequired(join(coreDir, 'rules', 'red-lines.md'), join(refsDir, 'red-lines.md'));
  copyRequired(
    join(coreDir, 'chains', '01-onboarding', 'README.md'),
    join(refsDir, 'chain-readme.md'),
  );
  copyRequired(
    join(coreDir, 'chains', '01-onboarding', 'checklist.md'),
    join(refsDir, 'checklist.md'),
  );
  copyRequired(join(coreDir, 'chains', '01-onboarding', 'templates'), templatesDir);
  copyRequired(join(coreDir, 'templates', '00-索引.md'), join(templatesDir, '00-索引.md'));

  // 3. SKILL.md / 命令 / 插件说明（工具格式由本适配器模板承载）
  const values = {
    PLUGIN_NAME,
    PLUGIN_DESCRIPTION,
    SKILL_NAME,
    SKILL_DESCRIPTION,
    VERSION: version,
  };
  const templatesRoot = join(adapterRoot, 'templates');
  writeFileSync(join(skillDir, 'SKILL.md'), render(readText(join(templatesRoot, 'SKILL.md')), values));
  writeFileSync(
    join(commandsDir, 'snail-onboarding.md'),
    render(readText(join(templatesRoot, 'command.md')), values),
  );
  writeFileSync(join(pluginDir, 'README.md'), render(readText(join(templatesRoot, 'plugin-readme.md')), values));

  log(`技能：${SKILL_NAME}（含红线、链路说明、门禁清单与 4 份模板）`);
  log(`命令：/snail-onboarding`);
  log(`插件目录：${pluginDir}`);
}
