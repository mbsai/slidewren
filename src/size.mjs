// The size of the slides. The stage is always 1440 dots wide and only its height changes, so every layout keeps its columns.
// A page that is printed also has a real measure: the PDF comes out at that size, and letters are chosen in points.
// A deck of another size than 16:9 says so on its <html> tag, and has one style sheet of its own for it, which is replaced as a whole.
export const WIDE = 810
/* the lowest and the highest slide: a banner four times as wide as high, and a page of a folded leaflet or a roll-up */
export const LEAST = 320, MOST = 4600
/* key, name, what it is for. A key is a ratio for screens, or a measure with its unit */
export const GROUPS = [
  ['Screens', [['16:9', 'Widescreen 16:9', 'Most screens and projectors'], ['16:10', 'Laptop 16:10', 'Fills many laptops and tablets'], ['4:3', 'Standard 4:3', 'Older projectors and lecture halls'], ['21:9', 'Extra wide 21:9', 'Wide walls and curved screens'], ['1:1', 'Square', 'Posts and displays'], ['9:16', 'Upright 9:16', 'Phones, stories and standing displays'], ['3:4', 'Upright 3:4', 'Tablets held upright'], ['1080x1350px', 'Upright post 4:5', '1080 by 1350 pixels']]],
  ['Pages', [['210x297mm', 'A4', 'Upright'], ['297x210mm', 'A4 on its side', 'For printing and handouts'], ['297x420mm', 'A3', 'Upright'], ['420x297mm', 'A3 on its side', ''], ['8.5x11in', 'US Letter', 'Upright'], ['11x8.5in', 'US Letter on its side', 'For printing on US paper'], ['8.5x14in', 'US Legal', 'Upright'], ['11x17in', 'US Tabloid', 'Upright'], ['17x11in', 'US Tabloid on its side', '']]],
  ['Flyers', [['148x210mm', 'A5', 'The usual flyer'], ['210x148mm', 'A5 on its side', ''], ['105x148mm', 'A6', 'Postcard'], ['99x210mm', 'DL', 'A third of A4, for racks and envelopes'], ['120x120mm', 'Square flyer', '12 cm'], ['5.5x8.5in', 'US Half Letter', 'The usual flyer in the US'], ['4x6in', 'US Postcard', '4 by 6 in']]],
  ['Posters', [['841x1189mm', 'A0', 'Upright. The usual size at European conferences'], ['1189x841mm', 'A0 on its side', ''], ['594x841mm', 'A1', 'Upright'], ['841x594mm', 'A1 on its side', ''], ['420x594mm', 'A2', 'Upright'], ['48x36in', '48 × 36 in', 'On its side. The usual size at US conferences'], ['36x48in', '36 × 48 in', 'Upright'], ['56x36in', '56 × 36 in', 'On its side'], ['24x36in', '24 × 36 in', 'Upright. Event posters'], ['18x24in', '18 × 24 in', 'Upright']]],
  ['Banners', [['850x2000mm', 'Roll-up banner', '85 by 200 cm'], ['4:1', 'Wide banner 4:1', 'Page headers and long displays']]],
]
const ALL = GROUPS.flatMap((g) => g[1]), MM = { mm: 1, cm: 10, in: 25.4 }
export const UNITS = ['mm', 'cm', 'in', 'px']
const r2 = (v) => Math.round(v * 100) / 100
export const keyOf = (w, h, unit) => `${r2(w)}x${r2(h)}${unit}`
/* before there were keys a deck had only its height */
const OLD = { 810: '16:9', 900: '16:10', 1080: '4:3', 1018: '297x210mm', 1113: '11x8.5in', 1440: '1:1' }
/* a key, a height or a size → { key, high, name, about, w, h, unit, mm: [w, h] of the paper or null } */
export function sizeAs(v) {
  if (v && typeof v === 'object') return v; if (v === undefined || v === null || v === '') v = WIDE
  if (/^[\d.]+$/.test(String(v))) { const high = Math.round(+v); if (!(high >= LEAST && high <= MOST)) return sizeAs('16:9'); return OLD[high] ? sizeAs(OLD[high]) : { key: String(high), high, name: `1440 × ${high}`, about: '', w: 1440, h: high, unit: '', mm: null } }
  const m = /^([\d.]+)\s*[x×:]\s*([\d.]+)\s*(mm|cm|in|px)?$/i.exec(String(v).trim()), w = +m?.[1], h = +m?.[2], unit = (m?.[3] || '').toLowerCase(); if (!(w > 0 && h > 0)) return sizeAs('16:9')
  const high = Math.round((1440 * h) / w); if (high < LEAST || high > MOST) return sizeAs('16:9'); const key = unit ? keyOf(w, h, unit) : `${w}:${h}`, one = ALL.find((s) => s[0] === key)
  return { key, high, w, h, unit, name: one?.[1] || `${r2(w)} × ${r2(h)} ${unit}`.trim(), about: one?.[2] || '', mm: MM[unit] ? [w * MM[unit], h * MM[unit]] : null }
}
/* what is wrong with a size somebody typed, or nothing */
export function wrongSize(w, h, unit) {
  if (!(w > 0 && h > 0)) return 'Give a width and a height.'; const high = (1440 * h) / w; if (high > MOST) return 'This is too tall for its width. The height can be up to 3 times the width.'; if (high < LEAST) return 'This is too wide for its height. The width can be up to 4.5 times the height.'
  if (MM[unit] && Math.max(w, h) * MM[unit] > 5000) return 'A PDF page can be up to 5 metres long. Make it at half the size and have it printed at 200%.'; if (MM[unit] && Math.min(w, h) * MM[unit] < 40) return 'The smallest page is 4 cm wide.'; return ''
}
const tagOf = (html) => /<html\b[^>]*>/i.exec(html || '')?.[0] || ''
export const heightOf = (html) => { const h = +/\bdata-forma-height="(\d+)"/i.exec(tagOf(html))?.[1]; return h >= LEAST && h <= MOST ? h : WIDE }
/* the size a deck has. The height counts: a name that does not go with it is an old one */
export const sizeOf = (html) => { const high = heightOf(html), k = /\bdata-forma-size="([^"]*)"/i.exec(tagOf(html))?.[1], z = k && sizeAs(k); return z && z.high === high ? z : sizeAs(high) }
/* the size that fits a page of w by h points of another file. An ordinary screen keeps no measure, a sheet of paper does */
export const shapeFor = (w, h) => {
  const v = Math.round((1440 * h) / w); if (!(v >= LEAST && v <= MOST)) return 0; const mm = [w, h].map((x) => (x / 72) * 25.4), paper = ALL.find(([k]) => { const z = sizeAs(k); return z.mm && Math.abs(z.mm[0] - mm[0]) < 1.6 && Math.abs(z.mm[1] - mm[1]) < 1.6 }); if (paper) return paper[0]
  const near = ALL.find(([k]) => /:/.test(k) && Math.abs(sizeAs(k).high - v) < 7); if (near) return near[0]; return Math.max(...mm) > 400 || v > 1100 ? keyOf(Math.round(mm[0]), Math.round(mm[1]), 'mm') : String(v)
}

