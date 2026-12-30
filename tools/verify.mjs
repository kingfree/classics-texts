#!/usr/bin/env node
// 成品校验：覆盖完整性、校验和、不变量、路径泄露。
// 用法：node tools/verify.mjs [--src <语料根>] [--root <仓库根>]
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const argOf = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const ROOT = path.resolve(argOf("root", path.join(HERE, "..")));
const SRC = argOf("src", "") ? path.resolve(argOf("src", "")) : null;
const RECDIR = path.join(ROOT, "reports", "records");
const LOCAL_PATH = /(?<![A-Za-z0-9])[A-Za-z]:[\\/]|\\\\\d{1,3}(?:\.\d{1,3}){3}\\/;

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const recs = fs.readdirSync(RECDIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(RECDIR, f), "utf8")));

const problems = [];
let checked = 0;
let bytes = 0;
let missingSrc = 0;
const byStream = {};

for (const r of recs) {
  const out = path.join(ROOT, r.path);
  if (!fs.existsSync(out)) { problems.push({ kind: "missing_output", path: r.path }); continue; }
  const buf = fs.readFileSync(out);
  bytes += buf.length;
  checked++;
  const s = (byStream[r.path.split("/")[0]] ||= { files: 0, bytes: 0 });
  s.files++;
  s.bytes += buf.length;
  if (sha256(buf) !== r.outSha256) problems.push({ kind: "sha_mismatch", path: r.path });
  if ((r.verify || []).length) problems.push({ kind: "invariant_failed", path: r.path, detail: r.verify });
  const head = buf.subarray(0, 4096).toString("utf8");
  if (LOCAL_PATH.test(head) || LOCAL_PATH.test(buf.toString("utf8").slice(-4096))) problems.push({ kind: "local_path", path: r.path });
  if (SRC) {
    const srcFile = path.join(SRC, r.src);
    if (!fs.existsSync(srcFile)) missingSrc++;
    else if (sha256(fs.readFileSync(srcFile)) !== r.srcSha256) problems.push({ kind: "src_changed", path: r.path });
  }
}

// 源语料里是否还有没被处理的文本
let uncovered = 0;
if (SRC) {
  const seen = new Set(recs.map((r) => r.path));
  const walk = (dir, stream, rel) => {
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (!e.isDirectory()) continue;
      if (["sources", "raw", "node_modules", ".git"].includes(e.name)) continue;
      const full = path.join(dir, e.name);
      const nextRel = rel ? rel + "/" + e.name : e.name;
      if (e.name === "text") {
        for (const n of fs.readdirSync(full)) {
          if (!n.endsWith(".md") || n === "INDEX.md") continue;
          const p = stream + "/" + (rel || e.name) + "/text/" + n;
          if (!seen.has(p)) { uncovered++; problems.push({ kind: "uncovered", path: p }); }
        }
      } else walk(full, stream, nextRel);
    }
  };
  for (const e of fs.readdirSync(SRC, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (/^\d\d_/.test(e.name)) walk(path.join(SRC, e.name), e.name, "");
    else if (e.name === "老子") {
      const t = path.join(SRC, "老子", "text");
      if (fs.existsSync(t)) for (const n of fs.readdirSync(t)) {
        if (!n.endsWith(".md") || n === "INDEX.md") continue;
        const p = "01_华夏/老子/text/" + n;
        if (!seen.has(p)) { uncovered++; problems.push({ kind: "uncovered", path: p }); }
      }
    }
  }
}

const byKind = {};
for (const p of problems) byKind[p.kind] = (byKind[p.kind] || 0) + 1;
const report = {
  root: ROOT, src: SRC, records: recs.length, checked,
  totalBytes: bytes, totalMB: +(bytes / 1048576).toFixed(1),
  byStream: Object.fromEntries(Object.entries(byStream).map(([k, v]) => [k, { files: v.files, MB: +(v.bytes / 1048576).toFixed(1) }])),
  missingSrc, uncovered, problems: byKind, sample: problems.slice(0, 20),
};
console.log(JSON.stringify(report, null, 1));
if (problems.length) process.exitCode = 1;
