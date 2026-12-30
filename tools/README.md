# tools/ — 清洗与目录构建

| 文件 | 作用 |
|---|---|
| `clean.mjs` | 清洗主程序：扫描语料 → 逐文件执行操作 → 写成品与记录 |
| `build_catalog.mjs` | 由记录与成品生成 catalog/、NOTICE.md、reports/清洗报告.md、reports/校改记录.jsonl |
| `qa.mjs` | 汇总记录，生成人工复核清单 |
| `lib/fm.mjs` | front matter 解析与追加（保留原块，幂等） |
| `lib/detect.mjs` | 语种/文种判定、行统计、硬换行判定 |
| `lib/ops.mjs` | 清洗操作集与不变量校验用的日志 |
| `lib/emend.mjs` | 讹字校改表的读取与应用 |
| `clean.config.json` | 全局默认与按书关闭操作的配置 |
| `config.d/*.json` | 分片配置（多人并行维护时各写各的） |
| `校改表.csv`、`emend.d/*.csv` | 讹字校改规则（仅 `approved` + `high` 会自动应用） |

## 命令

```bash
node tools/clean.mjs --src <语料根> --out <仓库根> [--only <路径片段>] [--force] [--dry]
node tools/build_catalog.mjs
node tools/qa.mjs [--stream <脉络>] [--out <文件>]
```

- `--only`：输出相对路径的子串，例如 `01_华夏/论语`。
- `--force`：忽略「源文件未变」的跳过逻辑，强制重做。
- `--dry`：只跑不写，输出每个文件会执行的操作与告警。
- 未指定 `--only` 时会处理全部脉络；改了配置或校改表后，**必须加 `--force`** 才会重做已处理过的文件。

## 操作与保护

操作按固定顺序执行。每个操作前后都把「可见字符数」的变化与 `ctx.full` 日志逐字对账，对不上会在记录里写 `verify`。

| 操作 | 作用 | 关键保护 |
|---|---|---|
| `bom` `eol` `ctrl` `nbsp` `trailingWs` `blankCollapse` | BOM、换行、控制符与零宽、全角空格、行尾空白、多余空行 | 只动不可见字符，不改可见文字 |
| `html` | 去 HTML 标签、注释、实体 | 标签名后必须是空白、`/` 或 `>`——`<iṣe …>`、`<Tr-i …>` 这类尖括号引文不是标签，不会被整段删除；markdown 表格行内的 `<br>` 改为空格而不是换行（换行会把表格拆成残片） |
| `wiki` | 维基标记（粗斜体、内链）转 Markdown | 只转不删 |
| `mojibake` | 修复「UTF-8 被当作 Latin-1/CP1252 读入」的乱码 | 解码结果必须合理：Latin-1、拉丁扩展、通用标点总是允许；希腊、西里尔、希伯来、阿拉伯、天城文、CJK、假名、谚文要求该文字系统已出现在本文件里，或本次解码出 ≥2 个该系统字符。否则**保留原样**并记一条告警——误修会销毁真实正文（德语 `ß“` 会被改成西非书面文字 `ߓ`），而拒绝修复只是保留原样 |
| `pageMarker` | 删页码/页眉行 | 要求数字单调性；诗节号、法条条号、脚注号、章序号会被误判，用 `config.d` 按书关闭 |
| `repeatCollapse` | 折叠 OCR 造成的连续重复行 | 只折叠「像句子」的长行（连续 ≥4 行、CJK ≥20 / 拉丁 ≥40 字、非数字）；表格单元格、图表结构线、CBETA 校注条目用 `config.d` 按书关闭 |
| `dupHeading` | 去掉连续重复标题 | — |
| `reflow` | 合并硬换行 | 表格/短行、无标点文本（termRatio < 0.08）、韵文（拉丁续行小写开头比例 < 0.25、块内 ≥85% 大写开头、中文行长中位数 ≤20）、经注边界一律跳过 |
| `emend` | 讹字校改 | 仅 `status=approved` 且 `confidence=high` 的条目自动应用，逐条留痕可回退 |

发现误伤时一律在 `tools/config.d/<脉络>.json` 里对该书 `disable` 相应操作，再 `--force` 重跑；引擎本身不逐书打补丁。
