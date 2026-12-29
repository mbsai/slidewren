// Diagrams of boxes and arrows, changed by hand: across or down, a new box, an arrow between two of them. Slidewren works out the places again each time.
import { S, say, src } from './app.js'
import { safely, btn } from './panel.js'
import { el, icon } from './dom.js'
import * as I from './icons.js'
import { placed, flowStyle, boxStyle, stageTag } from './flow.mjs'
import { sizes } from './settle.js'
import { resize } from './again.js'
import { heightOf, roomBelow } from './size.mjs'
import { attr, walk, kids, isEl, classes, textOf, tidy, Source } from './source.mjs'

const open = (k) => { const s = new Source('', { assets: src().assets, enc: src().enc, name: src().name }); s.back(k); return s }
const has = (e, c) => classes(e).includes(c), ofFlow = (s, id) => { for (let n = s.node(id); n; n = n.parentNode) if (n.tagName && attr(n, 'data-play') === 'flow') return n; return null }
/* the boxes as they stand in the file */
function read(s, n) {
  const says = kids(n).filter((e) => isEl(e) && has(e, 'say')).map((e) => [...(attr(e, 'data-of') || '').split(' '), tidy(textOf(e))])
  return kids(n).filter((e) => isEl(e) && has(e, 'n') && attr(e, 'id')).map((e) => { const D = [...walk(e)], t = (re) => D.filter((d) => re.test(d.tagName || '')).map((d) => tidy(textOf(d))).filter(Boolean), id = attr(e, 'id'), h = t(/^h[1-6]$/)[0] || '', P = t(/^p$/), li = t(/^li$/); return { id, me: s.id(e), h: h || (P.length || li.length ? '' : tidy(textOf(e))), P, li, to: (attr(e, 'data-to') || '').split(' ').filter(Boolean), by: attr(e, 'data-by') || '', part: attr(e, 'data-part') || '', far: has(e, 'far'), ways: says.filter((x) => x[0] === id).map(([, to, say]) => ({ to, say })) } })
}
const slideAt = (s, n) => { let x = n; while (x && !(x.tagName === 'section' && classes(x).includes('slide'))) x = x.parentNode; return x }
/* every box gets its place anew. What was moved or stretched by hand goes back into the row */
function arrange(s, id, dir) {
  let n = s.node(id); const B = read(s, n), deck = slideAt(s, n), top = [...walk(deck)].find((e) => has(e, 'top')), P = placed(B, { w: 1272, h: roomBelow(heightOf(s.text)) - (top ? 46 : 0), dir }); if (!P) return
  s.setAttr(n, 'data-dir', P.dir); const st = Object.fromEntries(flowStyle(P).split(/;\s*/).map((x) => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()] })); s.setStyle(s.node(id), { '--gx': null, '--gy': null, ...st })
  for (const b of B) s.setStyle(s.node(b.me), { 'grid-area': boxStyle(P, b.id).replace(/^grid-area:\s*/, ''), translate: null, left: null, top: null, width: null, height: null, position: null })
  const old = kids(s.node(id)).filter((e) => isEl(e) && has(e, 'stage')).map((e) => s.range(e)); if (old.length) s.edit(old.map(([a, b]) => ({ start: a, end: b, text: '' })))
  if (P.stages.length) { n = s.node(id); const first = kids(n).find((e) => isEl(e) && has(e, 'n')), at = s.range(first)[0], e = document.createElement('i'); s.edit([{ start: at, end: at, text: P.stages.map((g) => { e.textContent = g.part; return stageTag({ ...g, part: e.innerHTML }) }).join('\n') + '\n' }]) }
}
/* tries it on a copy first, for the largest letters that fit */
async function again(label, id, dir, change, keep) {
  const now = src(), T = open({ ...now.keep(), ids: S.list.slides.map((x) => x.id) }), n0 = ofFlow(now, id), flow = now.id(n0), way = dir || attr(n0, 'data-dir') || '', at = S.cur; let made = 0
  const go = (s) => { made = change ? change(s, flow) : 0; arrange(s, flow, way) }; go(T); const z = (await sizes(T.give(T.text)))[at]
  if (await safely(label, (s) => { go(s); if (z) resize(s, at, z) }, { keep: () => [made || keep || flow] }) && z) { const px = Math.round(24 * z.k); if (px < 18) say(`The words are ${px} high now, and 18 is the least that reads well from a chair. ${dir ? 'The other direction, fewer words' : 'Fewer words'} or two slides would help.`, null, 9000) }
}
const nameOf = (s, id) => attr(s.node(id) || {}, 'id')
/* after a box: the arrow goes on to the new one */
const after = (box) => (s, flow) => { const n = s.node(box), ids = read(s, s.node(flow)).map((b) => b.id), base = (attr(n, 'id') || 'box').replace(/-?b?\d+$/, '') || 'box'; let k = ids.length + 1; while (ids.includes(`${base}-b${k}`)) k++; const id = `${base}-b${k}`, part = attr(n, 'data-part'), raw = `<div class="n" id="${id}"></div>`; s.setAttr(n, 'data-to', [...(attr(n, 'data-to') || '').split(' ').filter(Boolean), id].join(' ')); const end = s.range(s.node(box))[1]; s.edit([{ start: end, end, text: '\n' + raw }]); const e = [...walk(s.node(flow))].find((x) => attr(x, 'id') === id); if (part) s.setAttr(e, 'data-part', part); const f = [...walk(s.node(flow))].find((x) => attr(x, 'id') === id), at = s.inner(f)[0]; s.edit([{ start: at, end: at, text: '<h3>[Your next box]</h3>' }]); newSay(s, flow, `${attr(s.node(box), 'id')} ${id}`); return s.id([...walk(s.node(flow))].find((x) => attr(x, 'id') === id)) }
/* an arrow from one box to another, or none any more. The boxes stay where they are */
const sayAt = (s, flow, of) => kids(s.node(flow)).find((x) => isEl(x) && has(x, 'say') && attr(x, 'data-of') === of), newSay = (s, flow, of) => { if (sayAt(s, flow, of)) return; const [, z] = s.inner(s.node(flow)); s.edit([{ start: z, end: z, text: `<i class="say" data-of="${of}"></i>\n` }]) }
function arrow(s, flow, a, b) {
  const to = nameOf(s, b), n = s.node(a), me = attr(n, 'id'), L = (attr(n, 'data-to') || '').split(' ').filter(Boolean), had = L.includes(to); s.setAttr(n, 'data-to', (had ? L.filter((x) => x !== to) : [...L, to]).join(' ') || null)
  if (had) { const e = sayAt(s, flow, `${me} ${to}`); if (e) { const [x, y] = s.range(e); s.edit([{ start: x, end: y, text: '' }]) } return 0 }
  for (const x of [a, b]) if (attr(s.node(x), 'data-by')) { s.setAttr(s.node(x), 'data-by', null); s.setAttr(s.node(x), 'class', classes(s.node(x)).filter((c) => c !== 'note').join(' ')) } newSay(s, flow, `${me} ${to}`); return s.id(sayAt(s, flow, `${me} ${to}`))
}
/* also for the Delete key */
export function takeArrow(id) { const s = src(), n = s.node(id), flow = s.id(ofFlow(s, id)), [a, b] = attr(n, 'data-of').split(' ').map((k) => s.id([...walk(s.node(flow))].find((e) => attr(e, 'id') === k))); return safely('Remove arrow', (x) => arrow(x, flow, a, b), { keep: [] }) }
/* the buttons for what is picked */
export function diagramTools(P) {
  if (P.length === 1 && P[0].way && P[0].id) { const s = src(), n = s.node(P[0].id); /* it may just have been drawn anew */ if (!n || !attr(n, 'data-of')) return []; const flow = s.id(ofFlow(s, P[0].id)), box = (k) => s.id([...walk(s.node(flow))].find((e) => attr(e, 'id') === k)), [a, b] = attr(n, 'data-of').split(' ').map(box); const turn = (x) => { const ia = nameOf(x, a), ib = nameOf(x, b), list = (k) => (attr(x.node(k), 'data-to') || '').split(' ').filter(Boolean); if (list(b).includes(ia)) return void arrow(x, flow, a, b); x.setAttr(x.node(a), 'data-to', list(a).filter((k) => k !== ib).join(' ') || null); x.setAttr(x.node(b), 'data-to', [...list(b), ia].join(' ')); const e = sayAt(x, flow, `${ia} ${ib}`); x.setAttr(e, 'data-of', `${ib} ${ia}`) }; return a && b ? [el('section', el('h3', 'Diagram'), btn([icon(I.Trash, 14), 'Take the arrow away'], () => takeArrow(P[0].id), { class: 'wide' }), btn('Turn it round', () => safely('Turn the arrow round', turn, { keep: [P[0].id] }), { class: 'wide', title: 'From the second box to the first' }), el('p.note', 'Double-click the arrow to write on it.'))] : [] }
  const s = src(), p = P[0]; if (!p?.id || S.list?.how !== 'file') return []; const n = ofFlow(s, p.id); if (!n) return []; const flow = s.id(n), box = (q) => { for (let x = s.node(q.id); x && x !== n; x = x.parentNode) if (x.parentNode === n) return has(x, 'n') && attr(x, 'id') ? s.id(x) : 0; return 0 }, B = P.map(box), dir = attr(n, 'data-dir')
  if (P.length > 2 || (P.length === 2 && (!B[0] || !B[1] || B[0] === B[1] || ofFlow(s, P[1].id) !== n))) return []
  if (P.length === 2) { const on = (attr(s.node(B[0]), 'data-to') || '').split(' ').includes(nameOf(s, B[1])); return [el('section', el('h3', 'Diagram'), btn([icon(I.ChevronRight, 14), on ? 'Take the arrow away' : 'Arrow from the first to the second'], () => { let id = 0; return safely(on ? 'Remove arrow' : 'Arrow', (s) => { id = arrow(s, flow, B[0], B[1]) }, { keep: () => (id ? [id] : B) }) }, { class: 'wide' }))] }
  return [el('section', el('h3', 'Diagram'), el('div.grid2', btn('Across', () => again('Diagram across', flow, 'across', null, p.id), { 'aria-pressed': String(dir !== 'down') }), btn('Down', () => again('Diagram down', flow, 'down', null, p.id), { 'aria-pressed': String(dir === 'down') })), B[0] ? btn([icon(I.Plus, 14), 'New box after this one'], () => again('New box', flow, '', after(B[0])), { class: 'wide' }) : null, btn('Put the boxes in order', () => again('Put in order', flow, '', null, p.id), { class: 'wide', title: 'Boxes that were moved go back to their places' }))]
}
