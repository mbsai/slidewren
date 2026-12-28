// A document as notes for the AI, and the AI's answer with the document's own tables, numbers and pictures put in.
// The AI never copies a table. It says which table, which rows and which columns, and Slidewren puts in the cells as they are.
import { REBUILD } from './skills.mjs'
import { formed } from './levels.mjs'
import { askPanels } from './letters-of.mjs'
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const tidy = (t) => String(t || '').replace(/\s+/g, ' ').trim()
const CAP = /^(?:supplement(?:ary|al)\s+)?(fig(?:ure)?s?|tab(?:le)?s?|scheme|chart|box)\.?\s*([A-Z]?\d+(?:\.\d+)?|[IVX]+)?\b/i
const REFS = /^(?:\d+\.?\s*)?(references|bibliography|literature(?: cited)?|works cited|literatur)\s*:?$/i, ENDS = /^(?:\d+\.?\s*)?(appendix|supplement|supporting|figure|table|author|(?:online |star )?methods|materials)/i

/* a table without the rows and columns that hold nothing, its title taken out of the grid */
function clean(o) {
  let rows = o.rows.map((r) => r.map((c) => tidy(c).replace(/(?:\s*\.){6,}/g, ''))), doubt = new Set((o.doubt || []).map((x) => x.join())), heads = o.heads < 0 ? 1 : o.heads || 1, cap = o.text
  const cut = (i) => { rows.splice(i, 1); doubt = new Set([...doubt].map((x) => x.split(',').map(Number)).filter((x) => x[0] !== i).map(([r, c]) => [r > i ? r - 1 : r, c].join())); if (i < heads) heads = Math.max(1, heads - 1) }
  while (rows.length > 1 && new Set(rows[0]).size === 1 && rows[0].length > 1 && (/^table\b/i.test(rows[0][0]) || !rows[0][0])) { if (rows[0][0] && !/^table\b/i.test(cap)) cap = rows[0][0]; cut(0) }
  for (let i = rows.length - 1; i > 0; i--) if (rows[i].every((c) => !c)) cut(i)
  const keep = (rows[0] || []).map((_, k) => rows.some((r) => r[k])); if (keep.includes(false)) { const to = []; let n = 0; keep.forEach((x, k) => (to[k] = x ? n++ : -1)); rows = rows.map((r) => r.filter((_, k) => keep[k])); doubt = new Set([...doubt].map((x) => x.split(',').map(Number)).filter((x) => to[x[1]] >= 0).map(([r, c]) => [r, to[c]].join())) }
  /* names of columns written over two lines or more become one line */
  if (heads > 1 && rows.length > heads) { const top = rows[0].map((_, k) => rows.slice(0, heads).map((r) => r[k]).filter((c, i, A) => c && c !== A[i - 1]).join(': ')); rows = [top, ...rows.slice(heads)]; doubt = new Set([...doubt].map((x) => x.split(',').map(Number)).map(([r, c]) => [Math.max(0, r - heads + 1), c].join())) }
  /* the number of a footnote behind a number: N = 94 ¹ */
  rows[0] = rows[0].map((c) => c.replace(/(\d|\bvalue) ([1-9])(?=$|:)/gi, (m, a, n) => a + '⁰¹²³⁴⁵⁶⁷⁸⁹'[n]))
  return { rows, doubt, text: tidy(cap) }
}
/* "32 (10) 287 (90)" is two rows that the reader took for one: Sleep quality / Bad sleep / Good sleep. lines: what is written in the first column, one line each, from top to bottom.
   The row is taken apart only if the lines give its name letter by letter and there is one for each value. Otherwise its cells count as unclear. */
