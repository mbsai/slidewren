// The html and the dress of things to try: What if, Numbered notes, A grid to click, and the newer forms of quiz and slider. Used by the windows (toys.js) and by what the AI writes (kit.mjs).
import { escapeAttr as A, escapeText as X } from './source.mjs'
import { formula, say, withUnit, curve } from './sums.mjs'
export const TRIED = /class="art graph"|data-play="(?:what|pins|plate)"|data-kind="typed"|data-run\b|class="picks"/
export const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f']
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M7 4.5v15l12-7.5z"/><path class="halt" d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>', WAY = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="line" d="${d}"/></svg>`
export const player = (sec) => `<button type="button" class="player" data-play-steps="${+sec || 2}" aria-label="Play">${PLAY}</button>`
/* a slider that is worked with buttons or as a path of stages: the hidden slider still holds where it stands */
export const picks = (names, sec, label) => `<div class="picks" role="group" aria-label="${A(label || 'Steps')}">${sec ? player(sec) : ''}${names.map((n, i) => `<button type="button" data-to="${i}" aria-pressed="${!i}">${X(n)}</button>`).join('')}</div>`
export const runner = (n) => `<div class="runner"><button type="button" data-go="-1" aria-label="Back">${WAY('M15 5l-7 7 7 7')}</button><output>1 / ${n}</output><button type="button" data-go="1" aria-label="Next">${WAY('M9 5l7 7-7 7')}</button><span class="score" role="status"></span></div>`
export const typed = (q, d) => `<div class="typed"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${A(q.ask)}" data-answer="${A((q.accept || '').split('\n').map((t) => t.trim()).filter(Boolean).join(' | '))}"${+q.near ? ` data-near="${+q.near}"` : ''}${q.unit ? ` data-unit="${A(q.unit)}"` : ''}>${q.unit ? `<span>${X(q.unit)}</span>` : ''}</div>
<div class="acts"><button type="button" data-check>${X(d.check || 'Check')}</button>${q.hint ? `<button type="button" data-hint>${X(d.hintWord || 'Hint')}</button>` : ''}<button type="button" data-show>${X(d.showWord || 'Show the answer')}</button></div>
${q.hint ? `<p class="hint" role="status">${X(q.hint)}</p>\n` : ''}<p class="truth">${X(withUnit((q.accept || '').split('\n').find((t) => t.trim())?.trim() || '', q.unit))}</p>`

