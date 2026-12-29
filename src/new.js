// Starting a deck from nothing, and the layouts a new slide can have.
import { crossed } from './crossed.js'
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, src, openDeck, made, edit, show, thumbs, undo } from './app.js'
import { safely, drop } from './panel.js'
import { blankSlide, copySlide } from './sorter.js'
import { Source, walk, attr, kids, isEl, classes } from './source.mjs'
import { Deck } from './deck.js'
import * as sl from './slides.mjs'
import { frameNext as nextSet, rearrange, settled } from './framed.js'
import { framed } from './frames.mjs'
import { OCCASIONS, TEMPLATES } from './templates.mjs'
import COVERS from './covers.json'
import { outlineOf, LOOKS, LAYOUTS, OUTLINES, newDeck, slide, own, footOf, setLook, needsKit } from './blank.mjs'
import { supply } from './again.js'
import { redealt } from './poster.mjs'
import { WIDE, sizeAs, sizeOf, heightOf, changes, marksOf } from './size.mjs'
import { sizeList, turned, canTurn } from './sizes.js'
import { SCHEMES, schemeOf, recolour, nowOf, brought } from './schemes.mjs'
import FONTS from 'fonts'

/* a small sketch of a layout */
const NS = 'http://www.w3.org/2000/svg'
const UP = new Set(['postercolumns', 'posterbands', 'posterrows', 'posterevent', 'flyer', 'notice', 'timetable', 'frontpage'])
export function sketch(pic, up) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 48 27'); if (up) { s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('class', 'up') } s.setAttribute('aria-hidden', 'true')
  for (const [k, x, y, w, h] of pic) { const r = document.createElementNS(NS, 'rect'); for (const [a, v] of Object.entries({ x, y, width: w, height: h, rx: k === 'd' ? 2 : k === 'p' ? 0.8 : 0.4, class: 'k-' + k })) r.setAttribute(a, v); s.append(r) } return s
}
const keepers = JSON.parse(sessionStorage.getItem?.('forma-who') || '{}')
/* the window that makes a new deck */
export function start(outline = 'blank') {
  const v = { look: 'clean', outline, title: '', names: '', places: '', event: '', high: WIDE, ...keepers, ...(outline ? { outline } : {}), ...(TEMPLATES[outline] ? { look: TEMPLATES[outline].look } : {}) }; let shots = {}
  const field = (k, label, ph, rows) => { const i = el(rows ? 'textarea' : 'input', { placeholder: ph, ...(rows ? { rows } : {}) }); i.value = v[k]; i.addEventListener('input', () => { v[k] = i.value; clearTimeout(i.t); i.t = setTimeout(see, 250) }); return el('label', label, i) }
  const kinds = el('div.outlines', { role: 'radiogroup', 'aria-label': 'What it is for' }), looks = el('div.looks', { role: 'radiogroup', 'aria-label': 'Look' }), big = el('div.first'), size = sizeList(v.high, (k) => { v.high = k; if (!outlineOf(v.outline).size) deck = k; see() }), say1 = el('p.note')
  /* a poster or a flyer starts at the size it usually has, and a deck at the size decks had before */
  let deck = v.high; const fit = () => { v.high = outlineOf(v.outline).size || deck; size.put(v.high); for (const [k, f] of [['names', who], ['places', where], ['event', when]]) f.hidden = !whole({ ...v, [k]: 'zq7' }).includes('zq7'); who.parentElement.hidden = who.hidden && where.hidden }
  const pick = (box, k, on) => $$('button', box).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.k === on)))
  const see = () => { big.style.setProperty('--fh', String(sizeAs(v.high).high)); const h = whole(v), n = outlineOf(v.outline).slides.length; const f = el('iframe', { sandbox: '', tabindex: '-1', title: 'The first slide', srcdoc: h.replace(/<script[\s\S]*<\/script>/, '') }); f.onload = () => $$('iframe', big).forEach((x) => x !== f && x.remove()); big.append(f); say1.textContent = `${outlineOf(v.outline).about} ${LOOKS[v.look].about}`; go.textContent = `Make it, ${n === 1 ? 'one slide' : n + ' slides'}`; for (const k in v) if (/names|places|event|look/.test(k) || (k === 'high' && !outlineOf(v.outline).size)) keepers[k] = v[k]; try { sessionStorage.setItem('forma-who', JSON.stringify(keepers)) } catch {} }
  kinds.append(...[...(TEMPLATES[outline] ? [[outline, TEMPLATES[outline]]] : []), ...Object.entries(OUTLINES)].map(([k, o]) => el('button', { type: 'button', role: 'radio', title: o.about, 'data-k': k, onclick: () => { v.outline = k; pick(kinds, 0, k); fit(); see() } }, el('span.pics', ...[...new Set(o.slides.map((s) => s[0]))].slice(0, 3).map((x) => sketch(LAYOUTS[x].pic, UP.has(x)))), el('b', o.name))))
  looks.append(...Object.entries(LOOKS).map(([k, l]) => el('button', { type: 'button', role: 'radio', title: l.about, 'data-k': k, style: { background: l.paper, color: l.ink }, onclick: () => { v.look = k; pick(looks, 0, k); see() } }, el('b', { style: { 'font-family': l.head } }, 'Aa'), el('span.dots', ...l.c.slice(0, 4).map((c) => el('i', { style: { background: c } }))), el('span', l.name))))
  /* a flyer has no authors and no foot, so it is not asked for them */
  const who = field('names', 'Names', 'A Nair 1, B Thomas 2', 2), where = field('places', 'Organisations, one on each line', 'Northside School', 2), when = field('event', 'Event and date', 'It goes at the foot of every slide')
  const go = el('button.main', { type: 'submit' }), box = el('dialog.newbox', el('form', { method: 'dialog', onsubmit: async (e) => { e.preventDefault(); shut(); await begin(v) } }, el('h2', 'New deck'),
    el('div.halves', el('div', el('h3', 'What is it for?'), kinds, el('h3', 'Look'), looks), el('div', big, say1, el('label', 'Slide size', size), field('title', 'Title', 'You can write this later'), el('div.pair', who, where), when)),
    el('div.row', go, el('button', { type: 'button', onclick: () => shut() }, 'Cancel'))))
  const shut = () => { box.close(); box.remove() }; box.addEventListener('cancel', () => box.remove()); document.body.append(box); pick(kinds, 0, v.outline); pick(looks, 0, v.look); fit(); see(); box.showModal(); $('.halves input', box).focus()
}
const nameOf = (t) => (t || 'New deck').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + '.html'
/* the whole file, with the rules its layouts need */
const whole = (v) => { const h = newDeck(v, FONTS); if (!outlineOf(v.outline).slides.some(([k]) => needsKit(k))) return h; const s = Source.open(h, 'x'); supply(s, {}); return s.full() }
export async function begin(v) {
  if (outlineOf(v.outline).size && !v.high) v.high = outlineOf(v.outline).size; const s = Source.open(whole(v), nameOf(v.title)); S.wear?.(s); const d = new Deck(s); d.saved = ''; if ((await openDeck(d)) === false) return
  if (v.outline !== 'blank' && v.outline !== 'empty') say('Click any words in [brackets] and type over them. Tab goes to the next.', null, 9000)
}
on('home', () => { const b = $('#start .newdeck'); if (b) b.replaceChildren(el('h2', 'Start by hand'), el('div.outlines', ...Object.entries(OUTLINES).map(([k, o]) => el('button', { type: 'button', title: o.about, onclick: () => start(k) }, el('span.pics', ...[...new Set(o.slides.map((s) => s[0]))].slice(0, 3).map((x) => sketch(LAYOUTS[x].pic, UP.has(x)))), el('b', o.name))))) })
/* templates, by occasion */
let shown = '', every = false
export function templates() {
  const box = $('#start .templates'); if (!box) return; const names = Object.keys(OCCASIONS), first = names.map((n) => Object.keys(OCCASIONS[n])[0]), all = Object.keys(TEMPLATES), keys = shown ? Object.keys(OCCASIONS[shown]) : every ? all : first
  const tab = (n, label) => el('button', { type: 'button', 'aria-pressed': String(shown === n), onclick: () => { shown = n; templates(); [...box.querySelectorAll('.occasions button')].find((b) => b.textContent === label)?.focus() } }, label)
  box.replaceChildren(el('h2', 'Templates'), el('div.occasions', { role: 'group', 'aria-label': 'Occasion' }, tab('', 'All'), ...names.map((n) => tab(n, n))),
    el('div.cards.covers', ...keys.map((k) => { const x = TEMPLATES[k]; return el('button', { type: 'button', 'data-k': k, title: `${x.about} ${x.slides.length === 1 ? 'One page.' : x.slides.length + ' slides.'}`, onclick: () => start(k) }, COVERS[k] ? el('img', { src: COVERS[k], alt: '', loading: 'lazy' }) : null, el('b', x.name), el('span', x.about)) })),
    ...(!shown && !every ? [el('button.all', { type: 'button', onclick: () => { every = true; templates(); box.querySelectorAll('.covers button')[first.length]?.focus() } }, `Show all ${all.length}`)] : []))
}
on('home', templates)

