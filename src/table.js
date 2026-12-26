// Tables: choosing a size, filling them from a spreadsheet, and looking after whole columns.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, src, undo, typeInto, made } from './app.js'
import { safely, btn, apply } from './panel.js'
import { walk, kids, isEl, attr, escapeText, textOf, tidy } from './source.mjs'

export const rowsOf = (s, id) => [...walk(s.node(id))].filter((e) => e.tagName === 'tr').map((r) => ({ r, c: kids(r).filter((c) => isEl(c) && /^t[dh]$/.test(c.tagName)) }))
/* text from a spreadsheet or a csv file as rows of cells */
export function cells(t) {
  t = t.replace(/\r\n?/g, '\n').replace(/^\ufeff/, ''); const first = t.split('\n')[0], sep = first.includes('\t') ? '\t' : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',', out = [['']]; let q = false
  for (let i = 0; i < t.length; i++) { const c = t[i], row = out.at(-1); if (q) { if (c === '"' && t[i + 1] === '"') { row[row.length - 1] += '"'; i++ } else if (c === '"') q = false; else row[row.length - 1] += c } else if (c === '"' && !row.at(-1)) q = true; else if (c === sep) row.push(''); else if (c === '\n') out.push(['']); else row[row.length - 1] += c }
  while (out.length > 1 && out.at(-1).every((c) => !c.trim())) out.pop(); return out.map((r) => r.map((c) => c.trim()))
}
export const tabular = (t) => /\t/.test(t) && !/^\s*<\w/.test(t)
const NUM = /^[^\w\s]?\s*[(−–-]?[£$€¥₹]?\d[\d,.\s]*[^\d]{0,4}\)?$/
/* a column of numbers lines up on the right, also when a cell or two says “new” or “n/a” */
const right = (rows) => rows[0].map((_, x) => { const L = rows.slice(1).map((r) => r[x]).filter(Boolean), n = L.filter((c) => NUM.test(c)).length; return x > 0 && n > 0 && n >= L.length * 0.75 && L.every((c) => NUM.test(c) || c.length < 12) })
/* the inside of a new table */
export function tableHtml(rows, head = true) {
  const R = right(rows), cell = (t, x, v) => `<${t}${R[x] ? ' style="text-align: right"' : ''}>${escapeText(v ?? '')}</${t}>`, W = Math.max(...rows.map((r) => r.length)), line = (r, t) => `<tr>${Array.from({ length: W }, (_, x) => cell(t, x, r[x])).join('')}</tr>`
  return `${head ? `<thead>${line(rows[0], 'th')}</thead>\n` : ''}<tbody>\n${rows.slice(head ? 1 : 0).map((r) => line(r, 'td')).join('\n')}\n</tbody>`
}
/* the small window behind the Table button */
export function sizeBox(at, done) {
  $('.sizebox')?.remove(); let r = 4, c = 3; const rows = el('input', { type: 'number', min: 1, max: 40, value: r, 'aria-label': 'Rows' }), cols = el('input', { type: 'number', min: 1, max: 14, value: c, 'aria-label': 'Columns' }), head = el('input', { type: 'checkbox', checked: true }), area = el('textarea', { rows: 3, placeholder: 'Or paste cells from a spreadsheet here', 'aria-label': 'Cells from a spreadsheet', spellcheck: 'false' })
  const grid = el('div.squares', { 'aria-hidden': 'true' }), paint = () => $$('i', grid).forEach((n) => n.classList.toggle('on', +n.dataset.y < rows.value && +n.dataset.x < cols.value)); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) grid.append(el('i', { 'data-x': x, 'data-y': y }))
  grid.addEventListener('pointermove', (e) => { const d = e.target.dataset; if (d.x) { rows.value = +d.y + 1; cols.value = +d.x + 1; paint() } }); grid.addEventListener('click', () => make()); rows.oninput = cols.oninput = paint
  const make = () => { if (area.value.trim()) { shut(); return done(cells(area.value), head.checked) } r = Math.max(1, Math.min(40, +rows.value || 1)); c = Math.max(1, Math.min(14, +cols.value || 1)); shut(); done(Array.from({ length: r }, (_, y) => Array.from({ length: c }, (_, x) => (y || !head.checked ? '' : `Column ${x + 1}`))), head.checked) }
  area.addEventListener('paste', (e) => { const t = e.clipboardData.getData('text/plain'); if (t.trim()) { e.preventDefault(); shut(); done(cells(t), head.checked) } })
  const box = el('div.menu.sizebox', { role: 'dialog', 'aria-label': 'New table' }, grid, el('div.row', el('label', 'Rows', rows), el('label', 'Columns', cols)), el('label.check', head, 'First row holds the headings'), area, el('button.main', { type: 'button', onclick: make }, 'Make it'))
  document.body.append(box); const b = at.getBoundingClientRect(); box.style.left = Math.min(b.left, innerWidth - box.offsetWidth - 8) + 'px'; box.style.top = b.bottom + 4 + 'px'; const away = (e) => { if (!box.contains(e.target)) shut() }, shut = () => { box.remove(); removeEventListener('pointerdown', away, true) }; setTimeout(() => addEventListener('pointerdown', away, true), 0)
  box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { shut(); at.focus() } else if (e.key === 'Enter' && e.target.type === 'number') make() }); paint(); rows.select()
}
const bare = (h) => h.replace(/(<[^>]*?)\s+id\s*=\s*("[^"]*"|'[^']*')/g, '$1'), hollow = (s, c) => { const [a, b] = s.tag(c); return bare(s.text.slice(a, b)) + `</${c.tagName}>` }
const endOf = (s, n) => { const [a, b] = s.range(n); return n.sourceCodeLocation.endTag ? b : a + s.text.slice(a, b).trimEnd().length }
export const where = (id, table) => { const G = rowsOf(src(), table), n = src().node(id); for (let y = 0; y < G.length; y++) { const x = G[y].c.findIndex((c) => c === n || [...walk(c)].includes(n)); if (x >= 0) return [y, x] } return null }
/* writes rows into a table from one cell on; the table grows when they need more room */
export async function fill(id, table, rows) {
  const at = where(id, table); if (!at) return; const [y0, x0] = at, wide = Math.max(...rows.map((r) => r.length))
  if (await safely('Paste cells', (s) => {
    for (;;) { const G = rowsOf(s, table); if (G.length >= y0 + rows.length) break; const { r, c } = G.at(-1), end = endOf(s, r), [a, b] = s.tag(r), gap = /\n?[ \t]*$/.exec(s.text.slice(0, s.range(r)[0]))[0], body = c.every((x) => x.tagName === 'th') && G.length === 1; let t = bare(s.text.slice(a, b)) + c.map((x) => hollow(s, x)).join('') + '</tr>'; if (body) t = t.replace(/<(\/?)th\b/g, '<$1td'); s.edit([{ start: end, end, text: gap + t }]) }
    for (;;) { const G = rowsOf(s, table); if (Math.min(...G.map((g) => g.c.length)) >= x0 + wide) break; s.edit(G.filter((g) => g.c.length < x0 + wide && g.c.length).map((g) => { const c = g.c.at(-1), end = endOf(s, c); return { start: end, end, text: hollow(s, c) } })) }
    const G = rowsOf(s, table); s.edit(rows.flatMap((r, y) => r.map((t, x) => { const c = G[y0 + y].c[x0 + x], [a, b] = s.inner(c) || []; return a === undefined ? null : { start: a, end: b, text: escapeText(t) } })).filter(Boolean)) }, { keep: [table] })) { made(table); say(`${rows.length} × ${wide} cells filled in.`, ['Undo', () => undo()], 5000) }
}
on('cells', ({ id, text }) => { const t = [...walk(src().tree)].find((e) => e.tagName === 'table' && [...walk(e)].some((c) => src().id(c) === id)); if (t) fill(id, src().id(t), cells(text.includes('\t') ? text : text.split('\n').map((l) => `"${l.replace(/"/g, '""')}"`).join('\n'))) })
/* a whole column at once */
export function columnTools(p, P = [p]) {
  if (!p?.table || !P.every((x) => /^t[dh]$/.test(x.tag) && x.table === p.table)) return []
  const at = where(p.id, p.table); if (!at) return []; const cols = [...new Set(P.map((x) => where(x.id, x.table)?.[1]).filter((x) => x >= 0))], G = rowsOf(src(), p.table), width = /(?:^|;)\s*width:\s*([\d.]+)%/.exec(attr(G[0].c[cols[0]] || {}, 'style') || '')?.[1] || '', name = cols.length > 1 ? `${cols.length} columns` : 'Column'
  const all = (label, props) => safely(label, (s) => { const ids = rowsOf(s, p.table).flatMap((g) => cols.map((x) => g.c[x]).filter(Boolean).map((c) => s.id(c))); for (const id of ids) s.setStyle(s.node(id), props) }, { keep: P.map((x) => x.id) })
  const w = el('input', { type: 'number', min: 3, max: 95, value: width, placeholder: 'auto', 'aria-label': 'Column width in percent', 'data-go': 1 }); w.addEventListener('change', () => safely('Column width', (s) => { for (const x of cols) { const c = rowsOf(s, p.table)[0].c[x]; if (c) s.setStyle(c, { width: +w.value ? +w.value + '%' : null }) } }, { keep: P.map((x) => x.id) }))
  const sort = attr(src().node(p.table), 'data-sort') !== undefined
  return [el('section', el('h3', name), el('div.row', el('span.lab', 'Line up'), ...[['left', I.Left, 'Left'], ['center', I.Center, 'Middle'], ['right', I.Right, 'Right']].map(([v, i, t]) => el('button.ib', { type: 'button', title: t, 'aria-label': `${name}: ${t}`, onclick: () => all('Line up the column', { 'text-align': v }) }, icon(i, 15)))), el('div.row', el('span.lab', 'Width'), w, el('span', '%'))),
    G.length > 2 && el('section', el('label.check', (() => { const c = el('input', { type: 'checkbox', checked: sort, 'data-go': 1 }); c.addEventListener('change', () => S.sorting?.(p.table, c.checked)); return c })(), 'Viewers can sort it by clicking a heading'))].filter(Boolean)
}
S.addRow = async (id, t) => { if (t) await (await import('./insert.js')).tableDo({ id, table: t }, 'row') }
export { textOf, tidy, typeInto, apply }
