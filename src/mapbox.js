// A map that is travelled, by hand: which places, in which order, and how the camera goes. Makes the map, a slide for each place and, if wanted, the whole again.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, say, src, undo, made, stopTyping } from './app.js'
import { btn } from './panel.js'
import { change, why } from './motion.js'
import { setTurn } from './motion.mjs'
import { attr, walk } from './source.mjs'
import { addCss } from './style.mjs'
import * as sl from './slides.mjs'
import { own, slide, footOf } from './blank.mjs'
import { frameNext as nextSet } from './framed.js'
import { ATLASCSS, VIEWS, PATHS, SPOTS, spot, mapOf, worldHtml, landHtml, freeMap, findLand } from './atlas.mjs'
import { atlas } from './earth.js'

const NS = 'http://www.w3.org/2000/svg', ids = () => S.list.slides.map((x) => x.id)
const kept = (k, v) => { try { if (v === undefined) return localStorage.getItem('slidewren-' + k); localStorage.setItem('slidewren-' + k, v) } catch { return null } }
/* before anybody has chosen: the view of the country the computer stands in */
const homeView = () => { const k = kept('borders'); return VIEWS[k] ? k : /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'in' : 'now' }
const flat = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const canMap = () => S.list?.how === 'file' && !why() && !/^\.reveal/.test(S.list.sel || '')

