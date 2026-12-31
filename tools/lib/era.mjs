// 经典年代覆盖表：目录默认按「原典成书／写定年代」排序。
// 口径与列定义见 tools/era.d/README.md。覆盖表按 bookPath 覆盖，不改动原始语料。
import fs from "node:fs";
import path from "node:path";
import { parseCSV } from "./emend.mjs";

export const ERA_HEAD = ["bookPath", "year", "yearText", "note", "confidence"];
const CONF = new Set(["high", "medium", "low"]);

/** 读取 tools/era.d/*.csv，返回 { map, problems }。problems 非空时调用方应中止。 */
export function loadEraTable(dir) {
  const map = new Map();
  const problems = [];
  const seen = new Map();
  if (!fs.existsSync(dir)) return { map, problems, files: [] };
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".csv")).sort();
  for (const f of files) {
    const raw = fs.readFileSync(path.join(dir, f), "utf8").replace(/^\uFEFF/, "");
    const rows = parseCSV(raw);
    if (!rows.length) { problems.push(f + "：空文件"); continue; }
    const head = rows[0].map((h) => h.trim());
    if (head.join(",") !== ERA_HEAD.join(",")) {
      problems.push(f + "：表头必须是 " + ERA_HEAD.join(","));
      continue;
    }
    rows.slice(1).forEach((r, i) => {
      const line = i + 2;
      const o = {};
      ERA_HEAD.forEach((h, k) => (o[h] = (r[k] || "").trim()));
      const at = f + ":" + line;
      if (!o.bookPath) { problems.push(at + "：bookPath 为空"); return; }
      if (seen.has(o.bookPath)) { problems.push(at + "：bookPath 与 " + seen.get(o.bookPath) + " 重复"); return; }
      seen.set(o.bookPath, at);
      let year = null;
      if (o.year !== "") {
        if (!/^-?\d+$/.test(o.year)) { problems.push(at + "：year 必须是整数或留空（" + o.year + "）"); return; }
        year = parseInt(o.year, 10);
      }
      if (!CONF.has(o.confidence)) { problems.push(at + "：confidence 必须是 high/medium/low（" + o.confidence + "）"); return; }
      if (year === null && !o.yearText) { problems.push(at + "：year 为空时 yearText 必填"); return; }
      map.set(o.bookPath, { year, yearText: o.yearText, note: o.note, confidence: o.confidence, from: f });
    });
  }
  return { map, problems, files };
}

/** 排序比较器：有年代的在前按年代升序，缺年代的按 yearText 与书名排在后面。 */
export function compareByEra(a, b) {
  const ay = a.year == null, by = b.year == null;
  if (ay !== by) return ay ? 1 : -1;
  if (!ay && a.year !== b.year) return a.year - b.year;
  const at = a.yearText || "", bt = b.yearText || "";
  if (at !== bt) return at.localeCompare(bt, "zh");
  return String(a.title || "").localeCompare(String(b.title || ""), "zh");
}
