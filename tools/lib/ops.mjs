// 清洗操作集。每个操作签名 (text, ctx) => text，并把统计写进 ctx.rec[op]。
// ctx = { lang, family, rec, removed:[], warnings:[] }
// 原则：除「页码行删除」「重排」「讹字校改」外，其余操作都不改变可见文字。

const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF\u00AD\u2060]/g;
// 「可见字符」= 去掉空白、控制符、零宽与不换行空格后的字符，用于逐操作对账
const VISIBLE = /[^\s\u0000-\u001F\u007F\u200B-\u200D\uFEFF\u00AD\u2060\u00A0\u202F\u2009]/g;
const FULL_CAP = 400000;

export function visibleLen(s) {
  const m = s.match(VISIBLE);
  return m ? m.length : 0;
}

// 记录一次「替换/删除」的完整前后文，供不变量校验使用
export function logFull(ctx, before, after) {
  if (ctx.full.length < FULL_CAP) ctx.full.push({ before, after });
  else ctx.fullOverflow = true;
}
const NBSP = /[\u00A0\u202F\u2009]/g;

export function bom(text, ctx) {
  if (text.charCodeAt(0) === 0xfeff) { ctx.rec.bom = 1; return text.slice(1); }
  return text;
}

export function eol(text, ctx) {
  const n = (text.match(/\r\n?/g) || []).length;
  if (!n) return text;
  ctx.rec.eol = n;
  return text.replace(/\r\n?/g, "\n");
}

export function ctrl(text, ctx) {
  const m = text.match(CTRL);
  if (!m) return text;
  ctx.rec.ctrl = m.length;
  return text.replace(CTRL, "");
}

export function nbsp(text, ctx) {
  const m = text.match(NBSP);
  if (!m) return text;
  ctx.rec.nbsp = m.length;
  return text.replace(NBSP, " ");
}

export function trailingWs(text, ctx) {
  let n = 0;
  const out = text.replace(/[ \t\u3000]+$/gm, () => { n++; return ""; });
  if (n) ctx.rec.trailingWs = n;
  return out;
}

export function blankCollapse(text, ctx) {
  let n = 0;
  const out = text.replace(/\n{3,}/g, () => { n++; return "\n\n"; });
  if (n) ctx.rec.blankCollapse = n;
  return out;
}

// ── HTML 残留 ────────────────────────────────────────────────
// 标签名后必须是空白、/ 或 >。原先用 \b，而 JS 的 \b 只认 ASCII 词字符，
// 于是 <iṣe …>、<bṛhaspatir …>、<Tr-i …> 这类尖括号引文会被整段当标签删掉。
const TAG_NAMES = "span|small|sup|sub|br|hr|div|p|td|th|tr|table|tbody|thead|tfoot|a|img|i|b|em|strong|font|center|ref|poem|pages|noinclude|includeonly|onlyinclude|nowiki|math|score|chem|gallery|section|ul|ol|li|blockquote|pre|code|h[1-6]|caption|col|colgroup|figure|figcaption|abbr|meta|link|script|style|rb|rt|rp|ruby|u|s";
const TAG = new RegExp("<\\/?(?:" + TAG_NAMES + ")(?=[\\s/>])[^>\\n]{0,200}>", "gi");
const COMMENT = /<!--[\s\S]{0,300}?-->/g;
const ENT = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export function html(text, ctx) {
  if (!/<\/?[a-zA-Z]/.test(text) && !text.includes("<!--") && !/&(?:nbsp|amp|lt|gt|quot|apos|#\d{2,5}|#x[0-9a-fA-F]{2,4});/.test(text)) return text;
  let n = 0;
  const rep = (m, to) => { n++; logFull(ctx, m, to); return to; };
  // <br> 在 markdown 表格行内不能换成换行（会把表格拆成残片），改为空格
  let out = text.split("\n").map((line) => {
    if (!/<br\s*\/?>/i.test(line)) return line;
    const tableRow = /^\s*\|/.test(line);
    return line.replace(/<br\s*\/?>/gi, (m) => rep(m, tableRow ? " " : "\n"));
  }).join("\n");
  out = out.replace(/<\/(?:p|div|tr|table|h[1-6]|li|blockquote)\s*>/gi, (m) => rep(m, "\n"));
  out = out.replace(COMMENT, (m) => rep(m, ""));
  out = out.replace(TAG, (m) => rep(m, ""));
  out = out.replace(/&(nbsp|amp|lt|gt|quot|apos|#\d{2,5}|#x[0-9a-fA-F]{2,4});/g, (m, e) => {
    if (ENT[e]) return rep(m, ENT[e]);
    const code = e[0] === "#" ? (e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : NaN;
    return Number.isFinite(code) && code > 0 ? rep(m, String.fromCodePoint(code)) : m;
  });
  if (n) ctx.rec.html = n;
  return out;
}

// ── 维基标记残留 ─────────────────────────────────────────────
export function wiki(text, ctx) {
  let n = 0;
  const rep = (m, to) => { n++; logFull(ctx, m, to); return to; };
  let out = text.replace(/'{3}([^\n']{1,300}?)'{3}/g, (m, a) => rep(m, "**" + a + "**"));
  out = out.replace(/'{2}([^\n']{1,300}?)'{2}/g, (m, a) => rep(m, "*" + a + "*"));
  out = out.replace(/\[\[([^\]\n|]{1,120})\|([^\]\n]{1,120})\]\]/g, (m, a, b) => rep(m, b));
  out = out.replace(/\[\[([^\]\n|]{1,120})\]\]/g, (m, a) => rep(m, a));
  if (n) ctx.rec.wiki = n;
  return out;
}

