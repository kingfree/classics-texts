#!/usr/bin/env node
// 由清洗记录与成品文本生成目录、许可清单与报告。
// 用法：node tools/build_catalog.mjs [--root <仓库根>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const argOf = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const ROOT = path.resolve(argOf("root", path.join(HERE, "..")));
const RECDIR = path.join(ROOT, "reports", "records");
const today = new Date().toISOString().slice(0, 10);

import crypto from "node:crypto";
import { loadEraTable, compareByEra } from "./lib/era.mjs";

// 许可归类（与站点规范一致）
export function licenseClass(lic = "") {
  const s = lic.toLowerCase();
  if (/保留权利|許可存疑|许可存疑|仅供学术参考|版權與使用條款|版权与使用条款|bhandarkar|bori/.test(s)) return "restricted";
  if (/非營利|非营利|非商业|非商業|non-?commercial|by-nc|cbeta|mit-nc/.test(s)) return "nc";
  if (/by-sa|相同方式共享|share-?alike/.test(s)) return "sa";
  if (/公有领域|公有領域|public domain|gutenberg|archive\.org|青空文庫|著作権消滅|cc0|公有/.test(s)) return "pd";
  return "restricted";
}

const HAN = /\p{Script=Han}/gu;
const WORD = /[A-Za-zÀ-ÿ']+/g;

function countText(buf) {
  const s = buf.toString("utf8");
  const body = s.replace(/^---\n[\s\S]*?\n---\n/, "");
  return { chars: (body.match(HAN) || []).length, words: (body.match(WORD) || []).length };
}

const csvEsc = (v) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const toCSV = (rows) => rows.map((r) => r.map(csvEsc).join(",")).join("\n") + "\n";

const recs = fs.readdirSync(RECDIR).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(RECDIR, f), "utf8")));
recs.sort((a, b) => a.path.localeCompare(b.path, "zh"));

const texts = [];
const books = new Map();
const streams = new Map();
let badVerify = 0;

for (const r of recs) {
  const seg = r.path.split("/");
  const stream = seg[0];
  const bookRel = seg.slice(1, -2).join("/");
  const bookId = "b" + crypto.createHash("sha1").update(stream + "/" + bookRel).digest("hex").slice(0, 10);
  const file = path.join(ROOT, r.path);
  let buf;
  try { buf = fs.readFileSync(file); } catch { console.error("缺失成品：" + r.path); continue; }
  const { chars, words } = countText(buf);
  const fm = r.fm || {};
  const lc = licenseClass(fm.license || "");
  const t = {
    id: r.id, bookId, stream, book: bookRel.split("/").pop(), bookPath: stream + "/" + bookRel,
    file: seg[seg.length - 1], path: r.path,
    title: fm.title || "", author: fm.author || "", edition: fm.edition || "",
    source: fm.source || "", url: fm.url || "", license: fm.license || "", licenseClass: lc,
    lang: r.lang, chars, words, bytes: buf.length, sha256: r.outSha256,
    ops: Object.keys(r.ops || {}), warnings: r.warnings || [],
  };
  texts.push(t);
  if (r.verify && r.verify.length) badVerify++;

  let b = books.get(bookId);
  if (!b) {
    let meta = {};
    try { meta = JSON.parse(fs.readFileSync(path.join(ROOT, stream, bookRel, "条目.json"), "utf8")); } catch { /* 无条目.json */ }
    b = {
      id: bookId, stream, path: stream + "/" + bookRel,
      title: meta.title || meta.name || bookRel.split("/").pop(),
      author: meta.author || "", era: meta.era || "", streamTitle: meta.streamTitle || "",
      texts: [], chars: 0, words: 0, langs: new Set(), licenseClasses: new Set(),
    };
    books.set(bookId, b);
  }
  b.texts.push(t.id);
  b.chars += chars;
  b.words += words;
  b.langs.add(t.lang);
  b.licenseClasses.add(lc);

  let s = streams.get(stream);
  if (!s) { s = { id: stream, title: (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, stream, bookRel, "条目.json"), "utf8")).streamTitle || stream; } catch { return stream; } })(), books: new Set(), texts: 0, chars: 0, words: 0 }; streams.set(stream, s); }
  s.books.add(bookId);
  s.texts++;
  s.chars += chars;
  s.words += words;
}

