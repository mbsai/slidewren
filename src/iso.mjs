// Objects seen from above at an angle, built from boxes, cans, balls, cones and pipes. The AI gives sizes and places; this works out the shapes, the light and what stands before what.
// After an idea of wheresryan22/anatomy (MIT), written anew for Slidewren.
import { escapeAttr, escapeText } from './source.mjs'
const C = Math.cos(Math.PI / 6), r2 = (n) => Math.round(n * 100) / 100, W = Math.sqrt(1.5), H = Math.SQRT1_2
const flat = ([x, y, z]) => [(x - z) * C, (x + z) / 2 - y], nums = (t, d) => { const L = String(t ?? '').trim().split(/[\s,]+/).map(Number).filter(Number.isFinite); return L.length ? L : d }
const attrs = (t) => Object.fromEntries([...t.matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>/]+)))?/g)].map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '']))
const hue = (c, d) => { const v = String(c || '').trim(), k = /^c?([1-5])$/.exec(v); return k ? `var(--c${k[1]})` : /^(ink|paper|accent|wash|soft|line)$/.test(v) ? `var(--${v})` : /^(#[0-9a-f]{3,8}|var\(--[\w-]+\)|[a-z]{3,20})$/i.test(v) ? v : d }
const mix = (c, p, w) => `color-mix(in srgb, ${c} ${p}%, ${w})`
/* the parts, each with the room it takes: [x0, y0, z0, x1, y1, z1] */
function read(t) {
  const out = []; for (const m of t.matchAll(/<(box|can|cylinder|ball|sphere|cone|pipe|plate)\b((?:[^>"']|"[^"]*"|'[^']*')*?)\/?>/gi)) {
    const a = attrs(m[2]), kind = { cylinder: 'can', sphere: 'ball', plate: 'box' }[m[1].toLowerCase()] || m[1].toLowerCase(), S = nums(a.size, [1]), at = [...nums(a.at, [0, 0, 0]), 0, 0].slice(0, 3), step = [...nums(a.gap, [0, 0, 0]), 0, 0].slice(0, 3), n = Math.max(1, Math.min(24, Math.round(nums(a.count, [1])[0]))), move = /^(bob|float|sway|pulse|shake|drive|swim|rise|fall|blink)$/.test(a.move || '') ? a.move : ''
    for (let i = 0; i < n && out.length < 160; i++) {
      const p = at.map((v, k) => v + step[k] * i), o = { kind, color: hue(a.color || a.colour, out.length ? 'var(--c1)' : 'var(--wash)'), label: i ? '' : a.label || '', lines: Math.min(20, Math.max(0, Math.round(nums(a.lines, [0])[0]))), move, clear: a.clear !== undefined && a.clear !== 'no' }
      if (kind === 'pipe') { const P = String(a.points || '').split(/[,;]/).map((q) => nums(q, [])).filter((q) => q.length === 3).map((q) => q.map((v, k) => v + step[k] * i)); if (P.length < 2) break; const w = Math.max(0.04, nums(a.size, [0.3])[0]) / 2; for (let k = 0; k < P.length - 1; k++) { const A = P[k], B = P[k + 1]; out.push({ ...o, label: k ? '' : o.label, flow: a.flow !== undefined && a.flow !== 'no', w: w * 2, A, B, b: [0, 1, 2].map((j) => Math.min(A[j], B[j]) - w).concat([0, 1, 2].map((j) => Math.max(A[j], B[j]) + w)) }) } continue }
      if (kind === 'box') { const [w, h = w, d = w] = S; Object.assign(o, { p, w, h, d, b: [p[0] - w / 2, p[1], p[2] - d / 2, p[0] + w / 2, p[1] + h, p[2] + d / 2] }) }
      else { const r = Math.max(0.02, S[0]), h = kind === 'ball' ? r * 2 : S[1] ?? r * 2; Object.assign(o, { p, r, h, b: [p[0] - r, p[1], p[2] - r, p[0] + r, p[1] + h, p[2] + r] }) }
      out.push(o)
    }
  } return out
}
/* what stands behind comes first. Two parts that do not meet on the picture may come in any order */
function order(L) {
  const E = 1e-6, span = (b) => { const Q = []; for (const x of [0, 3]) for (const y of [1, 4]) for (const z of [2, 5]) Q.push(flat([b[x], b[y], b[z]])); return [Math.min(...Q.map((q) => q[0])), Math.min(...Q.map((q) => q[1])), Math.max(...Q.map((q) => q[0])), Math.max(...Q.map((q) => q[1]))] }, R = L.map((o) => span(o.b)), meet = (a, b) => a[0] < b[2] - E && b[0] < a[2] - E && a[1] < b[3] - E && b[1] < a[3] - E
  const behind = (a, b) => (a[3] <= b[0] + E || a[4] <= b[1] + E || a[5] <= b[2] + E), deep = (b) => b[0] + b[3] + b[1] + b[4] + b[2] + b[5], after = L.map(() => new Set())
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { if (!meet(R[i], R[j])) continue; const p = behind(L[i].b, L[j].b), q = behind(L[j].b, L[i].b); if (p === q ? deep(L[i].b) <= deep(L[j].b) : p) after[j].add(i); else after[i].add(j) }
  const out = [], left = new Set(L.keys()); while (left.size) { const free = [...left].filter((i) => ![...after[i]].some((k) => left.has(k))), next = (free.length ? free : [...left]).sort((a, b) => deep(L[a].b) - deep(L[b].b))[0]; left.delete(next); out.push(L[next]) } return out
}
/* t: what stands inside <iso>. box: the room it fills */
export function iso(t, box, id) {
  const L = read(t); if (!L.length) return ''; const all = [], pt = (p) => { const q = flat(p); return q }
  for (const o of L) if (o.kind === 'box' || o.kind === 'pipe') for (const x of [0, 3]) for (const y of [1, 4]) for (const z of [2, 5]) all.push(flat([o.b[x], o.b[y], o.b[z]])); else { const [a, b] = flat(o.p); all.push([a - o.r * W, b - o.h - (o.kind === 'cone' ? 0 : o.r * H)], [a + o.r * W, b + o.r * H]) }
  const named = L.some((o) => o.label), x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1])), pad = Math.min(box[2], box[3]) * 0.05, up = named ? 34 : 0, k = Math.min((box[2] - 2 * pad) / (x1 - x0 || 1), (box[3] - 2 * pad - up) / (y1 - y0 || 1)), ox = box[0] + (box[2] - (x1 - x0) * k) / 2 - x0 * k, oy = box[1] + up + (box[3] - up - (y1 - y0) * k) / 2 - y0 * k
  const P = (p) => { const [a, b] = pt(p); return [a * k + ox, b * k + oy] }, s = (Q) => Q.map((q) => q.map(r2).join(',')).join(' '), thin = r2(Math.max(0.8, Math.min(box[2], box[3]) * 0.0025)); let n = 0, words = ''
  const parts = order(L).map((o) => {
    const c = o.color, top = mix(c, 84, 'white'), left = c, right = mix(c, 78, 'black'), edge = `stroke="${mix(c, 62, 'black')}" stroke-width="${thin}" stroke-linejoin="round"`, see = o.clear ? ' opacity="0.45"' : ''; let g = ''
    if (o.kind === 'box') { const [a, b, d, e, f, h] = o.b, F = (Q, z) => `<polygon points="${s(Q.map(P))}" style="fill: ${z}" ${edge}/>`, lines = Array.from({ length: o.lines }, (_, i) => b + ((f - b) * (i + 1)) / (o.lines + 1)).map((y) => `<polyline points="${s([[a, y, h], [e, y, h], [e, y, d]].map(P))}" fill="none" style="stroke: ${mix(c, 55, 'black')}" stroke-width="${thin}"/>`).join(''); g = F([[a, f, d], [e, f, d], [e, f, h], [a, f, h]], top) + F([[a, f, h], [e, f, h], [e, b, h], [a, b, h]], left) + F([[e, f, h], [e, f, d], [e, b, d], [e, b, h]], right) + lines }
    else if (o.kind === 'pipe') { const [x, y] = P(o.A), [u, v] = P(o.B), w = o.w * k, l = (z, q, more = '') => `<line x1="${r2(x)}" y1="${r2(y)}" x2="${r2(u)}" y2="${r2(v)}" style="stroke: ${z}" stroke-width="${r2(q)}" stroke-linecap="round"${more}/>`; g = l(mix(c, 62, 'black'), w + thin * 2) + l(c, w) + (o.flow ? l(mix(c, 30, 'white'), Math.max(2, w * 0.35), ' class="mv-flow"') : l(top, w * 0.3)) }
    else { const [x, y] = P(o.p), rx = o.r * W * k, ry = o.r * H * k, h = o.h * k, gid = `${id}-i${++n}`, side = `<linearGradient id="${gid}"><stop offset="0" style="stop-color: ${mix(c, 92, 'white')}"/><stop offset="0.45" style="stop-color: ${c}"/><stop offset="1" style="stop-color: ${mix(c, 70, 'black')}"/></linearGradient>`
      if (o.kind === 'can') g = `${side}<path d="M${r2(x - rx)} ${r2(y - h)}V${r2(y)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(x + rx)} ${r2(y)}V${r2(y - h)}Z" fill="url(#${gid})" ${edge}/>${Array.from({ length: o.lines }, (_, i) => y - (h * (i + 1)) / (o.lines + 1)).map((q) => `<path d="M${r2(x - rx)} ${r2(q)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(x + rx)} ${r2(q)}" fill="none" style="stroke: ${mix(c, 55, 'black')}" stroke-width="${thin}"/>`).join('')}<ellipse cx="${r2(x)}" cy="${r2(y - h)}" rx="${r2(rx)}" ry="${r2(ry)}" style="fill: ${top}" ${edge}/>`
      else if (o.kind === 'cone') g = `${side}<path d="M${r2(x - rx)} ${r2(y)}L${r2(x)} ${r2(y - h)}L${r2(x + rx)} ${r2(y)}A${r2(rx)} ${r2(ry)} 0 0 1 ${r2(x - rx)} ${r2(y)}Z" fill="url(#${gid})" ${edge}/>`
      else g = `<radialGradient id="${gid}" cx="0.36" cy="0.3" r="0.75"><stop offset="0" style="stop-color: ${mix(c, 60, 'white')}"/><stop offset="0.5" style="stop-color: ${c}"/><stop offset="1" style="stop-color: ${mix(c, 62, 'black')}"/></radialGradient><circle cx="${r2(x)}" cy="${r2(y - h / 2)}" r="${r2(rx * 0.9)}" fill="url(#${gid})"/>` }
    if (o.label) { const b = [...o.b]; for (let go = true; go; ) { go = false; for (const q of L) if (q.b[1] >= b[4] - 0.25 && q.b[4] > b[4] && q.b[1] < b[4] + 0.3 && q.b[0] < b[3] && q.b[3] > b[0] && q.b[2] < b[5] && q.b[5] > b[2]) { b[4] = q.b[4]; go = true } } const [x] = P([(b[0] + b[3]) / 2, b[4], (b[2] + b[5]) / 2]), y = P(o.kind === 'box' || o.kind === 'pipe' ? [b[0], b[4], b[2]] : [o.p[0], b[4], o.p[2]])[1] - 14; words += `<text x="${r2(x)}" y="${r2(Math.max(box[1] + 26, y))}" text-anchor="middle" font-size="${r2(Math.max(22, box[2] * 0.036))}" font-weight="600" style="fill: var(--ink); stroke: var(--paper); stroke-width: 6px; paint-order: stroke; stroke-linejoin: round">${escapeText(o.label.slice(0, 40))}</text>` }
    return `<g${o.move ? ` class="mv-${o.move}"` : ''}${see}${o.label ? ` data-name="${escapeAttr(o.label)}"` : ''}>${g}</g>`
  }); return `<g data-draw="iso">${parts.join('')}${words}</g>`
}
