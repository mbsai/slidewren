// What a deck's file says about movement: how slides turn, what comes on a click, which tables sort. Written as plain attributes, with one small script that reads them.
import { walk, attr } from './source.mjs'
export const TURNS = { own: 'Deck’s own', cut: 'None', fade: 'Fade', push: 'Push', rise: 'Push up', cover: 'Cover', wipe: 'Wipe', zoom: 'Zoom', flip: 'Turn over', open: 'Open', focus: 'Focus', soft: 'Soft wipe', tiles: 'Tiles', morph: 'Morph', travel: 'Camera' }
export const SPEEDS = { quick: 'Quick', normal: 'Normal', slow: 'Slow' }
export const WAYS = { fade: 'Fades in', rise: 'Comes up', left: 'From the left', grow: 'Grows', wipe: 'Is uncovered', out: 'Goes away', dim: 'Steps back', pulse: 'Draws the eye' }
/* decks made with Reveal have all of this already */
export const REVEAL = { cut: 'none', fade: 'fade', push: 'slide', flip: 'convex', zoom: 'zoom', morph: 'none' }, REVEAL_WAYS = { fade: '', rise: 'fade-up', left: 'fade-right', grow: 'grow', wipe: '' }
const el = (s, tag) => [...walk(s.tree)].find((e) => e.tagName === tag), script = (s) => [...walk(s.tree)].find((e) => e.tagName === 'script' && attr(e, 'data-forma-motion') !== undefined)
/* the script goes in with the first of these and out with the last */
export function tend(s, sel, code) {
  const need = [...walk(s.tree)].some((e) => attr(e, 'data-turns') || (attr(e, 'data-turn') || 'own') !== 'own' || attr(e, 'data-step') !== undefined || attr(e, 'data-sort') !== undefined || attr(e, 'data-door') !== undefined || attr(e, 'data-live') !== undefined || attr(e, 'data-fly') !== undefined || attr(e, 'data-wait') !== undefined || attr(e, 'data-loop') !== undefined), now = script(s), text = `<script data-forma-motion data-slides="${sel.replace(/"/g, '&quot;')}">\n/* How slides turn, what comes on a click, and tables that sort. Added by Slidewren, and used by nothing else */\n${code.trim()}\n</script>`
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
const num = (e) => +(attr(e, 'data-step') || '').split(' ')[0] || 0, way = (e) => (attr(e, 'data-step') || '').split(' ')[1] || 'fade'
/* the steps of a slide in their order, each with the things that come together */
export function stepsOf(s, slide) { const m = new Map(); inside(s, slide).forEach((e, i) => { const k = num(e) || 1000 + i; m.set(k, [...(m.get(k) || []), s.id(e)]) }); return [...m].sort((a, b) => a[0] - b[0]).map((x) => x[1]) }
const write = (s, slide, L, ways) => { L = L.filter((g) => g.length); L.forEach((g, i) => g.forEach((id) => s.setAttr(s.node(id), 'data-step', `${i + 1} ${ways.get(id) || 'fade'}`))) }
/* how: null = there from the start; one = together; each = one after another; or an order for what is there */
export function setStep(s, { slide, ids, how, each = false }) {
  const ways = new Map(inside(s, slide).map((e) => [s.id(e), way(e)])), had = stepsOf(s, slide), L = had.map((g) => g.filter((i) => !ids.includes(i)))
  if (how === null) { ids.forEach((id) => s.setAttr(s.node(id), 'data-step', null)); return write(s, slide, L, ways) }
  ids.forEach((id) => ways.set(id, how)); const known = ids.every((i) => had.some((g) => g.includes(i))); if (known && !each) return write(s, slide, had, ways)
  write(s, slide, [...L, ...(each ? ids.map((i) => [i]) : [ids])], ways)
}
export function moveStep(s, { slide, ids, by, join }) {
  const ways = new Map(inside(s, slide).map((e) => [s.id(e), way(e)])), L = stepsOf(s, slide), i = L.findIndex((g) => g.includes(ids[0])); if (i < 0) return
  if (join === true && i > 0) { L[i - 1].push(...L[i]); L.splice(i, 1) } else if (join === false && L[i].length > ids.length) { L[i] = L[i].filter((x) => !ids.includes(x)); L.splice(i + 1, 0, ids) } else if (by && L[i + by]) [L[i], L[i + by]] = [L[i + by], L[i]]
  write(s, slide, L, ways)
}
