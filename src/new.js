// Starting a deck from nothing, and the layouts a new slide can have.
import { $, $$, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, src, openDeck, made, edit, show, thumbs, undo } from './app.js'
import { safely, drop } from './panel.js'
import { blankSlide, copySlide } from './sorter.js'
import { Source, walk, attr } from './source.mjs'
import { Deck } from './deck.js'
import * as sl from './slides.mjs'
import { LOOKS, LAYOUTS, OUTLINES, newDeck, slide, own, footOf, setLook } from './blank.mjs'
import { SCHEMES, schemeOf, recolour, nowOf, brought } from './schemes.mjs'
import FONTS from 'fonts'

/* a small sketch of a layout */
const NS = 'http://www.w3.org/2000/svg'
export function sketch(pic) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 48 27'); s.setAttribute('aria-hidden', 'true')
  for (const [k, x, y, w, h] of pic) { const r = document.createElementNS(NS, 'rect'); for (const [a, v] of Object.entries({ x, y, width: w, height: h, rx: k === 'd' ? 2 : k === 'p' ? 0.8 : 0.4, class: 'k-' + k })) r.setAttribute(a, v); s.append(r) } return s
}
const keepers = JSON.parse(sessionStorage.getItem?.('forma-who') || '{}')
/* the window that makes a new deck */
export function start(outline = 'blank') {
  const v = { look: 'clean', outline, title: '', names: '', places: '', event: '', ...keepers, ...(outline ? { outline } : {}) }; let shots = {}
  const field = (k, label, ph, rows) => { const i = el(rows ? 'textarea' : 'input', { placeholder: ph, ...(rows ? { rows } : {}) }); i.value = v[k]; i.addEventListener('input', () => { v[k] = i.value; clearTimeout(i.t); i.t = setTimeout(see, 250) }); return el('label', label, i) }
  const kinds = el('div.outlines', { role: 'radiogroup', 'aria-label': 'What it is for' }), looks = el('div.looks', { role: 'radiogroup', 'aria-label': 'Look' }), big = el('div.first'), say1 = el('p.note')
  const pick = (box, k, on) => $$('button', box).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.k === on)))
  const see = () => { const h = newDeck(v, FONTS), n = OUTLINES[v.outline].slides.length; const f = el('iframe', { sandbox: '', tabindex: '-1', title: 'The first slide', srcdoc: h.replace(/<script>[\s\S]*<\/script>/, '') }); f.onload = () => $$('iframe', big).forEach((x) => x !== f && x.remove()); big.append(f); say1.textContent = `${OUTLINES[v.outline].about} ${LOOKS[v.look].about}`; go.textContent = `Make it, ${n === 1 ? 'one slide' : n + ' slides'}`; for (const k in v) if (/names|places|event|look/.test(k)) keepers[k] = v[k]; try { sessionStorage.setItem('forma-who', JSON.stringify(keepers)) } catch {} }
  kinds.append(...Object.entries(OUTLINES).map(([k, o]) => el('button', { type: 'button', role: 'radio', title: o.about, 'data-k': k, onclick: () => { v.outline = k; pick(kinds, 0, k); see() } }, el('span.pics', ...[...new Set(o.slides.map((s) => s[0]))].slice(0, 3).map((x) => sketch(LAYOUTS[x].pic))), el('b', o.name))))
  looks.append(...Object.entries(LOOKS).map(([k, l]) => el('button', { type: 'button', role: 'radio', title: l.about, 'data-k': k, style: { background: l.paper, color: l.ink }, onclick: () => { v.look = k; pick(looks, 0, k); see() } }, el('b', { style: { 'font-family': l.head } }, 'Aa'), el('span.dots', ...l.c.slice(0, 4).map((c) => el('i', { style: { background: c } }))), el('span', l.name))))
  const go = el('button.main', { type: 'submit' }), box = el('dialog.newbox', el('form', { method: 'dialog', onsubmit: async (e) => { e.preventDefault(); shut(); await begin(v) } }, el('h2', 'New deck'),
    el('div.halves', el('div', el('h3', 'What is it for?'), kinds, el('h3', 'Look'), looks), el('div', big, say1, field('title', 'Title', 'You can write this later'), el('div.pair', field('names', 'Names', 'A Nair 1, B Thomas 2', 2), field('places', 'Organisations, one on each line', 'Northside School', 2)), field('event', 'Event and date', 'It goes at the foot of every slide'))),
    el('div.row', go, el('button', { type: 'button', onclick: () => shut() }, 'Cancel'))))
  const shut = () => { box.close(); box.remove() }; box.addEventListener('cancel', () => box.remove()); document.body.append(box); pick(kinds, 0, v.outline); pick(looks, 0, v.look); see(); box.showModal(); $('.halves input', box).focus()
}
const nameOf = (t) => (t || 'New deck').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) + '.html'
export async function begin(v) {
  const s = Source.open(newDeck(v, FONTS), nameOf(v.title)), d = new Deck(s); d.saved = ''; if ((await openDeck(d)) === false) return
  if (v.outline !== 'blank' && v.outline !== 'empty') say('Click any words in [brackets] and type over them. Tab goes to the next.', null, 9000)
}
on('home', () => { const b = $('#start .newdeck'); if (b) b.replaceChildren(el('h2', 'Start a new one'), el('p', 'Pick what it is for. Every slide can be changed, added or removed.'), el('div.outlines', ...Object.entries(OUTLINES).map(([k, o]) => el('button', { type: 'button', title: o.about, onclick: () => start(k) }, el('span.pics', ...[...new Set(o.slides.map((s) => s[0]))].slice(0, 3).map((x) => sketch(LAYOUTS[x].pic))), el('b', o.name))))) })

