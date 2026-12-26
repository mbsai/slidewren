// Nine looks with a shape of their own, after ideas in "beautiful-html-templates" by Zara Zhang (MIT, see the notices).
// Rules here: only the look's own colours, by name, so colour schemes work; ornaments never on a converted slide (.free) or on a piece that merely has a background (.g-*).
const SANS = "'IBM Plex Sans', system-ui, sans-serif", GROT = "'Bricolage Grotesque', 'Montserrat', system-ui, sans-serif", NEWS = "'Newsreader', 'Source Serif 4', Georgia, serif", TALL = "'Bebas Neue', 'Fjalla One', 'Arial Narrow', sans-serif", FINE = "'Cormorant Garamond', 'Source Serif 4', Georgia, serif", SLAB = "'Alfa Slab One', 'Source Serif 4', Georgia, serif", FRAU = "'Fraunces', Georgia, serif"
const g = (paper, ink, soft, line, accent) => ({ paper, ink, soft, line, accent })
/* the opening slide on the dark background */
const opening = (c) => `.slide.title { --paper: ${c.paper}; --ink: ${c.ink}; --soft: ${c.soft}; --line: ${c.line}; --accent: ${c.accent} }`
const ENDS = ':is(.title, .k-cover, .k-close)', ANY = '.slide:not(.free, .bleed)'
const sizes = (h1, h2, more = '') => `.slide:not(.free, .k) h1 { font-size: ${Math.min(116, Math.max(72, Math.round(h1 * 0.72)))}px }\n.slide:not(.free, .k) h2 { font-size: ${Math.min(64, Math.max(44, Math.round(h2 * 0.72)))}px }\n.deck .k h1 { font-size: calc(${h1}px * var(--h)) }\n.deck .k h2 { font-size: calc(${h2}px * var(--h))${more} }`
const mixed = (n) => [1, 2, 3, 4].map((k) => `.deck .k :is(.cards, .walk, .quiz) > div:nth-child(4n + ${k}) { background: color-mix(in srgb, var(--c${k}) ${n}%, var(--wash)) }`).join('\n')
const look = (name, about, base, G, c, head, fonts, use, css) => ({ name, about, paper: base[0], ink: base[1], soft: base[2], line: base[3], wash: base[4], g: { deep: g(...G[0]), bright: g(...G[1]), tint: g(...G[2]) }, c, head, body: SANS, fonts: [...fonts, 'IBM Plex Sans'], use, css: css({ deep: g(...G[0]) }) })