/* ---------- letters on paper ---------- */
/* how many points one dot of the slide has when printed. On a screen: as if the slide were a page 21 cm wide */
export const pointsOf = (z) => ((z.mm ? z.mm[0] : 210) / 25.4) * (72 / 1440)
/* the size of running words, in points: what reads well from where such a sheet is held or hung. A5 9.5, A4 12, A2 19, A0 29 */
const running = (z) => { const long = z.mm ? Math.max(...z.mm) : 297; return Math.max(8.5, Math.min(36, 9.5 * (long / 210) ** 0.65)) }
/* the same in dots */
export const baseOf = (z) => Math.round((z.mm ? running(z) / pointsOf(z) : z.high > 2200 ? 40 : z.high > 1250 ? 34 : z.high < 640 ? 24 : 26) * 10) / 10
/* the smallest that is not called too small by Check, in dots */
export const smallest = (z) => (z.mm && Math.max(...z.mm) > 200 && z.key !== '297x210mm' && z.key !== '11x8.5in' ? Math.min(18, Math.round(baseOf(z) * 0.62 * 10) / 10) : z.high > 1250 ? 20 : 18)
export const shapeName = (high) => (high >= 1250 ? 'tall' : high <= 640 ? 'strip' : '')

/* the room a chart gets on a slide that Slidewren lays out, alone or beside words, and the size of its letters */
export const chartRoom = (high, side, frame) => (!side && high > 640 && high < 1250 && /^(rail|right|panel)$/.test(frame || '') ? { W: 780, H: high - 250, px: 24 } : high >= 1250 ? { W: 1272, H: Math.round(side ? Math.min(1300, (high - 560) * 0.62) : Math.min(1460, high - 480)), px: 32 } : high <= 640 ? { W: side ? 706 : 1272, H: Math.max(150, high - 165), px: 18 } : { W: side ? 706 : 1272, H: (side ? 480 : 500) + high - 810, px: 24 })
/* the room below a heading */
export const roomBelow = (high) => (high <= 640 ? Math.max(170, high - 150) : high >= 1250 ? high - 330 : 540 + high - 810)
/* what the AI is told about the shape. Nothing about an ordinary one */
export const shapeSaid = (v) => { const z = sizeAs(v), s = shapeName(z.high); return z.high === 810 && !z.mm ? '' : `Shape of the slides: 1440 by ${z.high}${z.mm ? `, printed at ${r2(z.w)} by ${r2(z.h)} ${z.unit}` : ''}. ${s === 'tall' ? 'They stand upright: things stand under each other, headings are short, and pictures and drawings are about as wide as high.' : s === 'strip' ? 'They are very wide and low: a heading of up to 6 words, one short line or 2 to 3 items, no long lists, and drawings that are not higher than 250.' : z.high < 810 ? 'They are lower than widescreen, so use fewer words on each.' : 'They are higher than widescreen. Pictures and drawings can use the height.'}` }

