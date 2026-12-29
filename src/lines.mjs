// Lines, arrows and shapes as outlines, worked out at their real size. Nothing here touches a page: the editor, the slide and a finished deck all draw with it, so an arrow looks the same everywhere.
const f = (v) => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? 0 : r }, hyp = Math.hypot
export const ROUTES = [['straight', 'Straight'], ['bent', 'With corners'], ['curve', 'Curved'], ['wave', 'S-shaped']]
export const DASHES = [['', 'Solid'], ['dash', 'Dashed'], ['long', 'Long dashes'], ['dot', 'Dotted'], ['dashdot', 'Dash and dot']]
export const HEADS = [['none', 'No end'], ['arrow', 'Arrow'], ['open', 'Open arrow'], ['sharp', 'Sharp arrow'], ['dot', 'Dot'], ['ring', 'Ring'], ['diamond', 'Diamond'], ['square', 'Square'], ['bar', 'Bar, for what is held back']]
export const SIZES = [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]
/* dashes grow with the weight of the line */
export const dashes = (kind, w) => { const n = Math.max(0.5, w); return { dash: `${f(n * 2.6 + 4)} ${f(n * 2.4 + 4)}`, long: `${f(n * 6 + 8)} ${f(n * 2.6 + 5)}`, dot: `0.1 ${f(n * 2 + 2)}`, dashdot: `${f(n * 2.6 + 5)} ${f(n * 2 + 3)} 0.1 ${f(n * 2 + 3)}` }[kind] || '' }
/* one end of a line. p: its tip. u: the way it points. in: how far the line stops before it */
export function head(type, [x, y], [a, b], w, size = 'm') {
  const L = (6 + w * 2.4) * ({ s: 0.7, m: 1, l: 1.5 }[size] || 1), h = L * 0.6, P = (t, s = 0) => `${f(x - a * t - b * s)} ${f(y - b * t + a * s)}`, round = (c, r) => `M${P(c - r)}A${f(r)} ${f(r)} 0 1 0 ${P(c + r)}A${f(r)} ${f(r)} 0 1 0 ${P(c - r)}Z`, r = L * 0.42
  return { arrow: { tip: `M${P(0)}L${P(L, h)}L${P(L, -h)}Z`, in: L * 0.95 }, sharp: { tip: `M${P(0)}L${P(L * 1.2, h)}L${P(L * 0.82)}L${P(L * 1.2, -h)}Z`, in: L * 0.8 }, open: { mark: `M${P(L, h)}L${P(w * 0.5)}L${P(L, -h)}`, in: w * 0.6 }, dot: { tip: round(r, r), in: r }, ring: { mark: round(r + w / 2, r), in: 2 * r + w * 0.5 }, diamond: { tip: `M${P(0)}L${P(h, h)}L${P(2 * h)}L${P(h, -h)}Z`, in: h }, square: { tip: `M${P(0, r)}L${P(2 * r, r)}L${P(2 * r, -r)}L${P(0, -r)}Z`, in: r }, bar: { mark: `M${P(w / 2, h)}L${P(w / 2, -h)}`, in: w / 2 } }[type] || { in: 0 }
}
const unit = (p, q) => { const d = hyp(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d] }, back = (p, u, d) => [p[0] - u[0] * d, p[1] - u[1] * d]
/* a way with corners, each a little rounded */
const corners = (L, r0 = 10) => { let s = `M${f(L[0][0])} ${f(L[0][1])}`; for (let i = 1; i < L.length - 1; i++) { const [a, b, c] = [L[i - 1], L[i], L[i + 1]], g = hyp(b[0] - a[0], b[1] - a[1]), k = hyp(c[0] - b[0], c[1] - b[1]), r = Math.min(r0, g / 2, k / 2), u = unit(b, a), v = unit(b, c); s += `L${f(b[0] + u[0] * r)} ${f(b[1] + u[1] * r)}Q${f(b[0])} ${f(b[1])} ${f(b[0] + v[0] * r)} ${f(b[1] + v[1] * r)}` } return s + `L${f(L.at(-1)[0])} ${f(L.at(-1)[1])}` }
/* what a line consists of, from the points it goes through. A curve comes as { curve: [p, c1, c2, q] } */
export function drawn(way, { weight: w = 3, dash = '', start = 'none', end = 'none', size = 'm', gap = 0 } = {}) {
  const C = way.curve, L = C ? [C[0], C[3]] : way.map((p) => [...p]), n = L.length, far = (p, q, r) => (hyp(p[0] - q[0], p[1] - q[1]) > 0.5 ? q : r), u0 = unit(C ? far(C[0], C[1], C[3]) : L[1], C ? C[0] : L[0]), u1 = unit(C ? far(C[3], C[2], C[0]) : L[n - 2], C ? C[3] : L[n - 1]), room = C ? hyp(C[3][0] - C[0][0], C[3][1] - C[0][1]) : 0
  if (gap) { if (start !== 'none') L[0] = back(L[0], u0, gap); if (end !== 'none') L[n - 1] = back(L[n - 1], u1, gap) }
  const A = head(start, L[0], u0, w, size), B = head(end, L[n - 1], u1, w, size), len = (i, j) => hyp(L[i][0] - L[j][0], L[i][1] - L[j][1]), a0 = Math.min(A.in, C ? room * 0.4 : len(0, 1) * (n > 2 ? 0.95 : 0.48)), b0 = Math.min(B.in, C ? room * 0.4 : len(n - 1, n - 2) * (n > 2 ? 0.95 : 0.48)), p = back(L[0], u0, a0), q = back(L[n - 1], u1, b0)
  const d = C ? `M${f(p[0])} ${f(p[1])}C${[back(C[1], u0, a0 / 2), back(C[2], u1, b0 / 2), q].map((v) => v.map(f).join(' ')).join(' ')}` : corners([p, ...L.slice(1, -1), q])
  return { d, tip: (A.tip || '') + (B.tip || ''), mark: (A.mark || '') + (B.mark || ''), dash: dashes(dash, w), w }
}
/* how somebody wants a line, as it stands on its element: data-weight, data-dash, data-start, data-end, data-size, data-route, data-bend, data-tone, data-from, data-into */
export const WISH = ['route', 'weight', 'dash', 'start', 'end', 'size', 'bend', 'tone', 'from', 'into']
export const wishOf = (get, base = {}) => { const o = { ...base }; for (const k of WISH) { const v = get('data-' + k); if (v !== undefined && v !== null) o[k] = k === 'weight' || k === 'bend' ? +v || 0 : v } if (!(o.weight > 0)) o.weight = 3; return o }
/* the four strokes of a line. The last one is not seen: it makes a thin line easy to catch */
export const strokes = (D, more = '', tone = 'currentColor') => `<path${more} fill="none" stroke="${tone}" stroke-width="${f(D.w)}" stroke-linecap="${D.tip || D.mark ? (D.dash.startsWith('0.1') || / 0\.1 /.test(D.dash) ? 'round' : 'butt') : 'round'}" stroke-linejoin="round"${D.dash ? ` stroke-dasharray="${D.dash}"` : ''} d="${D.d}"/><path fill="${tone}" d="${D.tip}"/><path fill="none" stroke="${tone}" stroke-width="${f(D.w)}" stroke-linecap="round" stroke-linejoin="round" d="${D.mark}"/><path fill="none" stroke="transparent" stroke-width="${Math.max(20, f(D.w + 14))}" pointer-events="stroke" d="${D.d}"/>`

