// "Present point by point": from one timeline or row of steps to a slide for each point of interest, and what can be changed about it later.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, src, edit, undo, goTo, show, stopTyping, made, thumbs } from './app.js'
import { btn } from './panel.js'
import { another } from './insert.js'
import { change, why } from './motion.js'
import { setTurn, SPEEDS, turnOf } from './motion.mjs'
import { attr, classes, kids, isEl, walk, tidy, textOf } from './source.mjs'
import { FAMILY } from './ways.mjs'
import { addCss } from './style.mjs'
import * as sl from './slides.mjs'
import { own, slide, footOf } from './blank.mjs'
import { frameNext as nextSet } from './framed.js'
import { TOURCSS, MOVES, boxCss, isStrip, stripsOf, wholesOf, pointsOf, labelOf, restOf, freeName, freePoint, stripHtml, toldHtml, follow } from './tour.mjs'

const up = (n, f) => { for (; n && n.tagName; n = n.parentNode) if (f(n)) return n; return null }
/* the timeline, the steps or the strip that holds what is picked */
const boxOf = (id) => up(id && src().node(id), (n) => isStrip(n) || classes(n).some((x) => FAMILY[x]))
const ids = () => S.list.slides.map((x) => x.id), slideOf = (s, n) => up(n, (e) => ids().includes(s.id(e))), can = () => S.list?.how === 'file' && !why() && !/^\.reveal/.test(S.list.sel || '')
const stepsIn = (n) => (isStrip(n) ? attr(n, 'data-of') === 'steps' : classes(n).some((x) => FAMILY[x] === 'flow'))
const ofTrack = (s, name) => stripsOf(s, name).map((n) => ({ key: attr(n, 'data-at'), id: s.id(n), slide: s.id(slideOf(s, n) || {}) })).filter((x) => x.slide)

/* small moving pictures of the motions, drawn with the same style as the slides */
const looks = () => { if (!$('#tourcss')) document.head.append(el('style', { id: 'tourcss' }, TOURCSS)) }
function sample(move, steps) {
  looks(); const strip = el('div.fm-tour', { 'data-move': move, ...(steps ? { 'data-of': 'steps' } : {}), style: { '--n': '5', '--at': '1', 'font-size': '6.5px', '--wc': 'var(--pencil)', '--paper': '#fff' } }, ['2019', '2020', '2021', '2022', '2023'].map((t, i) => el('div', { style: { '--i': String(i) } }, el('b', t)))), css = boxCss(move)
  return el('span.tourpic', { 'aria-hidden': 'true' }, strip, el('span.tourtold', { style: css }, el('i'), el('i'), el('i')))
}
const calm = matchMedia('(prefers-reduced-motion: reduce)')
function dance(pic) { if (calm.matches) return; stopDance(pic); const strip = $('.fm-tour', pic), told = $('.tourtold', pic), E = 'cubic-bezier(.45,0,.2,1)'; pic.moves = [strip.animate([{ '--at': 1, easing: E }, { '--at': 2, offset: 0.35 }, { '--at': 2, offset: 0.5, easing: E }, { '--at': 3, offset: 0.85 }, { '--at': 3 }], { duration: 3600, iterations: Infinity }), told.animate([{ opacity: 1 }, { opacity: 0, offset: 0.1 }, { opacity: 0, offset: 0.25 }, { opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.6 }, { opacity: 0, offset: 0.75 }, { opacity: 1, offset: 0.9 }, { opacity: 1 }], { duration: 3600, iterations: Infinity })] }
const stopDance = (pic) => { pic.moves?.forEach((a) => a.cancel()); pic.moves = null }
try { CSS.registerProperty({ name: '--at', syntax: '<number>', inherits: true, initialValue: '0' }) } catch {}

