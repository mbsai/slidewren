// Choosing how large the slides are: a list by what they are for, and any width and height somebody types.
import { el, icon } from './dom.js'
import * as I from './icons.js'
import { GROUPS, UNITS, sizeAs, keyOf, wrongSize } from './size.mjs'

const last = (v) => { try { if (v) localStorage.setItem('slidewren-size', v); return localStorage.getItem('slidewren-size') || '' } catch { return '' } }
/* asks for a width and a height. Gives a key, or nothing */
export function ownSize(now) {
  return new Promise((done) => {
    const z = sizeAs(last() || now), [w0, h0, u0] = z.unit ? [z.w, z.h, z.unit] : [1920, Math.round((1920 * z.high) / 1440), 'px'], num = (v, n) => el('input', { type: 'number', min: '1', step: 'any', value: v, 'aria-label': n }), w = num(w0, 'Width'), h = num(h0, 'Height'), unit = el('select', { 'aria-label': 'Unit' }, UNITS.map((u) => el('option', { value: u }, { mm: 'mm', cm: 'cm', in: 'inches', px: 'pixels' }[u]))), note = el('p.note', { role: 'status' }), pic = el('div.sizepic', el('i')), ok = el('button.main', { type: 'submit' }, 'Use this size'); unit.value = u0; let was = u0, key = null
    const see = () => { const bad = wrongSize(+w.value, +h.value, unit.value), r = +h.value / +w.value; ok.disabled = !!bad; note.textContent = bad || (unit.value === 'px' ? 'For screens and posts. Only the proportions count, the deck fills any screen.' : 'The PDF comes out at this size.'); if (r > 0) { const k = Math.min(1, 96 / (110 * r)); pic.firstChild.style.width = 110 * k + 'px'; pic.firstChild.style.height = 110 * k * r + 'px' } }
    unit.onchange = () => { const M = { mm: 1, cm: 10, in: 25.4 }, a = M[was], b = M[unit.value]; if (a && b) for (const x of [w, h]) x.value = String(Math.round(((+x.value * a) / b) * 100) / 100); was = unit.value; see() }
    const turn = el('button', { type: 'button', onclick: () => { [w.value, h.value] = [h.value, w.value]; see() } }, icon(I.TurnR, 14), 'Turn it'), box = el('dialog.sizebox', { 'aria-label': 'Slide size' }, el('form', { method: 'dialog', onsubmit: (e) => { e.preventDefault(); key = last(keyOf(+w.value, +h.value, unit.value)); box.close() } }, el('h2', 'Your own size'), el('div.two', el('div', el('div.pair', el('label', 'Width', w), el('label', 'Height', h), el('label', 'Unit', unit)), el('div.row', turn), note), pic), el('div.row', ok, el('button', { type: 'button', onclick: () => box.close() }, 'Cancel'))))
    for (const x of [w, h]) x.addEventListener('input', see); box.addEventListener('close', () => { box.remove(); done(key) }); document.body.append(box); see(); box.showModal(); w.select()
  })
}
/* a list to choose from. now: the key it shows. change(key) is told what was chosen */
export function sizeList(now, change, more = {}) {
  const list = el('select', { 'aria-label': 'Slide size', ...more }); let key
  const put = (v) => { const z = sizeAs(v); key = z.key; const known = GROUPS.some((g) => g[1].some((s) => s[0] === key)); list.replaceChildren(...(known ? [] : [el('option', { value: key }, z.name)]), ...GROUPS.map(([n, L]) => el('optgroup', { label: n }, L.map(([k, name, about]) => el('option', { value: k }, about ? `${name}. ${about}` : name)))), el('optgroup', { label: 'Any other' }, el('option', { value: 'own' }, 'Your own size…'))); list.value = key }
  list.onchange = async () => { let v = list.value; if (v === 'own') { list.value = key; v = await ownSize(key); if (!v) return } if (v === key) return; put(v); change(v) }; put(now); list.put = put; return list
}
/* the same sheet, turned by a quarter */
export const turned = (v) => { const z = sizeAs(v); return z.unit ? sizeAs(keyOf(z.h, z.w, z.unit)).key : sizeAs(`${z.high}:1440`).high === z.high ? z.key : ({ '16:9': '9:16', '9:16': '16:9', '4:3': '3:4', '3:4': '4:3' }[z.key] || keyOf(z.high, 1440, 'px')) }
export const canTurn = (v) => { const z = sizeAs(v), t = sizeAs(turned(v)); return z.high !== 1440 && t.high !== z.high && !(t.key === '16:9' && z.key !== '9:16') }
