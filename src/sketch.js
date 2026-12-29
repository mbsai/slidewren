// Drawing by hand on the slide. Every line becomes a shape with its own outline, so it can be picked, coloured, resized and moved like any other.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, say, stopTyping } from './app.js'
import { btn } from './panel.js'
import { formHtml } from './forms.mjs'

let bar = null, pad = null, line = null, queue = Promise.resolve(); const pen = { color: '', w: 4, way: 'line' }, r2 = (v) => Math.round(v * 100) / 100
/* the points of a hand, made into a few smooth curves */
export function smooth(P, shut) {
  let L = [P[0]]; for (const p of P) { const q = L.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 5) L.push(p) } if (P.length > 1 && L.at(-1) !== P.at(-1)) L.push(P.at(-1)); if (L.length < 2) L.push([L[0][0] + 0.5, L[0][1] + 0.5])
  L = L.map((p, i) => { const a = L[i - 1], b = L[i + 1]; return a && b ? [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4] : p }); const n = L.length, at = (i) => (shut ? L[(i + n) % n] : L[Math.max(0, Math.min(n - 1, i))]), out = []
  for (let i = 0; i < (shut ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c]) } return { from: L[0], curves: out, shut }
}
const text = (s, f) => 'M' + f(s.from) + s.curves.map((c) => 'C' + c.map(f).join(' ')).join('') + (s.shut ? 'Z' : '')
async function keep(s, ghost, look, slide) {
  if (S.cur !== slide || !S.deck) return ghost.remove(); const all = [s.from, ...s.curves.flat()], X = all.map((p) => p[0]), Y = all.map((p) => p[1]), l = Math.min(...X), t = Math.min(...Y), w = Math.max(4, Math.max(...X) - l), h = Math.max(4, Math.max(...Y) - t), R = await S.stage.ask('room'), z = R.z || 1
  const path = text(s, (p) => `${r2(((p[0] - l) / w) * 100)} ${r2(((p[1] - t) / h) * 100)}`), kind = s.shut ? 'free' : 'stroke', W = w / z, H = h / z, thick = look.way === 'marker' ? 22 : look.w
  await window.Forma.add(kind, { w: W, h: H, exact: true, at: { x: (l + w / 2 - R.x) / z, y: (t + h / 2 - R.y) / z }, name: s.shut ? 'drawn shape' : 'drawn line', html: () => formHtml(kind, W, H, `height: ${r2(H)}px; --fm: ${look.color}${look.way === 'marker' ? '; opacity: 0.45' : ''}`, { attrs: { 'data-path': path, ...(s.shut ? {} : { 'data-weight': thick }) } }) }); ghost.remove()
}
export async function sketch() {
  if (bar) return end(); if (S.mode === 'use') return; if (S.list?.how !== 'file') return say('The deck’s own code draws its slides, so nothing can be drawn on them here.'); await stopTyping(); S.stage.tell('select', { ids: [] })
  if (!pen.color) pen.color = await S.stage.ask('look').then((k) => { const m = /rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(k.ink || ''); return m ? '#' + m.slice(1, 4).map((v) => (+v).toString(16).padStart(2, '0')).join('') : /^#[0-9a-f]{6}$/i.test(k.ink) ? k.ink : '#1c2023' }).catch(() => '#1c2023')
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); pad = el('div.sketchpad', { 'aria-label': 'Draw here' }); pad.append(svg); $('#glass').parentElement.append(pad)
  const place = () => { const r = S.stage.el.getBoundingClientRect(), o = pad.offsetParent?.getBoundingClientRect() || { left: 0, top: 0 }; Object.assign(pad.style, { left: r.left - o.left + 'px', top: r.top - o.top + 'px', width: r.width + 'px', height: r.height + 'px' }); svg.setAttribute('viewBox', `0 0 ${r.width / S.scale} ${r.height / S.scale}`) }; place(); pad.place = place; addEventListener('resize', place)
  const spot = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / S.scale, (e.clientY - r.top) / S.scale] }, dress = (p) => { p.setAttribute('fill', pen.way === 'shape' ? pen.color : 'none'); p.setAttribute('stroke', pen.color); p.setAttribute('stroke-width', pen.way === 'marker' ? 22 : pen.way === 'shape' ? 2 : pen.w); p.setAttribute('stroke-linejoin', 'round'); if (pen.way !== 'line') p.setAttribute('opacity', '0.45') }
  pad.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); place(); pad.setPointerCapture(e.pointerId); const p = document.createElementNS(NS, 'path'); dress(p); svg.append(p); line = { P: [spot(e)], p } })
  pad.addEventListener('pointermove', (e) => { if (!line) return; for (const x of e.getCoalescedEvents?.() || [e]) line.P.push(spot(x)); if (!e.getCoalescedEvents?.().length) line.P.push(spot(e)); line.p.setAttribute('d', 'M' + line.P.map((p) => p.map(r2).join(' ')).join('L')) })
  const up = () => { if (!line) return; const { P, p } = line, way = pen.way, slide = S.cur, look = { ...pen }; line = null; const long = P.reduce((s, q, i) => s + (i ? Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0), 0); if (long < 4) return p.remove(); const s = smooth(P, way === 'shape'); p.setAttribute('d', text(s, (q) => q.map(r2).join(' '))); queue = queue.then(() => keep(s, p, look, slide)).catch(() => p.remove()) }
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', () => { line?.p.remove(); line = null })
  const ways = [['line', 'Line'], ['shape', 'Closed shape'], ['marker', 'Marker']].map(([v, t]) => btn(t, () => { pen.way = v; mark() }, { 'data-v': v })), wide = [[2, 'Thin'], [4, 'Medium'], [9, 'Thick']].map(([v, t]) => btn(t, () => { pen.w = v; mark() }, { 'data-w': v })), mark = () => { ways.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === pen.way))); wide.forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.w === pen.w)); b.disabled = pen.way !== 'line' }) }
  const color = el('input', { type: 'color', value: pen.color, 'aria-label': 'Colour of the pen', title: 'Colour of the pen' }); color.addEventListener('input', () => (pen.color = color.value)); color.addEventListener('change', () => (pen.color = color.value))
  bar = el('div.drawbar', { role: 'toolbar', 'aria-label': 'Draw by hand' }, color, el('div.seg', ways), el('div.seg', wide), el('span.note', 'Draw on the slide. Escape when you are done.'), btn('Done', end, { class: 'main' })); mark(); $('#foot').append(bar); document.body.classList.add('sketching'); addEventListener('keydown', esc, true)
}
const esc = (e) => { if (e.key === 'Escape' && !$('.picker,dialog[open]')) { e.preventDefault(); e.stopImmediatePropagation(); if (line) { line.p.remove(); line = null } else end() } }
export function end() { if (!bar) return; removeEventListener('keydown', esc, true); removeEventListener('resize', pad.place); bar.remove(); const p = pad; bar = pad = line = null; document.body.classList.remove('sketching'); p.style.pointerEvents = 'none'; queue.finally(() => p.remove()) }
on('closed', () => end()); on('slide', () => pad?.place()); window.Forma.sketch = sketch
