// Jobs that concern many slides at once: the AI names the job in one short tag, and Slidewren does it. So a logo, a size or a font is done the same on every slide, whichever model is asked, and no slide is written anew for it.
import { Source, walk, attr, kids, isEl, classes, tidy, textOf, escapeText, escapeAttr } from './source.mjs'
import { addCss, addRule, setFont } from './style.mjs'
import { setTurn, setStep, setStart, setPace, TURNS, SPEEDS, WAYS } from './motion.mjs'
import { recolour, schemeOf, SCHEMES, nowOf } from './schemes.mjs'
import { brandOf } from './brand.mjs'
import * as sl from './slides.mjs'
import { arrange } from './arrange.mjs'
import { MISSING } from './seek.mjs'
export const ORDERS = /<do\b[^>]*>[\s\S]*?(?:<\/do\s*>|$)/i
/* what the AI is told */
export const askOrders = ({ fonts = [], kit, n }) => `Jobs for several slides or the whole deck
If what I ask is one of these jobs, do not write HTML. Answer only with <do> and one line for each job, and Slidewren does it. Several jobs go in one <do>.
<do>
<size of="text" by="+15%" slides="all"/>   of: text, headings or all. by: a percentage, or to="30px"
<font of="headings" name="Inter"/>   of: headings, text or all. Names: ${fonts.join(', ')}
<logo src="forma:picture-1" at="top right" size="medium" slides="all"/>   at: top or bottom, left or right. size: small, medium, large. A new logo takes the place of the old one. remove="yes" takes it away
<numbers show="yes" slides="all but 1"/>   slide numbers. show="no" hides them. size="22px" is possible
<foot slides="all but 1">words at the foot of the slides, such as a name, an event or a date</foot>
<scheme name="ocean"/>   the colours of the whole deck: ${Object.entries(SCHEMES).map(([k, x]) => `${k} (${x.name})`).join(', ')}, or one colour such as #0a5c4a
<turn kind="push" speed="normal" slides="all"/>   how slides change: ${Object.keys(TURNS).filter((k) => !/^(own|tour|atlas)$/.test(k)).map((k) => (TURNS[k].toLowerCase() === k ? k : `${k} (${TURNS[k].toLowerCase()})`)).join(', ')}. speed: quick, normal, slow
<steps slides="2-4" how="rise" of="points" start="click" time="0.6" wait="0" by="word"/>   things come one after another. Only slides and how are needed. how: ${Object.keys(WAYS).join(', ')}, or none to show all at once. of: points (lists and cards), title, pictures or all. start: click, after (each by itself when the one before is done), with (together) or open (by themselves when the slide opens). time and wait: seconds. by: word or letter, for text that is to appear bit by bit
<replace old="exact words" new="other words" slides="all"/>   the same words changed everywhere
<notes slide="3">what the speaker says on this slide</notes>
<arrange slide="3"/>   puts the pictures, words, tables and charts of a slide in order
<move slide="5" to="2"/>  <delete slide="7"/>  <copy slide="3"/>${kit ? `
<ground slides="4" to="deep"/>   background: plain, tint, bright, deep
<section n="4" kind="...">...</section>   slide 4 written anew, in simple tags. <art keep="1"/> stands for its first drawing or picture as it is, <art keep="2"/> for the second
<section after="4" kind="...">... <aside>what the speaker says, 2 or 3 sentences</aside></section>   a new slide after slide 4, always with its <aside>` : ''}
<style>.deck h2 { text-align: center }</style>   only for a look that no other job gives. No fixed colours: var(--ink), var(--accent), var(--c1)
</do>
- slides: all, or numbers such as 2-4,7, or all but 1. There are ${n} slides, numbered as they are now. If I name a part of the talk, work out its numbers from the headings.
- Do what I ask and nothing more. Never write a slide anew for a job that has its own line.
- A figure, a name or a drawing that is needed and that neither I nor the deck give: never guess it, ${MISSING}. Slidewren looks it up with me.
- If I only ask a question, answer it in plain words, with no tags, in at most 150 words.`

