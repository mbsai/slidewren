// What a chat is asked, and how its answer is read. The same words go to a chat window by copy and paste, or to an AI service with a key.
import { MISSING } from './seek.mjs'
import { Source, TAGS, walk, kids, isEl, attr, classes, textOf, tidy } from './source.mjs'
import { rules, selectors, declarations } from './css.mjs'
import { ownSheet, addCss, library } from './style.mjs'
import { match } from './merge.mjs'
import * as sl from './slides.mjs'
import { slidesLike } from './bring.mjs'
const flat = (s) => s.replace(/\s+/g, '')

const fence = (kind, s) => '```' + kind + '\n' + s.trim() + '\n```'
const PICTURES = (s) => (TAGS.test(s) ? ((TAGS.lastIndex = 0), '\n- Pictures, fonts and films are written as short tags such as forma:picture-1. Copy each tag exactly. They become the real files again later.') : '')
const KEEP = 'Change only what I ask for. Keep every other word, number, class, id, link and picture exactly as it is.'
const LOCAL = '- The deck must work without internet: no links to outside scripts, fonts or pictures.'
const BLOCKS = `Answer with change blocks, and nothing else. One block for each place that changes:

<<<<<<< OLD
a few lines copied exactly from the deck, enough to be found in one place only
=======
the same lines, changed
>>>>>>> NEW

- OLD must be copied letter for letter, spaces included, and must occur once in the deck.
- To add something, put the line before it in OLD, and that line plus the new part in NEW.
- To remove something, leave NEW empty.
- Do not write "rest unchanged" anywhere.`

