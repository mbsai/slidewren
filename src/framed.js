// Choosing how a slide is arranged: where its heading stands, and how the points, cards or figures on it stand. The words stay as they are.
import { el } from './dom.js'
import { S, src, say, undo, edit, fire, thumbs } from './app.js'
import { walk, attr, kids, isEl, classes, textOf } from './source.mjs'
import { FRAMES, PIECES, framesFor, arranger, framed, layoutArgs } from './frames.mjs'
import { own } from './blank.mjs'
import { PARTS, PARTED } from './poster.mjs'
import { supply } from './again.js'
import { sketch } from './new.js'
import { sizes } from './settle.js'
import { safely, section, btn } from './panel.js'

const has = (n, c) => [...walk(n)].find((e) => classes(e).includes(c)), kidsOf = (n) => kids(n).filter(isEl), placed = (e) => /position:\s*absolute/.test(attr(e, 'style') || '')
/* what a slide is: its kind, how many things are on it, and whether something large stands beside its words. Nothing for a slide that was not made here */
export function shapeOf(n) {
  const C = classes(n); if (!C.includes('slide') || C.some((c) => /^(free|bleed|full|w)$/.test(c))) return null; const K = C.map((c) => /^k-(\w+)$/.exec(c)?.[1]).find(Boolean), top = kidsOf(n).filter((e) => !/^(footer|aside|style|script)$/.test(e.tagName) && !placed(e))
  if (K) { if (K === 'sheet' || K === 'split') return null; const b = has(n, 'b'), L = b && has(b, K === 'agenda' ? 'agenda' : 'lines') || b && has(b, 'points'), m = /^(points|agenda)$/.test(K) ? (L ? kidsOf(L).length : 0) : b ? kidsOf(b).length : 0; const figs = K === 'numbers' && b ? [...walk(b)].filter((e) => classes(e).includes('fig')) : []; return { kind: K, m, drawn: (!!figs.length || K === 'cards') && !!(b && has(b, 'art')), long: Math.max(0, ...figs.map((e) => textOf(e).trim().length)), art: C.includes('with') || /^(chart|picture)$/.test(K) && !!(b && classes(b).some((c) => /^(side|over)$/.test(c))) } }
  if (C.includes('title')) return { kind: 'cover', m: 0, art: false }; if (C.includes('section')) return { kind: 'section', m: 0, art: false }; if (C.includes('say')) return { kind: 'say', m: 0, art: false }; if (!top.some((e) => e.tagName === 'h2')) return null
  const L = top.find((e) => /^(ul|ol)$/.test(e.tagName) && !classes(e).includes('refs')); if (L) return { kind: 'points', m: kidsOf(L).length, art: false }; const cols = top.find((e) => classes(e).includes('cols')); if (cols) return { kind: classes(cols).length > 1 || classes(cols).includes('thanks') ? 'other' : 'compare', m: 2, art: false }; return { kind: 'picture', m: 0, art: false }
}
const slides = (s) => [...walk(s.tree)].filter((e) => e.tagName === 'section' && classes(e).includes('slide')), here = () => S.list?.slides[S.cur]?.id
/* how a new slide stands, so that it differs from the one before it */
export function frameNext(s, kind, i) {
  const look = own(s); if (!look) return null; const A = arranger(look), [k, m, art] = layoutArgs(kind), L = slides(s), before = L[i] && attr(L[i], 'data-frame') || ''; let set = null
  for (const n of L.slice(0, i + 1)) { const z = shapeOf(n); if (z) A(z.kind, z.m, z.art, '', z.drawn, z.long) } set = A(k, m, art); if (!/^(cover|close|section|quote|say|number)$/.test(k) && set.frame === before) { const o = A(k, m, art); if (o.frame !== before) set = o } return set
}
/* another look brings its own arrangements. What somebody chose by hand stays */
export function rearrange(s, look) {
  if (!/data-forma-frames=/.test(s.text)) return; framed(s, walk, attr); const A = arranger(look)
  for (const id of slides(s).map((n) => s.id(n))) { const z = shapeOf(s.node(id)); if (!z) continue; const o = A(z.kind, z.m, z.art, '', z.drawn, z.long); if (attr(s.node(id), 'data-picked') !== undefined) continue; s.setAttr(s.node(id), 'data-frame', o.frame || null); s.setAttr(s.node(id), 'data-items', o.items || null) }
}
/* the words of drafted slides get the largest size that fits, after a change of arrangement. only: one slide, or all of them */
export async function settled(only = null) {
  const s = src(); if (!/class="slide k /.test(s.text)) return; const l = S.deck.past.at(-1), Z = await sizes(S.deck.source.full?.() || s.text).catch(() => []), L = slides(src()).map((n) => src().id(n)); if (!Z.length || !l || S.deck.past.at(-1) !== l) return
  const E = L.map((id, i) => [id, Z[i]]).filter(([id, z]) => z && (!only || id === only) && classes(src().node(id)).includes('k')); for (const [id, z] of E) S.stage?.tell('style', { ids: [id], props: { '--k': String(z.k), '--h': String(z.h) } })
  edit(l.label, (t) => { for (const [id, z] of E) t.setStyle(t.node(id), { '--k': String(z.k), '--h': String(z.h) }) }, { key: (l.key ||= 'frame' + (only || 'all')), join: true })
}
async function choose(id, what, v, label) {
  if (!(await safely(label, (s) => { framed(s, walk, attr); s.setAttr(s.node(id), what, v || null); s.setAttr(s.node(id), 'data-picked', '1') }))) return
  await settled(id); fire('recharts', true); thumbs.all(); fire('redraw')
}
export function frameSection() {
  if (S.list?.how !== 'file' || !own(src())) return []; const id = here(), n = id && src().node(id), z = n && shapeOf(n), C = n ? classes(n) : []; if (C.includes('k-sheet') && C.some((c) => PARTED.test(c.replace(/^f-/, '')) && /^f-/.test(c))) { const pick = (what, L, label, said) => { const now = attr(n, what) || ''; return section(label, el('div.pieces', { role: 'group', 'aria-label': said }, ...Object.entries(L).map(([k, name]) => btn(name, async () => { if (k === now) return; if (!(await safely('Change ' + label.toLowerCase(), (s) => { supply(s, {}); s.setAttr(s.node(id), what, k || null) }))) return; await settled(id); thumbs.all(); fire('redraw') }, { 'aria-pressed': String(k === now) })))) }; return [pick('data-parts', PARTS, 'Headings of the parts', 'How the parts are marked off'), C.includes('f-finding') ? null : pick('data-edge', { '': 'None', frame: 'Frame' }, 'Edge of the sheet', 'Edge of the sheet')] } if (!z) return []; const tall = /data-forma-shape="/.test(src().text.slice(0, 2000)); if (tall) return []
  const can = framesFor(z.kind, z.m, z.art), now = attr(n, 'data-frame') || '', items = attr(n, 'data-items') || '', P = PIECES[z.kind] && Object.fromEntries(Object.entries(PIECES[z.kind]).filter(([k]) => !(z.drawn && z.kind === 'numbers') || k === items || !/^(lead|rows)$/.test(k))); if (can.length < 2 && !P) return []
  const main = section('Arrangement', el('div.frames', { role: 'group', 'aria-label': 'Where the heading stands' }, ...can.map((k) => el('button', { type: 'button', title: FRAMES[k].name, 'aria-label': `Arrangement: ${FRAMES[k].name}`, 'aria-pressed': String(k === now), onclick: () => k !== now && choose(id, 'data-frame', k, 'Change the arrangement') }, sketch(FRAMES[k].pic)))))
  return [main, P ? section('Items', el('div.pieces', { role: 'group', 'aria-label': 'How the things on the slide stand' }, ...Object.entries(P).map(([k, name]) => btn(name, () => k !== items && choose(id, 'data-items', k, 'Change how they stand'), { 'aria-pressed': String(k === items) })))) : null]
}
