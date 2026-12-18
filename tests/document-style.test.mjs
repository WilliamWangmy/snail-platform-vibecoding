import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rulePath = join(root, 'core', 'rules', 'document-style.md');

function readNormalized(path) {
  return readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
}

function templateFiles(chain) {
  const dir = join(root, 'core', 'chains', chain, 'templates');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ file, path: join(dir, file) }));
}

test('产出物文档内容与版式规范存在并覆盖内容与 Markdown 版式要求', () => {
  assert.ok(existsSync(rulePath), '缺少 core/rules/document-style.md');
  const content = readNormalized(rulePath);
  for (const keyword of [
    '只写本链路产出物的最终交付内容',
    '不写过程与中间产物',
    '候选方案的对比',
    '备选方案',
    '未采用方案',
    '12.1',
    '只记录 H 类关键决策的最终拍板结论',
    '围栏代码块',
    '标注语言',
    '引用块',
    '复杂、非对比内容少用表格',
    '条目型内容（测试用例、缺陷记录等）',
    '#### TC-01',
    '不适用章节写一行说明，不建空表',
    '禁止用 `<br>`',
    'Mermaid',
    '不得写入本机绝对路径',
    '技能引用 `references/document-style.md`',
  ]) {
    assert.ok(content.includes(keyword), `文档内容与版式规范缺少：${keyword}`);
  }
});

test('全部 10 个技能均引用文档内容与版式规范并包含说明', () => {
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
    assert.ok(content.includes('from: rules/document-style.md'), `${dir}/${file} 未在 references 引用 document-style.md`);
    assert.ok(content.includes('references/document-style.md'), `${dir}/${file} 缺少 document-style 说明`);
    assert.ok(content.includes('只写本链路最终交付内容'), `${dir}/${file} 缺少只写最终内容说明`);
  }
});

test('全部链路模板声明遵循文档内容与版式规范，且不写过程与候选对比', () => {
  for (const chain of [
    '01-onboarding',
    '02-requirement-analysis',
    '03-technical-design',
    '04-prototype-design',
    '06-testing',
    '07-delivery',
    '08-review',
  ]) {
    const files = templateFiles(chain);
    assert.ok(files.length > 0, `${chain} 缺少模板`);
    for (const { file, path } of files) {
      const content = readNormalized(path);
      assert.ok(content.includes('document-style.md'), `${chain}/${file} 未声明遵循 document-style.md`);
      assert.ok(content.includes('围栏代码块'), `${chain}/${file} 缺少代码块版式要求`);
      assert.ok(content.includes('引用块'), `${chain}/${file} 缺少引用块版式要求`);
      assert.ok(content.includes('不写') || content.includes('只写'), `${chain}/${file} 缺少只写最终内容 / 不写过程说明`);
    }
  }
});

test('各链路 README / 清单引用文档内容与版式规范，并覆盖只写最终内容与不写候选对比', () => {
  const files = [
    'core/chains/01-onboarding/README.md',
    'core/chains/01-onboarding/checklist.md',
    'core/chains/01-onboarding/checklist-module.md',
    'core/chains/02-requirement-analysis/README.md',
    'core/chains/02-requirement-analysis/checklist.md',
    'core/chains/03-technical-design/README.md',
    'core/chains/03-technical-design/checklist.md',
    'core/chains/04-prototype-design/README.md',
    'core/chains/04-prototype-design/checklist.md',
    'core/chains/06-testing/README.md',
    'core/chains/06-testing/checklist.md',
    'core/chains/07-delivery/README.md',
    'core/chains/07-delivery/checklist.md',
    'core/chains/08-review/README.md',
    'core/chains/08-review/checklist.md',
    'core/chains/08-review/checklist-technical-design.md',
    'core/rules/decision-boundary.md',
    'AGENTS.md',
  ];
  for (const file of files) {
    const content = readNormalized(join(root, file));
    assert.ok(content.includes('document-style.md'), `${file} 未引用 document-style.md`);
    assert.ok(content.includes('不写候选方案对比') || content.includes('不写候选方案') || content.includes('不写过程'), `${file} 缺少不写过程 / 候选对比要求`);
    assert.ok(content.includes('围栏代码块') || content.includes('最终技术选型'), `${file} 缺少版式或最终选型要求`);
  }
});

test('03 技术方案模板第 4 节只写最终技术选型与依据，不再包含候选对比表', () => {
  const path = join(root, 'core', 'chains', '03-technical-design', 'templates', '技术方案.md');
  const content = readNormalized(path);
  assert.ok(!content.includes('## 4. 技术调研与选型'), '03 模板不应保留旧第 4 节标题');
  assert.ok(!content.includes('候选方案对比（至少'), '03 模板不应要求候选方案对比');
  assert.ok(content.includes('## 4. 技术选型与依据'), '03 模板缺少最终技术选型章节');
  assert.ok(content.includes('### 4.1 最终技术选型'), '03 模板缺少 4.1 最终技术选型');
  assert.ok(content.includes('### 4.2 技术栈与关键结论'), '03 模板缺少 4.2 技术栈与关键结论');
  const section4 = content.slice(content.indexOf('## 4. 技术选型与依据'), content.indexOf('## 5.'));
  assert.ok(!/\|\s*对比维度\s*\|/.test(section4), '03 模板第 4 节不应使用候选方案对比表');
  assert.ok(!/未采用方案及原因\s*\|/.test(section4), '03 模板第 4 节不应保留未采用方案列');
  assert.ok(section4.includes('只写最终选定并落地的技术方案与依据'), '03 模板第 4 节缺少只写最终方案说明');
});

test('04 原型模板形态选型只写最终选定形态与理由', () => {
  const path = join(root, 'core', 'chains', '04-prototype-design', 'templates', '原型说明.md');
  const content = readNormalized(path);
  assert.ok(content.includes('### 2.2 形态选型'), '04 模板缺少 2.2 形态选型');
  assert.ok(content.includes('最终选定形态'), '04 模板缺少最终选定形态');
  assert.ok(!/\|\s*备选方案/.test(content), '04 模板不应包含备选方案字段');
  assert.ok(!content.includes('推荐形态'), '04 模板不应包含推荐形态字段');
});

test('02 / 03 / 04 / 06 / 07 模板 12.1 关键决策确认表只记录最终结论与人确认信息', () => {
  for (const chain of [
    '02-requirement-analysis',
    '03-technical-design',
    '04-prototype-design',
    '06-testing',
    '07-delivery',
  ]) {
    let checked = false;
    for (const { file, path } of templateFiles(chain)) {
      const content = readNormalized(path);
      const start = content.indexOf('### 12.1');
      if (start === -1) continue;
      const rest = content.slice(start);
      const next = rest.slice(1).search(/^### 12\.2/m);
      const section = next === -1 ? rest : rest.slice(0, next + 1);
      const headers = section.split('\n').filter((line) => line.trim().startsWith('|'));
      if (!headers.length) continue;
      checked = true;
      assert.ok(headers.some((header) => header.includes('最终')), `${chain}/${file} 12.1 表头缺少最终结论列`);
      for (const header of headers) {
        assert.ok(!header.includes('选项清单'), `${chain}/${file} 12.1 表头不应记录选项清单`);
        assert.ok(!header.includes('备选'), `${chain}/${file} 12.1 表头不应记录备选方案`);
      }
      assert.ok(section.includes('不记录选项清单') || section.includes('不写选项') || section.includes('不记录选项'), `${chain}/${file} 12.1 缺少只记录最终结论说明`);
    }
    assert.ok(checked, `${chain} 模板缺少 12.1 关键决策确认记录表`);
  }
});
