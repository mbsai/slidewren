// A map that is travelled: the world on one slide, and a slide for each country, with its outline at the side and what there is to say beside it.
// The world stands in the deck once. The flight between the slides is drawn by runtime.js, from two things only: where a place lies on the map (data-focus) and where its outline stands on its own slide.
import { escapeText, escapeAttr } from './source.mjs'
const W = '.fm-world.fm-world', L = '.fm-land.fm-land'
export const ATLASCSS = `/* a map that is travelled from place to place */
${W} { position: absolute; box-sizing: border-box; margin: 0; padding: 0; --wc: var(--fm, var(--accent, currentColor)); --land: color-mix(in srgb, currentColor 17%, var(--paper, #fff)); --sea: var(--paper, #fff) }
${W} svg, ${L} svg { display: block; width: 100%; height: 100%; overflow: visible }
.fm-lands path { fill: var(--land); stroke: var(--sea); stroke-width: 1px; stroke-linejoin: round; vector-effect: non-scaling-stroke }
.fm-chosen path, .fm-chosen circle { fill: var(--wc); stroke: var(--sea); stroke-width: 1.2px; stroke-linejoin: round; vector-effect: non-scaling-stroke; cursor: pointer }
.fm-names text { fill: currentColor; stroke: var(--sea); stroke-width: 5px; stroke-linejoin: round; paint-order: stroke; vector-effect: non-scaling-stroke; font-family: inherit; font-weight: 600; text-anchor: middle; pointer-events: none }
${L} { position: absolute; box-sizing: border-box; margin: 0; padding: 0; --wc: var(--fm, var(--accent, currentColor)) }
${L} path { fill: var(--wc); fill-rule: evenodd }`
export const VIEWS = { now: 'As they are controlled today', in: 'As India shows them' }
/* the countries as one of the views shows them: key → { key, name, names, part, far, focus, near } */
export function landsOf(E, view = 'now') {
  const v = E.views[view], out = new Map(); for (const [k, x] of Object.entries(E.lands)) { if (v?.gone.includes(k)) continue; const y = v?.lands[k]; out.set(k, { key: k, name: x[0][0], names: x[0], part: x[1], far: y ? y[0] : x[2], focus: y ? y[1] : x[3], near: y ? y[2] : x[4] }) } return out
}
/* one map: the world, or the states of one country. A country without another view of its states has only one */
export function mapOf(E, ST, of = 'world', view = 'now') {
  if (of === 'world') return { of, view, w: E.w, h: E.h, lands: landsOf(E, view), label: 'Map of the world', both: true }
  const own = ST.views[view]?.[of], c = own || ST.of[of]; if (!c) return null
  return { of, view: own ? view : 'now', w: c.home[2], h: c.home[3], lands: new Map(Object.entries(c.items).filter(([, x]) => x[1]).map(([k, x]) => [k, { key: k, name: x[0][0], names: x[0], part: '', far: x[1], focus: x[2] }])), label: `Map of ${landsOf(E, view).get(of)?.name || of}`, both: Object.values(ST.views).some((v) => v[of]) }
}
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, ' ').trim()
const ALSO = { usa: 'US', america: 'US', uk: 'GB', britain: 'GB', 'great britain': 'GB', england: 'GB', 'south korea': 'KR', korea: 'KR', 'north korea': 'KP', 'czech republic': 'CZ', burma: 'MM', holland: 'NL', 'ivory coast': 'CI', uae: 'AE', emirates: 'AE', turkey: 'TR', turkiye: 'TR', swaziland: 'SZ', macedonia: 'MK', 'cape verde': 'CV', 'east timor': 'TL', drc: 'CD', 'dr congo': 'CD', congo: 'CG', china: 'CN', 'vatican': 'VA', persia: 'IR', 'republic of ireland': 'IE' }
/* a country by its name, short name or letters */
export function findLand(lands, said) { const q = plain(said || ''); if (!q) return null; for (const l of lands.values()) if (l.names.some((n) => plain(n) === q)) return l; return lands.get(ALSO[q]) || null }
/* how much a flat map stretches a country from side to side. Its own outline stands without that */
const latAt = (y) => { const t = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * (83.7 * Math.PI) / 180)) - (y / 10) * (Math.PI / 180); return (Math.atan(Math.exp(t / 1.25)) - Math.PI / 4) / 0.4 }
export const slim = (f) => { const a = latAt(f[1] + f[3] / 2); return Math.cos(a) / Math.cos(0.8 * a) }
const r1 = (v) => Math.round(v * 10) / 10
/* which part of the world: all of it, or the part with the places in it */
export function frameOf(E, P, around) {
  if (!around || !P.length) return P.reduce((f, p) => { const x = Math.min(f[0], p.focus[0]), y = Math.min(f[1], p.focus[1]); return [x, y, Math.max(f[0] + f[2], p.focus[0] + p.focus[2]) - x, Math.max(f[1] + f[3], p.focus[1] + p.focus[3]) - y] }, [0, 0, E.w, E.h]); let x = Math.min(...P.map((p) => p.focus[0])), y = Math.min(...P.map((p) => p.focus[1])), X = Math.max(...P.map((p) => p.focus[0] + p.focus[2])), Y = Math.max(...P.map((p) => p.focus[1] + p.focus[3])); const m = Math.max(X - x, (Y - y) * 2, E.w * 0.07) * 0.22; x -= m; X += m; y -= m; Y += m
  const w = Math.max(X - x, (Y - y) * 2.03), h = w / 2.03, cx = (x + X) / 2, cy = (y + Y) / 2; if (w >= E.w * 0.8) return [0, 0, E.w, E.h]; return [Math.min(Math.max(0, cx - w / 2), E.w - w), Math.min(Math.max(0, cy - h / 2), E.h - h), w, h].map(r1)
}
/* where the names stand: under the place, or above or beside it where something is in the way */
function namesOf(P, frame, px) {
  const u = Math.max(frame[2] / 1325, frame[3] / 607), z = px * u, had = P.map((p) => { const [x, y, w, h] = p.focus; return [x, y, x + w, y + h] }), wide = [(1325 * u - frame[2]) / 2, (607 * u - frame[3]) / 2], out = []
  for (const p of P) {
    const [x, y, w, h] = p.focus, n = p.name.length * z * 0.56, c = x + w / 2, spots = [[c, y + h + z], [c, y - z * 0.35], [x + w + n / 2 + z * 0.4, y + h / 2 + z * 0.35], [x - n / 2 - z * 0.4, y + h / 2 + z * 0.35], [c, y + h + 2.2 * z], [c, y - z * 1.6]]
    const at = (q) => [q[0] - n / 2, q[1] - z * 0.85, q[0] + n / 2, q[1] + z * 0.25], bad = (q) => { const b = at(q); return had.reduce((s, o) => s + Math.max(0, Math.min(b[2], o[2]) - Math.max(b[0], o[0])) * Math.max(0, Math.min(b[3], o[3]) - Math.max(b[1], o[1])), 0) + (b[0] < frame[0] - wide[0] || b[2] > frame[0] + frame[2] + wide[0] || b[1] < frame[1] - wide[1] || b[3] > frame[1] + frame[3] + wide[1] ? 1e7 : 0) }
    const best = spots.map((q, i) => [bad(q) + i, q]).sort((a, b) => a[0] - b[0])[0][1]; had.push(at(best)); out.push(`<text x="${r1(best[0])}" y="${r1(best[1])}" font-size="${r1(z)}" data-of="${p.key}">${escapeText(p.name)}</text>`)
  }
  return out
}
/* P: the places, in order: { key, name, place, far, focus }. place: the name of the slide it leads to */
export function worldHtml(E, lands, P, { name, view = 'now', around = false, px = 24, style = '', label = 'Map of the world' }) {
  const f = frameOf(E, P, around), mine = new Set(P.map((p) => p.key)), mark = (p) => { const s = Math.max(p.focus[2], p.focus[3]), m = Math.max(f[2] / 1325, f[3] / 607) * 7; return s < m * 2 ? `<circle cx="${r1(p.focus[0] + p.focus[2] / 2)}" cy="${r1(p.focus[1] + p.focus[3] / 2)}" r="${r1(m)}"` : `<path d="${p.far}"` }
  return `<div class="fm-world" data-atlas="${name}" data-borders="${view}"${around ? ' data-around' : ''} style="${style}">\n    <svg viewBox="${f.join(' ')}" role="img" aria-label="${escapeAttr(label)}">\n      <g class="fm-lands">${[...lands.values()].filter((l) => !mine.has(l.key)).map((l) => `<path data-land="${l.key}" d="${l.far}"/>`).join('')}</g>\n      <g class="fm-chosen">${P.map((p) => `${mark(p)} data-land="${p.key}" data-focus="${p.focus.join(' ')}"${p.place ? ` data-door="${p.place}"` : ''} tabindex="0" role="link" aria-label="${escapeAttr(p.name)}"/>`).join('')}</g>\n      <g class="fm-names">${namesOf(P, f, px).join('')}</g>\n    </svg>\n  </div>`
}
export function landHtml(p, { name, style = '' }) {
  if (!p.near) return `<div class="fm-land" data-atlas="${name}" data-land="${p.key}" style="${style}">\n    <svg viewBox="${p.focus.join(' ')}" role="img" aria-label="${escapeAttr(p.name)}"><path d="${p.far}"/></svg>\n  </div>`
  const [, , w, h] = p.focus, s = 1000 / Math.max(w, h), k = slim(p.focus), vw = r1(w * s * k), vh = r1(h * s)
  return `<div class="fm-land" data-atlas="${name}" data-land="${p.key}" style="${style}">\n    <svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${escapeAttr(p.name)}"><path transform="scale(${Math.round(k * 1e4) / 1e4} 1)" d="${p.near}"/></svg>\n  </div>`
}
/* where things stand, in percent of the slide: left, top, width, height */
export const SPOTS = { world: [4, 18, 92, 75], land: [5, 15, 36, 70], told: [47, 15, 47, 70] }
export const spot = ([l, t, w, h]) => `position: absolute; left: ${l}%; top: ${t}%; width: ${w}%; height: ${h}%`

