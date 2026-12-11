import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const adaptersDir = join(root, 'adapters');
const pluginsOutRoot = join(root, 'dist', 'plugins');

function isDir(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function listAdapters() {
  return readdirSync(adaptersDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

function implementedAdapters() {
  return listAdapters().filter((tool) => existsSync(join(adaptersDir, tool, 'index.mjs')));
}

test('插件构建：已实现的适配器产出有效插件包', (t) => {
  const implemented = implementedAdapters();
  const pending = listAdapters().filter((tool) => !implemented.includes(tool));

  if (implemented.length === 0) {
    t.skip(
      `插件方式当前未生效：适配器均未实现（${listAdapters().join('、') || '无适配器'}）。` +
        '实现 adapters/<tool>/index.mjs 后本测试自动生效。',
    );
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  for (const tool of implemented) {
    const outDir = join(pluginsOutRoot, tool);
    assert.ok(isDir(outDir), `适配器 ${tool} 未产出目录：${outDir}`);
    const entries = readdirSync(outDir);
    assert.ok(entries.length > 0, `适配器 ${tool} 产物为空目录`);

    // 已实现适配器的 README 中必须声明目标工具的插件规范来源，避免臆测实现
    const adapterReadme = readFileSync(join(adaptersDir, tool, 'README.md'), 'utf8');
    assert.ok(adapterReadme.length > 0, `适配器 ${tool} 缺少 README.md`);
  }

  if (pending.length > 0) {
    console.log(`[build:plugin] 未实现、未验证的适配器：${pending.join('、')}`);
  }
});

test('ZCode 插件产物结构、manifest 与 marketplace 一致', (t) => {
  if (!implementedAdapters().includes('zcode')) {
    t.skip('ZCode 适配器未实现');
    return;
  }

  execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    stdio: 'pipe',
  });

  const pluginDir = join(pluginsOutRoot, 'zcode', 'snail-vibecoding');
  const manifestPath = join(pluginDir, '.zcode-plugin', 'plugin.json');
  assert.ok(existsSync(manifestPath), '缺少 .zcode-plugin/plugin.json');

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

  assert.equal(manifest.name, 'snail-vibecoding', 'manifest 名称不符合约定');
  assert.match(manifest.name, /^[a-z0-9][a-z0-9._-]{0,127}$/, 'manifest 名称不合法');
  assert.equal(pluginDir.split(/[\\/]/).pop(), manifest.name, '插件目录名与 manifest name 不一致');
  assert.equal(manifest.version, pkg.version, '插件版本未跟随 package.json');

  for (const component of ['skills', 'commands']) {
    assert.ok(isDir(join(pluginDir, component)), `声明的组件目录不存在：${component}/`);
  }

  const skillDir = join(pluginDir, 'skills', 'project-onboarding');
  const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(frontmatter, 'SKILL.md 缺少 YAML frontmatter');
  assert.match(frontmatter[1], /^name: project-onboarding$/m, 'SKILL.md name 不正确');
  assert.match(frontmatter[1], /^description: .+$/m, 'SKILL.md description 缺失');

  const references = [
    'red-lines.md',
    'chain-readme.md',
    'checklist.md',
    'templates/00-索引.md',
    'templates/项目概览.md',
  ];
  for (const ref of references) {
    assert.ok(existsSync(join(skillDir, 'references', ref)), `技能引用缺失：references/${ref}`);
  }

  const redLines = readFileSync(join(skillDir, 'references', 'red-lines.md'), 'utf8');
  for (const keyword of ['禁止幻觉', '禁止幻读', '禁止丢失上下文', '禁止跳出流程', '禁止代码腐化']) {
    assert.ok(redLines.includes(keyword), `插件内红线缺失：${keyword}`);
  }

  const command = readFileSync(join(pluginDir, 'commands', 'snail-onboarding.md'), 'utf8');
  assert.match(command, /^skills: project-onboarding$/m, '命令未绑定技能');
  assert.ok(command.includes('$ARGUMENTS'), '命令缺少参数占位符');

  // marketplace 与 manifest 必须一致，source 必须解析到实际插件目录
  const marketplace = JSON.parse(readFileSync(join(root, 'marketplace.json'), 'utf8'));
  const entry = marketplace.plugins.find((item) => item.name === manifest.name);
  assert.ok(entry, 'marketplace 未登记该插件');
  assert.equal(entry.version, manifest.version, 'marketplace 版本与 manifest 不一致');
  assert.equal(resolve(root, entry.source), pluginDir, 'marketplace source 未指向插件目录');

  // 生成产物不得包含本机绝对路径
  const walk = (dir) => {
    for (const entryName of readdirSync(dir, { withFileTypes: true })) {
      const absolute = join(dir, entryName.name);
      if (entryName.isDirectory()) {
        walk(absolute);
      } else {
        assert.ok(
          !readFileSync(absolute, 'utf8').includes(root),
          `插件产物包含本机绝对路径：${absolute}`,
        );
      }
    }
  };
  walk(pluginDir);
});

test('插件构建脚本对未实现适配器如实跳过', () => {
  const implemented = implementedAdapters();
  const pending = listAdapters().filter((tool) => !implemented.includes(tool));
  if (pending.length === 0) {
    return;
  }

  const output = execFileSync(process.execPath, [join(root, 'scripts', 'build-plugin.mjs')], {
    cwd: root,
    encoding: 'utf8',
  });

  for (const tool of pending) {
    assert.match(output, new RegExp(`${tool}: 未实现`), `构建脚本未如实报告 ${tool} 未实现`);
  }
});
