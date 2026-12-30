// 讹字校改表：只有 status=approved 且 confidence=high 的条目才会被自动应用。
// 每一次应用都会记录「原文 / 改正 / 依据 / 上下文」，因此可以逐条复核与回退。
// 注意：朗读用的「生僻字→同音字」映射（site/data/tts-readings.js）不属于本表，绝不改写文本。
import fs from "node:fs";
import { logFull } from "./ops.mjs";

export function parseCSV(text) {
  const rows = [];
  let row = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c === "\r") { /* skip */ }
    else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

const HEAD = ["id", "scope", "pattern", "replacement", "reason", "evidence", "confidence", "status"];

export function loadEmendTable(file) {
  if (!fs.existsSync(file)) return [];
  const rows = parseCSV(fs.readFileSync(file, "utf8"));
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim());
  if (head.join(",") !== HEAD.join(",")) throw new Error("校改表表头必须是：" + HEAD.join(","));
  return rows.slice(1).map((r) => {
    const o = {};
    HEAD.forEach((h, i) => (o[h] = (r[i] || "").trim()));
    return o;
  });
}

function scopeMatches(scope, relPath) {
  if (!scope || scope === "*") return true;
  if (!scope.includes("*")) return relPath.includes(scope);
  const re = new RegExp(scope.split("*").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*"));
  return re.test(relPath);
}

export function applyEmend(text, relPath, rows, ctx) {
  let out = text;
  for (const r of rows) {
    if (r.status !== "approved" || r.confidence !== "high") continue;
    if (!r.pattern || !scopeMatches(r.scope, relPath)) continue;
    let re;
    if (r.pattern.startsWith("/") && r.pattern.lastIndexOf("/") > 0) {
      const k = r.pattern.lastIndexOf("/");
      re = new RegExp(r.pattern.slice(1, k), r.pattern.slice(k + 1) || "g");
    } else {
      re = new RegExp(r.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    }
    let count = 0;
    let first = -1;
    out = out.replace(re, (m, ...rest) => {
      count++;
      if (first < 0) first = rest[rest.length - 2];
      logFull(ctx, m, r.replacement);
      return r.replacement;
    });
    if (count) {
      const at = Math.max(0, first - 20);
      ctx.emendations.push({
        id: r.id,
        from: r.pattern,
        to: r.replacement,
        count,
        reason: r.reason,
        evidence: r.evidence,
        context: out.slice(at, at + 60).replace(/\n/g, "\\n"),
      });
      ctx.rec.emend = (ctx.rec.emend || 0) + count;
    }
  }
  return out;
}