/* ---------- the style sheet of a size ---------- */
const T = 'html[data-forma-shape="tall"]', B = 'html[data-forma-shape="strip"]'
const TALL = `/* on an upright page things stand under each other instead of side by side */
${T} .cols, ${T} .cols.lead, ${T} .cols.three { grid-template-columns: minmax(0, 1fr); grid-auto-rows: minmax(0, 1fr) }
${T} .cols:not(:has(.fig)) { grid-auto-rows: auto; align-content: start }
${T} .cols.lead { grid-auto-rows: auto; grid-template-rows: auto minmax(0, 1fr) }
${T} .slide { padding: 96px 84px 110px } ${T} .k { font-size: calc(max(36px, var(--base) * 1.1) * var(--k)); gap: 56px } ${T} .k .src, ${T} .k .foot, ${T} .foot { font-size: 24px } ${T} .fm-cap, ${T} figcaption { font-size: 26px }
${T} .slide.bleed, ${T} .slide.k-split { padding: 0 }
${T} .k h1 { font-size: calc(124px * var(--h)) } ${T} .k h2 { font-size: calc(84px * var(--h)) }
${T} .title h1, ${T} .section h1 { font-size: 104px } ${T} .title .sub { font-size: 42px }
${T} .slide:not(.k) > :is(ul, ol, .cols) { font-size: 40px; line-height: 1.5 } ${T} .slide:not(.k) h2 { font-size: 64px }
${T} .k.with { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1.05fr) minmax(0, 1fr); gap: 0 }
${T} .k:is(.k-cover, .k-close, .k-say, .k-number, .k-section).with .art { margin: 0 -84px -110px; padding: 56px; order: 2 }
${T} .k .side { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 44px }
${T} .k .row:not(.round) { grid-template-columns: minmax(0, 1fr) }
${T} .k .row:not(.round):has(> :nth-child(4)) { grid-template-columns: repeat(2, minmax(0, 1fr)) }
${T} .k .row > div { align-content: center } ${T} .k .cards.row > div { min-height: 330px } ${T} .k .duo > div { min-height: 480px }
${T} .k .walk:not(.round):not(.tiles) { grid-template-columns: minmax(0, 1fr); gap: 54px } ${T} .k .walk:not(.round) > div { min-height: 0 }
${T} .k .walk:not(.round):not(.tiles) > div:not(:first-child)::after { content: ""; position: absolute; right: auto; left: 50%; top: auto; bottom: calc(100% + 10px); width: 36px; height: 34px; margin: 0 0 0 -18px; background: var(--accent); clip-path: polygon(40% 0, 60% 0, 60% 58%, 100% 58%, 50% 100%, 0 58%, 40% 58%) }
${T} .k .round { grid-template-columns: repeat(2, minmax(0, 1fr)) } ${T} .k .row.round { gap: 84px } ${T} .k .round .tip { display: none }
${T} .k .round > div::after, ${T} .k .round > div:not(:first-child)::after { content: ""; display: block; position: absolute; inset: auto; left: calc(100% + 22px); top: calc(50% - 20px); width: 40px; height: 40px; margin: 0; border: 0; border-radius: 0; background: var(--accent); clip-path: polygon(0 40%, 55% 40%, 55% 8%, 100% 50%, 55% 92%, 55% 60%, 0 60%); transform: none }
${T} .k .round > div:nth-child(2)::after, ${T} .k .round > div:nth-child(2):not(:first-child)::after { left: calc(50% - 20px); top: calc(100% + 22px); transform: rotate(90deg) }
${T} .k .round > div:nth-child(3) { grid-column: 2; grid-row: 2 } ${T} .k .round > div:nth-child(4) { grid-column: 1; grid-row: 2 } ${T} .k .round > div:nth-child(3):last-child { grid-column: 1 / -1 }
${T} .k .round > div:nth-child(3):not(:first-child)::after { left: -62px; transform: rotate(180deg) } ${T} .k .round > div:last-child:not(:first-child)::after { left: calc(50% - 20px); top: -62px; transform: rotate(-90deg) } ${T} .k .round > div:nth-child(3):last-child:not(:first-child)::after { left: calc(25% - 30px) }
${T} .k .duo { grid-template-columns: minmax(0, 1fr) }
${T} .k .dates { grid-auto-flow: row; grid-auto-columns: auto; grid-template-columns: minmax(0, 1fr); gap: 0 }
${T} .k .dates > div { padding: 0 0 2em 2.2em } ${T} .k .dates > div::after { left: calc(0.55em - 2px); right: auto; top: 0.6em; bottom: -0.6em; width: 4px; height: auto } ${T} .k .dates > div:last-child::after { display: none }
${T} .k .states > div { grid-template-columns: minmax(0, 1fr) !important; grid-template-rows: minmax(0, 1.4fr) auto; align-content: center } ${T} .k .states .art, ${T} .k .states .disc { max-height: 100% }
${T} .k .people:has(> :nth-child(3)) { grid-template-columns: repeat(2, minmax(0, 1fr)) } ${T} .k .people .face { width: min(300px, 100%) }
${T} .k .people.one-of > div { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center }
${T} .k .agenda { grid-template-columns: minmax(0, 1fr); grid-auto-flow: row; grid-template-rows: none }
${T} .k .overview { grid-template-columns: repeat(2, minmax(0, 1fr)) }
${T} .k .pyramid > div, ${T} .k .funnel > div { min-height: 190px } ${T} .k .pyramid .level, ${T} .k .funnel .level { min-height: 190px }
${T} .k .funnel > div { grid-template-columns: 420px 240px minmax(0, 1fr) } ${T} .k .funnel > div:not(:has(.fig)) { grid-template-columns: 470px minmax(0, 1fr) }
${T} .k .matrix > div { min-height: 420px } ${T} .k .plan .task { min-height: 96px } ${T} .k .plan > div { grid-template-columns: 250px repeat(var(--n), minmax(0, 1fr)) }
${T} .k .mosaic { grid-template: repeat(12, minmax(0, 1fr)) / repeat(6, minmax(0, 1fr)) } ${T} .k .mosaic > div { grid-area: auto / auto / span 3 / span 3 !important } ${T} .k .mosaic > div:first-child, ${T} .k .mosaic > div:nth-child(even):last-child { grid-area: auto / auto / span 3 / span 6 !important }
${T} .k.k-split { grid-template: minmax(0, 1fr) minmax(0, 1fr) / minmax(0, 1fr) } ${T} .k-split > .half { order: -1 } ${T} .k-split > .b, ${T} .k-split.turned > .b { order: 2; margin: 60px 84px 96px } ${T} .k-split .src { right: 84px }
${T} .k-section .b { grid-template-columns: minmax(0, 1fr) }
${T} .k.beside { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); row-gap: 50px }
${T} .k .row .photo img { max-height: 520px }`
const STRIP = `/* on a low, wide banner everything is lower and closer */
${B} .slide { padding: 34px 84px 40px; gap: 18px } ${B} .slide.bleed, ${B} .slide.k-split { padding: 0 } ${B} .k { font-size: calc(23px * var(--k)) }
${B} h1, ${B} .k h1 { font-size: calc(72px * var(--h, 1)) } ${B} h2, ${B} .k h2 { font-size: calc(44px * var(--h, 1)) } ${B} .title { gap: 12px } ${B} .title .sub { font-size: 28px } ${B} .title .who { font-size: 22px; margin-top: 4px } ${B} .title :is(.where, .event) { font-size: 18px }
${B} .k :is(.cards, .walk, .duo, .matrix, .short) > div { min-height: 0 } ${B} .k .duo { grid-auto-rows: auto } ${B} .k .sign { width: 1.9em; height: 1.9em }
${B} .k:is(.k-cover, .k-close) { padding: 34px 84px } ${B} .k:is(.k-cover, .k-close, .k-say, .k-number).with .art { margin: -34px -84px -34px 0; padding: 18px } ${B} .k .b { gap: 0.5em } ${B} .k :is(.k-cover, .k-close) .b { gap: 14px }
${B} .k-number .huge { font-size: calc(170px * var(--n, 1)) } ${B} .k-say .one { font-size: calc(64px * var(--h)) } ${B} .k-quote .one { font-size: calc(48px * var(--h)) } ${B} .k-quote .b::before { font-size: 130px; height: 56px } ${B} .k-section .no { font-size: 190px }
${B} .k .pyramid > div, ${B} .k .funnel > div, ${B} .k .pyramid .level, ${B} .k .funnel .level { min-height: 0; height: auto } ${B} .k :is(.pyramid, .funnel) { grid-auto-rows: minmax(0, 1fr); align-content: stretch; height: 100% } ${B} .k .pyramid .level { max-width: 340px; justify-self: center; width: 100% } ${B} .k :is(.pyramid, .funnel) .level { align-self: stretch }
${B} .k .people > div { grid-template-columns: auto minmax(0, 1fr); align-items: center; text-align: start; column-gap: 20px } ${B} .k .people .face { width: 120px; height: 120px; font-size: 1.4em; grid-row: 1 / 9 }
${B} .k .circles { height: 230px; aspect-ratio: auto } ${B} .k .circles .ball { height: 230px; width: 420px; border-radius: 115px }
${B} .k .row.round > div { grid-template-columns: auto minmax(0, 1fr); gap: 0.15em 0.7em; align-items: center; align-content: center; padding: 14px 40px 14px 18px } ${B} .k .row.round > div::before { position: static; grid-row: 1 / 3; width: 1.7em; height: 1.7em; font-size: 1.1em; margin: 0; align-self: center } ${B} .k .row.round > div > :not(.tip) { grid-column: 2 }
${B} .k .circles.n3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: minmax(0, 1fr) auto; row-gap: 0.4em; height: auto; align-self: stretch; padding: 0 30px } ${B} .k .circles.n3 .ball, ${B} .k .circles.n3 .ball:nth-of-type(n) { position: static; width: auto; height: auto; min-height: 0; margin: 0 -30px; border-radius: 999px } ${B} .k .circles.n3 .ball > div, ${B} .k .circles.n3 .ball:nth-of-type(n) > div { position: static; width: auto; margin: 0 90px; text-align: center; justify-items: center; gap: 0.1em } ${B} .k .circles.n3 > .both { position: static; transform: none; width: auto; grid-column: 1 / -1; font-size: 1em } ${B} .k .round { padding-bottom: 34px } ${B} .k .agenda { grid-auto-flow: row; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none }
${B} .slide:not(.k) > ol { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 40px }
${B} .k .states :is(.art, .disc) { max-height: 220px } ${B} .foot { bottom: 12px }`
export const PRINTED = ({ mm, high }, bleed = 0) => { const [w, h] = mm.map((v) => v + 2 * bleed), px = 96 / 25.4, k = (bleed ? Math.max : Math.min)((w * px) / 1440, (h * px) / high); return { w, h, k, x: (w * px - 1440 * k) / 2, y: (h * px - high * k) / 2 } }
const num = (v) => String(Math.round(v * 1e5) / 1e5)
export function sizeCss(v) {
  const z = sizeAs(v), sh = shapeName(z.high), p = z.mm && PRINTED(z); return `/* The size of the slides: ${z.name}${z.mm ? `, ${r2(z.w)} by ${r2(z.h)} ${z.unit}` : ''}. --base is the size of running words${z.mm ? `, about ${Math.round(running(z))} points when printed` : ''} */
:root { --base: ${baseOf(z)}px; --least: ${smallest(z)} }
${p ? `@media print { @page { size: ${num(p.w)}mm ${num(p.h)}mm; margin: 0 } .deck > .slide { zoom: ${num(p.k)}; width: 1440px } .deck { width: auto } }\n` : ''}${sh === 'tall' ? TALL : sh === 'strip' ? STRIP : ''}`.trim()
}
/* the ordinary sizes need no sheet of their own */
const plain = (z) => !shapeName(z.high) && !z.mm
export const sizeTag = (v) => (plain(sizeAs(v)) ? '' : `<style data-forma-size>\n${sizeCss(v)}\n</style>\n`)
const TAG = /<style data-forma-size>[\s\S]*?<\/style>\n?/
/* what <html> says of a size */
export const marksOf = (v) => { const z = sizeAs(v); return { 'data-forma-height': z.high === WIDE ? null : String(z.high), 'data-forma-size': /^\d+$/.test(z.key) || z.high === WIDE && !z.unit || /:/.test(z.key) && OLD[z.high] === z.key ? null : z.key, 'data-forma-shape': shapeName(z.high) || null } }