export async function mapBox() {
  await stopTyping(); if (!S.deck) return; if (!canMap()) return say('A map journey needs slides that Slidewren can turn. This deck turns its own.')
  const { E, ST } = await atlas(); let of = 'world', view = homeView(), M = mapOf(E, ST, of, view), way = 'out', around = false; const most = 12, picked = []
  const world = mapOf(E, ST), which = el('select', { 'aria-label': 'Map' }, el('option', { value: 'world' }, 'The world'), el('optgroup', { label: 'States and provinces of' }, [...world.lands.values()].filter((l) => ST.of[l.key]).sort((a, b) => a.name.localeCompare(b.name)).map((l) => el('option', { value: l.key }, l.name))))
  const find = el('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search a place', autocomplete: 'off', spellcheck: 'false' }), list = el('div.maplist', { role: 'group', 'aria-label': 'Places' }), pic = el('div.mapview'), order = el('ol.maporder', { 'aria-label': 'The places, in order' })
  const whole = el('input', { type: 'checkbox', checked: true }), near = el('input', { type: 'checkbox' }), go = btn('', () => { shut(); build({ of, view: M.view, keys: [...picked], way, around, whole: whole.checked }) }, { class: 'main' }), shut = () => { d.close(); d.remove() }
  const views = el('select', { 'aria-label': 'Borders' }, Object.entries(VIEWS).map(([k, t]) => el('option', { value: k, selected: k === view }, t))), borders = el('label.mapfield', el('span', 'Borders'), views)
  const ways = el('div.seg', { role: 'group', 'aria-label': 'From one place to the next' }, Object.entries(PATHS).map(([k, [t, tip]]) => btn(t, (e) => { way = k; [...ways.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))) }, { title: tip, 'aria-pressed': String(k === way), 'data-k': k })))
  const flip = (k) => { const i = picked.indexOf(k); if (i >= 0) picked.splice(i, 1); else if (picked.length >= most) return say(`${most} places are enough for one map.`); else picked.push(k); tell() }
  const tell = () => {
    for (const b of list.children) b.setAttribute('aria-pressed', String(picked.includes(b.dataset.k))); for (const p of pic.querySelectorAll('path')) p.classList.toggle('on', picked.includes(p.dataset.land))
    order.replaceChildren(...picked.map((k, i) => { const n = M.lands.get(k).name, step = (by) => { picked.splice(i, 1); picked.splice(i + by, 0, k); tell(); order.children[i + by]?.querySelector(by < 0 ? '[data-k=up]' : '[data-k=down]')?.focus() }; return el('li', el('span', n), btn([icon(I.ChevronLeft, 14)], () => step(-1), { 'data-k': 'up', title: 'Earlier', 'aria-label': `${n}: earlier`, disabled: !!(i === 0) }), btn([icon(I.ChevronRight, 14)], () => step(1), { 'data-k': 'down', title: 'Later', 'aria-label': `${n}: later`, disabled: !!(i === picked.length - 1) }), btn([icon(I.X, 14)], () => flip(k), { title: 'Take it out', 'aria-label': `Take out ${n}` })) }), ...(picked.length ? [] : [el('li.none', 'Click places on the map or in the list. They are visited in the order you choose them.')]))
    const n = picked.length + 1 + (whole.checked ? 1 : 0); go.disabled = !picked.length; go.textContent = picked.length ? `Make ${n} slides` : 'Make the slides'
  }
  const names = () => { const q = flat(find.value.trim()); list.replaceChildren(...[...M.lands.values()].filter((l) => !q || l.names.some((n) => flat(n).includes(q)) || (q.length > 2 && findLand(M.lands, q) === l)).sort((a, b) => a.name.localeCompare(b.name)).map((l) => el('button', { type: 'button', 'data-k': l.key, 'aria-pressed': 'false', onclick: () => flip(l.key) }, l.name))); if (!list.children.length) list.append(el('p.note', 'No such place on this map.')); tell() }
  const draw = () => {
    M = mapOf(E, ST, of, view); for (let i = picked.length; i--; ) if (!M.lands.has(picked[i])) picked.splice(i, 1)
    const g = document.createElementNS(NS, 'svg'); g.setAttribute('viewBox', `0 0 ${M.w} ${M.h}`); g.setAttribute('role', 'img'); g.setAttribute('aria-label', M.label)
    for (const l of M.lands.values()) { const p = document.createElementNS(NS, 'path'), t = document.createElementNS(NS, 'title'); p.setAttribute('d', l.far); p.dataset.land = l.key; t.textContent = l.name; p.append(t); p.addEventListener('click', () => flip(l.key)); g.append(p) }
    pic.replaceChildren(g); borders.hidden = !M.both; names()
  }
  which.addEventListener('change', () => { of = which.value; picked.length = 0; find.value = ''; draw() }); views.addEventListener('change', () => { view = views.value; kept('borders', view); draw() }); near.addEventListener('change', () => (around = near.checked)); whole.addEventListener('change', tell); find.addEventListener('input', names)
  find.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const l = findLand(M.lands, find.value) || M.lands.get(list.querySelector('button')?.dataset.k); if (l) { flip(l.key); find.value = ''; names() } })
  const d = el('dialog.ask.mapbox', { 'aria-label': 'Map journey' }, el('h2', 'Map journey'), el('p.note', 'First the whole map. Then the camera flies to each place, the rest fades, and what you have to say stands beside it.'),
    el('div.mapcols', el('section', el('label.mapfield', el('span', 'Map'), which), find, list), el('section', pic, order)),
    el('div.mapset', el('div.mapfield', el('span', 'From one place to the next'), ways), borders, el('label.check', near, 'Only the part around the places'), el('label.check', whole, 'The whole map again at the end')), el('div.row', go, btn('Cancel', shut)))
  d.addEventListener('cancel', () => d.remove()); document.body.append(d); draw(); d.showModal(); find.focus()
}
/* makes the slides, all in one step */
export async function build({ of = 'world', view = 'now', keys, way = 'out', around = false, whole = true }) {
  const { E, ST } = await atlas(), M = mapOf(E, ST, of, view), s0 = src(), look = await S.stage.ask('look'), R = await S.stage.ask('room'), foot = footOf(s0, ids()), mine = !!own(s0), dress = mine ? '' : `; --paper: ${look.back}; color: ${look.ink}`, fresh = []; let all = ids(), first = null, last = all[S.cur]
  const ok = await change('Map journey', (s) => {
    addCss(s, ATLASCSS); const name = freeMap(s.text), P = keys.map((k, i) => ({ ...M.lands.get(k), place: `${name}p${i + 1}` })), title = of === 'world' ? 'Where we are going' : M.label.replace(/^Map of /, '')
    const map = (label) => worldHtml(M, M.lands, P, { name, view: M.view, around, label: M.label, style: spot(SPOTS.world) + dress })
    const put = (words, body, place) => {
      const k = all.indexOf(last); let r
      if (mine) r = sl.insert(s, all, k, slide('empty', {}, foot, nextSet(s, 'empty', k)).replace(/\n/, () => `\n  ${words}\n  ${body}\n`))
      else { r = sl.fresh(s, all, k, 'forma-here'); const h = [...walk(s.node(r.id))].find((e) => /^h[1-3]$/.test(e.tagName)), [a, b] = s.range(h); s.edit([{ start: a, end: b, text: `${words}\n  ${body}` }]); if (!R.placed) s.setStyle(s.node(r.id), { position: 'relative' }) }
      all = r.ids; last = r.id; fresh.push(r.id); first ||= r.id; if (place) s.setAttr(s.node(r.id), 'data-place', place); else if (way !== 'out') s.setAttr(s.node(r.id), 'data-way', way)
      if (fresh.length > 1) setTurn(s, { id: r.id, ids: all, at: all.indexOf(r.id), kind: 'atlas', speed: 'normal' })
    }
    put(`<h2>${title}</h2>`, map()); for (const p of P) put('', `${landHtml(p, { name, style: spot(SPOTS.land) })}\n  <div class="fm-told" style="${spot(SPOTS.told)}; display: grid; align-content: center; gap: 18px${dress}">\n    <h2>${p.name.replace(/&/g, '&amp;')}</h2>\n    <p>Say here what matters about this place.</p>\n  </div>`, p.place); if (whole) put(`<h2>${title}</h2>`, map())
  }, [], { at: () => all.indexOf(first) })
  if (!ok) return; for (const x of fresh) made(x); say(`${fresh.length} slides made. Write what you have to say beside each place, then press Present to fly.`, ['Undo', () => undo()], 10000)
}
window.Forma.map = { box: mapBox, build }
