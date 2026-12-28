// Twelve more looks, each built round one thing from outside the office: a window, an awning, a stamp, bunting. All our own drawing, in plain CSS.
// The rules of looks.mjs hold here too: only the look's own colours, by name; ornaments never on a converted slide or on a piece that merely has a background.
import { look, sizes, mixed, opening, ENDS, ANY, GROT, NEWS, TALL, FINE, FRAU, MONTS, SERIFS, TALLF, SLAB } from './looks.mjs'

const over = 'content: ""; position: absolute; pointer-events: none', FREEEND = `${ANY}${ENDS}:not(.with)`, INNER = `${ANY}:not(.title, .k-cover, .k-close, .k-section, .section)`
/* room at the end of an opening slide, for what is drawn there */
const room = (w) => `.deck ${FREEEND}:not([data-frame]) :is(h1, .sub) { max-width: ${w}px }`
const mask = (m) => `-webkit-mask: ${m}; mask: ${m}`
const pen = (d, w, h) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' fill='none' stroke='#000' stroke-width='7' stroke-linecap='round' stroke-linejoin='round'>${d}</svg>`)}")`
const SCRIBBLES = pen("<path d='M92 60c-38-22-74 14-56 48s70 26 72-10-38-40-50-14 14 34 26 16'/><path d='M250 40l14 34 36 3-28 23 9 36-31-20-32 20 9-36-27-23 36-3z'/><path d='M40 250c30-34 44 30 74 0s44 30 74 0 44 30 74 0'/><path d='M330 190c46-10 70 28 46 52s-66 4-52-30M344 176l-6-30M392 190l18-24M404 236l30 4'/><path d='M70 350l54 74h-108zM70 350v74'/><path d='M200 340c0-34 46-34 46-2 0 26-46 46-46 46s-46-20-46-46c0-32 46-32 46 2z'/><path d='M300 330h84M300 356h60M300 382h84M300 408h40'/><path d='M60 540c10-50 60-50 66-4 40-12 54 40 14 48H64c-40-4-40-46-4-44z'/><path d='M250 500l70 34-70 34zM230 480c70-26 130 10 120 60s-70 70-120 40'/><path d='M400 500v96M352 548h96M368 514l64 68M432 514l-64 68'/>", 470, 620)