/* ---------- quizzes. d: { kind, look, run, check, q: [{ ask, why, a: [{ t, right, re, u }] }] }. own: the words with the html they had ---------- */
const escapeAttr = A, escapeText = X, kept = (now = '', own) => (own && own[0] === now ? own[1] : X(now))
export const filled = (q) => q.a.filter((a) => a.t.trim()), re = (a) => (a.re?.trim() ? ` data-say="${escapeAttr(a.re.trim())}"` : ''), but = (at, t) => `<button type="button"${at}>${t}</button>`
export const runs = (d) => d.run && d.kind !== 'flip' && d.q.length > 1
/* things to put in order or to pair stand mixed, always in the same way, and never as the answer has them */
const mixed = (L) => { const M = [...L.filter((_, i) => i % 2), ...L.filter((_, i) => !(i % 2))]; return M }
const checker = (d) => but(' data-check', escapeText(d.check || 'Check'))
const ANSWERS = {
  '': (q) => filled(q).map((a) => but((a.right ? ' data-right' : '') + re(a), kept(a.t, a.own))).join('\n'),
  tf: (q) => ANSWERS[''](q),
  many: (q, d) => [...filled(q).map((a) => but(`${a.right ? ' data-right' : ''} aria-pressed="false"`, kept(a.t, a.own))), checker(d)].join('\n'),
  order: (q) => mixed(filled(q).map((a, i) => but(` data-n="${i + 1}"`, kept(a.t, a.own)))).join('\n'),
  match: (q) => { const L = filled(q), R = mixed(L.map((a, i) => but(` data-p="${i + 1}" data-side`, kept(a.u || '', a.uOwn)))); return `<div class="pairs">\n${L.map((a, i) => but(` data-p="${i + 1}"`, kept(a.t, a.own)) + '\n' + R[i]).join('\n')}\n</div>` },
  typed: (q, d) => typed(q, d),
  guess: (q, d) => { const [lo, hi] = [+q.min || 0, +q.max || 0], mid = Math.round((lo + hi) / 2), unit = q.unit || ''; return `<output>${escapeText(`${say(mid, 1, d.lang)} ${unit}`.trim())}</output>\n<input type="range" min="${lo}" max="${hi}" step="${stepOf(lo, hi)}" value="${mid}" data-answer="${+q.answer || 0}" data-unit="${escapeAttr(unit)}" aria-label="${escapeAttr(q.ask)}">\n${checker(d)}\n<p class="truth">${escapeText(`${say(+q.answer || 0, 4, d.lang)} ${unit}`.trim())}</p>` },
}
export const stepOf = (lo, hi) => { const w = hi - lo; return w > 0 && w <= 10 ? 0.1 : w > 2000 ? 10 ** Math.floor(Math.log10(w) - 2) : 1 }
export const quizHtml = (d, lang) => { d = { ...d, lang }; return `<div class="b quiz" data-play="quiz"${d.kind ? ` data-kind="${d.kind}"` : ''}${d.look ? ` data-look="${d.look}"` : ''}${runs(d) ? ' data-run=""' : ''} style="--cols: ${runs(d) ? 1 : d.q.length}">\n${d.q.map((q, i) => (d.kind === 'flip' ? `<div><button type="button" class="flip" aria-pressed="false"><span class="front">${kept(q.ask, q.own)}</span><span class="back">${kept(q.why, q.whyOwn)}</span></button></div>` : `<div${runs(d) && !i ? ' class="on"' : ''}><h3>${kept(q.ask, q.own)}</h3>\n${ANSWERS[d.kind || ''](q, d)}\n<p class="why" role="status">${kept(q.why, q.whyOwn)}</p></div>`)).join('\n')}${runs(d) ? '\n' + runner(d.q.length) : ''}\n</div>` }

/* ---------- What if. d: { knobs: [{ name, min, max, step, value, unit }], sums: [{ name, f, unit, dec }], plot: which knob, or -1 } ---------- */
const decs = (s) => Math.min(4, (String(s).split('.')[1] || '').length)
export const valuesOf = (d) => Object.fromEntries(d.knobs.map((k, i) => [LETTERS[i], +k.value]))
export function whatHtml(d, lang) {
  const v = valuesOf(d), names = Object.keys(v), P = d.plot >= 0 && d.knobs[d.plot] ? curve({ knob: { ...d.knobs[d.plot], key: LETTERS[d.plot], min: +d.knobs[d.plot].min, max: +d.knobs[d.plot].max }, sum: d.sums[0], vals: v, lang }) : ''
  return `<div class="b whatif" data-play="what"${P ? ` data-plot="${LETTERS[d.plot]}"` : ''}>\n<div class="knobs">\n${d.knobs.map((k, i) => `<label><span>${X(k.name)}</span><output>${X(withUnit(say(+k.value, decs(k.step), lang), k.unit))}</output><input type="range" min="${+k.min}" max="${+k.max}" step="${+k.step || 1}" value="${+k.value}" data-key="${LETTERS[i]}"${k.unit ? ` data-unit="${A(k.unit)}"` : ''} aria-label="${A(k.name)}"></label>`).join('\n')}\n</div>\n<div class="sums" aria-live="polite">\n${d.sums.map((s) => { const f = formula(s.f, names); return `<div data-f="${A(s.f)}"${s.unit ? ` data-unit="${A(s.unit)}"` : ''} data-dec="${+s.dec || 0}"><b>${X(f.error ? '–' : withUnit(say(f.run(v), +s.dec || 0, lang), s.unit))}</b><span>${X(s.name)}</span></div>` }).join('\n')}\n</div>${P ? `\n<svg class="curve" viewBox="0 0 640 380" role="img" aria-label="${A(`${d.sums[0].name} over ${d.knobs[d.plot].name}`)}">${P}</svg>` : ''}\n</div>`
}
export const whatLacks = (d) => { const names = d.knobs.map((_, i) => LETTERS[i]); for (const [i, k] of d.knobs.entries()) { if (!k.name.trim()) return `Give slider ${LETTERS[i]} a name.`; if (!(+k.min < +k.max)) return `Slider ${LETTERS[i]}: the highest number has to be larger than the lowest.`; if (+k.value < +k.min || +k.value > +k.max) return `Slider ${LETTERS[i]}: it has to start between its lowest and its highest number.`; if (!(+k.step > 0)) return `Slider ${LETTERS[i]}: the steps have to be larger than 0.` } for (const [i, s] of d.sums.entries()) { if (!s.name.trim()) return `Give result ${i + 1} a name.`; const f = formula(s.f, names); if (f.error) return `Result ${i + 1}: ${f.error}` } return '' }