/* the way of a line that hangs on nothing, from p to q. bend: -100 to 100 */
export function plainWay(p, q, route, bend = 40) {
  const dx = q[0] - p[0], dy = q[1] - p[1], k = bend / 100
  if (route === 'bent') { if (Math.abs(dx) < 1 || Math.abs(dy) < 1) return [p, q]; if (Math.abs(dx) >= Math.abs(dy) * 0.6) { const x = p[0] + dx * (0.5 + (bend - 40) / 200); return [p, [x, p[1]], [x, q[1]], q] } const y = p[1] + dy * (0.5 + (bend - 40) / 200); return [p, [p[0], y], [q[0], y], q] }
  if (route === 'curve') { const n = [dy * k, -dx * k]; return { curve: [p, [p[0] + dx * 0.25 + n[0], p[1] + dy * 0.25 + n[1]], [p[0] + dx * 0.75 + n[0], p[1] + dy * 0.75 + n[1]], q] } }
  if (route === 'wave') { const m = 0.3 + Math.abs(k) / 2; return { curve: Math.abs(dx) >= Math.abs(dy) * 0.6 ? [p, [p[0] + dx * m, p[1]], [q[0] - dx * m, q[1]], q] : [p, [p[0], p[1] + dy * m], [q[0], q[1] - dy * m], q] } }
  return [p, q]
}