export async function tourBox(id) {
  await stopTyping(); const s = src(), n = boxOf(id); if (!n) return; const steps = stepsIn(n), name = attr(n, 'data-track') || '', L = name && isStrip(n) ? pointsOf(n) : kids(n).filter(isEl), P = L.map((e) => ({ label: labelOf(s, e), rest: restOf(s, e), key: attr(e, 'data-point') || '' })).filter((p) => p.label), had = name ? ofTrack(s, name) : []
  if (P.length < 2) return say(steps ? 'Two steps at least are needed for this.' : 'Two dates at least are needed for this.')
  let move = (name && attr(stripsOf(s, name)[0], 'data-move')) || 'middle'; const has = (p) => !!p.key && had.some((x) => x.key === p.key), text = (h) => { const d = el('div'); d.innerHTML = h; return tidy(d.textContent) }
  const checks = P.map((p) => el('input', { type: 'checkbox', checked: has(p) || !had.length, disabled: has(p) })), cards = Object.entries(MOVES).map(([k, m]) => { const pic = sample(k, steps), b = btn([pic, el('b', m.name), el('small', m.say)], () => { move = k; cards.forEach((c) => c.setAttribute('aria-pressed', String(c === b))) }, { 'aria-pressed': String(k === move), 'data-k': k }); for (const e of ['pointerenter', 'focus']) b.addEventListener(e, () => dance(pic)); for (const e of ['pointerleave', 'blur']) b.addEventListener(e, () => stopDance(pic)); return b })
  const whole = el('input', { type: 'checkbox' }), shut = () => { d.close(); d.remove() }, count = () => checks.filter((c) => c.checked && !c.disabled).length, go = btn('', async () => { const want = P.map((p, i) => checks[i].checked && !has(p)); shut(); await build(id, { move, want, whole: whole.checked }) }, { class: 'main' }), tell = () => { const k = count(); go.textContent = k ? `Make ${k} slide${k > 1 ? 's' : ''}` : had.length ? 'Use this motion' : 'Make the slides'; go.disabled = !k && !had.length && !whole.checked }
  const tick = btn('None', () => { const all = checks.some((c) => c.checked && !c.disabled); checks.forEach((c) => c.disabled || (c.checked = !all)); tell(); tick.textContent = all ? 'All' : 'None' }, { class: 'quiet' }); checks.concat(whole).forEach((c) => c.addEventListener('change', tell)); tell()
  const d = el('dialog.ask.tourbox', { 'aria-label': 'Present point by point' }, el('h2', 'Present point by point'), el('p.note', `Every ${steps ? 'step' : 'date'} you tick gets a slide for its details. When you present, the ${steps ? 'steps' : 'timeline'} travels from one to the next.`),
    el('div.tourcols', el('section', el('div.tourhead', el('h3', steps ? 'Which steps' : 'Which dates'), P.length > 2 ? tick : null), el('div.tourpoints', P.map((p, i) => el('label.check', checks[i], el('span', el('b', text(p.label)), p.rest ? el('small', text(p.rest)) : null, has(p) ? el('small', 'Has its slide') : null)))), name && had.length ? null : el('label.check', whole, 'Show it whole again at the end')), el('section', el('div.tourhead', el('h3', 'How it moves')), el('div.tourmoves', { role: 'group', 'aria-label': 'How it moves' }, cards))), el('div.row', go, btn('Cancel', shut)))
  d.addEventListener('cancel', () => d.remove()); document.body.append(d); d.showModal(); cards.find((c) => c.dataset.k === move)?.focus()
}
/* makes the slides, all in one step */
async function build(id, { move, want, whole }) {
  const s0 = src(), n0 = boxOf(id), steps = stepsIn(n0), box = s0.id(n0), from = isStrip(n0), had = attr(n0, 'data-track'), look = await S.stage.ask('look'), R = await S.stage.ask('room'), foot = footOf(s0, ids()), mine = !!own(s0), here = s0.id(slideOf(s0, n0)), wc = /--fm:\s*([^;]+)/.exec(attr(n0, 'style') || '')?.[1]; if (!here) return
  const dress = (wc ? `; --fm: ${wc}` : '') + (mine ? '' : `; --paper: ${look.back}; color: ${look.ink}`), px = Math.round(Math.min(R.w * 0.0185, R.h * 0.04) * 10) / 10, fresh = []; let all = ids(), first = null
  const ok = await change('Present point by point', (s) => {
    addCss(s, TOURCSS); const name = had || freeName(s); if (!had) s.setAttr(s.node(box), 'data-track', name)
    const L = from ? pointsOf(s.node(box)) : kids(s.node(box)).filter(isEl).filter((e) => labelOf(s, e)), I = L.map((e) => s.id(e)), keys = L.map((e) => attr(e, 'data-point')).filter(Boolean); I.forEach((x) => { if (attr(s.node(x), 'data-point') === undefined) { const k = freePoint(keys); keys.push(k); s.setAttr(s.node(x), 'data-point', k) } })
    const P = I.map((x) => ({ key: attr(s.node(x), 'data-point'), label: labelOf(s, s.node(x)), rest: restOf(s, s.node(x)) })), old = ofTrack(s, name), speed = 'normal', turnTo = (x) => setTurn(s, { id: x, ids: all, at: all.indexOf(x), kind: 'tour', speed })
    /* the ones there are take the motion as well */
    for (const x of old) restyle(s, x.id, move)
    /* a new slide stands behind the one of the point before it, or behind the overview */
    const lead = wholesOf(s, name)[0], base = lead ? s.id(slideOf(s, lead)) : here, at = new Map(old.map((x) => [x.key, x.slide])); let last = base
    P.forEach((p, i) => {
      if (at.has(p.key)) { last = at.get(p.key); return } if (!want[i]) return; const k = Math.max(0, all.indexOf(last)), strip = stripHtml({ name, move, steps, P, at: p.key, px, look: dress }); let r
      if (mine) { r = sl.insert(s, all, k, slide('empty', {}, foot, nextSet(s, 'empty', k)).replace(/\n/, () => `\n  ${strip}\n  ${toldHtml({ move, rest: p.rest })}\n`)); all = r.ids }
      else { r = sl.fresh(s, all, k, 'forma-here'); all = r.ids; const h = [...walk(s.node(r.id))].find((e) => /^h[1-3]$/.test(e.tagName) && textOf(e).trim() === 'forma-here'), title = s.text.slice(...s.tag(h)).replace(/\sid="[^"]*"/, ''), [a, b] = s.range(h); s.edit([{ start: a, end: b, text: `${strip}\n  ${toldHtml({ move, rest: p.rest, title, end: h.tagName })}` }]); if (!R.placed) s.setStyle(s.node(r.id), { position: 'relative' }) }
      turnTo(r.id); fresh.push(r.id); first ||= r.id; last = r.id
    })
    if (whole && lead) { const r = sl.duplicate(s, all, all.indexOf(base), all.indexOf(last)); all = r.ids; turnTo(r.id); fresh.push(r.id) }
  }, [], { at: () => (first ? all.indexOf(first) : S.cur) })
  if (!ok) return; for (const x of fresh) made(x); if (fresh.length) say(`${fresh.length} slide${fresh.length > 1 ? 's' : ''} made. Fill in the details, then press Present to see it travel.`, ['Undo', () => undo()], 10000); else S.stage.tell('play', { kind: 'tour' })
}
/* another motion for one slide. The details go where that motion leaves room, unless somebody has moved them */
function restyle(s, id, move) {
  const n = s.node(id), was = attr(n, 'data-move'); if (was === move) return; s.setAttr(n, 'data-move', move); const told = [...walk(slideOf(s, s.node(id)))].find((e) => classes(e).includes('fm-told')); if (!told) return
  const st = attr(told, 'style') || '', old = boxCss(MOVES[was] ? was : move); if (Object.entries(old).every(([k, v]) => new RegExp(`(^|;)\\s*${k}:\\s*${v.replace('.', '\\.')}\\s*(;|$)`).test(st))) s.setStyle(told, boxCss(move))
}
/* the name of the tab for something in a timeline or in steps */
export function tourName(p) { if (!p?.id || p.svg || p.table || p.chart || p.tag === 'img' || !S.deck) return ''; const n = boxOf(p.id); return n ? (stepsIn(n) ? 'Steps' : 'Timeline') : '' }
/* what the toolbar offers for a timeline, steps or a strip */
export function tourTools(p) {
  if (!can() || !p?.id || p.svg) return []; const n = boxOf(p.id); if (!n) return []; const s = src(), name = attr(n, 'data-track'), had = name ? ofTrack(s, name) : []
  if (!had.length) return [btn([icon(I.Play, 14), 'Present point by point…'], () => tourBox(p.id), { class: 'wide', title: 'A slide for each point. The timeline or steps travel between them' })]
  const it = up(s.node(p.id), (e) => attr(e, 'data-point') !== undefined), to = it && had.find((x) => x.key === attr(it, 'data-point')), i = to ? ids().indexOf(to.slide) : -1, back = isStrip(n) && wholesOf(s, name)[0], b = back ? ids().indexOf(s.id(slideOf(s, back))) : -1
  return [btn([icon(I.Play, 14), 'Points and motion…'], () => tourBox(p.id), { class: 'wide', title: 'Slides for more points, or another motion' }), i >= 0 && i !== S.cur ? btn('Go to its slide', () => goTo(i), { class: 'wide' }) : null, b >= 0 ? btn('To the whole', () => goTo(b), { class: 'wide', title: 'To the slide with all of it' }) : null].filter(Boolean)
}
export function stripTools(p) {
  if (!can() || !p?.id) return null; const n = boxOf(p.id), s = src(); if (!n || !isStrip(n)) return null; const L = pointsOf(n)
  return el('section', el('h3', stepsIn(n) ? 'Steps' : 'Timeline'), L.length && L.length < 12 ? btn([icon(I.Plus, 14), stepsIn(n) ? 'One more step' : 'One more date'], () => another({ id: s.id(L.at(-1)) }), { class: 'wide' }) : null, ...tourTools(p))
}

/* the strip is the same on all its slides: what is changed on one is changed on the others, in the same step */
let busy = false
on('changed', () => {
  if (busy || !S.deck || S.list?.how !== 'file' || !src().text.includes('class="fm-tour"')) return; const s = src(), cur = s.node(ids()[S.cur]); if (!cur) return
  const mine = [...walk(cur)].filter((e) => attr(e, 'data-track')), l = S.deck.past.at(-1); if (!mine.length || !l) return; busy = true; let did = false
  try {
    for (const m of mine) {
      const name = attr(m, 'data-track'), mid = s.id(m), rest = [...stripsOf(s, name), ...wholesOf(s, name)].map((e) => s.id(e)).filter((x) => x !== mid)
      edit(l.label, (t) => {
        /* one that was added by hand has the name of its neighbour, or none */
        const seen = new Set(), E = kids(t.node(mid)).filter(isEl).map((e) => t.id(e)); for (const x of E) { const k = attr(t.node(x), 'data-point'); if (k === undefined || seen.has(k)) { const k2 = freePoint([...E.map((y) => attr(t.node(y), 'data-point')).filter(Boolean), ...seen]); t.setAttr(t.node(x), 'data-point', k2); seen.add(k2); did = true } else seen.add(k) }
        const P = pointsOf(t.node(mid)).map((e) => ({ key: attr(e, 'data-point'), label: labelOf(t, e) })); if (P.length < 1) return
        if (isStrip(t.node(mid))) pointsOf(t.node(mid)).map((e) => t.id(e)).forEach((x, i) => { if (!new RegExp(`--i:\\s*${i}\\s*(;|$)`).test(attr(t.node(x), 'style') || '')) t.setStyle(t.node(x), { '--i': String(i) }) })
        for (const x of [mid, ...rest]) if (t.node(x) && follow(t, x, P)) did = true
      }, { key: (l.key ||= 'tour' + Date.now()), join: true })
    }
  } finally { busy = false }
  if (did) { late = true; redraw() }
})
/* the other slides show it too, as soon as nobody is typing */
let late = false
async function redraw() { if (!late || S.typing) return; late = false; await show(S.cur, { keep: S.picked.map((p) => p.id).filter(Boolean) }); thumbs.all() }
on('typing', () => setTimeout(redraw, 60))
window.Forma.tour = { box: tourBox, build }
