// A 3D model from a file, as a deck keeps it: numbers in as few bytes as the eye needs, with small pictures for its colours. Read by world.js inside the deck.
// parts: [{ pos, nor, uv, idx, color, metal, rough, alpha, two, flat, image }] with image: { type, bytes }
export const KIND = 'data:model/x-slidewren;base64,'
const pad = (n) => (n + 3) & ~3
/* everything into a box around 0. Points that are the same after rounding are kept once */
export function pack(parts) {
  const lo = [1e30, 1e30, 1e30], hi = [-1e30, -1e30, -1e30]; for (const p of parts) for (let i = 0; i < p.pos.length; i++) { const v = p.pos[i], k = i % 3; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v }
  const mid = lo.map((v, k) => (v + hi[k]) / 2), size = lo.map((v, k) => hi[k] - v), half = Math.max(...size) / 2 || 1, out = [], images = [], head = { v: 1, size: size.map((v) => +(v / half).toFixed(4)), parts: [], images: [] }; let at = 0
  const put = (a) => { const here = at; out.push([here, new Uint8Array(a.buffer, a.byteOffset, a.byteLength)]); at = pad(at + a.byteLength); return here }
  for (const p of parts) {
    const seen = new Map(), P = [], N = [], U = [], I = new Uint32Array(p.idx.length), q = (v, m = 32767) => Math.max(-m, Math.min(m, Math.round(v * m)))
    for (let i = 0; i < p.idx.length; i++) {
      const j = p.idx[i], a = [0, 1, 2].map((k) => q((p.pos[j * 3 + k] - mid[k]) / half)), n = p.nor ? [0, 1, 2].map((k) => q(p.nor[j * 3 + k], 127)) : [], u = p.uv ? [p.uv[j * 2], p.uv[j * 2 + 1]].map((v) => Math.round(v * 4096) / 4096) : [], key = a.join() + '/' + n.join() + '/' + u.join()
      let s = seen.get(key); if (s === undefined) { s = seen.size; seen.set(key, s); P.push(...a); N.push(...n, ...(n.length ? [0] : [])); U.push(...u) } I[i] = s
    }
    const keep = []; for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && I[i + 1] !== I[i + 2] && I[i] !== I[i + 2]) keep.push(I[i], I[i + 1], I[i + 2]); if (!keep.length) continue
    const big = seen.size > 65535, h = { n: seen.size, i: keep.length, p: put(Int16Array.from(P)), x: put(big ? Uint32Array.from(keep) : Uint16Array.from(keep)), color: p.color || '#b8bec6', metal: p.metal ?? 0, rough: p.rough ?? 0.6 }
    if (big) h.big = 1; if (N.length) h.m = put(Int8Array.from(N)); if (U.length && p.image) h.u = put(Float32Array.from(U)); if (p.alpha < 1) h.alpha = p.alpha; if (p.cut) h.cut = 1; if (p.two) h.two = 1
    if (p.image && h.u !== undefined) { let k = images.indexOf(p.image); if (k < 0) { k = images.push(p.image) - 1; head.images.push({ type: p.image.type, at: put(p.image.bytes), n: p.image.bytes.length }) } h.image = k } head.parts.push(h)
  }
  const text = new TextEncoder().encode(JSON.stringify(head)), start = pad(4 + text.length), all = new Uint8Array(start + at); new DataView(all.buffer).setUint32(0, text.length, true); all.set(text, 4); for (const [i, b] of out) all.set(b, start + i); return all
}
export function unpack(bytes) {
  const b = bytes.byteOffset % 4 ? bytes.slice() : bytes, n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), at = b.byteOffset + pad(4 + n)
  return { size: head.size, images: head.images.map((x) => ({ type: x.type, bytes: new Uint8Array(b.buffer, at + x.at, x.n) })), parts: head.parts.map((p) => ({ ...p, pos: new Int16Array(b.buffer, at + p.p, p.n * 3), idx: new (p.big ? Uint32Array : Uint16Array)(b.buffer, at + p.x, p.i), nor: p.m === undefined ? null : new Int8Array(b.buffer, at + p.m, p.n * 4), uv: p.u === undefined ? null : new Float32Array(b.buffer, at + p.u, p.n * 2) })) }
}
export const triangles = (parts) => parts.reduce((n, p) => n + p.idx.length / 3, 0)
/* fewer triangles: points that share a small cell become one. The cells grow until few enough are left */
export function simpler(parts, most) {
  if (triangles(parts) <= most) return parts; const lo = [1e30, 1e30, 1e30], hi = [-1e30, -1e30, -1e30]; for (const p of parts) for (let i = 0; i < p.pos.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], p.pos[i]); hi[k] = Math.max(hi[k], p.pos[i]) } const wide = Math.max(...lo.map((v, k) => hi[k] - v)) || 1
  for (let cells = Math.round(Math.sqrt(most) * 1.6); ; cells = Math.round(cells * 0.8)) {
    const out = parts.map((p) => {
      const first = new Map(), to = new Uint32Array(p.pos.length / 3), I = []; for (let i = 0; i < to.length; i++) { const c = [0, 1, 2].map((k) => Math.floor(((p.pos[i * 3 + k] - lo[k]) / wide) * cells)), n = p.nor ? [0, 1, 2].map((k) => Math.round(p.nor[i * 3 + k])) : [], u = p.uv ? [Math.floor(p.uv[i * 2] * 12), Math.floor(p.uv[i * 2 + 1] * 12)] : [], key = [...c, ...n, ...u].join(); if (!first.has(key)) first.set(key, i); to[i] = first.get(key) }
      for (let i = 0; i < p.idx.length; i += 3) { const [a, b, c] = [to[p.idx[i]], to[p.idx[i + 1]], to[p.idx[i + 2]]]; if (a !== b && b !== c && a !== c) I.push(a, b, c) } return { ...p, idx: Uint32Array.from(I) }
    }); if (triangles(out) <= most || cells < 12) return out
  }
}
