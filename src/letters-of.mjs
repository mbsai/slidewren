// Which letter belongs to which panel. A wrong letter would put the wrong plot beside the right words, so without evidence there is none.
/* the letters a caption gives its panels: "(a)", "Panels b,c", "A–D", "temporal in a and spatial in b". → ['a', 'b', …] or [] */
export function lettered(caption) {
  const t = String(caption || '').normalize('NFKC').replace(/\{[^{}]*\}/g, ' ').replace(/^\s*(?:fig(?:ure)?|scheme|chart)\.?\s*[A-Z]?\d+[a-z]?\s*[.:|]?/i, ' ')
  const run = (abc) => { const has = new Set(), cls = `[${abc[0]}-${abc.at(-1)}]`; for (const m of t.matchAll(new RegExp(`(?<![\\p{L}\\d^_'’⟨=+×/-])(${cls})\\s?[–-]\\s?(${cls})(?![\\p{L}\\d'’])`, 'gu'))) for (let i = abc.indexOf(m[1]); i <= abc.indexOf(m[2]); i++) has.add(abc[i])
    for (const m of t.matchAll(new RegExp(`(?<![\\p{L}\\d^_'’⟨=+×/-])(${cls})(?![\\p{L}\\d'’=+×/-]|\\s?[=<>≤≥≈])`, 'gu'))) has.add(m[1]); let n = 0; while (has.has(abc[n])) n++; return n > 1 ? [...abc].slice(0, n) : [] }
  const low = run('abcdefghijkl'), up = run('ABCDEFGHIJKL'); return low.length >= up.length ? low : up
}
/* → a name for each panel, all empty if the caption names none, or null if the letters and the panels do not agree. letters: [{ c, x, y }] in percent of the picture */
export function matched(list, names, letters, W, H) {
  if (!names.length) return list.map(() => ''); if (names.length !== list.length) return null
  const L = names.map((c) => { const all = letters.filter((l) => l.c.toLowerCase() === c.toLowerCase()); return all.length === 1 ? all[0] : null }); if (L.some((l) => !l)) return names
  /* where the letters are printed is the best evidence: at the upper left of their panel */
  const out = list.map(() => ''); for (const l of L) { const x = (l.x / 100) * W, y = (l.y / 100) * H; let best = -1, low = Infinity; list.forEach((p, i) => { const d = Math.hypot(x - Math.min(p.box.x0, p.core.x0), y - Math.min(p.box.y0, p.core.y0)) + (x > p.box.x1 || y > p.box.y1 ? 1e4 : 0); if (d < low) { low = d; best = i } }); if (out[best]) return null; out[best] = l.c } return out
}
/* where each panel stands, in words */
export function rowsOf(list) {
  const rows = []; list.forEach((p, i) => { const r = rows.at(-1), q = r && list[r[0]]; if (q && Math.min(q.core.y1, p.core.y1) - Math.max(q.core.y0, p.core.y0) > Math.min(q.core.y1 - q.core.y0, p.core.y1 - p.core.y0) * 0.5) r.push(i); else rows.push([i]) }); const out = []
  const word = (i, n, a, z, own) => (n === 1 ? '' : i === 0 ? a : i === n - 1 ? z : own(i))
  rows.forEach((r, j) => r.forEach((i, k) => { out[i] = [word(j, rows.length, 'top', 'bottom', (j) => `row ${j + 1}`), word(k, r.length, 'left', 'right', (k) => (r.length === 3 ? 'middle' : `number ${k + 1}`))].filter(Boolean).join(' ') }))
  return out
}
/* what the AI is told. L: [{ tag, name, list }] from offered() */
export const askPanels = (L, draft = false) => (L.length ? `

Pictures with several panels
${L.map((f) => `- ${f.tag}${f.name ? ` (${f.name})` : ''} has ${f.list.length} panels: ${f.list.map((p) => (p.name ? `${p.name} (${p.place})` : `${p.n} (${p.place})`)).join(', ')}`).join('\n')}
- To show one panel by itself write <img src="${L[0].tag}" panel="${L[0].list[0].name || 1}" alt="what it shows"/>, on a picture slide inside <art>. Slidewren cuts it out with its own axes, the names it shares with a neighbour and its colour bar. Never crop a picture yourself with a style.${draft ? '\n- Its small print cannot be read on a slide as a whole. So show the one panel a slide speaks about; another panel may stand on another slide.\n' : `\n- If I ask to split such a picture over several slides: one <section kind="picture"> for each panel, in the order of the panels, each with only the words that belong to that panel, a heading that says what it shows, the <source>, and an <aside> of its own. Leave no panel out and never repeat the same line on every slide.`}` : '')
