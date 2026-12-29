// The outline of a shape in the hand: a yellow handle for its own setting, and "Edit points" for any form at all.
import { $, el } from './dom.js'
import { S, on, fire, src, say, stopTyping } from './app.js'
import { safely } from './panel.js'
import { attr } from './source.mjs'
import { SHAPES, GRIP, shaped } from './lines.mjs'
import { tend } from './forms.mjs'
import { kindOf, sizeOf, set } from './forms.js'
import { points, path, extent, nearest, cutIn, dropAt, canDrop, move, round, sharpen, isRound, bendAt } from './outline.mjs'
import { menu } from './sorter.js'

const NS = 'http://www.w3.org/2000/svg', sv = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) v !== null && e.setAttribute(k, v); e.append(...kids); return e }
let busy = false, W = null /* the outline being changed: { id, L, size, at } */
const only = () => { const p = S.picked.length === 1 && S.picked[0]; return p && !p.isSlide && S.mode !== 'use' && !S.typing && kindOf(p) === 'shape' ? p : null }
export const canReshape = () => { const p = only(); return !!p && attr(src().node(p.id), 'data-shape') !== undefined && !values(p).D.inner }
const values = (p) => { const n = src().node(p.id), g = (k) => attr(n, 'data-' + k), kind = g('shape') || 'box', D = SHAPES[kind] || SHAPES.box; return { kind, D, adj: +(g('adj') ?? D.adj ?? 0), n: +(g('points') || D.points) || undefined, path: g('path') || '' } }
/* a layer that lies on the shape as it stands, turned as it is turned. 1 in it is one dot of the slide */
const layer = (cls) => { const r = S.boxes?.picked[0], k = S.scale; return r && el('div.' + cls, { style: { left: r[0] * k + 'px', top: r[1] * k + 'px', width: r[2] * k + 'px', height: r[3] * k + 'px', ...(r[4] ? { transform: `rotate(${r[4]}deg)` } : {}) } }) }
/* what the mouse did, along the sides of the shape, in its own dots */
const inward = (dx, dy, p) => { const a = ((S.boxes?.picked[0]?.[4] || 0) * Math.PI) / 180, k = S.scale * (p.zoom || 1); return [(dx * Math.cos(a) + dy * Math.sin(a)) / k, (dy * Math.cos(a) - dx * Math.sin(a)) / k] }
/* the mouse is followed wherever it goes. moved(dx, dy, e) for every step, done(went, e) at the end */
function follow(e, moved, done) {
  const x = e.clientX, y = e.clientY; let went = false; busy = true; document.body.classList.add('ruling')
  const go = (v) => { if (!went && Math.hypot(v.clientX - x, v.clientY - y) < 3) return; went = true; moved(v.clientX - x, v.clientY - y, v) }, end = (v) => { removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); document.body.classList.remove('ruling'); busy = false; done(went && v.type !== 'pointercancel', v) }
  addEventListener('pointermove', go, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true)
}

/* ---------- the yellow handle ---------- */
function knob(p) {
  const v = values(p), G = GRIP[v.kind]; if (!G || v.D.adj === undefined) return null; const box = layer('knobs'); if (!box) return null
  const [w, h] = sizeOf(p), k = S.scale * (p.zoom || 1), W0 = w * k, H0 = h * k; if (W0 < 44 || H0 < 44) return null
  const at = (a) => G(w, h, a / 100, v.n), b = el('i.knob', { title: `${v.D.says}: pull` }), put = (a) => { const [x, y] = at(a); b.style.left = Math.max(15, Math.min(W0 - 15, x * k)) + 'px'; b.style.top = Math.max(15, Math.min(H0 - 15, y * k)) + 'px' }
  put(v.adj); b.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); e.stopPropagation(); const from = at(v.adj), key = 'adj' + Date.now(); let now = v.adj
    follow(e, (dx, dy) => { const [x, y] = inward(dx, dy, p), to = [from[0] + x, from[1] + y]; let best = [1e9, now]; for (let a = 0; a <= 100; a++) { const q = at(a), d = Math.hypot(q[0] - to[0], q[1] - to[1]) + Math.abs(a - now) * 1e-4; if (d < best[0]) best = [d, a] } if (best[1] !== now) { now = best[1]; put(now); set('Adjust the shape', { adj: String(now) }, { key }) } }, () => { draw(); fire('picked') })
  })
  box.append(b); return box
}

/* ---------- its points ---------- */
function begin(id) { const p = only(); if (!p || p.id !== id) return; const v = values(p), size = sizeOf(p); if (v.D.inner) return say('This shape is made of several parts, so its points cannot be pulled. The yellow handle changes it.')
  W = { id, L: points(shaped(v.kind, ...size, { adj: v.adj, n: v.n, path: v.path }).d), size, at: null, open: !!v.D.open }; if (!W.L.length) { W = null; return } S.reshaping = id }