export const MORE = {
  blocks: look('Blocks', 'Thick outlines, hard shadows and coloured boxes.', ['#fdf6e4', '#141210', '#4d463b', '#141210', '#fffdf7'],
    [['#141210', '#fffdf7', '#cfc8ba', '#fffdf7', '#ffd23f'], ['#ffd23f', '#141210', '#4a3f14', '#141210', '#2b45d4'], ['#d9ccff', '#141210', '#453e58', '#141210', '#2b45d4']],
    ['#2b45d4', '#9d2d12', '#159b8b', '#ad7604', '#61457a'], GROT, ['Bricolage Grotesque'], { open: 'bright', close: 'bright', turn: 'push' },
    () => `h1, h2 { font-weight: 800; letter-spacing: -0.03em }
${sizes(112, 68)}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .duo > div, .deck .side > .art, .deck .hole, .deck .k .model { border: 4px solid var(--ink); border-radius: 0; box-shadow: 10px 10px 0 var(--ink) }
.deck .k .row:not(.cards, .walk) > div { border-top: 10px solid var(--ink) }
${mixed(22)}
${ANY}${ENDS}::before { content: ""; position: absolute; inset: 26px; border: 5px solid var(--ink); pointer-events: none }
${ANY}${ENDS}::after { content: ""; position: absolute; left: 26px; bottom: 26px; width: 260px; height: 26px; border: 5px solid var(--ink); background: linear-gradient(90deg, var(--c1) 25%, var(--c2) 0 50%, var(--c3) 0 75%, var(--c4) 0); pointer-events: none }`),

  graph: look('Graph paper', 'Fine blue lines, serif headings, plenty of air.', ['#f7f5ec', '#1a2660', '#4b5685', '#b6bddb', '#eceae4'],
    [['#1f3bb3', '#fbfaf3', '#d3daf6', '#6177d6', '#ffd98a'], ['#ffd44f', '#1a2660', '#4a4a3c', '#c9a02a', '#1f3bb3'], ['#e0e5f7', '#1a2660', '#475180', '#b0bae0', '#1f3bb3']],
    ['#1f3bb3', '#833400', '#0a998c', '#987807', '#693161'], NEWS, ['Newsreader'], { open: 'plain', close: 'deep', turn: 'fade' },
    () => `h1, h2 { font-weight: 500; letter-spacing: -0.025em }
${sizes(124, 70, '; font-weight: 500')}
${ANY} { background-image: linear-gradient(color-mix(in srgb, var(--line) 42%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--line) 42%, transparent) 1px, transparent 1px); background-size: 45px 45px; background-position: 0 -1px }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border: 1.5px solid var(--ink); border-radius: 0; background: var(--paper) }
.deck .k :is(.cards, .walk) > div + div { border-left-width: 1.5px }
.deck .k .row:not(.cards, .walk) > div { border-top: 1.5px solid var(--ink) }
.deck .k :is(.huge, .fig, .one) { font-weight: 500 }
${ANY}${ENDS}::before { content: ""; position: absolute; left: 84px; right: 84px; top: 45px; height: 7px; border: solid var(--ink); border-width: 1.5px 0; pointer-events: none }`),

  headline: look('Headline', 'Enormous capitals on black and orange. For a room.', ['#151311', '#f6f1e6', '#bdb5a6', '#48433b', '#24211d'],
    [['#3a120a', '#fff3ea', '#e3bdb0', '#7a3a2a', '#ff7a4f'], ['#ff5a2b', '#151311', '#3a0f05', '#b73310', '#151311'], ['#2a2621', '#f6f1e6', '#c4bcad', '#544e44', '#ff7a4f']],
    ['#ff6a3d', '#ffbd02', '#086ca5', '#a669fe', '#4fedae'], TALL, ['Bebas Neue'], { open: 'bright', close: 'bright', turn: 'push' },
    () => `.deck { font-synthesis-weight: none }
h1, h2 { font-weight: 400; text-transform: uppercase; letter-spacing: 0 }
${sizes(190, 100, '; line-height: 0.96')}
.deck .k h1 { line-height: 0.9 }
.deck .k h2 { padding-bottom: 0.14em; border-bottom: 6px solid var(--ink) }
.deck .k-number h2 { border: 0 }
.deck .k-say .one { font-size: calc(170px * var(--h)); line-height: 0.92; text-transform: uppercase; letter-spacing: 0 }
.deck .k .huge { font-size: calc(400px * var(--n, 1)); line-height: 0.86; letter-spacing: 0 }
.deck .k .fig { font-size: calc(5em * var(--n, 1)); letter-spacing: 0; line-height: 1 }
.deck .k h3 { font-size: 1.6em; line-height: 1; text-transform: uppercase }
.deck .k :is(.cards, .walk) > div { background: none; border-radius: 0; border-top: 14px solid var(--accent); padding: 0.8em 0 0 }
.deck .k .walk > div:not(:nth-child(4n + 1))::after { display: none }
.deck .k .duo > div, .deck .side > .art { border-radius: 0 }`),

  evening: look('Evening', 'Dark plum, fine gold lines and a slender serif.', ['#1b1526', '#f6ecdf', '#c3b5c2', '#574a66', '#272035'],
    [['#0f0b17', '#f6ecdf', '#bfb0bd', '#4b3f59', '#e6b98a'], ['#ecc0c9', '#241629', '#5a3a50', '#c48a99', '#7a1f4b'], ['#2d243c', '#f6ecdf', '#c9bbc8', '#62546f', '#e6b98a']],
    ['#d9a066', '#dd5794', '#5aaefe', '#06802f', '#9357f9'], FINE, ['Cormorant Garamond'], { open: 'deep', close: 'deep', turn: 'fade' },
    () => `.slide { font-variant-numeric: lining-nums }
h1, h2 { font-weight: 600; letter-spacing: -0.01em }
${sizes(138, 84, '; font-weight: 600; line-height: 1')}
.deck .k h1 { line-height: 0.98 }
.deck .k h3 { font-size: 1.5em; font-weight: 600 }
.deck .k :is(.huge, .one) { font-weight: 600 }
.deck .k-say .one { font-size: calc(128px * var(--h)); line-height: 1 }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border: 1px solid var(--accent); border-radius: 0; background: none }
.deck .k .duo > div { background: var(--paper) }
.deck .k .row:not(.cards, .walk) > div { border-top: 1px solid var(--accent) }
${ANY}${ENDS}::before { content: ""; position: absolute; inset: 24px; border: 1px solid var(--accent); outline: 1px solid var(--accent); outline-offset: -8px; pointer-events: none }
${ANY}:is(.k-cover, .k-close, .k-say):not(.with) .b { justify-items: center; text-align: center }`),

  leaf: look('Leaf', 'Deep green and rose, with leaf-shaped boxes.', ['#f8ece7', '#14352a', '#4a6157', '#dcc6bd', '#fdf7f4'],
    [['#14352a', '#fbe9e4', '#bcd0c4', '#45685a', '#f3a6b4'], ['#f3a6b4', '#14352a', '#3f4a40', '#cf7f90', '#14352a'], ['#dfe8d6', '#14352a', '#46594e', '#b8cbab', '#1d6b4f']],
    ['#1d6b4f', '#c465a4', '#a6810b', '#024990', '#b648eb'], NEWS, ['Newsreader'], { open: 'deep', close: 'bright', turn: 'fade' },
    ({ deep }) => `h1, h2 { font-weight: 400; letter-spacing: -0.03em }
${sizes(128, 74, '; font-weight: 400')}
${opening(deep)}
.deck .k :is(.huge, .fig, .one) { font-weight: 400 }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art, .deck .hole { border-radius: 0 72px 0 72px }
.deck .k :is(.cards, .walk) > div { padding: 1.5em 1.4em }
.deck .k .sign, .deck .k .walk > div::before { border-radius: 0 50% 0 50% }
.deck .k .disc { border-radius: 0 50% 0 50% }
${ANY}${ENDS} { isolation: isolate; overflow: hidden }
${ANY}${ENDS}:not(.with)::after { content: ""; position: absolute; z-index: -1; right: -130px; bottom: -130px; width: 520px; height: 520px; border-radius: 0 100% 0 100%; background: color-mix(in srgb, var(--ink) 15%, var(--paper)); pointer-events: none }
${ANY}${ENDS}:not(.with)::before { content: ""; position: absolute; z-index: -1; right: 250px; bottom: -180px; width: 330px; height: 330px; border-radius: 100% 0 100% 0; background: var(--accent); pointer-events: none }
.deck ${ANY}${ENDS}:not(.with) :is(h1, .sub) { max-width: 1020px }`),

  front: look('Front page', 'Double rules and thin columns, like a newspaper.', ['#fbfaf4', '#10201b', '#54625c', '#cbcfc2', '#f0efe6'],
    [['#0b4a3a', '#fbfaf5', '#c3d9cf', '#3e7565', '#e9c46a'], ['#e9c46a', '#10201b', '#4a421f', '#bf9a3f', '#0b4a3a'], ['#e5ecdf', '#10201b', '#4d5b54', '#bccab3', '#0b5c46']],
    ['#0b5c46', '#db6592', '#9a730c', '#2888fd', '#7403ab'], NEWS, ['Newsreader'], { open: 'plain', close: 'deep', turn: 'fade' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.03em }
${sizes(132, 68, '; text-align: center')}
.deck .k h1 { line-height: 0.96 }
${ANY} { padding-top: 78px }
${ANY}::before { content: ""; position: absolute; left: 84px; right: 84px; top: 40px; height: 11px; border: solid var(--ink); border-width: 6px 0 1.5px; pointer-events: none }
.deck ${ANY}${ENDS}:not(.with) { justify-items: center; text-align: center; padding-right: 84px }
.deck ${ANY}${ENDS}:not(.with) .b { justify-items: center }
.deck .k-cover .sub { padding-top: 0.7em; border-top: 1.5px solid var(--ink) }
.deck .k .row { gap: 1.4em 0 }
.deck .k .row > div { background: none; border: 0; border-left: 1.5px solid var(--line); border-radius: 0; padding: 0.3em 1.3em }
.deck .k .fig { font-size: calc(2.9em * var(--n, 1)) }
.deck .k .walk { gap: 1.4em 0; --gap: 0px }
.deck .k .walk > div:not(:nth-child(4n + 1))::after { display: none }
.deck .k .row > div:first-child { border-left-color: transparent }
.deck .k .duo > div, .deck .side > .art { border-radius: 0 }`),

  sticker: look('Sticker', 'Round, bright and friendly, with big dots.', ['#fff7e8', '#2b2140', '#5f5574', '#eedfc6', '#ffffff'],
    [['#2b2140', '#fff7e8', '#d0c7e0', '#5a4d78', '#ffc94d'], ['#ffc94d', '#2b2140', '#54452a', '#d99f22', '#9e2249'], ['#d5f0e3', '#2b2140', '#475a58', '#a9d3bf', '#0a6d54']],
    ['#c42f63', '#096beb', '#0398bd', '#c87a0c', '#58339c'], GROT, ['Bricolage Grotesque'], { open: 'bright', close: 'tint', turn: 'zoom' },
    () => `h1, h2 { font-weight: 800; letter-spacing: -0.03em }
${sizes(118, 68)}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art, .deck .hole { border-radius: 44px }
.deck .k :is(.cards, .walk) > div { padding: 1.35em 1.3em }
${mixed(17)}
.deck .k .row:not(.cards, .walk) > div { border: 0; border-radius: 44px; background: var(--wash); padding: 1.2em 1.2em }
.deck .k .fig { font-size: calc(2.7em * var(--n, 1)) }
.deck .k .side > .art { background: color-mix(in srgb, var(--c2) 14%, var(--paper)) }
${ANY} { isolation: isolate; overflow: hidden }
${ANY}${ENDS}::before { content: ""; position: absolute; z-index: -1; right: -110px; top: -140px; width: 420px; height: 420px; border-radius: 50%; background: color-mix(in srgb, var(--c1) 55%, var(--paper)); pointer-events: none }
${ANY}${ENDS}::after { content: ""; position: absolute; z-index: -1; right: 150px; bottom: -170px; width: 300px; height: 300px; border-radius: 50%; background: color-mix(in srgb, var(--c2) 50%, var(--paper)); box-shadow: 210px -150px 0 -80px color-mix(in srgb, var(--c3) 60%, var(--paper)); pointer-events: none }
.deck ${ANY}${ENDS}:not(.with) :is(h1, .sub) { max-width: 1000px }`),

  panels: look('Panels', 'Solid colour panels and heavy letters, fifties style.', ['#f5eddd', '#2a2320', '#62564f', '#d6c7b1', '#ece1ce'],
    [['#1d4a54', '#fbf3e4', '#c3d8d7', '#4f7f87', '#f4b66a'], ['#ee7550', '#1f1512', '#43170a', '#b8492a', '#1f1512'], ['#dfe6da', '#2a2320', '#535248', '#b9c6b1', '#1d5a66']],
    ['#ab3c1a', '#0f7f92', '#db6400', '#6242e0', '#792950'], SLAB, ['Alfa Slab One'], { open: 'deep', close: 'bright', turn: 'cover' },
    ({ deep }) => `.deck { font-synthesis-weight: none }
h1, h2 { font-weight: 400; letter-spacing: -0.01em }
${sizes(92, 56, '; line-height: 1.12')}
${opening(deep)}
.deck .k-say .one { font-size: calc(92px * var(--h)); line-height: 1.1 }
.deck .k h3 { font-size: 1.1em }
.deck .k .huge { font-size: calc(260px * var(--n, 1)) }
.deck .k .fig { font-size: calc(2.9em * var(--n, 1)) }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art, .deck .hole { border-radius: 0 }
.deck .k .cards > div { border-bottom: 12px solid var(--accent) }
.deck .k .cards > div:nth-child(3n + 2) { border-bottom-color: var(--c2) }
.deck .k .cards > div:nth-child(3n) { border-bottom-color: var(--c3) }
${ANY}:not(${ENDS.slice(4, -1)})::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 34px; background: var(--accent); pointer-events: none }
${ANY}${ENDS}:not(.with)::after { content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 405px; background: radial-gradient(circle at 0 50%, var(--paper) 201px, transparent 202px) 0 0 / 405px 405px, radial-gradient(circle at 100% 50%, color-mix(in srgb, var(--ink) 80%, var(--accent)) 100px, transparent 101px) 0 0 / 405px 405px, var(--accent); pointer-events: none }
.deck ${ANY}${ENDS}:not(.with) { padding-right: 460px }`),

  pinned: look('Pinned', 'Paper notes on a board, a little crooked.', ['#efe6d5', '#2d2a26', '#5f5749', '#cdbfa5', '#fffdf6'],
    [['#3a3128', '#fbf3e3', '#d0c3ad', '#6b5d4c', '#f2c14e'], ['#f7d64a', '#2d2a26', '#574c22', '#c9a621', '#932b1a'], ['#dbe7ea', '#2d2a26', '#4d5a5d', '#adc3c9', '#285f89']],
    ['#a93d2a', '#045484', '#00908e', '#c85c00', '#ab3ddc'], FRAU, ['Fraunces'], { open: 'plain', close: 'plain', turn: 'rise' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.02em }
${sizes(104, 62, '; font-weight: 600')}
.deck .k :is(.cards, .walk, .quiz) > div { border-radius: 3px; background: var(--wash); box-shadow: 0 10px 22px -8px color-mix(in srgb, var(--ink) 45%, transparent) }
.deck .k .cards > div { background: color-mix(in srgb, var(--c4) 16%, var(--wash)); padding-top: 1.7em }
.deck .k .cards > div:nth-child(3n + 2) { background: color-mix(in srgb, var(--c2) 15%, var(--wash)) }
.deck .k .cards > div:nth-child(3n) { background: color-mix(in srgb, var(--c3) 16%, var(--wash)) }
.deck .k .cards > div:nth-child(odd) { transform: rotate(-0.9deg) }
.deck .k .cards > div:nth-child(even) { transform: rotate(0.7deg) }
.deck .k .cards > div { position: relative }
.deck .k .cards > div::after { content: ""; position: absolute; left: 50%; top: -14px; width: 120px; height: 30px; margin-left: -60px; background: color-mix(in srgb, var(--accent) 34%, transparent); transform: rotate(-2deg) }
.deck .k .duo > div, .deck .side > .art { border-radius: 3px; box-shadow: 0 10px 22px -8px color-mix(in srgb, var(--ink) 45%, transparent) }
${ANY}${ENDS} { isolation: isolate }
.deck .k${ENDS} { padding-left: 124px; padding-right: 124px }
.deck .k.with${ENDS} .art { margin: -78px -60px -78px 0 }
${ANY}${ENDS}::before { content: ""; position: absolute; z-index: -1; inset: 38px 46px 44px; background: var(--wash); box-shadow: 0 18px 40px -14px color-mix(in srgb, var(--ink) 50%, transparent); transform: rotate(-0.7deg); pointer-events: none }
${ANY}${ENDS}::after { content: ""; position: absolute; left: 50%; top: 18px; width: 230px; height: 42px; margin-left: -115px; background: color-mix(in srgb, var(--accent) 40%, var(--paper)); transform: rotate(1.4deg); pointer-events: none }`),
}
