// Tools for what an AI can put on a slide besides words and pictures: the settings of a piece with its own code, its sliders, the steps of a slider, and movement in drawings.
import { el, icon } from './dom.js'
import * as I from './icons.js'
import { S, on, fire, src } from './app.js'
import { safely, btn } from './panel.js'
import { supply } from './again.js'
import { attr, classes, isEl, kids } from './source.mjs'

const line = (label, i) => el('label.stack', label, i)
/* ---------- a piece with its own code ---------- */
export const settings = (n) => { try { const L = JSON.parse(attr(n || {}, 'data-set') || '[]'); return Array.isArray(L) ? L : [] } catch { return [] } }
export function ownTools(p) {
  if (!p?.own) return []; const n = src().node(p.own), L = settings(n)
  const put = (k, v) => safely('Change a setting', (s) => { const M = settings(s.node(p.own)); if (!M[k] || M[k].value === v) return; M[k].value = v; s.setAttr(s.node(p.own), 'data-set', JSON.stringify(M)) }, { keep: [p.id] })
  const one = (x, k) => {
    if (x.kind === 'tick') { const c = el('input', { type: 'checkbox', checked: !!x.value, 'aria-label': x.label }); c.onchange = () => put(k, c.checked); return el('label.tick', c, x.label) }
    const i = el('input', { type: x.kind === 'number' ? 'number' : x.kind === 'colour' ? 'color' : 'text', 'aria-label': x.label, 'data-go': 1, ...(x.kind === 'number' ? { min: x.min, max: x.max, step: x.step || 'any' } : {}) }); i.value = x.value
    i.addEventListener('change', () => { if (x.kind !== 'number') return put(k, i.value); if (i.value === '' || !Number.isFinite(+i.value)) return void (i.value = x.value); const v = Math.min(x.max ?? Infinity, Math.max(x.min ?? -Infinity, +i.value)); i.value = v; put(k, v) }); return line(x.unit ? `${x.label}, ${x.unit}` : x.label, i)
  }
  return [el('section', el('h3', 'How it works'), L.length ? el('div.sets', ...L.map(one)) : el('p.note', 'Its words, shapes and colours change like any others. It has no settings of its own.'), btn([icon(I.Pencil, 14), 'Ask the AI to change it…'], () => fire('ask', 'Change the piece people can try on this slide: '), { class: 'wide' }))]
}
/* ---------- a slider or a number field of the deck ---------- */
export function controlTools(p) {
  if (p?.tag !== 'input' || !p.id) return []; const n = src().node(p.id), type = attr(n, 'type') || 'text', put = (k, v) => safely('Change the control', (s) => s.setAttr(s.node(p.id), k, v === '' ? null : v), { keep: [p.id] })
  const f = (k, label, t = 'number') => { const i = el('input', { type: t, step: 'any', 'aria-label': label, 'data-go': 1 }); i.value = attr(n, k) ?? ''; i.addEventListener('change', () => put(k, i.value)); return line(label, i) }
  return [el('section', el('h3', type === 'range' ? 'Slider' : 'Control'), /^(range|number)$/.test(type) && !p.toy ? el('div.sets', f('min', 'From'), f('max', 'To'), f('value', 'Starts at'), f('step', 'In steps of')) : null, f('aria-label', 'Name, read aloud', 'text'))]
}
/* ---------- the steps of a slider, one at a time ---------- */
const at = new Map()
export function stepTools(p) {
  if (p?.toy?.kind !== 'look' || !p.toy.steps) return null; const id = p.toy.id, now = p.toy.at
  return el('div.stepper', el('span.dim', 'Work on step'), ...Array.from({ length: p.toy.steps }, (_, k) => btn(String(k + 1), () => { at.set(id, k); S.stage.tell('step', { id, k }); fire('stepped', k) }, { 'aria-pressed': String(k === now), 'aria-label': `Step ${k + 1}` })))
}
on('shown', () => { for (const [id, k] of at) if (src().node(id)) S.stage.tell('step', { id, k }); else at.delete(id) })
/* ---------- movement of a drawing, or of one part of it ---------- */
const MOVES = [['', 'Stands still'], ['bob', 'Bobs'], ['float', 'Floats'], ['sway', 'Sways'], ['spin', 'Turns round'], ['pulse', 'Grows and shrinks'], ['shake', 'Shakes'], ['drive', 'Drives to and fro'], ['swim', 'Swims'], ['rise', 'Rises once'], ['fall', 'Drops in once']]
const MV = /^mv-(\w+)$/, moveOf = (n) => classes(n).map((c) => MV.exec(c)?.[1]).find(Boolean) || '', only = (n) => { const L = kids(n || {}).filter(isEl); return L.length === 1 ? L[0] : null }
/* the group that makes this thing move: the thing itself, the one that wraps it, or the one inside it */
const mover = (n) => (moveOf(n) ? n : n.tagName === 'svg' ? (moveOf(only(n) || {}) ? only(n) : null) : n.parentNode?.tagName === 'g' && moveOf(n.parentNode) && only(n.parentNode) === n ? n.parentNode : null)
export function moveTools(p) {
  if (!p?.svg || !p.id || p.way || p.line) return []; const n = src().node(p.id); if (!n || !/^(svg|g|path|circle|ellipse|rect|polygon|polyline|line|text|use)$/.test(n.tagName) || classes(n).includes('fm-line')) return []
  const m = mover(n), sel = el('select', { 'aria-label': 'Movement', 'data-go': 1 }, MOVES.map(([v, t]) => el('option', { value: v }, t))); sel.value = m ? moveOf(m) : ''
  sel.addEventListener('change', async () => { const v = sel.value; if (await safely('Movement', (s) => {
    const n = s.node(p.id), m = mover(n)
    if (m) { const C = classes(m).filter((c) => !MV.test(c)); if (v) C.push('mv-' + v); s.setAttr(m, 'class', C.join(' ') || null) } else if (v) { const [a, b] = n.tagName === 'svg' ? s.inner(n) : s.range(n); s.edit([{ start: a, end: a, text: `<g class="mv-${v}">` }, { start: b, end: b, text: '</g>' }]) }
    supply(s)
  }, { keep: [p.id] }) && v) S.stage.tell('moving', { id: p.id }) })
  return [el('section', el('h3', 'Movement'), sel)]
}
