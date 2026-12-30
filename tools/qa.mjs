#!/usr/bin/env node
// 汇总清洗记录，生成人工复核清单（reports/复核清单.md）。
// 用法：node tools/qa.mjs [--root <仓库根>] [--stream <脉络>] [--out <输出文件>]
// 多人并行复核时请各自指定 --out，避免互相覆盖。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const argOf = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const ROOT = path.resolve(argOf("root", path.join(HERE, "..")));
const ONLY_STREAM = argOf("stream", "");
const OUTFILE = path.resolve(argOf("out", path.join(ROOT, "reports", "复核清单.md")));
const RECDIR = path.join(ROOT, "reports", "records");

const recs = fs.readdirSync(RECDIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(RECDIR, f), "utf8")));
recs.sort((a, b) => a.path.localeCompare(b.path, "zh"));

const rows = [];
for (const r of recs) {
  const stream = r.path.split("/")[0];
  if (ONLY_STREAM && stream !== ONLY_STREAM) continue;
  const ops = r.ops || {};
  const removed = r.removed || [];
  const kinds = {};
  for (const x of removed) kinds[x.kind] = (kinds[x.kind] || 0) + 1;
  const risk = [];
  if ((ops.pageMarker || 0) > 50) risk.push("页码删除多");
  if (ops.repeatCollapse) risk.push("折叠重复行");
  if (ops.reflow && r.family === "cjk") risk.push("中文重排");
  if ((ops.html || 0) > 100) risk.push("HTML 残留多");
  if ((r.emendations || []).length) risk.push("有讹字校改");
  if ((r.warnings || []).some((w) => w.includes("U+FFFD"))) risk.push("含替换字符");
  if ((r.verify || []).length) risk.push("校验失败");
  rows.push({ r, stream, ops, kinds, risk });
}

const flagged = rows.filter((x) => x.risk.length || (x.r.warnings || []).length);
let md = "# 复核清单\n\n";
md += "生成自 reports/records，共 " + rows.length + " 个文件，其中 " + flagged.length + " 个需要看一眼。\n\n";
md += "复核要点：\n";
md += "- **页码删除**：删掉的应是页码/行号/页眉，不是正文或表格单元格；\n";
md += "- **折叠重复行**：只应折叠 OCR 退化产生的连续重复，不应吃掉偈颂、叠句、表格重复值；\n";
md += "- **重排**：只应合并硬换行，不应把经与注、不同段落、表格行连在一起；\n";
md += "- **讹字校改**：每条都要有依据，可回退；\n";
md += "- 发现误伤时，在 tools/config.d/<脉络>.json 里对该书 disable 相应操作，再 --force 重跑。\n\n";

const byStream = {};
for (const x of flagged) (byStream[x.stream] ||= []).push(x);
for (const s of Object.keys(byStream).sort()) {
  md += "## " + s + "\n\n";
  for (const x of byStream[s]) {
    const r = x.r;
    md += "### `" + r.path + "`\n\n";
    md += "- 语种 " + r.lang + "（" + r.family + "），" + (r.bytes / 1024).toFixed(0) + " KB，源 " + r.srcSha256.slice(0, 12) + "\n";
    md += "- 操作：" + (Object.entries(x.ops).map(([k, v]) => k + "=" + v).join("，") || "无") + "\n";
    if (Object.keys(x.kinds).length) md += "- 删除明细（记录前 " + (r.removed || []).length + " 条 / 共 " + (r.removedTotal || 0) + " 条）：" +
      Object.entries(x.kinds).map(([k, v]) => k + "×" + v).join("，") + "\n";
    const samples = (r.removed || []).slice(0, 6);
    if (samples.length) md += "- 样例：" + samples.map((d) => "`" + (d.text || (d.from + "→" + d.to)).replace(/\n/g, "\\n").slice(0, 40) + "`").join("；") + "\n";
    if ((r.warnings || []).length) md += "- 告警：" + r.warnings.join("；") + "\n";
    if ((r.emendations || []).length) md += "- 校改：" + r.emendations.map((e) => e.id + "(" + e.from + "→" + e.to + "×" + e.count + ")").join("，") + "\n";
    if (x.risk.length) md += "- **风险：" + x.risk.join("、") + "**\n";
    md += "\n";
  }
}
fs.mkdirSync(path.dirname(OUTFILE), { recursive: true });
fs.writeFileSync(OUTFILE, md);
console.log(JSON.stringify({ files: rows.length, flagged: flagged.length, byStream: Object.fromEntries(Object.entries(byStream).map(([k, v]) => [k, v.length])) }, null, 1));