// ── 乱码修复（UTF-8 字节被当作 Latin-1/CP1252 读入）──────────
const CP1252_REV = {
  "\u20AC": 0x80, "\u201A": 0x82, "\u0192": 0x83, "\u201E": 0x84, "\u2026": 0x85, "\u2020": 0x86, "\u2021": 0x87,
  "\u02C6": 0x88, "\u2030": 0x89, "\u0160": 0x8a, "\u2039": 0x8b, "\u0152": 0x8c, "\u017D": 0x8e, "\u2018": 0x91,
  "\u2019": 0x92, "\u201C": 0x93, "\u201D": 0x94, "\u2022": 0x95, "\u2013": 0x96, "\u2014": 0x97, "\u02DC": 0x98,
  "\u2122": 0x99, "\u0161": 0x9a, "\u203A": 0x9b, "\u0153": 0x9c, "\u017E": 0x9e, "\u0178": 0x9f,
};
const HIGH = new RegExp("[\u0080-\u00FF" + Object.keys(CP1252_REV).join("") + "]{2,}", "g");

function byteOf(ch) {
  const c = ch.charCodeAt(0);
  if (c <= 0xff) return c;
  const b = CP1252_REV[ch];
  return b === undefined ? -1 : b;
}

// 解码结果必须是「本文可能出现的字符」：Latin-1、拉丁扩展 A、拉丁扩展附加、通用标点总是允许；
// 希腊、西里尔、希伯来、阿拉伯、天城文、CJK、假名、谚文则要求该文字系统已出现在本文件里，
// 或本次解码出至少 2 个该系统字符。否则宁可保留原样——
// 误修会销毁真实正文（德语 ß“ 会被改成西非书面文字 ߓ、Æ” 改成 Ɣ），而拒绝修复只是保留原样。
const MOJI_SCRIPTS = [
  ["greek", 0x0370, 0x03ff], ["cyrillic", 0x0400, 0x04ff], ["hebrew", 0x0590, 0x05ff],
  ["arabic", 0x0600, 0x06ff], ["devanagari", 0x0900, 0x097f],
  ["cjk", 0x3000, 0x303f], ["cjk", 0x4e00, 0x9fff], ["cjk", 0xff00, 0xffef],
  ["kana", 0x3040, 0x30ff], ["hangul", 0xac00, 0xd7af],
];
const SCRIPT_TEST = {
  greek: /[\u0370-\u03FF]/, cyrillic: /[\u0400-\u04FF]/, hebrew: /[\u0590-\u05FF]/,
  arabic: /[\u0600-\u06FF]/, devanagari: /[\u0900-\u097F]/,
  cjk: /[\u3000-\u303F\u4E00-\u9FFF\uFF00-\uFFEF]/, kana: /[\u3040-\u30FF]/, hangul: /[\uAC00-\uD7AF]/,
};

