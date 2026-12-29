// A table as a grid of places, also where cells run over several of them. Adding, removing, moving, joining and sorting work on that grid.
import { walk, kids, isEl, attr, textOf, escapeText, classes } from './source.mjs'
const TD = /^t[dh]$/, bare = (h) => h.replace(/(<[^>]*?)\s+id\s*=\s*("[^"]*"|'[^']*')/g, '$1'), endOf = (s, n) => { const [a, b] = s.range(n); return n.sourceCodeLocation.endTag ? b : a + s.text.slice(a, b).trimEnd().length }, gapOf = (s, n) => /\n?[ \t]*$/.exec(s.text.slice(0, s.range(n)[0]))[0]
/* M[y][x]: the cell that lies there. cs, rs: over how many places it runs */
export function gridOf(s, id) {
  const T = s.node(id), own = (n) => { for (let q = n.parentNode; q; q = q.parentNode) if (q.tagName === 'table') return q === T }, rows = [...walk(T)].filter((e) => e.tagName === 'tr' && own(e)), M = rows.map(() => []), C = []
  rows.forEach((r, y) => { let x = 0; for (const c of kids(r)) { if (!isEl(c) || !TD.test(c.tagName)) continue; while (M[y][x]) x++; const cs = Math.max(1, +attr(c, 'colspan') || 1), rs = Math.min(Math.max(1, +attr(c, 'rowspan') || 1), rows.length - y), q = { id: s.id(c), y, x, cs, rs, head: c.tagName === 'th' }; for (let j = 0; j < rs; j++) for (let i = 0; i < cs; i++) M[y + j][x + i] = q; C.push(q); x += cs } })
  return { M, C, R: rows.map((r) => s.id(r)), h: rows.length, w: Math.max(0, ...M.map((r) => r.length)), part: rows.map((r) => r.parentNode) }
}
export const placeOf = (s, table, id) => { const G = gridOf(s, table), n = s.node(id); return G.C.find((q) => { const c = s.node(q.id); return c === n || [...walk(c)].includes(n) }) || null }
const span = (s, id, k, v) => s.setAttr(s.node(id), k, v > 1 ? String(v) : null)
/* an empty cell that looks like this one */
const hollow = (s, q, tag) => { const c = s.node(q.id), [a, b] = s.tag(c), t = tag || c.tagName; return bare(s.text.slice(a, b)).replace(/^<\w+/, '<' + t).replace(/\s(?:col|row)span\s*=\s*("[^"]*"|'[^']*'|\S+?(?=[\s>]))/gi, '') + `</${t}>` }
/* where in row y a cell for column x goes into the text */
const slot = (s, G, y, x) => { const L = G.C.filter((q) => q.y === y && q.x < x), r = s.node(G.R[y]); return L.length ? endOf(s, s.node(L.at(-1).id)) : s.tag(r)[1] }

export function addRow(s, table, y, after = true) {
  const G = gridOf(s, table), k = after ? y + 1 : y, first = y === 0 && G.C.filter((q) => q.y === 0).every((q) => q.head), body = first && after ? Math.min(1, G.h - 1) : y, like = after && first ? body : y, over = new Set(), out = []
  for (let x = 0; x < G.w; x++) { const up = G.M[k - 1]?.[x], down = G.M[k]?.[x]; if (up && up === down) { over.add(up); continue } const q = G.M[like][x]; if (q) out.push(hollow(s, q, first && !after ? undefined : first && G.h === 1 ? 'td' : undefined)) }
  const r = s.node(G.R[like]), [a, b] = s.tag(r), t = bare(s.text.slice(a, b)) + out.join('') + '</tr>', grown = [...over].map((q) => [q.id, q.rs + 1])
  if (after && !(first && body !== y)) { const e = endOf(s, s.node(G.R[y])); s.edit([{ start: e, end: e, text: (gapOf(s, r) || '\n') + t }]) } else { const p = s.range(s.node(G.R[after ? body : y]))[0]; s.edit([{ start: p, end: p, text: t + (gapOf(s, r) || '\n') }]) }
  for (const [id, v] of grown) span(s, id, 'rowspan', v)
}
export function addCol(s, table, x, after = true) {
  const G = gridOf(s, table), k = after ? x + 1 : x, E = [], over = new Set()
  for (let y = 0; y < G.h; y++) { const l = G.M[y][k - 1], r = G.M[y][k]; if (l && l === r) { over.add(l); continue } const q = G.M[y][x] || G.M[y].at(-1); if (!q) continue; const p = slot(s, G, y, k); E.push({ start: p, end: p, text: hollow(s, q) }) }
  const grown = [...over].map((q) => [q.id, q.cs + 1]); s.edit(E); for (const [id, v] of grown) span(s, id, 'colspan', v)
}
/* widths in percent come to a hundred again after a column was added or taken away */
export function evenOut(s, table) {
  const G = gridOf(s, table), L = G.C.map((q) => [q, /(?:^|;)\s*width:\s*([\d.]+)%/.exec(attr(s.node(q.id), 'style') || '')?.[1]]).filter(([, w]) => w); if (!L.length) return; const at = new Map(); for (const [q, w] of L) if (q.cs === 1) at.set(q.x, Math.max(at.get(q.x) || 0, +w)); if (at.size < G.w && !(at.size && G.w > 1)) return
  const sum = [...at.values()].reduce((a, b) => a + b, 0), full = at.size === G.w; if (full ? Math.abs(sum - 100) < 1 : sum < 100) return; const f = (full ? 100 : (100 * at.size) / G.w) / sum; for (const [q, w] of L) s.setStyle(s.node(q.id), { width: Math.round(w * f * 100) / 100 + '%' })
}
export function dropRow(s, table, y) {
  const G = gridOf(s, table); if (G.h < 2) return false; const seen = new Set(G.M[y].filter(Boolean)), less = [...seen].filter((q) => q.y < y).map((q) => [q.id, q.rs - 1]), down = [...seen].filter((q) => q.y === y && q.rs > 1), r = s.node(G.R[y]), a = s.range(r)[0], gap = gapOf(s, r), E = []
  for (const q of down) { const p = slot(s, G, y + 1, q.x), [u, v] = [s.range(s.node(q.id))[0], endOf(s, s.node(q.id))]; E.push({ start: p, end: p, text: s.text.slice(u, v).replace(/\srowspan\s*=\s*("[^"]*"|'[^']*'|\d+)/i, q.rs > 2 ? ` rowspan="${q.rs - 1}"` : '') }) }
  s.edit([{ start: a - gap.length, end: endOf(s, r), text: '' }, ...E]); for (const [id, v] of less) span(s, id, 'rowspan', v); return true
}
export function dropCol(s, table, x) {
  const G = gridOf(s, table); if (G.w < 2) return false; const seen = [...new Set(G.M.map((r) => r[x]).filter(Boolean))], less = seen.filter((q) => q.cs > 1).map((q) => [q.id, q.cs - 1]); s.edit(seen.filter((q) => q.cs === 1).map((q) => ({ start: s.range(s.node(q.id))[0], end: endOf(s, s.node(q.id)), text: '' }))); for (const [id, v] of less) span(s, id, 'colspan', v); return true
}
/* the chosen cells become one. Says why not, or nothing */
export function join(s, table, ids) {
  const G = gridOf(s, table); let L = G.C.filter((q) => ids.includes(q.id)); if (L.length < 2) return 'Pick two or more cells that lie side by side: click one, then Shift and click the others.'
  let y0, x0, y1, x1; for (;;) { y0 = Math.min(...L.map((q) => q.y)); x0 = Math.min(...L.map((q) => q.x)); y1 = Math.max(...L.map((q) => q.y + q.rs)); x1 = Math.max(...L.map((q) => q.x + q.cs)); const all = new Set(); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (G.M[y][x]) all.add(G.M[y][x]); if (all.size === L.length) break; L = [...all] }
  if (new Set(G.part.slice(y0, y1)).size > 1) return 'The heading row and the rows below it cannot become one cell.'
  L.sort((a, b) => a.y - b.y || a.x - b.x); const first = L.find((q) => q.y === y0 && q.x === x0), words = L.map((q) => { const n = s.node(q.id), [a, b] = s.inner(n); return textOf(n).trim() ? s.text.slice(a, b).trim() : '' }).filter(Boolean).join('<br>'), [a, b] = s.inner(s.node(first.id))
  s.edit([{ start: a, end: b, text: words }, ...L.filter((q) => q !== first).map((q) => ({ start: s.range(s.node(q.id))[0], end: endOf(s, s.node(q.id)), text: '' }))]); span(s, first.id, 'colspan', x1 - x0); span(s, first.id, 'rowspan', y1 - y0); return ''
}
export function split(s, table, id) {
  const G = gridOf(s, table), q = G.C.find((c) => c.id === id); if (!q || (q.cs === 1 && q.rs === 1)) return false; const E = [], h = hollow(s, q); for (let j = 0; j < q.rs; j++) { const p = j ? slot(s, G, q.y + j, q.x) : endOf(s, s.node(id)); E.push({ start: p, end: p, text: h.repeat(q.cs - (j ? 0 : 1)) }) } s.edit(E.filter((e) => e.text)); span(s, id, 'colspan', 1); span(s, id, 'rowspan', 1); return true
}
/* swaps places in the text: L is a list of pairs of nodes */
const trade = (s, L) => { const E = []; for (const [p, q] of L) { const [a, b] = [s.range(p)[0], endOf(s, p)], [c, d] = [s.range(q)[0], endOf(s, q)], ids = (x, y) => [...s.where].filter(([, o]) => o >= x && o < y).map(([k, o]) => [o - x, k]); E.push({ start: a, end: b, text: s.text.slice(c, d), ids: ids(c, d) }, { start: c, end: d, text: s.text.slice(a, b), ids: ids(a, b) }) } s.edit(E) }
export function moveRow(s, table, y, d) { const G = gridOf(s, table), z = y + d; if (z < 0 || z >= G.h) return 'It is at the end already.'; if (G.part[y] !== G.part[z]) return 'The heading row stays on top.'; if ([...G.M[y], ...G.M[z]].some((q) => q?.rs > 1)) return 'A joined cell holds these rows together. Split it first.'; trade(s, [[s.node(G.R[y]), s.node(G.R[z])]]); return '' }
export function moveCol(s, table, x, d) { const G = gridOf(s, table), z = x + d; if (z < 0 || z >= G.w) return 'It is at the end already.'; const L = new Map(); for (const r of G.M) { const [p, q] = [r[x], r[z]]; if (!p || !q) continue; if (p.cs > 1 || q.cs > 1 || p.rs !== q.rs) return 'A joined cell holds these columns together. Split it first.'; L.set(p.id, q.id) } trade(s, [...L].map(([a, b]) => [s.node(a), s.node(b)])); return '' }
export const figureOf = (t) => { const m = t.replace(/[−–]/g, '-').replace(/[\s,£$€¥₹%]/g, ''); return m !== '' && /^[-+(]?\.?\d/.test(m) && Number.isFinite(parseFloat(m.replace(/^\(/, '-'))) ? parseFloat(m.replace(/^\(/, '-')) : null }
/* the rows below the headings, without a last row of totals */
const bodyRows = (s, table, G) => { const total = classes(s.node(table)).includes('fm-last'); return G.R.map((_, y) => y).filter((y) => !(y === 0 && G.C.filter((q) => q.y === 0).every((q) => q.head)) && !(total && y === G.h - 1)) }
export function sortRows(s, table, x, down) {
  const G = gridOf(s, table), Y = bodyRows(s, table, G); if (Y.some((y) => G.M[y].some((q) => q?.rs > 1))) return 'A joined cell holds rows together. Split it first.'; if (new Set(Y.map((y) => G.part[y])).size > 1) return 'The rows stand in separate parts, so they cannot be sorted together.'
  const words = Y.map((y) => (G.M[y][x] ? textOf(s.node(G.M[y][x].id)).trim() : '')), V = words.map(figureOf), nums = words.every((w, i) => !w || V[i] !== null), O = Y.map((_, i) => i).sort((a, b) => (!words[a] || !words[b] ? (words[a] ? -1 : words[b] ? 1 : a - b) : (down ? -1 : 1) * (nums ? V[a] - V[b] : words[a].localeCompare(words[b], undefined, { numeric: true })) || a - b))
  const P = Y.map((y) => { const n = s.node(G.R[y]), a = s.range(n)[0], b = endOf(s, n); return { a, b, t: s.text.slice(a, b), ids: [...s.where].filter(([, o]) => o >= a && o < b).map(([k, o]) => [o - a, k]) } }); s.edit(P.map((p, i) => ({ start: p.a, end: p.b, text: P[O[i]].t, ids: P[O[i]].ids }))); return ''
}
/* one more row with what the columns of numbers come to */
export function totalRow(s, table) {
  const G0 = gridOf(s, table); addRow(s, table, G0.h - 1, true); const G = gridOf(s, table), y = G.h - 1, Y = bodyRows(s, table, G).filter((q) => q < y), E = []; let any = 0
  const word = (x) => Y.some((r) => { const c = G.M[r][x], t = c ? textOf(s.node(c.id)).trim() : ''; return t && figureOf(t) === null }), last = G.C.filter((c) => c.y === y), name = last.find((q) => word(q.x)) || last[0]
  for (const q of last) { const W = Y.map((r) => { const c = G.M[r][q.x]; return c ? textOf(s.node(c.id)).trim() : '' }).filter(Boolean), V = W.map(figureOf); let t = ''; if (q === name) t = 'Total'; else if (W.length && V.every((v) => v !== null) && !W.every((w) => /%$/.test(w))) { const n = Math.max(0, ...W.map((w) => (/\.(\d+)/.exec(w)?.[1] || '').length)), v = V.reduce((a, b) => a + b, 0), pre = /^[£$€¥₹]/.exec(W[0])?.[0] || ''; t = (v < 0 ? '−' : '') + pre + Math.abs(v).toLocaleString('en', { minimumFractionDigits: n, maximumFractionDigits: n, useGrouping: W.some((w) => /\d,\d{3}/.test(w)) || Math.abs(v) >= 1e4 }); any++ } const [a, b] = s.inner(s.node(q.id)); E.push({ start: a, end: b, text: escapeText(t) }) }
  s.edit(E); return any
}
/* the first row or column: headings or not */
export function headings(s, table, on, column) { const G = gridOf(s, table), L = G.C.filter((q) => (column ? q.x === 0 && q.y > 0 : q.y === 0)); s.edit(L.flatMap((q) => { const n = s.node(q.id), [a] = s.tag(n), l = n.sourceCodeLocation.endTag, t = on ? 'th' : 'td'; return n.tagName === t ? [] : [{ start: a + 1, end: a + 3, text: t }, ...(l ? [{ start: l.startOffset + 2, end: l.startOffset + 4, text: t }] : [])] })) }
/* the same rows with the column of names first, as a chart wants them */
export const forChart = (s, table) => { const R = rowsText(s, table), B = R.slice(1), at = R[0]?.findIndex((_, x) => B.some((r) => r[x]) && B.every((r) => !r[x] || figureOf(r[x]) === null)) ?? -1, total = classes(s.node(table)).includes('fm-last'); return (total ? R.slice(0, -1) : R).map((r) => (at > 0 ? [r[at], ...r.filter((_, i) => i !== at)] : r)) }
export const rowsText = (s, table) => { const G = gridOf(s, table); return G.M.map((r, y) => Array.from({ length: G.w }, (_, x) => { const q = r[x]; return q && q.y === y && q.x === x ? textOf(s.node(q.id)).trim().replace(/\s+/g, ' ') : '' })) }

/* ---------- how a whole table looks ---------- */
export const STYLES = { '': 'The deck’s own', rules: 'Three rules', band: 'Every other row', grid: 'Lines all round', head: 'Filled headings', plain: 'No lines' }, PACE = { tight: 'Closer rows', '': 'Normal rows', roomy: 'Wider rows' }
const T3 = (k) => `table.fm-${k}.fm-${k}.fm-${k}`, line = (n) => `color-mix(in srgb, currentColor ${n}%, transparent)`, HEAD = ':is(thead > tr, tr:first-child:has(> th + th))'
export const TABLE = {
  rules: `${T3('rules')} { border-collapse: collapse; border: 0; border-top: 2px solid currentColor; border-bottom: 2px solid currentColor }\n${T3('rules')} tr > * { border: 0; background: none }\n${T3('rules')} ${HEAD} > * { border-bottom: 1px solid currentColor }`,
  band: `${T3('band')} tr > * { border: 0; padding-inline: 0.7em }\n${T3('band')} tbody tr:nth-child(odd) > td, ${T3('band')} tbody tr:nth-child(odd) > th:has(~ td) { background: ${line(7)} }`,
  grid: `${T3('grid')} { border-collapse: collapse }\n${T3('grid')} tr > * { border: 1px solid ${line(32)}; padding-inline: 0.7em }`,
  head: `${T3('head')} tr > * { border: 0; border-bottom: 1px solid ${line(16)}; padding-inline: 0.7em }\n${T3('head')} ${HEAD} > * { background: var(--fm-t, #20262b); color: var(--fm-u, #fff) }`,
  plain: `${T3('plain')}, ${T3('plain')} tr > * { border: 0 }`,
  tight: `${T3('tight')} tr > * { padding-block: 0.22em }`, roomy: `${T3('roomy')} tr > * { padding-block: 0.85em }`,
  first: `${T3('first')} tr > :first-child { font-weight: 700 }`, last: `${T3('last')} tr:last-child > * { font-weight: 700; border-top: 2px solid currentColor }`,
}
