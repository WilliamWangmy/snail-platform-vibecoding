# adapters/ —— 工具适配层

每个子目录对应一个 AI 工具，负责把 `core/` 的内容转换为该工具可安装 / 可识别的产物。

## 适配器约定

```
adapters/<tool>/
├── README.md      # 目标工具的插件规范、内容映射关系、实现状态
└── index.mjs      # 转换入口（可选；未提供视为未实现）
```

`index.mjs` 需要导出一个异步函数：

```js
export async function build({ coreDir, outDir, log }) {
  // 将 coreDir 中的内容转换为 outDir 下的工具插件产物
}
```

- `coreDir`：`core/` 的绝对路径（只读，禁止修改）
- `outDir`：`dist/plugins/<tool>/`（构建前会被清空）
- 转换结果必须可安装 / 可被目标工具识别；禁止手工修改生成产物。

## 当前适配器

| 工具 | 优先级 | 状态 |
| --- | --- | --- |
| `zcode` | 首批 | ✅ 已实现（结构校验通过；安装需人工） |
| `deepseek-harness` | 首批 | ⬜ 待实现（规范未确认） |

Qoder 等工具后续再适配。

> 目标工具若要求产物目录名与 manifest 名称一致（如 ZCode），适配器应在 `outDir` 下创建对应子目录；构建脚本与测试按适配器 README 声明的布局校验。
