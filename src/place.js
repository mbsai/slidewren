// Where things lie: lined up, spread out, in front or behind, together, turned.
import { S, say, edit, src, stopTyping, thumbs } from './app.js'
import { attr, walk } from './source.mjs'
import { safely } from './panel.js'
import { newGroup } from './clip.js'

const live = () => S.picked.filter((p) => p.id && !p.isSlide)
/* things that were grouped count as one */
function units(P, B) { const m = new Map(); P.forEach((p, i) => { const k = p.group || 'n' + p.id; if (!m.has(k)) m.set(k, { ids: [], b: null }); const u = m.get(k), b = B[i]; u.ids.push(p.id); u.b = u.b ? [Math.min(u.b[0], b[0]), Math.min(u.b[1], b[1]), Math.max(u.b[2], b[0] + b[2]), Math.max(u.b[3], b[1] + b[3])] : [b[0], b[1], b[0] + b[2], b[1] + b[3]] }); return [...m.values()] }
async function go(label, list, key) { list = list.filter((x) => Math.abs(x.dx || 0) + Math.abs(x.dy || 0) > 0.4 || x.w || x.h); if (!list.length) return; const r = await S.stage.ask('each', { list }); if (r.length) edit(label, (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props)), key ? { key } : {}) }
/* one thing goes to the edges of the slide. Several line up with each other, or with the slide if that is chosen */
export const alignTo = { slide: false }
export async function align(k) {
  await stopTyping(); const P = live(); if (!P.length) return; const U = units(P, await S.stage.ask('rects', { ids: P.map((p) => p.id) })), L = []; let box
  if (U.length > 1 && !alignTo.slide) box = [Math.min(...U.map((u) => u.b[0])), Math.min(...U.map((u) => u.b[1])), Math.max(...U.map((u) => u.b[2])), Math.max(...U.map((u) => u.b[3]))]; else { const f = await S.stage.ask('edges'); box = k === 'center' || k === 'middle' ? f.slice(4) : f.slice(0, 4) }
  for (const { ids, b } of U) { let dx = 0, dy = 0; if (k === 'left') dx = box[0] - b[0]; if (k === 'right') dx = box[2] - b[2]; if (k === 'center') dx = (box[0] + box[2] - b[0] - b[2]) / 2; if (k === 'top') dy = box[1] - b[1]; if (k === 'bottom') dy = box[3] - b[3]; if (k === 'middle') dy = (box[1] + box[3] - b[1] - b[3]) / 2; ids.forEach((id) => L.push({ id, dx, dy })) }
  await go('Position', L)
}
/* the same room between all of them. The two at the ends stay */
export async function spread(way) {
  await stopTyping(); const P = live(), U = units(P, await S.stage.ask('rects', { ids: P.map((p) => p.id) })), a = way === 'h' ? 0 : 1; if (U.length < 3) return say('Pick three things or more, then the room between them can be made the same.')
  U.sort((p, q) => p.b[a] + p.b[a + 2] - q.b[a] - q.b[a + 2]); const from = U[0].b[a], to = Math.max(...U.map((u) => u.b[a + 2])), all = U.reduce((n, u) => n + u.b[a + 2] - u.b[a], 0), gap = (to - from - all) / (U.length - 1), L = []; let x = from
  for (const u of U) { const d = x - u.b[a]; u.ids.forEach((id) => L.push({ id, dx: a ? 0 : d, dy: a ? d : 0 })); x += u.b[a + 2] - u.b[a] + gap } await go('Spread out', L)
}
export async function sameSize(what) { await stopTyping(); const P = live(); if (P.length < 2) return; const b = P[0].box; await go('Same size', P.slice(1).map((p) => ({ id: p.id, ...(what !== 'h' ? { w: b[2] } : {}), ...(what !== 'w' ? { h: b[3] } : {}) }))) }
/* front, back, or one step */
export async function layer(k) {
  await stopTyping(); const P = live(); if (!P.length) return; const ids = P.map((p) => p.id), T = await S.stage.ask('things'), rest = T.filter((t) => !ids.includes(t.id)), Z = rest.map((t) => t.z), hi = Math.max(0, ...Z), lo = Math.min(0, ...Z), mine = Math.max(...P.map((p) => p.z)), low = Math.min(...P.map((p) => p.z))
  const mv = k === 'front' ? hi + 1 - low : k === 'back' ? lo - 1 - mine : k === 'up' ? 1 : -1; if (k === 'front' && low > hi || k === 'back' && mine < lo) return
  const slide = S.list.slides[S.cur]?.id; await safely({ front: 'Bring to front', back: 'Send to back', up: 'Bring forward', down: 'Send backward' }[k], (s) => { P.forEach((p) => s.setStyle(s.node(p.id), { 'z-index': String(p.z + mv), ...(p.at0 === 'static' ? { position: 'relative' } : {}) })); if (low + mv < 0 && slide) s.setStyle(s.node(slide), { isolation: 'isolate' }) }, { keep: ids })
}
export const canGroup = () => { const P = live(); return P.length > 1 && !(P[0].group && P.every((p) => p.group === P[0].group)) }, grouped = () => live().some((p) => p.group)
export async function group() { const P = live(); if (P.length < 2) return say('Pick two things or more. Hold Shift and click, or draw a box around them.'); await safely('Group', (s) => { const g = newGroup(s); P.forEach((p) => s.setAttr(s.node(p.id), 'data-group', g)) }, { keep: P.map((p) => p.id) }); say('They now move together. Click one again to pick it alone.', null, 5000) }
/* what was taken apart last can be put together again */
let apart = null
export const canRegroup = () => (apart || []).filter((id) => src().node(id)).length > 1
export async function regroup() { const L = (apart || []).filter((id) => src().node(id)); if (L.length < 2) return say('Nothing was ungrouped yet in this deck.'); await safely('Group', (s) => { const g = newGroup(s); L.forEach((id) => s.setAttr(s.node(id), 'data-group', g)) }, { keep: L }) }
export async function ungroup() { const P = live(), G = new Set(P.map((p) => p.group).filter(Boolean)); if (!G.size) return; const slide = S.list.slides[S.cur]?.id; await safely('Ungroup', (s) => { const L = [...walk(s.node(slide))].filter((n) => G.has(attr(n, 'data-group'))).map((n) => s.id(n)); apart = L; L.forEach((id) => s.setAttr(s.node(id), 'data-group', null)) }, { keep: P.map((p) => p.id) }) }
const own = (id, name) => new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([^;]+)`).exec(attr(src().node(id), 'style') || '')?.[1].trim() || ''
export async function turn(by) { await stopTyping(); const P = live().filter((p) => !p.svg || p.tag === 'svg'); if (!P.length) return; const props = P.map((p) => { let a = ((((parseFloat(own(p.id, 'rotate')) || 0) + by) % 360) + 360) % 360; if (a > 180) a -= 360; return [p.id, { rotate: a ? a + 'deg' : null }] }); await apply('Turn', props) }
export async function turnTo(a) { await stopTyping(); const p = live()[0]; if (p && Number.isFinite(a)) await apply('Turn', [[p.id, { rotate: a % 360 ? (a % 360) + 'deg' : null }]]) }
export async function flip(way) { await stopTyping(); await apply('Flip', live().filter((p) => !p.svg || p.tag === 'svg').map((p) => { const v = own(p.id, 'scale').split(/\s+/).map(Number), x = v[0] || 1, y = v[1] ?? x, n = way === 'h' ? [-x, y || 1] : [x, -(y || 1)]; return [p.id, { scale: n[0] === 1 && n[1] === 1 ? null : n.join(' ') }] })) }
async function apply(label, list) { if (!list.length) return; for (const [id, props] of list) S.stage.tell('style', { ids: [id], props }); edit(label, (s) => list.forEach(([id, p]) => s.setStyle(s.node(id), p))); await S.stage.ask('select', { ids: S.picked.map((p) => p.id) }) }
export async function lock(id, on = true) { const ids = id ? [id] : live().map((p) => p.id); if (!ids.length) return; await safely(on ? 'Lock' : 'Unlock', (s) => ids.forEach((i) => s.setAttr(s.node(i), 'data-lock', on ? '' : null)), { keep: on ? [] : ids }); if (on) say('Locked. It cannot be picked or moved. Right-click it to unlock.', ['Unlock', () => ids.forEach((i) => lock(i, false))], 6000) }
export async function veil(id, off) { await safely(off ? 'Hide' : 'Show', (s) => s.setStyle(s.node(id), { visibility: off ? 'hidden' : null })) }
void thumbs
