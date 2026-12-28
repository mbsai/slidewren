// Fifteen more looks, all our own: eight quiet ones that leave the page to the content, then seven with a strong character. The rules at the top of looks.mjs hold here too.
import { look, sizes, opening, mixed, ENDS, ANY, SANS, GROT, NEWS, FINE, FRAU, MONO, MONTS, SERIFS, TALLF } from './looks.mjs'
const INTER = "'Inter', 'IBM Plex Sans', system-ui, sans-serif"
const own = ':not(.with)', behind = `${ANY} { isolation: isolate; overflow: hidden }`
/* shapes cut out of colour: the drawing is only a stencil, so the look's own colours show through it */
const cut = (w, h, body) => { const u = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)}")`; return (at) => `-webkit-mask: ${u} ${at}; mask: ${u} ${at}` }
const flat = `.deck .k :is(.cards, .walk, .quiz) > div, .deck .k .duo > div`
const rows = (css) => `.deck .k .row:not(.cards, .walk) > div { ${css} }`
const weight = (n, ls = '-0.02em') => `h1, h2 { font-weight: ${n}; letter-spacing: ${ls} }\n.deck .k :is(.huge, .fig, .one) { font-weight: ${n} }`

const CHIPS = [`<path d='M398 86L392 40L433 11L484 48L449 86zM507 138L570 116L612 137L610 174L570 188L512 172zM258 228L316 219L351 268L301 297L256 271zM466 381L456 349L475 326L508 310L542 328L540 367L504 388zM181 481L172 436L226 413L268 416L280 471L233 488zM463 585L406 585L405 535L455 511L488 555zM552 689L527 657L528 615L578 609L613 642L595 681zM317 793L286 753L297 718L358 715L375 758L351 782z'/>`, `<path d='M534 125L527 92L570 62L608 76L608 114L582 140zM308 165L353 169L370 213L347 234L290 235L270 202zM482 327L473 295L503 274L538 268L566 289L562 320L518 342zM211 368L242 385L232 421L196 437L153 423L159 382zM374 538L332 531L325 491L344 474L378 469L417 490L411 524zM595 624L555 641L516 608L533 574L571 565L601 594zM234 744L206 719L211 684L234 659L287 676L297 703L273 733zM505 778L458 799L431 776L449 738L498 753z'/>`].map((p) => cut(640, 810, p)('0 0 / 640px 810px no-repeat'))
const bands = (C, h, from = 0) => `linear-gradient(${C.map((c, i) => `${c} ${i ? from + i * h : 0}px ${i === C.length - 1 ? '100%' : from + (i + 1) * h + 'px'}`).join(', ')})`, soft = (n, p) => `color-mix(in srgb, var(--c${n}) ${p}%, var(--paper))`
const BITS = [`<circle cx='1330' cy='74' r='34'/><path d='M1236 196l32-56 32 56zM1392 214h26v72h-26zM1318 336l46-13 13 46-46 13zM1384 420a24 24 0 1 0 .1 0zM1282 586a42 42 0 0 1 84 0zM1210 646l26-26 26 26-26 26zM1352 712l38 24-38 24z'/>`, `<path d='M1168 34h48v48h-48zM1100 156a32 32 0 0 1 64 0zM1300 230a18 18 0 1 0 .1 0zM1404 330l24 30-24 30zM1296 440h20v64h-20zM1386 540l38-10 10 38-38 10zM1150 716h74v24h-74zM1290 688a17 17 0 1 0 .1 0z'/>`].map((p) => cut(1440, 810, p)('0 0 / 1440px 810px no-repeat'))
const FANS = cut(120, 60, `<g fill='none' stroke='#000' stroke-width='2.5'>${[[60, 60], [0, 30], [120, 30], [60, 0], [0, 90], [120, 90]].map(([x, y]) => [58, 44, 30, 16].map((r) => `<circle cx='${x}' cy='${y}' r='${r}'/>`).join('')).slice(0, 1).join('')}</g>`)
const STARS = cut(720, 405, `<g>${[[40, 60, 2], [130, 180, 1.4], [210, 40, 1.8], [300, 130, 2.6], [380, 300, 1.5], [450, 70, 1.4], [520, 210, 2], [610, 120, 1.6], [680, 330, 2.4], [90, 330, 1.7], [240, 270, 1.3], [570, 370, 1.4], [660, 30, 1.3], [350, 380, 2]].map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}'/>`).join('')}</g>`)

export const QUIET = {
  margin: look('Margin', 'A white page with one fine line down its side.', ['#ffffff', '#17212b', '#53606c', '#d4dae0', '#f3f6f8'],
    [['#17293c', '#f6f9fc', '#bccad8', '#47607a', '#8fc4f2'], ['#1d4e89', '#ffffff', '#d3e2f3', '#5b86b8', '#ffd98a'], ['#eaf1f8', '#17212b', '#4d5a67', '#c3d2e1', '#1d4e89']],
    ['#1d4e89', '#b4451f', '#2a8c82', '#7a4b94', '#a0790b'], SERIFS, ['Source Serif 4'], { open: 'plain', close: 'plain', turn: 'fade' },
    () => `${weight(600)}