/* how the camera goes from one place to the next */
export const PATHS = { out: ['Out and in again', 'Shows the whole map between two places'], arc: ['A low arc', 'Steps back a little on the way'], straight: ['Straight there', 'Goes directly, and stays close'] }
export const freeMap = (text, n = 1) => { while (text.includes(`"map${n}"`) || text.includes(`"map${n}p1"`)) n++; return `map${n}` }
/* the outlines of a map are long and say nothing to an AI. It gets a short mark for each, and the mark becomes the outline again. The mark is reckoned from the outline, so the deck itself is the list to look it up in */
const MAPS = /<div class="fm-(?:world|land)"[\s\S]*?<\/svg>/g, LONG = /(<path\b[^>]*?\sd=")([^"]{120,})(")/g
const markOf = (d) => { let h = 5381; for (let i = 0; i < d.length; i++) h = (h * 33 ^ d.charCodeAt(i)) >>> 0; return `outline:${h.toString(36)}-${d.length}` }
export const mapsOut = (t) => t.replace(MAPS, (m) => m.replace(LONG, (_, a, d, z) => a + markOf(d) + z))
export const mapsIn = (t, from) => { if (!/outline:[a-z0-9]+-\d+/.test(t)) return t; const all = new Map(); for (const [m] of from.matchAll(MAPS)) for (const [, , d] of m.matchAll(LONG)) all.set(markOf(d), d); return t.replace(/outline:[a-z0-9]+-\d+/g, (k) => all.get(k) || k) }
export const MAPSAID = '\n\nThe outlines of a map are written as short marks such as d="outline:k3f9-5120". Copy each mark exactly. They become the real outlines again later.\n'
