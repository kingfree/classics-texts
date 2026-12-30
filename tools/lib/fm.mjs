// YAML front matter：只解析标量；写回时保留原块原样，仅在末尾追加/覆盖本流水线自己的字段。
// 这样重复运行是幂等的，也不会因为重新序列化而改动既有元数据。

export function splitFM(text) {
  if (!/^---\r?\n/.test(text)) return { has: false, fm: "", body: text };
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { has: false, fm: "", body: text };
  return { has: true, fm: m[1], body: text.slice(m[0].length) };
}

export function parseFM(fm) {
  const out = {};
  for (const line of fm.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][\w.-]*):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (v.length > 1 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) v = v.slice(1, -1);
    out[m[1]] = v.replace(/\\"/g, '"');
  }
  return out;
}

export function quoteFM(v) {
  return '"' + String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}

// 追加字段：同名字段先删掉旧行，再统一追加到块尾
export function buildFM(fm, extra) {
  const keys = new Set(Object.keys(extra));
  const kept = (fm ? fm.split(/\r?\n/) : []).filter((l) => {
    const m = l.match(/^([A-Za-z_][\w.-]*):/);
    return !(m && keys.has(m[1]));
  });
  for (const [k, v] of Object.entries(extra)) kept.push(`${k}: ${quoteFM(v)}`);
  return "---\n" + kept.join("\n") + "\n---\n";
}