function stop() { if (!W && !S.reshaping) return; W = null; S.reshaping = 0; draw(); fire('picked') }
/* the new outline is written into the deck. Its box follows it */
async function keep(label) {
  const p = only(); if (!p || !W) return; const { L, id, size: [w, h] } = W, [l, t, r, b] = extent(L), nw = Math.max(2, r - l), nh = Math.max(2, b - t), z = p.zoom || 1, a = ((S.boxes?.picked[0]?.[4] || 0) * Math.PI) / 180
  const cx = (l + r) / 2 - w / 2, cy = (t + b) / 2 - h / 2, x = cx * Math.cos(a) - cy * Math.sin(a) + w / 2 - nw / 2, y = cx * Math.sin(a) + cy * Math.cos(a) + h / 2 - nh / 2, d = path(L, ([u, v]) => [((u - l) / nw) * 100, ((v - t) / nh) * 100]), again = W.at
  busy = true; const R = await S.stage.ask('each', { list: [{ id, dx: x * z, dy: y * z, w: nw * z, h: nh * z }] }).catch(() => []); busy = false
  const ok = await safely(label, (s) => { for (const q of R) s.setStyle(s.node(q.id), q.props); const n = s.node(id); s.setAttr(n, 'data-shape', W.open ? 'stroke' : 'free'); s.setAttr(s.node(id), 'data-path', d); s.setAttr(s.node(id), 'data-adj', null); s.setAttr(s.node(id), 'data-points', null); if (W.open && !+attr(s.node(id), 'data-weight')) s.setAttr(s.node(id), 'data-weight', '4'); tend(s, s.node(id)) }, { keep: [id] })
  if (!ok) return stop(); if (S.reshaping === id) { begin(id); if (W) W.at = again && W.L[again[0]]?.P[again[1]] ? again : null; draw() }
}
const change = (label, fn) => { if (fn() === false) return; keep(label) }
function remove() { if (!W?.at) return; if (!canDrop(W.L, W.at)) return say(W.L[W.at[0]].shut ? 'An outline needs three points.' : 'A line needs two points.'); const at = W.at; W.at = null; change('Remove point', () => dropAt(W.L, at)) }
const smooth = () => W?.at && change('Round point', () => round(W.L, W.at)), sharp = () => W?.at && change('Sharp point', () => sharpen(W.L, W.at))
function sheet(p) {
  const box = layer('reshape'); if (!box) return null; const [w, h] = W.size, k = S.scale * (p.zoom || 1), px = ([x, y]) => [x * k, y * k], D = () => path(W.L, px), v = sv('svg', { width: w * k, height: h * k }), line = sv('path', { class: 'line', d: D() }), hit = sv('path', { class: 'hit', d: D() }), dots = sv('g')
  const place = () => { line.setAttribute('d', D()); hit.setAttribute('d', D()); marks() }
  const local = (e) => { const r = S.boxes.picked[0], q = $('#marks').getBoundingClientRect(), a = ((r[4] || 0) * Math.PI) / 180, x = e.clientX - q.left - (r[0] + r[2] / 2) * S.scale, y = e.clientY - q.top - (r[1] + r[3] / 2) * S.scale; return [(x * Math.cos(a) + y * Math.sin(a)) / k + w / 2, (y * Math.cos(a) - x * Math.sin(a)) / k + h / 2] }
  const pull = (e, at, label, fresh) => { const was = JSON.stringify(W.L); W.at = at; place(); const from = [...W.L[at[0]].P[at[1]].p]; follow(e, (dx, dy, v2) => { let [x, y] = inward(dx, dy, p); if (v2.shiftKey) Math.abs(x) > Math.abs(y) ? (y = 0) : (x = 0); const q = W.L[at[0]].P[at[1]].p; move(W.L, at, [from[0] + x - q[0], from[1] + y - q[1]]); place() }, (went, v2) => { if (v2.type === 'pointercancel') { W.L = JSON.parse(was); return place() } if (went || fresh) keep(label); else { fire('reshaped'); place() } }) }
  function marks() {
    dots.replaceChildren(); const put = (cls, q, title, extra = {}) => { const [x, y] = px(q), c = sv('circle', { class: cls, cx: x, cy: y, r: cls === 'dot' || cls === 'dot on' ? 5.5 : 4.5, ...extra }, Object.assign(sv('title'), { textContent: title })); dots.append(c); return c }
    const [an, ai] = W.at || [], sel = W.at && W.L[an]?.P[ai]; if (sel) for (const o of ['i', 'o']) if (sel[o]) { const [x1, y1] = px(sel.p), [x2, y2] = px(sel[o]); dots.append(sv('line', { class: 'arm', x1, y1, x2, y2 })) }
    W.L.forEach((s, n) => s.P.forEach((q, i) => { const c = put(n === an && i === ai ? 'dot on' : 'dot', q.p, 'Pull it. Delete removes it, a double click makes it round or sharp'); c.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); const twice = tap.n === n + '.' + i && performance.now() - tap.t < 400; tap = twice ? {} : { n: n + '.' + i, t: performance.now() }; if (twice) { W.at = [n, i]; return isRound(W.L, W.at) ? sharp() : smooth() } pull(e, [n, i], 'Move point') }); c.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); W.at = [n, i]; marks(); menu({ getBoundingClientRect: () => ({ left: e.clientX, top: e.clientY, bottom: e.clientY }), focus() {} }, choices()) }) }))
    if (sel) for (const o of ['i', 'o']) if (sel[o]) put('arm-end', sel[o], 'How the curve runs. With Alt this side alone').addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); const from = [...sel[o]]; follow(e, (dx, dy, v2) => { const [x, y] = inward(dx, dy, p); bendAt(W.L, W.at, o, [from[0] + x, from[1] + y], v2.altKey); place() }, (went) => went && keep('Bend the outline')) })
  }
  hit.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); pull(e, cutIn(W.L, nearest(W.L, local(e))), 'Add point', true) }); hit.append(Object.assign(sv('title'), { textContent: 'Click for a new point, or pull it at once' }))
  box.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); if (W.at) { W.at = null; marks(); fire('reshaped') } })
  v.append(line, hit, dots); marks(); box.append(v); return box
}
let tap = {}
const choices = () => { const r = isRound(W.L, W.at); return [r ? { name: 'Make it sharp', go: sharp } : { name: 'Make it round', go: smooth }, { name: 'Remove point', key: 'Delete', off: !canDrop(W.L, W.at), go: remove }, '-', { name: 'Done', key: 'Escape', go: stop }] }

