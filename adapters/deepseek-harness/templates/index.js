/**
 * Deepseek Harness 本地插件入口：把插件内置 `skills/` 目录注册为 DSH 技能提供者。
 *
 * 约定（与 DSH 0.3.x 官方 `@deepseek-ai/dsh-skill` 契约一致）：
 * - 插件通过 `ctx.skills.registerProvider` 同步注册提供者，使用 `inject = ['skills']`；
 * - `list()` 返回技能候选（SkillCandidate），`get(candidate)` 返回完整技能定义（SkillDefinition）；
 * - 本地 link 方式加载的插件不能导入 `@deepseek-ai/*`，因此只使用 Node.js 内置模块，
 *   并自行解析 SKILL.md 的 YAML frontmatter（name / description / 可选开关字段）。
 *
 * 技能来源标记为 `bundled`、优先级 600：项目级（`.dsh/skills`、`.agents/skills`）与用户级技能
 * 优先级更高，可覆盖插件内置的同名技能。
 */
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN_DIR = dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = join(PLUGIN_DIR, 'skills');
const PROVIDER_NAME = 'snail-vibecoding';
const SKILL_SOURCE = 'bundled';
const SKILL_RANK = 600;

/** 技能名必须为 kebab-case（与 DSH 技能名校验一致）。 */
const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 去掉 YAML 简单标量两侧的引号。 */
function unquote(value) {
  const trimmed = value.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

/** 解析 frontmatter 布尔值，非法值返回 undefined。 */
function parseBoolean(value) {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === 'true' || normalized === 'yes' || normalized === 'on' || normalized === '1') return true;
  if (normalized === 'false' || normalized === 'no' || normalized === 'off' || normalized === '0') return false;
  return undefined;
}

/**
 * 解析 SKILL.md 开头的 YAML frontmatter（支持单行 key: value）。
 * 返回 { data, body }；缺少合法 frontmatter 时返回 undefined。
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) return undefined;
  const lines = normalized.split('\n');
  let closingIndex = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].trim() === '---') {
      closingIndex = index;
      break;
    }
  }
  if (closingIndex < 0) return undefined;

  const data = {};
  for (const line of lines.slice(1, closingIndex)) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) continue;
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex < 0) continue;
    const key = trimmed.slice(0, colonIndex).trim();
    const value = unquote(trimmed.slice(colonIndex + 1));
    data[key] = value;
  }
  const body = lines.slice(closingIndex + 1).join('\n');
  return { data, body };
}

/** 将解析后的技能元数据转换为 DSH 候选 / 定义共用字段。 */
function parseSkill(raw) {
  const parsed = parseFrontmatter(raw);
  if (!parsed) return undefined;

  const { data } = parsed;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const description = typeof data.description === 'string' ? data.description.trim() : '';
  if (!SKILL_NAME_PATTERN.test(name) || description.length === 0) return undefined;

  const disableModelInvocation = parseBoolean(data['disable-model-invocation']);
  const userInvocable = parseBoolean(data['user-invocable']);
  const whenToUse = typeof data.whenToUse === 'string' && data.whenToUse.trim().length > 0
    ? data.whenToUse.trim()
    : undefined;

  return {
    name,
    description,
    ...(whenToUse === undefined ? {} : { whenToUse }),
    invocation: {
      modelInvocable: disableModelInvocation !== true,
      userInvocable: userInvocable !== false,
    },
    content: parsed.body.trim(),
  };
}

/** 将本地路径规范为 POSIX 风格，便于 DSH 资源提示跨平台展示。 */
function toPosixPath(path) {
  return path.split(sep).join('/');
}

/** 技能提供者：扫描插件内置 skills/，按需读取 SKILL.md。 */
const provider = {
  name: PROVIDER_NAME,

  async list(options = {}) {
    options.signal?.throwIfAborted?.();

    let entries;
    try {
      entries = await readdir(SKILLS_DIR, { withFileTypes: true });
    } catch {
      return [];
    }

    const candidates = [];
    const directoryNames = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();

    for (const directoryName of directoryNames) {
      const directory = join(SKILLS_DIR, directoryName);
      const skillFile = join(directory, 'SKILL.md');
      let raw;
      try {
        raw = await readFile(skillFile, { encoding: 'utf8', signal: options.signal });
      } catch (error) {
        if (options.signal?.aborted === true) throw error;
        continue;
      }
      const parsed = parseSkill(raw);
      if (!parsed) continue;

      candidates.push({
        name: parsed.name,
        description: parsed.description,
        ...(parsed.whenToUse === undefined ? {} : { whenToUse: parsed.whenToUse }),
        invocation: parsed.invocation,
        provider: PROVIDER_NAME,
        source: SKILL_SOURCE,
        rank: SKILL_RANK,
        resourceBase: { kind: 'directory', path: toPosixPath(directory) },
        locator: { path: skillFile, directory },
        path: skillFile,
      });
    }
    return candidates;
  },

  async get(candidate, options = {}) {
    options.signal?.throwIfAborted?.();

    const locator = candidate?.locator;
    if (typeof locator !== 'object' || locator === null || typeof locator.path !== 'string') {
      return undefined;
    }

    let raw;
    try {
      raw = await readFile(locator.path, { encoding: 'utf8', signal: options.signal });
    } catch (error) {
      if (error?.code === 'ENOENT') return undefined;
      throw error;
    }

    const parsed = parseSkill(raw);
    if (!parsed || parsed.name !== candidate.name) return undefined;

    return {
      name: parsed.name,
      description: parsed.description,
      ...(parsed.whenToUse === undefined ? {} : { whenToUse: parsed.whenToUse }),
      invocation: parsed.invocation,
      source: candidate.source,
      provider: PROVIDER_NAME,
      resourceBase: candidate.resourceBase,
      path: locator.path,
      content: parsed.content,
    };
  },
};

/** Cordis 插件名。 */
export const name = 'snail-vibecoding';

/** 依赖的技能注册服务。 */
export const inject = ['skills'];

/** 插件挂载时同步注册技能提供者，卸载 / 禁用时由 DSH 生命周期回收。 */
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider);
}
