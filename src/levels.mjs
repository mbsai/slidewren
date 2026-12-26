// What a PDF says by place and not by letters: powers, small fractions, formulas on one line, accents. The reader gives 10⁻⁵ as "10-5" and ½ as "1 2"; the places of the letters on the page tell what was meant.
/* TeX writes an accent as a sign of its own before its letter (after it for a cedilla). 5´ and 3´ of a DNA strand are no accents */
const MARKS = { '´': '\u0301', '¨': '\u0308', '`': '\u0300', 'ˆ': '\u0302', '˜': '\u0303', 'ˇ': '\u030c', '˘': '\u0306', '˚': '\u030a', '˙': '\u0307', '˝': '\u030b', '¯': '\u0304' }
export const accents = (t) => String(t).replace(/(?<![\d´`¨])([´¨`ˆ˜ˇ˘˚˙˝]) ?([A-Za-zı])(?=(\p{Ll}?))/gu, (m, a, c, next, at, all) => { const before = all[at - 1] || '', word = /\p{L}/u.test(before) || next || /[´¨]/.test(a); if (!word || (/[ˆ˜˙`]/.test(a) && !(/\p{Ll}/u.test(before) && next) && !(next && /\p{Lu}/u.test(c)))) return m; const x = ((c === 'ı' ? 'i' : c) + MARKS[a]).normalize('NFC'); return x.length === 1 ? x : m }).replace(/([cCsStT])¸/g, (m, c) => (c + '\u0327').normalize('NFC'))

const UP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }, bare = (t) => t.normalize('NFKC').replace(/[−–‐‑]/g, '-').replace(/\s+/g, '')
/* ---------- powers and small fractions inside a sentence ---------- */
/* items as below → [{ before, was, now, after }]: what stands around it, what the reader wrote, what it should be */
export function raised(items) {
  /* a minus and its digits often come from two fonts */
  const L = [], out = []; for (const i of [...items].filter((i) => i.s.trim()).sort((a, b) => a.y - b.y || a.x - b.x)) { const p = L.findLast((j) => Math.abs(j.y - i.y) < 0.8 && Math.abs(j.size - i.size) < 0.8 && Math.abs(i.x - j.x - j.w) < i.size * 0.12); if (p && /^[-\d]{1,4}$/.test(bare(p.s)) && /^[-\d]{1,4}$/.test(bare(i.s))) { p.s = p.s.trim() + i.s.trim(); p.w = i.x + i.w - p.x } else L.push({ ...i }) } if (!L.length) return out
  const by = {}; for (const i of L) by[Math.round(i.size)] = (by[Math.round(i.size)] || 0) + i.s.length; const rows = new Map()
  for (const i of L) { const k = Math.round(i.y / 3); for (const q of [k - 1, k, k + 1, k + 2, k - 2, k + 3, k - 3]) (rows.get(q) || rows.set(q, []).get(q)).push(i) }
  const line = (i) => rows.get(Math.round(i.y / 3)) || [], near = (i, test) => line(i).filter((j) => j !== i && test(j))
  for (const u of L) {
    const t = bare(u.s); if (!/^-?\d{1,4}[a-z]?$/.test(t) || u.gone) continue
    /* the letters before it, on the main line */
    const p = near(u, (j) => j.size > u.size * 1.2 && j.y - u.y > j.size * 0.15 && j.y - u.y < j.size * 0.75 && j.x < u.x && j.x + j.w > u.x - j.size * 0.45).sort((a, b) => b.x - a.x)[0], main = p?.size || near(u, (j) => j.size > u.size * 1.2 && Math.abs(j.x - u.x) < 200).sort((a, b) => Math.abs(a.x - u.x) - Math.abs(b.x - u.x))[0]?.size; if (!main) continue
    const d = near(u, (j) => !j.gone && /^\d{1,4}$/.test(bare(j.s)) && Math.abs(j.size - u.size) < 0.6 && j.y - u.y > u.size * 0.75 && j.y - u.y < main * 1.15 && Math.min(u.x + u.w, j.x + j.w) - Math.max(u.x, j.x) > Math.min(u.w, j.w) * 0.6)[0]
    const x1 = Math.max(u.x + u.w, d ? d.x + d.w : 0), y = p?.y ?? u.y + main * 0.4, on = (j) => Math.abs(j.y - y) < main * 0.75, order = (a, b) => a.x - b.x || a.y - b.y, stack = (A) => A.sort((a, b) => (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > Math.min(a.w, b.w) * 0.6 ? a.y - b.y : order(a, b))), prev = stack(L.filter((j) => on(j) && j !== u && j !== d && j.x < u.x - 0.5 && u.x - j.x < 260)).map((j) => j.s).join(''), next = stack(L.filter((j) => on(j) && j !== u && j !== d && j.x > u.x && j.x - x1 < 60 && j.x >= x1 - 1)).map((j) => j.s).join(''), before = bare(prev).slice(-8), after = bare(next).slice(0, 4)
    if (d) { const tight = p && /[\p{L})\]]$/u.test(p.s) && u.x - p.x - p.w < main * 0.1; if (tight || /^-/.test(t)) continue; d.gone = true; out.push({ before, was: t + bare(d.s), now: `${t}/${bare(d.s)}`, after }); continue }
    if (!p) continue; if (/^-\d{1,2}$/.test(t) ? /[\p{L}\d)]$/u.test(before) : /^\d{1,2}$/.test(t) && /(?:^|[^\d.,])10$/.test(before)) out.push({ before, was: t, now: [...t].map((c) => UP[c]).join(''), after })
  } for (const i of L) delete i.gone; return out
}
/* puts them into the text the reader gave, where the same letters stand around them */
export function lift(text, hits) {
  let t = String(text || ''); if (!t || !hits.length) return t; let N = '', at = []; const read = () => { N = ''; at = []; [...t].reduce((i, c) => { for (const x of bare(c)) { N += x; for (let q = 0; q < x.length; q++) at.push(i) } return i + c.length }, 0); at.push(t.length) }; read(); const done = []
  for (const h of hits) { const tries = [[h.before, h.after], [h.before, h.after.slice(0, 2)], [h.before.slice(-4), h.after], [h.before.slice(-5), h.after.slice(0, 1)]].filter(([a, b]) => a.length + b.length > 3)
    for (const [a, b] of tries) { let k = -1, s, e; do { k = N.indexOf(a + h.was + b, k + 1); s = at[k + a.length]; e = at[k + a.length + h.was.length - 1] + 1 } while (k >= 0 && done.some(([p, q]) => s < q && e > p)); if (k >= 0) { done.push([s, e, h.now]); break } } }
  for (const [s, e, now] of done.sort((a, b) => b[0] - a[0])) t = t.slice(0, s) + now + t.slice(e); return t.replace(/ (?=[⁻⁰¹²³⁴-⁹]+(?![\p{L}]))/gu, '')
}
/* ---------- a formula of its own ---------- */
/* A formula on one line, spelled from the letters stored at its place: a_t = 9.39 × 10^(−5). Fractions, roots and sums stand on several levels and would come out scrambled, so they give nothing.
   items: { s, x, y (the line the letters stand on, from the top), size, w } */
export function spelled(items, b) {
  const L = items.filter((i) => i.s.trim() && i.x + i.w / 2 > b.x - 2 && i.x + i.w / 2 < b.x + b.w + 2 && i.y > b.y - 1 && i.y < b.y + b.h + 4); if (!L.length || L.length > 200) return ''
  const by = {}; for (const i of L) by[Math.round(i.size)] = (by[Math.round(i.size)] || 0) + i.s.length
  const main = Math.max(...Object.entries(by).filter(([, n]) => n >= 2).map(([k]) => +k)); if (!(main > 0)) return ''; const big = L.filter((i) => i.size > main * 0.86).sort((p, q) => p.y - q.y), lines = []
  for (const i of big) { const l = lines.at(-1); if (l && Math.abs(l.y - i.y) < main * 0.09) l.t.push(i); else lines.push({ y: i.y, t: [i] }) }
  if (!lines.length || lines.some((l, k) => k && l.y - lines[k - 1].y < main * 1.15) || L.some((i) => /[∑∏∫√⎛⎜⎝⎞⎟⎠⎡⎢⎣⎤⎥⎦⎧⎨⎩¯\u0300-\u036f´¨\uF8E0-\uF8FF\uFFFD\u0000-\u001f]/.test(i.s) || i.size > main * 1.3)) return ''
  /* a small fraction in the line: one raised and one lowered at the same place. Behind a letter without room it is an index with a power */
  const S = L.filter((i) => !big.includes(i)), gone = new Set(); for (const u of S) { if (gone.has(u)) continue; const l = lines.reduce((a, c) => (Math.abs(c.y - u.y) < Math.abs(a.y - u.y) ? c : a)); if (l.y - u.y < main * 0.12) continue; const d = S.find((v) => v !== u && !gone.has(v) && v.y > l.y + main * 0.06 && v.y - l.y < main * 0.75 && Math.min(u.x + u.w, v.x + v.w) - Math.max(u.x, v.x) > Math.min(u.w, v.w) * 0.6); if (!d) continue; const x = Math.min(u.x, d.x), p = l.t.filter((i) => i.x < x).sort((a, b) => b.x - a.x)[0], tight = p && /[\p{L})\]]$/u.test(p.s) && x - p.x - p.w < main * 0.1; if (tight) continue; gone.add(u); gone.add(d); l.t.push({ ...u, x, w: Math.max(u.x + u.w, d.x + d.w) - x, s: `(${u.s.trim()}/${d.s.trim()})`, frac: true }) }
  for (const i of L) if (!big.includes(i) && !gone.has(i)) { const l = lines.reduce((a, c) => (Math.abs(c.y - i.y) < Math.abs(a.y - i.y) ? c : a)), d = l.y - i.y; if (Math.abs(d) > main * 0.75) return ''; l.t.push({ ...i, up: d > main * 0.12 ? '^' : d < -main * 0.06 ? '_' : '' }) }
  return lines.map((l) => { let out = '', end = null, run = null; const shut = () => { if (run) { out += run.k + (/^[\p{L}\p{N}′*†]$/u.test(run.t) ? run.t : `(${run.t})`); run = null } }
    for (const i of l.t.sort((p, q) => p.x - q.x)) { const gap = end === null ? 0 : i.x - end, sp = gap > main * 0.16 ? ' ' : ''; end = i.x + i.w; if (i.up) { if (run && run.k === i.up) run.t += (sp && run.t ? ' ' : '') + i.s.trim(); else { shut(); run = { k: i.up, t: i.s.trim() } } } else { shut(); out += sp + i.s } } shut()
    return out.replace(/\s+/g, ' ').replace(/ ([,.;)])/g, '$1').trim() }).join(' ; ').replace(/ \((\d+[a-z]?)\)$/, '')
}
/* ---------- the cells of a table ---------- */
/* What stands lowered or raised in the cells: forms holds "NS" → N<sub>S</sub>, and plain(cell) takes off a raised letter that points to a note under the table. b: the place of the table */
const safe = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export function marked(items, b) {
  const L = items.filter((i) => i.s.trim() && i.x + i.w / 2 > b.x - 2 && i.x + i.w / 2 < b.x + b.w + 2 && i.y > b.y - 1 && i.y < b.y + b.h + 4), forms = new Map(), ends = []; const by = {}; for (const i of L) by[Math.round(i.size)] = (by[Math.round(i.size)] || 0) + i.s.length
  const main = +(Object.entries(by).sort((p, q) => q[1] - p[1])[0]?.[0] || 0), lines = []; if (main) {
    const big = L.filter((i) => i.size > main * 0.86).sort((p, q) => p.y - q.y); for (const i of big) { const l = lines.at(-1); if (l && Math.abs(l.y - i.y) < main * 0.2) l.t.push(i); else lines.push({ y: i.y, t: [i] }) }
    for (const i of L) if (!big.includes(i) && lines.length) { const p = big.filter((q) => Math.abs(q.y - i.y) < main * 0.75 && q.x < i.x && q.x + q.w > i.x - main * 4).sort((q, r) => r.x + r.w - q.x - q.w)[0]; if (!p) continue; const d = p.y - i.y; lines.find((l) => l.t.includes(p)).t.push({ ...i, up: d > main * 0.12 ? 'sup' : d < -main * 0.06 ? 'sub' : '' }) }
    for (const l of lines) { const runs = []; let end = -1e9; for (const i of l.t.sort((p, q) => p.x - q.x)) { const gap = i.x - end; if (gap > main * 0.95) runs.push([]); runs.at(-1).push({ s: (gap > main * 0.16 && runs.at(-1).length ? ' ' : '') + i.s, up: i.up }); end = i.x + i.w }
      for (const r of runs) { const P = r.reduce((A, x) => { const l = A.at(-1); if (l && l.up === x.up) l.s += x.s; else A.push({ ...x }); return A }, []), last = P.at(-1), text = (Q) => Q.map((x) => x.s).join('').replace(/\s+/g, ' ').trim(); if (P.length > 1 && last.up === 'sup' && /^\s*[a-h](\s*,\s*[a-h])*\s*$/.test(last.s)) { P.pop(); ends.push([bare(text(P)), bare(last.s)]) }
        if (!P.some((x) => x.up)) continue; const html = P.map((x) => (x.up ? `<${x.up}>${safe(x.s.trim())}</${x.up}>` : safe(x.s))).join('').replace(/\s+/g, ' ').trim(), put = (h) => { const k = bare(h.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); if (k.length > 1 && /<su[bp]>/.test(h)) forms.set(k, h) }; put(html); /* the reader may give the raised one first */ { const k = html.replace(/(<sub>[^<]*<\/sub>)(<sup>[^<]*<\/sup>)/g, '$2$1'); if (k !== html) forms.set(bare(k.replace(/<[^>]*>/g, '')), html) } if (/ /.test(html)) html.split(' ').forEach(put) } } }
  const plain = (c) => { const t = String(c ?? ''), N = bare(t); for (const [w, e] of ends) if (w && N.endsWith(w + e) && (N.length === w.length + e.length || w.length > 2)) { const m = new RegExp(`\\s?${[...e].map((x) => x.replace(/[^a-h]/, '\\s*,')).join('\\s*')}$`).exec(t); if (m) return t.slice(0, m.index).trim() } return t }
  return { forms, plain }
}
/* a cell as HTML, with what stands lowered in the paper lowered here */
export const formed = (cell, forms, esc) => { const t = String(cell ?? ''); if (!forms?.size) return esc(t); const all = forms.get(bare(t)); return all ?? t.split(/(\s+)/).map((w) => forms.get(bare(w)) ?? esc(w)).join('') }
