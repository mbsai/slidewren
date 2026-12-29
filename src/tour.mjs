// A timeline or a row of steps that is walked through: each point of interest gets a slide of its own, and the same strip of points stands on all of them.
// Where a point stands follows from one number, --at: which point is the present one. So every slide is right as it is, in print too, and to move the strip is to count from one number to the next.
import { walk, attr, kids, isEl, classes, textOf, tidy } from './source.mjs'
const T = '.fm-tour.fm-tour.fm-tour', m = (k) => `${T}[data-move="${k}"]`, tint = (n) => `color-mix(in srgb, var(--wc) ${n}%, transparent)`
export const TOURCSS = `/* a timeline that is walked through, slide by slide */
${T} { position: absolute; left: 0; top: 0; width: 100%; height: 100%; margin: 0; padding: 0; box-sizing: border-box; overflow: hidden; display: block; line-height: 1.25; pointer-events: none; counter-reset: point; --wc: var(--fm, var(--accent, currentColor)); --p: calc(88% / var(--n)) }
${T} > div { position: absolute; box-sizing: border-box; margin: 0; padding: 0; border: 0; background: none; color: inherit; min-width: 0; min-height: 0; pointer-events: auto; counter-increment: point; display: grid; gap: 0.45em; align-content: start; justify-items: center; text-align: center; --f: calc(var(--i) - var(--at)); --d: max(var(--f), -1 * var(--f)); --near: max(0, 1 - var(--d)); --dot: 0.8em; opacity: calc(0.62 + 0.38 * var(--near)) }
${T}[data-of="steps"] > div { --dot: 1.9em }
${T} > div::before { content: ""; box-sizing: border-box; width: var(--dot); height: var(--dot); border-radius: 50%; border: 0.14em solid var(--wc); background: color-mix(in srgb, var(--wc) calc(var(--near) * 100%), var(--paper, #fff)); position: relative; z-index: 1 }
${T}[data-of="steps"] > div::before { content: counter(point); display: grid; place-items: center; font-weight: 700; line-height: 1; color: color-mix(in srgb, var(--paper, #fff) calc(var(--near) * 100%), currentColor) }
${T} > div > * { margin: 0; font-size: 1em; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere }
${T} > div::after { content: ""; position: absolute; left: 50%; top: calc(var(--dot) / 2 - 1.5px); width: 100%; height: 3px; background: linear-gradient(var(--wc), var(--wc)) 0 0 / calc(clamp(0, var(--at) - var(--i), 1) * 100%) 100% no-repeat, ${tint(30)} }
${T} > div:last-child::after { content: none }
${m('middle')} { top: 5%; height: 34% }
${m('middle')} > div { width: 26%; left: calc(37% + var(--f) * 26%); top: calc(26% - var(--dot) / 2); font-size: calc(1em * (1 + 0.95 * var(--near))) }
${m('whole')} { top: 5%; height: 26% }
${m('whole')} > div { width: var(--p); left: calc(6% + var(--i) * var(--p)); top: calc(28% - var(--dot) / 2); font-size: calc(0.85em * (1 + 0.45 * var(--near))) }
${m('side')} { width: 36% }
${m('side')} > div { grid-template-columns: var(--dot) minmax(0, 1fr); gap: 0.7em; justify-items: start; align-items: center; text-align: start; height: 24%; width: 80%; left: calc(18% - var(--dot) / 2); top: calc(50% - var(--dot) / 2 + var(--f) * 24%); font-size: calc(1em * (1 + 0.55 * var(--near))) }
${m('side')} > div::after { left: calc(var(--dot) / 2 - 1.5px); top: calc(var(--dot) / 2); width: 3px; height: 100%; background: linear-gradient(var(--wc), var(--wc)) 0 0 / 100% calc(clamp(0, var(--at) - var(--i), 1) * 100%) no-repeat, ${tint(30)} }
${m('open')}::before { content: ""; position: absolute; left: 6%; right: 6%; top: calc(80% - 1.5px); height: 3px; background: ${tint(30)} }
${m('open')} > div { --near: max(0, 1 - 1.7 * var(--d)); justify-items: start; text-align: start; width: calc((1 - var(--near)) * var(--p) + var(--near) * 36%); left: calc((1 - var(--near)) * (6% + var(--i) * var(--p)) + var(--near) * 6%); top: calc((1 - var(--near)) * 80% + var(--near) * 24% - var(--dot) / 2); font-size: calc(0.85em * (1 + 2.6 * var(--near))) }
${m('open')} > div::after { content: none }
${m('wheel')} { width: 44% }
${m('wheel')}::before { content: ""; position: absolute; box-sizing: border-box; left: -96%; top: -12%; width: 124%; height: 124%; border-radius: 50%; border: 3px solid ${tint(30)} }
${m('wheel')} > div { grid-template-columns: var(--dot) minmax(0, 1fr); gap: 0.7em; justify-items: start; align-items: center; text-align: start; width: 70%; --a: clamp(-100deg, var(--f) * 19deg, 100deg); left: calc(-34% + 62% * cos(var(--a)) - var(--dot) / 2); top: calc(50% + 62% * sin(var(--a)) - var(--dot) / 2); font-size: calc(1em * (1 + 0.7 * var(--near))) }
${m('wheel')} > div::after { content: none }
${m('depth')} { width: 44% }
${m('depth')}::before { content: ""; position: absolute; left: 4%; right: 4%; top: 15%; bottom: 0; background: linear-gradient(${tint(4)}, ${tint(20)}); clip-path: polygon(49% 0, 51% 0, 100% 100%, 0 100%) }
${m('depth')} > div { --g: max(0.35, 1 + 0.85 * var(--f)); width: 90%; left: 5%; top: calc(13% + 51% / var(--g)); font-size: calc(1.9em / var(--g)); opacity: clamp(0, 1 + var(--f), min(1, 1.1 - 0.14 * var(--f))) }
${m('depth')} > div > * { opacity: clamp(0, 2 - var(--f), 1) }
${m('depth')} > div::after { content: none }
.fm-told { box-sizing: border-box; min-width: 0; display: grid; align-content: start; gap: 0.6em }
${['side', 'wheel', 'depth'].map((k) => m(k) + ' ~ .fm-told').join(', ')} { align-content: center }
.fm-told > * { margin: 0 }
.fm-told:has(> .art) { grid-template-rows: auto auto minmax(0, 1fr); align-content: stretch }
.fm-told > .art { min-width: 0; min-height: 0; width: 100%; height: 100%; display: grid; place-items: center; position: relative; inset: auto; grid-row: 3 }
.fm-told > .art > :is(svg, img) { width: 100%; height: 100%; max-width: 100%; max-height: 100%; object-fit: contain }
${['whole', 'middle'].map((k) => m(k) + ' ~ .fm-told:has(> .art)').join(', ')} { grid-template: auto minmax(0, 1fr) / 1fr 1fr; column-gap: 2em }
.fm-told > .art > .disc { width: auto; height: min(100%, 230px); min-width: 0; min-height: 0; aspect-ratio: 1 }
${['whole', 'middle'].map((k) => m(k) + ' ~ .fm-told > .art').join(', ')} { grid-area: 1 / 2 / 3 / 3 }`
/* box: where the details stand, in percent of the slide: left, top, width, height */
export const MOVES = {
  middle: { name: 'Comes to the middle', say: 'The strip rolls on until the point stands in the middle. Details below.', box: [12, 42, 76, 46] },
  whole: { name: 'The marker travels', say: 'The whole strip stays at the top, and the marker goes on. Details below.', box: [6, 35, 88, 53] },
  side: { name: 'Down the side', say: 'The strip rolls up at the left. Details beside it.', box: [41, 14, 53, 72] },
  open: { name: 'The point opens', say: 'The point grows out of the strip at the foot, and goes back into it.', box: [46, 14, 48, 56] },
  wheel: { name: 'Turns like a wheel', say: 'The points go round a large wheel at the left.', box: [44, 14, 50, 72] },
  depth: { name: 'Comes towards you', say: 'The next point comes closer along a road.', box: [47, 14, 47, 72] },
}
export const boxCss = (move) => { const [l, t, w, h] = MOVES[move].box; return { left: l + '%', top: t + '%', width: w + '%', height: h + '%' } }
/* the box a strip was made from, and every strip of that name */
const all = (s, name) => [...walk(s.tree)].filter((e) => attr(e, 'data-track') === name)
export const isStrip = (n) => classes(n).includes('fm-tour'), stripsOf = (s, name) => all(s, name).filter(isStrip), wholesOf = (s, name) => all(s, name).filter((e) => !isStrip(e))
export const pointsOf = (n) => kids(n).filter((e) => isEl(e) && attr(e, 'data-point') !== undefined)
/* the words that name a point: its first piece, or all of it where it holds nothing but words */
export const nameOf = (item) => kids(item).filter((e) => isEl(e) && !/^(svg|img|i)$/.test(e.tagName) && tidy(textOf(e)) && !classes(e).includes('art'))[0] || item
const plain = (h) => h.replace(/<(?!\/?(?:b|i|em|strong|sub|sup|br|small)\b)[^>]*>/gi, '').trim()
export const labelOf = (s, item) => { const n = nameOf(item), r = s.inner(n); return r ? plain(s.text.slice(...r)) : '' }
/* what else an item says, for its own slide */
export function restOf(s, item) { const n = nameOf(item); if (n === item) return ''; return kids(item).filter((e) => isEl(e) && e !== n && tidy(textOf(e))).map((e) => plain(s.text.slice(...s.inner(e)))).filter(Boolean).join('<br>') }
export const freeName = (s) => { let k = 1; while (s.text.includes(`data-track="track${k}"`)) k++; return 'track' + k }
export const freePoint = (L) => String(Math.max(0, ...L.map((x) => parseInt(x, 10) || 0)) + 1)
export const pointHtml = (p, i) => `<div data-point="${p.key}" style="--i: ${i}"><b>${p.label}</b></div>`
/* P: [{ key, label }], at: the key of the present one, px: the size of its words, look: style that comes along */
export function stripHtml({ name, move, steps, P, at, px, look = '' }) {
  return `<div class="fm-tour" data-track="${name}" data-move="${move}"${steps ? ' data-of="steps"' : ''} data-at="${at}" style="--n: ${P.length}; --at: ${Math.max(0, P.findIndex((p) => p.key === at))}; font-size: ${px}px${look}">\n${P.map((p, i) => '    ' + pointHtml(p, i)).join('\n')}\n  </div>`
}
/* title: the opening tag of a heading */
export function toldHtml({ move, rest, more = '', title = '<h2>', end = 'h2' }) {
  const short = rest && tidy(rest.replace(/<[^>]*>/g, '')).length <= 70 && !/<br/i.test(rest), css = Object.entries(boxCss(move)).map(([k, v]) => `${k}: ${v}`).join('; ')
  return `<div class="fm-told" style="position: absolute; ${css}">\n    ${title}${short ? rest : '[What this point is about]'}</${end}>\n    ${more || `<p>${rest && !short ? rest : '[What happened here, and why it matters]'}</p>`}\n  </div>`
}
/* one strip as the points say: words, order, new ones, ones that are gone */
export function follow(s, id, P) {
  const n = s.node(id), now = pointsOf(n), strip = isStrip(n); let changed = false
  const same = now.length === P.length && now.every((e, i) => attr(e, 'data-point') === P[i].key); if (same) { const E = now.map((e, i) => { const q = nameOf(e), r = s.inner(q); return r && labelOf(s, e) !== P[i].label ? { start: r[0], end: r[1], text: P[i].label } : null }).filter(Boolean); if (E.length) { s.edit(E); changed = true } }
  else {
    const have = new Map(now.map((e) => [attr(e, 'data-point'), s.html(e)])), last = now.at(-1), one = (p, i) => { const h = have.get(p.key); if (strip) return pointHtml(p, i); if (h) return h; const t = last ? s.html(last) : pointHtml(p, i), c = s.inner(nameOf(last)), [a] = s.range(last); return (t.slice(0, c[0] - a) + p.label + t.slice(c[1] - a)).replace(/ data-point="[^"]*"/, ` data-point="${p.key}"`) }
    const [a, b] = s.inner(n), gap = now[0] ? /\s*$/.exec(s.text.slice(a, s.range(now[0])[0]))[0] : '\n', tail = now.at(-1) ? s.text.slice(s.range(now.at(-1))[1], b) : '\n'; s.edit([{ start: a, end: b, text: P.map((p, i) => gap + one(p, i)).join('') + tail }]); changed = true
  }
  if (strip) { const q = s.node(id), at = P.findIndex((p) => p.key === attr(q, 'data-at')), st = attr(q, 'style') || '', want = { '--n': String(P.length), ...(at >= 0 ? { '--at': String(at) } : {}) }; if (Object.entries(want).some(([k, v]) => !new RegExp(`(^|;)\\s*${k}:\\s*${v}\\s*(;|$)`).test(st))) { s.setStyle(q, want); changed = true } }
  return changed
}
