// The looks steps and timelines can have. The words stay as they are; only one attribute on the box around them says how they stand.
// The same looks fit the pieces put in by hand (fm-flow, fm-time) and the steps and dates of a drafted slide (walk, dates).
const A = '[data-way][data-way][data-way][data-way]', of = (k) => `[data-way="${k}"][data-way][data-way][data-way]`, tint = (n) => `color-mix(in srgb, var(--wc) ${n}%, transparent)`
const round = (size) => `width: ${size}; height: ${size}; border-radius: 50%`, N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const across = 'grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr)', badge = `content: counter(way); position: absolute; left: 0; top: 0; ${round('2.2em')}; box-sizing: border-box; border: 0.14em solid var(--wc); display: grid; place-items: center; font-weight: 700; line-height: 1`
export const WAYCSS = `/* steps and timelines in other looks */
${A} { display: grid; grid-auto-flow: row; grid-template: none; grid-auto-columns: auto; grid-auto-rows: auto; gap: 1em; align-content: center; align-items: stretch; justify-items: stretch; text-align: start; line-height: 1.3; counter-reset: way; --wc: var(--fm, var(--accent, currentColor)) }
${A} > div { counter-increment: way; position: relative; display: grid; grid-template: none; flex: none; gap: 0.35em; align-content: start; justify-items: start; min-width: 0; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; clip-path: none; text-align: start; box-sizing: border-box }
${A} > div::before, ${A} > div::after { content: none; position: static; inset: auto; width: auto; height: auto; margin: 0; border: 0; border-radius: 0; background: none; color: inherit; clip-path: none; transform: none }
${N.map((n) => `${A}:has(> :nth-child(${n}):last-child) { --n: ${n} } ${A} > :nth-child(${n}) { --i: ${n} }`).join('\n')}
${of('chevron')} { ${across}; gap: 0 }
${of('chevron')} > div { align-content: center; justify-items: center; text-align: center; margin-inline-end: -0.5em; padding: 1.1em 1.4em 1.1em 1.9em; background: ${tint(18)}; clip-path: polygon(0 0, calc(100% - 1em) 0, 100% 50%, calc(100% - 1em) 100%, 0 100%, 1em 50%) }
${of('chevron')} > div:nth-child(even) { background: ${tint(32)} }
${of('chevron')} > div:first-child { padding-inline-start: 1.2em; clip-path: polygon(0 0, calc(100% - 1em) 0, 100% 50%, calc(100% - 1em) 100%, 0 100%) }
${of('chevron')} > div:last-child { margin: 0 }
${of('number')} { ${across} }
${of('number')} > div { padding: 2.8em 0.6em 0 0 }
${of('number')} > div::before { ${badge} }
${of('number')} > div:not(:last-child)::after { content: ""; position: absolute; left: 2.7em; right: -0.5em; top: calc(1.1em - 1px); height: 2px; background: ${tint(55)} }
${of('stairs')} { ${across}; gap: 0.5em; align-items: stretch; align-content: end }
${of('stairs')} > div { margin-block-start: calc((var(--n, 6) - var(--i, 1)) * 1.4em); padding: 0.7em 0.9em 1.6em; border-top: 0.24em solid var(--wc); background: ${tint(13)} }
${of('list')} > div { padding: 0.42em 0 0 3.1em; min-height: 2.5em }
${of('list')} > div::before { ${badge} }
${of('list')} > div:not(:last-child)::after { content: ""; position: absolute; left: calc(1.1em - 1px); top: 2.45em; bottom: -0.75em; width: 2px; background: ${tint(55)} }
${of('loop')} { display: block; position: relative; aspect-ratio: 2 }
${of('loop')}.walk { aspect-ratio: auto }
${of('loop')}::before { content: ""; position: absolute; inset: 14% 17%; border: 0.16em dashed ${tint(60)}; border-radius: 50% }
${of('loop')} > div { position: absolute; width: 28%; --a: calc((var(--i) - 1) / var(--n) * 360deg - 90deg); left: calc(50% + 34% * cos(var(--a))); top: calc(50% + 37% * sin(var(--a))); transform: translate(-50%, -50%); justify-items: center; text-align: center; padding: 0.6em 0.8em; border-radius: 0.6em; background: color-mix(in srgb, var(--wc) 20%, var(--wayback, var(--paper, #fff))) }
${of('loop')} > div::before { content: counter(way); font-weight: 700 }
${of('funnel')}, ${of('pyramid')} { gap: 0.3em; justify-items: center }
${of('funnel')} > div, ${of('pyramid')} > div { --s: calc(56 / var(--n)); --x: calc(var(--s) / 2 / var(--w) * 100%); width: calc(var(--w) * 1%); padding: 0.75em 9%; justify-items: center; text-align: center; background: ${tint(18)} }
${of('funnel')} > div:nth-child(even), ${of('pyramid')} > div:nth-child(even) { background: ${tint(32)} }
${of('funnel')} > div { --w: calc(100 - (var(--i) - 1) * var(--s)); clip-path: polygon(0 0, 100% 0, calc(100% - var(--x)) 100%, var(--x) 100%) }
${of('pyramid')} > div { --w: calc(100 - (var(--n) - var(--i)) * var(--s)); clip-path: polygon(var(--x) 0, calc(100% - var(--x)) 0, 100% 100%, 0 100%) }
${of('swap')} { grid-template-columns: repeat(calc(var(--n) + 1), minmax(0, 1fr)); grid-template-rows: 1fr 1fr; gap: 0 }
${of('swap')} > div { grid-column: var(--i) / span 2; grid-row: 1; align-content: end; padding: 0 1em 1.3em 0 }
${of('swap')} > div:nth-child(even) { grid-row: 2; align-content: start; padding: 1.3em 1em 0 0 }
${of('swap')} > div::before { content: ""; position: absolute; left: 0; bottom: -0.45em; ${round('0.9em')}; background: var(--wc); z-index: 1 }
${of('swap')} > div::after { content: ""; position: absolute; left: 0; right: 50%; bottom: -1px; height: 2px; background: ${tint(55)} }
${of('swap')} > div:last-child::after { right: 0 }
${of('swap')} > div:nth-child(even)::before { bottom: auto; top: -0.45em }
${of('swap')} > div:nth-child(even)::after { bottom: auto; top: -1px }
${of('column')} { gap: 0 }
${of('column')} > div { grid-template-columns: 7em minmax(0, 1fr); column-gap: 2.8em; padding-bottom: 1.2em }
${of('column')} > div > * { grid-column: 2 }
${of('column')} > div > :first-child { grid-column: 1; grid-row: 1; justify-self: end; text-align: end }
${of('column')} > div::before { content: ""; position: absolute; left: 7.95em; top: 0.2em; ${round('0.9em')}; background: var(--wc); z-index: 1 }
${of('column')} > div:not(:last-child)::after { content: ""; position: absolute; left: calc(8.4em - 1px); top: 0.6em; bottom: -0.6em; width: 2px; background: ${tint(55)} }
${of('big')} { ${across}; gap: 1.5em }
${of('big')} > div { border-top: 0.2em solid var(--wc); padding-top: 0.7em }
${of('big')} > div > :first-child { font-size: 1.9em; line-height: 1.1; letter-spacing: -0.02em }
${of('band')} { ${across}; gap: 0 }
${of('band')} > div { gap: 0.8em; padding: 0; justify-items: stretch; margin-inline-end: -0.4em }
${of('band')} > div > * { padding: 0 1.4em 0 1.3em }
${of('band')} > div > :first-child { margin: 0; padding: 0.6em 1.3em; font-size: 1.1em; background: ${tint(20)}; clip-path: polygon(0 0, calc(100% - 0.8em) 0, 100% 50%, calc(100% - 0.8em) 100%, 0 100%, 0.8em 50%) }
${of('band')} > div:last-child { margin: 0 }
${of('band')} > div:nth-child(even) > :first-child { background: ${tint(36)} }
${of('band')} > div:first-child > :first-child { clip-path: polygon(0 0, calc(100% - 0.8em) 0, 100% 50%, calc(100% - 0.8em) 100%, 0 100%) }
${of('flags')} { ${across}; gap: 0; align-items: end }
${of('flags')} > div { border-left: 0.16em solid var(--wc); padding: 0 1em 1.4em 0.8em }
${of('flags')} > div:nth-child(odd) { padding-bottom: 5.4em }
${of('flags')} > div::before { content: ""; position: absolute; left: -0.5em; bottom: -0.45em; ${round('0.9em')}; background: var(--wc); z-index: 1 }
${of('flags')} > div::after { content: ""; position: absolute; left: 0; right: 0; bottom: -0.1em; height: 0.2em; background: var(--wc) }
${of('cards')} { ${across}; gap: 0.9em }
${of('cards')} > div { padding: 1em 1.1em 1.1em; border-radius: 0.7em; background: ${tint(14)} }
${of('cards')} > div:not(:last-child)::after { content: ""; position: absolute; left: 100%; top: calc(50% - 1px); width: 0.9em; height: 2px; background: ${tint(70)} }`

