// Several shapes made into one: together, only where they meet, one cut out of the other. The shapes are painted large and their common edge is read off again, so it works with any outline.
import { S, say, src, edit } from './app.js'
import { attr, walk, kids, isEl, classes } from './source.mjs'
import { safely } from './panel.js'
import { menu } from './sorter.js'
import { kindOf } from './forms.js'
import { SHAPES } from './lines.mjs'
import { tend } from './forms.mjs'

const r3 = (v) => Math.round(v * 1000) / 1000
/* the edges of what is painted, each a ring of points. A: how full every dot is, from 0 to 255 */
export function rings(A, W, H) {
  const next = new Int32Array(2 * W * H).fill(-1), at = (x, y) => A[y * W + x], full = (v) => v > 127.5
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const c = [full(at(x, y)), full(at(x + 1, y)), full(at(x + 1, y + 1)), full(at(x, y + 1))]; if (c[0] === c[1] && c[1] === c[2] && c[2] === c[3]) continue
    const E = [2 * (y * W + x), 2 * (y * W + x + 1) + 1, 2 * ((y + 1) * W + x), 2 * (y * W + x) + 1]; for (let i = 0; i < 4; i++) if (c[i] && !c[(i + 1) % 4]) { let j = (i + 1) % 4; while (c[j] === c[(j + 1) % 4]) j = (j + 1) % 4; next[E[i]] = E[j] } }
  const point = (e) => { const k = e >> 1, x = k % W, y = (k - x) / W, a = at(x, y), b = e & 1 ? at(x, y + 1) : at(x + 1, y), t = (a - 127.5) / (a - b); return e & 1 ? [x, y + t] : [x + t, y] }, out = []
  for (let e = 0; e < next.length; e++) { if (next[e] < 0) continue; const L = []; let i = e; while (next[i] >= 0) { L.push(point(i)); const n = next[i]; next[i] = -1; i = n } let area = 0; L.forEach((p, k) => { const q = L[(k + 1) % L.length]; area += p[0] * q[1] - q[0] * p[1] }); if (Math.abs(area) > 24 && L.length > 5) out.push(thin(L)) } return out
}
/* leaves out points that lie on the way anyway */
function thin(L, tol = 0.35) {
  let far = 0, best = 0; L.forEach((p, i) => { const d = Math.hypot(p[0] - L[0][0], p[1] - L[0][1]); if (d > best) { best = d; far = i } }); const run = (a, b) => { const P = [...L, L[0]], out = [], stack = [[a, b]]; const keep = new Set([a, b]); while (stack.length) { const [i, j] = stack.pop(), p = P[i], q = P[j], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let m = 0, at = -1; for (let k = i + 1; k < j; k++) { const d = Math.abs((q[0] - p[0]) * (p[1] - P[k][1]) - (p[0] - P[k][0]) * (q[1] - p[1])) / l; if (d > m) { m = d; at = k } } if (m > tol) { keep.add(at); stack.push([i, at], [at, j]) } } for (const k of [...keep].sort((x, y) => x - y)) out.push(P[k]); return out }
  return [...run(0, far).slice(0, -1), ...run(far, L.length).slice(0, -1)]
}
const HOW = { unite: 'source-over', meet: 'source-in', cut: 'destination-out', apart: 'xor' }
export const WAYS = [['unite', 'Unite', 'One shape from all of them'], ['cut', 'Cut out', 'The later ones are cut out of the first'], ['meet', 'Only where they meet', 'What all of them share stays'], ['apart', 'Leave out where they meet', 'What they share becomes a hole'], ['pieces', 'Break into pieces', 'Every part becomes a shape of its own']]
export const canMerge = (P = S.picked) => P.length > 1 && P.every((p) => p.id && kindOf(p) === 'shape' && !SHAPES[attr(src().node(p.id), 'data-shape')]?.open)
const own = (n, k) => new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([^;]+)`).exec(attr(n, 'style') || '')?.[1].trim() || ''
/* a way somebody picked the shapes: the first one gives the colour and keeps its words */
export async function merge(how) {
  if (!canMerge()) return say('Pick two shapes or more. Hold Shift and click, or draw a box around them.'); const P = [...S.picked], s0 = src(), z = P[0].zoom || 1
  const L = P.map((p) => { const n = s0.node(p.id), f = [...walk(n)].find((e) => e.tagName === 'path'), v = kids(n).find((e) => isEl(e) && classes(e).includes('fm-face')), [, , w, h] = (attr(v, 'viewbox') || attr(v, 'viewBox')).split(/[\s,]+/).map(Number), k = p.zoom || 1, [sx, sy] = (own(n, 'scale') || '1').split(/\s+/).map(Number), [x, y, bw, bh] = p.box; return { d: attr(f, 'd'), w, h, k, cx: x + bw / 2, cy: y + bh / 2, turn: ((parseFloat(own(n, 'rotate')) || 0) * Math.PI) / 180, sx: sx || 1, sy: sy ?? sx ?? 1 } })
  const reach = (q) => { const a = (q.w * q.k) / 2, b = (q.h * q.k) / 2, c = Math.abs(Math.cos(q.turn)), t = Math.abs(Math.sin(q.turn)); return [q.cx - a * c - b * t, q.cy - a * t - b * c, q.cx + a * c + b * t, q.cy + a * t + b * c] }, B = L.map(reach), x0 = Math.min(...B.map((b) => b[0])), y0 = Math.min(...B.map((b) => b[1])), x1 = Math.max(...B.map((b) => b[2])), y1 = Math.max(...B.map((b) => b[3])), K = Math.min(6, 1600 / Math.max(x1 - x0, y1 - y0)), W = Math.ceil((x1 - x0) * K) + 6, H = Math.ceil((y1 - y0) * K) + 6
  const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c.getContext('2d', { willReadFrequently: true }) }, paint = (g, q) => { g.setTransform(K, 0, 0, K, 3 - x0 * K, 3 - y0 * K); g.translate(q.cx, q.cy); g.rotate(q.turn); g.scale(q.sx * q.k, q.sy * q.k); g.translate(-q.w / 2, -q.h / 2); g.fill(new Path2D(q.d), 'evenodd'); g.setTransform(1, 0, 0, 1, 0, 0); return g }
  const with_ = (a, b, op) => { const g = sheet(); g.drawImage(a.canvas, 0, 0); g.globalCompositeOperation = op; g.drawImage(b.canvas, 0, 0); return g }, C = L.map((q) => paint(sheet(), q)), edges = (g) => { const d = g.getImageData(0, 0, W, H).data, A = new Uint8Array(W * H); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3]; return rings(A, W, H) }
  let made; if (how === 'pieces') { let R = []; for (const c of C) { let rest = c; const now = []; for (const p of R) { now.push(with_(p, c, 'source-in'), with_(p, c, 'destination-out')); rest = with_(rest, p, 'destination-out') } R = [...now, rest] } made = R.map(edges).filter((r) => r.length) } else { let g = C[0]; for (const c of C.slice(1)) g = with_(g, c, HOW[how]); made = [edges(g)].filter((r) => r.length) }
  if (!made.length) return say(how === 'meet' ? 'These shapes do not meet, so nothing would be left.' : 'Nothing would be left of them.'); if (how === 'pieces' && made.length < 2) return say('These shapes lie apart or cover each other fully, so there is nothing to break.')
  const forms = made.map((R) => { const all = R.flat(), X = all.map((p) => p[0]), Y = all.map((p) => p[1]), l = Math.min(...X), t = Math.min(...Y), w = Math.max(...X) - l, h = Math.max(...Y) - t; return { box: [(l - 3) / K + x0, (t - 3) / K + y0, w / K, h / K], path: R.map((r) => 'M' + r.map((p) => `${r3(((p[0] - l) / w) * 100)} ${r3(((p[1] - t) / h) * 100)}`).join('L') + 'Z').join('') } })
  const first = P[0].id, gone = P.slice(1).map((p) => p.id), ids = [first], label = WAYS.find(([k]) => k === how)[1]
  const dress = (s, id, f) => { s.setAttr(s.node(id), 'data-shape', 'free'); s.setAttr(s.node(id), 'data-path', f.path); for (const a of ['adj', 'points']) s.setAttr(s.node(id), 'data-' + a, null); s.setStyle(s.node(id), { width: r3(f.box[2] / z) + 'px', height: r3(f.box[3] / z) + 'px', 'min-height': null, rotate: null, scale: null }); tend(s, s.node(id)) }
  const done = await safely(label, (s) => { for (const id of gone) { const [a, b] = s.range(s.node(id)); s.edit([{ start: a, end: b, text: '' }]) } for (const f of forms.slice(1)) { const [a, b] = s.range(s.node(first)), t = s.text.slice(a, b).replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/g, ''); s.edit([{ start: b, end: b, text: '\n' + t }]); const e = [...walk(s.tree)].find((x) => x.sourceCodeLocation?.startTag?.startOffset === b + 1); ids.push(s.id(e)) } forms.forEach((f, i) => dress(s, ids[i], f)) }, { keep: () => ids }); if (!done) return
  /* they go where the edge was read off */
  const now = await S.stage.ask('rects', { ids }), r = await S.stage.ask('each', { list: forms.map((f, i) => ({ id: ids[i], dx: f.box[0] - now[i][0], dy: f.box[1] - now[i][1] })) }), l = S.deck.past.at(-1); if (r.length) edit(label, (s) => r.forEach((x) => s.setStyle(s.node(x.id), x.props)), { key: (l.key ||= 'merge' + first), join: true }); await S.stage.ask('select', { ids })
}
export const mergeMenu = (at) => menu(at, WAYS.map(([k, n, more]) => ({ name: n, say: more, go: () => merge(k) })))
window.Forma.merge = merge
