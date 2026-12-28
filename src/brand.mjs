// The colours an organisation prescribes. They are used exactly as they were given: where two of them cannot be read on each other, another pair of the same set is taken, never a changed colour.
import { colour, contrast, channels, light } from './css.mjs'
import { lch } from './lch.mjs'
import { mix, only } from './chart.mjs'
import { attr, walk } from './source.mjs'

const W = '#ffffff', K = '#000000', HEX = /^#[0-9a-f]{6}$/
const lab = (h) => { const [L, C, H] = lch(h); return [L, C * Math.cos(H), C * Math.sin(H)] }, far = (a, b) => Math.hypot(...lab(a).map((x, i) => x - lab(b)[i]))
/* ---------- a list as people have it: codes with or without names, one on a line or all in a row ---------- */
const NUM = '(\\d{1,3}(?:\\.\\d+)?)\\s*%?', SEP = '[\\s,;/|]*'
const FORMS = [
  [/#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/gi, (m) => '#' + (m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1])],
  [new RegExp(`(?:cmyk\\s*[:(]?\\s*|\\bC\\s*[:=]?\\s*)${NUM}${SEP}M?\\s*[:=]?\\s*${NUM}${SEP}Y?\\s*[:=]?\\s*${NUM}${SEP}K?\\s*[:=]?\\s*${NUM}\\)?`, 'gi'), (m) => { const [c, y0, y, k] = m.slice(1, 5).map((v) => Math.min(100, +v) / 100); return code([c, y0, y].map((v) => 255 * (1 - v) * (1 - k))) }, 1],
  [new RegExp(`(?:rgb\\s*[:(]?\\s*|\\bR\\s*[:=]?\\s*)${NUM}${SEP}G?\\s*[:=]?\\s*${NUM}${SEP}B?\\s*[:=]?\\s*${NUM}\\)?`, 'gi'), (m) => (m.slice(1, 4).every((v) => +v <= 255) ? code(m.slice(1, 4).map(Number)) : '')],
  [/(?<![\w#])([0-9a-f]{6})(?![\w])/gi, (m) => '#' + m[1]],
]
const code = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
/* → [{ hex, name, about }]; about: worked out from print colours, so only nearly right. If a line gives the same colour in several ways, the first exact one counts */
export function readColours(text) {
  const out = []; for (const line of String(text).split(/\n/)) {
    const found = []; let rest = line; for (const [re, make, about] of FORMS) rest = rest.replace(re, (...m) => { const at = m.at(-2), hex = make(m).toLowerCase(); if (HEX.test(hex)) found.push({ hex, at, about: !!about }); return ' '.repeat(m[0].length) })
    for (let i = found.length - 1; i > 0; i--) if (found.findIndex((x) => x.hex === found[i].hex) < i) found.splice(i, 1)
    /* one colour written as hex, rgb and cmyk on one line is one colour */
    const exact = found.filter((f) => !f.about), kinds = new Set(found.map((f) => (f.about ? 'c' : f.hex))); let L = exact.length ? exact : found; if (kinds.size > 1 && L.length > 1 && L.every((x) => far(x.hex, L[0].hex) < 0.02)) L = [L[0]]; L.sort((a, b) => a.at - b.at)
    const name = L.length === 1 ? rest.replace(/\b(hex|html|rgb|cmyk|web|pantone\s*[\w ]*?c?)\b/gi, ' ').replace(/[^\p{L}\p{N} &’'-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) : ''
    for (const f of L) if (!out.some((x) => x.hex === f.hex)) out.push({ hex: f.hex, name, about: f.about })
  } return out.slice(0, 24)
}
/* ---------- the set, as it stands in the deck and in this program ---------- */
export const brandKey = (b) => 'brand:' + JSON.stringify({ n: b.name || '', c: b.colours.map((c) => [c.hex, c.name || '']), s: b.strict ? 1 : 0, t: b.tints ? 1 : 0, r: b.roles || {} })
export function brandOf(key) { if (!/^brand:/.test(key || '')) return null; try { const o = JSON.parse(key.slice(6)), colours = (o.c || []).map(([hex, name]) => ({ hex: String(hex).toLowerCase(), name: String(name || '') })).filter((c) => HEX.test(c.hex)); return colours.length ? { name: String(o.n || 'Our colours'), colours, strict: !!o.s, tints: !!o.t, roles: o.r || {} } : null } catch { return null } }
const PALE = [0.75, 0.5, 0.25, 0.1]
/* every colour that may stand in a deck with this set */
export function allowed(b) { const L = b.colours.map((c) => c.hex); return [...new Set([...L, W, K, ...(b.tints ? L.flatMap((c) => PALE.map((k) => mix(c, W, k))) : [])])] }
export const nearest = (hex, L) => L.reduce((a, c) => (far(c, hex) < far(a, hex) ? c : a), L[0])
const strong = (h) => lch(h)[1], read = (a, b, n = 4.5) => contrast(a, b) >= n
/* which colour does what, if nobody said */
export function rolesOf(b) {
  const L = b.colours.map((c) => c.hex), r = Object.fromEntries(Object.entries(b.roles || {}).filter(([, v]) => [...L, W, K].includes(v)))
  const paper = r.paper || W, ink = r.ink || L.filter((c) => read(c, paper, 7)).sort((x, y) => light(x) - light(y))[light(paper) > 0.4 ? 0 : L.length] || (light(paper) > 0.4 ? L.filter((c) => read(c, paper, 7)).sort((x, y) => light(x) - light(y))[0] || K : W)
  const main = r.main || [...L].filter((c) => c !== paper && c !== ink && read(c, paper)).sort((x, y) => strong(y) - strong(x))[0] || ink
  const pop = r.pop || [...L].filter((c) => c !== paper && c !== ink && c !== main).sort((x, y) => strong(y) - strong(x))[0] || main
  return { paper, ink, main, pop }
}
export function brandScheme(b) {
  const L = b.colours.map((c) => c.hex), { paper, ink, main, pop } = rolesOf(b), best = (on, first, not = []) => [first, ...[...L].sort((x, y) => strong(y) - strong(x)), W, K].find((c) => c && c !== on && !not.includes(c) && c !== W && c !== K && read(c, on)) || not.find((c) => read(c, on)) || (read(W, on) ? W : K)
  const words = (on) => (ink !== on && read(ink, on) ? ink : 0) || [W, ...L, K].filter((c) => c !== on).find((c) => read(c, on, 7)) || [W, K, ink].sort((x, y) => contrast(y, on) - contrast(x, on))[0]
  /* quiet words and thin lines are paler steps of the words' own colour */
  const known = (p) => ([...L, W, K].includes(p) ? p : W), soft = (i, p) => { for (const k of [0.7, 0.8, 0.9]) if (read(mix(i, known(p), k), p, 4.9)) return mix(i, known(p), k); return i }, side = (p, first) => { const i = words(p); return { paper: p, ink: i, soft: soft(i, p), line: mix(i, known(p), 0.25), accent: best(p, first, [i]) } }
  const dark = [ink, main, ...L].filter((c) => light(c) < 0.12).sort((x, y) => (strong(y) > 0.03) - (strong(x) > 0.03) || light(x) - light(y))[0] || K, pale = L.filter((c) => light(c) > 0.72 && c !== paper).sort((x, y) => light(y) - light(x))[0], tint = b.tints || !pale ? mix(main, paper, 0.1) : pale
  const plain = { ...side(paper, main), ink }, chart = [main, pop, ...[...L].sort((x, y) => strong(y) - strong(x)), ink].filter((c, i, A) => A.indexOf(c) === i && contrast(c, paper) >= 1.35), more = b.tints ? [0.5, 0.75, 0.25].flatMap((k) => chart.slice(0, 4).map((c) => mix(c, paper, k))) : []
  const c = [...chart, ...more]; while (c.length < 5) c.push(chart[c.length % chart.length] || ink); if (!read(c[0], paper)) { c.unshift(plain.accent); c.splice(c.indexOf(plain.accent, 1), c.indexOf(plain.accent, 1) > 0 ? 1 : 0) }
  return { name: b.name, ...plain, accent: c[0], wash: mix(ink, paper, 0.05), g: { deep: side(dark, pop), bright: side(pop, dark), tint: { ...side(b.tints || pale ? tint : paper, main) } }, c: c.slice(0, 5), brand: b, all: c }
}
/* which colours are too pale, or too dark, for words on the background */
export const unread = (b) => { const { paper } = rolesOf(b); return b.colours.filter((c) => c.hex !== paper && !read(c.hex, paper)) }

/* ---------- keeping to it ---------- */
/* colours of the deck that are not in the set. Pictures and ready-made drawings keep theirs; quiet steps between two of the set are fine */
export function outside(s, b, every) {
  const skip = [], A = allowed(b), L = [...b.colours.map((c) => c.hex), W, K]; for (const e of walk(s.tree)) if (attr(e, 'data-draw') !== undefined || attr(e, 'data-name') !== undefined && e.tagName === 'svg' || attr(e, 'data-fm-chart') !== undefined || attr(e, 'data-look') !== undefined || /^(forma-kit|data-forma)/.test(attr(e, 'id') || '') || attr(e, 'data-forma-kit') !== undefined || attr(e, 'data-forma-motion') !== undefined || attr(e, 'data-forma-play') !== undefined || attr(e, 'data-forma-three') !== undefined) { const r = s.range(e); r && skip.push(r) }
  const step = (h) => L.some((x) => L.some((y) => { if (x === y) return false; const p = channels(x), q = channels(y), v = channels(h), d = p.map((a, i) => a - q[i]), n = d.reduce((t, a) => t + a * a, 0), k = d.reduce((t, a, i) => t + a * (v[i] - q[i]), 0) / n; return (y === W || x === W || x === K || y === K) && b.tints && k > 0 && k < 1 && q.every((a, i) => Math.abs(a + d[i] * k - v[i]) < 3) }))
  return every(s).filter((p) => !A.includes(p.hex) && !step(p.hex) && !skip.some(([x, y]) => p.start >= x && p.start < y))
}
export function bringIn(s, b, every) {
  const A = allowed(b), O = outside(s, b, every); s.edit(O.map((p) => { const to = nearest(p.hex, A), a = /(?:,|\/)\s*([\d.]+%?)\s*\)$/.exec(p.was); return { start: p.start, end: p.end, text: a && /^(rgba|hsla)|\//.test(p.was) ? `rgba(${channels(to).join(', ')}, ${a[1]})` : to } })); return new Set(O.map((p) => p.hex)).size
}
/* charts then take their colours from the set alone */
export const chartsKeepTo = (b) => only(b?.strict ? { list: brandScheme(b).all, tints: b.tints } : null)
void colour