${sizes(98, 58)}
${ANY}::before { content: ""; position: absolute; left: 44px; top: 60px; bottom: 60px; width: 3px; background: linear-gradient(var(--accent) 0 84px, var(--line) 0); pointer-events: none }
${ANY}${ENDS}${own}::before { background: var(--accent) }
${flat} { border-radius: 4px }
${rows('border-top: 2px solid var(--line)')}
.deck .side > .art { border-radius: 4px }`),

  folio: look('Folio', 'Book pages: a classic serif, hairlines, deep red.', ['#fcfbf8', '#231f1c', '#625a54', '#d9d3ca', '#f4f1ea'],
    [['#3a1218', '#fbf5ef', '#dcc3bf', '#75434a', '#f0b9a0'], ['#8c1c2b', '#fff9f4', '#f1d3d0', '#bd5c66', '#ffd9a6'], ['#f3ece2', '#231f1c', '#5d544d', '#d3c7b6', '#8c1c2b']],
    ['#8c1c2b', '#2f6f8f', '#b07a1e', '#6a4c93', '#3d7a4a'], NEWS, ['Newsreader'], { open: 'plain', close: 'plain', turn: 'fade' },
    () => `${weight(500, '-0.015em')}
${sizes(108, 62, '; font-weight: 500')}
.deck .k h2 { padding-bottom: 0.34em; border-bottom: 1.5px solid var(--line) }
.deck .k:is(.k-section, .k-say, .k-quote, .k-close, .k-split, .full) h2 { border: 0 }
${flat} { background: none; border-radius: 0; border-top: 1.5px solid var(--ink); padding-inline: 0 }
.deck .k .cards { column-gap: 2em }
${rows('border-top: 1.5px solid var(--ink)')}
.deck .side > .art { border-radius: 0 }
${ANY}${ENDS}${own}::before { content: ""; position: absolute; inset: 34px; border: 1.5px solid var(--accent); outline: 1px solid var(--line); outline-offset: -9px; pointer-events: none }`),

  axis: look('Axis', 'Cool grey, an even sans serif and a fine scale along the foot.', ['#f6f8f9', '#122329', '#4d6068', '#cbd6da', '#ffffff'],
    [['#0d2b33', '#f2f8f9', '#b2cad0', '#3f646e', '#6fd3e3'], ['#095f70', '#ffffff', '#cfeaef', '#4d9fae', '#ffe08a'], ['#e2eef1', '#122329', '#475a62', '#b9ced4', '#0b7285']],
    ['#0b7285', '#b5472a', '#5f5aa8', '#a87a0a', '#c0508a'], SANS, [], { open: 'plain', close: 'deep', turn: 'cover' },
    () => `${weight(600, '-0.03em')}
