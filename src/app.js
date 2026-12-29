// The window: slide list, stage, and everything that happens between your hand and the file.
import { Source } from './source.mjs'
import { unsaid } from './slides.mjs'
import { tend } from './forms.mjs'
import { $, $$, el, icon, later, plural } from './dom.js'
import * as I from './icons.js'
import { Deck } from './deck.js'
import { Frame, SIZE } from './frame.js'
import { Thumbs } from './thumbs.js'
import { kids, textOf, tidy, escapeText, walk, attr, respell } from './source.mjs'
import { find, quote } from './code.mjs'
import { sizeOf, PRINTED } from './size.mjs'

export const S = { deck: null, stage: null, list: null, cur: 0, picked: [], mode: 'edit', typing: false, scale: 1, handle: null }
const hooks = {}; export const on = (name, fn) => (hooks[name] ??= []).push(fn), fire = (name, ...a) => (hooks[name] || []).forEach((f) => f(...a))
export const src = () => S.deck.source
export const slide = () => S.list?.slides[S.cur]

/* messages at the foot of the window */
let sayTimer
const STAYS = -1
export function say(text, action, ms = 6000) {
  const box = $('#say'); box.setAttribute('role', ms === STAYS ? 'alert' : 'status'); if (ms === STAYS) ms = 0; const goes = !ms && /…$/.test(text); /* something is being done */ box.replaceChildren(...(goes && S.flying ? [S.flying()] : []), el('span', text), ...(action ? [el('button', { onclick: () => { hush(); action[1]() } }, action[0])] : []), el('button.x', { 'aria-label': 'Close message', onclick: hush }, icon(I.X, 14))); box.classList.add('on'); clearTimeout(sayTimer); if (ms) sayTimer = setTimeout(hush, ms)
}
/* something went wrong: this stays until it is closed or something else is said, so it cannot be missed */
export const sorry = (text, action) => say(text, action, STAYS)
export const hush = () => { clearTimeout(sayTimer); $('#say').classList.remove('on') }