/* where the height stands in a deck: each has the number between two parts that stay */
const PLACES = [
  [/(\.deck \{[^}]*?\bwidth: 1440px; height: )[\d.]+(px; margin: -)[\d.]+(px 0 0 -720px)/g, (h) => (m, a, b, c) => a + h + b + h / 2 + c],
  [/(@page \{ size: 1440px )[\d.]+(px)/g, (h) => (m, a, b) => a + h + b],
  [/(\.slide \{ position: relative; height: )[\d.]+(px; visibility: visible)/g, (h) => (m, a, b) => a + h + b],
  [/(\.world \{[^}]*?\bwidth: 1440px; height: )[\d.]+(px)/g, (h) => (m, a, b) => a + h + b],
  [/(Math\.min\((?:innerWidth|page\.clientWidth) \/ 1440, (?:innerHeight|page\.clientHeight) \/ )[\d.]+(\))/g, (h) => (m, a, b) => a + h + b],
  [/(The stage is 1440 by )[\d.]+( and grows)/g, (h) => (m, a, b) => a + h + b],
]
/* the same deck in another size */
export function shaped(html, v) {
  const z = sizeAs(v), was = sizeOf(html); if (z.key === was.key && (plain(z) || TAG.test(html))) return html
  for (const [r, f] of PLACES) html = html.replace(r, f(z.high))
  html = html.replace(TAG, ''); const at = html.search(/<\/head\s*>/i); if (at >= 0) html = html.slice(0, at) + sizeTag(z) + html.slice(at)
  return html.replace(/<html\b([^>]*)>/i, (m, a) => `<html${a.replace(/\s+data-forma-(?:height|size|shape)="[^"]*"/g, '')}${Object.entries(marksOf(z)).map(([k, x]) => (x ? ` ${k}="${x}"` : '')).join('')}>`)
}
/* the same as changes to a text that is open, so that everything else keeps its number */
export function changes(text, v) {
  const z = sizeAs(v), E = []; for (const [r, f] of PLACES) for (const m of text.matchAll(r)) { const t = f(z.high)(...m); if (t !== m[0]) E.push({ start: m.index, end: m.index + m[0].length, text: t }) }
  const old = TAG.exec(text), now = sizeTag(z), at = old ? old.index : text.search(/<\/head\s*>/i); if (at >= 0 && (old?.[0] || '') !== now) E.push({ start: at, end: at + (old ? old[0].length : 0), text: now }); return E.sort((a, b) => a.start - b.start)
}
