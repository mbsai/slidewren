// What came from the web, turned into something a slide can use: rows for a table or chart, shapes for a map. No page, no network.
import { escapeText, escapeAttr } from './source.mjs'
const text = (v) => (v == null ? '' : typeof v === 'object' ? '' : String(v).trim().slice(0, 200))
/* the numbers in a data file: a list of records, a list of rows, or columns with lists in them. The longest one wins */
export function rowsOf(j) {
  let best = null; const offer = (rows) => { if (rows.length > 1 && rows[0].length > 1 && (!best || rows.length > best.length)) best = rows }
  const look = (v, deep) => {
    if (!v || typeof v !== 'object' || deep > 5) return
    if (Array.isArray(v)) {
      if (v.length && v.every(Array.isArray)) offer(v.slice(0, 5000).map((r) => r.map(text)))
      else if (v.length && v.every((x) => x && typeof x === 'object' && !Array.isArray(x))) { const flat = v.slice(0, 5000).map((x) => { const o = {}; for (const [k, y] of Object.entries(x)) if (y && typeof y === 'object' && !Array.isArray(y)) { const n = y.value ?? y.name; if (n !== undefined) o[k] = n } else if (!Array.isArray(y)) o[k] = y; return o }), K = [...new Set(flat.flatMap((x) => Object.keys(x)))].filter((k) => new Set(flat.map((x) => x[k])).size > 1 || flat.length === 1).slice(0, 12); offer([K, ...flat.map((x) => K.map((k) => text(x[k])))]) }
      for (const x of v.slice(0, 50)) look(x, deep + 1); return
    }
    const L = Object.entries(v).filter(([, x]) => Array.isArray(x) && x.length > 1 && x.every((y) => y === null || typeof y !== 'object')), n = L[0]?.[1].length; if (L.length > 1) { const S = L.filter(([, x]) => x.length === n).slice(0, 12); offer([S.map(([k]) => k), ...S[0][1].slice(0, 5000).map((_, i) => S.map(([, x]) => text(x[i])))]) }
    for (const x of Object.values(v)) look(x, deep + 1)
  }
  look(j, 0); return best
}
/* a map file becomes one shape for each area, so that each can be taken and coloured */
export const isGeo = (j) => /^(FeatureCollection|Feature|Polygon|MultiPolygon|GeometryCollection)$/.test(j?.type || '')
export function geoSvg(j, W = 1000) {
  const F = j.type === 'FeatureCollection' ? j.features : [j.type === 'Feature' ? j : { geometry: j, properties: {} }], areas = F.map((f) => ({ name: nameOf(f?.properties || {}), rings: rings(f?.geometry) })).filter((a) => a.rings.length); if (!areas.length) return ''
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const x of areas) for (const r of x.rings) for (const [u, v] of r) { if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v } if (!(c > a && d > b)) return ''
  const earth = a >= -180.01 && c <= 180.01 && b >= -90.01 && d <= 90.01, k = earth ? Math.cos((((b + d) / 2) * Math.PI) / 180) : 1, z = W / Math.max((c - a) * k, d - b), w = Math.round((c - a) * k * z), h = Math.round((d - b) * z)
  const draw = (fine) => areas.map((x) => { let p = ''; for (const r of x.rings) { let last = null, n = 0, q = ''; for (const [u, v] of r) { const X = Math.round((u - a) * k * z * 10) / 10, Y = Math.round((d - v) * z * 10) / 10; if (last && Math.hypot(X - last[0], Y - last[1]) < fine) continue; q += (n++ ? 'L' : 'M') + X + ' ' + Y; last = [X, Y] } if (n > 2) p += q + 'Z' } return p && `<path${x.name ? ` data-name="${escapeAttr(x.name)}"` : ''} d="${p}">${x.name ? `<title>${escapeText(x.name)}</title>` : ''}</path>` }).filter(Boolean).join('\n')
  let body = '', fine = 0.7; do { body = draw(fine); fine *= 1.6 } while (body.length > 450000 && fine < 30)
  return `<svg viewBox="-4 -4 ${w + 8} ${h + 8}" xmlns="http://www.w3.org/2000/svg" fill="#cfd8e3" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round">\n${body}\n</svg>`
}
const nameOf = (p) => { const K = Object.keys(p), k = ['shapeName', 'name', 'NAME', 'Name', 'NAME_EN', 'name_en', 'ADMIN', 'NAME_2', 'NAME_1', 'district', 'DISTRICT', 'st_nm'].find((x) => typeof p[x] === 'string') || K.find((x) => /name/i.test(x) && typeof p[x] === 'string'); return k ? p[k].slice(0, 80) : '' }
const rings = (g) => (!g ? [] : g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : g.type === 'GeometryCollection' ? g.geometries.flatMap(rings) : [])
/* what is written as missing, in the text of a deck: where it stands and what it asks for */
export function gapsIn(t, from = 0, to = t.length) {
  const out = []; for (const m of t.slice(from, to).matchAll(/\[to fill in\b\s*:?\s*([^\]<>]*)\]/gi)) { const at = from + m.index, tag = t.lastIndexOf('<', at); if (tag > t.lastIndexOf('>', at) || /^<(style|script)\b/i.test(t.slice(tag, tag + 8))) continue; out.push({ start: at, end: at + m[0].length, raw: m[0], what: m[1].replace(/&amp;/g, '&').replace(/&(lt|gt|quot|#39|nbsp);/g, ' ').trim() }) } return out
}
const START = [['drawing', /^(?:an?\s+|the\s+)?(?:[\w-]+\s+)?(drawing|schematic|diagram|blueprint|plan|cross[- ]section|mechanism|anatomy|circuit|sketch)\b/i], ['picture', /^(?:an?\s+|the\s+)?(picture|photo|photograph|image|portrait)\b/i], ['table', /^(?:an?\s+|the\s+)?(table|chart|graph|figures|numbers|data|series)\b/i]]
export const kindOf = (what) => START.find(([, re]) => re.test(what))?.[0] || 'fact'
/* “a picture of a heart valve” is searched as “heart valve” */
export const bare = (q) => q.replace(/^(?:an?\s+|the\s+)?(?:picture|photo|photograph|image|drawing|diagram)\s+(?:of|showing)\s+(?:an?\s+|the\s+)?/i, '').trim()
