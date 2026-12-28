// How a slide is arranged: where the heading stands and what stands beside it. Only attributes on the slide say so (data-frame, data-items), the words stay as they are.
// Every look has a few arrangements of its own, so two looks differ in more than colour. On upright and very low slides everything stands under the heading, as before.
const W = 'html:not([data-forma-shape]) .deck > .slide:not(.w, .full, .free, .bleed)', on = (k, rest = '') => `${W}[data-frame="${k}"]${rest}`, HEAD = '> :is(h2, .top:not(.fm-logo))', IN = '> :is(.b, .cols, ul, ol, table, .fig, .hole, .fm-toy, .fm-chart):not([style*="absolute"])'
/* slides that are all words: what is on the slide itself in a deck started by hand stands in a box in a drafted one */
const COVER = ':is(.k-cover, .k-close):not(.with)', TITLE = '.title', SOLO = ':is(.k-cover, .k-close, .k-section, .k-quote, .k-say, .k-number, .title, .section, .say)', INNER = `:not(${SOLO}, .k-split, .k-sheet)`
const both = (k, slide, box, kids) => `${on(k, COVER)} { ${slide} }\n${on(k, COVER)} > .b { ${box} }\n${on(k, TITLE)} { ${slide}; ${box} }\n${Object.entries(kids).map(([c, d]) => `${on(k, COVER)} > .b > ${c}, ${on(k, TITLE)} > ${c} { ${d} }`).join('\n')}`
const REST = ':not(h1, aside, [style*="absolute"])', bare = 'border: 0; border-radius: 0; background: none; box-shadow: none; padding: 0; margin: 0; justify-self: stretch; text-align: start'
const half = (k, at) => `background: linear-gradient(to right, var(--accent) ${at}%, var(--paper) 0)`, halfRtl = (sel, at) => `[dir="rtl"]${sel.slice(4)} { background: linear-gradient(to left, var(--accent) ${at}%, var(--paper) 0) }`
export const FRAMECSS = `/* where the heading stands */
${on('rail', INNER)} { grid-template: minmax(0, 1fr) / minmax(0, 4fr) minmax(0, 8fr); column-gap: 72px }
${on('right', INNER)} { grid-template: minmax(0, 1fr) / minmax(0, 8fr) minmax(0, 4fr); column-gap: 72px }
${on('rail', INNER)} ${HEAD} { ${bare}; align-self: start; padding-top: 26px; border-top: 8px solid var(--accent) }
${on('right', INNER)} ${HEAD} { ${bare}; grid-column: 2; grid-row: 1; align-self: end; padding-bottom: 26px; border-bottom: 8px solid var(--accent) }
${on('panel', INNER)} { padding: 0; gap: 0; grid-template: minmax(0, 1fr) / 500px minmax(0, 1fr) }
${on('panel', INNER)} ${HEAD} { ${bare}; padding: 84px 52px 84px 84px; padding-inline: 84px 52px; background: var(--accent); color: var(--paper); align-self: stretch; align-content: center; display: grid }
${on('panel', INNER)} ${IN} { margin: 60px 64px 74px; margin-inline: 64px 84px }
${on('panel', INNER)} > .src, ${on('panel', INNER)} > .foot { left: auto; right: auto; inset-inline: 564px 84px }
${on('foot', INNER)} { grid-template-rows: minmax(0, 1fr) auto }
${on('foot', INNER)} ${HEAD} { ${bare}; grid-row: 2; padding-top: 26px; margin-bottom: 6px; border-top: 3px solid var(--ink) }
${on('centre', INNER)} ${HEAD} { ${bare}; justify-self: center; text-align: center; justify-items: center }
${on('centre', INNER)} > .b:is(.cards, .row:not(.walk)) > div { text-align: center; justify-items: center }
${on('centre', INNER)} > .b > :is(.lines, .points, .agenda), ${on('centre', INNER)} > :is(ul, ol) { width: 100%; max-width: 980px; justify-self: center }
${on('band', INNER)} { padding: 0; gap: 0 }
${on('band', INNER)} ${HEAD} { ${bare}; padding: 46px 84px 42px; background: var(--accent); color: var(--paper) }
${on('band', INNER)} ${IN} { margin: 42px 84px 74px }
${on('frame', INNER)} { padding: 78px 100px 88px; gap: 28px; box-shadow: inset 0 0 0 28px var(--accent) }
${on('frame')} > .src, ${on('frame')} > .foot { bottom: 46px; left: auto; right: auto; inset-inline: 100px }
${on('step', INNER)} ${HEAD} { ${bare}; max-width: 66% }
${on('step', INNER)} ${IN} { margin-inline-start: 25% }
${on('step', INNER)} > .src { left: auto; right: auto; inset-inline: calc(84px + 25%) 180px }
${on('loud', INNER)} ${HEAD} { ${bare} }
${on('loud', INNER)} h2 { font-size: calc(112px * var(--h, 1)); line-height: 1 }
${on('panel', INNER)} ${HEAD} *, ${on('band', INNER)} ${HEAD} * { color: inherit }
${on('panel', INNER)} .top, ${on('rail', INNER)} .top, ${on('right', INNER)} .top { gap: 28px; align-content: center }
${on('rail', INNER)} .top { align-content: start }
${W}[data-frame]:is([data-frame="panel"], [data-frame="band"], [data-frame="frame"])::before, ${W}[data-frame]:is([data-frame="panel"], [data-frame="band"], [data-frame="frame"])::after { display: none }

/* the opening and the end */
${both('centre', '', 'justify-items: center; text-align: center; align-content: center', { h1: 'justify-self: center; text-align: center' })}
${both('right', '', 'justify-items: end; text-align: end; align-content: center', { h1: 'justify-self: end; text-align: end', [REST]: 'justify-self: end; text-align: end' })}
${both('foot', '', 'align-content: safe end; justify-items: start; text-align: start', { h1: 'font-size: calc(136px * var(--h, 1)); line-height: 1; text-align: start; padding: 0 0 0.06em; border: 0' })}
${both('loud', '', 'grid-template-rows: auto auto auto auto minmax(min-content, 1fr); row-gap: 0; align-content: stretch; justify-items: start; text-align: start', { h1: 'font-size: calc(176px * var(--h, 1)); line-height: 0.94; align-self: end; text-align: start; grid-row: 5; padding: 0.16em 0 0.12em; border: 0', [REST]: 'justify-self: start; border-top: 8px solid var(--accent); padding-top: 22px' })}
${both('step', '', 'grid-template-rows: minmax(0, 1fr); align-content: stretch; justify-items: start; text-align: start', { h1: 'align-self: start; text-align: start; font-size: calc(116px * var(--h, 1)); line-height: 1; padding: 0; border: 0', [REST]: 'justify-self: end; width: 520px; border-top: 4px solid var(--accent); padding-top: 20px' })}
${both('panel', `padding: 0; ${half('', 58)}`, 'grid-template: minmax(0, 1fr) / 58% minmax(0, 1fr); gap: 0; align-content: stretch; justify-items: start; text-align: start', { h1: 'color: var(--paper); grid-column: 1; grid-row: 1 / span 6; align-self: center; text-align: start; padding: 78px 56px; padding-inline: 84px 48px; border: 0', [REST]: 'grid-column: 2; align-self: end; margin: 0 56px 26px; margin-inline: 56px 72px', ':nth-last-child(1 of :not(aside))': 'margin-bottom: 78px' })}
${halfRtl(on('panel', ':is(.k-cover:not(.with), .k-close:not(.with), .title)'), 58)}
${both('band', 'padding: 0; background: var(--paper)', 'align-content: center; justify-items: stretch; text-align: start; gap: 30px', { h1: 'background: var(--accent); color: var(--paper); padding: 54px 84px 58px; max-width: none; text-align: start; border: 0', [REST]: 'margin-inline: 84px' })}
${both('frame', 'padding: 120px 150px; background: var(--paper); box-shadow: inset 0 0 0 46px var(--accent)', 'align-content: center; justify-items: center; text-align: center', { h1: 'justify-self: center; text-align: center' })}

/* where a part begins */
${on('centre', '.k-section:not(.with)')} > .b { grid-template-columns: minmax(0, 1fr); align-content: center; justify-items: center; text-align: center; gap: 20px }
${on('right', '.k-section:not(.with)')} > .b > .no { order: 2 }
${on('right', '.k-section:not(.with)')} > .b { grid-template-columns: minmax(0, 1fr) auto; text-align: end }
${on('foot', '.k-section:not(.with)')} > .b, ${on('loud', '.k-section:not(.with)')} > .b { grid-template: minmax(0, 1fr) auto / minmax(0, 1fr); align-content: stretch }
${on('foot', '.k-section:not(.with)')} > .b > .no, ${on('loud', '.k-section:not(.with)')} > .b > .no { justify-self: end; align-self: start }
${on('loud', '.k-section:not(.with)')} > .b > .no { font-size: 460px; line-height: 0.8 }
${on('panel', '.k-section:not(.with)')} { padding: 0; ${half('', 42)} }
${halfRtl(on('panel', '.k-section:not(.with)'), 42)}
${on('panel', '.k-section:not(.with)')} > .b { grid-template: minmax(0, 1fr) / 42% minmax(0, 1fr); column-gap: 0; align-content: stretch }
${on('panel', '.k-section:not(.with)')} > .b > .no { color: var(--paper); justify-self: center; font-size: 420px }
${on('panel', '.k-section:not(.with)')} > .b > .words { padding: 60px 84px 74px 72px }
${on('band', '.k-section:not(.with)')} { padding: 0 }
${on('band', '.k-section:not(.with)')} > .b { align-content: center; padding: 56px 84px; align-self: center; background: var(--accent) }
${on('band', '.k-section:not(.with)')} > .b * { color: var(--paper) }
${on('centre', '.section')} { justify-items: center; text-align: center }
${on('centre', '.section')} > h1::before { margin-inline: auto }
${on('right', '.section')} { justify-items: end; text-align: end }
${on('right', '.section')} > h1::before { margin-inline-start: auto }
${on('foot', '.section')}, ${on('loud', '.section')} { align-content: safe end; padding-bottom: 96px }
${on('loud', '.section')} > h1 { font-size: 132px; line-height: 0.98 }
${on('panel', '.section')} { ${half('', 34)}; padding-inline-start: calc(34% + 72px) }
${halfRtl(on('panel', '.section'), 34)}
${on('frame', ':is(.section, .k-section)')} { box-shadow: inset 0 0 0 28px var(--accent); padding: 78px 110px 88px }

/* one sentence, somebody's words */
${on('centre', ':is(.k-quote, .k-say):not(.with)')} > .b { justify-items: center; text-align: center }
${on('centre', '.say')} { justify-items: center; text-align: center }
${on('right', ':is(.k-quote, .k-say):not(.with)')} > .b { justify-items: end; text-align: end; padding-inline-start: 16% }
${on('right', '.say')} { justify-items: end; text-align: end }
${on('foot', ':is(.k-quote, .k-say):not(.with)')} > .b, ${on('foot', '.say')} { align-content: safe end; padding-bottom: 20px }
${on('loud', ':is(.k-quote, .k-say):not(.with)')} .one, ${on('loud', '.say')} > .one { font-size: calc(128px * var(--h, 1)); line-height: 1 }
${on('foot', '.say')} { padding-bottom: 84px }
${on('loud', '.title:not(.k)')} > h1 { font-size: 124px }
${on('loud', '.k-quote:not(.with)')} > .b::before { font-size: 170px; height: 74px }
${on('frame', ':is(.k-quote, .k-say, .say):not(.with)')} { box-shadow: inset 0 0 0 28px var(--accent); padding: 78px 110px 88px }
${on('panel', '.k-quote:not(.with)')} { padding: 0; ${half('', 30)} }
${halfRtl(on('panel', '.k-quote:not(.with)'), 30)}
${on('panel', '.k-quote:not(.with)')} > .b { grid-template-columns: 30% minmax(0, 1fr); align-content: center; column-gap: 0 }
${on('panel', '.k-quote:not(.with)')} > .b::before { grid-column: 1; grid-row: 1 / span 4; justify-self: center; align-self: center; color: var(--paper); font-size: 420px; height: 190px }
${on('panel', '.k-quote:not(.with)')} > .b > * { grid-column: 2; margin-inline: 72px 84px }
${on('band', ':is(.k-quote, .k-say):not(.with)')} { padding: 0 }
${on('band', ':is(.k-quote, .k-say):not(.with)')} > .b { gap: 34px }
${on('band', ':is(.k-quote, .k-say):not(.with)')} > .b > :not(.one) { margin-inline: 84px }
${on('band', ':is(.k-quote, .k-say):not(.with)')} > .b::before { display: none }
${on('band', ':is(.k-quote, .k-say):not(.with)')} > .b > .one { background: var(--accent); color: var(--paper); padding: 56px 84px 60px }
${on('step', ':is(.k-quote, .k-say):not(.with)')} > .b { grid-template-rows: auto minmax(0, 1fr); align-content: stretch }
${on('step', ':is(.k-quote, .k-say):not(.with)')} > .b > :last-child:not(.one) { justify-self: end; align-self: end; border-top: 4px solid var(--accent); padding-top: 18px; min-width: 420px }

/* one large number */
${on('centre', '.k-number:not(.with)')} > .b { justify-items: center; text-align: center }
${on('right', '.k-number:not(.with)')} > .b { justify-items: end; text-align: end }
${on('foot', '.k-number:not(.with)')} > .b { align-content: safe end }
${on('panel', '.k-number:not(.with)')} { padding: 0; ${half('', 56)} }
${halfRtl(on('panel', '.k-number:not(.with)'), 56)}
${on('panel', '.k-number:not(.with)')} > .b { grid-template-columns: 56% minmax(0, 1fr); column-gap: 0; align-content: center }
${on('panel', '.k-number:not(.with)')} > .b > .huge { grid-column: 1; grid-row: 1 / span 6; align-self: center; justify-self: center; color: var(--paper); font-size: calc(210px * var(--n, 1)) }
${on('panel', '.k-number:not(.with)')} > .b > :not(.huge) { grid-column: 2; margin-inline: 56px 72px }

${ITEMS()}
`
function ITEMS() {
  const it = (k, sel = '') => `${W}[data-items="${k}"]${sel}`, LIST = ' :is(.b > .points, .b > .lines, .cols.lead > .words > ul):not(.fm-ls)', HAND = ' > :is(ul, ol):not(.refs, .fm-ls)', L = (k, x = '') => `${it(k)}${LIST}${x}, ${it(k)}${HAND}${x}`, C = (k, x = '') => `${it(k)} > .b.row:not(.walk)${x}`, D = (k, x = '') => C(k, ` > div${x}`), N = [1, 2, 3, 4, 5]
  const num = 'content: counter(l, decimal-leading-zero); position: static; display: block; width: auto; height: auto; border-radius: 0; background: none; color: var(--accent); font-family: var(--head); font-weight: 700; line-height: 1; place-items: start'
  return `/* how points stand */
${L('index')} , ${L('columns')}, ${L('pills')}, ${L('bars')} { list-style: none; padding: 0; margin: 0; counter-reset: l; display: grid; align-content: center }
${L('index', ' > li')}, ${L('columns', ' > li')}, ${L('pills', ' > li')}, ${L('bars', ' > li')} { counter-increment: l; margin: 0; border: 0; min-height: 0 }
${L('index')} { grid-template-columns: 1fr 1fr; gap: 1.5em 2.6em }
${L('index', ' > li')} { padding: 0.7em 0 0; border-top: 3px solid var(--accent) }
${L('index', ' > li::before')}, ${L('columns', ' > li::before')} { ${num}; font-size: 2.1em; margin-bottom: 0.3em }
${L('index', ' > li:first-child:nth-last-child(odd)')} { grid-column: 1 / -1 }
${L('columns')} { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 0; align-content: stretch }
${L('columns', ' > li')} { padding: 0.9em 1.1em; border-inline-start: 2px solid var(--line); display: grid; grid-template-rows: minmax(0, 1fr) auto; align-content: stretch; min-height: 9em }
${L('columns', ' > li::before')} { font-size: 3.4em }
${L('pills')} { gap: 0.6em }
${L('pills', ' > li')} { padding: 0.72em 1.5em 0.72em 3.3em; padding-inline: 3.3em 1.5em; border-radius: 1.6em; background: var(--wash); position: relative }
${L('pills', ' > li::before')} { content: counter(l); position: absolute; left: auto; top: 0.42em; inset-inline-start: 0.5em; width: 2em; height: 2em; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--paper); font-family: var(--head); font-size: 1em; font-weight: 700; line-height: 1 }
${L('bars')} { gap: 0.55em }
${L('bars', ' > li')} { padding: 0.75em 1.1em; border-inline-start: 0.42em solid var(--accent); background: var(--wash) }
${L('bars', ' > li::before')} { content: none }
/* how cards and figures stand */
${C('cells')} { gap: 0; border: 3px solid var(--ink) }
${D('cells')} { border: 0; border-inline-start: 3px solid var(--ink); border-radius: 0; background: none; box-shadow: none; padding: 1.3em 1.2em; min-height: 11em }
${D('cells', ':first-child')} { border-inline-start: 0 }
${it('cells')} > .b.row:has(> :nth-child(5)) > div { border-block-end: 3px solid var(--ink); min-height: 0 }
${C('columns')} { gap: 0; align-content: stretch; grid-auto-rows: 1fr }
${D('columns')} { border: 0; border-radius: 0; box-shadow: none; padding: 1.5em 1.3em; align-content: safe end; min-height: 0 }
${N.map((n) => `${D('columns', `:nth-child(5n + ${n})`)} { background: color-mix(in srgb, var(--c${n}) 26%, var(--paper)) }`).join('\n')}
${D('columns', ' > :is(.sign, .art)')} { align-self: start; margin-bottom: 0.6em }
${D('solid')} { border: 0; border-radius: 0; box-shadow: none; background: var(--accent); color: var(--paper); padding: 1.4em 1.3em; min-height: 11em }
${D('solid', ':nth-child(even)')} { background: var(--ink) }
${D('solid', ' :is(h3, p, li, .fig)')} { color: var(--paper) }
${D('solid', ' > .sign')}, ${D('lead', ':first-child > .sign')} { background: var(--paper); color: var(--ink) }
${C('stagger')} { padding-bottom: 3.4em }
${D('stagger', ':nth-child(even)')} { transform: translateY(3.4em) }
${C('lead')} { grid-template-columns: 6fr 7fr; grid-auto-rows: minmax(0, 1fr); gap: 0.7em 1.4em; align-content: stretch }
${D('lead')} { min-height: 0; align-content: center; padding: 0.9em 1.2em; border: 0; border-radius: 0; box-shadow: none; background: var(--wash) }
${D('lead', ':first-child')} { grid-column: 1; grid-row: 1 / span 4; background: var(--accent); padding: 1.6em 1.5em; align-content: safe end; font-size: 1.22em }
${C('lead', ':has(> :nth-child(3):last-child) > div:first-child')} { grid-row: 1 / span 2 }
${C('lead', ':has(> :nth-child(4):last-child) > div:first-child')} { grid-row: 1 / span 3 }
${D('lead', ':first-child :is(h3, p, li, .fig)')} { color: var(--paper) }
${D('lead', ':first-child > .fig')} { font-size: min(calc(5.2em * var(--n, 1)), calc(158cqi / var(--l, 1) / var(--of, 1))) }
${W}[data-items="lead"]:is([data-frame="rail"], [data-frame="right"], [data-frame="panel"], [data-frame="step"]) > .b.row > div:first-child > .fig { font-size: min(calc(3.4em * var(--n, 1)), calc(158cqi / var(--l, 1) / var(--of, 1))) }
${D('lead', ':not(:first-child):has(> .sign)')} { grid-template-columns: auto minmax(0, 1fr); column-gap: 1.1em; align-content: center }
${D('lead', ':not(:first-child) > .sign')} { grid-row: 1 / span 3; align-self: center }
${C('rows')} { grid-template-columns: minmax(0, 1fr); gap: 0; grid-auto-rows: auto }
${D('rows')} { min-height: 0; padding: 0.75em 0; border: 0; border-top: 2px solid var(--line); border-radius: 0; box-shadow: none; background: none; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); column-gap: 1.6em; align-items: center; text-align: start; justify-items: start }
${D('rows', ':last-child')} { border-bottom: 2px solid var(--line) }
${D('rows', ':has(> .sign)')} { grid-template-columns: auto minmax(0, 4fr) minmax(0, 7fr) }
${D('rows', ' > :is(p, ul)')} { grid-column: -2 / -1 }
${D('rows', ':has(> .fig)')} { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) }
${D('rows', ' > .fig')} { font-size: min(calc(3.5em * var(--n, 1)), calc(66cqi / var(--l, 1))) }
${W}[data-items="rows"]:is([data-frame="rail"], [data-frame="right"], [data-frame="panel"], [data-frame="step"]) > .b.row > div > .fig { font-size: min(calc(2.7em * var(--n, 1)), calc(66cqi / var(--l, 1))) }
${W}:is([data-items="solid"], [data-items="cells"], [data-items="columns"]):is([data-frame="rail"], [data-frame="right"], [data-frame="panel"], [data-frame="step"]) > .b.row > div > .fig { font-size: min(calc(2.3em * var(--n, 1)), calc(158cqi / var(--l, 1) / var(--of, 1))) }
${D('rows', ':has(> .fig):has(> h3)')} { grid-template-columns: minmax(0, 4fr) minmax(0, 3fr) minmax(0, 4fr) }
/* figures with a drawing each: drawing, figure and words keep to the lines they share, however the parts stand */
${['solid', 'cells', 'columns'].map((k) => C(k, ':has(> div > .art):has(> div > .fig):not(:has(> :nth-child(5)))')).join(', ')} { grid-template-rows: minmax(330px, 1fr) repeat(3, auto); grid-auto-rows: auto; align-content: stretch }
${['solid', 'cells', 'columns'].map((k) => C(k, ':has(> div > .fig):not(:has(> :nth-child(5))) > div:has(> .art)')).join(', ')} { grid-row: span 4; grid-template-rows: subgrid; align-content: stretch; min-height: 0 }
${['solid', 'cells', 'columns'].map((k) => C(k, ':has(> div > .fig) > div > .art')).join(', ')} { min-height: 0; height: auto; align-self: stretch; margin: 0 } ${['solid', 'cells', 'columns'].map((k) => C(k, ':has(> div > .fig) > div > .art > svg')).join(', ')} { max-height: 100%; min-height: 0 }`
}

