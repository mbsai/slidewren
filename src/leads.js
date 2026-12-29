// What a click on a thing does when the deck is shown: go to a slide, open a page. Ready-made buttons, and a picture of a slide that the camera flies into.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, say, src } from './app.js'
import { attr, escapeAttr, escapeText } from './source.mjs'
import { btn, section, row, safely } from './panel.js'
import { menu } from './sorter.js'
import { kindOf } from './forms.js'
import { change, code } from './motion.js'
import { picture } from './see.js'
import { link } from './letters.js'

export const LEAD = 'data-lead'
export const PLACES = [['#next', 'Next slide'], ['#back', 'Slide before'], ['#first', 'First slide'], ['#last', 'Last slide'], ['#return', 'The slide shown before this one']]
/* a deck whose slides stand in the file and turn by themselves. Decks made with Reveal have their own addresses */
export const canLead = () => S.list?.how === 'file' && !/^\.reveal/.test(S.list.sel || '')
/* a thing that is clicked as a whole. In a text the words are the link */
export const whole = (p) => !!p?.id && !p.isSlide && (p.tag === 'img' || p.tag === 'svg' || !!p.chart || ['shape', 'line'].includes(kindOf(p)))
const nameOf = (i) => `${i + 1}. ${(S.list.slides[i]?.title || 'No heading').slice(0, 50)}`
export const sayWhere = (to) => { const w = PLACES.find(([k]) => k === to); if (w) return w[1]; const m = /^#\/?(\d+)$/.exec(to || ''); return m ? 'Slide ' + nameOf(+m[1] - 1) : to || 'Nothing' }
/* the name a slide has for those that lead to it. It stays when slides are moved */
export function named(s, id) { const n = s.node(id), was = attr(n, 'data-place'); if (was) return was; let k = 1; while (s.text.includes(`"place${k}"`)) k++; s.setAttr(n, 'data-place', 'place' + k); return 'place' + k }

/* ---------- buttons ---------- */
const READY = [['Next', '#next'], ['Back', '#back'], ['Start', '#first'], ['End', '#last'], ['Return', '#return', 'To the slide shown before']]
export async function button(words, to) {
  return window.Forma.add('round', { w: 190, h: 64, name: 'button', supply: (s, id) => { if (to) s.setAttr(s.node(id), LEAD, to); const [, b] = s.inner(s.node(id)); s.edit([{ start: b, end: b, text: escapeText(words) }]); code(s) } })
}
export const buttonMenu = (at) => menu(at, [...READY.map(([n, to, more]) => ({ name: n, say: more, icon: I.Button, go: () => button(n, to) })), '-', { name: 'To a slide or a web page…', icon: I.Link, go: async () => { if (await button('[Your words]')) link() } }])

/* ---------- what is picked ---------- */
export function clickTools(p) {
  if (!canLead() || !whole(p)) return null; const n = src().node(p.id); if (!n) return null
  if (attr(n, 'data-zoom') !== undefined) { const to = S.list.slides.findIndex((x) => attr(src().node(x.id), 'data-place') === attr(n, 'data-door')); return section('When clicked', el('p.note', to < 0 ? 'The slide it led to is gone.' : `Flies into slide ${nameOf(to)}`), row('', to < 0 ? null : btn('New picture of it', () => again(p.id, to), { title: 'The slide has changed since this picture was made' }), btn('Another slide…', () => zoomBox(p.id)))) }
  const to = attr(n, LEAD); return section('When clicked', row('', btn([icon(I.Link, 14), to ? sayWhere(to).slice(0, 34) : 'Go to…'], link, { title: to ? `Goes to: ${sayWhere(to)}` : 'A slide or a web page opens when it is clicked' })))
}

/* ---------- a picture of a slide to fly into ---------- */
async function again(id, to) { const data = await picture(to, 1200); if (!data) return say('That slide has no picture yet. Try again in a moment.'); await safely('New picture of the slide', (s) => s.setAttr(s.node(id), 'src', s.add(data, 'picture')), { keep: [id] }) }
async function zoom(to, old) {
  const data = await picture(to, 1200), sid = S.list.slides[to].id; if (!data) return say('That slide has no picture yet. Try again in a moment.'); const alt = `Slide ${nameOf(to)}`, dress = (s, id) => { const n = named(s, sid); s.setAttr(s.node(id), 'data-door', n); s.setAttr(s.node(id), 'alt', alt) }
  if (old) return change('Another slide', (s) => { s.setAttr(s.node(old), 'src', s.add(data, 'picture')); dress(s, old) }, [old])
  const [W, H] = S.list.size || [1440, 810], w = W * 0.34; if (await window.Forma.add('picture', { w, h: (w * H) / W, supply: (s, id) => { dress(s, id); code(s) }, html: () => `<img src="${src().add(data, 'picture')}" data-zoom="" alt="${escapeAttr(alt)}" style="outline: 1px solid rgba(128, 128, 128, 0.45)">` })) say('When you present, a click on it flies into that slide. The letter O flies back.', null, 7000)
}
export function zoomBox(old) {
  if (!canLead()) return say('The deck’s own code turns its slides, so Slidewren cannot fly into one here.'); if (S.list.slides.length < 2) return say('Add a second slide first.')
  const shut = () => { d.close(); d.remove() }, grid = el('div.zoomgrid', S.list.slides.map((x, i) => { if (i === S.cur) return null; const im = el('img', { alt: '' }), b = el('button', { type: 'button', onclick: () => { shut(); zoom(i, old) } }, el('span.pic', im), el('span', nameOf(i))); picture(i, 360).then((u) => { if (u) im.src = u; else im.remove() }); return b })), d = el('dialog.ask.zoombox', el('h2', 'Zoom to a slide'), el('p.note', 'Puts a small picture of a slide here. A click on it flies into that slide.'), grid, el('div.row', btn('Cancel', shut)))
  d.addEventListener('cancel', () => d.remove()); document.body.append(d); d.showModal(); $('button', grid)?.focus()
}
