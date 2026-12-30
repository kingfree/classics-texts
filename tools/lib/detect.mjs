// 文本画像：文种/语种判定、硬换行判定所需的行统计。

const HAN = /\p{Script=Han}/gu;
const KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/gu;

export function profile(text) {
  const s = text.replace(/\s+/g, "");
  const n = s.length || 1;
  const c = (re) => (s.match(re) || []).length;
  const p = {
    n,
    han: c(HAN),
    kana: c(KANA),
    hangul: c(/\p{Script=Hangul}/gu),
    latin: c(/\p{Script=Latin}/gu),
    greek: c(/\p{Script=Greek}/gu),
    cyr: c(/\p{Script=Cyrillic}/gu),
    arab: c(/\p{Script=Arabic}/gu),
    deva: c(/\p{Script=Devanagari}/gu),
    thai: c(/\p{Script=Thai}/gu),
    hebr: c(/\p{Script=Hebrew}/gu),
  };
  for (const k of Object.keys(p)) if (k !== "n") p[k + "R"] = p[k] / n;
  return p;
}

const STOP = {
  en: /\b(the|and|of|to|in|that|is|was|for|with|as|his|he|be|by|on|not|it)\b/gi,
  de: /\b(der|die|das|und|ist|von|den|mit|sich|auf|auch|nicht|ein|eine|als)\b/gi,
  fr: /\b(le|la|les|des|est|une|dans|que|pour|qui|sur|avec|pas|plus|nous)\b/gi,
  it: /\b(il|lo|che|non|per|con|sono|una|nel|della|questo|come|più)\b/gi,
  es: /\b(el|los|las|que|por|con|para|una|como|pero|más|sobre|entre)\b/gi,
  pt: /\b(os|as|que|por|com|para|uma|não|mais|como|sobre|entre|pelo)\b/gi,
  nl: /\b(de|het|een|van|en|in|is|dat|op|te|voor|met|niet|zijn|door)\b/gi,
};

// 返回 { lang, family }；family: cjk | latin | other
export function detectLang(text) {
  const p = profile(text);
  if (p.hangulR > 0.2) return { lang: "ko", family: "cjk" };
  if (p.kanaR > 0.05) return { lang: "ja", family: "cjk" };
  if (p.hanR > 0.25) return { lang: "zh", family: "cjk" };
  if (p.thaiR > 0.2) return { lang: "th", family: "other" };
  if (p.devaR > 0.2) return { lang: "sa", family: "other" };
  if (p.arabR > 0.2) return { lang: "ar", family: "other" };
  if (p.hebrR > 0.2) return { lang: "he", family: "other" };
  if (p.greekR > 0.2) return { lang: "el", family: "latin" };
  if (p.cyrR > 0.2) return { lang: "ru", family: "latin" };
  if (p.latinR > 0.2) {
    const words = (text.match(/[A-Za-zÀ-ÿ']+/g) || []).length || 1;
    let best = "und";
    let bestScore = 0;
    for (const [k, re] of Object.entries(STOP)) {
      re.lastIndex = 0;
      const hits = (text.match(re) || []).length;
      const score = (hits / words) * 1000;
      if (score > bestScore) { bestScore = score; best = k; }
    }
    return { lang: bestScore >= 12 ? best : "und", family: "latin" };
  }
  if (p.han > 0) return { lang: "zh", family: "cjk" };
  return { lang: "und", family: "other" };
}

export function lineStats(body) {
  const lines = body.split("\n");
  const lens = [];
  let nonEmpty = 0;
  for (const l of lines) {
    if (l.trim() === "") continue;
    nonEmpty++;
    lens.push(l.length);
  }
  lens.sort((a, b) => a - b);
  const pick = (q) => (lens.length ? lens[Math.min(lens.length - 1, Math.floor(lens.length * q))] : 0);
  return { total: lines.length, nonEmpty, median: pick(0.5), p90: pick(0.9), max: lens.length ? lens[lens.length - 1] : 0 };
}

const CJK_TERM = /[。！？；：…』」”）】〕》]$/;
const CJK_STRONG = /[。！？…]$/;
const LATIN_TERM = /[.!?:;]["'”’)\]]*$/;

export function endsTerminal(line, family) {
  const t = line.replace(/\s+$/, "");
  if (!t) return false;
  return family === "cjk" ? CJK_TERM.test(t) : LATIN_TERM.test(t);
}

export function endsStrong(line, family) {
  const t = line.replace(/\s+$/, "");
  if (!t) return false;
  return family === "cjk" ? CJK_STRONG.test(t) : LATIN_TERM.test(t);
}

// 以句末标点收尾的行占比
export function termRatio(body, family) {
  let n = 0;
  let hit = 0;
  for (const l of body.split("\n")) {
    if (l.trim() === "" || /^#{1,6}\s/.test(l)) continue;
    n++;
    if (endsTerminal(l, family)) hit++;
  }
  return n ? hit / n : 1;
}
