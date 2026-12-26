// A chat's answer brought into your deck. Numbers that only count slides are never merged: they are worked out again at the end.
import { Source, walk, kids, isEl, attr, classes, textOf, tidy } from './source.mjs'
import { merge, pair, norm } from './merge.mjs'
import { counted, recount, piece, pages, totals, SHOWN } from './slides.mjs'
import { rules, declarations } from './css.mjs'
import { addRule, addCss } from './style.mjs'

const parents = (s) => { const up = new Map(); const go = (n) => kids(n).forEach((c) => { if (isEl(c)) { up.set(c, n); go(c) } }); go(s.tree); return up }
const sig = (n) => (n?.tagName || '') + '.' + (classes(n || {})[0] || '')
/* the slides of another version of the deck, by what the slides of this one look like */
export function slidesLike(T, B, ids) {
  const S = ids.map((id) => B.node(id)).filter(Boolean); if (!S.length) return []; const tags = new Set(S.map((n) => n.tagName)), common = classes(S[0]).filter((c) => !SHOWN.test(c) && S.every((n) => classes(n).includes(c))), up = parents(B), homes = new Set(S.map((n) => sig(up.get(n)))), out = []
  const is = (n, p) => tags.has(n.tagName) && T.id(n) && (common.length ? common.every((c) => classes(n).includes(c)) : homes.has(sig(p)))
  const go = (p) => { for (const n of kids(p)) if (isEl(n)) { if (is(n, p)) { if (!common.length) { const k = out.length; go(n); if (out.length > k) continue } out.push(T.id(n)) } else go(n) } }; go(T.tree); return out
}
/* a row of marks, one for each slide, that say nothing of their own */
const plainMark = (n, d) => norm(n).replace(/\s(class|aria-current|aria-selected|tabindex)="[^"]*"/g, '').replace(new RegExp(`\\s(${d.attrs.map((a) => a.name).join('|') || '-'})="[^"]*"`, 'g'), '').replace(/>\s*\d+\s*</g, '><')
const pure = (s, d) => new Set(d.ids.map((id) => plainMark(s.node(id), d))).size === 1

/* gives the chat's version the first version's slide numbers, so only real changes are left */
export function uncount(T, tIds, B, bIds) {
  if (bIds.length < 2 || !tIds.length) return; const c = counted(B, bIds), sB = bIds.map((id) => B.node(id)), to = pair(sB, tIds.map((id) => T.node(id)), null, true), from = new Map([...to].map(([i, j]) => [j, i]))
  tIds.forEach((id, j) => { const i = from.get(j), b = i === undefined ? null : sB[i]
    for (const a of c.attrs) { const v = b ? attr(b, a.name) : a.a + (900 + j) + a.z; if (attr(T.node(id), a.name) !== undefined && attr(T.node(id), a.name) !== v) T.setAttr(T.node(id), a.name, v) }
    for (const k of c.lead) { const n = T.node(id), L = classes(n), want = !!b && classes(b).includes(k); if (L.includes(k) !== want) T.setAttr(n, 'class', (want ? [...L, k] : L.filter((x) => x !== k)).join(' ') || null) }
    if (c.pages && b) { const p = pages(T, T.node(id)), q = pages(B, b); if (p.length === 1 && q.length === 1) { const l = p[0].t.sourceCodeLocation, m = q[0].t.sourceCodeLocation; T.edit([{ start: l.startOffset, end: l.endOffset, text: B.text.slice(m.startOffset, m.endOffset) }]) } } })
  if (tIds.length !== bIds.length) T.edit(totals(T, [tIds.length]).map((x) => ({ ...x, text: String(bIds.length) })))
  const upB = parents(B); for (const d of c.dots) if (pure(B, d)) { const home = sig(upB.get(B.node(d.ids[0]))), tag = B.node(d.ids[0]).tagName, row = [...walk(T.tree)].find((p) => sig(p) === home && kids(p).filter(isEl).length === tIds.length && kids(p).filter(isEl).every((x) => x.tagName === tag && T.id(x))); if (!row) continue; const L = kids(row).filter(isEl); T.edit([{ start: piece(T, L[0])[0], end: T.range(L.at(-1))[1], text: B.text.slice(piece(B, B.node(d.ids[0]))[0], B.range(B.node(d.ids.at(-1)))[1]) }]) }
}
/* after the merge: one mark for each slide, and every number right */
export function count(W, ids, was, seen) {
  if (!ids.length || !was) return; for (const d of was.dots) { d.ids = d.ids.filter((id) => W.node(id)); if (!d.pure || !d.ids.length) continue
    while (d.ids.length > ids.length) { const [a, b] = piece(W, W.node(d.ids.at(-1))); W.edit([{ start: a, end: b, text: '' }]); d.ids.pop() }
    while (d.ids.length < ids.length) { const n = W.node(d.ids.at(-1)), [a, b] = piece(W, n), lead = W.range(n)[0] - a, id = W.next++; W.edit([{ start: b, end: b, text: W.text.slice(a, b).replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/g, '').replace(/(class\s*=\s*["'][^"']*?)\s*\b(?:active|current)\b/, '$1').replace(/\s+aria-(?:current|selected)\s*=\s*("[^"]*"|'[^']*')/g, ''), ids: [[lead, id]] }]); d.ids.push(id) } }
  recount(W, ids, { ...was, totals: [...new Set([was.n, ...seen])] })
}

/* names that css and the slides share: .card, #hero, var(--coral), a movement, a font */
const namesIn = (sel) => [...sel.matchAll(/[.#][\w-]+/g)].map((m) => m[0])
const used = (s) => { const out = new Set(); for (const e of walk(s.tree)) { for (const c of classes(e)) out.add('.' + c); if (attr(e, 'id')) out.add('#' + attr(e, 'id')) } return out }
const sheet = (s) => [...walk(s.tree)].filter((e) => e.tagName === 'style' && s.inner(e)).flatMap((e) => rules(s.text, ...s.inner(e)))
const vars = (s) => { const out = new Map(); for (const r of sheet(s)) if (r.selector) for (const d of declarations(s.text, r.open, r.close)) if (d.prop.startsWith('--') && !out.has(d.prop)) out.set(d.prop, { selector: r.selector, value: d.value }); return out }

/* B: what was sent, M: yours, T: the chat's. Slides by number in each */
export function bring({ B, bIds = [], M, mIds = [], T, choice = new Map(), linked = false, tidied = false }) {
  /* numbers left over from another life of the deck would join the wrong pieces, so they must fit nearly everywhere */
  if (linked) { let n = 0, fit = 0; for (const e of walk(B.tree)) { const m = M.node(B.id(e)); if (m) { n++; if (m.tagName === e.tagName && (classes(m)[0] === classes(e)[0] || attr(m, 'id') === attr(e, 'id'))) fit++ } } linked = n > 0 && fit / n > 0.85 }
  const t = new Source(T.text, { assets: M.assets, enc: M.enc }); t.back(T.keep()); const tIds = slidesLike(t, B, bIds), tN = tIds.length; uncount(t, tIds, B, bIds)
  const model = mIds.length > 1 ? counted(M, mIds) : null; if (model) for (const d of model.dots) d.pure = pure(M, d)
  const go = (guard) => merge(B, M, t, { choice, slides: mIds, linked, guard }); let r = go(new Set())
  /* a style the chat dropped stays when something of yours still wears it */
  const inT = used(t), inW = used(r.source), guard = new Set(); for (const d of r.list) if (d.kind === 'css' && d.drop && d.taken && namesIn(d.name).some((n) => !inT.has(n) && inW.has(n))) guard.add(d.key); if (guard.size) r = go(guard)
  const W = r.source, have = vars(W), had = vars(M); let kept = [...guard].length
  for (const [v, d] of had) if (!have.has(v) && new RegExp(`var\\(\\s*${v}(?![\\w-])`).test(W.text)) { addRule(W, /:root|html/.test(d.selector) ? ':root' : d.selector, { [v]: d.value }); kept++ }
  const now = sheet(W), key = (x) => x.at + ':' + (x.name || ''); for (const x of sheet(M)) if (x.at === 'keyframes' && !now.some((y) => key(y) === key(x)) && new RegExp(`animation(?:-name)?\\s*:[^;}"]*(?<![\\w-])${x.name}(?![\\w-])`).test(W.text)) { addCss(W, M.text.slice(x.start, x.end)); kept++ }
  const family = (s, x) => /font-family\s*:\s*["']?([^"';}]+)/.exec(s.text.slice(x.start, x.end))?.[1].trim(), faces = new Set(now.filter((x) => x.at === 'font-face').map((x) => family(W, x))); for (const x of sheet(M)) if (x.at === 'font-face') { const f = family(M, x); if (f && !faces.has(f) && now.some((y) => y.selector && new RegExp(`font(?:-family)?\\s*:[^;}]*${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(W.text.slice(y.start, y.end)))) { addCss(W, M.text.slice(x.start, x.end)); kept++ } }
  const want = new Set([...mIds, ...r.made]), ids = []; const go2 = (n) => { for (const c of kids(n)) if (isEl(c)) want.has(W.id(c)) ? ids.push(W.id(c)) : go2(c) }; go2(W.tree); if (r.list.some((d) => d.taken)) count(W, ids, model, [tN, bIds.length])
  return { ...r, source: W, text: W.text, ids, kept }
}
export { textOf, tidy }