// ---------- 重复入库合并（tools/shared-texts.json） ----------
const sharedFile = path.join(ROOT, "tools", "shared-texts.json");
if (fs.existsSync(sharedFile)) {
  const shared = JSON.parse(fs.readFileSync(sharedFile, "utf8"));
  const drop = new Set();
  for (const e of shared.entries || []) for (const d of e.drop || []) drop.add(d);
  let dropped = 0;
  for (let i = texts.length - 1; i >= 0; i--) if (drop.has(texts[i].path)) { texts.splice(i, 1); dropped++; }
  // 书目聚合按合并后的文本重算
  for (const b of books.values()) { b.texts = []; b.chars = 0; b.words = 0; b.langs = new Set(); b.licenseClasses = new Set(); }
  for (const t of texts) {
    const b = books.get(t.bookId);
    if (!b) continue;
    b.texts.push(t.id); b.chars += t.chars; b.words += t.words; b.langs.add(t.lang); b.licenseClasses.add(t.licenseClass);
  }
  const byPath = new Map(texts.map((t) => [t.path, t]));
  let sharedApplied = 0;
  const sharedProblems = [];
  for (const e of shared.entries || []) {
    const kt = byPath.get(e.keep);
    if (!kt) { sharedProblems.push("shared-texts.json：keep 指向的文本不在目录里：" + e.keep); continue; }
    for (const bp of e.alsoIn || []) {
      const bid = "b" + crypto.createHash("sha1").update(bp).digest("hex").slice(0, 10);
      const b = books.get(bid);
      if (!b) { sharedProblems.push("shared-texts.json：alsoIn 书目不存在：" + bp); continue; }
      if (b.texts.includes(kt.id)) continue;
      b.texts.push(kt.id); b.chars += kt.chars; b.words += kt.words; b.langs.add(kt.lang); b.licenseClasses.add(kt.licenseClass);
      sharedApplied++;
    }
  }
  for (const b of books.values()) if (!b.texts.length) sharedProblems.push("合并后书目没有任何文本：" + b.path);
  if (sharedProblems.length) {
    console.error("重复入库合并有 " + sharedProblems.length + " 处问题，已中止：");
    for (const p of sharedProblems) console.error("  " + p);
    process.exit(1);
  }
  console.log("重复入库合并：剔除 " + dropped + " 份重复件，" + sharedApplied + " 处跨书目共享");
}

const bookList = [...books.values()].map((b) => ({ ...b, langs: [...b.langs].sort(), licenseClasses: [...b.licenseClasses].sort() }))
  .sort((a, b) => a.path.localeCompare(b.path, "zh"));

// 经典年代覆盖表：目录默认按原典成书／写定年代排序（口径见 tools/era.d/README.md）
const era = loadEraTable(path.join(ROOT, "tools", "era.d"));
const eraProblems = [...era.problems];
const knownPaths = new Set(bookList.map((b) => b.path));
for (const p of era.map.keys()) if (!knownPaths.has(p)) eraProblems.push("年代覆盖表里的 bookPath 在目录中不存在：" + p);
if (eraProblems.length) {
  console.error("年代覆盖表有 " + eraProblems.length + " 处问题，已中止：");
  for (const p of eraProblems.slice(0, 40)) console.error("  " + p);
  if (eraProblems.length > 40) console.error("  ……另有 " + (eraProblems.length - 40) + " 处");
  process.exit(1);
}
let eraCovered = 0;
for (const b of bookList) {
  const e = era.map.get(b.path);
  b.year = e ? e.year : null;
  b.yearText = e ? e.yearText : (b.era || "");
  b.yearNote = e ? e.note : "";
  b.yearConfidence = e ? e.confidence : "";
  b.yearSource = e ? e.from : "";
  if (e) eraCovered++;
}
const bookListByEra = [...bookList].sort(compareByEra);
const streamList = [...streams.values()].map((s) => ({ id: s.id, title: s.title, books: s.books.size, texts: s.texts, chars: s.chars, words: s.words }))
  .sort((a, b) => a.id.localeCompare(b.id));