export const FRESH = {
  window: look('Window', 'Boxes with title bars, like an old computer desktop.', ['#e9e4f3', '#201a35', '#554d70', '#201a35', '#ffffff'],
    [['#2c2352', '#f6f2ff', '#cbc1ea', '#f6f2ff', '#ffb8d9'], ['#ffa9d0', '#201a35', '#552b45', '#201a35', '#4534a8'], ['#c9ecef', '#201a35', '#3f5560', '#201a35', '#4534a8']],
    ['#4b3fc4', '#c2306f', '#a86a00', '#0b8a8f', '#6b6480'], GROT, ['Bricolage Grotesque'], { open: 'tint', close: 'bright', turn: 'push' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.025em }
${sizes(108, 64)}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art, .deck .hole { border: 3px solid var(--ink); border-radius: 0; background: linear-gradient(var(--ink), var(--ink)) 0 34px / 100% 3px no-repeat, linear-gradient(90deg, transparent calc(100% - 26px), var(--ink) 0 calc(100% - 12px), transparent 0) 0 10px / 100% 14px no-repeat, linear-gradient(var(--c1), var(--c1)) 0 0 / 100% 34px no-repeat, var(--wash); padding-top: calc(34px + 0.9em); box-shadow: 8px 8px 0 color-mix(in srgb, var(--ink) 28%, transparent) }
.deck .k :is(.cards, .walk) > div:nth-child(3n + 2) { --c1: var(--c2) }
.deck .k :is(.cards, .walk) > div:nth-child(3n) { --c1: var(--c3) }
.deck .k .row:not(.cards, .walk) > div { border-top: 3px solid var(--ink) }
${FREEEND} { isolation: isolate; background-image: radial-gradient(color-mix(in srgb, var(--ink) 22%, transparent) 2px, transparent 2.5px); background-size: 18px 18px }
.deck ${FREEEND}:not([data-frame]) { padding: 170px 300px 130px 150px }
${FREEEND}::before { ${over}; z-index: -1; inset: 74px 190px 92px 90px; border: 4px solid var(--ink); background: linear-gradient(var(--ink), var(--ink)) 0 52px / 100% 4px no-repeat, linear-gradient(90deg, transparent calc(100% - 118px), var(--ink) 0 calc(100% - 98px), transparent 0 calc(100% - 78px), var(--ink) 0 calc(100% - 58px), transparent 0 calc(100% - 38px), var(--ink) 0 calc(100% - 18px), transparent 0) 0 16px / 100% 20px no-repeat, linear-gradient(var(--c2), var(--c2)) 0 0 / 100% 52px no-repeat, var(--wash); box-shadow: 14px 14px 0 color-mix(in srgb, var(--ink) 30%, transparent) }
${FREEEND}::after { ${over}; z-index: -2; right: 70px; top: 200px; width: 420px; height: 440px; border: 4px solid var(--ink); background: linear-gradient(var(--ink), var(--ink)) 0 44px / 100% 4px no-repeat, linear-gradient(var(--c3), var(--c3)) 0 0 / 100% 44px no-repeat, color-mix(in srgb, var(--c3) 24%, var(--wash)) }`),

  programme: look('Programme', 'Centred serif and hairlines, like a printed concert sheet.', ['#fbf8f2', '#2a2420', '#665c53', '#cfc4b4', '#f2ebdf'],
    [['#33241f', '#fbf4e8', '#d3c3b2', '#6d574b', '#e3b98a'], ['#d9c3a5', '#2a2420', '#54473a', '#ab8f6b', '#6f2f2a'], ['#eee5e0', '#2a2420', '#61554d', '#cdbcb2', '#7c3530']],
    ['#7c3530', '#3d6472', '#9a6b1f', '#7f5475', '#5d7043'], FINE, ['Cormorant Garamond'], { open: 'plain', close: 'plain', turn: 'fade' },
    () => `h1, h2 { font-weight: 500; letter-spacing: -0.015em }
${sizes(132, 78, '; font-weight: 500')}
.deck .k h3 { font-family: ${FINE}; font-size: 1.5em; font-weight: 600 }
.deck .k :is(.huge, .fig, .one) { font-weight: 500 }
.deck .k :is(.cards, .walk, .quiz) > div { background: none; border-radius: 0; border-block: 1.5px solid var(--line) }
.deck .k .row:not(.cards, .walk) > div { border-top: 1.5px solid var(--line) }
.deck .k .duo > div, .deck .side > .art { border-radius: 0 }
${INNER}::before { ${over}; left: 50%; top: 0; width: 1.5px; height: 40px; background: var(--accent) }
${FREEEND}::before { ${over}; left: 50%; top: 0; width: 1.5px; height: 170px; background: var(--accent) }
${FREEEND}::after { ${over}; left: 50%; bottom: 0; width: 1.5px; height: 170px; background: var(--accent) }`),

  sash: look('Sash', 'Slanted bands of colour across a corner.', ['#ffffff', '#1a1f3d', '#555b7a', '#d5d8e6', '#f2f3f9'],
    [['#1a1f3d', '#ffffff', '#c3c8e0', '#4b5277', '#ff8f6b'], ['#ff8f6b', '#1a1f3d', '#4d2b32', '#c95f40', '#1a1f3d'], ['#e6ebfb', '#1a1f3d', '#505877', '#bcc6e6', '#b5341f']],
    ['#d0402b', '#3451b8', '#a86f00', '#0f8a7c', '#8a4a92'], MONTS, ['Montserrat'], { open: 'plain', close: 'deep', turn: 'slide' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.03em }
${sizes(104, 60)}
.deck .k :is(.cards, .walk, .quiz) > div { border-radius: 0; border-left: 8px solid var(--accent) }
.deck .k .cards > div:nth-child(3n + 2) { border-left-color: var(--c2) }
.deck .k .cards > div:nth-child(3n) { border-left-color: var(--c3) }
.deck .k .duo > div, .deck .side > .art { border-radius: 0 }
${INNER}::before { ${over}; right: 0; top: 0; width: 150px; height: 84px; background: linear-gradient(to top right, transparent 50%, var(--c3) 50% 62%, var(--c2) 62% 74%, var(--c1) 74%) }
${FREEEND}::before { ${over}; right: 0; top: 0; bottom: 0; width: 620px; background: linear-gradient(112deg, transparent 44%, var(--c3) 44.1% 54%, var(--c2) 54.1% 66%, var(--c1) 66.1% 82%, var(--ink) 82.1%) }
${room(860)}`),

  notebook: look('Notebook', 'Ruled lines and a spiral down the side.', ['#fdfcf7', '#22303c', '#556472', '#c5d5e2', '#f1f5f4'],
    [['#24435c', '#fdfcf7', '#c3d3df', '#54748d', '#ffd166'], ['#ffd166', '#22303c', '#514727', '#cf9f2c', '#a8324a'], ['#fbe6e4', '#22303c', '#63535a', '#e6c0bd', '#a8324a']],
    ['#2f6fa5', '#8d7100', '#7c5aa6', '#2e8560', '#c04457'], FRAU, ['Fraunces'], { open: 'plain', close: 'plain', turn: 'rise' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.02em }
${sizes(108, 62, '; font-weight: 600')}
${ANY} { background-image: repeating-linear-gradient(transparent 0 43px, color-mix(in srgb, var(--line) 48%, transparent) 43px 45px) }
${ANY}::before { ${over}; inset-inline-start: 0; top: 0; bottom: 0; width: 58px }
${ANY}::before { background: radial-gradient(circle at 34px 27px, color-mix(in srgb, var(--ink) 78%, transparent) 9px, transparent 10px) 0 0 / 58px 54px, repeating-linear-gradient(transparent 0 24px, color-mix(in srgb, var(--ink) 62%, transparent) 24px 29px, transparent 29px 54px) 0 0 / 32px 54px repeat-y }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 6px; background: var(--wash); box-shadow: 0 6px 16px -8px color-mix(in srgb, var(--ink) 50%, transparent) }
${FREEEND}::after { ${over}; right: 90px; top: 0; width: 74px; height: 210px; background: var(--c2); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%) }
${room(1050)}`),

  awning: look('Awning', 'A striped shop front, warm and open.', ['#fff8ec', '#2f1d16', '#6d564a', '#e4cfb6', '#ffffff'],
    [['#4a1f1a', '#fff4e2', '#dcbfab', '#83493f', '#ffc56b'], ['#ffc56b', '#2f1d16', '#5b421f', '#d39433', '#96281f'], ['#e2efe2', '#2f1d16', '#52604f', '#b9d0b8', '#96281f']],
    ['#c0392b', '#2b7a62', '#a76a00', '#3a6ea8', '#90507a'], SLAB, ['Alfa Slab One'], { open: 'plain', close: 'bright', turn: 'rise' },
    () => `.deck { font-synthesis-weight: none }
