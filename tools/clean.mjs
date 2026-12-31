#!/usr/bin/env node
// 经典文本清洗流水线
// 用法：node tools/clean.mjs [--src <语料根>] [--out <仓库根>] [--only <路径片段>] [--dry] [--force]
// 源语料默认是本仓库的上一级目录（工作区），输出默认是本仓库根目录。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { splitFM, parseFM, buildFM } from "./lib/fm.mjs";
import { detectLang } from "./lib/detect.mjs";
import { OPS, ORDER, visibleLen } from "./lib/ops.mjs";
import { loadEmendTable, applyEmend } from "./lib/emend.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith("--")) continue;
  const k = argv[i].slice(2);
  const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
  args[k] = v;
}
const SRC = path.resolve(args.src || path.join(HERE, "..", ".."));
const OUT = path.resolve(args.out || path.join(HERE, ".."));
const ONLY = typeof args.only === "string" ? args.only : "";
const DRY = !!args.dry;
const FORCE = !!args.force;
const CLEAN_DATE = new Date().toISOString().slice(0, 10);
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, "clean.config.json"), "utf8"));
const EMEND = loadEmendTable(path.join(HERE, "校改表.csv"));
// 分片配置与分片校改表：多个维护者各写各的文件，避免同时改同一份
for (const [dir, ext, merge] of [["config.d", ".json", (j) => CFG.books.push(...(j.books || []))], ["emend.d", ".csv", (rows) => EMEND.push(...rows)]]) {
  const d = path.join(HERE, dir);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith(ext)).sort()) {
    const p = path.join(d, f);
    if (ext === ".json") merge(JSON.parse(fs.readFileSync(p, "utf8")));
    else merge(loadEmendTable(p));
  }
}
// 重复入库合并声明：drop 里的路径不再清洗入库（内容与 keep 指向的那一份相同）
const SHARED_FILE = path.join(HERE, "shared-texts.json");
const DROP = new Set();
if (fs.existsSync(SHARED_FILE)) {
  try {
    const sh = JSON.parse(fs.readFileSync(SHARED_FILE, "utf8"));
    for (const e of sh.entries || []) for (const d of e.drop || []) DROP.add(d);
  } catch (e) { console.error("shared-texts.json 解析失败：" + e.message); process.exit(1); }
}
const SKIP_DIRS = new Set(["sources", "raw", "node_modules", ".git", "build", "dist"]);
const META_FILES = new Set(["catalog.json", "catalog.csv", "书目总表.md", "条目.json"]);

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const textId = (rel) => "t" + crypto.createHash("sha1").update(rel).digest("hex").slice(0, 10);
const toSlash = (p) => p.split(path.sep).join("/");

function findBooks(src) {
  const books = [];
  const walk = (dir, stream, rel) => {
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (!e.isDirectory() || SKIP_DIRS.has(e.name)) continue;
      const full = path.join(dir, e.name);
      const nextRel = rel ? rel + "/" + e.name : e.name;
      if (e.name === "text") books.push({ stream, rel: rel || e.name, dir: path.dirname(full), textDir: full });
      else walk(full, stream, nextRel);
    }
  };
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (/^\d\d_/.test(e.name)) walk(path.join(src, e.name), e.name, "");
    else if (e.name === "老子") {
      const t = path.join(src, "老子", "text");
      if (fs.existsSync(t)) books.push({ stream: "01_华夏", rel: "老子", dir: path.join(src, "老子"), textDir: t });
    }
  }
  return books;
}

function bookConfig(relOut) {
  const disable = new Set(CFG.defaults?.disable || []);
  const force = new Set(CFG.defaults?.force || []);
  const notes = [];
  for (const b of CFG.books || []) {
    if (!relOut.includes(b.match)) continue;
    for (const op of b.disable || []) disable.add(op);
    // force：撤销引擎的保守保护（例如已逐行核对过、确认可以重排的印度系转写散文）
    for (const op of b.force || []) force.add(op);
    if (b.note) notes.push(b.note);
  }
  return { disable, force, notes };
}