const P = (d, o = '') => `<path d="${d}" ${o}/>`, line = 'fill="none" stroke="currentColor" stroke-width="1.6"', soft = 'fill="currentColor" opacity=".3"', dots = (L, r = 2.6) => L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`).join(''), bars = (L) => P(L.map(([x, y, w]) => `M${x} ${y}h${w}`).join(''), 'fill="none" stroke="currentColor" stroke-width="2" opacity=".45"')
/* w, h: the share of the slide it would like */
export const WAYS = {
  flow: [
    { k: '', name: 'Boxes and arrows', pic: P('M2 12h14v16H2zM25 12h14v16H25zM48 12h14v16H48z', line) + P('M17.500 20h5M40.500 20h5', line) },
    { k: 'chevron', name: 'Chevrons', w: 0.86, h: 0.18, pic: P('M2 11h15l5 9-5 9H2zM23 11h14l5 9-5 9H23l5-9zM43 11h14l5 9-5 9H43l5-9z', soft) },
    { k: 'number', name: 'Numbers', w: 0.86, h: 0.2, pic: dots([[7, 13], [28, 13], [49, 13]], 4.5) + P('M13 13h9M34 13h9', line) + bars([[3, 25, 14], [24, 25, 14], [45, 25, 14], [3, 31, 10], [24, 31, 10], [45, 31, 10]]) },
    { k: 'stairs', name: 'Staircase', w: 0.8, h: 0.34, pic: P('M2 26h13v10H2zM17 19h13v17H17zM32 12h13v24H32zM47 5h14v31H47z', soft) + P('M2 26h13M17 19h13M32 12h13M47 5h14', line) },
    { k: 'list', name: 'Down the page', w: 0.44, h: 0.42, pic: dots([[14, 7], [14, 20], [14, 33]], 4) + P('M14 12v3M14 25v3', line) + bars([[23, 7, 30], [23, 20, 26], [23, 33, 30]]) },
    { k: 'loop', name: 'Round and round', w: 0.62, h: 0.55, pic: '<ellipse cx="32" cy="20" rx="21" ry="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>' + P('M25 3h14v8H25zM42 24h14v8H42zM8 24h14v8H8z', 'fill="currentColor"') },
    { k: 'funnel', name: 'Funnel', w: 0.5, h: 0.4, pic: P('M4 5h56l-6 9H10zM11 16h42l-6 9H17zM18 27h28l-6 9H24z', soft) },
    { k: 'pyramid', name: 'Pyramid', w: 0.5, h: 0.4, pic: P('M24 5h16l6 9H18zM17 16h30l6 9H11zM10 27h44l6 9H4z', soft) },
  ],
  time: [
    { k: '', name: 'Dots on a line', pic: P('M5 13h54', line) + dots([[7, 13], [29, 13], [51, 13]]) + bars([[4, 22, 14], [26, 22, 14], [48, 22, 13], [4, 28, 10], [26, 28, 10], [48, 28, 9]]) },
    { k: 'swap', name: 'Above and below', w: 0.88, h: 0.34, pic: P('M4 20h56', line) + dots([[8, 20], [24, 20], [40, 20], [55, 20]]) + bars([[6, 9, 14], [6, 14, 10], [38, 9, 14], [38, 14, 10], [22, 26, 14], [22, 31, 10], [48, 26, 12]]) },
    { k: 'column', name: 'Down the page', w: 0.56, h: 0.42, pic: P('M22 5v30', line) + dots([[22, 7], [22, 20], [22, 33]]) + bars([[6, 7, 10], [6, 20, 10], [6, 33, 10], [29, 7, 28], [29, 20, 24], [29, 33, 28]]) },
    { k: 'big', name: 'Big dates', w: 0.88, h: 0.24, pic: P('M3 9h16M24 9h16M45 9h16', line) + P('M3 18h13M24 18h13M45 18h13', 'stroke="currentColor" stroke-width="6"') + bars([[3, 28, 15], [24, 28, 15], [45, 28, 15]]) },
    { k: 'band', name: 'Dates in a band', w: 0.88, h: 0.24, pic: P('M2 6h16l4 6-4 6H2zM23 6h15l4 6-4 6H23l4-6zM43 6h15l4 6-4 6H43l4-6z', soft) + bars([[4, 26, 13], [26, 26, 12], [46, 26, 12], [4, 32, 10], [26, 32, 9], [46, 32, 9]]) },
    { k: 'flags', name: 'Flags', w: 0.88, h: 0.36, pic: P('M3 35h58M7 5v30M23 17v18M39 5v30M53 17v18', line) + bars([[10, 8, 13], [10, 13, 9], [26, 20, 11], [42, 8, 13], [42, 13, 9], [55, 20, 7]]) },
    { k: 'cards', name: 'Cards', w: 0.88, h: 0.24, pic: P('M2 8h17v24H2zM24 8h17v24H24zM46 8h16v24H46z', soft) + P('M19 20h5M41 20h5', line) },
  ],
}
export const FAMILY = { 'fm-flow': 'flow', walk: 'flow', 'fm-time': 'time', dates: 'time' }