h1, h2 { font-weight: 400; letter-spacing: 0 }
${sizes(98, 56, '; font-weight: 400')}
.deck .k :is(.huge, .fig, .one) { font-weight: 400; letter-spacing: 0 }
.deck .k :is(.cards, .walk, .quiz) > div { border-radius: 0 0 22px 22px; border-top: 16px solid var(--c1) }
.deck .k .cards > div:nth-child(even) { border-top-color: var(--c2) }
.deck .k .duo > div, .deck .side > .art { border-radius: 22px }
${ANY}:not(.with)::before { ${over}; left: 0; right: 0; top: 0; height: 32px; background: repeating-linear-gradient(90deg, var(--c1) 0 48px, var(--wash) 48px 96px); ${mask('radial-gradient(circle at 24px 8px, #000 23.5px, transparent 24px) 0 0 / 48px 32px, linear-gradient(#000, #000) 0 0 / 100% 8px no-repeat')} }
${FREEEND}::before { height: 168px; background: repeating-linear-gradient(90deg, var(--c1) 0 96px, var(--wash) 96px 192px); ${mask('radial-gradient(circle at 48px 120px, #000 47.5px, transparent 48px) 0 0 / 96px 168px, linear-gradient(#000, #000) 0 0 / 100% 120px no-repeat')} }
.deck ${FREEEND}:not([data-frame]) { padding-top: 210px }`),

  cutout: look('Cut-outs', 'Loose shapes cut with scissors, in warm colours.', ['#fdf3e7', '#23304a', '#566078', '#e2d0bb', '#fffaf2'],
    [['#23304a', '#fdf3e7', '#c1c7d6', '#53617f', '#ffb59a'], ['#f7a98f', '#23304a', '#533a41', '#cf7a5e', '#23304a'], ['#dcebe3', '#23304a', '#4f5f68', '#b3cdc0', '#a63a27']],
    ['#b8412a', '#2f7f74', '#a87200', '#4a62ab', '#a1527e'], GROT, ['Bricolage Grotesque'], { open: 'plain', close: 'tint', turn: 'fade' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.03em }
${sizes(112, 66)}
${ANY}${ENDS} { isolation: isolate; overflow: hidden }
.deck .k .cards > div:nth-child(3n + 1), .deck .k .walk > div:nth-child(odd) { border-radius: 58px 26px 64px 30px }
.deck .k .cards > div:nth-child(3n + 2), .deck .k .walk > div:nth-child(even) { border-radius: 28px 62px 30px 56px }
.deck .k .cards > div:nth-child(3n) { border-radius: 60px 34px 26px 66px }
${mixed(18)}
.deck .k .duo > div, .deck .side > .art { border-radius: 58px 26px 64px 30px }
${FREEEND}::before { ${over}; z-index: -1; right: -90px; top: -110px; width: 620px; height: 600px; border-radius: 46% 54% 38% 62% / 58% 42% 60% 40%; background: radial-gradient(ellipse 34% 26% at 44% 62%, var(--c3) 99%, transparent), var(--c1); transform: rotate(-12deg) }
${FREEEND}::after { ${over}; z-index: -1; right: 150px; bottom: -150px; width: 440px; height: 380px; border-radius: 62% 38% 55% 45% / 45% 60% 40% 55%; background: var(--c2); transform: rotate(18deg) }
${room(740)}`),

  doodle: look('Doodle', 'Pen scribbles and wobbly boxes. Friendly, never neat.', ['#ffffff', '#262626', '#5b5b5b', '#262626', '#fff7d6'],
    [['#2b3a67', '#ffffff', '#c8d0e8', '#ffffff', '#ffe066'], ['#ffe066', '#262626', '#50491f', '#262626', '#2b4fb0'], ['#e4f1ff', '#262626', '#4c5966', '#262626', '#2b4fb0']],
    ['#2b4fb0', '#a56d00', '#8245ab', '#25824a', '#d13f57'], GROT, ['Bricolage Grotesque'], { open: 'bright', close: 'tint', turn: 'rise' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.02em }
${sizes(108, 64)}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art, .deck .hole { border: 3px solid var(--ink); border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px; background: var(--wash) }
.deck .k .cards > div:nth-child(even) { border-radius: 15px 225px 15px 255px / 255px 15px 225px 15px; transform: rotate(0.6deg) }
.deck .k .row:not(.cards, .walk) > div { border-top: 4px solid var(--ink); border-radius: 40% 8px 0 0 / 7px }
${FREEEND}::before { ${over}; right: 60px; top: 70px; width: 500px; height: 660px; background: var(--ink); ${mask(`${SCRIBBLES} center / contain no-repeat`)} }
${room(700)}`),

  quilt: look('Quilt', 'Quarter circles in a grid, like tiles on a wall.', ['#f7f3ea', '#1d2b36', '#53626d', '#d5cdbd', '#ffffff'],
    [['#1d3b4c', '#f7f3ea', '#bccbd3', '#4a6b7d', '#f4b942'], ['#f4b942', '#1d2b36', '#54441a', '#c48c1c', '#8f2f22'], ['#dfeae8', '#1d2b36', '#4b5d62', '#b6cbc8', '#17697a']],
    ['#17697a', '#a87600', '#8b4a7d', '#5b6f38', '#c84630'], MONTS, ['Montserrat'], { open: 'plain', close: 'deep', turn: 'push' },
    () => `h1, h2 { font-weight: 700; letter-spacing: -0.03em }
${sizes(100, 60)}
.deck .k :is(.cards, .walk, .quiz) > div { border-radius: 0 90px 0 0; padding-right: 1.9em }
.deck .k .duo > div { border-radius: 0 }
.deck .k .duo > div:first-child { border-radius: 120px 0 0 0 }
.deck .k .duo > div:last-child { border-radius: 0 0 120px 0 }
.deck .side > .art { border-radius: 0 }
${INNER}::before { ${over}; right: 0; top: 0; width: 60px; height: 120px; background: radial-gradient(circle at 100% 0, var(--c1) 59px, transparent 60px) 0 0 / 60px 60px no-repeat, radial-gradient(circle at 0 100%, var(--c3) 59px, transparent 60px) 0 60px / 60px 60px no-repeat }
${FREEEND}::before { ${over}; right: 0; top: 0; bottom: 0; width: 405px }
${FREEEND}::before { background: radial-gradient(circle at 0 0, var(--c1) 134px, transparent 135px) 0 0 / 405px 405px no-repeat, radial-gradient(circle at 270px 135px, var(--c2) 134px, transparent 135px) 0 0 / 270px 135px no-repeat, radial-gradient(circle at 270px 135px, var(--c3) 134px, transparent 135px) 0 0 / 405px 135px no-repeat, radial-gradient(circle at 135px 135px, var(--c4) 134px, transparent 135px) 0 135px / 135px 270px no-repeat, radial-gradient(circle at 135px 270px, var(--c1) 134px, transparent 135px) 135px 135px / 135px 270px no-repeat, radial-gradient(circle at 0 135px, var(--c2) 134px, transparent 135px) 270px 135px / 135px 135px no-repeat, radial-gradient(circle at 135px 0, var(--c3) 134px, transparent 135px) 0 405px / 135px 135px no-repeat, radial-gradient(circle at 0 0, var(--c4) 134px, transparent 135px) 135px 405px / 135px 135px no-repeat, radial-gradient(circle at 135px 135px, var(--c1) 134px, transparent 135px) 270px 405px / 135px 135px no-repeat, radial-gradient(circle at 0 135px, var(--c2) 134px, transparent 135px) 0 540px / 135px 135px no-repeat, radial-gradient(circle at 135px 135px, var(--c3) 134px, transparent 135px) 135px 540px / 135px 135px no-repeat, radial-gradient(circle at 0 0, var(--c4) 134px, transparent 135px) 270px 540px / 135px 135px no-repeat, var(--wash) }
.deck ${FREEEND}:not([data-frame]) { padding-right: 470px }`),

  garland: look('Garland', 'Bunting along the top, for a day to celebrate.', ['#fffaf3', '#33233d', '#6a5873', '#e6d6df', '#ffffff'],
    [['#46244f', '#fff6ee', '#d9c2dc', '#7b5583', '#ffc857'], ['#ffc857', '#33233d', '#584627', '#d49a26', '#8d2a5c'], ['#e1f0ee', '#33233d', '#56606b', '#b6d5d0', '#8d2a5c']],
    ['#b8336a', '#5b5fc0', '#c2562f', '#2a7f86', '#a87200'], FRAU, ['Fraunces'], { open: 'plain', close: 'deep', turn: 'rise' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.02em }
${sizes(116, 64, '; font-weight: 600')}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 26px }
${mixed(15)}
${ANY}:not(.with)::before { ${over}; left: 0; right: 0; top: 0; height: 40px; background: linear-gradient(var(--ink), var(--ink)) 0 0 / 100% 3px no-repeat, linear-gradient(90deg, var(--c1) 25%, var(--c2) 0 50%, var(--c3) 0 75%, var(--c4) 0) 0 0 / 160px 100%; ${mask('conic-gradient(from -27deg at 50% 100%, #000 54deg, transparent 0) 0 0 / 40px 40px')} }
${FREEEND}::before { height: 150px; background: linear-gradient(90deg, var(--c1) 25%, var(--c2) 0 50%, var(--c3) 0 75%, var(--c4) 0) 0 0 / 480px 100%; ${mask('conic-gradient(from -22deg at 50% 100%, #000 44deg, transparent 0) 0 0 / 120px 150px')} }
.deck ${FREEEND}:not([data-frame]) { padding-top: 190px }`),

  stamp: look('Stamp', 'Perforated edges and a postmark, like something posted.', ['#e8dfd0', '#25333a', '#54626a', '#bfb29d', '#fbf7ee'],
    [['#1f4a52', '#fbf7ee', '#bfd0d2', '#4c7780', '#f0b67f'], ['#e58e6b', '#25333a', '#4b2f27', '#b76141', '#25333a'], ['#d3e2e0', '#25333a', '#485b61', '#a7c1be', '#94382a']],
    ['#94382a', '#256a78', '#84630d', '#5e4b93', '#466e3a'], SERIFS, ['Source Serif 4'], { open: 'tint', close: 'plain', turn: 'fade' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.02em }
${sizes(104, 62, '; font-weight: 600')}
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div, .deck .side > .art { border-radius: 0; border: 12px dotted var(--paper); background: var(--wash) }
${ANY}${ENDS} { isolation: isolate }
.deck ${FREEEND}:not([data-frame]) { padding: 130px 460px 130px 150px }
${FREEEND}::before { ${over}; z-index: -1; inset: 48px 60px; border: 22px dotted var(--paper); background: linear-gradient(var(--accent), var(--accent)) calc(100% - 300px) 50% / 3px calc(100% - 90px) no-repeat, var(--wash) }
${FREEEND}::after { ${over}; right: 116px; top: 120px; width: 220px; height: 220px; border: 5px solid var(--accent); border-radius: 50%; background: radial-gradient(circle, transparent 78px, var(--accent) 79px 82px, transparent 83px), repeating-linear-gradient(transparent 0 18px, var(--accent) 18px 22px) center / 130px 84px no-repeat; transform: rotate(-14deg); opacity: 0.85 }`),

  sunrise: look('Sunrise', 'Arcs of colour rising from the lower edge.', ['#fff5ea', '#3a1f2b', '#735360', '#ebcfc0', '#fffbf6'],
    [['#4a1d3a', '#fff1e4', '#dcbccb', '#814a69', '#ffb35c'], ['#ffb35c', '#3a1f2b', '#5e3f22', '#d9832a', '#6d1f4d'], ['#fbdcd2', '#3a1f2b', '#6b4a52', '#e5b3a4', '#8d2350']],
    ['#b52f55', '#2f7d84', '#cf5a1b', '#6b4aa3', '#a27400'], MONTS, ['Montserrat'], { open: 'plain', close: 'deep', turn: 'rise' },
    () => `h1, h2 { font-weight: 600; letter-spacing: -0.03em }
${sizes(108, 62, '; font-weight: 600')}
.deck .k :is(.cards, .walk, .quiz) > div { border-radius: 200px 200px 14px 14px; padding: 2.4em 1.5em 1.3em; text-align: center }
.deck .k .cards > div > * { margin-inline: auto }
.deck .k .duo > div, .deck .side > .art { border-radius: 30px }
${INNER}::before { ${over}; right: 0; top: 0; width: 120px; height: 120px; background: radial-gradient(circle at 100% 0, var(--c2) 38px, transparent 39px 54px, var(--c3) 55px 72px, transparent 73px 88px, var(--c1) 89px 106px, transparent 107px) }
${FREEEND}::before { ${over}; right: 0; bottom: 0; width: 700px; height: 350px; background: radial-gradient(circle at 60% 100%, var(--c3) 100px, transparent 101px 123px, var(--c2) 124px 178px, transparent 179px 201px, var(--c1) 202px 256px, transparent 257px 279px, var(--c4) 280px 333px, transparent 334px) }
.deck ${FREEEND}:not([data-frame]) { padding: 84px 300px 330px 84px }
.deck ${FREEEND}:not([data-frame]) p { max-width: 700px }`),

  marquee: look('Marquee', 'Light bulbs round a dark board, for a big evening.', ['#1c1016', '#fff3dc', '#d2b9ac', '#5d3a47', '#2d1b24'],
    [['#0f070b', '#fff3dc', '#c9b0a4', '#4c2c38', '#ffcf5c'], ['#ffcf5c', '#1c1016', '#51401d', '#c99524', '#8d1732'], ['#4a1526', '#fff3dc', '#e0bdb5', '#863950', '#ffcf5c']],
    ['#ffcf5c', '#ff6f7d', '#48b8b0', '#b48cf2', '#e88a3c'], TALLF, ['Fjalla One'], { open: 'plain', close: 'tint', turn: 'zoom' },
    () => `.deck { font-synthesis-weight: none }
h1, h2 { font-weight: 400; letter-spacing: 0.005em }
${sizes(140, 74, '; font-weight: 400')}
.deck .k h3 { font-size: 1.4em; font-weight: 400 }
.deck .k :is(.huge, .fig, .one) { font-weight: 400; letter-spacing: 0 }
.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div { border-radius: 14px; border: 2px solid var(--accent) }
.deck .side > .art { border-radius: 14px }
${INNER}::before { ${over}; left: 84px; right: 84px; top: 22px; height: 0; border-top: 9px dotted color-mix(in srgb, var(--accent) 70%, transparent) }
${FREEEND}::before { ${over}; inset: 34px; border: 15px dotted var(--accent); border-radius: 34px; filter: drop-shadow(0 0 9px color-mix(in srgb, var(--accent) 60%, transparent)) }
.deck ${FREEEND}:not([data-frame]) { padding-inline: 120px }`),
}