/* ---------- from one box to another ---------- */
/* sides: 0 below, 1 right, 2 above, 3 left */
export const SIDES = ['bottom', 'right', 'top', 'left']
const STEP = [[0, 1], [1, 0], [0, -1], [-1, 0]], M = 15, ports = ([l, t, r, b]) => [[(l + r) / 2, b], [r, (t + b) / 2], [(l + r) / 2, t], [l, (t + b) / 2]]
/* the shortest way with few corners round all boxes O, from A to B. out: the side it would rather leave from. fix: the sides somebody chose, or nothing */
export function way(O, A, B, out, drawn = [], a = 1, b = 2, fix = []) {
  const free = (x0, y0, x1, y1, not) => { const l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), u = Math.max(y0, y1); return !O.some((q) => q !== not && r > q[0] - 5 && l < q[2] + 5 && u > q[1] - 5 && t < q[3] + 5) }, PA = ports(A), PB = ports(B), into = fix[1] ?? (out + 2) % 4; out = fix[0] ?? out
  /* straight on, if they stand opposite each other */
  for (const s of fix[0] !== undefined ? [out] : [out, (out + 1) % 4, (out + 3) % 4]) { if (fix[1] !== undefined && fix[1] !== (s + 2) % 4) continue; const [dx, dy] = STEP[s], p = PA[s], q = PB[(s + 2) % 4], gap = dx ? (q[0] - p[0]) * dx : (q[1] - p[1]) * dy, off = dx ? Math.abs(q[1] - p[1]) : Math.abs(q[0] - p[0]), lap = dx ? Math.min(A[3], B[3]) - Math.max(A[1], B[1]) : Math.min(A[2], B[2]) - Math.max(A[0], B[0]); if (gap < 5 || lap < 24 || (s !== out && (gap > 140 || off > 14))) continue
    const [lo, hi, z] = dx ? [Math.max(A[1], B[1]), Math.min(A[3], B[3]), 1] : [Math.max(A[0], B[0]), Math.min(A[2], B[2]), 0], mid = Math.max(lo + 12, Math.min(hi - 12, B[z + 2] - B[z] < A[z + 2] - A[z] ? q[z] : p[z])), L = dx ? [[p[0], mid], [q[0], mid]] : [[mid, p[1]], [mid, q[1]]]; if (!O.some((r) => r !== A && r !== B && Math.max(L[0][0], L[1][0]) > r[0] - 5 && Math.min(L[0][0], L[1][0]) < r[2] + 5 && Math.max(L[0][1], L[1][1]) > r[1] - 5 && Math.min(L[0][1], L[1][1]) < r[3] + 5)) return L }
  const X = new Set(), Y = new Set(), r1 = (v) => Math.round(v * 2) / 2; for (const r of O) { X.add(r1(r[0] - M)); X.add(r1(r[2] + M)); Y.add(r1(r[1] - M)); Y.add(r1(r[3] + M)) } X.add(r1(A[2] < B[0] ? (A[2] + B[0]) / 2 : (B[2] + A[0]) / 2)); Y.add(r1(A[3] < B[1] ? (A[3] + B[1]) / 2 : (B[3] + A[1]) / 2))
  const stub = (P, s) => [r1(P[s][0] + STEP[s][0] * M), r1(P[s][1] + STEP[s][1] * M)]; for (const P of [PA, PB]) for (let s = 0; s < 4; s++) { const [x, y] = stub(P, s); X.add(x); Y.add(y) }
  const xs = [...X].sort((p, q) => p - q), ys = [...Y].sort((p, q) => p - q), nx = xs.length, at = ([x, y]) => xs.indexOf(x) + ys.indexOf(y) * nx, best = new Map(), from = new Map(), heap = [], strange = drawn.filter((d) => d.a !== a && d.b !== b)
  const push = (c, k, p) => { if (best.has(k) && best.get(k) <= c) return; best.set(k, c); from.set(k, p); let i = heap.push([c, k]) - 1; while (i) { const u = (i - 1) >> 1; if (heap[u][0] <= heap[i][0]) break; [heap[u], heap[i]] = [heap[i], heap[u]]; i = u } }, pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; for (let i = 0; ; ) { const p = 2 * i + 1, q = p + 1; let m = i; if (p < heap.length && heap[p][0] < heap[m][0]) m = p; if (q < heap.length && heap[q][0] < heap[m][0]) m = q; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m } } return top }
  const side = (s, own) => (s === own ? 0 : (s + own) % 2 ? 70 : 150), ends = new Map(); for (let s = 0; s < 4; s++) { const p = stub(PA, s), q = stub(PB, s); if ((fix[0] ?? s) === s && free(PA[s][0], PA[s][1], p[0], p[1], A)) push(side(s, out), at(p) * 4 + s, null); if ((fix[1] ?? s) === s && free(PB[s][0], PB[s][1], q[0], q[1], B)) ends.set(at(q), [...(ends.get(at(q)) || []), s]) }
  /* on top of an arrow between two other boxes nobody could tell them apart */
  const over = (x0, y0, x1, y1) => strange.some(({ p, q }) => (x0 === x1 ? p[0] === q[0] && Math.abs(p[0] - x0) < 5 && Math.min(Math.max(y0, y1), Math.max(p[1], q[1])) - Math.max(Math.min(y0, y1), Math.min(p[1], q[1])) > 1 : p[1] === q[1] && Math.abs(p[1] - y0) < 5 && Math.min(Math.max(x0, x1), Math.max(p[0], q[0])) - Math.max(Math.min(x0, x1), Math.min(p[0], q[0])) > 1))
  while (heap.length) { const [c, k] = pop(); if (c > best.get(k)) continue
    if (k < 0) { const L = [PB[-k - 1]]; for (let n = from.get(k); n !== null && n !== undefined; n = from.get(n)) { const i = n >> 2; L.unshift([xs[i % nx], ys[(i / nx) | 0]]) } let n = from.get(k); while (from.get(n) !== null) n = from.get(n); L.unshift(PA[n & 3]); const res = [L[0]]; L.slice(1).forEach((p, i) => { const o = res.at(-1), w = L[i + 2], one = (k) => Math.abs(p[k] - o[k]) < 0.3 && w && Math.abs(p[k] - w[k]) < 0.3; if (!one(0) && !one(1)) res.push(p) }); return res }
    const i = k >> 2, d = k & 3, xi = i % nx, yi = (i / nx) | 0; for (const s of ends.get(i) || []) push(c + side(s, into) + (d === (s + 2) % 4 ? 0 : d === s ? 400 : 34), -s - 1, k)
    for (let e = 0; e < 4; e++) { if (e === (d + 2) % 4) continue; const x = xi + STEP[e][0], y = yi + STEP[e][1]; if (x < 0 || y < 0 || x >= nx || y >= ys.length || !free(xs[xi], ys[yi], xs[x], ys[y])) continue; push(c + Math.abs(xs[x] - xs[xi]) + Math.abs(ys[y] - ys[yi]) + (e === d ? 0 : 34) + (over(xs[xi], ys[yi], xs[x], ys[y]) ? 260 : 0), (x + y * nx) * 4 + e, k) } }
  return [PA[out], PB[into]]
}
/* where the line from the middle of a box to c leaves it */
const rimOf = ([l, t, r, b], c) => { const x = (l + r) / 2, y = (t + b) / 2, dx = c[0] - x, dy = c[1] - y, k = Math.min(dx ? (r - l) / 2 / Math.abs(dx) : 1e9, dy ? (b - t) / 2 / Math.abs(dy) : 1e9, 1); return [x + dx * k, y + dy * k] }, middle = ([l, t, r, b]) => [(l + r) / 2, (t + b) / 2]
/* the points an arrow between two boxes goes through, for any route. sides: what somebody chose, as names */
export function joined(O, A, B, { route = 'bent', from = '', into = '' } = {}, out, drawn, a, b) {
  const s0 = SIDES.indexOf(from), s1 = SIDES.indexOf(into), fix = [s0 < 0 ? undefined : s0, s1 < 0 ? undefined : s1], PA = ports(A), PB = ports(B); if (out === undefined) { const dx = middle(B)[0] - middle(A)[0], dy = middle(B)[1] - middle(A)[1], gx = Math.max(B[0] - A[2], A[0] - B[2]), gy = Math.max(B[1] - A[3], A[1] - B[3]); out = gx >= gy ? (dx < 0 ? 3 : 1) : dy < 0 ? 2 : 0 }
  if (route === 'straight') return [s0 < 0 ? rimOf(A, s1 < 0 ? middle(B) : PB[s1]) : PA[s0], s1 < 0 ? rimOf(B, s0 < 0 ? middle(A) : PA[s0]) : PB[s1]]
  const L = way(O, A, B, out, drawn, a, b, fix); if (route === 'bent') return L
  const p = L[0], q = L.at(-1), u = unit(p, L[1]), v = unit(q, L.at(-2)), d = hyp(q[0] - p[0], q[1] - p[1]) * (route === 'curve' ? 0.45 : 0.6); return { curve: [p, [p[0] + u[0] * d, p[1] + u[1] * d], [q[0] + v[0] * d, q[1] + v[1] * d], q] }
}
/* the middle of a line, where its words go */
export function amid(way) { if (way.curve) { const [p, a, b, q] = way.curve; return [0, 1].map((i) => (p[i] + 3 * a[i] + 3 * b[i] + q[i]) / 8) } let m = [...way[0], 0]; for (let i = way.length > 2 ? 2 : 1; i < way.length; i++) { const d = hyp(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]); if (d > m[2]) m = [(way[i][0] + way[i - 1][0]) / 2, (way[i][1] + way[i - 1][1]) / 2, d] } return m.slice(0, 2) }