/* what can be chosen for a slide. pic: little boxes on 48 by 27, as for the layouts */
export const FRAMES = {
  '': { name: 'Heading on top', pic: [['h', 5, 4, 22, 3.4], ['d', 5, 11, 38, 11.5]] },
  rail: { name: 'Heading at the side', pic: [['h', 5, 4, 11, 3], ['h', 5, 8.5, 8, 3], ['d', 20, 4, 23, 18.5]] },
  right: { name: 'Heading at the end', pic: [['d', 5, 4, 23, 18.5], ['h', 32, 15, 11, 3], ['h', 32, 19.5, 8, 3]] },
  panel: { name: 'Half in colour', pic: [['a', 0, 0, 17, 27], ['d', 21, 4, 22, 18.5]] },
  foot: { name: 'Heading at the foot', pic: [['d', 5, 4, 38, 11.5], ['h', 5, 18.5, 26, 4]] },
  centre: { name: 'In the middle', pic: [['h', 12, 4, 24, 3.4], ['d', 8, 11, 32, 11.5]] },
  band: { name: 'Band of colour', pic: [['a', 0, 0, 48, 8.5], ['d', 5, 12, 38, 10.5]] },
  frame: { name: 'In a frame', pic: [['a', 0, 0, 48, 27], ['w', 2.4, 2.4, 43.2, 22.2], ['h', 6, 5, 20, 3], ['d', 6, 11, 36, 10.5]] },
  step: { name: 'Stepped', pic: [['h', 5, 4, 20, 3.4], ['d', 16, 11, 27, 11.5]] },
  loud: { name: 'Large heading', pic: [['h', 5, 4, 36, 5], ['h', 5, 10.5, 24, 5], ['d', 5, 18, 38, 5]] },
}
export const PIECES = {
  points: { '': 'Lines', index: 'Two columns', columns: 'Upright columns', pills: 'Pills', bars: 'Bars' },
  cards: { '': 'Cards', cells: 'Cells', columns: 'Coloured columns', solid: 'Solid', stagger: 'Stepped', lead: 'First one large', rows: 'Rows' },
  numbers: { '': 'Side by side', cells: 'Cells', columns: 'Coloured columns', solid: 'Solid', lead: 'First one large', rows: 'Rows' },
}
const ALL = Object.keys(FRAMES), SOLOS = 'cover close section quote say number'.split(' ')
/* the arrangements a kind of slide can have. m: how many things are on it, with: something large stands beside the words */
export function framesFor(kind, m = 0, withArt = false) {
  if (withArt && SOLOS.includes(kind)) return ['']
  if (/^(cover|close)$/.test(kind)) return ALL.filter((k) => k !== 'rail'); if (kind === 'section') return ['', 'centre', 'right', 'foot', 'loud', 'panel', 'band', 'frame']; if (kind === 'quote') return ['', 'centre', 'right', 'foot', 'loud', 'panel', 'band', 'frame', 'step']; if (kind === 'say') return ['', 'centre', 'right', 'foot', 'loud', 'band', 'frame', 'step']; if (kind === 'number') return ['', 'centre', 'right', 'foot', 'panel']
  if (/^(points|agenda)$/.test(kind)) return ALL
  if (/^(cards|numbers)$/.test(kind)) return m > 4 ? ['', 'foot', 'centre', 'band', 'frame'] : m > 3 ? ['', 'foot', 'centre', 'band', 'frame', 'loud'] : ALL
  if (kind === 'chart' || kind === 'picture') return withArt ? ['', 'foot', 'centre', 'band', 'frame'] : ['', 'rail', 'right', 'panel', 'foot', 'centre', 'band', 'frame']
  if (kind === 'compare') return ['', 'rail', 'right', 'panel', 'foot', 'centre', 'band', 'frame']
  if (/^(timeline|steps|table|takeaway|board|summary|evidence|week|programme)$/.test(kind)) return ['', 'foot', 'centre', 'band', 'frame']
  if (/^(quiz|explore|whatif|pins|grid)$/.test(kind)) return ['', 'foot', 'centre', 'band', 'frame']
  return ['', 'centre']
}
/* cover, end, part, quote | inside, in turn | points | cards | figures | steps | dates */
const SETS = {
  window: '   |,centre|bars,|,rows|cells,solid||', programme: 'centre centre centre centre|centre,,foot|,index|rows,cells|rows,columns|list|', sash: '  right step|,step,rail|index,bars|,stagger|lead,columns|chevron|', notebook: '   foot|,right,foot|,pills|,rows|,cells|list|', awning: '   centre|centre,,foot|pills,index|,columns|solid,rows|stairs|', cutout: '  loud loud|,foot,right|pills,columns|,stagger|columns,lead|loop|',
  doodle: '  loud centre|,loud,step|index,|,rows|,cells|number|', quilt: '  panel panel|panel,,rail|index,bars|,lead|solid,lead||', garland: 'centre centre centre centre|centre,,band|pills,|,stagger|columns,solid|chevron|', stamp: '  frame |,frame,rail|index,|,rows|rows,cells||', sunrise: '  foot centre|foot,centre,|columns,pills|,|lead,columns|loop|', marquee: 'centre centre centre centre|centre,frame,|columns,index|,columns|,cells|number|',
  bars: 'centre centre band centre|band|,index|cells,solid|cells,rows|list|', boxed: 'centre centre centre centre|,centre|,bars||solid,cells|number|', strip: '   right|,foot|index,|rows,cells|rows,columns|list|', slant: '   right|,rail|,columns|lead,cells|lead,|chevron|',
  bare: 'centre centre centre centre||,index|,rows|,rows|list|', console: '   foot|,right|,bars|,rows|cells,|number|', horizon: '   |,centre|columns,|cells,solid|cells,columns|stairs|',
  clean: 'foot centre right centre|rail,,foot|index,|cells,rows|rows,|number|', journal: ' centre centre centre|,rail,centre|,index|rows,cells|rows|list|', dark: 'loud foot loud foot|,rail,foot|columns,|lead,cells|lead|number|',
  bold: 'panel band panel band|panel,band,|pills,bars|solid,lead|solid,lead|chevron|', slate: 'step foot foot step|band,,rail|bars,index|cells,columns|cells|chevron|', lesson: 'centre centre band centre|,centre,panel|pills,index|stagger,|lead|number|',
  studio: 'foot step foot loud|rail,foot,|index,columns|lead,stagger|lead,rows|stairs|', poster: 'loud loud panel band|loud,panel,band|columns,bars|solid,columns|solid,lead|chevron|', blocks: 'panel loud panel loud|panel,loud,|bars,columns|solid,|solid,cells|chevron|',
  graph: ' step loud right|right,step,|index,columns|cells,rows|rows,|list|', headline: 'foot loud loud foot|loud,panel,foot|columns,|solid,lead|lead,solid|stairs|', evening: 'centre centre centre centre|centre,foot,|,columns|rows,|,rows|number|',
  leaf: '   centre|foot,,rail|pills,index|,lead|lead,|loop|', front: '  foot step|rail,,right|index,columns|rows,cells|rows,|list|', sticker: 'centre centre centre centre|centre,,panel|pills,|stagger,|solid,|loop|',
  panels: '  panel band|,band,panel|bars,index|columns,solid|columns,|stairs|', pinned: '   centre|,step,centre|,pills|stagger,|,rows||', blueprint: '  right foot|frame,,right|index,|cells,|cells|number|',
  route: '  panel right|rail,,band|,bars|cells,columns|cells,solid|list|', folders: '   step|,panel,rail|bars,index|lead,|cells,|chevron|', print: '  loud loud|loud,foot,|columns,index|columns,solid|lead,columns|stairs|',
  ticket: '  band band|band,,centre|bars,pills|cells,|cells,solid|chevron|', contour: '  foot foot|foot,rail,|index,|rows,lead|lead,|list|', margin: 'step centre foot step|right,step,rail|,index|rows,|rows|list|',
  folio: 'centre centre centre right|step,centre,rail|index,|rows,cells|rows,|number|', axis: '  right step|,right,foot|columns,|cells,rows|cells,rows|number|', mint: 'panel panel panel panel|panel,,centre|pills,|lead,|lead,columns|number|',
  cursor: '   foot|,rail,frame|,bars|cells,rows|rows|list|', column: '  foot loud|rail,loud,foot|columns,index|columns,cells|rows,lead|stairs|', linen: ' centre right centre|right,centre,|,index|,rows|,rows|loop|',
  ink: '  loud step|step,foot,rail|index,columns|rows,|lead,rows|list|', haze: '  centre centre|centre,,foot|pills,columns|stagger,|,lead|number|', nightfall: '  centre centre|centre,foot,|,pills|,stagger|,|loop|',
  confetti: '  centre centre|centre,band,|pills,|stagger,columns|solid,|swap|', capsule: '  right right|,rail,panel|pills,|lead,stagger|lead,|loop|', deco: '  centre centre|centre,frame,|columns,|cells,|cells,|number|',
  terrazzo: '  panel right|,panel,step|bars,|stagger,lead|columns,|swap|', cinema: ' centre foot foot|foot,loud,|columns,|lead,rows|lead,|stairs|',
}
const TIMES = ['', 'swap', 'big', 'flags', 'column', 'band', 'cards']
const parsed = (look) => { const [a, ...rest] = (SETS[look] || '   |').split('|'), [cover, close, section, quote] = a.split(' '), [frames, points, cards, numbers, way] = rest.map((x) => (x ?? '').split(',')); return { cover, close, section, quote, say: quote, frames: frames || [''], points: points || [''], cards: cards || [''], numbers: numbers || [''], way: way?.[0] || '', time: TIMES[Object.keys(SETS).indexOf(look) % TIMES.length] || '' } }
/* the order of backgrounds that goes with a look */
const BEAT = { a: 'clean leaf haze mint capsule awning sunrise', b: 'dark blueprint nightfall deco cinema headline route marquee quilt', c: 'journal graph folio linen front programme bars bare strip horizon', d: 'bold slate studio poster column print sash boxed slant', e: 'margin ink evening contour axis notebook stamp console', f: 'lesson blocks sticker panels pinned ticket confetti terrazzo folders window cutout doodle garland' }
export const beatOf = (look) => Object.keys(BEAT).find((k) => BEAT[k].split(' ').includes(look)) || 'a'
/* a pen that walks through the deck and says how each slide is arranged, so that neighbours differ */
export function arranger(look) {
  const P = parsed(look), at = {}; let last = null, said = 0
  const next = (k, L) => L[(at[k] = (at[k] ?? -1) + 1) % L.length]
  return (kind, m = 0, withArt = false, wish = '', drawn = false, long = 0) => {
    const can = framesFor(kind, m, withArt).filter((k) => !(drawn || long * m > 16) || !/^(rail|right|panel|step)$/.test(k)); let frame = ''
    if (SOLOS.includes(kind)) frame = kind === 'number' ? ['', 'centre', 'panel', 'right', 'foot'].find((k) => k && P.frames.includes(k)) || 'centre' : /^(quote|say)$/.test(kind) && said++ % 2 ? (P.quote === 'centre' ? 'foot' : 'centre') : P[kind] || ''
    else { const L = P.frames.filter((k) => can.includes(k)); if (L.length) { frame = next('frame', L); if (frame === last && L.length > 1) frame = next('frame', L) } last = frame }
    if (wish && can.includes(wish)) frame = last = wish; if (!can.includes(frame)) frame = ''
    const narrow = /^(rail|right|panel|step)$/.test(frame); let items = ''
    if (PIECES[kind] && !(kind === 'numbers' && drawn)) { const fits = (k) => !(kind === 'points' ? (k === 'columns' && (narrow || frame === 'loud' || m > 4 || m < 2)) || (k === 'index' && (m < 3 || m > 8)) || (/^(pills|bars)$/.test(k) && m > 6) : (k === 'lead' && (m < 3 || m > 5 || frame === 'loud')) || (k === 'rows' && m > 5) || (k === 'cells' && m > 4) || (k === 'stagger' && (m > 4 || narrow || /^(foot|loud)$/.test(frame)))), L = P[kind].filter(fits); items = L.length ? next(kind, L) : '' }
    return { frame, items, way: kind === 'steps' && m > 1 && !(P.way === 'stairs' && m > 6) ? P.way : kind === 'timeline' ? P.time : '' }
  }
}
/* the slide's own opening tag, dressed */
export const dressed = (tag, { frame, items }) => tag.replace(/>$/, `${frame ? ` data-frame="${frame}"` : ''}${items ? ` data-items="${items}"` : ''}>`)

