// Reads the TIFF files that microscopes, scanners and gel cameras write. Everything stays on this computer.
import { unzlibSync } from 'fflate'
const SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4, 16: 8, 17: 8, 18: 8 }
const NO = { 6: 'old JPEG', 7: 'JPEG', 34712: 'JPEG 2000', 33003: 'JPEG 2000', 33005: 'JPEG 2000', 34933: 'PNG', 50000: 'Zstandard', 34925: 'LZMA', 50001: 'WebP', 3: 'fax', 4: 'fax', 2: 'fax', 34892: 'JPEG', 50002: 'JPEG XL' }
export const isTiff = (b) => b.length > 8 && ((b[0] === 0x49 && b[1] === 0x49 && (b[2] === 42 || b[2] === 43)) || (b[0] === 0x4d && b[1] === 0x4d && (b[3] === 42 || b[3] === 43)))
const sorry = (t) => Error(`${t} Open it in the instrument’s program or in ImageJ, save it as PNG or plain TIFF, and add that.`)

function lzw(src, size) {
  const out = new Uint8Array(size), start = new Uint32Array(4097), len = new Uint32Array(4097); let at = 0, bits = 0, have = 0, width = 9, next = 258, prev = -1, i = 0
  while (at < size) {
    while (have < width && i < src.length) { bits = ((bits << 8) | src[i++]) >>> 0; have += 8; if (have > 24) break } if (have < width) break
    const code = (bits >>> (have - width)) & ((1 << width) - 1); have -= width; bits &= (1 << have) - 1; if (code === 257) break; if (code === 256) { width = 9; next = 258; prev = -1; continue }
    const from = at; if (code < 256) out[at++] = code; else if (code < next) { const s = start[code], n = len[code]; for (let k = 0; k < n && at < size; k++) out[at++] = out[s + k] } else if (prev >= 0) { const s = prev, n = from - prev; for (let k = 0; k < n && at < size; k++) out[at++] = out[s + k]; if (at < size) out[at++] = out[s] } else throw Error('This TIFF is damaged.')
    if (prev >= 0 && next < 4096) { start[next] = prev; len[next] = from - prev + 1; next++ } prev = from; width = next >= 2047 ? 12 : next >= 1023 ? 11 : next >= 511 ? 10 : 9
  } return out
}
function packbits(src, size) { const out = new Uint8Array(size); let i = 0, at = 0; while (i < src.length && at < size) { const n = (src[i++] << 24) >> 24; if (n >= 0) { for (let k = 0; k <= n && at < size; k++) out[at++] = src[i++] } else if (n !== -128) { const v = src[i++]; for (let k = 0; k <= -n && at < size; k++) out[at++] = v } } return out }

/* how big one dot is, from what the program that wrote it left in the file */
export function dotSize({ text = '', xres, unit, sem = '', count = {} }) {
  let m = /PhysicalSizeX="([\d.eE+-]+)"/.exec(text); if (m) return norm(+m[1], /PhysicalSizeXUnit="([^"]+)"/.exec(text)?.[1] || 'µm')
  if (/^ImageJ=/m.test(text) && xres) { const u = /^unit=(.+)$/m.exec(text)?.[1]?.replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).trim(); if (u && !/^(pixel|inch|cm)/i.test(u)) return norm(1 / xres, u); if (u && /^cm/i.test(u)) return norm(1e4 / xres, 'µm') }
  m = /PixelWidth\s*=\s*([\d.eE+-]+)/.exec(sem); if (m && +m[1] > 0 && +m[1] < 1e-2) return norm(+m[1] * 1e9, 'nm'); m = /(?:Image )?Pixel Size\s*=\s*([\d.]+)\s*(nm|µm|um|pm)/i.exec(sem.replace(/\xb5/g, 'µ')); if (m) return norm(+m[1], m[2]); void unit; void count; return null
}
export function norm(v, u) { u = u.replace(/^(micron|microns|um|μm|µm|micrometer|micrometre)$/i, 'µm').replace(/^(nanometers?|nm)$/i, 'nm').replace(/^(millimeters?|mm)$/i, 'mm').replace(/^(Å|angstroms?|A)$/, 'Å'); return v > 0 && Number.isFinite(v) && u ? { size: v, unit: u } : null }

