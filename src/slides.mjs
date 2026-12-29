// Copying, moving, adding and removing slides as changes to the text, and keeping what counts them in step.
import { walk, kids, isEl, attr, classes, textOf, tidy, repoint } from './source.mjs'
import { rules, selectors } from './css.mjs'

export const SHOWN = /^(active|current|present|visible|show|shown|is-active|in)$/
const up = (s, n) => { const all = [...walk(s.tree)]; return all.find((p) => kids(p).includes(n)) || null }
/* a slide with the space and comments in front of it */
export function piece(s, n) { const p = up(s, n), row = p ? kids(p) : kids(s.tree); let a = row.indexOf(n), start = s.range(n)[0]; for (let i = a - 1; i >= 0; i--) { const c = row[i], l = c.sourceCodeLocation; if (!l || isEl(c) || (c.nodeName === '#text' && c.value.trim())) break; start = l.startOffset } return [start, s.range(n)[1]] }
const idsIn = (s, a, b) => [...s.where].filter(([, o]) => o >= a && o < b).map(([id, o]) => [o - a, id])

/* what in the deck depends on the number or the order of its slides */
/* the text nodes in a slide that say which slide it is: "3 / 12", or a bare "3" in something called a page number */
const PAGE = /^(\s*(?:slide|page)?\s*)(\d+)(\s*(?:\/|of|–|-|\|)\s*)(\d+)(\s*)$/i
export function pages(s, n) { const out = []; for (const e of [n, ...walk(n)]) for (const t of kids(e)) if (t.nodeName === '#text' && t.sourceCodeLocation) { const m = PAGE.exec(t.value); if (m) out.push({ t, m }); else { const one = /page|num|counter|index/i.test(attr(e, 'class') || '') && /^(\s*)(\d+)(\s*)$/.exec(t.value); if (one) out.push({ t, one }) } } return out }
/* totals kept in the code, such as "const totalSlides = 12" */
export function totals(s, was) { const out = []; for (const e of [...walk(s.tree)].filter((x) => x.tagName === 'script' && s.inner(x))) { const [a, b] = s.inner(e); for (const m of s.text.slice(a, b).matchAll(/\b((?:const|let|var)\s+|[,{]\s*)(total\w*|(?:num|n|max)_?(?:of)?_?slides?|slides?_?(?:count|total|num)\w*)(\s*[=:]\s*)(\d+)\b/gi)) if (was.includes(+m[4])) out.push({ start: a + m.index + m[0].length - m[4].length, end: a + m.index + m[0].length }) } return out }
export function counted(s, ids) {
  const N = ids.length, S = ids.map((id) => s.node(id)), css = [...walk(s.tree)].filter((e) => e.tagName === 'style').map((e) => s.html(e)).join('\n'), out = { attrs: [], dots: [], lead: [], ids: [...ids] }
  const series = (nodes, taken = () => false) => { const L = []; for (const { name } of nodes[0]?.attrs || []) { if (/^(class|style)$/.test(name)) continue; const v = nodes.map((n) => /^(\D*)(\d+)(\D*)$/.exec(attr(n, name) ?? '')); if (v.some((m) => !m || m[1] !== v[0][1] || m[3] !== v[0][3])) continue; const base = +v[0][2]; if (v.every((m, i) => +m[2] === base + i) && !taken(name, v)) L.push({ name, a: v[0][1], z: v[0][3], base, pad: v[0][2].length > 1 && v[0][2][0] === '0' ? v[0][2].length : 0 }) } return L }
  /* one slide: only what is plainly a slide number */
  if (N === 1) out.attrs = series(S).filter((a) => a.base < 2 && (/^data-(slide|index|page|n|number|step)/.test(a.name) || (a.name === 'id' && /^(s|slide|page)[-_]?$/i.test(a.a))) && !new RegExp(`[#"]${a.a}${a.base}(?![\\w-])`).test(css))
  if (N > 1) out.attrs = series(S, (name, v) => v.some((m) => (name === 'id' ? new RegExp(`#${m[0].replace(/[^\w-]/g, '\\$&')}(?![\\w-])`) : new RegExp(`\\[${name}=["']?${m[0].replace(/[^\w-]/g, '\\$&')}["']?\\]`)).test(css)))
  const inside = new Set(S.flatMap((n) => [n, ...walk(n)]))
  if (N > 1) for (const p of walk(s.tree)) { if (inside.has(p) || !s.id(p)) continue; const c = kids(p).filter(isEl); if (c.length === N && c.every((x) => x.tagName === c[0].tagName && !inside.has(x) && s.id(x)) && /^(a|button|span|li|div|i)$/.test(c[0].tagName) && c.every((x) => tidy(textOf(x)).length < 40)) out.dots.push({ ids: c.map((x) => s.id(x)), attrs: series(c), text: c.every((x, i) => tidy(textOf(x)) === String(i + 1)) }) }
  for (const c of classes(S[0]).concat(S.flatMap(classes))) if (SHOWN.test(c) && S.filter((n) => classes(n).includes(c)).length === 1 && classes(S[0]).includes(c) && !out.lead.includes(c)) out.lead.push(c)
  /* page numbers written into the slides */
  const right = S.map((n, i) => pages(s, n).some(({ m, one }) => (m ? +m[2] === i + 1 && +m[4] === N : +one[2] === i + 1)))
  out.pages = right.filter(Boolean).length >= Math.max(Math.min(2, N), N * 0.6); out.n = N; return out
}
const two = (v, pad) => (pad ? String(v).padStart(pad, '0') : String(v))
/* a link to slide 4 still goes to that slide when it has another number */
function relink(s, ids, old) { if (!old) return; const E = []; for (const n of walk(s.tree)) { const key = n.tagName === 'a' ? 'href' : 'data-lead', m = /^#(\/?)(\d+)$/.exec(attr(n, key) || ''); if (!m) continue; const k = +m[2] - (m[1] ? 0 : 1), to = ids.indexOf(old[k]); if (to >= 0 && to !== k) E.push(s.attrEdit(n, key, '#' + m[1] + (to + (m[1] ? 0 : 1)))) } if (E.length) s.edit(E) }
export function recount(s, ids, was) {
  relink(s, ids, was.ids)
  const N = ids.length, edits = [], olds = was.totals || [was.n]; const put = (e) => e && edits.push(e)
  ids.forEach((id, i) => { const n = s.node(id); for (const a of was.attrs) { const v = a.a + two(a.base + i, a.pad) + a.z; if (attr(n, a.name) !== v) put(s.attrEdit(n, a.name, v)) } })
  if (edits.length) { s.edit(edits); edits.length = 0 }
  for (const c of was.lead) ids.forEach((id, i) => { const n = s.node(id), L = classes(n), has = L.includes(c); if (has !== (i === 0)) s.setAttr(n, 'class', has ? L.filter((x) => x !== c).join(' ') : [...L, c].join(' ')) })
  for (const d of was.dots) d.ids.forEach((id, i) => { let n = s.node(id); if (!n) return; for (const a of d.attrs) s.setAttr(n = s.node(id), a.name, a.a + two(a.base + i, a.pad) + a.z); if (d.text) { const t = kids(s.node(id)).find((x) => x.nodeName === '#text' && x.value.trim()); if (t) { const l = t.sourceCodeLocation; s.edit([{ start: l.startOffset, end: l.endOffset, text: t.value.replace(/\d+/, i + 1) }]) } } })
  if (was.pages) { ids.forEach((id, i) => { for (const { t, m, one } of pages(s, s.node(id))) { const l = t.sourceCodeLocation; if (m && olds.includes(+m[4])) put({ start: l.startOffset, end: l.endOffset, text: m[1] + two(i + 1, m[2][0] === '0' ? m[2].length : 0) + m[3] + two(N, m[4][0] === '0' ? m[4].length : 0) + m[5] }); else if (one) put({ start: l.startOffset, end: l.endOffset, text: one[1] + two(i + 1, one[2][0] === '0' ? one[2].length : 0) + one[3] }) } }); if (edits.length) { const at = new Set(); s.edit(edits.filter((e) => !at.has(e.start) && at.add(e.start) && s.text.slice(e.start, e.end) !== e.text)); edits.length = 0 } }
  /* "Slide 3" in the comment above a slide, and a total kept in the code */
  ids.forEach((id, i) => { const n = s.node(id), [a] = piece(s, n), b = s.range(n)[0], m = /(<!--[^\w>]*slide\s*#?\s*)(\d+)/i.exec(s.text.slice(a, b)); if (m && +m[2] !== i + 1) edits.push({ start: a + m.index + m[1].length, end: a + m.index + m[0].length, text: String(i + 1) }) }); if (edits.length) { s.edit(edits); edits.length = 0 }
  for (const x of totals(s, olds)) if (s.text.slice(x.start, x.end) !== String(N)) edits.push({ ...x, text: String(N) })
  if (edits.length) s.edit(edits)
}

/* sections: the first slide of each says its name. of: for every slide the number of its section, or -1 */
export const PART = 'data-forma-part'
export function parts(s, ids) { const of = [], names = []; for (const id of ids) { const v = attr(s.node(id) || {}, PART); if (v !== undefined) names.push(v); of.push(names.length - 1) } return { of, names } }
export function setParts(s, ids, { of, names }) { let was = -1; ids.forEach((id, i) => { const v = of[i] >= 0 && of[i] !== was ? names[of[i]] : null; was = of[i]; if ((attr(s.node(id), PART) ?? null) !== v) s.setAttr(s.node(id), PART, v) }) }
/* what is moved belongs to the section it lands in. Between two sections it keeps its own if that is one of them, and a whole section stays one. below: it was let go under the heading of the next one */
function resettle({ of, names }, order, moved, below) {
  const now = order.map((i) => of[i]), at = order.map((x, p) => (moved.includes(x) ? p : -1)).filter((p) => p >= 0), a = at[0], b = at.at(-1), prev = now[a - 1], next = now[b + 1], own = new Set(at.map((p) => now[p])), whole = [...own].every((k) => of.every((x, i) => x !== k || moved.includes(i)))
  if (prev !== next && (whole || (own.size === 1 && !below && (own.has(prev) || own.has(next))))) return { of: now, names }
  const to = below ? (next ?? prev) : (prev ?? next); if (to !== undefined) for (const p of at) now[p] = to; return { of: now, names }
}
/* order: the old positions in their new order, e.g. [1, 0, 2]. moved: which of them somebody took to another place */
export function reorder(s, ids, order, { moved = null, below = false } = {}) {
  const P = moved?.length ? parts(s, ids) : null, was = counted(s, ids), slots = ids.map((id) => piece(s, s.node(id))), text = slots.map(([a, b]) => s.text.slice(a, b)), keep = slots.map(([a, b]) => idsIn(s, a, b))
  s.edit(order.map((from, to) => (from === to ? null : { start: slots[to][0], end: slots[to][1], text: text[from], ids: keep[from] })).filter(Boolean)); const now = order.map((i) => ids[i]); recount(s, now, was); if (P?.names.length) setParts(s, now, resettle(P, order, moved, below)); return now
}
export function remove(s, ids, i) {
  if (ids.length < 2) throw Error('A deck needs at least one slide.'); const P = parts(s, ids), was = counted(s, ids), n = s.node(ids[i]), [a, b] = piece(s, n), row = up(s, n), alone = row && row.tagName === 'section' && kids(row).filter(isEl).length === 1 ? s.range(row) : null
  s.edit([{ start: alone ? alone[0] : a, end: alone ? alone[1] : b, text: '' }]); for (const d of was.dots) { const x = s.node(d.ids[i]); if (x) { const [p, q] = piece(s, x); s.edit([{ start: p, end: q, text: '' }]) } d.ids.splice(i, 1) }
  const now = ids.filter((_, k) => k !== i); recount(s, now, was); if (P.names.length) setParts(s, now, { of: P.of.filter((_, k) => k !== i), names: P.names }); return now
}
/* puts a slide after another. html: the new slide, without the space in front */
export function insert(s, ids, i, html) {
  const was = counted(s, ids), n = s.node(ids[i]), [a, b] = piece(s, n), gap = s.text.slice(a, s.range(n)[0]).replace(/<!--[\s\S]*?-->\s*/g, ''); s.edit([{ start: b, end: b, text: (gap || '\n') + html }])
  const at = b + (gap || '\n').length, node = [...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === at), id = s.id(node)
  for (const d of was.dots) { const x = s.node(d.ids[i]); if (!x) continue; const [p, q] = piece(s, x), t = s.text.slice(p, q), lead = s.range(x)[0] - p; s.edit([{ start: q, end: q, text: t.replace(/\s+id\s*=\s*("[^"]*"|'[^']*')/g, '') }]); d.ids.splice(i + 1, 0, s.id([...walk(s.tree)].find((e) => e.sourceCodeLocation?.startTag?.startOffset === q + lead))) }
  const now = [...ids.slice(0, i + 1), id, ...ids.slice(i + 1)]; recount(s, now, was); if (attr(s.node(id), PART) !== undefined) s.setAttr(s.node(id), PART, null); return { ids: now, id }
}
/* a copy whose names do not clash with the first one */
export function copyOf(s, ids, i) {
  const n = s.node(ids[i]); let html = s.html(n); const names = [n, ...walk(n)].map((e) => attr(e, 'id')).filter(Boolean), used = new Set([...walk(s.tree)].map((e) => attr(e, 'id')).filter(Boolean)), map = new Map()
  for (const x of names) { let k = 2; const stem = x.replace(/-\d+$/, ''); while (used.has(`${stem}-${k}`)) k++; used.add(`${stem}-${k}`); map.set(x, `${stem}-${k}`) }
  const series = counted(s, ids).attrs.some((a) => a.name === 'id')
  for (const [a, b] of map) { const q = a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); html = html.replace(new RegExp(`(\\s(?:id|for|list|aria-labelledby|aria-describedby|aria-controls)\\s*=\\s*)(["']?)${q}\\2(?=[\\s>/])`, 'g'), (_, k, w) => `${k}${w}${b}${w}`).replace(new RegExp(`(href\\s*=\\s*["']|url\\(["']?)#${q}(?=["')])`, 'g'), (_, k) => `${k}#${b}`) }
  html = repoint(html, map)
  const css = []; for (const e of walk(s.tree)) if (e.tagName === 'style' && s.inner(e)) { const [a, b] = s.inner(e); for (const r of rules(s.text, a, b)) { if (!r.selector) continue; const add = []; for (const one of selectors(r.selector)) for (const [x, y] of map) { const re = new RegExp(`#${x.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`, 'g'); if (re.test(one)) add.push(one.replace(re, '#' + y)) } if (add.length) { const end = r.open - 1, tail = /\s*$/.exec(s.text.slice(r.start, end))[0].length; css.push({ start: end - tail, end: end - tail, text: ', ' + add.join(', ') }) } } }
  /* a piece with its own code: the copy gets the same code, under its own names */
  let rest = ''; for (const e of walk(s.tree)) { if (e.tagName !== 'script' || !s.inner(e)) continue; const [a, b] = s.inner(e); let t = s.text.slice(a, b); const M = [...t.matchAll(/^FormaOwn\('([^']+)'/gm)], cuts = []
    M.forEach((m, k) => { if (!map.has(m[1])) return; let end = M[k + 1]?.index ?? t.length; end = m.index + t.slice(m.index, end).replace(/\s*(\/\* slide \d+: its own piece \*\/)?\s*$/, '').length; let own = t.slice(m.index, end); for (const [x, y] of map) own = own.replace(new RegExp(`(["'\`#])${x.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`, 'g'), (_, q) => q + y); css.push({ start: a + end, end: a + end, text: '\n' + own }); cuts.push([m.index, end]) }); for (const [p, q] of cuts.reverse()) t = t.slice(0, p) + t.slice(q); rest += t + '\n' }
  const code = rest, live = names.filter((x) => new RegExp(`["'\`#]${x.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`).test(code) && !(series && x === attr(n, 'id')))
  return { html, css, live }
}
export function duplicate(s, ids, i, after = i) { const was = counted(s, ids), c = copyOf(s, ids, i); if (c.css.length) s.edit(c.css); let html = c.html; for (const x of was.lead) html = html.replace(/^(<[^>]*\sclass\s*=\s*["']?)([^"'>]*)/, (_, a, b) => a + b.split(/\s+/).filter((y) => y !== x).join(' ')); return { ...insert(s, ids, after, html), live: c.live } }
/* the code and the style of pieces that carry their own, by name: for a copy that goes elsewhere, also into another deck */
export function ownOf(s, html) {
  const names = [...html.matchAll(/\sclass="own"[^>]*\sid="([^"]+)"|\sid="([^"]+)"[^>]*\sclass="own"/g)].map((m) => m[1] || m[2]), out = []; if (!names.length) return out
  for (const e of walk(s.tree)) { if (!s.inner(e)) continue; const [a, b] = s.inner(e)
    if (e.tagName === 'script') { const t = s.text.slice(a, b), M = [...t.matchAll(/^FormaOwn\('([^']+)'/gm)]; M.forEach((m, k) => names.includes(m[1]) && out.push({ id: m[1], code: t.slice(m.index, M[k + 1]?.index ?? t.length).replace(/\s*(\/\* slide \d+: its own piece \*\/)?\s*$/, '') })) }
    if (e.tagName === 'style') for (const r of rules(s.text, a, b)) for (const id of names) if (r.selector?.includes('#' + id + ')')) out.push({ id, css: (r.media?.length ? r.media.map((m) => m + ' {').join(' ') : '') + s.text.slice(r.start, r.end) + '}'.repeat(r.media?.length || 0) }) }
  /* the movements those rules use */
  const said = out.map((x) => x.css || '').join('\n'); for (const e of walk(s.tree)) if (e.tagName === 'style' && s.inner(e)) for (const r of rules(s.text, ...s.inner(e))) if (r.at === 'keyframes' && !/^fm-/.test(r.name) && new RegExp(`animation[^;}]*[\\s:,]${r.name.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`).test(said)) out.push({ id: out[0].id, css: s.text.slice(r.start, r.end) })
  return out
}
export function giveOwn(s, parts, now) {
  const to = (x, id) => (now(id) === id ? x : x.replace(new RegExp(`(["'\`#])${id.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`, 'g'), (_, q) => q + now(id))), fresh = parts.filter((p) => !s.text.includes(`FormaOwn('${now(p.id)}'`)), code = fresh.filter((p) => p.code).map((p) => to(p.code, p.id)), css = fresh.filter((p) => p.css).map((p) => to(p.css, p.id))
  if (code.length) { const all = [...walk(s.tree)].filter((e) => e.tagName === 'script' && s.inner(e) && /^FormaOwn\('|window\.FormaOwn\s*=/m.test(s.text.slice(...s.inner(e)))).at(-1); if (all) { const b = s.inner(all)[1]; s.edit([{ start: b, end: b, text: code.join('\n') + '\n' }]) } }
  if (css.length) { const at = s.text.toLowerCase().lastIndexOf('</head'); if (at > 0) s.edit([{ start: at, end: at, text: `<style data-forma-own>\n${css.join('\n')}\n</style>\n` }]) }
}
/* what sits on nearly every slide: the page number, a logo, a line at the foot. A new slide gets it too */
function fittings(s, S, n) {
  const kind = (e) => e.tagName + '.' + classes(e).join('.'), bare = (e) => s.html(e).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, ''), least = Math.max(2, S.length * 0.6), row = kids(n).filter(isEl), top = row.findIndex((e) => [e, ...walk(e)].some((x) => /^h[1-3]$/.test(x.tagName)))
  const L = row.filter((e) => { if (/^(h[1-6]|script|style|aside)$/.test(e.tagName) || classes(e).includes('notes')) return false; const same = S.map((x) => kids(x).filter(isEl).find((y) => kind(y) === kind(e))).filter(Boolean), size = s.html(e).length; if (S.length === 1) return pages(s, e).length > 0 && size < 1500; if (same.length < least || size > 4000) return false; const plain = pages(s, e).length ? (y) => tidy(textOf(y)).replace(/\d+/g, '#') : bare; return same.filter((y) => plain(y) === plain(e)).length >= least })
  return { before: L.filter((e) => row.indexOf(e) < top).map(bare), after: L.filter((e) => row.indexOf(e) > top).map(bare) }
}
/* only a heading, dressed like the deck's other headings */
export function fresh(s, ids, i, words = 'New slide') {
  const n = s.node(ids[i]), [a, b] = s.tag(n), S = ids.map((id) => s.node(id)), h = S.slice(1).concat(S[0]).flatMap((x) => [...walk(x)]).find((e) => /^h[1-3]$/.test(e.tagName)), was = counted(s, ids); let open = s.text.slice(a, b).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '').replace(/\s+data-(?:title|notes)\s*=\s*("[^"]*"|'[^']*')/gi, ''); for (const x of was.lead) open = open.replace(new RegExp(`(class\\s*=\\s*["'][^"']*?)\\s*\\b${x}\\b`), '$1')
  const head = h ? s.text.slice(...s.tag(h)).replace(/\s+id\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '') + words + `</${h.tagName}>` : `<h2>${words}</h2>`; const pad = /\n([ \t]*)$/.exec(s.text.slice(0, a))?.[1] ?? ''; const more = fittings(s, S, n), lines = [...more.before, head, ...more.after]; return insert(s, ids, i, `${open}\n${lines.map((x) => `${pad}  ${x}\n`).join('')}${pad}</${n.tagName}>`)
}
/* what somebody set for a slide stands on its tag: its section, its custom shows, hidden, its comments. An answer that writes the slide anew must not lose it */
export const SAID = 'data-forma-said', MARKS = [PART, 'data-forma-shows', 'data-forma-hidden', SAID]
export const marksOf = (s, ids, names = MARKS) => new Map(ids.map((id) => [id, names.map((k) => [k, s.node(id) && attr(s.node(id), k)]).filter(([, v]) => v !== undefined && v !== null)]))
export function remark(s, M) { for (const [id, L] of M) for (const [k, v] of L) if (s.node(id) && attr(s.node(id), k) === undefined) s.setAttr(s.node(id), k, v) }
/* comments are for the people who work on the deck: they never go to an AI, nor into a copy that is given away */
export const unsaid = (t) => t.replace(/\sdata-forma-said=("[^"]*"|'[^']*')/g, '')