function plausibleMojibake(dec, present) {
  const counts = {};
  for (const ch of dec) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x00a0 && cp <= 0x017f) continue;
    if (cp >= 0x1e00 && cp <= 0x1eff) continue;
    if (cp >= 0x2000 && cp <= 0x206f) continue;
    let hit = null;
    for (const [name, a, b] of MOJI_SCRIPTS) if (cp >= a && cp <= b) { hit = name; break; }
    if (!hit) return false;
    counts[hit] = (counts[hit] || 0) + 1;
  }
  for (const [name, n] of Object.entries(counts)) if (!present[name] && n < 2) return false;
  return true;
}

export function mojibake(text, ctx) {
  let n = 0;
  const present = {};
  for (const [k, re] of Object.entries(SCRIPT_TEST)) present[k] = re.test(text);
  const skipped = [];
  const out = text.replace(HIGH, (m) => {
    const bytes = [];
    for (const ch of m) { const b = byteOf(ch); if (b < 0) return m; bytes.push(b); }
    const dec = Buffer.from(bytes).toString("utf8");
    if (dec === m || dec.includes("\ufffd")) return m;
    if (!plausibleMojibake(dec, present)) { if (skipped.length < 5) skipped.push(m + "→" + dec); return m; }
    n++;
    logFull(ctx, m, dec);
    if (ctx.removed.length < 200) ctx.removed.push({ kind: "mojibake", from: m, to: dec });
    return dec;
  });
  if (skipped.length) ctx.warnings.push("mojibake 疑似误修已跳过（保留原样）：" + skipped.join("、"));
  if (n) ctx.rec.mojibake = n;
  return out;
}

// ── 页码/页眉行 ──────────────────────────────────────────────
const PAGE_STRONG = [
  /^[-–—]{1,2}\s*\d{1,4}\s*[-–—]{1,2}$/,
  /^\[\s*\d{1,4}\s*\]$/,
  /^（\s*\d{1,4}\s*）$/,
  /^第\s*[0-9一二三四五六七八九十百千]+\s*[页頁葉叶]$/,
  /^(?:Seite|Page|PAGE|S\.|p\.|pp\.|Pag\.?|Pág\.?)\s*[IVXLCDM0-9]+\s*$/,
];
const PAGE_BARE = /^\d{1,4}$/;
const PAGE_ROMAN = /^[IVXLCDM]{1,7}$/;
const PAGE_LABEL = /^(?:Seite|Page|PAGE)$/;
const NUMERICISH = /^[\d\s.,;:IVXLCDM()（）\[\]—–-]+$/;

function isProse(line, family) {
  const t = line.trim();
  const min = family === "cjk" ? 15 : 40;
  return t.length >= min && !NUMERICISH.test(t);
}

export function pageMarker(text, ctx) {
  const lines = text.split("\n");
  const idx = [];
  for (let i = 0; i < lines.length; i++) if (lines[i].trim() !== "") idx.push(i);
  if (idx.length < 30) return text;

  const kind = new Map();
  let labels = 0;
  for (const i of idx) {
    const t = lines[i].trim();
    if (PAGE_STRONG.some((re) => re.test(t))) kind.set(i, "strong");
    else if (PAGE_LABEL.test(t)) { kind.set(i, "label"); labels++; }
    else if (PAGE_BARE.test(t)) kind.set(i, "bare");
    else if (PAGE_ROMAN.test(t)) kind.set(i, "roman");
  }
  const cand = [...kind.keys()];
  if (cand.length < 3) return text;
  if (cand.length / idx.length > 0.25) { ctx.warnings.push("页码候选占比过高，跳过"); return text; }

  // 「Seite」+ 罗马数字 成对
  for (let k = 0; k < idx.length - 1; k++) {
    const i = idx[k], j = idx[k + 1];
    if (kind.get(i) === "label" && (kind.get(j) === "roman" || kind.get(j) === "bare")) { kind.set(i, "strong"); kind.set(j, "strong"); }
  }
  if (labels === 0) for (const [i, k] of kind) if (k === "roman") kind.delete(i);

  // 裸数字必须是「页码式」的单调递增序列；否则多半是表格或编号，一律保护
  const bares = cand.filter((i) => kind.get(i) === "bare").map((i) => Number(lines[i].trim()));
  if (bares.length >= 3) {
    let ok = 0;
    for (let k = 1; k < bares.length; k++) if (bares[k] >= bares[k - 1]) ok++;
    if (ok / (bares.length - 1) < 0.8) for (const [i, k] of [...kind]) if (k === "bare" || k === "roman") kind.delete(i);
  }

  // 上下文闸门：裸数字/罗马数字必须夹在正文行之间，且不在数字密集区（目录、表格）
  const pos = new Map(idx.map((v, k) => [v, k]));
  const drop = new Set();
  for (const i of cand) {
    const k = kind.get(i);
    if (!k) continue;
    const p = pos.get(i);
    const prev = p > 0 ? lines[idx[p - 1]] : "";
    const next = p < idx.length - 1 ? lines[idx[p + 1]] : "";
    let win = 0;
    for (let q = Math.max(0, p - 2); q <= Math.min(idx.length - 1, p + 2); q++) if (kind.has(idx[q])) win++;
    if (win >= 3) continue;
    if (k === "strong") { drop.add(i); continue; }
    if (!isProse(prev, ctx.family) || !isProse(next, ctx.family)) continue;
    drop.add(i);
  }
  if (drop.size < 3) return text;

  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (drop.has(i)) {
      logFull(ctx, lines[i], null);
      if (ctx.removed.length < 200) ctx.removed.push({ kind: "page", line: i + 1, text: lines[i].trim().slice(0, 60) });
      continue;
    }
    out.push(lines[i]);
  }
  ctx.rec.pageMarker = drop.size;
  return out.join("\n");
}

