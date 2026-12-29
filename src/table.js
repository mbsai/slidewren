// Tables: choosing a size, filling them from a spreadsheet, and looking after whole columns.
import { crossed } from './crossed.js'
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, src, undo, typeInto, made, stopTyping } from './app.js'
import { safely, btn, apply, swatches } from './panel.js'
import { walk, attr, escapeText, textOf, tidy, classes } from './source.mjs'
import { evenOut, gridOf, placeOf, addRow, addCol, join, split, moveRow, moveCol, sortRows, totalRow, headings, rowsText, forChart, figureOf, STYLES, PACE, TABLE } from './cells.mjs'
import { addCss } from './style.mjs'
import { contrast } from './css.mjs'

/* text from a spreadsheet or a csv file as rows of cells */
export function cells(t, by) {
  t = t.replace(/\r\n?/g, '\n').replace(/^\ufeff/, ''); const first = t.split('\n')[0], sep = by || t.includes('\t') ? '\t' : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',', out = [['']]; let q = false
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
  document.body.append(crossed(box, 'New table')); const b = at.getBoundingClientRect(); box.style.left = Math.min(b.left, innerWidth - box.offsetWidth - 8) + 'px'; box.style.top = b.bottom + 4 + 'px'; const away = (e) => { if (!box.contains(e.target)) shut() }, shut = () => { box.remove(); removeEventListener('pointerdown', away, true) }; setTimeout(() => addEventListener('pointerdown', away, true), 0)
  box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { shut(); at.focus() } else if (e.key === 'Enter' && e.target.type === 'number') make() }); paint(); rows.select()
}
/* writes rows into a table from one cell on; the table grows when they need more room */
export async function fill(id, table, rows) {
  const at = placeOf(src(), table, id); if (!at) return; const wide = Math.max(...rows.map((r) => r.length)); let lost = 0, more = false
  if (await safely('Paste cells', (s) => {
    for (let G = gridOf(s, table); G.h < at.y + rows.length; G = gridOf(s, table)) { addRow(s, table, G.h - 1); more = true; const r = gridOf(s, table).R.at(-1); if (/height/.test(attr(s.node(r), 'style') || '')) s.setStyle(s.node(r), { height: null }) } for (let G = gridOf(s, table); G.w < at.x + wide; G = gridOf(s, table)) (addCol(s, table, G.w - 1), (more = true)); evenOut(s, table)
    const G = gridOf(s, table); s.edit(rows.flatMap((r, y) => r.map((t, x) => { const q = G.M[at.y + y][at.x + x]; if (!q || q.y !== at.y + y || q.x !== at.x + x) { if (t) lost++; return null } const [a, b] = s.inner(s.node(q.id)) || []; return a === undefined ? null : { start: a, end: b, text: escapeText(t) } })).filter(Boolean)) }, { keep: [table] })) { made(table); const many = rows.length * wide; say(many === 1 ? 'One cell filled in.' : `${rows.length} × ${wide} cells filled in.${lost ? ` ${lost} ${lost === 1 ? 'value' : 'values'} fell on joined cells and ${lost === 1 ? 'was' : 'were'} left out.` : ''}`, ['Undo', () => undo()], lost ? 10000 : 5000); await S.fitTable?.(table) }
}
/* what was copied, as rows: with tabs from a spreadsheet, else one cell for each line */
export const pastedCells = (t) => { t = t.replace(/\r\n?/g, '\n').replace(/\n+$/, ''); return t.includes('\t') || /(^|\n)"[^"\n]*\n/.test(t) ? cells(t, '\t') : t.split('\n').map((l) => [l.trim()]) }
on('cells', ({ id, text }) => { const t = [...walk(src().tree)].find((e) => e.tagName === 'table' && [...walk(e)].some((c) => src().id(c) === id)); if (t) fill(id, src().id(t), pastedCells(text)) })
const pick = (ids) => stopTyping().then(() => S.stage.tell('select', { ids }))
const button = (i, t, go, o = {}) => el('button.ib', { type: 'button', title: t, 'aria-label': t, onclick: go, ...o }, icon(i))
/* the cells that are picked, and their columns */
export function columnTools(p, P = [p]) {
  if (!p?.table || !P.every((x) => /^t[dh]$/.test(x.tag) && x.table === p.table)) return []
  const T = p.table, G = gridOf(src(), T), Q = P.map((x) => G.C.find((q) => q.id === x.id)).filter(Boolean); if (!Q.length) return []; const ids = Q.map((q) => q.id), cols = [...new Set(Q.flatMap((q) => Array.from({ length: q.cs }, (_, i) => q.x + i)))], rows = [...new Set(Q.flatMap((q) => Array.from({ length: q.rs }, (_, i) => q.y + i)))], keep = P.map((x) => x.id), name = cols.length > 1 ? `${cols.length} columns` : 'Column', q0 = Q[0], top = G.C.filter((q) => q.cs === 1 && q.x === cols[0])[0], width = /(?:^|;)\s*width:\s*([\d.]+)%/.exec(attr((top && src().node(top.id)) || {}, 'style') || '')?.[1] || ''
  const each = (label, L, props) => safely(label, (s) => { for (const id of L) s.setStyle(s.node(id), props) }, { keep }), inCols = () => [...new Set(G.M.flatMap((r) => cols.map((x) => r[x])).filter((q) => q && q.cs === 1).map((q) => q.id))], go = async (label, fn) => { let why = ''; const ok = await safely(label, (s) => { why = fn(s) || '' }, { keep }); if (why) say(why); return ok && !why }
  const w = el('input', { type: 'number', min: 3, max: 95, value: width, placeholder: 'auto', 'aria-label': 'Column width in percent', 'data-go': 1 }); w.addEventListener('change', () => safely('Column width', (s) => { const g = gridOf(s, T); for (const x of cols) { const c = g.C.find((q) => q.x === x && q.cs === 1); if (c) s.setStyle(s.node(c.id), { width: +w.value ? +w.value + '%' : null }) } }, { keep }))
  const joined = Q.length === 1 && (q0.cs > 1 || q0.rs > 1), one = Q.length === 1
  return [el('section', el('h3', one ? 'Cell' : `${Q.length} cells`), el('div.row', el('span.lab', 'Pick'), btn('Row', () => pick([...new Set(rows.flatMap((y) => G.M[y]).filter(Boolean).map((q) => q.id))]), { class: 'quiet' }), btn('Column', () => pick([...new Set(G.M.flatMap((r) => cols.map((x) => r[x])).filter(Boolean).map((q) => q.id))]), { class: 'quiet' }), btn('All cells', () => pick(G.C.map((q) => q.id)), { class: 'quiet' })),
    one ? null : el('div.row', el('span.lab', 'Fill'), swatches(p.style?.back, (c) => each('Fill the cells', ids, { 'background-color': c }), { none: true })),
    el('div.row', el('span.lab', 'Words'), ...[['top', I.WordsTop, 'At the top of the cell'], ['middle', I.WordsMiddle, 'In the middle of the cell'], ['bottom', I.WordsBottom, 'At the bottom of the cell']].map(([v, i, t]) => button(i, t, () => each('Words in the cell', ids, { 'vertical-align': v })))),
    one ? null : btn('Join into one cell', () => go('Join cells', (s) => join(s, T, ids)), { class: 'wide', id: 'join' }), joined ? btn('Split into single cells', () => go('Split the cell', (s) => (split(s, T, ids[0]), '')), { class: 'wide', id: 'split' }) : null),
    el('section', el('h3', name), el('div.row', el('span.lab', 'Line up'), ...[['left', I.Left, 'Left'], ['center', I.Center, 'Middle'], ['right', I.Right, 'Right']].map(([v, i, t]) => el('button.ib', { type: 'button', title: t, 'aria-label': `${name}: ${t}`, onclick: () => each('Line up the column', inCols(), { 'text-align': v }) }, icon(i)))), el('div.row', el('span.lab', 'Width'), w, el('span', '%'), btn('All the same', () => go('Columns of the same width', (s) => { for (const q of gridOf(s, T).C) if (/(?:^|;)\s*width:/.test(attr(s.node(q.id), 'style') || '')) s.setStyle(s.node(q.id), { width: null }); const g = gridOf(s, T), part = Math.round(1000 / g.w) / 10; for (const q of g.C) if (q.y === 0) s.setStyle(s.node(q.id), { width: part * q.cs + '%' }) }), { class: 'quiet', title: 'Every column gets the same width' })),
      one ? el('div.row', el('span.lab', 'Sort'), btn('Up', () => go('Sort the rows', (s) => sortRows(s, T, q0.x, false)), { class: 'quiet', title: 'Smallest or A first' }), btn('Down', () => go('Sort the rows', (s) => sortRows(s, T, q0.x, true)), { class: 'quiet', title: 'Largest or Z first' })) : null,
      one ? el('div.row', el('span.lab', 'Move'), button(I.Up, 'Move the row up', () => go('Move the row', (s) => moveRow(s, T, q0.y, -1))), button(I.Down, 'Move the row down', () => go('Move the row', (s) => moveRow(s, T, q0.y, 1))), button(I.ArrowL, 'Move the column left', () => go('Move the column', (s) => moveCol(s, T, q0.x, -1))), button(I.ArrowR, 'Move the column right', () => go('Move the column', (s) => moveCol(s, T, q0.x, 1)))) : null)].filter(Boolean)
}
/* the whole table */
export function tableTools(p) {
  const T = p.table, n = src().node(T); if (!n) return []; const s0 = src(), G = gridOf(s0, T), K = classes(n), now = (o) => Object.keys(o).find((k) => k && K.includes('fm-' + k)) || '', cell = /^t[dh]$/.test(p.tag), keep = [p.id], file = S.list?.how === 'file'
  const wear = async (label, all, k, more) => { const look = more ? await S.stage.ask('look') : null; await safely(label, (s) => { if (k) addCss(s, TABLE[k]); const c = classes(s.node(T)).filter((x) => !all.includes(x.replace(/^fm-/, '')) || !x.startsWith('fm-')); if (k) c.push('fm-' + k); s.setAttr(s.node(T), 'class', c.join(' ') || null); if (look) { const t = S.chartColours(look)[0] || '#20262b'; s.setStyle(s.node(T), k === 'head' ? { '--fm-t': t, '--fm-u': contrast('#ffffff', t) >= 4.5 ? '#ffffff' : '#111111' } : { '--fm-t': null, '--fm-u': null }) } }, { keep }) }
  const choose = (name, L, v, set) => { const e = el('select', { 'aria-label': name, title: name, 'data-go': 1 }, Object.entries(L).map(([k, t]) => el('option', { value: k }, t))); e.value = v; e.addEventListener('change', () => set(e.value)); return e }, tick = (t, on, set) => el('label.check', t === 'Viewers can sort it' ? { title: 'By clicking a heading, while you present or in the finished file' } : {}, (() => { const c = el('input', { type: 'checkbox', checked: on, 'data-go': 1 }); c.addEventListener('change', () => set(c.checked)); return c })(), t)
  const act = (t, w, o = {}) => btn(t, () => S.tableDo(p, w), o), firstRow = G.C.filter((q) => q.y === 0), firstCol = G.C.filter((q) => q.x === 0 && q.y > 0), heads = firstRow.length > 0 && firstRow.every((q) => q.head), sort = attr(n, 'data-sort') !== undefined, numbers = rowsText(s0, T).slice(1).some((r) => r.slice(1).some((t) => figureOf(t) !== null))
  return [cell ? el('section', el('h3', 'Table'), el('div.grid2', act('Row above', 'above'), act('Row below', 'row'), act('Column before', 'before'), act('Column after', 'col'), act('Remove row', 'norow'), act('Remove column', 'nocol'))) : null,
    el('section', el('h3', cell ? 'Whole table' : 'Table'), el('div.row', choose('Style of the table', STYLES, now(STYLES), (k) => wear('Style of the table', Object.keys(STYLES), k, true)), choose('Room between rows', PACE, now(PACE), (k) => wear('Room between rows', Object.keys(PACE), k))),
      tick('First row holds the headings', heads, (on) => safely('Heading row', (s) => headings(s, T, on), { keep })), tick('First column stands out', K.includes('fm-first') || (firstCol.length > 0 && firstCol.every((q) => q.head)), (on) => (on || K.includes('fm-first') ? wear('First column', ['first'], on ? 'first' : '') : safely('First column', (s) => headings(s, T, false, true), { keep }))), tick('Last row is the total', K.includes('fm-last'), (on) => wear('Last row', ['last'], on ? 'last' : '')),
      G.h > 2 && file ? tick('Viewers can sort it', sort, (on) => S.sorting?.(T, on)) : null,
      numbers ? el('div.row', btn('Add a row of totals', async () => { let k = 0; await safely('Add totals', (s) => { addCss(s, TABLE.last); k = totalRow(s, T); const c = classes(s.node(T)); if (!c.includes('fm-last')) s.setAttr(s.node(T), 'class', [...c, 'fm-last'].join(' ')) }, { keep }); if (!k) say('No column holds only numbers, so there is nothing to add up.', ['Undo', () => undo()]) }, { class: 'quiet' }), btn('Make a chart from it', () => fire('chartfrom', forChart(src(), T)), { class: 'quiet' })) : null)].filter(Boolean)
}
S.addRow = async (id, t) => { if (t) await S.tableDo({ id, table: t }, 'row') }
export { textOf, tidy, typeInto, apply }
