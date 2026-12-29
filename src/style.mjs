// The deck's look, as changes to its own css: colours, fonts, and rules for "all like it".
import { walk, kids, isEl, attr } from './source.mjs'
import { rules, declarations, COLOUR, colour, sameWay, selectors, strength } from './css.mjs'
import { tokens } from './code.mjs'

const sheets = (s) => [...walk(s.tree)].filter((e) => e.tagName === 'style' && s.inner(e)).map((e) => ({ e, id: s.id(e), span: s.inner(e) }))
export const allRules = (s) => sheets(s).flatMap(({ id, span }) => rules(s.text, ...span).map((r) => ({ ...r, sheet: id })))

/* the block that holds rules this tool adds, made when first needed */
export function ownSheet(s) {
  const mine = sheets(s).find((x) => attr(x.e, 'data-forma') !== undefined); if (mine) return mine
  const last = sheets(s).filter((x) => !insideSvg(s, x.e)).at(-1), head = [...walk(s.tree)].find((e) => e.tagName === 'head' && e.sourceCodeLocation?.endTag), at = head ? head.sourceCodeLocation.endTag.startOffset : last ? s.range(last.e)[1] : (() => { const b = [...walk(s.tree)].find((e) => e.tagName === 'body' && e.sourceCodeLocation?.startTag); return b ? s.tag(b)[0] : 0 })()
  s.edit([{ start: at, end: at, text: '<style data-forma>\n</style>\n' }]); return sheets(s).find((x) => attr(x.e, 'data-forma') !== undefined)
}
const insideSvg = (s, n) => [...walk(s.tree)].some((p) => p.tagName === 'svg' && [...walk(p)].includes(n))
export function addRule(s, selector, props) {
  const { span } = ownSheet(s), old = rules(s.text, ...span).find((r) => r.selector === selector && !r.media.length)
  if (!old) { const at = span[1]; const t = Object.entries(props).filter(([, v]) => v !== null).map(([k, v]) => `${k}: ${v}`).join('; '); if (t) s.edit([{ start: at, end: at, text: `${selector} { ${t} }\n` }]); return }
  let body = s.text.slice(old.open, old.close); for (const [k, v] of Object.entries(props)) { const d = declarations(body).filter((x) => x.prop === k).at(-1); if (d) body = v === null ? body.slice(0, d.start) + body.slice(d.end).replace(/^\s*;\s*/, '') : body.slice(0, d.vstart) + v + body.slice(d.vend); else if (v !== null) body = body.replace(/;?\s*$/, '') + `; ${k}: ${v} ` }
  s.edit([body.trim() ? { start: old.open, end: old.close, text: body } : { start: old.start, end: old.end + (s.text[old.end] === '\n' ? 1 : 0), text: '' }])
}
export const addCss = (s, css) => { const { span } = ownSheet(s); if (!s.text.slice(...span).includes(css.trim())) s.edit([{ start: span[1], end: span[1], text: css.trim() + '\n' }]) }

const FAMILY = { 'background-color': ['background-color', 'background'], 'border-radius': ['border-radius'], 'font-size': ['font-size', 'font'], 'font-weight': ['font-weight', 'font'], 'font-style': ['font-style', 'font'], 'font-family': ['font-family', 'font'] }
/* rules that set a property, for asking the page which of them hold for an element */
export function setters(s, prop) { const names = FAMILY[prop] || [prop]; return allRules(s).filter((r) => r.selector).flatMap((r) => { const d = declarations(s.text, r.open, r.close).filter((x) => names.includes(x.prop)).at(-1); return d ? selectors(r.selector).map((q) => ({ q, r, d, exact: d.prop === prop || (prop === 'background-color' && !!colour(d.value)) })) : [] }) }
/* hits: how many elements each setter matches (0: not this one) */
export function winner(list, hits) { let best = null; list.forEach((x, i) => { if (!hits[i]) return; const rank = (x.d.important ? 1e6 : 0) + strength(x.q); if (!best || rank >= best.rank) best = { ...x, rank, count: hits[i] } }); return best }

