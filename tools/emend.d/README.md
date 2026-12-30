# tools/emend.d/ — 分片校改表

每个文件是一份 CSV，表头必须与 `../校改表.csv` 完全一致：

```
id,scope,pattern,replacement,reason,evidence,confidence,status
```

- `scope`：路径子串，`*` 表示全部；支持 `*` 通配。
- `pattern`：字面串；写成 `/正则/标志` 则按正则处理。
- `confidence`：`high` / `medium` / `low`；`status`：`approved` / `pending` / `rejected`。
- **只有 `status=approved` 且 `confidence=high` 的条目会被自动应用**；其余留待人工复核。
- 每一次应用都会写入 `reports/records/<textId>.json` 与 `reports/校改记录.jsonl`（原文、改正、依据、上下文），可逐条回退。

注意：朗读用的「生僻字→同音字」映射属于站点朗读层，**不得**写进本表——
出土文献的异体字是文本本身，不是讹字。
