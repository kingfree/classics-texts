# tools/config.d/ — 分片配置

每个文件是一份 JSON，结构与 `../clean.config.json` 的 `books` 相同：

```json
{
  "books": [
    { "match": "01_华夏/史记", "disable": ["pageMarker"], "note": "年表数字是表格单元格" }
  ]
}
```

- `match`：输出相对路径的子串。
- `disable`：可填 `bom eol ctrl nbsp trailingWs html wiki mojibake pageMarker repeatCollapse dupHeading blankCollapse reflow emend`。
- 多个文件按文件名排序依次合并；一条 `match` 命中多份配置时，`disable` 取并集。

分片是为了让多人并行维护时不必同时改同一个文件。改完后用
`node tools/clean.mjs --only <路径片段> --force` 重跑受影响的书。
