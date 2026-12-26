// Reads CSS without losing its place, so one value can be changed and the rest left alone.

/* prop: value pairs in a stretch of css, with where each value sits */
export function declarations(css, from = 0, to = css.length) {
  const out = []; let p = from
  while (p < to) {
    const s = skip(css, p, to); if (s >= to) break
    if (css[s] === ';') { p = s + 1; continue }
    let e = s, colon = -1, depth = 0
    while (e < to) { const c = css[e]
      if (c === '"' || c === "'") { e = string(css, e, to); continue } if (c === '/' && css[e + 1] === '*') { e = comment(css, e, to); continue }
      if (c === '\\') { e += 2; continue } if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--
      if (c === ':' && colon < 0) colon = e; if (c === ';' && depth <= 0) break; e++ }
    if (colon > 0) { let a = skip(css, colon + 1, e), b = e; while (b > a && /\s/.test(css[b - 1])) b--
      const important = /\s*!\s*important$/i.exec(css.slice(a, b)); if (important) b -= important[0].length
      const prop = css.slice(s, colon).trim(); out.push({ prop: prop.startsWith('--') ? prop : prop.toLowerCase(), value: css.slice(a, b), start: s, end: e, vstart: a, vend: b, important: !!important }) }
    p = e + 1
  }
  return out
}
const string = (s, i, to) => { const q = s[i++]; while (i < to && s[i] !== q) i += s[i] === '\\' ? 2 : 1; return i + 1 }
const comment = (s, i, to) => { const e = s.indexOf('*/', i + 2); return e < 0 ? to : e + 2 }
const skip = (s, i, to) => { for (;;) { while (i < to && /\s/.test(s[i])) i++; if (s[i] === '/' && s[i + 1] === '*') i = comment(s, i, to); else return i } }