/* ---------- a new slide ---------- */
export async function addSlide(kind, i = S.cur) {
  const ids = S.list.slides.map((s) => s.id), foot = footOf(src(), ids)
  if (await safely('New slide', (s) => sl.insert(s, ids, i, slide(kind, {}, foot)), { at: i + 1 })) made(S.list.slides[i + 1]?.id)
}
/* the menu under the slide list */
export function newSlide(at) {
  $('.gallery')?.remove(); const mine = S.list?.how === 'file' && own(src()), go = (fn) => () => { shut(); fn() }
  const box = el('div.menu.gallery', { role: 'menu' }, mine ? el('div.lays', ...Object.entries(LAYOUTS).map(([k, l]) => el('button', { type: 'button', role: 'menuitem', onclick: go(() => addSlide(k)) }, sketch(l.pic), el('span', l.name)))) : null, mine ? el('hr') : el('button', { type: 'button', role: 'menuitem', onclick: go(() => blankSlide()) }, icon(I.Type, 15), el('span', 'Heading only')),
    el('button', { type: 'button', role: 'menuitem', onclick: go(() => copySlide()) }, icon(I.Copy, 15), el('span', 'Copy of this slide')), el('button', { type: 'button', role: 'menuitem', onclick: go(() => fire('ask', '', 'new')) }, icon(I.Chat, 15), el('span', 'Ask the chat for one')))
  document.body.append(box); const r = at.getBoundingClientRect(), h = box.offsetHeight; box.style.left = Math.max(8, r.left) + 'px'; box.style.top = Math.max(8, Math.min(r.top - h - 6, innerHeight - h - 8)) + 'px'
  const away = (e) => { if (!box.contains(e.target) && !at.contains(e.target)) shut() }, key = (e) => { const L = $$('button', box), k = L.indexOf(document.activeElement), per = mine && k < Object.keys(LAYOUTS).length ? 3 : 1, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: per, ArrowUp: -per }[e.key]; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); at.focus() } else if (d) { e.preventDefault(); e.stopPropagation(); L[Math.max(0, Math.min(L.length - 1, k + d))].focus() } }
  const shut = () => { box.remove(); removeEventListener('pointerdown', away, true) }; addEventListener('pointerdown', away, true); box.addEventListener('keydown', key); $('button', box).focus()
}
/* one choice of colours for every slide. It works on any deck */
export function coloursSection() {
  if (S.list?.how !== 'file') return null; const now = nowOf(src()) || (brought(src()) ? 'own' : '') || ({ clean: 'navy', journal: 'wine', dark: 'amber', bold: 'forest', slate: 'teal', lesson: 'sunny', studio: 'mint', poster: 'signal' })[own(src())] || ''
  const put = async (key, name) => { if (key === (nowOf(src()) || now)) return; if (await safely('Change the colours', (s) => { recolour(s, key) })) { fire('recharts'); thumbs.all(); say(key ? `The deck is now in ${name}.` : 'The deck has its first colours again.', ['Undo', () => undo()], 8000) } }
  const pick = el('input', { type: 'color', value: /^#/.test(now) ? now : '#2f6fdd', 'aria-label': 'Make a scheme from your colour' }); pick.addEventListener('change', () => put(pick.value, 'your colour'))
  return el('section', el('h3', 'Colour scheme'), el('div.schemes', ...Object.entries(SCHEMES).map(([k, c]) => el('button', { type: 'button', title: c.name, 'aria-label': `Colours: ${c.name}`, 'aria-pressed': String(k === now), onclick: () => put(k, c.name) }, ...[c.g.deep.paper, c.g.bright.paper, c.c[1], c.paper].map((x) => el('i', { style: { background: x } }))))), el('label.seed', pick, el('span', 'Your own colour')), nowOf(src()) ? el('button.first-colours', { type: 'button', onclick: () => put('', '') }, 'Back to the first colours') : null)
}
/* another look for a deck that was started here */
export function lookSection() {
  if (S.list?.how !== 'file' || !own(src())) return null; const now = own(src())
  const all = el('div.looks.small', ...Object.entries(LOOKS).map(([k, l]) => el('button', { type: 'button', title: l.name, 'aria-label': `Look: ${l.name}`, 'aria-pressed': String(k === now), style: { background: l.paper, color: l.ink }, onclick: async () => { if (k === now) return; if (await safely('Change the look', (s) => { const P = brought(s); setLook(s, k, FONTS, schemeOf(nowOf(s)) || (P && { ...P, head: '', body: '' })); if (P) { const { head, body, ...rest } = P; s.setAttr([...walk(s.tree)].find((e) => e.tagName === 'html'), 'data-forma-own', JSON.stringify(rest)) } })) { fire('recharts', true); say(`The look is now ${l.name}.`, ['Undo', () => undo()], 8000) } } }, el('b', { style: { 'font-family': l.head } }, 'Aa'), el('span.dots', ...l.c.slice(0, 3).map((c) => el('i', { style: { background: c } }))), el('small', l.name))))
  return el('section', el('h3', 'Look'), all, drop('looks', 'All looks', all, 'wide'))
}
/* the same [words to fill in] on several slides are filled in once */
on('words', ({ id, was, now }) => {
  if (!/^\[(your|add)\b[^\]]*\]$/i.test(was) || S.list?.how !== 'file') return; const s = src(), ids = new Set(S.list.slides.map((x) => x.id)), same = [...walk(s.tree)].filter((e) => s.id(e) !== id && !e.childNodes?.some((c) => c.tagName) && s.inner(e) && s.text.slice(...s.inner(e)).trim() === was); if (!same.length || !/foot|who|where|event/.test(attr(s.node(id) || {}, 'class') || '')) return
  say(`Fill it in on the other ${same.length} slides too?`, ['Fill them in', async () => { edit('Fill in', (s) => s.edit([...walk(s.tree)].filter((e) => s.inner(e) && s.text.slice(...s.inner(e)).trim() === was).map((e) => { const [a, b] = s.inner(e); return { start: a, end: b, text: now.replace(/[&<]/g, (c) => ({ '&': '&amp;', '<': '&lt;' })[c]) } }))); await show(); thumbs.all() }], 12000); void ids
})
FONTS.forEach((f) => f.files.forEach((x) => { try { const w = new FontFace(f.name, `url(${x.data})`, { weight: x.weight }); document.fonts.add(w) } catch {} }))
window.Forma.newDeck = start; window.Forma.begin = begin; window.Forma.addSlide = addSlide
