# 译本暂存区

无中译本的书，按**原本**译出后先放到暂存区，再用 `tools/add-translation.mjs` 入库。

暂存目录默认是 `scripts/tmp/translations/`（与 `classics-texts/` 同级），每个 `.md` 对应一个译本。

## 文件格式

```markdown
---
sourceTextId: t46d7848c15
fileName: 05_斯威夫特：一个小小的建议（中译）.md
title: 斯威夫特：一个小小的建议（A Modest Proposal）
author: 斯威夫特
translator: 本库（AI 译本）
note: 中文；据 Project Gutenberg #1080 英译本译出
---

正文……
```

必填字段：

| 字段 | 含义 |
| --- | --- |
| `sourceTextId` | 所据原文本的 textId（`reports/records/<textId>.json`） |
| `fileName` | 入库后的纯文件名，必须以 `.md` 结尾，写进同一本书的 `text/` 目录 |
| `title` | 译本书名 |
| `author` | 原作者 |

可选字段：`translator`、`edition`、`license`、`url`、`note`。

## 译写要求

- **逐段对应原文**：不删节、不合并段落、不改写结构；原文分段即译文分段。
- **按原本译出**：以 `sourceTextId` 指向的文本为底本，不转译自其他现代译本。
- 专名、书名、术语首次出现时括注原文，如「科拉姆（Colum）」。
- 脚注、题献、献词、目录等结构照译；原文没有的不补。
- 不写译者按语、不写「以下是译文」之类的说明文字。
- 不输出本地路径；正文不得含 U+FFFD。
- 不修改朗读发音表（`同音字待校清单.md`、`site/data/tts-readings.js`）——那只是 TTS 层。

## 入库

```bash
node tools/add-translation.mjs --dry      # 先看会写什么
node tools/add-translation.mjs            # 真写
node tools/add-translation.mjs --replace  # 重译覆盖已有译本
```

入库后：

- 生成 `reports/records/<新 textId>.json`，字段与清洗产物同构；
- 记录的 `src` / `srcSha256` 填**所据原文本**，`verify.mjs --src` 会顺带校验原文本未改动；
- 许可默认 `MIT-NC 1.0（本库译本，仅限非商业用途）`，`licenseClass()` 归为 `nc`；
- 跑 `node tools/build_catalog.mjs` 后目录与站点自动收录。

## 不变量

- `tools/clean.mjs` 只遍历源语料，不会删除或覆盖译本产物；全量 `--force` 重跑是安全的。
- 同一 `sourceTextId` 默认只允许一个译本；要并存必须改名并显式 `--replace`。
