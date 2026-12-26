// A document becomes notes for the AI: its text in reading order, and its figures, tables and equations as things that can be put on a slide exactly as they are.
import { load, SAFE } from './pdf.js'
import { read } from './layout.mjs'
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })
/* long level lines and stripes: the frame of a table */
function ruled(D, W, H, Z) {
  const out = []; for (let y = 1; y < H - 1; y++) { let a = -1, miss = 0; const end = (x) => { if (a >= 0 && x - a > 40 * Z) { const p = out.at(-1); if (!(p && Math.abs(p.y * Z - y) < 2.5 && Math.abs(p.x0 * Z - a) < 6)) out.push({ x0: a / Z, x1: x / Z, y: y / Z }) } a = -1 }; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, u = i - W * 4, on = Math.abs(D[i] - D[u]) + Math.abs(D[i + 1] - D[u + 1]) + Math.abs(D[i + 2] - D[u + 2]) > 36; if (on) { if (a < 0) a = x; miss = 0 } else if (a >= 0 && ++miss > 3) { end(x - miss); miss = 0 } } end(W) } return out
}
/* the empty paper round a picture is cut away. pad: what stays */
export function trimmed(c, [x, y, w, h], pad = 6) {
  x = Math.max(0, Math.floor(x)); y = Math.max(0, Math.floor(y)); w = Math.min(c.width - x, Math.ceil(w)); h = Math.min(c.height - y, Math.ceil(h)); if (w < 8 || h < 8) return null; const D = c.getContext('2d').getImageData(x, y, w, h).data, R = new Int32Array(h), C = new Int32Array(w); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4; if (D[k] < 243 || D[k + 1] < 243 || D[k + 2] < 243) { R[j]++; C[i]++ } }
  let a = 0, b = w - 1, t = 0, u = h - 1; while (a < b && C[a] < 1) a++; while (b > a && C[b] < 1) b--; while (t < u && R[t] < 1) t++; while (u > t && R[u] < 1) u--; if (b - a < 12 || u - t < 8) return null
  const o = canvas(b - a + 1 + 2 * pad, u - t + 1 + 2 * pad), g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, x + a, y + t, b - a + 1, u - t + 1, pad, pad, b - a + 1, u - t + 1); o.from = [x + a - pad, y + t - pad]; return o
}
export const small = (c, most = 900) => { const k = Math.min(1, most / Math.max(c.width, c.height)); if (k === 1) return c.toDataURL('image/jpeg', 0.85); const o = canvas(c.width * k, c.height * k), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', 0.85) }
/* drawn lines stay sharp as PNG; photos are far smaller as JPEG */
export const packed = (c) => { const p = c.toDataURL('image/png'); if (p.length < 500e3) return p; const j = c.toDataURL('image/jpeg', 0.92); return j.length < p.length * 0.6 ? j : p }

/* Every letter with its place, read from the orders that draw the page. The ready-made list of words of pdf.js joins cells that stand apart. */
export function letters(P, page, ops, base) {
  const O = P.OPS, mul = P.Util.transform, out = []; let ctm = [1, 0, 0, 1, 0, 0], T = [1, 0, 0, 1, 0, 0], lm = T, st = { cs: 0, ws: 0, hs: 1, lead: 0, rise: 0, mode: 0, font: null, size: 1 }; const stack = []
  const push = () => stack.push([ctm, { ...st }]), pop = () => { const s = stack.pop(); if (s) [ctm, st] = [s[0], { ...s[1] }] }, move = (x, y) => (T = lm = mul(lm, [1, 0, 0, 1, x, y]))
  const show = (G) => { const F = st.font; if (!F || !Array.isArray(G)) return; const k = (F.fontMatrix?.[0] || 0.001) * st.size, dir = st.size < 0 ? -1 : 1; let x = 0; for (const g of G) { if (typeof g === 'number') { x -= (g * st.size) / 1000; continue } if (!g) continue; const w = (g.width || 0) * k, m = mul(base, mul(ctm, mul(T, [st.hs, 0, 0, 1, x * st.hs, st.rise]))), h = Math.hypot(m[2], m[3]) * Math.abs(st.size); out.push({ c: g.unicode ?? '', x: m[4], y: m[5], w: Math.abs(w * m[0]), size: h, turn: Math.atan2(m[1] * dir, m[0] * dir), f: F, mode: st.mode, sp: g.isSpace }); x += w + st.cs + (g.isSpace ? st.ws : 0) } T = mul(T, [1, 0, 0, 1, x * st.hs, 0]) }
  ops.fnArray.forEach((f, i) => { const a = ops.argsArray[i] || []
    if (f === O.save) push(); else if (f === O.restore) pop(); else if (f === O.transform) ctm = mul(ctm, a); else if (f === O.paintFormXObjectBegin) { push(); if (a[0]) ctm = mul(ctm, a[0]) } else if (f === O.paintFormXObjectEnd) pop(); else if (f === O.beginText) T = lm = [1, 0, 0, 1, 0, 0]
    else if (f === O.setCharSpacing) st.cs = a[0]; else if (f === O.setWordSpacing) st.ws = a[0]; else if (f === O.setHScale) st.hs = a[0] / 100; else if (f === O.setLeading) st.lead = -a[0]; else if (f === O.setTextRise) st.rise = a[0]; else if (f === O.setTextRenderingMode) st.mode = a[0]
    else if (f === O.setFont) { try { st.font = page.commonObjs.get(a[0]) } catch { st.font = null } st.size = a[1] } else if (f === O.setGState) { for (const [k, v] of a[0] || []) if (k === 'Font') { try { st.font = page.commonObjs.get(v[0]) } catch {} st.size = v[1] } }
    else if (f === O.setTextMatrix) T = lm = [...(a.length === 1 ? a[0] : a)]; else if (f === O.moveText) move(a[0], a[1]); else if (f === O.setLeadingMoveText) { st.lead = a[1]; move(a[0], a[1]) } else if (f === O.nextLine) move(0, st.lead); else if (f === O.showText || f === O.showSpacedText) show(a[0]); else if (f === O.nextLineShowText) { move(0, st.lead); show(a[0]) } else if (f === O.nextLineSetSpacingShowText) { st.ws = a[0]; st.cs = a[1]; move(0, st.lead); show(a[2]) } })
  return out
}
/* Some publishers draw − < > ± with fonts that call them 2 , . 6. What is printed counts, not what the file says. */
const PI = { 1: '+', 2: '−', 3: '×', 4: '÷', 5: '=', 6: '±', 7: '°', 9: '′', ',': '<', '.': '>', '#': '≤', $: '≥', '<': '≈', '&': '≈' }
/* letters → words */
function wordsFrom(G, look) {
  const by = new Map(); for (const g of G) { const n = g.f.name || ''; if (!by.has(n)) by.set(n, new Map()); if (!g.sp && g.c.trim()) by.get(n).set(g.c, (by.get(n).get(g.c) || 0) + 1) }
  const odd = new Set([...by].filter(([n, M]) => M.size && M.size <= 9 && [...M.keys()].every((c) => c in PI) && !/^[A-Z]{6}\+?.*(times|helvet|arial|roman|serif|calibri)/i.test(n)).map(([n]) => n)), out = []; let w = null, mended = 0
  G.forEach((g, i) => {
    if (Math.abs(g.turn) > 0.05 || g.size < 2) { w = null; return } if (g.sp || !g.c.trim()) { if (w) out.push({ t: ' ', w: 0 }); w = null; return } const n = (g.f.name || '').replace(/^[A-Z]{6}\+/, ''); let c = g.c
    if ((odd.has(g.f.name || '') || /mathematicalpi|mathpi|AdvP4C4E|AdvPi\d/i.test(n)) && PI[c]) { /* only if the drawn sign does not look like the letter it is called */ const r = look?.(g); if (!r || (c === '2' || c === '5' ? r.h < g.size * (c === '2' ? 0.25 : 0.4) : c === ',' || c === '.' ? r.h > g.size * 0.3 : r.true !== false)) { c = PI[c]; mended++ } }
    const bold = !!(g.f.bold || g.f.black) || /bold|black|heavy|semibold|demi|[-.]B$/i.test(n), italic = !!g.f.italic || /italic|oblique|slanted/i.test(n)
    if (w && w.font === n && Math.abs(w.y - g.y) < 0.3 && Math.abs(w.size - g.size) < 0.3 && Math.abs(g.x - w.x - w.w) < g.size * 0.14) { w.t += c; w.w = g.x + g.w - w.x } else { w = { t: c, x: g.x, y: g.y, w: g.w, size: g.size, font: n, bold, italic }; out.push(w) } })
  for (const o of out) o.t = o.t.normalize('NFKC').replace(/\u0000/g, '') || ' '; return { out, mended }
}

export async function readPaper(buf, { progress = () => {}, ocr = null, most = 80 } = {}) {
  const P = await load(), task = P.getDocument({ data: new Uint8Array(buf), ...SAFE }); let doc; try { doc = await task.promise } catch (e) { throw Error(/password/i.test(e.name) ? 'It is locked with a password. Save a copy without one.' : 'It is damaged, or not a PDF.') }
  const N = Math.min(doc.numPages, most), pages = [], scans = [], Z = 1.5; let mended = 0
  try {
    for (let n = 1; n <= N; n++) {
      progress(n, N); const page = await doc.getPage(n), view = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: Z }), [w, h] = [view.width, view.height]
      const c = canvas(v.width, v.height), x = c.getContext('2d', { willReadFrequently: true }); x.fillText = x.strokeText = () => {}; await page.render({ canvas: null, canvasContext: x, viewport: v, background: '#ffffff' }).promise; const D = x.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height
      let ink = 0; for (let i = 0; i < D.length; i += 4 * 13) if (D[i] < 200 || D[i + 1] < 200 || D[i + 2] < 200) ink++; ink /= D.length / 52
      /* how the letters are painted: a scan often carries unseen words from an older reading */
      const ops = await page.getOperatorList(), O = P.OPS; let hidden = 0, shown = 0, how = 0; ops.fnArray.forEach((f, i) => { if (f === O.setTextRenderingMode) how = ops.argsArray[i][0]; else if (f === O.showText) how === 3 ? hidden++ : shown++ })
      const fx = canvas(w * 3, h * 3), fg = fx.getContext('2d', { willReadFrequently: true }); await page.render({ canvas: null, canvasContext: fg, viewport: page.getViewport({ scale: 3 }), background: '#ffffff' }).promise
      /* how high a sign is drawn, where nothing else stands above or below it */
      const look = (g) => { const x = Math.floor(g.x * 3), W = Math.ceil(g.w * 3), y = Math.floor((g.y - g.size * 0.85) * 3), H = Math.ceil(g.size * 1.05 * 3); if (W < 2 || x < 0 || y < 0) return null; const d = fg.getImageData(x, y, W, H).data; let a = -1, b = -1, on = 0; for (let j = 0; j < H; j++) { let k = 0; for (let i = 0; i < W; i++) { const q = (j * W + i) * 4; if (d[q] + d[q + 1] + d[q + 2] < 420) k++ } if (k) { if (a < 0) a = j; b = j; on += k } } return on ? { h: (b - a + 1) / 3 } : null }
      const got = wordsFrom(letters(P, page, ops, view.transform), look); let items = got.out; mended += got.mended
      const count = items.reduce((k, i) => k + i.t.trim().length, 0), scan = (count < 30 && ink > 0.004) || (hidden > 0 && hidden > shown * 4)
      if (scan) { const big = fx; if (ocr) { progress(n, N, 'scan'); items = (await ocr(big, { w, h, n })) || items } scans.push({ n, read: !!ocr, small: small(big, 1500) }) }
      const lines = ruled(D, W, H, Z), art = (x0, y0, x1, y1) => { let on = 0, all = 0; for (let y = Math.max(0, Math.round(y0 * Z)); y < Math.min(H, y1 * Z); y++) for (let q = Math.max(0, Math.round(x0 * Z)); q < Math.min(W, x1 * Z); q++) { const i = (y * W + q) * 4; all++; if (D[i] < 225 || D[i + 1] < 225 || D[i + 2] < 225) on++ } return all ? on / all : 0 }
      pages.push({ w, h, items, lines, art: scan ? null : art, scan }); c.width = fx.width = 0
    }
    const R = read(pages); let at = -1, full = null; const K = 3.2
    for (const f of R.found) { if (!f.box) continue; if (f.page !== at) { at = f.page; progress(at + 1, N, 'pictures'); const page = await doc.getPage(at + 1), v = page.getViewport({ scale: K }); full = canvas(v.width, v.height); await page.render({ canvas: null, canvasContext: full.getContext('2d', { willReadFrequently: true }), viewport: v, background: '#ffffff' }).promise } const [a, b, c, d] = f.box.map((n) => n * K), o = trimmed(full, [a, b, c - a, d - b]); if (o) { f.url = packed(o); f.small = small(o); f.w = o.width; f.h = o.height } }
    const info = await doc.getMetadata().catch(() => null), named = info?.info?.Title; return { ...R, title: R.title || (/\s/.test(named || '') ? named : ''), pages: N, cut: doc.numPages - N, scans, mended }
  } finally { task.destroy() }
}
window.Forma.readPaper = readPaper