const stats = {
  streams: streamList.length, books: bookList.length, texts: texts.length,
  chars: texts.reduce((a, t) => a + t.chars, 0), words: texts.reduce((a, t) => a + t.words, 0),
  bytes: texts.reduce((a, t) => a + t.bytes, 0),
};

fs.mkdirSync(path.join(ROOT, "catalog"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "catalog", "texts.json"), JSON.stringify(texts, null, 1));
fs.writeFileSync(path.join(ROOT, "catalog", "books.json"), JSON.stringify(bookList, null, 1));
fs.writeFileSync(path.join(ROOT, "catalog", "streams.json"), JSON.stringify(streamList, null, 1));

// 全局书目总表（按经典年代升序；缺年代的排在后面）
const bookRows = [["年代", "年代依据", "置信度", "脉络", "书名", "作者", "文本数", "语种", "汉字数", "英文词数", "许可类别", "目录"]];
for (const b of bookListByEra) {
  bookRows.push([
    b.year == null ? (b.yearText ? "（" + b.yearText + "）" : "（未详）") : b.yearText,
    b.yearNote, b.yearConfidence, b.stream, b.title, b.author,
    b.texts.length, b.langs.join("/"), b.chars, b.words, b.licenseClasses.join("/"), b.path,
  ]);
}
fs.writeFileSync(path.join(ROOT, "catalog", "全局书目总表.csv"), "\uFEFF" + toCSV(bookRows));
const mdRows = bookRows.map((r) => "| " + r.join(" | ") + " |");
fs.writeFileSync(path.join(ROOT, "catalog", "全局书目总表.md"),
  "# 全局书目总表（按经典年代排序）\n\n生成日期：" + today + "；共 " + bookList.length + " 部书、" + texts.length + " 种文本。\n\n" +
  "排序口径：**原典成书／写定年代**，译本年代不影响位次；层累作品取最早一层或通行成书年；年代不可考者排在末尾。\n" +
  '年代依据与置信度逐条记录在 `tools/era.d/*.csv`（口径见 `tools/era.d/README.md`）。\n\n' +
  "| " + bookRows[0].join(" | ") + " |\n|" + bookRows[0].map(() => "---").join("|") + "|\n" + mdRows.slice(1).join("\n") + "\n");

// 许可清单
const licRows = [["路径", "标题", "作者", "版本", "来源", "URL", "许可", "许可类别"]];
for (const t of texts) licRows.push([t.path, t.title, t.author, t.edition, t.source, t.url, t.license, t.licenseClass]);
fs.writeFileSync(path.join(ROOT, "catalog", "许可清单.csv"), "\uFEFF" + toCSV(licRows));

// NOTICE
const byClass = {};
for (const t of texts) (byClass[t.licenseClass] ||= []).push(t);
const className = { pd: "公有领域", nc: "非商业授权（CBETA / CC BY-NC-*）", sa: "需相同方式共享（CC BY-SA）", restricted: "许可存疑或保留权利" };
let notice = "# 许可与来源说明（NOTICE）\n\n本仓库的**整理成果、目录与脚本**以 MIT-NC 1.0 授权（见 LICENSE）。\n";
notice += "**各文本本身的权利依其原始来源而定**，逐条记录在每个文本的 front matter `license` 字段，汇总见 [catalog/许可清单.csv](catalog/许可清单.csv)。\n";
notice += "MIT-NC 不覆盖、也不改变各文本原有的许可；使用时请同时遵守下表与各文本的原始条款。\n\n";
notice += "生成日期：" + today + "；文本合计 " + texts.length + " 种。\n\n| 类别 | 文本数 | 说明 |\n|---|---:|---|\n";
for (const k of ["pd", "nc", "sa", "restricted"]) notice += "| " + className[k] + " | " + ((byClass[k] || []).length) + " | " + (k === "restricted" ? "照录并显著标注，仅供研究参考；再分发前请自行核对来源条款" : "按原条款使用，注明出处") + " |\n";
notice += "\n## 许可存疑或保留权利的文本\n\n以下文本的来源声明含保留权利、仅供学术参考或条款不明（如 Bhandarkar Oriental Research Institute 电子文本、GRETIL 巴利三藏、以及部分现代旧译）。本仓库按原样照录并如实标注，**不代表本仓库对其拥有再分发授权**。\n\n";
for (const t of byClass.restricted || []) notice += "- `" + t.path + "` — " + (t.title || "") + "（" + (t.license || "未注明") + "）\n";
fs.writeFileSync(path.join(ROOT, "NOTICE.md"), notice);