/* ---------- Numbered notes. d: { art: html of the picture, r: width / height, pins: [{ x, y, name, text }], way: '' | 'one' } ---------- */
export const pinsHtml = (d) => `<div class="b pins" data-play="pins"${d.way ? ` data-way="${d.way}"` : ''}>\n<div class="pinned"><div class="hold" style="--r: ${+(+d.r || 1.5).toFixed(4)}">${d.art}${d.pins.map((p, i) => `<button type="button" class="pin" data-n="${i}" aria-pressed="${d.way === 'one' && !i}" aria-label="${A(`${i + 1}: ${p.name || p.text}`)}" style="left: ${+(+p.x).toFixed(1)}%; top: ${+(+p.y).toFixed(1)}%">${i + 1}</button>`).join('')}</div></div>\n<div class="tells">\n${d.pins.map((p, i) => `<div data-n="${i}"${i ? '' : ' class="on"'}><i aria-hidden="true">${i + 1}</i><div>${p.name.trim() ? `<h3>${X(p.name)}</h3>` : ''}${p.own && p.own[0] === p.text ? p.own[1] : p.text.split(/\n+/).filter((t) => t.trim()).map((t) => `<p>${X(t.trim())}</p>`).join('')}</div></div>`).join('\n')}\n</div>\n</div>`

/* ---------- A grid to click. d: { rows, cols, heads, look, groups: [{ name, text }], cells: [group number from 1, or 0] } ---------- */
export const plateHtml = (d) => { const heads = d.heads !== false, row = (r) => (r < 26 ? String.fromCharCode(65 + r) : 'A' + String.fromCharCode(39 + r)); return `<div class="b plate" data-play="plate"${d.look ? ` data-look="${d.look}"` : ''}>\n<div class="wells"><div class="grid" style="--n: ${d.cols}; --m: ${d.rows}${heads ? '' : '; --h: 0'}">${heads ? '<i></i>' + Array.from({ length: d.cols }, (_, c) => `<i>${c + 1}</i>`).join('') : ''}${Array.from({ length: d.rows }, (_, r) => (heads ? `\n<i>${row(r)}</i>` : '\n') + Array.from({ length: d.cols }, (_, c) => { const g = d.cells[r * d.cols + c] || 0, G = d.groups[g - 1]; return `<button type="button" tabindex="-1" data-g="${G ? g : 0}" aria-label="${A(`${row(r)}${c + 1}${G ? ': ' + G.name : ''}`)}"></button>` }).join('')).join('')}</div></div>\n<div class="key">\n${d.groups.map((g, i) => `<button type="button" data-g="${i + 1}" aria-pressed="false"><i></i><span><b>${X(g.name)}</b>${g.text.trim() ? `<small>${X(g.text)}</small>` : ''}</span></button>`).join('\n')}\n<p class="spot" role="status"></p></div>\n</div>` }