/* ---------- a new slide ---------- */
export async function addSlide(kind, i = S.cur, d = {}) {
  const ids = S.list.slides.map((s) => s.id), foot = footOf(src(), ids)
  if (await safely('New slide', (s) => { sl.insert(s, ids, i, slide(kind, d, foot, nextSet(s, kind, i))); if (own(s)) framed(s, walk, attr); if (needsKit(kind)) supply(s, LAYOUTS[kind].play ? { play: true } : {}) }, { at: i + 1 })) made(S.list.slides[i + 1]?.id)
}
/* the menu under the slide list */
/* the layouts, by what they are for. One that is in no group comes last, so none is ever lost */
const GROUPS = [['Words', 'title section text two steps agenda say quote number refs thanks empty'], ['Pictures', 'figure wide figures three photos split bleed'], ['How things fit together', 'cards compare timeline plan flow cycle pyramid funnel matrix circles people mosaic'], ['Reports and events', 'takeaway table board summary evidence week programme'], ['To play with', 'quiz slider whatif notes plate model overview'], ['Posters and flyers', 'postercolumns posterfinding postermiddle posterbands posterrows posterside posterwall canvas posterevent flyer notice timetable frontpage leafout leafin']].map(([n, k]) => [n, k.split(' ')])
{ const all = GROUPS.flatMap((g) => g[1]); const rest = Object.keys(LAYOUTS).filter((k) => !all.includes(k)); if (rest.length) GROUPS[0][1].push(...rest) }
export function newSlide(at) {
  $('.gallery')?.remove(); const mine = S.list?.how === 'file' && own(src()), go = (fn) => () => { shut(); fn() }
  const box = el('div.menu.gallery' + (mine ? '.layoutbox' : ''), { role: 'menu' }, ...(mine ? GROUPS.map(([n, L]) => el('div.layset', { role: 'group', 'aria-label': n }, el('h3', n), el('div.lays', ...L.map((k) => [k, LAYOUTS[k]]).map(([k, l]) => el('button', { type: 'button', role: 'menuitem', 'data-k': k, onclick: go(() => (l.toy ? fire('toy', { kind: l.toy, slide: k }) : addSlide(k))) }, sketch(l.pic), el('span', l.name)))))) : []), mine ? el('hr') : el('button', { type: 'button', role: 'menuitem', onclick: go(() => blankSlide()) }, icon(I.Type), el('span', 'Heading only')),
    el('button', { type: 'button', role: 'menuitem', onclick: go(() => copySlide()) }, icon(I.Copy), el('span', 'Copy of this slide')), el('button', { type: 'button', role: 'menuitem', onclick: go(() => fire('ask', '', 'new')) }, icon(I.Chat), el('span', 'Ask the AI for one')))
  document.body.append(crossed(box, 'New slide')); const r = at.getBoundingClientRect(), h = box.offsetHeight; box.style.left = Math.max(8, r.left) + 'px'; box.style.top = Math.max(8, Math.min(r.top - h - 6, innerHeight - h - 8)) + 'px'
  const away = (e) => { if (!box.contains(e.target) && !at.contains(e.target)) shut() }, key = (e) => {
    const L = $$('button:not(.cross)', box), now = document.activeElement, k = L.indexOf(now), to = (b) => { e.preventDefault(); e.stopPropagation(); b?.focus() }
    if (e.key === 'Escape') { to(at); shut() } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') to(L[k + (e.key === 'ArrowRight' ? 1 : -1)]); else if (e.key === 'Home' || e.key === 'End') to(L.at(e.key === 'Home' ? 0 : -1))
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { /* the nearest one in the next row, whatever group that is in */ const s = e.key === 'ArrowDown' ? 1 : -1, m = (b) => { const q = b.getBoundingClientRect(); return [q.x + q.width / 2, q.y] }, [x, y] = m(now), rows = L.filter((b) => (m(b)[1] - y) * s > 4), next = s * Math.min(...rows.map((b) => m(b)[1] * s)); to(rows.filter((b) => Math.abs(m(b)[1] - next) < 4).sort((a, b) => Math.abs(m(a)[0] - x) - Math.abs(m(b)[0] - x))[0]) }
  }
  const shut = () => { box.remove(); removeEventListener('pointerdown', away, true) }; addEventListener('pointerdown', away, true); box.addEventListener('keydown', key); $('button', box).focus()
}
/* one choice of colours for every slide. It works on any deck */
export function coloursSection() {
  if (S.list?.how !== 'file') return null; const now = nowOf(src()) || (brought(src()) ? 'own' : '') || ({ clean: 'navy', journal: 'wine', dark: 'amber', bold: 'forest', slate: 'teal', lesson: 'sunny', studio: 'mint', poster: 'signal' })[own(src())] || ''
  const put = async (key, name) => { if (key === (nowOf(src()) || now)) return; if (await safely('Change the colours', (s) => { recolour(s, key) })) { fire('recharts'); thumbs.all(); say(key ? `The deck is now in ${name}.` : 'The deck has its first colours again.', ['Undo', () => undo()], 8000) } }
  const pick = el('input', { type: 'color', 'data-free': 1, value: /^#/.test(now) ? now : '#2f6fdd', 'aria-label': 'Make a scheme from your colour' }); pick.addEventListener('change', () => put(pick.value, 'your colour'))
  return el('section', el('h3', 'Colour scheme'), el('div.schemes', ...Object.entries(SCHEMES).map(([k, c]) => el('button', { type: 'button', title: c.name, 'aria-label': `Colours: ${c.name}`, 'aria-pressed': String(k === now), onclick: () => put(k, c.name) }, ...[c.g.deep.paper, c.g.bright.paper, c.c[1], c.paper].map((x) => el('i', { style: { background: x } }))))), el('label.seed', pick, el('span', 'Your own colour')), nowOf(src()) ? el('button.first-colours', { type: 'button', onclick: () => put('', '') }, 'Back to the first colours') : null)
}
/* another shape for a deck that was started or converted here */
export function shapeSection() {
  if (S.list?.how !== 'file' || !/<main class="deck"/.test(src().text)) return null; const now = sizeOf(src().text).key, one = sizeList(now, (k) => reshape(k), { 'data-go': 1 })
  return el('section', el('h3', 'Slide size'), el('div.row', one, canTurn(now) ? el('button.ib', { type: 'button', title: 'Turn the slides by a quarter', 'aria-label': 'Turn the slides by a quarter', onclick: () => reshape(turned(now)) }, icon(I.TurnR)) : null))
}
export async function reshape(size) {
  const z = sizeAs(size), high = z.high, was = heightOf(src().text), by = high - was, name = z.name; if (z.key === sizeOf(src().text).key) return
  if (!(await safely('Change the slide size', (s) => {
    s.edit(changes(s.text, z)); for (const [k, v] of Object.entries(marksOf(z))) s.setAttr([...walk(s.tree)].find((e) => e.tagName === 'html'), k, v); if (!by) return
    /* pieces with a place of their own keep their distance from the middle, and what fills the slide still fills it. On a page that is much higher they spread over its height. If they would stand over the edge, the slide is made smaller as a whole */
    const E = [], px = (css, k) => { const m = new RegExp(`(?:^|;)\\s*${k}:\\s*(-?[\\d.]+)px`).exec(css); return m ? +m[1] : null }, r1 = (v) => Math.round(v * 10) / 10
    for (const x of S.list.slides) {
      const n = s.node(x.id), free = classes(n).includes('free'), P = kids(n).filter(isEl).map((e) => ({ e, css: attr(e, 'style') || '' })).filter((p) => (free || /position:\s*absolute/.test(p.css)) && px(p.css, 'top') !== null).map((p) => ({ ...p, top: px(p.css, 'top'), h: px(p.css, 'height') || 24, full: px(p.css, 'top') < 2 && px(p.css, 'height') > was - 3 }))
      const fits = by > 0 || !free || P.every((p) => p.full || (p.top + by / 2 > -8 && p.top + by / 2 + p.h < high + 8)), k = high / was, far = k > 1.3, down = (p) => (far ? (p.top + p.h / 2) * k - p.h / 2 : p.top + by / 2)
      for (const p of P) { const [a, b] = s.range(p.e), set = (css, name, v) => css.replace(new RegExp(`((?:^|;)\\s*${name}:\\s*)-?[\\d.]+px`), (m, q) => `${q}${r1(v)}px`), old = s.text.slice(a, b), one = (f) => old.replace(/style="([^"]*)"/, (m, css) => `style="${f(css)}"`)
        E.push({ start: a, end: b, text: p.full ? one((c) => set(c, 'height', high)) : fits ? one((c) => set(c, 'top', down(p))) : old.replace(/style="([^"]*)"/g, (m, css) => `style="${css.replace(/(-?[\d.]+)px/g, (q, v) => r1(v * k) + 'px')}"`).replace(/style="([^"]*)"/, (m, css) => `style="${set(css, 'left', (px(css, 'left') || 0) + (1440 - 1440 * k) / 2)}"`), ids: [[0, s.id(p.e)]] }) }
    }
    s.edit(E); redealt(s, high >= 1250)
  }))) return
  fire('recharts', true, was); const off = await over(); say(`The slide size is now ${name}.${off.length ? ` Something reaches over the edge on slide ${off.join(', ')}.` : ''}`, ['Undo', () => undo()], off.length ? 0 : 8000)
}
/* the slides on which a piece with its own place reaches over the edge */
async function over() { const s = src(), high = heightOf(s.text), out = []; S.list.slides.forEach((x, i) => { for (const e of kids(s.node(x.id)).filter(isEl)) { const css = attr(e, 'style') || '', top = parseFloat(/(?:^|;)\s*top:\s*(-?[\d.]+)px/.exec(css)?.[1]), h = parseFloat(/(?:^|;)\s*height:\s*([\d.]+)px/.exec(css)?.[1]) || 24; if (Number.isFinite(top) && (top < -8 || top + h > high + 8) && !(top <= 0 && h >= high)) return void out.push(i + 1) } }); return out }
/* another look for a deck that was started here */
export function lookSection() {
  if (S.list?.how !== 'file' || !own(src())) return null; const now = own(src())
  const all = el('div.looks.small', ...Object.entries(LOOKS).map(([k, l]) => el('button', { type: 'button', title: l.name, 'aria-label': `Look: ${l.name}`, 'aria-pressed': String(k === now), style: { background: l.paper, color: l.ink }, onclick: async () => { if (k === now) return; if (await safely('Change the look', (s) => { const P = brought(s); setLook(s, k, FONTS, schemeOf(nowOf(s)) || (P && { ...P, head: '', body: '' })); if (P) { const { head, body, ...rest } = P; s.setAttr([...walk(s.tree)].find((e) => e.tagName === 'html'), 'data-forma-own', JSON.stringify(rest)) } rearrange(s, k) })) { await settled(); fire('recharts', true); say(`The look is now ${l.name}.`, ['Undo', () => undo()], 8000) } } }, el('b', { style: { 'font-family': l.head } }, 'Aa'), el('span.dots', ...l.c.slice(0, 3).map((c) => el('i', { style: { background: c } }))), el('small', l.name))))
  return el('section', el('h3', 'Look'), all, drop('looks', 'All looks', all, 'wide'))
}
/* the same [words to fill in] on several slides are filled in once */
on('words', ({ id, was, now }) => {
  if (!/^\[(your|add)\b[^\]]*\]$/i.test(was) || S.list?.how !== 'file') return; const s = src(), ids = new Set(S.list.slides.map((x) => x.id)), same = [...walk(s.tree)].filter((e) => s.id(e) !== id && !e.childNodes?.some((c) => c.tagName) && s.inner(e) && s.text.slice(...s.inner(e)).trim() === was); if (!same.length || !/foot|who|where|event/.test(attr(s.node(id) || {}, 'class') || '')) return
  say(`Fill it in on the other ${same.length} slides too?`, ['Fill them in', async () => { edit('Fill in', (s) => s.edit([...walk(s.tree)].filter((e) => s.inner(e) && s.text.slice(...s.inner(e)).trim() === was).map((e) => { const [a, b] = s.inner(e); return { start: a, end: b, text: now.replace(/[&<]/g, (c) => ({ '&': '&amp;', '<': '&lt;' })[c]) } }))); await show(); thumbs.all() }], 12000); void ids
})
FONTS.forEach((f) => f.files.forEach((x) => { try { const w = new FontFace(f.name, `url(${x.data})`, { weight: x.weight }); document.fonts.add(w) } catch {} }))
window.Forma.newDeck = start; window.Forma.templates = TEMPLATES; window.Forma.lookKeys = Object.keys(LOOKS); window.Forma.begin = begin; window.Forma.outlines = () => [...Object.keys(OUTLINES), ...Object.keys(TEMPLATES)]; window.Forma.addSlide = addSlide; window.Forma.reshape = reshape