// ── OCR 退化：连续重复行、页眉反复出现 ───────────────────────
const HEADERISH = /四庫全書|四库全书|欽定|钦定|文淵閣|文渊阁|全書卷|卷[一二三四五六七八九十百千0-9]+$/;

export function repeatCollapse(text, ctx) {
  const lines = text.split("\n");
  const out = [];
  let i = 0;
  let n = 0;
  while (i < lines.length) {
    let j = i + 1;
    if (lines[i].trim() !== "") while (j < lines.length && lines[j] === lines[i]) j++;
    const run = j - i;
    const cell = lines[i].trim();
    // 只折叠「像句子」的重复行：表格单元格、孤立数字等短行一律不动
    if (run >= 4 && cell !== "" && cell.length >= (ctx.family === "cjk" ? 20 : 40) && !NUMERICISH.test(cell)) {
      out.push(lines[i]);
      for (let k = 0; k < run - 1; k++) logFull(ctx, lines[i], null);
      if (ctx.removed.length < 200) ctx.removed.push({ kind: "repeat", line: i + 1, text: lines[i].trim().slice(0, 60), count: run - 1 });
      n += run - 1;
    } else {
      for (let k = i; k < j; k++) out.push(lines[k]);
    }
    i = j;
  }
  const freq = new Map();
  let nonEmpty = 0;
  for (const l of out) { const t = l.trim(); if (!t) continue; nonEmpty++; if (t.length <= 40) freq.set(t, (freq.get(t) || 0) + 1); }
  const kill = new Set();
  for (const [t, c] of freq) if (c >= 5 && c / nonEmpty >= 0.02 && HEADERISH.test(t)) kill.add(t);
  let res = out;
  if (kill.size) {
    res = [];
    for (const l of out) {
      const t = l.trim();
      if (kill.has(t)) {
        logFull(ctx, l, null);
        if (ctx.removed.length < 200) ctx.removed.push({ kind: "header", text: t.slice(0, 60) });
        n++;
        continue;
      }
      res.push(l);
    }
  }
  if (n) ctx.rec.repeatCollapse = n;
  return res.join("\n");
}

// ── 重复标题（转换时标题被写了两遍）────────────────────────
export function dupHeading(text, ctx) {
  const lines = text.split("\n");
  const out = [];
  let lastH = "";
  let n = 0;
  for (const line of lines) {
    if (/^#{1,6}\s+\S/.test(line)) {
      if (line === lastH) { logFull(ctx, line, null); n++; continue; }
      lastH = line;
    } else if (line.trim() !== "") lastH = "";
    out.push(line);
  }
  if (n) ctx.rec.dupHeading = n;
  return out.join("\n");
}

// ── 硬换行重排 ───────────────────────────────────────────────
function joinLatin(a, b, ctx) {
  const A = a.replace(/\s+$/, "");
  const B = b.replace(/^\s+/, "");
  if (/[A-Za-zÀ-ÿ]-$/.test(A)) {
    // 行末断词连字符：接小写则视为断词，删连字符（必须记账，否则校验会报警）
    if (/^[a-zà-ÿ]/.test(B)) { logFull(ctx, "-", ""); return A.slice(0, -1) + B; }
    return A + B;
  }
  return A + " " + B;
}