/* every picture in the file: what it is, and a way to read its dots when they are needed */
export function tiff(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), le = bytes[0] === 0x49, big = d.getUint16(2, le) === 43, u16 = (o) => d.getUint16(o, le), u32 = (o) => d.getUint32(o, le), u64 = (o) => Number(d.getBigUint64(o, le)), ptr = (o) => (big ? u64(o) : u32(o))
  const one = (t, o) => (t === 3 ? u16(o) : t === 4 || t === 13 ? u32(o) : t === 16 || t === 18 ? u64(o) : t === 5 ? u32(o) / (u32(o + 4) || 1) : t === 12 ? d.getFloat64(o, le) : t === 11 ? d.getFloat32(o, le) : bytes[o]), pages = []; let at = big ? u64(8) : u32(4); const been = new Set()
  while (at && at < bytes.length && !been.has(at) && pages.length < 4000) { been.add(at); const n = big ? u64(at) : u16(at), T = {}; let o = at + (big ? 8 : 2)
    for (let i = 0; i < n; i++, o += big ? 20 : 12) { const tag = u16(o), t = u16(o + 2), c = ptr(o + 4), z = (SIZE[t] || 1) * c, at = big ? (z <= 8 ? o + 12 : u64(o + 12)) : z <= 4 ? o + 8 : u32(o + 8); if (at + z > bytes.length || c > 5e6) continue; T[tag] = t === 2 || t === 7 || (t === 1 && c > 64) ? new TextDecoder('latin1').decode(bytes.subarray(at, at + Math.min(z, 4e6))) : Array.from({ length: c }, (_, k) => one(t, at + k * SIZE[t])) }
    at = ptr(o); if (T[256] && T[257] && !((T[254]?.[0] || 0) & 1)) pages.push(T) }
  if (!pages.length) throw sorry('No picture was found in that TIFF.')
  const F = pages[0], raw = F[270] || '', text = /[\x80-\xff]/.test(raw) ? (() => { try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))) } catch { return raw } })() : raw, px = dotSize({ text, xres: F[282]?.[0], unit: F[296]?.[0], sem: [F[34118], F[34680], F[34682]].filter((x) => typeof x === 'string').join('\n') })
  /* big ImageJ stacks have one entry and the rest of the pictures straight after it */
  const many = /^images=(\d+)/m.exec(text)?.[1] | 0; let all = pages.map((T) => ({ T, shift: 0 })); if (pages.length === 1 && many > 1 && (F[259]?.[0] || 1) === 1) { const len = (F[279] || []).reduce((a, b) => a + b, 0); if (F[273][0] + len * many <= bytes.length + 8) all = Array.from({ length: many }, (_, i) => ({ T: F, shift: i * len })) }
  const channels = Math.min(8, +(/^channels=(\d+)/m.exec(text)?.[1] || /SizeC="(\d+)"/.exec(text)?.[1] || 1))
  return { px, channels: all.length >= channels ? channels : 1, pages: all.map(({ T, shift }) => ({ w: T[256][0], h: T[257][0], bits: T[258]?.[0] || 1, kinds: T[277]?.[0] || 1, read: () => read(T, shift) })) }

  function read(T, shift) {
    const w = T[256][0], h = T[257][0], bits = T[258]?.[0] || 1, n = T[277]?.[0] || 1, pack = T[259]?.[0] || 1, pre = T[317]?.[0] || 1, form = T[339]?.[0] || 1, split = T[284]?.[0] === 2, ph = T[262]?.[0] ?? 1
    if (NO[pack] || ![1, 5, 8, 32946, 32773].includes(pack)) throw sorry(`That TIFF is packed as ${NO[pack] || 'number ' + pack}, which Slidewren cannot read.`); if (![1, 4, 8, 12, 16, 32, 64].includes(bits)) throw sorry(`That TIFF has ${bits} bits to a dot, which Slidewren cannot read.`); if (ph === 5 || ph === 6 || ph === 8) throw sorry('That TIFF is in printing colours.'); if (w * h > 1.5e8) throw sorry('That picture is too large to open in a browser.')
    const by = bits / 8, tiled = !!T[322], tw = tiled ? T[322][0] : w, th = tiled ? T[323][0] : T[278]?.[0] || h, off = T[324] || T[273], cnt = T[325] || T[279] || [bytes.length - off[0]], per = split ? 1 : n, cols = Math.ceil(w / tw), rows = Math.ceil(h / Math.min(th, h)), out = form === 3 ? new Float32Array(w * h * n) : bits > 16 ? new Float64Array(w * h * n) : bits > 8 ? new Uint16Array(w * h * n) : new Uint8Array(w * h * n), H = Math.min(th, tiled ? th : h)
    for (let k = 0; k < off.length; k++) {
      const plane = split ? Math.floor(k / (cols * rows)) : 0, i = split ? k % (cols * rows) : k, x0 = (i % cols) * tw, y0 = Math.floor(i / cols) * H, hh = tiled ? H : Math.min(H, h - y0); if (hh <= 0 || plane >= n) continue; const line = Math.ceil((tw * per * bits) / 8), size = line * hh, from = off[k] + shift; let b = bytes.subarray(from, from + (cnt[k] || size))
      b = pack === 5 ? lzw(b, size) : pack === 32773 ? packbits(b, size) : pack === 1 ? b : unzlibSync(b); if (pre === 2 || pre === 3) b = b === undefined ? b : b.slice(0, size); if (b.length < size) { const z = new Uint8Array(size); z.set(b); b = z }
      if (pre === 3) { for (let y = 0; y < hh; y++) { const L = b.subarray(y * line, (y + 1) * line); for (let q = per; q < line; q++) L[q] = (L[q] + L[q - per]) & 255; const t = L.slice(), m = tw * per; for (let q = 0; q < m; q++) for (let z = 0; z < by; z++) L[q * by + (le ? by - 1 - z : z)] = t[z * m + q] } }
      const v = new DataView(b.buffer, b.byteOffset, b.byteLength), get = form === 3 ? (bits === 64 ? (o) => v.getFloat64(o, le) : bits === 32 ? (o) => v.getFloat32(o, le) : (o) => half(v.getUint16(o, le))) : form === 2 ? (bits === 32 ? (o) => v.getInt32(o, le) : bits === 16 ? (o) => v.getInt16(o, le) + 32768 : (o) => v.getInt8(o) + 128) : bits === 32 ? (o) => v.getUint32(o, le) : bits === 16 ? (o) => v.getUint16(o, le) : (o) => b[o]
      for (let y = 0; y < hh; y++) { if (y0 + y >= h) break; const prev = new Float64Array(per); for (let x = 0; x < tw; x++) for (let c = 0; c < per; c++) { let a; const q = x * per + c; if (bits < 8) { const s = q * bits, B = b[y * line + (s >> 3)]; a = (B >> (8 - bits - (s & 7))) & ((1 << bits) - 1) } else if (bits === 12) { const s = q * 12, p = y * line + (s >> 3); a = s & 7 ? ((b[p] & 15) << 8) | b[p + 1] : (b[p] << 4) | (b[p + 1] >> 4) } else a = get(y * line + q * by); if (pre === 2) { a = bits === 8 ? (prev[c] + a) & 255 : bits === 16 ? (prev[c] + a) & 65535 : prev[c] + a; prev[c] = a } if (x0 + x < w) out[((y0 + y) * w + x0 + x) * n + (split ? plane : c)] = a } }
    }
    /* a colour table becomes real colours */
    if (ph === 3 && T[320]) { const m = T[320], z = m.length / 3, rgb = new Uint8Array(w * h * 3); for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = m[out[i * n] + c * z] >> 8; return { w, h, n: 3, data: rgb, max: 255 } }
    const top = form === 3 ? 0 : bits > 16 ? 2 ** bits - 1 : bits >= 8 && bits !== 12 ? 2 ** bits - 1 : 2 ** bits - 1; return { w, h, n, data: out, max: top, white: ph === 0 }
  }
}
const half = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * 2 ** -14 * (f / 1024) : e === 31 ? (f ? NaN : s * Infinity) : s * 2 ** (e - 15) * (1 + f / 1024) }