/* ---------- on the slide ---------- */
function draw() {
  const m = $('#marks'); m.querySelectorAll('.knobs, .reshape').forEach((x) => x.remove()); on_ = null; const p = only(); /* one step back lets go for a moment, then picks it again */ if (stepping && S.reshaping && !S.picked.length) return; if (S.reshaping && (!p || p.id !== S.reshaping)) { W = null; S.reshaping = 0; fire('picked') } document.body.classList.toggle('reshaping', !!W); if (!p) return
  if (W) { const [w, h] = sizeOf(p); if (Math.abs(w - W.size[0]) > 1 || Math.abs(h - W.size[1]) > 1) { const at = W.at; begin(p.id); if (W && at && W.L[at[0]]?.P[at[1]]) W.at = at } } const x = W ? sheet(p) : S.drag ? null : knob(p); if (x) m.append((on_ = x))
}
let stepping = false, on_ = null
/* the outlines are drawn anew while something is in the hand: it stays there */
on('marks', () => { if (!busy) return draw(); if (on_ && !on_.isConnected) $('#marks').append(on_) })
on('reshape', async (id) => { if (!id) return stop(); await stopTyping(); begin(id); if (!W) return; draw(); fire('picked'); say('Pull the points. Click on the outline for a new one. A double click makes a point round or sharp, Delete removes it.', ['Done', stop], 9000) })
/* one step back or forward shows what the outline is then */
for (const k of ['undone', 'redone']) on(k, () => { stepping = !!W })
on('changed', async () => {
  if (!stepping) return; const id = S.reshaping, at = W?.at; if (id && src()?.node(id)) await S.stage.ask('select', { ids: [id] }).catch(() => {}); stepping = false; const p = only(); if (!p || p.id !== id) return stop()
  begin(id); if (W && at && W.L[at[0]]?.P[at[1]]) W.at = at; draw()
})
addEventListener('keydown', (e) => {
  if (!W || e.metaKey || e.ctrlKey || e.target.closest?.('input, select, textarea, dialog, .menu')) return; const step = e.shiftKey ? 10 : 1, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key], stopIt = () => { e.preventDefault(); e.stopImmediatePropagation() }
  if (e.key === 'Escape' || (e.key === 'Enter' && !e.target.closest?.('button'))) { stopIt(); return stop() } if ((e.key === 'Delete' || e.key === 'Backspace') && !e.target.closest?.('button')) { stopIt(); return W.at ? remove() : say('Click a point first. Escape leaves the outline, then Delete removes the whole shape.') }
  if (d) { stopIt(); if (W.at) change('Move point', () => move(W.L, W.at, d)) } else if (e.key === 'Tab') { stopIt(); const all = W.L.flatMap((s, n) => s.P.map((_, i) => [n, i])), i = W.at ? all.findIndex(([n, j]) => n === W.at[0] && j === W.at[1]) : -1; W.at = all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length]; draw() }
}, true)
Object.assign(window.Forma, { outline: () => W })
