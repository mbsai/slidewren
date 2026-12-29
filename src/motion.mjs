// What a deck's file says about movement: how slides turn, what comes on a click, which tables sort. Written as plain attributes, with one small script that reads them.
import { walk, attr } from './source.mjs'
export const TURNS = { own: 'Deck’s own', cut: 'None', fade: 'Fade', push: 'Push', rise: 'Push up', cover: 'Cover', wipe: 'Wipe', zoom: 'Zoom', flip: 'Turn over', open: 'Open', focus: 'Focus', soft: 'Soft wipe', tiles: 'Tiles', morph: 'Morph', travel: 'Camera', tour: 'Timeline', atlas: 'Map' }
export const SPEEDS = { quick: 'Quick', normal: 'Normal', slow: 'Slow' }
export const GROUPS = {
  'Comes in': { fade: 'Fades in', rise: 'Comes up', down: 'Comes down', left: 'From the left', right: 'From the right', grow: 'Grows', zoom: 'Settles from large', wipe: 'Is uncovered', blur: 'Comes into focus', turn: 'Turns into view', bounce: 'Bounces in' },
  'Draws the eye': { pulse: 'Draws the eye', shake: 'Shakes', spin: 'Turns round once', dim: 'Steps back' },
  'Goes away': { out: 'Goes away', leave: 'Leaves to the right', shrink: 'Shrinks away', cover: 'Is covered up' },
}
export const WAYS = Object.assign({}, ...Object.values(GROUPS))
/* decks made with Reveal have all of this already */
export const REVEAL = { cut: 'none', fade: 'fade', push: 'slide', flip: 'convex', zoom: 'zoom', morph: 'none' }, REVEAL_WAYS = { fade: '', rise: 'fade-up', left: 'fade-right', grow: 'grow', wipe: '' }
const el = (s, tag) => [...walk(s.tree)].find((e) => e.tagName === tag), script = (s) => [...walk(s.tree)].find((e) => e.tagName === 'script' && attr(e, 'data-forma-motion') !== undefined)
/* the script goes in with the first of these and out with the last */
export function tend(s, sel, code) {
  const need = [...walk(s.tree)].some((e) => attr(e, 'data-turns') || (attr(e, 'data-turn') || 'own') !== 'own' || attr(e, 'data-step') !== undefined || attr(e, 'data-sort') !== undefined || attr(e, 'data-door') !== undefined || attr(e, 'data-lead') !== undefined || /^#(next|back|first|last|return)$/.test(attr(e, 'href') || '') || attr(e, 'data-live') !== undefined || attr(e, 'data-fly') !== undefined || attr(e, 'data-wait') !== undefined || attr(e, 'data-loop') !== undefined), now = script(s), text = `<script data-forma-motion data-slides="${sel.replace(/"/g, '&quot;')}">\n/* How slides turn, what comes on a click, and tables that sort. Added by Slidewren, and used by nothing else */\n${code.trim()}\n</script>`
  if (!need) { if (now) { const [a, b] = s.range(now); s.edit([{ start: a, end: s.text[b] === '\n' ? b + 1 : b, text: '' }]) } return }
  if (now) { const [a, b] = s.range(now); if (s.text.slice(a, b) !== text) s.edit([{ start: a, end: b, text }]); return }
  const at = s.text.toLowerCase().lastIndexOf('</body'), p = at < 0 ? s.text.length : at; s.edit([{ start: p, end: p, text: text + '\n' }])
}
/* the page itself. A file that leaves out its <html> tag gets one */
const page = (s) => { let h = el(s, 'html'); if (!h?.sourceCodeLocation?.startTag) { const d = /^\uFEFF?(\s|<!--[\s\S]*?-->)*<!doctype[^>]*>/i.exec(s.text), p = d ? d[0].length : s.text[0] === '\uFEFF' ? 1 : 0; s.edit([{ start: p, end: p, text: '<html>' }]); h = el(s, 'html') } return h }
const listed = (s) => (attr(el(s, 'html') || {}, 'data-turns') || '').split('|')
/* Reveal's own word for a morph stands on both slides */
const morphs = (s, ids, i) => i > 0 && [ids[i], ids[i - 1]].every((x) => attr(s.node(x) || {}, 'data-auto-animate') !== undefined) && attr(s.node(ids[i]), 'data-auto-animate-restart') === undefined
/* one slide, or all of them: then new slides follow too. at: the slide's place, for slides that the deck's code makes and that have no piece of the file to write on */
export function setTurn(s, { id, ids, at, kind, speed = 'normal', all, reveal }) {
  if (reveal) { const v = REVEAL[kind], pace = { quick: 'fast', slow: 'slow' }[speed] || null; const M = ids.map((x, i) => (all || x === id ? kind === 'morph' && i > 0 : morphs(s, ids, i))), any = M.some(Boolean) || ids.some((x) => attr(s.node(x), 'data-auto-animate') !== undefined)
    if (any) ids.forEach((x, i) => { const auto = M[i] || M[i + 1]; s.setAttr(s.node(x), 'data-auto-animate', auto ? '' : null); s.setAttr(s.node(x), 'data-auto-animate-restart', auto && !M[i] && i && (M[i - 1]) ? '' : null) })
    for (const i of all ? ids : [id]) { s.setAttr(s.node(i), 'data-transition', kind === 'own' ? null : v); s.setAttr(s.node(i), 'data-transition-speed', kind === 'own' ? null : pace) } return }
  const v = kind === 'own' ? null : speed === 'normal' || kind === 'cut' ? kind : `${kind} ${speed}`
  if (!id) { const L = listed(s); if (all) { s.setAttr(page(s), 'data-turns', null); s.setAttr(page(s), 'data-turn', v) } else { while (L.length <= at) L.push(''); L[at] = v ?? (attr(page(s), 'data-turn') ? 'own' : ''); s.setAttr(page(s), 'data-turns', L.some(Boolean) ? L.join('|').replace(/\|+$/, '') : null) } return }
  if (all) { for (const i of ids) if (attr(s.node(i), 'data-turn') !== undefined) s.setAttr(s.node(i), 'data-turn', null); s.setAttr(page(s), 'data-turn', v) }
  else s.setAttr(s.node(id), 'data-turn', v ?? (attr(el(s, 'html'), 'data-turn') ? 'own' : null))
}
export function turnOf(s, id, reveal, at = 0, ids = []) {
  const n = id ? s.node(id) : {}; if (!n) return ['own', 'normal', false]; if (reveal) { if (morphs(s, ids, at)) return ['morph', { fast: 'quick', slow: 'slow' }[attr(n, 'data-transition-speed')] || 'normal', false]; const v = attr(n, 'data-transition'), k = Object.keys(REVEAL).find((x) => REVEAL[x] === v); return [k || 'own', { fast: 'quick', slow: 'slow' }[attr(n, 'data-transition-speed')] || 'normal', false] }
  const own = id ? attr(n, 'data-turn') : listed(s)[at] || undefined, v = own ?? attr(el(s, 'html') || {}, 'data-turn') ?? 'own', [k, sp] = v.split(' '); return [TURNS[k] ? k : 'own', SPEEDS[sp] ? sp : 'normal', own === undefined && v !== 'own']
}
/* seconds until the next slide comes by itself. One slide, or the whole deck */
export const waitOf = (s, id) => { const own = id && attr(s.node(id) || {}, 'data-wait'), all = attr(el(s, 'html') || {}, 'data-wait'); return { own: own === undefined ? null : +own || 0, all: +all || 0, loop: attr(el(s, 'html') || {}, 'data-loop') !== undefined } }
export function setWait(s, { id, ids, all, seconds }) { const v = seconds > 0 ? String(seconds) : null; if (all) { for (const i of ids) if (attr(s.node(i), 'data-wait') !== undefined) s.setAttr(s.node(i), 'data-wait', null); s.setAttr(page(s), 'data-wait', v) } else s.setAttr(s.node(id), 'data-wait', v ?? (attr(el(s, 'html') || {}, 'data-wait') ? '0' : null)) }
export const setLoop = (s, on) => s.setAttr(page(s), 'data-loop', on ? '' : null)
const inside = (s, slide) => [...walk(s.node(slide))].filter((e) => attr(e, 'data-step') !== undefined)
const num = (e) => parseFloat(attr(e, 'data-step')) || 0, way = (e) => (attr(e, 'data-step') || '').split(' ')[1] || 'fade'
/* data-pace, beside data-step: "0.6s" how long it takes, "+0.3s" how long it waits, "after" the one before is done, "word" or "letter" by "letter" */
export function paceOf(e) { const t = ` ${attr(e, 'data-pace') || ''} `, f = (r) => { const m = r.exec(t); return m ? +m[1] : null }; return { time: f(/ ([\d.]+)s /), wait: f(/ \+([\d.]+)s /) || 0, after: / after /.test(t), by: / (word|letter) /.exec(t)?.[1] || '' } }
const paceText = (p) => [p.time ? `${p.time}s` : '', p.wait ? `+${p.wait}s` : '', p.after ? 'after' : '', p.by].filter(Boolean).join(' ') || null
const setP = (s, id, o) => { const n = s.node(id); s.setAttr(n, 'data-pace', paceText({ ...paceOf(n), ...o })) }
/* the order of a slide: what comes by itself when it opens, then what each click brings. A whole number is a click; what stands behind the point is the order within it, and 0.… comes without a click */
function orderOf(s, slide) { const m = new Map(), auto = []; inside(s, slide).map((e, i) => [num(e) || 1000 + i, s.id(e)]).sort((a, b) => a[0] - b[0]).forEach(([n, id]) => { const k = Math.floor(n); if (!k) auto.push(id); else m.set(k, [...(m.get(k) || []), id]) }); return { auto, clicks: [...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]) } }
/* the clicks of a slide in their order, each with the things that come with it */
export { orderOf }
export const stepsOf = (s, slide) => orderOf(s, slide).clicks
function write(s, slide, { auto, clicks }, ways) {
  const place = new Map(inside(s, slide).map((e, i) => [s.id(e), i])), out = [], at = (k, L) => { const plain = k && L.every((id, i) => (!i || (place.get(id) ?? 1e6 + i) > (place.get(L[i - 1]) ?? 1e6 + i - 1)) && !paceOf(s.node(id)).after); L.forEach((id, i) => out.push([id, plain || (k && !i) ? String(k) : String(+(k + (i + (k ? 0 : 1)) / 1000).toFixed(3)), i])) }
  at(0, auto); clicks.filter((g) => g.length).forEach((g, i) => at(i + 1, g))
  for (const [id, n, i] of out) { s.setAttr(s.node(id), 'data-step', `${n} ${ways.get(id) || 'fade'}`); if (!i && paceOf(s.node(id)).after) setP(s, id, { after: false }) }
}
/* all there is to one animation, to give to another thing */
export const moveOf = (s, slide, id) => { const n = s.node(id); return n && attr(n, 'data-step') !== undefined ? { how: way(n), pace: paceOf(n), start: startOf(s, slide, id).start } : null }
export function giveMove(s, { slide, ids, move }) { setStep(s, { slide, ids, how: move.how, each: true }); ids.forEach((id) => setP(s, id, { ...move.pace, after: false })); if (move.start !== 'click') for (const id of ids) setStart(s, { slide, ids: [id], start: move.start }) }
const waysOf = (s, slide) => new Map(inside(s, slide).map((e) => [s.id(e), way(e)]))
/* how: null = there from the start; one = together; each = one after another; or an order for what is there */
export function setStep(s, { slide, ids, how, each = false }) {
  const ways = waysOf(s, slide), had = orderOf(s, slide), without = (g) => g.filter((i) => !ids.includes(i)), rest = { auto: without(had.auto), clicks: had.clicks.map(without) }
  if (how === null) { ids.forEach((id) => { s.setAttr(s.node(id), 'data-step', null); s.setAttr(s.node(id), 'data-pace', null) }); return write(s, slide, rest, ways) }
  ids.forEach((id) => ways.set(id, how)); const known = ids.every((i) => had.auto.includes(i) || had.clicks.some((g) => g.includes(i))); if (known && !each) return write(s, slide, had, ways)
  write(s, slide, { auto: rest.auto, clicks: [...rest.clicks, ...(each ? ids.map((i) => [i]) : [ids])] }, ways)
}
/* when the picked things start: click, open (with the slide), with or after the one before */
export function startOf(s, slide, id) { const { auto, clicks } = orderOf(s, slide), a = auto.indexOf(id), i = clicks.findIndex((g) => g.includes(id)), after = paceOf(s.node(id)).after; if (a >= 0) return { start: after ? 'after' : auto.slice(0, a).some((x) => paceOf(s.node(x)).after) ? 'with' : 'open', click: -1, clicks: clicks.length, first: !a, of: auto.length }; const g = clicks[i] || [], j = g.indexOf(id); return { start: j > 0 ? (after ? 'after' : 'with') : 'click', click: i, clicks: clicks.length, first: !auto.length && i === 0 && j === 0, of: g.length } }
export function setStart(s, { slide, ids, start }) {
  if (start !== 'open') { const o = orderOf(s, slide), all = [...o.auto, ...o.clicks.flat()]; for (const id of all.filter((x) => ids.includes(x))) startOne(s, slide, id, start); return }
  const ways = waysOf(s, slide), o = orderOf(s, slide), auto = o.auto.filter((x) => !ids.includes(x)), k = auto.findIndex((id) => paceOf(s.node(id)).after); auto.splice(k < 0 ? auto.length : k, 0, ...ids); ids.forEach((id) => setP(s, id, { after: false }))
  write(s, slide, { auto, clicks: o.clicks.map((g) => g.filter((x) => !ids.includes(x))) }, ways)
}
function startOne(s, slide, id, start) {
  const ways = waysOf(s, slide), o = orderOf(s, slide), G = [o.auto, ...o.clicks], i = G.findIndex((g) => g.includes(id)); if (i < 0) return
  if (start === 'click') { const j = G[i].indexOf(id); if (!i || j) G.splice(i + 1, 0, G[i].splice(j)); setP(s, id, { after: false }) }
  else { if (i && !G[i].indexOf(id) && (i > 1 || G[0].length)) { G[i - 1].push(...G[i]); G.splice(i, 1) } setP(s, id, { after: start === 'after' }) }
  write(s, slide, { auto: G[0], clicks: G.slice(1) }, ways)
}
export const setPace = (s, { ids, ...o }) => ids.forEach((id) => setP(s, id, o))
/* the other points come as this one does: the same way, time and start, in the order of the list */
export function setAlike(s, { slide, ids, from }) {
  const { start } = startOf(s, slide, from), p = paceOf(s.node(from)), how = way(s.node(from))
  setStep(s, { slide, ids, how, each: true }); ids.forEach((id) => setP(s, id, { ...p, after: false }))
  if (start === 'open') { setStart(s, { slide, ids, start }); return }
  if (start !== 'click') ids.slice(1).forEach((id) => setStart(s, { slide, ids: [id], start }))
}
/* can it go earlier or later? */
export function canMove(s, slide, id, by) { const o = orderOf(s, slide), i = o.clicks.findIndex((g) => g.includes(id)), G = i < 0 ? o.auto : o.clicks[i] || [], j = G.indexOf(id); return Boolean((G[j + by] && (i < 0 || G.some((x) => paceOf(s.node(x)).after))) || (i >= 0 && o.clicks[i + by])) }
/* earlier or later: within its click where things follow one another, else the whole click changes places */
export function moveStep(s, { slide, ids, by, join }) {
  const ways = waysOf(s, slide), o = orderOf(s, slide), L = o.clicks, i = L.findIndex((g) => g.includes(ids[0])), G = i < 0 ? o.auto : L[i], j = G.indexOf(ids[0]); if (j < 0) return
  if (join === true && i > 0) { L[i - 1].push(...L[i]); L.splice(i, 1) } else if (join === false && i >= 0 && L[i].length > ids.length) { L[i] = L[i].filter((x) => !ids.includes(x)); L.splice(i + 1, 0, ids) }
  else if (by && G[j + by] && (i < 0 || G.some((x) => paceOf(s.node(x)).after))) { const k = j + by, A = G.map((x) => paceOf(s.node(x)).after); [G[j], G[k]] = [G[k], G[j]]; G.forEach((x, n) => { if (paceOf(s.node(x)).after !== A[n]) setP(s, x, { after: A[n] }) }) }
  else if (by && i >= 0 && L[i + by]) [L[i], L[i + by]] = [L[i + by], L[i]]
  write(s, slide, o, ways)
}