/* ---------- colours ---------- */
/* every colour the deck names or uses: [{hex, name, uses, at: [{start, end, was}]}] */
export const everyColour = (s) => colours(s, true)
export function colours(s, every) {
  const vars = new Map(), raw = new Map(), spots = []
  const scan = (a, b, code) => { const t = s.text.slice(a, b); COLOUR.lastIndex = 0; for (const m of t.matchAll(COLOUR)) { const c = colour(m[0]); if (!c || (c.a === 0)) continue; if (/^[a-z]+$/i.test(m[0]) && code) continue; spots.push({ start: a + m.index, end: a + m.index + m[0].length, was: m[0], hex: c.hex, code }) } }
  for (const { span: [a, b] } of sheets(s)) for (const r of rules(s.text, a, b)) if (r.selector) for (const d of declarations(s.text, r.open, r.close)) { if (/url\(/.test(d.value) && !/#|rgb/.test(d.value.replace(/url\([^)]*\)/g, ''))) continue
    if (d.prop.startsWith('--')) { const c = colour(d.value); if (c) { if (!vars.has(d.prop)) vars.set(d.prop, []); vars.get(d.prop).push({ start: d.vstart, end: d.vend, was: d.value, hex: c.hex, order: vars.size }); continue } } scan(d.vstart, d.vend) }
  /* a QR code stays black on white whatever the deck wears, or no phone can read it */
  let code = 0
  for (const e of walk(s.tree)) { const l = e.sourceCodeLocation, A = (l?.startTag || l)?.attrs; if (!A || l.startOffset < code) continue; if (attr(e, 'data-qr') !== undefined) { code = l.endOffset; continue } for (const k of ['style', 'fill', 'stroke', 'stop-color', 'color', 'bgcolor', 'flood-color']) if (A[k]) { const raw = s.text.slice(A[k].startOffset, A[k].endOffset), eq = raw.indexOf('=') + 1; if (eq) scan(A[k].startOffset + eq, A[k].endOffset) } }
  for (const e of walk(s.tree)) if (e.tagName === 'script' && s.inner(e) && attr(e, 'src') === undefined) { const [a, b] = s.inner(e); if (!library(s.text.slice(a, b))) for (const t of tokens(s.text, a, b)) if (t.t === 'str') scan(t.start, t.end, true) }
  if (every) return [...[...vars.values()].flat(), ...spots].sort((a, b) => a.start - b.start)
  for (const p of spots) { if (!raw.has(p.hex)) raw.set(p.hex, []); raw.get(p.hex).push(p) }
  const text = s.text, out = [...vars].map(([name, at]) => ({ name, hex: at[0].hex, at: at.filter((x) => x.hex === at[0].hex), uses: text.split(new RegExp(`var\\(\\s*${name}(?![\\w-])`)).length - 1 }))
  for (const [hex, at] of raw) { const v = out.find((x) => x.name && x.hex === hex); if (v) { v.at.push(...at); v.uses += at.length } else out.push({ name: '', hex, at, uses: at.length }) }
  return out.filter((c) => c.uses || /^--c\d$/.test(c.name)).sort((a, b) => b.uses - a.uses)
}
export const paint = (s, c, hex) => s.edit(c.at.map((p) => ({ start: p.start, end: p.end, text: sameWay(p.was, hex) })))
/* someone else's code: long lines, or a licence at the top. Its lists and colours are not the deck's */
export const library = (js) => js.length > 12000 && (js.length / (js.split('\n').length || 1) > 900 || /^\s*(?:\/\*[!*][\s\S]{0,900}?(?:licen[sc]e|copyright|@version|MIT)|!function|\(function\s*\(\w,\s*\w\)|"use strict";\s*\(?\(\)\s*=>)/i.test(js.slice(0, 1500)) && js.length > 60000)

/* ---------- fonts ---------- */
const first = (v) => /^\s*(?:"([^"]+)"|'([^']+)'|([^,]+))/.exec(v)?.slice(1).find(Boolean)?.trim() || ''
const GENERIC = /^(serif|sans-serif|monospace|system-ui|ui-\w+(-\w+)?|cursive|inherit|initial|unset|-apple-system|blinkmacsystemfont)$/i
/* places that name a font family first */
export function fontSpots(s, family) {
  const out = [], same = (v) => (family === undefined ? !!first(v) && !/^(var\(|inherit|initial|unset)/i.test(first(v)) : first(v).toLowerCase() === family.toLowerCase())
  for (const r of allRules(s)) if (r.selector) for (const d of declarations(s.text, r.open, r.close)) { if (d.prop === 'font-family' || (d.prop.startsWith('--') && /,|["']/.test(d.value) && /font|serif|mono|sans|type|head|body|display/i.test(d.prop + d.value))) { if (same(d.value)) out.push({ start: d.vstart, end: d.vend, was: d.value }) } else if (d.prop === 'font') { const m = /(?:\d[\w.%]*(?:\s*\/\s*[\w.%()-]+)?|var\([^)]*\)|(?:clamp|min|max|calc)\((?:[^()]|\([^()]*\))*\))\s+((?:["']|[A-Za-z-]).*)$/.exec(d.value); if (m && same(m[1])) out.push({ start: d.vend - m[1].length, end: d.vend, was: m[1] }) } }
  for (const e of walk(s.tree)) { const l = e.sourceCodeLocation, a = (l?.startTag || l)?.attrs?.style; if (!a) continue; const raw = s.text.slice(a.startOffset, a.endOffset), eq = raw.indexOf('=') + 2; for (const d of declarations(s.text, a.startOffset + eq, a.endOffset - 1)) if (d.prop === 'font-family' && same(d.value.replace(/&quot;/g, '"'))) out.push({ start: d.vstart, end: d.vend, was: d.value, attr: true }) }
  return out
}
/* every font the deck names first, with the number of places */
export function families(s) { const m = new Map(); for (const p of fontSpots(s)) { const n = first(p.was.replace(/&quot;/g, '"')); if (n) m.set(n, (m.get(n) || 0) + 1) } return [...m].sort((a, b) => b[1] - a[1]) }
export const familyOf = (stack) => first(stack)
export function setFont(s, family, name, face) {
  const at = fontSpots(s, family); if (!at.length) return 0
  s.edit(at.map((p) => { const rest = p.was.slice(p.was.indexOf(',') < 0 ? p.was.length : p.was.indexOf(',')), q = p.attr || !/"/.test(p.was) ? "'" : '"'; return { start: p.start, end: p.end, text: `${GENERIC.test(name) ? name : q + name + q}${rest || (GENERIC.test(family) ? ', ' + family : ', sans-serif')}` } })); if (face) addCss(s, face); return at.length
}
/* the same selector, strong enough to win over a rule of that strength. Ids only lose to ids, however many classes there are */
export function stronger(q, need) { const ids = (x) => Math.floor(strength(x) / 1e4); while (ids(q) < Math.floor(need / 1e4)) q += ':not(#forma)'; for (let i = 0; i < 30 && strength(q) <= need; i++) q = q.startsWith(':root') ? ':root' + q : ':root ' + q; return q }
export { selectors, strength, kids, isEl }
