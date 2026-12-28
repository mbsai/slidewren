// "Start from a file": a paper, a report or older slides become notes for the AI, with their tables and pictures ready to be put on slides.
// With the launcher, Docling reads the file on this computer (src/parser.mjs). Without it, the page reads PDFs with a text of their own, Markdown, text and CSV.
import { relayed, PASS } from './service.mjs'
import { load, SAFE } from './pdf.js'
import { sheet } from './sheet.mjs'
import { isTiff, tiff, range, paint } from './tiff.mjs'
import { readPaper, trimmed, small, packed } from './paper.js'
import { SCHEMA } from './skills.mjs'
import { gather, unfold } from './doc.mjs'
import { faulty } from './twice.mjs'
import { raised, lift, spelled, accents, marked } from './levels.mjs'
export const READS = '.pdf,.docx,.docm,.pptx,.ppsx,.xlsx,.xlsm,.html,.htm,.md,.markdown,.txt,.csv,.tsv,.epub,.odt,.odp,.ods,.tex,.rtf,.jpg,.jpeg,.png,.tif,.tiff,.webp'
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })
const image = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url })

async function asked(file, tell, signal) {
  const r = await fetch('/read', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-Forma-Name': encodeURIComponent(file.name), ...PASS }, body: file, signal }); if (!r.ok) throw Error('old')
  const d = r.body.getReader(), T = new TextDecoder(); let rest = '', doc = null; for (;;) { const { value, done } = await d.read(); rest += done ? T.decode() : T.decode(value, { stream: true }); const L = rest.split('\n'); rest = L.pop(); for (const l of L) { if (!l.trim()) continue; const m = JSON.parse(l); if (m.error) throw Error(m.error); if (m.step) tell(m.step); if (m.doc) doc = m.doc } if (done) break }
  if (!doc) throw Error('The reader stopped without an answer. Try again.'); return doc
}
/* A figure of several drawings is sometimes found only in part. It grows over what is drawn beside it, up to words, tables and other figures. */
function grown(b, c, K, walls, [W, H]) {
  const D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, ink = (x, y) => { const i = (y * c.width + x) * 4; return D[i] < 215 || D[i + 1] < 215 || D[i + 2] < 215 }, over = (a, a1, q, q1) => Math.min(a1, q1) - Math.max(a, q)
  let [x0, y0, x1, y1] = [b.x, b.y, b.x + b.w, b.y + b.h]; const V = walls.filter((w) => over(x0, x1, w.x, w.x + w.w) < w.w * 0.6 || over(y0, y1, w.y, w.y + w.h) < w.h * 0.6)
  const go = (dir) => { const up = dir === 'up' || dir === 'left', tall = dir === 'up' || dir === 'down', at = up ? (tall ? y0 : x0) : tall ? y1 : x1, [p, p1] = tall ? [x0, x1] : [y0, y1]
    let end = up ? 24 : (tall ? H : W) - 24; for (const w of V) { const [q, q1, r, r1] = tall ? [w.x, w.x + w.w, w.y, w.y + w.h] : [w.y, w.y + w.h, w.x, w.x + w.w]; if (over(p, p1, q, q1) < 3) continue; if (up && r1 <= at + 6) end = Math.max(end, r1 + 1); if (!up && r >= at - 6) end = Math.min(end, r - 1) }
    const full = (k) => { for (let i = Math.max(0, Math.round(p * K)); i < p1 * K; i += 2) if (tall ? ink(i, k) : ink(k, i)) return true; return false }, step = up ? -1 : 1, most = tall ? 40 : 22; let best = at, gap = 0, run = 0
    for (let k = Math.round(at * K); up ? k > end * K : k < end * K; k += step) { if (k < 0 || k >= (tall ? c.height : c.width)) break; if (full(k)) { gap = 0; run++; if (run > 4 * K || Math.abs(k / K - best) < 3) best = k / K } else { gap++; if (gap > most * K) break; if (gap > 3 * K) run = 0 } }
    if (tall) up ? (y0 = Math.min(y0, best)) : (y1 = Math.max(y1, best)); else up ? (x0 = Math.min(x0, best)) : (x1 = Math.max(x1, best)) }
  for (const d of ['up', 'down', 'left', 'right']) go(d); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
}
/* every table, figure and equation of a PDF as a sharp picture of its place on the page */
async function cut(doc, buf, tell) {
  const L = doc.found.filter((f) => f.box && f.page), hits = [], P = await load(), task = P.getDocument({ data: new Uint8Array(buf), ...SAFE }), pdf = await task.promise, K = 3
  const letters = async (page) => (await page.getTextContent()).items.filter((i) => i.str?.trim() && Math.abs(i.transform[1]) < 0.01).map((i) => ({ s: i.str, x: i.transform[4] - page.view[0], y: page.view[3] - i.transform[5], size: Math.hypot(i.transform[2], i.transform[3]), w: i.width }))
  try { for (let n = 1; n <= Math.min(pdf.numPages, 60); n++) {
    const page = await pdf.getPage(n), marks = await letters(page); hits.push(...raised(marks)); if (!L.some((f) => f.page === n)) continue
    tell(`Taking the figures from page ${n}…`); const v = page.getViewport({ scale: K }), c = canvas(v.width, v.height); await page.render({ canvas: null, canvasContext: c.getContext('2d', { willReadFrequently: true }), viewport: v, background: '#ffffff' }).promise
    const items = (await page.getTextContent()).items.filter((i) => i.str?.trim()), said = items.map((i) => i.str).join(' '), place = (i) => [i.transform[4] - page.view[0], page.view[3] - i.transform[5]]
    for (const f of L.filter((f) => f.page === n)) { if (f.kind === 'figure' && doc.walls?.[n]) f.box = grown(f.box, c, K, [...doc.walls[n], ...L.filter((o) => o !== f && o.page === n).map((o) => o.box)].filter(Boolean), [page.view[2] - page.view[0], page.view[3] - page.view[1]]); const p = 3, o = trimmed(c, [(f.box.x - p) * K, (f.box.y - p) * K, (f.box.w + 2 * p) * K, (f.box.h + 2 * p) * K]); if (o) { f.url = packed(o); f.small = small(o, SCHEMA.test(`${f.name} ${f.text || ''}`) ? 1568 : 900); f.w = o.width; f.h = o.height }
      /* where the letters of its panels are printed, in percent */
      if (o && f.kind === 'figure') f.letters = marks.map((m) => [/^\(?([a-lA-L])[).]?$/.exec(m.s.trim())?.[1], ((m.x + m.w / 2) * K - o.from[0]) / o.width * 100, ((m.y - m.size * 0.35) * K - o.from[1]) / o.height * 100]).filter(([c, x, y]) => c && x > -1 && x < 101 && y > -1 && y < 101).map(([c, x, y]) => ({ c, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }))
      /* a table in a frame, under a drawing that belongs to it: its title stands at the top of the frame */
      if (f.kind === 'table' && /^Table on page/.test(f.name)) { const b = f.box, H = marks.filter((m) => /^\s*Table/.test(m.s) && m.y > b.y - 190 && m.y < b.y + 24 && m.x > b.x - 30 && m.x < b.x + b.w).sort((p, q) => q.y - p.y)[0], l = H && marks.filter((m) => Math.abs(m.y - H.y) < 4 && m.x >= H.x - 1 && m.size > H.size * 0.8).sort((p, q) => p.x - q.x), t = l && l.reduce((a, m, i) => a + (i && m.x - l[i - 1].x - l[i - 1].w > m.size * 0.15 && !/\s$/.test(a) ? ' ' : '') + m.s, '').replace(/\s+/g, ' ').trim(), no = /^Table\s*(\d+|[IVX]+)\b/.exec(t || '')
        if (no && !doc.found.some((x) => x.name === `Table ${no[1]}`)) { const was = f.name; f.name = `Table ${no[1]}`; f.text ||= t; doc.body = doc.body.replace(`[${was} stands here`, () => `[${f.name} stands here: ${t}`) } }
      if (f.kind === 'equation') { const t = spelled(marks, f.box); if (t && t.length < 300) { f.text ||= t; doc.body = doc.body.replace(`[${f.name}]`, () => `[${f.name}: ${t}]`) } }
      /* a table whose numbers are not among the words of the page is a picture there: it could be read only once */
      if (f.kind === 'table') { const N = f.rows.flat().join(' ').match(/\d+(?:\.\d+)?/g) || []; if (N.length > 3 && N.filter((x) => said.includes(x)).length < N.length * 0.4) f.seen = true
        /* the lines of the first column, to take rows apart that were read as one */
        const b = f.box, M = items.map((i) => [...place(i), i.str]).filter(([x, y]) => x > b.x - 4 && x < b.x + b.w * 0.4 && y > b.y - 2 && y < b.y + b.h + 4).sort((p, q) => p[1] - q[1] || p[0] - q[0]), rows = []; for (const m of M) { const l = rows.at(-1); if (l && Math.abs(l.y - m[1]) < 3.5) l.t.push(m); else rows.push({ y: m[1], t: [m] }) }
        unfold(f, rows.map((l) => { const t = l.t.sort((p, q) => p[0] - q[0]), first = t.filter((m) => m[0] < b.x + b.w * 0.3); return first.map((m) => m[2]).join('').trim() }).filter(Boolean))
        /* N with a small S below is not NS, and the small b after a heading points to a note */
        const M2 = marked(marks, b); f.forms = M2.forms; for (const r of f.rows) r.forEach((c, k) => (r[k] = M2.plain(c))) } }
    c.width = 0 }
  /* powers and small fractions that the reader wrote flat */
  const put = (t) => (t ? lift(t, hits) : t); doc.body = put(doc.body); doc.title = put(doc.title); for (const f of doc.found) { if (f.kind !== 'equation') f.text = put(f.text); if (f.rows) f.rows = f.rows.map((r) => r.map(put)) }
  } finally { task.destroy() }
}
/* a part of a figure, in percent. The AI only sees roughly where a panel ends, so each edge moves to the emptiest line near it */
export async function part(url, [l, t, r, b]) {
  const i = await image(url), W = i.naturalWidth, H = i.naturalHeight, c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(i, 0, 0); const D = g.getImageData(0, 0, W, H).data, dark = (x, y) => { const k = (y * W + x) * 4; return D[k] < 225 || D[k + 1] < 225 || D[k + 2] < 225 }
  const edge = (at, tall, lo, hi) => { const N = tall ? H : W; if (at <= 1.5) return 0; if (at >= 98.5) return N; const mid = (at / 100) * N, far = N * 0.045; let best = mid, low = Infinity; for (let k = Math.max(1, Math.round(mid - far)); k <= Math.min(N - 2, mid + far); k++) { let n = 0; for (let j = Math.round(lo); j < hi; j += 2) for (const q of [k - 1, k, k + 1]) if (tall ? dark(j, q) : dark(q, j)) n++; const s = n + Math.abs(k - mid) / far; if (s < low) { low = s; best = k } } return best }
  let y0 = edge(t, true, 0, W), y1 = edge(b, true, 0, W), x0 = edge(l, false, y0, y1), x1 = edge(r, false, y0, y1)
  /* a line around the whole figure is not part of the panel */
  const full = (k, tall) => { const [p, q] = tall ? [x0, x1] : [y0, y1]; let n = 0, all = 0; for (let j = Math.round(p) + 4; j < q - 4; j += 3) { all++; if (tall ? dark(j, k) : dark(k, j)) n++ } return all && n / all > 0.85 }, w = (x1 - x0) * 0.03, h = (y1 - y0) * 0.03
  for (let k = Math.round(x0), z = x0 + w; k < z; k++) if (full(k, false)) x0 = k + 2; for (let k = Math.round(x1) - 1, z = x1 - w; k > z; k--) if (full(k, false)) x1 = k - 1; for (let k = Math.round(y0), z = y0 + h; k < z; k++) if (full(k, true)) y0 = k + 2; for (let k = Math.round(y1) - 1, z = y1 - h; k > z; k--) if (full(k, true)) y1 = k - 1
  const o = trimmed(c, [x0, y0, x1 - x0, y1 - y0]); return o && o.width > 60 && o.height > 40 ? packed(o) : url
}
/* a file → { name, title, body, refs, found, read, pages } */
/* a photo of a page, upright, as a PDF. A TIFF can hold several pages */
async function photographed(file) {
  const L = [], add = async (c) => L.push({ jpg: new Uint8Array(await (await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.92))).arrayBuffer()), w: c.width, h: c.height })
  try {
    const b = new Uint8Array(await file.arrayBuffer())
    if (isTiff(b)) for (const p of tiff(b).pages.slice(0, 60)) { const c = canvas(p.w, p.h), [lo, hi] = range(p), d = new ImageData(p.w, p.h); paint([{ p, lo, hi }], d.data); c.getContext('2d').putImageData(d, 0, 0); await add(c) }
    else { const u = URL.createObjectURL(file); try { const i = await image(u), k = Math.min(1, 5000 / Math.max(i.naturalWidth, i.naturalHeight)), c = canvas(i.naturalWidth * k, i.naturalHeight * k), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); await add(c) } finally { URL.revokeObjectURL(u) } }
  } catch { throw Error('This picture could not be opened. Save it as JPEG, PNG or PDF, then try again.') }
  return new File([sheet(L)], file.name.replace(/\.\w+$/, '') + '.pdf', { type: 'application/pdf' })
}
export async function readFile(file, tell = () => {}, signal) {
  if (/\.(jpe?g|png|webp|tiff?)$/i.test(file.name) && relayed) { const d = await readFile(await photographed(file), tell, signal); d.name = file.name; return d }
  const kind = /\.([a-z0-9]+)$/i.exec(file.name)?.[1].toLowerCase() || '', pdf = kind === 'pdf', buf = await file.arrayBuffer(); let raw = null
  if (relayed) try { raw = await asked(file, tell, signal) } catch (e) { if (signal?.aborted) throw Error('Stopped.'); if (!/^(none|old)$/.test(e.message)) throw e }
  let doc
  if (raw) { if (pdf) for (const o of raw.out) { if (o.text) o.text = accents(o.text); if (o.rows) o.rows = o.rows.map((r) => r.map(accents)) } doc = gather(raw, file.name); if (pdf) await cut(doc, buf.slice(0), tell); else for (const f of doc.found) if (f.url) { try { const i = await image(f.url), c = canvas(i.naturalWidth, i.naturalHeight), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); f.small = small(c); f.w = c.width; f.h = c.height } catch { f.url = '' } } }
  else if (pdf) {
    const R = await readPaper(buf, { progress: (n, N) => tell(`Reading page ${n} of ${N}…`) }); if (R.scans.length > R.pages / 2) throw Error('The pages of this PDF are pictures (a scan). To read those, start Slidewren with its launcher and the folder "parser" beside it.')
    const wrong = faulty(R.text + '\n' + R.found.flatMap((f) => f.rows || []).flat().join('  ')); let T = 0, F = 0, E = 0
    doc = { name: file.name, title: R.title, body: R.text, refs: R.refs.split('\n').filter((l) => l.trim()).length, pages: R.pages, read: { pdf: true, light: true, wrong }, found: R.found.filter((f) => f.url).map((f) => { const table = f.kind === 'table', n = table ? ++T : f.kind === 'figure' ? ++F : ++E; if (!table) return { ...f, no: n, page: f.page + 1 }; const rows = f.rows?.length ? f.rows.map((r) => Array.from({ length: Math.max(...f.rows.map((x) => x.length)) }, (_, k) => r[k] || '')) : [['', '']], sure = f.sure && !wrong && f.rows?.length > 1; return { ...f, no: n, page: f.page + 1, rows, sure, doubt: new Set(sure ? [] : rows.flatMap((r, i) => r.map((_, k) => `${i},${k}`))) } }) }
  } else if (/^(md|markdown|txt|text|csv|tsv)$/.test(kind)) {
    const t = new TextDecoder().decode(buf); if (/^[ct]sv$/.test(kind)) { const rows = grid(t, kind === 'tsv' ? '\t' : ''); doc = { name: file.name, title: file.name.replace(/\.\w+$/, ''), body: '[Table 1 stands here]', refs: 0, pages: 0, read: {}, found: rows.length > 1 ? [{ kind: 'table', no: 1, name: 'Table 1', text: '', rows, doubt: new Set(), sure: true, why: [] }] : [] } } else doc = { name: file.name, title: /^#\s+(.+)/m.exec(t)?.[1] || file.name.replace(/\.\w+$/, ''), body: t.trim(), refs: 0, pages: 0, read: {}, found: [] }
  } else throw Error(relayed ? 'The reader for this kind of file is missing: the folder "parser" beside Slidewren. PDF, Markdown, text and CSV work without it.' : 'Opened as a page, Slidewren reads PDF, Markdown, text and CSV here. For Word, PowerPoint, Excel and scans, start it with its launcher.')
  if (doc.body.length < 40 && !doc.found.length) throw Error('No words, tables or pictures were found in this file.')
  doc.scan = pdf && !!raw && doc.found.some((f) => f.seen); return doc
}
/* cells with commas, semicolons or tabs, quoted or not */
export function grid(t, by = '') { const d = by || [',', ';', '\t'].map((c) => [t.split('\n')[0].split(c).length, c]).sort((a, b) => b[0] - a[0])[0][1], rows = [[]]; let c = '', q = false; const put = () => { rows.at(-1).push(c.trim()); c = '' }; for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++ } else q = false } else c += x } else if (x === '"' && !c.trim()) q = true; else if (x === d) put(); else if (x === '\n') { put(); rows.push([]) } else if (x !== '\r') c += x } put(); const L = rows.filter((r) => r.some(Boolean)), w = Math.max(0, ...L.map((r) => r.length)); return L.map((r) => Array.from({ length: w }, (_, k) => r[k] || '')) }
if (typeof window !== 'undefined' && window.Forma) window.Forma.readFile = readFile