${sizes(100, 56, '; font-weight: 600')}
${ANY}::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 16px; background: repeating-linear-gradient(90deg, var(--soft) 0 2px, transparent 2px 72px) 84px 0 / 100% 16px no-repeat, repeating-linear-gradient(90deg, var(--line) 0 2px, transparent 2px 14.4px) 84px 100% / 100% 8px no-repeat; pointer-events: none }
${ANY}${ENDS}${own}::after { content: ""; position: absolute; right: 84px; top: 84px; width: 300px; height: 300px; background: linear-gradient(var(--line) 0 0) 50% 0 / 2px 100% no-repeat, linear-gradient(var(--line) 0 0) 0 50% / 100% 2px no-repeat, radial-gradient(circle at 72% 30%, var(--accent) 13px, transparent 14px), radial-gradient(circle closest-side, transparent calc(100% - 3px), var(--line) calc(100% - 2px) 99%, transparent); pointer-events: none }
${flat} { border-radius: 6px; border: 1px solid var(--line) }
${rows('border-top: 2px solid var(--accent)')}`),

  mint: look('Mint', 'White and soft green, round corners, plenty of room.', ['#ffffff', '#10302c', '#4c6863', '#cfe0dc', '#eef6f4'],
    [['#0d3b36', '#f1faf8', '#b5d3cd', '#3f7069', '#8fe3cf'], ['#0b5f58', '#ffffff', '#cdebe6', '#53a29b', '#ffe39a'], ['#e4f3ef', '#10302c', '#46625d', '#bbd8d1', '#0f766e']],
    ['#0f766e', '#a37a08', '#2f62b0', '#b8502e', '#8a4a96'], MONTS, ['Montserrat'], { open: 'tint', close: 'tint', turn: 'fade' },
    () => `${weight(600, '-0.03em')}
${sizes(92, 52, '; font-weight: 600')}
${behind}
${flat} { border-radius: 28px }
.deck .side > .art, .deck .hole { border-radius: 28px }
${rows('border-top: 0; border-radius: 28px; background: var(--wash); padding: 1em 1.1em')}
${ANY}${ENDS}${own}::before { content: ""; position: absolute; z-index: -1; right: -170px; top: 50%; width: 640px; height: 640px; translate: 0 -50%; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--accent) 88%, transparent) 0 34%, color-mix(in srgb, var(--accent) 34%, transparent) 34.3% 52%, color-mix(in srgb, var(--accent) 14%, transparent) 52.3%); pointer-events: none }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 850px }`),

  cursor: look('Cursor', 'A dark window, even letters and a blinking block.', ['#161a22', '#e8edf4', '#a5b0c0', '#38414f', '#1f2530'],
    [['#0d1016', '#e8edf4', '#a0abbb', '#333c49', '#6cd4a0'], ['#6cd4a0', '#0d1a14', '#234535', '#3f9f73', '#10352a'], ['#222a38', '#e8edf4', '#afbaca', '#465164', '#8fc0ff']],
    ['#6cd4a0', '#d58cf0', '#e8dc78', '#6aa8ff', '#ffb86b'], MONO, ['IBM Plex Mono'], { open: 'plain', close: 'plain', turn: 'cut' },
    () => `${weight(600, '-0.045em')}
${sizes(84, 48, '; font-weight: 600')}
.deck .k h1 { line-height: 1.12 }
.deck .k h3 { font-size: 1.05em; letter-spacing: -0.03em }
.deck .k-say .one { font-size: calc(76px * var(--h)); letter-spacing: -0.045em; line-height: 1.16 }
.deck .k:is(.k-cover, .k-section, .k-close) :is(h1, h2)::after { content: ""; display: inline-block; width: 0.5em; height: 0.92em; margin-inline-start: 0.16em; vertical-align: -0.12em; background: var(--accent) }
@media (prefers-reduced-motion: no-preference) { .deck.on .k:is(.k-cover, .k-section, .k-close) :is(h1, h2)::after { animation: cursor 1.2s steps(1) 6 } }
@keyframes cursor { 50% { opacity: 0 } }
${flat}, .deck .side > .art, .deck .hole, .deck .k .model { border: 1.5px solid var(--line); border-radius: 10px }
${rows('border-top: 2px solid var(--accent)')}
${ANY}::before { content: ""; position: absolute; left: 24px; top: 22px; width: 70px; height: 14px; background: radial-gradient(circle at 7px 7px, var(--c5) 6px, transparent 7px), radial-gradient(circle at 31px 7px, var(--c3) 6px, transparent 7px), radial-gradient(circle at 55px 7px, var(--c1) 6px, transparent 7px); pointer-events: none }`),

  column: look('Column', 'Black, white and one red square. Big, tight letters.', ['#ffffff', '#111111', '#555555', '#d6d6d6', '#f3f3f3'],
    [['#111111', '#ffffff', '#bdbdbd', '#4a4a4a', '#ff6a4d'], ['#c22c10', '#ffffff', '#ffe5df', '#ec8672', '#ffffff'], ['#ececec', '#111111', '#4d4d4d', '#c8c8c8', '#c42f14']],
    ['#111111', '#e03c1f', '#2563c9', '#1c9a7a', '#8c56b8'], INTER, ['Inter'], { open: 'plain', close: 'bright', turn: 'push' },
    () => `${weight(700, '-0.045em')}