/* ---------- opening and showing ---------- */
export async function openDeck(deck, { at = 0, handle = null } = {}) { hush();
  if (S.deck && S.deck !== deck) { await autosave(); const kept = await S.keep?.(); if (S.deck?.dirty && !kept && !window.formaTest?.careless && (await question(`${$('#name').value || 'The open deck'} is in no file yet.`, 'This browser does not let Slidewren keep a copy, so opening another deck loses it.', ['Go back to it', 'Open the other one'])) !== 1) { fire('back'); return false } }
  if (S.stage) await stopTyping(); S.stage?.close(); S.stage = null; S.steps = null; S.counts = null; S.cut = false; S.deck = deck; S.handle = handle; S.stuck = ''; S.asks = false; S.stamp = deck.stamp || 0; S.cur = at; S.picked = []; S.list = null; thumbs.clear()
  document.body.classList.add('open', 'busy'); $('#name').value = nameOf(deck.source); if (handle?.getFile && !S.stamp) S.stamp = deck.stamp || 0
  try { await show(at) } catch (e) { S.deck = null; document.body.classList.remove('busy', 'open'); sorry(`${deck.source.name} did not open. ${e.message}`); fire('closed'); return false }
  thumbs.all(); fire('open'); state(); return true
}
export const page = () => { const s = src(); return s.give(localise(s.numbered())) }
/* runs inside the deck: gives its code the files it asks for while it runs */
function near(F) {
  document.currentScript?.remove(); const get = (u) => { try { u = decodeURIComponent(String(u)) } catch { u = String(u) } return F[u.replace(/^\.\//, '').replace(/[?#].*$/, '')] }
  for (const [T, k] of [['Script', 'src'], ['Image', 'src'], ['Media', 'src'], ['Source', 'src'], ['Link', 'href']]) { const P = window[`HTML${T}Element`].prototype, d = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { ...d, set(v) { d.set.call(this, get(v) || v) } }) }
  const set = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { return set.call(this, k, (/^(src|href|poster)$/i.test(k) && !/^a$/i.test(this.localName) && get(v)) || v) }
  const go = window.fetch; window.fetch = (u, o) => { const g = typeof u === 'string' && get(u); if (typeof u === 'string' && !g && !/^([a-z][\w+.-]*:|\/\/)/i.test(u)) window.__formaMiss?.(u); return go(g || u, o) }
  addEventListener('error', (e) => { const t = e.target, u = t?.getAttribute?.('src'), g = u && get(u); if (g && t.localName === 'img') { e.stopImmediatePropagation(); t.src = g } }, true)
}
/* pictures and files that sit beside the deck */
export function localise(html) { const f = S.deck.files; if (!f.size) return html; const late = [...f].filter(([u]) => !html.includes(u)); if (late.length) { const s = `<script>(${near})(${JSON.stringify(Object.fromEntries(late)).replace(/</g, '\\u003c')})</script>`; html = /<head\b[^>]*>/i.test(html) ? html.replace(/<head\b[^>]*>/i, (m) => m + s) : s + html }
  return html.replace(/(\s(?:src|href|poster|data-src|data-background-image)\s*=\s*["']?)([^"'\s>]+)/gi, (all, a, u) => (f.has(clean(u)) ? a + f.get(clean(u)) : all)).replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (all, q, u) => (f.has(clean(u)) ? `url("${f.get(clean(u))}")` : all)) }
/* what the deck fetches from the internet before it can draw itself */
export const remote = () => {
  const t = src().text, out = new Set(), add = (u) => { try { out.add(new URL(u.replace(/^\/\//, 'https://')).href) } catch {} }
  for (const e of walk(src().tree)) { const u = attr(e, 'src') || attr(e, 'href') || attr(e, 'poster') || ''; if (/^(https?:)?\/\//.test(u) && (/^(script|img|video|audio|iframe|source)$/.test(e.tagName) || (e.tagName === 'link' && /stylesheet|icon|preload/i.test(attr(e, 'rel') || '')))) add(u) }
  for (const m of t.matchAll(/(?:@import\s+(?:url\()?|url\()\s*["']?((?:https?:)?\/\/[^"')\s]+)/gi)) add(m[1])
  for (const m of t.matchAll(/\bfrom\s*["'](https?:\/\/[^"']+)|\bimport\s*\(?\s*["'](https?:\/\/[^"']+)/g)) add(m[1] || m[2]); return [...out]
}
export const clean = (u) => { try { u = decodeURIComponent(u) } catch {} return u.replace(/^\.\//, '').replace(/[?#].*$/, '') }
const nameOf = (s) => { const n = s.name.replace(/\.html?$/i, ''); if (!/^(index|untitled|download|deck)( ?\(\d+\))?$/i.test(n)) return n; const t = [...walk(s.tree)].find((e) => e.tagName === 'title'); return (t && tidy(textOf(t)).replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 70)) || n }
/* a deck that had slides of its own keeps them when only one is left */
export const single = () => (S.deck.sel ||= S.list?.how === 'file' ? S.list.sel : '')
/* the shape of this deck's slides, for everything that draws them */
const sheet = document.head.appendChild(el('style'))
export function shape() {
  const z = sizeOf(src().text); if (z.key === S.size?.key && sheet.textContent) return; S.size = z; SIZE[1] = z.high; document.documentElement.style.setProperty('--sh', String(z.high)); $('#deck').style.height = z.high + 'px'; document.documentElement.style.setProperty('--th', String(Math.min(1, 1150 / z.high))); document.body.dataset.shape = z.high >= 1250 ? 'tall' : z.high <= 640 ? 'strip' : ''; onPaper()
}
/* how the slides stand on paper. A sheet with a measure comes out at that measure, with some more all round if the printer cuts it to size */
export function onPaper(bleed = 0, own = '') { if (own) { sheet.textContent = own; return }
  const z = S.size, p = z.mm && PRINTED(z, bleed), mm = (v) => Math.round(v * 1e4) / 1e4 + 'mm'; sheet.textContent = p ? `@page{size:${mm(p.w)} ${mm(p.h)};margin:0}#paper .sheet{width:${mm(p.w)};height:${mm(p.h)}}#paper .sheet iframe{transform-origin:0 0;transform:translate(${p.x}px,${p.y}px) scale(${p.k})}` : `@page{size:1440px ${z.high}px;margin:0}`
}
/* load behind, then swap, so nothing flashes */
let loading = 0
/* where the person last asked to go. A redraw that began before that ends there, not where it started */
let went = 0, wish = null, trip = null
/* which slide shows, once the deck has got to where it was sent */
const arrived = async () => { while (trip) await trip; return S.stage.ask('at') }
export const trips = () => went
export async function show(at = S.cur, { keep = [], from = went } = {}) {
  shape(); const me = ++loading, f = new Frame($('#deck')); f.el.classList.add('behind'); f.el.tabIndex = S.mode === 'use' ? 0 : -1
  Object.assign(f.on, { picked: (d) => { S.picked = d.list; if (S.stage === f) S.hues = d.hues; if (S.stage === f) { fire('picked'); marks() } }, boxes: (d) => { if (S.stage === f) { S.boxes = d; if (d.picked.length === S.picked.length) d.picked.forEach((b, i) => (S.picked[i].box = b)); marks() } }, lines: (d) => lines(d.lines), cells: (d) => fire('cells', d), points: (d) => fire('points', d), typing: () => {}, typed, /* while words are being opened, the second half of the same double-click arrives here */ press: (d) => { if (!S.typing) press(d.x, d.y) }, chord: (d) => S.chord?.(d), key: (d) => { /* between two lines the keyboard stays where it is, or a later letter would overtake one that is still on its way */ if (S.mode === 'edit' && !held) window.focus(); keys(new KeyboardEvent('keydown', { key: d.key, metaKey: d.meta, ctrlKey: d.ctrl, shiftKey: d.shift, altKey: d.alt, code: d.code || '' })) }, slides: (d) => { S.list = d.list; list() }, fault: () => fire('fault') })
  const far = S.cut ? [] : remote(); let l; try { l = await f.load(page(), src().mark, { calm: S.mode === 'edit', steps: S.steps, cut: S.cut, one: single() }, far.length ? 7000 : 25000) } catch (e) { f.close(); if (me !== loading) return; if (!far.length) throw e
    S.cut = true; await show(at, { keep, from }); return say(`This deck uses files from the internet (${[...new Set(far.map((u) => new URL(u).host))].slice(0, 3).join(', ')}) and they did not answer. It is shown without them, so it may look wrong here.`, ['Try again', () => { S.cut = false; show().then(() => thumbs.all()) }], 0) }
  if (me !== loading) return f.close()
  for (let seen, again = false; seen !== went; again = true) {
    seen = went; if (seen !== from && wish) { const k = wish.id ? l.slides.findIndex((s) => s.id === wish.id) : -1; at = k < 0 ? wish.i : k; if (keep.length && again) f.tell('select', { ids: [] }); keep = [] }
    at = Math.max(0, Math.min((l.slides.length || 1) - 1, at)); if (at || again || S.counts?.[at]) await f.ask('go', { i: at, steps: S.counts?.[at] }, 20000).catch(() => {}); if (me !== loading) return f.close()
    if (keep.length) await f.ask('select', { ids: keep }).catch(() => {}); if (me !== loading) return f.close()
  }
  const old = S.stage; S.stage = f; S.boxes = null; S.list = f.list || l; if (S.steps && S.list.how === 'one') S.list = { ...S.list, how: 'steps', slides: S.steps }; S.cur = at; f.el.classList.remove('behind'); old?.close(); document.body.classList.remove('busy'); fit(); list(); fire('shown'); if (!keep.length) S.picked = []; fire('picked'); marks(); f.tell('outline')
}
export function fit() {
  const r = $('#stage').getBoundingClientRect(), s = Math.min((r.width - 32) / SIZE[0], (r.height - 32) / SIZE[1]) * (S.zoom || 1); S.scale = Math.max(0.1, s || 0.1); const d = $('#deck'), P = (S.pan ||= [0, 0]), room = [r.width - SIZE[0] * S.scale, r.height - SIZE[1] * S.scale].map((v) => Math.max(0, -v / 2) + 40); if ((S.zoom || 1) > 1) S.pan = P.map((v, i) => Math.max(-room[i], Math.min(room[i], v))); const X = (r.width - SIZE[0] * S.scale) / 2 + S.pan[0], Y = (r.height - SIZE[1] * S.scale) / 2 + S.pan[1]; d.style.transform = `translate(${X}px,${Y}px) scale(${S.scale})`; marks()
  const o = $('#over'), g = $('#guides'); o.style.left = X + 'px'; o.style.top = Y + 'px'; o.style.setProperty('--k', S.scale); if (g) { g.style.width = SIZE[0] * S.scale + 'px'; g.style.height = SIZE[1] * S.scale + 'px'; g.style.setProperty('--g', GRID * S.scale + 'px') }
}
export async function goTo(i) { const n = S.list?.slides.length || 0; i = Math.max(0, Math.min(n - 1, i)); if (!S.stage) return; went++; wish = { i, id: S.list.slides[i]?.id }; await stopTyping(); S.cur = i; S.stage.tell('select', { ids: [] }); list(); fire('turning'); const me = (trip = S.stage.ask('go', { i, steps: S.counts?.[i] }, 20000).catch(() => i)), r = await me; if (trip === me) trip = null; if (r !== null && r !== S.cur && S.cur === i) { S.cur = r; list() } fire('slide') }
export async function mode(m) { if (m === 'use') await stopTyping(); S.mode = m; if (S.stage) S.stage.el.tabIndex = m === 'use' ? 0 : -1; document.body.classList.toggle('using', m === 'use'); $$('#mode button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m))); S.stage?.tell('calm', { on: m === 'edit' }); if (m === 'use') { S.stage?.tell('select', { ids: [] }); S.stage?.el.focus() } else if (S.stage) arrived().then((i) => { S.cur = i; list() }).catch(() => {}) }

/* ---------- the slide list ---------- */
export const thumbs = new Thumbs()
function list() {
  const box = $('#list'), L = S.list?.slides || []; const keepers = new Map($$('.slide', box).map((n) => [n.dataset.key, n])), out = []
  L.forEach((s, i) => { const key = String(s.id || 'n' + i); let n = keepers.get(key); if (!n) { n = el('div.slide', { role: 'button', tabindex: '0' }, el('span.no'), el('span.pic'), el('span.t')); n.dataset.key = key; thumbs.watch(n) } n.dataset.i = i; $('.no', n).textContent = i + 1; $('.t', n).textContent = s.title || 'No heading'; n.title = s.title || ''; n.setAttribute('aria-current', String(i === S.cur)); const head = S.heading?.(s, i, n); if (head) out.push(head); out.push(n) })
  /* the keyboard stays in the list when the slide it was on goes away, so Delete can be pressed again at once */
  const here = document.activeElement?.matches?.('#list .slide'); if (out.some((n, i) => box.children[i] !== n) || box.children.length !== out.length) box.replaceChildren(...out); if (here && !document.activeElement?.closest?.('#list')) $('.slide[aria-current=true]', box)?.focus({ preventScroll: true })
  if (S.heading) box.classList.toggle('parted', !!$('.part', box)); box.classList.toggle('fixed', S.list?.how !== 'file'); $(`.slide[aria-current=true]`, box)?.scrollIntoView({ block: 'nearest' }); fire('list')
}
export const relist = () => list()
$('#list').addEventListener('click', (e) => { const b = e.target.closest('.slide'); if (b) goTo(+b.dataset.i) })
$('#list').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.slide')) { e.preventDefault(); e.stopPropagation(); goTo(+e.target.dataset.i) } })

/* ---------- outlines and handles ---------- */
/* a box that can be seen, not only the words in it */
export const filled = (p) => !p.isSlide && !p.svg && !/^(td|th|tr)$/.test(p.tag) && (p.style?.picture || p.style?.border?.on || !/^(transparent|rgba\(\d+, \d+, \d+, 0\)|)$/.test(p.style?.back || ''))
function marks() {
  const m = $('#marks'), b = S.boxes, k = S.scale; if (!b || S.mode === 'use' || !S.stage) return m.replaceChildren()
  const div = (c, r, ...kids) => el('div.' + c, { style: { left: r[0] * k + 'px', top: r[1] * k + 'px', width: r[2] * k + 'px', height: r[3] * k + 'px', ...(r[4] ? { transform: `rotate(${r[4]}deg)` } : {}) } }, ...kids), turner = (r) => { const x = el('i.h.turner' + (r[1] * k < 34 && !r[4] ? '.low' : ''), { title: 'Turn' }); x.dataset.h = 'turn'; return x }
  const out = []; if (b.hover && !S.drag && !S.typing && !b.picked.some((p) => p.join() === b.hover.join())) out.push(div('hover', b.hover, el('span', b.hint)))
  const one = b.picked.length === 1 && S.picked[0]; b.picked.forEach((r) => out.push(div(S.typing ? 'typing' : 'pick', r, ...(one && one.id && !one.isSlide && !S.typing && !one.way && (!one.svg || one.tag === 'svg' || (!one.chart && !/^(text|tspan)$/.test(one.tag))) ? (one.line ? ['a', 'b'] : /^(td|th|tr)$/.test(one.tag) ? [] : one.tag === 'li' && !filled(one) ? ['w', 'e'] : r[3] * k < 26 ? ['w', 'e', 's'] : r[2] * k < 26 ? ['n', 's'] : ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']).map((h) => { const x = el('i.h.' + h); x.dataset.h = h; return x }).concat(one.line || /^(td|th|tr)$/.test(one.tag) || (one.svg && one.tag !== 'svg') ? [] : turner(r)) : []))))
  if (still && S.picked[0]?.id !== still.id) out.push(div('pick still', still.box, ...['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se'].map((h) => { const x = el('i.h.' + h); x.dataset.h = h; return x })))
  /* several things: one frame round all of them, pulled and turned as one piece */
  if (b.picked.length > 1 && !S.typing && S.picked.length === b.picked.length && S.picked.every((p) => p.id && !p.isSlide && !p.way && !/^(td|th|tr|li)$/.test(p.tag) && !(p.svg && p.tag !== 'svg' && (p.chart || p.words)))) { const R = b.picked.map((r) => { const t = ((r[4] || 0) * Math.PI) / 180, w = Math.abs(r[2] * Math.cos(t)) + Math.abs(r[3] * Math.sin(t)), h = Math.abs(r[2] * Math.sin(t)) + Math.abs(r[3] * Math.cos(t)), x = r[0] + r[2] / 2, y = r[1] + r[3] / 2; return [x - w / 2, y - h / 2, x + w / 2, y + h / 2] }), x = Math.min(...R.map((r) => r[0])), y = Math.min(...R.map((r) => r[1])), r = [x, y, Math.max(...R.map((r) => r[2])) - x, Math.max(...R.map((r) => r[3])) - y]; out.push(div('whole', r, ...(r[3] * k < 26 ? ['w', 'e'] : r[2] * k < 26 ? ['n', 's'] : ['nw', 'n', 'ne', 'w', 'e', 'sw', 's', 'se']).map((h) => { const n = el('i.h.' + h); n.dataset.h = h; return n }), ...(S.picked.some((p) => p.svg && p.tag !== 'svg') ? [] : [turner(r)]))) }
  if (one?.line && b.ends) for (const h of ['a', 'b']) { const e = m.appendChild ? out.flatMap((d) => [...d.children]).find((x) => x.dataset.h === h) : null; if (e) { const [x, y] = b.ends[h === 'a' ? 0 : 1], r = b.picked[0]; e.style.left = (x - r[0]) * k + 'px'; e.style.top = (y - r[1]) * k + 'px'; e.title = h === 'a' ? 'Start: pull it, or drop it on a shape to join it' : 'End: pull it, or drop it on a shape to join it' } }
  if (S.frame) out.push(div('frame', S.frame))
  if (one && b.picked[0] && !b.picked[0][4] && !one.line) { const r = b.picked[0], v = view(), pad = 9 / k, X = [Math.max(r[0], v[0] + pad), Math.min(r[0] + r[2], v[2] - pad)], Y = [Math.max(r[1], v[1] + pad), Math.min(r[1] + r[3], v[3] - pad)]; if (X[1] > X[0] && Y[1] > Y[0]) for (const h of out.flatMap((d) => [...d.children])) { const n = h.dataset.h; if (!n || n === 'turn') continue; const x = n.includes('w') ? X[0] : n.includes('e') ? X[1] : (X[0] + X[1]) / 2, y = n.includes('n') ? Y[0] : n.includes('s') ? Y[1] : (Y[0] + Y[1]) / 2; h.style.left = (x - r[0]) * k + 'px'; h.style.top = (y - r[1]) * k + 'px' } }
  for (const [a, v] of S.lines || []) out.push(el('div.line.' + a, { style: a === 'x' ? { left: v * k + 'px' } : { top: v * k + 'px' } })); m.replaceChildren(...out); fire('marks')
}
const lines = (l) => { S.lines = l; marks() }
/* the part of the slide's plane that can be seen in the window: left, top, right, bottom */
const view = () => { const r = $('#stage').getBoundingClientRect(), d = $('#deck').getBoundingClientRect(), k = S.scale; return [(r.left - d.left) / k, (r.top - d.top) / k, (r.right - d.left) / k, (r.bottom - d.top) / k] }
const spot = (e) => { const r = S.stage.el.getBoundingClientRect(); return { x: (e.clientX - r.left) / S.scale, y: (e.clientY - r.top) / S.scale } }

/* ---------- mouse on the stage ---------- */
const glass = $('#glass'); let down = null, moved = 0
glass.addEventListener('pointermove', (e) => {
  if (!S.stage) return; const p = spot(e)
  if (down && !S.drag && !down.late && !(e.buttons & 1)) down = null /* the release went elsewhere, such as into the words that were just opened */
  if (down) { const dx = p.x - down.x, dy = p.y - down.y; if (down.late && !down.can) { down.to = { dx, dy }; return } if (!S.drag && Math.hypot(dx, dy) * S.scale > 4 && down.can) { S.drag = down.kind; S.stage.tell('hold', { kind: down.kind, from: { x: down.x, y: down.y } }) } if (S.drag) S.stage.tell('drag', { dx, dy, free: e.shiftKey, off: e.metaKey || (e.altKey && !Mac), grid: S.grid && !e.metaKey ? GRID : 0, mid: Mac ? e.metaKey || e.altKey : e.ctrlKey }); else if (down.box && Math.hypot(dx, dy) * S.scale > 4) { S.frame = [Math.min(down.x, p.x), Math.min(down.y, p.y), Math.abs(dx), Math.abs(dy)]; marks() } return }
  if (moved !== 1) { moved = 1; requestAnimationFrame(() => { moved = 0; if (S.stage && !down) S.stage.tell('hover', p) }) }
})
glass.addEventListener('pointerleave', () => S.stage && !down && S.stage.tell('hover', {}))
const Mac = /Mac|iP/.test(navigator.platform || '')
const begin = async (e) => {
  if (!S.stage || e.button || (e.ctrlKey && Mac)) return; const t = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.dataset?.h); glass.setPointerCapture(e.pointerId); document.activeElement?.blur?.(); land(); const p = spot(e)
  if (t && still) { const T = still, d = (down = { ...p, kind: t.dataset.h, can: false }); still = null; d.late = (async () => { await stopTyping(); await S.stage.ask('select', { ids: [T.id] }).catch(() => {}); d.can = S.picked[0]?.id === T.id })(); return }
  if (t) { down = { ...p, kind: t.dataset.h, can: true }; return }
  const was = S.picked.map((x) => x.id + x.tag + x.text).join(); down = { ...p, kind: 'move', can: false }; const d = down; await S.stage.ask('pick', { ...p, add: e.shiftKey || e.metaKey || (e.ctrlKey && !Mac) }).catch(() => {}); await S.partAt?.(p, e.shiftKey); d.same = !e.shiftKey && was && was === S.picked.map((x) => x.id + x.tag + x.text).join(); d.can = S.picked.length > 0 && S.picked.every((x) => x.id && !x.isSlide && !x.way); if (!S.picked.length || S.picked[0].isSlide || (e.shiftKey && d.same)) d.box = true; d.add = e.shiftKey; d.done?.()
}
glass.addEventListener('pointerdown', begin); $('#over').addEventListener('pointerdown', (e) => { if (e.target.dataset?.h) { e.preventDefault(); begin(e) } })
let tap = { t: -1e4, x: 0, y: 0 }
/* a line of a table came up under the mouse with the first click of two: the second one is still meant for the words */
export const second = (e) => { const { x, y } = spot(e); if (e.timeStamp - tap.t >= 500 || Math.hypot(x - tap.x, y - tap.y) * S.scale >= 6) return false; tap = { t: -1e4, x, y }; words(x, y, true); return true }
const up = async (e, cancel) => { const d = down; if (!d) { down = null; return }
  /* a pull that was over before the table was picked again is made up for */
  if (d.late && !S.drag) { if (d.gone) return; d.gone = true; await d.late; if (!cancel && d.can && d.to && Math.hypot(d.to.dx, d.to.dy) * S.scale > 4) { S.drag = d.kind; S.stage.tell('hold', { kind: d.kind, from: { x: d.x, y: d.y } }); S.stage.tell('drag', { ...d.to }) } } if (down === d) down = null; const twice = !S.drag && e.timeStamp - tap.t < 500 && Math.hypot(d.x - tap.x, d.y - tap.y) * S.scale < 6; tap = { t: S.drag || twice ? -1e4 : e.timeStamp, x: d.x, y: d.y }
  if (S.frame) { const [x, y, w, h] = S.frame; S.frame = null; marks(); if (!cancel) await S.stage.ask('within', { x, y, w, h, add: d.add }); return }
  /* with Alt held, the thing stays and a double goes with the hand */
  if (S.drag === 'move' && !cancel && e && (Mac ? e.altKey : e.ctrlKey)) { S.drag = null; await S.stage.ask('drop', { cancel: true }); const p = spot(e); return S.double?.({ dx: p.x - d.x, dy: p.y - d.y }) }
  if (S.drag) { const kind = S.drag; S.drag = null; const r = await S.stage.ask('drop', { cancel }).catch(() => []); if (r.length) edit(kind === 'move' ? 'Move' : kind === 'turn' ? 'Turn' : 'Resize', (s) => { for (const x of r) { const n = s.node(x.id); if (n) s.setStyle(n, x.props); for (const k in x.attrs || {}) s.setAttr(s.node(x.id), k, x.attrs[k]); if (x.hang) hang(s, x.id, x.hang) } }); grown(r, d.kind); return }
  if (cancel) return; /* the first click brought up a handle right under the mouse: the second one is still meant for the words */ if (d.kind !== 'move') return void (twice && words(d.x, d.y, true)); if (d.same === undefined && d.kind === 'move') await new Promise((r) => { d.done = r; setTimeout(r, 300) }); /* a second click picks one of several. The first one, however long the button is held, picks them all */ if (S.picked.length > 1 && !e.shiftKey) return d.same ? void S.stage.ask('pick', { x: d.x, y: d.y, only: true }) : undefined; const o = S.picked[0]; if (o && o.hole && !twice && !d.same && !onLabel(o, d)) return; if (o && ((d.same && !o.chart && !o.fig && !o.eq && !o.toy?.whole) || asks(o))) words(d.x, d.y, twice) } /* a chart, a picture or an equation opens on a double click only */
/* [Your heading]: words that are there to be typed over */
/* what was drawn for its old size is drawn again */
const grown = (r, kind) => { if (kind === 'move' || kind === 'turn') return; for (const x of r) { if (x.chart) fire('chartsize', x); if (x.toy) fire('toysize', x.id) } }
const asks = (p) => !!p?.id && !p.isSlide && /\[(?:your|add)\b[^\]]*\]/i.test(p.text || '') && (p.words || p.hole)
glass.addEventListener('pointerup', (e) => up(e)); glass.addEventListener('pointercancel', (e) => up(e, true))
glass.addEventListener('dblclick', (e) => { if (!S.typing && !$('#words').classList.contains('on')) { const p = spot(e); words(p.x, p.y, true) } })
glass.addEventListener('wheel', (e) => { if (S.list?.flows) { e.preventDefault(); S.stage.tell('wheel', { dx: e.deltaX / S.scale, dy: e.deltaY / S.scale }); wheelEnd() } }, { passive: false })
const wheelEnd = later(async () => { S.cur = await arrived().catch(() => S.cur); list() }, 160)
/* the words in the middle of an empty frame, such as [Add a picture] */
const onLabel = (o, d) => Math.abs(d.x - o.box[0] - o.box[2] / 2) * S.scale < 120 && Math.abs(d.y - o.box[1] - o.box[3] / 2) * S.scale < 22
const press = async (x, y) => { if (S.typing) await stopTyping(); await S.stage.ask('pick', { x, y }); if (asks(S.picked[0])) words(x, y) }

/* ---------- words ---------- */
/* the block as the file has it, in the shape the helper reports */
export const flat = (n) => kids(n).filter((c) => c.nodeName !== '#comment').map((c) => (c.nodeName === '#text' ? c.value : { id: src().id(c), tag: c.tagName, kids: flat(c) }))
/* is what shows what the file says? Pieces the deck's code fills in are locked, the rest can be typed over */
function match(file, live, lock = []) {
  const a = file.filter((x) => typeof x !== 'string' || x.trim()), b = live.filter((x) => (typeof x === 'string' ? x.trim() : x.id)); if (a.length !== b.length) return null
  for (let i = 0; i < a.length; i++) { if (typeof a[i] !== typeof b[i]) return null; if (typeof a[i] === 'string') { if (tidy(a[i]) !== tidy(b[i])) return null } else { if (+a[i].id !== +b[i].id) return null; if (!match(a[i].kids, b[i].kids, lock)) lock.push(a[i].id) } }
  return lock
}
let wording = false
/* typing into one thing, wherever it lies */
/* auto: the first cell of a new table opens by itself. A hand that is on its way to a handle finds it for a moment longer, and pulls the table */
let still = null
const onHandle = () => !!$('#marks .h:hover')
export async function typeInto(id, { start, end, span, auto } = {}) { if (S.typing || down || (auto && onHandle())) return; const T = auto && S.picked[0]?.id !== id ? { id: S.picked[0]?.id, box: S.boxes?.picked[0] } : null; if (T?.id && T.box) { still = T; const over = () => { if (still !== T) return; if (onHandle()) return void setTimeout(over, 300); still = null; marks() }; setTimeout(over, 1400) } await S.stage.ask('select', { ids: [id] }); const p = S.picked[0]; if (!p?.id) return; if (p.slide >= 0 && p.slide !== S.cur) return S.stage.tell('select', { ids: [] }); const lock = match(flat(src().node(id)), p.tree || []); if (!lock || down) return; S.typing = true; document.body.classList.add('typing'); $('#glass').classList.add('off'); S.stage.el.focus(); await S.stage.ask('type', { id, lock, gated: !!held, more: !!held?.length, start, end, span }); if (!S.typing) return; /* it was ended while it opened */ fire('typing', true); marks() }
export async function words(...a) { if (wording || S.typing) return; wording = true; /* letters typed before the writing has opened wait for it */ const mine = !held; hold(); try { await start(...a) } finally { wording = false; if (mine) release() } }
async function start(x, y, deep) {
  await S.stage.ask('pick', { x, y, deeper: true }); let p = S.picked[0]
  if ((!p || p.isSlide || (p.tag === 'canvas' && !p.id)) && deep && S.list?.how === 'file' && src().text.includes('data-forma-world')) { const of = (k) => src().node(S.list.slides[S.cur]?.id)?.attrs?.find((a) => a.name === k)?.value || ''; if (/(^| )w( |$)/.test(of('class'))) return fire('world', of('data-see')) }
  if (!p) return
  if (p.chart) return fire('chart', p.chart); if (p.fig) return fire('shot', p.fig); if (p.eq) return fire('eq', p.eq); if (p.toy?.whole) return fire('toy', { kind: { look: 'slider' }[p.toy.kind] || p.toy.kind, old: p.toy.id }); if (p.hole) return fire('hole', p)
  if (!p.words && !(p.way && p.id) && !(p.empty && p.id && (/^(td|th|p|li|h\d)$/.test(p.tag) || (deep && (p.form || p.box[3] * S.scale > 24))))) { if (deep && p.name.startsWith('Drawing made')) say('This picture is drawn by the deck’s code. Its numbers may be under “Numbers behind the slides”.'); return }
  const n = p.id && p.copies === 1 && src().node(p.id), lock = n && match(flat(n), p.tree || [])
  if (lock && !p.svg) { S.typing = true; document.body.classList.add('typing'); $('#glass').classList.add('off'); S.stage.el.focus(); await S.stage.ask('type', { id: p.id, x, y, lock, gated: !!held, more: !!held?.length }); fire('typing', true); marks(); return }
  small(x, y, lock ? n : null)
}
/* ends typing and waits until the words are in the file. Whatever redraws the slide calls this first */
let ending = null
/* a button that acts on the words being typed gives the keyboard straight back to them */
export const exec = (cmd, value) => { S.stage.el.focus(); S.stage.tell('exec', { cmd, value }) }
export async function stopTyping(keep = true) {
  const b = $('#words'); if (keep) await (b.classList.contains('on') ? b.keep?.() : swapping); closeSmall(); if (!S.typing) return
  await (ending ||= new Promise((r) => { S.typedOnce = r; setTimeout(r, 1500); S.stage.tell('stop', { keep }) })); ending = null; if (S.typing) { S.typing = false; document.body.classList.remove('typing'); $('#glass').classList.remove('off'); fire('typing', false) }
}
async function typed(d) {
  const on = /^(another|after|before|in|out)$/.test(d.then); if (on) { hold(); held.push(...(d.left || [])) }
  S.typing = false; document.body.classList.remove('typing'); $('#glass').classList.remove('off'); if (!on) { S.stage.el.blur(); window.focus() } fire('typing', false); const next = () => { S.typedOnce?.(); S.typedOnce = null; if (d.then === 'save') save() }
  const s = src(), n = s.node(d.id); marks(); if (!n) return next()
  if (d.then === 'gone') { const L = kids(n.parentNode).filter((c) => c.tagName === 'li'), k = L.indexOf(n), near = L[k - 1] || L[k + 1], to = near && s.id(near); S.fresh = 0; edit('Remove empty point', (s) => cut(s, s.node(d.id))); S.stage.tell('remove', { ids: [d.id] }); next(); if (to) await typeInto(to); return }
  const gone = !tidy(textOf(n)) && !tidy(d.now.map((x) => (typeof x === 'string' ? x : 'x')).join('')); if (gone && S.fresh === d.id) { S.fresh = 0; edit('Remove empty line', (s) => cut(s, s.node(d.id))); S.stage.tell('remove', { ids: [d.id] }); return next() } S.fresh = 0
  if (d.changed) {
    const file = flat(n), byId = new Map(); const map = (l) => l.forEach((x) => typeof x === 'object' && (byId.set(+x.id, x), map(x.kids))); map(file); const hard = /\u00a0/.test(textOf(n)), fill = (l) => l.flatMap((x) => (typeof x === 'string' ? [hard ? x : x.replace(/\u00a0/g, ' ')] : x.shut ? (x.id && byId.has(+x.id) ? [byId.get(+x.id)] : []) : [{ ...x, kids: fill(x.kids) }])); const now = fill(d.now)
    const was = tidy(textOf(n)), read = (l) => l.map((x) => (typeof x === 'string' ? x : x.tag === 'br' ? '' : read(x.kids))).join(''); let ok = true
    try { edit('Change words', (s) => { s.setWords(n, now); const back = s.node(d.id); if (!back || tidy(textOf(back)) !== tidy(read(now).replace(/\u00a0/g, ' ')) && tidy(textOf(back)) !== tidy(read(now))) throw Error('unsafe') }) } catch (e) { ok = false; sorry('Those words could not be written into the file safely, so nothing was changed.'); await show() }
    if (ok) { const ids = [...walk(src().node(d.id))].map((e) => src().id(e)); if (!d.now.some((x) => x.shut && !x.id)) S.stage.tell('number', { id: d.id, ids }); const text = tidy(textOf(src().node(d.id))); S.picked.forEach((p) => { if (p.id === d.id) p.text = text }); fire('words', { id: d.id, was, now: text }); fire('picked') }
  }
  if (d.then === 'another') await another(d.id, d.rest || ''); next(); if (d.then === 'after' || d.then === 'before') await step(d.id, d.then === 'before'); if (d.then === 'in' || d.then === 'out') { await home(); await S.level(d.id, d.then === 'in' ? 1 : -1); await typeInto(d.id, { start: true }) } if (on) release()
}
/* the slide is about to be replaced: keys come here first, and those already on their way are waited for */
const home = async () => { late = []; S.stage.el.blur(); window.focus(); try { await S.stage.ask('at') } finally { held?.push(...late); late = null } }
/* Tab: straight on to the next words, or the next cell. After the last cell comes a new row */
async function step(id, back) { let n = await S.stage.ask('beside', { id, back }); if (n?.row) { await home(); await S.addRow?.(id, n.row); n = { id: await S.stage.ask('lastrow', { id: n.row }) } } if (n?.id) await typeInto(n.id) }
/* Return at the end of a list item or paragraph starts the next one */
async function another(id, rest) {
  let made; edit('New line', (s) => { const n = s.node(id), [a, z] = s.tag(n), [start, end] = s.range(n), l = n.sourceCodeLocation, gap = /[ \t]*$/.exec(s.text.slice(0, start))[0], nl = s.text[start - gap.length - 1] === '\n' ? (s.text[start - gap.length - 2] === '\r' ? '\r\n' : '\n') + gap : ''; const open = s.text.slice(a, z).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, ''); const at = l.endTag ? end : s.text.slice(0, end).trimEnd().length
    s.edit([{ start: at, end: at, text: nl + open + escapeText(rest) + `</${n.tagName}>` }]); made = s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === at + nl.length)) })
  if (rest) await home(); await S.stage.ask('after', { id, now: made }); if (rest) { await show(S.cur, { keep: [made] }) } S.fresh = made; await S.stage.ask('select', { ids: [made] }); S.typing = true; document.body.classList.add('typing'); $('#glass').classList.add('off'); S.stage.el.focus(); await S.stage.ask('type', { id: made, gated: true }); fire('typing', true); marks()
}
/* removes an element with the white space in front of it */
export function cut(s, n) { let [start, end] = s.range(n); const gap = /(?:\r?\n)?[ \t]*$/.exec(s.text.slice(Math.max(0, start - 200), start))[0]; s.edit([{ start: start - gap.length, end, text: '' }]) }

let swapping = null
/* a small box over the slide, for labels in drawings and for words the deck's code writes */
async function small(x, y, node) {
  const p = await S.stage.ask('piece', { x, y }); if (!p) return; const box = $('#words'), t = $('textarea', box), r = p.box, k = S.scale
  t.value = p.text; box.style.left = Math.max(0, r[0] * k - 6) + 'px'; box.style.top = Math.max(0, r[1] * k - 6) + 'px'; box.style.width = Math.max(220, r[2] * k + 20) + 'px'; t.style.fontSize = Math.max(13, Math.min(30, p.size * k)) + 'px'; $('p', box).textContent = node ? '' : 'These words come from the deck’s own code. Slidewren changes them there.'; box.classList.add('on'); t.rows = Math.max(1, Math.min(6, Math.ceil(p.text.length / 40))); t.focus(); t.select()
  box.keep = async () => { box.keep = null; box.classList.remove('on'); const now = tidy(t.value); if (!now || now === p.text) return; try { await (swapping = swap(p.text, now, node)) } finally { swapping = null } }
}
const closeSmall = () => { const b = $('#words'); if (b.classList.contains('on')) { b.keep = null; b.classList.remove('on') } }
$('#words').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') closeSmall(); else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#words').keep?.() } else if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save() } })
$('#words').addEventListener('focusout', () => setTimeout(() => $('#words').contains(document.activeElement) || $('#words').keep?.(), 0))
/* old words → new words, wherever they are written: in the element, or once in the deck's code */
export async function swap(was, now, node) {
  const s = src(); if (node) { const id = s.id(node); edit('Change words', (s) => { const put = (n) => kids(n).some((c) => { if (c.nodeName === '#text' && tidy(c.value).includes(was)) { const l = c.sourceCodeLocation, v = c.value; const re = new RegExp(was.split(' ').map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')); s.edit([{ start: l.startOffset, end: l.endOffset, text: respell(s.text.slice(l.startOffset, l.endOffset), v.replace(re, () => now)) }]); return true } return c.tagName && put(c) }); put(s.node(id)) }); await show(); return fire('words', { id, was, now }) }
  const hits = find(s.text, S.deck.scripts(), was)
  if (!hits.length) return say('These words are put together by the deck’s code, so they are not in the file as they stand. Ask the AI for this one.', ['Ask', () => fire('ask', `Change “${was}” to “${now}”.`)], 12000)
  /* the change stands only if the slide then shows it, and the deck's code still runs */
  const put = async (h) => {
    const at = S.cur, look = async () => [await S.stage.ask('tally', { texts: [was, now] }), (await S.stage.ask('faults')).filter((f) => f.type === 'code').length], [[o1, n1], f1] = await look(), inside = now.includes(was)
    edit('Change words', (s) => s.edit(h.map((x) => ({ start: x.start, end: x.end, text: quote(x.html ? escapeText(now) : now, x.q) })))); await show(at); const [[o2, n2], f2] = await look()
    if (n2 > n1 && (inside || o2 < o1) && f2 <= f1) { thumbs.all(); return fire('words', { was, now }) }
    undo(true); S.deck.future.pop(); state(); await show(at); say(f2 > f1 ? 'With those words the deck’s code stopped working, so Slidewren put the old ones back.' : 'The slide did not change, so Slidewren put the old words back.', ['Ask AI', () => fire('ask', `Change “${was}” to “${now}”.`)], 12000)
  }
  if (hits.length === 1) return put(hits)
  say(`The deck’s code has these words in ${hits.length} places.`, [`Change all ${hits.length}`, () => put(hits)], 15000)
}

/* ---------- changing the deck ---------- */
/* the end of a line was dropped on something, or taken away from it */
function hang(s, id, { end, to }) { let v = null; if (to) { const n = s.node(to); v = n && attr(n, 'id'); if (n && !v) { let k = 1; while (s.text.includes(`"part${k}"`)) k++; v = 'part' + k; s.setAttr(n, 'id', v) } } s.setAttr(s.node(id), 'data-' + end, v || null); if (!attr(s.node(id), 'data-a') && !attr(s.node(id), 'data-b')) s.setAttr(s.node(id), 'data-way', null) }
/* shapes and lines on this slide are drawn anew when their size has changed */
const tidied = (fn) => (s) => { fn(s); const id = S.list?.slides?.[S.cur]?.id; if (id) tend(s, s.node(id)) }
export function edit(label, fn, o = {}) { const did = S.deck.change(label, tidied(fn), { slide: S.cur, ...o }); if (did) { state(); after() } return did }
/* pieces put in, copied or pasted in this sitting: their words are there to be typed over */
export const made = (id) => { const s = src(), n = s.node(id), set = (S.deck.made ||= new Set()); if (n) for (const e of [n, ...walk(n)]) set.add(s.id(e)) }
/* change the file and show it again from scratch */
export async function redo2(label, fn, { at = S.cur, keep = [], ...o } = {}) { const from = went; await stopTyping(); if (edit(label, fn, o)) await show(at, { from, keep: typeof keep === 'function' ? keep() : keep }) }
const after = later(async () => { thumbs.one(S.cur); fire('changed'); const f = S.stage, l = S.list; if (l?.how !== 'file' || S.typing) return; const now = await f.ask('list').catch(() => null); if (!now || S.stage !== f || S.list !== l || now.slides.length !== l.slides.length || now.slides.every((x, i) => x.title === l.slides[i].title)) return; now.slides.forEach((x, i) => { if (x.id === l.slides[i].id) l.slides[i].title = x.title }); list() }, 250)
export async function undo(silent) { const from = went; if (!silent) { await S.settled?.(); await stopTyping() } const s = S.deck?.undo(); if (!s) return silent || say('Nothing to undo.'); state(); fire('undone', s); if (silent) return; say('Undone: ' + s.label.toLowerCase() + '.', ['Redo', redo], 3000); await show(s.slide, { from }); thumbs.all(); fire('changed') }
export async function redo() { const from = went; await stopTyping(); const s = S.deck?.redo(); if (!s) return say('Nothing to redo.'); state(); fire('redone', s); await show(s.slide, { from }); thumbs.all(); fire('changed') }
export function state() { const d = S.deck; $('#undo').disabled = !d?.past.length && !S.typing; $('#redo').disabled = !d?.future.length; $('#redo').title = d?.future.length ? 'Redo: ' + d.future.at(-1).label.toLowerCase() : 'Redo'; $('#undo').title = d?.past.length ? 'Undo: ' + d.past.at(-1).label.toLowerCase() : 'Undo'; const lost = d?.dirty && S.kept === false, off = d?.dirty && S.stuck, e = $('#saved'); e.classList.toggle('warn', !!(lost || off)); e.title = off ? S.stuck : lost ? 'This browser does not let Slidewren keep a copy. Closing the window loses what you did since the last save.' : d?.dirty && !S.handle ? 'Slidewren keeps a copy by itself: look under Recent. Press Save once to choose a file. After that, every change is saved there by itself.' : d?.dirty && S.asks ? `Press Save once, so that your browser lets Slidewren write to ${S.handle.name}. After that, every change is saved there by itself.` : S.handle ? `Every change is saved to ${S.handle.name} by itself.` : ''; $('#name').title = $('#name').value; const kept = S.handle || S.kept !== true ? 'Not saved to the file yet' : 'Kept here, not in a file yet'; e.textContent = !d ? '' : S.saving ? 'Saving…' : off ? 'Not saved: look here' : lost ? 'Not saved, and no copy kept' : d.dirty ? kept : d.past.length || S.handle ? 'Saved' : d.saved === '' ? kept : 'Nothing changed yet' }

/* ---------- saving ---------- */
const TYPES = [{ description: 'HTML deck', accept: { 'text/html': ['.html', '.htm'] } }], OPENS = [{ description: 'HTML, PowerPoint or PDF', accept: { 'application/pdf': ['.pdf'], 'text/html': ['.html', '.htm'], 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx', '.ppsx', '.potx'] } }]
/* one after the other, and never half a file: the old one is replaced only when the new one is complete */
let turn = Promise.resolve(); const write = (h, bytes) => (turn = turn.catch(() => {}).then(async () => { const w = await h.createWritable(); try { await w.write(bytes); await w.close() } catch (e) { await w.abort?.().catch(() => {}); throw e } }))
/* saves to the file the deck came from, without a word. It stops, and says so, where a person has to decide */
let now = null; export const autosave = async () => { while (now) await now; return (now = autosaving().finally(() => (now = null))) }
async function autosaving() {
  const d = S.deck, h = S.handle; if (!d?.dirty || !h?.createWritable || S.typing) return false
  const stuck = (t) => { if (S.deck !== d) return false; const was = S.stuck; S.stuck = t; state(); if (was !== t) say(t, ['Save', () => save()], 0); return false }
  try {
    if (h.queryPermission && (await h.queryPermission({ mode: 'readwrite' })) !== 'granted') { S.asks = true; state(); return false }
    const disk = await h.getFile?.().catch(() => null); if (!disk) return stuck(`${h.name} is not where it was. Your changes are kept in Slidewren. Press Save to choose a place.`)
    if (S.stamp && disk.lastModified !== S.stamp) return stuck(`${h.name} was changed by something else, so Slidewren stopped saving to it by itself. Press Save to decide.`)
    if (S.deck !== d) return false; const text = d.source.text, bytes = d.source.bytes(); S.saving = true; state()
    try { await write(h, bytes) } finally { S.saving = false } d.saved = text; const t = (await h.getFile?.().catch(() => null))?.lastModified || 0; d.stamp = t; if (S.deck !== d) return true; S.stamp = t; S.stuck = ''; state(); fire('saved'); return true
  } catch (e) { return stuck(`${h.name} could not be saved: ${e.message}`) }
}
/* a copy to give away, without the comments. The open file and what is saved stay as they are */
async function handed() {
  const d = S.deck, name = (tidy($('#name').value) || 'Deck') + '.html', s = new Source('', { assets: d.source.assets, enc: d.source.enc, name }); s.back({ ...d.source.keep(), text: d.source.text }); s.text = unsaid(d.source.text); const bytes = s.bytes()
  try { if (window.showSaveFilePicker && !window.formaTest) { const h = await showSaveFilePicker({ suggestedName: name, types: TYPES }); if (S.handle && (await h.isSameEntry?.(S.handle))) return sorry('That is the file you are working in. The copy has no comments, so please give it another name.', ['Choose again', () => save('copy')]); await write(h, bytes); say(`A copy is in ${h.name}. Your comments are not in it.`) }
    else { const a = el('a', { href: URL.createObjectURL(new Blob([bytes], { type: 'text/html' })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); say(`${name} is in your downloads. Your comments are not in it.`) }
  } catch (e) { if (e.name !== 'AbortError') sorry('The file could not be saved: ' + e.message) }
}
export async function save(as) { await land();
  await stopTyping(); while (now) await now; let free; now = new Promise((r) => (free = r)).then(() => (now = null)); try { await saving(as) } finally { free(); await now }
}
async function saving(as) {
  if (as === 'copy' && src().text !== unsaid(src().text)) return handed()
  const d = S.deck, name = (tidy($('#name').value) || 'Deck') + '.html', bytes = d.source.bytes(), text = d.source.text
  try {
    /* a copy to give away: later saves still go to the file that is open */
    if (as === 'copy' && S.handle && window.showSaveFilePicker && !window.formaTest) { const h = await showSaveFilePicker({ suggestedName: name, types: TYPES }); if (!(await h.isSameEntry?.(S.handle))) { await write(h, bytes); return say(`A copy is in ${h.name}. Save still writes to ${S.handle.name}.`) } as = false }
    if (!as && S.handle?.createWritable) {
      if (S.handle.requestPermission && (await S.handle.requestPermission({ mode: 'readwrite' })) !== 'granted') return sorry('Your browser did not let Slidewren write to that file.', ['Save a copy', () => save(true)])
      const disk = await S.handle.getFile?.().catch((e) => (e.name === 'NotFoundError' ? 0 : null)); if (disk === 0) { S.handle = null; return saving() } /* moved or deleted: a new place is asked for */ if (disk && S.stamp && disk.lastModified !== S.stamp) { const a = await question(`${S.handle.name} was changed by something else since you opened it.`, 'Saving here would replace those changes.', ['Save a copy', 'Replace the file']); if (a === 0) return saving(true); if (a !== 1) return }
      await write(S.handle, bytes); await stamp(); say(`Saved to ${S.handle.name}.`) }
    else if (window.showSaveFilePicker && !window.formaTest) { const h = await showSaveFilePicker({ suggestedName: name, types: TYPES }); await write(h, bytes); S.handle = h; await stamp(); say(`Saved to ${S.handle.name}. From now on every change is saved there by itself.`) }
    else { const a = el('a', { href: URL.createObjectURL(new Blob([bytes], { type: 'text/html' })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); say(`${name} is in your downloads.`) }
    d.saved = text; d.source.name = name; S.stuck = ''; S.asks = false; state(); fire('saved')
  } catch (e) { if (e.name !== 'AbortError') sorry('The file could not be saved: ' + e.message, ['Save a copy', () => save(true)]) }
}
const stamp = async () => { S.stamp = S.deck.stamp = (await S.handle.getFile?.().catch(() => null))?.lastModified || 0 }
/* a question with a few answers. Returns which one, or -1 */
export const question = (title, text, answers) => new Promise((yes) => { const d = el('dialog.ask', el('h2', title), text ? el('p', text) : null, el('div.row', answers.map((a, i) => el('button', { type: 'button', class: i ? '' : 'main', onclick: () => { d.close(); d.remove(); yes(i) } }, a)), el('button', { type: 'button', onclick: () => { d.close(); d.remove(); yes(-1) } }, 'Cancel'))); d.addEventListener('cancel', () => { d.remove(); yes(-1) }); document.body.append(d); d.showModal() })
export async function openFile(file, handle) { if (await S.other?.(file)) return false; const r = handle && (await S.known?.(handle, file)); if (r) return openDeck(r.deck, { handle, at: r.at }); const all = await file.arrayBuffer(); if (!/\.x?html?$/i.test(file.name)) { const t = new TextDecoder().decode(all.slice(0, 2e5)); if (t.includes('\0') || !/<\w+[\s>]/.test(t)) { sorry(`${file.name} is no deck. Slidewren opens HTML, PowerPoint and PDF files. A picture goes onto a slide with Picture, above the slide.`); return false } } const deck = Deck.open(all, file.name); deck.stamp = handle ? file.lastModified : 0; return openDeck(deck, { handle }) }
export const openText = (text, name = 'Deck.html') => openDeck(Deck.open(text, name))
export async function choose() { if (window.showOpenFilePicker && !window.formaTest) { try { const [h] = await showOpenFilePicker({ types: OPENS }); await openFile(await h.getFile(), h) } catch (e) { if (e.name !== 'AbortError') throw e } } else $('#file').click() }
$('#file').addEventListener('change', (e) => { const f = e.target.files[0]; if (f) openFile(f); e.target.value = '' })

/* ---------- keys ---------- */
/* between one cell and the next there is a moment with nowhere to type: keys pressed then are kept and handed on */
let held = null, tired = 0
/* what reaches this window while letters from the slide are still on their way */
let late = null
export const hold = () => { held ||= []; clearTimeout(tired); tired = setTimeout(() => (held = null), 4000) }
export const letterIn = (k) => held?.push(k)
export const release = () => { const L = held || []; held = null; clearTimeout(tired); if (S.typing) S.stage.tell('feed', { keys: L }) }
export function keys(e) {
  if (held && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key.length === 1 || e.key === 'Tab' || e.key === 'Enter' || (e.key === 'Escape' && held.length))) { e.preventDefault?.(); e.stopPropagation?.(); (late && e.isTrusted ? late : held).push(e.key === 'Tab' && e.shiftKey ? 'Back' : e.key); return }
  const t = e.target; if (S.typing && e.key === 'Escape') { e.preventDefault(); t?.blur?.(); return void stopTyping() } if (t?.closest?.('input,textarea,select,[contenteditable]')) { if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); save() } else if (/^F(5|6)$/.test(e.key) && !document.querySelector('dialog[open]')) fireKey(e, false, e.key.toLowerCase()); return }
  if (/^F\d+$|^(Meta|Control|Shift|Alt)$/.test(e.key) ? /^F/.test(e.key) : !/^Arrow/.test(e.key)) land()
  if (!S.deck || !document.body.classList.contains('open') || document.querySelector('dialog[open]')) return; const go = e.metaKey || e.ctrlKey, k = e.key.toLowerCase(), stop = () => e.preventDefault()
  if (go && k === 's') { stop(); return save(e.shiftKey) } if (go && k === 'z') { stop(); return void land().then(() => (e.shiftKey ? redo() : undo())) }
  if (S.mode === 'use') { if (k === 'escape') mode('edit'); return }
  if (fireKey(e, go, k) || go || e.altKey) return
  if (k === 'escape') { stop(); const p = !S.picked.length && $('.pane'); if (p) { p.remove(); return $('#stage').focus() } return S.stage.tell('select', { ids: [] }) }
  /* without a mouse: Enter picks the first thing on the slide, Tab the next, Escape lets go */
  if ((t === $('#stage') || t === document.body) && ((k === 'enter' && !S.picked.length) || (k === 'tab' && S.picked.length && !e.altKey))) { stop(); return void S.stage.ask('next', { back: e.shiftKey }).then((more) => { if (!more) (e.shiftKey ? $('#new') : $('#mode button')).focus() }) }
  const step = { arrowright: [1, 0], arrowleft: [-1, 0], arrowdown: [0, 1], arrowup: [0, -1] }[k]
  if (step && !t?.closest?.('[role=tablist],[role=menu]')) { stop(); goTo(S.cur + (step[0] || step[1])) }
}
const fireKey = (e, go, k) => (hooks.press || []) /* 'key' is another event: an API key came or went */.some((f) => f(e, go, k))
/* steps with the arrow keys add up while they come quickly, and go into the file when they stop. So none is lost, however fast they come */
let going = null, landing = Promise.resolve()
/* the side of a square, in units of the slide */
export const GRID = 30
export function push(kind, dx, dy, fine) { if (S.drag || down) return; if (going && going.kind !== kind) land(); if (!going) { going = { kind, x: 0, y: 0 }; S.stage.tell('hold', { kind }) } going.x += dx; going.y += dy; S.stage.tell('drag', { dx: going.x, dy: going.y, off: true, grid: S.grid && !fine ? GRID : 0 }); clearTimeout(going.t); going.t = setTimeout(land, 260) }
export function land() { const g = going; if (!g) return landing; going = null; clearTimeout(g.t); const f = S.stage; return (landing = (async () => { const r = await f.ask('drop', {}).catch(() => []); if (r.length && S.stage === f) { edit(g.kind === 'move' ? 'Move' : 'Resize', (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props)), { key: 'nudge' + g.kind + r.map((x) => x.id) }); grown(r, g.kind) } })()) }
addEventListener('keydown', keys); on('picked', () => { const p = S.picked[0]; $('#stage').ariaLabel = p ? `${p.name} ${p.text.slice(0, 80)}` : 'Slide. Enter picks something on it, Tab the next thing, Escape lets go.' }); addEventListener('resize', fit); new ResizeObserver(fit).observe($('#stage'))
$('#undo').append(icon(I.Undo)); $('#redo').append(icon(I.Redo)); on('steps', list); on('typing', (v) => { if (v && !down?.late) down = null; state() }); on('looked', () => { if (S.mode === 'edit' && !S.typing && !S.picked.length && S.counts?.[S.cur]) S.stage.tell('go', { i: S.cur, steps: S.counts[S.cur] }) }); on('looking', (v) => document.body.classList.toggle('looking', v))
$('#undo').onclick = () => undo(); $('#redo').onclick = () => redo(); $('#save').onclick = () => save()
$$('#mode button').forEach((b) => (b.onclick = () => mode(b.dataset.m)))
addEventListener('beforeunload', (e) => { if (S.deck?.dirty && !window.formaTest && !S.leaving) e.preventDefault() })
addEventListener('dragover', (e) => e.preventDefault())
$('#name').addEventListener('change', () => { const d = S.deck, v = tidy($('#name').value); if (!d || !v) return; d.source.name = v + '.html'; const t = [...walk(src().tree)].find((e) => e.tagName === 'title'); if (t && src().inner(t) && attr([...walk(src().tree)].find((e) => e.tagName === 'html') || {}, 'data-forma-deck') !== undefined) edit('Rename', (s) => { const [a, b] = s.inner(t); s.edit([{ start: a, end: b, text: escapeText(v) }]) }); fire('changed') })
$('#name').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur() })
window.Forma = { S, openText, openFile, goTo, undo, redo, save, words, swap, mode, say, page }
/* a question to a slide that has just been replaced gets no answer, and needs none */
addEventListener('unhandledrejection', (e) => { if (e.reason?.message === 'closed') e.preventDefault() })