function cleanFile(srcFile, outFile, relOut) {
  const raw = fs.readFileSync(srcFile);
  const srcSha = sha256(raw);
  const id = textId(relOut);
  const recFile = path.join(OUT, "reports", "records", id + ".json");
  if (!FORCE && fs.existsSync(recFile) && fs.existsSync(outFile)) {
    try {
      const old = JSON.parse(fs.readFileSync(recFile, "utf8"));
      if (old.srcSha256 === srcSha && old.path === relOut) return { skipped: true, id, relOut };
    } catch { /* 记录损坏则重做 */ }
  }

  let text = raw.toString("utf8");
  const { has, fm, body } = splitFM(text);
  const meta = has ? parseFM(fm) : {};
  const { lang, family } = detectLang(body);
  const { disable, force, notes } = bookConfig(relOut);
  const ctx = { lang, family, force, rec: {}, removed: [], warnings: [], emendations: [], full: [] };
  let t = body;
  const verify = [];
  // 不变量校验：每个操作前后「可见字符数」的变化，必须与该操作记录下来的删除/替换逐字对账
  const runOp = (name, fn) => {
    const i0 = ctx.full.length;
    const next = fn();
    if (ctx.rec[name] === undefined) { t = next; return; }
    const before = visibleLen(t);
    const after = visibleLen(next);
    let expected = 0;
    for (let i = i0; i < ctx.full.length; i++) {
      const e = ctx.full[i];
      expected += visibleLen(e.before) - (e.after === null ? 0 : visibleLen(e.after));
    }
    if (!ctx.fullOverflow && before - after !== expected) verify.push({ op: name, before, after, expected, delta: before - after });
    t = next;
  };
  for (const op of ORDER) {
    if (disable.has(op)) continue;
    runOp(op, () => OPS[op](t, ctx));
  }
  if (!disable.has("emend")) runOp("emend", () => applyEmend(t, relOut, EMEND, ctx));
  if (verify.length) ctx.warnings.push("不变量校验失败：" + JSON.stringify(verify));
  if (!has) ctx.warnings.push("原文件缺少 front matter");
  for (const k of ["title", "license", "source", "url"]) if (!meta[k]) ctx.warnings.push("front matter 缺字段：" + k);
  if (t.includes("\ufffd")) ctx.warnings.push("含无法修复的替换字符 U+FFFD：" + (t.match(/\ufffd/g) || []).length + " 处");
  if (!t.endsWith("\n")) t += "\n";

  const extra = { cleaned: CLEAN_DATE, clean_ops: Object.keys(ctx.rec).join(","), src_sha256: srcSha };
  // front matter 里的本机路径同样脱敏（note 常写「据 Z 盘某文件转换」）
  const final = buildFM(has ? sanitizeStr(fm) : "", extra) + t;
  const outBuf = Buffer.from(final, "utf8");
  if (!DRY) {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, outBuf);
  }
  const rec = {
    id, path: relOut, src: toSlash(path.relative(SRC, srcFile)),
    srcSha256: srcSha, outSha256: sha256(outBuf), bytes: outBuf.length,
    lang, family, force: [...force], ops: ctx.rec, verify, removedTotal: ctx.removed.length, removed: ctx.removed,
    emendations: ctx.emendations, warnings: ctx.warnings, notes, fm: meta,
  };
  if (!DRY) {
    fs.mkdirSync(path.dirname(recFile), { recursive: true });
    fs.writeFileSync(recFile, JSON.stringify(rec));
  }
  return { skipped: false, id, relOut, rec };
}