${sizes(124, 66)}
.deck .k h1 { line-height: 0.98 }
${flat} { border-radius: 0; background: none; border-top: 8px solid var(--ink); padding-inline: 0 }
.deck .k .cards { column-gap: 1.6em }
${rows('border-top: 8px solid var(--ink)')}
.deck .side > .art, .deck .hole { border-radius: 0 }
.deck .k .sign { border-radius: 0 }
${ANY}::after { content: ""; position: absolute; right: 84px; top: 0; width: 26px; height: 26px; background: var(--c2); pointer-events: none }
${ANY}${ENDS}${own}::after { width: 190px; height: 190px }
.g-bright${ANY}::after { background: var(--ink) }`),

  linen: look('Linen', 'Warm grey cloth, slender letters and arched pictures.', ['#f3efe8', '#2e2620', '#665a50', '#d5cabb', '#faf7f2'],
    [['#3b2e25', '#f7f1e8', '#d3c4b4', '#75604f', '#e6bf93'], ['#c9a887', '#2a201a', '#4c3c30', '#a88767', '#4a3224'], ['#e8e0d4', '#2e2620', '#5f5349', '#c8baa7', '#6b4f3a']],
    ['#6b4f3a', '#a87a10', '#2f7480', '#c0562c', '#7a4a8c'], FINE, ['Cormorant Garamond'], { open: 'plain', close: 'tint', turn: 'fade' },
    () => `${weight(600, '-0.015em')}
${sizes(126, 74, '; font-weight: 600')}
.deck .k h3 { font-size: 1.5em }
${behind}
${flat} { border-radius: 2px }
${rows('border-top: 1.5px solid var(--accent)')}
.deck .k .side > .photo img { border-radius: 400px 400px 0 0 }
${ANY}${ENDS}${own}::before { content: ""; position: absolute; z-index: -1; right: 110px; bottom: 0; width: 330px; height: 620px; border-radius: 400px 400px 0 0; background: color-mix(in srgb, var(--accent) 26%, var(--paper)); outline: 1.5px solid var(--accent); outline-offset: 16px; pointer-events: none }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 850px }`),

  ink: look('Ink', 'Black on white, thin frames and grey half circles.', ['#ffffff', '#1a1a1a', '#5c5c5c', '#d2d2d2', '#f5f5f4'],
    [['#1a1a1a', '#ffffff', '#c4c4c4', '#555555', '#e8d5b0'], ['#dcdad5', '#1a1a1a', '#4a4a48', '#b3b0a9', '#1a1a1a'], ['#efeeeb', '#1a1a1a', '#555452', '#cfcdc8', '#1a1a1a']],
    ['#1a1a1a', '#b24a5a', '#3a6fb0', '#8a5a00', '#8a8a8a'], FRAU, ['Fraunces'], { open: 'plain', close: 'plain', turn: 'fade' },
    () => `${weight(400, '-0.03em')}
${sizes(112, 64, '; font-weight: 400')}
${behind}
${flat}, .deck .side > .art { background: none; border: 1.5px solid var(--ink); border-radius: 0 }
${rows('border-top: 1.5px solid var(--ink)')}
.deck .k :is(.sign, .walk > div::before) { border-radius: 0 }
${ANY}${ENDS}${own}::before { content: ""; position: absolute; z-index: -1; right: 0; top: 0; bottom: 0; width: 405px; background: radial-gradient(circle at 100% 25%, var(--line) 202px, transparent 203px), radial-gradient(circle at 0 75%, var(--ink) 202px, transparent 203px), radial-gradient(circle at 100% 75%, color-mix(in srgb, var(--line) 50%, var(--paper)) 202px, transparent 203px); pointer-events: none }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 820px }`),

  haze: look('Haze', 'Colours that melt into each other behind large letters.', ['#fdf9f4', '#1b2233', '#535c70', '#ddd8d2', '#ffffff'],
    [['#152445', '#f8f6f2', '#bcc6dc', '#46587f', '#ffb48f'], ['#ffb894', '#22222e', '#533c36', '#d98a63', '#17479e'], ['#e6eef6', '#1b2233', '#4c566b', '#c3d1df', '#17479e']],
    ['#17479e', '#2c8a6a', '#d4572f', '#3f9ab8', '#b04a86'], GROT, ['Bricolage Grotesque'], { open: 'plain', close: 'plain', turn: 'fade' },
    () => `${weight(700, '-0.04em')}
