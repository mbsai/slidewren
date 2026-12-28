// Hand tools for the newer kinds of slide: how long a bar runs, how wide a stage is, which tile is large, where a field of an overview leads, what stands around a picture.
import { S, on, edit, src } from './app.js'
import { el, icon } from './dom.js'
import * as I from './icons.js'
import { safely, btn } from './panel.js'
import { attr, classes, isEl, kids, textOf, tidy } from './source.mjs'
import { field, widths } from './kinds.mjs'
import { supply } from './again.js'

const BOX = /^(people|plan|matrix|funnel|circles|mosaic|overview|summary|programme)$/, has = (n, c) => classes(n || {}).includes(c), own = (n) => kids(n).filter(isEl), style = (n, k) => new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([^;]+)`).exec(attr(n, 'style') || '')?.[1].trim() || ''
/* the item that is picked, or that holds what is picked, with its box and its slide */
const find = (id) => { let n = src().node(id), item = null, box = null, photo = null, slide = null; for (let c = n; c; c = c.parentNode) { if (has(c, 'photo')) photo ||= c; const k = !box && has(c, 'b') && classes(c).find((x) => BOX.test(x)); if (k) box = { n: c, k }; if (!box && isEl(c)) item = c; if (has(c, 'slide')) { slide = c; break } } return { item: box && item !== n?.parentNode ? item : box ? item : null, box, photo, slide } }
const items = (B) => own(B.n).filter((e) => (B.k === 'plan' ? has(e, 'task') : e.tagName === 'div' && (B.k !== 'matrix' || classes(e).some((c) => /^q\d$/.test(c))) ))
const pick = (label, L, now, go) => { const s = el('select', { 'aria-label': label, 'data-go': 1 }, L.map(([v, t]) => el('option', { value: v }, t))); s.value = String(now); s.addEventListener('change', () => go(s.value)); return el('label.stack', label, s) }
const number = (label, v, min, max, go, step = 1) => { const i = el('input', { type: 'number', min, max, step, 'aria-label': label, 'data-go': 1 }); i.value = v; i.addEventListener('change', () => { if (i.value === '' || !Number.isFinite(+i.value)) return void (i.value = v); go(Math.min(max, Math.max(min, +i.value))) }); return el('label.stack', label, i) }
const part = (t, ...k) => el('section', el('h3', t), ...k.filter(Boolean))
export function kindTools(p) {
  if (!p?.id || p.svg) return []; const { item, box, photo, slide } = find(p.id), out = [], keep = { keep: [p.id] }
  if (photo) { const now = classes(photo).find((c) => /^(phone|laptop|browser)$/.test(c)) || '', id = src().id(photo); out.push(part('Around the picture', pick('Frame', [['', 'Nothing'], ['phone', 'A phone'], ['laptop', 'A laptop'], ['browser', 'A browser window']], now, (v) => safely('Frame', (s) => { s.setAttr(s.node(id), 'class', [...classes(s.node(id)).filter((c) => !/^(phone|laptop|browser)$/.test(c)), v].filter(Boolean).join(' ')); supply(s, {}) }, keep)))) }
  if (p.isSlide ? has(src().node(p.id), 'k-split') : has(slide, 'k-split')) { const id = src().id(p.isSlide ? src().node(p.id) : slide); out.push(part('Half and half', btn([icon(I.Columns, 14), 'Picture on the other side'], () => safely('Other side', (s) => { const C = classes(s.node(id)); s.setAttr(s.node(id), 'class', (C.includes('turned') ? C.filter((c) => c !== 'turned') : [...C, 'turned']).join(' ')) }, keep), { class: 'wide' }))) }
  if (!box || !item) return out
  const L = items(box), at = L.indexOf(item), ids = L.map((e) => src().id(e)); if (at < 0) return out
  const swap = (d) => safely('Change the order', (s) => { const [i, j] = [at, at + d].sort((a, b) => a - b), A = s.node(ids[i]), B = s.node(ids[j]), [a, b] = s.range(A), [c, e] = s.range(B), x = s.text.slice(a, b), y = s.text.slice(c, e), place = (t, from) => (box.k === 'mosaic' ? t.replace(/grid-area:[^;"]*/, /grid-area:[^;"]*/.exec(from)?.[0] || '$&') : box.k === 'matrix' ? t.replace(/\bq\d\b/, /\bq\d\b/.exec(from)?.[0] || '$&') : t); s.edit([{ start: a, end: b, text: place(y, x) }, { start: c, end: e, text: place(x, y) }]) })
  const order = el('div.grid2', btn('Earlier', () => swap(-1), { disabled: at < 1 }), btn('Later', () => swap(1), { disabled: at > L.length - 2 }))
  const set = (label, id, props) => safely(label, (s) => s.setStyle(s.node(id), props), keep)
  if (box.k === 'plan') {
    const deep = (e) => [e, ...own(e).flatMap(deep)], bar = deep(item).find((e) => has(e, 'bar')), when = own(box.n).find((e) => has(e, 'when')), C = own(when || box.n).slice(1).map((e) => tidy(textOf(e))), n = C.length, bid = src().id(bar), wid = src().id(when), pid = src().id(box.n), a = +style(bar, '--from') || 0, z = +style(bar, '--to') || 1
    const col = (d) => safely(d > 0 ? 'One more column' : 'One column less', (s) => { const W = own(s.node(wid)), last = W.at(-1), [x, y] = s.range(last); s.edit([d > 0 ? { start: y, end: y, text: '<span>[Next]</span>' } : { start: x, end: y, text: '' }]); s.setStyle(s.node(pid), { '--n': String(n + d) }); if (d < 0) for (const i of ids) { const b = deep(s.node(i)).find((e) => has(e, 'bar')); if (b && +style(b, '--to') > n - 1) s.setStyle(b, { '--to': String(n - 1), '--from': String(Math.min(+style(b, '--from'), n - 1.25)) }) } }, keep)
    out.push(part('This bar', pick('Begins with', C.map((c, i) => [i, c]), Math.floor(a), (v) => set('When it begins', bid, { '--from': v, '--to': String(Math.max(+v + 1, z)) })), pick('Ends with', C.map((c, i) => [i + 1, c]), Math.ceil(z), (v) => set('When it ends', bid, { '--to': v, '--from': String(Math.min(a, +v - 1)) })), order), part('Columns', el('div.grid2', btn('Add a column', () => col(1), { disabled: n > 15 }), btn('Remove one', () => col(-1), { disabled: n < 3 }))))
  } else if (box.k === 'funnel') {
    const lev = L.map((e) => src().id(own(e).find((x) => has(x, 'level')))), W = L.map((e) => +style(own(e).find((x) => has(x, 'level')), '--w') || 50), figs = L.map((e) => own(e).find((x) => has(x, 'fig'))).map((e) => (e ? textOf(e) : ''))
    out.push(part('This stage', number('Width, in %', W[at], 2, 100, (v) => set('Width of the stage', lev[at], { '--w': String(v) }), 0.1), figs.every(Boolean) ? btn('As wide as the numbers say', () => safely('Widths from the numbers', (s) => widths(figs).forEach((w, i) => s.setStyle(s.node(lev[i]), { '--w': String(w) })), keep), { class: 'wide' }) : null, order))
  } else if (box.k === 'overview') {
    const now = attr(item, 'data-door') || '', SL = S.list.slides, place = (i) => { const n = src().node(SL[i].id); return n && attr(n, 'data-place') }, to = SL.findIndex((_, i) => (place(i) || String(i + 1)) === now), iid = src().id(item)
    out.push(part('Leads to', pick('Slide', [['', 'Nowhere'], ...SL.map((x, i) => [i, `${i + 1}. ${x.title || x.name || 'Slide'}`.slice(0, 60)]).filter(([i]) => i !== S.cur)], to < 0 ? '' : to, (v) => safely('Where it leads', (s) => { if (v === '') return s.setAttr(s.node(iid), 'data-door', null); const t = s.node(SL[v].id); let name = attr(t, 'data-place'); if (!name) { let k = 1; while (s.text.includes(`data-place="place${k}"`)) k++; name = 'place' + k; s.setAttr(t, 'data-place', name) } if (!attr(s.node(SL[v].id), 'data-turn')) s.setAttr(s.node(SL[v].id), 'data-turn', 'travel'); s.setAttr(s.node(iid), 'data-door', name); supply(s, { play: true }) }, keep)), el('p.note', 'When you present, the camera flies into this field. A click on it does the same, and the letter O brings you back.'), order))
  } else if (L.length > 1) out.push(part(box.k === 'mosaic' ? 'This tile' : 'Order', box.k === 'mosaic' && at > 0 ? btn('Make it the first and largest', () => swap(-at), { class: 'wide' }) : null, order))
  return out
}
/* after something was added or taken away, the rest closes up or makes room */
let busy = false
export function refit() {
  if (busy || !S.deck || !/class="b (people|funnel|circles|mosaic|overview|summary|programme)\b/.test(src().text)) return; const jobs = []
  const cur = S.list?.slides?.[S.cur]?.id, root = cur && src().node(cur); if (!root) return
  const box = own(root).find((e) => has(e, 'b')), k = box && classes(box).find((c) => BOX.test(c)); if (!k) return; const L = items({ n: box, k }), n = L.length, id = src().id(box); if (!n) return
  if (k === 'people' || k === 'overview') { const c = +style(box, '--cols') || 3, one = has(box, 'one-of'); if (c > n || Math.ceil(n / c) > 2 || (k === 'people' && one !== (n === 1))) jobs.push((s) => { const m = k === 'people' ? (n > 4 ? Math.ceil(n / 2) : n) : n < 4 ? n : n === 4 ? 2 : Math.ceil(n / 2); s.setStyle(s.node(id), { '--cols': String(m) }); if (k === 'people') s.setAttr(s.node(id), 'class', [...classes(s.node(id)).filter((x) => x !== 'one-of'), n === 1 && 'one-of'].filter(Boolean).join(' ')) }) }
  if (k === 'summary' && +style(box, '--cols') !== n && n < 6) jobs.push((s) => s.setStyle(s.node(id), { '--cols': String(n) }))
  if (k === 'programme' && (has(box, 'two') !== n > 6 || +style(box, '--rows') !== (n > 6 ? Math.ceil(n / 2) : n))) jobs.push((s) => { s.setStyle(s.node(id), { '--rows': String(n > 6 ? Math.ceil(n / 2) : n) }); s.setAttr(s.node(id), 'class', n > 6 ? 'b programme two' : 'b programme') })
  if (k === 'circles' && n >= 2 && n <= 3 && !has(box, 'n' + n)) jobs.push((s) => s.setAttr(s.node(id), 'class', [...classes(s.node(id)).filter((x) => !/^n\d$/.test(x)), 'n' + n].join(' ')))
  if (k === 'mosaic' && n >= 2 && n <= 7) { const F = field(n), flat = (x) => x.replace(/\s+/g, ''), now = L.map((e) => flat(style(e, 'grid-area'))); if ([...now].sort().join() !== F.map(flat).sort().join()) { const I2 = L.map((e) => src().id(e)); jobs.push((s) => I2.forEach((x, i) => s.setStyle(s.node(x), { 'grid-area': F[i] }))) } }
  if (k === 'funnel') { const V = L.map((e) => own(e).find((x) => has(x, 'level'))).filter(Boolean), W = V.map((e) => style(e, '--w')), I2 = V.map((e) => src().id(e)); if (V.some((e, i) => style(e, '--v') !== (W[i + 1] ?? W[i]))) jobs.push((s) => I2.forEach((x, i) => s.setStyle(s.node(x), { '--v': W[i + 1] ?? W[i] }))) }
  if (!jobs.length) return; busy = true
  try { const l = S.deck.past.at(-1); if (l) { edit(l.label, (s) => jobs.forEach((j) => j(s)), { key: (l.key ||= 'fit' + Date.now()), join: true }); return true } } finally { busy = false }
}
on('changed', refit)