const UNIT = /[<>]?[-−]?\d[\d,.]*%?\s*(?:\([^()]*\)|±\s*[\d,.]+)/g, units = (c) => { const m = c.match(UNIT) || []; return m.length > 1 && !c.replace(UNIT, '').trim() ? m.map(tidy) : null }
export function unfold(f, lines = []) {
  const bare = (t) => t.replace(/\s+/g, ''), rows = [], doubt = new Set(); let n = 0
  f.rows.forEach((r, i) => {
    const U = r.map((c, k) => (k && i ? units(c) : null)), M = U.filter(Boolean), k = M[0]?.length, put = (row, from) => { if (from !== undefined) r.forEach((_, c) => f.doubt.has(`${from},${c}`) && doubt.add(`${rows.length},${c}`)); rows.push(row) }
    if (M.length < 2) return put(r, i); let parts = null
    if (M.every((u) => u.length === k) && !r.some((_, c) => f.doubt.has(`${i},${c}`))) for (let a = 0; a < lines.length && !parts; a++) { let t = ''; for (let b = a; b < lines.length && t.length < bare(r[0]).length; b++) { t += bare(lines[b]); if (t === bare(r[0]) && (b - a + 1 === k + 1 || b - a + 1 === k)) { let q = 0; parts = lines.slice(a, b + 1).map((l) => { let need = bare(l).length, s = q; while (need && q < r[0].length) if (/\S/.test(r[0][q++])) need--; return tidy(r[0].slice(s, q)) }) } } }
    /* a cell that cannot be shared out, such as "90 (95.7) 3 (3.2) 0", must not land in the wrong row */
    if (parts && r.some((c, x) => x && !U[x] && /\d/.test(c) && (parts.length === k || single(c) === null))) parts = null
    if (!parts) { r.forEach((c, x) => x && c && doubt.add(`${rows.length},${x}`)); return put(r, i) }
    n++; const group = parts.length > k ? parts.shift() : ''; if (group) put([group, ...r.slice(1).map((c, j) => (U[j + 1] ? '' : c))]); parts.forEach((p, j) => put([p, ...r.slice(1).map((c, x) => (U[x + 1] ? U[x + 1][j] : group ? '' : c))]))
  })
  f.rows = rows; f.doubt = doubt; f.sure = !doubt.size; return n
}
/* what the reader gave → { title, body, refs, found, read } */
/* the small letters that point to the notes under a table, 0.013ª, say nothing on a slide where the note is missing. Only letters that have a note go, and 3a without a space is the name of a compound: a star says "significant" to everybody, so it stays */
export function unmark(t, under) {
  const N = under.map((x) => /^([a-h])\s?(?=[\p{Lu}\d<≤p])(.{3,300})/su.exec(x.trim())).filter(Boolean); if (!N.length) return t
  t.notes = N.map((m) => `${m[1]}: ${m[2].trim()}`); const L = N.map((m) => m[1]).join('|'), end = new RegExp(`\\s(?:${L})(?:\\s?,\\s?(?:${L}))*$`), num = new RegExp(`^([−<>≤≥]?\\s?\\d[\\d.,]*%?)\\s?(?:${L})$`)
  const heads = Math.max(1, t.heads || 1); t.rows = t.rows.map((r, i) => { if (i >= heads) return r.map((c) => (/^\d+[a-h]$/.test(String(c).trim()) ? c : String(c).replace(num, '$1'))); const now = r.map((c) => String(c).replace(end, '')); return new Set(now).size < new Set(r).size ? r : now }); return t
}
export function gather({ out, size = {}, read = {}, walls = {}, cite = '' }, name = '') {
  const found = [], L = []; let title = '', refs = 0, skip = false; const area = (o) => (o.box && size[o.page] ? (o.box.w * o.box.h) / (size[o.page][0] * size[o.page][1]) : 1)
  /* small pictures without words are signs of the publisher. A plot that was taken for a table is a picture */
  let O = out.filter((o) => o.kind !== 'figure' || o.text || area(o) > 0.03).map((o) => (o.kind === 'table' && /^fig/i.test(o.text) ? { ...o, kind: 'figure' } : o))
  /* the parts of one figure that were found apart */
  for (const f of O.filter((o) => o.kind === 'figure' && /^fig/i.test(o.text) && o.box)) for (const p of O) if (p !== f && !p.gone && p.box && p.page === f.page && (p.kind === 'table' || p.kind === 'figure') && (!p.text || p.text === tidy(f.text).split(/[.:]/)[0] || (CAP.exec(p.text)?.[2] && CAP.exec(p.text)[2] === CAP.exec(f.text)?.[2] && p.text.length < 14))) {
    const wide = Math.min(f.box.x + f.box.w, p.box.x + p.box.w) - Math.max(f.box.x, p.box.x), gap = Math.max(p.box.y - f.box.y - f.box.h, f.box.y - p.box.y - p.box.h); const beside = -Math.max(wide, -999), tall = Math.min(f.box.y + f.box.h, p.box.y + p.box.h) - Math.max(f.box.y, p.box.y)
    if (!(wide > Math.min(f.box.w, p.box.w) * 0.5 && gap < 100) && !(tall > Math.min(f.box.h, p.box.h) * 0.4 && beside < 40)) continue
    const b = f.box, q = p.box, x = Math.min(b.x, q.x), y = Math.min(b.y, q.y); f.box = { x, y, w: Math.max(b.x + b.w, q.x + q.w) - x, h: Math.max(b.y + b.h, q.y + q.h) - y }; f.url = ''; p.gone = true }
  /* words that lie mostly inside a figure are part of it, and so are the letters of its panels: they are not text of the page, and the crop goes round them */
  for (let again = true; again; ) { again = false; for (const f of O) if (f.kind === 'figure' && f.box && !f.gone) for (const p of O) if (p.kind === 'text' && !p.gone && p.box && p.page === f.page && p.label !== 'caption' && !/^(?:fig|tab)/i.test(p.text)) { const b = f.box, q = p.box, w = Math.min(b.x + b.w, q.x + q.w) - Math.max(b.x, q.x), h = Math.min(b.y + b.h, q.y + q.h) - Math.max(b.y, q.y), letter = /^\(?[A-Za-z]\)?\.?$/.test(p.text.trim())
    if (!(w > 0 && h > 0 && w * h > q.w * q.h * 0.5) && !(letter && w > -8 && h > -12)) continue
    const x = Math.min(b.x, q.x), y = Math.min(b.y, q.y); f.box = { x, y, w: Math.max(b.x + b.w, q.x + q.w) - x, h: Math.max(b.y + b.h, q.y + q.h) - y }; f.url = ''; p.gone = again = true; walls = { ...walls, [p.page]: (walls[p.page] || []).filter((v) => !(Math.abs(v.x - q.x) < 1 && Math.abs(v.y - q.y) < 1)) } } }
  O = O.filter((o) => !o.gone); let T = 0, F = 0, E = 0
  /* a caption that stands under its figure but was read as a text of its own */
  for (const c of O) { const no = c.kind === 'text' && c.box && /^(fig(?:ure)?|scheme|chart)\.?\s*([A-Z]?\d+)[\s.:|]/i.exec(tidy(c.text)); if (!no || O.some((f) => f.kind === 'figure' && f.text && CAP.exec(f.text)?.[2] === no[2] && CAP.exec(f.text)[1][0].toLowerCase() === no[1][0].toLowerCase())) continue
    const under = O.filter((f) => f.kind === 'figure' && f.box && f.page === c.page && !CAP.test(f.text || '') && Math.min(f.box.x + f.box.w, c.box.x + c.box.w) - Math.max(f.box.x, c.box.x) > Math.min(f.box.w, c.box.w) * 0.5).map((f) => [f, c.box.y - f.box.y - f.box.h]).filter(([, d]) => d > -20 && d < 60).sort((a, b) => a[1] - b[1])[0]; if (under) { under[0].text = tidy(c.text); c.label = 'caption' } }
  for (const t of O) if (t.kind === 'table' && t.box && t.rows?.length) unmark(t, O.filter((p) => p.kind === 'text' && p.page === t.page && p.box && p.box.y > t.box.y + t.box.h * 0.8 && p.box.y < t.box.y + t.box.h + 70).map((p) => p.text))
  for (const o of O) {
    if (o.kind === 'text') {
      const t = tidy(o.text), head = o.label === 'title' || o.label === 'section_header'
      if (head && REFS.test(t)) { skip = true; continue } if (skip && head && ENDS.test(t)) skip = false; if (skip) { if (!head) refs++; continue } if (refs && o.label === 'list_item' && /^(?:\[?\d+[.\]]?\s+\S|[A-Z][\w'’-]+ [A-Z]{1,3}[,\s]).*\b(?:19|20)\d\d\b/.test(t)) { refs++; continue }
      if (o.label === 'formula') { const f = { kind: 'equation', no: ++E, name: `Equation ${E}`, text: /formula-not/.test(t) ? '' : t, page: o.page, box: o.box }; found.push(f); L.push(`[${f.name}]`); continue }
      if (!t || (o.label === 'caption' && O.some((x) => x.kind !== 'text' && x.text && x.text.includes(t)))) continue
      if (!title && (o.label === 'title' || (o.label === 'section_header' && (t.length > 34 || !read.pdf)))) title = t
      L.push(head ? `\n## ${t}` : o.label === 'list_item' ? `- ${t}` : t); continue
    }
    if (skip && !o.text) continue; const c = o.kind === 'table' ? clean(o) : { text: tidy(o.text) }; if (o.kind === 'table') { if (!CAP.test(c.text)) { const near = O.filter((x) => x.kind === 'text' && x.page === o.page && x.box && o.box && /^table\s*[\dIVX]/i.test(tidy(x.text)) && o.box.y - x.box.y > -14 && o.box.y - x.box.y < 90).at(-1); if (near) c.text = tidy(near.text) } if (c.rows.length < 2 || c.rows[0].length < 2) continue }
    const table = o.kind === 'table', no = table ? ++T : ++F, own = CAP.exec(c.text), named = own?.[2] ? `${/^tab/i.test(own[1]) ? 'Table' : /^fig/i.test(own[1]) ? 'Figure' : own[1]} ${own[2]}${/continued/i.test(c.text) ? ' (continued)' : ''}` : ''
    const f = { kind: o.kind, no, name: named || `${table ? 'Table' : 'Picture'} ${read.pdf ? `on page ${o.page || 1}` : no}`, text: c.text, page: o.page, box: o.box, url: o.url || '' }; if (table) Object.assign(f, { rows: c.rows, doubt: c.doubt, why: o.why || [], sure: !c.doubt.size, checked: !!o.checked, mended: o.mended || 0, notes: o.notes || [] })
    found.push(f); L.push(`[${f.name} stands here${c.text ? `: ${c.text}` : ''}]`)
  }
  return { name, walls, size, cite, title: title || name.replace(/\.\w+$/, ''), body: L.join('\n').trim(), refs, found, read, pages: Object.keys(size).length }
}

/* ---------- for the request ---------- */
export const MOST = 90e3
const cells = (r) => r.map((c) => (c || '·').replace(/\|/g, '\\|')).join(' | ')
/* a name for a chart: what stands lowered or raised is written _{…} and ^{…} */
const named = (c, forms) => formed(c, forms, esc).replace(/<sub>([^<]*)<\/sub>/g, '_{$1}').replace(/<sup>([^<]*)<\/sup>/g, '^{$1}').replace(/\|/g, '\\|')
/* pics: the found things that can be shown as a picture, in the order they are numbered */
/* What a talk of this length holds. The order never changes: a longer one goes further down the list, a shorter one never starts lower. */
const ORDER = ['The answer: what was found, with its number, what it is compared with, and how large or small that is. If several methods, models or groups were compared, give the value of every one, from the plainest to the best.', 'Who or what was studied, how many, where, for how long, and how many had the outcome.', 'What drives the answer: each finding by name with its own size, such as a ratio, a difference or a rate, and its interval or p value if the document gives them. A list of names without sizes is not enough.', 'How sure it is: the limits that matter most, what it does not show, and what it means for this audience.', 'How it was done: the design, what was measured and when, how it was compared.', 'Further results: over time, in groups, in stricter tests, and what did not hold.', 'The background, the question, and how the groups differed at the start.']
/* n: how many slides, 0: a length in minutes, nothing: the AI decides */
export function plan(n, page) {
  if (page) return `What to take from it, the most important first:\n${ORDER.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n${/columns|finding/.test(page) ? 'It is one sheet, not a deck. Point 1 is the finding in large words. Points 7, 5, 2, 3, 6 and 4 become its items, in that order, and short. Two to four of its tables, charts or pictures stand in the items they belong to.' : 'It is one page that people read in a few seconds. Take from the document only what they need for that.'}`
  const all = ORDER.map((t, i) => `${i + 1}. ${t}`).join('\n'), rule = n === 1 ? 'One slide must hold points 1 to 4 and be clear without a speaker: who and how many, the result beside every value it is compared with, the two or three strongest single findings with their sizes, and the main limit. No cover. Use cards with 3 or 4 items, one for each point, each with a short name of what it holds (not of a place or a figure), and up to 70 words. Leave out figures, unless one panel says more than the numbers.'
    : n === 2 ? '2 slides hold points 1 to 4, all of them. No cover. The first holds points 1 and 2: the values that are compared, and under the heading a sentence that says who was studied, where, how many, for how long and how many had the outcome. The second holds points 3 and 4. Up to 60 words on each.'
    : n && n < 4 ? `${n} slides hold points 1 to 4, all of them. No cover. A slide may carry two points, and up to 55 words.` : n && n < 7 ? `${n} slides: point 1 is the heading of the first slide. Points 1 to 4 each get room, and point 5 as far as it fits.` : n && n < 10 ? `${n} slides: the first is a cover: its heading is the answer in words, and under it who was studied and which paper this is. Points 1 to 4 each get a slide of their own, then 5 and 6.` : n ? `${n} slides: the first is a cover: its heading is the answer in words, and under it who was studied and which paper this is. Points 1 to 4 each get a slide of their own, and point 3 may have two. Then 5, 6 and 7.` : n === 0 ? 'Points 1 to 4 always come first. Go further down only as far as the time allows.'
    : 'You choose the number of slides. The deck should cover the whole document so that somebody who has not read it can follow and judge it. Before writing, list for yourself every separate finding, method step and limit that this audience would miss if it were left out, and give each main one a slide. A short report or a memo often needs 4 to 7 slides, a research paper 10 to 16, a long one with many results up to 20. Stop when the next slide would only repeat or pad. The first slide is a cover: its heading is the answer in words, and under it who was studied and which paper this is. The second introduces the subject: what is known, what is missing, and what this work asks. Then points 1 to 6, each main finding of point 3 and point 6 on a slide of its own, with its figure if one shows it.'
  return `What to take from it, the most important first:\n${all}\n${rule}\nTell it in the order that is easiest to follow. Every added slide brings a finding that was not there before, not the same one in other words, and no number stands on two slides unless the last one sums up.`
}
export function brief(doc, pics, { slides, sees = false, page = '' } = {}) {
  const T = doc.found.filter((f) => f.kind === 'table' && !f.off), cut = doc.body.length > MOST
  return `The document. Everything on the slides comes from it.${/\[Equation \d+: /.test(doc.body) ? ' In a formula, ^ stands before raised letters and _ before lowered ones. On a slide write them with <sup> and <sub>.' : ''}
Name of the file: ${doc.name}
-----
${doc.cite ? `Its authors, as the paper itself names them: ${doc.cite}\n` : ''}${doc.body.slice(0, MOST)}${cut ? '\n[The rest is left out because it is too long.]' : ''}
-----
${T.length ? `\nIts tables. Row 0 holds the names of the columns, and · is a blank cell.\n${T.map((f) => `\nTable no. ${f.no}, called "${f.name}"${f.text ? `. ${f.text}` : ''}${f.sure ? '' : `\n(Some cells could not be read for certain: ${[...f.doubt].slice(0, 12).map((x) => { const [r, c] = x.split(',').map(Number); return `row ${r} column ${c + 1}` }).join(', ')}. Say nothing about those values.)`}${f.notes?.length ? `\nNotes under it: ${f.notes.join(' ')}` : ''}\nColumns: ${f.rows[0].map((_, k) => k + 1).join(' | ')}\n${f.rows.map((r, i) => `${i}: ${cells(r)}`).join('\n')}`).join('\n')}

How to put a table on a slide. Never write its cells yourself. Name what you want, and Slidewren puts in the exact cells:
<table from="1" rows="1,3-5" cols="1,2,4"/> with from: the number of the table, at most 7 rows and 5 columns. Row 0 always comes along. A row that belongs to a group, such as Female under "Gender, n (%)", needs the row of its group above it.
<chart type="bars" from="1" label="1" values="3" rows="1-6"/> with label: the column that names each bar, values: one or two columns of plain numbers. Only for numbers of the same kind.
For numbers from a table that stand in a sentence, a heading or a <big>, copy them letter by letter.
` : ''}${pics.length ? `\nIts pictures. Show one with <art><img src="forma:picture-N" alt="what it shows"/></art> on a picture or cover slide, or with <item><img src="forma:picture-N" alt=""/><p>caption</p></item> on a photos slide with fit="whole". Never draw a copy of a plot or make up its numbers: show the picture.\n${pics.map((f, i) => `forma:picture-${i + 1} is ${f.name}${f.text ? `: ${f.text.slice(0, 420)}` : ''}`).join('\n')}\n${sees ? 'Letters in a figure with several panels are too small to read on a slide. So show only the panel you speak about: <img src="forma:picture-N" part="0,62,100,96" alt=""/> with part: left, top, right, bottom in percent of the whole picture. Look at the picture to find them, and keep the title, the names on the axes and the legend inside. Another part of the same picture may stand on another slide. ' + REBUILD + ' ' : 'Each picture is used once at most. '}${askPanels(pics.map((f, i) => ({ tag: `forma:picture-${i + 1}`, name: f.name, list: f.panels || [] })).filter((f) => f.list.length), true)}A plot that carries a main finding gets a slide of its own, kind picture, with a heading that says what it shows and a <source> that names the figure. Do not show a figure only to fill a slide. ${sees ? 'A flow chart or scheme with small print cannot be read on a slide: rebuild it.' : 'You cannot see the pictures, so tell a flow chart as steps or numbers from the words of the document, and never make up its boxes.'}\n` : ''}
How to choose
- ${plan(slides, page)}
- Numbers that the audience should compare stand side by side, on the slide, not only in the aside. The slide names what they measure, such as "tonnes per hectare" or "share of voters", in the heading or beside them. Above a row of numbers, a <p> under the heading says it: "Yield of each variety, in tonnes per hectare".
- Say in full what a short form means the first time it stands on a slide.
- If the document calls something modest, exploratory or uncertain, so do you, in the same place as the number. Claim no more than its words: what it calls associated is not predicted, caused or proven.
- Say which way a difference goes, in plain words: which group had more, or rose more. Where the document subtracts in an unusual order, a minus sign alone misleads. Between two groups at one time a value is higher or lower. It rises or falls only within the same group over time.
- What the authors offer as an explanation stays one: "may reflect", "could point to".
- Leave out the list of references. Under a slide, <source> names the authors, the journal and the year as the document gives them, and the table or figure, such as "Rao et al., Soil Science 2021, Table 2". Name the file only if the document gives no authors.
- Do not add facts from anywhere else, not even well-known ones.`
}

/* ---------- the answer ---------- */
const range = (t, last, first) => { const out = []; for (const p of String(t || '').split(/[,;\s]+/).filter(Boolean)) { const m = /^(\d+)(?:-(\d+))?$/.exec(p); if (!m) continue; for (let i = +m[1]; i <= Math.min(+(m[2] ?? m[1]), last); i++) if (i >= first && !out.includes(i)) out.push(i) } return out }
const at = (tag, k) => new RegExp(`\\b${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined) ?? ''
/* a number written in a cell, for a chart. null: the cell holds more than one, or none */
export const single = (c) => { const m = /^[<>≤≥~≈]?\s*([-−]?\s*[\d,]*\.?\d+)\s*(?:%)?\s*(?:±\s*[\d.,]+|\([^()]*\)|\[[^\[\]]*\])?\s*[*†‡§a-c]*$/.exec(tidy(c)); if (!m) return null; const v = m[1].replace(/[\s,]/g, '').replace('−', '-'); return /^-?\d*\.?\d+$/.test(v) ? v : null }
/* → { text, notes }. pic(table) gives the number of its picture, for a table whose cells are not certain */
/* kg/m 2 is kg/m² */
const power = (t) => String(t ?? '').replace(/(\/\s?(?:k|c|m|d)?m) ?([23])(?=\s*[)\]]|\s*$)/g, (_, u, d) => u + (d === '2' ? '²' : '³')).replace(/² \)/g, '²)').replace(/³ \)/g, '³)')
export function expand(all, doc, pic = () => 0) {
  const T = new Map(doc.found.filter((f) => f.kind === 'table').map((f) => [f.no, f])), notes = [], shown = (f) => { const n = pic(f); return n ? `<art><img src="forma:picture-${n}" alt="${esc(f.name)}"/></art>` : '' }
  const parts = all.replace(/<(table|chart)\b([^>]*\bfrom\s*=[^>]*?)\/?>(?:[^<]*<\/\1\s*>)?/gi, (tag, kind, a) => {
    const f = T.get(parseInt(at(a, 'from').replace(/\D+/g, ''))); if (!f) { notes.push('A slide asked for a table that the document does not have, so it was left out.'); return '' }
    const N = f.rows.length - 1, W = f.rows[0].length; let R = range(at(a, 'rows'), N, 1); if (!R.length) R = Array.from({ length: Math.min(N, 7) }, (_, i) => i + 1)
    const bad = (C) => [0, ...R].some((r) => C.some((c) => f.doubt.has(`${r},${c - 1}`)))
    if (kind.toLowerCase() === 'table') { let C = range(at(a, 'cols'), W, 1); if (!C.length) C = Array.from({ length: Math.min(W, 5) }, (_, i) => i + 1); if (bad(C)) { notes.push(`${f.name} is shown as a picture, because some of its cells could not be read for certain.`); return shown(f) } const tr = (r, t) => `<tr>${C.map((c) => `<${t}>${formed(power(f.rows[r][c - 1]), f.forms, esc)}</${t}>`).join('')}</tr>`; return `<table>${tr(0, 'th')}${R.map((r) => tr(r, 'td')).join('')}</table>` }
    const l = range(at(a, 'label') || '1', W, 1)[0] || 1, V = range(at(a, 'values') || '2', W, 1).slice(0, 3), rows = R.map((r) => [f.rows[r][l - 1], ...V.map((v) => single(f.rows[r][v - 1]))]).filter((r) => r[0] && r.slice(1).every((x) => x !== null))
    if (bad([l, ...V]) || !V.length || rows.length < 2) { notes.push(`${f.name} could not be drawn as a chart, so it is shown as it is.`); return bad([l, ...V]) || !V.length ? shown(f) : `<table><tr>${[l, ...V].map((c) => `<th>${esc(f.rows[0][c - 1])}</th>`).join('')}</tr>${R.slice(0, 7).map((r) => `<tr>${[l, ...V].map((c) => `<td>${esc(f.rows[r][c - 1])}</td>`).join('')}</tr>`).join('')}</table>` }
    const head = [l, ...V].map((c) => named(f.rows[0][c - 1] || (c === l ? 'Name' : `Column ${c}`), f.forms)); return `<chart ${a.replace(/\b(from|rows|cols|label|values)\s*=\s*("[^"]*"|'[^']*')/gi, '').trim()}>\n${head.join(' | ')}\n${rows.map((r) => r.map((c, i) => (i ? esc(c) : named(c, f.forms))).join(' | ')).join('\n')}\n</chart>`
  }).split(/(<(own|script|style|pre|code|svg)\b[\s\S]*?<\/\2\s*>|<[^>]*>)/gi); /* p = 0.04 stays on one line. Only in words, never in a tag or in code */
  const text = parts.map((x, i) => (i % 3 === 0 ? (x || '').replace(/\b([pPnNrR]) (=|≤|≥|&lt;|&gt;) (?=[\d.])/g, '$1\u00a0$2\u00a0') : i % 3 === 1 ? x || '' : '')).join(''); return { text, notes: [...new Set(notes)] }
}
/* numbers of a slide that stand nowhere in the document. words: what the slide shows */
const numbers = (t) => [...String(t).normalize('NFKC').replace(/[−–]/g, '-').matchAll(/\d+(?:[,\u202f ]\d{3})+(?:\.\d+)?|\d+(?:[.·]\d+)?/g)].map((m) => m[0].replace(/[,\u202f ]/g, '').replace('·', '.')).map((x) => (x.includes('.') ? x.replace(/0+$/, '').replace(/\.$/, '') : x))
/* Forty-eight plots are 48 */
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
const spelt = (t) => [...t.toLowerCase().matchAll(new RegExp(`\\b(?:(${TENS.join('|')})(?:[- ](${ONES.slice(1, 10).join('|')}))?|(${ONES.slice(11).join('|')}))\\b`, 'g'))].map((m) => String(m[1] ? 20 + 10 * TENS.indexOf(m[1]) + (m[2] ? ONES.indexOf(m[2]) : 0) : ONES.indexOf(m[3])))
export function strange(slides, doc, more = '') {
  const all = [doc.body, doc.title, doc.name, more, ...doc.found.flatMap((f) => [f.text, ...(f.rows || []).flat()])].join('\n'), known = new Set([...numbers(all), ...spelt(all)])
  return slides.map((t, i) => ({ n: i + 1, list: [...new Set(numbers(t))].filter((x) => !(Number.isInteger(+x) && +x <= 10) && !known.has(x)) })).filter((x) => x.list.length)
}
/* ---------- the paper stays with the deck, for the chat ---------- */
/* what is kept of a document: its words, not its pages. pics: the tag of a picture in the deck → what it is */
export const shelved = (doc, pics = {}) => { let room = 24e6; return { name: doc.name, title: doc.title, cite: doc.cite || '', body: doc.body.slice(0, 400e3), found: doc.found.map((f) => ({ name: f.name, text: f.text || '' })), pics, figs: doc.found.filter((f) => f.kind === 'figure' && f.url && !f.off && (room -= f.url.length) > 0).slice(0, 40).map((f) => ({ name: f.name, text: f.text || '', letters: f.letters || [], url: f.url })) } }
/* the whole figures of the document stay beside the deck, so the chat can use one that no slide shows, or another panel of one. They are not part of the file that is saved */
export const askFigures = (L) => (L.length ? `

Figures of the document. Each can go on a slide even if no slide shows it yet
${L.map((f) => `- ${f.tag}: ${f.name}${f.text ? `. ${tidy(f.text).replace(/^(figure|fig\.?|scheme)\s*\w+\s*[:.|]?\s*/i, '').slice(0, 110)}` : ''}`).join('\n')}
- Show one as <img src="${L[0].tag}" alt="what it shows"/>, inside <art> on a picture slide. Never draw a copy of a plot from the document and never make up points for one.` : '')
const NAMED = /\b(fig(?:ure)?s?|tab(?:le)?s?|scheme|eq(?:uation)?s?)\.?\s*\(?([A-Z]?\d+)/gi, short = (k) => k.toLowerCase().slice(0, 2), wordsOf = (t) => tidy(t).toLowerCase().match(/[\p{L}\d][\p{L}\d.⁻⁰¹²³⁴-⁹-]{2,}/gu) || []
/* the passages that matter for a request: those that name the same figure or table, then those that share its rarer words. ask: what was asked, slide: what stands there */
export function passages(doc, ask, slide = '', most = 6000) {
  const P = doc.body.split(/\n+/).map(tidy).filter((p) => p.length > 30), N = P.map((p) => new Set(wordsOf(p))), many = new Map(); for (const S of N) for (const w of S) many.set(w, (many.get(w) || 0) + 1)
  const of = (t) => new Set([...String(t).matchAll(NAMED)].map((m) => short(m[1]) + m[2])), want = of(ask + ' ' + slide), weigh = new Map(); for (const [t, k] of [[ask, 3], [slide, 1]]) for (const w of wordsOf(t)) if (many.has(w)) weigh.set(w, Math.max(weigh.get(w) || 0, k * Math.log(1 + P.length / many.get(w))))
  const score = P.map((p, i) => { let s = 0; for (const [w, k] of weigh) if (N[i].has(w)) s += k; s /= Math.sqrt(8 + N[i].size); const here = of(p), hit = [...want].filter((x) => here.has(x)).length; return s + (hit ? (/^\[/.test(p) ? 100 : 20) : 0) })
  let room = most; const take = []; for (const i of P.map((_, i) => i).sort((a, b) => score[b] - score[a])) { if (score[i] < 0.6 || room < 200) break; const p = P[i].slice(0, 1800); if (p.length > room) continue; room -= p.length; take.push([i, p]) }
  return take.sort((a, b) => a[0] - b[0]).map(([i, p], k, A) => (k && A[k - 1][0] < i - 1 ? '[…]\n' : '') + p).join('\n')
}
export const askPaper = (doc, text) => (text ? `

From ${doc.name.replace(/[<>]/g, '')}, the document this deck was made from
-----
${text}
-----
This is only to look things up. Take numbers and claims from it letter by letter, name nothing that stands neither there nor on the slides, and add nothing from it that I did not ask for.` : '')