// 清洗报告
const opTotals = {};
const streamOps = {};
let warnFiles = 0;
const emendAll = [];
for (const r of recs) {
  for (const [k, v] of Object.entries(r.ops || {})) {
    opTotals[k] = (opTotals[k] || 0) + v;
    const s = (streamOps[r.path.split("/")[0]] ||= {});
    s[k] = (s[k] || 0) + v;
  }
  if ((r.warnings || []).length) warnFiles++;
  for (const e of r.emendations || []) emendAll.push({ path: r.path, ...e });
}
fs.writeFileSync(path.join(ROOT, "reports", "校改记录.jsonl"), emendAll.map((e) => JSON.stringify(e)).join("\n") + (emendAll.length ? "\n" : ""));
const opName = {
  bom: "去 BOM", eol: "统一换行", ctrl: "去控制/零宽字符", nbsp: "不换行空格转普通空格", trailingWs: "去行尾空白",
  html: "HTML 残留转文本", wiki: "维基标记消解", mojibake: "乱码修复", pageMarker: "删页码/页眉行",
  repeatCollapse: "折叠 OCR 重复行", dupHeading: "去重复标题", blankCollapse: "压缩多余空行", reflow: "硬换行重排", emend: "讹字校改",
};
let rep = "# 清洗报告\n\n生成日期：" + today + "\n\n";
rep += "## 一、规模\n\n| 脉络 | 书 | 文本 | 汉字 | 英文词 |\n|---|---:|---:|---:|---:|\n";
for (const s of streamList) rep += "| " + s.id + " | " + s.books + " | " + s.texts + " | " + s.chars.toLocaleString() + " | " + s.words.toLocaleString() + " |\n";
rep += "| **合计** | " + stats.books + " | " + stats.texts + " | " + stats.chars.toLocaleString() + " | " + stats.words.toLocaleString() + " |\n\n";
rep += "## 二、清洗操作统计\n\n| 操作 | 次数 |\n|---|---:|\n";
for (const [k, v] of Object.entries(opTotals).sort((a, b) => b[1] - a[1])) rep += "| " + (opName[k] || k) + " | " + v.toLocaleString() + " |\n";
rep += "\n## 三、校验\n\n- 不变量校验失败的文件数：**" + badVerify + "**（应为 0；每个操作前后的可见字符数与删除/替换日志逐字对账）\n";
rep += "- 带告警的文件数：" + warnFiles + "（缺 front matter 字段、含无法修复的 U+FFFD、跳过重排等）\n";
rep += "- 讹字校改条数：" + emendAll.length + "（明细见 reports/校改记录.jsonl，规则见 tools/校改表.csv）\n";
rep += "\n## 四、口径\n\n- 朗读用的「生僻字→同音字」映射只在站点朗读层使用，**不改写任何文本**。\n";
rep += "- 删除与替换全部逐条记录在 `reports/records/<textId>.json`；原文件校验和为 `srcSha256`。\n";
rep += "- 清洗是确定性的：同一源文件与同一配置重跑，产物一致。\n";
fs.writeFileSync(path.join(ROOT, "reports", "清洗报告.md"), rep);

const eraStats = {
  files: era.files.length, covered: eraCovered, missing: bookList.length - eraCovered,
  withYear: bookList.filter((b) => b.year != null).length,
  noYear: bookList.filter((b) => b.year == null).length,
  confidence: bookList.reduce((a, b) => { if (b.yearConfidence) a[b.yearConfidence] = (a[b.yearConfidence] || 0) + 1; return a; }, {}),
  range: (() => {
    const ys = bookList.filter((b) => b.year != null).map((b) => b.year);
    return ys.length ? [Math.min(...ys), Math.max(...ys)] : null;
  })(),
};
console.log(JSON.stringify({ stats, badVerify, warnFiles, emendations: emendAll.length, era: eraStats, opTotals }, null, 1));