/* ---------- a slide that is in a deck ---------- */
export const FRAMETAG = `<style data-forma-frames="1">\n${FRAMECSS}</style>`
/* the layouts of a deck started by hand, as the kinds of a drafted one */
const HAND = { title: 'cover', text: 'points', steps: 'points', wide: 'picture', two: 'compare', mosaic: 'tiles' }
export const kindOfLayout = (k) => HAND[k] || k
/* what an arrangement needs to know of a layout: how many things, and is something large beside the words */
export const layoutArgs = (k) => [kindOfLayout(k), { text: 3, steps: 4, cards: 3, timeline: 4, agenda: 4 }[k] || 0, k === 'figure']
/* the rules come into a deck that has none, or an older set */
export function framed(s, walk, attr) {
  const e = [...walk(s.tree)].find((x) => x.tagName === 'style' && attr(x, 'data-forma-frames') !== undefined)
  if (!e) { const at = s.text.lastIndexOf('</head'); if (at > 0) s.edit([{ start: at, end: at, text: FRAMETAG + '\n' }]) } else if (attr(e, 'data-forma-frames') !== '1') { const [a, b] = s.range(e); s.edit([{ start: a, end: b, text: FRAMETAG }]) }
}

/* how strong and quiet slides follow each other: a look has one of these, so that decks do not all go white, tinted, white */
export const BEATS = { a: { loud: ['bright', 'deep'], soft: ['plain', 'tint', 'plain'] }, b: { loud: ['deep', 'tint'], soft: ['tint', 'plain', 'plain', 'deep'] }, c: { loud: ['bright', 'plain'], soft: ['plain', 'plain', 'tint'] }, d: { loud: ['deep', 'bright'], soft: ['plain', 'deep', 'tint', 'plain'] }, e: { loud: ['tint', 'deep'], soft: ['plain', 'plain', 'plain', 'tint'] }, f: { loud: ['bright', 'tint'], soft: ['tint', 'plain', 'bright', 'plain'] } }
/* the same for a deck started by hand. The first slide keeps what its look gives it, and the last two stay quiet: thanks and sources */
export function rhythm(kinds, beat) { const Z = BEATS[beat] || BEATS.a; let n = 0, m = 0; return kinds.map((k, i) => (!i || /^(thanks|refs|empty|blank)$/.test(k) ? '' : /^(say|section|quote|number)$/.test(k) ? Z.loud[n++ % 2] : Z.soft[m++ % Z.soft.length] === 'bright' ? 'tint' : Z.soft[(m - 1) % Z.soft.length])) }
