#!/usr/bin/env node
// 译本入库：把暂存区里写好的中译本写进文本库，并生成与清洗产物同构的记录。
//
// 用法：node tools/add-translation.mjs [--stage <暂存目录>] [--root <仓库根>] [--dry] [--replace]
//
// 暂存文件格式见 tools/translations.d/README.md。每个暂存文件对应一个译本：
// front matter 里的 sourceTextId 指向所据原文本，fileName 指定入库后的文件名。
//
// 关键约定：译本记录的 src / srcSha256 填**所据原文本**的源路径与校验和，
// 因此 verify.mjs --src 会顺带校验原文本没有被改动——这正是译本该有的不变量。
// 清洗流水线（tools/clean.mjs）只遍历源语料，不会删除或覆盖译本产物。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { splitFM, parseFM, quoteFM } from "./lib/fm.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const argOf = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const ROOT = path.resolve(argOf("root", path.join(HERE, "..")));
const STAGE = path.resolve(argOf("stage", path.join(ROOT, "..", "scripts", "tmp", "translations")));
const DRY = argv.includes("--dry");
const REPLACE = argv.includes("--replace");

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const textId = (rel) => "t" + crypto.createHash("sha1").update(rel).digest("hex").slice(0, 10);
const today = new Date().toISOString().slice(0, 10);
const LOCAL_PATH = /(?<![A-Za-z0-9])[A-Za-z]:[\\/]|\\\\\d{1,3}(?:\.\d{1,3}){3}\\/;
const CJK = /[\u3400-\u9FFF\uF900-\uFAFF]/g;

if (!fs.existsSync(STAGE)) { console.error("暂存目录不存在：" + STAGE); process.exit(1); }
const files = fs.readdirSync(STAGE).filter((f) => f.endsWith(".md")).sort();
if (!files.length) { console.log("暂存目录里没有 .md 译本：" + STAGE); process.exit(0); }

const RECDIR = path.join(ROOT, "reports", "records");
const existing = fs.existsSync(RECDIR)
  ? fs.readdirSync(RECDIR).filter((f) => f.endsWith(".json")).map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(RECDIR, f), "utf8")); } catch { return null; }
    }).filter(Boolean)
  : [];
const byTranslatedFrom = new Map();
for (const r of existing) if (r.translatedFrom) byTranslatedFrom.set(r.translatedFrom, r);

const problems = [];
const done = [];

for (const f of files) {
  const at = "暂存/" + f;
  const raw = fs.readFileSync(path.join(STAGE, f), "utf8");
  const { has, fm: fmText, body } = splitFM(raw);
  if (!has) { problems.push(at + "：缺少 front matter（首行必须是 ---）"); continue; }
  const fm = parseFM(fmText);
  const need = ["sourceTextId", "fileName", "title", "author"];
  const miss = need.filter((k) => !fm[k]);
  if (miss.length) { problems.push(at + "：front matter 缺 " + miss.join("、")); continue; }

  // 正文基本体检：必须是中文、无替换字符、无本地路径、不是空壳
  const text = body.replace(/^\n+/, "");
  const cjk = (text.match(CJK) || []).length;
  if (cjk < 50) { problems.push(at + "：正文汉字不足 50（" + cjk + "），看起来不是译本"); continue; }
  if (text.includes("\uFFFD")) { problems.push(at + "：正文含替换字符 U+FFFD"); continue; }
  if (LOCAL_PATH.test(text)) { problems.push(at + "：正文泄露了本地路径"); continue; }

  // 所据原文本
  const srcId = fm.sourceTextId;
  const srcRecPath = path.join(RECDIR, srcId + ".json");
  if (!fs.existsSync(srcRecPath)) { problems.push(at + "：找不到原文本记录 " + srcId); continue; }
  const srcRec = JSON.parse(fs.readFileSync(srcRecPath, "utf8"));
  if (srcRec.lang === "zh") { problems.push(at + "：原文本 " + srcId + " 本身已是中文，不需要译"); continue; }
  const srcFm = srcRec.fm || {};

  // 目标路径：与原文本同一本书的 text/ 目录
  if (srcRec.path.indexOf("/text/") < 0) { problems.push(at + "：原文本路径异常 " + srcRec.path); continue; }
  const bookDir = srcRec.path.split("/text/")[0];
  const fileName = fm.fileName;
  if (/[\\/]/.test(fileName) || !fileName.endsWith(".md")) { problems.push(at + "：fileName 必须是纯文件名且以 .md 结尾"); continue; }
  const relOut = bookDir + "/text/" + fileName;
  const absOut = path.join(ROOT, relOut);

  const prev = byTranslatedFrom.get(srcId);
  const clash = fs.existsSync(absOut) || (prev && prev.path === relOut);
  if (clash && !REPLACE) {
    problems.push(at + "：目标已存在 " + relOut + "（如需重译请加 --replace）");
    continue;
  }
  if (prev && prev.path !== relOut && !REPLACE) {
    problems.push(at + "：原文本 " + srcId + " 已有译本 " + prev.path + "（如需并存请改名并加 --replace）");
    continue;
  }

  // front matter
  const outFm = {
    title: fm.title,
    author: fm.author,
    edition: fm.edition || ("本库中译（据 " + (srcFm.edition || srcFm.title || srcId) + " 译出）"),
    source: "本库中译",
    url: fm.url || srcFm.url || "",
    license: fm.license || "MIT-NC 1.0（本库译本，仅限非商业用途）",
    retrieved: today,
    converter: "tools/add-translation.mjs",
    note: fm.note || ("中文；译自 " + srcId + "（" + (srcFm.title || "") + "）"),
    translated_from: srcId,
    translator: fm.translator || "本库（AI 译本）",
    cleaned: today,
    clean_ops: "",
    src_sha256: srcRec.srcSha256,
  };
  const fmOut = "---\n" + Object.entries(outFm).map(([k, v]) => k + ": " + quoteFM(v)).join("\n") + "\n---\n\n";
  const content = Buffer.from(fmOut + text, "utf8");

  const id = textId(relOut);
  const rec = {
    id,
    path: relOut,
    src: srcRec.src,
    srcSha256: srcRec.srcSha256,
    outSha256: sha256(content),
    bytes: content.length,
    lang: "zh",
    family: "cjk",
    force: [],
    ops: {},
    verify: [],
    removedTotal: 0,
    removed: [],
    emendations: [],
    warnings: [],
    notes: ["本库中译，译自 " + srcId],
    translatedFrom: srcId,
    fm: outFm,
  };

  if (!DRY) {
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, content);
    fs.mkdirSync(RECDIR, { recursive: true });
    fs.writeFileSync(path.join(RECDIR, id + ".json"), JSON.stringify(rec, null, 1));
  }
  done.push({ stage: f, id, path: relOut, bytes: content.length, cjk, from: srcId, replaced: !!clash });
}

if (problems.length) {
  console.error("译本入库有 " + problems.length + " 处问题：");
  for (const p of problems) console.error("  " + p);
  process.exit(1);
}
console.log(JSON.stringify({ dry: DRY, replace: REPLACE, stage: path.relative(process.cwd(), STAGE), added: done }, null, 1));