/* a chart is asked for by its settings: its drawing stays at home and is made again from what comes back */
const LATER = '<svg data-later=""></svg>'
export const unpainted = (html) => html.replace(/(<figure\b[^>]*\sdata-fm-chart="[^"]*"[^>]*>)\s*<svg\b[\s\S]*?<\/svg>\s*(?=<\/figure>)/g, `$1${LATER}`)
export const askCharts = (html) => (html.includes('data-fm-chart=') ? `
- A figure with data-fm-chart is a chart. Slidewren draws it from that attribute, so change only the attribute, never the drawing, and leave ${LATER} as it stands. It holds JSON with every quote written as &quot;. Leave out what you do not change, never what is there.
  type: columns, bars, stacked (upright), across (stacked, on their side), full, lines, area, pie, ring and others. labels: the names. series: [{name, values}]. tones: a colour for each series. xName and yName: names of the axes. thick: width of the bars, 15 to 100. size: [width, height, letter size] in pixels. If you change the size, give the figure the same width and height in its style.
  Names beside bars and across: each stands on one line as soon as there is width for it. For names on one line, make the chart wider or the letters a little smaller. room: the share of the width that the names get, 10 to 75, or null for as much as they need. keyAt: the place of the legend: right, left, above or below, all outside the plot. noKey: true takes it away.` : '')
/* every chart in an answer gets its drawing: the old one if nothing about it changed, else a new one. B: the deck as it was sent */
export function paint(T, B, make) {
  const charts = (s) => [...walk(s.tree)].filter((e) => attr(e, 'data-fm-chart') !== undefined && s.inner(e)), data = (e) => { try { const d = JSON.parse(attr(e, 'data-fm-chart')); return d && Array.isArray(d.series) && Array.isArray(d.labels) ? d : null } catch { return null } }
  const old = charts(B).map((e) => ({ d: data(e), raw: attr(e, 'data-fm-chart'), html: B.text.slice(...B.inner(e)) })), px = (e, k) => +(new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([\\d.]+)px`).exec(attr(e, 'style') || '')?.[1] || 0), same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const jobs = charts(T).map((e, i) => ({ id: T.id(e), i, e, later: /data-later|^\s*$/.test(T.text.slice(...T.inner(e))) })).filter((j) => j.later || !old.some((o) => o.raw === attr(j.e, 'data-fm-chart')))
  for (const { id, i, later } of jobs) {
    const e = T.node(id), got = data(e), was = old.find((o) => o.raw === attr(e, 'data-fm-chart') || (o.d && same(o.d, got))) || null, put = (text, raw) => { const [a, b] = T.inner(T.node(id)); T.edit([{ start: a, end: b, text }]); if (raw !== undefined) T.setAttr(T.node(id), 'data-fm-chart', raw) }
    if (!got) { if (later && old[i]) put(old[i].html, old[i].raw); continue }
    const o = was?.d || old[i]?.d, w = px(e, 'width'), h = px(e, 'height'), had = Array.isArray(got.size) && got.size.length === 3 && got.size.every((v) => v > 0) ? got.size : o?.size; if (!had) continue
    const asked = !o?.size || !same(had, o.size), size = asked || !w ? [...had] : [w, h || had[1], had[2]], still = o?.size && Math.abs(size[0] - o.size[0]) < 2 && Math.abs(size[1] - o.size[1]) < 2 && size[2] === o.size[2]
    if (was && still) { if (later) put(was.html, was.raw); continue }
    const d = { ...got, size }, svg = make(d, size); if (!svg) { if (later && old[i]) put(old[i].html, old[i].raw); continue }
    put(`\n${svg}\n`, JSON.stringify(d)); if (asked && w) T.setStyle(T.node(id), { width: size[0] + 'px', ...(h ? { height: size[1] + 'px' } : {}) })
  }
}

export function askSlide({ words, html, css, size, picked, n, of, more = '', titles = [] }) {
  return `This is slide ${n} of ${of} in an HTML presentation. ${words.trim()}

${KEEP}${picked ? `\nI mean this part of the slide:\n${fence('html', unpainted(picked))}` : ''}${titles.length > 1 ? `\nThe slides of the deck, only so that you know where this one stands: ${titles.map((t, i) => `${i + 1}. ${t}`).join('  ')}\n` : ''}

How to answer
- One html code block with the whole slide, from its first tag to its last. Leave nothing out, even what stays the same.
- If new styles are needed, put them in one <style> block after the slide, inside the same code block. They will apply to this slide only.
- The slide is ${size[0]} by ${size[1]} pixels. Everything must fit, with no scrolling and nothing overlapping.${askCharts(html)}${PICTURES(html)}
${LOCAL}${more}

The slide
${fence('html', unpainted(html))}

The styles it uses now
${fence('css', css || '/* none */')}
`
}
export function askNew({ words, html, css, size, n, titles, more = '' }) {
  return `Write one new slide for an HTML presentation. It goes after slide ${n}. ${words.trim()}

The slides so far: ${titles.map((t, i) => `${i + 1}. ${t}`).join('  ')}

How to answer
- One html code block with the whole new slide. Use the same outer tag and classes as the slide below, so it looks like part of the same deck.
- If new styles are needed, put them in one <style> block after the slide, inside the same code block. They will apply to the new slide only.
- The slide is ${size[0]} by ${size[1]} pixels. Everything must fit, with no scrolling and nothing overlapping.
- Do not make up facts or numbers. If something is missing, ${MISSING}. What changes from day to day, such as weather, prices, rates or scores, counts as missing.
- Take the look from the slide below: its fonts, colours and margins. Do not take its arrangement: choose one that suits the new slide.
${askCharts(html)}
${LOCAL}${more}

A slide from the deck, for its look
${fence('html', unpainted(html))}

Its styles
${fence('css', css || '/* none */')}
`
}
export function askDeck({ words, text, n, more = '' }) {
  return `This is a whole HTML presentation with ${n} slides. ${words.trim()}

${KEEP}

${BLOCKS}
- If most of the deck has to change, answer with the complete new file in one html code block instead, from <!DOCTYPE html> to </html>.${PICTURES(text)}
${LOCAL}${more}

The deck
${fence('html', text)}
`
}
export function askCode({ words, parts, says, n }) {
  return `This is part of an HTML presentation whose slides are drawn by JavaScript. The slide I am looking at is number ${n} and shows:
${says}

${words.trim()}

${KEEP}

${BLOCKS}
- Below are only the parts of the file that belong to this slide, not the whole file.${PICTURES(parts)}

${fence('js', parts)}
`
}
/* files that were dropped into the request */
export const askFiles = (L) => { const P = L.filter((f) => f.tag), W = L.filter((f) => f.words !== undefined); return `${P.length ? `

Pictures I give you with this request${P.some((f) => f.seen) ? ', in this order' : ' (you cannot see them. Write about them only what I say in my request. Do not say what a plot shows, rises, falls or proves if I did not say so)'}:
${P.map((f) => `- src="${f.tag}": the file ${f.name.replace(/["<>]/g, '')}, ${f.w} by ${f.h} pixels${f.w > f.h * 1.25 ? ', wide' : f.h > f.w * 1.25 ? ', tall' : ''}`).join('\n')}
- Copy the src exactly. In simple tags a picture is <art><img src="${P[0].tag}" alt="what it shows"/></art>, also in an item. In HTML it is <img src="${P[0].tag}" alt="what it shows">.
- Show a plot or photo whole, large, and never cropped or stretched. The heading says what it shows. If I want all of them on one slide, put every one of them there, in this order, each with its own caption, and leave none out. Take captions from my words, else from the file names. Read no number off a plot unless it is printed there and you can see it.` : ''}${W.map((f) => `

The file ${f.name.replace(/["<>]/g, '')}, for its facts and numbers only:
${fence('text', f.words)}`).join('')}` }
/* the answer was tried on the slide, and something is wrong with how it looks */
export const askMend = (faults) => `I put your answer on the slide and looked at it. This is wrong:

${faults.slice(0, 8).map((f) => '- ' + f).join('\n')}

Send the whole answer again, in the same form, with this put right. Keep the content and everything that was good. If words do not fit, use fewer words or fewer pieces, not a smaller size. If things overlap, give each its own place.`
/* some blocks did not fit: ask for those again */
export const askAgain = (missed) => `Some of your change blocks could not be used, because the OLD part was not found in the deck exactly once.

${missed.map((m, i) => `${i + 1}. This OLD part ${m.why}:\n${fence('', m.old || '(empty)')}`).join('\n\n')}

Send only these changes again. Copy the OLD part letter for letter from the deck as I first sent it, with enough lines around it that it can be found in one place only.

${BLOCKS}
`
/* only the page out of an answer */
export const strip = (t) => { const f = [...t.matchAll(/```[\w-]*[ \t]*\r?\n([\s\S]*?)(?:\r?\n```|$)/g)].map((m) => m[1]).sort((a, b) => b.length - a.length)[0]; return (f && /<\w/.test(f) ? f : t).trim() + '\n' }
/* long code that others wrote stays at home: a short line stands in for it */
export function light(s) {
  let t = s.text, n = 0; const out = [], E = []; for (const e of walk(s.tree)) if (e.tagName === 'script' && attr(e, 'src') === undefined && s.inner(e)) { const [a, b] = s.inner(e), c = t.slice(a, b); if (library(c)) { const tag = `/* forma:code-${++n}: ${Math.round(c.length / 1024)} KB of library code. Leave this line as it is. */`; out.push([`forma:code-${n}`, c]); E.push([a, b, tag]) } }
  for (const [a, b, tag] of E.reverse()) t = t.slice(0, a) + tag + t.slice(b); return { text: t, code: out }
}
export const heavy = (t, code) => code.reduce((x, [tag, c]) => x.replace(new RegExp(`/\\*\\s*${tag}(?!\\d)[^*]*\\*/|${tag}(?!\\d)`), () => c), t)

/* ---------- reading the answer ---------- */
const LAZY = /(?:<!--|\/\*|\/\/|^\s*\[)[^\n]{0,80}\b(?:rest (?:of|unchanged|stays|is|remains)|remain(?:s|ing|der)?\b|unchanged|existing (?:code|content|slides|styles)|same as (?:before|above)|as before|other slides|previous (?:code|content|slides)|keep (?:the )?(?:rest|other))[^\n]{0,80}/gim
const DOTS = /^\s*(?:\.\.\.|…|<!--\s*(?:\.\.\.|…)\s*-->|\/\/\s*(?:\.\.\.|…)|\/\*\s*(?:\.\.\.|…)\s*\*\/)\s*$/gm
function lazy(t, base) { for (const re of [LAZY, DOTS]) for (const m of t.matchAll(re)) if (!base.includes(m[0].trim()) && !/to fill in/i.test(m[0])) return m[0].trim() }
const short = (z) => Object.assign(Error(`The answer seems to leave parts out (“${z.slice(0, 60)}”). Ask the chat to write them in full.`), { anyway: true })
export function pieces(t) { const out = [], re = /^[ \t]*<{5,9}[^\n]*\n([\s\S]*?)^[ \t]*={5,9}[ \t]*\r?\n([\s\S]*?)^[ \t]*>{5,9}[^\n]*$/gm; for (const m of t.matchAll(re)) out.push({ old: m[1].replace(/\r?\n$/, ''), now: m[2].replace(/\r?\n$/, '') }); return out }
const fences = (t) => [...t.matchAll(/^[ \t]*(`{3,}|~{3,})([\w-]*)[^\n]*\n([\s\S]*?)(?:^[ \t]*\1[ \t]*$|(?![\s\S]))/gm)].map((m) => ({ kind: m[2].toLowerCase(), text: m[3], open: !/(`{3,}|~{3,})[ \t]*$/.test(m[0].trimEnd()) }))
/* → {pieces} | {whole} | {part, css} . Throws with a reason a person can act on */
export function read(reply, base = '', anyway = false) {
  const t = reply.replace(/\r\n/g, '\n').replace(/^\ufeff/, ''); if (!t.trim()) throw Error('The answer is empty.')
  const p = pieces(t), begun = (t.match(/^[ \t]*<{5,9}[^\n]*$/gm) || []).length; if (begun) { if (begun > p.length) throw Error('The answer stops in the middle of a change. Ask the chat to continue, or to send it again in full.'); const z = !anyway && p.map((x) => lazy(x.now, base)).find(Boolean); if (z) throw short(z); return { pieces: p } }
  const F = fences(t), html = F.filter((f) => /<[a-z!]/i.test(f.text) && !/^(css|js|javascript|json|bash|text)$/.test(f.kind)).sort((a, b) => b.text.length - a.text.length), best = html.find((f) => /<!doctype|<html[\s>]/i.test(f.text)) || html[0]
  let body = best ? best.text : t.slice(Math.max(0, t.search(/<(?:!doctype|[a-z][\w-]*[\s>])/i)), t.lastIndexOf('>') + 1); if (!/<[a-z]/i.test(body)) throw Error('There is no HTML in this answer.')
  const z = !anyway && lazy(body, base); if (z) throw short(z)
  if (/<!doctype|<html[\s>]/i.test(body)) { if (!/<\/html\s*>/i.test(body) && (/<\/html\s*>/i.test(base) || !/<\/body\s*>/i.test(body))) throw Error('The answer stops before the end of the file. Ask the chat to continue, or to send it again in full.'); return { whole: body.trim() + '\n' } }
  const extra = F.filter((f) => f.kind === 'css' && f !== best).map((f) => f.text).join('\n'), s = new Source(body), out = []; let css = extra
  const root = [...walk(s.tree)].find((e) => e.tagName === 'body'), top = [...kids([...walk(s.tree)].find((e) => e.tagName === 'head') || {}), ...kids(root || {})].filter((n) => isEl(n) && n.sourceCodeLocation)
  for (const n of top) { if (n.tagName === 'style') { css += '\n' + s.text.slice(...(s.inner(n) || [0, 0])); if (!n.sourceCodeLocation.endTag) throw Error('The answer stops in the middle of the styles. Ask the chat to send it again in full.'); continue } if (n.tagName === 'link') continue; if (!n.sourceCodeLocation.endTag && !/^(img|br|hr|input)$/.test(n.tagName)) throw Error('The answer stops before the end of the slide. Ask the chat to send it again in full.'); out.push(s.html(n)) }
  if (!out.length && !css.trim()) throw Error('There is no slide in this answer.'); return { parts: out, css: css.trim() }
}

const loosely = (t) => { const L = t.trim().match(/[\p{L}\p{N}_$]+|\s+|[^\s\p{L}\p{N}_$]/gu) || [], word = (x) => /[\p{L}\p{N}_$]/u.test(x); let re = ''; L.forEach((x, i) => { if (!x.trim()) { re += word(L[i - 1] || '') && word(L[i + 1] || '') ? '\\s+' : '\\s*'; return } if (i && L[i - 1].trim() && !(word(x) && word(L[i - 1]))) re += '\\s*'; re += x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') }); return new RegExp(re, 'gu') }
/* old → new pieces, each found in exactly one place of the text that was sent */
/* spans: only these parts of the text were sent, so only they count */
export function place(base, list, spans) {
  const E = [], missed = [], inside = (a, z) => !spans || spans.some(([x, y]) => a >= x && z <= y), spots = (x) => { const out = []; for (let i = base.indexOf(x); i >= 0 && out.length < 3; i = base.indexOf(x, i + 1)) if (inside(i, i + x.length)) out.push(i); return out }; for (const p of list) { if (!p.old.trim()) { missed.push({ ...p, why: 'does not say where it goes' }); continue }
    const at = spots(p.old); let a = at[0], n = at.length, len = p.old.length, now = p.now
    /* spaces are where chats are careless: match without minding them, and give the new lines the deck's own indent */
    if (!n) { const L = [...base.matchAll(loosely(p.old))].filter((m) => inside(m.index, m.index + m[0].length)); n = L.length; if (n) { a = L[0].index; len = L[0][0].length; const mine = /[ \t]*$/.exec(base.slice(0, a))[0], its = /^\s*?([ \t]*)\S/.exec(p.old)?.[1] || ''; now = p.now.trim().split('\n').map((l, i) => (!i || !l.trim() ? l : mine.startsWith(its) ? mine.slice(its.length) + l : l)).join('\n') } }
    if (n !== 1) { missed.push({ ...p, why: n ? 'fits more than one place' : 'is not in the deck' }); continue } let e = a + len; if (!now && base[e] === '\n') e++; E.push({ start: a, end: e, text: now }) }
  E.sort((x, y) => x.start - y.start); for (let i = 1; i < E.length; i++) if (E[i].start < E[i - 1].end) { missed.push({ old: base.slice(E[i].start, E[i].end), now: E[i].text, why: 'overlaps another change' }); E.splice(i--, 1) }
  let t = base; for (const e of E.reverse()) t = t.slice(0, e.start) + e.text + t.slice(e.end); return { text: t, done: E.length, missed }
}

/* styles from an answer, held to one slide */
export function scope(css, id, slideClasses, taken) {
  const names = new Map(); let c = css.replace(/@import[^;]+;/g, ''); for (const r of rules(c)) if (r.at === 'keyframes' && taken.has(r.name)) names.set(r.name, `${r.name}-${id}`)
  for (const [a, b] of names) c = c.replace(new RegExp(`(@(?:-webkit-)?keyframes\\s+)${a}(?![\\w-])|(animation(?:-name)?\\s*:[^;}]*?)(?<![\\w-])${a}(?![\\w-])`, 'g'), (_, x, y) => (x || y) + b)
  const at = `:where(#${id})`, one = (s) => { if (s.includes('#' + id)) return [s]; const rest = s.replace(/^(?::root|html|body)(?![\w-])\s*/, ''); if (!rest) return [at]; if (rest !== s) return [`${at} ${rest}`]; const first = /^[^\s>+~]+/.exec(s)[0], own = slideClasses.some((k) => new RegExp(`\\.${k.replace(/[^\w-]/g, '\\$&')}(?![\\w-])`).test(first)) || /^(section|article)(?![\w-])/.test(first); if (/^(\*|[a-z][\w-]*)/i.test(s) && !own) return [`${at} ${s}`]
    return own ? [/^[.:#[]/.test(s) ? at + s : s.replace(/^([a-z][\w-]*)/i, '$1' + at)] : [`${at} ${s}`] }
  const E = rules(c).filter((r) => r.selector).map((r) => ({ a: r.start, b: r.open - 1, text: selectors(r.selector).flatMap(one).join(', ') + ' ' })); for (const e of E.reverse()) c = c.slice(0, e.a) + e.text + c.slice(e.b); return { css: c.trim(), names }
}
/* the deck as the chat would have it. sent: {text, how: 'slide' | 'new' | 'deck' | 'code', at, ids} */
export function theirs(answer, B, ids, at, how, spans) {
  const T = new Source(B.text, { assets: B.assets, enc: B.enc, name: B.name }); T.back(B.keep()); const missed = []
  if (answer.pieces) { const r = place(B.text, answer.pieces, spans); if (!r.done) throw Error(`Slidewren could not find where ${r.missed.length === 1 ? 'the change goes' : 'the changes go'}. The old text in the answer ${r.missed[0]?.why || 'is missing'}. Ask the chat to copy it exactly from the deck.`); return { T: new Source(r.text, { assets: B.assets, enc: B.enc }), missed: r.missed } }
  /* one slide, wrapped up as a page of its own: take the slide out of its wrapping */
  if (answer.whole && ids?.length && how !== 'deck') { const X = new Source(answer.whole), found = slidesLike(X, B, ids); if (found.length < Math.max(2, ids.length * 0.6)) { const body = [...walk(X.tree)].find((e) => e.tagName === 'body'), old = new Set(rulesOf(B).map((r) => flat(B.text.slice(r.start, r.end)))), L = found.length ? found.map((id) => X.node(id)) : kids(body).filter((e) => isEl(e) && !/^(script|style|link|nav|header|footer)$/.test(e.tagName)); answer = { parts: L.map((e) => X.html(e)), css: rulesOf(X).filter((r) => !/^(html|body|\*|:root|\*,.*)$/.test((r.selector || '').trim()) && !old.has(flat(X.text.slice(r.start, r.end))) && !(r.at && r.at !== 'keyframes')).map((r) => r.media.map((m) => m + '{').join('') + X.text.slice(r.start, r.end) + '}'.repeat(r.media.length)).join('\n') } } }
  if (answer.whole) return { T: new Source(B.take(answer.whole), { assets: B.assets, enc: B.enc }), missed }
  if (!ids?.length) throw Error('This answer holds a single slide, but the deck draws its slides with code. Ask the chat for change blocks instead.')
  if (!answer.parts.length && how === 'new') throw Error('There is no slide in this answer.')
  const n = T.node(ids[at]), used = new Set([...walk(T.tree)].map((e) => attr(e, 'id')).filter(Boolean)); let id = how === 'new' ? '' : attr(n, 'id'); if (!id) { let k = ids.length + 1; id = how === 'new' ? `slide-${k}` : `slide-${at + 1}`; while (used.has(id)) id = `slide-${++k}` }
  const frames = new Set(rulesOf(T).filter((r) => r.at === 'keyframes').map((r) => r.name)), { css, names } = answer.css ? scope(answer.css, id, classes(n), frames) : { css: '', names: new Map() }
  let parts = answer.parts.map((h) => { let x = T.take(h); for (const [a, b] of names) x = x.replace(new RegExp(`(?<![\\w-])${a}(?![\\w-])`, 'g'), b); return x })
  if (parts.length) { const S = new Source(parts[0]), e = [...walk(S.tree)].find((x) => x.sourceCodeLocation?.startTag?.startOffset === 0 || S.id(x)); if (css || (how !== 'new' && attr(n, 'id'))) { S.setAttr(S.node(S.id(e)), 'id', id); parts[0] = S.text } }
  else if (css && !attr(n, 'id')) T.setAttr(n, 'id', id)
  if (how === 'new') { let list = ids; parts.forEach((h, k) => { const r = sl.insert(T, list, at + k, h); list = r.ids }) }
  else if (parts.length) { const [a, z] = T.range(T.node(ids[at])), gap = /\n[ \t]*$/.exec(T.text.slice(0, a))?.[0] || '\n'; T.edit([{ start: a, end: z, text: parts.join(gap), ids: [[0, ids[at]]] }]) }
  if (css) addCss(T, css); return { T, missed, id }
}
const rulesOf = (s) => [...walk(s.tree)].filter((e) => e.tagName === 'style' && s.inner(e)).flatMap((e) => rules(s.text, ...s.inner(e)))

/* which text the answer was written from: the one it shares most lines with */
export function nearest(whole, list) { const L = whole.split('\n').map((l) => l.trim()).filter((l) => l.length > 8); let best = list[0], top = -1; for (const c of list) { const h = new Set(c.text.split('\n').map((l) => l.trim())), n = L.filter((l) => h.has(l)).length; if (n > top) { top = n; best = c } } return best }

/* which words went and which came. → [{same}|{was, now}] */
export function words(a, b) { const A = a.split(/(\s+)/).filter(Boolean), B = b.split(/(\s+)/).filter(Boolean), out = []; let i = 0, j = 0; const gap = (x, y) => { if (x > i || y > j) out.push({ was: A.slice(i, x).join(''), now: B.slice(j, y).join('') }) }
  for (const [x, y] of match(A.map((w) => w.trim() || ' '), B.map((w) => w.trim() || ' '))) { gap(x, y); const l = out.at(-1); l?.same !== undefined ? (l.same += B[y]) : out.push({ same: B[y] }); i = x + 1; j = y + 1 } gap(A.length, B.length)
  /* one lone space between two changes is part of the change */
  for (let k = 1; k < out.length - 1; k++) if (out[k].same !== undefined && !out[k].same.trim() && out[k - 1].was !== undefined && out[k + 1].was !== undefined) { out[k - 1].was += out[k].same + out[k + 1].was; out[k - 1].now += out[k].same + out[k + 1].now; out.splice(k--, 2) } return out }

/* what a reader would see change: words that went and words that came, slide by slide */
export function reads(M, W, idsM, idsW) {
  const blocks = (s, id) => { const n = s.node(id), out = []; const go = (e) => { if (/^(script|style)$/.test(e.tagName)) return; if (kids(e).some((c) => c.nodeName === '#text' && c.value.trim())) out.push(tidy(textOf(e))); else kids(e).filter(isEl).forEach(go) }; if (n) go(n); return out }
  return idsW.map((id, i) => { const a = idsM.includes(id) ? blocks(M, id) : [], b = blocks(W, id), gone = a.filter((x) => !b.includes(x)), come = b.filter((x) => !a.includes(x)); return { id, i, fresh: !idsM.includes(id), pairs: Array.from({ length: Math.max(gone.length, come.length) }, (_, k) => [gone[k] || '', come[k] || '']) } })
}
export { ownSheet, declarations }