/* ---------- shapes ---------- */
const poly = (L) => 'M' + L.map((p) => p.map(f).join(' ')).join('L') + 'Z', ell = (cx, cy, rx, ry, turn = 1) => `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 ${turn} ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 ${turn} ${f(cx - rx)} ${f(cy)}Z`
const ring = (n, w, h, k, from = -90) => { const L = []; for (let i = 0; i < n * (k ? 2 : 1); i++) { const a = ((from + (360 / (n * (k ? 2 : 1))) * i) * Math.PI) / 180, r = k && i % 2 ? k : 1; L.push([Math.cos(a) * r, Math.sin(a) * r]) } const x = L.map((p) => p[0]), y = L.map((p) => p[1]), [l, r, t, b] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; return poly(L.map((p) => [((p[0] - l) / (r - l)) * w, ((p[1] - t) / (b - t)) * h])) }
const rect = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); return r < 0.3 ? poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) : `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z` }
const scaledPath = (d, w, h) => { let i = 0; return d.replace(/-?[\d.]+/g, (v) => f((+v / 100) * (i++ % 2 ? h : w))) }
const HEART = 'M50 24C50 8 38 0 26 0C10 0 0 13 0 29C0 57 32 76 50 100C68 76 100 57 100 29C100 13 90 0 74 0C62 0 50 8 50 24Z', CLOUD = 'M25 92C10 92 0 80 0 66C0 53 9 44 20 42C20 24 32 10 48 10C60 10 70 17 75 28C89 28 100 40 100 59C100 78 90 92 76 92Z', DROP = 'M50 0C62 22 90 42 90 66C90 86 72 100 50 100C28 100 10 86 10 66C10 42 38 22 50 0Z', MOON = 'M72 0C38 0 10 22 10 50C10 78 38 100 72 100C52 88 42 70 42 50C42 30 52 12 72 0Z', BOLT = 'M58 0L14 56L44 56L34 100L86 38L54 38L70 0Z'
/* adj: what its slider changes, from 0 to 100. pad: the room for words, as shares of its size: above, right, below, left. open: only a line, never filled */
export const SHAPES = {
  box: { name: 'Rectangle', adj: 8, says: 'Corners', d: (w, h, a) => rect(0, 0, w, h, (a * Math.min(w, h)) / 2) },
  round: { name: 'Pill', adj: 100, says: 'Corners', d: (w, h, a) => rect(0, 0, w, h, (a * Math.min(w, h)) / 2) },
  dot: { name: 'Circle', square: 1, d: (w, h) => ell(w / 2, h / 2, w / 2, h / 2), pad: [0.1, 0.12, 0.1, 0.12] },
  tri: { name: 'Triangle', square: 1, adj: 50, says: 'Where its top is', d: (w, h, a) => poly([[w * a, 0], [w, h], [0, h]]), pad: [0.36, 0.2, 0.02, 0.2] },
  corner: { name: 'Right triangle', square: 1, d: (w, h) => poly([[0, 0], [w, h], [0, h]]), pad: [0.4, 0.4, 0.02, 0.04] },
  diamond: { name: 'Diamond', square: 1, d: (w, h) => poly([[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]]), pad: [0.2, 0.2, 0.2, 0.2] },
  slant: { name: 'Parallelogram', adj: 25, says: 'Slant', d: (w, h, a) => { const k = Math.min(w * 0.9, h * a * 2); return poly([[k, 0], [w, 0], [w - k, h], [0, h]]) }, pad: [0.04, 0.16, 0.04, 0.16] },
  trap: { name: 'Trapezoid', adj: 25, says: 'Slant', d: (w, h, a) => { const k = Math.min(w / 2, w * a * 0.9); return poly([[k, 0], [w - k, 0], [w, h], [0, h]]) }, pad: [0.06, 0.16, 0.04, 0.16] },
  penta: { name: 'Pentagon', square: 1, d: (w, h) => ring(5, w, h), pad: [0.18, 0.14, 0.04, 0.14] },
  hexagon: { name: 'Hexagon', adj: 50, says: 'Slant', d: (w, h, a) => { const k = w * a * 0.5; return poly([[k, 0], [w - k, 0], [w, h / 2], [w - k, h], [k, h], [0, h / 2]]) }, pad: [0.04, 0.14, 0.04, 0.14] },
  octagon: { name: 'Octagon', square: 1, adj: 58, says: 'Corners', d: (w, h, a) => { const k = Math.min(w, h) * a * 0.5; return poly([[k, 0], [w - k, 0], [w, k], [w, h - k], [w - k, h], [k, h], [0, h - k], [0, k]]) }, pad: [0.08, 0.08, 0.08, 0.08] },
  star: { name: 'Star', square: 1, adj: 60, says: 'Depth', points: 5, d: (w, h, a, n = 5) => ring(Math.max(3, Math.min(40, n)), w, h, Math.max(0.08, 1 - a * 0.96)), pad: [0.3, 0.26, 0.22, 0.26] },
  burst: { name: 'Seal', square: 1, adj: 18, says: 'Depth', points: 16, d: (w, h, a, n = 16) => ring(Math.max(3, Math.min(40, n)), w, h, Math.max(0.08, 1 - a * 0.96)), pad: [0.18, 0.18, 0.18, 0.18] },
  cross: { name: 'Plus', square: 1, adj: 34, says: 'How wide', d: (w, h, a) => { const k = Math.min(w, h) * (0.02 + a * 0.9), x = Math.max(0, (w - k) / 2), y = Math.max(0, (h - k) / 2); return poly([[x, 0], [w - x, 0], [w - x, y], [w, y], [w, h - y], [w - x, h - y], [w - x, h], [x, h], [x, h - y], [0, h - y], [0, y], [x, y]]) } },
  start: { name: 'First step', adj: 30, says: 'Point', d: (w, h, a) => { const k = Math.min(w * 0.9, h * a * 1.6); return poly([[0, 0], [w - k, 0], [w, h / 2], [w - k, h], [0, h]]) }, pad: [0.04, 0.16, 0.04, 0.04] },
  chevron: { name: 'Step', adj: 30, says: 'Point', d: (w, h, a) => { const k = Math.min(w * 0.45, h * a * 1.6); return poly([[0, 0], [w - k, 0], [w, h / 2], [w - k, h], [0, h], [k, h / 2]]) }, pad: [0.04, 0.18, 0.04, 0.2] },
  block: { name: 'Block arrow', adj: 50, says: 'Shaft', d: (w, h, a) => { const k = Math.min(w * 0.6, h * 0.55), y = (h * (1 - a)) / 2; return poly([[0, y], [w - k, y], [w - k, 0], [w, h / 2], [w - k, h], [w - k, h - y], [0, h - y]]) }, pad: [0.26, 0.2, 0.26, 0.04] },
  twoway: { name: 'Block arrow both ways', adj: 50, says: 'Shaft', d: (w, h, a) => { const k = Math.min(w * 0.4, h * 0.55), y = (h * (1 - a)) / 2; return poly([[0, h / 2], [k, 0], [k, y], [w - k, y], [w - k, 0], [w, h / 2], [w - k, h], [w - k, h - y], [k, h - y], [k, h]]) }, pad: [0.26, 0.18, 0.26, 0.18] },
  bubble: { name: 'Speech bubble', adj: 25, says: 'Where it points', d: (w, h, a) => { const y = h * 0.78, x = w * (0.12 + a * 0.76), k = Math.min(w * 0.08, h * 0.16), r = Math.min(w, h) * 0.08, tip = Math.max(0, Math.min(w, x + (a - 0.5) * w * 0.3)); return `M${f(r)} 0H${f(w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(w)} ${f(r)}V${f(y - r)}A${f(r)} ${f(r)} 0 0 1 ${f(w - r)} ${f(y)}H${f(Math.min(w - r, x + k))}L${f(tip)} ${f(h)}L${f(Math.max(r, x - k))} ${f(y)}H${f(r)}A${f(r)} ${f(r)} 0 0 1 0 ${f(y - r)}V${f(r)}A${f(r)} ${f(r)} 0 0 1 ${f(r)} 0Z` }, pad: [0.03, 0.03, 0.25, 0.03] },
  cloud: { name: 'Cloud', d: (w, h) => scaledPath(CLOUD, w, h), pad: [0.28, 0.14, 0.12, 0.12] },
  heart: { name: 'Heart', square: 1, d: (w, h) => scaledPath(HEART, w, h), pad: [0.1, 0.14, 0.26, 0.14] },
  drop: { name: 'Drop', square: 1, d: (w, h) => scaledPath(DROP, w, h), pad: [0.4, 0.18, 0.08, 0.18] },
  bolt: { name: 'Lightning', square: 1, d: (w, h) => scaledPath(BOLT, w, h) },
  moon: { name: 'Moon', square: 1, d: (w, h) => scaledPath(MOON, w, h) },
  can: { name: 'Cylinder', adj: 24, says: 'Depth', d: (w, h, a) => { const k = Math.min(h / 2, (h * a) / 2 + 1); return `M0 ${f(k)}A${f(w / 2)} ${f(k)} 0 0 1 ${f(w)} ${f(k)}V${f(h - k)}A${f(w / 2)} ${f(k)} 0 0 1 0 ${f(h - k)}Z` }, inner: (w, h, a) => { const k = Math.min(h / 2, (h * a) / 2 + 1); return `M0 ${f(k)}A${f(w / 2)} ${f(k)} 0 0 0 ${f(w)} ${f(k)}` }, pad: [0.26, 0.04, 0.08, 0.04] },
  cube: { name: 'Block', adj: 22, says: 'Depth', d: (w, h, a) => { const k = Math.min(w, h) * a; return poly([[0, k], [k, 0], [w, 0], [w, h - k], [w - k, h], [0, h]]) }, inner: (w, h, a) => { const k = Math.min(w, h) * a; return `M0 ${f(k)}L${f(w - k)} ${f(k)}L${f(w)} 0M${f(w - k)} ${f(k)}L${f(w - k)} ${f(h)}` }, pad: [0.24, 0.2, 0.02, 0.02] },
  sheet: { name: 'Page', adj: 22, says: 'Folded corner', d: (w, h, a) => { const k = Math.min(w, h) * a; return poly([[0, 0], [w - k, 0], [w, k], [w, h], [0, h]]) }, inner: (w, h, a) => { const k = Math.min(w, h) * a; return `M${f(w - k)} 0L${f(w - k)} ${f(k)}L${f(w)} ${f(k)}` } },
  wavy: { name: 'Printed page', d: (w, h) => `M0 0H${f(w)}V${f(h * 0.86)}C${f(w * 0.72)} ${f(h * 0.72)} ${f(w * 0.3)} ${f(h * 1.14)} 0 ${f(h * 0.92)}Z`, pad: [0.02, 0.03, 0.16, 0.03] },
  hoop: { name: 'Ring', square: 1, adj: 26, says: 'How thick', d: (w, h, a) => { const k = Math.min(w, h) * Math.max(0.02, a * 0.5); return ell(w / 2, h / 2, w / 2, h / 2) + ell(w / 2, h / 2, Math.max(0, w / 2 - k), Math.max(0, h / 2 - k), 0) }, pad: [0.2, 0.2, 0.2, 0.2] },
  frame: { name: 'Frame', adj: 24, says: 'How thick', d: (w, h, a) => { const k = Math.min(w, h) * Math.max(0.01, a * 0.5); return `M0 0H${f(w)}V${f(h)}H0ZM${f(k)} ${f(k)}V${f(h - k)}H${f(w - k)}V${f(k)}Z` }, pad: [0.14, 0.1, 0.14, 0.1] },
  half: { name: 'Half circle', d: (w, h) => `M0 ${f(h)}A${f(w / 2)} ${f(h)} 0 0 1 ${f(w)} ${f(h)}Z`, pad: [0.24, 0.16, 0.02, 0.16] },
  slice: { name: 'Slice of a circle', square: 1, adj: 25, says: 'How much', d: (w, h, a) => { const t = Math.max(0.01, Math.min(0.99, a)) * 2 * Math.PI; return `M${f(w / 2)} ${f(h / 2)}V0A${f(w / 2)} ${f(h / 2)} 0 ${t > Math.PI ? 1 : 0} 1 ${f(w / 2 + (Math.sin(t) * w) / 2)} ${f(h / 2 - (Math.cos(t) * h) / 2)}Z` } },
  brackets: { name: 'Brackets', open: 1, adj: 20, says: 'Corners', d: (w, h, a) => { const k = Math.min(w, h) * a * 0.5; return `M${f(k)} 0Q0 0 0 ${f(k)}V${f(h - k)}Q0 ${f(h)} ${f(k)} ${f(h)}M${f(w - k)} 0Q${f(w)} 0 ${f(w)} ${f(k)}V${f(h - k)}Q${f(w)} ${f(h)} ${f(w - k)} ${f(h)}` }, pad: [0.02, 0.06, 0.02, 0.06] },
  brace: { name: 'Curly bracket', open: 1, thin: 1, adj: 50, says: 'Where its tip is', d: (w, h, a) => { const y = h * Math.max(0.1, Math.min(0.9, a)), m = w / 2, r = Math.min(w / 2, y / 2, (h - y) / 2); return `M${f(w)} 0Q${f(m)} 0 ${f(m)} ${f(r)}V${f(y - r)}Q${f(m)} ${f(y)} 0 ${f(y)}Q${f(m)} ${f(y)} ${f(m)} ${f(y + r)}V${f(h - r)}Q${f(m)} ${f(h)} ${f(w)} ${f(h)}` } },
}
/* outlines drawn by hand or made from several shapes: data-path, in hundredths of the size. They are not offered in the lists of shapes */
const OWN = 'M4 60C10 10 40 0 52 34C62 64 84 60 96 22'
SHAPES.free = { name: 'Your own shape', own: 1, d: (w, h, a, n, path) => scaledPath(path || HEART, w, h), pad: [0.12, 0.12, 0.12, 0.12] }
SHAPES.stroke = { name: 'Drawn line', own: 1, open: 1, d: (w, h, a, n, path) => scaledPath(path || OWN, w, h) }
/* where the yellow handle of a shape sits: on what its own setting changes. a: from 0 to 1 */
const less = Math.min
export const GRIP = {
  box: (w, h, a) => [(a * less(w, h)) / 2, 0], round: (w, h, a) => [(a * less(w, h)) / 2, 0], tri: (w, h, a) => [w * a, 0], slant: (w, h, a) => [less(w * 0.9, h * a * 2), 0], trap: (w, h, a) => [less(w / 2, w * a * 0.9), 0], hexagon: (w, h, a) => [w * a * 0.5, 0], octagon: (w, h, a) => [less(w, h) * a * 0.5, 0],
  star: (w, h, a, n) => inmost('star', w, h, a, n), burst: (w, h, a, n) => inmost('burst', w, h, a, n), cross: (w, h, a) => [Math.max(0, (w - less(w, h) * (0.02 + a * 0.9)) / 2), 0], start: (w, h, a) => [w - less(w * 0.9, h * a * 1.6), 0], chevron: (w, h, a) => [w - less(w * 0.45, h * a * 1.6), 0],
  block: (w, h, a) => [w - less(w * 0.6, h * 0.55), (h * (1 - a)) / 2], twoway: (w, h, a) => [less(w * 0.4, h * 0.55), (h * (1 - a)) / 2], bubble: (w, h, a) => [Math.max(0, less(w, w * (0.12 + a * 0.76) + (a - 0.5) * w * 0.3)), h], can: (w, h, a) => [w / 2, 2 * less(h / 2, (h * a) / 2 + 1)], cube: (w, h, a) => [0, less(w, h) * a], sheet: (w, h, a) => [w - less(w, h) * a, 0],
  hoop: (w, h, a) => [less(w, h) * Math.max(0.02, a * 0.5), h / 2], frame: (w, h, a) => [less(w, h) * Math.max(0.01, a * 0.5), h / 2], slice: (w, h, a) => [w / 2 + (Math.sin(a * 2 * Math.PI) * w) / 2, h / 2 - (Math.cos(a * 2 * Math.PI) * h) / 2], brackets: (w, h, a) => [less(w, h) * a * 0.5, 0], brace: (w, h, a) => [0, h * Math.max(0.1, less(0.9, a))],
}
function inmost(k, w, h, a, n) { const v = SHAPES[k].d(w, h, a, n).match(/-?[\d.]+/g).map(Number); return [v[2], v[3]] }
export const LISTED = Object.keys(SHAPES).filter((k) => !SHAPES[k].own)
/* the room for words, in dots */
export const padOf = (kind, w, h) => { const [t, r, b, l] = SHAPES[kind]?.pad || [0, 0, 0, 0]; return [t * h + 6, r * w + 8, b * h + 6, l * w + 8].map(f).map((v) => v + 'px').join(' ') }
/* the paths of a shape. o: { adj, n, weight, dash, line } */
export function shaped(kind, w, h, { adj, n, weight = 0, dash = '', path = '' } = {}) { const S = SHAPES[kind] || SHAPES.box, a = Math.max(0, Math.min(100, adj ?? S.adj ?? 0)) / 100; return { d: S.d(w, h, a, n || S.points, path), inner: S.inner ? S.inner(w, h, a) : '', dash: weight ? dashes(dash, weight) : '', open: !!S.open } }
/* the inside of the picture of a shape. fade: { id, to, turn } for a fill that runs from one colour to another */
export function face(kind, w, h, o = {}) {
  const D = shaped(kind, w, h, o), fill = D.open ? 'none' : o.fade ? `url(#${o.fade.id})` : 'var(--fm)', wt = f(o.weight || 0), line = o.line || (D.open ? 'var(--fm)' : 'none'), pen = `stroke="${wt ? line : 'none'}" stroke-width="${wt}" stroke-linejoin="round"${D.dash ? ` stroke-dasharray="${D.dash}"` : ''}${/(^| )0\.1 /.test(D.dash) ? ' stroke-linecap="round"' : ''}`
  const t = ((o.fade?.turn || 0) * Math.PI) / 180, g = o.fade ? `<defs><linearGradient id="${o.fade.id}" x1="${f(50 - Math.cos(t) * 50)}%" y1="${f(50 - Math.sin(t) * 50)}%" x2="${f(50 + Math.cos(t) * 50)}%" y2="${f(50 + Math.sin(t) * 50)}%"><stop offset="0" style="stop-color: var(--fm)"/><stop offset="1" style="stop-color: ${o.fade.to}"/></linearGradient></defs>` : ''
  return `${g}<path fill="${fill}" fill-rule="evenodd"${o.solid < 100 && o.solid >= 0 ? ` fill-opacity="${o.solid / 100}"` : ''} ${pen} d="${D.d}"/>${o.pic && !D.open ? `<image href="${o.pic}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="${o.fit === 'stretch' ? 'none' : o.fit === 'whole' ? 'xMidYMid meet' : 'xMidYMid slice'}"${o.solid < 100 && o.solid >= 0 ? ` opacity="${o.solid / 100}"` : ''} style="clip-path: path(evenodd, '${D.d}')"/>${wt ? `<path fill="none" ${pen} d="${D.d}"/>` : ''}` : ''}${D.inner ? `<path fill="none" ${wt ? pen : `stroke="color-mix(in srgb, var(--fm) 55%, #000)" stroke-width="2" stroke-opacity="0.45"`} d="${D.inner}"/>` : ''}`
}