${sizes(122, 66)}
${behind}
${ANY}::before { content: ""; position: absolute; z-index: -1; inset: 0; background: radial-gradient(ellipse 620px 460px at 104% -6%, color-mix(in srgb, var(--c3) 30%, transparent), transparent), radial-gradient(ellipse 560px 420px at 78% -14%, color-mix(in srgb, var(--c4) 34%, transparent), transparent); pointer-events: none }
${ANY}${ENDS}${own}::before { background: radial-gradient(ellipse 760px 620px at 96% 88%, color-mix(in srgb, var(--c3) 66%, transparent), transparent), radial-gradient(ellipse 720px 560px at 74% 16%, color-mix(in srgb, var(--c4) 58%, transparent), transparent), radial-gradient(ellipse 620px 520px at 44% 110%, color-mix(in srgb, var(--c5) 34%, transparent), transparent) }
${flat} { border-radius: 26px; background: color-mix(in srgb, var(--wash) 78%, transparent); border: 1.5px solid color-mix(in srgb, var(--wash) 60%, var(--line)) }
.deck .side > .art, .deck .hole { border-radius: 26px }
${rows('border-top: 3px solid var(--accent)')}`),

  nightfall: look('Nightfall', 'Deep blue, small stars and thin rings of light.', ['#0c1030', '#eef1ff', '#aab3dc', '#323b72', '#171d47'],
    [['#060820', '#eef1ff', '#a3acd6', '#2c3468', '#ffd27a'], ['#8fb4ff', '#0b1030', '#26325e', '#5f86d8', '#141c56'], ['#1a2154', '#eef1ff', '#b6bfe6', '#434d8c', '#8fb4ff']],
    ['#8fb4ff', '#ffd27a', '#b69cff', '#6fe0c8', '#ff8a6a'], MONTS, ['Montserrat'], { open: 'plain', close: 'deep', turn: 'soft' },
    () => `${weight(500, '-0.035em')}
${sizes(98, 54, '; font-weight: 500')}
${behind}
${ANY}::before { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--ink) 46%, transparent); ${STARS('0 0 / 720px 405px')}; pointer-events: none }
${ANY}::after { content: ""; position: absolute; z-index: -1; right: -330px; top: -330px; width: 660px; height: 660px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--accent) 45%, transparent); outline: 2px solid color-mix(in srgb, var(--accent) 22%, transparent); outline-offset: 46px; pointer-events: none }
${ANY}${ENDS}${own}::after { right: -210px; top: 60px; background: radial-gradient(circle at 32% 34%, color-mix(in srgb, var(--accent) 62%, var(--paper)), color-mix(in srgb, var(--accent) 12%, var(--paper)) 62%) }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 840px }
${flat}, .deck .side > .art { border-radius: 18px; border: 1.5px solid var(--line) }
${rows('border-top: 2px solid var(--accent)')}`),

  confetti: look('Confetti', 'Cut paper shapes thrown over a white page.', ['#ffffff', '#1e1e4b', '#56567c', '#dcdcec', '#f5f5fc'],
    [['#1e1e5c', '#ffffff', '#c6c6ea', '#51519a', '#ffd166'], ['#ffd166', '#1e1e4b', '#4d4530', '#d19f2d', '#2a2a8c'], ['#e9f6f4', '#1e1e4b', '#4c4c70', '#bfdcd8', '#2a2a8c']],
    ['#2a2a8c', '#e0457b', '#7a4fd0', '#0f9a92', '#e0602a'], GROT, ['Bricolage Grotesque'], { open: 'plain', close: 'bright', turn: 'tiles' },
    () => `${weight(800, '-0.035em')}
