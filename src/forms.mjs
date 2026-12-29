// Shapes and lines as they stand in a deck. Everything somebody chose stands in data-… on the element; the outline inside it is worked out from that and from its size, and can be made anew at any time.
import { SHAPES, face, padOf, drawn, strokes, plainWay, wishOf } from './lines.mjs'
import { attr, walk, kids, isEl, classes, escapeAttr } from './source.mjs'
const r4 = (v) => Math.round(v * 1e4) / 1e4, num = (v) => (v === undefined || v === null || v === '' ? undefined : +v)
/* the ends of a line are shares of its box, so that it can be stretched */
export const LEAST = 24
/* the inside of the svg, for an element read through get(name) */
export function inner(get, w, h) {
  const kind = get('data-shape'); if (kind) { const to = get('data-fade'); return face(kind, w, h, { path: get('data-path') || '', adj: num(get('data-adj')), n: num(get('data-points')), weight: num(get('data-weight')) || 0, dash: get('data-dash') || '', line: get('data-line') || '', solid: num(get('data-solid')), fade: to ? { id: get('data-fade-id') || 'fade', to, turn: num(get('data-fade-turn')) ?? 90 } : null, ...(get('data-pic') ? { fit: get('data-pic'), pic: escapeAttr(get('pic') || '') } : {}) }) }
  const o = wishOf(get, { route: 'straight', start: 'none', end: 'none' }), joinedTo = get('data-way'), at = (L) => { const P = []; for (let i = 0; i + 1 < L.length; i += 2) P.push([L[i] * w, L[i + 1] * h]); return P }
  if (joinedTo) { const C = joinedTo[0] === 'C', P = at(joinedTo.replace(/^[CL] /, '').split(' ').map(Number)); return strokes(drawn(C ? { curve: P } : P, { ...o, gap: 2 })) }
  const [p, q] = at((get('data-ends') || '0 0.5 1 0.5').split(' ').map(Number)); return strokes(drawn(plainWay(p, q, o.route, o.bend ?? 40), o))
}
/* the box round a line and where its ends lie in it. way: the points it goes through, if it hangs on something */
export function boxed(p, q, way) {
  const all = [p, q, ...(way ? way.curve || way : [])], x = all.map((v) => v[0]), y = all.map((v) => v[1]); let [l, r, t, b] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]
  if (r - l < LEAST) { const m = (l + r) / 2; l = m - LEAST / 2; r = m + LEAST / 2 } if (b - t < LEAST) { const m = (t + b) / 2; t = m - LEAST / 2; b = m + LEAST / 2 }
  const share = (v) => [r4((v[0] - l) / (r - l)), r4((v[1] - t) / (b - t))].join(' ')
  return { left: l, top: t, width: r - l, height: b - t, ends: share(p) + ' ' + share(q), way: way ? (way.curve ? 'C ' : 'L ') + (way.curve || way).map(share).join(' ') : null }
}
export const isLine = (n) => classes(n).includes('fm-line'), isForm = (n) => classes(n).includes('fm-form')
const pxOf = (n, k) => { const m = new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([\\d.]+)px`).exec(attr(n, 'style') || ''); return m ? +m[1] : 0 }, svgOf = (n) => (n.tagName === 'svg' ? n : kids(n).find((e) => isEl(e) && e.tagName === 'svg' && classes(e).includes('fm-face')))
/* a picture that fills a shape stands once in the file, in its outline. data-pic says how it lies there: cover, whole or stretch */
export const picIn = (t) => /<image[^>]*?\bhref="([^"]+)"/.exec(t)?.[1] || ''
/* after any change: every shape and line whose outline no longer fits is drawn anew. Gives back how many */
export function tend(s, root) {
  if (!root || !/fm-(form|line)/.test(s.text)) return 0; const E = [], pads = []
  for (const n of [root, ...walk(root)]) { if (!isLine(n) && !isForm(n)) continue; const v = svgOf(n); if (!v || !s.inner(v)) continue; const [, , w0, h0] = (attr(v, 'viewbox') || attr(v, 'viewBox') || '0 0 200 100').split(/[\s,]+/).map(Number), w = pxOf(n, 'width') || w0, h = pxOf(n, 'height') || h0, [a, b] = s.inner(v), now = inner((k) => (k === 'pic' ? picIn(s.text.slice(a, b)) : attr(n, k)), w, h); if (s.text.slice(a, b) !== now) E.push({ start: a, end: b, text: now }); if (Math.abs(w - w0) > 0.05 || Math.abs(h - h0) > 0.05) { if (isForm(n) && attr(n, 'data-pad') === undefined) pads.push([s.id(n), padOf(attr(n, 'data-shape'), w, h)]); const e = s.attrEdit(v, 'viewBox', `0 0 ${Math.round(w * 10) / 10} ${Math.round(h * 10) / 10}`); if (e) E.push(e) } }
  if (E.length) s.edit(E); for (const [id, pad] of pads) s.setStyle(s.node(id), { padding: pad }); return E.length
}
const FACE = 'position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; z-index: -1; pointer-events: none'
export const IN = 'display: grid; place-items: center; align-content: center; text-align: center; line-height: 1.2; box-sizing: border-box; overflow-wrap: anywhere; isolation: isolate'
const said = (A) => Object.entries(A).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => ` ${k}="${escapeAttr(String(v))}"`).join('')
export const formHtml = (kind, w, h, style, { attrs = {}, words = '' } = {}) => { const A = { 'data-shape': kind, ...(SHAPES[kind].open ? { 'data-weight': 4 } : {}), ...attrs }; return `<div class="fm-form"${said(A)} style="${style}; padding: ${padOf(kind, w, h)}; ${IN}">${faceHtml((k) => A[k], w, h)}${words}</div>` }
export const faceHtml = (get, w, h) => `<svg class="fm-face" viewBox="0 0 ${Math.round(w * 10) / 10} ${Math.round(h * 10) / 10}" aria-hidden="true" style="${FACE}">${inner(get, w, h)}</svg>`
export const lineHtml = (w, h, style, attrs) => `<svg class="fm-line"${said(attrs)} viewBox="0 0 ${Math.round(w * 10) / 10} ${Math.round(h * 10) / 10}" aria-hidden="true" style="${style}; overflow: visible; pointer-events: none">${inner((k) => attrs[k], w, h)}</svg>`

/* ---------- shapes and lines from the time before ---------- */
const OLD = { tri: '50% 0, 100% 100%', diamond: '50% 0, 100% 50%', hexagon: '25% 0, 75% 0', star: '50% 0, 62% 35%', cross: '34% 0', chevron: '0 0, 85% 0', block: '0 25%', bubble: '0 0, 100% 0, 100% 76%', heart: '50% 24.1%' }, WAS = [['M2 20h180M164 4l18 16-18 16M20', { 'data-start': 'open', 'data-end': 'open' }, [2, 20, 182, 20]], ['M2 20h180', { 'data-end': 'open' }, [2, 20, 182, 20]], ['M2 12h90v80h90', { 'data-end': 'open', 'data-route': 'bent' }, [2, 4, 182, 84]], ['M4 96C30 30 90 10 176 22', { 'data-end': 'open', 'data-route': 'curve', 'data-bend': 30 }, [4, 96, 176, 22]]]
/* which one it is, or nothing */
export function before(n) {
  if (!n?.tagName || classes(n).some((c) => /^fm-/.test(c))) return null; const st = attr(n, 'style') || ''
  if (n.tagName === 'svg') { const p = kids(n).filter(isEl), d = p.length === 1 && attr(p[0], 'd'), x = d && WAS.find(([a]) => d.startsWith(a)); return x ? { line: x } : null }
  if (n.tagName !== 'div') return null; if (/background:\s*(currentColor$|currentColor;|repeating-linear-gradient\(90deg, currentColor)/.test(st) && /height:\s*[\d.]+px/.test(st) && !kids(n).length) return { rule: /repeating/.test(st) ? 'dash' : 'solid' }
  if (!/--fm:/.test(st) || !/background:\s*var\(--fm\)/.test(st)) return null; const c = /clip-path:\s*polygon\(([^)]*)/.exec(st)?.[1], k = c ? Object.keys(OLD).find((x) => c.startsWith(OLD[x])) : /border-radius:\s*50%/.test(st) ? 'dot' : /border-radius:\s*99em/.test(st) ? 'round' : 'box'; return k ? { shape: k } : null
}
/* the same thing in the way it is kept now. size: how large it is on the slide */
export function renew(s, id, [w, h]) {
  const n = s.node(id), old = before(n); if (!old) return false
  if (old.shape) { s.setStyle(n, { background: null, 'clip-path': null, 'border-radius': null, isolation: 'isolate' }); s.setAttr(s.node(id), 'class', [...classes(s.node(id)), 'fm-form'].join(' ')); s.setAttr(s.node(id), 'data-shape', old.shape); const [a] = s.inner(s.node(id)); s.edit([{ start: a, end: a, text: faceHtml((k) => (k === 'data-shape' ? old.shape : undefined), w, h) }]); return true }
  const st = (attr(n, 'style') || '').replace(/(^|;)\s*(background|overflow|pointer-events)\s*:[^;]*(\([^)]*\)[^;]*)?/g, ''), rest = {}; for (const a of n.attrs) if (/^(id|data-(group|lock|forma.*|step.*|in|out))$/.test(a.name)) rest[a.name] = a.value; let A, W = w, H = h, style = st
  if (old.rule) { H = LEAST; const t = /(^|;)\s*top\s*:\s*([^;]+)/.exec(st)?.[2]?.trim(); style = st.replace(/(^|;)\s*height\s*:[^;]+/, `$1 height: ${LEAST}px`); if (t) style = style.replace(/(^|;)\s*top\s*:[^;]+/, `$1 top: ${/^-?[\d.]+px$/.test(t) ? Math.round((parseFloat(t) + h / 2 - LEAST / 2) * 100) / 100 + 'px' : `calc(${t} - ${LEAST / 2 - h / 2}px)`}`); A = { 'data-weight': Math.max(1, Math.round(h)), 'data-dash': old.rule === 'dash' ? 'long' : '', 'data-ends': '0 0.5 1 0.5' } }
  else { const [, want, E] = old.line, [, , vw, vh] = (attr(n, 'viewBox') || attr(n, 'viewbox') || '0 0 184 40').split(' ').map(Number), k = Math.min(w / vw, h / vh), ox = (w - vw * k) / 2, oy = (h - vh * k) / 2; A = { ...want, 'data-weight': Math.max(1, Math.round(4 * k * 10) / 10), 'data-ends': E.map((v, i) => r4(i % 2 ? (v * k + oy) / h : (v * k + ox) / w)).join(' ') }; style = st.replace(/(^|;)\s*height\s*:[^;]+/, '$1').replace(/;\s*;/g, ';') + `; height: ${Math.round(h * 100) / 100}px` }
  const [a, b] = s.range(n); s.edit([{ start: a, end: b, text: lineHtml(W, H, style.replace(/^[;\s]+|[;\s]+$/g, ''), { ...rest, ...A }), ids: [[0, id]] }]); return true
}