/* the darkest and lightest that matter: a few stray dots at either end are left out */
export function range(p, all = false) { const D = p.data, n = p.n >= 3 ? 3 : 1, step = Math.max(1, Math.floor((p.w * p.h) / 4e5)), S = []; for (let i = 0; i < p.w * p.h; i += step) for (let c = 0; c < n; c++) { const v = D[i * p.n + c]; if (Number.isFinite(v)) S.push(v) } if (!S.length) return [0, 1]; const a = Float64Array.from(S).sort(), q = all ? 0 : 0.0035, lo = a[Math.floor(q * (a.length - 1))], hi = a[Math.ceil((1 - q) * (a.length - 1))]; return hi > lo ? [lo, hi] : [a[0], a.at(-1) > a[0] ? a.at(-1) : a[0] + 1] }
export function bars(p, lo, hi, n = 64) { const B = new Array(n).fill(0), k = p.n >= 3 ? 3 : 1, step = Math.max(1, Math.floor((p.w * p.h) / 1e5)); for (let i = 0; i < p.w * p.h; i += step) for (let c = 0; c < k; c++) { const v = p.data[i * p.n + c], j = Math.floor(((v - lo) / (hi - lo || 1)) * n); B[Math.max(0, Math.min(n - 1, j))]++ } const m = Math.max(...B); return B.map((x) => x / (m || 1)) }
/* one or more channels, each with its own range and colour, added together as light. The same straight line for every dot */
export function paint(L, out) { const { w, h } = L[0].p; for (const { p, lo, hi, tint = [255, 255, 255], flip } of L) { const k = 1 / (hi - lo || 1), D = p.data, turn = !!flip !== !!p.white; for (let i = 0; i < w * h; i++) { for (let c = 0; c < 3; c++) { let v = (D[i * p.n + (p.n >= 3 ? c : 0)] - lo) * k; v = v < 0 || !(v === v) ? 0 : v > 1 ? 1 : v; if (turn) v = 1 - v; out[i * 4 + c] = Math.min(255, out[i * 4 + c] + v * tint[c]) } } } for (let i = 0; i < w * h; i++) out[i * 4 + 3] = 255; return out }
/* a round length that takes about a fifth of the width */
export const niceBar = (w) => { const t = w * 0.2, p = 10 ** Math.floor(Math.log10(t)), m = t / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p }
/* 0.05 mm reads better as 50 µm */
export function tell(v, u) { const L = ['Å', 'nm', 'µm', 'mm', 'cm', 'm'], F = { nm: 1e-9, µm: 1e-6, mm: 1e-3 }; if (F[u]) { const m = v * F[u]; for (const k of ['mm', 'µm', 'nm']) if (m >= F[k] * 0.9999 || k === 'nm') return `${+(m / F[k]).toPrecision(4)} ${k}` } void L; return `${+v.toPrecision(4)} ${u}` }