const T = ':is(.whatif, .pins, .plate)'
export const TRYCSS = `/* things to try: typed answers, one question at a time, steps as buttons, what if, numbered notes, a grid */
.k .quiz .typed { display: flex; gap: 0.6em; align-items: center }
.k .quiz .typed input { flex: 1; min-width: 0; font: inherit; font-size: 1.15em; padding: 0.5em 0.7em; border: 2px solid var(--line); border-radius: 12px; background: var(--paper); color: var(--ink) }
.k .quiz .typed input:focus-visible { outline: 4px solid var(--accent); outline-offset: 2px }
.k .quiz .yes > .typed input { border-color: #0b6b3a; box-shadow: inset 0 0 0 3px #0b6b3a }
.k .quiz .no > .typed input { border-color: #a3241c; box-shadow: inset 0 0 0 3px #a3241c }
.k .quiz .yes > .typed::after { content: "\\2713"; font-weight: 700; font-size: 1.4em }
.k .quiz .no > .typed::after { content: "\\2717"; font-weight: 700; font-size: 1.4em }
.k .quiz .acts { display: flex; flex-wrap: wrap; gap: 0.5em }
.k .quiz .hint { visibility: hidden }
.k .quiz .hinted > .hint { visibility: inherit }
.k .quiz[data-look=lines] .typed input { border-width: 0 0 3px; border-radius: 0; background: none }
.k .quiz[data-run] { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto; row-gap: 22px }
.k .quiz[data-run] > div:not(.runner) { grid-area: 1 / 1; visibility: hidden }
.k .quiz[data-run] > div.on { visibility: inherit }
.k .quiz[data-run] > .runner { background: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; outline: 0 !important; padding: 0 !important; clip-path: none !important; rotate: none !important; display: flex; align-items: center; gap: 0.7em; font-weight: 700; font-variant-numeric: tabular-nums; text-align: start }
.k .quiz[data-look=solid] > .runner { color: var(--ink) }
.k .quiz .runner button { display: grid; place-items: center; width: 2.6em; height: 2.6em; padding: 0; border-radius: 50% }
.k .quiz .runner svg, .k .player svg { width: 1.3em; height: 1.3em; overflow: visible }
.k .quiz .runner .line { fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round }
.k .quiz .runner button:disabled { opacity: 0.35; cursor: default }
.k .quiz .runner .score { margin-inline-start: auto; color: var(--accent) }
.k .quiz .runner .score:not(:empty)::before { content: "\\2713  " }
.k .player { display: grid; place-items: center; width: 2.6em; height: 2.6em; padding: 0; border-radius: 50%; background: var(--accent); border-color: var(--accent); color: var(--paper) }
.k .player path { fill: currentColor }
.k .player:not(.on) .halt, .k .player.on .go { display: none }
.k .look .dial:has(> .player) { grid-template-columns: auto auto minmax(0, 1fr) }
.k .look[data-way] .dial { display: none }
.k .picks { display: flex; flex-wrap: wrap; gap: 0.5em; align-items: center; font-weight: 700 }
.k .picks button[data-to] { padding: 0.5em 1em }
.k .picks button[aria-pressed=true] { background: var(--accent); border-color: var(--accent); color: var(--paper) }
.k .look[data-way=stages] .picks { flex-wrap: nowrap; align-items: start; gap: 0; counter-reset: s }
.k .look[data-way=stages] .picks .player { margin-inline-end: 1em; flex: none }
.k .look[data-way=stages] .picks [data-to] { flex: 1 1 0; min-width: 0; position: relative; padding: 2.2em 0.4em 0.2em; border: 0; border-radius: 6px; background: none; color: var(--soft); text-align: center; font-weight: 600; font-size: 0.9em; overflow-wrap: anywhere }
.k .look[data-way=stages] .picks [data-to]::before { counter-increment: s; content: counter(s); position: absolute; z-index: 1; left: calc(50% - 0.95em); top: 0; width: 1.9em; height: 1.9em; box-sizing: border-box; display: grid; place-items: center; border: 3px solid var(--line); border-radius: 50%; background: var(--paper); color: var(--ink); line-height: 1 }
.k .look[data-way=stages] .picks [data-to] + [data-to]::after { content: ""; position: absolute; right: calc(50% + 1.15em); left: calc(-50% + 1.15em); top: calc(0.95em - 2px); height: 4px; background: var(--line) }
.k .look[data-way=stages] .picks [aria-pressed=true] { color: var(--ink) }
.k .look[data-way=stages] .picks [aria-pressed=true]::before { background: var(--accent); border-color: var(--accent); color: var(--paper) }
.k .whatif { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 28px 64px; align-content: center; align-items: center }
.k .whatif:not([data-plot]) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) }
.k .whatif .knobs { display: grid; gap: 1em; align-content: center }
.k .whatif label { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 0.1em 1em; align-items: baseline }
.k .whatif label output { font-weight: 700; color: var(--accent); font-variant-numeric: tabular-nums }
.k .whatif label input { grid-column: 1 / -1 }
.k .whatif .sums { display: grid; grid-template-columns: repeat(auto-fit, minmax(7em, 1fr)); gap: 0.8em 1.6em }
.k .whatif:not([data-plot]) .sums { grid-template-columns: minmax(0, 1fr) }
.k .whatif .sums > div { border-top: 4px solid var(--accent); padding-top: 0.5em; display: grid; gap: 0.15em; align-content: start }
.k .whatif .sums b { font-family: var(--head); font-size: 2em; line-height: 1.1; font-variant-numeric: tabular-nums; white-space: nowrap }
.k .whatif:not([data-plot]) .sums b { font-size: 3em }
.k .whatif .sums span { font-size: 0.86em; color: var(--soft) }
.k .whatif .curve { grid-column: 2; grid-row: 1 / span 2; width: 100%; height: auto; max-height: 100%; min-height: 0 }
/* a chart in a step of a slider */
.k .states .graph { height: auto; max-height: none; width: 100%; align-self: center }
.k .states .graph > .fm-chart { position: static; width: 100%; height: auto; margin: 0 }
.k .states .graph svg { display: block; width: 100%; height: auto; max-width: none; max-height: 420px }
.k .whatif .curve text { fill: var(--soft); font: 600 22px var(--body) }
.k .whatif .curve .g { stroke: var(--line); stroke-width: 1.5 }
.k .whatif .curve .base { stroke: var(--ink); stroke-width: 2.5 }
.k .whatif .curve .c { fill: none; stroke: var(--accent); stroke-width: 5; stroke-linejoin: round; stroke-linecap: round }
.k .whatif .curve .at { stroke: var(--ink); stroke-width: 2; stroke-dasharray: 5 6 }
.k .whatif .curve circle { fill: var(--accent); stroke: var(--paper); stroke-width: 4 }
.k .pins { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 3fr) minmax(0, 2fr); gap: 44px; align-content: stretch; align-items: stretch }
.k .pins .pinned { container-type: size; display: grid; place-items: center; min-height: 300px }
.k .pins .hold { position: relative; width: min(100cqw, calc(100cqh * var(--r, 1.5))); aspect-ratio: var(--r, 1.5) }
.k .pins .hold > :is(img, svg, .art) { position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; object-fit: fill; border-radius: 10px }
.k .pins .hold > .art > :is(img, svg) { width: 100%; height: 100%; max-width: none; max-height: none; object-fit: fill }
.k .pins .pin { position: absolute; translate: -50% -50%; width: 2em; height: 2em; padding: 0; display: grid; place-items: center; border-radius: 50%; border: 3px solid var(--paper); background: var(--ink); color: var(--paper); font-weight: 700; line-height: 1; box-shadow: 0 2px 8px color-mix(in srgb, var(--ink) 45%, transparent) }
.k .pins .pin[aria-pressed=true] { background: var(--accent); scale: 1.3 }
.k .pins .tells { display: grid; gap: 0.8em; align-content: center }
.k .pins .tells > div { display: grid; grid-template-columns: 1.8em minmax(0, 1fr); gap: 0.7em; align-items: start; font-size: 0.92em; transition: opacity 0.2s }
.k .pins .tells i { width: 1.8em; height: 1.8em; display: grid; place-items: center; border-radius: 50%; background: var(--wash); font-style: normal; font-weight: 700; font-size: 0.9em; line-height: 1 }
.k .pins .tells h3 { font-size: 1.1em; margin: 0 0 0.1em }
.k .pins:has(.pin[aria-pressed=true]):not([data-way]) .tells > div:not(.on) { opacity: 0.45 }
.k .pins:has(.pin[aria-pressed=true]) .tells > .on i { background: var(--accent); color: var(--paper) }
.k .pins[data-way=one] .tells > div { grid-area: 1 / 1; visibility: hidden; font-size: 1.1em }
.k .pins[data-way=one] .tells > .on { visibility: inherit }
.k .pins[data-way=one] .tells h3 { font-size: 1.5em }
.k .plate { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 7fr) minmax(0, 4fr); gap: 48px; align-content: stretch; align-items: stretch }
.k .plate .wells { container-type: size; display: grid; place-items: center; min-height: 300px }
.k .plate .grid { --cell: min(calc(100cqw / (var(--n) + var(--h, 0.8))), calc(100cqh / (var(--m) + var(--h, 0.8))), 120px); display: grid; grid-template-columns: calc(var(--cell) * var(--h, 0.8)) repeat(var(--n), var(--cell)); grid-auto-rows: var(--cell); place-items: center }
/* a deck from elsewhere may have rules for these names */
.k .plate .grid, .k .plate .wells, .k .plate .grid > button, .k .plate .grid > i { gap: 0; margin: 0; padding: 0; max-width: none; box-shadow: none }
.k .plate .grid, .k .plate .wells { width: auto; height: auto; background: none; border: 0 }
.fm-toy .plate .wells { min-height: 0 }
.k .plate .grid[style*="--h"] { grid-template-columns: repeat(var(--n), var(--cell)) }
.k .plate .grid > i { font-style: normal; font-weight: 600; color: var(--soft); font-size: clamp(12px, calc(var(--cell) * 0.4), 24px); line-height: 1 }
.k .plate .grid:not([style*="--h"]) { grid-template-rows: calc(var(--cell) * 0.8) }
.k .plate .grid button { width: 84%; height: 84%; padding: 0; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--ink) 25%, transparent); background: var(--g, var(--wash)); transition: opacity 0.2s, scale 0.2s }
.k .plate[data-look=square] .grid button { border-radius: 16%; width: 90%; height: 90% }
.k .plate [data-g="1"] { --g: var(--c1) }
.k .plate [data-g="2"] { --g: var(--c2) }
.k .plate [data-g="3"] { --g: var(--c3) }
.k .plate [data-g="4"] { --g: var(--c4) }
.k .plate [data-g="5"] { --g: var(--c5) }
.k .plate [data-g="6"] { --g: var(--soft) }
.k .plate .key { display: grid; gap: 0.5em; align-content: center }
.k .plate .key button { display: grid; grid-template-columns: 1.2em minmax(0, 1fr); gap: 0.7em; align-items: start; background: none; border-color: transparent; padding: 0.4em 0.6em }
.k .plate .key button > i { width: 1.2em; height: 1.2em; margin-top: 0.12em; border-radius: 50%; background: var(--g); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ink) 25%, transparent) }
.k .plate[data-look=square] .key button > i { border-radius: 16% }
.k .plate .key button[aria-pressed=true] { background: var(--wash); border-color: var(--accent) }
.k .plate .key b, .k .plate .key small { display: block }
.k .plate .key small { font-size: 0.84em; color: var(--soft); line-height: 1.35 }
.k .plate .spot { min-height: 1.3em; padding-inline: 0.6em; font-weight: 700; color: var(--accent) }
.k .plate[data-on] .grid button:not(.lit) { opacity: 0.2 }
.k .plate .grid button.here { scale: 1.12; outline: 4px solid var(--ink); outline-offset: 1px }
.fm-toy > ${T} { align-content: stretch }
@media (prefers-reduced-motion: reduce) { .k ${T} * { transition: none !important } }`
