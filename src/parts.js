// One bar, slice or point of a chart: its number, its colour, and pulling it longer or shorter. And what the deck's own code draws, made into something that can be changed by hand.
import { $, el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, say, edit, src, show, undo, state } from './app.js'
import { safely, btn, swatches, draw as panel } from './panel.js'
import { drawing, figure } from './insert.js'
import { attr, escapeAttr, walk } from './source.mjs'
import { colour } from './css.mjs'
import { KEYED, clean, lean } from './chart.mjs'
import * as st from './style.mjs'

const VALUED = /^(columns|bars|stacked|across|full|share|pie|ring|lines|area|combo|pairs|slope|mirror|waterfall|tree|hundred|dial|radar)$/, PULLED = /^(columns|bars|stacked|across)$/, BARS = /^(columns|bars|stacked|across)$/
const KIND = { pie: 'slice', ring: 'slice', share: 'part', lines: 'point', area: 'area', dots: 'point', curve: 'point', bubble: 'bubble', tree: 'tile', heat: 'field', flows: 'part', radar: 'part', dial: 'ring', hundred: 'part', pairs: 'point', slope: 'line' }
const dataOf = (id) => { try { return clean(JSON.parse(attr(src().node(id) || {}, 'data-fm-chart'))) } catch { return null } }, sizeOf = (id) => { try { return JSON.parse(attr(src().node(id) || {}, 'data-fm-chart')).size } catch { return null } }
/* the chart is drawn again with something changed, and stays picked */
export async function change(id, label, f, key = '') {
  const size = sizeOf(id), d = dataOf(id); if (!size || !d) return; f(d); const look = await S.stage.ask('look'), svg = drawing(d, look, ...size); d.left = undefined
  edit(label, (s) => { const [a, b] = s.inner(s.node(id)); s.edit([{ start: a, end: b, text: `\n${svg}\n` }]); s.setAttr(s.node(id), 'data-fm-chart', JSON.stringify({ ...lean(d), size })) }, key ? { key: key + id } : undefined); await show(S.cur, { keep: [id] }); await seen()
}
const split = (k) => { const [m, i, how] = k.split(' '); return { m: +m || 0, i: i === '' || i === undefined ? null : +i, how, key: `${m},${i ?? ''}` } }
/* which part is picked, and where it stands now */
async function seen() { const p = S.part; if (!p) return; const b = S.picked[0]?.chart === p.id ? await S.stage.ask('partBox', { id: p.id, k: p.k }).catch(() => null) : null; if (S.part !== p) return; if (b) p.box = b; else S.part = null; ring(); if (!b) panel() }
export async function pickPart(x, y) { const was = S.part; S.part = S.picked.length === 1 && S.picked[0].chart ? await S.stage.ask('part', { x, y }).catch(() => null) : null; if (was || S.part) { ring(); panel() } }
S.partAt = (p, add) => (add ? ((S.part = null), undefined) : pickPart(p.x, p.y))
let pull = null
function ring() {
  $('#marks .part')?.remove(); const p = S.part; if (!p || !S.stage || S.mode === 'use' || S.picked[0]?.chart !== p.id) return; const k = S.scale, [x, y, w, h] = p.box, d = dataOf(p.id), q = split(p.k), v = d?.series[q.m]?.values[q.i], box = el('div.part', { style: { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' } })
  if (d && PULLED.test(d.type) && v && /^[udlr]$/.test(q.how || '')) { const g = el('i.pull.' + q.how, { title: 'Pull to change its size. The number changes with it.' }); g.addEventListener('pointerdown', (e) => start(e, g, box, p, v, q)); box.append(g) } $('#marks').append(box)
}
on('marks', () => { if (!pull) ring() }); on('shown', () => { if (S.part) seen() }); on('slide', () => { S.part = null })
const nice = (v, like) => { const p = Math.max(Math.min(3, (String(like).split('.')[1] || '').length), Math.abs(like) < 10 ? 1 : 0), n = Math.abs(v), step = n >= 10000 ? 100 : n >= 1000 ? 10 : 10 ** -p; return +(Math.round(v / step) * step).toFixed(p) }
function start(e, g, box, p, v, q) {
  if (e.button) return; e.preventDefault(); e.stopPropagation(); g.setPointerCapture(e.pointerId); const x0 = e.clientX, y0 = e.clientY, up = /[ud]/.test(q.how), len = (up ? p.box[3] : p.box[2]) * S.scale, far = q.how === 'u' ? 'top' : q.how === 'l' ? 'left' : '', at0 = parseFloat(box.style[far]) || 0, tag = el('b'); box.append(tag); pull = { v }
  const move = (e) => { const by = q.how === 'u' ? y0 - e.clientY : q.how === 'd' ? e.clientY - y0 : q.how === 'r' ? e.clientX - x0 : x0 - e.clientX, L = Math.max(2, len + by); pull.v = nice((v * L) / len, v); box.style[up ? 'height' : 'width'] = L + 'px'; if (far) box.style[far] = at0 - (L - len) + 'px'; tag.textContent = pull.v.toLocaleString('en') }
  const end = (e) => { g.removeEventListener('pointermove', move); const n = pull.v; pull = null; if (e.type === 'pointercancel' || n === v) return ring(); change(p.id, 'Change the size of a bar', (d) => { d.series[q.m].values[q.i] = n }) }
  g.addEventListener('pointermove', move); g.addEventListener('pointerup', end, { once: true }); g.addEventListener('pointercancel', end, { once: true })
}
const hex = (c) => { const v = /^var\((--[\w-]+)\)$/.exec(c)?.[1]; return v ? S.hues?.[v] || st.colours(src()).find((x) => x.name === v)?.hex : colour(c)?.hex }
const slide = (name, lo, hi, now, go) => { const i = el('input', { type: 'range', min: lo, max: hi, value: now, 'aria-label': name, 'data-go': 1 }); i.addEventListener('change', () => go(+i.value)); return el('label.slide', el('span', name), i) }
/* where the legend stands */
export function legendTool(p) {
  const id = p.chart, d = dataOf(id); if (!d) return null
  if (KEYED.test(d.type) && (d.series.length > 1 || d.type === 'share')) { const laid = /^(bars|across)$/.test(d.type), s = el('select', { 'aria-label': 'Legend', title: 'Where the legend stands' }, [['', 'Automatic'], ['right', 'Right of the plot'], ['left', 'Left of the plot'], ['above', 'Above the plot'], ['below', 'Below the plot'], ...(laid ? [['1,0', 'Inside, top right'], ['1,1', 'Inside, bottom right']] : []), ...(laid && /^[01]/.test(d.keyAt) && !/^1,[01]$/.test(d.keyAt) ? [[d.keyAt, 'As in the file']] : []), ['off', 'No legend']].map(([v, n]) => el('option', { value: v }, n))); s.value = d.noKey ? 'off' : d.keyAt; if (s.selectedIndex < 0) s.value = ''; s.addEventListener('change', () => change(id, 'Place of the legend', (d) => { d.noKey = s.value === 'off'; if (!d.noKey) d.keyAt = s.value })); return el('label.stack', 'Legend', s) }
  return null
}
/* the tools for a chart, and for the part of it that is picked */
export function partTools(p) {
  const id = p.chart, d = dataOf(id), out = []; if (!d) return out; const q = S.part?.id === id ? split(S.part.k) : null
  if (q) {
    const word = KIND[d.type] || 'bar', v = q.i === null ? undefined : d.series[q.m]?.values[q.i], name = [q.i === null ? '' : d.labels[q.i], d.series.length > 1 ? d.series[q.m]?.name : ''].filter(Boolean).join(', '), put = (n) => change(id, 'Change a number', (d) => { d.series[q.m].values[q.i] = n }), step = Math.abs(v) >= 1000 ? 100 : Math.abs(v) >= 100 ? 10 : 1
    const n = v === undefined || v === null || !VALUED.test(d.type) ? null : el('input', { type: 'number', step: 'any', value: v, 'aria-label': 'Its number', 'data-go': 1 }); n?.addEventListener('change', () => n.value !== '' && Number.isFinite(+n.value) && put(+n.value))
    out.push(el('section.thispart', el('h3', `This ${word}${name ? ': ' + (name.length > 26 ? name.slice(0, 25) + '…' : name) : ''}`), n ? el('div.row', el('span', 'Size'), btn(icon(I.Minus, 14), () => put(nice(v - step, v)), { class: 'ib', 'aria-label': 'Smaller', title: 'Smaller' }), n, btn(icon(I.Plus, 14), () => put(nice(v + step, v)), { class: 'ib', 'aria-label': 'Bigger', title: 'Bigger' })) : null,
      el('div.row', el('span', 'Colour'), swatches(d.paint[q.key] || S.part.fill, (c) => { const h = hex(c); return h && change(id, 'Colour of a ' + word, (d) => { d.paint = { ...d.paint, [q.key]: h } }, 'paint' + q.key) }), d.paint[q.key] ? btn('As before', () => change(id, 'Colour of a ' + word, (d) => { delete d.paint[q.key] }), { class: 'quiet' }) : null)))
  }
  if (BARS.test(d.type)) out.push(el('section', el('h3', 'Bars'), slide('Bar width', 15, 100, d.thick ?? 62, (v) => change(id, 'Width of the bars', (d) => { d.thick = v })), slide('Round ends', 0, 50, d.round ?? 7, (v) => change(id, 'Ends of the bars', (d) => { d.round = v }))))
  return out
}

/* ---------- what the deck's code draws ---------- */
/* the picture becomes part of the file: a chart with numbers if there are numbers behind it, else a drawing whose shapes can be picked one by one */
export async function take(as) {
  const D = await S.stage.ask('drawn').catch(() => null); if (!D?.id) return say('This drawing changes while it is shown, so it cannot be taken out of the code. Ask the AI to change it.'); const look = await S.stage.ask('look'); let html
  if (as === 'chart' && D.chart) { const { rows, type, fills } = D.chart, d = clean({ type, labels: rows.map((r) => r[0]), series: [{ name: '', values: rows.map((r) => r[1]) }], ...D.chart.unit, paint: Object.fromEntries(fills.map((c, i) => [`0,${i}`, colour(c)?.hex]).filter((x) => x[1])) }); if (type === 'lines') { d.paint = { '0,': colour(fills[0])?.hex }; if (!d.paint['0,']) d.paint = {} } if (type !== 'lines' && D.chart.thick) d.thick = D.chart.thick; d.round = 0; html = figure(d, drawing(d, look, D.w, D.h, D.px), D.w, D.h, D.px).replace('style=""', `style="${escapeAttr(D.place)}"`) } else html = `<div style="${escapeAttr(D.place)}">${D.svg}</div>`
  /* code that looks for its old place finds it, out of sight, when it cannot do without */
  const near = await S.stage.ask('others', { id: D.id }).catch(() => 0); let made; const go = (stub) => safely(as === 'chart' ? 'Make it a chart' : 'Make it a drawing', (s) => { const [a, b] = s.range(s.node(D.id)); s.edit([{ start: a, end: b, text: html + (stub ? `<div hidden>${s.text.slice(a, b)}</div>` : '') }]); made = s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === a)) }, { keep: () => [made], why: 'The deck’s code needs this drawing, so Slidewren left it as it was.' }), back = async () => { const s = S.deck.undo(); S.deck.future.pop(); state(); await show(s?.slide ?? S.cur) }, whole = async () => { if ((await S.stage.ask('others', { id: made }).catch(() => near)) >= near) return true; await back(); return false }
  /* its code may fill in other things too, without an error when it stops: then the old place stays as well */
  let ok = (await go()) && (await whole()); if (!ok) { ok = (await go(true)) && (await whole()); if (!ok) say('The deck’s code needs this drawing for other things on the slide, so Slidewren left it as it was.') }
  if (ok) say(as === 'chart' ? 'It is a chart now. Click a bar to change its size or colour, or change all the numbers under Chart.' + (D.chart?.lost?.length ? ` These words were in the drawing and are not in the chart: ${D.chart.lost.slice(0, 3).join(', ')}.` : '') : 'It is a drawing now. Double-click a shape in it to change that one. It no longer follows sliders or buttons on the slide.', ['Undo', () => undo()], 9000); return ok
}
export function codeTools(p) {
  if (!p.svg || !p.style.made) return []; const room = el('div.byhand', el('p.note', 'Looking…')), box = el('section', el('h3', 'Change it by hand'), room), at = S.picked[0]
  S.stage.ask('drawn').then((D) => { if (S.picked[0] !== at) return; room.replaceChildren(...(D?.id ? [D.chart ? btn([icon(I.Chart, 14), 'Make it a chart'], () => take('chart'), { class: 'wide', title: 'With its numbers. Every bar can be changed' }) : null, btn([icon(I.Shapes, 14), 'Make it a drawing'], () => take('drawing'), { class: 'wide', title: 'Every shape can be moved, sized and coloured. The deck’s code no longer changes it' })].filter(Boolean) : S.list.how === 'file' ? [el('p.note', 'This one is redrawn while you watch, so only the AI can change it.')] : [el('p.note', 'Convert the deck first. Then every shape can be changed.'), btn('Convert…', () => fire('convert'), { class: 'wide' })])); fire('refold') }).catch(() => {})
  return [box]
}
window.Forma.takeOut = take; window.Forma.chartPart = change