function joinCJK(a, b) {
  const A = a.replace(/\s+$/, "");
  const B = b.replace(/^\s+/, "");
  if (/[A-Za-z0-9]$/.test(A) && /^[A-Za-z0-9]/.test(B)) return A + " " + B;
  return A + B;
}

// 表格单元格 / 孤立短行：压平的年表、目录、诗行都靠它保护
const CELLISH = /^[\d\s.,;:IVXLCDM()（）\[\]—–-]+$|^[一二三四五六七八九十百千廿卅卌〇]+$/;
function isCell(line, family) {
  const t = line.trim();
  if (t === "") return false;
  if (CELLISH.test(t)) return true;
  return t.length <= (family === "cjk" ? 6 : 2);
}

function shouldBreak(prev, cur, family, median, prevRaw) {
  if (isCell(prev, family) || isCell(cur, family)) return true;
  if (prev.includes("|") || cur.includes("|")) return true;
  if (/\S[ \t]{3,}\S/.test(prev) || /\S[ \t]{3,}\S/.test(cur)) return true;
  if (/^\s{2,}\S/.test(cur)) return true;
  if (family === "cjk") {
    const p = prev.trim();
    if (/[。！？…]$/.test(p)) return true;
    // 夹注边界：上一行以注号收尾、下一行又起注号，视为注文另起
    if (/[〉）〕」』】]$/.test(p) && /^[〈（〔「『【]/.test(cur.trim())) return true;
    return false;
  }
  const p = prev.trim();
  const c = cur.trim();
  // 短行 + 大写（或偈号）起头的续行：偈颂/诗行（GRETIL 巴利 gāthā、Griffith 诗体英译）的典型形态。
  // 散文硬换行的续行绝大多数小写开头，故此规则几乎只命中诗行；命中时保留原行结构，不丢字。
  // 长度要看「上一条原始行」prevRaw：prev 是已累积的段落，越合越长，用它判断会随合并失效。
  const pr = (prevRaw ?? prev).trim();
  const capNext = /^(?:\d+\s+)?[A-ZÄÖÜÀÂÉÈÊËÎÏÔÙÛÇ\u0410-\u042F\u0401"“'‘(\[]/.test(c);
  if (!/[.!?:;]["'”’)\]]*$/.test(p)) {
    if (capNext && pr.length <= 62 && c.length <= 72) return true;
    return false;
  }
  if (/^[A-ZÄÖÜÀÂÉÈÊËÎÏÔÙÛÇ\u0410-\u042F\u0401"“(\[]/.test(cur)) return true;
  return prev.length < median * 0.85;
}

export function reflow(text, ctx) {
  if (ctx.family === "other") return text;
  const lines = text.split("\n");
  const lens = [];
  let nonEmpty = 0;
  let term = 0;
  for (const l of lines) {
    if (l.trim() === "" || /^#{1,6}\s/.test(l)) continue;
    nonEmpty++;
    lens.push(l.length);
    const t = l.trim();
    const hit = ctx.family === "cjk" ? /[。！？；：…』」”）】〕》]$/.test(t) : /[.!?:;]["'”’»)\]]*$/.test(t);
    if (hit) term++;
  }
  if (nonEmpty < 20) return text;
  let cellLines = 0;
  for (const l of lines) if (l.trim() !== "" && isCell(l, ctx.family)) cellLines++;
  if (cellLines / nonEmpty > 0.4) { ctx.warnings.push("表格/短行占比过高，跳过重排"); return text; }
  lens.sort((a, b) => a - b);
  const median = lens[Math.floor(lens.length / 2)];
  const ratio = term / nonEmpty;
  const limit = ctx.family === "cjk" ? 60 : 100;
  if (median > limit || ratio > 0.6) return text;
  // 近乎无标点的文本（如四库本白文），硬换行本身就是唯一的结构，不能合并
  // 拉丁家族要分开看：硬换行散文（追忆似水年华、孔德、有闲阶级论…）句末标点极少落在行尾，
  // ratio 同样很低，但必须重排；真正不能合并的是印度系转写（IAST 梵文/巴利文），行结构即偈颂/句读。
  if (ctx.family === "latin") {
    if (!ctx.force?.has("reflow")) {
      const latinLetters = (text.match(/\p{Script=Latin}/gu) || []).length;
      const indicMarks = (text.match(/[āīūṛṝḷḹṃṅṇṣśṭḍḥṟĀĪŪṚṜḶḸṂṆṢŚṬḌḤ]/g) || []).length;
      const indicShare = latinLetters ? indicMarks / latinLetters : 0;
      // 实测：40 个印度系转写 indicShare 13.1%~20.1%，54 个硬换行散文一律 0.0%
      if (indicShare > 0.05) { ctx.warnings.push("印度系转写（IAST），保留原硬换行"); return text; }
      if (ratio < 0.02) { ctx.warnings.push("近乎无标点，保留原硬换行"); return text; }
    }
  } else if (ratio < 0.08) { ctx.warnings.push("近乎无标点，保留原硬换行"); return text; }

  // 韵文保护：诗行不能连成散文
  if (ctx.family === "latin") {
    // 硬换行散文的续行多以小写开头；韵文的行几乎都以大写开头
    let cont = 0;
    let tot = 0;
    let prevBlank = true;
    for (const l of lines) {
      const t = l.trim();
      if (t === "") { prevBlank = true; continue; }
      if (!prevBlank) { tot++; if (/^[a-zà-ÿ\u0430-\u044F\u0451]/.test(t)) cont++; }
      prevBlank = false;
    }
    if (tot >= 20 && cont / tot < 0.25) { ctx.warnings.push("疑似韵文（续行几乎都以大写开头），保留原行结构"); return text; }
  } else if (ctx.family === "cjk" && median <= 20) {
    ctx.warnings.push("行长过短，疑似韵文，保留原行结构");
    return text;
  }

  const out = [];
  let block = [];
  let joins = 0;
  const flush = () => {
    if (!block.length) return;
    const cellish = block.filter((l) => isCell(l, ctx.family)).length;
    if (block.length > 1 && cellish / block.length >= 0.3) { out.push(...block); block = []; return; }
    // 块内韵文保护：多数续行以大写开头；或大写续行与短行同时占多数（整段偈颂/诗节）
    if (ctx.family === "latin" && block.length >= 3) {
      let up = 0;
      let short = 0;
      for (let i = 1; i < block.length; i++) {
        const cur = block[i].trim();
        const prev = block[i - 1].trim();
        if (/^(?:\d+\s+)?[A-ZÄÖÜÀÂÉÈÊËÎÏÔÙÛÇ\u0410-\u042F\u0401"“'‘]/.test(cur)) up++;
        if (cur.length <= 62 && prev.length <= 62) short++;
      }
      const n = block.length - 1;
      if (up / n >= 0.85 || (up / n >= 0.6 && short / n >= 0.6)) { out.push(...block); block = []; return; }
    }
    if (block.length > 1) {
      let buf = block[0];
      let prevRaw = block[0];
      for (let i = 1; i < block.length; i++) {
        if (shouldBreak(buf, block[i], ctx.family, median, prevRaw)) { out.push(buf); buf = block[i]; prevRaw = block[i]; continue; }
        buf = ctx.family === "cjk" ? joinCJK(buf, block[i]) : joinLatin(buf, block[i], ctx);
        prevRaw = block[i];
        joins++;
      }
      out.push(buf);
    } else out.push(block[0]);
    block = [];
  };
  for (const line of lines) {
    if (line.trim() === "") { flush(); out.push(""); continue; }
    // 校勘注分隔线（\- - -）、转义编号脚注（1\. …）、PTS/BJT/CPD 页码标记：结构行，不并入正文
    const structural = /^\s*(?:\\-\s+-|\d+\\\.\s|\\?\[(?:PTS|BJT|CPD)[\s\]])/.test(line);
    if (/^#{1,6}\s/.test(line) || /^\s{0,3}(?:[-*+]\s|\d+[.)]\s|>\s|\|)/.test(line) || /^\s{4,}\S/.test(line) || structural) {
      flush();
      out.push(line);
      continue;
    }
    block.push(line);
  }
  flush();
  if (joins) ctx.rec.reflow = joins;
  return out.join("\n");
}

export const ORDER = ["bom", "eol", "ctrl", "nbsp", "trailingWs", "html", "wiki", "mojibake", "pageMarker", "repeatCollapse", "dupHeading", "blankCollapse", "reflow"];
export const OPS = { bom, eol, ctrl, nbsp, trailingWs, html, wiki, mojibake, pageMarker, repeatCollapse, dupHeading, blankCollapse, reflow };
