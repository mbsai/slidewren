// Seven plain looks. What tells them apart is not the opening slide but how every slide is ruled: a bar for the heading, titled boxes, a strip at the side, a slanted edge, nothing at all, typewriter lines, a horizon.
// The arrangements that go with old lecture slides and printed handouts; all drawing is our own, in plain CSS. The rules of looks.mjs hold here too.
import { look, sizes, ENDS, ANY, SANS, SERIFS } from './looks.mjs'

const MONO = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace", over = 'content: ""; position: absolute; pointer-events: none', FREEEND = `${ANY}${ENDS}:not(.with)`, WIDE = 'html:not([data-forma-shape])'
const SOLO = ':is(.title, .section, .k-cover, .k-close, .k-section, .k-sheet)', IN = `${ANY}:not(${SOLO.slice(4, -1)})`, own = ':not([data-frame="panel"], [data-frame="band"], [data-frame="frame"])'
/* a slide's end side, whichever way the language is read */
const sided = (sel, ltr, rtl) => `${sel} { ${ltr} }\n[dir="rtl"] ${sel} { ${rtl} }`
const flatNumbers = `.deck .k .row:not(.cards, .walk) > div { border-top: 1.5px solid var(--line) }`

export const SIMPLE = {
  bars: look('Bars', 'A bar for the heading, a bar for the foot, everything else plain.', ['#ffffff', '#1a2233', '#4f5a70', '#c6cede', '#eef1f7'],
    [['#1c2f5c', '#f7f9ff', '#c3cfea', '#5a6fa3', '#ffd27a'], ['#dfe6f5', '#1a2233', '#49556d', '#aebbd8', '#1f4a9c'], ['#f1f3f8', '#1a2233', '#4f5a70', '#c6cede', '#1f4a9c']],
    ['#1f4a9c', '#b5482a', '#2b7d73', '#6a4c93', '#8a6a12'], SANS, [], { open: 'plain', close: 'plain', turn: 'none' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.01em }
${sizes(92, 54)}
${WIDE} ${IN} { background-image: linear-gradient(90deg, var(--accent) 34%, color-mix(in srgb, var(--accent) 74%, var(--ink)) 0 67%, color-mix(in srgb, var(--accent) 48%, var(--ink)) 0); background-size: 100% 46px; background-position: 0 100%; background-repeat: no-repeat; padding-bottom: 92px }
${WIDE} ${IN} > .foot { color: var(--paper); bottom: 11px }
${WIDE} .deck ${IN} > .src { bottom: 58px }
${WIDE} .deck ${IN}[data-frame="band"] > :is(.b, .cols, ul, ol, table, .fig, .hole) { margin-bottom: 92px }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 0 }
.deck .k .points li::before { border-radius: 0 }
${flatNumbers}`),

  boxed: look('Titled boxes', 'Every statement in a box with a coloured title strip.', ['#ffffff', '#1d2420', '#535f58', '#ccd6cf', '#eff4f0'],
    [['#1d4a36', '#f6fbf7', '#bfd6c9', '#4f7c66', '#f3cf7a'], ['#dcebe1', '#1d2420', '#47554d', '#a9c4b4', '#1f6b4a'], ['#f3f6f3', '#1d2420', '#535f58', '#ccd6cf', '#1f6b4a']],
    ['#1f6b4a', '#a83232', '#2d4f9e', '#8c6410', '#6d4785'], SANS, [], { open: 'plain', close: 'plain', turn: 'fade' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.01em }
${sizes(84, 54)}
${IN} > h2, ${IN} > .top h2 { color: var(--accent) }
${WIDE} .deck ${FREEEND}[data-frame="centre"] h1 { background: var(--accent); color: var(--paper); padding: 44px 64px 48px; border-radius: 14px; width: 100%; max-width: none; justify-self: stretch; box-shadow: 0 8px 0 color-mix(in srgb, var(--ink) 16%, transparent) }
.deck .k :is(.cards, .walk) > div, .deck .k .duo > div { border-radius: 12px; border: 0; overflow: hidden; background: color-mix(in srgb, var(--c1) 8%, var(--paper)); color: var(--ink); box-shadow: 0 5px 0 color-mix(in srgb, var(--ink) 12%, transparent) }
.deck .k :is(.cards, .walk) > div:nth-child(3n + 2), .deck .k .duo > div:nth-child(2) { --c1: var(--c2) }
.deck .k :is(.cards, .walk) > div:nth-child(3n) { --c1: var(--c3) }
.deck .k .duo > div { padding: 0; align-content: start } .deck .k .duo > div > :not(h3) { margin-inline: 1.2em } .deck .k .duo > div > :last-child { margin-bottom: 1.2em }
.deck .k .cards > div:has(> h3) { padding-top: 0; align-content: start }
.deck .k .cards > div > h3 { order: -1; margin: 0 -1.1em 0.3em; justify-self: stretch }
.g-deep.k :is(.cards, .duo) > div { --c1: var(--accent) !important }
.deck .k .cards > div > h3, .deck .k .duo > div > h3:first-child { background: var(--c1); color: var(--paper); padding: 0.5em 0.95em 0.55em; font-size: 1.1em }
${flatNumbers}`),

  strip: look('Side strip', 'A coloured strip down the side of every slide, with its number.', ['#ffffff', '#2a1a1e', '#67535a', '#dccfd2', '#f7f1f2'],
    [['#5e1b2c', '#fff6f7', '#e3bfc7', '#97566a', '#f0c987'], ['#ecd9dd', '#2a1a1e', '#5a474c', '#caaab2', '#8a2540'], ['#f8f3f4', '#2a1a1e', '#67535a', '#dccfd2', '#8a2540']],
    ['#8a2540', '#2c5f78', '#9a6a14', '#6b4f9c', '#4f6f3a'], SERIFS, ['Source Serif 4'], { open: 'plain', close: 'plain', turn: 'none' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.015em }
${sizes(108, 60, '; font-weight: 600')}
${sided(`${WIDE} ${ANY}:not(.k-sheet)${own}`, 'background-image: linear-gradient(90deg, var(--accent) 104px, color-mix(in srgb, var(--accent) 30%, var(--paper)) 0 112px, transparent 0); padding-left: 176px', 'background-image: linear-gradient(270deg, var(--accent) 104px, color-mix(in srgb, var(--accent) 30%, var(--paper)) 0 112px, transparent 0); padding-left: 84px; padding-right: 176px')}
${sided(`${WIDE} .deck ${ANY}:not(.k-sheet)${own} > :is(.foot, .src)`, 'left: 176px; right: 84px', 'left: 84px; right: 176px')}
${sided(`${WIDE} .deck ${ANY}:not(.k-sheet)${own} > .foot > .page`, 'position: absolute; left: -176px; bottom: 0; width: 104px; text-align: center; color: var(--paper); font-size: 26px; font-weight: 600', 'position: absolute; left: auto; right: -176px')}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 0 }
${flatNumbers}`),

  slant: look('Slant', 'A slanted edge of colour on openings, quiet slides between them.', ['#ffffff', '#14262b', '#4d6066', '#c9d5d8', '#eef4f5'],
    [['#0f4a57', '#f3fbfc', '#b8d5da', '#4c8290', '#f5c26b'], ['#d5e8eb', '#14262b', '#445960', '#a3c5cb', '#12616f'], ['#f2f6f7', '#14262b', '#4d6066', '#c9d5d8', '#12616f']],
    ['#12616f', '#c0532b', '#7a5195', '#8a6d10', '#3c6e47'], SANS, [], { open: 'plain', close: 'plain', turn: 'push' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.025em }
${sizes(104, 58)}
${WIDE} ${IN}:not([data-frame]) > h2 { padding-inline-start: 34px; background: linear-gradient(104deg, var(--accent) 12px, transparent 12.8px) no-repeat; border: 0 }
[dir="rtl"]${WIDE.slice(4)} ${IN}:not([data-frame]) > h2 { background: linear-gradient(-104deg, var(--accent) 12px, transparent 12.8px) no-repeat }
${FREEEND}, ${ANY}:is(.section, .k-section):not(.with) { isolation: isolate }
.deck ${FREEEND}:not([data-frame]) :is(h1, .sub, .who, .where, p) { max-width: 760px }
${WIDE} ${FREEEND}:not([data-frame])::before { ${over}; z-index: -1; inset: 0; background: var(--accent); clip-path: polygon(69% 0, 100% 0, 100% 100%, 55% 100%) }
${WIDE} ${FREEEND}:not([data-frame])::after { ${over}; z-index: -1; inset: 0; background: var(--c2); clip-path: polygon(66.6% 0, 68% 0, 54% 100%, 52.6% 100%) }
[dir="rtl"]${WIDE.slice(4)} ${FREEEND}:not([data-frame])::before, [dir="rtl"]${WIDE.slice(4)} ${FREEEND}:not([data-frame])::after { transform: scaleX(-1) }
${WIDE} ${ANY}:is(.section, .k-section):not(.with, [data-frame="panel"], [data-frame="frame"])::before { ${over}; z-index: -1; inset: 0; background: color-mix(in srgb, var(--accent) 16%, var(--paper)); clip-path: polygon(0 74%, 100% 48%, 100% 100%, 0 100%) }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 4px }
${flatNumbers}`),

  bare: look('Bare', 'White, small coloured headings, nothing drawn at all.', ['#ffffff', '#161616', '#555555', '#d4d4d4', '#f5f5f5'],
    [['#26306e', '#fafaff', '#c5caea', '#6b75b3', '#f2d27c'], ['#e4e7f8', '#161616', '#4b4d5c', '#b9bfe2', '#2f3fa8'], ['#f7f7fa', '#161616', '#555555', '#d4d4d4', '#2f3fa8']],
    ['#2f3fa8', '#a13a2a', '#287a5b', '#8a4a96', '#86680f'], SERIFS, ['Source Serif 4'], { open: 'plain', close: 'plain', turn: 'none' },
    () => `h1, h2 { font-weight: 400; letter-spacing: -0.005em; color: var(--accent) }
${sizes(80, 50, '; font-weight: 400')}
.deck .k :is(.fig, .huge, .one) { font-weight: 400 } .deck .k h3 { color: var(--accent); font-weight: 600 }
.deck .k :is(.cards, .walk) > div, .deck .k .duo > div { background: none; border: 0; border-radius: 0; padding: 0; color: var(--ink) } .deck .k :is(.cards, .walk) > div { min-height: 0 }
.deck .side > .art { background: none; border-radius: 0 }
.deck .k .points li::before { background: var(--accent); border-radius: 0; clip-path: polygon(0 0, 100% 50%, 0 100%) } [dir="rtl"] .deck .k .points li::before { clip-path: polygon(100% 0, 0 50%, 100% 100%) }
.deck .k .row:not(.cards, .walk) > div { border-top: 0; padding-top: 0 }`),

  console: look('Typewriter', 'Typewriter letters and thin frames, like a listing.', ['#fbfbf9', '#161a18', '#525a55', '#161a18', '#f1f2ee'],
    [['#151a18', '#eef3ee', '#b3bdb6', '#7f8a83', '#f0b95a'], ['#f0b95a', '#161a18', '#463a20', '#161a18', '#7a3b10'], ['#e9ece6', '#161a18', '#4a524d', '#161a18', '#1d6a4b']],
    ['#1d6a4b', '#a3481a', '#2c5c94', '#7d6a10', '#7b4378'], MONO, ['IBM Plex Mono'], { open: 'plain', close: 'plain', turn: 'none' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.045em }
${sizes(82, 46)}
.deck .k :is(.fig, .huge, .one, h3) { letter-spacing: -0.05em }
${IN}:not([data-frame="panel"], [data-frame="band"]) > h2::before { content: "> " / ""; color: var(--accent) }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art, .deck .hole { border: 2px solid var(--ink); border-radius: 0; background-color: var(--paper) } .deck .k .duo > .g-deep { background-color: var(--paper) }
.deck .k .points li::before { content: "-" / ""; background: none; width: auto; height: auto; top: 0; border-radius: 0; color: var(--accent); font-family: ${MONO}; font-weight: 700 }
.deck .k .row:not(.cards, .walk) > div { border-top: 2px dashed var(--ink) }
${FREEEND} { isolation: isolate }
.deck ${FREEEND}:not([data-frame]) { padding: 130px 170px }
${FREEEND}:not([data-frame])::before { ${over}; z-index: -1; inset: 64px 84px; border: 3px double var(--ink); border-width: 8px }`),

  horizon: look('Horizon', 'Half colour, half white at the opening; a long thin rule under each heading.', ['#fcfcfb', '#25282e', '#5b616b', '#d6d8dc', '#f1f2f3'],
    [['#2b3038', '#fafafa', '#c0c5cd', '#69717d', '#f0a35c'], ['#f6dfc9', '#25282e', '#5d5044', '#dbb893', '#a8480c'], ['#f1f2f4', '#25282e', '#555b65', '#cdd1d7', '#a8480c']],
    ['#a8480c', '#2f6690', '#8d6b0f', '#7c4d79', '#4e7a3e'], SANS, [], { open: 'plain', close: 'deep', turn: 'fade' },
    ({ deep }) => `h1, h2 { font-weight: 500; letter-spacing: -0.015em }
${sizes(96, 54, '; font-weight: 500')}
${WIDE} ${IN}:not([data-frame]) > :is(h2, .top:not(.fm-logo)) { padding-bottom: 20px; border-bottom: 3px solid var(--accent) }
${WIDE} .slide.title:not([data-frame], .free) { --band: ${deep.paper}; --on: ${deep.ink} } ${WIDE} .deck ${FREEEND}:not([data-frame]) { isolation: isolate }
${WIDE} .deck .slide.title:not([data-frame], .free), ${WIDE} .deck ${FREEEND}.k:not([data-frame]) > .b { align-content: start; grid-template-rows: calc(405px - 84px - 34px) } ${WIDE} .deck .slide.title:not([data-frame], .free) { padding-top: 84px }
${WIDE} .deck ${FREEEND}:not([data-frame]) h1 { align-self: end; color: var(--paper); max-width: none } ${WIDE} .deck ${FREEEND}:not([data-frame]) :is(h1 + *) { margin-top: 40px }
${WIDE} ${FREEEND}:not([data-frame])::before { ${over}; z-index: -1; inset: 0 0 auto; height: 405px; background: var(--ink); border-bottom: 10px solid var(--accent) }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 0 }
${flatNumbers}`),
}
