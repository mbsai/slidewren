// The lines between the columns and the rows of a table can be pulled, as in a spreadsheet.
import { $, el } from './dom.js'
import { S, on, src, second } from './app.js'
import { safely } from './panel.js'
import { gridOf } from './cells.mjs'
import { walk } from './source.mjs'

let now = null, pull = false, turn = 0, tap = {}
const tableOf = () => { const P = S.picked; if (!P.length || S.mode === 'use' || !S.stage) return 0; const T = P[0].table || (P[0].tag === 'table' && P[0].id); return T && P.every((p) => (p.table || p.id) === T) ? T : 0 }
/* asks the slide where the lines are, then draws them */
async function look() {
  const T = tableOf(), mine = ++turn; if (!T) { now = null; return draw() } if (now && now.id !== T) now = null; draw()
  const r = await S.stage.ask('tableLines', { id: T }).catch(() => null); if (mine !== turn || pull) return; now = r && !r.turned && tableOf() === T ? { ...r, whole: S.picked[0].tag === 'table' } : null; draw()
}
function draw() {
  const m = $('#marks'); m.querySelectorAll('.rule').forEach((x) => x.remove()); if (!now || S.mode === 'use') return
  const k = S.scale, [x, y, w, h] = now.box, put = (kind, i, at) => { const g = el('div.rule.' + kind, { title: kind === 'col' ? 'Pull to make the column wider or narrower. Double-click: all columns the same' : 'Pull to make the row taller. Double-click: as tall as its words', style: kind === 'col' ? { left: at * k + 'px', top: y * k + 'px', height: h * k + 'px' } : { top: at * k + 'px', left: x * k + 'px', width: w * k + 'px' } }); g.dataset.i = i; g.addEventListener('pointerdown', (e) => start(e, g, kind, i, at)); m.prepend(g) }
  /* the outer edges have the handles of the table while the whole of it is picked */
  const whole = S.picked[0]?.tag === 'table'; now.xs.forEach((v, i) => { if (v !== null && (i < now.xs.length - 1 || !whole)) put('col', i, v) }); now.ys.forEach((v, i) => { if (i < now.ys.length - 1 || !whole) put('row', i, v) })
}
function start(e, g, kind, i, at) {
  if (e.button) return; e.preventDefault(); e.stopPropagation(); const N = now, k = S.scale, col = kind === 'col', from = col ? e.clientX : e.clientY, W = widths(N), last = i === N.xs.length - 1, way = col && N.rtl ? -1 : 1
  const lo = col ? N.least - W[i] : N.least - heights(N)[i], hi = col && !last ? W[i + 1] - N.least : Infinity; let d = 0; pull = { g }; g.classList.add('on'); document.body.classList.add('ruling')
  const move = (e) => { d = Math.max(Math.min(lo, 0), Math.min(Math.max(hi, 0), (way * ((col ? e.clientX : e.clientY) - from)) / k)); g.style[col ? 'left' : 'top'] = (at + way * d) * k + 'px' }
  const end = (e) => { removeEventListener('pointermove', move, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); document.body.classList.remove('ruling'); pull = false; g.classList.remove('on'); if (e.type === 'pointercancel') return look(); if (Math.abs(d) < 1) { if (second(e)) return void (tap = {}); const twice = tap.key === kind + i && performance.now() - tap.at < 450; tap = twice ? {} : { key: kind + i, at: performance.now() }; return twice ? (col ? same() : natural(i)) : look() } col ? setCols(N, i, d) : setRows(N, i, d) }
  addEventListener('pointermove', move, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true)
}
/* how wide each column is. Where no cell ends, the width is shared out */
function widths(N) { const n = N.xs.length, [x, , w] = N.box, E = N.xs.map((v) => (v === null ? null : N.rtl ? x + w - v : v - x)); E[n - 1] = w; const out = []; let from = 0, at = 0; for (let i = 0; i < n; i++) if (E[i] !== null) { for (let j = at; j <= i; j++) out[j] = (E[i] - from) / (i - at + 1); from = E[i]; at = i + 1 } return out }
const heights = (N) => N.ys.map((v, i) => v - (i ? N.ys[i - 1] : N.box[1])), r2 = (v) => Math.round(v * 100) / 100, keep = () => S.picked.map((p) => p.id)
/* one width for each column, in percent, on the first cell that is just as wide */
function lay(s, T, W) { const G = gridOf(s, T), sum = W.reduce((a, b) => a + b, 0); for (const c of walk(s.node(T))) if (/^(col|colgroup)$/.test(c.tagName) && /width/.test(s.html(c).split('>')[0])) { s.setStyle(s.node(s.id(c)), { width: null }); s.setAttr(s.node(s.id(c)), 'width', null) } const first = new Map(); for (const q of G.C) if (q.cs === 1 && !first.has(q.x)) first.set(q.x, q.id); for (const q of G.C) s.setStyle(s.node(q.id), { width: first.get(q.x) === q.id && q.cs === 1 ? r2((W[q.x] / sum) * 100) + '%' : null }) }
function setCols(N, i, d) {
  const W = widths(N), last = i === W.length - 1; W[i] += d; if (!last) W[i + 1] -= d
  return safely('Column width', (s) => { lay(s, N.id, W); if (last || !N.wide) s.setStyle(s.node(N.id), { width: r2((N.box[2] + (last ? d : 0)) / N.z) + 'px', ...(last ? { 'max-width': 'none' } : {}) }) }, { keep: keep() })
}
/* a table with a height of its own would share it out anew: then every row keeps the height it has */
function setRows(N, i, d) { const H = heights(N); H[i] += d; return safely('Row height', (s) => { const R = gridOf(s, N.id).R; R.forEach((id, y) => { if (y === i || N.tall) s.setStyle(s.node(id), { height: r2(H[y] / N.z) + 'px' }) }); if (N.tall) s.setStyle(s.node(N.id), { height: null }) }, { keep: keep() }) }
function same() { const N = now; if (N) safely('Columns of the same width', (s) => lay(s, N.id, N.xs.map(() => 1)), { keep: keep() }) }
function natural(i) { const N = now, H = N && heights(N); if (N) safely('Row height', (s) => { const R = gridOf(s, N.id).R; if (N.tall) { R.forEach((id, y) => y !== i && s.setStyle(s.node(id), { height: r2(H[y] / N.z) + 'px' })); s.setStyle(s.node(N.id), { height: null }) } s.setStyle(s.node(R[i]), { height: null }) }, { keep: keep() }) }
/* the outlines are drawn anew when typing ends, which is when a line is taken hold of: it stays in the hand */
on('marks', () => { if (!pull) return look(); if (!pull.g.isConnected) $('#marks').prepend(pull.g) })
