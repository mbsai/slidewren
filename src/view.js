// The small tools under the slide: a closer look, lines to go by, everything on the slide, find, all keys.
import { comments } from './talkback.js'
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, fit, fire, say } from './app.js'
import { btn } from './panel.js'
import { layers, find } from './extras.js'

/* ---------- a closer look, and lines to go by ---------- */
S.zoom = 1; S.pan = [0, 0]
export function zoomTo(z, at) { z = Math.max(1, Math.min(S.size?.mm ? 12 : 6, z)); if (Math.abs(z - 1) < 0.04) z = 1; const r = $('#stage').getBoundingClientRect(), k = z / S.zoom, c = at ? [at.x - r.left - r.width / 2, at.y - r.top - r.height / 2] : [0, 0]; S.pan = z === 1 ? [0, 0] : [c[0] - (c[0] - S.pan[0]) * k, c[1] - (c[1] - S.pan[1]) * k]; S.zoom = z; fit(); pct.textContent = Math.round(z * 100) + '%' }
const pct = btn('100%', () => zoomTo(1), { title: 'Fit the slide', 'aria-label': 'Fit the slide' }), guide = btn(icon(I.Ruler), () => toggleGuides(), { class: 'ib', title: 'Guide lines', 'aria-label': 'Guide lines', 'aria-pressed': 'false' })
const squares = btn(icon(I.Grid), () => toggleGrid(), { class: 'ib', title: 'Squares: things hold to them', 'aria-label': 'Squares: things hold to them', 'aria-pressed': 'false' })
$('#foot').append(el('div#view', { role: 'group', 'aria-label': 'View' }, guide, squares, btn(icon(I.Layers), layers, { class: 'ib', title: 'Layers: everything on this slide', 'aria-label': 'Layers: everything on this slide' }), btn(icon(I.Said), () => comments(), { class: 'ib', title: 'Comments', 'aria-label': 'Comments' }), btn(icon(I.Search), find, { class: 'ib', title: 'Find and replace', 'aria-label': 'Find and replace' }), btn(icon(I.Keys), () => fire('keys'), { class: 'ib', title: 'Keyboard shortcuts', 'aria-label': 'Keyboard shortcuts' }), btn(icon(I.Minus, 14), () => zoomTo(S.zoom / 1.25), { class: 'ib', title: 'Zoom out', 'aria-label': 'Zoom out' }), pct, btn(icon(I.Plus, 14), () => zoomTo(S.zoom * 1.25), { class: 'ib', title: 'Zoom in', 'aria-label': 'Zoom in' })))
$('#over').prepend(el('div#guides', { 'aria-hidden': 'true' }))
$('#glass').addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); e.stopImmediatePropagation(); zoomTo(S.zoom * Math.exp(-e.deltaY / 220), { x: e.clientX, y: e.clientY }) } else if (S.zoom > 1) { e.preventDefault(); e.stopImmediatePropagation(); S.pan = [S.pan[0] - e.deltaX, S.pan[1] - e.deltaY]; fit() } }, { passive: false, capture: true })
export function toggleGuides() { const v = document.body.classList.toggle('guided'); guide.setAttribute('aria-pressed', String(v)) }
/* squares to go by. While they show, things take hold of them */
export function toggleGrid() { S.grid = !S.grid; document.body.classList.toggle('gridded', S.grid); squares.setAttribute('aria-pressed', String(S.grid)); if (S.grid) say('Things now hold to the squares, also when you move them with the arrow keys.', null, 6000) }
window.Forma.zoomTo = zoomTo