/* every rule, flat, with the @media it sits in */
export function rules(css, from = 0, to = css.length, media = [], out = []) {
  let p = from
  while (p < to) {
    const s = skip(css, p, to); if (s >= to) break; if (css[s] === '}' || css[s] === ';') { p = s + 1; continue }
    let e = s, depth = 0
    while (e < to) { const c = css[e]; if (c === '"' || c === "'") { e = string(css, e, to); continue } if (c === '/' && css[e + 1] === '*') { e = comment(css, e, to); continue } if (c === '\\') { e += 2; continue }
      if (c === '(') depth++; else if (c === ')') depth--; if (depth <= 0 && (c === '{' || c === ';' || c === '}')) break; e++ }
    if (e >= to || css[e] !== '{') { p = e + 1; continue }
    const head = css.slice(s, e).replace(/\/\*[\s\S]*?\*\//g, '').trim(), open = e + 1; let q = open, d = 1
    while (q < to && d) { const c = css[q]; if (c === '"' || c === "'") { q = string(css, q, to); continue } if (c === '/' && css[q + 1] === '*') { q = comment(css, q, to); continue } if (c === '\\') { q += 2; continue } if (c === '{') d++; else if (c === '}') d--; q++ }
    const close = d ? to : q - 1
    if (/^@(media|supports|layer|container|scope)\b/i.test(head)) rules(css, open, close, [...media, head], out)
    else if (/^@(-webkit-)?keyframes\b/i.test(head)) out.push({ at: 'keyframes', name: head.split(/\s+/)[1], start: s, end: q, media })
    else if (head[0] === '@') out.push({ at: head.slice(1).split(/[\s({]/)[0].toLowerCase(), head, start: s, end: q, open, close, media })
    else out.push({ selector: head, start: s, end: q, open, close, media, order: out.length })
    p = q
  }
  return out
}

/* how strongly a selector holds, for "which rule wins" */
export function strength(sel) {
  let s = sel.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, ''), a = 0, b = 0, c = 0
  s = s.replace(/:(?:is|not|has)\(((?:[^()]|\([^()]*\))*)\)/g, (_, x) => ' ' + x.split(',')[0])
  s = s.replace(/\[[^\]]*\]/g, () => (b++, ' ')).replace(/#[\w-]+/g, () => (a++, ' ')).replace(/\.[\w-]+/g, () => (b++, ' ')).replace(/::[\w-]+/g, () => (c++, ' ')).replace(/:[\w-]+(\([^)]*\))?/g, () => (b++, ' '))
  c += (s.match(/[a-z][\w-]*/gi) || []).length; return a * 1e4 + b * 100 + c
}
export const selectors = (list) => { const out = []; let d = 0, p = 0; for (let i = 0; i <= list.length; i++) { const c = list[i]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (i === list.length || (c === ',' && !d)) { out.push(list.slice(p, i).trim()); p = i + 1 } } return out.filter(Boolean) }

/* colours */
const NAMES = { white: '#ffffff', black: '#000000', red: '#ff0000', blue: '#0000ff', green: '#008000', gray: '#808080', grey: '#808080', orange: '#ffa500', yellow: '#ffff00', purple: '#800080', navy: '#000080', teal: '#008080', crimson: '#dc143c', tomato: '#ff6347', gold: '#ffd700', silver: '#c0c0c0', beige: '#f5f5dc', ivory: '#fffff0', coral: '#ff7f50', salmon: '#fa8072', whitesmoke: '#f5f5f5', slategray: '#708090', darkblue: '#00008b', steelblue: '#4682b4', indigo: '#4b0082', maroon: '#800000', olive: '#808000', aqua: '#00ffff', lime: '#00ff00', pink: '#ffc0cb', brown: '#a52a2a', lightgray: '#d3d3d3', lightgrey: '#d3d3d3', darkgray: '#a9a9a9' }
export const COLOUR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\([^()]*\)|(?<![-\w#.])(?:white|black|red|blue|green|gr[ae]y|orange|yellow|purple|navy|teal|crimson|tomato|gold|silver|beige|ivory|coral|salmon|whitesmoke|slategray|darkblue|steelblue|indigo|maroon|olive|aqua|lime|pink|brown|lightgr[ae]y|darkgray)(?![-\w(:.])/gi
/* any way of writing a colour → {hex, a} */
export function colour(s) {
  s = s.trim().toLowerCase(); if (NAMES[s]) return { hex: NAMES[s], a: 1 }
  let m = /^#([0-9a-f]+)$/.exec(s); if (m) { let h = m[1]; if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join(''); if (h.length !== 6 && h.length !== 8) return null; return { hex: '#' + h.slice(0, 6), a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 } }
  m = /^(rgb|hsl)a?\((.*)\)$/.exec(s); if (!m) return null
  const v = m[2].split(/[\s,/]+/).filter(Boolean); if (v.length < 3 || v.some((x) => !/^-?[\d.]+(%|deg)?$/.test(x))) return null
  const a = v[3] === undefined ? 1 : v[3].endsWith('%') ? parseFloat(v[3]) / 100 : +v[3]; let rgb
  if (m[1] === 'rgb') rgb = v.slice(0, 3).map((x) => (x.endsWith('%') ? parseFloat(x) * 2.55 : +x))
  else { const h = ((parseFloat(v[0]) % 360) + 360) % 360, S = parseFloat(v[1]) / 100, L = parseFloat(v[2]) / 100, f = (n) => { const k = (n + h / 30) % 12; return 255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }; rgb = [f(0), f(8), f(4)] }
  return { hex: '#' + rgb.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join(''), a }
}
export const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
export const light = (hex) => { const [r, g, b] = channels(hex).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/* the new colour, written the way the old one was */
export function sameWay(was, hex) {
  const c = colour(was); if (!c) return hex; const [r, g, b] = channels(hex)
  if (/^rgb/i.test(was) || c.a < 1) { const a = Math.round(c.a * 1000) / 1000; return c.a < 1 ? (/^rgb[^,]*$/i.test(was) ? `rgb(${r} ${g} ${b} / ${a})` : `rgba(${r}, ${g}, ${b}, ${a})`) : `rgb(${r}, ${g}, ${b})` }
  return was === was.toUpperCase() && /[A-F]/.test(was) ? hex.toUpperCase() : hex
}
