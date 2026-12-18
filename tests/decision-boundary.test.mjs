import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rulePath = join(root, 'core', 'rules', 'decision-boundary.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

test('决策边界规则文件存在并覆盖 R / D / H 与审核留痕边界', () => {
  assert.ok(existsSync(rulePath), '缺少 core/rules/decision-boundary.md');
  const content = readNormalized(rulePath);
  for (const keyword of [
    'R 类',
    'D 类',
    'H 类',
    '判定顺序',
    'H 类关键判据',
    'D 类默认决策优先级',
    'AI 自检不留痕',
    '唯一正式审核留痕是 08 审核链路',
    '12.1 关键决策确认记录',
    '12.2 会话总结与最终确认',
    'AI 自主决策摘要',
    '旧文档兼容',
  ]) {
    assert.ok(content.includes(keyword), `决策边界规则缺少：${keyword}`);
  }
});

test('全部 10 个技能均引用决策边界规则', () => {
  const skillFiles = [];
  for (const entry of readdirSync(join(root, 'core', 'skills'), { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'commands') continue;
    if (entry.name === '01-onboarding') {
      skillFiles.push(['01-onboarding', 'project-onboarding.md'], ['01-onboarding', 'module-onboarding.md']);
    } else {
      skillFiles.push([entry.name, 'skill.md']);
    }
  }
  assert.equal(skillFiles.length, 10, '技能文件应为 10 个');
  for (const [dir, file] of skillFiles) {
    const content = readNormalized(join(root, 'core', 'skills', dir, file));
    assert.ok(content.includes('from: rules/decision-boundary.md'), `${dir}/${file} 未在 references 引用 decision-boundary.md`);
  }
});
test('链路第 12 节统一为 12.1 关键决策 + 12.2 最终确认，且不再保留逐项自审结构', () => {
  for (const chain of [
    '02-requirement-analysis',
    '03-technical-design',
    '04-prototype-design',
    '06-testing',
    '07-delivery',
  ]) {
    const dir = join(root, 'core', 'chains', chain);
    const templates = readdirSync(join(dir, 'templates')).filter((f) => f.endsWith('.md'));
    let found = false;
    for (const file of templates) {
      const content = readNormalized(join(dir, 'templates', file));
      if (!(content.includes('12.1 关键决策确认记录') || (content.includes('12.1') && content.includes('关键决策确认记录')))) continue;
      found = true;
      for (const keyword of ['AI 自主决策摘要', '不要求人逐项确认', '未完成内容与返工记录']) {
        assert.ok(content.includes(keyword), `${chain}/${file} 缺少：${keyword}`);
      }
      for (const forbidden of ['审核项目与逐项确认', '10 项经人逐项确认', '| 人逐项确认 |']) {
        assert.ok(!content.includes(forbidden), `${chain}/${file} 不应保留旧自审/逐项确认结构：${forbidden}`);
      }
    }
    assert.ok(found, `${chain} 模板缺少 12.1 关键决策确认记录`);
  }
});

test('各链路文档明确 AI 自检不留痕、唯一正式审核留痕是 08', () => {
  for (const chain of [
    '02-requirement-analysis',
    '03-technical-design',
    '04-prototype-design',
    '05-development',
    '06-testing',
    '07-delivery',
  ]) {
    const content = readNormalized(join(root, 'core', 'chains', chain, 'README.md'));
    for (const keyword of ['AI 内部自检（不留痕）', '08 审核链路', '关键决策确认记录']) {
      assert.ok(content.includes(keyword), `${chain} 缺少：${keyword}`);
    }
  }
  const review = readNormalized(join(root, 'core', 'chains', '08-review', 'README.md'));
  assert.ok(review.includes('唯一正式审核留痕') || review.includes('唯一正式审核'), '08 链路未声明唯一正式审核留痕');
});

test('01 熟悉链路自检不留痕，不要求人逐项确认或保留自审记录', () => {
  for (const file of ['checklist.md', 'checklist-module.md']) {
    const content = readNormalized(join(root, 'core', 'chains', '01-onboarding', file));
    assert.ok(content.includes('自检不留痕'), `${file} 未声明自检不留痕`);
    for (const forbidden of ['结果（AI 自审）', '自审结果只填在本清单', '自审记录与切换说明']) {
      assert.ok(!content.includes(forbidden), `${file} 仍保留旧自审留痕结构：${forbidden}`);
    }
  }
});

test('常驻规则与验收文档声明决策边界、自检不留痕与 08 唯一审核留痕', () => {
  const agents = readNormalized(join(root, 'AGENTS.md'));
  for (const keyword of ['decision-boundary.md', '自检不留痕', '唯一正式审核留痕是 08 审核链路']) {
    assert.ok(agents.includes(keyword), `AGENTS.md 缺少：${keyword}`);
  }
  const acceptance = readNormalized(join(root, 'docs', '01-集成与插件生效验收.md'));
  for (const keyword of ['决策边界与审核留痕验收', '用例 L', 'R 类规则执行', 'D 类 AI 自主决策', 'H 类关键决策', '自检不留痕', '唯一正式审核留痕']) {
    assert.ok(acceptance.includes(keyword), `验收指南缺少：${keyword}`);
  }
});

test('下游准入与门禁不再要求 12.2 自审记录或 10 项逐项人确认', () => {
  for (const chain of [
    '02-requirement-analysis',
    '03-technical-design',
    '04-prototype-design',
    '05-development',
    '06-testing',
    '07-delivery',
  ]) {
    for (const file of ['README.md', 'checklist.md']) {
      const content = readNormalized(join(root, 'core', 'chains', chain, file));
      for (const forbidden of ['10 项逐项确认', '12.2 审核项目', '人逐项确认审核项']) {
        assert.ok(!content.includes(forbidden), `${chain}/${file} 仍要求旧逐项确认：${forbidden}`);
      }
    }
  }
});