// 随书元数据里常带本机/网络盘路径，开源前一律脱敏
// 盘符前不能是字母，否则会把 https:// 里的 s:/ 误判成盘符
const LOCAL_PATH = /(?<![A-Za-z0-9])[A-Za-z]:[\\/][^\s"',;；，、。（(）)】\]》|【「]*|\\\\\d{1,3}(?:\.\d{1,3}){3}\\[^\s"',;；，、。（(）)】\]》|【「]*/g;
function sanitizeStr(s) {
  return s.replace(LOCAL_PATH, "（本地源件，未随库发布）");
}
function sanitize(buf) {
  const s = buf.toString("utf8");
  const out = sanitizeStr(s);
  return out === s ? buf : Buffer.from(out, "utf8");
}

function copyMeta(book, outBookDir) {
  let n = 0;
  for (const name of META_FILES) {
    const src = path.join(book.dir, name);
    if (!fs.existsSync(src)) continue;
    let data = fs.readFileSync(src);
    if (name === "条目.json") {
      try {
        const j = JSON.parse(data.toString("utf8"));
        delete j.sourcesPath;
        data = Buffer.from(JSON.stringify(j, null, 1) + "\n", "utf8");
      } catch { /* 原样复制 */ }
    }
    data = sanitize(data);
    if (!DRY) {
      fs.mkdirSync(outBookDir, { recursive: true });
      fs.writeFileSync(path.join(outBookDir, name), data);
    }
    n++;
  }
  const idx = path.join(book.textDir, "INDEX.md");
  if (fs.existsSync(idx) && !DRY) {
    let txt = fs.readFileSync(idx).toString("utf8");
    // 合并声明里属于本书的重复件：从索引里去掉对应行，并把「共 N 个」改成合并后的数量
    const prefix = book.stream + "/" + book.rel + "/text/";
    let removed = 0;
    for (const d of DROP) {
      if (!d.startsWith(prefix)) continue;
      const base = d.slice(prefix.length);
      const lines = txt.split(/\r?\n/);
      const kept = lines.filter((l) => !l.includes(base));
      removed += lines.length - kept.length;
      txt = kept.join("\n");
    }
    if (removed) {
      txt = txt.replace(/共 (\d+) 个 Markdown 文本/, (m, n) => "共 " + (Number(n) - removed) + " 个 Markdown 文本");
      if (!txt.endsWith("\n")) txt += "\n";
    }
    fs.mkdirSync(path.join(outBookDir, "text"), { recursive: true });
    fs.writeFileSync(path.join(outBookDir, "text", "INDEX.md"), sanitize(Buffer.from(txt, "utf8")));
  }
  return n;
}

const books = findBooks(SRC);
let files = 0, skipped = 0, changed = 0, metaCopied = 0, droppedFiles = 0;
const t0 = Date.now();
const perStream = {};
for (const book of books) {
  const outBookDir = path.join(OUT, book.stream, ...book.rel.split("/"));
  let names;
  try { names = fs.readdirSync(book.textDir); } catch { continue; }
  const md = names.filter((n) => n.endsWith(".md") && n !== "INDEX.md").sort();
  if (!md.length) continue;
  if (ONLY && !toSlash(path.relative(OUT, outBookDir)).includes(ONLY) && !md.some((n) => (book.stream + "/" + book.rel + "/text/" + n).includes(ONLY))) continue;
  metaCopied += copyMeta(book, outBookDir);
  for (const name of md) {
    const relOut = book.stream + "/" + book.rel + "/text/" + name;
    if (DROP.has(relOut)) {
      // 合并声明里的重复件：不再入库，并清掉历史遗留的成品与记录
      if (!DRY) {
        try { fs.unlinkSync(path.join(outBookDir, "text", name)); } catch { /* 本来就没有 */ }
        try { fs.unlinkSync(path.join(OUT, "reports", "records", textId(relOut) + ".json")); } catch { /* 本来就没有 */ }
      }
      droppedFiles++;
      continue;
    }
    const r = cleanFile(path.join(book.textDir, name), path.join(outBookDir, "text", name), relOut);
    files++;
    if (r.skipped) { skipped++; continue; }
    changed++;
    const s = (perStream[book.stream] ||= { files: 0, ops: {} });
    s.files++;
    for (const [k, v] of Object.entries(r.rec.ops)) s.ops[k] = (s.ops[k] || 0) + v;
    if (DRY) console.log("DRY", relOut, JSON.stringify(r.rec.ops), r.rec.warnings.join(" | "));
  }
}
console.log(JSON.stringify({
  src: SRC, out: OUT, only: ONLY || null, dry: DRY,
  books: books.length, files, changed, skipped, metaCopied, dropped: droppedFiles,
  seconds: ((Date.now() - t0) / 1000).toFixed(1), perStream,
}, null, 1));
