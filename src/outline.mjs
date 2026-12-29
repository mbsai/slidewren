// The outline of a shape as points that can be pulled: read from its path, changed, written again. Works on numbers only.
const r3 = (v) => Math.round(v * 1000) / 1000, add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
/* a piece of an ellipse as curves */
function arc([x1, y1], rx, ry, turn, large, sweep, [x2, y2]) {
  rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || far([x1, y1], [x2, y2]) < 1e-9) return [[null, null, [x2, y2]]]
  const a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, px = c * dx + s * dy, py = -s * dx + c * dy, big = (px / rx) ** 2 + (py / ry) ** 2; if (big > 1) { rx *= Math.sqrt(big); ry *= Math.sqrt(big) }
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * py * py - ry * ry * px * px) / (rx * rx * py * py + ry * ry * px * px))), qx = (k * rx * py) / ry, qy = (-k * ry * px) / rx, cx = c * qx - s * qy + (x1 + x2) / 2, cy = s * qx + c * qy + (y1 + y2) / 2
  const from = Math.atan2((py - qy) / ry, (px - qx) / rx); let by = Math.atan2((-py - qy) / ry, (-px - qx) / rx) - from; if (sweep && by < 0) by += 2 * Math.PI; if (!sweep && by > 0) by -= 2 * Math.PI
  const n = Math.max(1, Math.ceil(Math.abs(by) / (Math.PI / 2) - 1e-6)), step = by / n, h = (4 / 3) * Math.tan(step / 4), at = (t) => [cx + rx * Math.cos(t) * c - ry * Math.sin(t) * s, cy + rx * Math.cos(t) * s + ry * Math.sin(t) * c], way = (t) => [-rx * Math.sin(t) * c - ry * Math.cos(t) * s, -rx * Math.sin(t) * s + ry * Math.cos(t) * c]
  return Array.from({ length: n }, (_, i) => { const t = from + i * step, u = t + step; return [add(at(t), way(t), h), add(at(u), way(u), -h), i === n - 1 ? [x2, y2] : at(u)] })
}
/* d → [{ shut, P: [{ p, i, o }] }]. i and o: where the curve before and after a point is drawn to, or null for a straight line */
export function points(d) {
  const T = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g) || [], out = []; let k = 0, cmd = '', S = null, at = [0, 0]; const num = () => +T[k++], pt = () => [num(), num()]
  const line = (p) => { if (far(p, at) > 1e-6) S.P.push({ p, i: null, o: null }); at = p }, bend = (a, b, p) => { S.P.at(-1).o = a; S.P.push({ p, i: b, o: null }); at = p }
  while (k < T.length) {
    if (/[a-zA-Z]/.test(T[k])) { cmd = T[k++]; if (/z/i.test(cmd)) { if (S) { S.shut = true; at = S.P[0].p } continue } }
    if (cmd === 'M') { at = pt(); S = { shut: false, P: [{ p: at, i: null, o: null }] }; out.push(S); cmd = 'L' } else if (!S) return []
    else if (cmd === 'L') line(pt()); else if (cmd === 'H') line([num(), at[1]]); else if (cmd === 'V') line([at[0], num()]); else if (cmd === 'C') bend(pt(), pt(), pt()); else if (cmd === 'Q') { const q = pt(), p = pt(); bend(mix(at, q, 2 / 3), mix(p, q, 2 / 3), p) }
    else if (cmd === 'A') { const [rx, ry, turn, large, sweep] = [num(), num(), num(), num(), num()], p = pt(); for (const [a, b, q] of arc(at, rx, ry, turn, large, sweep, p)) a ? bend(a, b, q) : line(q) } else return []
  }
  /* the last point is the first one again */
  for (const s of out) if (s.shut && s.P.length > 1 && far(s.P[0].p, s.P.at(-1).p) < 0.02) { const z = s.P.pop(); if (z.i) s.P[0].i = z.i }
  /* a handle that lies on its own point is none */
  for (const s of out) for (const q of s.P) for (const h of ['i', 'o']) if (q[h] && far(q[h], q.p) < 0.02) q[h] = null
  return out.filter((s) => s.P.length > 1)
}
export const legs = (s) => s.P.map((a, i) => [a, s.P[(i + 1) % s.P.length], i]).filter(([, , i]) => s.shut || i < s.P.length - 1)
const curve = (a, b) => [a.p, a.o || a.p, b.i || b.p, b.p], on = ([a, b, c, d], t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) }
const bent = (a, b) => !!(a.o || b.i)
/* as a path. put: where each point of it goes */
export const path = (L, put = (p) => p) => { const w = (p) => put(p).map(r3).join(' '); return L.map((s) => `M${w(s.P[0].p)}` + legs(s).map(([a, b, i]) => (bent(a, b) ? `C${w(a.o || a.p)} ${w(b.i || b.p)} ${w(b.p)}` : s.shut && i === s.P.length - 1 ? '' : `L${w(b.p)}`)).join('') + (s.shut ? 'Z' : '')).join('') }
/* left, top, right, bottom of what is drawn */
export function extent(L) { let b = [1e9, 1e9, -1e9, -1e9]; const see = ([x, y]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)] }; for (const s of L) for (const [a, c] of legs(s)) { see(a.p); see(c.p); if (bent(a, c)) { const q = curve(a, c); for (let i = 1; i < 48; i++) see(on(q, i / 48)) } } return b }
/* the place on the outline nearest to p: which part, after which point, how far along */
export function nearest(L, p) { let best = null; L.forEach((s, n) => legs(s).forEach(([a, b, i]) => { const q = curve(a, b), wind = bent(a, b); for (let j = 0; j <= 40; j++) { const t = j / 40, x = wind ? on(q, t) : mix(a.p, b.p, t), d = far(x, p); if (!best || d < best.d) best = { n, i, t, d, p: x } } })); return best }
/* a new point there. The outline keeps its form */
export function cutIn(L, { n, i, t }) { const s = L[n], a = s.P[i], b = s.P[(i + 1) % s.P.length]; let made; t = Math.max(0.03, Math.min(0.97, t)); if (!bent(a, b)) made = { p: mix(a.p, b.p, t), i: null, o: null }; else { const [p, q, r, z] = curve(a, b), pq = mix(p, q, t), qr = mix(q, r, t), rz = mix(r, z, t), l = mix(pq, qr, t), m = mix(qr, rz, t); a.o = pq; b.i = rz; made = { p: mix(l, m, t), i: l, o: m } } s.P.splice(i + 1, 0, made); return [n, i + 1] }
/* taken out. The last three of a closed outline, and the last two of a line, stay */
export const canDrop = (L, [n]) => L[n].P.length > (L[n].shut ? 3 : 2)
export function dropAt(L, [n, i]) { if (!canDrop(L, [n])) return false; L[n].P.splice(i, 1); if (!L[n].shut) { L[n].P[0].i = null; L[n].P.at(-1).o = null } return true }
export function move(L, [n, i], d) { const q = L[n].P[i]; q.p = add(q.p, d); if (q.i) q.i = add(q.i, d); if (q.o) q.o = add(q.o, d) }
/* a round point is drawn along the line between its neighbours */
export function round(L, [n, i]) { const s = L[n], q = s.P[i], N = s.P.length, a = s.shut || i > 0 ? s.P[(i - 1 + N) % N].p : null, b = s.shut || i < N - 1 ? s.P[(i + 1) % N].p : null, u = sub(b || q.p, a || q.p), l = Math.hypot(...u) || 1, w = [u[0] / l, u[1] / l]; q.i = a ? add(q.p, w, -far(a, q.p) / 3) : null; q.o = b ? add(q.p, w, far(b, q.p) / 3) : null }
export function sharpen(L, [n, i]) { const q = L[n].P[i]; q.i = q.o = null }
export const isRound = (L, [n, i]) => { const q = L[n]?.P[i]; return !!(q && (q.i || q.o)) }
/* one of the two handles of a round point. The other turns with it, unless it is pulled alone */
export function bendAt(L, [n, i], which, p, alone) { const q = L[n].P[i], o = which === 'o' ? 'i' : 'o'; q[which] = p; if (alone || !q[o]) return; const u = sub(q.p, p), l = Math.hypot(...u); if (l > 0.01) q[o] = add(q.p, u, far(q[o], q.p) / l) }