export function which(t, n) {
  const all = Array.from({ length: n }, (_, i) => i), v = String(t ?? 'all').toLowerCase().trim(), cut = /^(?:all\s+)?(?:but|not|except|without)\s+(.*)$/.exec(v); if (cut) { const no = new Set(which(cut[1], n)); return all.filter((i) => !no.has(i)) }
  if (!v || /^(all|every|whole)/.test(v)) return all; if (v === 'last') return [n - 1]; if (v === 'first') return [0]
  const out = new Set(); for (const p of v.replace(/last/g, n).replace(/\band\b/g, ',').split(',')) { const m = /(\d+)\s*(?:(?:-|–|to)\s*(\d*))?/.exec(p); if (!m) continue; const a = +m[1], z = /-|–|to/.test(p) ? +m[2] || n : a; for (let i = a; i <= Math.min(z, n); i++) if (i > 0) out.add(i - 1) } return [...out].sort((a, b) => a - b)
}
/* the lines of the answer, in their order */
export function readOrders(t) {
  const body = (ORDERS.exec(t)?.[0] || '').replace(/^<do\b[^>]*>|<\/do\s*>$/gi, ''), out = [], re = /<(size|font|logo|numbers|foot|scheme|turn|steps|replace|notes|move|delete|copy|ground|section|style|arrange)\b((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi; let m
  while ((m = re.exec(body))) { const kind = m[1].toLowerCase(), a = Object.fromEntries([...m[2].matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map((x) => [x[1].toLowerCase(), plain(x[2] ?? x[3] ?? x[4])])); let inner = '', whole = m[0]
    if (!m[3] && /^(foot|notes|section|style|arrange)$/.test(kind)) { const end = new RegExp(`</${kind}\\s*>`, 'gi'); end.lastIndex = re.lastIndex; const z = end.exec(body); if (!z) throw Error('The answer stops in the middle of a job. Ask again, or ask for fewer changes at once.'); inner = body.slice(re.lastIndex, z.index); re.lastIndex = end.lastIndex; whole = body.slice(m.index, end.lastIndex) }
    out.push({ kind, a, inner, whole }) }
  return out
}
const plain = (t) => String(t).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const r2 = (n) => Math.round(n * 100) / 100, has = (e, c) => classes(e).includes(c), styled = (e, k) => new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([^;]+)`).exec(attr(e, 'style') || '')?.[1].trim()
const inFoot = (s, id, c) => [...walk(s.node(id))].find((e) => has(e, c))
const append = (s, id, html) => { const [, b] = s.inner(s.node(id)); s.edit([{ start: b, end: b, text: html + '\n' }]) }

/* T: the deck to change. ids: its slides. W: what the page measured, {words: [{id, i, px, head}], slides: [{dark, still}], size, head, body}. pics: tag → {w, h, dark, clear, name} */
export function carry(T, ids, list, { W, FONTS = [], pics = new Map(), forma = false }) {
  const did = [], no = [], first = [...ids]; let now = [...ids]; const u = (W.size?.[0] || 1440) / 1440, resized = new Set(), of = (a) => which(a.slides ?? a.slide, first.length).map((i) => ({ i, id: first[i] })).filter((x) => T.node(x.id)), say = (L) => (L.length === first.length ? 'all slides' : L.length === 1 ? `slide ${L[0].i + 1}` : `slides ${L.map((x) => x.i + 1).join(', ')}`)
  const DO = {
    size({ a }) {
      const L = of(a), part = /head|title/.test(a.of || '') ? 'headings' : /all|every/.test(a.of || '') ? 'all' : 'text', to = parseFloat(a.to) || 0, by = /([+-]?)\s*([\d.]+)\s*(%|px|x)?/.exec(a.by || ''), k = (px) => (to ? to / px : !by ? 1 : by[3] === 'px' ? (px + (by[1] === '-' ? -1 : 1) * by[2]) / px : by[3] === 'x' ? +by[2] : by[1] ? 1 + ((by[1] === '-' ? -1 : 1) * by[2]) / 100 : by[2] / 100 || 1); if (!L.length || (!to && !by)) throw Error('it does not say how much')
      for (const { i, id } of L) { const kit = has(T.node(id), 'k'); if (kit) { const P = {}; for (const [v, base, on] of [['--h', 66, part !== 'text'], ['--k', 28, part !== 'headings']]) if (on) { const at = parseFloat(styled(T.node(id), v)) || 1; P[v] = String(r2(Math.max(0.4, Math.min(3, at * k(base * at))))) } T.setStyle(T.node(id), P); resized.add(id) }
        for (const w of W.words.filter((w) => w.i === i && (part === 'all' || w.head === (part === 'headings')) && (!kit || w.own))) if (T.node(w.id)) T.setStyle(T.node(w.id), { 'font-size': r2(Math.max(8, w.px * k(w.px))) + 'px' }) }
      return `${part === 'all' ? 'All words' : part === 'headings' ? 'Headings' : 'Text'} ${to ? `at ${to} px` : a.by} on ${say(L)}`
    },
    font({ a }) {
      const f = FONTS.find((x) => x.name.toLowerCase() === (a.name || '').toLowerCase().trim()) || FONTS.find((x) => x.name.toLowerCase().replace(/\W/g, '').startsWith((a.name || '?').toLowerCase().replace(/\W/g, ''))); if (!f) throw Error(`Slidewren does not have the font ${a.name}`); const face = f.files.map((x) => `@font-face { font-family: '${f.name}'; font-weight: ${x.weight}; font-style: ${x.style || 'normal'}; src: url(${T.add(x.data, 'font')}) format('woff2')${x.range ? `; unicode-range: ${x.range}` : ''} }`).join('\n'), h = !/^(text|body)$/.test(a.of || ''), b = !/head|title/.test(a.of || '')
      if (forma) { addCss(T, face); addRule(T, ':root:root', { ...(h ? { '--head': `'${f.name}', sans-serif` } : {}), ...(b ? { '--body': `'${f.name}', sans-serif` } : {}) }); /* a face that is heavy by itself had no need of bold */ if (h && W.weight < 600 && f.files.some((x) => parseInt(String(x.weight).split(' ').at(-1)) >= 600)) addCss(T, '.deck :is(h1, h2, .one, .huge, .fig) { font-weight: 700 }') } else { let n = 0; if (h && W.head) n += setFont(T, W.head, f.name, face); if (b && W.body && !(h && W.body === W.head)) n += setFont(T, W.body, f.name, face); if (!n) throw Error('Slidewren could not find where the deck sets its font') } ids.forEach((id) => has(T.node(id) || {}, 'k') && resized.add(id)); return `${f.name} for ${h && b ? 'all words' : h ? 'headings' : 'text'}`
    },
    logo({ a }) {
      const L = of(a), gone = (id) => { const e = T.node(id) && [...walk(T.node(id))].find((x) => has(x, 'fm-logo')); if (e) { const [p, q] = sl.piece(T, e); T.edit([{ start: p, end: q, text: '' }]) } }
      if (/yes|true/.test(a.remove || '')) { L.forEach((x) => gone(x.id)); return `Logo off ${say(L)}` }
      const p = pics.get(a.src); if (!p) throw Error('it names a picture that was not dropped here'); const v = /bottom/.test(a.at || '') ? 'bottom' : 'top', x = /left/.test(a.at || '') ? 'left' : /cent|middle/.test(a.at || '') ? 'centre' : 'right', H = ({ small: 36, large: v === 'top' ? 76 : 52 }[a.size] || (v === 'top' ? 48 : 40)) * u, w = Math.min((p.w / p.h) * H, 300 * u), h = (w * p.h) / p.w, side = v === 'bottom' && x === 'right' ? 130 : 44
      first.forEach((id) => L.some((q) => q.id === id) && gone(id))
      for (const { i, id } of L) { const S = W.slides[i] || {}, plate = p.clear && !!p.dark === !!S.dark; if (S.still) T.setStyle(T.node(id), { position: 'relative' })
        append(T, id, `<img class="fm-logo ${v} ${x}${p.clear && p.dark ? ' inked' : ''}" src="${a.src}" alt="${escapeAttr(a.alt || 'Logo')}" style="position: absolute; ${x === 'centre' ? `left: calc(50% - ${r2(w / 2)}px)` : `${x}: ${r2(side * u)}px`}; ${v}: ${r2((v === 'top' ? 20 : 18) * u)}px; width: ${r2(w)}px; height: ${r2(h)}px; max-width: none; margin: 0; z-index: 4; box-sizing: content-box${plate ? `; background: ${p.dark ? '#ffffff' : '#1c2430'}; padding: ${r2(6 * u)}px ${r2(10 * u)}px; border-radius: ${r2(8 * u)}px` : ''}">`) }
      if (forma) { if (v === 'top' && x !== 'centre') { const far = x === 'right' ? 'rail panel foot' : 'right foot', slim = x === 'right' ? 'right' : 'rail', me = `.slide:has(> .fm-logo.top.${x})`, not = far.split(' ').map((k) => `[data-frame="${k}"]`).join(', '), head = '> :is(h2, .top:not(.fm-logo))'
        /* the heading leaves room for it. In a coloured band the heading reaches the edge of the slide, and where it stands elsewhere the rest makes room */
        addCss(T, `${me}:not(${not}, [data-frame="${slim}"], [data-frame="panel"]) ${head} { padding-${x}: ${Math.round(w + 10)}px !important } ${me}[data-frame="band"] ${head} { padding-${x}: ${Math.round(w + 94)}px !important } ${me}:is(${not}) > .b, ${me}[data-frame="${slim}"] ${head} { margin-top: ${Math.round(Math.max(0, h + 32 - 60))}px }${x === 'left' ? ` ${me}[data-frame="panel"] ${head} { padding-top: ${Math.round(h + 40)}px }` : ''}`) } if (v === 'top' && p.clear && p.dark) addCss(T, '.slide[data-frame="band"] > .fm-logo.top.inked, .slide[data-frame="panel"] > .fm-logo.top.left.inked { background: #ffffff !important; padding: 6px 10px !important; border-radius: 8px !important }'); if (v === 'bottom' && x === 'left') addCss(T, `.slide:has(> .fm-logo.bottom.left) > .src { left: ${Math.round(w + 70)}px }`); L.forEach((q) => has(T.node(q.id), 'k') && resized.add(q.id)) } return `Logo at the ${v}${x === 'centre' ? '' : ' ' + x} of ${say(L)}`
    },
    numbers({ a }) {
      const L = of(a), on = !/no|off|hide|false/.test(a.show || a.on || 'yes'), z = parseFloat(a.size), had = first.some((id) => sl.pages(T, T.node(id)).length || inFoot(T, id, 'page')); let n = 0
      /* words and number share one footer; a deck from before may have two, one on the other */
      if (forma) for (const { id } of L) { const [f, g] = [...walk(T.node(id))].filter((e) => has(e, 'foot')); if (g) { const [, b] = T.inner(f), [x, y] = T.inner(g), [p, q] = T.range(g), t = T.text.slice(x, y); T.edit([{ start: b, end: b, text: t }, { start: p, end: q, text: '' }]) } }
      for (const { i, id } of L) { const e = inFoot(T, id, 'page') || inFoot(T, id, 'fm-no') || (had && !forma && (() => { const t = sl.pages(T, T.node(id))[0]?.t; return t && [...walk(T.node(id))].find((x) => kids(x).includes(t)) })()); if (e) { T.setStyle(e, { display: on ? null : 'none', ...(z ? { 'font-size': z + 'px' } : {}) }); n++; continue } if (!on) continue; n++
        if (forma) { const f = inFoot(T, id, 'foot'), no = `<span class="page" aria-hidden="true"${z ? ` style="font-size: ${z}px"` : ''}></span>`; if (f) { const [, b] = T.inner(f); T.edit([{ start: b, end: b, text: no }]) } else append(T, id, `<footer class="foot">${no}</footer>`) } else { if (W.slides[i]?.still) T.setStyle(T.node(id), { position: 'relative' }); append(T, id, `<div class="fm-no page-number" style="position: absolute; right: ${r2(44 * u)}px; bottom: ${r2(26 * u)}px; font-size: ${z || r2(20 * u)}px; line-height: 1.2; opacity: 0.75; z-index: 4">${i + 1}</div>`) } }
      if (!n) throw Error('there are no slide numbers to hide'); return `Slide numbers ${on ? 'on' : 'hidden on'} ${say(L)}`
    },
    foot({ a, inner }) {
      const L = of(a), t = tidy(plain(inner.replace(/<[^>]*>/g, ''))); for (const { i, id } of L) { const old = inFoot(T, id, 'fm-foot'), f = inFoot(T, id, 'foot'), mine = f && kids(f).filter(isEl).find((e) => !has(e, 'page')), e = old || mine; if (e) { const [p, q] = t ? T.inner(e) : T.range(e); T.edit([{ start: p, end: q, text: escapeText(t) }]); continue } if (!t) continue
        if (f) { const [p] = T.inner(f); T.edit([{ start: p, end: p, text: `<span class="fm-foot">${escapeText(t)}</span>` }]) } else if (forma) append(T, id, `<footer class="foot"><span class="fm-foot">${escapeText(t)}</span></footer>`); else { if (W.slides[i]?.still) T.setStyle(T.node(id), { position: 'relative' }); append(T, id, `<div class="fm-foot" style="position: absolute; left: ${r2(44 * u)}px; bottom: ${r2(26 * u)}px; font-size: ${r2(20 * u)}px; line-height: 1.2; opacity: 0.75; z-index: 4">${escapeText(t)}</div>`) } }
      /* the source line ends where these words begin */ if (forma) addCss(T, `.k:has(.fm-foot) > .src { bottom: 26px; right: ${Math.round(Math.min(700, 150 + t.length * 9.5))}px }`); return t ? `“${t.slice(0, 50)}” at the foot of ${say(L)}` : `Words at the foot off ${say(L)}`
    },
    scheme({ a }) { if (brandOf(nowOf(T))?.strict) throw Error('this deck keeps to the colours of an organisation'); const k = (a.name || a.color || '').trim().toLowerCase(), key = SCHEMES[k] || /^#/.test(k) ? k : Object.keys(SCHEMES).find((x) => SCHEMES[x].name.toLowerCase() === k); if (!schemeOf(key)) throw Error(`there is no colour scheme ${a.name}`); recolour(T, key); return `Colours: ${SCHEMES[key]?.name || key}` },
    turn({ a }) { const k = (a.kind || '').toLowerCase(), sp = SPEEDS[a.speed] ? a.speed : 'normal', L = of(a); if (!TURNS[k]) throw Error(`there is no transition ${a.kind}`); if (L.length === first.length) setTurn(T, { id: first[0], ids: now, at: 0, kind: k, speed: sp, all: true, reveal: W.reveal }); else for (const { i, id } of L) setTurn(T, { id, ids: now, at: i, kind: k, speed: sp, reveal: W.reveal }); return `Transition: ${TURNS[k]}${sp === 'normal' ? '' : ', ' + SPEEDS[sp].toLowerCase()}, ${say(L)}` },
    steps({ a }) {
      const L = of(a), off = /none|no|off/.test(a.how || ''), how = Object.hasOwn(WAYS, a.how || '') ? a.how : 'fade', start = /^(after|with|open)$/.exec((a.start || '').trim())?.[1] || 'click', secs = (v, top) => Math.min(top, Math.max(0, Math.round((parseFloat(v) || 0) * 100) / 100)), by = /^(word|letter)/.exec(a.by || '')?.[1] || '', want = /title|head/.test(a.of || '') ? 'title' : /pict|image|draw|chart/.test(a.of || '') ? 'pictures' : /all|every/.test(a.of || '') ? 'all' : 'points', pace = { time: secs(a.time, 20) || null, wait: secs(a.wait, 60), by }; let n = 0
      for (const { id } of L) {
        const E = [...walk(T.node(id))].filter((e) => T.id(e) && isEl(e)), pick = (f) => E.filter(f).map((e) => T.id(e)), up = new Map(E.flatMap((e) => kids(e).map((c) => [c, e]))), row = pick((e) => { const p = up.get(e); return e.tagName === 'div' && p && /^(row|dates|duo|pyramid)$/.test(classes(p).find((c) => /^(row|dates|duo|pyramid)$/.test(c)) || '') }), li = row.length ? row : pick((e) => e.tagName === 'li' && !/^(nav|svg)$/.test(up.get(e)?.tagName))
        const within = (e, f) => { for (let p = up.get(e); p; p = up.get(p)) if (f(p)) return true; return false }, title = pick((e) => /^h[12]$/.test(e.tagName)).slice(0, 1), art = pick((e) => (/^(img|video)$/.test(e.tagName) || (e.tagName === 'svg' && attr(e, 'data-fm-chart') !== undefined) || attr(e, 'data-fm-chart') !== undefined) && !within(e, (p) => attr(p, 'data-fm-chart') !== undefined || li.includes(T.id(p)) || p.tagName === 'nav'))
        const Q = off ? pick((e) => attr(e, 'data-step') !== undefined) : want === 'points' ? li : want === 'title' ? title : want === 'pictures' ? art : E.map((e) => T.id(e)).filter((x) => title.includes(x) || li.includes(x) || art.includes(x)); if (!Q.length) continue; n++
        if (off) { setStep(T, { slide: id, ids: Q, how: null }); continue }
        setStep(T, { slide: id, ids: Q, how: null }); setStep(T, { slide: id, ids: Q, how, each: true }); setPace(T, { ids: Q, ...pace })
        /* the first of them opens with the slide or on a click, the others follow it */
        if (start === 'open') { setStart(T, { slide: id, ids: [Q[0]], start: 'open' }); }
        if (start !== 'click') Q.slice(1).forEach((x) => setStart(T, { slide: id, ids: [x], start: start === 'with' ? 'with' : 'after' }))
      }
      if (!n) throw Error(off ? 'nothing there comes in on a click' : want === 'points' ? 'there are no lists or cards on these slides' : `there is no ${want === 'title' ? 'title' : 'picture'} to bring in on these slides`)
      const what = { points: 'Lists and cards come', title: 'The title comes', pictures: 'Pictures and charts come', all: 'Everything comes' }[want]; return off ? `Everything shows at once on ${say(L)}` : `${what} ${start === 'with' ? 'in together' : start === 'open' ? 'in by itself' : want === 'title' ? 'in' : 'one by one'}${by ? `, ${by} by ${by}` : ''} on ${say(L)}`
    },
    replace({ a }) { const was = a.old || a.from || '', to = a.new ?? a.to ?? ''; if (!was) throw Error('it does not say which words'); const E = [], L = of(a); for (const { id } of L) for (const e of [T.node(id), ...walk(T.node(id))]) if (!/^(script|style)$/.test(e.tagName)) for (const t of kids(e)) if (t.nodeName === '#text' && t.sourceCodeLocation) { const l = t.sourceCodeLocation, raw = T.text.slice(l.startOffset, l.endOffset); for (const w of new Set([was, escapeText(was)])) for (let i = raw.indexOf(w); i >= 0; i = raw.indexOf(w, i + w.length)) if (!E.some((x) => x.start === l.startOffset + i)) E.push({ start: l.startOffset + i, end: l.startOffset + i + w.length, text: escapeText(to) }) } if (!E.length) throw Error(`“${was.slice(0, 50)}” does not stand on ${say(L)}`); T.edit(E.sort((x, y) => x.start - y.start)); return `“${was.slice(0, 40)}” is now “${to.slice(0, 40)}”, ${E.length} time${E.length > 1 ? 's' : ''}` },
    notes({ a, inner }) { const [x] = of(a), t = escapeText(tidy(plain(inner.replace(/<[^>]*>/g, ' ')))); if (!x) throw Error('there is no such slide'); const e = [...walk(T.node(x.id))].find((n) => n.tagName === 'aside' && has(n, 'notes')); if (e) { const [p, q] = T.inner(e); T.edit([{ start: p, end: q, text: t }]) } else append(T, x.id, `<aside class="notes" hidden>${t}</aside>`); return `Notes for slide ${x.i + 1}` },
    move({ a }) { const [x] = of(a), to = Math.max(1, Math.min(now.length, parseInt(a.to) || (/last|end/.test(a.to || '') ? now.length : 1))) - 1; if (!x) throw Error('there is no such slide'); const from = now.indexOf(x.id), o = now.map((_, i) => i); o.splice(to, 0, ...o.splice(from, 1)); now = sl.reorder(T, now, o); return `Slide ${x.i + 1} moved to place ${to + 1}` },
    delete({ a }) { const L = a.slide || a.slides ? of(a) : []; if (!L.length) throw Error('it does not say which slide'); if (L.length >= now.length) throw Error('a deck needs at least one slide'); for (const x of L) now = sl.remove(T, now, now.indexOf(x.id)); return `Took out ${say(L)}` },
    copy({ a }) { const [x] = of(a); if (!x || !(a.slide || a.slides)) throw Error('it does not say which slide'); now = sl.duplicate(T, now, now.indexOf(x.id)).ids; return `A copy of slide ${x.i + 1}` },
    ground({ a }) { const L = of(a).filter((x) => has(T.node(x.id), 'k')), g = (a.to || '').toLowerCase(); if (!L.length || !/^(plain|tint|bright|deep)$/.test(g)) throw Error('that is not possible here'); for (const { id } of L) T.setAttr(T.node(id), 'class', [...classes(T.node(id)).filter((c) => !/^g-/.test(c)), ...(g === 'plain' ? [] : ['g-' + g])].join(' ')); return `Background ${g} on ${say(L)}` },
    arrange({ a, inner, whole }) { const [x] = a.slide || a.slides ? of(a) : [{ i: W.cur, id: first[W.cur] }]; if (!x) throw Error('there is no such slide'); const A = W.pieces?.[x.i]; if (!A) throw Error('Slidewren could not measure that slide'); const X = new Source(inner.replace(/<(piece\b(?:[^>"']|"[^"]*"|'[^']*')*?)\s*\/?>(?:\s*<\/piece\s*>)?/gi, '<$1></piece>').replace(/<(\/?)(?:col|column)\b/gi, '<$1stack')), body = [...walk(X.tree)].find((e) => e.tagName === 'body'); const r = arrange(T, x.id, A, /<piece/i.test(inner) ? body : null, (a.heading || '').trim()); r.no.forEach((t) => no.push(`Slide ${x.i + 1}: ${t}.`)); void whole; return `${r.n} pieces on slide ${x.i + 1} put in order` },
    style({ inner }) { const css = inner.replace(/@import[^;]+;?/gi, '').replace(/url\(\s*["']?(?:https?:)?\/\/[^)]*\)/gi, 'none').replace(/<\/?style[^>]*>/gi, '').trim(); if (!css) throw Error('it is empty'); addCss(T, css); return 'A style of its own' },
  }
  for (const o of list) { if (o.kind === 'section') continue; try { did.push(DO[o.kind](o)) } catch (e) { no.push(`${o.kind === 'foot' ? 'Words at the foot' : o.kind[0].toUpperCase() + o.kind.slice(1)}: ${e.message}.`) } }
  return { did, no, ids: now, resized }
}
/* drawings and pictures that stay, put back where the answer asks for them by number */
export function kept(html, s, id) {
  const n = id && s.node(id); if (!n || !/<art\b[^>]*\bkeep\b/i.test(html)) return html; const A = [...walk(n)].filter((e) => has(e, 'art')).map((e) => [...walk(e)].find((x) => /^(svg|img)$/.test(x.tagName))).filter(Boolean)
  return html.replace(/<art\b[^>]*\bkeep(?:\s*=\s*["']?(\d+)?[^\s"'>/]*["']?)?[^>]*?(?:\/>|>\s*<\/art\s*>)/gi, (whole, k) => { const e = A[(+k || 1) - 1], cut = e?.tagName === 'img' && /\s(?:panel|part)\s*=\s*(?:"[^"]*"|'[^']*')/i.exec(whole)?.[0]; if (cut) return `<art>${s.html(e).replace(/^<img\b/i, () => '<img' + cut)}</art>`; return e ? `<art>${/(?:^|\s)(disc|sign)(?:\s|$)/.test((e.parentNode?.attrs || []).find((x) => x.name === 'class')?.value || '') ? s.html(e).replace(/^<svg\b/i, '<svg data-sign=""') : s.html(e)}</art>` : '' })
}
/* the deck as a list of slides without the insides of its drawings: enough to decide, and short */
export const slim = (s, ids) => ids.map((id, i) => `<!-- slide ${i + 1} -->\n${s.html(s.node(id)).replace(/<svg\b[\s\S]*?<\/svg>/gi, (v) => `<svg>${tidy([...new Set([...v.matchAll(/data-(?:draw|name)="([^"]+)"/g)].map((m) => m[1]))].join(', ')) || 'a drawing'}</svg>`).replace(/\sdata-fm-chart="[^"]*"/g, '')}`).join('\n\n')
export { textOf }