${sizes(112, 64)}
${behind}
${ANY}${ENDS}${own}::before, ${ANY}${ENDS}${own}::after { content: ""; position: absolute; z-index: -1; inset: 0; pointer-events: none }
${ANY}${ENDS}${own}::before { background: ${bands(['var(--c2)', 'var(--c4)', 'var(--c5)', 'var(--c3)', 'var(--c2)', 'var(--c4)', 'var(--c5)', 'var(--c2)'], 102, 8)}; ${BITS[0]} }
${ANY}${ENDS}${own}::after { background: ${bands(['var(--c5)', 'var(--c3)', 'var(--c2)', 'var(--c4)', 'var(--c5)', 'var(--c3)', 'var(--c4)'], 104, 0)}; ${BITS[1]} }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 900px }
${mixed(13)}
${flat} { border-radius: 20px }
${rows('border-top: 10px solid var(--accent); border-radius: 5px')}
.deck .k .row:not(.cards, .walk) > div:nth-child(3n + 2) { border-top-color: var(--c2) }
.deck .k .row:not(.cards, .walk) > div:nth-child(3n) { border-top-color: var(--c4) }`),

  capsule: look('Capsule', 'Rows of long round shapes in earthy colours.', ['#f4f1e8', '#23261f', '#5a5d51', '#d6d1c0', '#fdfbf5'],
    [['#26331f', '#f6f4ea', '#c4cdb8', '#5b6d4f', '#f2b65a'], ['#f2b65a', '#23261f', '#54452a', '#c78c31', '#2f4d6f'], ['#e3e8d6', '#23261f', '#525648', '#c2caad', '#2f5d8c']],
    ['#2f5d8c', '#6a7d2a', '#6b4a86', '#b5432f', '#2a9088'], MONTS, ['Montserrat'], { open: 'plain', close: 'deep', turn: 'cover' },
    () => `${weight(700, '-0.04em')}
${sizes(96, 54)}
${behind}
${flat} { border-radius: 44px; padding-inline: 1.5em }
.deck .side > .art, .deck .hole { border-radius: 44px }
${rows('border-top: 14px solid var(--accent); border-radius: 14px')}
${ANY}${ENDS}${own}::before { content: ""; position: absolute; z-index: -1; right: 0; top: 0; bottom: 0; width: 520px; --p: 202.5px; background: ${[['c1', 0, 0, 390], ['c4', 390, 0, 260], ['c2', 130, 1, 260], ['c5', 0, 1, 130], ['c4', 0, 2, 260], ['c1', 260, 2, 390], ['c3', 130, 3, 390], ['c2', 0, 3, 130]].map(([c, x, r, w]) => { const h = 202.5, R = h / 2; const y = r * h; return w <= 130 ? `radial-gradient(circle at 65px 50%, var(--${c}) 65px, transparent 66px) ${x}px ${y}px / 130px ${h}px no-repeat` : `radial-gradient(circle at ${R}px 50%, var(--${c}) ${R - 4}px, transparent ${R - 3}px) ${x}px ${y}px / ${R}px ${h}px no-repeat, radial-gradient(circle at 0 50%, var(--${c}) ${R - 4}px, transparent ${R - 3}px) ${x + w - R}px ${y}px / ${R}px ${h}px no-repeat, linear-gradient(var(--${c}) 0 0) ${x + R - 2}px ${y + 4}px / ${w - 2 * R + 4}px ${h - 8}px no-repeat` }).join(', ')}; pointer-events: none }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 780px }`),

  deco: look('Fanlight', 'Dark green with golden fans, as in an old theatre.', ['#0f2622', '#f7efdc', '#c0c9b8', '#42625a', '#18352f'],
    [['#081815', '#f7efdc', '#b7c1b0', '#395850', '#e0b65c'], ['#e0b65c', '#14241f', '#463d22', '#ab842f', '#143b33'], ['#1c3f38', '#f7efdc', '#cad3c2', '#537a70', '#e0b65c']],
    ['#e0b65c', '#9ab8ec', '#f08a6a', '#d8e08a', '#d79ad8'], TALLF, ['Fjalla One'], { open: 'plain', close: 'deep', turn: 'open' },
    () => `.deck { font-synthesis-weight: none }
