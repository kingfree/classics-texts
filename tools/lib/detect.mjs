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
  // 荷兰语只保留强特征词：de/in/en/is/dat/op/te 与拉丁文、德语高度重合，会把拉丁文误判成 nl
  nl: /\b(het|een|van|zijn|niet|voor|met|door|wordt|worden|deze|maar|ook|dan|nog|wel|zij|hun|haar|ons|meer|veel)\b/gi,
  la: /\b(et|non|est|quod|cum|ad|per|sed|ut|ex|nec|enim|autem|esse|sunt|quam|quae|qui|atque|vel|si|ab|hoc|haec|cuius|eius|aut|tamen|igitur|nam|neque|quidem|propter|inter|apud|sive|nisi|etiam|contra|ante|post|sine|sub|super|ob|pro|quibus|quorum|quarum|deque)\b/gi,
};

// 梵文/巴利文拉丁转写（IAST）特征
const IAST_RE = /[āīūṛṝḷḹṣśṅñṭḍṇṃḥĀĪŪṚṢŚṄÑṬḌṆṂḤ]/g;
const PALI = new Set(
  "bhikkhu bhikkhū bhikkhave dhamma dhammā dhammaṃ sutta suttaṃ sutte sutvā nibbāna saṅgha pabbajjā arahant arahato jhāna satipaṭṭhāna āyasmā āvuso bhante kusalā akusalā khandha sīla".split(" ")
);
const SANS = new Set(
  "dharma karma ātman brahman upaniṣad śruti smṛti puruṣa prakṛti veda sūtra bhāṣya vijñāna kārikā saṃjñā saṃskāra śāstra prajñāpāramitā bhikṣu bhikṣavaḥ bhagavān bhagavataḥ bodhisattva bodhisattvaḥ tathāgataḥ".split(" ")
);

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
    // 梵文/巴利文转写：IAST 变音符号占比足够高时按特征词判 sa / pi（否则会被停用词打分误判成 nl/und）
    const iast = (text.match(IAST_RE) || []).length;
    if (p.latin > 100 && iast >= 15 && iast / p.latin >= 0.03) {
      const tokens = text.toLowerCase().match(/\p{Script=Latin}+/gu) || [];
      let pali = 0;
      let sans = 0;
      for (const t of tokens) {
        if (PALI.has(t)) pali++;
        if (SANS.has(t)) sans++;
      }
      if (pali >= 5 && pali > sans) return { lang: "pi", family: "latin" };
      if (sans >= 5) return { lang: "sa", family: "latin" };
      // 特征词不足时，只有转写足够密集才判 sa；否则落回停用词打分
      // （如《巴布尔回忆录》英文译本含大量 IAST 人名，密度仅 4%，不能判梵文）
      if (iast / p.latin >= 0.08) return { lang: "sa", family: "latin" };
    }
    const words = (text.match(/\p{Script=Latin}+/gu) || []).length || 1;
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