${weight(400, '0.01em')}
${sizes(104, 58, '; font-weight: 400')}
.deck .k h3 { font-weight: 400 }
.deck .k:is(.k-cover, .k-section, .k-close) :is(h1, h2) { text-transform: uppercase; letter-spacing: 0.03em; line-height: 1.12 }
${behind}
${flat}, .deck .side > .art { border-radius: 0; border: 1.5px solid var(--accent); outline: 1.5px solid color-mix(in srgb, var(--accent) 45%, transparent); outline-offset: 5px }
.deck .k .cards { gap: 32px }
.deck .k .duo { gap: 34px }
${rows('border-top: 6px double var(--accent)')}
${ANY}${ENDS}${own}::before { content: ""; position: absolute; z-index: -1; right: 0; top: 0; bottom: 0; width: 480px; background: var(--accent); opacity: 0.8; ${FANS('0 0 / 120px 60px')}; pointer-events: none }
${ANY}${ENDS}${own}::after { content: ""; position: absolute; z-index: -1; right: 480px; top: 0; bottom: 0; width: 18px; border: solid var(--accent); border-width: 0 5px 0 1.5px; pointer-events: none }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 780px }`),

  terrazzo: look('Terrazzo', 'Chips of coloured stone in a pale floor.', ['#faf6ef', '#1c2d2b', '#53625f', '#ddd5c6', '#ffffff'],
    [['#153f3c', '#fbf7ef', '#bfd2cd', '#4b7571', '#f3b89a'], ['#f3b89a', '#1c2d2b', '#50403a', '#cd8765', '#18504c'], ['#ede6d8', '#1c2d2b', '#4c5b57', '#d0c5b0', '#1f5f5b']],
    ['#1f5f5b', '#a87812', '#3f6fc0', '#5a8a3a', '#7d3f6f'], FRAU, ['Fraunces'], { open: 'plain', close: 'plain', turn: 'wipe' },
    () => `${weight(600, '-0.035em')}
${sizes(108, 62, '; font-weight: 600')}
${behind}
${flat} { border-radius: 14px 34px 14px 34px }
.deck .side > .art, .deck .hole { border-radius: 14px 34px 14px 34px }
${rows('border-top: 4px solid var(--accent)')}
${ANY}${ENDS}${own}::before, ${ANY}${ENDS}${own}::after { content: ""; position: absolute; z-index: -1; right: 0; top: 0; bottom: 0; width: 640px; pointer-events: none }
${ANY}${ENDS}${own}::before { background: ${bands(['var(--c1)', soft(2, 75), soft(5, 65), 'var(--c1)', soft(3, 70), soft(2, 75), 'var(--c1)', soft(5, 65)], 100)}; ${CHIPS[0]} }
${ANY}${ENDS}${own}::after { background: ${bands([soft(5, 65), soft(3, 70), soft(2, 75), soft(5, 65), 'var(--c1)', soft(3, 70), soft(2, 75), 'var(--c1)'], 100, 52)}; ${CHIPS[1]} }
.deck ${ANY}${ENDS}${own} :is(h1, .sub) { max-width: 780px }`),

  cinema: look('Cinema', 'Black bars, wide letters and yellow subtitles.', ['#18181b', '#f5f5f2', '#b9b9b4', '#46464c', '#242428'],
    [['#0b0b0d', '#f5f5f2', '#b1b1ac', '#3e3e44', '#ffcf33'], ['#ffcf33', '#141414', '#4b4015', '#c99d13', '#141414'], ['#29292e', '#f5f5f2', '#c4c4bf', '#5a5a61', '#ffcf33']],
    ['#ffcf33', '#5cb6ff', '#ff7a5c', '#c79bff', '#7ddc92'], MONTS, ['Montserrat'], { open: 'plain', close: 'deep', turn: 'soft' },
    () => `${weight(600, '-0.03em')}
${sizes(100, 52, '; font-weight: 600')}
${ANY}::before { content: ""; position: absolute; inset: 0; background: linear-gradient(#000 0 0) 0 0 / 100% 38px no-repeat, linear-gradient(#000 0 0) 0 100% / 100% 38px no-repeat; pointer-events: none }
${ANY}${ENDS}${own}::before { background-size: 100% 84px, 100% 84px }
.deck .k-cover .sub { color: var(--accent) }
${flat} { border-radius: 3px }
${rows('border-top: 3px solid var(--accent)')}
.deck .side > .art { border-radius: 3px }`),
}
